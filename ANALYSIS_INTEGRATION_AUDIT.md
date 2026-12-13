# ANALYSIS — INTEGRATION AUDIT: animation, container and writer producers

Status: analysis only. Nothing here is executed, and no source file is touched by this document.
Evidence: `js/factory/blockcompilerscontainers.js` (110 lines, read whole), `js/actors/renderactorhandlercontainers.js`
(lines 1-310 of 568), `js/factory/blockcompilersanimation.js`, `js/actors/renderactorhandleranimation.js`,
`js/actors/renderactor.js` (276 lines), `js/bootloader.js` manifest (71 entries), `js/actors/renderactorrelayout.js`
(triggers), plus the six documents landed in the previous cycle.

---

## 1 WHAT EXISTS — three producer families, three protocols

| family | blocks | message(s) | handler | returns |
|---|---|---|---|---|
| writer | `writer`, `html`, `setstyles`, `setattr` … | `RENDER`, `HTML`, `SETSTYLES`, `SETATTR`, `SETHTML` | `renderactorexec*.js` / `renderactorhandlersetters.js` | a reply record; the pipeline names the target id itself |
| container | `panelcontainer`, `panecontainer`, `modalform` | `PANELBUILD`, `PANEBUILD`, `MODALFORM` | `renderactorhandlercontainers.js` | `panelid`/`panelobject`/`panellayout`, `paneid`/`paneobject`/`panecontext`/`panecontent`/`panelayout`, `formid`/`formobject`/`modalparts` |
| animation (new) | `modalanimation`, `paneanimation`, `animationupdate` | `MODALANIMATE`, `PANEANIMATE` | `renderactorhandleranimation.js` | `<id>animation` (object) + starter under `startname` |

**Verified.** `blockcompilerscontainers.js:101-110` registers the three container blocks; the handler declares
`PANELBUILDTYPE`, `PANEBUILDTYPE`, `MODALFORMTYPE` (`renderactorhandlercontainers.js:1-40`) and keeps two
registries, `CONTAINERMODALS = {}` (42) and `CONTAINERPANELS = {}` (166).

**So the answer to "should pane, panel, animation also talk to renderactor?" is: pane and panel already do.**
The animation family is the odd one out, because it draws with its own builder (`ANIMATIONSURFACEBUILD`)
and never enters `CONTAINERPANELS`.

## 2 THE FIRST DEFECT — the animation surface is a foreign body

`ANIMATIONSURFACEBUILD` builds `-host`, `-panel`, `-pane`, `-status`, `-graphic`, `-text`, `-backdrop` with its
own style writes. Consequences, all of them real:

1. `CONTAINERDISTRIBUTE` (168-205) walks `PANEL.children` and reads `data-pane-span`; an animation pane
   carries no such attribute and no `PANELID`, so it is invisible to column distribution.
2. `CONTAINERPANELS` never learns about the surface, so any future panel-level operation (insert, remove,
   options) cannot see it.
3. `RELAYOUTTRIGGERTYPES` was extended to include `MODALANIMATE`/`PANEANIMATE` (I did that in the last
   cycle), so relayout does run — but over a subtree the panel does not own.
4. Two builders now exist for the same shapes. Every rule added to one drifts from the other.

**Proposal P22 (integration, not an addition).** The animation block *requires* a container: `parent` names a
panel id, or the block declares `panelcontainer`-style properties. `ANIMATIONSURFACEBUILD` is deleted; the
handler sends `PANEBUILD` (or `PANELBUILD` + `PANEBUILD` for the modal) and then decorates the returned pane
with `-status`/`-graphic` children. Animation becomes a *consumer* of the container protocol, one builder
file for both families.

## 3 THE SECOND DEFECT — everything returns data and nothing returns a handle

`CONTAINERPANELBIND` (57-66) returns `{ panelid, panelobject, panellayout }`. `panelobject` is
`{ id, shape, role, maxwidth, gap, height }` — a snapshot of decisions already taken. The same for
`paneobject`. There is no way to say "insert this", "remove those", "try another layout".

The animation family solved one instance of this with `startname`: a **declared output name** that carries a
**function** into `env`. That is the pattern to generalise, and it is already proven in-tree — the framework's
state sanitiser stringifies functions for *snapshots*, not for `env` (the animation condition already proves
`env` holds live functions).

**Proposal P23 (the handle).** Every producer block declares `handlename` (required, must appear in
`outputs`, duplicate binding refused — exactly the `startname` rule), and writes one handle object there:

