# DEV-COMMUNICATION — the actor message system

Audience: the framework developer who follows a message from sender to handler, adds a message type, or audits
the consumer registry. This document owns the cross-file communication model; the per-file
Surface/Workings/Contract/Arguments detail stays in `DEV-ACTORS-CORE.md`, `DEV-ACTORS-RENDER.md`,
`DEV-DOMAINS.md` (`messagetypes.js`, `messageregistry.js`), `DEV-KERNEL.md` (`factory/mailboxconfig.js`) and
`DEV-DECLARATION.md` (orchestration).


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## 1 THE MODEL

One path, in order:

1. A sender builds a payload and calls `SENDINSTRUCTION` (`js/actors/mailactor.js:529-607`; described at
   `docs/DEV-ACTORS-CORE.md:154-169`).
2. Defaults: `TAG = GENERATETAG()`, `SENDER = 'system'`, `WAITMODE = RESPONSESPEC ? 'mailbox' : 'promise'`
   (`js/actors/mailactor.js:530-532`).
3. Type resolution: `MAILACTORRESOLVETYPE(ACTORNAME, TYPE)` takes a type name string and returns the registered
   type value or `null`; `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` accepts a type value or a registered string
   and returns `{ TYPE: name, PAYLOAD }`; a string that resolves to nothing throws `[SENDINSTRUCTION] unknown
   message type:`.
4. The envelope is flattened to `{TYPE, SENDER, TAG, RECIPIENT, WAITMODE}` plus payload minus the seven reserved
   keys, plus `RESPONSESPEC` and `CONTEXT` when given (`:546-556`).
5. When the recipient has a registered interface, `MAILACTORVALIDATE(RECIPIENT, MESSAGE)` returns the 12-key
   result `{valid, error, type, recipient, reason, received, missing, undeclared, replyonly, expected, path,
   expectedkind}` with `reason` in `NOT_AN_OBJECT`, `MISSING_TYPE`, `UNKNOWN_TYPE`, `UNDECLARED`, `REPLY_ONLY`,
   `MISSING`, `KIND`; `SENDINSTRUCTION` refuses when `valid` is false. A recipient with a dispatch behaviour but
   no registered interfaces is refused (`[MAILACTOR] no-interface-for-recipient`).
6. `INFERDISPATCHSTRATEGY(RECIPIENT, TYPE, …)` picks a route (`js/actors/actorcore.js:592-627`).
7. The route delivers: suppressed → resolve(tag); batch → `ENQUEUEBATCH`; broadcast → `DISPATCHBROADCAST`; direct
   → `DISPATCHTOACTOR`; otherwise store as `mail:unopened:<TAG>` (`js/actors/mailactor.js:570-606`).
8. A behaviour returns a value; `DISPATCHTOACTOR` projects it to `{ENV, RESPONSE}`, publishes state, runs the
   installer, and sends the response to `SENDER` under `TAG` (`js/actors/actorcore.js:129-187`).
9. Reply is `SENDRESPONSE` (`js/actors/mailactor.js:609-619`).

## 2 ACTORS AND CONSUMERS

- An actor is a name in `ACTORCONSUMERS` whose behaviour is a function of `(ENV, MESSAGE)`
  (`js/actors/actorcore.js:17-24`; `docs/DEV-ACTORS-CORE.md:45`).
- `ACTORCONSUMERS` is the table `SENDINSTRUCTION` and `FLUSHBATCH` consult
  (`js/actors/mailactor.js:564,582,734`; `docs/DEV-ACTORS-CORE.md:88`).
- `REGISTERACTORMESSAGE(ACTORNAME, TYPEVALUE, HANDLER)` records the handler; `RESOLVEHANDLER(ACTORNAME, TYPE)`
  looks it up (`js/actors/mailactor.js:97-120`).
- `MESSAGEREGISTRY.register(owner, type, iface, handler)` writes `{iface, handler}` under `STORE[owner][type]` and
  mirrors the handler into `ACTORCONSUMERS` under two keys: `owner + ':' + type` and
  `owner + ':' + String(type).toLowerCase()` (`js/messageregistry.js:164-176`; `docs/DEV-DOMAINS.md:374-376`). A
  later registration replaces the earlier consumer (`docs/DEV-DOMAINS.md:403-405`).
