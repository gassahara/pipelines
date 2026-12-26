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

`compileblock` (parser.js:3917) is the hinge. In order it: `resolveblockref` → `strictrefonly` check →
interface lookup `constants.interfaces[block.type]` → `validateblockparams` → optional `iface.analyze` →
`iface.compile(block, id, {inputs, outputs}, inherited, options)` → `wrapcompiledfn(compiled, kind, id)`
once (skipped when `iface.sync`).

So a block type is only a **message-orchestration recipe**: compilers return a raw `(env)` function that
builds a payload and routes it via `DOMAINSEND`/`sendandawait` to `ACTORFORTYPE(type)`
(core.js:984 `DISPATCHTOACTOOR` → `DISPATCHPROJECT` → `DISPATCHPUBLISH`/`DISPATCHRESPOND`,
core.js:942/956/962). Compilers never touch the DOM; only `actors/*` handlers do. Blocks that return a
non-object yield no response at all (core.js:942) — which is how the earlier "returned string" surfaced.

Two facts here matter for everything below:

1. **Reuse is a judgement, not a default.** `registerref`/`getref`/`makeblockref`/`makestageref`
   (parser.js:3441-3478) save a BLOCK/STAGE by name, and `resolveblockref` (`:3999`) merges the saved value with
   the referencing block's overrides (`id`, `inputs`, `outputs`, attrs, and `behaviour` only if the referrer
   supplies a function). An unregistered name falls back to `window[block.ref]` (`:4036`), so a ref is also a
   global lookup. `docs/PIPELINE-AUTHORING.md` asks for blocks written at their sites instead; both are legal, and
   `docs/example/` needs neither.
2. **Inline behaviour is legal; `fn:` is not.** `strictrefonly` throws `[compileblock] P5 violation`
   only for the legacy inline `fn:` property (3922-3928). `makeblock(id, type, behaviour, attrs)`
   (3494) takes a behaviour function directly, and docs/BLOCK-DISCIPLINE.md documents the arms
   (`fn`/`writer` → `(inputs, deps, properties)`; `io` → `(inputs, env)`).

Requirement F9 (no factories / no dep-function bypass) follows from (1)+(2): work belongs in a block
body, and *reuse* belongs in the ref registry — not in module-global functions handed through `deps:`.

## 1 What is available to emit (read from source and docs)

- **Block types** (docs/BLOCK-DISCIPLINE.md, confirmed against registrations): `fn`, `io`,
  `writer`, `domquery`, `api`, `fetch`, `wait`, `loader`, `crypto`, `captureerror`,
  `theory`, `assertion`, `fnencapsulation`, `board`, `modal`, `makecard`, `maketext`, `maketitle`,
  `makebutton`, `makelabel`, `makeinput`, `makeselect`, `makeanimation`, `insertelement`, `asciilayout`,
  `layoutrectify`, `legibilityaudit`, `relayout`, plus the six triggers and the style/layout optimizers.
  The `panel`/`pane`/`modalpanel`/`modalform`/`paneanimation`/`modalanimation`/`animationupdate` kinds this
  document once listed were retired 2026-12-25 (`docs/FILEMAP.md` §3).
  - **Doc error fixed:** the spelling is **`asciilayout`** (`objectblock('asciilayout', …)`).
- **DOMQUERYCOMMANDS** — 42 keys listed in docs/BLOCK-DISCIPLINE.md, each
  with its own `BLOCKPROPS`; a command rejects properties outside that set, and rules/axes must resolve
  to **arrays** (`[MAILACTOR] Message validation failed … KIND at RULES … expected array`).
- **Messages are closed.** `MAILPARSE` (core.js:412-483) rejects undeclared keys at top level except
  `MESSAGEENVELOPEKEYS`; `objecttype()` is closed (core.js:176). Any new message type must declare every
  field it carries — directly relevant to a new `wire` block/compiler.
- **Writer transformers** (docs/TRANSFORMATIONS.md): a set is `{element:'WRITER_TRANSFORMER_SET', order:
  [...], rules: {name: {name, scope:'root'|'tree', match, transform, path?}}}` with registry ops
  make/replace/wrap/add/remove/merge/get/set/update/reset, defaults `enclosingdiv`, `nestedlist`,
  `innerdivs`. Containers take `transformers` in the spec; writers merge with the active set.
