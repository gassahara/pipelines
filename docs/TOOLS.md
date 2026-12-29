# TOOLS — Node-side framework utilities

Node-only utilities live in `tools/` and are never part of the browser manifest: `js/bootloader.js`
loads the twelve `js/` rows only. Tools read framework artifacts; they do not replace the parser or
change the boot contract.

## tools/asciidesign.js — ASCII design validator

Audience: framework author and frontend author checking hand-authored `asciilayout` designs.

`tools/asciidesign.js` loads the framework's own ASCII language implementation from
`js/factory/ascii.js` inside a Node `vm` context and calls its `asciiplan` reader. The language rules,
positioned defects and measure binding come from that parser; the tool adds no second grammar and
writes no files.

The `vm` context supplies the load-time registration names the browser gets from `parser.js`:
`objectblock`, `getref`, `makeblock`, `makeblockref`, `makestage`, `appendblock`, `registerref` and
`compilepathaccessor`. Only the drawing-language reader is called; the wire registrations at the foot
of `js/factory/ascii.js` are inert in Node.

### Command line

```
node tools/asciidesign.js <design.txt> [--ids a,b,c] [--json]
```

| argument | meaning |
|---|---|
| `<design.txt>` ... | one or more hand-authored design files, read as UTF-8 |
| `--ids a,b,c` | optional expected bracketed id roster; when omitted, every bracketed token drawn in the file is the expected roster |
| `--json` | one JSON report per file instead of the text summary |

Exit status is `0` when every file passes, `1` when any file fails or arguments are invalid.

Text output:

```
PASS <file> widths [85] placed 8/8 measures 13
FAIL <file> widths [4,7] placed 0/1 measures 0
  [line 3, character 5] WALL_BROKEN: the bottom wall stops being continuous at character 5
  [line 2, character 3] BOX_UNCLOSED: the name is written but no walls close a box around it
```

### What is checked

The validator passes the normalized text to `asciiplan` with `{ rectify: 'container' }`. Parser
refusals are returned with their diagnostic records:

- `[ASCII] language defects` diagnostics (`diag.DIAGNOSTICS`): `CODE`, `MESSAGE`, `ROW`, `COL`, `ID`
  become `code`, `message`, `line`, `character`, `id` in the report; line and character are one-based.
- Single parser failures carrying `{ CODE, DETAIL }` become one error with the same positioned fields
  when the parser provides them.

When the parser returns a plan, the validator reports semantic defects from the plan itself:

- `MISSING` — an expected id is not drawn;
- `DUPLICATES` — an id is drawn more than once;
- `EMPTYBOXES` — a closed box has no named object;
- `UNLABELLED_ID` — an expected id is not held by a closed container box;
- `UNLABELLED` — a bare word is neither a bracketed id nor a measure token on the same line.

The report also carries `widths`, `uniform`, `drawnids`, `wanted`, `placed` and `measures`.

### Programmatic API

`require('../tools/asciidesign.js')` exports:

| export | contract |
|---|---|
| `loadascii()` | reads `js/factory/ascii.js` into a fresh `vm` context and returns its `asciiplan`, `asciigrid`, `asciitokens` functions |
| `normalizetext(text)` | strips a trailing newline and CR line endings without altering design lines |
| `widthcensus(lines)` | sorted distinct line widths as numbers |
| `diagnosticfromerror(err)` | maps a parser error's located diagnostics into `{ code, message, line, character, id }` records |
| `verifytext(text, expectedids)` | validates one design string and returns `{ ok, widths, uniform, drawnids, wanted, placed, measures, errors }` |
| `verifyfile(file, expectedids)` | `verifytext` over the file's UTF-8 contents plus `file` |

### Boundary

Designs remain hand-authored literals per F11/M15: this tool is a reader and a gate, not a design
generator. It never writes, pads or repairs a design file.

## tools/boxdesigner.js — ASCII box enclosure

Audience: framework author and frontend author composing ASCII diagram material.

`tools/boxdesigner.js` encloses literal text or a text file in a square-cornered ASCII diagram box
(`+`, `-`, `|`). The box grows to fit the longest content line plus the horizontal padding and the
content line count plus vertical padding; passed dimensions are emitted as relative size markers on
the box, not used to crop the text.

### Command line

```
node tools/boxdesigner.js [--text <text> | --file <path>] [--id <name>]
  [--width NN%|NNpx] [--height NN%|NNpx] [--pad N] [--vpad N] [--out <path>]
```

Text arrives from `--file`, `--text`, or standard input when neither is given. `--pad` is the spaces
at each side of every content line (default `2`); `--vpad` is the blank cushion lines above and below
the content (default `1`). Without `--out` the box prints to standard output.

The top wall carries the width marker `<NN%>` or `<NNpx>` when `--width` is supplied. The first
interior line carries the height marker `{NN%}` or `{NNpx}` and the bracketed `[id]` when supplied;
an id line is present when either is supplied. Every line of the output has the same character width.

Example:

```
node tools/boxdesigner.js --id mybox --width 40% --height 20% --text "hello"
```

```
+<40%>----------+
|{20%}  [mybox] |
|               |
|  hello        |
|               |
+---------------+
```

### Programmatic API

`require('../tools/boxdesigner.js')` exports `boxdesign(text, options)`, `markerspec(value, open,
close)` and `normalizelines(text)`. `boxdesign` accepts `{ id, width, height, pad, vpad }` and returns
the box as rows joined with newline characters.

### Boundary

The box designer is a literal enclosure helper: it pads the text and wraps it in walls with the
requested markers. It does not validate a design; after composing, run `tools/asciidesign.js` on the
result.

## tools/boxcomposer.js — ASCII box composition

