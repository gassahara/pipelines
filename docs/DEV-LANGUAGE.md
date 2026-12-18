# DEV-LANGUAGE — scanner, parser, type rules and fn analyzer (current contract)

The language layer scans and parses block behaviours and pipeline declarations without regex.
`js/factory/fnblock.js` contains the fn analyzer and raw fn compiler; `js/factory/tokenscanner.js`
and parser utilities provide tokenization/parsing; `js/typesystem.js` declares block-type contract
validation.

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
window global. The bootloader still requires the four named witnesses on window:
rootpipelineinitname (`astroprogram`), rootpipelineprobename (`astroprobe`), and each
frontmodule `testname` (`astroview`, `astroanim`). Inline blocks never replace those names.

## TYPE SPEC GRAMMAR (MATCHESTYPES)

A type spec is `name` with optional trailing `?`. MATCHESTYPES (js/factory/fnblock.js:265-274):
line 269 returns OPTIONAL for null/undefined, so null and undefined satisfy ONLY a `?` spec;
line 270 `any` is true for non-null/undefined values; line 271 `array` is Array.isArray;
line 272 `object` is non-null non-array; line 273 all other names compare `typeof VALUE`.
Names: any, string, number, boolean, object, array (function by typeof; never authored).
No coercion; no numeric range check.
Enforcement: mapoutputs (fnblock.js:283-323) validates fnencapsulation returns at every
capsule call; compileblock performs no output type validation. Every fn block must resolve to
a non-null non-array object: the CCC default rule on label fn:<id> (evalstack.js:119-125)
rejects primitives and arrays with [CCC:TYPEVIOLATION] return value failed type check
(evalstack.js:107); the output carrier rule (pipelinecompilers.js:389-413) requires an object
carrier for declared outputs, wraps a single missing key, and copies defined keys only. io
single-output blocks return bare values inside the behaviour; the io compiler wraps them with
wrapblockresult (blockcompilersblocks.js:326-339). fn and io type specs are declarative;
typesystem validateexplicitblockcontract checks object shapes only.
Exact errors: `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed <observed>`
and `missing required output "<key>" from block result`.
Authoring rule for astro: string | number | object | array with `?` when nullable; flags are
number 0/1; animation startname uses the presence-only marker `callable`; capsules are object.
Full tables, block index and pipeline index: docs/BLOCK-CONTRACTS.md.
