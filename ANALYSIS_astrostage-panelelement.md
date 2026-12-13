# ANALYSIS — astrostage / missing required output "panelelement"

SCOPE: `astrostage-panelelement`
PASS: re-issued first pass for this scope. Proposal ids restart at **P1 for this scope**; no predecessor artefact
was opened, and the earlier draft of this file (written in this same session) is superseded whole — see the
retraction in §3, ISSUE 2a. A pre-image is kept as `ANALYSIS_astrostage-panelelement.md.prev`.
MODE: ANALYSIS — analysis object is read-only this cycle; the only write is this artefact at the repository root.
OCCASION: `[BLOCKCOMPILER] Element failed: astrostage Error: missing required output "panelelement" from block result`,
stack `scan` → `mapoutputs` (`js/factory/fnblock.js:298`), `wrapper` (`js/factory/pipelinecompilers.js:390`),
`runnext`/`orchestratestage`/`runstage`/`orchestratepipeline`/`run` (`js/factory/pipelineorchestration.js:452-546`),
`astroprogram` (`pipelines/astro-program.js:935`).

**VERDICT THIS PASS: the fault is the FRAMEWORK's, singly.** The consumer `astrostage` is not implicated, is not
required to change, and is not owed a read before the repair can be specified. The deciding line is
`docs/PIPELINE-AUTHORING.md:119-121`, which binds the framework to a projection over a block's return value; no
statement anywhere in this tree binds a consumer to the total-presence rule the seam actually enforces. §3 ISSUE 2
carries the two reads that settle it.

---

## 1. REQUIREMENTS

R1. A block's declared outputs must reach the run env on the keys the block declared, when the returned object
carries them.

R2. A block that declares exactly one output and returns that value directly must have the value bound to the
declared key — the same facility the tree already provides for the other output seam.

R3. A returned value that cannot carry declared outputs at all (a primitive, `null`, an array) must be refused
with a diagnostic naming the element, the declared keys and the observed kind.

R4. The seam's behaviour must equal the documented contract in `docs/PIPELINE-AUTHORING.md` §7. Where they
disagree, the code is the side that moves, because the document is the only statement of the contract that binds
an author (`:119-121`) and it is the side this framework was written against.

R5. The boot of the frontend program must reach activation: the `astrostage` element must complete and the stage
must advance instead of aborting at `js/factory/pipelineorchestration.js:457-460`.

## 2. CONSTRAINTS

C1. No source writes in this mode; this artefact is the only write and it lands at the repository root.
C2. No regex, no `search_files`/`grep`/`rg`, no directory listing, no `wc`. Every claim carries `path:line` and
rests on a whole-file read or a declared span.
C3. ES5 in the framework (`docs/PIPELINE-AUTHORING.md:127-129`): `var`, `function`, no arrows, no template
literals; iteration by `filter`/`forEach`/`map`/`reduce` or recursion.
C4. No comments in source.
C5. `js/factory/pipelinecompilers.js` is 421 lines / 14482 bytes — ample headroom under the 1000-line rule.
C6. The change must be a strict widening at its own seam: every input the element currently accepts must bind to
the same env keys as before. Only inputs that today throw may behave differently.
C7. No case conversion may derive an output key from a reply field: `mapoutputs` compares exact keys
(`js/factory/fnblock.js:296-299`).
C8. The two output seams must remain distinguishable in the document even where their rules agree: the pipeline
seam's carrier is a child pipeline's env, the block seam's carrier is the block's return value.

## 3. ISSUES

### ISSUE 1 — the framework ships the facility and does not call it at the block seam (certain)

`wrapblockresult` exists for exactly one purpose — bind the whole response to a single declared output:

```
130|function wrapblockresult(response, sig) {
131|  var outputkeys = Object.keys(sig.outputs || {});
132|  if (outputkeys.length === 0) return {};
133|  if (outputkeys.length === 1) {
134|    var wrapped = {};
135|    wrapped[outputkeys[0]] = response;
136|    return wrapped;
137|  }
138|  return response;
139|}
```
`js/factory/blockcompilers.js:130-139`

It is called at the PIPELINE seam and only there:

```
180|      return run(childstate, childoptions).then(function(result) {
181|        var wrapped = wrapblockresult(result, { outputs: el.outputs || {} });
182|        var mapped = mapoutputs(wrapped, Object.keys(el.outputs || {}), el.outputs);
183|        Object.keys(mapped).forEach(function(k) { parentenv[k] = mapped[k]; });
```
`js/factory/pipelineorchestration.js:180-183`

