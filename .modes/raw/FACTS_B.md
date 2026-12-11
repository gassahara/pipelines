# FACTS_B — compressed fact sheet for G4, G5, G6

Sources (read whole, then compressed): `READ_G4.md` (688 ln), `READ_G5.md` (977 ln), `READ_G6.md` (420 ln).
All facts below are transcribed from those three reports; `n/s` = the report does not state it.
Line numbers are the reports' line numbers, not this file's.

Coverage per source: G4 = 3650/3650 lines, ten files, nothing unread. G5 = 4489 lines over 9 group files,
everything paged to `total_lines`. G6 = 1693 lines, 7/7 files.

## TABLE

`path | lines | SINGLE/MULTI | sub-concern ranges | #top-level decls | comment runs (kinds) | dup? (Y/N) | anomalies (Y/N)`

```
js/factory/blockcompiler.js             | 149  | SINGLE | constants 18-32; registry 38-86; assembly 94-115; dispatch 121-149 | 10 (6 fn + 4 var) | 0 real; blank runs 33-37, 88-93, 117-120 | Y | Y
js/factory/blockcompilers.js            | 1435 | MULTI  | props/IO 1-81; mappers 83-103; error/result 105-142; captureerror 148-274; http 280-365; loader 367-478; theory+fixpoint 484-816; registry 818-1435 | 19 fn | 2 (`//` 34-36, 930-933) | Y | Y
js/factory/callwithstack.js             | 155  | MULTI-light | clone/util 3-49; wrapper 51-155 | 4 (3 fn + 1 var) | 0; blank runs 92-95, 109-121 | Y | Y
js/factory/closureconsolidator.js       | 117  | SINGLE | decl parse 2-18; binding/rewrite 25-62; assembly 64-117 | 4 fn | 0; blank run 19-24 | Y | Y
js/factory/colorutils.js                | 671  | MULTI  | colorcore 30-283; colorharmony 285-414; colorcontrast 416-556; colorpalettes 565-671 | 5 (1 fn + 4 objects) | 0; blank runs 5-29, 558-564, 596-605 | Y | Y
js/factory/contract.js                  | 55   | SINGLE | guard 13-17; per-entry validation 18-50; freeze 51-54 | 1 fn | 0; blank run 1-11 | Y | Y
js/factory/domqueryconstants.js         | 34   | SINGLE (data) | n/s beyond tables 22-25, 27-29, 31-34 | 3 var | 0; blank run 1-21 | Y | Y
js/factory/fnblock.js                   | 619  | MULTI  | revivability+scan 1-244; analysis engine 265-540; analyzer table + fn compiler 546-619 | 17 fn | 0; largest hole 246-264 (19) | Y | Y
js/factory/layoutdirectives.js          | 335  | MULTI  | parsers 21-108; emitters 111-231; core object 235-335 | 31 (29 fn + 2 tables) | 0; blank runs 1-15, 75-78, 193-195, 233-234 | Y | Y
js/factory/mailboxconfig.js             | 80   | SINGLE | tables 25-39; resolve 41-58; setters 60-80 | 5 (2 var + 3 fn) | 0; blank run 1-24 | Y | Y
js/factory/parser.js                    | 1246 | SINGLE (multi-layered) | 12-47; 53-165; 171-244; 250-357; 363-571; 578-928; 931-1070; 1073-1152; 1158-1194; 1200-1242 | 75 (67 fn + 8 globals) | 0; ~45 blank 2-5 line runs | Y | Y
js/factory/tokenscanner.js              | 404  | SINGLE | 9-34; 40-58; 64-89; 95-127; 133-150; 156-255; 261-266; 272-384; 390-400 | 26 (22 fn + 4 tables) | 0; 10 blank runs | Y | Y
js/factory/pipelinecompiler.js          | 416  | MULTI  | 21-71; 78-102; 104-127; 129-196; 199-244; 250-305; 302-305; 322-415 | 27 fn | 0; blank 1-20, 307-321 | Y | Y
js/factory/pipelinecompilers.js         | 439  | MULTI  | same layering as pipelinecompiler.js | 29 fn | 0; blank 316-331, 362-365 | Y | Y
js/factory/pipelineorchestration.js     | 561  | MULTI  | 1-54; 60-83; 86-125; 127-190; 192-231; 233-358; 360-409; 418-465; 471-516; 522-561 | 27 fn | 0; blank 411-417 etc. | Y | Y
js/factory/pipelinediagnostics.js       | 168  | MULTI  | 1-69; 98-128; 132-168 | 4 fn | 0; blank 70-97 (28) | Y | Y
js/factory/stylizerutilities.js         | 210  | SINGLE | 25-30; 32-48; 50-74; 76-98; 100-143; 145-162; 171-189; 191-202; 206-210 | 11 (1 fn + 8 methods + object + .color) | 0; blank 1-24, 164-170 | Y | Y
js/factory/theory.js                    | 197  | SINGLE | 33-68; 70-74; 76-130; 132-160; 162-197 | 12 fn | 0; blank 1-32 (32) | Y | Y
js/factory/writertransformers.js        | 848  | MULTI  | 16-67; 73-94; 96-220; 222-333; 335-367; 373-434; 436-555; 561-603; 607-695; 701-731; 737-791; 795-817; 819-848 | 52 (44 fn + 8 globals) | 1 (`//` 664-666, 3 lines) | Y | Y
js/nodes/txcanonical.js                 | 359  | SINGLE | L14-73; L75-153; L155-202; L204-302; L304-319; L321-359 | 22 (19 fn + 3 var) | 13 (`//`, 30 lines) | Y | Y
js/nodes/txconvert.js                   | 109  | SINGLE | L13-21; L25-39; L41-81; L83-109 | 7 (1 var + 6 fn) | 4 (`//`, 18 lines) | Y | Y
js/nodes/txdetect.js                    | 116  | SINGLE | L8-29; L31-79; L81-89; L91-110 | 11 (1 var + 10 fn) | 3 (`//`, 10 lines) | Y | Y
js/nodes/txentry.js                     | 589  | MULTI  | L3-13; L15-177; L179-341; L343-404; L406-531; L533-589 | 47 (44 fn + 3 var) | 13 (`//`, 25 lines) | Y | Y
js/nodes/txnode.js                      | 95   | SINGLE | n/s | 15 (13 fn + 2 var) | 0 | Y | Y
js/nodes/txprojection.js                | 274  | MULTI  | L15-39; L41-162; L164-198; L200-274 | 18 (17 fn + 1 var) | 10 (`//`, 27 lines) | Y | Y
js/nodes/txtransformset.js              | 90   | SINGLE | n/s | 5 (1 var + 4 fn) | 3 (`//`, 13 lines) | Y | Y
js/nodes/txtypes.js                     | 61   | SINGLE | n/s | 5 (1 var + 4 fn) + 1 top-level call | 0 | Y | Y
```

## DUPLICATES

74 named candidates. `~` = near-duplicate; the trailing clause is the one difference the report gives.

```
D01 registerblockcompilerextension (blockcompiler.js:50-68) ~ unregisterblockcompilerextension (blockcompiler.js:70-86) — unregister skips the key and returns a bool
D02 buildpayload (blockcompilers.js:83-92) ~ buildresponse (blockcompilers.js:94-103) — payload copies a literal on fallthrough (:89), response reads raw[key] in a 3-way chain (:98-100)
D03 runregionfixpoint (blockcompilers.js:680-718) ~ runnamefixpoint (blockcompilers.js:725-799) — same loop skeleton; iteration_trace literal repeated 4x vs 5x (9 near-identical records)
D04 buildtheoriesdebug (blockcompilers.js:484-609) ~ buildtheoriesdebug_full (blockcompilers.js:805-816) — _full re-runs the whole debug build on a snapshot instead of wrapping it
D05 compilefnblock (fnblock.js:585-619) ~ writer compiler prologue (blockcompilers.js:837-928) — copied buildblockproperties→inputs/deps→Promise.resolve(fn(...)) prologue, only post-processing differs (same for canonical 934-999)
D06 safeshallowclone JSON branch (callwithstack.js:5) ~ its own manual walk (callwithstack.js:7-18) — the manual branch re-implements the clone and recurses (:14)
D07 applyccc diagnostic envelope (callwithstack.js:31-33) ~ (callwithstack.js:41-43) — identical envelope, different KIND
D08 collectbindings (closureconsolidator.js:25-48) ~ rewriteclosurewithshared (closureconsolidator.js:50-62) — both re-split and re-trim the same source; two full passes per entry
D09 ishexdigit (colorutils.js:97-99) ~ ishexdigit (colorutils.js:241-243) — byte-identical three-range predicate
D10 linearchannel (colorutils.js:118-122) ~ tolinear (colorutils.js:272-275) — threshold 0.04045 vs 0.03928 at the knee
D11 clamp arithmetic inline 6x (colorutils.js:178-180, 189-191) ~ colorpalettes.clamp (colorutils.js:590-594) — clamp exists and is never called by them
D12 hextorgb hex validation (colorutils.js:231-250) ~ parsecomponent hex test (colorutils.js:78-113) — the hex-digit test is re-derived
D13 makecontract error block 5x (contract.js:19-43) — one repeated shape, differs only in KIND/message
D14 domquerymessages (domqueryconstants.js:31-34) ~ domquerygetters + domquerysetters (domqueryconstants.js:22-29) — restates all 14 verbs plus `property`
D15 domquery verb list (domqueryconstants.js:22-34) ~ 42-case switch (blockcompilers.js:1069-1110) — 11-verb array vs 42-case switch, no derivation
D16 stripcomments (fnblock.js:37-66) ~ containsstyleaccess masking passes (fnblock.js:106-244) — two independent comment/string scanners, ~60 lines overlapping
D17 containsidentifier (fnblock.js:11-32) ~ parsecontainerusage tokenizer (fnblock.js:358) — re-walks identifiers the tokenizer already walks
D18 analyzeinputusage / analyzedepusage (fnblock.js:430-436) ~ analyzecontainerusage (fnblock.js:351-428) — 1-line delegates differing only in the `aliases` flag
D19 createblockanalyzer (fnblock.js:546-562) ~ createblockanalyzers (fnblock.js:564-579) — generic rule-driven factory is never called, the table is hand-built
D20 directiveparsers (layoutdirectives.js:90-108) ~ directiveemitters (layoutdirectives.js:214-231) — 16/17 keys overlap, `between` is parse-only
D21 dpedge (layoutdirectives.js:21-25) ~ deleftof/derightof/deabove/debelow (layoutdirectives.js:111-114) — four one-liners differing only in the margin field set
D22 positionmap (layoutdirectives.js:250-253) ~ cornermap (layoutdirectives.js:257-260) — four byte-identical literal style objects
D23 deposition copy loop (layoutdirectives.js:136-138) ~ descreencorner copy loop (layoutdirectives.js:187-189) — verbatim Object.keys forEach, different map
D24 dealign (layoutdirectives.js:116-120) ~ deimmerse (layoutdirectives.js:127-132) — both set display:flex+justifyContent; immerse hardcodes center
D25 bootloadermailboxconfig (mailboxconfig.js:60-69) ~ appinitmailboxconfig (mailboxconfig.js:71-80) — identical except 'BOOTLOADER' (:66) vs 'APPINIT' (:77)
D26 MAILBOXCONFIG keys (mailboxconfig.js:26-30) ~ MAILBOXCONFIGFIELDORDER (mailboxconfig.js:34-38) — order table restates the key list with no Object.keys derivation
D27 mailboxresolve prefix rebuild (mailboxconfig.js:50-51) ~ the two setters (mailboxconfig.js:66, 77) — three sites know the prefix convention
D28 isarrowfunctionstart (parser.js:513-542) ~ isasyncarrowstart (parser.js:544-571) — inner scanparen identical (521-539 = 553-569), entry idx vs idx+1
D29 parsetemplatefrombuffer (parser.js:340-357) ~ parsetemplatetoken (parser.js:1073-1089) — buffer form clones `next`, token form clones `state`; only 1073 is live
D30 parseobjectliteral / parsearrayliteral / parsearguments (parser.js:1092-1125, 1128-1139, 1142-1152) — same iteratestates+expectpunctuator skeleton, different stop token
D31 stop-token array (parser.js:349 ~ 1082 ~ 1190) — the literal [';', ',', ')', ']', '}'] repeated verbatim 3x
D32 scannumber (tokenscanner.js:243-255) ~ scannumberend (stylizerutilities.js:25-30) — forward number scanner vs end-of-number delimiter scan
D33 iswhitespace (tokenscanner.js:40-42) ~ wtisws (writertransformers.js:91-94) ~ inline ws test (stylizerutilities.js:86-87) — tokenscanner includes \ufeff, wt does not
D34 trampoline (tokenscanner.js:11-19) ~ wttrampoline+wttrampolinestep (writertransformers.js:16-27) — wt delegates then falls back to non-trampolined recursion
D35 cloneobj (tokenscanner.js:21-26) ~ cloneobject (pipelinecompilers.js:245-247) — tokenscanner guards with hasOwnProperty, pipelinecompilers copies enumerable keys only
D36 skipblockcomment close-test (tokenscanner.js:146) ~ scanregexp slash-test (tokenscanner.js:174) — same 2-char lookahead as '*' then '/' vs '/' with !inclass
D37 tokenize (tokenscanner.js:272-384) ~ wtparsehtml+wtparsetag (writertransformers.js:222-333) — independent trampolined char-loop scanners, no shared names
D38 runchilddef (pipelineorchestration.js:281-316) ~ runnext (425-462) ~ loadnext (490-499) — same index-closure + recursive .then skeleton, different failure handling
D39 run (pipelineorchestration.js:539-552) ~ compile (554-561) — only difference is orchestratepipeline vs `return p`
D40 processelement (pipelineorchestration.js:117-125) / processpipelineelement (140-190) / processnestedstage (227-231) — three branches of one dispatch repeated as top-level functions
D41 setaccent accents scan (pipelinediagnostics.js:22-27) ~ warm scan (pipelinediagnostics.js:35-42) — same for + .name===accentref + break ladder
D42 emitinitializationroster walk (pipelinediagnostics.js:152-165) ~ element-kind switch (pipelineorchestration.js:442-450) — the same switch written twice
D43 createstylizerconstants (stylizerutilities.js:33-48) ~ parselength's own tables (stylizerutilities.js:103-118) — frozen lists nothing consumes, parselength builds its own
D44 maketheory (theory.js:104-126) ~ isvalidtheory (theory.js:52-61) — constructor re-implements the validator checks inline (same for makewitness 88-102 / isvalidwitness 41-50, maketheoryfunction 76-86 / isvalidtheoryfunction 33-39)
D45 addtheoryfunction (theory.js:132-145) ~ addtheory (theory.js:147-160) — same check-then-spread shape, different array concatenated
D46 8 char scanners (writertransformers.js:96-113, 115-128, 130-137, 139-146, 148-156, 158-165) — identical trampolined step template, different stop predicate
D47 wtserializesingle (writertransformers.js:344-360) ~ wtparsehtml (writertransformers.js:281-329) — both dispatch on kind with the same tag/text/raw precedence
D48 Object.keys copy loops (writertransformers.js:458, 507-508, 519-520) ~ wtbuildset (writertransformers.js:399-410) — hand-rolled instead of reusing the builder
D49 WTRULE_ENCLOSINGDIV (writertransformers.js:615-624) ~ WTRULE_INNERDIVS (writertransformers.js:670-688) — same wtcloneattrs→wtaddclasstoken→wtmakenode chain, different class tokens
D50 iscanonicalnode (txcanonical.js:79-122) ~ txisnode (txentry.js:366-369) — full structural+key-count assertion vs a 4-condition shallow kind test
D51 txelement (txcanonical.js:206-211) ~ iselement (txprojection.js:211) — requires tag/attrs/children vs object && !Array
D52 txproject (txcanonical.js:124-153) ~ txcanonicalmap (txentry.js:550-580) — same dl/ul/dt/dd emission written twice
D53 txtnode (txcanonical.js:213-217) ~ txnodekind (txnode.js:16-21) — complementary (tag===undefined vs text-first), same distinction encoded twice
D54 txconvert (txconvert.js:41-81) ~ txsettle (txconvert.js:85-109) — same while/applied/txsamecanonical break loop; txsettle builds commands from rules and unwraps a fragment
D55 txconvertdeep (txconvert.js:25-29) ~ txconvertpass (txconvert.js:31-39) — deep drops the `applied` accumulator, and is unreachable
D56 txdetect (txdetect.js:91-102) ~ txinputkind (txentry.js:330-341) — disjoint vocabularies (canonical|json|html|md|unknown vs value|json-text|markdown|html-text|plain-text), no mapping table
D57 txlooksmd (txdetect.js:63-79) ~ txismdline (txentry.js:5-13) ~ txheadingat/txlistat/txparsedocument tests — four independent markdown line classifiers
D58 txtrimboth (txdetect.js:20-29) ~ txlabelnormal (txprojection.js:43-51) ~ txbare's String(s).trim() (txentry.js:106) — three whitespace strategies for one job
D59 txsplitparts (txentry.js:82-101) ~ txentrypartat (144-166) ~ txdocat (215-237) — same instr/esc/depth state machine 3x, differing only in the action at the boundary
D60 txquotedend (txentry.js:70-80) — a fourth, reduced copy of that machine's string-scanning half
D61 txlistparts (txentry.js:133-142) ~ txentryparts (168-177) — differ only in which single-part function is applied
D62 txbare (txentry.js:105-113) ~ txplainrun (239-245) — both answer "contains a structural character"; txbare also returns trimmed text
D63 txwf (txentry.js:276-281) ~ txnodeof (180-196) — txwf re-runs the same txjsonend + txdocumentnode pair
D64 txmdtoTree (txentry.js:343-356) ~ txparsedocument (506-531) — two markdown→tree producers, txmdtoTree unreachable
D65 txelem (txnode.js:27-33) ~ txcopy (txnode.js:58-68) ~ convert attr-copy (txcanonical.js:337-344) — three "clone attrs into a fresh object" blocks
D66 txmarked (txnode.js:80-83) ~ txmark (txnode.js:85-91) — one data-tx field protocol split across a reader and a writer
D67 mergeyjrules (txprojection.js:174-198) ~ txtmergerules (txtransformset.js:48-76) — same merge algorithm, identity key `id` vs `op`
D68 txinlist (txprojection.js:24-29) ~ Array.prototype.indexOf (txprojection.js:105, 269; txtransformset.js:62) — hand-rolled indexOf used inconsistently beside the native one
D69 txpairvalue (txprojection.js:89-110) ~ txlistfromtree (127-137) — same sibling-lookup scan, only txpairvalue caches parentkids
D70 txheadingvalue (txprojection.js:146-152) ~ heading lookup in txlistfromtree (121-124) — identical txfirstwhere expression duplicated
D71 txtrulekey (txtransformset.js:42-46) ~ txfieldwhy's rule.id check (txprojection.js:34) — same non-empty-string identity test, different field name
D72 txtypewhy (txtypes.js:11-38) ~ txtypecheck (txtypes.js:46-54) — type identity encoded twice (txtypeschema if-chain on kind/fields/items vs ternary chain on carries/fields/items)
D73 txtypewhy tx-env branch (txtypes.js:16-21) ~ recordfromtree tree guard (txprojection.js:211-220) — same "not an object / is an array" refusal shape, no shared helper
D74 txtypevalidate (txtypes.js:40-44) ~ txregister (txnode.js:6-9) — both throw '[TAG] message' on an unknown name, with different prefixes
```

### Name-collision register (the two factory pairs, kept explicit)

**blockcompiler.js vs blockcompilers.js — NOT duplicates, both live layers.**
- Shared function names: **0 of 6 vs 0 of 19** — no name defined in the small file exists in the big one, and vice versa.
- Bodies matching: **none**. blockcompilers.js has no `compileblock`/`makecompilerconstants`/extension registry;
  blockcompiler.js has no per-type compiler body.
- Mutually reachable at runtime: blockcompiler.js:106 calls `createblockcompilers` (defined blockcompilers.js:818);
  blockcompilers.js:68 and :824 read `blockcompilerstate`/`blockcompilertools` (declared blockcompiler.js:1, :5).
- Name collisions that are not body collisions (three names, three unrelated things):
  `createblockcompilerconstants` (blockcompiler.js:18), `makecompilerconstants` (blockcompiler.js:94),
  `createblockcompilers` (blockcompilers.js:818).
- Boot-manifest reachability: **n/s in G4** — the G4 report says nothing about the manifest.
- Adjacent artefact: `js/factory/.fuse_hidden007000390000020b` (60346 B) vs blockcompilers.js (61382 B) — a
  stale NTFS unlink shadow; explicitly "not part of the 9-file contract; do not treat as source".

**pipelinecompiler.js vs pipelinecompilers.js — one live copy, one orphan.**
- Colliding names: **27/27** top-level names (`makelib` … `createpersistentelementwrapper`) exist in both.
- Bodies matching: byte-identical except five regions — (a) 20-line header offset (orphan starts at 21);
  (b) `makegenerator` ends `b.outputs = wrapped.outputs` (live :49) vs `b.wrapped = wrapped` (orphan :62);
  (c) `MATCHESTYPES` 299-308 + `DESCRIBEOBSERVED` 310-315 exist only in the live copy (orphan 307-321 blank);
  (d) `EXECUTIONACTORSUBMISSIONTYPES()` at live :366-367 vs `MESSAGETYPES.EXECUTEELEMENT/TASKRESULT` at orphan :352-353;
  (e) live :397-404 copies 8 more diagnostic fields than orphan :379-381.
- Boot-manifest reachability: **pipelinecompilers.js only** (bootloader.js:219-227, logical
  `source: 'factory/blockcompiler.js'`). `pipelinecompiler.js` has no manifest row → never `<script>`-loaded,
  would throw on first element execution (MESSAGETYPES unavailable). If both were loaded, last-loaded wins on
  all 27 names.

## COMMENT HAZARDS

none reported in G4-G6. Every report states explicitly that no `//` or `/*` occurs inside any string,
template or regex literal, in any file of its group; G4 adds that its ten files contain no regex literals at all,
G6 that its files contain neither regex nor template literals.

