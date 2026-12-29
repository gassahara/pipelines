# DEV-ACTORS-RENDER — render, styler, layout, event, card, and composition actors

DOM effects, styling, layout negotiation, event triggers, and composed objects are split across **five actors** (`RENDERACTOR`, `STYLERACTOR`, `LAYOUTACTOR`, `EVENTACTOR`, `CARDACTOR`) implemented in seven manifest files (`docs/FILEMAP.md`):

| File | Actor(s) | Responsibilities |
|---|---|---|
| `js/actors/renderactors.js` | `EVENTACTOR`, `RENDERACTOR` | `DOMQUERYCOMMANDS` (43 commands), trigger observers & watches (`REGISTEREVENTLISTENER`, `UNREGISTERTRIGGER`, `WATCHVARIABLE`), `SU*` style/legibility/WCAG helpers |
| `js/actors/renderactorhandlers.js` | `RENDERACTOR`, `STYLERACTOR` | `DRAW`, `BOARDOF`, `WRITERDETACH`, `WRITEHYGIENE` / `WRITEPROOF` / `WRITERENDERSOURCE`, getters/setters (`HTML`, `GETHTML`, `GETVALUE`, `SETHTML`, `SETVALUE`, `TOGGLECLASS`, `PROPERTY`, `GETVIEWPORT`, `GETSCREEN`, `MATCHMEDIA`, `GETELEMENTS`, `GETELEMENT`), `STYLERACTOR` style/palette/optimize/verify handlers, and graphic runs (composed motion) |
| `js/actors/layoutengine.js` | `LAYOUTACTOR`, `STYLERACTOR` | `GETPOSITION`, `GETLAYOUT`, `SETPOSITION`, `SETLAYOUT`, `ELEMENTCENSUS`, `CHECK*` / `CORRECT*`, `BOARDLAYOUT` (place & arrange), `LAYOUTRECTIFY`; `STYLERACTOR` `REWRITESTYLEATTRS`, `CONSOLIDATESTYLES`, `LEGIBILITYAUDIT` |
| `js/actors/layoutrules.js` | `LAYOUTACTOR` | Per-target layout rules (`LAYOUTBASETABLE`, `LAYOUTHARDRULES`, `LAYOUTRULESfor`), negotiation signals (`LAYOUTSIGNAL*`), `LAYOUTSIGNAL`, `LAYOUTSIGNALS`, `LAYOUTFORGET`, `LAYOUTSETRULES`, `LAYOUTDROPRULES`, `LAYOUTRULESQUERY` |
| `js/actors/renderactor.js` | `RENDERACTOR`, `LAYOUTACTOR` | `STARTRENDERACTOR` (`{ GETSTATE, DISPATCH }`), `RENDERRELAYOUTAFTER` after-hook, negotiation relayout (`RELAYOUTAPPLY`, `RELAYOUTRUN`, `RELAYOUTLADDER`), `FITMONITOR` / `FITLIST` / `FITAUTOFIT` / `FITREFIT`, `RELAYOUT` |
| `js/actors/drawing.js` | `CARDACTOR`, `HYPERVISORACTOR` | `CARDBUILD`, `CARDASK`, `CARDLIST`, `CARDRELEASE`, `CARDDIMENSION`, `DRAWOBJECTS` (plus `HYPERVISORACTOR`, see `docs/DEV-ACTORS-CORE.md`) |
| `js/actors/composition.js` | `RENDERACTOR` | `ELEMENTBUILD`, `ELEMENTINSERT`, composition compilers (`board`, `modal`, `makecard`, `maketext`, `maketitle`, `makebutton`, `makelabel`, `makeinput`, `makeselect`, `makeanimation`, `insertelement`) |