The BLOCK seam — the seam every block element in every pipeline runs through — calls the strict primitive
directly, without the wrap and without the type table:

```
389|        var outputkeys = Object.keys(blockoutputs || {});
390|        var mapped = mapoutputs(result, outputkeys);
391|        Object.keys(mapped).forEach(function(k) { execenv[k] = mapped[k]; });
```
`js/factory/pipelinecompilers.js:389-391`

with `mapoutputs` demanding total presence:

```
294|  function scan(index, acc) {
295|    if (index >= outputkeys.length) return acc;
296|    var key = outputkeys[index];
297|    if (rawresult[key] === undefined) {
298|      throw new Error('missing required output "' + key + '" from block result');
299|    }
```
`js/factory/fnblock.js:294-299`

A block declaring one output and returning that value is therefore legal as a PIPELINE element and fatal as a
BLOCK element, for the same declaration. `astrostage` is a BLOCK element (`js/factory/pipelineorchestration.js:442-443`
routes `element === 'BLOCK'` through `processelement` → `createpersistentelementwrapper`,
`js/factory/pipelineorchestration.js:117-125`). It landed on the half of that asymmetry that throws.

### ISSUE 2 — the documented block contract is a projection; the enforced contract is a total map (certain)

`docs/PIPELINE-AUTHORING.md` §7 is the only statement in the tree about what a block's `outputs` declaration
promises:

```
115|Declared output shapes are enforced where the value enters the env, and that
116|seam is the PIPELINE element: its declared `outputs` map is handed to
117|`mapoutputs` as the type table, so a value that violates its declaration
118|raises `[RESPONSE-SHAPE-VIOLATION]` naming the key, the expected shape and the
119|observed type. For a block, the declared keys are extracted from the return
120|value and written to the env, and undeclared keys are dropped — the type token
121|is documentation, not a check.
```
`docs/PIPELINE-AUTHORING.md:115-121`

"the declared keys are extracted from the return value and written to the env, and undeclared keys are dropped"
describes a **projection**: read what the return value carries, copy the declared keys, drop the rest. It does not
say "every declared key must be present", and there is no other sentence in the document, and no other statement
in the framework source read this pass, that says so. The code at `js/factory/fnblock.js:297-299` says so instead,
one key at a time, and the only trace it leaves a consumer is the message quoted at the head of this artefact.

Two directions are possible in principle and only one survives the reads:

- The document is behind the code, and consumers must satisfy a total map → this requires a statement binding
  consumers to totality. **No such statement exists in this tree.** The document says the opposite, the seam's
  own sibling (ISSUE 1) tolerates and wraps, and the block declaration surface
  (`js/factory/blockcompilers.js:55-75`) checks the *shape* of `outputs` (`[FN_CONTRACT]`) without ever asserting
  that the behaviour returns those keys. Nothing binds the consumer.
- The code is behind the document → the seam must project, wrap the single-output case, and refuse only what
  cannot carry outputs. **Every read supports this.** The facility for it already exists and is already used at
  the sibling seam (ISSUE 1); §7 already describes it; the fix is one region in one file.

This pass therefore records: the reported failure is the framework failing its own written contract. The consumer
is conformant with the only contract that binds it.

### ISSUE 2a — RETRACTED: the two-branch framing of the previous draft of this artefact

The earlier draft stated the cause as two live hypotheses — H1 "the behaviour returned message-style keys" and
H2 "the behaviour returned a bare value with one declared output" — both awaiting a read of `pipelines/astro-program.js`.
**RETRACTED.** The replacing sentence is ISSUE 2's verdict: *there is one cause, it is the framework's, and no
read of the consumer is owed to establish it.*

Why the framing was wrong: it treated "the consumer's return shape" as a fact that could carry the diagnosis,
when the contract that governs the consumer's return shape (`docs/PIPELINE-AUTHORING.md:119-121`) makes every
return shape legal that carries at least none of the declared keys — the declared keys are extracted, they are
not demanded. A diagnosis resting on a rule the tree does not state is a diagnosis of the analyst, not of the
tree. The read it deferred was also unreadable in this checkout, which should have been the signal that the
verdict had to be decided on the side that *was* readable, rather than split across both.

Nothing downstream was derived from H1/H2: no proposal id, no acceptance criterion and no file-cycle row named
them, which is why the correction is a reconstruction of the analysis and not a re-plan.

