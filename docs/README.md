# FRAMEWORK — documentation index

This directory documents the block compiler, the boot layer, the pipeline language and the frontend
applications built on them. It is an index and a contract map, not an implementation guide.

## Documents

| document | audience | subject | state |
|---|---|---|---|
| README.md | everyone | index, boundary, current contract, conformance standard | current |
| USER-APP-GUIDE.md | application author | host page, inline bootapplication descriptor, boot contract, root programs, failure catalogue, stages and triggers, fnencapsulation | current |
| AUTHORING-COOKBOOK.md | application author | worked examples for current blocks and triggers | owed audit |
| SYSTEM-MAP.md | framework developer | manifest rows, publishes/requires, layer map | NOT PRESENT - owed remediation |
| DEV-BOOTSTRAP.md | framework developer | bootapplication, bootpipeline, mailbox layer, front modules, root program invocation, trigger path | current |
| COMPILER-PIPELINE.md | framework developer | compile chain, compileblock seam, analyzers, compiler extensions, fnencapsulation | current |
| DEV-COMPILERS.md | framework developer | six compiler families, raw compiler contract, central CCC, triggers, fnencapsulation integration | owed audit for legacy body; appended contract is authoritative |
| DEV-LANGUAGE.md | framework developer | scanner, parser, type rules, fn analyzer, fnencapsulation language contract | owed audit for legacy body; appended contract is authoritative |
| DEV-DECLARATION.md | framework developer | declaration model | owed audit |
| DEV-KERNEL.md | framework developer | kernel and primitive model | owed audit |
| DEV-TRANSDUCERS.md | framework developer | transducers and data transformations | owed audit |
| DEV-STAGES.md | framework developer | stage/pipeline construction | owed audit |
| DEV-DOMAINS.md | framework developer | domain vocabularies | owed audit |
| DEV-ACTORS-CORE.md | framework developer | core actors | owed audit |
| DEV-ACTORS-RENDER.md | framework developer | render actors | owed audit |
| DEV-COMMUNICATION.md | framework developer | message and response types | owed audit |
| PIPELINE-AUTHORING.md | pipeline author | pipeline authoring basics | NOT PRESENT - owed remediation |
| PIPELINE-FLOW.md | framework developer | execution flow | NOT PRESENT - owed remediation |
| BLOCK-DISCIPLINE.md | pipeline author | block declaration discipline | NOT PRESENT - owed remediation |
| STYLE-WALKER.md | framework developer | style walker | NOT PRESENT - owed remediation |
| AST-RENDERER.md | framework developer | AST rendering | NOT PRESENT - owed remediation |
| DECISIONS.md | framework developer | standing decisions | NOT PRESENT - owed remediation |
| DESIGN-PHILOSOPHY.md | framework developer | rationale, invariants, purity model | current |
| COMPILER-PIPELINE.md (above) | framework developer | compiler extension contract | current |

## Authority and boundary

Source is authoritative for behaviour; documents describe the current contract in source symbols.
Astro host: one inline `bootapplication({...})` descriptor in `astro/frontend/index.html`; no
`appinit.js`, no `window.pipelinesbase`, no `window.__API_CONFIG__` page global. Framework legacy
fallbacks (`window.pipelinesbase`, `createapiconstants()`/`window.__API_CONFIG__`) remain for other
hosts and for the kitchen host where APIActor requires `apiBase`. Kitchen host uses inline
`bootapplication` with its 41 frontmodules and keeps `window.__API_CONFIG__` as the documented legacy
API configuration source.

## Current contract (C1-C5)

- Boot: `bootapplication(config, ondone)` in `js/bootloader.js` is the single pre-boot global; nested
  helpers own validation, bootpipeline call, mailbox defaults/layering (20000/100/25000/5000/20000;
  defaults -> legacy `window.APPINITBOOTLOADERMAILBOXCONFIG` -> explicit `options.mailboxconfig`),
  progress, DOM-ready wait, `STARTWORLDMAPACTOR`, sequential front-module load with testname and
  top-level error capture, root program witnesses, invocation with
  `{autorun, baseenv, frontendbase, strictrefonly, roster}`, loader cleanup and failure surface
  `The <label> did not start: <message>`.
- Result: `{ok, phase, failures, loaded, manifestdrift, appresult, error}`; phases `framework`,
  `worldmap`, `frontmodules`, `rootprogram`, `invoke`, `complete`.
- CCC: `compileblock` wraps every non-sync compiled function exactly once via `wrapcompiledfn`;
  primitive/extension compilers return raw inner functions; trigger compilers set `.sync = true`.
- `fnencapsulation`: one-output block type publishing a frozen capsule `{contract, call}` with lowercase
  contract fields `{name, id, type, inputs, outputs, deps}`; `call` positional in contract inputs order.
- Triggers: `triggerelement` requires `sourceid` and event in `click,input,change,hover,mouseexit`;
  `triggerwindow` supports `resize,orientationchange,popstate,hashchange`; `triggertime` requires
  delay > 0 and optional boolean repeat.
- `SYSTEM-MAP.md` row count: read the manifest in `js/bootloader.js` when editing that table; do not
  repeat conflicting prose counts.

## Documentation conformance standard

Every document must state purpose/audience, source symbols used, typed contract tables, worked
examples, failure catalogue with exact messages/diagnostic kinds, invariants and resolved links.
Line-number citations are used only when verified in the same edit cycle; symbol names are preferred.
No appended correction block may contradict earlier body text; contradictions are replaced in place.
Owed-audit documents are listed above and are not claimed compliant until audited; blocked legacy
behaviours (kitchen `window.__API_CONFIG__`, focus/blur/keydown legacy EVENT stages, fnencapsulation
non-use in multi-output builders) are recorded, not waived.

Prose gates: heading uniqueness, every `js/` path exists, attributed symbols declared in named files,
tables restating declarations equal the declaration field-for-field, no stale changed line ranges,
no leftover contradictory addendum heading, file <=1000 lines for code.

Five index paths were probed and returned File not found; they are listed as absent, not as current.

Seven probed-absent documentation paths: PIPELINE-AUTHORING.md, PIPELINE-FLOW.md, BLOCK-DISCIPLINE.md, STYLE-WALKER.md, AST-RENDERER.md, DECISIONS.md, SYSTEM-MAP.md.

## CURRENT CONTRACT DOCS INDEX (supersedes earlier NOT PRESENT rows)

The following documents now exist beside this README: docs/BLOCK-DISCIPLINE.md,
docs/ANIMATION-BLOCKS.md, docs/ASCII-LAYOUT.md, docs/STYLE-WALKER.md,
docs/PIPELINE-AUTHORING.md, docs/TRANSFORMATIONS.md. Earlier rows recording them as
NOT PRESENT are superseded by this index. Host shape: the astro page loads bootloader.js
then appinit.js (docs/USER-APP-GUIDE.md "HOST UPDATE — appinit.js").

## BLOCK CONTRACTS REFERENCE

docs/BLOCK-CONTRACTS.md is present and is the reference for block output/returns type specs:
MATCHESTYPES parser grammar (`name` with optional `?`), enforcement matrix, authoring
standard (string | number | object | array, number 0/1 flags, callable marker), 23-type block
contract index, astro pipeline declaration index, message catalogue.

## DOMQUERY COMMAND REFERENCE

docs/DOMQUERY-COMMANDS.md is present: all 40 accepted domquery commands with contracts and
specs, framework-internals vs consumer-accessors separation, refusal catalogue and cookbook
examples.
