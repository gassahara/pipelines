# ANALYSIS — PANEL PROTOCOL v2: fully specified, then re-benchmarked

Status: analysis only. No code written, no tool executed. Every figure is hand arithmetic, shown so it can be
checked by reading. Supersedes the heuristic tables of `ANALYSIS_REFLECTIVE_OBJECTS.md` §4.5/§4.6 and the
convergence wording of §2.6; the protocol shape of §2.5 stands unchanged.

---

## 1 WHAT CHANGED, AND WHY

| from | to | driver |
|---|---|---|
| content kind by precedence (`form` wins if any button) | **per-pane kind, aggregated by area share; `mixed` below 0.5** | F1 |
| `overflows` as a global content class | **`fits` / `tight` computed after the candidate's column exists** | F2 |
| no dominance feature | **`dominance` = largest pane area ÷ total** | F3 |
| converge on widths within 1 px | **converge on the measurement record + chosen name** | F4 |
| budget 4, scrollbar per round | **gutter reserved at build; W is stable; budget 4** | F5 |
| class flips at an exact pixel | **hysteresis band of one spacing unit, class memory expiring after one convergence** | F6 |
| a convergence may reverse its own hard filter | **latch: hard-filter verdicts fixed for the convergence; a contrary measurement starts generation 2** | F7 |
| cycle key on exact widths | **cycle key on measurement class + latched feasible set + chosen name** | F8 |

Revision of the heuristic tables: **`h2`**, recorded beside every decision as `layout.heuristicrevision`.

## 2 THE PROTOCOL — messages, fully specified

One family. Sent only by the object's verbs (§3), never by the block compiler (§2.5 of the host document).

```
PANELEDIT  { ACTION: 'INSERT'|'REMOVE'|'REMOVETAG'|'OPTIONS'|'LAYOUT',
             ID, ENTRY?, TAG?, OPTIONS?, FORCE?, GENERATION? }
           → { OK, PHASE, LAYOUT, OPTIONS, CONTENT, CONTEXT, ROUNDS, CONVERGED, REASON, SIGNATURE }
GETLAYOUT  { ID, RESERVE?: boolean }
           → { OK, W, H, PARENT{W,H,ROOTBOTTOM}, VIEWPORT{W,H}, SCROLL{X,Y}, SIBLINGS, GAP,
               PANEMAXWIDTH, SPACING, CENSUS{...}, INTRINSIC{W,H}, MINW, MAXW }
```

`PANEBUILD` stays as it is for construction; `PANELEDIT` covers everything after. `REMOVETAG` is the only
genuinely new action: `REMOVE` takes one id, and a tag removal must be able to refuse.

Refusal strings, all `[PANEL] `-prefixed: `id "<id>" already taken`, `remove refused: subtree holds live
surface "<id>"`, `unknown ACTION: <value>`, `insert requires an id, an element or an object`,
`layout "<name>" is not a candidate`, `generation budget exhausted`.

## 3 THE OBJECT — members and their exact semantics

| member | kind | semantics |
|---|---|---|
| `id`, `kind`, `parts` | data | as before; `parts` is every derived id |
| `layout` | data | `{ name, columns, gap, height, spans, pinned, reason, heuristicrevision }` |
| `options` | data | ranked candidates, each `{ name, score, contributions[], reason, columns, gap, height }` |
| `content` | data | `{ kind, shares[], dominance, minw, maxw, count, scroll, text, buttons, images }` |
| `context` | data | `{ widthclass, heightclass, position, siblings, gap, panemaxwidth, prevclass }` |
| `settle` | data | `{ rounds, generations, converged, reason, signature, history[] }` |
| `phase` | data | `idle · building · settling · live · stopped · gone` |
| `revision` | number | incremented once per accepted change |
| `insert(entry, options)` | verb | one `PANELEDIT INSERT` (or `PANEBUILD` when the entry is a new pane) |
| `remove(id)` | verb | one `PANELEDIT REMOVE`, refused if the subtree holds a live surface |
| `removeByTag(tag, options)` | verb | one `PANELEDIT REMOVETAG`; `force` required to override the refusal |
| `relayout(options)` | verb | `PANELEDIT LAYOUT`; opens a convergence |
| `setOptions(patch)` | verb | `PANELEDIT OPTIONS`; sets `layout.pinned` |
| `getOptions(flags)` | function | cached list, or one `GETLAYOUT` when `flags.refresh` |
| `reflect(flags)` | verb | one `GETLAYOUT`, no decision |
| `settle(options)` | verb | drives §4 to a stop condition |
| `describe()` | function | the whole reflective record, no function, no node, nothing sent |

