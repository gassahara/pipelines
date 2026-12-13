# PROOF — obligations for context, content and availability

Status: proof generation, iteration 3. Pairs with `FORMAL_CONTEXT.md`.

---

**Q1 — position is total and bounded (S-P1, S-P2).**
*Sketch.* `visible := PB > 0 ∧ PT < VH`. The five clauses are ordered and their guards are pairwise exclusive except
where the order resolves them: `abovefold` and `straddling` differ only by the sign of `PT + H/2`, so at most one
applies; `belowfold` and `passed` require `¬visible` and are separated by the sign of `PB`; `unknown` fires only at
`VH ≤ 0`, where the others' guards cannot be both satisfied and `visible` is false. `POS` is a lookup on a finite
table with entries in `{−1, 0, +1}`, so `|POS| ≤ 1`.
*Status.* **PROVED**, with the caveat that the clause order is the definition — an implementation that evaluates them
in a different order may return two answers for a boundary case, and the field would disagree with itself between two
readers of the same record.

**Q2 — the sensitivity witness is arithmetically real (T-W2).**
*Sketch.* Re-derived against the `h2` tables, not against memory:
`split` medium base 6 (`PANELBASES.split.medium`), `mixed` +1, `few-children` **not** fired because `COUNT = 5 > 4`;
`grid-2` medium base 5, `mixed` +3, `SIBLINGS = many` +2 (`COUNT = 5 > 3`), no `block-scroll` because `SCROLL = 0`.
`POST`: `COLW = ⌊(800 − 16)/2⌋ = 392`; `MAXW = 360 ≤ 392` → `fits +1` for both; `SPANSUM = 5`, `5 % 2 = 1` → `ragged
−1` for grid-2 only. Totals: split `7 + 1 = 8`, grid-2 `10 + 1 − 1 = 10`. With `POS`: above `11` vs `8`; below `9` vs
`9` → tie → `−Ord` → split.
*Status.* **PROVED** as arithmetic on the shipped constants. Its dependence on `PANELORDER` is the point of
`REASONED_CONTEXT.md` R-K4.

**Q3 — the availability threshold (T-A1).**
*Sketch.* As in the formalization. The floor step is the only delicate one: `w < 2m + g` gives `(w − g)/2 < m` with
`m` an integer, so `⌊(w − g)/2⌋ ≤ m − 1`, hence split and grid-2 fail; and `COLW(grid-3) = ⌊(w − 2g)/3⌋ ≤ ⌊(w − g)/2⌋`
for `g ≥ 0`, `w ≥ 0`, so grid-3 fails with them. At most stack and sidebar remain.
*Status.* **PROVED** for `MINW > 0`; the `MINW = 0` case is T-A2 and is degenerate by construction, reported as
`measured: false`.

**Q4 — non-emptiness of measured content (S-C3). FAILS AS STATED.**
*Counterexample.* A child the framework has hidden — `display:none`, or collapsed to zero by an ancestor — reports
`scrollWidth = 0` and `scrollHeight = 0`. `PANELAREA` returns 0, the child is still counted in `COUNT`, and a panel of
three hidden previews and one visible paragraph computes `TOTAL` from the paragraph alone while claiming four
children. Worse: a panel whose children are *all* hidden yields `TOTAL = 0`, `MINW = 0`, and therefore
`available = 5` by T-A2 — five "available" layouts for content that is not rendered.
*Status.* **FAILED.** Amendment required: a child is admitted only if `INTW > 0 ∨ INTH > 0`, and children excluded
this way are counted in a separate `HIDDEN` field rather than in `COUNT`. `COUNT` then means *measured* children, and
`available` cannot be inflated by invisible content. Recorded as **K9**; the formalization's S-C3 is corrected to
`INTW > 0 ∨ INTH > 0` with the exclusion rule, and `measured` is set false when `COUNT = 0 ∧ HIDDEN > 0`.

**Q5 — determinism survives the new intake (T-W1, S-C4).**
*Sketch.* The measurement pass writes no style (S-C4), so two passes over a stable document return equal `Content`,
`Classes`, `Cand`. `POS` reads only `PT`, `PB`, `VH`, `H`, all of which are reads. `score` is a sum of pure lookups.
*Status.* **PROVED** conditional on the document being stable between passes (H1), which is the same assumption the
round protocol already carries.

**Q6 — a scoring change is attributable (S-R1).**
*Sketch.* `PANELREVISION` `h2 → h3` travels into `layout.heuristicrevision`; the doc keeps both columns for the two
cases that move. A complaint can name its revision.
*Status.* **PROVED** by construction — provided K4's two-column table is actually written. A revision bump without
the old column would leave every prior example false and unattributable.

**Q7 — no new message (S-N1).**
*Sketch.* The census after this specification still contains one declaration of `PANELMEASURE` and no new
`messagetype(` call; the new fields ride the existing reply. The last fatal defect in this feature was a new message
name colliding with an existing one, and this cycle adds none by construction.
*Status.* **PROVED** by inspection of the proposal text: K1-K8 name no message.

**Q8 — repeated measurement is idempotent on a settled surface (needed by the stop test).**
*Sketch.* `MEASURE` performs no write; the convergence's stop condition compares two projections of two measurements
separated by an `APPLY`. If `MEASURE` were self-modifying, `P(m') = P(m)` could hold for a reason unrelated to the
layout. S-C4 gives the needed stability.
*Status.* **PROVED**, and it is the reason S-C4 is stated as an invariant rather than a note.

**Q9 — the cost bound.**
*Sketch.* Per measurement: one walk over `n` children, each contributing one `scrollWidth`/`scrollHeight` read and a
bounded descendant count. Rounds cap at 12 per build. So `12n` child walks, each bounded by the child's subtree.
*Status.* **PROVED as an arithmetic bound**, unmeasured in a browser. L2 states it as arithmetic for that reason.

---

## LEDGER

| obligation | status |
|---|---|
| Q1, Q2, Q3, Q5, Q6, Q7, Q8, Q9 | discharged |
| Q4 | **FAILED** → K9 (hidden children) |
| position hysteresis | not attempted here; raised in R-K3 |

The failed obligation is the useful one: it found that "measure what you cannot read from metadata" admits invisible
children, and that invisible children inflate the very number K3 was written to make honest.
