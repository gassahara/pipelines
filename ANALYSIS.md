# ANALYSIS — consolidated documentation + frontend-rebase proposals (ANALYSIS-REASONER-CYCLE)

Pass statement / reset record
- Mode: ANALYSIS-REASONER-CYCLE, iterations until REASONER CLEAN. Source is read-only this cycle; artefact lives at repository root.
- Consolidated predecessors: old `ANALYSIS.md` (C1-C5, 736 lines/95352 bytes, materialised in prior cycle), `ANALYSIS_documentation-upgrade.md` (D1-D7), `ANALYSIS_frontend-rebase.md` (F1-F5). Superseded analysis passes are deleted in this reset; their content survives below as SETTLED C1-C5 contract and active proposals P1-P6 with full id map.
- Phase-family probe (single-file reads, no listing): `FORMAL.md`, `PROOF.md`, `REASONED.md`, `FORMAL_bootloader-consolidated.md`, `PROOF_bootloader-consolidated.md`, `REASONED_bootloader-consolidated.md`, `FORMAL_documentation-upgrade.md`, `PROOF_documentation-upgrade.md`, `REASONED_documentation-upgrade.md`, `FORMAL_frontend-rebase.md`, `PROOF_frontend-rebase.md`, `REASONED_frontend-rebase.md` — all NOT FOUND; nothing from that family existed to delete.
- Reset act: superseded `ANALYSIS_documentation-upgrade.md` and `ANALYSIS_frontend-rebase.md` removed by exact-path `rm`; old `ANALYSIS.md` replaced by this consolidated file; superseded `terms_C1.txt..terms_C5.txt` removed; new term maps `terms_P1.txt..terms_P6.txt` written. Presence gates `[ ! -e <path> ]` passed for removed paths.
- Current read set is pinned below. Where prior pass reads are used (docs whole read in documentation pass; kitchen modules read in frontend pass), they are named in the pin table as inherited-from-predecessor reads; unread kitchen modules remain owed and are not edited by this proposal set.
- Design constraints absolute: no regex; no OOPisms; ES5/flat-global; consumer identifiers lowercase/no dash/no underscore; actors uppercase; files <=1000 lines; no backchannel. No source write in this cycle.

## 1. CONSOLIDATION MAP

| consolidated id | predecessor ids | subject | state |
|---|---|---|---|
| P1 | D1, D2, D3, D4, D5, D6, D7 | documentation set upgrade: index, guide, dev docs, system map, philosophy, compiler pipeline, conformance standard | active |
| P2 | F1 | astro frontend pipeline rebase (triggers, endblocks, apicfg, fnencapsulation) | active |
| P3 | F2 | kitchen host boot rebase (index descriptor, appinit removal, legacy API config retained) | active |
| P4 | F3 | kitchen trigger stage rebase with explicit legacy blockers | active |
| P5 | F4 | kitchen oversized pipeline split and remaining-module audit | active |
| P6 | F5 | cross-frontend verification and docs follow-up | active |
| C1-C5 | old ANALYSIS.md C1-C5 | materialised bootloader/boot-descriptor/CCC/fnencapsulation/docs contract | settled; source anchors in ISSUES |

## REQUIREMENTS

R1 Documentation describes the current C1-C5 contract with complete interfaces, types/defaults, failure catalogue, worked examples, invariants and symbol citations; no contradictory appendices; index status truthful; manifest counts canonical; conformance standard written. (P1)
R2 Astro host remains on inline bootapplication descriptor; astro pipelines compile under current trigger blocks: every triggerelement uses `sourceid` (not `element`); duplicate `endblocks` declarations removed; authhealth consumes `apicfg` from boot descriptor; one callable uses `fnencapsulation` capsule `{contract, call}`. (P2)
R3 Kitchen host uses inline bootapplication descriptor with all 40 frontmodules and root witness names; no `window.pipelinesbase`, no `appinit.js`, no redundant loader hide; `window.__API_CONFIG__` remains the explicit legacy fallback because `createapiconstants()` and `APIACTOR` read it and bootapplication apiconfig carries only authurl/routerurl (no apiBase). (P3)
R4 Supported kitchen triggers are converted to sync trigger block types (`triggerelement`, `triggerwindow`) preserving stage ids and behaviour; unsupported focus/blur/keydown stages stay on legacy EVENT stages unchanged and are recorded blockers; no framework edits in this frontend cycle. (P4)
R5 `yj-triggerquery.js` (1304 lines) is split at its helper/stage seam into two files <=1000 lines while preserving probes and frontmodule load order; remaining kitchen frontmodules are audited before any further edit. (P5)
R6 Verification is static and explicit: node --check, compile-only probes, trigger compilation, 40 frontmodule probe names, descriptor key/probe parity, file ceilings; deployment gate notes published bootloader must contain bootapplication; docs follow source. (P6)

## CONSTRAINTS

C1 ANALYSIS-REASONER-CYCLE writes artefacts only; source writes wait explicit BLUEPRINT-EXECUTION-CYCLE transition.
C2 No regex/OOP/loops introduced in new consumer edits; existing ES5 style; identifiers lowercase consumers / uppercase actors; no dash/underscore consumer ids.
C3 No framework file is edited by P1-P6. Where current framework lacks a feature (apiBase in bootapplication apiconfig; keydown/focus/blur trigger events), the proposal states the deterministic legacy fallback instead of inventing a framework API.
C4 Materialisation is literal: every changed span has a quoted pre-image or a deterministic slice rule; every new declaration has home, signature and literals; downstream chooses nothing.
C5 Every acceptance criterion maps to a static gate or a whole-file read; runtime/browser execution is not an analysis gate.
C6 Single artefact: all four semantic phases live as sections of this ANALYSIS.md; no FORMAL_/PROOF_/REASONED_ sibling files exist or are created.
C7 Legacy fallback scope: kitchen may retain `window.__API_CONFIG__` and legacy EVENT stages only as enumerated in P3/P4; astro retains no page globals.
C8 Documentation proposal P1 does not invent product behaviour: it transcribes the C1-C5 contract and current source symbols; where docs mention unread source, the claim is limited to symbols read or marked owed.

## ISSUES

### Settled predecessor contract C1-C5 (materialised; source anchors)

| id | mechanism | source anchor |
|---|---|---|
| C1 | bootloader-owned `bootapplication(config, ondone)` IIFE; nested helpers; mailbox defaults local 20000/100/25000/5000/20000 layered defaults→legacy→explicit; apiconfig→baseenv.apicfg; result `{ok,phase,failures,loaded,manifestdrift,appresult,error}`; bootpipeline preserved | `js/bootloader.js:616-948` (read 760-948 this pass; implementation previously materialised) |
| C2 | astro inline descriptor; appinit deleted; astro host no window.pipelinesbase/window.__API_CONFIG__ | `../../astro/frontend/index.html:20-36`; `../../astro/frontend/appinit.js` NOT FOUND |
| C3 | central CCC in compileblock; raw compilers; five trigger compilers `.sync = true` | `js/factory/blockcompiler.js` compileblock; `js/factory/blockcompilerstriggers.js:1-96` |
| C4 | `fnencapsulation` block; nested compiler/callable in `createblockcompilers`; frozen lowercase capsule `{contract, call}`; arity/validation messages | `js/factory/blockcompilersblocks.js:22-120`; `js/factory/blockcompiler.js` blocktypes; `js/typesystem.js:324-331,406-433` |
| C5 | partial doc alignment previously appended; superseded by P1 whole-set upgrade | docs quartet |

### Contract breaks

| id | contract | class | proposal | declared at | repair |
|---|---|---|---|---|---|
| B1 | docs current-contract claims vs C1-C5 | BREAKING text truth | P1 | docs/README.md; USER-APP-GUIDE; DEV-BOOTSTRAP; SYSTEM-MAP; DESIGN-PHILOSOPHY; COMPILER-PIPELINE; DEV-COMPILERS; DEV-LANGUAGE | P1 replaces in place; no appended contradiction |
| B2 | astro trigger attr `element` vs compiler requires `sourceid` | BREAKING (compile fails now) | P2 | astro.js:325-338; astroview.js:845,874; triggers compiler:24-38 | P2 sourceid replacements |
| B3 | astro duplicate endblocks declarations | DRIFT/cleanup | P2 | astroview.js:16-96 | P2 keeps 16-24, removes 25-96 |
| B4 | astro authhealth hardcoded router URL | DRIFT vs apiconfig | P2 | astro.js:228-234 | P2 uses inputs.apicfg.routerurl |
| B5 | kitchen host legacy globals vs bootapplication | ADDITIVE with explicit legacy API fallback | P3 | kitchen index:18-36; appinit:1-277 | P3 inline descriptor; retains `window.__API_CONFIG__` only |
| B6 | kitchen trigger stage EVENT unsupported events | PRESERVED legacy for focus/blur/keydown; BREAKING fixed for supported conversions | P4 | shell.js; yj-triggerquery.js; authstage; palettechange; viewport; sectionkey/inputkey | P4 converts supported T1-T5,T10-T15; leaves T6-T9,T16-T17 unchanged |
| B7 | kitchen xj-triggerquery.js 1304 lines vs 1000 ceiling | BREAKING file ceiling | P5 | yj-triggerquery.js total 1304 | P5 split lines 1-330 / 331-1304 |
| B8 | documented line-number citations shift | DRIFT | P1 | all docs | P1 symbol citations/verified ranges |

### Findings (consolidated; all from prior read passes recorded in pin table)

| id | finding | source |
|---|---|---|
| I1 | docs/README claims APPINIT/window current and docs complete; SYSTEM-MAP says four docs unwritten; counts 75/74/76 conflict | docs/README:12-76; SYSTEM-MAP:1,24-45,212,250 |
| I2 | USER-APP-GUIDE §0-§8 old appinit/window contract; §6 old messages; §9.5 stale trigger-only claim; appended §9.6/HOST update contradicts body | USER-APP-GUIDE:5-130,293-310,324-326 |
| I3 | DEV-BOOTSTRAP/COMPILERS/LANGUAGE bodies old manual-wrap/APPINIT; appended C5 corrections duplicate contract; DEV-BOOTSTRAP cites nonexistent ANALYSIS §7 P7 | docs files listed in P1 |
| I4 | DESIGN-PHILOSOPHY purity/global claims wrong (substring scan, nothing else passed, no global without manifest row) | DESIGN-PHILOSOPHY:91-101,156-159,258-262; fnblock.js:509-510; bootloader.js:616-948 |
| I5 | COMPILER-PIPELINE instructs compilers to wrapcompiledfn; analyzer map two entries; table omits fnencapsulation | COMPILER-PIPELINE:50-64,136-154,208,223-290 |
| I6 | Astro triggers use `element` prop rejected by triggerelement compiler; astroview endblocks duplicated seven times; authhealth URL hardcoded; no fnencapsulation use | astro.js:228-234,325-338; astroview.js:16-96,845,874 |
| I7 | Kitchen host still appinit/window.pipelinesbase/window.__API_CONFIG__; appinit duplicates boot; API config needs apiBase so legacy global retained | kitchen index:18-36; kitchen appinit:1-277; utils.js:79-96; apiactor.js:98-124 |
| I8 | Kitchen triggers legacy EVENT; supported click/change/hover/mouseexit/resize can convert; focus/blur/keydown unsupported by current trigger vocabulary | various files T1-T17 in P4 |
| I9 | Kitchen yj-triggerquery.js 1304 lines >1000; remaining 32 frontmodules not read | read total_lines 1304; appinit:54-95 |
| I10 | current trigger vocabulary has only element click/input/change/hover/mouseexit; window resize/orientationchange/popstate/hashchange; no keydown/focus/blur; no framework API change in scope | blockcompilerstriggers.js:1-11 |