## 4 CONVERGENCE v2 — algorithm, latch, generations

```
CONVERGE(object, options):
  generation := (object.generation or 0) + 1
  latch := {}                       # candidate -> true|false, fixed for this generation
  seen := []                        # cycle keys
  rounds := 0
  loop:
    M  := GETLAYOUT(object)                      # one awaited message
    C  := CLASSIFY(M)                            # §5, with hysteresis and previous class
    K  := CLASSIFYCONTENT(M)                     # §5, per pane
    rounds := rounds + 1
    for each candidate: if latch[name] = false → skip; else compute col, apply hard filter, record verdict
    rank the survivors with §6 (pre-column, then post-column)
    W  := winner
    KEY := (C.widthclass, C.heightclass, C.siblings, sorted(latch survivors), W.name)
    if rounds > 1 and M equals PREVM and W.name = PREVW.name → CONVERGED
    if KEY in seen → CYCLE (apply the best-scoring member of the cycle)
    if rounds = BUDGET(4) → EXHAUSTED
    if every candidate latched false → INFEASIBLE
    if W.columnwidth < K.minw and latch[W.name] = true:
        GUARDHELD; if generation = 2 → EXHAUSTED('generation-budget'); else restart loop with generation+1
    if W differs from current layout signature → PANELEDIT LAYOUT
    PREVM := M; PREVW := W
```

The latch is what makes oscillation impossible inside one generation: a candidate discarded at round 1 stays
discarded, and a candidate kept stays kept even if the applied layout makes it tight. When the guard fires —
the kept winner falls below its own minimum — the convergence does not flip silently; it reports `GUARDHELD`,
starts **generation 2** with the new measurement, and only there may the verdict change. Generations are capped
at 2, so the worst case is 4 rounds, 2 applies, one honest report.

## 5 CLASSIFICATION v2

**Per pane:** `form` if buttons ≥ 1; else `drawing` if images ≥ 1 and text < 40; else `tabular` if text > 200;
else `prose`. Pane area = intrinsicW × intrinsicH (or minWidth × intrinsicH when intrinsic is 0).

**Panel aggregate:** shares by area; `kind` = the kind whose share ≥ 0.5, otherwise `mixed`; `dominance` =
largest pane area ÷ total area. `minw` = max pane minimum; `maxw` = max intrinsic width.

**Context classes with hysteresis:** thresholds 520 / 880 (width) and 480 / 800 (height), band = one spacing
unit (16 px here). Inside a band the previous class is kept — `context.prevclass` — and that memory expires
when a convergence completes, so a class cannot be inherited forever.

**Gutter:** measurement reserves the scrollbar before any decision (`GETLAYOUT { RESERVE: true }`), so W does
not change between rounds. This is what removes the §7 drift of the first benchmark rather than merely
detecting it.

## 6 SCORING v2 — pre-column, then post-column, then tie-break

**Pre-column** (global; integer points):

| candidate | narrow | medium | wide | modifiers |
|---|---|---|---|---|
| `stack` | 8 | 6 | 4 | +2 prose, +2 form, +1 mixed, +1 `scroll = 1` |
| `split` | 0 | 6 | 8 | +3 drawing, +2 `count ≤ 4`, +1 mixed |
| `grid-2` | 0 | 5 | 7 | +3 tabular, +3 mixed, +2 `siblings = many`, −2 `scroll > 1` |
| `grid-3` | 0 | 0 | 6 | +4 tabular, +2 mixed, +2 `siblings = many`, −3 `scroll > 1` |
| `sidebar` | 2 | 5 | 6 | +3 `dominance ≥ 0.6`, +1 drawing, −1 mixed, −2 `siblings = many` |

