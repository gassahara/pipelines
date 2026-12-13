# PIPELINE-AUTHORING

> Project: **FRAMEWORK**
> How to declare a pipeline, its stages, and its blocks.

Sources: `./js/factory/fnblock.js`, `./js/factory/blockcompiler.js`,
`./js/factory/blockcompilers.js`, `./js/factory/pipelineorchestration.js`.

## 1. Pipeline structure

    pipeline(type, name, options) → { type, name, libs, programs, elements, env, … }

Helpers: `makelib`, `makeprogram`, `makestage`, `makeblock`,
`makepipelineelement`, `appendlib`, `appendprogram`, `appendstage`,
`appendblock`, `appendpipelement`.

## 2. Stage taxonomy

| Control | Class | Lifecycle |
|---|---|---|
| `null` | O — orchestration | once per pipeline boot |
| `{ command:'EVENT', sourceid, event }` | E — event | per matching event |
| `{ command:'LOOP', fn, inputs }` | L — loop | while `fn` truthy |
| `{ command:'RECOVERY', fn, inputs }` | R — recovery | with CCC semantics |

**Design rule.** One-shot setup → class O. Reactive behaviour → class E.

## 3. Block types

| Type | Domain | Notes |
|---|---|---|
| fn | pure | `document.`, non-local `style.` forbidden |
| writer | pure | returns `{ id, timeout, html }` |
| domquery | DOM effect | dispatches to RENDERACTOR |
| api, fetch | API effect | dispatches to APIACTOR |
| io | IO effect | host IO |
| crypto, wait, executionquery | effect | various |
| loader | polling driver | iterative fix-point |
| captureerror | composite | wraps a block |
| layoutrectify | pure + RENDERACTOR | `command: { properties: { id \| value, rules } }`; asks `ELEMENTCENSUS`, then one `LAYOUTRECTIFY` per pass | returns the rectified object, never writes it; see `LAYOUT-BLOCKS.md` |
| legibilityaudit | pure + RENDERACTOR | `command: { properties: { fn \| value \| id, options, correct } }`; `ELEMENTCENSUS` supplies the scope | rectifies one subject against `LEGIBILITYPROFILE`; see `LAYOUT-BLOCKS.md` §7 |
| asciilayout | pure + RENDERACTOR | `command: { properties: { objects \| id, design, bounds, cells, relations } }`; one `ELEMENTCENSUS` with `CHILDREN:true`, then the parse and the relation pass run locally | returns the placed objects and the relation graph, never writes; see `ASCII-LAYOUT.md` |
| canonical | pure | returns `{ values: [...] }`; handed to RENDERACTOR |
| theory | effect | theory evaluation over declared inputs; reads `command.COMMAND` / `command.properties` |
| assertion | contract | per-field contract assertions from `makecontract(...)` |
| panelcontainer | construction | sends `PANELBUILD`; outputs `panelid`, `panelobject`, `panellayout` |
| panecontainer | construction | sends `PANEBUILD`; outputs `paneid`, `paneobject`, `panecontext`, `panecontent`, `panelayout` |
| modalform | construction | sends `MODALFORM`; outputs `formid`, `formobject`, `modalparts` |

## 4. Block declaration

    makeblock(id, type, behaviour, {
        inputs:  [ '<name>', … ],
        outputs: { '<name>': '<type>', … },
        deps:    [ '<global name>', … ]
    })

## 4b. Construction types

A construction type declares `behaviour: null` and carries its work in `command.properties` — the
same shape `domquery` uses. Its compiler resolves each property through `compilepathaccessor` when the
value names an env key, sends one message to RENDERACTOR, and binds the reply into the declared output
keys. The block returns both the element ids it created and the constructed object, so the id addresses
the id-addressed commands while the object feeds stylizer and transformation blocks without a lookup.

## 5. The `deps` discipline

A behaviour reads `deps.<name>` only for names declared in its block's
`deps` array. `buildblockproperties` resolves each declared name from
`window`/`globalThis`; an undeclared name is absent.

## 5b. EVENT stages: the run env

An EVENT stage runs on a copy of the env captured at registration; its writes
are run-local and are not merged back into the pipeline env
(`hypervisoractor.js::HYPERVISORBEHAVIOREVENTTRIGGERED`). Every input a block
in such a stage declares is therefore one of exactly three things:

    1. a boot value the pipeline env already carried;
    2. a key an earlier block of the SAME run wrote;
    3. a framework-injected key — today, `event`
       (`{ type, key, targetid }`, from the triggering DOM event).

An input that is none of these is a defect: the run cannot supply it. The
observer installs listeners for `click`, `input` and `change` only; a stage
declaring any other event name registers without error but never fires.
Producers are matched by element id — or by the `window` source for
window-scoped stages — and the fired walk receives a per-event **copy** of the
env, so its writes are run-local.

## 6. The analyser gate

There are two seams. They run at different times and raise different codes.

