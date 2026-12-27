# The render actor

Every DOM effect in the tree passes through one owner, `RENDERACTOR`. In this checkout that owner is **three files**:
`js/actors/renderactor.js` (the host, its façade, the relayout hooks), `js/actors/renderactorhandlers.js` (the draw
write point, writer hygiene and proof, `boardof`, graphic runs, getters, setters, styles, and the writer
write seam), and `js/actors/composition.js` (element build, typed insertion, board and modal as objects).
`js/actors/drawing.js` and `js/actors/layoutengine.js` register render-layer commands as well. Do not trust a count
written here: `grep -rn "REGISTERACTORMESSAGE('RENDERACTOR'" js/` and count the lines.

**Retired 2026-12-25 while this document stood still:** the board/card/modal *surfaces* and the *animation
surfaces* are deleted — `BOARDBUILD`/`CARDBUILD`/`MODALBOARD`/`MODALFORM`/`BOARDEDIT`/`BOARDMEASURE`,
`MODALANIMATE`/`CARDANIMATE` and `ANIMATIONDISPATCH`, the board-measure helpers (`BOARDCARDENTRY`,
`BOARDMEASUREOF`, `BOARDLAYOUTNAMED`, `BOARDDECISIONOF`, `BOARDAPPLYNAMED`) and the `REFLECTIVE*` objects. Where a
section below still narrates one of them, it is a description of removed code. What replaced them is in
`docs/COMPOSITION.md` and `docs/ANIMATION-BLOCKS.md`. What survived is the **arrangement service**: the
`boardlayout` command (`BOARDLAYOUT` → `RENDERHANDLER_BOARDLAYOUT`, `js/actors/layoutengine.js`) — single-element
placement in its explicit modes, and child arrangement (ranking via `BOARDDECIDE`, `js/factory/design.js`) in
`arrange` mode — and it owns no surface.

The sections below are organised by the **member names** older documents used (`renderactorprimitives`,
`renderactorevents`, `renderactorstyle`, and the rest). Those files no longer exist — the code was consolidated, see
`docs/FILEMAP.md` §2 — and the bare `:NN` coordinates inside each section are the *historical* line numbers from that
pre-consolidation layout. They survive because the surrounding prose quotes them. Treat one as a hint at a symbol
name, never as a location: find where a symbol actually is by reading `js/`, e.g. `grep -rn "function NAME" js/`.
The code is the truth; this document is not.

In the order the work happens, the sections are: primitives, DOM events, style, corrections, queries, graphic runs
(composed motion), setters, layout, theme, legibility, io, relayout, the host, board arrangement, drawing. The
retired animation-surface and board-measurement narratives were rewritten around what survives. There is **no
canonical section**:
the `CANONICAL` message, its handler and the whole `tx` converter vocabulary were removed on 2026-12-25
(`docs/FILEMAP.md` §3).


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## Conventions, stated once

The command surface is whatever `REGISTERACTORMESSAGE('RENDERACTOR', …)` calls exist, and the way to know it is to
count them in the code, not to read a number here:

```sh
grep -rn "REGISTERACTORMESSAGE('RENDERACTOR'" js/            # every registration
grep -rn "REGISTERACTORMESSAGE('RENDERACTOR'" js/ | wc -l    # how many
```

What the count is made of, by owner file: the handlers in `js/actors/renderactorhandlers.js` (queries, setters,
styles, draw, board/card/modal surfaces, animation surfaces, graphic runs, io, theme, canonical was one of them and
is gone), the composition kinds in `js/actors/composition.js` (element build, element insert, board build, modal
build), and the board/card/modal/hypervisor registrations in `js/actors/drawing.js`. Two types are borrowed rather
than declared locally: `PINGTYPE` (defined in `js/actors/mailactor.js`) and `RECOVERTYPE` (defined with the debug
actor in `js/actors/runtimeactors.js`), both registered onto `RENDERACTOR` by the io handlers. The host's
`types` array in `js/bootloader.js` lists the types the mailbox may carry; where it duplicates an entry
(`GETLAYOUT` historically appeared twice) the registry simply re-binds the same pair, so a duplicate in the array is
a documentation smell, not a runtime fault.

The `RENDERHANDLER_*` convention. A handler is a global function named `RENDERHANDLER_` plus the type it serves, attached
as the third argument of `REGISTERACTORMESSAGE`:
`REGISTERACTORMESSAGE('RENDERACTOR', GETHTMLTYPE, RENDERHANDLER_GETHTML)`
(`js/actors/renderactorhandlerqueries.js:124-125`). Nothing enforces the name — the registry takes the function, not the
string — so the convention is the only link between a type and its handler. Ten rows define handlers and all ten follow
it; primitives, events, style, corrections and boardmeasure define none.

Handler shape. Every handler takes `(ENV, ARGS)` and returns either a bare value
(`js/actors/renderactorhandlersetters.js:77`, `return true;`) or an envelope whose only key is `RESPONSE`
(`js/actors/renderactorhandlerqueries.js:42`); some return a promise of that envelope
(`js/actors/renderactorhandlerio.js:140`). Errors are returned, not thrown, on every async path:
`{ RESPONSE: { ERROR: ERR.message || String(ERR) } }` (`js/actors/renderactorhandlersetters.js:133`).

`provides` is not a census. It lists the names a row advertises, and it is incomplete in both directions:
`actors/renderactorhandlersetters.js` advertises one name (`:192`) and registers thirteen types
(`js/actors/renderactorhandlersetters.js:200-237`); three rows advertise nothing at all (`js/bootloader.js:158`, `:204`,
`:225`) while still defining types and handlers. The sections below separate the advertised surface from the defined one.

The façade. `SUBMIT`, `EXPECT` and `GETACTIONRESULT` are stated once, here, and never re-documented per member.
`RENDERFACADE` is `makeactorfacade('RENDERACTOR', RENDERACTORHANDLEINSTANCE)` (`js/actors/renderactor.js:179`), the
handle is created lazily (`:174-177`), and the trio delegates to it in three lines (`:181-183`); `STARTRENDERACTOR`
republishes the trio on its return value (`:196-198`).

Citation convention. A bare `:NN` inside a section means the file named in that section's heading, and its manifest row.
Everything else is a full `path:line`.

Terms. *command type* — an entry of the `types` array. *handler* — the `RENDERHANDLER_*` function serving it. *domquery
command* — a lower-case command name in `DOMQUERYCOMMANDREGISTRY`, the compiler-facing spelling of the same operations.
*census* — a measured description of an element and its neighbourhood (`ELEMENTCENSUS`). *rect* — a rectangle record with
`LEFT/TOP/WIDTH/HEIGHT` and optional `Z`. *pass* — one bounded traversal that measures, corrects and reports.
*correction* — a style write performed by a convergence loop until no new violation appears. *legibility finding* — one
profile row that failed for one element, carrying `ROW`, `MEASURED`, `THRESHOLD`, `FIX`. *layering* — z-order as a
declared relation (`behind`, `front-of`), not as a literal `z-index`.

### actors/renderactorprimitives.js

`js/bootloader.js:151-155` · `source: actors/renderactor.js` · provides 2 · no command type, no handler.

**Surface**

`DOMQUERYCOMMANDS` (`:1`, the single command declaration table, 40 frozen records) · `DOMQUERYMESSAGEFIELDS`
(`:50`, derived) · `DOMQUERYBLOCKPROPERTIES` (`:52`, derived) · `DOMQUERYCOMMANDREGISTRY` (`:54`, derived view) ·
`VALIDATEDOMQUERYCOMMAND` (`:71`). Each `DOMQUERYCOMMANDS` record is frozen and carries `CMD`, `KIND`
(`getter`/`setter`/`message`), `MSGTYPE` (the RENDERACTOR message type name), `MEMBERS` (declared receiver message
fields), `BLOCKPROPS` (accepted block property names), `IDEXEMPT` (bool) and `REQUIREDPROPS` (setter-required
property names). `DOMQUERYMESSAGEFIELDS[c] = MEMBERS(c)` and `DOMQUERYBLOCKPROPERTIES[c] = BLOCKPROPS(c)` are built
from the table by `DOMQUERYTABLEFROMCOMMANDS`; the registry view exposes `getters`, `setters`, `messages`,
`idexempt`, `setterreqs`. The removed `canonical` block type was never in this table either (it had its own compiler
and message, both deleted — see `docs/FILEMAP.md` §3). The derived
registry is four lists and two maps: `getters`, `setters`, `messages`, `idexempt` and `setterreqs`. Nine further functions are defined here and advertised nowhere, and they are what the rest of the actor runs on: `ENSURERENDERSLICE` (`:98`, the `render` env slice with `HTML`, `VIEWPORT`, `ACTORREGISTRY`, `GC`, the two trigger flags and `SCRIPTTAGS`), `WITHELEMENT` (`:112`), `WITHELEMENTRETRY` (`:125`), `WAITFORDOMREADY` (`:150`), `REINJECTSCRIPTTAGS` (`:161`), `SUDETECTVIEWPORTWIDTH` (`:176`), `SUDETECTFONTSIZE` (`:190`, falling back to `16`), `SUDETECTVIEWPORTHEIGHT` (`:212`).

**Workings**

`VALIDATEDOMQUERYCOMMAND` builds its accepted set as `messages.concat(getters).concat(setters)` (`:54-56`) and applies four tests in order: the command is a string (`:50-53`), it is in the union (`:57-60`), it carries `command.properties.id` unless id-exempt (`:61-65`), and if it is a setter its declared properties are non-empty strings (`:66-76`). It returns `{ valid, errors }` (`:77`). It registers nothing and answers no message: it is the vocabulary the compiler side validates against, not a participant in the actor's mailbox.

**Contract**

- Precondition of every domquery command: an id, unless the command is `getviewport`, `getscreen` or `matchmedia` (`:36`, `:61-65`). Message `'requires command.properties.id'` (`:63`).
- Precondition of a setter: the properties in `setterreqs` — `value` for the five `set*` commands, `classname` for `toggleclass`, `rules` for `rewritestyleattrs` (`:37-45`). Message `'requires command.properties.' + REQNAME` (`:72`). Unknown command `'unknown COMMAND: ' + CMD` (`:58`); non-string command `'requires command.COMMAND'` (`:51`).
- `WITHELEMENT` postcondition: `FN`'s value, or `null` after rejecting with `'[RENDERACTOR] id must be a non-empty string'` (`:96`) or `'[RENDERACTOR] element not found: ' + ID` (`:101`).
- `WITHELEMENTRETRY` postcondition: resolves `FN(EL)` once the element appears, observing `document.body` with `{ childList: true, subtree: true }` (`:120-128`); rejects after 5000 ms by default (`:108`) with `'[RENDERACTOR] element not found after timeout: ' + ID` (`:118`).

