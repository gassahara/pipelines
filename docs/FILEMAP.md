# FILEMAP — where the documented symbols actually live

Added 2026-12-25 because most of `docs/` cites a source layout this checkout does not have. Every older
revision of these documents names files such as `js/factory/blockcompilersblocks.js`, `js/typesystem.js`,
`js/evalstack.js` or `js/actors/renderactorprimitives.js`. **Those files do not exist here.** The code was
consolidated: `js/factory/` now holds two real files plus an empty `definitions/`, and the compiler, the
type grammar and the orchestrator are all inside `js/parser.js`.

Read this file before trusting any `file:line` in `docs/`. Symbol names are stable; paths and line numbers
were not.

## 1 — The real tree (the manifest is the authority)

`js/bootloader.js` declares the load order in `pipelinesmanifest` (`:1`). It has **twelve rows**, and nothing else
is loaded:

| # | row (`js/bootloader.js`) | what it owns |
|---|---|---|
| 1 | `core.js` (`:2`) | message types, CCC/eval stack, colour core, writer transformers, worldmap read, api constants |
| 2 | `parser.js` (`:95`) | scanner, `makeblock`/`makestage`/`pipeline`/`append*`/`run`, `compileblock`, **every block compiler**, the type grammar, mailbox config, contracts, optimizers, triggers |
| 3 | `actors/mailactor.js` (`:585`) | the mailbox, payload validation (`:783`, unknown type `:797`), `REGISTERACTORMESSAGE` (`:452`), `SENDINSTRUCTION` (`:744`) |
| 4 | `actors/runtimeactors.js` (`:617`) | worldmap actor, `STARTWORLDMAPACTOR` (`:155`), runtime/registry actors |
| 5 | `actors/renderactors.js` (`:653`) | `DOMQUERYCOMMANDS` (`:5-47`), the render queue, trigger firing + watches (`:299-710`), `SU*` style/legibility helpers |
| 6 | `actors/renderactorhandlers.js` (`:716`) | the `DRAW` write point (`DRAWENSURE` `:290`, `DRAWWRITE` `:310`, `DRAWWALK` `:369`), getter/setter handlers, optimizer handler registrations (`:715-725`) |
| 7 | `actors/layoutengine.js` (`:779`) | layout passes, `LAYOUTRULEDEFAULTS` (`:199`), legibility audit message (`:595`) |
| 8 | `actors/renderactor.js` (`:855`) | the generic re-fit ladder (`RELAYOUTTRIGGERTYPES` `:4`, `RELAYOUTPASS` `:423`, `RENDERRELAYOUTAFTER` `:543`) |
| 9 | `factory/design.js` (`:899`) | panel arrangement engine (`PANELORDER` `:5`), reflective objects (`REFLECTIVECAPS` `:481`), motion desugaring (`MOTIF`/`MOTIONDESUGAR` `:1171`) |
| 10 | `factory/ascii.js` (`:1007`) | the ASCII grid/relation language (pure: `asciigrid`, `asciiplan`, `asciiplace`, `relrules`) |
| 11 | `actors/drawing.js` (`:1094`) | panel/pane/modal handlers, `DRAWOBJECTS` (`:173`), `PANELPLACEALL`, and the **hypervisor actor** (`REGISTERACTORMESSAGE('HYPERVISORACTOR', …)` from `:1543`) |
| 12 | `actors/composition.js` | the composition kinds: `maketext`, `maketitle`, `makebutton`, `makelabel`, `makeinput`, `makeselect`, `makecard`, `insertelement`, `board`, `modal` — contracts and observed verification in **`docs/COMPOSITION.md`** |

`js/support.js` exists on disk but is **not a manifest row**: `core.js` absorbed it. Do not cite it, do not load
it; it also contains a `copykeys` that returns nothing, so loading it in a Node harness breaks the tx layer.
`js/blocks/`, `js/constants/`, `js/nodes/`, `js/renderers/`, `js/fundamental/`, `js/functorial/` and
`js/factory/definitions/` are empty directories in this checkout — they are the planned split, described in
`docs/FRAMEWORK-PASS.md` §2 S3, not a present layout.

