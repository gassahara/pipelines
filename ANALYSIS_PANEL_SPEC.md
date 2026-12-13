# ANALYSIS — PANEL BLOCKS: the consolidated specification (v3)

Status: analysis. Supersedes §4.5/§4.6 of `ANALYSIS_REFLECTIVE_OBJECTS.md` and the fragments of v2; folds in the
benchmark findings F1-F8 and retest findings R1-R6. One source for the later modes. No code, no execution.

---

## 1 SCOPE

Four producers, one protocol:

| block | kind | message family | object |
|---|---|---|---|
| `panelcontainer` | `panel` | `PANELBUILD`, `PANELEDIT`, `GETLAYOUT` | reflective |
| `panecontainer` | `pane` | `PANEBUILD`, `PANELEDIT`, `GETLAYOUT` | reflective |
| `modalpanel` | `modalpanel` | `PANELBUILD` + open/close, `PANELEDIT`, `GETLAYOUT` | reflective |
| `modalanimation` / `paneanimation` | `modal` / `animation` | `MODALANIMATE` / `PANEANIMATE` | reflective |

The animation family is already built; this specification re-bases it on the same object contract and on
`PANEBUILD`, so the two families stop diverging (P22 of the audit). Nothing about the animation *semantics*
changes: condition, lines, motion, stop behaviour and `startname` stay exactly as documented.

## 2 DECISIONS CLOSED (the four open questions)

**Q1 — verbs and reflection between awaits.** Every verb writes `lastresult` synchronously before it sends and
replaces it on reply: `{ action, at, pending, ok, phase, revision }`. Data only. A pipeline can therefore read
`board.lastresult.pending === true` without awaiting, and `describe()` shows it.

**Q2 — `removeByTag` refusal.** One refusal shape, naming the holding surface:
`[PANEL] remove refused: subtree holds live surface "<id>"`, with `diagnostic.ENTRIES` listing up to three
holding ids and `diagnostic.MATCHED` the total. `force: true` proceeds and records what it destroyed in
`lastresult.destroyed`.

**Q3 — `modalpanel`.** A distinct block type. The messages differ (open/close/backdrop), the object shape does
not; sharing the type would force `modalform`'s field machinery on content that has no fields.

**Q4 — a pinned layout that becomes infeasible.** The panel unpins itself: `layout.pinned = false`,
`layout.reason = 'pinned "<name>" infeasible at <col>px (minimum <minw>)'`, and the settle record carries
`REASON: 'UNPINNED'`. It never keeps an infeasible layout silently and never switches silently.

## 3 PROPERTIES

Every producer block accepts the common set and adds its own:

| property | panel | pane | modalpanel | animation | notes |
|---|---|---|---|---|---|
| `objectname` | required | required | required | — (`startname` plays this part) | declared output; duplicate refused |
| `parent` | optional | — | optional | required | mount point |
| `panel` | — | required | — | optional | owning panel id |
| `span` | — | optional (1) | — | optional (1) | span units, clamped to columns |
| `shape` | optional | optional | optional | — | `row`/`column`/`grid`/`auto` (default `auto`) |
| `height` | optional | optional | optional | — | `auto`, `viewport`, or px |
| `gap` | optional | — | optional | — | defaults to the stylizer spacing |
| `columns` | optional | — | optional | — | pins the column count |
| `pinned` | optional | — | optional | — | initial layout name, else the heuristics decide |
| `modal` | — | — | implied | — | — |
| `closeon`, `backdrop` | — | — | optional | — | as `modalform` |

Refusals, all `[PANEL] `-prefixed: `block "<id>" must declare objectname as a non-empty string`,
`objectname "<name>" already bound in this pipeline`, `block "<id>" requires parent`,
`pane "<id>" requires panel`, `span must be a positive integer`, `columns must be an integer 1-6`,
`pinned "<name>" is not a candidate`.

## 4 THE OBJECT CONTRACT (identical for all four)

**Reflective members** (read; never send): `id`, `kind`, `parts`, `layout`, `options`, `content`, `context`,
`settle`, `phase`, `revision`, `lastresult`, `describe()`.

`parts` for a panel: `{ host, panel, children[] }`; for a pane: `{ pane, status?, graphic? }`; for a
modalpanel: `{ host, backdrop, panel, children[] }`; for an animation: `{ host, panel, pane, status, graphic,
text, backdrop }` — superset where it applies, absent where it does not.

**Verbs** (each exactly one message, then the reply writes the reflective state):

