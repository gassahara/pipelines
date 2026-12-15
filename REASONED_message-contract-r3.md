# REASONER: message-contract-r3

Evaluates the obligations of `PROOF_message-contract-r3.md` against `FORMAL_message-contract-r3.md` and the
frozen proposals of `ANALYSIS_message-contract-r4.md`. Method per obligation (16 steps summarised): resolve
formal reference → resolve premises → bind concrete facts (line readings) → instantiate variables → evaluate
BNF derivations (LLM) → evaluate BNF validity (LLM) → evaluate BNF decidability (finite) → evaluate FOL
expressions (finite-domain) → evaluate precedents → evaluate transformation rules → evaluate postcedents →
evaluate invariants → evaluate FOL fragment membership → evaluate decidability conditions → search
counterexamples (mutant test: the replaced source text fails its postcedent) → verdict. Status words written
after the reads; rows below are the evaluation record.

## Verdict rows

| proposal | obligations | verdict | basis (summary) |
|---|---|---|---|
| P1 | P1.O1-O5 | 5 PROVEN | OLD span `mailactor.js:50` and return literal `:91` read; `structure()` `messagetypes.js:116-129` read; throw `:560-562` quotes `VALIDATION.error`; 7 reason literals enumerated; mutant (current `{valid,error,type}` literal) fails Q2 |
| P2 | P2.O1-O5 | 5 PROVEN | spread loop `:547-554` read; `project` `:174-181` read; envelope keys `:26-34` read; unresolved branch stated; `GETLAYOUT` iface `renderactorhandlerqueries.js:13-15` = `{ID}`; mutant (flat spread) fails Q1 |
| P3 | P3.O1-O5 | 5 PROVEN | switch cases `:282-321` = 40 names matching r4 `<command>`; `canonical` compiler `:126-191` separate; 29 read-type rows checked against read ifaces (settlement examples: relayout `renderactorrelayout.js:595-599`, setlayout `renderactorhandlersetters.js:50-53`, check* `renderactorhandlerlayout.js:1-40`, getviewport `renderactorhandlerqueries.js:16`); 11 BOUNDARY rows marked; `:397` anchor exists; mutant (union outbound) fails Q4 |
| P4 | P4.O1-O5 | 5 PROVEN | functions `mailactor.js:38-45,50` exist; provides row `bootloader.js:116-121` lacks five names; `checkexistence` `:473-480` iterates provides; reader returns `structure()`; mutant (unexported) fails gate criterion |
| P5 | P5.O1-O5 | 5 PROVEN | two-site resolution `mailactor.js:58-65`; `GETMESSAGETYPE` `messagetypes.js:7-12` earlier load; `MESSAGEREGISTRY.validate` `:190-245` body; type-value acceptance `:535-541`; mutant (duplicate resolution) fails Q1 |
| P6 | P6.O1-O5 | 5 PROVEN | undefined skip `:76`; undeclared branch `:78-89`; required check `messagetypes.js:140-145`; three cases stated; mutant (two-case policy) fails criterion |
| P7 | P7.O1-O5 | 5 PROVEN | constructors `:42-48`; `kindmatches` one level `:35-40`; `structure()` shape `:116-129`; optional map/items stated; recursive nested claim decided on finite spec tree; mutant (bare `objecttype()` closed) fails Q2 |
| P8 | P8.O1-O5 | 5 PROVEN | `validate` one level `:131-151`; envelope list `:26-34` single-constant rule; reason subset + path grammar stated; no-mutation/never-throw stated; provides row `bootloader.js:25-30` lacks `MAILPARSE`; mutant (`validate` as parser) fails nested Q1 |
| P9 | P9.O1-O5 | 5 PROVEN | `INVOKEHANDLER` `:140-158` (`:152` extract, `:153` call); failure-return position feasible; handler signatures `(ENV, ARGS)` at registrations; exact parse-failed literal stated; `EXTRACTPAYLOAD` strips envelope `:129-133`; mutant (raw ARGS) fails Q1 |
| P10 | P10.O1-O5 | 5 PROVEN | validation block `:558-567`; consume-time `:701-706`; unknown/no-interface branches `:539,:564-567`; throw literal components stated; wrapper mechanical check stated; mutant (two validators) fails Q4 |
| P11 | P11.O1-O5 | 5 PROVEN | `exchange` 6-arg `:1`, `sendandawait` 5-arg `:24`; `null` context `:8,:19`; `CONTEXT` 7th param of `SENDINSTRUCTION` `:529,:556`; `id`/`cmd` closure `:210,:222`, send `:357`; guarded suffix stated; mutant (context not forwarded) fails Q1 |
| P12 | P12.O1-O5 | 5 PROVEN | 17 blockprops all present in compiler reads `:226-276`; `idexempt` `renderactorprimitives.js:36`; derivation rule GA4 single-source; uppercase injective over the 17 names; `:397` anchor and diagnostic literals stated; mutant (two tables) fails Q1 |
| grammar (term completeness) | 12 rows (7/7, 5/5, 6/6, 3/3, 5/5, 4/4, 6/6, 8/8, 5/5, 6/6, 6/6, 7/7) | 12 PROVEN | every term of each proposal's inventory mapped to `<term>`/`<claim>` productions and FOL signature; BNF validation LLM-evaluated |

## Totals (computed from the verdict rows above)

Obligation rows: 60 (proposal) + 12 (grammar) = 72. Verdicts: 72 PROVEN, 0 VIOLATION, 0 UNDECIDABLE, 0
TREE-VIOLATES-by-design. Mutant runs: 60 group mutants, each the replaced source text; none passed its
postcedent (each recorded as failing), so no obligation is vacuous. BOUNDARY facts (11 unread receiver
declarations) are carried in P3/P12 as compile-gate-enforced rows, not as proof rows; they are named in the
artefact and do not sit in this table.
Every obligation in the table is PROVEN.
REASONER outcome: CLEAN.

## Completion statement

The proposal set P1-P12 is fully specified (ANALYSIS r4, GA1-GA7 closed), fully formalized (FORMAL r3, 12
sections with BNF, FOL fragment, precedents, transformation rules, postcedents, invariants, decidability), and
fully reasoned (this artefact, 72/72 PROVEN, mutant-checked). `UNDECIDABLE` count: 0. Cycle halt condition 3
(ALL TASKS COMPLETE) reached. Semantic freeze (operator `$M freeze P1 P2 ... P12`) is the operator's act; this
pass does not run ledger commands.
