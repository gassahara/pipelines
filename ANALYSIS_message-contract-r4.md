# ANALYSIS: message-contract-r4 (ANALYSIS-REASONER-CYCLE, iteration 1, ANALYSIS stage)

Pass statement. Re-entered ANALYSIS inside `ANALYSIS-REASONER-CYCLE` (§36). Verifies against and governs over
`ANALYSIS_message-contract-r3.md`; proposal ids continue P1-P12, all restated whole below with iteration-1
repairs applied in place (P1, P3, P8, P11, P12). Read set unchanged (no new source read; pinned in r2/r3:
mailactor 751/19647, blockcompilersblocks 648/33226, pipelineorchestration 561/19587, renderactorprimitives
206/7620, renderactorhandlerqueries 278/10171, renderactorhandlersetters 237/7852, renderactorrelayout 617/29210,
renderactorhandlerlayout 654/28741, messagetypes 233/8311, bootloader 595/31597, executionactor 689/27214,
renderactor 282/9177, messageregistry 246/7437). No instrument scan. No source write.

Completeness audit (specification must state interface, typed, with mechanical checks):

| id | gap found | repair (in place) |
|---|---|---|
| GA1 | P3 keyed its table to `DOMQUERYCOMMANDREGISTRY.messages`, which includes `canonical` (own compiler `blocktypes.canonical`, `blockcompilersblocks.js:126-191`, not the DOMQUERY switch) and omits getters `getviewport/getscreen/matchmedia` that the switch sends (`:294-296`) | P3 keys = the 40 `switch (cmd)` cases (`:282-321`); `canonical` excluded; explicit rows for the 29 commands whose receiver type was read; 11 commands with unread type declarations derived by the P12 mapping rule and tagged BOUNDARY |
| GA2 | reason enum differed between P1 (`field-type`, `nested`) and P8 (`kind`, ...) | one enum, 7 values: `NOT_AN_OBJECT`, `MISSING_TYPE`, `UNKNOWN_TYPE`, `MISSING`, `KIND`, `REPLY_ONLY`, `UNDECLARED` (P1, P8) |
| GA3 | P11 named a 7th `context` parameter of `exchange` without stating positions or `sendandawait` forwarding | explicit signatures: `exchange(recipient, type, payload, timeout, responsetype, tag, context)`, `sendandawait(recipient, type, payload, timeout, responsetype, context)`; context forwarded to `SENDINSTRUCTION` 7th arg (`CONTEXT`) |
| GA4 | P12 had two tables with an unstated relation | single derivation: `DOMQUERYBLOCKPROPERTIES[c]` = (`c ∉ idexempt` ? `['id']` : `[]`) ∪ lowercase of `DOMQUERYMESSAGEFIELDS[c]` members that are read as block properties (`blockcompilersblocks.js:226-276`); member name = property name uppercased; no second table |
| GA5 | envelope constant would duplicate between mailactor and parser | one copy `MESSAGEENVELOPEKEYS` in `js/messagetypes.js`; `MAILACTORENVELOPEKEYS` in mailactor.js becomes an alias to it |
| GA6 | P9 parse-failure literal and P2 unresolved path under-specified | exact literals stated in P2/P9 |
| GA7 | `DOMQUERYMESSAGEFIELDS` rows for unread types could not be listed from the read set | 11 commands: table row = members of `GETMESSAGETYPE(msgtype).structure().required ∪ mapped()`, frozen by P3 compile check; recorded BOUNDARY, not asserted against unread declarations |

## REQUIREMENTS

R1 A message has a declared type name and a declared content type; the content type is the sender's obligation
   and the receiver's input. R2 Parsing consumes the flat message and yields a typed content value (nested
   members checked recursively, defaults applied) or a parse failure naming path/expected/received. R3 No
   coupling: an extra payload member cannot force a receiver declaration change. R4 Sender (and DOMQUERY
   compile) validates against the receiver's content type before dispatch. R5 Input contract discoverable
   pre-send (`MAILACTORINTERFACE`). R6 Handlers consume the parsed value. R7 Undeclared-member policy stated
   once. R8 Attribution: failure names origin (block id, command, type) and the responsible side has a declared
   contract (P11, P12). R9 No regex, no CSS class selectors, flat globals.

