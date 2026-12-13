# ANALYSIS — THE PANEL FEATURE: INTENTION, FINDINGS, SPECIFICATION

Single record. Carries the intention, the findings, the twelve proposals **fully specified**, their formalization,
their proofs, the reasoner's audit, and the documentation deltas.
Cycle applied: ANALYSIS → FORMALIZATION → PROOF → REASONER, four iterations, output folded here.

---

## 1 THE INTENTION

| # | verbatim | commits to |
|---|---|---|
| I1 | "we have writer blocks (they talk to renderactor) and we have other BLOCKS that SHOULD also talk to renderactor (like pane, modal panel, animation etc)" | every producer addresses the actor, not the DOM |
| I2 | "ensure ALL produced objects ARE addressable and easily integrated into current work … a pipeline that uses writer CAN incorporate the new blocks" | a writer pipeline can adopt a panel without rewriting |
| I3 | "a panel is a container that has inside ALL kind of elements not only panes BUT is optimized for panes" | the content model must not assume panes |
| I4 | "decide grids, columns, rows, etc BASED on content and context" | two inputs: inside and outside the panel |
| I5 | "MUST consider context outside the PANEL viewport, position, content inside the panel" | position is named explicitly |
| I6 | "by heuristics decide at least three available layouts that can be exported" | at least three *usable*, not merely listed |
| I7 | "export … the OBJECT DRAWN, the id, a function to insert objects inside, and function to remove objects BY ID (one), TAGNAME (several), relayout, set layout option, get layout options" | the handle is the product |
| I8 | "the goal is reflection not editing (because DOM objects are never edited in the pipeline)" | data and verbs, never a node |
| I9 | "there must be a recursive application until all conditions are MET (executed by the renderactor … asynchronous process so we must wait)" | the build does not return before it settles |
| I10 | one return is "an array of possible layouts (by default the first found is the one used)", plus "a function … change the layout to another", with a nomenclature so the list can be presented to a user | the array is a product: ordered, named, switchable |

I1, I7, I8, I9 hold. I2 was broken by the `GETLAYOUT` collision and is repaired. I3 is measured now (derived minimum,
hidden children excluded). I4/I5 are real now (five position classes, ±1 contribution, banded). I6 is an inequality
with a proof and a count. **I10 is the open clause**: the array exists but is unranked, unnamed for presentation, and
cannot be switched to.

---

## 2 FINDINGS

**F-1 — the array is unranked.** `panelheuristics.js:315-345`: entries pushed in `PANELORDER` order; only the separate
`FEASIBLE` array is sorted. `options[0]` is `stack` whenever stack is feasible.

**F-2 — the driver never reads the decision.** `reflectiveobject.js:144-152` returns the first feasible entry of the
same unranked list. `settle.history` therefore names a layout the system did not choose, `APPLIEDNAME` never matches
the applied layout, and an infeasible `stack` sends the loop to `EXHAUSTED:round-budget`.

**F-3 — the handler ignores the requested layout.** The `LAYOUT`/`OPTIONS` branch applies `DECISION.WINNER` and uses
`ARGS.NAME` only to report `UNPINNED`.

**F-4 — `PINNED` is dropped before dispatch.** Declared in `PANELEDITTYPE` (`:472-487`): `NAME`, `FORCE`, `GENERATION`,
`RESERVE`. Not declared: `PINNED`, which the object writes at `reflectiveobject.js:370`.

**F-5 — the latch exists, its export does not.** `REFLECTIVELATCHFROM:154-162`, store `:176`, reset `:243`, read
`:214`. `bootloader.js:349` advertises `REFLECTIVELATCH`; `describe():294-318` has no latch, so a `GUARDHELD` restart
cannot be explained to a caller.

**F-6 — manifest drift both ways.** `sendandawait`/`wrapcompiledfn` defined at `pipelineorchestration.js:24,86`,
unadvertised at `bootloader.js:309-315`, required at `blockcompilersanimation.js:384-386`.

**F-7 — one file over the rule.** `renderactorhandlercontainers.js` 1 110 lines (others 427, 424, 190, 650, 588, 468).

**F-8 — three one-liners.** `settle = null` twice (`:409,:411`); `REFLECTIVESTATE` (`:120-128`) omits `available`;
`relayout({name})` conflates switch with re-converge.

---

## 3 THE MODEL

**Position.** `abovefold` (visible, at least half ahead), `straddling` (visible, top half scrolled past), `belowfold`
(not visible, below the viewport), `passed` (scrolled past entirely), `unknown` (no viewport). Contribution per
candidate in `{−1,0,+1}`, applied **after** the hard filter; banded by one spacing unit.

**Availability.** `available ≥ 3 ⟺ W ≥ 2·m + g` for `m > 0`. Measured: 656→3, 640→1, 300→0 with `INFEASIBLE` and
`stack` applied. `null` when nothing measurable is on the surface, never `5`.

**Ranking keys.** score desc, columns asc, name order. `stack` has one column and wins any three-way score tie before
name order is consulted. Witness: `W = 1000`, mixed content, five children → `grid-2` above the fold (13), `split`
below (11, tie by name order); at `W = 800` the same content ties three ways at 9 and `stack` wins on columns.

**Round bounds.** ≤ 5 messages per generation, 2 generations, ≤ 12 per build; deadline
`min(600, mailboxwaittimeout − 250)` ms.

**Latch.** First-sight verdicts per generation, so a convergence cannot reverse itself; `GUARDHELD` when a
latched-feasible winner falls below its own minimum; a generation restart clears it.

---

## 4 THE PROPOSALS, SPECIFIED

### P-11 — split the handler (first: three others add lines to it)

| file | contents |
|---|---|
| `renderactorhandlercontainers.js` (kept) | `PANELBUILDTYPE`, `PANEBUILDTYPE`, `MODALFORMTYPE` + registrations; `CONTAINERNUM`, `CONTAINERSUFFIX`, `CONTAINERVIEWPORT`, `CONTAINERCONTEXT`, `CONTAINERCONTENT`, `CONTAINERKINDOF`, `CONTAINERHOLDSCONTROLS`, `CONTAINERSHAPEOF`, `CONTAINERHEIGHTOF`, `CONTAINERGROWOF`, `CONTAINERCLEARSTEP`, `CONTAINERCLEAR`, `CONTAINERPANELS`, `CONTAINERDISTRIBUTE`, `CONTAINERENSURE`, `CONTAINERAPPLYBOX`, `CONTAINEREMIT`, `CONTAINERHAS`, `CONTAINERESCAPE`, `CONTAINERAPPLYTRANSFORMERS`, `CONTAINEROPTIONSMARKUP`, `CONTAINERFIELDIDOF`, `CONTAINERFIELDATTRS`, `CONTAINERFIELDMARKUP`, `CONTAINERFIELDIDLIST`, `CONTAINERFIELDSMARKUP`, `CONTAINERCLOSERULES`, `CONTAINERCLOSEMODAL`, `CONTAINERPRUNEMODAL`, `CONTAINERMODALS`, `PANELREGISTER`, `PANELUNREGISTER`, `PANELROOT`, `PANELCHILDOF`, `RENDERHANDLER_PANELBUILD`, `RENDERHANDLER_PANEBUILD`, `RENDERHANDLER_MODALFORM` |
| `renderactorhandlerpaneledit.js` (new) | `PANELEDITTYPE`, `MODALPANELTYPE`, `PANELMEASURETYPE` + registrations; `PANELPANEENTRY`, `PANELPANESOF`, `PANELMEASUREOF`, `PANELLAYOUTOF`, `PANELDECISIONOF`, `PANELAPPLY`, `PANELRESPONSEOF`, `PANELFALLBACK`, `RENDERHANDLER_PANELEDIT`, `RENDERHANDLER_PANELMEASURE`, `RENDERHANDLER_MODALPANEL` |

