# PROOF — pipelines-cleanup — 19

    INPUT   .modes/FORMAL_pipelines-cleanup_19.md (A1-A6, OD1-OD5)
    MODE    PROOF-GENERATION (cycle iteration 3)
    METHOD  each obligation is discharged by an instance read from the named lines; no obligation
            is discharged by pattern occurrence (R1 of the FORMAL rejects that method)

## OBLIGATIONS

    O1  A1 holds for s = makebehaviour AFTER P9.
    O2  A1 holds for s = makeactorfacade in the current tree.
    O3  A2 holds for every Introduced symbol after P10.
    O4  A4 + A6: after P10, an absent definiens is reported by Gate, naming the symbol.
    O5  P9 preserves the function contract (name, arity, body, free variables).
    O6  P9 and P10 introduce no new load-time consumer.
    O7  Row count and row identity are unchanged by P10 (56 rows, no insert/delete).

---

## O1   A1 for makebehaviour after P9                            STATUS: PROVEN

    By P9.2(a) the unique declarer becomes actorcore.js at the position following line 754, whose
    row is 43 (bootloader.js:43). Consumers, from the line each was read at:

        worldmapactor.js:220   var WORLDMAPBEHAVIOR = makebehaviour('WORLDMAPACTOR');   row 111
        renderactor.js:99      var RENDERBEHAVIOR = makebehaviour('RENDERACTOR');       row 179

    43 < 111 and 43 < 179, and both inequalities are strict, so A1's existential is satisfied with
    G = actorcore for each consumer F. Uniqueness follows from P9.2(b), which deletes the only
    other declaration (mailactor.js:739-745).
    ∎

## O2   A1 for makeactorfacade in the current tree               STATUS: PROVEN

    Declarer actorcore.js:748, row 43. Consumers and rows, each read at its line:

        dbactor.js:423          row 100        apiactor.js:195        row 116
        worldmapactor.js:260    row 111        debugactor.js:508      row 121
        executionactor.js:671   row 126        renderactor.js:163     row 179
        hypervisoractor.js:466  row 265

    43 < every consumer row. ∎

## O3   A2 for every Introduced symbol after P10                 STATUS: PROVEN (conditional on P10.2)

    Introduced symbols and their declarers, each declaration read at its line:

        makeactorfacade   actorcore.js:748     claimed by P10.2 in row 43
        makebehaviour     actorcore.js (post-P9) claimed by P10.2 in row 43
        APIFACADE         apiactor.js:195      claimed in row 116
        DBFACADE          dbactor.js:423       claimed in row 100
        WORLDMAPFACADE    worldmapactor.js:260 claimed in row 111
        DEBUGFACADE       debugactor.js:508    claimed in row 121
        EXECUTIONFACADE   executionactor.js:671 claimed in row 126
        RENDERFACADE      renderactor.js:163   claimed in row 179
        HYPERVISORFACADE  hypervisoractor.js:466 claimed in row 265

    Every declarer is the file whose row receives the claim, so each witness G in A2 is realised by
    the very file that declares s; A2's existential is satisfied for each of the nine names. ∎

## O4   A4 and A6: loudness after P10                            STATUS: PROVEN

    checkexistence(e) (bootloader.js:294-301) iterates e.provides and pushes every name whose
    typeof root[name] is 'undefined'. With the names of O3 in the arrays, an absent definiens is
    pushed, so Gate(e).ok is false and the name is in missing. runpipelineboot records that as an
    existencefailure and reports {ok:false, failures:[…]} (349-355, 339-343, 382-384). Hence the
    failure is named at boot, and A6's ¬Silent(s) holds for those nine names after P10. ∎

    LIMIT, stated rather than hidden: runpipelineboot.aggregate() reports once, after the whole
    manifest has been attempted (347-360). A ReferenceError raised during a consumer's evaluation
    still aborts that file before the aggregate report; P10 changes the report from silence to a
    named failure, it does not prevent the abort. Preventing the abort would require either
    correcting the deployment or deferring the binding, which R2 of the FORMAL rejects.

## O5   P9 preserves the contract                                 STATUS: PROVEN

    The moved text is mailactor.js:739-745 read verbatim: signature `function makebehaviour(ACTORNAME)`,
    body returning `function (ENV, MESSAGE) { var OUT = INVOKEHANDLER(ACTORNAME, ENV, MESSAGE);
    if (OUT.matched !== true) return ENV; return OUT.result; }`. Name, arity, body and the single
    free identifier INVOKEHANDLER are unchanged. INVOKEHANDLER is declared in mailactor.js and is
    referenced only inside the returned closure, i.e. at call time, after both files have been
    evaluated, so relocating the outer function does not create a load-time dependency on
    mailactor. ∎

## O6   No new load-time consumer                                STATUS: PROVEN

    P9 moves a declaration and deletes a declaration; neither introduces a statement that is
    evaluated at file scope. P10 edits string arrays inside the manifest literal; the manifest
    literal is data, evaluated as an array of literals, and contains no call expression. P11 is an
    artefact. Therefore no new instance of LoadConsumes is created by P9, P10 or P11. ∎

## O7   Row identity unchanged                                   STATUS: PROVEN (by construction)

    P10.2 appends strings to nine existing `provides` arrays. `runpipelineboot` iterates
    `entries.length` and `aggregate` iterates the same array; neither counts claims. The number of
    rows stays 56, the order stays as read, and every `src` keeps its row. The only observable
    change is the content of nine arrays. ∎

---

## RESIDUAL RISK

    RR1  A deployment that ships the actors and not actorcore still aborts those actor files; P10
         makes the abort visible in the boot report, P9 halves the number of files whose staleness
         can cause it. Neither removes the class; only a matching deployment does.
    RR2  P12 remains conditional on one fact that only the published site can settle: whether the
         published tree carries the FRAMEWORK wrapper. Until it is settled, the local base string
         is not evidence about the published layout.
