# READ_G2 — core actor files (js/actors/)

Read-only structural pass. All six files read end to end (offset paging to `total_lines`).
No region of any listed file was skipped. No source file was modified.
Conventions in this tree: browser-only JS, flat globals, no modules, no regex literals anywhere.

| file | total_lines |
|---|---|
| js/actors/actorcore.js | 811 |
| js/actors/apiactor.js | 197 |
| js/actors/dbactor.js | 450 |
| js/actors/debugactor.js | 510 |
| js/actors/executionactor.js | 687 |
| js/actors/hypervisoractor.js | 480 |

---

## 1. js/actors/actorcore.js — 811 lines

### Concern
The actor *runtime kernel*: state envelope publication, dispatch pipeline (project/publish/install/respond),
immutable registries (surfaces, dispatch behaviors, triggers, GC object table, CCC handlers, recipient/type sets,
batch buffers), the message validator factory, and the actor-handle façade (SUBMIT/EXPECT/GETACTIONRESULT).
**MULTI** — it is one file but at least eight separable concerns:

- kernel state + surface/dispatch registration — 1–47
- immutable state cell + dispatch pipeline — 49–163
- actor registry / render-actor slot / ping helper — 167–201
- trigger registry (CRUD) — 205–249
- message validator factory — 253–279
- garbage-collector object table (status/counters/collection) — 283–371
- actor handle façade (SUBMIT/EXPECT/GETACTIONRESULT) — 375–440
- configuration registries: script load timeout, poller/broadcast recipients, suppressible/batchable types,
  batch windows, verbosity thresholds — 463–625
- dispatch strategy inference — 629–664
- response-type registry — 673–698
- CCC token registry + notify — 714–749
- batching (buffer, flush, flush-all) — 755–807

### Top-level declarations

| name | kind | params | lines | body size |
|---|---|---|---|---|
| ACTORCONSUMERS | var (object) | – | 1 | 1 |
| ACTORSURFACEREGISTRY | var (object) | – | 2 | 1 |
| AGGREGATEBEHAVIOR | var (object) | – | 3 | 1 |
| REGISTERACTORSURFACE | function | ACTORNAME, SURFACE | 5–8 | 4 |
| REGISTERDISPATCH | function | ACTORNAME, BEHAVIOR | 10–25 | 16 |
| GETACTORSURFACE | function | ACTORNAME | 27–29 | 3 |
| GETAGGREGATEBEHAVIOR | function | ACTORNAME | 31–33 | 3 |
| REGISTERACTORHANDLER | function | ACTORNAME, TYPE, HANDLER | 35–47 | 13 |
| ACTORSTATESREF | var (cell) | – | 49 | 1 |
| REGISTERACTORSTATE | function | ACTORNAME, INITIAL | 51–64 | 14 |
| GETACTORSTATE | function | ACTORNAME | 66–71 | 6 |
| SETACTORSTATE | function | ACTORNAME, ENV | 73–80 | 8 |
| ENSUREENVSLICE | function | ENV, SLICENAME, INITFN | 84–92 | 9 |
| DISPATCHPROJECT | function | VALUE, MESSAGE, ACTORNAME | 94–107 | 14 |
| DISPATCHPUBLISH | function | ACTORNAME, ENV | 109–113 | 5 |
| DISPATCHRESPOND | function | MESSAGE, RESPONSE, ACTORNAME | 115–130 | 16 |
| DISPATCHINSTALL | function | INSTALLER, MESSAGE | 132–137 | 6 |
| DISPATCHTOACTOR | function | ACTORNAME, BEHAVIOR, MESSAGE, INSTALLER | 139–152 | 14 |
| DISPATCHIMMUTABLE | function | ACTORNAME, BEHAVIOR, MESSAGE | 154–163 | 10 |
| ACTORREGISTRYREF | var (cell) | – | 167 | 1 |
| CREATEACTORREGISTRY | function | – | 169–171 | 3 |
| GETACTORREGISTRY | function | – | 173–175 | 3 |
| SETRENDERACTOR | function | REGISTRY, ACTOR | 177–187 | 11 |
| GETRENDERACTOR | function | REGISTRY | 189–192 | 4 |
| PINGACTOR | function | ACTORNAME, RESPONSESPEC | 194–201 | 8 |
| CREATETRIGGERREGISTRY | function | – | 205–207 | 3 |
| REGISTERTRIGGER | function | REGISTRY, KEY, VALUE | 209–222 | 14 |
| UNREGISTERTRIGGER | function | REGISTRY, KEY | 224–235 | 12 |
| GETTRIGGERMAP | function | REGISTRY | 237–240 | 4 |
| REVALIDATEALL | function | REGISTRY | 242–249 | 8 |
| CREATEMESSAGEVALIDATOR | function | SCHEMA | 253–279 | 27 |
| CREATEGARBAGECOLLECTOR | function | – | 283–285 | 3 |
| REGISTEROBJECT | function | GC, OBJ | 287–303 | 17 |
| LISTOBJECTS | function | GC | 305–308 | 4 |
| gcfindobject | function | GC, ID | 310–318 | 9 |
| UPDATESTATUS | function | GC, ID, STATUS | 320–330 | 11 |
| INCREMENTSENT | function | GC, ID, N | 332–343 | 12 |
| INCREMENTRECEIVED | function | GC, ID, N | 345–356 | 12 |
| COLLECTENDED | function | GC | 358–371 | 14 |
| CREATEACTORHANDLE | function | ACTORNAME | 375–440 | 66 |
| ├ SUBMIT (nested) | function | ACTION | 383–407 | 25 |
| ├ EXPECT (nested) | function | ID, INTERVAL, TIMEOUT | 409–424 | 16 |
| └ GETACTIONRESULT (nested) | function | ID | 426–432 | 7 |
| SCRIPTLOADTIMEOUTREF | var (cell) | – | 463 | 1 |
| GETSCRIPTLOADTIMEOUT | function | – | 465 | 1 |
| SETSCRIPTLOADTIMEOUT | function | MS | 467–477 | 11 |
| POLLERRECIPIENTSREF | var (cell) | – | 481 | 1 |
| GETPOLLERRECIPIENTS | function | – | 483 | 1 |
| REGISTERPOLLERRECIPIENT | function | NAME | 484–495 | 12 |
| UNREGISTERPOLLERRECIPIENT | function | NAME | 496–504 | 9 |
| BROADCASTRECIPIENTSREF | var (cell) | – | 508 | 1 |
| GETBROADCASTRECIPIENTS | function | – | 510 | 1 |
| REGISTERBROADCASTRECIPIENT | function | NAME | 511–522 | 12 |
| UNREGISTERBROADCASTRECIPIENT | function | NAME | 523–531 | 9 |
| SUPPRESSIBLETYPESREF | var (cell) | – | 535 | 1 |
| GETSUPPRESSIBLETYPES | function | – | 537 | 1 |
| REGISTERSUPPRESSIBLETYPE | function | TYPE | 538–549 | 12 |
| UNREGISTERSUPPRESSIBLETYPE | function | TYPE | 550–558 | 9 |
| BATCHABLETYPESREF | var (cell) | – | 562 | 1 |
| GETBATCHABLETYPES | function | – | 564 | 1 |
| REGISTERBATCHABLETYPE | function | TYPE | 565–576 | 12 |
| UNREGISTERBATCHABLETYPE | function | TYPE | 577–585 | 9 |
| BATCHWINDOWSREF | var (cell) | – | 592 | 1 |
| GETBATCHWINDOWS | function | – | 594 | 1 |
| SETBATCHWINDOW | function | TYPE, MS | 595–608 | 14 |
| VERBOSITYTHRESHOLDREF | var (cell) | – | 612 | 1 |
| GETVERBOSITYTHRESHOLD | function | – | 614 | 1 |
| SETVERBOSITYTHRESHOLD | function | TYPE, LEVEL | 615–625 | 11 |
| INFERDISPATCHSTRATEGY | function | RECIPIENT, TYPE, PAYLOAD, SENDER, TAG, RESPONSESPEC | 629–664 | 36 |
| RESPONSETYPESREF | var (cell) | – | 673 | 1 |
| GETRESPONSETYPES | function | – | 675 | 1 |
| REGISTERRESPONSETYPE | function | TYPE | 677–688 | 12 |
| UNREGISTERRESPONSETYPE | function | TYPE | 690–698 | 9 |
| CCCREGISTRYREF | var (cell) | – | 714 | 1 |
| GETCCCREGISTRY | function | – | 716 | 1 |
| REGISTERCCCHANDLER | function | TOKEN, HANDLER | 718–731 | 14 |
| UNREGISTERCCCHANDLER | function | TOKEN | 733–741 | 9 |
| CCCNOTIFY | function | TOKEN, SIGNAL | 743–749 | 7 |
| BATCHBUFFERS | var (map) | – | 755 | 1 |
| BATCHKEY | function | RECIPIENT, TYPE | 757–759 | 3 |
| ENQUEUEBATCH | function | RECIPIENT, TYPE, MESSAGE, TAG, SENDER, RESPONSESPEC | 761–774 | 14 |
| FLUSHBATCH | function | KEY | 776–796 | 21 |
| FLUSHALLBATCHES | function | – | 798–807 | 10 |

65 top-level functions + 3 nested; 17 top-level vars.

### Near-duplicates inside this file
1. **Boolean-set registry family — five copies**: REGISTERPOLLERRECIPIENT/UNREGISTERPOLLERRECIPIENT (484–495 / 496–504),
   REGISTERBROADCASTRECIPIENT/UNREGISTER (511–522 / 523–531), REGISTERSUPPRESSIBLETYPE/UNREGISTER (538–549 / 550–558),
   REGISTERBATCHABLETYPE/UNREGISTER (565–585), REGISTERRESPONSETYPE/UNREGISTER (677–688 / 690–698).
   Difference: only the `*REF` variable name, the error-tag string (`[REGISTERX]`) and the early-return identity check
   (`CURRENT[NAME] === true` vs `hasOwnProperty`). 10 functions, ~105 lines, one shape.
2. **INCREMENTSENT (332–343) vs INCREMENTRECEIVED (345–356)** — byte-identical except the field name
   `SENTCOUNT`↔`RECEIVEDCOUNT`. Difference: none structurally.
3. **Immutable-expand-freeze idiom** (`var NEXT = {}; Object.keys(CURRENT).forEach(...); XREF.current = Object.freeze(NEXT)`)
   appears 12×: 59–62, 75–78, 88–91, 182–185, 217–220, 229–232, 245–247, 490–493, 500–502, 517–520, 544–546, 571–573.
4. **SETACTORSTATE (73–80) vs SETRENDERACTOR (177–187) vs REGISTERTRIGGER (209–222)** — same "copy map, set key, freeze"
   triple; SETRENDERACTOR hardcodes the key `RENDERACTOR` instead of taking one.