Seam verified by reading the build handlers (`:383-470`): `PANELBUILD` and `PANEBUILD` use only `CONTAINER*` helpers,
`CONTAINERPANELS` and `RELAYOUT*`; neither references a moved name. The partition is one-way:

- new row `requires: ['PANELROOT', 'PANELCHILDOF', 'PANELREGISTER', 'PANELUNREGISTER', 'CONTAINERCLOSEMODAL',
  'CONTAINERPRUNEMODAL', 'CONTAINERENSURE', 'CONTAINEREMIT', 'CONTAINERNUM', 'PANELORDER', 'PANELCANONICAL']`;
- kept row gains nothing; load order: containers, then paneledit.

No message name changes, so the duplicate-name boot check cannot be affected. Estimated 560 / 590 lines; acceptance is
the read total after the cut.

### P-8 — advertise the two globals

`bootloader.js:309-315`: add `'sendandawait'`, `'wrapcompiledfn'` to the `factory/pipelineorchestration.js` row.

### P-1 — rank the array

In `PANELRANK`, after building `OPTIONS`, sort it and annotate. Each entry gains `AVAILABLE`, `RANK`, `TITLE`.

```js
function PANELRANKSORT(A, B) {
  if (A.AVAILABLE !== B.AVAILABLE) return A.AVAILABLE ? -1 : 1;
  if (A.AVAILABLE === true) {
    if (B.SCORE !== A.SCORE) return B.SCORE - A.SCORE;
    if (A.COLS !== B.COLS) return A.COLS - B.COLS;
  }
  return A.ORDER - B.ORDER;
}

function PANELRANKS(OPTIONS) {
  var LIST = OPTIONS.slice().sort(PANELRANKSORT);
  var SEEN = 0;
  LIST.forEach(function (ENTRY) {
    ENTRY.TITLE = (PANELLABELS[ENTRY.NAME] ? PANELLABELS[ENTRY.NAME].title : ENTRY.NAME);
    ENTRY.DESCRIPTION = (PANELLABELS[ENTRY.NAME] ? PANELLABELS[ENTRY.NAME].description : '');
    if (ENTRY.AVAILABLE === true) { SEEN = SEEN + 1; ENTRY.RANK = SEEN; } else { ENTRY.RANK = null; }
  });
  return LIST;
}
```

`WINNER` stays `FEASIBLE[0]`; `OPTIONS[0]` equals it by construction (§6 O-2).

### P-2 — nomenclature

```js
var PANELLABELS = Object.freeze({
  'stack':   Object.freeze({ title: 'Stack',   description: 'one column; a single reading path, best below the fold and in narrow panels' }),
  'split':   Object.freeze({ title: 'Split',   description: 'two equal columns; best for drawings and short lists at medium and wide widths' }),
  'grid-2':  Object.freeze({ title: 'Grid 2',  description: 'two equal columns, dense; best for tabular or mixed content above the fold' }),
  'grid-3':  Object.freeze({ title: 'Grid 3',  description: 'three columns; only for tabular content in a wide panel' }),
  'sidebar': Object.freeze({ title: 'Sidebar', description: 'a dominant pane beside a narrow side column; needs the dominant child at an edge' })
});

var PANELALIASES = Object.freeze({
  'stack': 'stack', 'split': 'split', 'grid-2': 'grid-2', 'grid-3': 'grid-3', 'sidebar': 'sidebar',
  'grid2': 'grid-2', 'grid3': 'grid-3', 'grid 2': 'grid-2', 'grid 3': 'grid-3',
  'two-column': 'split', 'three-column': 'grid-3', 'column': 'stack', 'single': 'stack'
});

function PANELCANONICAL(NAME) {
  if (typeof NAME !== 'string') return null;
  var KEY = NAME.toLowerCase().trim();
  if (Object.prototype.hasOwnProperty.call(PANELALIASES, KEY)) return PANELALIASES[KEY];
  return null;
}
```

Aliases are input-only; the array never carries one. An unknown token is refused with `PANELORDER` — one list, no
second source to drift.

### P-4 — the handler selects the requested layout

```js
var REQUESTED = (ARGS.NAME === undefined) ? null : PANELCANONICAL(String(ARGS.NAME));
if (ARGS.NAME !== undefined && REQUESTED === null) {
  var REFUSED = PANELRESPONSEOF(PANELID, DECISION);
  REFUSED.RESPONSE.PINNED = false;
  REFUSED.RESPONSE.APPLIED = false;
  REFUSED.RESPONSE.REASON = 'UNPINNED:unknown "' + String(ARGS.NAME) + '"; expected ' + PANELORDER.join(', ');
  return { RESPONSE: REFUSED.RESPONSE };
}
var TARGETENTRY = null;
if (REQUESTED !== null) {
  DECISION.OPTIONS.forEach(function (ENTRY) { if (ENTRY.NAME === REQUESTED) TARGETENTRY = ENTRY; });
  if (TARGETENTRY.FEASIBLE !== true && ARGS.FORCE !== true) {
    var HELD = PANELRESPONSEOF(PANELID, DECISION);
    HELD.RESPONSE.PINNED = false;
    HELD.RESPONSE.APPLIED = false;
    HELD.RESPONSE.REASON = 'UNPINNED:' + REQUESTED + ' ' + String(TARGETENTRY.REASON);
    return { RESPONSE: HELD.RESPONSE };
  }
}
```

then apply: `PANELAPPLY(PANELID, DECISION)` for the default, or `PANELAPPLYNAMED(PANELID, DECISION, TARGETENTRY)`
for a requested layout — a thin wrapper that writes the same attributes from `TARGETENTRY` instead of
`DECISION.WINNER`, and sets `layout.reason = 'forced:' + TARGETENTRY.REASON` when forced. The reply then carries
`PINNED: true`, `LAYOUT.name` canonical and `LAYOUT.source = 'user'`.

### P-5 — `setLayout` as its own verb

`REFLECTIVECAPS`: `'setLayout'` added to `panel`, `pane`, `modalpanel`.

```js
if (REFLECTIVEHAS(KIND, 'setLayout')) {
  OBJECT.setLayout = function (NAME, OPTIONS) {
    if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
    var BODY = { NAME: String(NAME) };
    if (OPTIONS && OPTIONS.force === true) BODY.FORCE = true;
    return REFLECTIVESEND(OBJECT, 'LAYOUT', BODY);
  };
}
```

