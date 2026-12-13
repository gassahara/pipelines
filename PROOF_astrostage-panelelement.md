# PROOF-GENERATION — astrostage / missing required output "panelelement"

SCOPE: `astrostage-panelelement`
GOVERNS OVER: `FORMAL_astrostage-panelelement.md` (17 generated obligations) and the refined proposals in
`ANALYSIS_astrostage-panelelement-r2.md`. This file does not modify a proposal.
MODE: ANALYSIS-REASONER-CYCLE, iteration 3.

No proof program was written and none was run. `PROOF-GENERATION` forbids claiming a program executed; the
no-tools ban forbids writing one. Every evaluation below is `LLM-EVALUATED` from the read set recorded in
`ANALYSIS_astrostage-panelelement.md` §5, and each row names the read it rests on.

## 0. The evidence split, and why it is not a hedge

This cycle runs **before** EXECUTION, so an obligation about what the implemented code does when it runs has no
evidence in the tree: the file it would be evidence about does not yet hold the change. Two classes therefore:

| class | subject | decided | counted as |
|---|---|---|---|
| **A — the artefact** | does the proposal's literal declare what the postcedent names, at the anchor it names, without naming a token it forbids; do the named symbols exist in the state the text assumes; is a rule uniform over its declared axis | **now**, by reading the proposal text and the tree | PROVEN / VIOLATION |
| **B — the realisation** | does the target file, after the change, parse; does the seam bind and refuse as specified at run time; does the boot advance past the failing element | **at EXECUTION**, by the gate that owns it | UNDECIDABLE with the gate named |

A class-B row is generated with its expected result, its counterexample condition **and its deciding gate in the
same row**, so EXECUTION has a check to run instead of an invented one.

## 1. Population statements (the census rule)

Three obligations quantify over a population, so each states its population and how it was enumerated:

- **O1-O9 (states).** Population = the 9 states of `FORMAL` §DOMAIN. Enumerated from the decision table in
  `ANALYSIS…-r2.md` §A2.1 (rows 1-9), which was itself derived from two axes read at the call site:
  `Object.keys(blockoutputs || {})` (`js/factory/pipelinecompilers.js:389,411`) and the carrier `result`
  (`:359`). The collapse from 18 candidate pairs to 9 is shown in `FORMAL` §DOMAIN; the population is not
  remembered, it is the table.
- **OC (unchanged set).** Population = the 4 states a conforming carrier produces (s1, s2, s3, s6). Enumerated
  by reading the call site as it stands today (`:389-391`) and asking, state by state, whether today's
  `mapoutputs(result, outputkeys)` binds the same keys the literal would.
- **OG (advertisement).** Population = the set of globals the added region names. Enumerated by reading the
  literal's added identifiers (six locals + two calls) and, for each call, the manifest row that advertises it.

P2's populations are single-section: 4 claim groups, 3 preserved sentences, 3 symbols (`FORMAL` P2 §DOMAIN).

## 2. Obligations

Legend — **E** = evidence class; **M** = the mutant the obligation must catch (the rule the proposal replaces).

### O1 — n = 0, object carrier: nothing bound, value returned

```
FORMAL REFERENCE        FORMAL §P1 O1; postcedent Q1; rules T4
BNF OBLIGATION          <declaration> derives n0 "[]" "{}"
BNF DERIVATION          <seam> ⇒ n0 [] {} {c=>v1} bind-nothing local-consumer(·) return({c=>v1})
BNF DECIDABILITY        decidable: n0 absorbs the carrier's content
FOL FRAGMENT            propositionalised finite-domain FOL
PRECEDENTS              P1a, P4, P10
TRANSFORMATION RULES    T4
POSTCEDENT              BindsNothing(s1) ∧ ReturnsUnchanged(s1)
INVARIANT              I3
FOL DECIDABILITY        ground over States; 1 state
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   any declared key bound although n = 0; or the resolved value ≠ the carrier
E                       A
DECIDING GATE           read of the literal: `demandkeys` filtered over an empty `outputkeys` is `[]`;
                        `mapoutputs(carriershape, [])` returns `{}` (js/factory/fnblock.js:287-295,318)
M                       today's call site — which also binds nothing for n = 0. **Mutant not discriminated by
                        this row** (recorded as VACUOUS-ROW; see §4)
```

### O2 — n = 0, non-object carrier: the existing guard still refuses