## CONSTRAINTS

C1 Flat globals, manifest order (`bootloader.js`). C2 Substrate: `stringtype/numbertype/booleantype/objecttype/
arraytype/functiontype/anytype`, `optionaltype`, `replyonlytype`, `defaultedtype`, `messagetype(NAME, SPEC)` →
`typename, iface, structure(), validate(), produce(), project()` (`messagetypes.js:42-184`); `GETMESSAGETYPE`
(`:7-12`). C3 `REGISTERACTORMESSAGE(ACTORNAME, TYPEVALUE, HANDLERFN)` → `{type, handler}` in
`MAILACTORVOCABULARY` (`mailactor.js:24,97-111`); `EXTRACTPAYLOAD` (`:124-135`). C4 Envelope keys `TYPE, SENDER,
TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT` (`mailactor.js:26-34`); payload spread `:546-556`; undefined
member skipped `:76`. C5 Closed-world check `:72-89`; kind check one level `messagetypes.js:35-40,131-151`.
C6 DOMQUERY compiler: props `blockcompilersblocks.js:224-276`, type switch `:280-323`, outbound `:325-355`, send
`:357`; registry `renderactorprimitives.js:1-46`; `VALIDATEDOMQUERYCOMMAND` `:48-78` (checks command/id/setter
prereqs only; no property allow-list). C7 Receiver declarations read: `GETLAYOUT {ID}`
(`renderactorhandlerqueries.js:13-15`), `SETLAYOUT {ID,VALUE}` / setters (`renderactorhandlersetters.js:34-53`),
`RELAYOUT {ID,OPTIONS?,VIEWPORT?}` (`renderactorrelayout.js:595-599`), `CHECK*/CORRECT* {ID,OPTIONS?}`
(`renderactorhandlerlayout.js:1-40`), `PANELAYOUT`, `LAYOUTRECTIFY` (`:50-56,250-255`), `GET*` (`:1-26`),
`ELEMENTCENSUS` (`renderactorhandlerqueries.js:154-161`). C8 `MESSAGEREGISTRY.validate` (`messageregistry.js:190-245`)
is the duplicate string-spec validator.

## ISSUES

I1 DOMQUERY union `outbound` (`blockcompilersblocks.js:325-355`) vs per-command receiver types →
`undeclared` throw (`mailactor.js:72-89,560-562`). I2 Diagnostic names only field list (`:88,562`). I3
Validation gated on non-empty `MAILACTORINTERFACES(RECIPIENT)` (`:558-567`); consume-time re-check `:701-706`.
I4 `properties.options` → `OUTBOUND.OPTIONS` for every command collide with types lacking `OPTIONS`. I5 Two
validators. I6 Sender passes type-name strings; type value never held at send. I7 Attribution: sender-side;
`RELAYOUT` has `OPTIONS`, `GETLAYOUT`/`SETLAYOUT` do not; failing element `layout_apply_read` outside tree.
I8 Type is a flat property allow-list (no content type; `kindmatches` one level). I9 Handlers probe properties
and duplicate defaults (`renderactorhandlerlayout.js:86-91,192-194`; `renderactorrelayout.js:604-607`;
`renderactorhandlersetters.js:136-139`). I10 Sender payload is the same bag. I11 Framework defect (not consumer):
message built by framework (`blockcompilersblocks.js:357` stack), `options` accepted for every command
(`:269-272,343`), no consumer-facing per-command contract exists. I12 Missing block-level contract. I13
Contradiction between framework files for `options`.

## DEPENDENCIES

messagetypes.js (25-30) → actorcore.js (50-82) → mailactor.js (116-121) → renderactorprimitives.js (151-155) →
renderactorhandlerqueries/setters/layout/relayout (172-237) → pipelineorchestration.js (307-315) →
blockcompilersblocks.js (296-300) → bootloader provides rows.

## AFFECTED FILES

Pin table as r2/r3 (no new reads this pass). Owed reads: `renderactorhandleranimation.js`,
`renderactorhandlercontainers.js`, `renderactorhandlertheme.js`, `renderactorlegibility.js` (types of
`property`, `palettegenerate`, `optimize*`, `verify*`, `checkfocusvisibility`); pipeline program defining
`layout_apply_read` (outside repository). read partially: none.