`relayout()` stops pre-sending `OPTIONS { NAME }`: it re-converges and leaves the pin alone (`:365-376`).

### P-6 — stop sending `PINNED`

Delete the field at `reflectiveobject.js:370`. `ARGS.NAME !== undefined` is the pin signal; a second boolean saying the
same thing is a second source of truth, and an undeclared one.

### P-3 — the driver reads the decision

```js
function REFLECTIVEWINNER(REPLY) {
  var LAYOUT = (REPLY && REPLY.LAYOUT) ? REPLY.LAYOUT : null;
  if (!LAYOUT || typeof LAYOUT.name !== 'string') return null;
  return { NAME: LAYOUT.name, SCORE: LAYOUT.score, COLW: LAYOUT.columnwidth, FEASIBLE: true };
}
```

`FEASIBLE: true` is load-bearing: `judge` tests `WINNER.FEASIBLE !== true` (§6 O-9).

### P-7 — the latch as a member

```js
function REFLECTIVELATCH(OBJECT, REPLY, LATCH) {
  var STORE = (LATCH && typeof LATCH === 'object') ? LATCH : (OBJECT.latch || {});
  var LIST = (REPLY && Array.isArray(REPLY.OPTIONS)) ? REPLY.OPTIONS : [];
  LIST.forEach(function (ENTRY) {
    if (!Object.prototype.hasOwnProperty.call(STORE, ENTRY.NAME)) {
      STORE[ENTRY.NAME] = { FEASIBLE: ENTRY.FEASIBLE, REASON: ENTRY.REASON };
    }
  });
  OBJECT.latch = STORE;
  return STORE;
}
```

`REFLECTIVELATCHFROM` folded in; both call sites become `REFLECTIVELATCH(OBJECT, MEASURED, LATCH)`; `latch: {}` in
`REFLECTIVEOBJECT` and `REFLECTIVESTATE`; `latch` in `REFLECTIVEDESCRIBE`; the generation restart sets
`OBJECT.latch = {}` beside `LATCH = {}`. The manifest entry stays and becomes true.

### P-9, P-10 — one-liners

Delete the second `OBJECT.settle = null` (`:411`); add `available: null` to `REFLECTIVESTATE` (`:120-128`).

### P-12 — file rules

No comments in any new or edited code. No file over 1 000 lines. No regex anywhere.

---

## 5 FORMALIZATION

**Rank order.** `Key(e) = (avail(e) ? 0 : 1, avail(e) ? −score(e) : 0, avail(e) ? cols(e) : 0, order(e))`. `order` is a
bijection onto `1..5`, so the fourth component is unique and the tuple order is total and antisymmetric. `options =
sort(OPTIONS, Key)`; `rank(e)` is the 1-based index among available entries, `null` otherwise.

**Alias function.** `PANELCANONICAL : String → Name ∪ {null}`, total on strings, and the identity on canonical names
because `PANELALIASES` maps each of them to itself.

**Pin ladder** over `(pinned, source)`:

```
build              → (false, 'default')
setLayout(n) ok    → (true,  'user')
setLayout(n) not   → unchanged; PINNED false; REASON names request and filter
insert / remove    → pin kept while the pinned name is available; else (false,'default') + settle UNPINNED
relayout()         → pin unchanged; if unavailable, (false,'default') + UNPINNED
setOptions()       → pin unchanged
```

**Split as a partition.** A function moves iff no kept-file function references it. Verified for the build handlers by
reading. The two files share globals, so the partition is a name relation; the manifest row is the only ordering fact.

**Refusal taxonomy.** `unknown` (not a candidate), `unavailable` (a candidate that fails the hard filter), `forced`
(applied despite the filter). Three words, one place, used by both the reply and the docs.

---

## 6 PROOFS

**O-1 — ranking is deterministic.** `Key` is total and its fourth component is unique. Two sorts of the same array
return the same sequence. ∎

**O-2 — `options[0]` is the applied default.** `FEASIBLE[0]` minimises `(score desc, cols asc, order asc)` among
available entries; `Key` puts available first and orders them by the same three keys. The minima coincide. ∎

**O-3 — the array is complete.** Every `PANELORDER` entry is pushed before the sort, and the sort filters nothing, so a
chooser never sees a shortened list. ∎

**O-4 — normalisation is total and idempotent.** The table maps each canonical name to itself; unknown strings return
`null`, which the handler refuses with `PANELORDER`. ∎

**O-5 — a switch applies or changes nothing.** Both refusal branches return the reply describing the still-applied
layout; the success branch applies `TARGETENTRY`. No third outcome. ∎

**O-6 — the split preserves behaviour.** Every moved name's definition and its call sites keep their relative load
order, and both files see the same globals. The only new fact is a manifest row that adds no message name. ∎

**O-7 — the pin survives a re-measure while feasible.** `PINNEDNAME` is set from `LAYOUT.pinned`; `judge` reports
`UNPINNED` only when `WINNER.NAME !== PINNEDNAME`; while the pinned candidate remains available the handler keeps
applying it. ∎

**O-8 — a stale pin is reported, not silently dropped.** When the pinned name becomes unavailable the handler applies
the ranked winner and replies `PINNED: false`; the driver's `judge` returns `UNPINNED` before the next round. ∎

**O-9 — P-3 weakens one check, and it must be repaid.** With the reply-derived winner, `judge`'s
`WINNER.FEASIBLE !== true` is always false, so `GUARDHELD` can no longer be detected by inferring from the winner.
The repayment is a reply field naming the verdict of the name that was actually applied:
`APPLIEDFEASIBLE: true|false`. **Open as R-9**; it ships with P-4 because it is the same handler branch.

---

## 7 REASONER

| id | finding | disposition |
|---|---|---|
| R-1 | `REFLECTIVECAPS` had no `setLayout`, so the verb would never attach | folded into P-5 |
| R-2 | the contract table §2 lists verbs per kind; `setLayout` and `latch` must appear there or the docs lie | §8 |
| R-3 | a refusal reply without `OPTIONS` leaves the caller unable to offer alternatives | folded into P-4: every branch returns `OPTIONS` from `PANELRESPONSEOF` |
| R-4 | two normalisers would be two tables | folded: handler only; the object sends verbatim |
| R-5 | after a switch `options[0]` ≠ `layout.name`, which is correct and surprising | documented as E49 |
| R-6 | `judge` infers feasibility from the winner; a reply-derived winner cannot support that inference | **R-9**, open |
| R-7 | `relayout({name})` would double as a switch once P-4 lands | folded into P-5 |
| R-8 | `h3` tables measured in Node, not in a browser | §10 |
| R-9 | `APPLIEDFEASIBLE` reply field missing | **open**, closes O-9 |

R-9 is the only open item: P-3 removes an inference `judge` relied on without saying so, and the fix is one reply
field in the same branch P-4 edits.

---

## 8 DOCUMENTATION

