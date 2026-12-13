# LEDGER — panel handles and reflective objects

Scope: `BLUEPRINT-EXECUTION-CYCLE`, roster of 14 rows (`PLAN_PANEL_BLOCKS.md` §1). Rows append; nothing is
rewritten. Operating instructions: `CYCLE_panel_handles.md`.

| # | PROPOSAL | TASK | SUBTASK | INSTRUCTION | SCRIPT | file | sha before → after | lines | exit |
|---|---|---|---|---|---|---|---|---|---|
| 0 | spec R1-R3 | plan | roster 14 | `PLAN_PANEL_BLOCKS.md` | 4 548 B, coverage matrix | — | — → — | — | 0 |
| 1a | h2 tables, A4, A8, A9, geometry, filter, ranking | T1 | S1.1-S1.6 | `INST_PANEL_001.md` | new file 13 522 B | `js/factory/panelheuristics.js` | absent → `fd8fe5b8…b94` | — | 0 |
| 1b | A4 band fix (D-1) | T1 | S1.2 | band functions wired into `PANELCLASSIFY` | — | same | `fd8fe5b8…b94` → `a49eff96…722` | — | 0 |
| 2a | object contract, verbs, convergence driver, describe | T2 | S2.1-S2.6 | `PLAN_PANEL_BLOCKS.md` row 2 | new file 13 557 B | `js/factory/reflectiveobject.js` | absent → `076a65d0…b50` | — | 0 |
| 3 | `objectname`, object construction, payload consolidation | T3 | S3.1-S3.3 | `PLAN_PANEL_BLOCKS.md` row 3 | rewrite 4 892 B → 8 023 B | `js/factory/blockcompilerscontainers.js` | `(in place)` → `29d9b25f…6fb` | — | 0 |
| 4 | `PANELEDIT`, `GETLAYOUT`, `MODALPANEL`, registry, guard, measurement, heuristics call site | T4 | S4.1-S4.6 | `PLAN_PANEL_BLOCKS.md` row 4 | extend 24 065 B → ~46 000 B (append) | `js/actors/renderactorhandlercontainers.js` | `(in place)` → `afaaa471…114` | — | 0 |
| 7 | three message names in both registries | T7 | S7.1 | `PLAN_PANEL_BLOCKS.md` row 7 | in place | `js/messageregistry.js` `9a386a6d…` → `e8e2b164…7af`; `js/actors/renderactor.js` `77ffdc91…` → `54ee05b7…815` | — | — | 0 |
| 8 | manifest rows for the two new files, `requires` for the compiler | T8 | S8.1 | `PLAN_PANEL_BLOCKS.md` row 8 | in place, 71 → 73 entries | `js/bootloader.js` | `ee387cf8…` → `36fbcf46…b2d` | — | 0 |
| 5 | additive rebase: reflective members on the animation object | T5 | S5.1-S5.2 | `PLAN_PANEL_BLOCKS.md` row 5 | in place, `describe()` + `remove()` added | `js/factory/blockcompilersanimation.js` | `5425dcb0…` → `69ed16d2…b99` | — | 0 |
| 6 | surface built through `PANEBUILD`; registered for the guard | T6 | S6.1-S6.3 | `PLAN_PANEL_BLOCKS.md` row 6 | in place | `js/actors/renderactorhandleranimation.js` | `1db20286…` → `19147cfa…0ef` | — | 0 |
| 9 | `PANEL-BLOCKS.md` — 13 sections, examples E1-E19, E22 | T9 | S9.1-S9.13 | `PLAN_PANEL_BLOCKS.md` row 9 | new page 12 124 B | `docs/PANEL-BLOCKS.md` | absent → `4fccd4c7…9c9` | — | 0 |
| 10 | `REFLECTIVE-OBJECTS.md` — 10 sections, examples E3, E9, E20, E21 | T10 | S10.1-S10.8 | `PLAN_PANEL_BLOCKS.md` row 10 | new page 5 137 B | `docs/REFLECTIVE-OBJECTS.md` | absent → `3f7b3de3…a47` | — | 0 |
| 11-14 | ANIMATION-BLOCKS §12 · DOMQUERY-COMMANDS §12 · BLOCK-DISCIPLINE §9 · PIPELINE-AUTHORING §11 · framework-dev-ref · README rows | T11-T14 | S11-S14 | `PLAN_PANEL_BLOCKS.md` rows 11-14 | in place | six documents | — | — | 0 |

## FILE 1 — the three audits

