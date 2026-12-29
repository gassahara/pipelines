# FILEMAP — the real tree, and how to check anything a document claims

**The code is the truth.** No document in `docs/` is an authority over `js/`. This file used to carry
`file:line` coordinates for thousands of symbols; every such number went stale the moment the code moved, which is
exactly the failure this project keeps hitting. So this document now states only what is stable — **which file owns
what** — and the procedure for verifying a claim. If any document, including this one, disagrees with `js/`, the
document is wrong: fix the document.

## 1 — The real tree (the map is the load order, not an ownership claim)

`js/bootloader.js` declares `frameworkdependencies` — **thirteen files** `{require, provide, after}` generated
from `tools/dependencymap.js` (the dependency map built by full reads of every file) — and nothing else is
loaded. Each file's `provide` is its witness set: `loadwithwitness` resolves a slot only once every name exists
on the global object (`checkexistence`, interval-polled); `after` records the pure ordering edges the name graph
cannot express. `js/bootloader.js` also owns the whole loading mechanism (`loadwithwitness`, `dependencybatches`,
`runtableboot`, plus the sequential wrappers `loadscripts`, `loadframeworklibs`, `loadfrontendprograms`) — the
old attach family (`waitforwitness`, `loadscriptwithwitness`, `loadscriptsbymap`, `loadscriptssequentially`,
`normalizeentries`) was removed on 2026-12-29, loading lives in one file with one primitive. `provide` does not
confer ownership, and it is not complete in either direction (see `docs/DEV-ACTORS-RENDER.md`'s note on the
render rows).

| row | file | what lives there |
|---|---|---|
| 1 | `js/core.js` | message types and the closed envelope parser, the CCC/eval stack, dispatch and the actor registry read path, worldmap reads, api constants, colour/contrast core, theory & LP/LT solvers (`theoryfn*`, `lp*`, `lt*`), WCAG facts, legibility profile & rows, writer transformer machinery (`wtparsehtml`, `wtserializenode`, `applywritertransformers`), dom refs (`createdomref`, `getrawelement`), `escapehtml` as a framework-internal string function, the `registerframeworkblock` registry (empty since the canonical removal, §3), schema `validate` |
| 2 | `js/parser.js` | the scanner and JS-subset parser, `makeblock`/`makestage`/`pipeline`/`append*`/`run`/`compile`, `compileblock`, **every block compiler**, the type grammar (`blockparams`, `MATCHESTYPES`), the purity analyzer and its builtin whitelist, mailbox config, contracts, theories, triggers, the layout/ascii/legibility/animation block languages (script attachment moved to `js/bootloader.js`) |
| 3 | `js/actors/mailactor.js` | `DBACTOR` persistence (`CONSOLIDATEGRAPH`, `RESTOREGRAPH`, `PAIRSTORE`), the mailbox, payload validation (`MAILACTORVALIDATE`, `MAILPARSE`), `REGISTERACTORMESSAGE`, `SENDINSTRUCTION`, `ACTORTYPEBOUND` |
| 4 | `js/actors/layoutrules.js` | layout rules table (`LAYOUTBASETABLE`, `LAYOUTHARDRULES`, `LAYOUTRULESKINDS`), per-target rule merging (`LAYOUTRULESfor`, `LAYOUTPLACEMENTFOR`), negotiation signals (`LAYOUTSIGNALCLAIM`, `LAYOUTSIGNALPOST`, `LAYOUTSIGNALRESOLVE`), and `LAYOUTACTOR` rule/signal handlers (`LAYOUTSIGNAL`, `LAYOUTSIGNALS`, `LAYOUTFORGET`, `LAYOUTSETRULES`, `LAYOUTDROPRULES`, `LAYOUTRULESQUERY`) |
| 5 | `js/actors/runtimeactors.js` | `WORLDMAPACTOR`, `EXECUTIONACTOR`, `DEBUGACTOR`, `APIACTOR` |
| 6 | `js/actors/renderactors.js` | `DOMQUERYCOMMANDS` (48 commands), the render queue, trigger firing and watches (`EVENTACTOR`), the `SU*` style/legibility helpers, the style-policy rule table (`STYLERULESVALIDATE`, `STYLERULESTATE`, `STYLESETRULES`/`STYLEDROPRULES`/`STYLERULESQUERY` on STYLERACTOR, `STYLERULESREAPPLY`) |
| 7 | `js/actors/renderactorhandlers.js` | the `DRAW` write point, getter/setter/style/attr handlers, the optimizer command handler, `BOARDOF`, `WRITERDETACH`, **graphic runs** (composed motion), and the writer write seam: `WRITEHYGIENE`, `WRITEPROOF`, `WRITERENDERSOURCE` |
| 8 | `js/actors/layoutengine.js` | layout passes and rules, `boardlayout` (place and arrange modes), `LAYOUTRECTIFY`, `LEGIBILITYAUDIT`, style/layout rewrites |
| 9 | `js/actors/renderactor.js` | the render actor host, relayout negotiation (`RELAYOUTAPPLY`, `RELAYOUTRUN`, `RELAYOUTLADDER`), `FITMONITOR` / `FITLIST` / `FITAUTOFIT` / `FITREFIT`, and the relayout after-hook/watch |
| 10 | `js/factory/design.js` | board arrangement heuristics (`BOARDDECIDE`, `BOARDCLASSIFY`, `BOARDRANKS`), the motion grammar (`MOTIONKINDS`, `MOTIONDESUGAR`, `ANIMATIONCOMPILEMOTION`) |
| 11 | `js/factory/ascii.js` | the ASCII grid/relation/wire language (`asciiwire*`, `asciigather`, `wire`) and its store, pure, no load-time dependencies |
| 12 | `js/actors/drawing.js` | `CARDACTOR` (`CARDBUILD`, `CARDASK`, `CARDLIST`, `CARDRELEASE`, `CARDDIMENSION`), `DRAWOBJECTS`, and `HYPERVISORACTOR` |
| 13 | `js/actors/composition.js` | the composition kinds — `maketext`, `maketitle`, `makebutton`, `makelabel`, `makeinput`, `makeselect`, `makecard`, `makeanimation`, `board`, `modal`, `insertelement` — all type checking for them, and their render-actor handlers. Contract and verification: **`docs/COMPOSITION.md`** |

