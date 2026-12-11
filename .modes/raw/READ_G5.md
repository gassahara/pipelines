# READ_G5 — pipeline/parser factory files

Group G5: `js/factory/` parser + pipeline-construction + pipeline-execution + writer-transform files.
Read-only pass. Every file below was read in full (offset paging to `total_lines`). No source modified.
No grep/regex/sed/scanners used; all line references come from full sequential reads.

Reachability evidence: `js/bootloader.js` (378 lines, read whole) holds `pipelinesmanifest` (1-276) and
the loader (`runpipelineboot` 313-352, `bootpipeline` 355-378). Manifest rows name the physical `src`
that gets `<script>`-loaded and an optional logical `source`, so a file absent from the manifest is
never loaded at runtime.

Directory context (`js/factory/`, 23 entries): group files plus non-group neighbours
`blockcompiler.js` (149 lines, read for dependency resolution), `blockcompilers.js` (61,382 B),
`fnblock.js`, `colorutils.js`, `contract.js`, `callwithstack.js`, `closureconsolidator.js`,
`layoutdirectives.js`, `mailboxconfig.js`, `domqueryconstants.js`, `tuning/`, `definitions/`, and an
orphan `.fuse_hidden007000390000020b` (60,346 B) — a deleted-but-still-open handle, almost certainly a
stale duplicate of `blockcompilers.js`. Not in scope, but it is a real artefact in the directory.

## Group map

| file | lines | bytes | manifest row | logical source | shape |
|---|---|---|---|---|---|
| parser.js | 1246 | 43065 | bootloader.js:12 | — | recursive-descent JS free-variable parser |
| tokenscanner.js | 404 | 11863 | bootloader.js:9 | — | JS lexer + state/primitives library |
| pipelinecompiler.js | 416 | 13509 | **absent** | — | pipeline value constructors (OLD copy) |
| pipelinecompilers.js | 439 | 15242 | bootloader.js:219 | blockcompiler.js | pipeline value constructors (LIVE) |
| pipelineorchestration.js | 561 | 19587 | bootloader.js:233 | blockcompiler.js | stage/element execution engine |
| pipelinediagnostics.js | 168 | 4584 | bootloader.js:242 | blockcompiler.js | accent verb + boot overlay + init roster |
| stylizerutilities.js | 210 | 5473 | bootloader.js:88 | — | CSS length/space math |
| theory.js | 197 | 5564 | bootloader.js:24 | — | witness/theory scoring values |
| writertransformers.js | 848 | 29117 | bootloader.js:95 | — | HTML parse → rule-set transform → serialize |

---

# 1. parser.js — 1246 lines

**Concern.** Free-variable / undeclared-identifier analysis for block `behaviour` source: tokenize →
immutable-state recursive descent → returns the sorted-free identifier list, or a diagnostic envelope.
SINGLE purpose (one public verb, `parsesource`), internally MULTI-layered.

**Sub-concerns (line ranges).**
- 12-47 cursor + hard-fail diagnostics (`peek`, `assertparserstate`)
- 53-165 immutable state algebra (advance, scopes, freevars, contextstack, expectexpression)
- 171-244 tentative-kind machinery + token-level freevar collection  ← **orphaned, see anomalies**
- 250-357 per-construct "buffer parsers" (freevar scan over a captured token run) ← **orphaned**
- 363-571 kind table (`mkkind`, `kinds`, arrow-function lookahead) ← **table orphaned, lookaheads live**
- 578-928 statement grammar
- 931-1070 expression grammar
- 1073-1152 literal / argument parsers
- 1158-1194 arrow-function parsing from token stream (live twin of 298-317)
- 1200-1242 expect helpers + public entry points

**Top-level declarations (67 functions, 8 globals).**

| name | kind | params | lines | body |
|---|---|---|---|---|
| peek | fn | state | 12-29 | 18 |
| assertparserstate | fn | value, production, hintindex | 31-47 | 17 |
| nextis | fn | state, kind, value | 53-56 | 4 |
| iteratestates | fn | start, done, step, label, hintindex | 62-68 | 7 |
| advance | fn | state | 74-78 | 5 |
| clonefreevars | fn | freevars | 80 | 1 |
| addfreevar | fn | state, id | 82-89 | 8 |
| pushscope | fn | state | 91-95 | 5 |
| popscope | fn | state | 97-102 | 6 |
| declare | fn | state, id | 104-116 | 13 |
| isdeclared | fn | scopes, id | 118-125 | 8 |
| withscope | fn | state, body | 131-133 | 3 |
| declareifidentifier | fn | state | 139-143 | 5 |
| pushcontext | fn | state, ctx | 149-153 | 5 |
| popcontext | fn | state | 155-159 | 5 |
| setexpectexpression | fn | state, value | 161-165 | 5 |
| opententative | fn | state, kindkey, startindex | 171-184 | 14 |
| toptentative | fn | state | 186-189 | 4 |
| appendtentative | fn | state, token | 191-201 | 11 |
| poptentative | fn | state | 203-208 | 6 |
| findkind | fn | kindkey | 214-221 | 8 |
| addfreevarsfromtokens | fn | state, tokens | 224-232 | 9 |
| addfreevarsfrombuffer | fn | state, tokens, from, to | 235-244 | 10 |
| bufferparser | fn (factory) | cfg | 250-262 | 13 |
| parseprimaryfrombuffer | var (closure) | state, tokens | 269 | 1 |
| parseconditionalfrombuffer | var (closure) | state, tokens | 270 | 1 |
| parsemapconstructfrombuffer | var (closure) | state, tokens | 271 | 1 |
| parseblockfrombuffer | var (closure) | state, tokens | 272 | 1 |
| parsearrayliteralfrombuffer | var (closure) | state, tokens | 273 | 1 |
| parsejsonfrombuffer | var (closure) | state, tokens | 274 | 1 |
| parseargumentsfrombuffer | var (closure) | state, tokens | 275 | 1 |
| parseobjectliteralfrombuffer | fn | state, tokens | 280-296 | 17 |
| parsearrowfunctionfrombuffer | fn | state, tokens | 298-317 | 20 |
| parseoptionalaccessfrombuffer | fn | state, tokens | 319-323 | 5 |
| parseforheaderfrombuffer | fn | state, tokens | 325-338 | 14 |
| parsetemplatefrombuffer | fn | state, tokens | 340-357 | 18 |
| tokenis | fn | token, kind, value | 363-365 | 3 |
| mkkind | fn (factory) | cfg | 367-397 | 31 |
| kinds | **var table** | 13 kind entries | 399-507 | 109 |
| isarrowfunctionstart | fn | state | 513-542 | 30 |
| isasyncarrowstart | fn | state | 544-571 | 28 |
| parseprogram | fn | state | 578-587 | 10 |
| parsestatement | fn | state | 590-642 | 53 |
| parseblock | fn | state | 645-655 | 11 |
| parsevariabledeclaration | fn | state | 658-686 | 29 |
| parsebindingpattern | fn | state | 689-706 | 18 |
| parsefunctiondeclaration | fn | state | 709-713 | 5 |
| parsefunctionbody | fn | state | 716-746 | 31 |
| parseifstatement | fn | state | 749-762 | 14 |
| parseforstatement | fn | state | 765-802 | 38 |
| parsewhilestatement | fn | state | 805-813 | 9 |
| parsedostatement | fn | state | 816-826 | 11 |
| parsetrystatement | fn | state | 829-852 | 24 |
| parseswitchstatement | fn | state | 855-881 | 27 |
| parseclassdeclaration | fn | state | 884-928 | 45 |
| parseexpression | fn | state, stoptokens | 931-935 | 5 |
| parseassignmentexpression | fn | state, stoptokens | 938-947 | 10 |
| parseconditionalexpression | fn | state, stoptokens | 950-961 | 12 |
| parsebinaryexpression | fn | state, stoptokens | 964-981 | 18 |
| parseunaryexpression | fn | state | 984-996 | 13 |
| parsepostfixexpression | fn | state | 999-1004 | 6 |
| parseprimaryandmemberandcall | fn | state | 1007-1070 | 64 |
| parsetemplatetoken | fn | state | 1073-1089 | 17 |
| parseobjectliteral | fn | state | 1092-1125 | 34 |
| parsearrayliteral | fn | state | 1128-1139 | 12 |
| parsearguments | fn | state | 1142-1152 | 11 |
| parsearrowfunctionfromtokens | fn | state | 1158-1194 | 37 |
| consumesemicolon | fn | state | 1200-1203 | 4 |
| expect | fn | state, kind, value | 1209-1215 | 7 |
| expectpunctuator | fn | state, value | 1217 | 1 |
| expectkeyword | fn | state, value | 1218 | 1 |
| detectfreeidentifiers | fn | source | 1224-1228 | 5 |
| parsesource | fn (public) | source | 1230-1242 | 13 |

**Duplicate candidates (inside file).**
1. `isarrowfunctionstart` 513-542 vs `isasyncarrowstart` 544-571 — the inner `scanparen(i, depth)`
   bodies are byte-for-byte identical (521-539 vs 553-569); only the entry point differs
   (`scanparen(idx, 0)` vs `scanparen(idx+1, 0)`). **Both reachable** (called 1011, 1014, 1031).
2. `parsetemplatefrombuffer` 340-357 vs `parsetemplatetoken` 1073-1089 — same
   "re-`tokenize(expr.raw)` each substitution, splice freevars back" loop; difference: the buffer form
   (`next = cloneobj(next); next.freevars = substate.freevars`) vs the live form
   (`var next = cloneobj(state); next.freevars = ...; state = next`). **Only 1073-1089 is reachable**
   (called from 1020); 340-357 is reachable only via `kinds[].commit`, which nothing invokes.
