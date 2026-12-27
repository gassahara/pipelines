# OBJECTS — surfaces, the draw write point, parentage, and what an object can do

> **Rewritten 2026-12-25 after the retirement.** The bound object block types `board`, `card`, `modalpanel`,
> `modalform` and the animation kinds `cardanimation`/`modalanimation`/`animationupdate` **no longer exist**, and
> with them went their binder (`OBJCOMPILER`/`OBJBIND`/`OBJPAYLOAD`/`OBJSEND`/`OBJOUT`/`OBJLIVE`/`OBJSENDER`),
> their messages (`BOARDBUILD`, `CARDBUILD`, `MODALBOARD`, `MODALFORM`, `BOARDEDIT`, `BOARDMEASURE`,
> `MODALANIMATE`, `CARDANIMATE`), their surface records (`BOARDSURFACES`, `BOARDROOTS`, `BOARDPLACEMENTS`,
> `MODALRECORDS`), the animation-surface builder and the `REFLECTIVE*` object family. A section below that describes
> any of them is a record of removed code, not a contract. **What exists is in `docs/COMPOSITION.md`:** element
> blocks and writers produce objects, `insertelement` puts objects into containers, `domquery boardof` turns a page
> element into a board, and the framework creates `#shellroot` at boot.

Audience: anyone authoring a frontend that places elements. What remains in this file is the part that composition
still depends on and that no other document covers: the single draw write point, how parentage is decided there, and
how the layout/legibility passes read what was drawn.

Sections §1–§4 below keep their original numbering because other documents cite them by number; §1 and §3 describe
deleted machinery and are marked as such.

## 1 — DELETED: the shared binder

