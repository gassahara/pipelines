# PROOF-GENERATION — pipelines-cleanup (P1…P8)

    SCOPE ID   pipelines-cleanup
    MODE       PROOF-GENERATION (iteration 2 of ANALYSIS-REASONER-CYCLE)
    UPSTREAM   .modes/FORMAL_pipelines-cleanup.md (revision 2: §6.4 and §7.3 corrected in
               ANALYSIS iteration 4 after REASONER measured two false premises)
    OBLIGATIONS 27

Each obligation names its formal reference, the precedents bound to concrete facts, the
expected result, the counterexample condition that would falsify it, and the evidence class.
The 16-step REASONER procedure is applied to every one; the record is in
`.modes/REASONED_pipelines-cleanup.md`.

---

## P1 — comment elimination

    O-P1-1  REF  §1.3 P1.1, Q1.1.
            EXPECT  the census is exactly 71 runs / 183 lines / 14 files.
            CE      a comment token in any file outside the fourteen.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck comments, exit 1 on the present tree).

    O-P1-2  REF  §1.3 P1.2-P1.4, T1.4, Q1.2.
            EXPECT  after T1.1 the three https:// literals and the tokenscanner '/'-'*'
                    literals are byte-identical, and no literal token became a comment.
            CE      any literal token whose text is shorter after the strip, or any file where
                    a string token count changes.
            EVIDENCE LLM-EVALUATED over the tokeniser's state machine + EXTERNALLY-EXECUTED
                    (fixture: planted 'https://example.test/a//b' reported 0 comments).

    O-P1-3  REF  P1.5.
            EXPECT  the two rule-bearing comments' content is stated in docs §5 and §3.
            CE      neither document states the deps-from-global-scope rule or the
                    provides-is-a-claim rule.
            EVIDENCE LLM-EVALUATED (parent read both documents whole).

    O-P1-4  REF  T1.1, Q1.4, I1.1.
            EXPECT  filter(τ, ¬IsComment) is unchanged for every file.
            CE      a token removed that IsComment does not classify.
            EVIDENCE LLM-EVALUATED (the removal is defined as a filter over the token stream).

    O-P1-5  REF  T1.3, Q1.3, I1.2.
            EXPECT  collapse is idempotent and yields no run ≥2.
            CE      a second application changing a file.

## P2 — file ceiling

    O-P2-1  REF  §2.3 P2.1-P2.3, Q2.1.
            EXPECT  exactly three files exceed 1000 (1435, 1246, 1021) and no other.
            CE      a fourth file with Lines(f,k), k>1000.
            EVIDENCE EXTERNALLY-EXECUTED (per-file total_lines, six read reports; txblocks 856
                    is the largest survivor).

    O-P2-2  REF  P2.4, T2.1, Q2.4.
            EXPECT  the cuts fall between declarations: 142|148, 478|484, 816|818;
                    829|830.
            CE      a declaration spanning one of those boundaries.
            EVIDENCE LLM-EVALUATED over the declaration tables of READ_G4 and READ_G3.

    O-P2-3  REF  P2.5, T2.3.
            EXPECT  0 references to the 23 layer names from outside 171-507.
            CE      any occurrence of one of them outside the range.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck closure; first run found `kinds` at 216,
                    ranges widened, second run exit 0).

    O-P2-4  REF  T2.4, Q2.1.
            EXPECT  1246 − 337 = 909 ≤ 1000, so the conditional split does not fire.
            CE      a measured value >1000 after deletion.

    O-P2-5  REF  Q2.2, I2.2.
            EXPECT  the tree's global name set is unchanged by the split.
            CE      a name declared only in the pre-split file and in no part.
            EVIDENCE LLM-EVALUATED (every moved declaration is top-level; the parts are the
                    whole file minus nothing).

## P3 — floor, merges, orphan

    O-P3-1  REF  P3.1-P3.4b, T3.1, I3.1.
            EXPECT  the five merges are into earlier rows (12<13, 26<30, 31<32, 47<51, 1<2).
            CE      a merge into an equal or later row.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck manifest lists rows 1..58 with their src).

    O-P3-2  REF  P3.5, Q3.4.
            EXPECT  the orphan declares 27 names, all declared by the live file; 0 names
                    only in the orphan.
            CE      any only-in-orphan name.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck cmpdecls: shared=27, only_in_first=0,
                    only_in_second=2: MATCHESTYPES, DESCRIBEOBSERVED).

    O-P3-3  REF  P3.6.
            EXPECT  no row names factory/pipelinecompiler.js and no file under js/ or u.sh
                    references that path.
            CE      a string or identifier equal to the path.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck refs "factory/pipelinecompiler.js":
                    HITS=0 over js/**/*.js and u.sh; the only "pipelinecompiler" string in the
                    tree is the manifest's factory/pipelinecompilers.js at bootloader.js:219).

    O-P3-4  REF  Q3.1, I3.2.
            EXPECT  after merges the files below 100 lines are exactly domqueryconstants (34),
                    contract (55), debugformatter (63), maybe (64), domref (73), txnode (95),
                    renderactorevents (97) — seven, all retained.
            CE      a sixth file below 100 with no retain entry; or a retained file whose stated
                    blocking row does not precede it.

