# TOOLS — Node-side framework design aids

Audience: framework author and frontend author composing wiring-language designs.

Node-only utilities live in `tools/` and are never part of the browser manifest: `js/bootloader.js`
loads the `js/` rows only. These are **framework design aids**, not authoring tools: they help compose,
validate and preview designs in the one wiring language. They read framework artifacts; they do not
replace the parser, change the boot contract, or build frontend blocks.

## The ruling: the real parser only

Every tool drives the framework's own language implementation, `js/factory/ascii.js`, loaded in a Node
`vm` context through the shared bridge (`tools/asciibridge.js`). No tool constructs its own version of
the grammar, the dimension binding, the hull reader, the wire reader, or the generator. Acceptance of a
design is always the real parser's verdict:

- structural subset (`asciilayout`) → `asciiplan`;
- wiring language (`wire`) → `asciiwireplan`;
- preview of the blocks a wiring design compiles to → the real `asciiwiregenerate`.

The unified language is specified in `docs/WIRING-LANGUAGE.md`, the character-stream wire reader in
`docs/WIRE-READER.md`, the structural subset in `docs/ASCII-LAYOUT.md`. Terminology invariants bind all
tool output: **design** (never sheet), **line** (never row), **character** (never column), **board**
(never panel), **card** (never pane).

## Behavior-first workflow

Designs are composed **with the framework from the start**, not adapted onto it:

1. **Design the portals / behavior first.** Decide what each card does — stamped element, event or
   variable portal, writer/fn/call routing, fit order — before drawing walls.
2. **Card designer** (`boxdesigner.js`) draws each card's box carrying that behavior as grammar-correct
   wiring glyphs, and validates it.
3. **Composer** (`boxcomposer.js`) composes the boxes relative to one another; **board designer**
   (`boarddesigner.js`) encloses them in a named board and nests sub-boards.
4. **Wiring-block composer** (`wirecomposer.js`) composes a complete `wire` section behavior-first and
   previews the generated blocks.
5. The composed design is saved as a `.txt` file and **loaded by a `fetch` block** in the frontend —
   never embedded as a literal. `wire` compiles a specific behavior-wiring set; `asciilayout` reads a
   fetched design for organization. Neither is "everything".

At every step the real parser accepts or refuses with positioned diagnostics.

## tools/asciibridge.js — the shared parser bridge

The single `vm` loader every other tool requires. It loads `js/factory/ascii.js` with the registration
sandbox the browser gets from `parser.js` (`objectblock`, `getref`, `makeblock`, `makeblockref`,
`makestage`, `appendblock`, `appendelement`, `registerref`, `compilepathaccessor`) and exposes:

| export | contract |
|---|---|
| `asciigrid`, `asciitokens`, `asciiplan`, `asciiwireplan` | the real reader functions |
| `constants()` | `ASCIIWALLFAMILIES`, `ASCIIWIREGLYPHS`, `ASCIIWIREELEMENTS`, `ASCIIWIRETRIGGERS`, `ASCIIWIREMETHODS`, `ASCIIWIRESTAMPATTRS`, `ASCIIWIREORDERS`, `ASCIIWIREAXES`, `ASCIIWIREBLOCKS`, `ASCIIWIRETEXTKINDS` |
| `normalizetext`, `widthcensus`, `diagnosticfromerror`, `drawnids`, `layoutbounds` | shared text/diagnostic helpers; bounds are a generous `{0,0,8192,8192}` |
| `verifylayout(text, ids)` | structural acceptance: `{ok, widths, uniform, drawnids, wanted, placed, measures, emptyboxes, errors}` |
| `verifywire(text, exports)` | wiring acceptance: `{ok, sections, boxes, errors}` |
| `verifyauto(text, exports)` | picks wire when `haswirevocab(text)` is true, else layout |
| `haswirevocab(text)` | true when the design carries fit orders (`fixed`/`autofit`/`refit`) or directive glyphs |
| `generate(text, spec, exports)` | runs the real `asciiwiregenerate` per section with a capturing sandbox; returns `{commit, sections:[{section, board, polish, haspolish, portals, stages}]}` |
| `exportstub`, `setupregistry` | register declared exports so the real parser can bind routing |

**Declared exports.** The real `asciiwireplan` enforces `WIRE_REF`: a `$` fn, `)` writer or `&` attach
must resolve to a `registerref` export. In Node nothing is registered by default, so `verifywire` and
`generate` accept an `exports` array of `{name, type, inputs, outputs, objectname}` and register
BLOCK-shaped stubs. This is behavior-first: the author declares the writers/fns the design routes to,
and the real parser checks the routing against them. A design with no routing needs no exports.

