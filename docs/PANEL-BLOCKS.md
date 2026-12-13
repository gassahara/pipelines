# Panel blocks — `panelcontainer`, `panecontainer`, `modalpanel`

Three blocks that own a surface, decide its layout from what is inside and around it, and return an object a
pipeline can talk to. They share one protocol with `modalanimation`/`paneanimation`; the object contract is
`REFLECTIVE-OBJECTS.md`.

## 1 The three blocks, and the two modal lifecycles

| | `panelcontainer` | `panecontainer` | `modalpanel` |
|---|---|---|---|
| builds | a panel element in `parent` | a pane inside a `panel` | a modal host containing a panel |
| holds | panes | content | panes, in a dialog |
| decides | columns, gap, widths | its own span, grow, height | max width, height cap, columns |
| verbs | `insert`, `remove`, `removeByTag`, `relayout`, `setOptions`, `getOptions`, `reflect`, `settleNow`, `describe` | same, minus `insert`-many | same plus `open`, `close` |

Two modal shapes exist and must not be confused:

| | `modalanimation` | `modalpanel` |
|---|---|---|
| status line | required | none — the content is panes |
| closes on | condition false → completion line → host removed after `dwell` | `close()`, `Escape`, backdrop |
| survives close | no, the host leaves the document | yes, hidden and reopenable |
| repeat opens | call the starter again | call `open()` |

## 2 Properties

```js
panelcontainer "board" {
  objectname: 'board'          // required; the env name of the object
  parent:     'approot'        // optional; default body
  shape:      'auto'           // auto | row | column | grid
  columns:    2                // optional pin
  gap:        16               // optional; default from the stylizer spacing
  height:     'auto'           // auto | viewport | px
}

panecontainer "orders" {
  objectname: 'orders'
  panel:      'board'          // required
  span:       2                // optional; clamped to the column count
}

modalpanel "detail" {
  objectname: 'detail'
  parent:     'approot'
  closeon:    ['escape', 'backdrop']
}
```

Refusals: `block "<id>" must declare objectname as a non-empty string`, `objectname "<name>" already bound in this
pipeline`, `pane "<id>" requires panel`, `span must be a positive integer`, `columns must be an integer 1-6`.

## 3 The object

```js
board.id            // 'board'
board.kind          // 'panel'
board.parts         // { host, panel, children: [...] }
board.layout        // { name, columns, gap, spans, pinned, reason, heuristicrevision, score }
board.options       // ranked candidates, each with reason + contributions
board.content       // { kind, shares, dominance, minw, maxw, count, scroll, spansum }
board.context       // { width, height, position, siblings, spacing, spacingfallback }
board.settle        // { rounds, generations, converged, reason, signature, history[8] }
board.phase         // idle | building | settling | live | stopped | gone
board.revision      // increments once per accepted change
board.lastresult    // { action, at, pending, ok, phase, revision }
board.describe()    // all of the above as one plain record
```

Verbs are the same shape everywhere: one call, one message, and the reflective fields are written from the
reply. A verb that does not apply to a kind is **absent**, not a stub — `typeof pane.insert === 'function'` is the
honest test.

## 4 Verbs

```js
board.insert(loadergate.animation)      // an object → its node is MOVED, not cloned
board.insert('orderswriter')            // an id the pipeline already knows
board.insert(element)                   // an element reference
board.remove('orders')                  // one, by id
board.removeByTag('svg')                // many, by tag
board.removeByTag('svg', {force: true}) // override the guard, records DESTROYED
board.relayout()                        // converge now
board.setOptions({name: 'split'})       // pin; layout.pinned becomes true
board.getOptions()                      // cached ranked list
board.getOptions({refresh: true})       // promise; one GETLAYOUT
board.reflect()                         // re-measure, no decision
board.settleNow()                       // drive the fixpoint to a stop condition
```

## 5 The heuristics — and why they are visible

Scores are integers over two classified records, so the same measurement always yields the same layout.

**Context:** width `narrow < 520 ≤ medium < 880 ≤ wide`; height `short < 480 ≤ medium < 800 ≤ tall`;
position `abovefold` when the panel's bottom is inside the viewport; siblings `empty / few (1-3) / many (≥ 4)`.

**Content:** per pane `form` (buttons ≥ 1), `drawing` (images ≥ 1 and text < 40), `tabular` (text > 200), else
`prose`; aggregated by area share, `mixed` when no kind reaches 50 %; plus `dominance` (largest pane ÷ total).

