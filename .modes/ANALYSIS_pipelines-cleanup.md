# ANALYSIS — pipelines-cleanup (js/ tree)

    SCOPE ID      pipelines-cleanup
    MODE          ANALYSIS (iteration 3 of ANALYSIS-REASONER-CYCLE)
    RUN           3
    TREE          61 JavaScript files, 19 969 lines, 4 empty directories
    DIRECTIVE     "we need a cleanup of the code: eliminate all comments; no file more than
                   1k lines, no file too small when it can be consolidated with another file,
                   split/consolidate based on concern; run a function consolidation audit that
                   makes tooling for two similar functions so that the behaviour is
                   encapsulated in one tool function (but contracts stay)"
    EVIDENCE      six whole-file read reports, .modes/raw/READ_G1.md … READ_G6.md
    STATUS        proposals established; handed to FORMALIZATION

---

## 0. POSITION AND EVIDENCE BOUNDARY

**Read whole.** All 61 files under `js/`. Fifty-six were read by six independent readers, each
one `read_file` call per file with `truncated:false`. Five were missed by the first roster and
were read by the parent in iteration 3: `js/blocks/txblocks.js` (856 lines),
`js/blocks/ruleblocks.js` (118), `js/functorial/maybe.js` (64), `js/fundamental/domref.js`
(73), `js/factory/tuning/limits.js` (21). The miss came from reading a directory-size column as
an entry count; it is the reason constraint C2 below is written the way it now is. No `grep`,
no `search_files`, no regex was used in any read; the only matchers in this artefact are the
checkers in `.modes/tools/jscheck.py`, exercised red-first (§15, iteration 3). The two
`.fuse_hidden*` entries (`js/actors/.fuse_hidden0074fd1700000203`, 6 902 B;
`js/factory/.fuse_hidden007000390000020b`, 60 346 B) are stale FUSE shadows of source files,
not source, and were not read. Four directories are empty: `js/constants/`, `js/renderers/`,
`js/types/`, `js/factory/definitions/`.

**Read whole by the parent.** `js/bootloader.js` (378 lines) and all ten discipline documents
under `docs/`. The manifest arithmetic in this artefact (58 rows, row indices, load order) is
the parent's own reading of `pipelinesmanifest`, not a reader's summary.

**Counted by enumeration, not by instrument.** Comment-run counts, declaration counts and
function line spans below are hand enumerations over the returned text, labelled
`LLM-EVALUATED`. They are hypotheses until the first materialisation step recounts them
mechanically; a difference found there supersedes the number here and is recorded beside it.

**Not established.** The frontend project (`../pipelines/`, `appinit.js`) is outside this
tree; any call it makes to a global defined here is inferred from `docs/README.md`'s boundary
statement and from the manifest's `provides` claims, never from its source. Runtime behaviour
was not observed: nothing in this artefact rests on a browser having run.

---

## 1. REQUIREMENTS

R1  Every file under `js/` contains zero comment tokens: no `//`-to-end-of-line comment and
    no `/* … */` block comment, in source position (a `//` inside a string or regex literal is
    not a comment and is not removed).

R2  No file under `js/` exceeds 1 000 lines after the change.

R3  No file under `js/` remains below 100 lines unless a same-concern target exists that loads
    no later than the file itself; when consolidation is blocked by load order, the file is
    named in a retain table with the blocking manifest row.

R4  Splitting and consolidation follow concern boundaries. A file is split only when it holds
    two or more concerns that a reader can name; two files are not kept for one concern.

R5  Where two or more functions realise one behaviour with the same shape, the behaviour is
    implemented once in a tool function and each old name becomes a wrapper that keeps its
    global name, arity, parameter names and return shape.

R6  Global names and their definition order are contracts. No global is renamed, removed or
    re-ordered such that its definition becomes later than a row that uses it.

R7  ES5 discipline and the project's hard constraints hold unchanged: `var` and `function`
    only, no arrow functions, no `let`/`const`, no template literals, no regular expressions
    anywhere, no module syntax (flat globals, browser-only).

R8  Every new invariant is guarded by a checker that lives in the tree, goes red on a planted
    defect and green on the tree; a one-off run recorded in a trace does not satisfy this.

---

## 2. CONSTRAINTS

C1  **The manifest is the load order.** `js/bootloader.js:1-276` holds 58 ordered rows
    `{ src, provides [, source, owner, types, exemptFromL1L2] }`; `runpipelineboot` injects
    them in order and then audits existence and handler registration. Every split and merge in
    this analysis edits that table.

C2  **The manifest is complete.** All 58 rows name files that exist; `jscheck.py drift` reports
    `rows=58 missing_src=0`. This supersedes iteration 1-2's claim that five rows
    (`factory/tuning/limits.js`, `functorial/maybe.js`, `fundamental/domref.js`,
    `blocks/txblocks.js`, `blocks/ruleblocks.js`) pointed at absent sources — that claim was
    produced by reading a directory-listing size column as an entry count, and the files were
    then read whole. Boot does not stop at row 2. The corrected fact matters for P2: the two
    `blocks/*` files are part of the ceiling and floor analysis, and `factory/tuning/limits.js`
    is a 21-line file of which 20 lines are blank.

C3  **`provides` is a one-directional claim.** The comment at `bootloader.js:283-285` states
    that `provides` records what exists after the row loads; it is not an export inventory and
    `checkexistence` only walks it one way. Measured (`jscheck.py drift`): every name any row
    claims is declared by that row's file — `drift_rows=0`, i.e. no false claim today — while
    the opposite direction is wide: 15 unclaimed top-level names in `messagetypes.js`, 80 in
    `parser.js`, 58 in `dbactor.js`, 39 in `writertransformers.js`, 26 in `typesystem.js`, and
    in total several hundred. Unclaimed globals are invisible at boot.

C4  **Comment stripping must be lexer-driven.** Three literal classes would be damaged by text
    matching: `https://` inside string literals at `utils.js:96, 98, 100`; the deliberately
    split one-character `/` and `*` literals at `tokenscanner.js:146, 316, 319`; and
    `'</' + tag + '>'` at `txentry.js:497`. Regular expressions are forbidden project-wide, so
    both the stripper and the checker are state machines over strings, template literals,
    regex-vs-division and comments — the same discipline `tokenscanner.js` already implements.

C5  **Comments were stripped before, and the holes remain.** Only 13 of 56 files carry any
    comment; the rest open with 11-24 blank lines and carry gaps of 2-32 blank lines exactly
    where a header or note used to be (`messageregistry.js:135-150` 16 lines,
    `theory.js:1-32` 32, `pipelinediagnostics.js:70-97` 28, `callwithstack.js:109-121` 13).
    Removing a comment must not leave a double blank; the vestigial holes are ISSUE I5.

C6  **Splits cut between top-level functions, never through one.** Five functions exceed 80
    lines in `blockcompilers.js` (largest `createblockcompilers` 618 lines, 818-1435) and none
    exceed 80 in `renderactorstyle.js`; every proposed boundary is an existing function or
    declaration boundary.

C7  **Undefined globals already break five verbs.** `trampoline` is called at
    `renderactorstyle.js:899, 929, 952, 975, 1019` and defined in no file;
    `RECOVERTYPE` is registered at `renderactorhandlerio.js:290` and defined nowhere;
    `GETENVTYPE` is used at `hypervisoractor.js:357` and declared nowhere. A consolidation must
    not quietly "repair" these: they are recorded as ISSUE I3 and only the one inside a
    proposal's affected region is dispositioned there.

C8  **File paths are strings in the manifest**, not module specifiers: `bootpipeline` builds
    `pipelinesbase + entry.src` with `pipelinesbase = "FRAMEWORK/js/"`. A new file is one new
    row; a rename is two edits. No rename is proposed, because `docs/*.md` name source files
    as authorities.

C9  **Documentation and governance are out of scope.** `MODES.txt`, `docs/*.md` and `u.sh` are
    S3: not source, not comments, not consolidated. Their statements are used as evidence of
    intent (PIPELINE-AUTHORING §5, ANALYSERS §2-3, ACTOR-DISCIPLINE §2, DOMQUERY-COMMANDS §4).

C10 **No behaviour change is incidental.** Every proposal either preserves behaviour exactly
    or declares the single behaviour it changes, with the acceptance criterion that measures it.

---

## 3. ISSUES

Issues found while reading, recorded so they are not lost. Items marked → Pn are dispositioned
by that proposal; the rest are outside the three orders and are carried for a later cycle.

I1  **Corrected in iteration 3.** Iterations 1-2 recorded five manifest rows as naming absent
    sources; the files exist and were read whole (C2). No boot failure follows from them. What
    remains true is the reverse direction: `provides` omits several hundred declared globals
    (C3), and `checkexistence` cannot see the omission.
I2  **Global names declared more than once.** `SUBMIT`, `EXPECT`, `GETACTIONRESULT` in six
    files (`apiactor.js:195-197`, `dbactor.js:432-434`, `debugactor.js:508-510`,
    `executionactor.js:671-673`, `hypervisoractor.js:466-468`, `renderactor.js:167-169`,
    `worldmapactor.js:264-266` — seven files, six actors plus render); the five
    `DYNAMICMESSAGETYPES*`/`REGISTERMESSAGETYPE` names exist in both `messagetypes.js:171-218`
    and `messageregistry.js:165-190`, and `messageregistry.js` is not in the manifest; `select`
    is a bare global at `context.js:29`; `constants` is a bare global at `verbosity.js`.
    In a flat namespace the last script loaded wins. → P4 removes the duplicated *bodies*
    while keeping every name and its present (load-order-decided) meaning; the ownership
    question itself is ISSUE I2 and stays open.