3. `parseobjectliteral` 1092-1125 / `parsearrayliteral` 1128-1139 / `parsearguments` 1142-1152 — the
   same `iteratestates(done, step)` + trailing `expectpunctuator` skeleton, differing only by stop token
   and element parser. All three reachable (1036, 1038, 1056/1067).
4. Stop-token array literal `[';', ',', ')', ']', '}']` repeated verbatim 3× (349, 1082, 1190).

**Comment inventory.** Zero `//` and zero `/* */` comments in the file. Instead, ≈45 blank runs of
2-5 lines mark where doc comments were stripped (e.g. 1-11, 48-52, 126-130, 166-170, 209-213, 263-268,
358-362, 508-512, 1153-1157, 1195-1199, 1204-1208, 1219-1223, 1243-1246). The 5-line slots are
consistent enough that the file was systematically de-commented. Line 1065 is a whitespace-only line
inside `step()` where a comment used to sit.
**Literal safety:** no `//` or `/*` occurs inside any string in this file. Slash literals present are
single-character: `'/'` at 402, 404 (regex-kind `start`/`decide`) and `'/='` at 942 (assignment
operator table). Nothing here can be mistaken for a comment by a naive scanner.

**Contract surface (callable from other files).** `parsesource` 1230, `detectfreeidentifiers` 1224
(manifest claims exactly these two, bootloader.js:12-14). Unclaimed but global and used by callers:
`kinds` 399 (mutable global table), `tokenis` 363, `mkkind` 367, `bufferparser` 250, the 7 buffer
parsers 269-275, `expect` 1209, `expectpunctuator` 1217, `expectkeyword` 1218, `iteratestates` 62,
`advance` 74, `peek` 12, `nextis` 53, `addfreevar` 82, `declare` 104, `pushscope` 91, `popscope` 97,
`isarrowfunctionstart` 513, `isasyncarrowstart` 544, and the whole `parse*` family 578-1194.
State contract (implicit, not asserted): `{tokens, index, scopes, freevars, contextstack,
expectexpression, tentativestack}` — constructed only by `createstate` in tokenscanner.js:390.

**Globals defined.** 8: the 7 buffer parsers (269-275) and `kinds` (399). No module object, no `var`
namespace; everything is a flat global.

**Anomalies.**
- **Orphaned layer, ~250 lines (171-208 + 224-232 + 250-357 + 363-507).** `mkkind`/`kinds`/`findkind`/
  `opententative`/`toptentative`/`appendtentative`/`poptentative`/`addfreevarsfromtokens` and every
  `*frombuffer` parser are reachable only through `kinds[].commit` or `findkind`, and **nothing in this
  file iterates `kinds` or calls `findkind`**. The live parser is the hand-written recursive descent
  (578-1194) which duplicates the same work. `state.tentativestack` is initialised (tokenscanner.js:398)
  and never consulted. If no out-of-group file references `kinds` (it is not in any manifest `provides`
  row), this whole layer is dead.
- `parsejsonfrombuffer` kind 434-443 overlaps `objectliteral` (415-421) and `arrayliteral` (428-433)
  start predicates; being last in the table it could never win even if the table were driven.
- `withscope` 131-133 is defined and never called.
- `parsebinaryexpression` 972 depends on token `kind` values (`binary`, `assignment`, `conditional`,
  `colon`, `binaryorprefix`) that only tokenscanner's punctuator table produces; `'>>>= '` in the
  assignment list at 942 can never be produced (see tokenscanner anomaly).
- `parsevariabledeclaration` 685 ends with `consumesemicolon`, which also consumes the `;` that
  `parseforstatement` expects at 795 — works only because the caller checks `nextis(';')` first
  (786/794); fragile coupling, not a bug today.
- `parseassignmentexpression` 939 and `parseconditionalexpression` 951 open with
  `assertparserstate(state, …, state.index)` — a no-op validation (state is always valid there).
- No function exceeds 80 lines (max: `parseprimaryandmemberandcall` 64, `parsestatement` 53).

---

# 2. tokenscanner.js — 404 lines

**Concern.** A dependency-free JS lexer (strings, templates with substitutions, regex-vs-division
disambiguation, comments, numbers, identifiers, punctuators) plus the small primitive library
(`trampoline`, `cloneobj`, `has`, `contains`) and the parser's initial state object.
SINGLE concern (lexing) with MULTI sub-layers.

**Sub-concerns.** 9-34 primitives; 40-58 character classes; 64-89 reserved/builtin word tables;
95-127 punctuator table + matcher; 133-150 comment skipping; 156-255 literal scanners;
261-266 token factory; 272-384 the main `tokenize` loop; 390-400 initial state.

**Top-level declarations (22 functions, 4 tables).**

| name | kind | params | lines | body |
|---|---|---|---|---|
| hasown | var | Object.prototype.hasOwnProperty | 9 | 1 |
| trampoline | fn | fn | 11-19 | 9 |
| cloneobj | fn | obj | 21-26 | 6 |
| has | fn | obj, key | 28-30 | 3 |
| contains | fn | arr, item | 32-34 | 3 |
| iswhitespace | fn | ch | 40-42 | 3 |
| islineterminator | fn | ch | 44-46 | 3 |
| isdigit | fn | ch | 48-50 | 3 |
| isidentifierstart | fn | ch | 52-54 | 3 |
| isidentifierpart | fn | ch | 56-58 | 3 |
| reserved | var (IIFE) | — | 64-74 | 11 (44 words) |
| builtins | var (IIFE) | — | 76-86 | 11 (34 words) |
| isreserved | fn | word | 88 | 1 |
| isbuiltin | fn | word | 89 | 1 |
| punctuators | **var table** | 56 entries | 95-111 | 17 |
| startswithat | fn | source, str, index | 113-115 | 3 |
| matchpunctuator | fn | source, i | 117-127 | 11 |
| skiplinecomment | fn | source, i | 133-141 | 9 |
| skipblockcomment | fn | source, i | 143-150 | 8 |
| scanregexp | fn | source, start | 156-188 | 33 |
| scanstring | fn | source, start, quote | 190-204 | 15 |
| scantemplate | fn | source, start | 206-241 | 36 |
| scannumber | fn | source, start | 243-255 | 13 |
| maketoken | fn | type, value, kind, extra | 261-266 | 6 |
| tokenize | fn (public) | source | 272-384 | **113** |
| createstate | fn (public) | tokens | 390-400 | 11 |

**Duplicates (inside file).** `skipblockcomment` 146 (`'*'` then `'/'`) and `scanregexp` 174
(`'/'` with `!inclass`) share the two-char lookahead idiom but diverge in intent; `startswithat` 113 is
a `slice`-equality helper duplicated in spirit by every `charAt` chain; `matchpunctuator` 117 and
`skipidentifier` 303 are both "consume while predicate" loops written differently (one `some`, one
recursion). None is a true copy; all reachable.

**Comment inventory.** Zero comments. Blank runs 1-8, 36-39, 60-63, 92-94, 129-132, 152-155, 257-260,
268-271, 386-389, 402-404 (= 10 stripped-comment slots).
**Literal safety (important, verified):** the lexer **never writes `'//'` or `'/*'` as a literal**.
Comment detection is done with two separate one-character comparisons — line 316
`ch === '/' && source.charAt(i + 1) === '/'`, line 319 `ch === '/' && source.charAt(i + 1) === '*'` —
and `skipblockcomment` closes with `'*'` (146) followed by `'/'` (146). `scanregexp` looks for `'/'`
(174) and `'['`/`']'`/`'\\'` as single chars (163-173). Consequently no string or regex literal in this
file can be mis-read as a comment by any scanner, including this file's own `tokenize`. The punctuator
table (95-111) contains `'/='` (100) and `['./…]`-style entries but no `'//'`; division is deliberately
absent from the table and handled at 323-331.

**Contract surface.** Manifest claims only `isidentifierstart`, `isidentifierpart` (bootloader.js:10),
but the file is the parser's whole runtime: `tokenize` 272, `createstate` 390, `trampoline` 11,
`cloneobj` 21, `has` 28, `contains` 32, `maketoken` 261, `iswhitespace` 40, `islineterminator` 44,
`isdigit` 48, `isreserved` 88, `isbuiltin` 89, `punctuators` 95, `matchpunctuator` 117, `reserved` 64,
`builtins` 76, `hasown` 9, and the six `scan*`/`skip*` routines 133-255.
The `provides` list is therefore a **massive under-declaration** of the real surface (see bootloader.js
283-285, which states `provides` is a one-directional post-load claim, not an export inventory).

**Globals defined.** 4: `hasown` 9, `reserved` 64, `builtins` 76, `punctuators` 95. All are mutable
plain objects/arrays except `hasown`.

**Anomalies.**
- `tokenize` 272-384 is **113 lines** with 3 nested closures (`pushtoken` 275-301, `skipidentifier`
  303-306, `loop` 308-378). Over the 80-line threshold.
- **Punctuator ordering defect:** `['>>>','binary']` sits at line 96, `['>>>=','assignment']` at line
  102. `matchpunctuator` returns the first table match (119-125), so `>>>=` always tokenizes as `>>>`
  + `=`. Every other multi-char operator is correctly longest-first (`**=` 96 before `**` 103,
  `<<=`/`>>=` 102 before `<<`/`>>` 103, `?.` 106 before `?` 107). This makes parser.js:942's `'>>>= '`
  entry unreachable.
