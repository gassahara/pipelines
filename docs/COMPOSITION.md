# COMPOSITION — board, card, modal, and the element blocks

Draft for approval, 2026-12-25. This document replaces the `board`/`card`/`modalform` vocabulary in
`docs/OBJECTS.md`. Nothing in `js/` has been changed yet; the implementation follows only after this is agreed.

```
LAW. Every entry below is a BLOCK TYPE, registered through blockinterface / objectblock / bothblock
(js/parser.js:1587, :1609, :1613) and authored as makeblock(id, '<type>', behaviour, attrs).
There is no makecard(), no insertelement(), no factory function and no exported helper anywhere in this design.
A block's result is what it puts in its declared outputs; a block's effect is a message to RENDERACTOR
composed by the block compiler. Blocks are always correct: an argument that cannot be validated is refused at
compile time, never carried into a run.
```

## 0 — Status

Implemented in `js/actors/composition.js` (manifest row twelve, `js/bootloader.js`) and the legacy surface it
replaces has been **deleted** (2026-12-25, §1): the retired kinds refuse at compile and their handlers, messages,
registries and reflective objects are out of `js/`. The first example (`docs/example/compose/`) runs on the new
kinds alone with zero page errors. The astro frontend has to migrate its programs before it boots again — the
frontend conforms to the framework, never the other way round.

Verified 2026-12-25 on `docs/example/compose/` (`index.html`, `pipelines/compose.js`):

* the shell exists after boot (`approot, shellroot` in body order), board attached to `#shellroot`, card detached
  then inserted, card carries `left: 24px`, `top: 24px`,
  `width: 340px`, `role="group"`;
* card children in insertion order: `card-title`, `card-note`, `lat-label`, `latfield`, `systemfield`,
  `go-button`; the title made `H2` from `level: 2`, the label carries `for="latfield"`, the select has both
  options, the number input kept its value;
* modal host at `document.body` with `role="dialog"`, `aria-modal="true"`, backdrop inside the host, and the
  background inerted while open;
* `modal1open` / `modal1close` were called from `io` blocks, and pressing Escape hid the host
  (`display: none`, `aria-hidden="true"`) with no application handler involved;
* a second `insertelement` of the same objects replaces by id (the carrier reports the ids in `replaced`), and an
  entry the document cannot resolve comes back in `refused` with `{index, id, reason}`;
* children may be attached to a **detached** parent: `fillfields` nests eighteen labels and controls inside
  `site-fields` before that card is itself inserted, which is what makes composition order-free.

* **Arrangement is not composition** — and it has a route: the same `boardlayout` command with `arrange: true`
  measures flow children (content height included, the inserted drawables excluded), lets the pure
  `BOARDDECIDE` engine rank the five shapes, applies the winner as CSS grid, and answers `memory` for
  hysteresis. Observed on `docs/example/compose/`: two measured cells in the 420-wide board classify `narrow`,
  the engine answers `{arranged: true, shape: 'stack', columns: 1}`, the board carries
  `display:grid; grid-template-columns: minmax(0, 1fr)`, and `split` reports infeasible because the measured
  column width falls below the children's minimum — a decision made **from content**, not guessed.

Compile-time refusals are asserted by `/tmp/opencode/v2comprefuse.js`: 13 of 13 cases as specified, including
`level: 4`, a missing `text`, a label without `for`, `type: "color"`, empty `options`, a missing `target` and a
modal without `open`. One of them is refused before this file ever runs: `makeblock` itself reports
`[BLOCKDEF] block "b6" of type "maketext": objectname "hidden" must appear as an output key`, which is the
framework's own guard that built objects and ids land in declared outputs.

## 0b — Two additions after the first run

Both came from using the API rather than reading it:

* **`<name>shown` (callable) and `<name>isshown`.** A user can close a modal through an exit the pipeline cannot
  see — the close is a DOM listener, and `modalclose` is not a triggerable event. Without a report from the surface,
  the application would have to read `aria-hidden` or `display` to learn the truth, which turns the framework's
  report into the application's carrier. So the modal answers about itself: a stage calls `<name>shown()` and folds
  the answer into the report. Astro does this in a small `triggertime` transaction (`platewatch`, 1200 ms) and its
  nav now reflects the plate that is actually up.
* **Background `inert` is counted.** With several modals built at boot, each one's own hide was clearing the
  attribute the previous one had set, so the background ended up live while a plate was open. `COMPHIDE` now sets
  `inert` while at least one modal is shown and releases it at zero (`MODALSTATES`).

## 1 — What is deleted

Complete 2026-12-25: the parser half landed in `c0c890e`/`a8b9680` and the handler half in `d262cd5`. Boundary
decided by reading the call sites, not by file names.

| removed | where it lives today |
|---|---|
| block kinds `board`, `card`, `modalpanel`, `modalform` | deleted from `js/parser.js` (`objectblock` registrations and their `blockparams` entries) |
| block kinds `cardanimation`, `modalanimation`, `animationupdate` | deleted from `js/parser.js` (`compileanimationblock` family) — `makeanimation` + `insertelement` replace them |
| the reflective-object binders `OBJPAYLOAD`, `OBJSEND`, `OBJLAYOUTOF`, `OBJNAME`, `OBJSENDER`, `OBJSEED`, `OBJHANDLE`, `OBJOUT`, `OBJLIVE`, `OBJBIND`, `OBJCOMPILER` | deleted from `js/parser.js`; every element block now goes through `COMPELEMENTCOMPILER`, and containers are objects too (§2) |
| messages `BOARDBUILD`, `CARDBUILD`, `MODALBOARD`, `MODALFORM`, `BOARDEDIT`, `BOARDMEASURE` and their handlers | deleted from `js/actors/drawing.js` (the file now holds only the draw-registration helpers and the hypervisor behaviour vocabulary) |
| messages `MODALANIMATE`, `CARDANIMATE`, the animation-surface builder and its `ANIMATIONSURFACE` registry | deleted from `js/actors/renderactorhandlers.js` — graphic runs replace them |
| surface records `BOARDSURFACES`, `BOARDROOTS`, `MODALRECORDS`, `BOARDROOT`, `BOARDHOLDER`, `BOARDGUARD`, `ROOTFORMS`, and the id suffixes `-board -card -host -form -close -status -field-N` | deleted from `js/actors/drawing.js`: an application never rebuilds an id by suffix, and never needs a holder to ask |
| the `REFLECTIVE*` family | deleted from `js/factory/design.js`: its only consumers were the binders above |

**Kept deliberately, now with a live route:** the `boardlayout` command (`DOMQUERYCOMMANDS.boardlayout` →
`BOARDLAYOUT` → `RENDERHANDLER_BOARDLAYOUT` in `js/actors/layoutengine.js`) places a single element in its two
explicit modes (rect / against+relation) **and arranges children in `arrange` mode** — measuring the container's
flow children (content height included, absolute/fixed drawables excluded), running the ranking engine
(`BOARDDECIDE`, `BOARDCLASSIFY`, `BOARDRANKS`, `BOARDORDER`, `BOARDCANONICAL` in `js/factory/design.js`,
registered as `optimizertype('boardorganizer')`), and expressing the winner as CSS grid on the container. The
reply's `memory` object is the hysteresis chain value for the next call (`docs/PIPELINE-AUTHORING.md`). The
retirement initially left this engine registered but **unrouted** — the hand-written handler ignored the
optimizer table, so the registration was an advertised capability with no path; `arrange` mode is the route,
built from the surviving measurement primitives (`RELAYOUTINTRINSIC`/`RELAYOUTCENSUS`).
`BOARDPLACEMENTS`/`BOARDREDRAW`/`BOARDPLACEALL` were the *surface* side of arrangement and are gone; the command
never needed them (it records into `LAYOUTTABLERECORD`).

