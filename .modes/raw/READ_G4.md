# READ_G4 — compile-side factory group

Directory: `js/factory/`
Scope: blockcompiler.js, blockcompilers.js, callwithstack.js, closureconsolidator.js,
colorutils.js, contract.js, domqueryconstants.js, fnblock.js, layoutdirectives.js, mailboxconfig.js
Total lines read: 3650 / 3650 (all ten files read whole, no pagination gaps).
No file was skipped; nothing is unread.

---

## 0. The blockcompiler.js / blockcompilers.js question (answered first)

**They are not copies, and neither is orphaned.** They are two different layers of one mechanism,
with a mutual runtime dependency:

| | blockcompiler.js (149 ln, 5.6 KB) | blockcompilers.js (1435 ln, 61 KB) |
|---|---|---|
| Role | facade: constants table, extension registry, `makecompilerconstants()`, `compileblock()` dispatcher | registry factory: `createblockcompilers()` returning one closure per block type + all shared compile helpers |
| Top-level fns | 6 | 19 |
| Function-name overlap | **0 of 6** — no name defined in the small file exists in the big one, and vice versa | — |
| Tables | `blocktypes` (14 verbs) + `inheritedkeys` (5) in `createblockcompilerconstants` L20-31 | no block-type table; consumes the one handed in as `blocktypes` param |
| Load-time coupling | L1 executes `createverbosityconstants()` immediately | L14, L68, L824 read `blockcompilerstate` / `blockcompilertools` at call time only |

Proof of live cross-reference (both directions):
- blockcompiler.js:106 `var compilers = createblockcompilers(blocktypes, constants.inheritedkeys, options || {});` → defined at blockcompilers.js:818.
- blockcompiler.js:103 calls `createblockanalyzers` → defined at fnblock.js:564.
- blockcompiler.js:96 calls `creatednaserializerconstants` → fnblock.js:1.
- blockcompilers.js:68 `analyzefnblock(..., blockcompilertools.parsesource)` and :824 `blockcompilerstate: blockcompilerstate` → both globals declared in blockcompiler.js:1 and :5.
- blockcompilers.js has NO `compileblock`, `makecompilerconstants`, or extension registry; blockcompiler.js has NO per-type compiler body.

Conclusion: blockcompiler.js is the **front door** (naming/registration/dispatch), blockcompilers.js is the
**implementation registry**. Removing either breaks the other. The only real hazard is the three-character
name collision `createblockcompilerconstants` (singular file, L18) vs `createblockcompilers` (plural file, L818)
vs `makecompilerconstants` (singular file, L94) — three near-identical names for three unrelated things.

Duplicate function names across the two files: **none**. Verified by full enumeration of both declaration
lists (section 3). The duplicates that DO exist in this group are elsewhere and are listed in section 4.

Side note: `js/factory/.fuse_hidden007000390000020b` (60346 bytes) sits beside blockcompilers.js (61382).
It is a fuse/NTFS unlink artefact, ~1 KB smaller than the live file, i.e. a stale shadow copy of
blockcompilers.js left by the mount. Not part of the 9-file contract; do not treat as source.

---

## 1. blockcompiler.js — 149 lines, 5608 bytes

**Concern:** constants table + frozen extension registry + `compileblock` dispatcher; the only place that
knows block *type verbs* and the only place that assembles constants → analyzers → compilers.
**SINGLE** concern (one facade). Sub-ranges: constants 18-32; registry 38-86; assembly 94-115; dispatch 121-149.

### Top-level declarations
| name | kind | params | lines | body |
|---|---|---|---|---|
| blockcompilerstate | var | — | 1 | 1 ln (`{level: createverbosityconstants().DEBUG}`) |
| frontendbase | var | — | 3 | 1 ln (`window.location.origin + '/'`) |
| blockcompilertools | var (object) | — | 5-16 | 12 ln, live-parsesource adapter chain |
| createblockcompilerconstants | function | () | 18-32 | 15 ln, 14 verbs + 5 inherited keys |
| blockcompilerextensionsref | var (object) | — | 38-44 | 7 ln, frozen `{blocktypes,compilers,analyzers}` |
| getblockcompilerextensions | function | () | 46-48 | 3 ln |
| registerblockcompilerextension | function | (KIND, KEY, VALUE) | 50-68 | 19 ln |
| unregisterblockcompilerextension | function | (KIND, KEY) | 70-86 | 17 ln |
| makecompilerconstants | function | (options) | 94-115 | 22 ln |
| compileblock | function | (block, inherited, constants, options) | 121-149 | 29 ln |

### Duplicate candidates (in-file / group)
- None in-file by name. `registerblockcompilerextension` (50-68) and `unregisterblockcompilerextension`
  (70-86) are structural near-twins: same 4-line KIND/KEY guard, same copy-then-freeze block (L58-66 vs
  L75-84). Difference: unregister skips the key and returns bool. They could share one `rebuild(KIND,next)` helper.
- Cross-group: `compileblock` is the only definition; blockcompilers.js:269 calls it. No duplicate.

### Comments
0 real comments. Whitespace-only placeholder runs at 33-37 (5), 88-93 (6), 117-120 (4) — these look like
stripped comment blocks, not de-indentation.

### Contract surface (callable from elsewhere)
`blockcompilerstate` (1), `frontendbase` (3), `blockcompilertools` (5), `createblockcompilerconstants` (18),
`blockcompilerextensionsref` (38), `getblockcompilerextensions` (46), `registerblockcompilerextension` (50),
`unregisterblockcompilerextension` (70), `makecompilerconstants` (94), `compileblock` (121).

### Module artefacts / globals
No module/exports/import. Everything lands on global scope. `frontendbase` is the only browser-location
dependency at load time; `blockcompilerstate` requires `createverbosityconstants()` to exist before this
file evaluates (hard load-order edge).

