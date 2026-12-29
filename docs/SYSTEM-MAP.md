# SYSTEM-MAP — the real layer map

Source of truth: the manifest rows in `js/bootloader.js` (`pipelinesmanifest`). Each row carries exactly three
keys — `src`, `requires`, `provides` — and no row names an actor or a message type: those belong to the code and to
`REGISTERACTORMESSAGE`. **Thirteen rows** (including `actors/layoutrules.js` at row 4). Do not restate a count here
without counting it in the same edit cycle; do not copy a count from another document.

## Pre-boot entry

`bootapplication(config, ondone)` in `js/bootloader.js` (`:1554`, aliased at `:1602`) is the only framework global
that must exist before a manifest row has loaded: the page calls it, and it loads the rows. Its helpers are
closures inside the same IIFE; `bootpipeline` (`:1285`) stays separate so a page can boot the framework without
an application. A consumer's own globals are limited to the witnesses it names in the descriptor.

## Boot gates

Four, produced by `aggregate()` (`js/bootloader.js:1241-1257`):

| gate | line | what it proves |
|---|---|---|
| `checkexistence` | `:1165` | every `provides` name of a loaded row is really a global |
| `checkvocabulary` | `:1174` | every actor message type the rows declare is registered |
| `checkworldmapstate` | `:1202` | the worldmap slices the rows need exist |
| `checkrequirements` | `:1216` | every `requires` name was `provides`-declared by an **earlier** row and is not a host global |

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
