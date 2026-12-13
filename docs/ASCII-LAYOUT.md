# ASCII LAYOUT — a hand-drawn design becomes placement and relations

The `asciilayout` block reads a character drawing in which objects appear as id labels, finds the box each label
sits in, places the caller's objects on the drawing's geometry, and reports the relations the drawing actually
encodes. It reads the document through `RENDERACTOR` — one `ELEMENTCENSUS` message — and writes nothing.

Source: `js/factory/asciidesign.js` (the drawing), `js/factory/asciirelate.js` (the relations),
`js/factory/blockcompilersascii.js` (the block).

---

## 1. The design grammar

A design is character text. Rows split on `\n`; one trailing `\r` per row is stripped; short rows are padded to
the widest row, so a hand-drawn sheet whose right margin is ragged still yields a rectangle.

```
LABEL      ::= '[' '#'? WORD ']'  |  WORD          -- WORD must contain an alphanumeric
WORDCH     ::= letter | digit | '_' | '-' | '.'
WALLGLYPH  ::= horizontal | vertical | corner | junction | fill
```

Five wall families, because a hand drawing mixes them:

| role | glyphs |
|---|---|
| horizontal | `-` `=` `_` `~` and the box-drawing horizontals |
| vertical | `\|` `!` `:` and the box-drawing verticals |
| corner | `+` `/` `\` `.` `,` `'` `` ` `` and the box-drawing corners |
| junction | `+` `*` and the box-drawing junctions |
| fill | `#` |

Two rules decide a cell, and both exist because the glyph sets overlap:

- **A label is a delimited token, and its cells are never walls.** `[#nav-logo]` contains `#`, the fill glyph;
  classified by glyph alone that cell is a wall, and in a one-row band one wall cell splits the band in two.
- **A bare word run counts only if it holds an alphanumeric.** `-` is a legal identifier character *and* the
  horizontal rule, so with "word wins" alone every `------` border becomes a label and every box leaks. A run
  without a digit or letter stays a rule.

## 2. Enclosure is connectivity, not rays

A label marks a **position**; the box drawn around it marks a **container**. Finding that box is not a matter of
casting left, right, up and down: the four cells found that way belong to four different shapes, and the
rectangle they imply is one nobody drew.

So the grid is partitioned once, and each region is closed iff its flood never leaves the grid:

1. mark every label cell `word`, every other wall glyph `wall`;
2. flood the non-wall cells 4-connected from each unvisited cell (4, not 8 — a diagonal squeeze through a
   visually closed corner must not happen);
3. a flood that reaches the grid edge or an out-of-grid neighbour is **leaked**: `CLOSED: false`.

A closed region is a **container**. Many labels can share one — a section band holds a dozen — and that is the
normal case, not a conflict.

**Nesting** is a chain, not a bigger rectangle. After the first enclosure is found its walls are made passable
and the flood repeats; each step that closes adds one level. The chain stops at the first leak, at
`chainlimit` (8), or when a step adds nothing. A band fragmented by an inner box is not one region, so bbox
containment among disjoint regions cannot see through it — the chain can.

## 3. The frame and the mapping

The **frame** is the bounding box of every wall cell: the drawing's own extent. A design with no wall glyph at
all is refused (`DESIGN_FRAMELESS`) rather than placed.

Placement is proportion, not pixels:

```
left   = bounds.left   + round((cell.left   - frame.left) * availW / spanW)
top    = bounds.top    + round((cell.top    - frame.top)  * availH / spanH)
width  = round((cell.right - cell.left + 1) * availW / spanW)
height = round((cell.bottom - cell.top + 1) * availH / spanH)
```

floored by `mincellwidth` / `mincellheight` and clamped inside `bounds`. Every object leaves with three rects
available: its **label** rect (position and drawn width), its **container** rect (the box holding it), and
`rectify: 'container'` swaps which one becomes the placement.

A placed rect is viewport-space. The element's `style.left` is offset-parent-relative, so the block returns
rects and writes nothing (see §7).

## 4. The plan

One parse produces the plan; everything downstream reads it.

