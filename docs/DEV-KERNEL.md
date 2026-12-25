# DEV-KERNEL — the kernel elements

**This document is not an authority; `js/` is.** It was written against the pre-consolidation tree, where these
elements were separate files. They are not any more. The symbols each section describes now live in **`js/core.js`**
(the mailbox and message-type layer, api constants, the html/path/object primitives, the writer transformer
machinery, verbosity and the debug core) and **`js/parser.js`** (contracts, theories, the closure consolidator and
its maybe-style readers). `js/bootloader.js` is the only authority on what loads and in which order: read its
`pipelinesmanifest` rows instead of any list below. The per-section `js/bootloader.js:NN` and `:NN` coordinates are
historical and were never re-derived; verify a symbol with

```sh
grep -rn "function NAME" js/ | grep -v '^js/support.js'
```

and treat a miss as removed code, not as a broken grep. The sections below are kept because they document
*behaviour and reasoning* that still holds — which fallback a function chooses, why a literal is refused, what an
element's contract is — and where the behaviour itself has been deleted (for instance `markdowntohtml` and
`createnodefromtemplate`, see §utils.js) the section says so.

The eight elements, as they were named: `factory/mailboxconfig.js`, `factory/contract.js`, `verbosity.js`,
`utils.js`, `debugformatter.js`, `factory/writertransformers.js`, `factory/closureconsolidator.js` and
`functorial/maybe.js`. One `###` section each, in reading order: configure, declare, log, format, transform, fold,
wrap.

**One global scope, no modules.** Every element here is a plain `<script>` body: `js/bootloader.js` builds a
`script` element per manifest entry and appends it, so each top-level `var` and `function` becomes a name on
`window`. That is why free identifiers in these files (`trampoline`, `hasobj`, `iswhitespace`, `just`, `nothing`,
`validate`) resolve at all — they are other rows of the manifest, already loaded, and every such use is guarded by a
`typeof` test or a load-order guarantee that this document cites where it matters.

---


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
### factory/mailboxconfig.js

**Surface**

| name | defined at |
|---|---|
| `MAILBOXCONFIG` | `js/factory/mailboxconfig.js:25` |
| `mailboxresolve` | `js/factory/mailboxconfig.js:41` |
| `bootloadermailboxconfig` | `js/factory/mailboxconfig.js:60` |
| `appinitmailboxconfig` | `js/factory/mailboxconfig.js:71` |

Two globals in this file are **not** advertised: `MAILBOXCONFIGFIELDORDER` (`:33`) and a stray
`var fnmaxsourcechars = 50000` (`:83`) that this file never reads.

**Workings**

Data in: nothing at load time; a field name at call time; a config object at write time. Data out: a number.

`MAILBOXCONFIG` is a frozen literal of five fields — `expectationtimeout: 20000`, `pollinterval: 150`,
`mailboxwaittimeout: 25000`, `scriptwitnesstimeout: 5000`, `storewaittimeout: 20000` (`:25-31`).
`MAILBOXCONFIGFIELDORDER` repeats those five names as an ordered array (`:33-39`); it is the whitelist both writers
iterate.

`mailboxresolve(field)` (`:41-58`) is the read path, and its precedence is the whole point of the file: it validates
the name, then — only if `window` exists — reads `window['APPINIT' + FIELD]` first (`:50-53`) and
`window['BOOTLOADER' + FIELD]` second (`:54-55`), accepting a value only when it is a number, finite and `> 0`, and
finally falls back to the frozen default (`:57`). So a page-set `APPINIT*` outranks a bootloader-set `BOOTLOADER*`,
which outranks the literal.

`bootloadermailboxconfig(cfg)` (`:60-69`) and `appinitmailboxconfig(cfg)` (`:71-80`) are the write paths and are the
same six lines twice: ignore a missing/non-object `cfg`, ignore a missing `window`, then for each of the five
whitelisted fields copy a positive finite number into `window['BOOTLOADER' + FIELD]` (`:66`) or
`window['APPINIT' + FIELD]` (`:77`). Neither writes `MAILBOXCONFIG` — the frozen literal is never mutated, and
because iteration is over the whitelist rather than `Object.keys(cfg)`, unknown keys in `cfg` are dropped silently.

State read: `window.APPINIT*`, `window.BOOTLOADER*`. State written: the same two namespaces. No other state.

**Contract**

Preconditions: `mailboxresolve` requires a string naming one of the five fields. Postconditions: it returns a
positive finite number or the frozen default; it never returns `undefined` for a valid field, because `:45` rejects
unknown names first.

Throws, both in `mailboxresolve`, both quoted:

```
js/factory/mailboxconfig.js:43   [mailboxresolve] field name must be a string
js/factory/mailboxconfig.js:46   [mailboxresolve] unknown field: <field>
```

The writers never throw: a non-object `cfg` returns `undefined` (`:61`, `:72`), a non-browser host returns
`undefined` (`:62`, `:73`), and a field that fails the numeric test is skipped rather than reported (`:65`, `:76`).

Who calls `mailboxresolve`: it is the most-used kernel name in the tree — twenty call sites across thirteen files.
Representative: `js/actors/actorcore.js:506`, `js/actors/mailactor.js:286` and `:401` and `:746`,
`js/factory/blockcompilers.js:308` and `:398-399`, `js/factory/pipelineorchestration.js:79` and `:132`,
`js/factory/reflectiveobject.js:139` (wrapped in `try`, falling back to the literal `25000`), and
`js/factory/blockcompilersblocks.js:86`. Four of the five fields are read by name in the tree; `storewaittimeout`
has no `mailboxresolve` call site anywhere under `js/`.

`appinitmailboxconfig` has no call site under `js/` at all; the `APPINIT*` keys it would write are only read back at
`:50-53`, so the pairing is meaningful only for a host page that calls it before the boot.

**The deferred path (the only writer in the tree).** `bootpipeline(ondone, options)` captures
`options.mailboxconfig` into `DEFERREDMAILBOXCONFIG` (`js/bootloader.js:573`) and then, inside each script's
`onload`, calls `bootloadermailboxconfig(DEFERREDMAILBOXCONFIG)` and immediately nulls the variable
(`js/bootloader.js:578-581`). Because `factory/mailboxconfig.js` is the first manifest row (`js/bootloader.js:2`),
that first `onload` is the one that fires the write, so the override is in `window` before any other element loads.
The deferral is not decorative: at the moment `bootpipeline` is called, `bootloadermailboxconfig` does not exist
yet, which is why the call is guarded by `typeof bootloadermailboxconfig === 'function'` (`js/bootloader.js:578`)
and why it must wait for a load event at all.

**Arguments**

