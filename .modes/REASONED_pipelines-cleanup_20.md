# REASONED — pipelines-cleanup — 20

    INPUT  FORMAL 20 (A7-A10), PROOF 20 (O8-O12), dup_audit.json
    RESULT P13 ACCEPTED · P14 ACCEPTED · P15 ACCEPTED · G1-G4 RECORDED, not merged

## R1. THE AUDIT ITSELF

    Measured, not asserted: 988 top-level functions across the tree, 979 distinct normalized bodies,
    nine duplicate groups, eighteen sites. That is the consolidation audit the mandate asked for, and
    it is now a repeated measurement (`.modes/tools/dup_audit.py`) rather than a one-off reading, so
    the next pass can show whether the number fell.

    Baseline for the next run: duplicate_groups=9, duplicate_sites=18.

## R2. P13 — the two pipelinecompilers copies

    Why accepted   the bodies are byte-identical under normalization and the names are identical, so
    one of the two declarations is dead at every moment: it is overwritten by the other. Deleting the
    later one changes nothing observable (O9) and removes the possibility that the two copies drift
    apart in a future edit — which is the actual risk of a shadowed duplicate, since an edit to one
    copy is silently overridden by the other.

    Why the later one and not the earlier   keeping the earlier makes the surviving binding older than
    every consumer, which is the property the load-order audit wants; deleting the earlier would leave
    the name first bound at row 52.

## R3. P14 — hasobj / wthasown

    Two names, one body, two files. The delegation keeps both names (contracts stay), keeps the call
    inside a body (no load-time dependency), and makes one implementation authoritative. The
    alternative — deleting wthasown and renaming its callers — would change call sites across a file
    that the mandate does not license to redesign.

## R4. P15 — SETPOSITION / SETSTYLE

    Identical bodies in one file, two protocol names. Delegation keeps both endpoints and removes the
    copy that would otherwise be edited separately.

## R5. WHAT WAS DELIBERATELY NOT MERGED

    G1 makelib / makeprogram      differ by a literal; sharing them means adding a parameter to both
                                  contracts. That is a redesign of a public signature to save three
                                  lines.
    G2 the two registries         one-line bodies, different purposes; a shared maker would return the
                                  same object under two names with no behaviour removed.
    G3 the handler placeholders   identical text, distinct protocol endpoints. Merging them would make
                                  one endpoint's behaviour depend on another's name.
    G4 GETDYNAMICMESSAGETYPES     the functions are identical; the duplicated thing is the state they
                                  read (`DYNAMICMESSAGETYPESREF`, declared in both files). Removing
                                  either function leaves two variables and one live binding. This needs
                                  a proposal about the variable, and merging the function alone would
                                  hide the real duplication.

    Recording these is the point of the audit: a consolidation pass that merges everything with equal
    text would have merged G1 and G4 and changed behaviour or obscured it.

## R6. SEMANTIC STATE

    P13 fully specified (FORMAL §4), proven (O8, O9, O12)
    P14 fully specified, proven (O10, O12)
    P15 fully specified, proven (O11, O12)

    READY FOR FREEZE: yes. Materialisation order: pipelinecompilers → writertransformers →
    renderactorhandlersetters (rows 52, 91, ~164).
