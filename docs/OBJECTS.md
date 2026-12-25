# OBJECTS — surfaces, the draw write point, parentage, and what a bound object can do

Audience: anyone authoring a frontend that places elements. This file exists because the object block types
(`panel`, `pane`, `modalpanel`, `modalform`) share one binder and readers — including me — wrongly infer that they
therefore share placement, parenting and lifecycle semantics. They do not.

Citations were verified against this checkout on 2026-12-25 by reading
`js/parser.js`, `js/factory/design.js`, `js/actors/drawing.js`, `js/actors/renderactorhandlers.js`,
`js/actors/renderactors.js`, `js/actors/renderactor.js`. Where a symbol is cited, the symbol exists; the older
`js/factory/*.js` names used elsewhere in `docs/` are historical and resolve here:
`blockcompilersblocks.js` → `js/parser.js`, `blockcompilers.js` → `js/parser.js`, `fnblock.js` → `js/parser.js`,
`pipelinecompilers.js` → `js/parser.js`, `mailboxconfig.js` → `js/actors/mailactor.js`.

## 1 — The binder is shared; nothing else is

```js
var compilepanelblock      = OBJCOMPILER('PANELBUILD', 'panel');       // parser.js:7489
var compilepaneblock       = OBJCOMPILER('PANEBUILD', 'pane');         // :7490
var compilemodalpanelblock = OBJCOMPILER('MODALPANEL', 'modalpanel');  // :7491
var compilemodalformblock  = OBJCOMPILER('MODALFORM', 'modalform');    // :7492
```

each registered with `objectblock(kind, ['command'], {command:'object'}, compile…)` (`:7494-7497`), and
`OBJCOMPILER` returns `OBJBIND(KIND, TYPE, …)` (`:7481-7487`). `OBJBIND` does exactly three things (`:7455-7485`):

1. `OBJNAME(PROPS, SIG, ID, env)` (`:7308-7328`) — `objectname` must be a non-empty string, must be one of the
   block's declared `outputs`, and must not already be bound in the environment.
2. `OBJPAYLOAD(ID, PROPS, SIG, env)` (`:7252-7278`) — builds the message members; `ID` is the **block id**.
3. `OBJSEND(TYPE, PAYLOAD)` (`:7280-7301`) — sends **that block kind's own message type** and awaits `DOMRESULT`.

So a `modalform` block sends `MODALFORM`. It never sends `PANELBUILD`, and a `panel` block never sends
`MODALPANEL`. Reading one kind's handler tells you nothing about another's.

## 2 — Where an element is actually written

`DRAWOBJECTS(RECORDS)` (`drawing.js:173-178`) is the internal entry used by the object handlers:

```js
return DRAWREGISTER(RECORDS, DRAWWALK(RECORDS, 0, document.body, []), false);   // drawing.js:177
```

The walk root is **`document.body`, hardcoded**. The public `DRAW` message is different:
`RENDERHANDLER_DRAW` honours `ARGS.ROOT` (`renderactorhandlers.js:378-390`), and that is what
`asciilayout draw: true` uses (`parser.js:8543`, `ASCIISEND('DRAW', {OBJECTS, ROOT})`).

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
`DRAWHONOURS(ID, PANELID)` reads it back (`:211-217`). That registry is what makes drawn geometry authoritative:
the generic fitter refuses to resize an element that has a drawn record (`renderactor.js:371-373`,
`REASON: 'drawn-geometry'`), and the panel placer leaves honoured children alone rather than restacking them
(`drawing.js:278-302`).

## 3 — Parentage, per kind (this is the table people need)

| kind | host / container | is `ARGS.PARENT` honoured? | evidence |
|---|---|---|---|
| `panel` | `<blockid>-panel` | **yes** — resolved, refused with `SKIPPEDELEMENT` when absent, passed to `OBJENSURE` *and* written into the record | `drawing.js:536-541`, `:552` |
| `pane` | `<blockid>-pane` inside its panel | **yes** — `OBJENSURE(PANEID,'div',PANELID)`, record `PARENT: PANELID` | `:566-569`, `:588`, `:595` |
| `modalpanel` | `<id>-host`, `<id>-panel`, `<id>-backdrop` | host: **no** (`OBJENSURE(HOSTID,'div')`); the panel is then moved **into the host**, overriding any parentage it got from PANELBUILD | `:1005-1011` |
| `modalform` | `<id>-host`, `-backdrop`, `-form`, `-close`, `-status`, `-field-<n>` | host: **no** (`:1096`); form/close/status nest inside the host (records carry `PARENT: HOSTID` at `:1117`, `:1119`, `:1120`, `:1146`, `:1151`, `:1153`) | `:1068-1268` |

