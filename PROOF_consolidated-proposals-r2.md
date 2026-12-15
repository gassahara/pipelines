# PROOF: consolidated-proposals-r2 (re-discharge of the 7 violations)

Carries `PROOF_consolidated-proposals-r1.md` for the 66 obligations that were PROVEN in iteration 1 (unchanged
proposal text, unchanged evidence). This file re-discharges the 7 obligations that were VIOLATION, against
`FORMAL_consolidated-proposals-r2.md` and ANALYSIS r2 §1-§2.

| obligation | verdict | discharge |
|---|---|---|
| RR1.FORM | PROVEN | D-MANIFEST' fixes KIND ∈ {manifest-only, registry-only} with definitions; checkregistration uses the measured string resolver (mailactor.js:38-44); report-mode rows in manifestdrift; failure shape {src, missingtypes} kept. Literal appears once in the consolidated text (ANALYSIS r2 §1 R-1; FORMAL D-MANIFEST'). |
| RR2.FORM | PROVEN | D-EXT' fixes the three signatures; compiler arity 4 (BLOCK, ID, BLOCKIO, INHERITED) → function(ENV); analyzer arity 1 → {valid, errors}; result {valid, errors}; report mode. Single spelling across ANALYSIS r2 §1 R-2, FORMAL D-EXT', r3 P2 doc (aligned). |
| RR3.SPEC | PROVEN | D-DQ' fixes record fields {CMD, KIND, MSGTYPE, MEMBERS, BLOCKPROPS, IDEXEMPT, REQUIREDPROPS}; undeclared command → null and `domquery-command-unknown` (no fallback); canonical ∉ dom; MC13 declared prerequisite (ANALYSIS r2 §1 R-3/R-6, §1 order in r1 §3); exports preserved. |
| RR3.FORM | PROVEN | field names match r1's record literal everywhere; r3 doc text corrected to those fields; table equality check over 40 keys (INV3/INV4). |
| RR4.SPEC | PROVEN | count 55 (L01-L04, L06-L56; docs/DEV-DOMAINS.md:311-312); row fields 15; enums fixed; wrapper legibilityisrow {valid, errors}. |
| RR4.FORM | PROVEN | PARSELEGIBILITYPROFILE shape unified to the PR convention {ok, value, error{reason,path,expected,received}} (first failure), consistent with MC8 D-PARSE; doc text (r3 P4 section) re-pointed to PR shape with path rows[i].METRIC. |
| DOC-MC | PROVEN | corrected text written in ANALYSIS r2 §2 and FORMAL DOC against measured source: MAILPARSE(TYPEVALUE, SOURCE) → {ok,value,error} (messagetypes.js:444-452); MAILPARSEFAIL(REASON,PATH,EXPECTED,RECEIVED) constructor (:363-369); MAILPARSEMEMBERMAP(SPECMAP,SOURCE,PREFIX,CLOSED) parser (:371-442); memberdescriptor descriptor; MAILACTORRESOLVETYPE string-only (mailactor.js:38-44); MAILACTORBUILD value-or-string (:124-157). Each statement cites the line that supports it; no statement contradicts source. |

TALLY (iteration 2): 73 obligations — 66 carried PROVEN + 7 re-discharged PROVEN = 73 PROVEN, 0 VIOLATION,
0 UNDECIDABLE. Owed reads remain non-obligations (preconditions of strict modes and the `property` row).