Five candidates: `stack`, `split`, `grid-2`, `grid-3`, `sidebar`. Base points by width class, then modifiers by
content kind and sibling count, then — once the candidate's column exists — a tightness band and, for grids, a
span-unit raggedness penalty. Every option row carries the arithmetic:

```js
{ name: 'grid-2', score: 8, columns: 2, columnwidth: 582,
  reason: 'ranked',
  contributions: [['base/wide', 7], ['mixed', 3], ['many', 2], ['block-scroll', -2], ['tight', -2]] }
```

`sidebar` places the dominant pane in the wide column and is refused unless that pane is first or last among its
siblings — otherwise the layout would need a visual reorder, which the protocol forbids.

## 6 Convergence — why one measurement is never enough

Applying a layout changes what was measured. The loop:

```
MEASURE → CLASSIFY → ENUMERATE → SCORE → APPLY → MEASURE …
```

and it stops at exactly one of five reported conditions:

| stop | meaning |
|---|---|
| `CONVERGED` | same measurement projection and same winner twice |
| `CYCLE` | a state signature repeats; the better member of the cycle is applied |
| `EXHAUSTED:round-budget` | 5 rounds in one generation |
| `EXHAUSTED:deadline` | 600 ms elapsed without quiescence |
| `INFEASIBLE` | every candidate violates a hard filter |

Plus the guard: if a latched winner falls below its own minimum mid-convergence, the round reports `GUARDHELD`
and a second generation re-decides. Hard-filter verdicts are latched within a generation, so a convergence cannot
argue with itself; only a new generation re-opens them.

## 7 Classification stability

Class changes require **two consecutive measurements outside the band**, and a measurement within one spacing
unit of the boundary keeps the previous class. A 1 px resize therefore does not flip the layout, at the cost of
one extra round after a real resize.

## 8 Removal and the guard

`remove` and `removeByTag` refuse when the target subtree holds a live surface:

```
[PANEL] remove refused: subtree holds live surface "loadergate"
```

`force: true` proceeds and lists what it destroyed in `lastresult.destroyed` and the reply's `DESTROYED`.

## 9 Accessibility and keyboard

A panel is `role="group"`, a pane keeps its own role, a `modalpanel` is `role="dialog"` with `aria-modal="true"`,
focus moved in on open and restored on close, `Escape` and the backdrop closing per `closeon`. No candidate
reorders nodes, so tab order and reading order always match DOM order — that is a structural property of the
candidate space, not a check performed afterwards (WCAG 1.3.2, 2.4.3).

## 10 Refusals

```
[PANEL] block "<id>" must declare objectname as a non-empty string
[PANEL] objectname "<name>" already bound in this pipeline
[PANEL] pane "<id>" requires panel
[PANEL] insert requires an id, an element or an object
[PANEL] remove refused: subtree holds live surface "<id>"
[PANEL] update target absent: <id>
[PANEL] layout "<name>" is not a candidate
[PANEL] unknown ACTION: <value>
```

## 11 Examples

**E1 — a panel with three panes.** §2's declaration, three `panecontainer` children. After it settles:
`board.layout.name` is whatever `h2` chose, `board.settle.converged` is true, `board.content.count` is 3.

**E2 — spans.** A pane with `span: 2` in a two-column panel occupies the full row; spans are clamped to the
column count, and raggedness is computed on span units, so five panes with one `span: 2` is six units and not
ragged at two columns.

**E3 — inserting an animation.** `board.insert(loadergate.animation)` moves the animation's node into the panel.
Its frame clock is untouched: `startedat` and `polls` are unchanged and the motion continues across the move.

**E4 — inserting a writer's output.** `board.insert('orderswriter')` — the panel takes the id the writer already
produced. No selector is written anywhere.

**E5 — removing one.** `board.remove('orders')` resolves with `CHANGED` and `DESTROYED` and the panel converges
again.

**E6 — removing by tag.** `board.removeByTag('svg')` refuses if any svg sits inside a live surface, naming the
holder; `{force: true}` proceeds and reports every id it destroyed.

**E7 — pinning.** `board.setOptions({name: 'split'})` sets `layout.pinned`; a later `relayout()` keeps the pin
until it becomes infeasible, at which point `layout.reason` says `pinned "split" infeasible at 402px`.

**E8 — a conscious override.** `var LIST = board.getOptions(); var CHOICE = LIST[1].name;` — the second-best
candidate is a legitimate choice, and `contributions` explains why it was second.

