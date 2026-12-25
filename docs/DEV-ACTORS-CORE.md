# DEV-ACTORS-CORE — the actor substrate and the seven system actors
Everything in this tree that *runs* runs through an actor: a compiler does not call a function, it sends a message; a block's execution is a task in an env slice; a log line is an envelope a poller picks out of a store. This document covers the eight manifest rows that make that machinery — one substrate and seven actor hosts. The eighth actor, `actors/renderactor.js`, owns sixteen rows and is documented in `docs/DEV-ACTORS-RENDER.md`.

**Coverage.** Eight rows: `js/bootloader.js:50-82`, `:111-115`, `:116-121`, `:122-126`, `:127-131`, `:132-136`, `:137-149`, `:444-466`, of the manifest's 74 (`ANALYSIS.md` §3 I-2).

**0.1 The eight elements** (all row numbers are `js/bootloader.js`)

| # | `src` | Row | Role | `provides` | `owner` / `types` |
|---|---|---|---|---|---|
| 1 | `actors/actorcore.js` | `:50-82` | substrate: registries, state, dispatch, batching, handles | 78 | — |
| 2 | `actors/mailactor.js` | `:116-121` | envelope: validation, routing, mailbox, expectations | 10 | — |
| 3 | `actors/executionactor.js` | `:137-149` | tasks: create, run, settle, cancel, stop, query | 24 | `EXECUTIONACTOR` / 16 |
| 4 | `actors/dbactor.js` | `:111-115` | key/value store and its `localStorage` persistence | 13 | — (`exemptFromL1L2`) |
| 5 | `actors/apiactor.js` | `:127-131` | outbound HTTP: `API` (router), `FETCH` (textual) | 8 | `APIACTOR` / 2 |
| 6 | `actors/debugactor.js` | `:132-136` | overlay, log ring, continuation buttons | 9 | `DEBUGACTOR` / 6 |
| 7 | `actors/worldmapactor.js` | `:122-126` | the env itself: update, observe, persist, recover | 11 | `WORLDMAPACTOR` / 5 |
| 8 | `actors/hypervisoractor.js` | `:444-466` | framework slice: per-pipeline env, routes, programs, boot | 25 | `HYPERVISORACTOR` / 21 |

**0.2 The layer arithmetic**

```
substrate rows      1   actors/actorcore.js — no owner, no types: it is what the actors are made of.
actor host rows     7   mail, execution, db, api, debug, worldmap, hypervisor.
                    8   this document's eight headings.
render actor rows  16   actors/renderactor.js (host) + 15 `source:` members — docs/DEV-ACTORS-RENDER.md.
actor-layer total  24   of the manifest's 74 rows.
```

Three rows carry no `owner`: actorcore (`:50-82`), mailactor (`:116-121`), dbactor (`:111-115`) — and dbactor is the only row here marked `exemptFromL1L2: true` (`:115`). The five owner rows and their arrays:
```
WORLDMAPACTOR     5   UPDATE UPDATEFN OBSERVE UNOBSERVE GETWORLDMAP   js/bootloader.js:126
APIACTOR          2   API FETCH                                       :131
DEBUGACTOR        6   INITOVERLAY SHOW HIDE RECOVER PING LOGLINE      :136
EXECUTIONACTOR   16   PIPELINELOADED … PING                           :147-149
HYPERVISORACTOR  21   LOAD … ACTIVATEACTORS                           :458-466
                 --
                 50   entries, 50 distinct — no duplicate in any of the five arrays.
```

The hypervisor row enumerates 5+2+2+3+2+3+4 = 21 and `actors/hypervisoractor.js` registers exactly 21 (`:331-392`), so its section accounts for 21; the 22 an earlier specification quoted is wrong. Two entries are registered but sit *outside* their owner's array, where `checkregistration` cannot see them: `GETLOGS` on `DEBUGACTOR`, `GETENV` on `WORLDMAPACTOR`.

**0.3 The words**

```
actor        a name in ACTORCONSUMERS whose behaviour is a function of (ENV, MESSAGE) — actorcore.js:17-24.
handler      the per-type function REGISTERACTORMESSAGE records — mailactor.js:97.
(owner,type) the pair RESOLVEHANDLER looks up — mailactor.js:114-120; checked at bootloader.js:482-492.
envelope     TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT + payload — mailactor.js:26-34.
tag          the reply address, GENERATETAG — mailactor.js:493-495.
mailbox      the store-backed queue mail:unopened:<TAG> drained by a poller — mailactor.js:601, :686-713.
batch window the milliseconds a type waits before its envelopes are flattened — actorcore.js:555-571.
suppression  a strategy outcome that returns the TAG without delivering — actorcore.js:615-621.
poller       a recipient in POLLERRECIPIENTS: always the mailbox route — actorcore.js:603-605.
broadcast    a recipient in BROADCASTRECIPIENTS: fanned out to subscribers — actorcore.js:606-608.
trigger      a (KEY, VALUE) pair in a trigger registry — actorcore.js:240-284.
```

**0.4 The façade trio — stated once**

`SUBMIT`, `EXPECT` and `GETACTIONRESULT` are not three APIs but three views of one closure, `CREATEACTORHANDLE(ACTORNAME)` (`js/actors/actorcore.js:410-475`), which keeps a private `ACTIONS` map and counter and returns a frozen object of exactly three functions (`:469-474`):

- `SUBMIT(ACTION)` (`:418-442`) mints `NAME + '-ACTION-' + COUNTER + '-' + Date.now()` (`:420`), finds the behaviour in `ACTORCONSUMERS[NAME]` (`:421`), dispatches through `DISPATCHTOACTOR` (`:424`), and records `PENDING` then `EXECUTED`/`FAILED` (`:425-431`); a non-promise result is `EXECUTED` at once (`:433`), a throw is `FAILED` (`:435-437`), a name with no behaviour stays `PENDING` forever (`:438-440`).
- `EXPECT(ID, INTERVAL, TIMEOUT)` (`:444-459`) polls that map — defaults 50 ms and 30000 ms (`:445-446`), resolving on `EXECUTED`, rejecting on `FAILED`, an unknown id and timeout (`:451-454`).
- `GETACTIONRESULT(ID)` (`:461-467`) reads it once and never throws: `null` for an unknown id (`:463`), else `{STATUS, RESULT, ERROR}`.

`makeactorfacade` (`:783-789`) wraps a lazily created handle in those names; `makebehaviour` (`:790-796`) is the matching behaviour factory, returning `ENV` unchanged when nothing matched (`:793`). Seven rows republish the trio:
```
js/bootloader.js:113  js/actors/dbactor.js:425-427         DBFACADE         dbactor.js:423
js/bootloader.js:125  js/actors/worldmapactor.js:262-264   WORLDMAPFACADE   worldmapactor.js:260
js/bootloader.js:129  js/actors/apiactor.js:197-199        APIFACADE        apiactor.js:195
js/bootloader.js:135  js/actors/debugactor.js:504-506      DEBUGFACADE      debugactor.js:502
js/bootloader.js:146  js/actors/executionactor.js:673-675  EXECUTIONFACADE  executionactor.js:671
js/bootloader.js:249  actors/renderactor.js                — docs/DEV-ACTORS-RENDER.md
js/bootloader.js:457  js/actors/hypervisoractor.js:448-450 HYPERVISORFACADE hypervisoractor.js:446
```

Consequence, stated once and not repeated below: a `SUBMIT` reaches the handle's private action map and the behaviour, so it bypasses the mailbox — no tag, no expectation, no batching, no suppression, and `INFERDISPATCHSTRATEGY` never runs (`mailactor.js:569` is the only send path that calls it). The seven republications also account for the manifest's name arithmetic: 7 × 3 = 21 publications of 3 distinct names, i.e. 18 duplicates — the whole of the 872-published / 854-distinct gap (`ANALYSIS.md` §3 I-4).

**0.5 The four boot checks that police this layer**

`runpipelineboot` (`js/bootloader.js:528-569`) runs four checks before any actor is trusted: `checkexistence` (`:473-480`), every published name is a global; `checkregistration` (`:482-492`), every entry of a row's `types` must satisfy `typeof RESOLVEHANDLER(owner, type) === 'function'` (`:489`); `checkstateregistration` (`:494-499`), owner `WORLDMAPACTOR` must have state (`:496-497`, satisfied by `worldmapactor.js:228`); `checkrequirements` (`:510-526`), a `requires` name must be published by an earlier row and not be a host global (`:515-522`). A `types` entry with no `REGISTERACTORMESSAGE` fails the boot — which is why the two stray entries of 0.2 pass.


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
### actors/actorcore.js
**Surface**

78 names (`js/bootloader.js:50-82`), grouped by function; lines below are `actorcore.js`. Unpublished and load-bearing: the after-hook list — `REGISTERACTORAFTERHOOK` `:53-67`, `GETACTORAFTERHOOKS` `:69-72`, `DISPATCHAFTERHOOKS` `:74-84`, which every handler's invoker runs (`mailactor.js:154-156`) — plus `gcfindobject` `:345-353`, `makesetregistry` `:758-781`, `copykeys` `:798-800`.

