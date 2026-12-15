# ANALYSIS: message-contract-r5 (attribution pass after materialization)

Pass statement. Re-entered ANALYSIS (§1); verifies against and governs over `ANALYSIS_message-contract-r4.md`.
No predecessor claim is retracted. New reads this pass (owed reads W2 closed in part):
`js/actors/renderactorhandlertheme.js` (181 lines, 7010 bytes — whole), `js/actors/renderactorlegibility.js`
(843 lines, 32247 bytes — whole), `js/factory/blockcompilersblocks.js` lines 225-364 (current materialized
file; total 692 lines / 35185 bytes), `js/actors/renderactorevents.js` (97 lines, 3302 bytes — whole, probed
for the `PROPERTY` declaration; not found there). No instrument scan. No source write.

Question addressed: failure
`[DOMQUERY] block "verifycontrast" command "verifycontrast" rejects property "minratio"; accepted: id, options`
thrown at `js/factory/blockcompilersblocks.js:276` — framework defect or consumer misuse?

Verdict: FRAMEWORK DEFECT (materialized contract table defect), not consumer misuse. Decided from source:
1. The offending property `minratio` is the block-level counterpart of message member `MINRATIO`, which the
   receiver itself declares: `VERIFYCONTRASTTYPE = messagetype('VERIFYCONTRAST', { ID: stringtype(),
   MINRATIO: optionaltype(numbertype()) })` (`js/actors/renderactorhandlertheme.js:32-35`), and the receiver
   handler consumes it: `RENDERHANDLER_VERIFYCONTRAST` reads `ARGS.MINRATIO !== undefined ? ARGS.MINRATIO : 4.5`
   (`js/actors/renderactorhandlertheme.js:114-120`).
2. The framework compiler maps the block property to that member: `MINRATIO: props.minratio` in the DOMQUERY
   `CANDIDATE` map (`js/factory/blockcompilersblocks.js`, inner DOMQUERY function, after the resolved-* block
   ending at `:364`).
3. The rejection comes from the new compile check reading `DOMQUERYBLOCKPROPERTIES.verifycontrast`
   (`js/factory/blockcompilersblocks.js:267-281`): that table entry is `['id','options']`. It was frozen in
   r4 P12/P3 from the r4 BOUNDARY row `DOMQUERYMESSAGEFIELDS.verifycontrast = ['ID','OPTIONS']`, which was a
   guess recorded as BOUNDARY because `renderactorhandlertheme.js` was still an owed read (r4 GA7). The
   read now taken shows the row is wrong in both directions: `VERIFYCONTRASTTYPE` declares `MINRATIO` (so the
   accepted block property must be `minratio`) and does NOT declare `OPTIONS` (so accepting `options` on this
   command would itself fail the message-contract check at `js/factory/blockcompilersblocks.js:301-305`).
4. The consumer's block carries only `minratio` on a `verifycontrast` command; nothing in the published
   framework contract contradicts the receiver type except the framework's own mis-materialized table.
Root cause: the 11 BOUNDARY rows (owed reads unclosed at r4) were frozen literally as `['ID','OPTIONS']`; the
read declarations of the theme family show a different member set per command; the same defect exists on
optimize* (missing `THEMESTYLES`), `verifytextvisibility`, `verifybuttonvisibility`, `checkfocusvisibility`
(no `OPTIONS`). `palettegenerate` row is confirmed correct by the read (`{ID?, RULESET, OVERRIDES?}`).

## REQUIREMENTS

R1 (carried r4) message type + content type + parser + pre-send validation. R2 Attribution: failures name the
responsible side; a block property backed by a receiver-declared member and a framework compiler mapping is a
framework contract, not consumer misuse. R3 Every DOMQUERY table row must equal the addressed type's declared
member set restricted to members the compiler emits — no guessed (BOUNDARY) rows frozen in a contract table.
R4 The block-property table derives from the row; every row member maps to a block property the compiler reads.
R5 No regex, no CSS class selectors, flat globals.

## CONSTRAINTS

