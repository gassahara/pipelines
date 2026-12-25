# COMPOSITION — board, card, modal, and the element blocks

Draft for approval, 2026-12-25. This document replaces the `panel`/`pane`/`modalform` vocabulary in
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

Implemented additively in `js/actors/composition.js` (manifest row twelve, `js/bootloader.js`), leaving the old
kinds running: astro and the first example still boot with zero page errors and zero contract faults after the row
was added. The §1 deletions are therefore **not yet performed** — they land once both frontends migrate.

Verified 2026-12-25 on `docs/example/compose/` (`index.html`, `pipelines/compose.js`):

* board attached to `#approot`, card detached then inserted, card carries `left: 24px`, `top: 24px`,
  `width: 340px`, `role="group"`;
* card children in insertion order: `card-title`, `card-note`, `lat-label`, `latfield`, `systemfield`,
  `go-button`; the title made `H2` from `level: 2`, the label carries `for="latfield"`, the select has both
  options, the number input kept its value;
* modal host at `document.body` with `role="dialog"`, `aria-modal="true"`, backdrop inside the host, and the
  background inerted while open;
* `modal1open` / `modal1close` were called from `io` blocks, and pressing Escape hid the host
  (`display: none`, `aria-hidden="true"`) with no application handler involved;
* a second `insertelement` of the same objects reported six structured refusals,
  `{index, id, reason: "already attached to placecard"}`;
* children may be attached to a **detached** parent: `fillfields` nests eighteen labels and controls inside
  `site-fields` before that card is itself inserted, which is what makes composition order-free;
* the built objects stay in the object store and are marked attached — the store is not emptied by attachment, so
  "released again" is still an unanswered question (§7.3).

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

## 1 — What is deleted (deferred until the frontends migrate)

| removed | where it lives today |
|---|---|
| block kinds `panel`, `pane`, `modalpanel`, `modalform` | `objectblock` registrations, `js/parser.js:7494-7497` |
| messages `PANELBUILD`, `PANEBUILD`, `MODALPANEL`, `MODALFORM`, `PANELEDIT`, `PANELMEASURE` | `js/actors/drawing.js:530-1269` |
| registries `PANELPLACEMENTS`, `PANELROOTS`, `PANELSURFACES`, `MODALRECORDS`, id suffixes `-panel -pane -host -form -close -status -field-N` | `js/actors/drawing.js:40`, `:117-119` |
| the single catch-all verb route to `PANELEDIT` | `OBJSENDER`, `js/parser.js:7330-7342` |

`OBJSENDER` is the root of the conflations this design removes: it sends every verb of every kind to one
handler, which is why `open` and `close` never reached the code that implements them. Each kind gets its own
routing table entry.

## 2 — Containers

| block | arguments | outputs | notes |
|---|---|---|---|
| `board` | `objectname` (required, must be a declared output), `id?`, `parent?`, `viewport?`, `x?`, `y?`, `width?`, `height?` | the bound object, `<name>id`, `<name>element`, `<name>host`, `<name>parts` | the container of visible objects: **boards**, cards and writers |
| `card` | `objectname`, `id?`, `x?`, `y?`, `overlap?`, `width?`, `height?`, `label?` | the bound object, `<name>id`, `<name>element` | a placeable object. `x`, `y` and `overlap` are properties **of this block**, not of insertion |
| `modal` | `objectname`, `id?`, `open` (**required**), `parent?`, `viewport?`, `x?`, `y?`, `width?`, `height?` | the bound object, `<name>id`, `<name>element` (its content box), `<name>host`, `<name>parts`, and the callables `<name>open`, `<name>close`, `<name>shown` | a board that is modal |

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

`<name>open` and `<name>close` are outputs carrying callables, exactly as the animation blocks already do with
`startname` (`js/parser.js:7811-7816`, the precedent for a block whose output is a function). Consumers rename
through an `fn` block — `firstmodalclose`, `secondmodalclose` — because each block's output keys are fixed by
its own declaration.

