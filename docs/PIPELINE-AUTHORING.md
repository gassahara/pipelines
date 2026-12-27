# PIPELINE-AUTHORING


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## Block catalogue (type -> purpose)

fn, io, writer, domquery, fnencapsulation, board, modal, makecard, maketext, maketitle,
makebutton, makelabel, makeinput, makeselect, makeanimation, insertelement, asciilayout, layoutrectify,
legibilityaudit, api, fetch. See docs/BLOCK-DISCIPLINE.md for invocation arms and refusal
strings, docs/COMPOSITION.md for the element/container contract, docs/ANIMATION-BLOCKS.md,
docs/ASCII-LAYOUT.md, docs/STYLE-WALKER.md and docs/TRANSFORMATIONS.md for the rest.
The legacy container kinds (`board`, `card`, `modalpanel`, `modalform`) and animation kinds
(`cardanimation`, `modalanimation`, `animationupdate`) were retired 2026-12-25; `board`/`modal`/
`makeanimation` + `insertelement` replace them.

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
boardlayout properties: id, stack ('row'|'column'), viewport, rect ({height:'viewport'} or numbers),
against, relation, force. Its viewport prop resolves from a declared input; rect is JS geometry.
**Arrange mode** (`arrange: true`): the command measures the element's flow children (content height included,
absolute/fixed children excluded), runs the ranking engine, applies the winner as CSS grid on the element, and
answers the ranked options plus `memory` — which the next call passes back for hysteresis.

modalform/board/card contracts are **gone with the kinds**: composition blocks declare `objectname` as a
required output and publish the envelope `{id, html, element, kind, shape}` plus `<name>id`/`<name>html`
(docs/COMPOSITION.md §3). There are no `OBJOUT` key sets, no `-board`/`-host` id suffixes and no reflective
handles any more; ids are honoured or minted by the framework and always read back from the object's outputs.

## TYPE AND CONTRACT CHECKLIST

Before declaring outputs or returns, use docs/BLOCK-CONTRACTS.md: Part C authoring standard
(string | number | object | array with `?` when nullable; flags number 0/1; no function word;
fn blocks return an object carrier with primitives keyed
{key: value}; CCC message [CCC:TYPEVIOLATION] return value failed type check), Part D block
contract index (output keys per block type), Part E pipeline declaration index (which now points at
`docs/example/` rather than restating one application's stages), Part B carrier rules, Part A type-spec grammar
and exact messages.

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
  command: { COMMAND: 'rewritestyleattrs', properties: { id: 'scpanel-board', rules: 'stylerules', axes: 'boardaxes' } },
  inputs: ['stylerules', 'boardaxes'],
  outputs: {}
})
// BAD: rules resolves to an object such as boardrules =>
// [MAILACTOR] Message validation failed for RENDERACTOR: KIND at RULES (type REWRITESTYLEATTRS, expected array)
```
boardlayout with input-resolved viewport and rect at viewport height:
```
makeblock('laypanel', 'domquery', null, {
  command: { COMMAND: 'boardlayout', properties: { id: 'workbench', stack: 'column', viewport: 'currentviewport', rect: { height: 'viewport' } } },
  inputs: ['currentviewport'], outputs: { boardlayoutreport: 'object' }
})
```
```
boardlayout in arrange mode — measure the flow children, let the engine rank, apply the grid:
```
makeblock('ordercells', 'domquery', null, {
  command: { COMMAND: 'boardlayout', properties: { id: 'workbench', arrange: true, gap: 16, memory: 'lastmemory' } },
  inputs: ['lastmemory'], outputs: { arrangement: 'object' }
})
```
(the `memory` object the reply answers is what feeds the next call — hysteresis travels as a chain value, F22.)
Framework internals (registry, resolver, outbound projection, mailactor validation) are kept
separate in the [FRAMEWORK INTERNALS] section of docs/DOMQUERY-COMMANDS.md.
