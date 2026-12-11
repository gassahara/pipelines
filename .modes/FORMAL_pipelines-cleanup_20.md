# FORMAL — pipelines-cleanup — 20 (P13, P14, P15 — consolidation audit)

    INPUT   .modes/dup_audit.json (988 functions, 979 unique bodies, 9 duplicate groups, 18 sites)
    MODE    FORMALIZATION

## 1. TERMS

    T1  body(f)          the text of a top-level function between its outer braces
    T2  norm(b)          b with every run of whitespace collapsed to one space
    T3  Same(p,q)        params(p) = params(q) ∧ norm(body(p)) = norm(body(q))
    T4  Shadows(p,q)     name(p) = name(q) ∧ p ≠ q — two declarations of one global name
    T5  LastWins(p,q)    for Shadows and row(q) > row(p), evaluation of q overwrites the binding of p
    T6  Delegates(q,p)   body(q) is a single return calling p with q's own parameters
    T7  Contract(f)      name, arity and parameter names of f, plus the value it returns for every
                         input, considered as an extension

## 2. PROPOSITIONS

    A7   ∀p ∀q ( Same(p,q) ∧ Shadows(p,q) → Contract(p) = Contract(q) )
    A8   ∀p ∀q ( Same(p,q) ∧ Shadows(p,q) ∧ LastWins(p,q) → removing q is unobservable )
    A9   ∀q ∀p ( Delegates(q,p) ∧ Same(q,p) → Contract(q) = Contract(p) )
    A10  ∀q ( Delegates(q,p) → q introduces no load-time dependency on p's file, because the call
         is inside q's body, evaluated only when q is called )

## 3. DECIDABILITY

    Same is decidable by string comparison of normalized bodies and parameter lists (finite text).
    Delegates is decidable by inspecting a body of one return statement.
    Contract equality under Same is a syntactic argument: if bodies and parameters coincide, the
    two functions compute the same value for every input, since the body is a closed term over the
    same parameter names. Free identifiers in the body are resolved at call time in one global
    environment, which is shared by both definitions (T5), so equality does not depend on which
    declaration is reached first.

## 4. PRECEDENTS AND POSTCEDENTS

    P13  PRECEDENT  Same(MATCHESTYPES@fnblock:265, MATCHESTYPES@pipelinecompilers:299)
                    ∧ Same(DESCRIBEOBSERVED@fnblock:276, DESCRIBEOBSERVED@pipelinecompilers:310)
                    ∧ LastWins(pipelinecompilers copies over fnblock's)
        POSTCEDENT the two declarations inside pipelinecompilers.js are removed; the global names
                    remain bound, by fnblock's copies, evaluated earlier (row 12 < row 52)
        FORMAL     A8 applied twice.

    P14  PRECEDENT  Same(wthasown@writertransformers:24, hasobj@layoutdirectives:16) with different
                    names, no shadowing
        POSTCEDENT body(wthasown) = "return hasobj(obj, key);" — Delegates(wthasown, hasobj)
        FORMAL     A9; A10 covers the cross-file call (row 75 < 91, and the call is inside the body)

    P15  PRECEDENT  Same(RENDERHANDLER_SETSTYLE@167… vs SETPOSITION@167, same file, same file)
        POSTCEDENT body(SETSTYLE) = "return RENDERHANDLER_SETPOSITION(ENV, ARGS);"
        FORMAL     A9 with p and q in one file, so A10 is trivially satisfied.

## 5. GROUPS EXAMINED AND NOT PROPOSED

    G1  makelib / makeprogram (pipelinecompilers:1, :5) — bodies differ only by a literal kind.
        A shared maker would take that kind as an extra parameter: indirection, not consolidation,
        and it would change both contracts' parameter lists to do it.
    G2  CREATEACTORREGISTRY / CREATETRIGGERREGISTRY (actorcore:169, :205) — same shape, different
        names, one-line bodies; no behaviour is duplicated beyond a single call.
    G3  EXECUTIONBEHAVIORPING / HYPERVISORBEHAVIORPING, HYPERVISORBEHAVIORLOAD /
        HYPERVISORBEHAVIORACTIVATEACTORS — handler entry points whose identical text is a
        placeholder return; they are distinct protocol endpoints, not one behaviour written twice.
    G4  GETDYNAMICMESSAGETYPES (messageregistry:153, messagetypes:4) — identical text, but each
        reads a `var DYNAMICMESSAGETYPESREF` declared in its own file. The state, not the function,
        is what is duplicated; removing either function alone leaves two variables with one live
        binding. Consolidating this requires a separate proposal about the variable, and is
        therefore recorded rather than merged here.
