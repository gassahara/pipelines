# LEDGER: registry-rulesets — BLUEPRINT-EXECUTION-CYCLE

| feature | proposal | files | inst | trace | status |
|---|---|---|---|---|---|
| F0 | MC13 row repair | js/actors/renderactorprimitives.js | (verified in F1) | TRACE_F1 | VERIFIED already present on disk (rows corrected) |
| F1 | RR3 single DOMQUERY table | js/actors/renderactorprimitives.js, js/factory/blockcompilersblocks.js | INST_registry-rulesets_01.sh | TRACE_EXECUTION_registry-rulesets_F1.md | APPLIED; gates G1-G5 PASS |
| F2 | RR4 legibility row type + parser | js/factory/legibilityprofile.js, js/actors/renderactorlegibility.js | INST_02.sh | TRACE_F2.md | APPLIED; gates G1-G5 PASS |
| F3 | RR5 motion value parser | js/factory/motionvocabulary.js | INST_03.sh | TRACE_F3.md | APPLIED; gates G1-G6 PASS |
| F4 | RR2 typed extension registration | js/factory/blockcompiler.js | INST_04.sh | TRACE_F4.md | APPLIED; gates G1-G3 PASS |
| F5 | RR1 registry declarations + drift check | js/actors/mailactor.js, js/bootloader.js | INST_05.sh | TRACE_F5.md | APPLIED; gates G1-G4 PASS |
| F6 | documentation update R8 | docs/*.md (6 files) | INST_06.sh | TRACE_F6.md | APPLIED; gates G1-G6 PASS |

Owed reads not closed (gated in report mode / row flagged owed): motionlanguage.js; blockcompilers*.js arity
census (report rows observed only via validator test); typesystem.js consumer audited read-only; hypervisoractor.js
drift rows reported not failed; `property` DOMQUERY row owed.

SHAS: renderactorprimitives.js de347ad2… (224), blockcompilersblocks.js c11c8f5f… (659), legibilityprofile.js
1517cacd… (323), renderactorlegibility.js 62cf7867… (865), motionvocabulary.js e6aea24d… (444), blockcompiler.js
75436eb7… (177), mailactor.js 0063fd6d… (844), bootloader.js 8596a3d6… (626). Final node --check over all eight:
PASS.

No git operations performed. No regex in source changes. Documentation updated in place (expanded sections, not a
changelog).