- `scannumber` 243-255 accepts `_` and `.` anywhere (so `1.2.3`, `1__2`, `_1`'-ish runs pass) and has
  **no exponent, hex, binary, octal, or BigInt suffix** support: `0x1F` lexes as numeric `0` + identifier
  `x1F`; `1e3` lexes as `1` + identifier `e3`. Silent mis-analysis for any behaviour using those forms.
- `skipidentifier` 303-306 is plain recursion (not trampolined) — stack depth proportional to identifier
  length; every other loop in the file is trampolined.
- Unterminated string/template is signalled by `throw new Error('[freevarparser] …')` at 339 / 348 from
  inside the tokenizer loop, so a single bad literal aborts the whole scan (caught by `parsesource`).
- `tokens.push(maketoken('eof', null))` 382 means `eof` carries no `kind`, which parser.js:972 depends
  on (`t.kind !== …` guards run before `eof` is special-cased at 969 — order saves it).

---

# 3. pipelinecompiler.js — 416 lines  ⚠ ORPHAN (not in manifest)

**Concern.** Value constructors and immutable-appender combinators for the pipeline/stage/block data
model (`element: 'STAGE' | 'BLOCK' | 'PIPELINE'`), plus the per-element actor wrapper that actually
submits work to EXECUTIONACTOR. MULTI (constructors / appenders / path helpers / execution wrapper).

**Verdict: this is the *older* copy of `pipelinecompilers.js` and is dead.** It is absent from
`pipelinesmanifest` (bootloader.js:1-276 — no row with `src: 'factory/pipelinecompiler.js'`), so it is
never `<script>`-loaded. It also calls `MESSAGETYPES.EXECUTEELEMENT` / `MESSAGETYPES.TASKRESULT` (352),
an API no manifest row provides (the live executionactor row provides
`EXECUTIONACTORSUBMISSIONTYPES`, bootloader.js:138), while the plural file calls
`EXECUTIONACTORSUBMISSIONTYPES()` (366-367). Loading it would throw on first element execution.

**Sub-concerns.** 21-71 value constructors; 78-102 pipeline root; 104-127 path navigation;
129-196 stage append/token insert; 199-244 block/lib/program appenders; 250-305 clone/path-string
utilities; 302-305 tool injection; 322-415 execution wrapper.

**Top-level declarations (27 functions).** All 27 names are also declared in `pipelinecompilers.js`;
line numbers below are this file's.

| name | kind | params | lines | body |
|---|---|---|---|---|
| makelib | fn | src, provides | 21-23 | 3 |
| makeprogram | fn | src, provides | 25-27 | 3 |
| makestage | fn | id, control | 29-31 | 3 |
| makeblock | fn | id, type, behaviour, attrs | 34-44 | 11 |
| makegenerator | fn | type, wrapped, behaviour, attrs | 47-64 | 18 |
| makepipelineelement | fn | id, childstate, attrs | 66-71 | 6 |
| pipeline | fn | type, name, options | 78-95 | 18 |
| pipelinewith | fn | p, elements | 97-102 | 6 |
| appendat | fn | elements, level, i, child | 104-118 | 15 |
| nodeat | fn | p, path | 120-122 | 3 |
| nodeatat | fn | node, path, index | 124-127 | 4 |
| appendstage | fn | arguments (2 or 3) | 129-148 | 20 |
| execappend | fn | p, parentref, stage | 150-177 | 28 |
| insertchildbytoken | fn | node, parenttoken, child | 179-196 | 18 |
| scheduleexecution | fn (no-op) | p, stage | 199-201 | 3 |
| appendblock | fn | stage, block | 203-214 | 12 |
| appendpipelineelement | fn | p, level, child | 216-224 | 9 |
| appendlib | fn | p, parent, child | 226-234 | 9 |
| appendprogram | fn | p, parent, child | 236-244 | 9 |
| walkentries | fn | source, acc, step | 250-256 | 7 |
| cloneobject | fn | obj | 258-260 | 3 |
| stripquotes | fn | str | 262-266 | 5 |
| splitpathsegments | fn | pathstr | 268-282 | 15 |
| containspathaccessorchars | fn | str | 284-288 | 5 |
| compilepathaccessor | fn | pathstr | 290-300 | 11 |
| setblockcompilertools | fn | tools | 302-305 | 4 |
| createpersistentelementwrapper | fn | compiledelement, elementdef, stagepath, pipelinename, options | 322-415 | **94** |

**Duplicates.** Nothing duplicated *inside* the file. Entirely duplicated *by* `pipelinecompilers.js`
(section 4) — 27/27 top-level names collide, functions are byte-identical except five regions.

**Comment inventory.** Zero comments; blank runs 1-20 (20-line stripped header/doc block), 33, 46,
73-77, 198, 246-249, 307-321 (15 lines ← where the plural file has `MATCHESTYPES` +
`DESCRIBEOBSERVED`), 354-358 (5 lines inside the `.then` body), 411-417.
**Literal safety:** `stripquotes` 264 compares `'\"'` and `\"'\"` as one-char literals; `splitpathsegments`
275 compares `'['`, `']'`, `'.'`; `containspathaccessorchars` 286 the same. No `//`, `/*`, or `*/` occurs
inside any literal. `compilepathaccessor` 298 indexes with bracket notation, not string coercion.

**Contract surface.** Manifest claims (for the plural) only: `pipeline`, `makelib`, `makeprogram`,
`makestage`, `makeblock`, `makepipelineelement`, `appendlib`, `appendprogram`, `appendstage`,
`appendblock`, `appendpipelineelement`, `nodeat`, `createpersistentelementwrapper`. This file also
exposes `makegenerator`, `pipelinewith`, `appendat`, `nodeatat`, `execappend`, `insertchildbytoken`,
`scheduleexecution`, `walkentries`, `cloneobject`, `stripquotes`, `splitpathsegments`,
`containspathaccessorchars`, `compilepathaccessor`, `setblockcompilertools`. Depends on globals
`GENERATETAG` (30, 41, 60, 334), `creatednaserializerconstants` (80), `makecompilerconstants` (81),
`blockcompilertools` (304), `blockcompilerstate` (333, 387, 408), `logdebug`/`logwarn`, `mailboxresolve`
(349), `exchange` (352), `mapoutputs` (385), `MESSAGETYPES` (352) **← unavailable**.

**Globals defined.** None (pure function bag).

**Anomalies.**
- `createpersistentelementwrapper` 322-415 = **94 lines**: nested `wrapper` → `executor` → `.then` →
  `.catch`, 5-branch result-envelope unwrapping (359-362), 12 hand-copied diagnostic fields (379-381).
- `scheduleexecution` 199-201 is a pure no-op (`return p`) that the writer thought would schedule
  something; call site 176 depends on it.
- `insertchildbytoken` 179-196 rebuilds the entire tree on every insert and detects "not found" by
  reference equality (`rebuilt === p`, 170) — correct only because it preserves untouched subtrees.
- Everything here is dead in production (see verdict).

---

# 4. pipelinecompilers.js — 439 lines  ✅ LIVE

**Concern.** Same as #3 but the revision the runtime actually loads (bootloader.js:219-227, declared as
logical slice `source: 'factory/blockcompiler.js'`). MULTI, same layering.

**Top-level declarations (29 functions).** 27 identical names to #3 plus two extra:
`MATCHESTYPES(VALUE, SPEC)` 299-308 (10 lines) and `DESCRIBEOBSERVED(VALUE)` 310-315 (6 lines).
Spans: makelib 1-3, makeprogram 5-7, makestage 9-11, makeblock 14-24, makegenerator 27-51,
makepipelineelement 53-58, pipeline 65-82, pipelinewith 84-89, appendat 91-105, nodeat 107-109,
nodeatat 111-114, appendstage 116-135, execappend 137-164, insertchildbytoken 166-183,
scheduleexecution 186-188, appendblock 190-201, appendpipelineelement 203-211, appendlib 213-221,
appendprogram 223-231, walkentries 237-243, cloneobject 245-247, stripquotes 249-253,
splitpathsegments 255-269, containspathaccessorchars 271-275, compilepathaccessor 277-287,
setblockcompilertools 289-292, MATCHESTYPES 299-308, DESCRIBEOBSERVED 310-315,
createpersistentelementwrapper 332-438 (**107 lines**).

**Duplicate candidates — exact diff vs pipelinecompiler.js (the headline finding).**

| region | pipelinecompilers.js (live) | pipelinecompiler.js (orphan) | difference |
|---|---|---|---|
| header | starts line 1 | starts line 21 (20 blank lines) | orphan has a stripped 20-line header block |
| `makegenerator` | 27-51, ends `b.outputs = wrapped.outputs;` (49) | 47-64, ends `b.wrapped = wrapped;` (62) | live propagates `outputs` from the wrapped block; orphan does not |
| `makepipelineelement` onward | offset +13 vs orphan | offset −13 vs live | offsets drift after the `makegenerator` edit; prefix 1-42 (live) ≡ 21-62 (orphan) |
| `MATCHESTYPES`/`DESCRIBEOBSERVED` | 299-315 present | gap 307-321 is blank | two helpers exist only in the live copy |
| exchange call | 366-367 `SUBMISSIONTYPES = EXECUTIONACTORSUBMISSIONTYPES(); … SUBMISSIONTYPES.ELEMENT / .RESPONSE` | 352-353 `MESSAGETYPES.EXECUTEELEMENT` / `MESSAGETYPES.TASKRESULT` | different message API generation |
| diagnostics copy | 397-404 also copies `PHASE`, `STATUS`, `CODE`, `MESSAGE`, `CONTEXT`, `CONTRACT_FAIL`, `values`, `table` | 379-381 stops at `RETRYTOKEN`/`CONTINUATION`/`KIND` | live forwards 8 more diagnostic fields |
| `createpersistentelementwrapper` | 332-438 (107 lines) | 322-415 (94 lines) | same body shape, live longer by the extra fields |