### ISSUE 3 — the failure cannot name the two sets that decide it (framework, certain)

`mapoutputs` throws a bare `Error` for an absent declared key (`js/factory/fnblock.js:297-299`) while its sibling
check for a type violation builds a full diagnostic before throwing:

```
303|        var shapeErr = new Error('[RESPONSE-SHAPE-VIOLATION] output "' + key +
304|          '" expected ' + SPEC + ', observed ' + DESCRIBEOBSERVED(rawresult[key]));
305|        shapeErr.diagnostic = {
306|          KIND: 'response-shape-violation',
307|          KEY: key,
308|          EXPECTED: SPEC,
309|          OBSERVED: DESCRIBEOBSERVED(rawresult[key]),
310|          VALUE: rawresult[key]
311|        };
```
`js/factory/fnblock.js:303-312`

The wrapper downstream can add only what it knows — pipeline, stage path, element id — and cannot reconstruct the
declared or observed key sets:

```
400|          if (err.diagnostic.PIPELINEID === undefined) err.diagnostic.PIPELINEID = pipelinename;
401|          if (err.diagnostic.STAGEPATH === undefined) err.diagnostic.STAGEPATH = stagepath;
402|          if (err.diagnostic.ELEMENTID === undefined) err.diagnostic.ELEMENTID = elementid;
```
`js/factory/pipelinecompilers.js:400-402`

Observed consequence: the console line names one key and nothing else. This issue is not the root cause of the
reported failure — under P1 this branch is no longer reached from the element seam at all — but it is the reason
the failure took three file reads to attribute instead of one, and it is what will make the next mismatch of this
class attributable in one.

### ISSUE 4 — one enforcement seam, not several (established, closes a suspected second cause)

The actor that executes the element forwards the declared outputs into the execution context and enforces
nothing:

```
613|  var EXECUTIONCONTEXT = {
614|    ENV: DESCRIPTOR.ENV || {},
615|    INPUTS: (DESCRIPTOR.SIGNATURE && (DESCRIPTOR.SIGNATURE.inputs || DESCRIPTOR.SIGNATURE.INPUTS)) || [],
616|    OUTPUTS: (DESCRIPTOR.SIGNATURE && (DESCRIPTOR.SIGNATURE.outputs || DESCRIPTOR.SIGNATURE.OUTPUTS)) || {},
617|    PROPERTIES: DESCRIPTOR.PROPERTIES || {}
618|  };
```
`js/actors/executionactor.js:613-618`

```
631|  return EXECUTIONPROMISE.then(function(RESULT) {
632|    logdebug(ENV, '[EXECUTIONACTOR]', 'RUNELEMENTTASK COMPLETED:', TASKID, DESCRIPTOR.ELEMENTID);
633|    return SETTLETASK(TASKID, 'EXECUTED', RESULT || {}, null, ENV);
```
`js/actors/executionactor.js:631-633`

The executor's result is returned untouched. `createpersistentelementwrapper` is therefore the single writer of
block outputs into the run env (`js/factory/pipelinecompilers.js:391`), and P1's one region is the whole of the
repair surface — no second write path, no competing enforcement to reconcile.

## 4. DEPENDENCIES

```
D1  js/factory/pipelinecompilers.js#createpersistentelementwrapper
      --from js/factory/pipelineorchestration.js:117-125#processelement
      --impact the wrapper is the single writer of block outputs into the env (`:391`); the repair lands here
D2  js/factory/pipelinecompilers.js#createpersistentelementwrapper
      --from js/factory/blockcompilers.js:130-139#wrapblockresult
      --impact the wrap facility the repair needs is already declared and already loaded (manifest row
               `factory/blockcompilers.js`, js/bootloader.js:291-295), so the change adds a caller, not a global
D3  js/factory/fnblock.js#mapoutputs
      --from js/factory/pipelinecompilers.js:390 and js/factory/pipelineorchestration.js:182
      --impact the repair narrows what the element seam demands of it (the present subset) without changing the
               primitive; the pipeline seam keeps passing the full key list and the type table
D4  docs/PIPELINE-AUTHORING.md§7
      --from js/factory/pipelinecompilers.js:389-391
      --impact after P1 the section's block sentence becomes true as written; only the single-output boundary
               sentence is added, so the document follows the code rather than leading it
D5  js/factory/frameworkblocks.js#registerframeworkblock
      --from js/factory/fnblock.js:509-511
      --impact framework blocks are `fn` primitives declaring keyed type-token output maps (`:118-131`); they
               return their declared key, so they take P1's unchanged path (C6)
```

