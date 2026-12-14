# ANALYSIS — palettegenerate residual failure after P1/P2 materialisation

Scope: `palettegenerate-residual`. First pass for this scope: no predecessor artefact exists for this scope; proposal ids start at P1 for this scope. It verifies against ANALYSIS_palettegenerate-mailvalidation-r3.md (mailvalidation scope) and governs over the residual diagnosis only. Map from predecessor ids: residual P1 verifies mailvalidation P3 (caller carrier contract). Predecessor P1 (ID field) and P2 (ruleset/overrides resolution) are materialized in the local tree (verified below) and are recorded as settled facts, not restated as proposals.

Boundary: reads are bounded by the repository root. No out-of-root file was opened in this pass. The caller declaration and the served build files are outside the root and are recorded only as owed reads where named.

## REQUIREMENTS

R1. A `domquery` block with `command.COMMAND: 'palettegenerate'` produces a RENDERACTOR message that passes `MAILACTORVALIDATE` for `PALETTEGENERATE` (`js/actors/mailactor.js:558-563`).
R2. `PALETTEGENERATE` requires `RULESET` of kind function (`js/actors/renderactorhandlertheme.js:3`), and the handler refuses a non-function (`:62-65`); the recorded design choice is caller-computed palette with a declarative rule-set object refused (`docs/DEV-ACTORS-RENDER.md:335-337`).
R3. Every outbound field with a defined value is declared in the message type or is an envelope key (`js/actors/mailactor.js:26-34`, `:72-89`).
R4. Local tree state: PALETTEGENERATETYPE declares ID as optional string (`js/actors/renderactorhandlertheme.js:1-5`); DOMQUERY resolves ruleset and overrides and assigns resolved locals to outbound (`js/factory/blockcompilersblocks.js:229-236`, `:340-343`).

## CONSTRAINTS

C1. ANALYSIS writes artefacts only (MODES §8, §10); no source write, patch or execution.
C2. No matcher, listing, count or generated script (modes-governance §1, §9).
C3. No regex in any proposed literal; ES5 var/function.
C4. Out-of-root files are outside the read set: the caller declaration and the served build copy are owed reads, not findings.
C5. The recorded design refusal of a declarative rule-set object (`docs/DEV-ACTORS-RENDER.md:335-337`) is not overturned by a proposal here; an overturning would be a user-owned design decision, not an ANALYSIS edit.

## ISSUES

I1. Repeated failure: user log reports `TASK1797274053415404lx56d palettegenerate Error: [MAILACTOR] Message validation failed for RENDERACTOR: field RULESET expected function got object`, raised at `js/actors/mailactor.js:562`, with the block-compiler frame `innerfn https://gassahara.github.io/pipelines/js/factory/blockcompilersblocks.js:345` and `sendandawait pipelineorchestration.js:25`.

I2. Served-copy line witness: in the current local `js/factory/blockcompilersblocks.js`, line 345 is `      return sendandawait('RENDERACTOR', msgtype, outbound, mailboxresolve('mailboxwaittimeout'), RNAMES.DOMRESULT)` (read lines 330-345); before the P2 edit the same call was line 337 (pre-state read at plan time and recorded in TRACE_EXECUTION). The frame cites line 345, so the failing run executed a copy carrying the 8-line P2 insertion. This is a run witness only (which copy ran); attribution is settled from the source below. Whether the served copy also carries the P1 ID line is not witnessed by any frame in the log (no `renderactorhandlertheme.js` frame) and stays unverified.

I3. Value analysis under the post-P2 code: the palettegenerate branch sets `outbound.RULESET = resolvedruleset` and `outbound.OVERRIDES = resolvedoverrides` (`js/factory/blockcompilersblocks.js:340-343`). `resolvedruleset` is `props.ruleset` unchanged when it is not a string, or `compilepathaccessor(props.ruleset)(env)` when it is a string carrying path characters or named in `sig.inputs` (`:229-236`). The validation error states the delivered value has `typeof === 'object'` (`js/messagetypes.js:35-40`, `:131-151`). Therefore either (a) `props.ruleset` is a non-string object passed through unchanged, or (b) `props.ruleset` is a resolveable string whose env resolution returned an object. In both cases the carrier resolves to a declarative object, not a function.