| doc | delta |
|---|---|
| `docs/PANEL-BLOCKS.md` §20 (new) | "Choosing a layout": the array contract, the five entries with title and description, the ordering rule, `options[0]` as the default, `layout.name`/`layout.source` as the truth, `setLayout(name, {force})`, the three refusal words, the pin ladder |
| `docs/PANEL-BLOCKS.md` §18 | one line: `settle.available` equals `options.filter(e => e.available).length` |
| `docs/REFLECTIVE-OBJECTS.md` §2 | `options` row gains "ranked; `options[0]` is the applied default"; `setLayout` added to the verb row for panel/pane/modalpanel; `latch` added to the member row |
| `docs/REFLECTIVE-OBJECTS.md` §4 | `describe()` gains `latch` |
| `docs/REFLECTIVE-OBJECTS.md` §11 | the latch paragraph: what it records and why a `GUARDHELD` restart is answerable |
| `docs/DOMQUERY-COMMANDS.md` §12 | `LAYOUT { NAME }` selects the requested candidate; `UNPINNED:<name> <filter reason>`; unknown names refused with `PANELORDER`; `FORCE` applies and records `forced:` |
| `docs/framework-dev-ref.md` | the three ordering keys are one rule with two consumers (winner and array); aliases are input-only |

Examples, all new, in `PANEL-BLOCKS.md` §20:

**E48** — the array as a chooser: five rows, `Grid 2` first, `Sidebar` disabled with `dominant-not-edge`.
**E49** — `board.setLayout('sidebar')`: `layout.name` is `sidebar`, `layout.source` is `user`, `options[0]` is still
`grid-2` — the list recommends, the record reports.
**E50** — `board.setLayout('grid-3')` at 700 px: refused, `PINNED false`, reason
`UNPINNED:grid-3 column-below-minimum`, layout unchanged, `options` intact.
**E51** — an insert makes the pinned `sidebar` unavailable: `settle.reason === 'UNPINNED'`, winner applied,
`layout.pinned === false`.
**E52** — `board.setLayout('grid2')` → `grid-2`; `board.setLayout('columns')` refused with
`UNPINNED:unknown "columns"; expected stack, split, grid-2, grid-3, sidebar`.
**E53** — `board.describe().latch` after a guard restart: five verdicts, the one that caused the restart visible with
its reason.

Feature examples after this pass: **53**.

---

## 9 ORDER AND ACCEPTANCE

P-11 → P-8 → P-1, P-2 → P-4 (+ R-9) → P-5, P-6 → P-3 → P-7 → P-9, P-10.

| step | acceptance |
|---|---|
| P-11 | both files parse; both < 1 000 lines; census still 132 types, zero duplicates; boot reaches the end |
| P-8 | boot reports no `missingrequires` |
| P-1, P-2 | harness: `options[0].name` equals the winner at `W = 300, 640, 656, 1000`; every entry carries `rank`, `available`, `title`; `PANELCANONICAL('grid2') === 'grid-2'`; `PANELCANONICAL('columns') === null` |
| P-4 | a switch to an available layout applies it and echoes the canonical name; an unavailable one changes nothing and names both request and filter; an unknown one is refused with the five names |
| P-5, P-6 | `layout.source` is `user` after a switch, `default` after a build; no field is written that `project()` discards |
| P-3 | after a build `describe().layout.name === options[0].name`; history names the applied layout |
| P-7 | `describe().latch` carries five verdicts; the manifest entry passes the boot check |
| P-9, P-10 | one assignment remains; `describe()` mid-convergence carries `available: null` |

---

## 10 NOT VERIFIED

- The page **has** now loaded: the trace below reaches `CONTAINERBIND` inside a running pipeline, so boot completed with
  73 programs and both former boot failures are closed in the browser, not only in the manifest. No rendered panel has
  yet been inspected; "it looks right" is still unverified.
- `renderactorhandlerlayout.js`, `bootloader.js`, `hypervisoractor.js` were read in parts; "no comments" is asserted
  from the regions seen and must be confirmed during P-11.
- The 560/590 split is arithmetic on function spans; the acceptance is the read total afterwards.
- The `h3` tables are measured against `panelheuristics.js` in Node, not against a rendered panel.
- `R-9`'s closure is specified as a reply field; §11 shows the guard it was meant to restore is still dead in code.

---

## 11 RUNTIME FINDING — `undeclared fields: FALLBACK` (run 1)

The first browser run of the panel feature. It is evidence, and it contradicts nothing except the assumption that the
message contract would hold once the manifest did.

### 11.1 What the trace proves

```
RUNELEMENTTASK → executor → blockfn(88) → evalstack → blockfn(89)
  → CONTAINERBIND                     blockcompilerscontainers.js:162
    → settleNow                       reflectiveobject.js:415
      → REFLECTIVECONVERGE            reflectiveobject.js:291
        → step                        reflectiveobject.js:284
          → apply                     reflectiveobject.js:223
            → REFLECTIVESEND          reflectiveobject.js:83
              → CONTAINERSENDER       blockcompilerscontainers.js:108
                → CONTAINERSEND       blockcompilerscontainers.js:60
                  → sendandawait      pipelineorchestration.js:25
                    → SENDINSTRUCTION mailactor.js:553  ← throws
```

**F-13 — the two boot failures are closed, in the browser.** `sendandawait` executes at
`pipelineorchestration.js:25` and `REFLECTIVESEND` executes at `reflectiveobject.js:83`; neither is missing, and no
`missingglobals` entry appears. P-7 and P-8 are confirmed by execution, not by manifest arithmetic. Boot reached 73
programs and a pipeline is running.

**F-14 — the build path runs the whole convergence before the block returns.** `CONTAINERBIND` calls `settleNow`, so a
contract error inside convergence does not degrade a panel — it fails the block, and with it the pipeline stage. The
blast radius of any wrong field is one block, not one layout.

**F-15 — the failing field is bookkeeping, not an instruction.** `apply` sends
`{ NAME, GENERATION, FALLBACK }` (`reflectiveobject.js:223`). `FALLBACK` records a *decision*: no candidate passed the
hard filter, so `stack` is being applied as a fallback. The renderer never reads it — it applies `stack` whether or not
anyone says why. `GENERATION` is the restart counter, likewise a decision fact.

**F-16 — RETRACTED, see R-10 in §13.** The claim that projection and validation contradict each other on requests
does not survive the proof: `mailactor.js` validates the flat message **then** projects it (`INVOKEHANDLER:143` →
`EXTRACTPAYLOAD:119`), so the projection never sees an undeclared key and never drops one silently on that path. What is asymmetric is the *reply* direction: replies are neither validated nor projected, so a handler may emit a field no
type declares and nothing will say so. `FALLBACK` is a request-side field that no type declares, which is a sender
fault, not a projection contradiction.

**F-17 — `R-9`'s guard is still dead.** `judge` (`reflectiveobject.js:214`) tests
`WINNER.FEASIBLE !== true`, but `REFLECTIVEWINNER` now returns `FEASIBLE: true` unconditionally (P-3). The condition can
never be reached, so `GUARDHELD` cannot fire and the latch is written but never read for its purpose.

