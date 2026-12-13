# [MODE: INSTRUCTIONS] | RUN: 1 | AGENTIC: NO
> STATUS: PREV: BLUEPRINTS | CURRENT: INSTRUCTIONS (file 1 of 14) | NEXT: EXECUTION (file 1)
> MODES AVAILABLE: ANALYSIS · FORMALIZATION · PROOF-GENERATION · REASONER · BLUEPRINTS · INSTRUCTIONS · EXECUTION · ATOMIC EXECUTION · ANALYSIS-REASONER-CYCLE · BLUEPRINT-EXECUTION-CYCLE (+ -AGENTIC)
> Context: PLAN_ANIMATION_BLOCKS.md §1 row 1, §3, §4; FORMAL §2.2, §2.4, §3.2, §3.3, §3.4
> Scope: file 1 — `js/factory/motionvocabulary.js`
> Target: shared-functions/pipelines
> Verifier: PASS (6 operations, each with its invariants and gates)

```
FILE        js/factory/motionvocabulary.js        PROPOSALS  P14, P17, P18, P19, P20
SUBTASK     S1                                   BUDGET     ≤ 700 lines (new file; baseline absent)
SPAN        whole file (new)
INVARIANTS  I5 (no CSS timing), C24 (≤1 000 lines, no comments), C25 (functional/declarative tables),
            C26 (compiles before consumption: this file validates nothing)
AUDITS      correctness (written bytes = authored bytes) · dataflow (top-level inventory, in order) ·
            contract (provides/consumes census, terminated tokens)
GATES       node --check · no comment tokens · line count ≤ 700
```

**Operations, in order.**

1. Author the frozen tables: `MOTIONKINDS` (8), `MOTIONCMDS` (7), `MOTIONCLOCKS` (3), `MOTIONEASINGS` (3),
   `MOTIONDEFAULTS` (7 keys, no `FRAMECADENCE`), `MOTIONDESUGARED`, `MOTIONNATIVE`, `MOTIONCOMMANDSPEC`
   (per command: `fields`, `interpolable`, `accumulable`, `attribute`).
2. Author the two membership predicates `MOTIONKIND`, `MOTIONCOMMAND`, and the two capability predicates
   `MOTIONROUTABLE`, `MOTIONACCUMULABLE` — each a table lookup, never a `switch`.
3. Author the pure math: `MOTIONMOD`, `MOTIONCLAMP`, `MOTIONNUMBER` and `MOTIONUNIT` (hand character scan,
   no regex, no `parseFloat`), `ANIMATIONEASE` (exactly three names), `ANIMATIONLERP`,
   `ANIMATIONINTERPOLATE`, `ANIMATIONPHASE`, `MOTIONSTEP`, `MOTIONFRAMEINDEX`, `MOTIONCLOCKREAD`.
4. Author the five AST constructors, each freezing its record and its arrays:
   `ASTTIMELINE`, `ASTSTATE`, `ASTCMD`, `ASTROUTE`, `ASTSTART`.
5. Author `MOTIONDESUGAR(KINDNAME, PROPS)` returning a frozen timeline for the five desugared kinds, and
   `null` for a native kind (the caller keeps the native path).
6. Close the file: read it whole, run `node --check`, count lines, scan for comment tokens, record the
   three audit rows in the ledger.

**Expected deltas (contract).** Provides 17 names: the 8 tables plus `MOTIONKIND`, `MOTIONCOMMAND`,
`MOTIONROUTABLE`, `MOTIONACCUMULABLE`, `ANIMATIONEASE`, `ANIMATIONLERP`, `ANIMATIONINTERPOLATE`,
`ANIMATIONPHASE`, `MOTIONSTEP`, `MOTIONFRAMEINDEX`, `MOTIONCLOCKREAD`, `ASTTIMELINE`, `ASTSTATE`, `ASTCMD`,
`ASTROUTE`, `ASTSTART`, `MOTIONDESUGAR`. Consumes 0. No caller exists yet, so the contract census records
"0 callers"; the bootloader row (file 8) and the compiler (file 3) are the callers it predicts.

**Predicted red at a later close.** None: adding a new file with no callers breaks no registry check.
