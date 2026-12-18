# ANIMATION-BLOCKS

Types: paneanimation, modalanimation, animationupdate (registered by blockcompilersanimation).

## Properties

id, startname (required non-empty AND declared as an output key), status {html required,
role, live, atomic}, completion {html required}, condition {fn required, inputs}, motion
(object required), interval (default 150), timeout (number or null), dwell (default 240),
autostart (default true), panel (default id + '-panel'), parent (default 'body'), span.
graphic or svg supplies the SVG markup string rendered into the graphic host.

Refusals: `[ANIMATION] block "<id>" must declare startname as a non-empty string`,
`[ANIMATION] block "<id>" declares startname "<name>" but its outputs do not`,
`[ANIMATION] block "<id>" requires status.html`,
`[ANIMATION] block "<id>" requires completion.html`,
`[ANIMATION] block "<id>" requires condition.fn`,
`[ANIMATION] block "<id>" motion must be an object`,
`[ANIMATION] block "<id>" unknown motion.kind: <k>`.

## Motion grammar

kind ∈ roll, spin, translate, dash, pulse, fade, colour, frames. Or explicit states:
{clock: 'elapsed'|'time'|'date', duration, loop, start, states: [{at | after, pose:
[{command: 'ROTATE'|'TRANSLATE'|'OPACITY'|'DASH'|'FILL'|'FRAMES', degrees, x, y, value,
offset, origin, target, every}], interpolate: [{command, easing: 'linear'|'ease-out'|
'ease-in-out'}]}]}. Desugared kinds use origin as target: set origin to the first graphic
child id `<animationid>-motion-0` (ids assigned by the handler) so target is a valid element id.

## Surface ids

Handler creates `<id>-host`, `<id>-pane`, `<id>-status`, `<id>-graphic`, `<id>-text`; modal adds
`-backdrop`; graphics children receive `<id>-motion-N`. Outputs: <kind>id, <kind>object,
<kind>report, plus the startname function.

## Example

```
makeblock('astroanimsun', 'paneanimation', null, {
  command: { properties: {
    id: 'astroanimsun', startname: 'startsun', parent: 'scpanel-panel',
    status: { html: '<p></p>', role: 'status', live: 'polite', atomic: true },
    completion: { html: '<p></p>' },
    condition: { inputs: [], fn: function () { return true; } },
    motion: { kind: 'spin', duration: 1800, loop: true, origin: 'astroanimsun-motion-0' },
    graphic: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"></circle></svg>'
  } },
  inputs: [], outputs: { paneanimationid: 'string', paneanimationobject: 'object',
  paneanimationreport: 'object', startsun: 'function' }
})
```

## STARTNAME OUTPUT MARKER

The startname value in outputs is a presence-only marker: write `callable` (not a parsed
type word). ANIMATIONPROPERTIES checks only that the output key exists
(SIG.outputs hasOwnProperty startname, blockcompilersanimation.js:88) and the runtime writes
the starter function into env at the startname key (:319). Encapsulated functions returned
to consumers travel inside the fnencapsulation capsule object typed `object`. See
docs/BLOCK-CONTRACTS.md Part C.
