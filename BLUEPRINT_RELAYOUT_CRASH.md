# BLUEPRINT — relayout crash and context (P13, P14, P15, P16, P22)

Frozen input: `FREEZE_RELAYOUT_CRASH.sha256` (12 artefacts, verified exit 0).
This mode reads source only to find *where* a frozen proposal lands.

## 1 — Roster

| # | file | proposals | why this order |
|---|---|---|---|
| C1 | `js/factory/stylizerutilities.js` | P13 (parser) | the callee changes before its caller |
| C2 | `js/actors/renderactorstyle.js` | P13 (caller) | consumes the new third parameter |
| C3 | `js/actors/renderactorcorrections.js` | P14, P22 (signatures) | stages accept the context before the pass passes it |
| C4 | `js/actors/renderactorrelayout.js` | P15, P16, P22 | containment first, then readiness, then threading |
| C5 | `.modes/audit_relayout.py` | gate constants | two contract rows mirror the arities P22 changes |

## 2 — Requirements tables

### C1 — `js/factory/stylizerutilities.js` (P13)

| item | requirement |
|---|---|
| proposals | P13 (a)(b)(c)(e) |
| changes | `parselength(value, referencepx, viewport)`; four viewport factors reading the object (Q7); unknown unit returns `NaN`; `parseshorthandlengths` returns `null` on a non-finite component (Q13) |
| must not change | the eleven existing unit factors; the keyword lengths; `parseshorthandlengths`'s two-argument callers |
| verification | G1; G2 `node --check`; G3 no new top-level declaration; G4 `.modes/check_units.js` (all six P13 criteria) |

### C2 — `js/actors/renderactorstyle.js` (P13 caller)

| item | requirement |
|---|---|
| proposals | P13 (d) |
| changes | `SUBUILDLAYOUTPROPERTYMAP` builds one `VIEWPORT` from its `viewportwidth` argument or the document, accepts either a number or a `{WIDTH,HEIGHT}` object, and stores a property only when the parse is finite |
| must not change | the eighteen property names; the recursion; `availablewidth` arithmetic |
| verification | G1; G2; G3; G4 the same unit harness, plus the `clipping` case in `AUDIT` |

### C3 — `js/actors/renderactorcorrections.js` (P14, P22)

| item | requirement |
|---|---|
| proposals | P14, P22 (d) |
| changes | `LCCHECKOVERFLOWDOC` guards its map build and returns `[]` on failure; `LCCHECKOVERFLOWDOC`'s second parameter becomes the viewport value; the four correctors take the viewport as a trailing argument and ignore it where they derive nothing |
| must not change | `convergeloop` (read: empty list → `converged: true, applied: 0`); the candidate filter; the wrapper insertion |
| verification | G1; G2; G3 inventory unchanged; G4 `guarded_build`, `stage_signatures` |

### C4 — `js/actors/renderactorrelayout.js` (P15, P16, P22)

| item | requirement |
|---|---|
| proposals | P15, P16, P22 |
| changes | one `VP` per pass; five stages contained and given `VP`; readiness gate in the hook; `RUN` contained; `CTXPIN` on measure and violation-count; `CTX` through the fit; `RELAYOUT.VIEWPORT` and `RELAYOUTCONTEXTFROMPIN` |
| must not change | the trigger set; the coalescer; the report keys; `RELAYOUTPASS`'s re-entry guard; the command's response shape |
| verification | G1; G2; G3 (`+function RELAYOUTCONTEXTFROMPIN`); G4 twelve contract rows |

### C5 — `.modes/audit_relayout.py` (gate constants)

| item | requirement |
|---|---|
| why | a gate constant moves with the signature it mirrors |
| changes | `fit_arity_four` → five parameters; `fit_call_passes_root` → the call carries `CTX`; new rows `stage_contained`, `readiness_gate`, `viewport_pin`, `stage_error_reason` |
| verification | the audit is re-run, and one new row is shown red on a planted defect before its green is trusted |

## 3 — Gates

G1 correctness (executor exit 0, readback), G2 syntax (`node --check`, `py_compile`), G3 dataflow
(inventory against the per-cycle pre-image), G4 contract (the audit's rows plus the unit harness),
behaviour (`smoke_relayout.js`, unchanged at 26 checks).

## 4 — Out of scope, recorded

P17-P21 are the documentation order and are materialised after this one (they describe what this cycle
produces). Nothing here edits a document.

## 5 — Gate results (filled by EXECUTION)

| file | G1 | G2 | G3 | G4 | units |
|---|---|---|---|---|---|
| `js/factory/stylizerutilities.js` | PASS | PASS | PASS (no delta) | PASS | 13/13, planted 3/13 |
| `js/actors/renderactorstyle.js` | PASS | PASS | PASS (no delta) | PASS | — |
| `js/actors/renderactorcorrections.js` | PASS | PASS | PASS (no delta) | PASS | — |
| `js/actors/renderactorrelayout.js` | PASS | PASS (after repair) | PASS (`+RELAYOUTCONTEXTFROMPIN`) | PASS (19 rows) | — |

Three deviations, all recorded in `EXECUTION_RELAYOUT_CRASH.md` §3: D3 (two meaningless `file_checks`,
refused by the executor), D4 (`I023` consumed the `RELAYOUTTYPE` head; G2 caught it; repaired by C4r),
D5 (the audit, the smoke harness and `.modes/state.json` were already gone when execution began —
instruments substituted where possible, behaviour gate recorded as not run).

C5 (`.modes/audit_relayout.py`, the gate constants) could not run: the file does not exist. Its rows now
live in `.modes/check_inventory.py`, which passes and whose unit half was shown red on a planted defect.