- Registries (21): `ACTORSURFACEREGISTRY` `:2` · `REGISTERACTORSURFACE` `:5-8` · `GETACTORSURFACE` `:27-29`, null when absent · `AGGREGATEBEHAVIOR` `:3` · `GETAGGREGATEBEHAVIOR` `:31-33` · `ACTORCONSUMERS` `:1`, the table `SENDINSTRUCTION` and `FLUSHBATCH` consult (`mailactor.js:564`, `:582`, `:734`) · `REGISTERACTORHANDLER` `:35-47`, registering a type on a surface then writing the result back as `WORLDMAPACTOR` state (`:44-45`) · `CREATEACTORREGISTRY` `:204-206` / `GETACTORREGISTRY` `:208-210` over the box `ACTORREGISTRYREF` `:202` · `SETRENDERACTOR` `:212-222` / `GETRENDERACTOR` `:224-227`, null on a malformed box · `CREATETRIGGERREGISTRY` `:240-242` · `REGISTERTRIGGER` `:244-257` · `UNREGISTERTRIGGER` `:259-270`, false when absent · `REVALIDATEALL` `:277-284` · `GETTRIGGERMAP` `:272-275`, `{}` on a bad box · `CCCREGISTRYREF` `:658` · `GETCCCREGISTRY` `:660` · `REGISTERCCCHANDLER` `:662-675` · `UNREGISTERCCCHANDLER` `:677-685` · `CCCNOTIFY` `:687-693`, swallowing a handler throw (`:692`).
- Actor state (7): `REGISTERACTORSTATE` `:86-99`, first registration wins, a second call returning the current value (`:91-93`) · `GETACTORSTATE` `:101-106`, `undefined` when unregistered — what makes `DISPATCHTOACTOR` default to `{}` · `SETACTORSTATE` `:108-115`, copy-on-write into the frozen box `ACTORSTATESREF` `:49` · `ENSUREENVSLICE` `:119-127`, adding a slice only when absent or null · `SCRIPTLOADTIMEOUTREF` `:498` (5000) · `GETSCRIPTLOADTIMEOUT` `:500` · `SETSCRIPTLOADTIMEOUT` `:502-512`.
- Dispatch (8), the path a message takes once it reaches a behaviour: `DISPATCHTOACTOR` `:174-187` read env → behaviour → project → publish → install → respond · `DISPATCHIMMUTABLE` `:189-198`, the same minus the three write-backs · `DISPATCHPROJECT` `:129-142` decides what a return value means · `DISPATCHPUBLISH` `:144-148` · `DISPATCHINSTALL` `:167-172`, run before the reply, skipped for promise mode (`:168`) · `DISPATCHRESPOND` `:150-165`, replying only with `SENDER` and `TAG`, skipped for `WAITMODE === 'promise'` (`:151`) · `PINGACTOR` `:229-236`, returning the tag, `null` without a mail layer (`:230-232`) · `INFERDISPATCHSTRATEGY` `:592-627`, the seven-rung ladder.
- Garbage collection (7) — an object table with sent/received counters, not the mailbox and not the task table: `CREATEGARBAGECOLLECTOR` `:318-320` · `REGISTEROBJECT` `:322-338`, minting `GCO<n>` when the object has no `ID` (`:329`) · `UPDATESTATUS` `:355-365` · `INCREMENTSENT` `:367-378` · `INCREMENTRECEIVED` `:380-391`, copy-on-write, default delta 1 · `COLLECTENDED` `:393-406`, dropping terminal entries whose received count reached their sent count (`:398-402`) · `LISTOBJECTS` `:340-343`, a shallow copy.
- Validator (1): `CREATEMESSAGEVALIDATOR` `:288-314` compiles `{FIELD: 'type'}` into a checker; `'?'` means optional (`:299-300`), `'any'` skips the type test (`:306`).
- Batching, windows and verbosity (15) — nothing is sent until a timer fires: `BATCHABLETYPESREF` `:543` · `GETBATCHABLETYPES` `:545` · `REGISTERBATCHABLETYPE` `:547` · `UNREGISTERBATCHABLETYPE` `:548` · `BATCHWINDOWSREF` `:555` · `GETBATCHWINDOWS` `:557` · `SETBATCHWINDOW` `:558-571` · `VERBOSITYTHRESHOLDREF` `:575` (ships `{LOGLINE: 'DEBUG'}`) · `GETVERBOSITYTHRESHOLD` `:577` · `SETVERBOSITYTHRESHOLD` `:578-588` · `BATCHBUFFERS` `:699`, key → `{RECIPIENT, TYPE, ITEMS, TIMER}` · `BATCHKEY` `:701-703`, `RECIPIENT + '\u0000' + TYPE` · `ENQUEUEBATCH` `:705-718`, appending and arming one timer per key, window `0` when unset (`:714`) · `FLUSHBATCH` `:720-740`, flattening to `{TYPE, SENDER, TAG, ITEMS}` where `ITEMS` is the payload list (`:731`) · `FLUSHALLBATCHES` `:742-751`.
- Recipient lists and response types (16): `POLLERRECIPIENTSREF` `:516` (ships `{BLOCKCOMPILER: true}`) · `GETPOLLERRECIPIENTS` `:518` · `REGISTERPOLLERRECIPIENT` `:520` · `UNREGISTERPOLLERRECIPIENT` `:521` · `BROADCASTRECIPIENTSREF` `:525` (ships `{BROADCAST: true}`) · `GETBROADCASTRECIPIENTS` `:527` · `REGISTERBROADCASTRECIPIENT` `:529` · `UNREGISTERBROADCASTRECIPIENT` `:530` · `SUPPRESSIBLETYPESREF` `:534` · `GETSUPPRESSIBLETYPES` `:536` · `REGISTERSUPPRESSIBLETYPE` `:538` · `UNREGISTERSUPPRESSIBLETYPE` `:539` · `RESPONSETYPESREF` `:636` · `GETRESPONSETYPES` `:638` (absent means `{}`, `:598`) · `REGISTERRESPONSETYPE` `:641` · `UNREGISTERRESPONSETYPE` `:642`; four files register at load — `mailactor.js:23`, `apiactor.js:24-25`, `dbactor.js:20`, `executionactor.js:124`.
- Façade helpers (3): `CREATEACTORHANDLE` `:410-475`, the private action map behind every `SUBMIT`/`EXPECT`/`GETACTIONRESULT` (0.4) · `makeactorfacade` `:783-789` · `makebehaviour` `:790-796`, `INVOKEHANDLER` as a behaviour, `ENV` when unmatched (`:793`).

**Workings**

`ENV` is the only state: no class, no `this`, no per-actor object. It is a plain object in `ACTORSTATESREF.current` under the actor's name (`:49`, `:108-115`), and every write replaces the whole frozen map (`:110-113`), so a behaviour holding an old env never sees a later one. A behaviour returns *some value*, and the value is interpreted rather than trusted:
```
BEHAVIOR(ENV, MESSAGE)                       :180
  └─ DISPATCHPROJECT(RESOLVED)               :129-142  → {ENV, RESPONSE}
       true/false/undefined/null/non-object  :131-133  → {ENV: undefined, RESPONSE: undefined}
       carries its own ENV or RESPONSE key   :134-139  → those keys only
       anything else                         :140-141  → {ENV: VALUE}
  ├─ DISPATCHPUBLISH(ENV)                    :144-148  SETACTORSTATE; no-op when undefined
  ├─ DISPATCHINSTALL(INSTALLER, MESSAGE)     :167-172  the expectation is armed before the reply
  └─ DISPATCHRESPOND(RESPONSE)               :150-165  SENDRESPONSE(SENDER, TAG, …)
```

`DISPATCHTOACTOR` defaults a missing state to `{}` (`:178-179`) and returns the *unprojected* `RESOLVED` value (`:185`) while publishing the projection, so a caller can await a full result while the env receives only the `ENV` half. The ladder (`:592-627`) is the routing brain; `SENDINSTRUCTION` carries no policy of its own:
```
response-type         :600-602  mailbox, unbatched — a reply must not be delayed
poller-recipient      :603-605  mailbox, unbatched — BLOCKCOMPILER by default
broadcast-recipient   :606-608  broadcast — BROADCAST by default
batchable-to-actor    :609-612  direct, batched    known-actor :613  direct, unbatched
suppressed-below-…    :615-621  mailbox, suppressed — a suppressible type below the threshold
batchable-to-mailbox  :623-625  mailbox, batched   fallback    :626  mailbox, unbatched
```

The threshold rung reads two globals it does not own, `getverbosity` and `resolvelevel` (`:617-618`), and degrades to *not suppressed* when either is missing (`:619`), so a missing verbosity stack cannot silence a message. The handle closure is the second state mechanism: `ACTIONS` and `COUNTER` (`:415-416`) are per-handle and unreachable from outside, one per actor (`dbactor.js:416-421` and its peers).

**Contract**