The four object kinds once shared `OBJCOMPILER`, which did three things: `OBJNAME` (an `objectname` that had to be a
declared, unbound output), `OBJPAYLOAD` (message members, with `ID` taken from the **block id**), and `OBJSEND` (that
kind's own message type, awaiting `DOMRESULT`). Sharing a binder was never sharing semantics, and reading one kind's
handler told you nothing about another's — the confusion this file was written against.

Composition replaced it: every element block goes through `COMPELEMENTCOMPILER`, every producer publishes the same
envelope `{id, html, element, kind, shape}`, and there is exactly one effect message for putting objects into
containers (`ELEMENTINSERT`). `objectname` must still be a declared output, enforced by `COMPNAME`.

## 2 — Where an element is actually written

`DRAWOBJECTS(RECORDS)` (`js/actors/drawing.js`) is the internal entry used by the ASCII layout pass:

```js
return DRAWREGISTER(RECORDS, DRAWWALK(RECORDS, 0, document.body, []), false);
```

The walk root is **`document.body`, hardcoded** — a record without a live parent is placed against the body, which is
why the shell matters (§5). The public `DRAW` message is different: `RENDERHANDLER_DRAW` honours `ARGS.ROOT`, and
that is what `asciilayout draw: true` uses (`ASCIISEND('DRAW', {OBJECTS, ROOT})`).

`DRAWENSURE(RECORD, ROOT)` decides parentage (`renderactorhandlers.js:290-308`):

```js
var PARENT = ROOT;
if (typeof RECORD.PARENT === 'string' && RECORD.PARENT.length > 0) {
  PARENT = document.getElementById(RECORD.PARENT) || ROOT;
}
if (PARENT === EL || EL.contains(PARENT)) return EL;
if (EL.parentNode !== PARENT) PARENT.appendChild(EL);
```

Two consequences that are easy to miss: parentage is a property of the **record**, not of the caller; and because
an existing element is re-homed when its parent differs, creating an element somewhere else does not survive a
later draw of a record that names a different parent (or none).

`DRAWWRITE(EL, RECORD)` (`:310-367`) is the single write point. It applies the WCAG floors at the seam
(`wcagtargetfloor` for target size, `wcagfacts().TEXTMINPX` for font, `wcpairtheory` for a colour pair that fails
its contrast floor) and records each adjustment as a witness in `ENTRY.WCAG`. Content is written last:

```js
if (Object.prototype.hasOwnProperty.call(RECORD, 'CONTENT')) {
  EL.innerHTML = (typeof RECORD.CONTENT === 'string') ? RECORD.CONTENT : '';   // :357-359
}
```

`DRAWREGISTER` stores geometry in `DRAWNGEOMETRY` with its `PARENT` (`drawing.js:199-204`), and
`DRAWHONOURS(ID, BOARDID)` reads it back (`:211-217`). That registry is what makes drawn geometry authoritative:
the generic fitter refuses to resize an element that has a drawn record (`renderactor.js:371-373`,
`REASON: 'drawn-geometry'`), and the board placer leaves honoured children alone rather than restacking them
(`drawing.js:278-302`).

## 3 — Parentage: the shell is the sibling relation, and it is now structural

The retired kinds each resolved parentage differently, and two of them ignored `ARGS.PARENT` entirely:
`modalpanel`/`modalform` created their host with `OBJENSURE(HOSTID,'div')` — no parent — so the host landed as a
child of `document.body`, and the declared `PARENT` member was sent but never read. That produced the fact this
section existed to record:

> **A plate is a child of the shell, which is a sibling of the application root — never inside the root.**

Composition makes that structural instead of accidental. `ENSURESHELL` (`js/bootloader.js`) creates
`<div id="shellroot">` immediately after `#approot` at boot; the app's root boards and every plate are inserted into
`#shellroot` (`docs/COMPOSITION.md` §2). There is no `parent` argument to honour or ignore, because objects do not
place themselves — `insertelement` does, against a container object.

Three consequences follow exactly as before, and now fall out of the tree shape rather than a bug:

* **Styles do not reach plates** unless rules are applied to the shell or the plate: inline styles inherit downward
  only, and the shell is not a descendant of `#approot`. A palette or sheet that must affect plates targets
  `#shellroot` (or the plate ids) — the styler's own targets, not the app root.
* **Sheets do not place plates.** `asciilayout`/`boardlayout` arrange children of the drawn subject; a plate is not in
  that subtree unless the sheet says so explicitly.
* **`inert` targets the scaffold, not the overlay.** `COMPHIDE` counts open plates and sets `inert` on the element
  `COMPBODYID` resolves — `#shellroot` when it exists, `#approot` otherwise — which is only meaningful because
  the overlay and the scaffold are siblings.

## 4 — What the bound object is, and which verbs it has

`OBJHANDLE` builds a reflective object (`parser.js:7363-7383`) seeded from the reply (`OBJSEED`, `:7344-7361`);
## 4 — DELETED: bound objects and their verbs

The reflective object was the second half of the retired design: `OBJHANDLE` built it from the reply, `OBJOUT` wrote
its derived keys into the environment, and a capability table (`design.js`) decided which verbs each kind advertised.
Every verb composed a message through one sender that chose only two message types. Observed rather than intended,
and the reason the whole family is gone:

* a `board`/`card` object was genuinely live — `insert`, `setLayout`, `reflect`, `settle` routed correctly;
* a `modalpanel` object **advertised** `open`/`close` but the sender routed them to the card handler, which does not
  implement them, so the reply was an error rather than a state change — even though the modal handler *did*
  implement `OPEN`/`CLOSE`, including centring, layer redraw, `aria-hidden`, focus and the close event;
* a `modalform` object was absent from the capability table, so no verb was ever allowed on it;
* the derived key `modalparts` was **shared across blocks**, so the last plate built overwrote the previous one's —
  the worst kind of backchannel, because it looked like a per-object output.

The lesson stands even though the machinery does not: **an advertised capability that no route implements is a bug
with extra steps**, and an output key that is not per-object is a shared global. Composition replaces all of it:

| retired | now |
|---|---|
| verbs on a bound object (`insert`, `remove`, `relayout`, `setOptions`, `setLayout`, `reflect`, `settle`, `describe`, `open`, `close`) | block kinds and callables: `insertelement` for containment, `<name>open`/`<name>close`/`<name>shown` for a plate, `<name>start`/`<name>update` for a run |
| `objectname` + derived keys (`…id`, `…element`, `…host`, `…parts`, `…dom`) | the one envelope published as `<name>`, `<name>id`, `<name>html` — every name a consumer reads is a declared output (`docs/COMPOSITION.md` §3) |
| ids reconstructed from a suffix convention (`plateauth-host`) | ids come from the object: minted by `COMPID`, stamped by the actor, published in the outputs |
| a shared `modalparts` key | per-object outputs; two plates declare two objectnames |

## 5 — Refresh, never rebuild

Composition refreshes through the same two operations it uses to place: a writer re-produces the object for a datum,
and `insertelement` attaches it, replacing whatever the document holds under that id (the carrier reports it in
`replaced`). Nothing deletes a container to recreate it — the retired surface builder did exactly that, deleting an
existing host before rebuilding, which is why re-running a stage could destroy elements another block had composed.

`OBJNAME` refuses a second binding of the same `objectname` for the program's lifetime
(`parser.js:7322-7326`): *"one block binds an object for the program lifetime; refresh it with ledger-driven
blocks (writers, styles, sheets) instead of a second binding"*. This is not bookkeeping. A second `MODALFORM`
message clears the old surfaces — `MODALPRUNE(ID)` and `OBJCLEAR` of form/close/status/host/backdrop
(`drawing.js:1079-1084`) — and `OBJCLEAR` also calls `DRAWRELEASE(ID)` (`:108-115`), dropping the drawn records.
The focus trap (`:1210-1223`) and the close/backdrop/escape listeners (`:1196-1203`) die with those nodes.

The refresh channels that work today are the DOM verbs (`setvalue`, `setstyle`, `setattr`, `property`,
`sethtml`, `rewritestyleattrs`, `consolidatestyles`, `relayout`) and, for the board family, the object verbs.
`MODALCLOSE` returns its own hide list as `[{selector:'#<host>', style:{display:'none'}}, …]`
(`drawing.js:488-492`) — note that is a **different shape** from the styler's rules (`STYLE-WALKER.md`), so it is
not directly feedable to `rewritestyleattrs`.

## 6 — Geometry and re-fitting: three owners, pick one per element

1. **Drawn sheets** — `asciilayout` with `draw: true` sends `DRAW` with an explicit root (`parser.js:8543`);
   `cells` accepts `mincellwidth`, `mincellheight`, `maxcells`, `chainlimit`, `rectify: 'label' | 'container'`,
   `requireclosed` (`ascii.js:23-30`, `:611-612`); `maxcells` bounds the grid *area* (width × height of the
   drawing), not a box count (`:646-648`).
2. **The board engine** — `design.js` ranks `stack | split | grid-2 | grid-3 | sidebar` from measured content with
   hysteresis, reached through the **`boardlayout` command in its `arrange` mode**
   (`DOMQUERYCOMMANDS.boardlayout` → `BOARDLAYOUT` → `RENDERHANDLER_BOARDLAYOUT` → `optimizerapply('boardorganizer')`
   in `js/actors/layoutengine.js`). It measures an element's flow children (content height included; absolute/fixed
   children are the drawable case and stay out of the census), applies the winner as CSS grid, and answers a
   `memory` record the next call passes back. The retired surface builders and
   `BOARDPLACEALL`/`BOARDREDRAW` that used to drive it are gone, and the engine survives them.
