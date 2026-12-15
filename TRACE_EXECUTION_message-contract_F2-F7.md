# TRACE_EXECUTION: message-contract — F2..F7

Exit 0 for all six scripts. Gates G1-G4 PASS per file. Gate 5 (suite): no project verifier script identified in
the read set — recorded "not yet verified", not claimed pass. Cross-file static check after roster: `node --check`
green on all seven files (exit 0).

| # | task | subtask | instruction | script | file | sha before → after | lines | exit |
|---|---|---|---|---|---|---|---|---|
| F2 | T2 | T2.1-T2.5 | INST_message-contract_02 | INST_message-contract_02.sh | js/actors/mailactor.js | 1235c44c… → 90120548… | 751 → 834 | 0 |
| F3 | T3 | T3.1-T3.2 | INST_message-contract_03 | INST_message-contract_03.sh | js/actors/renderactorprimitives.js | e86b94d3… → 4f2ae2d8… | 206 → 292 | 0 |
| F4 | T4 | T4.1 | INST_message-contract_04 | INST_message-contract_04.sh | js/factory/pipelineorchestration.js | 7ca36096… → 567798df… | 561 → 562 | 0 |
| F5 | T5 | T5.1-T5.2 | INST_message-contract_05 | INST_message-contract_05.sh | js/factory/blockcompilersblocks.js | d89f0d37… → 093d578b… | 648 → 692 | 0 |
| F6 | T6 | T6.1 | INST_message-contract_06 | INST_message-contract_06.sh | js/messageregistry.js | 864a70a8… → 4ba15650… | 246 → 247 | 0 |
| F7 | T7 | T7.1 | INST_message-contract_07 | INST_message-contract_07.sh | js/bootloader.js | 2355c9ad… → ad103cda… | 595 → 597 | 0 |

## Gate notes

- F2 G1 anchors 26,50,140,529,609,749; G2 node --check exit 0; G3 removed [] added
  [MAILACTORBUILD MAILACTORINTERFACE MAILACTORRESOLVETYPE]; G4 provides 15 names, MAILPARSE consumes 3,
  MESSAGEENVELOPEKEYS consume 1 (alias line), MAILACTORVOCABULARY consumes 6, envelope alias single-source line
  present.
- F3 G1 anchors 1,48,206; G3 added [DOMQUERYBLOCKPROPERTIES DOMQUERYMESSAGEFIELDS]; G4 12 provider names,
  frozen table rows 80 (40 DOMQUERYMESSAGEFIELDS + 40 DOMQUERYBLOCKPROPERTIES).
- F4 G1 anchors 1,24,60; G3 declaration set identical; G4 exchange/sendandawait signatures present, CONTEXTARG
  occurrences 3 (declaration + two SENDINSTRUCTION positions).
- F5 G1 anchors 14,210,221,280,357,648; G3 added [DOMQUERYMSGTYPEFOR]; G4 tokens KIND domquery-block-property,
  KIND domquery-message-contract, ORIGIN domquery, helper refs 3 (definition + compile check + runtime),
  residual old switch inside DOMQUERY 0.
- F6 G1 anchors 163,190; G3 identical; G4 superseded comment 1, validate body hash identical before/after
  (13933226…).
- F7 G1 anchors 1, entries 25-30 and 116-121; G3 identical; G4 seven provides names each count 1.

## Complete resulting files (exist on disk; sha256 verified)

- js/messagetypes.js 452 lines dc18046c4723b33bc8041750b48e9583eecca1a6c88b0877ac8dd8f285873849
- js/actors/mailactor.js 834 lines 90120548bb7cc0fb5b313dc78f745b38c68ffac6484f6f0d82f8fc3f32b8e36d
- js/actors/renderactorprimitives.js 292 lines 4f2ae2d89156ec77114da8cedad3e82f66ce29cf63ac74d055e5c4fdc48cc599
- js/factory/pipelineorchestration.js 562 lines 567798dfd235efba35feb515067388f40a76a80e2655ab718b8fa0fdf45fa07e
- js/factory/blockcompilersblocks.js 692 lines 093d578b31dca5e4c2dafa3f1945bb018af91a28bae857e5de51e0751714d4e6
- js/messageregistry.js 247 lines 4ba1565049bdab41e07cb530e36b3df3ff8a7dc85d8f9b56145712374d487814
- js/bootloader.js 597 lines ad103cdaf4f9bfc15eb3eed54ef78cf7b28587d3b18596d2ea71deae591fc173

Total 3676 lines across the seven files.
