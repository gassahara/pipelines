# FRAMEWORK-PASS — kernel consolidation, loading, and ASCIIWIRE

> **Status 2026-12-25.** The reading below still holds except where `docs/FILEMAP.md` now corrects it: the
> manifest is **twelve** rows and stays twelve (`support.js` never was one of them — its absorption into
> `core.js` predates the current table), `DOMQUERYCOMMANDS` has **42** commands, and `js/support.js` is not
> loaded by the bootloader (`core.js` owns its symbols), so anything here describing a `support.js` row is
> historical. §3.4's prerequisites are largely done: the stale `js/factory/*` paths are mapped in `FILEMAP.md`,
> and the composition kinds (`docs/COMPOSITION.md`) are what a new frontend authors with. This note is a
> working record, not a contract; the contracts are `BLOCK-CONTRACTS.md`, `COMPOSITION.md` and
> `USER-APP-GUIDE.md`.

Rewritten 2026-12-22 **from reading**, replacing the version that carried a PARTLY UNTRUSTED header
because its graphs came from regex scans. Everything below cites a file that was opened and read.
Previous kernel state (pushed): `53181c7` — `core.js` absorbs `support.js`, renamed consumers repointed.

## 0 The contract this all hangs on (read, not inferred)

`compileblock` (parser.js) is the hinge. In order it: `resolveblockref` → `strictrefonly` check →
interface lookup `constants.interfaces[block.type]` → `validateblockparams` → optional `iface.analyze` →
`iface.compile(block, id, {inputs, outputs}, inherited, options)` → `wrapcompiledfn(compiled, kind, id)`
once (skipped when `iface.sync`). `processelement` resolves the ref **before** wrapping, so a referrer's
signature is the merged record's (§3.5) — an unresolved ref element carries no outputs and would publish
nothing.

So a block type is only a **message-orchestration recipe**: compilers return a raw `(env)` function that
builds a payload and routes it via `DOMAINSEND`/`sendandawait` to `ACTORFORTYPE(type)`
(core.js:984 `DISPATCHTOACTOOR` → `DISPATCHPROJECT` → `DISPATCHPUBLISH`/`DISPATCHRESPOND`,
core.js:942/956/962). Compilers never touch the DOM; only `actors/*` handlers do. Blocks that return a
non-object yield no response at all (core.js:942) — which is how the earlier "returned string" surfaced.

Two facts here matter for everything below:

1. **Reuse is a judgement, not a default.** `registerref`/`getref`/`makeblockref`/`makestageref`
   (parser.js) save a BLOCK/STAGE by name, and `resolveblockref` merges the saved value with
   the referencing block's overrides (`id`, `inputs`, `outputs`, attrs, and `behaviour` only if the referrer
   supplies a function). An unregistered name falls back to `window[block.ref]`, so a ref is also a
   global lookup. `docs/PIPELINE-AUTHORING.md` asks for blocks written at their sites instead; both are legal, and
   `docs/example/` needs neither.
2. **Inline behaviour is legal; `fn:` is not.** `strictrefonly` throws `[compileblock] P5 violation`
   only for the legacy inline `fn:` property. `makeblock(id, type, behaviour, attrs)`
   takes a behaviour function directly, and docs/BLOCK-DISCIPLINE.md documents the arms
   (`fn`/`writer` → `(inputs, deps, properties)`; `io` → `(inputs, env)`).

Requirement F9 (no factories / no dep-function bypass) follows from (1)+(2): work belongs in a block
body, and *reuse* belongs in the ref registry — not in module-global functions handed through `deps:`.

## 1 What is available to emit (read from source and docs)

- **Block types** — measured on the booted page: **45** emittable types = 14 base
  (`createblockcompilerconstants().blocktypes`: `fn`, `api`, `fetch`, `writer`, `io`, `domquery`,
  `crypto`, `wait`, `executionquery`, `loader`, `captureerror`, `theory`, `assertion`, `fnencapsulation`)
  + 31 registered interfaces (`BLOCKINTERFACESBLOCK.current`): the composition objects, triggers,
  optimizers, `asciilayout`, and the two wiring types `asciigather`/`wire`.
  The `panel`/`pane`/`modalpanel`/`modalform`/`cardanimation`/`modalanimation`/`animationupdate` kinds this
  document once listed were retired 2026-12-25 (`docs/FILEMAP.md` §3).
  - **Doc error fixed:** the spelling is **`asciilayout`** (`objectblock('asciilayout', …)`).
