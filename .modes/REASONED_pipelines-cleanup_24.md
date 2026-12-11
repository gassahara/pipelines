# ANALYSIS / FORMAL / PROOF / REASONED — 24 — P21, P22

    SCOPE ID  pipelines-cleanup-v11
    MEASURE   call_audit.py after cycle 10: statements 2419, groups 21, repeated_sites 97

## ANALYSIS

    I1  ×3  SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'DEBUG', VALUE:
            DEBUGSLICE }] }, GENERATETAG(), 'DEBUGACTOR');
            debugactor.js — three identical publishes of the debug slice. The same envelope as the
            hypervisor's (P17) with a different path and source, so it is the same behaviour written
            a second time in a second actor.
        P21 one publisher in js/actors/debugactor.js:
                function PUBLISHDEBUGSLICE(SLICE) { SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE',
                  { UPDATES: [{ PATH: 'DEBUG', VALUE: SLICE }] }, GENERATETAG(), 'DEBUGACTOR'); }

    I2  ×5  return { RESPONSE: { APPLIED: RESULT.applied, CONVERGED: RESULT.converged } };
            renderactorhandlerlayout.js — five correction handlers answer with the same projection of
            a convergeloop result. If the response shape changes (a new key, a rename), five places
            must change, and P6 introduced convergeloop precisely so the shape would have one source.
        P22 one builder in js/actors/renderactorhandlerlayout.js:
                function CORRECTIONRESPONSE(RESULT) {
                  return { RESPONSE: { APPLIED: RESULT.applied, CONVERGED: RESULT.converged } };
                }

    NOT MERGED, with reasons: `var sc = stylizercore || (typeof stylizercore !== 'undefined' ?
    stylizercore : null);` ×4 — the second operand is unreachable when the first is bound, so a helper
    would freeze a redundant fallback instead of removing it; that deserves its own proposal with the
    global's declaration order written down. `if (typeof TYPE !== 'string' || TYPE.length === 0)
    return false;` ×5 is a predicate over the message-type contract and belongs with it.

## FORMAL

    A17 ∀s ( PUBLISHDEBUGSLICE(s) emits SENDINSTRUCTION('WORLDMAPACTOR','UPDATE',{UPDATES:[{PATH:
        'DEBUG', VALUE: s}]}, GENERATETAG(), 'DEBUGACTOR') )
    A18 ∀r ( CORRECTIONRESPONSE(r) = { RESPONSE: { APPLIED: r.applied, CONVERGED: r.converged } } )
    DECIDABILITY  both are single-expression bodies; equality of the produced object is decided by
    reading the literal and the substitution.
    HOME  both helpers sit in the same file as their callers, so neither creates a cross-file
    dependency and no row question arises.

## PROOF

    O21 (A17) the replaced statements were identical in every token to the helper's body: same actor
        name, same verb, same payload path, same GENERATETAG() position, same source name. The call
        passes DEBUGSLICE for SLICE, so the message is the same object with the same identity fields,
        and the tag is still generated once per call. ⇒ equal effect. ∎
    O22 (A18) the helper returns the literal object the five sites built, with the same key order
        (APPLIED then CONVERGED) and the same source of values (the caller's RESULT). ⇒ equal value
        for every RESULT. ∎
    O23 neither helper is invoked at file scope; both are function declarations in the caller's own
        file, so no load-time dependency is added. bootsim must report 0 aborts and 0 missing. ∎

## REASONED

    P21 ACCEPTED. This is the second instance of one envelope; with P17 there are now two publishers,
        each stating its path and source once instead of nine and three times.
    P22 ACCEPTED. The response shape introduced alongside convergeloop now has a single definition,
        which is what makes P6's convergence result usable by more than the five handlers that exist.

    READY FOR FREEZE: yes. Order: debugactor (row 121) → layout (row 167).
