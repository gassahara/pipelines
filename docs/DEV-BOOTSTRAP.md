# DEV-BOOTSTRAP — the boot layer and the trigger path

This document describes the boot contract as it stands in `js/bootloader.js` (`bootapplication`,
`bootpipeline`), the host descriptor, and the trigger block vocabulary in
`js/factory/blockcompilerstriggers.js`. Source symbols are authoritative; line numbers are not.

## 1 MANIFEST AND BOOT GATES

`js/bootloader.js` carries the manifest rows before the gates and boot block. `bootpipeline(ondone, options)`
loads every manifest row sequentially (`runpipelineboot` -> `loadnext`) and `aggregate()` then runs the
gates that exist in the file: `checkexistence` per loaded row (each advertised name must be a global once
that script has run), `checkvocabulary` (every `REGISTERACTORMESSAGE` binding must be strongly typed with
an `iface`, and — except for broadcast types — carry a handler), `checkworldmapstate`
(`WORLDMAPACTOR` state registered) and `checkrequirements` (each row's `requires` names must already be
`provides`-declared by an earlier row and must not be host globals). `checkregistration`,
`checkmanifesttypes` and `checkstateregistration` are **not present in the source** and must not be cited
as gates. `bootpipeline` returns `{ok, failures, loaded, manifestdrift}`; **`manifestdrift` is currently
produced as an empty list.**

The manifest no longer declares actor ownership — the live vocabulary built by `REGISTERACTORMESSAGE` is
the source of truth — so `provides` exists to feed `checkexistence` and `checkrequirements` only.

Since the single-foundation-module consolidation, the first manifest row is `core.js` alone: it absorbs
what `support.js` used to carry (worldmap, dispatch, triggers, GC, batch, ccc, response types, verbosity
and logging, colours/stylizer, apiconfig, legibility tables, frameworkblock, yjrule tables,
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

Astro host (`../../astro/frontend/index.html`): bootloader script then one inline
`bootapplication({...})` with root `pipelines/astro.js`, init `astroprogram`, probe `astroprobe`,
frontmodules `astroview`/`astroanim`, apiconfig lowercase authurl/routerurl, label `astro frontend`;
no `appinit.js`, no `window.pipelinesbase`, no `window.__API_CONFIG__`.

Kitchen host (`../../kitchen/frontend/index.html`): keeps the supabase CDN script and
`window.__API_CONFIG__` (authUrl, routerUrl, apiBase) as the legacy API config consumed by
`createapiconstants()`/`APIACTOR`/`KISSESSION`; bootloader script then one inline `bootapplication`
with root `pipelines/shell.js`, init `shellpipelineprogram`, probe `shellprobe`, exact 41-entry
frontmodules array (including `yj-triggerquery-helpers.js` testname `yjxsteprefusal` before
`yj-triggerquery.js` testname `yjbuildtriggerquerystage`), `strictrefonly:true`, `autorun:true`,
label `kitchen frontend`; no `appinit.js`, no `window.pipelinesbase`, no manual hide script.
Kitchen host leaves `apiconfig` omitted so `baseenv.apicfg` comes from the legacy createapiconstants
path.

## 5 TRIGGER PATH AND BLOCK TYPES

`js/factory/blockcompilerstriggers.js` registers five sync trigger block types and sets `.sync = true`
on each compiler so `compileblock` returns the raw sync function:
`triggerelement` (`sourceid` non-empty, event in `click,input,change,hover,mouseexit`; aliases
hover->mouseenter, mouseexit->mouseleave), `triggerwindow` (event in
`resize,orientationchange,popstate,hashchange`), `triggerlocation`, `triggerviewport` (optional
finite non-negative minwidthdelta/minheightdelta; defaults 8/0), `triggertime` (delay finite >0,
repeat optional boolean). Invalid config throws `[trigger:<kind>] <reason>` with diagnostic
`{KIND:'trigger-invalid', TRIGGERKIND:<kind>}`.

Kitchen legacy EVENT stages retained deliberately: focus/blur stages in `shell.js` and keydown stages
in `yj-sectionkey.js`/`yj-inputkey.js` are not expressible in the current trigger vocabulary and
remain unchanged until a framework extension is authorised. Astro element triggers use `sourceid`
(not `element`); astro `statusclock`/`animations` use `triggertime` with positive delay.

The frontmodules array is read from kitchen/frontend/index.html and currently has 41 entries; the testname witness order rule is unchanged. The second bootapplication argument ondone receives {ok, phase, failures, loaded, manifestdrift, appresult, error} and host pages log result.error when ok is not true.

## HOST DESCRIPTOR UPDATE — astro host now uses appinit.js

The astro host page loads `bootloader.js` then `appinit.js`; the descriptor lives in
`appinit.js` and is passed to `bootapplication` there. Earlier §4 host-table sentences saying
the astro host has "no appinit.js" and the inline descriptor description are superseded.
Boot gates are unchanged: descriptor keys are validated by normalizeconfig
(rootpipelinefile, rootpipelineinitname, rootpipelineprobename, frontmodules[].src/testname,
apiconfig.authurl, apiconfig.routerurl, label). The four global function witnesses are
`astroprogram`, `astroprobe`, `astroview`, `astroanim`; failure messages:
`FRONT module did not define: <testname> (src: <src>)`,
`Root pipeline program did not define: <name>`, `Root pipeline did not define: <name>`.
Embedded fn blocks create no globals; only the four witness names are required on window.
The astro host still sets no `window.pipelinesbase` and no `window.__API_CONFIG__`.
