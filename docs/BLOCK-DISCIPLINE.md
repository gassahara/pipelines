# BLOCK-DISCIPLINE

## makeblock

`makeblock(id, type, behaviour, attrs)`; `attrs` are the block attrs (inputs, outputs,
allowundefinedinputs, targetlabel, replace, command, ...). Property keys are lowercase.

## Invocation arms

- fn / writer / canonical: behaviour `(inputs, deps, properties)`; fn single output returns the
  bare value, multiple outputs return a keyed object; writer returns `{id, html}`.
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
