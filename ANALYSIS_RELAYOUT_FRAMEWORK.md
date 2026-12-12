# ANALYSIS — relayout as a framework capability of the renderactor

Mode: ANALYSIS (semantic). Read-only pass over the framework tree; this artefact is the only write.
Artefact identity: root-level artefact for a NEW scope. The tree already carries a ledger at
`.modes/state.json` whose scope is `pipelines-cleanup-c35`, mode EXECUTION, seq 4, with CP4 frozen;
this artefact does not register in it, because doing so would edit a frozen run's state under a
different scope. When this scope is authorised it gets its own ledger.

Framework tree under analysis: `/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines`.
No file under `js/` was modified.

Query verification: PASS. The request names four things — the renderactor, the framework, an
exposed function, and a domquery command usable from blockcompiler — and all four exist as
artefacts of this tree. One part of the request is not a fact of the code and is treated as a
requirement, not a finding: "always execute" has no current implementation to describe.

---

## 1 — REQUIREMENTS

R1. The relayout behaviour becomes a framework capability: one function, owned by the renderactor,
     that scans the drawn document and reorganises, extends or stretches containers so the
     available viewport is used better — and contracts them when the viewport has become smaller.
     Repairing violations is not the objective; it is the guard a fit must pass (P3).
R2. It always executes. "Always" is defined below (section 3, I3) as: once per coalesced burst of
     render-actor DOM-writing messages, and once per viewport change, with no stage, block or app
     required to ask for it.
R3. Its heuristics understand the drawn screen and the context: they take every input the actor
     actually holds — viewport, screen, media queries, computed style, geometry, scroll extents,
     the element census, the render slice, the message and its route — and decide from the
     measured state rather than from a fixed rule list.
R4. The behaviour is callable three ways: directly as a function, as a scheduled pass, and as a
     domquery command that a blockcompiler `domquery` block can carry in `COMMAND`.
R5. The pass reports what it measured, what it changed and what still violates, in a shape that can
     cross the mailbox (JSON-serialisable, no live DOM references).
R6. It must converge and be idempotent: a second pass over an already-correct tree applies nothing.
R7. It must not re-enter itself. A pass writes inline styles; a pass that triggers a pass is an
     infinite loop.

## 2 — CONSTRAINTS

C1. No regex anywhere in the new code (standing project ban). Length and colour handling use
     `parseFloat`, `Number`, `indexOf`, `charAt` — the style of the helpers already in the tree.
C2. One impure operation per block. The full ladder is the implementation of one domquery command;
     it does not add effects at block level.
C3. The framework carries no application vocabulary. No `S1..S6`, no `astropane*`, no astro id.
     The pass classifies through the stylizer core's own model (`computebasespacing`,
     `computepanemaxwidth`), and reports `SKIPPED` when that model is unavailable rather than
     inventing buckets.
C4. Message types are declared with `messagetype(NAME, FIELDS)` and registered with
     `REGISTERMESSAGETYPE`; handlers are registered with
     `REGISTERACTORMESSAGE('RENDERACTOR', TYPE, HANDLER)` and return `{ RESPONSE: … }`
     (`js/actors/renderactorhandlerlayout.js:1-236` is the pattern).
C5. Registries are immutable-by-copy: `copykeys` + `Object.freeze` on a `{ current: … }` ref
     (`js/actors/actorcore.js:49-80, 167-192, 481-537, 723-746`). New registries follow it.
C6. The manifest decides what loads (`js/bootloader.js`), so a new file exists at runtime only with
     a manifest row.
C7. The pass runs in the renderactor, so it may read the DOM directly. It writes `el.style` and, in
     one correction, inserts a wrapper element — both are DOM writes, neither goes through the
     message path.

## 3 — ISSUES

I1 — The capability is half-present and unconnected.
The correction family already exists and already converges: `convergeloop(ROOT, CHECK, KEYFN, FIXFN,
LIMIT)` returns `{applied, converged}` with `LCCORRECTIONMAXITER = 32`
(`js/actors/renderactorcorrections.js:1-17`), and five checks have a paired corrector —
`LCCHECKOVERFLOWDOC`/`LCCORRECTOVERFLOWDOC` (`:131-163`),
`LCCHECKSPACINGDOC`/`LCCORRECTSPACINGDOC` (`:31-80`),
`LCCHECKOVERLAPDOC`/`LCCORRECTOVERLAPDOC` (`:82-101`),
`LCCHECKSCROLLABILITYDOC`/`LCCORRECTSCROLLABILITYDOC` (`:103-115`),
`LCCHECKCONTROLLEDOVERLAYDOC`/`LCCORRECTCONTROLLEDOVERLAYDOC` (`:117-129`).
Each is reachable only by its own message, one check at a time
(`js/actors/renderactorhandlerlayout.js:211-236`). Nothing composes them, nothing measures first,
nothing decides which to run, and nothing runs after a write. `PANELAYOUT`
(`js/actors/renderactorhandlerlayout.js:183-209`) sizes one container from viewport and shape and
is the nearest thing to a layout decision in the tree.
Verdict: "relayout" is not a missing algorithm; it is a missing composition, a missing decision
layer and a missing trigger.

I2 — The trigger seam exists and is singular, but is not yet read.
Every render-actor message passes through exactly one invocation:
`makebehaviour(ACTORNAME)` (`js/actors/actorcore.js:755-761`) calls
`INVOKEHANDLER(ACTORNAME, ENV, MESSAGE)` and returns `ENV` when `OUT.matched !== true`.
`INVOKEHANDLER` is not defined in `actorcore.js`; its home is one of
`js/messageregistry.js`, `js/registerconsumers.js` or the actors core file — not yet read.
This matters structurally: if `INVOKEHANDLER` is the only place a handler runs, then an
after-hook there is the only construction that makes "always" true by construction rather than by
every caller remembering. Verdict: seam located, its owning file *not* established — this is the
first pin of the next read.

I3 — "Always" has no definition in the tree, so it must be given one here.
The mutation surfaces are known by name (`RENDERACTORNAMES`, `js/actors/renderactor.js:29-93`):
`RENDER`, `CLEAR`, `HTML`, `REMOVE`, `SETSTYLES`, `SETATTR`, `TOGGLECLASS`, `CREATEELEMENT`,
`CREATECONTAINER`, `CREATEFROMHTML`, `SETHTML`, `SETPOSITION`, `SETSTYLE`, `SETVALUE`, `SETLAYOUT`,
`REWRITESTYLEATTRS`, `CONSOLIDATESTYLES`, `PANELAYOUT`, `CANONICAL`, `SETACCENT`,
`PALETTEGENERATE`, `OPTIMIZE*`, `CORRECT*`, `RESTOREBODYHTML`, `LOADSCRIPT`, `LOADINGINDICATOR`.
Reads are `GET*`, `MATCHMEDIA`, `CHECK*`, `VERIFY*`, `PROPERTY`, `CRYPTO`, `GEOLOCATION`,
`PERSISTENCE`, `PING`, `REGISTEREVENTLISTENER`.
The rule adopted: a pass follows every message whose handler changes the document — the writers, the
setters, the structural corrections (`CORRECT*`), the optimisers (`OPTIMIZE*`, `CONSOLIDATESTYLES`),
the sizing (`PANELAYOUT`), the theme and palette writers, and the loaders. Two exclusions, both
structural rather than economical: reads (`GET*`, `CHECK*`, `VERIFY*`, `MATCHMEDIA`, `PROPERTY`,
`CRYPTO`, `GEOLOCATION`, `PERSISTENCE`, `PING`, `REGISTEREVENTLISTENER`) change nothing to lay out,
and `RELAYOUT` itself would be the pass triggering its own pass. An earlier draft of this artefact
also excluded the correction and optimise family to save a measurement; that exclusion is
**withdrawn** — a coalesced measurement is cheap, the guard finds its own work already done after a
corrector (`CONVERGED:true`, `APPLIEDTOTAL:0`), and a rule with one fewer special case has one fewer
way to be wrong. Per-message suppression remains (`MESSAGE.RELAYOUT === 'off'`).
A viewport change is the second trigger and it is not a message: nothing writes, so a subscription
funnels it into the same coalesced scheduler — `resize`, `orientationchange`, and a `MatchMedia`
re-check for the width the previous fit used (P2, I9b).

