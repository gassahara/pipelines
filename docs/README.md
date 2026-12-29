# FRAMEWORK — documentation index

This directory documents the block compiler, the boot layer, the pipeline language and the DOM/surface
contract. It is an index and a contract map, not an implementation guide, and it describes **the framework**:
no consumer application's ids, files, colours or business rules belong in it.

## Start here

| document | audience | subject | state |
|---|---|---|---|
| **FILEMAP.md** | everyone | which `js/` file owns which symbol; historical paths cited by older docs → current homes; names that never existed | current, audited 2026-12-28 |
| **USER-APP-GUIDE.md** | application author | host page, boot descriptor, root program, stages, cues, trigger payloads, block arms, failure catalogue | current, audited 2026-12-28 |
| **example/** | application author | one runnable application proving the guide (index.html + two pipeline files), with observed output | current, verified 2026-12-25 |
| **OBJECTS.md** | anyone placing elements | the draw write point, parentage and the shell, refresh-not-rebuild, geometry owners, cue value contract, closure rules; retired binder/surface sections marked as history | rewritten 2026-12-25 |
| **COMPOSITION.md** | application author, framework developer | the composition kinds — `makecard`, `maketext`, `maketitle`, `makebutton`, `makelabel`, `makeinput`, `makeselect`, `makeanimation`, `insertelement`, `board`, `modal` — contracts, refusals and observed verification | implemented, 2026-12-25 |
| **DOMQUERY-COMMANDS.md** | application author | every accepted `domquery` command (48 keys), members, props, refusals | current, updated 2026-12-29 |
| BLOCK-CONTRACTS.md | application author | type-spec grammar, enforcement matrix, block contract index, refusal catalogue | rewritten 2026-12-25 (Part E is now the example's declaration index) |
| BLOCK-DISCIPLINE.md | pipeline author | `makeblock` arms, invocation shapes, refusals | current, audited 2026-12-28 |
| PIPELINE-AUTHORING.md | pipeline author | inline blocks, authoring direction | current, audited 2026-12-28 |
| AUTHORING-COOKBOOK.md | application author | worked examples per block and trigger | current, audited 2026-12-28 |
| **WIRING-LANGUAGE.md** | application author, framework developer | the unified ASCII design and wiring language (`asciilayout` and `wire` vocabularies, `design`/`line`/`character`, `board`/`card`, styler separation, compiler refusals) | current, 2026-12-29 |
| **ASCII-LAYOUT.md** | application author | the `asciilayout` block (layout-only subset of the wiring language) | current, updated 2026-12-29 |
| STYLE-WALKER.md | application author | styler rule/axis shapes and appearance-only vocabulary enforcement | current, updated 2026-12-29 |
| ANIMATION-BLOCKS.md | application author | `makeanimation` and the motion grammar | rewritten 2026-12-25; updated 2026-12-27 |
| TRANSFORMATIONS.md | application author | writer transformer sets | current, audited 2026-12-28 |
| DESIGN-PHILOSOPHY.md | framework developer | rationale, invariants, purity model | current, audited 2026-12-28 |
| DECISIONS.md | framework developer | standing decisions with consequences | current, audited 2026-12-28 |
| COMPILER-PIPELINE.md | framework developer | compile chain, `compileblock` seam, analyzers, extension points | current, audited 2026-12-28 |
| DEV-COMPILERS.md | framework developer | compiler families, raw compiler contract, central CCC | current, audited 2026-12-28 |
| DEV-LANGUAGE.md | framework developer | scanner, parser, type rules, fn analyzer | current, audited 2026-12-28 |
| DEV-STAGES.md | framework developer | stage/pipeline construction, trigger registration | current, audited 2026-12-28 |
| DEV-BOOTSTRAP.md | framework developer | bootpipeline, manifest rows, front modules, trigger path | current, audited 2026-12-28 |
| DEV-COMMUNICATION.md | framework developer | message and response types | current, audited 2026-12-28 |
| DEV-KERNEL.md | framework developer | kernel and primitives | current, audited 2026-12-28 |
| DEV-DOMAINS.md | framework developer | domain vocabularies | current, audited 2026-12-28 |
| DEV-ACTORS-CORE.md | framework developer | core actors (`js/core.js`, `mailactor.js`, `runtimeactors.js`, `drawing.js`) | current, audited 2026-12-28 |
| DEV-ACTORS-RENDER.md | framework developer | render, styler, layout, event, card, and composition actors | current, audited 2026-12-28 |
| DEV-DECLARATION.md | framework developer | declaration model, compiler seam, orchestration | current, audited 2026-12-28 |
| SYSTEM-MAP.md | framework developer | layer map and 13-row manifest | current, audited 2026-12-28 |
| FRAMEWORK-PASS.md | framework developer | consolidation/loading record, ASCIIWIRE language as landed | §1–§3 record; §2-S2/G1 loading open |
| TOOLS.md | framework and application author | Node-only utilities in `tools/`, starting with the ASCII design validator | current |

There is no `PIPELINE-FLOW.md` and no `AST-RENDERER.md`. Earlier rows in this file listed eight documents as
"NOT PRESENT - owed remediation" that exist on disk (BLOCK-DISCIPLINE, STYLE-WALKER, PIPELINE-AUTHORING,
SYSTEM-MAP, DECISIONS, ANIMATION-BLOCKS, ASCII-LAYOUT, TRANSFORMATIONS), and a later section contradicted those
rows. Both halves are replaced by the table above, which was produced by listing the directory.

## Authority and boundary

* Source is authoritative for behaviour. Documents describe the current contract using source symbols.
* **Every path cited in these documents must exist.** `docs/FILEMAP.md` §2 is the migration table for the
  paths that no longer do, and §3 lists the symbols that were never implemented
  (`checkregistration`, `checkmanifesttypes`, `checkstateregistration`, `BLOCKVOCABULARY`, `validateblocktype`,
  `VALIDATEDOMQUERYCOMMAND`, `appinitmailboxconfig`, `registerblockcompilerextension`, `parsedirectives`,
  `MOTIONTYPES`, `consolidateclosures`, `PARSELEGIBILITYPROFILE`).
* Consumer applications are **evidence, not content**. Where a document used one application's file names,
  element ids or palette, that row is replaced with a neutral one or with `docs/example/`.
* Framework internals and consumer accessors stay separated inside each document; a consumer contract never
  cites an internal helper as if it were callable.

## Current contract

* **Boot.** `bootapplication` is `boot(config, ondone)` (`js/bootloader.js`, aliased at the file's foot);
  one call per page. The framework loads by the DEPENDENCY MAP: `frameworkdependencies` (13 files,
  `{require, provide, after}` per file), generated from `tools/dependencymap.js`, is consolidated by
  `dependencybatches` into a LOADING TABLE — rows `{file, witness, concurrentWith}` where files in one
  row are mutually independent. `runframeworkboot` walks the rows IN ORDER, awaiting one
  `loadwithwitness` call per row: the call attaches the row's files together (they download
  concurrently) and resolves only when a `setInterval` re-check finds every witness of every file in
  that slot on the global object; a fetch error rejects at once. The awaited row sequence IS the
  dependency order — script ordering attributes are not used: a dynamically appended `<script>` ignores
  `defer` and executes in whichever download order the browser picks, which is what broke the 2026-12-29
  boot (`messagetype is not defined`). Witnesses double as the verification set, so a file whose
  top-level execution threw never clears its slot. `pipelinesmanifest`, the hand-kept witness roster and
  the old attach family (`waitforwitness`, `loadscriptwithwitness`, `loadscriptsbymap`,
  `loadscriptssequentially`, `normalizeentries`) are gone (2026-12-29); what remains is
  `loadwithwitness` (one primitive), `dependencybatches` (the consolidator), `runtableboot` (the row
  walker), plus `loadscripts` / `loadframeworklibs` / `loadfrontendprograms` as sequential wrappers used
  by pipeline `libs`/`programs`. A descriptor may replace the frontend witness keys with a
  `dependencies` map — rows `{src, provides, requires, entry?}`, exactly one `entry` row; the same
  consolidator and the same row walker load them. Result
  `{ok, phase, failures, loaded, manifestdrift, appresult, error}`, phases
  `framework | worldmap | frontmodules | rootprogram | invoke | complete`. `manifestdrift` is always `[]`.
  Boot also creates the shell (§ below).
* **Gates.** `dependencybatches` refuses a plan that cannot be walked (a `provide` that is not an array,
  a `require` name no file provides, a name provided twice outside `FRAMEWORKKNOWNEXCEPTIONS`, an
  `after` edge to an unknown file, or a cycle) — no load is attempted on an invalid map;
  `checkexistence` is the witness test every `loadwithwitness` poll runs; `checkvocabulary` and
  `checkworldmapstate` run at the barrier; `checkrequirements` validates frontend dependency-map rows.
  `checkregistration`, `checkmanifesttypes` and `checkstateregistration` never existed
  (`docs/FILEMAP.md` §3).
* **Mailbox defaults** `20000 / 100 / 25000 / 5000 / 20000`
  (`expectationtimeout, pollinterval, mailboxwaittimeout, scriptwitnesstimeout, storewaittimeout`), layered
  defaults → legacy global → explicit `options.mailboxconfig`, applied once on the first manifest row.
* **Block types.** Fourteen base types in `createblockcompilerconstants` (`js/parser.js`) plus the types
  registered by the `objectblock`/`bothblock`/`optimizerblock`/`blockinterface` calls — **50 interfaces in
  total** through `makecompilerconstants` (including `resize`, `hide`, `show`, `organizationaudit`, and the rule
  installation block `policy`). The roster is `docs/FILEMAP.md` §4. The retired container and
  animation kinds are not among them (`docs/COMPOSITION.md` §1).
* **Rule installation.** Board rules are installed through the `policy` block (`kind: 'layout'` speaks the
  closed layout kinds to LAYOUTACTOR, `kind: 'style'` speaks the styler rule language to STYLERACTOR) —
  never as `domquery` commands and never from an `io` block (user rulings 2026-12-29). Installed policies
  re-apply on every relayout pass, before the optimization ladder; hard rules stay inviolable after it.
* **Domquery commands.** Commands are the 48 keys of `DOMQUERYCOMMANDS`
  (`js/actors/renderactors.js`, including `resize`, `hide`, `show`, `organizationaudit`); the spelling is `asciilayout`.
* **Cues.** A watched variable fires only on literal `true` (`TRIGGERVALUECOMPILER` / the monitor path in
  `js/parser.js`), and the monitor clears both worldmap slots — `WATCH.<pipeline>.<var>` and
  `PIPELINES.<pipeline>.<var>` — and confirms by read-back before firing (`WXSWEEP`,
  `js/actors/renderactors.js`).
* **Triggers carry no values.** Payload keys are uppercase and per-kind (`js/actors/renderactors.js`);
  a stage reads the DOM with a `domquery` block. Focus/blur/keydown are not triggerable.
  A `triggervalue` declares `variable` + `interval` (+ optional `timeout`); `condition` is a compile refusal (F19).
* **The shell.** The framework creates `<div id="shellroot">` after `#approot` at boot (`ENSURESHELL`,
  `js/bootloader.js`); root boards and modals are inserted there, so a plate is a sibling of the application root
  and does not inherit its inline styles. `docs/COMPOSITION.md` §2 is the contract.
* **Geometry.** Production honours dimensions; **insertion decides position** — `x`/`y` place explicitly,
  absence centres (`COMPPLACEONINSERT`, `js/actors/composition.js`; `docs/COMPOSITION.md` §5b).
* **CCC.** `compileblock` (`js/parser.js`) wraps each non-sync compiled function once via
  `wrapcompiledfn`; trigger and object-kind compilers are `.sync`.

## Documentation conformance standard

Every document states purpose and audience, names the source symbols it relies on, gives typed contract tables,
one worked example, a failure catalogue with exact messages and diagnostic kinds, and its invariants. Citations
are `file:symbol`, plus `file:line` only when checked in the same edit cycle (`docs/FILEMAP.md` §5). Appended
correction blocks are not allowed to coexist with the text they correct — contradictions are replaced in place,
which is how this index and `docs/USER-APP-GUIDE.md` were rewritten on 2026-12-25.

Prose gates: unique headings; every cited `js/` path exists; attributed symbols are declared in the named file;
tables match the declaration field-for-field; no stale "changed" ranges; documents stay under 1000 lines.
