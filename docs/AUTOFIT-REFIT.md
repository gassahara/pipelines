# AUTOFIT / REFIT — dynamic fit orders in the wire language

Status: implemented in the framework, gated by `tools/fitcheck.js` (22/22). This file is the contract
and the feasibility record for the two new box labels. Authority for the wire grammar remains
`js/factory/ascii.js`; for the relayout engine, `js/actors/renderactor.js`.

## 1 — The request

Two labels written inside a wire box become **dynamic orders executed by RENDERACTOR**, not CSS:

- `autofit [horizontal|vertical|both]` — the renderactor measures the box's content (images, sized
  text, …) and sets a concrete pixel size from viewport + content. CSS does not do this; the actor
  computes the number. The axis selects width, height, or both. Default axis is `both`.
- `refit` — the content may grow. When it does, the elements below or beside the box are resized so
  the organization is preserved while the content stays visible. If a beside sibling also carries
  `refit`, or resizing is impossible, ORGANIZATION moves that sibling below so the refit can happen.

Both are registered into a renderactor **monitor table** and re-analysed **with every RELAYOUT pass**
(the pass that already runs whenever renderactor performs a change). No new trigger, no polling.

## 2 — Feasibility (why this lands cleanly)

| need | existing primitive | where |
|---|---|---|
| re-fit on every content change | `RENDERRELAYOUTAFTER` after-hook schedules `RELAYOUTPASS` after every mutating RENDERACTOR message (DRAW, SETHTML, WRITERDETACH, ELEMENTINSERT, SETSTYLES, …) | renderactor.js |
| content measurement | `RELAYOUTINTRINSIC` (scrollWidth/scrollHeight + rect), `RELAYOUTPARENTBOX`, `RELAYOUTMEASURE` headroom | renderactor.js |
| actor registration | `REGISTERACTORMESSAGE` auto-maps a message type to its actor via `ACTORFORTYPE`; domquery commands are a frozen table auto-whitelisted at compile | mailactor.js / renderactors.js / parser.js |
| carry the labels | bare words inside a box are already collected as `BOX.WORDS`; `autofit`/`refit` are glyph-free so they satisfy the wire-stream law | ascii.js `asciiwirehulls` |
| emit per-box messages | `asciiwiregenerate` builds the section stage block list | ascii.js |
| no feedback loop | the fit pass writes `EL.style` directly (not an actor message), so it does not re-trigger the after-hook; `RELAYOUTSTATE.INPASS` refuses reentry | renderactor.js |

The one genuine risk is REFIT sibling reflow: it is geometric heuristic, and jsdom has no layout
engine, so the gate mocks rects to assert deterministic outcomes.

## 3 — The language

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

Grammar rules (`asciiwirefit`):

- a box carries **one** order; stating both `autofit` and `refit` (or two orders) is refused
  `WIRE_FIT` with the second order's position;
- `autofit` takes an optional axis word `horizontal` / `vertical` / `both` (default `both`);
- `refit` takes no axis;
- an order-free box is unchanged (`FIT.ABSENT === true`); other bare words remain decoration.

The parsed order is `BOX.FIT = { ABSENT, ORDER, AXIS, ROW, COL }`.

## 4 — The mechanism

1. **Compile.** `asciiwiregenerate` emits, per labelled box, one domquery block in the section BOOT
   stage after the box is built and mounted:
   `fitmonitor { id, order, axis? }` → message `FITMONITOR` → LAYOUTACTOR.
2. **Register.** `RENDERHANDLER_FITMONITOR` calls `FITREGISTER(id, order, axis)`, storing
   `FITMONITOR[id] = { ID, ORDER, AXIS }`. Unknown order/axis is refused (`APPLIED:false`).
3. **Re-fit.** `RELAYOUTPASS` runs `RELAYOUTFITPASS(CTX)` as its **final** stage (after the correction
   ladder, before remeasure). It iterates every registered id that exists in the document and applies
   the order. Results land in `REPORT.MONITORFIT` and the RELAYOUT response.

Because the after-hook schedules a relayout on every renderactor change, any content write that
touches a monitored box (or anything else) re-runs the fit pass — "refitted every time content
changes".

### Geometry authority