```
env[handlename] = {
  object,          // the data-only record (same identity as env['<id>…object'])
  id,              // the root id
  insert,          // (entry) -> Promise<result>
  remove,          // (id) -> Promise<result>            one element, by id
  removeByTag,     // (tagname, options) -> Promise<result>  many, by tag
  relayout,        // (options) -> Promise<result>
  setOptions,      // (patch) -> Promise<result>
  getOptions       // () -> { available: [...], chosen: name }
}
```

The handle is a bag of functions, the object stays data-only, and the two never mix — which is the rule the
animation family already keeps (`startname` holds the function, `env['<id>animation']` holds the data).

## 4 THE THIRD DEFECT — layout is decided once and never offered

`CONTAINER SHAPEOF/HEIGHTOF/GROWOF` (126-151) pick **one** shape from content kind and parent width:
`drawing` + parent ≥ 640 → row, else column; height from intrinsic and viewport; grow only when the pane is
the sole child and does not scroll. That is a heuristic, not a layout system: no alternatives, no reasons, no
way to ask.

**Proposal P24 (three or more candidate layouts, ranked).** A pure function over measurements already
available:

```
CONTAINERCONTEXT (65-96) gives    VIEWPORT, SCREEN, DOCUMENT(SCROLLX/Y), PARENT{W,H}, PARENTROOTBOTTOM,
                                  PANEL{W,H}, SIBLINGS[..], SIBLINGCOUNT, SPACING, PANEMAXWIDTH, TOTALS
CONTAINERCONTENT (98-113) gives   INTRINSIC{W,H}, CENSUS{ELEMENTS,BUTTONS,TEXT,IMAGES,SCROLLCONTAINERS},
                                  SCROLLW/H, KIND ∈ {form, drawing, tabular, prose}
```

Candidates (at least three, always): `stack` (column), `split` (row), `grid-2`, `grid-3`, `masonry`
(columns by intrinsic height). Each scored by a total order over: does intrinsic width fit at this width
(hard), viewport coverage, scroll introduced (penalty), pane count fit per row, reading-order preservation
(hard), and content-kind affinity. The result is a ranked list with a reason string per candidate:

```
{ available: [ { name, score, columns, gap, height, reason }, … ], chosen }
```

`getOptions()` returns it; `setOptions({ name })` pins one; `relayout()` recomputes. **This is achievable**:
the measurements, the census and the distribution maths all exist; what is missing is the enumeration and
the scoring, which is one pure file with no DOM access.

## 5 WHAT IS ALREADY SOLVED AND SHOULD NOT BE REBUILT

| need | existing mechanism | note |
|---|---|---|
| insert a pane into a panel at a position | `PANEBUILD` with `PANELID`, `SIBLINGID`, `EXPECTFOLLOWING`, `SPAN`, `DISTRIBUTE` (handler 12-26) | insertion already exists; the handle only wraps it |
| columns and spans | `CONTAINERDISTRIBUTE` (168-205), `data-pane-span` | read back the width list |
| removal | `RENDER`/`REMOVE` with an id | no tag-name form exists — the one genuinely new message |
| relayout after a change | `RELAYOUTTRIGGERTYPES` + `RENDERRELAYOUTAFTER` + `RELAYOUTSCHEDULE` | coalesced already |
| events out of a panel | `CONTAINEREMIT` (241-256), CustomEvent bubbling | reuse for `panelinserted`/`panelremoved` |
| markup safety | `CONTAINERESCAPE` (265), `CONTAINERAPPLYTRANSFORMERS` (270) | reuse; do not write a second escaper |

**Proposal P25.** Removal by tag needs one new handler message, `PANELEDIT` with
`ACTION: 'REMOVE' | 'OPTIONS' | 'LAYOUT'`, because `REMOVE` takes a single id and the panel must refuse
removals that would destroy a registered surface (see C3 below).

## 6 CORRECTIONS TO YOUR PREMISE, STATED PLAINLY

- Panels and panes are **not** to be introduced; they exist. What is missing is their handle, their layout
  options and their integration with the animation family.
- `modalform` is a **form** modal, not a general modal panel. A modal that hosts arbitrary content and
  animates its status line does not exist as a container — the animation modal is currently the only one, and
  it is the foreign body of §2. A `modalpanel` is therefore a genuine gap, not a duplicate.
- "Objects addressable and easily integrated" is not a property of the objects; it is a property of the
  **protocol**. Adding functions to three families separately will re-create the drift. One handle contract,
  one message family, one builder.

## 7 COUNTEREXAMPLES AND HARD RULES

