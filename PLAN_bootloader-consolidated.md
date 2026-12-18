# PLAN — bootloader-consolidated

BLUEPRINTS artefact for BLUEPRINT-EXECUTION-CYCLE.
Frozen source proposals: ANALYSIS.md C1-C5 (REASONER CLEAN 40/40 PROVEN). No semantic reinterpretation; operations reference frozen proposal text.

## 1 COMPLETE AFFECTED-FILE ROSTER AND FILE-CYCLE ORDER

| cycle | file | proposals | target sections/ranges | plan operation ids |
|---|---|---|---|---|
| 01 | js/bootloader.js | C1 | 616-640 replace; append IIFE bootapplication | PLAN-C1/BOOT/1 |
| 02 | ../../astro/frontend/index.html | C2 | 20-28 replace | PLAN-C2/INDEX/1 |
| 03 | ../../astro/frontend/appinit.js | C2 | whole-file deletion (explicit decision in C2; index consumer removed cycle 02) | PLAN-C2/APPINIT/1 |
| 04 | js/factory/blockcompiler.js | C4, C3 | blocktypes 18-31 add fnencapsulation; compileblock 149-177 wrap seam | PLAN-C4/BLOCKCOMPILER/1; PLAN-C3/BLOCKCOMPILER/1 |
| 05 | js/factory/fnblock.js | C4, C3 | analyzer alias 568-583; compilefnblock 589-623 raw | PLAN-C4/FNBLOCK/1; PLAN-C3/FNBLOCK/1 |
| 06 | js/factory/blockcompilersblocks.js | C4, C3 | nested declarations/entry inside createblockcompilers; remove manual wraps at listed compiler bodies | PLAN-C4/BLOCKS/1; PLAN-C3/BLOCKS/1 |
| 07 | js/factory/blockcompilers.js | C3 | compilehttpblock 362; compileloaderblock 475 raw | PLAN-C3/BASE/1 |
| 08 | js/factory/blockcompilerscontainers.js | C3 | CONTAINERCOMPILER 177-181 raw + kind | PLAN-C3/CONTAINERS/1 |
| 09 | js/factory/blockcompilersanimation.js | C3 | compileanimationblock 336-363 raw + kind | PLAN-C3/ANIMATION/1 |
| 10 | js/factory/blockcompilerslayout.js | C3 | 116-139 raw | PLAN-C3/LAYOUT/1 |
| 11 | js/factory/blockcompilersascii.js | C3 | 110-140 raw | PLAN-C3/ASCII/1 |
| 12 | js/factory/blockcompilerslegibility.js | C3 | 131-146 raw | PLAN-C3/LEGIBILITY/1 |
| 13 | js/factory/blockcompilerstriggers.js | C3 | 82-91 five sync markers | PLAN-C3/TRIGGERS/1 |
| 14 | js/typesystem.js | C4 | whitelist 324-331; explicit contract 406-433 | PLAN-C4/TYPESYSTEM/1 |
| 15 | docs/DEV-BOOTSTRAP.md | C5 | 13-65 update | PLAN-C5/BOOTDOC/1 |
| 16 | docs/USER-APP-GUIDE.md | C5 | 9-130,132-310 update + §9.6 | PLAN-C5/USERDOC/1 |
| 17 | docs/DEV-COMPILERS.md | C5 | 3-18,339-361 update | PLAN-C5/COMPILERDOC/1 |
| 18 | docs/DEV-LANGUAGE.md | C5 | 431-631 update | PLAN-C5/LANGUAGEDOC/1 |

Dependency/order: consumer last; bootloader cycle 01 before host cycles 02-03; compiler core 04-06 before extension/type/docs; all earlier cycles close before later file opens. No merges into later roster targets.

## 2 PROPOSAL → FILE / FILE → PROPOSAL MAPPING

| proposal | files |
|---|---|
| C1 | js/bootloader.js |
| C2 | ../../astro/frontend/index.html; ../../astro/frontend/appinit.js (delete) |
| C3 | js/factory/blockcompiler.js; js/factory/fnblock.js; js/factory/blockcompilersblocks.js; js/factory/blockcompilers.js; js/factory/blockcompilerscontainers.js; js/factory/blockcompilersanimation.js; js/factory/blockcompilerslayout.js; js/factory/blockcompilersascii.js; js/factory/blockcompilerslegibility.js; js/factory/blockcompilerstriggers.js |
| C4 | js/factory/blockcompiler.js; js/factory/fnblock.js; js/factory/blockcompilersblocks.js; js/typesystem.js |
| C5 | docs/DEV-BOOTSTRAP.md; docs/USER-APP-GUIDE.md; docs/DEV-COMPILERS.md; docs/DEV-LANGUAGE.md |

## 3 PER-FILE REQUIREMENTS TABLES

