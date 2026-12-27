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
  [line 3, character 5] WALL_BROKEN: the bottom wall stops being continuous at column 4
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
- `UNLABELLED` — a bare word is neither a bracketed id nor a measure token on the same row.

The report also carries `widths`, `uniform`, `drawnids`, `wanted`, `placed` and `measures`.

### Programmatic API

`require('../tools/asciidesign.js')` exports:

| export | contract |
|---|---|
| `loadascii()` | reads `js/factory/ascii.js` into a fresh `vm` context and returns its `asciiplan`, `asciigrid`, `asciitokens` functions |
| `normalizetext(text)` | strips a trailing newline and CR line endings without altering design rows |
| `widthcensus(lines)` | sorted distinct row widths as numbers |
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
at each side of every content line (default `2`); `--vpad` is the blank cushion rows above and below
the content (default `1`). Without `--out` the box prints to standard output.

The top wall carries the width marker `<NN%>` or `<NNpx>` when `--width` is supplied. The first
interior row carries the height marker `{NN%}` or `{NNpx}` and the bracketed `[id]` when supplied;
an id line is present when either is supplied. Every row of the output has the same character width.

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

## tools/astrocheck.js — frontend pipeline compile/purity gate

Audience: framework and frontend author verifying a frontend pipeline against the real framework.

Loads `js/core.js`, `js/parser.js` and the ten actor/factory rows in a Node `vm` context with
DOM/storage stubs, loads the frontend pipeline `.js` files from the given directory, builds the
pipeline via `astroprogram({autorun:false})`, walks every stage/trigger/element block, runs
`analyzefnblock` plus the DOM/style check on each `fn`/`writer`, and calls `compileblock` with the
real compiler constants on every block. It reads only and exits non-zero on any violation.

```
node tools/astrocheck.js <frontend/pipelines dir>
```

Success prints `PASS <dir> stages <n> blocks <n> fn <n> writer <n> io <n>`.

## tools/fitcheck.js — AUTOFIT/REFIT wire-order gate

Audience: framework author verifying the `autofit`/`refit` wire orders and the renderactor fit monitor.

Loads the twelve `js/` rows into a jsdom window (`runScripts: 'outside-only'`, `pretendToBeVisual`),
then exercises the feature end to end: the wire grammar parses `autofit [horizontal|vertical|both]`
and `refit` box labels into `BOX.FIT`; a box stating two orders is refused (`WIRE_FIT`); the wire
generator emits one `fitmonitor` domquery block per labelled box; the `fitmonitor` command compiles,
projects `ORDER`/`AXIS`, and rejects unknown properties; `RENDERHANDLER_FITMONITOR` registers into
`FITMONITOR`; and `FITAUTOFIT`/`FITREFIT`/`RELAYOUTPASS` size and reflow mocked-geometry elements.
jsdom performs no layout, so the harness mocks `getBoundingClientRect`/`scrollWidth`/`scrollHeight`
per element to assert concrete pixel outcomes.

```
node tools/fitcheck.js
```

Requires `jsdom` (resolved from `node_modules` or `/tmp/opencode/fit-test/node_modules`). Prints one
`PASS`/`FAIL` line per assertion and `RESULT fitcheck pass <n> fail <n>`; exit `0` only when all pass.
See `docs/AUTOFIT-REFIT.md` for the language and mechanism contract.
