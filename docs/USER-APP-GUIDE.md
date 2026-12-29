# USER-APP-GUIDE — build an application on FRAMEWORK

The consumer contract: a host page, a boot descriptor, a root program, pipeline stages and blocks.

```
Verified 2026-12-25 against js/ at fb41802. Read docs/FILEMAP.md first: older revisions of the documents in
this directory cite js/factory/*.js, js/typesystem.js, js/evalstack.js and js/actors/renderactorprimitives.js,
which do not exist in this checkout, and a few names they describe were never implemented.
A complete, runnable application that uses everything below is docs/example/ (index.html,
pipelines/hello.js, pipelines/hellostyle.js). It is the reference: if this page and the example disagree, the
example is what the code does, and this page was corrected.
```

## 1 THE PARTS OF AN APPLICATION

| part | what it is | who loads it |
|---|---|---|
| host page | the HTML: a loader element, an app root, two script tags | the browser |
| descriptor | one object literal passed to `bootapplication` | the page, after the bootloader defines it |
| framework | `js/bootloader.js`, then the thirteen manifest rows | the bootloader, sequentially |
| front modules | optional scripts that append stages to a pipeline | the bootloader, sequentially, before the root program |
| root program | the file that builds and runs the pipeline | the bootloader, last |

A descriptor either names **global function witnesses** (legacy keys: `rootpipelineinitname`,
`rootpipelineprobename`, one `testname` per front module — still accepted) or declares a **`dependencies` map**:
rows of `{src, provides, requires?, entry?}` with exactly one row carrying `entry`, the function the bootloader
invokes once the map completes. On the map path there are no witness keys: the map is consolidated into a
loading table (provide→owner, require→owner) and its rows are walked in order, one awaited `loadwithwitness`
call per row — files sharing a row download concurrently and the row resolves only when an interval poll finds
every `provides` name of every file in it on the global object (`dependencybatches` → `runtableboot`,
`js/bootloader.js`). Blocks, stages and behaviours stay inside those files either way; an inline behaviour
creates no global at all.

## 2 HOST PAGE

Order matters: bootloader script, then the descriptor script. From `docs/example/index.html`:

```html
<div id="bootloader">loading the framework</div>
<div id="approot"></div>
<script src="../../js/bootloader.js"></script>
<script>
  bootapplication({
    rootpipelinefile: 'pipelines/hello.js',
    rootpipelineinitname: 'helloprogram',
    rootpipelineprobename: 'helloprobe',
    frontmodules: [{ src: 'pipelines/hellostyle.js', testname: 'hellostyle' }],
    label: 'example app'
  }, function (result) {
    if (result.ok !== true) {
      console.log('[example] boot failed at ' + result.phase + ': ' + result.error);
    }
  });
</script>
```

* `rootpipelinefile` and each `frontmodules[].src` resolve against `frontendbase`, which defaults to the page
  directory. `apiconfig`, `baseenv`, `mailboxconfig` are optional (`js/bootloader.js`, `normalizeconfig`).
* The framework base is the bootloader script's own directory (`selfbase`). Set `window.pipelinesbase` only to
  move it: `PIPELINESBASEBLOCK` seeds from it and falls back to `'js/'` (`js/bootloader.js:1276-1280`), and
  `normalizeconfig` prefers `selfbase` while the base is still `'js/'` (`:1385`).
* A descriptor may live in its own file (e.g. `appinit.js`) or inline. The framework requires only that it runs
  after `bootloader.js` has defined `bootapplication`; the example keeps it inline so one file cannot go stale
  against another.
* `#approot` is the conventional writer target: a `writer` with no target falls back to `env.approot`
  (`js/parser.js:6151`). `#bootloader` is the default `loaderid`, removed when boot completes.

## 3 BOOT CONTRACT

`bootapplication` **is** `boot`: `js/bootloader.js:1520` defines `function boot(config, ondone)` and `:1602`
aliases it (`var bootapplication = boot;`). One call per page: a second call returns the first promise (`:1555`).

Result object, and the phases that can fail:

```
{ ok, phase, failures, loaded, manifestdrift, appresult, error }
phases: framework | worldmap | frontmodules | rootprogram | invoke | complete
```

`manifestdrift` is produced as `[]` today (`aggregate()`, `js/bootloader.js:1241-1257`); failures are the
concatenation of load failures, existence failures, vocabulary/worldmap failures and requirement failures.

**Four** boot gates, in `js/bootloader.js`: `checkexistence` (`:1165`), `checkvocabulary` (`:1174`),
`checkworldmapstate` (`:1202`), `checkrequirements` (`:1216`). Earlier revisions of this guide listed five and
named three functions that do not exist — see `docs/FILEMAP.md` §3.

