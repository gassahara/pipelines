# FORMAL / PROOF / REASONED — 22 — P16, P17, P18 (call-site consolidation)

## FORMAL

    TERMS
    T1 stmt            one statement as delimited by call_audit.py (paren depth 0, ends with ';')
    T2 Occ(s, F)       the number of statements in file F whose whitespace-normalized text equals s
    T3 Builder(b, f)   b is a function whose body is the literal f applied to b's parameter
    T4 Same(a, b)      normalized text equality
    T5 Caller(x)       a statement that invokes a named function inside a function body

    PROPOSITIONS
    A11 ∀F ∀s ( Occ(s,F) = n ∧ Same(s, "return {…literal…}") → replacing every occurrence of s with
        `return B(ARG)` where Builder(B, literal) leaves the observable behaviour of F unchanged for
        every input, because each replaced statement returns the same object the literal denotes,
        built from the same argument expression
    A12 ∀F ∀s ( Occ(s,F) = n ∧ s is a call statement → replacing s with `T(args)` where T's body is
        s with the free names bound to T's parameters preserves the call's arguments, order and
        effect
    A13 Builders and tools are declared at file scope of some file, so their bindings exist for every
        caller after that file is evaluated; a call inside a function body is Caller, evaluated at
        call time, so row(caller) and row(declarer) need not be ordered
    A14 No replacement introduces a file-scope expression

    DECIDABILITY
    Occ is a finite count over normalized text (measured, not estimated: the generator asserts the
    expected number and aborts on a mismatch). Same is string equality of normalized statements.
    Builder is decidable by inspecting one three-line body.

    PRECEDENTS / POSTCEDENTS
    P16 PRECEDENT Occ(SKIPPED, layout)=12 ∧ Occ(FAILED, theme)=9 ∧ Occ(FAILED, queries)=6 ∧
        Occ(FAILED_EL, io)=1
        POSTCEDENT those statements become `return SKIPPEDELEMENT(ARGS.ID);` /
        `return FAILEDELEMENT(ARGS.ID);`, with both builders declared in handlerio
        FORMAL A11 applied at each site.
    P17 PRECEDENT Occ(SEND-to-worldmap, hypervisor)=9
        POSTCEDENT `PUBLISHHYPERSLICE(HYPERSLICE);` with the envelope stated once in the same file
        FORMAL A12 with the free name HYPERSLICE bound to the parameter SLICE.
    P18 PRECEDENT Occ(copy-idiom)=12 over four files
        POSTCEDENT `copykeys(CURRENT, NEXT);` with the helper in actorcore (row 43)
        FORMAL A12, A13.

## PROOF

    O13 (P16) Builder(FAILEDELEMENT, "return { RESPONSE: { ERROR: 'element not found: ' + ID } };")
        is byte-equal to the literal replaceable form: the original printed 'element not found: ' +
        ARGS.ID inside the same two-level object. Passing ARGS.ID for ID yields the identical object,
        property order included, for every ID. Same for SKIPPEDELEMENT with the extra APPLIED key,
        which is a literal false in both. ⇒ A11. ∎
    O14 (P17) The nine statements were identical in every token except indentation: same actor, verb,
        payload path, tag generator and source name. The tool takes SLICE and prints exactly those
        tokens, with HYPERSLICE bound to SLICE at each call, so the message emitted is the same
        object with the same identity fields. GENERATETAG() still runs once per call, in the same
        position in the argument list. ⇒ A12. ∎
    O15 (P18) The idiom copies every own enumerable key of CURRENT into NEXT; the tool performs the
        same loop over the same two names, which are its parameters. No key ordering change (same
        Object.keys call), no prototype change. ⇒ A12. ∎
    O16 (A13, load order) Every replaced statement sits inside a function body — verified at the
        reading of messagetypes:189 (inside REGISTERMESSAGETYPE), and structurally for the rest,
        since each site is preceded by a guard inside a handler function. Therefore no replacement
        creates a file-scope dependency, and the earliest-row caller (messagetypes, row 25) is safe
        even though its helper lives in actorcore (row 43). bootsim confirms: 0 aborts. ∎
    O17 (A14) The four new declarations are function declarations at file scope; no new expression is
        evaluated at load. bootsim: 0 aborts, 0 missing globals. ∎

## REASONED

    P16  ACCEPTED. 28 sites become two calls. What is removed is a constant spread over four files:
        a wording change (WCAG copy, error text) previously required 28 edits and a missed one would
        diverge silently. Cost: two three-line builders in the handler family's own file.
    P17  ACCEPTED. Nine copies of a five-argument envelope, each regenerating its own tag. The tool
        makes the "publish my slice" act one statement and one place where the message shape can
        change.
    P18  ACCEPTED. The idiom crossed a file boundary four times; one helper makes the copy rule one
        place. The helper lives in actorcore, the earliest of the five files, so both load order and
        call order are satisfied without relying on hoisting across files.

    NOT DONE, with reasons (unchanged from ANALYSIS 22 §4): requireelement's argument text is not a
    behaviour; the `core` fallback chain hides which source won; the verbosity expression belongs to
    the verbosity contract and needs its own proposal.

    READY FOR FREEZE: yes.