Reachability: **only this file is loaded.** The singular `pipelinecompiler.js` is an unreachable older
revision. If both were ever loaded, the last one wins on all 27 names and every consumer would silently
get one arbitrary generation — a live hazard if anyone re-adds the orphan to the manifest.

**Comment inventory.** Zero comments. Blank runs 12-13, 25-26, 43-48 (6 lines ← where `b.outputs` was
inserted into a doc block), 59-64, 184-185, 232-236, 293-298 (6 lines), 316-331 (16 lines), 362-365
(4 lines inside the promise body), 433-439.
**Literal safety:** same one-char comparisons as #3; `stripquotes` 250-252 uses `'\"'` and `\"'\""`.
No `//` or `/*` inside any literal.

**Contract surface.** Manifest claims (219-227): `pipeline`, `makelib`, `makeprogram`, `makestage`,
`makeblock`, `makepipelineelement`, `appendlib`, `appendprogram`, `appendstage`, `appendblock`,
`appendpipelineelement`, `nodeat`, `createpersistentelementwrapper`. Unclaimed extras: all of #3's list
plus `MATCHESTYPES` 299 and `DESCRIBEOBSERVED` 310. Consumers in this group: `createpersistentelementwrapper`
called from pipelineorchestration.js:124; `setblockcompilertools` called from blockcompiler.js:123.

**Globals defined.** None.

**Anomalies.**
- `createpersistentelementwrapper` 332-438 = **107 lines**, the largest function in the group.
- `MATCHESTYPES` 299-308 and `DESCRIBEOBSERVED` 310-315 are **not called anywhere in the file** and are
  not in the manifest `provides` list → almost certainly dead helpers (they look like type-system
  validation that belongs in `typesystem.js`).
- `scheduleexecution` 186-188 no-op, same as orphan.
- `execappend` 137-164 → `insertchildbytoken` 166-183 → `scheduleexecution` 186: three hops to do
  "append child to the stage carrying this token", with a by-reference not-found sentinel (157-159).
- `walkentries` 237-243 / `cloneobject` 245-247 duplicate tokenscanner's `cloneobj` 21-26 without its
  `hasOwnProperty` guard (see cross-group D8).

---

# 5. pipelineorchestration.js — 561 lines

**Concern.** The pipeline execution engine: mailbox request/response transport, script/lib loading with
witness polling, per-element compilation and wrapping, stage dispatch (EVENT / LOOP / RECOVERY verbs),
sequential element orchestration, and the public `run` / `compile` entry points. MULTI.

**Sub-concerns.** 1-54 transport (`exchange`, `sendandawait`); 60-83 script loading;
86-125 fn decoration + element resolution; 127-190 dependency load + PIPELINE-element thunk;
192-231 EVENT stage + nested stage; 233-358 recovery / CCC dispatch; 360-409 stage verb dispatch;
418-465 element sequencing; 471-516 witness + sequential loader; 522-561 public entry points.

**Top-level declarations (27 functions).**

| name | kind | params | lines | body |
|---|---|---|---|---|
| exchange | fn | recipient, type, payload, timeout, responsetype, tag | 1-22 | 22 |
| sendandawait | fn | recipient, type, payload, timeout, responsetype | 24-54 | 31 |
| loadscriptwithwitness | fn | entry, basepath, timeout | 60-76 | 17 |
| loadscripts | fn | entries, basepath, timeout, label | 78-83 | 6 |
| wrapcompiledfn | fn | innerfn, kind, id, blockkind | 86-99 | 14 |
| tagfn | fn | fn, meta | 105-110 | 6 |
| resolvenextelement | fn | stage, index | 112-115 | 4 |
| processelement | fn | el, pipelinename, stagepath, inherited, constants, dnaconstants, options | 117-125 | 9 |
| loadpipelinedependencies | fn | pipelineslice, options | 127-138 | 12 |
| processpipelineelement | fn | el, pipelinename, stagepath, inherited, options | 140-190 | **51** |
| registereventstage | fn | stage, pipelinename, stagepath, env, options | 192-225 | 34 |
| processnestedstage | fn | childstage, pipelinename, stagepath, constants, dnaconstants, options, runblocks | 227-231 | 5 |
| buildrecoveryerrorstate | fn | err, elementid, pipelinename, stagepath | 233-243 | 11 |
| dispatchcccrecovery | fn | type, pipelinename, stagepath, elementid, continuation | 245-257 | 13 |
| runrecovery | fn | stage, pipelinename, stagepath, env, options, runblocks | 259-358 | **100** |
| runstage | fn | stage, pipelinename, stagepath, env, options, runblocks | 360-395 | 36 |
| runloop | fn | stage, pipelinename, stagepath, env, options, loopcount, runblocks | 397-409 | 13 |
| orchestratestage | fn | stage, pipelinename, env, stagepath, options, runblocks | 418-465 | 48 |
| waitforwitness | fn | entry, timeout | 471-485 | 15 |
| loadscriptssequentially | fn | entries, basepath, timeout | 487-501 | 15 |
| normalizeentries | fn | entries | 503-508 | 6 |
| loadframeworklibs | fn | libs, basepath, timeout | 510-512 | 3 |
| loadfrontendprograms | fn | programs, basepath, timeout | 514-516 | 3 |
| orchestratepipeline | fn | p, stageindex, env, options, runblocks | 522-533 | 12 |
| loadpipelineresources | fn | p, options | 535-537 | 3 |
| run | fn (public) | p, options | 539-552 | 14 |
| compile | fn (public) | p, options | 554-561 | 8 |

**Duplicates (inside file).** Three hand-rolled sequential-async loops with the same shape (index
closure + recursive `.then`): `runchilddef` 281-316, `orchestratestage`'s `runnext` 425-462,
`loadscriptssequentially`'s `loadnext` 490-499. `run` 539-552 vs `compile` 554-561 differ only by the
`orchestratepipeline` call — near-copy prologue. `processelement` 117-125 / `processpipelineelement`
140-190 / `processnestedstage` 227-231 are three branches of one dispatch repeated as top-level
functions.

**Comment inventory.** Zero comments. Blank runs 56-59, 62-64 (inside `loadscriptwithwitness`), 101-104,
211-214 (inside `registereventstage`), 246-249 (inside `dispatchcccrecovery`), 411-417 (7 lines),
467-470, 518-521.
**Literal safety:** no `//` or `/*` inside any literal. Strings containing slashes are only
`'nested-stage:'` 380, `'async-await'` 88/381 and error prefixes. `SQL`-like or path literals absent.

**Contract surface.** Manifest claims (233-241): `run`, `compile`, `orchestratepipeline`,
`loadpipelineresources`, `resolvenextelement`, `orchestratestage`, `processelement`,
`processpipelineelement`, `registereventstage`, `processnestedstage`. Unclaimed but global:
`exchange` 1 (the transport used by pipelinecompilers.js:352/367), `sendandawait` 24, `runstage` 360
(the real stage dispatcher), `runloop` 397, `runrecovery` 259, `wrapcompiledfn` 86, `tagfn` 105,
`loadpipelinedependencies` 127, `loadscripts` 78, `loadscriptwithwitness` 60,
`loadscriptssequentially` 487, `loadframeworklibs` 510, `loadfrontendprograms` 514,
`normalizeentries` 503, `waitforwitness` 471, `buildrecoveryerrorstate` 233, `dispatchcccrecovery` 245.
**Verb tables (inline switch, not data).** `runstage` 362-375: `stage.control.command` ∈ {`EVENT`,
`LOOP`, `RECOVERY`}, anything else falls through to `orchestratestage` 394. Recovery outcomes 326-344:
`'retry'` / `'continue'` / (default) `'abort'`, mapped to CCC verbs `CCCRETRY` 328, `CCCCONTINUE` 336,
`CCCABORT` 341.
**External globals required:** `GENERATETAG` 2, `GETRESPONSETYPES` 4, `SENDINSTRUCTION` 6/17/251,
`WAITFORMAILBOX` 21, `unwrap` 52, `RENDERACTORNAMES` 65/215, `mailboxresolve` 68/79/132/216,
`normalizeentries`, `loginfo`/`logdebug`/`logwarn`/`logerror`, `callwithstack` 88/378, `createerrorcontext`
92, `compileblock` 118, `createpersistentelementwrapper` 124 (from pipelinecompilers.js),
`makecompilerconstants` 264/419, `wrapblockresult` 181, `mapoutputs` 182, `emitinitializationroster` 544
(from pipelinediagnostics.js), `pipelinesbase` 130, `frontendbase` 131, `DEBUGACTORNAMES` (not used here),
`blockcompilerstate`.

**Globals defined.** None.

**Anomalies.**
- `runrecovery` 259-358 = **100 lines**, 3 nested closures, retry re-entry recurses through
  `runrecovery` (330-332) with **no attempt counter** — a predicate that always returns `'retry'`
  recurses until stack/Promise exhaustion. `env[failingid + 'retrycount']` (352) is written but never read.
- `runloop` 397-409 recurses once per iteration (`runloop(…, loopcount + 1, …)`) — `loopcount` is
  incremented and never used; an infinite `while` predicate builds an unbounded promise chain.
