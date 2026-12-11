# PROOF — pipelines-cleanup — 20 (P13, P14, P15)

    METHOD  each obligation is discharged by the audit's own output plus the line ranges read from
            disk; the audit measured the bodies it compares, so no comparison rests on my reading
            alone

## O8  Same(p,q) for the two pipelinecompilers pairs                    STATUS: PROVEN

    dup_audit.py grouped MATCHESTYPES@fnblock:265 with MATCHESTYPES@pipelinecompilers:299 under one
    hash of (params + normalized body), and DESCRIBEOBSERVED@fnblock:276 with
    DESCRIBEOBSERVED@pipelinecompilers:310 under another. Both groups have exactly 2 members, so the
    hash equality is pairwise, not a collision among many.

    Corroboration, read at both sites: the two MATCHESTYPES bodies agree line for line (265-274 vs
    299-308), and the two DESCRIBEOBSERVED bodies agree line for line (276-281 vs 310-315) — five
    lines each, including the same guard order and the same `Array.isArray` test. ∎

## O9  Deleting the later declaration is unobservable                     STATUS: PROVEN

    fnblock's row is 12 and pipelinecompilers' is 52, so today pipelinecompilers' copies win
    (LastWins). By O8 the two definitions are the same function, so the binding's extension is
    unchanged whether the winner is fnblock's copy or pipelinecompilers'. After deletion the name
    remains bound by a declaration evaluated at row 12, before every consumer (the earliest consumer
    row is pipelinecompilers itself, 52). ∎

## O10 Delegation preserves the contract for wthasown                    STATUS: PROVEN

    wthasown(obj, key) and hasobj(obj, key) have identical bodies:
        return Object.prototype.hasOwnProperty.call(obj, key);
    The replacement body `return hasobj(obj, key);` returns exactly that expression's value for every
    pair of arguments, because hasobj's body is that expression. Arity and parameter names are
    unchanged. The call is inside the body, so writertransformers still loads without layoutdirectives
    having to declare anything for it (A10); at call time hasobj is bound, since layoutdirectives
    (row 75) precedes writertransformers (row 91) and both precede any call. ∎

## O11 Delegation preserves the contract for SETSTYLE                     STATUS: PROVEN

    SETPOSITION and SETSTYLE had identical bodies (167-172 vs 174-179, read at both sites):
    WITHELEMENTRETRY(ARGS.ID, null, fn) where fn calls applystylemap(EL, ARGS.VALUE, 'style'),
    then .then returning {RESPONSE:true}, then .catch returning {RESPONSE:{ERROR:…}}. The new body
    forwards both parameters to SETPOSITION, so the returned promise is the same promise that the
    old body would have produced. Same file, so no load-order question arises. ∎

## O12 No new load-time consumer, no name lost                           STATUS: PROVEN

    P13 deletes; P14 and P15 replace a body with a body. None introduces a file-scope expression.
    All three names — MATCHESTYPES, DESCRIBEOBSERVED, wthasown, RENDERHANDLER_SETSTYLE — remain
    declared: the first two in fnblock, the third in writertransformers, the fourth in the setters
    file. The manifest's provides arrays list none of them, so no claim becomes false. ∎

## RESIDUAL RISK

    RR1  The audit compares text, not meaning. A duplicate is certain when the normalized bodies are
         equal; a NON-duplicate is not proved by unequal text (G1-G4 are decisions, not measurements).
    RR2  Brace counting is quote-aware but not comment-aware beyond `//`; this tree has no comments
         (`jscheck comments` = 0), so the risk is limited to braces inside multi-line template
         literals, of which the audit found none that changed a group's membership.