## 2 — Historical path → current home

| path cited in older docs | real home of its symbols |
|---|---|
| `js/factory/blockcompiler.js` | `js/parser.js` — `compileblock` `:4008`, `makecompilerconstants` `:3963`, `blockcompilertools` `:6781` |
| `js/factory/blockcompilersblocks.js` | `js/parser.js` — `createblockcompilers` `:6027`, the domquery compiler `:6308`+, `writer`/`fn`/`io` compilers, `optimizertype` `:8904` |
| `js/factory/blockcompilers.js` | `js/parser.js` — `buildpayload` `:5592`, `buildresponse` `:5603`, `unwrap` `:5630`, `wrapblockresult` `:5642`, `makecaptureerror` `:5659`, `compilehttpblock` `:5787`, `wrapcompiledfn` `:4966` |
| `js/factory/blockcompilers*.js` (triggers, animation, ascii, layout, legibility) | `js/parser.js` — triggers `:7214-7219`, animation `:7863-7869`, `compilelegibilityauditblock` `:8026`, `compilelayoutrectifyblock` `:8138`, `compileasciilayoutblock` `:8503`, `compilerelayoutblock` `:8782` |
| `js/factory/pipelinecompilers.js` | `js/parser.js` — `makestage` `:3415`, `makeblock` `:3557`, `pipeline` `:3597`, `appendstage` `:3656`, `appendblock` `:3714`, `run` `:5492`, `compile` `:5507` |
| `js/factory/pipelineorchestration.js` | `js/parser.js` — `tagfn` `:4981`, `runrecovery` `:5212`, `runstage` `:5313`, `runloop` `:5356`, `orchestratestage` `:5370`, `registereventstage` `:5104` |
| `js/factory/fnblock.js` | `js/parser.js` — `MATCHESTYPES` `:1862`, `DESCRIBEOBSERVED` `:1873`, `mapoutputs` `:1880`, `analyzefnblock` `:2031`, `createblockanalyzers` `:2134`, `compilefnblock` `:2152` |
| `js/factory/pipelinediagnostics.js` | `js/parser.js` — `emitinitializationroster` `:324` |
| `js/factory/blockcompilerstheory.js` | `js/parser.js` — `buildtheoriesdebug` `:6811` (`buildtheoriesdebug_full` `:5986`), `countnodes` `:6972`, `removenodefromast` `:6938` |
| `js/factory/theory.js` | `js/parser.js` — `isvalidtheoryfunction` `:94`, `failtheorycontract` `:131` |
| `js/factory/contract.js` | `js/parser.js` — `makecontract` `:49` |
| `js/factory/mailboxconfig.js` | `js/parser.js` — `mailboxresolve` `:38`, `bootloadermailboxconfig` `:45` |
| `js/typesystem.js` | `js/parser.js` — the type grammar is `blockparams`/`COREBLOCKPARAMS` plus `MATCHESTYPES`; there is no separate validator file |
| `js/evalstack.js` | `js/core.js` — `applyccc` `:640`, `callwithstack` `:669` |
| `js/messagetypes.js` | `js/core.js` — `messagetype` `:253`, `REGISTERMESSAGETYPE` `:359` |
| `js/messageregistry.js` | `js/actors/mailactor.js` — the actor/type registry (`REGISTERACTORMESSAGE` `:452`) |
| `js/utils.js` | `js/core.js` — `createapiconstants` `:1863`, `READWORLDMAP` `:831` |
| `js/actors/renderactorprimitives.js` | `js/actors/renderactors.js` — `domquerycmd` `:1`, `DOMQUERYCOMMANDS` `:5-47`, derived `DOMQUERYMESSAGEFIELDS`/`DOMQUERYBLOCKPROPS` |
| `js/factory/domqueryconstants.js` | same — the getter/setter/message split is a field of each `DOMQUERYCOMMANDS` row |
| `js/actors/renderactorevents.js` | `js/actors/renderactors.js` — `TRIGGERFIRE` `:299`, window/location/viewport listeners `:353-371`, element dispatch `:412-431`, watch firing `:601-710` |
| `js/actors/hypervisoractor.js` | `js/actors/drawing.js` — `HYPERVISORBEHAVIOR*` from `:1440`, registrations from `:1543` |
| `js/factory/panelheuristics.js` | `js/factory/design.js` — `PANELORDER` `:5`, `PANELBASES`, band hysteresis `:83-113`, `PANELDECIDE` |
| `js/factory/reflectiveobject.js` | `js/factory/design.js` — `REFLECTIVECAPS` `:481`, `REFLECTIVEHAS` `:489`, `REFLECTIVESEND` `:547`, converge loop `:639-762` |
| `js/factory/motionvocabulary.js`, `js/factory/motionlanguage.js` | `js/factory/design.js` — `MOTIONDESUGAR` `:1171` and the motion spec builders |
| `js/factory/colorutils.js`, `js/factory/stylizerutilities.js` | `js/core.js` — `colorcontrast` `:1502` and the styler core; reached through `getstylizercore()` (`renderactorhandlers.js:732`) |
| `js/factory/layoutdirectives.js` | `js/actors/layoutengine.js` — `LAYOUTRULEDEFAULTS` `:199` and the rule normalisation the layout blocks read |
| `js/factory/legibilityprofile.js` | `js/actors/renderactors.js` (`SU*` legibility helpers) and `js/actors/layoutengine.js` (`LEGIBILITYAUDITTYPE` `:595`) |
| `js/factory/writertransformers.js` | `js/core.js` — `wtparsehtml` `:2430`, `wtserializenode` `:2506`, `getwritertransformerset` `:2741`, `applywritertransformers` `:2818` |
| `js/factory/tokenscanner.js` | `js/core.js` — `trampoline` `:1`, `iswhitespace` `:16`, `ishexdigit` `:21`, `rangemap` `:25`, `escapehtml` `:56` |
| animation *surfaces* (what older docs call `renderactorhandleranimation.js`) | `js/actors/renderactorhandlers.js` — `MODALANIMATETYPE` `:1299`, `PANEANIMATETYPE` `:1312`, `ANIMATIONSURFACEBUILD` `:1406`, `ANIMATIONFRAME` `:1605`, `ANIMATIONDISPATCH` `:1941` |
| (no older document names it) `js/actors/composition.js` | the composition kinds: `COMPELEMENTCOMPILER` `:351`, `RENDERHANDLER_ELEMENTBUILD` `:552`, `GRAPHICANNOUNCE` `:575`, `RENDERHANDLER_ELEMENTINSERT` `:582`, `COMPILERINSERTELEMENT` `:870` |
| (no older document names it) graphic runs | `js/actors/renderactorhandlers.js` — `GRAPHICDETACHTYPE` `:1327`, `GRAPHICANIMATETYPE` `:1331`, `ANIMATIONMOTIONIDS` `:1375`, `GRAPHICRUNS` `:1692`, `GRAPHICLOOP` `:1797`, `GRAPHICDISPATCH` `:1828`, `RENDERHANDLER_GRAPHICDETACH` `:1900` |
| `js/nodes/txtransformset.js` | `js/parser.js` — the canonical converter vocabulary (`iscanonicalmember` `:2539`, `txconvert` `:3284`) |

