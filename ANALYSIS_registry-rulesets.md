# ANALYSIS: registry-rulesets

Pass statement. First pass for scope `registry-rulesets` (no predecessor artefact for this scope was opened; the
root cannot be listed in a semantic mode, so proposal ids start at P1 for this scope). It extends, without
retracting, the message-contract findings (ANALYSIS r1-r5: message type + content type + parser). No instrument
scan. No source write.

Read set this pass (whole-file numbers from the read tool):
`js/actors/renderactorprimitives.js` 292/11878 (partial read `:130-292`, rest carried from the P13 pass),
`js/factory/blockcompiler.js` 149/5608 (whole), `js/factory/legibilityprofile.js` 230/25683 (whole),
`js/factory/motionvocabulary.js` 309/10457 (whole). Carried: `js/bootloader.js` 597 (manifest), `js/actors/mailactor.js`
834, `js/messagetypes.js` 452, `js/actors/renderactor*.js` from r5.

Object of analysis: registration surfaces and their validators, and the rule/language tables — the places where the
pipeline represents "type" as a string in an object property and validates by property inspection (the OOP-style
shape the user names).

## REQUIREMENTS

R1 A registry entry is a typed declaration: its kind, its inputs/outputs signatures and its name are one value;
   the name is derived from the declaration, not duplicated as a string in parallel lists.
R2 Validation of a registered artifact is a parse of its declaration against a declared type, not a hand-written
   property-presence/typeof scan; a parse failure names path/expected/received.
R3 Cross-file consistency (manifest `provides`, manifest `owner/types`, handler registration, switch tables) is
   checked mechanically against the declarations, not by `typeof <global> !== 'undefined'` and string lookup.
R4 Rulesets (legibility rows, motion vocabulary, DOMQUERY commands) are typed data + a type-dependent parser in
   JS; a metric/command/kind is an enum value in a declared domain, and dispatch on it is by parsed value.
R5 Hand parsers scattered per rule table (number+unit parsing, enum membership, row shape checking) converge into
   declared parsers over declared types, reusable across the languages that currently each re-parse the same
   shapes (numbers with units, enum strings, mapped key lists, row records).
R6 No regex; flat globals; browser-only; manifest load order preserved.

## CONSTRAINTS

C1 Bootloader manifest: every entry carries `src`, `provides` (global names), optional `source`, `requires`,
   `owner` + `types` (message type names), and boot gates: `checkexistence` (typeof global present),
   `checkregistration` (`typeof RESOLVEHANDLER(owner, type) === 'function'`), `checkstateregistration`,
   `checkrequirements` (`bootloader.js:473-526`). `owner/types` is a parallel string list of what handlers register
   (`:147-149,251-269` etc.).
C2 Message type registration stores the type value on the recipient vocabulary
   (`REGISTERACTORMESSAGE`, `mailactor.js:97-111`); the manifest's `owner/types` repeats the same names as strings;
   message types already carry `iface`, `structure()`, `validate()` and the parser `MAILPARSE`
   (`messagetypes.js`), so the declaration exists — the manifest list is a second, unchecked copy.
C3 Block compiler registration is three mutable maps keyed by string:
   `registerblockcompilerextension(KIND, KEY, VALUE)` where KIND ∈ {'blocktypes','compilers','analyzers'}
   (`blockcompiler.js:38-86`); `makecompilerconstants` merges constants and extensions (`:94-115`); `compileblock`
   looks up `constants.compilers[block.type]` and `constants.analyzers[block.type]` by string and calls
   `compiler(block, block.id, blockio, inherited)` / `analyzer(block)` (`:140-148`). Block types themselves are a
   string-literal object (`:18-32`). No signature is declared or checked for any registered function.
