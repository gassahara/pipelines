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

## 3b. The census message, not a command

`ELEMENTCENSUS` is a RENDERACTOR **message**, not a DOMQUERY command: it declares no `command.COMMAND`,
sits in none of the registry's three arrays, and a `domquery` block naming it is refused with
`[DOMQUERY] unknown COMMAND`. It is reached by a block compiler (`layoutrectify`, `legibilityaudit`).

| field | required | meaning |
|---|---|---|
| `ID` | one of ID/VALUE | the element to measure |
| `VALUE` | one of ID/VALUE | an object supplied by the caller; `MEASURED` is false |
| `IDS` | optional | ids whose rects the caller needs |
| `ANCESTORS` | optional | ancestor levels to return, default 3 |
| `SIBLINGS` | optional | return the element siblings in document order |
| `CHILDREN` | optional | return the element's own children, in document order, as records |

Reply: `{ MEASURED, SUBJECTID, CONTENT, CONTEXT, RELATIONS, CHILDREN, VIEWPORT }` — records only, because an
element reference in a payload throws on the mailbox clone. `CHILDREN` is `[]` unless `CHILDREN: true` was
asked for; it is what `id:`-form callers use to obtain the object set (`asciilayout`).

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

**Registry authority.** The compiler validates `COMMAND` against the union of the registry's three
arrays — `DOMQUERYCOMMANDREGISTRY.messages`, `.getters` and `.setters` (`VALIDATEDOMQUERYCOMMAND` in
`js/actors/renderactorprimitives.js`). A command in any one of them is accepted; a command in none
throws `[DOMQUERY] unknown COMMAND: <name>`. `settransformations` is in no array, so a `domquery` block
naming it is refused even though earlier revisions of this document listed it. The registered way to
reach an unlisted DOM method is `property`:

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

The pass is **scheduled**, not run inline. `RELAYOUTSCHEDULE` (`js/actors/renderactorrelayout.js`)
registers one pass after any message whose type is in `RELAYOUTTRIGGERTYPES`, and the pass runs on the
next animation frame. Consequences a caller must know:

- **Opt-out.** `RELAYOUT: 'off'` in the pipeline options disables scheduling for that pipeline.
- **Parse gate.** A message whose target id cannot be parsed schedules nothing: the element is not
  touched and no pass is queued.
- **Coalescing.** Two triggers arriving before the frame collapse into one pass; the earlier token is
  superseded and only the later one reports.
- **Re-schedule.** A pass that ends with work still pending schedules the next frame instead of
  reporting a settled result.
- **Keep rule.** A proposed change is kept only when the utilisation gain reaches `mingain` and no new
  violation appears; otherwise the element's style is restored and the change is reported rolled back.
- a pass measured from a construction sees every construction completed in the same turn;
- it acts only on elements that carry an `id`; an element without one is reported `unaddressable`;
- it skips elements with a fixed inline width/height, and it refuses `reorganise` for a focused
  element, one whose subtree holds a control, or one with no siblings;
- `OPTIONS` accepts `kinds`, `mingain`, `slack`, `passes`, `correct`, `minfill`, `mingap`, `minratio`,
  `correctlegibility`.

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
| PANELBUILD | `ID`, opt `SHAPE`, `HEIGHT`, `TRANSFORMERS`, `VIEWPORT`, `OPTIONS`, `PARENT`, `COLUMNS` | `{ APPLIED, PANELID, SHAPE, ROLE, MAXWIDTH, GAP, HEIGHT, COLUMNS, PARENTID, REPORT, TOKEN }` |
| PANEBUILD | `ID`, opt `SPEC`, `PANELID`, `SIBLINGID`, `EXPECTFOLLOWING`, `SHAPE`, `HEIGHT`, `TRANSFORMERS`, `VIEWPORT`, `OPTIONS`, `SPAN`, `PANEID`, `DISTRIBUTE` | `{ APPLIED, PANEID, PANELID, SHAPE, ROLE, MAXWIDTH, GAP, HEIGHT, GROW, SPAN, DISTRIBUTED, KIND, CONTEXT, CONTENT, SIBLINGID, REPORT, TOKEN, TRANSFORMERS }` |
| MODALFORM | `ID`, opt `SPEC`, `OPEN`, `CLOSEON`, `BACKDROP`, `TRANSFORMERS`, `VIEWPORT` | `{ APPLIED, MODALID, BACKDROPID, CLOSEID, FORMID, STATUSID, PARTS, OBJECT, RULES, TRANSFORMERS }` |