Audience: framework author and frontend author arranging boxes that `tools/boxdesigner.js` has already
enclosed (so they carry walls and dimension markers) into larger designs.

`tools/boxcomposer.js` places one box relative to another — `above`, `beside` (next to) or `below` —
with a gap. The base may be a single box or a whole diagram; with `--id <boxid>` the tool locates that
box in the diagram and places the added box relative to it, otherwise the whole base is the anchor.
Row and column insertion continues the wall families (vertical walls across row inserts, horizontal
walls across column inserts) so enclosing frames stay closed. Two-box composition wraps the pair in a
fresh outer frame; diagram composition preserves and grows the existing frame.

It adds no grammar of its own: location and acceptance come from the framework's real parser in
`js/factory/ascii.js`, loaded in a `vm` context exactly as `tools/asciidesign.js` does. Layout designs
are accepted when `asciiplan` places every drawn id with no language defect; wiring designs (`--wire`)
are accepted when `asciiwireplan` binds them. The unnamed subject frame's interior is reported as
`frame-interior empty boxes` (informational — `asciiplan` returns EMPTYBOXES as data, it does not
refuse them); pass/fail turns on placed ids and language defects, not on the subject frame.

### Command line

```
node tools/boxcomposer.js --base a.txt --add b.txt [--position above|beside|below]
  [--id boxid] [--gap N] [--wire] [--out file] [--novalidate]
```

| argument | meaning |
|---|---|
| `--base <path>` | the base box or diagram, read as UTF-8 (required) |
| `--add <path>` | the box to place, already enclosed by the box designer (required) |
| `--position` | `above`, `beside` (aliases `next`, `nextto`) or `below`; default `beside` |
| `--id <boxid>` | locate this box in the base diagram as the anchor; omitted, the whole base is the anchor |
| `--gap N` | blank cells between the anchor and the added box; default `1` |
| `--wire` | treat the designs as wiring language and validate with `asciiwireplan` |
| `--out <path>` | write the composed design here; otherwise print to standard output |
| `--novalidate` | skip the parser acceptance check |

Exit status is `0` when the composed design is accepted by the real parser, `1` otherwise; the parser's
located diagnostics are printed on refusal.

### Programmatic API

`require('../tools/boxcomposer.js')` exports `loadparser`, `rowsOf`, `insertcols`, `insertrows`,
`overlay`, `locate`, `bounds`, `wrapframe`, `compose` and `validate`. `compose({ base, add, id,
position, gap, wire })` returns the composed text; `validate(text, wire)` returns `{ ok, errors,
placed, wanted, emptyboxes }` from the real parser.

### Boundary

The composer arranges already-enclosed boxes; it does not stamp elements or write behaviours. In
wiring designs a stamped box must stay a leaf nested inside its section: an added box taller than the
section's current extent currently leaks past the section wall and is reported by `asciiwireplan` as
a separate section — growing the enclosing ancestors to fit a taller added box is the pending
refinement. Layout composition (above/beside/below, two-box and diagram-by-id) is accepted by
`asciiplan`.

## tools/boarddesigner.js — ASCII board enclosure and sub-boards

Audience: framework author and frontend author turning cards (boxes from `tools/boxcomposer.js` /
`tools/boxdesigner.js`) into boards, and nesting sub-boards inside a board.

`tools/boarddesigner.js` has two modes. **Board** mode arranges card designs (`--cards a.txt,b.txt`,
`--position beside|above|below`, `--gap N`) and encloses them in a named BOARD carrying `[boardid]`
and optional `--width`/`--height` dimension markers. **Sub-board** mode (`--subboard`) draws a nested
board rectangle using double horizontal walls (`+====...====+`) inside a base board at a percentage position and size (`--x NN% --y NN% --width NN%
--height NN%`), named `[subid]` with its own dimension markers, optionally filling it with a card
(`--cards`). Boards may contain internal boards; a card stays a leaf. The sub-board walls grow to fit
the id (never truncated), and a rectangle that would overlap existing content is refused with its
position rather than clobbering the design.

Like the composer, it adds no grammar: location and acceptance come from the real parser in
`js/factory/ascii.js` (via `boxcomposer`'s loader). A board design is accepted when `asciiplan` places
every drawn id with no language defect; `--wire` validates with `asciiwireplan`.

### Command line

```
node tools/boarddesigner.js --cards a.txt,b.txt [--position beside|above|below] --id boardid
  [--width NN%] [--height NN%] [--gap N] [--out file]
node tools/boarddesigner.js --subboard --base board.txt --id subid --x NN% --y NN%
  --width NN% --height NN% [--cards c.txt] [--out file]
```

| argument | meaning |
|---|---|
| `--cards a.txt,b.txt` | card designs to enclose (board mode) or the card to place inside a sub-board |
| `--position` / `--gap` | arrangement of the cards in board mode; default `beside`, gap `1` |
| `--id <name>` | the board or sub-board id drawn as `[name]` (required) |
| `--width` / `--height` | dimension markers `NN%` (board) or the sub-board rectangle size (sub-board) |
| `--subboard` | select sub-board mode |
| `--base <path>` | the base board design (sub-board mode, required) |
| `--x` / `--y` | sub-board position as percentages of the base board interior; default `0` |
| `--out <path>` | write the design here; otherwise print to standard output |
| `--wire` / `--novalidate` | validate as wiring language / skip validation |

### Programmatic API

`require('../tools/boarddesigner.js')` exports `board(options)`, `subboard(options)`,
`subboardrows(width, height, id, wtoken, htoken, cardsText)` and `arrange(cards, position, gap)`.

### Boundary

The board designer encloses and nests; it does not stamp elements or write behaviours. A sub-board
must fit in free space inside its base board — overlapping existing content is refused, not merged.