I3  **Referenced but undefined:** `trampoline` (renderactorstyle 899, 929, 952, 975, 1019);
    `RECOVERTYPE` (renderactorhandlerio 290); `GETENVTYPE` (hypervisoractor 357, while every
    sibling verb has a declared `*TYPE` at 1-61); `INFERDISPATCHSTRATEGY`, `ENQUEUEBATCH`,
    `DISPATCHTOACTOR`, `ACTORCONSUMERS` in `mailactor.js`; `domquerygetters`-style consumers in
    `typesystem.js` resolve a *lowercase* `validatedomquerycommand` (typesystem.js:343) while
    the manifest provides `VALIDATEDOMQUERYCOMMAND` (bootloader.js:148) — a case mismatch that
    makes every domquery block fail validation.
I4  A comment cites `docs/USAGE.md` (`bootloader.js:285`); no such file exists in `docs/`.
I5  Blank holes where documentation was removed (C5): the tree looks undocumented because it
    was de-documented, not because the files never had headings.
I6  **Dead code inside live files.** `blockcompiler.js:125-133` sets `hasbehaviour` to the same
    predicate it has just negated, so the violation can never throw; `layoutdirectives.js`
    parses `between` and every breakpoint directive, and both emitters discard them;
    `blockcompilers.js:121` `unwrap` has no caller; `pipelinecompilers.js:299-315`
    `MATCHESTYPES`/`DESCRIBEOBSERVED` have no callers; `txconvert.js` `txconvertdeep` is dead;
    `fnblock.js` `createblockanalyzer` is uncalled. → P2 for `parser.js` only; the others are
    carried.
I7  **`js/factory/pipelinecompiler.js` (416 lines) is an orphan revision.** All 27 of its
    top-level names collide 1:1 with `pipelinecompilers.js` (439 lines), it is absent from the
    manifest, and it calls `MESSAGETYPES.EXECUTEELEMENT` where the live file calls
    `EXECUTIONACTORSUBMISSIONTYPES()`. If both were ever loaded, 27 globals would be silently
    rebound. → P3(c).
I8  **`blockcompilers.js` is not an orphan copy of `blockcompiler.js`.** They share 0 function
    names; the singular file is the facade (verb table, extension registry, constants,
    `compileblock` dispatch) and the plural is the registry of 14 per-verb closures, and each
    calls the other (`blockcompiler.js:106` → `blockcompilers.js:818`;
    `blockcompilers.js:68, 824` → `blockcompiler.js:1, 5`). Recorded because the opposite
    conclusion would have deleted a load-bearing file.
I9  **Divergent duplicates that are not merely copies:** `colorutils.js:118-122` (`linearchannel`,
    knee 0.04045) vs `272-275` (`tolinear`, knee 0.03928) duplicate one sRGB transfer function
    with different knees, so WCAG luminance and Oklab disagree; `txprojection.js:174`
    (`mergeyjrules`, keyed by `id`) vs `txtransformset.js:48` (`txtmergerules`, keyed by `op`)
    are two implementations of one documented merge rule. → P7 dispositions the first; the
    second stays open (a keying decision is a semantic choice no order in this request made).
I10 `renderactorhandlertheme.js` `SETACCENT` (66-83) and `pipelinediagnostics.js` `setaccent`
    (1-69) implement one verb twice, with different lookup ladders; carried, not proposed.
I11 `messageregistry.js` writes an undeclared `ACTORCONSUMERS` and re-implements
    `typesystem.validatefields`; carried.
I12 `dbactor.js:144, 147` executes persisted text with `new Function`; a security-relevant
    fact recorded, not in scope.

---

## 4. DEPENDENCIES

D1  `bootloader.js` → every row. Its `src` strings are the only loader; each new file is a row.
D2  `blockcompilers.js` → `fnblock.js` (`compilefnblock`), `callwithstack.js`, `parser.js`
    (`parsesource`), `writertransformers.js` (`getwritertransformerset`,
    `mergewritertransformers`), `txconvert.js`, `theory.js`, `frameworkblocks.js`,
    `mailactor.js` (`GENERATETAG`, `SENDINSTRUCTION`), actor name tables.
D3  `blockcompiler.js:106` → `blockcompilers.js:818` (`createblockcompilers` snapshotted at
    load), and `blockcompilers.js:68, 824` → `blockcompiler.js:1, 5`. Two-way at load time.
D4  `renderactorstyle.js` → `renderactorevents.js` (`LCISINTENTIONALCLIP`, style 1009) and to
    `renderactormetrics.js` (`SUDETECT*`); the five correction loops additionally require an
    undefined `trampoline` (I3).
D5  `renderactorhandlerlayout.js` → every `LC*DOC`/`SU*` name of `renderactorstyle.js`;
    `renderactorhandlertheme.js` → `stylizercore`, `colorcore`, `colorcontrast`, `colorharmony`;
    both probe `stylizercore` 7 and 8 times respectively (15 total).
D6  Every actor → `mailactor.js` (`REGISTERACTORMESSAGE`, `RESOLVEHANDLER`, `EXTRACTPAYLOAD`,
    `INVOKEHANDLER`, `GENERATETAG`, `SENDINSTRUCTION`) and `actorcore.js` (state, dispatch,
    registries, handle). `mailactor.js` is row 25, all other actors rows 24 and 26-41 — hence
    `dbactor.js` (row 24) may not consume a name first defined at row 25.
D7  `js/nodes/*` chain: `txnode` (43) → `txcanonical` (44) → `txdetect` (45) → `txentry` (46) →
    `txtransformset` (47) → `txblocks` (48, absent) → `txconvert` (49) → `txprojection` (50) →
    `txtypes` (51).
D8  Merge direction rule derived from D1-D7: **a file may only be merged into a file whose row
    index is lower**, so no name's first definition moves later. Merges into a higher row are
    refused and recorded in the retain table.

---

## 5. AFFECTED FILES

All 61 source files are S0 (`scope add`, reason "user-directed tree-wide cleanup"). Columns:
lines, then the proposals touching the file. `P1` comment elimination, `P2` ceiling,
`P3` floor/orphan, `P4` facade tool, `P5` wrapper factories, `P6` render DOM tools,
`P7` shared primitives, `P8` manifest.

    js/bootloader.js                        378  P1 P8
    js/context.js                            29  P3
    js/debugformatter.js                     63  —
    js/evalstack.js                          64  P3 (target)
    js/frameworkblocks.js                   131  —
    js/messageregistry.js                   277  —
    js/messagetypes.js                      218  —
    js/typesystem.js                        421  —
    js/utils.js                             260  P1
    js/verbosity.js                         134  P5
    js/actors/actorcore.js                  811  P4 P5
    js/actors/apiactor.js                   197  P1 P4 P5
    js/actors/dbactor.js                    450  P4 P5
    js/actors/debugactor.js                 510  P4 P5
    js/actors/executionactor.js             687  P4 P5
    js/actors/hypervisoractor.js            480  P4 P5
    js/actors/mailactor.js                  736  P4 P5 (tool home)
    js/actors/renderactor.js                268  P4 P5
    js/actors/renderactorevents.js           97  — (retain)
    js/actors/renderactorhandlercanonical.js 176 P1
    js/actors/renderactorhandlerio.js       297  P6
    js/actors/renderactorhandlerlayout.js   236  P6
    js/actors/renderactorhandlerqueries.js  152  P6
    js/actors/renderactorhandlersetters.js  235  P6
    js/actors/renderactorhandlertheme.js    180  P6
    js/actors/renderactormetrics.js          49  P3
    js/actors/renderactorprimitives.js      152  P3 (target) P6 (tool home)
    js/actors/renderactorstyle.js          1021  P1 P2 P6
    js/actors/worldmapactor.js              297  P3 (target) P4 P5
    js/factory/blockcompiler.js             149  P8
    js/factory/blockcompilers.js           1435  P1 P2 P5
    js/factory/callwithstack.js             155  P3
    js/factory/closureconsolidator.js       117  —
    js/factory/colorutils.js                671  P7
    js/factory/contract.js                   55  — (retain)
    js/factory/domqueryconstants.js          34  — (retain)
    js/factory/fnblock.js                   619  —
    js/factory/layoutdirectives.js          335  —
    js/factory/mailboxconfig.js              80  P5
    js/factory/parser.js                   1246  P2 P7
    js/factory/pipelinecompiler.js          416  P3 (delete)
    js/factory/pipelinecompilers.js         439  P7
    js/factory/pipelinediagnostics.js       168  —
    js/factory/stylizerutilities.js         210  P7
    js/factory/theory.js                    197  —
    js/factory/tokenscanner.js              404  P7 (tool home)
    js/factory/writertransformers.js        848  P1 P7
    js/nodes/txcanonical.js                 359  P1
    js/nodes/txconvert.js                   109  —
    js/nodes/txdetect.js                    116  P1
    js/nodes/txentry.js                     589  P1
    js/nodes/txnode.js                       95  — (retain)
    js/nodes/txprojection.js                274  P1
    js/nodes/txtransformset.js               90  P1 P3 (target)
    js/nodes/txtypes.js                      61  P3

