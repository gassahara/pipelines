# ANALYSIS: consolidated-proposals-r1 (consolidation + verification pass)

Pass statement. Scope `consolidated-proposals`, iteration 1 of ANALYSIS-REASONER-CYCLE (ANALYSIS → FORMALIZATION
→ PROOF-GENERATION → REASONER). Governs over all prior ANALYSIS artefacts: `ANALYSIS_message-contract` r1-r5
(MC family) and `ANALYSIS_registry-rulesets` r1-r3 (RR family). Eliminated this iteration (exact-path rm, terminal):
`FORMAL_message-contract-r5.md`, `PROOF_message-contract-r5.md`, `REASONED_message-contract-r5.md` (REMOVED);
r2/r4 variants ABSENT. No source write.

Verification reads this iteration (materialized tree, to verify the MC family against source):
`js/messagetypes.js:230-452` (whole tail: TYPEFN.structure/validate/produce/project, REGISTER/UNREGISTER,
MAILPARSEFAIL, MAILPARSEMEMBERMAP, MAILPARSE) and `js/actors/mailactor.js:24-223` (MAILACTORENVELOPEKEYS alias,
MAILACTORINTERFACES, MAILACTORRESOLVETYPE, MAILACTORINTERFACE, MAILACTORVALIDATE, MAILACTORBUILD,
REGISTERACTORMESSAGE, RESOLVEHANDLER, EXTRACTPAYLOAD, INVOKEHANDLER). Carried read set: r3 docs reads, r2/r5
source reads.

## 1 CONSOLIDATED REGISTER (18 proposals, two identifier families)

Namespace: MC = message-contract proposals; RR = registry-rulesets proposals. Bare P-numbers collide
(MC P1 vs RR P1) and are retired in this consolidation.

| id | title | status | source artefact |
|---|---|---|---|
| MC1 | structured validation/parse result | materialized F2 | message-contract-r5 P1 |
| MC2 | sender payload built through declared type | materialized F2 | r5 P2 |
| MC3 | per-command DOMQUERY member contract, compile-time checked | materialized F3/F5 | r5 P3 |
| MC4 | receiver interface exported | materialized F2/F7 | r5 P4 |
| MC5 | one type authority | materialized F2/F6 | r5 P5 |
| MC6 | undeclared-member policy | materialized F2 | r5 P6 |
| MC7 | content types (object/array member specs, recursion) | materialized F1 | r5 P7 |
| MC8 | parser per message type | materialized F1 | r5 P8 |
| MC9 | receiver consumes parsed value | materialized F2 | r5 P9 |
| MC10 | send validates by parsing | materialized F2 | r5 P10 |
| MC11 | message origin in diagnostic | materialized F2/F4/F5 | r5 P11 |
| MC12 | block-level DOMQUERY property contract | materialized F3/F5 | r5 P12 |
| MC13 | correct DOMQUERY tables from read receiver declarations | specified, NOT materialized | r5 P13 |
| RR1 | registry entries carry declarations; manifest checked against registry (report-first) | specified | registry-rulesets r1 P1 + r2 |
| RR2 | typed block-compiler extension registration (census-gated) | specified | r1 P2 + r2 |
| RR3 | one DOMQUERY command table (names preserved) | specified | r1 P3 + r2 |
| RR4 | legibility row type + profile parser (field names preserved; wrapper kept) | specified | r1 P4 + r2/r3 |
| RR5 | motion value parser (MOTIONNUMBER shape preserved) | specified | r1 P5 + r2 |

## 2 VERIFICATION FINDINGS (V1-V6) AND RESOLUTIONS

Measured against source, against each other, and against the documentation set.

V1 (identifier collision). MC P1-P5 and RR P1-P5 share bare ids across two artefacts. RESOLUTION: namespaces
MC/RR as in §1; all obligations use namespaced ids.

V2 (MAILPARSE documentation wrong against materialized source). `ANALYSIS_registry-rulesets-r3.md` part (a)
documented `MAILPARSE(MESSAGE, TYPEVALUE)` returning the 12-key validate result and `MAILPARSEFAIL(RESULT)` as a
formatter. Measured source: `MAILPARSE(TYPEVALUE, SOURCE)` (`messagetypes.js:444-452`); `MAILPARSEFAIL(REASON,
PATH, EXPECTED, RECEIVED)` builds `{ok:false, value:null, error:{reason, path, expected, received}}`
(`:363-369`). RESOLUTION: the doc text is corrected (part (a) v2) to the measured signature and shapes; the
proposal MC8 text (r5 P8) is the governing statement and already matches source.

V3 (MAILPARSEMEMBERMAP misdescribed). r3 doc called `MAILPARSEMEMBERMAP(TYPEVALUE)` a per-key descriptor map.
Measured source: `MAILPARSEMEMBERMAP(SPECMAP, SOURCE, PREFIX, CLOSED)` is the recursive member-map parser
(`:371-442`). RESOLUTION: doc text corrected; descriptor function is `memberdescriptor(NAME, SPEC)` only.

V4 (resolver signature misdescribed). r3 doc and r2 P1 clause said `MAILACTORRESOLVETYPE` accepts a type value
and returns it. Measured source: `MAILACTORRESOLVETYPE(ACTORNAME, TYPE)` returns `null` unless `TYPE` is a
non-empty string (`mailactor.js:38-44`); the type-value-or-string duality belongs to `MAILACTORBUILD`
(`:124-135`). RESOLUTION: RR1 uses the measured resolver (string name); the value duality is stated for
`MAILACTORBUILD` (MC2).

