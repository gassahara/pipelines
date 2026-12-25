# ANIMATION-BLOCKS

Block types `paneanimation`, `modalanimation`, `animationupdate`. Registered in `js/parser.js`:
`compileanimationblock(TYPE)` (`:7832`) with the three instances at `:7863-7865` and
`objectblock('modalanimation'|'paneanimation'|'animationupdate', [], {}, …)` at `:7867-7869`. These are
**object-kind blocks**: `behaviour` is `null` and every input lives under `command.properties`.

The render actor implements them: `MODALANIMATETYPE` / `PANEANIMATETYPE` (`js/actors/renderactorhandlers.js:1255`,
`:1268`). The compiler picks the message from the block type (`js/parser.js:7701`, `:7744`) and sends it to
`RENDERACTOR` through `ANIMATIONSEND` (`:7622-7633`), which refuses an unbound type with
`[ANIMATION] message type not registered: <TYPE>` rather than failing obscurely later.

## Properties

Verified in `ANIMATIONPROPERTIES` (`js/parser.js:7573-7620`):

| property | contract | default |
|---|---|---|
| id | non-empty string (resolvable) | required |
| startname | non-empty string **and** a declared output key | required |
| status | `{html, role?, live?, atomic?}`, `html` required | required |
| completion | `{html}`, `html` required | required except `animationupdate` (`:7594`) |
| condition | `{fn, inputs}`, `fn` required | required except `animationupdate` (`:7598`) |
| motion | object, see grammar | `null` if absent |
| interval | number > 0 | 150 (`:7601`) |
| timeout | number > 0 or null | null (`:7602`) |
| dwell | number >= 0 | `MOTIONDEFAULTS.DWELL` (240, `:7603`) |
| panel | string | `<id>-panel` (`:7614`) |
| parent | string | `'body'` (`:7615`) |
| span | number > 0 | 1 (`:7616`) |
| autostart | boolean | true unless explicitly `false` (`:7617`) |
| graphic / svg | markup string; `svg` wins, `graphic` is the alias (`:7567-7568`) | — |

Refusals, in order (`:7575-7600`, all with `diagnostic.KIND` starting `animation-`):
`[ANIMATION] block "<id>" must declare startname as a non-empty string`,
`[ANIMATION] block "<id>" declares startname "<name>" but its outputs do not`,
`[ANIMATION] block "<id>" requires status.html`, `[ANIMATION] block "<id>" requires completion.html`,
`[ANIMATION] block "<id>" requires condition.fn`, `[ANIMATION] block "<id>" motion must be an object`,
`[ANIMATION] block "<id>" unknown motion.kind: <k>`, plus `[ANIMATION] block "<id>" must declare id as a
non-empty string` and `[ANIMATION] startname "<name>" already bound in this pipeline` (`:7759-7761` — a second
animation claiming the same output name is refused at run time, not compile time).

## Motion grammar

`kind` ∈ `roll, spin, translate, dash, pulse, fade, colour, frames`, or explicit states:
`{clock: 'elapsed'|'time'|'date', duration, loop, start, states: [{at | after, pose: [{command:
'ROTATE'|'TRANSLATE'|'OPACITY'|'DASH'|'FILL'|'FRAMES', degrees, x, y, value, offset, origin, target, every}],
interpolate: [{command, easing: 'linear'|'ease-out'|'ease-in-out'}]}]}`.

A desugared kind applies its transform to `origin`, so `origin` must name a real element. The handler assigns
ids to graphic children in document order — `<id>-motion-0`, `<id>-motion-1`, … (`ANIMATIONASSIGNIDS`,
`js/actors/renderactorhandlers.js:1318-1326`) — so the first child of the graphic host is the usual target.

## Surface ids

Built by the handler (`js/actors/renderactorhandlers.js:1343-1349`): `<id>-host`, `<id>-panel` (or `panel`),
`<id>-pane`, `<id>-status`, `<id>-graphic`, `<id>-text`, and `<id>-backdrop` for the modal kind only
(`SURFACE.backdrop` is null otherwise, `:1417`). The record handed back carries the same fields plus `ast`,
`motionkind`, `span`, `dwell`, `startedat` (`:1409-1426`).

## Outputs

`ANIMATIONSTART` writes a keyed carrier (`js/parser.js:7811-7816`): with prefix `paneanimation` or
`modalanimation` → `<prefix>id`, `<prefix>object`, `<prefix>report`, **plus the `startname` key holding the
starter function** (`OUT[PROPERTIES.startname] = RECORD.start`). `animationupdate` answers
`animationupdateid`, `animationupdateobject`, `animationupdatereport` with `{id, revision, changed, phase, at}`
(`:7838-7849`).

## Surface lifecycle (and how it differs from a modal)

`ANIMATIONSURFACE` resolves the parent with `document.getElementById(name) || document.body`
(`js/actors/renderactorhandlers.js:1330-1332`, used at `:1359`), then **deletes an existing `<id>-host` before
building** (`:1350-1357`) and creates the host with `position:relative; width:100%` for a pane or
`position:fixed; inset 0; z-index:900` for a modal (`:1361-1364`). The panel is then built inside that host
(`:1365-1372`, `:1441-1448`).

Consequences worth knowing before writing an animation block:

* `parent` is honoured by animations — unlike `modalform`, whose host record carries no `PARENT` and therefore
  lands in `document.body` (`docs/OBJECTS.md` §0b).
* An animation surface is **rebuilt**, not refreshed: listeners, timer and child nodes from the previous run are
  discarded. `animationupdate` exists to change `motion`/`status`/`completion`/`condition`/`interval`/`timeout`/
  `dwell` on a live record instead (`js/parser.js:7838-7849` answers `changed` with exactly those keys).
* Because the pane host is `position: relative`, drawn children (`<id>-graphic`, `<id>-text`) are laid out in
  flow; a modal host is `position: fixed`, so it covers the page and its backdrop is the first child
  (`:1441-1443`).


## STARTNAME OUTPUT MARKER

`startname` is checked for **presence only**: `Object.prototype.hasOwnProperty.call(SIG.outputs, STARTNAME)`
(`js/parser.js:7585`). It is not a parsed type word, so declare it as `callable` — the marker this repository
uses for "this env slot holds a function" — and never call the function from inside another block body: invoke
it through a stage that declares it as an input, or let `autostart` run it.

```
makeblock('sunrise', 'paneanimation', null, {
  command: { properties: {
    id: 'sunrise', startname: 'startsunrise', parent: 'boardroot', panel: 'boardpanel-panel',
    status: { html: '<p></p>', role: 'status', live: 'polite', atomic: true },
    completion: { html: '<p></p>' },
    condition: { inputs: [], fn: function () { return true; } },
    motion: { kind: 'spin', duration: 1800, loop: true, origin: 'sunrise-motion-0' },
    graphic: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"></circle></svg>'
  } },
  inputs: [], outputs: { paneanimationid: 'string', paneanimationobject: 'object',
                         paneanimationreport: 'object', startsunrise: 'callable' }
})
```

The ids above are this block's own: `sunrise-panel`, `sunrise-host`, `sunrise-motion-0`, because they are
derived from `id` (`:7614`, `renderactorhandlers.js:1344-1348`). `parent` defaults to `'body'`, so a pane
animation that should live inside the application root must say so — see `docs/OBJECTS.md` §3 for why the same
default puts modal surfaces outside `#approot`.
