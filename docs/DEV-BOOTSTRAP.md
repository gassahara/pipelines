# DEV-BOOTSTRAP — the boot layer and the trigger path

This document describes the boot contract as it stands in `js/bootloader.js` (`bootapplication`,
`bootpipeline`), the host descriptor, and the trigger block vocabulary in `js/parser.js`.

Authority: `js/bootloader.js` (`frameworkdependencies`, `runframeworkboot`, `dependencybatches`,
`runtableboot`, `loadwithwitness`, `bootpipeline`, gates `checkexistence` / `checkvocabulary` /
`checkworldmapstate` / `checkrequirements`, the wrappers `loadscripts` / `loadframeworklibs` /
`loadfrontendprograms`, `boot`/`bootapplication`) and `tools/dependencymap.js` (the map embedded as
`frameworkdependencies`) and `js/parser.js` (six trigger block types). Source symbols are authoritative.

## 1 THE DEPENDENCY MAP AND THE BOOT GATES

`js/bootloader.js` carries `frameworkdependencies` (thirteen files `{require, provide, after}`, generated
from `tools/dependencymap.js`) at the file's head. `bootpipeline(ondone, options)` calls
`runframeworkboot`: `dependencybatches` first — it consolidates provide→file and require→file (plus
`after` edges) into rows `{file, witness, concurrentWith}` and refuses a map with an unowned `require`
name, a duplicated provide outside `FRAMEWORKKNOWNEXCEPTIONS`, an unknown `after` edge, or a cycle. Then
the rows are walked IN ORDER, one awaited `loadwithwitness` call per row: the call appends the row's
script tags together (slot files download concurrently; no ordering attribute is set or trusted —
dynamically inserted scripts execute in completion order, which is exactly what the 2026-12-29 boot
broke) and resolves only when a `setInterval` poll finds every witness of every file in the slot on the
global object (`checkexistence`; a fetch error rejects at once). A file whose top-level execution threw
leaves its witness set incomplete, so the same poll — not a load event — certifies a finished slot.
`runtableboot` is the shared row walker (the frontend `dependencies` path uses it too). At the barrier
`aggregate()` runs the remaining gates: `checkvocabulary` (every `REGISTERACTORMESSAGE` binding strongly
typed with an `iface` and — except broadcast types — a handler), `checkworldmapstate` (`WORLDMAPACTOR`
state registered); `checkrequirements` validates frontend `dependencies`-map rows.
`runpipelineboot(loadprogram, report, manifest)` remains as the harness seam — it exists so a jsdom
harness can boot with an injected loader, and is not part of the browser attach path. `checkregistration`,
`checkmanifesttypes` and `checkstateregistration` are **not present in the source** and must not be cited
as gates. `bootpipeline` returns `{ok, failures, loaded, manifestdrift}`; **`manifestdrift` is currently
produced as an empty list.**

The map no longer declares actor ownership — the live vocabulary built by `REGISTERACTORMESSAGE` is
the source of truth — so `provide` exists to feed `checkexistence` and `checkrequirements` only.

Since the single-foundation-module consolidation, the first manifest row is `core.js` alone: it absorbs
what `support.js` used to carry (worldmap, dispatch, triggers, GC, batch, ccc, response types, verbosity
and logging, colours/stylizer, apiconfig, legibility tables, frameworkblock registry (empty since the canonical
removal),
writer-transformers, DOM references and the schema `validate` gate). `support.js` is **not** a manifest
row and is not loaded. The actor-consumer table lives in `ACTORREGISTRYBLOCK.CONSUMERS` and is read only
through `GETACTORCONSUMER`. Documentation tables must read the row count and each row's names from
`js/bootloader.js` rather than repeat a stale count.

## 2 BOOTAPPLICATION

The only new top-level pre-boot global is `var bootapplication = (function(){...})();` in
`js/bootloader.js`. All helpers are nested inside the IIFE/boot closure: config validation, base
resolution, script loading, front-module loading with testname probe check and top-level `onerror`
capture (failure `FRONT module did not define: <testname> (src: <src>)`), root program load/witness
checks, DOM/font/frame wait, `STARTWORLDMAPACTOR`, overlay progress/failure/cleanup and result
assembly.

Config keys (lowercase): `rootpipelinefile`, `rootpipelineinitname`, `rootpipelineprobename`,
`frontmodules` (array `{src,testname}`), `frontendbase`, `frameworkbase`, `mailboxconfig`, `baseenv`,
`apiconfig` (`{authurl, routerurl}` or null), `autorun`, `strictrefonly`, `roster`, `loaderid`, `label`.
Validation rejects wrong shapes with exact `[bootloader] boot config ...` messages; `apiconfig`
requires string `authurl` and `routerurl`. `baseenv` is shallow-copied; if `baseenv.apicfg` is absent,
`bootapplication` sets it from descriptor `apiconfig` (lowercase) or from legacy
`createapiconstants()`/`window.__API_CONFIG__`.

