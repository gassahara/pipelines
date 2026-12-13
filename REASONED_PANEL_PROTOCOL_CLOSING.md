# REASONER — closing verdict on the panel protocol

Status: reasoning phase, iteration 2 (final for this cycle). Audits the R2/R3 amendments for new contradictions
and asks whether the claim "fully specified, fully formalized, fully reasoned" now holds — and for what.

---

## 1 THE AMENDMENTS SURVIVE THEIR OWN AUDIT

| amendment | re-read against the rest | verdict |
|---|---|---|
| A1 shape-not-membership | consistent with I13 and with the absent-verb rule; the documentation plan must not present the four as interchangeable — actioned in A15 | holds |
| A2 projection | removes scroll from the stop test; `SP` is in the projection, and `SP` is stable by A8 | holds |
| A3 conditional reserve | decided once at build from `maxw > W₀`; both branches documented; benchmark conclusion unchanged (dashboard: no reserve) | holds |
| A4 confirmation | consumes a round; closed by A17's budget 5 | holds |
| A5 quiescence + deadline | the only environmental assumption in the set, and it is now an operational clause, not a hope | holds |
| A6 `INSERT REPLACE` | restores the one-message law; `DESTROYED` keeps the removal guard honest | holds |
| A7 sidebar edge | makes I7 true for sidebar rather than aspirational | holds |
| A8 `SP` default | makes the band total; the fallback is visible in the trace | holds |
| A9 integer threshold | removes the only float from a decision boundary | holds |
| A10 `UNPINNED` | now a post-condition with a reason string, not an intention | holds |
| A11 `objectname` | symmetric with `startname`; provable by the same check | holds |
| A12 additive animation rebase | states what changes and what does not; documentation gains one paragraph | holds |
| A13 two modalities | one table, and A18 supplies the missing verbs | holds |
| A14 history cap | length-bounded, and 8 is exactly `generations × rounds` | holds |
| A15 22 examples | covers every member, verb, stop condition, refusal and absence | holds |
| A17 budget 5 | closes the O20 contradiction by construction | holds |
| A18 open/close | closes the contract gap the audit found, and names the one backward phase transition | holds |
| A19 membership → new generation | gives the A7/A10 composition a stated order | holds |

## 2 WHAT "FULLY SPECIFIED" NOW MEANS, AND ITS TWO LIMITS

**It means:** every block property, every object member, every verb, every message with its payload and reply,
every refusal string, every heuristic constant with a revision, the convergence algorithm with five stop
conditions plus the guard, the classification with its fallbacks, the accessibility obligations, and 22 examples
each attached to an aspect. A developer could write the code from these artefacts without inventing a decision.

**It does not mean two things, and I will not pretend otherwise:**

1. **H1 — quiescence — is an environmental hypothesis.** The protocol re-opens on `resize`/`load` and bounds
   itself with a deadline, so the system behaves, but "the same page always converges to the same layout" holds
   only while the environment holds still. No amount of specification removes that; it is a property of a DOM
   under a live browser.
2. **Taste is outside the model.** `h2`'s constants produce a deterministic, feasible, explainable layout. They do
   not produce a *good* one by any measure the model contains. The first person to look at the dashboard benchmark
   may disagree with `grid-2` at 8, and the honest response is a revision bump with a new table, not an argument.

## 3 THE ROWS THAT REMAIN UNVERIFIED, AND WHY THAT IS CORRECT HERE

E-1 … E-8 and D1-D7 are all `unverified`: no harness exists in this cycle, and the artefacts only permit
reproducible hand arithmetic (E-4, D2, D7) plus proof obligations. Verification is the next cycle's business, not
this one's claim. What this cycle delivers is a specification that **can** be verified and a proof set that says
exactly which claims rest on which assumptions.

## 4 WHAT WAS ACTUALLY LEARNED, IN ORDER

1. The object is a reflective surface, not a handle and not a data record — the correction you made governs
   everything downstream.
2. The compiler is a messenger; the handler measures. That rule made the heuristics file's home obvious (handler)
   and removed the temptation to compute in the compiler.
3. A panel cannot decide once: applying a layout changes the measurement. Convergence is the protocol's spine.
4. The first benchmark destroyed eight of my own numbers (F1-F8); the second destroyed six more (R1-R6); the proof
   destroyed five (O11-O15); the audit destroyed two contradictions and one composition (O20-O22). Four passes,
   twenty-one corrections. The concept survived all of them; almost none of my first numbers did.
5. The two things that make the system stable are unglamorous: an integer score with a total tie-break, and a
   latch that forbids a convergence from arguing with itself.

## 5 THE CYCLE'S STATE

Artefacts: `ANALYSIS_PANEL_SPEC.md`, `ANALYSIS_PANEL_SPEC_R2.md`, `ANALYSIS_PANEL_SPEC_R3.md`,
`FORMAL_PANEL_PROTOCOL.md`, `FORMAL_PANEL_PROTOCOL_R2.md`, `PROOF_PANEL_PROTOCOL.md`,
`PROOF_PANEL_PROTOCOL_R2.md`, `PROOF_PANEL_PROTOCOL_R3.md`, `REASONED_PANEL_PROTOCOL.md`, and this verdict.

Closed: every analysis agenda item A1-A19; every obligation except O11 (environmental) and O13 (documentary
numbering, actioned as E17b in the documentation plan).

**Open, and deliberately so:** the two limits of §2, and the choice of whether `h2`'s constants survive the first
human look at the dashboard. Those are not specification gaps; they are the reasons a next iteration exists.

A third iteration would add nothing to specification, formalization or proof. It would begin to improve the
constants — which is a design activity performed against a running surface, not an analysis one. This cycle has
reached the point where further iterations would manufacture work rather than remove doubt, and saying so is the
honest end of it.
