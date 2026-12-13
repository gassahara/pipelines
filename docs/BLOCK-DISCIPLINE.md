# BLOCK-DISCIPLINE

> Project: **FRAMEWORK**
> Code requirements, approach, and style for every block type.

Sources: `./js/factory/blockcompiler.js`,
`./js/factory/blockcompilers.js`, `./js/factory/fnblock.js`,
`./js/factory/pipelineorchestration.js`.

## 1. Scope

Every block type: `fn`, `writer`, `domquery`, `api`, `fetch`, `io`,
`crypto`, `wait`, `executionquery`, `loader`, `captureerror`.

## 2. Discipline (universal)

- Signature: `function(inputs, deps, properties)` for user-authored types.
- Return the block's declared output contract.
- ES5 only.
- No `for`/`while` in hot traversals; prefer `Array.prototype.reduce` /
  `map` / `forEach`.
- Errors: throw an `Error` with a `diagnostic` object.

## 3. Code requirements

### 3.1 `fn`
- Pure. No DOM (`document.`, non-local `style.`).
- Signature `(inputs, deps, properties)`.
- Return any value the block's `outputs` declares.
- Declare every `deps.<name>` in the block's `deps` array.
- Free identifiers must be inputs, deps, builtins, or reserved words.

### 3.2 `writer`
- Same purity as `fn`.
- Return `{ id, timeout, html }` — `id` is the target element's id,
  `html` is the markup, `timeout` is the write-await (ms).
- Not for DOM reads; those belong in `domquery`.

### 3.3 `domquery`
- Declarative: `command: { COMMAND, properties }`.
- Behaviour is framework-provided; the compiler dispatches to RENDERACTOR.
- See `DOMQUERY-COMMANDS.md`.

### 3.4 `api` / `fetch`
- Declarative: `method`, `endpoint`, `mapping: { payload, response }`,
  `validate`.
- `validate(response) → boolean`; a `false` throws
  `[ENVELOPE_INVALID]`.
- Behaviour is framework-provided.

### 3.5 `io`
- Behaviour `(inputs, env) → any | Promise<any>`.
- Runs under `callwithstack` with a continuation.
- Errors propagate via `errk`.

### 3.6 `crypto` / `wait` / `executionquery`
- Declarative; framework-provided behaviour. See `DOMQUERY-COMMANDS.md`
  §9 for the response shapes.

### 3.7 `loader`

A `loader` block drives an iterative fix-point. Its behaviour is
`(properties, state) → boolean`, and the convention is:

- **truthy → poll again**, after the effective interval (`interval`, or the
  framework default from `mailboxresolve('pollinterval')`);
- **falsy → stop**: the wait is released and the block yields;
- `timeout` bounds the poll (`expectationtimeout` when unset); `markup` is the
  overlay shown while the poll is active;
- inputs are resolved per poll; an undefined input throws
  `[LOADER] Block "<id>" has undefined inputs: …` unless `allowundefinedinputs`
  is set;
- `loader` compiles through `compileloaderblock` in `js/factory/blockcompilers.js`.
- **Prefer per-pane inline loaders over the framework-level overlay.**
  When the overlay is not desired, seed the panel directly (see
  `../pipelines/docs/THEME-SYSTEM.md`).

### 3.8 `captureerror`
- Wraps another block.
- Policy `function({ ERROR, DIAGNOSTIC, ENV, ATTEMPT, TARGETID }) →
  'retry' | 'continue' | <throw>`.
- `retry` re-submits; `continue` yields `{}`; otherwise the thrown error
  propagates.

## 4. Approach

- Prefer small, single-purpose behaviours.
- Compose blocks in a stage rather than nesting within a block.
- Use `captureerror` to guard a fragile block; avoid nesting deeper than
  necessary.
- Use `loader` sparingly; the per-pane inline pattern is preferred.

## 5. Style

- Naming: lowercase identifiers; actions are verbs; no ambiguous
  abbreviations.
- Logging: `logdebug` / `loginfo` / `logwarn` / `logerror`, never
  `console.log`.