**Arguments**

The recorded choice is that a command is either element-addressable or explicitly exempt, with no third state: `idexempt` is a closed three-name list (`:36`), and a command outside it arriving without an id is refused rather than applied to the document root (`:61-65`). The refused alternative — defaulting an id-less command to `document.body` — is what makes an id-less write dangerous.

### DOMQUERY command declarations

**Contract**

`DOMQUERYCOMMANDS` is closed: a command not in the table is not a domquery command. `DOMQUERYMSGTYPEFOR(CMD,
NAMES)` (`js/factory/blockcompilersblocks.js:14`) returns `NAMES[record.MSGTYPE]` for a declared command and `null`
otherwise; the compiler refuses an undeclared command with `domquery-command-unknown` carrying `{KIND, BLOCKID,
CMD}`. `VALIDATEDOMQUERYCOMMAND(CMD, PROPS)` reads the record: `requires command.COMMAND` for a missing/non-string
command, `unknown COMMAND: <CMD>` for an undeclared one, `requires command.properties.id` unless `IDEXEMPT`, and
`requires command.properties.<REQ>` for each `REQUIREDPROPS` entry on a setter; it returns `{valid, errors}`.

**Corrected member rows.** The rows were corrected against the receiver declarations read at
`js/actors/renderactorhandlertheme.js:1-48`: `optimizecontrast`, `optimizeharmony`, `optimizetextvisibility`,
`optimizebuttonvisibility` → `['ID','THEMESTYLES','OPTIONS']` block props `['id','themestyles','options']`;
`verifycontrast` → `['ID','MINRATIO']` / `['id','minratio']`; `verifytextvisibility` → `['ID']` / `['id']`;
`verifybuttonvisibility` → `['ID']` / `['id']`; `checkfocusvisibility` → `['ID']` / `['id']`; `verifyharmony`
`['ID','OPTIONS']` / `['id','options']`; `palettegenerate` `['ID','RULESET','OVERRIDES']` /
`['id','ruleset','overrides']`. The `property` row (`['ID','NAME','ARGUMENTS']`) remains owed until its declaration
file is read.

**Arguments**

One record per command makes the message type name, accepted block properties and receiver message fields a single
declaration: the validator, the compiler and this documentation read the same row, so a command changes in one
place, not three tables that can drift.

### actors/renderactorevents.js

`js/bootloader.js:156-158` · `source: actors/renderactor.js` · provides nothing (`js/bootloader.js:158`).

**Surface**

None. `provides` is the empty array at `js/bootloader.js:158`: this row advertises no name, defines no command type, registers no handler and answers no message. What it does instead is define four functions in the concatenated script, three of which other members consume.

**Workings**

`LCISINTENTIONALCLIP` (`:1`) is read by the overflow correction (`js/actors/renderactorcorrections.js:157`); `CREATEEVENTPRODUCERCONSUMER` (`:8`), `SCHEDULEGCCYCLE` (`:23`) and `ENSUREEVENTOBSERVER` (`:36`) are read by the io member's `REGISTEREVENTLISTENER` handler (`js/actors/renderactorhandlerio.js:241`, `:261`, `:264`).

`CREATEEVENTPRODUCERCONSUMER` turns a registration into a garbage-collector object: a producer
`{ TYPE: 'domevent', ID: MSG.SOURCEID, EVENT: MSG.EVENT }` (`:10`), a consumer
`{ TYPE: 'eventtrigger', PIPELINEID, STAGEID }` (`:11`), and metadata carrying `STAGEPATH`, `CONTROL`, `CHILDREN`,
`STAGE`, `ENV`, `OPTIONS` (`:12-19`).
`ENSUREEVENTOBSERVER` installs one capture-phase listener per event kind on `document` — `click`, `input`, `change`
(`:93-95`) — behind the `TRIGGEROBSERVERINSTALLED` flag (`:36-39`). On each event it lists the collector's objects and
keeps those whose producer is `'domevent'` or `'dom-event'` and whose `ID` and `EVENT` match the target (`:50-55`); for
each match it increments the sent count and sends `'EVENTTRIGGERED'` to `'HYPERVISORACTOR'` with `PIPELINEID`,
`STAGEID`, `STAGEPATH`, `EVENTPAYLOAD`, `STAGE`, `ENV`, `OPTIONS` (`:67-90`). `SCHEDULEGCCYCLE` sets the flag, clears
it on a zero-delay timeout and calls `COLLECTENDED(GC)` (`:25-33`) — one collection per settled batch, coalesced by the
flag.

**Contract**

- Precondition: `document` exists and a render slice exists (`:37-38`); otherwise the installer returns without setting its flag, so a later call can still install.
- Postcondition of the observer: one `SENDINSTRUCTION('HYPERVISORACTOR', 'EVENTTRIGGERED', …)` per registered consumer (`:86-87`); no match produces nothing (`:57`). Postcondition of `SCHEDULEGCCYCLE`: at most one pending collection (`:25-26`).
- Messages quoted: producer types `'domevent'` and `'dom-event'` (`:52`), consumer type `'eventtrigger'` (`:11`), outgoing type `'EVENTTRIGGERED'` (`:86`), log lines `'INSTALLING GLOBAL DOM EVENT OBSERVER FOR EVENT STAGES'` (`:40`) and `'GLOBAL EVENT OBSERVER INSTALLED FOR CLICK/INPUT/CHANGE'` (`:96`).

**Arguments**

No choice is recorded in this file.

### actors/renderactorstyle.js

`js/bootloader.js:159-161` · `source: actors/renderactor.js` · provides 1 · no command type, no handler.

**Surface**

`sasplitwhitespace` `:348` — one advertised name for forty-odd functions. The rest is the surface every correction,
legibility check and theme handler stands on, and none of it is advertised: the axis engine (`SUGETANCESTORS` `:1`,
`SUGETSIBLINGS` `:9`, `SUGETDEPTH` `:17`, `SUGETALLDESCENDANTS` `:23`, `SUAPPLYSTEP` `:30`, `isaxis` `:69`,
`axisstep` `:73`, `select` `:85`, `makeaxiselement` `:93`, `applytransform` `:103`, `applyaxes` `:163`); the category
matcher (`sukindof` `:176`, `suismatch` `:192`, `sucategoryerror` `:226`, `sustructural` `:233`, `sudescenapply`
`:238`, `axisfromrule` `:285`); the measurement model (`SUBUILDLAYOUTPROPERTYMAP` `:301`, `SUGETPROPSFROMMAP` `:364`,
`SUCOMPUTEINTRINSICSIZE` `:369`, `SUESTIMATERECURSIVEBOUNDS` `:427`); the colour probes
(`SUGETEFFECTIVEBACKGROUND` `:460`, `SUGETRGBHEX` `:472`, `SUHARMONYSCORE` `:479`); the legacy plan walker
(`hasstepfields` `:509`, `buildstep` `:515`, `buildplan` `:532`, `matchentry` `:561`, `applystyle` `:570`, `applyentry`
`:575`, `applyplan` `:592`, `walknode` `:602`, `cleanup` `:609`); and the ten `SU*` operations the layout, theme and
relayout members call by name.

**Workings**

`SUAPPLYSTEP` is the single axis walker: seven axes dispatched on `step.axis` — `self`, `parent`, `ancestor`, `child`, `descendant`, `nextsibling`, `previoussibling` (`:34-42`) — filtered by `tag`, `class`, `id`, `index`, `depth`, `skip` and a `content` predicate with `substring`/`exact` modes (`:44-60`). `applytransform` is a closed vocabulary of nine kinds: `style` (`:108`), `stylefn` (`:109`), `tag` (`:114`), `attrs` (`:124`), `wrap` (`:130`), `unwrap` (`:138`), `text` (`:145`), `children` (`:146`), `replace` (`:155`).

`SUREWRITESTYLEATTRS` (`:617`) is the entry every style-writing member uses, and it partitions its rules into three dialects in one pass: a rule carrying a `category` becomes a category rule, validated by `sucategoryerror` and thrown as `'[RULER] ' + err` (`:622-627`); an axis-shaped rule joins `axislist` (`:629`); a rule `axisfromrule` can lower joins it too (`:631`); everything else falls to `legacy` (`:632`). Three engines then run — `sudescenapply` (`:635`), `applyaxes` (`:636`), and `buildplan` + `walknode` with a per-rule marker and a `finally` cleanup (`:637-648`) — and the applied counts are summed (`:649`).

The ten operations write or report: `SUCONSOLIDATESTYLES` removes a child property equal to the parent's, restricted to a thirteen-name safe list (`:652-653`); `SUOPTIMIZECONTRAST` raises text colour until `contrastratio` clears 4.5 by default (`:671`, `:684-687`); `SUOPTIMIZEHARMONY` rewrites colour below a `SUHARMONYSCORE` of `0.5` (`:706-708`); `SUOPTIMIZETEXTVISIBILITY` raises font size to the theme's and line height to 1.2 (`:717`, `:727-728`); `SUOPTIMIZEBUTTONVISIBILITY` sets `minWidth` to the larger of 44 and intrinsic width + 24, `minHeight` to 44, `cursor` to `pointer` (`:744-748`); `SUVERIFYCONTRAST` (`:754`), `SUVERIFYTEXTVISIBILITY` (`:776`), `SUVERIFYBUTTONVISIBILITY` (`:794`), `SUVERIFYHARMONY` (`:809`) and `SUCHECKFOCUSVISIBILITY` (`:833`) return violation arrays and write nothing.

**Contract**

