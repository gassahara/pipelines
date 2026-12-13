# REASONER — astrostage / missing required output "panelelement"

SCOPE: `astrostage-panelelement`
GOVERNS OVER: `PROOF_astrostage-panelelement.md` (17 obligations, 5 class-B gates B1-B5), `FORMAL_astrostage-panelelement.md`
(P1, P2), `ANALYSIS_astrostage-panelelement-r2.md` (refined proposals).
MODE: ANALYSIS-REASONER-CYCLE, iteration 4.

The sixteen steps are applied to every obligation. Steps 1-4 (resolve the formal reference, resolve the premises,
bind the concrete facts, instantiate the variables) appear in the **R** column as the citations they bind; steps
5-7 in **BNF**; step 8 in **FOL**; steps 9-12 in **P/R/Q/I**; steps 13-14 in **FRAG**; step 15 in **CEX**; step 16
in **VERDICT**. Every verdict is written after the row's reads, never before.

Statuses follow the schema: `PROVEN` | `VIOLATION` | `UNDECIDABLE`. `TREE-VIOLATES` is recorded where the proposal
is sound and the tree does not yet implement it — that is the state of every row here, so it is noted once in §2
rather than repeated per row.

---

## 1. Verdict rows

| # | OBL | R (steps 1-4) | BNF (5-7) | FOL (8) | P/R/Q/I (9-12) | FRAG (13-14) | CEX (15) | VERDICT (16) |
|---|---|---|---|---|---|---|---|---|
| 1 | O1 | n0 · kind=object · `pipelinecompilers.js:324` default `{}` | `<declaration> ⇒ n0 "[]" "{}"` derives; unique parse; decidable | `BindsNothing(s1) ∧ ReturnsUnchanged(s1)` ground, true | P1a,P4,P10 hold; T4 applies; Q1 satisfied; I3 preserved | fragment membership yes; decidability yes (1 state) | "a declared key bound although n = 0" — not constructible: `demandkeys` ranges over an empty `outputkeys` | **PROVEN** (VACUOUS-ROW) |
| 2 | O2 | n0 · kind≠object · `fnblock.js:284-286` | `<outcome> ⇒ refuse-result(null)` derives; decidable | `refuse-result(kind)` ground, true | T4 second arm; Q2; I6 | yes; yes | message change or acceptance — acceptance excluded by the guard's position after the n>0 test | **PROVEN** (VACUOUS-ROW) |
| 3 | O3 | n1 · key carried · `fnblock.js:315-316` | `bind-project({"a"},…)`; unique; decidable | `Binds(s3,key) ∧ carrier[key]=v` true | T3; Q3; I1,I2,CO-1 | yes; yes | the wrap firing on a carried key — excluded by the ternary's `=== undefined` test | **PROVEN** |
| 4 | O4 | n1 · key absent · `blockcompilers.js:130-139`, `bootloader.js:294` | `bind-wrap(key,carrier)`; unique; decidable | `Binds(s4,key) ∧ bound value is the carrier` true | T1; Q4; I1,I2 | yes; yes | (a) throwing — that is today's mutant, excluded by the literal; (b) case-derived key — excluded: the wrap key is `outputkeys[0]` | **PROVEN** |
| 5 | O5 | n1 · kind≠object · `pipelinecompilers.js:315` `elementid` | `refuse-carrier(...) <diagnostic>`; unique; decidable | `Refuses(s5,kind) ∧ element ∧ declared ∧ kind named` true | T2; Q5; I6 | yes; yes | a refusal omitting a field — excluded: the object literal carries all three | **PROVEN** (premise P5 is landing-dependent, see §2) |
| 6 | O6 | n≥2 · all carried · `fnblock.js:315-316` | `bind-project({a,b},…)`; unique; decidable | `∀ key ∈ declared: Binds(s6,key)` true | T3; Q6; I1,CO-1 | yes; yes | a carried key not bound — excluded: `demandkeys` equals the declared set under `presence=all` | **PROVEN** (VACUOUS-ROW) |
| 7 | O7 | n≥2 · some carried · `fnblock.js:294-299` as mutated | `bind-project({a},{a=>v1})`; unique; decidable | present bound, absent not bound — true | T3; Q7; I1,I2 | yes; yes | the throw on an absent key — that is today's mutant, excluded by the filter | **PROVEN** |
| 8 | O8 | n≥2 · none carried · `fnblock.js:336-337` for locality | `bind-nothing local-consumer(key) return(carrier)`; unique; decidable | `BindsNothing ∧ ReturnsUnchanged ∧ LocalConsumer` true | T3; Q8; I1,I3,I6 | yes; yes | (a) throwing — today's mutant; (b) unlocatable failure — excluded by the consumer refusal naming id and inputs | **PROVEN** |
| 9 | O9 | n≥2 · kind≠object · `Array.isArray` exclusion in the literal | `refuse-carrier(astrostage,[a,b],array) diag(...)`; unique; decidable | `Refuses(s9,kind)` with three fields — true | T2; Q9; I6 | yes; yes | an array accepted — excluded: `iscarrier` requires `!Array.isArray` | **PROVEN** |
| 10 | OC | s1,s2,s3,s6 against `pipelinecompilers.js:389-391` | four pre/post derivations agree pairwise | `outcome_after = outcome_before` for the four states — true | P6; T1's and T2's guards exclude these states; I-P1-6 | yes; yes | a conforming carrier binding differently — excluded by the two guard preconditions | **PROVEN** |
| 11 | OI | T1-T5 over `States` | every state derives exactly one outcome; no state twice | `I6` true | the rule guards are pairwise disjoint on `(count, kind, presence)` | yes; decidable over 9 | an unassigned state — none; a doubly-assigned state — none | **PROVEN** |
| 12 | OG | the literal's identifiers; `bootloader.js:14,:294` | `advertised(mapoutputs) advertised(wrapblockresult)` | the region reads only advertised globals — true | P7 with P8 holds; the six added names are `var`s | yes; decidable over 2 names | `DESCRIBEOBSERVED` in the region — that was the first-pass literal; excluded now | **PROVEN** |
| 13 | V1O | the paragraph `ANALYSIS…-r2.md §A3.2` | `<para>` derives all four claim groups | all four present — true | U1; V1; J1,J3 | yes; decidable over 4 atoms | a missing claim group — excluded by the paragraph's text | **PROVEN** |
| 14 | V2O | `docs/PIPELINE-AUTHORING.md:110-123` read whole | pre-image derives without `<para>` | none of the four present — true | R1; V2; J3 | yes; decidable | a claim group already present — none in the read | **PROVEN** |
| 15 | V3O | anchor region `:119-121`, `:125` | `<anchor>` derives; consumed by the substitution | `Anchored ∧ Preserved` true | U1,U2; V3,V4; J3 | yes; decidable | landing before sentence 3 or inside §8 — excluded by the stated insertion point | **PROVEN** |
| 16 | V5O | `blockcompilers.js:130`, `fnblock.js:336`, the P1 literal | `<resolves>` derives three resolutions | two of three symbols resolve in the tree as it stands | R3,R4 hold; R5 is landing-dependent | fragment yes; decidability yes — **the third symbol's truth-value is not fixed by anything in the tree** | a paragraph naming a KIND the code never raises — not excludable until P1 lands | **UNDECIDABLE** (gate B5: read `output-carrier-not-object` in the landed `pipelinecompilers.js`) |
| 17 | VJ | `docs/PIPELINE-AUTHORING.md:110-135` whole | `<rest> ⇒ heading-8 unchanged`; no table/fence production in `<para>` | `J1 ∧ J2 ∧ J3` true | U1; VJ | yes; decidable | a fence or table row inserted — excluded by the paragraph's text | **PROVEN** |

