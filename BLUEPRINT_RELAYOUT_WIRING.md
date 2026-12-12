# BLUEPRINT — relayout wiring (P6-P12)

Frozen input: `FREEZE_RELAYOUT_WIRING.sha256` (16 artefacts, verified `sha256sum -c` exit 0).
Semantic decisions: `ANALYSIS_RELAYOUT_WIRING.md` §7 (P6-P12) and §13 (Q1-Q9).
This mode reads source only to find *where* a frozen proposal lands. It decides nothing.

## 1 — Roster and order

| # | file | proposals | tier |
|---|---|---|---|
| W1 | `js/actors/renderactorprimitives.js` | P7 | S0 |
| W2 | `js/actors/renderactorrelayout.js` | P6, P9, P10, P11, P12 | S0 |
| W3 | `.modes/audit_relayout.py` | P7 (standing agreement check), P8 | S1 |
| W4 | `.modes/gen_wiring.py` | P8 (pre-image copy) | S1 |

Load order is untouched: W1 is row 3 of the manifest and W2 is the row F6 added before
`actors/renderactor.js`; neither file's position changes. Roster order = execution order, and W2's
five proposals land in **one** file cycle with the operation order inside §3.

No ledger exists for this scope. Execution uses `--no-state`, because the tree's only ledger belongs to
`pipelines-cleanup-c35` and this cycle must not write to it.

## 2 — Per-file requirements tables

### W1 — `js/actors/renderactorprimitives.js` (P7)

| item | requirement |
|---|---|
| problem | the acceptance test reads `messages` alone, so `getviewport`, `getscreen`, `matchmedia` are refused by the function that declares them id-exempt, and `palettegenerate` is refused although the compiler dispatches it |
| proposals | P7 |
| changes | (a) acceptance becomes `messages ∪ getters ∪ setters`; (b) `palettegenerate` joins `messages` |
| must not change | `idexempt`, `setters`, `setterreqs`; the id rule for setters; `relayout`'s requirement of `properties.id` |
| verification | G1 complete-file + readback; G2 `node --check`; G3 declaration inventory unchanged; G4 validator verdicts: `getviewport`/`getscreen`/`matchmedia` accepted, `palettegenerate` accepted, `relayout {}` still refused naming `properties.id`, `nonsense` still refused |

### W2 — `js/actors/renderactorrelayout.js` (P6, P9, P10, P11, P12)

| item | requirement |
|---|---|
| problem | I4 (deferred writes), I7 (id-keyed record, dead field), I8 (saturating score), I9 (score on `body`), I10 (three missing transformations) |
| proposals | P6, P9, P10, P11, P12 — in that order of operations, because P9's invalidation and P6's arm share `RENDERRELAYOUTAFTER` |
| changes | P9: record literal without `PREVIOUS`, 3-arg signature, invalidation on replacing types, id-less rows skipped in proposals and reported in warnings. P10: `USED` accumulates depth-0 clipped area only. P11: `ROOT` as fourth parameter, four measure calls rebound, call site updated. P12: `reorganise` emitted and applied with previous-sibling rollback, `reflow` as the shrink alias, `RELAYOUTWRAPPER` read by `RELAYOUTSOLE`, skip list deleted |
| must not change | the trigger set (33 types), the coalescer, `RELAYOUTMEASURE`'s row set, the report's keys, `RELAYOUTPASS`'s re-entry guard, the message handler's response shape |
| verification | G1; G2; G3 inventory delta = the new `RELAYOUTWRAPPER` only; G4 — every kind emitted has a branch, `reflow` routes to shrink, `relayout` still resolves through the registry, the hook is still registered once, `RELAYOUT` still in both name tables |

### W3 — `.modes/audit_relayout.py` (P7 standing check, P8 baseline)

| item | requirement |
|---|---|
| proposals | P7 criterion (d), P8 |
| changes | a `gate5_vocabulary()` that reads the three command lists and the compiler's case labels and fails on any disagreement outside the declared exemptions; `gate3()` prefers `backup/<slug>.C<n>.orig` and reports which baseline it used |
| must not change | gates 1-4 and their existing checks |
| verification | the new gate goes **red** on a planted disagreement before its green is trusted; `gate3` reports `baseline=percycle` or `baseline=fallback` |

### W4 — `.modes/gen_wiring.py` (P8 pre-image)

| item | requirement |
|---|---|
| proposals | P8 |
| change | before invoking the executor, copy the target to `.modes/backup/<slug>.C<n>.orig` |
| verification | the copy exists and matches `source_sha256`; a second run on the same file writes `C2` and leaves `C1` intact |