`js/support.js` exists on disk and is **not** a manifest row: `core.js` absorbed it. Do not cite it, do not load it;
it carries a `copykeys` that returns nothing, so loading it in a harness corrupts anything that relies on key
copying. `js/blocks/`, `js/constants/`, `js/nodes/`, `js/renderers/`, `js/fundamental/`, `js/functorial/` and
`js/factory/definitions/` are empty directories — a planned split described in `docs/FRAMEWORK-PASS.md`, not a
present layout.

## 2 — Historical path → the file that holds those symbols now

Older documents (`DEV-*`, `AUTHORING-COOKBOOK.md`) name files that this checkout does not have. The names are
useful as *subjects*; the paths are not. The code was consolidated in `92543df` and the merge was recorded in
`docs/FRAMEWORK-PASS.md`.

| cited path | real home |
|---|---|
| `js/factory/blockcompiler.js`, `js/factory/blockcompilers.js`, `js/factory/blockcompilersblocks.js`, `js/factory/blockcompilerstheory.js`, `js/factory/fnblock.js`, `js/factory/pipelinecompilers.js`, `js/factory/pipelineorchestration.js`, `js/factory/pipelinediagnostics.js`, `js/factory/contract.js`, `js/factory/theory.js`, `js/factory/mailboxconfig.js`, `js/typesystem.js`, `js/evalstack.js` (partly) | `js/parser.js` |
| `js/utils.js`, `js/messagetypes.js`, `js/factory/writertransformers.js`, `js/factory/colorutils.js`, `js/factory/stylizerutilities.js`, `js/factory/tokenscanner.js` | `js/core.js` |
| `js/messageregistry.js`, `js/actors/actorcore.js` | `js/actors/mailactor.js` and `js/core.js` |
| `js/actors/renderactorprimitives.js`, `js/factory/domqueryconstants.js`, `js/actors/renderactorevents.js` | `js/actors/renderactors.js` |
| `js/actors/renderactorhandler*.js`, `js/actors/renderactorlegibility.js`, `js/actors/renderactorrelayout.js`, `js/actors/renderactorstyle.js`, `js/actors/renderactorcorrections.js`, `js/actors/renderactorhandler*.js` (animation surfaces) | `js/actors/renderactorhandlers.js` (relayout also in `js/actors/renderactor.js`, legibility in `js/actors/layoutengine.js`) |
| `js/actors/executionactor.js`, `js/actors/apiactor.js`, `js/actors/debugactor.js`, `js/actors/worldmapactor.js` | `js/actors/runtimeactors.js` |
| `js/actors/hypervisoractor.js` | `js/actors/drawing.js` |
| `js/factory/design.js`, `js/factory/reflectiveobject.js`, `js/factory/motionvocabulary.js`, `js/factory/motionlanguage.js` | `js/factory/design.js` |
| `js/factory/layoutdirectives.js`, `js/factory/legibilityprofile.js` | `js/actors/layoutengine.js` |
| `js/nodes/txnode.js`, `js/nodes/txtransformset.js` | **nothing**: the `tx`/`canonical` converter subsystem was removed on 2026-12-25 (§3) |

