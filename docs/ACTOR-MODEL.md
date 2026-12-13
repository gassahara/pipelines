# ACTOR-MODEL

> Project: **FRAMEWORK**
> Dispatch, mailbox, broadcast, event-stage isolation, cancellation.

Sources: `./js/actors/actorcore.js`, `./js/actors/mailactor.js`,
`./js/actors/hypervisoractor.js`,
`./js/factory/pipelineorchestration.js`.

## 1. Actors

An actor has state (`GETACTORSTATE`/`SETACTORSTATE`), a dispatch
behaviour (`REGISTERDISPATCH`), a consumer table (`ACTORCONSUMERS`), and
per-message-type handlers (`REGISTERACTORMESSAGE`).

## 2. Message envelope

    { TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC?, CONTEXT? }

`TAG` is from `GENERATETAG()`. `WAITMODE` is `'mailbox'` or `'promise'`,
defaulted from `RESPONSESPEC` — `mailbox` when a response is expected,
`promise` otherwise. `direct` is not a wait mode; it names a route (§3).

## 3. `SENDINSTRUCTION` routing

`INFERDISPATCHSTRATEGY` selects:

- **mailbox** — response types, poller recipients, fallback;
- **broadcast** — registered broadcasters;
- **direct** — actors with a dispatch behaviour (with optional batching).
  `direct` is a route name, not a value of `WAITMODE`: a message routed
  directly still carries `WAITMODE: 'mailbox' | 'promise'`.

Direct: `DISPATCHTOACTOR(NAME, CONSUMER, MESSAGE, INSTALLER)`. Broadcast:
`DISPATCHBROADCAST(MESSAGE)` iterates subscribers. Mailbox: writes the
flat message under `mail:unopened:<TAG>`; MAILACTOR reads, delivers, and
moves it to `mail:opened:<TAG>`.

## 4. Message-type ifaces

Types are values produced by `messagetype(NAME, SPEC)` and registered via
`REGISTERMESSAGETYPE(TYPEVALUE)`. `SENDINSTRUCTION` validates payloads
against the recipient's registered ifaces.

## 5. Event-stage isolation

`HYPERVISORBEHAVIOREVENTTRIGGERED(ENV, ARGS)`:

1. Reads `ARGS.ENV` (captured at registration).
2. **Clones** it into `ISOLATEDENV`.
3. Invokes `orchestratestage(ARGS.STAGE, …, ISOLATEDENV, …)`.
4. Publishes a fresh `NEXTENV` from the resolved result.

**Contract.** Each event runs on its own env. Concurrent events do not
race. The env captured at registration is not mutated.

## 6. Cancellation semantics

Each stage constructs a local `stagetoken = { CANCELLED: false }`. On
stage-element failure, `stagetoken.CANCELLED = true`; the stage
rejects. **There is no global active-cancellation slot.** The framework
has no notion of a single active stage; `GENERATETAG` gives per-message
identity; `DISPATCHTOACTOR` treats each dispatch independently.

### 6b. After-hook contract

Each dispatch ends by running the actor's after-hooks:
`DISPATCHAFTERHOOKS(ACTORNAME, ENV, MESSAGE, OUT)`, where `OUT` is the
projected `{ ENV, RESPONSE }`.

- Hooks run **after** the env is published and the response is sent, so they
  observe the dispatch, they do not shape it.
- A hook that throws is caught and swallowed; a broken hook cannot fail the
  dispatch it watches.
- A hook sees the message as sent. Nothing a hook writes can change the
  envelope another handler receives.
- **Thenable clause.** A behaviour may return a thenable. The kernel resolves it
  (`Promise.resolve(BEHAVIOR(...))`) before projecting and publishing, so a
  rejected thenable rejects the dispatch and the after-hooks do not run.
- When `WAITMODE` is `'promise'`, `DISPATCHRESPOND` and `DISPATCHINSTALL` both
  return early: no response envelope is sent and the installer is not run.

## 7. Invariants

- I-1. Each message has a unique `TAG`.
- I-2. Each event runs on its own env.
- I-3. Cancellation is per-stage; no global slot exists.
