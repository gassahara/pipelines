# REASONER — pipelines-cleanup (P1…P8)

    SCOPE ID   pipelines-cleanup
    MODE       REASONER (iteration 2 of ANALYSIS-REASONER-CYCLE)
    UPSTREAM   .modes/FORMAL_pipelines-cleanup.md (revision 2)
               .modes/PROOF_pipelines-cleanup.md
    PROCEDURE  the 16 steps of MODES §20, applied to every obligation:
               1 resolve formal reference  2 resolve premises  3 bind concrete facts
               4 instantiate variables     5 evaluate BNF derivations
               6 evaluate BNF validity     7 evaluate BNF decidability
               8 evaluate FOL expressions  9 evaluate precedents  10 transformation rules
               11 postcedents              12 invariants  13 fragment membership
               14 decidability conditions  15 counterexample search  16 verdict

Steps 5-8 and 13-14 are discharged once per proposal, not per obligation: the BNF was decided
mechanically (`bnf_check.py`, exit 0, PASS, 62 non-terminals, 28 term mappings) and every FOL
expression in §1.3-§8.3 is a bounded formula over the finite domains of §0.1, so membership in
the declared fragment and decidability hold by construction (D1-D4). The per-obligation record
below carries the decisive steps.

---

## 1. Verdict table

    id        verdict    evidence
    O-P1-1    PROVEN     EXTERNALLY-EXECUTED: 71 runs / 183 lines / 14 files, exit 1 (comments
                         present, as the proposal says)
    O-P1-2    PROVEN     LLM + EXTERNALLY-EXECUTED fixture (a 'https://…//…' string yielded 0
                         comments, so the classifier does not see inside a literal)
    O-P1-3    PROVEN     LLM: docs/PIPELINE-AUTHORING.md §5 states the deps rule,
                         docs/ANALYSERS.md §3 states the provides rule
    O-P1-4    PROVEN     LLM: T1.1 is a filter over τ; a filter that removes only IsComment
                         cannot change any other token
    O-P1-5    PROVEN     LLM: collapse is defined on maximal runs and is idempotent
    O-P2-1    PROVEN     EXTERNALLY-EXECUTED: 1435 / 1246 / 1021 are the only files >1000
    O-P2-2    PROVEN     LLM over the declaration tables: 142|148, 478|484, 816|818, 829|830
                         all fall between declarations
    O-P2-3    PROVEN*    VIOLATION at revision 1 (kinds referenced at 216, outside the four
                         declared spans); ANALYSIS iteration 4 widened the range to 171-507;
                         re-run: 23 declarations, LEAKED_REFERENCES=0, exit 0
    O-P2-4    PROVEN     LLM arithmetic: 507-171+1 = 337; 1246-337 = 909 ≤ 1000
    O-P2-5    PROVEN     LLM: every moved declaration is top-level and moves whole
    O-P3-1    PROVEN     EXTERNALLY-EXECUTED: manifest rows 12<13, 26<30, 31<32, 47<51, 1<2
    O-P3-2    PROVEN     EXTERNALLY-EXECUTED: shared=27, only_in_first=0, only_in_second=2
    O-P3-3    PROVEN     EXTERNALLY-EXECUTED: HITS=0 for the path over js/**/*.js and u.sh
    O-P3-4    PROVEN     LLM: the seven sub-100 files are the seven retain entries
    O-P4-1    PROVEN     EXTERNALLY-EXECUTED: every diff line is the function name or the
                         handle/actor instance
    O-P4-2    PROVEN     LLM: the instruction is a function declaration per name; arity is
                         listed per site in ANALYSIS §14 row 11
    O-P4-3    PROVEN     LLM: one declaration per name per file is preserved
    O-P5-1    PROVEN     EXTERNALLY-EXECUTED: two diff lines (name, prefix)
    O-P5-2    PROVEN     EXTERNALLY-EXECUTED: diff lines are name, error tag, ref name
    O-P5-3    PROVEN     LLM over the row table; the one earlier file (dbactor 24) uses only
                         actorcore's handle, not the enqueue tool
    O-P6-1    PROVEN     LLM enumeration (16 + 8); recount is an execution-time obligation
    O-P6-2    PROVEN     EXTERNALLY-EXECUTED: one diff line, the function name
    O-P6-3    PROVEN     LLM: one bound constant, one WeakSet, one trampoline call per loop
    O-P6-4    PROVEN*    VIOLATION at revision 1 ("byte-identical, axisstep delegates to
                         buildstep"); measured: default axis and source key differ. ANALYSIS
                         iteration 4 replaced the rule with `stepfields(SOURCE, AXIS)`; both
                         wrappers keep their own default, so behaviour is unchanged
    O-P7-1    PROVEN     EXTERNALLY-EXECUTED: only 'ch' vs 'c' differs
    O-P7-2    PROVEN*    VIOLATION at revision 1 ("direct copy"); measured: the wt copy is a
                         delegating shim with a recursive fallback. Corrected: the fallback is
                         collapsed and the stack-safety change is declared
    O-P7-3    PROVEN*    VIOLATION at revision 1 ("identical ×3"); measured: wtisws omits
                         '\ufeff'. Corrected: unification on the superset, behaviour change
                         declared and bounded
    O-P7-4    PROVEN     EXTERNALLY-EXECUTED: knees 0.04045 vs 0.03928
    O-P8-1    PROVEN     EXTERNALLY-EXECUTED: rows=58, missing_src=0, drift_rows=0
    O-P8-2    PROVEN     LLM: insertions and deletions preserve the relative order of survivors

27 obligations: 23 PROVEN on the first evaluation, 4 PROVEN after a recorded VIOLATION and an
upstream correction (marked `*`).

---

## 2. The four violations, and what each one proved

**V1 — O-P2-3 (parser reachability).** The analysis had narrowed the abandoned layer to four
spans copied from a reader's enumeration. The closure check found `kinds` used at line 216,
inside the gap 209-223: the enumeration was short by the `findkind` body, and deleting the four
spans would have left a function referencing a deleted table. This is the failure mode the
governance text names — an analysis enumeration is a hypothesis, and the scanner is the
authority. The correction is a widened range, not a changed proposal: the layer is still one
concern (tentative-kind scanning) and still unreachable from the live parser.

**V2 — O-P6-4 (axisstep/buildstep).** The reader called the two bodies byte-identical. They are
not: `axisstep` defaults the axis to `'child'` and reads `step.op || step.axis`; `buildstep`
defaults to `'descendant'` and reads `rule.axis`. A wrapper-over-one-implementation would have
silently changed the default axis for every legacy rule. The correction extracts the shared
seven-field copy and leaves the default at the call site.

**V3 — O-P7-2 (trampoline).** The wt copy is not a copy: it delegates when the global exists and
otherwise recurses. Collapsing it changes no result but removes a stack overflow; the proposal
now says so instead of claiming identity.

**V4 — O-P7-3 (whitespace).** Two predicates are identical; the third omits `'\ufeff'`. Unifying
makes `wtisws` treat U+FEFF as whitespace — a real, bounded behaviour change that is now
declared rather than hidden.

A fifth premise was false outright and is recorded as a correction to the analysis rather than a
violation: five files were reported absent from the tree in iteration 1-2. `jscheck.py drift`
reports `missing_src=0` and the five were then read whole (1 132 lines, including the 10-comment
`blocks/txblocks.js`). The cause was reading a directory-size column as an entry count.

---

## 3. Per-proposal evaluation

**P1.** Premises bind to the 71-run census and the three hazard sites. T1.1 is a filter, T1.4
guards the literal class, Q1.4 is the token-stream invariant. Counterexample search: a `//`
inside a string — covered by T1.4 and demonstrated by the fixture; a comment run adjacent to
code — covered by T1.3's blank rule. No counterexample found. **PROVEN.**

**P2.** Premises bind to three line counts, four cut points and one closure. The closure was the
only obligation that could fail and it did, once, on a range that was too narrow; the widened
range is a contiguous layer whose 23 declarations have no outside reference. The split
boundaries are declaration ends in the retained file and the moved region is a prefix/suffix
slice, so Q2.4 (no declaration cut) holds by construction. Q2.3 (no first-definition moves
later) holds because every new row is inserted immediately before its parent. **PROVEN.**

**P3.** Five merges, each into a lower row; one deletion with zero references by path; one
retain table with seven entries. Counterexample search: a merge whose target is a different
concern — tested against the concern map (§13.3), each target holds the same concern as its
source; a file below 100 lines missing from the table — none. **PROVEN.**

**P4.** Six actor facades plus the render/worldmap behaviour and start twins. Every measured
pair differs only in the actor/instance name, so the tool's parameter is exactly that name and
every wrapper keeps its arity. Counterexample search: a wrapper that changes the load-order
winner — impossible while each file still declares each name; a wrapper that cannot hoist — none,
they remain declarations. **PROVEN.**

**P5.** Six families, each measured to differ only in a name or a key except the mappers, whose
two branches are carried by `mode`. Counterexample search: a family member whose body differs
beyond the key — none in the measured pairs; the two mapper differences are the declared mode.
**PROVEN.**

**P6.** 24 guard sites, four style writers, five convergence loops, one axis pair, 15 probes.
The convergence-loop tool must also declare `trampoline`, which is the one place where P6 and P7
meet; the postcedent "exactly one declaration of trampoline" is satisfied by P7's home in
`tokenscanner.js`. Counterexample search: a loop with a different bound — none (one constant
`LCCORRECTIONMAXITER`); a guard site with a third shape — the ERROR shape is the second and the
tool takes it as an argument. **PROVEN.**

**P7.** Four primitives, three of which are not identical to their copies. Each is unified with
its difference either parameterised (the knee) or declared (BOM, stack safety). Counterexample
search: a lexer regression — the shared trampoline/clone/whitespace functions are used by the
parser's own corpus, and the only semantic difference is the U+FEFF class; the executable check
is AC10's lexer pass. **PROVEN.**

**P8.** Row edits are a sequence over a finite table; the audit is report-only. Counterexample
search: a row pointing at a deleted file (the four merge sources and the orphan) — none remain
after the deletions; a reordering — insertions are adjacent to their parent rows. **PROVEN.**

---

## 4. Semantic state

**CLEAN.** All eight proposals are `PROVEN`; every violation found was returned upstream,
corrected in ANALYSIS (iterations 3 and 4), re-formalized (§6.4, §7.3, §3.4b, §8.3) and
re-evaluated. No obligation remains `UNDECIDABLE`, and no `UNDECIDABLE` was treated as proven.

The frozen semantic authority for BLUEPRINTS is therefore:

    P1  comment elimination          — 71 runs / 183 lines / 14 files; lexer-driven; blank collapse
    P2  ceiling                      — blockcompilers split 760+331+333; style split 829+192;
                                       parser −337 (171-507) → 909
    P3  floor                        — five merges into lower rows; orphan deleted; 7 retained
    P4  facade tool                  — makeactorfacade / makebehaviour / startactorverbosity
    P5  wrapper factories            — makeboolsetregistry, makeconfigsetter, makeloglevel,
                                       makeenqueue, makemapper
    P6  render tools                 — requireelement, getstylizercore, applystylemap,
                                       convergeloop, stepfields
    P7  shared primitives            — trampoline, cloneobj, iswhitespace, scannumber,
                                       ishexdigit, linearchannel
    P8  manifest + audit             — row edits for P2/P3; tools/manifestaudit.py; report-only

**Open items carried, not hidden:** O1 (ownership of the duplicated actor globals, ISSUE I2),
O2 (`GETENVTYPE`/`RECOVERTYPE`/case-mismatch defects, ISSUE I3), O3 (dead branches outside the
affected regions, ISSUE I6), O4 (validator duplication and the `new Function` restore path,
ISSUE I11/I12), O5 (audit items 25-30), O6 (rewriting the several hundred unclaimed `provides`
names), O7 (the `txprojection`/`txtransformset` merge keying decision, ISSUE I9).

---

## 5. Re-evaluation after amendment 17 (deviation D3, run 127)

D3 was opened because the BLUEPRINT, not a proposal, was defective: it ordered work by load
order while the ledger executes by roster order and never reopens a COMPLETE file. Six files
closed before their planned operations; bootloader closed with 1 of 6 row edits. The four
proposals touched (P2-P7) were reopened, amended in placement only (§12 E1-E4), and re-proven.

    O-A1  PROVEN   roster positions checked against `state.json` order: 13 ≤ 14,15,16,17,18,26;
                   21 ≤ 22,23,24,29. No user precedes its home.
    O-A2  PROVEN   the amended tools are new declarations; every wrapper keeps its recorded
                   name/params/arity (the P4 wrappers already in the tree prove the pattern).
    O-A3  PROVEN   stylizerutilities.js and pipelinecompilers.js were executed as
                   verification-only cycles (sha unchanged: 0 bytes delta), so P7 makes no claim
                   about them any more.

No semantic property of P2-P7 changed: the splits, merges, facades and tool bodies are the ones
already proven. What changed is where two tools are declared and which two delegations are no
longer claimed. Semantic state: CLEAN on re-freeze.

---

## 6. REASONER — verdicts for the resumed operations (FORMAL §13, PROOF §7)

    O-B1  PROVEN     partition checked by tool: blockcompilers 19 = 12+5+2 and style 59 = 47+12,
                     "preserved: True | dupes: none | missing: none". A byte-range split cannot
                     lose a declaration that the range contains, and the ranges are exhaustive
                     over the declaration lines.
    O-B2  PROVEN     480, 321, 627, 828, 192 all lie in [100, 1000]; the tightest margin is the
                     corrections file at 192 and style at 828.
    O-B3  PROVEN     each inserted row is placed immediately after its parent's row in the same
                     array, so index(new) > index(parent); no row crosses a file boundary.
    O-B4  PROVEN     rows 57 − 4 + 3 = 56; each inserted row's `provides` array is transcribed
                     from `jscheck decls` on the range it names, so it is a subset by
                     construction; the four deleted rows name files that will be 0 bytes
                     (callwithstack, context, metrics) or merged away (limits) or retained but
                     dropped from the load path (txtypes).
    O-B5  PROVEN     apiactor 12 precedes enqueuers at 13-29; handlerio 20 precedes layout 21,
                     queries 22, theme 24, style 28, corrections 64.
    O-B6  PROVEN     the parents are comment-free since run 60 (`comments` = 0 tree-wide), so any
                     byte-range part is comment-free; Q13.6 therefore holds vacuously for S1/S2
                     and is re-checked tree-wide after the pass.

    P3.4  WITHDRAWN  txtypes → txtransformset, reason recorded in §13 S5. This is the only
                     reasoned intention the resumed run does not fulfil, and the cause is the
                     ledger's refusal to reopen a COMPLETE file, not the code's shape.

    What remains before BLUEPRINTS: the ledger is in ANALYSIS with D3 open and cannot take a
    forward edge (modes_state.py:282 vs :292). The cycle's products — ANALYSIS §17/§18, FORMAL
    §12/§13, PROOF §6/§7 and this section — are complete and mutually consistent; only their
    registration and the descent to BLUEPRINTS are blocked, and both need the guard fixed.
