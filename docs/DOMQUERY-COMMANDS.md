# DOMQUERY-COMMANDS — every accepted command, contract, spec and cookbook

Two layers are separated throughout this document. See also **docs/OBJECTS.md** for surfaces, parentage and the
draw write point; several commands here exist precisely because of what that file describes.

## [FRAMEWORK INTERNALS]

Registry: `js/actors/renderactors.js` — `domquerycmd(CMD, KIND, MSGTYPE, MEMBERS, BLOCKPROPS, IDEXEMPT,
REQUIREDPROPS)` rows collected into `DOMQUERYCOMMANDS`, with the derived tables `DOMQUERYMESSAGEFIELDS` and
`DOMQUERYBLOCKPROPERTIES`. Compiler: `js/parser.js` — `compilers[blocktypes.domquery]` rejects an unknown
COMMAND via `DOMQUERYMSGTYPEFOR` and the property-subset check against `DOMQUERYBLOCKPROPERTIES`, then resolves
string properties from declared inputs or dotted/bracket path accessors (`resolvedid`/`resolvedvalue`/
`resolvedrules`/`resolvedaxes`/`resolvedthemestyles`/`resolvedoptions`/`resolvedviewport`), projects the outbound
CANDIDATE by `DOMQUERYMESSAGEFIELDS` and calls `sendandawait`, wrapping replies with `wrapblockresult`.
Validation of the payload against the message type happens before any handler runs (`js/actors/mailactor.js`).
Handlers live in `js/actors/renderactorhandlers.js`, `js/actors/layoutengine.js` and `js/actors/renderactor.js`.
Rule stores are deliberately **not** commands here: layout and style rules install through the `policy`
block (user ruling 2026-12-29, `docs/BLOCK-CONTRACTS.md` Part D), which runs the actor conversation with
compile-time rule validation; `domquery` stays the DOM/layout-command surface.

Older revisions of this file cited `js/actors/renderactorprimitives.js`, `js/factory/blockcompilersblocks.js`,
`js/factory/blockcompilers.js`, `js/typesystem.js` and `js/evalstack.js`. Those paths do not exist in this
checkout; the symbols now resolve as above, and `VALIDATEDOMQUERYCOMMAND` was never a real function name.

## [CONSUMER ACCESSORS]

Block spec: makeblock(id, 'domquery', null, {command: {COMMAND: '<name>', properties: {...}},
inputs: [...], outputs: {...}}). Keys: command COMMAND is a DOMQUERYCOMMANDS key; properties
keys must be lowercase BLOCKPROPS keys (subset check in the domquery compiler, `js/parser.js`);
required properties must be non-empty resolveable strings; string property values resolve from
declared inputs or dotted/bracket path accessors; resolved values must satisfy
the message member type (arrays where required); outputs map receives the handler reply: one output wraps
the whole reply under its key, many outputs expect a keyed reply object (`wrapblockresult`, `js/parser.js`).

## COMMAND TABLE (43 commands, the whole of `DOMQUERYCOMMANDS`)

