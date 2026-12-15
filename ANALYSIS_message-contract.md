# ANALYSIS: message-contract

Pass statement. No predecessor artefact for this scope was opened (the repository root cannot be listed in a
semantic mode, so whether one exists is not a fact this pass holds); proposal ids start at P1 for this scope.
One instrument violation is recorded and voided: a content-pattern scan (`search_files` for "undeclared fields"
under `js/actors/mailactor.js`) was run before `references/semantic-modes.md` was loaded; its result is VOID in
every figure and every claim below is re-derived from whole-file reads of the files pinned below.

Scope: the message type / message validation layer (`js/messagetypes.js`, `js/messageregistry.js`,
`js/actors/mailactor.js`) and its nearest sender and receiver (`js/factory/blockcompilersblocks.js`,
`js/actors/renderactorhandlerqueries.js`, `js/actors/renderactorhandlerlayout.js`,
`js/actors/renderactorprimitives.js`, `js/actors/executionactor.js`, `js/actors/renderactor.js`,
`js/factory/pipelineorchestration.js`, `js/bootloader.js`).

Reported failure being analysed: `RUNELEMENTTASK FAILED: TASK179733342960057hm21xc layout_apply_read
Error: [MAILACTOR] Message validation failed for RENDERACTOR: undeclared fields: OPTIONS`, thrown at
`js/actors/mailactor.js:562` from `SENDINSTRUCTION` called by
`js/factory/blockcompilersblocks.js:357` through `pipelineorchestration.js:24` (`sendandawait`).

---

## REQUIREMENTS

R1. A message's type and its content fields are declared once, by the receiver, and that declaration is the
    authority the sender validates against before any dispatch.
R2. A sender can discover, before sending, what a recipient's message type requires, permits, forbids
    (reply-only) and defaults — so the error is legible to the author of the sending block.
R3. A message that violates the contract is rejected before it is dispatched (despatch is side-effecting), with
    a reason that names recipient, type, offending field(s) and the expected field set.
R4. A receiver never has to change its declaration to accommodate an unrelated sender's payload (no coupling:
    a field sent by one caller cannot force a declaration change on a type shared by others).
R5. Fields the recipient's type does not declare must not be delivered; whether they are stripped or refused is
    a declared policy, not a silent side effect of runtime values.
R6. The declared type must be statically checkable against the sending block's emitted keys at pipeline compile
    time, not only at instance send time.
R7. No source writes in this mode; this pass produces this artefact only.

## CONSTRAINTS

C1. Flat globals only; no modules, no `require`/`import` (browser-only framework, `js/bootloader.js`
    `pipelinesmanifest`, src order governs load order).
C2. Framework style: `var`, UPPERCASE globals, frozen registries, explicit `kind` specs (`stringtype()`,
    `optionaltype()`, `replyonlytype()`, `defaultedtype()`, `messagetype()` — `js/messagetypes.js:42-101`).
C3. The existing type machinery is the base: `messagetype` value fields are `typename`, `iface`, `structure()`,
    `validate()`, `produce()`, `project()` (`js/messagetypes.js:113-181`); `REGISTERMESSAGETYPE` keeps a
    name→type-value map (`js/messagetypes.js:7-12,186-209`).
C4. `REGISTERACTORMESSAGE(ACTORNAME, TYPEVALUE, HANDLERFN)` is the receiver's registration
    (`js/actors/mailactor.js:97-111`); `MAILACTORINTERFACES` and `MAILACTORVALIDATE` are declared in
    `js/actors/mailactor.js:38-92` but are NOT in the `provides` list for `actors/mailactor.js`
    (`js/bootloader.js:116-121`), so they are not boot-checked and not advertised to consumers.
C5. Envelope keys (`TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT`) are excluded from the
    declared-field check (`js/actors/mailactor.js:26-34,75`); `SENDINSTRUCTION` strips the same set plus
    `PAYLOAD`'s own keys from the flat message and copies every other own key verbatim
    (`js/actors/mailactor.js:546-556`).
C6. Validation is currently closed: any defined non-envelope key absent from the type's `iface` is an error
    (`js/actors/mailactor.js:72-89`); keys whose value is `undefined` are skipped (`js/actors/mailactor.js:76`).
C7. `messagetype.produce` already filters a partial payload to declared keys and applies defaults
    (`js/messagetypes.js:153-172`); `messagetype.project` filters to declared keys (`js/messagetypes.js:174-181`).
    Neither is called by `SENDINSTRUCTION`.
C8. No regex; no CSS class selectors (project constraints, not touched here).

## ISSUES

I1 (sender union payload vs per-message type). The DOMQUERY block compiler builds one `outbound` object with 18
    always-assigned keys (`ID, VALUE, CLASSNAME, RULES, AXES, SOURCES, TRANSDUCERS, MODE, SAFEPROPS, THEMESTYLES,
    MINRATIO, FORCE, QUERY, ARGUMENTS, NAME, TAGNAME, LIMIT, OPTIONS` — `js/factory/blockcompilersblocks.js:325-344`),
    plus `SHAPE, VIEWPORT, HEIGHT` for `panelayout` (`:345-351`) and `RULESET, OVERRIDES` for `palettegenerate`
    (`:352-355`), and sends that same object to whichever of ~35 `RENDERACTOR` message types the `switch` selects
    (`:280-323`, send at `:357`). Receiver types are per-command narrow: `GETLAYOUT` declares only `{ID}`
    (`js/actors/renderactorhandlerqueries.js:13-15`), `CHECKOVERFLOW` declares `{ID, OPTIONS: optional}`
    (`js/actors/renderactorhandlerlayout.js:1-4`), `PANELAYOUT` declares `{ID, SHAPE, VIEWPORT, HEIGHT, FORCE}`
    (`js/actors/renderactorhandlerlayout.js:50-56`), `LAYOUTRECTIFY` declares `{RULES, CENSUS, VALUE, PASS}`
    (`js/actors/renderactorhandlerlayout.js:250-255`). `SENDINSTRUCTION` copies every own key of the payload
    (`js/actors/mailactor.js:547-554`) and `MAILACTORVALIDATE` rejects any defined non-envelope key not in the
    addressed type's `iface` (`js/actors/mailactor.js:72-89`). The reported throw is the exact line
    (`js/actors/mailactor.js:560-562`). Whether the throw fires depends on which of the union's values are
    defined at run time, because `undefined` keys are skipped (`js/actors/mailactor.js:76`): the same block can
    pass on one run and fail on the next as a property resolves to an object.