C4 DOMQUERY command surface is four parallel string representations: `DOMQUERYCOMMANDREGISTRY`
   (`getters/setters/messages` arrays + `idexempt` + `setterreqs`, `renderactorprimitives.js:1-46`),
   `DOMQUERYMSGTYPEFOR` switch of 40 cases (`blockcompilersblocks.js`), `DOMQUERYMESSAGEFIELDS` and
   `DOMQUERYBLOCKPROPERTIES` (40 rows each, `renderactorprimitives.js:48-132`), and `VALIDATEDOMQUERYCOMMAND`
   (`:134-164`) which validates by `indexOf` over concatenated arrays and per-setter property-name checks.
   Measured mismatch: `messages` omits `getviewport/getscreen/matchmedia` (present in `getters` and in the switch);
   `messages` includes `canonical`, which is not a DOMQUERY command (own compiler `blocktypes.canonical`) — the
   lists disagree and no check exists.
C5 Legibility ruleset is a data DSL of property objects: `LEGIBILITYPROFILE.rows` (56 rows, each an object with
   `ROW, ORDER, CONCERN, DOC, SC, LEVEL, METRIC, SCOPE, THRESHOLD, UNIT, EXEMPT, FIX, ANNOTATE, STATUS, EVIDENCE`,
   `legibilityprofile.js:9-65`); membership sets exist as arrays/string lists (`profiles`, `families`, `extra`,
   `notes`, `excluded`); shape checking is a hand-written property scan `legibilityisrow` (`:185-203`); dispatch on
   `METRIC` is string branching `LEGIBILITYCHECKDISPATCH` (`renderactorlegibility.js:548-562`); `LEGIBILITYEXEMPT`
   branches on string tokens (`:145-155`).
C6 Motion ruleset: kinds/commands/clocks/easings are string maps (`motionvocabulary.js:1-64`); `MOTIONKIND` looks
   up by linear string scan (`:68-76`); `MOTIONNUMBER` is a hand-written number/unit parser (`:105-137`);
   `MOTIONDESUGAR` branches on kind strings to build AST timelines (`:258-308`); `MOTIONCOMMANDSPEC` declares
   fields per command as string arrays (`:57-64`). `js/factory/motionlanguage.js` (the string language parser) was
   not opened this pass — owed read.
C7 `MOTIONNUMBER`, `VALIDATEDOMQUERYCOMMAND`, `legibilityisrow`, `SUDETECT*` and analogous parsers each re-parse
   the same shapes (number + unit, enum membership, key membership, row records).

## ISSUES

I1 (registration by string with parallel copies). Message types are registered as values
   (`REGISTERACTORMESSAGE(ACTOR, TYPEVALUE, handler)`) and re-listed as string arrays in `bootloader.js`
   `owner/types` (`:147-149,251-269,458-466`); the gate checks only that `RESOLVEHANDLER(owner, type)` is a
   function (`:482-492`). A type can be registered and missing from the manifest, or listed and not registered —
   both are silent until a specific gate runs; the manifest name is not derived from the registry.
I2 (block compiler registry untyped). `registerblockcompilerextension(KIND, KEY, VALUE)` validates KIND and KEY by
   string and stores VALUE unchecked (`blockcompiler.js:50-68`); callers (`factory/blockcompilers*.js`
   `requires:` lists and `registerblockcompilerextension` calls in the manifest) pass functions whose arity and
   contract are conventions (`compileblock` `:140-148`). An extension can register `analyzers.x = 42` and boot
   passes; the failure appears at compile time inside `compileblock` (`analyzer(block)` call at `:144`).
I3 (DOMQUERY command lists disagree). Three representations of the command set (registry arrays, switch in
   `DOMQUERYMSGTYPEFOR`, the two tables) with measured discrepancies (C4: messages lacks the three id-exempt
   getters; includes `canonical`). `VALIDATEDOMQUERYCOMMAND` validates membership against the union of arrays
   (`:140-146`), so its accepted set differs from the compiler's switch (unknown COMMAND throw).
I4 (ruleset rows are shape-checked objects, not typed values). Legibility row attributes are untyped strings
   (`METRIC`, `UNIT`, `SCOPE`, `LEVEL`, `FIX`, `EXEMPT` tokens); `legibilityisrow` checks only threshold number,
   scope membership, VERIFIED evidence, FIX membership (`legibilityprofile.js:185-203`); `METRIC` values
   (`wcag2-ratio`, `wcag2-ratio-nontext`, `spacing`, `size`, `target`, `focus`, `structure`, `semantics`,
   `content`, `forms`, `language`, `motion`) are matched in code by string equality
   (`renderactorlegibility.js:548-562`) with a fallback `PROXY` row for unknown metrics (`:573-579`) — an unknown
   metric silently degrades to unmeasured rather than failing parse.