**Hard filters**, before any score is used: `col ≥ minw`; `sidebar` requires `count ≥ 2`; no candidate may
change node order (structural — the space contains no such candidate).

**Post-column**, evaluated once the candidate's column exists (this is the F2 repair: circular modifiers are
gone because these are no longer content classes):

| condition | points |
|---|---|
| `col ≥ maxw` (fits) | +1 |
| `col ≥ 1.5 × minw` (tight, loose) | −1 |
| `1.15 × minw ≤ col < 1.5 × minw` (tight) | −2 |
| `minw ≤ col < 1.15 × minw` (tight, hard) | −3 |
| span sum not divisible by columns (ragged last row) | −1, grid candidates only |

**Raggedness is computed from span units, not pane count** (F-repair): a panel of five panes where one declares
`span: 2` has six span units, which divides evenly by two columns and is therefore not ragged.

**Tie-break chain**, fixed: higher score → fewer columns → `stack` → alphabetical. Scores are integers, so the
order is total and reproducible.

## 7 BENCHMARK A — the dashboard, re-run under v2

Same five panes: chart (720×420, min 420, span 2), orders (900×260, min 320), returns (860×240, min 320),
filter (420×300, min 260), note (380×120, min 220). W 1180, H 720, gap 16.

**Content, hand-computed.** Areas: 720×420 = 302 400 · 900×260 = 234 000 · 860×240 = 206 400 · 420×300 =
126 000 · 380×120 = 45 600. Total = **914 400**. Tabular share = (234 000 + 206 400) ÷ 914 400 =
440 400 ÷ 914 400 = **0.482** → below 0.5 → **`mixed`**. Dominance = 302 400 ÷ 914 400 = **0.331**.
`minw` 420, `maxw` 900, `count` 5, `scroll` 2, `siblings` many, class **wide**.

**Pre-column:** stack 4 + 1 = 5 · split 8 + 1 = 9 · grid-2 7 + 3 + 2 − 2 = 10 · grid-3 6 + 2 + 2 = 10 ·
sidebar 6 − 1 − 2 = 3.

**Columns** (`floor((1180 − 16·(c−1)) / c)`): stack 1180 · split 582 · grid-2 582 · grid-3 **382** ·
sidebar 582. Hard filter `col ≥ 420`: **grid-3 discarded** (382 < 420) and latched out.

**Post-column** (maxw 900; bands 483 / 630): stack 1180 ≥ 900 → +1 → **6** · split 582 → −2 → **7** ·
grid-2 582 → −2, span sum 6 ÷ 2 = 3 rows exactly → no raggedness → **8** · sidebar 582 → −2 → **1**.

**Winner: `grid-2` at 8** — not `split`, which won under v1. The difference is not noise: v1 gave the mixed
panel no kind modifiers at all and applied a flat −2 for tightness; v2 gives `mixed` +3 to grid-2 and graduates
the tight band. Two changes of rule, two different layouts from the same measurement — which is the strongest
argument for pinning `heuristicrevision` beside every decision.

**Round 2:** gutter reserved, so W is 1180 again, measurement identical, winner identical → **CONVERGED in 2
rounds**: one apply, one confirmation. F5's cost is gone.

## 8 BENCHMARK B — the boundary, with hysteresis

Same content, `prevclass = medium`, band 16 px around 880.

| W | effective class | stack | split | grid-2 | grid-3 | sidebar | winner |
|---|---|---|---|---|---|---|---|
| 879 | medium | 7−1 = **6** | 7−3 = 4 | 8−3 = 5 | 4, colw 282, discarded | 2−3 = −1 | **stack** |
| 880 | medium (band) | **6** | 4 | 5 | discarded | −1 | **stack** |
| 895 | medium (band) | **6** | 4 | 5 | discarded | −1 | **stack** |
| 896 | wide (outside) | 5−1 = 4 | 9−3 = **6** | 10−3 = **7** | 10, colw 288, discarded | 3−3 = 0 | **grid-2** |