Preconditions are enforced by throw, and the messages are the specification:
```
:12  '[REGISTERDISPATCH] ACTORNAME must be a non-empty string'      :15  '… BEHAVIOR must be a function'
:38  '[REGISTERACTORHANDLER] unknown actor: ' + ACTORNAME           :412 '[CREATEACTORHANDLE] ACTORNAME must be a non-empty string'
:55  '[REGISTERACTORAFTERHOOK] ACTORNAME must be a non-empty string'  :58  '… FN must be a function'
:88  '[REGISTERACTORSTATE] ACTORNAME must be a non-empty string'    :214 '[SETRENDERACTOR] REGISTRY must be an object'
:246 '[REGISTERTRIGGER] REGISTRY must be a trigger-registry value'  :249 '… KEY must be a non-empty string'
:324 '[REGISTEROBJECT] GC must be a garbage-collector value'        :327 '… OBJ must be an object'
:504 '[SETSCRIPTLOADTIMEOUT] MS must be a positive integer'         :508 '… MS must be strictly smaller than expectationtimeout'
:560 '[SETBATCHWINDOW] TYPE must be a non-empty string'             :563 '… MS must be a non-negative integer'
:580 '[SETVERBOSITYTHRESHOLD] TYPE must be a non-empty string'
:664 '[REGISTERCCCHANDLER] TOKEN must be a non-empty string'        :667 '… HANDLER must be a function'
:761 '[' + tag + '] NAME must be a non-empty string'                every makesetregistry REGISTER
```

Two rejections rather than throws on the promise path: `DISPATCHTOACTOR` `:176` and `DISPATCHIMMUTABLE` `:191`. Three from `EXPECT`: `'[EXPECT] unknown action: '` `:451`, the recorded error or `'[EXPECT] action failed'` `:453`, `'[EXPECT] timeout: '` `:454`. `SETSCRIPTLOADTIMEOUT`'s ceiling (`:507-508`) is the file's only cross-module invariant: a script load must finish strictly before an expectation may time out, read from `mailboxresolve('expectationtimeout')` (`:506`).
Postconditions: `REGISTERACTORSTATE` is idempotent-first (`:91-93`); `SETACTORSTATE` returns its argument and leaves a frozen map (`:113-114`); `FLUSHBATCH` deletes the buffer *before* dispatching (`:723`), so a throw in the consumer cannot leave a half-flushed buffer; `DISPATCHAFTERHOOKS` swallows hook throws and keeps the last non-undefined env (`:76-83`); `COLLECTENDED` never collects a terminal entry sent more often than received (`:402`).

**Arguments**

Three choices appear as refusals. *Immutable state, refused mutation*: `SETACTORSTATE` and every registry writer (`:108-115`, `:212-222`, `:244-257`, `:558-571`, `:578-588`) build, freeze and swap rather than mutate a live env; the cost is a full copy per write, the gain is that `executionactor.js:357-361` can capture an env across an await and still answer coherently. *Return values are interpreted, not obeyed*: `DISPATCHPROJECT` refuses `true`, `false`, `undefined`, `null` and every non-object as a state patch (`:131-133`); "whatever a behaviour returns becomes the env" would let a handler returning a boolean erase the state. *A suppressed message resolves, it does not fail* (`:620`, `mailactor.js:570`): rejecting below the threshold would make every caller treat deliberate silence as a fault; the cost is that the caller cannot tell suppression from delivery.

### actors/mailactor.js
**Surface**

Ten names (`js/bootloader.js:117-120`); no `owner` and no `types`, so there is no array to account for. `SENDINSTRUCTION` `:529-607` is the single send path — tag, defaults, flatten, validate, strategy, route; `GENERATETAG` `:493-495` mints `'TAG' + Date.now() + <8 base36 chars>`; `SENDRESPONSE` `:609-619` is the reply path, requiring a response type and pinning `'mailbox'`; `WAITFORMAILBOX` `:400-427` creates an expectation for a tag and awaits it with its own timeout; `MAILGETACTIONSTATUS` `:621-629` reports `PENDING` / `EXPIRED` / `null` for a tag; `REGISTERACTORMESSAGE` `:97-111` turns `(ACTORNAME, TYPEVALUE, HANDLER)` into a vocabulary entry; `RESOLVEHANDLER` `:114-120` is the `(owner, type)` lookup the boot check calls; `EXTRACTPAYLOAD` `:124-135` projects onto the type's interface and strips the seven envelope keys; `INVOKEHANDLER` `:140-158` resolves, extracts, calls `HANDLER(ENV, ARGS)` and runs after-hooks; `BROADCASTNAMES` `:383-388` is `{BLOCKEXECUTED, BLOCKFAILED}`. Four message types are registered at load — `PING` `:4-7`, `RESPONSE` `:8`, `SEND` `:9-12`, `ACK` `:13-16`, all at `:18-21` — with `RESPONSE` declared a response type (`:23`). Lines below are `js/actors/mailactor.js`. Unpublished and load-bearing: `MAILACTORVALIDATE` `:50-92`, `MAILACTORINTERFACES` `:38-45`, `CREATEEXPECTATION` `:261-288`, `ARMEXPECTATIONRESOLVER` `:290-298`, `RESOLVEEXPECTATION` `:300-316`, `REJECTEXPECTATION` `:318-341`, `DISPATCHBROADCAST` `:475-487`, `MAILCONSUMERSTEP` `:666-675`, `MAILDELIVER` `:715-734`.

**Workings**

`SENDINSTRUCTION` is the funnel every other actor's enqueue helper ends in:
```
1 defaults   TAG = GENERATETAG(), SENDER = 'system', WAITMODE = RESPONSESPEC ? 'mailbox' : 'promise'  :530-532
2 type       a type value → its typename; a string → must exist in the registry                     :534-544
3 flatten    {TYPE, SENDER, TAG, RECIPIENT, WAITMODE} + payload minus the seven reserved keys,
             then RESPONSESPEC and CONTEXT when given                                              :546-556
4 validate   only when the recipient has registered ifaces                                          :558-563
5 strategy   INFERDISPATCHSTRATEGY(RECIPIENT, TYPE, …)                                              :569
6 route      suppress → resolve(tag)   :570        batch → ENQUEUEBATCH, resolve(tag)   :571-574
             broadcast → DISPATCHBROADCAST when the type is registered                  :575-580
             direct    → DISPATCHTOACTOR with an installer that arms the expectation    :581-598
             nothing   → store as mail:unopened:<TAG>, return the store promise          :600-606
```

Step 6's last branch is the mailbox proper: an unclaimed envelope is written to the store (`:601`), counted (`:600`), and the caller gets a promise for the tag, not for an answer. Delivery is the poller's job: `MAILCONSUMERSCHEDULE` (`:742-747`) re-arms itself against `mailboxresolve('pollinterval')` and is committed at load by the bare call at `:749`; `MAILCONSUMERSTEP` (`:666-675`) runs `MAILGCSTEP` then `MAILREADSTEP`, returning at once when idle and already booted (`:667-669`); `MAILGCSTEP` (`:677-684`) lists `mail:opened:` and deletes each; `MAILREADSTEP` (`:686-692`) lists `mail:unopened:` and runs `MAILCONSUMEONE` serially; `MAILCONSUMEONE` (`:694-713`) restores, validates, deletes, re-stores as `mail:opened:`, then `MAILDELIVER`s (`:715-734`), which resolves a pending expectation or re-runs the strategy on the envelope.
The re-run at `:726` is the design's point: an envelope that spent time in the store is re-evaluated on delivery, so a recipient that registered while the message sat in the queue is reached normally, and one that never did is logged as `'DISCARDED UNROUTABLE ENVELOPE'` (`:733`). Validation is two-stage and both stages can refuse (`:50-92`): the type's own `validate` (`:67-70`), then a key walk separating undeclared from reply-only fields (`:72-89`), reply-only winning when both are present (`:84-86`). Expectations (`:261-341`) are one record per tag, `PENDING` with a timer against `expectationtimeout` (`:282-287`), resolver and rejecter arrays armed later (`:290-298`), rejection carrying `diagnostic.KIND = 'mailbox-wait-timeout'` (`:330-334`).

**Contract**

```
:99   '[REGISTERACTORMESSAGE] ACTORNAME must be a non-empty string'
:102  '[REGISTERACTORMESSAGE] TYPEVALUE must be a type value produced by messagetype'
:183  '[REGISTERBROADCASTTYPE] TYPE must be a non-empty string'      :223  '[REGISTERMAILBOXEXEMPT] RECIPIENT must be a non-empty string'
:444  '[SUBSCRIBEBROADCAST] PATTERN must be a non-null object'       :447  '… HANDLER must be a function'
:539  '[SENDINSTRUCTION] unknown message type: ' + TYPEARG           :543  '… TYPE must be a type value or a non-empty string'
:562  '[MAILACTOR] Message validation failed for ' + RECIPIENT + ': ' + VALIDATION.error
:565  '[MAILACTOR] no-interface-for-recipient: ' + RECIPIENT + ' has a registered dispatch behaviour but no registered message-type ifaces
:611  '[SENDRESPONSE] responseType is required'                      :615  '[SENDRESPONSE] unknown response type: ' + RESPONSESPEC
```

`:564-567` is the strongest invariant in the layer: a recipient with a behaviour but no registered ifaces is *refused*, so a `REGISTERDISPATCH` without a matching `REGISTERACTORMESSAGE` fails at the first send instead of delivering an unvalidated payload. The `:615` message reads `RESPONSESPEC`, not a parameter of `SENDRESPONSE` (`:609` takes `RESPONSETYPE`), so that branch raises a `ReferenceError` rather than the intended message.
Rejections that are not throws: `WAITFORMAILBOX` without a tag (`:403-405`), the expectation timeout (`:284`), the wait timeout whose error carries `diagnostic.KIND = 'mailbox-wait-timeout'` (`:421-424`). Postconditions: `SENDINSTRUCTION` always returns a promise for the tag (`:570`, `:573`, `:579`, `:597`, `:601`), never the response; `SENDRESPONSE` can never be issued in promise mode (`:618`); `INVOKEHANDLER` returns `{matched:false, result:undefined}` for a non-object message, a missing `TYPE` or an unhandled type (`:141-151`) and never throws for a message it does not know; `EXTRACTPAYLOAD` deletes the seven envelope keys (`:129-133`) and returns `{}` for an unknown type (`:127`); `RESOLVEEXPECTATION` deletes the record before firing resolvers (`:310`) and each resolver throw is swallowed (`:314`).

