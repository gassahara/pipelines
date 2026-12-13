# FRAMEWORK — USER REFERENCE

> **Audience.** Authors of pipeline programs (frontend).
> **Companion documents.** `framework-dev-ref.md` (how the framework is
> built), `frontend-dev-ref.md`, `frontend-user-ref.md`.
> **Scope.** How to *use* each framework construct from a pipeline
> program. This reference does not explain the framework's internals;
> see the DEV REF for those.

This document is a practical guide for anyone writing a pipeline
program. It describes the shape of each construct, the fields that
matter, and the rules the framework enforces.

---

## F-8. USING A PIPELINE

### Creating

In a pipeline program:

```javascript
var p = pipeline('shell', 'shell', options);
```

- `type` and `name` are free-form; used in logs and messages.
- `options` is optional. When passed, the pipeline value carries
  `env = options.baseenv || {}`, `compileonly = options.compileonly === true`,
  and the compiler setup.

### Appending

The append helpers return a **new** value; none mutates its argument.

| Helper | Takes | Returns |
|---|---|---|
| `appendlib(p, parent, makelib(src, provides))` | a pipeline | a new pipeline (top-level only) |
| `appendprogram(p, parent, makeprogram(src, provides))` | a pipeline | a new pipeline (top-level only) |
| `appendstage(stage, childstage)` | a stage and a stage | a new stage with the child appended |
| `appendstage(p, level, stage)` | a pipeline, a level path and a stage | a new pipeline (the 3-argument form) |
| `appendblock(stage, block)` | a stage and a block | a new stage with the block appended |
| `appendpipelineelement(p, level, child)` | a pipeline, a level path and a pipeline element | a new pipeline |

- `appendblock` takes **no position**: the block goes to the end of that stage's elements.
- `level` is a path of indices, used by the pipeline-level forms: `[]` is the top
  level, `[1]` the element at index 1 of the top-level stage, `[1, 9]` a stage
  nested inside it.
- Rebind the result: `p = appendstage(p, [], makestage('s', null));`

### Running

The program ends with:

```javascript
if (options.compileonly === true) return p;
return run(p, options);
```

- The `compileonly` short-circuit returns the pipeline value without
  walking blocks.
- Otherwise `run(p, options)` loads resources and walks.

### Notes

- The env is the sole channel through which a block's outputs reach
  later blocks. Nothing else carries values forward.
- `compileonly` is read by the caller, not by the framework. Appending a
  block executes nothing: `run(p, options)` is the walk, and it is the
  only thing that runs blocks.
- In a compileonly pipeline the caller skips `run` and keeps the pipeline
  value; the textual order of `appendblock` calls is the order `run`
  would walk.

---

## F-9. USING A STAGE

### NULL stage

```javascript
var stage = makestage('my-stage', null);
stage = appendblock(stage, makeblock(/* ... */));
p = appendstage(p, [], stage);
```

Its blocks execute during the current walk.

### EVENT stage

```javascript
var handler = makestage('my-click-handler',
    { command: 'EVENT', sourceid: 'mybutton', event: 'click' });
handler = appendblock(handler, makeblock(/* ... */));
p = appendstage(p, [], handler);
```

- `sourceid` is the DOM element's id.
- `event` is a DOM event name. The framework's observer binds `'click'`,
  `'input'` and `'change'`; a stage naming any other event registers a
  listener that the observer never fires.
- Registered at walk time; its elements run when the event fires.
- The fired walk sees a **copy** of the env taken at firing time, not the
  object held at registration; values written between registration and
  firing are visible through the copy.

### LOOP stage

```javascript
p = appendstage(p, [], makestage('my-loop',
    { command: 'LOOP',
      inputs: ['counter', 'payload'],
      fn: function(properties, state) {
        return state.counter > 0;
      } }));
```

- `inputs` names are resolved against env per iteration.
- `state` carries the resolved values keyed by name, and nothing else.
- The framework passes no iteration counter. A predicate that needs one must
  read a value the pipeline keeps in env.
- Return `false` (or any falsy value) to terminate.
- The framework provides no iteration cap; the fn must terminate.
- `properties` is the control object itself. Most LOOP fns ignore it.

### Nesting

Stages nest freely. Any stage kind may contain any stage kind. The
framework dispatches each nested stage by its own kind.

### Async variant (NULL stages only)