`OBJSENDER` was the root of the conflations this removes: it routed every verb of every kind to one handler, which is
why `open` and `close` never reached the code that implements them. Composition has no verbs — an object answers
through the callables its block publishes (§2).

## 2 — Containers

| block | arguments | outputs | notes |
|---|---|---|---|
| `board` | `objectname` (required, must be a declared output), `id?`, `label?`, `x?`, `y?`, `width?`, `height?` | `<name>` = `{id, html, element, kind: 'board', shape: 'container', place, overlap}`, `<name>id`, `<name>html` | a container of visible objects. Built detached like every element block, put into another object by `insertelement` |
| `makecard` | `id?`, `x?`, `y?`, `overlap?`, `width?`, `height?`, `label?` | the same envelope with `kind: 'card'` | a placeable object **and** a container. `x`, `y`, `overlap`, `width` and `height` are properties of the object, decided **at insertion**: production honours dimensions, insertion honours position (§5b) |
| `modal` | `objectname`, `id?`, `open` (**required**), `label?`, `x?`, `y?`, `width?`, `height?` | the board envelope with `kind: 'modal'`, plus `<name>open`, `<name>close`, `<name>shown` (callables) and `<name>isshown` | a board that is modal. Its root carries `role="dialog"`, `aria-modal`, a backdrop and a close control, and it centres its plate in the viewport by kind-fixed behaviour; `x`/`y`, when given, offset the host at insertion |

There is **no mount, no mount point and no `parent` argument.** A board, a modal and a card are objects produced by
blocks; a block that wants one of them to hold children calls `insertelement`. Nothing places itself in the page, so
nothing needs a place.

**The framework owns the shell, and the shell holds the boards and the plates.** At boot, `ENSURESHELL`
(`js/bootloader.js`) creates `<div id="shellroot">` immediately after `#approot` when the page did not declare it.
The application's root boards live in `#shellroot`, and so do the plates: a modal is a sibling of the boards, never
a descendant of `#approot`. That is why `inert` is applied to the shell — scaffold and overlay are siblings by
design, so inering the scaffold is what hides the content.

**A page element becomes a board with `domquery boardof`.** `boardof` takes its id and hands back the board object for it — `{id, kind: 'board',
shape: 'container', element, html}` — stamping the group semantics on the element as it converts it:

```js
makeblock('adoptshell', 'domquery', null, {
    command: { COMMAND: 'boardof', properties: { id: 'shellroot', label: 'composition frame' } },
    inputs: [], outputs: { shell: 'object' }
})
```

After that conversion, `getelement` on the same id returns **the board object**, not a bare node: the element has
become a board, so the chain carries a value rather than a name. This is the only way an element the composition did
not build enters the pipeline, and it enters as a block's output. Observed on `docs/example/compose/`: body order is
`approot, shellroot`, `shell.kind === 'board'`, `#shellroot` carries `role="group"` and its label, and both
insertions report `targetid: "shellroot"` — `inserted: ["workbench"]` for the root board and `inserted: ["board1"]`
for the plate, as siblings in the shell.

**Emptiness is valid.** A board, a card or a modal content box with no children is a correct object: it renders
nothing until something is inserted, and `insertelement` with an empty array reports `applied: 0` rather than a
refusal. **Dimensions are optional.** Omit `width`/`height`/`x`/`y` and the object fits its content and its
container; supply them and they are honoured exactly. Absence is never an error; only a malformed value is.

**A modal reports its own state.** `<name>shown` is a callable returning whether the surface is visible, and
`<name>isshown` is that answer as taken at build. That exists so a stage can record the fact that the user closed a
plate — through the object that owns it, not by reading `aria-hidden` or `display` off the DOM, which would turn the
framework's report into the application's carrier.

Argument types are declared with `blockparams('object', order, types)` and checked by `validateblockparams`
(`js/parser.js:1617`): `x`/`y` `number`, `overlap` `number` 0/1, `open` `any` (a chain name resolving to a
boolean), `id`/`parent`/`objectname` `string`, `width`/`height` `number?`.

