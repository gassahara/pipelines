# CYCLE: registry-rulesets — BLUEPRINT (FEATURE: registry-rulesets)

Entered BLUEPRINT-EXECUTION-CYCLE on user directive. Governing proposals: consolidated-proposals r2
(MC13, RR1-RR5). Every feature carries three verifications: CORRECTNESS (syntax, anchors, parity behaviour),
DATAFLOW AUDIT (every writer/reader of the changed symbols), CONTRACT VERIFICATION (mechanical check from the
proposal's acceptance criteria).

## FEATURES

F0 — MC13 verification (row repair). Already present in js/actors/renderactorprimitives.js (rows corrected at
     :79-88 and :122-131: optimize* THEMESTYLES, verifycontrast MINRATIO, three ID-only rows). Gate: literal
     presence + parity with receiver declarations (no edit needed).

F1 — RR3 single DOMQUERY command table. Files: js/actors/renderactorprimitives.js (DOMQUERYCOMMANDS 40
     records; derived DOMQUERYMESSAGEFIELDS / DOMQUERYBLOCKPROPERTIES / DOMQUERYCOMMANDREGISTRY; validator reads
     records), js/factory/blockcompilersblocks.js (DOMQUERYMSGTYPEFOR reads record; unknown command refuses with
     domquery-command-unknown at compile time). Gates: 40 records; derived tables parity with the old 40 rows;
     registry view = old minus canonical; validator parity on probes; node --check; consumers audited
     (typesystem.js:343-350 expects {valid, errors}; blockcompilersblocks tables/type helper only; bootloader
     provides names preserved).

F2 — RR4 legibility row type + parser. Files: js/factory/legibilityprofile.js (LEGIBILITYROWTYPE enums,
     PARSELEGIBILITYPROFILE, legibilityisrow wrapper, parsed rows), js/actors/renderactorlegibility.js
     (dispatch on parsed metric; LEGIBILITYEXEMPT token branches; unknown metric error). Gates: 55 rows parse;
     unknown METRIC path rows[i].METRIC; row field names intact; node --check; consumer audit.

F3 — RR5 motion value parser. Files: js/factory/motionvocabulary.js (MOTIONTYPES, PARSEMOTIONVALUE, enum own-
     property lookup, MOTIONNUMBER over shared parser). Gates: PARSEMOTIONVALUE probes; MOTIONNUMBER shape
     parity ({VALUE,UNIT}|null); ANIMATIONLERP behaviour unchanged; no string === chain in ANIMATIONEASE;
     node --check; consumer audit.

F4 — RR2 typed block-compiler extension registration. File: js/factory/blockcompiler.js
     (BLOCKCOMPILEREXTENSIONKINDS, signature validator, {valid, errors}, report mode).
     Gates: invalid analyzer refused/diagnostic; valid triple registration parity; boot path unchanged;
     node --check; consumer audit of registerblockcompilerextension calls.

F5 — RR1 registry declarations + manifest check. Files: js/actors/mailactor.js (MAILACTORTYPEDECLARATION),
     js/bootloader.js (checkregistration via resolver; checkmanifesttypes; manifestdrift in boot report).
     Gates: drift rows manifest-only/registry-only; resolver-based check; report mode; node --check; consumer
     audit of gates.

F6 — Documentation update (R8) for MC13 + RR1-RR5 in docs/*.md (full replacement texts from consolidated r2
     and r3 with corrections).

## FILE CYCLE ORDER

F0 → F1 → F2 → F3 → F4 → F5 → F6. One INST script per feature under INST_registry-rulesets_NN.sh, one TRACE
under TRACE_EXECUTION_registry-rulesets_FN.md, ledger at LEDGER_registry-rulesets.md.