I4. Consistency with the frozen predictions: ANALYSIS r3 P2 acceptance criterion (d) predicted exactly this error text for an object `props.ruleset`; FORMAL P2 Q1 and I1 state non-string pass-through. The run is a confirmation of the frozen transformation, not a contradiction of it; P2 neither converts objects nor was specified to.

I5. Remaining locus: the framework message contract (`RULESET: functiontype()`, theme:3; handler refusal theme:62-65; design record docs:335-337) is intact and the bridge is behaving as specified; the value provided by the caller declaration resolves to an object. The caller declaration is outside this repository root and was not opened; which subcase of I3 holds (a or b), and the exact expression supplying it, is an owed read.

I6. P1 served presence unverified: if the served `renderactorhandlertheme.js` were an older copy lacking the ID field, the next validation error after the caller supplies a function RULESET would be `undeclared fields: ID` (mailactor.js:74-89); the local tree's type has (theme:2) and therefore satisfies that gate on the local copy. This is publication provenance and is not collapsed into the source verdict.

I7. Design alternative: accepting a declarative rule-set object in `PALETTEGENERATE` would require defining a palette computation inside the render layer, the alternative refused at `docs/DEV-ACTORS-RENDER.md:335-337`; it is not specified anywhere in the read set and is not proposed. If the caller's declaration model cannot carry a function carrier, that conflict is a user-owned design decision, not an ANALYSIS conclusion.

## DEPENDENCIES

D1 js/actors/mailactor.js:26-34 envelope keys; :50-92 MAILACTORVALIDATE; :546-563 SENDINSTRUCTION flattening and validation throw.
D2 js/messagetypes.js:35-48 kindmatches/spec constructors; :131-151 messagetype.validate.
D3 js/actors/renderactorhandlertheme.js:1-5 PALETTEGENERATETYPE (ID, RULESET functiontype, OVERRIDES); :62-65 handler; :150-151 registration.
D4 js/factory/blockcompilersblocks.js:210-386 domquery compiler; :229-236 ruleset/overrides resolution; :313-343 outbound; :345 sendandawait; :379-381 palette response unwrap.
D5 js/actors/renderactorprimitives.js:34 palettegenerate in messages; :36 idexempt; :61-65 id requirement.
D6 js/factory/pipelinecompilers.js:14-24 makeblock shallow copy; :271-287 containspathaccessorchars, compilepathaccessor.
D7 docs/DEV-ACTORS-RENDER.md:309-337 theme member, payload, collected refusals (read span 308-342).

## AFFECTED FILES

Read set this pass (numbers as reported by read_file):

Whole files:

| path | lines | bytes |
|---|---|---|
| js/actors/renderactorhandlertheme.js | 181 | 7010 |
| js/factory/blockcompilersblocks.js | 636 | 32313 |

Read partially:

| path | lines | bytes | span read | gap |
|---|---|---|---|---|
| js/actors/mailactor.js | 751 | 19647 | 535-574 | 1-534, 575-751 (whole-file read in earlier pass, not re-opened this pass) |
| docs/DEV-ACTORS-RENDER.md | 576 | 71061 | 308-342 | 1-307, 343-576 (earlier span 1-400; re-read target section this pass) |

Affected in-scope files: none requiring edit in this repository root.
S0 DIRECT (contract consumers, unchanged): js/actors/renderactorhandlertheme.js, js/factory/blockcompilersblocks.js.
S3 OUT OF SCOPE / owed read: the caller pipeline declaration (outside root). Also the served build copies (publication) are outside root and not read.

## WORK ITEMS

W1: the caller declaration supplies a legal function carrier for `command.properties.ruleset` (residual P1). Requires opening that file in scope; outside root, no roster position.
W2: verify the served `renderactorhandlertheme.js` copy carries the ID field (I6); owed read of the served copy, not performed.
W3: if the caller declaration cannot legally carry a function (carrier F or S), the design refusal at docs:335-337 is a user-owned decision; record it upstream, do not implement a semantic change downstream.

## PROPOSALS

### P1 — caller declaration supplies a function-valued ruleset carrier

