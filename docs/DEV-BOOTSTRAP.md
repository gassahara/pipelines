# DEV-BOOTSTRAP — the boot layer and the trigger path

Audience: the developer who adds a manifest row, changes the boot, or traces a trigger from a DOM event
to a stage walk. This document sits beside the eight layer documents (`docs/README.md`) and covers the one
file the manifest does not list and the path that crosses the actor layer.

## One file the manifest does not list

`js/bootloader.js` defines the manifest and the boot functions; no row of `pipelinesmanifest`
(`js/bootloader.js:1-467`) has `src: 'bootloader.js'`. A row has `src`, `provides`, optional `requires`,
`owner`, `types`, `source` (`js/bootloader.js:2-4,115,126,283-289,444-466`).

## The five gates and one report

- `checkexistence` — every `provides` name is a defined global after that row loads
  (`js/bootloader.js:475-482`), run per row.
- `checkregistration` — for a row with `owner`, each `types` entry resolves through
  `MAILACTORRESOLVETYPE(owner, type)` to a type value whose `iface` is an object, and `RESOLVEHANDLER(owner, type)`
  is a function (`js/bootloader.js:484-494`); a failure is recorded as `{src, missingtypes}` and collected, not
  thrown.
- `checkmanifesttypes` — compares every registered `(owner, type)` pair in `MAILACTORVOCABULARY` with the
  manifest's `owner`/`types` entries and returns one drift row `{OWNER, TYPE, KIND}` per disagreement with `KIND`
  `manifest-only` (listed in the manifest, not registered) or `registry-only` (registered, not listed)
  (`js/bootloader.js:496-523`). The rows are published in the boot report field `manifestdrift`; report mode does
  not fail the boot.
- `checkstateregistration` — for `WORLDMAPACTOR`, `GETACTORSTATE('WORLDMAPACTOR')` is defined.
- `checkrequirements` — no `requires` name is a host global (`js/bootloader.js:501-508,515-518`), and each
  is provided by an earlier row (`:519-523`).
`runpipelineboot` aggregates load, existence, registration and requirement failures once; the result is
`{ok, failures, loaded, manifestdrift}`.

## The boot handshake

`pipelinesbase` is `"js/"` (`js/bootloader.js:571`). `bootpipeline(ondone, options)` appends a `<script>`
per row with `s.src = pipelinesbase + entry.src`, advances on `onload`, records `onerror`, and applies
`options.mailboxconfig` once via `bootloadermailboxconfig` (opts)
(`js/bootloader.js:572-595`; the mailbox config functions are `js/factory/mailboxconfig.js:60-80`).

The base is host-controlled: `pipelinesbase` is a mutable `var` initialised to `"js/"` (`js/bootloader.js:571`);
a host that serves the loader from another base assigns `window.pipelinesbase` after the loader script and before
the host bootstrap (`kitchen/frontend/index.html:31-33`). The reference bootstrap's comment records that the
assignment is not optional because both its preload and `bootpipeline` read the value at call time
(`kitchen/frontend/appinit.js:48-51`).

The host page loads `js/bootloader.js` itself (it is not a manifest row) and calls `bootpipeline`. The
framework exposes `STARTWORLDMAPACTOR(options)`, which restores the world-map actor's state
(`js/actors/worldmapactor.js:230-247`). A root program is invoked with `run(p, options)`:
`options.baseenv` is the env fallback when `p.env` is unset, `options.frontendbase` is the base for a
pipeline's `programs` entries, `options.roster === true` emits the initialization roster, and
`options.strictrefonly` is propagated to nested pipeline elements
(`js/factory/pipelineorchestration.js:131,174-178,544-545`).

## The host side — APP and APPINIT

APPINIT is host-side code, not a manifest row (`js/bootloader.js:1-467` has no row for `appinit.js`; the
reference lives at `kitchen/frontend/appinit.js:1-277`). The host page `kitchen/frontend/index.html` runs three
script steps in order — loader, `window.pipelinesbase` assignment, `appinit.js` (`:31-33`). The bootstrap preloads
`factory/mailboxconfig.js` and applies `appinitmailboxconfig` (`kitchen/frontend/appinit.js:242-247`), calls
`bootpipeline` with optional `window.APPINITBOOTLOADERMAILBOXCONFIG` (`:248-271`), waits for DOM readiness
(`:212-240`), calls `STARTWORLDMAPACTOR()` (`:186-187`), loads the `frontmodules` table with a per-entry `testname`
witness and a `window.onerror` capture (`:54-95,117-152`), loads the root program with `rootpipelineinitname` /
`rootpipelineprobename` witnesses (`:96-98,154-167`) and invokes it with
`{autorun: true, baseenv: {}, frontendbase: appinitbase, strictrefonly: true, roster: ...}` (`:169-184`). The full
contract is in `docs/USER-APP-GUIDE.md` §4.

## The trigger path

- **Stage dispatch.** `runstage` selects by `(stage.control && stage.control.command) || null`, then
  `stage.async === true`; EVENT, LOOP, RECOVERY, async and default branches
  (`js/factory/pipelineorchestration.js:360-395`).
- **EVENT registration.** `registereventstage` accepts `control.trigger` as a block value (compiled through
  `compileblock` to a frozen trigger value) or the legacy `sourceid`/`event` control, builds the payload with
  `TRIGGER`, `CONTROL`, `ELEMENTS`, `STAGE`, `ENV`, and `sendandawait`s `REGISTEREVENTLISTENER`
  (`js/factory/pipelineorchestration.js:193-247`).
