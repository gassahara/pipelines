# DEV-LANGUAGE — scanner, parser, type rules and fn analyzer (current contract)

The language layer scans and parses block behaviours and pipeline declarations without regex.
`js/factory/fnblock.js` contains the fn analyzer and raw fn compiler; `js/factory/tokenscanner.js`
and parser utilities provide tokenization/parsing; `js/typesystem.js` declares block-type contract
validation.


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## fn analysis and compiler

`analyzefnblock` gates free identifiers against declared inputs, deps, properties and the documented
builtin whitelist (which includes window, document, console, Math, JSON, Date, RegExp, Error and other
listed intrinsics; io blocks are exempt). Comment text is skipped by tokenizer/free-identifier scan;
DOM/style checks use literal `document.` scanning and `containsstyleaccess` comment masking. These
behaviours are recorded standing gaps where they admit more than the purity ideal.

`compilefnblock` returns a raw `blockfn(env)`; it does not call `callwithstack` or `wrapcompiledfn`.
`compileblock` owns the single CCC wrap for all non-sync compiled functions. `createblockanalyzers`
maps fn blocktype to fn analyzer and aliases writer and fnencapsulation to it.

## fnencapsulation language contract

`fnencapsulation` block attrs: `name` (non-empty string), `behaviour` (function), `inputs` (ordered
array of non-empty strings), `returns` (object of return key -> string type spec), `outputs` (object
with exactly one key), optional `deps` (array of non-empty strings). Compiler runs the same
`analyzefnblock` gate with dep resolution and `mapoutputs` three-argument return validation.
Validation messages (exact): `[fnencapsulation] block "<id>" must declare name as a non-empty string`,
`must have a behaviour function`, `must declare "inputs" as an array of non-empty strings`,
`must declare "returns" as an object`, `must declare "outputs" as an object`, `must declare exactly
one output`, `must declare "deps" as an array of non-empty strings`; arity
`[fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>`.
Published value is a frozen object with lowercase `contract` and `call`; contract is JSON-safe
`{name, id, type:'fn', inputs, outputs, deps}`; `call(...values)` invokes positionally in
contract.inputs order through CCC label `fn:<name>` and resolves validated return object.

## Trigger block vocabulary

Five sync types in `js/factory/blockcompilerstriggers.js`: triggerelement (sourceid required; events
click/input/change/hover/mouseexit with hover/mouseexit DOM aliases), triggerwindow (resize/
orientationchange/popstate/hashchange), triggerlocation, triggerviewport (minwidthdelta/minheightdelta
finite >=0 defaults 8/0), triggertime (delay finite >0, repeat optional boolean). Invalid config
throws `[trigger:<kind>] <reason>` with `{KIND:'trigger-invalid', TRIGGERKIND:<kind>}`.

## Type system and constraints

`validateblocktype` whitelist and `validateexplicitblockcontract` include fnencapsulation; block
types not whitelisted fail compile. Consumer identifiers lowercase; no regex; no OOP; files <=1000
lines; wording drift in validation messages is a contract break, not a style issue.

## EMBEDDED FN VERSUS GLOBAL WITNESSES

An embedded `fn` block takes its behaviour as an inline function expression; the analyser
checks free identifiers and the call passes `(inputs, deps, properties)`. A `fnencapsulation`
block publishes one capsule output; `capsule.call(a, b, ...)` takes exactly the declared
`inputs` count and returns a Promise of the `returns`-keyed map. Neither form creates a
window global. The bootloader requires one global witness per declared name —
`rootpipelineinitname`, `rootpipelineprobename`, and each `frontmodules[].testname` — checked with
`typeof window[name] === 'function'` (`js/bootloader.js:1500`, `:1516-1517`); an application with two front
modules needs four names, one with none needs two. Inline blocks never replace those names.
See `docs/example/index.html` for the smallest honest shape.

## TYPE SPEC GRAMMAR (MATCHESTYPES)

A type spec is `name` with optional trailing `?`. `MATCHESTYPES` (`js/parser.js:1876-1885`) is the whole rule:

```js
if (typeof SPEC !== 'string' || SPEC.length === 0) return true;          // :1877  empty spec admits anything
var OPTIONAL = SPEC.charAt(SPEC.length - 1) === '?';                     // :1878
var EXPECTED = OPTIONAL ? SPEC.slice(0, -1) : SPEC;                      // :1879
if (VALUE === undefined || VALUE === null) return OPTIONAL;              // :1880  null/undefined need '?'
if (EXPECTED === 'any') return true;                                     // :1881
if (EXPECTED === 'array') return Array.isArray(VALUE);                   // :1882
if (EXPECTED === 'object') return typeof VALUE === 'object' && VALUE !== null && !Array.isArray(VALUE); // :1883
return typeof VALUE === EXPECTED;                                        // :1884  string|number|boolean|function…
```

`DESCRIBEOBSERVED` (`:1887-1892`) reports `null`, `undefined`, `array`, otherwise `typeof`. So `boolean` and
`function` are *parseable* spec words — `typeof` compares against them — but authored code does not use them:
`boolean` invites the truthiness mistake (`1` satisfies nothing, and a watched cue needs literal `true`), and
`function` cannot survive the JSON-safe contract tables these documents keep. Authored vocabulary:
`string | number | object | array`, `?` when nullable, flags as `number` 0/1, the presence-only marker `callable`
for an animation `startname`, `object` for a capsule. There is no coercion and no range check.

Enforcement: `mapoutputs` (`js/parser.js:1894`) validates a carrier against the declared keys and specs;
`compileblock` itself performs no output validation. Every `fn` must resolve to a non-null non-array object,
because the compiler arms a result rule on the label `fn:<id>` (`applyccc`/`callwithstack`, `js/core.js:637`,
`:666`), which rejects primitives and arrays with `[CCC:TYPEVIOLATION] return value failed type check`. The
element seam requires an object carrier for declared outputs and copies only defined keys
(`js/parser.js:3878`). An `io` behaviour returns a bare value, which the compiler wraps with
`wrapblockresult` (`js/parser.js:5656`). `fn` and `io` specs are declarative: they describe, and only
`mapoutputs`/CCC enforce.
Exact errors: `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed <observed>` and
`missing required output "<key>" from block result`.
Full tables, block index and pipeline index: docs/BLOCK-CONTRACTS.md.
