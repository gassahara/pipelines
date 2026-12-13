# ANALYSIS — CLEANUP: the GETLAYOUT collision and what else is stale

Status: analysis. No source edited, nothing executed. One artefact, disposable after the cleanup cycle.

---

## 1 THE CRASH, EXACTLY

```
Uncaught Error: [REGISTERMESSAGETYPE] conflicting re-registration for GETLAYOUT
    REGISTERMESSAGETYPE js/messagetypes.js:179
    js/actors/renderactorhandlercontainers.js:510
```

`GETLAYOUT` was already a core render command:

| site | declaration |
|---|---|
| `js/actors/renderactorhandlerqueries.js:13` | `messagetype('GETLAYOUT', { ID: stringtype() })`, registered at `:32`, handler `RENDERHANDLER_GETLAYOUT` at `:72` returning `OFFSETWIDTH/OFFSETHEIGHT/SCROLLWIDTH/CLIENTWIDTH…` |
| `js/actors/renderactorhandlercontainers.js:489` | `messagetype('GETLAYOUT', { ID, KIND?, ACTION?, RESERVE? })`, registered at `:510` ← **the throw** |

Two payloads, one name. `messagetypes.js:179` refuses the second, and because the throw happens at load, **everything
after line 510 in the containers handler never executes**. That is the part that matters: `PANELMEASURETYPE` is
declared and registered at `:721-740`, and `PANELBUILD`/`PANEBUILD`/`MODALFORM`/`PANELEDIT` registrations sit after
it. So the failure is not "panels read oddly" — the entire containers command surface is absent from the actor, and
every panel, pane and content-modal build in every pipeline is dead. The published page is broken by one line that I
added.

Second defect in the same file, latent behind the first: `:998` registers `GETLAYOUTTYPE` with a second handler, so
even had the type registered, `GETLAYOUT` would have two handlers and the last would silently win.

## 2 WHY THE STATIC AUDIT DID NOT CATCH IT

Each file declares a **file-local** variable for its type. `queries` has `GETLAYOUTTYPE`, `containers` has its own
`GETLAYOUTTYPE`, and nothing in either file is wrong on its own. The collision exists only in the registry, at load
time, as a string comparison inside `REGISTERMESSAGETYPE`.

The checks I ran in the last cycle — no `document.` in the compiler, no measurement member, promise chain present —
are all *intra-file* checks. This defect is *inter-file*, and the class needs a census, not a lint. A census is
cheap: 134 rows, one read, and it is now done (§3).

## 3 THE PATTERN, NOT THE ACCIDENT

The message namespace already contained a complete layout command family:

| existing | file | semantics |
|---|---|---|
| `GETLAYOUT` | `renderactorhandlerqueries.js:13` | read an element's metrics |
| `PANELAYOUT` | `renderactorhandlerlayout.js:50` | a panel layout pass |
| `SETLAYOUT` | `renderactorhandlersetters.js:50` | write a layout |
| `RELAYOUT` | `renderactorrelayout.js:595` | re-run layout |

My panel feature invented a parallel set: `GETLAYOUT` (name hijack), `PANELEDIT { ACTION:'LAYOUT' }` (a second
`PANELAYOUT`), `LAYOUT` apply (a second `SETLAYOUT`), and a `relayout` verb (a second `RELAYOUT`). One collision was
guaranteed by that design; it happened to be the one that throws first.

**Rule that follows, and is the real product of this document:** a new block family may add commands, but it may not
re-use a name, and it may not re-implement a command whose semantics already exist. Before adding a family, census
`messagetype('…')` across `js/` and read the four layout commands it will sit beside.

## 4 OTHER DUPLICATES FOUND BY THE CENSUS

| finding | site | class |
|---|---|---|
| `GETLAYOUT` declared twice | `queries:13` + `containers:489` | **fatal** (fixed by X-1…X-3) |
| `GETLAYOUT` handler registered twice | `queries:136` + `containers:998` | fatal-if-reached, same root |
| `MARKBOOTTYPE` declared twice in one file | `hypervisoractor.js:40` `{BOOLEAN?}` then `:43` `{BOOT}` | **silent**: the second assignment wins, so `BOOLEAN` is registered nowhere and `BOOT` is required where callers send `BOOLEAN` — a spec that contradicts its own call sites |
| `.fuse_hidden0074fd1700000203` | `js/actors/` | leftover from an interrupted write; a phantom file in the source tree |
| `.fuse_hidden007000390000020b` | `js/factory/` | same |

