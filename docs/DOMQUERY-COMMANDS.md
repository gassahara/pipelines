# DOMQUERY-COMMANDS

> Project: **FRAMEWORK**
> The complete DOMQUERY command catalogue.

Sources: `./js/actors/renderactorhandler*.js`,
`./js/actors/renderactor.js`,
`./js/factory/blockcompilers.js`,
`./js/actors/renderactorprimitives.js`.

## 1. Dispatch

A `domquery` block declares `command: { COMMAND, properties }`.
`blockcompilers.js::compilers.domquery` resolves the command via
`RENDERACTORNAMES()`, awaits `RENDERACTOR`'s `DOMRESULT`. A
`RESPONSE.ERROR` throws unless the handler signals missing-target skip.

## 2. Registry

`domquerygetters`, `domquerysetters`, `domquerymessages` in
`renderactorprimitives.js` enumerate the surface;
`VALIDATEDOMQUERYCOMMAND` gates `properties.id` (string) — except
`getviewport`, `getscreen`, `matchmedia` — and the setters' declared
requirements.

## 3. Queries

| Command | Required | Response |
|---|---|---|
| gethtml | id | `{ TAG, INNERHTML }` |
| getvalue | id | the element's value |
| getstyle | id | computed style record |
| getposition | id | `{ X, Y, WIDTH, HEIGHT, TOP, RIGHT, BOTTOM, LEFT }` |
| getlayout | id | `{ OFFSETWIDTH, OFFSETHEIGHT, …, CLIENTHEIGHT }` |
| getviewport | — | `{ VIEWPORTWIDTH, VIEWPORTHEIGHT }` |
| getscreen | — | `{ SCREENWIDTH, SCREENHEIGHT, AVAILWIDTH, AVAILHEIGHT }` |
| matchmedia | query | `{ MATCHES }` |
| getelements | id; opt tagname, limit | `{ DESCRIPTORS }` |

## 4. Mutations

| Command | Required | Behaviour |
|---|---|---|
| sethtml | id, value | `EL.innerHTML = value` |
| setvalue | id, value | `EL.value = value` |
| setstyle | id, value (record) | `EL.style[k] = value[k]` |
| setposition | id, value (record) | same as setstyle |
| setlayout | id, value (record) | `EL[k] = value[k]` |
| setattr | id, name, value | `EL.setAttribute(name, value)` |
| toggleclass | id, classname; opt force | classList toggle |
| clear | id | empty the element |
| remove | id | remove the element |
| html | id, markup, append | insert markup |
| render | id, renderer, data, env | invoke renderer |
| restorebodyhtml | html | set body's innerHTML |

**Registry authority.** The compiler validates `COMMAND` against
`DOMQUERYCOMMANDREGISTRY.messages` (`js/actors/renderactorprimitives.js:21-36`). That list admits
`sethtml`, `setstyle`, `setvalue`, `setlayout`, `setposition`, `toggleclass`, `property`,
`rewritestyleattrs`, `consolidatestyles`, `panelayout`, the `check*`/`correct*`/`verify*` families and
`settransformations` — and it does **not** admit `html`, `clear`, `remove`, `setattr`, `render` or
`restorebodyhtml`, which earlier revisions of this table listed. A block naming one of the six throws
`[DOMQUERY] unknown COMMAND: <name>`. The registered way to reach a DOM method is `property`:

    { COMMAND: 'property',
      properties: { id: '<target>', name: 'insertAdjacentHTML',
                    arguments: ['beforeend', '<markup>'] } }

`setAttribute` is reached the same way (`name: 'setAttribute', arguments: [<name>, <value>]`).

## 5. Layout

| Command | Required | Response |
|---|---|---|
| panelayout | id, shape, viewport; opt height | `{ APPLIED, MAXWIDTH, SHAPE, ROLE, HEIGHT }` |
| checkoverflow | id; opt options | `{ VIOLATIONS }` |
| checkspacing | id; opt options | `{ VIOLATIONS }` |
| checkoverlap | id; opt options | `{ VIOLATIONS }` |
| checkscrollability | id; opt options | `{ VIOLATIONS }` |
| checkcontrolledoverlay | id; opt options | `{ VIOLATIONS }` |
| correctoverflow | id; opt options | `{ APPLIED, CONVERGED }` |
| correctspacing | id; opt options | `{ APPLIED, CONVERGED }` |
| correctoverlap | id; opt options | `{ APPLIED, CONVERGED }` |
| correctscrollability | id; opt options | `{ APPLIED, CONVERGED }` |
| correctcontrolledoverlay | id; opt options | `{ APPLIED, CONVERGED }` |
| consolidatestyles | id; opt safeprops | `{ APPLIED }` |
| relayout | id; opt options, viewport | `{ APPLIED, CONVERGED, ITERATIONS, CONTEXT, CENSUS, STAGES, FIT, REMAINING, REMAININGTOTAL, WRITTENTOTAL, WARNINGS }` |

## 5b. The relayout pass