I4 — The report cannot be the checks' return values.
`LCCHECKOVERLAPDOC` attaches live nodes to each violation (`elementaref`, `elementbref`,
`js/actors/renderactorcorrections.js:89`), as do the scrollability and overlay checks (`:107`,
`:121`). Those refs are what the correctors need; they are also unserialisable. A report that
crosses the mailbox with them either throws on structured clone or silently travels as `{}` — the
failure shape the deployment notes call "validated but empty". The pass therefore separates the
*internal* violation (with refs, used by the correctors within the pass) from the *reported*
violation (tag#id strings, capped lists, counts beside the caps).

I5 — Two of the corrections are structural and one is persistent-by-absence.
`LCCORRECTOVERFLOWDOC` inserts a `div` wrapper (`width:80%`, `overflow:scroll`) around the offending
element (`js/actors/renderactorcorrections.js:150-163`), so the corrected tree differs in shape from
the tree the app emitted. Any later `SETHTML`/`HTML` replace of an ancestor destroys the wrapper.
This is the exact interaction observed in the consumer app this session: a press replaces
`#astropanels` innerHTML, and every inline style and wrapper inside it is discarded. An always-on
pass makes structural corrections self-healing; it also means the pass re-wraps after every such
replace. Stated as a cost, not a defect — it is why R7 exists.

I6 — `PANELAYOUT` is the only container-sizing decision, and it has no viewport fallback problem
worth naming, but no reader either: nothing in the files read calls it. It computes `MAXW` through
`SC.computepanemaxwidth(VW, ROLE)` and `SPACING` through `SC.computebasespacing(VW)`
(`js/actors/renderactorhandlerlayout.js:193-194`), and returns
`{APPLIED, MAXWIDTH, SHAPE, ROLE, HEIGHT}`. Those two core calls are the framework's own width
model and are what the relayout context model will report instead of inventing classes (C3).

I7 — `domquery` exposes eleven commands, and none of them is a layout command.
`js/factory/domqueryconstants.js:22-34` holds `domquerygetters` (8), `domquerysetters` (6) and
`domquerymessages` (11). The layout, optimise and verify families are messages with no `domquery`
command in front of them, so a pipeline block cannot reach `checkoverflow`, `rewritestyleattrs`'s
siblings or `panellayout` today. `rewritestyleattrs` is the exception only because the consumer app
already uses it, which means the compiler's command table accepts it (its case lives in
`js/factory/blockcompilersblocks.js`, not yet read). Adding `relayout` therefore has one precedent
in use and no printed command table in the files read: the deciding read is the domquery compiler's dispatch.

I8 — There is no model of viewport use anywhere in the tree.
Every check in `renderactorcorrections.js` is a violation predicate: it answers "is this element
too wide for its container" (`:131-148`), "is this gap under twelve pixels" (`:31-72`), "do these two
positioned boxes intersect" (`:82-94`). None answers "how much of the viewport is this document
actually using", "which container has room to grow", or "which region of the screen is empty". The
consequence is the exact case the request names: a document that passes every check can still put a
480px column inside a 1600px viewport, give a 200px pane a 600px slot, and leave the bottom third of
the screen empty — legal, and a worse use of the screen than the same document laid out to fill it.
`PANELAYOUT` (`renderactorhandlerlayout.js:183-209`) comes nearest and still only applies a role's
max width to one element chosen by the caller; it never looks at what is already drawn.
Verdict: repair primitives exist and converge; the measurement the request is about does not exist,
and it is not derivable from the violation predicates.

I9 — A grow-only fit leaves stale sizes behind, and nothing tells the pass the viewport moved.
Two halves, one defect class.
(a) Stale size: every grow is an inline property. A container stretched to 1520px at a 1600px
viewport keeps `width` on its style attribute when the viewport becomes 900px, and now overflows —
the pass would have to be re-run, and it must be able to *withdraw* its own earlier write rather
than add another. That requires the pass to remember what it wrote, which no current mechanism
provides: the correctors write `el.style` anonymously (`renderactorcorrections.js:79, 100, 114, 128,
157-160`) and the app's own `applied` registry (`../../astro/frontend/pipelines/astro-stages.js:175-188`)
records rule arrays, not the framework's.
(b) No viewport trigger: the always-run hook of P2 fires on DOM-writing messages. A window resize
writes nothing, so a pass that only hangs off writes will never see the case the user names. Every
viewport read in the tree is on demand — `GETVIEWPORT` reads `document.documentElement.clientWidth`
when a message asks (`renderactorhandlerqueries.js:83-86`), `SUDETECTVIEWPORTWIDTH()` when a handler
needs it (`renderactorhandlerlayout.js:86`) — and no subscription appears in the seven files read.
An existing one would live in `js/actors/renderactorevents.js` (97 lines, **unread**); that read
decides whether this is an addition or a duplicate.
Verdict: the shrink case is not a scoring problem, it is a state problem (what did I write) plus a
wiring problem (what tells me the viewport changed). Both are solvable inside the same new file,
which is why they are amendments here rather than a second capability.

## 4 — DEPENDENCIES

D1. `RELAYOUTPASS` → the five check/correct pairs and `LCGETCANDIDATEELEMENTS`
    (`renderactorcorrections.js`), `convergeloop` and `LCCORRECTIONMAXITER` (`:1-17`).
D2. `RELAYOUTPASS` → the stylizer core: `getstylizercore()`, `SUREWRITESTYLEATTRS`,
    `SUCONSOLIDATESTYLES`, `SUAPPLYSTEP`, `SUBUILDLAYOUTPROPERTYMAP`, `SUGETPROPSFROMMAP`,
    `SUCOMPUTEINTRINSICSIZE`, `SUDETECTVIEWPORTWIDTH`, `SUDETECTVIEWPORTHEIGHT`
    (`renderactorhandlerlayout.js:86-98, 171-194`; `renderactorcorrections.js:20-29, 136-139`).
    Absent core → `MISSINGCORE()` (`renderactorhandlerlayout.js:242-244`), never a silent pass.
D3. `RELAYOUTPASS` → the legibility family (optimise/verify contrast, text visibility, button
    visibility, harmony, focus). Named in `RENDERACTORNAMES` (`renderactor.js:78-86`) and
    registered in a handler file not yet read (`renderactorhandlertheme.js`, 180 lines; helpers in
    `renderactorstyle.js`, 827 lines). The report's `legibility` and `focus` keys depend on those
    exact return shapes → **pin before authoring**.
D4. the always-run hook → the file defining `INVOKEHANDLER` (I2) → **pin before authoring**.
D5. the domquery command → `js/factory/blockcompilersblocks.js` (627 lines) for the dispatch case,
    `js/typesystem.js` (421 lines) for validation, `js/factory/domqueryconstants.js` for the list →
    two of three **unread**.