### The modal's fixed behaviour

`open` is a required argument with no default. The three exits are not arguments and cannot be switched off:
the corner control, a click on the backdrop, and Escape. Backdrop, focus trap, focus restore on close, and the
background `inert` are the framework's. The accessible dialog semantics belong to the surface, never to the
application.

`<name>open` and `<name>close` are outputs carrying callables, exactly as `makeanimation` publishes
`<name>start` and `<name>update` — the pattern for a block whose output is a function. Consumers rename
through an `fn` block — `firstmodalclose`, `secondmodalclose` — because each block's output keys are fixed by
its own declaration.

## 3 — Element blocks (construction, no effect)

Every one builds **one detached object** and reports it. Nothing touches the DOM, so nothing can fail and
nothing reports a status.

| | |
|---|---|
| envelope | `{id, html, element, kind, shape}` — the id the object answers to, the markup the actor was given, the built detached node (a dom ref), what kind of element it is, and `shape: 'element'` |
| published as | `<name>` the envelope, `<name>id` the id, `<name>html` the markup. Those three are the outputs of every element block, and an author declares them |
| identical to | a `writer` with `detached: true`, which publishes the same envelope with `kind: 'writer'` and `shape: 'written'` (`docs/BLOCK-CONTRACTS.md` §WRITER MODES) |

| block | arguments | outputs |
|---|---|---|
| `makecard` | `id?`, `x?`, `y?`, `overlap?`, `width?`, `height?`, `label?` | `<name>`, `<name>id`, `<name>html` |
| `makebutton` | `id?`, `text`, `kind?`, `disabled?`, `group?` | `<name>` the built object, `<name>id`, `<name>html` |
| `maketext` | `id?`, `text` | `<name>`, `<name>id`, `<name>html` → a paragraph |
| `maketitle` | `id?`, `level` (1, 2 or 3), `text` | `<name>`, `<name>id`, `<name>html` → h1/h2/h3 |
| `makeinput` | `id?`, `type` (text, password, number, date, time, datetime-local), `name?`, `value?`, `inputmode?`, `step?`, `required?`, `autocomplete?` | `<name>` the built object, `<name>id`, `<name>html` |
| `makelabel` | `id?`, `text` | `<name>` the built object, `<name>id`, `<name>html` |
| `makeselect` | `id?`, `name?`, `options` (array of string or `{value, label}`), `value?` | `<name>` the built object, `<name>id`, `<name>html` |
| `makeanimation` | `id?`, `graphic` (exactly one svg element), `motion`, `condition?` `{fn, inputs}`, `interval?` 16, `timeout?`, `dwell?` 240, `autostart` true | `<name>`, `<name>id`, `<name>html`, `<name>motionids`, `<name>start` (callable), `<name>update` (callable) |

### Animations

`makeanimation` is checked for coherence **as an element**: it is built by the same compiler as the other kinds
(`COMPELEMENTCOMPILER`, `js/actors/composition.js`), with the same envelope, and it is attached the same way.
Two things are specific to it.

* **The graphic is the object.** `graphic` must be exactly one element (`RENDERHANDLER_ELEMENTBUILD` refuses a
  fragment or an empty string), so the built node is the svg itself: `<svg id="skyglyph">`, not a wrapper around
  it. The ids the graphic can be moved by are the object id plus the ids the actor numbers into it
  (`ANIMATIONMOTIONIDS`, `js/actors/renderactorhandlers.js`), and they come out as `<name>motionids`.