**E9 — self-description.** `writer { html: board.describe() }` prints ids, layout, content, context and settle
without a single DOM lookup by the pipeline.

**E10 — reading the settle record.** After an insert: `board.settle.rounds` 2, `generations` 1, `converged` true,
`history` naming the winner of each round with its score.

**E11 — a modal panel.** `modalpanel "detail" { objectname: 'detail' closeon: ['escape','backdrop'] }` then
`detail.open()`; `detail.close()` hides the host and restores focus.

**E12 — a modal whose status animates.** A `modalpanel` holding a `paneanimation`: the modal is the shell, the
animation is the status line, and the modal panel converges around it.

**E13 — an animation inside a panel.** `paneanimation` inserted into `board` carries `data-pane-span` because the
surface is built by `PANEBUILD`, so it participates in distribution and relayout.

**E14 — a scrolled ancestor.** The panel sits below the fold; `context.position` is `belowfold` and scoring uses
the parent box, not the viewport.

**E15 — the 879/880 resize.** With `context.prevclass` medium, widths 879-895 keep `stack`; only at 896 does
`grid-2` win. One pixel changes nothing.

**E16 — an ancestor scrollbar.** Width drops mid-convergence, the latched winner falls below its minimum,
`settle.history` shows `GUARDHELD`, generation 2 re-decides, and the loop terminates.

**E17 — pinning something that cannot fit.** `setOptions({name:'sidebar'})` on a panel whose dominant pane is
not at an edge: the pin is refused, `layout.pinned` is false, `layout.reason` names the discarded predicate.

**E18 — a refusal tour.** Each message in §10 shown in the pipeline that triggers it, with the reply's
`diagnostic.KIND`.

**E19 — span clamping.** `span: 3` in a two-column panel is clamped to 2 and reported in the reply's `SPAN`.

**E22 — two inserts in one frame.** Both messages are awaited, one convergence is scheduled, and `settle.rounds`
shows a single cycle — coalescing is real, not promised.

## 12 Diagnosing a decision

Read in this order: `layout.name` (what was chosen), `layout.reason`, `options[i].contributions` (why the winner
beat the runner-up), `layout.heuristicrevision` (`h2`), `context` and `content` (what was measured), then
`settle.history` (how it got there). If a layout looks wrong, the question is almost always in `content` — the
aggregate that decided `kind` — not in the scores.

## 13 Cost and coalescing

One convergence costs between two and eight actor round trips; the deadline caps it at 600 ms. The gutter is
reserved only when the content admits overflow, so a panel that would have had 1180 px keeps them and pays one
extra round if a scrollbar appears later. Inserts in the same frame coalesce into one convergence.

## 14 The round protocol, as built

A build settles before the block returns. `settle` is therefore never `null` on a panel a pipeline can see:

```js
panelcontainer "board" { objectname: 'board' }
// immediately after the block:
board.settle.converged   // true, or false with a reason
board.settle.rounds      // messages spent, including the confirming one
board.settle.history     // the last 8 rounds — advisory, may be truncated
```

Two messages make a round, and the split is what keeps the comparison honest:

| message | writes? | carries |
|---|---|---|
| `PANELMEASURE { ID, RESERVE }` | no | measurement, `OPTIONS`, `LAYOUT`, `APPLIED: false` |
| `PANELEDIT { ACTION:'LAYOUT', NAME }` | yes | the same decision **re-measured after the write**, `APPLIED: true` |

Every measurement compared in the stop test is therefore taken after the layout it is testing. The first look is
never compared with anything — it only chooses the first layout.

**Stops, in the order they are reported.** `ERROR` › `INFEASIBLE` › `UNPINNED` › `GUARDHELD` › `CYCLE` ›
`EXHAUSTED:deadline` › `EXHAUSTED:round-budget` › `CONVERGED`. The first that holds wins, so two implementations
report the same reason for the same state.

**Bounds.** ≤ 5 messages per generation, 2 generations, ≤ 12 per build, and a deadline of
`min(600, mailboxwaittimeout − 250)` ms. A build that does not settle is not a failed build: `EXHAUSTED` carries the
last applied layout.

**`INFEASIBLE` still draws.** When nothing fits, `stack` is applied before settling, so the panel is narrow and
honest rather than blank, and the reason says why.