| verb | panel | pane | modalpanel | animation |
|---|---|---|---|---|
| `insert(entry, options)` | yes | yes (single slot) | yes | — |
| `remove(id)` | yes | yes (self) | yes | yes |
| `removeByTag(tag, options)` | yes | yes | yes | yes |
| `relayout(options)` | yes | yes | yes | yes (motion retarget) |
| `setOptions(patch)` / `getOptions(flags)` | yes | yes | yes | — (`startname`) |
| `reflect(flags)` / `settle(options)` / `describe()` | yes | yes | yes | yes |

Where a verb does not apply, the member is **absent**, not a stub — `typeof board.insert === 'function'` is the
honest test, and a pipeline that branches on it cannot mistake an absent capability for a no-op.

**Phases:** `idle → building → settling → live → (stopped) → gone`. A verb on `gone` resolves
`{ phase: 'gone', sent: false }` and sends nothing.

## 5 MESSAGES

```
PANELBUILD  { ID, SHAPE?, HEIGHT?, COLUMNS?, GAP?, PARENT?, PANEMAXWIDTH?, RESERVE? }
PANEBUILD   { ID, PANELID?, SIBLINGID?, EXPECTFOLLOWING?, SPAN?, SHAPE?, HEIGHT?, RESERVE? }
MODALPANEL  { ID, OPEN?, BACKDROP?, CLOSEON?, CONTENT? }        (new, mirrors MODALFORM's open/close)
PANELEDIT   { ACTION: 'INSERT'|'REMOVE'|'REMOVETAG'|'OPTIONS'|'LAYOUT', ID, ENTRY?, TAG?, OPTIONS?,
              FORCE?, GENERATION?, NAME? }
GETLAYOUT   { ID, RESERVE? }
```

`PANELEDIT` reply, one shape for every action:

```
{ OK, ACTION, ID, PHASE, GENERATION, ROUNDS, CONVERGED, REASON, SIGNATURE,
  LAYOUT{ name, columns, gap, height, spans[], pinned, reason, heuristicrevision },
  OPTIONS[ { name, score, contributions[], reason, columns, gap, height, columnwidth } ],
  CONTENT{ kind, shares[], dominance, minw, maxw, count, scroll },
  CONTEXT{ widthclass, heightclass, position, siblings, gap, prevclass },
  CHANGED[ ids ], DESTROYED[ ids ], GUARDHELD }
```

`GETLAYOUT` reply is the measurement record of §7 plus `CENSUS`.

## 6 HEURISTICS `h2` — consolidated

**Content aggregate** (§8) feeds `kind` and `dominance`; **pre-column** scores:

| candidate | narrow | medium | wide | modifiers |
|---|---|---|---|---|
| `stack` | 8 | 6 | 4 | +2 prose, +2 form, +1 mixed, +1 `scroll = 1` |
| `split` | 0 | 6 | 8 | +3 drawing, +2 `count ≤ 4`, +1 mixed |
| `grid-2` | 0 | 5 | 7 | +3 tabular, +3 mixed, +2 `siblings = many`, −2 `scroll > 1` |
| `grid-3` | 0 | 0 | 6 | +4 tabular, +2 mixed, +2 `siblings = many`, −3 `scroll > 1` |
| `sidebar` | 2 | 5 | 6 | +3 `dominance ≥ 0.6`, +1 drawing, −1 mixed, −2 `siblings = many` |

**Column geometry per candidate**, `W` the reserved content width, `G` the gap:

| candidate | columns | column width |
|---|---|---|
| `stack` | 1 | W |
| `split` | 2 | floor((W − G) / 2) |
| `grid-2` | 2 | floor((W − G) / 2) |
| `grid-3` | 3 | floor((W − 2G) / 3) |
| `sidebar` | 2 | narrow = min(floor(0.35·W), max minimum of the non-dominant panes); wide = W − narrow − G |

**Hard filters** (latched per generation): `dominant column width ≥ the dominant pane's minimum`;
`narrow ≥ the widest non-dominant minimum` (sidebar only); every candidate's own column ≥ that candidate's
widest resident minimum; `sidebar` needs `count ≥ 2`; no candidate may reorder nodes.

**Post-column**, after the column exists (this replaced the circular `overflows` class):

| condition | points |
|---|---|
| dominant column ≥ `maxw` (fits) | +1 |
| ≥ 1.5 × `minw` (tight, loose) | −1 |
| 1.15 × `minw` ≤ col < 1.5 × `minw` (tight) | −2 |
| `minw` ≤ col < 1.15 × `minw` (tight, hard) | −3 |
| span sum not divisible by columns | −1, grid candidates only, computed on **span units** |

