# FIT — FIXED / AUTOFIT / REFIT sizing policy

This file is the contract for a card's **FIT** sizing policy and the dynamic fit orders in the wire
language. Authority for the wire grammar remains `js/factory/ascii.js`; for the relayout engine,
`js/actors/renderactor.js`; for the makers and the per-card button, `js/actors/composition.js`.

## 1 — The three modes

A card's dimensions are governed by one of three FIT modes:

- **FIXED** — dimensions are specified and locked. The card is an **anchor**: the board solves around
  it and the fit pass does not resize it. A fixed card must declare width and height.
- **AUTOFIT** `[horizontal|vertical|both]` — the renderactor measures the box's content (images, sized
  text, lines, …) and sets a concrete pixel size from viewport + content so the whole content is shown.
  CSS does not do this; the actor computes the number. The axis selects width, height, or both (default
  `both`). AUTOFIT communicates with the **BOARD only** (the board clamps/governs); it does not move
  siblings.
- **REFIT** — the content may grow. When it does, the box grows **and** the elements below or beside it
  move/resize so the organization is preserved while the content stays visible. REFIT communicates with
  the BOARD **and** siblings. If a beside sibling also carries `refit`, or resizing is impossible,
  ORGANIZATION moves that sibling below so the refit can happen.

Because flex and tables are disallowed for drawing, every card/board is positioned with relative
coordinates and always has a resolved X/Y (the actors decide one even when the author declares no
position). Resizing or moving one card therefore displaces its siblings — a card's resize/move is a
**conversation**: card → BOARD (board enforces policies) and card → siblings (they move/resize to give
space). This is the LAYOUTACTOR↔RENDERACTOR conversation carried by the layout-signal system.

The ideal: when a card moves and changes dimensions, all other cards redistribute to maintain the layout
— at least their **relative positioning and relative sizing** are preserved, while their absolute
positions/sizes change to keep the organization coherent. FIXED cards are the anchors the board solves
around.

## 2 — The `fit` layout command

A layout-domain domquery command selects the policy, usable from a pipeline **and** from the per-card
button:

```
fit { id, mode, axis? }      mode: fixed | autofit | refit   (axis only for autofit)
```

`fit` → message `LAYOUTFIT` → LAYOUTACTOR → `RENDERHANDLER_LAYOUTFIT` → `FITREGISTER(id, mode, axis)`.
`fitmonitor { id, order, axis? }` remains for the wire path (autofit/refit). Both register into the same
renderactor **monitor table** (`LAYOUTSTATE`), re-analysed **with every RELAYOUT pass** (the pass that
already runs whenever renderactor performs a change). No new trigger, no polling.

## 3 — FIT on the makers (required)

`makecard` **requires** `fit` (`fixed`/`autofit`/`refit`) and declares dimensions/position properties
(`width`, `height`, `x`, `y`, `overlap`, `place`, `fit`, `axis`). `board` declares dimensions/position.
Allowance rules:

| object | no dimension | no position |
|---|---|---|
| card, FIT=fixed | must specify width + height | allowed (actors decide) |
| card, FIT=autofit/refit | allowed (content-sized) | allowed (actors decide) |
| root board | allowed = 100% | allowed = (0,0) |
| sub-board | allowed = autofit | allowed = (0,0) |

`makecard` registers its fit at build time (sends `LAYOUTFIT`). The wire generator (`asciiwiregenerate`)
supplies `fit` on each `makecard`: the box's fit order if present, else `fixed` when both dimensions are
drawn, else `autofit`; the autofit axis is carried.

## 4 — The wire language

Written as bare words inside a closed box (alongside, not instead of, the `[id]` label):

```
+----------------+
| [sky]          |
| autofit vertical|
+----------------+
+----------------+
| [bodies]       |
| refit          |
+----------------+
```

Grammar rules (`asciiwirefit`, `ASCIIWIREORDERS = [fixed, autofit, refit]`):

- a box carries **one** order; stating two orders is refused `WIRE_FIT` with the second order's position;
- `autofit` takes an optional axis word `horizontal` / `vertical` / `both` (default `both`);
- `fixed` and `refit` take no axis;
- an order-free box is unchanged (`FIT.ABSENT === true`); other bare words remain decoration.

The parsed order is `BOX.FIT = { ABSENT, ORDER, AXIS, ROW, COL }`.

## 5 — The mechanism

1. **Compile.** `asciiwiregenerate` emits, per labelled box with a fit order, one domquery block in the
   section BOOT stage after the box is built and mounted: `fitmonitor { id, order, axis? }` → `FITMONITOR`
   → LAYOUTACTOR. `makecard` separately registers its required `fit` via `LAYOUTFIT`.
2. **Register.** `FITREGISTER(id, order, axis)` stores `LAYOUTSTATE.fitset(id, { ID, ORDER, AXIS })`.
   Unknown mode/axis is refused (`APPLIED:false`).
3. **Re-fit.** `RELAYOUTPASS` runs `RELAYOUTFITPASS(CTX)` as its **final** stage. It iterates every
   registered id present in the document: `fixed` → anchor (no resize, `fixed-anchor`); `autofit` →
   `FITAUTOFIT`; `refit` → `FITREFIT`. Results land in `REPORT.MONITORFIT` and the RELAYOUT response.

