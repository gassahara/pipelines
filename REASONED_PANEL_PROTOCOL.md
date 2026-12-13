# REASONER — audit of ANALYSIS / FORMAL / PROOF for the panel protocol

Status: reasoning phase of the cycle. Method: for every claim in the three artefacts, ask four questions —
(a) is it formalized? (b) is it discharged? (c) does the analysis prose agree with the formal statement?
(d) is it covered by the documentation plan? A claim failing any of them is not accepted, however plausible.

---

## 1 CONTRADICTIONS AND GAPS FOUND (independent of the proof's own O11-O15)

**R-a — "identical contract" vs "absent members".** ANALYSIS §4 says the contract is identical for all four
producers and then lists per-kind verb availability. Both cannot be true as written. *Resolution:* the contract
is identical in **shape** (the same member names, the same semantics, the same phases) and **not** in
membership. Reword; E-1 already half-admits this.

**R-b — the stop test `M = PREVM` is stricter than the problem.** `Measure` includes `SX/SY` (page scroll) and
`PB` (parent bottom). A page that scrolls 1 px between rounds — from an unrelated ancestor, or from the user —
prevents `CONVERGED` and burns the budget. *Resolution:* converge on a **projection** of the measurement:
`(W, H, N, SP, MINW, MAXW)`, and report the projection as the signature. Scroll belongs to context, not to the
convergence test.

**R-c — gutter reservation is not free.** Reserving the scrollbar subtracts its width always, including when no
scroll would occur; a panel that would have had 1180 px now has 1165. The spec claims F5 is "gone" — true for the
round count, false for the geometry. *Resolution:* state the trade-off, and reserve only when the content class
admits overflow (`maxw > W` at first measurement) — otherwise no reservation and the round budget absorbs one
extra round. Both branches must be documented, since they yield different layouts for the same page.

**R-d — hysteresis memory expiry reintroduces the flap.** Expiring `prevclass` on completion means a panel that
sits still holds its class, then the first resize after expiry classifies fresh and flips. *Resolution:* replace
expiry with **confirmation**: a class change requires two consecutive measurements outside the band. That is
monotone in both directions and needs no memory expiry at all.

**R-e — the documentation plan is thin exactly where the feature is hardest.** Missing: how to read a decision
trace; keyboard interaction beyond focus; span clamping; absent verbs; what a snapshot loses; coalescing and
performance. *Resolution:* extend to 22 examples and add three sections (see §4).

**R-f — the `objectname` duplicate rule has no formal statement.** ANALYSIS §3 refuses a duplicate binding; no
invariant, no obligation. *Resolution:* add I15 and an obligation: `objectname` is bound once per pipeline, and a
second binding is refused, symmetrically with `startname`.

**R-g — the animation re-basing is described as neutral and is not.** P22 changes how the animation surface is
*built*; the documented object shape stays the same but its `parts` gain a panel id, and `ANIMATION-BLOCKS.md`
teaches a builder that no longer exists. *Resolution:* state additive compatibility explicitly: `startname`
retained, `env['<id>animation']` retained, `parts` additive, and one paragraph in `ANIMATION-BLOCKS.md` naming
the change; the audit table gains a row.

**R-h — two modal lifecycles now exist and the spec does not say so.** The animation modal removes its host
after `dwell` on STOP; `modalpanel` closes on ESC/backdrop and stays in the document. A reader will conflate
them. *Resolution:* one table of the two lifecycles, with who removes the host and when, in `PANEL-BLOCKS.md`
§1 and `ANIMATION-BLOCKS.md` §2.

**R-i — `describe()` and the settle record duplicate state.** `settle.history` grows without bound if every
convergence appends a round record. *Resolution:* cap the history (8 entries, drop-oldest) and state it — an
unbounded recorder inside a long-lived object is a leak by design otherwise.

## 2 VERDICTS ON THE CARRIED ROWS

