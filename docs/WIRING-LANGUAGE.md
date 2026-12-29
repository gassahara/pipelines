# WIRING LANGUAGE

Audience: application author and framework developer.
Source of truth: `js/factory/ascii.js`, `js/parser.js`, `js/actors/renderactors.js`, `js/actors/composition.js`.

## 1. One language, overlapping vocabularies

There is **one** ASCII diagram language in Pipelines. It describes positioning, layout, organization,
design (walls, ceiling, floor), dimensions, and — when used by `wire` — element stamping, event
portals, API calls, writer routing, and polish passes.

Different blocks access **overlapping vocabulary sets** of this single language:

| Block | Vocabulary subset | Purpose | Source |
|---|---|---|---|
| `asciilayout` | Structural design (`+`, `-`, `\|`, `:`, `!`, box-drawing walls, `[id]` boxes, `<NNpx>`/`<NN%>`/`{NNpx}`/`{NN%}` dimensions) | Measures, places, and relates existing live objects or listed objects | `js/parser.js:compileasciilayoutblock`, `js/factory/ascii.js:asciiplan` |
| `wire` | Full wiring language: everything in the structural design + `float`, `autofit`/`refit`, and the 9 wiring glyphs (`"`, `@`, `?`, `(`, `)`, `$`, `&`, `^`, `%`) | Compiles a complete section into `board`, `makecard`/element blocks, `insertelement`, `domquery`, `api`, `writer`/`fn` stages, and portal stages | `js/factory/ascii.js:compilewireblock`, `asciiwireplan`, `asciiwiregenerate` |

**Styler blocks are strictly separate.** `styler` blocks (`bothblock('styler', ...)` in `js/parser.js`)
and `STYLERACTOR` (`js/actors/renderactors.js`) allow **appearance properties only** — never layout,
positioning, dimensions, `margin`, or `padding`. All layout belongs to the wiring diagram and layout
blocks.

## 2. Terminology invariants

The language uses five canonical terms:

- **design** (never *sheet*): the literal multi-line ASCII string passed to `design:` (`asciilayout`) or
  `diagram:` (`wire`).
- **line** (never *row*): a single newline-delimited horizontal line of the design, 1-indexed in
  diagnostics.
- **character** (never *column*): a 1-indexed character position along a line.
- **board** (never *panel*): the outermost closed container box of a section (`PARENT === -1`), compiled
  as a `board` block (`<sectionid>board`).
- **card** (never *pane*): a nested container box inside a board (`makecard`) that holds child cards or
  stamped elements.

## 3. Structural design grammar (shared by `asciilayout` and `wire`)

### 3.1 Walls, ceiling, and floor

A design is a rectangular character grid (`asciigrid`, `js/factory/ascii.js`) built from real newline
characters (`\n`). Walls are drawn with `ASCIIWALLFAMILIES`:

- Horizontal (ceiling / floor / dividers): `-`, `=`, `~`, `_`, `─`, `═`
- Vertical (left / right walls / dividers): `|`, `!`, `:`, `│`, `║`
- Corners / junctions: `+`, `┌`, `┐`, `└`, `┘`, `├`, `┤`, `┬`, `┴`, `┼`, `╔`, `╗`, `╚`, `╝`, `╠`, `╣`, `╦`, `╩`, `╬`

Every closed box must have continuous ceiling, floor, and side walls. Broken walls or unclosed sides
fail compilation with `WALL_BROKEN` or `BOX_UNCLOSED_SIDE`.

### 3.2 Boxes and `[id]` labels

- Every closed box in a `wire` design must carry **exactly one** bracketed identifier `[id]` (lowercase
  letters and digits only, starting with `a-z`: `asciiwirevalidname`).
- Duplicate `[id]` across boxes in a design fails with `WIRE_DUP`.
- A closed box with 0 or >1 bracketed ids fails with `WIRE_ID` (in `wire`) or `EMPTYBOX` (in `asciilayout`).
- Containment is determined by 4-connected hull nesting (`asciipartition`, `asciiwirehulls`):
  - Outermost closed box (`PARENT === -1`) → **board** (`type: 'board'`, `data-kind="board"`, `role="group"`).
  - Nested **sub-board**: any nested box drawn with **double walls** (`=` or `═` on its ceiling/floor, e.g. `+====+` or `╔════╗`) OR any unstamped box containing nested boxes (`B.CHILDREN.length > 0`) → **`board`** (`data-kind="board"`, `data-subboard="true"`, `box-sizing: border-box`, fills parent width `100%` when unpositioned). A double-walled sub-board cannot be stamped as a leaf element (`WIRE_STAMP`).
  - Nested unstamped leaf box with single walls (`-` or `─`) → **card** (`type: 'makecard'`, `data-kind="card"`, `fit-content` when unpositioned).
  - Nested stamped box (`"type:text`) → **element leaf** (`makebutton`, `makeinput`, `makelabel`,
    `maketitle`, `maketext`, `makeselect`).