- `orchestratestage` 423 allocates `stagetoken = { CANCELLED: false }`, sets it at 458, and **never reads
  it** — dead cancellation flag.
- `runstage` 377-392 async branch swallows errors with `logwarn` only (385): a failing async nested
  stage is invisible to the caller.
- `processelement` 117 accepts `dnaconstants` and ignores it; every call site passes `{}` (296, 443).
- `run` 546 mutates its input (`p.env = finalenv`, 547) — `run` is not referentially transparent despite
  the otherwise immutable builder style in pipelinecompilers.js.
- `loadscriptwithwitness` 72-74 returns `undefined` when `provides` is empty, i.e. the witness path is
  skipped silently; `waitforwitness` 480 rejects with a message but no diagnostic object.
- `evaluate` 321-325 converts any predicate throw into `'abort'` — a broken recovery predicate reads as
  a deliberate abort.

---

# 6. pipelinediagnostics.js — 168 lines

**Concern.** Three unrelated jobs in one "diagnostics" file: an accent/colour verb dispatched to
RENDERACTOR (`setaccent`), the boot overlay show/hide, and the initialisation roster emitted to
DEBUGACTOR. MULTI — and the file name only describes 2 of the 3.

**Sub-concerns.** 1-69 accent resolution + dispatch (rendering, not diagnostics); 98-128 boot overlay;
132-168 init roster.

**Top-level declarations (4 functions).**

| name | kind | params | lines | body |
|---|---|---|---|---|
| setaccent | fn | selector, accentref, palette, prop | 1-69 | **69** |
| showbootloader | fn | — | 98-120 | 23 |
| hidebootloader | fn | — | 122-128 | 7 |
| emitinitializationroster | fn | p | 132-168 | 37 (nested `emitline` 142-150, `walk` 152-165) |

**Duplicates (inside file).** `setaccent` contains two structurally identical lookup ladders — numeric
path 14-19 and the `palette.warm[i].name` scan 35-42 vs `palette.accents[i].name` scan 22-27 (same
`for` + `.name === accentref` + `break`). Not refactored. `emitinitializationroster`'s `walk` 152-165
duplicates the element-kind switch that exists in pipelineorchestration.js:442-450 and
parser.js:593-637.

**Comment inventory.** Zero comments. Blank runs 58-60 (inside `setaccent`, before `RNAMES`), **70-97
(28 lines — a large stripped doc block between `setaccent` and `showbootloader`)**, 130-131, 136-139.
**Literal safety (worth flagging):** `showbootloader` 100-114 builds a 14-fragment string containing
CSS (`@keyframes bootloaderpulse{0%,100%{…}}`, `rgba(0,0,0,0.85)`, `z-index:9999`) — braces, colons and
semicolons live **inside** string literals, so if this file is ever fed to `parsesource` the tokenizer
skips them as `stringliteral` (verified: tokenscanner.js:333-340 consumes to the closing quote). No `//`
or `/*` appears inside any of those fragments, so there is no comment/literal ambiguity.

**Contract surface.** Manifest claims (245-247): `setaccent`, `showbootloader`, `hidebootloader`.
`emitinitializationroster` 132 is **unclaimed yet consumed** by pipelineorchestration.js:544.
Message names used: `RNAMES.SETACCENT` 63, `'LOADINGINDICATOR'` 115/124, `DNAMES.LOGLINE` 143 —
plus `RENDERACTORNAMES` 61, `DEBUGACTORNAMES` 140, `GENERATETAG` 68, `SENDINSTRUCTION` 63/99/115/124/143.

**Globals defined.** None.

**Anomalies.**
- File-name/behaviour mismatch: `setaccent` 1-69 is a rendering verb (largest function in the file, 69
  lines) living in a "diagnostics" slice; its 26-line resolution ladder (12-49) plus a 4-way fallback
  chain is the most fragile code here.
- `showbootloader` 98-120 hard-codes palette hex `#f59e0b` three times (109, 111, 113) instead of going
  through the accent machinery defined 100 lines above.
- `emitinitializationroster` walks BLOCK/STAGE/PIPELINE but stops at PIPELINE (161-163) — a nested
  pipeline's elements are never enumerated, so the "roster" is incomplete for composed pipelines.
- `setaccent` never awaits its SENDINSTRUCTION (fire-and-forget, 63-68) and returns nothing; a failed
  accent application is silent.

---

# 7. stylizerutilities.js — 210 lines

**Concern.** Pure CSS/Style math: length parsing (`px`/`em`/`rem`/`pt`/`pc`/`in`/`cm`/`mm`/`q`/`%`),
shorthand 4-side expansion, responsive spacing scale, reading-column width, kebab↔camel. SINGLE
(units/spacing), MULTI sub-layers.

**Sub-concerns.** 25-30 number-end scanner; 32-48 frozen constants; 50-74 case conversion;
76-98 whitespace tokenizer; 100-143 length parser; 145-162 spacing scale; 171-189 pane width;
191-202 shorthand; 206-210 colour namespace attachment.

**Top-level declarations (1 function + 8 methods + 1 assignment).**

| name | kind | params | lines | body |
|---|---|---|---|---|
| scannumberend | fn | str, i | 25-30 | 6 |
| stylizercore | **var object** | — | 32-203 | 172 |
| — createstylizerconstants | method | — | 33-48 | 16 |
| — cameltokebab | method | str | 50-58 | 9 |
| — kebabcamel | method | str | 60-74 | 15 |
| — tokenizewhitespace | method | str | 76-98 | 23 |
| — parselength | method | value, referencepx | 100-143 | 44 |
| — computebasespacing | method | viewportwidth, basefontsize | 145-162 | 18 |
| — computepanemaxwidth | method | viewportwidth, panerole | 171-189 | 19 |
| — parseshorthandlengths | method | value, referencepx, stylizercore | 191-202 | 12 |
| stylizercore.color | assignment | — | 206-210 | 5 |

**Duplicates.** `scannumberend` 25-30 vs tokenscanner `scannumber` 243-255 (see cross-group D5);
`tokenizewhitespace`'s inline whitespace test 86-87 duplicates `iswhitespace` (tokenscanner 40-42) but
adds `\ufeff`; `createstylizerconstants` 33-48 freezes `safeprops`/`blockdisplayvalues`/`blocktags`
that **no other method in the file consumes** (`parselength` builds its own `keywordlengths` 103-105 and
`lengthfactors` 107-118).

**Comment inventory.** Zero comments. Blank runs 1-24 (24-line stripped header), 164-170 (7 lines before
`computepanemaxwidth`), 204-205.
**Literal safety:** no `//` or `/*` in any literal. Units are string keys (`'px'` 108, `'%'` 109,
`'em'` 110, `'rem'` 111, `'pt'` 112, `'pc'` 113, `'in'` 114, `'cm'` 115, `'mm'` 116, `'q'` 117, `''` 108).
Division expressions `(96 / 72)` 112, `(96 / 2.54)` 115, `(96 / 25.4)` 116, `(96 / 101.6)` 117 are
arithmetic, not regex — safe in the group's tokenizer because a `/` after a `numericliteral` sets
`exprallowed=false` (tokenscanner.js:351-356, 275-301).

**Contract surface.** Manifest claims `stylizercore` only (bootloader.js:88). Real surface:
`stylizercore.createstylizerconstants` 33, `.cameltokebab` 50, `.kebabcamel` 60, `.tokenizewhitespace` 76,
`.parselength` 100, `.computebasespacing` 145, `.computepanemaxwidth` 171, `.parseshorthandlengths` 191,
`.color` 206 (an aggregate of `colorcore`, `colorharmony`, `colorcontrast` from colorutils.js,
bootloader.js:44 — so this file **mutates** an object created here with values created elsewhere, and
must load after colorutils.js, which the manifest ordering satisfies: 44 < 88).
Plus `scannumberend` 25 as a bare global.

**Globals defined.** 1 + 1 mutation: `stylizercore` 32, then `stylizercore.color` assigned 206.

**Anomalies.**
- **Parameter shadows the global:** `parseshorthandlengths(value, referencepx, stylizercore)` 191 takes a
  third parameter named `stylizercore` and then calls `stylizercore.tokenizewhitespace` 193 /
  `stylizercore.parselength` 196-199. Called as a plain method (`stylizercore.parseshorthandlengths(v,16)`)
  it throws; it works only if the caller passes the object explicitly. Latent bug / deliberate DI, undocumented.
- `scannumberend` 25-30 is plain recursion, un-trampolined.
- `stylizercore` is mutated after creation (`color` 206) despite the file's freeze-everything style.
- `parselength` 120-141: a bare `"10"` yields unit `''` → factor `1` (108); an unknown unit throws 139;
  a `number` input returns unchanged 120 (so `%` semantics silently differ by call site).
- `computepanemaxwidth` 175 hard-codes `tablet = 960` and 172 defaults a non-positive viewport to 1024 —
  magic numbers, duplicated in `computebasespacing` 147 (`/ 960`).

---

# 8. theory.js — 197 lines

**Concern.** Value constructors + validators for a "theory block": named theory functions, weighted
witnesses, extractors, and a scoring run that picks the highest-weight theory for a leaf AST. SINGLE.

**Sub-concerns.** 33-68 validators; 70-74 error helper; 76-130 constructors; 132-160 immutable
adders; 162-197 scoring run.

**Top-level declarations (12 functions).**

