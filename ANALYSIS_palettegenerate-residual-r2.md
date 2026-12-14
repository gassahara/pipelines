# ANALYSIS — palettegenerate residual failure — PASS 2 (r2): consumer verified, block gate specified

Verifies against: ANALYSIS_palettegenerate-residual.md (residual pass 1) and ANALYSIS_palettegenerate-mailvalidation-r3.md (predecessor scope).
Governs over: residual pass 1 for scope `palettegenerate-residual`.
Id map: P1 kept from residual pass 1 and restated whole with the new consumer evidence; new proposal P2 continues the numbering.
Access directive applied: ../../astro/frontend/pipelines/ is opened for this pass; the caller declaration is no longer an owed read.

## REQUIREMENTS

R1. A `domquery` block with `command.COMMAND: 'palettegenerate'` produces a RENDERACTOR message that passes `MAILACTORVALIDATE` for `PALETTEGENERATE` (`js/actors/mailactor.js:558-563`).
R2. `PALETTEGENERATE` requires `RULESET` of kind function (`js/actors/renderactorhandlertheme.js:3`); the handler refuses a non-function (`:62-65`); the recorded design choice (docs/DEV-ACTORS-RENDER.md:335-337) is caller-computed palette with a declarative rule-set object refused.
R3. The consumer declaration and the ruleset it passes must be established from the consumer files, not assumed (user directive to verify the consumer is not sending empty rules).
R4. A `palettegenerate` block whose declared or resolved `RULESET` is not a function must be refused at the block gate, before any RENDERACTOR message is sent, so the invalid message is impossible from a block (user directive: gate the BLOCKS).

## CONSTRAINTS

C1. ANALYSIS writes artefacts only (MODES §8, §10); no source write, patch or execution.
C2. No matcher, listing, count scan or generated script (modes-governance §1, §9).
C3. No regex in any proposed literal; ES5 var/function.
C4. Reads are bounded by the repository root plus the one granted path ../../astro/frontend/pipelines/. No other external file is read.
C5. The recorded refusal of a declarative rule-set object (docs/DEV-ACTORS-RENDER.md:335-337) is not overturned; the gate enforces it at block level.

## ISSUES

I1. Consumer verification — the consumer is NOT sending empty rules. `astro-pipeline.js:112` declares the block:
`astroread = appendblock(astroread, makeblock('palettegenerate', 'domquery', null, { command: { COMMAND: 'palettegenerate', properties: { id: 'approot', ruleset: astropaletteroles, overrides: {} } }, inputs: [], outputs: { palette: 'any' } }));`
`astropaletteroles` is defined at `astro-theme.js:88` as an object with four arrays: content (14 names: ink, muted, faint, edge, positions, aspects, dignity, transits, gravity, light, magnetism, spectrum, stars, conditions), status (2: statusok, statusfail), accents (6: place, sky, bodies, craft, influences, dignities), ornament (2: ornament, ornament-accent) — 24 role names total. The object is populated and defined by literal arrays; it is not empty.

I2. Consumer type vs contract: `properties.ruleset` is the object `astropaletteroles` (line 112), not a function and not a string. This is residual pass 1 issue I3 subcase (a): the DOMQUERY compiler's post-P2 branch passes a non-string through unchanged (`js/factory/blockcompilersblocks.js:229-236`, `:340-343`), so outbound.RULESET is that object and `messagetype.validate` fails with the reported `field RULESET expected function got object` at `js/actors/mailactor.js:562`.

I3. Served-copy witness confirmed: the failing log frame cites `blockcompilersblocks.js:345`, which is the `sendandawait` line in the current post-P2 file (read at lines 334-351); the pre-P2 line was 337. P2 is present in the executed copy; the failure is exactly its acceptance criterion (d) for an object ruleset.

I4. Block gate absent in the live path: the domquery compiler has no compile-time carrier check and no pre-send type guard (`js/factory/blockcompilersblocks.js:210-215`, `:229-243`, `:340-345`). `createblockanalyzers` returns analyzers only for fn and writer (`js/factory/fnblock.js:568-583`); `compileblock` dispatches `constants.analyzers[block.type]` (`js/factory/blockcompiler.js:140-148`), so no domquery analyzer runs. `VALIDATEDOMQUERYCOMMAND` (`js/actors/renderactorprimitives.js:48-78`) is not invoked by `compileblock` or by pipeline orchestration (`js/factory/pipelineorchestration.js`, whole file), within the files read; the standalone `validatedomqueryblock` path is not on the boot path observed.