### 01 js/bootloader.js — C1
- proposal: C1 (frozen ANALYSIS.md C1, all AC-C1.1..6)
- file: js/bootloader.js, plan-time 640 lines (sha recorded at open)
- sections/ranges: 616-640 replace only; append nested implementation within same replacement
- must declare: top-level `var bootapplication` exactly once; nested helpers inside IIFE; local `MAILBOXDEFAULTS` inside bootpipeline; `bootpipeline` preserved
- must not: `BOOTLOADERMAILBOXCONFIG` declaration; top-level new helper declarations; `for (`, `while (`, `forEach`, regex literal, `RegExp`, `class`, `this`, `data-`; `window` writes; >1000 lines
- invariants: manifest/gates lines 1-615 unchanged; exact failure/validation message strings from C1; mailbox order defaults→legacy→explicit before mailactor; `apiconfig`→`baseenv.apicfg` with legacy fallback
- gates: G1 SHA/pre-slice 616-640 byte-exact, G2 node --check, G3 declaration inventory delta exactly `{var bootapplication}` (plus inside-function locals not top-level), G4 terminated-token gate (`wrapcompiledfn` etc not relevant; check `bootapplication` top-level, absence forbidden tokens, line ceiling), suite N/A
- exit condition: staged JS parses, all C1 AC checks pass, single mv, ledger row

### 02 ../../astro/frontend/index.html — C2
- proposal: C2 AC-C2.1..4
- file: 30 lines
- sections: 20-28 replace
- must declare: exactly one `bootapplication({` call; keys rootpipelinefile, rootpipelineinitname, rootpipelineprobename, frontmodules, apiconfig, label; exact URLs
- must not: `window.pipelinesbase`, `window.__API_CONFIG__`, `appinit.js` script, `window.` token, variables/functions, other calls
- invariants: head/style/body #bootloader/#approot preserved; bootloader script precedes inline script
- gates G1-G4 + line ceiling; syntax gate structure (html balanced script tags) and no node parser (recorded N/A reason)
- exit: descriptor exact, ledger row

### 03 ../../astro/frontend/appinit.js — C2 deletion
- proposal: C2 AC-C2.1; explicit deletion decision recorded in ANALYSIS C2; precondition: index.html cycle 02 closed with no reference to appinit.js.
- action: whole-file removal via instruction bash file precheck SHA then `rm -f`; verify absent; line count 262→0/removed.
- must not: leave residue or alter any other file.
- gates: G1 SHA, existence precondition, postcondition `[ ! -e ]`; ledger row.

### 04 js/factory/blockcompiler.js — C4 + C3
- proposal C4 blocktypes 18-31; C3 compileblock 149-177
- must declare: blocktypes literal key `fnencapsulation`; `compileblock` seam with sync guard, error string, kind override, single wrap
- must not: new top-level declarations; loops/regex/OOP; alter strictrefonly/ref/blockio logic
- gates: G1 slices for both spans; G2 node --check; G3 inventory unchanged; G4 terminated tokens `fnencapsulation` count 1, `compiler.sync === true` count 1, `[compileblock] compiler "` count 1, `return wrapcompiledfn(compiled, kind, block.id);` count 1, line ceiling
- exit: parse + checks green

### 05 js/factory/fnblock.js — C4 + C3
- proposal C4 analyzer alias 568-583; C3 compilefnblock 589-623 raw
- must: analyzer alias `analyzers[blocktypes.fnencapsulation] = analyzers[blocktypes.fn];`; compilefnblock returns raw function no callwithstack
- must not: manual callwithstack in compilefnblock; new top-level declarations; loops/regex/OOP
- gates G1-G4: `callwithstack` count 0 in file, alias count 1, `blockfn.id = id` preserved, node --check, inventory same, line ceiling

### 06 js/factory/blockcompilersblocks.js — C4 + C3
- proposal C4 nested declarations/entry inside createblockcompilers; C3 remove manual wraps in existing compilers (writer, canonical, io, domquery, crypto, wait, executionquery, captureerror, theory, assertion)
- must: nested `compilefnencapsulationblock`, `makefncapsulecallable` and local recursive helpers inside createblockcompilers; `compilers[blocktypes.fnencapsulation] =` entry; raw returns; `wrapcompiledfn` exactly once in file inside nested makefncapsulecallable
- must not: new top-level declarations; `callwithstack` in this file 0; regex/OOP/loops in new code; JSON.parse/stringify; uppercase capsule keys
- gates G1-G4: node --check; inventory same; wrap/callwithstack token counts; exact capsule/error strings; line ceiling

### 07 js/factory/blockcompilers.js — C3
- proposal C3 compilehttpblock 362, compileloaderblock 475 raw
- must: return innerfn at both; keep `buildproperties`/`buildblockproperties` unchanged
- must not: new top-level; wrapcompiledfn in file 0; regex/OOP/loops in edits
- gates G1-G4 node --check, inventory same, wrapcompiledfn 0, line ceiling

