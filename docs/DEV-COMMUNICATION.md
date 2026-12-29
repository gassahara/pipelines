# DEV-COMMUNICATION — the actor message system

Audience: the framework developer who follows a message from sender to handler, adds a message type, or audits
the consumer registry. This document owns the cross-file communication model; the per-file
Surface/Workings/Contract/Arguments detail stays in `DEV-ACTORS-CORE.md`, `DEV-ACTORS-RENDER.md`,
`DEV-DOMAINS.md`, `DEV-KERNEL.md` (`js/core.js`, `js/parser.js`), and `DEV-DECLARATION.md` (orchestration).
See `docs/FILEMAP.md` for the consolidated file layout (`js/core.js`, `js/actors/mailactor.js`,
`js/actors/runtimeactors.js`, `js/actors/drawing.js`, etc.).

## 1 THE MODEL

One path, in order:

1. A sender builds a payload and calls `SENDINSTRUCTION` (`js/actors/mailactor.js`).
2. Defaults: `TAG = GENERATETAG()`, `SENDER = 'system'`, `WAITMODE = RESPONSESPEC ? 'mailbox' : 'promise'`.
3. Type resolution: `MAILACTORRESOLVETYPE(ACTORNAME, TYPE)` takes a type name string and returns the registered
   type value or `null`; `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` accepts a type value or a registered string
   and returns `{ TYPE: name, PAYLOAD }`; a string that resolves to nothing throws `[SENDINSTRUCTION] unknown
   message type:`.
4. The envelope is flattened to `{TYPE, SENDER, TAG, RECIPIENT, WAITMODE}` plus payload minus the seven reserved
   keys, plus `RESPONSESPEC` and `CONTEXT` when given.
5. `SENDINSTRUCTION` validates via `MAILPARSE(TYPEVALUE, FLATMESSAGE)` (`js/core.js`); `MAILACTORVALIDATE(RECIPIENT, MESSAGE)`
   (in `js/actors/mailactor.js`) also delegates nested/array checks to `MAILPARSE` after envelope/undeclared/reply-only
   checks and returns `{valid, error, type, recipient, reason, received, missing, undeclared, replyonly, expected, path,
   expectedkind}` with `reason` in `NOT_AN_OBJECT`, `MISSING_TYPE`, `UNKNOWN_TYPE`, `UNDECLARED`, `REPLY_ONLY`,
   `MISSING`, `KIND`. A recipient with a dispatch behaviour but no registered interfaces is refused
   (`[MAILACTOR] no-interface-for-recipient`).
6. `INFERDISPATCHSTRATEGY(RECIPIENT, TYPE, …)` picks a route (`js/core.js`).
7. The route delivers: suppressed → resolve(tag); batch → `ENQUEUEBATCH`; broadcast → `DISPATCHBROADCAST`; direct
   → `DISPATCHTOACTOR`; otherwise store as `mail:unopened:<TAG>` (`js/actors/mailactor.js`).
8. A behaviour returns a value; `DISPATCHTOACTOR` projects it to `{ENV, RESPONSE}`, publishes state, runs the
   installer, and sends the response to `SENDER` under `TAG` (`js/core.js`).
9. Reply is `SENDRESPONSE` (`js/actors/mailactor.js`).

## 2 ACTORS AND CONSUMERS

- An actor is a name in `ACTORREGISTRYBLOCK.CONSUMERS` (read via `GETACTORCONSUMER`) whose behaviour is a function
  of `(ENV, MESSAGE)` (`js/core.js`; `docs/DEV-ACTORS-CORE.md`).
- `GETACTORCONSUMER` is consulted by `SENDINSTRUCTION` and `FLUSHBATCH` (`js/actors/mailactor.js`, `js/core.js`).
- `REGISTERACTORMESSAGE(ACTORNAME, TYPEVALUE, HANDLER)` records the handler (`js/actors/mailactor.js`);
  `RESOLVEHANDLER(ACTORNAME, TYPE)` looks it up.
- `ACTORTYPEBOUND(ACTORNAME, TYPE)` checks whether an actor has a bound handler for a type.
- Vocabulary (`docs/DEV-ACTORS-CORE.md`): actor; handler; `(owner,type)`; envelope; tag; mailbox; batch
  window; suppression; poller; broadcast; trigger.

