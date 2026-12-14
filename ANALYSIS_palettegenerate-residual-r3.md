# ANALYSIS — palettegenerate residual — PASS 3 (r3): exact-literal refinement

Verifies against: ANALYSIS_palettegenerate-residual-r2.md (residual pass 2) and ANALYSIS_palettegenerate-residual.md (residual pass 1).
Governs over: residual r2 and r1 for scope palettegenerate-residual.
Id map: P1 and P2 kept from r2 and restated whole; P1's intended change is refined from a choice of carrier forms to one exact literal.
Access directive: ../../astro/frontend/pipelines/ is open for reading (granted in the prior turn; both consumer files re-read whole this pass).

## REQUIREMENTS

R1. A palettegenerate DOMQUERY block produces a RENDERACTOR message that passes MAILACTORVALIDATE (`js/actors/mailactor.js:558-563`).
R2. PALETTEGENERATE requires RULESET of kind function (`js/actors/renderactorhandlertheme.js:3`) and the handler refuses a non-function (`:62-65`); declarative rule-set object is the refused alternative (`docs/DEV-ACTORS-RENDER.md:335-337`).
R3. Consumer verification: consumer must be shown not to send empty rules (verified r2: non-empty object of wrong type).
R4. Gate the BLOCKS: a palettegenerate block whose declared or resolved RULESET is not a function is refused at block level before any RENDERACTOR message is sent.
R5. Every proposal must be materialisable without the instruction writer choosing a mechanism.

## CONSTRAINTS

C1. ANALYSIS writes artefacts only (MODES §8, §10).
C2. No matcher/listing/count scan/generated script (modes-governance §1, §9).
C3. No regex in any proposed literal; ES5 var/function.
C4. Reads bounded by the repository root plus ../../astro/frontend/pipelines/ (granted).
C5. The recorded refusal of declarative rule-set objects is not overturned.

## ISSUES

I1. Consumer is not sending empty rules: `astro-pipeline.js:112` sets `properties: { id: 'approot', ruleset: astropaletteroles, overrides: {} }`; `astro-theme.js:88` defines `astropaletteroles` as an object whose arrays carry 24 role names (content 14, status 2, accents 6, ornament 2). It is populated, non-empty, and of type object.
I2. Wrong type: RULESET must be a function (`theme:3`); the object passes through the P2 bridge unchanged (`blockcompilersblocks.js:229-236`, `:340-343`) and fails mail validation at `mailactor.js:562` (`field RULESET expected function got object`); the stack's blockcompilersblocks.js:345 frame matches the post-P2 send line (pre-P2 line 337), confirming the executed copy carries P2.
I3. No block gate exists: the domquery compiler (`blockcompilersblocks.js:210-215`, `:340-345`) has no compile-time carrier check and no pre-send guard; `createblockanalyzers` returns fn/writer analyzers only (`fnblock.js:568-583`); `compileblock` runs `constants.analyzers[type]` then the compiler (`blockcompiler.js:140-148`); `VALIDATEDOMQUERYCOMMAND` (`renderactorprimitives.js:48-78`) is not called by compileblock or orchestration within the files read.
I4. P1 mechanism now fixed: the consumer owns `astropalettetable` (`astro-theme.js:145`) — the palette record with roles/hex/pairs — and no palette-producing function exists in the two granted files. The minimal carrier that keeps the consumer's own data and satisfies the contract is a function literal returning that table. P1 is therefore refined to one exact literal; no choice remains.
I5. P1 ID served presence remains unverified by any frame; local theme type carries ID at line 2.

## DEPENDENCIES

D1 ../../astro/frontend/pipelines/astro-pipeline.js:112 block declaration.
D2 ../../astro/frontend/pipelines/astro-theme.js:88 astropaletteroles; :145 astropalettetable.
D3 js/factory/blockcompilersblocks.js:210-215 compiler entry; :229-236 resolution; :340-345 outbound and send.
D4 js/factory/blockcompiler.js:140-148 compileblock dispatch; js/factory/fnblock.js:568-583 analyzers (fn/writer only).
D5 js/actors/renderactorhandlertheme.js:1-5 type; :62-65 handler.
D6 js/actors/mailactor.js:558-563 validation throw; js/messagetypes.js:131-151 validate; :35-48 kinds.
D7 js/actors/renderactorprimitives.js:48-78 VALIDATEDOMQUERYCOMMAND (not on compile path in read files).
D8 docs/DEV-ACTORS-RENDER.md:335-337 recorded refusal.

