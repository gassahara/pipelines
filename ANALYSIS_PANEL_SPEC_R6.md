# ANALYSIS — REVISION 6: the build-time convergence, specified (closes G1-G5)

Status: analysis. Specifies the five gaps as requirements with no reference to what the code currently does. No
code, no execution. Cycle iteration 1 of ANALYSIS-REASONER-CYCLE for this scope.

---

## 1 WHAT MUST BECOME TRUE

| id | requirement |
|---|---|
| R-build-1 | `PANELBUILD`, `PANEBUILD`, `MODALPANEL` return only after the surface has settled |
| R-build-2 | the reply carries `SETTLE`, never `null`, on any surface returned to a pipeline |
| R-build-3 | **every measurement compared in the stop test is post-apply** — no round may compare a measurement taken before the layout it is testing |
| R-build-4 | the convergence is the object's own `settleNow()`; the compiler still measures nothing and computes nothing |
| R-build-5 | the envelope is unchanged: ≤ 5 messages per generation, 2 generations, 600 ms |
| R-build-6 | one apply path. `CONTAINERDISTRIBUTE` is legacy, used only by `PANEBUILD`'s `DISTRIBUTE` flag |
| R-build-7 | `UNPINNED` is a **settle reason**, not a pair of reply fields |
| R-build-8 | `modalpanel` builds the dim layer its `backdrop` property declares, and returns its id |

## 2 THE ROUND PROTOCOL — one message per round, every measurement post-apply

Two messages, not one, because a single message that both measures and applies cannot report the measurement the
driver needs (that was G2):

```
PANELMEASURE { ID, RESERVE }                    → MEASURE  (no DOM write)
PANELEDIT { ACTION:'LAYOUT', ID, NAME }         → APPLY    (writes, then re-measures)
```

Both replies carry the same decision record, but only `APPLY` carries a measurement taken black after the write.
The build sequence:

```
  m0, d0 := MEASURE                      # first look; nothing has been applied by this block
  if d0.winner = ⊥            → settle(INFEASIBLE), no apply
  applied := d0.winner
  m1, d1 := APPLY(applied)               # round 1: the first measurement that can be compared
  rounds := 1
  repeat
     if P(m_r) = P(m_{r−1}) ∧ winner_r = winner_{r−1}   → CONVERGED
     if signature_r ∈ seen                              → CYCLE
     if rounds ≥ 5                                      → EXHAUSTED:round-budget
     if elapsed > 600 ms                                → EXHAUSTED:deadline
     if pinned ≠ winner_r ∧ pinned infeasible            → UNPINNED
     if winner_r ≠ applied                              → applied := winner_r; (m,d) := APPLY(applied); rounds += 1
     else                                               → (m,d) := MEASURE; rounds += 1
  until stop
  return SETTLE{ rounds, generations, converged, reason, signature, history }
```

Three consequences, stated because they are the substance:

1. **The first comparison is between two post-apply measurements.** `m0` is never compared with anything; it only
   chooses the first layout. That is R-build-3 and it is what makes convergence meaningful.
2. **A round that needs no change still costs one message** — a `MEASURE` that confirms the projection is stable.
   Without it the driver would be asserting stability from a measurement it has already used.
3. **`EXHAUSTED` is not an error.** A surface that did not stabilise is still a surface: the build returns the
   last applied layout with a settle record saying why, and the pipeline may act on `settle.converged === false`.
   An `ERROR` reply, by contrast, fails the block.

## 3 REPLY CONTRACTS

```
MEASURE / APPLY reply:
  { OK, ID, PHASE, ACTION, APPLIED,
    W H N SP MINW MAXW GAP, PANES[],
    LAYOUT{ name, columns, gap, spans, pinned, reason, heuristicrevision, score, columnwidth },
    OPTIONS[], CONTENT{}, CONTEXT{}, SIGNATURE, CHANGED[], DESTROYED[] }

build reply (PANELBUILD / PANEBUILD / MODALPANEL):
  { OK, APPLIED, PANELID|PANEID, SHAPE, ROLE, MAXWIDTH, GAP, HEIGHT, COLUMNS, PARENTID,
    LAYOUT, OPTIONS, CONTENT, CONTEXT, SIGNATURE,
    SETTLE{ rounds, generations, converged, reason, signature, history[] },
    PARTS{ host, panel, children[] }, CHILDREN[], HOSTID, BACKDROPID (modalpanel only) }
```

`history[]` is capped at 8 and carries `{ round, generation, name, column, score, reason }` — the reason being one
of `ranked`, `GUARDHELD`, `UNPINNED`, or a discard predicate.

## 4 THE FOUR OTHER GAPS, SPECIFIED

