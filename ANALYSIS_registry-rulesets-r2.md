# ANALYSIS: registry-rulesets-r2 (consumer-contract impact pass)

Pass statement. Re-entered ANALYSIS (§1) inside scope `registry-rulesets`; verifies against and governs over
`ANALYSIS_registry-rulesets.md` (r1). Ids continue P1-P5 (repaired in place with compatibility clauses). No new
source reads this pass beyond the r1 read set (blockcompiler.js 149/5608; legibilityprofile.js 230/25683;
motionvocabulary.js 309/10457; renderactorprimitives.js 292/11878; bootloader.js 597; renderactorlegibility.js
843; blockcompilersblocks.js 692; mailactor.js 834; messagetypes.js 452). No scan, no source write.

Question: would P1-P5 break consumer contracts?

Two consumer classes in this tree: (A) pipeline-program consumers — block properties and message contracts
(the contract the P13 repair already corrected); (B) in-tree module consumers — globals that call the functions
and read the return shapes (e.g. `ANIMATIONLERP` reads `MOTIONNUMBER`'s `{VALUE, UNIT}`, `ANIMATIONLERP` at
`motionvocabulary.js:157-165`; `bootloader.js` gates call `RESOLVEHANDLER` by name; block compilers consume
`DOMQUERYMESSAGEFIELDS`/`DOMQUERYBLOCKPROPERTIES`/`DOMQUERYMSGTYPEFOR`; `renderactorlegibility.js` consumes
`LEGIBILITYPROFILE.rows`). Verdict per proposal:

| proposal | pipeline-level contract (A) | module-level consumers (B) | breaks? |
|---|---|---|---|
| P1 manifest/registry gates | none (no message type, no block property changes) | boot gates become stricter: `checkregistration` resolves type value via `MAILACTORRESOLVETYPE` and requires `iface`+handler; `checkmanifesttypes` reports registry vs manifest drift | Can fail boot where drift exists. Not a consumer break in the contract sense, but a new boot refusal risk. Needs: report-only mode first or explicit failure list; keep `checkregistration` failure object shape `{src, missingtypes}` unchanged. |
| P2 typed extension registration | none | `registerblockcompilerextension` currently accepts any VALUE (`blockcompiler.js:50-68`); after validation a bad arity/type now throws or returns invalid; existing valid extension files must satisfy the 4-param/1-param conventions (`blockcompilers*.js`, owed reads) | Breaks only invalid/lazy registrations; risk of boot break if any shipped extension does not match the assumed signatures (unverified: `blockcompilerstheory.js`, `blockcompilerslayout.js`, `blockcompilersascii.js`, `blockcompilersanimation.js`, `blockcompilerslegibility.js` not read). Needs: exact signature census before freezing the validator; keep error non-throwing until census done. |
| P3 single DOMQUERY command table | Preserves the post-P13 rows if derived tables equal current 40 rows (P13-corrected) — no message-type or block-property change | `DOMQUERYMSGTYPEFOR(cmd, NAMES)` reads `DOMQUERYCOMMANDS[cmd].MSGTYPE` — same 40-name map; `VALIDATEDOMQUERYCOMMAND` accepted set changes only at `canonical`: currently accepted (in `messages`, `renderactorprimitives.js:34`) but rejected by the compiler switch (`DOMQUERYMSGTYPEFOR` has no canonical; own compiler `blocktypes.canonical`); after P3 no `canonical` entry | Contract-neutral for valid pipelines. Only a caller feeding `canonical` to `VALIDATEDOMQUERYCOMMAND` directly sees unknown-command — and that path had no compiler support. Must keep exported names `DOMQUERYMESSAGEFIELDS`, `DOMQUERYBLOCKPROPERTIES`, `VALIDATEDOMQUERYCOMMAND`, `DOMQUERYCOMMANDREGISTRY` (compat) or consumers break. |
| P4 legibility row type + parser | none (block properties `profile` unchanged) | `LEGIBILITYPROFILE.rows` objects keep field names; `legibilityrows/legibilityrow/legibilityfamilystate/legibilityisrow` consumers see typed rows with same names. Behaviour change: unknown `METRIC` currently falls back to a PROXY row (`renderactorlegibility.js:573-579`); after P4 it fails parse — a row added by an operator with an unknown metric now fails instead of silently unmeasured. Shipped 56 rows: metrics ∈ the 12 supported in `LEGIBILITYCHECKDISPATCH` (`:548-562`) — parses; `EXEMPT` token set must be enumerated from the rows (26 tokens), not from the 5 tokens `LEGIBILITYEXEMPT` branches on (`:145-155`) | No break on shipped data. Breaks only future/operator rows with unknown metric/level/scope/fix/status — intentionally. Needs: `LEGIBILITYEXEMPT` token checks extended to the full token enum or rows with new tokens register as unexemptable; keep `legibilityisrow` as wrapper returning `{valid, errors}`. |
| P5 motion value parser | none | `MOTIONNUMBER` return shape `{VALUE, UNIT}` or null is consumed by `ANIMATIONLERP` (`motionvocabulary.js:161-165`); P5 as written replaces it with a tagged value → breaks `ANIMATIONLERP` and any external consumer (motionlanguage, blockcompilersanimation — owed reads) unless amended: keep `MOTIONNUMBER` returning `{VALUE, UNIT}` (implemented over `PARSEMOTIONVALUE`/number+unit parser); `PARSEMOTIONVALUE` is the new typed entry. `MOTIONKIND` returning null for unknown remains; `MOTIONDESUGAR` null for unknown kind remains | Real module-consumer break in the r1 formulation; repaired in P5 below. |