C1 (materialized state) `DOMQUERYMESSAGEFIELDS` / `DOMQUERYBLOCKPROPERTIES` live in
`js/actors/renderactorprimitives.js` (292 lines, sha 4f2ae2d8…); compile check reads them at
`js/factory/blockcompilersblocks.js:267-307`; `DOMQUERYMSGTYPEFOR` picks the type (`:267-268`).
C2 Receiver declarations read this pass: `renderactorhandlertheme.js:1-11` (PALETTEGENERATE/SETACCENT),
`:12-31` (OPTIMIZE* four: `{ID, THEMESTYLES?, OPTIONS?}`), `:32-35` (VERIFYCONTRAST `{ID, MINRATIO?}`),
`:36-41` (VERIFYTEXTVISIBILITY `{ID}`, VERIFYBUTTONVISIBILITY `{ID}`), `:42-45` (VERIFYHARMONY `{ID,
OPTIONS?}`), `:46-48` (CHECKFOCUSVISIBILITY `{ID}`); handlers `:86-148` read `THEMESTYLES|OPTIONS` (optimize)
and `MINRATIO` (verifycontrast).
C3 Compiler reads/props: resolved-* list `blockcompilersblocks.js:313-363`; `CANDIDATE` after `:364`
(`minratio` raw `props.minratio`, `force`, `mode`, `themestyles`, `options`, `shape`, `viewport`, `height`,
`ruleset`, `overrides`, `name`, `arguments`, `query`, `tagname`, `limit`, `safeprops`, `rules`, `axes`,
`classname`, `value`).
C4 `renderactorevents.js` and `renderactorlegibility.js` do not declare the `PROPERTY` message type; its
declaration remains an owed read (`PROPERTY` handler/type file not yet opened).

## ISSUES

I14 (framework table defect, reported failure). `DOMQUERYBLOCKPROPERTIES.verifycontrast = ['id','options']`
rejects `minratio` (declared member `MINRATIO`, handler reads it) and accepts `options` (undeclared on
VERIFYCONTRASTTYPE). Deciding lines: `renderactorhandlertheme.js:32-35,114-120`;
`blockcompilersblocks.js:267-281`; `renderactorprimitives.js` table rows.
I15 (same defect class, other BOUNDARY rows). `optimizecontrast/optimizeharmony/optimizetextvisibility/
optimizebuttonvisibility` rows `['ID','OPTIONS']` omit `THEMESTYLES` (declared, handler reads
`ARGS.THEMESTYLES`, `renderactorhandlertheme.js:12-31,86-112`); `verifytextvisibility`,
`verifybuttonvisibility`, `checkfocusvisibility` rows accept `OPTIONS` which their types do not declare
(`:36-48`); `verifyharmony` row `['ID','OPTIONS']` confirmed; `palettegenerate` row confirmed.
I16 (process defect). r4 recorded GA7/BOUNDARY and still froze literal rows; the phase contract `DOMQUERY*
tables` should not carry an unverified row: the owed reads had to close before the table was frozen.
I17 (`PROPERTY` row still unverified). `DOMQUERYMESSAGEFIELDS.property = ['ID','NAME','ARGUMENTS']` is not yet
decided by a read; owed.

## DEPENDENCIES

`renderactorprimitives.js` tables → `blockcompilersblocks.js` compile check (`:267-307`) → `DOMQUERYMSGTYPEFOR`
(`:1-47` of blockcompilersblocks.js helper) → receiver type declarations (`renderactorhandlertheme.js`, …).

## AFFECTED FILES

Read set additions this pass: `js/actors/renderactorhandlertheme.js` 181/7010; `js/actors/renderactorlegibility.js`
843/32247; `js/actors/renderactorevents.js` 97/3302; `js/factory/blockcompilersblocks.js` partial 225-364 of
692/35185. Carried: r4 pin table. Owed: `PROPERTY` type declaration file; animation/containers declaration
files; pipeline program defining `verifycontrast`/`optimizeharmony` elements (outside tree).

## WORK ITEMS

W1 (user) OPTIONS contract for the DOMQUERY read/set types. W2 (partially closed) theme family read; PROPERTY
declaration still owed. W3 reconcile/retire `MESSAGEREGISTRY.validate`. W4 unknown-member policy. W5 P12 table
adoption (now with corrected rows). W7 (new) apply P13 in a BLUEPRINT-EXECUTION cycle.

## PROPOSALS

P1 — Structured validation/parse result. ID P1. PROBLEM `MAILACTORVALIDATE` returned `{valid,error,type}` string
form (`mailactor.js:50-92` pre-change; now materialized with 12 keys and 7 reason literals). RATIONALE
`structure()`/`iface` exist. INTENDED CHANGE result keys valid,error,type,recipient,reason,received,missing,
undeclared,replyonly,expected,path,expectedkind; reason enum {NOT_AN_OBJECT, MISSING_TYPE, UNKNOWN_TYPE,
MISSING, KIND, REPLY_ONLY, UNDECLARED}. AFFECTED FILES js/actors/mailactor.js `:50-92,:558-567`.
TERMS VALIDATION RESULT, REASON, PATH, EXPECTED STRUCTURE, REQUIRED/OPTIONAL/REPLY-ONLY FIELD. ACCEPTANCE seven
reason literals; expected from structure(); error string|null. (Materialized in F2.)

