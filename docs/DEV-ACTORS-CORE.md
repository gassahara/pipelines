# DEV-ACTORS-CORE — the actor substrate and core actors

Everything in this tree that *runs* runs through an actor: a compiler does not call a function, it sends a message; a block's execution is a task in an env slice; a log line is an envelope a poller picks out of a store.

This document covers the actor substrate and the core system actors across four consolidated source files (`docs/FILEMAP.md`):

| Area | Source file | Role |
|---|---|---|
| Actor substrate & dispatch | `js/core.js` | `ACTORREGISTRYBLOCK`, `DISPATCHBLOCK`, `WORLDMAPBLOCK`, `DISPATCHTOACTOR`, `INFERDISPATCHSTRATEGY`, batching, GC, triggers, CCC |
| Mail & DB persistence | `js/actors/mailactor.js` | `DBACTOR` (`CONSOLIDATEGRAPH`, `RESTOREGRAPH`, `PAIRSTORE`) + `MAILACTOR` (`SENDINSTRUCTION`, `SENDRESPONSE`, `INVOKEHANDLER`, `REGISTERACTORMESSAGE`, `ACTORTYPEBOUND`) |
| Worldmap, API, Debug, Execution | `js/actors/runtimeactors.js` | `WORLDMAPACTOR`, `APIACTOR`, `DEBUGACTOR`, `EXECUTIONACTOR` |
| Hypervisor & Card tracking | `js/actors/drawing.js` | `HYPERVISORACTOR` (21 types) and `CARDACTOR` (5 types; see also `docs/CARDACTOR-HANDOFF.md` and `docs/DEV-ACTORS-RENDER.md`) |

The render, styler, layout, and event actors (`RENDERACTOR`, `STYLERACTOR`, `LAYOUTACTOR`, `EVENTACTOR`) are documented in `docs/DEV-ACTORS-RENDER.md`.

---

## 0.1 Core concepts and boot gates

```
actor        a name in ACTORREGISTRYBLOCK.CONSUMERS (read via GETACTORCONSUMER) whose behaviour is (ENV, MESSAGE) — js/core.js
handler      the per-type function REGISTERACTORMESSAGE records — js/actors/mailactor.js
(owner,type) the pair RESOLVEHANDLER looks up — js/actors/mailactor.js; checked by checkvocabulary in js/bootloader.js
envelope     TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT + payload — MESSAGEENVELOPEKEYS in js/core.js
tag          the reply address, GENERATETAG — js/actors/mailactor.js
mailbox      the store-backed queue mail:unopened:<TAG> drained by a poller — js/actors/mailactor.js
batch window the milliseconds a type waits before its envelopes are flattened — js/core.js
suppression  a strategy outcome that returns the TAG without delivering — INFERDISPATCHSTRATEGY in js/core.js
poller       a recipient in GETPOLLERRECIPIENTS(): always the mailbox route — js/core.js
broadcast    a recipient in GETBROADCASTRECIPIENTS(): fanned out to subscribers — js/core.js
trigger      a (KEY, VALUE) pair in a trigger registry — CREATETRIGGERREGISTRY in js/core.js
```

Boot gates in `js/bootloader.js` (`aggregate()`):
- `checkexistence` — every `provides` name of a loaded row is a global.
- `checkvocabulary` — every `REGISTERACTORMESSAGE` binding is strongly typed with an `iface`, and (except broadcast types) has a handler.
- `checkworldmapstate` — `WORLDMAPACTOR` state is registered.
- `checkrequirements` — every `requires` name was `provides`-declared by an earlier row and is not a host global.

---

## 1. Actor substrate (`js/core.js`)

**Surface**
- **Registries & dispatch (`ACTORREGISTRYBLOCK`, `DISPATCHBLOCK`, `WORLDMAPBLOCK`)**:
  - `REGISTERDISPATCH(ACTORNAME, BEHAVIOR)` / `GETACTORCONSUMER(ACTORNAME)`
  - `REGISTERACTORAFTERHOOK(ACTORNAME, FN)` / `GETACTORAFTERHOOKS(ACTORNAME)` / `DISPATCHAFTERHOOKS(ACTORNAME, ENV, MESSAGE)`
  - `REGISTERACTORSTATE(ACTORNAME, INITIAL)` / `GETACTORSTATE(ACTORNAME)` / `SETACTORSTATE(ACTORNAME, NEXT)` (backed by `WORLDMAPBLOCK.current.ACTOR`)
  - `ENSUREENVSLICE(ENV, SLICEKEY, DEFAULTS)`
  - `DISPATCHTOACTOR(RECIPIENT, MESSAGE, INSTALLER)` / `DISPATCHIMMUTABLE` / `DISPATCHPROJECT` / `DISPATCHPUBLISH` / `DISPATCHINSTALL` / `DISPATCHRESPOND`
  - `INFERDISPATCHSTRATEGY(RECIPIENT, TYPE, VERBOSITY)`
