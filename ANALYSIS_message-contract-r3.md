# ANALYSIS: message-contract-r3

Pass statement. Re-entered ANALYSIS (attribution refinement pass, §1). It verifies against and governs over
`ANALYSIS_message-contract-r2.md` (which governs over `ANALYSIS_message-contract.md`). Proposal ids continue:
new ids P11, P12 are added; P1-P10 remain in force and are restated whole below (compactly, same intent and
citations). No new source read was required: every deciding line is inside the read set already taken this
session (pins: r2 artefact; `js/actors/mailactor.js` 751/19647, `js/factory/blockcompilersblocks.js`
648/33226, `js/actors/renderactorprimitives.js` 206/7620, `js/actors/renderactorhandlerqueries.js` 278/10171,
`js/actors/renderactorhandlersetters.js` 237/7852, `js/actors/renderactorrelayout.js` 617/29210,
`js/factory/pipelineorchestration.js` 561/19587); no source write occurred between passes; no instrument scan
was run.

Question addressed: is the reported failure `[MAILACTOR] Message validation failed for RENDERACTOR: undeclared
fields: OPTIONS` a framework defect or a consumer defect (consumer contract failure)?

Answer, decided from source: framework defect. The message that failed validation was constructed by the
framework's DOMQUERY block compiler on the consumer's behalf (`js/factory/blockcompilersblocks.js:325-357`),
not supplied by the consumer; the consumer's block only carries block-level properties, and `options` is one the
framework accepts for every DOMQUERY command (`:269-272` resolves `props.options`; `:343` places it on
`outbound.OPTIONS` unconditionally). The command→message-type mapping (`:281-323`) and every per-type field
declaration (`js/actors/renderactorhandlerqueries.js:13-15`; `js/actors/renderactorhandlersetters.js:50-53`;
`js/actors/renderactorrelayout.js:595-599`) are framework internals; the consumer has no declared surface from
which a per-command `options` restriction could be known, so no consumer contract was violated. The framework
contradicts itself at two sites: the union sender (`blockcompilersblocks.js:325-357`) against the framework's own
receiver types, and the closed-world validator whose message omits block id, command and message type
(`js/actors/mailactor.js:72-89,560-562`). A consumer-side repair is not even expressible in the current
contract; that absence is itself the framework gap the P11/P12 proposals address.

---

## REQUIREMENTS

R1. Every failure the framework reports is attributed to the side that authored the offending artifact:
    framework-constructed message → framework defect; consumer-authored value outside a declared consumer
    contract → consumer defect.
R2. A consumer-facing contract must exist before a consumer can be faulted: the DOMQUERY block's accepted
    properties per command are declared by the framework and checked at compile time; only a violation of that
    declared block-level surface is a consumer contract failure.
R3. A framework-internal mismatch between the message a framework compiler builds and the type declarations the
    framework's own receivers publish is a framework defect regardless of which consumer block triggered it.
R4. A validation failure diagnostic names the message's origin (block id, command, recipient, message type),
    the offending member, the member's origin (block property vs framework-derived) and the addressed type's
    expected required/optional sets.
R5. Message type, content type, parser and pre-send validation per r2 (P7, P8, P10) stay the mechanism; this
    pass adds attribution and the missing block-level contract.
R6. No regex, no CSS class selectors, flat globals only.

## CONSTRAINTS

C1. Flat globals; `js/bootloader.js` `pipelinesmanifest` order governs load order.
C2. The DOMQUERY compiler is the message author: `createblockcompilers` DOMQUERY branch
    (`js/factory/blockcompilersblocks.js:210-398`); it reads `props` (`:224`) and resolves path accessors
    (`:226-276`); `props.options` → `resolvedoptions` (`:269-272`) → `outbound.OPTIONS` (`:343`); type chosen by
    `switch (cmd)` (`:281-323`); `sendandawait('RENDERACTOR', msgtype, outbound, ...)` (`:357`).
C3. The message pipeline: `sendandawait` (`js/factory/pipelineorchestration.js:24-54`) → `exchange` (`:1-22`) →
    `SENDINSTRUCTION(recipient, type, payload, tag, 'BLOCKCOMPILER', {responsetype}, null, 'mailmode')`
    (`:6-9,17-20`) → validation (`js/actors/mailactor.js:558-567`) → `MAILACTORVALIDATE` (`:50-92`).
    The stack in the report reproduces exactly this chain (`SENDINSTRUCTION` ← `exchange` ← `sendandawait` ←
    `blockcompilersblocks.js:357`), so the failing message was built by the framework's block compiler.
C4. `CONTEXT` is an envelope key (`js/actors/mailactor.js:26-34,556`) and is available at the send boundary but
    is passed `null` by `exchange` (`pipelineorchestration.js:8,19`); `element id`/`cmd` exist in the DOMQUERY
    closure (`id` parameter `blockcompilersblocks.js:210`, `cmd` at `:222`).
