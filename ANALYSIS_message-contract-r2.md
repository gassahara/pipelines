# ANALYSIS: message-contract-r2

Pass statement. Re-entered ANALYSIS (refinement pass, §1). It verifies against and governs over the predecessor
artefact `ANALYSIS_message-contract.md` (scope `message-contract`): every predecessor proposal is restated whole
below with this pass's citations, ids continue (P1-P10 here; new ids P7-P10 added), and no predecessor proposal
is cited by reference alone. No predecessor was assumed for any id below P1; numbering is continuous with the
predecessor saved in this repository root.

Reads this pass: `js/actors/renderactorrelayout.js` (617 lines, 29210 bytes — previously an owed read, now
closed), `js/actors/renderactorhandlersetters.js` (237 lines, 7852 bytes — previously an owed read, now closed).
Carried read set from the immediately preceding pass of this session (same tree, no source write occurred in
between; this pass wrote only this artefact): `js/actors/mailactor.js` 751/19647, `js/actors/executionactor.js`
689/27214, `js/actors/renderactor.js` 282/9177, `js/actors/renderactorhandlerlayout.js` 654/28741,
`js/actors/renderactorhandlerqueries.js` 278/10171, `js/actors/renderactorprimitives.js` 206/7620,
`js/factory/blockcompilersblocks.js` 648/33226, `js/factory/pipelineorchestration.js` 561/19587,
`js/messagetypes.js` 233/8311, `js/messageregistry.js` 246/7437, `js/bootloader.js` 595/31597.
No instrument scan was run this pass. All reads whole; read partially: none.

Question addressed: is the right paradigm for this error class "define types and parsers for messages" rather
than reliance on object properties? Verdict below, grounded: the defect class is that a message's "type" is a
flat property-name allow-list over an untyped property bag, and every participant (sender builder, validator,
receiver handler) probes object properties instead of consuming a parsed typed value. The answer is yes, with
the correction that the existing type layer is kept as the field-spec substrate and gains a content type and a
parser per message type.

---

## REQUIREMENTS

R1. A message has a declared type name and a declared content type; the content type is the authority the sender
    satisfies and the receiver consumes.
R2. A message is parsed: the parser consumes the flat envelope and produces either a typed content value (every
    declared member validated, recursive for nested content, defaults applied at parse) or a parse failure that
    names the member path, expected type and received value — never a per-field ad-hoc probe inside a handler.
R3. A receiver declares the message types it accepts and the content type each one carries; it does not inspect
    or accept undeclared members of a caller's payload, and adding a key to one caller's payload cannot force a
    receiver declaration change (no coupling).
