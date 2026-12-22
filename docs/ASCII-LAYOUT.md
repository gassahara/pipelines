# ASCII-LAYOUT

## asciilayout block properties

Exactly one of `objects` (array) or `id` (string element id whose live children are censused);
`design` (string, required, newline separated wall grid); `bounds` {left, top, right, bottom};
`cells` {mincellwidth, mincellheight, maxcells, chainlimit, rectify, requireclosed};
`relations` {adjacentgap, tolwidth, tolcenter, minband, topoverlap}.

Outputs: asciifield {placed, wanted, missing, duplicates, unlabelled, containers, emptyboxes,
frame, gridwidth, gridheight, termination}; asciiobjects (records with placed, ID, LEFT, TOP,
WIDTH, HEIGHT, RIGHT, BOTTOM, CONTAINED); asciitokens; asciicontainers; asciirelations
{RULES, ORDER, BANDS, EDGES, CONTAINERS}; asciimeasured boolean.
EDGES key set: ID, ORDER, CONTAINER, DEPTH, WIDTH, BANDROW, BANDCOUNT, BANDEQUALSPACING,
NEXT, PREV, NEXTGAP, PREVGAP, ADJACENTRIGHT, ADJACENTLEFT, ABOVE, BELOW, ROWGAPUP,
ROWGAPDOWN, ALIGNLEFTWITH, ALIGNRIGHTWITH, SAMEWIDTHAS, SIBLINGS, PARENTBOX, PARENTFRACTION,
FRACTION, CENTREDINCONTAINER. BANDS key set: ROW, IDS, COUNT, GAPS, EQUALSPACING, EQUALWIDTHS,
SPAN.

## Design grammar

The design string must contain real newline characters. Labels are `[#id]`, `[id]` or a bare
alnum word; each label must match a censused element id. Walls use ASCIIWALLFAMILIES glyphs
and every label must lie inside a 4-connected wall-enclosed region for CONTAINED placement.
Refusals: `[ASCII] DESIGN_EMPTY: the design is empty`,
`[ASCII] DESIGN_FRAMELESS: the design carries no wall character`,
`[ASCII] BOUNDS_INVALID`, `[ASCII] RULES_INVALID`,
`[ASCII] subject absent: declare one of objects: or id:`,
`[ASCII] subject over-specified: exactly one of objects: or id:`,
`[ASCII] design absent for block "<id>"`.

## Wiring into layout and style

A writer product must exist before asciilayout with id: (its live children are the census).
Derive layoutrectify rules from BANDS/EDGES: obligations {relation: 'right-of'|'below',
target: <id>, gap: <number>}; others from placed object rects; bounds from viewport.
`rules.relations` is NOT read by layoutrectify: only the LAYOUTRULEDEFAULTS keys are copied
(minwidth, minheight, maxwidth, maxheight, bounds, overlap, overlapallow, gap, others,
obligations, axis). Relations are vocabulary only. Styler axis rules carry plain attributes with
the transform {kind: 'attrs', set: {...}} — never `data-*`. See docs/STYLE-WALKER.md and
docs/PIPELINE-AUTHORING.md.

## OUTPUT TYPE NOTE

The asciilayout outputs above follow the framework compiler contract: asciifield object,
asciiobjects array, asciitokens array, asciicontainers array, asciirelations object and
asciimeasured boolean (framework-owned exception: it stays boolean, not number). General type
spec rules and the enforcement matrix are in docs/BLOCK-CONTRACTS.md.
