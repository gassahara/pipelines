# USER-APP-GUIDE — build an application on FRAMEWORK

## 0 AUDIENCE AND SCOPE

This guide is for the application designer and implementer who builds a web application on FRAMEWORK. It covers
the host page, the host bootstrap (APPINIT), the application programs, and the validators the host runs. It does
not describe framework internals; those are in the DEV documents (`docs/README.md`).

## 1 WHAT AN APP IS

An application on FRAMEWORK has three parts:

- the host page (`kitchen/frontend/index.html:18-33`) — the markup and the script order;
- the host bootstrap, APPINIT (`kitchen/frontend/appinit.js:242-277` boots; `:186-210` starts the application);
- the application programs — pipeline scripts evaluated after the framework boot that build blocks, stages and
  pipelines and call `run` (`docs/AUTHORING-COOKBOOK.md:26-29`).

FRAMEWORK itself is loaded by its bootloader from the manifest (`js/bootloader.js:1-467`, `:571-595`). Loading
`js/bootloader.js` alone leaves a page with no application: the loader defines the framework globals and runs the
boot gates, but it loads no application module and invokes no program.

## 2 THE HOST PAGE

The host page carries a mount element and exactly three script steps in this order:

```html
<div id="approot"></div>
<script src="<framework-base>/js/bootloader.js"></script>
<script>window.pipelinesbase = '<framework-base>/js/';</script>
<script src="appinit.js"></script>
```

- `#approot` is the mount element the reference page uses (`kitchen/frontend/index.html:18`); its id is the
  default `approot` that writer blocks fall back to (`docs/AUTHORING-COOKBOOK.md:133`).
- The loader script (`kitchen/frontend/index.html:31`) evaluates `js/bootloader.js`; the loader declares
  `var pipelinesbase = "js/"` (`js/bootloader.js:571`).
- The assignment line (`kitchen/frontend/index.html:32`) re-points `window.pipelinesbase` at the framework `js/`
  base before the bootstrap runs. It is not optional when the loader is served from another base: the reference
  bootstrap's comment records that both its preload and `bootpipeline` read the value at call time
  (`kitchen/frontend/appinit.js:48-51`).
- The bootstrap script (`kitchen/frontend/index.html:33`) loads `appinit.js`; the reference page also shows an
  optional boot overlay (`kitchen/frontend/index.html:13-15,18,34`) and a host API-config script block
  (`kitchen/frontend/index.html:19-25`).

## 3 THE BOOTLOADER CONTRACT

`js/bootloader.js` holds `pipelinesmanifest` (`js/bootloader.js:1-467`), an ordered array of rows. A row carries
`src` and `provides`, and optionally `requires`, `owner`, `types` and `source`
(`js/bootloader.js:2-4,115,126,283-289,444-466`). Each row is loaded as `<script src="<pipelinesbase><src>">`
(`js/bootloader.js:574-585`).

`bootpipeline(ondone, options)` (`js/bootloader.js:572-595`) loads the rows one at a time in manifest order,
advances on `onload`, records `onerror`, and applies `options.mailboxconfig` once on the first script's `onload`
through `bootloadermailboxconfig` (`js/bootloader.js:573-581`). The callback receives `{ok, failures, loaded}`
(`js/bootloader.js:550-551`). `ok` is false when any of the four gates fails: `checkexistence` (`:473-480`),
`checkregistration` (`:482-492`), `checkstateregistration` (`:494-499`), `checkrequirements` (`:501-526`); the
failures are aggregated once (`:535-552`). On success the loader logs the loaded count; on failure it logs the
serialised failures (`:587-592`).

## 4 APPINIT — THE HOST BOOTSTRAP

`appinit.js` is host-side code and is not a manifest row (see `docs/DEV-BOOTSTRAP.md:7-11`). The reference
bootstrap contains the whole contract:

- Default mailbox values: `appinitmailboxdefaults` (`kitchen/frontend/appinit.js:1-7`): `expectationtimeout: 20000`,
  `pollinterval: 100`, `mailboxwaittimeout: 25000`, `scriptwitnesstimeout: 5000`, `storewaittimeout: 20000`.
- Base derivation: `appinitbase` is the directory of the current script (`kitchen/frontend/appinit.js:21-29`).
- Boot entry: on DOM readiness (`:275-277`, `:212-240`) the bootstrap loads `factory/mailboxconfig.js` from
  `pipelinesbase` and, when `appinitmailboxconfig` exists, applies `appinitmailboxdefaults` (`:242-247`). It passes
  `options.mailboxconfig` to `bootpipeline` only when `window.APPINITBOOTLOADERMAILBOXCONFIG` is set (`:248-253`).