R4. The sender validates the message it is about to send against the receiver's declared content type before
    dispatch; for a statically known payload (a DOMQUERY block's outbound) the check is at block compile time.
R5. The declared input contract is discoverable before a run: for a (recipient, message type) a consumer can
    obtain the content type's members (name, kind, required/optional, default) — so a pipeline author sees what
    the message must carry.
R6. Handlers consume the parsed content value (the object handed to the handler is the parser's output), not a
    raw property bag with hand-written fallbacks per member.
R7. The policy for a member the content type does not declare is stated once (drop at build, reject at parse, or
    open), not inferred from whether a property happens to be `undefined` at run time.
R8. No regex, no CSS class selectors, flat globals only.

## CONSTRAINTS

C1. Flat globals only, no modules; `js/bootloader.js` `pipelinesmanifest` order governs load order.
C2. Existing spec substrate is kept: `stringtype/numbertype/booleantype/objecttype/arraytype/functiontype/anytype`,
    `optionaltype`, `replyonlytype`, `defaultedtype`, `messagetype(NAME, SPEC)` producing `typename`, `iface`,
    `structure()`, `validate()`, `produce()`, `project()` (`js/messagetypes.js:42-181`); `GETMESSAGETYPE(TYPE)`
    name→type map (`js/messagetypes.js:7-12`); `REGISTERMESSAGETYPE` (`:186-209`).
C3. Recipient registration is `REGISTERACTORMESSAGE(ACTORNAME, TYPEVALUE, HANDLERFN)` storing
    `{type, handler}` in `MAILACTORVOCABULARY[ACTORNAME][TYPE]` (`js/actors/mailactor.js:24,97-111`);
    `RESOLVEHANDLER` and `INVOKEHANDLER` pull the handler and call `EXTRACTPAYLOAD(ACTORNAME, TYPE, MESSAGE)`
    (envelope keys removed, `js/actors/mailactor.js:114-158,124-135`).
C4. Envelope keys are `TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT`
    (`js/actors/mailactor.js:26-34`); `SENDINSTRUCTION` strips them from `PAYLOAD` and copies every other own
    key flat (`:546-556`); validation skips keys whose value is `undefined` (`:76`).
C5. Current validation is closed-world property scanning: `MAILACTORVALIDATE` `:50-92` calls
    `ENTRYTYPE.validate` (kind check per declared field, `js/messagetypes.js:131-151`) then scans own keys for
    absent-from-`iface` (`undeclared`) and `replyonly`. The type check is one level deep: a declared field of
    kind `object` accepts any object (`kindmatches`, `js/messagetypes.js:35-40`).
C6. Predecessor artefacts: `ANALYSIS_message-contract.md` (P1-P6). `MAILACTORVALIDATE`, `MAILACTORINTERFACES`,
    `MAILACTORENVELOPEKEYS` exist in mailactor.js but are absent from its `provides` row
    (`js/bootloader.js:116-121`).
C7. Same field name carries different content types across message types: `SETHTML.VALUE` is `stringtype()`
    (`js/actors/renderactorhandlersetters.js:34-37`), `SETLAYOUT.VALUE` is `objecttype()` (`:50-53`),
    `SETVALUE.VALUE` is `anytype()` (`:46-49`), `RELAYOUT.OPTIONS` is `optionaltype(objecttype())`
    (`js/actors/renderactorrelayout.js:595-599`), `GETLAYOUT` has no `OPTIONS` at all
    (`js/actors/renderactorhandlerqueries.js:13-15`).
C8. The second validator `MESSAGEREGISTRY.validate` (`js/messageregistry.js:190-245`) uses string ifaces with a
    trailing `?` convention — a duplicate vocabulary.

## ISSUES

I1 (union payload vs per-message type — carried, re-verified). `js/factory/blockcompilersblocks.js:325-355`
    builds one `outbound` object for all DOMQUERY commands (18 always-assigned keys incl. `OPTIONS` at `:343`,
    plus `SHAPE/VIEWPORT/HEIGHT` for `panelayout` `:345-351` and `RULESET/OVERRIDES` for `palettegenerate`
    `:352-355`) and sends it under any of ~35 `RENDERACTOR` types selected at `:280-323` (`:357`). The receiver
    types are per-command: `GETLAYOUT` `{ID}` (`js/actors/renderactorhandlerqueries.js:13-15`), `SETLAYOUT`
    `{ID, VALUE}` (`js/actors/renderactorhandlersetters.js:50-53`), `RELAYOUT` `{ID, OPTIONS?, VIEWPORT?}`
    (`js/actors/renderactorrelayout.js:595-599`), `CHECKOVERFLOW` `{ID, OPTIONS?}`
    (`js/actors/renderactorhandlerlayout.js:1-4`). Any defined key the addressed type does not declare is
    rejected at `js/actors/mailactor.js:72-89`, thrown at `:560-562`. The value-dependence of the throw
    (`undefined` skipped, `:76`) means the same block passes or fails with different resolved property values.
I2 (error is under-informative — carried). Throw text is only `undeclared fields: <names>` (`:88`); neither
    `structure()` (`js/messagetypes.js:116-129`) nor `iface` (`:97-101`) is quoted; the type name, expected
    required/optional/reply-only sets and received keys are not in the message.
I3 (validation gate conditional on recipient iface map — carried). `SENDINSTRUCTION` validates only when
    `MAILACTORINTERFACES(RECIPIENT)` is non-empty (`js/actors/mailactor.js:558-563`); consumers without iface map
    throw `no-interface-for-recipient` (`:564-567`); no-interface recipients skip validation; stored messages are
    re-validated at consume (`:701-706`).
I4 (name collision — carried). `properties.options` resolved as path accessor
    (`js/factory/blockcompilersblocks.js:269-272`) → `outbound.OPTIONS` (`:343`) for every command; `OPTIONS` is
    a declared member only on check/correct (`js/actors/renderactorhandlerlayout.js:1-40`), `RELAYOUT`
    (`js/actors/renderactorrelayout.js:597`), `PALETTEGENERATE`? (declaration in animation/theme file, unread) —
    not on `GETLAYOUT`, `SETLAYOUT`, `SETSTYLE`, `SETHTML`, `SETVALUE`, `GETELEMENTS`, `PROPERTY`.
I5 (two validators — carried). `MESSAGEREGISTRY.validate` (`js/messageregistry.js:190-245`) vs
    `MAILACTORVALIDATE` (`js/actors/mailactor.js:50-92`): two iface vocabularies for one concept.
I6 (sender knows names only — carried). Compiler passes `RNAMES.*` strings (`blockcompilersblocks.js:278-323`);
    `SENDINSTRUCTION` accepts type values but receives strings (`mailactor.js:535-541`); validation resolves
    vocab entry first, global type second (`:58-65`).
I7 (attribution — carried, narrowed). Defect is sender-side: union builder at `blockcompilersblocks.js:325-357`
    emits members the addressed receiver types do not declare; receiver declarations are per-command. New this
    pass: of the layout family, `RELAYOUT` DOES declare `OPTIONS` (`renderactorrelayout.js:595-599`) and
    `VIEWPORT`; `GETLAYOUT` (`renderactorhandlerqueries.js:13-15`) and `SETLAYOUT`
    (`renderactorhandlersetters.js:50-53`) do NOT. The element `layout_apply_read` is defined in a pipeline
    program outside this repository, so which type it addresses is not established here; the failing command is
    one of the DOMQUERY `switch` names whose type lacks `OPTIONS` (candidates named: `getlayout`, `setlayout`,
    `setstyle`, `setposition`, `sethtml`, `setvalue`, `property`, `getelements`, `gethtml`, ...).
I8 (the type is a property allow-list, not a content type). A `messagetype` iface maps field name → flat kind
    (`string|number|boolean|object|array|function|any`; `js/messagetypes.js:25-48,97-101`). `kindmatches` is one
    level deep (`:35-40`): `OPTIONS: optionaltype(objecttype())` accepts any object; `VALUE` is `string` in one
    type and `object`/`any` in another (`renderactorhandlersetters.js:34-53`). There is no declared shape for
    the content of `OPTIONS`, `CENSUS`, `RULES`, `VIEWPORT`, `STYLES`, `PROPS` — the validator cannot check
    them, and each handler re-derives the shape by probing properties.
I9 (handlers parse by probing properties). `RENDERHANDLER_CHECKOVERFLOW` reads
    `var OPTS = ARGS.OPTIONS || {}; var VW = (typeof OPTS.viewportwidth === 'number' && ...) ? ... :
    SUDETECTVIEWPORTWIDTH();` and `OPTS.containerwidths || {}` (`js/actors/renderactorhandlerlayout.js:86-91`);
    `RENDERHANDLER_RELAYOUT` reads `ARGS.OPTIONS || {}` and `ARGS.VIEWPORT` (`renderactorrelayout.js:604-607`);
    `applystylemap` copies arbitrary keys of a `MAP` object into `EL.style` or `EL` (`renderactorhandlersetters.js:136-139`);
    `RENDERHANDLER_PANELLAYOUT` reads `ARGS.VIEWPORT || {}` then checks `VIEWPORT.VIEWPORTWIDTH` type
    (`renderactorhandlerlayout.js:192-194`). Defaults and coercions are duplicated per handler; `undefined` vs
    wrong type vs absent is not distinguishable in the message contract.
I10 (sender payload is the same kind of bag). `outbound` is one property object (`blockcompilersblocks.js:325-355`);
    `SENDINSTRUCTION` spreads it (`mailactor.js:547-554`); `EXTRACTPAYLOAD` projects it back to declared keys
    for the handler (`:124-135`). No participant ever holds a value whose type is "the content of message X".

## DEPENDENCIES

D1. `js/messagetypes.js` (manifest 25-30): spec constructors, `messagetype`, `REGISTERMESSAGETYPE`,
    `GETMESSAGETYPE`; `structure()`, `validate()`, `produce()`, `project()`.
D2. `js/actors/actorcore.js` (manifest 50-82): `ACTORCONSUMERS`, dispatch, `ENSUREENVSLICE`, `GETACTORSTATE`.
D3. `js/actors/mailactor.js` (manifest 116-121): `SENDINSTRUCTION`, `REGISTERACTORMESSAGE`, `RESOLVEHANDLER`,
    `INVOKEHANDLER`, `EXTRACTPAYLOAD`, `MAILACTORVALIDATE`, `MAILACTORINTERFACES`, `MAILACTORVOCABULARY`,
    `MAILACTORENVELOPEKEYS`; provides row lists only the first eight names.
D4. `js/factory/pipelineorchestration.js:1-54` (`exchange`, `sendandawait`) — caller path of the failing send.
D5. Receiver declaration files and their types: `renderactorhandlerqueries.js:1-26` (`GETHTML`,
    `GETVALUE`, `GETSTYLE`, `GETPOSITION`, `GETLAYOUT`, `GETVIEWPORT`, `GETSCREEN`, `MATCHMEDIA`,
    `GETBODYHTML`, `GETELEMENTS`), `renderactorhandlersetters.js:1-56` (`RENDER`, `CLEAR`, `HTML`, `REMOVE`,
    `SETSTYLES`, `SETATTR`, `TOGGLECLASS`, `SETHTML`, `SETPOSITION`, `SETSTYLE`, `SETVALUE`, `SETLAYOUT`,
    `RESTOREBODYHTML`), `renderactorhandlerlayout.js:1-56,250-255` (`CHECK*`, `CORRECT*`, `REWRITESTYLEATTRS`,
    `CONSOLIDATESTYLES`, `PANELAYOUT`, `LAYOUTRECTIFY`), `renderactorrelayout.js:595-599` (`RELAYOUT`),
    `renderactorhandlerqueries.js:154-161` (`ELEMENTCENSUS`), `renderactorhandlerlayout.js:250` etc.
D6. `js/factory/blockcompilersblocks.js` (manifest 296-300): DOMQUERY compiler `:210-398`.
D7. `js/bootloader.js`: manifest order and `provides` rows `:1-467`, `checkexistence` `:473-480`.

## AFFECTED FILES

Read set (whole files, numbers from the read tool's report):

| path | lines | bytes | pass |
|---|---|---|---|
| js/actors/renderactorrelayout.js | 617 | 29210 | r2 |
| js/actors/renderactorhandlersetters.js | 237 | 7852 | r2 |
| js/actors/mailactor.js | 751 | 19647 | p1 (carried) |
| js/actors/executionactor.js | 689 | 27214 | p1 (carried) |
| js/actors/renderactor.js | 282 | 9177 | p1 (carried) |
| js/actors/renderactorhandlerlayout.js | 654 | 28741 | p1 (carried) |
| js/actors/renderactorhandlerqueries.js | 278 | 10171 | p1 (carried) |
| js/actors/renderactorprimitives.js | 206 | 7620 | p1 (carried) |
| js/factory/blockcompilersblocks.js | 648 | 33226 | p1 (carried) |
| js/factory/pipelineorchestration.js | 561 | 19587 | p1 (carried) |
| js/messagetypes.js | 233 | 8311 | p1 (carried) |
| js/messageregistry.js | 246 | 7437 | p1 (carried) |
| js/bootloader.js | 595 | 31597 | p1 (carried) |

read partially: none. Probed and absent in predecessor (not re-probed): `index.html`, `ARCHITECTURE.md`,
`js/actors/renderactor_types.js`, `js/messagetype.js`.

Owed reads still open: `js/actors/renderactorhandleranimation.js` / `renderactorhandlercontainers.js` /
`renderactorhandlertheme.js` / `renderactorlegibility.js` (declarations of `PALETTEGENERATE`,
`OPTIMIZECONTRAST`, `PANELBUILD`, `MODALFORM`, etc.); the pipeline program defining element
`layout_apply_read` (outside this repository).

## WORK ITEMS

W1 (refined). OPTIONS contract for the layout DOMQUERY commands: `RELAYOUT` declares `OPTIONS` and `VIEWPORT`
    (`renderactorrelayout.js:595-599`); `GETLAYOUT` (`renderactorhandlerqueries.js:13-15`) and `SETLAYOUT`
    (`renderactorhandlersetters.js:50-53`) do not. Either those types add `OPTIONS: optionaltype(objecttype())`
    or the DOMQUERY compiler stops placing `OPTIONS` on their payload. Still a user decision; the r2 proposals
    make the failure legible and prevent drift.
W2. Close the remaining owed reads (D above) before FORMALIZATION so the per-command content-type table is complete.
W3. Reconcile or retire `MESSAGEREGISTRY.validate` (I5).
W4. Decide the unknown-member policy (P7/P10): drop-at-build (default), reject-at-parse, or open content type.

## PROPOSALS

### P1 — Structured validation/parse result with expected structure

ID: P1

PROBLEM: `MAILACTORVALIDATE` returns `{valid, error, type}` with a flat string (`js/actors/mailactor.js:50-92`,
throw `:560-562`); the message names neither recipient type nor declared members — the reported
`undeclared fields: OPTIONS` is this case.

RATIONALE: the type value already carries `structure()` (`js/messagetypes.js:116-129`) and `iface` (`:97-101`);
the result discards them.

INTENDED CHANGE: in `js/actors/mailactor.js`, `MAILACTORVALIDATE(ACTORNAME, MESSAGE)` (or its parser successor,
P8) returns
`{valid: boolean, error: string|null, type: string|null, recipient: string, reason: string|null,
received: string[], missing: string[], undeclared: string[], replyonly: string[],
expected: {name, required, optional, replyonly}|null, path: string|null, expectedkind: string|null}`.
`reason` ∈ {`not-an-object`,`missing-type`,`unknown-type`,`field-type`,`reply-only`,`undeclared`,`nested`}.
`expected` = `ENTRYTYPE.structure()` (same object, not retyped); `path` = member path for nested failures
(P7/P8); `error` keeps a human sentence quoting recipient, type, reason, offending member(s) and the expected
required/optional lists. Precondition: type resolved (recipient vocab first, global second). Postcondition:
`valid === true` ⇒ all arrays empty and `reason === null`; every `valid === false` has `reason` and at least one
of `missing/undeclared/replyonly/path`. No throw. Mechanical check: return literal in the function contains the
eleven keys; throw site quotes `VALIDATION.error`.

AFFECTED FILES: `js/actors/mailactor.js` (manifest row 116-121). AFFECTED SECTIONS: `:50-92`, `:558-567`.

RELEVANT TERMS: VALIDATION RESULT, REASON, PATH, EXPECTED STRUCTURE, REQUIRED/OPTIONAL/REPLY-ONLY FIELD,
UNDECLARED FIELD, MISSING FIELD.

ACCEPTANCE CRITERIA: (1) `reason` literal set equals the seven names. (2) `expected` assigned from
`ENTRYTYPE.structure()`. (3) `error` is string|null for all inputs.

### P2 — Sender payload built through the declared type

ID: P2

PROBLEM: `SENDINSTRUCTION` spreads every own key of `PAYLOAD` (`mailactor.js:547-554`); validation rejects any
defined key not in the addressed iface (`:72-89`); `project`/`produce` (`messagetypes.js:153-181`) are never
called on the send path; the DOMQUERY union bag (`blockcompilersblocks.js:325-357`) therefore reaches the
validator intact.

RATIONALE: the receiver's declaration is the contract; the sender constructs through it and cannot break a type
by carrying an extra key.

INTENDED CHANGE: add `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` in `js/actors/mailactor.js` after
`MAILACTORVALIDATE`; returns `{TYPE: string, PAYLOAD: object}`. Parameters: `ACTORNAME` string required;
`TYPEARG` type value or non-empty string required; `PAYLOAD` object optional. Resolve type as P1; when resolved,
`PAYLOAD` = `ENTRYTYPE.project(PAYLOAD)` minus envelope keys (`MAILACTORENVELOPEKEYS`, `:26-34`); unresolved →
`PAYLOAD` copied minus envelope keys (existing unknown-type / no-interface errors still fire at `:560-567`).
`SENDINSTRUCTION` assembles `FLATMESSAGE` from `MAILACTORBUILD` output (`:546-556` becomes build + envelope).
Precondition: `GETMESSAGETYPE` loaded before mailactor. Postcondition: on a resolved type, no non-envelope key
of `FLATMESSAGE` is absent from `iface`. Failure modes unchanged (`:539`, `:543`). Mechanical check: read
`mailactor.js:529-567`; assert `MAILACTORBUILD` is called and no `Object.keys(PAYLOAD)` loop remains outside it.

AFFECTED FILES: `js/actors/mailactor.js`; `js/bootloader.js` provides (P4). AFFECTED SECTIONS: `:50-92`, new
function, `:529-567`.

RELEVANT TERMS: SENDER BUILD, PROJECTION, DECLARED FIELD, ENVELOPE KEY, RESOLVED/UNRESOLVED TYPE, STRIPPING
POLICY.

ACCEPTANCE CRITERIA: (1) undeclared defined key absent from `FLATMESSAGE` — `MAILACTORBUILD` calls
`ENTRYTYPE.project`. (2) missing required declared key still surfaces as `field-type`/missing. (3) unknown type
name still throws at `:539`. (4) a `GETLAYOUT` build of the predecessor union object leaves only `ID` + envelope
keys (`renderactorhandlerqueries.js:13-15`).

### P3 — Per-command DOMQUERY message contract, checked at compile time

ID: P3

PROBLEM: DOMQUERY selects its message type by `switch` on `command.COMMAND` (`blockcompilersblocks.js:280-323`)
and builds one undeclared union payload (`:325-355`); nothing checks the emitted members against the selected
type's declaration, so mismatch appears at instance send time. `VALIDATEDOMQUERYCOMMAND`
(`renderactorprimitives.js:48-78`) already validates command and property presence at compile.

RATIONALE: the contract has two halves — receiver declaration (`messagetype` iface/content type) and sender
emitted member set; the sender half must be a declared table keyed by command to be checkable before a run.

INTENDED CHANGE: add frozen `DOMQUERYMESSAGEFIELDS` in `js/actors/renderactorprimitives.js` after
`DOMQUERYCOMMANDREGISTRY` (`:1-46`): command (lowercase) → array of message member names that command emits,
derived per command from existing rules: `getlayout/gethtml/getstyle/getposition/getvalue/getbodyhtml/
getviewport/getscreen/matchmedia`: `['ID']` (+`QUERY` for matchmedia); `sethtml/setposition/setstyle/setvalue/
setlayout`: `['ID','VALUE']`; `toggleclass`: `['ID','CLASSNAME','FORCE']`; `property`: `['ID','NAME','ARGUMENTS']`;
`getelements`: `['ID','TAGNAME','LIMIT']`; `check*/correct*`, `verify*`, `optimize*`: `['ID','OPTIONS']`;
`rewritestyleattrs`: `['ID','RULES','AXES']`; `consolidatestyles`: `['ID','SAFEPROPS']`;
`panelayout`: `['ID','SHAPE','VIEWPORT','HEIGHT','FORCE']`; `palettegenerate`: `['RULESET','OVERRIDES']`;
`relayout`: `['ID','OPTIONS','VIEWPORT']` (matches `renderactorrelayout.js:595-599`); `canonical`:
`['VALUES','FORMAT']` (writer path, unchanged). Then in `compilers[blocktypes.domquery]`
(`blockcompilersblocks.js:210-398`), compile-time check before `return wrapcompiledfn` (`:397`): resolve
`GETMESSAGETYPE(msgtype)`; every table member must be a key of the type's `iface`; every `structure().required`
key must be in the table; violation → `Error` naming command, type, required list, offending keys, with
`diagnostic = {KIND: 'domquery-message-contract', CMD, TYPE, REQUIRED, MISSING, UNDECLARED}`. Runtime `outbound`
(`:325-355`) is built from the table row only (no union bag). Precondition: `GETMESSAGETYPE` loaded before
`blockcompilersblocks.js` (manifest rows 25-30, 116-121 precede 296-300). Postcondition: every DOMQUERY send's
member set is a declared subset of the addressed type; violations fail at block compile. Failure modes:
`domquery-message-contract`; unresolvable type name → same error naming the name. Mechanical check: table has
one entry per name in `DOMQUERYCOMMANDREGISTRY.messages`; `outbound` assignments gated by table rows.

AFFECTED FILES: `js/actors/renderactorprimitives.js` (manifest 151-155; table),
`js/factory/blockcompilersblocks.js` (manifest 296-300). AFFECTED SECTIONS: `renderactorprimitives.js:1-46`;
`blockcompilersblocks.js:210-398,325-357`.

RELEVANT TERMS: COMMAND→MESSAGE-TYPE SELECTION, COMMAND→MEMBER DECLARATION, COMPILE-TIME CONTRACT CHECK,
CONTRACT DIAGNOSTIC, PAYLOAD MEMBER SET.

ACCEPTANCE CRITERIA: (1) mismatched command fails compile with
`diagnostic.KIND === 'domquery-message-contract'`. (2) `DOMQUERYMESSAGEFIELDS` key set equals registry message
list. (3) no `outbound` key outside the row (`:325-355`).

### P4 — Receiver interface exported as the contract surface

ID: P4

PROBLEM: `MAILACTORINTERFACES`/`MAILACTORVALIDATE` (`mailactor.js:38-92`) are missing from the `provides` row
(`bootloader.js:116-121`); a consumer cannot read a recipient type's declared input before sending; the author
learns the shape from the throw.

RATIONALE: "the receiver type makes clear what the sender must input" is an export question; `structure()` and
`iface` are already the specification.

INTENDED CHANGE: add `MAILACTORINTERFACE(ACTORNAME, TYPE)` after `MAILACTORINTERFACES` (`mailactor.js:45`):
returns `ENTRYTYPE.structure()` (from P7 content type when present, else the messagetype value) or `null`; no
throw. Extend `js/bootloader.js:116-121` provides with `'MAILACTORVALIDATE','MAILACTORINTERFACES',
'MAILACTORENVELOPEKEYS','MAILACTORBUILD','MAILACTORINTERFACE'`. Precondition: type resolved by same resolver
(P5). Postcondition: consumer receives the exact structure the parser/validator uses (no copy).
Failure modes: unregistered / wrong arg types → `null`. Mechanical check: five names present in provides;
function returns `structure()`.

AFFECTED FILES: `js/actors/mailactor.js`, `js/bootloader.js`. AFFECTED SECTIONS: `mailactor.js:38-46`,
`bootloader.js:116-121`.

RELEVANT TERMS: RECIPIENT INTERFACE MAP, TYPE STRUCTURE, EXPORTED CONTRACT.

ACCEPTANCE CRITERIA: (1) `checkexistence` (`bootloader.js:473-480`) covers the five names. (2)
`MAILACTORINTERFACE` body returns `structure()`.

### P5 — One type authority for resolution

ID: P5

PROBLEM: callers pass type-name strings (`blockcompilersblocks.js:278-323,357`; `executionactor.js:644-658`);
`SENDINSTRUCTION` accepts type values (`mailactor.js:535-541`); validation resolves vocab entry first then global
type (`:58-65`); a second string-spec validator exists (`messageregistry.js:190-245`).

RATIONALE: type declared once (`messagetype`), registered once (`REGISTERMESSAGETYPE`), bound once
(`REGISTERACTORMESSAGE`); validation and parsing must read one resolved type value.

INTENDED CHANGE: add `MAILACTORRESOLVETYPE(ACTORNAME, TYPE)` in `mailactor.js` (returns the bound type value
from `MAILACTORVOCABULARY[ACTORNAME][TYPE].type`, else `GETMESSAGETYPE(TYPE)`, else `null`); `MAILACTORVALIDATE`,
`MAILACTORINTERFACES`, `MAILACTORINTERFACE`, `MAILACTORBUILD` and the parser (P8) call it;
`SENDINSTRUCTION` normalises `TYPEARG` to the resolved type value when registered; annotate
`MESSAGEREGISTRY.validate` as superseded in one comment line (`messageregistry.js:163-245`), behaviour untouched.
Precondition: `GETMESSAGETYPE` loaded. Postcondition: all readers use the same type value per
`(ACTORNAME, TYPE)`. Mechanical check: one resolver definition; its name appears in the five readers.

AFFECTED FILES: `js/actors/mailactor.js`, `js/messageregistry.js`. AFFECTED SECTIONS: `mailactor.js:38-92,
529-567`; `messageregistry.js:190-245` (comment).

RELEVANT TERMS: TYPE RESOLUTION, REGISTERED TYPE VALUE, VOCABULARY ENTRY, GLOBAL REGISTRY, SUPERSEDED VALIDATOR.

ACCEPTANCE CRITERIA: (1) `MAILACTORRESOLVETYPE` defined and called by the readers. (2) `MESSAGEREGISTRY.validate`
body unchanged except the comment.

### P6 — Stated policy for undeclared members at the boundary

ID: P6

PROBLEM: current policy "reject any defined undeclared member at send" (`mailactor.js:72-89`) applied to a union
sender; undefined members skipped (`:76`); the throw is value-dependent, not contract-dependent.

RATIONALE: coupling is removed by sender build (P2) + declared parse policy (P7/P8/P10), stated once.

INTENDED CHANGE: in `mailactor.js` at the top of `MAILACTORVALIDATE` (or parser, P8), state the three-case
policy comment: (a) member outside content type with value `undefined` → ignored (retain `:76`); (b) member
outside content type with defined value → `undeclared` failure (retain `:78-89`), sender expected to build via
`MAILACTORBUILD`; (c) declared required member absent/null → `missing`/`field-type` (retain
`messagetypes.js:131-151`). No behavioural change beyond P1/P2/P8. Mechanical check: comment and checks agree
line for line.

AFFECTED FILES: `js/actors/mailactor.js`. AFFECTED SECTIONS: `:50-92`.

RELEVANT TERMS: UNDECLARED MEMBER POLICY, UNDEFINED SKIP, DECLARED PRESENCE, BOUNDARY POLICY.

ACCEPTANCE CRITERIA: (1) comment names the three cases. (2) `MAILACTORVALIDATE` behaviour unchanged by P6 alone.

### P7 — Content types: typed payload variants with nested members and parse-time defaults

ID: P7

PROBLEM: a message type's iface is a flat property allow-list (`messagetypes.js:25-48,97-101`); `OPTIONS`,
`CENSUS`, `RULES`, `VIEWPORT`, `STYLES`, `PROPS` are declared as bare `objecttype()`; the validator cannot see
inside them (`kindmatches`, `:35-40`), the same member name has different content types per message
(`renderactorhandlersetters.js:34-53`), and defaults live in handlers (`renderactorhandlerlayout.js:86-91`).

RATIONALE: a message's content is a type, not an open object. Declaring the content type (nested member specs
with kinds, optionality, required/optional/default, nested content types) makes the shape checkable by a parser
and makes the input contract visible (R5). This is the types-and-parsers paradigm replacing property probing.

INTENDED CHANGE: in `js/messagetypes.js`, add content-type constructors next to the existing spec constructors:
`objecttype(MEMBERS)` where `MEMBERS` is an object of `name → spec` (existing spec constructors reused; a spec
gains `members: MEMBERS|null`, `closed: boolean` default `true` for declared member maps); `arraytype(ITEMSPEC)`
gains `items: ITEMSPEC|null`; `messagetype(NAME, SPEC)` unchanged in signature; each `iface[K]` entry carries
`members`/`items` where declared; `kindmatches(VALUE, KIND, SPEC)` extended to recurse when `SPEC.members` or
`SPEC.items` is present; `structure()` returns for each member `{name, required, optional, replyonly, default,
kind, members?, items?}` (recursive). Precondition: existing no-argument `objecttype()`/`arraytype()` calls
stay legal and mean "any object/array" (backward compatible; `closed` only applies when `members` given).
Postcondition: any message type may be re-declared with a nested content type without changing `messagetype`'s
call shape; `structure()` exposes the nested shape to P4 and the parser (P8). Failure modes:
constructor throws on a member map entry that is not a spec object (same guard style as `:88-95`).
Mechanical check: read `js/messagetypes.js`; assert `objecttype` accepts an optional member map and `structure()`
emits nested members.

AFFECTED FILES: `js/messagetypes.js` (manifest 25-30). AFFECTED SECTIONS: `:42-48` (constructors), `:35-40`
(`kindmatches`), `:79-101` (`messagetype` iface build), `:116-151` (`structure`/`validate`).

RELEVANT TERMS: CONTENT TYPE, MEMBER SPEC, NESTED CONTENT TYPE, CLOSED/OPEN CONTENT TYPE, MEMBER DEFAULT,
MEMBER PATH, STRUCTURE.

ACCEPTANCE CRITERIA: (1) `messagetype('T', {ID: stringtype(), OPTIONS: optionaltype(objecttype({minfill:
optionaltype(numbertype())}))})` constructs and `structure()` reports `OPTIONS` with member `minfill`. (2)
existing call `optionaltype(objecttype())` still valid and `members === null`. (3) `kindmatches` rejects
`{minfill: 'x'}` when the member spec is `numbertype()` — mechanically: recursion branch present.

### P8 — Parser per message type producing typed content or a parse failure

ID: P8

PROBLEM: validation checks kinds one level deep and allows anything inside `object` members
(`messagetypes.js:35-40,131-151`); handlers coerce and default members themselves
(`renderactorhandlerlayout.js:86-91`; `renderactorrelayout.js:604-607`); there is no function that turns a flat
message into a typed content value with defaults applied and unknown members resolved by declared policy.

RATIONALE: a parser is the single place where the message's declared content type is enforced and where a
value of that type comes into existence. Sender (P2/P3), send boundary (P10) and handler input (P9) consume the
same parser output; no property probing remains, and failures are structured by path.

INTENDED CHANGE: add `MAILPARSE(ACTORNAME, TYPEARG, MESSAGE)` in `js/messagetypes.js` (or `mailactor.js`, chosen:
`js/messagetypes.js` so block compile can call it without mailactor; it takes an explicit resolved type value):
signature `MAILPARSE(TYPEVALUE, SOURCE)` → `{ok: boolean, value: object|null, error: {reason, path, expected,
received}|null}`. Parameters: `TYPEVALUE` type value required; `SOURCE` object required (flat message or
payload). Behaviour: envelope keys (`TYPE,SENDER,TAG,RECIPIENT,WAITMODE,RESPONSESPEC,CONTEXT` — constant
declared in `js/messagetypes.js` as `MESSAGEENVELOPEKEYS`, single copy) are excluded; for each iface member:
absent/null and optional → omitted (or `defaultvalue` if present); absent/null and required → failure
`{reason:'missing', path: member}`; wrong outer kind → `{reason:'kind', path, expected: kind, received:
typeof}`; nested member object → recurse with path `OPTIONS.minfill`; array item spec → recurse with path
`RULES[2]`; declared `replyonly` member present → `{reason:'reply-only', path}`; defined non-envelope member not
in iface → policy (P6: `{reason:'undeclared', path}`); returns `value` = object with only declared members,
defaults applied and nested content normalised. Precondition: `TYPEVALUE.iface` exists. Postcondition:
`ok === true` ⇒ `value` has no key outside `iface`, every member matches its spec recursively, `error === null`;
`ok === false` ⇒ `value === null` and `error` carries `reason` and `path`. No throw. Mechanical check: function
exists; recursion present for `members` and `items`; path concatenation uses `.` and `[i]`; no regex.

AFFECTED FILES: `js/messagetypes.js` (manifest 25-30) — provides row in `js/bootloader.js:25-30` gains
`MAILPARSE`, `MESSAGEENVELOPEKEYS`. AFFECTED SECTIONS: new functions after `kindmatches`/constructors;
`messagetypes.js:35-48,174-181`.

RELEVANT TERMS: PARSER, PARSE RESULT, PARSE FAILURE, MEMBER PATH, PARSE-TIME DEFAULT, ENVELOPE KEY SET,
UNKNOWN-MEMBER POLICY, TYPED CONTENT VALUE.

ACCEPTANCE CRITERIA: (1) parse success value contains only declared members — mechanically: key loop bounded by
`Object.keys(iface)`. (2) parse failure for a nested wrong kind carries path `OPTIONS.minfill` (dotted) —
mechanically: path join recursion. (3) parse failure for missing required carries `reason:'missing'` and the
member name. (4) parse does not mutate `SOURCE` — mechanically: output object built new at each level.

### P9 — Receiver consumes the parsed content value (declaration binds content type)

ID: P9

PROBLEM: `INVOKEHANDLER` extracts a raw projected object (`mailactor.js:124-135,152-153`); every handler probes
members and re-derives defaults (`renderactorhandlerlayout.js:86-91,192-194`;
`renderactorrelayout.js:604-607`; `renderactorhandlersetters.js:136-139`). `REGISTERACTORMESSAGE` binds only a
type value and handler (`:97-111`) with no parse step; a receiver's accepted input shape is not enforced at
dispatch.

RATIONALE: the receiver's declaration should be "message type → content type + handler taking the parsed
content". Handlers keep `(ENV, ARGS)` — no signature change — but `ARGS` is the parser output, so defaults and
coercions leave the handlers.

INTENDED CHANGE: in `js/actors/mailactor.js` `INVOKEHANDLER`: before calling the handler, resolve the bound
type (P5) and call `MAILPARSE(TYPEVALUE, EXTRACTPAYLOAD(ACTORNAME, TYPE, MESSAGE))`; on `ok === false` return
`{matched: true, result: {RESPONSE: {ERROR: 'message parse failed', DIAGNOSTIC: error}}, parsefailed: true}` and
do not call the handler; on `ok === true` call `HANDLER(ENV, parsed.value)`. `EXTRACTPAYLOAD` keeps its
envelope-stripping role (or is folded into the parser's envelope constant). Existing handlers remain valid
because field names are unchanged and parse applies the declared optional/default semantics; handlers that
still write `ARGS.X || default` remain correct (the default now duplicates a declared default, removed as a
follow-up edit per handler, not part of this proposal's acceptance). Precondition: P7/P8 landed. Postcondition:
a handler is called only with a value conforming to its type's content type; a parse failure is returned to the
dispatcher as a structured result, not thrown. Failure modes: `parsefailed` result shape as above. Mechanical
check: read `mailactor.js:140-158`; assert `MAILPARSE` is called before `HANDLER` and its failure branch
precedes the call.

AFFECTED FILES: `js/actors/mailactor.js` (manifest 116-121); `js/bootloader.js` provides for
`MAILPARSE`/`MESSAGEENVELOPEKEYS` (P8). AFFECTED SECTIONS: `:124-158`.

RELEVANT TERMS: HANDLER INPUT, PARSED CONTENT, PARSE-FAILED RESULT, RECEIVER CONTRACT, TYPE RESOLUTION,
EXTRACT PAYLOAD.

ACCEPTANCE CRITERIA: (1) no handler call when parse fails — mechanically: the failure `return` precedes the
`HANDLER(ENV, ...)` call in `INVOKEHANDLER`. (2) handler receives `parsed.value` — mechanically: the call passes
that variable. (3) handler signature `(ENV, ARGS)` unchanged in every registered handler — read the
`REGISTERACTORMESSAGE` rows.

### P10 — Send path validates by parsing (parse is the check at the boundary)

ID: P10

PROBLEM: `SENDINSTRUCTION` validates by property scanning (`mailactor.js:558-567` calling
`MAILACTORVALIDATE` `:50-92`); validate and handler extraction use different routines (`messagetypes.js:131-151`
vs `EXTRACTPAYLOAD` `:124-135`); a message can pass validation and still reach a handler with a member shape
the handler cannot use (any object passes `objecttype()`).

RATIONALE: one parse per message type is the single authority for "what does this message contain"; the send
boundary and the handler input then cannot disagree.

INTENDED CHANGE: in `SENDINSTRUCTION` (`mailactor.js:529-567`), replace the validation block with: resolve type
(P5); if resolved, `var PARSED = MAILPARSE(TYPEVALUE, FLATMESSAGE)`; if `PARSED.ok !== true` throw
`new Error('[MAILACTOR] Message validation failed for ' + RECIPIENT + ': ' + PARSED.error.reason + ' at ' +
PARSED.error.path + ' (type ' + TYPE + (PARSED.error.expected ? ', expected ' + PARSED.error.expected : '') +
')')` with `diagnostic = {KIND: 'mailactor-message-invalid', RECIPIENT, TYPE, ERROR: PARSED.error,
EXPECTED: TYPEVALUE.structure()}`; if not resolved, keep existing error paths (`:560-567`). Keep the
`MAILACTORVALIDATE` name as a thin wrapper over `MAILPARSE` so existing callers (consume-time `:701-706`) and
external callers keep working; consume-time validation also switches to the parser result. Precondition:
P7/P8 landed. Postcondition: send-time and consume-time checks are the same parser; the thrown message names
recipient, type, reason, path and expected kind; `diagnostic.EXPECTED` carries the structure. Mechanical check:
read `mailactor.js:558-567`; assert parse call and throw literal include `PARSED.error.reason/path` and
`TYPEVALUE.structure()`; read `:694-713`; assert same parser.

AFFECTED FILES: `js/actors/mailactor.js`. AFFECTED SECTIONS: `:50-92` (wrapper), `:529-567`, `:694-713`.

RELEVANT TERMS: SEND-TIME PARSE, PARSE FAILURE, DIAGNOSTIC, EXPECTED STRUCTURE, CONSUME-TIME PARSE,
VALIDATION WRAPPER.

ACCEPTANCE CRITERIA: (1) send-time failure message contains recipient, type, `error.reason`, `error.path` —
mechanically: concatenation present in the throw line. (2) `MAILACTORVALIDATE` delegates to `MAILPARSE`
(mechanical: its body calls it). (3) unknown-type and no-interface errors unchanged (`:539`, `:564-567`).

## TERM INVENTORY

| term | definition | home |
|---|---|---|
| MESSAGE TYPE | named declaration `messagetype(NAME, SPEC)`; attached to recipient via `REGISTERACTORMESSAGE` | `js/messagetypes.js:79-111`; `js/actors/mailactor.js:97-111` |
| MESSAGE TYPE VALUE | function object with `typename`, `iface`, `structure`, `validate`, `produce`, `project` | `js/messagetypes.js:113-183` |
| IFACE | field map of one type: member name → spec | `js/messagetypes.js:97-101` |
| FIELD SPEC / KIND | `{kind, optional, replyonly, defaultvalue}` where `kind` ∈ string, number, boolean, object, array, function, any | `js/messagetypes.js:25-48` |
| CONTENT TYPE | the declared shape of the message's non-envelope content: member map with kinds, optionality, defaults, nested member/array-item types (P7) | P7; `js/messagetypes.js` |
| MEMBER SPEC | one member of a content type (name, kind, optional, required, replyonly, default, members/items) | P7 |
| NESTED CONTENT TYPE | members/items of an `objecttype(MEMBERS)`/`arraytype(ITEMSPEC)` member | P7 |
| CLOSED / OPEN CONTENT TYPE | closed: a defined member not in the member map is `undeclared`; open: accepted. Default closed | P7/P6 |
| MEMBER DEFAULT | `defaultvalue` applied by the parser at parse time | `js/messagetypes.js:70-78,153-172`; P7/P8 |
| MEMBER PATH | dotted/indexed location of a parse failure (`OPTIONS.minfill`, `RULES[2]`) | P8 |
| ENVELOPE KEY | `TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT` | `js/actors/mailactor.js:26-34` |
| ENVELOPE KEY SET | single copy shared by mailactor and parser (`MESSAGEENVELOPEKEYS`) | P8 |
| PAYLOAD / FLAT MESSAGE | sender payload spread onto the flat message (envelope + declared members) | `js/actors/mailactor.js:546-556` |
| DECLARED MEMBER | key present in `iface` | `js/actors/mailactor.js:77` |
| UNDECLARED MEMBER | own defined non-envelope key absent from `iface` | `js/actors/mailactor.js:78-89` |
| REQUIRED FIELD / OPTIONAL FIELD / REPLY-ONLY FIELD | `optional !== true` and no default / `optional === true` / `replyonly === true` | `js/messagetypes.js:50-68,125-128` |
| PARSER | `MAILPARSE(TYPEVALUE, SOURCE)` → `{ok, value, error:{reason, path, expected, received}}` | P8 |
| PARSE RESULT | `{ok:true, value, error:null}` | P8 |
| PARSE FAILURE | `{ok:false, value:null, error:{reason, path, expected, received}}`; reasons `missing`, `kind`, `nested`, `reply-only`, `undeclared`, `not-an-object`, `missing-type`, `unknown-type` | P1/P8 |
| TYPED CONTENT VALUE | parser output: only declared members, nested content normalised, defaults applied | P8 |
| VALIDATION RESULT | structured result carried by `MAILACTORVALIDATE`/parse: valid, error, type, recipient, reason, received, missing, undeclared, replyonly, expected, path, expectedkind | P1 |
| SEND-TIME PARSE | parse inside `SENDINSTRUCTION` before dispatch | P10 |
| CONSUME-TIME PARSE | parse inside `MAILCONSUMEONE` before delivery | `js/actors/mailactor.js:701-706`; P10 |
| RECIPIENT INTERFACE MAP / RECIPIENT INTERFACE READER | `MAILACTORINTERFACES(ACTORNAME)` → `{TYPE: iface}`; `MAILACTORINTERFACE(ACTORNAME, TYPE)` → `structure()` | `js/actors/mailactor.js:38-45`; P4 |
| RECIPIENT VOCABULARY | `MAILACTORVOCABULARY[ACTORNAME][TYPE] = {type, handler}` | `js/actors/mailactor.js:24,97-111` |
| GLOBAL TYPE REGISTRY | `GETMESSAGETYPE(NAME)` → type value; `MESSAGETYPEEXISTS` | `js/messagetypes.js:7-24,186-209` |
| TYPE RESOLUTION | `MAILACTORRESOLVETYPE(ACTORNAME, TYPE)`: vocab entry type else global type else null | P5 |
| PROJECTION / PRODUCE | `project(MESSAGE)` subset of declared keys; `produce(PARTIAL)` projection + defaults + validate | `js/messagetypes.js:153-181` |
| SENDER BUILD | `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` → `{TYPE, PAYLOAD}` through `project` | P2 |
| COMMAND→MESSAGE-TYPE SELECTION | DOMQUERY `switch (command.COMMAND)` → `RNAMES.*` type name | `js/factory/blockcompilersblocks.js:280-323` |
| COMMAND→MEMBER DECLARATION | `DOMQUERYMESSAGEFIELDS[cmd]` → emitted member names | P3 |
| COMPILE-TIME CONTRACT CHECK | DOMQUERY compile check of command table against `GETMESSAGETYPE(msgtype)` iface/structure | P3 |
| CONTRACT DIAGNOSTIC | `{KIND:'domquery-message-contract', CMD, TYPE, REQUIRED, MISSING, UNDECLARED}` | P3 |
| HANDLER INPUT | second parameter `ARGS` of a registered handler; the parsed content value | `js/actors/mailactor.js:140-158`; P9 |
| PARSE-FAILED RESULT | `{matched:true, result:{RESPONSE:{ERROR, DIAGNOSTIC}}, parsefailed:true}` returned when parse fails before the handler | P9 |
| SENDER BUILD / BOUNDARY POLICY | undefined member ignored; defined undeclared member rejected; declared required absent → missing | P2/P6 |
| STRUCTURE | `{name, required, optional, replyonly, members...}` from the type value | `js/messagetypes.js:116-129`; P7 |
| SUPERSEDED VALIDATOR | `MESSAGEREGISTRY.validate` string-spec validator retained, marked | `js/messageregistry.js:190-245`; P5 |
| ATTRIBUTION | sender-side union payload (I1/I7); receiver declarations are per-command; `RELAYOUT` declares `OPTIONS`, `GETLAYOUT`/`SETLAYOUT` do not | `renderactorrelayout.js:595-599`; `renderactorhandlerqueries.js:13-15`; `renderactorhandlersetters.js:50-53` |

## ACCEPTANCE CRITERIA (artefact level)

AC1. Answer to the paradigm question is realized: a message type declares a content type (P7); a parser turns
the flat message into a typed content value or a structured failure (P8); the sender builds through the type
(P2) and the DOMQUERY command table is checked at compile (P3); the send boundary and the handler input are
the same parse (P10, P9). Mechanically checkable in `js/messagetypes.js` (constructors/recursion, `MAILPARSE`),
`js/actors/mailactor.js` (`MAILACTORBUILD`, parse in `SENDINSTRUCTION`/`INVOKEHANDLER`),
`js/actors/renderactorprimitives.js` (`DOMQUERYMESSAGEFIELDS`), `js/factory/blockcompilersblocks.js` (compile
check, table-driven outbound).
AC2. No participant inspects an untyped property bag: sender emits declared members (P2/P3); validator/parser
declares nested members (P7/P8); handler receives the parser output (P9); failures name path/expected (P1/P8).
AC3. Coupling removed: an added member in one caller's payload is dropped/rejected per stated policy without
requiring a receiver declaration change for a different message type (P2/P6/P8).
AC4. Contract discoverable pre-send: `MAILACTORINTERFACE(ACTORNAME, TYPE)` and bootloader provides (P4).
AC5. W1 (OPTIONS decision) remains user-owned; this pass narrows it: `RELAYOUT` has `OPTIONS`; `GETLAYOUT`,
`SETLAYOUT` (and the other DOMQUERY read/set types named in D5) do not; the failing element's command is
outside the tree.

## PREDECESSOR DIFF (against ANALYSIS_message-contract.md)

| predecessor id | verdict | deciding read |
|---|---|---|
| P1 structured result | MATCH (extended with `path`, `expectedkind`; same mechanism) | `js/actors/mailactor.js:50-92,560-562` |
| P2 sender build | MATCH | `js/actors/mailactor.js:546-556`; `js/messagetypes.js:153-181` |
| P3 DOMQUERY contract table + compile check | MATCH (extended: table derived per command incl. `relayout ['ID','OPTIONS','VIEWPORT']`, checked against nested structure once P7 lands) | `js/factory/blockcompilersblocks.js:210-398`; `js/actors/renderactorrelayout.js:595-599` |
| P4 interface export | MATCH | `js/bootloader.js:116-121` |
| P5 one resolver | MATCH | `js/actors/mailactor.js:58-65`; `js/messageregistry.js:190-245` |
| P6 policy statement | MATCH | `js/actors/mailactor.js:72-89` |
| W1 OPTIONS decision | NARROWED by new read: `RELAYOUT` declares `OPTIONS` and `VIEWPORT`; `GETLAYOUT`/`SETLAYOUT` do not | `js/actors/renderactorrelayout.js:595-599`; `js/actors/renderactorhandlerqueries.js:13-15`; `js/actors/renderactorhandlersetters.js:50-53` |
| I7 owed-read list | NARROWED: `renderactorrelayout.js`, `renderactorhandlersetters.js` closed; other handler declaration files remain owed | D table above |

No predecessor claim was found false. No retraction. New ids P7-P10 extend the set; none replaces a predecessor
mechanism.

## REFERENCE INDEX

| reference | location |
|---|---|
| spec constructors / kinds / `kindmatches` | `js/messagetypes.js:25-48` |
| `optionaltype` / `replyonlytype` / `defaultedtype` | `js/messagetypes.js:50-78` |
| `messagetype` (iface, `structure`, `validate`, `produce`, `project`) | `js/messagetypes.js:79-184` |
| `REGISTERMESSAGETYPE` / `GETMESSAGETYPE` / `MESSAGETYPEEXISTS` | `js/messagetypes.js:7-24,186-209` |
| `MAILACTORINTERFACES` / `MAILACTORVALIDATE` | `js/actors/mailactor.js:38-92` |
| `REGISTERACTORMESSAGE` / `RESOLVEHANDLER` | `js/actors/mailactor.js:97-120` |
| `EXTRACTPAYLOAD` / `INVOKEHANDLER` | `js/actors/mailactor.js:124-158` |
| `SENDINSTRUCTION` (payload spread, validation, dispatch) | `js/actors/mailactor.js:529-607` |
| `MAILCONSUMEONE` consume-time validation | `js/actors/mailactor.js:694-713` |
| `MESSAGEREGISTRY.validate` | `js/messageregistry.js:190-245` |
| DOMQUERY registry / `VALIDATEDOMQUERYCOMMAND` | `js/actors/renderactorprimitives.js:1-78` |
| DOMQUERY compiler (switch, union outbound, send) | `js/factory/blockcompilersblocks.js:210-398` |
| `GETLAYOUT` type (no OPTIONS) | `js/actors/renderactorhandlerqueries.js:13-15` |
| `SETLAYOUT` type (no OPTIONS) / setters types | `js/actors/renderactorhandlersetters.js:34-53` |
| `RELAYOUT` type (has OPTIONS, VIEWPORT) and handler | `js/actors/renderactorrelayout.js:595-614` |
| `CHECK*`/`CORRECT*` types with OPTIONS / handler probing | `js/actors/renderactorhandlerlayout.js:1-40,86-128` |
| `PANELAYOUT` / `LAYOUTRECTIFY` types | `js/actors/renderactorhandlerlayout.js:50-56,250-255` |
| manifest order and mailactor provides | `js/bootloader.js:25-30,50-82,83-85,116-121,151-155,172-201,296-300` |
| `exchange` / `sendandawait` | `js/factory/pipelineorchestration.js:1-54` |

## FILE CYCLE ORDER

1. `js/messagetypes.js` — P7 content types (nested members/items, recursive `kindmatches`/`structure`), P8
   `MAILPARSE`, `MESSAGEENVELOPEKEYS`.
2. `js/actors/mailactor.js` — P1 result shape, P2 `MAILACTORBUILD`, P4 `MAILACTORINTERFACE`, P5 resolver,
   P6 policy comment, P9 parse before handler, P10 parse at send/consume boundary.
3. `js/actors/renderactorprimitives.js` — P3 `DOMQUERYMESSAGEFIELDS` table.
4. `js/factory/blockcompilersblocks.js` — P3 compile-time contract check and table-driven `outbound`.
5. `js/messageregistry.js` — P5 superseded comment.
6. `js/bootloader.js` — provides rows for `messagetypes.js` (`MAILPARSE`, `MESSAGEENVELOPEKEYS`) and
   `actors/mailactor.js` (P2/P4 names).

Receiver content-type re-declarations (adding nested member specs to `OPTIONS`/`CENSUS`/`RULES`/etc. per type)
and the W1 OPTIONS decision are NOT in this cycle: they are gated on W1 and W2.