Lookalikes the reports flag as *not* comment markers (reported so a scanner pass is not re-litigated):
```
txentry.js:497   — '</' + tag + '>'   (a real '<'+'/' pair inside a string literal, close-tag fragment)
txentry.js:18    — TXSTRUCT literal '"' quote character; :24 maps ['&quot;', '"'] (mis-pairs naive quote trackers)
tokenscanner.js:316, :319 — '/'&&'/' and '/'&&'*' kept as separate one-char comparisons, never as a two-char literal
tokenscanner.js:146 — block-comment close tested as '*' then '/', two one-char literals
writertransformers.js:204, :359 — '</' single closing slash; :224-226 '-->'/'<!--'; :356 ' />'
pipelinediagnostics.js:100-114 — CSS braces/colons/semicolons inside string literals
```

## CONTRACT SURFACE

One line per file: top-level globally reachable names, cap 25, `…` = truncated.

```
blockcompiler.js         blockcompilerstate frontendbase blockcompilertools createblockcompilerconstants blockcompilerextensionsref getblockcompilerextensions registerblockcompilerextension unregisterblockcompilerextension makecompilerconstants compileblock
blockcompilers.js        buildproperties buildblockproperties buildpayload buildresponse createerrorcontext unwrap wrapblockresult makecaptureerror submitwrapped compilehttpblock loaderexpressionsignature compileloaderblock buildtheoriesdebug removenodefromast countnodes runregionfixpoint runnamefixpoint buildtheoriesdebug_full createblockcompilers
callwithstack.js         callstackstate safeshallowclone applyccc callwithstack
closureconsolidator.js   parsevardecl collectbindings rewriteclosurewithshared consolidateclosures
colorutils.js            rangemap colorcore colorharmony colorcontrast colorpalettes  (55 methods total: 15+13+6+4, listed in report)
contract.js              makecontract
domqueryconstants.js     domquerygetters domquerysetters domquerymessages
fnblock.js               creatednaserializerconstants containsidentifier stripcomments checkfnvalue validaterevivablefunctionblock containsstyleaccess MATCHESTYPES DESCRIBEOBSERVED mapoutputs assertdefinedinputs analyzecontainerusage analyzeinputusage analyzedepusage analyzefnblock createblockanalyzer createblockanalyzers compilefnblock
layoutdirectives.js      hasobj dpedge dpbetween dpvaluewithcontainer dpvalue dpanchor dpzstack dpmode dprespectmargins dpoverflowmargins dpscreencorner dpflex deleftof derightof deabove debelow dealign dejustify deimmerse deposition deanchor dezstack deoverlap deoverflow derespectmargins …
mailboxconfig.js         MAILBOXCONFIG MAILBOXCONFIGFIELDORDER mailboxresolve bootloadermailboxconfig appinitmailboxconfig
parser.js                parsesource detectfreeidentifiers kinds tokenis mkkind bufferparser parseprimaryfrombuffer parseconditionalfrombuffer parsemapconstructfrombuffer parseblockfrombuffer parsearrayliteralfrombuffer parsejsonfrombuffer parseargumentsfrombuffer iteratestates advance peek nextis addfreevar declare pushscope popscope isarrowfunctionstart isasyncarrowstart expect expectpunctuator …
tokenscanner.js          tokenize createstate trampoline cloneobj has contains maketoken iswhitespace islineterminator isdigit isidentifierstart isidentifierpart isreserved isbuiltin punctuators matchpunctuator reserved builtins hasown skiplinecomment skipblockcomment scanregexp scanstring scantemplate scannumber
pipelinecompiler.js      makelib makeprogram makestage makeblock makegenerator makepipelineelement pipeline pipelinewith appendat nodeat nodeatat appendstage execappend insertchildbytoken scheduleexecution appendblock appendpipelineelement appendlib appendprogram walkentries cloneobject stripquotes splitpathsegments containspathaccessorchars compilepathaccessor …  [ORPHAN — dead]
pipelinecompilers.js     makelib makeprogram makestage makeblock makegenerator makepipelineelement pipeline pipelinewith appendat nodeat nodeatat appendstage execappend insertchildbytoken scheduleexecution appendblock appendpipelineelement appendlib appendprogram walkentries cloneobject stripquotes splitpathsegments containspathaccessorchars compilepathaccessor setblockcompilertools …  [LIVE]
pipelineorchestration.js run compile orchestratepipeline loadpipelineresources resolvenextelement orchestratestage processelement processpipelineelement registereventstage processnestedstage exchange sendandawait runstage runloop runrecovery wrapcompiledfn tagfn loadpipelinedependencies loadscripts loadscriptwithwitness loadscriptssequentially loadframeworklibs loadfrontendprograms normalizeentries waitforwitness …
pipelinediagnostics.js   setaccent showbootloader hidebootloader emitinitializationroster
stylizerutilities.js     scannumberend stylizercore.createstylizerconstants stylizercore.cameltokebab stylizercore.kebabcamel stylizercore.tokenizewhitespace stylizercore.parselength stylizercore.computebasespacing stylizercore.computepanemaxwidth stylizercore.parseshorthandlengths stylizercore.color
theory.js                maketheoryfunction makewitness maketheory maketheoryblock addtheoryfunction addtheory runtheories isvalidtheoryfunction isvalidwitness isvalidtheory isvalidtheoryblock failtheorycontract
writertransformers.js    WRITERTRANSFORMERSETREF makewritertransformerset replacewritertransformer wrapwritertransformer addwritertransformer removewritertransformer mergewritertransformers getwritertransformerset setwritertransformerset updatewritertransformerset resetwritertransformerset applywritertransformers wtparsehtml wtserializenode wtserializesingle wtrunruleonnodes wtstepnodes wtvalidaterule wtbuildset iswritertransformerset wtflattenresults wtmakenode wtaddclasstoken wtcloneattrs …
txcanonical.js           TXCANONICALVERSION TXCANONICAL TXKINDS getcanonicaldefinition getmemberdef iscanonicalnode txproject txjsonplainwhy isplaincanonical iscanonical txelement txtnode txistree txistreewhy txcanonicalwhy txisfragment txispairs txisnames txisrecord txisname iscanonicalmember txcanonicalisefragment
txconvert.js             TXCONVERTMAXPASSES txshapecanon txsamecanonical txconvertdeep txconvertpass txconvert txsettle
txdetect.js              TXFORMATS txtrimleft txtrimboth txlooksjson txlookshtml txdigitsat txlooksmd txcanonicalmemberof txdetect txismembertext txismembernode
txentry.js               TXINPUTKINDS txismdline TXSTRUCT TXENTITIES txdecodetext txisnumbertext txquotedend txsplitparts txbare txkeyof txlistparts txentrypartat txentryparts txnodeof txdocumentnode txdocat txplainrun txhasalnum txlabelof txvalueof txwf txdoc txclassifyvalue txinputkind txmdtoTree …
txnode.js                TXBLOCKS txregister TXSHAPEDESC txnodekind txtext txelem txkids txattrs txtag txtextof txcopy txfreeze txmarked txmark txshapedescok
txprojection.js          TXFIELDVOCAB gettxfieldvocab txinlist txfieldwhy txlabelnormal txsignificant txwalkall txfirstwhere txisheading txpairvalue txlistitems txlistfromtree txheadingvalue txlisttexts txclonefield mergeyjrules txpicktext recordfromtree
txtransformset.js        TXDEFAULTRULES gettxtransformset txtrulekey txtmergerules txtcommandsfromrules
txtypes.js               TXTYPES txtypeschema txtypewhy txtypevalidate txtypecheck  (+ eager registration of block name 'tx.typecheck' at :56)
```