- **Compile time.** `createblockanalyzers` (`js/factory/fnblock.js`) registers analysers for `fn` and
  `writer` only, and `compileblock` runs one only `if (analyzer)`. That seam rejects a `document.` or
  non-local `style.` access with `[KLEISLI VIOLATION]` and checks revivability. A new block type
  therefore compiles with its `compilers` registration alone; registering an analyser is a separate,
  optional choice.
- **Apply time.** `buildblockproperties` runs on every execution of a `fn`/`writer` block:
  `[FN_CONTRACT]` for a malformed declaration, `[FN_PURITY_VIOLATION]` for an undeclared free
  identifier, `[FN_ANALYSIS_FAILED]` when the parser could not run, `[FN_TOO_LARGE]` past the source
  ceiling, and the input/dep checks `[FN_INPUT_UNDECLARED]`, `[FN_INPUT_UNUSED]`,
  `[FN_DEP_UNDECLARED]`.

See `ANALYSERS.md` for the table of all seven codes and which seam raises each.

## 7. KLEISLI purity

`fn` and `writer` are pure: no DOM access. DOM reads belong in `domquery`
blocks; DOM writes in `writer` blocks. The gate reads the body's source, so it
is textual: a name that merely ends in `style` is data, a property named
`style` on a DOM node is the violation.

Declared output shapes are enforced where the value enters the env, and that
seam is the PIPELINE element: its declared `outputs` map is handed to
`mapoutputs` as the type table, so a value that violates its declaration
raises `[RESPONSE-SHAPE-VIOLATION]` naming the key, the expected shape and the
observed type. For a block, the declared keys are extracted from the return
value and written to the env, and undeclared keys are dropped — the type token
is documentation, not a check. The shape tokens are `string`, `number`,
`boolean`, `object`, `array`, `function`, `any`, each optionally suffixed with
`?` for a value that may be absent.

A block that declares exactly one output may return that value directly: the seam
binds the whole return value under the declared key, the same way a PIPELINE
element binds its child pipeline's env. A block that declares several outputs must
return them as an object keyed by the declared names, and a declared key the return
value does not carry is not bound — it is absent from the env, and a block that
reads it as an input fails at that block with `[BLOCK_INPUT_UNDEFINED]` naming the
input, not at the producer. A return value that cannot carry outputs at all — a
primitive, `null`, or an array — is refused at the seam with an
`output-carrier-not-object` diagnostic naming the element and its declared keys.

## 8. Style

ES5 throughout: `var`, `function`; no arrow functions, no `let`/`const`,
no template literals. Recursion or `Array.prototype.reduce` / `map` /
`forEach` for iteration.

## 9. Invariants

- I-1. Every declared dep is present in the block's `deps` array.
- I-2. Every `fn`/`writer` passes the analyser's three checks.
- I-3. No `fn`/`writer` reads the DOM.

## 10. Animation blocks

`modalanimation`, `paneanimation` and `animationupdate` follow the same rules and add three of their own:

- the status and completion lines are objects (`{ html, role, live, atomic }`), never strings;
- `startname` is a required property and must appear in the block's `outputs` — it names the env binding
  the starter function is written to, which is what lets several animations coexist in one pipeline;
- the condition is polled while the pipeline continues, so a block may be declared before the API call
  whose result it waits on.

The block draws its own surface into `parent` and returns two env values: `<id>animation` (the data-only
animation object) and the starter under `startname`. `animationupdate` retargets a live surface instead of
building a second one. The full surface — properties, object fields, the eight-kind motion vocabulary, the
`states` form, refusals and worked examples — is `ANIMATION-BLOCKS.md`.

## 11. Panels, panes and modal panels

```js
panelcontainer "board" { objectname: 'board' parent: 'approot' }

panecontainer "orders" { objectname: 'orders' panel: 'board' span: 2 }
panecontainer "note"   { objectname: 'note'   panel: 'board' }

fn "explain" { env.note.write(env.board.describe()) }
```

Rules that matter when authoring:

- `objectname` is required and must be listed in the block's `outputs`; it is the env name the object is bound to,
  so several panels coexist and a duplicate is refused rather than silently overwritten.
- The object answers questions (`layout`, `options`, `content`, `context`, `settle`, `describe()`) and carries the
  verbs (`insert`, `remove`, `removeByTag`, `relayout`, `setOptions`, `getOptions`, `reflect`). Absent verbs are
  absent.
- `insert` moves a node; it never clones, so an inserted animation keeps its clock.
- A panel decides its own layout from context and content, and can be told otherwise with `setOptions({name})`;
  the pin is visible in `layout.pinned` and is dropped with a reason if it becomes infeasible.
- Removal refuses to destroy a live surface unless `force: true`, which reports what it destroyed.

The full surface is `PANEL-BLOCKS.md`; the object contract is `REFLECTIVE-OBJECTS.md`.