### Anomalies
- **Dead branch, L125-133.** Guard already proved `typeof block.behaviour !== 'function'`; L126 then sets
  `hasbehaviour = typeof block.behaviour !== 'function'` (same predicate) and L129 tests `!hasbehaviour`,
  which is never true. The P5 violation can therefore never be raised from this branch.
- `frontendbase` (L3) has no reader in this file; is it consumed elsewhere? If not, dead global.
- `blockcompilertools.parsesource` is snapshotted at load (L6-15), so a parser defined after this file loads
  is silently ignored by the `typeof` fallbacks.
- No function over 80 lines.

---

## 2. blockcompilers.js — 1435 lines, 61382 bytes

**Concern:** the compiler registry: `createblockcompilers()` returns one closure per block verb (fn, api,
fetch, writer, canonical, io, domquery, crypto, wait, executionquery, loader, captureerror, theory,
assertion) plus the shared helpers those closures need.
**MULTI** — clearly separable sub-concerns:
- property/IO assembly: 1-81 (buildproperties, buildblockproperties)
- payload/response mappers: 83-103
- error + result shaping: 105-142 (createerrorcontext, unwrap, wrapblockresult)
- captureerror block: 148-274 (makecaptureerror, submitwrapped)
- http (api/fetch) block: 280-365
- loader block: 367-478
- theory debug + AST fixpoint engine: 484-816
- the registry itself: 818-1435 (fn 821, api 834, fetch 835, writer 837, canonical 934, io 1001,
  domquery 1018, crypto 1187, wait 1202, executionquery 1212, loader 1237, captureerror 1242,
  theory 1246, assertion 1393)

### Top-level declarations
| name | kind | params | lines | body |
|---|---|---|---|---|
| buildproperties | function | (merged, inherited) | 1-7 | 7 |
| buildblockproperties | function | (merged, inherited, io, env) | 9-81 | 73 |
| buildpayload | function | (mappingobj, data) | 83-92 | 10 |
| buildresponse | function | (mappingobj, raw) | 94-103 | 10 |
| createerrorcontext | function | (id, stagetype) | 105-119 | 15 |
| unwrap | function | (response) | 121-131 | 11 |
| wrapblockresult | function | (response, sig) | 133-142 | 10 |
| makecaptureerror | function | (wrapped, policy) | 148-262 | 115 |
| submitwrapped | function | (block, env) | 264-274 | 11 |
| compilehttpblock | function | (merged, id, sig, istextual, options) | 280-365 | 86 |
| loaderexpressionsignature | function | (merged, id) | 367-385 | 19 |
| compileloaderblock | function | (merged, id, sig) | 387-478 | 92 |
| buildtheoriesdebug | function | (block, leafast, deps) | 484-609 | 126 |
| removenodefromast | function | (ast, node) | 623-655 | 33 |
| countnodes | function | (ast) | 660-672 | 13 |
| runregionfixpoint | function | (theories, initial_ast, deps) | 680-718 | 39 |
| runnamefixpoint | function | (theories, leaf_value, deps) | 725-799 | 75 |
| buildtheoriesdebug_full | function | (theories_block, original_input, deps, mode, fixpoint_result) | 805-816 | 12 |
| createblockcompilers | function | (blocktypes, inheritedkeys, options) | 818-1435 | 618 |

19 top-level functions; nested closures inside them: resolvefield (290), resolvestate (406), assertinputs (414),
sendloading (422), release (432), pollstep (436), launchbackgroundpoll (465), summarize_leaf (494),
evalwitness (511), evaltheory (532), loop (689 / 740), process_region (736), step (627 / 662 / 792),
defaultpolicy (157), contextfor (159), errorfromcontext (169), onfailed (175), onexecuted (179),
behaviour (183), cleanup/settle/attemptsubmit/handlefailure/handlesuccess (191-229).

### Duplicate candidates
- **buildpayload (83-92) vs buildresponse (94-103)** — the strongest in-file pair. Both are recursive
  `Object.keys(...).reduce` over a mapping descriptor with a function branch and an object branch.
  Exact differences: payload uses `mappingdef.from !== undefined ? data[mappingdef.from] : buildpayload(...)`
  (88) and falls through to `result[fieldkey] = mappingdef` (89); response uses a 3-way chain
  (`from` → `buildresponse` → `raw[mappingdef]`) at 98-100. Payload never reads `raw[...]` by key; response
  never copies a literal. Two mappers, one shape.
- **runregionfixpoint (680-718) vs runnamefixpoint (725-799)** — same skeleton: `countnodes()+1` as
  `max_iterations`, `loop()` tail recursion, `if (!rr || rr.score === 0)` early trace push, then
  `removenodefromast` + `if (countnodes(current)===0)`. The `iteration_trace.push({...})` object literal is
  repeated verbatim 5× inside runnamefixpoint (751, 756, 762, 771, 781) and 4× in runregionfixpoint
  (693, 698, 705, 710) — 9 near-identical trace records.
- **bootloader/appinit twins** — not in this file; see mailboxconfig.js §9 (exact duplicate pair in the group).
- **compilefnblock (fnblock.js 585-619) vs writer compiler (837-928)** — copy-paste prologue:
  `buildblockproperties → inputs = properties.inputs||{} → deps = properties.deps||{} →
  Promise.resolve(fn(inputs,deps,properties))`. Only the post-processing differs. Same for canonical (934-999).
- No duplicate function NAMES between this file and blockcompiler.js (0/19 vs 0/6).

### Comments
Exactly 2 runs, both `//`:
- 34-36 (3 lines): "Block deps resolve from the GLOBAL SCOPE and nowhere else… the manifest's `provides` is
  only a post-load existence claim." — states the authority rule.
