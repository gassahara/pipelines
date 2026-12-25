# FILEMAP — the real tree, and how to check anything a document claims

**The code is the truth.** No document in `docs/` is an authority over `js/`. This file used to carry
`file:line` coordinates for thousands of symbols; every such number went stale the moment the code moved, which is
exactly the failure this project keeps hitting. So this document now states only what is stable — **which file owns
what** — and the procedure for verifying a claim. If any document, including this one, disagrees with `js/`, the
document is wrong: fix the document.

## 1 — The real tree (the manifest is the load order, not an ownership claim)

`js/bootloader.js` declares `pipelinesmanifest` with **twelve rows**, and nothing else is loaded. `provides` lists
what `checkexistence` expects to find on the global object after a row loads, and what `checkrequirements` uses to
order-check `requires`; it does not confer ownership, and it is not complete in either direction (see
`docs/DEV-ACTORS-RENDER.md`'s note on the render rows).

| row | file | what lives there |
|---|---|---|
| 1 | `js/core.js` | message types and the closed envelope parser, the CCC/eval stack, dispatch and the actor registry read path, worldmap reads, api constants, colour/contrast core, the writer transformer machinery (`wtparsehtml`, `wtserializenode`, `applywritertransformers`), dom refs (`createdomref`, `getrawelement`), `escapehtml` as a framework-internal string function, the `registerframeworkblock` registry (empty since the canonical removal, §3) |
| 2 | `js/parser.js` | the scanner and JS-subset parser, `makeblock`/`makestage`/`pipeline`/`append*`/`run`/`compile`, `compileblock`, **every block compiler**, the type grammar (`blockparams`, `MATCHESTYPES`), the purity analyzer and its builtin whitelist, mailbox config, contracts, theories, triggers, the layout/ascii/legibility/animation block languages |
| 3 | `js/actors/mailactor.js` | the mailbox, payload validation, `REGISTERACTORMESSAGE`, `SENDINSTRUCTION`, `ACTORTYPEBOUND` |
| 4 | `js/actors/runtimeactors.js` | the worldmap actor, execution actor, debug actor, runtime/registry actors |
| 5 | `js/actors/renderactors.js` | `DOMQUERYCOMMANDS` (42 commands), the render queue, trigger firing and watches, the `SU*` style/legibility helpers |
| 6 | `js/actors/renderactorhandlers.js` | the `DRAW` write point, getter/setter/style/attr handlers, the optimizer command handler, panel/pane/modal surface builders, animation *surfaces*, **graphic runs** (composed motion), and the writer write seam: `WRITEHYGIENE`, `WRITEPROOF`, `WRITERENDERSOURCE` |
| 7 | `js/actors/layoutengine.js` | layout passes and rules, the relayout message and scheduling |
| 8 | `js/actors/renderactor.js` | the render actor host, its façade, and the relayout after-hook/watch |
| 9 | `js/factory/design.js` | panel arrangement heuristics, the motion grammar (`MOTIONKINDS`, `MOTIONDESUGAR`, `ANIMATIONCOMPILEMOTION`) |
| 10 | `js/factory/ascii.js` | the ASCII grid/relation language and its store, pure, no load-time dependencies |
| 11 | `js/actors/drawing.js` | panel/pane/modal builders, `DRAWOBJECTS`, and the hypervisor actor |
| 12 | `js/actors/composition.js` | the composition kinds — `maketext`, `maketitle`, `makebutton`, `makelabel`, `makeinput`, `makeselect`, `makecard`, `makeanimation`, `board`, `modal`, `insertelement` — all type checking for them, and their render-actor handlers. Contract and verification: **`docs/COMPOSITION.md`** |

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
| `js/factory/panelheuristics.js`, `js/factory/reflectiveobject.js`, `js/factory/motionvocabulary.js`, `js/factory/motionlanguage.js` | `js/factory/design.js` |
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
* **Removed 2026-12-25 — the container and animation surface.** The block kinds `panel`, `pane`, `modalpanel`,
  `modalform`, `paneanimation`, `modalanimation`, `animationupdate`; their messages `PANELBUILD`, `PANEBUILD`,
  `MODALPANEL`, `MODALFORM`, `PANELEDIT`, `PANELMEASURE`, `MODALANIMATE`, `PANEANIMATE`; the object binders
  (`OBJCOMPILER`, `OBJBIND`, `OBJPAYLOAD`, `OBJSEND`, `OBJSENDER`, `OBJNAME`, `OBJOUT`, `OBJLIVE`, `OBJHANDLE`,
  `OBJSEED`, `OBJLAYOUTOF`) and the four container compilers in `js/parser.js`; the animation compiler family;
  the surface records (`PANELSURFACES`, `PANELROOTS`, `PANELPLACEMENTS`, `MODALRECORDS`, `MODALLAYERRECORDS`)
  and the animation-surface builder with its `<id>-host/-panel/-pane/-status/-backdrop` ids in
  `js/actors/renderactorhandlers.js`; and the `REFLECTIVE*` family in `js/factory/design.js`. Boards, plates and
  graphics are objects now: `docs/COMPOSITION.md`, `docs/ANIMATION-BLOCKS.md`. **Kept:** the panel *arrangement*
  engine (`PANELDECIDE` and friends) reached by the `panelayout` command's `arrange` mode through the
  `panelorganizer` optimizer, and the motion grammar — layout services, not surfaces.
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
   `triggervalue`), `legibilityaudit`, `layoutrectify`, `asciilayout`, `relayout`, `styler`, `layout`,
   `styleoptimize`, `layoutoptimize`, `writerapply`, and the eleven composition kinds in
   `js/actors/composition.js`: `board`, `modal`, `makecard`, `maketext`, `maketitle`, `makebutton`, `makelabel`,
   `makeinput`, `makeselect`, `makeanimation`, `insertelement` (`docs/COMPOSITION.md`). The four legacy containers
   and three legacy animation kinds were retired 2026-12-25; nothing registers them and they refuse as
   `unknown block type`.

`docs/BLOCK-DISCIPLINE.md` and `docs/PIPELINE-AUTHORING.md` list a shorter set; both are describing intent, not the
registry. A block type is **never** a `domquery` command key (`docs/DOMQUERY-COMMANDS.md`), and the layout block is
`asciilayout` — with the *i*: `ascilayout` is refused as an unknown type.

## 5 — The actors

Actors are names passed to `SENDINSTRUCTION`/`REGISTERACTORMESSAGE`, not files. Counting the registrations across
`js/` gives exactly ten: `RENDERACTOR` (the largest: getters, setters, styles, draw, panels, animation surfaces,
graphic runs, composition build/insert/board/modal), `HYPERVISORACTOR`, `STYLERACTOR`, `EXECUTIONACTOR`,
`LAYOUTACTOR`, `DEBUGACTOR`, `WORLDMAPACTOR`, `EVENTACTOR`, `BROADCAST`, `APIACTOR`. `DBACTOR` is the persistence
face of the mailbox, reached by `sendandawait('DBACTOR', …)` — not a separate file. Per-actor handler homes are in
§1 above.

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