I5 (motion vocabulary untyped / ad-hoc parsing). Kind strings, command spec fields as arrays, easing names in
   `ANIMATIONEASE` by `===` chains (`motionvocabulary.js:146-155`), `MOTIONNUMBER` a bespoke scanner
   (`:105-137`), `MOTIONDESUGAR` branching on kind names (`:258-308`). The `MOTIONCOMMANDSPEC.fields` arrays are a
   second, unchecked declaration of what the parser and AST accept.
I6 (same shapes parsed many times). Number+unit parsing exists in `MOTIONNUMBER`; enum/string parsing duplicated
   in `MOTIONKIND`, `VALIDATEDOMQUERYCOMMAND`, `legibilityscopes/fixnames` membership checks; the common pattern
   is "type is a string, parse is a switch/indexOf, failure is an error list or a null". Types plus parsers would
   make each of these one declaration + one parser, and the same type value can drive sender, receiver and
   compile-time checks as in P7/P8 of message-contract.

## DEPENDENCIES

D1 `js/messagetypes.js` — spec constructors, `messagetype`, `MAILPARSE`/`MAILPARSEMEMBERMAP`/`MAILPARSEFAIL` (type
   + parser substrate now general).
D2 `js/actors/mailactor.js` — `REGISTERACTORMESSAGE`, `MAILACTORRESOLVETYPE`, `MAILACTORVALIDATE` (structured
   result).
D3 `js/bootloader.js` — manifest, `runpipelineboot`, `checkexistence`, `checkregistration`, `checkrequirements`.
D4 `js/factory/blockcompiler.js` — `createblockcompilerconstants`, `registerblockcompilerextension`,
   `makecompilerconstants`, `compileblock`.
D5 `js/actors/renderactorprimitives.js` — `DOMQUERYCOMMANDREGISTRY`, `VALIDATEDOMQUERYCOMMAND`, the two tables.
D6 `js/factory/legibilityprofile.js` — `LEGIBILITYPROFILE`, `legibilityisrow`, `legibilityrows`,
   `legibilityfamilystate`.
D7 `js/factory/motionvocabulary.js` — `MOTIONKINDS/CMDS/CLOCKS/EASINGS/COMMANDSPEC`, `MOTIONNUMBER`,
   `MOTIONDESUGAR`; `js/factory/motionlanguage.js` (owed read).

## AFFECTED FILES

Read this pass: `js/actors/renderactorprimitives.js` (292/11878; :130-292 read, :1-132 from P13 pass),
`js/factory/blockcompiler.js` (149/5608), `js/factory/legibilityprofile.js` (230/25683),
`js/factory/motionvocabulary.js` (309/10457). Carried: `js/bootloader.js` 595→597, `js/actors/mailactor.js` 834,
`js/messagetypes.js` 452, `js/actors/renderactorlegibility.js` 843, `js/actors/renderactorhandler*.js` as r5.
read partially: renderactorprimitives.js :130-292 (carried :1-132 from P13 pass; whole-file line count 292).
Owed: `js/factory/motionlanguage.js`, `js/factory/blockcompilers.js` (buildblockproperties/wrapblockresult),
`js/typesystem.js` validation entry points, `js/factory/blockcompilers*.js` extension registration files.

## WORK ITEMS