## ANOMALIES

### Functions over 80 lines (13)
```
blockcompilers.js:createblockcompilers:818-1435:618
blockcompilers.js:buildtheoriesdebug:484-609:126
blockcompilers.js:makecaptureerror:148-262:115
blockcompilers.js:compileloaderblock:387-478:92
blockcompilers.js:compilehttpblock:280-365:86
fnblock.js:containsstyleaccess:106-244:139
fnblock.js:analyzefnblock:438-540:103
layoutdirectives.js:createlayoutdirectives:235-335:101
callwithstack.js:callwithstack:51-155:105
tokenscanner.js:tokenize:272-384:113
pipelinecompilers.js:createpersistentelementwrapper:332-438:107
pipelineorchestration.js:runrecovery:259-358:100
pipelinecompiler.js:createpersistentelementwrapper:322-415:94
```
G6 contributes none (largest `recordfromtree` 67, `iscanonicalnode` 44, `txconvert` 41, `txclassifyvalue` 40).
Count discrepancy in source: G4 §12 heads the list "(7)", then names 9, then says "That is 8 counting
createlayoutdirectives and callwithstack" — 9 names are actually listed; all 9 are carried above.

### Other recorded anomalies
```
blockcompiler.js:125-133 — dead branch: hasbehaviour restates (not negates) the guard predicate, so the P5 violation can never be raised
blockcompiler.js:3 — frontendbase has no reader in this file; possibly a dead global
blockcompiler.js:6-15 — parsesource snapshotted at load, parsers defined later are silently ignored by the typeof fallbacks
blockcompilers.js:155 — defaultpolicy used before its declaration at 157 (hoisted, reads as forward reference)
blockcompilers.js:58 — hardcodes merged.type === 'fn' || 'writer' where other sites use blocktypes.fn/.writer
blockcompilers.js:1018-1185 — domquery compiler holds a 42-case switch (1069-1110) that duplicates the verb vocabulary
blockcompilers.js:121-131 — unwrap has no in-file caller
blockcompilers.js:264-274 — submitwrapped rebuilds compiler constants per retry attempt
blockcompilers.js:131, 212, 1375, 1380 — empty catch bodies swallow diagnostics
callwithstack.js:51 — initialstate param never used; the function reads/writes module-level callstackstate
callwithstack.js:153 — promise.cont = k lets downstream settle the promise out of band, bypassing popframe
callwithstack.js:131, 141 — empty catch bodies discard errors
closureconsolidator.js:7 — parsevardecl truncates at the first '=', mis-splitting 'var a = b === c' or object literals
closureconsolidator.js:32-38 — collectbindings stops the scan at the first function/return/'}' line
closureconsolidator.js:64-117 — dedupes on literal text with positional shared0..N, so insertion order changes emitted names
colorutils.js:590 — colorpalettes.clamp has no caller anywhere in the file (external callers unverified)
colorutils.js:passim — self-passing pattern: ~40 calls pass their own container as a trailing arg, unenforced manual DI
colorutils.js:460-515 — getcontrastingpalette nests two reduces and up to 30 findbestlight attempts per (hue,sat) pair
colorutils.js:51-76 — hsltorgb / hsltohex round-trip string→number→string on every harmony expansion
contract.js:25 — message claims "non-empty lowercase string" but nothing checks lowercase
contract.js:passim — diagnostic.KIND uses makecontract-invalid-* while the rest of the group uses [KIND]
domqueryconstants.js:22-34 — three tables disagree with the 42-case switch; users see an 11-verb subset
domqueryconstants.js:31 — 'property' appears only in domquerymessages, not in either partition
fnblock.js:587 — local `var blockcompilerstate = runtime.blockcompilerstate` shadows the global from blockcompiler.js:1
fnblock.js:78 — compares fn.name === 'bound ' instead of indexOf('bound ') === 0; revivability check under-fires
fnblock.js:265, 276 — MATCHESTYPES / DESCRIBEOBSERVED are the only SHOUTY_CASE functions in the group
fnblock.js:243 — containsstyleaccess returns a boolean/function union from trampoline(pass3)(0)
fnblock.js:488 — empty catch swallows the console.warn failure path
fnblock.js:505 — 22-name builtin allow-list as one inline array literal
layoutdirectives.js:95 — `between` parsed but never emitted; dpbetween only sets target1/target2 which no emitter reads
layoutdirectives.js:307-308 — generatecssfromdirectives accepts breakpointmap and elementid and reads neither; :314 filters out every d.breakpoint
layoutdirectives.js:passim — dpscreencorner sets d.corner while dpanchor sets d.mycorner/d.targetcorner
mailboxconfig.js:60-80 — two 10-line twins differing by one string literal
mailboxconfig.js:25-31 — MAILBOXCONFIG frozen but the effective config lives on window, so "frozen" misleads
mailboxconfig.js:53, 55 — mailboxresolve rejects 0, so a legitimate 0 override is indistinguishable from unset
parser.js:171-208, 224-232, 250-357, 363-507 — orphaned tentative-kind layer + buffer parsers + kinds (~250 lines), nothing iterates kinds or calls findkind
parser.js:434-443 — parsejsonfrombuffer is last in the kind table, so it could never win even if driven
parser.js:131-133 — withscope defined and never called
parser.js:942 — '>>>= ' entry can never be produced (see tokenscanner ordering defect)
parser.js:685 / 795 — parsevariabledeclaration's consumesemicolon also consumes the ';' parseforstatement expects; works only because callers check nextis(';')
parser.js:939, 951 — assertparserstate called with state.index as a no-op validation
tokenscanner.js:96 vs 102 — punctuator ordering defect: ['>>>'] precedes ['>>>='], so >>>= always tokenizes as >>> + =
tokenscanner.js:243-255 — scannumber accepts '_' and '.' anywhere; no exponent/hex/binary/octal/BigInt support
tokenscanner.js:303-306 — skipidentifier is plain recursion while every other loop is trampolined
tokenscanner.js:339, 348 — one unterminated literal throws and aborts the whole scan
tokenscanner.js:382 — eof token carries no kind (saved only by guard order in parser.js:969-972)
pipelinecompiler.js — whole file dead: absent from the manifest, wrong message API, superseded on all 27 names
pipelinecompiler.js:199-201 — scheduleexecution is a pure no-op (`return p`) that call site 176 depends on
pipelinecompiler.js:179-196 / 170 — insertchildbytoken rebuilds the tree and detects "not found" by reference equality
pipelinecompilers.js:299-315 — MATCHESTYPES / DESCRIBEOBSERVED not called anywhere and not in manifest provides
pipelinecompilers.js:186-188 — scheduleexecution no-op, same as the orphan
pipelinecompilers.js:137-186 — execappend→insertchildbytoken→scheduleexecution: three hops with a by-reference not-found sentinel
pipelineorchestration.js:397-409 — runloop increments loopcount and never uses it; an infinite predicate builds an unbounded promise chain
pipelineorchestration.js:423, 458 — stagetoken = {CANCELLED:false} written and never read
pipelineorchestration.js:377-392 — async branch swallows errors with logwarn only
pipelineorchestration.js:117 — processelement accepts dnaconstants and ignores it; every call site passes {}
pipelineorchestration.js:546-547 — run mutates its input (p.env = finalenv)
pipelineorchestration.js:72-74 — loadscriptwithwitness returns undefined when provides is empty, skipping the witness silently
pipelineorchestration.js:321-325 — any predicate throw becomes 'abort'
pipelinediagnostics.js:1-69 — setaccent is a rendering verb in a "diagnostics" slice, fire-and-forget, returns nothing
pipelinediagnostics.js:109, 111, 113 — palette hex #f59e0b hard-coded three times instead of using the accent machinery
pipelinediagnostics.js:161-163 — roster walk stops at PIPELINE, so nested pipeline elements are never enumerated
stylizerutilities.js:191 — parseshorthandlengths' third parameter named stylizercore shadows the global; called as a plain method it throws
stylizerutilities.js:25-30 — scannumberend is un-trampolined recursion
stylizerutilities.js:206 — stylizercore mutated after creation despite the freeze-everything style
stylizerutilities.js:120-141 — bare "10" yields unit '' → factor 1; a number input returns unchanged; % semantics vary by call site
stylizerutilities.js:147, 172, 175 — magic numbers 960 / 1024 duplicated
theory.js:passim — 4-space indentation, the only such file in the group/repo
theory.js:190-191 — scored.reduce(pickbetter, null) safe only because 167-169 throws on an empty list
theory.js:162-179 — O(theories x witnesses) leaf evaluation, no memoisation
theory.js:93 — witness weights validated >0 and finite with no upper bound or normalisation
writertransformers.js:269-279 — popmatching truncates the stack at matchidx, discarding unclosed elements with no diagnostic
writertransformers.js:203-220 — wtfindrawtextclose searches a lowercased copy and terminates raw text on any "</tag" (classic raw-text bug)
writertransformers.js:834, 842 — n.__wtselected marker leaks into the output tree if wtrunruleonnodes throws between the two
writertransformers.js:761, 667 — childStats recomputed per node per rule pass (O(rules x n^2))
writertransformers.js:18-27 — wttrampoline's fallback is plain recursion, so it is not stack-safe
writertransformers.js:799, 801-805 — wtstepnodes uses Array.isArray while every other site uses wtisarray; descendants has no visited set
writertransformers.js:717, 729, 728 — WRITERTRANSFORMERSETREF.current reassigned directly; resetwritertransformerset bypasses validation
writertransformers.js:336-341 — wtserializeattr emits k="v" with no escaping of " or &
txcanonical.js:79-122 — iscanonicalnode unreferenced inside the group (second, stricter validator beside the live one)
txcanonical.js:238-242 — txcanonicalwhy exists only as a legacy alias for txistree
txcanonical.js:157-191 — txjsonplainwhy allocates per failure with five manual seen.pop() early returns
txconvert.js:25-29 — txconvertdeep dead (no caller)
txconvert.js:15-17 — txshapecanon = JSON.stringify is key-order sensitive, so a converged tree can burn all 8 passes
txconvert.js:46-80 — envelope asymmetry: refusal has no `applied` key, success has no `ok` key
txconvert.js:85-109 — txsettle silently substitutes TXDEFAULTRULES when rules is empty
txdetect.js:8 — TXFORMATS never read; 'canonical' is returned as a literal at 94
txdetect.js:106 — txismembertext admits md and json but not html, while txinputkind claims html-text (vocabularies not reconcilable)
txdetect.js:44 — txlookshtml accepts only <[A-Za-z/!], so <?xml is not html while <!x is
txentry.js:535-548 — txnode (the parser entry point) lives here, not in txnode.js
txentry.js:82-237 — three copies of the same scanner (~60 lines)
txentry.js:289-328 — txclassifyvalue guard < 64 silently truncates a longer document stream
txentry.js:343-356, 550-580 — txmdtoTree and txcanonicalmap unreachable inside G6 (~45 lines) and duplicate live code
txentry.js:461-482 — txattrsat's two continue paths depend on k having advanced; invariant unstated
txnode.js:1-95 — no header comment explaining why the primitives live here while txnode() lives in txentry.js
txnode.js:1-4 — TXBLOCKS is a hard-coded 14-name allowlist that drifts against the blocks directory
txnode.js:8 — txregister hard-depends on registerframeworkblock being defined at load
txprojection.js:208-274 — recordfromtree is the group's largest function (67) and carries 8 separate refusal return sites
txprojection.js:174-198 — mergeyjrules and txtmergerules are two implementations of one documented merge rule
txtransformset.js:81-90 — txtcommandsfromrules drops every rule property except op and args, so mintextlen cannot reach the command
txtransformset.js:78-80, 86 — the '>' boundary is documented and implemented twice
txtransformset.js:3-4 vs 11-36 — header lists 7 rule names but the table has 8 (payloadline absent from the header)
txtypes.js:56 — top-level txregister call hides a load-order dependency (throws if txnode.js has not run)
txtypes.js:31-37 — rule-table validator requires rule.effect but TXDEFAULTRULES has no effect field, so validating the real set fails
txtypes.js:3-9 — txtypeschema's carries/items words are read by nothing except txtypecheck's discriminator
```

