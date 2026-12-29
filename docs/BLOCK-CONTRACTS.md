# BLOCK-CONTRACTS — block contracts and type-spec reference

Keyword index: type spec, nullable, `?`, any, string, number, object, array, callable, response shape violation,
missing output, mapoutputs, capsule, fnencapsulation, outputs, returns, enforcement matrix, block type index.

```
Rewritten 2026-12-25 against js/ at fb41802. Earlier revisions cited js/factory/fnblock.js,
blockcompilersblocks.js, pipelinecompilers.js, evalstack.js, typesystem.js and a misspelled block type
(`ascilayout`); none of those files exist and the type name is asciilayout. See docs/FILEMAP.md.
```

## READ THIS FIRST

Part A is what the runtime does. Part B is where it is enforced. Part C is the authoring standard this
repository's applications follow. Part D is the block index. Part E is a worked declaration index of the
runnable example. Part F is the refusal catalogue. When Part A and Part C differ (`boolean`, `function`), Part A
is truth and Part C is the rule.

## PART A — RUNTIME PARSER

`MATCHESTYPES` (`js/parser.js:1862-1871`) is the entire grammar. A type spec is a string `name` with an optional
trailing `?`. Tests in source order:

```js
if (typeof SPEC !== 'string' || SPEC.length === 0) return true;                 // :1877
var OPTIONAL = SPEC.charAt(SPEC.length - 1) === '?';                            // :1878
var EXPECTED = OPTIONAL ? SPEC.slice(0, -1) : SPEC;                             // :1879
if (VALUE === undefined || VALUE === null) return OPTIONAL;                     // :1880
if (EXPECTED === 'any') return true;                                            // :1881
if (EXPECTED === 'array') return Array.isArray(VALUE);                          // :1882
if (EXPECTED === 'object') return typeof VALUE === 'object' && VALUE !== null && !Array.isArray(VALUE); // :1883
return typeof VALUE === EXPECTED;                                               // :1884
```

| name | test | non-null accepted | null / undefined | notes |
|---|---|---|---|---|
| any | `:1881` | every non-null, non-undefined value | only as `any?` | not a substitute for a known shape |
| string | `:1884` typeof | strings | only as `string?` | no coercion |
| number | `:1884` typeof | numbers incl. NaN and Infinity | only as `number?` | no range check; there is no `integer` spec word |
| boolean | `:1884` typeof | true, false | only as `boolean?` | the parser supports it; authored specs use number 0/1 — the one exception is a watched cue, see Part C |
| object | `:1883` | non-null non-array objects | only as `object?` | excludes arrays, functions, null |
| array | `:1882` | arrays | only as `array?` | — |
| function | `:1884` typeof | functions | only as `function?` | never authored as an output type word; see `callable` |
| other word | `:1884` | typeof equality only | never with `?` | unsanctioned; do not use |

Nullability: `?` is the **only** nullable marker, and it is tested before the kind test — `any` is not optional,
because `:1880` returns `false` for null/undefined unless the spec ends in `?`. `object?` accepts null and plain
objects; `any?` accepts everything; choose the narrowest name.

`DESCRIBEOBSERVED` (`:1887-1892`) reports `null`, `undefined`, `array`, then `typeof`. `mapoutputs`
(`:1894-1924`) raises:

* `mapoutputs: rawresult must be an object` (`:1896`), `mapoutputs: outputkeys must be an array` (`:1899`)
* `missing required output "<key>" from block result` (`:1913`)
* `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed <observed>` (`:1918-1920`), with
  diagnostic `KIND: 'response-shape-violation'`, `KEY`, `EXPECTED`, `OBSERVED`, `VALUE`

Traces: `any` vs `null` → FAIL; `object?` vs `null` → PASS; `object` vs `array` → FAIL; `string` vs `number` →
FAIL; absent key vs `object?` → PASS (`MATCHESTYPES(undefined, 'object?')`); `any?` vs `null` → PASS.

## PART B — ENFORCEMENT MATRIX

