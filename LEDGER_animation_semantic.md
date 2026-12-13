# LEDGER — animation blocks, semantic cycle

Scope: `ANALYSIS-REASONER-CYCLE`, one pass (RUN 1). Rows append; nothing is rewritten.
Artefacts: `ANALYSIS_ANIMATION_BLOCKS.md` · `FORMAL_ANIMATION_BLOCKS.md` · `PROOF_ANIMATION_BLOCKS.md` ·
`REASONED_ANIMATION_BLOCKS.md`.

| PROPOSAL | FORMAL | OBLIGATION | VERDICT | AMENDMENT |
|---|---|---|---|---|
| P1 types, objects, interface | §2.1, §2.5 | O22, O23 | PROVEN / VIOLATION→amended | P1(c) phase enum gains `'absent'` |
| P2 line object, gates | §2.1 LINE, §3.1 WF2 | O10, O13 | PROVEN (O10 open) | — |
| P3 condition, poll | §2.1 COND, §5 TICK | O13, O19 | PROVEN | — |
| P4 START returns, poll detached | §5 START | O1, O24 | PROVEN | — |
| P5 record | §2.5 Rec | O23 | PROVEN | — |
| P6 messages and handlers | §2.5 MSG/REPLY | O18 | PROVEN | — |
| P7 the clock (JS engine) | §3.4 V1-V5, §6 I5 | O25 | UNDECIDABLE (class 2) | — |
| P8 two channels | §2.5, §6 I3 | O13 | PROVEN | — |
| P9 manifest rows | §2.4 | O18 | PROVEN | — |
| P10 documentation page | §9 D1-D5 | O17 | PROVEN | — |
| P10-A documentation set | §9 D1-D5 | O16, O17, O22 | PROVEN | — |
| P11 enumerating docs | §9 D1 | O17 | PROVEN | — |
| P12 stop path | §5 STOP | O13 | PROVEN | — |
| P13 modal build | §5 START/CLOSE | O13, O24 | PROVEN | — |
| P14 closed vocabulary | §3.3, §2.4 | O11, O21 | PROVEN / VIOLATION→amended | `MOTIONDEFAULTS.FRAMECADENCE` retired by P20(g) |
| P15 `animationupdate` | §5 UPDATE | O19, O23 | PROVEN | — |
| P16 the starter | §5 START/RE-RUN, §6 I8 | O24 | PROVEN | — |
| P17 clocks: `basis`, `hands` | §3.4 V1, §6 I6 | O2, O3 | PROVEN / VIOLATION→amended (text) | `basis` superseded by `clock` |
| P18 timeline, commands, routes | §2.2, §3.2, §3.4 | O1, O7, O12, O14, O15, O19 | PROVEN / VIOLATION→amended | acceptance gains AC45; (c) tick uses `PHASE(CLOCK(...))` |
| P19 three clocks, gate, `every` | §3.4 V1-V6, §5 GATE-OPEN | O4, O5, O20 | PROVEN / VIOLATION→amended | `every` refused on `FILL` only |
| P20 `FRAMES` flipbook | §3.4 V7, §2.2 FRAMES | O6, O21 | PROVEN / VIOLATION→amended | (g) carries the two retirements |
| P20-A date-clock flipbook | §3.4 V1+V7 | O6 | PROVEN | — |
| P21 front end, four passes | §3, §4 | O8, O12, O26, O27, O28 | PROVEN / UNDECIDABLE (class 2) | — |

Counts: 21 proposals, 28 obligations, 20 PROVEN, 5 violations raised and amended in-cycle, 5 rows open
with named gates (O10 at the document's close under D2; O25-O28 at execution). Frozen: P1-P21 as amended.
No class-1 row remains undecided, so no further iteration of this cycle can refine the set.

Deviation recorded for the run: a `grep`-class search in ANALYSIS and a scratch interpreter for numeric
tables — both void as evidence; numbers re-derived by hand in `PROOF_ANIMATION_BLOCKS.md` §1.