- monitored ids are skipped by `RELAYOUTPROPOSALS` (the generic extend/stretch/shrink fit) so the two
  authorities never compete;
- monitored ids are exempt from `LCCORRECTOVERFLOWDOC`'s 80% scroll wrapper (they self-size);
- the fit pass runs last and owns the monitored box's width/height directly. Drawn-geometry
  (`DRAWHONOURS`) still binds every *non-monitored* box; an order is an explicit grant of sizing
  authority over that one box.

## 5 — The algorithms

`FITCONTENT(EL)` = `ceil(max(rect, scroll) + border)` on each axis, plus the rect edges.

**AUTOFIT** (`FITAUTOFIT`):
- horizontal: `width = clamp(contentW, 1, viewportW − left)` — concrete px, never wider than the
  viewport space available at the box's position;
- vertical: `height = max(1, contentH)` — grows to the content (a report may be taller than the
  viewport; the page scrolls, the box does not clip);
- both: both writes.

**REFIT** (`FITREFIT`):
- `growH/growW = max(0, content − current)`; if neither grows, `content-fits`, no action;
- grow the box to content (`height`/`width` px);
- for each visible sibling sharing the parent:
  - **below** (top ≥ box bottom, horizontally overlapping) and `growH>0` → `top += growH`
    (`push-down`), preserving the vertical organization;
  - **beside** (to the right, same band) and `growW>0` → if the sibling also has `refit` or there is
    no viewport room, move it below the grown box (`reflow-below`); otherwise resize its width to the
    remaining viewport space (`resize-beside`).
- every action is reported in `ACTIONS` (`grow-height`, `push-down:<id>:<top>`, `reflow-below:<id>`,
  `resize-beside:<id>:<w>`).

## 6 — Files changed

| file | change |
|---|---|
| `js/factory/ascii.js` | `ASCIIWIREORDERS`/`ASCIIWIREAXES`; `asciiwirefit`; `BOX.FIT` in bind; per-box `fitmonitor` emission in `asciiwiregenerate` |
| `js/actors/renderactors.js` | `fitmonitor` domquery command; monitored-id exemption in `LCCORRECTOVERFLOWDOC` |
| `js/parser.js` | `ORDER`/`AXIS` in the domquery message projection |
| `js/actors/renderactor.js` | `FITMONITOR` table, `FITREGISTER`/`FITUNREGISTER`, `FITCONTENT`, `FITAUTOFIT`, `FITSIBLINGS`, `FITREFIT`, `RELAYOUTFITPASS`, `FITMONITOR` message + handler, `MONITORFIT` in the pass/report/response, monitored-id skip in `RELAYOUTPROPOSALS` |
| `tools/fitcheck.js` | new jsdom gate (22 assertions) |
| `docs/TOOLS.md`, `docs/AUTOFIT-REFIT.md` | documentation |

## 7 — Verification

- `node tools/fitcheck.js` → **22 pass / 0 fail**: grammar (axis, refit, default both, two-order
  refusal), generator (one fitmonitor per labelled box, order+axis carried, order-free sheet clean),
  domquery compile + unknown-property refusal, registration handler, autofit both/horizontal-clamp/
  vertical-grow, refit grow + push-down + reflow-below, and `RELAYOUTPASS.MONITORFIT`.
- `node tools/astrocheck.js ../../astro/frontend/pipelines` → PASS (framework still compiles the
  frontend; stages 29 blocks 570 fn 82 writer 60 io 36).
- `node tools/asciidesign.js ../../astro/frontend/designs/*.txt` → 36/36 PASS (drawing language
  unchanged).

## 8 — Limitations / next

- REFIT reflow is a first heuristic: it handles one growth direction per sibling and uses the
  viewport for beside-resize room. Multi-level cascade reflow (a pushed sibling itself overflowing)
  is not yet iterated; the pass re-runs on the next change, which converges incrementally.
- AUTOFIT vertical is content-driven and uncapped by design (tall reports scroll the page). A capped
  variant could be added as an axis modifier if a viewport-bound height is wanted.
- jsdom performs no layout; numeric outcomes are proven against mocked rects. A live browser probe
  (real `scrollWidth`/`getBoundingClientRect`) is the remaining visual confirmation.