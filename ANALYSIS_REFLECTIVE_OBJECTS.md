# ANALYSIS — THE REFLECTIVE OBJECT PROTOCOL (redesign)

Status: analysis only. Supersedes the "handle bag" recommendation of `ANALYSIS_INTEGRATION_AUDIT.md` §3, §10.
Correction accepted: the goal is **reflection**, not editing; DOM nodes are never edited by the pipeline, so
the state sanitiser is not a constraint on what a block returns. One object, methods on it, one identity.

---

## 1 THE CORRECTION, STATED

The audit proposed a separate handle so the returned object could stay data-only. That was reasoning from a
constraint that does not apply. The pipeline never edits a DOM node; the object is a **reflective surface**
over a live surface — it answers questions and it carries the verbs that ask renderactor to change that
surface. Therefore:

- the methods live **on** the object;
- the object is the identity the pipeline holds, mutates in place, and passes around;
- sanitisation is irrelevant to it. `SANITIZEFORSTATE` exists to keep a *snapshot* serialisable; a snapshot is
  a debugging artefact and loses methods by design. The live object is authoritative, and a pipeline that
  wants one after a restore re-asks its block. This is a documented consequence, not a design brake.

## 2 THE OBJECT

Every producer returns **one** object. Members split into two groups, and the split is the whole design:

**Reflective members (read, no message, never lie):**

| member | type | meaning |
|---|---|---|
| `id` | string | the root id; the address the pipeline uses everywhere |
| `kind` | string | `'panel' | 'pane' | 'modalpanel' | 'modal' | 'animation'` |
| `parts` | object | every derived id: `host`, `panel`, `pane`, `status`, `graphic`, `text`, `backdrop`, `children[]` |
| `layout` | object | the layout in force: `{ name, columns, gap, height, spans }` |
| `options` | array | the ranked candidates last computed, each `{ name, score, columns, gap, height, reason }` |
| `content` | object | what is inside, as data: `{ count, kinds, intrinsic, overflow }` |
| `context` | object | what is outside: viewport, parent box, scroll, panel box, spacing |
| `phase` | string | `idle | building | settling | live | stopped | gone` |
| `revision` | number | incremented on every accepted change |
| `settle` | data | `{ rounds, generations, converged, reason, signature, history[] }` — the fixpoint record of §2.6. **Renamed in revision 4: the record keeps the name `settle`, the verb that drives it is `settleNow(options)`** (see `ANALYSIS_PANEL_SPEC_R4.md` §1) |
| `describe()` | function | the whole reflective state as one plain record, safe to log or pass to `fn` |

**Verb members (each sends exactly one message, then updates the reflective state):**

| member | signature | message |
|---|---|---|
| `insert(entry, options)` | `entry` is an id string, an element, or another producer's object | `PANEBUILD` (or `PANELEDIT ACTION:'INSERT'`) |
| `remove(id)` | one element, by id | `PANELEDIT ACTION:'REMOVE'` |
| `removeByTag(tagname, options)` | many, by tag | `PANELEDIT ACTION:'REMOVETAG'` |
| `relayout(options)` | recompute and apply | `PANELEDIT ACTION:'LAYOUT'` |
| `setOptions(patch)` | pin or patch a layout option | `PANELEDIT ACTION:'OPTIONS'` |
| `getOptions()` | the ranked list, recomputed on demand | none — pure, over cached measurements, one `GETLAYOUT` when stale |
| `reflect()` | re-measure and refresh `content`/`context` | `GETLAYOUT` |
| `settleNow(options)` | drive the fixpoint of §2.6 to a stop condition (renamed from `settle(options)` in revision 4 — the name `settle` belongs to the record) | one per round, `GETLAYOUT` / `PANELEDIT LAYOUT` |

`getOptions()` is the only member that can answer without the render actor, and only from a measurement
younger than one frame; otherwise it asks. That keeps reflection cheap and keeps the DOM the source of truth.

## 2.5 THE COMPILER IS A MESSENGER — the rule

Understood, and it is the constraint the whole design bends to:

**The block compiler implements no verb. Every verb is one message to `RENDERACTOR`; the handler does the
DOM work.** For `insert` and `remove` that is `PANELEDIT`/`PANEBUILD`; for layout it is `GETLAYOUT` and
`PANELEDIT ACTION:'LAYOUT'`. The compiler's share of a verb is exactly three things:

1. resolve the declared properties through `CONTAINERRESOLVEPROPERTY` (or `ANIMATIONRESOLVE`);
2. send one message with the arguments, through the existing sender (`CONTAINERSEND`, `ANIMATIONSEND`);
3. write the reply's fields onto the object and bump `revision`.

