# ANALYSIS — pane container build fails at measure root resolution

MODE: ANALYSIS (semantic). RUN 1. AGENTIC: NO.
Analysis object only, read-only this cycle: `js/actors/renderactorhandlercontainers.js`, `js/actors/renderactorhandlerpanelmeasure.js`,
`js/factory/blockcompilerscontainers.js`, `js/factory/reflectiveobject.js`, `js/bootloader.js`,
`astro/frontend/pipelines/astro-program.js`, `astro/frontend/pipelines/astro-panels.js`,
`astro/frontend/pipelines/astro-ids.js`, `astro/frontend/appinit.js`.
Artefacts at the repository root.

Observed failure, quoted from the console:

```
[EXECUTIONACTOR] RUNELEMENTTASK FAILED: TASK17971883396741834zf0u astropanenav
Error: [CONTAINER] PANELMEASURE failed for "astropanenav": [PANEL] measure target absent: astropanenav
```

---

## 1. REQUIREMENTS

| id | requirement | evidence |
|---|---|---|
| R1 | A container block's build message must not return until the surface has settled; the settle record is part of the reply. | `references/panel-layout-convergence.md` §7; `js/factory/blockcompilerscontainers.js:162-167` |
| R2 | The pane kind is granted the `settle` capability, therefore a pane's settle must be able to measure its own element. | `js/factory/reflectiveobject.js:12-17` (`pane: Object.freeze([... 'settle' ...])`), `:415-418` |
| R3 | A pane's element is `<block id>-pane` unless the block declares `paneid`. | `js/actors/renderactorhandlercontainers.js:418-421` |
| R4 | A container block addresses its surface by the container block id; the sender is built once per object from that id. | `js/actors/renderactorhandlercontainers.js:98-110`, `:131-133`; `js/factory/blockcompilerscontainers.js:152-175` |
| R5 | A failed element aborts the run: the element fails, the stage is cancelled and re-thrown, the pipeline rejects, and the app's start path logs and stops. | `js/actors/executionactor.js:612-638`; `js/factory/pipelineorchestration.js:452-464`; `js/factory/pipelinecompilers.js:349-379`; `astro/frontend/appinit.js:173-207` |
| R6 | The shell page loads the container handlers from the published build `https://gassahara.github.io/pipelines/js/`, so a local edit does not change the page until it is republished. | stack trace URLs; `astro/frontend/appinit.js:30-49` |
| R7 | This pass writes no source and no framework file; its only output is this artefact. | MODES v16.1 §1.1, §3 (ANALYSIS); skill §1 |

---

## 2. CONSTRAINTS

| id | constraint | evidence |
|---|---|---|
| C1 | Source files carry no comments; compile-time code is declarative with frozen tables rather than `switch` chains. | `m-orac-frontend-blocks` always-on rules |
| C2 | No file over 1 000 lines. `js/actors/renderactorhandlercontainers.js` is at **991 lines** now; P1 adds **7** lines, leaving it at **998**. Any further additive change to that file must be priced against the remaining 2 lines before it is scheduled. | read of that file: `total_lines` 991; P1 arithmetic below |
| C3 | No regex anywhere in this tree. | user constraint; no matcher appears in any proposed literal |
| C4 | The compiler side (`js/factory/blockcompilerscontainers.js`) may not measure: it forwards declared properties, sends one message, and writes the reply onto the object. Element identity resolution therefore belongs to the handler. | `references/panel-layout-convergence.md` §1; `js/factory/blockcompilerscontainers.js:49-70` (no `document`, no measurement member) |
| C5 | A manifest row's `provides` is the only existence-checked contract for a name another row may consume; `requires` may name only an *earlier* row's `provides`. | `js/bootloader.js:473-526`, `:554-569` |
| C6 | A gate result is read, not asserted: the boot either reaches the press stages or it does not. | MODES v16.1 §3 ANALYSIS capacity clause; PROOF class-B split in `semantic-modes.md` §4 |

---

## 3. ISSUES

### I1 — the measure root resolver has no form for a pane element, and the kind it is told is discarded

`PANELROOT` resolves a container id to a DOM element id and tries exactly two forms: the bare id, then `<id>-panel`.

```
js/actors/renderactorhandlercontainers.js:585-591
function PANELROOT(ID) {
  var DIRECT = document.getElementById(String(ID));
  if (DIRECT) return String(ID);
  var PANELID = CONTAINERSUFFIX(ID, '-panel');
  if (document.getElementById(PANELID) !== null) return PANELID;
  return String(ID);
}
```

The builder creates a pane's element as `<id>-pane`:

```
js/actors/renderactorhandlercontainers.js:418-421
function RENDERHANDLER_PANEBUILD(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANEID = (typeof ARGS.PANEID === 'string' && ARGS.PANEID.length > 0) ? String(ARGS.PANEID) : CONTAINERSUFFIX(ID, '-pane');
  var PANELID = ARGS.PANELID ? String(ARGS.PANELID) : CONTAINERSUFFIX(ID, '-panel');
```

The message that fails carries `KIND` already, and `PANELMEASURETYPE` declares it, but the handler never reads it:

```
js/actors/renderactorhandlercontainers.js:593-607
var PANELMEASURETYPE = messagetype('PANELMEASURE', {
  ID: stringtype(),
  KIND: optionaltype(stringtype()),
  ACTION: optionaltype(stringtype()),
  RESERVE: optionaltype(booleantype())
});

REGISTERMESSAGETYPE(PANELMEASURETYPE);

function RENDERHANDLER_PANELMEASURE(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANELID = PANELROOT(ID);
  if (document.getElementById(PANELID) === null) {
    return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID, PHASE: 'absent' } };
  }
```

The sender always sets `KIND`, so the information is present and unused:

```
js/actors/renderactorhandlercontainers.js:98-110  (CONTAINERSENDER)
    var PAYLOAD = { ID: ID, KIND: KIND, ACTION: ACTION };
    ...
    return CONTAINERSEND(MESSAGE, PAYLOAD);
js/actors/renderactorhandlercontainers.js:102
    if (ACTION === 'MEASURE' || ACTION === 'GETLAYOUT') MESSAGE = 'PANELMEASURE';
js/factory/blockcompilerscontainers.js:172-175  (CONTAINERCOMPILER)
    return wrapcompiledfn(CONTAINERBIND(KIND, TYPE, merged, id, sig), KIND, id);
```

Consequence: for every `panecontainer` block, the build's mandatory settle (`blockcompilerscontainers.js:159-167`) sends `MEASURE` with the block id, `PANELROOT` cannot reach `<id>-pane`, the handler answers `ERROR`, `CONTAINERSEND` converts that into a thrown `[CONTAINER] PANELMEASURE failed …`, the element task fails, and the boot stops.

The failing declaration is the second spec in the app's table, and it is the first pane:

```
astro/frontend/pipelines/astro-panels.js:2-7
  { id: "astrostage", type: "panelcontainer",
    properties: { objectname: "astrostage", parent: "astropanels" } },
  { id: "astropanenav", type: "panecontainer",
    properties: { objectname: "astropanenav", panel: "astrostage-panel", span: 1 } },
```

### I2 — the same resolver serves every pane verb, so the whole pane verb surface is dead for the same reason

`PANELROOT` is called a second time, in the edit handler, whose payload also carries `KIND`:

```
js/actors/renderactorhandlercontainers.js:655-660
function RENDERHANDLER_PANELEDIT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ACTION = String(ARGS.ACTION);
  if (ACTION === 'MEASURE') return RENDERHANDLER_PANELMEASURE(ENV, ARGS);
  var PANELID = PANELROOT(ID);
```

