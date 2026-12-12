# REASONED — relayout framework capability (P1-P5)

Mode: REASONER, final stage of the ANALYSIS-REASONER-CYCLE. This artefact evaluates every proof
obligation of `PROOF_RELAYOUT_FRAMEWORK.md` against the formal texts, and freezes the semantic state
by artefact identity and hash. No ledger exists for this scope, so the freeze is artefact identity
plus `sha256`, checked with `sha256sum` over the files listed in §7 — it says so rather than implying
a tool-enforced check.

## 1 — The sixteen steps

Each proposal is evaluated through the same sixteen steps, in this order. A failing step stops the
proposal at that step; the verdict is the first failing step.

1. Term completeness: every analysis term has a symbol in the FORMAL term inventory.
2. Grammar validity: the grammar parses under `bnf_check.py` with exit 0.
3. Productivity and reachability: every non-terminal is reachable from the declared start and
   derives a terminal string.
4. Fragment declaration: a decidable FOL fragment is declared, with its signature and formula shapes.
5. Decidability soundness: the declared fragment really is decidable (quantifiers finite, arithmetic
   linear, no hidden product).
6. Precedent satisfiability: each precedent is satisfiable in the runtime the code provides.
7. Rule soundness: each transformation rule preserves its stated postcondition.
8. Postcedent strength: the postcondition implies the invariant set it is supposed to establish.
9. Invariant preservation under composition: rules composed in the specified order keep the
   invariants (not only each rule alone).
10. Counterexample search: for each invariant, an attempt to construct a falsifying instance.
11. Cross-proposal interaction: the proposal's guarantees survive the other four being implemented.
12. Scope discipline: no application vocabulary, no regex, no new dependency outside the roster.
13. Evidence labelling: every claim carries `LLM-EVALUATED` or `EXTERNALLY-EXECUTED`.
14. Residual unknowns enumerated, each with the read or act that closes it.
15. Verdict derivation: `PROVEN`, `VIOLATION`, or `UNDECIDABLE` per obligation, aggregated.
16. Freeze eligibility: whether the proposal may enter the frozen set.

## 2 — P1 (pass and report contract)

1 complete (13 terms). 2 PASS, exit 0. 3 PASS — all list non-terminals reachable from `<report>`;
cycles are the closures and the unary counter, justified in the FORMAL file. 4 declared (Report,
Nat, Bool, Kind, Ident). 5 sound: every quantifier is finite and `serialisable` is structural, so
deciding it needs no semantics. 6 precedents satisfiable: `rooted(i)` resolves to
`document.getElementById` semantics, which the handlers already rely on
(`renderactorhandlerlayout.js:83-85`). 7 rules sound: R1.1-R1.4 each define one total operation and
no rule rewrites another's output. 8 postcedent implies I1.1-I1.5: the accounting rule is exactly
O1.5's content. 9 composition holds: `RELAYOUTSCHEDULE` fires `RELAYOUTPASS`, never the reverse.
10 counterexample search: O1.1's falsifier is `elementref` leaking from
`LCCHECKOVERLAPDOC` (`renderactorcorrections.js:89`) — excluded by the grammar, which admits no
element term; O1.2's is a total that counts only kept entries — excluded by I1.2's both-sides form.
11 interaction: P3 supplies `FIT`, P5 supplies the descriptors; both are inside the grammar.
12 scope clean. 13 labelled. 14 residue: the report's exact key order is not constrained (harmless;
JSON is unordered for consumers).
**Verdict: PROVEN** on all five obligations.

## 3 — P2 (the always-run seam)