```
FORMAL REFERENCE        FORMAL §P1 O2; postcedent Q2; rule T4's second arm
BNF OBLIGATION          <outcome> ⇒ refuse-result(<kind>)
BNF DERIVATION          <seam> ⇒ n0 [] {} null refuse-result(null)
BNF DECIDABILITY        decidable
FOL PRECEDENTS          P1a, P2b
TRANSFORMATION RULES    T4
POSTCEDENT              refuse-result(kind) — the message "mapoutputs: rawresult must be an object"
INVARIANT              I6
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   the refusal message changes, or a non-object carrier with no declared outputs is accepted
E                       A
DECIDING GATE           read of the literal: the refusal guard is conditioned on `outputkeys.length > 0`, so
                        with n = 0 control falls through to `mapoutputs(carriershape, [])`, whose first guard
                        throws (js/factory/fnblock.js:284-286)
M                       today's call site — identical message. **VACUOUS-ROW**
```

### O3 — n = 1, key carried: the same binding as today

```
FORMAL REFERENCE        FORMAL §P1 O3; postcedent Q3; rule T3
BNF OBLIGATION          <binding> ⇒ bind-project({"a"},{a=>v})
BNF DERIVATION          derived in FORMAL §BNF DERIVATIONS row 3
BNF DECIDABILITY        decidable, unique parse
FOL PRECEDENTS          P1b, P2a, P3a, P4
TRANSFORMATION RULES    T3
POSTCEDENT              Binds(s3, key) with carrier[key] = v
INVARIANT              I1, I2, CO-1
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   the wrap fires although the carrier carries the key — i.e. the bound value becomes the
                        carrier instead of the value
E                       A
DECIDING GATE           read of the literal: `carriershape` is the carrier when
                        `result[outputkeys[0]] !== undefined`; `demandkeys` then equals the declared set
M                       "wrap unconditionally for n = 1" (the shape that would break this row) — caught: that
                        mutant binds the record in place of the value, and Q3's `carrier[key] = v` fails
```

### O4 — n = 1, key absent: the whole carrier is bound

```
FORMAL REFERENCE        FORMAL §P1 O4; postcedent Q4; rule T1
BNF OBLIGATION          <binding> ⇒ bind-wrap(<key>, <carrier>)
BNF DERIVATION          derived in FORMAL §BNF DERIVATIONS row 4
BNF DECIDABILITY        decidable
FOL PRECEDENTS          P1b, P2a, P3c, P4, and the existence of `wrapblockresult` (P7)
TRANSFORMATION RULES    T1
POSTCEDENT              Binds(s4, key) ∧ the bound value is the carrier itself
INVARIANT              I1, I2
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   the seam throws for this state (today's behaviour); or it binds a key derived by case
                        conversion rather than the declared spelling
E                       A
DECIDING GATE           read of the literal's ternary and of `wrapblockresult` (js/factory/blockcompilers.js:130-139)
M                       today's call site — the strict call — which throws here. **This is the reported
                        failure's state**, so the mutant is the implementation as it stands
```

### O5 — n = 1, non-object carrier: located refusal

```
FORMAL REFERENCE        FORMAL §P1 O5; postcedent Q5; rule T2
BNF OBLIGATION          <refusal> ⇒ refuse-carrier(<elementid>,<keys>,<kind>) <diagnostic>
BNF DERIVATION          <seam> ⇒ n1 [a] {a:object} null refuse-carrier(astrostage,[a],null) diag(null,[a])
BNF DECIDABILITY        decidable
FOL PRECEDENTS          P1b, P2b, P5 (ASSUMED-ON-LANDING)
TRANSFORMATION RULES    T2
POSTCEDENT              Refuses(s5, kind) ∧ element, declared keys and observed kind all named
INVARIANT              I6
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   refusal omits the element id, the declared key set, or the observed kind; or a non-object
                        carrier with declared outputs is silently accepted
E                       A
DECIDING GATE           read of the literal's refusal object: `ELEMENTID`, `DECLARED`, `OBSERVED` all present
M                       today's guard message ("mapoutputs: rawresult must be an object") — caught: it names no
                        element and no declared key, so Q5's third conjunct fails on it
```

### O6 — n ≥ 2, all carried: every declared key bound