**Ordering.** A pane settles against a panel that has already settled: blocks compile in order, and the pane
declares `panel:`, so the dependency is in the pipeline text. If the panel's settle was a non-convergence, the pane
records it as `context.panelreason` and builds anyway.

**Staleness.** A pane's `settle.signature` records the width it settled against. If the panel later re-applies a
layout, that signature no longer matches the current projection; `reflect()` refreshes the pane's `layout` and
`content` without opening a new convergence. Read the panel's settle, not the pane's, after a panel change.

**Cost.** Write-then-read forces one layout pass per round, so a build can force up to twelve. Coalescing keeps
inserts in one frame to a single convergence, but nothing removes that per-round cost.

## 15 Examples for the round protocol

**E23 — settle is never null.** Read `board.settle.converged` immediately after the block, before any verb. It is
`true` or `false`, never `undefined`.

**E24 — the message pair.** In an actor trace a build shows `PANELBUILD`, then `PANELMEASURE`, then
`PANELEDIT LAYOUT`, then `PANELMEASURE` again: choose, apply, confirm.

**E25 — a panel that did not stabilise.** `board.settle.reason === 'EXHAUSTED:round-budget'`, `converged === false`,
and `board.layout` still names the last applied candidate. Nothing is half-drawn.

**E26 — a pin dropped by an insert.** `board.setOptions({name: 'split'})`, then an insert that makes `split`
infeasible: `settle.reason === 'UNPINNED'`, `layout.pinned === false`, and `layout.reason` quotes the failed
predicate.

**E27 — the modal dim layer.** `modalpanel "detail" { objectname: 'detail' backdrop: {dim: 0.6} }` returns
`parts.backdrop === 'detail-backdrop'`; with `backdrop: false` it returns `null` and nothing is built. The layer is a
sibling of the host, `aria-hidden`, never inside the dialog.

**E28 — a stale pane refreshed.** After the panel re-applies a layout, `note.settle.signature` no longer matches;
`note.reflect()` updates `layout` and `content` in one message and `note.settle` is left alone, because the pane did
not converge again.

**E29 — nothing fits.** A 300 px panel holding a 480 px-minimum pane: every candidate fails, `stack` is applied,
`settle.reason === 'INFEASIBLE'`, and `board.layout.name === 'stack'`.

**E30 — a pane after its panel.** `panecontainer "note" { objectname: 'note' panel: 'board' }` compiled after
`board`: `note.context.panelreason` carries the panel's reason, which is how a reader confirms the ordering held.

## 15b Two cases that moved with `h3`

Position now contributes, so two worked numbers changed. Both columns are kept, because a reader comparing a live page
with this document needs to know which revision produced which number.

| case | `h2` | `h3`, above the fold | `h3`, below the fold |
|---|---|---|---|
| dashboard, wide, mixed, five children | `grid-2` 12 | `grid-2` **13** | `split` **11** (tie with `grid-2`, `PANELORDER` decides) |
| dashboard, medium, mixed, five children | `grid-2` 10 | `grid-2` **11** | `stack` **9** (three-way tie, fewest columns wins) |
| drawing panel, medium (`MINW 340`, `MAXW 500`) | `stack` 7 (tie with `split`, fewest columns) | `split` **7** | `stack` **8** |
| 300 px narrow | `stack`, `INFEASIBLE` | unchanged | unchanged |

The `h2` column is what the earlier examples were written against. Nothing was silently renumbered: the two rows that
differ say so, and the reason is the position term, not a change of taste.

## 16 What the panel knows about its surroundings

A panel is placed, not floating. Position enters the score, and it enters it in five classes, because the interesting
case is the panel that is half in view:

| class | condition | what it means |
|---|---|---|
| `abovefold` | visible, and at least half the panel is still ahead of the reader | density helps |
| `straddling` | visible, top half already scrolled past | geometry decides, position contributes nothing |
| `belowfold` | not visible, still below the viewport | the reader arrives by scrolling; one reading path helps |
| `passed` | scrolled past entirely | no contribution |
| `unknown` | no viewport measured | no contribution |

The contributions are bounded to one point and applied **after** the hard filter, so position reorders near-ties and
can never make an infeasible layout feasible:

| candidate | abovefold | belowfold |
|---|---|---|
| `stack` | −1 | +1 |
| `split` | 0 | +1 |
| `grid-2`, `grid-3` | +1 | −1 |
| `sidebar` | −1 | 0 |

