# Pipelines

Pipelines is an experimental, browser-only frontend framework for building applications from
explicitly contracted **blocks**, **stages**, **triggers** and **actors**. Instead of hiding
behaviour inside component state or a build pipeline, an application is assembled as staged
pipelines of plain functions with declared inputs, dependencies and outputs.

The project explores a strict alternative to conventional frontend architecture: no modules, no
build step and no object-oriented application state. The framework is written as flat-global
JavaScript libraries and boots through one explicit entry point, `bootapplication(...)`.

## Why it exists

Modern frontend code often makes data flow, side effects and startup order difficult to inspect.
Pipelines makes those concerns part of the program structure:

- **Explicit contracts** — blocks declare what they consume, depend on and produce.
- **Staged execution** — application behaviour is organised into stages rather than scattered
  event handlers.
- **Trigger-driven flow** — DOM, window, location, viewport and time events enter the system
  through typed trigger blocks.
- **Deterministic boot** — the bootloader validates the host descriptor, loads front modules in
  sequence, checks the root program and reports structured startup failures.
- **Validation and diagnostics** — compilation and contract checks are designed to fail early
  with precise messages instead of silently accepting malformed programs.
- **Actor-style communication** — larger applications can coordinate rendering, API access and
  domain behaviour through mailbox-based actors.

## Architecture at a glance

| Layer | Responsibility |
|---|---|
| Bootloader | Validates the application descriptor, loads modules and starts the root program |
| Parser and compilers | Analyse pipeline declarations and compile blocks under a common contract |
| Blocks and stages | Represent computation, I/O, rendering, forms, layout, animation and API access |
| Triggers | Convert browser events and timers into explicit pipeline entry points |
| Actors | Coordinate long-lived behaviour and message-based communication |
| Documentation | Defines the user contract, developer contracts and design invariants |

The main implementation lives in [`js/`](js/), with the bootloader in
[`js/bootloader.js`](js/bootloader.js), the parser in [`js/parser.js`](js/parser.js), and the
core runtime in [`js/core.js`](js/core.js).

## Integration sketch

A host page loads the bootloader and then describes the application explicitly:

```html
<script src="js/bootloader.js"></script>
<script>
  bootapplication({
    dependencies: [
      { src: 'pipelines/appview.js', provides: ['appview'] },
      { src: 'pipelines/app.js', provides: ['appprogram', 'appprobe'],
        requires: ['appview'], entry: 'appprogram' }
    ],
    label: 'example frontend'
  });
</script>
```

The framework itself loads by a static schedule (`frameworkschedule` in `js/bootloader.js`, generated
from `tools/dependencymap.js`): one deferred chain, fetched concurrently, executed in schedule order,
each file's declarations verified at its own load event. A descriptor may still use the legacy witness
keys (`rootpipelinefile`, `rootpipelineinitname`, `rootpipelineprobename`, `frontmodules[].testname`);
the two shapes never mix.

This is an integration sketch, not a complete standalone example. The authoritative host and
boot contract is documented in [`docs/USER-APP-GUIDE.md`](docs/USER-APP-GUIDE.md).

## Documentation map

Start here depending on what you want to understand:

- **Build an application:** [`docs/USER-APP-GUIDE.md`](docs/USER-APP-GUIDE.md)
- **Author pipelines and blocks:** [`docs/PIPELINE-AUTHORING.md`](docs/PIPELINE-AUTHORING.md)
- **Understand the design:** [`docs/DESIGN-PHILOSOPHY.md`](docs/DESIGN-PHILOSOPHY.md)
- **Navigate every document:** [`docs/README.md`](docs/README.md)
- **Work on the framework internals:** the `docs/DEV-*.md` documents, beginning with
  [`docs/DEV-BOOTSTRAP.md`](docs/DEV-BOOTSTRAP.md)
- **Use Node-side framework tools:** [`docs/TOOLS.md`](docs/TOOLS.md)

The detailed technical contracts intentionally live in the `DEV` and `USER` documents. This
README is the overview and entry point.

## Project status

Pipelines is an active framework/research project. The user-facing boot contract and design
philosophy are documented as current; several internal developer documents are still marked for
audit against the source. Treat the source code as authoritative for behaviour.

## Fork / contact

Want to fork Pipelines? You're welcome to. Questions, ideas, or a line about the project:
drop me a line through GitHub.

- Project: https://github.com/gassahara/pipelines
- https://www.stykalabria.site/