## DEPENDENCIES

D1 P2 depends on C1 `bootapplication` delivering `baseenv.apicfg` from descriptor and `pipeline()` setting env=opts.baseenv (`pipelinecompilers.js:65-81`; `bootloader.js:871-895`); P2 removes only hardcoded URL.
D2 P3 depends on legacy `createapiconstants()` reading `window.__API_CONFIG__` and `bootapplication` legacy `apiurls` using createapiconstants when apiconfig omitted (`utils.js:79-96`; `bootloader.js:871-884`). Therefore window.__API_CONFIG__ is deliberately retained for kitchen.
D3 P4 depends on `TRIGGERELEMENTCOMPILER`/`TRIGGERWINDOWCOMPILER` declarations/events and `.sync=true` (`blockcompilerstriggers.js:1-96`); supported conversions only.
D4 P5 depends on exact line split: yj-triggerquery.js lines 1-330 are helpers only (first helper `yjxsteprefusal` at :55), stage builder starts `function yjbuildtriggerquerystage` at :331; frontmodule order from appinit:54-95.
D5 P1 depends on C1-C5 and read docs; P6 verification gates follow materialisation.

## AFFECTED FILES (read set; tool-reported lines/bytes)

| path | lines | bytes | read state |
|---|---:|---:|---|
| ANALYSIS.md (old) | 736 | 95352 | whole (two reads) |
| ANALYSIS_documentation-upgrade.md | n/a | 362 lines from prior write | superseded, deleted this reset |
| ANALYSIS_frontend-rebase.md | n/a | 47736 | superseded, deleted this reset |
| ../../astro/frontend/index.html | 38 | 1728 | whole |
| ../../astro/frontend/appinit.js | 0 | not found | probe |
| ../../astro/frontend/pipelines/astro.js | 351 | 26942 | whole |
| ../../astro/frontend/pipelines/astroview.js | 909 | 67207 | whole (predecessor) + spans 1-110,780-909 |
| ../../astro/frontend/pipelines/astroanim.js | 833 | 22316 | whole |
| ../../kitchen/frontend/index.html | 36 | 2255 | whole |
| ../../kitchen/frontend/appinit.js | 277 | 12819 | whole |
| ../../kitchen/frontend/pipelines/shell.js | 426 | 18089 | whole across two reads |
| ../../kitchen/frontend/pipelines/yj.js | 235 | 7440 | whole |
| ../../kitchen/frontend/pipelines/yj-triggerquery.js | 1304 | 62920 | whole |
| ../../kitchen/frontend/pipelines/yj-authstage.js | 542 | 32645 | whole |
| ../../kitchen/frontend/pipelines/yj-session.js | 333 | 13479 | partial 1-120 |
| ../../kitchen/frontend/pipelines/yj-palettechange.js | 137 | 6027 | partial 1-80 |
| ../../kitchen/frontend/pipelines/yj-stylechange.js | 16 | 300+ | whole (lines read) |
| ../../kitchen/frontend/pipelines/yj-viewport.js | 32 | 843 | whole |
| ../../kitchen/frontend/pipelines/yj-sectionkey.js | 54 | 2214 | whole |
| ../../kitchen/frontend/pipelines/yj-inputkey.js | 51 | 1047 | whole |
| ../../kitchen/frontend/pipelines/yjblocks-recipe.js | 697 | 22909 | partial 1-130 |
| js/bootloader.js | 948 | 50416 | spans 760-939; C1-C5 whole predecessor |
| js/factory/blockcompilerstriggers.js | 96 | 4494 | whole |
| js/factory/pipelinecompilers.js | 441 | 15498 | partial 1-90 |
| js/utils.js | 257 | 8717 | partial 1-200 |
| js/actors/apiactor.js | 199 | 6637 | whole |
| docs/README.md | 82 | 7099 | whole (predecessor) |
| docs/USER-APP-GUIDE.md | 326 | 23255 | whole (predecessor) |
| docs/SYSTEM-MAP.md | 253 | 20968 | whole (predecessor) |
| docs/DEV-BOOTSTRAP.md | 107 | 9525 | whole (predecessor) |
| docs/DESIGN-PHILOSOPHY.md | 320 | 21608 | whole (predecessor) |
| docs/COMPILER-PIPELINE.md | 302 | 35754 | whole (predecessor) |
| docs/DEV-COMPILERS.md | 367 | 19003 | partial/known predecessor; owed full re-read before P1 edit |
| docs/DEV-LANGUAGE.md | 641 | 47641 | owed full re-read before P1 edit |
| 32 other kitchen frontmodules from appinit:54-95 | owed | owed | not read; P5 audit owed |

Read partially table: yj-session.js 1-120; yj-palettechange.js 1-80; yjblocks-recipe.js 1-130; pipelinecompilers.js 1-90; utils.js 1-200; bootloader.js 760-939; astroview spans; DEV-COMPILERS partial. No banned instrument used; probes recorded NOT FOUND.

## WORK ITEMS

W1 P1 docs rewrite per section directives and conformance standard; W2 P2 astro pipeline edits; W3 P3 kitchen host descriptor and appinit deletion; W4 P4 kitchen trigger conversions and blocker retention; W5 P5 split yj-triggerquery and audit remaining modules; W6 P6 static verification matrix and deployment gate; docs update follows source verification. No source writes in this ANALYSIS-REASONER-CYCLE.

---

## PROPOSALS

### P1 — Documentation set upgrade to current C1-C5 contract

PROPOSAL ID: P1
PROBLEM
The indexed documentation set describes retired APPINIT/window-global boot and manual compiler wrapping, contains contradictory status/counts, appended corrections conflicting with body text, and lacks the full typed specification of bootapplication, trigger blocks and fnencapsulation (I1-I5).
RATIONALE
Docs are the public contract and are consumed alongside source; replacing contradicted sections in place with complete typed tables, failure catalogue, examples and symbol citations removes ambiguity and makes doc truth checkable without stale line ranges.
INTENDED CHANGE
Affected files and literal section actions (each replacement is whole-section in place; no appended correction block remains):
- `docs/README.md`: rewrite subject for `USER-APP-GUIDE.md` as current inline `bootapplication` host/boot contract (remove "APPINIT host bootstrap"); rewrite reading path lines 39-43 to current guide->cookbook and system-map->dev docs; boundary lines 44-56 state astro host inline descriptor, `appinit.js` removed, `window.pipelinesbase`/`window.__API_CONFIG__` legacy-only for other hosts; replace state lines 58-76 with one table of every indexed doc marked audited/current/owed (no `INST_` artefact, no contradictory completeness claim); add "Current contract (C1-C5)" with symbols `bootapplication`, `bootpipeline`, `compileblock`, trigger `.sync`, `fnencapsulation`; add "Documentation conformance standard" requiring Purpose/Audience, symbol authority map, typed contract tables, worked examples, failure catalogue (exact messages+KIND), invariants, resolved links, no contradictory appendices, prose gates (heading uniqueness, paths exist, symbols declared, tables equal declarations, no stale changed ranges, no addendum).
- `docs/USER-APP-GUIDE.md`: replace §0-§1 with current parts (host index + bootapplication descriptor + pipeline scripts; no appinit); replace §2 with inline descriptor example (keys rootpipelinefile/initname/probename/frontmodules/apiconfig{lowercase authurl,routerurl}/label; no window.pipelinesbase/__API_CONFIG__ for astro); replace §3 with bootpipeline/ bootapplication summary, five gates (`checkexistence`, `checkregistration`, `checkmanifesttypes`, `checkstateregistration`, `checkrequirements`), mailbox defaults exact five values and layering defaults→legacy→explicit, result keys `{ok,phase,failures,loaded,manifestdrift,appresult,error}`; replace §4 entirely with 14-key config schema table (rootpipelinefile, rootpipelineinitname, rootpipelineprobename, frontmodules, frontendbase, frameworkbase, mailboxconfig, baseenv, apiconfig, autorun, strictrefonly, roster, loaderid, label) and boot sequence/failure surface; replace §5 minimal root program witnesses; replace §6 exact failure catalogue (`[bootloader] boot config ...`, `shared boot failed:`, `FRONT module did not define:`, `[loadfrontmodules] top-level exceptions in front modules:`, `Root pipeline program did not define:`, `Root pipeline did not define:`, `The <label> did not start: <message>`, fnencapsulation validation/arity messages) with source symbol citations; replace §7 apiconfig precedence (descriptor apiconfig→baseenv.apicfg; legacy createapiconstants/window.__API_CONFIG__ fallback); replace §8 pre-boot checklist; update §9.5 `validateblocktype` to include fnencapsulation and symbol citations; move §9.6 fnencapsulation into §9 with example `makeblock('addDef','fnencapsulation', function(inputs){return {sum: inputs.a+inputs.b};},{name:'add',inputs:['a','b'],returns:{sum:'number'},outputs:{adder:'object'}})`, lowercase capsule `{contract,call}`, contract keys name/id/type/inputs/outputs/deps, call example `env.adder.call(2,3)`, exact errors; update §10 vocabulary mention; remove lines 324-326 HOST BOOT UPDATE addendum after integrating.
- `docs/DEV-BOOTSTRAP.md`: rewrite manifest/gates/boot handshake/host side to current symbols; document bootapplication single pre-boot global, nested helpers, local mailbox defaults, apiconfig→baseenv.apicfg, STARTWORLDMAPACTOR, frontmodules/root witness checks, result/failure; remove old APPINIT host-side contract and ANALYSIS.md §7 P7 citation; merge appended boot sequence section; citations symbols.
- `docs/DEV-COMPILERS.md`: replace shared manual-wrap rule with raw innerfn returns and central compileblock wrap; document `.kind` overrides (containers KIND, animation 'animation'), trigger `.sync=true`, fnencapsulation nested compiler/callable in `createblockcompilers`; integrate appended correction; update citations symbols.
- `docs/DEV-LANGUAGE.md`: integrate appended fnencapsulation language/compiler content into §4 fnblock/analyzer body: analyzer alias, nested compiler/callable, lowercase frozen capsule, validation/arity messages, three-arg mapoutputs; update citations symbols; no duplicate append.
- `docs/SYSTEM-MAP.md`: one canonical manifest row count computed from `js/bootloader.js` manifest in edit cycle (replaces conflicting 75/74/76); replace status claims with docs/README state table; symbol citations for bootloader/gates; note bootapplication is single pre-boot global exception not a manifest row; update table rows to manifest and list fnencapsulation in block/compiler notes; no stale pre-C1 line ranges.
- `docs/DESIGN-PHILOSOPHY.md`: purity section state actual analyzer split (parser/free-identifier, comment skip, DOM `document.` scan, containsstyleaccess masking), builtins whitelist and `io` exemption; §4 add fnencapsulation/central CCC/trigger sync; invariant 1 restated "no framework-exposed global without manifest row except pre-boot bootapplication"; stale line refs to symbols.
- `docs/COMPILER-PIPELINE.md`: rewrite §3 dispatch with sync guard/non-function error/kind/single wrap; §4 analyzer map includes fn, writer, fnencapsulation; §7 new-compiler rule raw four-arg function, NO wrapcompiledfn/callwithstack, `.kind` override, `.sync=true` trigger rule; §8(c) remove domquery wrapper line; §9 table add fnencapsulation/nested callable; trigger section mention `.sync=true`; replace stale ranges.
AFFECTED FILES: docs/README.md; docs/USER-APP-GUIDE.md; docs/DEV-BOOTSTRAP.md; docs/DEV-COMPILERS.md; docs/DEV-LANGUAGE.md; docs/SYSTEM-MAP.md; docs/DESIGN-PHILOSOPHY.md; docs/COMPILER-PIPELINE.md
AFFECTED SECTIONS: README:1-82; USER-APP-GUIDE:3-130,254-326; DEV-BOOTSTRAP:1-107; DEV-COMPILERS:1-367; DEV-LANGUAGE:431-641; SYSTEM-MAP:1-253; DESIGN-PHILOSOPHY:15-27,91-133,156-178,214-290; COMPILER-PIPELINE:38-76,136-154,195-302
RELEVANT TERMS: DOCSET, DOCINDEX, READMEREAD, USERGUIDE, DEVBOOTSTRAP, DEVCOMPILERS, DEVLANGUAGE, SYSTEMMAP, DESIGNPHILOSOPHY, COMPILERPIPELINE, CURRENTCONTRACT, LEGACYFALLBACK, DOCSTATUS, ROWCOUNT, CONFORMANCESTANDARD, PROSEGATE, WORKEDEXAMPLE, FAILURECATALOGUE, SYMBOLCITATION, APPENDREMOVAL, MANIFESTCOUNT
ACCEPTANCE CRITERIA
- AC-P1.1 README contains no current-contract claim that appinit.js exists or window.pipelinesbase/__API_CONFIG__ is required for astro; contains inline descriptor/bootapplication statement and current-contract symbol list.
- AC-P1.2 USER-APP-GUIDE contains all 14 config keys, exact five mailbox defaults/layer order, exact result keys, exact failure messages, §9 fnencapsulation example/capsule/errors, no HOST BOOT UPDATE addendum.
- AC-P1.3 SYSTEM-MAP contains one canonical row count equal to manifest count read in edit cycle; no 75/74/76 conflict and status contradicts no README status row; pre-boot exception documented.
- AC-P1.4 DESIGN-PHILOSOPHY and COMPILER-PIPELINE state actual purity/builtins/io/CCC/sync/fnencapsulation facts consistent with source read; no instruction for compilers to call wrapcompiledfn/callwithstack.
- AC-P1.5 no document contains contradictory appended correction heading or stale changed line-range citations; all required conformance-standard sections/gates written; prose gates pass per changed doc.