3. **The generic fitter** — `RELAYOUTPASS` (`js/actors/renderactor.js`), reachable as the `relayout` command with
   props `id | options | viewport`; it measures any element subtree and runs
   `overflow → overlay → overlap → spacing → scrollability → legibility → focus`, keeping a change only if utilisation
   gains `mingain` (default 200) and no new violation appears, and never touching drawn geometry.

After **every** DOM-touching message the render actor schedules a pass automatically. Read the current list rather
than trusting a count: `RELAYOUTTRIGGERTYPES` in `js/actors/renderactor.js` (`grep -n "RELAYOUTTRIGGERTYPES" -A 14
js/actors/renderactor.js`). It covers the writer paths (`HTML`, `SETHTML`), the style and correction passes
(`SETSTYLE`, `SETVALUE`, `REWRITESTYLEATTRS`, the `OPTIMIZE*` and `CORRECT*`), the composition paths
(`ELEMENTBUILD`, `ELEMENTINSERT`, `WRITERDETACH`) and the draw/board placement paths; the retired `BOARDBUILD`,
`CARDBUILD`, `MODALFORM` and `CANONICAL` entries left with their handlers. **The scheduled root is
`MESSAGE.ID || 'body'`** — so when the last message in a chain named a leaf element, the surface around
it is never examined, and a chain that changed a whole surface should end with an explicit `relayout` on that
surface's id. `RENDERRELAYOUTWATCH` also listens for `resize`/`orientationchange` itself with 8px hysteresis,
so a consumer does not need a timer to re-fit on viewport change.