- Precondition of an axis step: one of the seven axes; anything else throws `'Unknown axis: ' + step.axis` (`:42`).
- Precondition of a category rule: it may not name a class, message `'category names a class'` (`:228`), thrown as `'[RULER] ' + err` (`:625`); second message `'sibling index requires a two-cell row at match time'` (`:229`), because `cat.sibling.index` matches only when `env.siblingcount` is exactly 2 (`:211`).
- Precondition of `SUBUILDLAYOUTPROPERTYMAP`: a stylizer core with `parselength`; without it every length keeps its initial value (`:322-326`).
- Postcondition of `SUCOMPUTEINTRINSICSIZE`: an element with no property-map entry throws `'[computeintrinsicsize] Missing property map entry: ' + NODE.tagName` (`:389`); an image with no width throws `'[computeintrinsicsize] Image without explicit width'` (`:395`). It never infers a picture's size.
- Postcondition of `SUREWRITESTYLEATTRS`: the number of transforms applied (`:649`), never the rules.

**Arguments**

Two choices are recorded as refusals. The axis vocabulary is closed — `default: throw new Error('Unknown axis: ' + step.axis)` (`:42`) — refusing a pass-through for unrecognised axes, which would silently apply nothing. A category may not select by class (`:194`, `:228`): the class selector already exists in the axis dialect (`:45`), so a second mechanism for it is refused. The three dialects themselves are not unified — `SUREWRITESTYLEATTRS` keeps all three alive in one entry point (`:622-648`) — which is a choice to keep three, not a refusal.

### actors/renderactorcorrections.js

`js/bootloader.js:162-171` · `source: actors/renderactor.js` · provides 12 · no command type, no handler.

**Surface**

`LCCORRECTIONMAXITER` `:1` · `LCGETCANDIDATEELEMENTS` `:20` · `LCCHECKSPACINGDOC` `:31` · `LCCORRECTSPACINGDOC` `:74` · `LCCHECKOVERLAPDOC` `:82` · `LCCORRECTOVERLAPDOC` `:96` · `LCCHECKSCROLLABILITYDOC` `:103` · `LCCORRECTSCROLLABILITYDOC` `:110` · `LCCHECKCONTROLLEDOVERLAYDOC` `:117` · `LCCORRECTCONTROLLEDOVERLAYDOC` `:124` · `LCCHECKOVERFLOWDOC` `:131` · `LCCORRECTOVERFLOWDOC` `:152`.

**Workings**

Five check/fix pairs, each fix a thin call into `convergeloop` (`:3`). `convergeloop(ROOT, CHECK, KEYFN, FIXFN, LIMIT)` holds a `WeakSet` of already-fixed keys, drops every violation whose key is registered, and stops when nothing uncorrected remains (`:9-11`); it returns `{ applied, converged }` (`:16`), where `converged` is true only when a round found no new violation and false when the cap was reached (`:8`, `:11`). The loop is a trampoline (`:13`, `:15`), so depth is the iteration count, not the stack. The checks measure differently, and the difference is the design:

| check | measures | fix |
|---|---|---|
| spacing (`:32`) | clearance between adjacent eligible children on the same layer, read from geometry (`LCGAPPIX`), against `mingap`, default 12; siblings on different layers are instructed stacking and skipped | moves the following object (`top`) when it is drawn (absolute/fixed); never writes a margin |
| overlap (`:83-93`) | drawn (absolute/fixed) boxes on the same layer, pairwise, skipping ancestor/descendant pairs | `position = 'relative'` (`:100`) |
| scrollability (`:106`) | `overflow: auto\|scroll` without `touchAction` | `touchAction = 'pan-y'` (`:114`) |
| controlled overlay (`:120`) | positioned elements without `zIndex` | `zIndex = '10'` (`:128`) |
| overflow (`:132-149`) | built property map, intrinsic against available width, skipping anything inside a scroll wrapper | a `div` at `width: '80%'`, `overflow: 'scroll'` around the element (`:158-162`) |

**Contract**

- Precondition of `LCCHECKOVERFLOWDOC`: a stylizer core supplying `buildlayoutpropertymap`, `getpropsfrommap`, `computeintrinsicsize` (`:136-138`); when the map cannot be built it warns and returns no violations rather than throwing (`:140-141`). Messages `'[checkoverflowdoc] Failed to build the property map:'` (`:141`) and `'[checkoverflowdoc] Failed to compute intrinsic size:'` (`:148`).
- Postcondition of every `LCCORRECT*DOC`: `{ applied, converged }` (`:16`); a fix returning `false` is not counted (`:12`). Cap: `LCCORRECTIONMAXITER = 32` (`:1`), used when no `LIMIT` is supplied (`:8`).
- Postcondition of `LCCORRECTOVERFLOWDOC`: an element whose inline `overflow` is `hidden` or `clip` is left unwrapped, the fix returning `false` (`:157`, predicate `:4-5`) — the one place where a check and its fix deliberately disagree.

**Arguments**

The recorded choice is fix-once-per-key: a violation whose key is registered is dropped from the round (`:10`), so a fix that fails to remove its own violation is applied exactly once and then reported as unconverged (`:11`, `:16`). The refused alternative is a naive `while (violations.length)` loop, which on a self-defeating fix does not terminate. The second refusal is at `:157`: an element clipped on purpose is never wrapped, so the overflow check may keep reporting a violation the corrector will never clear — the corrector yields to the author's `overflow: hidden`.

### actors/renderactorhandlerqueries.js

`js/bootloader.js:172-178` · `source: actors/renderactor.js` · provides 8 · eleven command types.

**Surface**

`ELEMENTCENSUSTYPE` `:154` · `RENDERHANDLER_ELEMENTCENSUS` `:239` · `SUCENSUSRECORD` `:165` · `SUCENSUSOFFSETPARENT` `:192` · `SUCENSUSANCESTORS` `:200` · `SUCENSUSSIBLINGS` `:209` · `SUCENSUSCHILDREN` `:219` · `SUCENSUSRESOLVE` `:229`.

**Workings**

Eleven types, eleven handlers, all read-only: `GETHTML` → `RENDERHANDLER_GETHTML` (`:39`), registered `:124` · `GETVALUE` (`:45`), `:127` · `GETSTYLE` (`:54`), `:130` · `GETPOSITION` (`:65`), `:133` · `GETLAYOUT` (`:72`), `:136` · `GETVIEWPORT` (`:83`), `:139` · `GETSCREEN` (`:88`), `:142` · `MATCHMEDIA` (`:93`), `:145` · `GETBODYHTML` (`:97`), `:148` · `GETELEMENTS` (`:101`), `:151` · `ELEMENTCENSUS` (`:239`), `:278`; each handler is `RENDERHANDLER_<type>`.

Payloads: six take `ID: stringtype()` as their only field (`:2`, `:5`, `:8`, `:11`, `:14`, `:23`); three take no fields at all — `GETVIEWPORT`, `GETSCREEN`, `GETBODYHTML` (`:16`, `:17`, `:21`) — matching the `idexempt` list in the primitives member (`js/actors/renderactorprimitives.js:36`); `MATCHMEDIA` takes `QUERY` (`:19`); `GETELEMENTS` takes `ID` plus optional `TAGNAME` and `LIMIT` (`:23-25`); `ELEMENTCENSUS` takes `ID` as optional alongside five other optional fields (`:155-161`).

Replies: `{ TAG, INNERHTML }` (`:42`); `EL.checked === true` for checkbox/radio, else `EL.value` (`:50-51`); the computed style flattened to an object (`:58-62`); a rect with `X, Y, WIDTH, HEIGHT, TOP, RIGHT, BOTTOM, LEFT` (`:69`); eight offset/scroll/client metrics (`:75-80`); `{ VIEWPORTWIDTH, VIEWPORTHEIGHT }` (`:85`); four screen fields (`:90`); `{ MATCHES }` (`:94`); the body's `innerHTML` (`:98`); `{ DESCRIPTORS: [ … ] }` with each entry `{ TAG, ID, CLASS, SELECTED, INLINESTYLE, INDEX }` (`:112`, `:121`); and the census envelope `{ MEASURED, SUBJECTID, CONTENT, CONTEXT, RELATIONS, CHILDREN, VIEWPORT }` (`:266-274`).

The envelope is assembled from five collectors: the subject's record (`:165` — rect plus `Z`, `DISPLAY`, `POSITION` and six box metrics), its offset parent as `{ DEPTH: 0, KIND: 'offset-parent' }` (`:197`), its ancestors to a depth (`:200-207`), its siblings (`:209-217`), its children (`:219-227`) and ids resolved from the request (`:229-237`, `KIND: 'resolved'`). `ANCESTORS` defaults to 3 (`:252`); `SIBLINGS` and `CHILDREN` are opt-in (`:260`, `:263`).

**Contract**

- Precondition: the id names an element. Postcondition on failure: `{ RESPONSE: { ERROR: 'element not found: ' + ID } }`, the shared helper at `js/actors/renderactorhandlerio.js:310`.
- Precondition of `ELEMENTCENSUS`: a `VALUE` object (used as subject without measuring, `MEASURED: false`) or a non-empty `ID` (`:242-251`). Message `'element census requires a VALUE object or an ID'` (`:250`).
- Postcondition of `SUCENSUSRECORD`: `null` when the node lacks `getBoundingClientRect` (`:166`), and every collector then drops that node rather than emitting a partial record (`:205`, `:214`, `:224`, `:234`).
- Postcondition of `GETELEMENTS`: the walk stops at `LIMIT` before visiting the next child (`:105`, `:108`, `:115`), so the reply is bounded by the request, not by the document.
- Quoted literals: `'GETHTML'` (`:1`), `'GETVALUE'` (`:4`), `'GETSTYLE'` (`:7`), `'GETPOSITION'` (`:10`), `'GETLAYOUT'` (`:13`), `'GETVIEWPORT'` (`:16`), `'GETSCREEN'` (`:17`), `'MATCHMEDIA'` (`:18`), `'GETBODYHTML'` (`:21`), `'GETELEMENTS'` (`:22`), `'ELEMENTCENSUS'` (`:154`).

**Arguments**

The recorded choice is restriction by request: `LIMIT` is honoured inside the walk, before the child is visited (`:108`, `:115`), so `GETELEMENTS` cannot return a page by accident; the alternative — walk first, truncate the array afterwards — pays the cost anyway. The second choice is that a census of an object reports `MEASURED: false` (`:267`) with no context, relations or children (`:254-263`), refusing to derive a DOM neighbourhood for a subject that is not in the DOM.

### Graphic runs — the only animation surface (`js/actors/renderactorhandlers.js`)

