# FRAMEWORK — documentation index

> Project: **FRAMEWORK**
> Mechanisms provided by `./js/`. Consumed by the FRONTEND project (`./pipelines/`, `./appinit.js`).

## Documents

| File | Subject |
|---|---|
| `COMPILER-PIPELINE.md` | parsers, analysers and compilers: the chain from a declaration to a running element, the registration surface, the analyser gate, the output seam, and worked examples |
| `DESIGN-PHILOSOPHY.md` | the system's design and its reasons: the framework/frontend boundary, why there is no build step, purity, the env as the only channel, declarations as contracts, the invariants, what the design refuses |
| `AUTHORING-COOKBOOK.md` | worked examples for every block type and stage class, the env rules, the failure messages a user meets, and a pre-boot checklist |
| `SYSTEM-MAP.md` | the manifest as a table: all 74 entries, their layer, what each publishes, and which DEV document covers it |
| `DEV-KERNEL.md` | configuration, contracts, logging, string/property utilities, debug formatting, the transform set, closure consolidation, the maybe functor |
| `DEV-LANGUAGE.md` | the scanner, the parser and its free-identifier analysis, the nineteen type-system validators, and the function-block analyser gate |
| `DEV-DECLARATION.md` | the compiler, the pipeline/stage/block builders, the property bag, the block compilers, the theory passes, and the orchestration including the four stage classes |
| `DEV-COMPILERS.md` | the five type-specific compilers (containers, animation, legibility, layout, ASCII): one template, five instances |
| `DEV-DOMAINS.md` | the fourteen domain vocabularies — constants, colour, legibility, message types and registry, layout directives, panel heuristics, the reflective object, motion vocabulary and language, and the ASCII sheet and relation languages — one section each, in manifest order |
| `DEV-TRANSDUCERS.md` | the eleven elements that carry a value into a tree, ordered by data flow: detect, entry, blocks, convert, projection, canonical |
| `DEV-ACTORS-CORE.md` | the eight core actors: the mailbox, the executor, the scheduler and the dispatchers |
| `DEV-ACTORS-RENDER.md` | the sixteen render actors: the DOM producers, the transforms and the handler containers |
| `DECISIONS.md` | the eighteen choices a reader cannot recover from the code: what was chosen, the line that decides it, the alternative, and the cost |

## Reading paths

- **You are writing a pipeline** — `AUTHORING-COOKBOOK.md`, then `SYSTEM-MAP.md` when you need to know where a
  symbol lives.
- **You are extending the framework** — `SYSTEM-MAP.md`, then the `DEV-*.md` document for that layer, then
  `COMPILER-PIPELINE.md` for the chain those pieces belong to.
- **You are asking why** — `DESIGN-PHILOSOPHY.md`.

## Boundary

The FRAMEWORK tree owns: the rule walker; the DOMQUERY command surface; the colour
utilities; the block compiler, the analyser gate, the orchestration; the actor model, the
mailbox, the event dispatch; and the authoring disciplines for blocks, actors, consumers.

It does not own: the pipelines, stages and blocks declared by the frontend; the palettes,
styles and rule generators; the AST renderer. Where a framework document cites a frontend
module, it is a cross-reference, and the frontend owns that module's content.

## State of this set

The `docs/` directory was empty when the first three documents were written; every earlier document is absent and is
not indexed here. Each document in this table cites **source files and lines**, not other documents, so nothing here
points at a file that does not exist.

The DEV layer is complete as a document set: all eight layer documents the map assigns exist, and `DECISIONS.md`
carries the eighteen cross-layer choices. The four fixed axis labels are however **not yet uniform**, measured per
file: `DEV-ACTORS-CORE` 8 of each, `DEV-ACTORS-RENDER` 16, `DEV-TRANSDUCERS` 11, `DEV-DOMAINS` 14 sections (15 label
sets — one is named in its preamble), `DEV-KERNEL` 8, `DEV-COMPILERS` 5 — while `DEV-DECLARATION` carries **none** in
its 8 sections and `DEV-LANGUAGE` is uneven at 5 Surface / 3 Workings / 4 Contract / 5 Arguments across 4 sections.
Those two documents are complete in content and non-conforming in form; the repair is specified in
`INST_documentation-axis-labels.md` and is not executed.

`js/context.js` still has no manifest row and is therefore covered by no section; three manifest rows publish nothing
(`js/bootloader.js:156`, `:202`, `:223`) and one message name is declared twice (`:255`, `:269`). Those are properties
of the manifest, recorded in `SYSTEM-MAP.md`, not gaps in this set.


## Source tree

The framework source lives under `./js/`. These documents mirror the source's concerns and take every symbol's
home from the manifest in `./js/bootloader.js`.