* **Motion is compiled, not interpreted.** `motion` goes through the framework grammar
  (`ANIMATIONMOTION` → `ANIMATIONCOMPILEMOTION`, `js/factory/design.js`), so a composed animation accepts
  exactly the timelines an animation block accepted: a desugared `kind`, or explicit `states` with `pose` and
  `interpolate`. `motion.origin` defaults to the object id, so `{kind: 'spin'}` turns the graphic. The result is
  an ast: it is validated at compile (`COMPMOTION`, `:19`) — a kind the grammar does not know, an `interval`
  below the 16 ms cadence, a `colour` without two `colors`, a `frames` without two `svgs` are refusals — and it
  is **confined**: a pose command that targets an id outside the graphic is refused by `COMPCHECKTARGETS` (`:203`)
  naming the ids the graphic does offer.

The run lives in the render actor, keyed by the object id (`GRAPHICRUNS`, `js/actors/renderactorhandlers.js`):

| | |
|---|---|
| start | `autostart` (default true) means **insertion runs it**: `RENDERHANDLER_ELEMENTINSERT` starts the run after appending the node and reports the id in `started`. `<name>start()` starts it again, and returns `{animationid, phase, ticks, motionids}` |
| gate | `condition: {fn, inputs}` is a literal function in the block's own arguments (`ANIMATIONCONDITION`, `js/parser.js`), polled on the block's interval (`COMPGATE`, `js/actors/composition.js`): while it holds the run continues, when it stops holding the actor retires the run and the phase reads `ended`. A start against a false condition reports `phase: 'gated'` and sends nothing |
| update | `<name>update({motion?, interval?, timeout?, dwell?, restart?})` patches the live run. `status` and `completion` are refused by name: a composed animation owns no surface, so it has no line to write into |
| end | a non-looping timeline reaching its duration (`complete`), `timeout` (`timeout`), the gate failing (`ended`), or the node leaving the document (`detached`) — then `dwell` holds the last pose and the run retires |
| detach | an object taken out of the document ends its run **and** every run whose motion drives it (`GRAPHICDETACHTYPE` → `GRAPICHOLD`, `js/actors/renderactorhandlers.js`). `insertelement` announces the replacement it performs (`GRAPHICANNOUNCE`, `js/actors/composition.js`); a node removed by other means is caught by the loop on its next tick, with the same end state and no timer left behind |
| no stop | there is no stop callable. A consumer that wants motion to end removes the object or stops meeting the condition |

Native kinds (`pulse`, `colour`, `frames`) compile to an ast with no states (`ASTNATIVEMOTION`,
`js/factory/design.js`); nothing in the pose engine reads that marker, so a graphic run drives them itself
(`GRAPHICNATIVE`, `js/actors/renderactorhandlers.js`) — opacity for `pulse`, `FILL` across `colors`, and the
frame writer for `svgs`. The card and modal surfaces still ignore the marker, which is one more reason those
kinds are being retired rather than reused.

Rules that follow from the law:

* **Ids are always returned.** `id` is an optional argument. When it is given, it is honoured; when it is absent,
  the framework mints `blockid + kind suffix` (`COMPID`, `js/actors/composition.js`). Either way the id lands in
  the outputs, next to the object and the html: `<name>`, `<name>id`, `<name>html`. `OBJECT.id` exists as a
  convenience, and relying on it instead of an output is the omission this design forbids.
* **The object is a built node, not a recipe.** `element` holds the detached node the actor built from `html`
  (`ELEMENTBUILD` → `RENDERHANDLER_ELEMENTBUILD`), with the id stamped by the actor. An element block and a
  detached writer therefore publish the *same* envelope, differing only in `kind`.
* **Markup hygiene belongs to the render actor, not to the body.** An element block never concatenates a value
  into markup: the framework projects its declared arguments in `COMPMARKUP`, and values become text or attributes
  there. A `writer` body authors markup and returns `{id, html}` without escaping anything, because every string
  reaching the DOM passes through `WRITEHYGIENE` (`js/actors/renderactorhandlers.js`) at the actor's write seam —
  on `HTML`, on `WRITERDETACH` and on `ELEMENTBUILD`. That step parses the string, removes elements and attributes
  that must not render (`script`, `style`, `iframe`, `object`, `embed`, `link`, `meta`, `base`, `form`, `title`, any
  `on*` attribute, and `javascript:` or `data:text/html` in a URL-bearing attribute) and hands the document the
  re-serialised result, so text that was authored as text stays text. Escaping is therefore not a name a body
  reaches for, and a body that defines its own `esc` is the body-local helper the law forbids.