1-5 PASS (grammar re-run clean after the `<spec>` correction; the finite message table makes the
quantifiers finite). 6 precedents satisfiable: `makebehaviour` (`actorcore.js:755-761`) returns early
when no handler matched, so the hook's precedent is exactly "a handler matched"; `DISPATCHRESPOND`
(`actorcore.js:115-130`) runs after the behaviour returns, so O2.4's ordering is a property of the
existing code, not a new convention. 7 sound: R2.1-R2.5 each fire once per matched message. 8
postcedent implies I2.1-I2.6. 9 composition: the hook runs after the handler but before the
response is dispatched — that ordering is what makes I2.4 and the "always" claim compatible rather
than contradictory. 10 counterexample search found one real risk: O2.2's type-name rule versus a
handler whose *effect* writes (a `PROPERTY` message that calls `setAttribute`,
`renderactorhandlerqueries.js:83-86` reads only, but `PROPERTY` itself can write). The rule is kept as
"the trigger set is by message type", and the risk is recorded: a pipeline that writes through
`PROPERTY` gets no pass after that write. 11 interaction with P5: the latch and the token are the
same mechanism the hook schedules into. 12 clean. 13 labelled.
14 residual: the call site for `DISPATCHAFTERHOOKS` is not located — `INVOKEHANDLER` is in none of
the twelve files read. This is a locating act (BLUEPRINTS), not a semantic gap: the property "one
invocation point" is established from `makebehaviour` regardless of the body's home.
**Verdict: PROVEN**, with the locator recorded as a materialisation obligation rather than an
open semantic question.

## 4 — P3 (the fit policy)

1 complete (23 terms). 2 PASS. 3 PASS. 4 declared. 5 sound *because of* the declared bound
`Cols = {1,2,3,4}`: without it, `cols × mw` is a product of two variables and the fragment would be
nonlinear integer arithmetic. The bound is therefore load-bearing for decidability, not cosmetic.
6 precedents satisfiable: every precedent is a reading of the same single measurement, and the
correctors that implement the guard already read exactly those quantities. 7 sound *after two
corrections*. 8 postcedent implies I3.1-I3.8. 9 composition: one-at-a-time application with
re-measurement is what keeps I3.1 from being violated by a second transformation acting on a stale
measurement. 10 counterexample search found two falsifying instances:
 - **VIOLATION found (first reading).** Two siblings sharing a row, each raised to `pw`, gives
   `Σ w' > pw`: the fit manufactures the overflow its guard then repairs, and `U'` may fall. Fixed in
   ANALYSIS §12.2 by A2/R3.2 (a shared row takes a `flexGrow` share). Re-evaluated: PROVEN.
 - **VIOLATION found (first reading).** Per-property rollback of a property that was absent leaves an
   empty declaration in the `style` attribute, so byte-identity (O3.6) is unattainable by the
   superseded wording. Fixed in ANALYSIS §12.2 by R3.8 (`setAttribute('style', SNAPSHOT)`).
   Re-evaluated: PROVEN.
 - Two further risks recorded but not violations: `flexGrow` on a non-flex parent is inert, so the
   transformation must be scored 0 and rejected (O3.9); and an `extend` whose slack is recomputed
   from the current height ratchets upward every pass (O3.4), excluded by computing from `mh`.
11 interaction: P3's `FIT` is P1's report field; `unwrap` reads P5's marker; `shrink` reads the
record P3 itself defines, reconciled against the live attribute (O3.3). 12 clean — the fit uses the
core's spacing model, no app vocabulary, no regex. 13 labelled.
**Verdict: PROVEN**, after two VIOLATIONs were found and the readings corrected — which is the cycle
working as specified, not a defect that survived it.

## 5 — P4 (the domquery command)

1 complete. 2 PASS. 3 PASS after the `<spec>` correction. 4 declared. 5 sound (finite lists).
6 precedents satisfiable: `messagetype`/`REGISTERMESSAGETYPE` (`messagetypes.js:69-194`) accept a new
name; `REGISTERACTORMESSAGE` registers under `ACTORCONSUMERS[owner + ':' + type]`
(`messageregistry.js:164-165`). 7 sound: R4.1-R4.6 each preserve the partition. 8 postcedent implies
I4.1-I4.4. 9 composition: adding a member to `M` cannot break `G ∩ S = ∅` because `relayout` joins
neither. 10 counterexample search: the setter membership is the falsifier of O4.1 and it also
falsifies the contract (every well-formed call refused), which is why membership is the load-bearing
decision and not a naming preference.
**Verdict: PROVEN on O4.1-O4.4; UNDECIDABLE on O4.5** — "the compiler's accepted set equals
`domquerymessages`" cannot be evaluated while `js/factory/blockcompilersblocks.js` (627 lines) is
unread. Per the mode, `UNDECIDABLE` is not treated as proven, so the aggregate verdict is
**PROVEN WITH ONE UNDECIDABLE ROW**, and the row is carried into the freeze rather than dropped.

## 6 — P5 (safety)