### P2 — Astro pipeline rebase to trigger sourceid contract, apicfg and fnencapsulation

PROPOSAL ID: P2
PROBLEM
Astro host is migrated, but astro triggers use `element` instead of required `sourceid` (compile error `[trigger:element] sourceid must be a non-empty string`), `endblocks` is declared seven times (astroview.js:16-96), authhealth hardcodes router URL, and fnencapsulation is unused (I6).
RATIONALE
Current trigger compilers are sync and require sourceid; bootapplication supplies baseenv.apicfg in pipeline env; fnencapsulation can publish a single-output callable contract via capsule; fixing astro gives a compiling reference consumer without framework changes.
INTENDED CHANGE
- `../../astro/frontend/pipelines/astro.js:325-338`: for each event tuple replace `{ element: '<id>', event: '<ev>' }` with `{ sourceid: '<id>', event: '<ev>' }` preserving the 14 ids/events listed at lines 325-338 (authregister/authlogin/authconfirm/sitesubmit/geolocate/navsite/navauth/navappearance/navworkspace click; themeorganization/themelayout/themepalette/themesizes change; relayout click); keep statusclock triggertime at line 339.
- `../../astro/frontend/pipelines/astroview.js:845`: `{ element: element, event: 'change' }` → `{ sourceid: element, event: 'change' }`; `:874`: `{ element: 'relayoutbtn', event: 'click' }` → `{ sourceid: 'relayoutbtn', event: 'click' }`.
- `astroview.js`: keep one `function endblocks(prefix)` at lines 16-24 and delete duplicate declarations lines 25-96 (six copies); all callers unchanged.
- `astro.js:228-234`: replace authhealth body with `var cfg = inputs.apicfg && typeof inputs.apicfg === 'object' ? inputs.apicfg : {}; var url = typeof cfg.routerurl === 'string' ? cfg.routerurl : ''; if (url === '' || typeof fetch !== 'function') return { status: 0, body: null };` then existing fetch POST to `url`; change io input list from `[]` to `['apicfg']`; no hardcoded astro-router literal remains. Preconditions read: bootloader sets baseenv.apicfg (`js/bootloader.js:885-895`); pipeline env = opts.baseenv (`pipelinecompilers.js:65-81`).
- `astroview.js:898-905`: replace `fn('clockstatus', ...)` block with `make('clockstatus','fnencapsulation', <existing behaviour body unchanged>, {name:'clockstatus', inputs:['statusrow'], returns:{clockhtml:'string'}, outputs:{clockstatuscapsule:'object'}})` followed by `make('clockstatuscall','fn', function (inputs) { return inputs.clockstatuscapsule.call(inputs.statusrow); }, {inputs:['clockstatuscapsule','statusrow'], outputs:{clockhtml:'string'}, deps:[]})`; keep writer `clockwrite` reading clockhtml after them. Capsule is frozen by compiler; contract lowercase.
- No change to astroanim.js (`triggertime` already valid); no new globals; no regex/OOP/loops added; all files <=1000 lines.
AFFECTED FILES: ../../astro/frontend/pipelines/astro.js; ../../astro/frontend/pipelines/astroview.js
AFFECTED SECTIONS: astro.js:228-234,313-340; astroview.js:16-96,845,874,898-905
RELEVANT TERMS: ASTRO, SOURCEID, TRIGGERELEMENT, TRIGGERWINDOW, TRIGGERBLOCK, ENDBLOCKSDEDUPE, APICFG, AUTHHEALTHROUTER, FNENCAPSULATION, CLOCKCAPSULE, CAPSULECALL, STAGE, PROBE, COMPILEONLY
ACCEPTANCE CRITERIA
- AC-P2.1 astro.js and astroview.js contain zero `element:` properties on triggerelement blocks; every converted trigger has non-empty sourceid/event in allowed set; trigger compilation passes.
- AC-P2.2 astroview.js has exactly one `function endblocks(prefix)` (lines equivalent 16-24); all block ids unchanged.
- AC-P2.3 authhealth has no hardcoded `astro-router` URL; uses `inputs.apicfg.routerurl`; missing config returns `{status:0,body:null}`; input list includes `apicfg`.
- AC-P2.4 clockstatus is an fnencapsulation block with name clockstatus, returns `{clockhtml:'string'}`, single output clockstatuscapsule; clockstatuscall invokes `.call(inputs.statusrow)` and outputs clockhtml; compile/probe passes; capsule lowercase contract/call validated.
- AC-P2.5 astroprogram compileonly probe and astroprobe report ok; files <=1000 lines; no forbidden tokens/new globals introduced.

### P3 — Kitchen host boot rebase with explicit legacy API config fallback

PROPOSAL ID: P3
PROBLEM
Kitchen index still sets window.pipelinesbase, loads appinit.js, hides loader manually; appinit duplicates bootapplication (mailbox defaults, 40 frontmodules, root vars, worldmap/root run, DOM wait). Full removal of window.__API_CONFIG__ is blocked because createapiconstants/APIACTOR read it and require apiBase, while bootapplication apiconfig carries only authurl/routerurl (I7).
RATIONALE
Move kitchen to the single bootapplication boot while keeping the existing `window.__API_CONFIG__` script as the documented legacy fallback for APIACTOR/KISSESSION; this preserves all API routes and avoids inventing an unsupported apiBase channel. No framework edit is required.
INTENDED CHANGE
- `../../kitchen/frontend/index.html`: keep line 9 supabase CDN script; keep lines 20-24 `window.__API_CONFIG__` script unchanged (legacy API fallback: authUrl/routerUrl/apiBase); replace lines 26-34 (comment, bootloader script, window.pipelinesbase script, appinit.js script, DOMContentLoaded hide script) with:
```
  <script src="https://gassahara.github.io/pipelines/js/bootloader.js"></script>
  <script>
    bootapplication({
      rootpipelinefile: 'pipelines/shell.js',
      rootpipelineinitname: 'shellpipelineprogram',
      rootpipelineprobename: 'shellprobe',
      frontmodules: [
        ... exact 40 entries copied verbatim from ../../kitchen/frontend/appinit.js:54-95 in same order ...
      ],
      strictrefonly: true,
      autorun: true,
      label: 'kitchen frontend'
    });
  </script>
```
- No `window.pipelinesbase`; no `appinit.js` script; no extra hide script; no `apiconfig` descriptor key because bootapplication legacy `apiurls` reads `createapiconstants()` from window.__API_CONFIG__ and places authurl/routerurl into baseenv.apicfg; APIActor/KISSESSION keep their existing createapiconstants path.
- Delete `../../kitchen/frontend/appinit.js` entirely after index inline descriptor verified; keep head/style and `<div id="approot"><div id="bootloader"></div></div>` markup.
AFFECTED FILES: ../../kitchen/frontend/index.html; ../../kitchen/frontend/appinit.js (deletion)
AFFECTED SECTIONS: kitchen index.html:19-35; appinit.js:1-277 deleted
RELEVANT TERMS: KITCHENHOST, INLINEBOOTDESCRIPTOR, KITCHENFRONTMODULES, KITCHENROOT, LEGACYAPICONFIG, APPINITDELETE, LOADERHIDE, STRICTREFONLY, AUTORUN, BOOTAPPLICATION, WINDOWPIPELINESBASE, SUPABASE
ACCEPTANCE CRITERIA
- AC-P3.1 kitchen index contains no `window.pipelinesbase`, no `appinit.js` script, no DOMContentLoaded hide script; contains exactly one `bootapplication({` call and bootloader script before it; supabase CDN script remains.
- AC-P3.2 `window.__API_CONFIG__` appears exactly once and its authUrl/routerUrl/apiBase values unchanged; documented as legacy required by createapiconstants/APIACTOR.
- AC-P3.3 descriptor keys are declared in C1 bootapplication config schema; rootpipelinefile shell.js, initname shellpipelineprogram, probename shellprobe; frontmodules array equals appinit.js:54-95 exact 40 entries in order; strictrefonly true; autorun true; label non-empty.
- AC-P3.4 `../../kitchen/frontend/appinit.js` absent; no kitchen host reference to appinit; shellprobe and all 40 testnames resolve; boot result ok or exact failure; nested loader removed/hidden by bootapplication cleanup.
- AC-P3.5 index <=1000 lines; no new globals; no regex/OOP.