5. **REGISTERTRIGGER (209–222) vs REGISTERCCCHANDLER (718–731)** — identical except CCC variant validates HANDLER is a function.
6. **REVALIDATEALL (242–249)** is a no-op rebuild of the same map (copy → freeze → return); functionally dead.

### Comment inventory
- Comment runs: **0**. `actorcore.js` contains no `//` and no `/* */` anywhere in 811 lines.
- Therefore: no comment run > 3 lines, and no comment marker inside any string/template/regex literal.
- Only documentation signal is the error-tag prefix convention `'[FUNCTIONNAME]'` embedded in thrown Error messages.

### Lifecycle-protocol surface (contract names)
No actor message verbs registered. This file *defines* the registration/dispatch vocabulary every other actor depends on:
- `REGISTERDISPATCH(actorName, behavior)` — 10
- `REGISTERACTORSURFACE(actorName, surface)` — 5
- `REGISTERACTORHANDLER(actorName, type, handler)` — 35
- `REGISTERACTORSTATE` — 51 / `GETACTORSTATE` — 66 / `SETACTORSTATE` — 73
- `DISPATCHTOACTOR` — 139 / `DISPATCHIMMUTABLE` — 154 / `DISPATCHPROJECT` — 94 / `DISPATCHPUBLISH` — 109 /
  `DISPATCHRESPOND` — 115 / `DISPATCHINSTALL` — 132
- action-status verbs emitted by the handle: `'PENDING'` / `'EXECUTED'` / `'FAILED'` (391, 393, 395, 398, 401, 404, 417, 418)
- terminal-status set used by GC: `'EXECUTED'`, `'FAILED'`, `'CANCELLED'`, `'STOPPED'`, `'SETTLED'` (363–365)
- outbound verb it emits itself: `MESSAGETYPES.PING` via PINGACTOR (199)
- `CCCNOTIFY(token, signal)` — 743 (called from DISPATCHRESPOND, 123)
- `SENDRESPONSE(sender, tag, response, actor, responsetype)` — 120
- batch envelope verb shape `{TYPE, SENDER, TAG, ITEMS, RESPONSESPEC}` — FLUSHBATCH 783–789

### Module artefacts / globals
- No `require`, no `module.exports`, no `import`/`export`, no `window.` assignment.
- Top-level globals defined: `ACTORCONSUMERS`, `ACTORSURFACEREGISTRY`, `AGGREGATEBEHAVIOR`, `ACTORSTATESREF`,
  `ACTORREGISTRYREF`, `SCRIPTLOADTIMEOUTREF`, `POLLERRECIPIENTSREF`, `BROADCASTRECIPIENTSREF`,
  `SUPPRESSIBLETYPESREF`, `BATCHABLETYPESREF`, `BATCHWINDOWSREF`, `VERBOSITYTHRESHOLDREF`, `RESPONSETYPESREF`,
  `CCCREGISTRYREF`, `BATCHBUFFERS`, plus all 65 function names.
- Globals *consumed* but not defined here (flat-namespace load-order deps): `SENDINSTRUCTION`, `SENDRESPONSE`,
  `MESSAGETYPES`, `GENERATETAG`, `getverbosity`, `resolvelevel`, `blockcompilerstate` (654), `mailboxresolve` (471),
  `logdebug`, `logwarn`, `logerror`, `trampoline` (used by executionactor, not here).

### Anomalies
- `REGISTERACTORHANDLER` (35–47) ignores its `ACTORNAME` for state and hardcodes `'WORLDMAPACTOR'` at 40 and 45 — every
  actor's handler gets written into the worldmap cell. Almost certainly a bug; also makes the function unusable for a
  second actor.
- `DISPATCHPROJECT(VALUE, MESSAGE, ACTORNAME)` (94) never reads `MESSAGE` or `ACTORNAME`.
- `DISPATCHIMMUTABLE` (154–163) and `GETAGGREGATEBEHAVIOR` / `GETACTORREGISTRY` / `REVALIDATEALL` have no call site in
  this file — likely dead in this file, may be used elsewhere.
- Naming convention violation: `gcfindobject` (310) is the only lowercase-named function in an all-CAPS flat namespace.
- Large blank-line padding: 443–462 (20 blank lines), 588–591, 666–672, 700–713, 751–754, 809–811 — roughly 40 of 811
  lines are pure separator blanks, suggesting deleted regions/section stubs.
- No function exceeds 80 lines (largest: `CREATEACTORHANDLE` 66, `INFERDISPATCHSTRATEGY` 36).
- `EXPECT` polls with `setTimeout` at 50 ms default and no backoff (409–424): O(poll) per waiter, 30 s default timeout.

---

## 2. js/actors/apiactor.js — 197 lines

### Concern
Transport-only HTTP actor: message types `API`/`FETCH` and results `APIRESULT`/`FETCHRESULT`; one core request routine
that builds URL/headers/body for the two topologies (auth front door vs API base), plus the debug-site registration used
to gate verbose logging. **SINGLE** (one concern: HTTP transport for API/FETCH), with one small subordinate: debug
instrumentation plumbing (42–70).

### Top-level declarations

| name | kind | params | lines | body size |
|---|---|---|---|---|
| APITYPE | var (messagetype) | – | 1–8 | 8 |
| FETCHTYPE | var (messagetype) | – | 9–15 | 7 |
| APIRESULTTYPE | var (messagetype) | – | 16 | 1 |
| FETCHRESULTTYPE | var (messagetype) | – | 17 | 1 |
| APIACTORNAMES | function | – | 31–38 | 8 |
| APIDEBUGSITEREF | var (cell) | – | 42 | 1 |
| REGISTERAPIDEBUGSITE | function | id, endpoint | 43–45 | 3 |
| APIDEBUGSITES | function | – | 46–48 | 3 |
| apidebugsites | function | – | 49 | 1 |
| EMITAPIDEBUG | function | ENV, ARGS, PHASE, STATUS, BYTES | 51–70 | 20 |
| APIREQUESTCORE | function | ENV, ARGS, ISTEXTUAL | 72–149 | 78 |
| ├ BUILDNEXTENV (nested) | function | – | 91–96 | 6 |
| APIHANDLER_API | function | ENV, ARGS | 151 | 1 |
| APIHANDLER_FETCH | function | ENV, ARGS | 152 | 1 |
| APIBEHAVIOR | function | ENV, MESSAGE | 157–161 | 5 |
| ENQUEUEAPI | function | ROUTE, METHOD, PAYLOAD, OPTIONS, RESPONSESPEC | 165–174 | 10 |
| ENQUEUEFETCH | function | ENDPOINT, METHOD, PAYLOAD, OPTIONS, RESPONSESPEC | 176–184 | 9 |
| APIHANDLE | var | – | 186 | 1 |
| APIHANDLEINSTANCE | function | – | 188–193 | 6 |
| SUBMIT | function | ACTION | 195 | 1 |
| EXPECT | function | ID, INTERVAL, TIMEOUT | 196 | 1 |
| GETACTIONRESULT | function | ID | 197 | 1 |

15 top-level functions + 1 nested; 6 top-level vars.

### Near-duplicates inside this file
1. **ENQUEUEAPI (165–174) vs ENQUEUEFETCH (176–184)** — same `GENERATETAG()` + `SENDINSTRUCTION('APIACTOR', …)` shape;
   differ only in the verb (`'API'` vs `'FETCH'`), the payload keys (`ROUTE`/`ROUTER` vs `ENDPOINT`) and an extra
   `ROUTER: OPTIONS.ROUTER` field.
2. **APIHANDLER_API (151) vs APIHANDLER_FETCH (152)** — identical thunks, differ only in the `ISTEXTUAL` boolean.
3. **APIDEBUGSITES (46–48) vs apidebugsites (49)** — literal alias; `apidebugsites` is a lowercase duplicate of the
   uppercase function (naming-convention break).
4. **Header construction 102–110** vs the debug gate 74–76: two independent `DEBUGON` reads of the same flag
   (`if (DEBUGON) logdebug(...)`, `if (DEBUGON) EMITAPIDEBUG(...)`), repeated at 138/141/146 — same guard re-tested 5×.
5. **Cross-file copy**: `SUBMIT`/`EXPECT`/`GETACTIONRESULT` (195–197) are byte-identical to debugactor.js 508–510,
   dbactor.js 432–434, executionactor.js 671–673, hypervisoractor.js 466–468. Same three global names redefined in five
   files of one flat namespace — last script loaded wins.
6. **Cross-file copy**: `APIHANDLEINSTANCE` (188–193) is the same lazy-singleton as debugactor.js 503–506,
   dbactor.js 427–430, executionactor.js 666–669, hypervisoractor.js 461–464.

### Comment inventory
- Comment runs: **3**, all single-line `//`, all prose (no code-out markers, no TODOs, no block comments).
  - 115: `// FETCH keeps the external endpoint and the shared origin (D16).`
  - 120: `// API always posts to the auth front door; router/route travel in the flat body (D3/D4).`
  - 135: `// P-8: the actor is transport. The payload carries the credentials; route/router name the hop; nothing here mints or inspects.`
- No run longer than 3 lines. No `//` or `/*` inside any string/template literal. Line 109 contains `'text/plain, */*'`
  — the `*/*` sequence is inside a string, not a comment, and contains no `//`; worth knowing because a naive
  comment-stripper or regex-based scanner would mis-tokenise it. Also line 69 `catch (notifyerr) {  }` has a
  double-space empty block (no comment).

### Lifecycle-protocol surface
- Message verbs *registered as handlers*: `API` (APITYPE, 1–8) → APIHANDLER_API, registered 154; `FETCH` (FETCHTYPE,
  9–15) → APIHANDLER_FETCH, registered 155.
- Response verbs *declared*: `APIRESULT` (16, registered 21, response-type at 24), `FETCHRESULT` (17, registered 22,
  response-type at 25).
- Verbs *dispatched out*: `'API'` (167), `'FETCH'` (178) via SENDINSTRUCTION to `'APIACTOR'`.
- Verbs *dispatched to other actors*: `'LOGLINE'` to `'DEBUGACTOR'` (56), verb name read from `DEBUGACTORNAMES().LOGLINE`.
- Dispatch registration: `REGISTERDISPATCH('APIACTOR', APIBEHAVIOR)` — 163.
- Actor-name contract table: `APIACTORNAMES()` — 31–38.

### Module artefacts / globals
- No `require`/`module.exports`/`import`/`export`, no `window.` assignment.
- Top-level globals: `APITYPE`, `FETCHTYPE`, `APIRESULTTYPE`, `FETCHRESULTTYPE`, `APIDEBUGSITEREF`, `APIHANDLE`, plus all
  function names (`APIACTORNAMES`, `REGISTERAPIDEBUGSITE`, `APIDEBUGSITES`, `apidebugsites`, `EMITAPIDEBUG`,
  `APIREQUESTCORE`, `APIHANDLER_API`, `APIHANDLER_FETCH`, `APIBEHAVIOR`, `ENQUEUEAPI`, `ENQUEUEFETCH`,
  `APIHANDLEINSTANCE`, `SUBMIT`, `EXPECT`, `GETACTIONRESULT`).
