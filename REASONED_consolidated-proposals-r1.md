# REASONED: consolidated-proposals-r1 (iteration 1 outcome)

Reasoning over `PROOF_consolidated-proposals-r1.md`.

Result: 73 obligations — 66 PROVEN, 7 VIOLATION, 0 UNDECIDABLE. The cycle does NOT halt at iteration 1: seven
violations remain, all of one of two classes.

1. Cross-artefact literal drift (6 violations: RR1.FORM, RR2.FORM, RR3.SPEC, RR3.FORM, RR4.SPEC, RR4.FORM).
   The proposals were written in different passes and two literals diverged each time:
   a. RR1 drift KIND names (r1 vs r2/r3).
   b. RR2 compiler parameter names (same four positions, two spellings).
   c. RR3 record field names (r1 vs r3 doc) and the undeclared-command result (null+refusal vs fallback).
   d. RR3/MC13 precedence unstated though both rewrite the same two tables.
   e. RR4 row count 56 vs 55 (docset is 55: L01-L04, L06-L56).
   f. RR4 parse-result shape (r1 `{ok, profile, errors}` vs r3 `{valid, errors, rows}`) diverging from the
      declared parser-result convention of MC8.
   Each has a single decidable resolution already named in ANALYSIS r1 §2 (V5/V6): adopt one literal, state the
   definition, derive the other artefacts from it. These are specification repairs, not design changes: no
   proposal's intent or acceptance semantics changes.

2. Documentation text contradicting the materialized source (1 violation: DOC-MC). Three statements in
   `ANALYSIS_registry-rulesets-r3.md` part (a) were written from memory of the pre-materialization drafts and
   are wrong against `messagetypes.js` and `mailactor.js` as read this iteration (MAILPARSE argument order and
   result shape; MAILPARSEMEMBERMAP as parser not descriptor map; MAILACTORRESOLVETYPE accepting only a string).
   The governing proposal text (MC8) is correct; only the R8 doc text must be rewritten from the measured
   signatures. Resolution: corrected doc text is fixed in place (iteration 2), derived from the source lines
   cited in PROOF.

No obligation failed on grounds of intent, grounding, or mechanical checkability: every proposal is grounded in
read source and carries at least one literal or predicate check.

Next iteration (2) must: (a) write the six literal resolutions into a FORMAL revision (definitions D-MANIFEST',
D-EXT', D-LEG', D-DQ'), (b) state the corrected DOC text against source, (c) re-discharge the 7 obligations and
confirm 73 PROVEN / 0 VIOLATION / 0 UNDECIDABLE. Halt condition: all proposals fully specified, formalized and
reasoned — 0 violations, 0 undecidable.
