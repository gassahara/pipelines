# ASCII-LAYOUT

> **Unified language:** `asciilayout` uses the structural layout subset of the one wiring/design
> language specified in [docs/WIRING-LANGUAGE.md](WIRING-LANGUAGE.md). It owns **Organization**
> (where elements are drawn relative to each other, overlap, overflow), while `layout` / `boardlayout` /
> `resize` / `hide` / `show` own **Layout** (distribution in space: padding, margins, minimum space,
> maxwidth). Use `organizationaudit` to verify live DOM rendering against `asciilayout` cells and relations.

## asciilayout block properties

Exactly one of `objects` (array) or `id` (string element id whose live children are censused);
`design` (string, required, newline separated wall grid); `bounds` {left, top, right, bottom};
`cells` {mincellwidth, mincellheight, maxcells, chainlimit, rectify, requireclosed};
`relations` {adjacentgap, tolwidth, tolcenter, minband, topoverlap}; `draw` (boolean literal — when
true the parsed drawing is turned into drawing orders and the render actor draws them, so a layout
never leaves the consumer to translate rects into style).

## The drawing as a language

- **Walls are object definitions.** A bracketed mark (`[id]`) names the closed box it sits in; the
  box's walls are the object's extent, and nesting depth is read from the walls that enclose it.
- **The outermost frame is 100% of the object passed.** Cell counts are relative sizing: a box of
  3 cells in a frame of 18 reads as ~25% wide. When `bounds` is absent the frame is the subject's own
  measured box, never a default viewport.
- **The passed object is not resized.** A design organises the object's contents; the outer frame is
  not drawn unless it states a dimension of its own.
- **Dimensions are written as tokens in a wall:**
  - `<400px>` / `<50%>` — horizontal, the width of the object whose wall it is in;
  - `{400px}` / `{50%}` — vertical, the height of that object.
  Pixels are absolute. A percentage is of the containing box, and of the **viewport** when it is on
  the outermost frame.
- **A dimension belongs to the narrowest wall it is written in, and to the object that hangs below
  it** (a width) or to its right (a height). A divider between two bands measures the band
  underneath, never the one it closes; the outer frame claims a dimension only when no box hangs
  below it. This is why a region's wall line is written on its own line rather than shared.
- **Spatial awareness yields relations**, not cells: `next`/`prev` (left-of/right-of), `above`/`below`,
  the counted gap between the walls, alignment peers, equal widths, and each object's fraction of the
  frame. Siblings are objects inside the same enclosing wall; the frame interior counts as the frame.
- **Drawn geometry is declared geometry.** A geometry that arrived from a drawing is author intent: the
  board arrangement leaves those objects' slots alone and works around them, and the fit passes refuse
  to trade a drawn extent for utilisation (`drawn-geometry`). An arrangement pass may not relabel its
  own decision as a drawing.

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
Literal `design` strings (not chain references) are validated at compile time in
`compileasciilayoutblock` (`js/parser.js`). Refusals: `[ASCII] DESIGN_EMPTY: the design is empty`,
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