- Undeclared globals consumed: `messagetype`, `stringtype`, `optionaltype`, `objecttype`, `REGISTERMESSAGETYPE`,
  `REGISTERRESPONSETYPE`, `REGISTERACTORMESSAGE`, `REGISTERDISPATCH`, `INVOKEHANDLER`, `SENDINSTRUCTION`, `GENERATETAG`,
  `CREATEACTORHANDLE`, `createapiconstants`, `apidebugenabled`, `logdebug`, `logerror`, `DEBUGACTORNAMES`.

### Anomalies
- `APIREQUESTCORE` is 78 lines — the largest function in G2 after debugactor's SHOW handler, and it mixes URL selection,
  header construction, payload rewriting, fetch, parse, error mapping and env publication in one body.
- `REGISTERAPIDEBUGSITE` (43) pushes into a module-level array with no cap and no dedupe — unbounded growth if called
  per request.
- `EMITAPIDEBUG` (51–70) swallows all errors with `catch (notifyerr) { }` (69) — empty catch, no diagnostic.
- `HEADERS['Authorization'] = 'Bearer ' + (ARGS.TOKEN || '')` (103) is always sent even when empty; `body` is
  `undefined` for non-POST (133) while `SENDPAYLOAD` is computed regardless.
- Dead-ish: `APIRESULTTYPE`/`FETCHRESULTTYPE` are declared, registered, and response-typed (16–25) but nothing in this
  file ever constructs a response of those types — the handler returns a plain `{STATUS, DATA}` object (142).
- `FETCH` path throws `'API_BASE_ABSENT'` (117) / `'AUTH_URL_ABSENT'` (122) / `'ROUTER_URL_ABSENT'` (126) /
  `'ROUTE_ABSENT'` (127) as bare string errors — these are unhandled contract names a refactor must preserve.

---

## 3. js/actors/dbactor.js — 450 lines

### Concern
Persistence actor: a key/value store slice with an LRU-ish key cap, localStorage-backed persistence, a total
serializer/deserializer for non-JSON values (functions, DOM, Map/Set, cycles), and a pair-dedup ("DNA") graph
compactor with an optimize/deoptimize round trip. **MULTI** — three distinct sub-concerns:
- store message handlers + dispatch table + thin public API (`DBSTORE`…`DBDELETE`) — 309–419
- localStorage persistence + total value serializer + DNA function reviver — 60–154
- pair-store graph dedup / DNA compaction engine — 158–301
- actor handle + `STARTDBACTOR` façade — 425–450

### Top-level declarations

| name | kind | params | lines | body size |
|---|---|---|---|---|
| STORETYPE | var (messagetype) | – | 1–4 | 4 |
| RESTORETYPE | var (messagetype) | – | 5–7 | 3 |
| LISTTYPE | var (messagetype) | – | 8 | 1 |
| DELETETYPE | var (messagetype) | – | 9–11 | 3 |
| DBRESULTTYPE | var (messagetype) | – | 12 | 1 |
| DBTAGCOUNTER | var | – | 33 | 1 |
| GENERATEDBTAG | function | – | 35–38 | 4 |
| SENDDBINSTRUCTION | function | TYPE, PAYLOAD, RESPONSESPEC | 40–58 | 19 |
| DBVERBOSITYCONSTANTS | var | – | 60 | 1 |
| DBSTATE | var | – | 61 | 1 |
| ROOTKEY | var | – | 63 | 1 |
| MAXKEYS | var | – | 64 | 1 |
| MAXENTRYBYTES | var | – | 65 | 1 |
| GETSTORAGE | function | – | 67–74 | 8 |
| ENSUREDBSLICE | function | ENV | 76–78 | 3 |
| SERIALIZEFORPERSISTENCE | function | VALUE, SEEN, REFMAP | 80–121 | 42 |
| PERSISTATTEMPT | function | STORE, ROOT, STORAGE | 123–126 | 4 |
| PERSIST | function | STORE | 128–133 | 6 |
| DNAREPLACER | function | KEY, VALUE | 137 | 1 |
| DNAREVIVER | function | KEY, VALUE | 139–151 | 13 |
| SERIALIZEDNA | var (fn expr) | DNA | 153 | 1 |
| DESERIALIZEDNA | var (fn expr) | JSONSTR | 154 | 1 |
| PAIRSTORE | var | – | 158 | 1 |
| PAIRCOUNTER | var | – | 159 | 1 |
| PAIRIDENTITY | function | KEY, VALUE | 161–169 | 9 |
| STOREPAIR | function | KEY, VALUE | 171–181 | 11 |
| CONSOLIDATEGRAPH | function | NODE | 183–200 | 18 |
| RESTOREGRAPH | function | NODE | 202–212 | 11 |
| SERIALIZEPAIRSTORE | function | – | 214–218 | 5 |
| DESERIALIZEPAIRSTORE | function | JSONSTR | 220–227 | 8 |
| MEASURELENGTH | function | OBJ | 229 | 1 |
| OPTIMIZESERIALIZEDDNA | function | JSONSTRING | 231–284 | 54 |
| ├ PASSOBJECTPAIRDEDUP (nested) | function | NODE | 236–262 | 27 |
| ├ PASSINNERDEDUP (nested) | function | NODE | 264–272 | 9 |
| └ OPTIMIZECYCLE (nested) | function | CURRENT | 274–279 | 6 |
| DEOPTIMIZESERIALIZEDDNA | function | JSONSTRING | 286–301 | 16 |
| └ RESOLVENODE (nested) | function | NODE | 290–299 | 10 |
| DBBEHAVIORSTORE | function | ENV, MESSAGE | 309–330 | 22 |
| DBBEHAVIORRESTORE | function | ENV, MESSAGE | 332–337 | 6 |
| DBBEHAVIORLIST | function | ENV, MESSAGE | 343–352 | 10 |
| DBBEHAVIORDELETE | function | ENV, MESSAGE | 354–360 | 7 |
| DBBEHAVIORDEFAULT | function | ENV, MESSAGE | 362–365 | 4 |
| DBBEHAVIORDISPATCH | function | ENV, MESSAGE | 372–380 | 9 |
| DBBEHAVIOR | function | ENV, MESSAGE | 382–385 | 4 |
| DBSTORE | function | KEY, VALUE | 393–396 | 4 |
| DBRESTORE | function | KEY | 398–401 | 4 |
| DBLIST | function | – | 403–406 | 4 |
| DBLISTPREFIX | function | PREFIX | 411–414 | 4 |
| DBDELETE | function | KEY | 416–419 | 4 |
| DBACTORHANDLE | var | – | 425 | 1 |
| DBACTORHANDLEINSTANCE | function | – | 427–430 | 4 |
| SUBMIT | function | ACTION | 432 | 1 |
| EXPECT | function | ID, INTERVAL, TIMEOUT | 433 | 1 |
| GETACTIONRESULT | function | ID | 434 | 1 |
| STARTDBACTOR | function | OPTIONS | 440–450 | 11 |

35 top-level functions + 4 nested; 14 top-level vars.

### Near-duplicates inside this file
1. **DBSTORE / DBRESTORE / DBLIST / DBDELETE (393–419)** — four bodies identical to the character except the verb, the
   payload keys and the fallback (`undefined` vs `[]`). `DBLISTPREFIX` (411–414) is `DBLIST` plus a `PREFIX` payload.
2. **CONSOLIDATEGRAPH (183–200) vs nested PASSOBJECTPAIRDEDUP (236–262)** — same algorithm (BRIEFCASE pair-ref, then
   `ELEMENT === 'BLOCK'` pair-ref of every key except `ELEMENTS`, then recurse). Differences: (a) PASSOBJECTPAIRDEDUP
   inlines STOREPAIR's body instead of calling STOREPAIR (duplicated *inside* the duplicate), so the identity/refid
   logic exists twice (172–179 and 243–246, 252–255); (b) PASSOBJECTPAIRDEDUP also accepts lowercase `pairReference`
   (239) where CONSOLIDATEGRAPH only checks `PAIRREFERENCE` (186); (c) CONSOLIDATEGRAPH mutates through recursion but
   never re-walks the BLOCK subtree, PASSOBJECTPAIRDEDUP returns early the same way.
3. **RESTOREGRAPH (202–212) vs nested RESOLVENODE (290–299)** — identical resolver; RESOLVENODE is RESTOREGRAPH minus
   the `null/undefined` head guard and minus the `PAIRSTORE['REF:'+id]` miss-path difference (both return `undefined`
   on miss).
4. **PAIRIDENTITY (161–169) called from STOREPAIR (172)** and again inline at 243/252 — three copies of "normalize then
   look up".
5. **Cross-file copy**: `SERIALIZEFORPERSISTENCE` (80–121) ≈ executionactor.js `SANITIZEFORSTATE` (129–144). Both are
   recursive, `SEEN`-guarded walkers that special-case `HTMLElement`/`Node`/`EventTarget`. Differences: db emits typed
   markers (`{TYPEMARKER:'map'|'set'|'date'|'regExp'|'error'|'ref'|'circular'}`, serializes function *source*) and keeps
   a `REFMAP` for shared-reference identity; execution flattens to `'[Function]'` / `'[DOMNODE]'` / `'[Circular]'`
   strings and has no REFMAP. Same skeleton, two incompatible outputs.
6. **Cross-file copy**: `STARTDBACTOR` (440–450) ≡ executionactor.js `STARTEXECUTIONACTOR` (675–685) ≡
   hypervisoractor.js `STARTHYPERVISORACTOR` (470–480) — three copies, only the actor-name literal differs.
7. **Cross-file copy**: `SUBMIT`/`EXPECT`/`GETACTIONRESULT` (432–434) and `DBACTORHANDLEINSTANCE` (427–430) — same
   five-file duplication noted under apiactor.js.

### Comment inventory
- Comment runs: **0**. No `//`, no `/* */` in 450 lines. No run > 3 lines; no comment marker inside any literal.
- Note: `'\u0000'` appears as a string escape at 168 (PAIRIDENTITY key separator) — escaped, not a comment, and the only
  non-trivial string literal in the file besides `'FRAMEWORKDBACTORMAP'` (63) and the namespace `'FRAMEWORKDBACTORV1'` (129).

### Lifecycle-protocol surface
- Handler verbs registered via the dispatch switch `DBBEHAVIORDISPATCH` (372–380):
  `'STORE'` (374), `'RESTORE'` (375), `'LIST'` (376), `'DELETE'` (377), default → `DBBEHAVIORDEFAULT` (378, logs
  `'UNKNOWN ACTION'`).
