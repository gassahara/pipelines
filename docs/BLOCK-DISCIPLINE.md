# BLOCK-DISCIPLINE


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## makeblock

`makeblock(id, type, behaviour, attrs)`; `attrs` are the block attrs (inputs, outputs,
allowundefinedinputs, targetlabel, replace, command, ...). Property keys are lowercase.

## Invocation arms

- fn / writer: behaviour (inputs, deps, properties); fn returns an object carrier
  (keyed {key: value} for primitives; a single object output may be the object, wrapped by
  `wrapblockresult`, `js/parser.js:5656`); writer returns {id, html}.
- io: behaviour `(inputs, env)`; one impure host operation; single output returns bare value.
- domquery: `command: {COMMAND: '<DOMQUERYCOMMANDS key>', properties: {...}}`; properties must
  be a subset of that command's BLOCKPROPS; string values resolve from declared inputs or
  dotted path accessors.
- container / animation / ascii / layout / legibility / fnencapsulation / api / fetch: own
  compilers and output contracts (see docs/PIPELINE-AUTHORING.md).

## Strings are data, not source (user ruling, 2026-12-27)

Behaviour bodies are scanned as raw text: `[REVIVABILITY] uses "this"` (and the free-identifier
scan) read `fn.toString()` whole — the scans stay string-blind BY DESIGN and must not be relaxed.
Prose therefore lives in `command.properties` (compiler data, outside the parsed behaviour), and
fn/writer bodies read it through their third arm: `properties.<name>`. Where a string must sit in
a body at all, it never uses the word `this`. The anims masters' status lines ("… at this instant")
were the case that forced the ruling: their bytes are preserved verbatim in properties, never
inlined in a block.

## Block type is not a command

Block types, as registered (union of `createblockcompilerconstants` and the
`blockinterface`/`objectblock`/`bothblock`/`optimizerblock` calls — full list in `docs/FILEMAP.md` §4):
fn, io, writer, domquery, api, fetch, wait, loader, crypto, executionquery, captureerror, theory,
assertion, fnencapsulation, triggerelement, triggerwindow, triggerlocation, triggerviewport, triggertime,
triggervalue, board, modal, makecard, maketext, maketitle, makebutton, makelabel, makeinput, makeselect,
makeanimation, insertelement, legibilityaudit, layoutrectify, styler, layout, styleoptimize, layoutoptimize,
writerapply, asciilayout, relayout. The legacy `board`/`card`/`modalpanel`/`modalform` and
`cardanimation`/`modalanimation`/`animationupdate` kinds were retired 2026-12-25 — compiling one now yields
`unknown block type`.
DOMQUERYCOMMANDS keys, all 42 (`js/actors/renderactors.js`): gethtml, getvalue, getstyle, getposition,
getlayout, sethtml, setposition, setstyle, setvalue, setlayout, toggleclass, property, getviewport,
getscreen, matchmedia, getelements, getelement, checkoverflow, checkspacing, checkoverlap,
checkscrollability, checkcontrolledoverlay, correctoverflow, correctspacing, correctoverlap,
correctscrollability, correctcontrolledoverlay, rewritestyleattrs, consolidatestyles,
boardlayout, palettegenerate, optimizecontrast, optimizeharmony, optimizetextvisibility,
optimizebuttonvisibility, verifycontrast, verifytextvisibility, verifybuttonvisibility,
verifyharmony, checkfocusvisibility, boardof, relayout.

Note the two name collisions: `relayout` is both a command (element re-fit, `js/actors/renderactor.js`)
and a block type (ASCII sheet replay, `js/actors/composition.js`); `asciilayout` is a block type and has no
command of the same name.

Refusals: `[DOMQUERY] block "<id>" unknown COMMAND: <cmd>`;
`[DOMQUERY] block "<id>" command "<cmd>" rejects property "<prop>"; accepted: <list>`.

## fnencapsulation

One declared output (the capsule). `name`, `inputs` (array of strings), `returns` (object
key -> type), `outputs` ({<capsule>:'object'}). `capsule.call(...)` requires the exact inputs
count and returns a Promise of the returns-keyed object.

## OUTPUT TYPE RULES

Type specs are `name` with optional trailing `?` (docs/BLOCK-CONTRACTS.md Part A). Per arm:
- fn: declared outputs; returns object carrier (CCC default object rule armed on `fn:<id>` —
  `applyccc` `js/core.js:637`, `callwithstack` `:666`; carrier rule `js/parser.js:3878`); type specs declarative.
- io: one output returns bare value, many keyed; outputs declarative; one host operation.
- writer: returns `{id, html}`; outputs map optional/declarative.
- fnencapsulation: `returns` map is enforced by mapoutputs at every capsule call; null or
  undefined requires a `?` spec (`object?`, `string?`, `number?`); the single outputs key is
  the capsule object.
- domquery: outputs map follows the command reply; command contract separate.
- makeanimation: `<name>start`, `<name>update`, `<name>motionids` and `<name>html` must all be declared outputs
  (`COMPREQUIREDOUTPUTS`); `start`/`update` are callables the compiler writes into the env, invoked from stages.
- board/modal: `objectname` must be a declared output (`COMPNAME`), `modal` additionally requires `open` at
  compile and its four plate callables in outputs (`docs/COMPOSITION.md` §2).
Authoring rule: string | number | object | array (+ `?` when nullable); flags number 0/1;
never author boolean or function words; framework-owned contracts excepted.

## DOMQUERY MESSAGE CONTRACT

Resolved command properties are validated by the message type before the handler runs.
For rewritestyleattrs, RULES must resolve to an array of styler rules (empty array allowed)
and AXES to an array of axis rules; passing the layout rules object as rules fails with
[MAILACTOR] Message validation failed for RENDERACTOR: KIND at RULES (type REWRITESTYLEATTRS,
expected array) (mailactor.js:642) and the handler is never reached. Full 40-command table,
contracts, layer separation (framework internals vs consumer accessors) and cookbook examples:
docs/DOMQUERY-COMMANDS.md.