## WORK ITEMS

W1 user decision: OPTIONS on the read/set DOMQUERY types or remove from their payload. W2 close owed reads.
W3 reconcile/retire `MESSAGEREGISTRY.validate`. W4 pick unknown-member policy (P6 states reject-at-parse).
W5 adopt P12 block-level contract. W6 (closed) completeness gaps GA1-GA7 repaired in this pass.

## PROPOSALS

P1 — Structured validation/parse result. ID P1. PROBLEM `MAILACTORVALIDATE` returns `{valid,error,type}` flat
string (`mailactor.js:50-92`); throw `:560-562` names only recipient + string. RATIONALE `structure()`/`iface`
exist (`messagetypes.js:116-129,97-101`) and are discarded. INTENDED CHANGE return
`{valid,error,type,recipient,reason,received,missing,undeclared,replyonly,expected,path,expectedkind}` with
`reason` ∈ {`NOT_AN_OBJECT`,`MISSING_TYPE`,`UNKNOWN_TYPE`,`MISSING`,`KIND`,`REPLY_ONLY`,`UNDECLARED`} or null;
`expected = ENTRYTYPE.structure()`; `path` dotted/indexed for nested failures; `error` readable sentence.
AFFECTED FILES `js/actors/mailactor.js` `:50-92,558-567`. RELEVANT TERMS VALIDATION RESULT, REASON, PATH,
EXPECTED STRUCTURE, REQUIRED/OPTIONAL/REPLY-ONLY FIELD, UNDECLARED/MISSING FIELD. ACCEPTANCE (1) exactly the 7
reason literals; (2) `expected` assigned from `structure()`; (3) `error` string|null.

P2 — Sender payload built through declared type. ID P2. PROBLEM `SENDINSTRUCTION` spreads all own payload keys
(`:547-554`); `project`/`produce` unused (`messagetypes.js:153-181`). RATIONALE construct through the contract.
INTENDED CHANGE `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` → `{TYPE, PAYLOAD}`: resolved type →
`ENTRYTYPE.project(PAYLOAD)` minus envelope keys; unresolved → shallow copy of `PAYLOAD` minus envelope keys;
`SENDINSTRUCTION` builds `FLATMESSAGE` from it. AFFECTED FILES `mailactor.js:529-567`, `bootloader.js:116-121`
(provides). RELEVANT TERMS SENDER BUILD, PROJECTION, DECLARED FIELD, ENVELOPE KEY, RESOLVED/UNRESOLVED TYPE.
ACCEPTANCE (1) resolved type: no non-envelope key outside iface; (2) missing required still reported as
MISSING/KIND; (3) unknown name still throws `:539`; (4) `GETLAYOUT` build of former union leaves `ID`+envelope.