- Vocabulary (`docs/DEV-ACTORS-CORE.md:44-56`): actor; handler; `(owner,type)`; envelope; tag; mailbox; batch
  window; suppression; poller; broadcast; trigger.

## 3 MESSAGE TYPES AND REGISTRY

- A message type is a value built by `messagetype(NAME, SPEC)` carrying `typename`, `iface`, `structure`,
  `validate`, `produce` and `project`; the envelope key list `MESSAGEENVELOPEKEYS` lives in the same file and
  `MAILACTORENVELOPEKEYS` aliases it (`js/messagetypes.js`; `docs/DEV-DOMAINS.md` `messagetypes.js` section).
- A spec is `{kind, optional, replyonly, defaultvalue}`; the seven kinds are fixed by `messagetypevalidkinds`.
- `MAILPARSE(TYPEVALUE, SOURCE)` is the parser over a type value: it returns `{ok:true, value, error:null}` or
  `{ok:false, value:null, error:{reason, path, expected, received}}` with reasons `UNKNOWN_TYPE`, `NOT_AN_OBJECT`,
  `MISSING`, `REPLY_ONLY`, `KIND`, `UNDECLARED`; `MAILPARSEFAIL(REASON, PATH, EXPECTED, RECEIVED)` constructs the
  failure record.
- `MAILACTORINTERFACES(OWNER)` returns the owner's interface map; `MAILACTORINTERFACE(OWNER, TYPE)` returns
  `structure()` or `null`; `MAILACTORRESOLVETYPE(OWNER, TYPE)` takes the type name string; `MAILACTORBUILD` accepts
  a type value or a registered name; `MAILACTORTYPEDECLARATION(TYPEVALUE)` returns the frozen descriptor
  `{NAME, IFACE, STRUCTURE}` (or `null`); `MAILACTORVALIDATE(OWNER, MESSAGE)` is the 12-key wrapper documented in §1.
- `REGISTERMESSAGETYPE` is copy-on-write and refuses a conflicting re-registration. `MESSAGEREGISTRY.validate` is
  retained, body unchanged, and marked superseded by `MAILACTORVALIDATE`.
- `MESSAGETYPES` is the frozen 128-literal name table (`GETLAYOUT` twice, 127 distinct) and
  `MAILBOXFILTERTYPES` the eight-name subset (`js/messageregistry.js:1-144`).
- `MESSAGEREGISTRY.validate(owner, message)` refuses a non-object, a missing string `TYPE`/`type`, an unknown
  pair, and a missing or wrongly typed field (`js/messageregistry.js:190-245`).
- `MESSAGETYPES` is the frozen 128-literal name table (`GETLAYOUT` twice, 127 distinct) and `MAILBOXFILTERTYPES`
  is the eight-name subset (`js/messageregistry.js:1-144`; `docs/DEV-DOMAINS.md:369-372`).

## 4 ENVELOPE, TAG, EXPECTATION

- Envelope fields are the frozen `MESSAGEENVELOPEKEYS` list (`js/messagetypes.js`): `TYPE, SENDER, TAG, RECIPIENT,
  WAITMODE, RESPONSESPEC, CONTEXT`, and `MAILACTORENVELOPEKEYS` aliases it.
- `GENERATETAG()` mints `'TAG' + Date.now() + <8 base36 chars>` (`js/actors/mailactor.js:493-495`).
- `EXTRACTPAYLOAD` projects onto the type's interface and strips the seven envelope keys; an unknown type yields
  `{}` (`js/actors/mailactor.js:124-135`; `docs/DEV-ACTORS-CORE.md:150`).
- `INVOKEHANDLER` resolves, extracts, calls `HANDLER(ENV, ARGS)` and runs the after-hooks
  (`js/actors/mailactor.js:140-158`).