- 930-933 (4 lines): "O-19 / O-22 / D-25, D-26 — the conversion block… rules it carries are OVERRIDES over
  the framework's frozen default set." — the only comment run >3 lines in the whole group.
0 `/* */`. **No `//` or `/*` occurs inside any string/template/regex literal** — the only embedded-slash
literals are the sentinel markup at 855-856 (`data-writer-proof-id`, `style="display:none"`) and the
`'[BLOCKCOMPILER]'` prefixes; none begin a comment. Scanner is safe: no regex literal anywhere in the file.

### Contract surface
`buildproperties` (1), `buildblockproperties` (9), `buildpayload` (83), `buildresponse` (94),
`createerrorcontext` (105), `unwrap` (121), `wrapblockresult` (133), `makecaptureerror` (148),
`submitwrapped` (264), `compilehttpblock` (280), `loaderexpressionsignature` (367), `compileloaderblock` (387),
`buildtheoriesdebug` (484), `removenodefromast` (623), `countnodes` (660), `runregionfixpoint` (680),
`runnamefixpoint` (725), `buildtheoriesdebug_full` (805), `createblockcompilers` (818).

### Module artefacts / globals
No module system. Implicit globals relied on (never declared here): `cloneobject`, `logdebug`,
`logblockdebug`, `logwarn`, `compilepathaccessor`, `containspathaccessorchars`, `mailboxresolve`,
`APIACTORNAMES`, `RENDERACTORNAMES`, `EXECUTIONACTORNAMES`, `DEBUGACTORNAMES`, `BROADCASTNAMES`,
`SUBSCRIBEBROADCAST`, `UNSUBSCRIBEBROADCAST`, `REGISTERCCCHANDLER`, `UNREGISTERCCCHANDLER`,
`sendandawait`, `makegenerator`, `createpersistentelementwrapper`, `wrapcompiledfn`, `EXPECTELEMENT`,
`GENERATETAG`, `SENDINSTRUCTION`, `getwritertransformerset`, `mergewritertransformers`,
`iscanonicalmember`, `txtmergerules`, `txtcommandsfromrules`, `txconvert`, `frameworkblockfn`,
`frameeworkblockids`→`frameworkblockids`, `maketheoryblock`, `maketheoryfunction`, `addtheoryfunction`,
`maketheory`, `makewitness`, `runtheories`, `THEORYCONSUMECHANNEL`, `blockcompilerstate`,
`blockcompilertools`. This file is the largest single consumer of ambient globals in the group.

### Anomalies
- 5 functions over 80 lines: `createblockcompilers` 618, `buildtheoriesdebug` 126, `makecaptureerror` 115,
  `compileloaderblock` 92, `compilehttpblock` (86, spanning 280-365).
- L155 uses `defaultpolicy` before its declaration at L157 — legal (hoisted) but reads as a forward reference.
- L58 hardcodes `merged.type === 'fn' || merged.type === 'writer'` while every other site uses
  `blocktypes.fn` / `blocktypes.writer`. If a host extends `blocktypes`, this gate silently misses.
- domquery compiler 1018-1185 contains a 42-case `switch` (1069-1110) mapping command → actor name, i.e. a
  verb table expressed as control flow; it duplicates the string list in domqueryconfig-style extents
  (domqueryconstants.js carries 11 of the same verbs: gethtml/getvalue/getstyle/getposition/getlayout/
  sethtml/setposition/setstyle/setvalue/setlayout/toggleclass/property).
- `unwrap` (121-131) has no caller in this file; either dead or cross-file only.
- `submitwrapped` (264-274) rebuilds compiler constants per call (`makecompilerconstants({})`) inside the
  retry path — per-attempt recompilation of the inner block.
- Empty catch bodies at 131, 212, 1375, 1380 swallow diagnostics.

---

## 3. callwithstack.js — 155 lines, 6037 bytes

**Concern:** the single call wrappper that pushes a stack frame, snapshots pipestate/env for continuation
replay, applies optional type checks, and centralises failure→DEBUGACTOR reporting.
**MULTI-light:** clone/util 3-49 (safeshallowclone, applyccc), the wrapper 51-155.

### Top-level declarations
| name | kind | params | lines | body |
|---|---|---|---|---|
| callstackstate | var | — | 1 | 1 (`initialevalstack()`) |
| safeshallowclone | function | (obj) | 3-20 | 18 |
| applyccc | function | (fn, typecheck) | 22-49 | 28 |
| callwithstack | function | (initialstate, label, type, fn, args, options) | 51-155 | 105 |

### Duplicates
`safeshallowclone` L5 `JSON.parse(JSON.stringify(obj))` vs its own manual walk L7-18; the manual branch
re-implements the same clone and recurses (L14). `applyccc` builds the same
`err + err.diagnostic = {...}` shape twice (31-33, 41-43) — identical diagnostic envelope, different KIND.
No name duplicates in group.

### Comments
0. Whitespace runs at 92-95 (4) and 109-121 (13) — the 13-line hole is where the notify policy was
presumably deleted; `options.suppressshow` at 122 now guards a block that had 13 lines of setup above it.

### Contract surface
`callstackstate` (1), `safeshallowclone` (3), `applyccc` (22), `callwithstack` (51). `callwithstack` is
called from fnblock.js:603 and blockcompilers.js:1010.

### Module artefacts / globals
None. Implicit globals: `initialevalstack`, `pushframe`, `popframe`, `snapshotstack`, `SENDINSTRUCTION`,
`GENERATETAG`, `DEBUGACTORSHOWTYPENAME`, `HTMLElement`, `Node`.

### Anomalies
- `callwithstack` 105 lines (>80) with 4 nested closures inside a Promise executor.
- `initialstate` param (51) is never used — the function reads/writes the module-level `callstackstate`
  instead, so per-call isolation is not real.