Note on retired surfaces (2026-12-25): the legacy `BOARDBUILD`/`MODALBOARD`/`MODALFORM`/`BOARDEDIT`/`BOARDMEASURE`, `MODALANIMATE`/`CARDANIMATE`, `ANIMATIONSURFACE`, `REFLECTIVE*`, and `CANONICAL`/`tx*` subsystems were removed (`docs/FILEMAP.md` §3). Note that **`CARDBUILD`** (`CARDBUILDTYPE` on `CARDACTOR` in `js/actors/drawing.js`) is **not** retired — it tracks drawn card state for `RENDERHANDLER_DRAW` and `DRAWOBJECTS` (`docs/CARDACTOR-HANDOFF.md`).

---

## 1. Conventions & handler shape

- Every handler is registered with `REGISTERACTORMESSAGE('<ACTOR>', <TYPEVALUE>, <HANDLERFN>)` and receives `(ENV, ARGS)`.
- Async/value handlers return `{ RESPONSE: ... }` (or `{ RESPONSE: { ERROR: ... } }` on failure).
- `STARTRENDERACTOR` (`js/actors/renderactor.js`) returns `{ GETSTATE, DISPATCH }` (there is no `RENDERFACADE` / `SUBMIT` / `EXPECT` / `GETACTIONRESULT`).
- `DOMQUERYCOMMANDS` (`js/actors/renderactors.js`) is the 43-command table compiled by `js/parser.js` (`DOMQUERYMSGTYPEFOR`, `DOMQUERYBLOCKPROPERTIES`, `DOMQUERYMESSAGEFIELDS`, `DOMQUERYACTORFOR`); see `docs/DOMQUERY-COMMANDS.md`.

---

## 2. `EVENTACTOR` & `SU*` helpers (`js/actors/renderactors.js`)

- **Triggers (`EVENTACTOR`)**: `REGISTEREVENTLISTENER`, `UNREGISTERTRIGGER`, `WATCHVARIABLE`.
  - Document capture observers (`click`, `input`, `change`) via `ENSUREEVENTOBSERVER`, direct element listeners for `hover`/`mouseexit` (`mouseenter`/`mouseleave`), window observers (`resize`, `orientationchange`, `popstate`, `hashchange`) via `ENSUREWINDOWKINDS`, timer scheduling (`triggertime`), and variable polling (`WATCHVARIABLE` / `WXSWEEP`, firing only on literal `true` and clearing both `WATCH.<pipeline>.<var>` and `PIPELINES.<pipeline>.<var>`).
  - Firing sends `EVENTTRIGGERED` to `HYPERVISORACTOR` with `SENDER = 'EVENTACTOR'`.
- **`SU*` helpers**: DOM/style measurement and contrast/harmony/focus/legibility walkers (`SUREWRITESTYLEATTRS`, `SUCONSOLIDATESTYLES`, `SUVERIFYCONTRAST`, `SUAPPLYSTEP`, etc.; see `docs/STYLE-WALKER.md`).

---

## 3. `RENDERACTOR` & `STYLERACTOR` (`js/actors/renderactorhandlers.js`)

- **Writer & draw seam (`RENDERACTOR`)**:
  - `WRITEHYGIENE`: parses markup, strips unsafe tags (`script`, `style`, `iframe`, `object`, `embed`, `link`, `meta`, `base`, `form`, `title`), `on*` attributes, and `javascript:`/`data:text/html` URLs.
  - `WRITEPROOF`: builds hidden proof span via `textContent`.
  - `WRITERENDERSOURCE`: runs `applywritertransformers` over clean markup.
  - `HTML` (`RENDERHANDLER_HTML`) and `WRITERDETACH` (`RENDERHANDLER_WRITERDETACH`) both pass through this seam; `WRITERDETACH` builds detached nodes and returns `{ id, html, element, kind: 'writer', shape: 'written' }`.
  - `DRAW` (`RENDERHANDLER_DRAW`): relative drawing inside a container; sends `CARDBUILD` to `CARDACTOR` when recording drawn cards.
  - `BOARDOF` (`RENDERHANDLER_BOARDOF`): adopts an existing DOM element as a board (`role="group"`, `BOARDRECORDS[id] = true`) so `GETELEMENT` returns a board object.
