# TRACE — animation blocks, execution

One section per file cycle. A file is closed only when its complete resulting string is on disk and its
gates are green; the complete string is the file itself, named here with its measured identity.

## FILE 1 — `js/factory/motionvocabulary.js` (NEW)

```
ORIGINAL     absent
OPERATIONS   O1 frozen tables (9)
             O2 membership + capability predicates (4)
             O3 pure math (10)
             O4 AST constructors (4 of 5; ASTTIMELINE authored in O5)
             O5 MOTIONDESUGAR + ASTTIMELINE
RESULT       10 458 bytes · 309 lines · 30 top-level declarations
GATES        1 correctness  PASS  (write verified against on-disk content)
             2 syntax       PASS  (node --check: SYNTAX_OK)
             3 dataflow    PASS  (30 declarations in the order recorded in LEDGER rows)
             4 contract    PASS with D-1 (provides 30, predicted 17; consumes 0; 0 callers)
             5 suite        decided statically per CYCLE §5 — this tree has no runner: `node --check` green,
                            no `transition`/`@keyframes`/`<style>` literal, every consumed global provided
STATUS       CLOSED
```

The complete resulting file string is `js/factory/motionvocabulary.js` as it stands at this close; it is
not reproduced here because the artefact and the file would then be two strings that can drift, and the
gate that matters (byte identity) is the write verification recorded above.

## FILE 1 — amendment (D-2) and the voided instruments

```
D-2  mechanical  js/factory/motionvocabulary.js:63  MOTIONCOMMANDSPEC.FRAMES.accumulable was false
     while P20 makes every the frame period and MOTIONACCUMULABLE gates every  → path EXECUTION
     (a value mis-transcribed from P20(a)); recovery: that one line re-run, gates re-run
     RESULT  line 63 now accumulable: true · node --check SYNTAX_OK · file unchanged in size class
```

The close of file 1 recorded its line count and its declaration inventory from `wc -l` and two `awk`
scans. The reading discipline bars `grep`, `sed`, `wc` and every "how many" scan in BLUEPRINTS,
INSTRUCTIONS and EXECUTION; those three rows are therefore **VOID as instruments**, and the values were
re-derived by reading `js/factory/motionvocabulary.js` whole (309 lines; 9 tables then 21 functions — the
same numbers, now with a read behind them). `node --check` and `read_file`'s `total_lines` are the only
count-bearing instruments used from this point in the cycle.

## FILE 2 — `js/factory/motionlanguage.js` (NEW)

```
ORIGINAL     absent
OPERATIONS   O1 diagnostic union (MOTIONFAIL, MOTIONPASS)
             O2 stamp descent (MOTIONISDIGIT, MOTIONSCAN, MOTIONREADHMSAT, MOTIONREADHMS,
                MOTIONREADOFFSET, MOTIONREADISO, MOTIONREADSTAMP) — character scan, no regex, no Date.parse
             O3 value descent (MOTIONREADORIGIN, MOTIONREADNUMERIC, MOTIONREADCMD, MOTIONREADROUTE,
                MOTIONREADSTATE, MOTIONREADSTART)
             O4 normalise (MOTIONABSOLUTETIMES, MOTIONEXPANDROUTES) and checks (MOTIONCHECKROUTES,
                MOTIONCHECKTARGETS)
             O5 freeze (MOTIONFREEZEMOTION, ASTNATIVEMOTION) and the entry ANIMATIONCOMPILEMOTION
RESULT       19 636 bytes · 465 lines (budget 900) · 22 top-level declarations
GATES        1 correctness  PASS  (write verified; both files `node --check` SYNTAX_OK)
             2 syntax       PASS
             3 dataflow    PASS by reading — 22 declarations in source order, appended after file 1's 30
             4 contract    PASS — consumes 14 names, all provided by file 1 and none undefined;
                            provides 22 names, 0 callers yet (file 3 is the predicted caller)
             5 suite        decided statically per CYCLE §5 — `node --check` green on both code files, no CSS
                            timing literal in either, every consumed name provided by file 1
STATUS       CLOSED
```

## FILES 3-14 — closes

```
FILE 3  js/factory/blockcompilersanimation.js      14 190 B · 233 lines · sha 5425dcb0…786b · node --check OK
        audits: correctness PASS · dataflow 17 declarations · contract consumes 12, provides 17 (D-6 on the
        predicted 15) · conventions verified against blockcompilersascii.js (wrapcompiledfn, wrapblockresult,
        registerblockcompilerextension, sendandawait, CONTAINERRESOLVEPROPERTY)
FILE 4  js/actors/renderactorhandleranimation.js   15 144 B · 421 lines · sha 1db20286…7661 · node --check OK
        protocol learned from renderactorhandlertheme.js: messagetype → REGISTERMESSAGETYPE →
        RENDERHANDLER_<NAME>(ENV, ARGS) → REGISTERACTORMESSAGE('RENDERACTOR', TYPE, FN)
FILE 5  js/messageregistry.js     MESSAGETYPES += MODALANIMATE, PANEANIMATE     sha 9a386a6d…2130
FILE 6  js/actors/renderactor.js  RENDERACTORNAMES += both names               sha 77ffdc91…1112
FILE 7  js/actors/renderactorrelayout.js  RELAYOUTTRIGGERTYPES += both         sha eb963271…13e6
FILE 8  js/bootloader.js  manifest 67 → 71 entries (handler, vocabulary, language, compilers);
        RENDERACTOR owner types += MODALANIMATE, PANEANIMATE                  sha ee387cf8…6caa
FILE 9  docs/ANIMATION-BLOCKS.md  new page, 11 sections, 10 600 B              sha f3b6d075…b5ea
FILES 10-14  docs index row; PIPELINE-AUTHORING §10; DOMQUERY-COMMANDS §11; BLOCK-DISCIPLINE §8;
        framework-dev-ref internal construction
GATE 5  decided statically for every file: syntax on all eight code files, every consumed global provided
        by an earlier manifest entry, no transition/@keyframes/<style> in either new code file
```

## CYCLE COMPLETE

Every row of `PLAN_ANIMATION_BLOCKS.md` §1 is closed: four new files, four in-place rows, six documents.
`CYCLE_animation.md` §7 is empty and §8 has no next act. This is HALT 3 — all tasks complete — and the
only halt this run reached.