## 3 MESSAGE TYPES AND REGISTRY

- A message type is a value built by `messagetype(NAME, SPEC)` carrying `typename`, `iface`, `structure`,
  `validate`, `produce` and `project`; the envelope key list `MESSAGEENVELOPEKEYS` lives in `js/core.js` and
  `MAILACTORENVELOPEKEYS` aliases it (`js/actors/mailactor.js`).
- A spec is `{kind, optional, replyonly, defaultvalue}`; the seven kinds are fixed by `messagetypevalidkinds` (`js/core.js`).
- `MAILPARSE(TYPEVALUE, SOURCE)` (`js/core.js`) is the parser over a type value: it returns `{ok:true, value, error:null}` or
  `{ok:false, value:null, error:{reason, path, expected, received}}` with reasons `UNKNOWN_TYPE`, `NOT_AN_OBJECT`,
  `MISSING`, `REPLY_ONLY`, `KIND`, `UNDECLARED`; `MAILPARSEFAIL(REASON, PATH, EXPECTED, RECEIVED)` constructs the
  failure record.
- `MAILACTORINTERFACES(OWNER)` returns the owner's interface map; `MAILACTORRESOLVETYPE(OWNER, TYPE)` takes the type
  name string; `MAILACTORBUILD` accepts a type value or a registered name; `MAILACTORVALIDATE(OWNER, MESSAGE)` is the
  12-key wrapper documented in §1.
- `REGISTERMESSAGETYPE` (`js/core.js`) is copy-on-write and refuses a conflicting re-registration.
- `MESSAGETYPESBLOCK` (`js/core.js`) holds the dynamic type registry (`GETMESSAGETYPE`, `MESSAGETYPEEXISTS`).

## 4 ENVELOPE, TAG, EXPECTATION

- Envelope fields are the frozen `MESSAGEENVELOPEKEYS` list (`js/core.js`): `TYPE, SENDER, TAG, RECIPIENT,
  WAITMODE, RESPONSESPEC, CONTEXT`, and `MAILACTORENVELOPEKEYS` aliases it.
- `GENERATETAG()` mints `'TAG' + Date.now() + <8 base36 chars>` (`js/actors/mailactor.js`).
- `EXTRACTPAYLOAD` projects onto the type's interface and strips the seven envelope keys; an unknown type yields `{}`.
- `INVOKEHANDLER` (`js/actors/mailactor.js`) resolves, extracts, validates via `MAILPARSE(TYPEVALUE, ARGS)` (returning
  `{ matched: true, result: { RESPONSE: { ERROR: 'message parse failed', DIAGNOSTIC: PARSED.error } }, parsefailed: true }`
  on failure), calls `HANDLER(ENV, ARGS)` and runs the after-hooks.
- Expectations: one record per tag, `PENDING` with a timer against `expectationtimeout`; a timeout rejects with
  `diagnostic.KIND = 'mailbox-wait-timeout'`.
- The mailbox is the store queue: an unclaimed envelope is written to `mail:unopened:<TAG>`; the poller
  self-reschedules against `pollinterval` and drains `mail:unopened:*` serially.

## 5 ROUTING, BATCHING, BROADCAST, SUPPRESSION

`INFERDISPATCHSTRATEGY` is a seven-rung ladder (`js/core.js`; `docs/DEV-ACTORS-CORE.md`):

1. response type → mailbox, unbatched;
2. poller recipient (`GETPOLLERRECIPIENTS()`, ships `{BLOCKCOMPILER: true}`) → mailbox, unbatched;
3. broadcast recipient (`GETBROADCASTRECIPIENTS()`, ships `{BROADCAST: true}`) → broadcast;
4. batchable to a known actor → direct, batched;
5. known actor → direct, unbatched;
6. suppressible type below the verbosity threshold → mailbox, suppressed;
7. batchable to a non-actor → mailbox, batched; fallback → mailbox, unbatched.

