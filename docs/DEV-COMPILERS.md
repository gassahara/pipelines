# DEV-COMPILERS — type-specific compilers (current contract)

All compilers have the four-argument shape `(MERGED, ID, SIG, INHERITED)` and return a raw inner
function `(env)`. They do not call `wrapcompiledfn` or `callwithstack`; `compileblock` wraps each
non-sync result exactly once and uses `compiled.kind` if present, else `block.type`. Trigger compilers
set `.sync = true` and return raw `{TRIGGER}` specs.

## The six compiler families and extensions

- fn: `compilefnblock` in `js/factory/fnblock.js` returns raw `blockfn(env)`; behavior receives
  `(inputs, deps, properties)` and result maps through `mapoutputs`; analyzer aliases writer and
  fnencapsulation to fn analyzer.
- writer: raw innerfn in `js/factory/blockcompilersblocks.js`; behavior returns `{html, id}` through
  mapoutputs; no manual wrap.
- io: raw innerfn wraps `io(inputdata, env)` with `wrapblockresult`; one CCC frame only (central).
- domquery/crypto/wait/executionquery/captureerror/theory/assertion: raw inner functions;
  captureerror returns `merged.behaviour`; no manual wrap.
- API/loader blocks in `js/factory/blockcompilers.js`: raw inner functions; no manual wrap.
- extensions: containers (`CONTAINERCOMPILER` sets `raw.kind = KIND`), animation
  (`innerfn.kind = 'animation'`), layout, ascii, legibility, and five trigger compilers with
  `.sync = true` in `js/factory/blockcompilerstriggers.js`.

## fnencapsulation

Compiler `compilefnencapsulationblock` and callable `makefncapsulecallable` are nested inside
`createblockcompilers` in `js/factory/blockcompilersblocks.js` (no new globals). Validation messages:
`[fnencapsulation] block "<id>" must declare name as a non-empty string`, `must have a behaviour
function`, `must declare "inputs" as an array of non-empty strings`, `must declare "returns" as an
object`, `must declare "outputs" as an object`, `must declare exactly one output`, `must declare
"deps" as an array of non-empty strings`; arity
`[fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>`.
It publishes a frozen lowercase capsule `{contract, call}`; contract fields
`{name,id,type:'fn',inputs,outputs,deps}`; callable is CCC-wrapped with label `fn:<name>` and returns
validated `mapoutputs` result. Registration: base blocktypes and typesystem include
`fnencapsulation`; analyzer alias in `createblockanalyzers`.

## Rules

No regex, no OOP, no loops in new code; no new top-level globals (fnencapsulation helpers are nested);
all code files <=1000 lines; trigger `.kind`/`.sync` are runtime properties not manifest rows.
