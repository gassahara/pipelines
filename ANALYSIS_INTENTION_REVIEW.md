# ANALYSIS — REVIEW OF THE INTENTION

Status: analysis. Reviews what the panel feature was *for*, against what exists. No source edited, nothing run.

The intention is not a requirement list I invented; it is nine sentences the user wrote, quoted here so the review
has a fixed object. Everything below measures the tree against them, and where the tree is thinner than the sentence,
the sentence wins.

---

## 1 THE INTENTION, IN THE USER'S WORDS

| # | verbatim | what it commits to |
|---|---|---|
| **I1** | "we have writer blocks (they talk to renderactor) and we have other BLOCKS that SHOULD also talk to renderactor (like pane, modal panel, animation etc)" | every producer addresses the actor, not the DOM |
| **I2** | "ensure ALL produced objects ARE addressable and easily integrated into current work … a pipeline that uses writer CAN incorporate the new blocks" | a writer pipeline can adopt a panel without rewriting |
| **I3** | "a panel is a container that has inside ALL kind of elements not only panes BUT is optimized for panes" | the content model must not assume panes |
| **I4** | "decide grids, columns, rows, etc BASED on content and context" | two inputs: inside the panel and outside it |
| **I5** | "MUST consider context outside the PANEL viewport, position, content inside the panel" | position is named explicitly, twice |
| **I6** | "by heuristics decide at least three available layouts that can be exported" | ≥ 3 *available*, i.e. usable, not merely listed |
| **I7** | "export … the OBJECT DRAWN, the id, a function to insert objects inside, and function to remove objects BY ID (one), TAGNAME (several), relayout, set layout option, get layout options" | the handle is the product |
| **I8** | "the goal is reflection not editing (because DOM objects are never edited in the pipeline)" | the returned object is data and verbs, never a DOM node |
| **I9** | "there must be a recursive application until all conditions are MET (executed by the renderactor … asynchronous process so we must wait)" | the build does not return before it settles |

## 2 CLAUSE BY CLAUSE

| clause | verdict | evidence |
|---|---|---|
| I1 | **MET** | compilers send only; `blockcompilerscontainers.js` has no `document.` (probed empty) |
| I2 | **FAILS TODAY** | the containers handler throws at load (`:510`), so no pipeline can incorporate a panel at all |
| I3 | **NOT MET** | content scoring reads `MINWIDTH/INTRINSICW/TEXT/BUTTONS/IMAGES` per child; a child without them contributes `AREA = 0` — it is counted (`COUNT`) and sized at nothing, so an image, a `<table>`, a nested writer block is invisible to the heuristic |
| I4 | **PARTLY MET** | content: kind by area share, dominance, raggedness, spans. context: width class and sibling count only |
| I5 | **NOT MET** | `POSITION` is computed — `PANELCLASSIFY` returns `abovefold | belowfold` from panel-bottom vs viewport-height (`:89`) — and **no rule reads it**; `HEIGHT` is likewise computed and unused; ancestors, page width, panel offset and sibling widths are absent entirely |
| I6 | **MET IN SHAPE, FAILS IN SUBSTANCE** | all five candidates are exported with `FEASIBLE`/`REASON`, so three are always *listed*; in a narrow panel the hard filter can leave one *available*, and the requirement says "available" |
| I7 | **MET** | `id`, `insert`, `remove(id)`, `removeByTag(tag)`, `relayout`, `setOptions`, `getOptions`, plus `reflect`/`settle`/`describe` |
| I8 | **MET** | the object is a plain record plus verbs; the DOM node is never returned |
| I9 | **MET** | `CONTAINERBIND` awaits `settleNow()`; the round loop is `MEASURE → LAYOUT → confirm`, cap 12 messages, deadline clamped |

Four met, one fails today, three thin, one met only in shape. The pattern is not carelessness — it is that I built
what could be proved and skipped what could not be measured in ANALYSIS.

## 3 THE THREE SUBSTANTIVE GAPS

**G-A — position is measured and discarded.** `PANELCLASSIFY:89` produces `POSITION: 'abovefold' | 'belowfold'`;
`PANELPRE` (`:238-277`) reads only `WIDTH` and `SIBLINGS`; `PANELPOST` reads only geometry and content. So a panel
above the fold and a panel below it score identically, while the intention names position as a required input. This is
the sharpest gap in the review, because the signal already exists in the record — it is one `if` per candidate away
from mattering, and its absence is invisible to every test I wrote.