PROPOSAL ID: P1
PROBLEM: the failing run reaches RENDERACTOR validation with RULESET of type object (I1, I3). The message contract requires a function (`js/actors/renderactorhandlertheme.js:3`, `:62-65`) and the recorded design refuses a declarative rule-set object (`docs/DEV-ACTORS-RENDER.md:335-337`). The bridge now resolves string carriers (js/factory/blockcompilersblocks.js:229-236) and passes non-strings through; the value still arriving as object means the caller's carrier is an object (directly, or through an env path that returns an object), not a function.
RATIONALE: a function-valued field can only be satisfied by a function; the framework side is materialized and behaves as specified (I4), so the remaining repair is at the value source.
INTENDED CHANGE: In the pipeline declaration that constructs the palettegenerate block, `command.properties.ruleset` is set to a legal carrier value: (F) a value v with `typeof v === 'function'`, or (S) a string S meeting `containspathaccessorchars(S) === true || declared block inputs contain S` whose `compilepathaccessor(S)(env)` is a function. `command.properties.overrides` is a non-null non-array object, or a string meeting the same S condition whose resolution is a non-null non-array object, or omitted. No plain object or array is used as `ruleset`. The declaration file is outside this repository root and is not named; no line can be quoted until that file is opened and pinned.
AFFECTED FILES: none in this repository (owed read outside root)
AFFECTED SECTIONS: the `palettegenerate` block declaration of the failing pipeline (exact lines unresolved until the file is opened)
RELEVANT TERMS: palettegenerate block, command.properties, props.ruleset, props.overrides, RULESET, OVERRIDES, carrier F, carrier S, resolveable string, containspathaccessorchars, compilepathaccessor, sig.inputs, env, functiontype, declarative rule-set object (refused), PALETTEGENERATE contract, owed read
ACCEPTANCE CRITERIA: (a) the declaration's ruleset carrier satisfies carrier F or carrier S; (b) no plain object or array is present as properties.ruleset; (c) the produced RENDERACTOR message passes MAILACTORVALIDATE with valid true on a local tree carrying P1/P2; (d) the acceptance row is decided by reading the declaration once it is in scope, with a mechanical typeof or env-resolution check.

Typed interface table — P1:

| item | value |
|---|---|
| mechanism | caller declaration carrier for PALETTEGENERATE RULESET |
| home file | outside repository root; NOT FOUND in this repository's read set (owed read) |
| parameter properties.ruleset | type Function OR PathString<Function>; required TRUE (message field RULESET is required); no default; legal set {v : typeof v === 'function'} U {s : typeof s === 'string' AND (containspathaccessorchars(s) OR s in block declared inputs) AND typeof compilepathaccessor(s)(env) === 'function'} |
| parameter properties.overrides | type PlainObject OR PathString<PlainObject>; optional TRUE; no default; legal set {o : typeof o === 'object' AND o !== null AND not Array} U {s : string under the same resolution condition AND resolved value is a non-null non-array object} |
| inputs | the pipeline execution env at the palettegenerate block; the block's declared input names |
| outputs | the properties bag handed to makeblock -> domquery compiler -> PALETTEGENERATE message; outbound.RULESET then has typeof 'function' |
| preconditions | P1 (ID) and P2 (resolution) present in the local tree (verified js/actors/renderactorhandlertheme.js:2, js/factory/blockcompilersblocks.js:229-236, :340-343); carrier form S additionally requires the named env path or input to resolve to a function |
| postconditions | typeof outbound.RULESET === 'function'; MAILACTORVALIDATE('RENDERACTOR', message) returns valid true when ID is a string and OVERRIDES is absent/object |
| failure modes | object/array/number/boolean ruleset: `field RULESET expected function got <kind>` (exact text observed as the current failure for object); non-resolveable string: `field RULESET expected function got string`; resolveable string resolving to undefined: `missing required field RULESET`; omitted: `missing required field RULESET`; non-object overrides: `field OVERRIDES expected object got <kind>` |
| mechanical check | once the declaration is in scope: read the declaration expression; assert typeof carrier is function, or carrier is a resolveable string and its env resolution is a function; then assert the message validates |

## TERM INVENTORY