### 11.2 Resolution — translate the intent, do not delete the field

Deleting `FALLBACK` from the payload would lose the only thing that distinguishes a fallback apply from a ranked one,
which is exactly the "delete the error line" shortcut this project rejects. The information has a declared home already:

**P-13 — `apply` speaks only the declared request language.**
The `LAYOUT` request is `{ ID, KIND, ACTION, NAME, FORCE }`. The driver sends `NAME` always, and `FORCE: true` exactly
when it is applying a candidate the hard filter refused — the `INFEASIBLE` path and a forced pin are the two cases.
`FALLBACK` and `GENERATION` stop being request fields: fallback is already recorded by `settle.reason === 'INFEASIBLE'`
and by the reply's `FALLBACK` flag, which the handler computes from the decision (`TARGET === null`) rather than from
the request. Nothing the driver knows is lost; it is moved from the wire to the record.

Consequence to implement with it: the infeasible branch must send `FORCE: true`, because `stack` is by definition not
`FEASIBLE` in an all-infeasible decision and the handler would otherwise refuse the fallback it is being asked to apply.

**P-14 — restore the guard on the applied name.** `judge` tests `MEASURED.APPLIEDFEASIBLE === false` against the latch
instead of `WINNER.FEASIBLE !== true`. `APPLIEDFEASIBLE` is set only on a `LAYOUT` reply, so the guard fires exactly
where it belongs: a candidate that was applied and then measured infeasible after having been latched feasible.

**P-15 — one rule for unknown fields, stated once.** Request fields are validated strictly against the declared type;
the projection applies to replies only. Under that rule `PINNED` must not be silently dropped from a `PANELEDIT` reply —
either it is declared, or it is removed from the reply builder at source. This is the class fix for F-16; without it the
next added field repeats this failure in a different message.

### 11.3 Acceptance for the next execution pass

| check | acceptance |
|---|---|
| P-13 | the traced `LAYOUT` payload keys are a subset of `{ID, KIND, ACTION, NAME, FORCE}` |
| P-13 | the `INFEASIBLE` path applies `stack`, `layout.reason` begins `forced:`, `settle.reason` is `INFEASIBLE` |
| P-14 | a latched-feasible candidate that measures infeasible yields `settle.reason === 'GUARDHELD'` and one restart, not a silent acceptance |
| P-15 | no reply builder emits a field the type neither declares nor projects, and no request carries an undeclared field |
| all | the pipeline stage reaches its next block instead of failing at `CONTAINERBIND` |

### 11.4 Not verified by this run

The trace names the message and the field, not the panel's appearance. There is still no evidence about drawn geometry,
`data-panel-layout` attributes in the document, or which of the five candidates a real panel chooses. Those remain
browser checks, not analysis.

---

## 12 FORMALIZATION — the message contract on the convergence path

### 12.1 The two directions, stated exactly

Let `ENV0` be the envelope keys `{TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT}`
(`mailactor.js:26-34`).

For a request `m` addressed to actor `A` of type `T`:

```
validate(A, m) = throw  ⟺  keys(m) \ (ENV0 ∪ T.iface) ≠ ∅            MAILACTORVALIDATE:72-80
arg   = project(m, T)  =  { k : k ∈ keys(m) ∩ keys(T.iface) }          EXTRACTPAYLOAD:119
handler(A, T, arg)                                                   INVOKEHANDLER:143-144
```

The order is validate → project → handler. `T.validate` (`messagetypes.js:116-136`) checks only declared fields for
presence and kind; the rejection of extra fields is `MAILACTORVALIDATE`'s own loop, not the type's.

For the reply `r` returned by the handler: the mailbox wraps it as a response and delivers it; **no** validate, **no**
project. Formally `reply_keys(r) ⊆ Σ*` — unconstrained.

`T.project` (`messagetypes.js:159-166`) keeps declared keys only. On the request path it is applied after validation, so
it is a no-op modulo envelope keys. On the reply path it is not applied at all.

### 12.2 The declared request set for `PANELEDIT`

`renderactorhandlercontainers.js:472-487` declares:

```
R = { ID, KIND, ACTION, ENTRY, TARGET, TAG, NAME, FORCE, REPLACE, GENERATION, SPAN, POSITION, SIBLINGID, RESERVE }
```

`FALLBACK ∉ R`, and the driver sends it (`reflectiveobject.js:223`). `GENERATION ∈ R`, which is why the validator
reported exactly one name: it collects all offenders (`mailactor.js:72-79`) and found one.

### 12.3 Reply fields emitted by the `LAYOUT` branch and by the driver

The handler emits `PINNED`, `FALLBACK`, `APPLIEDFEASIBLE`, `REASON` on the `LAYOUT` reply
(`renderactorhandlercontainers.js:759, 763, 777, 781, 802`). None is declared, and none needs to be for delivery — but
declaring them is what makes `structure()` describe the contract a reader can check. No request anywhere in `js/`
carries `PINNED` (13 occurrences, all reply-side, all in three files, none a send), so excluding it from requests is
safe today.

### 12.4 P-13 as a function

```
apply(n, f) = REFLECTIVESEND(OBJECT, 'LAYOUT', f ? { NAME: n, FORCE: true } : { NAME: n })
```

with `f = true` on the `INFEASIBLE` branch (`reflectiveobject.js:235, 280`) and `f = false` on the ranked branch
(`:256, :284`).

**T-13 (progress).** After P-13 every driver request satisfies `keys(m) ⊆ R ∪ ENV0`, so `MAILACTORVALIDATE` cannot throw
on the convergence path. Termination holds on the existing argument, unchanged by this proposal: each `step` either
applies a different name, which strictly decreases the distance to the fixpoint keyed by `REFLECTIVEKEY`, or measures a
confirmed signature and stops; `ROUNDS` is bounded by `REFLECTIVEBUDGET = 5`, generations by `REFLECTIVEGENERATIONS = 2`,
wall time by the clamped deadline, and the fallback branch applies once and stops with `INFEASIBLE`.

**T-13a (fallback reachability).** With `f = true`, the handler's refusal test
`NAMED.FEASIBLE !== true && ARGS.FORCE !== true` is satisfied on the `FORCE` side for `stack`, so an all-infeasible
decision applies `stack` instead of being refused. Without `FORCE` the driver would ask the handler to apply a candidate
its own hard filter refuses, and the handler would correctly decline — a deadlock that P-13 must not create.

### 12.5 P-14 as a predicate

Replace `judge`'s guard (`reflectiveobject.js:214`) with

```
GUARDHELD  ⟺  MEASURED.APPLIEDFEASIBLE === false  ∧  LATCH[WINNER.NAME].FEASIBLE === true
```

**T-14 (latch liveness and safety).** `APPLIEDFEASIBLE` is set only on a `LAYOUT` reply (`:802`), so `advance(APPLIED)`
carries it and `advance(CONFIRMED)` does not; the guard therefore fires only on the pass immediately after an apply,
never on a bare measure. `LATCH` is written by `REFLECTIVELATCH` from the `OPTIONS` array of a measured reply
(`:232, :275`), so `LATCH[c].FEASIBLE` records the first verdict for `c` in the current generation. Hence the guard is
reachable exactly when a candidate believed feasible at first sight is applied and then measured infeasible — the case
`GUARDHELD` names. Bounded: one restart per generation, two generations.