## 7 — Monitored variables: the value contract

The compiler writes a watched slot only for a literal `true`:

```js
if (MONSTACK[WNAME] === true && typeof exchange === 'function') {
  var WXWANT = mapped[WNAME] === true;                    // parser.js:3902-3903
  execenv[WNAME] = false;                                  // :3905 — the pipeline keeps false
```

and the monitor tests the same strict equality, clears both the `WATCH.<pipeline>.<var>` slot and the
`PIPELINES.<pipeline>.<var>` copy, read-back-confirms, then fires (`renderactors.js:657`, `:663-670`). A numeric
`1` is therefore not a pulse. Flags that are *not* monitored follow the authored standard in
`BLOCK-CONTRACTS.md` (number 0/1); a watched cue is `boolean` because the framework contract is
`=== true` — that is a framework-owned exception, not a licence to author booleans elsewhere.

## 8 — Closures in block bodies

`analyzefnblock` whitelists a fixed set of globals (`parser.js:2112`) —
`console window document globalThis Math JSON Object Array String Number Boolean Promise Date RegExp Error
parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent` — plus registered framework block ids
(`:2115-2117`), declared inputs and deps. Anything else in a body is reported as an undeclared free identifier,
and the scan also rejects `document.` access inside `fn`/`writer` bodies and the words `this` / `arguments`
(`:2154`, `:1720`). Notably absent from the whitelist: `localStorage`, `sessionStorage`, `crypto`, `btoa`,
`TextEncoder`, `navigator`, `Intl`. Those belong in `io` blocks (not purity-scanned, one host
operation each) or in `domquery` commands, never in an `fn` body.

`escapehtml` is **not** available to a body: markup hygiene is not a body's job. The render actor normalises every
markup string at its write seam (`WRITEHYGIENE`, `js/actors/renderactorhandlers.js`), so a `writer` body returns
text and structure and the actor removes what must not render and escapes text on the way in. See
`docs/COMPOSITION.md` §3 and `docs/BLOCK-CONTRACTS.md` §WRITER MODES.

Because the scan is textual, **a body may not contain the substring `document.` or `.style` even in a comment or
a string** — and a rule table whose rows use a `style` key must be built without reading `row.style` inside an
`fn` body (count or select while constructing instead).

## 9 — No globals, no refs, no capsules for shared logic

`docs/PIPELINE-AUTHORING.md` requires blocks to be written inline at their site and forbids module-global
helpers that return blocks. The framework also offers `registerref` / `makeblockref` / `makestageref`
(advertised at `bootloader.js:326-330`, resolved at `parser.js:4000-4020` and `:5084-5097`), and
`fnencapsulation` capsules. Both are sharing devices: one definition steering many sites. `parser.js:4035-4036`
even resolves an unregistered `ref` through `window[block.ref]`. Consumers that want a readable pipeline author
blocks at their sites and move values through declared `inputs`/`outputs`; the framework's own callables
(animation `startname`) remain the exception where a contract demands one.

## 10 — Checklist before a chain that touches surfaces

1. Bind each object once, in a stage that runs before any cue can fire it.
2. Read the surface ids out of the bound object's outputs (`<name>element`, `<name>formid`); never reconstruct
   them by string concatenation, and never rely on `modalparts` for one specific plate.
3. Assume plates are outside the application root: style them explicitly, do not expect inheritance.
4. End a chain that changed a surface with `relayout` on that surface's id, because the automatic pass is rooted
   at the last message's id.
5. Never rebuild a modal to change its state; refresh with `setvalue` / `setstyle` / `setattr` /
   `rewritestyleattrs`, and read back with `verify*`/`checkfocusvisibility`.
6. Watch `TRANSFORMERS: 'refused'` in a modal reply (`drawing.js:1267`) — it means a transformer dropped one of
   the field ids the spec required.