The pass is **scheduled**, not run inline: `REGISTERACTORAFTERHOOK('RENDERACTOR',
RENDERRELAYOUTAFTER)` (`js/actors/renderactor.js`) schedules one pass after any message whose type is
in `RELAYOUTTRIGGERTYPES` (`js/actors/renderactorrelayout.js:4-13`), and the schedule fires on the next
animation frame (`RELAYOUTSCHEDULE`, `:540-555`). Consequences a caller must know:

- a pass measured from a construction sees every construction completed in the same turn;
- it acts only on elements that carry an `id`; an element without one is reported `unaddressable`;
- it skips elements with a fixed inline width/height, and it refuses `reorganise` for a focused
element, one whose subtree holds a control, or one with no siblings;
- a proposed change is kept only when the utilisation gain reaches `mingain` and no new violation
appears; otherwise the element's style is restored and the change is reported rolled back;
- `OPTIONS` accepts `kinds`, `mingain`, `slack`, `passes`, `correct`.

## 6. `rewritestyleattrs`

    { COMMAND: 'rewritestyleattrs',
      properties: { id: '<target>', rules: '<env key>' } }

Delegates to `SUREWRITESTYLEATTRS` (see `STYLE-WALKER.md`). Accepts every
rule shape: legacy selectors, step fields, `style`, `stylefn`. Returns
`{ RESPONSE: <count> }`. **Missing-target**: returns `{ ERROR: 'element
not found: <id>' }` and the block throws.

## 7. Missing-target tolerance

The `CHECK*`/`CORRECT*` handlers return `{ APPLIED:false, SKIPPED:'element
not found: <id>' }` for a missing target. The block's throw-on-ERROR path
is not entered for this class.

## 8. Theme

| Command | Required |
|---|---|
| palettegenerate | ruleset; opt overrides |
| setaccent | selector, prop, hex; opt ref |
| optimizecontrast | id; opt themestyles, options |
| optimizeharmony | id; opt themestyles, options |
| optimizetextvisibility | id; opt themestyles, options |
| optimizebuttonvisibility | id |
| verifycontrast | id; opt minratio |
| verifytextvisibility | id |
| verifybuttonvisibility | id |
| verifyharmony | id; opt options |
| checkfocusvisibility | id |

## 9. IO

`crypto`, `persistence`, `loadscript`, `geolocation`, `loadingindicator`,
`registereventlistener`, `createelement`, `createcontainer`,
`createfromhtml`, `property`, `recover`, `ping` — required properties and
responses as in the sources.

## 10. Invariants

- I-1. `properties.id` required except for `getviewport`, `getscreen`,
  `matchmedia`.
- I-2. Every response is `{ RESPONSE: … }` or a rejection.
- I-3. The RENDERACTOR env-slice sentinel is rejected defensively.

## 11. Container construction messages

`PANELBUILD`, `PANEBUILD` and `MODALFORM` are **not** domquery commands. They are message types bound to
RENDERACTOR by block types of their own, so a `domquery` block naming one is refused as
`unknown COMMAND`. Their block types are `panelcontainer`, `panecontainer` and `modalform`
(`PIPELINE-AUTHORING` §3).

| message | fields | reply |
|---|---|---|
| PANELBUILD | `ID`, opt `SHAPE`, `HEIGHT`, `SPEC`, `TRANSFORMERS`, `VIEWPORT`, `OPTIONS` | `{ APPLIED, PANELID, SHAPE, ROLE, MAXWIDTH, GAP, HEIGHT, REPORT, TOKEN }` |
| PANEBUILD | `ID`, opt `SPEC`, `PANELID`, `SIBLINGID`, `EXPECTFOLLOWING`, `SHAPE`, `HEIGHT`, `TRANSFORMERS`, `VIEWPORT`, `OPTIONS` | `{ APPLIED, PANEID, PANELID, SHAPE, ROLE, MAXWIDTH, GAP, HEIGHT, GROW, KIND, CONTEXT, CONTENT, SIBLINGID, REPORT, TOKEN, TRANSFORMERS }` |
| MODALFORM | `ID`, opt `SPEC`, `OPEN`, `CLOSEON`, `BACKDROP`, `TRANSFORMERS`, `VIEWPORT` | `{ APPLIED, MODALID, BACKDROPID, CLOSEID, FORMID, STATUSID, PARTS, OBJECT, RULES, TRANSFORMERS }` |

Naming: every element name is derived from the block id — `-panel`, `-pane`, `-host`, `-backdrop`,
`-close`, `-form`, `-status`, plus `-field-<n>` per form field. No caller writes one of these names;
the block returns them, and the env carries them.

Exactly one of `REPORT` and `TOKEN` is produced: `REPORT` when the pass ran inline (`OPTIONS.immediate`),
`TOKEN` when it was scheduled. `TRANSFORMERS` reports `applied` or `refused`; a refused set is not
applied and the parts it would have altered are left as built.

`CLOSEON` defaults to the complete set — `['close','backdrop','escape']` — and each path leaves one
state: the host hidden with `aria-hidden="true"`, focus restored, and a bubbling `modalclose`
CustomEvent dispatched on the host so a pipeline may react through an ordinary EVENT stage.