P2 — Sender payload built through declared type. ID P2. PROBLEM `SENDINSTRUCTION` spread every payload key.
RATIONALE construct through receiver contract. INTENDED CHANGE `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)`;
resolved type projects to iface minus envelope; unresolved copies minus envelope. AFFECTED FILES
`mailactor.js:529-567`, `bootloader.js`. TERMS SENDER BUILD, PROJECTION, ENVELOPE KEY, RESOLVED TYPE.
ACCEPTANCE no non-envelope key outside iface when resolved; unknown name still throws. (Materialized in F2.)

P3 — Per-command DOMQUERY member contract, compile-time checked. ID P3. PROBLEM type chosen by switch, payload
undeclared union (`blockcompilersblocks.js:280-357` pre-change). RATIONALE declared sender half. INTENDED
CHANGE `DOMQUERYMESSAGEFIELDS` keyed by the 40 switch commands; compile-time check against
`GETMESSAGETYPE(msgtype)`; violation `domquery-message-contract`. AFFECTED FILES `renderactorprimitives.js`
(tables), `blockcompilersblocks.js` (check, mapped outbound). TERMS COMMAND→MESSAGE-TYPE SELECTION,
COMMAND→MEMBER DECLARATION, COMPILE-TIME CONTRACT CHECK, CONTRACT DIAGNOSTIC. ACCEPTANCE mismatch throws KIND;
keys = 40 switch cases; no outbound key outside row. (Materialized in F3/F5; rows corrected by P13.)

P4 — Receiver interface exported. ID P4. PROBLEM `MAILACTORINTERFACES`/`MAILACTORVALIDATE` absent from
provides. RATIONALE export the specification. INTENDED CHANGE `MAILACTORINTERFACE(ACTORNAME, TYPE)` →
`structure()`/null; provides names added. AFFECTED FILES `mailactor.js:38-46`, `bootloader.js:116-121`.
TERMS RECIPIENT INTERFACE MAP, TYPE STRUCTURE, EXPORTED CONTRACT. ACCEPTANCE five names in provides; body
returns structure(). (Materialized in F2/F7.)

P5 — One type authority. ID P5. PROBLEM two resolution paths, duplicate validator. RATIONALE single resolved
type value. INTENDED CHANGE `MAILACTORRESOLVETYPE` used by validate/interfaces/interface/build/handler;
`MESSAGEREGISTRY.validate` marked superseded (body untouched). AFFECTED FILES `mailactor.js`,
`messageregistry.js`. TERMS TYPE RESOLUTION, REGISTERED TYPE VALUE, SUPERSEDED VALIDATOR. ACCEPTANCE one
resolver, five callers; registry body unchanged. (Materialized in F2/F6.)

P6 — Undeclared-member policy. ID P6. PROBLEM closed check on union sender; undefined skipped. RATIONALE one
stated policy. INTENDED CHANGE comment: undefined undeclared ignored, defined undeclared rejected, declared
required absent missing. AFFECTED FILES `mailactor.js`. TERMS UNDECLARED MEMBER POLICY, UNDEFINED SKIP,
DECLARED PRESENCE. ACCEPTANCE three cases stated. (Materialized in F2 comment.)

P7 — Content types. ID P7. PROBLEM flat kind allow-list; bare objecttype(); one-level kindmatches. RATIONALE
content is a type. INTENDED CHANGE `objecttype(MEMBERS)`, `arraytype(ITEMSPEC)`, recursive kindmatches and
structure().members; no-arg calls legal. AFFECTED FILES `messagetypes.js:35-48,79-151`. TERMS CONTENT TYPE,
MEMBER SPEC, NESTED CONTENT TYPE, CLOSED/OPEN, MEMBER DEFAULT, STRUCTURE. ACCEPTANCE nested constructs;
objecttype() members null; recursion rejects wrong nested member. (Materialized in F1.)

P8 — Parser per message type. ID P8. PROBLEM no function yields typed content value. RATIONALE one
enforcement/construction step. INTENDED CHANGE `MESSAGEENVELOPEKEYS`, `MAILPARSE(TYPEVALUE, SOURCE)` with
reasons NOT_AN_OBJECT/MISSING/KIND/REPLY_ONLY/UNDECLARED/UNKNOWN_TYPE; new output objects; never throws.
AFFECTED FILES `messagetypes.js`; `bootloader.js:25-30`. TERMS PARSER, PARSE RESULT, PARSE FAILURE, MEMBER
PATH, PARSE-TIME DEFAULT, ENVELOPE KEY SET, TYPED CONTENT VALUE. ACCEPTANCE keys ⊆ iface; dotted nested path;
SOURCE not mutated. (Materialized in F1.)

