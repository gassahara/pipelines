# SYSTEM-MAP — manifest rows and layer map

Source of truth: the manifest rows in `js/bootloader.js` (array of row objects with `src`, `types`,
`provides`, `requires`; gates `checkexistence`, `checkregistration`, `checkmanifesttypes` with
`manifestdrift`, `checkstateregistration`, `checkrequirements`). Do not repeat conflicting prose row
counts: count the manifest rows in `js/bootloader.js` in the same edit cycle and state one canonical
number if a count is needed.

## Pre-boot entry

`bootapplication(config, ondone)` in `js/bootloader.js` is the single pre-boot global not carried by
a manifest row; it must exist before any manifest row loads. Its helpers are nested; all other
framework-exposed globals are promised by manifest rows. `bootpipeline` remains.

## Layer map (docs state)

| document | scope | state |
|---|---|---|
| docs/README.md | index, boundary, current contract, conformance standard | current |
| docs/USER-APP-GUIDE.md | host descriptor, boot contract, failures, stages/triggers, fnencapsulation | current |
| docs/DEV-BOOTSTRAP.md | bootapplication/bootpipeline/mailbox/host/trigger path | current |
| docs/COMPILER-PIPELINE.md | compileblock seam, analyzers, extensions, fnencapsulation | current |
| docs/DEV-COMPILERS.md | six compiler families, raw compiler contract, central CCC | current |
| docs/DEV-LANGUAGE.md | scanner/parser/type rules/fn analyzer/fnencapsulation language | current |
| docs/DESIGN-PHILOSOPHY.md | rationale, invariants, purity, pre-boot exception | current |
| docs/AUTHORING-COOKBOOK.md, DEV-STAGES.md, DEV-DOMAINS.md, DEV-TRANSDUCERS.md, DEV-ACTORS-CORE.md, DEV-ACTORS-RENDER.md, DEV-COMMUNICATION.md, DEV-DECLARATION.md, DEV-KERNEL.md, DECISIONS.md, PIPELINE-AUTHORING.md, PIPELINE-FLOW.md, BLOCK-DISCIPLINE.md, STYLE-WALKER.md, AST-RENDERER.md | remaining indexed docs | owed audit (not claimed compliant) |

## Current C1-C5 anchors by layer

- boot: `js/bootloader.js` manifest/gates + `bootapplication`/`bootpipeline` (lines 616-948 at last
  materialisation; use symbol names, not fixed line ranges).
- pipeline values/compilers: `js/factory/pipelinecompilers.js` (`makeblock`, `makestage`, `pipeline`,
  `appendblock`, `appendstage`, `run`, `compile`), `js/factory/pipelineorchestration.js`
  (`wrapcompiledfn`, `registereventstage`).
- compiler dispatch/CCC: `js/factory/blockcompiler.js` (`compileblock` central wrap/sync/kind),
  `js/factory/evalstack.js` (`applyccc`, `callwithstack`), compilers in `js/factory/blockcompilers*.js`.
- language/types: `js/factory/fnblock.js`, `js/typesystem.js` (whitelist includes fnencapsulation).
- boot consumer hosts: `../../astro/frontend/index.html` (inline bootapplication, apiconfig, no
  window globals), `../../kitchen/frontend/index.html` (inline bootapplication with 40 frontmodules
  incl helper split entry, legacy `window.__API_CONFIG__` retained for APIActor/KISSESSION).

## Extension/host notes

Trigger compilers `.sync=true` are runtime properties not manifest provides/requires; container/
animation `.kind` overrides are runtime. Kitchen `yj-triggerquery.js` split (helpers file lines 1-330,
stage file lines 331-1304) preserves probe `yjxsteprefusal` and `yjbuildtriggerquerystage`; kitchen
focus/blur/keydown legacy EVENT stages remain blockers. No table restates a declaration count without
reading it in the same cycle.