**T-14a (no silent acceptance).** If the guard does not fire, the loop stops with a reason from
`{CONVERGED, CYCLE, EXHAUSTED:*, INFEASIBLE, UNPINNED, ERROR}`; there is no path that returns a settled record without a
reason.

### 12.6 P-15 as a type-system extension

Add `replyonlytype(SPEC)` beside `optionaltype` (`messagetypes.js:40-68`), and a `replyonly` list on the type:

```
T.replyonly = [k : SPEC[k].replyonly === true]
T.structure() = { name, required, optional, replyonly }
MAILACTORVALIDATE:  reject k ∈ replyonly on the request path
```

`PANELEDIT` declares `PINNED, FALLBACK, APPLIEDFEASIBLE, REASON` as `replyonlytype(...)`.

**T-15 (the asymmetry becomes checkable).** For every declared key, exactly one of: request-side (validated in, projected
through), reply-only (rejected in, emitted out), or none. The reply path stays unvalidated — deliberately, because a
reply carries the renderer's report and constraining it would make the type a moving target — but every field a handler
may emit is now named in one place, so documentation cannot claim a field the type does not carry.

### 12.7 P-15 to the line

The machinery today is seven constructors returning `{kind, optional, defaultvalue}` (`messagetypes.js:42-48`) plus
`optionaltype` (`:50-58`). P-15 adds one sibling and three one-line carry-throughs:

```js
function replyonlytype(SPEC) {
  if (!SPEC || typeof SPEC !== 'object' || typeof SPEC.kind !== 'string') {
    throw new Error('[replyonlytype] SPEC must be a spec object produced by a spec constructor');
  }
  if (messagetypevalidkinds[SPEC.kind] !== true) {
    throw new Error('[replyonlytype] unknown kind: ' + SPEC.kind);
  }
  return { kind: SPEC.kind, optional: true, replyonly: true, defaultvalue: SPEC.defaultvalue };
}
```

1. `messagetype`'s IFACE build (`:88-91`) gains `replyonly: S.replyonly === true`.
2. `TYPEFN.replyonly` is a filtered list of those names; `TYPEFN.structure()` (`:106-114`) returns it as a fourth key,
   which is additive for every existing consumer of `required`/`optional`.
3. `MAILACTORVALIDATE` (`:72-80`) gains a second collector beside `UNDECLARED`, reporting
   `reply-only fields: <names>`. The two causes stay distinguishable in the message, which matters because one is a
   sender mistake and the other is a contract violation by design.

`PANELEDIT` then declares its four reply fields:

```js
  PINNED: replyonlytype(booleantype()),
  FALLBACK: replyonlytype(booleantype()),
  APPLIEDFEASIBLE: replyonlytype(booleantype()),
  REASON: replyonlytype(stringtype())
```

**T-15a (no request regression).** Every key the four request-sending paths use — `NAME`, `FORCE`, `RESERVE`, `ENTRY`,
`TARGET`, `TAG`, `REPLACE`, `SPAN`, `POSITION`, `SIBLINGID`, `GENERATION` — is request-side and unaffected. `PINNED`
as a request appears nowhere in `js/` (13 occurrences, all reply-side or local variables), so no sender breaks. The one
sender that did send it — `relayout` — lost that field under P-5.

---

## 13 PROOF — obligations, and the error this proof found

| obligation | statement | verdict |
|---|---|---|
| O-1 | no request on the convergence path carries an undeclared key | **FAILS today** (F-15); holds after P-13 |
| O-2 | a fallback apply does not require the handler to accept an infeasible candidate silently | **FAILS today** (no `FORCE`); holds after P-13's `f = true` |
| O-3 | `GUARDHELD` is reachable and bounded | **FAILS today** (F-17); holds after P-14 with T-14 |
| O-4 | no reply field reaches a consumer without being documented | **FAILS today**; holds after P-15 |
| O-5 | convergence terminates on every branch | holds already (budget, generations, deadline) |
| O-6 | the applied name equals the name the record reports | holds: `PANELLAYOUTNAMED(TARGET, …)` is built from the entry actually applied |

**R-10 (retraction).** F-16 as first written — "the same type tolerates an undeclared field in one direction and aborts
on it in another" — is **false**. `INVOKEHANDLER:143` projects *after* `MAILACTORVALIDATE` has already thrown, so the
projection never silently drops a request field; the drop path does not exist on that side. The true asymmetry is the
reply direction, which the retraction in §11.1 now states. This is the second self-inflicted error this cycle found by
proof rather than by execution, and it is recorded rather than edited away.

**R-11 (boundary of the property).** O-1 is a property of *this* driver only. Any future sender can reintroduce F-15
with one new key; nothing in the type system stops it until P-15 makes the reply-side names explicit and the request
side strict about them. That is the argument for shipping P-15 in the same pass rather than "later".

---

## 14 REASONER — the decisions this cycle had to take

**D-20 — translate, do not transmit.** The fallback intent is a decision fact; the wire language is an instruction
language. Sending the fact is what F-15 punished. Recording it in `settle.reason` and `layout.reason` keeps it visible.

**D-21 — `FORCE`, not a second action.** An alternative was `ACTION: 'FALLBACK'`. Rejected: the handler already has one
verb for "apply this even though the filter refused it", and a second verb would need its own refusal taxonomy and its
own examples. `FORCE` is declared, honoured, and documented.

**D-22 — `replyonly` rather than a second type.** A `PANELRESULT` type would need its own registration, its own
dispatch, and a mailbox change to validate replies. `replyonly` is three lines of type machinery and turns an
undocumented asymmetry into a declared one, which is the smallest change that makes O-4 true.

**D-23 — replies stay unvalidated.** Validating replies would either duplicate every field in two types or force the
renderer's report into the request vocabulary. The renderer reports; the sender instructs. Declaring the report's field
names is enough to keep documentation honest.

**D-24 — the guard reads the applied name, not the recommended one.** `REFLECTIVEWINNER` returns the layout the handler
applied (`REPLY.LAYOUT`), so `WINNER.FEASIBLE` is a tautology. `APPLIEDFEASIBLE` is the handler's own statement about
what it did, which is the only thing a guard about application can honestly test.

**Consequences accepted honestly.** P-15 widens the type for every actor that shares `PANELEDIT`; only the containers
handler registers it, so the blast radius is that one registration. P-14 changes when a restart can happen, so the
message count per build can rise by one round on a panel that trips the guard; the budget already accommodates it.

---

## 15 DOCUMENTATION — what must exist after the next execution pass

Documentation is a deliverable of the same cycle, not a later chore. Each row names the page, the section, and the claim
it must carry; the examples are numbered so the code and the page can be checked against each other.

### 15.1 `docs/PANEL-BLOCKS.md`