I5. Consequence: any block can ship `properties.ruleset` as an object/array/number/boolean/undefined/empty string and the failure only surfaces later as a mail validation exception (or a missing-field error). A block-level gate closes that window before the message exists.

I6. P1 (ID) served presence remains unverified by any frame; local tree has `ID: optionaltype(stringtype())` at `js/actors/renderactorhandlertheme.js:2`. Not restated as an issue beyond this note.

## DEPENDENCIES

D1 js/factory/blockcompilersblocks.js:210-215 compiler entry; :229-236 resolution; :340-345 palettegenerate outbound and send.
D2 js/factory/fnblock.js:568-583 createblockanalyzers (fn/writer only).
D3 js/factory/blockcompiler.js:121-148 compileblock (analyzer then compiler dispatch); read whole earlier, cited lines.
D4 js/actors/renderactorprimitives.js:48-78 VALIDATEDOMQUERYCOMMAND (not on compile path per D3 and orchestration read).
D5 js/factory/pipelineorchestration.js:117-125 processelement -> compileblock; :418-465 orchestratestage (whole file read this pass).
D6 js/actors/renderactorhandlertheme.js:1-5 type, :62-65 handler.
D7 js/actors/mailactor.js:558-563 validation throw; js/messagetypes.js:131-151 validate.
D8 ../../astro/frontend/pipelines/astro-pipeline.js:112 palettegenerate block declaration; ../../astro/frontend/pipelines/astro-theme.js:88 astropaletteroles definition.

## AFFECTED FILES

Read set this pass (path | lines | bytes | span):

Granted consumer path (whole files):

| path | lines | bytes |
|---|---|---|
| ../../astro/frontend/pipelines/astro-pipeline.js | 284 | 36998 |
| ../../astro/frontend/pipelines/astro-theme.js | 165 | 15984 |

In-repository reads this pass:

| path | lines | bytes | span read |
|---|---|---|---|
| js/factory/pipelineorchestration.js | 561 | 19587 | whole |
| js/factory/blockcompilersblocks.js | 636 | 32313 | 205-244, 334-351 (whole file read in residual pass 1, unchanged) |
| js/factory/fnblock.js | 623 | 20346 | 560-584 (whole earlier) |
| js/actors/renderactorprimitives.js | 206 | 7620 | 1-45 (whole earlier) |
| js/actors/renderactorhandlertheme.js | 181 | 7010 | whole (earlier this analysis) |
| js/factory/blockcompiler.js | 149 | 5608 | whole (earlier) |

S0 DIRECT for P2: js/factory/blockcompilersblocks.js.
S0 DIRECT for P1: ../../astro/frontend/pipelines/astro-pipeline.js (consumer block), ../../astro/frontend/pipelines/astro-theme.js (ruleset object).
S1 unchanged: renderactorhandlertheme.js, mailactor.js, messagetypes.js, fnblock.js, renderactorprimitives.js.

## WORK ITEMS

W1 (P1): consumer declaration supplies a function carrier for palettegenerate RULESET; currently `astropaletteroles` object (non-empty, wrong type).
W2 (P2): insert a block-level carrier gate so a palettegenerate block with a non-function/non-resolveable ruleset cannot send a RENDERACTOR message.
W3: served build P1 presence check (deployment provenance) remains an owed read outside the granted path; local source verified.

## PROPOSALS

### P1 — consumer supplies a function-valued ruleset carrier (restated with consumer evidence)