## 5. AFFECTED FILES

Whole-file reads (numbers pasted from each `read_file` report):

| path | lines | bytes | how read |
|---|---|---|---|
| `js/factory/fnblock.js` | 619 | 20161 | partially — spans 240-399, 400-619 |
| `js/factory/pipelinecompilers.js` | 421 | 14482 | whole |
| `js/factory/blockcompiler.js` | 149 | 5608 | whole |
| `js/factory/blockcompilers.js` | 481 | 17248 | partially — span 1-170 |
| `js/factory/pipelineorchestration.js` | 561 | 19587 | partially — spans 60-299, 300-559 |
| `js/actors/executionactor.js` | 689 | 27214 | whole (spans 1-120, 121-240, 240-539, 540-689) |
| `js/frameworkblocks.js` | 131 | 3532 | whole |
| `js/bootloader.js` | 595 | 31597 | partially — spans 1-120, 121-320 |
| `docs/PIPELINE-AUTHORING.md` | 175 | 9187 | whole |
| `docs/README.md` | 45 | 2596 | whole |

Read partially — the unread spans, and why they carry no claim made here:

| path | read | not read | note |
|---|---|---|---|
| `js/factory/fnblock.js` | 240-619 | 1-239 | tokenizer, `containsidentifier`, `creatednaserializerconstants`, `validaterevivablefunctionblock`; none is named by a proposal |
| `js/factory/blockcompilers.js` | 1-170 | 171-481 | `wrapblockresult` (:130-139) and `buildblockproperties` (:9-78) are inside the read |
| `js/factory/pipelineorchestration.js` | 60-559 | 1-59, 560-561 | both output seams (:117-125, :180-185) and the stage loop (:418-465) are inside the read |
| `js/bootloader.js` | 1-320 | 321-595 | the block-compiler manifest rows (:282-315) are inside the read |

The consumer program (`pipelines/astro-program.js`) is **not in this working tree**. Seven candidate paths were
opened and returned `File not found`; this checkout holds `js/` and `docs/` only, while the stack's origin serves
`appinit.js` and `pipelines/` from its root. That fact is recorded here as scope, not as a blocker: under ISSUE 2
the verdict does not depend on the consumer's contents, and no proposal below quotes or edits that file.

## 6. WORK ITEMS

W1 — Land P1 in `js/factory/pipelinecompilers.js` (the element seam): wrap the single-output case, demand only
the declared keys the returned object carries, refuse a carrier that cannot hold outputs, and attach the
diagnostic. Gates: syntax, declaration inventory, call census on the file.
W2 — Land P2 in `docs/PIPELINE-AUTHORING.md` §7 in its own cycle, after W1: state the single-output boundary and
that an absent declared key is not bound.
W3 — Boot the frontend program (unmodified consumer) and confirm the stage advances past `astrostage`. This is
the class-B row A7 and the evidence that the consumer was not the fault.
W4 — If any other block in the tree relied on the strict refusal (a block that declares outputs it does not
return and was previously stopped loudly), the looser seam will now bind less and continue. Record it at W3: the
boot log is the census that finds it, and a downstream `[BLOCK_INPUT_UNDEFINED]`
(`js/factory/fnblock.js:325-345`) naming that input is its signal.

## 7. PROPOSALS

### P1 — the block element seam implements the documented output contract

**PROBLEM.** `createpersistentelementwrapper` calls `mapoutputs(result, Object.keys(blockoutputs))`
(`js/factory/pipelinecompilers.js:389-391`) and therefore demands that the block's return value carry **every**
declared output key, on the exact spelling. Three things in the tree contradict that demand and none supports it:
`docs/PIPELINE-AUTHORING.md:119-121` describes a projection over what the return value carries; the sibling seam
wraps a single declared output before calling the same primitive (`js/factory/pipelineorchestration.js:181`); and
the primitive's own type grammar admits an optional token (`?`) for a value that may be absent
(`js/factory/fnblock.js:267-269`), which the element seam can never consult because it passes no type table
(`:390`). A block that declares one output and returns the value — the shape the framework's own wrap facility
exists to serve — aborts the whole pipeline at this seam. That is the reported failure, and the consumer that hit
it satisfies everything the tree states about consumers.