D6. the new file → `js/bootloader.js` (390 lines) manifest row and `provides` list → **unread**.
D7. `LCISINTENTIONALCLIP`, referenced by the overflow corrector (`renderactorcorrections.js:155`),
    is not defined in the files read; its home is `renderactorprimitives.js` (203 lines) →
    **unread**, and the pass inherits whatever it decides.
D8. the viewport subscription → `js/actors/renderactorevents.js` (97 lines) decides whether a
    `resize`/`orientationchange` listener already exists and where it lives → **unread** (I9b, P2).
    `unwrap` (P3) also depends on how the overflow wrapper is identifiable: `renderactorcorrections.js:157-160`
    inserts a bare `div` with no marker, so the pass must mark its own (P5) and must not remove an
    unmarked one.

## 5 — AFFECTED FILES

Read whole (pinned):

| file | sha256 | lines | bytes |
|---|---|---|---|
| js/actors/renderactor.js | 0901c2dd2f2d24488d20573373a36ac53465a256adfc0d8ef57dab504b3ca1fc | 266 | 8683 |
| js/actors/actorcore.js | 428c0c3ccfe844402d1a494341f307be7777df169eb61fda23338ddbf0370732 | 765 | 23877 |
| js/actors/renderactorhandlerlayout.js | e010ebf0f6244301e891349700b85b5774cd78c1319d20638b89121ae50b9099 | 244 | 9483 |
| js/actors/renderactorcorrections.js | 20664820ddd45588d75bd95152b0ed57f0d76c04768ecc50f9dcefd24883dc14 | 163 | 8676 |
| js/actors/renderactorhandlerqueries.js | ec80ad08a9cd199666f4f8fae14b6621248acb51066fb6f67e966d25a78f9961 | 152 | 5446 |
| js/factory/blockcompiler.js | 6ce0a196cc4eb8925faf222daeffa1f85646220cf07f0c7adef6fdb4f8546730 | 149 | 5608 |
| js/factory/domqueryconstants.js | 863829ee8d794879ace0992a41434e4640a40c7f93e143567f1a7e947672c476 | 34 | 493 |

To pin before authoring (declared unread, sizes only):

| file | lines | bytes | what it decides |
|---|---|---|---|
| js/messageregistry.js (or registerconsumers.js) | 236 | 7133 | where `INVOKEHANDLER` lives and its exact contract (D4) |
| js/typesystem.js | 421 | 17047 | the validation partition that must accept `relayout` (D5) |
| js/factory/blockcompilersblocks.js | 627 | 31694 | the domquery dispatch and how a COMMAND becomes a message (D5) |
| js/bootloader.js | 390 | 19576 | manifest row for the new file (D6) |
| js/actors/renderactorprimitives.js | 203 | 7472 | `LCISINTENTIONALCLIP`, `SUDETECTVIEWPORT*` (D7) |
| js/actors/renderactorstyle.js | 827 | 37866 | the optimise/verify return shapes (D3) |
| js/actors/renderactorhandlertheme.js | 180 | 6976 | registration of the optimise/verify messages (D3) |
| js/actors/renderactorevents.js | 97 | 3302 | whether a DOM MutationObserver can re-enter the actor (R7) |
| js/actors/renderactorhandlersetters.js | 237 | 7852 | the write handlers whose completion the trigger keys on (I3) |
| js/actors/renderactorhandlercanonical.js | 160 | 5576 | CANONICAL semantics (`RENDERACTORNAMES:73`) |
| js/actors/renderactorhandlerio.js | 315 | 12355 | HTML/SETHTML/REWRITESTYLEATTRS registration sites |

Out of scope: `js/blocks/`, `js/nodes/`, `docs/`, and the astro consumer tree
(`../../astro/frontend/pipelines`), which is the subject of `astro/ANALYSIS_RELAYOUT.md` and a
separate scope.

## 6 — WORK ITEMS

W1. Pin D4 (`INVOKEHANDLER`) and D5 (domquery dispatch + validation) — the two reads that decide
    the shape of P2 and P4.
W2. Pin D3 (legibility return shapes) so the report's `legibility`/`focus` keys are copied rather
    than guessed.
W3. Author `js/actors/renderactorrelayout.js`: the measurement, the fit policy and its three
    transformations, the guard ladder, the report, the export set, the message type and its handler,
    and the registrations (P1, P3).
W4. Add the generic after-hook registry to `actorcore.js` and call it at the single invocation seam
    (P2).
W5. Register the renderactor's after-hook and the `RELAYOUT` name (P2).
W6. Add `relayout` to the command lists and the compiler dispatch (P4).
W7. Manifest row for the new file (P4/D6).
W8. Prove the four properties that make it safe: idempotence, no re-entry, bounded iterations,
    serialisable report (P5).
W9. Pin D8 and decide the viewport trigger: install `RENDERRELAYOUTWATCH` or route an existing
    listener from `renderactorevents.js` into `RELAYOUTSCHEDULE` (P2, I9b).

## 7 — PROPOSALS

### P1 — One pass, one report contract, a fixed export set

- ID: P1
- PROBLEM: I1. The check and correction pairs exist and converge individually, but nothing composes
  them, and every one of them is reachable only by its own message.
- RATIONALE: a single pass is what makes measurement, precedence and reporting one decision. The
  pairs stay exactly as they are; the pass sequences them, measures once before and once after,
  and reports. Every existing message keeps working, so nothing in the tree regresses.