I2 (validation is late and under-informative). The error string carries only `undeclared fields: <names>`
    (`js/actors/mailactor.js:88`); it names neither the type, nor the expected required/optional/reply-only set,
    nor the received keys. The type value can already print exactly that via `structure()`
    (`js/messagetypes.js:116-129`) and `iface` (`:97-101`), but the throw site never reads them.
I3 (validation gate is conditional on the recipient having an interface map). `SENDINSTRUCTION` validates only
    when `MAILACTORINTERFACES(RECIPIENT)` is non-empty (`js/actors/mailactor.js:558-563`); a recipient with
    registered dispatch (`ACTORCONSUMERS[RECIPIENT]` function) and an empty iface map throws a different error
    (`:564-567`); a recipient with neither skips validation entirely. The same envelope is validated again at
    consume time in `MAILCONSUMEONE` (`:701-706`) and discarded with a log warning, so a message stored under
    the no-interface branch is rejected after it was already persisted.
I4 (name collision: DOMQUERY `properties.options` vs message field `OPTIONS`). `properties.options` is resolved
    as a path accessor (`js/factory/blockcompilersblocks.js:269-272`) and placed on `outbound.OPTIONS` (`:343`)
    for every command. `OPTIONS` is declared as a message field only on the check/correct family
    (`js/actors/renderactorhandlerlayout.js:1-40`), whose handlers read `ARGS.OPTIONS`
    (`js/actors/renderactorhandlerlayout.js:86-87,98-99,111-112,122-123`). The read/layout types the reported
    element addresses declare no `OPTIONS`. The union builder has no per-command field declaration, so the
    collision is not representable anywhere except as a runtime throw.
I5 (two validators, two iface shapes). `js/messageregistry.js:190-245` holds a separate `MESSAGEREGISTRY.validate`
    over string-spec ifaces (`spec.charAt(spec.length-1) === '?'`), while `MAILACTORVALIDATE` validates over
    `messagetype` spec objects (`kind/optional/replyonly/defaultvalue`). Both are loaded
    (`js/bootloader.js:83-85,116-121`). Nothing in the message path connects them; the legacy validator encodes
    optionality with a trailing `?`, a second vocabulary for the same concept.
I6 (sender knows type names only). The compiler passes a string name from `RENDERACTORNAMES()`
    (`js/factory/blockcompilersblocks.js:278,281-323,357`); `SENDINSTRUCTION` accepts a type value but receives a
    string (`js/actors/mailactor.js:535-541`). Validation then resolves the type by `ACTORNAME` vocabulary first
    and by global `GETMESSAGETYPE(TYPE)` only as fallback (`js/actors/mailactor.js:58-65`). The type value and
    its `iface` are already in the same runtime at send time (`js/messagetypes.js:7-12`) but the sender never
    holds them.
I7 (report-side attribution, from source). The defect is sender-side: `blockcompilersblocks.js:325-357` emits
    fields that the addressed receiver types do not declare. The receiver types are narrow by design
    (per-command declarations in `renderactorhandlerqueries.js` / `renderactorhandlerlayout.js`). The validation
    message is a second, UX-side defect at `mailactor.js:84-89,560-562`. The exact failing type for the element
    `layout_apply_read` is not in this tree (the element is defined in a pipeline program outside the read set);
    the types it can address are in the DOMQUERY `switch` (`blockcompilersblocks.js:281-323`) and the ones
    whose declarations were not opened this pass are `SETLAYOUT`, `RELAYOUT`, `PROPERTY`, `GETLAYOUT`'s
    siblings in `renderactorhandlersetters.js` / `renderactorrelayout.js` / `renderactor.js` — recorded as an
    owed read, not asserted.

## DEPENDENCIES

D1. `js/messagetypes.js` (load position 25-30 in `js/bootloader.js:25-30`) provides `messagetype`,
    `optionaltype`, `stringtype`, `objecttype`, `arraytype`, `numbertype`, `booleantype`, `anytype`,
    `replyonlytype`, `defaultedtype`, `GETMESSAGETYPE`, `REGISTERMESSAGETYPE` — the vocabulary every proposal
    builds on.
D2. `js/actors/actorcore.js` (manifest row `js/bootloader.js:50-82`) provides `ACTORCONSUMERS`,
    `INFERDISPATCHSTRATEGY`, `DISPATCHTOACTOR`, `ENSUREENVSLICE`, `GETACTORSTATE`.
D3. `js/actors/mailactor.js` (manifest row `js/bootloader.js:116-121`) provides `SENDINSTRUCTION`,
    `REGISTERACTORMESSAGE`, `RESOLVEHANDLER`, `EXTRACTPAYLOAD`, `INVOKEHANDLER`, `WAITFORMAILBOX`,
    `GENERATETAG`, `SENDRESPONSE`; `MAILACTORVALIDATE`, `MAILACTORINTERFACES`, `MAILACTORENVELOPEKEYS` exist in
    the file but are not in its `provides` list.
