# ANALYSIS — astrostage / missing required output "panelelement" — r2 specification-completeness pass

VERIFIES AGAINST: `ANALYSIS_astrostage-panelelement.md` (reconstructed first pass, 36044 bytes; pre-image at
`…md.prev`). This pass does not re-derive that verdict; it takes it as given and completes the two proposals to
the specification standard the cycle requires.
GOVERNS OVER: P1 and P2 as stated below — the r2 statements replace the first pass's statements of P1 and P2
field-for-field. Where this pass changes a literal, the first pass's literal is void.
MODE: ANALYSIS-REASONER-CYCLE, iteration 1.

Three facts found between the first pass and this one change the specification. They are recorded first because
each one either edits a proposal literal or becomes a premise of the formalization.

## A1. Findings that amend the specification

**F1 — `DESCRIBEOBSERVED` is not an advertised global, so P1 must not consume it.**

`js/factory/fnblock.js` declares `DESCRIBEOBSERVED` at `:276-281`, and the first pass's P1 literal called it from
`js/factory/pipelinecompilers.js` to fill `diagnostic.OBSERVED`. The manifest row that governs cross-file reads
does not advertise it:

```
12|  { src: 'factory/fnblock.js', provides: [
13|    'containsidentifier', 'creatednaserializerconstants',
14|    'validaterevivablefunctionblock', 'containsstyleaccess', 'mapoutputs',
15|    'analyzefnblock', 'createblockanalyzer', 'createblockanalyzers',
16|    'compilefnblock'
17|  ] },
```
`js/bootloader.js:12-17`

`mapoutputs` is advertised; `DESCRIBEOBSERVED`, `MATCHESTYPES` and `assertdefinedinputs` are declared at top level
and not advertised. A consumer in another file that reads an unadvertised name is precisely the drift the
`declared → provides` sweep exists to catch (`declared count === provides count` per row), and the first pass's P1
would have introduced one. **P1 therefore computes the observed kind from a local** and reads no new global.

**F2 — the same row under-advertises six top-level declarations (recorded, not repaired here).**

`MATCHESTYPES` (`:265`), `DESCRIBEOBSERVED` (`:276`), `assertdefinedinputs` (`:325`), `analyzecontainerusage`
(`:351`), `analyzeinputusage` (`:430`), `analyzedepusage` (`:434`) are top-level `function` declarations in a file
whose row advertises nine names. Either the row is incomplete or those six are internals that no other file may
read. Both readings are consistent with the tree, and the manifest's boot gate only checks `provides → declared`,
never the reverse, so nothing reports the disagreement. This is a work item (W5), **not** a proposal: repairing it
is a manifest edit whose correctness depends on which of the two readings is intended, and that is not decidable
from the sources read this cycle. P1 is written so that the question does not block the repair.

**F3 — the caught-timeout arm binds every declared key, unconditionally, and P1 does not touch it.**

```
409|        if (!istimeout) throw err;
410|        var timeoutenv = { ERROR: 'timeout', TAG: tag, KIND: 'mailbox-wait-timeout' };
411|        var outputkeys2 = Object.keys(blockoutputs || {});
412|        outputkeys2.forEach(function(k) { execenv[k] = timeoutenv; });
```
`js/factory/pipelinecompilers.js:409-412`

When `catchtimeout === true`, a timed-out element binds all declared keys to the error record. That is a third
binding rule at the same seam, and it stays as it is: it is reachable only on a mailbox timeout, it is already a
deliberate `.catch` arm with its own record shape, and changing it would alter timeout semantics that no proposal
here authorises. Recorded as invariant I-P1-5 so the next pass does not "unify" it by accident.

**F4 — `wrapblockresult` is provided by a row that loads after this file's row, and that is safe here.**

`factory/pipelinecompilers.js` is row `js/bootloader.js:282-290`; `factory/blockcompilers.js` is row `:291-295`, so
`wrapblockresult` is defined *after* the file that will read it is evaluated. The read is inside `wrapper(env)`
(`js/factory/pipelinecompilers.js:316-416`), not at load, and the loader finishes every row before `run` is called
(`js/factory/pipelineorchestration.js:543-551`), so no load-order edge is created. This is stated because the
manifest's own rule for a *registration* that runs at load is the opposite, and a reviewer must be able to see the
difference without re-deriving it. Recorded as invariant I-P1-4.

## A2. P1 — the block element seam implements the documented output contract (fully specified)

### A2.1 Decision table — every case the seam can see