Therefore, in the two compiler files:

| forbidden | because |
|---|---|
| `document.*`, `getElementById`, `createElement` | the compiler never holds a node |
| any measurement: `clientWidth`, `getBoundingClientRect`, `scrollHeight` | measurement is the handler's input to the heuristics |
| layout arithmetic: column widths, scores, candidate enumeration | the compiler does not decide layout |
| a verb body that mutates anything before the reply | the object must not claim a state the surface has not reached |
| a second sender | one sender per family, as `CONTAINERSEND` already is |

**Consequence for the heuristics file.** `panelheuristics.js` is consumed by the **handler**, not by the
compiler. It is pure — measurements in, ranked candidates out — but the caller is the file that measured.
The compiler only carries `options` from the reply onto the object. This corrects row 15's consumer in §6.

**Consequence for reflection.** `layout`, `options`, `content` and `context` are written from replies, never
computed in the compiler. `getOptions()` returns the cached list unless called with `{ refresh: true }`, which
sends `GETLAYOUT`; `describe()` composes cached fields only and sends nothing.

**Static check that makes the rule decidable** (this is what the gate will assert, on the file as read):
`blockcompilerscontainers.js` and `blockcompilersanimation.js` contain no `document.` token and no
measurement member; `renderactorhandlercontainers.js` and `renderactorhandleranimation.js` are the only files
in the family that touch the document. A compiler that needs a measurement has found a missing reply field,
not a reason to read the DOM.

## 2.6 CONVERGENCE — the async fixpoint (panel, pane, modalpanel)

A panel cannot decide its layout from one measurement, because applying the layout changes the thing that was
measured, and because half its inputs live outside it. Convergence is therefore part of the protocol, not an
optimisation:

```
        ┌──────────────── round r (one awaited message each) ───────────────┐
        │  MEASURE   viewport · parent box · scroll · panel box · census     │   GETLAYOUT
        │            ─────────────────────────────────────────────            │   (or GETVIEWPORT
        │  ENUMERATE candidates (panelheuristics, handler side)               │    + ELEMENTCENSUS)
        │  SCORE     total order of §4, hard constraints first                │
        │  APPLY     the winner, if it differs from the current signature     │   PANELEDIT LAYOUT
        └────────────────────────────────────────────────────────────────────┘
                                   │
                     signature unchanged? ──yes──▶ CONVERGED
                                   │no
                     signature seen before? ──yes──▶ CYCLE (choose best of cycle)
                                   │no
                     rounds == budget? ──yes──▶ EXHAUSTED (keep last, report)
                                   │no
                                round r+1
```