C5. Receiver type declarations are per command and closed-world under the current validator: `GETLAYOUT`
    `{ID}` (`renderactorhandlerqueries.js:13-15`), `SETLAYOUT` `{ID, VALUE}`
    (`renderactorhandlersetters.js:50-53`), `RELAYOUT` `{ID, OPTIONS?, VIEWPORT?}`
    (`renderactorrelayout.js:595-599`), `CHECKOVERFLOW` `{ID, OPTIONS?}` (`renderactorhandlerlayout.js:1-4`).
C6. Consumer-visible DOMQUERY surface: `DOMQUERYCOMMANDREGISTRY` lists getters/setters/messages and
    `setterreqs` (`js/actors/renderactorprimitives.js:1-46`); `VALIDATEDOMQUERYCOMMAND` (`:48-78`) checks
    command membership, id presence and setter prerequisites — it declares no per-command property allow-list
    and no `options` restriction. Its invocation on this path is not established in the read set and is not
    asserted.
C7. `blockcompilersblocks.js:226-276` resolves `props.value/classname/rules/ruleset/overrides/axes/sources/
    transducers/safeprops/themestyles/options/viewport` if present or path-accessor; presence is not gated per
    command. So the framework accepts `options` on any DOMQUERY command.

## ISSUES

I11 (attribution — the reported failure). Framework defect, two sites. (a) Sender: the union payload
    (`blockcompilersblocks.js:325-355`) contains members the addressed receiver type does not declare
    (`:281-323` selects the type; `:343` always sets `OPTIONS`); the message is constructed by framework code
    from framework-accepted block properties (C2, C3, C7). (b) Validator/diagnostic: `MAILACTORVALIDATE`
    rejects any defined member outside the iface with a bare name list (`mailactor.js:72-89`) and
    `SENDINSTRUCTION` throws only recipient + that list (`:560-562`) — no type, no block id, no command, no
    member origin. No consumer-authored message exists on this path (stack: `blockcompilersblocks.js:357`), and
    the consumer's block property `options` is accepted by the framework for every command (C7), while the
    per-command restriction that would make it a consumer error exists nowhere a consumer can read (C5, C6).
    Therefore: not a consumer contract failure.
I12 (missing consumer-facing contract). There is no block-level DOMQUERY property declaration to be held to.
    The registry (`renderactorprimitives.js:1-46`) and the compiler's property reads (`blockcompilersblocks.js:226-276`)
    accept a superset of block properties for every command, while the internal message types declare a
    different, narrower member set per command (C5). The gap between the two is never checked, so the only
    place the conflict can surface is the runtime send (`mailactor.js:560-562`). Any future consumer-facing
    rule about `options` (W1) must be published in this block-level contract first, or it is not a rule the
    consumer can follow.
I13 (framework-contradicts-itself proof from the read set). For one and the same DOMQUERY block property
    `options`: accepted unconditionally by the compiler (`blockcompilersblocks.js:269-272,343`), declared by
    `RELAYOUT` (`renderactorrelayout.js:597`) and the check/correct family
    (`renderactorhandlerlayout.js:1-40`), and not declared by `GETLAYOUT` (`renderactorhandlerqueries.js:13-15`)
    or `SETLAYOUT` (`renderactorhandlersetters.js:50-53`). The contradiction lives entirely between framework
    files; consumer input is not a variable in it (only whether the property resolves to a defined value,
    `mailactor.js:76`).

## DEPENDENCIES

D1. `js/factory/blockcompilersblocks.js` (manifest 296-300) — DOMQUERY compiler: property resolution `:224-276`,
    type switch `:280-323`, outbound `:325-355`, send `:357`.
D2. `js/factory/pipelineorchestration.js:1-54` — `exchange` / `sendandawait`; `CONTEXT` passed null.
D3. `js/actors/mailactor.js` (manifest 116-121) — `MAILACTORVALIDATE` `:50-92`, envelope keys `:26-34`,
    `SENDINSTRUCTION` `:529-607`.
D4. `js/actors/renderactorprimitives.js` (manifest 151-155) — `DOMQUERYCOMMANDREGISTRY` `:1-46`,
    `VALIDATEDOMQUERYCOMMAND` `:48-78`.
D5. Receiver declarations: `renderactorhandlerqueries.js:1-26`, `renderactorhandlersetters.js:1-56`,
    `renderactorhandlerlayout.js:1-56,250-255`, `renderactorrelayout.js:595-599`.
D6. `js/messagetypes.js` (manifest 25-30) — spec constructors, `messagetype`, `structure()`.

## AFFECTED FILES

No new reads this pass (read set carried from r1/r2 of this session; numbers as pinned in r2: mailactor 751/19647,
blockcompilersblocks 648/33226, pipelineorchestration 561/19587, renderactorprimitives 206/7620,
renderactorhandlerqueries 278/10171, renderactorhandlersetters 237/7852, renderactorrelayout 617/29210,
renderactorhandlerlayout 654/28741, messagetypes 233/8311, bootloader 595/31597, executionactor 689/27214,
renderactor 282/9177, messageregistry 246/7437). read partially: none.

