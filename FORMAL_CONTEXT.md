# FORMAL — context, content and availability

Status: formalization, iteration 2. Model for K1-K8, with two sharpenings the model itself forced (§2.2, §5.3).

---

## 1 DOMAINS

```
W, H, G, VH :: Nat            panel width/height, gap, viewport height
PT, PB      :: Int            panel top, panel bottom, both relative to the viewport
Child       ::= { INTW, INTH, MINW, TEXT, IMGS, BTNS, SPAN }
Content     ::= { KIND, SHARES, DOMINANCE, DOMINANT, EDGE, NONDOMMIN, MINW, MAXW, COUNT, SCROLL, SPANSUM }
Classes     ::= { WIDTH, HEIGHT, POSITION, SIBLINGS, SPACING }
Cand        ::= { NAME, COLW, COLS, NARROW }
Score(C, c) ::= PRE(C, c) + POST(C, c) + POS(C, c)
Ord         ::= 1..5, the index of NAME in ['stack','split','grid-2','grid-3','sidebar']
```

## 2 POSITION

### 2.1 What K1 proposed

```
abovefold  if PB ≤ VH
belowfold  if PT ≥ VH
straddling otherwise
```

### 2.2 What it must be — two counterexamples the model exposes

**(a) A panel taller than the viewport.** `PT = 0`, `PB = 1400`, `VH = 800`. `PB ≤ VH` is false, `PT ≥ VH` is false,
so K1 calls it `straddling`. But the reader is looking straight at the top of it: the densest, most attention-heavy
case in the whole page, scored as neutral. Every full-screen panel falls into this hole.

**(b) A panel scrolled past.** `PT = −900`, `PB = −100`. K1: `PB ≤ VH` true → `abovefold`. But the reader has left
it behind; treating it as "visible" rewards density on content nobody is looking at.

The classification must be about *visibility of the reading surface*, not about arithmetic on its edges:

```
visible     ::= PB > 0 ∧ PT < VH
abovefold   if visible ∧   PT ≥ −(H/2)          -- top half of the panel is in view
straddling  if visible ∧   PT < −(H/2)          -- entered, top half has scrolled past
belowfold   if ¬visible ∧  PT ≥ VH
passed      if ¬visible ∧  PB ≤ 0
unknown     if VH ≤ 0                            -- no viewport: classify nothing
```

`PT ≥ −(H/2)` is "at least half the panel is still ahead of the reader", which is the condition under which density
is still a benefit rather than a wall of text already half-read. It is a judgement, and it is written as one.

### 2.3 The contribution function

```
POS(C, c) : Class × Cand → {−1, 0, +1}

                  stack split grid-2 grid-3 sidebar
abovefold          −1     0     +1     +1      −1
straddling          0     0      0      0       0
belowfold          +1    +1     −1     −1       0
passed              0     0      0      0       0
unknown             0     0      0      0       0
```

**Bounded influence (S-B).** `|POS| ≤ 1` for every candidate and class, and `POS` cannot change `FEASIBLE`: the hard
filter runs before scoring.
**Consequence.** Position can reorder candidates whose `PRE + POST` differ by at most 2, and no others.

## 3 CONTENT INTAKE

**S-C1 (measured intake).** For a child with no metadata,
`INTW := scrollWidth`, `INTH := scrollHeight`, `MINW := max(IMG.w, TABLE.scrollWidth, PRE.scrollWidth, INTW)`,
`TEXT := textLength`, `IMGS := count(IMG)`, `BTNS := count(BUTTON|INPUT|SELECT|TEXTAREA)`.
**S-C2 (override).** A supplied metadata field wins over the measurement, field by field — not record by record, so a
child that declares `minw` and nothing else still gets its text counted.
**S-C3 (non-emptiness).** If a child has an element, `INTW > 0 ∨ INTH > 0` for any rendered child, so
`PANELAREA > 0` and `TOTAL > 0` for a non-empty panel. The `h2` behaviour (`TOTAL = 0`, `KIND = 'mixed'`,
`DOMINANCE = 0` for an image-and-table panel) cannot occur under S-C1.

**S-C4 (read-only).** No measurement writes a style, so `W`, `PT` and `PB` are stable during a measurement pass, and
`MEASURE` is idempotent on a stable document.

## 4 AVAILABILITY

```
available(C, W, G) ::= |{ c ∈ Cand : FEASIBLE(c) }|

FEASIBLE(c) ⟺ COLW(c) ≥ MINW   (plus, for sidebar, its three extra conditions)
COLW(stack)   = W
COLW(split)   = COLW(grid-2) = ⌊(W − G)/2⌋
COLW(grid-3)  = ⌊(W − 2G)/3⌋
```