## 2b — The ten actors, and the files older documents wrongly name for them

`DEV-ACTORS-CORE.md`, `DEV-ACTORS-RENDER.md` and `DEV-COMMUNICATION.md` speak of `js/actors/actorcore.js`,
`executionactor.js`, `apiactor.js`, `debugactor.js`, `worldmapactor.js`, `hypervisoractor.js`,
`renderactorhandlersetters.js`, `renderactorhandlerqueries.js`, `renderactorhandlerio.js`,
`renderactorhandlerlayout.js`, `renderactorrelayout.js`. **None of these files exists.** Actors are names passed
to `SENDINSTRUCTION` / `REGISTERACTORMESSAGE`, and counting those registrations across `js/` gives exactly ten:

| actor | registrations | where the handlers live |
|---|---|---|
| `RENDERACTOR` | 43 | `js/actors/renderactorhandlers.js` (draw/write point, getters, setters, animation surfaces and graphic runs), `js/actors/renderactor.js` (queue, relayout hooks), `js/actors/drawing.js` (panel, pane, modal), `js/actors/composition.js` (element build, insertion, board and modal build) |
| `HYPERVISORACTOR` | 21 | `js/actors/drawing.js:1543+` (`HYPERVISORBEHAVIOR*` from `:1440`) |
| `STYLERACTOR` | 18 | `js/actors/renderactorhandlers.js:715-725` + the generic `OPTIMIZERCOMMANDHANDLER` (`js/parser.js:8948`) |
| `EXECUTIONACTOR` | 16 | `js/actors/runtimeactors.js` |
| `LAYOUTACTOR` | 11 | `js/actors/layoutengine.js`, `js/actors/renderactor.js:597` (`RELAYOUT`) |
| `DEBUGACTOR` | 7 | `js/actors/runtimeactors.js` |
| `WORLDMAPACTOR` | 6 | `js/actors/runtimeactors.js` (`STARTWORLDMAPACTOR` `:155`) |
| `EVENTACTOR` | 3 | `js/actors/renderactors.js` (trigger registration, watches, `TRIGGERFIRE` `:299`) |
| `BROADCAST` | 2 | `js/actors/mailactor.js:649`, `:659` (publish-only rows, handler `null`) |
| `APIACTOR` | 2 | `js/actors/runtimeactors.js` (`AUTH_URL_ABSENT` etc. at `:312-330`) |