P3 — Per-command DOMQUERY member contract, compile-time checked. ID P3. PROBLEM type selected by switch
(`blockcompilersblocks.js:280-323`), payload is undeclared union (`:325-355`). RATIONALE declared sender half.
INTENDED CHANGE frozen `DOMQUERYMESSAGEFIELDS` in `renderactorprimitives.js` after `:46`, keyed by the 40 switch
commands (`:282-321`): `gethtml/getvalue/getstyle/getposition/getlayout` → `['ID']`; `getviewport/getscreen` →
`[]`; `matchmedia` → `['QUERY']`; `sethtml/setposition/setstyle/setvalue/setlayout` → `['ID','VALUE']`;
`toggleclass` → `['ID','CLASSNAME','FORCE']`; `property` → `['ID','NAME','ARGUMENTS']`; `getelements` →
`['ID','TAGNAME','LIMIT']`; `checkoverflow/checkspacing/checkoverlap/checkscrollability/checkcontrolledoverlay/
correctoverflow/correctspacing/correctoverlap/correctscrollability/correctcontrolledoverlay` →
`['ID','OPTIONS']`; `rewritestyleattrs` → `['ID','RULES','AXES']`; `consolidatestyles` → `['ID','SAFEPROPS']`;
`panelayout` → `['ID','SHAPE','VIEWPORT','HEIGHT','FORCE']`; `palettegenerate` → `['ID','RULESET','OVERRIDES']`;
`optimizecontrast/optimizeharmony/optimizetextvisibility/optimizebuttonvisibility/verifycontrast/
verifytextvisibility/verifybuttonvisibility/verifyharmony/checkfocusvisibility` → BOUNDARY: row = declared
members of `GETMESSAGETYPE(msgtype)` filtered to members the compiler has a source for (mapping rule of P12),
enforced by the compile check; `relayout` → `['ID','OPTIONS','VIEWPORT']`; `canonical` is excluded (own
compiler `blocktypes.canonical`, `:126-191`). Compile check in `compilers[blocktypes.domquery]` before `:397`:
resolve `GETMESSAGETYPE(msgtype)`; row ⊆ iface; `structure().required` ⊆ row ∪ envelope; else throw with
`diagnostic = {KIND:'domquery-message-contract', CMD, TYPE, REQUIRED, MISSING, UNDECLARED}`; runtime `outbound`
(`:325-355`) built from the row only. AFFECTED FILES `renderactorprimitives.js:1-46`,
`blockcompilersblocks.js:210-398`. RELEVANT TERMS COMMAND→MESSAGE-TYPE SELECTION, COMMAND→MEMBER DECLARATION,
COMPILE-TIME CONTRACT CHECK, CONTRACT DIAGNOSTIC. ACCEPTANCE (1) mismatch throws that KIND; (2) table keys equal
the 40 switch cases (read `:282-321` and the table literal); (3) no outbound key outside the row.

P4 — Receiver interface exported. ID P4. PROBLEM `MAILACTORINTERFACES`/`MAILACTORVALIDATE` not in `provides`
(`bootloader.js:116-121`). RATIONALE export the specification. INTENDED CHANGE `MAILACTORINTERFACE(ACTORNAME,
TYPE)` → `structure()` or null; provides row gains `MAILACTORVALIDATE`, `MAILACTORINTERFACES`,
`MAILACTORENVELOPEKEYS`, `MAILACTORBUILD`, `MAILACTORINTERFACE`. AFFECTED FILES `mailactor.js:38-46`,
`bootloader.js:116-121`. RELEVANT TERMS RECIPIENT INTERFACE MAP, TYPE STRUCTURE, EXPORTED CONTRACT.
ACCEPTANCE (1) five names in provides; (2) body returns `structure()`.

P5 — One type authority. ID P5. PROBLEM two resolution paths (`mailactor.js:58-65`), duplicate validator
(`messageregistry.js:190-245`). RATIONALE declared/registered/bound once. INTENDED CHANGE
`MAILACTORRESOLVETYPE(ACTORNAME, TYPE)` (vocab entry type else `GETMESSAGETYPE` else null) used by
`MAILACTORVALIDATE`, `MAILACTORINTERFACES`, `MAILACTORINTERFACE`, `MAILACTORBUILD`, `INVOKEHANDLER`;
`SENDINSTRUCTION` normalises to type value; one comment marks `MESSAGEREGISTRY.validate` superseded (body
untouched). AFFECTED FILES `mailactor.js`, `messageregistry.js:190-245`. RELEVANT TERMS TYPE RESOLUTION,
REGISTERED TYPE VALUE, SUPERSEDED VALIDATOR. ACCEPTANCE (1) one resolver definition, five callers; (2) registry
validator body unchanged.

P6 — Undeclared-member policy. ID P6. PROBLEM closed check applied to union sender; undefined skipped (`:76`).
RATIONALE one stated policy. INTENDED CHANGE comment at top of `MAILACTORVALIDATE`: undefined undeclared
ignored; defined undeclared → UNDECLARED; declared required absent/null → MISSING/KIND. AFFECTED FILES
`mailactor.js:50-92`. RELEVANT TERMS UNDECLARED MEMBER POLICY, UNDEFINED SKIP, DECLARED PRESENCE. ACCEPTANCE
(1) comment names three cases; (2) behaviour unchanged by P6 alone.

