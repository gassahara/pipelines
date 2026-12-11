# PLAN — revision 9 — call-site consolidation (P16, P17, P18)

    SCOPE ID   pipelines-cleanup-v9
    ORDER      actorcore → messagetypes → messageregistry → mailactor → queries → layout → theme
               → io → hypervisor
    EVIDENCE   .modes/call_audit.py: 2473 statements, 28 repeated groups, 157 repeated sites
    NOTE       every replaced statement is inside a function body, so helper placement is a call-time
               question only; actorcore (row 43) is nonetheless the earliest of the five files

## js/actors/actorcore.js — helper home for P18
    | # | requirement                                       | source | verification |
    |---|---------------------------------------------------|--------|--------------|
    | 1 | declare copykeys(SRC, DST) at file scope           | P18    | occurs count 1 |
    | 2 | replace its 8 own-key copy statements              | P18    | occurs 8 / absent 0 |
    | 3 | no file-scope call introduced                      | A14    | bootsim abort=0 |

## js/messagetypes.js (1 site) · js/messageregistry.js (1) · js/actors/mailactor.js (2)
    | # | requirement                                       | source | verification |
    |---|---------------------------------------------------|--------|--------------|
    | 1 | each copy statement becomes copykeys(CURRENT, NEXT)| P18   | occurs = measured count |
    | 2 | the call sits inside a function body               | A13    | bootsim |

## js/actors/renderactorhandlerqueries.js (6) · layout (12) · theme (9) · io (1 + helpers)
    | # | requirement                                       | source | verification |
    |---|---------------------------------------------------|--------|--------------|
    | 1 | guards become return FAILEDELEMENT/SKIPPEDELEMENT  | P16    | occurs = measured count |
    | 2 | builders declared once, in handlerio               | P16    | occurs count 1 each |
    | 3 | returned objects are unchanged                     | O13    | read + node --check |

## js/actors/hypervisoractor.js (9 + tool)
    | # | requirement                                       | source | verification |
    |---|---------------------------------------------------|--------|--------------|
    | 1 | nine publishes become PUBLISHHYPERSLICE(HYPERSLICE)| P17   | occurs count 9 |
    | 2 | the envelope is stated once                       | P17    | occurs count 1 |
    | 3 | one GENERATETAG() per call                        | O14    | read |

## LADDER
    V1 node --check · V2 declaration counts (+4 across the tree) · V3 bootsim 56/0/0 ·
    V4 call_audit re-run (expect the 28+9+12 statements gone from the repeated set) ·
    V5 cross-verify, coverage, release gate