**Tie-break**, fixed and total: higher score → fewer columns → `stack` → alphabetical.

## 7 CONVERGENCE — the loop, restated with the guard

```
generation := (previous or 0) + 1;  latch := {};  seen := [];  rounds := 0
repeat
  M := GETLAYOUT(reserve)                      one message, awaited
  C := CLASSIFY(M)                             §8, with hysteresis
  K := CLASSIFYCONTENT(M)                      §8, per pane
  V := HARD(M, C, K, latch)                    latched verdicts
  R := RANK(M, C, K, V)                        §6
  rounds += 1
  KEY := (C.widthclass, C.heightclass, C.siblings, survivors(V), R.winner.name)
  stop when  M = PREVM and R.winner.name = PREVW.name        → CONVERGED
  stop when  KEY ∈ seen                                       → CYCLE
  stop when  rounds = 4                                       → EXHAUSTED
  stop when  survivors(V) = ∅                                 → INFEASIBLE
  if R.winner.column < K.minw and latch[R.winner.name]        → GUARDHELD; generation ≠ 2 → restart
                                                              → generation = 2 → EXHAUSTED('generation-budget')
  if R.winner differs from the applied layout → PANELEDIT LAYOUT
  PREVM := M; PREVW := R.winner
```

**Gutter.** `RESERVE: true` on every measurement; the reserved width is subtracted before any geometry, so
applying a layout cannot change `W` and the round-2 scrollbar cost disappears.

**The build converges.** `PANELBUILD`/`PANEBUILD`/`MODALPANEL` do not return until the surface has settled: the
build path runs the fixpoint of §2.6 to a stop condition and returns `LAYOUT`, `OPTIONS`, `CONTENT`, `CONTEXT`,
`SIGNATURE` **and `SETTLE`**. `settle` is therefore never `null` on a live panel, and a pipeline that inspects
`board.settle` immediately after the block has a real record, not a promise of one.

This is a requirement, not an observation of the code. The block compiler still performs no measurement and no
arithmetic — it awaits the object's own `settleNow()` verb — so the messenger rule of §2.5 is untouched. An
implementation that returns a one-shot decision and leaves `settle` null is **non-conforming**, and the remedy is
in the code, never in this document.

**Latch.** Hard-filter verdicts are fixed for a generation; a candidate discarded at round 1 cannot be
re-admitted inside the same convergence, and a kept candidate cannot be discarded by the consequence of its own
application. Only a new generation re-decides. Generations are capped at 2, so the worst case is 4 rounds and
2 applies.

## 8 CLASSIFICATION

Per pane: `form` if buttons ≥ 1; `drawing` if images ≥ 1 and text < 40; `tabular` if text > 200; else `prose`.
Area = intrinsicW × intrinsicH, or minWidth × intrinsicH when intrinsic is 0.

Aggregate: shares by area; `kind` = the kind at share ≥ 0.5, else `mixed`; `dominance` = largest area ÷ total;
`minw` = max pane minimum; `maxw` = max intrinsic width.

Context: width `narrow < 520 ≤ medium < 880 ≤ wide`; height `short < 480 ≤ medium < 800 ≤ tall`; position
`abovefold` when the parent's bottom is inside the viewport; siblings `empty / few (1-3) / many (≥ 4)`.
Hysteresis band = one spacing unit, carrying `prevclass`; the memory expires when a convergence completes.

## 9 INTEGRATION

**Writer → panel.** `insert` accepts a writer's output id, an element, or another producer's object. The node
is **moved**, never cloned; ids and timers survive, so an animation keeps its frame clock across a move.

**Animation → panel.** The animation surface is built through `PANEBUILD` (P22), so it carries a
`data-pane-span`, appears in `CONTAINERDISTRIBUTE`, and is registered for the §10 removal guard.

**Pane slot.** A pane's `insert` fills its single slot: a second insert replaces the resident, which is
`remove`d first, and the reply reports `CHANGED` and `DESTROYED`.

## 10 REMOVAL GUARD

`remove` and `removeByTag` refuse when the target subtree contains a live surface — an animation in `run` or a
panel with a non-empty `parts.children`. The refusal names the holder and the match count; `force: true`
proceeds and lists what it destroyed. `remove(id)` on a subtree that contains only the target itself always
succeeds.

## 11 ACCESSIBILITY