- Expectations: one record per tag, `PENDING` with a timer against `expectationtimeout`; a timeout rejects with
  `diagnostic.KIND = 'mailbox-wait-timeout'` (`js/actors/mailactor.js:261-341`; `docs/DEV-ACTORS-CORE.md:169`).
- The mailbox is the store queue: an unclaimed envelope is written to `mail:unopened:<TAG>`
  (`js/actors/mailactor.js:600-606`); the poller self-reschedules against `pollinterval` and drains
  `mail:unopened:*` serially (`js/actors/mailactor.js:666-747`).

## 5 ROUTING, BATCHING, BROADCAST, SUPPRESSION

`INFERDISPATCHSTRATEGY` is a seven-rung ladder (`js/actors/actorcore.js:592-627`; `docs/DEV-ACTORS-CORE.md:111-121`):

1. response type → mailbox, unbatched (`:600-602`);
2. poller recipient (`POLLERRECIPIENTS`, ships `{BLOCKCOMPILER: true}`) → mailbox, unbatched (`:603-605`);
3. broadcast recipient (`BROADCASTRECIPIENTS`, ships `{BROADCAST: true}`) → broadcast (`:606-608`);
4. batchable to a known actor → direct, batched (`:609-612`);
5. known actor → direct, unbatched (`:613`);
6. suppressible type below the verbosity threshold → mailbox, suppressed (`:615-621`);
7. batchable to a non-actor → mailbox, batched (`:623-625`); fallback → mailbox, unbatched (`:626`).

Batching: `ENQUEUEBATCH` arms one timer per `RECIPIENT \u0000 TYPE` key and `FLUSHBATCH` flattens to
`{TYPE, SENDER, TAG, ITEMS}` (`js/actors/actorcore.js:699-740`; `docs/DEV-ACTORS-CORE.md:93`). Suppression
resolves the tag without delivering (`js/actors/actorcore.js:615-621`). The threshold compares against
`getverbosity(blockcompilerstate)` and degrades to not-suppressed when either helper is missing
(`js/actors/actorcore.js:617-619`, `docs/DEV-KERNEL.md:230-268`).

## 6 HANDLERS AND AFTER-HOOKS

- `INVOKEHANDLER` returns `{matched:false, result:undefined}` for a non-object message, a missing `TYPE`, or an
  unhandled type, and never throws for a message it does not know (`js/actors/mailactor.js:141-151`).
- The invoker runs the after-hook list: `REGISTERACTORAFTERHOOK` / `GETACTORAFTERHOOKS` / `DISPATCHAFTERHOOKS`
  (`js/actors/actorcore.js:51-84`; `docs/DEV-ACTORS-CORE.md:86,150`). `DISPATCHAFTERHOOKS` swallows hook throws
  and keeps the last non-undefined env (`js/actors/actorcore.js:76-83`).
- Trigger registry: `CREATETRIGGERREGISTRY`, `REGISTERTRIGGER`, `UNREGISTERTRIGGER`, `REVALIDATEALL`,
  `GETTRIGGERMAP` (`js/actors/actorcore.js:240-284`; `docs/DEV-ACTORS-CORE.md:88`).
- A recipient with a registered dispatch behaviour but no registered ifaces is refused at the first send
  `[MAILACTOR] no-interface-for-recipient: ...` (`js/actors/mailactor.js:564-567`).

## 7 ACTOR STATE AND ENV SLICES

- `ACTORSTATESREF.current` is the state map; `REGISTERACTORSTATE` first registration wins, `GETACTORSTATE`
  returns `undefined` when unregistered, `SETACTORSTATE` copies-on-write into a frozen box
  (`js/actors/actorcore.js:49,86-115`).
- `DISPATCHTOACTOR` defaults a missing state to `{}` and returns the unprojected resolved value while publishing
  the projection (`js/actors/actorcore.js:174-187`; `docs/DEV-ACTORS-CORE.md:111`).
- Slices: an actor owns a named slice and publishes changes to `WORLDMAPACTOR` with `UPDATE [{PATH, VALUE}]`
  (e.g. `js/actors/hypervisoractor.js:464-466`, `js/actors/executionactor.js:273-278`;
  `docs/DEV-ACTORS-CORE.md:222,432`).
