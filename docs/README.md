# FRAMEWORK — documentation index

> Project: **FRAMEWORK**
> Mechanisms provided by `./js/`.

## Documents

### USER documents — building an application on FRAMEWORK

Audience: the application designer/implementer who builds a web app on FRAMEWORK.

| File | Subject |
|---|---|
| `USER-APP-GUIDE.md` | what an APP is; the host page, the bootloader contract, the APPINIT host bootstrap, the application program, validators, API configuration, and the full stages-and-triggers reference — start here |
| `AUTHORING-COOKBOOK.md` | worked examples for every block type and stage class, the five trigger block types, the env rules, the failure messages a user meets, and a pre-boot checklist |

### DEV documents — the framework's internals

Audience: the framework developer who reads, extends or audits `js/`.

| File | Subject |
|---|---|
| `SYSTEM-MAP.md` | the manifest as a table: all 76 entries, their layer, what each publishes, and which DEV document covers it |
| `DESIGN-PHILOSOPHY.md` | the system's design and its reasons: the framework/frontend boundary, why there is no build step, purity, the env as the only channel, declarations as contracts, the invariants, what the design refuses |
| `COMPILER-PIPELINE.md` | parsers, analysers and compilers: the chain from a declaration to a running element, the registration surface, the analyser gate, the output seam, and worked examples |
| `DEV-KERNEL.md` | configuration, contracts, logging, string/property utilities, debug formatting, the transform set, closure consolidation, the maybe functor |
| `DEV-LANGUAGE.md` | the scanner, the parser and its free-identifier analysis, the nineteen type-system validators, and the function-block analyser gate |
| `DEV-DECLARATION.md` | the compiler, the pipeline/stage/block builders, the property bag, the block compilers, the theory passes, and the orchestration including the four stage classes |
| `DEV-COMPILERS.md` | the six type-specific compilers (containers, animation, legibility, layout, ASCII, trigger blocks): one template, six instances |
| `DEV-STAGES.md` | stages and the stage classes, the five trigger block types, and the trigger runtime end to end: slice state, observers, registry, timers, element binding, payload table, release command, failure surfaces |
| `DEV-DOMAINS.md` | the fifteen domain vocabularies — constants, colour, legibility, message types and registry, layout directives, panel heuristics, the reflective object, motion vocabulary and language, the block vocabulary exposition, and the ASCII sheet and relation languages — one section each, in manifest order |
| `DEV-TRANSDUCERS.md` | the eleven elements that carry a value into a tree, ordered by data flow: detect, entry, blocks, convert, projection, canonical |
| `DEV-ACTORS-CORE.md` | the eight core actors: the mailbox, the executor, the scheduler and the dispatchers |
| `DEV-ACTORS-RENDER.md` | the sixteen render actors: the DOM producers, the transforms and the handler containers |
| `DEV-BOOTSTRAP.md` | the bootloader, the boot handshake, the trigger path, and the host/APPINIT boundary: manifest rows, boot gates, `bootpipeline`, and the DOM-event / relayout / actor-hook triggers |
| `DEV-COMMUNICATION.md` | the actor message system end to end: envelope, message types, registry, consumers, routing, delivery, handlers, reply, and the message catalogue |
| `DECISIONS.md` | the eighteen choices a reader cannot recover from the code: what was chosen, the line that decides it, the alternative, and the cost |

## Reading paths

- **USER — implementing an application** — `USER-APP-GUIDE.md` (from scratch: host page, bootloader, APPINIT), then `AUTHORING-COOKBOOK.md` for block and stage examples.
- **DEV — extending or auditing the framework** — `SYSTEM-MAP.md`, then the `DEV-*.md` document for the layer (`DEV-STAGES.md` for stages and the trigger runtime), `DEV-COMMUNICATION.md` for actors/messages, and `COMPILER-PIPELINE.md` for the compile chain.

## Boundary

The FRAMEWORK tree owns: the rule walker; the DOMQUERY command surface; the colour
utilities; the block compiler, the analyser gate, the orchestration; the actor model, the
mailbox, the event dispatch; and the authoring disciplines for blocks, actors, consumers.

It does not own: the pipelines, stages and blocks declared by the frontend; the palettes,
styles and rule generators; the AST renderer. Where a framework document cites a frontend
module, it is a cross-reference, and the frontend owns that module's content.

FRAMEWORK provides libraries; it is not an application. An application is the host page (`index.html`), the host bootstrap (`appinit.js`) and the user's programs, with the bootloader (`js/bootloader.js`) loading FRAMEWORK — see `USER-APP-GUIDE.md` and the host contract in `DEV-BOOTSTRAP.md`.

Framework-level names in `js/` and in this documentation set are domain-neutral: a single application's name or prefix (for example `KIS`, which is one domain) belongs to that application's tree, not to FRAMEWORK globals, configuration keys or documents; host configuration is declared under neutral keys (`window.__API_CONFIG__`, `window.__FRAMEWORK_DEBUG*`).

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

Two documents are outside the layer map: `DEV-BOOTSTRAP.md`, a ninth DEV document covering `js/bootloader.js` (the loader, which is not a manifest row), and `DEV-COMMUNICATION.md`, the cross-layer actor-message document. The USER audience is served by `USER-APP-GUIDE.md` and `AUTHORING-COOKBOOK.md`; both are indexed above, and `USER-APP-GUIDE.md` is the entry point for an application implementer.

`js/context.js` still has no manifest row and is therefore covered by no section; three manifest rows publish nothing
(`js/bootloader.js:156`, `:202`, `:223`) and one message name is declared twice (`:255`, `:269`). Those are properties
of the manifest, recorded in `SYSTEM-MAP.md`, not gaps in this set.


## Source tree

The framework source lives under `./js/`. These documents mirror the source's concerns and take every symbol's
home from the manifest in `./js/bootloader.js`.