| section | claim |
|---|---|
| §20.1 (new) | the request vocabulary of `PANELEDIT` `LAYOUT`: `ID, KIND, ACTION, NAME, FORCE` — and that a request carrying anything else is rejected by name |
| §20.2 (new) | what a fallback is: no candidate passed the hard filter, `stack` is applied with `FORCE`, `settle.reason` is `INFEASIBLE`, `layout.reason` begins `forced:` |
| §20.3 (new) | the reply fields `PINNED`, `FALLBACK`, `APPLIEDFEASIBLE`, `REASON`, and that they are reply-only |
| §20.4 (new) | `GUARDHELD`: what it means, that it restarts once, and that it is visible in `settle.reason` and `describe().latch` |
| §20.5 (new) | the settle-reason table completed with `GUARDHELD` and `GONE`, each with the condition that produces it |

### 15.2 `docs/REFLECTIVE-OBJECTS.md`

| section | claim |
|---|---|
| §2 table | already carries `latch` and `setLayout`; must also note that `options` is ranked and `layout.source` is `default` or `user` |
| §4 | already explains the latch; must state that it is cleared on a generation restart and bounded at two generations |
| §12 (new) | "Requests and replies": the one-way rule — requests are validated and projected, replies are neither — with the `replyonly` list |
| §11 | the latch example must name the guard, not only show the record |

### 15.3 `docs/DOMQUERY-COMMANDS.md`

| section | claim |
|---|---|
| §12 row | already lists `APPLIEDFEASIBLE`, `PINNED`, `REASON`; must add that `FORCE: true` is the only way to apply a filtered candidate and that the reply echoes `forced:` in `LAYOUT.reason` |
| §12 note (new) | a request to `PANELEDIT` carrying a reply-only field is refused before dispatch, with the field named |

### 15.4 `docs/framework-dev-ref.md`

One line in the message-contract section: request fields are validated strictly and projected; reply fields are
declared `replyonly` so documentation and types cannot diverge.

### 15.5 Examples — E54 to E62

| # | shows |
|---|---|
| E54 | `INFEASIBLE` fallback: `console` at 300 px → `layout.name === 'stack'`, `layout.reason === 'forced:panel-too-narrow'`, `settle.reason === 'INFEASIBLE'`, `PINNED === false` |
| E55 | the reply, field by field: `{ OK, ACTION:'LAYOUT', APPLIED:true, APPLIEDFEASIBLE:false, PINNED:false, FALLBACK:true, REASON:null, LAYOUT:{…} }` |
| E56 | a switch that the filter refuses: `board.setLayout('grid-3')` at 700 px → `APPLIED:false`, `PINNED:false`, `REASON:'UNPINNED:grid-3 column-below-minimum'`, layout unchanged |
| E57 | the same switch forced: `board.setLayout('grid-3', { force:true })` → `APPLIED:true`, `APPLIEDFEASIBLE:false`, `LAYOUT.reason:'forced:column-below-minimum'` |
| E58 | an unknown name: `board.setLayout('columns')` → `REASON` names the five canonical candidates; nothing is sent twice |
| E59 | an alias: `board.setLayout('two-column')` → `LAYOUT.name === 'split'` |
| E60 | `GUARDHELD`: a pinned `grid-2` whose min-width grows past the column → `settle.reason === 'GUARDHELD'`, one restart, `generations === 2`, second pass settles |
| E61 | a request carrying a reply-only field is rejected: sending `FALLBACK` to `PANELEDIT` throws `reply-only fields: FALLBACK` — the error that opened this cycle, now documented as the contract instead of an accident. Before P-15 the same send threw `undeclared fields: FALLBACK`; both messages are quoted so a reader upgrading from that build can recognise the change |
| E62 | `describe()` end to end: `{ id, kind, phase:'live', layout:{name, source, pinned, reason, available, score}, options[5] ranked, settle:{rounds, generations, reason, available}, latch:{…} }` |

Examples after this pass: **62**.

### 15.6 Acceptance for documentation

- Every field named in §20.1/§20.3 exists in `PANELEDITTYPE` with the matching side (`request` or `replyonly`).
- Every example's field names appear in a code path that runs: E55's keys are exactly the keys
  `renderactorhandlercontainers.js:790-810` assigns.
- No example asserts a layout winner without a width; each carries the width it was measured at.
- The settle-reason table names all eight reasons, and each appears in `reflectiveobject.js` as a literal.

---

## 17 INSTRUMENT VIOLATION — a pattern scan and a directory listing inside ANALYSIS

Recorded before anything else in this pass, because a pass that keeps its findings and hides its method certifies
nothing.

### 17.1 The rule, and why it is the rule

`semantic-modes.md` §1.1: **the instrument ban covers content search, not only counting, and its most tempting case is
the one it forbids.** "A pattern scan over the corpus is not an ANALYSIS instrument in any role — not to locate a site,
not to confirm one, not to count occurrences — and it is most attractive exactly when the claim under test is an
*absence*." The same paragraph bars `wc`, `ls` "and every other census command", and fixes the sanctioned instrument:
reads, whole or in declared spans, with a `path:line` citation for every occurrence asserted.

The reason is not ceremony. A scan's **pattern is chosen by the analyst**, so a scan built to demonstrate absence
returns an absence: the frame becomes the conclusion, and no reader of the artefact can tell a fact about the tree from
a fact about the query. A census command also certifies nothing about *whether the file was opened* — the count is
evidence that a matcher ran, never that a human or model read the line the claim rests on. A read that quotes the line
can be checked; a hit count cannot.

**A-2 — pattern scan `txnode|nodes/` over the repository.** Violation: content search, used both to locate the manifest
row and to answer an existence question.
**A-3 — directory listing of `js/nodes` through the read tool.** Violation of the same sentence: a listing is `ls`, and
the eight names it printed are census figures.

### 17.2 Void list — every scan run inside a semantic pass, and what it carried

| scan | pass | claim it carried | disposition |
|---|---|---|---|
| `.project(` | ANALYSIS-REASONER r1 | "only one real usage of `project()`" (§12.1) | figure **void**; re-derived below |
| `function MAILACTORVALIDATE` | ANALYSIS-REASONER r1 | location plus 30 lines of context (§12.1) | **void**; re-read at `mailactor.js:50-83` |
| `PINNED` | ANALYSIS-REASONER r1 | "13 occurrences, all reply-side" (§12.3, T-15a) | figure **void**; re-derived below |
| `debugformatter` | ANALYSIS r2 | row 12 and its provides (§16.1 F-20) | **void**; re-read at `bootloader.js:95-96` |

**Re-derivation by reading, this pass:**

- `project()` — `mailactor.js:115-126` defines `EXTRACTPAYLOAD`, whose `:119` is `var PROJECTED = ENTRYTYPE.project(MESSAGE);`;
  `mailactor.js:143` is `var ARGS = EXTRACTPAYLOAD(ACTORNAME, TYPE, MESSAGE);` inside `INVOKEHANDLER`. Two reads, one
  call site, and the earlier claim stands on evidence rather than on a hit count.