| row | verdict | reason |
|---|---|---|
| E-1 member contract | **partially entailed** | shape yes, membership no (R-a); absent-verb rule is documentary |
| E-2 insert moves, timers survive | **not entailed** | O8 proves layout does not reorder, not that a move preserves a subtree; owed to the handler and to a new obligation |
| E-3 removal guard | **entailed** | O9, with the registry consulted synchronously |
| E-4 `h2` reproduces the benchmarks | **entailed by arithmetic** | reproducible by reading; no harness by design in this cycle |
| E-5 sidebar competitive | **undefined** | blocked by O13 (reorder predicate) and by the sidebar span rule's effect on the post-column bands |
| E-6 `UNPINNED` | **not entailed** | no formal clause; owed |
| E-7 example coverage | **fails** | 18 examples against ≥ 22 aspects after R-e |
| E-8 compiler containment | **entailed** | I14, decidable on text |

## 3 WHAT THE REASONER ADDS TO THE PROOF'S OPEN LIST

The proof left five open items (O11-O15). The audit confirms all five and adds six (R-a, R-b, R-c, R-d, R-i, and
the E-2 obligation). None of the eleven is a design failure; each is a sentence that was not yet true. What the
reasoner rejects outright is any claim that the current artefact set is complete: it is not, and the next
iteration is not optional.

## 4 THE ITERATION-2 AGENDA (to be closed in ANALYSIS, then re-formalized)

| # | amendment | touched artefact |
|---|---|---|
| A1 | contract identical in shape, not membership (R-a) | ANALYSIS §4 |
| A2 | converge on the measurement projection; scroll moves to context (R-b) | ANALYSIS §7, FORMAL §6 |
| A3 | conditional gutter reservation, both branches documented (R-c) | ANALYSIS §7, `PANEL-BLOCKS.md` |
| A4 | class change requires two consecutive out-of-band measurements; drop expiry (R-d) | ANALYSIS §8, FORMAL §4 |
| A5 | environment quiescence assumption + settle deadline reporting `EXHAUSTED('deadline')` (O11) | ANALYSIS §7, FORMAL §6, PROOF |
| A6 | `PANELEDIT INSERT { REPLACE: true }` — one message, `DESTROYED` reports the replaced id (O12) | ANALYSIS §5, §9 |
| A7 | `sidebar` requires the dominant pane first or last among siblings, else discarded (O13) | ANALYSIS §6 |
| A8 | `SP = ⊥` degrades to 16 and the fallback is recorded in `context.spacingfallback` (O14) | ANALYSIS §8 |
| A9 | share threshold decided in integers: `2 · area_k ≥ total` (O15) | ANALYSIS §8, FORMAL §4 |
| A10 | `UNPINNED` as a post-condition of `LAYOUT` (E-6) | ANALYSIS §7, FORMAL §6 |
| A11 | `objectname` single-binding invariant I15 (R-f) | FORMAL §7, PROOF |
| A12 | additive-compatibility statement for the animation rebase (R-g) | ANALYSIS §9, `ANIMATION-BLOCKS.md` |
| A13 | two modal lifecycles, one table (R-h) | ANALYSIS §1, `PANEL-BLOCKS.md` §1 |
| A14 | `settle.history` capped at 8, drop-oldest (R-i) | ANALYSIS §4, FORMAL §7 |
| A15 | documentation extended to 22 examples and three sections (R-e) | ANALYSIS §12 |
| A16 | move-preserves-subtree obligation for `insert` (E-2) | PROOF new obligation |

## 5 THE CYCLE'S NEXT TURN

Iteration 2 in ANALYSIS closes A1-A10 and A12-A15 in one amendment document; FORMAL is revised for A2, A4, A5,
A6, A9, A10, A11, A14; the PROOF is re-run for the six obligations those touch plus the new E-2 obligation. The
cycle continues on that turn — this phase does not halt it, and no mode transition is proposed or implied.