### P4 — Kitchen trigger stage rebase with explicit legacy blockers

PROPOSAL ID: P4
PROBLEM
Kitchen stages use legacy command EVENT forms; current trigger block types support click/change/hover/mouseexit/resize but reject equivalent conversions for focus/blur/keydown (not in trigger vocabulary); converting blindly would break behaviour (I8,I10).
RATIONALE
Exact-supported triggers move to sync trigger block types using `sourceid`/event aliases/window event; unsupported stages remain unchanged and recorded, preserving behaviour without framework edits.
INTENDED CHANGE
- Literal conversion rule: replace `makestage(<id>, { command: 'EVENT', sourceid: <sid>, event: <ev> })` with `makestage(<id>, { command: 'EVENT', trigger: makeblock(<id> + 'trigger', 'triggerelement', null, { sourceid: <sid>, event: <ev> }) })`; for window resize use `makeblock(<id> + 'trigger', 'triggerwindow', null, { event: 'resize' })`; for mouseenter use event `'hover'`, mouseleave use `'mouseexit'`.
- Convert exactly: shell.js:224-225 (sidebartoggle click), 236-237 (tabyj click), 259-260 (hometabyj click), 282-283 (paletteselect change), 309-310 (styleselect change), 396-397 (tabyj hover), 408-409 (tabyj mouseexit); yj-triggerquery.js:334-335 (recipegobtn click); yj-authstage.js:208,273,340,379,480 (five click sourceids); yj-palettechange.js:25 (sourceid param change; yj-stylechange uses same builder); yj-viewport.js:19-20 (triggerwindow resize).
- Keep legacy EVENT stages unchanged for blockers: shell.js:348-349 focus, 360-361 blur, 372-373 focus, 384-385 blur; yj-sectionkey.js:16-17 keydown; yj-inputkey.js:28-29 keydown. Record as standing legacy blockers until a framework trigger vocabulary extension is authorised; no behaviour change and no `inputs.event` drop.
- No `element` props; preserve every stage id and block id; add only trigger block id `<stageid> + 'trigger'`; no other file edits; no regex/OOP; files touched remain <=1000 except P5 split applies to yj-triggerquery.
AFFECTED FILES: kitchen shell.js; yj-triggerquery.js; yj-authstage.js; yj-palettechange.js; yj-stylechange.js (unchanged); yj-viewport.js; blocked unchanged: yj-sectionkey.js, yj-inputkey.js
AFFECTED SECTIONS: T1-T5,T10-T15 rows; unchanged T6-T9,T16-T17
RELEVANT TERMS: KITCHENTRIGGER, TRIGGERELEMENT, TRIGGERWINDOW, EVENTALIAS, LEGACYEVENT, KEYDOWNBLOCKER, FOCUSBLOCKER, CLICKCONVERT, CHANGECONVERT, RESIZECONVERT, STAGEID, TRIGGERID
ACCEPTANCE CRITERIA
- AC-P4.1 Supported listed stage literals converted to trigger block form with `<stageid>trigger` id and correct sourceid/event or triggerwindow resize; hover/mouseexit aliases used; no `element` prop.
- AC-P4.2 Blocked stages (shell focus/blur four, sectionkey/inputkey keydown) remain byte-identical legacy EVENT stages; recorded blocker row present.
- AC-P4.3 Stage ids, handler block ids, testnames unchanged; `shellpipelineprogram({compileonly:true})` compiles; converted trigger specs compile via trigger compilers; no new top-level globals.
- AC-P4.4 yj-triggerquery.js line count handled by P5 (split) before/with this edit; all changed files <=1000 lines at close.

### P5 — Kitchen oversized pipeline split and remaining-module audit

PROPOSAL ID: P5
PROBLEM
`../../kitchen/frontend/pipelines/yj-triggerquery.js` is 1304 lines (>1000 user ceiling); P4 edits it; remaining 32 kitchen frontmodules are unread and not audited (I9).
RATIONALE
A deterministic split at the existing helper/stage seam brings both files under ceiling with no behaviour change; preserving frontmodule order/probe names keeps boot parity; unread modules are audited before any future proposal.
INTENDED CHANGE
- Move `../../kitchen/frontend/pipelines/yj-triggerquery.js` lines 1-330 unchanged to new file `../../kitchen/frontend/pipelines/yj-triggerquery-helpers.js` (lines 1-330 are blank/comment/function declarations only: first function `yjxsteprefusal` at :55, last helper before stage builder at :330); original `yj-triggerquery.js` retains lines 331-1304 unchanged (starts `function yjbuildtriggerquerystage`), plus P4's trigger conversion at line 334-335.
- In `../../kitchen/frontend/appinit.js` migrated frontmodule array (P3 descriptor): insert entry `{ src: 'pipelines/yj-triggerquery-helpers.js', testname: 'yjxsteprefusal' },` immediately before `{ src: 'pipelines/yj-triggerquery.js', testname: 'yjbuildtriggerquerystage' }`; keep existing entry testname unchanged.
- Result sizes: helpers 330 lines, stage file 974 lines (1304-330) before P4 trigger line change (same line count) — both <=1000.
- Audit remaining 32 kitchen frontmodules whole before any future edit; record only, no edits in this proposal.
AFFECTED FILES: ../../kitchen/frontend/pipelines/yj-triggerquery.js; new ../../kitchen/frontend/pipelines/yj-triggerquery-helpers.js; kitchen frontmodule list in index descriptor
AFFECTED SECTIONS: yj-triggerquery.js:1-330 moved; :331-1304 retained; descriptor frontmodules insertion before existing yj-triggerquery entry
RELEVANT TERMS: YJTRIGGERQUERY, HELPERSPLIT, ORIGINALSPLIT, FRONTMODULEENTRY, TESTNAME, LINECEILING, HELPERPROBE, SPLITSEAM, AUDITOWED
ACCEPTANCE CRITERIA
- AC-P5.1 new helpers file contains exact lines 1-330 of original yj-triggerquery.js; original retains exact lines 331-1304 plus P4 trigger conversion; both files <=1000 lines.
- AC-P5.2 helpers probe `yjxsteprefusal` defined and declared testname in frontmodule entry inserted immediately before existing yj-triggerquery entry; existing testname `yjbuildtriggerquerystage` remains in original file/entry.
- AC-P5.3 load order helpers before stage preserved; no other frontmodule src/testname changed; compile/probe passes.
- AC-P5.4 remaining 32 frontmodules audit recorded as owed; no edits made without read.

### P6 — Cross-frontend static verification and docs follow-up

PROPOSAL ID: P6
PROBLEM
Rebase and docs changes need explicit static gates and deployment prerequisite; published bootloader must contain bootapplication before host pages call it; docs update must follow source verification (F5).
RATIONALE
Static gates prove current tree/proposal preconditions without runtime; deployment note separates source contract from served build; docs follow verified source.
INTENDED CHANGE
- Per changed code file: `node --check`; no regex literals/OOP; identifiers preserved; <=1000 lines; top-level declaration inventory delta as predicted; no new globals.
- Astro checks: astroprogram compileonly/run probe; astroprobe ok; trigger compile no `[trigger:element]`; authhealth uses apicfg; clockstatus fnencapsulation capsule contract/call; compile-only command path.
- Kitchen checks: shellpipelineprogram({compileonly:true}); all 40 frontmodule testnames + helpers testname in index descriptor; descriptor keys declared in C1 config; converted trigger specs compile; blocked legacy stages unchanged; APIACTOR/KISSESSION legacy config path preserved.
- Deployment gate: published `https://gassahara.github.io/pipelines/js/bootloader.js` must be the build containing `bootapplication`; verify before switching kitchen/astro host; if absent report blocker, do not add local shim.
- Docs follow-up: after source green update P1 docs; blocked features (window.__API_CONFIG__ kitchen, focus/blur/keydown legacy triggers, fnenencapsulation non-use in multi-output kitchen builders) documented explicitly; no claim of compliance for blocked rows.
AFFECTED FILES: both frontends; docs later; verification trace artefact later
AFFECTED SECTIONS: verification matrix; docs P1 sections
RELEVANT TERMS: VERIFICATION, NODECHECK, COMPILEPROBE, PROBEREAD, DEPLOYMENTATE, DOCFOLLOWUP, BLOCKEDPRESERVE, FEATUREUSE, ACCEPTANCE
ACCEPTANCE CRITERIA
- AC-P6.1 static gate matrix lists every changed file with node --check, declaration delta, contract token census, line ceiling and probe result expected value.
- AC-P6.2 astro and kitchen probe/compile checks pass; blocked legacy/feature non-applicability rows recorded not waived.
- AC-P6.3 deployment gate names published bootloader requirement and blocker path; docs update ordered after source green.
- AC-P6.4 acceptance criteria mechanically readable; no runtime browser test claimed as analysis gate.

## TERM INVENTORY (global glossary)

| term | definition | proposal |
|---|---|---|
| DOCSET | the indexed documentation set under docs/ | P1 |
| CURRENTCONTRACT | implemented C1-C5 boot/compiler/language contract with source symbols | P1 |
| LEGACYFALLBACK | retained window.__API_CONFIG__/legacy EVENT path for other hosts or unsupported triggers | P1/P3/P4 |
| DOCSTATUS / ROWCOUNT / MANIFESTCOUNT | docs audited/current/owed state; canonical row count from manifest | P1 |
| CONFORMANCESTANDARD / PROSEGATE | required doc sections and mechanical checks | P1 |
| WORKEDEXAMPLE / FAILURECATALOGUE / SYMBOLCITATION / APPENDREMOVAL | docs content requirements | P1 |
| ASTRO / SOURCEID / TRIGGERELEMENT / TRIGGERBLOCK | astro pipeline trigger rebase terms | P2 |
| ENDBLOCKSDEDUPE / APICFG / AUTHHEALTHROUTER | astroview dedupe, descriptor config, authhealth router | P2 |
| FNENCAPSULATION / CLOCKCAPSULE / CAPSULECALL | one-output capsule block and clockstatus conversion | P2 |
| KITCHENHOST / INLINEBOOTDESCRIPTOR / KITCHENFRONTMODULES / KITCHENROOT | kitchen bootapplication host migration | P3 |
| LEGACYAPICONFIG / APPINITDELETE / LOADERHIDE / STRICTREFONLY / AUTORUN / WINDOWPIPELINESBASE / SUPABASE | kitchen host details | P3 |
| KITCHENTRIGGER / TRIGGERWINDOW / EVENTALIAS / LEGACYEVENT / KEYDOWNBLOCKER / FOCUSBLOCKER | kitchen trigger conversion and blockers | P4 |
| CLICKCONVERT / CHANGECONVERT / RESIZECONVERT / STAGEID / TRIGGERID | conversion classes and ids | P4 |
| YJTRIGGERQUERY / HELPERSPLIT / ORIGINALSPLIT / FRONTMODULEENTRY / TESTNAME / LINECEILING / HELPERPROBE / SPLITSEAM / AUDITOWED | yj-triggerquery split and audit | P5 |
| VERIFICATION / NODECHECK / COMPILEPROBE / PROBEREAD / DEPLOYMENTATE / DOCFOLLOWUP / BLOCKEDPRESERVE / FEATUREUSE / ACCEPTANCE | static verification and docs follow-up | P6 |

