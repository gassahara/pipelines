# READ_G1 — structural read of `js/*.js` (group G1, 10 files)

Method: `ls` for the directory listing, then one `read_file` per file, whole file, no pagination
needed (all files < 2000 lines / < 100k chars; every read returned `truncated: false`). No grep,
no regex, no scanners were used; all counts below are hand enumerations over the returned text.
Total 1974 lines across the 10 files.

Global caveat stated once here: line numbers are 1-based as returned by `read_file`. "body size"
is `end - start + 1` including the signature line.

---

## 0. Directory listing (files only, subdirectories excluded)

| file | bytes | total_lines |
|---|---|---|
| bootloader.js | 19282 | 378 |
| context.js | 1140 | 29 |
| debugformatter.js | 2819 | 63 |
| evalstack.js | 1533 | 64 |
| frameworkblocks.js | 3532 | 131 |
| messageregistry.js | 8505 | 277 |
| messagetypes.js | 7755 | 218 |
| typesystem.js | 17047 | 421 |
| utils.js | 9393 | 260 |
| verbosity.js | 3704 | 134 |

Subdirectories present, not part of G1: `actors/`, `blocks/`, `constants/`, `factory/`,
`functorial/`, `fundamental/`, `nodes/`, `renderers/`, `types/`.

---

## 1. `js/bootloader.js` — 378 lines

**Concern.** This file is the load-order manifest plus the script-injection boot driver: it embeds
the ordered list of source files with the global names each is expected to define, appends `<script>`
tags for them sequentially, and then runs post-load "does the name exist" / "is the actor handler
registered" audits. It is the only file in G1 that talks to the DOM loader and the only one that
owns a data table rather than behaviour.

**SINGLE or MULTI.** MULTI — three sub-concerns:
- (a) `pipelinesmanifest`, the declarative load table of 58 entries — lines 1–276.
- (b) existence/registration auditing (`getroot`, `checkexistence`, `checkregistration`,
  `checkstateregistration`) — lines 278–311.
- (c) boot driving and script injection (`runpipelineboot`, `pipelinesbase`, `bootpipeline`) —
  lines 313–378.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `pipelinesmanifest` | var-object (array, 58 object entries) | – | 1–276 | 276 |
| `getroot` | function | – | 278–280 | 3 |
| `checkexistence` | function | `entry` | 282–292 | 11 |
| `checkregistration` | function | `entry` | 294–304 | 11 |
| `checkstateregistration` | function | `entry` | 306–311 | 6 |
| `runpipelineboot` | function | `loadprogram, report, manifest` | 313–352 | 40 |
| `pipelinesbase` | var (string, `"FRAMEWORK/js/"`) | – | 354 | 1 |
| `bootpipeline` | function | `ondone, options` | 355–378 | 24 |

Nested: `aggregate` (320–335) and `loadnext` (337–350) inside `runpipelineboot`;
`loadscript` (357–369) inside `bootpipeline`.

Manifest entry count by enumeration (58): mailboxconfig, tuning/limits, contract, tokenscanner,
parser, fnblock, domqueryconstants, theory, messagetypes, verbosity, maybe, evalstack,
callwithstack, colorutils, closureconsolidator, actorcore, layoutdirectives, domref, typesystem,
stylizerutilities, debugformatter, utils, writertransformers, dbactor, mailactor, worldmapactor,
apiactor, debugactor, executionactor, context, renderactorprimitives, renderactormetrics,
renderactorevents, renderactorstyle, renderactorhandlerqueries, renderactorhandlersetters,
renderactorhandlerlayout, renderactorhandlertheme, renderactorhandlerio,
renderactorhandlercanonical, renderactor, frameworkblocks, txnode, txcanonical, txdetect, txentry,
txtransformset, txblocks, txconvert, txprojection, txtypes, ruleblocks, pipelinecompilers,
blockcompilers, pipelineorchestration, pipelinediagnostics, blockcompiler, hypervisoractor.

**Near-duplicate candidates inside this file.**
- The 10 render-actor shard rows (lines 145–176) are the same template repeated: each has
  `src: 'actors/renderactorNN.js'`, `source: 'actors/renderactor.js'`, `provides: [...]`. The only
  difference between rows is the `src` string and the contents of `provides` (four of the ten have
  `provides: []`, i.e. a shard that claims nothing, which `checkexistence` therefore cannot check).
- The 4 block-compiler shard rows (219–227, 228–232, 233–241, 242–247) repeat
  `source: 'factory/blockcompiler.js'` with only `src` and `provides` varying. The 5th row
  (248–251) is the same shape but omits `source`.
- `checkexistence` (282–292) and `checkregistration` (294–304) are near-duplicates: identical
  `var missing = []; entry.X.forEach(... push ...); return { ok: missing.length === 0, missing }`
  skeleton; the difference is the predicate (`typeof root[name] === 'undefined'` vs
  `typeof RESOLVEHANDLER(entry.owner, type) !== 'function'`) and the early-out on `!entry.owner`.
- `checkstateregistration` (306–311) is a third variant of the same skeleton with a hard-coded
  `'WORLDMAPACTOR'` literal instead of an iteration.

**Comment inventory.** 1 comment run, total 3 lines.
- Line-comment runs: 1 — **283–285** (exactly 3 lines, the longest run in the entire group; it
  documents that `provides` is a one-directional post-load claim).
- Block `/* */`: 0. JSDoc `/** */`: 0. Banner separators: 0.
- Runs longer than 3 lines: **none**.
- `//` or `/*` INSIDE a string / template / regex: **none**. Strings in this file are `'factory/…'`,
  `'FRAMEWORK/js/'`, `'script'`, `'[bootloader] …'`; none contains a doubled slash. The backticks at
  284 and 285 live inside a line comment, not in code, so they are inert either way.

**Module artefacts.** None. No `require(`, no `module.exports`, no `import`/`export`, no
`window.X =` assignment. The only `window` uses are reads: line 279 `(typeof window !== 'undefined') ? window : globalThis`.

**Top-level globals defined (8).** `pipelinesmanifest`, `getroot`, `checkexistence`,
`checkregistration`, `checkstateregistration`, `runpipelineboot`, `pipelinesbase`, `bootpipeline`.

**Anomalies.**
- Functions over 80 lines: none (`runpipelineboot` at 40 is the largest).
- Repeated literal table: the 58-entry manifest, with 14 rows built from 2 shard templates
  (lines 145–176 and 219–251). `SUBMIT`, `EXPECT` and `GETACTIONRESULT` are claimed as provided by
  six different rows (worldmapactor 118, apiactor 122, debugactor 129, executionactor 139,
  renderactor 188, hypervisoractor 266) — the same three names asserted six times.
- Copy-paste: the shard rows keep a `source:` key that no code in G1 reads; nothing in this file or
  the other nine consumes `source`, `owner`, `types` or `exemptFromL1L2` — only `entry.src`,
  `entry.provides`, `entry.owner` and `entry.types` are read (286–303).
- Dead-ish code: `checkstateregistration` returns `{ ok: true }` for every owner except
  `WORLDMAPACTOR` (line 308) — a single special case compiled into the boot path.
- Formatting drift in the table: line 217 (`{ src: 'nodes/txtypes.js'`) is indented 4 spaces deeper
  than its neighbours and line 218 (`{ src: 'blocks/ruleblocks.js'`) has no indentation at all.
- Line 354 ends with a trailing space; `pipelinesbase` is a `var` between two functions, breaking
  the declaration grouping.
- `bootpipeline` touches `document.head` and `document.createElement` with no `typeof document`
  guard (358, 368) while `getroot` (279) is carefully guarded — inconsistent environment discipline
  in the same file.

---

## 2. `js/context.js` — 29 lines

**Concern.** Three one-liner-scale helpers over the world-map state: a factory that seeds the
initial env/state blob, a dispatch adapter that routes an update to the actor function or to the
patch sender, and an eta-expansion curry helper for selectors.

