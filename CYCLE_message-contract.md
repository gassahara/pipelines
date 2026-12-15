# CYCLE — message-contract (ANALYSIS-REASONER-CYCLE, semantic)

Operating document, iteration loop: ANALYSIS → TERM INVENTORY → FORMALIZATION → PROOF-GENERATION → REASONER.
No BLUEPRINTS / INSTRUCTIONS / EXECUTION in this cycle. Read-only against source; artefacts at repo root.

- Scope: actor message contract (types, content types, parser, sender build, compile-time contract, diagnostics).
- Governing analysis: `ANALYSIS_message-contract-r4.md` (this cycle's ANALYSIS, supersedes r1-r3 as the frozen proposal set).
- Formal / proof / reasoner: `FORMAL_message-contract-r3.md`, `PROOF_message-contract-r3.md`,
  `REASONED_message-contract-r3.md`.
- Ledger: `LEDGER_message-contract_semantic.md` (appended per iteration).
- Reset order (user): eliminate stale FORMAL_/PROOF_/REASONED_ artefacts. Exact-path probes at repository root
  returned not_found for `FORMAL_message-contract.md`, `PROOF_message-contract.md`,
  `REASONED_message-contract.md` — deletion act is a no-op for this scope; no listing instrument used (the
  probe response's sibling hint was ignored as census output). Fresh FAMILY files written for the current set.
- Proposal set: P1-P12 (P1, P3, P8, P11, P12 repaired in place in r4).
- Remaining work: none after REASONER CLEAN.
- Next act: iteration 1 complete on REASONER CLEAN; halt condition 3 (cycle complete).