## ACCEPTANCE CRITERIA (artefact-level)

AC1 Every active proposal P1-P6 has all eight required fields and a complete interface/mechanism specification; predecessor D1-D7 and F1-F5 map to P1-P6.
AC2 Every material term in RELEVANT TERMS maps to a BNF symbol in the single grammar section and a FOL predicate/constant in its formalization.
AC3 BNF checker passes for terms_P1..terms_P6 (evidence pasted below); DERIVATION CONSISTENCY/FOL membership evaluated in reasoner section.
AC4 Every proof obligation has a reasoner verdict PROVEN; totals computed from rows equal stated totals; no UNDECIDABLE/VIOLATION/TREE-VIOLATES parked.
AC5 No source or doc file modified by this cycle; reset deleted superseded analysis/term files only; phase-family files absent.
AC6 Materialisation awaits explicit BLUEPRINT-EXECUTION-CYCLE transition; blocked legacy behaviours recorded not waived.

## REFERENCE INDEX

| reference | location |
|---|---|
| settled C1-C5 contract | `js/bootloader.js:616-948`; `../../astro/frontend/index.html:20-36`; compilers/triggers/typesystem |
| current trigger compiler | `js/factory/blockcompilerstriggers.js:1-96` |
| boot apiconfig/pipeline env | `js/bootloader.js:871-895`; `js/factory/pipelinecompilers.js:65-81` |
| api config/session | `js/utils.js:79-96`; `js/actors/apiactor.js:98-124` |
| astro host/pipelines | `../../astro/frontend/index.html`; `pipelines/astro.js`; `astroview.js`; `astroanim.js` |
| kitchen host | `../../kitchen/frontend/index.html`; `../../kitchen/frontend/appinit.js` |
| kitchen pipelines | `shell.js`; `yj.js`; `yj-triggerquery.js`; `yj-authstage.js`; `yj-session.js`; `yj-palettechange.js`; `yj-stylechange.js`; `yj-viewport.js`; `yj-sectionkey.js`; `yj-inputkey.js`; `yjblocks-recipe.js` |
| prior docs analysis | `ANALYSIS_documentation-upgrade.md` (superseded, deleted this reset) |
| prior frontend analysis | `ANALYSIS_frontend-rebase.md` (superseded, deleted this reset) |

## FILE CYCLE ORDER (materialisation roster; not executed in this cycle)

1. ../../astro/frontend/pipelines/astroview.js — P2 (endblocks dedupe, sourceid triggers, clockstatus capsules)
2. ../../astro/frontend/pipelines/astro.js — P2 (sourceid triggers, authhealth apicfg)
3. ../../astro/frontend/pipelines/astroanim.js — P2 verify only
4. ../../kitchen/frontend/index.html — P3 (inline bootapplication descriptor, legacy API config retained, remove legacy scripts)
5. ../../kitchen/frontend/appinit.js — P3 (migrate then delete)
6. ../../kitchen/frontend/pipelines/yj-triggerquery-helpers.js — P5 new split file
7. ../../kitchen/frontend/pipelines/yj-triggerquery.js — P5 split + P4 trigger conversion
8. ../../kitchen/frontend/pipelines/shell.js — P4 supported conversions, blockers unchanged
9. ../../kitchen/frontend/pipelines/yj-authstage.js — P4 five click triggers
10. ../../kitchen/frontend/pipelines/yj-palettechange.js + yj-stylechange.js + yj-viewport.js — P4 change/resize triggers
11. ../../kitchen/frontend/pipelines/yj-sectionkey.js + yj-inputkey.js — P4 blockers unchanged (verify only)
12. docs set — P1 (after source green per P6)
13. verification trace — P6 (static gates); remaining 32 kitchen modules audit recorded owed

---

## 2. FORMALIZATION

Single fenced grammar block (tag: bnf), start symbol `<spec>`, one grammar for P1-P6; term maps `terms_P1.txt`..`terms_P6.txt`.

```bnf
<spec> ::= <p1> | <p2> | <p3> | <p4> | <p5> | <p6>
<p1> ::= <docset> | <docindex> | <readmeread> | <userguide> | <devbootstrap> | <devcompilers> | <devlanguage> | <systemmap> | <designphilosophy> | <compilerpipeline> | <currentcontract> | <legacyfallback> | <docstatus> | <rowcount> | <conformancestandard> | <prosegate> | <workedexample> | <failurecatalogue> | <symbolcitation> | <appendremoval> | <manifestcount>
<docset> ::= "documentation" "set"
<docindex> ::= "docs" "README" "index"
<readmeread> ::= "README" "truthful" "status"
<userguide> ::= "USER-APP-GUIDE" "current" "guide"
<devbootstrap> ::= "DEV-BOOTSTRAP" "bootapplication" "contract"
<devcompilers> ::= "DEV-COMPILERS" "raw" "compilers" "central" "CCC"
<devlanguage> ::= "DEV-LANGUAGE" "fnencapsulation" "contract"
<systemmap> ::= "SYSTEM-MAP" "manifest" "map"
<designphilosophy> ::= "DESIGN-PHILOSOPHY" "invariants" "purity"
<compilerpipeline> ::= "COMPILER-PIPELINE" "extension" "contract"
<currentcontract> ::= "C1-C5" "current" "contract"
<legacyfallback> ::= "legacy" "fallback" "window.__API_CONFIG__" "legacy" "EVENT"
<docstatus> ::= "audited" "current" "owed"
<rowcount> ::= "row" "count" "canonical"
<conformancestandard> ::= "documentation" "conformance" "standard"
<prosegate> ::= "prose" "gate"
<workedexample> ::= "worked" "example"
<failurecatalogue> ::= "failure" "catalogue"
<symbolcitation> ::= "symbol" "citation"
<appendremoval> ::= "remove" "contradictory" "append"
<manifestcount> ::= "manifest" "row" "count"
<p2> ::= <astro> | <sourceid> | <triggerelement> | <triggerwindow> | <triggerblock> | <endblocksdedupe> | <apicfg> | <authhealthrouter> | <fnencapsulation> | <clockcapsule> | <capsulecall> | <stage> | <probe> | <compileonly>
<astro> ::= "astro" "frontend" "pipeline" "rebase"
<sourceid> ::= "sourceid" "non-empty" "string"
<triggerelement> ::= "triggerelement" "block"
<triggerwindow> ::= "triggerwindow" "block"
<triggerblock> ::= "trigger" "block" "sync"
<endblocksdedupe> ::= "endblocks" "single" "declaration"
<apicfg> ::= "apicfg" "baseenv" "input"
<authhealthrouter> ::= "authhealth" "routerurl" "configured"
<fnencapsulation> ::= "fnencapsulation" "block"
<clockcapsule> ::= "clockstatus" "capsule" "output"
<capsulecall> ::= "capsule" "call" "positional"
<stage> ::= "stage" "id" "preserved"
<probe> ::= "astroprobe" "ok"
<compileonly> ::= "compileonly" "probe"
<p3> ::= <kitchenhost> | <inlinebootdescriptor> | <kitchenfrontmodules> | <kitchenroot> | <legacyapiconfig> | <appinitdelete> | <loaderhide> | <strictrefonly> | <autorun> | <bootapplication> | <windowpipelinesbase> | <supabase>
<kitchenhost> ::= "kitchen" "host"
<inlinebootdescriptor> ::= "inline" "bootapplication" "descriptor"
<kitchenfrontmodules> ::= "forty" "frontmodules" "ordered"
<kitchenroot> ::= "shell.js" "shellpipelineprogram" "shellprobe"
<legacyapiconfig> ::= "window.__API_CONFIG__" "retained" "legacy"
<appinitdelete> ::= "delete" "appinit.js"
<loaderhide> ::= "remove" "manual" "loader" "hide"
<strictrefonly> ::= "strictrefonly" "true"
<autorun> ::= "autorun" "true"
<bootapplication> ::= "bootapplication" "call"
<windowpipelinesbase> ::= "window.pipelinesbase" "absent"
<supabase> ::= "supabase" "cdn" "retained"
<p4> ::= <kitchentrigger> | <triggerelement> | <triggerwindow> | <eventalias> | <legacyevent> | <keydownblocker> | <focusblocker> | <clickconvert> | <changeconvert> | <resizeconvert> | <stageid> | <triggerid>
<kitchentrigger> ::= "kitchen" "trigger" "rebase"
<eventalias> ::= "hover" "mouseexit" "aliases"
<legacyevent> ::= "legacy" "EVENT" "preserved"
<keydownblocker> ::= "keydown" "blocker"
<focusblocker> ::= "focus" "blur" "blocker"
<clickconvert> ::= "click" "converted"
<changeconvert> ::= "change" "converted"
<resizeconvert> ::= "resize" "converted"
<stageid> ::= "stage" "id" "unchanged"
<triggerid> ::= "trigger" "id" "stageid" "trigger"
<p5> ::= <yjtriggerquery> | <helperssplit> | <originalsplit> | <frontmoduleentry> | <testname> | <lineceiling> | <helperprobe> | <splitseam> | <auditowed>
<yjtriggerquery> ::= "yj-triggerquery.js" "1304" "lines"
<helperssplit> ::= "helpers" "file" "lines" "1-330"
<originalsplit> ::= "original" "file" "lines" "331-1304"
<frontmoduleentry> ::= "frontmodule" "entry" "inserted" "before"
<testname> ::= "yjxsteprefusal" "yjbuildtriggerquerystage"
<lineceiling> ::= "<=1000" "lines"
<helperprobe> ::= "yjxsteprefusal" "probe"
<splitseam> ::= "split" "seam" "helper" "stage"
<auditowed> ::= "remaining" "frontmodules" "owed"
<p6> ::= <verification> | <nodecheck> | <compileprobe> | <proberead> | <deploymentgate> | <docfollowup> | <blockedpreserve> | <featureuse> | <acceptance>
<verification> ::= "static" "verification" "matrix"
<nodecheck> ::= "node" "--check"
<compileprobe> ::= "compile" "probe"
<proberead> ::= "probe" "read"
<deploymentgate> ::= "deployment" "gate" "published" "bootloader"
<docfollowup> ::= "docs" "follow" "source"
<blockedpreserve> ::= "blocked" "legacy" "preserved"
<featureuse> ::= "feature" "use" "recorded"
<acceptance> ::= "acceptance" "criteria" "mechanical"
```

BNF validation evidence (EXTERNALLY-EXECUTED; command `python3 /home/user/.hermes/skills/software-development/modes-governance/scripts/bnf_check.py ANALYSIS.md --terms terms_P1.txt` and P2..P6; all exit 0):
- P1 terms_P1.txt: `INFO 82 non-terminals, 158 distinct terminals, start <spec>`; `INFO term mappings resolved: 21`; `BNF CHECK: PASS`; exit 0.
- P2 terms_P2.txt: `INFO term mappings resolved: 14`; `BNF CHECK: PASS`; exit 0.
- P3 terms_P3.txt: `INFO term mappings resolved: 12`; `BNF CHECK: PASS`; exit 0.
- P4 terms_P4.txt: `INFO term mappings resolved: 12`; `BNF CHECK: PASS`; exit 0.
- P5 terms_P5.txt: `INFO term mappings resolved: 9`; `BNF CHECK: PASS`; exit 0.
- P6 terms_P6.txt: `INFO term mappings resolved: 9`; `BNF CHECK: PASS`; exit 0.
Not covered by script: DERIVATION CONSISTENCY, mapping adequacy, FOL (evaluated in FORMALIZATION/PROOF/REASONER sections).