P9 — Receiver consumes parsed value. ID P9. PROBLEM handler got raw projected object. RATIONALE declaration
binds content type + handler over parsed content. INTENDED CHANGE `INVOKEHANDLER` parses; failure returns
`{matched:true, result:{RESPONSE:{ERROR:'message parse failed', DIAGNOSTIC:error}}, parsefailed:true}`; success
`HANDLER(ENV, parsed.value)`. AFFECTED FILES `mailactor.js:124-158`. TERMS HANDLER INPUT, PARSED CONTENT,
PARSE-FAILED RESULT, RECEIVER CONTRACT. ACCEPTANCE failure precedes call; parsed value passed; signatures
unchanged. (Materialized in F2.)

P10 — Send validates by parsing. ID P10. PROBLEM validation scanned properties; extraction separate. RATIONALE
one parse per message type. INTENDED CHANGE `SENDINSTRUCTION` parses; throws reason/path/type/expected;
`MAILACTORVALIDATE` calls `MAILPARSE`; consume-time same. AFFECTED FILES `mailactor.js:50-92,529-567,694-713`.
TERMS SEND-TIME PARSE, PARSE FAILURE, DIAGNOSTIC, EXPECTED STRUCTURE, VALIDATION WRAPPER. ACCEPTANCE throw text
four components; wrapper calls parser; old unknown/no-interface errors kept. (Materialized in F2.)

P11 — Message origin in the diagnostic. ID P11. PROBLEM no origin; CONTEXT null. RATIONALE attribution needs
origin. INTENDED CHANGE `context` param forwarded `sendandawait`→`exchange`→`SENDINSTRUCTION` 7th arg; DOMQUERY
send passes `{BLOCKID:id, CMD:cmd, ORIGIN:'domquery'}`; suffix `[origin .. block .. cmd ..]` when present.
AFFECTED FILES `pipelineorchestration.js:1-54`, `blockcompilersblocks.js` send, `mailactor.js:560-562`.
TERMS MESSAGE ORIGIN, DIAGNOSTIC CONTEXT, ORIGIN SUFFIX, BLOCK ID, COMMAND, RESPONSIBLE PARTY. ACCEPTANCE text
contains BLOCKID/CMD/TYPE; absent context unchanged; envelope only. (Materialized in F2/F4/F5.)

P12 — Block-level DOMQUERY property contract. ID P12. PROBLEM compiler accepted superset of block props; no
consumer-facing contract. RATIONALE attribution needs declared surface. INTENDED CHANGE
`DOMQUERYBLOCKPROPERTIES[c]` = (`c∉idexempt` ? id : ∅) ∪ lowercase of row members the compiler reads; compile
check throws `domquery-block-property` with BLOCKID/CMD/PROPERTY/ACCEPTED. AFFECTED FILES
`renderactorprimitives.js`, `blockcompilersblocks.js:267-281`. TERMS BLOCK PROPERTY, BLOCK-LEVEL CONTRACT,
PROPERTY→MEMBER MAPPING, CONSUMER CONTRACT FAILURE, FRAMEWORK DEFECT, ATTRIBUTION. ACCEPTANCE rejected property
throws KIND with four fields; mapped member in iface else framework error; outbound mapped only.
(Materialized in F3/F5; table rows defect reported I14/I15.)

P13 — Correct the DOMQUERY tables from the read receiver declarations (repair of P3/P12 rows)

ID: P13

PROBLEM: `DOMQUERYMESSAGEFIELDS` / `DOMQUERYBLOCKPROPERTIES` in `js/actors/renderactorprimitives.js` were
frozen with BOUNDARY rows `['ID','OPTIONS']` for the 11 unread-type commands; the receiver declarations read
this pass give different member sets (`renderactorhandlertheme.js:1-48`), so the compile check rejects the
declared-member-backed `minratio` on `verifycontrast` (`blockcompilersblocks.js:276`) and accepts `options`
where the type declares none.

RATIONALE: the row is the addressable contract; a frozen BOUNDARY row is an unverified claim. The measured
declarations decide the row.