Position is banded like width: a change of class is held until it clears one spacing unit of the threshold, so
scrolling 40 px does not flip a layout.

**E38** — dashboard at wide width (`W = 1000`), mixed content, five children, above the fold: `grid-2` `13`,
`split` `10`, winner `grid-2`.
**E39** — the same panel below the fold: `grid-2` `11`, `split` `11`, tie, both two columns, and `PANELORDER` gives
`split`. At `W = 800` instead, the same content ties three ways at `9` and `stack` wins on fewest columns — the reason
`COLS` precedes `ORDER` in the tie-break, and the reason these examples quote their width.
**E40** — straddling: both contributions 0, and the ranking is identical to the `h2` one.

## 17 Content that is not a pane

The panel holds anything. A child without `data-pane-minwidth` is measured rather than assumed:

| field | source |
|---|---|
| intrinsic width/height | the child's own `scrollWidth`/`scrollHeight` |
| minimum width | `data-pane-minwidth` if declared; else the intrinsic width clamped to `[200, 480]`, or 260 for a child holding controls |
| text, images, buttons | counted inside the child's subtree |

A child that measures `0 × 0` is **hidden** — not rendered, or collapsed by an ancestor. It is counted in `hidden` and
never in `total`, so an image panel whose images have not loaded cannot claim a content model.

**E41** — a panel holding an image (`540 × 320`) and a table (`620` wide): `kind` is `mixed`, `dominance` is real, and
`grid-2` is chosen — where `h2` saw an empty panel.
**E42** — the same image carrying `data-pane-minwidth="480"`: the declared value wins over the measurement, and the
minimum is 480 rather than the clamped intrinsic.
**E46** — three unloaded previews and nothing else: `count 0`, `hidden 3`, `measured false`, and
`settle.available` is **null** — not `5`, which would be a lie, and not `0`, which would read as "nothing fits".

## 18 How many layouts are available

`settle.available` is the count of candidates that pass the filter, and it is not always five. For a minimum width
`m > 0` and gap `g`:

```
available ≥ 3  ⟺  W ≥ 2·m + g
```

because `stack`, `split` and `grid-2` clear `m` exactly at that width; `grid-3` needs `3·m + 2g`, and `sidebar` needs
its narrow side to clear the minimum of everything that is not dominant.

**E43** — measured at `m = 320`, `g = 16`: `W = 656` gives `available: 3`; `W = 640` gives `1` (only `stack`
survives, because `grid-3` and `sidebar` want more room than the two-column case does); `W = 300` gives `0` with
`reason: 'INFEASIBLE'` and `stack` applied.
**E44** — `layout.available` and `settle.available` agree after a build, and `reflect()` refreshes the first without
touching the second.

## 19 Reading a panel, in order

1. `settle.reason` — complete, authoritative.
2. `settle.available` — how many layouts you were choosing between.
3. `layout.heuristicrevision` — `h3`; the numbers in this page are `h3` numbers, and §15 carries the `h2` column for
   the two cases that moved.
4. `settle.history` — advisory, capped at 8, may be truncated.
5. `reflect()` — a fresh `MEASURE` when you think the page moved under you. It sends `PANELMEASURE`, never
   `GETLAYOUT`: that command means element metrics and belongs to blocks that are not panels.

**E45** — the cost: five children, three unmeasured, one walk each per measurement, twelve measurements per build
worst case. The walk is read-only, so it cannot move `W` and cannot feed the loop it measures.
**E47** — the band: `PT` at `VH − 1` then `VH + 1` keeps `abovefold` while the change stays inside one spacing unit,
so the layout does not flip on a 2 px scroll.

## 20 Choosing a layout

The panel returns the candidate layouts as a ranked array, and a verb to switch to any of them. `options[0]` is the
layout the build applied; `layout.name` is what is on the screen.

```js
board.options[0]
// { name: 'grid-2', title: 'Grid 2', description: 'two equal columns, dense; …',
//   rank: 1, available: true, reason: null, score: 13, columns: 2, columnwidth: 492,
//   narrow: null, contrib: [['base/wide', 8], ['mixed', 3], ['many', 2], ['fits', 1],
//   ['ragged', -1], ['position/abovefold', 1]] }
```

| candidate | title | described as |
|---|---|---|
| `stack` | Stack | one column; a single reading path, best below the fold and in narrow panels |
| `split` | Split | two equal columns; best for drawings and short lists at medium and wide widths |
| `grid-2` | Grid 2 | two equal columns, dense; best for tabular or mixed content above the fold |
| `grid-3` | Grid 3 | three columns; only for tabular content in a wide panel |
| `sidebar` | Sidebar | a dominant pane beside a narrow side column; needs the dominant child at an edge |