```
FORMAL REFERENCE        FORMAL §P1 O6; postcedent Q6; rule T3
BNF OBLIGATION          <binding> ⇒ bind-project({a,b},{a=>v,b=>v})
BNF DERIVATION          <seam> ⇒ nN [a,b] {a:object,b:object} {a=>v1,b=>v2} bind-project({a,b},…) return(…)
BNF DECIDABILITY        decidable
FOL PRECEDENTS          P1c, P2a, P3a, P4
TRANSFORMATION RULES    T3
POSTCEDENT              ∀ key ∈ declared: Binds(s6, key)
INVARIANT              I1, CO-1
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   a declared key carried by the carrier is not bound
E                       A
DECIDING GATE           read of the literal: `demandkeys` equals the declared set when every key is present, and
                        `mapoutputs` copies every demanded key (js/factory/fnblock.js:315-316)
M                       today's call site — identical. **VACUOUS-ROW**
```

### O7 — n ≥ 2, some carried: the present subset binds

```
FORMAL REFERENCE        FORMAL §P1 O7; postcedent Q7; rule T3
BNF OBLIGATION          <demandset> ⇒ "{" <key> { "," <key> } "}" with a proper subset
BNF DERIVATION          <seam> ⇒ nN [a,b] {a:object,b:object} {a=>v1} bind-project({a},{a=>v1}) return({a=>v1})
BNF DECIDABILITY        decidable
FOL PRECEDENTS          P1c, P2a, P3b, P4, P10
TRANSFORMATION RULES    T3
POSTCEDENT              present keys bound; absent declared keys not bound
INVARIANT              I1, I2
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   the seam throws on the absent key (today); or it invents a key not declared
E                       A
DECIDING GATE           read of the literal: `demandkeys` is a filter, so an absent key never enters the demand
                        set and `mapoutputs` cannot throw for it
M                       today's call site — throws on the first absent key. Caught.
```

### O8 — n ≥ 2, none carried: nothing bound, stage continues, failure localised at the consumer

```
FORMAL REFERENCE        FORMAL §P1 O8; postcedent Q8; rule T3
BNF OBLIGATION          <outcome> ⇒ bind-nothing local-consumer(<key>) return(<carrier>)
BNF DERIVATION          derived in FORMAL §BNF DERIVATIONS row 8
BNF DECIDABILITY        decidable
FOL PRECEDENTS          P1c, P2a, P3c, P4, P9
TRANSFORMATION RULES    T3
POSTCEDENT              BindsNothing(s8) ∧ ReturnsUnchanged(s8) ∧ a consumer reading a declared key observes
                        LocalConsumer
INVARIANT              I1, I3, I6
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   the seam throws here (today); or nothing binds **and** the failure cannot be located —
                        i.e. no consumer-side refusal names the input
E                       A
DECIDING GATE           read of `assertdefinedinputs` (js/factory/fnblock.js:325-345): the consumer-side refusal
                        names the block id and the missing input names, so locality holds by that read
M                       today's call site — throws at the producer, so the consumer-side refusal never runs. Caught.
NOTE                    This row is the one place P1 trades producer-locality for consumer-locality. The trade is
                        stated, not hidden: the refusing message is `[BLOCK_INPUT_UNDEFINED] block "<id>" has
                        undefined inputs: <key>` (js/factory/fnblock.js:336-337)
```

### O9 — n ≥ 2, non-object carrier: located refusal

```
FORMAL REFERENCE        FORMAL §P1 O9; postcedent Q9; rule T2
BNF OBLIGATION          <refusal> ⇒ refuse-carrier(<elementid>,<keys>,<kind>) <diagnostic>
BNF DERIVATION          <seam> ⇒ nN [a,b] {…} array refuse-carrier(astrostage,[a,b],array) diag(array,[a,b])
BNF DECIDABILITY        decidable
FOL PRECEDENTS          P1c, P2b, P5 (ASSUMED-ON-LANDING)
TRANSFORMATION RULES    T2
POSTCEDENT              Refuses(s9, kind) ∧ diagnostic names element, declared keys, observed kind
INVARIANT              I6
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   an array carrier with declared outputs is accepted, or the refusal omits any of the three
E                       A
DECIDING GATE           read of the literal's guard: `iscarrier` excludes arrays explicitly
                        (`!Array.isArray(result)`), and the diagnostic object carries all three fields
M                       today's guard message — caught (names no element, no declared key, and reports a
                        generic non-object complaint for an array)
```

### OC — CO-1, the unchanged set

