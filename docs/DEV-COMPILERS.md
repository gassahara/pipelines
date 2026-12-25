# DEV-COMPILERS — type-specific compilers (current contract)

All compilers have the four-argument shape `(MERGED, ID, SIG, INHERITED)` and return a raw inner
function `(env)`. They do not call `wrapcompiledfn` or `callwithstack`; `compileblock` wraps each
non-sync result exactly once and uses `compiled.kind` if present, else `block.type`. Trigger compilers
set `.sync = true` and return raw `{TRIGGER}` specs.


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## The compiler families and extensions (all in `js/parser.js`)

Compilers are installed by `createblockcompilers(blocktypes, inheritedkeys)` (`js/parser.js:6029`) as
`compilers[blocktypes.<type>]`; the type list itself is `createblockcompilerconstants` (`:6767`).

- **fn** `:6121` → `compilefnblock` (`:2166`) returns the raw `blockfn(env)`; the behaviour receives
  `(inputs, deps, properties)` and its result maps through `mapoutputs` (`:1894`). Analyzer is the one at
  `:2150`, aliased to `writer` and `fnencapsulation` at `:2161-2162`.
- **writer** `:6137`; behaviour returns `{id, html}`, shape-checked at `:6148`, target precedence
  `result.id || targetlabel || env.approot` (`:6151`), write proof at `:6200-6208`. No manual wrap.
- **io** `:6293`; raw innerfn calls `io(inputdata, env)` and wraps the reply with `wrapblockresult` (`:5656`). One
  CCC frame only (central), and **no purity analyzer** — which is why host reads belong here.
- **domquery** `:6308` · **crypto** `:6506` · **wait** `:6519` · **executionquery** `:6529`
  · **loader** `:6552` · **captureerror** `:6557` · **theory** `:6561` · **assertion** `:6707` ·
  **api** `:6134` and **fetch** `:6135`, both delegating to `compilehttpblock` (`:5801`).
- **extensions** register through `blockinterface` and its wrappers: `objectblock` for the layout and trigger
  kinds and for the composition kinds (`board`, `modal`, the `make*` family, `insertelement` — registered in
  `js/actors/composition.js`, which sets `raw.kind` per element), `layoutrectify`, `legibilityaudit`,
  `asciilayout`, `relayout`, the optimizer blocks, `styler`/`layout` and **six** trigger compilers with
  `.sync = true`. The container binder `OBJCOMPILER` and `compileanimationblock` were deleted 2026-12-25 with
  the kinds they compiled (`docs/FILEMAP.md` §3).

`compileblock` (`:4022`) resolves a `ref` (`:3999`), enforces `strictrefonly` (`:4027-4030`), looks up
`constants.interfaces[block.type]`, validates parameters (`validateblockparams`, `:1617`), runs the analyzer when
present, calls the compiler, and wraps the result with `wrapcompiledfn` (`:4980`) unless `iface.sync`.

## fnencapsulation

`compilers[blocktypes.fnencapsulation]` (`:6132`) delegates to `compilefnencapsulationblock` (`:6070`) — both
nested inside `createblockcompilers`, so no new globals. The callable is built by `makefncapsulecallable`
(`:6044`) and the capsule is `Object.freeze({contract, call})` (`:6113`), written to the single declared output
key (`:6116`). Validation messages: `[fnencapsulation] block "<id>" must declare name as a non-empty string`,
`must have a behaviour function`, `must declare "inputs" as an array of non-empty strings`, `must declare
"returns" as an object`, `must declare "outputs" as an object`, `must declare exactly one output`, `must declare
"deps" as an array of non-empty strings`; arity `[fnencapsulation] function "<name>" expects <n> arguments
(<names>), received <m>` (`:6062-6063`). Contract fields are lowercase
`{name, id, type:'fn', inputs, outputs, deps}`; the callable is CCC-wrapped under label `fn:<name>` and returns a
`mapoutputs`-validated result. `fnencapsulation` is a base block type (`:6767`) and shares the `fn` analyzer.

## Rules

No regex, no OOP, no loops in new code; no new top-level globals (fnencapsulation helpers are nested);
all code files <=1000 lines; trigger `.kind`/`.sync` are runtime properties not manifest rows.