Mailbox defaults are applied on the first manifest row, then the legacy global, then `options.mailboxconfig`,
once each (`bootpipeline`, `js/bootloader.js:1495+`; fields resolved by `mailboxresolve`,
`js/parser.js:38`):

```
expectationtimeout 20000   pollinterval 100   mailboxwaittimeout 25000
scriptwitnesstimeout 5000  storewaittimeout 20000
```

Descriptor keys (all lowercase, validated in `normalizeconfig`):

| key | type | default / required |
|---|---|---|
| dependencies | array of rows `{src, provides, requires?, entry?}`; exactly one `entry` row; **never mixed** with the four legacy keys below | optional — replaces them when present |
| rootpipelinefile | string | required non-empty (legacy shape) |
| rootpipelineinitname | string | required, must be a global function |
| rootpipelineprobename | string | required, must be a global function |
| frontmodules | array `{src, testname}` | optional, default `[]` |
| frontendbase | string | optional, page directory, trailing slash |
| frameworkbase | string | optional, loader base / `pipelinesbase` |
| mailboxconfig | object of five positive finite numbers | optional, default null |
| baseenv | object | optional, default `{}`, shallow copy |
| apiconfig | `{authurl: string, routerurl: string}` | optional → `baseenv.apicfg` |
| autorun | boolean | optional, default true |
| strictrefonly | boolean | optional |
| roster | boolean | optional, default false |
| loaderid | string | optional, default `bootloader` |
| label | string | optional, default `application` |

Exact failure stems (verified in source): `[bootloader] boot application config must be an object`,
`[bootloader] boot config missing <key>`, `[bootloader] boot config frontmodules must be an array`,
`[bootloader] boot config frontmodule entry invalid: <index>`, `[bootloader] boot config apiconfig.authurl must
be a string`, `shared boot failed: <summary>`, `FRONT module did not define: <testname> (src: <src>)`,
`[loadfrontmodules] top-level exceptions in front modules: <json>`, `Root pipeline program did not define:
<name>`, `Root pipeline did not define: <name>`, `The <label> did not start: <message>`.

## 4 ROOT PROGRAM

From `docs/example/pipelines/hello.js`:

```js
function helloprobe() {
    var wanted = ['helloprogram', 'hellostyle'];
    var missing = wanted.filter(function (name) { return typeof window[name] !== 'function'; });
    return { ok: missing.length === 0, missing: missing, stages: 5 };
}

function helloprogram(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var baseenv = opts.baseenv && typeof opts.baseenv === 'object' ? opts.baseenv : {};
    var gate = helloprobe();
    if (gate.ok !== true) return Promise.reject('example thunks missing: ' + gate.missing.join(','));
    var p = pipeline('hello', 'hello', { baseenv: baseenv });
    /* appendstage(...) per stage */
    if (opts.autorun === false || opts.compileonly === true) return p;
    return run(p, opts);
}
```

The init function receives `{autorun, baseenv, frontendbase, strictrefonly, roster}` from the descriptor.
`baseenv` **is** the pipeline environment, so `apiconfig` arrives as the input `apicfg`. The probe returns
whatever the host wants to see; the bootloader only checks that both names are functions.

`compileonly: true` (or `autorun: false`) returns the pipeline without running it — useful for a Node harness
that inspects the composed structure instead of the DOM.

## 5 STAGES, ORDER, AND CUES

`makestage(id, control)`; `appendblock(stage, block)`; `appendstage(pipeline, options, stage)`
(`js/parser.js:3429`, `:3728`, `:3670`). Stage kinds the orchestrator dispatches on
(`orchestratestage`, `js/parser.js:5370`): plain, `BOOT`, `EVENT`, `LOOP`, `RECOVERY`, plus `async: true`.

An `EVENT` stage carries `trigger: makeblock(id, 'trigger<kind>', null, spec)`. **Declaring the trigger is what
registers it**: a `triggervalue` stage registers its variable as monitored at
`js/parser.js:5171`, so a responder must be appended before the stage that first emits its cue — that is
why the example declares `content`, `typed`, `clicked` before `boot` and `shell`. An element trigger for
`click`/`input`/`change` does **not** need its element to exist at registration: the framework falls back to a
delegated document observer (`js/actors/renderactors.js:510-515`), which is what lets a responder write into a
box that a later stage creates. `hover` and `mouseexit` do need the element, and refuse with
`[registereventstage] Registration failed for <stage>: element not found: <id>` (`js/parser.js:5189`,
`js/actors/renderactors.js:517`).