## P4 — actor facade

    O-P4-1  REF  P4.1-P4.3, T4.2, Q4.2.
            EXPECT  the seven facade trios differ only in the handle-instance name;
                    RENDERBEHAVIOR/WORLDMAPBEHAVIOR differ only in the actor string.
            CE      a differing clause other than the instance/actor name.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck compare on api/db, render/worldmap, and the
                    behaviour pair: every diff line is the name or the instance).

    O-P4-2  REF  P4.5, Q4.1, I4.2.
            EXPECT  every wrapper keeps name, parameter list and arity, and remains a function
                    declaration (hoisted).
            CE      a wrapper written as an assigned function expression, or a changed arity.

    O-P4-3  REF  I4.1.
            EXPECT  the load-order winner of SUBMIT/EXPECT/GETACTIONRESULT is unchanged.
            CE      a file that stops declaring a name it declares today.

## P5 — wrapper factories

    O-P5-1  REF  P5.4, T5.2, Q5.1.
            EXPECT  bootloadermailboxconfig and appinitmailboxconfig differ only in the function
                    name and the 'BOOTLOADER'/'APPINIT' prefix.
            CE      any other difference.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck compare: two diff lines, both the name/prefix).

    O-P5-2  REF  P5.1, Q5.2.
            EXPECT  the five boolean-set registries differ only in the ref variable and the
                    error tag.
            CE      another difference.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck compare actorcore 484-504 vs 511-531: name,
                    error tag, ref name; nothing else).

    O-P5-3  REF  P5.2, Q5.3.
            EXPECT  each tool is placed in a file whose row precedes every user's row.
            CE      a user file with a lower row index than its tool.
            EVIDENCE LLM-EVALUATED over the row table (mailactor row 25 precedes the actor rows
                    that consume it, except dbactor row 24 which uses only actorcore's handle).

## P6 — render DOM tools

    O-P6-1  REF  P6.1, T6.1, Q6.1.
            EXPECT  16 SKIPPED-shape guard prologues and 8 ERROR-shape ones.
            CE      a guard site with a third shape, or a site that is not a guard.
            EVIDENCE LLM-EVALUATED enumeration (READ_G3 §14); recount at materialisation.

    O-P6-2  REF  P6.3, T6.2, Q6.2.
            EXPECT  SETPOSITION and SETSTYLE differ only in their function name.
            CE      a body difference.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck compare: one diff line, the name).

    O-P6-3  REF  P6.4, T6.3, Q6.3.
            EXPECT  the five correction bodies share one control flow, differ in one check and
                    one mutation, and all call the undefined `trampoline`.
            CE      a loop with a different bound, a different visited structure, or no
                    trampoline call.
            EVIDENCE LLM-EVALUATED (READ_G3 886-1021).

    O-P6-4  REF  P6.5, T6.4, Q6.4.
            EXPECT  axisstep/buildstep share the field-copy loop and differ in default axis and
                    source key.
            CE      a further difference inside the loop, or an identical default.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck compare: name, axis expression, default, and
                    the returned variable — the seven optional fields are identical).

## P7 — shared primitives

    O-P7-1  REF  P7.4, T7.5, Q7.2.
            EXPECT  the two ishexdigit bodies are identical apart from the parameter name.
            CE      a character-class difference.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck compare: only 'ch' vs 'c').

    O-P7-2  REF  P7.1, T7.1, Q7.1.
            EXPECT  wttrampoline delegates to the global when present and otherwise recurses
                    through wttrampolinestep.
            CE      a fallback that returns a different value for the same input.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck compare: delegation line present in the wt
                    copy, absent in tokenscanner).

    O-P7-3  REF  P7.3, T7.3, Q7.2.
            EXPECT  tokenscanner and stylizerutilities whitespace predicates are identical;
                    wtisws omits '\ufeff'.
            CE      another character difference between the first two.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck compare: the two-line body of wtisws carries
                    six characters against seven, missing \ufeff).

    O-P7-4  REF  P7.5, T7.6, Q7.4.
            EXPECT  the knees are 0.04045 and 0.03928.
            CE      equal knees (then no behaviour change is declared).
            EVIDENCE EXTERNALLY-EXECUTED (jscheck compare: `v <= 0.04045` vs `c <= 0.03928`).