**SINGLE or MULTI.** MULTI (weakly) — two sub-concerns plus one triviality:
- (a) initial world-map construction / env seeding — lines 1–20.
- (b) world-map update dispatch — lines 22–27.
- (c) `select`, a bare eta-expansion wrapper — line 29.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `createinitialworldmap` | const-fn (`var x = function`) | `envoverrides` | 1–20 | 20 |
| `updateworldmap` | const-fn | `update` | 22–27 | 6 |
| `select` | const-fn | `selectorfn` | 29 | 1 |

**Near-duplicate candidates inside this file.** None. The three bodies share only the `var … =
function` form; none is a copy of another. (`select` is `function(state){ return selectorfn(state); }`
which is the identity-in-CPS form of `selectorfn` itself — the wrapper adds nothing, but it is not a
duplicate of a sibling.)

**Comment inventory.** 0 comment runs of any kind — no `//`, no `/* */`, no JSDoc, no banner.
Runs longer than 3 lines: none. **No `//` or `/*` inside any string.** Strings present: `'en'`,
`'dark'`, `'desktop'`, `'data-theme'`, `'default'`.

**Module artefacts.** None. No `window.` assignment. `document` and `window` are read (4, 5, 6) but
each behind a `typeof` guard, and `window` is reached through `window.devicePixelRatio` only.

**Top-level globals defined (3).** `createinitialworldmap`, `updateworldmap`, `select`.

**Anomalies.**
- Functions over 80 lines: none.
- `select` (29) is a generic single-word global in a flat-global namespace; it collides with nothing
  in G1 but is the kind of name (like `constants`, `emit`, `validate`) that a flat global scope
  cannot protect.
- `createinitialworldmap` mutates the `baseenv` object literal it just created
  (`Object.keys(envoverrides).reduce(function(acc, k){ acc[k] = … }, baseenv)` at 9–12): the
  `reduce` accumulator is the seed, so `baseenv` escapes as `env`. It works, but it means the
  defaults table and the output are the same object.
- Undeclared dependencies: `UPDATEWORLDMAPFN` (24) and `SENDWORLDMAPPATCH` (26) are called as bare
  globals; neither is declared here and neither is guarded by a `typeof` check, so a load-order
  failure is a `ReferenceError` at call time, not a reported boot failure.
- The module has zero comments despite encoding a non-obvious contract (function → dispatch-fn,
  non-function → patch-object) in three lines of code.

---

## 3. `js/debugformatter.js` — 63 lines

**Concern.** Renders a fatal-exception stack into a single inline-styled HTML string, with DOM nodes
and long argument values substituted out. One function, no state.

**SINGLE or MULTI.** SINGLE — one exported formatter, `formatdebugtrace`.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `formatdebugtrace` | function | `error, framelist` | 13–63 | 51 |

Lines 1–12 are blank (12 leading empty lines).

**Near-duplicate candidates inside this file.** None at function level (single function). Inside the
body, lines 52–58 are a repeated 7-line literal: five `<span>`/`<div>` fragments all built as
`'… style="color:#X; …">' + value + '</span>\n'`; the only differences are the CSS colour
(`#f0f`, `#0ff`, `#aa0`, `#666`/`#aaa`, `#666`/`#888`), the label word, and which frame field is
interpolated. This is the one copy-paste region in the file.

**Comment inventory.** **0 comment runs.** No `//`, no `/* */`, no JSDoc, no banner separator. Runs
longer than 3 lines: none.
- `//` or `/*` inside a string: **none**. This is worth stating explicitly because the file is
  almost entirely string concatenation: the 18 HTML fragments (22–26, 51–58, 61) contain `</div>`,
  `</li>`, `</ul>`, `</h3>`, `#111`, `#ff5555`, `font-family:monospace` and `\\n` escapes, but no
  doubled slash and no `/*` sequence. A naive `//`-stripper would corrupt nothing here; a naive
  `#`-stripper would.
- Non-ASCII: line 44 returns `'{…}'` (U+2026 HORIZONTAL ELLIPSIS) inside a string literal.

**Module artefacts.** None. No `window.` assignment. `HTMLElement` is probed at 40 behind
`typeof HTMLElement !== 'undefined'`; `JSON` and `console` are the only other host globals.

**Top-level globals defined (1).** `formatdebugtrace`.

**Anomalies.**
- Functions over 80 lines: none (51).
- **Undeclared global read at line 14**: `if (framelist === undefined) framelist = frames;` — `frames`
  is never declared in this file and is not in any `provides` list in the manifest. In a browser
  `frames` is `window.frames` (a `Window`), so the default path passes a non-array; line 18 then
  discards it (`Array.isArray(framelist) ? framelist : []`) and the trace renders silently empty
  rather than throwing. The parameter default is effectively dead.
- Unescaped interpolation: `message` (24), `fnname` (54), `callerid` (55) and `safeargs` (56) go into
  HTML with no `escapehtml` call, even though `escapehtml` exists in `utils.js` and is in the same
  global scope. An error message containing `<` produces markup.
- `safeargs` truncation is two different rules in the same map: objects are capped at 120 chars after
  `JSON.stringify` with a replacer (38–43), primitives at 120 chars via `String(...).slice` (46); a
  `string` longer than 120 is therefore silently cut with no ellipsis, while an object gets one.
- 12 blank leading lines (1–12) where a banner/file header almost certainly was.

---

## 4. `js/evalstack.js` — 64 lines

**Concern.** A purely functional (persistent, copy-on-write) evaluation-stack: frames are appended
by `concat`, popped by `slice`, and continuations are composed into a single chained function.
No mutation of caller state anywhere.

**SINGLE or MULTI.** SINGLE — one abstract data type (the eval stack) and its operations, all in the
same immutable style.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `evalstackidentity` | function | `value` | 1–3 | 3 |
| `initialevalstack` | function | – | 5–7 | 3 |
| `pushframe` | function | `state, fn, args, pipestate, cont, meta` | 9–21 | 13 |
| `popframe` | function | `state` | 23–30 | 8 |
| `peekframe` | function | `state` | 32–34 | 3 |
| `snapshotstack` | function | `state` | 36–38 | 3 |
| `restorestack` | function | `state, saved` | 40–42 | 3 |
| `currentcontinuation` | function | `state` | 44–48 | 5 |
| `chaincontinuations` | function | `state` | 50–57 | 8 |
| `getcurrentcallerid` | function | `state` | 59–62 | 4 |
| `evalstackstate` | var (initial stack, `= initialevalstack()`) | – | 64 | 1 |

**Near-duplicate candidates inside this file.**
- **`snapshotstack` (36–38) vs `restorestack` (40–42)** — bodies are byte-identical apart from the
  identifier: `return state.slice();` vs `return saved.slice();`. The precise difference is that
  `restorestack` takes `(state, saved)` but **ignores its first parameter entirely**; it is
  `snapshotstack` renamed with an unused leading argument.
- `peekframe` (32–34) and `currentcontinuation` (44–48) both encode "top of stack, else default":
  `state.length ? state[state.length - 1] : null` vs
  `state.length ? (state[state.length-1].cont || evalstackidentity) : evalstackidentity`. Same guard,
  different fallback and different projection.
- `popframe` (23–30) computes `state.slice(0, -1)` where `snapshotstack` uses `state.slice()`; not a
  duplicate, but the same idiom with a negative index.

**Comment inventory.** **0 comment runs.** No `//`, `/* */`, JSDoc or banner. Runs longer than 3
lines: none. `//` or `/*` inside a string: none — the file has no string literals at all except the
`'system'` default at 61.

**Module artefacts.** None. No `window.`/`globalThis.` assignment. `Date.now()` at 18 is the only
host dependency.

**Top-level globals defined (11).** `evalstackidentity`, `initialevalstack`, `pushframe`, `popframe`,
`peekframe`, `snapshotstack`, `restorestack`, `currentcontinuation`, `chaincontinuations`,
`getcurrentcallerid`, `evalstackstate`. All 11 appear in the manifest `provides` row (bootloader
37–41) — this is the only file in G1 whose globals are fully claimed.

**Anomalies.**
- Functions over 80 lines: none.
- `restorestack`'s unused `state` parameter (40) — dead parameter, and a trap for anyone who expects
  it to restore *into* the live stack. Nothing in G1 calls it.