Let `n` = `Object.keys(elementdef.outputs).length`; `kind(result)` ∈ {`object`, `array`, `null`, `primitive`},
where `object` excludes arrays and `null`; `present` = the subset of declared keys `k` with
`result[k] !== undefined`.

| # | n | kind(result) | present | binding after P1 | failure | today |
|---|---|---|---|---|---|---|
| 1 | 0 | object | — | nothing bound | none | identical |
| 2 | 0 | array / null / primitive | — | nothing bound | `mapoutputs: rawresult must be an object` (`fnblock.js:285`) | identical |
| 3 | 1 | object | the key | `key = result[key]` | none | identical |
| 4 | 1 | object | none | `key = result` (the whole object) | none | **throws** `missing required output` |
| 5 | 1 | array / null / primitive | — | nothing | `output-carrier-not-object` (new refusal) | throws `rawresult must be an object` |
| 6 | n≥2 | object | all | every declared key | none | identical |
| 7 | n≥2 | object | some | the present keys only | none | **throws** on the first absent key |
| 8 | n≥2 | object | none | nothing bound | none | **throws** on the first declared key |
| 9 | n≥2 | array / null / primitive | — | nothing | `output-carrier-not-object` (new refusal) | throws `mapoutputs: rawresult must be an object` |

Rows 1, 2, 3, 6 are the unchanged set: **every input the seam binds today binds to the same keys after P1**
(compatibility obligation CO-1, proved in PROOF §2). Rows 4, 7, 8 are the inputs that today throw and now bind the
documented projection; row 8's consequence — nothing bound, stage continues — is deliberate and its failure
locality is stated in A2.5 (Q3), not suppressed.

Rows 5 and 9 replace a generic guard message with a located refusal; the fatal class is unchanged (the element
still fails), and the message now names the element, its declared keys and the observed kind.

### A2.2 The literal, final

In `js/factory/pipelinecompilers.js`, inside `createpersistentelementwrapper`, replace exactly the three lines

```
        var outputkeys = Object.keys(blockoutputs || {});
        var mapped = mapoutputs(result, outputkeys);
        Object.keys(mapped).forEach(function(k) { execenv[k] = mapped[k]; });
```

(read whole at `js/factory/pipelinecompilers.js:389-391`) with exactly

```
        var outputkeys = Object.keys(blockoutputs || {});
        var iscarrier = (result !== null && typeof result === 'object' && !Array.isArray(result));
        var carrierkind = (result === null) ? 'null' : (Array.isArray(result) ? 'array' : typeof result);
        if (outputkeys.length > 0 && iscarrier !== true) {
          var carriererr = new Error('block "' + elementid + '" declared outputs [' +
            outputkeys.join(', ') + '] but returned ' + carrierkind);
          carriererr.diagnostic = {
            KIND: 'output-carrier-not-object',
            ELEMENTID: elementid,
            DECLARED: outputkeys.slice(),
            OBSERVED: carrierkind
          };
          throw carriererr;
        }
        var carriershape = (iscarrier === true && outputkeys.length === 1 &&
          result[outputkeys[0]] === undefined)
          ? wrapblockresult(result, { outputs: blockoutputs })
          : result;
        var demandkeys = outputkeys.filter(function(k) {
          return iscarrier === true && carriershape[k] !== undefined;
        });
        var mapped = mapoutputs(carriershape, demandkeys);
        Object.keys(mapped).forEach(function(k) { execenv[k] = mapped[k]; });
```

Nothing else in the wrapper changes. `elementid` (`:315`), `execenv` (`:318`), `blockoutputs` (`:324`) and `result`
(`:359`) are all in scope at the insertion point; the six added names are function-local `var`s.

### A2.3 Interface

| item | value |
|---|---|
| mechanism | `createpersistentelementwrapper(compiledelement, elementdef, stagepath, pipelinename, options)` |
| home | `js/factory/pipelinecompilers.js:314-421`; manifest row `:282-290` |
| parameters | `compiledelement: function` required; `elementdef: object` required — `.outputs: object`, `.id: string`, optional `.timeout: number`, `.catchtimeout: boolean`, `.inputs: string[]`; `stagepath: array` required; `pipelinename: string` required; `options: object` optional |
| returns | `function(env) → Promise<object>`; resolves with the executor's `result` unchanged (`:393`) |
| precondition | the mailbox exchange resolves (`:349`); `elementdef.outputs` is an object (defaulted `{}` at `:324`) |
| postcondition | after a successful exchange: every declared key carried by `result` is bound in `execenv` under its exact declared spelling; when exactly one key is declared and `result` does not carry it, the whole `result` is bound under that key; no undeclared key reaches `execenv`; `result` is returned unchanged; `execenv` is otherwise untouched |
| failure — carrier cannot hold outputs (n>0) | `Error('block "<ID>" declared outputs [<K1>, <K2>] but returned <KIND>')` with `diagnostic = { KIND: 'output-carrier-not-object', ELEMENTID, DECLARED: string[], OBSERVED: 'null'\|'array'\|typeof }` |
| failure — declared key absent (n≥2) | not a failure; the key is not bound |
| failure — declared key absent (n=1) | not a failure; the whole carrier is bound |
| failure — undeclared key on carrier | not a failure; dropped (`fnblock.js:315`) |
| failure — no declared outputs, non-object carrier | unchanged: `mapoutputs: rawresult must be an object` (`fnblock.js:285`) |
| failure — mailbox error / caught timeout | unchanged (`:360-388`, `:405-414`) |
| globals read | `mapoutputs` (advertised, `bootloader.js:14`), `wrapblockresult` (advertised, `:294`); no others |

