# SYSTEM-MAP — the real layer map

Source of truth: `tools/dependencymap.js` — the framework dependency map built by full reads of every `js/`
file (per file: `provide` = top-level declarations = witness set, `require` = load-time names read from other
files, `after` = pure ordering constraints, `uses` = load-time vs runtime references). `js/bootloader.js`
embeds the result as `frameworkdependencies`: **thirteen files** (regenerate the embedding and the map
together when files change; the loading table is computed from it at boot, never hand-kept). No entry names
an actor or a message type: those belong to the code and to `REGISTERACTORMESSAGE`. Do not restate a count
here without counting it in the same edit cycle; do not copy a count from another document.

## Pre-boot entry

`bootapplication(config, ondone)` in `js/bootloader.js` (aliased at the file's foot) is the only framework global
that must exist before a map file has loaded: the page calls it, and it walks the loading table
(`runframeworkboot` → `dependencybatches` → `runtableboot` → `loadwithwitness`). Its helpers are closures inside
the same IIFE; `bootpipeline` and the test seam `runpipelineboot(loadprogram, report, manifest)` stay separate so
a page (or harness) can boot with an injected loader instead of the browser primitive. A frontend descriptor
either names witnesses (legacy keys) or declares a `dependencies` map with a single `entry` row — no witnesses
required on the map path.

## Boot gates

The slot gate plus three checks, produced by `aggregate()` in `runframeworkboot` (`js/bootloader.js`):

| gate | what it proves |
|---|---|
| `dependencybatches` | the plan is sound before any attach: every `after` edge names a file in the map, every `require` name has an owner, no name is provided twice outside `FRAMEWORKKNOWNEXCEPTIONS`, no cycle |
| `checkexistence` | the witness test every `loadwithwitness` poll runs: a slot resolves only once all its files' `provide` names exist on the global object |
| `checkvocabulary` | every actor message type registered is strongly typed with an iface and handler |
| `checkworldmapstate` | the worldmap slice exists |
| `checkrequirements` | every frontend dependency-map `requires` name is provided by an earlier row and is not a host global |

`manifestdrift` is `[]` in every result today. Earlier revisions of this file and of `docs/USER-APP-GUIDE.md`
listed three additional gates (`checkregistration`, `checkmanifesttypes`, `checkstateregistration`) that were
never implemented — see `docs/FILEMAP.md` §3.

## Layers

| layer | files | owns |
|---|---|---|
| kernel | `js/core.js` | message types (`messagetype` `:250`), CCC/eval stack (`applyccc` `:637`, `callwithstack` `:666`), colour core (`colorcontrast` `:1499`, `hextorgb` `:1389`), writer transformers (`:2424`+), `READWORLDMAP` (`:828`), `createapiconstants` (`:1860`), styler constants incl. `safeprops` (`:1661`) |
| language + compiler | `js/parser.js` | scanner, `makeblock`, `makestage`, `pipeline`, `appendstage`, `appendblock`, `run`, `compile`, `compileblock`, every block compiler, the type grammar (`MATCHESTYPES`, `mapoutputs`), the composition element/block interfaces registered through `objectblock`, optimizers (`optimizertype`), triggers, mailbox config, contracts |
| declared vocabularies | `js/factory/design.js`, `js/factory/ascii.js` | board arrangement + the motion grammar; the ASCII grid/relation language |
| actors | `js/actors/*` | composition (`composition.js`: element objects, insertion, board, modal), mailactor (`DBACTOR`, routing, validation), layoutrules (layout rule table, hard floor, negotiation signals), runtimeactors (worldmap, execution, debug, api), renderactors (`DOMQUERYCOMMANDS`, queues, triggers, `EVENTACTOR`, `SU*` helpers), renderactorhandlers (draw write point, writer hygiene, `boardof`, graphic runs, getters/setters, style optimizer registration), layoutengine (layout passes, `boardlayout`, `LAYOUTACTOR` checks/corrects), renderactor (relayout negotiation, `FITMONITOR`/`FITAUTOFIT`/`FITREFIT`), drawing (`CARDACTOR`, `DRAWOBJECTS`, hypervisor behaviour) |
| consumer surface | the application | host page, descriptor, root program, front modules — see `docs/USER-APP-GUIDE.md` and `docs/example/` |

`docs/` sits above all of it: `README.md` is the index, `FILEMAP.md` maps symbols, `OBJECTS.md` covers surfaces.

## Extension points

Block types are added by declaring an interface — `blockinterface(TYPE, SPEC)` (`js/parser.js:1587`) through the
wrappers `objectblock` (`:1609`), `bothblock` (`:1613`), `optimizerblock` (`:8298`) — and the registered
interfaces are merged into the constants table at `makecompilerconstants` (`:3977-3996`) under the key
`interfaces`. Actor messages are added by `messagetype` + `REGISTERMESSAGETYPE` (`js/core.js:250`, `:356`) and
bound with `REGISTERACTORMESSAGE` (`js/actors/mailactor.js:452`).

Trigger `.sync = true` and animation `innerfn.kind` are **runtime properties on compiled values**, not manifest
fields; nothing in the boot gates inspects them.

## Known gaps (recorded, not worked around)

* `focus`, `blur`, `keydown` are not triggerable (`docs/USER-APP-GUIDE.md` §6).
* `api`/`fetch` resolve their base only from `window.__API_CONFIG__` (`js/actors/runtimeactors.js:312-330`); a
  descriptor-only host has no path for them (`docs/DEV-BOOTSTRAP.md` §4).
* ~~`modalform`'s host record carries no `PARENT`~~ — retired 2026-12-25 with the kind; the shell relation is
  now structural (`ENSURESHELL`, `docs/OBJECTS.md` §3).
* `docs/DEV-DOMAINS.md`, `DEV-KERNEL.md`, `DEV-DECLARATION.md`, `DEV-ACTORS-*.md`, `DECISIONS.md` and
  `AUTHORING-COOKBOOK.md` are audited against the consolidated `js/` layout (`docs/FILEMAP.md`).
* `js/blocks/`, `js/constants/`, `js/nodes/`, `js/renderers/`, `js/fundamental/`, `js/functorial/` and
  `js/factory/definitions/` are empty in this checkout, and `js/support.js` is loaded by nothing.
