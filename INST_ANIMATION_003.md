# [MODE: INSTRUCTIONS] | RUN: 1 | AGENTIC: NO
> STATUS: PREV: CYCLE INSTRUMENTS REPAIRED | CURRENT: FILE 3 INSTRUCTIONS → FILE 3 EXECUTION | NEXT: FILE 4 INSTRUCTIONS
> Cycle: BLUEPRINT-EXECUTION-CYCLE · `CYCLE_animation.md` §7 row 3
> Context: PLAN §1 row 3; FORMAL §5 START/STOP/UPDATE/RE-RUN; files 1-2 measured (309/30, 465/22)
> Scope: `js/factory/blockcompilersanimation.js`
> Verifier: PASS (6 operations; contract delta predicted)

```
FILE        js/factory/blockcompilersanimation.js     PROPOSALS  P1 P2 P3 P4 P5 P8 P15 P16
SUBTASK     S3                                        BUDGET     ≤ 700 lines (new file)
INVARIANTS  I1 (block returns first), I3 (one record writer), I8 (starter only via a declared output),
            I9 (runs, never rebuilds), C24 (≤1 000 lines, no comments), C26 (no validation here — the AST
            arrives compiled), C12 (exit dwell scheduled after the reply, never awaited in the handler)
CONSUMES    ANIMATIONCOMPILEMOTION, ASTTIMELINE, MOTIONDEFAULTS, MOTIONCLOCKS, MOTIONCMDS,
            CONTAINERRESOLVEPROPERTY, RENDERACTORNAMES, sendandawait, mailboxresolve,
            wrapcompiledfn, wrapblockresult, registerblockcompilerextension
AUDITS      correctness · dataflow · contract        GATES  node --check · budget · no CSS timing literal
```

**Operations.** O1 refusal builder `ANIMATIONERROR` (the ONLY place `[ANIMATION]` is concatenated for block
failures). O2 property resolvers `ANIMATIONLINE`, `ANIMATIONCONDITION`, `ANIMATIONRESOLVE`,
`ANIMATIONMOTION`, `ANIMATIONPROPERTIES` (the P1(b) table, with `startname ∈ SIG.outputs`). O3 transport
`ANIMATIONSEND`. O4 the record `ANIMATIONWRITERECORD` (single writer, I3) and `ANIMATIONAPPLY` (the shared
retarget used by both `STARTER` and `animationupdate`, P15/P16). O5 lifecycle `ANIMATIONSTART` (draw →
record → starter → env → autostart), `ANIMATIONTICK`, `ANIMATIONSTOP`. O6 the three compilers and their
registrations.

**Contract delta predicted.** Provides 13 names: `ANIMATIONERROR`, `ANIMATIONLINE`, `ANIMATIONCONDITION`,
`ANIMATIONRESOLVE`, `ANIMATIONMOTION`, `ANIMATIONPROPERTIES`, `ANIMATIONSEND`, `ANIMATIONWRITERECORD`,
`ANIMATIONAPPLY`, `ANIMATIONSTART`, `ANIMATIONTICK`, `ANIMATIONSTOP`,
`compilemodalanimationblock`/`compilepaneanimationblock`/`compileanimationupdateblock` (three, so 15 total).
Consumes 12. Callers: the bootloader manifest row (file 8), and the block registry by type name.