## REQUIREMENTS (carried + one)

R1-R6 carried from r1. R7 A registry/ruleset proposal must state its compatibility with existing consumers:
pipeline-level contracts (block properties, message types/content) are unchanged unless a proposal says otherwise;
module-level global names and return shapes are preserved or a compat wrapper is provided; stricter validation
is a stated behaviour change with its affected inputs named.

## CONSTRAINTS

C1 In-tree consumer sites seen in the read set: `blockcompilersblocks.js` uses
`DOMQUERYMESSAGEFIELDS`/`DOMQUERYBLOCKPROPERTIES`/`DOMQUERYMSGTYPEFOR` (compile check `:267-307`); `mailactor.js`
uses `MAILPARSE`/`MESSAGEENVELOPEKEYS`; `bootloader.js` gates use `RESOLVEHANDLER`, `typeof root[name]`;
`renderactorlegibility.js` uses `LEGIBILITYPROFILE.rows/families/profiles` via `legibilityrow(s)`;
`motionvocabulary.js` internal consumer `ANIMATIONLERP` uses `MOTIONNUMBER`.
C2 Message contract (types, content types, parser, block-property sets) is frozen by P13 materialization and is
not touched by P1-P5 except P3 re-expressing the same rows.
C3 `DOMQUERYCOMMANDREGISTRY` fields are referenced by `VALIDATEDOMQUERYCOMMAND` (`:134-164`) only in the read
set; other consumers are not enumerated (owed: `js/typesystem.js`, `js/factory/blockcompilers*.js`).
C4 `MOTIONNUMBER` shape `{VALUE, UNIT}|null` is consumed in-file (`ANIMATIONLERP` `:157-165`);
`motionlanguage.js` and `blockcompilersanimation.js` not read (owed).
C5 Shipped legibility rows: 56 rows, metrics all in the 12 dispatcher branches; tokens exceed the 5 branches in
`LEGIBILITYEXEMPT`.

## ISSUES