## REPORT.GAPS

```
G4 — none: 3650/3650 lines read, all ten files whole, "No file was skipped; nothing is unread."
G4 — colourutils.js clamp: "external callers unverified" (in-file deadness only is asserted).
G4 — manifest reachability of blockcompiler.js / blockcompilers.js: n/s (G4 never mentions the boot manifest).
G4 — §12 count inconsistency: heading says "(7)", then "(That is 8 counting createlayoutdirectives and callwithstack)";
     9 function names are actually listed. Count carried in this sheet is the enumerated 9, not the label.
G5 — not read (out of group, referenced by name only): fnblock.js, blockcompilers.js, colorutils.js, callwithstack.js,
     closureconsolidator.js, contract.js, layoutdirectives.js, mailboxconfig.js, domqueryconstants.js, tuning/*,
     definitions/*, messagetypes.js, verbosity.js, typesystem.js, utils.js, js/actors/*, js/nodes/*, js/blocks/*.
G5 — out-of-group claims are limited to manifest provides rows plus call sites visible in the two extra files read whole
     (bootloader.js 378, factory/blockcompiler.js 149).
G5 — "dead / unreachable" for parser.js:kinds and its layer is asserted within the group only; a consumer in an unread
     file cannot be excluded, though no manifest row claims it.
G5 — G6/G4 relationship: G5 records that blockcompilers.js is 61,382 B but does not enumerate its declarations.
G6 — none: 7/7 files read whole, 1693 lines, "No file truncated, nothing unread."
G6 — group-level "Comment hygiene: 43 runs" disagrees with its own per-file counts (13+4+3+13+0+10+3+0 = 46).
G6 — mergeyjrules / txtmergerules reachability: neither is called inside G6; both are called "exported for the blocks
     layer" and reachable externally — the external callers themselves were not read.
G6 — no mapping table is stated between txdetect's and txinputkind's vocabularies; the report says only that they are
     "not reconcilable by inspection".
```