## AFFECTED FILES

Whole files read this pass:

| path | lines | bytes |
|---|---|---|
| ../../astro/frontend/pipelines/astro-pipeline.js | 284 | 36998 |
| ../../astro/frontend/pipelines/astro-theme.js | 165 | 15984 |

Spans read this pass:

| path | lines | bytes | span |
|---|---|---|---|
| js/factory/blockcompilersblocks.js | 636 | 32313 | 205-249, 334-351 (whole file read in residual pass 2, unchanged) |

Earlier whole reads retained: js/actors/renderactorhandlertheme.js (181|7010), js/factory/pipelineorchestration.js (561|19587), js/factory/fnblock.js (623|20346), js/actors/renderactorprimitives.js (206|7620), js/factory/blockcompiler.js (149|5608), js/actors/mailactor.js (751|19647), js/messagetypes.js (233|8311), docs/DEV-ACTORS-RENDER.md (576|71061, span 308-342).

S0 DIRECT: ../../astro/frontend/pipelines/astro-pipeline.js (P1); js/factory/blockcompilersblocks.js (P2).
S1 unchanged: astro-theme.js, renderactorhandlertheme.js, mailactor.js, messagetypes.js, fnblock.js, renderactorprimitives.js.

## WORK ITEMS

W1 (P1): replace the object ruleset with the exact function literal returning astropalettetable.
W2 (P2): add compile-time and pre-send guards in the domquery compiler for palettegenerate.
W3: served P1 presence verification (deployment provenance, not in granted path).

## PROPOSALS

### P1 — consumer palettegenerate ruleset becomes a function returning the palette table

PROPOSAL ID: P1
PROBLEM: astro-pipeline.js:112 declares `ruleset: astropaletteroles`, a populated object (`astro-theme.js:88`, 24 role names). PALETTEGENERATE requires a function (`js/actors/renderactorhandlertheme.js:3`, `:62-65`; docs/DEV-ACTORS-RENDER.md:335-337), so the message is rejected with `field RULESET expected function got object` at `js/actors/mailactor.js:562`.
RATIONALE: the contract is function-valued; the consumer owns astropalettetable (astro-theme.js:145) as its palette record; a function literal returning that table is the minimal carrier preserving the consumer's own palette data without introducing a new palette algorithm.
INTENDED CHANGE: In `../../astro/frontend/pipelines/astro-pipeline.js` line 112, replace the exact substring
`ruleset: astropaletteroles, overrides: {}`
with
`ruleset: function (overrides) { return astropalettetable; }, overrides: {}`
No other line or character of the file changes. The function value has typeof 'function'; the DOMQUERY compiler's post-P2 branch passes it through unchanged (`blockcompilersblocks.js:229-236`, `:340-343`); the RENDERACTOR handler calls it with the overrides object (`renderactorhandlertheme.js:62-65`) and receives astropalettetable, returning it as RESPONSE.PALETTE; the domquery response branch wraps r.PALETTE into the declared output (`blockcompilersblocks.js:379-381`).
AFFECTED FILES: ../../astro/frontend/pipelines/astro-pipeline.js
AFFECTED SECTIONS: line 112, properties bag (substring `ruleset: astropaletteroles`)
RELEVANT TERMS: palettegenerate block, command.properties, props.ruleset, astropaletteroles, astropalettetable, RULESET, function carrier, function literal, overrides, RULESET(OVERRIDES||{}), RESPONSE.PALETTE, wrapblockresult, functiontype, PALETTEGENERATE contract
ACCEPTANCE CRITERIA: (a) line 112 contains `ruleset: function (overrides) { return astropalettetable; }, overrides: {}`; (b) substring `ruleset: astropaletteroles` absent; (c) typeof properties.ruleset is function; (d) handler call returns astropalettetable and RESPONSE has PALETTE defined; (e) message with TYPE PALETTEGENERATE, ID 'approot', function RULESET, OVERRIDES {} validates true.