- Message types declared: `STORE` (1), `RESTORE` (5), `LIST` (8), `DELETE` (9), result `DBRESULT` (12); registered 14–18;
  `REGISTERRESPONSETYPE('DBRESULT')` — 20.
- Verbs dispatched out: `'STORE'` (394), `'RESTORE'` (399), `'LIST'` (404, 412), `'DELETE'` (417) via
  `SENDDBINSTRUCTION`, all with `{responsetype: 'DBRESULT'}`.
- `REGISTERDISPATCH('DBACTOR', DBBEHAVIOR)` — 387.
- Public façade verbs on `STARTDBACTOR`: `GETSTATE`, `DISPATCH`, `SUBMIT`, `EXPECT`, `GETACTIONRESULT` (445–449).
- Envelope verbs it reads: `WAITMODE: 'promise'` (45), `SENDER: 'DBACTOR'` (44), `TYPE`, `TAG`.

### Module artefacts / globals
- No `require`/`module.exports`/`import`/`export`, no `window.` assignment.
- Top-level globals: `STORETYPE`, `RESTORETYPE`, `LISTTYPE`, `DELETETYPE`, `DBRESULTTYPE`, `DBTAGCOUNTER`,
  `DBVERBOSITYCONSTANTS`, `DBSTATE`, `ROOTKEY`, `MAXKEYS`, `MAXENTRYBYTES`, `SERIALIZEDNA`, `DESERIALIZEDNA`,
  `PAIRSTORE`, `PAIRCOUNTER`, `DBACTORHANDLE`, plus all 35 function names.
- **Mutable module-level state**: `PAIRSTORE` (158, unbounded object, mutated by STOREPAIR/CONSOLIDATEGRAPH/
  DESERIALIZEPAIRSTORE), `PAIRCOUNTER` (159), `DBTAGCOUNTER` (33). Shared across every caller — not per-actor.
- Undeclared globals consumed: `messagetype`, `stringtype`, `anytype`, `REGISTERMESSAGETYPE`, `REGISTERRESPONSETYPE`,
  `REGISTERDISPATCH`, `GETACTORSTATE`, `SETACTORSTATE`, `ENSUREENVSLICE`, `CREATEACTORHANDLE`, `createverbosityconstants`,
  `logdebug`, `logwarn`, `localStorage`/`globalThis.localStorage` (69–70).

### Anomalies
- **`DNAREVIVER` executes stored source**: `new Function('return (' + VALUE.SOURCE + ')')()` at 144 and 147 — persisted
  data becomes executable code on restore. Highest-severity finding in G2.
- `OPTIMIZESERIALIZEDDNA` (231–284) is recursive via `OPTIMIZECYCLE` (274–279) with no depth cap; each cycle
  `JSON.parse(JSON.stringify(...))` a full copy, so cost is O(passes × size) and passes are unbounded until no shrink.
- `DBBEHAVIORSTORE` key eviction (322–326) treats `Object.keys(STORE)[0]` as "oldest" — insertion order assumption, no
  timestamp; and it evicts even when `MAXKEYS` is hit by a re-store of an existing key path only when key is new (323).
- `DBLIST` (403) silently drops the `PREFIX` support that `DBBEHAVIORLIST` (347–350) implements — only `DBLISTPREFIX`
  reaches it.
- `MAXENTRYBYTES = 6 * 1024 * 1024` (65) per entry against a localStorage quota (typically 5 MB total) — the cap is
  larger than the whole store budget.
- `PERSIST` (128) rewrites the *entire* store on every STORE/DELETE (124) — O(store) per write, synchronous.
- `DBSTATE` (61) is constructed from `createverbosityconstants()` at load time; if that factory is missing the whole file
  throws before any handler registers.
- `GETSTORAGE` (67–74) silently returns `null` on failure and every writer then reports `'persist failed'` — the failure
  is indistinguishable from a quota error.
- No function exceeds 80 lines (largest `OPTIMIZESERIALIZEDDNA` 54).

---

## 4. js/actors/debugactor.js — 510 lines

### Concern
The debug/error overlay actor: six message verbs (`INITOVERLAY`, `SHOW`, `HIDE`, `LOGLINE`, `RECOVER`, `GETLOGS`), a
global log ring buffer mirrored to a DOM log viewer, a full-screen overlay built by HTML string concatenation, and three
CCC recovery buttons that dispatch back into `EXECUTIONACTOR`. **MULTI**:
- message types + name table + registrations — 1–48
- log buffering, truncation, debounced slice publishing — 51–86
- overlay DOM construction (BTN / ENSUREOVERLAY / ENSUREDEBUGSLICE / BUILDLOGVIEWERHTML) — 104–186
- handlers (PING/INITOVERLAY/HIDE/SHOW/LOGLINE/RECOVER/GETLOGS) — 192–473
- dispatch + enqueue + handle — 475–510

### Top-level declarations

| name | kind | params | lines | body size |
|---|---|---|---|---|
| INITOVERLAYTYPE | var (messagetype) | – | 1 | 1 |
| SHOWTYPE | var (messagetype) | – | 2–5 | 4 |
| HIDETYPE | var (messagetype) | – | 6 | 1 |
| LOGLINETYPE | var (messagetype) | – | 7–14 | 8 |
| RECOVERTYPE | var (messagetype) | – | 15 | 1 |
| GETLOGSTYPE | var (messagetype) | – | 16 | 1 |
| DEBUGACTORSHOWTYPENAME | function | – | 21 | 1 |
| DEBUGACTORNAMES | function | – | 29–38 | 10 |
| debugactorlogs | function | – | 39 | 1 |
| DEBUGLOGSMAX | var | – | 51 | 1 |
| DEBUGLOGSMIRROR | var | – | 54 | 1 |
| DEBUGLOGDATAMAX | var | – | 55 | 1 |
| DEBUGSLICEUPDATEDEBOUNCE | var | – | 56 | 1 |
| DEBUGSLICEUPDATETIMER | var | – | 57 | 1 |
| DEBUGSLICEUPDATEENV | var | – | 58 | 1 |
| TRUNCATELOGDATA | function | DATA | 60–70 | 11 |
| SCHEDULEDEBUGSLICEUPDATE | function | ENV | 72–86 | 15 |
| GETCTX | function | ERROR, CONT | 88–102 | 15 |
| BTN | function | TEXT, STYLE, ONCLICK | 104–110 | 7 |
| ENSUREOVERLAY | function | DEBUGSLICE | 112–124 | 13 |
| ENSUREDEBUGSLICE | function | ENV | 126–140 | 15 |
| BUILDLOGVIEWERHTML | function | LOGS, FILTER, AUTO | 142–186 | 45 |
| DEBUGBEHAVIORPING | function | ENV, ARGS | 192–195 | 4 |
| DEBUGBEHAVIORINITOVERLAY | function | ENV, ARGS | 197–225 | 29 |
| DEBUGBEHAVIORHIDE | function | ENV, ARGS | 227–244 | 18 |
| DEBUGBEHAVIORSHOW | function | ENV, ARGS | 246–355 | 110 |
| DEBUGBEHAVIORLOGLINE | function | ENV, ARGS | 357–411 | 55 |
| DEBUGBEHAVIORRECOVER | function | ENV, ARGS | 413–438 | 26 |
| DEBUGBEHAVIORGETLOGS | function | ENV, ARGS | 469–473 | 5 |
| DEBUGBEHAVIOR | function | ENV, MESSAGE | 475–479 | 5 |
| ENQUEUEDEBUGPING | function | RESPONSESPEC | 487–490 | 4 |
| ENQUEUEDEBUGRECOVER | function | RESPONSESPEC | 492–495 | 4 |
| DEBUGHANDLE | var | – | 501 | 1 |
| DEBUGHANDLEINSTANCE | function | – | 503–506 | 4 |
| SUBMIT | function | ACTION | 508 | 1 |
| EXPECT | function | ID, INTERVAL, TIMEOUT | 509 | 1 |
| GETACTIONRESULT | function | ID | 510 | 1 |

24 top-level functions; 11 top-level vars.

### Near-duplicates inside this file
1. **ENQUEUEDEBUGPING (487–490) vs ENQUEUEDEBUGRECOVER (492–495)** — identical apart from the verb literal.
2. **Log-panel refresh block** repeated 3× nearly verbatim:
   - 329–331 (filter change) — reset `PANEL.innerHTML = BUILDLOGVIEWERHTML(...)` then `SENDINSTRUCTION('WORLDMAPACTOR','UPDATE', …)`
   - 337–339 (clear click) — same three statements with `[]` as logs
   - 399–405 (LOGLINE tail) + 346–348 — same read of `LOGVIEWERAUTO` and `scrollTop = scrollHeight`
   The `SENDINSTRUCTION('WORLDMAPACTOR','UPDATE', {UPDATES:[{PATH:'DEBUG', VALUE: DEBUGSLICE}]}, GENERATETAG(), 'DEBUGACTOR')`
   line is byte-identical at 220–222, 239–241, 318–320, 331, 339, 349, 430–432 — 7 copies.
3. **The debug-slice default literal** `{OVERLAY:null, CURRENTCONTINUATION:null, OVERLAYVISIBLE:false,
   CCCSTATE:{CURRENTCONTINUATION:null}, GLOBALLISTENERSINSTALLED:false, LOGS:[], LOGFILTER:'all', LOGSMAX:DEBUGLOGSMAX,
   LOGVIEWERAUTO:true}` appears twice: 128–138 (factory) and 416–426 (RECOVER fallback). Same table, two places — a field
   added to one will silently diverge.
4. **ENTRY projection literal** `{LEVEL, MESSAGE, DATA, TIMESTAMP, PREFIX}` appears twice: 366–372 (batch branch) and
   375–381 (single branch) of DEBUGBEHAVIORLOGLINE.
5. **CCC button triple**: the RETRY/CONTINUE/ABORT `BTN(...)` closures at 289–294, 295–300, 303–309 each repeat
   `OVERLAY.style.display='none'; OVERLAY.innerHTML=''; SENDINSTRUCTION('EXECUTIONACTOR', '<VERB>', {PIPELINEID, PATH,
   ELEMENTID, CONTINUATION}, null, 'DEBUGACTOR')` — three copies differing only in verb.
6. **Cross-file copy**: `SUBMIT`/`EXPECT`/`GETACTIONRESULT` (508–510) and `DEBUGHANDLEINSTANCE` (503–506) duplicate the
   same pair in apiactor/dbactor/executionactor/hypervisoractor (see §2).
7. **Cross-file near-copy**: `DEBUGBEHAVIORRECOVER` (413–438) ≈ executionactor.js `EXECUTIONBEHAVIORRECOVER` (466–476) ≈
   hypervisoractor.js `HYPERVISORBEHAVIORRECOVER` (326–341) — all three `DBRESTORE('actor:state:<slice>')` → clone ENV →
   install slice → `WORLDMAPACTOR/UPDATE` → return. Differences: db slice key, the fallback literal, and hypervisor's
   extra `typeof SAVED === 'object'` guard + full `{ENV, RESPONSE}` shape.

