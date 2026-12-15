# INSTRUCTIONS: INST_message-contract_01 (T1, js/messagetypes.js)

Proposal coverage: T1.1/T1.2 (P7), T1.3 (P8). Baseline: 233 lines / 8311 bytes.

| op | span | expected (baseline) | replacement |
|---|---|---|---|
| I1.1 | entire file :1-233 | complete baseline string (233 lines) | complete new file: MESSAGEENVELOPEKEYS (:4-12), copiespec (:37-47), recursive kindmatches (:49-89), objecttype(MEMBERS)/arraytype(ITEMSPEC) (:94-123), optionaltype/replyonlytype/defaultedtype carry nested spec (:125-160), memberdescriptor (:161-177), messagetype IFACE nested fields + structure().members + validate (:178-268), MAILPARSEFAIL/MAILPARSEMEMBERMAP/MAILPARSE (:380-510) |
| I1.2 | provides row in js/bootloader.js (manifest row 25-30) | not changed in this instruction | T7.1 (bootloader) adds MAILPARSE, MESSAGEENVELOPEKEYS |

Invariants: INV1-INV5. Predicted declaration delta:
added: MESSAGEENVELOPEKEYS, messagetypevalidproperty, copiespec, memberdescriptor, MAILPARSEFAIL,
MAILPARSEMEMBERMAP, MAILPARSE
removed: none
changed: objecttype, arraytype, optionaltype, replyonlytype, defaultedtype, kindmatches, messagetype (bodies)
Contract census: provides after ⊇ {MESSAGEENVELOPEKEYS, messagetype, stringtype, numbertype, booleantype,
objecttype, arraytype, functiontype, anytype, optionaltype, replyonlytype, defaultedtype, REGISTERMESSAGETYPE,
UNREGISTERMESSAGETYPE, MESSAGETYPEEXISTS, GETMESSAGETYPE, GETTYPESTRUCTURE, MAILPARSE}; consumed globals
`copykeys` (external, provided in actorcore.js, loaded later; existing baseline consumption retained).

Execution script: INST_message-contract_01.sh (gates 1-4 then single cp).