PROPOSAL ID: P1
PROBLEM: the palettegenerate block declares `properties.ruleset: astropaletteroles` (`astro-pipeline.js:112`), and `astropaletteroles` is a non-empty declarative object (`astro-theme.js:88`: content 14, status 2, accents 6, ornament 2). The RENDERACTOR message contract requires a function (`js/actors/renderactorhandlertheme.js:3`, `:62-65`) and refuses a declarative rule-set object (`docs/DEV-ACTORS-RENDER.md:335-337`); the message is therefore rejected with `field RULESET expected function got object` (`js/actors/mailactor.js:562`). The consumer is not sending empty rules; it is sending a populated object of the wrong type.
RATIONALE: a function-valued field needs a function carrier; the framework side is materialized and behaves as frozen.
INTENDED CHANGE: in `astro-pipeline.js:112`, replace `ruleset: astropaletteroles` with a carrier value: (F) a function value (`typeof v === 'function'`) or (S) a non-empty string with path characters or a declared block input name whose `compilepathaccessor(S)(env)` is a function. `overrides: {}` remains a non-null non-array object. The declaration file is now in the granted read path; the exact function expression must be an existing or authorable palette function supplied by the consumer (no such function appears in astro-theme.js, which defines the data object only).
AFFECTED FILES: ../../astro/frontend/pipelines/astro-pipeline.js; ../../astro/frontend/pipelines/astro-theme.js (source of astropaletteroles, unchanged by P1)
AFFECTED SECTIONS: astro-pipeline.js:112 properties bag; astro-theme.js:88 astropaletteroles
RELEVANT TERMS: palettegenerate block, command.properties, props.ruleset, astropaletteroles, RULESET, carrier F, carrier S, resolveable string, compilepathaccessor, containspathaccessorchars, sig.inputs, env, functiontype, declarative rule-set object (refused)
ACCEPTANCE CRITERIA: (a) the palettegenerate block's ruleset is carrier F or carrier S; (b) no object/array is passed as ruleset; (c) with P1/P2 local source, outbound.RULESET is a function and MAILACTORVALIDATE returns valid true; (d) mechanical check: read astro-pipeline.js:112 and assert `typeof` of the ruleset expression is function, or that the string resolves to a function.

Typed interface table — P1:

| item | value |
|---|---|
| mechanism | consumer carrier for PALETTEGENERATE RULESET |
| home file | ../../astro/frontend/pipelines/astro-pipeline.js:112 |
| parameter properties.ruleset | type Function OR PathString<Function>; required TRUE; no default; legal set {v : typeof v === 'function'} U {s : typeof s === 'string' AND s.length > 0 AND (containspathaccessorchars(s) OR s in block inputs) AND typeof compilepathaccessor(s)(env) === 'function'} |
| parameter properties.overrides | type PlainObject OR PathString<PlainObject>; optional; legal non-null non-array object or resolveable string to object |
| inputs | pipeline env at the astroread stage; block inputs (currently []) |
| outputs | properties bag handed to makeblock -> domquery compiler; outbound.RULESET typeof function |
| preconditions | P1/P2 framework fields present locally (js/actors/renderactorhandlertheme.js:1-5; js/factory/blockcompilersblocks.js:229-236, :340-343) |
| postconditions | typeof outbound.RULESET === 'function'; message validates true |
| failure modes | object ruleset (current state): `field RULESET expected function got object`; empty/absent: missing or kind error; once P2 gate lands the failure moves to a block-level error before send |
| mechanical check | read line 112 and astro-theme.js:88; assert carrier type or resolution; validate message |

### P2 — block-level palettegenerate carrier gate

PROPOSAL ID: P2
PROBLEM: a palettegenerate DOMQUERY block can declare or resolve `RULESET` to a non-function (currently the object `astropaletteroles` at astro-pipeline.js:112), and the block compiler/handler path lets the invalid outbound message reach `SENDINSTRUCTION`, where it fails as a mail validation error (I4, I5). No domquery analyzer runs at compile (`js/factory/fnblock.js:568-583`; `js/factory/blockcompiler.js:140-148`), and the domquery compiler has neither a compile-time carrier check nor a pre-send type guard (`js/factory/blockcompilersblocks.js:210-215`, `:229-236`, `:340-345`).
RATIONALE: the message type is function-valued (`js/actors/renderactorhandlertheme.js:3`) and the handler refuses non-functions (`:62-65`). Gating at the block compiler turns an invalid block declaration into an immediate, named block error before any RENDERACTOR message exists, making the object/empty RULESET impossible from any block.
INTENDED CHANGE (single file js/factory/blockcompilersblocks.js; two checks):
1. Compile-time gate: inside `compilers[blocktypes.domquery] = function(merged, id, sig) {`, immediately after line 211 (the logdebug line) and before line 212 (`var innerfn`), insert:
      var gatecmd = merged.command && merged.command.COMMAND;
      if (gatecmd === 'palettegenerate') {
        var gateprops = merged.command.properties || {};
        var gaters = gateprops.ruleset;
        var gatevalid = typeof gaters === 'function' || (typeof gaters === 'string' && gaters.length > 0);
        if (!gatevalid) {
          throw new Error('[DOMQUERY] palettegenerate block "' + id + '" requires command.properties.ruleset as a function or a non-empty resolveable string, got ' + (gaters === undefined ? 'undefined' : (Array.isArray(gaters) ? 'array' : typeof gaters)));
        }
      }