**Arguments**

*An unroutable envelope is stored, not dropped* (`:600-606`): the refused alternative — log and return — would lose mail exactly when the recipient is late, the case the poller exists for; the cost is that a typo'd recipient accumulates `mail:unopened:*` keys, which is why `MAILUNOPENEDCOUNT` is decremented on every discard (`:697`, `:704`, `:708`). *A behaviour without a vocabulary is refused before delivery* (`:564-567`) rather than failing inside the handler; the cost is that an actor must register its types at load. *The poller is a self-rescheduling timeout* (`:742-747`, `:749`), not `setInterval`, which would overlap steps when the store is slow; the cost is cadence drift.

### actors/executionactor.js
**Surface**

Twenty-four names (`js/bootloader.js:138-146`): `EXECUTIONBEHAVIOR` `:549-553` (`INVOKEHANDLER` then `ENV` when nothing matched), `EXECUTIONACTORNAMES` `:88-106` (the fifteen type names, frozen), `EXECUTIONACTORSUBMISSIONTYPES` `:78-80` (`{ELEMENT: 'EXECUTEELEMENT', RESPONSE: 'TASKRESULT'}`), `STARTEXECUTIONACTOR` `:677-687`, `ENSUREEXECUTIONACTORREADY` `:689` (the same, `Promise.resolve`d), `EXECUTIONFACADE` `:671` and the trio at `:673-675` (0.4), plus fifteen enqueue helpers — one-liners over `makeenqueue` (`apiactor.js:162-165`) all sending with sender `'BLOCKCOMPILER'`: `ENQUEUEEXECUTIONPIPELINELOADED` `:644` (`PIPELINELOADED`), `…SUBMIT` `:645` (`EXECUTEELEMENT`), `…AWAITTASK` `:646`, `…GETTASKS` `:647`, `…GETTASKSTATUS` `:648`, `…CANCELTASK` `:649`, `…STOPTASK` `:650`, `…GETSTATUS` `:651`, `…ENVUPDATED` `:652`, `…CCCABORT` `:653`, `…CCCCONTINUE` `:654`, `…CCCRETRY` `:655`, `…REGISTERPIPELINE` `:656`, `…RECOVER` `:657`, `…PING` `:658`. Lines below are `js/actors/executionactor.js`.
The sixteen `types` entries (`js/bootloader.js:147-149`) — sixteen distinct, sixteen `REGISTERACTORMESSAGE` calls; two are not defined here, `RECOVER` (`debugactor.js:15`) and `PING` (`mailactor.js:4`), and resolve only because those rows load earlier:

| Type | Type value | Handler | Registered |
|---|---|---|---|
| `PIPELINELOADED` | `:1-4` | `EXECUTIONBEHAVIORPIPELINELOADED` `:284-293` | `:497-498` |
| `ENVUPDATED` | `:5-8` | `EXECUTIONBEHAVIORENVUPDATED` `:295-302` | `:500-501` |
| `GETSTATUS` | `:9-11` | `EXECUTIONBEHAVIORGETSTATUS` `:304-309` | `:503-504` |
| `EXECUTEELEMENT` | `:12-25` | `EXECUTIONBEHAVIOREXECUTEELEMENT` `:311-327` | `:506-507` |
| `AWAITTASK` | `:26-28` | `EXECUTIONBEHAVIORAWAITTASK` `:329-362` | `:509-510` |
| `GETTASKS` | `:29-34` | `EXECUTIONBEHAVIORGETTASKS` `:364-385` | `:512-513` |
| `GETTASKSTATUS` | `:35-37` | `EXECUTIONBEHAVIORGETTASKSTATUS` `:387-394` | `:515-516` |
| `CANCELTASK` | `:38-40` | `EXECUTIONBEHAVIORCANCELTASK` `:396-402` | `:518-519` |
| `STOPTASK` | `:41-43` | `EXECUTIONBEHAVIORSTOPTASK` `:404-410` | `:521-522` |
| `CCCABORT` | `:44-49` | `EXECUTIONBEHAVIORCCCABORT` `:436-445` | `:530-531` |
| `CCCCONTINUE` | `:50-55` | `EXECUTIONBEHAVIORCCCCONTINUE` `:412-415` | `:524-525` |
| `CCCRETRY` | `:56-61` | `EXECUTIONBEHAVIORCCCRETRY` `:417-434` | `:527-528` |
| `TASKSETTLED` | `:62-67` | `EXECUTIONBEHAVIORTASKSETTLED` `:447-464` | `:533-534` |
| `RECOVER` | `debugactor.js:15` (borrowed) | `EXECUTIONBEHAVIORRECOVER` `:466-476` | `:536-537` |
| `REGISTERPIPELINE` | `:68-72` | `EXECUTIONBEHAVIORREGISTERPIPELINE` `:478-487` | `:539-540` |
| `PING` | `mailactor.js:4` (borrowed) | `EXECUTIONBEHAVIORPING` `:489-491` | `:542-543` |

`TASKRESULT` (`:73`) is registered as a message type (`:122`) and a response type (`:124`) but is not in `types` and has no handler: it is what comes back, never what is sent. `TASKSETTLED` has no enqueue helper either — settled tasks are announced by the actor itself (`SETTLETASK` `:566`).

**Workings**

The actor owns one env slice, `execution` (`:146-150`): `PIPELINES`, `TASKS`, `TASKORDER`, `TASKINDEX`, `TASKCOUNTER`, `HTMLSNAPSHOT`. `MAKETASK` (`:202-231`) mints a task from `NEXTTASKID` (`:152-155`: monotone counter + time + 6 random base36 chars), status `WAITING`, empty `CONSUMERS`, and a `SETTLE_SIGNAL` holding a promise plus its stored resolver (`:220-224`). Creation pushes onto `TASKORDER` and trims at once (`:227-228`): `TRIMTASKORDER` caps at `TASKHISTORYMAX = 200` (`:127`, `:192-200`) through `trampoline`, not a loop (`:199`).
`EXECUTEELEMENT` (`:311-327`) mints the task, publishes the slice, and hands the descriptor to `RUNELEMENTTASK` (`:612-638`), which builds `{ENV, INPUTS, OUTPUTS, PROPERTIES}` (`:613-618`), calls `DESCRIPTOR.EXECUTOR` once (`:627`) inside a sync catch (`:628-630`), and settles either way (`:631-637`). There is no mailbox, no retry and no timeout: a task is a promise with a status. `SETTLETASK` (`:566-610`) is the single settlement point — write status/result/error (`:578-580`), emit exactly one broadcast (`BLOCKEXECUTED` `:585-588`, `BLOCKFAILED` `:594-598`, both carrying `PIPELINEID`, `STAGEPATH`, `ELEMENTID`, `TOKEN`), empty `CONSUMERS` (`:601`), resolve the signal (`:602-605`), publish the slice (`:606`).
Three queries read that table with different lifetimes: `GETTASKS` (`:364-385`) walks live tasks then `TASKINDEX`, tagging indexed rows `SERIALIZED: null, CONSUMERCOUNT: 0` (`:381`) so the two are distinguishable; `GETTASKSTATUS` (`:387-394`) falls back to the index (`:391`); `AWAITTASK` (`:329-362`) answers immediately for any settled state and otherwise awaits `TASK.SETTLE_SIGNAL.PROMISE` (`:358`), capturing the env at call time (`:357`). `SWEEPSETTLEDTASKS` (`:166-181`) moves finished work into `TASKINDEX` as an eight-field summary (`:173`), and `TASKINDEX` is never trimmed — the cost of answering for a task after it is gone. `SENDEXECUTIONUPDATE` (`:273-278`) sweeps, then mails `UPDATE [{PATH: 'EXECUTION', VALUE: slice}]` to `WORLDMAPACTOR`, and every mutating handler calls it (`:291`, `:300`, `:325`, `:400`, `:408`, `:442`, `:461`, `:485`, `:606`).

**Contract**

```
:622  new Error('[EXECUTIONACTOR] DESCRIPTOR.EXECUTOR is not a function')
:421  { ERROR: 'cccretry: no continuation' }        :444  { ERROR: 'pipeline aborted' }
:342  { ERROR: '[EXECUTIONACTOR] UNKNOWN TASK: ' + ARGS.TASKID }
:348  { ERROR: TASK.ERROR ? TASK.ERROR.message : 'TASK FAILED' }
:351  { ERROR: TASK.ERROR ? TASK.ERROR.message : 'TASK CANCELLED' }   :354  { ERROR: 'TASK STOPPED' }
```

