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
