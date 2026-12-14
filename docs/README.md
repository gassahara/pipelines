# FRAMEWORK — documentation index

> Project: **FRAMEWORK**
> Mechanisms provided by `./js/`. Consumed by the FRONTEND project (`./pipelines/`, `./appinit.js`).

## Documents

| File | Subject |
|---|---|
| `COMPILER-PIPELINE.md` | parsers, analysers and compilers: the chain from a declaration to a running element, the registration surface, the analyser gate, the output seam, and worked examples |
| `DESIGN-PHILOSOPHY.md` | the system's design and its reasons: the framework/frontend boundary, why there is no build step, purity, the env as the only channel, declarations as contracts, the invariants, what the design refuses |
| `AUTHORING-COOKBOOK.md` | worked examples for every block type and stage class, the env rules, the failure messages a user meets, and a pre-boot checklist |

## Boundary

The FRAMEWORK tree owns: the rule walker; the DOMQUERY command surface; the colour
utilities; the block compiler, the analyser gate, the orchestration; the actor model, the
mailbox, the event dispatch; and the authoring disciplines for blocks, actors, consumers.

It does not own: the pipelines, stages and blocks declared by the frontend; the palettes,
styles and rule generators; the AST renderer. Where a framework document cites a frontend
module, it is a cross-reference, and the frontend owns that module's content.

## State of this set

The `docs/` directory was empty when this set was written; every earlier document is absent and is not indexed
here. Each document in this table cites **source files and lines**, not other documents, so nothing here points at
a file that does not exist.

## Source tree

The framework source lives under `./js/`. These documents mirror the source's concerns and take every symbol's
home from the manifest in `./js/bootloader.js`.