- INTENDED CHANGE: create `js/actors/renderactorrelayout.js` with exactly these globals and no
  others. Bodies are authored in INSTRUCTIONS; the contract is fixed here.
  - `var LAYOUTPASSLADDER = Object.freeze([...])` — the ordered stage rows, each
    `{NAME, CHECK, CORRECT, KEYFN, GUARD}` where `GUARD` returns false to skip the stage:
    1 `overflow` → `LCCORRECTOVERFLOWDOC`, as the guard's last resort rather than its first act: the
      corrector wraps the element in an 80%-wide scroll container
      (`renderactorcorrections.js:150-163`), which caps the element's width and therefore *lowers*
      utilisation — so the fit policy runs first (P3) and the wrap is applied only to an element that
      no stretch, extend or reorganise could fit;
    2 `overlay` → `LCCORRECTCONTROLLEDOVERLAYDOC` (stacking before overlap resolution);
    3 `overlap` → `LCCORRECTOVERLAPDOC`;
    4 `spacing` → `LCCORRECTSPACINGDOC`;
    5 `scrollability` → `LCCORRECTSCROLLABILITYDOC`;
    6 `legibility` → the optimise family (D3);
    7 `focus` → report-only unless `OPTIONS.correctfocus === true`.
  - `function RELAYOUTCONTEXT(ROOT)` → `{VIEWPORTWIDTH, VIEWPORTHEIGHT, SCREENWIDTH,
    SCREENHEIGHT, AVAILWIDTH, AVAILHEIGHT, DPR, SCROLLX, SCROLLY, DOCUMENTWIDTH, DOCUMENTHEIGHT,
    SPACING, PANEMAXWIDTH}`; `SPACING`/`PANEMAXWIDTH` come from the core (D2, C3) or are `null`
    with a `WARNINGS` row naming the missing core call.
  - `function RELAYOUTCENSUS(ROOT)` → `{ELEMENTS, POSITIONED, BUTTONS, TEXT, SCROLLCONTAINERS,
    IMAGES, IDS}` where `IDS` counts duplicates (a list of repeated ids, capped).
  - `function RELAYOUTPASS(ROOTORID, OPTIONS)` → the report (below). Synchronous. `ROOTORID` is an
    element or an id string; an id that resolves to nothing returns a report with
    `CONVERGED:false, REMAINING:[{KIND:'root-absent'}]` and never throws.
  - `function RELAYOUTSCHEDULE(ROOTORID, OPTIONS)` → token; one coalesced run per animation frame
    (P5).
  - `function RELAYOUTLAST()` → last report, or `null`.
  Report shape (JSON-serialisable, no DOM refs — I4):
    ```
    { PASS, ROOT, TRIGGER, DURATIONMS,
      CONTEXT: {...as RELAYOUTCONTEXT..., UTILISATIONBEFORE, UTILISATIONAFTER},
      CENSUS:  {...as RELAYOUTCENSUS...},
      FIT:     [{ELEMENT:'tag#id', KIND:'stretch'|'extend'|'reorganise'|'shrink'|'reflow'|'unwrap',
                 FROM, TO, GAIN, KEPT}],
      FITKEPT, FITROLLEDBACK, FITWITHDRAWN,
      STAGES:  [{NAME, APPLIED, CONVERGED, ITERATIONS}],
      APPLIED: {overflow, overlay, overlap, spacing, scrollability, legibility, focus},
      APPLIEDTOTAL, CONVERGED, ITERATIONS,
      WRITTEN: [{ELEMENT:'tag#id', PROPERTY, VALUE}], WRITTENTOTAL,
      REMAINING: [{KIND, ELEMENT:'tag#id', DETAIL}], REMAININGTOTAL,
      WARNINGS: [] }
    ```
    `FIT` carries the objective (P3); `STAGES` carries the guard. A report whose `FIT` is empty and
    whose `APPLIEDTOTAL` is zero is the correct answer for a page that already fills its viewport —
    and the two are never confused, because one counts viewport gains and the other counts repairs.
    Caps: `WRITTEN` 200, `REMAINING` 100, each with its `…TOTAL` beside it (a capped list without
    a total reads as a census and is not one).
- AFFECTED FILES: new `js/actors/renderactorrelayout.js`.
- AFFECTED SECTIONS: whole file (new).
- RELEVANT TERMS: pass, stage, ladder, census, context, report, WRITTEN, REMAINING, converged.
- ACCEPTANCE CRITERIA: (a) the file defines exactly the globals listed and `js/bootloader.js`
  lists them; (b) `RELAYOUTPASS(document.body, {})` on an untouched page returns
  `APPLIEDTOTAL === 0` and `CONVERGED === true`; (c) a second call over the same tree returns
  `APPLIEDTOTAL === 0` and the same `CENSUS` — idempotence; (d) `JSON.parse(JSON.stringify(report))`
  round-trips and contains no `[object]`-shaped values (I4); (e) no regex literal or `RegExp`
  constructor appears in the file (C1); (f) `node --check` exits 0.

### P2 — The always-run seam: a generic after-hook, registered by the renderactor

- ID: P2
- PROBLEM: I2, I3. There is no trigger at all, and the only place a trigger can be total is the
  single invocation seam, whose owning file is not yet read.
- RATIONALE: a layout-specific call inside the core would be the framework's core knowing about
  layout. A generic after-hook registry costs one declaration block in `actorcore.js` beside the
  five registries that already exist there (C5), gives every future actor the same seam, and makes
  "always" a property of construction: the renderactor registers once, and no handler can forget.
  The trigger set is a decision, so it is written down (I3) rather than left to each caller.
- INTENDED CHANGE:
  - `js/actors/actorcore.js` — add, immediately after `REGISTERACTORHANDLER` (line 47), the
    registry in the tree's idiom:
    `var ACTORAFTERHOOKSREF = { current: Object.freeze({}) };`
    `function REGISTERACTORAFTERHOOK(ACTORNAME, FN) { … }` (push into a copied array per actor,
    `Object.freeze`), `function GETACTORAFTERHOOKS(ACTORNAME) { … }` returning `[]`,
    `function DISPATCHAFTERHOOKS(ACTORNAME, ENV, MESSAGE, OUT) { … }` calling each hook with
    `(ENV, MESSAGE, OUT)`, each inside `try { } catch (E) { }` so a failing hook cannot fail the
    message it followed.
  - the file that defines `INVOKEHANDLER` (D4) — after a handler has been matched and invoked, call
    `DISPATCHAFTERHOOKS(ACTORNAME, ENV, MESSAGE, OUT)`. This is one statement placed where the
    handler's result is known; the exact line is authored after that file is read.
  - `js/actors/renderactor.js` — add `RELAYOUT: 'RELAYOUT'` to `RENDERACTORNAMES` (after line 75,
    beside `PANELAYOUT`), and after `REGISTERDISPATCH('RENDERACTOR', RENDERBEHAVIOR)` (line 101):
    `REGISTERACTORAFTERHOOK('RENDERACTOR', RENDERRELAYOUTAFTER);`
  - `js/actors/renderactorrelayout.js` — `var RELAYOUTTRIGGERTYPES = Object.freeze({RENDER:1,
    CLEAR:1, HTML:1, REMOVE:1, SETSTYLES:1, SETATTR:1, TOGGLECLASS:1, CREATEELEMENT:1,
    CREATECONTAINER:1, CREATEFROMHTML:1, SETHTML:1, SETPOSITION:1, SETSTYLE:1, SETVALUE:1,
    SETLAYOUT:1, REWRITESTYLEATTRS:1, CONSOLIDATESTYLES:1, PANELAYOUT:1, CANONICAL:1,
    SETACCENT:1, PALETTEGENERATE:1, CORRECTOVERFLOW:1, CORRECTSPACING:1, CORRECTOVERLAP:1,
    CORRECTSCROLLABILITY:1, CORRECTCONTROLLEDOVERLAY:1, OPTIMIZECONTRAST:1, OPTIMIZEHARMONY:1,
    OPTIMIZETEXTVISIBILITY:1, OPTIMIZEBUTTONVISIBILITY:1, RESTOREBODYHTML:1, LOADSCRIPT:1,
    LOADINGINDICATOR:1});` — every message that writes; `RELAYOUT` is absent from the set by
    construction (self-trigger), which is the only exclusion that is not "this message writes
    nothing".
  - `function RENDERRELAYOUTAFTER(ENV, MESSAGE, OUT)` that returns immediately unless
    `RELAYOUTTRIGGERTYPES[MESSAGE.TYPE] === 1`, honours `MESSAGE.RELAYOUT === 'off'` and
    `OPTIONS.force` (I3), and otherwise calls `RELAYOUTSCHEDULE(MESSAGE.ID || 'body', {trigger:
    MESSAGE.TYPE})`. Because the hook schedules on the next frame, the triggering message's response
    is sent before the pass runs (`DISPATCHRESPOND`, `actorcore.js:115-130`); a caller that needs the
    settled layout calls the `relayout` command instead, which returns its report synchronously (P4).
    The two are deliberate: always-run is post-response, on-demand is inline.
  - `function RENDERRELAYOUTWATCH()` — installs the viewport subscription exactly once, guarded by
    `RELAYOUTWATCHED`, and returns whether it is installed. It listens on `window` for `resize` and
    `orientationchange`, and schedules a pass on the last root with
    `{trigger: 'viewport', viewport: {VIEWPORTWIDTH, VIEWPORTHEIGHT}}`; where `window.matchMedia`
    exists it also re-checks the width the previous pass recorded and schedules only when the width
    moved by more than `OPTIONS.resizethreshold` (default 8px), so a resize storm costs one pass. It
    is called from the same registration block as the after-hook, so a page that loads the actor
    always has it. If `renderactorevents.js` (D8) already installs one, this function is not added
    and the existing listener is routed into `RELAYOUTSCHEDULE` instead — the pin decides which of
    the two operations lands.