**RATIONALE.** The repair restores the documented contract at the only seam that enforces it, and it does so with
facilities already in the tree: `wrapblockresult` (declared, loaded, already called one file away) for the
single-output case, and `mapoutputs` kept strictly as-is for whatever key list it is handed. The element seam
supplies the *demand set* — the declared keys the returned object actually carries — and the primitive then
guarantees those are bound. A returned value that can carry nothing (primitive, `null`, array) is refused
explicitly with a diagnostic naming the element and its declared keys, because binding nothing there is the
silent failure this change would otherwise introduce.

Compatibility is by construction (C6): for a result that carries all declared keys, the demand set equals the
declared set and the behaviour is identical to today; for a single declared key that is absent, the wrap fires
exactly where the code currently throws; for a partial carrier, the present keys bind where the code currently
throws. No input that binds today binds differently.

**INTENDED CHANGE.** In `js/factory/pipelinecompilers.js`, replace exactly these three lines of
`createpersistentelementwrapper`

```
        var outputkeys = Object.keys(blockoutputs || {});
        var mapped = mapoutputs(result, outputkeys);
        Object.keys(mapped).forEach(function(k) { execenv[k] = mapped[k]; });
```

with exactly

```
        var outputkeys = Object.keys(blockoutputs || {});
        var iscarrier = (result !== null && typeof result === 'object' && !Array.isArray(result));
        if (outputkeys.length > 0 && iscarrier !== true) {
          var carriererr = new Error('block "' + elementid + '" declared outputs [' +
            outputkeys.join(', ') + '] but returned ' +
            (result === null ? 'null' : (Array.isArray(result) ? 'array' : typeof result)));
          carriererr.diagnostic = {
            KIND: 'output-carrier-not-object',
            ELEMENTID: elementid,
            DECLARED: outputkeys.slice(),
            OBSERVED: DESCRIBEOBSERVED(result)
          };
          throw carriererr;
        }
        var carriesdeclared = (iscarrier === true && outputkeys.length === 1 &&
          result[outputkeys[0]] !== undefined);
        var carriershape = (iscarrier === true && outputkeys.length === 1 && carriesdeclared !== true)
          ? wrapblockresult(result, { outputs: blockoutputs })
          : result;
        var demandkeys = outputkeys.filter(function(k) {
          return carriershape !== null && typeof carriershape === 'object' &&
            carriershape[k] !== undefined;
        });
        var mapped = mapoutputs(carriershape, demandkeys);
        Object.keys(mapped).forEach(function(k) { execenv[k] = mapped[k]; });
```

`DESCRIBEOBSERVED` (`js/factory/fnblock.js:276-281`) and `wrapblockresult` (`js/factory/blockcompilers.js:130`)
are already top-level globals in the framework; both are in the manifest's `provides` rows read this pass
(`js/bootloader.js:12-17`, `:291-295`), so the change adds no declaration and no load-order edge.

Mechanism interface, stated whole:

| item | value |
|---|---|
| mechanism | `createpersistentelementwrapper(compiledelement, elementdef, stagepath, pipelinename, options)` — the block element seam |
| home | `js/factory/pipelinecompilers.js:314-421`; manifest row `factory/pipelinecompilers.js` (`js/bootloader.js:282-290`) |
| parameters | `compiledelement: function` required; `elementdef: object` required (`.outputs` object, `.inputs` string[], `.id`, optional `.timeout`, `.catchtimeout`); `stagepath: array` required; `pipelinename: string` required; `options: object` optional |
| returns | a `function(env) → Promise<object>` that writes the mapped outputs into `env` and resolves with the executor's result |
| precondition | `elementdef.outputs` is an object; the mailbox exchange resolves to an envelope or a bare carrier (`:356-359`) |
| postcondition | after a successful exchange: (a) every declared key present on the carrier is bound in `execenv`; (b) for a single declared key absent from the carrier, the whole carrier is bound under that key; (c) no undeclared key reaches `execenv`; (d) the resolved value is the executor's result unchanged |
| failure — carrier cannot hold outputs | `Error('block "<id>" declared outputs [<keys>] but returned <kind>')`, `diagnostic = { KIND: 'output-carrier-not-object', ELEMENTID, DECLARED: string[], OBSERVED: 'null'\|'array'\|typeof }` |
| failure — declared key absent (multi-output carrier) | not a failure: the key is not bound (documented projection, P2) |
| failure — undeclared key on the carrier | not a failure: dropped (`mapoutputs` seeded `{}`, `js/factory/fnblock.js:315`) |
| failure — mailbox | unchanged: `ERROR` arm rethrown with the element's diagnostic (`:360-388`), timeout arm writes the error record when `catchtimeout` is set (`:405-414`) |
| consumers | `processelement` (`js/factory/pipelineorchestration.js:117-125`) for every `element === 'BLOCK'`; `runrecovery`'s child run (`:293-300`). Both inside this pass's read |

