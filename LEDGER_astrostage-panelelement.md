# LEDGER — astrostage-panelelement

Appended by the iteration that ran. Numbers come from the gates, never from recollection.

| # | PROPOSAL | TASK | SUBTASK | INSTRUCTION | SCRIPT | file | sha before → after | lines | exit |
|---|---|---|---|---|---|---|---|---|---|
| 0 | P1,P2 | T1,T2 | — | — | baselines | `js/factory/pipelinecompilers.js` | `0bf1787f` → `0bf1787f` | 421 → 421 | 0 |
| 0 | P1,P2 | T2 | — | — | baselines | `docs/PIPELINE-AUTHORING.md` | `cf832269` → `cf832269` | 175 → 175 | 0 |
| 1 | P1 | T1 | T1.1 | I-1.1 (executor agent + parent re-verification) | patch, one substitution | `js/factory/pipelinecompilers.js` | `0bf1787f` → `8151aafc` | 421 → 441 | 0 |
| 2 | P2 | T2 | T2.1 | I-2.1 (executor agent + parent re-verification) | patch, one insertion | `docs/PIPELINE-AUTHORING.md` | `cf832269` → `c47505fa` | 175 → 185 | 0 |
| 3 | P2 | T2 | T2.1 | B5 symbol resolution | grep `output-carrier-not-object` | `docs/PIPELINE-AUTHORING.md:133` · `js/factory/pipelinecompilers.js:396` | — | — | 0 |

Baseline numbers recorded at cycle open: declarations 27; census `mapoutputs(=1 wrapblockresult(=0
createpersistentelementwrapper(=1`; no-regex hits `0`; no in-tree verifier (`ls *.py package.json verify*` → none).