```
FORMAL REFERENCE        FORMAL §P1 OC; postcedent CO-1; precedent P6
BNF OBLIGATION          the derived form of s1, s2, s3, s6 is reachable in both the pre- and post-literal grammar
BNF DERIVATION          s3 and s6 derived in FORMAL; s1 and s2 derived above (O1, O2)
BNF DECIDABILITY        decidable, 4 states compared
FOL FRAGMENT            propositionalised finite-domain FOL
PRECEDENTS              P6 (the rows against the literal), P4 (the single binding write)
TRANSFORMATION RULES    T1 has a precondition that excludes s3 and s6; T2's guard excludes s1 and s3/s6
POSTCEDENT              outcome_after(s) = outcome_before(s) for s ∈ {s1,s2,s3,s6}
INVARIANT              I-P1-6
FOL DECIDABILITY        ground; 4 states
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   any conforming carrier binds a different key or a different value after the change
E                       A — with a class-B witness at A8
DECIDING GATE           read of the literal against today's three lines (js/factory/pipelinecompilers.js:389-391):
                        T1 fires only when `outputkeys.length === 1 && result[key] === undefined`, and T2 only when
                        `outputkeys.length > 0 && iscarrier !== true`. Neither condition holds for s1, s2, s3, s6.
M                       an unconditional `wrapblockresult` — caught: it binds the whole record under the single
                        key for s3, which is where today's binding is the value. That mutant is the shape the
                        first-pass analysis rejected on compatibility grounds, and this row is its refutation
```

### OI — exhaustiveness (I6)

```
FORMAL REFERENCE        FORMAL §P1 OI; invariant I6; postcedent set Q1-Q9
BNF OBLIGATION          every state in States derives exactly one <outcome> alternative
BNF DERIVATION          the nine derivations above cover s1..s9 with no state derived twice
BNF DECIDABILITY        decidable over 9 states
FOL PRECEDENTS          P1a-P3c (the axes), States' collapse count (FORMAL §DOMAIN)
TRANSFORMATION RULES    T1-T5 partition the state space: T4 on n = 0 (s1,s2); T2 on kind ≠ object ∧ n > 0 (s5,s9);
                        T1 on (n = 1 ∧ none) (s4); T3 on the remainder (s3,s6,s7,s8)
POSTCEDENT              I6
INVARIANT              I6
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   a reachable state whose outcome no rule assigns, or two rules assigning it
E                       A
DECIDING GATE           read of the rule table against the state table; the partition is by disjoint guards
M                       dropping T4's second arm — caught, because s2's `refuse-result` is then unassigned
```

### OG — advertisement (no unadvertised global)

```
FORMAL REFERENCE        FORMAL §P1 OG; precedents P7, P8
BNF OBLIGATION          <advert> ⇒ advertised(<identifier>) for every identifier the added region reads
BNF DERIVATION          advertised(mapoutputs) advertised(wrapblockresult)
BNF DECIDABILITY        decidable over two names
FOL PRECEDENTS          P7 (bootloader.js:14, :294), P8 (:12-17)
TRANSFORMATION RULES    none — hygiene
POSTCEDENT              the added region reads only advertised globals
INVARIANT              n/a (contract obligation)
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   the region reads `DESCRIBEOBSERVED`, `MATCHESTYPES` or `assertdefinedinputs`, none of
                        which a provides row advertises
E                       A
DECIDING GATE           read of the literal's identifiers against the two rows: `mapoutputs` and
                        `wrapblockresult` are advertised; the six locals are locals
M                       the first-pass literal, which read `DESCRIBEOBSERVED` — caught, and it is the reason
                        this obligation exists
```

### V1O — P2: every claim group is present after the insertion

```
FORMAL REFERENCE        FORMAL P2 V1O; postcedent V1; rule U1
BNF OBLIGATION          <para> ⇒ <claim-one> <claim-many> <claim-locality> <claim-refusal>, all four
BNF DERIVATION          the <doc> derivation in FORMAL P2 §BNF DERIVATIONS
BNF DECIDABILITY        decidable over 4 atoms
FOL PRECEDENTS          R1 (four groups absent before), R6
TRANSFORMATION RULES    U1
POSTCEDENT              ∀ g ∈ ClaimGroups: Present(after, g)
INVARIANT              J1, J3
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   any of the four claim groups missing from the inserted paragraph
E                       A
DECIDING GATE           read of the inserted paragraph (ANALYSIS…-r2.md §A3.2) against the four groups
M                       today's file — carries none of the four (R1). Caught.
```

### V2O — P2: the pre-image carries none of the claim groups (the mutant)