The file records one choice three times: **configuration is read through `window` at call time, and the frozen
literal is never touched.** Both writers exist only to place numbers in `window` (`:66`, `:77`), `mailboxresolve`
exists only to prefer those numbers over the literal (`:53-57`), and the literal is frozen (`:25`) so that no caller
can accidentally create a fourth precedence level. The alternative refused is the obvious one — a mutable module
object with a `set` function, which every one of the twenty call sites would have had to re-read after a change;
here a change is visible to the next `mailboxresolve` call with no invalidation step. The second recorded choice is
the whitelist: iterating `MAILBOXCONFIGFIELDORDER` (`:63`, `:74`) instead of `cfg` refuses "copy whatever the host
passes", so a typo in a config object cannot introduce a sixth field that nothing reads.

---

### factory/contract.js

**Surface**

| name | defined at |
|---|---|
| `makecontract` | `js/factory/contract.js:12` |

Nothing else in the file is a name.

**Workings**

Data in: an array of assertion descriptors. Data out: a frozen object whose two fields are a tag and a frozen array.

`makecontract(assertions)` (`:12-55`) validates the array itself (`:13-17`), then maps each entry through five
shape checks in fixed order — object (`:19`), non-empty string `desc` (`:24`), non-empty string `input` (`:29`),
function `test` (`:34`), array `fields` (`:39`) — and returns a frozen record per entry containing exactly
`desc`, `input`, `test`, and a frozen **copy** of `fields` (`:44-49`). The outer return is
`Object.freeze({ element: 'CONTRACT', assertions: Object.freeze(frozen) })` (`:51-54`).

The entry is a *declaration*, not a running predicate: nothing in this file calls `test`. The execution lives in the
assertion block compiler, which is the only consumer of the shape — it requires `contract.element === 'CONTRACT'`
and an array `contract.assertions` (`js/factory/blockcompilersblocks.js:592`), reads `entry.input` through a path
accessor (`:596`), builds a values object from the seven recognised `fields` tokens `receivedtype`, `isnull`,
`isundef`, `isarray`, `length`, `value`, `path` (`:598-606`), calls `entry.test(value)` (`:608`) and reports
`desc`/`ok`/`fields`/`values`, adding `threw` and `error` when `test` throws (`:610-611`). A failed table raises
`[CONTRACT_FAIL:<desc>]` carrying the whole table (`:618-620`) unless the block is in `mode === 'data'` (`:615`).

State read/written: none. The function is pure; the freeze is what makes it so.

**Contract**

Preconditions: an array; each entry an object with the five fields above. Postconditions: a deeply frozen value —
the array, each entry, each `fields` array, and the outer object — with `fields` detached from the caller's array by
`slice()` (`:48`), so later mutation of the input cannot change the contract.

Six throws, one per check, each carrying a `diagnostic` object with a `KIND` and the observed `typeof`:

```
js/factory/contract.js:14   [makecontract] assertions must be an array                          KIND makecontract-invalid-args
js/factory/contract.js:20   [makecontract] entry must be an object                              KIND makecontract-invalid-entry
js/factory/contract.js:25   [makecontract] entry.desc must be a non-empty lowercase string      KIND makecontract-invalid-desc
js/factory/contract.js:30   [makecontract] entry.input must be a non-empty path string          KIND makecontract-invalid-input
js/factory/contract.js:35   [makecontract] entry.test must be a function                        KIND makecontract-invalid-test
js/factory/contract.js:40   [makecontract] entry.fields must be an array                        KIND makecontract-invalid-fields
```

One honest discrepancy to record rather than smooth over: the message at `:25` says "lowercase", but the check at
`:24` tests only `typeof entry.desc === 'string'` and `length !== 0`. The lowercase requirement is stated and not
enforced; a caller may supply any casing and the assertion table will print it.

**Arguments**

The choice is **validate once, at construction, and freeze the result** — each of the six throws fires at the moment
a contract is built (`:13-43`), so a malformed assertion can never reach the compiler that runs it. The alternative
refused is lazy validation at assertion time, which would defer a declaration error to the moment a block executes
and place the report in the middle of a pipeline run instead of at compile time. The cost of the choice is visible
in the consumer: `js/factory/blockcompilersblocks.js:592` re-checks `contract.element` and the array-ness of
`assertions` anyway, because a plain object literal can be handed to that compiler without ever passing through
`makecontract`.

---

### verbosity.js

**Surface**

| name | defined at |
|---|---|
| `createverbosityconstants` | `js/verbosity.js:1` |
| `getverbosity` | `js/verbosity.js:34` |
| `setverbosity` | `js/verbosity.js:58` |
| `logcritical` | `js/verbosity.js:91` |
| `logerror` | `js/verbosity.js:92` |
| `logwarn` | `js/verbosity.js:93` |
| `loginfo` | `js/verbosity.js:94` |
| `logdebug` | `js/verbosity.js:95` |
| `getverbosityname` | `js/verbosity.js:97` |

Five `log*` names are advertised (`js/bootloader.js:32-34`); a sixth logging entry point, `logblockdebug`, exists at
`:110` and is not in the manifest. Also unadvertised: the `constants` table (`:19`), `resolvelevel` (`:21`), `emit`
(`:72`), `makeloglevel` (`:85`) and `verbositylevel` (`:128`).

**Workings**

Data in: a state value and a level. Data out: a number, a new state object, or console output.

The level table is `none: 0`, `critical: 0`, `error: 1`, `warn: 2`, `info: 3`, `debug: 4`, `all: 4` (`:2-10`), and
`createverbosityconstants` then adds uppercase aliases for every key whose uppercase form does not already exist
(`:12-15`), so `DEBUG` and `debug` are the same number. `constants` is built once at load (`:19`) and never rebuilt.

`resolvelevel(val)` (`:21-32`) is the normaliser: a number is floored and clamped to `[constants.none,
constants.debug]` i.e. `[0, 4]` (`:23`); a string is looked up case-insensitively by name (`:26-27`) and, failing
that, parsed as decimal and clamped (`:28-29`); anything else returns `null` (`:31`).

`getverbosity(state)` (`:34-56`) resolves `undefined`/`null` straight to `constants.debug`, i.e. 4 (`:35`); tries
`state` itself as a level (`:36-37`); then, for an object, tries `.level`, `.verbosity`, `.verbositylevel` in that
order (`:38-50`) and recurses into `state.options` (`:51-53`); and defaults to 4 (`:55`). So the default policy is
*everything logs*.

`setverbosity(state, level)` (`:58-70`) resolves the requested level and, if it resolved, shallow-copies `state`
(`:62`), writes the same number to **both** `level` and `verbosity` (`:63-64`) and returns the copy; with no
object state it returns a fresh `{ level, verbosity }` (`:67`); if the level did not resolve it returns `state`
untouched (`:69`).