- `WORLDMAPACTOR` owns the env: `REGISTERACTORSTATE('WORLDMAPACTOR', {})` (`js/actors/worldmapactor.js:228`);
  `UPDATE` applies `[{PATH, VALUE}]` through `SETINPATH` (`:104-106,154-166`).

## 8 THE MESSAGE CATALOG

Owned rows from the manifest (`js/bootloader.js`): WORLDMAPACTOR 5 types (`:126`), APIACTOR 2 (`:131`),
DEBUGACTOR 6 (`:136`), EXECUTIONACTOR 16 (`:147-149`), RENDERACTOR 73 entries / 72 distinct (`:251-270`,
`GETLAYOUT` twice at `:255`, `:269`), HYPERVISORACTOR 21 (`:458-466`). As counted in
`docs/DEV-ACTORS-CORE.md:31-40`: WORLDMAPACTOR UPDATE, UPDATEFN, OBSERVE, UNOBSERVE, GETWORLDMAP; APIACTOR API,
FETCH; DEBUGACTOR INITOVERLAY, SHOW, HIDE, RECOVER, PING, LOGLINE; EXECUTIONACTOR PIPELINELOADED, ENVUPDATED,
GETSTATUS, EXECUTEELEMENT, AWAITTASK, GETTASKS, GETTASKSTATUS, CANCELTASK, STOPTASK, CCCABORT, CCCCONTINUE,
CCCRETRY, TASKSETTLED, RECOVER, REGISTERPIPELINE, PING; HYPERVISORACTOR LOAD, SAVE, GETENV, SETENV,
GETLATESTENV, GETRENDERHTML, SETRENDERHTML, GETEXECUTIONSTACK, SETEXECUTIONSTACK, GETROUTE, SETROUTE,
GETACTIVEPIPELINES, REGISTERPIPELINE, UNREGISTERPIPELINE, SETPROGRAM, GETPROGRAM, MARKBOOT, EVENTTRIGGERED,
PING, RECOVER, ACTIVATEACTORS.

Borrowed types: PING (`js/actors/mailactor.js:4`, used by debug/execution/hypervisor/render), RECOVER
(`js/actors/debugactor.js:15`, used by execution/hypervisor), GETENV and REGISTERPIPELINE
(`js/actors/worldmapactor.js:14-16`, `js/actors/executionactor.js:68-72`, borrowed by the hypervisor)
(`docs/DEV-ACTORS-CORE.md:195,389,415`). Registered outside their owner's `types` array:
`GETLOGS` on DEBUGACTOR (`js/actors/debugactor.js:16,456-457`) and `GETENV` on WORLDMAPACTOR
(`js/actors/worldmapactor.js:14-16,213-214`) (`docs/DEV-ACTORS-CORE.md:40,324,362`). Base mail types: PING,
RESPONSE, SEND, ACK (`js/actors/mailactor.js:4-21`). DB types: STORE, RESTORE, LIST, DELETE plus DBRESULT as
response (`js/actors/dbactor.js:1-20`). EXECUTION reply type TASKRESULT is reply-only
(`js/actors/executionactor.js:73,122-124`; `docs/DEV-ACTORS-CORE.md:216`). RENDERACTOR's 72 distinct types are
enumerated at `docs/DEV-ACTORS-RENDER.md:19-25` and `js/bootloader.js:251-270`.

## 9 CROSS-REFERENCES

Per-file detail: `DEV-ACTORS-CORE.md` (actor substrate, mail, execution, db, api, debug, worldmap, hypervisor),
`DEV-ACTORS-RENDER.md` (render actor members), `DEV-DOMAINS.md` (`messagetypes.js` / `messageregistry.js`
sections), `DEV-KERNEL.md` (`factory/mailboxconfig.js` section), `DEV-DECLARATION.md`
(`factory/pipelineorchestration.js` section). This document owns the model, the vocabulary and the catalogue.