* **Arguments name chain values.** `target`, `elements`, `for`, `text`, `options` and the rest must be a literal
  or the name of a block output (`COMPNAMESVALUE`): a literal object where a container is expected is refused at
  compile, because an object the pipeline did not produce cannot carry a built node.
* **Types.** Every element block declares its own property types, so `level: 4`, `overlap: 'yes'`,
  `options: {a: 1}` or a missing `text` is refused at compile, before any message is sent.
* **No factory, no closure.** A block may not hand out a configured builder. If a value is needed by two
  consumers, one block produces it and both declare it as an input.

## 4 — `insertelement` (attachment, effectful)

| | |
|---|---|
| arguments | `target` — a **container object** from the chain (`kind ∈ card, board, modal`), `elements` — an **array of insertable objects** (`kind ∈ card, text, title, button, label, input, select, animation, writer`) |
| type checks | **the block compiler, and only the block compiler** (`COMPILERINSERTELEMENT` and its helpers `COMPISINSERTABLE`, `COMPENTRYBROKEN`, `COMPMOTIONISCOHERENT` in `js/actors/composition.js`): it refuses a target that is not a container, an entry that is a bare id or a non-object, an entry whose `shape` is unknown, an entry whose `kind` is not insertable, an entry with no id, an entry that was never built, and an animation entry without a coherent timeline — each naming the index, the id and the kind it got. A render-actor handler answers for the document and never judges a type |
| outputs | one carrier object, named by the block's single declared output (or `objectname`): `{applied, targetid, inserted, replaced, refused, started}` — `inserted` in the order given, `replaced` the ids whose previous node was taken out, `refused` the entries the document could not resolve (index, id, reason), `started` the children whose animation began because of this insertion |
| effect | one message from the block compiler to the render actor; the actor attaches **and places** each entry (§5b: `x`/`y` honoured as explicit drawables, otherwise centred) and returns what it did |
| refusal | from the compiler: anything about the arguments (kind, shape, id, built-ness, timeline). From the actor: the target object's node, or an entry's node, is not in the document. A second insertion of the same id is not a refusal but a replacement, so re-rendering a datum never duplicates it |

Containment is uniform: a board into a board, cards into a board, cards into a modal, an element into a card.
The only difference is what kind the target object is, and the target validates it the same way.

A nested board is **one placeable unit** to its parent: the parent arranges the outer box, the inner board
arranges its own contents. Two boards never arrange the same children, and re-inserting an attached object is a
replacement, not a duplicate: the actor takes the previous node out (reporting the id in `replaced`) and places
the object where the new insertion decides.

**Written objects are insertable too.** A `writer` block with `detached: true` publishes
`{id, html, element, kind: 'writer'}` — the identical envelope. Attaching any object replaces what the document
already holds under that id, so re-rendering a datum is one write and one attach, never a duplicate. The target
may still be detached when children are inserted into it: the actor resolves the object, not a lookup by id, so
a card can be filled before it holds anything in the document.

**Order.** Insertion order is creation order is DOM order. The block compiler orchestrates with the render
actor: the first element in the array becomes the first child. There is no index argument and no sibling
argument, because a pipeline's order is already its sequence.

**Renaming.** Because a chain usually inserts several groups, the ids that come out of `insertelement` are
folded through an `fn` block into the names the consumer wants. That is the mechanism the law already assumes:
outputs are the only carrier.

## 5 — Arrangement is not composition

