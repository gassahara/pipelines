# BLOCK-DISCIPLINE

## makeblock

`makeblock(id, type, behaviour, attrs)`; `attrs` are the block attrs (inputs, outputs,
allowundefinedinputs, targetlabel, replace, command, ...). Property keys are lowercase.

## Invocation arms

- fn / writer / canonical: behaviour (inputs, deps, properties); fn returns an object carrier
  (keyed {key: value} for primitives; single object output may be the object, wrapped by
  pipelinecompilers.js:403-406); writer returns {id, html}.
- io: behaviour `(inputs, env)`; one impure host operation; single output returns bare value.
- domquery: `command: {COMMAND: '<DOMQUERYCOMMANDS key>', properties: {...}}`; properties must
  be a subset of that command's BLOCKPROPS; string values resolve from declared inputs or
  dotted path accessors.
- container / animation / ascii / layout / legibility / fnencapsulation / api / fetch: own
  compilers and output contracts (see docs/PIPELINE-AUTHORING.md).

## Block type is not a command

Block types: fn, io, writer, canonical, domquery, api, fetch, wait, loader, crypto,
captureerror, theory, assertion, fnencapsulation, panelcontainer, panecontainer, modalpanel,
modalform, paneanimation, modalanimation, animationupdate, ascilayout, layoutrectify,
legibilityaudit. DOMQUERYCOMMANDS keys: gethtml, getvalue, getstyle, getposition, getlayout,
sethtml, setposition, setstyle, setvalue, setlayout, toggleclass, property, getviewport,
getscreen, matchmedia, getelements, checkoverflow, checkspacing, checkoverlap,
checkscrollability, checkcontrolledoverlay, correctoverflow, correctspacing, correctoverlap,
correctscrollability, correctcontrolledoverlay, rewritestyleattrs, consolidatestyles,
panelayout, palettegenerate, optimizecontrast, optimizeharmony, optimizetextvisibility,
optimizebuttonvisibility, verifycontrast, verifytextvisibility, verifybuttonvisibility,
verifyharmony, checkfocusvisibility, relayout.

Refusals: `[DOMQUERY] block "<id>" unknown COMMAND: <cmd>`;
`[DOMQUERY] block "<id>" command "<cmd>" rejects property "<prop>"; accepted: <list>`.

## fnencapsulation

One declared output (the capsule). `name`, `inputs` (array of strings), `returns` (object
key -> type), `outputs` ({<capsule>:'object'}). `capsule.call(...)` requires the exact inputs
count and returns a Promise of the returns-keyed object.

## OUTPUT TYPE RULES

Type specs are `name` with optional trailing `?` (docs/BLOCK-CONTRACTS.md Part A). Per arm:
- fn: declared outputs; returns object carrier (CCC default object rule on fn:<id>,
  evalstack.js:119-125; carrier rule pipelinecompilers.js:389-413); type specs declarative.
- io: one output returns bare value, many keyed; outputs declarative; one host operation.
- writer: returns `{id, html}`; outputs map optional/declarative.
- fnencapsulation: `returns` map is enforced by mapoutputs at every capsule call; null or
  undefined requires a `?` spec (`object?`, `string?`, `number?`); the single outputs key is
  the capsule object.
- domquery: outputs map follows the command reply; command contract separate.
- paneanimation / modalanimation: startname must be an output key; its entry is a presence-only
  marker `callable` (the compiler checks key presence only and writes a function into env).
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
