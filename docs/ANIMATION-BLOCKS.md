# ANIMATION-BLOCKS — `makeanimation` is the only animation block

> **Rewritten 2026-12-25 after the retirement.** The block kinds `cardanimation`, `modalanimation` and
> `animationupdate` **no longer exist**, and with them the animation-surface machinery they drove:
> `MODALANIMATETYPE`/`CARDANIMATETYPE`, `ANIMATIONSURFACEBUILD` and its `<id>-host/-board/-card/-status/-backdrop`
> id family, the `ANIMATIONSURFACES` registry, and the start-loop/frame-tick pair that rebuilt a host on every run.
> `docs/COMPOSITION.md` §5 is the contract; this file covers the motion grammar and the lifecycle that survived.

`makeanimation` is an **element block** like every other `make*` kind: it goes through `COMPELEMENTCOMPILER`,
publishes the standard envelope `{id, html, element, kind: 'animation', shape: 'graphic'}` plus `<name>id` and
`<name>html`, and nothing about it is a surface. The graphic markup given in `graphic` **is** the object root — the
animation runs live in the render actor against that one element, and motion targets can only name nodes inside it.

## Arguments

Read from `command.properties` by the element compiler path (`COMPELEMENTCOMPILER` → `COMPMOTION` → `COMPCOND`)
in `js/actors/composition.js`:

| property | contract | default |
|---|---|---|
| `objectname` | required, must be a declared output (`COMPNAME`) | — |
| `graphic` | required non-empty string: the SVG/HTML markup of the root | — |
| `motion` | required object, see grammar — `COMPMOTION` compiles it to a timeline at **compile time** and refuses an invalid one with `composition-motion` | — |
| `id` | optional string, honoured; otherwise minted `<blockid>-animation` | minted |
| `condition` | `{fn, inputs}`, checked before autostart and before each `start()` call | none (always) |
| `interval` | number of ms, ≥ 16 | 16 |
| `timeout` | number of ms, > 0 — run ends at deadline | none |
| `dwell` | number of ms ≥ 0 to hold the final pose | 240 |
| `autostart` | boolean; `false` defers the first run to `<name>start()` | true |

`motion.origin` defaults to the animation's own id when omitted, so targets are automatically confined to the
graphic. `motion.colors` and `motion.svgs` must be at least two strings for `kind: 'colour'` / `'frames'`.

## Outputs

The envelope, plus two callables (`COMPREQUIREDOUTPUTS` demands all of `start`, `update`, `motionids`, `html`):

| name | value |
|---|---|
| `<name>` | the envelope; `motion` carries the compiled timeline, `motionids` the ids of graphic children in document order |
| `<name>start()` | gates on `condition`, then starts (or restarts) the run in the actor; returns the run report |
| `<name>update(patch)` | patches `motion` / `interval` / `timeout` / `dwell` / `restart` on the **live run** — this replaces `animationupdate` |
| `<name>id` / `<name>html` | the object's id, and its markup |

Insertion starts runs: when an animation object is inserted and its `autostart` gate passed, the actor begins the
run against the node that is now in the document (`ELEMENTINSERT` → `GRAPHICSTART`). Detaching the element ends the
run; a run that exhausts its `timeout` completes and retires on its own.

## Motion grammar

Compiled by `ANIMATIONMOTION` (`js/factory/design.js`) — unchanged by the retirement, it is the framework grammar:

```
kind ∈ roll | spin | translate | dash | pulse | fade | colour | frames
  per-kind members: colors (colour), svgs (frames), every, distance, degrees, offset …
or explicit states:
  { clock: 'elapsed' | 'time' | 'date'
  , duration: ms, loop: boolean, start: pose
  , states: [ { at | after, pose: [ { command: 'ROTATE' | 'TRANSLATE' | 'OPACITY' | 'DASH'
                                    | 'FILL' | 'FRAMES', degrees, x, y, value, offset,
                                    origin, target, every } ]
              , interpolate: [ { command, easing: 'linear' | 'ease-out' | 'ease-in-out' } ] } ] }
```

A desugared kind applies its transform to `origin`, so `origin` must name a real element; it defaults to the
animation root itself. `ANIMATIONMOTIONIDS` assigns ids to graphic children in document order
(`<id>-motion-0`, `<id>-motion-1`, …) and the envelope publishes that list as `motionids`, so an author names a
target by reading the object's output — never by reconstructing the suffix.

For explicit states, `ROTATE` separates the two roles (fixed in `63d9a64`, after the live astro glyph run
refused `mkchartglyph`): **`target` names the node to move** and **`origin` names the pivot** — either `"x y"` in viewBox user units, which the writer turns
into `transform-box: view-box; transform-origin: x px y px`, or an element id, whose bbox centre becomes the
pivot. A `ROTATE` with no `target` keeps the legacy shape (the origin, if it is an id, is the node moved).
Coordinate pivots are not ids and take no part in containment; id-valued targets AND id-valued origins must all
resolve inside the graphic.

Motions that target outside the graphic are refused at compile with `composition-motion-target`; a motion whose
timeline cannot be built is `composition-motion`. Both are compiler refusals — the render actor never sees an
animation it would have to reject at run time.

## Example

```js
makeblock('sunriseglyph', 'makeanimation', null, {
  command: { properties: {
    objectname: 'sunrise',
    graphic: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"></circle></svg>',
    motion: { kind: 'spin', duration: 1800, loop: true },
    condition: { inputs: [], fn: function () { return daytime(); } },
    interval: 16, dwell: 240
  } },
  inputs: [],
  outputs: { sunrise: 'object', sunriseid: 'string', sunrisehtml: 'string',
             sunrisestart: 'callable', sunriseupdate: 'callable', sunrisemotionids: 'array' }
})
```

`insertelement(board, [sunrise])` places the glyph and starts the spin when the gate passes;
`sunrisestart()` runs it on demand; `sunriseupdate({ motion: { kind: 'pulse', duration: 900 } })` retargets the
live run. No host is built, no ids are minted from a suffix convention, and the animation lives or dies with the
object it was made from.