`DBACTOR` is the persistence face of the mailbox (`js/actors/mailactor.js:33`, `:114-181`; reached by
`sendandawait('DBACTOR', …)` for the ASCII store, `js/factory/ascii.js:1030`), not a separate file.
`js/actors/actorcore.js` names nothing at all: that plumbing lives in `js/core.js`.

## 3 — Names that do not exist at all (doc inventions)

Verified absent from every file in `js/` on 2026-12-25. A document that cites one of these is describing an
intended design, not the framework:

* `checkregistration`, `checkmanifesttypes`, `checkstateregistration` — boot runs **four** gates:
  `checkexistence`, `checkvocabulary`, `checkworldmapstate`, `checkrequirements` (`js/bootloader.js`,
  `aggregate()`).
* `BLOCKVOCABULARY`, `blockvocabulary()`, `blockvocabularynames()`, `factory/blockvocabulary.js` — no such
  table exists. The vocabulary a block type accepts is its `blockparams` order/types in `js/parser.js`
  (`objectblock`/`bothblock`/`optimizerblock` calls), and the DOM command vocabulary is `DOMQUERYCOMMANDS`.
* `validateblocktype` — parameter validation is `validateblockparams` (`js/parser.js:1603`) against
  `blockparams('object'|'both', order, types)`.
* `VALIDATEDOMQUERYCOMMAND` — the command check is inline in the domquery compiler (`js/parser.js:6308`+).
* `appinitmailboxconfig` — the mailbox entry points are `bootloadermailboxconfig` (`js/parser.js:45`) and the
  `mailboxconfig` descriptor key (`js/bootloader.js`, `normalizeconfig`).
