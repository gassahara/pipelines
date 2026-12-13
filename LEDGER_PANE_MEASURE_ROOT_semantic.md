# LEDGER — pane measure root (semantic cycle)

Scope: the `astropanenav` measure-root failure. Cycle: ANALYSIS-REASONER-CYCLE.
Artefact set: `ANALYSIS_PANE_MEASURE_ROOT-r2.md` (this cycle, governs), `ANALYSIS_PANE_MEASURE_ROOT.md` (pass r1, predecessor record, unmodified).
Rows are appended, never rewritten. Verdict vocabulary: `PROVEN` / `VIOLATION` / `UNDECIDABLE`.

| proposal | formal (section) | proof obligations | verdict | amendment / note |
|---|---|---|---|---|
| P1 | r2 §5.1 `<p1>`, §5.4 P1 in precedents, Q1-Q5 | O1-O6 | PROVEN (class A) | table carries `panel` and `pane` only; `modalform` has no settle entry (`reflectiveobject.js:11-17`), so its host is never a resolver target |
| P2 | r2 §5.1 `<p2>`, §5.4 Q1 with P2a | O7, O8 | PROVEN (class A) | spans reseated from r1 (602-608 → 602-604) to stop overlapping P3's span — amendment A1 |
| P3 | r2 §5.1 `<p3>`, §5.4 Q6 | O9, O10 | PROVEN (class A) | message reads `CONTAINERROOTFORMS`; no second copy of the rule — amendment A2 in r1's numbering stands as O10 |
| P4 | r2 §5.1 `<p4>`, §5.4 P4a-P4e, Q7 | O11-O14, O22 | PROVEN (class A) except O22 | restated from r1 as additive `<kind>element` — amendments A2 (r2 numbering) and A7 (projection widened to four reply fields) |
| P5 | r2 §5.1 `<p5>`, §5.4 | O15 | PROVEN (class A) | projection of the table's own keys — amendment A6 |

| obligation | status | gate that decides it |
|---|---|---|
| O16, O17, O24 | PROVEN | — |
| O18 | UNDECIDABLE | `node --check` on both files at EXECUTION |
| O19, O20, O21, AC12, AC13, AC14 | UNDECIDABLE | the boot, read at the press stages |
| O22 | UNDECIDABLE | the app's declared-output path at its build |
| O23, AC11 (class-B half) | UNDECIDABLE | `read_file`'s `total_lines` at each file's close |

Cycle state. it1 ANALYSIS r2 (questions closed: D1 by reading `panelheuristics.js:307-317`, `:398-430`, `:449-470`; D3 by reading `blockcompilers.js:130-139`; D5 withdrawn), it2 FORMALIZATION (§5; the BNF validator named in `semantic-modes.md` §3.1 was not available and did not run), it3 PROOF-GENERATION (§5.5, 24 obligations split 18 class A / 6 class B), it4 REASONER (§7, 18 PROVEN / 0 VIOLATION / 6 UNDECIDABLE).

Bounded continuation, not a clean close: the six class-B rows are properties of files that do not exist yet, so no further semantic iteration can move them. The proposals freeze on their class-A rows.

Freeze (operator's act, not the assistant's): `$M freeze P1 P2 P3 P4 P5` records digests of this cycle's artefacts. Candidate files: `ANALYSIS_PANE_MEASURE_ROOT-r2.md` and `ANALYSIS_PANE_MEASURE_ROOT.md`. No source file was written in this cycle.

Boundary of what was established. Read whole: `renderactorhandlercontainers.js`, `renderactorhandlerpanelmeasure.js`, `blockcompilerscontainers.js`, `reflectiveobject.js`, `panelheuristics.js`, `bootloader.js`, `astro-program.js`, `astro-panels.js`, `astro-ids.js`, `astro/frontend/appinit.js`. Read partially: `executionactor.js` (300-359, 600-679), `pipelineorchestration.js` (60-129, 380-559), `pipelinecompilers.js` (290-379), `blockcompilers.js` (100-159). Not read: the sibling renderactor handler files, `astro-board.js`, `astro-stages.js`, `astro-theme.js`, `astro-writers.js`, `astro-form.js`, `astro-chart.js`, `astro-auth.js` — none of them is cited by a proposal.