Owed reads unchanged: other RENDERACTOR handler declaration files (`renderactorhandleranimation.js`,
`renderactorhandlercontainers.js`, `renderactorhandlertheme.js`, `renderactorlegibility.js`); the pipeline
program defining element `layout_apply_read` (outside this repository).

## WORK ITEMS

W1 (unchanged, user-owned). OPTIONS contract for the DOMQUERY read/layout types: `RELAYOUT` declares `OPTIONS`;
    `GETLAYOUT`/`SETLAYOUT` do not; the DOMQUERY compiler places `OPTIONS` on every command's payload.
W2. Close remaining owed handler declaration reads before FORMALIZATION.
W3. Reconcile or retire `MESSAGEREGISTRY.validate`.
W4. Decide the unknown-member policy (P7/P8/P10) — drop-at-build / reject-at-parse / open.
W5 (new). Decide whether a consumer-visible per-command property contract (P12) is the published surface: the
    compiler currently accepts a superset (C7); P12 makes the accepted set declared, and any future W1
    restriction is a rule stated there and nowhere else.

## PROPOSALS

### P1 — Structured validation/parse result with expected structure (restated)

PROBLEM: `MAILACTORVALIDATE` returns `{valid, error, type}` with a flat string (`mailactor.js:50-92`);
`SENDINSTRUCTION` throws recipient + string only (`:560-562`). RATIONALE: `structure()`/`iface`
(`messagetypes.js:116-129,97-101`) exist and are discarded. INTENDED CHANGE: return
`{valid, error, type, recipient, reason, received[], missing[], undeclared[], replyonly[], expected:
structure()|null, path, expectedkind}`; `reason` ∈ {`not-an-object`,`missing-type`,`unknown-type`,`field-type`,
`reply-only`,`undeclared`,`nested`}; `expected` assigned from `ENTRYTYPE.structure()`; `error` keeps a readable
sentence. AFFECTED FILES: `js/actors/mailactor.js` `:50-92`,`:558-567`. RELEVANT TERMS: VALIDATION RESULT,
REASON, PATH, EXPECTED STRUCTURE, REQUIRED/OPTIONAL/REPLY-ONLY FIELD, UNDECLARED/MISSING FIELD.
ACCEPTANCE: seven `reason` literals; `expected` from `structure()`; `error` string|null.

### P2 — Sender payload built through the declared type (restated)

PROBLEM: `SENDINSTRUCTION` spreads every own key of `PAYLOAD` (`mailactor.js:547-554`); `project`/`produce`
(`messagetypes.js:153-181`) unused on the send path. RATIONALE: construct through the receiver's declaration so
an extra key cannot break a type. INTENDED CHANGE: `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` →
`{TYPE, PAYLOAD}`; resolved type → `ENTRYTYPE.project(PAYLOAD)` minus envelope keys; unresolved → copy minus
envelope keys; `SENDINSTRUCTION` assembles from it. AFFECTED FILES: `js/actors/mailactor.js` `:529-567`,
`js/bootloader.js` provides. TERMS: SENDER BUILD, PROJECTION, DECLARED FIELD, ENVELOPE KEY, RESOLVED TYPE.
ACCEPTANCE: undeclared defined key absent; missing required still reported; unknown name still throws `:539`.

### P3 — Per-command DOMQUERY message contract, compile-time checked (restated)

PROBLEM: DOMQUERY selects type by switch (`blockcompilersblocks.js:280-323`) and builds an undeclared union
payload (`:325-355`); nothing checks emitted members against the selected type. RATIONALE: contract has a
declared sender half keyed by command. INTENDED CHANGE: frozen `DOMQUERYMESSAGEFIELDS` in
`js/actors/renderactorprimitives.js` after `DOMQUERYCOMMANDREGISTRY` (`:1-46`): command → emitted members
(`getlayout ['ID']`, `setlayout ['ID','VALUE']`, `relayout ['ID','OPTIONS','VIEWPORT']`, `check*/correct* ['ID',
'OPTIONS']`, `panelayout ['ID','SHAPE','VIEWPORT','HEIGHT','FORCE']`, `palettegenerate ['RULESET','OVERRIDES']`,
`rewritestyleattrs ['ID','RULES','AXES']`, `consolidatestyles ['ID','SAFEPROPS']`, `toggleclass ['ID','CLASSNAME',
'FORCE']`, `property ['ID','NAME','ARGUMENTS']`, `getelements ['ID','TAGNAME','LIMIT']`, …); compile-time check
in `compilers[blocktypes.domquery]` (`blockcompilersblocks.js:210-398`) resolving `GETMESSAGETYPE(msgtype)`:
table members ⊆ iface, `structure().required` ⊆ table (or envelope); violation throws with
`diagnostic = {KIND:'domquery-message-contract', CMD, TYPE, REQUIRED, MISSING, UNDECLARED}`; runtime `outbound`
built from the table row. AFFECTED FILES: `renderactorprimitives.js:1-46`, `blockcompilersblocks.js:210-398`.
TERMS: COMMAND→MESSAGE-TYPE SELECTION, COMMAND→MEMBER DECLARATION, COMPILE-TIME CONTRACT CHECK, CONTRACT
DIAGNOSTIC. ACCEPTANCE: mismatched command fails compile with that KIND; table keys equal registry message
list; no outbound key outside the row.

