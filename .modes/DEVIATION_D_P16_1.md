# DEVIATION — D-P16-1 — guard conditions dropped

```markdown
DEVIATION

File:
@file=js/actors/renderactorhandlerlayout.js (12 sites)
@file=js/actors/renderactorhandlerqueries.js (6)
@file=js/actors/renderactorhandlertheme.js (9)
@file=js/actors/renderactorhandlerio.js (1)

Operation:
@instruction=P16 (ledgers pipelines-cleanup-v9)

Expected:
each element-missing guard keeps its condition and only the response literal is replaced:
    if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
    if (!EL) return FAILEDELEMENT(ARGS.ID);

Observed:
the condition was removed with the literal, so the handler returns the error unconditionally:
    return SKIPPEDELEMENT(ARGS.ID);      (layout, 12)
    return FAILEDELEMENT(ARGS.ID);       (queries 6, theme 9, io 1)
Every statement after it in those handlers is unreachable. Measured this cycle: 28 occurrences.

Recovery:
restore the condition the file already had, taken from the source itself — !ROOT in layout, theme
and the GETELEMENTS handler of queries; !EL in the other five queries handlers and in io. No new
condition is invented: the expected string of each original P16 operation contains the test that
was removed.

Cycle Status:
BLOCKED (v9-v12 statuses withdrawn) → RECOVERED on completion of ledger v13
```

## Why this happened, stated plainly

The generator matched the whole `if (!X) return {…};` statement and replaced it with a bare
`return BUILDER(ARGS.ID);`. The expected side was the full statement; the replacement side was
written as though the condition were still there. Neither the executor nor I checked that the
replacement preserved the *preceding* condition — the executor checks that the expected string
occurred and the replacement landed, not that the statement it produced still branches.

This is the concrete cost of the pattern you named: the instruction set was authored by my
generator, and the generator was not itself subject to a structural check. The mode's §39 list
includes FILE STRUCTURAL INTEGRITY PRESERVED; the executor reports that element as
`structural_integrity=SKIPPED (no parser for this file type)`, so nothing in the run could catch
an unreachable-statement regression. That gap is the real defect: a skipped check reported as PASS.

## What the repair does not change

The builders FAILEDELEMENT / SKIPPEDELEMENT stay (P16's intent is untouched). Only the condition
returns. Counts are asserted per file before any instruction is emitted.