Typed interface table — P1:

| item | value |
|---|---|
| mechanism | consumer ruleset carrier literal |
| home file | ../../astro/frontend/pipelines/astro-pipeline.js:112 |
| parameter properties.ruleset | type function; required TRUE; no default; legal value: function (overrides) { return astropalettetable; } |
| parameter properties.overrides | type object; value {}; legal non-null non-array object |
| inputs | call argument overrides (ignored by the composed return; arity 1) |
| outputs | astropalettetable object returned; outbound.RULESET typeof function; RESPONSE.PALETTE = astropalettetable |
| preconditions | astropalettetable defined in astro-theme.js:145 (same script load set as astropaletteroles); P1/P2 framework fields present locally |
| postconditions | typeof properties.ruleset === 'function'; message validates true; handler does not return ERROR |
| failure modes | if astropalettetable is undefined at call time the handler returns PALETTE undefined; message validation unaffected |
| mechanical check | read astro-pipeline.js:112 exact substring; typeof check; validate message; read astro-theme.js:145 astropalettetable definition |

### P2 — block-level palettegenerate carrier gate

PROPOSAL ID: P2
PROBLEM: a palettegenerate DOMQUERY block can declare or resolve RULESET to a non-function (current `astropaletteroles` object at astro-pipeline.js:112) and the invalid outbound message reaches SENDINSTRUCTION where it fails only at mail validation (I3). No domquery analyzer runs at compile and neither compile nor pre-send carrier check exists in the domquery compiler.
RATIONALE: message contract is function-valued; gating at the block compiler makes a non-function/empty RULESET impossible from any block and replaces a late mail exception with an immediate named block error.
INTENDED CHANGE: single file js/factory/blockcompilersblocks.js, two insertions:
1. Compile-time gate: inside `compilers[blocktypes.domquery] = function(merged, id, sig) {`, immediately after line 211 and before line 212 (`var innerfn`), insert exactly:
      var gatecmd = merged.command && merged.command.COMMAND;
      if (gatecmd === 'palettegenerate') {
        var gateprops = merged.command.properties || {};
        var gaters = gateprops.ruleset;
        var gatevalid = typeof gaters === 'function' || (typeof gaters === 'string' && gaters.length > 0);
        if (!gatevalid) {
          throw new Error('[DOMQUERY] palettegenerate block "' + id + '" requires command.properties.ruleset as a function or a non-empty resolveable string, got ' + (gaters === undefined ? 'undefined' : (Array.isArray(gaters) ? 'array' : typeof gaters)));
        }
      }
2. Runtime pre-send guard: inside `innerfn`, immediately after line 236 and before line 237 (`var resolvedaxes`), insert exactly:
      if (cmd === 'palettegenerate' && typeof resolvedruleset !== 'function') {
        throw new Error('[DOMQUERY] palettegenerate block "' + id + '" RULESET must resolve to a function, got ' + (resolvedruleset === undefined ? 'undefined' : (Array.isArray(resolvedruleset) ? 'array' : typeof resolvedruleset)));
      }
No other line changes; no top-level declaration added; both guards are inert for commands other than palettegenerate; the message-type refusal remains the last defence.
AFFECTED FILES: js/factory/blockcompilersblocks.js
AFFECTED SECTIONS: lines 210-212 (insert after 211); lines 236-237 (insert after 236)
RELEVANT TERMS: DOMQUERY block, palettegenerate, command.properties, props.ruleset, RULESET, carrier function, carry string, resolve predicate, resolvedruleset, compile gate, pre-send guard, Error message, dataflow, non-palettegenerate commands
ACCEPTANCE CRITERIA: (a) ruleset object/array/number/boolean/undefined/empty string fails at block compile before innerfn with `[DOMQUERY] palettegenerate block "<id>" requires command.properties.ruleset as a function or a non-empty resolveable string, got <kind>`, no send; (b) non-empty string carrier resolving to non-function fails in innerfn before sendandawait with `[DOMQUERY] palettegenerate block "<id>" RULESET must resolve to a function, got <kind>`, no send; (c) function ruleset or resolveable string resolving to function passes both, is assigned to outbound.RULESET and validates true; (d) other commands unchanged; (e) no top-level declaration added; (f) no regex.