### P4 — Receiver interface exported as contract surface (restated)

PROBLEM: `MAILACTORINTERFACES`/`MAILACTORVALIDATE` absent from `provides` (`bootloader.js:116-121`); input
contract undiscoverable pre-send. RATIONALE: export the existing structure. INTENDED CHANGE:
`MAILACTORINTERFACE(ACTORNAME, TYPE)` → `structure()` or `null`; add `'MAILACTORVALIDATE',
'MAILACTORINTERFACES','MAILACTORENVELOPEKEYS','MAILACTORBUILD','MAILACTORINTERFACE'` to the provides row.
AFFECTED FILES: `mailactor.js:38-46`, `bootloader.js:116-121`. TERMS: RECIPIENT INTERFACE MAP, TYPE STRUCTURE,
EXPORTED CONTRACT. ACCEPTANCE: names in provides; body returns `structure()`.

### P5 — One type authority for resolution (restated)

PROBLEM: callers pass names; two resolution paths (`mailactor.js:58-65`); duplicate validator
(`messageregistry.js:190-245`). RATIONALE: declared once, registered once, bound once. INTENDED CHANGE:
`MAILACTORRESOLVETYPE(ACTORNAME, TYPE)` (vocab entry type else `GETMESSAGETYPE` else null) called by
`MAILACTORVALIDATE`, `MAILACTORINTERFACES`, `MAILACTORINTERFACE`, `MAILACTORBUILD`, parser; `SENDINSTRUCTION`
normalises to type value; one comment line marks `MESSAGEREGISTRY.validate` superseded. AFFECTED FILES:
`js/actors/mailactor.js`, `js/messageregistry.js`. TERMS: TYPE RESOLUTION, REGISTERED TYPE VALUE, VOCABULARY
ENTRY, SUPERSEDED VALIDATOR. ACCEPTANCE: one resolver definition used by five readers; registry validator body
unchanged.

### P6 — Stated policy for undeclared members at the boundary (restated)

PROBLEM: "reject any defined undeclared member at send" (`mailactor.js:72-89`) applied to a union sender;
undefined members skipped (`:76`). RATIONALE: one stated policy. INTENDED CHANGE: policy comment at top of
`MAILACTORVALIDATE`: undefined undeclared ignored; defined undeclared → `undeclared` failure; declared required
absent/null → `missing`/`field-type` (retain `messagetypes.js:131-151`). AFFECTED FILES: `mailactor.js:50-92`.
TERMS: UNDECLARED MEMBER POLICY, UNDEFINED SKIP, DECLARED PRESENCE. ACCEPTANCE: comment names three cases;
behaviour unchanged by P6 alone.

### P7 — Content types: typed payload variants with nested members and defaults (restated)

PROBLEM: iface is a flat property allow-list (`messagetypes.js:25-48,97-101`); `OPTIONS`/`CENSUS`/`RULES`/
`VIEWPORT`/`STYLES`/`PROPS` are bare `objecttype()`; `kindmatches` one level deep (`:35-40`); same member name
has different kinds per message (`renderactorhandlersetters.js:34-53`). RATIONALE: content is a type. INTENDED
CHANGE: `objecttype(MEMBERS)` / `arraytype(ITEMSPEC)` optional nested specs (`members`/`items`, `closed` default
true), recursive `kindmatches`, recursive `structure()` returning per member `{name, required, optional,
replyonly, default, kind, members?, items?}`; no-arg calls stay legal. AFFECTED FILES: `js/messagetypes.js`
`:35-48,79-101,116-151`. TERMS: CONTENT TYPE, MEMBER SPEC, NESTED CONTENT TYPE, CLOSED/OPEN, MEMBER DEFAULT,
STRUCTURE. ACCEPTANCE: nested type constructs and `structure()` reports members; `objecttype()` yields
`members === null`; `kindmatches` recurses.

### P8 — Parser per message type (restated)

PROBLEM: no function turns a flat message into a typed content value; validation stops at outer kind
(`messagetypes.js:35-40,131-151`). RATIONALE: parser is the single enforcement and value-construction step.
INTENDED CHANGE: `MAILPARSE(TYPEVALUE, SOURCE)` → `{ok, value, error:{reason, path, expected, received}|null}`
in `js/messagetypes.js`; `MESSAGEENVELOPEKEYS` constant exported; envelope excluded; per member: absent+optional
→ omitted/default, absent+required → `missing`, wrong kind → `kind`, nested → recurse (`OPTIONS.minfill`),
array items → recurse (`RULES[2]`), `replyonly` present → `reply-only`, defined non-envelope undeclared →
`undeclared`; output built new with only declared members and defaults applied; never throws. AFFECTED FILES:
`js/messagetypes.js`, `js/bootloader.js:25-30` provides. TERMS: PARSER, PARSE RESULT, PARSE FAILURE, MEMBER PATH,
PARSE-TIME DEFAULT, TYPED CONTENT VALUE. ACCEPTANCE: success value has only declared members; nested failure path
dotted; missing failure names member; `SOURCE` not mutated.

