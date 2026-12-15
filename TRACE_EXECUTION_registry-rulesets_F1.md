# TRACE: EXECUTION registry-rulesets — F1 (RR3 single DOMQUERY command table)

Files: js/actors/renderactorprimitives.js (292 → 224 lines), js/factory/blockcompilersblocks.js (659 lines).

Applied: DOMQUERYCOMMANDS (40 frozen records {CMD, KIND, MSGTYPE, MEMBERS, BLOCKPROPS, IDEXEMPT, REQUIREDPROPS});
DOMQUERYMESSAGEFIELDS/DOMQUERYBLOCKPROPERTIES derived from records; DOMQUERYCOMMANDREGISTRY derived view;
VALIDATEDOMQUERYCOMMAND reads records; DOMQUERYMSGTYPEFOR reads record (undeclared → null); compile check raises
domquery-command-unknown for an undeclared command when one is given.

Gates: G1 node --check PASS; G2 tables parity against the prior 40 rows PASS (script rr3_build.js); G3 validator
parity PASS (canonical now refused: documented change); G4 derived tables equal records (40) PASS; G5 validator
reads record (id rules, setter requirements, id-exempt) PASS; no switch residue.

DATAFLOW AUDIT: writers of DOMQUERYCOMMANDS: renderactorprimitives.js only. Readers: renderactorprimitives.js
(validator), blockcompilersblocks.js (DOMQUERYMSGTYPEFOR at compile-time check and send); DOMQUERYMESSAGEFIELDS/
DOMQUERYBLOCKPROPERTIES readers: blockcompilersblocks.js:271,282,370 only (search_files over js/). Registry
exported name set preserved (bootloader.js:156 provides VALIDATEDOMQUERYCOMMAND, DOMQUERYCOMMANDREGISTRY);
typesystem.js:343-350 consumes VALIDATEDOMQUERYCOMMAND {valid, errors} — shape preserved.

CONTRACT VERIFICATION: 40 records; derived tables equal rows; canonical absent; unknown command refused at
compile with KIND domquery-command-unknown.