Every pane verb that reaches this handler — `INSERT`, `REMOVE`, `REMOVETAG`, `LAYOUT`, `OPTIONS` — is sent by `CONTAINERSENDER` with the block id (`js/factory/reflectiveobject.js:323-338`, `:342-418`), so each one resolves to a non-existent element and answers `[PANEL] update target absent: <id>` (or, for `LAYOUT`, an `APPLIED:false` reply from `PANELAPPLYNAMED`'s no-element return at `:118-120`). Repairing I1 for `MEASURE` alone leaves this class standing.

### I3 — the refusal message names the id it was given, never the ids it tried, so the symptom cannot distinguish "no element" from "no resolver form"

`js/actors/renderactorhandlercontainers.js:606` prints `ID` only. The two mechanisms that produce that string — an element that was never created, and a resolver that has no form for the kind — are indistinguishable in the message, which is why the reported failure reads as "the nav pane does not exist" rather than "the resolver has no pane form".

### I4 — the published element identity is not the identity the block publishes

`CONTAINEROUT` publishes the *block* id under `<kind>id`, while the element id is the suffixed one:

```
js/factory/blockcompilerscontainers.js:135-150
function CONTAINEROUT(KIND, ID, OBJECT, NAME, REPLY) {
  var OUT = {};
  var R = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  OUT[NAME] = OBJECT;
  OUT[KIND + 'id'] = ID;
```

For a pane, `paneid` therefore reads `astropanenav` while the element is `astropanenav-pane`, and `panelid` (published from `OBJECT.parts.panel`, `:143`) reads the *parent* panel, because a pane reply carries no `PARTS` and `CONTAINERSEED` falls back to `R.PANELID` (`:116-120`). The app reconciles the gap by concatenating the suffix by hand at nine writer call sites (`astro/frontend/pipelines/astro-program.js:270, 271, 428, 429, 431, 597, 717, 719, 752`), so the element identity is authored twice: once in the framework's builder, once in the app's writer list. I1 is the failure this double authorship produces; I4 is the reason it will produce another.

### I5 — one unresolvable pane costs the entire boot, not one pane

The declaration stage is a single `INLINE` stage holding all 18 container specs (`astro/frontend/pipelines/astro-panels.js:85-95`), and it is walked before the board, the dialogs, the gates and every press stage (`astro/frontend/pipelines/astro-program.js:889-935`). A stage's element failure cancels and re-throws (`js/factory/pipelineorchestration.js:457-461`), `run()` rejects (`:543-551`), and `astrobuild…` never runs for any later stage. The reader therefore sees a page without a board, not a page with one dead nav pane. This is recorded as a trade-off, not a defect: R1 requires the build to settle and R5 requires the failure to be loud; the finding is that the *cost* of one unresolved root is the whole application.

### Attribution — framework, not consumer

The consumer's declaration is the documented form and carries no defect: `{ id: "astropanenav", type: "panecontainer", properties: { objectname: "astropanenav", panel: "astrostage-panel", span: 1 } }` (`astro-panels.js:4-5`) declares only properties the framework admits (`:46-50`) and leaves the element name to the framework. Three checks put the defect on the framework side:

1. The element name is the framework's own choice (`renderactorhandlercontainers.js:420`), so finding it again (`:585-591`) is the framework's obligation, not the consumer's.
2. The framework grants `pane` the `settle` verb (`reflectiveobject.js:11-17`) and then cannot address the surface that verb exists to measure: a granted capability with no reachable implementation is a contract defect in the granter.
3. The same declaration shape settles correctly for `panelcontainer` (`astrostage`, the spec immediately preceding, `astro-panels.js:2-3`) while all 12 `panecontainer` specs fail, so the differing variable is the kind — which only the framework reads.

A consumer workaround exists and is the wrong repair: declaring `paneid: spec.id` on each pane would let the bare-id branch resolve, but it moves the element off the convention the framework's builder documents and that the app's nine writer sites already address (`astro-program.js:270, 271, 428, 429, 431, 597, 717, 719, 752`), converting a resolver gap into a silently misnamed element.

### Excluded mechanisms (each with the line that excludes it)

| candidate | excluded by |
|---|---|
| X1 the parent panel element is absent, so `PANEBUILD` skipped and no pane element was ever created | a skipped build answers `SKIPPEDELEMENT(PANELID)` (`renderactorhandlercontainers.js:423`), which carries no `ERROR` field, so `CONTAINERSEND` does not throw (`:62-69`) and the block would have failed at its own `MEASURE`. The observed failure is the **second** declaration, so the first (`astrostage`, `panelcontainer`, same code path) settled without error, which means its element `astrostage-panel` was created — and `PANEBUILD`'s only no-element path is that parent check (`:421-426`). The pane element was therefore created |
| X2 a duplicate id was cleared after creation | `CONTAINERCLEAR(PANEID)` runs **before** `CONTAINERENSURE` (`:424-425`); nothing later in `RENDERHANDLER_PANEBUILD` removes the pane |
| X3 the message type is not registered | that path throws `[CONTAINER] message type not registered: <TYPE>` (`js/factory/blockcompilerscontainers.js:55-59`), a different message; the raised message is the carrier failure at `:64` |
| X4 the bare-id branch of `PANELROOT` finds the pane | the pane element id is suffixed (`:420`) and no spec declares `paneid` (`astro-panels.js:2-41`, read whole; the property is admitted at `:46-50` and unused) |
| X5 the compiler addresses the wrong id | the compiler never learns an element id at all; it passes the container block id into `CONTAINERBIND` and the object's id is that value (`blockcompilerscontainers.js:152-175`, `reflectiveobject.js:323-338`) |

---

## 4. DEPENDENCIES

| id | dependency | status in this pass |
|---|---|---|
| D1 | `PANELDECIDE` and its option table (`js/factory/panelheuristics.js`) decide what a **pane** measure yields once the root resolves: at build the pane has no children (`ASTROPANES` content is written later by the app's writers), so `PANELPANESOF` returns `PANES: []`. Whether that decides `CONVERGED` on one candidate or `INFEASIBLE` with the forced `stack` fallback (`reflectiveobject.js:235-238`, `278-283`) is not established here. | not read — owed |
| D2 | Consumers of the published `paneid` / `panelid` outputs across the app (`astro-board.js`, `astro-stages.js`, `astro-theme.js`, `astro-writers.js`) decide P4's blast radius. | not read — owed |
| D3 | `wrapblockresult` (`js/factory/blockcompilers.js`) decides whether a published key not declared in the block's `outputs` survives. Only relevant to P4's alternative shape. | not read — owed |
| D4 | Cross-file consumers of `PANELROOT`. It is declared once, in the file read whole, with two readers inside that file (`:604`, `:659`); the manifest row for that file lists neither `PANELROOT` nor the other helpers its siblings already call (`js/bootloader.js:437-442`), so `provides` cannot bound the census. | not established — owed |
| D5 | `SKIPPEDELEMENT`'s definition (its reply shape) is relied on by X1's reasoning as "no `ERROR` field". The reply shape is asserted from the field names in the file read whole; its declaration site was not opened. | not read — owed, non-blocking |
| D6 | The published bytes on the CDN. Whether the local tree equals what the page loads is not measured here; the raised message proves the published build contains the same `PANELROOT` defect (it is the only raise site for that text in the file read whole). | external — re-measure at EXECUTION |

---

## 5. AFFECTED FILES

Read whole in this pass (numbers printed by the read tool):

| path | lines | bytes |
|---|---|---|
| `/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines/js/actors/renderactorhandlercontainers.js` | 991 | 39755 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines/js/actors/renderactorhandlerpanelmeasure.js` | 158 | 5766 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines/js/factory/blockcompilerscontainers.js` | 190 | 8238 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines/js/factory/reflectiveobject.js` | 433 | 16101 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines/js/bootloader.js` | 595 | 31596 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/astro/frontend/pipelines/astro-program.js` | 942 | 56806 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/astro/frontend/pipelines/astro-panels.js` | 155 | 7418 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/astro/frontend/pipelines/astro-ids.js` | 136 | 4359 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/astro/frontend/appinit.js` | 274 | 12401 |

Read partially:

| path | lines | bytes | ranges read |
|---|---|---|---|
| `/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines/js/actors/executionactor.js` | 689 | 27214 | 300-359, 600-679 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines/js/factory/pipelineorchestration.js` | 561 | 19587 | 60-129, 380-559 |
| `/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines/js/factory/pipelinecompilers.js` | 421 | 14482 | 290-379 |

Directories read for location only, not as a census: `comp/`, `comp/shared-functions`, `comp/kitchen`, `comp/astro`, `comp/astro/frontend`, `comp/astro/frontend/pipelines`, plus two candidate pipeline paths that did not exist (`shared-functions/appinit.js`, `shared-functions/pipelines/astro-program.js`).

Not read at all: `js/factory/panelheuristics.js`, `js/factory/blockcompilers.js`, the sibling renderactor handler files, `astro-board.js`, `astro-stages.js`, `astro-theme.js`, `astro-writers.js`, `astro-form.js`, `astro-chart.js`, `astro-auth.js`.

Two repositories are in scope. The defect lives in the framework tree (`/mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines`, `js/` at its root); the failing declaration lives in the app tree (`/mnt/ntfs_nvme0n1p3/gassa/comp/astro`). No app file needs to change for P1-P3.

---

## 6. WORK ITEMS

| id | item | depends on |
|---|---|---|
| W1 | Rewrite `PANELROOT` over a kind-keyed form table (P1). | — |
| W2 | Pass `ARGS.KIND` at both `PANELROOT` call sites (P2). | — |
| W3 | Name the kind and the forms tried in the measure refusal (P3). | W1 |
| W4 | Republish the framework (`js/`) so the page loads the repaired build. | W1-W3 |
| W5 | Boot the app and read the console to the press stages; confirm no `measure target absent` and that `settleconverged` is recorded for the panes. | W4 |
| W6 | Decide P4 after D2's census; it is not required by this defect. | D2, D3 |
| W7 | Read D1 (pane decide on an empty pane set) and record the pane's settle reason. If it settles `INFEASIBLE`, state that as a separate finding rather than repairing it under this pass. | D1 |

---

## 7. PROPOSALS

### P1 — resolve the measure root by container kind

* PROBLEM: `PANELROOT` tries two forms for every kind (bare id, `<id>-panel`), while a pane's element is `<id>-pane` (`renderactorhandlercontainers.js:420`). The settle requirement (R1) then cannot be met for a pane (R2), and the build throws at the first pane.
* RATIONALE: the element form is the framework's own choice per kind (`:385` panel, `:420` pane), so the resolver that maps a container id to its element must carry the same table. The kind is already on the wire (`:593-598`) and already known at the sender (`:103`); nothing new is transmitted. The table carries only the forms the resolver is asked for today: a `pane` object is granted `settle` (`reflectiveobject.js:11-17`) and so runs a `MEASURE` against its container id, while `modalform` has no entry in that capability table, so `CONTAINERBIND` skips its settle branch (`blockcompilerscontainers.js:159-160`) and its host is never a resolver target — its handler addresses `<id>-host` directly (`:897-900`). Every other kind falls to the `panel` row, which reproduces today's order exactly (bare id, then `-panel`), so no working kind changes behaviour: a `modalpanel` still resolves through `<id>-panel`, which its handler builds at `:838` and `:854`.
* INTENDED CHANGE — replace the whole of `js/actors/renderactorhandlercontainers.js:585-591`

  ```
  function PANELROOT(ID) {
    var DIRECT = document.getElementById(String(ID));
    if (DIRECT) return String(ID);
    var PANELID = CONTAINERSUFFIX(ID, '-panel');
    if (document.getElementById(PANELID) !== null) return PANELID;
    return String(ID);
  }
  ```

  with

  ```
  var CONTAINERROOTFORMS = Object.freeze({
    panel: Object.freeze(['-panel']),
    pane: Object.freeze(['-pane', '-panel'])
  });
  function PANELROOT(ID, KIND) {
    var FORMS = CONTAINERROOTFORMS[String(KIND || '')] || CONTAINERROOTFORMS.panel;
    var INDEX = -1;
    while (INDEX < FORMS.length) {
      var CANDIDATE = (INDEX < 0) ? String(ID) : CONTAINERSUFFIX(ID, FORMS[INDEX]);
      if (document.getElementById(CANDIDATE) !== null) return CANDIDATE;
      INDEX = INDEX + 1;
    }
    return String(ID);
  }
  ```

  7 lines replaced by 14: the file goes from 991 to 998 lines (C2). The loop's first turn is the bare id, so a surface that carries the container id itself still resolves before any suffix is tried.
* AFFECTED FILES: `js/actors/renderactorhandlercontainers.js` (only).
* AFFECTED SECTIONS: the resolver, lines 585-591, plus the new 4-line table immediately above it.
* RELEVANT TERMS: T1 container block, T2 container kind, T3 container id, T4 element id, T5 root form, T6 resolver, T7 settle, T8 measure round.
* ACCEPTANCE CRITERIA: AC1, AC2, AC3, AC8, AC9, AC10.

### P2 — pass the kind at both call sites

* PROBLEM: after P1 the resolver takes a kind, but both callers omit it, so the table's `pane` row is unreachable and the defect survives.
* RATIONALE: `ARGS.KIND` is present in both handlers' argument objects (`PANELMEASURETYPE` declares it, `:593-598`; `PANELEDITTYPE` declares it, `:472-491`) and is set by every send (`:103`). Omitting the argument silently selects the `panel` row, which is the defect one indirection further out.
* INTENDED CHANGE — two substitutions, byte-exact, each disambiguated by its function because the line text is identical in both places.

  1. In `RENDERHANDLER_PANELMEASURE` (`:602-608`), replace

     ```
       var ID = String(ARGS.ID);
       var PANELID = PANELROOT(ID);
       if (document.getElementById(PANELID) === null) {
     ```

     with

     ```
       var ID = String(ARGS.ID);
       var PANELID = PANELROOT(ID, ARGS.KIND);
       if (document.getElementById(PANELID) === null) {
     ```

  2. In `RENDERHANDLER_PANELEDIT` (`:655-659`), replace

     ```
       if (ACTION === 'MEASURE') return RENDERHANDLER_PANELMEASURE(ENV, ARGS);
       var PANELID = PANELROOT(ID);
     ```

     with

     ```
       if (ACTION === 'MEASURE') return RENDERHANDLER_PANELMEASURE(ENV, ARGS);
       var PANELID = PANELROOT(ID, ARGS.KIND);
     ```

* AFFECTED FILES: `js/actors/renderactorhandlercontainers.js` (only).
* AFFECTED SECTIONS: `RENDERHANDLER_PANELMEASURE` head (602-608); `RENDERHANDLER_PANELEDIT` head (655-659).
* RELEVANT TERMS: T2, T3, T6, T9 measure refusal.
* ACCEPTANCE CRITERIA: AC3, AC4, AC5.

### P3 — make the refusal name the kind and the forms tried

* PROBLEM: the refusal prints only the id it was given (`:606`), so "element never created" and "resolver has no form for this kind" read identically; I1 cost a whole pass to separate them.
* RATIONALE: the table introduced by P1 is the single owner of the forms, so the message can quote it without a second implementation of the resolution rule.
* INTENDED CHANGE — replace the single line at `js/actors/renderactorhandlercontainers.js:606`

  ```
      return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID, PHASE: 'absent' } };
  ```

  with

  ```
      return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID + ' (kind ' + String(ARGS.KIND || '') + ', forms ' + (CONTAINERROOTFORMS[String(ARGS.KIND || '')] || CONTAINERROOTFORMS.panel).join('/') + ')', PHASE: 'absent' } };
  ```

  `FORMS` is a local of `PANELROOT` and is not in scope at the refusal, which sits in `RENDERHANDLER_PANELMEASURE`; the line therefore reads the table itself rather than a resolver local.

  1 line replaced by 1 line: no delta.
* AFFECTED FILES: `js/actors/renderactorhandlercontainers.js` (only).
* AFFECTED SECTIONS: `RENDERHANDLER_PANELMEASURE`, the absent-root branch (605-607).
* RELEVANT TERMS: T5, T9.
* ACCEPTANCE CRITERIA: AC6.

### P4 — publish the element identity the block actually created

* PROBLEM: `CONTAINEROUT` publishes the container **block** id as `<kind>id` (`blockcompilerscontainers.js:139`), while every verb addresses the same block id and the handler must re-derive the element. The app compensates by hand at nine writer sites (`astro-program.js:270, 271, 428, 429, 431, 597, 717, 719, 752`). A pipeline that consumes `paneid` writes to an element that does not exist, and the failure is silent because the writer guards `getElementById`.
* RATIONALE: the build reply already carries the element id for every kind (`PANEID` at `renderactorhandlercontainers.js:461`, `PANELID` for panels and modals at `:412`, `:886`), so publishing it is a projection of a value the reply holds, not a new capability. It makes `paneid` mean what its name says for the first time and lets app writers stop concatenating a framework suffix.
* INTENDED CHANGE — replace the single line at `js/factory/blockcompilerscontainers.js:139`

  ```
    OUT[KIND + 'id'] = ID;
  ```

  with

  ```
    OUT[KIND + 'id'] = (typeof R.PANEID === 'string') ? R.PANEID : ((R.PARTS && typeof R.PARTS.panel === 'string') ? R.PARTS.panel : ID);
  ```

  1 line replaced by 1 line: no delta. `R` is the reply object already bound at `:137`.
* AFFECTED FILES: `js/factory/blockcompilerscontainers.js` (only, for the framework side); app writer call sites follow only if D2 shows they read `paneid`.
* AFFECTED SECTIONS: `CONTAINEROUT`, the published-identity line.
* RELEVANT TERMS: T3, T4, T10 published identity.
* ACCEPTANCE CRITERIA: AC7, and its app-side criteria are owed to D2 (not writable in this pass).
* STATUS: not required for the boot. BLUEPRINTS may defer it; it must not be scheduled in the same instruction as P1-P3, because its postcedent depends on a census that has not been taken.

---

## 8. TERM INVENTORY

| id | term | definition | where encoded |
|---|---|---|---|
| T1 | container block | a block whose type is one of `panelcontainer`, `panecontainer`, `modalpanel`, `modalform`; it is compiled by `CONTAINERCOMPILER` and its body is one send plus the object construction | `js/factory/blockcompilerscontainers.js:172-190` |
| T2 | container kind | the lowercase kind string bound to a type: `panel`, `pane`, `modalpanel`, `modalform`; it travels on every message as `KIND` | `js/factory/blockcompilerscontainers.js:178-181`, `:103` |
| T3 | container id | the block's id, which is the id the object publishes and the id every verb sends | `js/factory/blockcompilerscontainers.js:152-157`, `js/factory/reflectiveobject.js:325` |
| T4 | element id | the DOM id the handler created: `<container id>-panel` for a panel, `<container id>-pane` for a pane, `<container id>-host` and `<container id>-panel` for a modal form's host and panel | `js/actors/renderactorhandlercontainers.js:385`, `:420`, `:897-900` |
| T5 | root form | the suffix that maps a container id to one element id; the ordered set per kind is what P1 introduces | new, `PANELROOT` after P1 |
| T6 | resolver | `PANELROOT(ID, KIND)`: bare id first, then each root form in table order, then the bare id unchanged | `:585-591` (now), P1 (after) |
| T7 | settle | the convergence run a container build performs before returning; its record is `rounds`, `generations`, `converged`, `reason`, `signature`, `history` | `js/factory/reflectiveobject.js:120-134`, `:169-294`; `blockcompilerscontainers.js:159-167` |
| T8 | measure round | one `MEASURE` exchange (`ACTION: 'MEASURE'`, mapped to `PANELMEASURE`), which reads and decides without writing | `js/actors/renderactorhandlercontainers.js:102`, `:602-624`; `reflectiveobject.js:270-291` |
| T9 | measure refusal | the reply `{ ERROR: '[PANEL] measure target absent: ' + ID, PHASE: 'absent' }`, raised when the resolved element is absent | `js/actors/renderactorhandlercontainers.js:605-607` |
| T10 | published identity | the id a container block hands to the pipeline under `<kind>id`, distinct from the object (`objectname`) and from `parts` | `js/factory/blockcompilerscontainers.js:135-150` |
| T11 | element task | the unit the execution actor runs per element; a failure logs `RUNELEMENTTASK FAILED` and settles the task `FAILED` | `js/actors/executionactor.js:612-638` |
| T12 | boot abort | the propagation of an element failure: stage cancelled and re-thrown, pipeline rejected, start path logged | `js/factory/pipelineorchestration.js:457-461`; `js/factory/pipelinecompilers.js:360-379`; `astro/frontend/appinit.js:196-206` |
| T13 | declaration stage | the single `INLINE` stage that builds every container in table order | `astro/frontend/pipelines/astro-panels.js:85-95` |

Every term above appears in at least one proposal's INTENDED CHANGE or acceptance row, except T11-T13, which the ISSUES and AC9 rows use and which no proposal touches.

---

## 9. ACCEPTANCE CRITERIA

| id | criterion | class | mechanical check |
|---|---|---|---|
| AC1 | `CONTAINERROOTFORMS` carries a row for every kind whose settle path measures through the resolver — `panel` and `pane`, the two kinds whose element forms the builders create — and each row's first suffix equals that form: `-panel` at `:385`, `-pane` at `:420`. Every other kind selects the `panel` row, which is the pre-repair order. | A (decided by reading after the edit) | read `renderactorhandlercontainers.js` whole; compare the two rows against `:385` and `:420`, and confirm `REFLECTIVECAPS` (`reflectiveobject.js:11-17`) grants `settle` only to `panel`, `pane`, `modalpanel`, whose element is `<id>-panel` and is therefore covered by the `panel` row |
| AC2 | The `panel` row's ordered forms are exactly what the current resolver tries, so no working kind changes behaviour. | A | the panel row must be `['-panel']` and the loop must try the bare id before the forms |
| AC3 | The resolver body contains no suffix literal: every form it tries comes from `CONTAINERROOTFORMS`. | A | read the file; `PANELROOT`'s body must carry no `-panel` / `-pane` string, while the table above it holds both. Suffix literals elsewhere in the file (the builders' own element names at `:385`, `:421`, `:820`) are out of this criterion's scope |
| AC4 | `RENDERHANDLER_PANELMEASURE` passes `ARGS.KIND`. | A | the line `var PANELID = PANELROOT(ID, ARGS.KIND);` at `:604` |
| AC5 | `RENDERHANDLER_PANELEDIT` passes `ARGS.KIND`. | A | the line `var PANELID = PANELROOT(ID, ARGS.KIND);` at `:659` |
| AC6 | The refusal names the kind and the forms. | A | the string literals `kind ` and `forms ` appear in the absent branch, and the forms expression reads `CONTAINERROOTFORMS` |
| AC7 | `CONTAINEROUT` publishes the reply's element id when the reply carries one. | A | read `blockcompilerscontainers.js:135-150`; the published line reads `R.PANEID` then `R.PARTS.panel` then `ID` |
| AC8 | The file stays under the 1 000-line ceiling and the delta matches the proposal. | A | `read_file`'s `total_lines` for the file is 998 after P1 and P2 |
| AC9 | After republishing, the app's boot reaches the press stages: the console shows no `PANELMEASURE failed` and no `measure target absent`, and each pane object's `settle` is non-null. | B (decided at EXECUTION, by the boot the user starts) | the console read at W5; the gate is the boot itself |
| AC10 | Every pane in the declaration table resolves: for each of the 12 `panecontainer` specs, the element `<id>-pane` exists when its build runs. | B | the boot's console at W5, plus the `paneid`/`parts` value of each object if the pipeline records it |

The 12 `panecontainer` specs AC10 quantifies over are, from `astro-panels.js:2-41` read whole: `astropanenav`, `astropaneboard`, `astropaneplace`, `astropanesky`, `astropanebodies`, `astropanecraft`, `astropaneinfluences`, `astropanedignities`, `astropaneaspectlayout`, `astropaneaspectorganization`, `astropaneaspectsizes`, `astropaneaspectpalette`. The table holds 18 specs in total: 2 `panelcontainer`, 12 `panecontainer`, 4 `modalpanel`.

---

## 10. REFERENCE INDEX

| reference | what it establishes here |
|---|---|
| `js/actors/renderactorhandlercontainers.js:98-110` | the sender sets `ID`, `KIND`, `ACTION`; `MEASURE`/`GETLAYOUT` map to `PANELMEASURE` |
| `js/actors/renderactorhandlercontainers.js:131-133` | the object's sender is bound to the container id and kind |
| `js/actors/renderactorhandlercontainers.js:418-421` | the pane element id form |
| `js/actors/renderactorhandlercontainers.js:423-426` | `PANEBUILD`'s only no-element path |
| `js/actors/renderactorhandlercontainers.js:472-507` | `PANELEDIT` and `MODALPANEL` message types, `KIND` declared |
| `js/actors/renderactorhandlercontainers.js:585-591` | the resolver under repair |
| `js/actors/renderactorhandlercontainers.js:593-624` | `PANELMEASURETYPE`, the measure handler, the refusal |
| `js/actors/renderactorhandlercontainers.js:655-660` | the edit handler's resolver call |
| `js/actors/renderactorhandlercontainers.js:815-893` | `MODALPANEL` handler; `<id>-host`, `<id>-panel` |
| `js/actors/renderactorhandlercontainers.js:895-991` | `MODALFORM` handler; `<id>-host`, `<id>-form`, `<id>-status` |
| `js/factory/blockcompilerscontainers.js:49-70` | the carrier: refusal becomes a thrown error with `KIND: 'container-renderactor-failed'` |
| `js/factory/blockcompilerscontainers.js:135-150` | published identity |
| `js/factory/blockcompilerscontainers.js:152-175` | the bind: send, object, settle, outputs |
| `js/factory/reflectiveobject.js:11-17` | the capability table; `pane` holds `settle` |
| `js/factory/reflectiveobject.js:169-294` | the convergence loop, its stop conditions, its `MEASURE`/`LAYOUT` messages |
| `js/factory/reflectiveobject.js:323-338` | the object's `id` is the container id |
| `js/bootloader.js:437-442` | the containers handler's manifest row and its `provides` |
| `js/bootloader.js:344-349` | the pane-measure handler's manifest row |
| `js/bootloader.js:510-526` | the `requires` check is over earlier rows only |
| `js/actors/executionactor.js:612-638` | element task failure and settle |
| `js/factory/pipelineorchestration.js:452-464` | stage cancellation on element failure |
| `js/factory/pipelinecompilers.js:349-379` | the wrapper re-throws an `ERROR` result |
| `astro/frontend/pipelines/astro-panels.js:2-41` | the 18 container declarations |
| `astro/frontend/pipelines/astro-panels.js:85-95` | one `INLINE` stage over the table |
| `astro/frontend/pipelines/astro-program.js:889-935` | stage order: scaffold, declarations, board pages, gates, presses |
| `astro/frontend/pipelines/astro-program.js:270, 271, 428, 429, 431, 597, 717, 719, 752` | nine writer sites that concatenate `-pane` |
| `astro/frontend/appinit.js:30-49` | the loaded framework base is the published build |
| `astro/frontend/appinit.js:173-207` | the start path that logs a rejected boot |

---

## 11. FILE CYCLE ORDER

| order | file | proposals | gate that closes it |
|---|---|---|---|
| 1 | `js/actors/renderactorhandlercontainers.js` | P1, P2, P3 | parse; declared-output and free-identifier analysis unchanged; AC1-AC6, AC8 |
| 2 | `js/factory/blockcompilerscontainers.js` | P4, only if D2 is taken and BLUEPRINTS schedules it | parse; AC7; the app-side criteria from D2 |
| 3 | deployment of `js/` to the published base | — | D6 re-measured; the page loads the repaired bytes |
| 4 | the app's boot | — | AC9, AC10 |

File 1 alone closes the reported failure. Files 2-4 are separate cycles; none of them may start while file 1 is open.

---

Bounded continuation. D1-D5 are owed reads that no further ANALYSIS iteration can substitute for, and AC9/AC10 are class-B rows that only the boot can decide. The proposals are stated whole; nothing in this pass wrote to source.

STATUS: PREV: (none — session start) | CURRENT: ANALYSIS, artefact `ANALYSIS_PANE_MEASURE_ROOT.md`, 0 of 7 work items materialised | NEXT: FORMALIZATION (or the user's directive)