- palettegenerate — DOMQUERY command mapped to RENDERACTORNAMES.PALETTEGENERATE (`js/factory/blockcompilersblocks.js:299`).
- command.properties / props — declaration bag (`:215`).
- RULESET — message field declared functiontype (`js/actors/renderactorhandlertheme.js:3`), assigned from resolvedruleset (`js/factory/blockcompilersblocks.js:341`).
- OVERRIDES — optional objecttype field (`theme:4`), assigned from resolvedoverrides (`blocks:342`).
- ID — optional stringtype field (`theme:2`), outbound from props.id (`blocks:314`).
- PALETTETEGENERATETYPE — type at theme:1-5.
- RENDERHANDLER_PALETTEGENERATE — handler refusing non-function RULESET, else calling it (`theme:62-65`).
- functiontype() / objecttype() / optionaltype / kindmatches — `js/messagetypes.js:42-58`, `:35-40`.
- messagetype.validate — `js/messagetypes.js:131-151`.
- MAILACTORVALIDATE — `js/actors/mailactor.js:50-92`; throw at `:562`.
- undeclared fields — `js/actors/mailactor.js:72-89`.
- compilepathaccessor — env path reader; non-string identity (`js/factory/pipelinecompilers.js:277-287`).
- containspathaccessorchars — true iff string contains `.`, `[` or `]` (`:271-275`).
- resolution predicate Resolve(S) — typeof S === 'string' AND (containspathaccessorchars(S) OR S in sig.inputs).
- resolvedruleset / resolvedoverrides — locals declared at `blocks:229`, `:233`; values assigned `:231`, `:235`.
- carrier F — function-valued properties.ruleset.
- carrier S — resolveable-string properties.ruleset resolving to a function.
- declarative rule-set object (refused) — the alternative recorded at `docs/DEV-ACTORS-RENDER.md:335-337`.
- caller-computed palette — the recorded choice at `docs/DEV-ACTORS-RENDER.md:335-337`.
- served-copy line witness — blockcompilersblocks.js:345 in the log equals the post-P2 sendandawait line in the local file (`blocks:345`); provenance of which copy ran, not a verdict.
- owed read — a file outside the repository root not opened in this pass (caller declaration; served build copies).

## ACCEPTANCE CRITERIA

AC1 (residual P1): the caller declaration carries a legal function carrier (F or S); no declarative rule-set object is passed as RULESET; the produced message validates true when checked; decided by a read of that file in scope.
AC2 (no in-root source change): no proposal here edits js/actors/renderactorhandlertheme.js or js/factory/blockcompilersblocks.js; both are verified to carry P1/P2 (lines cited) and are settled facts in this scope.
AC3 (boundary): no claim rests on a file outside the repository root; the caller declaration and served build copies are named as owed reads.
AC4 (design boundary): the refused declarative-object alternative is not proposed; a conflict there is a user-owned decision (I7).
AC5 (presentation): this complete artefact is exposed in the reply and written at the repository root.

## REFERENCE INDEX

- js/actors/mailactor.js:26-34, :50-92, :558-563 (read span 535-574 this pass)
- js/messagetypes.js:35-48, :131-151
- js/actors/renderactorhandlertheme.js:1-5, :62-65, :150-151 (whole file read this pass)
- js/factory/blockcompilersblocks.js:210-386, :229-236, :299, :313-343, :345 (whole file read this pass)
- js/actors/renderactorprimitives.js:34, :36, :61-65
- js/factory/pipelinecompilers.js:14-24, :271-287
- docs/DEV-ACTORS-RENDER.md:308-342 (recorded refusal at :335-337)
- TRACE_EXECUTION.md (pre-P2 send line 337 and post-P2 send line 345 evidence)
- ANALYSIS_palettegenerate-mailvalidation-r3.md (P1/P2/P3 predecessor proposals; map: residual P1 verifies predecessor P3)

## FILE CYCLE ORDER

No in-repository file cycle is open in this scope. The only file named is the caller pipeline declaration outside the repository root (owed read, no roster position). Predecessor materialization files js/actors/renderactorhandlertheme.js and js/factory/blockcompilersblocks.js are already COMPLETE and verified in-place; no second cycle is scheduled for them here.