- AFFECTED FILES: `js/actors/actorcore.js`; the `INVOKEHANDLER` home (D4); `js/actors/renderactor.js`;
  `js/actors/renderactorrelayout.js`.
- AFFECTED SECTIONS: `actorcore.js` registry block (after 47); the invocation seam (D4);
  `renderactor.js` `RENDERACTORNAMES` (29-93) and registration (101); the new file's hook.
- RELEVANT TERMS: after-hook, trigger set, coalescing, suppression, matched handler.
- ACCEPTANCE CRITERIA: (a) a `GETPOSITION` message leaves `RELAYOUTLAST()` unchanged — reads do not
  trigger; (b) one `SETHTML` message produces exactly one pass, with `TRIGGER === 'SETHTML'` in the
  report; (c) three `SETSTYLE` messages inside one frame produce exactly one pass (coalescing);
  (d) `MESSAGE.RELAYOUT === 'off'` produces none; (e) a hook that throws does not change the
  message's own response; (f) `actorcore.js` still parses and its five existing registries behave
  unchanged (the new block only appends).

### P3 — The fit policy: score the drawn document, then reorganise, extend or stretch

- ID: P3
- PROBLEM: I8. Nothing in the tree scores how much of the viewport the drawn document uses, so the
  pass has no objective beyond "no violations". A 480px column inside a 1600px viewport, a container
  holding 200px of content in a 600px slot, a third column one line deep: all legal, all wasteful,
  and all invisible to `renderactorcorrections.js`.
- RATIONALE: the objective is the score, not the absence of violations. Once utilisation is measured,
  reorganise / extend / stretch stop being adjectives and become three transformations, each with a
  bound and a measured gain — which is what lets the pass say what it changed and why, and what lets
  it refuse a change that gains nothing. The ladder P1 defines then has a different job: it is the
  guard a fit must survive, not the point of the pass.
- INTENDED CHANGE: in `js/actors/renderactorrelayout.js`,
  - `function RELAYOUTMEASURE(ROOT, OPTIONS)` → one row per container
    `{ORDER, ELEMENT:'tag#id', RECT, CLIENT, SCROLL, MINCONTENT, HEADROOMX, HEADROOMY, FILL,
    GROWABLE, SPANNABLE, FIXED}` plus document totals
    `{USEDAREA, VIEWPORTAREA, UTILISATION, DEADSPACE, BOTTOMGAP, EMPTYCOLUMNS}`. `MINCONTENT` comes
    from the intrinsic-size function the overflow check already uses
    (`renderactorcorrections.js:136-139`); `HEADROOMX`/`HEADROOMY` are the parent's content box minus
    the size the container needs; `FILL` is content height over client height; `FIXED` marks a
    container whose size the app authored inline — the pass may grow it, never shrink it.
  - dead space, since it is what the three transformations exist to reclaim: sibling gaps above
    `OPTIONS.mingap` (the eligible-child walk of `LCCHECKSPACINGDOC`, `renderactorcorrections.js:31-72`,
    measures exactly this), containers with `FILL < OPTIONS.minfill` (default 0.5), and the region
    below the last element inside the root's content box (`BOTTOMGAP`).
  - three transformations, each scored by area recovered and each bounded:
    `stretch` — raise a growable container's width toward its parent's content width (`flexGrow`,
    grid span or `width`) when `HEADROOMX > 0`; bound: never below `MINCONTENT`, never past the
    parent's content box, and never a fixed width on a container that shares its row with another
    stretched container — one sibling at 100% leaves nothing for the second, so a shared row takes a
    `flexGrow` share or is not stretched at all (corrected in iteration 2, section 12).
    `extend` — raise a container's height to `min(parent available height, MINCONTENT + OPTIONS.slack)`
    when `HEADROOMY > 0` and it alone occupies its row; bound: never introduces a scrollbar the
    container did not already have.
    `reorganise` — move a container into a row or column that has headroom; bound: same-parent
    reordering only, or a target parent explicitly named in `OPTIONS.movable`; never an element that
    holds focus, contains a form control, or is the ancestor of either.
  - three contracting transformations, which is how the smaller-viewport case is served (I9a). They
    apply only to properties the pass itself wrote in an earlier pass — the revocable record below —
    and never to `FIXED` inline sizing the app authored:
    `shrink` — withdraw a previous stretch: the container returns to `max(MINCONTENT, parent content
    width)` at the current viewport; bound: never below `MINCONTENT`, never below the app's authored
    minimum if the style carried one.
    `reflow` — reduce the number of columns the parent is laying out when `columns × MINCONTENT`
    exceeds the parent's content width; bound: only on a parent the pass itself laid out (a parent
    whose column count it wrote), or one named in `OPTIONS.flowable`.
    `unwrap` — remove a framework-inserted overflow wrapper once the wrapped element fits again;
    bound: only a wrapper this pass inserted (marked at insertion, P5), never an authored one.
  - `var RELAYOUTRECORD = { WRITTEN: [] }` — the revocable record. Every property the pass writes is
    appended as `{ELEMENTID, PROPERTY, PREVIOUS, WRITTEN, PASS}`; a later pass reads it to decide
    what it may withdraw and what it must leave alone, and it is reconciled against the live
    `style` attribute before use (an element re-emitted by the app is gone from the DOM, and its
    entry is dropped rather than trusted). Inline sizing the app wrote is `FIXED`: a shrink is
    reported for it, never applied to it.
  - the score is recomputed against the *current* viewport on every pass, so a smaller viewport is
    not a failure state: content occupying more of a smaller screen scores higher, and the pass may
    correctly do nothing. What it may not do is leave a size that was optimal for the previous
    viewport in place.
  - order of operations: measure → propose all three kinds for every container, ranked by gain →
    apply one → re-measure → keep it only if `UTILISATION` rose by at least `OPTIONS.mingain`
    (default 0.02) and the guard reported no new violation → otherwise restore that container's
    recorded style *attribute string* exactly (`setAttribute('style', SNAPSHOT)`; per-property
    assignment cannot restore a property that was absent, so byte-identity would fail — corrected in
    iteration 2, section 12) and move to the next. One at a time is what makes rollback exact and
    the report honest about which change produced which gain.
  - the guard runs after the fit decisions, never before: `RELAYOUTPASS` computes `CONTEXT` and `CENSUS` once, then walks `LAYOUTPASSLADDER` in order,
    calling each row's `CORRECT` on the root (each corrector already converges internally, P1/I1),
    recording `{NAME, APPLIED, CONVERGED}` per row, accumulating `WRITTEN` by diffing the inline
    `style` attribute of every element the row touched (snapshot before, snapshot after; no
    interception of `style` writes is available), and re-running the ladder when a stage applied and
    `OPTIONS.passes` (default 2) allows another round.
  - Stage guards read the context and never the DOM twice: `overflow` is skipped when
    `CONTEXT.SPACING === null` (its corrector needs the property map, D2); `overlap` is skipped
    when `CENSUS.POSITIONED < 2`; `spacing` is skipped when `CENSUS.ELEMENTS === 0`; every skipped
    row is recorded in `STAGES` with `APPLIED: 0` and a `WARNINGS` entry naming the reason.
  - `OPTIONS` accepted, all optional: `{passes, mingap, minratio, viewportwidth, height, limit,
    correct, correctfocus, force, trigger, kinds}`. `OPTIONS.kinds` restricts the ladder to named
    rows; absence means all.
  - `WRITTEN` records `{ELEMENT, PROPERTY, VALUE}` from the after-snapshot, so the consumer can tell
  which properties the framework now owns on which element — the fact a later app-level layout pass
  needs in order not to fight it.