**Order.** Available entries first, by score descending, then fewest columns, then the order above. Unavailable entries
follow with `rank: null` and their `reason` — they stay in the array so a chooser can show them disabled rather than
hiding them.

**Names.** Canonical form is lowercase with the arity as its own segment (`grid-2`, never `grid2`). Input aliases are
accepted and normalised — `grid2`, `GRID-2`, `Grid 2`, `two-column`, `single` — but the array only ever carries
canonical names. An unknown name is refused with the five canonical ones.

**Switching.** `board.setLayout(name, { force })` sends one `LAYOUT` message and pins the choice; `relayout()` re-converges
and leaves the pin alone. A refused switch changes nothing and says why:

```
PINNED false  REASON 'UNPINNED:grid-3 column-below-minimum'
PINNED false  REASON 'UNPINNED:unknown "columns"; expected stack, split, grid-2, grid-3, sidebar'
```

`force: true` applies anyway and records `layout.reason = 'forced:<filter reason>'`.

**The pin ladder.** A build sets `source: 'default'`. A switch sets `source: 'user'` and `pinned: true`. A later
insert that leaves the pinned layout available keeps it, even when it is no longer the highest score. If it becomes
unavailable, the round reports `settle.reason === 'UNPINNED'`, applies the ranked winner, and clears the pin.

### 20.1 The request

A `LAYOUT` request carries exactly `ID`, `KIND`, `ACTION`, `NAME` and `FORCE`. `KIND` and `ACTION` are filled by the
object's own sender; a caller writes `NAME` and, rarely, `FORCE`. Any other key is refused before the handler runs:

```
[MAILACTOR] Message validation failed for RENDERACTOR: undeclared fields: FALLBACK
[MAILACTOR] Message validation failed for RENDERACTOR: reply-only fields: FALLBACK
```

The first is an unknown name; the second is a name the reply uses. They are worded differently on purpose — one is a
mistake, the other is a field that belongs to the other direction.

### 20.2 Fallback

When no candidate passes the hard filter the panel does not stay as it was: it applies `stack` and records why.

```
console.layout
// { name: 'stack', columns: 1, source: 'default', pinned: false,
//   reason: 'forced:panel-too-narrow', available: 0, score: null }
console.settle.reason   // 'INFEASIBLE'
```

`FORCE` is how the driver asks for this: `stack` is not `FEASIBLE` in an all-infeasible decision, so without `FORCE` the
handler would decline to apply the very layout the decision chose. `FORCE` is also the manual door — `setLayout(name,
{ force: true })` applies a candidate the filter refused and records `forced:` in front of the filter's reason.

### 20.3 The reply

| field | meaning |
|---|---|
| `OK` | the message was understood |
| `APPLIED` | something was written to the document this pass |
| `APPLIEDFEASIBLE` | the applied entry passed the hard filter — `false` when `FORCE` or the fallback applied it |
| `PINNED` | the applied layout is now the user's choice |
| `FALLBACK` | no candidate was available at all, so `stack` was applied |
| `REASON` | why a request was refused, or `null` |
| `LAYOUT` | the layout actually on the screen, with `name`, `source`, `pinned`, `reason`, `available`, `score` |

The last four are **reply-only**: they may be read from a reply and are refused in a request.

### 20.4 `GUARDHELD`

A verdict that was feasible when it was first measured is latched. If that same candidate is applied and then measured
infeasible, the pass stops rather than converge on a layout the panel cannot hold:

```
board.settle.reason        // 'GUARDHELD'
board.settle.generations   // 2   — one restart, the second pass settles
board.describe().latch     // { 'grid-2': { FEASIBLE: false, REASON: 'column-below-minimum' }, … }
```

A generation is restarted at most once, so a panel that keeps losing room still terminates — with `GUARDHELD`, not with
a silently accepted bad layout.

### 20.5 Settle reasons

| reason | when |
|---|---|
| `CONVERGED` | the measured signature and the winner repeated |
| `CYCLE` | a signature already seen this generation |
| `EXHAUSTED:round-budget` | five rounds without a stop condition |
| `EXHAUSTED:deadline` | the 600 ms envelope ran out |
| `INFEASIBLE` | nothing passed the hard filter; `stack` applied with `FORCE` |
| `UNPINNED` | the pinned layout stopped being available; the winner was applied instead |
| `GUARDHELD` | a latched-feasible candidate measured infeasible after being applied |
| `GONE` | the panel was removed while settling |
| `ERROR` | the renderer reported a failure |

