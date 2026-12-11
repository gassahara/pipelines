# ANALYSIS — amendment 20 — resolutions and full specification of P9-P11

    SCOPE ID   pipelines-cleanup
    MODE       ANALYSIS (cycle iteration 1, run 139)
    SOURCES    read_file: /shared-functions (dir), /pipelines (dir), deploy2.sh 1-80,
               bootloader.js 1-387, actorcore.js 730-754, mailactor.js 725-745,
               worldmapactor.js 205-276, debugactor.js 495-508, renderactor.js 92-103
    OPEN FROM  amendment 19 asked which tree the deployed page boots. Resolved below as I6.

## 0. RESOLUTIONS

    I4 RESOLVED, PARTLY.
        The repository has no FRAMEWORK directory: /shared-functions/pipelines contains only
        .git, .modes, docs, js, .gitignore, MODES.txt, u.sh. The sibling deploy2.sh deploys
        Supabase Edge Functions only (it resolves supabase/functions, config.toml, function-urls)
        and never publishes the js tree. Publication of the GitHub Pages site is therefore outside
        this repository, performed by the user.
        Consequence: the deployed page cannot be booting js/bootloader.js as it now stands, because
        that file requests "FRAMEWORK/js/" + src (bootloader.js:363) and the failing frames were
        served from "/pipelines/js/actors/...". The serving bootloader is an earlier revision whose
        base is "js/".

    I6 NEW. BASE PATH DOES NOT MATCH THE PUBLISHED LAYOUT.
        Local: pipelinesbase = "FRAMEWORK/js/" (bootloader.js:363).
        Observed: https://gassahara.github.io/pipelines/js/actors/worldmapactor.js.
        Under the local value the loader would request /pipelines/FRAMEWORK/js/actors/... and every
        script would fail onerror. So the local bootloader and the published site disagree about
        the base. One of the two is stale; the observable evidence (a served script URL) is the
        stronger witness and says the published base is "js/".

    I7 CONSEQUENCE FOR THE ERROR. A partial deployment is the sufficient condition for both
        ReferenceErrors: the actor files served are the current ones (their failing line numbers,
        220 and 508, are the current lines in this tree), while the two files that declare the
        consumed tools must be older, since neither tool is claimed anywhere and neither is bound
        at evaluation time of the consumer. Nothing in this tree's row order produces the error
        (actorcore 43 < mailactor 105 < worldmap 111 < debug 121 < render 179).

## 1. FULL SPECIFICATION OF P9

    P9.1 PROBLEM
         Two files declare the two tools every actor binds at file scope:
             makeactorfacade  actorcore.js:748   (row 43)
             makebehaviour    mailactor.js:739   (row 105)
         Seven actors bind a facade at file scope and two bind a behaviour. A deployment that
         updates any consumer without updating both declarers produces exactly I1.

    P9.2 INTENDED CHANGE, EXACTLY
         (a) actorcore.js: append at end of file (after line 754, the closing brace of
             makeactorfacade, which is the last construct):

                 function makebehaviour(ACTORNAME) {
                   return function (ENV, MESSAGE) {
                     var OUT = INVOKEHANDLER(ACTORNAME, ENV, MESSAGE);
                     if (OUT.matched !== true) return ENV;
                     return OUT.result;
                   };
                 }

             The body is moved verbatim from mailactor.js:739-745; no token of it changes.
         (b) mailactor.js: delete lines 739-745 exactly, leaving the file to end after the blank
             line that follows MAILCONSUMERSCHEDULE(); (line 736) and its two blank lines.

    P9.3 INVARIANTS PRESERVED
         The function's name, arity, closure body and free variables (INVOKEHANDLER) are identical.
         INVOKEHANDLER is declared in mailactor.js and is therefore itself a cross-file dependency
         of actorcore; it is consumed only at call time, inside the returned closure, not at load
         time, so row order for it is satisfied by row(mailactor)=105 < any call time.

    P9.4 WHAT P9 DOES NOT DO
         It does not remove the class: a deployment may still ship an actor newer than actorcore.
         It reduces the set of files that must be current for the actors to load from two to one,
         and it makes that one file the earliest actor row.

