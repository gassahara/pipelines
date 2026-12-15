# INSTRUCTIONS: INST_message-contract_08 (T8, P13, js/actors/renderactorprimitives.js)

Proposal: P13 (repair of DOMQUERY table rows from read receiver declarations). Baseline: 292 lines, sha 4f2ae2d8… .
Operation I8.1: exact-line replacement of 16 table row literals (8 rows x 2 tables), no regex, no line renumbering.

| op | span | expected (baseline, exact line) | replacement |
|---|---|---|---|
| I8.1a | DOMQUERYMESSAGEFIELDS optimize* (4 rows, :79-82) | `  optimizecontrast: Object.freeze(['ID', 'OPTIONS']),` etc | `  optimizecontrast: Object.freeze(['ID', 'THEMESTYLES', 'OPTIONS']),` etc |
| I8.1b | DOMQUERYMESSAGEFIELDS verifycontrast (:83) | `  verifycontrast: Object.freeze(['ID', 'OPTIONS']),` | `  verifycontrast: Object.freeze(['ID', 'MINRATIO']),` |
| I8.1c | verifytextvisibility (:84), verifybuttonvisibility (:85), checkfocusvisibility (:87) | `  <cmd>: Object.freeze(['ID', 'OPTIONS']),` | `  <cmd>: Object.freeze(['ID']),` |
| I8.1d | DOMQUERYBLOCKPROPERTIES optimize* (:122-125) | `  optimizecontrast: Object.freeze(['id', 'options']),` etc | `  optimizecontrast: Object.freeze(['id', 'themestyles', 'options']),` etc |
| I8.1e | DOMQUERYBLOCKPROPERTIES verifycontrast (:126) | `  verifycontrast: Object.freeze(['id', 'options']),` | `  verifycontrast: Object.freeze(['id', 'minratio']),` |
| I8.1f | verifytextvisibility (:127), verifybuttonvisibility (:128), checkfocusvisibility (:130) | `  <cmd>: Object.freeze(['id', 'options']),` | `  <cmd>: Object.freeze(['id']),` |

Unchanged rows (by proposal scope): verifyharmony (['ID','OPTIONS']/['id','options']), palettegenerate
(['ID','RULESET','OVERRIDES']/['id','ruleset','overrides']), property row (owed read), all other 29 rows.

Invariants: INV1-INV5. Predicted declaration delta: none. Contract census: new block props
`themtstyles`→`themestyles` exact literals; `minratio` accepted for verifycontrast only; `options` no longer
accepted for verifycontrast/verifytextvisibility/verifybuttonvisibility/checkfocusvisibility.
Execution script: INST_message-contract_08.sh (G1 anchors+16 old literals, G2 node --check, G3 decl inventory
identical, G4 16 new literals exact-once + 16 old absent + 80 frozen rows, single cp).