The retired `MODALANIMATE`/`CARDANIMATE` pair and their builder (`ANIMATIONSURFACEBUILD`, `ANIMATIONDISPATCH`,
`ANIMATIONRESPONSE`, the `ANIMATIONSURFACES` registry, the surface loop `ANIMATIONLOOP`) are **gone**, including
their `STATUS`/`COMPLETION`/`HOST`/`BACKDROP` message fields and surface records. A composed animation owns no
host, board, card, status or text node, so nothing of that shape survives it. What remains is one message type:

`GRAPHICANIMATE` (`GRAPHICANIMATETYPE`) carries `{ACTION, ANIMATIONID, MOTION?, INTERVAL?, TIMEOUT?, DWELL?,
RESTART?}` and is answered by `GRAPHICDISPATCH` over `GRAPHICRUNS`, a map keyed by the object id:

- `GRAPHICRUNBUILD` requires the object to be **in the document** — insertion happens first, which is
  what makes `autostart` mean "insertion runs it" — and numbers the graphic's children with
  `ANIMATIONMOTIONIDS`, the `<id>-motion-N` convention, returned as `MOTIONIDS`.
- `GRAPHICLOOP` ticks on the run's own interval (never below the 16 ms cadence), and ends by itself:
  `complete` when a non-looping timeline reaches its duration, `timeout` when `TIMEOUT` elapses, `detached` when
  `document.getElementById(id)` fails, `ended` when the block's `condition` stops holding. Then `dwell` holds the
  last pose and `GRAPHICRETIRE` marks the run gone.
- `GRAPHICPOSE` writes the pose with the shared engine (`ANIMATIONFRAME`), which still exists as the pose
  calculator for run ticks, and falls back to `GRAPHICNATIVE` for the kinds whose compiled ast carries no states —
  `pulse` writes OPACITY, `colour` writes FILL across `colors`, `frames` reuses `ANIMATIONFRAMESWRITE` over `svgs`.
- `GRAPHICSTART` and `GRAPHICUPDATE` are the in-actor entry points — the first is called by
  `RENDERHANDLER_ELEMENTINSERT` (`js/actors/composition.js`) after appending, the second backs the
  `<name>update` callable. An `UPDATE` carrying `MOTION.svg` is refused: a graphic run does not rewrite its
  graphic, it retargets its timeline.
- `GRAPHICDETACHTYPE` → `RENDERHANDLER_GRAPHICDETACH` ends the run for an id that left the
  document, and `GRAPICHOLD` also ends any *other* run whose motion drives that id — moving a node out
  from under a timeline is ending that timeline. `GRAPHICANNOUNCE` (`js/actors/composition.js`) sends the detach
  when an insertion replaces a node by id; a run whose object is removed some other way still stops on its next
  tick, reporting `detached`, because the loop looks the node up before every pose.

The loop is timeout-driven: `GRAPHICLOOP` advances one frame and reschedules after `MOTIONDEFAULTS.CADENCE`.
Driving motion from `requestAnimationFrame` is refused because a run must keep its cadence independent of the
page's frame budget. The reply a run reports is the phase map the block's `start`/`update` callables resolve into
a carrier (`COMPREPORT`: `{animationid, phase, at, motionids, …}`), not a surface record — there is no `HOSTID`,
`CARDID`, `STATUSID` or `BACKDROPID` anywhere in the tree any more.

**Contract**

- Precondition of `START`: the object id is in the document; a second start of a live run is a restart, not a
  second run.
- Precondition of `UPDATE`: a run exists for `ANIMATIONID`; unknown `ACTION` answers
  `'[ANIMATION] unknown ACTION: ' + String(ARGS.ACTION)`.
- Postcondition: every phase transition is observable from the reply (`run`, `complete`, `timeout`, `detached`,
  `ended`, `retired`) and from `GRAPHICRUNS` itself, which holds only live runs.

### actors/renderactorhandlersetters.js

`js/bootloader.js:190-192` · `source: actors/renderactor.js` · provides 1 · thirteen command types.

**Surface**

`RENDERHANDLER_HTML` `:116`. One advertised name against thirteen handlers and thirteen types defined, so the advertisement is a pointer to the most interesting one rather than a summary.

**Workings**

Thirteen types, thirteen handlers, each handler named `RENDERHANDLER_<type>`: `RENDER` (`:72`), `:200` · `CLEAR` (`:80`), `:203` · `HTML` (`:116`), `:209` · `REMOVE` (`:85`), `:206` · `SETSTYLES` (`:141`), `:212` · `SETATTR` (`:148`), `:215` · `TOGGLECLASS` (`:154`), `:218` · `SETHTML` (`:160`), `:221` · `SETPOSITION` (`:167`), `:224` · `SETSTYLE` (`:174`), `:227` · `SETVALUE` (`:178`), `:230` · `SETLAYOUT` (`:184`), `:233` · `RESTOREBODYHTML` (`:191`), `:236`.

Payloads (`:1-56`): `RENDER` carries `RENDERER` as a `functiontype()`, plus `DATA` and `ENV` (`:2-5`); `HTML` carries `MARKUP`, `APPEND` and optional `TRANSFORMERS`, `SENTINEL` (`:11-15`); `SETSTYLES` carries `STYLES` (`:22`); `SETATTR` carries `NAME`, `VALUE` (`:25-27`); `TOGGLECLASS` carries `CLASSNAME`, optional `FORCE` (`:30-32`); the four value types differ only in the declared type of `VALUE` — string (`:36`), object (`:40`), object (`:44`), any (`:48`), object (`:52`); `RESTOREBODYHTML` carries `HTML` only and has no id field (`:54-56`).

Every mutator answers `{ RESPONSE: true }` (`:144`, `:150`, `:156`, `:163`, `:170`, `:180`, `:187`, `:195`) except `RENDER`, which answers bare `true` (`:77`), and the failure path, which answers `{ RESPONSE: { ERROR: … } }` (`:133`, `:145`, `:151`, `:157`, `:164`, `:171`, `:181`, `:188`, `:197`). The three style setters differ only in their target bag, and that difference is their contract: `SETSTYLES` and `SETPOSITION` write `EL.style` (`:143`, `:169`), while `SETLAYOUT` writes through `applystylemap(EL, MAP, 'self')` (`:186`) — onto the element object itself (`:137`) — which is how a layout directive can set a property that is not a CSS property. `SETSTYLE` is literally `RENDERHANDLER_SETPOSITION` (`:175`).

**Contract**

- Precondition of `HTML`: `WAITFORDOMREADY()` resolved (`:117`), then the element appears within the retry window (`:119`). Postcondition: `insertAdjacentHTML('beforeend', …)` when `APPEND`, else `innerHTML = …` (`:128-129`), with `SENTINEL` prefixed to the transformed markup (`:126-127`) so a later read can find the seam.
- Precondition of `CLEAR` and `REMOVE`: the element exists now — they use `WITHELEMENT`, which does not wait (`:81`, `:86`, `js/actors/renderactorprimitives.js:94`).
- Precondition of `RESTOREBODYHTML`: `document.body` exists (`:194`). It ignores `ID` because its type has no `ID` field (`:54-56`).
- Postcondition of `RENDER`: the caller's renderer ran with `(TARGET, DATA, ENV)` (`:75`); a throw is logged `'[RENDERACTOR] Renderer error:'` and re-thrown (`:75`).
- Quoted literals: `'RENDER'` (`:1`), `'CLEAR'` (`:7`), `'HTML'` (`:10`), `'REMOVE'` (`:17`), `'SETSTYLES'` (`:20`), `'SETATTR'` (`:24`), `'TOGGLECLASS'` (`:29`), `'SETHTML'` (`:34`), `'SETPOSITION'` (`:38`), `'SETSTYLE'` (`:42`), `'SETVALUE'` (`:46`), `'SETLAYOUT'` (`:50`), `'RESTOREBODYHTML'` (`:54`).

**Arguments**

The recorded choice is wait-and-retry for creation, fail-fast for destruction. `HTML`, `SETSTYLES`, `SETATTR`, `TOGGLECLASS`, `SETHTML`, `SETPOSITION`, `SETSTYLE`, `SETVALUE` and `SETLAYOUT` all go through `WITHELEMENTRETRY` (`:119`, `:142`, `:149`, `:155`, `:162`, `:168`, `:179`, `:185`), which observes the body until the element appears; `CLEAR` and `REMOVE` go through `WITHELEMENT` (`:81`, `:86`), which rejects at once. One policy for all ten is refused because a write into a container still being built is normal, while removing something that never existed is a mistake worth reporting immediately.

### actors/renderactorhandlerlayout.js

`js/bootloader.js:193-201` · `source: actors/renderactor.js` · provides 14 · fourteen command types.

**Surface**

`LAYOUTRECTIFYTYPE` `:250` · `RENDERHANDLER_LAYOUTRECTIFY` `:616` · `LAYOUTRULEDEFAULTS` `:259` · `LAYOUTRELATIONS` `:273` · `LAYOUTRECTKEYS` `:275` · `LAYOUTRECORDSOFCENSUS` `:576` · `LAYOUTRESOLVEIDS` `:586` · `LAYOUTRESOLVERULES` `:594` · `layoutrules` `:411` · `layoutrectread` `:335` · `layoutrectwrite` `:363` · `layoutviolationsof` `:481` · `layoutpassonce` `:532` · `layoutrectsame` `:568`.

**Workings**

Fourteen types, fourteen handlers, each named `RENDERHANDLER_<type>`. Ten of them are five check/correct pairs delegating to the corrections member: `CHECKOVERFLOW` (`:83`), `:215` with `CORRECTOVERFLOW` (`:95`), `:217` · `CHECKSPACING` (`:108`), `:219` with `CORRECTSPACING` (`:119`), `:221` · `CHECKOVERLAP` (`:130`), `:223` with `CORRECTOVERLAP` (`:136`), `:225` · `CHECKSCROLLABILITY` (`:143`), `:227` with `CORRECTSCROLLABILITY` (`:149`), `:229` · `CHECKCONTROLLEDOVERLAY` (`:156`), `:231` with `CORRECTCONTROLLEDOVERLAY` (`:162`), `:233`. The remaining four: `REWRITESTYLEATTRS` (`:169`), `:235` · `CONSOLIDATESTYLES` (`:176`), `:237` · `BOARDLAYOUT` (`:184`), `:239` · `LAYOUTRECTIFY` (`:616`), `:654`.