- **Triggers & GC**: `CREATETRIGGERREGISTRY`, `REGISTERTRIGGER`, `UNREGISTERTRIGGER`, `GETTRIGGERMAP`; `CREATEGARBAGECOLLECTOR`, `REGISTEROBJECT`, `LISTOBJECTS`, `GCFINDOBJECT`, `INCREMENTSENT`, `COLLECTENDED`.
- **Batching, suppression, timeouts & CCC**:
  - `GETPOLLERRECIPIENTS` / `REGISTERPOLLERRECIPIENT`, `GETBROADCASTRECIPIENTS` / `REGISTERBROADCASTRECIPIENT`, `GETSUPPRESSIBLETYPES` / `REGISTERSUPPRESSIBLETYPE`, `GETBATCHABLETYPES` / `REGISTERBATCHABLETYPE`, `GETRESPONSETYPES` / `REGISTERRESPONSETYPE`
  - `GETBATCHWINDOWS` / `SETBATCHWINDOW`, `GETVERBOSITYTHRESHOLD` / `SETVERBOSITYTHRESHOLD`, `SETDISPATCHVERBOSITY`, `SETWORLDMAPVERBOSITY`
  - `BATCHKEY`, `ENQUEUEBATCH`, `FLUSHBATCH`
  - `GETSCRIPTLOADTIMEOUT` / `SETSCRIPTLOADTIMEOUT`, `REGISTERINSET`
  - `REGISTERCCCHANDLER`, `UNREGISTERCCCHANDLER`, `CCCNOTIFY`
  - `makebehaviour(ACTORNAME)` — returns an `(ENV, MESSAGE)` behaviour wrapping `INVOKEHANDLER`, returning `ENV` unchanged when unmatched.

**Workings**
`ENV` is plain data in `WORLDMAPBLOCK.current.ACTOR` under the actor's name. Every write copies-on-write and freezes:
1. `DISPATCHTOACTOR` reads `GETACTORSTATE(RECIPIENT)` (default `{}`), calls `BEHAVIOR(ENV, MESSAGE)`.
2. `DISPATCHPROJECT(RESOLVED)` splits `{ENV, RESPONSE}` (bare non-object/booleans yield `{ENV: undefined, RESPONSE: undefined}`; objects without `ENV`/`RESPONSE` keys yield `{ENV: VALUE}`).
3. `DISPATCHPUBLISH` calls `SETACTORSTATE` when `ENV !== undefined`.
4. `DISPATCHINSTALL` runs `INSTALLER` (skipped in promise mode).
5. `DISPATCHRESPOND` calls `SENDRESPONSE(SENDER, TAG, ...)` (skipped when `WAITMODE === 'promise'`); if `RESPONSE.ERROR` is present, `CCCNOTIFY` receives `CAUSE: ERRORCAUSECHAIN(RESPONSE.ERROR)`.

`INFERDISPATCHSTRATEGY` evaluates a seven-rung ladder:
1. response type → mailbox, unbatched
2. poller recipient (`BLOCKCOMPILER`) → mailbox, unbatched
3. broadcast recipient (`BROADCAST`) → broadcast
4. batchable to a known actor → direct, batched
5. known actor → direct, unbatched
6. suppressible type below verbosity threshold (`getverbosity(DISPATCHBLOCK.VERBOSITY)` vs `resolvelevel`) → mailbox, suppressed
7. batchable to a non-actor → mailbox, batched; fallback → mailbox, unbatched.

---

## 2. Mail & DB (`js/actors/mailactor.js`)

### DB (`DBACTOR`)
**Surface**: `DBSTORE`, `DBRESTORE`, `DBLIST`, `DBLISTPREFIX`, `DBDELETE` (built via `makedbverb`), `DBBEHAVIOR`, `SENDDBINSTRUCTION`, `STARTDBACTOR`, `GENERATEDBTAG`. Persistence/graph helpers: `SERIALIZEFORPERSISTENCE`, `PERSIST`, `STOREPAIR`, `PAIRSTORE`, `PAIRIDENTITY`, `CONSOLIDATEGRAPH`, `RESTOREGRAPH`. Inbound types: `STORE`, `RESTORE`, `LIST`, `DELETE`, plus response type `DBRESULT`.

