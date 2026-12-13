# [MODE: PROOF-GENERATION] | RUN: 1 | AGENTIC: NO
> STATUS: PREV: FORMALIZATION | CURRENT: PROOF-GENERATION | NEXT: REASONER
> MODES AVAILABLE: ANALYSIS · FORMALIZATION · PROOF-GENERATION · REASONER · BLUEPRINTS · INSTRUCTIONS · EXECUTION · ATOMIC EXECUTION · ANALYSIS-REASONER-CYCLE · BLUEPRINT-EXECUTION-CYCLE (+ -AGENTIC)
> Context: FORMAL_ANIMATION_BLOCKS.md §1-§9; ANALYSIS_ANIMATION_BLOCKS.md
> Scope: animation blocks — obligations over the formalization
> Target: shared-functions/pipelines
> Verifier: PASS (28 obligations generated; each carries its expected result and its counterexample)

Nothing here modifies a proposal. Two classes, as the mode requires:

* **class 1** — decided by reading the artefacts in this pass (a literal at an anchor, an arithmetic
  identity, a table equal to a declaration, two sentences saying one thing).
* **class 2** — has no evidence until the code exists; the deciding gate is named so the reasoner marks a
  row instead of filling a gap.

**Deviation carried from earlier passes, recorded before any row uses a number.** The numeric tables of
`ANALYSIS_ANIMATION_BLOCKS.md` (P14(g), P17, P18, P19, P20) were computed with a scratch interpreter
through the code tool. The governance forbids that in every mode, and what such a program prints is not
evidence. Every numeric obligation below is therefore **re-derived by hand in this file**, and O1-O6 are
the hand derivations; the artefact's tables are only admissible once these agree with them.

---

## 1. HAND ARITHMETIC (the basis of O1-O6)

```
Second hand:      360°/60 s = 6 °/s;      1 s = 6°; 1 ms = 0.006°
Minute hand:      360°/3600 s = 0.1 °/s;  1 min = 6°; 1 s = 0.1°
Hour hand:        360°/43200 s = 1/120 °/s = 0.008333…°; 1 h = 30°; 30 s = 0.25°

roll, r = 8:      c = 2πr = 16π = 50.26548…
                  360/c = 360/50.26548 = 7.16197…°/px
                  distance 96 ⇒ 687.5494° = 1.90986 turns (687.5494/360)
                  duration 2000 ms, cadence 16 ⇒ 125 ticks; 96/125 = 0.768 px; 0.768×7.16197 = 5.5004°

clock, now = 10:08:30.000 = 36510 s = 36 510 000 ms
                  (now mod 60 000)/60 000        = 30 000/60 000        = 0.5       → 180.0000°
                  (now mod 3 600 000)/3 600 000  = 510 000/3 600 000    = 0.1416667 →  51.0000°
                  (now mod 43 200 000)/43 200 000= 36 510 000/43 200 000= 0.8451389 → 304.2500°

time clock, 10:23:30 between 10:00:00 and 11:00:00:
                  u = (10×3600 + 23×60 + 30 − 36000)/(39600 − 36000) = 1410/3600 = 0.3916667
                  hour 300 → 330 at u = 0.3916667: 300 + 30×0.3916667 = 311.75000
                  minute 0 → 360:            0 + 360×0.3916667 = 141.00000
                  opacity 1 → 0.25:          1 − 0.75×0.3916667 = 0.70625 → 0.7063

cross-midnight 23:30:00 → 00:30:00: span = (00:30 − 23:30) mod 86 400 s = 3600 s; at 23:45:00
                  u = (23:45 − 23:30)/1 h = 900/3600 = 0.25

flipbook, date anchor 10:00:00, every 250 ms, 4 frames, now 10:07:13.400:
                  Δ = 7×60 000 + 13 000 + 400 = 433 400 ms; 433 400/250 = 1733.6 → 1733; 1733 mod 4 = 1

easing at u = 1/4, 1/2, 3/4:
                  ease-out  1−(1−u)³: 1−0.421875 = 0.578125; 1−0.125 = 0.875; 1−0.015625 = 0.984375
                  ease-in-out 4u³ (u<½): 4×(1/64) = 0.0625; at ½: 0.5; 1−((−2·0.75+2)³)/2 = 1−0.0625 = 0.9375

seconds-of-day 10:23:30 = 37 410; 37 410/3600 = 10.391 → floor 10 ⇒ hourly flipbook frame 10
```

---

## 2. CLASS 1 — decided by reading (O1-O18)