Missed by the iteration-1 roster, added in iteration 3 (all read whole by the parent):

    js/blocks/ruleblocks.js                 118  — (no comments, one concern)
    js/blocks/txblocks.js                   856  P1 (10 comment runs)
    js/functorial/maybe.js                   64  — (retain: sole owner of the monad algebra)
    js/fundamental/domref.js                 73  — (retain: sole owner of the ref table)
    js/factory/tuning/limits.js              21  P1 P3 (20 of its 21 lines are blank)

New files created by P2: `js/factory/blockcompilersblocks.js`,
`js/factory/blockcompilerstheory.js`, `js/actors/renderactorcorrections.js`.
Removed by P3: `js/factory/callwithstack.js`, `js/context.js`,
`js/actors/renderactormetrics.js`, `js/nodes/txtypes.js`, `js/factory/pipelinecompiler.js`.
Checker tooling created by P1/P8 (outside `js/`, outside the manifest): `tools/`.

---

## 6. WORK ITEMS

W1  Comment census and lexer-safe removal across the 13 files that carry comments (P1).
W2  Blank-hole collapse rule applied with the removal (P1, C5).
W3  Split `blockcompilers.js` at existing function boundaries into three files (P2).
W4  Split `renderactorstyle.js` after the public style API, before the correction block (P2).
W5  Remove the unreachable tentative-kind layer from `parser.js`; measure; record (P2).
W6  Four merges into earlier-loaded same-concern files (P3 a-d).
W7  Delete the orphan `pipelinecompiler.js` and the four absorbed files (P3).
W8  One actor-facade tool; six call sites; every contract name kept (P4).
W9  Three factories of named wrappers: registries, config setters, log levels, verb
    one-liners, mappers (P5).
W10 Three render DOM tools: element guard, style map writer, convergence loop; plus the axis
    step and the stylizercore probe (P6).
W11 Four shared lexer/colour primitives, one of which is currently undefined (P7).
W12 Manifest row maintenance for every split, merge and deletion, plus the drift audit
    script (P8).

---

## 7. PROPOSALS

Every proposal carries: ID · PROBLEM · RATIONALE · INTENDED CHANGE · AFFECTED FILES ·
AFFECTED SECTIONS · RELEVANT TERMS · ACCEPTANCE CRITERIA.

### P1 — Eliminate every comment token

**PROBLEM.** Fourteen files still carry comment runs — 71 runs, 183 lines, `EXTERNALLY-EXECUTED`
census (`jscheck.py comments`, `.modes/check-comments.txt`; the iteration-2 hand count of 58
runs / 157 lines over 13 files was short by `blocks/txblocks.js`, which the roster had not
reached): `bootloader.js:283-285`; `utils.js:43-45`; `apiactor.js:115, 120, 135`;
`renderactorhandlercanonical.js:1-11, 121-122, 168`; `renderactorstyle.js:332`;
`blocks/txblocks.js:282-284, 326-329, 354-358, 382-384, 405-406, 445, 584-586, 623-624,
638-639`; `blockcompilers.js:34-36, 930-933`; `writertransformers.js:664-666`;
`txcanonical.js` (13 runs); `txconvert.js` (4); `txdetect.js` (3); `txentry.js` (14);
`txprojection.js` (12); `txtransformset.js` (3). The other 47 files carry none, because
comments were removed once already and the blank runs they left were not (C5). Two surviving
comments state rules that exist nowhere else in the tree: `blockcompilers.js:34-36` (block
deps resolve from global scope only; `provides` is a post-load existence claim) and
`bootloader.js:283-285` (the one-directional `provides` claim). One cites a document that does
not exist (`docs/USAGE.md`, I4).

**RATIONALE.** The requirement is zero comments, and a half-stripped tree is worse than either
state: the reader cannot tell a missing rationale from a file that never had one. Removal is
only safe when it is lexer-driven, because `https://` lives inside three string literals
(`utils.js:96, 98, 100`) and `tokenscanner.js` holds deliberate one-character `/` and `*`
literals (C4).

**INTENDED CHANGE.** For each of the 13 files listed above, delete every comment token in
source position:
(a) a `//` that begins outside a string, template literal or regex literal, through the end of
    its line, including the line's trailing whitespace, deleting the whole line when nothing
    else remains on it;
(b) a `/* … */` block anywhere in the tree (none exists today; the rule is stated so the
    checker and the executor agree on the class);
(c) after each deletion, if the result leaves two or more consecutive blank lines, reduce them
    to exactly one; leading blank runs at the start of a file become zero, trailing blank runs
    at the end become zero.