## 3 — Element blocks (construction, no effect)

Every one builds **one detached object** and reports it. Nothing touches the DOM, so nothing can fail and
nothing reports a status.

| block | arguments | outputs |
|---|---|---|
| `makecard` | `id?`, `x?`, `y?`, `overlap?`, `width?`, `height?`, `label?` | `<name>` the built object, `<name>id` |
| `makebutton` | `id?`, `text`, `kind?`, `disabled?`, `group?` | `<name>` the built object, `<name>id`, `<name>html` |
| `maketext` | `id?`, `text` | `<name>`, `<name>id` → a paragraph |
| `maketitle` | `id?`, `level` (1, 2 or 3), `text` | `<name>`, `<name>id` → h1/h2/h3 |
| `makeinput` | `id?`, `type` (text, password, number, date, time, datetime-local), `name?`, `value?`, `inputmode?`, `step?`, `required?`, `autocomplete?` | `<name>` the built object, `<name>id`, `<name>html` |
| `makelabel` | `id?`, `text` | `<name>` the built object, `<name>id`, `<name>html` |
| `makeselect` | `id?`, `name?`, `options` (array of string or `{value, label}`), `value?` | `<name>` the built object, `<name>id`, `<name>html` |
| `makeanimation` | `id?`, `graphic` (svg markup), `motion`, `condition` `{fn, inputs}`, `interval?` 150, `timeout?`, `dwell?` 240, `span?`, `autostart` 1 | `<name>`, `<name>id`, `<name>start` (callable), `<name>update` (callable), `<name>motionids` |

### Animations

An animation is an element block like the others: it builds a detached object, it is inserted into a card, board
or modal by `insertelement`, and **it owns no surface**. That removes the part of today's behaviour that clashes
with composition — `ANIMATIONSURFACE` minting `<id>-host`, `<id>-panel`, `<id>-pane`, `<id>-graphic`,
`<id>-text`, `<id>-status` and **deleting an existing host before rebuilding**
(`js/actors/renderactorhandlers.js:1343-1357`). Attaching twice is a refusal naming the holder, so an animation
run can never destroy elements somebody else composed.

* **Callables.** Its outputs carry `start` and `update`, presence checked against the declared outputs exactly as
  `startname` is today (`js/parser.js:7585`), the runtime writing the functions into env (`:7811-7816`). A consumer
  renames them through an `fn` block like any other output. `update` takes the fields `animationupdate` patches
  today — `status`, `completion`, `motion`, `interval`, `timeout`, `dwell` (`js/parser.js:7838-7849`) — so that block
  kind disappears and the live-patch path keeps its caller: the handler's `ACTION: 'UPDATE'` branch
  (`js/actors/renderactorhandlers.js:1654-1677`) stays, reached through the object instead of through a second block.
  There is no `stop`: a run ends when its motion finishes without a loop, when `timeout` elapses, when `condition`
  stops holding, or when the container it was inserted into goes away.
* **`autostart` stays, default true, and it means insertion runs it.** Attaching an animation object starts the loop
  unless the object says otherwise. Consequence for `insertelement`: its status must report not only the attachments
  made but which children began running, so a chain can tell a silent attach from a live animation.
* **Motion targets only its own graphic.** Children of the graphic keep their framework-minted numbering, but the
  ids are reported in `<name>motionids` instead of being guessed from a pattern, so `motion.origin` refers to an
  id that came out of a block (`renderactorhandlers.js:1318-1326`).
* **`condition: {fn, inputs}` stays.** The predicate is a literal function inside the block's own arguments, in the
  same category as the `validate` a `captureerror` block is given (`js/parser.js:5673+`): it builds nothing,
  attaches nothing and hands nothing out, so it is not a factory. It may not be passed in as an input, stored in a
  module variable, or shared between blocks.
