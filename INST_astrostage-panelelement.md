# INSTRUCTIONS — astrostage-panelelement

One file per cycle. Operations carry: id · target · expected text (read whole in this mode) · replacement ·
order · preconditions.

---

## I-1.1 — the block element seam binds the declared projection

REQUIREMENT ROW

```
PROPOSAL      P1
TASK          T1
SUBTASK       T1.1
INVARIANTS    I-P1-1 no undeclared key reaches execenv
              I-P1-2 no case conversion derives a key
              I-P1-3 the resolved value stays `result`
              I-P1-4 the wrapblockresult read is run-time only
              I-P1-5 the caught-timeout arm is untouched
              I-P1-6 no currently binding input is refused
GATES         CV · syntax · DA (27 → 27) · CT (mapoutputs 1→1, wrapblockresult 0→1) · no-regex 0
```

TARGET `js/factory/pipelinecompilers.js` · 421 lines · 14482 bytes ·
sha256 `0bf1787f3798e85c7bb68c64f3a129379e258ac3a81485cebecd49a601fa254a`
SPAN `389-391` inside `createpersistentelementwrapper` (declared at `:314`)
PRECONDITION the span equals the expected text byte for byte; `elementid` (`:315`), `execenv` (`:318`),
`blockoutputs` (`:324`), `result` (`:359`) are in scope; no other line changes.

EXPECTED (as read from the file in this mode, `:389-391`, 8-space indent)

```
        var outputkeys = Object.keys(blockoutputs || {});
        var mapped = mapoutputs(result, outputkeys);
        Object.keys(mapped).forEach(function(k) { execenv[k] = mapped[k]; });
```

REPLACEMENT (exactly; no comments, ES5, no regex)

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

POSTCONDITION after the write: 27 top-level declarations; the three expected lines gone; the replacement present
once; `mapoutputs(` occurs once in the file, `wrapblockresult(` once; `node --check` exits 0.

---

## I-2.1 — §7 states the single-output boundary and the unbound-key rule

REQUIREMENT ROW

```
PROPOSAL      P2
TASK          T2
SUBTASK       T2.1
INVARIANTS    J1 §7 stays prose: no fence, no table inserted
              J2 the document's heading set is unchanged
              J3 no sentence of §7 that is true of the code is edited
GATES         CV · structure (fence and heading counts) · cross-reference (§8 still follows) ·
              symbol resolution (the three named symbols exist) · suite attempted at close
```

TARGET `docs/PIPELINE-AUTHORING.md` · 175 lines · 9187 bytes ·
sha256 `cf832269cfe2f13c4e8bd889d3658e952c8f90766e96612fa2b6a00c12f57a95`
SPAN §7's "Declared output shapes" paragraph, `115-123`; insertion after `123`; `## 8. Style` at `125` stays.
PRECONDITION the paragraph equals the expected text byte for byte; P1 has landed (the paragraph names a KIND
string P1 creates; gate B5).

DEVIATION CARRIED FROM PLAN: the frozen anchor says "after `:121`". `121` ends a sentence, not the paragraph —
`122-123` carry the shape-token list that belongs to the same paragraph. The operation anchors on the paragraph's
last line. Mechanical; recorded, not halted.

EXPECTED (`:119-123`)

```
observed type. For a block, the declared keys are extracted from the return
value and written to the env, and undeclared keys are dropped — the type token
is documentation, not a check. The shape tokens are `string`, `number`,
`boolean`, `object`, `array`, `function`, `any`, each optionally suffixed with
`?` for a value that may be absent.
```

REPLACEMENT — the same five lines, then one blank line, then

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

POSTCONDITION 182 lines; §7's five original lines unchanged; the paragraph present once; heading set unchanged;
no fence or table added between `119` and `126`.