- `chaincontinuations` (50–57) reverses then reduces with `evalstackidentity` as the seed, so the
  innermost frame's continuation wraps the value first (`f.cont(inner(v))`); the direction is
  load-bearing and there is no comment saying so.
- `evalstackstate` (64) is a mutable module-level singleton initialised at load; combined with the
  immutable API above it, the file offers both a pure stack and a global one, and nothing marks the
  boundary.
- Inconsistent indentation unit: 4 spaces throughout, while every other file in G1 uses 2.

---

## 5. `js/frameworkblocks.js` — 131 lines

**Concern.** A registry of "framework blocks" (pure primitives with declared inputs/outputs and a
null-or-function body) plus a set of five tiny accessors over a `{tag|text|children}` node shape,
and the five `registerframeworkblock` calls that publish those accessors.

**SINGLE or MULTI.** MULTI — three sub-concerns:
- (a) registry storage + validating registration (`FRAMEWORKBLOCKREGISTRY`, `registerframeworkblock`,
  `frameworkblockfn`, `frameworkblock`, `frameworkblockids`) — lines 14–67.
- (b) yj-node accessors (`yjnodekind`, `yjtagof`, `yjattrsof`, `yjtextof`, `yjsubnodes`) —
  lines 74–112.
- (c) the registration table that publishes those accessors as blocks — lines 118–131.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `FRAMEWORKBLOCKREGISTRY` | var-object (`{}`) | – | 14 | 1 |
| `registerframeworkblock` | function | `id, spec` | 16–50 | 35 |
| `frameworkblockfn` | function | `id` | 52–55 | 4 |
| `frameworkblock` | function | `id` | 57–60 | 4 |
| `frameworkblockids` | function | – | 62–67 | 6 |
| `yjnodekind` | function | `n` | 74–79 | 6 |
| `yjtagof` | function | `n` | 82–85 | 4 |
| `yjattrsof` | function | `n` | 88–92 | 5 |
| `yjtextof` | function | `n` | 96–105 | 10 |
| `yjsubnodes` | function | `n` | 108–112 | 5 |

Plus 5 statement-level `registerframeworkblock(...)` calls (118–131) — registration side effects with
no declared name.

**Near-duplicate candidates inside this file.**
- **`frameworkblockfn` (52–55) vs `frameworkblock` (57–60)** — the strongest pair in G1: the
  `if (!Object.prototype.hasOwnProperty.call(FRAMEWORKBLOCKREGISTRY, id)) return null;` line is
  identical, and the only difference is the returned expression — `FRAMEWORKBLOCKREGISTRY[id].fn`
  versus `FRAMEWORKBLOCKREGISTRY[id]`. `frameworkblockfn` is `frameworkblock(id) && …fn`.
- `yjtagof` (82–85), `yjattrsof` (88–92) and `yjsubnodes` (108–112) are the same three-step shape:
  guard on `yjnodekind(n) !== 'element'` (or a null/typeof guard), fall through to a default, return
  one member. Differences: `yjtagof` returns `''`, `yjattrsof` adds an `Array.isArray` rejection,
  `yjsubnodes` returns `[]`.
- `yjtextof` (96–105) duplicates `yjnodekind`'s two type probes (`typeof n.text === 'string'`,
  `Array.isArray(n.children)`) instead of calling `yjnodekind`.

**Comment inventory.** **0 comment runs.** No `//`, `/* */`, JSDoc or banner. Runs longer than 3
lines: none. `//` or `/*` inside a string: **none** — string literals are `'unknown'`, `'element'`,
`'text'`, `''`, `'fn'`, `'pure'`, `'[FRAMEWORKBLOCK] …'`, `'object'`, `'array'`, `'string'`; none
contains a slash pair.
- Structural evidence of stripped banners: a 13-line blank header (1–13), then a 1–6 line gap before
  every one of the five accessors and before the registration table — 68–73 (6), 80–81 (2), 86–87 (2),
  93–95 (3), 106–107 (2), 114–117 (4). Every accessor is separated by exactly the kind of gap a `//`
  section header would have left.

**Module artefacts.** None. No `window.` assignment, no `require`, no `export`. Host globals used:
`Object`, `Array`, `TypeError`, `Error`.

**Top-level globals defined (10).** `FRAMEWORKBLOCKREGISTRY`, `registerframeworkblock`,
`frameworkblockfn`, `frameworkblock`, `frameworkblockids`, `yjnodekind`, `yjtagof`, `yjattrsof`,
`yjtextof`, `yjsubnodes`. The manifest claims 9 of them (bootloader 208) and omits
`FRAMEWORKBLOCKREGISTRY` — the one name a consumer would actually want.

**Anomalies.**
- Functions over 80 lines: none (`registerframeworkblock` at 35).
- `registerframeworkblock` (16–50) performs **eight** sequential `throw new TypeError` guards, each a
  hand-written string concatenated with `id`; the eight messages share a prefix and differ only in the
  clause. That is a repeated literal pattern, not a table — an error-code table would collapse it.
- Lines 32–34 reject any `spec.deps` ("a primitive declares no deps"), while `spec.meta` and `spec.fn`
  are silently coerced to `{}` and `null` (47–48) rather than validated; `fn: null` is an accepted
  registry entry that `frameworkblockfn` will happily return.
- `frameworkblockids` (62–67) copies the key array element-by-element into a new array for no reason
  (`Object.keys` already returns a fresh array).
- Copy-paste: the five registration objects (118–131) are the same 2-line shape
  `{ type: 'fn', inputs: { n: 'node' }, outputs: { X: 'Y' }, purity: 'pure' }`; the `inputs` object is
  re-created five times with identical content.
- 13 blank leading lines.

---

## 6. `js/messageregistry.js` — 277 lines

**Concern.** The message vocabulary and the per-owner handler registry: a frozen table of 118 message
type names, a frozen subset used as mailbox filters, a copy-on-write set of dynamically registered
types, and an owner→{type→{iface,handler}} store with an ad-hoc field validator.

**SINGLE or MULTI.** MULTI — three sub-concerns:
- (a) the frozen static type tables (`MESSAGETYPES`, `MAILBOXFILTERTYPES`) — lines 1–134.
- (b) the dynamic type set (`DYNAMICMESSAGETYPESREF`, `GETDYNAMICMESSAGETYPES`, `MESSAGETYPEEXISTS`,
  `REGISTERMESSAGETYPE`, `UNREGISTERMESSAGETYPE`) — lines 151–190.
- (c) the owner registry and its validator (`MESSAGEREGISTRYSTORE`, `MESSAGEREGISTRY.register /
  getinterfaces / gethandler / validate`) — lines 192–277.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `MESSAGETYPES` | var-object (frozen, 118 entries) | – | 1–120 | 120 |
| `MAILBOXFILTERTYPES` | var-object (frozen, 8 entries) | – | 125–134 | 10 |
| `DYNAMICMESSAGETYPESREF` | var-object (`{ current: Object.freeze({}) }`) | – | 151 | 1 |
| `GETDYNAMICMESSAGETYPES` | function | – | 153–155 | 3 |
| `MESSAGETYPEEXISTS` | function | `TYPE` | 157–163 | 7 |
| `REGISTERMESSAGETYPE` | function | `TYPE` | 165–177 | 13 |
| `UNREGISTERMESSAGETYPE` | function | `TYPE` | 179–190 | 12 |
| `MESSAGEREGISTRYSTORE` | var-object (`{}`) | – | 192 | 1 |
| `MESSAGEREGISTRY` | var-object (4 methods) | – | 194–277 | 84 |

`MESSAGEREGISTRY` method spans: `register` 195–207 (13), `getinterfaces` 208–215 (8),
`gethandler` 216–220 (5), `validate` 221–276 (56).

**Near-duplicate candidates inside this file.**
- **`REGISTERMESSAGETYPE` (165–177) vs `UNREGISTERMESSAGETYPE` (179–190)** — both do the
  copy-on-write dance `var NEXT = {}; Object.keys(CURRENT).forEach(...); NEW[TYPE] = TYPE;
  DYNAMICMESSAGETYPESREF.current = Object.freeze(NEXT);`. Differences: register early-returns `TYPE`
  on a hit while unregister returns `false`; unregister also refuses to touch a name present in the
  static `MESSAGETYPES` (181) and skips the key inside the forEach (186) instead of adding it.