A field the type does not declare is refused by the message validator before the handler runs; a field
left out is simply absent. `PANELBUILD` carries no `SPEC`: a panel's spec is built from `SHAPE`, `HEIGHT`
and `OPTIONS`, and a caller that sends one is refused.

The block properties map onto those fields by name: `spec`, `shape`, `height`, `viewport`, `transformers`
and `open` pass through unchanged; `relayout` becomes `OPTIONS`; `panel` becomes `PANELID`; `sibling`
becomes `SIBLINGID`; `expectfollowing` becomes `EXPECTFOLLOWING`; `closeon` becomes `CLOSEON`; `backdrop`
becomes `BACKDROP`; `parent` becomes `PARENT`; `columns` becomes `COLUMNS`; `span` becomes `SPAN`;
`paneid` becomes `PANEID`; `distribute` becomes `DISTRIBUTE`. A property that resolves to `undefined`
adds no field. The map is applied by `CONTAINERCOMPILER` (`js/factory/blockcompilerscontainers.js`).

`PARENT` addresses the container's host. When it names an element that does not exist, the handler
returns `SKIPPEDELEMENT(PARENT)` and builds nothing; when the panel itself cannot be created it returns
`SKIPPEDELEMENT(PARENT || 'body')`. A skipped construction is a reply, not an error.

Naming: every element name is derived from the block id — `-panel`, `-pane`, `-host`, `-backdrop`,
`-close`, `-form`, `-status`, plus `-field-<n>` per form field. No caller writes one of these names;
the block returns them, and the env carries them.

Exactly one of `REPORT` and `TOKEN` is produced: `REPORT` when the pass ran inline (`OPTIONS.immediate`),
`TOKEN` when it was scheduled. `TRANSFORMERS` reports `applied` or `refused`; a refused set is not
applied and the parts it would have altered are left as built.

`CLOSEON` defaults to the complete set — `['close','backdrop','escape']` — and each path leaves one
state: the host hidden with `aria-hidden="true"`, focus restored, and a bubbling `modalclose`
CustomEvent dispatched on the host so a pipeline may react through an ordinary EVENT stage.

## 11. MODALANIMATE and PANEANIMATE

Two messages, one payload shape, three actions. Sent by the animation block compilers
(`js/factory/blockcompilersanimation.js`), handled by `js/actors/renderactorhandleranimation.js`.

| field | type | meaning |
|---|---|---|
| `ACTION` | string | `START`, `STOP` or `UPDATE` |
| `ANIMATIONID` | string | the block id; every element name derives from it |
| `STATUS`, `COMPLETION` | object | `{ html, role, live, atomic }` — the only two lines |
| `MOTION` | object | `{ svg, ast, kind }`; `svg` is caller markup, `ast` is the frozen timeline |
| `PANEL`, `PARENT` | string | mount names; `PANEL` defaults to `<id>-panel` |
| `SPAN`, `DWELL` | number | layout span and the delay before a modal host leaves |

`START` builds the surface and begins the frame writer; `UPDATE` retargets a live surface (status line,
completion line, motion, restart) without building a second one; `STOP` stops the writer, puts the
completion line into the status element and, for `MODALANIMATE` only, removes the host after `DWELL`.

The reply is one record:

```
{ PHASE, ANIMATIONID, HOSTID, PANEID, STATUSID, GRAPHICID, BACKDROPID, TEXTID,
  MOTIONKIND, MOTIONROOT, FRAME }
```