Because the after-hook schedules a relayout on every renderactor change, any content write that touches a
monitored box re-runs the fit pass — "refitted every time content changes".

### Geometry authority

- monitored ids are skipped by `RELAYOUTPROPOSALS` (the generic extend/stretch/shrink fit) so the two
  authorities never compete;
- monitored ids are exempt from `LCCORRECTOVERFLOWDOC`'s 80% scroll wrapper (they self-size);
- the fit pass runs last and owns the monitored box's width/height directly. Drawn-geometry
  (`DRAWHONOURS`) still binds every *non-monitored* box; an order is an explicit grant of sizing
  authority over that one box. A FIXED card is an anchor the redistribution solves around.

## 6 — The algorithms

`FITCONTENT(EL)` = `ceil(max(rect, scroll) + border)` on each axis, plus the rect edges.

**FIXED**: no sizing write; the card holds its declared dimensions (`fixed-anchor`).

**AUTOFIT** (`FITAUTOFIT`):
- horizontal: `width = clamp(contentW, 1, min(viewportW, parentRight) − left)` — concrete px, never wider
  than the parent container or viewport space available at the box's position;
- vertical: `height = max(1, contentH)` — grows to the content (a report may be taller than the viewport;
  the page scrolls, the box does not clip);
- both: both writes. Board-only; siblings are not moved.

**REFIT** (`FITREFIT`):
- `growH/growW = max(0, content − current)`; if neither grows, `content-fits`, no action;
- grow the box to content (`height`/`width` px);
- for each visible sibling sharing the parent (converting `%` `top`/`left` to parent-relative px):
  - **below** (top ≥ box bottom, overlapping horizontally) and `growH>0` → `top += growH` (`push-down`);
  - **beside** (to the right, same band) and `growW>0` → if the sibling also has `refit` or there is no
    room, move it below (`reflow-top`, `reflow-left`); otherwise shift `left` past the box (`shift-beside`)
    and resize its width to the remaining room (`resize-beside`).
- every action is reported in `ACTIONS`.

**Resize / move redistribution** (`RELAYOUTCARDREFLOW`): the layout commands `resize` (LAYOUTRESIZE) and
`setposition`/move (SETPOSITION) post the changed dimension/position into the board signal conversation
and, for a card, reflow siblings: an overlapping below-sibling is pushed down, an overlapping beside-sibling
is shifted right (via `flowmove` signals), preserving relative order. Appearance-only `setstyle` is
unaffected (reflow triggers only on a left/top move). This is the first step toward whole-board
redistribution preserving relative position **and** sizing.

**The `overlap` switch.** Redistribution is **overlap-preserving by default** (`overlap: 0`): the card
talks to the board **and** siblings, so a move/resize reflows neighbors to avoid overlap. Setting
`overlap: 1` means the card talks **only to the board**, not siblings — the move/resize may then overlap
other elements. `overlap` is a `makecard` property (default `0`, stored as `data-overlap`) and a per-call
override on `resize` / `setposition` (`OVERLAP`); the command value wins over the card default
(`OVERLAPALLOWED`).

## 7 — The per-card fit button

Every card carries a fit-toggle button (like the modal close button). `COMPMARKUP` adds an absolutely
positioned button to the card; `CARDWIRE` (mirroring `MODALWIRE`) labels it with the current mode and wires
click to cycle `fixed → autofit → refit` via the `fit` command (`LAYOUTFIT`). It is wired on insert
(`RENDERHANDLER_ELEMENTINSERT`), and the mode travels through the insert entry (`FIT`). The same command is
usable from a pipeline.

## 8 — Files changed

| file | change |
|---|---|
| `js/factory/ascii.js` | `ASCIIWIREORDERS` adds `fixed`; `asciiwirefit`; `asciiwiregenerate` supplies `fit` on `makecard` |
| `js/actors/renderactors.js` | `fit` domquery command (`LAYOUTFIT`); `fitmonitor` retained |
| `js/actors/renderactor.js` | `FITMODES`; `FITREGISTER` accepts fixed; `RELAYOUTFITPASS` fixed-anchor; `LAYOUTFIT` message + handler; `RELAYOUTCARDREFLOW` |
| `js/actors/renderactorhandlers.js` | resize/setposition post signals + card sibling reflow |
| `js/actors/composition.js` | `makecard` required fit + declared dims/position; `board` props; card fit button + `CARDWIRE` |
| `docs/AUTOFIT-REFIT.md` | documentation |

## 9 — Limitations / next

- Resize/move redistribution (`RELAYOUTCARDREFLOW`) is a first step: it resolves overlap and preserves
  relative order. Whole-board redistribution preserving relative position **and** proportion (the ideal)
  is the next refinement; FIXED cards are the anchors.
- REFIT reflow handles one growth direction per sibling; multi-level cascade converges incrementally as
  the pass re-runs on each change.
- AUTOFIT vertical is content-driven and uncapped by design (tall reports scroll the page).
- `fit` is required on `makecard`: frontends' direct `makecard` calls must supply it (the wire path does
  automatically).
- A live browser probe (real `scrollWidth`/`getBoundingClientRect`) is the remaining visual confirmation.