- AFFECTED FILES: `js/actors/renderactorrelayout.js`.
- AFFECTED SECTIONS: `RELAYOUTPASS`, `RELAYOUTMEASURE`, `LAYOUTPASSLADDER`, `RELAYOUTCONTEXT`,
  `RELAYOUTCENSUS`.
- RELEVANT TERMS: utilisation, dead space, headroom, fill, mincontent, stretch, extend, reorganise,
  gain, mingain, rollback, guard, stage.
- ACCEPTANCE CRITERIA: (a) a 1600x900 root holding a single 480px column reports
  `UTILISATION` near 0.3, a `BOTTOMGAP` above zero and a `stretch` proposal for that column; after
  the pass the column's rect width equals the parent's content width and `UTILISATION` has risen;
  (b) a container whose `MINCONTENT` height is 200px inside a 600px slot receives `extend` only up to
  `MINCONTENT + slack`, never to 600px when `slack` is smaller, and gains no scrollbar;
  (c) `reorganise` refuses to move an element that holds focus or contains a form control, and the
  refusal appears in the report as a `REMAINING` row, not as silence; (d) a transformation that would
  raise `UTILISATION` by less than `mingain` is not applied (`APPLIEDTOTAL` unchanged);
  (e) every rolled-back container's inline `style` attribute is byte-identical to its pre-pass value;
  (f) a page already at `UTILISATION > 0.9` yields `APPLIEDTOTAL === 0`; (g) the score is measured
  once per pass and reported before and after (`CONTEXT.UTILISATIONBEFORE` / `UTILISATIONAFTER`);
  (h) the guard criteria of the ladder still hold: `overlap` is skipped with a `WARNINGS` row when
  `CENSUS.POSITIONED < 2`, `OPTIONS.kinds: ['spacing']` writes only margins, and every `WRITTEN` row
  matches the element's live inline value after the pass; (i) a pass at 1600px that stretched a
  container, followed by a pass at 900px on the same tree, withdraws that width (`FIT` row `shrink`,
  `KEPT:true`, `FITWITHDRAWN > 0`), the element's rect width is no greater than its parent's content
  width, and no horizontal overflow exists afterwards; (j) the same shrink over a container whose
  width the app authored inline leaves it untouched, reports `FIXED` in `WARNINGS`, and still fits
  the rest of the tree around it.

### P4 — The domquery command, and the block-visible contract

- ID: P4
- PROBLEM: I7. A block can reach eleven commands and none of them is layout, so the pass is
  reachable from code but not from a pipeline.
- RATIONALE: the command must be classified correctly, not merely added. `relayout` carries neither
  `value`, `rules` nor `classname`; if it were listed among the setters, the validator that demands
  one of those fields for every setter would refuse every correct call. It is a message command,
  exactly as `property` is, and it requires an `id`, so it is not id-exempt.