| command | kind | msgtype | idexempt | blockprops | required | members | notes |
|---|---|---|---|---|---|---|---|
| gethtml | getter | GETHTML | false | id | none | ID | reply wrapped by outputs |
| getvalue | getter | GETVALUE | false | id | none | ID | reply string or undefined; declare string? |
| getstyle | getter | GETSTYLE | false | id | none | ID | - |
| getposition | getter | GETPOSITION | false | id | none | ID | - |
| getlayout | getter | GETLAYOUT | false | id | none | ID | - |
| sethtml | setter | SETHTML | false | id value | value | ID VALUE | value resolveable |
| setposition | setter | SETPOSITION | false | id value overlap | value | ID VALUE OVERLAP | move: writes a position/style map (`RENDERHANDLER_SETPOSITION`, `js/actors/renderactorhandlers.js`); on a `left`/`top` move posts into the board signal conversation and, unless `overlap:1`, reflows card siblings (`RELAYOUTCARDREFLOW`); `overlap:1` = board-only, may overlap; appearance-only `setstyle` delegates here but does not reflow |
| setstyle | setter | SETSTYLE | false | id value | value | ID VALUE | appearance-only properties (`STYLERAPPEARANCEPROPS`); rejects layout properties at compile time and in `RENDERHANDLER_SETSTYLE` (`[STYLER]`) |
| setvalue | setter | SETVALUE | false | id value | value | ID VALUE | - |
| setlayout | setter | SETLAYOUT | false | id value | value | ID VALUE | - |
| toggleclass | setter | TOGGLECLASS | false | id classname force | classname | ID CLASSNAME FORCE | - |
| property | message | PROPERTY | false | id name arguments | none | ID NAME ARGUMENTS | calls EL[NAME].apply(EL, ARGUMENTS) |
| getviewport | getter | GETVIEWPORT | TRUE | (none) | none | (none) | properties must be {}; id rejected at compile |
| getscreen | getter | GETSCREEN | TRUE | (none) | none | (none) | properties {} |
| matchmedia | getter | MATCHMEDIA | TRUE | query | none | QUERY | properties query |
| getelements | getter | GETELEMENTS | false | id tagname limit | none | ID TAGNAME LIMIT | replies with descriptors, not nodes |
| getelement | getter | GETELEMENT | false | id | none | ID | `RENDERHANDLER_GETELEMENT` answers the live element itself (`js/actors/renderactorhandlers.js`), or a board object when `BOARDRECORDS[id]` is set, so declare the output as `ref`/`object` and never serialise it into the report |
| checkoverflow | getter | CHECKOVERFLOW | false | id options | none | ID OPTIONS | - |
| checkspacing | getter | CHECKSPACING | false | id options | none | ID OPTIONS | - |
| checkoverlap | getter | CHECKOVERLAP | false | id options | none | ID OPTIONS | - |
| checkscrollability | getter | CHECKSCROLLABILITY | false | id options | none | ID OPTIONS | - |
| checkcontrolledoverlay | getter | CHECKCONTROLLEDOVERLAY | false | id options | none | ID OPTIONS | - |
| correctoverflow | setter | CORRECTOVERFLOW | false | id options | none | ID OPTIONS | - |
| correctspacing | setter | CORRECTSPACING | false | id options | none | ID OPTIONS | - |
| correctoverlap | setter | CORRECTOVERLAP | false | id options | none | ID OPTIONS | - |
| correctscrollability | setter | CORRECTSCROLLABILITY | false | id options | none | ID OPTIONS | - |
| correctcontrolledoverlay | setter | CORRECTCONTROLLEDOVERLAY | false | id options | none | ID OPTIONS | - |
| rewritestyleattrs | setter | REWRITESTYLEATTRS | false | id rules axes | rules | ID RULES AXES | RULES MUST resolve to array (empty allowed); AXES array; non-array rules fails mailactor before handler |
| consolidatestyles | setter | CONSOLIDATESTYLES | false | id safeprops | none | ID SAFEPROPS | - |
| boardlayout | setter | BOARDLAYOUT | false | id stack rect against relation viewport force arrange gap latch memory | none | ID STACK RECT AGAINST RELATION VIEWPORT FORCE ARRANGE GAP LATCH MEMORY | two modes. **Place** (default): stack 'row' or 'column'; viewport from getviewport object; rect explicit geometry (`height: 'viewport'` fills the viewport); against + relation (`below` | `beside` | `inside` | `over`). **Arrange** (`arrange: true`): measures the element's flow children (absolute/fixed ones are the overlay case and stay out of the census, and so do children with a recorded draw), runs the ranking engine (`BOARDDECIDE` via `optimizertype('boardorganizer')`) — content height from `scrollHeight` is a measured weight — and expresses the winner as CSS grid on the container; answers `{applied, arranged, shape, columns, colw, narrow, gap, cards, kind, revision, signature, memory, options}` and `memory` feeds the next call for hysteresis; `gap`, `latch` and `memory` are optional chain values |
| palettegenerate | message | PALETTEGENERATE | false | id ruleset overrides | none | ID RULESET OVERRIDES | ruleset MUST be a function or a non-empty resolveable string (gate js/parser.js:6313-6320); returns the PALETTE reply wrapped |
| optimizecontrast | setter | OPTIMIZECONTRAST | false | id themestyles options | none | ID THEMESTYLES OPTIONS | optional members omitted |
| optimizeharmony | setter | OPTIMIZEHARMONY | false | id themestyles options | none | ID THEMESTYLES OPTIONS | - |
| optimizetextvisibility | setter | OPTIMIZETEXTVISIBILITY | false | id themestyles options | none | ID THEMESTYLES OPTIONS | - |
| optimizebuttonvisibility | setter | OPTIMIZEBUTTONVISIBILITY | false | id themestyles options | none | ID THEMESTYLES OPTIONS | - |
| verifycontrast | getter | VERIFYCONTRAST | false | id minratio | none | ID MINRATIO | minratio number e.g. 4.5 |
| verifytextvisibility | getter | VERIFYTEXTVISIBILITY | false | id | none | ID | - |
| verifybuttonvisibility | getter | VERIFYBUTTONVISIBILITY | false | id | none | ID | - |
| verifyharmony | getter | VERIFYHARMONY | false | id options | none | ID OPTIONS | - |
| checkfocusvisibility | getter | CHECKFOCUSVISIBILITY | false | id | none | ID | - |
| boardof | getter | BOARDOF | false | id label | id | ID LABEL | turns an existing element into a **board object**: stamps `role="group"` and the label, records the id, replies `{id, kind:'board', shape:'container', element, html, adopted}` (`RENDERHANDLER_BOARDOF`, `js/actors/renderactorhandlers.js`). This is how the page's own `#approot` enters a composition (`docs/COMPOSITION.md` §2). Afterwards `getelement` on that id replies with the board object instead of a bare node |
| relayout | message | RELAYOUT | false | id options viewport | none | ID OPTIONS VIEWPORT | generic element re-fit (`RENDERHANDLER_RELAYOUT`, `js/actors/renderactor.js`). **Not** the `relayout` block type: `objectblock('relayout', ['id','viewport','reset'], …)` replays stored ASCII sheets |
| fitmonitor | setter | FITMONITOR | false | id order axis | order | ID ORDER AXIS | registers or updates a dynamic `autofit` / `refit` monitor on `LAYOUTACTOR` (`RENDERHANDLER_FITMONITOR`, `js/actors/renderactor.js`; `docs/AUTOFIT-REFIT.md`) |
| fit | setter | LAYOUTFIT | false | id mode axis | mode | ID MODE AXIS | selects a card's FIT sizing policy `fixed` / `autofit` / `refit` on `LAYOUTACTOR` (`RENDERHANDLER_LAYOUTFIT`, `js/actors/renderactor.js`; `docs/AUTOFIT-REFIT.md`); `fixed` is an anchor, `autofit` content-sizes (board-only), `refit` grows + reflows siblings; also driven by the per-card fit button |
| resize | setter | LAYOUTRESIZE | false | id width height minwidth maxwidth minheight maxheight overlap | none | ID WIDTH HEIGHT MINWIDTH MAXWIDTH MINHEIGHT MAXHEIGHT OVERLAP | layout command routed to `LAYOUTACTOR` (`LAYOUTHANDLER_RESIZE`, `js/actors/renderactorhandlers.js`); sets one or more box dimensions (numeric values become `px`); posts the change into the board signal conversation and, unless `overlap:1`, reflows card siblings (`RELAYOUTCARDREFLOW`); `overlap:1` = board-only, may overlap; also available as standalone `resize` block |
| hide | setter | LAYOUTHIDE | false | id mode | none | ID MODE | layout command routed to `LAYOUTACTOR` (`LAYOUTHANDLER_HIDE`, `js/actors/renderactorhandlers.js`); `mode: 'display'` (default, saves prior `display` and sets `none`) or `'visibility'` (`hidden`), plus `aria-hidden="true"`; also available as standalone `hide` block |
| show | setter | LAYOUTSHOW | false | id display | none | ID DISPLAY | layout command routed to `LAYOUTACTOR` (`LAYOUTHANDLER_SHOW`, `js/actors/renderactorhandlers.js`); restores prior `display` (or explicit `display`), clears `visibility`, sets `aria-hidden="false"`; also available as standalone `show` block |
| organizationaudit | getter | ORGANIZATIONAUDIT | false | id cells relations options | none | ID CELLS RELATIONS OPTIONS | audits live DOM against Organization (`POSITIONDRIFT` vs `asciilayout` `CELLS`, `RELATIONVIOLATIONS` vs `RELATIONS.EDGES`, `OVERLAP`, `OVERFLOW`), Layout (`SPACING`, `SCROLLABILITY`, `CONTROLLEDOVERLAY`), and Styler (`STYLETABLE` appearance-only) via `RENDERHANDLER_ORGANIZATIONAUDIT`; also available as standalone `organizationaudit` block |