## P8 — manifest

    O-P8-1  REF  P8.1-P8.3, T8.1-T8.3, Q8.1-Q8.2.
            EXPECT  rows=58, missing_src=0, drift_rows=0 (no false `provides` claim).
            CE      a row with no file, or a claimed name the file does not declare.
            EVIDENCE EXTERNALLY-EXECUTED (jscheck drift, exit 0, `.modes/check-drift.txt`).

    O-P8-2  REF  Q8.4, I8.1.
            EXPECT  after the edits every row's src exists and the surviving rows keep their
                    relative order.
            CE      a row whose src is a deleted file, or a reordering of surviving rows.

---

## Counterexample search — the classes tried

1. **A premise that is false because a reader was short.** Tried on every count: the parser
   layer (found: `kinds` at 216), the comment census (found: txblocks, +13 runs), the roster
   (found: five files). Two obligations changed verdict as a result.
2. **A pair that is "identical" but is not.** Tried on all 14 compare pairs: three were not
   equal beyond a name (axisstep/buildstep, trampoline/wttrampoline, iswhitespace/wtisws).
3. **A merge that moves a definition later.** Tried on every merge against the row table; none
   violates D8.
4. **A deletion whose target is still referenced.** Tried on the orphan by path and by token;
   no reference.
5. **A tool whose placement is after a user.** Tried against the row table; mailactor (25) is
   the tool home for enqueuers and precedes every actor that uses it except dbactor (24), which
   uses only CREATEACTORHANDLE from actorcore (16).

---

## 6. Obligations re-established by amendment 17 (deviation D3)

    O-A1  REF §12 E1-E2, O1.   EXPECT every amended tool home has a roster position ≤ every
          user's roster position: makeenqueue → worldmapactor (roster 13; users dbactor 12 has
          no enqueuer, apiactor 14, debug 15, execution 16, hypervisor 17, mailactor 18,
          renderactor 26 — all ≥ 13); requireelement/getstylizercore → io (21; users queries 22,
          layout 23, theme 24, style 29, corrections last).
          CE a user with a lower roster position than its home.
    O-A2  REF §12 E1-E2, Q4.1/Q6.1.   EXPECT the relocation changes no name, parameter list,
          arity or return shape: the tools are new declarations, the wrappers keep their
          signatures.
          CE any call site whose arguments change.
    O-A3  REF §12 E3.   EXPECT stylizerutilities.js and pipelinecompilers.js are not edited at
          all by P7 (their copies stay byte-identical).
          CE any diff in those two files.

---

## 7. Obligations for the resumed operations (FORMAL §13)

    O-B1  REF S1, S2, Q13.1.   EXPECT the multiset of top-level declarations is preserved across
          parent + parts: blockcompilers 19 = 12 + 5 + 2; style 59 = 47 + 12 with no overlap on
          `LC*`.
          CE a name in two parts, or a name in none.
          STATUS: PROVEN — `check_bands.py` reports "preserved: True | dupes: none |
          missing: none" for both files.

    O-B2  REF Q13.2.   EXPECT 480, 321, 627, 828, 192 ∈ [100, 1000].
          CE any part outside the band. Bounds are exact: 100 ≤ 192 and 828 ≤ 1000.

    O-B3  REF S3, Q13.3.   EXPECT each inserted row follows its parent's row; corrections loads
          after style, both blockcompilers parts load after blockcompilers.
          CE an inserted row placed before its parent's row.

    O-B4  REF S3, Q13.4, Q13.5.   EXPECT rows 57 → 56 and every `provides` array is a subset of
          the declarations of the file the row names.
          CE a row whose provides names a removed file, or a name not in its src.

    O-B5  REF S4, Q13.5.   EXPECT apiactor (12) precedes every enqueuer; handlerio (20) precedes
          layout 21, queries 22, theme 24, style 28, corrections 64.
          CE a user with a lower roster position than its home.

    O-B6  REF Q13.6.   EXPECT `jscheck comments` returns 0 runs on the whole tree after the pass;
          the splits carry no comments (the parent has none since run 60).
          CE any run. Held vacuously if the parts are pure byte ranges of a comment-free parent.