Batching: `ENQUEUEBATCH` arms one timer per `RECIPIENT \u0000 TYPE` key and `FLUSHBATCH` flattens to
`{TYPE, SENDER, TAG, ITEMS}` (`js/core.js`). Suppression resolves the tag without delivering. The threshold
compares against `getverbosity(DISPATCHBLOCK.VERBOSITY)` and degrades to not-suppressed when either helper is missing.

## 6 HANDLERS AND AFTER-HOOKS

- `INVOKEHANDLER` returns `{matched:false, result:undefined}` for a non-object message, a missing `TYPE`, or an
  unhandled type, and never throws for a message it does not know (`js/actors/mailactor.js`).
- The invoker runs the after-hook list: `REGISTERACTORAFTERHOOK` / `GETACTORAFTERHOOKS` / `DISPATCHAFTERHOOKS`
  (`js/core.js`). `DISPATCHAFTERHOOKS` swallows hook throws and keeps the last non-undefined env.
- Trigger registry: `CREATETRIGGERREGISTRY`, `REGISTERTRIGGER`, `UNREGISTERTRIGGER`, `GETTRIGGERMAP` (`js/core.js`).
- A recipient with a registered dispatch behaviour but no registered ifaces is refused at the first send
  `[MAILACTOR] no-interface-for-recipient: ...` (`js/actors/mailactor.js`).

## 7 ACTOR STATE AND ENV SLICES

- `WORLDMAPBLOCK.current.ACTOR` is the state map; `REGISTERACTORSTATE` first registration wins, `GETACTORSTATE`
  returns `undefined` when unregistered, `SETACTORSTATE` copies-on-write into a frozen map (`js/core.js`).
- `DISPATCHTOACTOR` defaults a missing state to `{}` and returns the unprojected resolved value while publishing
  the projection (`js/core.js`).
- Slices: an actor owns a named slice and publishes changes to `WORLDMAPACTOR` with `UPDATE [{PATH, VALUE}]`
  (e.g. `HYPERVISORACTOR` in `js/actors/drawing.js`, `EXECUTIONACTOR` in `js/actors/runtimeactors.js`).
- `WORLDMAPACTOR` owns the env: `REGISTERACTORSTATE('WORLDMAPACTOR', {})` (`js/actors/runtimeactors.js`);
  `UPDATE` applies `[{PATH, VALUE}]` through `SETINPATH`.

## 8 THE MESSAGE CATALOG

Eleven actors are registered via `REGISTERACTORMESSAGE` (`docs/FILEMAP.md` §5):
`WORLDMAPACTOR` (`js/actors/runtimeactors.js`), `APIACTOR` (`js/actors/runtimeactors.js`), `DEBUGACTOR`
(`js/actors/runtimeactors.js`), `EXECUTIONACTOR` (`js/actors/runtimeactors.js`), `HYPERVISORACTOR`
(`js/actors/drawing.js`), `CARDACTOR` (`js/actors/drawing.js`), `RENDERACTOR` (`js/actors/renderactors.js`,
`renderactorhandlers.js`, `composition.js`), `STYLERACTOR` (`js/actors/renderactorhandlers.js`, `layoutengine.js`),
`LAYOUTACTOR` (`js/actors/layoutengine.js`, `layoutrules.js`, `renderactor.js`), `EVENTACTOR`
(`js/actors/renderactors.js`), and `BROADCAST`. `DBACTOR` is reached via `sendandawait('DBACTOR', ...)` in
`js/actors/mailactor.js` (`CONSOLIDATEGRAPH`, `RESTOREGRAPH`, `PAIRSTORE`, `STOREPAIR`, `PAIRIDENTITY`).

## 9 CROSS-REFERENCES

Per-file detail: `DEV-ACTORS-CORE.md` (core actor substrate, mail/db, worldmap, api, debug, execution),
`DEV-ACTORS-RENDER.md` (render, styler, layout, event, card, hypervisor, and composition handlers),
`DEV-DOMAINS.md` (`js/core.js` message types and domain vocabularies), `DEV-KERNEL.md` (`js/core.js` and
`js/parser.js` mailbox config), `DEV-DECLARATION.md` (`js/parser.js` orchestration). This document owns the model
and the vocabulary.