### 3.3 Dimensions (`<...>` and `{...}`)

Dimensions are written directly in or adjacent to walls:

- `<400px>` or `<50%>` — **width** of the box whose wall it sits in.
- `{260px}` or `{50%}` — **height** of the box whose wall it sits in.

Measure binding (`asciiproposals`, `asciitheory`, `asciicommitreadings` in `js/factory/ascii.js`):
- Pixels (`px`) are absolute. Percentages (`%`) are relative to the containing box, or to the
  **viewport** when placed on the outermost board frame.
- A width marker belongs to the narrowest box whose ceiling/wall it sits in and hangs below it; a height
  marker belongs to the box to its right.
- Any measure that cannot be consistently bound to a wall, band, or box fails with `MEASURE_ORPHAN`
  (`asciilayout`) or `WIRE_MEASURE` (`wire`).

### 3.4 Positioning (`float`) and dynamic fit (`fixed` / `autofit` / `refit`)

Inside any nested box in a `wire` design:
- `float`: derives explicit `x` and `y` percentages from the box's drawn line and character offset
  relative to its parent box (`asciiwireorigin`).
- `fixed`, `autofit` (optional axis: `horizontal`, `vertical`, `both`, default `both`) or `refit`: the
  box's FIT sizing policy (`docs/AUTOFIT-REFIT.md`). `fixed` is an anchor with declared dimensions;
  `autofit` content-sizes (board-only); `refit` grows and reflows siblings. A fit order emits a `domquery`
  `fitmonitor` block (`<id>fit`); `makecard` carries `fit` as a required property. Two fit orders on one
  box fail with `WIRE_FIT`.

## 4. Wiring directives (`wire` vocabulary)

The wire reader (`asciiwiresplit`, `js/factory/ascii.js`) scans each line as a **character stream**:
every directive glyph (`ASCIIWIREGLYPHS`) anywhere on a line opens a directive whose content runs to
the next structural wall character (`|`, box-drawing verticals, or whitespace-preceded `!` / `:`) or
line end. Multiple directives on one line (such as side-by-side cards) are native.

After directive extraction, the consumed span is blanked with spaces while structural walls remain
intact for hull parsing. Ownership is assigned by hull containment (`boxat(line, character)`).

### Directive glyphs (`ASCIIWIREGLYPHS`)

| Glyph | Kind | Syntax | Meaning & generated blocks |
|---|---|---|---|
| `"` | `stamp` | `"type:face text [attrs]` | Stamps a leaf box into an element: `button`, `field`, `label`, `title`, `text`, `select`. Allowed attrs per kind (`ASCIIWIRESTAMPATTRS`): `field` (`type`, `name`, `value`, `placeholder`, `inputmode`, `step`, `autocomplete`, `required`), `label` (`for=<boxid>`), `title` (`level=1\|2\|3`), `select` (`options=<chain>`, `name`). |
| `@` | `portal` | `@ name event` or `@ name variable every ms` | Establishes a section-unique trigger portal. Element events (`ASCIIWIRETRIGGERS`): `click`, `input`, `change`, `hover`, `mouseexit` (`input`/`change` require `field` or `select`). Variable portals poll `<variable>` every `<ms>` ms. |
| `?` | `reference` | `? name` | Binds subsequent directives in the section to portal `name` (emitting stage `<section><name>run`). Every `@` portal must be referenced by `?`. |
| `(` | `call` | `( /route [get\|post\|put\|delete] [as name]` | Emits an `api` block validated at runtime against the OpenAPI `spec` input (`asciiwireroutefields`). Default method is `POST`. |
| `)` | `write` | `) writername [from a b] [on boxid]` | Invokes an exported `writer` block (`registerref`), gathers its `objectname`, and inserts into `boxid` (or host box). Target must be a board or card, never a stamped leaf. |
| `$` | `fn` | `$ fnname (in a b) (out c d)` | Invokes an exported `fn` block (`registerref`), checking that every named input/output matches the exported block's interface (`WIRE_INTERFACE`). |
| `&` | `attach` | `& blockname [on boxid]` | Invokes an exported block declaring `objectname` and inserts it into `boxid` (or host box). |
| `^` | `layout` | `^ [gap N]` | Section-level only (on the board). Emits `<section>polish` stage running `domquery` `boardlayout` (`arrange: true`, optional `gap` in px). |
| `%` | `style` | `% ruleset` | Section-level only (on the board). Emits `<section>polish` stage running `domquery` `palettegenerate` with `ruleset`. |

