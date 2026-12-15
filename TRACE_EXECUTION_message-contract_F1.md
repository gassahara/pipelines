# TRACE_EXECUTION: message-contract — F1 (T1, js/messagetypes.js)

Instruction: INST_message-contract_01 (I1.1). Script: INST_message-contract_01.sh. Exit code: 0.
Proposals: T1.1/T1.2 (P7), T1.3 (P8).

## Gate transcript (verbatim)

    == G1 correctness: baseline anchors (byte-for-byte) ==
    G1 PASS anchors 1,42,79,233 match; baseline 233 lines
    baseline sha256: b2d692a398de1b436b03071573afe8dd697c66eb656a26d47a7babcd07f80cd7
    == G2 syntax: node --check on staged ==
    G2 PASS node --check exit 0
    == G3 dataflow: terminated top-level declaration inventory ==
    removed: []
    added:   [copiespec MAILPARSE MAILPARSEFAIL MAILPARSEMEMBERMAP memberdescriptor MESSAGEENVELOPEKEYS]
    G3 PASS declaration delta equals predicted additions, none removed
    == G4 contract: provides census (terminated tokens) ==
    G4 PASS provides present: 22 names
    G4 note: consumed global copykeys still referenced by REGISTERMESSAGETYPE (baseline consumption, unchanged)
    G4 note: provides row bootloader.js:25-30 not yet extended -> predicted delta T7.1
    == write (single cp) ==
    G1-G4 PASS; sha b2d692a398de1b436b03071573afe8dd697c66eb656a26d47a7babcd07f80cd7 -> dc18046c4723b33bc8041750b48e9583eecca1a6c88b0877ac8dd8f285873849; lines 233 -> 452

## File state

js/messagetypes.js: lines 233 → 452; sha256 dc18046c4723b33bc8041750b48e9583eecca1a6c88b0877ac8dd8f285873849.
Complete resulting file exists on disk at js/messagetypes.js (452 lines) — file cycle CLOSED for F1.

## Operations applied (I1.1, whole-file deterministic transformation)

- MESSAGEENVELOPEKEYS (`TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT`) frozen constant added (P8).
- `copiespec(SPEC)` carries `members/closed/items` through wrappers; added.
- `kindmatches(VALUE, KIND, SPEC)` recursive for `object` members (closed map scan) and `array` items.
- `objecttype(MEMBERS)` optional member map (closed true, members); no-arg call returns `members:null, closed:false`.
- `arraytype(ITEMSPEC)` optional item spec; no-arg call `items:null`.
- `optionaltype`/`replyonlytype`/`defaultedtype` rewritten onto `copiespec` (nested specs preserved).
- `memberdescriptor(NAMEKEY, S)` recursive descriptor; `messagetype` IFACE carries members/closed/items;
  `structure()` keeps `{name, required, optional, replyonly}` name arrays and adds `members` map.
- `validate` uses recursive kindmatches; legacy error strings kept at top level.
- `MAILPARSEFAIL(REASON, PATH, EXPECTED, RECEIVED)`, `MAILPARSEMEMBERMAP(SPECMAP, SOURCE, PREFIX, CLOSED)`,
  `MAILPARSE(TYPEVALUE, SOURCE)`; reasons NOT_AN_OBJECT / MISSING / KIND / REPLY_ONLY / UNDECLARED /
  UNKNOWN_TYPE; envelope keys excluded at top level; new output objects; never throws.

## Gate 5 (suite)

Not run: no project verifier script identified in the read set; recorded "not yet verified" (not claimed pass).

## Ledger row

| # | task | subtask | instruction | script | file | sha before → after | lines | exit |
|---|---|---|---|---|---|---|---|---|
| F1 | T1 | T1.1-T1.3 | INST_message-contract_01 | INST_message-contract_01.sh | js/messagetypes.js | b2d692a3… → dc18046c… | 233 → 452 | 0 |