## tools/asciidesign.js — design validator

Validates a design file against the real parser, in either vocabulary.

```
node tools/asciidesign.js <design.txt> [--ids a,b,c] [--wire] [--exports exports.json] [--json]
```

- default: auto-detect — wiring acceptance via `asciiwireplan` when the design carries wiring vocabulary
  (fit orders / directive glyphs), else structural acceptance via `asciiplan` (every drawn id placed, no
  language defect);
- `--wire`: force wiring acceptance via `asciiwireplan`;
- `--exports`: a JSON array of declared exports so routing designs bind;
- `--ids`: expected id roster (defaults to every bracketed id drawn);
- `--json`: one JSON report per file.

Exit `0` when every file passes. Reports positioned diagnostics (`line`, `character`, one-based).
Frame-interior empty boxes are informational (the subject frame), not refusals.

API: `loadascii`, `normalizetext`, `widthcensus`, `diagnosticfromerror`, `verifytext`, `verifywire`,
`verifyfile` — all delegating to the bridge.

## tools/boxdesigner.js — card designer

Encloses content in a box whose walls grow to fit the id and content, and emits grammar-correct wiring
glyphs from a behavior spec. Dimensions are emitted as relative markers (`<NN%>`/`<NNpx>` width on the
top wall, `{NN%}`/`{NNpx}` height on the first interior line), never used to crop.

```
node tools/boxdesigner.js [--text <text> | --file <path>] [--id <name>]
  [--width NN%|NNpx] [--height NN%|NNpx] [--pad N] [--vpad N] [--board]
  [--stamp <type:face>] [--portal <name event>] [--float] [--fit <order>] [--axis <axis>]
  [--out <path>] [--novalidate]
```

Behavior options are validated against the bridge constants before emission: a stamp kind must be one
of `button, field, label, title, text, select` with only its allowed attributes (`label` needs `for=`,
`select` needs `options=`); a portal event must be one the language knows; a fit order must be
`fixed`/`autofit`/`refit` and only `autofit` takes an axis. A `fixed` card must declare width and height
(the tool guides this). Invalid behavior is refused with a clear message.

After drawing, the tool validates: a box with wiring glyphs (or `--board`) is checked as wire — a lone
card is wrapped in a board frame and its portals get their `?` references for the check — and the tool
prints guidance naming the `?` references the enclosing section must carry. A plain box is checked as
layout. `--novalidate` skips the check.

API: `boxdesign(text, options)` (enclosure + glyph emission; `options.stamp`/`portal` also accept
structured forms `{kind,text,attrs}` / `{name,event}` / `{name,variable,interval}`), `stampline`,
`portallines`, `fitline`, `portalnames`, `verifybox(text, {board})` → `{ok, verdict, references,
guidance, wrapped}`, plus `markerspec`, `normalizelines`.

Boundary: the card designer draws one box and validates it; it does not compose boards or place
section-level directives. The wiring composer places `?`, `^`, `%` at board scope.

## tools/boxcomposer.js — box composer

Places one box relative to another — `above`, `beside` (aliases `next`, `nextto`) or `below` — with a
gap. With `--id <boxid>` it locates that box in the base design as the anchor; otherwise the whole base
is the anchor. Row/column insertion continues the wall families so enclosing frames stay closed.

```
node tools/boxcomposer.js --base a.txt --add b.txt [--position above|beside|below]
  [--id boxid] [--gap N] [--wire] [--out file] [--novalidate]
```

**Ancestor growth (wire).** When the added box is taller (`beside`) or wider (`below`/`above`) than the
anchor's enclosing parent, the composer grows that parent's walls so the added box stays nested in one
section instead of leaking past the wall and becoming a second section. Growing the immediate parent
shifts every outer ancestor's walls equally, so containment is preserved up to the board.

**Wrap frame.** Two-box layout composition wraps the pair in a fresh subject frame; diagram-by-id
composition preserves the existing frame. In wire mode no unnamed wrap frame is added (every closed
wire box must carry exactly one `[id]`); the board designer supplies the name.

Validation is the real parser: `--wire` forces `asciiwireplan`; otherwise the tool auto-detects wiring
vocabulary (`fixed`/`refit`/`autofit`/directive glyphs) and validates as wire, else as layout.