**E48** — `list "choices" { items: 'board.options' }` renders five rows: `Grid 2` first, `Sidebar` disabled with
`dominant-not-edge`.
**E49** — `board.setLayout('sidebar')`: `layout.name` is `sidebar`, `layout.source` is `user`, and `options[0]` is
still `grid-2` — the list recommends, the record reports.
**E50** — `board.setLayout('grid-3')` at 700 px: refused, nothing applied, `options` unchanged, reason
`UNPINNED:grid-3 column-below-minimum`.
**E51** — an insert makes the pinned `sidebar` unavailable: `settle.reason === 'UNPINNED'`, winner applied,
`layout.pinned === false`.
**E52** — `board.setLayout('grid2')` resolves to `grid-2`; `board.setLayout('columns')` is refused with the canonical
list.
**E53** — `board.describe().latch` after a guard restart: five verdicts, the one that forced the restart visible with
its reason.

**E54** — the fallback, end to end: `console` at 300 px → `layout.name === 'stack'`, `columns === 1`,
`layout.reason === 'forced:panel-too-narrow'`, `settle.reason === 'INFEASIBLE'`, `PINNED === false`, and the block still
returns — the page is not left with an unresolved promise.
**E55** — the reply, field by field:

```js
{ OK: true, ACTION: 'LAYOUT', APPLIED: true, APPLIEDFEASIBLE: false,
  PINNED: false, FALLBACK: true, REASON: null,
  LAYOUT: { name: 'stack', columns: 1, gap: 16, height: 'auto', spans: 5,
            pinned: false, source: 'default', reason: 'forced:panel-too-narrow',
            heuristicrevision: 'h3', available: 0, score: null, columnwidth: 300 } }
```

**E56** — a switch the filter refuses: `board.setLayout('grid-3')` at 700 px → `APPLIED: false`, `PINNED: false`,
`REASON: 'UNPINNED:grid-3 column-below-minimum'`, `layout` unchanged at `grid-2`, `options` still five entries.
**E57** — the same switch, forced: `board.setLayout('grid-3', { force: true })` → `APPLIED: true`,
`APPLIEDFEASIBLE: false`, `LAYOUT.reason: 'forced:column-below-minimum'` — the panel now holds a layout its own filter
would not have chosen, and says so in the record.
**E58** — an unknown name: `board.setLayout('columns')` → `APPLIED: false`, `PINNED: false`,
`REASON: 'UNPINNED:unknown "columns"; expected stack, split, grid-2, grid-3, sidebar'`. Exactly one message is sent; the
object does not retry.
**E59** — an alias: `board.setLayout('two-column')` → `LAYOUT.name === 'split'`, and `board.options` still carries only
canonical names.
**E60** — `GUARDHELD`: a pinned `grid-2` whose child grows past the column minimum → `settle.reason === 'GUARDHELD'`,
`settle.generations === 2`, `settle.converged === false` on the first pass, and the second pass settles with one of the
ordinary reasons.
**E61** — the rejection that opened this line of work: sending `FALLBACK` to `PANELEDIT` throws
`[MAILACTOR] Message validation failed for RENDERACTOR: reply-only fields: FALLBACK`. A name that is not declared at all
reads `undeclared fields: BOGUS` instead, so the two failures are distinguishable without reading the stack.
**E62** — `describe()` end to end:

```js
board.describe()
// { id: 'panel-7', kind: 'panel', objectrevision: 'r1', revision: 4, phase: 'live',
//   layout: { name: 'grid-2', source: 'default', pinned: false, reason: 'ranked',
//             available: 4, score: 13 },
//   options: [ /* 5 ranked entries */ ],
//   settle: { rounds: 2, generations: 1, converged: true, reason: 'CONVERGED',
//             available: 4, history: [ /* ≤ 8 */ ] },
//   latch: { stack: { FEASIBLE: true, REASON: null }, /* … */ } }
```

Examples after this pass: **62**.

### 20.6 Reading order

Start with §20 for the array and the verbs, §20.1-§20.3 for the wire, §20.4-§20.5 for what can stop a pass, and
E48-E62 for one example per sentence above.