### P9 — Receiver consumes the parsed content value (restated)

PROBLEM: `INVOKEHANDLER` passes raw projected object (`mailactor.js:124-135,152-153`); handlers probe members
and re-derive defaults (`renderactorhandlerlayout.js:86-91,192-194`; `renderactorrelayout.js:604-607`;
`renderactorhandlersetters.js:136-139`). RATIONALE: receiver declaration binds content type + handler over parsed
content. INTENDED CHANGE: in `INVOKEHANDLER`, resolve type (P5), `MAILPARSE(TYPEVALUE, EXTRACTPAYLOAD(...))`;
parse failure → return `{matched:true, result:{RESPONSE:{ERROR:'message parse failed', DIAGNOSTIC: error}},
parsefailed:true}` without calling handler; success → `HANDLER(ENV, parsed.value)`; handler signature unchanged.
AFFECTED FILES: `js/actors/mailactor.js:124-158`. TERMS: HANDLER INPUT, PARSED CONTENT, PARSE-FAILED RESULT,
RECEIVER CONTRACT, EXTRACT PAYLOAD. ACCEPTANCE: failure return precedes handler call; handler receives
`parsed.value`; signatures unchanged.

### P10 — Send path validates by parsing (restated)

PROBLEM: validation scans properties (`mailactor.js:50-92`), handler extraction is a different routine
(`:124-135`), a message can pass validation with a member shape unusable by the handler. RATIONALE: one parse
per message type at boundary and at input. INTENDED CHANGE: `SENDINSTRUCTION` resolves type, runs
`MAILPARSE(TYPEVALUE, FLATMESSAGE)`; failure throws `[MAILACTOR] Message validation failed for <R>: <reason> at
<path> (type <T>, expected <expected>)` with `diagnostic = {KIND:'mailactor-message-invalid', RECIPIENT, TYPE,
ERROR, EXPECTED: TYPEVALUE.structure()}`; unresolved stays as `:539/:560-567`; `MAILACTORVALIDATE` becomes wrapper
over `MAILPARSE`; consume-time `:701-706` uses same parser. AFFECTED FILES: `js/actors/mailactor.js`
`:50-92,529-567,694-713`. TERMS: SEND-TIME PARSE, PARSE FAILURE, DIAGNOSTIC, EXPECTED STRUCTURE, CONSUME-TIME
PARSE, VALIDATION WRAPPER. ACCEPTANCE: throw line contains recipient, type, reason, path; `MAILACTORVALIDATE`
calls `MAILPARSE`; existing unknown-type/no-interface errors unchanged.

### P11 — Message origin carried into the validation failure diagnostic

ID: P11

PROBLEM: the validation diagnostic has no origin context: the message is built inside the DOMQUERY compiler
closure (`blockcompilersblocks.js:210-398`: `id` is a parameter at `:210`, `cmd` at `:222`, send at `:357`), and
`exchange` passes `CONTEXT` as `null` (`pipelineorchestration.js:8,19`), so a failure cannot say which block,
which command or which message type produced it — and a framework-constructed message failure reads as a
consumer fault (`mailactor.js:88,562`).

RATIONALE: attribution requires origin. `CONTEXT` is already an envelope slot (`mailactor.js:26-34,556`) and
block-closure values are in scope at the send (`blockcompilersblocks.js:210,222,357`); `MAILACTORVALIDATE`
already has `TYPE` in scope (`:54-65`). Nothing new has to be invented to name the origin.

INTENDED CHANGE: (1) `blockcompilersblocks.js` DOMQUERY send (`:357`) passes a context object as the `CONTEXT`
argument of `sendandawait` → `exchange` → `SENDINSTRUCTION`:
`{ BLOCKID: id, CMD: cmd, ORIGIN: 'domquery' }`; `exchange` forwards its `context` parameter into the 7th
argument of `SENDINSTRUCTION` (`pipelineorchestration.js:6-9,17-20`, replacing `null`). Signature of `exchange`
gains no new required argument: it reads the existing `CONTEXT` slot from a new optional 7th parameter
`context` defaulting to `null`. (2) `SENDINSTRUCTION` copies `CONTEXT` to the flat message only when non-null
(retain `:556` semantics). (3) the failure thrown at `:560-562` appends `[origin <CONTEXT.ORIGIN> block
<CONTEXT.BLOCKID> cmd <CONTEXT.CMD>]` when `CONTEXT` names them; `diagnostic.ORIGIN = CONTEXT || null` on the
envelope-level diagnostic of P10. Parameters: `context: {BLOCKID:string, CMD:string, ORIGIN:string}|null`,
optional, default `null`. Precondition: P10 landed (diagnostic object exists); without P10 the text suffix is
still appended to the existing throw line. Postcondition: every DOMQUERY-originated validation failure names
block id, command and message type in its message text and diagnostic; `CONTEXT` is not part of the type's
declared content (envelope key, excluded by parser). Failure modes: missing `CONTEXT` → no suffix (text
identical to today). Mechanical check: read `blockcompilersblocks.js:357` and assert a literal with `BLOCKID`,
`CMD`, `ORIGIN`; read `pipelineorchestration.js:1-22` and assert `context` is passed to `SENDINSTRUCTION`
instead of `null`; read `mailactor.js:560-562` and assert the suffix fields.