## 2. FULL SPECIFICATION OF P10

    P10.1 PROBLEM
          checkexistence (bootloader.js:294-301) tests exactly the names in the row's provides.
          The names introduced by P4-P6 are absent from every provides array, so the loader's only
          gate cannot see them (silent absence, T5).

    P10.2 INTENDED CHANGE, EXACTLY
          In js/bootloader.js, append to the named provides arrays:
             row 43  actors/actorcore.js   + 'makeactorfacade' , 'makebehaviour'
             row 111 actors/worldmapactor.js + 'WORLDMAPFACADE'
             row 116 actors/apiactor.js      + 'APIFACADE'
             row 100 actors/dbactor.js       + 'DBFACADE'
             row 121 actors/debugactor.js    + 'DEBUGFACADE'
             row 126 actors/executionactor.js+ 'EXECUTIONFACADE'
             row 179 actors/renderactor.js   + 'RENDERFACADE'
             row 265 actors/hypervisoractor.js + 'HYPERVISORFACADE'
          No other row is touched; no row is added or removed; the array stays 56 rows.

    P10.3 INVARIANTS PRESERVED
          checkexistence's semantics are unchanged; only the claims grow. A claim can only cause a
          failure to be reported that would otherwise be silent — it cannot cause a false failure
          provided the symbol is genuinely declared by that file, which P10.2 verifies by reading
          each declaring line.

## 3. FULL SPECIFICATION OF P11

    P11.1 INTENDED ARTEFACT
          A table in the implementation plan with one row per file-scope consumer:
              consumer file | consumer line | symbol | declarer file | row(declarer) | row(consumer) | holds
          Acceptance AC1 requires holds = true on every row.

    P11.2 CONTENT ESTABLISHED BY THIS ANALYSIS (to be transcribed, not re-derived)
          worldmapactor:220   makebehaviour     mailactor:739  105 < 111   holds
          worldmapactor:260   makeactorfacade  actorcore:748   43 < 111   holds
          debugactor:508      makeactorfacade  actorcore:748   43 < 121   holds
          renderactor:99      makebehaviour    mailactor:739  105 < 179   holds
          renderactor:163     makeactorfacade  actorcore:748   43 < 179   holds
          apiactor:195        makeactorfacade  actorcore:748   43 < 116   holds
          dbactor:423         makeactorfacade  actorcore:748   43 < 100   holds
          executionactor:671  makeactorfacade  actorcore:748   43 < 126   holds
          hypervisoractor:466 makeactorfacade  actorcore:748   43 < 265   holds
          Under P9 the two mailactor rows become actorcore rows (43), which strictly improves them.

## 4. NEW PROPOSAL P12 (base path parity)

    P12.1 PROBLEM   I6: the local base "FRAMEWORK/js/" cannot resolve against the published layout
                    "/pipelines/js/", and conversely the published site is booted by a bootloader
                    that is not this one.
    P12.2 INTENDED CHANGE
                    Establish the published layout as the authority before touching the constant.
                    If the site serves js/ at the repository root (as the failing frame shows), set
                    pipelinesbase = "js/". If the site is intended to serve a FRAMEWORK wrapper,
                    the wrapper must exist in the published tree and the frame is the stale side.
                    The change is one string literal at bootloader.js:363, and it is CONDITIONAL on
                    the user's statement of which layout is published. Nothing else in this proposal
                    depends on that answer.
    P12.3 ACCEPTANCE
                    The bootloader's computed URLs equal the URLs the site serves; verified by one
                    served request line, not by inference.

## 5. DEPENDENCIES BETWEEN PROPOSALS

    P9 precedes P10 (P10 claims makebehaviour in actorcore's row, which is only true after P9).
    P10 is independent of P12. P11 is documentation and depends on nothing, but must be produced
    after P9 so that its rows reflect the final declarer.