| id | counterexample | rule it forces |
|---|---|---|
| C1 | the animation builds `-pane`; a `panecontainer` in the same panel derives `-pane` too, from the same block id | one id namespace per block id; a collision is a refusal (`[CONTAINER] id "<id>" already taken`), never a silent overwrite |
| C2 | `insert` given a producer's object: cloning duplicates ids and timers | insert **moves** the existing node (appendChild semantics); a clone is refused |
| C3 | `removeByTag('div')` inside a panel deletes another producer's status element mid-animation | refuse a removal whose subtree holds a registered surface unless `force: true`; the refusal names both ids |
| C4 | relayout on every insertion → N passes per frame | one coalesced pass via `RELAYOUTSCHEDULE`; a panel never relayouts synchronously inside an insert |
| C5 | layout options returned as functions or nodes die in a snapshot | the option list is data only: name, numbers, reason strings |
| C6 | a grid that reorders visually but not in the DOM breaks reading order (WCAG 1.3.2) and focus order (2.4.3) | DOM order is the reading order; visual reordering is forbidden, so a layout may only change wrapping, width and gap |
| C7 | a `handlename` colliding with an existing env binding | refused, exactly as `startname` is |
| C8 | a panel inside a scrolled document deciding coverage from the viewport alone | context includes `DOCUMENT.SCROLLX/SCROLLY`, `PARENTROOTBOTTOM` and `PARENT{W,H}`; a candidate is scored on the parent box, not the viewport |

## 8 WHAT MUST BE BUILT, IF YOU ACCEPT §2-§5

| # | artifact | kind | why |
|---|---|---|---|
| 15 | `js/factory/panelheuristics.js` | new, pure | the candidate space, the scoring total order, reason strings, at least three candidates always |
| 16 | `js/factory/blockcompilershandles.js` | new | the handle contract: `handlename` required in `outputs`, duplicate refused, six functions, one builder per kind |
| 17 | `js/factory/blockcompilerscontainers.js` | change | declare `handlename`; adopt the handle; adopt `PANELEDIT` |
| 18 | `js/actors/renderactorhandlercontainers.js` | change | `PANELEDIT` (REMOVE by id, REMOVE by tag, OPTIONS, LAYOUT); surface registration so C3 can be enforced |
| 19 | `js/factory/blockcompilersanimation.js` + `js/actors/renderactorhandleranimation.js` | change | P22: build through `PANEBUILD`/`PANELBUILD`, delete `ANIMATIONSURFACEBUILD`, register the surface |
| 20 | `modalpanel` block | new | a content modal: `PANELBUILD` + `PANEBUILD` + open/close/backdrop, no form fields |
| 21 | `js/bootloader.js` | change | manifest rows for 15, 16, 20; container rows gain `requires` |
| 22-27 | documents | change | PANEL-BLOCKS.md new; DOMQUERY-COMMANDS §12; BLOCK-DISCIPLINE; PIPELINE-AUTHORING; framework-dev-ref; README |

## 9 ACCEPTANCE ROWS (to carry into the next mode, not verified here)

| # | claim | verdict |
|---|---|---|
| A1 | A pipeline that uses `writer` can insert the writer's output into a panel through the handle, without naming an internal element | unverified |
| A2 | `paneanimation` inside a panel participates in `CONTAINERDISTRIBUTE` (its `data-pane-span` is honoured) | unverified |
| A3 | Inserting a live animation surface into a panel does not restart it (`startedat`, `polls` unchanged) | unverified |
| A4 | `getOptions()` always returns at least three candidates with reasons, for every content kind | unverified |
| A5 | `removeByTag` refuses when the subtree holds a registered surface, and names both ids | unverified |
| A6 | Every handle function exists for panel, pane, modalpanel and animation, with identical names | unverified |
| A7 | No layout candidate reorders DOM nodes; only width, gap, wrap and height change | unverified |
| A8 | Every produced object is addressable by id from `env` alone, with no DOM lookup by the pipeline | unverified |

## 10 THE DIRECT ANSWER

Yes — it is achievable, and cheaper than it looks, because four of the six functions you named have a
mechanism already: `insert` is `PANEBUILD` with a sibling, `remove` by id is `REMOVE`, `relayout` is
`RELAYOUT`, `get/setOptions` is a pure function plus one message. The genuinely new work is (1) the candidate
layout enumeration with reasons, (2) `removeByTag` with the registered-surface guard, (3) the `modalpanel`
container, and (4) folding the animation surface onto the container builder so the two families stop diverging.

**Corrected in `ANALYSIS_REFLECTIVE_OBJECTS.md`.** The paragraph that stood here argued against putting the
functions on the object, on the ground that the state sanitiser would strip them. That reasoning was wrong for
this design: the pipeline never edits a DOM node, the object is a reflective surface over a live surface, and a
snapshot losing methods is a consequence to document, not a constraint to design around. The methods belong on
the object; the object is the identity the pipeline holds.