Only one throw, and even it is converted: `RUNELEMENTTASK` builds the `Error` at `:622` and settles the task `FAILED` with it (`:623`) rather than rejecting. Every other refusal is a `RESPONSE` with an `ERROR` key — this actor does not throw at its callers. `CANCELTASK` (`:233-248`) and `STOPTASK` (`:250-264`) are the terminal overrides: status set (`:237`, `:254`), children cancelled recursively for the first (`:238`), every consumer answered (`:239-240`, `:255-256`), signal resolved (`:244-247`, `:260-263`); neither deletes the task. `TASKSETTLED` (`:447-464`) settles from outside and silently does nothing for an unknown id (`:452`).
Postconditions: every settlement resolves the signal at most once and nulls the resolver (`:604`, `:458`, `:246`, `:262`); `SETTLETASK` returns `{ENV, RESPONSE: undefined}` for an unknown id (`:576`); `ENSUREPIPELINE` defaults `{STATUS: 'running', ENV: {}, DNA: null, USESELEMENTSNAPSHOTS: false}` (`:268`) and `REGISTERPIPELINE` is the only writer of `USESELEMENTSNAPSHOTS = true` (`:483`); `SANITIZEFORSTATE` (`:129-144`) replaces functions, DOM nodes, event targets and cycles with string marks before an env is stored (`:299`, `:484`).

**Arguments**

*A settled task is indexed, not forgotten* (`:166-181`, `:183-190`): deleting would make an `AWAITTASK` after settlement indistinguishable from an unknown id; the cost is an untrimmed `TASKINDEX`, deliberately outside `TASKHISTORYMAX`. *Waiting is a promise on the task, not a poll* (`:358`) — `EXPECT`'s polling model (`actorcore.js:444-459`) was not reused here; the cost is that every task must carry a live promise, which is why `SETTLE_SIGNAL` exists (`:220-224`). *Retry runs the continuation in the actor* (`:417-434`, calling `ARGS.CONTINUATION.FN` at `:425`) rather than re-entering the pipeline from the failed stage, which would need the stage tree this actor does not hold; the cost is that a retried continuation runs outside any task, invisible to `GETTASKS`, and its failure is a response rather than a `BLOCKFAILED` broadcast.

### actors/dbactor.js
**Surface**

Thirteen names (`js/bootloader.js:112-114`); no `owner`, no `types`, and the only row here marked `exemptFromL1L2: true` (`:115`), so there is no array to account for. `DBBEHAVIOR` `:382-385` logs, then calls `DBBEHAVIORDISPATCH`; `SENDDBINSTRUCTION` `:40-58` builds an envelope and calls the behaviour **in process**; the five verbs are `DBSTORE` `:406`, `DBRESTORE` `:407` (`null` when absent, `:335`), `DBLIST` `:408`, `DBLISTPREFIX` `:409` (`[]` fallback, `:403`) and `DBDELETE` `:410`; `GENERATEDBTAG` `:35-38` is `'DBTAG' + Date.now() + counter`; `DBFACADE` `:423` and `STARTDBACTOR` `:433-443` with the trio at `:425-427` (0.4). Four inbound types are registered — `STORE` `:1-4`, `RESTORE` `:5-7`, `LIST` `:8`, `DELETE` `:9-11` — plus `DBRESULT` `:12`, a response type (`:20`). Lines below are `js/actors/dbactor.js`. Unpublished and load-bearing: `SERIALIZEFORPERSISTENCE` `:80-121`, `PERSIST` `:128-133`, `STOREPAIR` `:171-181`, `OPTIMIZESERIALIZEDDNA` `:231-284`, `DEOPTIMIZESERIALIZEDDNA` `:286-301`.

**Workings**

The store lives *inside* the env: `ENSUREDBSLICE` (`:76-78`) adds `db: {STORE: {}}` through `ENSUREENVSLICE`, every behaviour reads `NEXTENV.db.STORE` (`:312`, `:334`, `:345`, `:356`), and `SENDDBINSTRUCTION` publishes the env back with `SETACTORSTATE('WORLDMAPACTOR', RESULT.ENV)` (`:54`). A db write is an env write, and there is exactly one store in the process.
Read path: `DBSTORE`/… (`:406-410`) → `makedbverb` (`:393-398`) → `SENDDBINSTRUCTION` (`:40-58`) → `DBBEHAVIOR` (`:382`) → `DBBEHAVIORDISPATCH` (`:372-380`) → a handler → `{ENV, RESPONSE}` → `RESPONSE.RESULT` with a per-verb fallback (`:396`). `DBBEHAVIORSTORE` (`:309-330`) is the write path, with three refusals: serialize (`:315`); size gate, `length > MAXENTRYBYTES` (6 MiB, `:65`) → `{ERROR: 'value too large'}` (`:316-318`); key gate, at `MAXKEYS` (200, `:64`) and the key is new → delete the oldest key (`:322-326`); then commit and persist (`:327-329`).
`PERSIST` (`:128-133`) writes one `localStorage` item under `ROOTKEY = 'FRAMEWORKDBACTORMAP'` (`:63`, `:124`) holding `{NAMESPACE: 'FRAMEWORKDBACTORV1', UPDATEDAT, KEYS}` (`:129`); a missing or inaccessible `localStorage` returns `false` (`:71-74`, `:131`), surfacing as `{ERROR: 'persist failed'}`. `SERIALIZEFORPERSISTENCE` (`:80-121`) is a hand-written replacer marking what JSON cannot carry: `undefined`, functions (source text), DOM elements, nodes, event targets, dates, regexps, errors, maps, sets, repeated references by index (`:107`), cycles (`:108`). The pair store is a second mechanism: `STOREPAIR` (`:161-181`) deduplicates `(KEY, VALUE)` by a normalized identity and `CONSOLIDATEGRAPH` (`:183-200`) rewrites a DNA graph so each block property becomes `{PAIRREFERENCE: id}`; `OPTIMIZESERIALIZEDDNA` (`:231-284`) iterates until the serialized form stops shrinking (`:274-279`) and appends `FRAMEWORKPAIRSTORE` (`:282`). Neither optimiser is called from this file.

**Contract**

No throws at callers; every refusal is a response:
```
:317  { ERROR: 'value too large' }        :320  { ERROR: E.message || String(E) }   serialization failed
:329  { ERROR: 'persist failed' }         :359  { ERROR: 'persist failed' }
:364  { ERROR: '[DBACTOR] unknown message type' }
```

One latent throw: `DNAREVIVER` catches a bad source and returns a function that throws `'revived function failed'` when called (`:142-148`) — a refusal deferred to first use. Postconditions: `DBRESTORE` maps an absent key to `null` (`:335`), so a caller cannot distinguish "missing" from "stored null"; `DBLIST` without a prefix returns every key (`:348-350`), with one filters on `indexOf(PREFIX) === 0` (`:349`); `PERSIST` is best-effort and leaves the in-memory store intact on failure (`:124-126`); `DBBEHAVIORDEFAULT` logs and answers (`:362-365`).

**Arguments**

*The db behaves in process.* `SENDDBINSTRUCTION` (`:51-57`) reads `GETACTORSTATE('WORLDMAPACTOR')` and calls `DBBEHAVIOR` directly, with `WAITMODE: 'promise'` on the envelope (`:45`). The refused alternative is to mail `DBACTOR` like every other actor — `REGISTERDISPATCH('DBACTOR', DBBEHAVIOR)` exists (`:387`), the send path does not use it. The cost is that a store write has no tag, expectation or batching; the gain is that the store is synchronous to its caller, which is what lets the mail poller call `DBSTORE` per message (`mailactor.js:601`) without a mailbox round trip inside its own loop. *Eviction deletes the oldest key* (`:323-326`) rather than refusing the write at the cap, which would turn a full store into a broken one; the cost is silent data loss, mitigated only because the `LIST` prefix families are drained by the poller. *One blob, not a key per item* (`:124`, `:129`): a full rewrite per store call, in exchange for the impossibility of a partially written store.

### actors/apiactor.js
**Surface**

Eight names (`js/bootloader.js:128-130`): `APIBEHAVIOR` `:154-158` (`INVOKEHANDLER` then `ENV` when nothing matched), `APIACTORNAMES` `:31-38` (`{API, FETCH, APIRESULT, FETCHRESULT}`), `ENQUEUEAPI` `:167-175` (sends `API` with `{ROUTE, ROUTER, METHOD, PAYLOAD, TOKEN}`), `ENQUEUEFETCH` `:177-184` (sends `FETCH` with `{ENDPOINT, METHOD, PAYLOAD, TOKEN}`), `APIFACADE` `:195` and the trio at `:197-199` (0.4). Types registered: `API` `:1-8`, `FETCH` `:9-15`, and the two replies `APIRESULT` `:16` / `FETCHRESULT` `:17`, declared response types at `:24-25`. Unpublished: `REGISTERAPIDEBUGSITE` / `APIDEBUGSITES` / `apidebugsites` (`:43-49`), `EMITAPIDEBUG` `:51-70`, `APIREQUESTCORE` `:72-146`. Lines below are `js/actors/apiactor.js`. The two `types` entries (`js/bootloader.js:131`) are two distinct registrations over one core function:

| Type | Type value | Handler | Registered |
|---|---|---|---|
| `API` | `:1-8` | `APIHANDLER_API` `:148` → `APIREQUESTCORE(…, false)` | `:151` |
| `FETCH` | `:9-15` | `APIHANDLER_FETCH` `:149` | `:152` |