| name | kind | params | lines | body |
|---|---|---|---|---|
| isvalidtheoryfunction | fn | value | 33-39 | 7 |
| isvalidwitness | fn | value | 41-50 | 10 |
| isvalidtheory | fn | value | 52-61 | 10 |
| isvalidtheoryblock | fn | value | 63-68 | 6 |
| failtheorycontract | fn | kind, details | 70-74 | 5 |
| maketheoryfunction | fn | name, fn | 76-86 | 11 |
| makewitness | fn | name, weight, theoryfunction | 88-102 | 15 |
| maketheory | fn | theoryid, witnesses, extractor | 104-126 | 23 |
| maketheoryblock | fn | — | 128-130 | 3 |
| addtheoryfunction | fn | block, theoryfunction | 132-145 | 14 |
| addtheory | fn | block, theory | 147-160 | 14 |
| runtheories | fn | block, leafast, deps | 162-197 | 36 (nested `scoretheory` 171-179, `pickbetter` 181-185) |

**Duplicates.** Two parallel validation paths for the same shapes: `maketheory` 104-126 re-implements
the checks of `isvalidtheory` 52-61 inline (field-by-field, with better messages) instead of calling it;
`makewitness` 88-102 vs `isvalidwitness` 41-50 likewise; `maketheoryfunction` 76-86 vs
`isvalidtheoryfunction` 33-39. `addtheoryfunction` 132-145 and `addtheory` 147-160 are the same
check-then-spread shape differing only in which array is concatenated, and both rebuild the block
**literally** (`{functions: …, theories: …}`, 141-144 / 156-159) rather than spreading `block`, so any
future block field is dropped.

**Comment inventory.** Zero comments. Blank runs 1-32 (32-line stripped header — the longest in the
group), 75, 87, 103, 127, 131, 146, 161.
**Literal safety:** no `//` or `/*` inside any literal; error codes are strings
(`'invalid-theory-function'` 78, `'invalid-witness'` 90, `'invalid-theory'` 106, `'invalid-block'` 134,
`'no-theories'` 168).

**Contract surface.** Manifest claims (24-27): `maketheoryfunction`, `makewitness`, `maketheory`,
`maketheoryblock`, `addtheoryfunction`, `addtheory`, `runtheories`. Unclaimed globals:
`isvalidtheoryfunction` 33, `isvalidwitness` 41, `isvalidtheory` 52, `isvalidtheoryblock` 63,
`failtheorycontract` 70.

**Globals defined.** None.

**Anomalies.**
- **4-space indentation throughout** — the only file in the group (and, judging by bootloader.js, the
  repo) using 4 spaces; everything else is 2-space. Style outlier that will fight any formatter pass.
- `runtheories` 190-191: `scored.reduce(pickbetter, null)` then `winner.theory.extractor…` — safe only
  because 167-169 throws on an empty theory list; there is no guard for `scored` being empty by any other
  route (e.g. a future filter). `pickbetter` 181-185 breaks ties by first-seen, which is order-dependent
  and undocumented.
- `runtheories` score 162-179 calls every witness function unconditionally across every theory
  (O(theories × witnesses) leaf evaluations) with no memoisation.
- Witness weights are validated `> 0` and finite (93) but there is no upper bound or normalisation, so a
  single witness can dominate arbitrarily.

---

# 9. writertransformers.js — 848 lines

**Concern.** A self-contained HTML string → node tree → rule-set transform pipeline → HTML string
serializer, plus an immutable rule-set algebra (add/replace/wrap/remove/merge) and a module-level
current-set ref. MULTI: parser / serializer / rule algebra / DOM predicates / three built-in rules /
executor.

**Sub-concerns.** 16-67 trampoline + node/attr helpers; 73-94 tag tables; 96-220 char-level scanners
(trim, tag-end, attr key/value); 222-333 tag & document parsing; 335-367 serialization; 373-434 rule
validation + set construction; 436-555 rule algebra (replace/wrap/add/remove/merge); 561-603 list/div
DOM predicates; 607-695 the three built-in rules + default set; 701-731 mutable current-set ref;
737-791 rule executor; 795-817 path/step selector; 819-848 public entry point.

**Top-level declarations (44 functions, 8 globals).**

| name | kind | params | lines | body |
|---|---|---|---|---|
| wttrampoline | fn | fn | 16-22 | 7 |
| wttrampolinestep | fn | step | 24-27 | 4 |
| wtisarray | fn | v | 29-31 | 3 |
| wthasown | fn | obj, key | 33-35 | 3 |
| wtcloneattrs | fn | attrs | 37-42 | 6 |
| wtsplitclasses | fn | str | 44-47 | 4 |
| wtaddclasstoken | fn | attrs, token | 49-56 | 8 |
| wtmakenode | fn | tag, rawtag, attrs, children, selfclose | 58-67 | 10 |
| WTVOIDTAGS | **var (frozen)** | 15 tags | 73-77 | 5 |
| WTRAWTEXTTAGS | var (frozen) | style, script | 79-82 | 4 |
| WTNONVISUALTAGS | var (frozen) | style, script, link, meta | 84-89 | 6 |
| wtisws | fn | ch | 91-94 | 4 |
| wttrim | fn | s | 96-113 | 18 |
| wtfindtagend | fn | s, i | 115-128 | 14 |
| wtfindspace | fn | body, i | 130-137 | 8 |
| wtskipws | fn | s, i | 139-146 | 8 |
| wtreadattrkey | fn | s, i | 148-156 | 9 |
| wtreadunquotedval | fn | s, i | 158-165 | 8 |
| wtparseattrs | fn | str | 167-201 | 35 |
| wtfindrawtextclose | fn | lowerhtml, tagname, from | 203-220 | 18 |
| wtparsetag | fn | html, i | 222-261 | 40 |
| wtparsehtml | fn | html | 263-333 | **71** |
| wtserializeattr | fn | k, v | 335-342 | 8 |
| wtserializesingle | fn | node | 344-360 | 17 |
| wtserializenode | fn | nodeOrNodes | 362-367 | 6 |
| wtvalidaterule | fn | entry | 373-397 | 25 |
| wtbuildset | fn | order, rulesMap | 399-410 | 12 |
| iswritertransformerset | fn | val | 412-417 | 6 |
| makewritertransformerset | fn | ruleEntries | 419-434 | 16 |
| replacewritertransformer | fn | set, name, patch | 436-461 | 26 |
| wrapwritertransformer | fn | set, name, wrapperFn | 465-481 | 17 |
| addwritertransformer | fn | set, ruleEntry, position | 483-511 | 29 |
| removewritertransformer | fn | set, name | 513-522 | 10 |
| mergewritertransformers | fn | baseSet, overrideArg | 524-555 | 32 |
| wtcomputechildstats | fn | node | 561-573 | 13 |
| wtcountlisttags | fn | list | 575-580 | 6 |
| wtdomlistancestors | fn | ctx | 582-587 | 6 |
| wthasdirectchildlist | fn | node | 589-594 | 6 |
| wtislistcontext | fn | ctx | 596-603 | 8 |
| WTRULE_ENCLOSINGDIV | **var (rule)** | match/transform | 607-625 | 19 |
| WTRULE_NESTEDLIST | var (rule) | match/transform | 628-656 | 29 |
| WTRULE_INNERDIVS | var (rule) | match/transform | 659-689 | 31 |
| WT_DEFAULT_TRANSFORMER_SET | var (built) | — | 691-695 | 5 |
| WRITERTRANSFORMERSETREF | **var (mutable ref)** | {current} | 701 | 1 |
| getwritertransformerset | fn | — | 703-705 | 3 |
| setwritertransformerset | fn | setOrFn | 707-719 | 13 |
| updatewritertransformerset | fn | updaterFn | 721-726 | 6 |
| resetwritertransformerset | fn | — | 728-731 | 4 |
| wtflattenresults | fn | arr | 737-743 | 7 |
| wtrunruleonnodes | fn | nodes, rule, domCtx | 745-791 | 47 (nested `applynode` 748-786) |
| wtstepnodes | fn | list, step | 795-817 | 23 |
| applywritertransformers | fn (public) | html, domContext, transformerSet | 819-848 | 30 |

**Duplicates (inside file).** (a) All 8 char scanners 96-165 are the same
`function step(pos){ if (bound) return x; if (pred) return pos; return () => step(pos+1) }` +
`wttrampoline(step)(i)` template — 8 near-copies differing only in the stop predicate. (b)
`wttrampoline` 16-22 / `wttrampolinestep` 24-27 wrap the global `trampoline` (tokenscanner.js:11) with a
fallback; the fallback is a non-trampolined recursion (26), so it is *not* stack-safe — the exact failure
mode the wrapper exists to prevent. (c) `wtserializesingle` 344-360 and `wtparsehtml` 281-329 both
dispatch on `node`/`info` `kind` with the same tag-vs-text-vs-raw precedence. (d) The
`Object.keys(x).forEach(→ copy)` idiom appears at 458, 507-508, 519-520 and is exactly `wtbuildset`'s job
(399-410) — `replacewritertransformer`/`addwritertransformer` hand-roll it instead of reusing it.
(e) `WTRULE_ENCLOSINGDIV` 615-624 and `WTRULE_INNERDIVS` 670-688 both rebuild through
`wtcloneattrs`→`wtaddclasstoken`…→`wtmakenode`.