## 2. Reading of the rows

**Totals, computed from the seventeen rows above after the last verdict was written:**

```
PROVEN        16
VIOLATION      0
UNDECIDABLE    1   (V5O)
total         17
```

Of the 16 `PROVEN`, three (O1, O2, O6) are the VACUOUS-ROW set: they are satisfied by the tree as it stands as
well as by the proposal, and they exist so that CO-1 has per-state evidence. Removing them would leave the
compatibility claim resting on OC alone. Stated so that a reader comparing 16 against the 13 discriminating rows
does not conclude the artifact over-claims.

**Nothing is `VIOLATION`.** No premise was refuted by a read; no postcedent was unmet by its transformation; the
one defect found this cycle (the first pass's read of `DESCRIBEOBSERVED`) was repaired inside the artefact before
formalization, so it never became an obligation that could fail.

**`TREE-VIOLATES` in the sense the schema uses it — the rule is right and the file does not implement it — is the
state of P1 in its entirety.** `js/factory/pipelinecompilers.js:389-391` implements the totality rule today; the
proposal replaces it. That is not a violation of the proposal, it is the proposal's occasion.

**The class-B gates are not `PROVEN` and are not counted above.** They are generated obligations whose evidence
does not exist in this cycle. Each is `UNDECIDABLE` with its gate named, and they are the reason this cycle
closes at a bounded continuation rather than a clean close:

```
B1  syntax        node --check js/factory/pipelinecompilers.js exits 0
B2  dataflow      declaration inventory unchanged; bootloader.js:282-290 names all still declared
B3  contract      wrapblockresult defined when wrapper(env) runs; boot reaches ACTIVATEACTORS
B4  behaviour     no `Element failed: astrostage`; the stage advances; consumer unmodified
B5  doc contract  `output-carrier-not-object` occurs once in the landed file (closes V5O)
```

**Premises still marked landing-dependent:** P5 (`output-carrier-not-object` is raised) and R5 (the document names
a KIND the code raises). Both are discharged by the same act — P1 landing — and neither is counted as proven
above. The two are not a hedge about the verdict; they are the ordinary shape of a proposal that introduces a
new refusal string.

**One consequence of O8 is recorded rather than smoothed:** for a multi-output block whose carrier carries none
of the declared keys, P1 moves the failure from the producer to the consumer that reads the key. The message that
locates it is `[BLOCK_INPUT_UNDEFINED] block "<id>" has undefined inputs: <key>`
(`js/factory/fnblock.js:336-337`). The proposal is not weakened by this; the trade is named, and B4's second
counterexample makes it observable at landing.

## 3. Cycle state and what may be frozen

`$M freeze` is the operator's command and was not run. What this cycle can state is its own closure condition:

- Every proposal is **stated whole** (P1, P2), **fully specified** (9-row case table, literal, interface,
  invariants, mechanical criteria), **fully formalized** (20 + 10 terms mapped; 41 productive non-terminals;
  declared decidable fragments with their bounds stated), and **fully reasoned** (17 rows, 16 `PROVEN`, 1
  `UNDECIDABLE`, 0 `VIOLATION`).
- The outstanding set is exactly the class-B rows and the two landing-dependent premises. No further ANALYSIS
  iteration can refine them: they are facts about a file that does not yet contain the change. A pass that
  re-read the same regions would print the same statuses, which the cycle's own rule prohibits as an iteration.
- Therefore the cycle ends at a **bounded continuation**: P1 and P2 are freezable on their class-A evidence, with
  B1-B5 and P5/R5 recorded as the checks the materialisation must run and may not read as satisfied.

## ITERATION RECORD — 4

```
ITERATION NUMBER      4
ACTIVE WORK ITEM      evaluate the 17 obligations; return verdicts; state the cycle's closure condition
AFFECTED FILE REFS    REASONED_astrostage-panelelement.md; PROOF_...; FORMAL_...; ANALYSIS_...-r2.md;
                      js/factory/pipelinecompilers.js:314-421; js/factory/fnblock.js:284-345;
                      js/factory/blockcompilers.js:130-139; js/bootloader.js:12-17,282-295;
                      docs/PIPELINE-AUTHORING.md:110-135
PROPOSAL REFERENCES   P1, P2
TERM INVENTORY        30 terms (unchanged since FORMAL); none left without a formal representation
BNF REFERENCES        per-row derivations (O1-O9, OC, OI, V1O-VJ) — all unique parses
FOL REFERENCES        per-row fragment membership and decidability; States = 9, atoms(P2) = 8
PRECEDENTS            P1a-P10, R1-R6; P5 and R5 landing-dependent, discharged by P1's landing
POSTCEDENTS           Q1-Q9, CO-1, I6; V1-V5 — all satisfied by their rules under the read premises
PROOF OBLIGATIONS     17 evaluated; 16 PROVEN, 1 UNDECIDABLE, 0 VIOLATION; B1-B5 recorded as gates
EVALUATED EXPRESSIONS 9-state partition; 4-state unchanged set; 6 identifiers of the added region;
                      3 document symbols; 4 claim groups
RESULT                no VIOLATION; outstanding work is class B only; proposals freezable on class-A evidence
COUNTEREXAMPLE OR     B4's second counterexample (a new [BLOCK_INPUT_UNDEFINED] naming a key the consumer
MISSING EVIDENCE      previously received) is the one fact that can falsify the repair after landing; it is
                      observable in the boot log and is recorded as a gate, not as an answer
NEXT ITERATION        none — the cycle is at its bounded continuation; materialisation is BLUEPRINTS' work
```