- INTENDED CHANGE:
  - `js/factory/domqueryconstants.js:31-34` — `domquerymessages` becomes:
    ```
    var domquerymessages = Object.freeze([
      'gethtml', 'getvalue', 'getstyle', 'getposition', 'getlayout',
      'sethtml', 'setposition', 'setstyle', 'setvalue', 'setlayout', 'toggleclass', 'property',
      'relayout'
    ]);
    ```
    `domquerygetters` and `domquerysetters` are unchanged: the validator demands a `value`, `rules`
    or `classname` for every setter entry (that requirement is visible as `setter_reqs` in the older
    snapshot's command registry; the live validator is in `js/typesystem.js`, unread), so a setter
    entry would refuse every correct `relayout` call.
  - `js/actors/renderactorrelayout.js` — declare and register the message next to the pass:
    ```
    var RELAYOUTTYPE = messagetype('RELAYOUT', {
      ID: stringtype(),
      OPTIONS: optionaltype(objecttype())
    });
    REGISTERMESSAGETYPE(RELAYOUTTYPE);
    REGISTERACTORMESSAGE('RENDERACTOR', RELAYOUTTYPE, RENDERHANDLER_RELAYOUT);
    ```
    and `function RENDERHANDLER_RELAYOUT(ENV, ARGS)` → `requireelement` (fallback `null`), on miss
    `SKIPPEDELEMENT(ARGS.ID)` — the layout family's convention (`renderactorhandlerlayout.js:82-92`),
    not the queries family's `FAILEDELEMENT` (`renderactorhandlerqueries.js:39-43`); on success
    `{ RESPONSE: { APPLIED: R.APPLIEDTOTAL, CONVERGED: R.CONVERGED, ITERATIONS: R.ITERATIONS,
    CONTEXT: R.CONTEXT, STAGES: R.STAGES, REMAINING: R.REMAINING, REMAININGTOTAL: R.REMAININGTOTAL,
    WRITTENTOTAL: R.WRITTENTOTAL } }`.
  - `js/typesystem.js` — add `'relayout'` to whichever list the domquery block validator partitions;
    the exact expression is authored after the read (D5), because the live file's partition is not
    the one printed in the older snapshot.
  - `js/factory/blockcompilersblocks.js` — add the `relayout` case to the domquery dispatch so a
    block's `{COMMAND: 'relayout', properties: {id: …}}` becomes the `RELAYOUT` message with
    `OPTIONS` forwarded. Authored after the read (D5): if the dispatch maps commands to messages
    generically, the case is a row in that table; if it switches per command, it is a `case`.
  - `js/bootloader.js` — manifest row for `actors/renderactorrelayout.js` with
    `provides: ['RELAYOUTPASS','RELAYOUTSCHEDULE','RELAYOUTLAST','RENDERRELAYOUTAFTER',
    'RELAYOUTCONTEXT','RELAYOUTCENSUS']`, placed after `actors/actorcore.js` and before
    `actors/renderactor.js` in load order, since the file registers the after-hook at load (P2).
- AFFECTED FILES: `js/factory/domqueryconstants.js`, `js/actors/renderactorrelayout.js`,
  `js/typesystem.js`, `js/factory/blockcompilersblocks.js`, `js/bootloader.js`.
- AFFECTED SECTIONS: `domquerymessages` (31-34); the new file's registration block; the validator's
  domquery list; the compiler's dispatch; the manifest.
- RELEVANT TERMS: domquery command, message command, setter requirement, dispatch case, manifest row,
  provides.
- ACCEPTANCE CRITERIA: (a) a block declaring
  `makeblock('lay', 'domquery', null, {command: {COMMAND: 'relayout', properties: {id: 'approot'}},
  inputs: [], outputs: {}}) ` compiles and, on run, returns the report shape of P1; (b) a block with
  no `id` is refused by the validator with the missing-id error, not silently skipped;
  (c) `domquerymessages` contains `relayout` exactly once and `domquerysetters` does not;
  (d) the three lists stay disjoint in the way the validator relies on (message-only membership, no
  setter requirement); (e) boot order puts the new file before `renderactor.js` and the app boots
  with `RELAYOUTPASS` defined (a boot probe asserting `typeof RELAYOUTPASS === 'function'`).

### P5 — Safety: no re-entry, bounded work, serialisable evidence

- ID: P5
- PROBLEM: R7, I4, I5. A pass writes `el.style` and inserts wrappers; `ENSUREEVENTOBSERVER`-style
  machinery and any `MutationObserver` in `renderactorevents.js` (unread) can turn one pass into a
  storm. And the correctors' violation objects carry live nodes.
- RATIONALE: the three properties are cheap to state and impossible to add later without re-authoring
  the file: a pass counter (monotone), a re-entry latch, a frame-coalesced scheduler, and a report
  built from descriptors rather than nodes. Stating them as acceptance criteria is what stops the
  next cycle from shipping a pass that "works on my page".
- INTENDED CHANGE: in `js/actors/renderactorrelayout.js`,
  - `var RELAYOUTSTATE = { PASS: 0, SCHEDULED: null, INPASS: false };`
  - `RELAYOUTSCHEDULE` returns the existing token when a run is already scheduled for the frame,
    and otherwise sets `RELAYOUTSTATE.SCHEDULED` to a token, schedules one `requestAnimationFrame`
    (falling back to `setTimeout(fn, 0)` where `requestAnimationFrame` is undefined), and clears the
    token before invoking `RELAYOUTPASS` — so N writes in one frame produce one pass and the token
    cannot be reused.
  - `RELAYOUTPASS` sets `RELAYOUTSTATE.INPASS = true` for the duration and rejects a call that
    arrives while it is true by returning
    `{CONVERGED:false, APPLIEDTOTAL:0, REMAINING:[{KIND:'reentry'}], WARNINGS:['reentry refused']}`
    without touching the DOM.
  - The report is built by mapping every violation to `{KIND, ELEMENT: tag + (id ? '#'+id : ''),
    DETAIL}`; `elementref`/`elementbref` never leave the pass (I4), and `WRITTEN` is diffed from
    `getAttribute('style')` before/after each stage.
  - The structural correction (I5) is recorded in `WRITTEN` as
    `{ELEMENT:'tag#id', PROPERTY:'wrapper', VALUE:'width:80%;overflow:scroll'}` and the wrapper is
    marked at insertion with `data-relayout="wrapper"`, so `unwrap` (P3) can tell a framework
    wrapper from an authored one — the corrector as it stands inserts a bare `div` with no marker
    (`renderactorcorrections.js:157-160`), which is why the marker is part of this proposal and not
    an assumption about the existing code.
- AFFECTED FILES: `js/actors/renderactorrelayout.js`.
- AFFECTED SECTIONS: `RELAYOUTSCHEDULE`, `RELAYOUTPASS`, the report builder.
- RELEVANT TERMS: re-entry latch, coalescing, monotone pass counter, descriptor, structural
  correction.
- ACCEPTANCE CRITERIA: (a) with a `MutationObserver` installed on the root as a tripwire, one pass
  produces exactly one pass (`RELAYOUTSTATE.PASS` increments by 1) and no second scheduled run;
  (b) a pass invoked from inside a pass returns the `reentry` report and leaves the DOM unchanged;
  (c) `PASS` is strictly increasing across the session; (d) a tree with an element whose intrinsic
  width exceeds its container converges in at most `LCCORRECTIONMAXITER` iterations and reports
  `CONVERGED:true` or `REMAININGTOTAL > 0`, never a hang; (e) the report survives
  `structuredClone`/`postMessage` unchanged.

## 8 — TERM INVENTORY

| term | definition | home |
|---|---|---|
| pass | one execution of `RELAYOUTPASS`: measure, fit, guard, re-measure, report | new file |
| stage | one row of `LAYOUTPASSLADDER`: one check/correct pair plus its guard | new file |
| ladder | the ordered stage list; order is the heuristic (P3) | new file |
| utilisation | used content area over viewport area, measured per pass before and after; the objective | new file |
| dead space | area inside the viewport the document does not use: over-wide gaps, under-filled containers, the region below the last element | new file |
| headroom | a parent's content box minus the size a child needs; the room a stretch or extend can claim | new file |
| fill | content height over client height for one container; below `minfill` it is a candidate for extend | new file |
| mincontent | the intrinsic size an element needs, from the core's intrinsic-size function | `renderactorcorrections.js:136-139` |
| stretch | grow a container's width to its parent's content width, bounded by mincontent and the parent | new file |
| extend | grow a container's height toward `mincontent + slack`, bounded by the parent and by not introducing a scrollbar | new file |
| reorganise | move a container into a row or column that has headroom, bounded by same-parent order and focus/control safety | new file |
| gain / mingain | area recovered by one transformation, and the minimum that makes it worth applying (default 0.02 of the viewport) | new file |
| shrink | withdraw a previous stretch so a container fits the now-smaller parent, floor at mincontent | new file |
| reflow | reduce the column count of a parent the pass laid out when columns × mincontent no longer fits | new file |
| unwrap | remove a framework-inserted overflow wrapper once the element it wraps fits again | new file |
| revocable record | `RELAYOUTRECORD`: every style property the pass wrote, with its previous value and the pass that wrote it, so a later pass can withdraw it | new file |
| stale fit | a size that was correct for a previous viewport and is still on the element; the thing shrink/reflow/unwrap exist to remove | new file |
| fixed | inline sizing the app authored; the pass may grow around it and may report it, never shrink it | new file |
| context | the measured screen model: viewport, screen, DPR, scroll, document, spacing, panemaxwidth | new file |
| census | element counts by kind plus duplicate-id detection, computed once per pass | new file |
| report | the serialisable record of a pass (P1 contract) | new file |
| WRITTEN / REMAINING | per-property changes and surviving violations, capped with totals | new file |
| trigger set | the writing messages after which a pass is scheduled (I3) | new file |
| after-hook | a per-actor function invoked after any matched handler (P2) | `actorcore.js` |
| coalescing | one scheduled pass per frame regardless of how many writes preceded it | new file |
| re-entry latch | `INPASS`; a pass inside a pass is refused, not nested | new file |
| message command | a domquery command with no `value`/`rules`/`classname` requirement | `domqueryconstants.js` |
| converge | `{applied, converged}` from one corrector; bounded by `LCCORRECTIONMAXITER` = 32 | `renderactorcorrections.js` |
| structural correction | a correction that changes the tree's shape (the overflow wrapper) | `renderactorcorrections.js:150-163` |
| intentional clip | an element whose clipping is by design; the overflow corrector skips it | `LCISINTENTIONALCLIP`, home unread (D7) |

## 9 — ACCEPTANCE CRITERIA (artefact level)

A1. The request's four parts each have a named home: the pass (P1), the always-run trigger (P2), the
    fit policy (P3), the domquery command (P4). The objective is stated once, in R1 and P3: the pass
    exists to use the viewport better; repair is its guard, not its purpose.
A2. Every substitution names text that exists at a line in a file that was read; every site in an
    unread file is named as a pin (W1-W3, D4-D7) and is not authored from guesswork.
A3. "Always" is defined as every message that writes plus a viewport subscription (I3, I9b) rather
    than as an intention, and the only exclusions are reads and the pass's own message.
A4. The four safety properties (idempotence, no re-entry, bounded iterations, serialisable report)
    appear as acceptance criteria, not as prose (P1, P5).
A5. The pass introduces no application vocabulary and no regex (C1, C3).
A6. The boundary is stated: seven files read and pinned; eleven files named with sizes and the
    question each must answer.

## 10 — REFERENCE INDEX

- `js/actors/actorcore.js:755-761` — `makebehaviour`, the single seam (I2).
- `js/actors/actorcore.js:35-47` — `REGISTERACTORHANDLER`, the idiom the after-hook follows.
- `js/actors/actorcore.js:49-80, 167-192, 481-537, 723-746` — immutable registries, `copykeys`,
  `makesetregistry`, `makeactorfacade`.
- `js/actors/renderactor.js:29-93` — `RENDERACTORNAMES`, the message vocabulary (I3).
- `js/actors/renderactor.js:99-101` — `makebehaviour` + `REGISTERDISPATCH`.
- `js/actors/renderactor.js:107-150` — `CREATEENQUEUER` and the enqueuers.
- `js/actors/renderactorhandlerlayout.js:1-70` — the message-type + registration idiom (C4).
- `js/actors/renderactorhandlerlayout.js:82-166` — the five check/correct handlers (I1).
- `js/actors/renderactorhandlerlayout.js:183-209` — `PANELAYOUT`, the only container-sizing
  decision and the core calls the context model reuses (I6).
- `js/actors/renderactorhandlerlayout.js:238-244` — `CORRECTIONRESPONSE`, `MISSINGCORE`.
- `js/actors/renderactorcorrections.js:1-17` — `convergeloop`, `LCCORRECTIONMAXITER`.
- `js/actors/renderactorcorrections.js:31-129` — the five check/correct pairs.
- `js/actors/renderactorcorrections.js:131-163` — overflow check/correct and the wrapper (I5).
- `js/actors/renderactorhandlerqueries.js:39-63` — `FAILEDELEMENT` vs `SKIPPEDELEMENT` (P4).
- `js/factory/blockcompiler.js:18-32` — `blocktypes`, including `domquery`.
- `js/factory/blockcompiler.js:121-149` — `compileblock`, where a block type finds its compiler.
- `js/factory/domqueryconstants.js:22-34` — the three command lists (I7, P4).

## 11 — FILE CYCLE ORDER

Roster, in the order the file cycles must run. Two constraints order it: a declaration's home
precedes its user in the roster as well as in the load order (C5, C6), and the manifest row is
authored last because every file it names must exist first.

| # | file | proposals whose operations land here | state |
|---|---|---|---|
| 1 | js/messageregistry.js (or `registerconsumers.js`) | P2 — one call at the invocation seam | **pin first** |
| 2 | js/actors/actorcore.js | P2 — the after-hook registry, appended after line 47 | read |
| 3 | js/actors/renderactorrelayout.js | P1, P3, P5, and the message of P4 | new file |
| 4 | js/actors/renderactor.js | P2 — `RELAYOUT` name, after-hook registration | read |
| 5 | js/factory/domqueryconstants.js | P4 — `domquerymessages` | read |
| 6 | js/typesystem.js | P4 — validator list | **pin first** |
| 7 | js/factory/blockcompilersblocks.js | P4 — dispatch case | **pin first** |
| 8 | js/bootloader.js | P4 — manifest row and `provides` | **pin first** |

Notes the blueprint must carry rather than discover:

- Files 1, 6, 7, 8 are unread; their operations cannot be authored before those reads, and P2/P4's
  acceptance criteria are written so they can be checked against whichever shape those files turn
  out to have.
- `renderactorhandlerlayout.js` is deliberately **not** in the roster: the new message lives in the
  new file so that one concern has one home. If the blueprint decides the layout family must stay
  cohesive, the message and handler move there and that file joins the roster at position 3.
- `renderactorhandlertheme.js` and `renderactorstyle.js` join the roster only if P3's `legibility`
  and `focus` rows need a new helper; as specified they only call existing functions.
- No proposal deletes or renames anything. The one structural write is the overflow wrapper, which
  the corrector already performs; the pass makes it legible in `WRITTEN`, not new.

## 12 — ITERATION RECORD (ANALYSIS-REASONER-CYCLE, iteration 2)

Read in this iteration: `js/messageregistry.js` (236), `js/messagetypes.js` (218),
`js/utils.js` (257), `js/actors/renderactorevents.js` (97). Each closed a pin or corrected a reading.

### 12.1 Pins closed

- **D7 closed.** `LCISINTENTIONALCLIP` is defined at `js/actors/renderactorevents.js:1-6`: it returns
  true when `style.overflow` is `hidden` or `clip`. Consequence for the fit: an element the app clips
  on purpose is never wrapped by the overflow corrector, and the fit may treat a declared clip as
  containment rather than as headroom it can spend.
- **D8 closed.** `ENSUREEVENTOBSERVER` (`renderactorevents.js:36-97`) installs exactly three
  document-level capture listeners — `click`, `input`, `change` (`:93-95`) — and nothing for
  `resize` or `orientationchange`. So `RENDERRELAYOUTWATCH` (P2) is an addition, not a duplicate, and
  I9b is confirmed rather than suspected.
- **D4 narrowed.** `INVOKEHANDLER` is not defined in any of the twelve files now read:
  `actorcore.js`, `messageregistry.js`, `messagetypes.js`, `utils.js`, `renderactor.js`,
  `renderactorhandlerlayout.js`, `renderactorhandlerqueries.js`, `renderactorcorrections.js`,
  `renderactorevents.js`, `blockcompiler.js`, `domqueryconstants.js`. The *property* P2 rests on —
  that every handler invocation passes through one function — is established from
  `makebehaviour` (`actorcore.js:755-761`) regardless of where the body lives; finding the body is a
  BLUEPRINTS act (locating is a materialisation-mode act), not an analysis one. The pin therefore
  moves from "semantic unknown" to "locate before authoring".
- **New pin: two name tables, not one.** `js/messageregistry.js:1-120` is a frozen `MESSAGETYPES`
  literal and `js/actors/renderactor.js:29-93` is a second frozen literal `RENDERACTORNAMES`. A new
  type named in one and not the other drifts: the dispatch path resolves through
  `ACTORCONSUMERS[owner + ':' + type]` (`messageregistry.js:164-165`), which needs the string, while
  readers and probes use `RENDERACTORNAMES`. `RELAYOUT` must therefore be added to **both**
  (`messageregistry.js` joins the roster at position 1).

### 12.2 Readings corrected, with the superseded wording

1. *Stretch.* Superseded: "raise a growable container to its parent's content width … never past the
   parent's content box". Corrected to: a shared row takes a `flexGrow` share or is not stretched.
   Reason: two siblings both raised to the parent's content width exceed it, and the pass would
   create the overflow its own guard then reports — a transformation that manufactures work. Found
   as a counterexample while evaluating P3's bounds obligation, not by reading the tree.
2. *Rollback.* Superseded: "restore that container's recorded inline properties". Corrected to:
   restore the recorded `style` attribute string with `setAttribute`. Reason: assigning a property
   that did not exist before leaves an empty declaration rather than the original attribute text, so
   the byte-identity criterion could not be met by the superseded wording even where the values were
   right.
3. *Trigger set.* Superseded: "the correction and optimize family is excluded". Corrected to: every
   message that writes, with only reads and `RELAYOUT` itself excluded (I3). Reason: the exclusion
   saved one measurement and bought a special case; a coalesced measurement is the cheaper side.