- `MESSAGEREGISTRY.validate`'s field loop (242–273) is a near-duplicate of `validatefields` in
  `typesystem.js` (34–50) and of `TYPEFN.validate` in `messagetypes.js` (116–136): same
  "missing required / wrong typeof / array vs object" three-branch shape, expressed with a different
  spec dialect (here a **string** `'string' | 'array?' | 'any'`, where `?` marks optional, read via
  `spec.charAt(spec.length - 1)`).
- Within `validate`, the four error-object constructions (254, 261, 265, 270) are the same
  `{ valid: false, error: 'type "' + type + '" field "' + key + '" expected …', type: type }` literal,
  differing only in the message clause.

**Comment inventory.** **0 comment runs.** No `//`, `/* */`, JSDoc or banner. Runs longer than 3
lines: none. `//` or `/*` inside a string: **none**. Strings are type names, `'[REGISTERMESSAGETYPE]
TYPE must be a non-empty string'`, `'message must be a non-null object'`, `'unknown message type: '`,
`'?'`, `'any'`, `'array'`, `'object'`; the error strings at 254/261/265/270 contain escaped double
quotes (`\"`) but no slash pair.
- Stripped-banner evidence: blank runs at 121–124 (4 lines), 135–150 (**16 lines**), 202–204 (3
  whitespace-only lines inside `register`), 231–234 (4, inside `validate`). The 16-line gap between
  `MAILBOXFILTERTYPES` (134) and `DYNAMICMESSAGETYPESREF` (151) is the largest comment-shaped hole in
  G1.

**Module artefacts.** None. No `require`, `module.exports`, `import`/`export`, no `window.`
assignment.

**Top-level globals defined (9).** `MESSAGETYPES`, `MAILBOXFILTERTYPES`, `DYNAMICMESSAGETYPESREF`,
`GETDYNAMICMESSAGETYPES`, `MESSAGETYPEEXISTS`, `REGISTERMESSAGETYPE`, `UNREGISTERMESSAGETYPE`,
`MESSAGEREGISTRYSTORE`, `MESSAGEREGISTRY`.

**Anomalies.**
- Functions over 80 lines: none by function, but `MESSAGEREGISTRY.validate` alone is 56 lines and the
  `MESSAGEREGISTRY` object literal is 84 lines (194–277).
- **This file is not in the load manifest.** No `pipelinesmanifest` entry has
  `src: 'messageregistry.js'` (bootloader 1–276). It is the only G1 file that ships globals nobody
  loads — and five of those five names (`DYNAMICMESSAGETYPESREF`, `GETDYNAMICMESSAGETYPES`,
  `MESSAGETYPEEXISTS`, `REGISTERMESSAGETYPE`, `UNREGISTERMESSAGETYPE`) are **also defined in
  `messagetypes.js`**, which *is* loaded. If anything ever loads this file, both sets of function
  declarations land on the same global and the later one silently wins — with different signatures
  (`REGISTERMESSAGETYPE(TYPE: string)` here vs `REGISTERMESSAGETYPE(TYPEVALUE: function)` there).
- **Undeclared global write at 205–206**: `ACTORCONSUMERS[owner + ':' + type] = handler;` and the
  lower-cased twin. `ACTORCONSUMERS` is declared in `actors/actorcore.js` (per the manifest row at
  47–78), not here — a hard load-order dependency from a file that isn't loaded at all, with no
  `typeof` guard. Each `register` writes **two** keys for one registration (exact case and
  lower-cased), so the consumer map is double-populated and case-insensitive lookup is implicit.
- `validate` accepts any type that `MESSAGETYPEEXISTS` knows but the owner hasn't declared, then
  validates it against `iface = {}` (235–241) — i.e. it returns `{valid: true}` for a message whose
  body was never checked. Unknown types are rejected, unknown *fields* are never rejected at all
  (no strict/unexpected-property pass, unlike `validateschemainner` in `typesystem.js`).
- Two incompatible iface dialects coexist in the file: `MAILBOXFILTERTYPES` values are type-name
  strings (125–134) while `MESSAGEREGISTRY` entries store `{ iface, handler }` objects (201).
- `MESSAGEREGISTRY.register` never checks for a duplicate `owner:type`; re-registration silently
  overwrites the handler.

---

## 7. `js/messagetypes.js` — 218 lines

**Concern.** A typed-message constructor kit: seven primitive spec constructors, two spec modifiers,
`messagetype(NAME, SPEC)` which compiles a spec into a callable validator with `validate / produce /
project / structure` methods, and a copy-on-write registry for those compiled types.

**SINGLE or MULTI.** MULTI — two sub-concerns:
- (a) the type-value factory and its spec algebra (`messagetypevalidkinds`, `kindmatches`,
  `stringtype`…`anytype`, `optionaltype`, `defaultedtype`, `messagetype`) — lines 25–169.
- (b) registration/lookup of compiled types (`MESSAGETYPEVALUESREF`, `GETMESSAGETYPE`,
  `GETTYPESTRUCTURE`, `REGISTERMESSAGETYPE`, `UNREGISTERMESSAGETYPE`, plus the dynamic-type mirror
  `DYNAMICMESSAGETYPESREF` / `GETDYNAMICMESSAGETYPES` / `MESSAGETYPEEXISTS`) — lines 1–24 and 171–218.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `DYNAMICMESSAGETYPESREF` | var-object | – | 1 | 1 |
| `MESSAGETYPEVALUESREF` | var-object | – | 2 | 1 |
| `GETDYNAMICMESSAGETYPES` | function | – | 4–6 | 3 |
| `GETMESSAGETYPE` | function | `NAME` | 7–12 | 6 |
| `GETTYPESTRUCTURE` | function | `NAME` | 14–18 | 5 |
| `MESSAGETYPEEXISTS` | function | `TYPE` | 20–24 | 5 |
| `messagetypevalidkinds` | var-object (7 keys) | – | 25–33 | 9 |
| `kindmatches` | function | `VALUE, KIND` | 35–40 | 6 |
| `stringtype` | function | – | 42 | 1 |
| `numbertype` | function | – | 43 | 1 |
| `booleantype` | function | – | 44 | 1 |
| `objecttype` | function | – | 45 | 1 |
| `arraytype` | function | – | 46 | 1 |
| `functiontype` | function | – | 47 | 1 |
| `anytype` | function | – | 48 | 1 |
| `optionaltype` | function | `SPEC` | 50–58 | 9 |
| `defaultedtype` | function | `SPEC, VALUE` | 60–68 | 9 |
| `messagetype` | function | `NAME, SPEC` | 69–169 | 101 |
| `REGISTERMESSAGETYPE` | function | `TYPEVALUE` | 171–194 | 24 |
| `UNREGISTERMESSAGETYPE` | function | `TYPE` | 196–218 | 23 |

Inside `messagetype`: nested `TYPEFN` (93–101) and its five methods `structure` (106–114),
`validate` (116–136), `produce` (138–157), `project` (159–166).

**Near-duplicate candidates inside this file.**
- **The seven primitive constructors, lines 42–48** — `stringtype`, `numbertype`, `booleantype`,
  `objecttype`, `arraytype`, `functiontype`, `anytype`. Seven one-line bodies, identical except for
  the `kind` string literal (`'string' | 'number' | 'boolean' | 'object' | 'array' | 'function' |
  'any'`); all return `{ kind, optional: false, defaultvalue: undefined }`. A single
  `maketype(kind)` plus seven one-liners (or a table) would remove six copies.
- **`optionaltype` (50–58) vs `defaultedtype` (60–68)** — same two guards
  (`!SPEC || typeof SPEC !== 'object' || typeof SPEC.kind !== 'string'` then
  `messagetypevalidkinds[SPEC.kind] !== true`), same two error strings modulo the `[optionaltype]` /
  `[defaultedtype]` prefix. Difference: the returned object — `optional: true` hard-set and
  `defaultvalue` passed through, versus `optional: SPEC.optional === true` and `defaultvalue: VALUE`.