## 3 — Operation plan for W2 (order inside the single cycle)

| # | proposal | operation | region |
|---|---|---|---|
| 1 | P9 | record entry literal loses `PREVIOUS` | `RELAYOUTRECORDWRITE` |
| 2 | P9 | signature becomes three parameters | `RELAYOUTRECORDWRITE` |
| 3 | P9 | call site passes three arguments | `RELAYOUTAPPLYFIT` |
| 4 | P9 | id-less rows skipped | `RELAYOUTPROPOSALS` loop head |
| 5 | P10 | `USED` accumulates depth-0 clipped area | `RELAYOUTMEASURE` |
| 6 | P11 | `ROOT` becomes the fourth parameter | `RELAYOUTAPPLYFIT` head |
| 7 | P11 | four measure calls rebound to `ROOT` | `RELAYOUTAPPLYFIT` body |
| 8 | P11 | call site passes `ROOT` | `RELAYOUTPASS` |
| 9 | P12 | `RELAYOUTWRAPPER` defined; `RELAYOUTSOLE` skips wrappers | before `RELAYOUTSOLE` |
| 10 | P12 | `reorganise` emitted | `RELAYOUTPROPOSALS` tail |
| 11 | P12 | `reflow` alias emitted | `RELAYOUTPROPOSALS` shrink branch |
| 12 | P12 | `reorganise`/`reflow` apply arms with previous-sibling rollback | `RELAYOUTAPPLYFIT` |
| 13 | P12 | skip list deleted | `RELAYOUTPASS` |
| 14 | P9 | invalidation on replacing types | `RENDERRELAYOUTAFTER` |
| 15 | P6 | thenable arm after the first schedule | `RENDERRELAYOUTAFTER` |
| 16 | P9 | unaddressable rows reported | `RELAYOUTPASS` |

Ordering constraints that the instruction writer must respect: 1-3 before 12 (the call site must carry
three arguments before a fourth parameter's body is edited); 4 before 11 (the skip must be in place
before the alias emits); 14 before 15 (both edit the hook, invalidation first, then the arm); 5 before
6-8 (the measure body is rebound before the root parameter reaches it).

## 4 — Gates that close every file cycle

- **G1 correctness** — `apply_instructions.py` exit 0, complete resulting file, `on_disk_readback=PASS`.
- **G2 syntax** — `node --check` for the two JavaScript files; `python3 -m py_compile` for W3/W4.
- **G3 dataflow** — declaration inventory diff against the per-cycle pre-image: additions named,
  removals empty, order preserved (`new` entries appended, never reordered).
- **G4 contract** — framework: manifest row present, every `provides` name still declared, `RELAYOUT`
  in both name tables and in the manifest `types`, hook registered once, dispatch case present; block
  calls: every `domquery` command emitted by a block still resolves through the validator, and each
  accepted command still has a compiler case.
- **Behaviour** — the existing harness (`.modes/smoke_relayout.js`) and the audit
  (`.modes/audit_relayout.py`) are re-run after each source file, because the user's instruction is
  to use the test suite to make the errors go away, and because a green gate on text is not a green
  gate on behaviour. Both are EXECUTION-mode instruments; their output is recorded, not summarised.

## 5 — Out of scope, recorded

- P3's remaining gap (legibility/focus stages report without acting) is not in P6-P12; the pass keeps
  its current behaviour there.
- `renderactorstyle.js` (827) and `renderactorhandlertheme.js` (180) stay unread; no operation touches
  them.
- No file is created or deleted.

## 6 — Gate results (filled by EXECUTION)

| file | G1 | G2 | G3 | G4/G5 | behaviour |
|---|---|---|---|---|---|
| `js/actors/renderactorprimitives.js` | PASS | PASS | PASS (no delta) | PASS | shared smoke |
| `js/actors/renderactorrelayout.js` | PASS | PASS | PASS (`+function RELAYOUTWRAPPER`) | PASS (19 rows) | `SMOKE: PASS (26)` |
| `.modes/audit_relayout.py` | PASS | PASS | n/a | G5 PASS | plant → FAIL (red verified) |
| `.modes/gen_wiring.py` | — | PASS | n/a | pre-image written | — |

One mechanical deviation, D2: gate5's case extraction read every `switch` in the compiler and went red
on the clean tree; repaired by narrowing to the domquery switch (`blocks[domq:dflt]`) and re-measured
red-then-green. Recorded in `EXECUTION_RELAYOUT_WIRING.md` §3.

Per-proposal accounting (materialized / partial / untouched / withdrawn) is in
`EXECUTION_RELAYOUT_WIRING.md` §4: seven of seven materialized, no gate outstanding.