Live regions as documented for the animation lines. Panes keep their own `role`; a panel is `role="group"`
unless it holds a form, in which case `role="form"`. `modalpanel` is `role="dialog"` with `aria-modal="true"`,
focus moved in on open and restored on close, `Escape` and backdrop close per `closeon`. Also: the animation
surface is `aria-hidden="true"`, so meaning never lives in a moving subtree. Also: no candidate reorders nodes,
so reading order and focus order match DOM order by construction — a layout may change width, wrapping, gap and
height only.

## 12 DOCUMENTATION PLAN — every aspect, with examples

**New pages**

| file | sections |
|---|---|
| `docs/PANEL-BLOCKS.md` | 1 the three blocks; 2 properties; 3 the object; 4 verbs; 5 the heuristics and why; 6 convergence and its five stop conditions; 7 classification and hysteresis; 8 removal and the guard; 9 accessibility; 10 refusals; 11 examples; 12 diagnosing a bad layout |
| `docs/REFLECTIVE-OBJECTS.md` | 1 why objects, not handles; 2 the member contract; 3 verbs as one message; 4 `describe()`; 5 `lastresult`; 6 phases; 7 what a snapshot loses; 8 authoring a new producer |

**Updated pages:** `ANIMATION-BLOCKS.md` §3 (object → REFLECTIVE-OBJECTS, `startname` as `objectname`'s
sibling); `DOMQUERY-COMMANDS.md` §12 (`PANELEDIT`, `GETLAYOUT`, `MODALPANEL`); `BLOCK-DISCIPLINE.md` §9
(compiler-is-messenger rule, no DOM in compilers); `PIPELINE-AUTHORING.md` §11 (panel/pane/modalpanel authoring);
`framework-dev-ref.md` (heuristics file, object factory, message family, convergence); `README.md` (two rows).

**Examples — one per aspect, eighteen in all**

| # | example | aspect it demonstrates |
|---|---|---|
| E1 | panel with three panes | construction, ids, `objectname` |
| E2 | pane with `span: 2` in a two-column panel | span units, raggedness |
| E3 | `board.insert(loadergate.animation)` | insert an object; move not clone; animation survives |
| E4 | `board.insert('orderswriter')` | insert a writer's output by id |
| E5 | `board.remove('orders')` | removal by id, `CHANGED` |
| E6 | `board.removeByTag('svg')` then `{force:true}` | the guard, the refusal text, `DESTROYED` |
| E7 | `board.relayout()` and `board.setOptions({name:'split'})` | convergence, pinning, `layout.pinned` |
| E8 | `board.getOptions()` in a `fn`, choosing the second-best | reflection and a conscious override |
| E9 | `writer` printing `board.describe()` | self-description, no selectors |
| E10 | reading `board.settle` after an insert | rounds, generations, `CONVERGED`/`EXHAUSTED` |
| E11 | `modalpanel` with one pane | open/close, focus, backdrop, `closeon` |
| E12 | `modalpanel` whose status line animates, closing on a condition | modalpanel + animation together |
| E13 | `paneanimation` inside a panel | P22: the animation participates in distribution |
| E14 | panel inside a scrolled ancestor | `belowfold`, context outside the viewport |
| E15 | the 879/880 resize | hysteresis, `prevclass` |
| E16 | an ancestor scrollbar appears | `GUARDHELD`, generation 2 |
| E17 | pinning a layout that cannot fit | `UNPINNED`, `layout.reason` |
| E18 | a refusal tour: each `[PANEL]` message in context | error posture |

Each example states the pipeline as written, the object's state after, and the decision trace
(`contributions`) where a layout was chosen.

## 13 ROWS TO CARRY

| # | claim | verdict |
|---|---|---|
| E-1 | Every producer returns an object with §4's members, and absent verbs are absent, not stubs | unverified |
| E-2 | `insert` moves; an animation's `startedat`, `polls`, `revision` survive the move | unverified |
| E-3 | The removal guard refuses with the holder named and `force` lists `DESTROYED` | unverified |
| E-4 | `h2` reproduces §7's dashboard (`grid-2`, 8) and the drawing panel (`split`, 10) by hand | partially verified in `ANALYSIS_PANEL_PROTOCOL_V2.md` §7-§9 |
| E-5 | The sidebar span rule makes `sidebar` competitive (9 at W 1000) without violating the narrow minimum | unverified |
| E-6 | `UNPINNED` is reported exactly when a pinned layout cannot satisfy a hard filter | unverified |
| E-7 | Every documented example E1-E18 has a home in a named section of a named page | unverified |
| E-8 | Compilers contain no `document.` and no measurement; only handlers do | unverified |