- **DOMQUERYCOMMANDS** — **42** keys measured from the table, each
  with its own `BLOCKPROPS`; a command rejects properties outside that set, and rules/axes must resolve
  to **arrays** (`[MAILACTOR] Message validation failed … KIND at RULES … expected array`).
- **Messages are closed.** `MAILPARSE` (core.js:412-483) rejects undeclared keys at top level except
  `MESSAGEENVELOPEKEYS`; `objecttype()` is closed (core.js:176). Any new message type must declare every
  field it carries — directly relevant to a new `wire` block/compiler.
- **Writer transformers** (docs/TRANSFORMATIONS.md): a set is `{element:'WRITER_TRANSFORMER_SET', order:
  [...], rules: {name: {name, scope:'root'|'tree', match, transform, path?}}}` with registry ops
  make/replace/wrap/add/remove/merge/get/set/update/reset, defaults `enclosingdiv`, `nestedlist`,
  `innerdivs`. Containers take `transformers` in the spec; writers merge with the active set.
- **ASCII language** (js/factory/ascii.js, read as one file per §3.2): the drawing layer —
  `ASCIIWALLS`/`ASCIIWALLFAMILIES`, `asciigrid`, `asciiregion`, `asciipartition`, `asciidepths`,
  `asciiringof`, `asciichainof`, `asciirectof`, `asciirules`, `asciibounds`, `asciiplan`, `asciiplace`,
  `asciiids`, the relations grammar (`relrules`, `relbands`, `relgap`, `relwidth`, `relsamewidth`,
  `relordered`) — plus the wiring layer of §3 (`asciiwireplan`, `asciiwiregenerate`, `asciigather`,
  `wire`). The row now genuinely requires the parser (`objectblock`, `getref`, `makeblock`,
  `makeblockref`, `makestage`, `appendblock`, `registerref`, `compilepathaccessor`) because the wiring
  half registers block types at load; the drawing half still has no load-time dependency.
  `compileasciilayoutblock` (parser.js) is the orchestration seam: subject → `ASCIICENSUSOF` →
  `ASCIIOBJECTS` → `asciiplan/asciiplace` → `relrelate` → `ASCIILAID` → `ASCIIBIND`.
- **Ordering rule** (docs/ASCII-LAYOUT.md:62): *"A writer product must exist before asciilayout with id:
  (its live children are the census)."* Layout therefore always follows the writer — and for wire sheets
  the `^`/`%` passes are emitted into the `<section>polish` stage precisely so the app can run them
  after the board mounts (§3.5, live-verified).

## 2 Loading performance, stated honestly

What is verified by reading `bootloader.js`:

- `runpipelineboot` (1250-1290) loads rows **strictly sequentially** (`loadnext` recursion), then
  `aggregate()` runs exactly four checks: `checkexistence` per row, `checkvocabulary`,
  `checkworldmapstate`, `checkrequirements`. `manifestdrift` is produced as `[]`. (docs/DEV-BOOTSTRAP.md
  claimed five gates including `checkregistration`/`checkmanifesttypes`/`checkstateregistration` — those
  functions do not exist in the file; the doc is corrected.)
- `checkrequirements` (1232) proves each row's `requires` names were `provides`-declared by an **earlier**
  row and are not host globals — so `requires`/`provides` are an ordering contract that boot enforces,
  while ownership of actor message types lives in the `REGISTERACTORMESSAGE` vocabulary (comment at 1186).
- `boot` (1326+) then loads the consumer `frontmodules` **sequentially** too (`next(i)`, with a
  `testname` witness per module and a top-level `onerror` capture), then the root program.
- The consolidation absorbed `support.js` into `core.js`; the manifest today is **twelve** rows (the
  composition row is the newest), and `js/support.js` is loaded by nothing.

Therefore the credible sequence, each step verifiable by the existing gates:

1. **S1 — truthful rows.** Keep sequential loading; make each row's `requires`/`provides` describe the
   file as it now is (the `core.js` row was regenerated this way, from its column-0 globals). No runtime
   change, and `checkrequirements` is the check.
2. **S2 — wave loading. ATTEMPTED 2026-12-26 AND REVERTED; prerequisites NOW MET.** The parallel
   variant (all twelve `<script>` tags appended at once, relying on the browser's dynamic-script insertion-order
   execution) was implemented and measured on the real pages: `core.js`/`parser.js` were still streaming while
   rows 3–12 executed — top-level `messagetype is not defined`, `OPTIMIZERHANDLERFOR is not defined`, and
   `checkexistence` failures on every later row (compose page; hello timed out). Whatever the spec reading, the
   loader must not rely on it empirically. Two facts from reading `bootloader.js` decide the design:
   (a) the sequential chain does more than order execution — row N's `checkexistence` gate runs between row N's
   load and row N+1's append;
   (b) the wave question needs a truthful `requires` graph — which existed only after the 2026-12-26 pass
   (framework `db3329d`–`887c5d7`): the descent parser's four ES5 holes were closed (keyword object keys,
   named function expressions, exponent numbers, `in`/`instanceof` inside conditions — every one of them
   silently miscounted free variables), and each row's `requires` was then computed from the project's own
   scope-tracking parser (`detectfreeidentifiers` over all twelve files, 12/12 parsing), cross-checked against
   the declarations, and now closes to **zero unlisted cross-file references** (instrument:
   `/tmp/opencode/v2requires.js`/`v2requires2.js`; `checkrequirements` enforces it at every boot).
   **S2 remains open by choice, not by gap:** any future wave design must preserve the per-row existence gate,
   keep the invariant that the whole manifest completes before anything runs (rows reference LATER rows'
   globals inside function bodies — fifty-eight in `parser.js` alone — which is sound only because those
   bodies execute after boot), and prove in Chromium on both example pages, not on stubs.
3. **S3 — split the big rows by capability. DELIBERATELY NOT DONE (2026-12-26, user relaxed the 2k rule;
   decision from reading).** `parser.js` (6,453 lines) was read end to end and mapped into five families with
   their true seam directions: (1) the free-variable language, `hasown/cloneobj` through `parsesource`
   (`:356-1526`, depends on core only — the cleanest cut in the file); (2) the declaration language, block
   interfaces, analyzers, `makeblock`/refs/pipeline appenders and `createpersistentelementwrapper`
   (`:1528-2583`); (3) compile and orchestration, `compileblock`/`exchange`/stage/recovery runners (`:2590-3470`);
   (4) core block compilers and `createblockcompilers` (`:3472-4707`); (5) triggers and the domain kind
   compilers with the optimizer registry and all `optimizertype` registrations (`:5000-6453`).
   Splitting now would add five rows, each re-auditing the forward references family 5 makes into
   `ascii.js`/`design.js`/`layoutengine.js` (legal because bodies run after boot), and would change no load
   behaviour while every row is loaded unconditionally. 2k is a goal, not law, and consolidation beats
   fragmentation — this line-count reduction is deferred unless and until conditional loading (the actual
   G1 goal) is scheduled. If that happens, family 1 is the first cut, and `v2requires.js` re-derives the new
   rows' `requires` from the parser, not from greps.
   The empty `blocks/ constants/ nodes/ fundamental/ renderers/ functorial/ factory/definitions/` directories
   named by the old docs remain an artifact of the pre-consolidation plan (`docs/FILEMAP.md` §3).
 4. **G1 — measured before designing (2026-12-26).** Chromium resource timings on the wired example
    (localhost static server): all twelve framework rows plus `bootloader.js` plus the app pipeline load in
    **139 ms wall** — script fetch+eval totals 48 ms, the remaining ~90 ms is the per-row chain
    (onload → `checkexistence` → next append, ~6 ms/row). Two network-side variants were implemented and
    measured, not theorised: warming the cache by firing concurrent `fetch()` for every row URL before the
    chain (`cache: 'default'` and `cache: 'force-cache'` variants) — **both regressed**: 27 script requests
    instead of 14 (the chain never reuses the warmed responses under this delivery stack) and tail latency
    190–203 ms (+38 %). Both reverted (`js/bootloader.js` at the `8b30c3c` shape). What the measurements
    close: the boot chain is not fetch-bound locally; the sequential design costs ~90 ms of scheduling, and
    the manifest is unconditional **by contract** — `checkvocabulary`/`checkworldmapstate`/
    `checkrequirements` validate the whole twelve-row graph at every boot, so "load only the necessary JS
    when necessary" would require re-cutting those gates to per-app subsets, which is a boot-contract
    decision (user), not a loader patch. Kept ready for that day: the truthful `requires` graph
    (`v2requires.js` re-derives it in seconds), and the row profile above for choosing what a minimal boot
    set would be.