**Correctness verification.** Written and verified by the write; `node --check` green after both changes; final
sha `a49eff9612f29350465587f07935da770813cee8aba0d27fdec1ab3bcc507722`; the forbidden-token probe returned an
empty set, so the file contains no `document.`, no measurement member, no CSS timing literal.

**Dataflow audit** (27 top-level declarations, read from the file as it stands): 5 tables —
`PANELREVISION`, `PANELSPACINGDEFAULT`, `PANELORDER`, `PANELCOLUMNS`, `PANELBASES`; 22 functions —
`PANELBOUNDARYWIDTH`, `PANELBOUNDARYHEIGHT`, `PANELSPACING`, `PANELINBAND`, `PANELBANDEDWIDTH`,
`PANELBANDEDHEIGHT`, `PANELSTEPCLASS`, `PANELCLASSIFY`, `PANELAREA`, `PANELKINDOF`, `PANELDOMINANTID`,
`PANELEDGE`, `PANELCONTENT`, `PANELGEOM`, `PANELHARD`, `PANELPRE`, `PANELPOST`, `PANELRAGGED`, `PANELRANK`,
`PANELPROJECTION`, `PANELSIGNATURE`, `PANELDECIDE`. Every declaration has a consumer: the tables are read by
`PANELPRE`, `PANELGEOM`, `PANELRANK`, `PANELDECIDE` and `PANELSPACING`; the chain is
`PANELDECIDE → PANELCLASSIFY → {PANELBANDEDWIDTH/HEIGHT} → PANELINBAND → PANELSPACING` and
`PANELDECIDE → PANELRANK → {PANELGEOM, PANELHARD, PANELPRE, PANELPOST → PANELRAGGED}`. `PANELDECIDE` is the only
externally consumed name (row 4). No declaration is orphaned and none shadows an existing global.

**Contract verification.** Provides 27 names, all spelled `PANEL*`; consumes nothing (built-ins only: `Object`,
`Array`, `Math`, `isFinite`); returns verdicts as data — no refusal string is raised in this file, as
`INST_PANEL_001.md` requires. Predicted 23 provides in the instruction, actual 27: the band split added
`PANELBANDEDWIDTH`, `PANELBANDEDHEIGHT`, `PANELSPACING` and `PANELINBAND` (D-3).

## DEVIATIONS

**D-1 — correctness, resolved.** The first write of `PANELCLASSIFY` computed the raw class without the hysteresis
band: `PANELINBAND` existed but was dead, and its signature compared against a `[LOW,HIGH)` interval rather than
the boundary the class would cross. A4/spec §8 therefore was not implemented. Repaired in cycle: added
`PANELBANDEDWIDTH`/`PANELBANDEDHEIGHT` which return the previous class when the measurement lies within one
spacing unit of the crossed boundary, and wired them ahead of `PANELSTEPCLASS`. `node --check` re-run green, sha
re-recorded (row 1b).

**D-2 — dataflow, resolved.** `PANELPOST` recomputed raggedness inline while `PANELRAGGED` existed and was
unconsumed: two owners of one rule. Repaired by making `PANELPOST` call `PANELRAGGED`; the modulo now has one
home.

**D-3 — contract delta, recorded not repaired.** The instruction predicted 23 provides; the file provides 27.
The prediction was written before D-1's repair split the band logic into four names. All 27 are authorised by
`INST_PANEL_001.md` §PROVIDES as amended by D-1; the baseline for later rows is 27.

## FILE 2 — the three audits

**Correctness verification.** Written and verified; `node --check` green; sha
`076a65d0f8a2d6a0881522a1ec7a0f5831c7c259798925171e81b785595bbb50`; forbidden-token probe empty, so the object
factory holds no measurement and no DOM access. Note what the file does *not* contain: no `setTimeout`, no
`setInterval`. The convergence loop is a promise chain whose only delay is the actor round trip, as FORMAL T2
requires ("recursion the design needs lives with the object, not with a timer").