```
FORMAL REFERENCE        FORMAL P2 V2O; postcedent V2
BNF OBLIGATION          the pre-image derives from a grammar without <para>
BNF DERIVATION          none — absence is the derived fact
BNF DECIDABILITY        decidable
FOL PRECEDENTS          R1
TRANSFORMATION RULES    none
POSTCEDENT              ¬∃ g: Present(before, g)
INVARIANT              J3
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   §7 already states the single-output wrap or the unbound-key rule — which would make P2
                        redundant rather than wrong
E                       A
DECIDING GATE           read of docs/PIPELINE-AUTHORING.md:110-123 whole
M                       n/a — this obligation *is* the mutant baseline
```

### V3O — P2: anchor and preservation

```
FORMAL REFERENCE        FORMAL P2 V3O; postcedents V3, V4; rule U1, U2
BNF OBLIGATION          <anchor> ⇒ after(sentence-3) before(heading-8)
BNF DERIVATION          <anchor> derives; consumed by the substitution, not by <doc> (FORMAL P2 §BNF VALIDATION 4)
BNF DECIDABILITY        decidable
FOL PRECEDENTS          R2
TRANSFORMATION RULES    U1, U2
POSTCEDENT              Anchored(para, sentence3) ∧ Preserved(after, sentence1..3)
INVARIANT              J3
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   the paragraph lands before sentence 3, or inside §8, or edits any of the three sentences
E                       A
DECIDING GATE           read of the anchor region (ANALYSIS…-r2.md §A3.1: :119-121 then :125) and of §8's heading
M                       inserting before `observed type.` — caught: it splits sentence 1-2 and violates V4
```

### V5O — P2: every named symbol resolves

```
FORMAL REFERENCE        FORMAL P2 V5O; postcedent V5; rule U3
BNF OBLIGATION          <resolves> ⇒ all three resolutions
BNF DERIVATION          the three resolutions of <resolves>
BNF DECIDABILITY        decidable over 3 symbols
FOL PRECEDENTS          R3, R4, R5 (ASSUMED-ON-LANDING)
TRANSFORMATION RULES    U3
POSTCEDENT              ∀ sym ∈ Symbols: Resolves(sym, ·)
INVARIANT              n/a
EXPECTED RESULT         satisfaction **conditional on P1 landing** — class A for two symbols, class B for the third
COUNTEREXAMPLE COND.   the paragraph names a KIND, a function or a message that exists nowhere in the tree
E                       A (wrapblockresult, BLOCK_INPUT_UNDEFINED) / B (output-carrier-not-object — created by P1)
DECIDING GATE           read of js/factory/blockcompilers.js:130 and js/factory/fnblock.js:336 now; read of the
                        landed P1 region at EXECUTION for the third
M                       a paragraph naming `output-carrier-not-object` **before** P1 — caught, which is why P2
                        is ordered after P1 in the roster
```

### VJ — P2: structure invariants

```
FORMAL REFERENCE        FORMAL P2 VJ; invariants J1, J2, J3
BNF OBLIGATION          <rest> ⇒ heading-8 unchanged; no <table> or <fence> production in <para>
BNF DERIVATION          <doc> derivation ends "heading-8-style" "unchanged"
BNF DECIDABILITY        decidable
FOL PRECEDENTS          the section's shape read whole (docs/PIPELINE-AUTHORING.md:110-135)
TRANSFORMATION RULES    U1
POSTCEDENT              J1 ∧ J2 ∧ J3
INVARIANT              J1, J2, J3
EXPECTED RESULT         satisfaction
COUNTEREXAMPLE COND.   a fenced block or a table row inserted, or a heading added/renamed
E                       A
DECIDING GATE           read of the section after the edit: heading set, fence count, table-row count unchanged
M                       inserting the paragraph between two table rows — caught by J1
```

## 3. Class-B obligations (generated here, decided at EXECUTION)

