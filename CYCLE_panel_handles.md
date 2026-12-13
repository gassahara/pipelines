# CYCLE — panel handles and reflective objects

Operating instructions for this run. One document; every iteration reads it beside the ledger.

## 1 WHO WRITES WHAT

| mode | writes | never writes |
|---|---|---|
| BLUEPRINTS | `PLAN_*` | source, scripts |
| INSTRUCTIONS | `INST_*` — one file's operation spec | source, scripts |
| EXECUTION | the change itself plus its gates | proposals, plans, a second instruction |

## 2 PER FILE

```
BLUEPRINTS  roster row: budget, subtask, invariants, dependencies
   ↓
INSTRUCTIONS  operations in order, exact names, exact refusals
   ↓
EXECUTION   apply → node --check → sha256sum → three audits (below)
   ↓
LEDGER      row appended, then the next file
```

## 3 THE THREE AUDITS — MANDATORY, EVERY FILE

1. **Correctness verification** — the change is on disk as intended: `node --check` green, the write verified,
   `sha256sum` recorded. A new file must also be reachable in `js/bootloader.js`'s manifest before the cycle
   closes (checked at row 8, recorded per row).
2. **Dataflow audit** — the file's top-level declaration inventory, read from the file as it stands: names in
   order, each declaration's consumers, and every consumed global traced to a provider that loads earlier or to
   an already-verified global. **A name consumed and provided by nothing is a deviation, not a discovery.**
3. **Contract verification** — what the file provides (names, exact spelling) against what its consumers
   declare; what it consumes against what is provided; no duplicate provides; no provide that shadows an
   existing global; refusal strings matched against `ANALYSIS_PANEL_SPEC.md` §3/§5 verbatim.

## 4 GATES, IN THIS ORDER

```
node --check <file>        syntax
read the file whole        inventory, tokens, no `document.` in a compiler, no CSS timing literal
sha256sum <file>           before → after recorded
manifest reachability      row 8 for new files; recorded in each row's note
```

No `wc`, no `awk`, no `grep`, no `sed`: the inventory comes from reading. `node --check` and `sha256sum` are gates,
not censuses.

## 5 DEVIATIONS

A resolvable deviation is repaired inside the cycle and recorded as a numbered row with the file, the span and
what was re-run. It is **not** a halt. Only three things halt: an unrecoverable error, a decision the artefacts
do not settle, and completion.

## 6 FILE STATE

| # | file | budget | state |
|---|---|---|---|
| 1 | `js/factory/panelheuristics.js` | 700 | open |
| 2 | `js/factory/reflectiveobject.js` | 700 | open |
| 3 | `js/factory/blockcompilerscontainers.js` | 400 | open |
| 4 | `js/actors/renderactorhandlercontainers.js` | 900 | open |
| 5 | `js/factory/blockcompilersanimation.js` | 400 | open |
| 6 | `js/actors/renderactorhandleranimation.js` | 700 | open |
| 7 | `js/messageregistry.js`, `js/actors/renderactor.js` | in place | open |
| 8 | `js/bootloader.js` | in place | open |
| 9 | `docs/PANEL-BLOCKS.md` | — | open |
| 10 | `docs/REFLECTIVE-OBJECTS.md` | — | open |
| 11-14 | five updated documents + README | in place | open |

## 6 FILE STATE — closed

| # | file | state |
|---|---|---|
| 1 | `js/factory/panelheuristics.js` | closed · `a49eff96…722` · 27 declarations, pure |
| 2 | `js/factory/reflectiveobject.js` | closed · `076a65d0…b50` · 20 declarations |
| 3 | `js/factory/blockcompilerscontainers.js` | closed · `29d9b25f…6fb` · no `document.` |
| 4 | `js/actors/renderactorhandlercontainers.js` | closed · `afaaa471…114` · `PANELEDIT`/`GETLAYOUT`/`MODALPANEL` |
| 5 | `js/factory/blockcompilersanimation.js` | closed · `69ed16d2…b99` · additive |
| 6 | `js/actors/renderactorhandleranimation.js` | closed · `19147cfa…0ef` · surface via `PANEBUILD` |
| 7 | `js/messageregistry.js`, `js/actors/renderactor.js` | closed · `e8e2b164…7af`, `54ee05b7…815` |
| 8 | `js/bootloader.js` | closed · `36fbcf46…b2d` · 73 entries, order verified |
| 9 | `docs/PANEL-BLOCKS.md` | closed · `4fccd4c7…9c9` |
| 10 | `docs/REFLECTIVE-OBJECTS.md` | closed · `3f7b3de3…a47` |
| 11-14 | six updated documents + README | closed in place |

## 7 THE NEXT ACT

None in this cycle: every row of `PLAN_PANEL_BLOCKS.md` §1 is closed and each carried its three audits —
correctness, dataflow, contract. Deviations D-1 … D-15 are repaired or recorded.

## 8 LEDGER

`LEDGER_panels.md`, ten columns, appended by the iteration that just ran.