- Errors: `new Error('<CONTEXT> message')` with `err.diagnostic`.
- Return shapes: prefer records over `null`.
- ES5: `var`, `function`; no arrow, no `let`/`const`, no template
  literals.

## 6. Forbidden patterns

- DOM access in `fn` / `writer`.
- ES6 syntax.
- Free identifiers not declared.
- Imperative `for` / `while` in hot traversals.
- Silent swallowing of errors.

## 7. Invariants

- I-1. Each behaviour satisfies its type's code requirements.
- I-2. Every `fn` / `writer` passes the analyser gate.
- I-3. Errors surface through the framework's diagnostic channel.

## 8. Animation blocks

Code requirements specific to `modalanimation`, `paneanimation`, `animationupdate`:

- The compiler sends its surface messages through `RENDERACTORNAMES()` and `sendandawait`; it never
  touches the DOM itself (I-1's rule, applied to this family).
- The condition predicate lives on the live record at `env['<id>animation'].condition`, never in the
  compiler closure: a tick must be able to see a predicate that `animationupdate` swapped.
- The returned animation object is data only — no function, no element. The starter function, the timer
  handle and the predicate stay on the live record, because the framework's state sanitisation stringifies
  functions.
- One record writer. `ANIMATIONWRITERECORD` is the only place `env['<id>animation']` is assigned.
- `startname` must be declared in `outputs`; a duplicate binding is refused, never overwritten.
- No CSS timing. Per-frame values are style writes; `transition`, `@keyframes` and `<style>` elements are
  forbidden in the handler as well as the writer.
- The status and completion lines are objects, and the completion line replaces the status line's
  `innerHTML` — that replacement is what "the animation stops" means.

The full surface is `ANIMATION-BLOCKS.md`.

## 9. Panels, panes and modal panels

Same compiler rule, stated for the container family:

- The compiler resolves properties, sends **one** message, and writes the reply onto the object. It contains no
  `document.`, no `clientWidth`, no layout arithmetic and no candidate enumeration — the measurement belongs to the
  handler and the heuristics belong beside it (`panelheuristics.js`, pure, called by the handler).
- `objectname` is required and must appear in the block's `outputs`; a duplicate binding is refused, exactly as
  `startname` is for animations.
- The object's verbs are one message each. A verb that does not apply to a kind is absent rather than a stub.
- The surface is built through `PANELBUILD`/`PANEBUILD`, including the animation family's surface — one builder,
  or the two drift.
- Layout may change width, wrapping, gap and height only; a candidate that would reorder nodes does not exist in
  the space, so reading and focus order are preserved by construction.
- Removal refuses when the subtree holds a live surface, and `force` is the only way past it.

The authoring surface is `PANEL-BLOCKS.md`; the object contract is `REFLECTIVE-OBJECTS.md`.

## The message namespace is shared property

Two registries guard names, and they do not guard the same way:

- `REGISTERMESSAGETYPE` compares **object identity**: registering the same type object twice is a silent no-op, and
  registering a *different* object under a name that already exists throws. This is the loud gate.
- `REGISTERACTORMESSAGE` overwrites without a check. A second handler for the same `(actor, name)` replaces the first
  silently, and every caller of that command starts talking to a handler it was not written for. This is the dangerous
  gate, and it fails quietly.

So: a name may be declared once, in one file, and registered by one handler. A new block family may add commands, but
it may not re-use a name and it may not re-implement a command whose semantics already exist — check the census
first, and read the commands it will sit beside.

**E37** — the census that catches it, four lines of intent:

```
messagetype('GETLAYOUT', …)   renderactorhandlerqueries.js:13
messagetype('GETLAYOUT', …)   renderactorhandlercontainers.js:489   ← the second one throws at load
```

The failure mode is worth stating plainly: the throw happened *before* the containers file's handler registration, so
the load stopped instead of hijacking. Had only the handler been duplicated, the page would have booted and every
`GETLAYOUT` caller in the framework would have silently received a panel record instead of element metrics.