**Comment inventory — the only real comments in the group.** One run, 3 lines, `//` line comments:
**664-666**, inside `WTRULE_INNERDIVS.match`:
```
664|    // O-31 / P-18 — a div is an inner div because of what it CONTAINS, never because of where it
665|    // sits. The old predicate also fired on `parentTag === 'div'`, which decorated every div the
666|    // card nests (pair wrappers included) and is how the article's own children acquired wt-div-*.
```
It carries **backticked identifiers inside a line comment** (`` `parentTag === 'div'` ``, `wt-div-*`) and
external issue IDs (O-31, P-18). It is inside a function body, invisible to the tokenizer. Elsewhere the
file is comment-free; blank runs at 1-15 (15-line stripped header), 69-72, 370-372, 463-464, 557-560,
605-606, 697-700, 733-736, 793-794.
**Literal safety (audited — this is HTML/tag code, so this matters).** Strings that *look* like syntax but
are harmless: `'</'` 204 (tag-close prefix, single slash), `'-->'`/`'<!--'` 224-226, `' />'` 356, `'</'`
359, `'\"'`/`\"'\"` 124/187/338-339/382. **No `//`, `/*` or `*/` occurs inside any string or template
literal in the file.** The only `/` inside strings is the single closing-slash of `'</'` (204) and `'</'`
in the serializer (359); neither is adjacent to a second slash or asterisk. The lone comment (664-666) is
*outside* any literal.

**Contract surface.** Manifest claims (95-103): `WRITERTRANSFORMERSETREF`, `makewritertransformerset`,
`replacewritertransformer`, `wrapwritertransformer`, `addwritertransformer`, `removewritertransformer`,
`mergewritertransformers`, `getwritertransformerset`, `setwritertransformerset`,
`updatewritertransformerset`, `resetwritertransformerset`, `applywritertransformers`, `wtparsehtml`,
`wtserializenode`. Unclaimed but global: `wtserializesingle` 344, `wtrunruleonnodes` 745,
`wtstepnodes` 795, `wtvalidaterule` 373, `wtbuildset` 399, `iswritertransformerset` 412,
`wtflattenresults` 737, `wtmakenode` 58, `wtaddclasstoken` 49, `wtcloneattrs` 37, `wtcomputechildstats` 561,
`wtcountlisttags` 575, `wtdomlistancestors` 582, `wthasdirectchildlist` 589, `wtislistcontext` 596,
`wtisarray` 29, `wttrim` 96, `wttrampoline` 16, all 8 scanners 96-220, `wtparsetag` 222, `wtparseattrs` 167,
`wtfindrawtextclose` 203, and the four tag/rule tables `WTVOIDTAGS` 73, `WTRAWTEXTTAGS` 79,
`WTNONVISUALTAGS` 84, `WTRULE_ENCLOSINGDIV` 607, `WTRULE_NESTEDLIST` 628, `WTRULE_INNERDIVS` 659,
`WT_DEFAULT_TRANSFORMER_SET` 691.
**Rule contract (data, not a table):** each rule is `{name, scope:'root'|'tree', match(node,ctx),
transform(node,ctx), path?}` — `ctx` fields produced by `wtrunruleonnodes` 751-762: `target, ancestors,
append, existingChildren, parentTag, ancestorTags, depth, indexInParent, siblingCount, childStats`.

**Globals defined.** 8: `WTVOIDTAGS` 73, `WTRAWTEXTTAGS` 79, `WTNONVISUALTAGS` 84,
`WTRULE_ENCLOSINGDIV` 607, `WTRULE_NESTEDLIST` 628, `WTRULE_INNERDIVS` 659,
`WT_DEFAULT_TRANSFORMER_SET` 691, `WRITERTRANSFORMERSETREF` 701 (mutable holder — the only piece of
process-wide mutable state in the group).

**Anomalies.**
- `wtparsehtml` 263-333 = **71 lines**, plus 7 helper scanners; the whole file is the largest in the
  group (848) and the only one with a real comment.
- `popmatching` 269-279 silently truncates the stack to the matched index (`stack.length = matchidx`,
  277), so unclosed intermediate elements are discarded without a diagnostic — malformed HTML degrades
  silently (a `<div><p></div>` loses the `<p>`).
- `wtfindrawtextclose` 203-220 searches a **lowercased copy** of the whole document (265) and returns the
  first `</tag` whose next char is `>` or whitespace (209-213) — a `<script>` containing the literal
  string `"</script"` inside JS will still terminate the raw text (no JS-string awareness), which is the
  classic raw-text bug.
- `applywritertransformers` 834/842 tags AST nodes with `n.__wtselected = true` so a synthetic wrapper
  rule can see the selection, then deletes the flag — out-of-band mutation of user-visible data; if
  `wtrunruleonnodes` throws between 834 and 842 the marker leaks into the output tree.
- `wtrunruleonnodes` 761 computes `wtcomputechildstats(node)` per node while `WTRULE_INNERDIVS.match` 667
  reads `ctx.childStats` — the stats are recomputed for every node at every rule pass (O(rules × n²) on
  nested trees); `WTRULE_INNERDIVS` then re-uses `ctx.childStats` at 672 only if present.
- `wttrampoline`'s fallback 18-21 → `wttrampolinestep` 24-27 is plain recursion; if `trampoline` is
  absent (load-order regression) deep documents overflow the stack exactly where the trampoline was
  needed.
- `wtstepnodes` 799 uses `Array.isArray` directly while every other site uses `wtisarray` — inconsistent
  aliasing; `descendants` 801-805 has no visited-set, so a cyclic tree loops forever.
- `wtvalidaterule` 395 freezes `path` but the returned rule objects from `setwritertransformerset` /
  `getwritertransformerset` are the only frozen values; `WRITERTRANSFORMERSETREF.current` is
  reassigned directly (717, 729) and `resetwritertransformerset` 728 bypasses validation.
- `wtserializeattr` 336-341 emits `k="v"` with no escaping of `"` or `&` in the value — attribute
  round-trip is lossy for any value containing a double quote and an apostrophe (falls to 341).

---

# Cross-group duplicate matrix

| # | name(s) | file A (lines) | file B (lines) | exact difference | reachable? |
|---|---|---|---|---|---|
| D1 | 27 shared top-level names (makelib … createpersistentelementwrapper) | pipelinecompilers.js (1-438) | pipelinecompiler.js (21-415) | see §4 diff table: `b.outputs` 49, `MATCHESTYPES`/`DESCRIBEOBSERVED` 299-315, `EXECUTIONACTORSUBMISSIONTYPES` 366 vs `MESSAGETYPES` 352, 8 extra diagnostic fields 397-404; 20-line header offset | **A only** (manifest 219). B unreachable |
| D2 | isarrowfunctionstart / isasyncarrowstart | parser.js 513-542 | parser.js 544-571 | inner `scanparen` identical (521-539 ≡ 553-569); entry `idx` vs `idx+1`, async gate | both, in-file |
| D3 | parsetemplatefrombuffer / parsetemplatetoken | parser.js 340-357 | parser.js 1073-1089 | same re-tokenize loop; buffer form clones `next`, token form clones `state` | 1073 only (1020); 340 only via dead `kinds` |
| D4 | stop-token array `[';', ',', ')', ']', '}']` | parser.js 349 | 1082, 1190 | literal repeated 3× | 1082 + 1190 live |
| D5 | scannumber / scannumberend | tokenscanner.js 243-255 | stylizerutilities.js 25-30 | forward number scanner (accepts `.`/`_`) vs end-of-number delimiter scan | both (131 calls B) |
| D6 | iswhitespace / wtisws / inline ws test | tokenscanner.js 40-42 | writertransformers.js 91-94; stylizerutilities.js 86-87 | tokenscanner includes `'\ufeff'`; wt omits it and `\v`? (keeps `\v`); stylizer adds `\ufeff` | all three live |
| D7 | trampoline / wttrampoline+wttrampolinestep | tokenscanner.js 11-19 | writertransformers.js 16-27 | wt delegates then falls back to non-trampolined recursion | both live (wt prefers global) |
| D8 | cloneobj / cloneobject | tokenscanner.js 21-26 | pipelinecompilers.js 245-247 (+`walkentries` 237-243) | tokenscanner guards with `hasOwnProperty`; pipelinecompilers copies enumerable keys only | both live |
| D9 | skipblockcomment close-test / scanregexp slash-test | tokenscanner.js 146 | tokenscanner.js 174 | same 2-char lookahead, split into `'*'`+`'/'` vs `'/'`+`!inclass` | both live |
| D10 | tokenize (JS lexer) / wtparsehtml+wtparsetag (HTML lexer) | tokenscanner.js 272-384 | writertransformers.js 222-333 | independent trampolined char-loop scanners for different languages; no shared names | both live, neither reuses the other |
| D11 | sequential async loop | pipelineorchestration.js 281-316 (`runchilddef`) | 425-462 (`runnext`), 490-499 (`loadnext`) | same index-closure + recursive `.then` skeleton, different failure handling | all live |
| D12 | run / compile prologue | pipelineorchestration.js 539-552 | 554-561 | identical logging + `loadpipelineresources` + roster; only difference is `orchestratepipeline` vs `return p` | both live |
| D13 | rule rebuild via clone→addclass→makenode | writertransformers.js 615-624 | 670-688 | same chain, different class tokens | both live |
| D14 | 8 char scanners | writertransformers.js 96-113, 115-128, 130-137, 139-146, 148-156, 158-165 | same file, 167-201 uses 5 of them | identical trampolined `step` template, different stop predicates | all live |
| D15 | precedence chain of validators vs constructors | theory.js 33-68 | theory.js 76-126 | constructors re-implement the validators' field checks with richer messages | both live |

# Contract-surface roll-up (names other files may call)