AFFECTED FILES: `js/factory/blockcompilersblocks.js` (send call `:357`), `js/factory/pipelineorchestration.js`
(`exchange` `:1-22`, `sendandawait` `:24-54` parameter forwarding), `js/actors/mailactor.js` (throw line
`:560-562`, diagnostic). Load positions: manifest 296-300 (blockcompilersblocks), 307-315 (pipelineorchestration),
116-121 (mailactor). AFFECTED SECTIONS: those ranges only.

RELEVANT TERMS: MESSAGE ORIGIN, DIAGNOSTIC CONTEXT, ENVELOPE KEY, ORIGIN SUFFIX, RESPONSIBLE PARTY, BLOCK ID,
COMMAND.

ACCEPTANCE CRITERIA: (1) a DOMQUERY-originated validation failure text contains the block id, the command and
the message type — mechanically: the throw concatenation includes `CONTEXT.BLOCKID`, `CONTEXT.CMD`, `TYPE`.
(2) `CONTEXT` stays an envelope key and is excluded from parsed content — mechanically: it remains in the
envelope key set and the parser skips envelope keys. (3) callers that pass no context keep the current message
text byte-for-byte — mechanically: suffix guarded by a truthy `CONTEXT` check.

### P12 — Declared block-level DOMQUERY property contract (consumer-facing surface)

ID: P12

PROBLEM: the consumer's DOMQUERY surface is undeclared per command: the compiler resolves any of
`value/classname/rules/ruleset/overrides/axes/sources/transducers/safeprops/themestyles/options/viewport` on
any command (`blockcompilersblocks.js:226-276`) and maps them to a fixed union of message members (`:325-355`),
while the internal message types declare narrower sets per command (`renderactorhandlerqueries.js:13-15`,
`renderactorhandlersetters.js:50-53`, `renderactorrelayout.js:595-599`). A consumer cannot know which block
properties a given command accepts; the gap surfaces only as a runtime message-validation throw, which reads as
a consumer error when it is a framework defect (I11, I12, I13).

RATIONALE: attribution (R1, R2) requires a declared consumer-side contract. Once the accepted block-property
set per command is declared and checked at compile time, a violation of that set is a consumer contract error
with a consumer-legible message, and any mismatch between that set and the internal message type is a
framework error that the framework must fix before the block ever runs (P3's check enforces the internal
side).

INTENDED CHANGE: (1) add a frozen table `DOMQUERYBLOCKPROPERTIES` in `js/actors/renderactorprimitives.js`
after `DOMQUERYCOMMANDREGISTRY` (`:1-46`): command (lowercase) → array of accepted `command.properties` names
(required: `id` unless exempt per `idexempt` `:36`; accepted additions per command: `getlayout/gethtml/getstyle/
getposition/getvalue/getelements`: none beyond required setter requirements; `matchmedia`: `query`;
`sethtml/setposition/setstyle/setvalue/setlayout`: `value`; `toggleclass`: `classname`, `force`;
`rewritestyleattrs`: `rules`, `axes`; `consolidatestyles`: `safeprops`; `panelayout`: `shape`, `viewport`,
`height`, `force`; `palettegenerate`: `ruleset`, `overrides`; `property`: `name`, `arguments`;
`check*/correct*`, `verify*`, `optimize*`: `options`; `relayout`: `options`, `viewport`;
`canonical`/`relayout` etc. per their compiler read); the table's value for each command is derived from the
members accepted by that command's message type (C5) so the two tables agree (P3). (2) in
`compilers[blocktypes.domquery]` (`blockcompilersblocks.js:210-398`), at compile time (before `return
wrapcompiledfn` `:397`): for each own key of `props` not in the command's accepted list and not in
`DEPRECATEDALIASES` declare/absent-means-skip (`props.height` etc. handled by the existing `if` guards
`:345-355`), throw `new Error('[DOMQUERY] block "' + id + '" command "' + cmd + '" rejects property "' + key +
'"; accepted: ' + accepted.join(', '))` with `diagnostic = {KIND:'domquery-block-property', BLOCKID: id, CMD:
cmd, PROPERTY: key, ACCEPTED: accepted}`. (3) the same compile step maps each accepted property to the message
member it emits (one table row per property → member name, e.g. `options → OPTIONS`, `value → VALUE`) and P3's
field table is derived from that mapping, so the block-property contract and the message-member contract
cannot drift.
Parameters: `DOMQUERYBLOCKPROPERTIES` — object, keys = command names (strings), values = arrays of property
names (strings, lowercase as in `props` reads); `DOMQUERYBLOCKPROPERTYMEMBERS` — object, per command map
property name → message member name (strings uppercase as in `outbound`). Preconditions: `GETMESSAGETYPE`
loaded before `blockcompilersblocks.js`; P3 table present. Postcondition: every DOMQUERY block either compiles
with only accepted block properties (and every accepted property maps to a member its type declares) or fails
at compile with a consumer-facing error naming block, command, property, accepted set; a property set the
internal type does not accept is impossible to compile either way (P3). Failure modes:
`domquery-block-property` (consumer error: block id, command, property, accepted list);
`domquery-message-contract` (P3; framework error surface on the internal side). Mechanical check: read
`renderactorprimitives.js:1-46` and assert `DOMQUERYBLOCKPROPERTIES` keys equal registry commands; read
`blockcompilersblocks.js:210-398` and assert the compile branch throws with the two fields and that `:325-355`
reads its members from the mapping table.

