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

- The page has never loaded with this feature. Every boot statement is about a manifest.
- `renderactorhandlerlayout.js`, `bootloader.js`, `hypervisoractor.js` were read in parts; "no comments" is asserted
  from the regions seen and must be confirmed during P-11.
- The 560/590 split is arithmetic on function spans; the acceptance is the read total afterwards.
- The `h3` tables are measured against `panelheuristics.js` in Node, not against a rendered panel.
- `R-9`'s closure is specified as a reply field, not implemented.