2. Runtime pre-send guard: inside `innerfn`, immediately after line 236 (closing brace of the resolvedoverrides block) and before line 237 (`var resolvedaxes`), insert:
      if (cmd === 'palettegenerate' && typeof resolvedruleset !== 'function') {
        throw new Error('[DOMQUERY] palettegenerate block "' + id + '" RULESET must resolve to a function, got ' + (resolvedruleset === undefined ? 'undefined' : (Array.isArray(resolvedruleset) ? 'array' : typeof resolvedruleset)));
      }
No other line changes. No new top-level declaration. Non-palettegenerate commands take neither branch. The existing message-type refusal remains as the last line of defence.
AFFECTED FILES: js/factory/blockcompilersblocks.js
AFFECTED SECTIONS: lines 210-212 (compiler entry), lines 236-237 (after resolution, before resolvedaxes), lines 340-345 unchanged (outbound/send)
RELEVANT TERMS: DOMQUERY block, palettegenerate, command.properties, props.ruleset, RULESET, carrier F, carrier S, resolveable string, resolve predicate, compilepathaccessor, containspathaccessorchars, sig.inputs, env, resolvedruleset, outbound, functiontype, block compile gate, runtime pre-send guard, named diagnostic
ACCEPTANCE CRITERIA: (a) a palettegenerate block with ruleset object (the current astropaletteroles), array, number, boolean, undefined or empty string fails at block compile (before innerfn creation) with an Error whose message starts `[DOMQUERY] palettegenerate block "<id>" requires command.properties.ruleset as a function or a non-empty resolveable string, got <kind>`; no RENDERACTOR send occurs; (b) a palettegenerate block with a non-empty string carrier that does not resolve to a function fails inside innerfn before `sendandawait` at line 345 with `[DOMQUERY] palettegenerate block "<id>" RULESET must resolve to a function, got <kind>`; no SENDINSTRUCTION/MAILACTORVALIDATE call occurs for palettegenerate; (c) a palettegenerate block with a function ruleset, or a resolveable string resolving to a function, passes both checks, reaches the guarded send, sets outbound.RULESET to the function, and validates true; (d) blocks with any other COMMAND are unchanged in behaviour; (e) dataflow: no top-level declaration added, local identifiers bounded to compiler function/innerfn; (f) no regex used.

Typed interface table — P2:

| item | value |
|---|---|
| mechanism | DOMQUERY palettegenerate block carrier gate (compile + pre-send) |
| home file | js/factory/blockcompilersblocks.js (domquery compiler) |
| parameters | merged.command.COMMAND string; merged.command.properties object; id string; sig.inputs array of strings; env object; props.ruleset any; resolvedruleset any |
| compile precondition | gatecmd === 'palettegenerate' and (typeof props.ruleset === 'function' OR (typeof props.ruleset === 'string' AND props.ruleset.length > 0)); else throw at compile |
| runtime precondition | after resolution, typeof resolvedruleset === 'function'; else throw before outbound/send |
| postcondition | every palettegenerate send site has typeof outbound.RULESET === 'function'; non-palettegenerate unchanged |
| failure modes | compile: object/array/number/boolean/undefined/empty string -> `[DOMQUERY] palettegenerate block "<id>" requires command.properties.ruleset as a function or a non-empty resolveable string, got <kind>`; runtime: resolved non-function (undefined/object/array/number/boolean/string) -> `[DOMQUERY] palettegenerate block "<id>" RULESET must resolve to a function, got <kind>` |
| mechanical check | stage the file, node --check; assert the two inserted guards at the named anchors; assert behaviour on fixture declarations (object rejected at compile; non-resolving string rejected at runtime; function carrier sends) |