The cue contract is strict, and this is the single most common cause of "my stage never runs":

```js
if (MONSTACK[WNAME] === true && typeof exchange === 'function') {     // parser.js:3902
  var WXWANT = mapped[WNAME] === true;                                // parser.js:3903 — literal true only
  execenv[WNAME] = false;                                             // parser.js:3905 — the pipeline keeps false
```

A block output of `1` or `'true'` does not pulse a watch. The monitor does the same strict comparison, clears
both `WATCH.<pipeline>.<var>` and `PIPELINES.<pipeline>.<var>`, reads back, then fires
(`js/actors/renderactors.js:657-677`). Emit cues from a final `fn` block:

```js
makeblock('cuecard', 'fn', function () { return { lookboolean: true }; },
          { inputs: [], outputs: { lookboolean: 'boolean' } })
```

## 6 TRIGGER PAYLOADS

The payload is copied verbatim into the fired stage's env as `triggerevent`
(`HYPERVISORBEHAVIOREVENTTRIGGERED`, `js/actors/drawing.js:1488-1493`) and its keys are **uppercase**, built at
`js/actors/renderactors.js`:

| trigger | payload | line |
|---|---|---|
| `triggerelement` | `KIND 'element', TYPE, DOMEVENT, TARGETID, TIMESTAMP` | `:431-434`, `:418-421` |
| `triggerwindow` | `KIND 'window', TYPE, TIMESTAMP` | `:371` |
| `triggerviewport` | `KIND 'viewport', TYPE, + deltas, TIMESTAMP` | `:365-369` |
| `triggerlocation` | `KIND 'location', TYPE, LOCATION {HREF}, TIMESTAMP` | `:353` |
| `triggertime` | `KIND 'time', TYPE, DELAY, TIMESTAMP` | `:560-562` |
| `triggervalue` | `KIND 'variable', TYPE, VARIABLE, TIMESTAMP` | `:628` |

**No payload reliably carries the element's value.** There are two dispatch paths for element triggers, and only
one of them includes `VALUE`:

* the **delegated observer** (installed once, `js/actors/renderactors.js:412-425`) answers
  `{KIND, TYPE, DOMEVENT, TARGETID, TIMESTAMP}` — this is the path for `click`, `input` and `change` on any
  element reachable by id (`GLOBALHANDLED`, `:520-521`), and also the path used when the element does **not**
  exist yet at registration time (`:510-515`);
* a **direct listener** (`:528-542`) answers
  `{KIND, TYPE, DOMEVENT, TARGETID, KEY, VALUE, SHIFT, TIMESTAMP}` — reached only when the element exists at
  registration and is not handled by the observer.

So `triggerevent.value` is not a contract, and neither is `target.value`: reading the DOM is a block. The example
does exactly that:

```js
makeblock('typedget', 'domquery', null, {
    command: { COMMAND: 'getvalue', properties: { id: 'namefield' } },
    inputs: [], outputs: { typedname: 'string' }, allowundefinedinputs: true
})
```

(`RENDERHANDLER_GETVALUE` returns `EL.value`, or `EL.checked` for checkbox/radio,
`js/actors/renderactorhandlers.js:38-45`.)

Triggerable DOM events are `click, input, change, hover, mouseexit` (`hover`→`mouseenter`,
`mouseexit`→`mouseleave`, `js/parser.js:7077`). `focus`, `blur` and `keydown` are **not** triggerable; an
application that needs them polls or uses a `domquery` getter, and the gap is documented rather than hidden.

## 7 BLOCK ARMS

`makeblock(id, type, behaviour, attrs)` (`js/parser.js:3571`). `attrs` carries `inputs` (array of names),
`outputs` (object name → type spec), plus per-type keys below. Type specs are
`string | number | object | array` with a trailing `?` when the value may be null
(`MATCHESTYPES`, `js/parser.js:1862`) — `boolean` and `function` are not spec words in authored code.