- **Getters & setters (`RENDERACTOR`)**: `GETHTML`, `GETVALUE`, `GETELEMENTS`, `GETELEMENT`, `GETVIEWPORT`, `GETSCREEN`, `MATCHMEDIA`, `SETHTML`, `SETVALUE`, `TOGGLECLASS`, `PROPERTY`, `PING`, `RECOVER`.
- **Graphic runs (`RENDERACTOR`)**: composed motion runtime (`ANIMATIONSTART`, `ANIMATIONUPDATE`, `ANIMATIONSTOP`, etc.) driving `makeanimation` objects (`docs/ANIMATION-BLOCKS.md`).
- **Styling & optimization (`STYLERACTOR`)**: `GETSTYLE`, `SETSTYLES`, `SETSTYLE`, `PALETTEGENERATE`, `SETACCENT`, `OPTIMIZECONTRAST`, `OPTIMIZEHARMONY`, `OPTIMIZETEXTVISIBILITY`, `OPTIMIZEBUTTONVISIBILITY`, `VERIFYCONTRAST`, `VERIFYTEXTVISIBILITY`, `VERIFYBUTTONVISIBILITY`, `VERIFYHARMONY`, `CHECKFOCUSVISIBILITY` (plus `OPTIMIZERCOMMANDHANDLER` wrapper).

---

## 4. `LAYOUTACTOR` & `STYLERACTOR` (`js/actors/layoutengine.js`, `js/actors/layoutrules.js`)

### `js/actors/layoutengine.js`
- **`LAYOUTACTOR` handlers**:
  - Box & census: `GETPOSITION`, `GETLAYOUT`, `SETPOSITION`, `SETLAYOUT`, `ELEMENTCENSUS`.
  - Checks & corrections: `CHECKOVERFLOW`, `CHECKSPACING`, `CHECKOVERLAP`, `CHECKSCROLLABILITY`, `CHECKCONTROLLEDOVERLAY`, and `CORRECT*` counterparts (skipping `fitmonitor`-registered ids in `LCCORRECTOVERFLOWDOC`).
  - `BOARDLAYOUT` (`RENDERHANDLER_BOARDLAYOUT`): explicit placement (`stack`, `rect`, `against`+`relation`) and `arrange: true` mode (`BOARDLAYOUTCARDSOF` skips `position: absolute/fixed`, drawn children, and zero-size hidden nodes, then runs `BOARDDECIDE` in `js/factory/design.js` and applies CSS grid).
  - `LAYOUTRECTIFY`: bounded convergence pass against `rules`/`census`/`pass`.
- **`STYLERACTOR` handlers**: `REWRITESTYLEATTRS`, `CONSOLIDATESTYLES`, `LEGIBILITYAUDIT`.

### `js/actors/layoutrules.js`
- **Rules & hard floor**: `LAYOUTRULESKINDS` (`read`, `reading`, `relation`, `ladder`, `budget`, `veto`, `guard`, `fit`, `arrange`, `weights`, `bounds`, `placement`), `LAYOUTHARDRULES` (`MINPX: 1`, `TARGETPX: 44`, `FONTMINPX: 12`), `LAYOUTBASETABLE`, `LAYOUTRULESvalidate`, `LAYOUTRULESTATE`, `LAYOUTRULESmerge`, `LAYOUTRULESfor`, `LAYOUTPLACEMENTFOR`.
- **Negotiation signals**: `LAYOUTSIGNALSTATE`, `LAYOUTSIGNALCLAIM`, `LAYOUTSIGNALPOST`, `LAYOUTSIGNALRESOLVE`, `LAYOUTSIGNALFORGET`, `LAYOUTSIGNALREPORT`.
- **`LAYOUTACTOR` messages**: `LAYOUTSIGNAL`, `LAYOUTSIGNALS`, `LAYOUTFORGET`, `LAYOUTSETRULES`, `LAYOUTDROPRULES`, `LAYOUTRULESQUERY`.