## TERM INVENTORY

- palettegenerate — DOMQUERY command (`js/factory/blockcompilersblocks.js:299`); consumer block `astro-pipeline.js:112`.
- astropaletteroles — consumer ruleset object (`astro-theme.js:88`): content 14, status 2, accents 6, ornament 2; populated, not empty.
- command.properties / props — declaration bag (`blockcompilersblocks.js:215`).
- RULESET — message field declared functiontype (`renderactorhandlertheme.js:3`); assigned from resolvedruleset (`blockcompilersblocks.js:341`).
- OVERRIDES — optional objecttype (`renderactorhandlertheme.js:4`); assigned from resolvedoverrides (`blockcompilersblocks.js:342`).
- resolvedruleset — local (`blockcompilersblocks.js:229-232`).
- carrier F — function value in properties.ruleset.
- carrier S — non-empty string with path characters or named in sig.inputs, resolving via compilepathaccessor(env) to a function.
- resolve predicate — typeof S === 'string' AND (containspathaccessorchars(S) OR S in sig.inputs).
- compile gate — the check at compiler entry in `compilers[blocktypes.domquery]` before innerfn; refuses non-function/non-string/empty/absent carrier.
- pre-send guard — the check inside innerfn after resolution; refuses resolved non-function before outbound construction/send.
- MAILACTORVALIDATE — `mailactor.js:50-92`; throw at `:562`.
- messagetype.validate / kindmatches — `messagetypes.js:131-151`, `:35-40`.
- compileblock / analyzers — `blockcompiler.js:121-148`; `fnblock.js:568-583` (fn/writer only).
- VALIDATEDOMQUERYCOMMAND — `renderactorprimitives.js:48-78`; not on compile path per read files.
- declarative rule-set object (refused) — `docs/DEV-ACTORS-RENDER.md:335-337`.
- owed read — served build copy of renderactorhandlertheme.js (deployment witness).

## ACCEPTANCE CRITERIA

AC1 (P1): astro-pipeline.js:112 carries a function carrier for ruleset; astropaletteroles object no longer passed directly; message validates true with local P1/P2 source.
AC2 (P2): blockcompilersblocks.js domquery compiler rejects non-function/non-string/empty/absent ruleset at compile, and rejects non-function resolved carrier before send; named error literals as specified; function carrier path unchanged and green.
AC3 (consumer verification): consumer is confirmed not to send empty rules; astropaletteroles has 24 populated role names and is an object of wrong type.
AC4 (boundary): only ../../astro/frontend/pipelines/ was added to the read set; no other external file opened; served rendered type file remains unverified.
AC5 (mode): no source write in ANALYSIS; artefact at repository root and exposed in the reply.

## REFERENCE INDEX

- ../../astro/frontend/pipelines/astro-pipeline.js:112 (palettegenerate block, properties id/ruleset/overrides)
- ../../astro/frontend/pipelines/astro-theme.js:88 (astropaletteroles definition)
- js/factory/blockcompilersblocks.js:210-215, :229-236, :340-345 (whole read, spans this pass)
- js/factory/fnblock.js:568-583 (createblockanalyzers)
- js/factory/blockcompiler.js:121-148 (compileblock analyzer/compiler dispatch)
- js/factory/pipelineorchestration.js (whole; processelement :117-125; orchestratestage :418-465)
- js/actors/renderactorprimitives.js:48-78
- js/actors/renderactorhandlertheme.js:1-5, :62-65
- js/actors/mailactor.js:558-563
- js/messagetypes.js:131-151
- docs/DEV-ACTORS-RENDER.md:335-337
- ANALYSIS_palettegenerate-residual.md; ANALYSIS_palettegenerate-mailvalidation-r3.md

## FILE CYCLE ORDER

1. js/factory/blockcompilersblocks.js — P2 block gate (framework side, executable in-root).
2. ../../astro/frontend/pipelines/astro-pipeline.js — P1 consumer carrier (granted path; follows the framework gate).
