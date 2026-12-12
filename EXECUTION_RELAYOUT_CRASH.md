# EXECUTION — relayout crash and context (P13, P14, P15, P16, P22)

Frozen input: `FREEZE_RELAYOUT_CRASH.sha256` (12 artefacts, verified exit 0 before the first cycle).
Blueprint: `BLUEPRINT_RELAYOUT_CRASH.md`. Ledger: none — every cycle ran `--no-state`.

## 1 — Cycles

| # | file | proposals | ops | sha256 before → after | bytes |
|---|---|---|---|---|---|
| C1 | `js/factory/stylizerutilities.js` | P13 (a)(b)(c)(e) | 5 | `dda89143…` → `d54d094e…` | +667 |
| C2 | `js/actors/renderactorstyle.js` | P13 (d) | 2 | `9446f6d2…` → `b9065e94…` | +823 |
| C3 | `js/actors/renderactorcorrections.js` | P14, P22 (d) | 8 | `20664820…` → `06cb9e8c…` | +199 |
| C4 | `js/actors/renderactorrelayout.js` | P15, P16, P22 | 23 | `500219c5…` → `497f6b29…` | +2007 |
| C4r | `js/actors/renderactorrelayout.js` (repair, D4) | P22 | 1 | `497f6b29…` → `e38378f0…` | +65 |

## 2 — Gates

| gate | C1 | C2 | C3 | C4 | evidence |
|---|---|---|---|---|---|
| G1 correctness | PASS | PASS | PASS | PASS | executor exit 0, `on_disk_readback=PASS`, every cycle |
| G2 syntax | PASS | PASS | PASS | PASS (after C4r) | `node --check` exit 0 on all four |
| G3 dataflow | PASS | PASS | PASS | PASS | `AUDIT_crash.txt`: four files `baseline=percycle`, `removed: []`, `order_preserved: true`; the only addition is `function RELAYOUTCONTEXTFROMPIN` |
| G4 contract | PASS | PASS | PASS | PASS | 19 rows true, including `trigger_set_unchanged` (33) |
| units P13 | PASS | — | — | — | `UNITS_crash.txt`: `UNITS: PASS (13 checks)`; planted `UNITS: FAIL (3/13)` |
| behaviour | — | — | — | not run | the smoke harness no longer exists (§3, D5) |

## 3 — Deviations

**D3 — mechanical, mine, at instruction time.** Two generated `file_checks` were meaningless: a raw
`'function'` count of 23 in C1 and `'RELAYOUTPASS'` in C4, which occurs three times. The executor refused
both cycles and wrote nothing ("source untouched; no file written"), which is the check doing its job on
the author rather than on the tree. The checks were replaced with stable markers and the two cycles re-run.

**D4 — mechanical, mine, at materialisation.** C4's `I023` replaced the whole `RELAYOUTTYPE` declaration
with only its tail, deleting `var RELAYOUTTYPE = messagetype('RELAYOUT', {` and `  ID: stringtype(),`.
The executor could not see it (`structural_integrity=SKIPPED`, no parser for this file type) and its
`file_checks` passed, so it committed a file that did not parse. **G2 caught it immediately** — this is the
whole reason G2 is a separate gate — and `C4r` restored the head in a second cycle. Recorded rather than
quietly fixed: a substitution that consumes a declaration must restate it.

**D5 — state change outside this cycle, reported not repaired.** At execution time `.modes/` held 7 entries:
`backup/`, four `INST_crash_*` groups and two generators. Everything else was gone — `audit_relayout.py`,
`smoke_relayout.js`, every `TRACE_C0_*`, every earlier INST group, the generators from the previous cycles,
and **`.modes/state.json`**, the frozen ledger for `pipelines-cleanup-c35`. I did not delete them and cannot
account for the deletion. Consequences, stated plainly: the blueprint's G3/G4 instrument and its behaviour
harness did not exist; the evidence pointers in the wiring and crash records now dangle.
What was done instead, and what was refused:
- `check_inventory.py` replaces the audit's G3/G4 half. It is a **new** instrument, so it was not trusted
  until it had been exercised; its rows are counts of the materialised text, not inferences.
- `check_crash.js` replaces the behaviour check for P13 only, loading the real file in a sandbox. Run green
  (`13/13`) and planted (`vw` factor removed, shorthand guard removed) → red `3/13`, exit 1.
- The **smoke harness was not re-created**. Rebuilding a 26-check harness from memory and reporting it as
  green is the fabrication the mode forbids; the behaviour gate is recorded as *not run*, and the previous
  cycles' `SMOKE` results remain unverifiable from this tree.

## 4 — Per-proposal accounting

| proposal | status | operations | closing gate |
|---|---|---|---|
| P13 | materialized | `I001`-`I005` parser, `I001`-`I002` caller | G2, G4 (five rows), units 13/13 |
| P14 | materialized | `I002` guarded build | G4 `map_build_guarded` |
| P15 | materialized | `I012`-`I016`, `I018`, `I020` (repair) | G4 `stages_contained` (5), `frame_contained` |
| P16 | materialized | `I017` | G4 `readiness_gate` |
| P22 | materialized | `I003`-`I011`, `I019`-`I023`, `C4r` | G4 `stage_signatures_threaded`, `context_threaded`, `measure_pin`, `pin_builder`, `message_carries_viewport`, `handler_pins` |

Five of five materialized. One analysis overcount corrected at materialisation: P22's clause (b) said "three
occurrences" of `RELAYOUTVIEWPORT().VIEWPORTWIDTH` in the violation counter; the file has one (only the
overflow check takes a viewport), so one operation was authored, not three.

## 5 — Not done here

- The documentation order (P17-P21) is untouched: it describes what this cycle produced and runs after it.
- The behaviour harness was not run (D5).
- `renderactorstyle.js` was edited in a region this analysis read only at `:250-359`; the edit sits inside
  that region (`:301-310`), and no claim is made about the rest of the file.
