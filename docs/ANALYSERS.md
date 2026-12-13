# ANALYSERS

> Project: **FRAMEWORK**
> The block analyser gate.

Source: `./js/factory/fnblock.js`.

## 1. Two seams, not one gate

There are two analyser seams. They run at different times and raise different codes.

1. **Compile time.** `createblockanalyzers` (`js/factory/fnblock.js`) registers one analyser for `fn` and
   `writer` (the same function). `compileblock` runs it once, `if (analyzer)`, before the block is
   wrapped. It checks that the behaviour is a function, scans the behaviour source for `document.` and
   for a non-local `style.` access (`containsstyleaccess`) → `[KLEISLI VIOLATION] fn block accesses DOM
   directly`, and runs `validaterevivablefunctionblock` for revivability.
2. **Apply time.** `buildblockproperties` (`js/factory/blockcompilers.js`) runs on **every execution** of
   a `fn` or `writer` block: it checks the declared shapes (`inputs` array, `outputs` object, `deps`
   array → `[FN_CONTRACT]`) and re-runs `analyzefnblock` against the live env, raising
   `[FN_PURITY_VIOLATION]` for undeclared free identifiers and `[FN_ANALYSIS_FAILED]` when the source
   parser could not run (`parser-rejected` / `parser-absent`).

A `fn` block therefore pays a source parse per execution, not only once at compile time.

## 2. What the apply-time analyser checks

### 2.1 Free-identifier completeness
`analyzefnblock` parses the behaviour source and collects its free identifiers. Each must be a declared
`inputs.<name>`, a declared `deps.<name>`, a builtin (`console`, `window`, `document`, `Math`, `JSON`,
…), a framework block id, or a reserved word. Anything else is `[FN_PURITY_VIOLATION]`.

### 2.2 Input declaration and use
`analyzeinputusage(src, block.inputs)` reports two shapes: a read of `properties.inputs.<name>` with no
matching declaration → `[FN_INPUT_UNDECLARED]`; a declared input the body never reads →
`[FN_INPUT_UNUSED]`, raised only when the block sets `strictinputs: true`.

### 2.3 Dep usage
`analyzedepusage(src, block.deps)` reports `properties.deps.<name>` reads that no `deps` entry
declares → `[FN_DEP_UNDECLARED]`.

## 3. The seven codes

| Code | Seam | Raised when |
|---|---|---|
| `[KLEISLI VIOLATION] fn block accesses DOM directly` | compile | the behaviour source contains `document.` or a non-local `style.` access |
| `[FN_CONTRACT]` | apply | `inputs` is not an array, `outputs` is not an object, or `deps` is not an array |
| `[FN_PURITY_VIOLATION]` | apply | a free identifier is neither declared, nor a builtin, nor a framework block id |
| `[FN_ANALYSIS_FAILED]` | apply | the source parser rejected the body or was absent |
| `[FN_TOO_LARGE]` | apply | the behaviour source exceeds `fnmaxsourcechars` |
| `[FN_INPUT_UNDECLARED]` | apply | a `properties.inputs.<name>` read has no declaration |
| `[FN_INPUT_UNUSED]` | apply | `strictinputs: true` and a declared input is never read |

## 4. Known limitation — dep-read symmetry

The dep-usage analyser scans `properties.deps.<name>` only. It does **not** scan direct `deps.<name>`
reads in the second argument position. A behaviour written in the idiomatic
`(inputs, deps, properties)` form that reads `deps.<name>` directly is therefore not checked against
the block's `deps` array. A missing declaration yields `undefined` at runtime; a subsequent call throws.

**Recommended practice.** Keep `deps.<name>` reads and the block's `deps` array in lockstep until the
analyser covers that position.

## 5. Invariants

- I-1. `document.` in a `fn`/`writer` behaviour → always rejected at compile time.
- I-2. An undeclared free identifier → always rejected at apply time.
- I-3. The apply-time seam runs per execution; the compile-time seam runs once.
- I-4. The dep-read symmetry limitation is documented, not silently repaired.
