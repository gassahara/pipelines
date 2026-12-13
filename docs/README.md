# FRAMEWORK — documentation index

> Project: **FRAMEWORK**
> Mechanisms provided by `./js/`. Consumed by the FRONTEND project
> (`./pipelines/`, `./appinit.js`).

## Documents

| File | Subject |
|---|---|
| `STYLE-WALKER.md` | rule walker; shapes; plan/apply; memoization; `stylefn` |
| `DOMQUERY-COMMANDS.md` | complete DOMQUERY command catalogue |
| `COLOR-UTILITIES.md` | `colorcore`, `colorharmony`, `colorcontrast`, `colorpalettes` |
| `PIPELINE-AUTHORING.md` | pipelines, stages, blocks; `deps` discipline; KLEISLI |
| `ANALYSERS.md` | block analyser gate; dep-read symmetry limitation |
| `ACTOR-MODEL.md` | dispatch, mailbox, broadcast, event isolation, cancellation |
| `BLOCK-DISCIPLINE.md` | code requirements and style per block type |
| `LAYOUT-BLOCKS.md` | `layoutrectify` and `legibilityaudit`; the census protocol; the rule schema |
| `ASCII-LAYOUT.md` | `asciilayout`: the design grammar, enclosure by connectivity, the plan, the relation set |
| `ANIMATION-BLOCKS.md` | `modalanimation`, `paneanimation`, `animationupdate`: lines as objects, the polled condition, the animation object, the starter, the motion vocabulary |
| `PANEL-BLOCKS.md` | `panelcontainer`, `panecontainer`, `modalpanel`: properties, the object, verbs, the `h2` heuristics, convergence, the removal guard, 20 examples |
| `REFLECTIVE-OBJECTS.md` | the object contract shared by every producing block: members, verbs as one message, `describe()`, phases, what a snapshot loses |
| `ACTOR-DISCIPLINE.md` | authoring an actor: registration, state, handlers, style |
| `CONSUMER-DISCIPLINE.md` | authoring a consumer: lifecycle, shapes, style |
| `framework-dev-ref.md` | internal construction: pipelines, stages, blocks, messages, actors, element compilation |
| `framework-user-ref.md` | using each construct from a pipeline program |
| `README.md` | this index: the document set, the ownership boundary, the source tree |

## Boundary

The FRAMEWORK tree owns: the rule walker; the DOMQUERY command surface;
the colour utilities; the block compiler, the analyser gate, the
orchestration; the actor model, the mailbox, the event dispatch; and the
authoring disciplines for blocks, actors, consumers.

It does not own: the pipelines, stages, and blocks declared by the
frontend; the palettes, styles, and rule generators; the AST renderer.
Where a framework document cites a frontend module, it is a
cross-reference; the frontend document at `../pipelines/docs/` owns that
module's content.

## Source tree

The framework source lives under `./js/`. The docs under `./docs/`
mirror the source's concerns.
