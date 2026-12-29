# DEV-COMPILERS — type-specific compilers (current contract)

All compilers have the four-argument shape `(MERGED, ID, SIG, INHERITED)` (with optional 5th `OPTIONS` arg) and
return a raw inner function `(env)`. They do not call `wrapcompiledfn` or `callwithstack`; `compileblock` wraps
each non-sync result exactly once and uses `compiled.kind` if present, else `block.type`. Trigger compilers
set `.sync = true` and return raw `{TRIGGER}` specs.

## The compiler families and extensions (all in `js/parser.js`)

Compilers are installed by `createblockcompilers(blocktypes, inheritedkeys)` (`js/parser.js`) as
`compilers[blocktypes.<type>]`; the type list itself is `createblockcompilerconstants`.

- **fn** → `compilefnblock` returns the raw `blockfn(env)`; the behaviour receives
  `(inputs, deps, properties)` and its result maps through `mapoutputs`. The analyzer (`analyzefnblock`)
  is aliased to `writer` and `fnencapsulation`.
- **writer**; behaviour returns `{id, html}`, shape-checked, target precedence
  `result.id || targetlabel || env.approot` (or `WRITERDETACH` when `detached: true`), write proof checked.
  No manual wrap.
- **io**; raw innerfn calls `io(inputdata, env)` and wraps the reply with `wrapblockresult`. One
  CCC frame only (central), and **no purity analyzer** — which is why host reads belong here.
- **domquery** · **crypto** · **wait** · **executionquery**
  · **loader** · **captureerror** · **theory** · **assertion** ·
  **api** and **fetch**, both delegating to `compilehttpblock`.
- **extensions** register through `blockinterface` and its wrappers: `objectblock` for the layout, ascii,
  and trigger kinds and for the composition kinds (`board`, `modal`, the `make*` family, `insertelement` —
  registered in `js/actors/composition.js`, which sets `raw.kind` per element), `layoutrectify`,
  `legibilityaudit`, `asciilayout`, `asciigather`, `wire`, `relayout`, the optimizer blocks, `styler`/`layout`
  and **six** trigger compilers with `.sync = true`. The container binder `OBJCOMPILER` and
  `compileanimationblock` were deleted 2026-12-25 with the kinds they compiled (`docs/FILEMAP.md` §3).

`compileblock` (`js/parser.js`) resolves a `ref` (`resolveblockref`), enforces `strictrefonly`, looks up
`constants.interfaces[block.type]`, validates parameters (`validateblockparams`), runs the analyzer when
present, calls the compiler, and wraps the result with `wrapcompiledfn` unless `iface.sync`.

## fnencapsulation

`compilers[blocktypes.fnencapsulation]` delegates to `compilefnencapsulationblock` — both
nested inside `createblockcompilers`, so no new globals. The callable is built by `makefncapsulecallable`
and the capsule is `Object.freeze({contract, call})`, written to the single declared output
key. Validation messages: `[fnencapsulation] block "<id>" must declare name as a non-empty string`,
`must have a behaviour function`, `must declare "inputs" as an array of non-empty strings`, `must declare
"returns" as an object`, `must declare "outputs" as an object`, `must declare exactly one output`, `must declare
"deps" as an array of non-empty strings`; arity `[fnencapsulation] function "<name>" expects <n> arguments
(<names>), received <m>`. Contract fields are lowercase
`{name, id, type:'fn', inputs, outputs, deps}`; the callable is CCC-wrapped under label `fn:<name>` and returns a
`mapoutputs`-validated result. `fnencapsulation` is a base block type and shares the `fn` analyzer.

## Rules

No regex, no OOP; no new top-level globals (fnencapsulation helpers are nested);
trigger `.kind`/`.sync` are runtime properties not manifest rows.
