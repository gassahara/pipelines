# TRACE: EXECUTION registry-rulesets — F6 (documentation update, R8)

Files updated: docs/DEV-DOMAINS.md (domqueryconstants Contract; messagetypes Surface/Workings/Contract parser
text; legibilityprofile row type + parser; motionvocabulary MOTIONTYPES/PARSEMOTIONVALUE),
docs/DEV-COMMUNICATION.md (§1 steps 3,5; §3 types/parser/validators/declaration; §4 envelope key table),
docs/COMPILER-PIPELINE.md (§3 typed registration; §7 step 1; §8(c) DOMQUERY single table + compile refusals),
docs/DEV-BOOTSTRAP.md ("The five gates and one report": checkregistration resolver, checkmanifesttypes,
manifestdrift), docs/DEV-ACTORS-RENDER.md (renderactorprimitives Surface + "DOMQUERY command declarations"
subsection with corrected member rows), docs/DECISIONS.md (entry 19: declarations are the documentation; parser
is the declaration's enforcement; header 19 choices).

Gates: G1 DEV-DOMAINS tokens PASS; G2 DEV-COMMUNICATION PASS; G3 COMPILER-PIPELINE PASS; G4 DEV-BOOTSTRAP PASS;
G5 DEV-ACTORS-RENDER PASS; G6 DECISIONS PASS.

CONTRACT VERIFICATION: text matches materialized source (MAILPARSE(TYPEVALUE, SOURCE), {ok,value,error} shape,
parse-failure record; MAILACTORRESOLVETYPE string-only; MAILACTORBUILD value-or-string; DOMQUERYCOMMANDS record
fields {CMD,KIND,MSGTYPE,MEMBERS,BLOCKPROPS,IDEXEMPT,REQUIREDPROPS}; 55 legibility rows; MOTIONNUMBER compat).