- L153 `promise.cont = k` attaches a resolve function to the returned Promise; downstream code can settle
  it out of band, bypassing popframe (frame leak if consumer ignores it).
- `catch (notifyerr) {}` L131 and `catch (e3) {}` L141 discard errors.

---

## 4. closureconsolidator.js — 117 lines, 3062 bytes

**Concern:** lifts repeated literal bindings out of N element closures into one shared prologue and
re-emits a single program body keyed by element id. Text-level, line-oriented (no parser).
**SINGLE** (one pipeline: parse → collect → rewrite → emit). Ranges: 2-18 decl parse, 25-62 binding/rewrite,
64-117 assembly.

### Top-level declarations
| name | kind | params | lines | body |
|---|---|---|---|---|
| parsevardecl | function | (line) | 2-18 | 17 |
| collectbindings | function | (closuresource) | 25-48 | 24 |
| rewriteclosurewithshared | function | (closuresource, sharedmap) | 50-62 | 13 |
| consolidateclosures | function | (entries) | 64-117 | 54 |

### Duplicates
`collectbindings` (25-48) and `rewriteclosurewithshared` (50-62) both re-split and re-trim the same source
(`String(x||'').split('\n')`, `parsevardecl` per line) — two full passes over identical input per entry.
No cross-group duplicates.

### Comments
0. Leading blank line 1; run 19-24 (6 blanks).

### Contract surface
`parsevardecl` (2), `collectbindings` (25), `rewriteclosurewithshared` (50), `consolidateclosures` (64).

### Module artefacts / globals
None; pure string functions, no browser globals. Only `JSON.stringify` for element ids (98).

### Anomalies
- `parsevardecl` truncates at the first `=` (L7), so `var a = b === c` or `var a = {k:1}` mis-splits — the
  "literal" it shares may be half an expression. Line-oriented, so a multi-line literal is never shared.
- `collectbindings` stops the whole scan at the first line starting with `function`/`return`/`}` (L32-38),
  i.e. only the prologue before the first nested body is considered — intentional but fragile.
- `consolidateclosures` dedupes on literal *text*, so two identical literals with different intent are merged
  (shared names `shared0..N` are positional, so insertion order changes emitted names).
- No function over 80 lines.

---

## 5. colorutils.js — 671 lines, 20690 bytes

**Concern:** pure colour math (rgb/hsl/oklab/oklch), harmony schemes, WCAG contrast search, and palette
generation with a bisection lightness solver — all consumed by domquery verbs (`palettegenerate`,
`optimizecontrast`, `verifycontrast`).
**MULTI** — 4 concern groups, each its own object:
- `colorcore` 30-283: conversions + parse + format (15 methods)
- `colorharmony` 285-414: schemes, scoring, emphasis (13 methods)
- `colorcontrast` 416-556: ratio, foreground search, palettes (6 methods)
- `colorpalettes` 565-671: lcurve/clamp/solvel/generate (4 methods)

### Top-level declarations
| name | kind | params | lines | body |
|---|---|---|---|---|
| rangemap | function | (count, fn) | 2-4 | 3 |
| colorcore | var (object) | — | 30-283 | 254 (15 methods) |
| colorharmony | var (object) | — | 285-414 | 130 (13 methods) |
| colorcontrast | var (object) | — | 416-556 | 141 (6 methods) |
| colorpalettes | var (object) | — | 565-671 | 107 (4 methods) |

Largest methods: `getcontrastingpalette` 460-515 (56), `solvel` 606-661 (56), `parsecomponent` 78-113 (36),
`oklchtorgb` 160-195 (36), `hextorgb` 217-254 (38), `computeforeground` 426-443 (18+recursion).
Nested helpers: `hue2rgb` 59-66, `ishexdigit` 97-99 **and** 241-243, `tolinear` 272-275, `adjust` 434-440,
`findbestlight` 474-486.

### Duplicates
- **`ishexdigit` defined twice, bodies identical** (97-99 inside `parsecomponent`; 241-243 inside `hextorgb`).
  Same three-range predicate, same name, zero coupling — pure copy.
- **`linearchannel` (118-122) vs `tolinear` (272-275)** — same sRGB→linear transform, *divergent constants*:
  threshold `0.04045` + `/12.92` at 120-121 versus `0.03928` + `/12.92` at 274. Two answers to one question;
  WCAG luminance (269-278) and Oklab (199-211) will disagree near the knee.
- **`Math.round(Math.max(0, Math.min(1, x)) * 255)` written 6×** (178-180, 189-191) while
  `colorpalettes.clamp` (590-594) exists and is never called by them.
- `hextorgb` hex validation (231-250) re-derives the hex-digit test that `parsecomponent` already owns.
- `pad2` (213-215) only pads below 16 while `'#'+join('')` needs 2 digits — correct, but `toString(16)`
  for 0-15 yields one char, and the guard is `< 16` not `< 16` on the *nibble*; works only because
  parsecomponent caps at 255.

### Comments
0 real comments. Whitespace-only runs: 5-29 (25 blanks), 115-117, 124-125, 140-141, 156-159, 197-198,
558-564 (7), 566-570, 589, 596-605 (10), 663-664. The pre-`lcurve`/`solvel` runs (566-570, 596-605) look
like stripped doc comments for interpolation and bisection semantics — the algorithm most in need of docs
has none.