| id | obligation | expected | counterexample condition |
|---|---|---|---|
| O1 | `360/16π = 7.16197°/px` and `96·7.16197 = 687.549` | holds | a re-derivation differs in the 4th decimal |
| O2 | `360/43 200 = 1/120 = 0.0083333…°/s`; 30 s = 0.25° | holds | `0.0083333×30 ≠ 0.25` |
| O3 | clock phases at 36 510 000 ms are `0.5 / 0.1416667 / 0.8451389` | holds | any phase outside [0,1) or a different quotient |
| O4 | `time`-clock interpolation at 10:23:30 gives `311.75 / 141.0 / 0.7063` | holds | `u ≠ 1410/3600` |
| O5 | cross-midnight span is `3600 s`, `u = 0.25` at 23:45 | holds | a negative span appears |
| O6 | date-anchored flipbook reads frame 1 at 10:07:13.400 | holds | `floor(433400/250) mod 4 ≠ 1` |
| O7 | easing samples are `0.578125/0.875/0.984375` and `0.0625/0.5/0.9375` | holds | any sample differs |
| O8 | §1's term count is 57, and 56 of them carry both a BNF and a FOL row | holds | the count disagrees with the table's rows |
| O9 | `MOTIONCMDS` has exactly 7 members and `MOTIONKINDS` exactly 8 | holds | either set counts differently |
| O10 | the refusal literals in ANALYSIS P2/P3/P14/P17/P18/P19/P20 number 41 and every one appears in the doc's §10 table | **reclassified class 2** — its evidence is the document, which does not exist yet; gate D2 at the doc's close | a code without a row, or a row without a code |
| O11 | `DESUGARKINDS ∪ NATIVEKINDS = MOTIONKINDS` and the two are disjoint | holds | a kind appears twice or not at all |
| O12 | normalisation N1-N15 is orthogonal: no two rules rewrite the same node | holds | two left-hand sides match one node |
| O13 | every postcedent in FORMAL §5 uses only terms listed in FORMAL §1 | holds | a postcedent names an undefined symbol |
| O14 | no formula in FORMAL §5-§6 contains a product of two variables or a division by a variable | holds | one is found |
| O15 | AC1-AC55 are each claimed by exactly one proposal's acceptance list | holds | an AC is unclaimed or doubly claimed |
| O16 | E1-E17 are 17 distinct examples and every one is referenced by exactly one catalogue row | holds | a duplicate id or an uncatalogued example |
| O17 | P10-A's aspect checklist and the doc plan's §1-§11 cover the same set | holds | an aspect with no home |
| O18 | the seven command names in FORMAL §2.4 are exactly the six of P18(a) plus `FRAMES` | holds | a name differs by case or spelling |

## 3. CLASS 1 — internal consistency of the artefacts (O19-O24)

| id | obligation | expected | counterexample condition |
|---|---|---|---|
| O19 | one mechanism answers "when": `basis` is superseded by `clock` everywhere in force | **FAILS as written** | P18(c) still computes `P = BASIS(ELAPSED, DURATION, basis)`, and the P18(b) grammar kept `basis` until P19(a) replaced it |
| O20 | `every` is permitted exactly on the commands the analysis says are interpolable | **FAILS as written** | P19(c) says "any interpolable command"; FORMAL WF9 admits `{TRANSLATE, OPACITY, DASH, FRAMES}` and omits `ROTATE`, which P18(a) marks interpolable |
| O21 | `framecadence` has one home or none | **FAILS as written** | P20(g) retires it, while P7 and `MOTIONDEFAULTS` still declare `FRAMECADENCE: 80` |
| O22 | every proposal property table sums to the declared property count (13) | holds | a property row is missing from the doc plan |
| O23 | the record's phase enum covers every phase any proposal writes | holds | a phase is written that the enum lacks |
| O24 | the starter is reachable only through a declared output key (I8) | holds | a path is described that binds it outside `outputs` |

## 4. CLASS 2 — needs the tree after execution (O25-O28)

| id | obligation | expected | gate that decides it |
|---|---|---|---|
| O25 | no `transition`/`@keyframes`/`<style>` is written by the construct (I5) | zero occurrences in the two new code files | gate 5 census over `js/factory/*animation*` and `js/actors/renderactorhandleranimation.js` |
| O26 | the front end returns a frozen AST and mutates nothing (AC53) | `Object.isFrozen` at every level; input unchanged | `node --check` + a structural read of the four files at the file's close |
| O27 | refusal literals appear only in the checker and the code→string table (AC54) | zero `[ANIMATION]` literals in the handler | census at the file's close |
| O28 | file budgets and the no-comments rule hold (AC55) | 700/900/700/600 lines, no `//` or `/*` outside strings | line counts and a comment scan at each file's close |

---

## 5. WHAT THE OBLIGATION SET DOES NOT COVER, AND WHY

1. **Frame timing under a clamped tab** (I1's "before the promise settles", the clock's monotone `now`) —
   `now` is an oracle (§4.3); the property that a late tick steps further is a runtime claim, and it is
   O25's family only in the sense of the census, not a theorem. Named gate: a browser run at EXECUTION.
2. **`prefers-reduced-motion`** (I6) — a media query is environment, not logic; the obligation is that the
   code path *exists and is the only one* (census), not that a user has the preference.
3. **Focus restoration on modal close** — inherited from `CONTAINERCLOSEMODAL` (C17); not this construct's
   obligation, and claiming it would be a new proposal.

## 6. COUNT

28 obligations: 18 arithmetic/text (O1-O18), 6 internal consistency (O19-O24, of which three are
expected to fail), 4 execution-gated (O25-O28). Every one names its expected result; every class-2 row
names the gate that decides it.