### Comment inventory
- Comment runs: **0**. No `//`, no `/* */` in 510 lines. No run > 3 lines.
- No comment marker inside a literal — but the file is dense with CSS-in-string (`style="…"`) and escaped quotes
  (`font-family:\'Courier New\',monospace` at 162 and 280). Any `//`-stripping tool would have to survive these; there
  are no `//` sequences to strip.
- Non-obvious literal: `'…[truncated]'` / `'…'` (63, 69) — non-ASCII ellipsis embedded in log output.

### Lifecycle-protocol surface
- Handler verbs registered (`REGISTERACTORMESSAGE('DEBUGACTOR', …)`):
  `PING` (444, handler DEBUGBEHAVIORPING), `INITOVERLAY` (447), `HIDE` (450), `SHOW` (453), `LOGLINE` (456),
  `RECOVER` (459), `GETLOGS` (462).
- Message types declared: `INITOVERLAY` (1), `SHOW` (2), `HIDE` (6), `LOGLINE` (7), `RECOVER` (15), `GETLOGS` (16);
  registered 41–46. `SETBATCHWINDOW('LOGLINE', 250)` — 48 (this actor *declares* the batch window for its own verb).
- Verbs dispatched to itself: `'SHOW'` from the global `error` listener (208) and from `unhandledrejection` (214);
  `'PING'`/`'RECOVER'` from ENQUEUEDEBUGPING (489) / ENQUEUEDEBUGRECOVER (494).
- Verbs dispatched to others: `'UPDATE'` → `'WORLDMAPACTOR'` (7×, listed above); `'CCCRETRY'` (293), `'CCCCONTINUE'`
  (299), `'CCCABORT'` (308) → `'EXECUTIONACTOR'`.
- `REGISTERDISPATCH('DEBUGACTOR', DEBUGBEHAVIOR)` — 481.
- Log levels it recognises as filter values: `'all'`, `'error'`, `'warn'`, `'info'`, `'debug'` (150–154, 169–172).
- DOM contract ids that handlers look up by string: `debugoverlay` (114,117), `debuglogfilter` (149,323),
  `debuglogautoscroll` (157,325), `debuglogclear` (159,324), `debugloglist` (162,346,403), `debuglogpanel` (279,329,337).

### Module artefacts / globals
- No `require`/`module.exports`/`import`/`export`. `window.` is used, but only `window.addEventListener` (205, 210) —
  **no `window.X =` assignments**; egress is via the DOM (`document.createElement`, `document.getElementById`,
  `document.body.appendChild`).
- Top-level globals: `INITOVERLAYTYPE`, `SHOWTYPE`, `HIDETYPE`, `LOGLINETYPE`, `RECOVERTYPE`, `GETLOGSTYPE`,
  `DEBUGLOGSMAX`, `DEBUGLOGSMIRROR`, `DEBUGLOGDATAMAX`, `DEBUGSLICEUPDATEDEBOUNCE`, `DEBUGSLICEUPDATETIMER`,
  `DEBUGSLICEUPDATEENV`, `DEBUGHANDLE`, plus all 24 function names.
- **`DEBUGLOGSMIRROR` is reassigned by rebinding** (388: `DEBUGLOGSMIRROR = DEBUGLOGSMIRROR.slice(...)`) while
  `debugactorlogs()` (39) closes over the global name — safe only because the read is by global lookup, not captured ref.
- Undeclared globals consumed: `messagetype`, `stringtype`, `objecttype`, `optionaltype`, `numbertype`, `arraytype`,
  `REGISTERMESSAGETYPE`, `REGISTERACTORMESSAGE`, `REGISTERDISPATCH`, `SETBATCHWINDOW`, `INVOKEHANDLER`, `SENDINSTRUCTION`,
  `GENERATETAG`, `CREATEACTORHANDLE`, `ENSUREENVSLICE`, `DBRESTORE`, `formatdebugtrace`, `logdebug`, `loginfo`, `logwarn`,
  `PINGTYPE` (444 — **not declared in this file**).

### Anomalies
- **`DEBUGBEHAVIORSHOW` is 110 lines** (246–355) — the only G2 function over 80. It builds the overlay HTML, inserts the
  assertion table, builds and mounts the log panel, wires three CCC buttons, mutates the debug slice, publishes it, and
  then `setTimeout(…, 100)` late-binds three DOM listeners (322–352). Splitting it is the single biggest structural win
  in this file.
- **`REGISTERACTORMESSAGE('DEBUGACTOR', GETLOGSTYPE, DEBUGBEHAVIORGETLOGS)` (462–463) precedes the declaration of
  `DEBUGBEHAVIORGETLOGS` (469–473)** — legal only via function-declaration hoisting; the registration block otherwise
  sits *after* every handler, so this one is an ordering outlier.
- **HTML injection surface**: `BUILDLOGVIEWERHTML` concatenates `ENTRY.MESSAGE`, `ENTRY.PREFIX`, `ENTRY.TIMESTAMP`-derived
  `TIME` and `JSON.stringify(ENTRY.DATA)` straight into an HTML string assigned to `innerHTML` (176–181, 401). No
  escaping anywhere in the file. Same for the assertion table (266–273) which splices `ROW.desc` and `ROW.values`.
- `PINGTYPE` used at 444 is not declared in this file (and not in actorcore/apiactor/dbactor/execution/hypervisor) — a
  load-order dependency on an unseen declaration, or a latent ReferenceError.
- `DEBUGACTORSHOWTYPENAME()` (21) returns a constant `'SHOW'` and has no caller in this file — dead.
- `GETCTX` (88–102) defaults every field to the literal strings `'UNKNOWNPIPELINE'`, `'UNKNOWNSTAGE'`,
  `'UNKNOWNELEMENT'` while the ABORT fallback at 304 uses lowercase `'unknownpipeline'`, `'unknownstage'`,
  `'unknownelement'` — the same sentinel in two casings, which will not compare equal downstream.
- `DEBUGBEHAVIORINITOVERLAY` installs `window` `error`/`unhandledrejection` listeners and guards with
  `DEBUGSLICE.GLOBALLISTENERSINSTALLED` (203–217), but that flag lives in the ENV slice — if the slice is replaced by
  RECOVER, listeners are re-installed and leak.
- The log cap is enforced twice against two different caps: `DEBUGLOGSMIRROR` against `DEBUGLOGSMAX` (387–389) and
  `DEBUGSLICE.LOGS` against `DEBUGSLICE.LOGSMAX` (391–394); `BUILDLOGVIEWERHTML` then independently slices to the last
  200 (145) which shadows `LOGSMAX`.
- `TRUNCATELOGDATA` (60–70) upper-bounds DATA at 2048 chars (55) but the mirror entry keeps the truncated object, so the
  original is lost on the way in — no way to see full data later.

---

## 5. js/actors/executionactor.js — 687 lines

### Concern
Execution actor: the task lifecycle machine. It owns pipeline records, task records with settle-signals, task history
compaction into a `TASKINDEX`, cancellation/stop propagation to children and consumers, the element executor bridge, and
the CCC (abort/continue/retry) recovery verbs. **MULTI**:
- message types + name table + registrations — 1–124
- state shaping / sanitizer / task-id generation — 127–155
- task records: make, settle-check, sweep-to-index, trim, cancel, stop — 157–264
- behavior handlers (16 verbs) — 284–491
- enqueue helpers (14 one-liners) — 644–658
- handle + START façade — 664–687
- executor bridge + settle — 566–638

### Top-level declarations