Objects carry `x`, `y`, `width`, `height` and `overlap` as their own properties; **what those mean is decided when
the object is inserted** (§5b), never while it is detached. Nothing here implies an ASCII design.
`asciilayout`, `layoutrectify` and the responsive engine act **on** composed objects as separate passes and are
optional: a design with no `asciilayout` is a valid design. A card's contract must not mention a design, and no
block in this document requires one.

## 5b — Emptiness and geometry

* An empty board, card or modal content box is valid: it renders nothing until something is inserted.
  `insertelement` with an empty array reports `applied: 0` and no refusal.
* `x`, `y`, `width` and `height` are optional on all three. Omitted, the object fits its content and its container;
  supplied, they are honoured exactly (numbers become `px`, strings are used as given). Absence is never an error.
* **Production gives the object its size; insertion decides its place.** The two are different seams on purpose:
  while an object is detached it has no container, and a position is a relationship — so no position question is
  answerable, or asked, at build.
  * *Production* (`COMPGEOATTRS` + `COMPMARKUP`, `js/actors/composition.js`): declared `width`/`height` become
    styles on the built element. A `board` carries `role="group"`, `data-kind="board"`, `box-sizing: border-box`,
    and `position: relative` so it is the containing block its children are placed against; a `card` carries
    `data-kind="card"`. Nothing in production reads `x`/`y`.
  * *Insertion* (`COMPPLACEONINSERT` + `COMPCONTEXT`, same file, in the render actor): when an entry is appended,
    its envelope's `place` is honoured against the target that now holds it. When a `board` is inserted inside
    another container (not `#shellroot` or `document.body`), it is marked `data-subboard="true"`. With `x` and/or
    `y` given the object becomes the explicit drawable it was declared as — `position: relative`, its
    `left`/`top` written as the offset from the measured flow slot to the declared target (`overlap` relevant).
    Drawn objects are never `absolute`; that scheme belongs to overlays (modals) alone.
    **Without `x`/`y`**: a `board` (or sub-board) fills its parent (`width: 100%` when no width was declared); a
    `card` or element defaults to centred flow (`margin-left/right: auto`, `width: fit-content` when no width
    was declared, and inline kinds made `block`). A target that is not yet a positioning context is made one
    (`COMPCONTEXT`). A modal host is exempt from the centring case: it covers the viewport and centres its plate
    by its own kind-fixed behaviour; `x`/`y` on a modal offset the host.
  * Observed on `docs/example/compose/`: a board declared `420×320` measures `420px × 320px` and, having no `x`/`y`,
    sits **centred** in `#shellroot`; a card declared `x: 24, y: 24, width: 340` measures `absolute` at `24px/24px`,
    `340px` wide, because its coordinates say it is a drawable object; the title, labels and controls inserted into
    the card content box carry no coordinates and are centred in the plate's flow.
* **`overlap` belongs to the drawable case.** It is a property of embeddable/drawable objects — meaningful when the
  object declares `x`/`y`, where it answers whether the placed object may overlap its siblings. It is not a style:
  it rides on the envelope for the arrangement passes to read, and the richer overlap language (`'ban' | 'allow'`,
  `overlapallow`) stays where it already lives — in `layoutrules`, whose job is relations between two rects.

## 6 — Migration of what exists

| today | becomes |
|---|---|
| `panel` | `board` |
| drawn card boxes written by `writer` blocks | `card` blocks, with `writer`s filling them |
| `modalform` plates with `spec.fields` | `modal` plus `maketitle` / `makelabel` / `makeinput` / `makeselect` / `makebutton` composed and inserted |
| `closeon: ['close']` and the application's close stages | nothing: exits are fixed, and `open`/`close` outputs do the rest |
| the plate visibility rules (`display`, `opacity`, `pointer-events`, `aria-hidden`) and the per-plate re-fit passes | deleted; the surface owns visibility and geometry |
| field ids written into the form by the handler | ids produced by the element blocks and chained through `insertelement` |
| `cardanimation` / `modalanimation` building their own host, board and card | `makeanimation` composed by `insertelement` into a card, board or modal |
| `animationupdate` as a block kind | the `<name>update` callable on the animation object; its patch fields become that callable's arguments, and the kind is deleted |