* `registerblockcompilerextension`, `blockcompilersanimation/ascii/layout/legibility.js` — extension is
  `blockinterface(TYPE, SPEC)` (`js/parser.js:1587`) and its wrappers `objectblock` (`:7481` region),
  `bothblock`, `optimizerblock` (`:8298`); the interfaces are merged into the constant table at `:3994`.
* `PARSELEGIBILITYPROFILE`, `LEGIBILITYROWTYPE`, `PARSEMOTIONVALUE`, `MOTIONTYPES`, `consolidateclosures`,
  `TRIGGERS` (as a global table), `parsedirectives`, `validateexplicitblockcontract` — no such symbols.
* Files named by documents that this checkout does not have and never had at this path:
  `js/frameworkblocks.js` (the `yj*` signature helpers are `js/core.js:2114-2138`), `js/context.js`,
  `js/nodes/txnode.js`, `js/nodes/txtransformset.js` (`js/nodes/` is empty; the canonical converter vocabulary is
  in `js/parser.js`, `iscanonicalmember` `:2539`, `txconvert` `:3284`), `js/actors/actorcore.js`.
* `ANALYSIS.md`, `ANALYSIS_documentation-system-r2.md`, `ANALYSIS_stage-triggers` (cited by `DEV-STAGES.md`,
  `DEV-ACTORS-CORE.md`, `DEV-DECLARATION.md`) — analysis documents that were committed and later removed; they are
  **not in this checkout**. Their row counts, "frozen cycles" and decision numbers cannot be checked, so treat any
  claim resting on them as unverified. The counts that can be checked today: 11 manifest rows, 15 base block
  types, 41 domquery commands, 10 actors (§2b).

## 4 — The block-type roster, as registered

Two sources, merged at compile time (`makecompilerconstants`, `js/parser.js:3963-3982`):

1. **Base types** — `createblockcompilerconstants()` (`js/parser.js:6767`): `fn`, `api`, `fetch`, `writer`,
   `io`, `domquery`, `crypto`, `canonical`, `wait`, `executionquery`, `loader`, `captureerror`, `theory`,
   `assertion`, `fnencapsulation`. Their compilers come from `createblockcompilers` (`:6029`).
2. **Registered types** — each `blockinterface`/`objectblock`/`bothblock` call adds one:
   triggers `:7214-7219` (`triggerelement`, `triggerwindow`, `triggerlocation`, `triggerviewport`,
   `triggertime`, `triggervalue`), containers `:7494-7497` (`panel`, `pane`, `modalpanel`, `modalform`),
   animation `:7867-7869`, `legibilityaudit` `:8016`, `layoutrectify` `:8136`, `asciilayout` `:8556`,
   `relayout` `:8802`, `styler` `:8386`, `layout` `:8387`, `styleoptimize`/`layoutoptimize` `:8388-8389`,
   `writerapply` `:8393`.

`docs/BLOCK-DISCIPLINE.md` and `docs/PIPELINE-AUTHORING.md` describe a shorter list; the two lists above are
what the compiler admits. A block type is **never** a `domquery` command key (`docs/DOMQUERY-COMMANDS.md`), and
`asciilayout` is spelled with the *i* — `ascilayout` is refused as an unknown block type.

## 5 — How to check a citation before repeating it

```sh
grep -rn "function NAME" js/ | grep -v "^js/support.js"      # definition
grep -rn "NAME" js/ --include=*.js | head                     # call sites (manifest rows also list names)
sed -n '1560,1600p' js/bootloader.js                          # boot surface
```

`js/bootloader.js` mentions almost every symbol because each manifest row lists `requires`/`provides`: a hit
there proves the name is advertised, **not** where it is defined. Exclude it when looking for a definition.

When a document contradicts the source, the source wins and the document is corrected in place — do not add a
second document that restates the same contract. `docs/OBJECTS.md` is the example of that: it replaced two
wrong inferences with the read-from-source version.