* **Unchanged.** Kinds `roll, spin, translate, dash, pulse, fade, colour, frames`; poses
  `ROTATE|TRANSLATE|OPACITY|DASH|FILL|FRAMES`; `interpolate` with easing; clocks `elapsed|time|date`; cadence 16 ms
  and dwell 240 (`design.js:903-943`). The actor ticks its own loop; a pipeline stage never drives frames.

Rules that follow from the law:

* **Ids are always returned.** `id` is an optional argument. When it is given, it is honoured; when it is absent,
  the framework mints `blockid + kind suffix` (`COMPID`, `js/actors/composition.js:57`). Either way the id lands in
  the outputs, next to the object and the html: `<name>`, `<name>id`, `<name>html`. `OBJECT.id` exists as a
  convenience, and relying on it instead of an output is the omission this design forbids.
* **The object is a built node, not a recipe.** `element` holds the detached node the actor built from `html`
  (`ELEMENTBUILD` → `RENDERHANDLER_ELEMENTBUILD`), with the id stamped by the actor. An element block and a
  detached writer therefore publish the *same* envelope, differing only in `kind`.
* **Escaping is the framework's, never a body's.** Text and attribute values are escaped in `COMPMARKUP`
  (`COMTESCAPE`), on the way to the build message. No consumer body concatenates a value into markup, so no
  consumer body needs an escape helper.
* **Types.** Every element block declares its own property types, so `level: 4`, `overlap: 'yes'`,
  `options: {a: 1}` or a missing `text` is refused at compile, before any message is sent.
* **No factory, no closure.** A block may not hand out a configured builder. If a value is needed by two
  consumers, one block produces it and both declare it as an input.

## 4 — `insertelement` (attachment, effectful)

| | |
|---|---|
| arguments | `target` — a **container object** from the chain (`kind ∈ card, board, modal`), `elements` — an **array of insertable objects** (`kind ∈ card, text, title, button, label, input, select, animation, writer`) |
| type checks | the compiler refuses a target whose `kind` is not a container and an array entry whose `kind` is not insertable, naming the index and the kind it got; the actor refuses an entry that is not a built object, so **ids are never passed in place of objects** |
| outputs | one carrier object, named by the block's single declared output (or `objectname`): `{applied, targetid, inserted, refused, started}` — `inserted` in the order given, `refused` naming index, id and reason, `started` the children whose animation began because of this insertion |
| effect | one message from the block compiler to the render actor; the actor attaches and returns what it did |
| refusal | an absent target, a non-object target, an array entry that is not a built object, or an element already attached → a structured refusal naming the index and the reason, never a silent partial attach |

Containment is uniform: a board into a board, cards into a board, cards into a modal, an element into a card.
The only difference is what kind the target object is, and the target validates it the same way.

A nested board is **one placeable unit** to its parent: the parent arranges the outer box, the inner board
arranges its own contents. Two boards never arrange the same children, and an element belongs to exactly one
container — re-inserting an attached object is a refusal naming the holder, not a move.

**Written objects are insertable too.** A `writer` block with `detached: true` publishes
`{id, html, element, kind: 'writer'}` — the identical envelope. Attaching any object replaces what the document
already holds under that id, so re-rendering a datum is one write and one attach, never a duplicate. The target
may still be detached when children are inserted into it: the actor resolves the object, not a lookup by id, so
a card can be filled before it is mounted.

**Order.** Insertion order is creation order is DOM order. The block compiler orchestrates with the render
actor: the first element in the array becomes the first child. There is no index argument and no sibling
argument, because a pipeline's order is already its sequence.

**Renaming.** Because a chain usually inserts several groups, the ids that come out of `insertelement` are
folded through an `fn` block into the names the consumer wants. That is the mechanism the law already assumes:
outputs are the only carrier.

## 5 — Arrangement is not composition

Cards declare `x`, `y` and `overlap`; boards and modals hold them. Nothing here implies a sheet.
`asciilayout`, `layoutrectify` and the responsive engine act **on** composed objects as separate passes and are
optional: a design with no `asciilayout` is a valid design. A card's contract must not mention a sheet, and no
block in this document requires one.