Member value types beyond REWRITESTYLEATTRS.RULES are specified by the message type schema
(`per schema`); this document states names and fails observed so far.

## REFUSAL CATALOGUE

- `[DOMQUERY] block "<id>" unknown COMMAND: <cmd>` — `js/parser.js:6322-6325` (compile-time gate) and
  `js/parser.js:6428` (runtime, no message type).
- `[DOMQUERY] block "<id>" command "<cmd>" rejects property "<prop>"; accepted: <list>` — `js/parser.js:6337-6341`,
  the BLOCKPROPS subset check. Diagnostic `KIND: 'domquery-block-property'`.
- `[DOMQUERY] palettegenerate block "<id>" requires command.properties.ruleset as a function or a non-empty
  resolveable string, got <kind>` — `js/parser.js:6313-6320`.
- `[DOMQUERY] requires COMMAND` — `js/parser.js:6366`.
- `[MAILACTOR] Message validation failed for <RECIPIENT>: <detail>` — `js/actors/mailactor.js:783`; for an
  unregistered type, `[MAILACTOR] Message validation failed for <RECIPIENT>: unknown message type: <TYPE>`
  (`js/actors/mailactor.js:797`). Example: a `rewritestyleattrs` whose RULES resolves to an object rather than an
  array is refused here, **before the handler runs**.