- `messagetype`'s two `FIELDKEYS.forEach` passes (77–85 and 88–91) both re-read `SPEC[K]` and both
  check `typeof S.kind !== 'string'` / `messagetypevalidkinds[S.kind]` — the second pass rebuilds an
  `IFACE` entry from data the first pass already validated, in two passes over the same keys.
- `REGISTERMESSAGETYPE` (171–194) vs `UNREGISTERMESSAGETYPE` (196–218): both carry the same
  copy-on-write `var NEXT = {}; Object.keys(CURRENT).forEach(...); … Object.freeze(NEXT)` block
  **twice each** — once for `MESSAGETYPEVALUESREF` (values, unfrozen) and once for
  `DYNAMICMESSAGETYPESREF` (names, frozen). Four instances of one idiom in 48 lines.

**Comment inventory.** **0 comment runs.** No `//`, `/* */`, JSDoc or banner. Runs longer than 3
lines: none. `//` or `/*` inside a string: **none**. Strings: type names, `'[optionaltype] …'`,
`'[messagetype] …'`, `'messagetype-validation-failed'`, `'messagetype-produce-failed'`,
`'message must be a non-null object'`, `'; '`, `'array'`; no slash pairs.
- Note the absence of any blank-run scaffolding too: this file has no gaps at all between declarations
  (line 24 `}` is immediately followed by line 25), unlike every other multi-function file in G1.

**Module artefacts.** None. No `require`, `module.exports`, `import`/`export`, no `window.`/`globalThis.`
assignment.

**Top-level globals defined (20).** 3 var-objects (`DYNAMICMESSAGETYPESREF`, `MESSAGETYPEVALUESREF`,
`messagetypevalidkinds`) + 17 functions (`GETDYNAMICMESSAGETYPES`, `GETMESSAGETYPE`,
`GETTYPESTRUCTURE`, `MESSAGETYPEEXISTS`, `kindmatches`, the 7 `*type` constructors, `optionaltype`,
`defaultedtype`, `messagetype`, `REGISTERMESSAGETYPE`, `UNREGISTERMESSAGETYPE`).

**Anomalies.**
- **Function over 80 lines: `messagetype`, 69–169, 101 lines**, defining a 5-method type value with
  three nested closures. The largest single function in G1.
- **Five globals are re-declarations of `messageregistry.js` names** with different signatures and
  different semantics: `REGISTERMESSAGETYPE` here takes a compiled **function** and throws on a
  conflicting re-registration (179); in `messageregistry.js` it takes a **string** and returns early
  on a hit. `MESSAGETYPEEXISTS` here ignores the static table (20–24); there it checks it first
  (159). `UNREGISTERMESSAGETYPE` here also purges `MESSAGETYPEVALUESREF`; there it does not.
- The two registries are only loosely coupled: `REGISTERMESSAGETYPE` (186–192) mirrors the new name
  into `DYNAMICMESSAGETYPESREF` **only if absent**, so the dynamic set can drift from
  `MESSAGETYPEVALUESREF` (the values set is the source of truth; the names set is a cache).
- `GETTYPESTRUCTURE` (14–18) blindly calls `V.structure()` on whatever `GETMESSAGETYPE` returned —
  safe only because only `messagetype` products are stored; nothing enforces that.
- `TYPEFN.produce` (138–157) silently drops unknown keys from `PARTIAL` (142) instead of erroring,
  and `TYPEFN.project` (159–166) is the same filter without validation — two nearly identical
  key-copy loops with opposite strictness.
- Duplicate diagnostic shape: `E.diagnostic = { KIND: …, TYPENAME: NAME, ERRORS: R.errors }` at 97
  and 153 — same literal, two call sites.
- Mixed identifier conventions inside one file: `MESSAGETYPEVALUESREF`/`FIELDKEYS`/`REQUIRED` are
  SCREAMING, `messagetypevalidkinds`/`kindmatches` are flat-lowercase, `TYPEFN`/`IFACE`/`OUT` are
  abbreviated caps. No comment explains the convention.

---

## 8. `js/typesystem.js` — 421 lines

**Concern.** Two unrelated validation worlds share this file: an older duck-typed schema validator
(`typeschema` + `validatefields` + `validate` + `validatecall`, with `"REQUIRED PROPERTY …"` style
messages) and a newer promise-based recursive JSON-schema-ish validator
(`validateschemainner` / `validateschema`), followed by a long tail of per-block-type ad-hoc
validators that return arrays of error strings.

**SINGLE or MULTI.** MULTI — and this is the most multiply-concerned file in G1. Six sub-concerns:
- (a) pipeline→stages/blocks projection (`extractstagesblocks`) — lines 1–19.
- (b) legacy schema table + field validation (`typeschema`, `validatefields`) — lines 21–50.
- (c) legacy call-contract wrappers (`validate`, `validatecall`) — lines 52–79.
- (d) the async recursive schema walker (`validateschemainner`, `validateschema`) — lines 82–188.
- (e) stage/flow/dataflow analysis (`validateformalblock`, `validatestageflow`,
  `validatemonadalgebra`, `validateblockio`, `validateblockfnio`, `validatecontainerrefs`,
  `validatespawncontracts`) — lines 190–321.
- (f) per-block-type validators (`validateblocktype`, `validatedomqueryblock`,
  `validateexecutionqueryblock`, `validatestorequeryblock`, `validateblockproperties`,
  `validateeventstage`, `validateexplicitblockcontract`) — lines 324–421.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `extractstagesblocks` | function | `pipeline` | 1–19 | 19 |
| `typeschema` | var-object (10 schemas) | – | 21–32 | 12 |
| `validatefields` | function | `value, fieldspecs` | 34–50 | 17 |
| `validate` | const-fn | `value, schemaname` | 52–59 | 8 |
| `validatecall` | const-fn | `schema, fn, functionname` | 61–79 | 19 |
| `validateschemainner` | function | `value, schema, context, registry, strict` | 82–181 | 100 |
| `validateschema` | function | `value, schema, context, registry, strict` | 183–188 | 6 |
| `validateformalblock` | function | `block` | 190–198 | 9 |
| `validatestageflow` | function | `stages` | 200–245 | 46 |
| `validatemonadalgebra` | const-fn | `name, impl` | 247–255 | 9 |
| `validateblockio` | function | `block, cumulativewrites` | 257–265 | 9 |
| `validateblockfnio` | function | `block` | 267–275 | 9 |
| `validatecontainerrefs` | function | `pipeline` | 277–305 | 29 |
| `validatespawncontracts` | function | `pipeline` | 307–321 | 15 |
| `validateblocktype` | function | `block` | 324–330 | 7 |
| `validatedomqueryblock` | function | `block` | 338–351 | 14 |
| `validateexecutionqueryblock` | function | `block` | 354–362 | 9 |
| `validatestorequeryblock` | function | `block` | 364–370 | 7 |
| `validateblockproperties` | function | `block` | 372–377 | 6 |
| `validateeventstage` | function | `stage` | 380–390 | 11 |
| `validateexplicitblockcontract` | function | `block` | 393–420 | 28 |

**Near-duplicate candidates inside this file.**
- **`validateformalblock` (190–198) vs `validatespawncontracts` (307–321) vs `validatecontainerrefs`
  (277–305)** — three functions walking the same `stage.blocks` structure and emitting the same
  spawn-contract errors. The precise duplication is lines 297 (`if (!block.dna && !block.dnaref)
  errors.push('SPAWN: block "…" must have dna or dnaref')`) versus line 313
  (`if (!b.dna && !b.dnaref) acc.push('SPAWN CONTRACT: block "…" requires dna or dnaref')`) — the same
  predicate, two messages, two different accumulation idioms (`errors.push` inside `forEach` vs
  `reduce`), and in `validatespawncontracts` the *extra* rule "has both dna and dnaref" (314) which
  `validatecontainerrefs` does not state.
- `validatecontainerrefs` walks `extracted.stages` **twice** (282–290 collecting produced refs,
  292–303 checking spawn refs) instead of one pass with two accumulators.