| declaration site | checker | when | failure |
|---|---|---|---|
| fn outputs carrier | CCC rule armed on label `fn:<id>` (`js/core.js:637`, `:666`) | every `fn` return | `[CCC:TYPEVIOLATION] return value failed type check` |
| block outputs carrier | the element seam in `js/parser.js` (`createpersistentelementwrapper`) | after the element settles | `block "<id>" declared outputs [...] but returned <kind>`; only defined keys are copied |
| fnencapsulation returns | `mapoutputs` (`js/parser.js:1880`) | every capsule call | RESPONSE-SHAPE-VIOLATION / missing output |
| fn output types | none (`compilefnblock` `js/parser.js:2152`) | — | specs are declarative; shape comes from the carrier |
| io outputs | none (`wrapblockresult` in `js/parser.js`) | — | declarative only |
| writer outputs | result shape (`compilers[blocktypes.writer]` in `js/parser.js`) | every write | `[WRITER] Block "<id>" returned invalid result`; then the write proof, whose text the render actor wraps (`docs/BLOCK-CONTRACTS.md` §WRITER MODES) |
| domquery outputs | reply mapping in the domquery compiler (`createblockcompilers`, same file) | every reply | `[RESPONSE-SHAPE-VIOLATION] DOMQUERY <cmd> …` |
| domquery message members | message type + `DOMQUERYCOMMANDS` members (`js/actors/renderactors.js`) | before the handler (`js/actors/mailactor.js`) | `[MAILACTOR] Message validation failed for <ACTOR>: …` |
| composition outputs | `COMPREQUIREDOUTPUTS` + `COMPNAME` (`js/actors/composition.js`) | compile | `block "<id>" must declare <name><key> as outputs: a control surface an author cannot name is not a contract` |
| asciilayout / layoutrectify / legibilityaudit / relayout | own compilers in `js/parser.js` | runtime | own refusal strings |
| block parameters | `validateblockparams` (`js/parser.js:1603`) against `blockparams('object'|'both', order, types)` | compile | `[BLOCKPARAMS] …`, `[BLOCKDEF] …` |

`validateexplicitblockcontract` and `validateblocktype` do not exist (`docs/FILEMAP.md` §3).

## PART C — AUTHORING STANDARD

* Use only `string`, `number`, `object`, `array`, plus `?` exactly when the value can be null or undefined.
* Narrowest name: `object?` for record-or-null, `string?` for a storage read or a `getvalue`, `number?` for a
  coordinate; never `any` for a known shape.
* Flags are `number` 0/1. The framework-declared exceptions are the framework's own: a **watched cue variable**
  must be emitted as literal `true` (`js/parser.js:3902-3903`), so a cue-emitting `fn` declares that output as
  `boolean`, and block types the framework defines keep whatever specs their `blockparams` table declares
  (`asciilayout`'s `draw`, `legibilityaudit`'s `correct`).
* Never author `function` as an output word. Capsules travel as `object`; callables published by composition
  (`<name>start`, `<name>update`, `<name>open`, `<name>close`, `<name>shown`) use the marker `callable`
  (`docs/ANIMATION-BLOCKS.md`, `docs/COMPOSITION.md` §3).
* `fn` blocks return an object carrier keyed by every declared output (primitives must be keyed). A single
  object-valued output may be the object itself. Arrays and primitives are not carriers — CCC rejects them.
* `rewritestyleattrs` `rules` must resolve to an **array** (empty is legal) and `axes` to an array; passing a
  layout-rules object fails in the mailactor before any handler runs (`js/actors/mailactor.js:783`).
* Checklist per declared key: can it be null? undefined? an array? what is the narrowest name? does every return
  branch produce it? does the carrier include it?

## PART D — BLOCK CONTRACT INDEX