- **tokenscanner.js** (under-declared): `tokenize` 272, `createstate` 390, `trampoline` 11,
  `cloneobj` 21, `has` 28, `contains` 32, `maketoken` 261, `iswhitespace` 40, `islineterminator` 44,
  `isdigit` 48, `isidentifierstart` 52, `isidentifierpart` 56, `isreserved` 88, `isbuiltin` 89,
  `punctuators` 95, `matchpunctuator` 117, `reserved` 64, `builtins` 76, `hasown` 9,
  `skiplinecomment` 133, `skipblockcomment` 143, `scanregexp` 156, `scanstring` 190,
  `scantemplate` 206, `scannumber` 243.
- **parser.js**: `parsesource` 1230, `detectfreeidentifiers` 1224, `kinds` 399, `tokenis` 363,
  `mkkind` 367, `bufferparser` 250, 7 buffer-parser globals 269-275, `iteratestates` 62, `advance` 74,
  `peek` 12, `nextis` 53, `addfreevar` 82, `declare` 104, `pushscope` 91, `popscope` 97,
  `isarrowfunctionstart` 513, `isasyncarrowstart` 544, `expect` 1209, `expectpunctuator` 1217,
  `expectkeyword` 1218, full `parse*` family 578-1194.
- **pipelinecompilers.js**: 13 manifest-claimed (see §4) + 16 unclaimed constructors/appenders/helpers.
- **pipelineorchestration.js**: 10 manifest-claimed + `exchange` 1 (**used by pipelinecompilers.js:352/367**),
  `runstage` 360, `runloop` 397, `runrecovery` 259, `wrapcompiledfn` 86, `tagfn` 105,
  `sendandawait` 24, `loadscripts` 78, `loadscriptwithwitness` 60, `loadscriptssequentially` 487,
  `loadframeworklibs` 510, `loadfrontendprograms` 514, `normalizeentries` 503, `waitforwitness` 471,
  `buildrecoveryerrorstate` 233, `dispatchcccrecovery` 245, `loadpipelinedependencies` 127.
- **pipelinediagnostics.js**: `setaccent` 1, `showbootloader` 98, `hidebootloader` 122,
  `emitinitializationroster` 132 (**unclaimed, but called at pipelineorchestration.js:544**).
- **stylizerutilities.js**: `stylizercore` 32 (8 methods) + `.color` 206; `scannumberend` 25.
- **theory.js**: 7 manifest-claimed + 5 validators/error helper 33-74.
- **writertransformers.js**: 14 manifest-claimed + ~30 unclaimed (parser/serializer/rule internals,
  4 tables, 3 built-in rules, default set, 8 scanners).

**Dependency graph inside the group (edges found by reading, not grepping):**
tokenscanner → (nothing in group; leaf). parser → tokenscanner (all primitives + `tokenize` +
`createstate`). pipelinecompilers → pipelineorchestration (`exchange` 352/367) + blockcompiler
(`compileblock` is called in the reverse direction) + external `GENERATETAG`, `mapoutputs`,
`creatednaserializerconstants`, `makecompilerconstants`, `mailboxresolve`, `log*`. pipelineorchestration
→ pipelinecompilers (`createpersistentelementwrapper` 124), pipelinediagnostics
(`emitinitializationroster` 544), blockcompiler (`compileblock` 118, `makecompilerconstants` 264/419),
callwithstack (88/378). pipelinediagnostics → renderactor names + debugactor names only.
stylizerutilities → colorutils (`colorcore`, `colorharmony`, `colorcontrast` 206-210), and must load
after it. theory → nothing in group. writertransformers → tokenscanner's `trampoline` **only if
present** (16-17), otherwise self-contained.

# Anomaly roll-up

**Functions over 80 lines (4).**
- tokenscanner.js `tokenize` 272-384 = **113**
- pipelinecompilers.js `createpersistentelementwrapper` 332-438 = **107**
- pipelineorchestration.js `runrecovery` 259-358 = **100**
- pipelinecompiler.js `createpersistentelementwrapper` 322-415 = **94**
Next largest: writertransformers `wtparsehtml` 71, pipelinediagnostics `setaccent` 69,
parser `parseprimaryandmemberandcall` 64, parser `parsestatement` 53.

**Repeated literal tables (5).**
- tokenscanner `punctuators` 95-111 (56 entries) — the only operator table; **ordering defect** at
  96 vs 102 (`>>>` before `>>>=`).
- tokenscanner `reserved` 64-74 (44 words) / `builtins` 76-86 (34 words) — two hand-maintained word lists
  that must stay disjoint from parser.js's `kinds` vocabulary; missing `let`-family exclusions by design
  but includes `undefined` in `builtins` while `'undefined'` is also a value — fine, both mean "not free".
- parser.js `kinds` 399-507 (13 entries) — dead.
- parser.js stop-token arrays 349/1082/1190 (`[';', ',', ')', ']', '}']` ×3).
- parser.js operator arrays 942 (`['=', '+=', …, '^=']` incl. unreachable `'>>>= '`) and
  987 (`['!', '~', '+', '-', '++', '--']`), 991 (`['typeof','void','delete','await','yield']`).
- stylizerutilities `lengthfactors` 107-118 (11 units) and `keywordlengths` 103-105 (5 keywords);
  `createstylizerconstants` 33-48 (3 frozen lists) is unused by the file's own methods.
- writertransformers `WTVOIDTAGS` 73 / `WTRAWTEXTTAGS` 79 / `WTNONVISUALTAGS` 84 — three overlapping
  tag tables (`style`/`script` present in all three; `link`/`meta` in two) with no derivation between them.

**Dead / unreachable code.**
- pipelinecompiler.js — the entire file (not in manifest; wrong message API; superseded by
  pipelinecompilers.js on all 27 names).
- parser.js 171-208, 224-232, 250-357, 363-507 — tentative-kind layer + buffer parsers + `kinds`, none
  reached (no iteration of `kinds`, no caller of `findkind`).
- parser.js `withscope` 131-133 — no callers.
- pipelinecompilers.js `scheduleexecution` 186-188 (no-op), `MATCHESTYPES` 299-308,
  `DESCRIBEOBSERVED` 310-315 (no callers, undeclared).
- pipelineorchestration.js `stagetoken.CANCELLED` 423/458 (written, never read); `runloop`'s `loopcount`
  397/407 (incremented, never read); `processelement`'s `dnaconstants` (117, always `{}`).
- stylizerutilities.js `createstylizerconstants` 33-48 — frozen lists nothing consumes.

**Copy-paste regions.** pipelinecompiler↔pipelinecompilers entire body (D1); parser `scanparen` (D2);
parser `parse*frombuffer` family (D3); writertransformers 8 scanners (D14); writertransformers three
sequential array-copy loops (458/507/519) duplicating `wtbuildset`; pipelineorchestration three
sequential async loops (D11) and `run`/`compile` (D12); theory constructors re-validating (D15);
pipelinediagnostics accent lookup ladder twice (22-27 / 36-41).

# Comment inventory (aggregate)

| file | comment runs | lines | kinds | runs > 3 lines | comment-looking text inside a literal |
|---|---|---|---|---|---|
| parser.js | 0 | 0 | — | — | none (only `'/'` 402/404, `'/='` 942) |
| tokenscanner.js | 0 | 0 | — | — | none; `'/'`+`'/'` and `'*'`+`'/'` kept as **separate one-char** literals (316, 319, 146) |
| pipelinecompiler.js | 0 | 0 | — | — | none |
| pipelinecompilers.js | 0 | 0 | — | — | none |
| pipelineorchestration.js | 0 | 0 | — | — | none |
| pipelinediagnostics.js | 0 | 0 | — | — | none; CSS braces/semicolons live inside strings 100-114, no `//`/`/*` |
| stylizerutilities.js | 0 | 0 | — | — | none; `96 / 72` etc. are arithmetic, safe after a number token |
| theory.js | 0 | 0 | — | — | none |
| writertransformers.js | **1** | **3** | `//` line comments only | **yes — 664-666** | none; `'</'` 204/359 and `'-->'` 225 are single-slash, no `'/*'` anywhere |

Total real comments in the group: **3 lines, 1 run, 0 block comments, 0 comment markers inside any
string/template/regex literal.** The comment-bearing lines are 664-666 of writertransformers.js.
Everything else that looked like documentation has been stripped, leaving 2-32 line blank runs (largest:
theory.js 1-32; pipelinediagnostics.js 70-97; stylizerutilities.js 1-24; pipelinecompiler.js 1-20).

# Declared limits of this read

- All 9 group files read in full (1246 / 416 / 439 / 168 / 561 / 210 / 197 / 404 / 848 = 4489 lines,
  every offset paged to `total_lines`). Nothing in the group is unread.
- Also read whole, for reachability only: `bootloader.js` (378), `factory/blockcompiler.js` (149).
- **Not read** (out of group, referenced only through names): `fnblock.js`, `blockcompilers.js`,
  `colorutils.js`, `callwithstack.js`, `closureconsolidator.js`, `contract.js`, `layoutdirectives.js`,
  `mailboxconfig.js`, `domqueryconstants.js`, `tuning/*`, `definitions/*`, `messagetypes.js`,
  `verbosity.js`, `typesystem.js`, `utils.js`, `js/actors/*`, `js/nodes/*`, `js/blocks/*`. Claims about
  out-of-group callers are therefore limited to manifest `provides` rows plus the call sites visible
  inside the two files read above.
- "Dead / unreachable" for `parser.js:kinds` and friends is asserted **within this group**; a consumer in
  an unread file cannot be excluded, though no manifest row claims it.