- `PINNED` — `renderactorhandlercontainers.js:759, 763, 777, 781, 802` write it into a **reply**;
  `reflectiveobject.js:164-167` reads `REPLY.LAYOUT.pinned` and never sends a top-level `PINNED`;
  `renderactorrelayout.js:427-435` carries `PINNED: true` as a member of a **context literal**, and `:606-607` binds a
  local of that name. Three reads, no request, claim stands.
- `debugformatter.js` — `bootloader.js:96` is `{ src: 'debugformatter.js', provides: ['formatdebugtrace'] }`, between
  `factory/stylizerutilities.js` (`:95`) and `utils.js` (`:97`).

The claims survive; the figures that carried them do not, and the difference is the point.

### 17.3 The question this pass was asked — does `nodes/txnode.js` exist?

**It exists.** `js/nodes/txnode.js:1` is `var TXBLOCKS = Object.freeze([`, the file is **95 lines / 2 941 bytes**, and
its first name is the first name the manifest claims for it.

```
bootloader.js:273  { src: 'nodes/txnode.js', provides: ['TXSHAPEDESC', 'TXBLOCKS', 'txregister', … ] }
```

So the manifest row is intact and the file is present, with the same leading symbol. The request that failed was
`https://gassahara.github.io/pipelines/js/nodes/txnode.js` → `NS_ERROR_DOM_NETWORK_ERR`.

**F-22 — no payload means transport, not absence.** A GitHub Pages miss returns an HTML body with a 404 status; the
browser reported a network-level failure with **no payload at all**, which is a connection error (reset, blocked
request, offline moment), not a file that is not there. F-23 — that is the same class as the `debugformatter.js` failure
the user has correctly discarded, and it arrived minutes later against the same origin: one origin, two dead fetches,
both files present on disk.

**F-24 — the two failures together make P-16 and P-17 the right proposals and make any code change wrong.** Neither
failure has a code cause to fix; both are unreadable in the current report, which is the defect worth repairing.

### 17.4 What this pass did not do

No write to source. No execution. No further scans. The remaining browser-side question — is the origin reachable at
all from the page's context — is a network check the operator holds, not an analysis instrument.


---

## 16 RUNTIME FINDING — `boot failed after 74 programs: debugformatter.js` (run 2)

A single entry failed to fetch. The report cannot say why, and that is the more serious of the two facts.

### 16.1 What the trace proves

```
[bootloader] boot failed after 74 programs: [{"src":"debugformatter.js","error":{}}]
  bootpipeline            bootloader.js:591
    aggregate             bootloader.js:550
      loadnext            bootloader.js:555
```

**F-18 — this is a fetch failure, not a code failure.** `loadfailures` is filled only on the `err` branch of
`loadscript` (`:557-559`), and the only producer of that error is `s.onerror` (`:584`) —
`s.onerror = function() { done(new Error('failed to load ' + entry.src)); }`. A parse error or a thrown top-level
statement fires `window.onerror` after `s.onload`, which would have been recorded as a successful load. So
`debugformatter.js` did not execute and did not fail to execute: the browser could not retrieve it.

**F-19 — `debugformatter.js` cannot throw on load.** The file is twelve blank lines and one function declaration
(`formatdebugtrace`, `:13-63`). There is no top-level statement to fail. Even a hypothetical syntax error would have
loaded and then errored separately, per F-18.

**F-20 — it is manifest row 12, not a late row.** `bootloader.js:96` lists it as
`{ src: 'debugformatter.js', provides: ['formatdebugtrace'] }`, immediately after `factory/stylizerutilities.js` and
before `utils.js`. Every program before and after it loaded, including the 74th. Nothing this cycle touched can make the
twelfth request fail.

**F-21 — the report destroyed its own evidence.** `JSON.stringify(result.failures)` (`:591`) serialises an `Error` as
`{}`, because `message`, `stack` and `name` are non-enumerable. The line therefore says *that* something failed and
nothing about what. `result.loaded` is `index` at aggregation (`:551`), which is the number of programs **attempted**,
not the number that loaded — hence "after 74 programs" is compatible with one failure, ninety-nine, or all.

### 16.2 Ranked causes, and the one check that separates them

| rank | cause | signature |
|---|---|---|
| 1 | transient fetch failure (HTTP/2 reset, CDN blip, offline moment) | one entry, arbitrary position, succeeds on reload |
| 2 | the deployed tree lacks the file (publish drift — syncs here are manual) | Network tab shows 404; reload fails identically |
| 3 | base-path mismatch would hit every entry, so it is excluded | — |

Both live causes are separated by one reload and one Network-tab status code on `js/debugformatter.js`. Analysis cannot
settle it without the browser, and guessing would be the mistake this cycle already made once.

**Operational risk worth stating.** The manifest now references 74 programs, one of them new
(`actors/renderactorhandlerpanelmeasure.js`). If the published tree is behind the working tree, the *next* boot will
fail on that row instead — with the same unreadable `{}`. That failure and this one are indistinguishable in the
current report, which is exactly why the next proposal exists.

### 16.3 Proposals

**P-16 — the report must carry the evidence.**
`error` is serialised through a replacer that expands an `Error` to `{ name, message, stack }`; the loop reports
`{ attempted, loaded, failed }` instead of a single `loaded` number; and the failing entry carries the **resolved URL**
(`s.src`), so a base-path problem is visible in the console line rather than inferred from a stack.

```
[bootloader] boot failed: attempted 74, loaded 73, failed 1
  [{"src":"debugformatter.js","url":"https://…/js/debugformatter.js",
    "error":{"name":"Error","message":"failed to load debugformatter.js","stack":"…"}}]
```

**P-17 — one retry separates transient from absent.** On `s.onerror`, retry the same path once with a cache-busting
query (`?r=1`) before recording the failure. Transient failures then disappear from the report entirely; a genuine 404
fails twice and is reported with both attempts. The cost is one extra request in the failure case, and no request at all
in the normal case.

**P-18 — a manifest row that no program provides is a boot-time claim, so check the claim.** The existence check
(`checkexistence:473-480`) verifies what a program *provided*; nothing verifies that the file it named *exists* beyond
attempting it. Under P-16 the URL is printed, which is the honest minimum; a full pre-flight HEAD sweep of 74 URLs is
not worth 74 requests on every boot and is explicitly rejected.

### 16.4 What this finding does not change

- No proposal from §12-§15 is invalidated: F-18/F-19/F-20 all place the failure outside the executed code.
- The `replyonlytype` work is verified by the contract probe in the previous pass and remains untouched by this.
- The settle contract, the ranked array and the reply fields are still unexercised in a browser — this run never
  reached them.

### 16.5 Acceptance for the next execution pass

| check | acceptance |
|---|---|
| P-16 | a forced fetch failure prints `{name, message, stack}` and the resolved URL, and the counts add up (`attempted = loaded + failed`) |
| P-17 | a 404 prints two attempts; a transient failure prints none |
| P-20 | the reload after publishing reaches `ACTIVATEACTORS` with 74/74 loaded, or names the row that did not |