- `[DOMQUERY] block "<id>" command "<cmd>" message type "<MSGTYPE>" contract mismatch; required: …; missing: …;
  undeclared: …` — `js/parser.js:6359-6363`, diagnostic `KIND: 'domquery-message-contract'`.
- `[BLOCKDEF] block "<id>" of type "domquery": domquery requires command.COMMAND` — `js/parser.js:3541`, raised by
  the block-definition validator, not the compiler.

## REPLY WRAPPING

`wrapblockresult` (`js/parser.js`) maps the reply onto the block's declared outputs: one output receives
the whole reply under its key, many outputs require a keyed reply object. The outbound payload is projected by
`DOMQUERYMESSAGEFIELDS` and sent to the actor that owns the message (`DOMQUERYACTORFOR(msgtype)`) — commands are
spread over **three actors**, not one:
`RENDERACTOR` (draw/get/set), `STYLERACTOR` (style getters/setters, `OPTIMIZE*`/`VERIFY*`/`CHECKFOCUSVISIBILITY`/
`PALETTEGENERATE`/`REWRITESTYLEATTRS`/`CONSOLIDATESTYLES`, registered in `js/actors/renderactorhandlers.js` and
`js/actors/layoutengine.js`) and `LAYOUTACTOR` (position/layout, `CHECK*`/`CORRECT*`, `BOARDLAYOUT`, `FITMONITOR`,
`RELAYOUT`, registered in `js/actors/layoutengine.js` and `js/actors/renderactor.js`).