API: `loadparser`, `rowsOf`, `insertcols`, `insertrows`, `overlay`, `locate`, `parentrect`, `bounds`,
`wrapframe`, `compose({base, add, id, position, gap, wire, frame})`, `validate(text, wire, exports)`.

## tools/boarddesigner.js — board designer

Turns cards into boards and nests sub-boards. Two modes:

```
node tools/boarddesigner.js --cards a.txt,b.txt [--position beside|above|below] --id boardid
  [--width NN%] [--height NN%] [--gap N] [--out file]
node tools/boarddesigner.js --subboard --base board.txt --id subid --x NN% --y NN%
  --width NN% --height NN% [--cards c.txt] [--out file]
```

- **Board** mode arranges the card designs and encloses them in a named board (`[boardid]`, `=` walls)
  with optional dimension markers.
- **Sub-board** mode draws a nested double-walled board (`+====+`) inside a base board at a percentage
  position and size, named `[subid]`, optionally filled with a card. The parser reads double walls as a
  sub-board (`data-subboard`), which may hold cards but cannot be stamped as a leaf. Sub-board walls
  grow to fit the id (never truncated); a rectangle overlapping existing content is refused with its
  position rather than clobbering the design. `--x`/`--y` may be `0%`.

Validation auto-detects wire vs layout as in the composer. API: `board`, `subboard`, `subboardrows`,
`arrange`.

## tools/wirecomposer.js — wiring-block composer

Composes a complete `wire` section behavior-first, validates it with `asciiwireplan`, and previews the
generated blocks with the real `asciiwiregenerate`.

```
node tools/wirecomposer.js --spec section.json [--out design.txt]
```

The spec declares behavior, then the tool draws boxes around it:

```
{
  "id": "loginform", "width": "420px", "height": "260px",
  "position": "below", "gap": 1,
  "boxes": [
    { "id": "signin", "stamp": {"kind":"button","text":"Sign in"},
      "portal": {"name":"login","event":"click"} },
    { "id": "greeting" },
    { "id": "status" }
  ],
  "portals": [ { "name":"poll", "variable":"ready", "interval":1200 } ],
  "behavior": [
    { "kind":"fn", "name":"greet", "in":["greetingobject"], "out":["greeting","ready"], "gate":"login" },
    { "kind":"write", "name":"wstamp", "from":["greeting"], "on":"greeting", "gate":"login" },
    { "kind":"write", "name":"wdone", "on":"status", "gate":"poll" }
  ],
  "polish": { "gap":14, "theme":"night" },
  "exports": [
    { "name":"greet", "type":"fn", "inputs":["greetingobject"], "outputs":{"greeting":"string","ready":"boolean"} },
    { "name":"wstamp", "type":"writer", "objectname":"stampobject", "inputs":["greeting"], "outputs":{"stampobject":"object"} },
    { "name":"wdone", "type":"writer", "objectname":"doneobject", "inputs":[], "outputs":{"doneobject":"object"} }
  ]
}
```

- `boxes` are drawn by the card designer (stamp/portal/fit/float/dimensions; a non-stamped card may
  carry `write:{name,from}` inside it) and arranged by `position`/`gap`.
- `portals` are variable portals at board scope; element portals come from the boxes.
- `behavior` is routing (`fn`/`write`/`call`/`attach`) gated by a portal name or `boot`. The composer
  emits boot routing first, then `? <portal>` followed by its gated routing, so every portal is
  referenced and every directive lands under the right gate.
- `polish` emits `^ gap N` and `% theme` at board scope.
- `exports` declares the writers/fns so the real parser binds the routing; a missing export is reported
  as `WIRE_REF` with guidance to declare it.

On success the tool prints the section / board / polish / portal stage refs the frontend must run
(`makestageref('run<section>', '<section>')`, the polish stage, and each portal stage). API:
`composewire(spec)` → `{design, ok, verdict, preview, refs, guidance}`, plus `drawbox`, `arrangeboxes`,
`behaviorline`, `collectportals`, `sectionlines`.

Boundary: the wiring composer composes and previews; the emitted `.txt` is still the fetched source of
truth, and the frontend authors the declared writers/fns as real `registerref` blocks.

## Shared boundary

These tools compose, validate and preview designs; they never edit framework source
(`js/factory/ascii.js`, `js/parser.js`, actors), never build frontend blocks, and never ship in the
browser manifest. A framework defect found while using them is notified, not patched here. Designs
remain data: composed with the tools, saved as `.txt`, and loaded by `fetch` blocks.