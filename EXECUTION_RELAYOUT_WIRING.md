# EXECUTION — relayout wiring (P6-P12)

Frozen input: `FREEZE_RELAYOUT_WIRING.sha256`, verified `sha256sum -c` exit 0 before the first cycle.
Blueprint: `BLUEPRINT_RELAYOUT_WIRING.md` §3 (operation order) and §4 (gates).
Ledger: none for this scope — every cycle ran `--no-state`, because the tree's only ledger belongs to
`pipelines-cleanup-c35` and this run must not write to it.

## 1 — Cycles

| # | file | proposals | ops | sha256 before → after | bytes |
|---|---|---|---|---|---|
| W1 | `js/actors/renderactorprimitives.js` | P7 | 2 | `480261a9…` → `e86b94d3…` | +136 |
| W2 | `js/actors/renderactorrelayout.js` | P6, P9, P10, P11, P12 | 22 | `3ec6cb7a…` → `500219c5…` | +2257 |
| W3 | `.modes/audit_relayout.py` | P7 (gate5), P8 (baseline) | 2 | `dc6a315c…` → `0165f0d3…` | +4042 |
| W3r | `.modes/audit_relayout.py` (repair, D2) | P7 | 1 | `0165f0d3…` → `73187d84…` | +93 |

W4 (`.modes/gen_wiring.py`, P8's generator half) is the generator itself: it copies the target to
`.modes/backup/<slug>.C1.orig` before emitting the group, which is why both pre-images exist and match
the `source_sha256` pins in the INST files. Tooling generators enter the tree as authored artefacts, not
as cycles — stated plainly rather than presented as materialisation.

Every cycle: `all_instructions_applied=True | no_unauthorised_operation=True | file_checks=PASS |
on_disk_readback=PASS`, exit 0, trace under `.modes/TRACE_C0_*.json`.

## 2 — Gates per file

| gate | W1 | W2 | W3 | evidence |
|---|---|---|---|---|
| G1 correctness | PASS | PASS | PASS | executor exit 0 + readback, above |
| G2 syntax | PASS | PASS | PASS | `node --check` ×3 exit 0 (`relayout`, `primitives`, `blocks`); `python3 -m py_compile` exit 0 |
| G3 dataflow | PASS | PASS | n/a | `AUDIT_wiring.txt`: relayout `baseline=percycle`, `removed: []`, `added: ["function RELAYOUTWRAPPER"]`, `order_preserved: true`; primitives `removed: []`, `added: []` |
| G4 contract | PASS | PASS | n/a | 19 contract rows in `contract2()` all true, plus the pre-existing rows |
| G5 vocabulary | — | — | PASS | `every_dispatch_case_is_accepted`, `only_canonical_lacks_a_case`, `every_exemption_is_accepted`, `relayout_is_a_message`, `relayout_is_not_a_setter` |
| behaviour | PASS | PASS | — | `SMOKE_wiring.txt`: `SMOKE: PASS (26 checks)` |

`contract2()` rows that now hold, one per frozen obligation that has a textual witness: `fit_arity_four`,
`fit_call_passes_root`, `record_has_no_previous`, `record_write_three_args`, `invalidation_present`,
`idless_skipped`, `unaddressable_reported`, `thenable_arm_present`, `depth0_accumulation`,
`reorganise_emitted`, `reflow_alias_emitted`, `reorganise_branch`, `reorganise_rollback`,
`wrapper_predicate`, `wrapper_skipped_in_sole`, `skiplist_absent`, `trigger_set_size_33`,
`validator_uses_union`, `palettegenerate_in_messages`.

## 3 — Deviations

**D2 — mechanical, in the checker, found by the checker.** The first W3 run made gate5 red on the clean
tree: `undispatched_cases = [awaittask, canceltask, get, stoptask, tasks, taskstatus]`. Those are
`case` labels from the *task* switch in `blockcompilersblocks.js`, not from the domquery switch — my
extractor read every `switch` in the file, so the check's reach was wider than its subject. The clean
tree refuted it, which is the only reason its green would have meant anything.
Repair: W3r narrowed the extraction to `blocks[domq:dflt]` (the `switch (cmd)` region up to `default:`).
Re-measured: clean tree `AUDIT: PASS`; with `--plant` (one accepted command removed in memory)
`AUDIT: FAIL G5 every_dispatch_case_is_accepted, G5 every_exemption_is_accepted`. Red on a planted
defect, green on the tree.

No semantic deviation was opened: no frozen proposal was wrong, and the freeze stands.

## 4 — Per-proposal accounting (the report the mode mandates)

| proposal | status | operations that landed | closing gate |
|---|---|---|---|
| P6 | materialized | `I021` thenable arm, both settle paths | G2; G4 `thenable_arm_present` |
| P7 | materialized | `I001` union acceptance, `I002` `palettegenerate`; W3 gate5 | G2; G4 `validator_uses_union`, `palettegenerate_in_messages`; G5 five rows |
| P8 | materialized | W3 `I001` per-cycle baseline; W4 pre-image copy | G4 `baseline=percycle`; both `.C1.orig` present and matching the INST pins |
| P9 | materialized | `I001`-`I004` (literal, signature, kept-fit tail, id-less skip), `I020` invalidation, `I022` warnings | G2; G4 six rows; G3 delta for this file |
| P10 | materialized | `I005` depth-0 clipped accumulation | G2; G4 `depth0_accumulation` |
| P11 | materialized | `I006`-`I011` (fourth parameter, four rebounds, call site) | G2; G4 `fit_arity_four`, `fit_call_passes_root` |
| P12 | materialized | `I012`-`I019` (wrapper predicate, Sole guard, reorganise emit and branch, reflow alias, rollback, skip-list deletion) | G2; G4 eight rows; G3 `+function RELAYOUTWRAPPER` |

Seven of seven materialized; zero partial, zero untouched, zero withdrawn. No proposal in this roster ran
short of its operation set, and no gate is outstanding for any of them. The behaviour harness was re-run
after each source cycle and returned the same 26 checks it returned before them, which is what it can
speak to — registration, resolution, guarding, report shape.

P3 is outside this roster: its status (PARTIAL; legibility and focus stages report without acting unless
`OPTS.correctlegibility === true`) was recorded in `ANALYSIS_RELAYOUT_WIRING.md` I10/A6 and is not
re-decided here.

## 5 — Next legal acts

- None pending from this cycle: every roster position is COMPLETE and every gate closed.
- The one open semantic question is P3's legibility/focus gap, which belongs to a new
  ANALYSIS-REASONER-CYCLE and is not part of this freeze.