D4. `js/factory/pipelineorchestration.js` (`exchange` :1-22, `sendandawait` :24-54) — the caller path of the
    failing send; uses `SENDINSTRUCTION` with `'BLOCKCOMPILER'` as sender and `{ responsetype }` as
    `RESPONSESPEC` (`:6-9,17-20`).
D5. `js/actors/renderactorhandlerqueries.js` (manifest row `js/bootloader.js:172-178`),
    `renderactorhandlerlayout.js` (`:193-201`), `renderactorhandleranimation.js` (`:179-189`),
    `renderactorhandlercontainers.js` (`:437-442`), `renderactorlegibility.js` (`:205-222`),
    `renderactorrelayout.js` (`:229-237`), `renderactorhandlersetters.js` (`:190-192`) — receiver declarations
    per message type; `REGISTERACTORMESSAGE('RENDERACTOR', ..., handler)` at the foot of each.
D6. `js/factory/blockcompilersblocks.js` (manifest row `js/bootloader.js:296-300`) — the sender; DOMQUERY
    compiler `:210-398`.
D7. `js/bootloader.js` — `pipelinesmanifest` order and `provides` lists (`:1-467`), `checkexistence`
    (`:473-480`), `checkrequirements` (`:510-526`).

## AFFECTED FILES

Read set (whole files; numbers from the read tool's own report for this pass):

| path | lines | bytes |
|---|---|---|
| js/actors/mailactor.js | 751 | 19647 |
| js/actors/executionactor.js | 689 | 27214 |
| js/actors/renderactor.js | 282 | 9177 |
| js/actors/renderactorhandlerlayout.js | 654 | 28741 |
| js/actors/renderactorhandlerqueries.js | 278 | 10171 |
| js/actors/renderactorprimitives.js | 206 | 7620 |
| js/factory/blockcompilersblocks.js | 648 | 33226 |
| js/factory/pipelineorchestration.js | 561 | 19587 |
| js/messagetypes.js | 233 | 8311 |
| js/messageregistry.js | 246 | 7437 |
| js/bootloader.js | 595 | 31597 |

read partially: none.

Probed and absent (single-file `read_file` returning `not_found`; treated as existence answers, sibling hint
lists not quoted as files): `index.html`, `ARCHITECTURE.md`, `js/actors/renderactor_types.js`,
`js/messagetype.js`.

Owed reads (named, not taken this pass): `js/actors/renderactorrelayout.js`,
`js/actors/renderactorhandlersetters.js`, `js/actors/renderactorhandlertheme.js`,
`js/actors/renderactorhandlercontainers.js`, `js/actors/renderactorhandleranimations.js`'s peers — for the
declarations of `SETLAYOUT`, `RELAYOUT`, `SETHTML`, `SETSTYLE`, `SETVALUE`, `PANELBUILD`, etc., to complete the
per-command type table; and the pipeline program defining `layout_apply_read` (outside this repository).

## WORK ITEMS

W1. Decide the OPTIONS contract for the DOMQUERY read/layout message types: either `OPTIONS` is declared on
     those types (an optional `objecttype()`) or the compiler stops putting `OPTIONS` on the wire for commands
     whose type does not declare it. (User-stated: the type/parser work does not itself fix the missing OPTIONS;
     this item is that repair and it is owned by the user.)
W2. Read `renderactorrelayout.js` and `renderactorhandlersetters.js` to complete the per-command iface table
     before formalization.
W3. Reconcile or retire `MESSAGEREGISTRY.validate` (I5) so one vocabulary of field specs exists.
W4. Relieve `INST`/`EXECUTION` writers of the choice of field-stripping policy: P1-P5 state it here.

## PROPOSALS

### P1 — Structured validation result with expected interface

ID: P1

PROBLEM: `MAILACTORVALIDATE` returns `{valid, error, type}` where `error` is a flat string
(`js/actors/mailactor.js:50-92`); `SENDINSTRUCTION` throws `[MAILACTOR] Message validation failed for
<RECIPIENT>: <string>` (`:560-562`). Neither names the recipient type's declared fields, so the pipeline author
cannot see what the message should have carried (the reported failure, `undeclared fields: OPTIONS`, is exactly
this case).

RATIONALE: the type value already exposes `structure()` returning `{name, required, optional, replyonly}`
(`js/messagetypes.js:116-129`) and `iface` with `{kind, optional, replyonly, defaultvalue}` per field (`:97-101`).
The metadata exists; the result object throws it away.

INTENDED CHANGE: in `js/actors/mailactor.js`, change `MAILACTORVALIDATE(ACTORNAME, MESSAGE)` to return a total
result object with these fields (all always present):
`{valid: boolean, error: string|null, type: string|null, recipient: string, reason: string|null,
received: string[], missing: string[], undeclared: string[], replyonly: string[],
expected: {name: string, required: string[], optional: string[], replyonly: string[]}|null}`.
Parameters: `ACTORNAME` (string, required — recipient actor name), `MESSAGE` (object, required — flat envelope).
Behaviour: (a) non-object message → `reason: 'not-an-object'`; (b) non-string/absent type → `reason:
'missing-type'`; (c) unknown type → `reason: 'unknown-type'`; (d) `ENTRYTYPE.validate(MESSAGE)` failure →
`reason: 'field-type'` with `missing` = names from the validator's `missing required field <K>` errors and
`undeclared` empty; (e) reply-only fields present → `reason: 'reply-only'` with names in `replyonly`;
(f) undeclared defined fields → `reason: 'undeclared'` with names in `undeclared` and `expected` filled from
`ENTRYTYPE.structure()`; (g) `received` = own non-envelope defined keys in message order; (h) `missing` in
the `field-type` case only, or the required-in-iface list absent from the message; `error` keeps the existing
human text so existing throw messages stay readable, the fields carry the structure.
Precondition: `ENTRYTYPE` (vocabulary entry type or `GETMESSAGETYPE(TYPE)`) resolved before the shape checks.
Postcondition: for every input, `valid === false` implies `reason` non-null and at least one of
`missing`/`undeclared`/`replyonly` non-empty except the three shape reasons; `valid === true` implies all four
arrays empty. Failure modes: none thrown from `MAILACTORVALIDATE`; every failure is a returned `reason`.
Mechanical check: read `js/actors/mailactor.js:50-92` and assert the return literal contains the nine keys and
that the throw site (`:560-562`) quotes `VALIDATION.error` unchanged.

AFFECTED FILES: `js/actors/mailactor.js` (only). Load position: manifest row 116-121, after `actors/actorcore.js`,
before the renderactor handler files.

AFFECTED SECTIONS: `js/actors/mailactor.js:50-92` (`MAILACTORVALIDATE`), `js/actors/mailactor.js:558-567`
(validation call site in `SENDINSTRUCTION`), optionally `:701-706` (`MAILCONSUMEONE` log line consumes
`VALIDATION.error`, unchanged).

RELEVANT TERMS: VALIDATION RESULT, REASON, RECEIVED KEYS, EXPECTED STRUCTURE, REQUIRED FIELD, OPTIONAL FIELD,
REPLY-ONLY FIELD, UNDECLARED FIELD, MISSING FIELD, RECIPIENT, MESSAGE TYPE.

ACCEPTANCE CRITERIA: (1) `VALIDATION.reason` takes exactly one of `not-an-object`, `missing-type`,
`unknown-type`, `field-type`, `reply-only`, `undeclared`, or is `null` when valid — mechanically: the string
literal in `MAILACTORVALIDATE` contains no other assignment to `reason`. (2) `expected` equals
`ENTRYTYPE.structure()` — mechanically: the object literal assigns `expected` from `ENTRYTYPE.structure()`
(no field names retyped). (3) Every existing caller of `VALIDATION.error` still compiles: `error` is a string
or null.

### P2 — Sender payload built from the declared type (no union bag on the wire)

ID: P2

PROBLEM: `SENDINSTRUCTION` spreads every own key of `PAYLOAD` onto the flat message
(`js/actors/mailactor.js:547-554`) and validation rejects any defined key the addressed type does not declare
(`:72-89`). `messagetype.produce` (filters to iface + defaults, `js/messagetypes.js:153-172`) and `project`
(filters to declared keys, `:174-181`) exist and are never called in the send path. The DOMQUERY compiler
therefore must send one union object for all 35 commands (`js/factory/blockcompilersblocks.js:325-357`), and a
single runtime-defined extra key (`OPTIONS`) aborts the whole element task.

RATIONALE: the declared type is the receiver's contract; the sender should construct through it, not against
it. Stripping undeclared keys at the send boundary is the only policy that removes the coupling: adding a
payload key for one command can no longer break a type that never declared it, and a type declaration change
can no longer silently change what other senders deliver.

INTENDED CHANGE: add `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` in `js/actors/mailactor.js` immediately
after `MAILACTORVALIDATE` (before `REGISTERACTORMESSAGE`), and route line 546-556 of `SENDINSTRUCTION` through
it. Signature: `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` → `{TYPE: string, PAYLOAD: object}`.
Parameters: `ACTORNAME` string required; `TYPEARG` type value (`typeof fn === 'function'` with `typename`) or
non-empty string, required; `PAYLOAD` object optional (null/undefined treated as `{}`). Behaviour: resolve
`ENTRYTYPE` exactly as `MAILACTORVALIDATE` does (vocabulary entry for `(ACTORNAME, TYPE)` else
`GETMESSAGETYPE(TYPE)`); when resolved, produce the payload field set as
`ENTRYTYPE.project(PAYLOAD)` minus envelope keys (`MAILACTORENVELOPEKEYS`, `js/actors/mailactor.js:26-34`);
when unresolved, keep `PAYLOAD` verbatim minus envelope keys (so the existing `unknown message type` /
`no-interface-for-recipient` errors still fire as today at `:560-567`). `SENDINSTRUCTION` then assembles
`FLATMESSAGE = {TYPE, SENDER, TAG, RECIPIENT, WAITMODE, ...built.PAYLOAD}` — key order unchanged from
`:546-556` for declared fields.
Precondition: `GETMESSAGETYPE` exists (manifest row 25-30 precedes mailactor row 116-121). Postcondition:
every own key on `FLATMESSAGE` outside the envelope is a key of the resolved type's `iface` when the type
resolves; `MAILACTORVALIDATE` therefore never reports `undeclared` from a resolved build. Failure modes:
`TYPEARG` of wrong shape → same throw as `:543` (`TYPE must be a type value or a non-empty string`);
unknown name → unchanged throw `:539` (`unknown message type`); unresolved-recipient policy unchanged.
Mechanical check: read `js/actors/mailactor.js:529-567` and assert the send path calls `MAILACTORBUILD` and
that no `forEach` over `Object.keys(PAYLOAD)` remains outside it.

AFFECTED FILES: `js/actors/mailactor.js` (only). Provides list in `js/bootloader.js:116-121` gains
`MAILACTORBUILD` (see P4).

AFFECTED SECTIONS: `MAILACTORVALIDATE` block `:50-92` (unchanged body; P1 owns it), new function after `:92`,
`SENDINSTRUCTION` `:529-567` (payload assembly lines `546-556`).

RELEVANT TERMS: SENDER BUILD, DECLARED FIELD, ENVELOPE KEY, PAYLOAD PROJECTION, RESOLVED TYPE, UNRESOLVED TYPE,
STRIPPING POLICY.

ACCEPTANCE CRITERIA: (1) A payload key not declared by the resolved type is absent from `FLATMESSAGE` —
mechanically: `MAILACTORBUILD` calls `ENTRYTYPE.project` before envelope removal. (2) A declared
required field missing from `PAYLOAD` still reaches validation and still returns `field-type`/missing — the
builder does not invent values beyond `defaultvalue` (which `project` does not apply; `produce` applies
`defaultvalue` — stated choice: `project` in P2 so missing required remains visible). (3) With an unresolved
type name, `SENDINSTRUCTION` still throws the `unknown message type` error at `:539`. (4) For a `GETLAYOUT`
message built from the union object, no `undeclared` result occurs — mechanically: the only keys remaining are
`ID` and envelope keys, per `js/actors/renderactorhandlerqueries.js:13-15`.

### P3 — Per-command message contract for DOMQUERY and compile-time validation

ID: P3

PROBLEM: the DOMQUERY compiler selects a message type by `switch` on `command.COMMAND`
(`js/factory/blockcompilersblocks.js:280-323`) and constructs one union payload (`:325-355`) whose key set has
no declaration anywhere. Nothing checks that `command.properties` carries the fields the selected type
declares, so the mismatch is discovered at instance send time (the reported throw). The block-time knowledge
needed to reject it exists: `VALIDATEDOMQUERYCOMMAND` (`js/actors/renderactorprimitives.js:48-78`) already
validates the command name and property presence at compile.

RATIONALE: the message contract has two halves — the receiver's type declaration (`messagetype` iface) and the
sender's emitted field set. The sender half must be a declared table keyed by command so it can be checked
against the receiver half before a single message is sent; otherwise the union bag will drift back.

INTENDED CHANGE: add one frozen table (`DOMQUERYMESSAGEFIELDS`) in `js/actors/renderactorprimitives.js`
immediately after `DOMQUERYCOMMANDREGISTRY` (`:1-46`): `command name (lowercase, as in the registry) → array
of message field names that command emits`, where the array is derived from the existing outbound assembly rules:
the common `['ID']` plus the field for that command (e.g. `getlayout`: `['ID', 'OPTIONS']` if W1 decides the
layout-read types accept OPTIONS, otherwise `['ID']`; `check*`/`correct*`: `['ID', 'OPTIONS']`;
`panelayout`: `['ID', 'SHAPE', 'VIEWPORT', 'HEIGHT', 'FORCE']`; `palettegenerate`: `['RULESET', 'OVERRIDES']`;
`rewritestyleattrs`: `['ID', 'RULES', 'AXES']`; `consolidatestyles`: `['ID', 'SAFEPROPS']`;
`sethtml/setposition/setstyle/setvalue/setlayout`: `['ID', 'VALUE']`; `toggleclass`: `['ID', 'CLASSNAME',
'FORCE']`; `property`: `['ID', 'NAME', 'ARGUMENTS']`; `getelements`: `['ID', 'TAGNAME', 'LIMIT']`;
`verify*`/`optimize*`: `['ID', 'OPTIONS']`; default `['ID']`). Then in `js/factory/blockcompilersblocks.js`,
`compilers[blocktypes.domquery]` outer compile (before `return wrapcompiledfn`, at `:397`), add a compile-time
check: for the `cmd`, look up `DOMQUERYMESSAGEFIELDS[cmd]` and the receiver type value via
`GETMESSAGETYPE(msgtype from RNAMES)`; every name in the field table must exist as a key of the type's `iface`
and every required key of the type (from `structure().required`) must be in the table or be an envelope key;
on violation throw an `Error` whose message names command, type, `structure().required` and the offending key(s),
with `diagnostic = {KIND: 'domquery-message-contract', CMD, TYPE, REQUIRED, MISSING, UNDECLARED}`.
Additionally the runtime `outbound` object (`:325-355`) is built from `DOMQUERYMESSAGEFIELDS[cmd]` only (each key
assigned only when listed), so the union bag is removed.
Precondition: `GETMESSAGETYPE` and `messagetype` loaded before `blockcompilersblocks.js` (manifest rows 25-30
and 116-121 precede 296-300). Postcondition: every DOMQUERY send's payload key set is a declared subset of the
addressed type; violation is detected at block compilation, before any instance runs. Failure modes:
`domquery-message-contract` (missing required / undeclared), `unknown COMMAND` (existing `:322`), and an
unresolvable `msgtype` name → contract error naming the type (not a silent skip).
Mechanical check: read `js/actors/renderactorprimitives.js:1-46` and assert the table exists with one entry per
name in `DOMQUERYCOMMANDREGISTRY.messages`; read `js/factory/blockcompilersblocks.js:325-357` and assert
`outbound` assignments are gated by that table.

AFFECTED FILES: `js/actors/renderactorprimitives.js` (table), `js/factory/blockcompilersblocks.js` (compile
check + outbound assembly). Load order: primitives row 151-155 before blockcompilersblocks row 296-300.

AFFECTED SECTIONS: `js/actors/renderactorprimitives.js:1-46` (after registry literal);
`js/factory/blockcompilersblocks.js:210-398` (`compilers[blocktypes.domquery]`, outbound `:325-357`).

RELEVANT TERMS: COMMAND→MESSAGE-TYPE SELECTION, COMMAND→FIELD DECLARATION, COMPILE-TIME CONTRACT CHECK,
PAYLOAD FIELD SET, REQUIRED FIELD, ENVELOPE KEY, CONTRACT DIAGNOSTIC.

ACCEPTANCE CRITERIA: (1) A command whose outbound key is absent from the type `iface` fails at block compile
— mechanically: the compile branch throws `diagnostic.KIND === 'domquery-message-contract'`. (2) For each
command in the registry, `DOMQUERYMESSAGEFIELDS[cmd]` exists — mechanically: the registry's message list is the
key set of the table (checked by reading both literals). (3) No `outbound` object for any command carries a key
outside its table row — mechanically: every assignment in `:325-355` is conditioned on table membership (or
moves to the table-driven build).

### P4 — Receiver interface exported as the contract surface

ID: P4

PROBLEM: `MAILACTORINTERFACES` and `MAILACTORVALIDATE` exist in `js/actors/mailactor.js:38-92` but
`js/bootloader.js:116-121` does not list them in `provides`, so they are neither existence-gated at boot nor
available to a consumer (pipeline block, facade) that wants to know, before sending, what the recipient
requires. A pipeline author learns the input shape only from the throw.

RATIONALE: the requirement "the receiver's type makes clear what the sender must input" is an export question,
not a new mechanism: the iface and `structure()` are already the specification. Exporting them, and adding one
reader that returns the declared field spec by `(ACTORNAME, TYPE)`, turns the declaration into the documented
input contract.

INTENDED CHANGE: add `MAILACTORINTERFACE(ACTORNAME, TYPE)` in `js/actors/mailactor.js` after
`MAILACTORINTERFACES` (`:45`): returns `ENTRYTYPE.structure()` (i.e. `{name, required, optional, replyonly}`)
or `null` when `(ACTORNAME, TYPE)` is unregistered; plus extend the `provides` row for `actors/mailactor.js`
in `js/bootloader.js:116-121` with `'MAILACTORVALIDATE', 'MAILACTORINTERFACES', 'MAILACTORENVELOPEKEYS',
'MAILACTORBUILD', 'MAILACTORINTERFACE'`. Parameters: `ACTORNAME` string, `TYPE` string, both required; returns
object or null; no throw. Postcondition: a consumer calling `MAILACTORINTERFACE(rec, type)` gets exactly the
declared structure the validation uses (same function `structure()`, no copy).
Failure modes: unregistered name → `null`; wrong argument types → `null` (no throw).
Mechanical check: read `js/bootloader.js:116-121` and assert the five names are in the provides array; read
`js/actors/mailactor.js` and assert `MAILACTORINTERFACE` returns `ENTRYTYPE.structure()`.

AFFECTED FILES: `js/actors/mailactor.js`, `js/bootloader.js`.

AFFECTED SECTIONS: `js/actors/mailactor.js:38-46`; `js/bootloader.js:116-121`.

RELEVANT TERMS: RECIPIENT INTERFACE MAP, TYPE STRUCTURE, EXPORTED CONTRACT, REQUIRED/OPTIONAL/REPLY-ONLY SET.

ACCEPTANCE CRITERIA: (1) Bootloader existence check covers the validation surface — mechanically:
`checkexistence` (`js/bootloader.js:473-480`) iterates `provides`; the five names appear there.
(2) `MAILACTORINTERFACE` returns `structure()` unmodified — mechanically: the function body contains
`ENTRYTYPE.structure()`.

### P5 — One type authority for resolution and validation

ID: P5

PROBLEM: `SENDINSTRUCTION` accepts a type value (`js/actors/mailactor.js:535-536`) but its callers pass name
strings (`js/factory/blockcompilersblocks.js:281-323,357`; `js/actors/executionactor.js` enqueuers pass
string literals `:644-658`). Validation resolves the type by recipient vocabulary first, then by global name
(`js/actors/mailactor.js:58-65`), so the same type name can validate against a recipient-entry type or a
global type depending on registration order; and `js/messageregistry.js:190-245` keeps a second validator with
a different iface vocabulary (`spec.endsWith('?')` vs `kind/optional`). Two authorities for one contract.

RATIONALE: a message type is declared once (`messagetype`), registered once (`REGISTERMESSAGETYPE`), attached to
a recipient once (`REGISTERACTORMESSAGE`). Validation should read the attached type value directly; a second
string-spec vocabulary in `MESSAGEREGISTRY.validate` is a duplicated contract that can disagree.

INTENDED CHANGE: (1) in `js/actors/mailactor.js` `MAILACTORVALIDATE`, resolve as: recipient entry for `TYPE`
first (`MAILACTORVOCABULARY[ACTORNAME][TYPE].type`), else `GETMESSAGETYPE(TYPE)` — keep this order and state it
in the function's comment as the single rule (it already does this at `:58-65`; the change is to make it the
only rule and to have `MAILACTORINTERFACES` and `MAILACTORINTERFACE` use the same resolver via a helper
`MAILACTORRESOLVETYPE(ACTORNAME, TYPE)`). (2) `SENDINSTRUCTION` normalises `TYPEARG` to the resolved type
value when one is registered (`GETMESSAGETYPE(TYPE)`), and calls `MAILACTORBUILD` (P2) with the type value so
the sender's project uses the same object the receiver validates against. (3) mark `MESSAGEREGISTRY.validate`
in `js/messageregistry.js` as superseded by `MAILACTORVALIDATE` in a one-line comment (`// superseded by
MAILACTORVALIDATE (mailactor.js); string-spec iface retained for legacy callers`) and leave behaviour unchanged
— removal is a separate decision.
Precondition: `GETMESSAGETYPE` loaded (`js/bootloader.js` manifest row 25-30 precedes mailactor row 116-121 and
messageregistry row 83-85 precedes neither requirement in a conflicting order). Postcondition: for any
`(ACTORNAME, TYPE)`, `MAILACTORVALIDATE`, `MAILACTORINTERFACES`, `MAILACTORINTERFACE` and `MAILACTORBUILD` all
read the same resolved type object. Failure modes: unknown type → `null` resolver → existing `unknown message
type` throws (`:539`,`:64`).
Mechanical check: read `js/actors/mailactor.js:50-65` and assert one resolver function is called by
`MAILACTORVALIDATE`, `MAILACTORINTERFACES`, `MAILACTORINTERFACE`; read `js/actors/mailactor.js:535-556` and
assert the built message uses the resolved type value when available.