Payloads: the ten check/correct types are identical — `ID` plus optional `OPTIONS` (`:1-40`); `REWRITESTYLEATTRS` takes `RULES` and optional `AXES` (`:41-45`); `CONSOLIDATESTYLES` takes optional `SAFEPROPS` (`:46-49`); `BOARDLAYOUT` takes `ID` and optional `STACK`, `RECT`, `AGAINST`, `RELATION`, `VIEWPORT`, `FORCE` (`js/actors/layoutengine.js`); `LAYOUTRECTIFY` takes four optional fields — `RULES`, `CENSUS`, `VALUE`, `PASS` (`:250-255`).

Replies: checks answer `{ VIOLATIONS }` (`:92`, `:116`, `:133`, `:146`, `:159`); correctors answer `{ APPLIED, CONVERGED }` through `CORRECTIONRESPONSE` (`:242-244`), the shape `convergeloop` returns (`js/actors/renderactorcorrections.js:16`); rewrites answer `{ APPLIED }` (`:173`, `:181`); `BOARDLAYOUT` answers `{ APPLIED, MAXWIDTH, SHAPE, ROLE, HEIGHT }` (`:212`).

`LAYOUTRECTIFY` is a different machine, and it is why this section exists. It reads its subject from `VALUE` or from `CENSUS.CONTENT` (`:617-625`), resolves id strings in the rules against census records (`:586-614`, `:627`), normalises the rules against `LAYOUTRULEDEFAULTS` (`:259-271`, `:411-461`), measures violations (`:481-505`), applies exactly one pass (`:638`) and re-measures (`:641`). The defaults are the vocabulary — `minwidth 0`, `maxwidth Infinity`, unbounded `bounds`, `overlap: 'ban'`, `gap: 0`, `axis: 'x-first'` (`:259-271`); the relations are `left-of`, `right-of`, `above`, `below`, `next-to`, `behind`, `front-of` (`:273`), with `next-to` lowered to `right-of` (`:390`); and a rect may spell a field four ways for left/top and two for width/height/z (`:275-281`).

**Contract**

- Precondition of a check/correct: the id resolves; else `{ APPLIED: false, SKIPPED: 'element not found: ' + ID }` (`js/actors/renderactorhandlerio.js:314`). Message `'stylizercore unavailable'` when the core is missing (`:246-247`, used `:91`, `:103`, `:114`, `:125`); `'viewport-undetectable'` when no width can be read (`:88`, `:100`, `:194`).
- Preconditions of `BOARDLAYOUT`: the element resolves, else `{ APPLIED: false, SKIPPED: 'element not found: <id>' }`;
  the stylizer core answers `computecardmaxwidth`; the viewport is detectable, else `SKIPPED: 'viewport-undetectable'`.
  There is no board-managed refusal any more — `BOARDPLACEMENTS` was deleted with the surfaces, so a `boardlayout`
  simply places the element it is given and records the result in `LAYOUTTABLERECORD`.
- Precondition of `LAYOUTRECTIFY`: a `CENSUS` with `CONTENT` or a `VALUE` object. Message `'layoutrectify requires a CENSUS or a VALUE object'` (`:624`). Postcondition: `APPLIED` is 0 or 1 — one pass, `layoutrectsame` decides (`:639`) — and `CONFORMING` is `REMAINING.length === 0` (`:648`); `PASS` is echoed, not incremented (`:649`).
- Rect refusals, thrown as `'[LAYOUT] ' + code + ': ' + detail` with `err.diagnostic = { KIND: 'layout-' + code, CODE, DETAIL }` (`:283-287`): `RECT_INVALID` (`:305`, `:309`, `:324`, `:337`), `RECT_INCONSISTENT` (`:313`, `:326`), `OBLIGATION_INVALID` (`:384`, `:388`, `:404`), `TARGET_UNRESOLVED` (`:397`, `:589`), `RULES_INVALID` (`:414`, `:424`, `:434`, `:437`, `:442`, `:453`, `:455`, `:456`), `RULES_CONTRADICT` (`:428`, `:431`, `:451`, `:452`).
- Quoted literals: `'CHECKOVERFLOW'` (`:1`), `'CORRECTOVERFLOW'` (`:5`), `'CHECKSPACING'` (`:9`), `'CORRECTSPACING'` (`:13`), `'CHECKOVERLAP'` (`:17`), `'CORRECTOVERLAP'` (`:21`), `'CHECKSCROLLABILITY'` (`:25`), `'CORRECTSCROLLABILITY'` (`:29`), `'CHECKCONTROLLEDOVERLAY'` (`:33`), `'CORRECTCONTROLLEDOVERLAY'` (`:37`), `'REWRITESTYLEATTRS'` (`:41`), `'CONSOLIDATESTYLES'` (`:46`), `'BOARDLAYOUT'` (`:50`), `'LAYOUTRECTIFY'` (`:250`).

**Arguments**

The recorded choice is that a rect may carry several spellings of a field but must not disagree with itself: `layoutpick` collects every present key, requires each to be a number and throws `RECT_INCONSISTENT` when two differ (`:299-317`), and `layoutderivedcheck` extends that to the derived edges, so a `RIGHT` that is not `left + width` is refused (`:319-333`). Taking the first key that exists is refused because a rect with two spellings is a rect whose author was unsure, and choosing one silently hides the disagreement. `layoutpassonce` is the second choice: one pass, one clamp, one obligation sweep (`:532-566`), with the repeated-pass ladder living in the relayout member (`js/actors/renderactorrelayout.js:493-505`) — this file never iterates.

### actors/renderactorhandlertheme.js

`js/bootloader.js:202-204` · `source: actors/renderactor.js` · provides nothing (`js/bootloader.js:204`) · eleven command types.

**Surface**

None. `provides` is the empty array at `js/bootloader.js:204`: the row advertises no name, yet it defines eleven command types and eleven handlers, the largest gap between advertisement and definition in the actor. What it does instead is serve everything through the command surface — nothing here is reachable through a name exported to another file.

**Workings**

Eleven types, eleven handlers, each named `RENDERHANDLER_<type>`: `PALETTEGENERATE` (`:61`), `:149` · `SETACCENT` (`:66`), `:152` · `OPTIMIZECONTRAST` (`:85`), `:155` · `OPTIMIZEHARMONY` (`:92`), `:158` · `OPTIMIZETEXTVISIBILITY` (`:99`), `:161` · `OPTIMIZEBUTTONVISIBILITY` (`:106`), `:164` · `VERIFYCONTRAST` (`:113`), `:167` · `VERIFYTEXTVISIBILITY` (`:121`), `:170` · `VERIFYBUTTONVISIBILITY` (`:128`), `:173` · `VERIFYHARMONY` (`:135`), `:176` · `CHECKFOCUSVISIBILITY` (`:142`), `:179`.

Payloads (`:1-47`): `PALETTEGENERATE` takes `RULESET` as a `functiontype()` and optional `OVERRIDES` (`:2-3`); `SETACCENT` takes `SELECTOR`, `PROP`, `HEX`, optional `REF` (`:6-9`); the four `OPTIMIZE*` take `ID` plus optional `THEMESTYLES`, `OPTIONS` (`:12-29`); `VERIFYCONTRAST` takes `ID` and optional `MINRATIO` (`:32-33`); the remaining three `VERIFY*` and `CHECKFOCUSVISIBILITY` take `ID` only (`:36`, `:39`, `:41-43`, `:46`).

Replies: `OPTIMIZE*` answer `{ APPLIED }` (`:89`, `:96`, `:103`, `:110`); `VERIFY*` and `CHECKFOCUSVISIBILITY` answer `{ VIOLATIONS }` (`:118`, `:125`, `:132`, `:139`, `:146`); `PALETTEGENERATE` answers `{ PALETTE }` (`:63`); `SETACCENT` answers `{ APPLIED, REF, HEX, PROP }` (`:82`).

The work is done by the style member and by nothing in this file: `SUOPTIMIZECONTRAST` (`js/actors/renderactorstyle.js:670`), `SUOPTIMIZEHARMONY` (`:694`), `SUOPTIMIZETEXTVISIBILITY` (`:715`), `SUOPTIMIZEBUTTONVISIBILITY` (`:735`), `SUVERIFYCONTRAST` (`:754`), `SUVERIFYTEXTVISIBILITY` (`:776`), `SUVERIFYBUTTONVISIBILITY` (`:794`), `SUVERIFYHARMONY` (`:809`), `SUCHECKFOCUSVISIBILITY` (`:833`). `SETACCENT` lowers its selector to a style rule and routes it through `SUREWRITESTYLEATTRS` (`:74-81`); it never writes `EL.style` itself.

**Contract**

- Precondition of `PALETTEGENERATE`: `RULESET` is a function. Message `'PALETTEGENERATE requires RULESET as a function'` (`:62`).
- Precondition of `SETACCENT`: a `SELECTOR` object (`'SETACCENT requires SELECTOR object'`, `:68`), a `HEX` string starting with `#` (`'SETACCENT requires HEX as a #RRGGBB string'`, `:70`), a root (`'SETACCENT root not found'`, `:73`) and at least one of `id`, `tag`, `class` on the selector (`'SETACCENT selector must declare id, tag, or class'`, `:78`).
- Precondition of the nine element-addressed handlers: the id resolves. Message `'element not found: ' + ID` (`js/actors/renderactorhandlerio.js:310`, used `:87`, `:94`, `:101`, `:108`, `:115`, `:123`, `:130`, `:137`, `:144`).
- Postcondition: `PROP` defaults to `'color'` (`:71`), the root to `document.getElementById('approot') || document.body` (`:72`), `MINRATIO` to `4.5` (`:117`).
- Quoted literals: `'PALETTEGENERATE'` (`:1`), `'SETACCENT'` (`:5`), `'OPTIMIZECONTRAST'` (`:11`), `'OPTIMIZEHARMONY'` (`:16`), `'OPTIMIZETEXTVISIBILITY'` (`:21`), `'OPTIMIZEBUTTONVISIBILITY'` (`:26`), `'VERIFYCONTRAST'` (`:31`), `'VERIFYTEXTVISIBILITY'` (`:35`), `'VERIFYBUTTONVISIBILITY'` (`:38`), `'VERIFYHARMONY'` (`:41`), `'CHECKFOCUSVISIBILITY'` (`:45`).