Setting `async: true` on a NULL stage's control runs its elements in
an async branch — the enclosing walk proceeds without awaiting.

---

## F-10. USING A BLOCK

Every block is declared with `makeblock(id, type, behaviour, attrs)`.
Only `fn` and `writer` require a behaviour function.

### fn block

```javascript
makeblock('myfn', 'fn', function(inputs, deps, properties) {
    var x = inputs.x;
    var helper = deps.helper;
    return { result: helper(x) };
}, { inputs: ['x'], outputs: { result: 'number' }, deps: ['helper'] })
```

- Behaviour receives `(inputs, deps, properties)`.
- Free identifiers in the body must be either declared inputs, declared
  deps, or framework builtins. Any other identifier triggers
  `[FN_PURITY_VIOLATION]`.
- The returned object's keys must cover the declared `outputs`; missing
  keys trigger a "missing required output" error.

### writer block

```javascript
makeblock('mywriter', 'writer', function(inputs, deps, properties) {
    return { id: 'target', timeout: 5000, html: '<div>...</div>' };
}, { targetlabel: 'target', replace: true, inputs: [], outputs: {} })
```

- The behaviour builds HTML and returns `{ id, timeout, html }`.
- The framework sends an HTML message to RENDERACTOR targeting
  `targetlabel` or `env.approot`.

### api / fetch blocks

```javascript
makeblock('myapi', 'api', null, {
    method: 'POST',
    endpoint: 'my-function',
    timeout: 30000,
    mapping: { payload: { text: { from: 'querytext' } } },
    inputs: ['querytext'],
    outputs: { response: 'object' }
})
```

- The framework builds the payload via `mapping.payload` (each field is
  either a literal, a function, or `{ from: 'name' }`).
- The response can be reshaped via `mapping.response`.

### domquery blocks

```javascript
makeblock('myquery', 'domquery', null, {
    command: { COMMAND: 'getvalue', properties: { id: 'input1' } },
    inputs: [],
    outputs: { value: 'string' }
})
```

- The framework forwards the command to RENDERACTOR.
- Valid commands include `gethtml`, `getvalue`, `getstyle`,
  `getposition`, `getlayout`, `setstyle`, `sethtml`, `toggleclass`,
  `getviewport`, `getelements`, `checkoverflow`, `checkspacing`,
  `correctoverflow`, `rewritestyleattrs`, `optimizetextvisibility`, and
  others. See RENDERACTOR's dispatch for the full set.

### legibilityaudit blocks

Uses a WCAG 2.2 / WCAG 3.0-draft audit to rectify its subject. The audit is
the means; the rectified object is the result. It is not a reporting block:
the subject comes back with violated presentation values replaced.
The subject is declared exactly once, in one of three forms:

```javascript
{
  element: 'BLOCK',
  id: string,
  type: 'legibilityaudit',
  fn: function,            // a declared function, called once per pass
  // or:
  value: 'NAME',           // a container property resolving to an object
  // or:
  id: 'ELEMENTID',         // a DOM element id
  options: { profile: 'aa' | 'aaa' | 'compound', auditid: string }
}
```

`fn:`, `value:` and `id:` are mutually exclusive: none is
`subject absent: declare fn:, value: or id:`; more than one is
`subject over-specified: exactly one of fn:, value: or id:`.

Fixes: the block writes only the presentation surface named in
`LEGIBILITYPROFILE`'s `FIX` column — colour, font size, line height, letter
spacing, word spacing, paragraph spacing, min width/height, text alignment,
outline, border colour, text decoration, `tabindex` removal, an accessible
name taken from the visible label, and `role="none"` on a layout table.
Content is never written: no label, caption, `th`, `alt` or heading.

Loop: measure, repair, re-measure, ending in exactly one of `CONVERGED`
(nothing remains), `UNRECTIFIED` (`correct: false` and violations remain),
`STALLED` (a pass changed nothing) or `EXHAUSTED` (`LEGIBILITYMAXPASSES`, 8,
reached with violations left). `EXHAUSTED` is not conformance.

Result: the rectified object. `conforms` requires no violations and no
unmeasured rows, because an unmeasured criterion is not evidence of
conformance. `meta` carries profile, version, pass, conforms, violations,
unmeasured and score; `semantics` carries one entry per element with its kind,
role, name, lang, path and the rows still violated there. Nothing is written
onto the elements to record what the audit found: results travel as declared
fields of the object, never as tags.