## 5. Organization, Layout, and Appearance (three-way separation)

Pipelines separates UI geometry and styling into three distinct concerns across three actors:

| Concern | Definition | Owners | Audit |
|---|---|---|---|
| **Organization** | **Where** elements are drawn and **how** they relate in 2D space: position (`x`/`y`/`left`/`top`), relative placement (`ID1` next to / above `ID2`), overlap, and overflow, respecting `asciilayout` / `wire` coordinates | `asciilayout`, `wire`, `DRAW` (`RENDERACTOR`), `CARDBUILD` | `organizationaudit.ORGANIZATION` (`POSITIONDRIFT`, `RELATIONVIOLATIONS`, `OVERLAP`, `OVERFLOW`) |
| **Layout** | **How** elements are distributed inside their space: `padding`, `margin`, minimum space (`gap`), `maxWidth`, `minWidth`, `minHeight`, `maxHeight`, `display` / `visibility` | `layout`, `boardlayout`, `layoutrectify`, `resize`, `hide`, `show` (`LAYOUTACTOR`) | `organizationaudit.LAYOUT` (`SPACING`, `SCROLLABILITY`, `CONTROLLEDOVERLAY`, `RECORDED`) |
| **Appearance** | Visual presentation only: `color`, `background*`, `border*`, `outline*`, `font*`, `text*`, `opacity`, `boxShadow`, `cursor`, `transition*`, `--*` | `styler`, `domquery` `setstyle` (`STYLERACTOR`) | `organizationaudit.STYLER` (`VIOLATIONS`) + compile/runtime `[STYLER]` checks |

### Styler appearance-only allowlist (`STYLERAPPEARANCEPROPS`)

`styler` blocks (`bothblock('styler', ...)` in `js/parser.js`), `domquery` `setstyle` (`RENDERHANDLER_SETSTYLE`),
and `STYLERACTOR` (`js/actors/renderactors.js`) enforce a strict **appearance-only** allowlist (`STYLERAPPEARANCEPROPS`):

- **Allowed**: colors and backgrounds (`color`, `background*`, `accentColor`, `caretColor`, `colorScheme`, `opacity`),
  borders and outlines (`border*`, `outline*`), typography (`font*`, `lineHeight`, `letterSpacing`,
  `wordSpacing`, `text*`, `whiteSpace`, `wordBreak`, `overflowWrap`, `hyphens`), visual effects
  (`boxShadow`, `filter`, `backdropFilter`, `mixBlendMode`, `cursor`, `pointerEvents`, `userSelect`,
  `visibility`, `listStyle*`, `appearance`), SVG presentation (`fill*`, `stroke*`), visual transitions
  (`transition*`), and CSS custom properties (`--*`).
- **Forbidden** (must live in the wiring design, `asciilayout`, `layout`, `boardlayout`, or the layout command blocks below):
  `width`, `height`, `minWidth`, `maxWidth`, `minHeight`, `maxHeight`, `margin*`, `padding*`,
  `position`, `top`, `right`, `bottom`, `left`, `inset*`, `display`, `flex*`, `grid*`, `gap`,
  `rowGap`, `columnGap`, `place*`, `justify*`, `align*`, `order`, `float`, `clear`, `zIndex`,
  `boxSizing`, `overflow*`, `transform`, `aspectRatio`, and raw `attrs.set.style`.

Violations throw `[STYLER]` at compile time (for literal `rules`/`axes` or literal `setstyle.value`)
and at runtime (for dynamic `rules`/`axes`, `setstyle.value`, and `stylefn` results).

### Layout command blocks (`resize`, `hide`, `show`)

Runtime layout mutations that cannot be expressed in `styler` are provided as dedicated `LAYOUTACTOR`
commands — usable both as `domquery` commands (`COMMAND: 'resize' | 'hide' | 'show'`) and as standalone
blocks (`type: 'resize' | 'hide' | 'show'`):