## 3 — What is gone, and what never existed

* **Removed 2026-12-25 — `tx` and `canonical`.** The canonical-tree vocabulary (`TXBLOCKS`, `txregister`, the
  `tx.*` framework blocks, `txconvert`, `txclassifyvalue`, `iscanonicalmember`, `tx-tree@1`), the `canonical`
  block type and its compiler, the `CANONICAL` message type and `RENDERHANDLER_CANONICAL` with its `yjcanonical*`
  converters, and `docs/DEV-TRANSDUCERS.md` are deleted. Markdown-to-value conversion is not a framework concern,
  and it was being confused with the writer path. Writers produce markup; the render actor normalises it
  (`docs/BLOCK-CONTRACTS.md` §WRITER MODES). The family's leftover plumbing went the same day: the `yj*`
  canonical-node readers, the `yjrule*` table validators and the `rule.validate` registration are out of
  `js/core.js`; the framework-block registry mechanism remains with an empty registry.
* **Removed at the same time — `escapehtml` as a *blessed name*.** The function still exists in `js/core.js` and is
  used internally by the debug overlay (`markdowntohtml` went with the `tx` family, and the writer proof builds a
  node and sets `textContent` rather than escaping), but it is not a registered framework block
  and consumer bodies must not name it: markup hygiene is enforced by the render actor at its write seam.
* **Removed 2026-12-25 — the container and animation surface.** The block kinds `board`, `card`, `modalpanel`,
  `modalform`, `cardanimation`, `modalanimation`, `animationupdate`; their messages `BOARDBUILD`, `CARDBUILD`,
  `MODALBOARD`, `MODALFORM`, `BOARDEDIT`, `BOARDMEASURE`, `MODALANIMATE`, `CARDANIMATE`; the object binders
  (`OBJCOMPILER`, `OBJBIND`, `OBJPAYLOAD`, `OBJSEND`, `OBJSENDER`, `OBJNAME`, `OBJOUT`, `OBJLIVE`, `OBJHANDLE`,
  `OBJSEED`, `OBJLAYOUTOF`) and the four container compilers in `js/parser.js`; the animation compiler family;
  the surface records (`BOARDSURFACES`, `BOARDROOTS`, `BOARDPLACEMENTS`, `MODALRECORDS`, `MODALLAYERRECORDS`)
  and the animation-surface builder with its `<id>-host/-board/-card/-status/-backdrop` ids in
  `js/actors/renderactorhandlers.js`; and the `REFLECTIVE*` family in `js/factory/design.js`. Boards, plates and
  graphics are objects now: `docs/COMPOSITION.md`, `docs/ANIMATION-BLOCKS.md`. **Kept:** the board *arrangement*
  engine (`BOARDDECIDE` and friends) reached by the `boardlayout` command's `arrange` mode through the
  `boardorganizer` optimizer, and the motion grammar — layout services, not surfaces.
* **Never existed at those paths**: `js/frameworkblocks.js`, `js/context.js`, `js/actors/actorcore.js` (the plumbing
  is in `js/core.js`), `js/nodes/*`.
* **Symbols documents invented**: `checkregistration`, `checkmanifesttypes`, `checkstateregistration` — boot runs
  four gates (`checkexistence`, `checkvocabulary`, `checkworldmapstate`, `checkrequirements`, in `aggregate()`);
  `BLOCKVOCABULARY`/`blockvocabulary()`/`blockvocabularynames()` — the vocabulary a block type accepts is its
  `blockparams` order and types in `js/parser.js`; `validateblocktype` — the check is `validateblockparams`;
  `VALIDATEDOMQUERYCOMMAND` — the command test is inline in the domquery compiler; `appinitmailboxconfig` — the
  entry points are `bootloadermailboxconfig` and the `mailboxconfig` descriptor key;
  `registerblockcompilerextension` — extension is `blockinterface` and its wrappers; `PARSELEGIBILITYPROFILE`,
  `LEGIBILITYROWTYPE`, `PARSEMOTIONVALUE`, `MOTIONTYPES`, `consolidateclosures`, `TRIGGERS` as a global table,
  `parsedirectives`, `validateexplicitblockcontract` — no such symbols.