| name | kind | params | lines | body size |
|---|---|---|---|---|
| PIPELINELOADEDTYPE | var (messagetype) | – | 1–4 | 4 |
| ENVUPDATEDTYPE | var (messagetype) | – | 5–8 | 4 |
| GETSTATUSTYPE | var (messagetype) | – | 9–11 | 3 |
| EXECUTEELEMENTTYPE | var (messagetype) | – | 12–25 | 14 |
| AWAITTASKTYPE | var (messagetype) | – | 26–28 | 3 |
| GETTASKSTYPE | var (messagetype) | – | 29–34 | 6 |
| GETTASKSTATUSTYPE | var (messagetype) | – | 35–37 | 3 |
| CANCELTASKTYPE | var (messagetype) | – | 38–40 | 3 |
| STOPTASKTYPE | var (messagetype) | – | 41–43 | 3 |
| CCCABORTTYPE | var (messagetype) | – | 44–49 | 6 |
| CCCCONTINUETYPE | var (messagetype) | – | 50–55 | 6 |
| CCCRETRYTYPE | var (messagetype) | – | 56–61 | 6 |
| TASKSETTLEDTYPE | var (messagetype) | – | 62–67 | 6 |
| REGISTERPIPELINETYPE | var (messagetype) | – | 68–72 | 5 |
| TASKRESULTTYPE | var (messagetype) | – | 73 | 1 |
| EXECUTIONACTORSUBMISSIONTYPES | function | – | 78–80 | 3 |
| EXECUTIONACTORNAMES | function | – | 88–106 | 19 |
| TASKHISTORYMAX | var | – | 127 | 1 |
| SANITIZEFORSTATE | function | VALUE, SEEN | 129–144 | 16 |
| ENSUREEXECUTIONSLICE | function | ENV | 146–150 | 5 |
| NEXTTASKID | function | EXECSLICE | 152–155 | 4 |
| ISSETTLED | function | TASK | 157–164 | 8 |
| SWEEPSETTLEDTASKS | function | EXECSLICE | 166–181 | 16 |
| REMOVETASKFROMHISTORY | function | EXECSLICE, TASKID | 183–190 | 8 |
| TRIMTASKORDER | function | EXECSLICE | 192–200 | 9 |
| MAKETASK | function | EXECSLICE, DESCRIPTOR | 202–231 | 30 |
| CANCELTASK | function | EXECSLICE, TASKID | 233–248 | 16 |
| STOPTASK | function | EXECSLICE, TASKID | 250–264 | 15 |
| ENSUREPIPELINE | function | EXECSLICE, PIPELINEID | 266–271 | 6 |
| SENDEXECUTIONUPDATE | function | EXECSLICE | 273–278 | 6 |
| EXECUTIONBEHAVIORPIPELINELOADED | function | ENV, ARGS | 284–293 | 10 |
| EXECUTIONBEHAVIORENVUPDATED | function | ENV, ARGS | 295–302 | 8 |
| EXECUTIONBEHAVIORGETSTATUS | function | ENV, ARGS | 304–309 | 6 |
| EXECUTIONBEHAVIOREXECUTEELEMENT | function | ENV, ARGS | 311–327 | 17 |
| EXECUTIONBEHAVIORAWAITTASK | function | ENV, ARGS | 329–362 | 34 |
| EXECUTIONBEHAVIORGETTASKS | function | ENV, ARGS | 364–385 | 22 |
| EXECUTIONBEHAVIORGETTASKSTATUS | function | ENV, ARGS | 387–394 | 8 |
| EXECUTIONBEHAVIORCANCELTASK | function | ENV, ARGS | 396–402 | 7 |
| EXECUTIONBEHAVIORSTOPTASK | function | ENV, ARGS | 404–410 | 7 |
| EXECUTIONBEHAVIORCCCCONTINUE | function | ENV, ARGS | 412–415 | 4 |
| EXECUTIONBEHAVIORCCCRETRY | function | ENV, ARGS | 417–434 | 18 |
| EXECUTIONBEHAVIORCCCABORT | function | ENV, ARGS | 436–445 | 10 |
| EXECUTIONBEHAVIORTASKSETTLED | function | ENV, ARGS | 447–464 | 18 |
| EXECUTIONBEHAVIORRECOVER | function | ENV, ARGS | 466–476 | 11 |
| EXECUTIONBEHAVIORREGISTERPIPELINE | function | ENV, ARGS | 478–487 | 10 |
| EXECUTIONBEHAVIORPING | function | ENV, ARGS | 489–491 | 3 |
| EXECUTIONBEHAVIOR | function | ENV, MESSAGE | 549–553 | 5 |
| SETTLETASK | function | TASKID, STATUS, RESULT, ERROR, ENV | 566–610 | 45 |
| RUNELEMENTTASK | function | TASKID, DESCRIPTOR, ENV | 612–638 | 27 |
| ENQUEUEEXECUTIONPIPELINELOADED | function | PIPELINEID, ENV, RESPONSESPEC | 644 | 1 |
| ENQUEUEEXECUTIONSUBMIT | function | DESCRIPTOR, RESPONSESPEC | 645 | 1 |
| ENQUEUEEXECUTIONAWAITTASK | function | TASKID, RESPONSESPEC | 646 | 1 |
| ENQUEUEEXECUTIONGETTASKS | function | FILTERS, RESPONSESPEC | 647 | 1 |
| ENQUEUEEXECUTIONGETTASKSTATUS | function | TASKID, RESPONSESPEC | 648 | 1 |
| ENQUEUEEXECUTIONCANCELTASK | function | TASKID, RESPONSESPEC | 649 | 1 |
| ENQUEUEEXECUTIONSTOPTASK | function | TASKID, RESPONSESPEC | 650 | 1 |
| ENQUEUEEXECUTIONGETSTATUS | function | PIPELINEID, RESPONSESPEC | 651 | 1 |
| ENQUEUEEXECUTIONENVUPDATED | function | PIPELINEID, ENV, RESPONSESPEC | 652 | 1 |
| ENQUEUEEXECUTIONCCCABORT | function | PIPELINEID, PATH, ELEMENTID, CONTINUATION, RESPONSESPEC | 653 | 1 |
| ENQUEUEEXECUTIONCCCCONTINUE | function | PIPELINEID, PATH, ELEMENTID, CONTINUATION, RESPONSESPEC | 654 | 1 |
| ENQUEUEEXECUTIONCCCRETRY | function | PIPELINEID, PATH, ELEMENTID, CONTINUATION, RESPONSESPEC | 655 | 1 |
| ENQUEUEEXECUTIONREGISTERPIPELINE | function | PIPELINEID, DNA, ENV, RESPONSESPEC | 656 | 1 |
| ENQUEUEEXECUTIONRECOVER | function | RESPONSESPEC | 657 | 1 |
| ENQUEUEEXECUTIONPING | function | RESPONSESPEC | 658 | 1 |
| EXECUTIONACTORHANDLE | var | – | 664 | 1 |
| EXECUTIONACTORHANDLEINSTANCE | function | – | 666–669 | 4 |
| SUBMIT | function | ACTION | 671 | 1 |
| EXPECT | function | ID, INTERVAL, TIMEOUT | 672 | 1 |
| GETACTIONRESULT | function | ID | 673 | 1 |
| STARTEXECUTIONACTOR | function | OPTIONS | 675–685 | 11 |
| ENSUREEXECUTIONACTORREADY | function | OPTIONS | 687 | 1 |

53 top-level functions; 18 top-level vars.

### Near-duplicates inside this file
1. **TASKINDEX projection literal, 5 copies**: `{TASKID, KIND, PIPELINEID, ELEMENTID, PARENTTASKID, STATUS, ORIGIN,
   PROGRAMREF}` at 173 (sweep), 186 (remove-from-history), 338–339 (await-recheck, two halves), 392 (task status).
   Adding a field means editing five literals.
2. **Task summary projection, 3 copies**: the longer `{TASKID, KIND, PIPELINEID, ELEMENTID, PARENTTASKID, STATUS, ORIGIN,
   PROGRAMREF, SERIALIZED, CONSUMERCOUNT}` at 373 (live tasks), 381 (indexed tasks), 392 (single status) — the first two
   differ only in `SERIALIZED`/`CONSUMERCOUNT` constants, the third merges them.
3. **CANCELTASK (233–248) vs STOPTASK (250–264)** — same body; differences: (a) CANCEL recurses into `CHILDTASKIDS`
   (238), STOP does not; (b) status/error strings `'CANCELLED'` vs `'STOPPED'`. Otherwise identical consumer-notify +
   settle-signal-resolution tail.
4. **EXECUTIONBEHAVIORCANCELTASK (396–402) vs EXECUTIONBEHAVIORSTOPTASK (404–410)** — identical wrappers, one call differs.
5. **14 enqueue one-liners (644–658)** — the same `var TAG = GENERATETAG(); SENDINSTRUCTION('EXECUTIONACTOR', '<VERB>',
   <payload>, TAG, 'BLOCKCOMPILER', RESPONSESPEC);` repeated 14×, all compressed onto single 200+ char lines.
6. **SETTLETASK (566–610) vs EXECUTIONBEHAVIORTASKSETTLED (447–464)** — two implementations of "apply a settlement to a
   task": both set STATUS/RESULT/ERROR, both resolve and null the settle-signal, both clear CONSUMERS, both publish. The
   differences are material: SETTLETASK additionally broadcasts `BLOCKEXECUTED`/`BLOCKFAILED` (585–598) and builds the
   response payload; TASKSETTLED skips the broadcast entirely. They can disagree on observable state.
7. **EXECUTIONBEHAVIORPIPELINELOADED (284–293) vs EXECUTIONBEHAVIORREGISTERPIPELINE (478–487)** — both `ENSUREPIPELINE`,
   both conditionally assign `PIPELINE.ENV`, both `SENDEXECUTIONUPDATE`; differ only in `STATUS='running'` vs
   `USESELEMENTSNAPSHOTS=true` and whether ENV is sanitized.
8. **Cross-file copy**: `SANITIZEFORSTATE` (129–144) ≈ dbactor.js `SERIALIZEFORPERSISTENCE` (80–121) — see §3.5.
9. **Cross-file copy**: `STARTEXECUTIONACTOR` (675–685) ≡ dbactor.js `STARTDBACTOR` (440–450) ≡ hypervisoractor.js
   `STARTHYPERVISORACTOR` (470–480); `SUBMIT`/`EXPECT`/`GETACTIONRESULT` (671–673) and `EXECUTIONACTORHANDLEINSTANCE`
   (666–669) also duplicate across all five actor files.
10. **Cross-file copy**: `EXECUTIONBEHAVIORRECOVER` (466–476) ≈ debugactor `DEBUGBEHAVIORRECOVER` ≈ hypervisor
    `HYPERVISORBEHAVIORRECOVER` (see §4.7).

### Comment inventory
- Comment runs: **0**. No `//`, no `/* */` in 687 lines. No run > 3 lines; no comment marker inside any literal.
- Literal noise worth knowing: line 356 is a whitespace-only line (`  `) inside AWAITTASK — the only trailing-space line
  in G2; `/` characters appear only inside `'actor:state:execution'` (467) and the `'BLOCKCOMPILER'` sender names.

### Lifecycle-protocol surface
- Handler verbs registered (`REGISTERACTORMESSAGE('EXECUTIONACTOR', …)`):
  `PIPELINELOADED` (497), `ENVUPDATED` (500), `GETSTATUS` (503), `EXECUTEELEMENT` (506), `AWAITTASK` (509),
  `GETTASKS` (512), `GETTASKSTATUS` (515), `CANCELTASK` (518), `STOPTASK` (521), `CCCCONTINUE` (524), `CCCRETRY` (527),
  `CCCABORT` (530), `TASKSETTLED` (533), `RECOVER` (536), `REGISTERPIPELINE` (539), `PING` (542).
- Message types declared: 15 (1–73), registered 108–122. Response verb: `TASKRESULT` (73), `REGISTERRESPONSETYPE` — 124.
- Verbs dispatched *out*: `'UPDATE'` → `'WORLDMAPACTOR'` (275) via SENDEXECUTIONUPDATE; `'BLOCKEXECUTED'` → `'BROADCAST'`
  (585); `'BLOCKFAILED'` → `'BROADCAST'` (594); `'CCCRETRY'`/`'CCCCONTINUE'`/`'CCCABORT'`/`'RECOVER'`/`'PING'` and the
  remaining 9 verbs via the enqueue helpers (644–658).
- Task status vocabulary (contract): `'WAITING'` (211), `'EXECUTED'` (344, 583, 633), `'FAILED'` (347, 589, 623, 636),
  `'CANCELLED'` (237, 245, 337, 350), `'STOPPED'` (254, 261, 337, 353). Pipeline status: `'running'` (268, 290),
  `'aborted'` (441).
- `REGISTERDISPATCH('EXECUTIONACTOR', EXECUTIONBEHAVIOR)` — 555.
- Submission contract table: `EXECUTIONACTORSUBMISSIONTYPES()` → `{ELEMENT: 'EXECUTEELEMENT', RESPONSE: 'TASKRESULT'}` (78–80).
- Actor-name contract table: `EXECUTIONACTORNAMES()` (88–106) — 15 verbs, must stay in lockstep with the 15 messagetypes.

### Module artefacts / globals
- No `require`/`module.exports`/`import`/`export`, no `window.` assignment, no DOM use at all.
- Top-level globals: 15 messagetype vars, `TASKHISTORYMAX`, `EXECUTIONACTORHANDLE`, plus all 53 function names.
- Undeclared globals consumed: `messagetype`, `stringtype`, `objecttype`, `optionaltype`, `numbertype`, `arraytype`,
  `booleantype`, `functiontype`, `anytype`, `REGISTERMESSAGETYPE`, `REGISTERRESPONSETYPE`, `REGISTERACTORMESSAGE`,
  `REGISTERDISPATCH`, `INVOKEHANDLER`, `SENDINSTRUCTION`, `SENDRESPONSE`, `GENERATETAG`, `CREATEACTORHANDLE`,
  `ENSUREENVSLICE`, `DBRESTORE`, `trampoline` (199), `logdebug`, `loginfo`, `logerror`, `PINGTYPE` (542) and `RECOVERTYPE`
  (536) — **neither declared in this file** (all other verbs used here are declared locally).