W1 Read `js/factory/motionlanguage.js` and `js/typesystem.js` before any formalization of P5. W2 Decide whether
the bootloader manifest stays hand-written with a generated check, or becomes derived from the type registries
(P1). W3 Confirm whether `VALIDATEDOMQUERYCOMMAND` is still called anywhere on the compile path (its call site
was not established in the read set). W4 Keep semantic decisions (metrics' thresholds, motion field sets) in the
existing profile file as data; only the type/parser layer changes.

## PROPOSALS

P1 — Registry entries carry their own declarations; manifest lists derived or checked against them

ID P1. PROBLEM: `bootloader.js` repeats message-type names as strings (`owner/types`) and global names as
`provides`, checked only by `typeof RESOLVEHANDLER(owner,type) === 'function'` and `typeof global !== 'undefined'`
(`:473-492`); a registered type can be absent from the manifest and vice versa. RATIONALE: a type value is the
declaration; name lists are a second copy that drifts (the same defect class as the DOMQUERY tables). INTENDED
CHANGE: (a) add `TYPEDECLARATION(TYPEVALUE)` returning one record `{NAME, IFACE, STRUCTURE, CONTENTTYPE}`-like
descriptor (name = `typename`, iface = `iface`, structure cached) as a value; (b) bootloader
`checkregistration` for each manifest `owner/types` entry resolves the entry via `MAILACTORRESOLVETYPE(owner,
type)` and requires a type value with `iface` and a bound handler (not a `typeof` on a name); (c) add a manifest
self-check `checkmanifesttypes()` that walks `REGISTERACTORMESSAGE` calls' registry (`MAILACTORVOCABULARY`) and
reports any registered `(owner,type)` not listed in the manifest `owner/types`, and any listed not registered —
returned as failures in `runpipelineboot` (`:528-552`). Parameters: `checkmanifesttypes()` no args → array of
`{OWNER, TYPE, KIND:'missing-from-manifest'|'missing-from-registry'}`; no throw. AFFECTED FILES:
`js/bootloader.js` (gates), `js/actors/mailactor.js` (declaration reader). SECTIONS:
`bootloader.js:482-526`, `mailactor.js: MAILACTORVOCABULARY`. RELEVANT TERMS: REGISTRY ENTRY, TYPE DECLARATION,
MANIFEST LIST, REGISTRATION GATE. ACCEPTANCE: (1) a registered type absent from the manifest produces a
`missing-from-manifest` failure — mechanically: the check iterates `MAILACTORVOCABULARY` and manifest arrays;
(2) handler binding checked via resolver not `RESOLVEHANDLER` name string alone; (3) boot failure report shape
unchanged.

P2 — Typed block-compiler extension registration

ID P2. PROBLEM: `registerblockcompilerextension(KIND, KEY, VALUE)` takes string KIND and stores any VALUE
(`blockcompiler.js:50-68`); `compileblock` calls `constants.compilers[block.type]` / `analyzers[block.type]`
assuming function signatures (`:140-148`); block types are string literals (`:18-32`). RATIONALE: the extension
surface is a typed registry (kind → signature), not an open string map. INTENDED CHANGE: add declared extension
type values in `js/factory/blockcompiler.js`: `BLOCKCOMPILEREXTENSIONKINDS` (frozen map) and a
`registerblockcompilerextension(KIND, KEY, VALUE)` that validates: KIND is one of the three typed kinds; KEY is a
non-empty string; VALUE satisfies the declared arity/type for the kind (`compilers`: function of 4 params
producing a function; `analyzers`: function of 1 param returning `{valid:boolean, errors:string[]}`;
`blocktypes`: string or object with `fn` string) — failure returns a structured `{valid:false, errors[]}` or
throws with `diagnostic = {KIND:'blockcompiler-extension-invalid', KIND, KEY, REASON}`; `compileblock` keeps its
call shapes. Params: 3, required. Postcondition: no invalid extension is stored; `makecompilerconstants` merges
only validated entries. AFFECTED FILES: `js/factory/blockcompiler.js` (`:38-86,94-115,140-148`). RELEVANT TERMS:
EXTENSION KIND, EXTENSION VALUE, COMPILER SIGNATURE, ANALYZER SIGNATURE, REGISTRY VALIDATION. ACCEPTANCE:
(1) `registerblockcompilerextension('analyzers','x',42)` fails with that diagnostic — mechanically: typeof
branch in the validator; (2) boot/build path unchanged for valid entries; (3) block type constants preserved.

P3 — One DOMQUERY command table as the single command declaration

ID P3. PROBLEM: command set exists as four string lists that disagree (C4/I3): `DOMQUERYCOMMANDREGISTRY`
fields, `DOMQUERYMSGTYPEFOR` switch, `DOMQUERYMESSAGEFIELDS`, `DOMQUERYBLOCKPROPERTIES`; validation uses
`indexOf` over concatenated arrays (`renderactorprimitives.js:134-164`). RATIONALE: one declared command record
per command (kind, members row, block properties, message type name, exempt flag, setter requirements) is a
single source; validator, tables and switch become reads of that record. INTENDED CHANGE: add
`DOMQUERYCOMMANDS` in `js/actors/renderactorprimitives.js` (replacing the four lists): one entry per switch
command (40 entries): `{CMD, KIND:'getter'|'setter'|'message', MSGTYPE:'GETHTML'|…, MEMBERS:[…],
BLOCKPROPS:[…], IDEXEMPT:boolean, REQUIREDPROPS:[…] }`; derive `DOMQUERYMESSAGEFIELDS[c] = MEMBERS`,
`DOMQUERYBLOCKPROPERTIES[c] = BLOCKPROPS` by copy at build; `DOMQUERYMSGTYPEFOR(cmd, NAMES)` reads
`DOMQUERYCOMMANDS[cmd].MSGTYPE`; `VALIDATEDOMQUERYCOMMAND(CMD, PROPS)` reads the entry (unknown CMD → error;
required props = REQUIREDPROPS). `canonical` is not an entry (its own compiler). Params: none (frozen table).
Postcondition: one command table; every consumer derives from it; the three id-exempt commands carry
`IDEXEMPT:true` and `MEMBERS:[]`. AFFECTED FILES: `js/actors/renderactorprimitives.js`, `js/factory/blockcompilersblocks.js`
(`DOMQUERYMSGTYPEFOR`). RELEVANT TERMS: COMMAND DECLARATION, COMMAND KIND, REQUIRED PROPS, EXEMPT COMMAND, DERIVED
TABLE. ACCEPTANCE: (1) table has exactly the 40 switch commands, one record each — mechanically: key count and
`MSGTYPE` presence for all; (2) `messages` omission / `canonical` inclusion defect gone (no `canonical` key, the
three exempt getters present with `IDEXEMPT:true`) — read the literal; (3) `DOMQUERYMESSAGEFIELDS` and
`DOMQUERYBLOCKPROPERTIES` equal the table rows (equality check over the 40 keys).

P4 — Legibility rows: a declared row type + a profile parser in JS

ID P4. PROBLEM: `LEGIBILITYPROFILE.rows` are untyped property objects validated by hand (`legibilityisrow`,
`legibilityprofile.js:185-203`); `METRIC`, `UNIT`, `SCOPE`, `LEVEL`, `FIX`, `EXEMPT` are untyped strings matched
in code (`renderactorlegibility.js:145-155,548-562`); unknown metric degrades silently to PROXY (`:573-579`).
RATIONALE: the ruleset is a type. Declaring the row content type once (with enums for metric/unit/scope/level/fix
and a token set for exempt) and parsing the profile at load gives: one parse failure naming row id and member
path; dispatch on the parsed enum value; no unknown-metric silent PROXY. INTENDED CHANGE: in
`js/factory/legibilityprofile.js` declare `LEGIBILITYMETRICS` (enum of the 12 metric names),
`LEGIBILITYUNITS`, `LEGIBILITYSCOPES`, `LEGIBILITYLEVELS`, `LEGIBILITYFIXES`, `LEGIBILITYEXEMPTTOKENS`, and a
parser `PARSELEGIBILITYPROFILE(PROFILE)` → `{ok, profile: {rows: [...parsed rows with typed fields...]}, errors:
[{path, reason, received}]}|{ok:false, errors}` validating every row against the declared row type
(`ROW` string, `ORDER` number, `LEVEL` ∈ enum, `METRIC` ∈ enum, `SCOPE` ∈ enum, `THRESHOLD` finite number, `UNIT`
∈ enum, `EXEMPT` ⊆ tokens, `FIX` ∈ fixes|null, `STATUS` ∈ {VERIFIED, PROXY, HOUSE}, `EVIDENCE` string for
VERIFIED); `legibilityrows(profile)` returns parsed rows; `LEGIBILITYCHECKDISPATCH` switches on parsed metric
enum (same branches); unknown metric = parse error, not PROXY (`renderactorlegibility.js:573-579` replaced by an
error). Params: `PROFILE` object (the existing frozen literal). Postcondition: every row in the shipped profile
parses; a profile with an unknown metric fails parse with `{path:'rows[i].METRIC', reason:'enum', received}`.
AFFECTED FILES: `js/factory/legibilityprofile.js`, `js/actors/renderactorlegibility.js`
(`LEGIBILITYCHECKDISPATCH`, `LEGIBILITYEXEMPT`, `SULEGIBILITYCHECK`). RELEVANT TERMS: ROW TYPE, METRIC ENUM,
EXEMPT TOKEN SET, PROFILE PARSER, PARSE FAILURE PATH. ACCEPTANCE: (1) the 56 shipped rows parse — mechanically:
each row has the declared members; (2) an unknown `METRIC` yields a parse error with that path; (3) `FIX`
membership checked by enum; (4) `renderactorlegibility.js` dispatch takes the parsed metric value, no string
`row.METRIC ===` comparisons.

P5 — Motion: declared motion value type + parser shared with motionlanguage

ID P5. PROBLEM: motion kinds/commands/easings are string maps (`motionvocabulary.js:1-64`), `MOTIONKIND` linear
scan (`:68-76`), `MOTIONNUMBER` a bespoke number/unit parser (`:105-137`), `MOTIONDESUGAR` branches on kind
strings (`:258-308`), `MOTIONCOMMANDSPEC.fields` string arrays duplicate what parser/AST accept. `motionlanguage.js`
owed. RATIONALE: motion values (kind, easing, duration, distance, number+unit) are a declared type; one parser
yields a typed motion value consumed by `MOTIONDESUGAR`, `ANIMATIONEASE`, the AST builders and `motionlanguage`'s
string input. INTENDED CHANGE: in `js/factory/motionvocabulary.js` declare `MOTIONTYPES` (`KINDS`, `CMDS`,
`CLOCKS`, `EASINGS` as frozen enum maps, plus a `MOTIONNUMBERTYPE` with `kind:'number'`, `unit` enum
`{'' ,'px','em','rem','%','s','ms','deg','rad'}`) and `PARSEMOTIONVALUE(SOURCE)` → `{ok, value, error:{path,
reason, expected, received}}` parsing: kind ∈ KINDS, easing ∈ EASINGS, clock ∈ CLOCKS, duration/cadence/distance/
dwell finite numbers ≥0, opacity string/number in [0,1], number+unit string into `{value: number, unit: string}`
(replacing `MOTIONNUMBER`'s ad-hoc return with a success/failure tagged value); `MOTIONDESUGAR` takes the parsed
value; `MOTIONKIND`/`MOTIONCOMMAND` look up enum maps with `hasOwnProperty`; `MOTIONCOMMANDSPEC` field lists
validated against the parser's declared fields at load (parse of the spec itself). Params: `SOURCE` object.
Postcondition: every shipped motion kind/command/easing parses; an unknown kind fails with path `kind`; a
malformed numeric string fails with path for the member. AFFECTED FILES: `js/factory/motionvocabulary.js`,
`js/factory/motionlanguage.js` (owed read before this section can be finalised; its scanner imports the same
number/enum parser), `js/factory/blockcompilersanimation.js` (consumer of motion values; owed read). RELEVANT
TERMS: MOTION VALUE, NUMBER+UNIT VALUE, EASING ENUM, KIND ENUM, PARSER, PARSE FAILURE. ACCEPTANCE: (1)
`PARSEMOTIONVALUE({kind:'spin', duration:'800ms'})` yields typed value or a path-named failure — mechanically:
parser literal contains the enum memberships and the number+unit branch; (2) unknown kind → `{ok:false,
error.path:'kind'}`; (3) no string `===` chain remains in `ANIMATIONEASE`/`MOTIONDESUGAR` (they read parsed enum
values); (4) motionlanguage consumes `PARSEMOTIONVALUE` (conditional on W1 read).

## TERM INVENTORY

| term | definition | home |
|---|---|---|
| REGISTRY ENTRY | one declared record in a registry (type value, handler, descriptor) | `mailactor.js:97-111`; P1 |
| TYPE DECLARATION | the type value plus its shape (`iface`, `structure()`) | `messagetypes.js`; P1 |
| MANIFEST LIST | `owner/types` / `provides` string arrays in `bootloader.js` | `bootloader.js:1-467` |
| REGISTRATION GATE | bootloader check of a declared name (`checkexistence`, `checkregistration`) | `bootloader.js:473-499` |
| EXTENSION KIND | `'blocktypes'|'compilers'|'analyzers'` selector in `registerblockcompilerextension` | `blockcompiler.js:50-68`; P2 |
| COMPILER SIGNATURE | `(block, id, blockio, inherited) -> fn` | `blockcompiler.js:140-148`; P2 |
| ANALYZER SIGNATURE | `(block) -> {valid, errors[]}` | `blockcompiler.js:142-146`; P2 |
| COMMAND DECLARATION | one command record (kind, msgtype, members, block props, exempt, required props) | P3 |
| COMMAND KIND | getter/setter/message | `renderactorprimitives.js:1-46`; P3 |
| DERIVED TABLE | `DOMQUERYMESSAGEFIELDS`/`DOMQUERYBLOCKPROPERTIES` read from the command table | P3 |
| ROW TYPE | declared shape of a legibility row | `legibilityprofile.js:9-65`; P4 |
| METRIC ENUM | closed metric names used by dispatch | `renderactorlegibility.js:548-562`; P4 |
| EXEMPT TOKEN SET | closed exempt tokens per row | `legibilityprofile.js:10-64`; P4 |
| PROFILE PARSER | `PARSELEGIBILITYPROFILE(PROFILE)` | P4 |
| MOTION VALUE | parsed kind/easing/clock/number+unit/duration value | `motionvocabulary.js:1-64`; P5 |
| NUMBER+UNIT VALUE | `{value:number, unit:string}` parsed under a unit enum | `motionvocabulary.js:105-137`; P5 |
| PARSE FAILURE | `{reason, path, expected, received}` as `P8` of message-contract | `messagetypes.js`; P4/P5 |

## ACCEPTANCE CRITERIA (artefact level)

AC1 The registry/ruleset places are characterised as string-keyed registry entries + hand shape checks, grounded
in the read files (C1-C7, I1-I6). AC2 Each proposal states a typed declaration + parser and one mechanical check.
AC3 The direction requested (several rulesets/languages converge in type-dependent parsers in JS instead of
DSLs) is stated as P3 (DOMQUERY), P4 (legibility), P5 (motion), P2 (extensions), P1 (manifest vs registry).
AC4 Owed reads named (motionlanguage.js, blockcompilers.js, typesystem.js; VALIDATEDOMQUERYCOMMAND call site).

## REFERENCE INDEX

`js/factory/blockcompiler.js:5-16,18-32,38-86,94-115,121-149`; `js/bootloader.js:1-467,473-526,528-552`;
`js/actors/mailactor.js:97-111`; `js/messagetypes.js` (types/parser); `js/actors/renderactorprimitives.js:1-46,
48-132,134-164`; `js/factory/blockcompilersblocks.js` (`DOMQUERYMSGTYPEFOR`); `js/factory/legibilityprofile.js:1-230`;
`js/actors/renderactorlegibility.js:145-155,548-582`; `js/factory/motionvocabulary.js:1-64,68-91,105-155,258-309`.

## FILE CYCLE ORDER (for a later materialization cycle; not executed here)

1. `js/actors/renderactorprimitives.js` + `js/factory/blockcompilersblocks.js` — P3 single command table.
2. `js/factory/legibilityprofile.js` + `js/actors/renderactorlegibility.js` — P4 row type/parser.
3. `js/factory/motionvocabulary.js` (+ `motionlanguage.js` after W1) — P5 motion type/parser.
4. `js/factory/blockcompiler.js` — P2 typed extension registry.
5. `js/actors/mailactor.js` + `js/bootloader.js` — P1 declaration-based registration gates.