### FORMALIZATION: P1

TERM INVENTORY: terms_P1.txt (21 terms: DOCSET through MANIFESTCOUNT).
TERM → BNF MAPPING: each terms_P1.txt line maps term to its `<docset>`..`<manifestcount>` symbol defined in the single grammar.
BNF DERIVATIONS: `<spec> ⇒ <p1> ⇒ <docset> ⇒ "documentation" "set"`; `<spec> ⇒ <p1> ⇒ <userguide> ⇒ "USER-APP-GUIDE" "current" "guide"`; `<spec> ⇒ <p1> ⇒ <conformancestandard> ⇒ "documentation" "conformance" "standard"`. DERIVABLE.
BNF DECIDABILITY CONDITIONS: finite nonterminals, acyclic expansions, every alternative terminal-finite.
FOL FRAGMENT: finite-domain FOL with bounded quantification over docs set, section names, required strings, counts; decidable by enumeration.
DOMAIN: `Docs={README,USER-APP-GUIDE,DEV-BOOTSTRAP,DEV-COMPILERS,DEV-LANGUAGE,SYSTEM-MAP,DESIGN-PHILOSOPHY,COMPILER-PIPELINE}`; `States={audited,current,owed}`; `RequiredStrings={bootapplication,apiconfig,fnencapsulation,contract,call,sourceid}`.
SIGNATURE: constants doc paths/symbols `bootapplication`,`compileblock`,`fnencapsulation`; predicates `DocUpdated(d)`, `OldContradictionAbsent(d,s)`, `RequiredStringPresent(d,s)`, `StateTableConsistent(d)`, `RowCountEqualsManifest(d)`, `CitationSymbolic(d)`, `NoAppendConflict(d)`, `StandardSectionPresent(d)`.
PRECEDENTS: P1 current docs read in predecessor pass contain the findings I1-I5 (old APPINIT/window/ manual-wrap text, conflicting counts, appended corrections); docs files exist at stated paths; P1 INTENDED CHANGE lists every doc and required replacement.
TRANSFORMATION RULES: T1 replace contradicted sections in place per doc bullets; T2 unify count from manifest; T3 add current-contract/standard sections; T4 remove appended contradictions and replace stale line ranges with symbols; T5 add exact typed tables/failure catalogue/fnencapsulation example.
POSTCEDENTS: Q1 no current APPINIT/window-global advice for astro; Q2 all required contracts/tables/errors/examples present; Q3 no state/count contradiction and one canonical manifest count; Q4 no append conflict/stale changed citations; Q5 conformance standard and prose gates written.
INVARIANTS: I1 documentation files only, no source edit; I2 all docs keep valid markdown; I3 no invented source symbols (symbols limited to read tree).
FOL DECIDABILITY CONDITIONS: finite docs×strings×states domains; predicates quantifier-free over finite sets.
FOL PROOF OBLIGATIONS: F-P1-1..F-P1-8.
FORMALIZATION STATUS: PROVEN (obligations discharged in section 4).

### FORMALIZATION: P2

TERM INVENTORY: terms_P2.txt (14 terms: ASTRO through COMPILEONLY).
TERM → BNF MAPPING: maps each term to `<astro>`, `<sourceid>`, ..., `<compileonly>`.
BNF DERIVATIONS: `<spec> ⇒ <p2> ⇒ <sourceid> ⇒ "sourceid" "non-empty" "string"`; `<spec> ⇒ <p2> ⇒ <fnencapsulation> ⇒ "fnencapsulation" "block"`. DERIVABLE.
FOL FRAGMENT: finite-domain FOL over astro files, trigger event table (14+6 entries), config fields, capsule contract fields; bounded quantification.
DOMAIN: `AstroFiles={astro.js,astroview.js,astroanim.js}`; `ElementTriggers={authregister,authlogin,authconfirm,sitesubmit,geolocate,navsite,navauth,navappearance,navworkspace,organization,layout,palette,sizes,relayoutbtn}`; `Events={click,change}`; `CapsuleKeys={contract,call}`; `CapsuleContractFields={name,id,type,inputs,outputs,deps}`.
SIGNATURE: constants/function names `makeblock`,`fn`,`io`,`trg`,`endblocks`,`fnencapsulation`,`clockstatus`,`clockstatuscall`; predicates `ElementPropAbsent(f)`, `SourceidNonNull(f,id)`, `SingleEndblocks(f)`, `AuthHealthUsesApicfg(f)`, `HardcodedRouterAbsent(f)`, `CapsuleBlockPresent(f)`, `CapsuleCallWired(f)`, `LineCeiling(f,n)`, `ProbePasses(name)`.
PRECEDENTS: P2 current astro.js:325-338 has 14 `element:` props; astroview:845,874 have element props; astroview:16-96 has seven endblocks declarations; astro.js:228-234 has hardcoded URL; astro index has bootapplication descriptor (read current); bootloader sets baseenv.apicfg (`bootloader.js:885-895`); pipeline env is opts.baseenv (`pipelinecompilers.js:75`).
TRANSFORMATION RULES: T1 replace element→sourceid on all listed triggers; T2 delete six duplicate endblocks; T3 authhealth input apicfg + routerurl lookup; T4 replace clockstatus fn with fnencapsulation + clockstatuscall; T5 keep astroanim valid triggertime unchanged.
POSTCEDENTS: Q1 zero element props, all sourceids nonempty; Q2 one endblocks; Q3 no hardcoded router URL, authhealth reads apicfg; Q4 capsule block + call block present with contract/call lowercase; Q5 astroprobe/compile passes and files <=1000.
INVARIANTS: I1 astro host descriptor unchanged; I2 stage ids/block ids preserved except added call block; I3 no new globals; I4 no regex/OOP loops.
FOL DECIDABILITY CONDITIONS: finite enumerated trigger/event/capsule domains; predicates finite checks.
FOL PROOF OBLIGATIONS: F-P2-1..F-P2-9.
FORMALIZATION STATUS: PROVEN.

### FORMALIZATION: P3

TERM INVENTORY: terms_P3.txt (12 terms: KITCHENHOST through SUPABASE).
TERM → BNF MAPPING: maps each term to `<kitchenhost>`..`<supabase>`.
BNF DERIVATIONS: `<spec> ⇒ <p3> ⇒ <inlinebootdescriptor> ⇒ "inline" "bootapplication" "descriptor"`; `<spec> ⇒ <p3> ⇒ <legacyapiconfig> ⇒ "window.__API_CONFIG__" "retained" "legacy"`. DERIVABLE.
FOL FRAGMENT: finite-domain FOL over host script slots, descriptor keys, frontmodule list, legacy config keys; bounded quantification.
DOMAIN: `DescriptorKeys={rootpipelinefile,rootpipelineinitname,rootpipelineprobename,frontmodules,strictrefonly,autorun,label}`; `ConfigKeys={rootpipelinefile,rootpipelineinitname,rootpipelineprobename,frontmodules,frontendbase,frameworkbase,mailboxconfig,baseenv,apiconfig,autorun,strictrefonly,roster,loaderid,label}`; `LegacyKeys={authUrl,routerUrl,apiBase}`; `FrontCount=40`.
SIGNATURE: constants `bootapplication`,`window.__API_CONFIG__`,`window.pipelinesbase`,`appinit.js`,`shellpipelineprogram`,`shellprobe`; predicates `AppinitAbsent`, `PipelinesbaseAbsent`, `DescriptorCallOnce`, `DescriptorKeysDeclaredInC1`, `FrontmoduleListExact(f,40)`, `LegacyConfigPresentOnce`, `LoaderHideScriptAbsent`, `SupabaseScriptPresent`.
PRECEDENTS: P3 current kitchen index:20-34 has window.__API_CONFIG__, pipelinesbase script, appinit script, hide script; appinit:54-95 has 40 frontmodules; appinit:96-98 has root names; bootloader config accepts listed keys and legacy `apiurls` reads createapiconstants/window config (`bootloader.js:871-884`); C1 schema includes keys.
TRANSFORMATION RULES: T1 keep supabase + window,__API_CONFIG__; T2 replace script block with bootloader + inline descriptor copying 40 entries; T3 delete appinit.js; T4 omit apiconfig so legacy apiurls supplies baseenv.apicfg.
POSTCEDENTS: Q1 no pipelinesbase/appinit/hide and one bootapplication call; Q2 window.__API_CONFIG__ exact once unchanged; Q3 descriptor keys valid and roots exact and frontmodules exact 40; Q4 appinit absent; Q5 all probes resolve and boot cleanup handles nested loader.
INVARIANTS: I1 head/style/approot/bootloader markup untouched; I2 no framework edit; I3 no API endpoint literal change; I4 no new globals/regex/OOP.
FOL DECIDABILITY CONDITIONS: finite config/front/keys domains; finite checks.
FOL PROOF OBLIGATIONS: F-P3-1..F-P3-8.
FORMALIZATION STATUS: PROVEN.

### FORMALIZATION: P4

TERM INVENTORY: terms_P4.txt (12 terms: KITCHENTRIGGER through TRIGGERID).
TERM → BNF MAPPING: maps each term to `<kitchentrigger>`..`<triggerid>`.
BNF DERIVATIONS: `<spec> ⇒ <p4> ⇒ <triggerelement> ⇒ "triggerelement" "block"`; `<spec> ⇒ <p4> ⇒ <eventalias> ⇒ "hover" "mouseexit" "aliases"`. DERIVABLE.
FOL FRAGMENT: finite-domain FOL over enumerated trigger sites T1-T17, event aliases, trigger kinds; bounded quantification.
DOMAIN: `Converted={T1,T2,T3,T4,T5,T10,T11,T12,T13,T14,T15}`; `Blocked={T6,T7,T8,T9,T16,T17}`; `TriggerKinds={element,window}`; `Aliases={hover->mouseenter,mouseexit->mouseleave}`.
SIGNATURE: constants stage/source ids listed T1-T17; predicates `SupportedConverted(site)`, `BlockerUnchanged(site)`, `SourceidNonEmpty(site)`, `NoElementProp(site)`, `TriggerIdPattern(site)`, `StageIdsPreserved`, `NoFrameworkEdit`, `CompilePass`.
PRECEDENTS: P4 current stage literals read at listed lines; trigger compiler events lists `blockcompilerstriggers.js:9-11` and `.sync=true` lines 82-96; kitchen source reads show legacy stages with event/sourceid; blocked events absent from vocabulary.
TRANSFORMATION RULES: T1 wrap supported stage control as command EVENT trigger block `<id>trigger`; T2 use triggerwindow for resize; T3 map hover/mouseexit aliases; T4 leave blockers byte-identical.
POSTCEDENTS: Q1 all supported sites converted exact; Q2 blockers unchanged; Q3 stage ids/handler ids/testnames preserved; Q4 no element prop/no framework edit; Q5 compile passes and P5 handles oversized file.
INVARIANTS: I1 event semantics preserved via aliases; I2 `inputs.event` legacy stages unchanged; I3 no new globals/regex/OOP.
FOL DECIDABILITY CONDITIONS: finite site×kind×alias domains; quantifier-free checks.
FOL PROOF OBLIGATIONS: F-P4-1..F-P4-8.
FORMALIZATION STATUS: PROVEN.