Sequence: validate config -> set `pipelinesbase = frameworkbase` -> `bootpipeline` -> if not ok fail
phase `framework` with `shared boot failed: <summary>` -> log success/show progress -> wait DOM/fonts/
frame -> await `STARTWORLDMAPACTOR()` -> load front modules -> load root file -> invoke root init with
`{autorun, baseenv, frontendbase, strictrefonly, roster}` -> cleanup loader -> resolve result.
Failure surface replaces/appends `The <label> did not start: <message>` and resolves
`{ok:false, phase, failures, loaded, manifestdrift, appresult:null, error}`. Success result:
`{ok:true, phase:'complete', failures:[], loaded, manifestdrift, appresult, error:null}`.

## 3 MAILBOX DEFAULTS AND LAYERING

`bootpipeline` declares local frozen defaults inside its own closure:

```text
expectationtimeout 20000
pollinterval       100
mailboxwaittimeout 25000
scriptwitnesstimeout 5000
storewaittimeout   20000
```

On the first manifest row onload, when `bootloadermailboxconfig` exists, it applies defaults, then
legacy `window.APPINITBOOTLOADERMAILBOXCONFIG` if it is an object, then explicit
`options.mailboxconfig` if it is an object; an `APPLIED` guard prevents a second application.
`BOOTLOADERMAILBOXCONFIG` is not declared as a global.

## 4 HOST DESCRIPTORS

A host page needs exactly two things: the bootloader script, then one `bootapplication(config, ondone)` call.
Everything else is the consumer's choice, and `docs/example/index.html` is the reference shape:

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
  }, function (result) { if (result.ok !== true) { console.log(result.phase, result.error); } });
</script>
```

What the framework requires of a descriptor (validated in `normalizeconfig`): `rootpipelinefile`,
`rootpipelineinitname`, `rootpipelineprobename`; optional `frontmodules[]` with `src` + `testname`,
`frontendbase`, `frameworkbase`, `baseenv`, `apiconfig` (`authurl`, `routerurl`), `mailboxconfig`,
`autorun`, `strictrefonly`, `roster`, `loaderid`, `label`. Keys are lowercase.

What it does **not** require, and where confusion came from:

* **`appinit.js` is not a framework concept.** The descriptor may live inline or in a separate script; the only
  rule is that it runs after `bootloader.js` has defined `bootapplication`. An earlier revision of this document
  asserted both shapes in two sections at once; the contract is the sentence before this one.
* **`window.pipelinesbase` is optional.** It seeds the framework base (`js/bootloader.js:1276-1280`), defaulting
  to `'js/'`; when it is unset the loader's own directory is used (`:1385`). Set it only when the framework is
  served from somewhere other than the bootloader's path.
* **`window.__API_CONFIG__` is a legacy channel.** `createapiconstants()` (`js/core.js:1860`) reads the
  camelCase keys `authUrl`, `routerUrl`, `apiBase` from it, and the bootloader folds the same global into
  `baseenv.apicfg` (`js/bootloader.js:1528-1531`). A host that omits it gets `apicfg` from the descriptor's
  `apiconfig` alone — and then `api`/`fetch` blocks cannot resolve a base URL
  (`AUTH_URL_ABSENT` / `ROUTER_URL_ABSENT` / `API_BASE_ABSENT`, `js/actors/runtimeactors.js:312-330`), because
  those actors read only the legacy global. This is a framework gap, documented rather than worked around.
* **Witnesses are per-name, not "four".** One init function, one probe function, and one `testname` per front
  module: `bootapplication` checks each is a function on `window` (`js/bootloader.js:1500`, `:1516-1517`). An
  application with three front modules needs five. No block, stage or behaviour needs a global name.

## 5 TRIGGER PATH AND BLOCK TYPES

The six sync trigger block types are registered in `js/parser.js` (`objectblock` calls with `.sync = true` set on
each) so `compileblock` returns the raw sync function:
`triggerelement` (`sourceid` or `source`, event in `click,input,change,hover,mouseexit`; aliases
hover→mouseenter, mouseexit→mouseleave), `triggerwindow` (event in
`resize,orientationchange,popstate,hashchange`), `triggerlocation`, `triggerviewport` (optional
finite non-negative minwidthdelta/minheightdelta; defaults 8/0), `triggertime` (delay finite >0,
repeat optional boolean), and `triggervalue` (`variable` non-empty string, `interval` finite >0, optional
`timeout`). Invalid config throws `[trigger:<kind>] <reason>` with diagnostic
`{KIND:'trigger-invalid', TRIGGERKIND:<kind>}`.

`focus`, `blur` and `keydown` are not in the trigger vocabulary, so an application that needs them either polls
with a `domquery` getter or adds a host-level listener outside the pipeline. The element trigger accepts `source` or `sourceid` (`TRIGGERELEMENTCOMPILER`, `js/parser.js:7090`) and never a
key called `element`; an unresolved value still compiles to a spec whose `SOURCEID` is the raw string
(`:7133-7136`), so a typo in an id fails at listen time, not at compile time. A fired stage receives the payload
as `triggerevent` with **uppercase keys and no value field** (`js/actors/renderactors.js:353-434`, `:560-562`,
`:628`; `js/actors/drawing.js:1494-1499`) — see `docs/USER-APP-GUIDE.md` §6.

The second `bootapplication` argument is an optional `ondone` callback receiving
`{ok, phase, failures, loaded, manifestdrift, appresult, error}`; a host should report `result.error` when
`result.ok !== true` rather than assume a console line is enough.