**Workings**: Store lives in `ENV.db.STORE`. `DBBEHAVIORSTORE` enforces `MAXENTRYBYTES` (6 MiB) and `MAXKEYS` (200, evicting oldest on overflow), then persists to `localStorage` under `ROOTKEY = 'FRAMEWORKDBACTORMAP'`. `SENDDBINSTRUCTION` runs in-process against `WORLDMAPACTOR` state (`WAITMODE: 'promise'`) so the mail poller can persist without re-entering its own loop. `CONSOLIDATEGRAPH` / `RESTOREGRAPH` deduplicate DNA graphs using `PAIRSTORE`.

### Mail (`MAILACTOR`)
**Surface**: `SENDINSTRUCTION`, `SENDRESPONSE`, `WAITFORMAILBOX`, `GENERATETAG`, `REGISTERACTORMESSAGE`, `RESOLVEHANDLER`, `ACTORTYPEBOUND`, `EXTRACTPAYLOAD`, `INVOKEHANDLER`, `MAILACTORVALIDATE`, `MAILACTORINTERFACES`, `MAILACTORRESOLVETYPE`, `MAILACTORBUILD`, `BLOCKEXECUTEDTYPE`, `BLOCKFAILEDTYPE`. Base types registered at load: `PING`, `RESPONSE` (response type), `SEND`, `ACK`.

**Workings & Contract**:
- `SENDINSTRUCTION(RECIPIENT, TYPEARG, PAYLOAD, RESPONSESPEC, SENDER, CONTEXT)` assigns defaults (`TAG`, `SENDER = 'system'`, `WAITMODE`), resolves `TYPEARG` via `MAILACTORRESOLVETYPE` / `MAILACTORBUILD`, flattens the envelope, validates via `MAILPARSE(TYPEVALUE, FLATMESSAGE)` (refusing recipients that have a dispatch behaviour but no registered interfaces with `[MAILACTOR] no-interface-for-recipient`), and routes via `INFERDISPATCHSTRATEGY`.
- Unroutable envelopes are stored at `mail:unopened:<TAG>` and drained serially by the self-rescheduling poller (`MAILCONSUMERSCHEDULE` / `MAILCONSUMERSTEP` / `MAILCONSUMEONE` / `MAILDELIVER`).
- `INVOKEHANDLER(ACTORNAME, ENV, MESSAGE)` resolves the handler, extracts payload via `EXTRACTPAYLOAD`, validates via `MAILPARSE(TYPEVALUE, ARGS)` (returning `{ matched: true, result: { RESPONSE: { ERROR: 'message parse failed', DIAGNOSTIC: PARSED.error } }, parsefailed: true }` on failure), invokes `HANDLER(ENV, ARGS)`, and runs `DISPATCHAFTERHOOKS`.
- `SENDRESPONSE` checks `RESPONSETYPE` (`[SENDRESPONSE] responseType is required`, `[SENDRESPONSE] unknown response type: ...`) and sends with `WAITMODE: 'mailbox'`.

---

## 3. Runtime actors (`js/actors/runtimeactors.js`)

### `WORLDMAPACTOR`
Owns the global env (`REGISTERACTORSTATE('WORLDMAPACTOR', {})`). Registered types: `UPDATE`, `UPDATEFN`, `OBSERVE`, `UNOBSERVE`, `GETWORLDMAP` (plus `GETENV` registered alongside).
- `UPDATE` folds `[{PATH, VALUE}]` via `SETINPATH` / `APPLYVALUESET`, notifies `ENV.OBSERVERS` (swallowing observer throws), and schedules `PERSISTENV` (500 ms idle / 2000 ms hard debounce, persisting `{HYPERVISOR, db}` under `'actor:state:env'`).
- `STARTWORLDMAPACTOR` restores persisted slices via `MERGEWORLDMAP`.