Deferred deliberately: any claim about *which* names belong in which family. That needs
`parser.js` read end to end, section by section (it is the next item on the reading list of the application
that consumes these docs), not another token pass. My two earlier "computed graphs" were wrong and
are withdrawn.

## 3 ASCIIWIRE — pipeline sections as an ASCII language

Goal restated from the requirement: express a pipeline **section** as an ASCII diagram the parser reads,
with the OpenAPI document supplying routes the way a sheet supplies ids, so responses route to elements
and the block set is *completed by the framework* instead of hand-authored.

### 3.1 Why this fits the existing machinery rather than fighting it

- The ASCII grid grammar already exists as a pure language (`factory/ascii.js`) and its orchestration
  seam exists (`compileasciilayoutblock`). A wire grammar is the same shape: text in, declarative values
  out.
- Generated output has a legal home: **`registerref` + `makeblockref`/`makestageref`**. A wire compiler can
  emit *named BLOCK/STAGE values* into the ref registry and let pipeline assembly reference them, so
  generation stays inside the declarative model instead of producing JS functions (F9).
- The only new global surface needed is one block type (`wire`) plus its compiler — and `compileblock`
  already dispatches through `constants.interfaces[type]`, with the extension triple
  (`registerblockcompilerextension('blocktypes'|'compilers'|'analyzers', …)`, docs/COMPILER-PIPELINE.md §
  "Adding a block type") designed for exactly this.

### 3.2 The language (LOCKED by the user 2026-12-26 — implemented, not proposed)

ASCIIWIRE is not a second language: it is the SAME ascii diagram, read by the same file
(`js/factory/ascii.js`, ~2,430 lines — the ≤2k number is a goal, and the user ruled consolidation over
splitting when one language owns the sheet). The drawing layer keeps every contested character: walls
(`- = _ ~ | ! : + * # / \ . , ' \``), dimensions (`<40px>` width, `{20px}` height). The wire layer uses
only the proven-free glyphs, one delimiter per semantic:

| line shape | semantic | compiles to |
|---|---|---|
| `"TYPE:text [key=value…]` | element STAMP (button field label title text select) | `makebutton`/`makeinput`/`makelabel`/`maketitle`/`maketext`/`makeselect` |
| `@ name event` | portal DEFINITION at the box's level (click input change hover mouseexit) | stage control `{command:'EVENT', sourceid, event}` (native `registereventstage`) |
| `@ name variable every ms` | variable portal (F19 slot shape) | stage control `{command:'VARIABLE', variable, interval}` |
| `? name` | portal REFERENCE; gates the lines after it (section-wide row order, nearest definition, labels unique per section) | the portal stage `<section><name>run` |
| `( /route [METHOD] [as name]` | api call typed by the `spec:` OpenAPI chain value | `api` block: route/method/`mapping.payload|response` from the spec's fields |
| `) writer [from names] [on box]` | route values through an EXPORTED writer | `makeblockref` + `asciigather` + `insertelement` |
| `$ fn (in names) (out names)` | exported fn reference; tokens checked against the export | `makeblockref` |
| `& block [on box]` | exported block (animation/glyph/any) attach | `makeblockref` + gather + insert |
| `^ [gap N]` | layout pass, runs after mount (F4) | domquery `boardlayout {arrange, gap}` in `<section>polish` |
| `% ruleset` | style pass; names an exported ruleset chain value | domquery `palettegenerate {ruleset}` in `<section>polish` |