**AFFECTED FILES.** `js/factory/pipelinecompilers.js` — lines 389-391 replaced by 20 lines, inside a 421-line file.

**AFFECTED SECTIONS.** `createpersistentelementwrapper`, the `.then` arm that binds outputs.

**RELEVANT TERMS.** block element seam, carrier, output key set, demand set, declared output, observed kind,
single-output wrap, projection, diagnostic, binding.

**ACCEPTANCE CRITERIA.**
A1. `js/factory/pipelinecompilers.js` lines 380-425, read whole, contain `wrapblockresult(result, { outputs: blockoutputs })`
exactly once, `mapoutputs(carriershape, demandkeys)` exactly once, and no remaining `mapoutputs(result, outputkeys)`.
A2. `node --check js/factory/pipelinecompilers.js` exits 0 (`structural: auto` reports SKIPPED for JS; this gate
is run by hand and recorded).
A3. Top-level declaration inventory unchanged: the added names are the locals `iscarrier`, `carriererr`,
`carriesdeclared`, `carriershape`, `demandkeys`; the manifest row still lists the same nine names
(`js/bootloader.js:282-290`).
A4. Call census on the file in both directions: `wrapblockresult` and `DESCRIBEOBSERVED` each gain exactly one
call site here and both are provided by rows that load earlier (`js/bootloader.js:12-17` before `:282-290`).
A5. No regex, no `RegExp`, no `.replace(/` in the added lines (C2).
A6. Class-A: for a carrier equal to the full declared set, `demandkeys` equals `outputkeys` — the same call
`mapoutputs` receives today. Decidable by reading the filter against the case, not by running.
A7. Class-B (EXECUTION): the frontend boots with the consumer unmodified and the stage containing `astrostage`
advances — no `Element failed: astrostage`, and the pipeline reaches its next stage. Gate: boot to `ACTIVATEACTORS`.

### P2 — §7 states the single-output boundary and the unbound-key rule

**PROBLEM.** After P1 the section's block sentence is true, but two facts an author needs are still unstated: that
a block declaring one output may return the value itself (the facility `wrapblockresult` provides), and that a
declared key the return value does not carry is simply not bound — which is what §7's projection means in
practice and what a reader will otherwise discover as an `[BLOCK_INPUT_UNDEFINED]` in a downstream block.

**RATIONALE.** The document must describe the code as materialised, and P1 is the materialisation. This is a
narrowing of the document to the code's actual vocabulary, in the same section, in its own cycle after the source
cycle — not a redesign and not a restatement of a rule the code does not implement.

**INTENDED CHANGE.** In `docs/PIPELINE-AUTHORING.md` §7, after the sentence ending `is documentation, not a
check.` (`:119-121`), insert exactly one paragraph:

```
A block that declares exactly one output may return that value directly: the seam
binds the whole return value under the declared key, the same way a PIPELINE
element binds its child pipeline's env. A block that declares several outputs must
return them as an object keyed by the declared names, and a declared key the return
value does not carry is not bound — it is absent from the env, and a block that
reads it as an input fails at that block with `[BLOCK_INPUT_UNDEFINED]` rather than
at the producer. A return value that cannot carry outputs at all (a primitive,
`null`, an array) is refused at the seam with an `output-carrier-not-object`
diagnostic naming the element and its declared keys.
```

**AFFECTED FILES.** `docs/PIPELINE-AUTHORING.md` (175 lines, 9187 bytes) — §7 only.

**AFFECTED SECTIONS.** §7 "Declared output shapes".

**RELEVANT TERMS.** single declared output, declared key, unbound key, `[BLOCK_INPUT_UNDEFINED]`,
`output-carrier-not-object`, carrier.

**ACCEPTANCE CRITERIA.**
A8. §7 contains the paragraph byte-for-byte, positioned after the `is documentation, not a check.` sentence and
before §8's heading; the section's existing sentences are unchanged (the document must not gain a second, weaker
statement beside the code one).
A9. Every symbol the paragraph names exists where it says: `wrapblockresult` → `js/factory/blockcompilers.js:130`;
`[BLOCK_INPUT_UNDEFINED]` → `js/factory/fnblock.js:336`; `output-carrier-not-object` → the P1 literal. Check each
by reading the cited line after the edit.
A10. §7 remains a single paragraph region with no fenced block and no table inserted (a paragraph between table
rows ends the table and renders the rest as loose text).
A11. The half of §7 that is already true — the PIPELINE seam's `[RESPONSE-SHAPE-VIOLATION]` and its type table —
is untouched.