The flip moved from 880 to **896**, and every width from 879 to 895 yields one layout. F6's repair holds: no
resize inside one spacing unit changes the winner.

## 9 BENCHMARK C — the drawing panel, and the guard

`canvas` (960×560, min 480) and `caption` (300×80, min 200). Areas 537 600 and 24 000; total 561 600;
drawing share **0.957** → kind `drawing`; dominance **0.957**. W 1000, class wide, `maxw` 960, `minw` 480.

**Pre-column:** stack 4 · split 8 + 3 + 2 = **13** · grid-2 7 · grid-3 6, colw 322, discarded · sidebar
6 + 3 + 1 = **10**.

**Columns** 1000 / 492 / 492 / — / 492. **Post** (bands 552 / 720; 1000 ≥ 960 fits): stack +1 → 5 ·
split 492 < 552 → −3 → **10** · grid-2 → −3 → 4 · sidebar → −3 → **7**.

**Winner `split` at 10**, on 492 px columns. Round 2: gutter reserved, W still 1000 → **CONVERGED in 2 rounds**.
The 30 px drift of the first benchmark cannot happen, because the measurement no longer changes when a layout
is applied.

**The guard, exercised deliberately.** Suppose an ancestor scrollbar appears and W drops to 970 within the same
convergence: split's column becomes floor((970−16)/2) = **477 < 480**. The latch keeps `split` (it was feasible
at 492), so the round reports `GUARDHELD`, applies nothing new, and starts generation 2. In generation 2 the
latch is empty, the hard filter discards `split` at 477, and the winner is `stack` at 970. Total: 3 rounds,
2 generations, one honest `GUARDHELD` in the history, and termination inside the budget.

## 10 RETEST FINDINGS

| id | finding | consequence |
|---|---|---|
| R1 | the `mixed` modifier set is designed, not derived (+3 grid-2, +2 grid-3, +1 stack/split, −1 sidebar) | it must live in the versioned table as data, with `h2`; a change to it is a revision bump, never a silent edit |
| R2 | the graduated tight bands change the winner (split → grid-2 on the same measurement) | the flat penalty of v1 was an artefact; every earlier conclusion drawn from it is superseded |
| R3 | raggedness must use span units — five panes with one `span: 2` is six units and not ragged at two columns | a count-based rule would have penalised grid-2 wrongly by exactly the margin that decides this benchmark |
| R4 | the latch makes `CYCLE` impossible inside a generation, so it can only fire across generations | cycle detection must be evaluated per generation and the generation cap (2) is the real terminator |
| R5 | `sidebar` became competitive (7 in the drawing panel) once dominance exists | it needs its own span rule: the narrow column's width must be derived from the dominant pane's minimum, or it will produce a 200 px column next to a 960 px one |
| R6 | hysteresis memory can outlive its evidence | `prevclass` expires when a convergence completes, and an expiry resets the band so the next measurement classifies fresh |

## 11 ROWS TO CARRY FORWARD

| # | claim | verdict |
|---|---|---|
| D1 | Under `h2`, the dashboard converges in 2 rounds with the gutter reserved | unverified |
| D2 | Under `h2`, widths 879-895 yield `stack` and 896 yields `grid-2` — no flip inside one spacing unit | unverified |
| D3 | The drawing panel converges in 2 rounds and never reports `GUARDHELD` while no ancestor scrollbar moves | unverified |
| D4 | When an ancestor scrollbar moves, `GUARDHELD` appears exactly once and generation 2 terminates at `stack` | unverified |
| D5 | `CYCLE` fires only across generations, and the generation cap bounds the loop at 4 rounds | unverified |
| D6 | `RAggedness` computed on span units never penalises a span-balanced panel | unverified |
| D7 | The same measurement under `h1` and `h2` yields different layouts (split vs grid-2), proving the revision is load-bearing and must be recorded | partially verified by §7's two computations |