| type | behaviour | must return | notes |
|---|---|---|---|
| `fn` | `(inputs, deps, properties)` | object carrier | one output may be the object itself; `analyzefnblock` (`:2045`) enforces purity |
| `io` | `(inputs, env)` | bare value or object | one impure host operation, not purity-scanned; a bare reply fills the single output |
| `writer` | `(inputs, deps, properties)` | `{id, html}` | writes in place by default: target = `result.id` or `targetlabel` or `env.approot`. With `detached: true` it publishes the same envelope an element block does — `<name>` = `{id, html, element, kind, shape}` plus `<name>id` and `<name>html` — and another object takes it by `insertelement`. The body never escapes: the render actor normalises the markup at its write seam (`docs/BLOCK-CONTRACTS.md` §WRITER MODES) |
| `domquery` | none (null) | command's reply | `command: {COMMAND: '<DOMQUERYCOMMANDS key>', properties: {...}}`, see docs/DOMQUERY-COMMANDS.md |
| `styler` | none | style report | `dom` (id or ids), `rules`, `axes` — names resolved from declared inputs (`bothblock('styler', …)`, `:8386`; sends `APPLYSTYLE` to `STYLERACTOR`) |
| `styleoptimize` / `layoutoptimize` | none | goal report | `goals` from `STYLEOPTIMIZEGOALS` / `LAYOUTOPTIMIZEGOALS` (`:8335-8336`, `:8388-8389`) |
| `maketext` `maketitle` `makebutton` `makelabel` `makeinput` `makeselect` `makecard` | none | built object | `id?` plus the element's own arguments; outputs `<name>`, `<name>id`, `<name>html` — all checks in the compiler, escaping included (`docs/COMPOSITION.md` §3) |
| `makeanimation` | none | built object + controls | `graphic` (exactly one element), `motion` in the framework grammar, `condition?`, `interval?` ≥16, `timeout?`, `dwell?`, `autostart`; outputs `<name>`, `<name>id`, `<name>html`, `<name>motionids`, `<name>start`, `<name>update` (§3, Animations) |
| `insertelement` | none | `{applied, targetid, inserted, replaced, refused, started}` | `target` names a container object, `elements` names an array of objects — objects travel as values, never as ids (§4) |
| `board` `modal` | none | container object | `modal` requires `open`; both answer the envelope `<name>`, `<name>id`, `<name>html`, and a modal also `<name>open`, `<name>close`, `<name>shown`, `<name>isshown` callables; both are insertable kinds (§2, `docs/COMPOSITION.md`) |
| `policy` | none | rule report `{target, kind, mode, applied, rejected[], declared, effective}` | `board` (id or chain board object — a missing board element is a run-time refusal naming it), `kind` (`layout` \| `style`), `rules` (array in the domain's closed language; literal rule faults are refused at compile), `mode` (`install` \| `drop` \| `query`, default `install`). The compiler validates the rules first, then runs the actor conversation (`LAYOUTSETRULES`… on LAYOUTACTOR, `STYLESETRULES`… on STYLERACTOR) and schedules a pass so the policy is live. Installed style policies re-apply on every relayout pass, before the optimization ladder (`docs/STYLE-WALKER.md`) |
| `api` / `fetch` | none | mapped response | `route method mapping payload timeout router`; wrap in `captureerror` |
| `captureerror` | wraps a block | `{ ok, value, error }` shape per policy | `makecaptureerror(wrapped, policy)` (`:5673`) |
| `wait`, `loader`, `crypto`, `executionquery`, `theory`, `assertion`, `fnencapsulation` | per compiler | see docs/BLOCK-CONTRACTS.md | registered in `createblockcompilerconstants` (`:6767`) |

Two behaviours worth knowing because they surprise people:

* **Every `writer` leaves a proof node.** The compiler injects
  `<span style="display:none" aria-hidden="true">writerproof:&lt;block id&gt;</span>` and then checks the target's
  `textContent` for it; a missing proof throws `[WRITER-WRITE-PROOF-FAILED]` (`js/parser.js:6154`, `:6200-6208`).
  So `element.textContent` in a written box contains that token — assert on the substring you wrote, not on the
  whole text.
* **`replace`** on a writer block replaces the target's children instead of appending.

## 8 WHAT THE COMPILER REFUSES

`analyzefnblock` (`js/parser.js:2031`) whitelists `console window document globalThis Math JSON Object Array
String Number Boolean Promise Date RegExp Error parseInt parseFloat isNaN isFinite encodeURIComponent
decodeURIComponent` (`:2112`) plus registered framework ids and declared inputs/deps; anything else in an `fn`
or `writer` body is `[FN_PURITY_VIOLATION] … undeclared free identifiers`. The DOM rule is in the analyzer
table (`createblockanalyzers`, `:2148`): a `fn`/`writer`/`fnencapsulation` behaviour whose source contains
`document.` or a style access throws `[KLEISLI VIOLATION] fn block accesses DOM directly` (`:2154-2155`,
shared at `:2161-2162`), and `validaterevivablefunctionblock` refuses `this` (`[REVIVABILITY] … uses "this"`,
`:1719-1720`). The scan is textual, so those substrings are refused **even inside a string or comment**.
`localStorage`, `sessionStorage`, `crypto`, `btoa`, `TextEncoder`, `navigator`, `Intl` are **not** whitelisted:
they belong in `io` blocks or `domquery` commands.

An `fn` that returns a non-object trips `[CCC:TYPEVIOLATION] return value failed type check`
(`applyccc`/`callwithstack`, `js/core.js:669`, `:666`), because the compiler arms a result rule on `fn:<id>`
requiring a non-null non-array object. A block whose carrier lacks a declared key reports
`missing required output "<key>" from block result` or `[RESPONSE-SHAPE-VIOLATION]` (`mapoutputs`,
`js/parser.js:1894`).

Refusing to define a global behaviour does not mean the framework needs one: `strictrefonly` only rejects a
block with **no** behaviour (`[compileblock] P5 violation`, `js/parser.js:4027-4030`), so inline behaviours are
first-class. The optional reuse path is the ref registry — `registerref` (`:3441`), `getref` (`:3455`),
`makeblockref` (`:3465`), `makestageref` (`:3471`) — merged into the referencing block by `resolveblockref`
(`:3999`), which falls back to `window[block.ref]` for an unregistered name (`:4036`). Both are sharing
devices: one definition steering many sites.

## 9 fnencapsulation

`fnencapsulation` is a base block type (`js/parser.js:6767`). It declares `name`, `inputs` (ordered array),
`returns` (key → spec), `outputs` (exactly one key) and optional `deps`; its single output holds a frozen
capsule `{contract, call}` where `call(...)` is positional and returns a promise of the validated return
contract. Refusals: `[fnencapsulation] block "<id>" must declare name as a non-empty string`, `must have a
behaviour function`, `must declare "inputs" as an array of non-empty strings`, `must declare "returns" as an
object`, `must declare "outputs" as an object`, `must declare exactly one output`, and the arity error
`[fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>`.

It is a sharing device: one definition, many call sites. `docs/PIPELINE-AUTHORING.md` asks for blocks written
at their sites instead, and `docs/example/` uses no capsule.

## 10 CONTAINERS, IN ONE PARAGRAPH

There are no surfaces any more. `board` and `modal` are **objects** like everything else: `make*` blocks and
writers produce envelopes `{id, html, element, kind, shape}`, `insertelement(target, elements)` puts insertable
objects into container objects, and `domquery boardof` converts a page element into a board so it can be a target.
The framework creates `<div id="shellroot">` after `#approot` at boot, and root boards and modals are inserted
there — siblings of the application root, never descendants, so styles written on `#approot` do not inherit into
them and the scaffold can be made `inert` around an open plate. There is no `parent` argument and no mount point:
objects do not place themselves, insertion does. `docs/COMPOSITION.md` is the contract; the retired
`board`/`card`/`modalpanel`/`modalform` story it replaces is recorded, marked deleted, in `docs/OBJECTS.md`.

## 11 API CONFIG CHANNEL

1. Descriptor `apiconfig` becomes `baseenv.apicfg`, i.e. the block input `apicfg` (`js/bootloader.js`).
2. `createapiconstants()` (`js/core.js:1860`) reads the legacy `window.__API_CONFIG__` with camelCase keys
   `authUrl`, `routerUrl`, `apiBase`; the bootloader also folds that global into `apicfg`
   (`js/bootloader.js:1528-1531`). It does not read `baseenv.apicfg`, so an `apiBase`-needing actor has no
   descriptor-only channel today.
3. On a host without the global, an `api` block throws `AUTH_URL_ABSENT` / `ROUTER_URL_ABSENT` and a `fetch`
   block throws `API_BASE_ABSENT` (`js/actors/runtimeactors.js:312`, `:316`, `:330`).
4. A block attr `router` overrides `ROUTERURL` for that `api` block.
5. `io` blocks have no such limit: they read whatever the environment gives them, which is why a descriptor's
   `apicfg` is the reachable HTTP path on a clean host.

## 12 PRE-BOOT CHECKLIST

* host has `#approot` and the configured `loaderid`;
* bootloader script precedes the descriptor; descriptor keys match §3;
* map shape: exactly one `entry` row, and every `requires` name provided by an earlier row's `provides` (a host
  global named as a requirement is a refusal); legacy shape: root file defines init **and** probe, and every
  `frontmodules[].testname` exists in that module at top level;
* responder stages are appended before the stages that emit their cues (§5);
* every cue is emitted as literal `true` from a declared output;
* no chain reads a trigger payload's value — it reads with `domquery` (§6);
* failures are handled from the result object (`result.ok`, `result.phase`, `result.error`), not only the console;
* citations in new docs are `file:symbol` plus a line checked in this checkout (docs/FILEMAP.md §5).