Two reply shapes catch people out:

* **Check commands return `{VIOLATIONS: rows}`.** `OPTIMIZERCOMMANDHANDLER` wraps an array answer that way
  (`js/parser.js:8959`), so `verifycontrast`, `verifyharmony`, `verifytextvisibility`,
  `verifybuttonvisibility` and `checkfocusvisibility` all arrive as an object with one array field, and a single
  declared output receives the object, not the rows. Row fields are lowercase:
  `{element, ratio, expected, color, bg}` for contrast (`js/actors/renderactors.js:1696-1712`),
  `{element, issue}` for focus (`:1778-1787`).
  Omit `minratio` on `verifycontrast` to get each element's real WCAG floor instead of a constant one.
* **`palettegenerate` answers `{PALETTE: <what your ruleset returned>}`** (`renderactorhandlers.js:681-684`);
  the ruleset is invoked **in the actor**, so it must be a real function (a literal at the property, or an input
  that resolves to a function) and it cannot close over the pipeline environment.

`RENDERHANDLER_GETVALUE` answers a bare value — a string for inputs, a boolean for checkbox/radio
(`renderactorhandlers.js:38-45`), so declare the output as `string?` when the element may be absent.

For a runnable chain that uses `getviewport → styler → verifycontrast → checkfocusvisibility → relayout` and
writes the measured numbers back into the page, see `docs/example/pipelines/hellostyle.js`.

## NAME CLASHES

| name | as a domquery command | as a block type |
|---|---|---|
| `relayout` | element re-fit ladder (`renderactor.js:584-597`) | ASCII design replay from the stored layout, `reset` clears the store (`parser.js:8755`, `:8802`) |
| `layout` | — | `bothblock('layout', …)` (`parser.js:8387`) |
| `getlayout` | measured box of an element | — |
| `setstyle` | one inline appearance-only property bag on one element | `resize` / `hide` / `show` / `setlayout` for layout |
| `styler` | — | `bothblock('styler', …)` applies a rule table (`parser.js:8386`, sends `APPLYSTYLE` to `STYLERACTOR`) |
| `styleoptimize` / `layoutoptimize` | — | optimizer blocks with a `goals` list (`parser.js:8335-8336`, `:8388-8389`) |
| `rewritestyleattrs` | applies styler-shaped rules/axes without a walker root | — |

A `relayout` block and a `relayout` command solve different problems: the block replays what `asciilayout`
stored, the command re-fits whatever the DOM currently holds. Its redraw walk is rooted at `document.body`
(`parser.js:8775`) while each order carries the `PARENT` of the layout it came from
(`js/factory/ascii.js:888-896`), so nesting survives but a design with percentage measures also emits a record
for the subject itself with `PARENT: null` (`:905-908`) — and `DRAWENSURE` re-homes an element whose parent
differs (`renderactorhandlers.js:306`).

## COOKBOOK — [CONSUMER ACCESSORS]