* **Analysis documents that are not in this checkout**: `ANALYSIS.md`, `ANALYSIS_documentation-system-r2.md`,
  `ANALYSIS_stage-triggers`. Anything resting on their row counts or "frozen cycles" is unverified.

## 4 — The block-type roster, as registered

Two sources, merged at compile time by `makecompilerconstants` (`js/parser.js`):

1. **Base types** — `createblockcompilerconstants()` in `js/parser.js`: `fn`, `api`, `fetch`, `writer`, `io`,
   `domquery`, `crypto`, `wait`, `executionquery`, `loader`, `captureerror`, `theory`, `assertion`,
   `fnencapsulation` — **fourteen**. Their compilers come from `createblockcompilers` in the same file.
2. **Registered types** — every `blockinterface`/`objectblock`/`bothblock`/`optimizerblock` call adds one: the six
   triggers (`triggerelement`, `triggerwindow`, `triggerlocation`, `triggerviewport`, `triggertime`,
   `triggervalue`), `legibilityaudit`, `layoutrectify`, `asciilayout`, `asciigather`, `wire`, `relayout`,
   `styler`, `layout`, `styleoptimize`, `layoutoptimize`, `optimizecontrast`, `optimizeharmony`,
   `optimizetextvisibility`, `writerapply`, and the eleven composition kinds in
   `js/actors/composition.js`: `board`, `modal`, `makecard`, `maketext`, `maketitle`, `makebutton`, `makelabel`,
   `makeinput`, `makeselect`, `makeanimation`, `insertelement` (`docs/COMPOSITION.md`), layout commands `resize`, `hide`, `show`, `organizationaudit`, and the rule-installation block `policy` — **50 interfaces in total**.
   The four legacy containers and three legacy animation kinds were retired 2026-12-25; nothing registers them and
   they refuse as `unknown block type`.

`docs/BLOCK-DISCIPLINE.md` and `docs/PIPELINE-AUTHORING.md` list a shorter set; both are describing intent, not the
registry. A block type is **never** a `domquery` command key (`docs/DOMQUERY-COMMANDS.md`), and the layout block is
`asciilayout` — with the *i*: `ascilayout` is refused as an unknown type.

## 5 — The actors

Actors are names passed to `SENDINSTRUCTION`/`REGISTERACTORMESSAGE`, not files. Counting the registrations across
`js/` gives eleven actors registered via `REGISTERACTORMESSAGE`: `RENDERACTOR` (draw, getters, setters, graphic
runs, composition build/insert/board/modal, `BOARDOF`, `WRITERDETACH`), `HYPERVISORACTOR`, `STYLERACTOR`,
`EXECUTIONACTOR`, `LAYOUTACTOR`, `CARDACTOR`, `DEBUGACTOR`, `WORLDMAPACTOR`, `EVENTACTOR`, `BROADCAST`, `APIACTOR`.
`DBACTOR` is the persistence face of the mailbox, reached by `sendandawait('DBACTOR', …)` in
`js/actors/mailactor.js` — not a separate file. Per-actor handler homes are in §1 above.

## 6 — How to check a claim before repeating it

Open the file and read it. Concretely, in this repository:

```sh
grep -rn "function NAME" js/ | grep -v '^js/support.js'   # where it is defined
grep -rn "NAME" js/ --include='*.js'                      # where it is used (manifest rows only advertise)
node -e "…load the rows in manifest order, then typeof NAME…"  # that it exists at runtime
```

`js/bootloader.js` mentions almost every symbol because each row lists `requires`/`provides`: a hit there proves a
name is **advertised**, not where it is defined — exclude it when looking for a definition. Then run the boot gates
(`checkexistence`, `checkvocabulary`, `checkworldmapstate`, `checkrequirements`) against a real page: a number, a
name or a contract that the loader rejects is not a fact worth documenting.

If you are about to write a `file:line` into a document — don't. Write the file, the symbol and the behaviour.