Nothing else changes: no identifier, literal, operator or statement is touched. The two
rule-bearing comments (a) and (b) may be deleted only after the same statements are present in
`docs/PIPELINE-AUTHORING.md` §5 and `docs/ANALYSERS.md` §3, which they are today (verified in
the parent's read); the precondition is recorded so the deletion cannot precede the
documentation.

**AFFECTED FILES.** `js/bootloader.js`, `js/utils.js`, `js/actors/apiactor.js`,
`js/actors/renderactorhandlercanonical.js`, `js/actors/renderactorstyle.js`,
`js/blocks/txblocks.js`, `js/factory/blockcompilers.js`, `js/factory/writertransformers.js`,
`js/factory/tuning/limits.js` (blank collapse only), `js/nodes/txcanonical.js`,
`js/nodes/txconvert.js`, `js/nodes/txdetect.js`, `js/nodes/txentry.js`,
`js/nodes/txprojection.js`, `js/nodes/txtransformset.js`.
The checker runs over all 61.

**AFFECTED SECTIONS.** The exact line spans above; each file is executed as one file cycle and
verified whole.

**RELEVANT TERMS.** comment token, comment run, source position, lexer state machine,
string literal, template literal, regex literal, blank hole, blank collapse.

**ACCEPTANCE CRITERIA.** AC1, AC2, AC10.

### P2 — Bring every file under 1 000 lines

**PROBLEM.** Three files exceed the ceiling: `blockcompilers.js` 1 435, `parser.js` 1 246,
`renderactorstyle.js` 1 021. Their bulk is not uniform: `blockcompilers.js` mixes eight
separable concerns (helpers 1-142, captureerror 148-274, http 280-365, loader 367-478, theory
engine 484-816, registry 818-1435); `renderactorstyle.js` mixes eight (traversal 1-172,
matching 176-283, sizing 300-443, colour 445-477, plan engine 493-636, public style API
638-828, corrections 830-1021); `parser.js` carries ~300 lines of an abandoned tentative-kind
layer (171-208, 224-232, 250-357, 363-507) that nothing iterates, beside the live recursive
descent at 578-1194.

**RATIONALE.** A split is warranted where two concerns exist that a reader names differently
(R4); where the bulk is unreachable, deletion is the smaller change and removes the reason to
split. `parser.js` at 1 246 with ~300 unreachable lines needs no split; `blockcompilers.js` and
`renderactorstyle.js` are live, coherent code that must be divided.

**INTENDED CHANGE.**
(a) `blockcompilers.js` keeps its path and the region 1-142 plus the registry 818-1435
    (`createblockcompilers` and its 14 verb closures) — 760 lines. Two new files take the rest,
    at existing function boundaries, each new row placed immediately **before** the
    `blockcompilers.js` row:
      `js/factory/blockcompilersblocks.js` ← 148-478 (`makecaptureerror`, `submitwrapped`,
      `compilehttpblock`, `loaderexpressionsignature`, `compileloaderblock`), 331 lines;
      `js/factory/blockcompilerstheory.js` ← 484-816 (`buildtheoriesdebug`,
      `removenodefromast`, `countnodes`, `runregionfixpoint`, `runnamefixpoint`,
      `buildtheoriesdebug_full`), 333 lines.
    Both new files are pure moves: every moved declaration is a top-level global, so the
    registry in the retained file resolves the same names (D2). `provides` for each new row is
    the moved names; `source: 'factory/blockcompiler.js'` is omitted because these are real
    files, not shards.
(b) `renderactorstyle.js` keeps 1-829 (traversal, matching, sizing, colour, plan engine,
    public style API) — 829 lines. One new file takes the correction block:
      `js/actors/renderactorcorrections.js` ← 830-1021 (`LCCORRECTIONMAXITER`,
      `LCGETCANDIDATEELEMENTS`, `LCCHECKSPACINGDOC` … `LCCORRECTOVERFLOWDOC`), 192 lines, with
      `source: 'actors/renderactor.js'` and no `provides` entry beyond its globals, inserted as
      a row immediately **after** `renderactorstyle.js` and **before**
      `renderactorhandlerlayout.js` (the only consumer, D5).
(c) `parser.js` loses the contiguous range 171-507 (337 lines, leaving 909). **Corrected in
    iteration 3:** the iteration-2 ranges (171-208, 224-232, 250-357, 363-507) were short by the
    `findkind` body at 210-223, which reads `kinds` at line 216 — the closure check found the
    reference outside the declared ranges and the range was widened to the whole contiguous
    layer. `jscheck.py closure js/factory/parser.js 171-507` now reports 23 declarations inside
    and `LEAKED_REFERENCES=0`. Precondition (obligation O-P2-3): every name declared in the
    range has no occurrence outside it — met, with the command and exit status recorded.
    If the measurement after deletion is still >1 000 lines, the same
    file cycle splits at the fixed boundary L931 (`parsesource` statement layer 1-930 kept;
    expression and literal layer 931-end moved to `js/factory/parserexpressions.js`, one new
    row immediately after `parser.js`), and the split is recorded as executed. The executor
    measures `total_lines` and applies the second operation only when the first did not suffice;
    that measurement is a mechanical postcondition, not a choice.

**AFFECTED FILES.** `js/factory/blockcompilers.js`, `js/factory/blockcompilersblocks.js` (new),
`js/factory/blockcompilerstheory.js` (new), `js/actors/renderactorstyle.js`,
`js/actors/renderactorcorrections.js` (new), `js/factory/parser.js`,
(`js/factory/parserexpressions.js` new, conditional), `js/bootloader.js` (rows).

**AFFECTED SECTIONS.** The exact ranges above; file cycles are whole files.

**RELEVANT TERMS.** concern, file ceiling, split boundary, top-level declaration, pure move,
reachability closure, tentative-kind layer, conditional operation, mechanical postcondition.

**ACCEPTANCE CRITERIA.** AC3, AC4, AC11.

### P3 — Consolidate sub-threshold files by concern, and delete the orphan

**PROBLEM.** Eleven files are below 100 lines (29-97) and several are fragments of a concern
that already has an owner. `js/factory/pipelinecompiler.js` (416) is an unreferenced older
revision whose 27 names all collide with `pipelinecompilers.js` (I7).

**RATIONALE.** R3/R4: a small file is legitimate when it is the only owner of a concern that
must load early; it is not legitimate when a same-concern file already exists and loads no
later. The direction is fixed by D8, not by size.

**INTENDED CHANGE.**
(a) `js/factory/callwithstack.js` (155) merges into `js/evalstack.js` (64, row 12 < row 13):
    its four declarations (`callstackstate`, `safeshallowclone`, `applyccc`, `callwithstack`)
    are appended after `evalstack.js`'s last declaration, in their present order, verbatim.
    `evalstack.js` becomes 219 lines; the `callwithstack.js` row is deleted; no other row moves.
(b) `js/context.js` (29, row 30) merges into `js/actors/worldmapactor.js` (297, row 26): its
    three declarations (`createinitialworldmap`, `updateworldmap`, `select`) are appended after
    `GETWORLDMAP` (297). Result 326 lines; the `context.js` row is deleted. Definitions become
    available three rows earlier, never later (D8).
(c) `js/actors/renderactormetrics.js` (49, row 32) merges into
    `js/actors/renderactorprimitives.js` (152, row 31): its three declarations appended after
    `WAITFORDOMREADY`/`ensurerenderscripts` block (152). Result 201 lines; row deleted.
(d) `js/nodes/txtypes.js` (61, row 51) merges into `js/nodes/txtransformset.js` (90, row 47):
    its four declarations appended after `txtcommandsfromrules` (90). Result 151 lines; row
    deleted.
(e) `js/factory/tuning/limits.js` (21 lines, row 2, of which 20 are blank) merges into
    `js/factory/mailboxconfig.js` (80, row 1): its single declaration `fnmaxsourcechars` is
    appended after the last declaration. Result 101 lines (the blank collapse of P1 reduces the
    source further); row deleted. Concern after the merge: boot-time configuration — mailbox
    timeouts and the fn source limit.
(f) `js/factory/pipelinecompiler.js` (416) is deleted. Precondition: no manifest row names it,
    and no file under `js/` or `u.sh` references the path `factory/pipelinecompiler.js` or the
    bare token `pipelinecompiler` outside the surviving `pipelinecompilers` names.

**RETAIN TABLE** (below 100 lines, consolidation refused by load order):

    file                                  lines  blocking reason
    js/factory/tuning/limits.js             21  merged by (e)
    js/context.js                           29  merged by (b) — listed for completeness only
    js/factory/domqueryconstants.js         34  row 7; its only would-be partner,
                                                 renderactorprimitives.js, is row 31, and rows
                                                 8-30 (typesystem row 19) consume its tables
    js/actors/renderactormetrics.js         49  merged by (c)
    js/factory/contract.js                  55  row 3; partner blockcompilers.js is row 54
    js/nodes/txtypes.js                     61  merged by (d)
    js/debugformatter.js                    63  row 21; its only same-concern partner
                                                 (debugactor.js, row 28) loads later, and
                                                 callwithstack (row 13) already consumes it
    js/evalstack.js                         64  row 12; target of (a), 219 after
    js/functorial/maybe.js                  64  sole owner of the Maybe algebra at any row;
                                                 no same-concern file exists to merge with
    js/fundamental/domref.js                73  sole owner of the raw-element table; its
                                                 consumers (render/io handlers) all load later,
                                                 so a merge can only move the definition later
    js/factory/mailboxconfig.js             80  row 1; nothing loads earlier — target of (e),
                                                 101 after
    js/nodes/txtransformset.js              90  row 47; target of (d), 151 after
    js/nodes/txnode.js                      95  row 43; partner txcanonical.js is row 44
    js/actors/renderactorevents.js          97  row 33; partner renderactor.js is row 41

After (a)-(e) seven files remain under 100 lines: `domqueryconstants.js` (34),
`contract.js` (55), `debugformatter.js` (63), `maybe.js` (64), `domref.js` (73),
`txnode.js` (95) and `renderactorevents.js` (97) — each with a recorded reason: five by load
order, two as the sole owner of a concern.

**AFFECTED FILES.** The five merge/delete sources and their four targets, plus
`js/bootloader.js` (rows).

**AFFECTED SECTIONS.** End of each target file (append position is the last declaration's
closing brace); the deleted files entire.

**RELEVANT TERMS.** concern, file floor, merge direction, row index, first definition, retain
table, orphan revision.

**ACCEPTANCE CRITERIA.** AC3, AC5, AC11, AC12.

### P4 — One actor facade tool; six call sites; names unchanged

**PROBLEM.** `SUBMIT`, `EXPECT`, `GETACTIONRESULT` and a lazy `*HANDLEINSTANCE` are written out
in seven files with byte-identical bodies (`apiactor.js:188-197`, `dbactor.js:427-434`,
`debugactor.js:503-510`, `executionactor.js:666-673`, `hypervisoractor.js:461-468`,
`renderactor.js:167-169`, `worldmapactor.js:259-266`), along with `RENDERBEHAVIOR` ≡
`WORLDMAPBEHAVIOR` (renderactor 99-103 vs worldmap 220-224) and the `START<ACTOR>` verbosity
prologue (renderactor 171-186 vs worldmap 234-251).

**RATIONALE.** R5. The seven copies are one behaviour with an actor name as the only variable.
Encapsulating the body removes six copies without touching what any caller sees: the global
names, arities and return shapes stay, and so does the present “last script loaded owns the
global” behaviour — repairing that ownership is I2, a separate decision this request did not
make.

**INTENDED CHANGE.** Add to `js/actors/actorcore.js` (row 15, earlier than every user):

    function makeactorfacade(ACTORNAME) → {
      SUBMIT:         function(ACTION)                // → CREATEACTORHANDLE(ACTORNAME)…
      EXPECT:         function(ID, INTERVAL, TIMEOUT)
      GETACTIONRESULT:function(ID)
      HANDLEINSTANCE: function()                      // lazy singleton per ACTORNAME
    }

and to `js/actors/mailactor.js` (row 24): `function makebehaviour(ACTORNAME)` returning the
three-line `{ TYPE→RESPONSE }` router presently written as `RENDERBEHAVIOR`/`WORLDMAPBEHAVIOR`,
and `function startactorverbosity(ACTORNAME, OPTIONS)` returning the verbosity prologue block.
Each of the seven files then declares its globals as the tool's result in its present order:

    var FACADE = makeactorfacade('APIACTOR');  function SUBMIT(ACTION){return FACADE.SUBMIT(ACTION);} …

The wrapper form (a named function per global) is required, not an assignment alias: a function
declaration hoists, so a later row reading `SUBMIT` at parse time sees the same thing it sees
today. Each wrapper keeps the original parameter names.

**AFFECTED FILES.** `js/actors/actorcore.js`, `js/actors/mailactor.js`, `js/actors/apiactor.js`,
`js/actors/dbactor.js`, `js/actors/debugactor.js`, `js/actors/executionactor.js`,
`js/actors/hypervisoractor.js`, `js/actors/renderactor.js`, `js/actors/worldmapactor.js`.

**AFFECTED SECTIONS.** `actorcore.js` after `CREATEACTORHANDLE` (375-440); `mailactor.js` after
`REGISTERACTORMESSAGE`/`RESOLVEHANDLER`; the facade block at the end of each actor file
(`*.js:427-434`, `461-468`, `503-510`, `666-673`, `167-169`, `188-197`, `259-266`), and the
`RENDERBEHAVIOR`/`WORLDMAPBEHAVIOR`/`START*` regions.

**RELEVANT TERMS.** tool function, named wrapper, facade, contract name, arity, hoisting,
load-order ownership, byte-identical body.

**ACCEPTANCE CRITERIA.** AC6, AC7, AC10.

### P5 — Factories of named wrappers for repeated one-body families

**PROBLEM.** Six families repeat one body N times, differing only in a name or a table key:
boolean-set registries in `actorcore.js` (484-504, 511-531, 538-558, 565-585, 677-698 — five
copies, differing in ref name and error tag); the two mailbox config setters
(`mailboxconfig.js:60-69` vs `71-80`, differing in `'BOOTLOADER'`/`'APPINIT'`); the five log
wrappers (`verbosity.js:85-103`, differing in a constants member) and the triple
resolve-and-return in `getverbosity` (34-56); the four DB verb one-liners
(`dbactor.js:393-419` plus `DBLISTPREFIX` 411-414); the enqueue one-liners
(`executionactor.js:644-658` ×14, `hypervisoractor.js:435-453` ×19, `renderactor.js:111-154`
×22 of which 14 share one body, `apiactor.js:165-184` ×2, `debugactor.js:487-495` ×2,
`worldmapactor.js:272-297` ×5); and the mapping pair `buildpayload`/`buildresponse`
(`blockcompilers.js:83-92` vs `94-103`).

**RATIONALE.** R5: one behaviour, one implementation. Every family member is a public name, so
each becomes a wrapper with its present signature; the table that varies (ref object, prefix,
level constant, verb, payload key, mapping descriptor) becomes an argument.

**INTENDED CHANGE.** Five tool functions, each placed in the earliest file that uses it:

    actorcore.js   makeboolsetregistry(REFNAME, ERRTAG) → { REGISTER, UNREGISTER, GET }
    mailboxconfig.js makeconfigsetter(PREFIX) → function(VALUES)
    verbosity.js   makeloglevel(LEVEL) → function(MESSAGE, DETAIL)
    mailactor.js   makeenqueue(ACTORNAME, VERB, ARGKEYS) → function(...)
    blockcompilers.js makemapper(FROMKEY, FALLBACKKEY, MODE) → function(mappingobj, source)

Each existing member is rewritten as a named wrapper whose body is one call to the tool with
its own key, e.g. `function REGISTERPOLLERRECIPIENT(N){ return POLLEREGISTRY.REGISTER(N); }`,
`function ENQUEUEAPI(ARGS){ return apiEnqueue(ARGS); }`. Parameter names, arity and return
shapes are preserved; the five `log*` wrappers keep their `(MESSAGE, DETAIL)` shape and their
level constants; `DBSTORE`/`DBRESTORE`/`DBLIST`/`DBDELETE` keep their single argument.
`buildpayload` and `buildresponse` become wrappers over `makemapper('from','raw','payload')` and
`makemapper('from','literal','response')`, the mode selecting the two present differences
(payload copies a literal and never reads `raw[...]`; response reads `raw[...]` and never
copies a literal).

**AFFECTED FILES.** `js/actors/actorcore.js`, `js/actors/mailactor.js`, `js/actors/apiactor.js`,
`js/actors/dbactor.js`, `js/actors/debugactor.js`, `js/actors/executionactor.js`,
`js/actors/hypervisoractor.js`, `js/actors/renderactor.js`, `js/actors/worldmapactor.js`,
`js/factory/mailboxconfig.js`, `js/verbosity.js`, `js/factory/blockcompilers.js`.

**AFFECTED SECTIONS.** The families at the exact ranges above.

**RELEVANT TERMS.** family, one-body repetition, factory, named wrapper, varying key, arity,
return shape, tool home.

**ACCEPTANCE CRITERIA.** AC6, AC7, AC10.

### P6 — Render DOM tools: element guard, style writer, convergence loop

**PROBLEM.** The render actor repeats three shapes: the `document.getElementById(ID)` +
not-found prologue 16 times (`renderactorhandlerlayout.js` ×10 at 82-84, 94-96, 107-109,
118-120, 129-131, 135-137, 142-144, 148-150, 155-157, 161-163; `renderactorhandlerqueries.js`
×6 at 40-41, 46-47, 55-56, 66-67, 73-74, 102-103) with an `ERROR:` variant 8 more times
(`renderactorhandlertheme.js`, `renderactorhandlerio.js` `PROPERTY`); the style-write body four
times (`SETSTYLES` 136-141, `SETPOSITION` 162-167, `SETSTYLE` 169-174, `SETLAYOUT` 182-187, the
last two byte-identical); the convergence loop five times (`renderactorstyle.js:886-1021`,
~70 lines, differing in one check call and one mutation); `axisstep` ≡ `buildstep`
(73-83 vs 501-511); and the `stylizercore` probe 15 times (layout ×7, theme ×8).

**RATIONALE.** R5, and the five-loop copy is the largest single duplication in the tree. The
convergence tool also gives the undefined `trampoline` (I3) one declared home: the five loops
call it, so the tool is where it must exist.

**INTENDED CHANGE.**
(a) `renderactorprimitives.js` gains
    `function requireelement(ID, ONMISSING)` — returns the element or the caller's missing
    shape (`{APPLIED:false, SKIPPED:…}` or `{ERROR:…}`), so both the 16 `SKIPPED` and the 8
    `ERROR` prologues become one call with the shape as the second argument;
    and `function getstylizercore()` returning the present ternary probe result.
(b) `renderactorhandlersetters.js` gains `function applystylemap(EL, MAP)`; `SETSTYLE` and
    `SETPOSITION` become one-line wrappers (identical bodies today), `SETSTYLES` and
    `SETLAYOUT` wrappers over the same tool with their present key and target.
(c) `renderactorcorrections.js` (created by P2) gains
    `function convergeloop(CHECKFN, MUTATEFN, OPTIONS)` implementing exactly the shared control
    flow at 886-1021 (WeakSet of visited nodes, `LCCORRECTIONMAXITER` bound, applied/converged
    accounting, `trampoline` step). The five `LCCORRECT*DOC` bodies become calls with their own
    check and mutation. `trampoline` is declared once in `js/factory/tokenscanner.js` (P7) and
    the loop calls that global.
(d) `axisstep` and `buildstep` share the seven-line field-copy loop but differ in two declared
    ways — the default axis (`'child'` vs `'descendant'`) and the source key (`step.op ||
    step.axis` vs `rule.axis`). **Corrected in iteration 4:** the two are not byte-identical
    (`jscheck.py compare` shows the body differences), so only the loop is extracted:
    `function stepfields(SOURCE, AXIS)` copies `tag, class, id, index, skip, depth, content`
    when present and returns the record with the given axis; `axisstep` and `buildstep` remain
    as wrappers resolving their own axis expression and passing it in. Behaviour is identical;
    the shared part is the loop, not the default.

**AFFECTED FILES.** `js/actors/renderactorprimitives.js`,
`js/actors/renderactorhandlerlayout.js`, `js/actors/renderactorhandlerqueries.js`,
`js/actors/renderactorhandlersetters.js`, `js/actors/renderactorhandlertheme.js`,
`js/actors/renderactorhandlerio.js`, `js/actors/renderactorstyle.js`,
`js/actors/renderactorcorrections.js`.

**AFFECTED SECTIONS.** The prologue lines named above; `SETSTYLES`/`SETPOSITION`/`SETSTYLE`/
`SETLAYOUT` (136-141, 162-174, 182-187); the five loops 886-1021; `axisstep` 73-83 and
`buildstep` 501-511; the `stylizercore` probe sites.

**RELEVANT TERMS.** guard prologue, missing-target shape, style map, convergence loop,
visited set, bound, trampoline, probe.

**ACCEPTANCE CRITERIA.** AC6, AC7, AC8, AC10.

### P7 — Shared lexer and colour primitives

**PROBLEM.** Four primitives are written more than once and one of them is written nowhere:
`trampoline` (used 5× in `renderactorstyle.js`; defined at `tokenscanner.js:11-19` **and**
`writertransformers.js:16-27`, whose copy is not stack-safe); `cloneobj`/`cloneobject`
(`tokenscanner.js:21-26`, keeping the `hasOwnProperty` guard, vs `pipelinecompilers.js:245-247`,
without it); the whitespace predicate (`tokenscanner.js:40-42`, `writertransformers.js:91-94`,
`stylizerutilities.js:86-87`); the number scanner (`tokenscanner.js:243-255` vs
`stylizerutilities.js:25-30`); `ishexdigit` (`colorutils.js:97-99` ≡ `241-243`); and the sRGB
transfer function (`colorutils.js:118-122` vs `272-275`, knees 0.04045 vs 0.03928, I9).

**RATIONALE.** One behaviour, one implementation, and `trampoline` currently has two
incompatible ones plus a third dependency on an undeclared global.

**INTENDED CHANGE.** `tokenscanner.js` (row 4) becomes the home of `trampoline`, `cloneobj`
and `iswhitespace`; `writertransformers.js`'s `wttrampoline`, `wtisws` and
`pipelinecompilers.js`'s `cloneobject` become named wrappers delegating to them;
`stylizerutilities.js`'s inline whitespace test and `scannumberend` delegate to the same
globals.

Two declared behaviour changes, both forced by measurement in iteration 4:
(a) `wttrampoline` (`writertransformers.js:16-27`) is **not** a copy of `trampoline`: it
    delegates when the global exists and otherwise falls back to `wttrampolinestep`, plain
    recursion that is not stack-safe. Collapsing the fallback changes no result; it removes a
    stack overflow at depth. Declared: results identical, stack use bounded.
(b) `wtisws` (`91-94`) omits `'\ufeff'`, which `iswhitespace` (`tokenscanner.js:40-42`) and the
    `stylizerutilities.js:86-87` inline test both carry. Unifying on the superset makes
    `wtisws` treat U+FEFF as whitespace. Declared: identical results on every input that
    contains no U+FEFF.

In `colorutils.js`: the second `ishexdigit` (241-243) is deleted and its call site
uses the first (identical bodies apart from the parameter name); `linearchannel` (118-122)
becomes the single implementation and `tolinear` (272-275) a wrapper over it, **choosing the
0.04045 knee** — the third declared behaviour change, confined to the band
0.03928 ≤ c ≤ 0.04045 where a channel value differs by at most 0.0001/12.92 in linear light,
and visible only as a contrast ratio that moves by ≤0.01.

**AFFECTED FILES.** `js/factory/tokenscanner.js`, `js/factory/writertransformers.js`,
`js/factory/pipelinecompilers.js`, `js/factory/stylizerutilities.js`, `js/factory/colorutils.js`,
`js/actors/renderactorcorrections.js`.

**AFFECTED SECTIONS.** `tokenscanner.js:11-42`, `243-255`; `writertransformers.js:16-27`,
`91-94`; `pipelinecompilers.js:245-247`; `stylizerutilities.js:25-30`, `86-87`;
`colorutils.js:97-99`, `118-122`, `241-243`, `272-275`.

**RELEVANT TERMS.** trampoline, stack safety, clone, guard, whitespace predicate, number
scanner, hex digit, transfer function, knee, declared behaviour change.

**ACCEPTANCE CRITERIA.** AC6, AC8, AC9, AC10.

### P8 — Manifest maintenance and a drift audit

**PROBLEM.** Every split, merge and deletion in P2/P3 changes the load table, and the table is
the only loader (C1). Separately, `provides` has drifted from the code in five files (C3), and
the drift is invisible because `checkexistence` walks one direction only.

**RATIONALE.** A tree whose load table disagrees with its files is the failure mode this
cleanup is most likely to introduce; the maintenance must be part of the change, not a
follow-up.

**INTENDED CHANGE.**
(a) Rewrite `pipelinesmanifest` rows exactly as P2 and P3 state: three new rows before
    `blockcompilers.js`, one new row after `renderactorstyle.js`, one conditional row after
    `parser.js`; five rows deleted (`callwithstack`, `context`, `renderactormetrics`, `txtypes`,
    `limits`; `pipelinecompiler.js` has no row to delete). Row order otherwise unchanged. For
    the rows whose file changed (the split parent and parts, the four merge targets), `provides`
    is recomputed from that file's top-level declarations; rows whose file did not change are
    left alone, because rewriting several hundred unclaimed names is a separate decision
    (open item O7).
(b) Add `tools/manifestaudit.py` (Python 3, stdlib only, outside `js/` and outside the
    manifest): parses `pipelinesmanifest` from the token stream and each row's file, extracts
    top-level declarations by lexing (no regex), and prints (i) names in `provides` that the
    file does not declare, (ii) top-level names the file declares that no row claims, (iii) rows
    whose `src` does not exist. Report-only: exit 0 with a report, so it cannot break boot.
(c) One tool, three checks: `.modes/tools/jscheck.py` is installed as `tools/jscheck.py` with
    the `comments`, `closure`, `compare`, `decls`, `cmpdecls`, `manifest` and `drift` subcommands
    used as evidence in §15. `comments` exits non-zero on a comment token; `closure` on a leaked
    reference; `compare` on a difference; `drift` on a false `provides` claim.

**AFFECTED FILES.** `js/bootloader.js`; the three tool files (new, outside `js/`).

**AFFECTED SECTIONS.** `pipelinesmanifest` rows (1-276) only; nothing else in `bootloader.js`.

**RELEVANT TERMS.** manifest row, src, provides, load order, drift, report-only audit,
lexer-driven checker.

**ACCEPTANCE CRITERIA.** AC1, AC3, AC11, AC12.

---

## 8. TERM INVENTORY

    term                     definition (as used by these proposals)
    comment token            a `//`-to-EOL or `/* … */` sequence in source position
    source position          position reached by a lexer that is not inside a string, template
                             literal or regex literal
    comment run              one or more consecutive comment lines with no code between them
    blank hole               a run of ≥2 consecutive blank lines left by an earlier removal
    blank collapse           reducing a ≥2 blank run to exactly one (to zero at file edges)
    file ceiling             1 000 lines, inclusive bound
    file floor               100 lines, below which a file must be consolidated or retained
    concern                  one named responsibility a reader can state in one sentence
    audience/owner           the file that is the single home of a concern
    merge direction          a merged file's row index must be lower than the survivor's
    row index                1-based position of an entry in `pipelinesmanifest`
    load order               the order rows are injected; also the definition-before-use order
    provides                 one-directional post-load existence claim of a row (C3)
    contract name            any global a file declares and another file or the frontend reads
    tool function            one implementation of a repeated behaviour, taking the varying
                             key as a parameter
    named wrapper            a function that keeps an old global name/signature and delegates
    family                   a set of functions whose bodies differ only in a name or key
    guard prologue           the getElementById + not-found shape repeated 24 times
    missing-target shape     `{APPLIED:false, SKIPPED}` (checks/corrects) or `{ERROR}` (others)
    convergence loop         bounded check→mutate loop with visited set and applied/converged
                             accounting
    trampoline               stack-safe tail-call driver; currently defined twice, compatible
                             with neither correction loop's needs
    tentative-kind layer     the unreachable scanner layer in parser.js 171-507
    reachability closure     for a range R, every occurrence of a symbol defined in R also lies
                             in R
    orphan revision          a file no row loads whose names duplicate a live file's
    drift                    a `provides` claim the file contradicts
    declared behaviour       the single behaviour change a proposal names in advance
    change
    ES5 discipline           var/function only, no arrow, no let/const, no template literals
    lexer-driven             decided by tokenising, never by text matching or regex

---

## 9. ACCEPTANCE CRITERIA

AC1  `tools/jscheck.py comments` reports 0 comment tokens over all 61 (or 58/59 after P2/P3)
     files, and is demonstrated red on a planted `//` inside a scratch copy of `utils.js`, green
     on the tree; `utils.js:96, 98, 100` still hold their full `https://…` literals.
AC2  No comment run remains in any file; no file contains two consecutive blank lines.
AC3  `wc`-equivalent per-file line counts, produced by the execution trace for every file:
     every file ≤1 000; every file <100 appears in the P3 retain table.
AC4  For each split: the moved region's first and last lines match the declared boundaries; the
     union of the three (or two) resulting files' line counts equals the original plus the
     blank lines introduced at the cuts; no function is cut.
AC5  For each merge: the appended block is byte-identical to the removed file's text; the row
     deleted; every merged name resolves at a row index ≤ its previous one.
AC6  A name inventory (every global declared per file, before and after) differs only by the
     names of new files' moved declarations and by the tool names added; no name disappears.
AC7  Every listed wrapper keeps its name, arity and parameter names; `tools/manifestaudit.js`
     (a) and (b) report no new drift.
AC8  The five CORRECT* verbs resolve `trampoline` from `tokenscanner.js`; the P6 and P7
     proposals declare it exactly once in the tree.
AC9  Colour: `contrastratio` for a fixture set of ≥8 colour pairs changes by ≤0.01, recorded in
     the trace; no other colour output changes.
AC10 ES5 discipline holds: no `let`, `const`, arrow, template literal or regex literal in any
     file after the change (checked by a lexer pass in `tools/`).
AC11 `pipelinesmanifest` rows: every `src` exists, every row's `provides` is a subset of its
     file's top-level declarations, no row deleted carries a name still declared elsewhere.
AC12 The deleted `pipelinecompiler.js` is referenced by no row and by no file under `js/` or
     `u.sh`; the orphan's 27 names are all still defined by `pipelinecompilers.js`.

---

## 10. REFERENCE INDEX

    .modes/raw/READ_G1.md   js/*.js                     10 files  1 974 lines
    .modes/raw/READ_G2.md   js/actors/*.js core          6 files  3 135 lines
    .modes/raw/READ_G3.md   js/actors/*.js render/mail  13 files  3 896 lines
    .modes/raw/READ_G4.md   js/factory/*.js compile     10 files  3 650 lines
    .modes/raw/READ_G5.md   js/factory/*.js pipeline     9 files  4 489 lines
    .modes/raw/READ_G6.md   js/nodes/*.js                8 files  1 693 lines
    js/bootloader.js:1-276  the load table (parent's own read)
    js/bootloader.js:278-378 boot driver, audits, script injection (parent's own read)
    docs/PIPELINE-AUTHORING.md §5, §8   deps discipline, ES5 rule
    docs/ANALYSERS.md §2-3             analyser gate, dep-read limitation
    docs/ACTOR-DISCIPLINE.md §2-3.4    six-step registration, return shapes
    docs/DOMQUERY-COMMANDS.md §2, §4   registry authority, command set
    docs/STYLE-WALKER.md §3            plan/apply/marker discipline
    MODES.txt                          governance (S3)

---

## 11. FILE CYCLE ORDER

Execution proceeds in manifest order so that no definition is materialised after a row that
consumes it. Files are executed one at a time; a file's cycle closes only when the whole file
has been verified.

     1  js/factory/tokenscanner.js         (P7 tool home: trampoline, cloneobj, iswhitespace)
     2  js/factory/parser.js               (P2c; P7 number scanner consumer)
     3  js/factory/writertransformers.js   (P1; P7 delegation)
     4  js/factory/stylizerutilities.js    (P7 delegation)
     5  js/factory/colorutils.js           (P7)
     6  js/factory/pipelinecompilers.js    (P7 cloneobject)
     7  js/factory/mailboxconfig.js        (P5)
     8  js/verbosity.js                    (P5)
     9  js/actors/actorcore.js             (P4, P5)
    10  js/evalstack.js                    (P3a; absorbs callwithstack.js)
    11  js/actors/mailactor.js             (P4, P5 tool home)
    12  js/actors/dbactor.js               (P4, P5)
    13  js/actors/worldmapactor.js         (P3b absorbs context.js; P4, P5)
    14  js/actors/apiactor.js              (P1, P4, P5)
    15  js/actors/debugactor.js            (P4, P5)
    16  js/actors/executionactor.js        (P4, P5)
    17  js/actors/renderactorprimitives.js (P3c absorbs metrics; P6 tool home)
    18  js/actors/renderactorstyle.js      (P1, P2b split; P6)
    19  js/actors/renderactorcorrections.js(P2b new; P6 loop tool; P7 consumer)
    20  js/actors/renderactorhandlersetters.js (P6)
    21  js/actors/renderactorhandlerqueries.js (P6)
    22  js/actors/renderactorhandlerlayout.js  (P6)
    23  js/actors/renderactorhandlertheme.js   (P6)
    24  js/actors/renderactorhandlerio.js      (P6)
    25  js/actors/renderactorevents.js         (unchanged; verified only)
    26  js/actors/renderactormetrics.js        (deleted by P3c — row removed)
    27  js/actors/renderactor.js               (P4, P5)
    28  js/context.js                          (deleted by P3b — row removed)
    29  js/factory/pipelinecompiler.js         (deleted by P3e — no row)
    30  js/factory/blockcompilersblocks.js     (P2a new)
    31  js/factory/blockcompilerstheory.js     (P2a new)
    32  js/factory/blockcompilers.js           (P1, P2a, P5)
    33  js/nodes/txcanonical.js                (P1)
    34  js/nodes/txdetect.js                   (P1)
    35  js/nodes/txentry.js                    (P1)
    36  js/nodes/txtransformset.js             (P1; P3d absorbs txtypes.js)
    37  js/nodes/txtypes.js                    (deleted by P3d — row removed)
    38  js/nodes/txconvert.js                  (P1)
    39  js/nodes/txprojection.js                  (P1)
    40  js/blocks/txblocks.js                     (P1)
    41  js/blocks/ruleblocks.js                   (unchanged; verified only)
    42  js/functorial/maybe.js                    (unchanged; verified only)
    43  js/fundamental/domref.js                  (unchanged; verified only)
    44  js/factory/tuning/limits.js               (deleted by P3e — row removed)
    45  js/bootloader.js                          (P8; executed last: the table must describe files
                                               that already hold their final content)

---

## 12. ORDER 1 — COMMENT ELIMINATION

**Answer.** Zero comments is achievable in one pass and is small: 13 of 56 files carry any,
~58 runs / ~157 lines in total. But two facts change the shape of the work.

First, the tree has already been de-documented once. Forty-five files carry no comment and open
with 11-24 blank lines; the blank runs sit exactly where a header would (`theory.js:1-32`,
`pipelinediagnostics.js:70-97`, `messageregistry.js:135-150`, `debugformatter.js:1-13`). The
requirement is therefore not "strip comments" but "strip the remainder and do not leave the
hole": P1 couples removal with blank collapse, and AC2 forbids two consecutive blank lines.

Second, the removal is unsafe as text matching in three places and safe everywhere else:
`utils.js:96, 98, 100` hold `https://…` inside string literals; `tokenscanner.js:146, 316, 319`
hold deliberately separated `'/'` and `'*'` one-character literals; `txentry.js:497` holds
`'</'`. A regex-based stripper is banned by the project anyway; the lexer the framework already
ships (`tokenscanner.js:tokenize`) is the right instrument, and P8's `tools/commentcheck.js`
reuses its rules rather than re-deriving them.

Third, two of the surviving comments carry rules that exist in no code region: block deps
resolve from global scope only, and `provides` is a one-directional claim
(`blockcompilers.js:34-36`, `bootloader.js:283-285`). Both statements are already in
`docs/PIPELINE-AUTHORING.md` §5 and `docs/ANALYSERS.md` §3, so the deletion loses nothing —
made a precondition of P1 rather than an assumption.

    file                                       runs  lines  note
    js/bootloader.js                              1      3  cites docs/USAGE.md (absent, I4)
    js/utils.js                                   1      3  hazards at 96/98/100
    js/actors/apiactor.js                         3      3  three one-line notes
    js/actors/renderactorhandlercanonical.js       3     14  only file with a header block (1-11)
    js/actors/renderactorstyle.js                 1      1  design note at 332
    js/blocks/txblocks.js                        10     25  four spelling of one N2 rule
    js/factory/blockcompilers.js                  2      7  rule comment 34-36; 930-933
    js/factory/writertransformers.js              1      3  664-666
    js/nodes/txcanonical.js                      13     30
    js/nodes/txconvert.js                         4     18
    js/nodes/txdetect.js                          3     10
    js/nodes/txentry.js                          14     25
    js/nodes/txprojection.js                     12     27
    js/nodes/txtransformset.js                    3     13
    total                                        71    183   14 of 61 files

(Measured by `jscheck.py comments`, which tokenises rather than matches; the iteration-2 hand
enumeration said 58 runs / 157 lines / 13 files.)

---

## 13. ORDER 2 — FILE SIZE AND CONCERN CONSOLIDATION

### 13.1 Ceiling

    file                        lines  disposition                       result
    js/factory/blockcompilers.js  1435  split at function boundaries      760 + 331 + 333
    js/factory/parser.js          1246  delete unreachable layer           909
    js/actors/renderactorstyle.js 1021  split after public style API       829 + 192

The largest surviving file is `js/factory/writertransformers.js` at 848 (unchanged: one
concern, HTML → tree → rules → HTML), then `actorcore.js` 811, `mailactor.js` 736,
`executionactor.js` 687, `colorutils.js` 671.

Why `blockcompilers.js` is split rather than trimmed: its 1 435 lines hold eight concerns and
no unreachable bulk (`unwrap` at 121 is the only uncalled function, 11 lines). Why
`renderactorstyle.js` is split at 830: the correction block is a closed set of twelve
declarations that consumes the style API above it and is consumed only by
`renderactorhandlerlayout.js` — the cleanest cut in the file. Why `parser.js` is not split: its
excess is the abandoned tentative-kind layer, and deleting unreachable code is smaller than
dividing a mutually recursive descent. The conditional second step exists because the layer's
size is an enumeration (±5 lines), and the ceiling is a measured postcondition, not an estimate.

### 13.2 Floor

Below 100 lines, a file is legitimate only when it is the earliest owner of its concern. Five
merges are possible in the safe direction (D8); the rest are refused with a recorded reason:

    merge                                            rows      result
    callwithstack.js → evalstack.js                  13 → 12   219
    context.js → worldmapactor.js                    30 → 26   326
    renderactormetrics.js → renderactorprimitives.js 32 → 31   201
    txtypes.js → txtransformset.js                   51 → 47   151
    tuning/limits.js → mailboxconfig.js               2 → 1    101

    retained            lines  blocking row / reason
    domqueryconstants.js  34   row 7; partner primitives is row 31; typesystem (19) reads it
    contract.js           55   row 3; partner blockcompilers is row 54
    debugformatter.js     63   row 21; partner debugactor is row 28; callwithstack (13) reads it
    maybe.js              64   sole owner of the Maybe algebra; no same-concern file at any row
    domref.js             73   sole owner of the raw-element table; consumers all load later
    txnode.js             95   row 43; partner txcanonical is row 44
    renderactorevents.js  97   row 33; partner renderactor is row 41

Post-change the tree is 58 files (61 − 6 deleted + 3 created, or 59 with the conditional parser
split), 19 969 lines minus the parser layer, with no file above 1 000 and seven below 100 — each
with a recorded reason.

### 13.3 Concern map used for both decisions

    concern                        owners after change
    load table + boot driver       bootloader.js
    actor kernel + dispatch        actorcore.js
    mailbox transport              mailactor.js
    actor facades                  actorcore.js (tool) + 7 thin files
    global env algebra             worldmapactor.js (absorbs context.js)
    evaluation stack + call wrapper evalstack.js (absorbs callwithstack.js)
    block compiler facade          blockcompiler.js
    block compiler registry        blockcompilers.js + 2 split files
    fn/writer analysis             fnblock.js
    JS lexing                      tokenscanner.js
    JS free-variable parsing       parser.js
    pipeline value layer           pipelinecompilers.js (orphan removed)
    pipeline execution engine      pipelineorchestration.js
    render verb registry           renderactorprimitives.js (absorbs metrics)
    DOM queries / setters / layout / theme / io / canonical   one file each
    DOM/CSS engine                 renderactorstyle.js
    correction loops               renderactorcorrections.js
    tx tree language               txnode/txcanonical/txdetect/txentry/txtransformset(-types)/
                                   txconvert/txprojection
    colour math                    colorutils.js
    style math                     stylizerutilities.js
    HTML transforms                writertransformers.js

---

## 14. ORDER 3 — FUNCTION CONSOLIDATION AUDIT (tool functions, contracts kept)

The audit is a table of every pair or family the six reads found, the tool that replaces it,
and the names that must survive. Grouped by the proposal that materialises it. `≡` means
byte-identical body; `≈` means same shape, differing in the clause named.

    #   sites                                                        relationship  tool                      P
    1   actorcore 484-504/511-531/538-558/565-585/677-698              ≈ ref+tag     makeboolsetregistry        P5
    2   mailboxconfig 60-69 ≡ 71-80                                    ≡ prefix      makeconfigsetter           P5
    3   verbosity 85-103 (×5)                                          ≡ level       makeloglevel               P5
    4   verbosity 34-56 (three resolve blocks in one fn)               ≈ branch      (inside getverbosity)      P5
    5   dbactor 393-419 (×4), 411-414                                  ≈ verb        makeactorverb              P5
    6   executionactor 644-658 (×14)                                   ≈ verb+key    makeenqueue                P5
    7   hypervisoractor 435-453 (×19)                                  ≈ verb+key    makeenqueue                P5
    8   renderactor 111-154 (×22, 14 identical)                        ≈ verb+key    makeenqueue                P5
    9   apiactor 165-174/176-184, debugactor 487-495, worldmap 272-297   ≈ verb+key    makeenqueue                P5
    10  blockcompilers 83-92 ≈ 94-103                                   ≈ fallback    makemapper                 P5
    11  seven actor files ≡ SUBMIT/EXPECT/GETACTIONRESULT + handle      ≡ actor name  makeactorfacade            P4
    12  renderactor 99-103 ≡ worldmap 220-224, START* 171-186 ≈ 234-251  ≡ verb        makebehaviour,            P4
                                                                                     startactorverbosity
    13  layout 82-163 (×10), queries 40-103 (×6)                       ≈ shape       requireelement             P6
    14  theme (×8), io PROPERTY (×1) ERROR variant                      ≈ shape       requireelement             P6
    15  layout ×7, theme ×8 stylizercore probe (×15)                    ≡ probe       getstylizercore            P6
    16  setters 162-167 ≡ 169-174; 136-141 ≈ 182-187                    ≈ map         applystylemap              P6
    17  style 886-1021 (×5 convergence loops)                          ≈ check+mut   convergeloop               P6
    18  style 73-83 ≡ 501-511 (axisstep/buildstep)                      ≡             wrapper                    P6
    19  tokenscanner 11-19 ≈ writertransformers 16-27                   ≈ safety      trampoline                 P7
    20  tokenscanner 21-26 ≠ pipelinecompilers 245-247 (guard)          ≈ guard       cloneobj                   P7
    21  tokenscanner 40-42, wt 91-94, stylizerutilities 86-87           ≡ predicate   iswhitespace               P7
    22  tokenscanner 243-255 ≈ stylizerutilities 25-30                  ≈ width       scannumber                 P7
    23  colorutils 97-99 ≡ 241-243                                      ≡             (delete second)            P7
    24  colorutils 118-122 ≈ 272-275 (knee 0.04045 vs 0.03928)          ≈ constant    linearchannel              P7
    25  evalstack 36-38 ≡ 40-42 (snapshot/restore)                      ≡             wrapper                    — (open)
    26  renderactorevents 50-55 ≡ handlerio 235-240 (listener filter)   ≡             tool                       — (open)
    27  actorcore 332-343 ≈ 345-356 (sent/received counters)            ≈ field       tool                       — (open)
    28  txprojection 174 ≈ txtransformset 48 (id vs op keying)          ≠ semantics   none (I9)                  —
    29  msgregistry 165-177 ≈ 179-190, 221-276 ≈ typesystem 34-50       ≈             none (I11)                 —
    30  pipelineorchestration 281-316/425-462/490-499 (async loops)     ≈ trampoline  tool                       — (open)

Items 1-24 are proposed. Items 25-30 are recorded and left open with the reason: 25 is a
two-line pair inside a file P3a is already moving; 26 duplicates a predicate across a file
boundary the manifest orders (events row 33, io row 38); 27 changes no behaviour but the pair
names two different counters; 28 and 29 need a semantic decision (keying, single validator)
that no order in this request made; 30 is a tool whose three users differ in error handling.

**Contract discipline for every wrapper.** The wrapper keeps (i) the global name, (ii) the
parameter list verbatim, (iii) the return shape, and (iv) its position in the file relative to
other declarations, so the manifest's load-order guarantee is unaffected. A pair whose members
differ in *behaviour* rather than in a key (24, 28) is unified only where the difference is a
named constant, and the behaviour change is declared (AC9).

---

## 15. ITERATION LOG

**Iteration 1** — evidence. Six whole-file readers over 56 files (18 837 lines), reports on
disk. Parent read `bootloader.js` whole and all ten discipline documents. Established: the
manifest is the load contract; comments survive in 11 files; three files exceed 1 000 lines.

**Iteration 2** — questions resolved inside ANALYSIS rather than halted:

    Q1  Is blockcompilers.js an orphan copy of blockcompiler.js?      NO — 0 shared names,
        each calls the other (I8). Would have deleted a load-bearing file.
    Q2  Is pipelinecompiler.js an orphan?                              YES — not in the
        manifest, 27/27 names duplicate, stale API call (I7 → P3e).
    Q3  Is parser.js's bulk live?                                      NO — ~300 unreachable
        lines in a layer nothing iterates (P2c, obligation O-P2-3).
    Q4  Which split boundary keeps every global resolvable?            Function boundaries
        plus "merge/insert only in the earlier direction" (D8, C6).
    Q5  Does removing comments damage any literal?                     In 3 places yes
        (utils 96/98/100, tokenscanner 146/316/319, txentry 497) → lexer-driven only (C4).
    Q6  Can the two rule-bearing comments be deleted?                  Yes — both rules exist
        in docs (§5 PIPELINE-AUTHORING, §3 ANALYSERS); precondition recorded in P1.
    Q7  Is any zero-line-count change hidden?                          Yes, blank holes; P1
        couples removal with blank collapse and AC2 forbids the residue.
    Q8  Does the facade tool repair the SUBMIT collision?              No — it removes the
        duplicated bodies and preserves present semantics; ownership stays ISSUE I2.

**Iteration 3** — checks, and the corrections they forced. Two checkers were built in
`.modes/tools/jscheck.py` (lexer, no regex) and exercised red-first on
`.modes/fixtures/planted.js` before any claim was made with them: `comments` reported the
planted `//` and block comment and did not report `'https://…//…'`; `closure` reported the
planted forward reference; `compare` reported the planted difference. Then, over the tree:

    Q9  Is the manifest complete?                C2 was FALSE. `drift` reports rows=58
        missing_src=0; the five "absent" sources exist. A size column had been read as an entry
        count. Five files (1 132 lines) were missing from the roster and were read whole.
    Q10 Is parser 171-507 reachable?             NO, but the iteration-2 ranges were wrong:
        closure found `kinds` referenced at line 216, outside 171-208/224-232/250-357/363-507.
        Widened to the contiguous 171-507; re-run: 23 declarations, LEAKED_REFERENCES=0.
    Q11 Is pipelinecompiler.js an orphan copy?   YES: 27/27 shared names, 0 only-in-first,
        and the live file adds MATCHESTYPES / DESCRIBEOBSERVED.
    Q12 Does `provides` make false claims?       NO: drift_rows=0. The drift is the other
        direction — several hundred declared-but-unclaimed globals — which is why P8 reports
        rather than rewrites.
    Q13 Do the comments survive inside literals? The census counts 71 runs and no run inside a
        string, confirming C4's hazard list is about stripping, not about the census.

**Iteration 4 (next, if REASONER returns any VIOLATION)** — the obligations most likely to fail
are O-P3-f (orphan deletion precondition: a path reference outside `js/`) and O-P7-4
(the colour band bound); each returns here as a refined proposal, not as a downstream
deviation.

---

## 16. OPEN ITEMS CARRIED OUT OF THIS ITERATION

O1  I1 — the five absent manifest sources; needs a decision that belongs to whoever owns the
    deployment tree.
O2  I2 — ownership of `SUBMIT` and of the five messagetype globals; a naming decision, not a
    dedup decision.
O3  I3 — `GETENVTYPE`, `RECOVERTYPE`, mailactor's four undeclared couplings, the
    `validatedomquerycommand` case mismatch; each is a one-line defect outside the three
    orders.
O4  I6 — dead branches outside the affected regions.
O5  I11, I12 — validator duplication and the `new Function` restore path.
O6  Audit items 25-30 above.

These are carried, not deferred silently: each has an ISSUE id and a reason it is not proposed
in this cycle.