AFFECTED FILES: `js/actors/renderactorprimitives.js` (table), `js/factory/blockcompilersblocks.js` (compile
check + mapped outbound). Load positions: 151-155, 296-300. AFFECTED SECTIONS: `renderactorprimitives.js:1-46`;
`blockcompilersblocks.js:210-398`.

RELEVANT TERMS: BLOCK PROPERTY, BLOCK-LEVEL CONTRACT, PROPERTY→MEMBER MAPPING, CONSUMER CONTRACT FAILURE,
FRAMEWORK DEFECT, ATTRIBUTION, DIAGNOSTIC.

ACCEPTANCE CRITERIA: (1) a DOMQUERY block with a property outside `DOMQUERYBLOCKPROPERTIES[cmd]` fails compile
with `diagnostic.KIND === 'domquery-block-property'` naming `BLOCKID`, `CMD`, `PROPERTY`, `ACCEPTED` —
mechanically: the throw branch and diagnostic literal. (2) for every command, every accepted property maps to a
message member declared in `GETMESSAGETYPE(msgtype).iface`, otherwise compile fails as a framework error
(`domquery-message-contract`) — mechanically: P3 check runs over mapped members. (3) `outbound` at `:325-355`
contains only mapped members — mechanically: no hard-coded union literal remains. (4) error text for a consumer
violation contains the accepted list — mechanically: concatenation includes `accepted.join(', ')`.

## TERM INVENTORY

