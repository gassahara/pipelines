# PLAN: message-contract (BLUEPRINT-EXECUTION-CYCLE)

Frozen semantic authority: ANALYSIS_message-contract-r4.md (P1-P12), FORMAL/PROOF/REASONED r3 CLEAN (72/72).
No semantic choice is made here; every subtask cites its proposal and its source range.

## Roster and order (manifest load order, bootloader.js)

| task | file | lines (baseline) | proposals |
|---|---|---|---|
| T1 | js/messagetypes.js | 233 | P7, P8 |
| T2 | js/actors/mailactor.js | 751 | P1, P2, P4, P5, P6, P9, P10, P11 (throw site + CONTEXT envelope alias) |
| T3 | js/actors/renderactorprimitives.js | 206 | P3 (DOMQUERYMESSAGEFIELDS), P12 (DOMQUERYBLOCKPROPERTIES) |
| T4 | js/factory/pipelineorchestration.js | 561 | P11 (exchange / sendandawait context forwarding) |
| T5 | js/factory/blockcompilersblocks.js | 648 | P3 (compile check, table-driven outbound), P12 (block property check), P11 (context arg on send) |
| T6 | js/messageregistry.js | 246 | P5 (superseded comment only) |
| T7 | js/bootloader.js | 595 | P4 (provides names), P8 (messagetypes provides names) |

## Subtasks

T1.1 (P7) js/messagetypes.js: add MESSAGEENVELOPEKEYS (P8 constant), copiespec helper, nested
`objecttype(MEMBERS)` / `arraytype(ITEMSPEC)`, carry members/closed/items through optionaltype/replyonlytype/
defaultedtype, recursive `kindmatches(VALUE, KIND, SPEC)`. Ranges: :25-78.
T1.2 (P7) `messagetype` IFACE carries members/closed/items; `structure()` gains recursive `members`
descriptors (name,kind,required,optional,replyonly,default,members,items); `validate` uses recursive
kindmatches. Ranges: :97-151.
T1.3 (P8) `MAILPARSEFAIL`, `MAILPARSEMEMBERMAP`, `MAILPARSE(TYPEVALUE, SOURCE)` appended after
`messagetype` (:184). Never throws; reasons NOT_AN_OBJECT / MISSING / KIND / REPLY_ONLY / UNDECLARED /
UNKNOWN_TYPE; envelope keys skipped; new output objects; closed nested member maps.

T2.1 (P5/P11) `MAILACTORENVELOPEKEYS` aliases `MESSAGEENVELOPEKEYS`; add `MAILACTORRESOLVETYPE`.
T2.2 (P1) `MAILACTORVALIDATE` returns structured result (12 keys, reason enum) via `MAILPARSE` extension
(nested-aware detail: the validator delegates to parse and keeps legacy `error` string).
T2.3 (P2/P4) `MAILACTORBUILD`, `MAILACTORINTERFACE`.
T2.4 (P9) `INVOKEHANDLER` parses before handler; `parsefailed` result.
T2.5 (P10/P11) `SENDINSTRUCTION` parse-at-send, origin suffix, diagnostic; `MAILCONSUMEONE` parse result log.

T3.1 (P3) `DOMQUERYMESSAGEFIELDS` (40 switch commands). T3.2 (P12) `DOMQUERYBLOCKPROPERTIES`
(derived: id unless idexempt, plus lowercase mapped members read as block props).

T4.1 (P11) `sendandawait(..., context)` / `exchange(..., context)` forward context to SENDINSTRUCTION 7th arg.

T5.1 (P3/P12) compile-time checks in `compilers[blocktypes.domquery]` + table-driven `outbound`;
T5.2 (P11) `sendandawait` call passes `{BLOCKID:id, CMD:cmd, ORIGIN:'domquery'}`.

T6.1 (P5) one comment line above `MESSAGEREGISTRY.validate` (no body change).

T7.1 (P4/P8) provides rows: messagetypes.js gains `MAILPARSE`, `MESSAGEENVELOPEKEYS`; mailactor.js gains
`MAILACTORVALIDATE`, `MAILACTORINTERFACES`, `MAILACTORENVELOPEKEYS`, `MAILACTORBUILD`, `MAILACTORINTERFACE`.

## Invariants (all files)

INV1 flat globals only; no `require`/`import`; ES5 function/var style.
INV2 no regex literals or RegExp constructors anywhere.
INV3 top-level declaration inventory delta = predicted additions only, nothing removed.
INV4 every consumed global traced to a provider that loads earlier in `bootloader.js` manifest order.
INV5 spans of sibling proposals disjoint within a file; existing handler registrations untouched.

## Gates per file (order)

G1 correctness: baseline anchors checked by `awk` slice + `cmp` byte-for-byte against the read span; only then
staged file built; no write to source before all gates pass on staged.
G2 syntax: `node --check <staged>` exit 0.
G3 dataflow: terminated declaration inventory (awk pattern on top-level `var`/`function` names with delimiter)
before vs after; diff equals predicted additions.
G4 contract: census of provided names (`function MAILPARSE`, `var MESSAGEENVELOPEKEYS`, …) after == predicted;
consumer names (`GETMESSAGETYPE`, `MESSAGEENVELOPEKEYS`, `mailactor` calls) present; bootloader provides row
delta recorded as predicted (T7).
G5 suite: no project verifier script is named in the read set; recorded "not yet verified: no suite script
identified" — not claimed as pass.

## Deviations / source conditions

None predicted. If an anchor does not match the read span, record UNREACHABLE and re-derive before any write.
