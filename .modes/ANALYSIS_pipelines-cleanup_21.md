# ANALYSIS — 21 — consolidation audit (P13, P14, P15)

    SCOPE ID  pipelines-cleanup-v8
    SOURCE    .modes/dup_audit.py output, measured this run: 988 top-level functions, 979 distinct
              normalized bodies, 9 duplicate groups, 18 duplicate sites. Written to dup_audit.json.
    NOTE      earlier amendments were removed from .modes by an external prune; this file restates
              every fact the three proposals need so the cycle does not depend on them.

## ISSUES

    I1  two global names are declared twice, in two files:
            MATCHESTYPES(VALUE, SPEC)      js/factory/fnblock.js:265  and  js/factory/pipelinecompilers.js:299
            DESCRIBEOBSERVED(VALUE)        js/factory/fnblock.js:276  and  js/factory/pipelinecompilers.js:310
        Both pairs have byte-identical bodies after whitespace normalisation. fnblock is row 12,
        pipelinecompilers row 52, so the later declarations overwrite the earlier at load. The
        hazard is not the duplication itself but drift: an edit to fnblock's copy would be silently
        overridden by pipelinecompilers'.

    I2  one body, two names, two files:
            hasobj(obj, key)      js/factory/layoutdirectives.js:16
            wthasown(obj, key)    js/factory/writertransformers.js:24
        Body in both: return Object.prototype.hasOwnProperty.call(obj, key);

    I3  one body, two protocol names, one file:
            RENDERHANDLER_SETPOSITION(ENV, ARGS)  js/actors/renderactorhandlersetters.js:167
            RENDERHANDLER_SETSTYLE(ENV, ARGS)     js/actors/renderactorhandlersetters.js:174
        Body in both: WITHELEMENTRETRY(ARGS.ID, null, …applystylemap(EL, ARGS.VALUE,'style')…)
        .then({RESPONSE:true}).catch({RESPONSE:{ERROR}})

## REQUIREMENTS

    R1  a declaration that can never win must not exist
    R2  every consuming contract keeps its name, arity and return value
    R3  no new file-scope dependency is created by a consolidation

## PROPOSALS

    P13  delete the two shadowed declarations inside pipelinecompilers.js (299-308 and 310-315).
         The names stay bound by fnblock's copies, evaluated earlier.
    P14  wthasown's body becomes `return hasobj(obj, key);` — delegation, both names kept.
    P15  RENDERHANDLER_SETSTYLE's body becomes `return RENDERHANDLER_SETPOSITION(ENV, ARGS);`

## EXAMINED, NOT PROPOSED

    makelib/makeprogram (differ by a literal; sharing adds a parameter to both contracts)
    CREATEACTORREGISTRY/CREATETRIGGERREGISTRY (one-line bodies, distinct purposes)
    EXECUTIONBEHAVIORPING/HYPERVISORBEHAVIORPING and HYPERVISORBEHAVIORLOAD/ACTIVATEACTORS
        (placeholder returns at distinct protocol endpoints)
    GETDYNAMICMESSAGETYPES in messageregistry.js:153 and messagetypes.js:4 — identical text, but each
        reads a `DYNAMICMESSAGETYPESREF` declared in its own file; the state is what is duplicated,
        so removing a function alone hides the defect instead of fixing it.

## ACCEPTANCE

    AC1  0 shadowed duplicate declarations remain in the tree
    AC2  declaration count: pipelinecompilers 29 → 27; other two files unchanged
    AC3  bootsim: 56 rows, 0 aborts, 0 missing globals
    AC4  dup_audit re-run: duplicate_sites 18 → 12
    AC5  node --check clean; comments 0