AFFECTED FILES: `js/actors/mailactor.js`, `js/messageregistry.js` (comment only).

AFFECTED SECTIONS: `js/actors/mailactor.js:38-92,529-567`; `js/messageregistry.js:163-245` (comment).

RELEVANT TERMS: TYPE RESOLUTION, REGISTERED TYPE VALUE, RECIPIENT VOCABULARY ENTRY, GLOBAL TYPE REGISTRY,
SUPERSEDED VALIDATOR, TYPE AUTHORITY.

ACCEPTANCE CRITERIA: (1) One resolver — mechanically: `MAILACTORRESOLVETYPE` is defined and referenced by
name in at least `MAILACTORVALIDATE`, `MAILACTORINTERFACE`, `MAILACTORBUILD` (read the function bodies).
(2) `MESSAGEREGISTRY.validate` body unchanged — mechanically: the comment is the only diff line.

### P6 — Policy statement for undeclared fields at the boundary

ID: P6

PROBLEM: the current policy is "reject any defined undeclared field at send"
(`js/actors/mailactor.js:72-89`) applied to a sender that unions all fields; the interaction of the policy with
the union builder is the reported failure. `undefined` keys are skipped (`:76`), so the policy is value-
dependent — the same block passes or fails depending on resolved property values, which is not a property of
the type contract.