### Anomalies
- **`EXECUTIONBEHAVIORCCCCONTINUE` (412–415) is a no-op stub** — logs and returns `{ENV, RESPONSE:{}}`. The CONTINUE verb
  is a registered contract name with zero behaviour while ABORT and RETRY are implemented. Contract name present,
  semantics absent.
- **`AWAITTASK` blocks on a promise held in mutable task state** (358): `TASK.SETTLE_SIGNAL.PROMISE` is resolved by
  CANCELTASK/STOPTASK/TASKSETTLED/SETTLETASK; if a task never settles and is trimmed from `TASKORDER`
  (`TRIMTASKORDER` → `REMOVETASKFROMHISTORY`, 192–200), the waiter is never resolved and the settle-signal resolve fn is
  dropped with the record — a leak path with no timeout anywhere in the verb.
- `TRIMTASKORDER` (192–200) uses a `trampoline` helper (199) to avoid recursion, but `RUNELEMENTTASK`/`SETTLETASK` and
  `CANCELTASK` (238, recursive over children) are plain recursion — inconsistent depth-safety posture in one file.
- `SETTLETASK` (566) mutates `NEXTENV.execution` in place and returns it; the caller `RUNELEMENTTASK` then returns that
  object as *both* the behavior result and the response payload path — the actor's `ENV` and its `RESPONSE` alias the
  same object graph.
- `EXECUTIONBEHAVIOREXECUTEELEMENT` (311) calls `MAKETASK` then `RUNELEMENTTASK` *synchronously* before returning, so the
  ENV it returns may be stale relative to the async settle that follows — the late `SETTLETASK` re-reads
  `GETACTORSTATE`-published ENV from a closure, not from the returned object.
- Variable naming drift inside handlers: `P3` (298), `T2` (390), `TASK4` (451), `P10` (482), `CAPTURED_ENV` (357, the
  only snake_case name in G2) — all are rename artefacts around the flat-global style.
- Dead code: `ENSUREEXECUTIONACTORREADY` (687) is a one-line wrapper with no caller in this file.
  `EXECUTIONACTORSUBMISSIONTYPES` (78–80) likewise has no caller here.
- No function exceeds 80 lines (largest `SETTLETASK` 45).
- `SANITIZEFORSTATE` is applied to `ENVUPDATED`/`REGISTERPIPELINE` inputs (299, 484) but *not* to
  `PIPELINELOADED`'s `ARGS.ENV` (289) — the same field is sanitized on one verb and raw on another.

---

## 6. js/actors/hypervisoractor.js — 480 lines

### Concern
Hypervisor actor: holds cross-cutting pipeline state that must survive stage boundaries — per-pipeline ENV map, rendered
HTML, execution stack, keyed routes, active-pipeline list, stored programs, boot flag — and forwards `EVENTTRIGGERED`
into `orchestratestage`. **MULTI**:
- message types + registrations — 1–79
- slice factory, persistent-field sweeper, error-context factory, pipeline registrar — 82–128
- behavior handlers (21 verbs) — 134–345
- registrations (21) — 351–412
- dispatch + 19 enqueue helpers + handle + START façade — 418–480

### Top-level declarations