`BACKDROPID` and the `role="dialog"` panel exist only for `MODALANIMATE`; `PANEANIMATE` returns
`BACKDROPID: null`. A missing target on `UPDATE` or `STOP` replies
`{ ERROR: '[ANIMATION] update target absent: <id>', PHASE: 'absent' }` rather than throwing.

Naming follows §10's rule: names are derived from the block id — `-host`, `-panel`, `-pane`, `-status`,
`-graphic`, `-text`, `-backdrop`, plus `-motion-<n>` for svg elements the caller left unnamed. No caller
writes one of these names; the block returns them and the env carries them.

The frame writer is a `setTimeout` chain at 16 ms anchored to `Date.now()`; there is no `transition`,
`@keyframes` or `<style>` anywhere in this path, and the graphic element is `aria-hidden="true"` because
the meaning lives in the status line.

## 12. PANELEDIT, GETLAYOUT and MODALPANEL

The container family's post-build protocol. Sent by the object's verbs (`REFLECTIVE-OBJECTS.md`), handled by
`js/actors/renderactorhandlercontainers.js`.

| message | purpose | reply |
|---|---|---|
| `PANELEDIT { ACTION: INSERT \| REMOVE \| REMOVETAG \| OPTIONS \| LAYOUT }` | one mutation, never a rebuild | `LAYOUT`, `OPTIONS`, `CONTENT`, `CONTEXT`, `CHANGED`, `DESTROYED`, `SIGNATURE`, `APPLIED`, `APPLIEDFEASIBLE`, `PINNED`, `REASON` |
| `PANELMEASURE { ID, RESERVE }` | measure and decide, **write nothing** | the panel record, `OPTIONS`, `LAYOUT`, `AVAILABLE`, `POSITION`, `APPLIED: false` |
| `GETLAYOUT { ID }` | **element metrics** — `OFFSETWIDTH`, `CLIENTWIDTH`, `SCROLLHEIGHT` — and nothing to do with panels | the raw numbers |
| `PANELAYOUT { ID, SHAPE, VIEWPORT, HEIGHT, FORCE }` | shape a panel as a page column; refuses on a surface a panel already owns | `APPLIED`, `MAXWIDTH`, `SHAPE`, `ROLE`, or `SKIPPED: 'panel-managed:<id>'` |
| `MODALPANEL { ACTION: OPEN \| CLOSE \| BUILD }` | the content modal's lifecycle | ids, `PHASE`, `BACKDROPID` |

**`FORCE`.** `FORCE: true` is the only way to apply a candidate the hard filter refused: the ranked winner never needs
it, the `INFEASIBLE` fallback always does, and `setLayout(name, { force: true })` is the manual form. The reply then
carries `APPLIEDFEASIBLE: false` and `LAYOUT.reason` beginning `forced:`.

**Reply-only names.** `PINNED`, `FALLBACK`, `APPLIEDFEASIBLE` and `REASON` are declared `replyonlytype` in `PANELEDIT`.
Sending any of them is refused before dispatch with `reply-only fields: <names>`; a name the type does not know reads
`undeclared fields: <names>`. `GETTYPESTRUCTURE('PANELEDIT')` prints both sets.

`INSERT` with `REPLACE: true` removes the resident and adds the new node **inside one dispatch** — one verb, one
message. `REMOVETAG` refuses when the subtree holds a live surface and returns `ENTRIES` (up to three holders)
and `MATCHED`; `FORCE: true` proceeds and reports `DESTROYED`. `LAYOUT` applies a decision and emits a bubbling
`panelayout` CustomEvent carrying the layout name, column count and reason.

`MODALPANEL` builds the host and panel through `PANELBUILD` and then opens or closes it: `OPEN` shows the host
and clears `aria-hidden`, `CLOSE` hides it, restores focus and emits `modalclose`. It does not remove the host —
`PANELEDIT REMOVE` does that.

`GETLAYOUT`'s `PANES[]` is what the heuristics see, one entry per pane: `{ ID, INTRINSICW, INTRINSICH, MINWIDTH,
TEXT, BUTTONS, IMAGES, SCROLL, SPAN }`.
