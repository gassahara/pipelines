# [MODE: INSTRUCTIONS] | RUN: 1 | AGENTIC: NO
> STATUS: PREV: FILE 1 EXECUTION | CURRENT: FILE 2 INSTRUCTIONS → FILE 2 EXECUTION | NEXT: FILE 3 INSTRUCTIONS
> MODES AVAILABLE: ANALYSIS · FORMALIZATION · PROOF-GENERATION · REASONER · BLUEPRINTS · INSTRUCTIONS · EXECUTION · ATOMIC EXECUTION · ANALYSIS-REASONER-CYCLE · BLUEPRINT-EXECUTION-CYCLE (+ -AGENTIC)
> Cycle: BLUEPRINT-EXECUTION-CYCLE · step FILE 2 of 14
> Context: PLAN §1 row 2; FORMAL §2.2, §3.1-§3.2; file 1 read whole (309 lines, 30 declarations)
> Scope: `js/factory/motionlanguage.js`
> Verifier: PASS (5 operations; contract delta predicted against file 1's measured 30 names)

```
FILE        js/factory/motionlanguage.js        PROPOSALS  P21, P2, P3, P19, P20
SUBTASK     S2                                  BUDGET     ≤ 900 lines (new file)
SPAN        whole file (new)
INVARIANTS  C25 (functional/recursive/declarative), C26 (no validation downstream of this file),
            C24 (≤1 000 lines, no comments), I7 (no document, no selector)
CONSUMES    MOTIONCLOCKS·MOTIONEASINGS·MOTIONCMDS·MOTIONKINDS·MOTIONDEFAULTS·MOTIONDESUGAR·
            MOTIONNATIVE·MOTIONROUTABLE·MOTIONACCUMULABLE·ASTTIMELINE·ASTSTATE·ASTCMD·ASTROUTE·ASTSTART
AUDITS      correctness (bytes) · dataflow (top-level inventory in order) · contract (terminated tokens)
GATES       node --check · read_file total_lines ≤ 900 · no comment tokens (by reading) · suite at file 4
```

**Operations, in order.**

1. Diagnostic union: `MOTIONFAIL(PATH, DETAIL)` / `MOTIONPASS(VALUE)` — the only two result shapes this
   file returns; no throw, no exception inside the descent (FORMAL §3.1, P21(e)).
2. Stamp descent, character by character, no regex and no `Date.parse` of caller text: `MOTIONISDIGIT`,
   `MOTIONSCAN`, `MOTIONREADHMS`, `MOTIONREADOFFSET`, `MOTIONREADISO`, `MOTIONREADSTAMP`. Ranges are
   validated while scanning (month 1-12, day 1-31, hour 0-23, minute/second 0-59).
3. The value descent: `MOTIONREADORIGIN`, `MOTIONREADCMD`, `MOTIONREADROUTE`, `MOTIONREADSTATE`,
   `MOTIONREADSTART`, `MOTIONREADSTATES` — one function per production of FORMAL §2.2, each returning a
   pass/fail, never a partially built object.
4. Normalisation N1-N8 as pure rewrites over a copy: `MOTIONABSOLUTETIMES` (N1, N2, WF6, WF7),
   `MOTIONEXPANDROUTES` (N6), `MOTIONNORMALISEMOTION` (N3-N5, N9, native passthrough).
5. Checks and freeze: `MOTIONCHECKROUTES` (WF8), `MOTIONCHECKTARGETS` (WF13), `MOTIONFREEZEMOTION`
   (AST constructors), and the entry point `ANIMATIONCOMPILEMOTION(MOTION, SVGIDS)` running
   parse → normalise → check → freeze. A native kind (`pulse`, `colour`, `frames`) returns
   `ASTNATIVEMOTION` so the handler keeps its native frame function.

**Contract delta predicted.** Provides 20 names: `MOTIONFAIL`, `MOTIONPASS`, `MOTIONISDIGIT`,
`MOTIONSCAN`, `MOTIONREADHMS`, `MOTIONREADOFFSET`, `MOTIONREADISO`, `MOTIONREADSTAMP`,
`MOTIONREADORIGIN`, `MOTIONREADCMD`, `MOTIONREADROUTE`, `MOTIONREADSTATE`, `MOTIONREADSTART`,
`MOTIONREADSTATES`, `MOTIONABSOLUTETIMES`, `MOTIONEXPANDROUTES`, `MOTIONNORMALISEMOTION`,
`MOTIONCHECKROUTES`, `MOTIONCHECKTARGETS`, `MOTIONFREEZEMOTION`, `ASTNATIVEMOTION`,
`ANIMATIONCOMPILEMOTION`. Consumes 14 names provided by file 1. Callers predicted: file 3 only.

**Predicted red at a later close.** None.