134 message types across 18 files; those are the duplicates. Everything else in the census is unique.

## 5 ARTEFACT INVENTORY

Already gone — the root governance documents (`ANALYSIS_PANEL_*`, `FORMAL_*`, `PROOF_*`, `REASONED_*`, `LEDGER_*`,
`PLAN_*`, `CYCLE_*`, `INST_*`, `TRACE_*`) are no longer in the tree. Confirmed by census: the only `*.md` under the
project are the seventeen in `docs/`. Nothing was lost that the code and `docs/` do not already carry.

Still present and wanted:

| artefact | state |
|---|---|
| `docs/PANEL-BLOCKS.md` | §14 "The round protocol, as built" at `:247`, §15 examples at `:291` — the surviving specification |
| `docs/DOMQUERY-COMMANDS.md` | `PANELMEASURE` row added, `GETLAYOUT` described — **now wrong**, because it presents `GETLAYOUT` as a panel command |
| `docs/ANIMATION-BLOCKS.md`, `docs/REFLECTIVE-OBJECTS.md`, `docs/ASCII-LAYOUT.md`, others | intact |

Stale in concept, though present: the tracked governance files are gone but their **claims** survive inside
`docs/PANEL-BLOCKS.md` §14 — notably "`settle` is never null" and "≤ 12 messages per build", both of which are true
of the code as written but **unreachable**, because the containers handler never loads. Documentation of a feature
that cannot boot is the most dangerous kind: it reads as a working contract.

## 6 CLEANUP ROSTER

Ordered so the page boots first, then the duplicates, then the documents.

| # | action | site |
|---|---|---|
| X-1 | delete the `GETLAYOUTTYPE` declaration from the containers handler | `renderactorhandlercontainers.js:489-494` |
| X-2 | delete `REGISTERMESSAGETYPE(GETLAYOUTTYPE)` | `:510` |
| X-3 | delete the containers `RENDERHANDLER_GETLAYOUT` and its registration; the panel read is `PANELMEASURE` only | `:743-…`, `:998-999` |
| X-4 | rewrite the `PANELEDIT` `LAYOUT`/`OPTIONS` branch to call the panel read internally instead of `RENDERHANDLER_GETLAYOUT` | `:792` |
| X-5 | map the object's `reflect()` and the compiler's `getlayout` to `PANELMEASURE` | `reflectiveobject.js:398`, `blockcompilerscontainers.js:102` |
| X-6 | reconcile the duplicated `MARKBOOTTYPE`: one declaration, `{ BOOT?, BOOLEAN? }`, both optional, and a read of its two call sites to choose which one is authoritative | `hypervisoractor.js:40-45` |
| X-7 | delete the two `.fuse_hidden*` files | `js/actors/`, `js/factory/` |
| X-8 | correct `docs/DOMQUERY-COMMANDS.md` §12: `GETLAYOUT` is the element-metrics query, `PANELMEASURE` is the panel read, `PANELEDIT` never reads | doc |
| X-9 | add the census as a standing gate: one declaration per message name, checked before any cycle closes | new gate |

X-6 is not required for the page to boot, but it is the same defect class and it is silent, which makes it worse than
the loud one.

## 7 WHAT I GOT WRONG, IN ONE SENTENCE EACH

- I reused a core command's name for a new meaning, and the registry found it, not my audit.
- I built a parallel layout family next to four existing commands instead of reading them first.
- I reported "six code files parse, exit 0" as correctness, when parsing cannot see a namespace collision — the
  gate was real but answered a weaker question than the one that mattered.
- I wrote a documentation page describing a protocol whose commands could not register.

The next cycle's first row is X-1, and its acceptance test is the page reaching `ACTIVATEACTORS` without an
exception — not a parse check.
