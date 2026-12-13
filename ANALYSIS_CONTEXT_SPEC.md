# ANALYSIS — CONTEXT SPECIFICATION (K1-K8)

Status: analysis, iteration 1. Closes G-A, G-B, G-C from `ANALYSIS_INTENTION_REVIEW.md`. Every proposal states its
site, its arithmetic, and its acceptance. No code written, nothing run.

---

## K1 — POSITION ENTERS THE SCORE (G-A)

**What is missing** `PANELCLASSIFY:89` computes `POSITION` from `PB` (panel bottom) and `VH` (viewport height) and
nothing reads it. Two panels of equal geometry score identically whether the reader can see them or not.

**What is added** three position classes, not two, because "straddling" is the common case in a real page:

```
FOLD ::= VH > 0 ∧ PT ≥ 0 ∧ PB > PT
POSITION ::= abovefold    if FOLD ∧ PB ≤ VH
           | belowfold    if FOLD ∧ PT ≥ VH
           | straddling   if FOLD ∧ ¬(abovefold) ∧ ¬(belowfold)
           | unknown      if ¬FOLD
```

`PT` (panel top, `offsetTop`) is new; the measurement already walks the element for `PB`, so it costs one more read of
an element the actor is holding.

**The contributions** — carried in `PANELPRE`, symmetric, bounded to one point, and **feasibility-blind** (position
can never make an infeasible candidate feasible, because the hard filter runs before scoring):

| candidate | abovefold | straddling | belowfold |
|---|---|---|---|
| `stack` | −1 | 0 | **+1** |
| `split` | 0 | 0 | **+1** |
| `grid-2` | **+1** | 0 | −1 |
| `grid-3` | **+1** | 0 | −1 |
| `sidebar` | −1 | 0 | 0 |

Rationale, stated so it can be argued with rather than inferred: a visible panel is read by scanning a region, so
density helps; a panel below the fold is arrived at by scrolling and is read linearly, so columns of equal width and a
single reading path help; a straddling panel is decided by geometry alone.

**Accept** a panel with identical content and width scores `+1` on `grid-2` above the fold and `−1` below it, and the
two scores differ by exactly 2.

## K2 — MEASURED CONTENT FOR NON-PANE CHILDREN (G-B)

**What is missing** the content model reads `MINWIDTH`, `INTRINSICW`, `TEXT`, `BUTTONS`, `IMAGES` from child metadata.
A child that supplies none contributes `AREA = 0`, so an image or a table is invisible while still being counted and
stretched.

**What is added** the actor measures every child it cannot find metadata for, and the metadata becomes an *override*
rather than a precondition:

| field | source when metadata absent |
|---|---|
| `INTRINSICW` | `CHILD.scrollWidth` (content's own width, not the stretched one) |
| `INTRINSICH` | `CHILD.scrollHeight` |
| `MINWIDTH` | the widest unbreakable descendant: `max` over `IMG.width`, `TABLE.scrollWidth`, `PRE.scrollWidth`, falling back to `INTRINSICW` |
| `TEXT` | length of the child's text content, clamped to the child's own subtree |
| `IMAGES` | count of `IMG` descendants |
| `BUTTONS` | count of `BUTTON`, `INPUT`, `SELECT`, `TEXTAREA` descendants |

`KIND` then classifies from measured reality: a container with one image and one table becomes `drawing` or `tabular`
by area share, `mixed` when neither reaches half — which is what I3 asks for.

**Cost, stated plainly** one extra subtree walk per child per measurement, so the build's worst case becomes
`12 × children` element reads instead of `12`. The walk is read-only: it never writes a style, so it cannot change `W`
and cannot feed back into the measurement it is part of.

**Accept** a panel holding one image and one table classifies as `mixed` with `TOTAL > 0` and `DOMINANCE > 0`; today it
classifies as `prose` with `TOTAL = 0`.

## K3 — AVAILABILITY AS A NUMBER, AND THE INEQUALITY (G-C)

**What is added** `settle.available = |{candidate : FEASIBLE}|`, carried into `layout.available` and the reply's
`OPTIONS` unchanged. The requirement "at least three available layouts" then becomes a statement about `W`:

```
available ≥ 3  ⟺  W ≥ 2 · MINW + GAP
```

because at that width `stack` (`COLW = W`), `split` (`COLW = (W − GAP)/2`) and `grid-2` (same column) all clear
`MINW`, while `grid-3` needs `W ≥ 3·MINW + 2·GAP` and `sidebar` needs its narrow side to clear `NONDOMMIN` as well.

The documentation says the inequality instead of "three are always exported", because the export was never the
guarantee: five rows are always listed, and `available` is the number that means something.

**Accept** the narrow case (`W = 300`, `MINW = 480`) reports `available = 0` and `reason = 'INFEASIBLE'` with `stack`
applied; `W = 2·MINW + GAP` reports `available = 3`.

## K4 — REVISION BUMP AND THE NUMBERS THAT MOVE

**What is added** `PANELREVISION` `h2 → h3`, carried into `layout.heuristicrevision`. Every worked number in
`docs/PANEL-BLOCKS.md` §15 was computed under `h2`; two of them move under `h3` because position now contributes:

| case | h2 | h3, above fold |
|---|---|---|
| dashboard (medium, mixed) | `grid-2` 8 | `grid-2` 9 |
| drawing panel (medium) | `split` 10 | `split` 10 (position 0 on `split`, −1 on `grid-2`) |
| narrow 300 px | `stack`, INFEASIBLE | unchanged |

The doc must show both columns for the two cases that move, and state that the `h2` column is the one the earlier
examples were written against. A silent renumbering would make every prior example false.

**Accept** `layout.heuristicrevision === 'h3'`; §15 carries an `h2` column and an `h3` column for the affected cases.

## K5 — WHERE EACH PIECE LIVES

| concern | home | why |
|---|---|---|
| reading `PT`, `PB`, `VH` | `renderactorhandlercontainers.js` | measurement is the actor's (§2.5, I7) |
| measuring non-pane children | same | same |
| `POSITION` classification | `panelheuristics.js` | it is a decision, not a measurement |
| position contributions | `panelheuristics.js` `PANELPRE` | scoring is heuristics |
| `available` | computed in `PANELRANK`, reported by the handler | one source of truth |
| verbs, rounds, settle | `reflectiveobject.js` | unchanged by this spec |
| messages | none added | `PANELMEASURE` already carries the record |

No new message. That is deliberate: the last cycle's fatal defect came from adding a message name that already
existed, and this cycle needs none.

## K6 — WHAT THE COMPILER STILL MAY NOT DO

Unchanged: no `document.`, no measurement, no arithmetic, no second sender. The new fields arrive in the reply; the
compiler copies them into the block's outputs. Probed empty today, and the probe stays in the gate.

## K7 — DOCUMENTATION DELTAS

| doc | delta |
|---|---|
| `docs/PANEL-BLOCKS.md` §16 (new) | "What the panel knows about its surroundings": the four position classes, the contribution table, why straddling is a class, and the sentence that position breaks near-ties rather than overriding geometry |
| `docs/PANEL-BLOCKS.md` §17 (new) | "Content that is not a pane": the measurement table of K2, the metadata-is-an-override rule, and the cost line |
| `docs/PANEL-BLOCKS.md` §18 (new) | "How many layouts are available": the inequality, `settle.available`, and the narrow case as the honest exception |
| `docs/PANEL-BLOCKS.md` §15 | `h2` and `h3` columns for the two cases that move |
| `docs/REFLECTIVE-OBJECTS.md` | `settle.available`, and `layout.heuristicrevision` as the third version to quote in a complaint |
| `docs/DOMQUERY-COMMANDS.md` §12 | `PANELMEASURE` reply gains `PT`, `PB`, `VH`, `POSITION`, and per-child `MEASURED` |
| `docs/framework-dev-ref.md` | the `h3` bump and the rule that a scoring change always bumps the revision |

## K8 — EXAMPLES (E38-E45)

| id | shows |
|---|---|
| **E38** | the same dashboard panel above the fold: `grid-2` 8+1 = 9, `split` 7, winner `grid-2` |
| **E39** | the same panel below the fold: `grid-2` 8−1 = 7, `split` 7+1 = 8, winner `split` — the sensitivity witness |
| **E40** | a straddling panel: both position contributions 0, ranking identical to `h2`, and the example says so |
| **E41** | a panel holding an image and a table: measured `540 × 320` and `TABLE 620`, `kind = mixed`, `grid-2` chosen — where `h2` saw an empty panel |
| **E42** | the same panel with `data-pane-minw="480"` on the image: the metadata overrides the measurement, and the example states which won and why |
| **E43** | `available` at three widths: `2·MINW+GAP` → 3, one pixel below → 2, 300 px → 0 with `INFEASIBLE` and the `stack` fallback |
| **E44** | `settle.available` and `layout.available` agreeing, read from the object after a build |
| **E45** | the cost: a five-child panel, three of them unmeasured, one walk each, twelve measurements worst case — with the note that the walk is read-only and cannot move `W` |

Count after this cycle: **45** (E1-E37 existing, E38-E45 here).

---

## WHAT THIS SPECIFICATION DOES NOT DO

It does not make position live. Position is read at build and at `relayout`; a settled panel that the user later
scrolls past keeps its build-time classification until something re-opens a convergence. A scroll observer would fix
that and would cost a listener per panel — a design decision, not a cleanup, and it is not taken here.

It also does not remove the hard filter's edge: at `W < MINW` nothing is feasible, `stack` is applied, and
`available` reports 0. That is the honest answer, and K3 replaces a slogan with an inequality rather than pretending
the narrow case away.