- **Observer.** `ENSUREEVENTOBSERVER` binds `click`, `input` and `change` on `document` in capture phase
  (`js/actors/renderactorevents.js:93-95`); a target without an `id` is dropped (`:42-46`); a producer
  record matches `SOURCEID` and `EVENT` (`:8-21,50-55`); `EVENTTRIGGERED` goes to `HYPERVISORACTOR` with
  `EVENTPAYLOAD: {TYPE, TARGETID}` (`:76-87`).
- **Fired walk.** `HYPERVISORBEHAVIOREVENTTRIGGERED` shallow-copies the env into `ISOLATEDENV`, sets
  `ISOLATEDENV.triggerevent` to a shallow copy of `EVENTPAYLOAD`, and walks with `runblocks` true
  (`js/actors/hypervisoractor.js:280-303`); the returned copy becomes the actor's state
  (`js/actors/actorcore.js:129-148,180-184`), not a pipeline-env merge.
- **Loop and recovery.** `runloop` calls `stage.control.fn(stage.control, state)` with two arguments
  (`js/factory/pipelineorchestration.js:402`); `runrecovery` evaluates the predicate after a clean pass
  with `error: null` (`:348-349`) and increments `env[<failingid> + 'retrycount']` (`:351-352`).
- **Layout triggers.** `RELAYOUTTRIGGERTYPES` (`js/actors/renderactorrelayout.js:4-14`),
  `RENDERRELAYOUTAFTER` after-hook (`js/actors/renderactor.js:116-117`;
  `renderactorrelayout.js:560-577`), viewport watch (`renderactorrelayout.js:579-593`), single-flight
  scheduling (`:541-556`).
- **Actor registries.** `REGISTERACTORAFTERHOOK`/`GETACTORAFTERHOOKS`/`DISPATCHAFTERHOOKS`
  (`js/actors/actorcore.js:51-84`); `CREATETRIGGERREGISTRY`/`REGISTERTRIGGER`/`UNREGISTERTRIGGER`/
  `GETTRIGGERMAP`/`REVALIDATEALL` (`js/actors/actorcore.js:240-284`).

## Trigger block types (P1–P9 materialisation)

- **Compiler extension.** `js/factory/blockcompilerstriggers.js` (manifest row `js/bootloader.js:336-343`) registers five block types and compilers: `triggerelement`, `triggerwindow`, `triggerlocation`, `triggerviewport`, `triggertime` (ten `registerblockcompilerextension` calls).
- **Observers.** `ENSUREEVENTOBSERVER` (`js/actors/renderactorevents.js:134-186`) keeps the three document capture binds and the legacy GC `domevent` path; `ENSUREWINDOWKINDS` (`:123-132`) binds `popstate`, `hashchange`, `resize`, `orientationchange` on `window` per registered kind.
- **Handler and timers.** `RENDERHANDLER_REGISTEREVENTLISTENER` (`js/actors/renderactorhandlerio.js:231-306`) builds a per-kind trigger record keyed `PIPELINEID\0STAGEID\0BLOCKID`, owns `setTimeout` timers for `time` (one-shot or `repeat`), element-bound `mouseenter`/`mouseleave` listeners for `hover`/`mouseexit`, and the `UNREGISTERTRIGGER` command (`:331-358`) releases the record.
- **Env channel.** The fired walk writes `triggerevent` into its env copy (`js/actors/hypervisoractor.js:280-303`); `EVENTPAYLOAD` follows the per-kind field table of `ANALYSIS.md` §7 P7.

## BOOT SEQUENCE — bootapplication (C1/C2/C3/C4/C5 revision)

`bootapplication` is the single pre-boot global entry point owned by `js/bootloader.js`. All helpers are nested inside its closure; no global helper names and no global `BOOTLOADERMAILBOXCONFIG` exist. `bootpipeline(ondone, options)` is preserved and uses a local frozen mailbox default `{expectationtimeout:20000, pollinterval:100, mailboxwaittimeout:25000, scriptwitnesstimeout:5000, storewaittimeout:20000}` applied on the first manifest row's onload in order defaults -> legacy `window.APPINITBOOTLOADERMAILBOXCONFIG` -> explicit `options.mailboxconfig`, before `actors/mailactor.js` evaluates.

`bootapplication(config, ondone)` validates the descriptor (lowercase keys: rootpipelinefile, rootpipelineinitname, rootpipelineprobename, frontmodules, frontendbase, frameworkbase, mailboxconfig, baseenv, apiconfig, autorun, strictrefonly, roster, loaderid, label), runs bootpipeline, shows progress, waits for DOM/fonts/frame, awaits `STARTWORLDMAPACTOR()`, loads front modules with top-level error capture, loads the root program, and invokes the root init function with `{autorun, baseenv, frontendbase, strictrefonly, roster}`. `apiconfig: {authurl, routerurl}` becomes `baseenv.apicfg`; the framework legacy fallback `createapiconstants()`/`window.__API_CONFIG__` remains for other hosts. Failure renders `The <label> did not start: <message>`. The astro host calls `bootapplication` inline in `index.html`; `appinit.js` was removed.

Line-number citations in earlier sections predate the C1-C5 changes; symbol names are authoritative.