RATIONALE: the defect class is coupling between senders; the answer is a declaration the sender builds from
(P2/P3) plus a policy that is stated and mechanically checkable, not inferred from runtime key presence.

INTENDED CHANGE: with P2 in place, state the policy in `js/actors/mailactor.js` at the top of
`MAILACTORVALIDATE`: (a) a key outside the resolved type's `iface` that is present with value `undefined`
is ignored (retain `:76`); (b) a key outside the resolved type's `iface` with a defined value is an
`undeclared` failure (retain `:78-89`) — the sender is expected to build via `MAILACTORBUILD` (P2); (c) a
declared field whose value is `undefined`/`null` and is not optional with no default is a `missing`/`field-type`
failure (retain `:140-145` of `js/messagetypes.js`). Record this as the three-line policy comment; no
behavioural change beyond P1/P2.
Precondition: P1 and P2 landed. Postcondition: policy text and behaviour agree line for line.
Failure modes: none new. Mechanical check: read `js/actors/mailactor.js:72-89` and compare against the comment.

AFFECTED FILES: `js/actors/mailactor.js`.

AFFECTED SECTIONS: `js/actors/mailactor.js:50-92` (comment and retained checks).

RELEVANT TERMS: UNDECLARED FIELD POLICY, UNDEFINED KEY SKIP, DECLARED FIELD PRESENCE, SEND-BOUNDARY POLICY.

