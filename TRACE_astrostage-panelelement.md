# TRACE — astrostage-panelelement

Per file: the instruction, its span, the gates as they ran, the complete resulting state. A modified section
verified is not a file cycle complete; the row closes only with the numbers below.

---

## T1 — `js/factory/pipelinecompilers.js`

INSTRUCTION I-1.1 · proposal P1 · subtask T1.1 · span 389-391 · one substitution
EXECUTOR agent (task-0, deleg_2c071be1) applied the patch; the parent re-ran every gate afterwards. The child's
report is an input: the numbers below are the parent's.

### Gate 1 — correctness (parent)

Span identity was established before the write by the instruction (the three lines with 8 leading spaces were cut
from a read taken in INSTRUCTIONS mode and compared by the executor against the file as it stood). After the
write the parent read `:386-417` whole and compared the resulting region against I-1.1's REPLACEMENT
line by line: 23 lines, identical including indentation, string concatenation, and the absence of comments.

```
389  var outputkeys = Object.keys(blockoutputs || {});
390  var iscarrier = (result !== null && typeof result === 'object' && !Array.isArray(result));
391  var carrierkind = (result === null) ? 'null' : (Array.isArray(result) ? 'array' : typeof result);
392  if (outputkeys.length > 0 && iscarrier !== true) {
393    var carriererr = new Error('block "' + elementid + '" declared outputs [' +
394      outputkeys.join(', ') + '] but returned ' + carrierkind);
395    carriererr.diagnostic = {
396      KIND: 'output-carrier-not-object',
397      ELEMENTID: elementid,
398      DECLARED: outputkeys.slice(),
399      OBSERVED: carrierkind
400    };
401    throw carriererr;
402  }
403  var carriershape = (iscarrier === true && outputkeys.length === 1 &&
404    result[outputkeys[0]] === undefined)
405    ? wrapblockresult(result, { outputs: blockoutputs })
406    : result;
407  var demandkeys = outputkeys.filter(function(k) {
408    return iscarrier === true && carriershape[k] !== undefined;
409  });
410  var mapped = mapoutputs(carriershape, demandkeys);
411  Object.keys(mapped).forEach(function(k) { execenv[k] = mapped[k]; });
```