P7 — Content types. ID P7. PROBLEM flat kind allow-list (`messagetypes.js:25-48,97-101`); bare `objecttype()`
members; `kindmatches` one level (`:35-40`). RATIONALE content is a type. INTENDED CHANGE `objecttype(MEMBERS)`
(members map name→spec, `closed` default true), `arraytype(ITEMSPEC)` (`items`), recursive `kindmatches(VALUE,
KIND, SPEC)`, recursive `structure()` per member `{name, required, optional, replyonly, default, kind, members?,
items?}`; no-arg calls legal (`members/items === null`). AFFECTED FILES `messagetypes.js:35-48,79-101,116-151`.
RELEVANT TERMS CONTENT TYPE, MEMBER SPEC, NESTED CONTENT TYPE, CLOSED/OPEN, MEMBER DEFAULT, STRUCTURE.
ACCEPTANCE (1) nested type constructs and structure reports members; (2) `objecttype()` yields `members ===
null`; (3) `kindmatches` rejects wrong nested member.

P8 — Parser per message type. ID P8. PROBLEM no function produces a typed content value; validation stops at
outer kind (`messagetypes.js:35-40,131-151`). RATIONALE one enforcement/construction step. INTENDED CHANGE
`MESSAGEENVELOPEKEYS` constant in `js/messagetypes.js` (single copy; `MAILACTORENVELOPEKEYS` aliases it);
`MAILPARSE(TYPEVALUE, SOURCE)` → `{ok, value, error:{reason, path, expected, received}|null}`; reasons
{`NOT_AN_OBJECT`,`MISSING`,`KIND`,`REPLY_ONLY`,`UNDECLARED`}; per iface member: absent/null+optional →
omitted/default, absent/null+required → MISSING, kind mismatch → KIND, nested → recurse (`OPTIONS.minfill`),
array items → recurse (`RULES[2]`), replyonly present → REPLY_ONLY, defined non-envelope undeclared →
UNDECLARED; output built new with declared members only and defaults applied; never throws; `SOURCE` not
mutated. AFFECTED FILES `messagetypes.js`; `bootloader.js:25-30` provides gains `MAILPARSE`,
`MESSAGEENVELOPEKEYS`. RELEVANT TERMS PARSER, PARSE RESULT, PARSE FAILURE, MEMBER PATH, PARSE-TIME DEFAULT,
ENVELOPE KEY SET, TYPED CONTENT VALUE. ACCEPTANCE (1) success value keys ⊆ iface; (2) nested wrong kind path
dotted; (3) missing names member; (4) SOURCE not mutated.

P9 — Receiver consumes parsed value. ID P9. PROBLEM `INVOKEHANDLER` passes raw projected object
(`mailactor.js:124-135,152-153`); handlers probe/default (`renderactorhandlerlayout.js:86-91,192-194`;
`renderactorrelayout.js:604-607`). RATIONALE declaration binds content type + handler over parsed content.
INTENDED CHANGE in `INVOKEHANDLER`: resolve type (P5); `MAILPARSE(TYPEVALUE, EXTRACTPAYLOAD(...))`; on
`ok === false` return `{matched:true, result:{RESPONSE:{ERROR:'message parse failed', DIAGNOSTIC: error}},
parsefailed:true}` and do not call handler; on `ok === true` call `HANDLER(ENV, parsed.value)`; handler
signature `(ENV, ARGS)` unchanged. AFFECTED FILES `mailactor.js:124-158`. RELEVANT TERMS HANDLER INPUT, PARSED
CONTENT, PARSE-FAILED RESULT, RECEIVER CONTRACT. ACCEPTANCE (1) failure return precedes handler call; (2)
handler receives `parsed.value`; (3) signatures unchanged.

P10 — Send validates by parsing. ID P10. PROBLEM validation scans properties; handler extraction separate
routine (`:124-135`). RATIONALE one parse per message type. INTENDED CHANGE `SENDINSTRUCTION` resolves type,
runs `MAILPARSE(TYPEVALUE, FLATMESSAGE)`; failure throws `[MAILACTOR] Message validation failed for <R>:
<reason> at <path> (type <T>, expected <expected>)` with `diagnostic = {KIND:'mailactor-message-invalid',
RECIPIENT, TYPE, ERROR: PARSED.error, EXPECTED: TYPEVALUE.structure()}`; unresolved keeps `:539,:564-567` and
no-interface error; `MAILACTORVALIDATE` becomes wrapper over `MAILPARSE`; consume-time `:701-706` uses same
parser. AFFECTED FILES `mailactor.js:50-92,529-567,694-713`. RELEVANT TERMS SEND-TIME PARSE, PARSE FAILURE,
DIAGNOSTIC, EXPECTED STRUCTURE, CONSUME-TIME PARSE, VALIDATION WRAPPER. ACCEPTANCE (1) throw text contains
recipient, type, reason, path; (2) `MAILACTORVALIDATE` calls `MAILPARSE`; (3) unknown-type/no-interface errors
unchanged.