### A2.4 Invariants P1 must preserve

- I-P1-1. No undeclared key reaches `execenv`; the accumulator stays `mapoutputs`'s fresh object.
- I-P1-2. No case conversion derives a key: `demandkeys` and the wrap key are the declaration's own strings.
- I-P1-3. The resolved value stays `result` (`:393`); the seam never substitutes the mapped object for it.
- I-P1-4. The `wrapblockresult` read is run-time only; no load-order edge (F4).
- I-P1-5. The caught-timeout arm is untouched: it binds every declared key to the error record (F3).
- I-P1-6. The seam's added refusals fire only where the seam currently throws (rows 5, 9); no currently
  binding input is refused.

### A2.5 Acceptance criteria (P1) — all mechanical

A1. Read `js/factory/pipelinecompilers.js:378-400` after the edit: `wrapblockresult(result, { outputs: blockoutputs })`
occurs exactly once; `mapoutputs(carriershape, demandkeys)` occurs exactly once; the string `mapoutputs(result, outputkeys)`
occurs zero times in the file.
A2. `node --check js/factory/pipelinecompilers.js` exits 0. (`structural: auto` reports SKIPPED for JS; run it by
hand and paste the exit status.)
A3. Top-level declaration inventory of the file is unchanged: the manifest row's nine names
(`js/bootloader.js:282-290`) are each still declared; the six added identifiers are all `var` inside `wrapper`.
A4. Contract census on the file: `wrapblockresult` gains exactly one call site; `DESCRIBEOBSERVED`, `MATCHESTYPES`
and `assertdefinedinputs` gain none (F1).
A5. The added lines contain no `/`-delimited pattern, no `RegExp`, no `.replace(`.
A6. The three replaced lines are gone byte-for-byte (no residue), and the replacement is inserted at the same
indentation (8 spaces) and position — between the `throw failureError;` of the `ERROR` arm and
`logdebug(… 'element completed' …)`.
A7. Every declared key carried by a conforming carrier still binds: rows 1, 2, 3, 6 of A2.1 read against the
literal, case by case.
A8. (class B, EXECUTION) The frontend boots with the consumer unmodified and the stage containing `astrostage`
advances — no `Element failed: astrostage`. Gate: boot reaches `ACTIVATEACTORS`.

## A3. P2 — §7 states the boundary (fully specified)

### A3.1 Anchor, exactly

`docs/PIPELINE-AUTHORING.md` §7, sentence 3 ends at `:121`:

```
119|observed type. For a block, the declared keys are extracted from the return
120|value and written to the env, and undeclared keys are dropped — the type token
121|is documentation, not a check.
```

Insertion point: immediately after line 121, one blank line, then the new paragraph; the next existing content is
`## 8. Style` at `:125`. Nothing between 119-121 is edited — after P1 those three lines are true as written.

### A3.2 The literal paragraph

```
A block that declares exactly one output may return that value directly: the seam
binds the whole return value under the declared key, the same way a PIPELINE
element binds its child pipeline's env. A block that declares several outputs must
return them as an object keyed by the declared names, and a declared key the return
value does not carry is not bound — it is absent from the env, and a block that
reads it as an input fails at that block with `[BLOCK_INPUT_UNDEFINED]` naming the
input, not at the producer. A return value that cannot carry outputs at all — a
primitive, `null`, or an array — is refused at the seam with an
`output-carrier-not-object` diagnostic naming the element and its declared keys.
```

### A3.3 Interface