ACCEPTANCE CRITERIA: (1) The policy comment names the three cases (undefined-ignored, defined-undeclared,
declared-missing). (2) Behaviour of `MAILACTORVALIDATE` is unchanged by P6 itself — read the function before
and after.

## TERM INVENTORY

| term | definition | home |
|---|---|---|
| MESSAGE TYPE | string name (`TYPE`) selecting the receiver's declared field set; carried on the flat envelope | `js/actors/mailactor.js:54`; `js/messagetypes.js:79-111` |
| MESSAGE TYPE VALUE | the function object returned by `messagetype(NAME, SPEC)` with `typename`, `iface`, `structure`, `validate`, `produce`, `project` | `js/messagetypes.js:113-183` |
| IFACE | field map of one type: each field → `{kind, optional, replyonly, defaultvalue}` | `js/messagetypes.js:97-101` |
| FIELD SPEC / KIND | one of `string, number, boolean, object, array, function, any` — checked by `kindmatches` | `js/messagetypes.js:25-40` |
| REQUIRED FIELD | field in `IFACE` with `optional !== true` and no `defaultvalue` | `js/messagetypes.js:125-128,140-144` |
| OPTIONAL FIELD | field with `optional === true` (`optionaltype`) | `js/messagetypes.js:50-58,125-126` |
| REPLY-ONLY FIELD | field with `replyonly === true` (`replyonlytype`); rejected by `MAILACTORVALIDATE` when present on a send | `js/messagetypes.js:60-68`; `js/actors/mailactor.js:82-86` |
| DEFAULTED FIELD | field with `defaultvalue` applied by `produce` | `js/messagetypes.js:70-78,160-164` |
| ENVELOPE KEY | `TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT` — exempt from declared-field check and projected out of handler args | `js/actors/mailactor.js:26-34,75,129-133` |
| PAYLOAD | sender-supplied object of non-envelope fields; spread onto the flat message by `SENDINSTRUCTION` | `js/actors/mailactor.js:546-556` |
| FLAT MESSAGE | one object carrying envelope keys plus declared payload keys; the unit validated and dispatched | `js/actors/mailactor.js:546-556` |
| DECLARED FIELD | key present in the resolved type's `iface` | `js/actors/mailactor.js:77` |
| UNDECLARED FIELD | own defined non-envelope key absent from `iface` | `js/actors/mailactor.js:78-89` |
| VALIDATION RESULT | current `{valid, error, type}`; proposed P1 adds `recipient, reason, received, missing, undeclared, replyonly, expected` | `js/actors/mailactor.js:50-92` |
| SEND-TIME VALIDATION | `MAILACTORVALIDATE(RECIPIENT, FLATMESSAGE)` inside `SENDINSTRUCTION` before dispatch | `js/actors/mailactor.js:558-567` |
| CONSUME-TIME VALIDATION | `MAILACTORVALIDATE(MESSAGE.RECIPIENT, MESSAGE)` inside `MAILCONSUMEONE`; invalid → logwarn + DBDELETE | `js/actors/mailactor.js:701-706` |
| RECIPIENT INTERFACE MAP | `MAILACTORINTERFACES(ACTORNAME)` → `{TYPE: iface}` from the recipient vocabulary; emptiness gates send-time validation | `js/actors/mailactor.js:38-45,558-563` |
| RECIPIENT VOCABULARY | `MAILACTORVOCABULARY[ACTORNAME][TYPE] = {type, handler}` written by `REGISTERACTORMESSAGE` | `js/actors/mailactor.js:24,97-111` |
| GLOBAL TYPE REGISTRY | `MESSAGETYPEVALUESREF.current[NAME] = type value`, read by `GETMESSAGETYPE`; existence via `MESSAGETYPEEXISTS` | `js/messagetypes.js:1-24,186-209` |
| PROJECTION | `type.project(MESSAGE)` → subset of message keys present in `iface`; `type.produce(PARTIAL)` → projection + defaults + validate | `js/messagetypes.js:153-181` |
| STRUCTURE | `type.structure()` → `{name, required, optional, replyonly}` arrays | `js/messagetypes.js:116-129` |
| SENDER BUILD | proposed `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` constructing the flat payload through the resolved type | P2 |
| COMMAND→MESSAGE-TYPE SELECTION | `switch (command.COMMAND)` in DOMQUERY compiler mapping each command to a `RENDERACTORNAMES()` type name | `js/factory/blockcompilersblocks.js:280-323` |
| COMMAND→FIELD DECLARATION | proposed `DOMQUERYMESSAGEFIELDS[cmd]` table: command → emitted message field names | P3 |
| COMPILE-TIME CONTRACT CHECK | proposed DOMQUERY compile check comparing command field table against `GETMESSAGETYPE(msgtype).iface` / `structure().required` | P3 |
| OWED READ | named file/region required to complete the per-command table (`renderactorrelayout.js`, `renderactorhandlersetters.js`) | AFFECTED FILES |