- **`validatefields` (34–50) vs `validatecall` (61–79)** — same required-null check and same
  `Array.isArray(x) ? 'array' : typeof x` type probe; difference is the exit channel: `validatefields`
  pushes `'REQUIRED PROPERTY "…" IS MISSING'` into an array, `validatecall` throws
  `'[TYPESYSTEM] REQUIRED ARGUMENT "…" IS MISSING IN …'`. One is `rules.required/rules.type`,
  the other `rule.required/rule.type` — same shape, different key names for the same concept.
- **Inside `validateschemainner`, three near-identical index-closure loops**: `nextoneof` (98–114),
  `nextproperty` (141–153), `nextitem` (159–168), and a fourth `nextvalidator` (173–179). All four are
  `if (i >= xs.length) return Promise.resolve(errors); var x = xs[i]; i += 1; return
  recurse(...).then(function(errs){ errs.forEach(push); return next(); })`. Four copies of a
  sequential-async trampoline; the differences are the collection, the context-string construction and
  whether errors are aggregated before retrying.
- `validatedomqueryblock` (338–351), `validateexecutionqueryblock` (354–362),
  `validatestorequeryblock` (364–370) and `validateblockproperties` (372–377) are four instances of
  "early-return `[]` unless `block.type === 'X'`, then pull `block.command`, then compare
  `command.COMMAND` against a literal allow-list. Differences: domquery delegates to an external
  validator; executionquery inlines `['get','tasks','taskstatus','awaittask','canceltask','stoptask']`
  (359); storequery inlines `['store','restore']` (368); blockproperties only checks that
  `command.properties` is an object.

**Comment inventory.** **0 comment runs.** No `//`, `/* */`, JSDoc or banner anywhere in 421 lines.
Runs longer than 3 lines: none. `//` or `/*` inside a string: **none**. The file is string-heavy
(error messages) and uses `'  · '` (U+00B7, line 101), `'\n'` escapes (101, 103), `'<oneOf:'` (108),
`'[TYPESYSTEM] …'`, `'(GOT '`, `'; '` — but no doubled slash and no `/*` sequence.
- Stripped-banner evidence: blank runs at 80–81 (2), 322–323 (2), **331–337 (7)**, 352–353 (2),
  378–379 (2), 391–392 (2). The 7-line gap at 331–337 sits exactly between `validateblocktype` and
  `validatedomqueryblock`, i.e. where a section banner would have been.

**Module artefacts.** None. No `require`, `module.exports`, `import`/`export`, no `window.`/
`globalThis.` assignment. Host globals: `Object`, `Array`, `Promise`, `Math`, `Error`.

**Top-level globals defined (21).** `extractstagesblocks`, `typeschema`, `validatefields`,
`validate`, `validatecall`, `validateschemainner`, `validateschema`, `validateformalblock`,
`validatestageflow`, `validatemonadalgebra`, `validateblockio`, `validateblockfnio`,
`validatecontainerrefs`, `validatespawncontracts`, `validateblocktype`, `validatedomqueryblock`,
`validateexecutionqueryblock`, `validatestorequeryblock`, `validateblockproperties`,
`validateeventstage`, `validateexplicitblockcontract`.

**Anomalies.**
- **Function over 80 lines: `validateschemainner`, 82–181, 100 lines**, with a four-branch recursive
  promise chain and three locally-mutated index variables (`oi`, `ki`, `ii`, `vi2`).
- **Case-mismatch bug, line 343**: `if (typeof validatedomquerycommand !== 'function')` — the manifest
  (bootloader 148) provides the name as **`VALIDATEDOMQUERYCOMMAND`**, all caps. Lower-case
  `validatedomquerycommand` is defined nowhere in G1, so the `typeof` is always `'undefined'`, the
  function always returns `['DOMQUERY: … validator unavailable']`, and every `domquery` block fails
  validation as soon as it is checked.
- **Contradiction between two validators in the same file**: `validateblocktype`'s allow-list (325)
  is `['fn','api','fetch','writer','domquery','io','crypto','wait','executionquery']` — no
  `'storequery'` — while `validatestorequeryblock` (364–370) exists specifically to validate
  `block.type === 'storequery'`. Any `storequery` block is rejected by one and accepted by the other.
  `'spawn'` is likewise absent from the allow-list although `validatecontainerrefs` and
  `validatespawncontracts` both special-case `b.type === 'spawn'`.
- **Three unclaimed globals**: `extractstagesblocks` (1), `validateschemainner` (82) and
  `validateexplicitblockcontract` (393) are defined and (for the first two) used internally, but are
  not in the manifest `provides` row (bootloader 81–87). `checkexistence` never notices extra names,
  so this is silent documentation drift, not a boot failure.
- `validate` (52) is a single-word global const-fn that dispatches on `typeschema[schemaname]` and
  returns `{tag:'success'}` for an **unknown** schema name (54) — a typo in a schema name validates
  everything. It is also the name `utils.js` probes at line 203 (`typeof validate === 'function'`),
  making this file a soft dependency of `utils.getprop`.
- Repeated literal tables: the type allow-list (325), the execution-command list (359), the
  store-command list (368), and `ambientkeys` (203–207, 15 ambient read names) — four hand-kept
  string arrays with no single source of truth.
- Dead code: `validatemonadalgebra` (247–255) only reports capability booleans and a hard-coded
  `lawstatus: 'ASSUMED'`; it has no caller in G1 and no manifest neighbour claims it.
  `validatecontainerrefs`'s `refsproduced` collection (279–290) only records `writer`/`fn` outputs,
  so a `spawn` container produced by any other block type is reported as unproduced.
- Naming collision risk: `validate` (this file) vs `MESSAGEREGISTRY.validate` (messageregistry.js 221)
  vs `TYPEFN.validate` (messagetypes.js 116) — three unrelated "validate"s live on the same global
  object at different depths.

---

## 9. `js/utils.js` — 260 lines

**Concern.** The junk drawer: object merge, API debug gating, an HTML serializer (`transduce`), API
endpoint constants, HTML escaping, a mini markdown-to-HTML renderer, dotted-path/property accessors,
and a DOM element factory. Nothing binds these together except "small helpers".

**SINGLE or MULTI.** MULTI — seven sub-concerns, the highest concern count in G1:
- (a) deep object merge (`deepmerge`) — lines 1–14.
- (b) API debug-flag resolution (`apidebugenabled`) — lines 18–30.
- (c) canonical→HTML serialization (`TRANSDUCEKINDS`, `transduce`) — lines 36–58.
- (d) debug-plan filtering (`apidebugdisplayplan`) — lines 63–80.
- (e) API endpoint constants (`createapiconstants`) — lines 82–102.
- (f) escaping + markdown rendering (`escapehtml`, `formatinlinetext`, `parseline`,
  `markdowntohtml`, `formataitext`) — lines 104–186.
- (g) path/property access + DOM factory (`resolvepath`, `getprop`, `getproperty`, `getfunction`,
  `setproperty`, `createnodefromtemplate`) — lines 188–260.

Note that (b) and (d) belong together functionally but are separated by (c) in the file; (c) is
unrelated to both.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `deepmerge` | const-fn | `target, source` | 1–14 | 14 |
| `apidebugenabled` | function | `callsiteid, endpoint` | 18–30 | 13 |
| `TRANSDUCEKINDS` | var-object (frozen, 4 entries) | – | 36–41 | 6 |
| `transduce` | function | `canonical, target, deps` | 46–58 | 13 |
| `apidebugdisplayplan` | function | `endpointmap, master, entries, callsitemap` | 63–80 | 18 |
| `createapiconstants` | function | – | 82–102 | 21 |
| `escapehtml` | function | `str` | 104–114 | 11 |
| `formatinlinetext` | function | `text` | 116–130 | 15 |
| `parseline` | function | `line` | 132–147 | 16 |
| `markdowntohtml` | function | `md` | 149–176 | 28 |
| `formataitext` | function | `text` | 178–186 | 9 |
| `resolvepath` | function | `path, source` | 188–197 | 10 |
| `getprop` | function | `path, source, schemaname` | 199–210 | 12 |
| `getproperty` | function | `obj, prop` | 212–217 | 6 |
| `getfunction` | function | `obj, prop` | 219–224 | 6 |
| `setproperty` | function | `obj, prop, value` | 226–233 | 8 |
| `createnodefromtemplate` | function | `templateobj, doc` | 235–260 | 26 |