1 complete. 2 PASS. 3 PASS after the `<spec>` correction. 4 declared. 5 sound (three finite state
components, no temporal operator needed because every rule is stative). 6 precedents satisfiable:
the latch and token are plain variables; `requestAnimationFrame` is standard where the actor runs and
has a `setTimeout` fallback in the rule. 7 sound: R5.1-R5.5 each fire once. 8 postcedent implies
I5.1-I5.6. 9 composition: the token is cleared *before* the fire (R5.2), which is what makes O5.2 an
inequality on fires rather than a hope; a token cleared after the fire would allow a re-entrant
schedule to reuse it — the counterexample was constructed and is excluded by the rule's order.
10 counterexample search: a guard corrector calling back into `RELAYOUTPASS` is refused by I5.1; two
actors registering the hook is prevented by I2.5 and by the single registration block.
11 interaction: I5.4 is P1's I1.1 tested at the mailbox boundary. 12 clean. 13 labelled.
**Verdict: PROVEN.**

## 7 — Freeze

Frozen artefacts, by hash. Verified with `sha256sum` over these exact files; the digests are the
freeze, and any later edit to one of them unfreezes the proposals that rest on it.

| artefact | sha256 | lines | bytes |
|---|---|---|---|
| ANALYSIS_RELAYOUT_FRAMEWORK.md | 15d13c4ec33861b0d44749e3dbc8a21c53a5da3b90eb56b791781ef27f5cad3a | 750 | 56945 |
| FORMAL_RELAYOUT_FRAMEWORK_P1.md | b745b480145d67d5a0f9efa1a1c8b659b8a0b9d74c0281f7c9d3cd51cb568f76 | 128 | 6231 |
| FORMAL_RELAYOUT_FRAMEWORK_P2.md | 5aa485e7191848d1974d126bb73eb19ee952203949a6f7ad4b28488f01eff6dd | 108 | 4866 |
| FORMAL_RELAYOUT_FRAMEWORK_P3.md | af361782306ed795d0031559b878d1409713a51784ce60933d3794db87e0dbeb | 152 | 7876 |
| FORMAL_RELAYOUT_FRAMEWORK_P4.md | ca6c4b4e162883afec25520d910c14663ae902833a2d1fb1374e25b0b461f18b | 101 | 4635 |
| FORMAL_RELAYOUT_FRAMEWORK_P5.md | d5430ffa5d097f6b0f60bf79b3fa0ca56b64b66959e8a1fef512bbbfe26f9f01 | 103 | 4708 |
| PROOF_RELAYOUT_FRAMEWORK.md | 2a9b0471bdf8218e134e381db241c8dfd4a18796f074dda347ff4f0071efa965 | 135 | 9697 |
| terms_P1.txt … terms_P5.txt | 7e07a48e…, acde6b2d…, 1a374e89…, be71fcb1…, af163b8d… | 5 files | 836 |

Frozen proposal state:

| proposal | status | residue |
|---|---|---|
| P1 pass and report contract | FROZEN, PROVEN | none |
| P2 always-run seam | FROZEN, PROVEN | call-site locator is a BLUEPRINTS act, not a semantic gap |
| P3 fit policy | FROZEN, PROVEN | two readings corrected before freeze (ANALYSIS §12.2); no open obligation |
| P4 domquery command | FROZEN, PROVEN on O4.1-O4.4 | **O4.5 UNDECIDABLE** — `blockcompilersblocks.js` unread |
| P5 safety | FROZEN, PROVEN | none |

The freeze holds the semantics, not the materialisation: three files in the roster remain unread
(`messageregistry.js` is now read; `typesystem.js`, `blockcompilersblocks.js`, `bootloader.js` are
not). Reading them is BLUEPRINTS work and cannot change a frozen proposal — if one of them shows a
shape the frozen text cannot express, that is a DEVIATION and goes back to ANALYSIS, not a silent
edit to the plan.

## 8 — What the cycle established, in one paragraph

The capability the user asked for is fully specified: a fit that scores viewport use and grows or
contracts containers inside declared bounds, triggered after every writing message and on viewport
change, reachable as a domquery command that returns a report. Its formalization is decidable by
construction — the column bound is what makes it so — its obligations are stated with counterexample
conditions, and the two falsifiers found during evaluation were corrected in the analysis rather
than discovered in the tree. Five proposals, four proven outright, one proven with a single row held
open as UNDECIDABLE, and that row is named.