**G-B — a child that is not a pane is invisible.** The whole content model is keyed on optional per-child numbers.
Absent `INTRINSICW`/`MINWIDTH`, `PANELAREA` returns 0, `PANELKINDOF` says `prose` (no text, no images, no buttons), so
a container holding one image and one table is classified as `prose` with `TOTAL = 0`, `KIND = 'mixed'`, and
`DOMINANCE = 0`. The panel then chooses as though it were empty. I3 says "ALL kind of elements"; the code says
"panes with metadata, and objects that happen to look empty".

**G-C — "at least three available" is satisfied by listing, not by availability.** Five candidates are exported. In
the 300 px case (`docs/PANEL-BLOCKS.md` E29) exactly one survives the filter, and the reply's `OPTIONS` carries four
infeasible rows. A reader checking I6 against `options.length` gets five; checking `options.filter(feasible)` gets
one. Whichever number the requirement meant, the honest report is that availability is not guaranteed and the
fallback (`stack`) is what makes the surface legal — which is a different guarantee from the one asked for.

## 4 WHERE THE INTENTION WAS DRIFTED, AND BY WHOM

Four events, all mine:

1. **The R4 amendment.** I wrote that "build decides once; convergence is verb-driven" because the code I had written
   behaved that way. I9 says the opposite in plain words. The amendment was retracted; the drift was the moment I
   treated my code as evidence about the requirement.
2. **The `GETLAYOUT` hijack.** I named a new command after an existing one, which is I2 violated at the namespace
   level: "easily integrated into current work" cannot mean "silently repurposes a command that current work calls".
3. **The O8 proof.** "One apply path" was discharged against the writers I remembered, not the ones that exist. A
   proof whose enumeration is guessed is a proof about my memory.
4. **The verb-driven relaxation in `reflectiveobject.js`.** Follows from (1); it is the code form of the same error.

Common shape: each drift made the system *easier to describe* and *further from the sentence*. None was caught by
reading the requirement; all were caught by the user or by a census.

## 5 WHAT IS OVER-BUILT

- Four document families (ANALYSIS/FORMAL/PROOF/REASONED) for one feature, revised seven times, against a page that
  does not boot. The documents are internally consistent and externally unverified.
- Thirty-seven examples. E1-E30 describe behaviour no browser has produced; E31-E37 describe a cleanup not yet
  applied. Examples are cheap to write and they read as evidence, which is the danger: **a documentation set is a
  claim about the future until the page loads.**
- The scoring constants (`h2`) are asserted, not derived — I say so, but they occupy the same pages as the proved
  parts and inherit their authority.

## 6 WHAT THE INTENTION ACTUALLY ASKS FOR, IN ORDER

1. **Boot.** No clause is met in practice while the containers handler throws. I2 is the gate.
2. **Position, honestly.** Either `POSITION` moves into the scores (one contribution per candidate: above the fold
   favours denser layouts, below the fold favours scannable ones) or the field is deleted and the documentation stops
   claiming context. Leaving it computed and unread is the worst of the three.
3. **A content model that admits non-panes.** A child with no metadata should contribute a measured intrinsic width
   (the actor can measure it — that is what the actor is for), not zero. Without that, I3 is decoration.
4. **Availability as a number.** `settle` should carry `available: n`, and the documentation should state the
   minimum across the benchmark cases rather than the length of the list.
5. **Then** the cleanup (C1-C13) and the examples, in that order, because examples written before the page boots are
   prose about an intention, not about a system.

## 7 VERDICT

The intention is coherent and, read plainly, better than the implementation: it asks for a container that decides
from both sides of its own boundary, exports at least three usable layouts, and hands back a handle rather than a
node. The implementation is faithful in structure — shape, verbs, messages, reflection — and thin exactly where the
intention was hardest to formalize: the outside context (G-A), the mixed content (G-B), and the word "available"
(G-C).

I would not add another proposal until the page boots. The next act is C1, and the review above is the test list that
follows it: does a panel above the fold and one below it score differently (it does not, today), can a panel holding
a table and an image choose a layout at all (it cannot, today), and how many layouts are available in the narrow case
(one, today).
