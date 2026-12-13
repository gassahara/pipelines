# ANALYSIS — REVISION 7: the round protocol closed (A20-A27)

Status: analysis, cycle iteration 3 for this scope. Closes every reasoner item. Requirements only; no code, no
execution.

---

## A20 — `INFEASIBLE` STILL LAYS OUT THE SURFACE

Replaces the "no apply" branch of R-build/R6 §2. When every candidate fails a hard filter, the build applies
**`stack`** and then settles:

- `stack` is chosen because its only geometric predicate is `W ≥ minw`, which is the predicate that just failed
  only if the panel is narrower than its widest pane — in which case nothing can fit and `stack` is still the least
  wrong layout;
- `layout.reason` records `INFEASIBLE: no candidate satisfies the minimum column width`;
- `settle.reason` is `INFEASIBLE`, `settle.converged` is `false`;
- the reply is a successful build, not an error: a pipeline gets a usable surface and a record that says why it looks
  the way it does.

## A21 — THE BUILD MESSAGE BOUND, STATED ONCE

| quantity | bound |
|---|---|
| messages per generation | `1 + 5` — one initial `MEASURE`, then at most five rounds |
| generations per build | 2 (the `GUARDHELD` restart) |
| **messages per build** | **≤ 12** |
| wall clock per build | ≤ `min(600, mailboxwaittimeout − 250)` ms |

`mailboxwaittimeout` defaults to 25 000 ms (`js/factory/mailboxconfig.js:28`), so the clamp is 600 in practice; it
exists because `appinitmailboxconfig` will accept any positive override, including one smaller than the envelope.

## A22 — A PANE SETTLES AFTER ITS PANEL

A `panecontainer` build awaits its panel's settle before its own first measurement. The dependency is declared —
`panel: 'board'` — so it is visible in the pipeline text, and the compiler uses the declared name, not a guess from
ids. If the panel's settle reason is a non-convergence, the pane still builds and records `panelreason` in its own
`context`, because a pane that refuses to build would turn a soft failure into a hard one.

After the build, the staleness rule of R6 §5 applies to reads: `reflect()` compares the current projection with the
recorded signature and refreshes without re-converging.

## A23 — A CONFIRMATION IS NOT AN APPLY

The confirming round returns `APPLIED: false`, `CHANGED: []`, and appends a history entry with `reason: 'confirmed'`.
No reader may count it as a layout change, and `settle.rounds` counts messages, not applies — the two numbers differ
by the number of confirmations, and both are visible: `rounds` in the record, applies in `history` entries whose
reason is not `confirmed`.

## A24 — REASON IS AUTHORITATIVE, HISTORY IS ADVISORY

`settle.history` is capped at 8 and a worst-case build produces up to 12 rounds, so history **can** be truncated.
The rule, to be documented wherever settle is documented:

> Read `settle.reason` first; it is complete. Read `settle.history` second; it may have lost its oldest rounds and it
> never contradicts the reason.

## A25 — REASON PRECEDENCE, FIXED

When several stop clauses hold in the same round, the first in this order is reported:

```
ERROR > INFEASIBLE > UNPINNED > GUARDHELD > CYCLE > EXHAUSTED:deadline > EXHAUSTED:round-budget > CONVERGED
```

Without it two conforming implementations report different reasons for identical state, and a reader comparing logs
concludes the system is non-deterministic when only the report was.

## A26 — THE DEADLINE IS CLAMPED TO THE MAILBOX

`DEADLINE = min(600, mailboxresolve('mailboxwaittimeout') − 250)`, resolved once per build. A caller who sets a 50 ms
mailbox gets a 0 ms envelope — degenerate but honest — and the build reports `EXHAUSTED:deadline` on its first round
rather than dying as a message timeout with no explanation.

## A27 — DOCUMENTATION, NOW THIRTY EXAMPLES

| added | aspect | home |
|---|---|---|
| **E29** | a panel narrower than its widest pane: `stack` applied, `settle.reason === 'INFEASIBLE'`, surface still usable | `PANEL-BLOCKS.md` §6, §11 |
| **E30** | a pane declared after its panel: `context.panelreason` shows the panel's reason, proving the ordering | `PANEL-BLOCKS.md` §6, §11 |

Full set: E1-E30, thirty examples across `PANEL-BLOCKS.md` (E1-E19, E22-E30) and `REFLECTIVE-OBJECTS.md` (E3, E9,
E20, E21). Sections to amend: `PANEL-BLOCKS.md` §6 (round protocol, precedence, fallback, ordering, staleness),
§12 (what to read first), §13 (message bound and cost); `DOMQUERY-COMMANDS.md` §12 (`PANELMEASURE`, `APPLIED:false`
on confirmation); `REFLECTIVE-OBJECTS.md` §3 (a build is a verb composition of up to twelve messages);
`framework-dev-ref.md` (the bound and the clamp); `ANIMATION-BLOCKS.md` §12 (an animation settles against a panel
that has already settled).

## STATUS

Specified: R-build-1 … R-build-14, A20-A27. Formalized: `FORMAL_PANEL_ROUNDS.md` (T1 no-fiction, T2 termination,
T3 build-reports, T4 containment, T5 staleness) with the amendment list above folded in. Proved: O1-O12, with O7
now discharged by reading and O12's residual stated. Audited: `REASONED_PANEL_ROUNDS.md` R-1 … R-7, all closed here.

Remaining open, and correctly so:

1. the synchronous-layout cost of write-then-read (≤ 12 forced reflows per build) — recorded, not eliminable by
   specification;
2. `h2`'s constants — design work against a running page;
3. every runtime row — `unverified`, no harness in this tree.

The implementation still fails R-build-1…R-build-11 in the five places listed in `ANALYSIS_PANEL_SPEC_R5.md` §3 plus
A20-A26; that is an execution cycle's job, and it now has a specification tight enough to be judged against.
