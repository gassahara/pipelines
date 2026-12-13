# LEDGER — pane measure root (BLUEPRINT-EXECUTION-CYCLE)

PROPOSAL · TASK · SUBTASK · INSTRUCTION · SCRIPT · file · lines before → after · exit.
Rows are appended, never rewritten. Numbers are `read_file`'s own `total_lines` at each open and close, and each operation's exit code.

| PROPOSAL | TASK | SUBTASK | INSTRUCTION | SCRIPT | file | lines | exit |
|---|---|---|---|---|---|---|---|
| P5 | T1 | T1.1 | I1 | exact-anchor substitution | `js/actors/renderactorhandlercontainers.js` | 991 → 992 | 0 |
| P2 | T1 | T1.2 | I2 | exact-anchor substitution | `js/actors/renderactorhandlercontainers.js` | 992 → 992 | 0 |
| P3 | T1 | T1.3 | I3 | exact-anchor substitution | `js/actors/renderactorhandlercontainers.js` | 992 → 992 | 0 |
| P2 | T1 | T1.4 | I4 | exact-anchor substitution | `js/actors/renderactorhandlercontainers.js` | 992 → 992 | 0 |
| P1 | T1 | T1.5 | I5 | exact-anchor substitution | `js/actors/renderactorhandlercontainers.js` | 992 → 999 | 0 |
| P4 | T2 | T2.1 | I6 | exact-anchor substitution | `js/factory/blockcompilerscontainers.js` | 190 → 191 | 0 |
| P4 | T3 | T3.1 | I7 | exact-anchor substitution | `astro/frontend/pipelines/astro-panels.js` | 155 → 156 | 0 |

Gates per file: 1 correctness PASS · 2 syntax PASS (`node --check`, exit 0 on all three) · 3 dataflow PASS (findings: D3) · 4 contract PASS. Gate 5: no project verifier exists in either tree — recorded as not applicable, never as a pass.

Deviations: D1 (BLUEPRINT — P5 anchor corrected), D2 (EXECUTION — a barred `wc -l` figure voided and re-derived), D3 (ANALYSIS observation — `CONTAINERROOTKINDS` unconsumed), D4 (class-B rows owed to the boot).

Remaining work: republish `js/`; load the page; read the console to the press stages; then AC12-AC14 (each of the 12 pane blocks resolves `<id>-pane`, each pane's settle is non-null and converged on `stack`, no `measure target absent`). All four are the operator's acts by standing instruction — no git, no sync, no browser automation from this side.

Cycle completion test: files 1-3 applied with their own gates green — met. Files complete — not met, and cannot be met here: the deciding gate is the boot.