- **`resize`**: `{ id, width?, height?, minwidth?, maxwidth?, minheight?, maxheight? }` — requires at
  least one dimension (numeric values become `px`).
- **`hide`**: `{ id, mode? }` — `mode: 'display'` (default, saves prior `display` and sets `none`) or
  `'visibility'` (`hidden`), plus `aria-hidden="true"`.
- **`show`**: `{ id, display? }` — restores prior `display` (or explicit `display`), clears `visibility`,
  and sets `aria-hidden="false"`.

### Organization & Layout Audit (`organizationaudit`)

Available as both `domquery` (`COMMAND: 'organizationaudit'`) and standalone block (`type: 'organizationaudit'`),
dispatched to `RENDERACTOR` (`RENDERHANDLER_ORGANIZATIONAUDIT`, `js/actors/renderactorhandlers.js`):

- Inputs: `{ id?, cells?, relations?, options?: { tolerance?, mingap? } }`.
- Verifies live `getBoundingClientRect()` positions and dimensions against `asciilayout` `CELLS` (`POSITIONDRIFT`),
  `NEXT`/`ABOVE`/`BELOW` sibling relations against `RELATIONS.EDGES` (`RELATIONVIOLATIONS`), element `OVERLAP`
  and `OVERFLOW` (Organization), `SPACING` / `SCROLLABILITY` / `CONTROLLEDOVERLAY` (Layout), and
  `STYLETABLE()` appearance-only compliance (Styler).

## 6. Compiler correctness & refusal catalogue

`compileblock` (`js/parser.js`) validates `wire`, `asciilayout` (when `design` is a literal string),
and `styler` at compile time so malformed designs cannot silently pass:

| Code / Prefix | Phase | Meaning |
|---|---|---|
| `DESIGN_EMPTY` | compile / runtime | Design string has 0 lines |
| `DESIGN_TOO_LARGE` | compile / runtime | `width * height` exceeds `rules.maxcells` |
| `DESIGN_FRAMELESS` | compile / runtime | Design contains no wall character |
| `WALL_BROKEN` | compile / runtime | Top or bottom wall is not continuous at character N |
| `BOX_UNCLOSED_SIDE` | compile / runtime | Line N lacks a wall on both sides of the frame |
| `BOX_UNCLOSED` | compile / runtime | Label `[id]` is not enclosed by walls |
| `MEASURE_ORPHAN` / `WIRE_MEASURE` | compile / runtime | Dimension `<...>` or `{...}` binds no wall, band, or box |
| `WIRE_DESIGN` | compile | Wire diagram is missing, empty, non-string, or closes no named section board |
| `WIRE_VOCAB` | compile | Retired syntax (`-> `, `<- `, `#on `, `~style`, `%layout`, `@state`, `+ button `, etc.) used |
| `WIRE_ID` / `WIRE_DUP` | compile | Box has 0 or >1 `[id]` labels, invalid id, or duplicate id |
| `WIRE_STAMP` | compile | Invalid stamp syntax, unknown element kind, bad attribute, or stamp on board/non-leaf |
| `WIRE_PORTAL` | compile | Invalid portal syntax, duplicate portal, unreferenced `@`, or unknown `?` |
| `WIRE_CALL` / `WIRE_SPEC` | compile / runtime | Invalid `/route` or method, missing `spec`, or route/method absent from OpenAPI `spec` |
| `WIRE_WRITE` / `WIRE_FN` / `WIRE_ATTACH` / `WIRE_REF` / `WIRE_INTERFACE` | compile | Missing `registerref` export, wrong block type, missing `objectname`, or mismatched `in`/`out` tokens |
| `WIRE_TARGET` / `WIRE_LEVEL` | compile | Write/attach targets unknown box, another section, or stamped leaf; `^`/`%` placed inside card instead of board |
| `WIRE_FIT` | compile | Box states more than one of `autofit` / `refit` |
| `[STYLER]` (`styler-vocabulary`) | compile / runtime | `styler` rule, axis, or `stylefn` uses a non-appearance CSS property or raw `attrs.set.style` |

## 7. Worked example

See [docs/example/wire/pipelines/wire.js](example/wire/pipelines/wire.js) for a complete runnable
board with a stamped button, `@ login click` portal, `$ greet` fn call, `) wstamp` writer into a
nested card, `@ poll ready every 1200` variable portal, `^ gap 14` board arrangement, and `% night`
palette pass.