- Boot result: when `result.ok` it logs success, shows the overlay, waits for DOM readiness, starts the
  application, and hides the overlay when it settles; otherwise it logs `[appinit] shared boot failed:` with the
  failures (`:255-271`).
- Start sequence: `startapp` calls `STARTWORLDMAPACTOR()` first (`:186-187`), then `loadfrontmodules` (`:117-152`),
  then `loadrootpipeline` (`:154-167`), then `runrootprogram` (`:176-184`).
- Front modules: `frontmodules` is an array of `{src, testname}` entries (`:54-95`). Each `src` is loaded after the
  base (`appinitbase`) and the load fails with `FRONT module did not define: <testname> (src: <src>)` when
  `window[testname]` is not a function (`:142-146`); a top-level exception in any module accumulates into
  `[loadfrontmodules] top-level exceptions in front modules: ...` (`:118-131`).
- Root program: `rootpipelinefile`, `rootpipelineinitname` and `rootpipelineprobename` name the root program
  script and the two functions it must define (`:96-98`); `loadrootpipeline` refuses with
  `Root pipeline program did not define: <name>` or `Root pipeline did not define: <name>` when either witness is
  missing (`:157-164`).
- Program invocation: `runrootprogram` calls the initialiser with
  `{autorun: true, baseenv: {}, frontendbase: appinitbase, strictrefonly: true, roster: readinitloaderconfig().debug !== false}`
  (`:176-184`); `APPINITINITLOADER.debug === true` is what turns the roster on (`:169-174`).

## 5 THE APPLICATION PROGRAM

An application program is a script evaluated after the boot. It builds a pipeline value with
`pipeline(type, name, {baseenv: …})`, stages with `makestage(id, control)`, blocks with
`makeblock(id, type, behaviour, attrs)`, attaches blocks with `appendblock(stage, block)` and stages at the root
with `appendstage(p, null, stage)`, then calls `run(p, options)`
(`js/factory/pipelinecompilers.js:65-82,9-11,14-24,190-201,116-135`;
`js/factory/pipelineorchestration.js:539-552`; see `docs/AUTHORING-COOKBOOK.md:26-29` for the worked chain).

The root program is the function named by `rootpipelineinitname`: it receives the options object from
`runrootprogram` and does the above. Its script must also define the witness function named by
`rootpipelineprobename`.

## 6 VALIDATORS AND FAILURE MESSAGES

The host path runs these checks and reports these exact messages:

- Front-module witness: `FRONT module did not define: <testname> (src: <src>)`
  (`kitchen/frontend/appinit.js:142-146`).
- Load-time exceptions: `[loadfrontmodules] top-level exceptions in front modules: <json>` (`:118-131`).
- Root-program witnesses: `Root pipeline program did not define: <name>` and
  `Root pipeline did not define: <name>` (`:157-164`).
- Boot failure log: `[bootloader] boot failed after <n> programs: <failures>` (`js/bootloader.js:587-592`).
- Application failure log: `[appinit] application initialization failed:` (`kitchen/frontend/appinit.js:207-209`).

The framework type-system validators are exported globals (`js/bootloader.js:88-94`) and are not called by APPINIT.

## 7 API CONFIGURATION

The framework reads host API endpoints through `createapiconstants()` (`js/utils.js:79-99`). It reads
`window.__API_CONFIG__` when it is an object (`:80-82`) and each of the camelCase keys `authUrl`, `routerUrl`,
`apiBase` when it is a non-empty string; an absent key yields `''` (`:83-90`). The one call site is
`js/actors/apiactor.js:98-99`. On an empty constant APIActor refuses with `AUTH_URL_ABSENT`, `ROUTER_URL_ABSENT`
or `API_BASE_ABSENT` (`js/actors/apiactor.js:116,120,124`); a network or HTTP failure is returned as
`{ERROR: message}` (`:141-145`).

## 8 PRE-BOOT CHECKLIST

1. `#approot` exists.
2. The bootloader script is followed by the `window.pipelinesbase` assignment and then `appinit.js`.
3. Every `frontmodules` entry has a `src` that loads and a `testname` function defined.
4. The root program script defines both `rootpipelineinitname` and `rootpipelineprobename`.
5. `bootpipeline` reports `ok: true` before the root program runs.
