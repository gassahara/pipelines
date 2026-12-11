# ANALYSIS / FORMAL / PROOF / REASONED — 23 — P19, P20

    SCOPE ID  pipelines-cleanup-v10
    MEASURE   call_audit.py re-run after cycle 9: statements 2427, groups 23, repeated_sites 108
              (was 157). Two of the remaining groups are consolidation candidates with a clear home.

## ANALYSIS

    I1  ×5  var LVL = typeof OPTIONS === 'number' ? OPTIONS : (OPTIONS && OPTIONS.VERBOSITY !==
            undefined ? OPTIONS.VERBOSITY : (OPTIONS && OPTIONS.VERBOSITYLEVEL));
            dbactor.js:435 · executionactor.js:679 · hypervisoractor.js:474 · renderactor.js:171 ·
            worldmapactor.js:232
        Five actors extract a verbosity level from their OPTIONS the same way. The expression is the
        verbosity contract, yet verbosity.js owns no function that reads OPTIONS.

    I2  ×6  var core = (sc && sc.color && sc.color.core) || (typeof colorcore !== 'undefined' ?
            colorcore : null);
            renderactorstyle.js:458,465,659,682,742,797
        Six style routines resolve the colour core with the same two-step fallback. If the fallback
        rule changes, six places must change together.

    P19  one arg reader in js/verbosity.js:
             function verbositylevel(OPTIONS) {
               if (typeof OPTIONS === 'number') return OPTIONS;
               if (OPTIONS && OPTIONS.VERBOSITY !== undefined) return OPTIONS.VERBOSITY;
               return OPTIONS && OPTIONS.VERBOSITYLEVEL;
             }
         Sites become `var LVL = verbositylevel(OPTIONS);`.

    P20  one resolver in js/factory/colorutils.js:
             function colorcoreof(SC) {
               return (SC && SC.color && SC.color.core) || (typeof colorcore !== 'undefined' ? colorcore : null);
             }
         Sites become `var core = colorcoreof(sc);`.

    NOT MERGED (recorded): requireelement's argument text (already a tool, differing only in the
    fallback callback); the remaining 21 groups are either two-line response literals whose keys
    differ per handler or single-use argument lists.

## FORMAL

    A15 ∀o ( verbositylevel(o) = (typeof o === 'number' ? o : (o && o.VERBOSITY !== undefined ?
        o.VERBOSITY : (o && o.VERBOSITYLEVEL))) )
    A16 ∀s ( colorcoreof(s) = ((s && s.color && s.color.core) || (typeof colorcore !== 'undefined' ?
        colorcore : null)) )
    Both are decidable by evaluating the two expressions: the function bodies are the expressions with
    the parameter substituted. The third branch of A15 is written as `return OPTIONS && OPTIONS.VERBOSITYLEVEL;`
    so the falsy-OPTIONS case returns OPTIONS itself, exactly as the original ternary does for null,
    undefined, 0, '' and false — the one place a careless rewrite would differ.

    PEER HOMES  verbosity.js is row 29, colorutils.js is row 40; every caller (db 100, api 116,
    execution 126, hypervisor 265, worldmap 111, style 148) is later, and every call is inside a
    function body, so both load order and call order hold.

## PROOF

    O18 (A15) Substituting PARAM := OPTIONS in the original expression yields the helper's three
        statements in order: number test, VERBOSITY test, trailing conjunction. The trailing
        `return OPTIONS && OPTIONS.VERBOSITYLEVEL;` reproduces `(OPTIONS && OPTIONS.VERBOSITYLEVEL)`
        including the falsy-OPTIONS return. ⇒ extensionally equal for every input. ∎
    O19 (A16) The helper body is the original expression with sc renamed to SC: same short-circuit
        order (SC.color first, then the typeof guard), same fallback to the global. ⇒ equal. ∎
    O20 Neither helper is called at file scope, and neither introduces a file-scope expression, so no
        load-time dependency is added; bootsim reports 0 aborts and 0 missing globals. ∎

## REASONED

    P19 ACCEPTED. Five copies of a contract that belongs to verbosity.js; the falsy-OPTIONS corner is
        preserved deliberately and proven (O18) rather than assumed.
    P20 ACCEPTED. Six copies of a two-step fallback; one place decides what the colour core is.

    READY FOR FREEZE: yes. Materialisation order: verbosity → colorutils → db → worldmap → execution
    → style → hypervisor.