1 getviewport (no properties; IDEXEMPT):
```
makeblock('lay_vp', 'domquery', null, {
  command: { COMMAND: 'getviewport', properties: {} },
  outputs: { currentviewport: 'object' }
})
```
2 getvalue from a select emitted by the shell:
```
makeblock('th_get', 'domquery', null, {
  command: { COMMAND: 'getvalue', properties: { id: 'themefield' } },
  outputs: { changevalue: 'string?' }
})
```
3 rewritestyleattrs GOOD (array rules + array axes):
```
makeblock('lay_apply_board', 'domquery', null, {
  command: { COMMAND: 'rewritestyleattrs', properties: { id: 'workbench', rules: 'stylerules', axes: 'boardaxes' } },
  inputs: ['stylerules', 'boardaxes'],
  outputs: {}
})
```
4 rewritestyleattrs axes-only (empty array rules from a fn producer):
```
blocks.push(makeblock('rl_empty', 'fn', function (inputs) { return { emptyrules: [] }; },
  { inputs: [], outputs: { emptyrules: 'array' } }));
blocks.push(makeblock('rl_apply', 'domquery', null, {
  command: { COMMAND: 'rewritestyleattrs', properties: { id: 'workbench', rules: 'emptyrules', axes: 'boardaxes' } },
  inputs: ['emptyrules', 'boardaxes'],
  outputs: {}
}));
```
5 rewritestyleattrs BAD (layout rules object passed as rules): fails before handler:
```
// property rules resolves to an object such as boardrules => MAILACTOR refusal
// [MAILACTOR] Message validation failed for RENDERACTOR: KIND at RULES
// (type REWRITESTYLEATTRS, expected array)
```
6 setvalue with resolved input:
```
makeblock('set_name', 'domquery', null, {
  command: { COMMAND: 'setvalue', properties: { id: 'username', value: 'changevalue' } },
  inputs: ['changevalue'], outputs: {}
})
```
7 toggleclass:
```
makeblock('mark_ready', 'domquery', null, {
  command: { COMMAND: 'toggleclass', properties: { id: 'topbar', classname: 'ready', force: 'true' } },
  outputs: {}
})
```
8 boardlayout (input-resolved viewport, rect at viewport height) — a layout **service**: it places an element that
  already exists; it does not own a surface (the arrangement engine survives the retired containers,
  `docs/COMPOSITION.md` §1):
```
makeblock('layboard', 'domquery', null, {
  command: { COMMAND: 'boardlayout', properties: { id: 'workbench', stack: 'column', viewport: 'currentviewport', rect: { height: 'viewport' } } },
  inputs: ['currentviewport'], outputs: { boardlayoutreport: 'object' }
})
```
9 consolidatestyles:
```
makeblock('lay_consolidate', 'domquery', null, {
  command: { COMMAND: 'consolidatestyles', properties: { id: 'approot' } },
  inputs: [], outputs: {}
})
```
10 verifycontrast:
```
makeblock('verify_contrast', 'domquery', null, {
  command: { COMMAND: 'verifycontrast', properties: { id: 'approot', minratio: 4.5 } },
  inputs: [], outputs: { verifycontrast: 'object' }
})
```
11 palettegenerate with ruleset function:
```
makeblock('lay_palette', 'domquery', null, {
  command: { COMMAND: 'palettegenerate', properties: { id: 'approot', overrides: 'paletteoverrides',
    ruleset: function (overrides) { return { name: 'dark', rules: [] }; } } },
  inputs: ['paletteoverrides'], outputs: { paletteapplied: 'object' }
})
```
12 getviewport with id must NOT be written:
```
// makeblock(..., { properties: { id: 'approot' } }) -> rejects property "id"; accepted:
// (IDEXEMPT true; properties must be {})
```
13 sethtml resolved value:
```
makeblock('lay_board', 'domquery', null, {
  command: { COMMAND: 'sethtml', properties: { id: 'board', value: 'htmlvalue' } },
  inputs: ['htmlvalue'], outputs: {}
})
```
14 property message command:
```
makeblock('focus_board', 'domquery', null, {
  command: { COMMAND: 'property', properties: { id: 'board', name: 'focus', arguments: [] } },
  inputs: [], outputs: {}
})
```
15 relayout message (if ever used):
```
makeblock('relayout_cmd', 'domquery', null, {
  command: { COMMAND: 'relayout', properties: { id: 'workbench' } },
  outputs: {}
})
```