### 08-12 extension compilers — C3
- containers: raw return + `raw.kind = KIND`; animation: `innerfn.kind = 'animation'; return innerfn`; layout/ascii/legibility raw return innerfn
- must not: wrapcompiledfn remains 0 in each after edit; new top-level; loops/regex/OOP
- gates G1-G4 node --check, inventory same, token counts, line ceiling

### 13 triggers — C3
- insert five `.sync = true;` lines before registrations; bodies synchronous
- gates G1-G4 node --check, inventory same, `.sync = true` count 5, wrapcompiledfn/callwithstack 0, line ceiling

### 14 typesystem.js — C4
- whitelist add 'fnencapsulation'; explicit contract condition adds block.type === 'fnencapsulation'
- must not: new top-level declarations; break other vocabulary entries
- gates G1-G4: node --check; type token count, condition present; inventory same; line ceiling

### 15-18 docs — C5
- update four docs per C5; preserve markdown structure; new §9.6 USER-APP-GUIDE; no code changes; no stale line-range citations to changed regions
- gates: structure (headings/anchors intact), content checks (exact required strings/absence old advice), line ceiling, cross-reference paths/symbols resolve by reading

## 4 INSTRUCTION GROUPS

One atomic instruction per file (disjoint operations inside one precheck/stage/mv transaction per template and materialization-modes §3.5 when PLAN declares combined subtask):
- INS-01 bootloader.js PLAN-C1/BOOT/1
- INS-02 index.html PLAN-C2/INDEX/1
- INS-03 appinit.js deletion PLAN-C2/APPINIT/1
- INS-04 blockcompiler.js PLAN-C4/BLOCKCOMPILER/1 + PLAN-C3/BLOCKCOMPILER/1
- INS-05 fnblock.js PLAN-C4/FNBLOCK/1 + PLAN-C3/FNBLOCK/1
- INS-06 blockcompilersblocks.js PLAN-C4/BLOCKS/1 + PLAN-C3/BLOCKS/1
- INS-07 blockcompilers.js PLAN-C3/BASE/1
- INS-08 containers PLAN-C3/CONTAINERS/1
- INS-09 animation PLAN-C3/ANIMATION/1
- INS-10 layout PLAN-C3/LAYOUT/1
- INS-11 ascii PLAN-C3/ASCII/1
- INS-12 legibility PLAN-C3/LEGIBILITY/1
- INS-13 triggers PLAN-C3/TRIGGERS/1
- INS-14 typesystem PLAN-C4/TYPESYSTEM/1
- INS-15 DEV-BOOTSTRAP PLAN-C5/BOOTDOC/1
- INS-16 USER-APP-GUIDE PLAN-C5/USERDOC/1
- INS-17 DEV-COMPILERS PLAN-C5/COMPILERDOC/1
- INS-18 DEV-LANGUAGE PLAN-C5/LANGUAGEDOC/1

Every instruction cites its PLAN_REF and carries requirement row (proposal/task/subtask/invariants/gates); any source condition recorded in ledger row with file and span.

## 5 FILE-LEVEL VERIFICATION GATES

Per file, inside its instruction bash file before single mv:
- G1 correctness: SHA256 precheck of current file; exact expected slices by line with `awk` + `cmp -s` against expected bytes; postcheck exact inserted literals.
- G2 syntax: `node --check` on staged `.js` path for JS; for HTML/docs structure check (tag/heading counts and required strings) with reason recorded.
- G3 dataflow: top-level declaration inventory name+kind extracted from line-start `function `/`var ` via `awk` (no regex), sorted `LC_ALL=C`, compared before/after; expected delta named per file.
- G4 contract: terminated-token counts via `grep -oF ... | awk 'END{print NR+0}'` or exact-line comparisons folded into the script; expected deltas named; line ceiling <=1000 for code files; forbidden tokens absent where required.
- G5 suite: no independent project verifier exists in the repo root; recorded NOT RUN with reason after each closed file.

## 6 FINAL CROSS-FILE VERIFICATION PLAN

After cycle 18: verify all 18 ledger rows present with exit 0; verify roster files line/sha recorded; verify no `appinit.js`; verify `window.pipelinesbase`/`window.__API_CONFIG__` absent from astro index; verify `wrapcompiledfn` occurrences: 1 in blockcompilersblocks.js and 0 in blockcompilers.js/fnblock.js/extensions/triggers; `callwithstack` 0 in fnblock/blockcompilersblocks; `fnencapsulation` present in blockcompiler/fnblock/blockcompilersblocks/typesystem; trigger `.sync = true` x5; docs updated; frozen semantic hashes unchanged via `sha256sum -c -` over FREEZE hashes; write closing trace/ledger and report.