**Arguments**

The recorded choice is that a palette is computed by the caller: `PALETTEGENERATE` takes a function and calls it with the overrides (`:63`), refusing a declarative rule-set object the actor would have to interpret (`:62`). The refused alternative would put colour policy inside the render layer, which every other theme command avoids by delegating to `SU*` functions. The second refusal is `SETACCENT`'s: a selector naming none of `id`, `tag`, `class` is refused (`:78`) rather than applied to the root, because an unselective accent is a silent whole-page rewrite.

### actors/renderactorlegibility.js

`js/bootloader.js:205-222` · `source: actors/renderactor.js` · provides 45 · one command type.

**Surface**

`LEGIBILITYAUDITTYPE` `:1` · `RENDERHANDLER_LEGIBILITYAUDIT` `:754` · `LEGIBILITYNUMBER` `:13` · `LEGIBILITYPX` `:19` ·
`LEGIBILITYELEMENTS` `:28` · `LEGIBILITYHASTEXT` `:35` · `LEGIBILITYSTYLEOF` `:49` · `LEGIBILITYPATH` `:62` ·
`LEGIBILITYAT` `:83` · `LEGIBILITYELEMENTID` `:102` · `LEGIBILITYTOKENHAS` `:107` · `LEGIBILITYFONTSIZE` `:114` ·
`LEGIBILITYFONTWEIGHT` `:118` · `LEGIBILITYISLARGE` `:122` · `LEGIBILITYBACKGROUND` `:129` · `LEGIBILITYHEX` `:133` ·
`LEGIBILITYRATIO` `:137` · `LEGIBILITYEXEMPT` `:145` · `LEGIBILITYFINDING` `:157` · `LEGIBILITYBINDREPORT` `:173` ·
`SUCHECKTEXTCONTRAST` `:190` · `SUCHECKNONTEXTCONTRAST` `:211` · `SUCHECKTEXTSPACING` `:233` ·
`LEGIBILITYEFFECTIVESIZE` `:279` · `LEGIBILITYINLINE` `:285` · `SUCHECKTARGETSIZE` `:292` · `SUCHECKFOCUS` `:314` ·
`SUCHECKSTRUCTURE` `:342` · `LEGIBILITYACCESSIBLENAME` `:432` · `SUCHECKSEMANTICS` `:446` · `LEGIBILITYTEXTOF` `:474` ·
`SUCHECKCONTENT` `:479` · `LEGIBILITYCHECKDISPATCH` `:548` · `SULEGIBILITYCHECK` `:564` · `SULEGIBILITYSCORE` `:585` ·
`LEGIBILITYSOLVEFOREGROUND` `:596` · `LEGIBILITYAPPLY` `:605` · `SULEGIBILITYCORRECT` `:612` ·
`LEGIBILITYELEMENTBYID` `:698` · `LEGIBILITYDERIVEKIND` `:709` · `LEGIBILITYPATHEQUAL` `:713` ·
`SULEGIBILITYSEMANTICS` `:721` · `LEGIBILITYFAMILYVERDICTS` `:736` · `LEGIBILITYOBJECTROOT` `:818` ·
`LEGIBILITYOBJECTEXPORT` `:827`.

**Workings**

One type, one handler: `LEGIBILITYAUDIT` → `RENDERHANDLER_LEGIBILITYAUDIT` (`:754`), registered `:843`. The payload is seven optional fields — `ID`, `SUBJECT`, `VALUE`, `OPTIONS`, `PASS`, `CORRECT`, `CENSUS` (`:1-9`) — which is why the handler resolves its own subject: `CENSUS.SUBJECTID` first (`:764-766`), else `VALUE` through `LEGIBILITYOBJECTROOT` (`:767-768`, preferring `value.host` and falling back to `document.body`, `:820-824`), else `ID` (`:769-771`).

The handler is three stages. *Audit*: `legibilityrows(profile)` supplies the rows and an empty result refuses the
profile (`:757-760`); `SULEGIBILITYCHECK` (`:564`) groups rows by `METRIC`, skips `SCOPE: 'PROCESS'` (`:568`, `:572`),
dispatches each metric through `LEGIBILITYCHECKDISPATCH` (`:548-562`) and reports every row of a metric with no checker
as `STATUS: 'PROXY'`, `ELEMENT: 'unimplemented'` (`:574-578`). *Bind*: `LEGIBILITYBINDREPORT` (`:173`) classifies each
finding as `VIOLATION`, `BLOCKER` or `UNMEASURED` — `PROXY` status or a null measurement is unmeasurable (`:179`), a
null `FIX` is a blocker (`:180`) — and replaces the element reference with a child-index path (`:177`). *Solve*:
`SULEGIBILITYCORRECT` (`:612`) walks the violations, re-finds each element by path (`:615`), looks up its row (`:618`)
and applies the fix named by `row.FIX` (`:620-693`); the handler re-audits if anything was applied (`:783-787`).

Nine checkers implement the metrics: text contrast (`:190`, with the large-text split at `:199-202` and the `L03` pair 4.5/7.0 at `:202`), non-text contrast on controls (`:211`), text spacing (`:233`, rows `L07`–`L13`), target size (`:292`), focus (`:314`, `L21` and `L32`), structure (`:342`, delegating `L16`–`L18` to the corrections member and `L15` to the overflow check at `:366`), semantics (`:446`), content (`:479`, `L33`–`L54`) and family verdicts (`:736`). The reply is `{ AUDITID, OBJECT, AUDIT }` (`:810-814`), where `AUDIT` carries `conforms`, `pass`, `applied`, `violations`, `unmeasured`, `blockers`, `families`, `profile`, `version`, `measured`, `termination` and `scope` (`:789-807`).

**Contract**

- Precondition: a profile with rows. Message `'unknown legibility profile: ' + profile` (`:759`). Precondition: a subject — census, value or id: `'legibility audit requires a VALUE object or an ID'` (`:773`).
- Postcondition: `conforms` is true only when both `violations` and `unmeasured` are empty (`:790`) — an unmeasurable row is not a pass.
- Postcondition of correction: a finding with `FIX === null` is skipped (`:617`), a fix that changes nothing is not counted (`:607-609`), and `stalled` is `applied === 0 && violations.length > 0` (`:695`).
- Quoted literal `'LEGIBILITYAUDIT'` (`:1`), plus the row ids the checkers branch on: `'L01'`–`'L03'` (`:200-202`), `'L07'`–`'L13'` (`:243-272`), `'L14'`–`'L28'` (`:347-427`), `'L29'`–`'L31'` (`:451-469`), `'L33'`–`'L54'` (`:487-536`).

**Arguments**

The recorded choice is that an unimplemented metric is reported, not passed: `SULEGIBILITYCHECK` pushes a `PROXY` finding for every row whose metric has no checker (`:574-578`) and `conforms` counts it as failure (`:790`), because `unmeasured` is then non-empty. A default-return `true` is refused, since it would make the profile's coverage look complete. The second refusal is that correction yields to unreportable findings: `FIX === null` is a `BLOCKER` in the report (`:180`) and skipped by the corrector (`:617`) — reported twice, fixed never, because a fix that was not specified cannot be invented.

### actors/renderactorhandlerio.js

`js/bootloader.js:223-225` · `source: actors/renderactor.js` · provides nothing (`js/bootloader.js:225`) · twelve command types.

**Surface**

None. `provides` is the empty array at `js/bootloader.js:225` — the row advertises nothing — and yet this is the most
depended-upon member in the actor. What it does instead is define `requireelement` (`:1`), `getstylizercore` (`:7`),
`FAILEDELEMENT` (`:309`) and `SKIPPEDELEMENT` (`:313`), which between them are called by the queries, setters, layout,
theme, legibility, relayout and containers members. It also borrows two type names it does not define — `PINGTYPE`
(`js/actors/mailactor.js:4`) and `RECOVERTYPE` (`js/actors/debugactor.js:15`) — relying on both having been evaluated
earlier (`js/bootloader.js:116`, `:132` versus `:238`).

**Workings**

Twelve types, twelve handlers, each named `RENDERHANDLER_<type>`: `PING` (`:78`), `:273` (type borrowed) · `CRYPTO` (`:80`), `:276` · `PERSISTENCE` (`:87`), `:279` · `CREATEELEMENT` (`:100`), `:282` · `CREATECONTAINER` (`:110`), `:285` · `CREATEFROMHTML` (`:118`), `:288` · `PROPERTY` (`:129`), `:291` · `GEOLOCATION` (`:139`), `:294` · `LOADSCRIPT` (`:152`), `:297` · `RECOVER` (`:181`), `:300` (type borrowed) · `LOADINGINDICATOR` (`:205`), `:303` · `REGISTEREVENTLISTENER` (`:230`), `:306`.

Payloads (`:11-63`): `CRYPTO` takes `BYTES` (`:12`); `PERSISTENCE` takes `ACTION` plus optional `KEY`, `VALUE` (`:15-17`); `CREATEELEMENT` takes `TAG`, optional `PROPS` (`:20-21`); `CREATECONTAINER` takes `{}` (`:23`); `CREATEFROMHTML` takes `HTML` (`:25`); `PROPERTY` takes `ID`, `NAME`, optional `ARGUMENTS` (`:28-30`); `GEOLOCATION` takes `ENABLEHIGHACCURACY`, `TIMEOUT` (`:33-34`); `LOADSCRIPT` takes `SRC` (`:37`); `LOADINGINDICATOR` takes `ACTION` plus optional `MARKUP`, `ID` (`:40-42`); `REGISTEREVENTLISTENER` takes eleven fields — the whole event-stage description, including `STAGEPATH`, `CONTROL`, `ELEMENTS`, `STAGE`, `ENV` (`:52-62`).

Replies: `true` (`:78`); a byte array (`:84`); `{ VALUE }` or `{ SUCCESS: true }` (`:92-95`); a DOM reference from every `CREATE*` handler (`:106`, `:114`, `:125`); a method's result (`:134`); a promise of `{ LATITUDE, LONGITUDE, ACCURACY }` (`:145`); a promise of `{ LOADED }` or `{ LOADED: false, ERROR }` (`:155`, `:168`, `:173`, `:175`); the restored env from `RECOVER` (`:192`, `:200`); `{ APPLIED, ID, ACTION, CREATED }` (`:217`, `:220`); `{ REGISTERED, SOURCEID, EVENT }` (`:268`).