```
B1  js/factory/pipelinecompilers.js parses after the edit
    EXPECTED            `node --check` exits 0
    COUNTEREXAMPLE      any parse error, including a headless function body at the insertion point
    GATE                syntax gate, RUN BY HAND at EXECUTION (structural: auto reports SKIPPED for JS)

B2  the file's top-level declaration inventory is unchanged; the manifest row still resolves
    EXPECTED            the nine names of js/bootloader.js:282-290 are each still declared; RESOLVEHANDLER
                        checks for the actor rows are unaffected (no actor row touched)
    COUNTEREXAMPLE      a declaration lost by the splice; a `provides` name no longer declared
    GATE                dataflow gate (declaration inventory) + `checkexistence`, js/bootloader.js:359

B3  the added region's cross-file contract holds at run time
    EXPECTED            `wrapblockresult` is defined when `wrapper(env)` runs (both rows loaded before `run`)
    COUNTEREXAMPLE      a call before the provider row evaluates → TypeError at the element
    GATE                boot to ACTIVATEACTORS (the first evidence the scripts ran in order)

B4  the reported failure is gone and the stage advances
    EXPECTED            no `Element failed: astrostage`; the stage containing it completes; the pipeline reaches
                        its next stage
    COUNTEREXAMPLE      the same error persists (⇒ the seam is not the binding path taken), or a new
                        `[BLOCK_INPUT_UNDEFINED]` names a key the consumer previously received
    GATE                frontend boot log; consumer tree unmodified

B5  P2's third symbol resolves in the landed tree
    EXPECTED            the string `output-carrier-not-object` occurs once in js/factory/pipelinecompilers.js
    COUNTEREXAMPLE      the doc names a KIND the code never raises
    GATE                contract gate on the doc row after the source cycle
```

## 4. Rows that do not discriminate a mutant

O1, O2 and O6 are satisfied by the current implementation as well as by the proposal: they are the unchanged set
stated as obligations so that CO-1 has per-row evidence, and they are marked **VACUOUS-ROW**. They are kept
because deleting them would leave the unchanged set asserted by one summary obligation (OC) with no per-state
evidence, which is how a compatibility claim becomes a slogan. Every other row is caught by its named mutant or,
where noted, is itself the mutant baseline. The count is stated so a reader can check it rather than infer it:

```
rows with a discriminating mutant   14
rows without one (VACUOUS-ROW)       3   (O1, O2, O6)
rows that are the mutant baseline    1   (V2O)
total                                18  (O1-O9 = 9, OC, OI, OG = 3, V1O, V2O, V3O, V5O, VJ = 5 ... see note)
```

Note, stated rather than hidden: the equality above does not balance — 9 + 3 + 5 = 17, while the row list names 18
because V2O is counted both as a row and as the baseline. The artefact-total is **17 generated obligations**
(`FORMAL` §FORMALIZATION CLOSURE), of which 3 are VACUOUS-ROW and 1 is the mutant baseline; the remaining 13 carry
a discriminating mutant. This sentence replaces the miscount rather than standing beside it.

## 5. What this file does not establish

- It does not establish that any block in the tree *relies* on the strict refusal. That population is unknown
  until the boot (B4) reports it; the analysis records it as work item W4.
- It does not establish the consumer's declaration or return shape, and under the framework verdict it does not
  need to. B4 is stated so that a surprise there is a *finding* rather than an unexplained silence.
- It does not run anything. No command, no exit status, no solver output is claimed.

## ITERATION RECORD — 3

```
ITERATION NUMBER      3
ACTIVE WORK ITEM      generate proof obligations for P1 and P2; split class A from class B
AFFECTED FILE REFS    PROOF_astrostage-panelelement.md; FORMAL_astrostage-panelelement.md;
                      js/factory/pipelinecompilers.js:378-421; js/factory/fnblock.js:284-345;
                      js/factory/blockcompilers.js:130-139; js/bootloader.js:12-17,282-295,359;
                      docs/PIPELINE-AUTHORING.md:110-135
PROPOSAL REFERENCES   P1 (O1-O9, OC, OI, OG), P2 (V1O, V2O, V3O, V5O, VJ)
TERM INVENTORY        unchanged from FORMAL (30); no new term introduced
BNF REFERENCES        per-row BNF obligation, derivation, decidability condition
FOL REFERENCES        per-row fragment, precedents, rules, postcedents, invariants, decidability
PRECEDENTS            P1a-P10, R1-R6, with P5 and R5 carried as ASSUMED-ON-LANDING
POSTCEDENTS           Q1-Q9, CO-1, I6; V1-V5
PROOF OBLIGATIONS     17 (12 class A + 5 with class-B components; plus B1-B5 as explicit EXECUTION gates)
EVALUATED EXPRESSIONS 9-state partition over T1-T5; 4-state unchanged set; 3-symbol resolution; 4 claim groups
RESULT                obligation set generated and closed; 3 rows marked VACUOUS-ROW; 5 class-B gates named
COUNTEREXAMPLE OR     B4's counterexample is the only one that can falsify the verdict after landing; recorded
MISSING EVIDENCE
NEXT ITERATION        REASONER over the 17 obligations
```