**T-A1 (threshold).** For `MINW > 0` and `W ≥ G`:
`available ≥ 3 ⟺ W ≥ 2·MINW + G`.
*Proof.* (⇐) At `W ≥ 2MINW + G`: `COLW(stack) = W ≥ MINW`; `⌊(W−G)/2⌋ ≥ ⌊MINW⌋ = MINW`; grid-2 shares split's
column, so three candidates are feasible regardless of sidebar and grid-3.
(⇒) Suppose `W < 2MINW + G`. Then `(W−G)/2 < MINW`, so `⌊(W−G)/2⌋ < MINW` (integer floor of a value strictly below an
integer is strictly below it), so split and grid-2 are infeasible, and `COLW(grid-3) ≤ COLW(split)` makes grid-3
infeasible too; at most `{stack, sidebar}` remain, so `available ≤ 2 < 3`. ∎

**T-A2 (degenerate).** If `MINW = 0` — no child measured, or all measurements failed — `available = 5` at any width,
and the number is meaningless rather than large. Reported as `available = 5` with `content.measured = false`, so a
reader cannot mistake it for five usable layouts.

## 5 SCORING AND THE WINNER

```
score(C, c) = PRE(C, c) + POST(C, c) + POS(C, c)
winner(C)   = least, under (score ↓, COLS ↑, Ord ↑), among feasible c
```

The tie-break is the one the code implements (`panelheuristics.js` sort): higher score, then fewer columns, then the
earlier name in `PANELORDER`. Writing it as "score then `Ord`" — as an earlier revision of this document did — omits
the middle key, and that omission is not cosmetic: `stack` has one column, so on a three-way tie it wins on `COLS`
before `Ord` is ever consulted.

**T-W1 (determinism).** `winner` is a function: `PRE`, `POST`, `POS` are pure in `(Content, Classes, Cand)`; `Ord` is
constant; the tuple order is total. Two runs on the same measurement return the same name. ∎

**T-W2 (sensitivity exists).** There are inputs where the winner above the fold differs from the winner below it.
*Witness (measured, `h3`, harness run against the shipped file).* `W = 1000`, `G = 16`, `MINW = 320`, `MAXW = 360`,
five children (two holding controls, two holding one image, one holding 500 characters — so `KIND = mixed`),
`SPANSUM = 5`, `VH = 800`.
Scores as the code returns them: `stack 5`, `split 10`, `grid-2 13`, `grid-3 7`, `sidebar 3` above the fold;
`stack 7`, `split 11`, `grid-2 11`, `grid-3 5`, `sidebar 4` below it.
Above: **`grid-2`**. Below: `split` and `grid-2` tie at 11, both with two columns, and `Ord` gives **`split`**. ∎

The first version of this witness was computed by hand at `W = 800` and was wrong in two ways the harness caught: it
assumed `mixed` content while the sample panes classified as `prose`, and it ignored the `COLS` tie-break, under which
a three-way tie at 9 is won by `stack`. Both errors are recorded in `REASONED_CONTEXT.md` §5.

## 6 INVARIANTS

| # | statement |
|---|---|
| S-P1 | `POS ≤ 1` in absolute value, applied after the hard filter |
| S-P2 | `POSITION` is total on measurements: exactly one of five classes |
| S-C1…C4 | measured intake, field-wise override, non-emptiness, read-only |
| S-A1 | `available` is computed from the same `FEASIBLE` vector the filter used — one source |
| S-R1 | `PANELREVISION` changes whenever `PRE`, `POST`, `POS` or the tie-break changes |
| S-N1 | no new message name is introduced by this specification |
| S-L1 | the record carries `available`, `POSITION`, and per-child `MEASURED`, so a layout complaint is answerable without a rerun |

## 7 LIMITS

**L1 (not live).** `POSITION` is read at build and at `relayout`. Scrolling after a settle does not re-classify a
panel; a scroll observer would, at the cost of a listener per panel, and that is not taken here.
**L2 (measurement cost).** `12 × children` element reads per build worst case, against `12` before. The bound is
arithmetic, not measured.
**L3 (tall panels).** §2.2(a) is fixed by the half-panel rule, but the rule is a threshold of its own: a panel exactly
half in view may sit on either side of it. Hysteresis for position is not specified — the width classes have it, the
position classes do not, and this document does not pretend otherwise.