### `APIACTOR`
Registered types: `API`, `FETCH` (both include `BLOCKID: optionaltype(stringtype())`), plus response types `APIRESULT`, `FETCHRESULT`. Enqueue helpers: `ENQUEUEAPI`, `ENQUEUEFETCH`, `REGISTERAPIDEBUGSITE`, `APIDEBUGSITEREF`.
- `APIREQUESTCORE` checks `apidebugenabled`, emits `LOGLINE` to `DEBUGACTOR` (guarded by `ACTORTYPEBOUND('DEBUGACTOR', 'LOGLINE')`), updates `ENV.API` (`LASTREQUEST`, `REQUESTCOUNT`), and calls `fetch`.
- Reads base URLs from `createapiconstants()` (`js/core.js`); missing config throws `API_BASE_ABSENT`, `AUTH_URL_ABSENT`, `ROUTER_URL_ABSENT`, or `ROUTE_ABSENT`. HTTP/network errors return `{ENV, RESPONSE: {ERROR}}`.

### `DEBUGACTOR`
Registered types: `INITOVERLAY`, `SHOW`, `HIDE`, `RECOVER`, `PING`, `LOGLINE`, plus `GETLOGS` (`DEBUGBEHAVIORGETLOGS`).
- Maintains `ENV.debug` slice and a private 200-entry ring `DEBUGLOGSMIRROR`.
- `LOGLINE` batches (`SETBATCHWINDOW('LOGLINE', 250)`), truncates oversized `DATA` (`DEBUGLOGDATAMAX = 2048`), appends to both stores, repaints `#debugoverlay` if visible, and schedules `PUBLISHDEBUGSLICE`.
- `SHOW` renders `formatdebugtrace` + optional assertion table + `RETRY STAGE` / `CONTINUE` / `ABORT` buttons dispatching `CCCRETRY` / `CCCCONTINUE` / `CCCABORT` to `EXECUTIONACTOR`.

### `EXECUTIONACTOR`
Registered types (16): `PIPELINELOADED`, `ENVUPDATED`, `GETSTATUS`, `EXECUTEELEMENT`, `AWAITTASK`, `GETTASKS`, `GETTASKSTATUS`, `CANCELTASK`, `STOPTASK`, `CCCABORT`, `CCCCONTINUE`, `CCCRETRY`, `TASKSETTLED`, `RECOVER`, `REGISTERPIPELINE`, `PING`; plus response type `TASKRESULT`.
- `EXECUTEELEMENT` creates a task (`MAKETASK`, `TASKHISTORYMAX = 200` trimmed via `trampoline`) with `SETTLE_SIGNAL` promise, runs `DESCRIPTOR.EXECUTOR` once in `RUNELEMENTTASK`, and settles via `SETTLETASK` (broadcasting `BLOCKEXECUTED` / `BLOCKFAILED`).
- `SWEEPSETTLEDTASKS` moves finished tasks into `TASKINDEX` and is called by `SENDEXECUTIONUPDATE` before updating `WORLDMAPACTOR`.
- `AWAITTASK` awaits `TASK.SETTLE_SIGNAL.PROMISE`; `CANCELTASK` / `STOPTASK` force terminal status and resolve consumers.

---

## 4. Hypervisor (`js/actors/drawing.js`)

`HYPERVISORACTOR` lives in `js/actors/drawing.js` alongside `CARDACTOR` and `DRAWOBJECTS`. Registered types (21): `LOAD`, `SAVE`, `GETENV`, `SETENV`, `GETLATESTENV`, `GETRENDERHTML`, `SETRENDERHTML`, `GETEXECUTIONSTACK`, `SETEXECUTIONSTACK`, `GETROUTE`, `SETROUTE`, `GETACTIVEPIPELINES`, `REGISTERPIPELINE`, `UNREGISTERPIPELINE`, `SETPROGRAM`, `GETPROGRAM`, `MARKBOOT`, `EVENTTRIGGERED`, `PING`, `RECOVER`, `ACTIVATEACTORS`.

- Owns the `hypervisor` slice (`BOOT`, `ENVBYPIPELINE`, `RENDERHTML`, `EXECUTIONSTACK`, `ROUTES`, `ACTIVEPIPELINES`, `PROGRAMS`) and publishes changes to `WORLDMAPACTOR` via `PUBLISHHYPERSLICE`.
- `EVENTTRIGGERED` (`HYPERVISORBEHAVIOREVENTTRIGGERED`) shallow-copies `ARGS.ENV` into an isolated env, attaches `triggerevent` from `ARGS.EVENTPAYLOAD`, runs `orchestratestage(ARGS.STAGE, ARGS.PIPELINEID || 'event', ISOLATEDENV, ARGS.STAGEPATH || [], ARGS.OPTIONS || {}, true)`, and returns the updated env.