### executionquery blocks

```javascript
makeblock('myquery', 'executionquery', null, {
    command: { COMMAND: 'tasks', args: {} },
    inputs: [],
    outputs: { tasks: 'array' }
})
```

- Valid commands: `get`, `tasks`, `taskstatus`, `awaittask`,
  `canceltask`, `stoptask`.

### crypto, wait

- `crypto` takes `bytes` (default 512) and returns random bytes.
- `wait` takes `ms` (number or a path in env) and delays.

### Common attrs

| Attr | Applies to | Meaning |
|---|---|---|
| `inputs` | all | array of names resolved against env |
| `outputs` | all | object of name -> type; keys the return value must cover |
| `deps` | all | array of names resolved against global scope |
| `allowundefinedinputs` | all | when `true`, the required-inputs guard is disabled |

---

## F-11. USING MESSAGES

Most pipeline programs never touch the mailbox directly. The framework's
`sendandawait` handles request/response for the compiler, and blocks
that need cross-actor calls (api / fetch / domquery / executionquery /
crypto) do so via their compilers.

For custom interactions:

```javascript
var tag = GENERATETAG();
SENDINSTRUCTION('APIACTOR', MESSAGETYPES.API, { ENDPOINT, METHOD, PAYLOAD, TOKEN }, tag, 'MYCALLER');
WAITFORMAILBOX({ TAG: tag, SENDER: 'APIACTOR', TYPE: 'apiresult' }, 30000).then(function(envelope) {
    var result = envelope.PAYLOAD.RESULT;
    /* ... */
});
```

### Rules

- Message fields are uppercased.
- The tag is the correlation id; the sender is the caller's identifier.
- A response is sent with `SENDRESPONSE(recipient, tag, result, sender, responsetype)`.
- Filters use uppercase keys (`TAG`, `SENDER`, `TYPE`).

### Message types

The vocabulary is `MESSAGETYPES` (in `js/messageregistry.js`). See the
framework's DEV REF F-4 for the full list. Common ones:

- `EXECUTEELEMENT` — instruct EXECUTIONACTOR to run a block.
- `TASKRESULT` — the result of a scheduled task.
- `UPDATE` — update the world map (env).
- `EVENTTRIGGERED` — signal that a registered DOM event fired.
- `REGISTEREVENTLISTENER` — register an EVENT-stage listener.

---

## F-12. USING ACTORS

Pipeline programs do not invoke actors directly. The framework's block
compilers dispatch on behalf of blocks. If a custom actor extension is
needed, it is registered with `REGISTERACTORMESSAGE` in the actor's own
file, with an interface map and a handler.

If a pipeline program needs to interact with an actor's request /
response protocol, the usual route is:

1. choose a block type that already owns the channel (api, fetch,
   domquery, crypto, executionquery, wait), or
2. use the mailbox functions directly (`SENDINSTRUCTION`,
   `WAITFORMAILBOX`).

Direct invocation of `DISPATCHTOACTOR` from a pipeline program is not
supported; the block-level abstractions exist precisely so that
programs do not need it.

---

## F-13. QUICK REFERENCE TABLE

| Construct | Maker | Key attrs | Kind determined by |
|---|---|---|---|
| pipeline | `pipeline(type, name, options)` | — | — |
| lib | `makelib(src, provides)` | `src`, `provides` | — |
| program | `makeprogram(src, provides)` | `src`, `provides` | — |
| stage | `makestage(id, control)` | `control` | `control.command` |
| block | `makeblock(id, type, behaviour, attrs)` | `type`, `inputs`, `outputs`, `deps` | `type` |
| pipeline element | `makepipelineelement(id, childstate, attrs)` | `childstate`, `inputs`, `outputs` | — |

### Appending

| Call | Level |
|---|---|
| `appendlib(p, parent, ...)` | top-level only |
| `appendprogram(p, parent, ...)` | top-level only |
| `appendstage(stage, childstage)` | a stage |
| `appendstage(p, level, ...)` | any level |
| `appendblock(stage, ...)` | the stage it belongs to — no position argument |
| `appendpipelineelement(p, level, ...)` | any level |

### Running

```javascript
if (options.compileonly === true) return p;
return run(p, options);
```

---

*End of FRAMEWORK — USER REFERENCE.*
