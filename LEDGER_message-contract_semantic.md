# LEDGER — message-contract — semantic cycle (ANALYSIS-REASONER-CYCLE)

Scope: message-contract. Artefacts at repo root. Hand-kept. Rebuilt at iteration 2 after the semantic ledger and
cycle operating document were probed absent (`not_found`) at the start of iteration 2 — the reset removed the
earlier copies; the iteration 1 record is restated below from the artefacts on disk (ANALYSIS r4, PROOF r3
deleted, REASONED r3 deleted; files FORMAL/PROOF/REASONED r3 were deleted on user order and verified absent).

## Reset record 1 (iteration 1, user order)

Exact-path probes FORMAL_message-contract.md, PROOF_message-contract.md, REASONED_message-contract.md →
not_found; deletion no-op; fresh r3 family written.

## Reset record 2 (iteration 2, user order)

Deleted exact paths FORMAL_message-contract-r3.md, PROOF_message-contract-r3.md, REASONED_message-contract-r3.md
(verified absent per path, `[ -e ]`); fresh r5 family written for proposal set P1-P13.

## Iteration 1 (historical, artefacts superseded)

Stages: ANALYSIS (r4) → FORMAL (r3) → PROOF (r3, 72 obligations) → REASONER (r3, 72 PROVEN, CLEAN). Superseded
by iteration 2 after the r5 attribution pass added P13.

## Iteration 2

| field | value |
|---|---|
| iteration | 2 |
| stage order run | ANALYSIS (r5) → TERM INVENTORY → FORMALIZATION (r5) → PROOF-GENERATION (r5) → REASONER (r5) |
| analysis artefact | ANALYSIS_message-contract-r5.md (attribution: framework table defect I14-I17; P1-P13) |
| formal artefact | FORMAL_message-contract-r5.md (grammar + 13 sections; BNF, FOL fragment, pre/post, invariants, decidability) |
| proof artefact | PROOF_message-contract-r5.md (54 proposal obligations + 13 grammar rows = 67; all DISCHARGED) |
| reasoned artefact | REASONED_message-contract-r5.md (67 PROVEN, 0 VIOLATION, 0 UNDECIDABLE) |
| violation found | none at REASONER; tree fact recorded: materialized DOMQUERY table rows for 10 theme commands do not conform to the read receiver declarations (I14/I15), owned by P13 |
| repair proposal | P13 |
| outcome | REASONER CLEAN — halt condition 3 |

| proposal | formal | proof obligations | verdict | amendment |
|---|---|---|---|---|
| P1 | §P1 | O1-O4 + G.1 | PROVEN (5) | carried (materialized) |
| P2 | §P2 | O1-O4 + G.2 | PROVEN (5) | carried (materialized) |
| P3 | §P3 | O1-O4 + G.3 | PROVEN (5) | carried; rows repaired by P13 |
| P4 | §P4 | O1-O4 + G.4 | PROVEN (5) | carried (materialized) |
| P5 | §P5 | O1-O4 + G.5 | PROVEN (5) | carried (materialized) |
| P6 | §P6 | O1-O4 + G.6 | PROVEN (5) | carried (materialized) |
| P7 | §P7 | O1-O4 + G.7 | PROVEN (5) | carried (materialized) |
| P8 | §P8 | O1-O4 + G.8 | PROVEN (5) | carried (materialized) |
| P9 | §P9 | O1-O4 + G.9 | PROVEN (5) | carried (materialized) |
| P10 | §P10 | O1-O4 + G.10 | PROVEN (5) | carried (materialized) |
| P11 | §P11 | O1-O4 + G.11 | PROVEN (5) | carried (materialized) |
| P12 | §P12 | O1-O4 + G.12 | PROVEN (5) | carried; table conformance owned by P13 |
| P13 | §P13 | O1-O6 + G.13 | PROVEN (7) | new repair proposal |

| iteration | stage order run | violation found | repair proposal | outcome |
|---|---|---|---|---|
| 1 | ANALYSIS→TERMS→FORMALIZATION→PROOF→REASONER | none at REASONER | — | REASONER CLEAN (superseded) |
| 2 | ANALYSIS→TERMS→FORMALIZATION→PROOF→REASONER | none at REASONER | P13 | REASONER CLEAN |

Next act: none in this cycle (halt 3). P13 materialization belongs to a later BLUEPRINT-EXECUTION-CYCLE.