V5 (cross-artefact literal drift). RR1 drift KIND literals: r1 `missing-from-manifest|missing-from-registry`
vs r2/r3 `manifest-only|registry-only`. RR3 record fields: r1 `{CMD,KIND,MSGTYPE,MEMBERS,BLOCKPROPS,IDEXEMPT,
REQUIREDPROPS}` vs r3 doc `{MSGTYPE,FIELDS,EXEMPT,REQUIRED}`. RR2 compiler parameter names: r1 `(block, id,
blockio, inherited)` vs r3 doc `(merged, id, sig, inheritedproperties)` — same four positions, two names.
RR4 parse result: r1 `{ok, profile, errors}` vs r3 `{valid, errors, rows}`. RESOLUTION (exact literals, adopted
in FORMAL r2): RR1 KIND ∈ {`manifest-only`, `registry-only`} (manifest-only = listed in manifest and not
registered; registry-only = registered and not listed in the manifest); RR3 record fields = r1's
`{CMD, KIND, MSGTYPE, MEMBERS, BLOCKPROPS, IDEXEMPT, REQUIREDPROPS}`; RR2 compiler signature =
`(BLOCK, ID, BLOCKIO, INHERITED) → function(ENV)` (four parameters; `block`/`merged` name the same argument);
RR4 parse result = the P8 parse-result shape `{ok, value, error:{reason, path, expected, received}}` (first
failure), with `legibilityisrow` keeping `{valid, errors}` as wrapper.

V6 (row count, ordering, fallback). Row count 56 in r1 C5/P4 vs 55 in the docset (`L01`-`L04`, `L06`-`L56`,
`docs/DEV-DOMAINS.md:311-312`); resolution: 55 everywhere. `DOMQUERYMSGTYPEFOR(CMD, NAMES)` fallback "returns
NAMES failback" (r3 doc) conflicts with "unknown command refused"; resolution: declared command → its
`MSGTYPE`; undeclared command → `null`, and the compile check refuses with `domquery-command-unknown`. MC13 and
RR3 both rewrite the two DOMQUERY tables; resolution: MC13 precedes RR3, and RR3's initial command records
carry MC13's corrected member sets (four optimize* include THEMESTYLES, verifycontrast = ID/MINRATIO, three
verify/checkfocus rows omit OPTIONS, verifyharmony unchanged, palettegenerate unchanged, `property` owed).

## 3 DEPENDENCIES AND CYCLE ORDER (materialization order)

1. MC13 (single file `js/actors/renderactorprimitives.js` rows) — prerequisite of RR3's initial data.
2. RR3 (`renderactorprimitives.js`, `blockcompilersblocks.js`) — MC13 absorbed into one table.
3. RR4 (`legibilityprofile.js`, `renderactorlegibility.js`), RR5 (`motionvocabulary.js`; `motionlanguage.js`
   after owed read), RR2 (`blockcompiler.js`, report mode first), RR1 (`bootloader.js`, `mailactor.js`, report
   mode first).
MC1-MC12 are materialized (F1-F7); their obligations are verification against source, not new edits.

## 4 OWED READS (not asserted; named preconditions)

`js/factory/motionlanguage.js`, `js/factory/blockcompilers*.js` (signature census), `js/typesystem.js`,
`js/actors/hypervisoractor.js` (manifest entries), the `PROPERTY` message type declaration. Owed reads gate the
strict modes and the `property` row; they are not part of the obligation set (see PROOF).

## 5 DOCUMENTATION UPDATE (R8) FOR CONSOLIDATED SET

- MC1-MC12: `ANALYSIS_registry-rulesets-r3.md` part (a) with corrections V2-V4 (MAILPARSE signature/result,
  MAILPARSEMEMBERMAP role, resolver duality on MAILACTORBUILD); plus V5 literal alignments.
- MC13 documentation text (adds to `docs/DEV-ACTORS-RENDER.md` "DOMQUERY command declarations" subsection):
  "The corrected member rows are: optimizecontrast, optimizeharmony, optimizetextvisibility,
  optimizebuttonvisibility → `['ID','THEMESTYLES','OPTIONS']` block props `['id','themestyles','options']`;
  verifycontrast → `['ID','MINRATIO']` / `['id','minratio']`; verifytextvisibility → `['ID']` / `['id']`;
  verifybuttonvisibility → `['ID']` / `['id']`; checkfocusvisibility → `['ID']` / `['id']`; verifyharmony
  `['ID','OPTIONS']` / `['id','options']`; palettegenerate `['ID','RULESET','OVERRIDES']` /
  `['id','ruleset','overrides']`. The `property` row remains owed until its declaration is read."
- RR1-RR5: r3 part (b) as corrected by V4-V6.

## 6 VERDICT OF ITERATION 1

Consolidation complete; 18 proposals with unique ids; six findings. V2-V4 are documentation defects (r3 text
against source), V5/V6 are cross-artefact literal conflicts; none changes an MC proposal's governing text.
Formalization and proof of this iteration evaluate the governing texts as they stand before the V5/V6
resolutions are written into FORMAL: the proof records them as VIOLATIONS and iteration 2 closes them.