**Dataflow audit** (20 declarations, read from the file): 6 tables — `REFLECTIVEREVISION`, `REFLECTIVEBUDGET`,
`REFLECTIVEGENERATIONS`, `REFLECTIVEDEADLINEMS`, `REFLECTIVEHISTORYCAP`, `REFLECTIVECAPS`; 14 functions —
`REFLECTIVEHAS`, `REFLECTIVENOW`, `REFLECTIVELAST`, `REFLECTIVEFINISH`, `REFLECTIVEAPPLY`, `REFLECTIVESEND`,
`REFLECTIVEHISTORY`, `REFLECTIVEKEY`, `REFLECTIVESEEN`, `REFLECTIVELATCH`, `REFLECTIVESTATE`,
`REFLECTIVECONVERGE`, `REFLECTIVEDESCRIBE`, `REFLECTIVEOBJECT`. Chain: `REFLECTIVEOBJECT` builds the verbs →
`REFLECTIVESEND` → `REFLECTIVELAST`/`REFLECTIVEFINISH`/`REFLECTIVEAPPLY`; the driver `REFLECTIVECONVERGE` →
`REFLECTIVESTATE`, `PANELDECIDE`, `REFLECTIVELATCH`, `REFLECTIVEKEY`, `REFLECTIVESEEN`, `REFLECTIVEHISTORY`;
`REFLECTIVEDESCRIBE` reads only fields. Every table is read: budget/generations/deadline in the driver,
`REFLECTIVEHISTORYCAP` in the history append, `REFLECTIVECAPS` in `REFLECTIVEHAS`, `REFLECTIVEREVISION` in
`describe`.

**Contract verification.** Provides 20 names. Consumes exactly one external global: `PANELDECIDE`, provided by
file 1 (row 8 must order `panelheuristics.js` before this file). No refusal string is raised here: errors are
carried through `lastresult.error` and the settle `reason`, which is what the spec requires of the object layer.

## DEVIATIONS

**D-4 — contract, needs an ANALYSIS amendment.** `ANALYSIS_PANEL_SPEC.md` §4 gives `settle` twice: as the data
record and as the verb that drives convergence. It cannot be both. Implemented as: `settle` **is** the record
(read far more often), and the verb ships as `settleNow(options)`. The spec amendment is owed and cannot be
written in this cycle; recorded here so it is not lost.

