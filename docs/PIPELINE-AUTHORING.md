# PIPELINE-AUTHORING

## Block catalogue (type -> purpose)

fn, io, writer, domquery, fnencapsulation, panelcontainer, panecontainer, modalpanel,
modalform, paneanimation, modalanimation, animationupdate, ascilayout, layoutrectify,
legibilityaudit, api, fetch. See docs/BLOCK-DISCIPLINE.md for invocation arms and refusal
strings, docs/ANIMATION-BLOCKS.md, docs/ASCII-LAYOUT.md, docs/STYLE-WALKER.md and
docs/TRANSFORMATIONS.md for each contract.

## Assembly direction (block-in-function inversion)

Write blocks inline inside the root program (or pipeline thunk): call makeblock / makestage /
appendblock / appendstage directly. Do not author module-global helper functions that return
blocks, stages or pipelines. Data-only functions may build tables or strings, never blocks.
Embedded fn behaviours are inline function expressions or fnencapsulation capsules; they
create no globals. The only globals are the boot witnesses (root init, root probe, frontmodule
testnames).

## Stage and trigger shape

st = makestage('name', null) for boot stages; makestage('name', {trigger:
makeblock('id', 'triggerelement' | 'triggertime' | 'triggerwindow' | 'triggerlocation' |
'triggerviewport', null, {...})}) for event/timer stages. triggerelement sourceid must equal
an element id emitted by a writer (exact id match). triggertime delay must be a finite number
> 0; repeat optional. Stage ids must be unique.

## Blocks contract notes

layoutrectify rules key set: minwidth, minheight, maxwidth, maxheight, bounds, overlap
('ban'|'allow'), overlapallow, gap, others, obligations ({relation: left-of|right-of|above|
below|next-to|behind|front-of, target, gap}), axis ('x-first'|'y-first'). Others entries are
rect objects or id strings resolved from census relations. layoutrectify outputs: rectifiedid,
rectifiedobject, rectifiedcontext, rectifiedrelations, rectifiedreport (conforms, passes,
applied, violations, termination CONVERGED|STALLED|EXHAUSTED).
panelayout properties: id, stack ('row'|'column'), viewport, rect ({height:'viewport'} or numbers),
against, relation, force. Its viewport prop resolves from a declared input; rect is JS geometry.

modalform properties: objectname, spec, open, closeon, focus, inert, backdrop, dimension, bg,
background, transformers, viewport, parent. `dimension` is a width number, a preset
('narrow'|'normal'|'wide'|'full') or {width, height} in pixels or 'full'; `bg` (or `BG`) is the backdrop
fill and `background` is the modal form fill. Both are plain colour strings, never CSS order.
modalform spec fields read keys: id, label, name, control ('input'|'select'|'button'|...),
type, value, disabled, required, options [{value, label}], group, inputmode, size; title and
submit. Fields render one element each; SPEC.actions is ignored.
panelcontainer outputs must equal CONTAINEROUT panel keys for objectname:
<objectname>, panelid, panelement, panelobject, panellayout, panelsettle. PANELBUILD creates
#<blockid>-panel under PARENT.

## TYPE AND CONTRACT CHECKLIST

Before declaring outputs or returns, use docs/BLOCK-CONTRACTS.md: Part C authoring standard
(string | number | object | array with `?` when nullable; flags number 0/1; no function word;
callable marker for animation startname; fn blocks return an object carrier with primitives keyed
{key: value}; CCC message [CCC:TYPEVIOLATION] return value failed type check), Part D block
contract index (output keys per block type), Part E pipeline declaration index (worked astro
example), Part B carrier rules, Part A type-spec grammar and exact messages.

## COOKBOOK [CONSUMER ACCESSORS]

getviewport (properties must be {}; id is rejected):
```
makeblock('lay_vp', 'domquery', null, {
  command: { COMMAND: 'getviewport', properties: {} },
  outputs: { currentviewport: 'object' }
})
```
rewritestyleattrs GOOD (array rules and array axes) versus BAD (layout rules object):
```
makeblock('lay_apply_board', 'domquery', null, {
  command: { COMMAND: 'rewritestyleattrs', properties: { id: 'scpanel-panel', rules: 'stylerules', axes: 'boardaxes' } },
  inputs: ['stylerules', 'boardaxes'],
  outputs: {}
})
// BAD: rules resolves to an object such as boardrules =>
// [MAILACTOR] Message validation failed for RENDERACTOR: KIND at RULES (type REWRITESTYLEATTRS, expected array)
```
panelayout with input-resolved viewport and literal height:
```
makeblock('laypanel', 'domquery', null, {
  command: { COMMAND: 'panelayout', properties: { id: 'scpanel-panel', shape: 'column', viewport: 'currentviewport', height: 'viewport' } },
  inputs: ['currentviewport'], outputs: { panelayoutreport: 'object' }
})
```
Framework internals (registry, resolver, outbound projection, mailactor validation) are kept
separate in the [FRAMEWORK INTERNALS] section of docs/DOMQUERY-COMMANDS.md.