## 5b — Emptiness and geometry

* An empty board, card or modal content box is valid: it renders nothing until something is inserted.
  `insertelement` with an empty array reports `applied: 0` and no refusal.
* `x`, `y`, `width` and `height` are optional on all three. Omitted, the object fits its content and its container;
  supplied, they are honoured exactly (numbers become `px`, strings are used as given). Absence is never an error.

## 6 — Migration of what exists

| today | becomes |
|---|---|
| `boardpanel` | `board` |
| drawn card boxes written by `writer` blocks | `card` blocks, with `writer`s filling them |
| `modalform` plates with `spec.fields` | `modal` plus `maketitle` / `makelabel` / `makeinput` / `makeselect` / `makebutton` composed and inserted |
| `closeon: ['close']` and the application's close stages | nothing: exits are fixed, and `open`/`close` outputs do the rest |
| the plate visibility rules (`display`, `opacity`, `pointer-events`, `aria-hidden`) and the per-plate re-fit passes | deleted; the surface owns visibility and geometry |
| field ids written into the form by the handler | ids produced by the element blocks and chained through `insertelement` |
| `paneanimation` / `modalanimation` building their own host, panel and pane | `makeanimation` composed by `insertelement` into a card, board or modal |
| `animationupdate` as a block kind | the `<name>update` callable on the animation object; its patch fields become that callable's arguments, and the kind is deleted |

## 7 — Open, and deliberately not invented here

1. Partly open: a modal is viewport-level without `parent` and `position: relative` inside one with it. Its
   centring and sizing are not yet expressed, because the content is authored rather than generated, so the surface
   cannot measure a height before insertion.
2. Whether `overlap` is a single 0/1 flag or takes the richer form the layout rules already carry.
3. Closed by removing the problem: there is no object store. `insertelement` receives the objects themselves,
   so nothing is parked under an id waiting to be found, and a built-but-never-inserted object is simply an
   unused value that the pipeline drops. Attachment state is read from the document, not from a shadow map.
4. Resolved: there is no `card` container kind. A card is an object built by `makecard` and attached by
   `insertelement`, which is what makes card-in-card and card-in-modal the same operation.
5. Whether an `update` on a run that has already ended restarts it or refuses. Today the update path restarts
   whenever the phase is `stopped` or `complete` (`js/actors/renderactorhandlers.js:1676`), and with no `stop`
   callable nothing marks a phase `stopped` — so the rule needs stating rather than inheriting.
6. Whether an animation inserted into a modal that is not open starts anyway. Its loop would tick unseen at 16 ms
   per surface, so either insertion defers until the surface opens, or `autostart` is simply honoured and the
   cadence is accepted as cheap.
7. Whether `origin` may name a target outside the animation's own graphic. The motion grammar carries a per-command
   `target` field (`design.js:951-958`), and the graphic-only decision means such a target must be refused at
   compile, which is a rule to write down and test, not to leave implicit.

I will not answer these in code. They need your reading before phase 2 starts.

## 8 — Verification plan for phase 2

1. `docs/example/` gains one composed card and one modal driven through `open`/`close` from the report, run in
   Chromium with zero page errors and zero contract faults.
2. The example gains one `makeanimation` inserted into a card: `autostart` begins the run at insertion and
   `insertelement` reports it in `started`; poses advance on the actor's own cadence without a pipeline stage
   ticking them; `update` changes the graphic or the text of a live run; and removing the card ends the motion
   without leaving a timer running.
3. The structure and purity gate learns the new kinds: every output consumed is declared by a block, no callable
   is invented outside a block, no element id is reconstructed by string, no `animationupdate` block is authored,
   and no `aria-*` or `display` is written by an application onto a modal surface.
4. Only then astro migrates: five plates to modals with composed content, the board and nine cards to a board of
   cards and writers. Kitchen follows.