**Workings**

`APIREQUESTCORE` (`:72-146`) is one function with two personalities:
```
debug gate  apidebugenabled(BLOCKID, site) → logdebug + EMITAPIDEBUG 'request'        :73-76
env write   ENV.API = {LASTREQUEST: {TYPE, ENDPOINT, METHOD, PAYLOAD, TOKEN, TIMESTAMP},
                       REQUESTCOUNT: prev + 1}                                       :78-89
headers     Authorization: 'Bearer ' + TOKEN; POST adds Content-Type                 :102-107
url         textual → APIBASE + '/' + ENDPOINT, throws API_BASE_ABSENT when empty    :114-117
            router  → AUTHURL, throws AUTH_URL_ABSENT when empty                     :119-121
                      ROUTER from ARGS or ROUTERURL, throws ROUTER_URL_ABSENT        :122-124
                      ROUTE required, throws ROUTE_ABSENT                            :125
                      payload gains {router, route}                                  :126-129
body        POST only                                                                :131
response    text() when textual else json(); reply {STATUS, DATA}                    :136-139
failure     logerror, reply {ERROR: message}                                         :141-145
```

The env is rebuilt, not mutated: `BUILDNEXTENV` (`:91-96`) copies every key and replaces `API`. The reply is the `{ENV, RESPONSE}` form `DISPATCHPROJECT` recognises (`actorcore.js:134-139`). Debug emission is a second message: `EMITAPIDEBUG` (`:51-70`) sends `DEBUGACTOR`'s `LOGLINE` with `{LEVEL, MESSAGE, PREFIX: 'APIACTOR', DATA: {callsite, endpoint, phase, status, bytes}, TIMESTAMP}`, sender `'APIACTOR'`, tag `null`, guarded twice — `:52` presence of `SENDINSTRUCTION`/`DEBUGACTORNAMES`, `:53-69` a `try` round the body — so a missing debug actor cannot fail an HTTP call.

**Contract**

```
:116  new Error('API_BASE_ABSENT')     :120  new Error('AUTH_URL_ABSENT')
:124  new Error('ROUTER_URL_ABSENT')   :125  new Error('ROUTE_ABSENT')
```

All four are thrown inside the behaviour before any fetch; they surface through `DISPATCHTOACTOR`'s promise (`actorcore.js:180`) and, on the handle path, as a `FAILED` action (`actorcore.js:430`). A network or HTTP failure is *not* thrown — `:141-145` logs and returns `{ENV, RESPONSE: {ERROR: message}}`. So a refused request is a reply and a misconfigured one is a rejection. Postconditions: the request count is monotone per env (`:88`); `LASTREQUEST.TYPE` matches the flag (`:81`); `Authorization` is always sent, even for an empty token (`:103`); the textual path never calls `json()` and the router path never calls `text()` (`:136`), so a non-JSON body cannot throw a parse error on the `API` path.

**Arguments**

*The two verbs are one function.* `APIHANDLER_API` and `APIHANDLER_FETCH` are one-liners over `APIREQUESTCORE` (`:148-149`) and the type values differ only in `ROUTE` versus `ENDPOINT` (`:2`, `:10`). The refused alternative is two functions: the auth-router call and the plain fetch share headers, debug emission, env accounting and the reply shape. The cost is a boolean flag threaded through the function (`:73-139`) and one field under two spellings (`ARGS.ROUTE || ARGS.ENDPOINT`, `:73`). *A missing base URL is fatal, a failed request is not* — `:116`/`:120`/`:124`/`:125` throw while `:144` returns an error reply; letting an absent base become an empty-string URL would turn a named absence into a 404.

### actors/debugactor.js
**Surface**

Nine names (`js/bootloader.js:133-135`): `DEBUGBEHAVIOR` `:469-473` (`INVOKEHANDLER` then `ENV` when nothing matched), `ENQUEUEDEBUGPING` `:481-484` (sends `PING`), `ENQUEUEDEBUGRECOVER` `:486-489` (sends `RECOVER`), `DEBUGACTORSHOWTYPENAME` `:21` (returns the literal `'SHOW'`), `DEBUGACTORNAMES` `:29-38` (six names, `INITOVERLAY` … `GETLOGS`), `DEBUGFACADE` `:502` and the trio at `:504-506` (0.4). Lines below are `js/actors/debugactor.js`. The six `types` entries (`js/bootloader.js:136`) are six distinct registrations:

| Type | Type value | Handler | Registered |
|---|---|---|---|
| `INITOVERLAY` | `:1` | `DEBUGBEHAVIORINITOVERLAY` `:197-223` | `:441-442` |
| `SHOW` | `:2-5` | `DEBUGBEHAVIORSHOW` `:242-349` | `:447-448` |
| `HIDE` | `:6` | `DEBUGBEHAVIORHIDE` `:225-240` | `:444-445` |
| `RECOVER` | `:15` | `DEBUGBEHAVIORRECOVER` `:407-432` | `:453-454` |
| `PING` | `mailactor.js:4` (borrowed) | `DEBUGBEHAVIORPING` `:192-195` | `:438-439` |
| `LOGLINE` | `:7-14` | `DEBUGBEHAVIORLOGLINE` `:351-405` | `:450-451` |

A seventh message is registered and is *not* in the array: `GETLOGS` (`:16`, handler `:463-467`, registered `:456-457`, named at `:36`). `checkregistration` walks `entry.types` only (`js/bootloader.js:488-490`), so `GETLOGS` is unpoliceable by the boot: it works, but a manifest reader will not find it.

**Workings**

Two stores. The visible one is the env slice `debug` (`:126-140`): `OVERLAY` (a live DOM node), `CURRENTCONTINUATION`, `OVERLAYVISIBLE`, `CCCSTATE`, `GLOBALLISTENERSINSTALLED`, `LOGS`, `LOGFILTER`, `LOGSMAX`, `LOGVIEWERAUTO`; every handler calls `ENSUREDEBUGSLICE` first. The private one is `DEBUGLOGSMIRROR` (`:54`), a module-level ring capped at `DEBUGLOGSMAX = 200` (`:51`, `:381-383`) and read by `debugactorlogs` (`:39`) — a slice can be reset by a caller, the mirror cannot.
`LOGLINE` (`:351-405`) takes one line or a batch: `ARGS.ITEMS` normalizes each element (`:357-367`), otherwise the single line is wrapped (`:368-376`); `DATA` passes `TRUNCATELOGDATA` (`:60-70`), which slices strings past 2048 chars (`:63`) and replaces an oversized object with `{TRUNCATED, ORIGINALLENGTH, PREVIEW}` (`:69`). It appends to both stores, trims both (`:381-388`), repaints the panel only when the overlay is visible (`:390-401`), then schedules a debounced publish (`:402`). Batching is declared here, not in the substrate: `SETBATCHWINDOW('LOGLINE', 250)` (`:48`), which only takes effect when `LOGLINE` is also registered batchable (`actorcore.js:547`) and a strategy reaches it (`actorcore.js:623-625`).
The overlay is one `#debugoverlay` div at z-index 10000, created once and stashed in the slice (`:112-124`). `INITOVERLAY` (`:197-223`) installs two global listeners exactly once (`:203-217`) — `error` and `unhandledrejection` — each sending `SHOW` to itself with `SENDER = 'window'` (`:208`, `:214`), the rejection listener acting only when the reason carries a diagnostic (`:211`). `SHOW` (`:242-349`) renders `formatdebugtrace(ERROR, ERROR.DIAGNOSTIC.DEBUGTRACE)` (`:249-252`), optionally appends an assertion table when `ERROR.diagnostic.table` is an array (`:254-271`), mounts the log viewer (`:273-278`), and adds the continuation buttons: `RETRY STAGE` and `CONTINUE` only with `ARGS.CONTINUATION` (`:283-297`), `ABORT` always (`:299-305`). Each sends to `EXECUTIONACTOR` — `CCCRETRY` `:289`, `CCCCONTINUE` `:295`, `CCCABORT` `:304` — with `{PIPELINEID, PATH, ELEMENTID, CONTINUATION}` from `GETCTX` (`:88-102`).
Publishing is one function, `PUBLISHDEBUGSLICE` (`:508-510`): `UPDATE [{PATH: 'DEBUG', VALUE: slice}]` to `WORLDMAPACTOR`; the debounced variant, `SCHEDULEDEBUGSLICEUPDATE` (`:72-86`) at `500` ms (`:56`), refuses to arm a second timer (`:74`). `RECOVER` (`:407-432`) restores `actor:state:debug`, falls back to a default slice (`:410-420`), installs it as `NEXTENV.DEBUG` (`:421-423`), and publishes it (`:424-426`).

**Contract**

No throw statements; every refusal is a filter or a log:
```
:63   a string past DEBUGLOGDATAMAX is sliced and suffixed '…[truncated]'
:67   an unserializable DATA becomes '[UNSERIALIZABLE]'
:69   an oversized object becomes {TRUNCATED: true, ORIGINALLENGTH, PREVIEW}
:381-388  both rings are trimmed to their caps, oldest first
```