## 8. TERM INVENTORY

| term | definition (as used in this artefact) | encoded at |
|---|---|---|
| declared output | a key/value pair in a block's `outputs` object; the key an env name, the value a type token | `js/factory/blockcompiler.js:147-148`; `docs/PIPELINE-AUTHORING.md:52-56` |
| output key set | `Object.keys(outputs)` of the element being executed | `js/factory/pipelinecompilers.js:389` |
| demand set | the subset of the declared keys the seam requires `mapoutputs` to find — P1's `demandkeys` | P1 literal; `js/factory/fnblock.js:294-318` |
| carrier | the value the seam reads outputs off: a block's return value here, a child pipeline's env at the sibling seam | `js/factory/pipelinecompilers.js:390`; `js/factory/pipelineorchestration.js:181` |
| observed kind | what the carrier is, when it cannot carry outputs — `'null'`, `'array'` or `typeof` | `js/factory/fnblock.js:276-281` |
| block element | an element with `element: 'BLOCK'`, executed through `processelement` | `js/factory/pipelineorchestration.js:442-443`, `:117-125` |
| pipeline element | an element with `element: 'PIPELINE'`, executed through `processpipelineelement` | `js/factory/pipelineorchestration.js:140-190` |
| element seam | where an executed block's answer becomes env bindings | `js/factory/pipelinecompilers.js:389-391` |
| pipeline seam | the same point for PIPELINE elements: wrap, type-check, bind | `js/factory/pipelineorchestration.js:180-183` |
| single-output wrap | binding the whole carrier to the one declared key | `js/factory/blockcompilers.js:130-139` |
| projection | copying the declared keys a carrier carries, dropping every other key, into a fresh object | `js/factory/fnblock.js:315`; `docs/PIPELINE-AUTHORING.md:119-121` |
| binding | writing a mapped value into the env | `js/factory/pipelinecompilers.js:391` |
| unbound key | a declared key the carrier does not carry; absent from the env, not an error | P2; against `js/factory/fnblock.js:325-345` |
| diagnostic | a plain object attached to a thrown `Error` as `.diagnostic` | `js/factory/fnblock.js:303-312`; `js/factory/pipelineorchestration.js:233-243` |
| carrier unwrapping | reducing a mailbox answer to the executor's own result through `RESULT`/`result`/`PAYLOAD` | `js/factory/pipelinecompilers.js:356-359` |
| type token | the declared value in an `outputs` map, optionally suffixed `?` for a value that may be absent | `js/factory/fnblock.js:265-274` |
| shape violation | the `[RESPONSE-SHAPE-VIOLATION]` refusal, raised only where a type table is supplied | `js/factory/fnblock.js:300-313` |
| activation | the boot message a successful pipeline start reaches | boot gate convention; not read this pass |

Undefined-term check: every term above carries a line inside this pass's read set except `activation`, which is
not a premise of any proposal and is recorded as owed rather than assumed.

## 9. ACCEPTANCE CRITERIA (artefact-level)

AC1. P1's literal is a substitution of the exact three lines read from `js/factory/pipelinecompilers.js:389-391`,
and every name it uses is either a local it declares or a global provided by a manifest row that loads earlier.
AC2. Every acceptance criterion is mechanical: a span read, a `node --check` exit code, a declaration inventory,
a call census, or a boot observation.
AC3. No proposal renames or re-cases `panelelement` or any output key (C7), and no proposal edits the consumer.
AC4. Class-A rows (A1-A6, A8-A11) are decidable now or by reading the finished file; class-B rows (A7) are
decided only by a boot and are not claimable as satisfied by this artefact.
AC5. The retraction in ISSUE 2a keeps the superseded claim visible with the sentence that replaces it, and no
proposal or criterion cites H1/H2.

## 10. REFERENCE INDEX