**Stop conditions, all explicit, all reported.** `CONVERGED` (chosen signature equal to the previous round's
and every width within 1 px), `CYCLE` (a signature repeats — the best-scoring member of the cycle is applied
and `reason` says so), `EXHAUSTED` (default budget 4 rounds), `INFEASIBLE` (every candidate violates a hard
constraint — nothing is applied and the current layout stands), `GONE` (the object's phase left the surface).

**Async discipline.** Each round is exactly one message and is awaited — `SEND(...).then(STEP).then(STEP)…`,
a recursive promise chain, never a timer, never a busy loop. Depth is the round budget. A convergence started
by a later verb **supersedes** the earlier one through a generation counter: a reply whose generation is stale
is discarded, so an insert during a relayout cannot apply a stale layout on top of a newer one.

**Measure-only rounds.** If the winning layout equals the current signature, no apply message is sent: the
round is a single `GETLAYOUT` and the loop ends at `CONVERGED` with `APPLIED: false`.

**Re-opening convergence.** A viewport resize, a font or image load, an insert, a remove, or `relayout()`
re-opens it. Those are coalesced by `RELAYOUTSCHEDULE`, so N inserts in one frame yield one convergence, not N.

**Where it lives.** The loop is driven by `reflectiveobject.js` (the object's own verb), the measurement and
the choice are made by the handler, and the block compiler does nothing else: it constructs the object and
sends the build message. That keeps §2.5 intact — the compiler still contains no arithmetic and no
measurement — while the recursion the design needs lives with the object that owns the verbs.

**What the pipeline sees.** `phase` is `settling` while rounds run and `live` when they stop; the object
carries `settle: { rounds, converged, reason, signature, history[] }`; `settle()` is retryable and resolves
with the same record. A pipeline that does not care simply awaits the verb it already called.

## 3 WHY "REFLECTION" CHANGES THE SHAPE OF THE DESIGN

Because the object is a surface over a surface, three things become possible that a data snapshot cannot do:

1. **The pipeline can reason about layout.** `panel.getOptions()` returns at least three ranked candidates
   with reasons; a `fn` block can pick one, or decline to pick and let the panel decide. The decision is
   visible before it is taken — that is the difference between a heuristic and a system.
2. **The object can describe itself.** `describe()` is one call that yields ids, layout, options, content and
   context; a debug `writer` or a `fn` can assert on it. No selector, no walk of the document.
3. **Containment is queryable.** `panel.parts.children` plus `content.count` let a pipeline decide "insert or
   replace" without inspecting the DOM.

None of these require editing. They require the object to answer.

## 4 THE PANEL AS A LAYOUT DECIDER

Redesign, in the terms of the correction: the panel is a dynamic object that **decides**, and it decides from
context it already has access to plus content it measures itself.

**Measurements available today** (`CONTAINERCONTEXT`, `CONTAINERCONTENT` in the container handler):
viewport, screen, document scroll, parent box, parent root bottom, panel box, sibling rows with headroom and
share, spacing, pane max width, totals; intrinsic size, element/button/text/image/scroll counts, overflow.

**Candidate space (at least three, always):**

| name | shape | when it tends to win |
|---|---|---|
| `stack` | one column | narrow parent, prose or form content |
| `split` | two columns | wide parent, drawing content, few panes |
| `grid-2` | two columns, wrapping | 3-6 panes with comparable intrinsic width |
| `grid-3` | three columns, wrapping | wide parent, many panes, tabular content |
| `sidebar` | one narrow column + one wide | a single short pane plus a dominant one |

**Scoring total order** — deterministic, explainable, no floating point comparisons without a tie-break:

1. Hard: a candidate whose column width is below the widest pane's minimum is discarded (not penalised).
2. Hard: DOM order preserved — a candidate may change width, wrapping and gap only; never node order.
3. Compare: overflow introduced (fewer is better).
4. Compare: unused width at the right edge (less is better).
5. Compare: row raggedness — the standard deviation of the last row's fill (less is better).
6. Compare: content-kind affinity (`form` prefers `stack`, `drawing` prefers `split`, `tabular` prefers
   `grid-3`, `prose` prefers `stack`).
7. Tie-break: fewer columns, then `stack`.

The result is `options`: a ranked array with a reason string per row. `layout` records the chosen one and
whether it was chosen by the panel or pinned by the pipeline (`layout.pinned`).

**When it decides again:** on insert, on remove, on a viewport resize (the handler coalesces through
`RELAYOUTSCHEDULE`), and on `relayout()`. Never synchronously inside a verb — a verb resolves after the pass.

## 4.5 THE HEURISTIC SYSTEM — context and content, both classified

This path is not a builder and not a string rewriter. No markup is parsed, re-written or re-emitted; nodes are
moved and resized, and every number is a **decision**. The decision is a pure function of two classified
records, and it must be explainable and reproducible.

**Context classes** (from `CONTAINERCONTEXT`, measured per round):

| axis | classes | thresholds |
|---|---|---|
| width of the usable box | `narrow` / `medium` / `wide` | < 520 px · 520-879 px · ≥ 880 px |
| height available | `short` / `medium` / `tall` | < 480 px · 480-799 px · ≥ 800 px |
| vertical position | `abovefold` / `belowfold` | parent root bottom ≤ viewport height |
| siblings already in the panel | `empty` / `few` / `many` | 0 · 1-3 · ≥ 4 |
| spacing and caps | `gap`, `panemaxwidth`, `spacing` | passed through, never re-derived |

**Content classes** (from `CONTAINERCONTENT` and the census):

| axis | classes | rule |
|---|---|---|
| kind | `form` / `drawing` / `tabular` / `prose` | buttons ≥ 1 → form; images ≥ 1 and text < 40 → drawing; text > 200 → tabular; else prose |
| intrinsic width | `fits` / `tight` / `overflows` | intrinsic W ≤ column · ≤ 1.15 × column · greater |
| scroll need | `none` / `inline` / `block` | no scroll containers · one · more than one |
| child count | `one` / `several` / `many` | 1 · 2-4 · ≥ 5 |

**Decision matrix** — integer base points per candidate against the width class, then modifiers, then the hard
filters of §4 in front of all of it:

| candidate | narrow | medium | wide | modifiers |
|---|---|---|---|---|
| `stack` | 8 | 6 | 4 | +2 prose, +2 form, +1 `inline` scroll |
| `split` | 0 | 6 | 8 | +3 drawing, +2 `one`/`several` child |
| `grid-2` | 0 | 5 | 7 | +3 tabular, +2 `many` siblings, −2 `block` scroll |
| `grid-3` | 0 | 0 | 6 | +4 tabular, +2 `many` siblings, −3 `overflows` |
| `sidebar` | 2 | 5 | 6 | +3 when exactly one short pane plus one dominant, −2 when `many` |

Hard filters run first and are absolute: a column narrower than the widest pane's intrinsic minimum discards
the candidate (`INFEASIBLE` if all are discarded); a candidate that would change node order does not exist, so
reading order and focus order are preserved by construction (WCAG 1.3.2, 2.4.3).

**Every option row carries its own accounting**, not just a number:

```
{ name: 'grid-2', score: 12, columns: 2, gap: 16, height: 'auto',
  reason: 'wide box, tabular content, 5 siblings, no block scroll',
  contributions: [ ['base/wide', +7], ['tabular', +3], ['many', +2] ] }
```

**Reproducibility.** The heuristics carry a revision string (`h1`), recorded in `layout.heuristicrevision`
next to the measurement signature, so any decision can be replayed against the measurement that produced it.
Scores are integers; the tie-break chain is fixed (fewer columns, then `stack`), so the same measurement always
yields the same layout — a property the convergence loop in §2.6 depends on, because a non-deterministic scorer
would oscillate by definition.

**Purity.** The file takes one record and returns one record. No DOM, no clock, no randomness. It is the only
place the numbers live, and it is called by the handler, never by the compiler (§2.5).

## 4.6 THE SAME DISCIPLINE AT THE SMALLER SCALES

`pane` and `modalpanel` are not simpler to decide, only smaller:

**Pane** — its own heuristics over the same measurement: `grow` (true only when it is the sole child, no block
scroll, and intrinsic height fits the parent box), `height` (`auto`, intrinsic, or a viewport fraction with a
240 px floor), `span` (bounded by the panel's column count and by intrinsic minimum width). A pane inserted
into a `wide` panel and a pane inserted into a `narrow` panel therefore converge to different spans, and the
pane's `layout.pinned` records whether the pipeline overrode it.

**Modalpanel** — decides `maxwidth` (min of the pane max width cap and 0.9 × viewport width), `heightcap`
(0.9 × viewport height, scroll inside), backdrop contrast, and whether the content class permits a two-column
split at this width. It converges on the same loop, with the same stop conditions, for the same reason: opening
the modal changes what is measurable inside it.

The point of stating it this way: **the panel, the pane and the modal are three instances of one heuristic
protocol**, not three builders with different string templates. Each classifies context and content, scores a
closed candidate set, applies the winner, and asks again until the answers stop moving.

## 5 WHAT A PIPELINE SEES — three worked shapes

```
panelcontainer "board" { handlename: 'board' }        // obj: env.board
board.insert(loadergate.animation)                     // the animation's object, moved not cloned
board.setOptions({ name: 'split' })                    // pinned; layout.pinned = true
board.getOptions()                                     // ranked, recomputed, reasons present
board.remove('oldpane')                                // one, by id, refused if it holds a live surface
board.removeByTag('svg', { force: true })               // many, by tag, forced
board.reflect(); board.layout; board.content.count      // reflection without a message
```

The animation object is inserted as **itself** — the same identity that the block returned, whose `parts.pane`
is what moves. Insertion moves the node; it does not rebuild, so `startedat` and `polls` are untouched and the
motion continues across the move.

## 6 WHAT THE REDESIGN CHANGES IN THE TREE

| # | artifact | change | note |
|---|---|---|---|
| 15 | `js/factory/panelheuristics.js` | new, pure | candidate space, scoring order of §4, reason strings — consumed by the **handler**, never by the compiler (§2.5) |
| 16 | `js/factory/reflectiveobject.js` | new | one constructor per kind; the verbs are thin senders; the reflective fields; `describe()` |
| 17 | `js/factory/blockcompilerscontainers.js` | redesign | returns the object as `panelobject`/`paneobject`/`formobject`; declares `handlename` |
| 18 | `js/actors/renderactorhandlercontainers.js` | redesign | `PANELEDIT` (INSERT/REMOVE/REMOVETAG/OPTIONS/LAYOUT), `GETLAYOUT` refresh, surface registry for the guard, resize coalescing |
| 19 | `js/factory/blockcompilersanimation.js`, `js/actors/renderactorhandleranimation.js` | redesign | build through the container protocol; the returned object is the reflective animation object with the same verb names |
| 20 | `modalpanel` block | new | content modal: container pane + open/close/backdrop, no fields |
| 21 | `js/bootloader.js` | change | rows for 15, 16, 20; `PANELEDIT` in `RENDERACTORNAMES` and the owner's `types` |
| 22-28 | documents | change | `PANEL-BLOCKS.md` new; DOMQUERY-COMMANDS §12; BLOCK-DISCIPLINE; PIPELINE-AUTHORING; framework-dev-ref; ANIMATION-BLOCKS §3; README |

## 7 RULES THE REDESIGN MUST KEEP (carried from the audit, unchanged)

| id | rule |
|---|---|
| R-1 | One id namespace per block id; a collision refuses (`[CONTAINER] id "<id>" already taken`) |
| R-2 | `insert` moves, never clones — a clone duplicates ids and timers |
| R-3 | `remove`/`removeByTag` refuse a subtree holding a registered live surface unless `force: true` |
| R-4 | No verb mutates synchronously; each sends one message and resolves after the pass |
| R-5 | `options` and `layout` are data; only members are functions |
| R-6 | DOM order is reading order — a layout changes width, gap, wrap, height only (WCAG 1.3.2, 2.4.3) |
| R-7 | `handlename` collides like `startname`: refused, never overwritten |
| R-8 | Scoring uses the parent box and scroll offsets, never the viewport alone |
| R-9 | One builder: animation and containers share the surface builder |
| R-10 | A snapshot loses methods; the live object is authoritative and a restored pipeline re-asks its block |

## 8 ACCEPTANCE ROWS

| # | claim | verdict |
|---|---|---|
| B1 | Every producer's object carries the same ten members with identical names | unverified |
| B2 | `getOptions()` returns ≥3 ranked candidates with reasons for `prose`, `form`, `drawing` and `tabular` | unverified |
| B3 | `layout.pinned` is true exactly when the pipeline called `setOptions`/`relayout` with a name | unverified |
| B4 | Inserting a live animation object into a panel leaves `startedat`, `polls` and `revision` untouched | unverified |
| B5 | `describe()` returns a value with no function and no DOM node in it | unverified |
| B6 | `removeByTag` on a subtree holding a live surface refuses and names both ids | unverified |
| B7 | Two producers with the same block id refuse rather than share derived ids | unverified |
| B8 | No candidate changes node order; a visual reorder is impossible by construction | unverified |
| B9 | A verb called on a `gone` object resolves `{ phase: 'gone' }` and sends nothing | unverified |
| B10 | `blockcompilerscontainers.js` and `blockcompilersanimation.js` contain no `document.` token and no measurement member; only the two handler files touch the document | unverified |
| B11 | Each verb equals one message: an `insert` sends exactly one `PANEBUILD`/`PANELEDIT`, and the object's fields change only after the reply | unverified |
| B12 | `describe()` and `getOptions()` send nothing; `getOptions({ refresh: true })` sends exactly one `GETLAYOUT` | unverified |
| B13 | Convergence stops at one of the five conditions and always reports which, with `rounds` and `history` | unverified |
| B14 | A layout whose signature equals the current one sends no apply message (`APPLIED: false`) | unverified |
| B15 | A stale reply from a superseded convergence is discarded — an insert during a relayout cannot apply the older layout | unverified |
| B16 | N inserts inside one frame produce one convergence, not N (`RELAYOUTSCHEDULE` coalescing) | unverified |
| B17 | An oscillating pair of candidates is detected as `CYCLE`, the better-scoring member is applied, and the loop terminates inside the budget | unverified |
| B18 | Every option row carries `reason` and integer `contributions` that sum to its `score` | unverified |
| B19 | The same measurement always yields the same layout — `heuristicrevision` plus signature reproduces the decision | unverified |
| B20 | `pane` and `modalpanel` converge through the same five stop conditions, not their own bespoke paths | unverified |
| B21 | No markup is parsed, rewritten or re-emitted anywhere in the panel path; `insert` accepts an id, an element or an object only | unverified |

## 9 OPEN QUESTIONS FOR YOU (not assumptions)

1. Should the verbs be **promises only**, or should each also write a synchronous `lastresult` on the object for
   reflection between awaits? (Data-only either way; this is a protocol question, not a DOM question.)
2. `removeByTag` with `force` — should the refusal name the holding surface, or refuse silently with a count?
3. Should `modalpanel` be a distinct block type, or a `panelcontainer` with `modal: true`? The messages differ
   (`PANELBUILD` vs modal open/close), the object shape would not.
4. Should `layout.pinned` survive an insert that makes the pinned layout infeasible, or should the panel unpin
   itself and say so in `layout.reason`?