| item | value |
|---|---|
| artefact edited | `docs/PIPELINE-AUTHORING.md` (175 lines, 9187 bytes) |
| section | §7 "Declared output shapes", paragraph 4 |
| parameters | none (prose) |
| inputs | the source statements it restates: `js/factory/pipelinecompilers.js:389-408` (P1), `js/factory/blockcompilers.js:130-139` (wrap), `js/factory/fnblock.js:336-337` (the downstream refusal it names) |
| output | one paragraph stating: single-output wrap; multi-output keyed map; unbound key ⇒ absent from env; carrier refusal with its `KIND` |
| precondition | P1 landed (the paragraph describes materialised code) |
| postcondition | every claim in the paragraph is true of the code at the cited lines; no existing sentence of §7 is altered |
| failure modes | none at run time (prose); the failure this prevents is a document that describes a rule the code does not implement |

### A3.4 Acceptance criteria (P2)

A9. §7 contains the paragraph byte-for-byte; the three sentences at `:115-121` are unchanged.
A10. §7 contains no fenced block and no table after the paragraph (a paragraph between table rows ends the table).
A11. Every symbol the paragraph names resolves: `wrapblockresult` → `js/factory/blockcompilers.js:130`;
`[BLOCK_INPUT_UNDEFINED]` → `js/factory/fnblock.js:336`; `output-carrier-not-object` → the P1 literal at
`js/factory/pipelinecompilers.js` (A1's read).
A12. §8's heading still follows at `:125` and the document's heading set is unchanged.

## A4. Terms added by this pass

| term | definition | encoded at |
|---|---|---|
| carrier kind | what the return value is when it cannot hold outputs: `null`, `array`, or `typeof` (≤ `object`) | P1 literal; `js/factory/fnblock.js:276-281` for the sibling phrasing |
| demand set | the declared keys the seam requires `mapoutputs` to find — the declared keys the carrier carries | P1 `demandkeys`; `js/factory/fnblock.js:294-318` |
| carrier refusal | the `output-carrier-not-object` failure, rows 5 and 9 of A2.1 | P1 literal |
| unchanged set | rows 1, 2, 3, 6: inputs that bind identically before and after P1 | A2.1; obligation CO-1 |
| failure locality | which block a missing binding reports at — the producer (today) or the consumer that reads it (after P1) | `js/factory/fnblock.js:336-337` |

No term in this pass lacks a source carrier. `activation` remains owed and remains a premise of nothing.

## A5. Work items carried into the cycle

W1 P1 → `js/factory/pipelinecompilers.js` · W2 P2 → `docs/PIPELINE-AUTHORING.md` · W3 boot with the consumer
unmodified (A8) · W4 record any block that relied on the strict refusal (the boot log is the census) · W5 the
`factory/fnblock.js` manifest row's six unadvertised declarations (F2) — open, no proposal.

## ITERATION RECORD — 1

```
ITERATION NUMBER      1
ACTIVE WORK ITEM      complete P1/P2 to specification standard before formalization
AFFECTED FILE REFS    ANALYSIS_astrostage-panelelement.md (verified against);
                      js/factory/pipelinecompilers.js:314-421; js/factory/fnblock.js:265-345,585-619;
                      js/bootloader.js:12-17,282-295; docs/PIPELINE-AUTHORING.md:110-135
PROPOSAL REFERENCES   P1 (refined), P2 (refined); P1's first-pass literal void (F1)
TERM INVENTORY        23 terms (18 from the first pass + 5 added here, A4); 1 owed (`activation`, premise of nothing)
BNF REFERENCES        none yet — grammar written in FORMALIZATION
FOL REFERENCES        none yet — fragment declared in FORMALIZATION
PRECEDENTS            advertised(mapoutputs,bootloader:14) ∧ advertised(wrapblockresult,:294) ∧
                      ¬advertised(DESCRIBEOBSERVED,:12-17) ∧ carrierreachable(pipelinecompilers:389-393)
POSTCEDENTS           rows 1-9 of A2.1 bind as stated; CO-1 (unchanged set preserved)
PROOF OBLIGATIONS     9 state rows + CO-1 + 4 hygiene obligations → generated in PROOF-GENERATION
EVALUATED EXPRESSIONS ¬advertised(DESCRIBEOBSERVED) evaluated by reading bootloader.js:12-17 whole
RESULT                P1 fully specified (9-row case table, literal, interface, 6 invariants, 8 criteria);
                      P2 fully specified (anchor, literal, interface, 4 criteria). No UNDECIDABLE term.
COUNTEREXAMPLE OR     none; the one deletion (DESCRIBEOBSERVED) is a repair, not a gap
MISSING EVIDENCE
NEXT ITERATION        FORMALIZATION of P1 and P2
```