| name | kind | params | lines | body size |
|---|---|---|---|---|
| LOADTYPE | var (messagetype) | – | 1 | 1 |
| SAVETYPE | var (messagetype) | – | 2 | 1 |
| SETENVTYPE | var (messagetype) | – | 3–8 | 6 |
| GETLATESTENVTYPE | var (messagetype) | – | 9–13 | 5 |
| GETRENDERHTMLTYPE | var (messagetype) | – | 14 | 1 |
| SETRENDERHTMLTYPE | var (messagetype) | – | 15–17 | 3 |
| GETEXECUTIONSTACKTYPE | var (messagetype) | – | 18 | 1 |
| SETEXECUTIONSTACKTYPE | var (messagetype) | – | 19–21 | 3 |
| GETROUTETYPE | var (messagetype) | – | 22–24 | 3 |
| SETROUTETYPE | var (messagetype) | – | 25–28 | 4 |
| GETACTIVEPIPELINESTYPE | var (messagetype) | – | 29 | 1 |
| UNREGISTERPIPELINETYPE | var (messagetype) | – | 30–32 | 3 |
| SETPROGRAMTYPE | var (messagetype) | – | 33–36 | 4 |
| GETPROGRAMTYPE | var (messagetype) | – | 37–39 | 3 |
| MARKBOOTTYPE **(#1)** | var (messagetype) | – | 40–42 | 3 |
| MARKBOOTTYPE **(#2, redeclaration)** | var (messagetype) | – | 43–45 | 3 |
| EVENTTRIGGEREDTYPE | var (messagetype) | – | 52–60 | 9 |
| ACTIVATEACTORSTYPE | var (messagetype) | – | 61 | 1 |
| HYPERVISORPERSISTENTFIELDS | var | – | 82–85 | 4 |
| ENSUREHYPERVISORSLICE | function | ENV | 87–99 | 13 |
| SWEEPHYPERVISORSLICE | function | SLICE | 102–109 | 8 |
| CREATEHYPERVISORERRORCONTEXT | function | LABEL | 111–118 | 8 |
| REGISTERHYPERVISORPIPELINE | function | HYPERSLICE, PIPELINEID | 120–128 | 9 |
| HYPERVISORBEHAVIORLOAD | function | ENV, ARGS | 134–136 | 3 |
| HYPERVISORBEHAVIORSAVE | function | ENV, ARGS | 138–145 | 8 |
| HYPERVISORBEHAVIORGETENV | function | ENV, ARGS | 147–155 | 9 |
| HYPERVISORBEHAVIORSETENV | function | ENV, ARGS | 157–169 | 13 |
| HYPERVISORBEHAVIORGETLATESTENV | function | ENV, ARGS | 171–179 | 9 |
| HYPERVISORBEHAVIORGETRENDERHTML | function | ENV, ARGS | 181–185 | 5 |
| HYPERVISORBEHAVIORSETRENDERHTML | function | ENV, ARGS | 187–195 | 9 |
| HYPERVISORBEHAVIORGETEXECUTIONSTACK | function | ENV, ARGS | 197–201 | 5 |
| HYPERVISORBEHAVIORSETEXECUTIONSTACK | function | ENV, ARGS | 203–211 | 9 |
| HYPERVISORBEHAVIORGETROUTE | function | ENV, ARGS | 213–218 | 6 |
| HYPERVISORBEHAVIORSETROUTE | function | ENV, ARGS | 220–229 | 10 |
| HYPERVISORBEHAVIORGETACTIVEPIPELINES | function | ENV, ARGS | 231–235 | 5 |
| HYPERVISORBEHAVIORREGISTERPIPELINE | function | ENV, ARGS | 237–242 | 6 |
| HYPERVISORBEHAVIORUNREGISTERPIPELINE | function | ENV, ARGS | 244–254 | 11 |
| HYPERVISORBEHAVIORSETPROGRAM | function | ENV, ARGS | 256–267 | 12 |
| HYPERVISORBEHAVIORGETPROGRAM | function | ENV, ARGS | 269–275 | 7 |
| HYPERVISORBEHAVIORMARKBOOT | function | ENV, ARGS | 277–285 | 9 |
| HYPERVISORBEHAVIOREVENTTRIGGERED | function | ENV, ARGS | 300–320 | 21 |
| HYPERVISORBEHAVIORPING | function | ENV, ARGS | 322–324 | 3 |
| HYPERVISORBEHAVIORRECOVER | function | ENV, ARGS | 326–341 | 16 |
| HYPERVISORBEHAVIORACTIVATEACTORS | function | ENV, ARGS | 343–345 | 3 |
| HYPERVISORBEHAVIOR | function | ENV, MESSAGE | 418–422 | 5 |
| ENQUEUEHYPERVISOR | function | TYPE, PAYLOAD, RESPONSESPEC | 430–433 | 4 |
| ENQUEUEHYPERVISORLOAD | function | RESPONSESPEC | 435 | 1 |
| ENQUEUEHYPERVISORSAVE | function | RESPONSESPEC | 436 | 1 |
| ENQUEUEHYPERVISORGETENV | function | PIPELINEID, RESPONSESPEC | 437 | 1 |
| ENQUEUEHYPERVISORSETENV | function | PIPELINEID, ENV, STAGEID, ELEMENTID, RESPONSESPEC | 438 | 1 |
| ENQUEUEHYPERVISORGETLATESTENV | function | PIPELINEID, STAGEID, ELEMENTID, RESPONSESPEC | 439 | 1 |
| ENQUEUEHYPERVISORGETRENDERHTML | function | RESPONSESPEC | 440 | 1 |
| ENQUEUEHYPERVISORSETRENDERHTML | function | HTML, RESPONSESPEC | 441 | 1 |
| ENQUEUEHYPERVISORGETEXECUTIONSTACK | function | RESPONSESPEC | 442 | 1 |
| ENQUEUEHYPERVISORSETEXECUTIONSTACK | function | STACK, RESPONSESPEC | 443 | 1 |
| ENQUEUEHYPERVISORGETROUTE | function | KEY, RESPONSESPEC | 444 | 1 |
| ENQUEUEHYPERVISORSETROUTE | function | KEY, ROUTE, RESPONSESPEC | 445 | 1 |
| ENQUEUEHYPERVISORGETACTIVEPIPELINES | function | RESPONSESPEC | 446 | 1 |
| ENQUEUEHYPERVISORREGISTERPIPELINE | function | PIPELINEID, RESPONSESPEC | 447 | 1 |
| ENQUEUEHYPERVISORUNREGISTERPIPELINE | function | PIPELINEID, RESPONSESPEC | 448 | 1 |
| ENQUEUEHYPERVISORSETPROGRAM | function | PROGRAMKEY, PROGRAMSOURCE, RESPONSESPEC | 449 | 1 |
| ENQUEUEHYPERVISORGETPROGRAM | function | PROGRAMKEY, RESPONSESPEC | 450 | 1 |
| ENQUEUEHYPERVISORMARKBOOT | function | BOOT, RESPONSESPEC | 451 | 1 |
| ENQUEUEHYPERVISORPING | function | RESPONSESPEC | 452 | 1 |
| ENQUEUEHYPERVISORACTIVATEACTORS | function | RESPONSESPEC | 453 | 1 |
| HYPERVISORACTORHANDLE | var | – | 459 | 1 |
| HYPERVISORACTORHANDLEINSTANCE | function | – | 461–464 | 4 |
| SUBMIT | function | ACTION | 466 | 1 |
| EXPECT | function | ID, INTERVAL, TIMEOUT | 467 | 1 |
| GETACTIONRESULT | function | ID | 468 | 1 |
| STARTHYPERVISORACTOR | function | OPTIONS | 470–480 | 11 |

51 top-level functions; 19 top-level vars (17 messagetype + persistent-fields + handle).

### Near-duplicates inside this file
1. **MARKBOOTTYPE declared twice** — 40–42 (`{BOOT: optionaltype(booleantype())}`) and 43–45 (`{BOOT: booleantype()}`).
   `var` redeclaration: the second silently wins, the first is dead, and only one `REGISTERMESSAGETYPE(MARKBOOTTYPE)` (77)
   exists. The two schemas disagree on requiredness.
2. **HYPERVISORBEHAVIORGETENV (147–155) vs HYPERVISORBEHAVIORGETLATESTENV (171–179)** — the same five statements; differ
   only in local name (`ENVMAP`/`P` vs `ENVMAP2`/`PSTATE`) and the returned variable name (`RESULT`/`LATEST`). Two verbs,
   one behaviour.
3. **HYPERVISORBEHAVIORGETROUTE (213–218) vs HYPERVISORBEHAVIORGETPROGRAM (269–275)** — same "guard map, index by key,
   `|| null`" shape; differ only in which slice field is read.
4. **The `WORLDMAPACTOR/UPDATE` publish block, 9 copies** (byte-identical modulo slice var):
   124–126, 141–143, 165–167, 191–193, 207–209, 225–227, 250–252, 263–265, 281–283, 334–336. Every setter handler
   re-implements it instead of calling one helper.
5. **17 setter handlers share one skeleton**: `NEXTENV = ENSUREHYPERVISORSLICE(ENV)` → `SLICE = NEXTENV.hypervisor` →
   mutate → publish → `return NEXTENV` (138–145, 157–169, 187–195, 203–211, 220–229, 244–254, 256–267, 277–285).
6. **19 enqueue one-liners (435–453)** — all `ENQUEUEHYPERVISOR('<VERB>', <payload>, RESPONSESPEC)`; unlike
   executionactor's enqueues these at least delegate to a common helper (430–433).
7. **Cross-file copy**: `HYPERVISORBEHAVIORRECOVER` (326–341) ≈ executionactor `EXECUTIONBEHAVIORRECOVER` ≈ debugactor
   `DEBUGBEHAVIORRECOVER` (see §4.7). `STARTHYPERVISORACTOR` (470–480) ≡ the START façade in dbactor/executionactor;
   `SUBMIT`/`EXPECT`/`GETACTIONRESULT` (466–468) and `HYPERVISORACTORHANDLEINSTANCE` (461–464) duplicate across all five.

### Comment inventory
- Comment runs: **0**. No `//`, no `/* */` in 480 lines. No run > 3 lines; no comment marker inside any string literal.
- `HYPERVISORPERSISTENTFIELDS` (82–85) is the closest thing to documentation in the file — a two-key allow-list with no
  explanation of why `PROGRAMS` and `ROUTES` (and nothing else) are the persistent fields.

### Lifecycle-protocol surface
- Handler verbs registered (`REGISTERACTORMESSAGE('HYPERVISORACTOR', …)`):
  `LOAD` (351), `SAVE` (354), `GETENV` (**357**), `SETENV` (360), `GETLATESTENV` (363), `GETRENDERHTML` (366),
  `SETRENDERHTML` (369), `GETEXECUTIONSTACK` (372), `SETEXECUTIONSTACK` (375), `GETROUTE` (378), `SETROUTE` (381),
  `GETACTIVEPIPELINES` (384), `REGISTERPIPELINE` (387), `UNREGISTERPIPELINE` (390), `SETPROGRAM` (393), `GETPROGRAM` (396),
  `MARKBOOT` (399), `EVENTTRIGGERED` (402), `PING` (405), `RECOVER` (408), `ACTIVATEACTORS` (411).
- Message types declared: 17 (1–61), registered 63–79. **No response-type registration** (`REGISTERRESPONSETYPE` is absent
  from this file, unlike api/db/execution).
- Verbs dispatched out: `'UPDATE'` → `'WORLDMAPACTOR'` (9×, listed above); `'REGISTERPIPELINE'` inbound handled at 387
  while `REGISTERPIPELINETYPE` is declared in *executionactor.js* (68–72) and reused here — a cross-file type dependency.
- `REGISTERDISPATCH('HYPERVISORACTOR', HYPERVISORBEHAVIOR)` — 424.
- Slice contract names (state keys): `BOOT`, `ENVBYPIPELINE`, `RENDERHTML`, `EXECUTIONSTACK`, `ROUTES`, `ACTIVEPIPELINES`,
  `PROGRAMS` (89–97) — repeated verbatim in the RECOVER fallback (330–333).
- Error-context hook: `ERR.DIAGNOSTIC.HYPERVISORSTAGE = LABEL` (115).

### Module artefacts / globals
- No `require`/`module.exports`/`import`/`export`, no `window.` assignment, no DOM use.
- Top-level globals: 17 messagetype vars (16 unique names), `HYPERVISORPERSISTENTFIELDS`, `HYPERVISORACTORHANDLE`, plus all
  51 function names.
- Undeclared globals consumed: `messagetype`, `stringtype`, `objecttype`, `optionaltype`, `arraytype`, `booleantype`,
  `REGISTERMESSAGETYPE`, `REGISTERACTORMESSAGE`, `REGISTERDISPATCH`, `INVOKEHANDLER`, `SENDINSTRUCTION`, `GENERATETAG`,
  `CREATEACTORHANDLE`, `ENSUREENVSLICE`, `DBRESTORE`, `orchestratestage` (308), `logwarn`, `PINGTYPE` (405),
  `RECOVERTYPE` (408), **`GETENVTYPE` (357)**, **`REGISTERPIPELINETYPE` (387)**.

### Anomalies
- **`GETENVTYPE` is used at 357 but declared nowhere in this file.** Every other verb at 351–412 has a matching
  `*TYPE` var in 1–61. Unless another loaded script defines `GETENVTYPE`, line 357 throws `ReferenceError` at load time
  and the actor never registers its remaining 20 handlers. Highest-risk single line in G2.
- **`MARKBOOTTYPE` double declaration (40–45)** with incompatible schemas (`optionaltype(booleantype())` vs
  `booleantype()`); the first is dead code. `HYPERVISORBEHAVIORMARKBOOT` reads `ARGS.BOOT !== false` (280), so the
  "optional" variant was probably the intended contract and the stricter one overwrote it — a boot flag that cannot be
  omitted without failing validation.
- `HYPERVISORBEHAVIORLOAD` (134–136) and `HYPERVISORBEHAVIORACTIVATEACTORS` (343–345) are pure no-op stubs returning ENV;
  `ACTIVATEACTORS` has a full type declaration, registration and enqueue helper (453) but zero behaviour.
- `HYPERVISORBEHAVIORGETENV` (147) is registered and enqueued (437) yet duplicates `GETLATESTENV` exactly — two verbs,
  two type declarations, identical semantics. `GETENVTYPE`'s absence makes this pair effectively one working verb
  (`GETLATESTENV`) plus one broken registration.
- `SWEEPHYPERVISORSLICE` (102–109) and `CREATEHYPERVISORERRORCONTEXT` (111–118) have no caller in this file — the
  persistent-field allow-list is defined and never applied, so `SAVE` (138) publishes the whole slice regardless.
- `REGISTERHYPERVISORPIPELINE` (120) publishes a WORLD MAP update as a side effect of a *registration* helper, so
  `HYPERVISORBEHAVIORREGISTERPIPELINE` (237–242) ends up publishing twice (once inside the helper, once implicitly via
  the caller's returned ENV being published by the dispatcher).
- `HYPERVISORBEHAVIORSETENV` (157–169) stores `ARGS.ENV` unsanitized — arbitrary object graphs (functions, DOM nodes,
  cycles) can enter the hypervisor slice here, and this file has no sanitizer of its own.
- `HYPERVISORBEHAVIOREVENTTRIGGERED` (300–320) is the only handler that calls out to orchestration and the only one that
  returns a promise; it swallows the `STAGE`-absent case with `return ENV` (304) rather than an `{ENV, RESPONSE}` error
  shape, so the caller cannot distinguish "no stage" from "stage ran and returned ENV".
- No function exceeds 80 lines (largest `HYPERVISORBEHAVIOREVENTTRIGGERED` 21). This is the smallest and most uniform
  file in G2 — 21 handlers, 19 enqueue one-liners, and ~120 lines of type declarations.

---

## Cross-file observations (all six)

1. **Five-file duplication of the handle façade.** `SUBMIT`/`EXPECT`/`GETACTIONRESULT` (api 195–197, db 432–434,
   debug 508–510, execution 671–673, hyper 466–468) and the lazy singleton `*HANDLEINSTANCE` (api 188–193, db 427–430,
   debug 503–506, execution 666–669, hyper 461–464) are the same six functions five times over, redefining the same three
   global names in one flat namespace. Whichever script loads last owns `window.SUBMIT`.
2. **Three copies of the START façade.** dbactor 440–450, executionactor 675–685, hypervisoractor 470–480 differ only in
   the actor-name string; all three also do the same `GETACTORSTATE('WORLDMAPACTOR')` mutation for verbosity.
3. **Three copies of the RECOVER handler** (debug 413–438, execution 466–476, hyper 326–341), each doing
   `DBRESTORE('actor:state:<slice>')` → clone ENV → install slice → publish → return; three slightly different fallback
   literals and three different return shapes.
4. **Two incompatible deep-serializers**: dbactor `SERIALIZEFORPERSISTENCE` (80–121) and executionactor `SANITIZEFORSTATE`
   (129–144). Same recursion skeleton, opposite intent (lossless typed markers vs lossy string flattening), and both are
   applied to the same `ENV` objects at different verbs.
5. **`PINGTYPE` is used in debug (444), execution (542) and hyper (405) but declared in none of the six files.**
   `RECOVERTYPE` is declared only in debugactor (15) and reused by execution (536) and hyper (408). `GETENVTYPE` (hyper
   357) and `REGISTERPIPELINETYPE` (hyper 387, declared in execution 68) are the same pattern. Load order is therefore a
   hard correctness dependency that no file documents.
6. **Comment density is effectively zero**: 3 comment lines in 3,135 total (all in apiactor.js, 115/120/135). Five of the
   six files have no comments at all, including the two files with the most non-obvious behaviour (dbactor's DNA
   round-trip and executionactor's task indexing).
7. **Every actor repeats the same 17-line block** of "declare messagetype → register messagetype → response type →
   REGISTERACTORMESSAGE per verb → REGISTERDISPATCH". A small table-driven registry would remove roughly 300 of the 3,135
   lines and, more importantly, remove the class of bug seen at hyper 40–45 and hyper 357 (a name table drifting from the
   declarations it mirrors).
