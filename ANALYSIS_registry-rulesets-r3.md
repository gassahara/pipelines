# ANALYSIS: registry-rulesets-r3 (documentation-update pass)

Pass statement. Re-entered ANALYSIS inside scope `registry-rulesets`; verifies against and governs over
`ANALYSIS_registry-rulesets-r2.md` (which verifies r1). New reads this pass (documentation set only):
`docs/README.md` (81/6,704), `docs/DEV-DOMAINS.md` (1164/74,219), `docs/COMPILER-PIPELINE.md` (281/32,541),
`docs/DEV-COMMUNICATION.md` (144/10,388), `docs/DEV-BOOTSTRAP.md` (84/5,957). No scan, no source write.

Correction carried into this pass: r2 C5 and P4 said "56 rows"; the docset measures legibility rows as **55**
(`:9-65`, `L01`-`L04` and `L06`-`L56`, `docs/DEV-DOMAINS.md:311-312`). All counts and enums below use 55.

## REQUIREMENTS (carried + one)

R1-R7 carried from r1 and r2. **R8 (documentation is the contract's definition, not a change log).** Every
proposal carries a DOCUMENTATION UPDATE field that is the complete post-change documentation: written in the
present tense as the documentation set will read, expanding the existing section (never "changed from X to Y",
never a bare changelog bullet). The documentation must be strictly larger than before: every new declaration is
named in Surface with its fields and role, every field or enum value is listed, every new refusal is written in
Contract with its diagnostic KIND and fields, and the Arguments section records the choice. The doc set's fixed
axis labels (Surface / Workings / Contract / Arguments) are kept in every per-file section touched.

## CONSTRAINTS

C6 The documentation set is `docs/` and takes every symbol's home from the manifest (`docs/README.md:78-81`).
Documents cite exact source lines; any update that follows source edits re-measures the cited lines at
materialization (the doc text below names the symbol and its file; the line numbers are the materializer's to
pin, and a doc whose citation is stale is a defect of the same class as a wrong contract).
C7 Owed documentation reads for a complete census: `docs/DEV-ACTORS-RENDER.md` (renderactorprimitives.js
section), `docs/DECISIONS.md` (entry format: what was chosen / the line that decides it / the alternative / the
cost), `docs/SYSTEM-MAP.md` (manifest row table), `docs/DEV-ACTORS-CORE.md`, `docs/DEV-DECLARATION.md`.
C8 Existing documentation that describes the pre-materialization message contract (docs/DEV-DOMAINS.md
messagetypes section, docs/DEV-COMMUNICATION.md §1,§3,§4, docs/COMPILER-PIPELINE.md §8(c)) is now stale against
the materialized tree (F1-F7); the documentation update is one act with two parts: (a) the already-materialized
contract, (b) the P1-P5 proposals.

## DOCUMENTATION UPDATE — part (a), materialized message-contract tree (F1-F7)

### docs/DEV-DOMAINS.md — `messagetypes.js` section (replaces the current Surface/Workings/Contract/Arguments)

**Surface**

Readers and registry functions: `GETDYNAMICMESSAGETYPES` · `GETMESSAGETYPE` · `GETTYPESTRUCTURE` ·
`MESSAGETYPEEXISTS` · `REGISTERMESSAGETYPE` · `UNREGISTERMESSAGETYPE`. Constructors: `messagetype`; seven base
spec constructors `stringtype`, `numbertype`, `booleantype`, `objecttype`, `arraytype`, `functiontype`,
`anytype`; three modifiers `optionaltype`, `replyonlytype`, `defaultedtype`. Contract primitives:
`copiespec`, `memberdescriptor`, `MAILPARSEMEMBERMAP`, `MAILPARSE`, `MAILPARSEFAIL`, and the envelope key table
`MESSAGEENVELOPEKEYS`. File-level state: `DYNAMICMESSAGETYPESREF`, `MESSAGETYPEVALUESREF`.

**Workings**

A spec is `{kind, optional, replyonly, defaultvalue}`; `messagetypevalidkinds` fixes the seven kinds and
`kindmatches` is the kind test (`any` passes, `array` is `Array.isArray`, `object` is a non-null non-array
object, the rest `typeof`). `messagetype(NAME, SPEC)` validates the spec, builds `IFACE` from it and returns a
function `TYPEFN` that is also a record carrying `typename`, `iface`, `structure`, `validate`, `produce`,
`project`; calling `TYPEFN` validates and returns the message or throws. `copiespec` copies a spec without
sharing it. `memberdescriptor(NAME, SPEC)` is the single member description used by every validator and by the
message formatter; `MAILPARSEMEMBERMAP(TYPEVALUE)` returns the per-key descriptor map for a type value.
`MAILPARSE(MESSAGE, TYPEVALUE)` validates a message against a type value's iface and returns the structured
result; `MAILPARSEFAIL(RESULT)` formats that result into the `[MAILACTOR]` error string.
`MESSAGEENVELOPEKEYS` is the one frozen list of reserved envelope keys; `MAILACTORENVELOPEKEYS` aliases it.
The registry is copy-on-write; `REGISTERMESSAGETYPE` refuses a conflicting re-registration and accepts an
identical one; `UNREGISTERMESSAGETYPE` removes from both maps and reports whether anything was removed.

**Contract**

Every throw carries a `[tag]` prefix; the validation throws carry a `diagnostic` payload. The structured
result of `MAILPARSE` has keys `valid`, `error`, `type`, `recipient`, `reason`, `received`, `missing`,
`undeclared`, `replyonly`, `expected`, `path`, `expectedkind`; `reason` is one of `NOT_AN_OBJECT`,
`MISSING_TYPE`, `UNKNOWN_TYPE`, `UNDECLARED`, `REPLY_ONLY`, `MISSING`, `KIND`. A failed parse has `valid:
false`, a present `error` (the formatted string) and the reason-specific fields filled: `UNDECLARED` lists the
field names not declared by the receiver type; `MISSING` lists required names; `REPLY_ONLY` names a field that
may only appear in a reply; `KIND` gives `path` and `expectedkind`. `MAILPARSEFAIL` is total on any result
object and returns the same error string `MAILACTORVALIDATE` formats. A field with a default is not required;
`produce` drops undeclared keys and applies defaults; re-registering the same function value is a no-op and
re-registering a different one is a refusal.

**Arguments**

Types are values, not declarations: a type is a function carrying its iface, validator, producer and
projector, so a consumer can hold one and pass it around. The structured result replaces an error string so a
caller can read *which* fields failed (`undeclared`, `missing`, `reason`) instead of parsing a message; the
alternative — a thrown string — made the receiver type's requirements invisible to the sender, which is the
defect this shape closes. The cost is a wider record than a boolean and one more formatter (`MAILPARSEFAIL`).

### docs/DEV-DOMAINS.md — `messageregistry.js` section, Contract paragraph addition

`validate(owner, message)` remains as written above and returns `{valid, error, type}`. It is **superseded** by
`MAILACTORVALIDATE` (`js/actors/mailactor.js`), which is the gate `SENDINSTRUCTION` calls; the body of
`validate` is unchanged and the comment on it names the successor. A reader who reaches this file first should
follow `MAILACTORVALIDATE` and read this section as the legacy shape.

### docs/DEV-COMMUNICATION.md — §1 THE MODEL (steps 3 and 5 replaced)

3. Type resolution: `MAILACTORRESOLVETYPE(OWNER, TYPE)` returns the registered type value — the type value
   itself when one is passed, the registry value for a typename string, and `null` for an unknown name; a
   string that resolves to nothing is refused.
5. When the recipient has a registered interface for the type, `MAILACTORVALIDATE(RECIPIENT, MESSAGE)` runs;
   its structured result is documented in §3. A recipient with a dispatch behaviour but no registered
   interfaces is refused (`[MAILACTOR] no-interface-for-recipient`).

### docs/DEV-COMMUNICATION.md — §3 MESSAGE TYPES AND REGISTRY (replaces the section)

- A message type is a value built by `messagetype(NAME, SPEC)` carrying `typename`, `iface`, `structure`,
  `validate`, `produce` and `project`; the envelope key list `MESSAGEENVELOPEKEYS` lives in the same file and
  `MAILACTORENVELOPEKEYS` is its alias, so envelope and content have one declaration source
  (`js/messagetypes.js`; `docs/DEV-DOMAINS.md` `messagetypes.js` section).
- A spec is `{kind, optional, replyonly, defaultvalue}`; the seven kinds are fixed by `messagetypevalidkinds`.
- `MAILPARSE(MESSAGE, TYPEVALUE)` validates content against the type iface and returns the structured result
  `{valid, error, type, recipient, reason, received, missing, undeclared, replyonly, expected, path,
  expectedkind}`; `reason` is one of `NOT_AN_OBJECT`, `MISSING_TYPE`, `UNKNOWN_TYPE`, `UNDECLARED`,
  `REPLY_ONLY`, `MISSING`, `KIND`. `MAILPARSEFAIL(RESULT)` is the one formatter for those results.
- `MAILACTORINTERFACES(OWNER)` returns the owner's interface map; `MAILACTORINTERFACE(OWNER, TYPE)` returns one
  interface; `MAILACTORRESOLVETYPE(OWNER, TYPE)` is the single resolver; `MAILACTORBUILD(TYPEVALUE, SOURCE)`
  builds a message from declared members only (projecting with the type's `project`); `MAILACTORVALIDATE`
  returns the structured result above.
- `REGISTERMESSAGETYPE` is copy-on-write and refuses a conflicting re-registration. `MESSAGEREGISTRY.validate`
  is retained, body unchanged, and marked superseded by `MAILACTORVALIDATE`.
- `MESSAGETYPES` is the frozen 128-literal name table (`GETLAYOUT` twice, 127 distinct) and
  `MAILBOXFILTERTYPES` the eight-name subset (`js/messageregistry.js:1-144`).

### docs/DEV-COMMUNICATION.md — §4 ENVELOPE, TAG, EXPECTATION (first bullet replaced; add bullet)

- Envelope fields are the frozen `MESSAGEENVELOPEKEYS` list (`js/messagetypes.js`): `TYPE, SENDER, TAG,
  RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT`; `MAILACTORENVELOPEKEYS` aliases it. `MAILPARSE` validates
  content against the receiver type; `EXTRACTPAYLOAD` projects onto the type's interface and strips the
  envelope keys; `CONTEXTARG` carries the `CONTEXT` envelope value for the orchestration send helpers (see
  `docs/DEV-DECLARATION.md`).

### docs/DEV-BOOTSTRAP.md — manifest rows paragraph addition

The two rows changed by the message contract advertise full `provides` lists: `messagetypes.js` publishes 22
names (`js/bootloader.js:25-30`) and `actors/mailactor.js` publishes 15 (`js/bootloader.js:116-121`); the
`provides` check (`checkexistence`) covers every one.

### docs/SYSTEM-MAP.md — two manifest rows

`messagetypes.js` row: provides 22 names (`js/bootloader.js:25-30`); `actors/mailactor.js` row: provides 15
names (`js/bootloader.js:116-121`). Section: `DEV-DOMAINS.md` (`messagetypes.js`), `DEV-ACTORS-CORE.md`
(mailactor), `DEV-COMMUNICATION.md`.

### docs/COMPILER-PIPELINE.md — §8 (c) A domquery block (replaces the last two paragraphs)

The block-type compiler for `domquery` refuses a block with no `COMMAND` (`[DOMQUERY] requires COMMAND`) and
then checks the block's properties against two frozen, derived tables of the single DOMQUERY command declaration
table (`js/actors/renderactorprimitives.js`): `DOMQUERYBLOCKPROPERTIES` (accepted block property names per
command) and `DOMQUERYMESSAGEFIELDS` (accepted receiver-message field names per command). The refused property
raises `domquery-block-property` with the accepted list in the message; a field the receiver type does not
declare raises `domquery-message-contract`. The receiver type name comes from `DOMQUERYMSGTYPEFOR(COMMAND,
RNAMES)`, never from a local switch. The outbound message is built from the command's declared field row
(`CANDIDATE`/`FIELDROW` projection) and sent with `sendandawait('RENDERACTOR', TYPE, OUTBOUND, …,
{PATH: RNAMES.DOMRESULT, CONTEXT: {BLOCKID, CMD, ORIGIN: 'domquery'}})`; the reply path maps actor failures
to `domquery-renderactor-failed` and passes the palette or the whole reply through `wrapblockresult`. The
compiler is wrapped once by `wrapcompiledfn(innerfn, 'domquery', id)`.

### docs/DECISIONS.md — new entry (format: chosen / line that decides / alternative / cost)

**Declarations are the documentation; a parser is the declaration's enforcement.** The type value with its
`iface`, the frozen field tables, and the structured validation result (`js/messagetypes.js`,
`js/actors/renderactorprimitives.js`, `js/factory/blockcompilersblocks.js`) are written before behaviour and
read by both the compiler and the documentation. *Alternative:* keep message contracts in prose and let each
sender construct its union bag — what produced `undeclared fields: OPTIONS`. *Cost:* every new message field
must be declared in the type and in the doc that cites it, or a testable defect exists.

## DOCUMENTATION UPDATE — part (b), the proposals P1-P5

Each proposal below is restated whole with the DOCUMENTATION UPDATE field (R8). No other field changes
relative to r2 except where the 55-row correction touches P4.

### P1 — Registry entries carry declarations; manifest checked against registry

ID P1. PROBLEM/CONSTRAINT as r2. INTENDED CHANGE as r2 (declaration descriptor; resolver-based
registration check; `checkmanifesttypes()`; report-mode drift). COMPATIBILITY CLAUSE as r2. AFFECTED FILES
`js/bootloader.js`, `js/actors/mailactor.js`. TERMS as r2.
**DOCUMENTATION UPDATE (full).**
- `docs/DEV-BOOTSTRAP.md` — replace "The four gates and one report" with "The five checks and one report":

  - `checkexistence` — every `provides` name is a defined global after that row loads
    (`js/bootloader.js:473-480`), run per row (`:561-562`).
  - `checkregistration` — for a row with `owner`, each `types` entry resolves through
    `MAILACTORRESOLVETYPE(owner, type)` to a type value that declares an `iface` and carries a handler
    function (`js/bootloader.js:482-492`); a failure is recorded as `{src, missingtypes}` and, as before,
    is collected not thrown.
  - `checkmanifesttypes` — compares every registered `(owner, type)` pair with the `owner`/`types` entries
    of the manifest and records one drift row `{OWNER, TYPE, KIND}` per disagreement, `KIND` being
    `'manifest-only'` or `'registry-only'`. At boot the rows are published in the boot report field
    `manifestdrift`; in report mode they do not fail the boot (`js/bootloader.js`).
  - `checkstateregistration` — for `WORLDMAPACTOR`, `GETACTORSTATE('WORLDMAPACTOR')` is defined
    (`js/bootloader.js:494-499`).
  - `checkrequirements` — no `requires` name is a host global (`:501-508,515-518`), and each is provided by
    an earlier row (`:519-523`).

  `runpipelineboot` aggregates load, existence, registration and requirement failures once
  (`js/bootloader.js:535-552`); the result is `{ok, failures, loaded, manifestdrift}` (`:550-551`), and the
  boot report carries `manifestdrift` whether or not `ok` is true.
- `docs/DEV-COMMUNICATION.md` §3 — add: "Every registered type is a declaration record whose `iface` is the
  receiver's statement of what it accepts; the registry and the manifest row for an owner describe the same
  set, and `checkmanifesttypes` reports any disagreement." (The §3 replacement text from part (a) is the
  surrounding section.)

AFFECTED FILES does not change; this proposal edits documentation in the same file cycle as the source.

### P2 — Typed block-compiler extension registration

ID P2. PROBLEM/CONSTRAINT as r2. INTENDED CHANGE as r2 (declared kinds/signatures; validator; report mode).
COMPATIBILITY CLAUSE as r2. AFFECTED FILES `js/factory/blockcompiler.js`. TERMS as r2.
**DOCUMENTATION UPDATE (full).** `docs/COMPILER-PIPELINE.md` §3 THE REGISTRATION TRIPLE replaced in full:

> `registerblockcompilerextension(KIND, KEY, VALUE)` accepts exactly three kinds: `'blocktypes'`, `'compilers'`,
> `'analyzers'` (`js/factory/blockcompiler.js:51-53`). `KEY` must be a non-empty string (`:54-56`).
> `VALUE` is validated against the declared signature of its kind (`js/factory/blockcompiler.js`, the
> extension-kind declaration):
>
> | kind | declared value | refusal |
> |---|---|---|
> | `'blocktypes'` | a non-empty type name string | not a string or empty |
> | `'compilers'` | a four-argument function `(merged, id, sig, inheritedproperties)` returning a function of `env` | not a function, or declared arity not four |
> | `'analyzers'` | a one-argument function `(block)` returning `{valid, errors}` | not a function, or declared arity not one |
>
> A value that fails validation is not stored. The call returns `{valid: false, errors: [...]}` naming the kind,
> the key and the field that failed; a valid registration returns `{valid: true, errors: []}` and stores the
> value. While the census of shipped extension calls is open, the validator records an invalid value on the
> extensions record (diagnostic field) and does not alter boot; once the census is closed the refusal returns
> only the failed result. The store is copy-on-write and frozen: the current tuple is copied, one kind is
> replaced, the whole record is re-frozen and swapped into `blockcompilerextensionsref.current`
> (`js/factory/blockcompiler.js:57-66`). `unregisterblockcompilerextension` is the same operation with the key
> deleted, and returns `false` instead of throwing on a bad kind or an absent key (`:70-85`).
>
> `makecompilerconstants(options)` merges in three passes over the same key space — base block types
> (`:95,99-101`), analyzers with each extension entry overwriting the same key (`:103-104`), compilers with
> each extension entry overwriting the same key (`:106-107`) — and returns `{blocktypes, inheritedkeys,
> analyzers, compilers}` (`:109-114`). Extension entries are merged after the built-ins, so a registration with
> key `'fn'` replaces the built-in entry rather than adding beside it (`:104,107`).
>
> Dispatch in `compileblock` is two lookups on `block.type`: the compiler is mandatory (`:140-141`), the
> analyzer is optional (`:142-143`) and returns `{valid, errors}` whose `errors.join(', ')` becomes the
> analysis failure message when `valid` is false (`:144-146`). A legacy `ref:` string is resolved into
> `block.behaviour` before dispatch (`:135-138`).

`docs/COMPILER-PIPELINE.md` §7 step 1 replaced: "**Register the triple.** One `registerblockcompilerextension
('blocktypes', KEY, KEY)`, one `('compilers', KEY, fn)` with the four-argument compiler shape, and optionally
one `('analyzers', KEY, fn)` with the one-argument analyzer shape; each call returns `{valid, errors}` and a
refused value is not registered (`js/factory/blockcompiler.js:50-68`; `docs/COMPILER-PIPELINE.md` §3)."

### P3 — One DOMQUERY command table (names preserved)

ID P3. PROBLEM/CONSTRAINT as r2. INTENDED CHANGE as r2 (40 records in `DOMQUERYCOMMANDS`; derived tables;
`DOMQUERYMSGTYPEFOR` and `VALIDATEDOMQUERYCOMMAND` read the record; `canonical` not an entry). COMPATIBILITY
CLAUSE as r2 (five exported names preserved). AFFECTED FILES `js/actors/renderactorprimitives.js`,
`js/factory/blockcompilersblocks.js`. TERMS as r2.
**DOCUMENTATION UPDATE (full).**
- `docs/DEV-ACTORS-RENDER.md` — new subsection under the `renderactorprimitives.js` section, "DOMQUERY command
  declarations" (full text):

  **Surface**

  `DOMQUERYCOMMANDS` — the single command declaration table, one entry per domquery command, 40 entries.
  Each entry is a frozen record: `MSGTYPE` (the RENDERACTOR message type name that carries the command),
  `FIELDS` (the block property names the command accepts, in table order), `EXEMPT` (the command's
  exemption list), `REQUIRED` (the property names a call must supply). `DOMQUERYMESSAGEFIELDS` and
  `DOMQUERYBLOCKPROPERTIES` are frozen derived tables — one row per command — over `FIELDS`;
  `DOMQUERYCOMMANDREGISTRY` is the derived view retained for compatibility. `DOMQUERYMSGTYPEFOR(CMD, NAMES)`
  returns the `MSGTYPE` for a command (or `NAMES` fallback when the command is not declared);
  `VALIDATEDOMQUERYCOMMAND(CMD, PROPS)` validates a property bag against `FIELDS` and `REQUIRED`.

  **Contract**

  `DOMQUERYCOMMANDS` is closed: a command not in the table is not a domquery command.
  `VALIDATEDOMQUERYCOMMAND` returns `{valid: true}` or `{valid: false, error}`, the error naming the command,
  the refused property and the accepted list. `canonical` is not a command: it is a block type with its own
  compiler (`js/factory/blockcompilerscanonical.js`), and its presence in the old message list was a table
  defect (removed here). The three exported names `DOMQUERYMESSAGEFIELDS`, `DOMQUERYBLOCKPROPERTIES`,
  `DOMQUERYCOMMANDREGISTRY` keep their call shapes and contents over the 40 commands.

  **Arguments**

  One record per command makes the message type name, accepted block properties and receiver message fields
  one declaration: the compiler, the validator and the documentation read the same row, so a change to a
  command is one edit in one table rather than three (switch, property table, message table) that can drift.

- `docs/DEV-DOMAINS.md` — `factory/domqueryconstants.js` Contract third paragraph replaced: "The domquery
  compiler does not read these three arrays: it reads `DOMQUERYCOMMANDS` in
  `js/actors/renderactorprimitives.js` (`docs/DEV-ACTORS-RENDER.md`, 'DOMQUERY command declarations'). The
  three arrays remain the frozen name families: `domquerymessages` names the commands that were promoted to
  messages, `domquerysetters` the writing subset and `domquerygetters` the read family, including three
  (`getviewport`, `getscreen`, `matchmedia`) that are not messages."
- `docs/COMPILER-PIPELINE.md` §8(c) replacement from part (a) already documents the compiler's read of the
  two derived tables and `DOMQUERYMSGTYPEFOR`; it is applied in the same file cycle.

### P4 — Legibility row type + profile parser

ID P4. PROBLEM/CONSTRAINT as r2, corrected to 55 rows (`docs/DEV-DOMAINS.md:311-312`; ids `L01`-`L04`,
`L06`-`L56`). INTENDED CHANGE as r2 (row type + enums; `PARSELEGIBILITYPROFILE(PROFILE)` validating rows;
parsed rows keep field names; dispatch reads parsed metric). COMPATIBILITY CLAUSE as r2 with "55 rows"; the
`EXEMPT` token enum is enumerated from the 55 shipped rows and `LEGIBILITYEXEMPT` gains the matching token
branches. AFFECTED FILES `js/factory/legibilityprofile.js`, `js/actors/renderactorlegibility.js`. TERMS as r2.
**DOCUMENTATION UPDATE (full).** `docs/DEV-DOMAINS.md` `factory/legibilityprofile.js` section replaced in
full:

**Surface**

`LEGIBILITYPROFILE` · `LEGIBILITYROWTYPE` · `PARSELEGIBILITYPROFILE` · `legibilityfixnames` ·
`legibilityscopes` · `legibilityfamilies` · `legibilityrow` · `legibilitythreshold` · `legibilitylevels` ·
`legibilityrows` · `legibilityisrow` · `legibilityisclaimed` · `legibilityfamilystate`.

**Workings**

`LEGIBILITYPROFILE` is one frozen literal with six parts: `version`, `defaults` (`profile 'aa'`, `maxpasses
8`, `mingap 12`), three named profiles, **55 rows** (`L01`-`L04` and `L06`-`L56`, so `L05` does not exist), 25
families, an `extra` list giving a reason for every row a family does not claim, three draft notes and five
excluded families.

A row is declared by `LEGIBILITYROWTYPE`: fifteen fields `ROW`, `ORDER`, `CONCERN`, `DOC`, `SC`, `LEVEL`,
`METRIC`, `SCOPE`, `THRESHOLD`, `UNIT`, `EXEMPT`, `FIX`, `ANNOTATE`, `STATUS`, `EVIDENCE`. `STATUS` takes
`VERIFIED`, `PROXY` or `HOUSE`; `SCOPE` takes the five values `legibilityscopes()` returns; `LEVEL` takes the
profile names; `FIX` is `null` or one of the fourteen `legibilityfixnames()`; `METRIC` takes the twelve
metrics the legibility check dispatcher implements; `EXEMPT` takes the token set enumerated from the 55 rows
and recognised by `LEGIBILITYEXEMPT`. `PARSELEGIBILITYPROFILE(PROFILE)` validates every row against
`LEGIBILITYROWTYPE` and the enums and returns `{valid, errors, rows}`; `legibilityrows` returns the rows of a
profile from the parsed profile (always including `HOUSE` rows); `legibilityisrow` is a wrapper over the same
check returning `{valid, errors}`.

**Contract**

No `throw`; refusals are the parse result. `PARSELEGIBILITYPROFILE` returns `{valid: true, errors: [], rows}` or
`{valid: false, errors: [...]}`, each error carrying the path `rows[i].<FIELD>` and the expected enum or kind.
A row whose `METRIC` is not one of the twelve is a parse error at path `rows[i].METRIC` — it is no longer
silently treated as a `PROXY` row by the dispatcher. A `VERIFIED` row without `EVIDENCE` and a `FIX` outside
the fourteen names are parse errors. The four query shapes are unchanged: `legibilityrow`/`legibilitythreshold`/
`legibilitylevels` → the value or `null`; `legibilityrows` → an array, possibly `[]`; `legibilityisrow` →
`{valid, errors}`; `legibilityisclaimed` → `{claimed, infamily, inextra}`; `legibilityfamilystate` →
`'CHECKED' | 'UNCHECKED'`. The two consequences remain: a row named in both a family and `extra` reports
`claimed: false`, and a family whose rows are all out of scope answers `UNCHECKED`.

**Arguments**

The profile is data; the row type makes the data declarative. The parser is shared by the load-time check and
by the dispatcher, so the metric the dispatcher reads is the metric the parser accepted. The alternative — the
hand-checked `legibilityisrow` plus a dispatch switch that silently falls back to `PROXY` — let a row with a
metric no check implements look measured; the cost is that adding a row now requires naming a metric from the
enum or the profile refuses to parse.

### P5 — Motion value parser (`MOTIONNUMBER` shape preserved)

ID P5. PROBLEM/CONSTRAINT as r2. INTENDED CHANGE as r2 (`MOTIONTYPES`; `PARSEMOTIONVALUE`; number+unit
parser; enum lookup; command-spec field check). COMPATIBILITY CLAUSE as r2 (`MOTIONNUMBER` keeps
`{VALUE, UNIT}|null`; `MOTIONKIND`/`MOTIONCOMMAND` null for unknown; `MOTIONDESUGAR` null for unknown kind;
`ANIMATIONEASE` unchanged). AFFECTED FILES `js/factory/motionvocabulary.js` (+ `motionlanguage.js` after the
owed read). TERMS as r2.
**DOCUMENTATION UPDATE (full).** `docs/DEV-DOMAINS.md` `factory/motionvocabulary.js` section, additions in
place of the current Workings paragraph on numeric helpers and the Contract table:

**Surface** (added names) — `MOTIONTYPES` · `PARSEMOTIONVALUE`.

**Workings** — `MOTIONTYPES` declares the motion vocabulary as types: the kind enum (`MOTIONKINDS` and its
desugarable/native split), the command enum (`MOTIONCMDS`), the clock enum (`MOTIONCLOCKS`), the easing enum
(`MOTIONEASINGS`), and the number+unit value type (a finite number with a unit from the declared unit enum).
`PARSEMOTIONVALUE(SOURCE)` parses a declared motion value and returns `{ok: true, value}` or `{ok: false,
error: {path, reason, expected, received}}`; enum lookups are by own property so a name such as `toString`
does not resolve to a vocabulary member. `MOTIONCOMMANDSPEC` fields are checked against the declared field
set. `MOTIONNUMBER(VALUE)` keeps its return `{VALUE, UNIT}` or `null` and is implemented over the shared
number+unit parser; `ANIMATIONLERP` interpolates only when both ends parse to the same unit and steps at the
halfway point otherwise.

**Contract** — `PARSEMOTIONVALUE(falsy or wrong kind)` → `{ok: false, error}` with the received value
in `received` and the expected kind or unit in `expected`; `PARSEMOTIONVALUE(declared value)` →
`{ok: true, value}`; `MOTIONNUMBER(unparseable)` → `null`; `MOTIONNUMBER(parseable)` → `{VALUE, UNIT}`
(the compat shape); `MOTIONKIND`/`MOTIONCOMMAND` unknown → `null`; `ANIMATIONEASE(unknown)` → `null`;
`MOTIONDESUGAR(unknown or native kind)` → `null`. No throws.

**Arguments** — the value type and its parser are one declaration: the readable grammar and the check that
enforces it are the same table (`MOTIONTYPES`). The alternative — a bespoke scanner per function
(`MOTIONNUMBER`) plus null-returning lookups — is what allowed a unit that no consumer understands to parse
into a record; the cost of the typed parser is a result record instead of a bare value, and the compat wrapper
for callers that hold the old shape.

## TERM INVENTORY (added)

DOCUMENTATION UPDATE (the complete post-change documentation text a proposal carries, written as the doc set
will read, expanding the section — not a change log), DOCSET AXIS LABELS (the fixed four labels Surface /
Workings / Contract / Arguments kept in every per-file section), STALE DOCUMENTATION (a doc citation or claim
that no longer matches the tree; a defect of the same class as a wrong contract).

## ACCEPTANCE CRITERIA (artifact level)

AC4 Each of P1-P5 carries a DOCUMENTATION UPDATE field with the complete post-change text of every doc section
it touches, present tense, larger than the section it replaces (new declarations in Surface, new refusals in
Contract with KIND and fields, choice in Arguments). AC5 Part (a) supplies the same for the materialized
message-contract tree (F1-F7) so the docset is not left describing the superseded contract. AC6 The 55-row
measurement is carried consistently (r2's "56" corrected). AC7 Owed documentation reads (DEV-ACTORS-RENDER
renderactorprimitives section, DECISIONS entry format, SYSTEM-MAP rows) are named as preconditions for
materialization, not assumed.

## REFERENCE INDEX (this pass)

docs/README.md:1-81; docs/DEV-DOMAINS.md:1-1164 (messagetypes :107-167, legibilityprofile :297-357,
messageregistry :359-414, domqueryconstants :67-105, motionvocabulary :666-731, motionlanguage :733-797);
docs/COMPILER-PIPELINE.md:1-281 (§3 :38-60, §7 :136-154, §8(c) :195-210); docs/DEV-COMMUNICATION.md:1-144
(§1 :9-27, §3 :44-55, §4 :57-70); docs/DEV-BOOTSTRAP.md:1-84 (gates :13-24, handshake :26-45).

## FILE CYCLE ORDER

Documentation edits for part (a) ride with the already-materialized files (no source change); for P1-P5 the
documentation edit lands in the same file cycle as the source edit, after line re-measurement, and belongs to
the proposal's gates.