Typed interface table — P2:

| item | value |
|---|---|
| mechanism | DOMQUERY palettegenerate block carrier gate (compile + pre-send) |
| home file | js/factory/blockcompilersblocks.js |
| parameters | merged.command.COMMAND (string), merged.command.properties (object), id (string), sig.inputs (string[]), env (object), props.ruleset (any), resolvedruleset (any) |
| compile precondition | gatecmd === 'palettegenerate' => typeof gaters === 'function' OR (typeof gaters === 'string' AND gaters.length > 0); else throw before innerfn exists |
| runtime precondition | after resolution, typeof resolvedruleset === 'function'; else throw before outbound/send |
| postcondition | every palettegenerate send site has typeof outbound.RULESET === 'function'; ALL other commands unchanged |
| failure modes | compile: object/array/number/boolean/undefined/empty string -> error prefix `[DOMQUERY] palettegenerate block "<id>" requires command.properties.ruleset as a function or a non-empty resolveable string, got <kind>`; runtime: resolved non-function -> error prefix `[DOMQUERY] palettegenerate block "<id>" RULESET must resolve to a function, got <kind>` |
| mechanical check | stage file, node --check; assert both inserted literals at anchors; fixture checks compile-object rejection, runtime-non-resolving-string rejection, function-carrier acceptance |

## TERM INVENTORY

palettegenerate; command.properties / props; props.ruleset; astropaletteroles; astropalettetable; RULESET; OVERRIDES; resolvedruleset; resolvedoverrides; functiontype(); objecttype(); optionaltype; kindmatches; messagetype.validate; MAILACTORVALIDATE; undeclared fields; compilepathaccessor; containspathaccessorchars; sig.inputs; env; carrier function (literal); carrier string (resolve predicate); compile gate (gatecmd/gateprops/gaters/gatevalid); pre-send guard; outbound.RULESET; RESPONSE.PALETTE; wrapblockresult; RENDERHANDLER_PALETTEGENERATE; declarative rule-set object (refused); compileblock; createblockanalyzers; VALIDATEDOMQUERYCOMMAND; served-copy line witness (345 vs 337); owed read (served theme copy).

## ACCEPTANCE CRITERIA

AC1 (P1): astro-pipeline.js:112 exact literal replaced per INTENDED CHANGE; ruleset typeof function; message validates true; handler returns astropalettetable.
AC2 (P2): blockcompilersblocks.js contains the two guards at the named anchors; object/absent/empty and non-function resolved carriers throw named errors before any RENDERACTOR send; function carriers and other commands unchanged.
AC3 (consumer verification): astropaletteroles is a non-empty object (24 role names), not empty; type mismatch confirmed.
AC4 (boundary): only ../../astro/frontend/pipelines/ added to the read set; served theme copy remains unverified.
AC5 (presentation): complete artefact exposed in the reply and written at repository root.

## REFERENCE INDEX

astro-pipeline.js:112; astro-theme.js:88,145; blockcompilersblocks.js:210-215,229-236,340-345; blockcompiler.js:140-148; fnblock.js:568-583; renderactorhandlertheme.js:1-5,62-65; mailactor.js:558-563; messagetypes.js:35-48,131-151; renderactorprimitives.js:48-78; docs/DEV-ACTORS-RENDER.md:335-337; pipelineorchestration.js whole.

## FILE CYCLE ORDER

1. js/factory/blockcompilersblocks.js — P2.
2. ../../astro/frontend/pipelines/astro-pipeline.js — P1.