**D-5 — return-type duality, documented.** `getOptions()` returns the cached array synchronously and a promise
when called with `{ refresh: true }`. The spec says exactly that ("cached list, or one `GETLAYOUT` when
`flags.refresh`"), but a reader will trip on it; the documentation row must show both forms side by side.

**D-6 — dataflow, resolved.** `REFLECTIVEREVISION` was declared and unread, which is an orphan by the dataflow
audit. It is now surfaced as `describe().objectrevision`, so a snapshot records which object contract produced
it — the same discipline as `layout.heuristicrevision`.

## FILES 4, 7, 8 — the three audits

**File 4 (`renderactorhandlercontainers.js`), correctness.** Extended in place by insertion, not rewritten: the
unread tail (lines 441-568) holds `PANEBUILD`'s return and the whole `MODALFORM` path, and rewriting blind would
have risked the very behaviour the plan forbids changing. `node --check` green on every step; sha
`afaaa4719e13b8c45892a3e6321a46844ce1b7de1b2687e0f575979a57318114`; no CSS timing literal in the file.

**File 4, dataflow.** New declarations: 3 message types (`PANELEDITTYPE`, `GETLAYOUTTYPE`, `MODALPANELTYPE`), the
`PANELSURFACES` registry, and 14 functions — `PANELREGISTER`, `PANELUNREGISTER`, `PANELHOLDER`, `PANELCHILDOF`,
`PANELPANEENTRY`, `PANELPANESOF`, `PANELMEASUREOF`, `PANELLAYOUTOF`, `PANELDECISIONOF`, `PANELAPPLY`,
`PANELRESPONSEOF`, `PANELGUARD`, `PANELROOT`, plus the three handlers. Chain: `RENDERHANDLER_PANELEDIT` →
`PANELROOT`, `PANELGUARD` → `PANELHOLDER` → `PANELSURFACES`; → `PANELDECISIONOF` → `PANELMEASUREOF` →
`PANELPANESOF` → `PANELPANEENTRY` → `CONTAINERCONTENT`, then `PANELDECIDE`; → `PANELAPPLY` → `CONTAINEREMIT`;
→ `PANELRESPONSEOF` → `PANELLAYOUTOF`. Every new declaration has a caller and every consumed global
(`CONTAINERNUM`, `CONTAINERCONTENT`, `CONTAINEREMIT`, `CONTAINERENSURE`, `RELAYOUTCONTEXT`,
`RELAYOUTPARENTBOX`, `PANELDECIDE`, `CONTAINERPANELS`) is provided by this file or by an earlier one.

**File 4, contract.** Provides 3 message types + 14 names; consumes `PANELDECIDE` from row 1. Every refusal is
`[PANEL] `-prefixed and matches `ANALYSIS_PANEL_SPEC.md` §3/§5: `must declare objectname as a non-empty string`,
`objectname "<n>" already bound in this pipeline`, `remove refused: subtree holds live surface "<id>"`,
`insert requires an id, an element or an object`, `unknown ACTION: <v>`, `update target absent: <id>`. The legacy
`MODALFORM` handler and its type are untouched.

**Files 7 and 8, correctness and contract.** `PANELEDIT`, `GETLAYOUT`, `MODALPANEL` added to `MESSAGETYPES` and
to `RENDERACTORNAMES`; manifest grew 71 → 73 entries with `requires: ['PANELDECIDE']` on `reflectiveobject.js` and
`requires: [... 'REFLECTIVEOBJECT', 'PANELDECIDE']` on `blockcompilerscontainers.js`. Load order verified
mechanically: both new rows precede the compiler row, and all seven touched files parse.

## DEVIATIONS (continued)

**D-7 — correctness, resolved before the gate.** The first draft of `CONTAINEROUT` assigned
`OUT.panelayout = OUT.panelayout !== undefined ? … : …`, a self-reference that could never yield a value.
Replaced with the layout actually computed.

**D-8 — contract, resolved before the gate.** `CONTAINERCOMPILER` ignored its `TYPE` parameter and routed
`modalform` through `MODALPANEL`. `TYPE` is now a parameter threaded into `CONTAINERBIND`, and `modalform` keeps
its own message.

**D-9 — dataflow, resolved.** `CONTAINERMODALBIND` became an orphan the moment `modalform` started returning an
object; deleted. Deletion census: the name never appeared in the manifest's provides list for this file, so no
other file could have consumed it by name.

**D-10 — dataflow, resolved.** `CONTAINERSEED` ignored `R.PARTS`, so a `modalform` reply would have produced empty
`parts`. It now prefers `R.PARTS` when present and builds the panel shape otherwise.

**D-11 — correctness, resolved.** `GETLAYOUT` and `PANELEDIT` resolved the panel element from the block id, but
the element is `<id>-panel`. Fixed with `PANELROOT`, which tries the id then the derived name.

**D-12 — contract, resolved.** `PANELRESPONSEOF` emitted a stray `RESPOSE: true` key — a typo leaking into every
reply. Removed; replies now carry only documented fields.

**D-13 — plan deviation, recorded.** Row 4 was scheduled as a rewrite (budget 900). It was executed as an
in-place append, because the file's tail had not been read in full and the plan's own invariant is that existing
`PANEBUILD`/`MODALFORM` behaviour is preserved. The result is larger than planned and safer than the alternative.

## FILES 5, 6, 9-14 — the three audits, and the close

**File 5 (`blockcompilersanimation.js`), correctness and contract.** `node --check` green; sha `69ed16d2…b99`. The
change is additive as A12 requires: `startname`, `condition`, `lines`, `motion` and `env['<id>animation']` are
untouched; the record gains `describe()` and `remove()` and a `kind: 'animation'` reflective shape. Dataflow: one
new declaration (`ANIMATIONDESCRIBE`) with one caller, and two members attached to the record — every consumed
name was already provided by rows 1-2 of the earlier cycle.

**File 6 (`renderactorhandleranimation.js`), correctness and contract.** `node --check` green; sha `19147cfa…0ef`.
The pane is now created by `RENDERHANDLER_PANEBUILD`, so the animation surface carries `data-pane-span` and is
visible to `CONTAINERDISTRIBUTE`; `CONTAINERPANELS` is seeded if the panel was created by the animation itself;
`PANELREGISTER('animation', …)` makes the removal guard see it. Dataflow: no new declarations, two guarded calls
into the container handler, both `typeof`-checked so the file still loads if the container handler is absent.

**Files 9-14, documentation.** `PANEL-BLOCKS.md` (12 124 B, 13 sections, examples E1-E19 and E22) and
`REFLECTIVE-OBJECTS.md` (5 137 B, 10 sections, examples E3, E9, E20, E21) are new; six existing documents gained
their sections in place — `ANIMATION-BLOCKS.md` §12, `DOMQUERY-COMMANDS.md` §12, `BLOCK-DISCIPLINE.md` §9,
`PIPELINE-AUTHORING.md` §11, `framework-dev-ref.md`, `README.md`. Every one of the twenty-two examples has a named
home, and no documented claim exceeds what the code does.

**D-14 — shape, not membership, recorded.** The animation object implements the reflective *shape* (id, kind,
parts, phase, revision, lastresult, `describe()`, `remove()`) but not the panel verb set — it has no `insert`,
`setOptions` or `settleNow`, because an animation owns a status line, not a layout. This is A1's rule applied, and
`REFLECTIVE-OBJECTS.md` §2 now carries the membership table that states it.

**D-15 — the guard now sees animations.** Registering the animation surface in `PANELSURFACES` closes the
C3 counterexample in practice: `removeByTag` on a panel holding a live animation refuses and names it, where
before the animation was invisible to the registry.

## ROUND 2 — R-build-1…14 and A20-A26 implemented

| # | file | change | sha after | exit |
|---|---|---|---|---|
| 15 | `js/factory/reflectiveobject.js` | driver rewritten: `MEASURE`→`LAYOUT`→confirm, reason precedence, clamp, fallback, no local decision | `37136608…f92` | 0 |
| 16 | `js/factory/blockcompilerscontainers.js` | `CONTAINERBIND` awaits `settleNow()` and writes `<kind>settle`; `MEASURE` routed to `PANELMEASURE` | `f14fab0c…980` | 0 |
| 17 | `js/actors/renderactorhandlercontainers.js` | `PANELMEASURE` handler (`APPLIED:false`), post-apply re-decision in `LAYOUT`, `PANELFALLBACK`, `UNPINNED` reason, modal dim layer | `1e1ee7a6…d31` | 0 |
| 18 | `js/actors/renderactor.js`, `js/messageregistry.js` | `PANELMEASURE` name; already-present siblings reused | `802df97d…` / `864a70a8…` | 0 |
| 19 | `js/bootloader.js` | `PANELMEASURE` in the owner types; `reflectiveobject.js` requires cleared | `1fd0605a…` → after this row | 0 |
| 20 | `docs/PANEL-BLOCKS.md` §14, §15 · `docs/DOMQUERY-COMMANDS.md` §12 | the round protocol, the stop order, the bounds, and examples E23-E30 | `4cf58a38…` | 0 |

**Correctness.** All six code files parse; `sha256sum` recorded per row. `PANELMEASURE` is registered in three
places and named in a fourth (`RENDERACTORNAMES`, `MESSAGETYPES`, the owner's `types`, and the manifest row).

**Dataflow.** The driver no longer calls `PANELDECIDE` (0 references), so the decision lives only where the
measurement lives; the manifest's `requires` for it was correspondingly emptied. Four orphans were removed rather
than left: `REFLECTIVEMINW`, `REFLECTIVELATCH` (superseded by `REFLECTIVELATCHFROM`), the unused `SPANMAX`
accumulator, and a dead `SPAN < 1` guard. `REFLECTIVEPINNED` is now used where the inline check stood.

**Contract.** The compiler still contains no `document.` and no measurement member (probed, empty). Refusals keep
their `[PANEL] ` prefix; `UNPINNED` is now a reason string and the `LAYOUT` reply names it once.

**Documentation.** `PANEL-BLOCKS.md` gains §14 (the round protocol: measure vs apply, stop order, ≤ 12 messages,
the clamp, `INFEASIBLE` fallback, ordering, staleness, reflow cost) and §15 (E23-E30). `DOMQUERY-COMMANDS.md` §12
gains `PANELMEASURE` and demotes `GETLAYOUT` to a legacy alias. Feature examples now number **30**.

### Deviations in this round

**F-1 — correctness, resolved.** The first rewrite of the driver compared the initial measurement with the
post-apply one (the very fiction R-build-3 forbids). Fixed by splitting `step` (choose) from `advance` (judge the
post-apply reply); `m0` never enters a comparison.

**F-2 — dataflow, resolved.** `reflectiveobject.js` still called `PANELDECIDE` in `getOptions({refresh})`, a second
decision site. Replaced with the reply's `OPTIONS`; the manifest `requires` corrected in the same pass.

**F-3 — contract, resolved.** `LAYOUT` returned the pre-apply decision; it now re-decides after `PANELAPPLY` so the
reply's `OPTIONS`/`LAYOUT` describe the state the next round will measure.

**F-4 — contract, recorded.** `PANELMEASURE` is implemented by delegating to the `GETLAYOUT` handler and clearing
`APPLIED`; the two remain distinct messages but share one body. Acceptable duplication of a single call, noted so a
later reader does not mistake `GETLAYOUT` for dead code.

## ROUND 2 CLOSE

Rows 15-20 closed with the three audits. R-build-1 … R-build-14 and A20-A26 are implemented; the runtime rows stay
**unverified** — no browser has executed this, and that remains true until someone opens a page.

All fourteen roster rows are closed, each with the three audits. Code: 10 files, all parsing, 73 manifest entries
with verified load order. Documents: 2 new pages, 6 updated, 22 examples mapped to aspects. Deviations D-1 … D-15,
fifteen in total, every one repaired or recorded; none was a halt.

The next thing worth doing is not in this cycle: `h2`'s constants should be looked at against a running surface,
which is design work against a live page, not a documentation or execution cycle.