**Near-duplicate candidates inside this file.**
- **`getproperty` (212–217) vs `getfunction` (219–224)** — identical four-line shape, both ending in
  the same `(typeof just === 'function') ? just(x) : { tag: 'JUST', value: x }` / `nothing()` pair.
  The only difference is the predicate: `typeof obj[prop] !== 'function'` versus
  `typeof obj[prop] === 'function'`. Two functions where one would take a predicate.
- **`markdowntohtml` (149–176) vs `formataitext` (178–186)** — both start `if (!md/text) return '';
  var raw = escapehtml(...)`, both `formatinlinetext` every piece, both wrap in `<p>`. Difference:
  `markdowntohtml` splits on `'\n'`, drops empty lines, groups into blocks, emits `<h2>/<h3>/<h4>/<ul>`
  for the leading token, and joins groups with `'\n'`; `formataitext` splits on `'\n\n'` only, joins
  each paragraph's inner newlines with `<br>`, and has no heading/list branch.
- `apidebugenabled` (18–30) and `apidebugdisplayplan` (63–80) both implement the same three-level
  precedence `callsitemap → endpointmap → master`; the first returns a boolean, the second an entry
  list, but the branch structure `hasOwnProperty(sites, cs) ? sites[cs] === true :
  (hasOwnProperty(map, ep) ? map[ep] === true : master === true)` is written out twice (21–28 and
  71–73). It also differs subtly: `apidebugenabled` falls back to `callsiteid` as the endpoint key
  when `endpoint === undefined` (25), `apidebugdisplayplan` always uses the entry's own `endpoint`
  (70).
- `getprop` (199–210) and `resolvepath` (188–197) are sequential halves of one lookup, with `getprop`
  adding the optional schema check; not duplicates but split arbitrarily.

**Comment inventory.** 1 comment run, total 3 lines — **lines 43–45**, a `//` run explaining that
`transduce` is a serializer and never parses.
- Line-comment runs: 1 (43–45, exactly 3 lines). Block `/* */`: 0. JSDoc `/** */`: 0. Banner
  separators: 0.
- Runs longer than 3 lines: **none** (43–45 is 3).
- **`//` INSIDE A STRING LITERAL — 3 occurrences, the only ones in all of G1:**
  - line **96**: `'https://vflkhntzwfovnuyccxow.supabase.co/functions/v1/shared-frontend-api'`
  - line **98**: `'https://vflkhntzwfovnuyccxow.supabase.co/functions/v1/kis-router'`
  - line **100**: `'https://vflkhntzwfovnuyccxow.supabase.co/functions/v1'`
  Each is a fallback argument to `pick(...)` inside `createapiconstants`. Any naive `//`→EOL stripper
  truncates all three strings mid-URL and yields unterminated string literals from line 96 onward —
  i.e. it corrupts the file rather than just losing text. This is the single highest-risk stripping
  site in G1.
- No `/*` appears inside any string. Note `escapehtml` (106–113) contains `'&#39;'` and `'&amp;'`
  (hash inside a string) and `markdowntohtml`/`parseline` contain `'</h4>'`, `'</li>'`, `'<br>'` —
  single slashes only.
- Stripped-banner evidence: blank runs at 15–17 (3), 31–35 (5), 59–62 (4), 76–78 (3) — the 76–78 run
  is three blank lines *inside* `apidebugdisplayplan`'s body followed by `return`, i.e. a deleted
  explanatory comment, not a separator.

**Module artefacts.** None. No `require`, `module.exports`, `import`/`export`, no `window.` assignment
— but heavy `window` **reads**: `window.__KIS_DEBUG__` (19), `window.__KIS_DEBUG_CALLSITES__` (20),
`window.__KIS_DEBUG_ENDPOINTS__` (24), `window.__KIS_API__` (83), `window[legacyKey]` (89), all
behind `typeof window !== 'undefined'`.

**Top-level globals defined (17).** `deepmerge`, `apidebugenabled`, `TRANSDUCEKINDS`, `transduce`,
`apidebugdisplayplan`, `createapiconstants`, `escapehtml`, `formatinlinetext`, `parseline`,
`markdowntohtml`, `formataitext`, `resolvepath`, `getprop`, `getproperty`, `getfunction`,
`setproperty`, `createnodefromtemplate`.

**Anomalies.**
- Functions over 80 lines: none (`markdowntohtml` at 28).
- **Six globals are defined but not claimed by the manifest** (bootloader 90–94 claims 11):
  `TRANSDUCEKINDS`, `transduce`, `apidebugenabled`, `apidebugdisplayplan`, `formatinlinetext`,
  `parseline`. Four of those six are only used inside this file; `transduce` looks like a public API
  (`TRANSDUCEKINDS` is frozen deliberately) yet is unclaimed.
- `transduce` (46) depends on `deps.yjexprendercontainer` (37–39) — an unguarded external function
  reference supplied by the caller; three of the four `TRANSDUCEKINDS` entries are literally the same
  one-liner (`recipe`, `step`, `scenario` all call `deps.yjexprendercontainer(target, value, deps)`),
  differing only in the key name. A 3-way duplicate inside a 6-line table.
- `getprop` probes `typeof validate === 'function'` (203) and falls back to a no-op success validator
  — a silent soft dependency on `typesystem.js`; if `typesystem.js` loads after `utils.js`, every
  schema-checked `getprop` call passes unchecked with no diagnostic.
- `getproperty`/`getfunction`/`createnodefromtemplate` each inline the Maybe fallback
  `{ tag: 'JUST', value: … }` / `{ tag: 'NOTHING' }` (214, 216, 221, 223, 236, 259) — six literal
  re-implementations of `functorial/maybe.js`, whose `just`/`nothing` are probed by name but never
  imported.
- `formatinlinetext`'s `replacepairs` (118–125) applies `'***'`, then `'**'`, then `'*'` — order
  dependent; a `***bold-italic***` that survives pass 1 leaves `*` residue that pass 3 then turns into
  stray `<em>`. No comment warns about the ordering.
- `escapehtml` (104–114) is `str.split('').map(...).join('')` — a per-character array round-trip; it is
  also the only escaper in G1 and `debugformatter.js` does not use it (see §3).
- `resolvepath`'s inner `walk` (191–195) is recursive without a depth cap, on user-supplied dotted
  paths.
- `deepmerge` (1–14) returns `source` wholesale when either argument is a non-object/array, so merging
  an array silently replaces rather than merges — conventional, but undocumented.
- Inconsistent quoting: `escapehtml` mixes `"'"` and `'"'` (110–111) while the rest of the file uses
  single quotes; `TRANSDUCEKINDS` uses `function (value, target, deps)` with a space before `(`,
  every other function does not.

---

## 10. `js/verbosity.js` — 134 lines

**Concern.** A numeric verbosity ladder (none/critical=0, error=1, warn=2, info=3, debug/all=4) with
level resolution from numbers/strings/objects, a state-cloning setter, a console emitter and five
per-level logging wrappers.

**SINGLE or MULTI.** SINGLE — one concern (verbosity level resolution and level-gated logging), with a
final helper (`logblockdebug`) that is a formatting convenience on top of `logdebug`.

**Top-level declarations.**

| name | kind | params | lines | body size |
|---|---|---|---|---|
| `createverbosityconstants` | function | – | 1–17 | 17 |
| `constants` | var-object (14 keys, result of the above) | – | 19 | 1 |
| `resolvelevel` | function | `val` | 21–32 | 12 |
| `getverbosity` | function | `state` | 34–56 | 23 |
| `setverbosity` | function | `state, level` | 58–70 | 13 |
| `emit` | function | `level, state, prefix, args` | 72–83 | 12 |
| `logcritical` | function | `state, prefix` (+ varargs) | 85–87 | 3 |
| `logerror` | function | `state, prefix` (+ varargs) | 89–91 | 3 |
| `logwarn` | function | `state, prefix` (+ varargs) | 93–95 | 3 |
| `loginfo` | function | `state, prefix` (+ varargs) | 97–99 | 3 |
| `logdebug` | function | `state, prefix` (+ varargs) | 101–103 | 3 |
| `getverbosityname` | function | `levelvalue` | 105–115 | 11 |
| `logblockdebug` | function | `state, prefix, blockid, values` | 118–133 | 16 |