Postconditions: `LOGLINE` returns `{stored: true}` (`:404`) once the entry is in both stores, not once it is published; the global listeners are installed at most once, guarded by `GLOBALLISTENERSINSTALLED` (`:203-204`); `HIDE` clears the overlay's content and the continuation state (`:229-235`) but keeps the logs; `GETLOGS` returns a copy (`:466`). Note the casing: `RECOVER` writes `DEBUG` (upper, `:423`) while `ENSUREDEBUGSLICE` creates `debug` (lower, `:127`); every update path uses upper `DEBUG`.

**Arguments**

*Log lines are batched at a quarter second* (`:48`) rather than mailed one per line: the poller's period is the same order of magnitude (`mailactor.js:746`), so unbatched lines would cost a store write and a poll each; the cost is that the last 250 ms of logs are invisible to the slice until `FLUSHBATCH` turns `ITEMS` into the payload list (`actorcore.js:731`), the field `DEBUGBEHAVIORLOGLINE` reads. *The mirror exists beside the slice* (`:54`, `:380-383`): double memory for 200 entries, in exchange for `debugactorlogs()` surviving a `CLEAR` (`:330`) and a slice reset, which is what a post-mortem needs. *The overlay renders and nothing more*: the three buttons send to `EXECUTIONACTOR` (`:289`, `:295`, `:304`) instead of running the continuation; the cost is that this actor must know the execution actor's message names, the gain is that a retry is a task the execution actor can see.

### actors/worldmapactor.js
**Surface**

Eleven names (`js/bootloader.js:123-125`). This is the only row here whose behaviour is not written out: `WORLDMAPBEHAVIOR` is `makebehaviour` (`:220`), the actorcore factory (`actorcore.js:790-796`). `STARTWORLDMAPACTOR` `:230-247` takes optional verbosity then restores state from the store; `SENDWORLDMAPPATCH` `:270-275` sends `UPDATE` with `{UPDATES}` only when the patch has updates; `UPDATEWORLDMAPFN` `:277-280` sends `UPDATEFN` with `{FN}`; `OBSERVEWORLDMAP` `:282-285` and `UNOBSERVEWORLDMAP` `:287-290` send `OBSERVE`/`UNOBSERVE` with `{OBSERVER}`; `GETWORLDMAP` `:292-295` sends `GETWORLDMAP` with `{}`; `WORLDMAPFACADE` `:260` with the trio at `:262-264` (0.4). Unpublished and central: `SETINPATH` `:92-102`, `APPLYVALUESET` `:104-106`, `SWEEPSETTLEDTASKS` `:63-75`, `PERSISTENV` `:108-122`, `RECOVERENV` `:140-148`, `createinitialworldmap` `:298-317`, `updateworldmap` `:319-324`. Lines below are `js/actors/worldmapactor.js`. The five `types` entries (`js/bootloader.js:126`) are five distinct registrations:

| Type | Type value | Handler | Registered |
|---|---|---|---|
| `UPDATE` | `:1-3` | `WORLDMAPBEHAVIORUPDATE` `:154-166` | `:198-199` |
| `UPDATEFN` | `:4-6` | `WORLDMAPBEHAVIORUPDATEFN` `:168-177` | `:201-202` |
| `OBSERVE` | `:7-9` | `WORLDMAPBEHAVIOROBSERVE` `:179-182` | `:204-205` |
| `UNOBSERVE` | `:10-12` | `WORLDMAPBEHAVIORUNOBSERVE` `:184-187` | `:207-208` |
| `GETWORLDMAP` | `:13` | `WORLDMAPBEHAVIORGETENV` `:190-192` | `:210-211` |

A sixth message is registered and is *not* in the array: `GETENV` (`:14-16`), same handler, registered `:213-214` — outside `types`, so outside `checkregistration`.

**Workings**

This actor owns the env. `REGISTERACTORSTATE('WORLDMAPACTOR', {})` (`:228`) is the registration `checkstateregistration` looks for (`js/bootloader.js:496-499`), and every other actor's state write lands here through `SETACTORSTATE('WORLDMAPACTOR', …)` (`actorcore.js:45`, `:113`, `:146`).
`UPDATE` (`:154-166`) is the write path: `APPLYVALUESET` folds `[{PATH, VALUE}]` through `SETINPATH` (`:104-106`), which rebuilds the path immutably and recurses (`:92-102`); no key is stripped; observers are called; `PERSISTENV` schedules a write. The handler returns the new env, which `DISPATCHTOACTOR` publishes (`actorcore.js:140-141`) — the patch is applied once here and once by the dispatcher, from the same object. `UPDATEFN` (`:168-177`) is the functional form: `FN` receives the whole env and may return a new one, `undefined` meaning unchanged (`:170`). `OBSERVE`/`UNOBSERVE` (`:179-187`) maintain `ENV.OBSERVERS` by concat and filter through `SETINPATH`; both write paths call every observer inside a `try` (`:161-163`, `:172-174`), so a throwing observer is logged and skipped.
The world map is the single ENV (`js/support.js`):
- `WORLDMAPREF` holds one frozen object; `GETENVFROMWORLDMAP` reads it, `UPDATEWORLDMAP` replaces it, `MERGEWORLDMAP` patches it while never overwriting the registration tables (`ACTOR` slots, `OBSERVERS`).
- Every actor's state is a slot in `ACTOR`: `GETACTORSTATE`/`SETACTORSTATE`/`REGISTERACTORSTATE`/`REGISTERSLOT`/`GETSLOT` all read and write that one store, so an actor never holds a copy. `GETACTORSTATE('WORLDMAPACTOR')` is the world map itself.
- `DISPATCHTOACTOR` is the task discipline: read the actor's ENV (its slot), run the behaviour, publish the result — a behaviour returning the world map publishes through `MERGEWORLDMAP`, anything else sets the actor's slot. `DISPATCHPUBLISH` routes both into the world map.
- `EXECUTIONBEHAVIORENVUPDATED` merges a finished element task's env into the world map; `RUNELEMENTTASK` calls `ENQUEUEEXECUTIONENVUPDATED` after every successful task, so stage/block writes are visible to every other actor (including `triggervalue` monitors).
- `PERSISTENV` (`:108-122`) is a two-timer debounce — 500 ms idle (`PERSISTDEBOUNCE`, `:37`) or 2000 ms hard (`PERSISTMAXDEFER`, `:38`). `DOPERSIST` (`:124-138`) writes only `SELECTPERSISTENTSLICES`, i.e. `{HYPERVISOR, db}` (`:35`, `:85-90`), under `'actor:state:env'` (`:130`), preferring `requestIdleCallback` with a 500 ms timeout and falling back to `setTimeout(…, 0)` (`:134-137`). `RECOVERENV` (`:140-148`) reads the same key and returns the saved slices or `{}`; `STARTWORLDMAPACTOR` merges them with `MERGEWORLDMAP` so recovery cannot drop slots or observers.

**Contract**

No throws; three logged refusals:
```
:155-158  an UPDATE without a UPDATES array → logwarn 'UPDATE MISSING UPDATES ARRAY', return ENV unchanged
:131-132  a failed persist → logwarn 'STATE PERSIST FAILED'; the env is unaffected
:243-246  a failed restore in STARTWORLDMAPACTOR → logwarn 'STATE RESTORE FAILED', return CURRENTENV
```

Postconditions: `STARTWORLDMAPACTOR` resolves with the env it installed (`:240-242`), so a caller can await readiness; a `RESPONSE` comes only from `GETWORLDMAP`/`GETENV` (`:191`), every other handler returning a bare env that `DISPATCHPROJECT` turns into `{ENV: VALUE, RESPONSE: undefined}` (`actorcore.js:140-141`); `PERSISTENV` never writes synchronously; persistence covers two slices only (`:35`), so `EXECUTION` and `DEBUG` are rebuilt by their own actors' `RECOVER` handlers (`executionactor.js:466`, `debugactor.js:407`).

**Arguments**

*Nothing is dropped on update*: the world map keeps every key a behaviour or task writes (`MERGEWORLDMAP`, `UPDATEWORLDMAP`), because a monitor or the next task may need it; only persistence is narrowed to `SELECTPERSISTENTSLICES` (`{HYPERVISOR, db}`) so the stored blob stays bounded. *Persistence is debounced twice* (`:108-122`) instead of written per update, because a busy pipeline emits an update per stage; the cost is up to 2 s of unsaved state and a lost last update on a hard reload. *`UPDATEFN` is trusted* (`:169`): the caller's function gets the live env with no sanitization and no copy; the cost is that a mutating function aliases state, the gain is many writes for one copy on a hot path.

### actors/hypervisoractor.js
**Surface**