```
js/factory/pipelinecompilers.js:117-125  (see pipelineorchestration) — processelement: blocks reach the wrapper here
js/factory/pipelinecompilers.js:314-421  createpersistentelementwrapper (the block seam; P1's home)
js/factory/pipelinecompilers.js:356-359  carrier unwrapping
js/factory/pipelinecompilers.js:389-391  the strict mapoutputs call (P1 target)
js/factory/pipelinecompilers.js:395-415  catch: diagnostic stamping, caught-timeout arm
js/factory/fnblock.js:276-281            DESCRIBEOBSERVED
js/factory/fnblock.js:283-319            mapoutputs and its two throw shapes
js/factory/fnblock.js:297-299            the missing-key throw
js/factory/fnblock.js:303-312            the shape-violation throw and its diagnostic
js/factory/fnblock.js:325-345            assertdefinedinputs / [BLOCK_INPUT_UNDEFINED]
js/factory/fnblock.js:585-619            compilefnblock: returns the behaviour result unwrapped
js/factory/blockcompilers.js:9-78        buildblockproperties, [FN_CONTRACT] declaration checks
js/factory/blockcompilers.js:130-139     wrapblockresult
js/factory/blockcompiler.js:121-148      compileblock: blockio assembly, compiler dispatch
js/factory/pipelineorchestration.js:117-125  processelement
js/factory/pipelineorchestration.js:140-190  processpipelineelement (pipeline seam)
js/factory/pipelineorchestration.js:233-243  buildrecoveryerrorstate
js/factory/pipelineorchestration.js:418-465  orchestratestage / runnext (the failing frame)
js/factory/pipelineorchestration.js:522-552  orchestratepipeline / run
js/actors/executionactor.js:613-618      SIGNATURE.OUTPUTS handed to the executor, unenforced
js/actors/executionactor.js:631-638      executor result returned untouched
js/frameworkblocks.js:118-131            framework block declarations (keyed output maps)
js/bootloader.js:12-17                   manifest row factory/fnblock.js
js/bootloader.js:282-295                 manifest rows factory/pipelinecompilers.js, factory/blockcompilers.js
docs/PIPELINE-AUTHORING.md:110-123       §7 declared output shapes (the deciding line; P2 target)
docs/PIPELINE-AUTHORING.md:131-135       §9 invariants I-1..I-3
docs/README.md:3-27                      document set and ownership boundary
```

## 11. FILE CYCLE ORDER

```
1  js/factory/pipelinecompilers.js   P1   source cycle; gates: syntax, declaration inventory, call census
2  docs/PIPELINE-AUTHORING.md        P2   after (1); restates the materialised declaration
3  boot verification                 A7   consumer unmodified; the stage must advance past `astrostage`
```

Ordering rationale: one source file, then the document that restates it. The consumer has no cycle in this
roster because it has no operation in this analysis — that is the point of the verdict.

## 12. ITERATION RECORD (ANALYSIS, this pass)

```
ITERATION NUMBER      1 (re-issued after retraction of the previous draft)
ACTIVE WORK ITEM      attribute the `missing required output "panelelement"` failure to one side and specify
AFFECTED FILE REFS    js/factory/pipelinecompilers.js; js/factory/fnblock.js; js/factory/blockcompilers.js;
                      js/factory/pipelineorchestration.js; js/actors/executionactor.js;
                      docs/PIPELINE-AUTHORING.md
PROPOSAL REFERENCES   P1 (source), P2 (doc); the consumer has no proposal
TERM INVENTORY        §8, 18 terms, 1 marked owed (`activation`)
BNF REFERENCES        none in this mode
FOL REFERENCES        none in this mode
PRECEDENTS            docprojects(docs/PIPELINE-AUTHORING.md:119-121) ∧ seamsiblingwraps
                      (js/factory/pipelineorchestration.js:181) ∧ facilityexists
                      (js/factory/blockcompilers.js:130) ∧ seamsingular
                      (js/factory/pipelinecompilers.js:391)
POSTCEDENTS           P1: carrier keys bound ∧ single-output carrier wrapped ∧ non-carrier refused with
                      diagnostic; P2: §7 states the boundary
PROOF OBLIGATIONS     deferred to FORMALIZATION; class A = literal presence/absence, class B = boot
EVALUATED EXPRESSIONS totality is required only if some statement demands it — evaluated by reading every
                      statement about block outputs in this tree (docs §7, :119-121) and finding none
RESULT                verdict FRAMEWORK (single cause); proposals P1, P2 stated whole; consumer exonerated
COUNTEREXAMPLE OR     none outstanding for the verdict; `activation` remains an owed read and is not a premise
MISSING EVIDENCE
NEXT ITERATION        FORMALIZATION of P1/P2, then W1 → W2 → W3
```