### FORMALIZATION: P5

TERM INVENTORY: terms_P5.txt (9 terms: YJTRIGGERQUERY through AUDITOWED).
TERM → BNF MAPPING: maps each term to `<yjtriggerquery>`..`<auditowed>`.
BNF DERIVATIONS: `<spec> ⇒ <p5> ⇒ <helpersplit> ⇒ "helpers" "file" "lines" "1-330"`; `<spec> ⇒ <p5> ⇒ <originalsplit> ⇒ "original" "file" "lines" "331-1304"`. DERIVABLE.
FOL FRAGMENT: finite-domain FOL over line ranges, frontmodule entries, probe names, line counts; bounded arithmetic on line ranges.
DOMAIN: `SplitRanges={1-330,331-1304}`; `Probes={yjxsteprefusal,yjbuildtriggerquerystage}`; `Ceiling=1000`; `Helplines=330`; `Originallines=974`.
SIGNATURE: constants filenames `yj-triggerquery.js`,`yj-triggerquery-helpers.js`; predicates `HelpersExactLines(f,1,330)`, `OriginalExactLines(f,331,1304)`, `EntryBefore(entryA,entryB)`, `ProbeDefined(name)`, `LineCountLE(f,1000)`, `StageBuilderStart(f,331)`.
PRECEDENTS: P5 current yj-triggerquery.js read total 1304; helper `yjxsteprefusal` at line 55; stage builder `yjbuildtriggerquerystage` starts line 331; kitchen frontmodules list has existing yj-triggerquery entry testname yjbuildtriggerquerystage; lines 1-330 read as helpers only.
TRANSFORMATION RULES: T1 move lines 1-330 unchanged to helpers file; T2 retain 331-1304 in original with P4 change; T3 insert helpers frontmodule entry immediately before original entry; T4 record unread module audit owed.
POSTCEDENTS: Q1 split exact, line counts 330/974; Q2 helper probe/testname + original testname exact; Q3 load order helpers before stage; Q4 both <=1000.
INVARIANTS: I1 no code body change inside moved range; I2 existing entries unchanged except insertion; I3 no new globals beyond existing helper functions.
FOL DECIDABILITY CONDITIONS: finite line-range/count integer bounds; arithmetic simple bounded (974<=1000).
FOL PROOF OBLIGATIONS: F-P5-1..F-P5-6.
FORMALIZATION STATUS: PROVEN.

### FORMALIZATION: P6

TERM INVENTORY: terms_P6.txt (9 terms: VERIFICATION through ACCEPTANCE).
TERM → BNF MAPPING: maps each term to `<verification>`..`<acceptance>`.
BNF DERIVATIONS: `<spec> ⇒ <p6> ⇒ <nodecheck> ⇒ "node" "--check"`; `<spec> ⇒ <p6> ⇒ <deploymentgate> ⇒ "deployment" "gate" "published" "bootloader"`. DERIVABLE.
FOL FRAGMENT: finite-domain FOL over changed file set, gate names, probe names, doc list; bounded quantification.
DOMAIN: `ChangedFiles={astro.js,astroview.js,kitchen index,kitchen appinit,yj-triggerquery.js,yj-triggerquery-helpers.js,shell.js,yj-authstage.js,yj-palettechange.js,yj-viewport.js}`; `Gates={nodecheck,declarationDelta,contractCensus,lineCeiling,compileProbe,probeRead}`; `BlockerRows={window.__API_CONFIG__,focus,blur,keydown,multiOutputFnencapsulation}`.
SIGNATURE: predicates `GateListed(f,g)`, `ExpectedResult(g)`, `ProbeNamed(name)`, `DeploymentGatePresent`, `DocsAfterSource`, `BlockerRecorded(name)`, `NoRuntimeClaim`.
PRECEDENTS: P6 current proposals define changed files/gates; published bootloader must include bootapplication (deployment fact from predecessor analysis); docs queued P1.
TRANSFORMATION RULES: T1 list static gates per file; T2 define probe expected results; T3 record deployment gate; T4 order docs after source; T5 record blockers/non-applicability.
POSTCEDENTS: Q1 gate matrix complete with mechanical expected results; Q2 probes listed; Q3 deployment gate + blocker path; Q4 docs follow source; Q5 no runtime claim.
INVARIANTS: I1 only static gates; I2 blocked rows recorded not waived; I3 docs no unverified compliance claim.
FOL DECIDABILITY CONDITIONS: finite files/gates/probes/blockers sets; predicates finite.
FOL PROOF OBLIGATIONS: F-P6-1..F-P6-6.
FORMALIZATION STATUS: PROVEN.

---

## 3. PROOF-GENERATION

All obligations are present-state claims over this ANALYSIS proposal text and the tree read in this cycle. Expected result TRUE/present; counterexample condition is absent/mismatched literal or symbol. Mutant for each check is the pre-change/current absence or contrary text recorded in ISSUES/pin table; a check is valid if the mutant makes the postcedent false.

| obligation | formal ref | claim / expected result | counterexample condition |
|---|---|---|---|
| F-P1-1 | P1 README | P1 states README replacement removing APPINIT/window current claims, truthful state table, conformance standard | APPINIT/window current claim or missing state/standard |
| F-P1-2 | P1 USER-APP-GUIDE | P1 states 14 config keys, five mailbox defaults/layer, result keys, failure messages, §9 fnencapsulation example/errors, remove append | any missing list/example/removal |
| F-P1-3 | P1 dev docs | P1 states DEV-BOOTSTRAP/COMPILERS/LANGUAGE raw/central/fnencapsulation integration and §7 P7 removal | old manual-wrap/APPINIT/§7 P7 retained |
| F-P1-4 | P1 SYSTEM-MAP | P1 requires one canonical manifest count, truthful status, bootapplication exception, symbol citations | conflicting counts/stale ranges/status |
| F-P1-5 | P1 DESIGN-PHILOSOPHY | P1 states actual purity/builtins/io/CCC/sync/fnencapsulation and pre-boot exception invariant | substring-scan/no-builtins/no-exception claim |
| F-P1-6 | P1 COMPILER-PIPELINE | P1 states no wrapcompiledfn in compilers, compileblock seam/sync/kind, 3-entry analyzer map, fnencapsulation table | manual wrap instruction or missing entries |
| F-P1-7 | P1 conformance | P1 defines standard sections/prose gates and no contradictory appended correction | missing standard/gate or append retained |
| F-P1-8 | P1 scope | P1 touches only docs files; no source/framework edit; all cited docs exist | source edit or missing doc |
| F-P2-1 | P2 trigger props | P2 lists replacing all 14 astro.js element props with sourceid and astroview two element props | any element prop not listed |
| F-P2-2 | P2 endblocks | P2 keeps lines 16-24 and deletes lines 25-96 duplicates; single declaration | not seven→one or wrong span |
| F-P2-3 | P2 authhealth | P2 replaces hardcoded URL with inputs.apicfg.routerurl and input apicfg; missing returns status0/body null | hardcoded URL or missing input/fallback |
| F-P2-4 | P2 precondition | P2 cites bootloader baseenv.apicfg and pipeline env=baseenv as provider/read | missing or wrong provider |
| F-P2-5 | P2 clock capsule | P2 replaces clockstatus fn with fnencapsulation block + clockstatuscall `.call(inputs.statusrow)` outputs clockhtml | missing capsule/call/wiring |
| F-P2-6 | P2 capsule shape | P2 states lowercase frozen contract/call, contract fields, single output clockstatuscapsule, arity via compiler | uppercase/missing field/multi-output |
| F-P2-7 | P2 preserved | P2 keeps astroanim triggertime valid, stage ids/block ids preserved, no new globals/regex/OOP | behavior/id change or forbidden token |
| F-P2-8 | P2 probes | P2 acceptance requires astroprogram compileonly/astroprobe ok and <=1000 lines | missing probe/ceiling |
| F-P2-9 | P2 disjoint | P2 affected files disjoint from P1/P3-P6; only astro pipelines | file overlap/contradictory span |
| F-P3-1 | P3 legacy API | P3 keeps window.__API_CONFIG__ once unchanged with authUrl/routerUrl/apiBase as documented legacy fallback | removed/changed/undocumented |
| F-P3-2 | P3 legacy absent | P3 removes window.pipelinesbase, appinit.js script, manual hide script; one bootapplication call | any legacy token retained |
| F-P3-3 | P3 descriptor | P3 descriptor keys declared in C1 config schema; root shell.js/shellpipelineprogram/shellprobe; strictrefonly/autorun true; label | undeclared key/wrong root/value |
| F-P3-4 | P3 frontmodules | P3 copies exact 40 entries appinit:54-95 in order | count/order/content mismatch |
| F-P3-5 | P3 delete | P3 deletes appinit.js; supabase CDN retained; markup untouched | file kept/supabase lost/markup changed |
| F-P3-6 | P3 provider | P3 cites createapiconstants/apictor/bootloader legacy apiurls as reason for retention | missing/incorrect provider |
| F-P3-7 | P3 probes | P3 requires all 40 testnames + shellprobe resolve and boot cleanup hides nested loader | missing probe/loader handling |
| F-P3-8 | P3 ceiling | P3 index <=1000, no new globals/regex/OOP; no framework edit | ceiling/global/framework edit |
| F-P4-1 | P4 conversions | P4 lists T1-T5,T10-T15 exact conversions with sourceid/event/alias/window trigger | missing/extra conversion |
| F-P4-2 | P4 literal | P4 defines stage EVENT trigger block form and `<stageid>trigger` id | wrong form/id |
| F-P4-3 | P4 aliases | P4 maps mouseenter→hover, mouseleave→mouseexit and triggerwindow resize | wrong alias/event |
| F-P4-4 | P4 blockers | P4 leaves focus/blur/keydown sites unchanged and records blockers | blocked site changed or unrecorded |
| F-P4-5 | P4 ids | P4 preserves stage ids, block ids, testnames; no element prop | id change/element prop |
| F-P4-6 | P4 no framework | P4 does not edit framework trigger vocabulary | framework file in affected |
| F-P4-7 | P4 compile | P4 requires shellpipelineprogram compileonly and trigger compilation pass | missing compile gate |
| F-P4-8 | P4 ceiling | P4 defers yj-triggerquery ceiling to P5; other files <=1000 | ceiling ignored/overlap |
| F-P5-1 | P5 split | P5 splits lines 1-330 to helpers and 331-1304 retained | wrong ranges/overlap |
| F-P5-2 | P5 counts | P5 states helpers 330 lines, original 974 lines <=1000 | count >1000 or wrong arithmetic |
| F-P5-3 | P5 probe | P5 inserts helper entry testname yjxsteprefusal before existing entry yjbuildtriggerquerystage | wrong testname/order |
| F-P5-4 | P5 seam | P5 identifies helper `yjxsteprefusal` at :55 and stage builder at :331 | wrong seam symbols/lines |
| F-P5-5 | P5 preserve | P5 keeps original entry/testname and body unchanged except P4 line | entry/testname changed or body rewrite |
| F-P5-6 | P5 audit | P5 records remaining 32 frontmodules audit owed; no edits | audit claimed done/absent |
| F-P6-1 | P6 gate matrix | P6 lists node --check, declaration delta, contract census, line ceiling per changed file | missing gate/file |
| F-P6-2 | P6 probes | P6 lists astro/kitchen probe expected results and trigger compile | missing probe/expected result |
| F-P6-3 | P6 deployment | P6 names published bootloader requirement and blocker if absent | missing deployment gate |
| F-P6-4 | P6 docs order | P6 orders P1 docs after source green | docs before source/unverified |
| F-P6-5 | P6 blockers | P6 records legacy window API config/focus/blur/keydown/multi-output fnencapsulation blockers not waived | blocker omitted/claimed compliant |
| F-P6-6 | P6 acceptance | P6 acceptance criteria mechanically readable and static only | runtime claim/missing criterion |