### Contract surface
`rangemap` (2), `colorcore` (30, with `createcolorconstants`, `rgbtohsl`, `hsltorgb`, `parsecomponent`,
`linearchannel`, `linearrgbtooklab`, `oklabtolinearrgb`, `oklchtorgb`, `rgbtooklch`, `pad2`, `hextorgb`,
`rgbtohex`, `hsltohex`, `relativeluminance`, `extractinlinestyle`), `colorharmony` (285: `shifthues`,
`complementary`, `analogous`, `triadic`, `splitcomplementary`, `tetradic`, `monochromatic`, `shades`,
`tints`, `pick`, `colorharmonyscore`, `getharmoniouspalette`, `emphasize`), `colorcontrast` (416:
`contrastratio`, `computeforeground`, `contrastinglevel`, `emphaticlevel`, `getcontrastingpalette`,
`getoptimalforeground`), `colorpalettes` (565: `lcurve`, `clamp`, `solvel`, `generate`).

### Module artefacts / globals
None. No browser dependency except `extractinlinestyle` (280-282) which reads `el.style[prop]` — the only
DOM touch in an otherwise pure module.

### Anomalies
- **`colorpalettes.clamp` (590) has no caller anywhere in this file** — dead (external callers unverified).
- **Self-passing pattern**: nearly every method takes its own container as a trailing arg (`colorcore`,
  `colorharmony`, `colorcontrast`) and calls `colorcore.foo(..., colorcore)`. ~40 occurrences. Any caller
  passing a look-alike object silently gets different behaviour; it is a manual dependency-injection idiom
  with no enforcement.
- `getcontrastingpalette` (460-515) nests `saturations.reduce` inside `candidatehues.reduce` (488-499) and
  recurses via `findbestlight` up to 30 attempts per (hue,sat) pair → up to 9*4*30 contrast evaluations per
  call, each doing 2 hex→rgb parses.
- `colorcore.hsltorgb` (51-76) and `hsltohex`→`rgbtohex`→`parsecomponent` round-trip string→number→string
  on every harmony expansion.
- No function/method over 80 lines.

---

## 6. contract.js — 55 lines, 1801 bytes

**Concern:** validates and freezes a CONTRACT assertion list (`{desc,input,test,fields}`) into the
`{element:'CONTRACT', assertions:[...]}` value that assertion blocks consume (blockcompilers.js:1398).
**SINGLE.** Ranges: guard 13-17, per-entry validation 18-50, freeze 51-54.

### Top-level declarations
| name | kind | params | lines | body |
|---|---|---|---|---|
| makecontract | function | (assertions) | 12-55 | 44 |

### Duplicates
Five sequential `if (bad) { var eN = new Error(...); eN.diagnostic = {KIND:'makecontract-invalid-*'}; throw }`
blocks (19-43) — one repeated shape, five times, differing only in KIND/message.

### Comments
0. Leading run 1-11 (11 blanks).

### Contract surface
`makecontract` (12) only.

### Module artefacts / globals
None. `Object.freeze` on entry, fields slice, and outer value.

### Anomalies
- L25 message says "must be a non-empty **lowercase** string" but nothing checks lowercase — misleading contract.
- Error messages/`diagnostic.KIND` use mixed conventions (`makecontract-invalid-*` vs the `[KIND]` bracket
  style used everywhere else in the group).
- No function over 80 lines (44).

---

## 7. domqueryconstants.js — 34 lines, 493 bytes

**Concern:** three frozen verb lists partitioning domquery commands into getters, setters and the full
message set.
**SINGLE** (pure data).

### Top-level declarations
| name | kind | lines | body |
|---|---|---|---|
| domquerygetters | var (frozen array) | 22-25 | 8 verbs |
| domquerysetters | var (frozen array) | 27-29 | 6 verbs |
| domquerymessages | var (frozen array) | 31-34 | 12 verbs |

### Duplicates
`domquerymessages` (31-34) is almost exactly getters ∪ setters: it repeats all 8 getters (22-24) and all 6
setters (27-28) verbatim plus `property`. Only `getelements`, `panelayout`, `palettegenerate`,
`check*/correct*`, `verify*` are absent — so the authoritative command set lives in blockcompilers.js's
switch (1069-1110), not here. Two overlapping literal tables for one vocabulary.

### Comments
0. Leading run 1-21 (21 blanks) — two-thirds of the file is blank.

### Contract surface
`domquerygetters` (22), `domquerysetters` (27), `domquerymessages` (31).

### Module artefacts / globals
None; `Object.freeze` arrays.

### Anomalies
- Data-only 34-line file with 21 leading blank lines; the three tables disagree with the 42-case switch in
  blockcompilers.js (users of these arrays see an 11-verb subset).
- `property` appears only in `domquerymessages`, not in either partition — asymmetric by design but
  undocumented.
- No functions.

---

## 8. fnblock.js — 619 lines, 20161 bytes

**Concern:** fn/writer block *analysis* — revivability checks, free-identifier resolution, input/deps usage
analysis, the analyzer table, and the fn compiler itself.
**MULTI** — three concerns:
- revivability + source scanning: 1-244
- analysis engine: 265-540
- analyzer table + fn compiler: 546-619

### Top-level declarations
| name | kind | params | lines | body |
|---|---|---|---|---|
| creatednaserializerconstants | function | () | 1-5 | 5 |
| containsidentifier | function | (src, target) | 11-32 | 22 |
| stripcomments | function | (src) | 37-66 | 30 |
| checkfnvalue | function | (fn, label, defaultfnkeys) | 72-91 | 20 |
| validaterevivablefunctionblock | function | (block, blocktypes, constants) | 93-100 | 8 |
| containsstyleaccess | function | (source) | 106-244 | 139 |
| MATCHESTYPES | function | (VALUE, SPEC) | 265-274 | 10 |
| DESCRIBEOBSERVED | function | (VALUE) | 276-281 | 6 |
| mapoutputs | function | (rawresult, outputkeys, outputtypes) | 283-319 | 37 |
| assertdefinedinputs | function | (blockid, iokeys, env, accessor, allowundefined) | 325-345 | 21 |
| analyzecontainerusage | function | (src, container, declared, opts) | 351-428 | 78 |
| analyzeinputusage | function | (src, declared) | 430-432 | 3 |
| analyzedepusage | function | (src, declared) | 434-436 | 3 |
| analyzefnblock | function | (block, depsmap, env, parser) | 438-540 | 103 |
| createblockanalyzer | function | (rules) | 546-562 | 17 |
| createblockanalyzers | function | (blocktypes, dnaconstants) | 564-579 | 16 |
| compilefnblock | function | (merged, id, sig, inheritedproperties, options, runtime) | 585-619 | 35 |

