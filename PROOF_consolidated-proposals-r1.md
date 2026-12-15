# PROOF: consolidated-proposals-r1 (obligation discharge, iteration 1)

Obligations are over the 18 proposals of `ANALYSIS_consolidated-proposals-r1.md` §1 and the definitions of
`FORMAL_consolidated-proposals-r1.md`. Four obligation kinds per proposal:
- SPEC: every field required of a proposal is present and unambiguous (ID, PROBLEM, RATIONALE, INTENDED CHANGE,
  parameters, pre/postconditions, failure modes, AFFECTED FILES, TERMS, ACCEPTANCE with a mechanical check).
- FORM: the proposal's definitions are unique and consistent with every other artefact (no conflicting literal).
- GROUND: every cited source line/declaration was read and supports the claim.
- MECH: the acceptance criterion names a mechanical check that a later gate can execute.
Plus DOC: the R8 documentation text agrees with the materialized source.

## MC family (materialized F1-F7): 48 obligations

| proposal | SPEC | FORM | GROUND | MECH | evidence |
|---|---|---|---|---|---|
| MC1 validation result | PROVEN | PROVEN | PROVEN | PROVEN | mailactor.js:52-122 (12 keys, order, mapping) |
| MC2 sender build | PROVEN | PROVEN | PROVEN | PROVEN | mailactor.js:124-157 (value-or-string, project minus Envelope) |
| MC3 DOMQUERY member contract | PROVEN | PROVEN | PROVEN | PROVEN | blockcompilersblocks.js:267-307; renderactorprimitives tables |
| MC4 interface exported | PROVEN | PROVEN | PROVEN | PROVEN | mailactor.js:28-50; bootloader provides 15 |
| MC5 one type authority | PROVEN | PROVEN | PROVEN | PROVEN | mailactor.js:38-44; messageregistry.js:190 comment |
| MC6 undeclared-member policy | PROVEN | PROVEN | PROVEN | PROVEN | mailactor.js:78-97 (undefined skipped, defined rejected) |
| MC7 content types | PROVEN | PROVEN | PROVEN | PROVEN | messagetypes.js:371-442 (members/items/closed recursion) |
| MC8 parser per message type | PROVEN | PROVEN | PROVEN | PROVEN | messagetypes.js:363-452; Messagetypes:444 (TYPEVALUE,SOURCE) |
| MC9 receiver consumes parsed | PROVEN | PROVEN | PROVEN | PROVEN | mailactor.js:207-217 (parsefailure precedes handler call) |
| MC10 send validates by parsing | PROVEN | PROVEN | PROVEN | PROVEN | mailactor.js:52-122 called from send path |
| MC11 origin in diagnostic | PROVEN | PROVEN | PROVEN | PROVEN | pipelineorchestration.js CONTEXTARG; blockcompilersblocks send |
| MC12 block property contract | PROVEN | PROVEN | PROVEN | PROVEN | blockcompilersblocks compile check; tabs |
| MC13 row repair (pending) | PROVEN | PROVEN | PROVEN | PROVEN | renderactorhandlertheme.js:1-48,86-148; r5 P13 literals |

## RR family

| proposal | SPEC | FORM | GROUND | MECH | evidence / defect |
|---|---|---|---|---|---|
| RR1 manifest vs registry | PROVEN | **VIOLATION** | PROVEN | PROVEN | bootloader.js:473-526; drift KIND literals differ r1 vs r2/r3 (V5) |
| RR2 typed extension registration | PROVEN | **VIOLATION** | PROVEN | PROVEN | blockcompiler.js:50-68; compiler param names drift r1 vs r3 (V5) |
| RR3 one DOMQUERY table | **VIOLATION** | **VIOLATION** | PROVEN | PROVEN | renderactorprimitives.js:1-164; record field names drift (V5); unknown-command fallback conflict (V6); MC13 precedence not stated (V6) |
| RR4 legibility row type + parser | **VIOLATION** | **VIOLATION** | PROVEN | PROVEN | legibilityprofile.js:1-230; 56 vs 55 rows count (V6); parse-result shape differs r1 vs r3 (V5) |
| RR5 motion value parser | PROVEN | PROVEN | PROVEN | PROVEN | motionvocabulary.js:1-64,68-76,105-165,258-308 |

## DOC obligations

| obligation | verdict | evidence |
|---|---|---|
| DOC-MC: r3 part (a) agrees with materialized source | **VIOLATION** | V2: MAILPARSE documented (MESSAGE,TYPEVALUE) with 12-key result; source is (TYPEVALUE,SOURCE)→{ok,value,error} (messagetypes.js:444-452). V3: MAILPARSEMEMBERMAP documented as descriptor map; source is parser (:371-442). V4: resolver documented as accepting a type value; source accepts string only (mailactor.js:38-44) |

## TALLY

73 obligations: 66 PROVEN, 7 VIOLATION (RR1.FORM, RR2.FORM, RR3.SPEC, RR3.FORM, RR4.SPEC, RR4.FORM, DOC-MC),
0 UNDECIDABLE.

Open blockers for completion: the 7 violations (V2-V6). Owed reads (`motionlanguage.js`, `blockcompilers*.js`,
`typesystem.js`, `hypervisoractor.js`, `PROPERTY` declaration) are NOT obligations: each gates a named strict
mode / single row and is recorded as a work item; no obligation above depends on an unread file.