**Near-duplicate candidates inside this file.**
- **The five log wrappers `logcritical` (85–87), `logerror` (89–91), `logwarn` (93–95), `loginfo`
  (97–99), `logdebug` (101–103)** — five byte-identical bodies,
  `emit(constants.X, state, prefix, Array.prototype.slice.call(arguments, 2));`, differing **only** in
  the `constants.X` member (`none`, `error`, `warn`, `info`, `debug`). A table
  `{critical:'none', error:'error', …}` plus one factory would remove four of the five. Note
  `logcritical` passes `constants.none`, not a `constants.critical`.
- **Three repeated blocks inside `getverbosity`**: lines 39–42 (`state.level`), 43–46
  (`state.verbosity`), 47–50 (`state.verbositylevel`) — each is
  `if (state.X !== undefined) { var y = resolvelevel(state.X); if (y !== null) return y; }`, three
  different local names (`l`, `v`, `vl`) for the same temporary. Then 51–53 recurses into
  `state.options`, so four ways to say the same thing.
- `getverbosity` (34–56) and `resolvelevel` (21–32) overlap on the numeric branch: `resolvelevel`
  clamps with `Math.max(none, Math.min(debug, …))` (23, 29), `getverbosity` re-enters `resolvelevel`
  for every candidate rather than inlining the clamp.
- `getverbosityname`'s `switch` (107–114) re-encodes the level table from `createverbosityconstants`
  (3–10) as `case` labels — a second literal copy of the ladder, and because `none === critical === 0`
  the switch can only ever return `'none'` for both.

**Comment inventory.** **0 comment runs.** No `//`, `/* */`, JSDoc or banner. Runs longer than 3
lines: none. `//` or `/*` inside a string: **none** — strings are `'none'`, `'critical'`, `'error'`,
`'warn'`, `'info'`, `'debug'`, `'all'`, `'unknown'`, `' '`; no slash pairs.
- Stripped-banner evidence: one 2-line blank run at 116–117, just before `logblockdebug` — the only
  structural gap in the file.

**Module artefacts.** None. No `require`, `module.exports`, `import`/`export`, no `window.`/
`globalThis.` assignment. Host globals: `Object`, `Math`, `parseInt`, `isNaN`, `String`, `JSON`,
`console`.

**Top-level globals defined (13).** `createverbosityconstants`, `constants`, `resolvelevel`,
`getverbosity`, `setverbosity`, `emit`, `logcritical`, `logerror`, `logwarn`, `loginfo`, `logdebug`,
`getverbosityname`, `logblockdebug`.

**Anomalies.**
- Functions over 80 lines: none.
- **`constants` (19) is a top-level global with one of the most collision-prone names possible**, in a
  flat-global browser runtime, and it is **not in the manifest's `provides`** (bootloader 32–35
  claims `createverbosityconstants`, `getverbosity`, `setverbosity`, `logcritical`, `logerror`,
  `logwarn`, `loginfo`, `logdebug`, `getverbosityname` — 9 of 13). Same for `emit` (72) and
  `resolvelevel` (21) and `logblockdebug` (118): four unclaimed globals, two of them generic
  (`constants`, `emit`).
- **Level-collision bug**: `createverbosityconstants` maps both `none` and `critical` to `0` (3–4).
  `logcritical` therefore emits at level `0`, which `getverbosity(...) >= 0` satisfies *always* — it
  cannot be silenced, unlike every other level. `getverbosityname(0)` returns `'none'` (108) because
  that `case` comes first, so a critical message is labelled "none". Two different concepts share one
  numeric slot with no way to distinguish them.
- The uppercase mirror loop (12–15) copies each lowercase key to uppercase **only if** the uppercase
  key is not already present; since the table already contains no uppercase keys, it adds 7 aliases
  (`NONE`, `CRITICAL`, `ERROR`, `WARN`, `INFO`, `DEBUG`, `ALL`), making `constants` a 14-key object
  built by string upper-casing — a resolution path that `resolvelevel` then relies on (27).
- `setverbosity` (58–70) clones the whole state object shallowly (62) and sets **both** `level` and
  `verbosity` (63–64), i.e. it writes two of the four keys `getverbosity` reads and leaves
  `verbositylevel`/`options` untouched — the setter and getter do not agree on the state shape.
- `emit` treats `critical` and `error` identically (`level === constants.error || level ===
  constants.critical`, 75) — but that disjunction is `0 || 1`, and since `logcritical` passes `0`
  the first clause is what fires for it; the comparison is redundant for `critical` and load-bearing
  only for `error`.
- `logblockdebug` (118–133) duplicates the `JSON.stringify`-in-`try`/`catch`-fallback-to-`String`
  pattern that `debugformatter.js` implements at 36–44 — same intent, second copy, no shared helper.

---

## 11. Cross-file findings (G1-wide)

1. **Five globals are declared twice with incompatible signatures**: `DYNAMICMESSAGETYPESREF`,
   `GETDYNAMICMESSAGETYPES`, `MESSAGETYPEEXISTS`, `REGISTERMESSAGETYPE`, `UNREGISTERMESSAGETYPE`
   exist in both `messagetypes.js` (loaded, manifest row 28–31) and `messageregistry.js` (**not**
   loaded — absent from the manifest). Because both use bare `function` declarations, loading both
   would make the second silently replace the first, and `REGISTERMESSAGETYPE`'s contract flips from
   "string" to "compiled type function".
2. **Two of ten files have any comments at all** — exactly two 3-line `//` runs
   (`bootloader.js` 283–285, `utils.js` 43–45). Zero block comments, zero JSDoc, zero banner
   separators across 1974 lines. Blank runs of 4–16 lines sit exactly where banners would have been
   (`frameworkblocks.js` 1–13, `debugformatter.js` 1–12, `messageregistry.js` 135–150, etc.),
   so the header style was almost certainly stripped mechanically rather than never written.
3. **Only one file has `//` inside string literals**: `utils.js` lines 96, 98, 100 (`https://…`
   endpoint fallbacks). None of the other nine files has `//` or `/*` inside a string, template or
   regex. Consequently a naive comment stripper would corrupt exactly one file, and it would corrupt
   it catastrophically (unterminated strings from line 96).
4. **`checkexistence` cannot catch most of the drift it exists for**: 6 unclaimed globals in
   `utils.js`, 4 in `verbosity.js`, 3 in `typesystem.js`, 15 in `messagetypes.js`, 1 in
   `frameworkblocks.js` — and `provides` is one-directional (documented at bootloader 283–285), so
   missing *claims* cost nothing and missing *names* are only found post-load, sequentially.
5. **Two functions exceed 80 lines** in G1: `messagetype` (`messagetypes.js` 69–169, 101 lines) and
   `validateschemainner` (`typesystem.js` 82–181, 100 lines). Both are nested-closure async/recursive
   builders with 3–5 sibling closures.
6. **Generic single-word globals in a flat namespace**: `constants` and `emit` (`verbosity.js` 19, 72),
   `select` (`context.js` 29), `validate` (`typesystem.js` 52), `transduce` (`utils.js` 46),
   `deepmerge` (`utils.js` 1), `frames` (read, undeclared, `debugformatter.js` 14), `ACTORCONSUMERS`
   (written, undeclared, `messageregistry.js` 205–206), `UPDATEWORLDMAPFN`/`SENDWORLDMAPPATCH` (called,
   undeclared, `context.js` 24/26), `validatedomquerycommand` (probed, wrong case, `typesystem.js` 343).
7. **No file in G1 contains a single module artefact**: no `require(`, no `module.exports`, no
   `import`/`export`, no `window.X =`/`globalThis.X =` assignment. Everything is bare `var`/`function`
   at top level, which is what makes the collisions in (1) and (6) possible.