**G3 — one apply path.** `PANELAPPLY` is the only writer of a decided layout: it sets `flexDirection`, `flexWrap`,
`gap`, `data-panel-columns`, `data-panel-layout`, and each child's width from column width × span. `PANEBUILD`'s
`DISTRIBUTE` flag keeps using `CONTAINERDISTRIBUTE`, and that path is documented as legacy. No third writer.

**G4 — `UNPINNED`.** When the applied layout is pinned and the new measurement makes it fail a hard filter, the
round sets `layout.pinned := false`, `layout.reason := 'pinned "<name>" infeasible at <col>px (minimum <minw>)'`,
and the settle record's `reason` becomes `UNPINNED`. The pipeline sees it in one place, not two.

**G5 — the modal's dim layer.** `modalpanel` builds the backdrop its property declares: a fixed, full-bleed layer
behind the host, `rgba(0,0,0,dim)` with `dim` defaulting to 0.5, `aria-hidden="true"`, and its id returned as
`BACKDROPID`. `backdrop: false` builds none and returns `null`. It is a sibling of the host, not a child of the
dialog, so the dialog's accessible subtree does not contain a decorative layer.

**G1/G2 — the call.** `CONTAINERBIND` awaits `OBJECT.settleNow()` and writes `SETTLE` from the object into the
block's outputs. The compiler's share remains: resolve properties, send the build message, await the verb, write the
reply. Still no `document.`, still no arithmetic.

## 5 THE STALENESS RULE (new, forced by build-time settling)

A pane settles against **the panel's width at the moment it settled**. If the panel then changes columns, the pane's
record is stale. The rule:

- `settle.signature` records the projection it converged on;
- a pane's `reflect()` compares the current projection with its recorded signature and, when they differ, refreshes
  its own `layout` and `content` without opening a new convergence;
- a panel's `relayout()` re-converges its children by re-applying widths, which changes their projection, which is
  why the panel's own convergence is what a pipeline should trust.

Without this rule, `pane.settle.converged === true` would be read as "this pane is correct now", which the design
cannot promise after the panel moves.

## 6 ACCESSIBILITY, RESTATED FOR THE NEW ASPECTS

- The dim layer is decorative: `aria-hidden="true"`, never focusable, never inside the dialog's subtree.
- A build-time convergence may change widths several times before the block returns; no live region may be attached
  to a pane's status element during that window, so nothing is announced twice. Status lines belong to animations,
  which settle after the panel does.
- `EXHAUSTED` changes nothing about correctness of reading order: the applied layout is still one of the candidates,
  and no candidate reorders nodes.

## 7 DOCUMENTATION UPDATES FOR THIS ITERATION

Five new aspects, five new examples, plus amendments to three sections:

| aspect | where | example |
|---|---|---|
| `settle` is never null after a block | `PANEL-BLOCKS.md` §3, §6 | **E23** — read `board.settle.converged` immediately after the block, before any verb |
| a round is one message; measure vs apply | `DOMQUERY-COMMANDS.md` §12 | **E24** — the message pair with its two replies |
| `EXHAUSTED` is legal, not an error | `PANEL-BLOCKS.md` §6, §12 | **E25** — a panel that did not stabilise, read from `settle.reason` |
| `UNPINNED` as a settle reason | `PANEL-BLOCKS.md` §6, §10 | **E26** — a pin dropped by an insert, seen once in `settle.reason` |
| the modal dim layer | `PANEL-BLOCKS.md` §1, §9 | **E27** — `backdrop: {dim: 0.6}` and `backdrop: false`, with `BACKDROPID` null in the second |
| stale pane after a panel re-layout | `PANEL-BLOCKS.md` §6 | **E28** — `reflect()` refreshing a pane without re-converging |

Amended sections: `PANEL-BLOCKS.md` §6 gains the round protocol and the staleness rule; §13 gains "one apply path,
`CONTAINERDISTRIBUTE` is legacy"; `REFLECTIVE-OBJECTS.md` §3 gains the two-message round; `framework-dev-ref.md`'s
panel table gains `PANELMEASURE`; `ANIMATION-BLOCKS.md` §12 gains one sentence that an animation settles against a
panel that has already settled.

Example count for the feature: **28**, each bound to a section.

## 8 ROWS TO CARRY INTO FORMALIZATION

| # | claim |
|---|---|
| F-1 | every compared measurement is post-apply (R-build-3) |
| F-2 | a build returns either `CONVERGED`/`UNPINNED` or a reported non-convergence, never a silent one |
| F-3 | a round is exactly one message; the counts are bounded by R-build-5 |
| F-4 | `EXHAUSTED` at build leaves a legal layout and a readable record |
| F-5 | the compiler's containment survives build-time convergence (it awaits, it does not compute) |
| F-6 | one apply path exists and is the only writer of layout geometry |
| F-7 | a stale pane can refresh its reflection without re-converging, and says so in its signature |