| type | compiler (`js/parser.js`) | registered at | properties | outputs |
|---|---|---|---|---|
| fn | `:6121` (`compilefnblock` `:2166`) | base table `:6767` | — | declared carrier keys |
| fnencapsulation | `:6132` | base table | name inputs returns outputs deps | one capsule key |
| api / fetch | `:6134`, `:6135` (`compilehttpblock` `:5801`) | base table | route method mapping payload timeout router | declared |
| writer | `compilers[blocktypes.writer]` (params in `COREBLOCKPARAMS`, object name helper `WRITEROBJECTNAME`) | base table | `behaviour inputs outputs deps transformers targetlabel replace` — and **`detached`** | in place: `{id, html}` returned, not declared. detached: the produced object `{id, html, element, kind, shape}` under `objectname`, plus `<name>id` and `<name>html` | result shape checked; write proof on both arms, and markup hygiene at the actor seam |
| io | `:6293` | base table | — | one bare or keyed many |
| domquery | `:6308` | base table | command COMMAND properties | command key |
| crypto / wait / executionquery / loader / captureerror / theory / assertion | `:6506`, `:6519`, `:6529`, `:6552`, `:6557`, `:6561`, `:6707` | base table | per compiler | per compiler |
| maketext / maketitle / makebutton / makelabel | `COMPELEMENTCOMPILER` (`js/actors/composition.js`) | `objectblock` calls in the same file | `id?`, `text`, plus `level` (1-3) for title, `for` for label | `<name>` = `{id, html, element, kind, shape, place, overlap}`, `<name>id`, `<name>html` | typed at compile; a build that is not exactly one element is refused by the actor and reported |
| makeinput / makeselect / makecard | same | same | `type`/`options`/geometry as their own arguments | same envelope | `type` and `options` validated in the block's own check |
| makeanimation | same, then `COMPMOTION` | same | `id?`, `graphic` (exactly one element), `motion`, `condition?`, `interval?` ≥16, `timeout?`, `dwell?`, `autostart` | the envelope plus `<name>motionids`, `<name>start`, `<name>update` | motion compiled by the framework grammar, targets confined by `COMPCHECKTARGETS`, run driven in the actor (`docs/COMPOSITION.md` §3) |
| insertelement | `COMPILERINSERTELEMENT` (`js/actors/composition.js`) | same | `target` names a container object, `elements` names an array of objects | `{applied, targetid, inserted, replaced, refused, started}` | every check in the compiler (`COMPENTRYBROKEN`, `COMPMOTIONISCOHERENT`, `COMPNAMESVALUE`); the handler resolves and reports only |
| board | `COMPELEMENTCOMPILER('board','div','-board')` (`js/actors/composition.js`) | `objectblock` | `objectname` (required output), `id?`, `label?`, `x?/y?/width?/height?` | envelope `<name>` = `{id, html, element, kind: 'board', shape: 'container'}`, `<name>id`, `<name>html` | insertable kind (`COMPINSERTABLE`); markup is `role="group"` + label; no host/parts keys |
| modal | `COMPELEMENTCOMPILER('modal','div','-modal')` | same | `objectname`, `id?`, **`open` required**, `label?`, geometry | the board envelope plus `<name>open`, `<name>close`, `<name>shown` callables and `<name>isshown` | `open` refused at compile when absent (`COMPREQUIREDOUTPUTS`); backdrop/content/close wired by `MODALWIRE`, Escape closes |
| legibilityaudit | `:7999` | `:8016` | id correct options | audit report keys |
| layoutrectify | `:8111` | `:8136` | id rules census pass | rectified report keys |
| styler / layout | `APPLYBLOCKCOMPILER` `:8266` | `bothblock` `:8386`, `:8387` | dom env fn rules axes goals options mode | style/layout report |
| styleoptimize / layoutoptimize | `OPTIMIZEBLOCKCOMPILER` `:8305` (`:8335-8336`) | `optimizerblock` `:8388-8389` | dom env goals options mode | optimizer report |
| writerapply | `:8343` region | `bothblock` `:8393` | html id env transforms style layout mode | applied report |
| asciilayout | `:8476` | `objectblock` `:8556` | objects id design bounds cells relations draw context | ascii field/objects/tokens/containers/relations/report |
| relayout (block) | `:8755` | `objectblock` `:8802` | id viewport reset | `relayoutroot`, `relayouthistory`, `relayoutorders`, `relayoutreport` |
| policy | `compilepolicyblock` (`js/parser.js`) | `objectblock` in the same file | `board` (id or chain board object; runtime refusal if not found), `kind` (`layout` \| `style`), `rules` (array value in the domain's closed language), `mode` (`install` \| `drop` \| `query`, default `install`) | one carrier `{target, kind, mode, applied, rejected[], declared, effective}` | the block-compiler rule surface: it parses the rules language first (`LAYOUTRULESvalidate` / `STYLERULESVALIDATE`), then runs the actor conversation (`LAYOUTSETRULES`/`LAYOUTDROPRULES`/`LAYOUTRULESQUERY` on LAYOUTACTOR, or `STYLESETRULES`/`STYLEDROPRULES`/`STYLERULESQUERY` on STYLERACTOR), schedules a pass so the policy takes effect; scheduled relayout passes re-apply installed style policies before the optimization ladder — hard rules (WCAG floors) stay inviolable after every layer |
| triggerelement / window / location / viewport / time / value | `:7089`–`:7212` (all `.sync`) | `objectblock` `:7214-7219` | see docs/USER-APP-GUIDE.md §6 | `TRIGGER` spec |

`asciilayout` — not `ascilayout` — is the registered name. An unregistered type is refused by `compileblock`
(`:4022`) with `[compileblock] unknown block type "<type>" in block "<id>" — known types: <list>` (`:4043`), and
declaring a type twice throws `[blockinterface] duplicate block type: <TYPE>` (`:1591`).

## PART E — WORKED DECLARATION INDEX (docs/example)

The complete declaration index of a real, running pipeline is `docs/example/` — 6 stages, 22 blocks (14 + 8,
counting each trigger block), 2 files, 0 page errors. Read `pipelines/hello.js` for `io` / `fn` / `writer` /
`domquery` / triggers and
`pipelines/hellostyle.js` for `styler` plus the read-back chain. Its shape, in one line each:

| stage | kind | trigger | blocks | declarations |
|---|---|---|---|---|
| content | EVENT | `triggervalue contentboolean 150` | `wcard` writer, `cuecard` fn | `ledger` in → `{id:'card', html}`; out `lookboolean: boolean` |
| typed | EVENT | `triggerelement namefield input` | `typedget` domquery, `typedreport` fn, `cuetyped` fn | `getvalue` out `typedname: string`; ledger object; cue `contentboolean` |
| clicked | EVENT | `triggerelement again click` | `countreport` fn, `cuecount` fn | ledger in/out; cue `contentboolean` |
| boot | BOOT | — | `bootnow` io, `bootstate` fn | `bootnowms: number`, `ledger: object` |
| shell | BOOT | — | `wshell` writer, `bootcue` fn | writes the scaffold; cues `contentboolean`, `lookboolean` |
| look | EVENT | `triggervalue lookboolean 150` | `lookviewport` domquery, `lookrules` fn, `lookapply` styler, `lookcontrast` domquery, `lookfocus` domquery, `wlookstatus` writer, `lookfit` domquery | `lookview: object`, `lookRules: array`, `lookAxes: array`, `lookBand: string`, `lookBase: number`, `lookcontrast: object`, `lookfocus: object`, `lookfit: object` |

## PART F — MESSAGE AND REFUSAL CATALOGUE

* `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed <observed>` — `js/parser.js:1918`.
* `missing required output "<key>" from block result` — `js/parser.js:1913`.
* `mapoutputs: rawresult must be an object` — `js/parser.js:1896`.
* `[CCC:TYPEVIOLATION] return value failed type check` — `js/core.js:637` (`callwithstack` `:669`).
* `block "<id>" declared outputs [<keys>] but returned <kind>` — `js/parser.js:3878`.
* `[fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>` — the capsule callable,
  `js/parser.js:6062-6063` (produced by `compilefnencapsulationblock`, `:6070`).
* `[COMPOSITION] block "<id>" must declare <name><key>, … as outputs: a control surface an author cannot name
  is not a contract` — `COMPREQUIREDOUTPUTS` (`js/actors/composition.js`), diagnostic kind `composition-outputs`.
* `[COMPOSITION] block "<id>" must declare <name> as an output: objectname has to be one of the block outputs
  so the built object reaches the chain` — `COMPNAME` (same file), kind `composition-outputs`.
* `[DOMQUERY] block "<id>" unknown COMMAND: <cmd>` / `rejects property "<prop>"` — `js/parser.js:6322-6325`,
  `:6337-6341`.
* `[MAILACTOR] Message validation failed for <RECIPIENT>: …` — `js/actors/mailactor.js:783`, unknown type `:797`.
* `[trigger:<kind>] <reason>` with `diagnostic {KIND:'trigger-invalid', TRIGGERKIND}` — `js/parser.js:7085`.
* `[compileblock] P5 violation: …` — a block with no behaviour under `strictrefonly` (`js/parser.js:4027-4030`).
* `[FN_PURITY_VIOLATION] block "<id>" has undeclared free identifiers: <names>` — `analyzefnblock`
  (`js/parser.js:2045`, whitelist `:2112`).
* `[KLEISLI VIOLATION] fn block accesses DOM directly` — `js/parser.js:2155`.
* `[REVIVABILITY] <label> uses "this"` — `js/parser.js:1720`.
* `[WRITER] Block "<id>" returned invalid result` / `[WRITER-WRITE-PROOF-FAILED] writer "<id>" …` —
  `js/parser.js:6148`, `:6202`.
* `[POLICY] block "<id>" kind "<x>" is not one of layout, style` (`policy-kind`), `board "<target>" not found` (`policy-board-absent`), `rules must resolve to an array in the <kind> rules language` (`policy-rules-shape`), or a positioned rule fault (`policy-rules`, `REJECTED[]` carries every item) — `analyzepolicyblock` refuses literal rule faults at compile; `compilepolicyblock` refuses bad kinds/modes, unresolvable boards and absent board elements at run (`js/parser.js`).

## WRITER MODES

`writer` has two arms, chosen by the `detached` attribute (`js/parser.js:3950`, compiler `:6135`).

* **in place (default)** — the result needs an element to write into: `target = result.id || targetlabel || env.approot`
  (`:6173`), the actor requires that element (`WITHELEMENTRETRY`), normalises and transforms the markup
  (`RENDERHANDLER_HTML`, `js/actors/renderactorhandlers.js:580`), inserts it, and the compiler then proves the
  write by looking for the proof text inside the target (`:6221-6238`).
* **detached** — the result names an object, not a destination. The behaviour still returns `{id, html}`;
  nothing resolves a target, `targetlabel` or `approot` is never consulted, and the compiler sends
  `RENDERACTOR/WRITERDETACH` (`:6150-6170`). The actor builds the node in isolation
  (`RENDERHANDLER_WRITERDETACH`, `js/actors/renderactorhandlers.js:604`), stamps the **id onto the produced node**,
  keeps the hidden write proof inside the object, and returns a dom ref. The block publishes the same envelope an
  element block publishes, under the same static output names:

```
outputs: { objectname: 'object', objectname + 'id': 'string', objectname + 'html': 'string' }
value:   { id: 'skychart', html: '<figure>…', element: <dom ref>, kind: 'writer', shape: 'written' }
```

* **Markup hygiene is the actor's, on both arms.** `WRITEHYGIENE` (`:552`) runs on every markup string the actor
  renders: it parses the string, removes `script`, `style`, `iframe`, `object`, `embed`, `link`, `meta`, `base`,
  `form` and `title` elements, strips every `on*` attribute and any `javascript:`/`data:text/html` value on a
  URL-bearing attribute, and returns the re-serialised result. `WRITEPROOF` (`:560`) builds the hidden proof span
  by assigning `textContent`, and `WRITERENDERSOURCE` (`:571`) runs the writer transformer set over the clean
  markup. A `writer` body therefore never escapes and never names an escape helper: it returns text and structure,
  the actor decides what may render. Verified on `docs/example/compose/`: a body emitting
  `<i>dust</i> & "salt" <script>no</script>` lands as text with no `script` element in the document.

A container attaches a written object with `insertelement` (`docs/COMPOSITION.md` §4), which accepts built objects
and written objects alike; re-writing a datum re-attaches under the same id and replaces the previous object
instead of adding a second one. Ids come from the object: the actor stamps `id`, the block publishes `<name>id`,
and nothing rebuilds an id by string.
