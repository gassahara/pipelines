# ANALYSIS — 22 — repeated call-site audit (P16, P17, P18)

    SCOPE ID  pipelines-cleanup-v9
    MEASURE   .modes/tools/call_audit.py, run this cycle:
                  statements>=60chars = 2473, unique = 2309, repeated_groups = 28,
                  repeated_sites = 157
    RELATION  dup_audit.py measures duplicated FUNCTION BODIES (currently 5 groups / 10 sites).
              This measures duplicated STATEMENTS, which is the other half of the consolidation
              mandate: the same call written out many times.

## 1. WHAT THE AUDIT FOUND (top groups, measured)

    A  ×22  var ROOT = requireelement(ARGS.ID, function() { return null; });   (already a tool call)
    B  ×12  if (!ROOT) return { RESPONSE: { APPLIED: false, SKIPPED: 'element not found: ' + ARGS.ID } };
               renderactorhandlerlayout.js:84,96,109,120,131,137,144,150,157,163,170,177
    C  ×10  if (!ROOT) return { RESPONSE: { ERROR: 'element not found: ' + ARGS.ID } };
               renderactorhandlertheme.js:87,94,101,108,115,123,130,137,144  (+queries, +io)
    D  ×12  Object.keys(CURRENT).forEach(function (K) { NEXT[K] = CURRENT[K]; });
               actorcore.js:60,76,183,218,246,532,549,636 · mailactor.js:175,215 ·
               messageregistry.js:173 · messagetypes.js:189
    E  ×9   SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'HYPERVISOR',
               VALUE: HYPERSLICE }] }, GENERATETAG(), 'HYPERVISORACTOR');
               hypervisoractor.js:124,141,165,191,207,225,250,263,281

## 2. ISSUES

    I1  The element-missing guard is written out 28 times in two variants. Every copy reproduces the
        same response literal, so the message text is a constant spread over 28 places: a wording
        change means 28 edits, and a missed one silently diverges.
    I2  The hypervisor republishes its slice to the world map in nine places, each rebuilding the same
        message envelope and generating its own tag.
    I3  The shallow-copy idiom appears twelve times across four files; four of them are outside
        actorcore, so the idiom is copy-pasted across file boundaries.

## 3. PROPOSALS

    P16  two response builders, one home (js/actors/renderactorhandlerio.js):
             function FAILEDELEMENT(ID)   { return { RESPONSE: { ERROR: 'element not found: ' + ID } }; }
             function SKIPPEDELEMENT(ID)  { return { RESPONSE: { APPLIED: false, SKIPPED:
                                                'element not found: ' + ID } }; }
         Call sites become `return FAILEDELEMENT(ARGS.ID);` and `return SKIPPEDELEMENT(ARGS.ID);`.
         Files: layout (12 skipped), theme (10 failed), queries (5 failed), io (1 failed).
         The builders are functions called from handler bodies, never at file scope, so their home
         file's row does not constrain the callers.

    P17  one publisher in js/actors/hypervisoractor.js:
             function PUBLISHHYPERSLICE(SLICE) {
               SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'HYPERVISOR', VALUE: SLICE }] },
                               GENERATETAG(), 'HYPERVISORACTOR');
             }
         The nine sites become `PUBLISHHYPERSLICE(HYPERSLICE);`. Envelope, tag generation and source
         name are stated once.

    P18  one copy helper in js/actors/actorcore.js:
             function copykeys(SRC, DST) { Object.keys(SRC).forEach(function (K) { DST[K] = SRC[K]; }); }
         The twelve sites become `copykeys(CURRENT, NEXT);`. Files: actorcore (8), mailactor (2),
         messageregistry (1), messagetypes (1) — so the helper's file (row 43) precedes every caller,
         in both load order and call order.

## 4. GROUPS DELIBERATELY LEFT

    A   requireelement(ARGS.ID, function() { return null; }) is already the tool P6 introduced; the
        repetition is argument text, not behaviour.
    F   var core = (sc && sc.color && sc.color.core) || … ×6 — a fallback chain over a local; folding
        it into a helper means passing two locals per site and hides which source won.
    G   var LVL = typeof OPTIONS === 'number' ? … ×5 — a genuine candidate, but it belongs to the
        verbosity contract and deserves its own proposal with the OPTIONS semantics written down.

## 5. ACCEPTANCE

    AC1  call_audit re-run: repeated_sites falls from 157 by at least 43 (28 + 9 + 12 = 49 statements,
         minus the sites that move into helper bodies)
    AC2  every replaced statement returns exactly what it returned before
    AC3  node --check clean; bootsim 56 rows, 0 aborts, 0 missing; comments 0
    AC4  declaration counts rise by exactly the number of helpers added (4)