- **ASCII language** (js/factory/ascii.js, read as the pure layer): `ASCIIWALLS`/`ASCIIWALLFAMILIES`,
  `asciigrid`, `asciiregion`, `asciipartition`, `asciidepths`, `asciiringof`, `asciichainof`,
  `asciirectof`, `asciirules`, `asciibounds`, `asciiplan`, `asciiplace`, `asciiids`, plus the relations
  grammar (`relrules`, `relbands`, `relgap`, `relwidth`, `relsamewidth`, `relordered`). Zero load-time
  dependencies — it is a language, not an orchestrator. `compileasciilayoutblock` (parser.js:8360) is the
  orchestration seam: subject → `ASCIICENSUSOF` → `ASCIIOBJECTS` → `asciiplan/asciiplace` → `relrelate` →
  `ASCIILAID` → `ASCIIBIND`.
- **Ordering rule** (docs/ASCII-LAYOUT.md:34): *"A writer product must exist before ascilayout with id:
  (its live children are the census)."* Layout therefore always follows the writer, per ledger state.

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
3. **S3 — split the big rows by capability.** `parser.js` is ~6.4k lines holding the scanner, the
   declaration builders, `compileblock`, all compiler families, the optimizers grammar and the trigger
   compilers; the empty `blocks/ constants/ nodes/ fundamental/ renderers/ functorial/
   factory/definitions/` directories are the scaffold the docs already name. Splitting along those seams
   lets a pipeline load only the families it uses — but each new row must then carry a real
   `requires`/`provides` pair or S1's own gate fails, so this must be done one family at a time.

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

### 3.2 Grammar sketch (proposal, to be pinned while reading parser.js)

Directive lines beside the existing label/wall vocabulary; every directive must compile to one of the
**43 block types** (the `interfaces` table of `makecompilerconstants`: the fourteen base types plus the
twenty-nine registered by `objectblock`/`bothblock`/`optimizerblock`/`blockinterface` — composition,
triggers, layout, optimizers; roster in `docs/FILEMAP.md` §4) or the **42** domquery commands from §1, and
nothing else:

| glyph line | compiles to | notes |
|---|---|---|
| `[place]` | region label (as today) | must match a censused element id |
| `<- /v1/health` | `api`/`fetch` block | route + method + `mapping.payload` taken from the OpenAPI path |
| `-> computeHouses` | `writer` (transduce) into that region | response keys → outputs; `transformers` per §1 |
| `#on sitesubmit.click` | stage `trigger: triggerelement` | `sourceid` must equal an id a writer emitted (docs/PIPELINE-AUTHORING.md:24) |
| `@state surface=document` | stage `trigger: triggervalue` | the **ledger permutation** gate; interval required, timeout optional |
| `%layout` | `asciilayout` after the section's writers, then `rewritestyleattrs` | honours ASCII-LAYOUT.md:34 |
| `~style night` | `styleoptimize`/`legibilityaudit`/`correct*` chain | rules and axes are **arrays** (§1) |

Each enclosed region is therefore one section = trigger + api/fetch + writer + post-writer layout +
styler chain, and **one variant per `@state`** — which is the ledger-permutation requirement (F5) made
structural rather than hand-wired.

### 3.3 OpenAPI mapping rule

For a path `P` with response schema `R`: `P` names the `api` block's `route`, `R`'s field names become
the `mapping.payload`/`mapping.query` entries, and the diagram label that claims `P` is the element the
response is written into. Because `MAILPARSE` is closed (§1), the generated block's declared `outputs`
must match the response shape exactly — the spec is what makes that checkable, and the mismatch is a
compile-time refusal rather than a runtime mystery.

### 3.4 Prerequisites before writing any of it

1. Read `parser.js` in full (scanner → declaration builders → interfaces/`blockparams` → compiler table →
   triggers → optimizers grammar) so `wire` slots into the real registry rather than an imagined one.
2. Read `docs/DOMQUERY-COMMANDS.md` and `docs/BLOCK-CONTRACTS.md` Parts A-E for the exact 42 command
   contracts and output type grammar to emit.
3. Fix the stale doc surface discovered this pass: `ascilayout` → `asciilayout`; DEV-COMPILERS'
   `js/factory/*.js` paths (fnblock, blockcompilersblocks, blockcompilers, blockcompilerstriggers) point
   at files removed by `92543df` — the compilers live in `parser.js`; README's contradictory
   "NOT PRESENT" vs "now exist" rows for the same documents.
4. Keep the F9 rule visible: generated reuse goes through the **ref registry**, never through new
   module-global helper functions, and new code stays loop-free and inside the ≤1000-line file limit.