The important consequence, stated plainly because it surprises everyone once:

> **A modal host is a child of `document.body`. It is a sibling of the application root, not inside it.**

`MODALFORMTYPE` declares `PARENT` (`drawing.js:37`) and `OBJPAYLOAD` will send it (`parser.js:7274`), but
`RENDERHANDLER_MODALFORM` does not read it, and the host record carries no `PARENT`
(`drawing.js:1116`, `:1149`). Setting `parent` on a `modalform` block is therefore a no-op today.

That single fact explains three behaviours that look unrelated:

* **Styles do not reach plates.** `color`, `font-family`, `font-size`, `line-height` written on the app root are
  inline, and inline styles only inherit *downward*. A body-level host does not inherit them, so plate content
  renders at UA defaults until rules are applied **to that host**.
* **Sheets do not place plates.** `asciilayout`/`panelayout` arrange children of the drawn subject; a plate is not
  in that subtree.
* **`inert` targets the scaffold, not the overlay.** `MODALCLOSE` clears `inert` from `#shellroot`
  (`drawing.js:507-510`) and `RENDERHANDLER_MODALFORM` sets it there by default (`:1087-1094`) — a relationship
  that only makes sense because the overlay sits *outside* the scaffold.

## 4 — What the bound object is, and which verbs it has

`OBJHANDLE` builds a reflective object (`parser.js:7363-7383`) seeded from the reply (`OBJSEED`, `:7344-7361`);
`modalform` replies additionally bind `parts/fieldids/elementids/elements/fields/labels/rows/*element/formid`
(`:7365-7381`). `OBJOUT` (`:7385-7433`) writes them into the pipeline environment; the keys are derived from
`objectname`, e.g. with `objectname: 'boardsurface'`:

| emitted key | value |
|---|---|
| `boardsurface` | the reflective object |
| `boardsurfaceid` / `modalformid` | the **block id** |
| `boardsurfaceelement` / `modalformelement` | a string id, chosen in order: `PANEID` → `PARTS.panel` → `PANELID` → `PARTS.host` (`:7390`) |
| `boardsurfaceformid`, `boardsurfacetitleid` | modalform only (`:7402-7403`, `:7416-7417`) |
| `modalparts` | `{host, backdrop, close, form, status}` — **shared key, last block wins** (`:7400`) |
| `boardsurfacehostelement`, `…formelement`, `…statuselement`, `…closeelement`, `…backdropelement` | element references (`:7410-7414`) |
| `boardsurfacedom`, `modalfomdom`/`modalformdom` | live element fetched by `GETELEMENT` (`OBJLIVE`, `:7435-7453`) |

So the surface ids a later block needs are **chain values**, obtainable as declared inputs — nothing has to spell
`plateauth-host`. Conversely `modalparts` is not per-object and cannot identify a specific plate.

Verbs come from a capability table (`design.js:481-487`):

```
panel, pane     insert remove removeByTag relayout setOptions getOptions setLayout reflect settle describe
modalpanel      … the above + open close
modal           remove removeByTag relayout reflect settle describe
modalform       ← absent from the table, so REFLECTIVEHAS(KIND, verb) is false for every verb (:489-498)
```

Every verb composes a message: `REFLECTIVESEND(OBJECT, ACTION, PAYLOAD)` (`design.js:547-558`) calls
`OBJECT.send`, which is `OBJSENDER(ID, KIND)` (`parser.js:7330-7342`), and that sender chooses only two message
types: `PANELMEASURE` for `MEASURE`/`GETLAYOUT`, otherwise **`PANELEDIT`**. `RENDERHANDLER_PANELEDIT`
(`drawing.js:786-939`) implements `MEASURE`, `INSERT`, `REMOVE`, `REMOVETAG`, `LAYOUT`, `OPTIONS` and ends with
`{ERROR: '[PANEL] unknown ACTION: <ACTION>'}` (`:939`).

Therefore, observed rather than intended:

* a `panel`/`pane` object is genuinely live — `insert`, `setLayout`, `reflect`, `settle` all route correctly;
* a `modalpanel` object advertises `open`/`close` (`design.js:888-897`) but those actions arrive at `PANELEDIT`,
  which does not implement them, so the reply is an error rather than a state change — `RENDERHANDLER_MODALPANEL`
  *does* implement `OPEN`/`CLOSE` (`drawing.js:990-1003`), including `MODALCENTRE`, the layer redraw, `aria-hidden`,
  focus and the `modalclose` event, but nothing routes to it from the object;
* a `modalform` object carries data and no verbs.

## 5 — Refresh, never rebuild

`OBJNAME` refuses a second binding of the same `objectname` for the program's lifetime
(`parser.js:7322-7326`): *"one block binds an object for the program lifetime; refresh it with ledger-driven
blocks (writers, styles, sheets) instead of a second binding"*. This is not bookkeeping. A second `MODALFORM`
message clears the old surfaces — `MODALPRUNE(ID)` and `OBJCLEAR` of form/close/status/host/backdrop
(`drawing.js:1079-1084`) — and `OBJCLEAR` also calls `DRAWRELEASE(ID)` (`:108-115`), dropping the drawn records.
The focus trap (`:1210-1223`) and the close/backdrop/escape listeners (`:1196-1203`) die with those nodes.

The refresh channels that work today are the DOM verbs (`setvalue`, `setstyle`, `setattr`, `property`,
`sethtml`, `rewritestyleattrs`, `consolidatestyles`, `relayout`) and, for the panel family, the object verbs.
`MODALCLOSE` returns its own hide list as `[{selector:'#<host>', style:{display:'none'}}, …]`
(`drawing.js:488-492`) — note that is a **different shape** from the styler's rules (`STYLE-WALKER.md`), so it is
not directly feedable to `rewritestyleattrs`.

## 6 — Geometry and re-fitting: three owners, pick one per element

1. **Drawn sheets** — `asciilayout` with `draw: true` sends `DRAW` with an explicit root (`parser.js:8543`);
   `cells` accepts `mincellwidth`, `mincellheight`, `maxcells`, `chainlimit`, `rectify: 'label' | 'container'`,
   `requireclosed` (`ascii.js:23-30`, `:611-612`); `maxcells` bounds the grid *area* (width × height of the
   drawing), not a box count (`:646-648`).
2. **The panel engine** — `design.js:5-470` ranks `stack | split | grid-2 | grid-3 | sidebar` from measured
   content with hysteresis; driven through `PANELMEASURE`/`PANELEDIT` (`drawing.js:753-775`, `:786-938`) and
   `PANELPLACEALL` (`:265-331`).
3. **The generic fitter** — `RELAYOUTPASS` (`renderactor.js:423-524`), reachable as the `relayout` command
   (`renderactors.js:46`, handler `renderactor.js:584-597`) with props `id | options | viewport`; it measures any
   element subtree and runs `overflow → overlay → overlap → spacing → scrollability → legibility → focus`
   (`:264-274`), keeping a change only if utilisation gains `mingain` (default 200) and no new violation appears
   (`:385-390`), and never touching drawn geometry (`:371-373`).

After **every** DOM-touching message the render actor schedules a pass automatically:
`RELAYOUTTRIGGERTYPES` includes `HTML`, `SETHTML`, `SETSTYLE`, `SETVALUE`, `REWRITESTYLEATTRS`, `PANELBUILD`,
`PANEBUILD`, `MODALFORM`, `CANONICAL`, the `OPTIMIZE*` and the `CORRECT*` (`renderactor.js:4-14`), and
`RENDERRELAYOUTAFTER` (`:543-560`) is registered as a post-hook (`:612`). **The scheduled root is
`MESSAGE.ID || 'body'`** (`:554`) — so when the last message in a chain named a leaf element, the surface around
it is never examined, and a chain that changed a whole surface should end with an explicit `relayout` on that
surface's id. `RENDERRELAYOUTWATCH` also listens for `resize`/`orientationchange` itself with 8px hysteresis
(`:562-576`), so a consumer does not need a timer to re-fit on viewport change.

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

`escapehtml` **is** available, because escaping is not a host operation: it is a registered framework block
(`js/core.js:2146`), so a `writer` body that composes markup escapes through the framework's own name instead of
writing a helper of its own. It stringifies a number and returns `''` only for `null`, `undefined` and booleans
(`js/core.js:56`). `docs/BLOCK-CONTRACTS.md` §FRAMEWORK BLOCKS lists everything registered.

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
