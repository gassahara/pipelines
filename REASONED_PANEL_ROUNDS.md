# REASONER — audit of the round protocol

Status: reasoning for `ANALYSIS_PANEL_SPEC_R6.md` / `FORMAL_PANEL_ROUNDS.md` / `PROOF_PANEL_ROUNDS.md`. Method as
before: (a) formalized? (b) discharged? (c) does the prose agree with the model? (d) is it documented?

---

## 1 THE OPEN ITEM IS CLOSED — by reading, not by argument

O7/H2 asked whether `mailboxwaittimeout` exceeds the 600 ms build envelope. `js/factory/mailboxconfig.js:28` answers
it: **25 000 ms**. The assumption holds by a factor of forty, so a slow convergence reports `EXHAUSTED:deadline`
and not a message timeout.

But the same file shows the assumption is not guarded: `bootloadermailboxconfig` and `appinitmailboxconfig` copy any
positive finite number from `window`, so a caller may set 50 ms and turn every build into a timeout. *Requirement:*
the convergence deadline is `min(600, mailboxwaittimeout − 250)`. Never trust a default you did not clamp.

## 2 FINDINGS THE PROOF DID NOT SEE

**R-1 — `INFEASIBLE` at build leaves the surface unlaid-out.** `BUILD` settles `INFEASIBLE` before any apply, which
is correct as an analysis and wrong as a surface: the panel would keep whatever geometry it was born with. Require
the safe fallback: apply `stack` (the candidate that cannot violate a minimum when the panel is at least as wide as
its widest pane, and the only one with no geometry predicate beyond that), then settle `INFEASIBLE`. The reason stays
honest — nothing fitted — while the surface is still legal.

**R-2 — the message bound is stated per generation and quoted as if it were per build.** With `GUARDHELD` restarting
a generation, a build costs up to `2 × (1 + 5) = 12` messages. State it once, in one place, as the build bound.

**R-3 — pane-before-panel ordering is unaddressed.** A `panecontainer` settles against the panel's width. If the
panel then settles and re-applies, the pane's record is stale — the staleness rule of §5 covers the *reading*, not
the *build order*. Require it explicitly: a pane block's build awaits the panel's settle first, and the pane
declares `panel:` so the dependency is visible in the pipeline text rather than inferred.

**R-4 — the confirm round must not look like an apply.** The `MEASURE` step returns `APPLIED: false`; if it returned
`true` (or omitted the flag), history would record a round that changed nothing, and a reader would count six applies
where there were five.

**R-5 — `history` (cap 8) is smaller than the worst case (12 rounds).** The cap is right for a long-lived object and
wrong as a complete record of a worst-case build. Make the ordering explicit: `settle.reason` is authoritative,
`history` is advisory and may be truncated; the documentation must say which of the two to read first.

**R-6 — reason precedence is unspecified.** A round can satisfy several stop clauses at once (a `GUARDHELD` round
that also exhausts the budget). Without a fixed order, two implementations report different reasons for identical
state. Require: `ERROR > INFEASIBLE > UNPINNED > GUARDHELD > CYCLE > EXHAUSTED:deadline > EXHAUSTED:round-budget >
CONVERGED`, and apply the first that holds.

**R-7 — the documentation plan stops at the happy path.** Two aspects of this iteration have no example: the
`INFEASIBLE` fallback (R-1) and the pane-after-panel ordering (R-3). Add them; the count becomes 30.

## 3 VERDICTS ON THE CARRIED ROWS

| row | verdict |
|---|---|
| F-1 no fiction | **entailed** by O1 |
| F-2 build always reports | **entailed** by O5, weakened by R-6 until precedence is fixed |
| F-3 one message per round | **entailed** by O2, bounded by R-2 |
| F-4 `EXHAUSTED` legal | **entailed** by O6; needs R-5's advisory/authoritative distinction in docs |
| F-5 containment survives | **entailed** by O12 |
| F-6 one apply path | **entailed** by O8 |
| F-7 staleness detectable | **entailed** by O11; build-order half missing until R-3 is specified |

## 4 THE AGENDA FOR REVISION 7

| # | amendment | closes |
|---|---|---|
| A20 | `INFEASIBLE` applies the `stack` fallback before settling | R-1 |
| A21 | the build message bound is `2 × (1 + 5) = 12`, stated once | R-2 |
| A22 | a pane's build awaits its panel's settle; `panel:` is the declared dependency | R-3 |
| A23 | the confirm round returns `APPLIED: false` and is recorded as a confirmation | R-4 |
| A24 | `settle.reason` authoritative, `history` advisory and truncatable | R-5 |
| A25 | fixed reason precedence, eight clauses in one order | R-6 |
| A26 | deadline `min(600, mailboxwaittimeout − 250)` | O7's unguarded half |
| A27 | examples E29 (fallback) and E30 (ordering); count 30 | R-7 |

The cycle continues: revision 7 closes these seven, and the protocol is then specified, formalized, proved and
audited in the same iteration set — which is the only condition under which an execution cycle should touch these
files again.