`RECOVER` is the one handler that reaches outside the actor: it waits for the DOM, reads `DBRESTORE('actor:state:render')` (`:183`), rebuilds `NEXTENV.RENDER`, reinjects saved script tags (`:188`) and pushes the slice to `WORLDMAPACTOR` with `SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', …)` (`:189-191`) — the world map owns the env; the render actor restores its slice of it.

**Contract**

- Precondition of `PERSISTENCE`: `localStorage` exists — message `'localStorage unavailable'` (`:90`); unknown action — `'unknown persistence action: ' + ARGS.ACTION` (`:96`); storage exceptions return `{ ERROR: ERR.message }` (`:97`).
- Precondition of `PROPERTY`: the named member is a function. Message `'property "' + ARGS.NAME + '" is not a function'` (`:133`).
- Precondition of `LOADSCRIPT`: a non-empty string `SRC`, else `'LOADSCRIPT requires SRC as a non-empty string'` (`:155`). Postcondition: the promise settles exactly once — the `SETTLED` guard (`:162-169`) covers success, error and the `GETSCRIPTLOADTIMEOUT()` deadline (`:174-176`), whose message is `'load-timeout: ' + ARGS.SRC` (`:175`).
- Precondition of `LOADINGINDICATOR`: `ACTION` is `'SHOW'` or `'HIDE'`, else `'LOADINGINDICATOR requires ACTION SHOW|HIDE'` (`:227`). Defaults: id `'loadingindicator'` (`:207`), markup `<span role="status" aria-live="polite"></span>` (`:209`).
- Precondition of `REGISTEREVENTLISTENER`: a collector, created if the slice has none (`:233-237`). Postcondition: the record is updated in place — metadata replaced, `STATUS: 'EXPECTING'`, `SENTCOUNT: 0`, `RECEIVEDCOUNT: 1` (`:251-256`) — or registered and counted once (`:258-260`); the observer is installed (`:261`) and the slice pushed to `WORLDMAPACTOR` (`:265-267`). Re-registration is idempotent, never additive.
- Quoted literals: `'CRYPTO'` (`:11`), `'PERSISTENCE'` (`:14`), `'CREATEELEMENT'` (`:19`), `'CREATECONTAINER'` (`:23`), `'CREATEFROMHTML'` (`:24`), `'PROPERTY'` (`:27`), `'GEOLOCATION'` (`:32`), `'LOADSCRIPT'` (`:36`), `'LOADINGINDICATOR'` (`:39`), `'REGISTEREVENTLISTENER'` (`:51`).

**Arguments**

The recorded choice is that property access stops at functions: `RENDERHANDLER_PROPERTY` reads the member, refuses anything that is not a function and calls it with the supplied arguments (`:132-134`). Reading any member and returning it is refused, because that would make the actor a general-purpose getter over live DOM objects — the capability the queries section withdraws. The second refusal is at `:251-256`: re-registering an event listener rewrites its metadata and resets its counts instead of adding a second record, so registration states a fact rather than appending to a list.

### actors/renderactorrelayout.js

`js/bootloader.js:229-237` · `source: actors/renderactor.js` · provides 13 · one command type.

**Surface**

`RELAYOUTSTATE` `:1` · `RELAYOUTRECORD` `:2` · `RELAYOUTTRIGGERTYPES` `:4` · `RELAYOUTCONTEXT` `:88` · `RELAYOUTCENSUS` `:113` · `RELAYOUTMEASURE` `:200` · `RELAYOUTPASS` `:438` · `RELAYOUTSCHEDULE` `:541` · `RELAYOUTLAST` `:558` · `RELAYOUTTYPE` `:595` · `RENDERHANDLER_RELAYOUT` `:601` · `RENDERRELAYOUTAFTER` `:560` · `RENDERRELAYOUTWATCH` `:579`.

**Workings**

One type, one handler: `RELAYOUT` → `RENDERHANDLER_RELAYOUT` (`:601`), registered `:616-617`. Payload: `ID`, optional `OPTIONS`, optional `VIEWPORT` (`:595-599`); a supplied `VIEWPORT` pins the context instead of measuring it (`:606`, `:423-436`).

Three entry points share `RELAYOUTPASS`: the command (`:607`); `RENDERRELAYOUTAFTER`, installed as the actor's after-hook (`js/actors/renderactor.js:116`), which fires only for the 38 types in `RELAYOUTTRIGGERTYPES` (`:4-14`, tested `:563`), clears the write record when the root is replaced (`:565-566`), waits for the document, and schedules a pass on the message id (`:571`) plus another once the handler's promise settles (`:572-575`); and `RENDERRELAYOUTWATCH` (`:579`, called from `js/actors/renderactor.js:117`), which reschedules on `resize` and `orientationchange` when the width moved by 8 px or more (`:584-591`).

`RELAYOUTPASS` (`:438`) refuses re-entry, bumps the pass counter, builds context and census, measures, applies fit proposals, then walks a seven-row ladder — `overflow`, `overlay`, `overlap`, `spacing`, `scrollability`, `legibility`, `focus` (`:268-278`) — for at most `passes` rounds, clamped to 1..4 and defaulting to 2 (`:491`), stopping early when a round applies nothing (`:504`). It re-measures, computes `CONVERGED` from a violation count of zero (`:520`) and collects the writes recorded in this pass (`:522-528`). The ladder is the ordering argument made executable: geometry first, colour and focus last, and the last two rows carry `CORRECT: null` (`:275`, `:276`) — `RELAYOUTAPPLYROW` returns them with a `SKIPPED` reason instead of a fix (`:313-323`), `'report-only'` unless `correctlegibility` is set (`:315`).

**Contract**

- Precondition of `RELAYOUTPASS`: no pass in flight. Message `'reentry refused'`, returned as a report whose `REMAINING` is `[{ KIND: 'reentry', … }]` and `WARNINGS` is `['reentry refused']` (`:441-447`).
- Precondition of a root: one resolves from the id, else `{ KIND: 'root-absent', DETAIL: 'no element' }` (`:454-460`).
- Postcondition of a fit: kept only when utilisation gain reaches `mingain` (default 200, `:394`) and the violation count did not rise; a shrink is kept on violations alone (`:395`); otherwise the style snapshot is restored (`:401`) and the reason is `'below-mingain'` or `'new-violation'` (`:402`).
- Postcondition of `RELAYOUTSCHEDULE`: at most one scheduled token (`:543-545`), and the callback re-checks the token before running (`:548`), so a superseded schedule does nothing. The write record holds at most 4000 entries, trimmed to the last 2000 (`:77`).
- Quoted literals: `'RELAYOUT'` (`:595`, and as a trigger at `:605`), `'viewport'` (`:588`), `'reentry'` (`:443`), `'root-absent'` (`:455`), `'violations'` (`:530`), `'stage-error:'` (`:286`), `'unknown-stage'` (`:324`), `'report-only'` (`:315`), `'legibility-helpers-unavailable'` (`:314`), `'focus-helper-unavailable'` (`:320`), `'spacing-model-unavailable'` (`:283`, `:479`).

**Arguments**

The recorded choice is that a pass cannot nest: `RELAYOUTSTATE.INPASS` spans the whole pass and a second entry returns a report whose only content is a `reentry` refusal (`:441-448`, `:536-538`). Recursive correction is refused because the after-hook would trigger it the moment a correction wrote a style. The second choice is bounded iteration inside one pass — rounds up to `passes` with an early exit on zero applications (`:493-505`) — rather than a fixpoint, so the cost of a pass is known before it starts.

### actors/renderactor.js

`js/bootloader.js:238-270` · the host, no `source:` key · provides 32 · owner `RENDERACTOR`.

**Surface**

`RENDERBEHAVIOR` `:112` · `RENDERACTORNAMES` `:29` · `RENDERFACADE` `:179` · `STARTRENDERACTOR` `:185` · `EXPECTELEMENT` `:228` · `SUBMIT` `:181` · `EXPECT` `:182` · `GETACTIONRESULT` `:183` · the 24 `ENQUEUE*` helpers — `ENQUEUERENDER` `:143`, `ENQUEUECLEAR` `:144`, `ENQUEUEHTML` `:145`, `ENQUEUEREMOVE` `:146`, `ENQUEUESTYLES` `:147`, `ENQUEUESETATTR` `:148`, `ENQUEUETOGGLECLASS` `:149`, `ENQUEUECREATEELEMENT` `:150`, `ENQUEUECREATECONTAINER` `:151`, `ENQUEUECREATEFROMHTML` `:152`, `ENQUEUEGETHTML` `:153`, `ENQUEUEGETVALUE` `:154`, `ENQUEUEGETSTYLE` `:155`, `ENQUEUEGETPOSITION` `:156`, `ENQUEUEGETLAYOUT` `:157`, `ENQUEUESETHTML` `:158`, `ENQUEUESETPOSITION` `:159`, `ENQUEUESETSTYLE` `:160`, `ENQUEUESETVALUE` `:161`, `ENQUEUEPROPERTY` `:162`, `ENQUEUESETLAYOUT` `:163`, `ENQUEUEGETVIEWPORT` `:164`, `ENQUEUEGETSCREEN` `:165`, `ENQUEUEMATCHMEDIA` `:166`.

**Workings**

The host registers the owner and binds the relayout member to its lifecycle, and that is all it does directly: `makebehaviour('RENDERACTOR')` (`:112`), `REGISTERDISPATCH('RENDERACTOR', RENDERBEHAVIOR)` (`:114`), then `REGISTERACTORAFTERHOOK('RENDERACTOR', RENDERRELAYOUTAFTER)` (`:116`) and `RENDERRELAYOUTWATCH()` (`:117`). Both names are defined in the same file as the host, `js/actors/renderactor.js` (`RENDERRELAYOUTAFTER` `:543`,
`RENDERRELAYOUTWATCH` `:562`); the separate relayout member older documents name was folded into it, so the calls
resolve normally rather than by load order.

The owner's surface is the 74-entry `types` array at the manifest (`js/bootloader.js:251-270`), mirrored in the script as `RENDERACTORNAMES` (`:29-106`) — 75 entries, 74 distinct, `GETLAYOUT` twice at `:49` and `:103`, because the names object also carries the three response types `DOMRESULT`, `EVENTLISTENERREGISTERED`, `SCRIPTLOADED` (`:94-96`).