| term | definition | home |
|---|---|---|
| RESPONSIBLE PARTY | the author of the artifact that violates the applicable contract: framework code (js/*) or consumer (pipeline program block definition) | this pass, I11; R1 |
| MESSAGE ORIGIN | the block id / command / origin tag of the code path that constructed the message, carried in envelope `CONTEXT` | P11; `js/actors/mailactor.js:26-34,556` |
| DIAGNOSTIC CONTEXT | `CONTEXT` object `{BLOCKID, CMD, ORIGIN}` attached to a send and quoted in failure text/diagnostic | P11 |
| ORIGIN SUFFIX | the `[origin <ORIGIN> block <BLOCKID> cmd <CMD>]` text appended to the validation failure when context is present | P11 |
| BLOCK PROPERTY | a key of a DOMQUERY block's `command.properties` (`id`, `options`, `value`, …) | `js/factory/blockcompilersblocks.js:224-276` |
| BLOCK-LEVEL CONTRACT | the declared per-command accepted block properties (`DOMQUERYBLOCKPROPERTIES`) and their message-member mapping | P12 |
| PROPERTY→MEMBER MAPPING | per command, property name → emitted message member name (`options`→`OPTIONS`, `value`→`VALUE`) | P12 |
| CONSUMER CONTRACT FAILURE | a block property outside the declared block-level contract, reported at compile with block id, command, property, accepted set | P12 |
| FRAMEWORK DEFECT | a mismatch between what framework code emits and what framework code declares (union payload vs receiver types; diagnostic gap) | I11-I13 |
| MESSAGE TYPE / MESSAGE TYPE VALUE / IFACE / FIELD SPEC | as r2 (messagetypes.js:25-48,79-184) | r2 |
| CONTENT TYPE / MEMBER SPEC / NESTED CONTENT TYPE / CLOSED-OPEN / MEMBER DEFAULT / MEMBER PATH | as r2 P7/P8 | r2 |
| PARSER / PARSE RESULT / PARSE FAILURE / TYPED CONTENT VALUE | as r2 P8 | r2 |
| VALIDATION RESULT | as r2 P1 | r2 |
| SENDER BUILD / PROJECTION / PRODUCE | as r2 P2 | r2 |
| COMMAND→MESSAGE-TYPE SELECTION / COMMAND→MEMBER DECLARATION / COMPILE-TIME CONTRACT CHECK / CONTRACT DIAGNOSTIC | as r2 P3 | r2 |
| ENVELOPE KEY / ENVELOPE KEY SET | as r2 (mailactor.js:26-34; P8 constant) | r2 |
| RECIPIENT INTERFACE MAP / TYPE STRUCTURE / EXPORTED CONTRACT | as r2 P4 | r2 |
| TYPE RESOLUTION / SUPERSEDED VALIDATOR | as r2 P5 | r2 |
| UNDECLARED MEMBER POLICY / BOUNDARY POLICY | as r2 P6 | r2 |
| HANDLER INPUT / PARSE-FAILED RESULT | as r2 P9 | r2 |
| SEND-TIME PARSE / CONSUME-TIME PARSE / VALIDATION WRAPPER | as r2 P10 | r2 |
| OPTIONS CONTRADICTION | one block property `options` accepted unconditionally by the compiler, declared by RELAYOUT/CHECK*/CORRECT*, not declared by GETLAYOUT/SETLAYOUT | I13 |

## ACCEPTANCE CRITERIA (artefact level)

AC1. The attribution question is answered from source with one side: framework defect (I11; evidence: stack
    origin at `blockcompilersblocks.js:357`, compiler accepts `options` for every command
    `:269-272,343`, per-type declarations are framework internals `renderactorhandlerqueries.js:13-15`,
    `renderactorhandlersetters.js:50-53`, `renderactorrelayout.js:595-599`, validator message
    `mailactor.js:72-89,560-562`); no consumer contract exists to violate (I12).
AC2. P11 makes any future failure state its origin (block id, command, type) in text and diagnostic — check the
    throw line and the `exchange` call.
AC3. P12 publishes the consumer-facing block-level contract so consumer failures and framework failures have
    distinct, declared surfaces and distinct diagnostics (`domquery-block-property` vs
    `domquery-message-contract`).
AC4. P1-P10 remain in force (restated above); P11/P12 add to them without replacing a mechanism.
AC5. W1 remains user-owned; the new table in P12 is what would make an OPTIONS restriction a consumer-visible
    rule.

## PREDECESSOR DIFF (against ANALYSIS_message-contract-r2.md)

| predecessor item | verdict | deciding read |
|---|---|---|
| P1-P10 | MATCH (restated with same intent and spans) | r2 artefact; spans unchanged in source |
| I1/I7 sender-side attribution | MATCH, extended: attribution stated as framework-vs-consumer and the stack bears it out (`blockcompilersblocks.js:357` in the report stack) | report stack; `blockcompilersblocks.js:325-357` |
| W1 OPTIONS narrow | MATCH | `renderactorrelayout.js:595-599`; `renderactorhandlerqueries.js:13-15`; `renderactorhandlersetters.js:50-53` |
| Owed reads | unchanged | AFFECTED FILES above |

No retraction. New proposals P11, P12.

## REFERENCE INDEX

| reference | location |
|---|---|
| DOMQUERY compiler (props, switch, outbound, send) | `js/factory/blockcompilersblocks.js:210-398` |
| `exchange` / `sendandawait` | `js/factory/pipelineorchestration.js:1-54` |
| `MAILACTORVALIDATE` / throw site | `js/actors/mailactor.js:50-92,558-567` |
| envelope keys / `SENDINSTRUCTION` | `js/actors/mailactor.js:26-34,529-607` |
| `DOMQUERYCOMMANDREGISTRY` / `VALIDATEDOMQUERYCOMMAND` | `js/actors/renderactorprimitives.js:1-78` |
| `GETLAYOUT` type | `js/actors/renderactorhandlerqueries.js:13-15` |
| `SETLAYOUT` and setters types | `js/actors/renderactorhandlersetters.js:34-53` |
| `RELAYOUT` type | `js/actors/renderactorrelayout.js:595-599` |
| `CHECK*`/`CORRECT*` types | `js/actors/renderactorhandlerlayout.js:1-40` |
| `messagetype` / `structure()` | `js/messagetypes.js:79-184` |
| manifest order | `js/bootloader.js:25-30,116-121,151-155,296-300,307-315` |

## FILE CYCLE ORDER

Same as r2 for P1-P10 (js/messagetypes.js → js/actors/mailactor.js → js/actors/renderactorprimitives.js →
js/factory/blockcompilersblocks.js → js/messageregistry.js → js/bootloader.js), with P11/P12 slots:
- `js/actors/renderactorprimitives.js` now also carries `DOMQUERYBLOCKPROPERTIES` / `DOMQUERYBLOCKPROPERTYMEMBERS`
  (P12) before `js/factory/blockcompilersblocks.js` reads them;
- `js/factory/pipelineorchestration.js` (P11 context forwarding) after `js/actors/mailactor.js` and before
  `js/factory/blockcompilersblocks.js`'s context-carrying send;
- `js/factory/blockcompilersblocks.js` last (compile check, mapped outbound, context-carrying send).