`mapoutputs(result, outputkeys)` — the replaced call — occurs zero times in the file (gate 4 census plus the
parent's read of the region: the only `mapoutputs` call is `:410`).

### Gate 2 — syntax

```
$ node --check js/factory/pipelinecompilers.js
syntax_exit=0
```

### Gate 3 — dataflow (declaration inventory)

```
$ awk '/^(function|var) /{n++} END{print "decls="n}' js/factory/pipelinecompilers.js
decls=27          (baseline 27 — unchanged)
```
The six introduced names (`iscarrier`, `carrierkind`, `carriererr`, `carriershape`, `demandkeys`, and the
`carriererr.diagnostic` fields) are function-local; the verifier agent independently recorded each declared exactly
once and none at top level. All 27 top-level declarations remain `function` declarations.

### Gate 4 — contract (terminated-token census)

```
            before  after  predicted
mapoutputs(      1      1   1  (same count, new arguments)
wrapblockresult( 0      1   1  (+1 — the facility this seam now uses)
createpersistentelementwrapper( 1  1  1
no-regex  '\.replace(|RegExp|/^'  0  0  0
```
Delta matches the prediction for all three names. `wrapblockresult` is provided by
`js/factory/blockcompilers.js:130` and advertised by row `js/bootloader.js:291-295`; the read is inside
`wrapper(env)`, so it is a run-time read and creates no load-order edge (invariant I-P1-4 — class-B gate B3
confirms it at boot).

### Gate 5 — suite

NOT YET VERIFIED. There is no in-tree verifier and no `package.json` (`ls *.py package.json verify*` printed
nothing at cycle open). The cross-file instrument available to this task is the boot: class-B gate B4, operator-run,
frontend unmodified, the stage containing `astrostage` must advance.

### File state after T1

```
lines  421 → 441      bytes 14482 → 15498
sha256 0bf1787f… → 8151aafc88c6d007591d1e4ee501a9df3df970a4a3188d2f9c980cbf67b0e737
```

### Deviations (recorded, not halts)

```
D-1  plan-level: the frozen P2 anchor said "after :121"; §7's paragraph runs to :123. Resolved at INSTRUCTIONS
     time by anchoring on the paragraph's last line. Carried to T2.1.
D-2  estimate: PLAN and I-1.1 budgeted the replacement at 20 lines ("3 lines → 20"); it materialised at 23, so the
     file closed at 441 rather than an estimated 438. The literal is the frozen one; only the arithmetic moved.
D-3  the executor agent ran `git status --porcelain` while checking its own footprint. Nothing in the tree was
     changed by that command and no git operation was performed on the repository; recorded because the standing
     rule for this tree forbids git use, and the child was not briefed on it.
```

### Invariants checked

```
I-P1-1  value written at :411 is `mapped`, built by mapoutputs from a fresh accumulator — no undeclared key
I-P1-2  `outputkeys[0]` and `demandkeys` are the declaration's own strings; no case conversion in the region
I-P1-3  `:413 return result;` — the resolved value is the carrier, untouched
I-P1-4  run-time read of wrapblockresult only (above)
I-P1-5  the caught-timeout arm at :425-434 is byte-identical to the pre-change text (verifier compared it)
I-P1-6  the refusal guard fires only when `outputkeys.length > 0 && iscarrier !== true`; every carrier that binds
        today still binds (rows 1,2,3,6 of the frozen decision table)
```

---

## T2 — `docs/PIPELINE-AUTHORING.md`

INSTRUCTION I-2.1 · proposal P2 · subtask T2.1 · anchor §7's declared-output paragraph, inserted after `:123`
EXECUTOR agent (deleg_eff5a52c) applied the patch; the parent re-ran every gate afterwards.

### Gate 1 — correctness (parent)

The instruction's EXPECTED text (`:119-123`) was cut from a read taken in INSTRUCTIONS mode; the executor's
precondition checked 175 lines and `cf832269…` before writing. After the write the parent read `:112-143` whole:
`:119-123` are unchanged, `:124` is blank, `:125-133` are the new paragraph, `:134` is blank, `:135` is `## 8. Style`.
The paragraph matches I-2.1's REPLACEMENT line for line.

```
125  A block that declares exactly one output may return that value directly: the seam
126  binds the whole return value under the declared key, the same way a PIPELINE
127  element binds its child pipeline's env. A block that declares several outputs must
128  return them as an object keyed by the declared names, and a declared key the return
129  value does not carry is not bound — it is absent from the env, and a block that
130  reads it as an input fails at that block with `[BLOCK_INPUT_UNDEFINED]` naming the
131  input, not at the producer. A return value that cannot carry outputs at all — a
132  primitive, `null`, or an array — is refused at the seam with an
133  `output-carrier-not-object` diagnostic naming the element and its declared keys.
```

### Gate 2 — structure (this file's syntax gate)

```
headings 14 → 14        ('^#' count; heading set unchanged — J2)
fences    2 →  2        (both pre-existing in §3/§11; none inserted — J1)
'## 8. Style' at 135    (was 125: shifted by exactly the 10 inserted lines)
```
No table row added; the paragraph is prose between two paragraphs, so no table is ended by it.

### Gate 3 — cross-reference

§8 immediately follows the inserted paragraph, and §9 still follows §8 (`:141`). Section order intact.

### Gate 4 — symbol resolution (the contract gate for a document)

```
wrapblockresult              js/factory/blockcompilers.js:130   (advertised, bootloader.js:294)
[BLOCK_INPUT_UNDEFINED]      js/factory/fnblock.js:336
output-carrier-not-object    js/factory/pipelinecompilers.js:396  ← created by T1 in this cycle
```
All three resolve. This closes class-B gate B5 and the frozen obligation V5O that was `UNDECIDABLE` in REASONER:
the document names a KIND the code raises, and the code raises it in the landed file.

### Gate 5 — suite

NOT YET VERIFIED, same reason as T1: no in-tree verifier exists. The document's remaining check is B4, the boot.

### File state after T2

```
lines  175 → 185        bytes 9187 → 9908
sha256 cf832269… → c47505fa6d4869a290e8243f56fb7428084a7ce09a35d803522d643c1b75e21c
```

### Deviations (recorded, not halts)

```
D-4  estimate: I-2.1 budgeted the insertion at +7 lines (→ 182). It materialised at +10 (→ 185): the paragraph is
     nine text lines plus the separator blank. The literal is the frozen one; only the arithmetic moved.
D-5  briefing: the executor was told to expect a fence count of 0; the file has carried two fences since before
     this cycle. It reported the mismatch and left them alone, which is the correct disposition — J1 forbids
     *inserting* a fence, not their presence. No file was touched on account of it.
```

---

## CYCLE CLOSE

```
FILES        2 of 2 closed
INSTRUCTIONS 2 of 2 applied, exit 0
GATES        1-4 green on both files; gate 5 NOT YET VERIFIED on both (no in-tree verifier)
DEVIATIONS   D-1 (anchor), D-2 (line estimate), D-3 (child ran git status), D-4 (line estimate), D-5 (brief),
             D-6 (this file: appending the T2 section re-emitted the invariants block's closing fence, leaving
             one orphan at EOF; repaired in the same iteration by removing the orphan — 205 → 204 lines)
             — all recorded, none a halt, none leaving a half-applied file
OUTSTANDING  B4 — the boot: frontend unmodified, consumer unmodified, the stage containing `astrostage` must
             advance past it. Operator-run; this cycle has no browser instrument.
```

`ModifiedSectionsVerified ≠ FileCycleComplete` is discharged the other way here: both files were read whole after
their writes, the census and inventory agree with the baselines, and the one cross-file fact (`wrapblockresult`
resolving at run time) is named as B3 rather than asserted.