The 24 `ENQUEUE*` helpers are one factory: `CREATEENQUEUER(TYPE, IDREQUIRED, EXTRAPAYLOADFN)` (`:123`) slices the arguments, lifts the first into `ID` when `IDREQUIRED` is true (`:127-129`), merges the extra payload (`:130-133`), detects an optional response specification from the last argument (`:134-138`) and sends with `SENDINSTRUCTION('RENDERACTOR', TYPE, PAYLOAD, TAG, 'system', RESPONSESPEC)` (`:139`). Eighteen require an id and six do not — `CREATEELEMENT`, `CREATECONTAINER`, `CREATEFROMHTML`, `GETVIEWPORT`, `GETSCREEN`, `MATCHMEDIA` (`:150-152`, `:164-166`) — and the tag is generated per call (`:128`), so two identical writes are two commands.

`EXPECTELEMENT` (`:228`) is the readiness primitive: 30 s and 500 ms defaults (`:229-230`), a fast path when the element already exists (`:234-240`), a polling loop resolving through `createdomref` (`:251-259`), and a rejection carrying a diagnostic — `KIND: 'expectelement-timeout'`, the id, timeout, interval, sample count, the duplicate count from `document.querySelectorAll`, `document.readyState` and the body's child count (`:262-276`).

**Contract**

- Precondition of every enqueuer: the payload its member's handler reads. Postcondition: one instruction sent to `'RENDERACTOR'` with source `'system'` and a fresh tag (`:139`); the helper returns nothing.
- Precondition of a response specification: the last argument is an object carrying `responsetype` or `responseType` (`:137`). Postcondition: passed as the sixth argument, else `undefined` (`:134`).
- Postcondition of `STARTRENDERACTOR`: verbosity is written onto the `WORLDMAPACTOR` env when supplied as a number or as `VERBOSITY`/`VERBOSITYLEVEL` (`:186-191`), and the returned object exposes `GETSTATE`, `DISPATCH`, `SUBMIT`, `EXPECT`, `GETACTIONRESULT` (`:193-199`).
- Postcondition of `EXPECTELEMENT`: resolves with a DOM reference and rejects only on timeout, with `'[EXPECTELEMENT] ELEMENT NOT FOUND: ' + ID` (`:264`).
- Messages quoted: response types `'DOMRESULT'` (`:1`), `'EVENTLISTENERREGISTERED'` (`:2`), `'SCRIPTLOADED'` (`:3`), each registered as a response type at `:6`, `:8`, `:10`; the source literal `'system'` (`:139`); the owner literal `'RENDERACTOR'` (`:114`, `:139`).

**Arguments**

The recorded choice is one factory for 24 helpers with a boolean deciding where the id comes from (`:123-141`), refusing 24 hand-written senders: payload assembly, the tag and the response-specification rule exist once, so a new command cannot arrive with a subtly different envelope. The second choice is that the six id-less helpers still travel the same path with `IDREQUIRED` false (`:127`), so a viewport query and an element write differ in one argument and nothing else.

### Boardlayout arrangement after the retirement (was: renderactorhandlerboardmeasure.js)

The measuring half of the old containers member — `BOARDCARDENTRY`, `BOARDCARDSOF`, `BOARDMEASUREOF`,
`BOARDLAYOUTNAMED`, `BOARDLAYOUTOF`, `BOARDDECISIONOF`, `BOARDAPPLYNAMED` — was **deleted 2026-12-25** with the
surface machinery it served: it measured cards inside board surfaces, recorded arrangements in
`BOARDPLACEMENTS` and redrew through `BOARDREDRAW`/`BOARDSIZES`/`BOARDPLACEALL`, all of which are gone.

What replaced it is one command, `boardlayout` (`BOARDLAYOUT` → `RENDERHANDLER_BOARDLAYOUT`,
`js/actors/layoutengine.js`), with two modes and no surface either way:

* **Place** (default): measures an existing element through `computecardmaxwidth`, runs the declared rect through
  `layoutrules` + `optimizerapply('layoutrectify', …)`, writes `position/left/top/width/height`, records the
  placement in `LAYOUTTABLERECORD`, answers `{applied, maxwidth, shape, role, height, rect}`. Refusals:
  `SKIPPED: 'element not found: <id>'`, `SKIPPED: 'viewport-undetectable'`.
* **Arrange** (`arrange: true`): the measuring half rebuilt without surfaces. `BOARDLAYOUTCARDSOF` censuses the
  element's **flow children** — skipping `position: absolute/fixed` (overlay case), children with a recorded
  draw (drawn geometry is honoured, never re-arranged) and zero-size nodes — using the surviving primitives `RELAYOUTINTRINSIC` (content height from `scrollHeight` — the
  requirement's *content height as optimizer weight*, finally weighted) and `RELAYOUTCENSUS` (text/buttons/
  images/scroll). The container's box becomes the engine's `{W, H, N, SP, PT, PB, VW, VH, MINW, MAXW}` measure;
  `optimizerapply('boardorganizer', …)` runs `BOARDDECIDE` and ranks `stack | split | grid-2 | grid-3 | sidebar`
  with the same hysteresis bands (520/880 width, 480/800 height, two consecutive changes before a reclass).
  `BOARDLAYOUTGRID` then expresses the winner as CSS — `display: grid`, `gap`, `grid-template-columns`
  (`sidebar` gets its measured `NARROW` track on the dominant child's edge) — records it, and answers
  `{applied, arranged, shape, columns, colw, narrow, gap, cards, kind, revision, signature, memory, options}`.
  `memory` is the hysteresis record for the next call: it travels back as a chain value, so a rerun pins classes
  instead of oscillating. Refusals: `SKIPPED: 'no flow children to arrange: <id>'`,
  `SKIPPED: 'no feasible arrangement: <id>'` (with every option's `reason`), and
  `ERROR: '[BOARDLAYOUT] measurement primitives unavailable: …'` if the renderactor row has not loaded.

`BOARDDECIDE` itself remains pure: deciding is data in, data out; nothing in `js/factory/design.js` touches the
document. Measurement and application live in the handler because only the actor sees the document.

### actors/actors/drawing.js

A render-layer row in the manifest in its own right. After the 2026-12-25 retirement it registers **no container
or animation commands at all** — `BOARDBUILD`, `CARDBUILD`, `MODALFORM`, `BOARDEDIT`, `MODALBOARD`,
`BOARDMEASURE`, their handlers, `BOARDSURFACES`/`BOARDROOTS`/`MODALRECORDS`/`BOARDGUARD`/`BOARDHOLDER`,
`CONTAINERCLEAR`/`CONTAINERENSURE`, `ROOTFORMS` and the modal verbs are deleted. What the file owns now:

**Surface**: `DRAWOBJECTS`, `DRAWNGEOMETRY`, `DRAWREGISTER`, `DRAWHONOURS`, `DRAWRELEASE`, plus the hypervisor
behaviour vocabulary (`LOAD`/`SAVE`/`SETENV`/`GET*`/`SETPROGRAM`/`MARKBOOT`/`EVENTTRIGGERED`/`ACTIVATEACTORS`
message types, `HYPERVISORBEHAVIOR`, the `ENQUEUEHYPERVISOR*` helpers).

**Workings**: the draw write point. `DRAWOBJECTS(RECORDS)` walks `document.body` (`DRAWWALK`), and `DRAWREGISTER`
decides, per record, whether geometry is honoured: a record whose element is already in the document under its id
keeps its drawn placement (`DRAWNGEOMETRY`), `DRAWHONOURS` pins an id against a claimed board id, `DRAWRELEASE`
lets it go. The public `DRAW` message is answered in `renderactorhandlers.js` and honours `ARGS.ROOT`;
`asciilayout draw: true` sends it.

**Contract**:

- `DRAWOBJECTS` answers the walk entries (`DRAWWALK`'s records); a record already registered as declared geometry
  is skipped on re-entry, which is what keeps an earlier drawn placement authoritative.
- `DRAWHONOURS(ID, BOARDID)` answers the stored record only when the id holds drawn geometry and, if a board id
  is given, its recorded parent matches; otherwise `null`. `DRAWRELEASE(ID)` returns whether a hold existed.

**Arguments**: the one choice that survives is *honour what was drawn*: once an id carries drawn geometry, a later
general pass does not silently restack it — the hold is explicit and releasable, which is why composition
refreshes by re-producing objects and re-inserting them (`docs/OBJECTS.md` §5) instead of deleting and rebuilding
containers.

## Trigger block extensions (P1–P9)

Six trigger block types are registered in `js/parser.js` (`objectblock` calls `:7214-7219`, compilers `:7089-7212`, each `.sync = true` at `:7182-7186` and `:7212`): `triggerelement`, `triggerwindow`, `triggerlocation`, `triggerviewport`, `triggertime`. The render slice carries `TRIGGERS` and `TRIGGEROBSERVERS` (`js/actors/renderactorprimitives.js:98-112`). The events member now adds `TRIGGERKINDOBSERVERS`, `TRIGGERKEY`, `TRIGGERMAPOF`, `TRIGGERFIRE`, `TRIGGERMATCHING`, `ENSUREWINDOWTRIGGEROBSERVER`, `TRIGGERWINDOWDISPATCH` and `ENSUREWINDOWKINDS` (`js/actors/renderactorevents.js:36-127`); `ENSUREEVENTOBSERVER` (`:134-186`) keeps the three document capture binds for `click`/`input`/`change`, skips `hover`/`mouseexit` in the document handler, and the legacy GC `domevent` path is preserved. The io member adds the `UNREGISTERTRIGGER` type and `RENDERHANDLER_UNREGISTERTRIGGER` (`js/actors/renderactorhandlerio.js:331-358`), and `RENDERHANDLER_REGISTEREVENTLISTENER` (`:231-306`) now builds a per-kind trigger record with timers and element-bound hover listeners. `RENDERACTORNAMES` gains `UNREGISTERTRIGGER` (`js/actors/renderactor.js:61`), so the owner's `types` array holds 74 entries / 73 distinct and the names object 75 entries / 74 distinct. Line citations in the earlier sections of this document predate the P1–P9 edits (CB12 drift notice) and were not renumbered.