Structural laws the parser enforces with positioned defects: sections are walled boxes, **ids live
inside the walls** (a label in a wall row punches it — flood evidence), every box carries exactly one
`[id]`, unstamped box = card, stamped box = leaf (holds no boxes), the root box is the board,
behaviour (fn/writer/anim/glyph/ruleset) is NEVER authored in the diagram — only referenced by
exported name, `;` and `"` variants stay reserved, and retired shapes (`<- x`, `x ->`, `#on`,
`@state`, `~style`, `%layout`, `+ button id …`) raise `WIRE_VOCAB` defects that name the replacement
token, because ascii wins every glyph collision.

### 3.3 Reading law: facts → hull → theory → commit (F15 for the whole sheet)

Nothing binds while the sheet streams. **The sensing itself is a character stream (2026-12-26
`WIRE-READER` task): every cell is positional information in ONE pass — a directive found at any column
runs to the next structural character (`|`/box-drawing verticals always end it; `!`/`:` only when
whitespace-preceded), the consumed span alone blanks, and the scan resumes AT the surviving wall — so
N directives per row are native and the old row-unit model is gone (contract: `docs/WIRE-READER.md`).**
Then `asciiwireplan` reads the clean grid through the drawing's own pipeline — `asciitokens`,
`asciikindsof`, `asciihealwalls` (the measure→wall repair, extracted from `asciiplan` so both paths
share it), `asciipartition`, `asciidepths`. `asciiwirehulls` converts the closed boxes into a TREE:
outermost boxes = sections, nested boxes = cards/leaves, siblings in reading order — that hull is the
correct analysis of the visualisation, and every later decision (directive host, measure owner,
portal scope, insert target) consults only the committed tree. Measures bind through the SAME
propose→score→LP-arbitrate engine as the drawing (`asciiproposals → asciitheory →
asciicommitreadings`); an unresolvable measure lands as `WIRE_MEASURE` beside every other defect
(one throw, all positioned, via `asciidiags`). The sheet is typed (F13): `asciitype` learned
`id route method event elementkind measurebind gapbind`, `ASCIIINTERFACES` gained
`wirebox wirecall wireportal wirereference`, and reference conformance (`) writer` naming an `fn`,
missing export, camelCase where the export is lowercase) is checked AT PLAN TIME against the live
ref registry — never deferred to runtime.

### 3.4 OpenAPI mapping rule

For a path `P` with operation `M`: `P M` names the `api` block's `route`/`method`; query/path/formData/
body parameter names and the `application/json` request schema become `mapping.payload` entries with
matching `inputs`; the 200/default response schema's fields become `mapping.response`/`outputs`.
`MAILPARSE` is closed (§1), so declared outputs must equal the response shape — and because that shape
comes from the spec, a mismatch is a refusal naming the route, the row, and the paths the spec DOES
declare. A fieldless response must be carried by `as name`; `as` on a fielded response is refused.

### 3.5 Live proof and one framework bug it exposed

`docs/example/wire/` runs the language end to end in Chromium: a board (`[loginform]`, `<420px>`,
`{260px}`) with a stamped button portal, a `$` fn ref, two `)` writer refs (one into a card, one with
`on`), a variable portal that fires from the fn's `ready` output (F19), `^` arrange that answers with
the engine's honest verdict and lands `display: grid` after mount, `%` palette from an exported
ruleset. Gates after: hello 0/0, fwcheck 0 page errors, compilegate 21/21, waveboot T6a/T6b,
v2requires missing 0, wire reading battery 24/24 (structure, refusals, theory-committed measures).

The example also caught a genuine `parser.js` defect: `processelement` compiled the resolved block but
built the execution wrapper from the RAW ref element — whose `outputs` are absent — so every
`makeblockref` that executed published NOTHING to the pipeline env (side effects ran, values died).
Fixed at the seam: `processelement` now calls `resolveblockref` first, so signature, properties and
wrapper all see the merged record, exactly as the ref-merge contract states.

### 3.6 Remaining edges

- Routes are validated against a `spec:` chain value — an app without an OpenAPI document can still use
  every other glyph; `(` lines refuse with the missing-input message.
- `&` requires the exported block to publish an `objectname` (a reference without an object to place is
  refused by name).
- Astro/kitchen migration to wire-authored sections is frontend work (G3), not framework.