---

## 5. Relayout negotiation & `FITMONITOR` (`js/actors/renderactor.js`)

- **After-hook**: `RENDERRELAYOUTAFTER` schedules `RELAYOUTPASS` after mutating `RENDERACTOR` messages (`DRAW`, `SETHTML`, `WRITERDETACH`, `ELEMENTINSERT`, `SETSTYLES`, `BOARDOF`, `ELEMENTBUILD`, etc.). `RELAYOUTSTATE.INPASS` prevents reentry.
- **`FITMONITOR` / `FITLIST` (`LAYOUTACTOR`)**: `RENDERHANDLER_FITMONITOR`, `RENDERHANDLER_FITLIST`, `LAYOUTSTATE` (`fitset`/`fitget`/`fitdrop`/`fitlist`), `FITREGISTER`/`FITUNREGISTER`, `FITCONTENT`, `FITAUTOFIT` (`horizontal`/`vertical`/`both`), `FITREFIT` (`adaptive`/`reflow`/`shrink`, `siblings`/`flow`), `RELAYOUTFITPASS`.
- **Hidden-element rule**: `FITAUTOFIT`, `FITREFIT`, `RELAYOUTAPPLY`, `RELAYOUTMEASURE`, `RELAYOUTSOLE`, `RELAYOUTSIBLINGS`, and `FITSIBLINGS` skip `display: none` or zero-size elements (`FITAUTOFIT`/`FITREFIT` return `REASON: 'element-hidden'` without posting a claim).
- **Negotiation (`RELAYOUTAPPLY`, `RELAYOUTRUN`)**:
  - `RELAYOUTRUN` queries `CARDACTOR` (`CARDDIMENSION` → `REPORT.RECAST`), runs `RELAYOUTPROPOSALS`/`RELAYOUTAPPLYFIT`, runs `RELAYOUTLADDER` (`RULES.ladder.stages`), then runs up to 4 rounds of `RELAYOUTFITPASS` + `RELAYOUTAPPLY` (`REPORT.MONITORFIT`, `REPORT.MOVEMENTS`, `REPORT.NEGOTIATIONROUNDS`, `REPORT.COLLISIONS`).
  - `RELAYOUTAPPLY` resolves competing `LAYOUTSIGNAL` claims across origins (`draw`, `fit`, `fixers`, `flowmove`, `proposals`, `arrange`) using `LAYOUTRULESfor(..., 'weights')` + `NEED`, enforcing `margin`, `gap`, `span`, `cap`, `bounds.growcap`, `LAYOUTHARDRULES`, and `overlap: 'ban'` (`RELAYOUTCROSS`).

---

## 6. `CARDACTOR` (`js/actors/drawing.js`) & Composition (`js/actors/composition.js`)

- **`CARDACTOR` (`js/actors/drawing.js`)**: owns `CARDSSTATE` and handlers `CARDACTORBUILD` (`CARDBUILD`), `CARDACTORASK` (`CARDASK`), `CARDACTORLIST` (`CARDLIST`), `CARDACTORRELEASE` (`CARDRELEASE`), `CARDACTORDIMENSION` (`CARDDIMENSION`), plus `DRAWOBJECTS` (`docs/CARDACTOR-HANDOFF.md`).
- **Composition (`js/actors/composition.js`)**: registers the 11 composition block kinds (`board`, `modal`, `makecard`, `maketext`, `maketitle`, `makebutton`, `makelabel`, `makeinput`, `makeselect`, `makeanimation`, `insertelement`) and handles `ELEMENTBUILD` (`RENDERHANDLER_ELEMENTBUILD`) and `ELEMENTINSERT` (`RENDERHANDLER_ELEMENTINSERT`), modal wiring (`MODALWIRE`, `COMPHIDE`, `MODALPARTS`), and relative/percentage placement (`COMPPLACEONINSERT`, `docs/COMPOSITION.md`).