INTENDED CHANGE: in `js/actors/renderactorprimitives.js` replace rows:
`optimizecontrast/optimizeharmony/optimizetextvisibility/optimizebuttonvisibility`:
`['ID','THEMESTYLES','OPTIONS']`; `verifycontrast`: `['ID','MINRATIO']`; `verifytextvisibility`: `['ID']`;
`verifybuttonvisibility`: `['ID']`; `verifyharmony`: `['ID','OPTIONS']` (unchanged); `checkfocusvisibility`:
`['ID']`; `palettegenerate`: `['ID','RULESET','OVERRIDES']` (confirmed unchanged). Derive
`DOMQUERYBLOCKPROPERTIES` from the rows by the P12 rule (id unless `idexempt`; plus lowercase of row members the
compiler reads: `themestyles`, `options`, `minratio`, `ruleset`, `overrides`, …): optimize* →
`['id','themestyles','options']`; `verifycontrast` → `['id','minratio']`; `verifytextvisibility`,
`verifybuttonvisibility`, `checkfocusvisibility` → `['id']`; `verifyharmony` → `['id','options']`;
`palettegenerate` → `['id','ruleset','overrides']`. `property` row stays owed until its declaration file is
read (recorded; not changed in this proposal). Parameters: none (table literals only). Precondition: receiver
declarations as read (`renderactorhandlertheme.js:1-48`). Postcondition: for every corrected command the row is
exactly the declared member set restricted to compiler-emitted members; the block-property list equals the
lowercase prefix the compiler reads (`blockcompilersblocks.js:313-364`); compile check passes for a block using
only those properties. Failure modes: a command whose declaration is still unread keeps its row flagged owed.
Mechanical check: read `renderactorprimitives.js` rows against `renderactorhandlertheme.js:1-48`: every
declared member is either in the row or deliberately not compiler-emitted; no `OPTIONS` in a row whose type
does not declare it; `minratio` present in `verifycontrast` block props.

AFFECTED FILES: `js/actors/renderactorprimitives.js` (table rows only; 292 lines current, sha 4f2ae2d8…).
AFFECTED SECTIONS: `DOMQUERYMESSAGEFIELDS` and `DOMQUERYBLOCKPROPERTIES` literals.

RELEVANT TERMS: COMMAND→MEMBER DECLARATION, BLOCK-LEVEL CONTRACT, BOUNDARY ROW, RECEIVER DECLARATION,
PROPERTY→MEMBER MAPPING, ATTRIBUTION.

ACCEPTANCE CRITERIA: (1) for `verifycontrast`, the row is `['ID','MINRATIO']` and the accepted block props are
`['id','minratio']` — mechanically: both literals in the file. (2) for the four `optimize*`, the row contains
`THEMESTYLES` and the accepted props contain `themestyles` — mechanically: literals. (3) no row carries
`OPTIONS` unless its type declares it: read rows vs `renderactorhandlertheme.js` lines 1-48, 1:1 match.
(4) the compile check accepts `{id, minratio}` for a `verifycontrast` block and rejects `options` — mechanically:
membership test of the corrected `DOMQUERYBLOCKPROPERTIES` row.

## TERM INVENTORY

All terms of r4 (§TERM INVENTORY) remain in force; additions:
BOUNDARY ROW (a table row frozen from a mapping rule while the receiver declaration was unread) — carried, now
under I14-I17; RECEIVER DECLARATION (the `messagetype` value a handler file registers for the addressed
message type; e.g. `VERIFYCONTRASTTYPE` `renderactorhandlertheme.js:32-35`); FRAMEWORK TABLE DEFECT (a
materialized contract literal that contradicts a read receiver declaration, I14); OWED ROW (a table row whose
declaration file is still unread, `property`, I17).

## ACCEPTANCE CRITERIA (artefact level)

AC1 Attribution decided from source: framework defect (I14-I16); consumer `minratio` on `verifycontrast` is
backed by `VERIFYCONTRASTTYPE.MINRATIO` and `RENDERHANDLER_VERIFYCONTRAST`. AC2 All 11 BOUNDARY rows audited
against the theme declarations; 10 corrected/confirmed, 1 (`property`) left owed with the read named. AC3 P13
stated with exact corrected literals and mechanical checks.

## REFERENCE INDEX

`js/actors/renderactorhandlertheme.js:1-48,62-148,150-181`; `js/actors/renderactorlegibility.js:1-11`;
`js/actors/renderactorevents.js:1-97`; `js/factory/blockcompilersblocks.js:256-307,313-364`;
`js/actors/renderactorprimitives.js` (tables). `js/actors/renderactorhandlerqueries.js:1-26`;
`js/actors/renderactorhandlersetters.js:34-53`; `js/actors/renderactorrelayout.js:595-599`;
`js/actors/renderactorhandlerlayout.js:1-56,250-255`; `js/actors/renderactorhandlerqueries.js:154-161`.

## FILE CYCLE ORDER

1. `js/actors/renderactorprimitives.js` — P13 table row corrections (only file changed by P13).
2. (owed) read the `PROPERTY` type declaration, then a further pass for that row.
