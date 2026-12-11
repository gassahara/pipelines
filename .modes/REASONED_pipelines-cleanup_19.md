# REASONED — pipelines-cleanup — 19

    INPUT   ANALYSIS 19 + 20, FORMAL 19 (A1-A6, OD1-OD5), PROOF 19 (O1-O7)
    MODE    REASONER (cycle iteration 4)
    RESULT  P9 ACCEPTED · P10 ACCEPTED · P11 ACCEPTED · P12 CONDITIONAL-ACCEPTED

## R1. EVALUATION OF P9

    What it claims   the two actor tools should have one home, actorcore, before every consumer.

    What the analysis actually established   the current tree already satisfies A1 for both tools:
    mailactor's row (105) precedes worldmap (111) and renderactor (179); actorcore's row (43)
    precedes all seven facade consumers. So P9 is NOT required to explain the observed error, and
    an argument that it is would be false.

    What justifies P9 anyway   the observed failure requires a consumer newer than its declarer,
    which in this tree can only be a partial deployment. Under partial deployment, the number of
    files whose staleness breaks the actors is what decides whether the page boots. Today that
    number is two (actorcore, mailactor). After P9 it is one, and it is the earliest actor row.
    That is a reduction of a measured quantity, not a stylistic preference.

    Contract risk   O5 discharges it: the moved text is verbatim, the only free identifier is
    consumed at call time.

    VERDICT   ACCEPTED. Justification stated as robustness, not as the cause of the reported error.

## R2. EVALUATION OF P10

    What it claims   claims in `provides` turn silent absence into a named boot failure.

    Evidence   Gate iterates provides (294-301); runpipelineboot collects existencefailures
    (352-355) and reports them (339-343). Nine Introduced names are currently in no array (O3
    premise), so today each of them can be absent with every gate green.

    Limit, stated plainly (O4)   the aggregate report happens after the manifest is attempted, so a
    ReferenceError during a consumer's evaluation still aborts that file first. P10 does not
    prevent the abort; it guarantees the abort is also reported with a name instead of remaining a
    console exception with no boot record. That is the honest extent of the proposal, and the
    proof says so rather than claiming prevention.

    VERDICT   ACCEPTED.

## R3. EVALUATION OF P11

    What it claims   the load-time dependency class gets an explicit witness table.

    Evidence   the class went unaudited: the table did not exist before this amendment, which is
    why a load-time binding could be introduced in P4-P6 without anyone asking whether the producer
    preceded the consumer.

    Cost   none in code; one table in the plan.

    VERDICT   ACCEPTED.

## R4. EVALUATION OF P12

    What it claims   the loader's base must be the published base.

    Why it is conditional and not decided here   Base is "FRAMEWORK/js/" locally (bootloader.js:363).
    The only witness about the published layout is a served URL, /pipelines/js/actors/…, which is
    inconsistent with the local literal. A literal that contradicts a served request is evidence
    that the two are different revisions; it does not by itself say which one to change, because a
    FRAMEWORK wrapper may exist in the published tree that this repository does not contain.

    Decision rule, stated so it cannot be read as doubt   if a single request for the bootloader's
    computed URL succeeds, P12 is unnecessary. If it 404s, the base is wrong and becomes "js/".
    This is one observation, not an open design question.

    VERDICT   CONDITIONAL-ACCEPTED.

## R5. WHAT THE CYCLE REFUSED

    R5.1  Lazy facades (rejected in FORMAL R2). Deferring construction would move the failure from
          load time to first call — later, quieter, and it would still be a ReferenceError. It
          trades a loud defect for a silent one.
    R5.2  A matcher-based guard (rejected in FORMAL R1). LoadConsumes is a depth-0 and
          evaluation-time property; a string search cannot decide it, and the ten sites in P11.2
          are exactly the ones a naive pattern would both miss and over-report.
    R5.3  Declaring the reported error a deployment artefact and closing it. The deployment is the
          sufficient condition, but the class it exposed is real and is now covered by P10 and P11.

## R6. SEMANTIC STATE

    P9   fully specified (P9.1-P9.4), formalised (A1 + precedents), proven (O1, O5, O6)
    P10  fully specified (P10.1-P10.3), formalised (A2, A4, A6), proven (O3, O4, O7)
    P11  fully specified (P11.1-P11.2), formalised (witness set for A1), proven by transcription
    P12  fully specified (P12.1-P12.3) with a stated decision rule; formalised as base parity

    No proposal is left unsupported, and no proposal claims more than its proof discharges.

    READY FOR FREEZE: yes. Materialisation requires a BLUEPRINT cycle; file cycle order is
    actorcore → mailactor → bootloader (amendment 20 §12), all three inside one cycle.