Twenty-five names (`js/bootloader.js:445-457`): `HYPERVISORBEHAVIOR` `:398-402` (`INVOKEHANDLER` then `ENV` when nothing matched), `STARTHYPERVISORACTOR` `:452-462`, `HYPERVISORFACADE` `:446` and the trio at `:448-450` (0.4), plus nineteen enqueue helpers, one line each, all funnelling through `ENQUEUEHYPERVISOR(TYPE, PAYLOAD, RESPONSESPEC)` (`:410-413`) with sender `'system'`: `…LOAD` `:415` (`LOAD`), `…SAVE` `:416`, `…GETENV` `:417`, `…SETENV` `:418`, `…GETLATESTENV` `:419`, `…GETRENDERHTML` `:420`, `…SETRENDERHTML` `:421`, `…GETEXECUTIONSTACK` `:422`, `…SETEXECUTIONSTACK` `:423`, `…GETROUTE` `:424`, `…SETROUTE` `:425`, `…GETACTIVEPIPELINES` `:426`, `…REGISTERPIPELINE` `:427`, `…UNREGISTERPIPELINE` `:428`, `…SETPROGRAM` `:429`, `…GETPROGRAM` `:430`, `…MARKBOOT` `:431`, `…PING` `:432`, `…ACTIVATEACTORS` `:433`, all prefixed `ENQUEUEHYPERVISOR`. Two of the twenty-one types have no helper, `RECOVER` and `EVENTTRIGGERED`. Lines below are `js/actors/hypervisoractor.js` unless marked.
The twenty-one `types` entries (`js/bootloader.js:458-466`, enumerated 5+2+2+3+2+3+4) — twenty-one distinct, twenty-one `REGISTERACTORMESSAGE` calls. Four are not defined here — `GETENV`, `REGISTERPIPELINE`, `PING`, `RECOVER` — and resolve only because those rows load earlier; the hypervisor is the last actor row in the manifest (`js/bootloader.js:444`):

| Type | Type value | Handler | Registered |
|---|---|---|---|
| `LOAD` | `:1` | `HYPERVISORBEHAVIORLOAD` `:130-132` | `:331-332` |
| `SAVE` | `:2` | `HYPERVISORBEHAVIORSAVE` `:134-139` | `:334-335` |
| `GETENV` | `worldmapactor.js:14-16` | `HYPERVISORBEHAVIORGETENV` `:141-149` | `:337-338` |
| `SETENV` | `:3-8` | `HYPERVISORBEHAVIORSETENV` `:151-161` | `:340-341` |
| `GETLATESTENV` | `:9-13` | `HYPERVISORBEHAVIORGETLATESTENV` `:163-171` | `:343-344` |
| `GETRENDERHTML` | `:14` | `HYPERVISORBEHAVIORGETRENDERHTML` `:173-177` | `:346-347` |
| `SETRENDERHTML` | `:15-17` | `HYPERVISORBEHAVIORSETRENDERHTML` `:179-185` | `:349-350` |
| `GETEXECUTIONSTACK` | `:18` | `HYPERVISORBEHAVIORGETEXECUTIONSTACK` `:187-191` | `:352-353` |
| `SETEXECUTIONSTACK` | `:19-21` | `HYPERVISORBEHAVIORSETEXECUTIONSTACK` `:193-199` | `:355-356` |
| `GETROUTE` | `:22-24` | `HYPERVISORBEHAVIORGETROUTE` `:201-206` | `:358-359` |
| `SETROUTE` | `:25-28` | `HYPERVISORBEHAVIORSETROUTE` `:208-215` | `:361-362` |
| `GETACTIVEPIPELINES` | `:29` | `HYPERVISORBEHAVIORGETACTIVEPIPELINES` `:217-221` | `:364-365` |
| `REGISTERPIPELINE` | `executionactor.js:68-72` | `HYPERVISORBEHAVIORREGISTERPIPELINE` `:223-228` | `:367-368` |
| `UNREGISTERPIPELINE` | `:30-32` | `HYPERVISORBEHAVIORUNREGISTERPIPELINE` `:230-238` | `:370-371` |
| `SETPROGRAM` | `:33-36` | `HYPERVISORBEHAVIORSETPROGRAM` `:240-249` | `:373-374` |
| `GETPROGRAM` | `:37-39` | `HYPERVISORBEHAVIORGETPROGRAM` `:251-257` | `:376-377` |
| `MARKBOOT` | `:40-43` | `HYPERVISORBEHAVIORMARKBOOT` `:259-265` | `:379-380` |
| `EVENTTRIGGERED` | `:50-58` | `HYPERVISORBEHAVIOREVENTTRIGGERED` `:280-300` | `:382-383` |
| `PING` | `mailactor.js:4` | `HYPERVISORBEHAVIORPING` `:302-304` | `:385-386` |
| `RECOVER` | `debugactor.js:15` | `HYPERVISORBEHAVIORRECOVER` `:306-321` | `:388-389` |
| `ACTIVATEACTORS` | `:59` | `HYPERVISORBEHAVIORACTIVATEACTORS` `:323-325` | `:391-392` |

The coupling is real: the borrowed `GETENV` takes **one** field (`PIPELINEID`, `worldmapactor.js:15`) while this file's own `SETENV` takes four (`:3-8`), so a `GETENV` sent here accepts and ignores `STAGEID`/`ELEMENTID`, whereas `GETLATESTENV` (`:9-13`) requires all three.

**Workings**

One slice, `hypervisor` (`:85-97`), with seven fields: `BOOT`, `ENVBYPIPELINE`, `RENDERHTML`, `EXECUTIONSTACK`, `ROUTES`, `ACTIVEPIPELINES`, `PROGRAMS`; it is created through `ENSUREENVSLICE`, so it exists once per env, and every handler re-reads it (`:136`, `:143`, `:153`, …). The pairs are mechanical:
```
GETENV / SETENV       ENVBYPIPELINE[PIPELINEID].ENV; SET stamps UPDATEDAT   :141-161
GETLATESTENV          the same map and field, stricter payload               :163-171
GET/SETRENDERHTML     one string                                             :173-185
GET/SETEXECUTIONSTACK one array, copied on read                              :187-199
GET/SETROUTE          ROUTES[KEY], null when missing                         :201-215
GETACTIVEPIPELINES    a copy of the array                                    :217-221
REGISTER/UNREGISTER   push-if-absent / filter                                :223-238
GET/SETPROGRAM        PROGRAMS[PROGRAMKEY]                                   :240-257
MARKBOOT              BOOT = false only for an explicit false                :259-265
```

Every writer calls `PUBLISHHYPERSLICE` (`:464-466`), which mails `UPDATE [{PATH: 'HYPERVISOR', VALUE: slice}]` to `WORLDMAPACTOR` — the slice is authored here and mirrored into the env by the world-map actor, as the execution and debug slices are. `EVENTTRIGGERED` (`:280-300`) is the only handler that works elsewhere: it copies `ARGS.ENV` into a fresh object (`:286-287`), calls `orchestrategate(STAGE, PIPELINEID, ENV, STAGEPATH, OPTIONS, true)` (`:288-294`), and copies the resolved env back out (`:296-298`) — the boolean and the isolation copy are the whole contract: the walk cannot see the actor's env and cannot mutate it. `SAVE` (`:134-139`), `LOAD` (`:130-132`) and `ACTIVATEACTORS` (`:323-325`) are near no-ops: registered addresses whose names exist so callers can ask and a later change has a place to land.
Two helpers are defined and never called in this file: `SWEEPHYPERVISORSLICE` (`:100-107`) with its field list `HYPERVISORPERSISTENTFIELDS = {PROGRAMS, ROUTES}` (`:80-83`), and `CREATEHYPERVISORERRORCONTEXT` (`:109-116`), the file's only `throw` (`:114`) — a decorator that stamps `ERR.DIAGNOSTIC.HYPERVISORSTAGE` and rethrows, with nothing here wrapping a handler in it.

**Contract**

```
:114      throw ERR     inside CREATEHYPERVISORERRORCONTEXT, after it stamps DIAGNOSTIC.HYPERVISORSTAGE
:282-284  an EVENTTRIGGERED without ARGS.STAGE → logwarn '… no walk performed', return ENV unchanged
```

That is the whole refusal surface: one unused decorator that throws and one handler that declines. No other handler throws, and none returns an `ERROR` response. Postconditions: `REGISTERHYPERVISORPIPELINE` (`:118-124`) is idempotent and publishes only when it actually pushed (`:120-123`); `MARKBOOT` is default-true, so only `BOOT === false` or `BOOLEAN === false` clears it (`:262`); `SETENV` always writes an object, `ARGS.ENV || {}` (`:157`); `GETROUTE` and `GETPROGRAM` return `null` for a missing key, never `undefined` (`:204`, `:255`); `RECOVER` (`:306-321`) writes the restored slice under the upper-case key `HYPERVISOR` (`:310`, `:315`) while every other handler uses the lower-case `hypervisor` (`:86`), so both spellings exist on an env that has recovered while `ENSUREHYPERVISORSLICE` only ever looks for `hypervisor`; a failed restore returns `ENV` and swallows the error (`:318-320`).

**Arguments**

*One slice, written by one actor, mirrored by another.* Every writer calls `PUBLISHHYPERSLICE` (`:464-466`) rather than writing `WORLDMAPACTOR`'s env directly, which would make this actor a second author of the env; the cost is an update message per write, the gain is a single writer. *`GETLATESTENV` exists beside `GETENV`* (`:163-171` reads what `:146-147` reads) but requires `STAGEID` and `ELEMENTID` (`:9-13`) and then ignores them: the refused alternative is one name, and the cost of two is that a caller must say which stage and element it means before the checker will let it ask. *`MARKBOOT` defaults to true* (`:262`) instead of requiring an argument: a malformed `MARKBOOT` marks a boot rather than failing, in exchange for surviving a caller with no opinion. *The walk gets an isolated env* (`:286-294`) instead of the actor's own, which would let an event's stage tree write framework state; the cost is a copy per triggered event, and `EVENTTRIGGERED` is the one entry into execution from outside a pipeline, so that copy is what keeps it from writing the hypervisor.