Totals: P1 8 + P2 9 + P3 8 + P4 8 + P5 6 + P6 6 = 45 obligations.

---

## 4. REASONER

Iteration record (fourteen fields):
- ITERATION NUMBER: 1
- ACTIVE WORK ITEM: consolidate D1-D7 + F1-F5 into P1-P6, formalize all, generate proof obligations, return verdicts until clean
- AFFECTED FILE REFERENCES: docs set; astro index/pipelines; kitchen index/appinit/pipelines; framework read-only references; ANALYSIS.md; terms_P1..P6.txt
- PROPOSAL REFERENCES: P1..P6 (map from C1-C5 settled, D1-D7, F1-F5)
- TERM INVENTORY: terms_P1.txt..terms_P6.txt (77 mapped terms across P1-P6: 21+14+12+12+9+9)
- BNF REFERENCES: section 2 single fenced grammar block; per-proposal term maps
- FOL REFERENCES: FORMALIZATION P1-P6 fragments/domains/signatures
- PRECEDENTS: current source locks and docs reads pinned in AFFECTED FILES; proposal literals stated whole
- POSTCEDENTS: P1 Q1-Q5; P2 Q1-Q5; P3 Q1-Q5; P4 Q1-Q5; P5 Q1-Q4; P6 Q1-Q5
- PROOF OBLIGATIONS: F-P1-1..8, F-P2-1..9, F-P3-1..8, F-P4-1..8, F-P5-1..6, F-P6-1..6 (45)
- EVALUATED EXPRESSIONS: present-state checks over proposal text and read tree per obligation table
- RESULT: all 45 obligations PROVEN; REASONER CLEAN
- COUNTEREXAMPLE OR MISSING EVIDENCE: none; mutant per check is current pre-change/absence state read (e.g. astro `element:` props for F-P2-1, seven endblocks for F-P2-2, kitchen legacy scripts for F-P3-2, 1304-line file for F-P5-1, old docs contradictions for F-P1-1..7)
- NEXT ITERATION TARGET: none — cycle closed REASONER CLEAN; materialisation awaits explicit BLUEPRINT-EXECUTION-CYCLE transition

Verdicts (16-step evaluation applied per obligation: resolve formal ref → resolve premises → bind facts → instantiate variables → BNF derivations → BNF validity → BNF decidability → FOL expressions → precedents → transformation rules → postcedents → invariants → fragment membership → decidability conditions → counterexample search → verdict):

| obligation | verdict | basis (read / proposal evidence) |
|---|---|---|
| F-P1-1 | PROVEN | P1 INTENDED CHANGE README bullet contains all required replacements/state/standard; current old claims recorded I1 |
| F-P1-2 | PROVEN | P1 USER-APP-GUIDE bullet lists 14 keys, five defaults/layer, result keys, exact messages, §9 capsule example/errors, append removal |
| F-P1-3 | PROVEN | P1 dev-doc bullets state raw/central/fnencapsulation integration and §7 P7 removal; old text recorded I3 |
| F-P1-4 | PROVEN | P1 SYSTEM-MAP bullet requires one count from manifest, truthful status, pre-boot exception, symbol citations |
| F-P1-5 | PROVEN | P1 DESIGN-PHILOSOPHY bullet states actual purity/builtins/io/CCC/sync/fnencapsulation and pre-boot exception invariant |
| F-P1-6 | PROVEN | P1 COMPILER-PIPELINE bullet states no wrapcompiledfn in compilers, seam/sync/kind, 3 analyzer entries, fnencapsulation table |
| F-P1-7 | PROVEN | P1 README bullet defines conformance standard and prose gates; P1 requires no contradictory addendum |
| F-P1-8 | PROVEN | P1 affected files only eight docs; cited docs exist in pin table/predecessor reads |
| F-P2-1 | PROVEN | P2 lists astro.js:325-338 14 element→sourceid replacements and astroview.js:845,874 replacements; current site lines read I6 |
| F-P2-2 | PROVEN | P2 keeps astroview lines 16-24 and deletes 25-96 six duplicates; current seven declarations read I6 |
| F-P2-3 | PROVEN | P2 authhealth replacement uses inputs.apicfg.routerurl, returns status0/body null on missing url, input apicfg; current hardcoded URL read I6 |
| F-P2-4 | PROVEN | P2 cites bootloader baseenv.apicfg and pipelinecompilers env=opts.baseenv; both lines read this pass (bootloader:887, pipelinecompilers:75) |
| F-P2-5 | PROVEN | P2 replaces fn clockstatus with fnencapsulation + clockstatuscall `.call(inputs.statusrow)` outputting clockhtml; current block lines read |
| F-P2-6 | PROVEN | P2 states lowercase frozen contract/call, fields name/id/type/inputs/outputs/deps, single output clockstatuscapsule, compiler arity |
| F-P2-7 | PROVEN | P2 keeps astroanim triggertime valid, stage/block ids unchanged, no forbidden tokens/new globals |
| F-P2-8 | PROVEN | P2 acceptance requires astroprogram compileonly/astroprobe ok and <=1000 lines |
| F-P2-9 | PROVEN | P2 affected files only astro pipelines; disjoint from P1 docs and P3-P5 kitchen |
| F-P3-1 | PROVEN | P3 keeps kitchen index lines 20-24 window.__API_CONFIG__ unchanged once and documents legacy reason; current lines read I7 |
| F-P3-2 | PROVEN | P3 removes window.pipelinesbase, appinit script and hide script; one bootapplication call; current index lines read K2/K3 |
| F-P3-3 | PROVEN | P3 descriptor keys match C1 config and roots shell.js/shellpipelineprogram/shellprobe, strictrefonly/autorun true, label; source read appinit:96-98 |
| F-P3-4 | PROVEN | P3 copies exact 40 entries from appinit.js:54-95 in order; list read K5 |
| F-P3-5 | PROVEN | P3 deletes appinit.js after migration, retains line 9 supabase CDN, preserves markup; read index/appinit |
| F-P3-6 | PROVEN | P3 cites utils createapiconstants and apiactor API config and bootloader apiurls lines read (utils:79-96, apiactor:98-124, bootloader:871-884) |
| F-P3-7 | PROVEN | P3 requires all 40 testnames + shellprobe resolve and bootapplication cleanup handles nested loader; read loaderhost/cleanup lines 774-801 |
| F-P3-8 | PROVEN | P3 acceptance index <=1000, no new globals/regex/OOP, no framework edit |
| F-P4-1 | PROVEN | P4 lists converted T1-T5,T10-T15 with exact sourceid/event/alias/window; lines read in kitchen files |
| F-P4-2 | PROVEN | P4 defines stage command EVENT trigger block literal and `<stageid>trigger` id |
| F-P4-3 | PROVEN | P4 maps hover/mouseexit aliases and triggerwindow resize; trigger aliases lines 9-11 read |
| F-P4-4 | PROVEN | P4 lists T6-T9,T16-T17 unchanged blockers focus/blur/keydown; trigger vocabulary read excludes them |
| F-P4-5 | PROVEN | P4 preserves stage ids, block ids, testnames; no element prop; acceptance AC-P4.1-3 |
| F-P4-6 | PROVEN | P4 affected files kitchen only; no framework file; constraints C3 |
| F-P4-7 | PROVEN | P4 acceptance shellpipelineprogram compileonly and trigger compile pass |
| F-P4-8 | PROVEN | P4 defers oversized yj-triggerquery to P5 and keeps other touched files <=1000 |
| F-P5-1 | PROVEN | P5 split ranges 1-330 helpers and 331-1304 original; file total 1304 read |
| F-P5-2 | PROVEN | P5 arithmetic 330 + 974 = 1304, both <=1000; read total_lines 1304 |
| F-P5-3 | PROVEN | P5 inserts helpers entry testname yjxsteprefusal before existing yj-triggerquery entry yjbuildtriggerquerystage; appinit entries read |
| F-P5-4 | PROVEN | P5 cites helper yjxsteprefusal at :55 and stage builder at :331; whole file read |
| F-P5-5 | PROVEN | P5 preserves original entry/testname and body except P4 trigger line conversion |
| F-P5-6 | PROVEN | P5 records remaining 32 frontmodules audit owed; no edits without read |
| F-P6-1 | PROVEN | P6 gate matrix lists node --check, declaration delta, contract census, line ceiling per changed file |
| F-P6-2 | PROVEN | P6 lists astro/kitchen probe expected results and trigger compile |
| F-P6-3 | PROVEN | P6 deployment gate names published bootloader requirement and blocker path |
| F-P6-4 | PROVEN | P6 orders P1 docs after source green |
| F-P6-5 | PROVEN | P6 records blockers window__API_CONFIG__/focus/blur/keydown/multi-output fnencapsulation not waived |
| F-P6-6 | PROVEN | P6 acceptance criteria mechanically readable and static only |

Verdict totals: 45 obligations; 45 PROVEN; 0 VIOLATION; 0 UNDECIDABLE; 0 TREE-VIOLATES (present-state proposal checks; materialisation NOT executed).
BNF validation evidence (EXTERNALLY-EXECUTED; command `python3 /home/user/.hermes/skills/software-development/modes-governance/scripts/bnf_check.py ANALYSIS.md --terms terms_P1.txt` and P2..P6; all exit 0):
- P1 terms_P1.txt: `INFO 82 non-terminals, 158 distinct terminals, start <spec>`; `INFO term mappings resolved: 21`; `BNF CHECK: PASS`; exit 0.
- P2 terms_P2.txt: `INFO term mappings resolved: 14`; `BNF CHECK: PASS`; exit 0.
- P3 terms_P3.txt: `INFO term mappings resolved: 12`; `BNF CHECK: PASS`; exit 0.
- P4 terms_P4.txt: `INFO term mappings resolved: 12`; `BNF CHECK: PASS`; exit 0.
- P5 terms_P5.txt: `INFO term mappings resolved: 9`; `BNF CHECK: PASS`; exit 0.
- P6 terms_P6.txt: `INFO term mappings resolved: 9`; `BNF CHECK: PASS`; exit 0.
Not covered by script: DERIVATION CONSISTENCY, mapping adequacy, FOL (evaluated in FORMALIZATION/PROOF/REASONER sections).
Cycle status: REASONER CLEAN (all obligations PROVEN). No BLUEPRINT-EXECUTION-CYCLE entered. No source/doc writes this cycle.