`emit(level, state, prefix, args)` (`:72-83`) is the single gate: `getverbosity(state) >= level` decides whether the
line exists at all (`:73`), an optional `prefix` is prepended (`:74`), and the channel is chosen by level — error and
critical to `console.error` (`:75-76`), warn to `console.warn` (`:77-78`), everything else to `console.log`
(`:79-80`). `makeloglevel(level)` (`:85-89`) closes over one level and slices the caller's extra arguments from
index 2 (`:87`), which fixes the calling convention: `logdebug(state, prefix, ...args)`. `logcritical` is built from
`constants.none` (`:91`), so its test is `0 >= 0` and it always fires.

`getverbosityname(levelvalue)` (`:97-107`) resolves and switches to `none`/`error`/`warn`/`info`/`debug`, default
`'unknown'` (`:99-105`). Because `critical` and `none` are the same number (0), the `none` case wins and the string
`'critical'` is never returned.

`logblockdebug` (`:110-125`) is the only shape-aware logger: it early-returns below `constants.debug` (`:111`), then
serialises a value — `String` for null/undefined and scalars, `JSON.stringify` for objects with a `try`/`catch`
falling back to `String` (`:113-123`) — and emits `blockid + ' ' + serialized` through `logdebug` (`:124`).

**Interaction with `actorcore`'s `VERBOSITYTHRESHOLDREF`.** This is the one place where a verbosity level governs
behaviour rather than output, and it is wired across two files.

*The threshold side.* `js/actors/actorcore.js:575` declares `VERBOSITYTHRESHOLDREF = { current:
Object.freeze({ LOGLINE: 'DEBUG' }) }` — a map from message **type** to a verbosity **level**, and the value is the
string `'DEBUG'`, not the number 4. `GETVERBOSITYTHRESHOLD` (`:577`) returns it;
`SETVERBOSITYTHRESHOLD(TYPE, LEVEL)` (`:578-588`) validates only `TYPE` (`:579-581`) and stores `LEVEL` verbatim into
a freshly copied, frozen map (`:582-587`) — it does not resolve or range-check the level.

*The consumer side.* `INFERDISPATCHSTRATEGY` reads the map at `:597` and, for a type registered as suppressible
(`:615`), compares it against the current verbosity at `:616-621`:

```
js/actors/actorcore.js:616   var level = THRESHOLD[TYPE];
js/actors/actorcore.js:617   var current = (typeof getverbosity === 'function') ? getverbosity(blockcompilerstate) : null;
js/actors/actorcore.js:618   var levelval = (typeof resolvelevel === 'function') ? resolvelevel(level) : null;
js/actors/actorcore.js:619   if (current !== null && levelval !== null && current < levelval) {
js/actors/actorcore.js:620     return { route: 'mailbox', batch: false, suppress: true, reason: 'suppressed-below-threshold' };
```

Four facts follow from reading both sides together.

1. Two of this file's globals are called from `actorcore`: `getverbosity` (advertised) and `resolvelevel` (`:21`,
   **not** advertised in `js/bootloader.js:32-34`). `actorcore` defends with `typeof` on both (`:617`, `:618`).
2. The threshold's string is resolved by `resolvelevel`, so `'DEBUG'` becomes 4 by name lookup (`js/verbosity.js:27`)
   and the default configuration never suppresses, because `getverbosity(undefined)` is also 4
   (`js/verbosity.js:35`) and the test is strict `<` (`js/actors/actorcore.js:619`).
3. An unresolvable level — any string that is not a key and not numeric — yields `null` at `:618`, which fails the
   guard at `:619`, so a mis-typed threshold silently disables suppression instead of throwing.
4. The threshold is consulted **late**: the branch sits after the response-type (`:600`), poller-recipient
   (`:603`), broadcast-recipient (`:606`) and known-actor (`:609`) tests, so it can only suppress a message whose
   recipient is not a registered actor and which has fallen through to the default mailbox route. It is also
   unreachable until a type is registered, because `SUPPRESSIBLETYPESREF` starts as an empty frozen object
   (`js/actors/actorcore.js:534`) and is only filled by `REGISTERSUPPRESSIBLETYPE` (`:537-539`).

The verbosity state that `actorcore` passes in is `blockcompilerstate`, not any actor-local environment
(`js/actors/actorcore.js:617`): the compiler's level, not the caller's, decides suppression. The neighbouring
batching path is independent of all of this — batchability is its own registry (`:543-548`) with its own window map
(`:555-571`), and `:623-624` batches on `BATCHABLE[TYPE]` without consulting the threshold.

**Contract**

Preconditions: none are enforced. No function in this file throws. Postconditions: `getverbosity` always returns an
integer in `[0, 4]`; `setverbosity` always returns an object, either the new copy or the argument unchanged;
`getverbosityname` always returns one of five strings. The observable side effect is console output only, through
the three `apply` sites at `:76`, `:78`, `:80`, each of which forwards the caller's arguments verbatim.

**Arguments**

The choice is **state in, state out: no module-level current level.** The only module-level state in the file is
`constants` (`:19`), derived once from `createverbosityconstants` and never reassigned; `setverbosity` copies the
caller's state and returns the copy (`:61-67`) rather than mutating it. The alternative refused is the familiar
`setlevel(n)`/`getlevel()` singleton, which would have made the level global and made two subsystems that want
different levels — the compiler at `js/actors/actorcore.js:617` and any caller passing its own object — impossible
to separate. The cost is that every log call must thread a state, which is exactly why the convention is
`logdebug(state, prefix, ...)` (`:87`) rather than `logdebug(prefix, ...)`.

---

### utils.js — now `js/core.js`

> **Read this section as history.** `js/utils.js` no longer exists: its symbols live in `js/core.js`
> (`docs/FILEMAP.md` §2), and the `:NN` coordinates below are the old file's lines. To find any of them today,
> search `js/core.js`.

> **Most of this section is gone.** Reading `js/core.js` today: `escapehtml`, `resolvepath`, `deepmerge`,
> `rangemap`, `ishexdigit`, `iswhitespace`, `copykeys`, `trampoline`, `createapiconstants` and `apidebugenabled`
> exist. **`markdowntohtml`, `formataitext`, `parseline`, `formatinlinetext`, `getprop`, `getproperty`,
> `getfunction`, `setproperty`, `createnodefromtemplate`, `transduce` and `TRANSDUCEKINDS` do not exist anywhere in
> `js/` that loads** — they survive only in the dead `js/support.js`, which no manifest row loads. Everything below
> that describes those names is a record of the pre-consolidation file, not of this framework. Verify with
> `grep -rn "function NAME" js/`.

**Surface** — the eleven names this file once advertised, checked against what loads today:

| group | name | status |
|---|---|---|
| api constants | `createapiconstants` | in `js/core.js` |
| html | `escapehtml` | in `js/core.js`; framework-internal (markup hygiene is the render actor's, `docs/BLOCK-CONTRACTS.md` §WRITER MODES) |
| html | `markdowntohtml` | **gone** — only in the unloaded `js/support.js` |
| html | `formataitext` | **gone** — same |
| path/property | `resolvepath` | in `js/core.js` |
| path/property | `getprop` | **gone** |
| path/property | `getproperty` | **gone** |
| path/property | `getfunction` | **gone** |
| path/property | `setproperty` | **gone** |
| DOM | `createnodefromtemplate` | **gone** |
| object | `deepmerge` | in `js/core.js` |

Also live in this file and unadvertised: `apidebugenabled` (the api debug switch, reading
`window.__FRAMEWORK_DEBUG__` and its two companion keys) and the writer-transformer core
(`wtparsehtml`, `wtserializenode`, `makewritertransformerset`, `applywritertransformers`). The names
`transduce`, `TRANSDUCEKINDS`, `apidebugdisplayplan`, `formatinlinetext` and `parseline` do not exist in any loaded
file; a document citing them is describing the pre-consolidation tree.

**Workings**

*api.* `createapiconstants()` reads `window.__API_CONFIG__` when it is an object and publishes the api/router/base
urls into a frozen block; a missing or malformed config yields empty strings rather than a throw, so a page can boot
before its config lands and the `api` block refuses at call time with `AUTH_URL_ABSENT`.

*html.* `escapehtml(str)` returns `''` for a non-string and otherwise maps `& < > ' "` to `&amp; &lt; &gt; &#39;
&quot;` per character. It is internal: the debug overlay uses it, and nothing a consumer writes may name it.

*api constants.* `createapiconstants()` (`:79-99`) reads `window.__API_CONFIG__` if it is an object (`:80-82`) and
returns a frozen `{ AUTHURL, ROUTERURL, APIBASE }` (`:91-95`). Each value comes from `pick` (`:83-87`): the
camelCase key `authUrl` / `routerUrl` / `apiBase` when it is a non-empty string, otherwise `''` — no legacy key
and no hardcoded URL (`:83-90`). It returns a frozen object every call — no caching, no state. Its one call site is
`js/actors/apiactor.js:99`, guarded by a ternary; an empty constant is what triggers the APIActor throws
`AUTH_URL_ABSENT` / `ROUTER_URL_ABSENT` / `API_BASE_ABSENT` (`js/actors/apiactor.js:116,120,124`).

The api debug switch is domain-neutral: `apidebugenabled` (`:18-30`) reads `window.__FRAMEWORK_DEBUG__`,
`window.__FRAMEWORK_DEBUG_CALLSITES__` and `window.__FRAMEWORK_DEBUG_ENDPOINTS__`; no KIS-prefixed key is read.

*html.* `escapehtml(str)` (`js/core.js:56`) returns `''` for a non-string and otherwise maps `& < > ' "` to
`&amp; &lt; &gt; &#39; &quot;` per character. It is framework-internal: the debug overlay and the writer-proof path
call it. **No consumer body names it** — markup hygiene lives at the render actor's write seam
(`docs/BLOCK-CONTRACTS.md` §WRITER MODES), so a body neither escapes nor invents an escape helper. There is no
`markdowntohtml`, `formataitext`, `parseline` or `formatinlinetext` in any loaded file: markdown-to-markup is not a
framework function.

*path.* `resolvepath(path, source)` (`:44`) returns `source` unchanged when `path` is not a truthy string (`:45`),
splits on `.` (`:46`) and walks with an inner recursive `walk` (`:47-52`), returning `null` the moment the cursor is
not an object (`:49`). It is plain recursion, not trampolined — depth is bounded by the dotted path a block author
writes. There is no `getprop`, `getproperty`, `getfunction` or `setproperty`, and therefore no
`[typesystem] Property … failed validation` throw: property validation is `validateblockparams`/`MATCHESTYPES` in
`js/parser.js` (`docs/DEV-LANGUAGE.md`), and maybe-style property readers do not exist in this framework.

*DOM.* There is no `createnodefromtemplate`. Markup becomes DOM in exactly one place — the render actor
(`RENDERHANDLER_HTML`, `RENDERHANDLER_WRITERDETACH`, `RENDERHANDLER_ELEMENTBUILD` in
`js/actors/renderactorhandlers.js`), which normalises the string first. That is the invariant F3 protects: blocks
emit messages, only actors touch the DOM.

*object.* `deepmerge(target, source)` (`:29`) returns `source` outright when either side is not a non-array object
(`:30-31`), seeds the result with a copy of `target`'s own keys (`:32-35`), then for each source key recurses when
the value is a non-array object **and** `k in target` (`:37-39`), otherwise takes the source value (`:40`). Arrays
replace rather than merge, `k in target` walks the prototype chain, and neither argument is mutated.
`copykeys(src, dst)` (`:11`) is the flat primitive it is built from — and the reason a second `copykeys` living in
the unloaded `js/support.js` would corrupt the merge: that copy returns nothing.

*scanner primitives.* `trampoline(fn)` (`:1`) returns a wrapper that applies `fn` and then drains the returned chain
with `while (typeof result === 'function') result = result()` (`:4-6`) — iterative, so `wtparsehtml`'s scan and the
JS-subset parser do not grow the stack. `iswhitespace` (`:16`) covers space, tab, newline, CR, vertical tab,
form feed and BOM; `ishexdigit` (`:21`); `rangemap(count, fn)` (`:25`) builds an index list without a loop variable
leaking.

**Contract**

The two throws this section used to quote (`[typesystem] Property …`, `[createnodefromtemplate] Document object not
available`) belong to functions that no longer exist, so neither literal appears in `js/` any more. The throws that
do exist in the kernel are the validation messages in `registerframeworkblock` (`js/core.js`, quoted below) and
`[createdomref] invalid element` (`:2877`) when a value that is not a DOM node is handed to the ref maker.

`js/utils.js:203` fires only when `getprop` was given a `schemaname` **and** the resolved value failed (`:202`);
with no schema, or with no `validate` global present, the value is returned unchecked. `js/utils.js:237` fires when
neither an explicit `doc` nor an ambient `document` exists or the ambient one lacks `createElement` (`:236`).

Every other failure path is a return, not a throw: `escapehtml` gives `''` for a non-string, `resolvepath` gives
`source` when the path is empty and `null` when the walk falls off an object, `deepmerge` gives `source` when either
side is not a plain object. There are no maybe-typed readers in the kernel — `just`, `nothing` and
`js/functorial/maybe.js` are not in this checkout — so nothing here tags a value `'JUST'`/`'NOTHING'`.

**Arguments**

The choice is **total functions with a stated fallback, and throws only where no fallback can express the error.**
`escapehtml` has nothing to escape for `null`, so it returns `''`; `resolvepath` cannot invent a value at a missing
key, so it returns `null`; `deepmerge` cannot merge a scalar into an object, so it yields the source. The removed
`getprop`/`createnodefromtemplate` escalated those cases to throws instead, and that behaviour is gone: the framework
today refuses where the offender can be named — block parameter validation in `js/parser.js`
(`validateblockparams`), the write seam in `js/actors/renderactorhandlers.js`, and the mailbox when a message
carries an undeclared key. The alternative refused remains throwing throughout a primitive, which would turn every
optional read inside a compiler into a try/catch.

---

### debugformatter.js

**Surface**

| name | defined at |
|---|---|
| `formatdebugtrace` | `js/debugformatter.js:13` |

**Workings**

Data in: an error and a frame array. Data out: one HTML string.

`formatdebugtrace(error, framelist)` (`:13-63`) normalises the error — a string is used as the message, otherwise
`err.message` or `'unknown error'` (`:16-17`) — defaults `framelist` to the global `frames` when the argument is
`undefined` (`:14`), copies it (`:19`) and ignores anything that is not an array (`:18`). It then emits a fixed
`<div class="debug-trace">` shell with the heading `FATAL EXCEPTION :: SYSTEM_HALT` and the label
`Pervasive Continuation Trace` (`:21-26`), reverses the copy (`:28`) and renders one `<li>` per frame (`:51-58`),
closing the document at `:61`.

Each frame is read with exactly five inputs: `frame.meta.label`, falling back to `frame.fn.name`, falling back to
`'anonymous'` (`:29`); `frame.meta.callerid` or `'unknown'` (`:30`); `frame.args` (`:32`); and the key names of
`frame.pipestate` (`:49`). Arguments are rendered by a `map` that special-cases `null` and `undefined`, runs objects
through `JSON.stringify` with a replacer that substitutes `'[DOM_NODE]'` for `container`, `canvas` or any
`HTMLElement` (`:38-42`), truncates the JSON to 120 characters with an ellipsis (`:43`), falls back to `'{…}'` when
stringification throws (`:44`), and truncates scalars to 120 characters (`:46`). The frame number printed is
`framelistcopy.length - 1 - idx` (`:53`), so the display is newest-first while the numbers remain the original
push order.

The frame shape is not invented here: it is the object `pushframe` builds — `{ fn, args, pipestate, cont, meta, ts }`
(`js/evalstack.js:12-19`). The trace is *built* at `js/evalstack.js:170`, which assigns
`err.diagnostic.DEBUGTRACE = snapshotstack(callstackstate)` on the failure path if one is not already attached, and
the only call site of this formatter passes exactly that array:
`formatdebugtrace(ARGS.ERROR, (ARGS.ERROR && ARGS.ERROR.DIAGNOSTIC && ARGS.ERROR.DIAGNOSTIC.DEBUGTRACE) || [])`
(`js/actors/debugactor.js:249-252`), writing the result to `OVERLAY.innerHTML` (`:249`).

State read: nothing. State written: nothing. The function is a pure string builder; the overlay mutation happens at
the call site.

**Contract**

Preconditions: none enforced, and nothing throws. Postconditions: always a string, always a complete `<div>` element
(`:21` and `:61` are unconditional), with one list item per array element of `framelist` in reverse order.

One honest caveat on the default at `:14`: `frames` is a free identifier with no declaration anywhere in `js/`. In a
browser it resolves to `window.frames`, a `Window`, which fails the `Array.isArray` test at `:18` and yields an
empty trace panel rather than an error; in a host without that global, calling with one argument raises a
`ReferenceError` at `:14`. Every call site in the tree passes the second argument (`js/actors/debugactor.js:249`),
so the default is never exercised.

**Arguments**

The choice is **produce HTML with inline styles, and make the input safe to embed.** Every element is styled through
a `style` attribute rather than a class the caller must provide (`:22-26`, `:52-58`), and the two hardening measures
— the `'[DOM_NODE]'` replacer (`:39-42`) and the 120-character truncation (`:43`, `:46`) — exist because the formatter
must survive whatever the first failing frame was holding, including a live DOM node, without a `JSON.stringify`
cycle or a megabyte of panel text. The alternative refused is a structured trace object handed to some other
renderer: that would move the truncation policy out of the module that knows what a frame is, and the two consumers
that exist — a fatal-overlay `innerHTML` assignment (`js/actors/debugactor.js:249`) and nothing else — would each
have to reinvent it. The cost of the choice is that the formatter's output is not inspectable except as a string.

---

### factory/writertransformers.js

**Surface**

Fourteen advertised names (`js/bootloader.js:102-110`):

| name | defined at |
|---|---|
| `WRITERTRANSFORMERSETREF` | `js/factory/writertransformers.js:688` |
| `makewritertransformerset` | `js/factory/writertransformers.js:409` |
| `replacewritertransformer` | `js/factory/writertransformers.js:426` |
| `wrapwritertransformer` | `js/factory/writertransformers.js:455` |
| `addwritertransformer` | `js/factory/writertransformers.js:473` |
| `removewritertransformer` | `js/factory/writertransformers.js:503` |
| `mergewritertransformers` | `js/factory/writertransformers.js:514` |
| `getwritertransformerset` | `js/factory/writertransformers.js:690` |
| `setwritertransformerset` | `js/factory/writertransformerset:694` → `js/factory/writertransformers.js:694` |
| `updatewritertransformerset` | `js/factory/writertransformers.js:708` |
| `resetwritertransformerset` | `js/factory/writertransformers.js:715` |
| `applywritertransformers` | `js/factory/writertransformers.js:806` |
| `wtparsehtml` | `js/factory/writertransformers.js:253` |
| `wtserializenode` | `js/factory/writertransformers.js:352` |

Everything else in the file is internal: the rule validators (`wtvalidaterule:363`, `wtbuildset:389`,
`iswritertransformerset:402`), the HTML scanner and its helpers (`wttrampoline:16`, `wtmakenode:49`, `wttrim:86`,
`wtfindtagend:105`, `wtparseattrs:157`, `wtparsetag:212`), the serialiser internals (`wtserializeattr:325`,
`wtserializesingle:334`), the tag tables (`WTVOIDTAGS:64`, `WTRAWTEXTTAGS:70`, `WTNONVISUALTAGS:75`), the three
shipped rules (`WTRULE_ENCLOSINGDIV:597`, `WTRULE_NESTEDLIST:618`, `WTRULE_INNERDIVS:649`), the default set
(`WT_DEFAULT_TRANSFORMER_SET:678`), the traversal (`wtrunruleonnodes:732`, `wtstepnodes:782`, `wtflattenresults:724`)
and the context helpers (`wtcomputechildstats:551`, `wtislistcontext:586`).

**Workings**

Data in: an HTML string, a DOM context, and optionally a set. Data out: a different HTML string.

*The set.* `makewritertransformerset(ruleEntries)` (`:409-424`) validates each entry through `wtvalidaterule`
(`:363-387`), rejects a duplicate name (`:417-419`), and builds
`{ element: 'WRITER_TRANSFORMER_SET', order: <frozen name array>, rules: <frozen name→rule map> }` (`:389-400`).
A rule is `{ name, scope, match, transform, path? }` with `scope` restricted to `'root'` or `'tree'` and defaulted
to `'tree'` (`:370-373`), and the whole rule frozen (`:380-386`).

*The mutators.* `replacewritertransformer(set, name, patch)` (`:426-451`) accepts either a bare transform function or
a partial patch object, revalidates the merged spec (`:449`), and returns a new set with the **same** order
(`:450`). `wrapwritertransformer(set, name, wrapperFn)` (`:455-471`) calls `wrapperFn(prev.transform)` (`:466`),
requires a function back (`:467-469`) and delegates to `replace` (`:470`). `addwritertransformer(set, ruleEntry,
position)` (`:473-501`) inserts by `position.before` (`:483-486`), `position.after` (`:487-490`) or appends
(`:492`, `:495`). `removewritertransformer(set, name)` (`:503-512`) returns the set unchanged for an unknown name
(`:507`) and otherwise filters the order (`:508`). `mergewritertransformers(baseSet, overrideArg)` (`:514-545`) has
four accepted shapes: null returns the base (`:518`), a set returns the override outright (`:519`), a function is
applied and its result re-checked (`:520-525`), and an object is treated as a patch map where `null` means remove
(`:532`), an existing name means replace (`:533`) and a new name must carry `{ match, transform }` (`:534-543`).

*The ref.* `WRITERTRANSFORMERSETREF = { current: WT_DEFAULT_TRANSFORMER_SET }` (`:688`);
`getwritertransformerset` returns `ref.current` (`:690-692`); `setwritertransformerset` accepts a set or an updater
function applied to the current one (`:694-706`); `updatewritertransformerset` requires a function and forwards
(`:708-713`); `resetwritertransformerset` restores the default constant (`:715-718`).

*The two html primitives.* `wtparsehtml(html)` (`:253-323`) is a hand-written scanner returning a **node array**, not
a DOM tree: a `__wtroot__` frame and a stack (`:256-257`), a trampolined `scan` (`:271-319`) that dispatches on
`wtparsetag`'s six kinds — `skip` (`:282`), `raw` for comments and declarations (`:285`), `rawtext` for
`style`/`script` read to their closing tag (`:289-298`), `void` (`:300`), `open` (`:304`) and `close`, where a close
tag pops the stack **back to** the matching open rather than erroring on a mismatch (`:259-268`, `:310-312`). Text
runs become `{ text: … }` leaves (`:279`, `:317`), attributes are parsed by `wtparseattrs` (`:157-191`) into
`key → string` or `key → null` for a bare attribute (`:168`), and the raw tag spelling is preserved on `rawtag` when
it differs from the lowercased tag (`:55`). `wtserializenode(nodeOrNodes)` (`:352-357`) accepts a node or an array
and reproduces it through `wtserializesingle` (`:334-350`), which emits `{ raw }` and `{ text }` leaves verbatim
(`:336-337`), writes void tags and empty self-closed nodes as `<tag … />` (`:345-346`), quotes an attribute with `'`
when its value contains `"` (`:328-330`) and emits a bare name for a `null` value (`:326`).

*The traversal.* `wtrunruleonnodes(nodes, rule, domCtx)` (`:732-778`) rebuilds the tree, calling
`rule.match(node, ctx)` then `rule.transform(node, ctx)` per node (`:750`) with a context carrying `target`,
`ancestors`, `append`, `existingChildren`, `parentTag`, `ancestorTags`, `depth`, `indexInParent`, `siblingCount`
and `childStats` (`:738-749`). A `'root'`-scoped rule stops the walk at the node it transformed (`:764`); a `'tree'`
rule's children are walked and flattened (`:767-772`); a transform that returns an array is spliced into the parent
unless the scope is `'root'` (`:752-762`); `rawtext` elements are never descended (`:755`, `:764`). A rule that
carries a `path` is compiled into a selector: `wtstepnodes` (`:782-804`) applies `self`/`child`/`descendant` steps
with an optional `tag` filter and index, the selected nodes are marked `__wtselected` (`:820-821`), a wrapper rule
matches only those marks (`:822-827`), and the marks are deleted afterwards (`:829`).

*The pipeline.* `applywritertransformers(html, domContext, transformerSet)` (`:806-835`) returns `''` for a
non-string (`:807`), takes the explicit set when it validates and otherwise falls back to the ref (`:808-810`),
returns the input untouched for an empty set (`:811-813`), parses once (`:814`), and then folds the AST through
**one pass per rule** (`:816-833`) before serialising once (`:834`).

**The order of application is the contract, and it is imposed by the `order` array, not by the rules' object keys.**
Three lines fix it: `wtbuildset` freezes a *copy of the incoming array* as `order` and builds `rules` **from** that
array (`js/factory/writertransformers.js:390-394`); `makewritertransformerset` pushes names in the order the caller
listed the entries (`:420`); and `applywritertransformers` reduces over `activeSet.order`, looking each rule up by
name (`:816-817`) — it never iterates `Object.keys(activeSet.rules)`. Insertions are therefore positional by
construction (`:483-496`), and the shipped order is the literal order of the default set's array:
`enclosingdiv`, then `nestedlist`, then `innerdivs` (`:678-682`). The consequence is that each rule sees the whole
output of the previous rule, not a single node's chain of rules: rule *n+1* matches against nodes rule *n* created
or re-tagged, which is why `innerdivs` can count divs that `enclosingdiv` added classes to.

Who sets the order in practice: `js/actors/renderactorhandlersetters.js:121-124` uses `ARGS.TRANSFORMERS` if given
and otherwise `getwritertransformerset()`, passing a real DOM context built by `BUILDWRITERDOMCONTEXT` (`:120`), so
the default three-rule order is the live path. `js/actors/actors/drawing.js:275` calls
`applywritertransformers(MARKUP, SET)` with **two** arguments, so its `SET` occupies the `domContext` parameter and
the active set is taken from the ref by the fallback at `:808-810` — worth knowing before reading that call site as
"this set was applied".

**Contract**

Preconditions. `makewritertransformerset` takes an array of rule entries; every other mutator takes a set as its
first argument and is checked with `iswritertransformerset` (`:402-407`), which tests the `element` tag, an array
`order` and an object `rules`. `applywritertransformers` accepts a non-string and returns `''`, never throws on it
(`:807`).

Postconditions. Every mutator returns a **new frozen set**; none mutates its argument. The ref object is the only
mutable state in the file (`:688`, reassigned at `:704` and `:716`). `applywritertransformers` returns a string,
always (`:834`); with an empty set it returns the input string identity (`:811-813`).

Every `throw` in this file, quoted with its line — twenty-five of them, and no `console` call exists in the file:

```
:365  [writertransformers] rule entry must be an object
:368  [writertransformers] rule.name must be a non-empty string
:372  [writertransformers] rule "<name>" scope must be "root" or "tree"
:375  [writertransformers] rule "<name>" must supply a match function
:378  [writertransformers] rule "<name>" must supply a transform function
:411  [makewritertransformerset] ruleEntries must be an array
:418  [makewritertransformerset] duplicate rule name: <name>
:428  [replacewritertransformer] first argument must be a WriterTransformerSet
:431  [replacewritertransformer] unknown rule: <name>
:445  [replacewritertransformer] patch must be a transform function or patch object
:457  [wrapwritertransformer] first argument must be a WriterTransformerSet
:460  [wrapwritertransformer] unknown rule: <name>
:463  [wrapwritertransformer] wrapperFn must be a function(prevTransform)
:468  [wrapwritertransformer] wrapperFn must return a transform function
:475  [addwritertransformer] first argument must be a WriterTransformerSet
:479  [addwritertransformer] rule already exists: <name>
:485  [addwritertransformer] position.before not found: <name>
:489  [addwritertransformer] position.after not found: <name>
:505  [removewritertransformer] first argument must be a WriterTransformerSet
:516  [mergewritertransformers] baseSet must be a WriterTransformerSet
:523  [mergewritertransformers] override function must return a WriterTransformerSet
:528  [mergewritertransformers] overrideArg must be a WriterTransformerSet, function, or patch map
:543  [mergewritertransformers] new rule "<key>" must specify { match, transform }
:702  [setwritertransformerset] value must be a WriterTransformerSet
:710  [updatewritertransformerset] updaterFn must be a function
```

The prefix `:` denotes the line in `js/factory/writertransformers.js`. `removewritertransformer` is the one mutator
that refuses to throw on a missing name: it returns the set unchanged (`:507`).

Two free names the file depends on, neither declared here: `trampoline`, via `wttrampoline` (`:16-18`), used by
every scanner loop in the file, which is what makes `wtparsehtml`'s recursion depth-insensitive; and `hasobj`, used
by `wthasown` (`:24-26`). `wtisws` (`:82-84`) delegates to `iswhitespace`. Both names are now defined **once**, in
`js/core.js` (`trampoline` `:1`, `iswhitespace` `:20`): until 2026-12-25 `js/parser.js` carried its own copies of
both — a second `trampoline` with a different body (`while`, not `trampolinestep`) and a byte-identical
`iswhitespace` — and because `parser.js` loads after `core.js`, the copy that ran was the one the file that only
*uses* them happened to define. `trampolinestep` is gone with the duplicate.

**Arguments**

The choice is **an immutable set whose ordering is an explicit array, plus a single mutable ref to hold the
current one.** `wtbuildset` freezes `order.slice()` and rebuilds `rules` keyed off that array (`:390-394`), so the
rule map cannot carry an order the array does not; `applywritertransformers` reduces over `order` (`:816`), so the
application sequence cannot drift from the declaration. The alternative refused is object key insertion order —
which is what an ES5 tree gets by accident when it iterates `Object.keys(rules)`, and which silently reorders on
any `delete`/re-add. The price of immutability is the ref: because every mutator returns a new set, something must
hold "the" set, and that is the one object in the file that is not frozen (`:688`, `:704`, `:716`) — which is also
why `resetwritertransformerset` exists as the only way back to the shipped three (`:715-718`).

---

### factory/closureconsolidator.js

**Surface**

| name | defined at |
|---|---|
| `consolidateclosures` | `js/factory/closureconsolidator.js:64` |

Unadvertised internals: `parsevardecl` (`:2`), `collectbindings` (`:25`), `rewriteclosurewithshared` (`:50`).

**Workings**

Data in: an array of `{ elementid, closuresource }` entries. Data out: `{ programsource, elementmap }`, where
`programsource` is **text**, not a function.

Why a closure set needs consolidating at all: each element's closure source repeats the same literal declarations —
the same lookup tables, the same constants — once per element. `consolidateclosures` folds the repeated literals into
one set of outer bindings in a single IIFE and leaves each element with a reference to them.

`collectbindings(closuresource)` (`:25-48`) walks lines from the top and **stops at the first line that begins with
`function`, `return` or `}`** (`:29-38`), collecting each `var`/`const … = …` it finds before that point
(`:40-43`). `parsevardecl(line)` (`:2-18`) is the line parser: it accepts only `var ` or `const ` prefixed lines
(`:4`), splits on the first `=`, strips a trailing `;` and records whether there was one (`:7-15`), and returns
`null` for anything else (`:8`, `:16`).

The fold itself (`:72-92`): for every binding in every entry, the **literal text** is the key. On first sight of a
literal it allocates `'shared' + sharedindex`, records it and increments (`:81-86`); a repeat sighting is a no-op.
Order is first-seen across entries in array order (`:76-88`), so the numbering is deterministic for a given input.
The outer block is then one `var sharedN = <literal>;` line per distinct literal (`:90-92`).

`rewriteclosurewithshared(closuresource, sharedmap)` (`:50-62`) re-emits each line that parses as a declaration whose
literal is in the map as `  var <name> = <sharedN>;` — preserving the original semicolon choice (`:56`) — and passes
every other line through untouched (`:58`).

Assembly (`:94-105`): each entry becomes `'    ' + JSON.stringify(elid) + ': function() {\n' + rewritten + '\n    }'`
(`:98`), joined with `,` and wrapped in `(function() { … return { … }; })();` (`:101-105`). `elementmap` is a plain
`elementid → true` map built in a second pass (`:107-111`). The empty input returns a fixed literal program
`'(function() {\n  return {};\n})();'` with an empty map (`:65-70`).

State read/written: none; the function is pure text transformation.

**Contract**

Preconditions: `entries` may be empty or absent (`:65`), an individual `entry.closuresource` may be absent — it is
coerced with `String(closuresource || '')` (`:27`, `:51`). Postconditions: the returned `programsource` is always a
syntactically complete IIFE expression (`:101-105`), every `elementid` present in the input appears as a key of the
returned object *and* in `elementmap` (`:98`, `:110`), and no function in the file throws or writes to the console.

Two limits that are properties of the parser rather than bugs to be discovered later: only declarations **above** the
first `function`/`return`/`}` line can be shared (`:32-38`), and `parsevardecl` handles one declarator per line — a
`var a = 1, b = 2;` line parses with `name` `a` and literal `1, b = 2` (`:9-10`).

Who calls it: nobody. `consolidateclosures` has no call site anywhere under `js/`; the only other mention of the name
in the tree is the manifest row itself (`js/bootloader.js:49`). It is loaded, and exported, and not invoked.

**Arguments**

The choice is **share by literal text, not by variable name** — the key at `:81` is `binding.literal`, so two
elements that declare `var LIMITS = {…}` and `var T = {…}` with the same literal share one outer binding, while two
elements that declare `var LIMIT` with different literals do not. The alternative refused is name-based dedup, which
is the natural thing to write and is wrong here: the whole point of a closure set is that element-local names are
deliberately uncoordinated, so a name collision between two elements is ordinary and says nothing about whether the
values are the same. The second recorded choice is that the function returns **source text plus a map** (`:113-116`)
rather than a function or a compiled program: the module has no `eval` and no `Function`, so whoever consumes this
owns the evaluation decision, and the `elementmap` exists so that consumer can check its own parse without
re-parsing the entries.

---

### functorial/maybe.js

**Surface**

| name | defined at |
|---|---|
| `just` | `js/functorial/maybe.js:1` |
| `nothing` | `js/functorial/maybe.js:20` |
| `fromnullable` | `js/functorial/maybe.js:41` |
| `getorelselazy` | `js/functorial/maybe.js:45` |
| `maybealgebra` | `js/functorial/maybe.js:53` |

**Workings**

Data in: a value, or a maybe. Data out: a maybe, or a value.

`just(value)` (`:1-18`) returns an object with `tag: 'just'`, `value`, `map(fn)` returning `just(fn(value))` (`:5`),
`chain(fn)` returning `fn(value)` unboxed (`:6`), and `getorelse(default)` returning `value` — after refusing a
function argument (`:7-16`). `nothing()` (`:20-39`) returns `tag: 'nothing'` with `map` and `chain` both returning
`nothing()` (`:23-24`) and `getorelse(default)` returning the default after the same function refusal (`:25-37`) and
a warning when the default is `undefined` (`:33-35`). `fromnullable(val)` (`:41-43`) is the boundary:
`null`/`undefined` become `nothing()`, everything else `just(val)`. `getorelselazy(maybe, fn)` (`:45-51`) unwraps a
`just` without touching `fn` (`:46`) and otherwise requires a function and calls it (`:47-50`). `maybealgebra`
(`:53-64`) is a frozen description object — `type`, `typeconstructor` `'t → maybe<t>'`, `unit: 'just'`,
`bind: 'chain'`, and four law claims plus `verificationmethod: 'kleisli audit §3.1'` (`:55-63`) — read by nothing in
the tree; it is documentation in object form.

State read/written: none.

**Does the pipeline use it, or only export it?** Both, in a narrow and checkable way. Here is the census, obtained by
reading this file whole and then locating every occurrence of the five names in `js/`:

- `just` and `nothing` **are called**, from one file only: `js/utils.js:211`, `:213`, `:218`, `:220`, `:233`, `:256`.
  Each call is guarded by `typeof just === 'function'` / `typeof nothing === 'function'` with an inline object
  literal as the alternative — `{ tag: 'JUST', value: … }` and `{ tag: 'NOTHING' }`. Because `functorial/maybe.js`
  is manifest row `js/bootloader.js:35` and `utils.js` is `js/bootloader.js:97`, the guard is true at runtime and
  the inline fallback is unreachable in a normal boot.
- `fromnullable`, `getorelselazy` and `maybealgebra` have **no call site at all**. Their only occurrences under
  `js/` are their own definitions (`:41`, `:45`, `:53`), the mention of `getorelselazy` inside a message string
  (`:30`) and the manifest row (`js/bootloader.js:35`).
- No consumer reads the returned tag. The lowercase `'just'` is tested only inside this file, at `:46`; the uppercase
  `'JUST'`/`'NOTHING'` literals appear only as the `utils.js` fallbacks. `getorelse` is never invoked anywhere,
  and `map`/`chain` are never invoked anywhere.

So the answer to the spec's question is: **the pipeline calls two of the five exports, as value carriers it never
inspects; three of the five are exported and unused, and the algebra laws are a comment in object form.** The
decision above was made by reading this file whole and enumerating call sites, not by assuming from the manifest.

**Contract**

Preconditions: `getorelselazy`'s second argument must be a function when the first is not a `just` (`:47-49`).
Postconditions: `just`/`nothing` always return an object with `tag`, `map`, `chain`, `getorelse`; `map` and `chain`
always return a maybe; `getorelse` never returns a function by invoking it.

Throws and warnings, quoted:

```
js/functorial/maybe.js:9-13   [just.getorelse] invalid call: argument is a function. getorelse expects a value, not a function. use chain() or map() for function composition.
js/functorial/maybe.js:27-31  [nothing.getorelse] invalid call: argument is a function. getorelse expects a value, not a function. use getorelselazy() if lazy evaluation is required.
js/functorial/maybe.js:48     [getorelselazy] second argument must be a function
js/functorial/maybe.js:34     console.warn: [nothing.getorelse] called with undefined default value – returning undefined
```

`js/functorial/maybe.js:34` is the only console call in the eight files after `verbosity.js`'s three; it fires when
`getorelse` is called with no argument at all, and still returns `undefined` (`:36`).

**Arguments**

The choice is **refuse a function-valued default loudly, and name the correct alternative in the message.** Both
`getorelse` implementations test `typeof defaultvalue === 'function'` and throw, and each message points at the
right replacement — `chain()`/`map()` for `just` (`:12`), `getorelselazy()` for `nothing` (`:30`), which is the
natural place for a deferred default. The alternative refused is the conventional one: silently calling the default
when it is a function. That convention is tempting because it makes `getorelse(fn)` and `getorelselazy(fn)` behave
alike, and it is wrong here because it conflates two different questions — "what value stands in for absence" and
"how do I compute a value in the absence case" — and silently changes the meaning of any function that happens to be
a legitimate default, e.g. passing a stored callback through `getorelse`. The cost is a throw at the call site, paid
once, instead of a wrong result that looks right.

---

## Report

- 8 `###` headings, in the order required; no other headings below the `#` title.
- Every claim carries a `path:line` read in this session. No API is named that is not defined in the cited line.
- Design choices are recorded substantively in all eight `Arguments` parts; the refusal sentence was not needed
  anywhere.
- The `maybe.js` decision rests on the call census in §8 (six call sites in `utils.js`, three unused exports), not on
  the manifest's `provides` list.
- The order claim in §6 rests on `wtbuildset:390-394`, `makewritertransformerset:420` and the `reduce` at `:816`;
  no order is asserted that those lines do not impose.