No material term is used in a proposal above without a row here.

## ACCEPTANCE CRITERIA (artefact level)

AC1 (user question, type+content validation before send). After P1-P4, a message whose payload carries a
defined field that the addressed type does not declare is reported before dispatch with `recipient`, `type`,
`undeclared[]` and `expected {required, optional, replyonly}` — mechanically checkable by reading
`MAILACTORVALIDATE`'s return literal and the throw site. AC2. The DOMQUERY compiler emits no field for a
command outside that command's declared field set — checkable by reading the table and the outbound assembly.
AC3. The compile-time check throws for a command whose table names a field the type does not declare — checkable
by the `diagnostic.KIND === 'domquery-message-contract'` branch.
AC4. `MAILACTORINTERFACE(ACTORNAME, TYPE)` returns the exact structure the validator uses — same
`structure()` call.
AC5. The reported OPTIONS failure remains a separate open decision (W1): this proposal set makes it legible
(`undeclared: OPTIONS, type: <T>, expected: {required:[...], optional:[...]}`) and prevents it from recurring by
union-payload drift; it does not by itself add `OPTIONS` to any receiver type.

## REFERENCE INDEX

| reference | location |
|---|---|
| `MAILACTORVALIDATE` | `js/actors/mailactor.js:50-92` |
| `MAILACTORINTERFACES` | `js/actors/mailactor.js:38-45` |
| `REGISTERACTORMESSAGE` | `js/actors/mailactor.js:97-111` |
| `SENDINSTRUCTION` | `js/actors/mailactor.js:529-607` |
| `MAILCONSUMEONE` consume-time validation | `js/actors/mailactor.js:694-713` |
| `messagetype` and spec constructors | `js/messagetypes.js:25-184` |
| `REGISTERMESSAGETYPE` / `GETMESSAGETYPE` | `js/messagetypes.js:7-24,186-209` |
| `MESSAGEREGISTRY.validate` (superseded validator) | `js/messageregistry.js:190-245` |
| DOMQUERY compiler, type switch and outbound union | `js/factory/blockcompilersblocks.js:210-398` |
| `exchange` / `sendandawait` | `js/factory/pipelineorchestration.js:1-54` |
| `GETLAYOUT` type | `js/actors/renderactorhandlerqueries.js:13-15` |
| `CHECK*`/`CORRECT*` types with `OPTIONS` | `js/actors/renderactorhandlerlayout.js:1-40` |
| `PANELAYOUT` type | `js/actors/renderactorhandlerlayout.js:50-56` |
| `LAYOUTRECTIFY` type | `js/actors/renderactorhandlerlayout.js:250-255` |
| `VALIDATEDOMQUERYCOMMAND` | `js/actors/renderactorprimitives.js:48-78` |
| manifest `provides` for mailactor | `js/bootloader.js:116-121` |
| manifest load order (messagetypes, actorcore, messageregistry, mailactor, render handlers, blockcompilersblocks) | `js/bootloader.js:25-30,50-82,83-85,116-121,172-201,296-300` |

## FILE CYCLE ORDER

1. `js/actors/mailactor.js` — P1, P2, P4 (function part), P5, P6. Highest dependency weight; everything else
   reads its builder and result shape.
2. `js/actors/renderactorprimitives.js` — P3 table (must load before `blockcompilersblocks.js`; manifest row
   151-155 precedes row 296-300).
3. `js/factory/blockcompilersblocks.js` — P3 compile check and table-driven `outbound`.
4. `js/messageregistry.js` — P5 comment.
5. `js/bootloader.js` — P4 `provides` entries.

Receiver type declarations (`renderactorhandlerlayout.js`, `renderactorhandlerqueries.js`) are NOT in this
cycle: any change to them is W1, owned by the user, and is gated on the decision about OPTIONS.
