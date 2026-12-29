# The compiler pipeline

Pipeline authoring builds declarative stage/block values (`pipeline`, `makestage`, `makeblock`,
`appendblock`, `appendstage`, `run`, `compile`). A block is compiled once through `compileblock`
(`js/parser.js`), which resolves `ref`, validates params, runs the analyzer, invokes the type compiler,
and returns the executable function.
## compileblock seam

Compilers have the four-argument shape `(MERGED, ID, SIG, INHERITED)` and return a raw inner function
`(env)` — they must not call `wrapcompiledfn` or `callwithstack`. For non-sync blocks `compileblock`
computes `kind = compiled.kind || block.type`, requires the compiler result to be a function (else
`[compileblock] compiler "<type>" returned no compiled function for block "<id>"`), and wraps once
with `wrapcompiledfn(compiled, kind, id)`. Trigger compilers set `.sync = true` and return raw sync
`{TRIGGER}` objects; `registereventstage` reads them synchronously.

## Analyzers and types

`createblockanalyzers` aliases the fn analyzer (`analyzefnblock`) to `writer` and `fnencapsulation`;
`buildblockproperties` deep fn/writer purity gate remains fn/writer. Base blocktypes include `fnencapsulation`.
Compiler table entries are `compilefnblock` raw, writer/io/domquery/crypto/wait/
executionquery/captureerror/theory/assertion raw, API/loader raw, and the composition/animation/layout/
ascii/legibility/trigger extensions via `blockinterface`/`objectblock`/`bothblock`/`optimizerblock`.
Composition compiler sets `raw.kind = KIND`; animation sets `innerfn.kind = 'animation'`.

## fnencapsulation

Block attrs: `name` non-empty string, `behaviour` function, `inputs` ordered non-empty string array,
`returns` non-empty object of string type specs, `outputs` object of exactly one key, optional
`deps` array of non-empty strings. It publishes a frozen lowercase capsule `{contract, call}`:
contract `{name,id,type:'fn',inputs,outputs,deps}`; `call(...values)` checks arity
`[fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>` and invokes
positionally in contract input order via CCC label `fn:<name>`, mapping validated returns.
Compiler and callable are nested inside `createblockcompilers` (`js/parser.js`);
no new global. Validation messages are listed in USER-APP-GUIDE §9.

## Adding a block type

1. Declare the type in `createblockcompilerconstants()` or register through `blockinterface` /
   `objectblock` / `bothblock` / `optimizerblock` (`js/parser.js`).
2. Register a raw compiler of shape `(MERGED,ID,SIG,INHERITED,OPTIONS)` returning `function(env)`; do not wrap.
   Set `.kind` only when overriding diagnostic kind; set `.sync = true` only for synchronous
   trigger-style compilers.
3. Add analyzer alias if fn semantics apply; declare `blockparams` for parameter validation; update
   manifest only if the type lives in a new manifest row.
4. Add compileonly/trigger probes and run static `node --check`; no manual wrap, no regex/OOP.

## Worked example

A fnencapsulation block `addDef` with `name:'add', inputs:['a','b'], returns:{sum:'number'},
outputs:{adder:'object'}` compiles to a block whose env output `adder` is `{contract, call}`; a later
block calls `inputs.adder.call(2,3)` and awaits `{sum:5}` (arity errors named above).

## BLOCK TYPE VERSUS DOMQUERY COMMAND

Block types registered by extensions: board, modal, makecard, maketext, maketitle, makebutton, makelabel,
makeinput, makeselect, makeanimation, insertelement, relayout, asciilayout, asciigather, wire,
layoutrectify, legibilityaudit, styler, layout, styleoptimize, layoutoptimize, optimizecontrast,
optimizeharmony, optimizetextvisibility, writerapply, and the six triggers. Core types (14): fn,
fnencapsulation, io, writer, domquery, api, fetch, wait, loader, crypto, executionquery,
captureerror, theory, assertion. The legacy container and animation kinds (`board`, `card`,
`modalpanel`, `modalform`, `cardanimation`, `modalanimation`, `animationupdate`) were retired 2026-12-25 and
now refuse as `unknown block type`. A domquery block selects a key of DOMQUERYCOMMANDS;
listing a block type as COMMAND fails with
`[DOMQUERY] block "<id>" unknown COMMAND: <cmd>`. Property keys outside the command's
DOMQUERYBLOCKPROPERTIES fail with `[DOMQUERY] block "<id>" command "<cmd>" rejects property "<prop>";
accepted: <list>`. Adding a block type: extension compiler via `blockinterface` (`js/parser.js`);
adding a command: `DOMQUERYCOMMANDS` entry with `MSGTYPE` and `BLOCKPROPS` (`js/actors/renderactors.js`).
Full text: docs/BLOCK-DISCIPLINE.md.

## OUTPUT TYPE ENFORCEMENT

`compileblock` (`js/parser.js`) performs no output type validation: it
passes `{inputs, outputs}` to the type compiler. The only output/returns type checker is
`mapoutputs` (`js/parser.js`), called by the fnencapsulation callable at every
capsule call; it parses specs as `name['?']` using `MATCHESTYPES`:
null/undefined pass only with `?`; `any` is non-optional; `object` excludes
arrays and null; `array` uses `Array.isArray`; other names use `typeof`.
`fn` outputs are not type-validated but must be an object carrier: CCC attaches a default
resultrule to label `fn:<id>` requiring a non-null non-array object (`js/core.js`, error
`[CCC:TYPEVIOLATION]`), and the element seam (`js/parser.js`) rejects a non-object
result when outputs are declared (`block "<id>" declared outputs [...] but returned <kind>`),
wraps a single missing output key under the whole object, and copies defined keys only.
`io` compiler wraps bare returns with `wrapblockresult`. Composition kinds enforce their own output key set at
compile: `COMPNAME` requires the object name to be a declared output and `COMPREQUIREDOUTPUTS` the derived keys
(`html`, and per kind `start`/`update`/`motionids`, `open`/`close`/`shown`/`isshown`) — the replacement for the
deleted `startname` presence-check and `OBJOUT` key sets;
`validateblockparams` checks block parameter shapes against `blockparams` declarations.
Exact failures: `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed
<observed>` and `missing required output "<key>" from block result`. Full reference:
docs/BLOCK-CONTRACTS.md.