| key | meaning |
|---|---|
| `FRAME`, `GRIDWIDTH`, `GRIDHEIGHT`, `BOUNDS`, `RULES` | the drawing's extent and the resolved rule table |
| `TOKENS[]` | one per wanted id: label cell, container index, depth, chain, the three rects |
| `CONTAINERS[]` | closed regions that hold labels: index, depth, cell bbox, rect, members |
| `EMPTYBOXES[]` | closed regions that hold no label — drawn but unnamed |
| `UNLABELLED[]` | tokens drawn that match no wanted id |
| `MISSING[]` | wanted ids with no token: `not-drawn`, or `unclosed` when `requireclosed` is set |
| `DUPLICATES[]` | ids drawn more than once, with their count; the first drawing is the one placed |
| `PLACED`, `WANTED` | counts |

Defaults (`ASCIIDEFAULTS`): `mincellwidth` 8, `mincellheight` 8, `maxcells` 262144, `chainlimit` 8,
`rectify` `label`, `requireclosed` false. Bounds default to `0,0 → 1024,768`.

## 5. The block

```js
{ type: 'asciilayout',
  properties: {
    objects: [ { ID: 'hero-headline' }, { ID: 'nav-logo' } ],   // one of
    id: 'page-root',                                            // the other
    design: '<the drawing>',
    bounds: { left: 0, top: 0, right: 1280, bottom: 720 },
    cells: { mincellwidth: 8, chainlimit: 8 },
    relations: { adjacentgap: 2, tolcenter: 1 } } }
```

- `objects:` passes the set by value; `id:` names an element and the block asks the census for its children
  (`CHILDREN: true`). Exactly one form; both is `subject over-specified`, neither is `subject absent`, and each
  throws with a `.diagnostic`.
- One `ELEMENTCENSUS` message per invocation — the only impure operation. The parse and the placement are pure.
- Outputs are the six keys `ASCIIBIND` returns: `asciifield`, `asciiobjects`, `asciitokens`, `asciicontainers`,
  `asciirelations`, `asciimeasured`. The block type declares them as it declares any other.

## 6. Terminations and outcomes

| termination | when |
|---|---|
| `PLACED` | every wanted id found, no duplicates, nothing missing, at least one token |
| `PARTIAL` | something placed and any of the three fails |
| `EMPTY` | nothing placed |

`asciifield` carries the counts, the frame, the grid size, the missing and duplicate lists, and the termination.
A silent `0,0` placement does not exist: an object with no drawing is `PLACED: false` with its other keys intact.

## 7. What it does not write

No `style`, no attribute, no DOM mutation of any kind. The block measures, computes and returns. Applying a rect
is a separate decision for a separate block, and a rect that arrives without its offset parent resolved would be
a bug shipped as a convenience.

## 8. The relations

`asciirelations` is the deliverable, not a by-product of the rects. For each object: reading order, container,
depth, width, band (row and size), next/prev with their gaps, above/below with row gaps, left/right alignment
peers, same-width peers, sibling count, fraction of its own container, fraction of its parent box, and whether
it is centred. For each band: members, gaps, even-spacing, equal-widths, span. For each container: depth, cell
size, widest and narrowest member, centred members, children.

Tolerances (`RELDEFAULTS`): `adjacentgap` 2 cells, `tolwidth` 1, `tolcenter` 1, `minband` 2, `topoverlap` 0.5.
Every emitted relation states the number it used, so a consumer can re-judge it: the model reports *off centre
by 2 cells*, never "centred".

**Not inferable, never invented:** z-order (overlapping boxes share wall cells and the glyphs merge), pixel
size and line height, margins outside the frame, responsive behaviour, and the length of text a label stands
for. A caller who needs stacking declares `LAYER` on the object; it is copied onto that object's edge unchanged
and appears on no other. With no declaration the key is absent entirely — not zero.

## 9. Invariants

1. A label cell is never a wall, whatever glyph it carries.
2. A run without an alphanumeric is a rule, not a label.
3. Enclosure is decided by a bounded flood; a leak is `CLOSED: false` and is never filled with the frame.
4. `depth = |chain| − 1`, and the chain holds closed enclosures only.
5. Region count is bounded by `maxcells`; the flood is iterative, so no region can exhaust the stack.
6. Every wanted id is either placed or reported missing — never dropped.
7. Every rect lies inside `bounds` and respects the minimum cell size.
8. The relation graph is a function of the drawing and the rule table alone; no measurement of the document
   enters it.
9. `LAYER` is copied or absent; it is never computed.
10. The block writes nothing.
