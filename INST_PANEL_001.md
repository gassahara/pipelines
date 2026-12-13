# [MODE: INSTRUCTIONS] | RUN: 1 | AGENTIC: NO
> STATUS: PREV: PLAN (row 1) | CURRENT: FILE 1 INSTRUCTIONS → FILE 1 EXECUTION | NEXT: FILE 2 INSTRUCTIONS
> Cycle: BLUEPRINT-EXECUTION-CYCLE · `CYCLE_panel_handles.md` §6 row 1
> Context: `ANALYSIS_PANEL_SPEC.md` §6/§8, `ANALYSIS_PANEL_SPEC_R2.md` A4/A8/A9, `FORMAL_PANEL_PROTOCOL_R2.md` §4′/§5
> Scope: `js/factory/panelheuristics.js`
> Verifier: PASS (6 operations; provides 20 names; consumes 0)

```
FILE     js/factory/panelheuristics.js      P-ROWS  h2 tables, A4, A8, A9, geometry, hard filter, ranking
SUBTASK  S1                                  BUDGET  ≤ 700 lines (new file)
INVARIANTS  pure (no DOM, no clock, no randomness, no message) · integer arithmetic only ·
            deterministic total order · contributes[] sums to score
CONSUMES    nothing
PROVIDES    PANELREVISION, PANELORDER, PANELCOLUMNS, PANELBASES, PANELSPACINGDEFAULT,
            PANELBOUNDARYWIDTH, PANELBOUNDARYHEIGHT, PANELSTEPCLASS, PANELCLASSIFY,
            PANELAREA, PANELKINDOF, PANELDOMINANTID, PANELEDGE, PANELCONTENT,
            PANELGEOM, PANELHARD, PANELPRE, PANELPOST, PANELRAGGED, PANELRANK,
            PANELPROJECTION, PANELSIGNATURE, PANELDECIDE
```

**Operations.** O1 the `h2` constants: revision string, candidate order, column counts, base tables, spacing
default 16. O2 classification: `PANELBOUNDARYWIDTH`/`PANELBOUNDARYHEIGHT` (raw class), `PANELSTEPCLASS` (A4
confirmation with a counter), `PANELCLASSIFY` (width, height, position, siblings). O3 content: `PANELAREA`,
`PANELKINDOF`, `PANELDOMINANTID`, `PANELEDGE`, `PANELCONTENT` (shares, dominance, minw, maxw, spansum, integer
kind test `2·area ≥ total`). O4 geometry and the hard filter: `PANELGEOM` (per-candidate columns and column width,
including the sidebar's narrow column), `PANELHARD` (latch first, then column minimum, then the sidebar's three
extra predicates). O5 scoring: `PANELPRE`, `PANELPOST` (fits/loose/tight/hard bands by integer comparison,
span-unit raggedness), `PANELRAGGED`. O6 the decision: `PANELRANK` (feasible set, lexicographic key, contributions
retained), `PANELPROJECTION`, `PANELSIGNATURE`, `PANELDECIDE` (one call: classes + content + options + winner +
signature, no state).

**Refusals.** None raised here: this file returns verdicts as data (`{ FEASIBLE: false, REASON: 'column-below-minimum' }`).
The handler turns them into strings.