## 7 — Open, and deliberately not invented here

1. **Settled 2026-12-25 (user):** a modal is viewport-level and centres its plate by kind-fixed behaviour; sizing
   is expressed by the object's own `width`/`height` (honoured at production), and placement by `x`/`y`
   (honoured **at insertion**, §5b). There is no measure-before-insert problem because no position is decided
   before insertion exists.
2. **Settled 2026-12-25 (user):** `overlap` is a single 0/1 flag on the envelope and it belongs to the
   embeddable/drawable case — it is meaningful when the object declares `x`/`y`. The richer form
   (`'ban' | 'allow'`, `overlapallow`) stays in `layoutrules`, which is about relations between two rects;
   putting it on the object would create a second authority for one fact.
3. Closed by removing the problem: there is no object store. `insertelement` receives the objects themselves,
   so nothing is parked under an id waiting to be found, and a built-but-never-inserted object is simply an
   unused value that the pipeline drops. Attachment state is read from the document, not from a shadow map.
4. Resolved: there is no `card` container kind. A card is an object built by `makecard` and attached by
   `insertelement`, which is what makes card-in-card and card-in-modal the same operation.
5. Answered: `update` restarts a run whose phase is not `run`. The graphic path applies it
   (`GRAPHICDISPATCH`, `js/actors/renderactorhandlers.js`), and because nothing marks a run `stopped`, the phases a restart can
   meet are `complete`, `timeout`, `ended`, `detached` and `retired` — all of them restart, because the author
   asked for a patch and an ended run has nothing left to preserve. A run whose object is gone does not restart:
   the phase comes back `absent`.
6. Answered by measurement: `autostart` is honoured, and a run in a hidden modal ticks at its own interval and
   stops the moment its object leaves the document. Nothing defers, because deferring needs a surface to ask, and
   a composed animation has none — the object either has a place in the document or it is not attached yet.
7. Answered in code: no. `COMPCHECKTARGETS` (`js/actors/composition.js`) compares every pose target against
   the object id and `<name>motionids` and refuses the rest, naming the ids the graphic does offer. Proven on
   `docs/example/compose/`: a motion aimed at `card-title` comes back `composition-motion-target`.

Items 1 and 2 are settled as recorded there; §5b is the mechanism.

## 8 — Verification plan for phase 2

1. `docs/example/` gains one composed card and one modal driven through `open`/`close` from the report, run in
   Chromium with zero page errors and zero contract faults.
2. Done, and observed in Chromium on `docs/example/compose/` (0 page errors):
   * four animations — a `spin` (desugared, origin defaulted to the object id, `autostart` true), a states-based
     opacity fade (`autostart` false), a native `pulse`, and a gated one whose condition is false;
   * `started: ['skyglyph','pulseglyph']` — insertion began the two unguarded runs and skipped the gated one;
   * poses advanced without a stage ticking them: `rotate(204deg) → rotate(325.8deg)` across 600 ms, tick counts
     climbing `45 → 71`, pulse opacity `0.96 → 0.92`;
   * the explicit `<name>start()` reported `{phase:'run',ticks:1}`, `<name>update({interval:40})` reported the new
     interval, and the non-looping run reached `complete` then `retired` after its dwell;
   * eleven compiler refusals reported their kinds — `composition-shape`, `composition-kind`, `composition-build`,
     `composition-motion`, `composition-argument`, `composition-motion-target` — and the card stayed intact.
3. The structure and purity gate learns the new kinds: every output consumed is declared by a block, no callable
   is invented outside a block, no element id is reconstructed by string, no `animationupdate` block is authored,
   and no `aria-*` or `display` is written by an application onto a modal surface.
4. Only then astro migrates: five plates to modals with composed content, the board and nine cards to a board of
   cards and writers. Kitchen follows.