P11 — Message origin in the diagnostic. ID P11. PROBLEM diagnostic lacks origin; `exchange` passes `CONTEXT`
null (`pipelineorchestration.js:8,19`); DOMQUERY closure has `id` (`blockcompilersblocks.js:210`) and `cmd`
(`:222`). RATIONALE attribution requires origin; `CONTEXT` slot exists (`mailactor.js:26-34,556`). INTENDED
CHANGE (1) `sendandawait(recipient, type, payload, timeout, responsetype, context)` forwards `context` as 7th
arg of `exchange(recipient, type, payload, timeout, responsetype, tag, context)`; `exchange` passes it as 7th
arg (`CONTEXT`) of `SENDINSTRUCTION` (today `null`, `:8,19`). (2) DOMQUERY send at `blockcompilersblocks.js:357`
passes `{BLOCKID: id, CMD: cmd, ORIGIN: 'domquery'}` as `context`. (3) throw at `mailactor.js:560-562` appends
`[origin <ORIGIN> block <BLOCKID> cmd <CMD>]` when `CONTEXT` carries them; `diagnostic.ORIGIN = CONTEXT || null`
on P10 diagnostic. Parameters `context` optional, default `null`. AFFECTED FILES `blockcompilersblocks.js:357`,
`pipelineorchestration.js:1-54`, `mailactor.js:560-562`. RELEVANT TERMS MESSAGE ORIGIN, DIAGNOSTIC CONTEXT,
ORIGIN SUFFIX, ENVELOPE KEY, RESPONSIBLE PARTY, BLOCK ID, COMMAND. ACCEPTANCE (1) failure text contains
`CONTEXT.BLOCKID`, `CONTEXT.CMD`, `TYPE`; (2) `CONTEXT` remains envelope key excluded by parser; (3) absent
context → text byte-identical (suffix guarded).

P12 — Block-level DOMQUERY property contract. ID P12. PROBLEM compiler resolves a superset of block properties
any command (`:226-276`) while receiver types declare narrower sets (C7); no consumer-facing per-command
contract. RATIONALE attribution requires a declared consumer surface. INTENDED CHANGE frozen
`DOMQUERYBLOCKPROPERTIES` in `renderactorprimitives.js` after `:46`: `DOMQUERYBLOCKPROPERTIES[c]` =
(`c ∉ idexempt` (`:36`) ? `['id']` : `[]`) ∪ { `lowercase(m)` | `m ∈ DOMQUERYMESSAGEFIELDS[c]` and `lowercase(m)`
is read by the compiler at `:226-276` }; member name = property name uppercased (`value`→`VALUE`, `options`→
`OPTIONS`, `tagname`→`TAGNAME`, ...); no second table. Compile check in `compilers[blocktypes.domquery]` before
`:397`: own key of `props` outside `DOMQUERYBLOCKPROPERTIES[cmd]` → throw `[DOMQUERY] block "<id>" command
"<cmd>" rejects property "<key>"; accepted: <list>` with `diagnostic = {KIND:'domquery-block-property',
BLOCKID: id, CMD: cmd, PROPERTY: key, ACCEPTED: accepted}`. `outbound` (`:325-355`) built from mapped members.
AFFECTED FILES `renderactorprimitives.js:1-46`, `blockcompilersblocks.js:210-398`. RELEVANT TERMS BLOCK
PROPERTY, BLOCK-LEVEL CONTRACT, PROPERTY→MEMBER MAPPING, CONSUMER CONTRACT FAILURE, FRAMEWORK DEFECT,
ATTRIBUTION. ACCEPTANCE (1) rejected property throws that KIND with the four diagnostic fields; (2) every mapped
member exists in the type's iface else P3 throws framework error; (3) outbound holds only mapped members; (4)
error text includes the accepted list.