17 top-level functions. Nested: skipident/scan (14-31), ishexdigit-ish helpers absent here but `isidstart`
(112-114), `isidchar` (115-117), scanline/scanblock/scanstring/maskpass (119-168), skipspacesat (173-178),
scanident (179-183), pass2 (189-210), skipwhitespaceafterstyle (213-221), findidstart (222-227), pass3 (228-243),
scan (294-317), scan (328-333), recordname/isident/isdot/iseq/bindaliases/collectreads (364-417).

### Duplicates
- **`stripcomments` (37-66) vs `containsstyleaccess`'s masking passes (106-244)** — two independent
  scanners for the same problem (skip `//`, skip `/* */`, respect `'`/`"`/`` ` `` quotes and backslash
  escapes). stripcomments is iterative; containsstyleaccess is trampolined and adds a 3-pass identifier
  analysis. ~60 lines of overlapping tokenising logic in one file.
- `containsidentifier` (11-32) re-walks identifiers that `parsecontainerusage`'s tokenizer (358) also walks.
- `analyzeinputusage`/`analyzedepusage` (430-436) are 1-line delegates to `analyzecontainerusage` with only
  the `aliases` flag differing — deliberate, but they are the only two of 17 functions that are pure aliases.
- Cross-group: `createblockanalyzer` (546) defines a generic rule-driven analyzer that **nothing calls** —
  `createblockanalyzers` (564) builds its analyzers by hand instead. Dead factory.

### Comments
0 real comments. Whitespace runs: 6-10 (5), 33-36 (4), 67-71 (5), 101-105 (5), **246-264 (19 blanks)**,
320-324 (5), 542-545 (4), 580-584 (5). The 19-line hole at 246-264 sits between `containsstyleaccess` and
`MATCHESTYPES` — the largest comment hole in the group.

### Contract surface
All 17 names above; callers today: blockcompiler.js:96 (`creatednaserializerconstants`), :103
(`createblockanalyzers`); blockcompilers.js:68 (`analyzefnblock`), :19/:325 (`assertdefinedinputs`),
:573 (`validaterevivablefunctionblock`); fnblock.js:573 internally. `mapoutputs`, `MATCHESTYPES`,
`DESCRIBEOBSERVED`, `checkfnvalue`, `containsidentifier`, `stripcomments`, `compilefnblock`,
`createblockanalyzer` are exported but have no in-group caller.

### Module artefacts / globals
None. Implicit globals: `isidentifierpart`, `isidentifierstart`, `trampoline`, `tokenize`,
`fnmaxsourcechars`, `frameworkblockids`, `parsesource`, `logdebug`, `logblockdebug`, `callwithstack`,
`compilepathaccessor`, `buildblockproperties`, `createerrorcontext`, `console`.

### Anomalies
- 2 functions over 80 lines: `containsstyleaccess` 139, `analyzefnblock` 103.
- **L587 `var blockcompilerstate = runtime.blockcompilerstate;` shadows the global declared in
  blockcompiler.js:1** — inside `compilefnblock` the name means a different object. Silent divergence risk.
- **L78 `if (fn.name === 'bound ')`** — compares a function's name to the literal `'bound '`; bound
  functions are named `bound <target>`, so this only fires for anonymous bounds. `indexOf('bound ') === 0`
  was almost certainly intended. Revivability check under-fires.
- Uppercase-style names `MATCHESTYPES` / `DESCRIBEOBSERVED` (265, 276) are the only SHOUTY_CASE functions in
  the group; everything else is lowercase.
- `containsstyleaccess` returns the result of `trampoline(pass3)(0)`, which per the trampoline idiom is
  either a thunk or a value depending on its contract — the boolean/function union at 243 is not obvious.
- Empty catch `catch (_) {  }` at 488 swallows the console.warn failure path.
- `analyzefnblock` L505 embeds a 22-name builtin allow-list as an inline array on one line — an
  unmaintainable literal that also duplicates knowledge of the global scope.

---

## 9. layoutdirectives.js — 335 lines, 9108 bytes

**Concern:** parses a `;`-separated directive DSL (`left-of: x, 8, px`) into directive objects and emits
inline CSS from them, with paired parser and emitter tables.
**MULTI** — parsers 21-108, emitters 111-231, the core object 235-335.

### Top-level declarations
| name | kind | params | lines | body |
|---|---|---|---|---|
| hasobj | function | (obj, key) | 16-18 | 3 |
| dpedge | function | (d, params) | 21-25 | 5 |
| dpbetween | function | (d, params) | 27-37 | 11 |
| dpvaluewithcontainer | function | (d, params) | 39-42 | 4 |
| dpvalue | function | (d, params) | 44-46 | 3 |
| dpanchor | function | (d, params) | 48-52 | 5 |
| dpzstack | function | (d, params) | 54-57 | 4 |
| dpmode | function | (d, params) | 59-61 | 3 |
| dprespectmargins | function | (d, params) | 63-65 | 3 |
| dpoverflowmargins | function | (d, params) | 67-69 | 3 |
| dpscreencorner | function | (d, params) | 71-73 | 3 |
| dpflex | function | (d, params) | 79-88 | 10 |
| deleftof | function | (acc, d, offsetstr) | 111 | 1 |
| derightof | function | (acc, d, offsetstr) | 112 | 1 |
| deabove | function | (acc, d, offsetstr) | 113 | 1 |
| debelow | function | (acc, d, offsetstr) | 114 | 1 |
| dealign | function | (acc, d) | 116-120 | 5 |
| dejustify | function | (acc, d) | 122-125 | 4 |
| deimmerse | function | (acc, d) | 127-132 | 6 |
| deposition | function | (acc, d, offsetstr, positionmap) | 134-141 | 8 |
| deanchor | function | (acc, d) | 143-147 | 5 |
| dezstack | function | (acc, d) | 149-156 | 8 |
| deoverlap | function | (acc, d) | 158-164 | 7 |
| deoverflow | function | (acc, d) | 166-173 | 8 |
| derespectmargins | function | (acc, d) | 175-178 | 4 |
| deoverflowmargins | function | (acc, d) | 180-183 | 4 |
| descreencorner | function | (acc, d, offsetstr, positionmap, cornermap) | 185-192 | 8 |
| deflex | function | (acc, d) | 196-212 | 17 |
| createlayoutdirectives | function | () | 235-335 | 101 |
| directiveparsers | var (table) | — | 90-108 | 17 entries |
| directiveemitters | var (table) | — | 214-231 | 16 entries |

29 functions + 2 tables. Nested in the core object: `createlayoutconstants` (237-263), `parsedirectives`
(265-305), `parsepart` (270-286), `parseparts` (288-304), `generatecssfromdirectives` (307-329).

### Duplicates
- **`directiveparsers` (90-108) vs `directiveemitters` (214-231): 16 of 17 keys overlap, `between` is
  parse-only.** The two tables are the same vocabulary written twice; nothing enforces that they stay
  aligned, and they currently are not.
- `dpedge` (21-25) is reused for four verbs (left-of/right-of/above/below), whose emitters are four
  one-line functions (111-114) differing only in which margin field is set.
- `positionmap` entries 250-253 (`screen-top-left`…) are byte-identical to `cornermap` 257-260 — four
  duplicated literal style objects.
- `Object.keys(map[value]).forEach(k => { if (hasobj(map[value],k)) acc[k]=map[value][k] })` appears twice
  verbatim (deposition 136-138, descreencorner 187-189) — same copy loop, different map.
- Group-level: `dealign` (116-120) and `deimmerse` (127-132) both set `display:'flex'` + `justifyContent`;
  immerse hardcodes `alignItems:'center'` and `justifyContent:'center'` that dealign would set from `d.value`.

### Comments
0 real comments. Leading run 1-15 (15 blanks), 75-78 (4), 193-195 (3), 233-234 (2).
**No `//` or `/*` inside any string.** The DSL keys (`'left-of'`, `'z-stack'`, `'respect-margins'`) contain
hyphens, not slashes; safe for any scanner.

### Contract surface
`hasobj` (16), the 12 `dp*` parsers (21-88), the 16 `de*` emitters (111-212), `directiveparsers` (90),
`directiveemitters` (214), `createlayoutdirectives` (235 → returns `{layoutdirectivecore}` with
`createlayoutconstants`, `parsedirectives`, `generatecssfromdirectives`).

### Module artefacts / globals
None. Implicit global: `stylizercore.kebabcamel` at 323 — the module cannot emit `raw` properties without it.

### Anomalies
- **`between` is parsed but never emitted** (parser at 95 / dpbetween 27-37; no `between` key in
  directiveemitters 214-231). `dpbetween` also only ever sets `target1`/`target2`, which no emitter reads.
  The verb is dead end-to-end.
- **`generatecssfromdirectives(elementid, directives, breakpointmap, layoutdirectivecore)` accepts
  `breakpointmap` (308) and never reads it**, and filters OUT every directive carrying `d.breakpoint`
  (314). Breakpoint parsing (293-299) therefore has no consumer: `@md:align:...` is parsed, tagged, then
  discarded. `elementid` (307) is also unused.
- `createlayoutdirectives` is 101 lines (>80) because it wraps three nested closures in one literal.
- `dpscreencorner` sets `d.corner`, while `dpanchor` sets `d.mycorner`/`d.targetcorner` — three spellings
  of "corner" in one DSL.

---

## 10. mailboxconfig.js — 80 lines, 1807 bytes

**Concern:** frozen timeout table + override resolution order (APPINIT* → BOOTLOADER* → default) and the two
setters that stamp those overrides onto `window`.
**SINGLE.** Ranges: tables 25-39, resolve 41-58, setters 60-80.

### Top-level declarations
| name | kind | params | lines | body |
|---|---|---|---|---|
| MAILBOXCONFIG | var (frozen object) | — | 25-31 | 5 numeric defaults |
| MAILBOXCONFIGFIELDORDER | var (array) | — | 33-39 | 5 field names |
| mailboxresolve | function | (field) | 41-58 | 18 |
| bootloadermailboxconfig | function | (cfg) | 60-69 | 10 |
| appinitmailboxconfig | function | (cfg) | 71-80 | 10 |

### Duplicates
- **`bootloadermailboxconfig` (60-69) vs `appinitmailboxconfig` (71-80): identical except the prefix
  literal** `'BOOTLOADER'` (66) vs `'APPINIT'` (77). Same guard, same FIELDORDER loop, same
  number/isFinite/>0 predicate. Exact duplicate bodies, 2×10 lines.
- `MAILBOXCONFIG` keys (26-30) are repeated as string literals in `MAILBOXCONFIGFIELDORDER` (34-38) — the
  order table duplicates the key list of the frozen object with no derivation from `Object.keys`.
- `mailboxresolve` reconstructs both prefixes (`'APPINIT'+upper`, `'BOOTLOADER'+upper`, 50-51) that the two
  setters also build — three sites know the prefix convention.

### Comments
0. Leading run 1-24 (24 blanks) — the file is 80 lines, 24 of them empty at the top.

### Contract surface
`MAILBOXCONFIG` (25), `MAILBOXCONFIGFIELDORDER` (33), `mailboxresolve` (41), `bootloadermailboxconfig` (60),
`appinitmailboxconfig` (71). `mailboxresolve` is called from blockcompilers.js at 310, 400, 401, 890, 952,
1144, 1196, 1231.

### Module artefacts / globals
`window.APPINIT*` / `window.BOOTLOADER*` are the only globals written (66, 77); reads are guarded by
`typeof window !== 'undefined'`.

### Anomalies
- Two 10-line twins that differ by one string literal (see Duplicates).
- `MAILBOXCONFIG` is frozen but the *real* effective config lives on `window` — the frozen table is only a
  fallback, so "frozen config" is misleading.
- `mailboxresolve` accepts only positive finite numbers from window (53, 55); a legitimate `0` override is
  indistinguishable from "unset".
- No function over 80 lines.

---

## 11. Cross-group duplicate / near-duplicate register

| # | name(s) | site A | site B | bodies |
|---|---|---|---|---|
| 1 | bootloadermailboxconfig / appinitmailboxconfig | mailboxconfig.js 60-69 | mailboxconfig.js 71-80 | identical except `'BOOTLOADER'` vs `'APPINIT'` (66 vs 77) |
| 2 | ishexdigit | colorutils.js 97-99 | colorutils.js 241-243 | byte-identical predicate |
| 3 | linearchannel / tolinear | colorutils.js 118-122 | colorutils.js 272-275 | same intent, thresholds 0.04045 vs 0.03928 (divergent) |
| 4 | buildpayload / buildresponse | blockcompilers.js 83-92 | blockcompilers.js 94-103 | same recursive mapper, different leaf rules (88-89 vs 98-100) |
| 5 | runregionfixpoint / runnamefixpoint | blockcompilers.js 680-718 | blockcompilers.js 725-799 | same loop skeleton, 9 repeated trace literals |
| 6 | compilefnblock / writer-compiler prologue | fnblock.js 585-619 | blockcompilers.js 837-928 | copied `buildblockproperties → inputs/deps → Promise.resolve(fn(...))` prologue |
| 7 | stripcomments / containsstyleaccess masking | fnblock.js 37-66 | fnblock.js 106-244 | two independent comment/string scanners |
| 8 | registerblockcompilerextension / unregister… | blockcompiler.js 50-68 | blockcompiler.js 70-86 | same guard + copy/freeze block, unregister skips key |
| 9 | directiveparsers / directiveemitters | layoutdirectives.js 90-108 | layoutdirectives.js 214-231 | 16/17 keys shared, `between` orphaned in parsers |
| 10 | positionmap ∪ cornermap | layoutdirectives.js 250-253 | layoutdirectives.js 257-260 | four identical `{position:'fixed',...}` literals |
| 11 | domquery verb lists | domqueryconstants.js 22-34 | blockcompilers.js 1069-1110 | 11-verb array vs 42-case switch, no derivation |
| 12 | buildtheoriesdebug (called twice) | blockcompilers.js 484-609 | blockcompilers.js 805-816 | `_full` re-runs the whole debug build on a snapshot, not a wrapper |

**blockcompiler.js ↔ blockcompilers.js: 0 shared function names** (see §0). The only collisions are the
three near-identical factory names `createblockcompilerconstants` (blockcompiler.js:18),
`makecompilerconstants` (blockcompiler.js:94), `createblockcompilers` (blockcompilers.js:818).

---

## 12. Group-level anomalies summary

Functions >80 lines (7): blockcompilers.js `createblockcompilers` 618, `buildtheoriesdebug` 126,
`makecaptureerror` 115, `compileloaderblock` 92, `compilehttpblock` 86; fnblock.js `containsstyleaccess`
139, `analyzefnblock` 103; layoutdirectives.js `createlayoutdirectives` 101; callwithstack.js
`callwithstack` 105. (That is 8 counting createlayoutdirectives and callwithstack.)

Dead / unreachable:
- blockcompiler.js 125-133 — `!hasbehaviour` branch cannot fire (predicate restated, not negated).
- fnblock.js `createblockanalyzer` 546-562 — factory never called.
- layoutdirectives.js `between` — parsed (95), never emitted; `breakpointmap`/`elementid` params unused (307-308).
- colorutils.js `clamp` 590-594 — no in-file caller.
- blockcompilers.js `unwrap` 121-131 — no in-file caller.
- blockcompiler.js `frontendbase` 3 — no in-file reader.

Structural:
- Zero `/* */` comments in the entire group; only two `//` runs, both in blockcompilers.js (34-36, 930-933).
- Every file opens with a run of blank lines (11-24 for the small data files) that almost certainly held
  licence or section comments before a strip pass. Largest internal hole: fnblock.js 246-264 (19 blanks).
- No `//` or `/*` inside any string, template or regex literal in any of the ten files; there are no regex
  literals at all (context claim confirmed by reading).
- No module/exports/require/import anywhere: 100% flat globals; blockcompilers.js alone depends on ~40
  ambient names.
- Load-order edges: blockcompiler.js:1 needs `createverbosityconstants` pre-defined; blockcompilers.js:14
  needs `blockcompilerstate`; layoutdirectives.js:323 needs `stylizercore`; fnblock.js needs `trampoline`,
  `tokenize`, `isidentifierpart`.
- Shadowing: fnblock.js:587 declares a local `blockcompilerstate` that hides the global from blockcompiler.js:1.