I7 (P5 breaks an internal consumer as formulated). `MOTIONNUMBER` → tagged value breaks `ANIMATIONLERP`; must be
a compat-preserving wrapper. (Repaired in P5 v2.)
I8 (P1/P2/P4 tighten behaviour where drift or unknown input previously passed silently): registry/manifest drift
(invisible), untyped extension values (invisible), unknown metric (silent PROXY). Tightening is the point, but
each can turn a silent condition into a boot/parse failure: they are behaviour changes for affected inputs and
must be listed as such, not called contract-preserving.
I9 (P3 removes `canonical` from the validator's accepted set): only a direct caller of
`VALIDATEDOMQUERYCOMMAND('canonical', …)` sees it; the DOMQUERY compiler never accepted it (own compiler), so
pipeline-level behaviour is unchanged.
I10 (exported names are the module contract): P3 must keep `DOMQUERYMESSAGEFIELDS`, `DOMQUERYBLOCKPROPERTIES`,
`DOMQUERYCOMMANDREGISTRY`, `VALIDATEDOMQUERYCOMMAND`, `DOMQUERYMSGTYPEFOR` names; P4 must keep
`LEGIBILITYPROFILE`, `legibilityisrow`, `legibilityrows`, `legibilityrow`, `legibilitythreshold`,
`legibilitylevels`, `legibilityscopes`, `legibilityfixnames`, `legibilityfamilies`, `legibilityisclaimed`,
`legibilityfamilystate`; P5 must keep `MOTIONKIND`, `MOTIONCOMMAND`, `MOTIONNUMBER`, `MOTIONDESUGAR`,
`ANIMATIONEASE`, `ANIMATIONLERP` shapes.

## DEPENDENCIES

As r1 (messagetypes.js, mailactor.js, bootloader.js, blockcompiler.js, renderactorprimitives.js,
legibilityprofile.js, motionvocabulary.js) + owed consumer files (`typesystem.js`, `blockcompilers*.js`,
`motionlanguage.js`, `blockcompilersanimation.js`, `hypervisoractor.js` for manifest entries).

## AFFECTED FILES

r1 read set; compatibility surfaces enumerated in C1/C3/C4/C5. Owed reads unchanged plus consumer files named
above for a full census before any P1/P2/P5 materialization.

## WORK ITEMS

W1 (owed) consumer census files. W2 decide boot-gate strictness mode (report vs fail) for P1. W3 confirm
`VALIDATEDOMQUERYCOMMAND` call sites. W4 keep semantic data unchanged (legibility thresholds, motion field sets).

## PROPOSALS (repaired in place: compatibility clauses added)

P1 — Registry entries carry declarations; manifest checked against registry (report-first)

ID P1. PROBLEM/CONSTRAINT as r1 (`bootloader.js:473-492` gate by name string). INTENDED CHANGE (repaired):
add `MAILACTORTYPEDECLARATION(TYPEVALUE)` descriptor; `checkregistration` resolves via
`MAILACTORRESOLVETYPE(owner, type)` requiring a type value with `iface` and a bound handler; add
`checkmanifesttypes()` returning `{OWNER, TYPE, KIND}` drift rows. COMPATIBILITY CLAUSE: `checkmanifesttypes`
runs in report mode at boot (adds a `manifestdrift` field to the boot report, does not fail boot) until the
owed consumer/registration census confirms zero drift; `checkregistration` keeps its failure record shape
`{src, missingtypes}` and its non-throwing check contract. AFFECTED FILES `bootloader.js:473-526`,
`mailactor.js`. TERMS REGISTRY ENTRY, TYPE DECLARATION, MANIFEST LIST, REGISTRATION GATE, COMPATIBILITY CLAUSE.
ACCEPTANCE: drift reported per (OWNER,TYPE) with KIND; no boot fail in report mode; resolver-based check present.

P2 — Typed block-compiler extension registration (census-gated)

ID P2. PROBLEM/CONSTRAINT as r1 (`blockcompiler.js:50-68,140-148`). INTENDED CHANGE (repaired): declare
extension kinds/signatures; `registerblockcompilerextension` validates VALUE against the declared signature;
failure returns `{valid:false, errors[]}` with `diagnostic`-style reason. COMPATIBILITY CLAUSE: exact arity census
of shipped extension calls (`blockcompilerstheory.js`, `blockcompilerslayout.js`, `blockcompilersascii.js`,
`blockcompilersanimation.js`, `blockcompilerslegibility.js`, `blockcompilerscontainers.js`) is a precondition
(W1); until that read is taken the validator runs in report mode (records invalid values, does not throw);
`compileblock` call shapes unchanged (`compiler(block, block.id, blockio, inherited)`, `analyzer(block)`).
AFFECTED FILES `blockcompiler.js:38-115,140-148`. TERMS EXTENSION KIND/VALUE, COMPILER/ANALYZER SIGNATURE,
REGISTRY VALIDATION. ACCEPTANCE: non-function analyzers flagged; valid extension calls unaffected; report mode
initial.

P3 — One DOMQUERY command table (names preserved)

ID P3. PROBLEM/CONSTRAINT as r1 (C4/I3). INTENDED CHANGE (repaired): `DOMQUERYCOMMANDS` record per switch
command (40); `DOMQUERYMESSAGEFIELDS`/`DOMQUERYBLOCKPROPERTIES` derived copies (same 40 rows as the P13-corrected
tables); `DOMQUERYMSGTYPEFOR` reads `MSGTYPE`; `VALIDATEDOMQUERYCOMMAND` reads the record; `canonical` not an
entry. COMPATIBILITY CLAUSE: all five exported names (`DOMQUERYCOMMANDREGISTRY`, `DOMQUERYMESSAGEFIELDS`,
`DOMQUERYBLOCKPROPERTIES`, `DOMQUERYMSGTYPEFOR`, `VALIDATEDOMQUERYCOMMAND`) remain globals with the same call
shapes; `DOMQUERYCOMMANDREGISTRY` remains available (derived view) for any unread consumer; accepted command set
changes only by dropping `canonical` (no compiler path; I9). AFFECTED FILES `renderactorprimitives.js`,
`blockcompilersblocks.js` (`DOMQUERYMSGTYPEFOR`). TERMS COMMAND DECLARATION, DERIVED TABLE, COMPATIBILITY
CLAUSE. ACCEPTANCE: derived tables equal P13 rows over 40 keys; exports present; no `canonical` key.

P4 — Legibility row type + profile parser (field names preserved; wrapper kept)

ID P4. PROBLEM/CONSTRAINT as r1 (`legibilityprofile.js:9-65,185-203`; `renderactorlegibility.js:548-579`).
INTENDED CHANGE (repaired): declare row type/enums; `PARSELEGIBILITYPROFILE(PROFILE)` validates rows, returns
parsed rows with the same field names; `legibilityrows` returns parsed rows; dispatch reads parsed metric.
COMPATIBILITY CLAUSE: `legibilityisrow` remains exported as a wrapper over the row-type check returning
`{valid, errors[]}`; `LEGIBILITYPROFILE.rows` objects keep every field name (ROW, ORDER, CONCERN, DOC, SC,
LEVEL, METRIC, SCOPE, THRESHOLD, UNIT, EXEMPT, FIX, ANNOTATE, STATUS, EVIDENCE); `EXEMPT` token enum is
enumerated from the 56 shipped rows, and `LEGIBILITYEXEMPT` gains the corresponding token branches (so no shipped
row loses an exemption); unknown metric becomes a parse error with path `rows[i].METRIC` (stated behaviour
change: previously silent PROXY). AFFECTED FILES `legibilityprofile.js`, `renderactorlegibility.js`
(`LEGIBILITYCHECKDISPATCH`, `LEGIBILITYEXEMPT`, `SULEGIBILITYCHECK`, `:573-579`). TERMS ROW TYPE, METRIC ENUM,
EXEMPT TOKEN SET, PROFILE PARSER, COMPATIBILITY CLAUSE. ACCEPTANCE: 56 rows parse; row field names intact;
`legibilityisrow` wrapper returns same shape; unknown metric parse error.

P5 — Motion value parser (MOTIONNUMBER shape preserved)

ID P5. PROBLEM/CONSTRAINT as r1 (`motionvocabulary.js:1-64,68-76,105-137,258-308`). INTENDED CHANGE (repaired):
declare `MOTIONTYPES` (kind/cmd/clock/easing enums, number+unit type with unit enum) and `PARSEMOTIONVALUE(SOURCE)`
→ `{ok, value, error:{path, reason, expected, received}}`; number+unit parser; `MOTIONDESUGAR` consumes parsed
kind; enum lookup by `hasOwnProperty`; `MOTIONCOMMANDSPEC` fields checked against declared fields.
COMPATIBILITY CLAUSE: `MOTIONNUMBER(VALUE)` keeps its current return `{VALUE, UNIT}|null` and is implemented over
the shared number+unit parser (so `ANIMATIONLERP` `:157-165` and any unread consumer keep working);
`MOTIONKIND`/`MOTIONCOMMAND` still return null for unknown; `MOTIONDESUGAR` still returns null for unknown kind;
`ANIMATIONEASE` keeps returning `0..1` or null; a consumer switch to `PARSEMOTIONVALUE` is additive. AFFECTED
FILES `motionvocabulary.js` (+ `motionlanguage.js` after W1 read). TERMS MOTION VALUE, NUMBER+UNIT VALUE, EASING
ENUM, KIND ENUM, PARSER, COMPATIBILITY CLAUSE. ACCEPTANCE: `PARSEMOTIONVALUE` parses shipped kinds/commands;
`MOTIONNUMBER` return shape unchanged for old callers; `ANIMATIONLERP` untouched in behaviour.

## TERM INVENTORY

r1 terms + COMPATIBILITY CLAUSE (a proposal clause preserving existing global names, call shapes and return
shapes for unread consumers, with report-mode or wrapper where a stricter check is introduced), CONSUMER CENSUS
(the read of all in-tree consumers before a strict mode is enabled), PIPELINE-LEVEL CONTRACT (block properties,
message types/content types as frozen by P13), MODULE-LEVEL CONSUMER (callers of global functions and readers
of their return shapes).

## ACCEPTANCE CRITERIA (artefact level)

AC1 Each of P1-P5 states whether pipeline-level contracts change (none) and which module-level shapes are
preserved (compat clauses). AC2 The one real break found (P5 `MOTIONNUMBER` shape → `ANIMATIONLERP`) is repaired
in P5 and the consumer line cited. AC3 The stricter-validation proposals (P1, P2, P4) are labelled as behaviour
changes for drift/unknown inputs, with report-mode/wrapper guards and the consumer census as precondition.

## REFERENCE INDEX

r1 index + `motionvocabulary.js:157-165` (ANIMATIONLERP reading MOTIONNUMBER), `renderactorlegibility.js:548-582`,
`renderactorprimitives.js:134-164`, `blockcompilersblocks.js:267-307`, `bootloader.js:473-526`.

## FILE CYCLE ORDER

Unchanged from r1; compatibility guards precede strict mode per file (P1 bootloader report mode; P2 blockcompiler
report mode; P4 wrapper; P5 wrapper + additive parser).