## TERM INVENTORY

All terms of r3 term inventory retained (MESSAGE TYPE, MESSAGE TYPE VALUE, IFACE, FIELD SPEC/KIND, CONTENT TYPE,
MEMBER SPEC, NESTED CONTENT TYPE, CLOSED/OPEN, MEMBER DEFAULT, MEMBER PATH, ENVELOPE KEY, ENVELOPE KEY SET,
PAYLOAD, FLAT MESSAGE, DECLARED/UNDECLARED MEMBER, REQUIRED/OPTIONAL/REPLY-ONLY FIELD, PARSER, PARSE RESULT,
PARSE FAILURE, TYPED CONTENT VALUE, VALIDATION RESULT, SEND-TIME PARSE, CONSUME-TIME PARSE, SENDER BUILD,
PROJECTION/PRODUCE, TYPE RESOLUTION, COMMAND→MESSAGE-TYPE SELECTION, COMMAND→MEMBER DECLARATION,
COMPILE-TIME CONTRACT CHECK, CONTRACT DIAGNOSTIC, HANDLER INPUT, PARSE-FAILED RESULT, STRUCTURE, RECIPIENT
INTERFACE MAP, EXPORTED CONTRACT, SUPERSEDED VALIDATOR, RESPONSIBLE PARTY, MESSAGE ORIGIN, DIAGNOSTIC
CONTEXT, ORIGIN SUFFIX, BLOCK PROPERTY, BLOCK-LEVEL CONTRACT, PROPERTY→MEMBER MAPPING, CONSUMER CONTRACT
FAILURE, FRAMEWORK DEFECT, OPTIONS CONTRADICTION) plus:
REASON (ValidationResult.reason: one of `NOT_AN_OBJECT`, `MISSING_TYPE`, `UNKNOWN_TYPE`, `MISSING`, `KIND`,
`REPLY_ONLY`, `UNDECLARED`, or null) — P1/P8.
DOMQUERY SWITCH COMMAND SET (40 command strings listed at `blockcompilersblocks.js:282-321`) — P3.
BOUNDARY ROW (table row derived from the mapping rule because the receiver declaration file is unread; enforced
by compile check; not asserted against the unread declaration) — P3.

## ACCEPTANCE CRITERIA (artefact level)

AC1 all twelve proposals stated with interface, parameters, typed inputs/outputs, failure reasons and one
mechanical check each (GA1-GA7 closed). AC2 single reason enum shared by P1/P8. AC3 P3 table keys equal the 40
switch cases; canonical excluded. AC4 P11 signatures explicit end to end. AC5 P12 single derivation, two
diagnostic kinds (`domquery-block-property` consumer, `domquery-message-contract` framework). AC6 attribution
(framework defect) preserved (r3 I11).

## REFERENCE INDEX

`blockcompilersblocks.js:126-191,210-398`; `pipelineorchestration.js:1-54`; `mailactor.js:26-34,38-46,50-92,
97-158,529-607,694-713`; `renderactorprimitives.js:1-78`; `renderactorhandlerqueries.js:1-26,154-161`;
`renderactorhandlersetters.js:1-56`; `renderactorhandlerlayout.js:1-56,86-128,250-255`;
`renderactorrelayout.js:595-614`; `messagetypes.js:7-24,25-48,50-78,79-184,186-209`; `messageregistry.js:190-245`;
`bootloader.js:25-30,116-121,151-155,172-201,296-300,307-315`.

## FILE CYCLE ORDER (for later materialization; not executed in this cycle)

js/messagetypes.js (P7, P8, envelope constant) → js/actors/mailactor.js (P1, P2, P4, P5, P6, P9, P10, P11 throw)
→ js/actors/renderactorprimitives.js (P3 table, P12 table) → js/factory/pipelineorchestration.js (P11
forwarding) → js/factory/blockcompilersblocks.js (P3/P12 checks, mapped outbound, P11 context) →
js/messageregistry.js (P5 comment) → js/bootloader.js (provides).
