# READ_G3 — render/mail actor files, `js/actors/` (group G3)

Scope: 13 files, read whole, every line 1..total_lines. No file was modified.
Legend: `span` = first..last line of the declaration. `body` = interior line count
(`end - start - 1` for braced blocks, 1 for single-line declarations).
"Near-dup" = structurally same code, not byte-identical unless stated.

Group-level facts (apply to all files):

* No ES module artefacts anywhere: no `import`, `export`, `require`, `define`, no IIFE
  wrapper, no `"use strict"`. Every file is a flat global script; declaration order in the
  HTML script list is the only dependency ordering.
* No regular-expression literals occur in any of the 13 files.
* `//` or `/*` occurring inside a string/template/regex literal: **zero occurrences**.
  The only slash-bearing literals in the group are JSON-pointer strings
  `'/values'` (canonical 132, 139, 154) and `'\n'` newline escapes
  (canonical 58, 99, 114; style 338, 363), none of which is comment-like.
* Comment density is near zero: 12 of 13 files contain **no** comments at all. Only
  `renderactorhandlercanonical.js` (3 runs) and `renderactorstyle.js` (1 run) carry any.
* No function in the group exceeds 80 lines. Largest is
  `SENDINSTRUCTION` (mailactor 516-594, span 79 / body 77).

---

## 1. `js/actors/mailactor.js` — 736 lines

**Concern.** The mailbox transport core: message-type registry (`messagetype`/
`REGISTERACTORMESSAGE`), envelope validation, expectation/tag bookkeeping with timeouts,
broadcast fan-out, and the DB-backed unopened/opened mail queue with its poll loop.
**SINGLE** (one concern: message transport), with four internal sub-concerns:
registry+validation 1-145 · expectations 156-328 · broadcast 162-474 · delivery queue 649-736.

### Top-level declarations

| name | kind | params | span | body |
|---|---|---|---|---|
| MAILVERBOSITYCONSTANTS | var | – | 1-1 | 1 |
| MAILSTATE | var | – | 2-2 | 1 |
| PINGTYPE | var (messagetype) | SENDER?,TAG? | 4-7 | 2 |
| RESPONSETYPE | var | – | 8-8 | 1 |
| SENDTYPE | var | RECIPIENT,MESSAGE | 9-12 | 2 |
| ACKTYPE | var | RECIPIENT,IDS | 13-16 | 2 |
| MAILACTORVOCABULARY | var | – | 24-24 | 1 |
| MAILACTORENVELOPEKEYS | var | – | 26-34 | 7 |
| MAILACTORINTERFACES | function | ACTORNAME | 38-45 | 6 |
| MAILACTORVALIDATE | function | ACTORNAME, MESSAGE | 50-83 | 32 |
| REGISTERACTORMESSAGE | function | ACTORNAME, TYPEVALUE, HANDLERFN | 88-102 | 13 |
| RESOLVEHANDLER | function | ACTORNAME, TYPE | 105-111 | 5 |
| EXTRACTPAYLOAD | function | ACTORNAME, TYPE, MESSAGE | 115-126 | 10 |
| INVOKEHANDLER | function | ACTORNAME, ENV, MESSAGE | 131-145 | 13 |
| EXPECTATIONS | var | – | 156-156 | 1 |
| BROADCASTTYPESREF | var | – | 162-162 | 1 |
| GETBROADCASTTYPES | function | – | 164-166 | 1 |
| REGISTERBROADCASTTYPE | function | TYPE | 168-179 | 10 |
| UNREGISTERBROADCASTTYPE | function | TYPE | 181-191 | 9 |
| MAILBOXEXEMPTREF | var | – | 202-202 | 1 |
| GETMAILBOXEXEMPT | function | – | 204-206 | 1 |
| REGISTERMAILBOXEXEMPT | function | RECIPIENT | 208-219 | 10 |
| UNREGISTERMAILBOXEXEMPT | function | RECIPIENT | 221-231 | 9 |
| CREATEEXPECTATION | function | TAG,RECIPIENT,SENDER,TYPE,CONTEXT,RESPONSESPEC | 248-275 | 26 |
| ARMEXPECTATIONRESOLVER | function | TAG, ONRESOLVE, ONREJECT | 277-285 | 7 |
| RESOLVEEXPECTATION | function | TAG, ENVELOPE | 287-303 | 15 |
| REJECTEXPECTATION | function | TAG, ERROR | 305-328 | 22 |
| BLOCKEXECUTEDTYPE | var | 5 fields | 344-350 | 5 |
| BLOCKFAILEDTYPE | var | 6 fields | 354-361 | 6 |
| BROADCASTNAMES | function | – | 370-375 | 4 |
| WAITFORMAILBOX | function | FILTER, TIMEOUT | 387-414 | 26 |
| BROADCASTSUBSCRIPTIONS | var | – | 426-426 | 1 |
| BROADCASTSUBCOUNTER | var | – | 427-427 | 1 |
| SUBSCRIBEBROADCAST | function | PATTERN, HANDLER | 429-445 | 15 |
| UNSUBSCRIBEBROADCAST | function | SUBID | 447-452 | 4 |
| PATTERNMATCHES | function | PATTERN, MESSAGE | 454-460 | 5 |
| DISPATCHBROADCAST | function | MESSAGE | 462-474 | 11 |
| GENERATETAG | function | – | 480-482 | 1 |
| SENDINSTRUCTION | function | RECIPIENT,TYPEARG,PAYLOAD,TAG,SENDER,RESPONSESPEC,CONTEXT,WAITMODE | 516-594 | 77 |
| SENDRESPONSE | function | RECIPIENT,TAG,RESULT,SENDER,RESPONSETYPE | 596-606 | 9 |
| MAILGETACTIONSTATUS | function | ID | 608-616 | 7 |
| MAILUNOPENEDCOUNT / MAILOPENEDCOUNT / MAILCONSUMERBOOTED | var ×3 | – | 649-651 | 3 |
| MAILCONSUMERSTEP | function | – | 653-662 | 8 |
| MAILGCSTEP | function | – | 664-671 | 6 |
| MAILREADSTEP | function | – | 673-679 | 5 |
| MAILCONSUMEONE | function | KEY | 681-700 | 18 |
| MAILDELIVER | function | MESSAGE | 702-721 | 18 |
| MAILCONSUMERINTERVALID | var | – | 727-727 | 1 |
| MAILCONSUMERSCHEDULE | function | – | 729-734 | 4 |
| (top-level call) MAILCONSUMERSCHEDULE() | call | – | 736-736 | 1 |

51 declarations + 1 top-level call.

### Near-duplicates
* **Intra-file, byte-equal modulo identifier:**
  `REGISTERBROADCASTTYPE` (168-179) ≡ `REGISTERMAILBOXEXEMPT` (208-219) — same
  copy-on-write + `Object.freeze` body, only the target ref and param name differ.
  Same for `UNREGISTERBROADCASTTYPE` (181-191) ≡ `UNREGISTERMAILBOXEXEMPT` (221-231).
  Two parallel frozen-map registries implemented twice.
* `CREATEEXPECTATION` (248-275) and `WAITFORMAILBOX` (387-414) each independently arm a
  `setTimeout` that fabricates the same `mailbox-wait-timeout` diagnostic kind
  (271, 408-410); the timeout value is re-read from `mailboxresolve('expectationtimeout')`
  in four places (273, 388, 406-412 region).
* `SENDINSTRUCTION` (516-594) and `MAILDELIVER` (702-721) repeat the same
  `INFERDISPATCHSTRATEGY` → `suppress` / `batch` / `broadcast` / `direct` ladder
  (556-586 vs 713-719).
* Across the group: none of its names are redeclared elsewhere in G3.

### Comment inventory
0 comment runs. No `//` or `/*` anywhere, including inside strings.

### Contract surface (globally reachable)
Message types: `PINGTYPE`(4) `RESPONSETYPE`(8) `SENDTYPE`(9) `ACKTYPE`(13)
`BLOCKEXECUTEDTYPE`(344) `BLOCKFAILEDTYPE`(354), all pushed through
`REGISTERMESSAGETYPE` (18-21, 351, 362) and `REGISTERRESPONSETYPE('RESPONSE')` (23).
Verbs registered: `'BROADCAST'` ×2 (352, 363).
Functions: `MAILACTORINTERFACES`(38) `MAILACTORVALIDATE`(50) `REGISTERACTORMESSAGE`(88)
`RESOLVEHANDLER`(105) `EXTRACTPAYLOAD`(115) `INVOKEHANDLER`(131) `GETBROADCASTTYPES`(164)
`REGISTERBROADCASTTYPE`(168) `UNREGISTERBROADCASTTYPE`(181) `GETMAILBOXEXEMPT`(204)
`REGISTERMAILBOXEXEMPT`(208) `UNREGISTERMAILBOXEXEMPT`(221) `CREATEEXPECTATION`(248)
`ARMEXPECTATIONRESOLVER`(277) `RESOLVEEXPECTATION`(287) `REJECTEXPECTATION`(305)
`BROADCASTNAMES`(370) `WAITFORMAILBOX`(387) `SUBSCRIBEBROADCAST`(429)
`UNSUBSCRIBEBROADCAST`(447) `PATTERNMATCHES`(454) `DISPATCHBROADCAST`(462)
`GENERATETAG`(480) `SENDINSTRUCTION`(516) `SENDRESPONSE`(596) `MAILGETACTIONSTATUS`(608)
`MAILCONSUMERSTEP`(653) `MAILGCSTEP`(664) `MAILREADSTEP`(673) `MAILCONSUMEONE`(681)
`MAILDELIVER`(702) `MAILCONSUMERSCHEDULE`(729).
Data tables: `MAILACTORENVELOPEKEYS`(26) `MAILACTORVOCABULARY`(24) `EXPECTATIONS`(156)
`BROADCASTTYPESREF`(162) `MAILBOXEXEMPTREF`(202) `BROADCASTSUBSCRIPTIONS`(426).
Mutable globals: `MAILUNOPENEDCOUNT`(649) `MAILOPENEDCOUNT`(650) `MAILCONSUMERBOOTED`(651)
`BROADCASTSUBCOUNTER`(427) `MAILCONSUMERINTERVALID`(727) `MAILSTATE`(2).

### Module artefacts / globals
None (flat script). 51 top-level globals as listed.

### Anomalies
* Undeclared external couplings inside `SENDINSTRUCTION`: `INFERDISPATCHSTRATEGY`(556),
  `ENQUEUEBATCH`(559), `DISPATCHTOACTOR`(584), `ACTORCONSUMERS`(551,569,717),
  `DBSTORE`(588), `mailboxresolve`(273,388,733), `MESSAGETYPEEXISTS`(525),
  `GETMESSAGETYPE`(61,600) — all resolved only via global lookup, no guard.
* `SENDINSTRUCTION` is 79 lines / body 77 — the group's largest function and the only one
  near the 80-line threshold; it mixes type resolution, envelope flattening, validation,
  dispatch-strategy selection and four dispatch paths.
* Dead code: `BROADCASTNAMES()` (370-375) is a frozen literal duplicating the two
  `REGISTERBROADCASTTYPE` calls at 195-196; nothing in the file reads it.
  `MAILGETACTIONSTATUS` (608-616) can never return `TIMEOUT` because `REJECTEXPECTATION`
  deletes the entry (323) before anyone can observe it.
* `EXPECTATIONS` entries are deleted on resolve/reject (297, 323, 450) so
  `ARMEXPECTATIONRESOLVER`/`MAILGETACTIONSTATUS` are effectively live-only.
* Copy-paste region: the four frozen-ref registries (162-231) are four hand-rolled
  versions of one idea; only the key name differs.

---

## 2. `js/actors/renderactor.js` — 268 lines

**Concern.** Render-actor facade: three response types, the 57-entry verb name table,
the `CREATEENQUEUER` factory that turns verbs into fire-and-forget senders, and the
public start/handle/expect helpers. **MULTI** — name table 29-93 · enqueuer factory +
22 enqueuers 111-154 · handle/start facade 160-186 · `EXPECTELEMENT` polling helper 214-268.

| name | kind | params | span | body |
|---|---|---|---|---|
| DOMRESULTTYPE / EVENTLISTENERREGISTEREDTYPE / SCRIPTLOADEDTYPE | var ×3 | – | 1-3 | 3 |
| RENDERACTORNAMES | function | – | 29-93 | 63 |
| RENDERBEHAVIOR | function | ENV, MESSAGE | 99-103 | 3 |
| CREATEENQUEUER | function | TYPE, IDREQUIRED, EXTRAPAYLOADFN | 111-129 | 17 |
| ENQUEUERENDER … ENQUEUEMATCHMEDIA | var ×22 | – | 131-154 | 1 each |
| RENDERACTORHANDLE | var | – | 160-160 | 1 |
| RENDERACTORHANDLEINSTANCE | function | – | 162-165 | 2 |
| SUBMIT | function | ACTION | 167-167 | 1 |
| EXPECT | function | ID, INTERVAL, TIMEOUT | 168-168 | 1 |
| GETACTIONRESULT | function | ID | 169-169 | 1 |
| STARTRENDERACTOR | var (fn expr) | OPTIONS | 171-186 | 13 |
| EXPECTELEMENT | var (fn expr) | ID, TIMEOUT, INTERVAL | 214-268 | 52 |

24 declarations.

### Near-duplicates
* The 22 `ENQUEUE*` vars (131-154) are the same one-line
  `CREATEENQUEUER(...)` shape; 14 of them use the identical
  `function(REST) { return { VALUE: REST[0] }; }` extra-payload body (146-149, 151).
* **Across the group (true duplicate):** `SUBMIT` (167), `EXPECT` (168),
  `GETACTIONRESULT` (169) are byte-identical re-declarations of
  worldmapactor.js 264-266, binding to a *different* singleton
  (`RENDERACTORHANDLE` vs `WORLDMAPHANDLE`). Second declaration wins in a flat
  global script — whichever file loads last owns these three names for both actors.
* `RENDERBEHAVIOR` (99-103) ≡ `WORLDMAPBEHAVIOR` (worldmapactor 220-224), identical
  five-line `INVOKEHANDLER` wrapper modulo the actor name.
* `STARTRENDERACTOR` (171-186) opening verbosity block ≡ `STARTWORLDMAPACTOR`
  (worldmapactor 234-242) verbatim modulo `WORLDMAPSTATE` vs `ENV.VERBOSITY`.
* No `RENDERHANDLER_*` name is defined in more than one file (see §14).

### Comment inventory
0 comment runs; no `//`/`/*`; none inside strings.

### Contract surface
`RENDERACTORNAMES`(29) — the 57-verb CSS-free name table (RENDER, CLEAR, HTML, REMOVE,
SETSTYLES, SETATTR, TOGGLECLASS, CRYPTO, GEOLOCATION, PERSISTENCE, CREATEELEMENT,
CREATECONTAINER, CREATEFROMHTML, PROPERTY, GETHTML…LOADINGINDICATOR).
`RENDERBEHAVIOR`(99) + `REGISTERDISPATCH('RENDERACTOR', …)`(105);
`CREATEENQUEUER`(111); 22 `ENQUEUE*` sender globals (131-154);
`RENDERACTORHANDLEINSTANCE`(162); `SUBMIT`/`EXPECT`/`GETACTIONRESULT`(167-169);
`STARTRENDERACTOR`(171); `EXPECTELEMENT`(214).

### Anomalies
* `EXPECTELEMENT` (214-268) reads `GETACTORSTATE('WORLDMAPACTOR')` (222, 242) — a *render*
  helper reaching into the *worldmap* actor's state to find `RENDER.ACTORREGISTRY`.
* Same mixing in `STARTRENDERACTOR` (175-176) and its `GETSTATE` (180).
* `RENDERACTORNAMES` is a 57-key table with no consumer in this file — pure declaration;
  the verbs it names are registered in six other files, so drift between table and
  registrations is unverifiable locally.
* `CREATEENQUEUER`'s response-spec sniff (122-126) inspects `arguments[arguments.length-1]`
  and accepts last-arg-as-object only if it carries `responsetype`/`responseType`.

---

## 3. `js/actors/renderactorevents.js` — 97 lines

**Concern.** Event-stage plumbing for the render actor: builds producer/consumer GC objects
for DOM events, schedules GC cycles, and installs one global capture-phase
click/input/change observer that fans `EVENTTRIGGERED` to the hypervisor.
**MULTI** — clip predicate 1-6 · PC builder 8-21 · GC scheduling 23-34 · observer 36-97.

| name | kind | params | span | body |
|---|---|---|---|---|
| LCISINTENTIONALCLIP | function | EL | 1-6 | 4 |
| CREATEEVENTPRODUCERCONSUMER | function | MSG | 8-21 | 12 |
| SCHEDULEGCCYCLE | function | RENDERSLICE | 23-34 | 10 |
| ENSUREEVENTOBSERVER | function | RENDERSLICE | 36-97 | 60 |

4 declarations. (Oldest file in the group by mtime: 2026-10-05.)

### Near-duplicates
* `MATCHINGOBJECTS` filter (50-55) is the same predicate as
  `RENDERHANDLER_REGISTEREVENTLISTENER`'s `EXISTING` filter (handlerio 235-240) — both
  match `PRODUCER.ID`/`PRODUCER.EVENT`/`CONSUMER.PIPELINEID`/`CONSUMER.STAGEID`, only the
  `domevent` vs `dom-event` alternative differs.
* No name duplicated elsewhere in G3 — but note `LCISINTENTIONALCLIP` is *consumed* by
  renderactorstyle.js 1009, i.e. an event file supplies a style-file predicate.

### Comment inventory
0 comment runs; no `//` or `/*`; none inside strings.

### Contract surface
`LCISINTENTIONALCLIP`(1) `CREATEEVENTPRODUCERCONSUMER`(8) `SCHEDULEGCCYCLE`(23)
`ENSUREEVENTOBSERVER`(36). Emits verb `'EVENTTRIGGERED'` to `'HYPERVISORACTOR'` (86-87).

### Anomalies
* `ENSUREEVENTOBSERVER` (60 body lines) closes over a `RENDERSLICE` and installs three
  document-level capture listeners (93-95) guarded by one boolean flag
  `TRIGGEROBSERVERINSTALLED`; if two render slices ever exist, only the first gets an
  observer — silent event loss.
* Four `typeof X === 'function' ? X : fallback` probes (48-49, plus 31) are a
  defensive-lookup pattern repeated verbatim in handlerio (232-234) and style (834, 984-986).

---

## 4. `js/actors/renderactorhandlercanonical.js` — 176 lines

**Concern.** The `CANONICAL` message: converts raw values (md/html/json/pre-canonical) into
one validated `tx-tree@1` tree, with refusal shapes. **MULTI** — md sub-parsing 57-117 ·
per-format member conversion 119-147 · handler 149-174.

| name | kind | params | span | body |
|---|---|---|---|---|
| CANONICALTYPE | var | VALUES, FORMAT? | 13-16 | 2 |
| yjcanonicaljsonnode | function | v | 18-41 | 23 |
| yjcanonicalmdheading | function | t | 43-49 | 5 |
| yjcanonicalmdlist | function | t | 51-55 | 3 |
| yjcanonicalfrommd | function | text | 57-117 | 59 |
| yjcanonicalmember | function | value, format | 119-147 | 27 |
| RENDERHANDLER_CANONICAL | function | ENV, ARGS | 149-174 | 24 |

7 declarations.

### Near-duplicates
* `txelem('h' + h.level, …)` / list / blockquote / fence / paragraph branches in
  `yjcanonicalfrommd` (65-115) each repeat the `out.push(...); i++; continue;` idiom — five
  clone branches, differing only in the tag and the inner parser.
* `yjcanonicaljsonnode` array branch (20-24) and `yjcanonicalfrommd` list branch (72-82)
  both build `ul > li`; the `dl > dt/dd` branch (26-32) is new work, not a copy.
* No handler name duplicated in G3 (`CANONICAL` verb appears also in
  renderactorprimitives' `messages` list at line 34, as a *name*, not a handler).

### Comment inventory
**3 comment runs, the only substantive commentary in the group.**
1. 1-11 — 11-line header block documenting O-20/O-21, the request/reply/refusal contract,
   FORMAT optionality and the JSON→tree normal forms. (The only run > 3 lines.)
2. 121-122 — inline 2-line rationale for the `iscanonicalmember` family check (O-34).
3. 168 — single-line note that the composed root's verdict is the member verdict.
Kinds: contract/design-note (`//` only, no `/* */`). No comment marker inside any literal.

### Contract surface
`CANONICALTYPE`(13) `yjcanonicaljsonnode`(18) `yjcanonicalmdheading`(43)
`yjcanonicalmdlist`(51) `yjcanonicalfrommd`(57) `yjcanonicalmember`(119)
`RENDERHANDLER_CANONICAL`(149); registration
`REGISTERACTORMESSAGE('RENDERACTOR', CANONICALTYPE, …)`(176).
Refusal vocabulary: `convertererror{message,path}`, `unrepresentable` (124,132,139,146,154).

### Anomalies
* Lowercase `yj*` naming (`yjcanonical*`) breaks the file family's SCREAMING convention and
  is the only camel-ish prefix in G3; it reads like an import from another module that was
  inlined.
* External couplings: `txtext` `txelem` `txproject` `txclassifyvalue` `txdetect`
  `iscanonicalmember` `wtparsehtml` `txtrimleft` (17-144) — seven tx-* globals with no
  guard except `txclassifyvalue` (34).
* `yjcanonicalfrommd` (59 body lines) is the group's largest hand-written parser and the
  only place where markdown structure is re-implemented; it cannot handle nested lists,
  inline emphasis or indented continuation, by construction.
* `FORMAT` is read from `ARGS.FORMAT` per value (159) but `txdetect` ignores it entirely
  when present — no fallback path is exercised for mixed formats.

---

## 5. `js/actors/renderactorhandlerio.js` — 297 lines

**Concern.** Side-effecting DOM/IO verbs: crypto, localStorage persistence, element
construction, `PROPERTY` method invocation, geolocation, script loading, env recovery,
loading indicator, and event-listener registration. **MULTI** — type block 1-64 ·
construct/mutate handlers 68-125 · async/platform handlers 129-218 · event registration 220-259.

| name | kind | params | span | body |
|---|---|---|---|---|
| CRYPTOTYPE PERSISTENCETYPE CREATEELEMENTTYPE CREATECONTAINERTYPE CREATEFROMHTMLTYPE PROPERTYTYPE GEOLOCATIONTYPE LOADSCRIPTTYPE LOADINGINDICATORTYPE | var ×9 | – | 1-33 | 1-7 each |
| REGISTEREVENTLISTENERTYPE | var | 11 fields | 41-53 | 11 |
| RENDERHANDLER_PING | function | ENV, ARGS | 68-68 | 1 |
| RENDERHANDLER_CRYPTO | function | ENV, ARGS | 70-75 | 4 |
| RENDERHANDLER_PERSISTENCE | function | ENV, ARGS | 77-88 | 10 |
| RENDERHANDLER_CREATEELEMENT | function | ENV, ARGS | 90-98 | 7 |
| RENDERHANDLER_CREATECONTAINER | function | ENV, ARGS | 100-106 | 5 |
| RENDERHANDLER_CREATEFROMHTML | function | ENV, ARGS | 108-117 | 8 |
| RENDERHANDLER_PROPERTY | function | ENV, ARGS | 119-125 | 5 |
| RENDERHANDLER_GEOLOCATION | function | ENV, ARGS | 129-140 | 10 |
| RENDERHANDLER_LOADSCRIPT | function | ENV, ARGS | 142-169 | 26 |
| RENDERHANDLER_RECOVER | function | ENV, ARGS | 171-193 | 21 |
| RENDERHANDLER_LOADINGINDICATOR | function | ENV, ARGS | 195-218 | 22 |
| RENDERHANDLER_REGISTEREVENTLISTENER | function | ENV, ARGS | 220-259 | 38 |

20 declarations (10 types + 10 handlers).

### Near-duplicates
* **`REG`/`DOMREFFN` prologue repeated 3×**: 94-96, 102-104, 113-115 — the identical
  three-line `ENV.RENDER && ENV.RENDER.ACTORREGISTRY` + `typeof createdomref` pair, with
  identifiers bumped to `REG2/DOMREFFN2`, `REG3/DOMREFFN3`. Classic copy-paste numbering.
* The `WIN = typeof window !== 'undefined' ? window : (typeof self …)` ladder appears 3×
  (71, 78, 131) and again verbatim would be needed by any new platform handler.
* `try { … } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }` wraps 5 handlers
  (91-97, 101-105, 109-116, 124, 87).
* `RENDERHANDLER_RECOVER` (171-193) contains two near-identical env-rebuild blocks
  (174-182 success, 184-190 catch) that differ only in whether the DB value is used.
* The listener-dedup filter (235-240) ≡ events file filter (50-55) — same predicate.

### Comment inventory
0 comment runs; no `//` or `/*`; none inside strings (note `'[RENDERACTOR]'` appears in
log calls at 228, 242, 252 — bracketed tags, not comments).

### Contract surface
Types: `CRYPTOTYPE`(1) `PERSISTENCETYPE`(4) `CREATEELEMENTTYPE`(9) `CREATECONTAINERTYPE`(13)
`CREATEFROMHTMLTYPE`(14) `PROPERTYTYPE`(17) `GEOLOCATIONTYPE`(22) `LOADSCRIPTTYPE`(26)
`LOADINGINDICATORTYPE`(29) `REGISTEREVENTLISTENERTYPE`(41).
Handlers: `RENDERHANDLER_PING`(68) `_CRYPTO`(70) `_PERSISTENCE`(77) `_CREATEELEMENT`(90)
`_CREATECONTAINER`(100) `_CREATEFROMHTML`(108) `_PROPERTY`(119) `_GEOLOCATION`(129)
`_LOADSCRIPT`(142) `_RECOVER`(171) `_LOADINGINDICATOR`(195) `_REGISTEREVENTLISTENER`(220).
Registrations 263-297; verbs `'SHOW'|'HIDE'` (198,212) for the indicator, actions
`getItem/setItem/removeItem/clear` (82-85) for persistence.

### Anomalies
* **`RECOVERTYPE` is referenced at 290 but defined nowhere in G3** — no
  `RECOVERTYPE = messagetype(...)` in any of the 13 files. If the load order puts this file
  before its definer, `REGISTERACTORMESSAGE` throws `ReferenceError`.
* **`PINGTYPE` at 263 is defined in mailactor.js (4-7)**, not here — an IO handler file that
  silently depends on the mail core being loaded first.
* Env-slice key inconsistency inside one file: `RENDERHANDLER_RECOVER` uses uppercase
  `NEXTENV.RENDER` (176-186) and writes `SETINPATH` path `'RENDER'` (180,188), while
  `RENDERHANDLER_REGISTEREVENTLISTENER` uses `ENSURERENDERSLICE` → lowercase
  `NEXTENV.render` (221-222). Two different state slices for one actor.
* `RENDERHANDLER_LOADSCRIPT` (26 body) reimplements settle-once + timeout; no dedupe against
  an already-present `<script src>` (only `REINJECTSCRIPTTAGS` in primitives does that).
* Trailing registration indentation is misaligned with a tab+spaces mix (297, 263-296 block).

---

## 6. `js/actors/renderactorhandlerlayout.js` — 236 lines

**Concern.** Layout diagnosis/repair verbs: overflow, spacing, overlap, scrollability,
controlled-overlay — each a CHECK (returns VIOLATIONS) and a CORRECT (returns
applied/converged) pair, plus style-attr rewrite, style consolidation and pane layout.
**SINGLE** concern (layout QA fan-out) with two repeated shapes: CHECK 82-166, CORRECT 94-166.

| name | kind | params | span | body |
|---|---|---|---|---|
| CHECKOVERFLOWTYPE / CORRECTOVERFLOWTYPE / CHECKSPACINGTYPE / CORRECTSPACINGTYPE / CHECKOVERLAPTYPE / CORRECTOVERLAPTYPE / CHECKSCROLLABILITYTYPE / CORRECTSCROLLABILITYTYPE / CHECKCONTROLLEDOVERLAYTYPE / CORRECTCONTROLLEDOVERLAYTYPE | var ×10 | ID, OPTIONS? | 1-40 | 2-3 each |
| REWRITESTYLEATTRSTYPE | var | ID, RULES, AXES? | 41-45 | 3 |
| CONSOLIDATESTYLESTYPE | var | ID, SAFEPROPS? | 46-49 | 2 |
| PANELAYOUTTYPE | var | ID, SHAPE, VIEWPORT, HEIGHT? | 50-55 | 4 |
| RENDERHANDLER_CHECKOVERFLOW | function | ENV, ARGS | 82-92 | 9 |
| RENDERHANDLER_CORRECTOVERFLOW | function | ENV, ARGS | 94-105 | 10 |
| RENDERHANDLER_CHECKSPACING | function | ENV, ARGS | 107-116 | 8 |
| RENDERHANDLER_CORRECTSPACING | function | ENV, ARGS | 118-127 | 8 |
| RENDERHANDLER_CHECKOVERLAP | function | ENV, ARGS | 129-133 | 3 |
| RENDERHANDLER_CORRECTOVERLAP | function | ENV, ARGS | 135-140 | 4 |
| RENDERHANDLER_CHECKSCROLLABILITY | function | ENV, ARGS | 142-146 | 3 |
| RENDERHANDLER_CORRECTSCROLLABILITY | function | ENV, ARGS | 148-153 | 4 |
| RENDERHANDLER_CHECKCONTROLLEDOVERLAY | function | ENV, ARGS | 155-159 | 3 |
| RENDERHANDLER_CORRECTCONTROLLEDOVERLAY | function | ENV, ARGS | 161-166 | 4 |
| RENDERHANDLER_REWRITESTYLEATTRS | function | ENV, ARGS | 168-173 | 4 |
| RENDERHANDLER_CONSOLIDATESTYLES | function | ENV, ARGS | 175-181 | 5 |
| RENDERHANDLER_PANELAYOUT | function | ENV, ARGS | 183-209 | 25 |

30 declarations.

### Near-duplicates
* The 10 CHECK/CORRECT handlers begin with the identical three lines
  `var ROOT = document.getElementById(ARGS.ID); if (!ROOT) return { RESPONSE: { APPLIED:
  false, SKIPPED: 'element not found: ' + ARGS.ID } };` — 82-84, 94-96, 107-109, 118-120,
  129-131, 135-137, 142-144, 148-150, 155-157, 161-163. Ten byte-identical prologues.
* The 4 no-option CORRECT handlers (135-140, 148-153, 161-166 + 94-105) end with the same
  two lines `{ RESPONSE: { APPLIED: RESULT.applied, CONVERGED: RESULT.converged } }`.
* The `SC = (typeof stylizercore !== 'undefined') ? stylizercore : null` probe appears 6×
  (89, 101, 112, 123, 171, 178, 186 — 7 with PANELAYOUT).
* `RENDERHANDLER_CHECKOVERFLOW` / `CORRECTOVERFLOW` / `CHECKSPACING` / `CORRECTSPACING`
  share a full 6-line options-resolution preamble (85-90, 97-102, 110-113, 121-124).
* No handler name here duplicates another G3 file.

### Comment inventory
0 comment runs; no `//`/`/*`; none inside strings.

### Contract surface
13 types (1-55) registered 57-69; 13 handlers; 13 `REGISTERACTORMESSAGE` calls 211-236.

### Anomalies
* All ten CHECK/CORRECT handlers are thin adapters over `LC*DOC` /
  `SU*` globals defined in `renderactorstyle.js` and `renderactorevents.js` — the file is a
  name-binding layer whose correctness depends on four other files' load order.
* `RENDERHANDLER_CONSOLIDATESTYLES` (179) calls
  `SC.createstylizerconstants().safeprops` guarded only by a truthiness check on the method,
  while `SUCONSOLIDATESTYLES` (style 639) has its own hard-coded fallback list — two
  different defaults for the same concept.
* `RENDERHANDLER_PANELAYOUT` (183-209) mutates `EL.style` directly for 6 properties with no
  failure path and hard-codes role names `'app-shell'` / `'reading-column'` (192).
* Types 1-55 are 13 near-identical `{ID: stringtype(), OPTIONS?: objecttype()}` blocks
  (10 of which are literally the same two fields).

---

## 7. `js/actors/renderactorhandlerqueries.js` — 152 lines

**Concern.** Read-only DOM query verbs: innerHTML/value/style/position/layout/viewport/
screen/matchMedia/bodyHTML and a bounded descendant walker returning element descriptors.
**SINGLE** (read-only queries).

| name | kind | params | span | body |
|---|---|---|---|---|
| GETHTMLTYPE GETVALUETYPE GETSTYLETYPE GETPOSITIONTYPE GETLAYOUTTYPE | var ×5 | ID | 1-15 | 1-2 each |
| GETVIEWPORTTYPE GETSCREENTYPE | var ×2 | – | 16-17 | 1 |
| MATCHMEDIATYPE | var | QUERY | 18-20 | 1 |
| GETBODYHTMLTYPE | var | – | 21-21 | 1 |
| GETELEMENTSTYPE | var | ID, TAGNAME?, LIMIT? | 22-26 | 3 |
| RENDERHANDLER_GETHTML | function | ENV, ARGS | 39-43 | 3 |
| RENDERHANDLER_GETVALUE | function | ENV, ARGS | 45-52 | 6 |
| RENDERHANDLER_GETSTYLE | function | ENV, ARGS | 54-63 | 8 |
| RENDERHANDLER_GETPOSITION | function | ENV, ARGS | 65-70 | 4 |
| RENDERHANDLER_GETLAYOUT | function | ENV, ARGS | 72-81 | 8 |
| RENDERHANDLER_GETVIEWPORT | function | ENV, ARGS | 83-86 | 2 |
| RENDERHANDLER_GETSCREEN | function | ENV, ARGS | 88-91 | 2 |
| RENDERHANDLER_MATCHMEDIA | function | ENV, ARGS | 93-95 | 1 |
| RENDERHANDLER_GETBODYHTML | function | ENV, ARGS | 97-99 | 1 |
| RENDERHANDLER_GETELEMENTS | function | ENV, ARGS | 101-122 | 20 |

17 declarations.

### Near-duplicates
* `var EL = document.getElementById(ARGS.ID); if (!EL) return { RESPONSE: { ERROR:
  'element not found: ' + ARGS.ID } };` — 5 occurrences (40-41, 46-47, 55-56, 66-67, 73-74,
  102-103 = 6 including GETELEMENTS). Same string, same shape as the layout file's
  ten `SKIPPED: 'element not found: '` prologues, with `ERROR` instead of `SKIPPED`.
* `RENDERHANDLER_GETPOSITION` (65-70) and `RENDERHANDLER_GETLAYOUT` (72-81) both project
  geometry fields into a flat `{RESPONSE: {...}}`; no shared helper.
* No name duplicated elsewhere in G3.

### Comment inventory
0 comment runs; no `//` or `/*`; none inside strings.

### Contract surface
10 types (1-26) registered 28-37; 10 handlers; 10 registrations 124-152.
Verb names emitted: `GETELEMENTS` returns `DESCRIPTORS[]` with
`TAG/ID/CLASS/SELECTED/INLINESTYLE/INDEX` (112).

### Anomalies
* `RENDERHANDLER_GETELEMENTS` (101-122) uses a recursive `walk` with `LIMIT` short-circuit
  via `.some()` returning true — the recursion is depth-bounded only by DOM depth (no
  depth cap), so a pathological tree can still overflow before `LIMIT` is hit.
* `RENDERHANDLER_GETSTYLE` (54-63) enumerates *all* computed properties per element — the
  heaviest per-call payload in the group, unbanded and unprojected.
* `RENDERHANDLER_GETVALUE` returns a bare boolean for checkbox/radio (50) but an object
  (`{RESPONSE: …}`) otherwise — response shape is polymorphic by element type.
* Trailing registration block uses a tab+space indent (152) matching the same defect in
  io/layout/theme/setters/queries.

---

## 8. `js/actors/renderactorhandlersetters.js` — 235 lines

**Concern.** Mutating DOM verbs: RENDER/CLEAR/REMOVE/HTML/SETSTYLES/SETATTR/TOGGLECLASS/
SETHTML/SETPOSITION/SETSTYLE/SETVALUE/SETLAYOUT/RESTOREBODYHTML, plus two DOM-description
helpers used by the HTML writer. **MULTI** — types 1-70 · simple mutators 72-88 ·
DOM description helpers 90-114 · promise-wrapped writers 116-196.

| name | kind | params | span | body |
|---|---|---|---|---|
| RENDERTYPE CLEARTYPE HTMLTYPE REMOVETYPE SETSTYLESTYPE SETATTRTYPE TOGGLECLASSTYPE SETHTMLTYPE SETPOSITIONTYPE SETSTYLETYPE SETVALUETYPE SETLAYOUTTYPE RESTOREBODYHTMLTYPE | var ×13 | – | 1-56 | 1-5 each |
| RENDERHANDLER_RENDER | function | ENV, ARGS | 72-78 | 5 |
| RENDERHANDLER_CLEAR | function | ENV, ARGS | 80-83 | 2 |
| RENDERHANDLER_REMOVE | function | ENV, ARGS | 85-88 | 2 |
| DESCRIBEDOMELEMENT | function | EL | 90-100 | 9 |
| BUILDWRITERDOMCONTEXT | function | EL, APPEND | 102-114 | 11 |
| RENDERHANDLER_HTML | function | ENV, ARGS | 116-134 | 17 |
| RENDERHANDLER_SETSTYLES | function | ENV, ARGS | 136-141 | 4 |
| RENDERHANDLER_SETATTR | function | ENV, ARGS | 143-147 | 3 |
| RENDERHANDLER_TOGGLECLASS | function | ENV, ARGS | 149-153 | 3 |
| RENDERHANDLER_SETHTML | function | ENV, ARGS | 155-160 | 4 |
| RENDERHANDLER_SETPOSITION | function | ENV, ARGS | 162-167 | 4 |
| RENDERHANDLER_SETSTYLE | function | ENV, ARGS | 169-174 | 4 |
| RENDERHANDLER_SETVALUE | function | ENV, ARGS | 176-180 | 3 |
| RENDERHANDLER_SETLAYOUT | function | ENV, ARGS | 182-187 | 4 |
| RENDERHANDLER_RESTOREBODYHTML | function | ENV, ARGS | 189-196 | 6 |

16 declarations.

### Near-duplicates
* **`RENDERHANDLER_SETPOSITION` (162-167) and `RENDERHANDLER_SETSTYLE` (169-174) are
  byte-identical apart from the function name** — both
  `Object.keys(ARGS.VALUE || {}).forEach(function(PROP) { EL.style[PROP] = ARGS.VALUE[PROP]; })`
  inside `WITHELEMENTRETRY`. `RENDERHANDLER_SETSTYLES` (136-141) is the same body over
  `ARGS.STYLES`. Three verbs, one implementation.
* `RENDERHANDLER_SETLAYOUT` (182-187) is `SETSTYLE` with `EL.style` → `EL` (184) — a fourth
  copy differing by one token.
* `.then(function() { return { RESPONSE: true }; }).catch(function(ERR) { return { RESPONSE:
  { ERROR: ERR.message || String(ERR) } }; })` closes 9 of 13 handlers (133, 139-140,
  145-146, 151-152, 158-159, 165-166, 172-173, 178-179, 185-186).
* **Across the group:** `BUILDWRITERDOMCONTEXT`'s inner `climbancestors` (103-106) ≡
  `SUGETANCESTORS`/`climb` (renderactorstyle 2-6) — same recursive `acc.concat([p])` climb;
  `DESCRIBEDOMELEMENT` (90-100) also overlaps `sukindof` (style 176-190) in intent.
* No handler name duplicated in another file.

### Comment inventory
0 comment runs; no `//`/`/*`; none inside strings (the `'[RENDERACTOR] Renderer error:'`
string at 75 is log text).

### Contract surface
13 types (1-56) registered 58-70; handlers 72-196; registrations 198-235.
`DESCRIBEDOMELEMENT`(90) `BUILDWRITERDOMCONTEXT`(102).
Names consumed from elsewhere: `WITHELEMENT`(81,86), `WITHELEMENTRETRY`(119,137,144,150,157,
163,170,177,183), `WAITFORDOMREADY`(117,156,190), `getwritertransformerset` /
`applywritertransformers`(122-124).

### Anomalies
* `RENDERHANDLER_RENDER` (72-78) `console.error` + `throw` (75) — the only rethrow in the
  group; every sibling converts errors into `{RESPONSE:{ERROR}}`. Breaks the envelope
  contract for one verb.
* `RENDERHANDLER_SETPOSITION`/`SETSTYLE` mutate `el.style` with arbitrary caller-supplied
  property names (163-164, 170-171) — no allow-list, unlike the CSS/property tables implied
  by `DOMQUERYCOMMANDREGISTRY.setterreqs` in primitives.
* `RENDERHANDLER_HTML` applies `SENTINEL + TRANSFORMED` (126-127) and, when `APPEND` is
  false, *replaces* `innerHTML` — the sentinel therefore also lands on full rewrites.
* `RENDERHANDLER_RESTOREBODYHTML` (189-196) and `RENDERHANDLER_HTML` both write
  `document.body`/target innerHTML with no script-tag sanitisation (deliberate, but the two
  paths are unlinked).

---

## 9. `js/actors/renderactorhandlertheme.js` — 180 lines

**Concern.** Theme/colour verbs: palette generation, accent setting, four OPTIMIZE* passes
and six VERIFY*/CHECKFOCUSVISIBILITY passes, all delegating to `stylizercore` + `SU*` helpers.
**SINGLE** (colour/contrast QA fan-out). Old mtime (2026-10-05 19:42) — stale relative to
its siblings.

| name | kind | params | span | body |
|---|---|---|---|---|
| PALETTEGENERATETYPE | var | RULESET,OVERRIDES? | 1-4 | 2 |
| SETACCENTTYPE | var | SELECTOR,PROP,HEX,REF? | 5-10 | 4 |
| OPTIMIZECONTRASTTYPE / OPTIMIZEHARMONYTYPE / OPTIMIZETEXTVISIBILITYTYPE / OPTIMIZEBUTTONVISIBILITYTYPE | var ×4 | ID,THEMESTYLES?,OPTIONS? | 11-30 | 3 each |
| VERIFYCONTRASTTYPE | var | ID,MINRATIO? | 31-34 | 2 |
| VERIFYTEXTVISIBILITYTYPE / VERIFYBUTTONVISIBILITYTYPE | var ×2 | ID | 35-40 | 1 each |
| VERIFYHARMONYTYPE | var | ID,OPTIONS? | 41-44 | 2 |
| CHECKFOCUSVISIBILITYTYPE | var | ID | 45-47 | 1 |
| RENDERHANDLER_PALETTEGENERATE | function | ENV, ARGS | 61-64 | 2 |
| RENDERHANDLER_SETACCENT | function | ENV, ARGS | 66-83 | 16 |
| RENDERHANDLER_OPTIMIZECONTRAST | function | ENV, ARGS | 85-90 | 4 |
| RENDERHANDLER_OPTIMIZEHARMONY | function | ENV, ARGS | 92-97 | 4 |
| RENDERHANDLER_OPTIMIZETEXTVISIBILITY | function | ENV, ARGS | 99-104 | 4 |
| RENDERHANDLER_OPTIMIZEBUTTONVISIBILITY | function | ENV, ARGS | 106-111 | 4 |
| RENDERHANDLER_VERIFYCONTRAST | function | ENV, ARGS | 113-119 | 5 |
| RENDERHANDLER_VERIFYTEXTVISIBILITY | function | ENV, ARGS | 121-126 | 4 |
| RENDERHANDLER_VERIFYBUTTONVISIBILITY | function | ENV, ARGS | 128-133 | 4 |
| RENDERHANDLER_VERIFYHARMONY | function | ENV, ARGS | 135-140 | 4 |
| RENDERHANDLER_CHECKFOCUSVISIBILITY | function | ENV, ARGS | 142-147 | 4 |

21 declarations.

### Near-duplicates
* Four OPTIMIZE handlers (85-111) are the same 4-line body with a different `SU*` callee;
  five VERIFY/CHECK handlers (113-147) likewise. Seven handlers are effectively
  `(ID, SC) → SU*(ROOT, …, SC)`.
* The three-line prologue `var ROOT = document.getElementById(ARGS.ID); if (!ROOT) return
  { RESPONSE: { ERROR: 'element not found: ' + ARGS.ID } };` + the
  `SC = (typeof stylizercore …)` probe appears **8×** (86-88, 93-95, 100-102, 107-109,
  114-116, 122-124, 129-131, 136-138, 143-145).
* `RENDERHANDLER_SETACCENT` (66-83) re-implements a one-rule `{style:{PROP:HEX}}` object
  that `axisfromrule`/`buildstep` in style.js already know how to consume — third encoding
  of "a style rule".
* No handler name duplicated in another G3 file.

### Comment inventory
0 comment runs; no `//`/`/*`; none inside strings (`'#RRGGBB'` at 70 is plain text).

### Contract surface
11 types (1-47) registered 49-59; 11 handlers 61-147; registrations 149-180.
Hard-coded defaults: `PROP` → `'color'`(71), min contrast `4.5`(117), root id
`'approot'`(72).

### Anomalies
* Hard-coded DOM ids/roles: `document.getElementById('approot')`(72) — the only hard-coded
  app root id in G3.
* `RENDERHANDLER_SETACCENT` validates `HEX.charAt(0) === '#'` but not length/digits —
  `#zz` passes (70).
* `RENDERHANDLER_OPTIMIZEBUTTONVISIBILITY` (106-111) forwards only `(ROOT, SC)`, dropping
  the `THEMESTYLES`/`OPTIONS` its own type declares (26-30) — declared-but-ignored fields.
* Stale mtime + only file where every handler takes `(ENV, ARGS)` yet never touches `ENV`.
* `SUCHECKFOCUSVISIBILITY` returns a bare array (147) while every sibling wraps in
  `{RESPONSE:{VIOLATIONS:…}}` — response-shape inconsistency inside one file.

---

## 10. `js/actors/renderactormetrics.js` — 49 lines

**Concern.** Three viewport/font metrics probes with screen/DPR fallbacks. **SINGLE**.

| name | kind | params | span | body |
|---|---|---|---|---|
| SUDETECTVIEWPORTWIDTH | function | – | 1-13 | 11 |
| SUDETECTFONTSIZE | function | NODE | 15-35 | 19 |
| SUDETECTVIEWPORTHEIGHT | function | – | 37-49 | 11 |

3 declarations.

### Near-duplicates
* `SUDETECTVIEWPORTWIDTH` (1-13) ≡ `SUDETECTVIEWPORTHEIGHT` (37-49): same three-tier
  documentElement → window.inner* → screen/dpr ladder, only `clientWidth/innerWidth/width`
  vs `clientHeight/innerHeight/height` differ. Byte-parallel copy.
* Consumed by style.js (302, 362, 417), layout.js (86,98,189,202) — but the file defines
  nothing style-specific.
* No name duplicated elsewhere in G3.

### Comment inventory
0 comment runs; no `//`/`/*`; none inside strings (`'\ufeff'`-style escapes live in style.js,
not here). Note `catch (_) {  }` at 32 — a silently swallowed error, not a comment.

### Contract surface
`SUDETECTVIEWPORTWIDTH`(1) `SUDETECTFONTSIZE`(15) `SUDETECTVIEWPORTHEIGHT`(37).

### Anomalies
* Width/height duplication (see above) — 11-line bodies that should be one parameterised
  probe.
* All three accept `typeof document === 'undefined'` and return `null`/`16`, so callers must
  null-check (they inconsistently do: layout 87,99,190 check `=== null`; style 302 passes
  the value straight into `SUBUILDLAYOUTPROPERTYMAP`).
* `SUDETECTFONTSIZE` has no equivalent of the width/height DPR fallback — a documented
  asymmetry inside a 49-line file.

---

## 11. `js/actors/renderactorprimitives.js` — 152 lines

**Concern.** The verb registry table (`DOMQUERYCOMMANDREGISTRY`) with its validator, plus the
env-slice initialiser, element-with-retry helpers, DOM-ready gate and script re-injection.
**MULTI** — registry+validator 1-75 · env slice 77-89 · element helpers 91-127 · DOM ready +
script tags 129-152.

| name | kind | params | span | body |
|---|---|---|---|---|
| DOMQUERYCOMMANDREGISTRY | var (table) | – | 1-46 | 45 |
| VALIDATEDOMQUERYCOMMAND | function | CMD, PROPS | 48-75 | 26 |
| ENSURERENDERSLICE | function | ENV | 77-89 | 11 |
| WITHELEMENT | function | ID, REJECT, FN | 91-102 | 10 |
| WITHELEMENTRETRY | function | ID, REJECT, FN, TIMEOUT | 104-127 | 22 |
| WAITFORDOMREADY | function | – | 129-138 | 8 |
| REINJECTSCRIPTTAGS | function | SCRIPTTAGS | 140-152 | 11 |

7 declarations.

### Near-duplicates
* `WITHELEMENT` (91-102) and `WITHELEMENTRETRY` (104-127) share the id-validation and
  not-found guard (92-99 vs 106-110); RETRY adds a `MutationObserver`.
* The registry's `getters`(2-9) and `messages`(20-35) lists repeat 19 of 34 verb strings;
  `setters`(10-19) repeats 14 more inside `messages`. Three overlapping literal tables in one
  object, no derivation.
* **Across the group:** `ENSURERENDERSLICE`'s literal slice (79-88) is a third spelling of
  the same env slice that handlerio 176-186 and io 221-222 build inline
  (`HTML/VIEWPORT/ACTORREGISTRY/GC/SCRIPTTAGS`).
* No name duplicated elsewhere in G3.

### Comment inventory
0 comment runs; no `//`/`/*`; none inside strings. The table contains verb strings like
`'gethtml'`, `'panelayout'` — no slashes.

### Contract surface
`DOMQUERYCOMMANDREGISTRY`(1) `VALIDATEDOMQUERYCOMMAND`(48) `ENSURERENDERSLICE`(77)
`WITHELEMENT`(91) `WITHELEMENTRETRY`(104) `WAITFORDOMREADY`(129) `REINJECTSCRIPTTAGS`(140).
Table keys: `getters`(2) `setters`(10) `messages`(20) `idexempt`(36) `setterreqs`(37-45).

### Anomalies
* **The registry is the group's only declared contract surface with no enforcement**:
  `VALIDATEDOMQUERYCOMMAND` (48-75) is defined here but no file in G3 calls it — no handler
  in any of the 13 files validates against `DOMQUERYCOMMANDREGISTRY`.
* `messages`(20-35) contains `'canonical'`(34) and `'property'`(23) which are handled in
  canonical.js / io.js, while `getters` omits `'getbodyhtml'` (handled in queries 97)
  and `'panelayout'`/`'optimize*'` sit in `setters` but not `getters` — the table has
  drifted from the actual verb set.
* `idexempt` lists only `getviewport/getscreen/matchmedia`(36), but `getbodyhtml`(queries 97)
  and `getelements`(queries 101 takes ID) differ — `getelements` needs an id, `getbodyhtml`
  does not and is not exempt → validator would reject it.
* `ENSURERENDERSLICE` uses lowercase `'render'` while every caller in handlerio writes
  `'RENDER'` (see io anomaly). Two slices, one name.
* `REINJECTSCRIPTTAGS` (149) calls `loginfo({}, …)` with a synthetic empty env.

---

## 12. `js/actors/renderactorstyle.js` — 1021 lines (largest in group)

**Concern.** The render actor's DOM/CSS engine: axis-step traversal (§1-65), transform
application (§103-172), category matching (§176-283), layout property map and intrinsic
sizing (§301-443), colour/contrast/harmony helpers (§445-477), a legacy rule-plan applier
(§493-636), style consolidation (§638-654), the four OPTIMIZE*/six VERIFY* implementations
(§656-828), and the five LC correction loops (§830-1021).
**MULTI** — 8 sub-concerns, line ranges as above.

### Top-level declarations (59)

| name | kind | params | span | body |
|---|---|---|---|---|
| SUGETANCESTORS | function | EL | 1-7 | 4 |
| SUGETSIBLINGS | function | EL, dir | 9-15 | 4 |
| SUGETDEPTH | function | ancestor, descendant | 17-21 | 3 |
| SUGETALLDESCENDANTS | function | EL, stylizercore | 23-28 | 4 |
| SUAPPLYSTEP | function | nodes, step, filterfn, stylizercore | 30-65 | 35 |
| isaxis | function | x | 69-71 | 1 |
| axisstep | function | step | 73-83 | 8 |
| select | function | path, root, sc | 85-91 | 4 |
| makeaxiselement | function | doc, node | 93-101 | 6 |
| applytransform | function | t, nodes | 103-161 | 56 |
| applyaxes | function | root, axes | 163-172 | 8 |
| sukindof | function | EL | 176-190 | 13 |
| suismatch | function | cat, EL, env | 192-224 | 31 |
| sucategoryerror | function | cat | 226-231 | 4 |
| sustructural | function | t | 233-236 | 2 |
| sudescenapply | function | root, rulers | 238-283 | 44 |
| axisfromrule | function | rule | 285-299 | 13 |
| SUBUILDLAYOUTPROPERTYMAP | function | rootel, viewportwidth, inheritedfontsize, stylizercore | 301-330 | 28 |
| sasplitwhitespace | function | str | 333-347 | 13 |
| SUGETPROPSFROMMAP | function | propsmap, EL, stylizercore | 349-352 | 2 |
| SUCOMPUTEINTRINSICSIZE | function | NODE, propertymap, inheritedprops, stylizercore | 354-410 | 55 |
| SUESTIMATERECURSIVEBOUNDS | function | NODE, stylizercore | 412-443 | 30 |
| SUGETEFFECTIVEBACKGROUND | function | EL, stylizercore | 445-456 | 10 |
| SUGETRGBHEX | function | input, sc | 458-463 | 4 |
| SUHARMONYSCORE | function | fg, bg, sc | 465-477 | 11 |
| SRSAMARKERPREFIX | var | – | 493-493 | 1 |
| hasstepfields | function | rule | 495-499 | 4 |
| buildstep | function | rule | 501-511 | 8 |
| buildplan | function | root, rules, sc, sink | 518-545 | 26 |
| matchentry | function | EL, entry | 547-554 | 6 |
| applystyle | function | EL, style | 556-558 | 1 |
| applyentry | function | EL, entry, counter | 561-576 | 14 |
| applyplan | function | EL, plan, counter | 578-580 | 1 |
| walkchildren | function | children, i, plan, counter | 582-586 | 3 |
| walknode | function | EL, plan, counter | 588-591 | 2 |
| cleanup | function | plan | 595-601 | 5 |
| SUREWRITESTYLEATTRS | function | root, rules, sc, axes | 603-636 | 32 |
| SUCONSOLIDATESTYLES | function | root, safeprops, sc | 638-654 | 15 |
| SUOPTIMIZECONTRAST | function | root, themestyles, options, sc | 656-678 | 21 |
| SUOPTIMIZEHARMONY | function | root, themestyles, options, sc | 680-699 | 18 |
| SUOPTIMIZETEXTVISIBILITY | function | root, themestyles, options, sc | 701-719 | 17 |
| SUOPTIMIZEBUTTONVISIBILITY | function | root, sc | 721-738 | 16 |
| SUVERIFYCONTRAST | function | root, minratio, sc | 740-760 | 19 |
| SUVERIFYTEXTVISIBILITY | function | root, sc | 762-778 | 15 |
| SUVERIFYBUTTONVISIBILITY | function | root, sc | 780-793 | 12 |
| SUVERIFYHARMONY | function | root, options, sc | 795-817 | 21 |
| SUCHECKFOCUSVISIBILITY | function | root, sc | 819-828 | 8 |
| LCCORRECTIONMAXITER | var | – | 830-830 | 1 |
| LCGETCANDIDATEELEMENTS | function | root, stylizercore | 832-841 | 8 |
| LCCHECKSPACINGDOC | function | root, mingap, stylizercore | 843-884 | 40 |
| LCCORRECTSPACINGDOC | function | ROOT, MINGAP, STYLIZERCORE | 886-901 | 14 |
| LCCHECKOVERLAPDOC | function | root | 903-915 | 11 |
| LCCORRECTOVERLAPDOC | function | ROOT | 917-931 | 13 |
| LCCHECKSCROLLABILITYDOC | function | root | 933-938 | 4 |
| LCCORRECTSCROLLABILITYDOC | function | ROOT | 940-954 | 13 |
| LCCHECKCONTROLLEDOVERLAYDOC | function | root | 956-961 | 4 |
| LCCORRECTCONTROLLEDOVERLAYDOC | function | ROOT | 963-977 | 13 |
| LCCHECKOVERFLOWDOC | function | root, viewportwidth, containerwidths, stylizercore | 979-996 | 16 |
| LCCORRECTOVERFLOWDOC | function | ROOT, VIEWPORTWIDTH, CONTAINERWIDTHS, STYLIZERCORE | 998-1021 | 22 |

### Near-duplicates
* **`axisstep`(73-83) and `buildstep`(501-511) are byte-identical apart from the local name
  and one default**: both build `{axis: rule.axis||'descendant'}` then copy
  tag/class/id/index/skip/depth/content with the same 7 `!== undefined` guards. Same file,
  two spellings of one function.
* `matchentry`(547-554) is a strict subset of `suismatch`(192-224) — id/tag/class only,
  no kind/depth/ancestor/sibling/role/state.
* `SUGETANCESTORS`(1-7), `SUGETSIBLINGS`(9-15), `SUGETDEPTH`(17-21),
  `SUGETALLDESCENDANTS`(23-28) are four recursive climb/walk helpers, the first three
  differing only in return shape (array vs count).
* **Five near-identical correction loops**: `LCCORRECTSPACINGDOC`(886-901),
  `LCCORRECTOVERLAPDOC`(917-931), `LCCORRECTSCROLLABILITYDOC`(940-954),
  `LCCORRECTCONTROLLEDOVERLAYDOC`(963-977), `LCCORRECTOVERFLOWDOC`(998-1021). Each is
  `var REGISTER = new WeakSet(); var APPLIED=0; var CONVERGED=false; function STEP(ITER){
  if (ITER>=LCCORRECTIONMAXITER) return null; … trampoline(STEP)(0); return {applied,
  converged}; }` — the bodies differ only in which `LCCHECK*` is called and the single
  mutation applied. Five copies of one convergence harness.
* `LCCHECKSCROLLABILITYDOC`(933-938) and `LCCHECKCONTROLLEDOVERLAYDOC`(956-961) are
  identical `.filter(...).map(...)` shapes with different predicates.
* `SUOPTIMIZECONTRAST`(656-678) / `SUOPTIMIZEHARMONY`(680-699) / `SUVERIFYHARMONY`(795-817)
  repeat the same `core/contrast/harmony` triple-resolution (660-662, 683-684, 798-799)
  and the same `textContent.trim() && style.color` gate.
* `SUGETRGBHEX`(458-463) is inlined-equivalent at 6 sites via the `core = (sc && sc.color &&
  sc.color.core) || (typeof colorcore …)` pattern (459, 466, 660-662, 683-684, 743-744,
  798-799).
* **Across the group:** `applystyle`(556-558) is re-implemented 3× in
  setters (`EL.style[PROP] = …` at 138, 163-164, 170-171, 184); `SUGETANCESTORS`'s climb ≡
  setters `climbancestors`(103-106); `SUAPPLYSTEP` is shadowed by
  `stylizercore.applystep` at 834 and by `sc.applystep` in LCGETCANDIDATEELEMENTS — the file
  both *defines* the fallback and *prefers* the external implementation, so two behaviours
  coexist.
* `sasplitwhitespace`(333-347) explicitly exists "for the environments that carry no
  stylizercore" (comment 332) and is duplicated in intent by
  `sc.tokenizewhitespace` at 366 and 428 — the same fork twice.

### Comment inventory
**1 comment run**, line 332: `// I46 / P-43: whitespace tokenising without a regular
expression, for the environments that carry no stylizercore.` — single-line, design-note
kind. No run > 3 lines. No `//` or `/*` inside any string/template/regex literal. Note the
file's escape-laden literals — `'\t' '\n' '\r' '\v' '\f' '\ufeff'`(338-339),
`'\n'`(363), `'#RRGGBB'`-adjacent `'#'`(449), `'rgb('`(452) — none is comment-like.

### Contract surface
Traversal/matching: `SUGETANCESTORS`(1) `SUGETSIBLINGS`(9) `SUGETDEPTH`(17)
`SUGETALLDESCENDANTS`(23) `SUAPPLYSTEP`(30) `isaxis`(69) `axisstep`(73) `select`(85)
`makeaxiselement`(93) `applytransform`(103) `applyaxes`(163) `sukindof`(176)
`suismatch`(192) `sucategoryerror`(226) `sustructural`(233) `sudescenapply`(238)
`axisfromrule`(285).
Sizing/colour: `SUBUILDLAYOUTPROPERTYMAP`(301) `sasplitwhitespace`(333)
`SUGETPROPSFROMMAP`(349) `SUCOMPUTEINTRINSICSIZE`(354) `SUESTIMATERECURSIVEBOUNDS`(412)
`SUGETEFFECTIVEBACKGROUND`(445) `SUGETRGBHEX`(458) `SUHARMONYSCORE`(465).
Plan engine: `SRSAMARKERPREFIX`(493) `hasstepfields`(495) `buildstep`(501) `buildplan`(518)
`matchentry`(547) `applystyle`(556) `applyentry`(561) `applyplan`(578) `walkchildren`(582)
`walknode`(588) `cleanup`(595) `SUREWRITESTYLEATTRS`(603).
Public style API: `SUCONSOLIDATESTYLES`(638) `SUOPTIMIZECONTRAST`(656)
`SUOPTIMIZEHARMONY`(680) `SUOPTIMIZETEXTVISIBILITY`(701) `SUOPTIMIZEBUTTONVISIBILITY`(721)
`SUVERIFYCONTRAST`(740) `SUVERIFYTEXTVISIBILITY`(762) `SUVERIFYBUTTONVISIBILITY`(780)
`SUVERIFYHARMONY`(795) `SUCHECKFOCUSVISIBILITY`(819).
Correction: `LCCORRECTIONMAXITER`(830) `LCGETCANDIDATEELEMENTS`(832) `LCCHECKSPACINGDOC`(843)
`LCCORRECTSPACINGDOC`(886) `LCCHECKOVERLAPDOC`(903) `LCCORRECTOVERLAPDOC`(917)
`LCCHECKSCROLLABILITYDOC`(933) `LCCORRECTSCROLLABILITYDOC`(940)
`LCCHECKCONTROLLEDOVERLAYDOC`(956) `LCCORRECTCONTROLLEDOVERLAYDOC`(963)
`LCCHECKOVERFLOWDOC`(979) `LCCORRECTOVERFLOWDOC`(998).
Hard-coded property/style tables: `propnames`(307), the `safeprops` default list (639),
`blocktags`(845), `defaultlineheightfactor = 1.2`(356), magic thresholds
`0.6`(426), `44`(730,733,789), `0.5`(692,808), `'80%'`+`'scroll'`(1011-1012), `'10'`(972).

### Anomalies
* **The five-correction-loop copy** (886-1021) is the single largest duplication in the
  group: ~70 lines of identical control flow, differing in one call and one mutation each.
* `axisstep`/`buildstep` duplication (73-83 vs 501-511) means a new axis field must be added
  in two places; missing one silently drops the filter in either the axis path or the legacy
  plan path.
* `SUREWRITESTYLEATTRS` (603-636) splits rules three ways (`catlist`/`axislist`/`legacy`)
  with `try/finally` cleanup of DOM marker attributes (627-632) — the only
  DOM-node-mutation-as-bookkeeping in G3 (`SRSAMARKERPREFIX` 493, 524, 598).
* `LCISINTENTIONALCLIP` (1009) is **defined in another file** (renderactorevents.js 1-6);
  style.js throws `ReferenceError` if it loads first and the function is absent.
* `trampoline` (899, 929, 952, 975, 1019) is called but **defined nowhere in the 13 files** —
  an unguarded external global mediating all five correction loops.
* `LCCORRECTOVERFLOWDOC` wraps the offending element in a `div` with `width:'80%'` and
  `overflow:'scroll'` (1010-1014) — a magic 80% that can itself introduce a new
  overflow violation on the next iteration.
* Hard-coded pixel/ratio magic numbers are scattered with no constants table:
  `1.2`(356), `0.6`(426), `44`(730,733,789), `12`(845 default), `0.5`(692,808),
  `'10'` z-index(972), `'pan-y'`(949).
* `SUCHECKFOCUSVISIBILITY`(819-828) returns a bare array while every sibling returns
  `{RESPONSE:{VIOLATIONS}}` via its theme handler — shape mismatch across the boundary.
* `SUCOMPUTEINTRINSICSIZE` (354-410) `throw`s on missing property-map entries and on
  images without width (374, 380); its only caller guards with `try/catch`
  (994), so the throw is load-bearing control flow.

---

## 13. `js/actors/worldmapactor.js` — 297 lines

**Concern.** The world (global env) actor: immutable path updates, observer fan-out,
debounced/max-deferred persistence of two slices, settled-task sweeping, and the
submit/expect handle facade. **MULTI** — types 1-23 · env algebra 29-106 · persistence
108-148 · behaviours 154-192 · registrations/dispatch 198-226 · start/handle/senders 232-297.

| name | kind | params | span | body |
|---|---|---|---|---|
| UPDATETYPE / UPDATEFNTYPE / OBSERVETYPE / UNOBSERVETYPE / GETWORLDMAPTYPE / GETENVTYPE | var ×6 | – | 1-16 | 1-3 each |
| WORLDMAPSTATE | var | – | 25-25 | 1 |
| FRAMEWORKKEYS | var (table) | – | 29-33 | 4 |
| PERSISTENTSLICES | var | – | 35-35 | 1 |
| PERSISTDEBOUNCE / PERSISTMAXDEFER / PERSISTTIMER / PERSISTMAXTIMER / PERSISTPENDING | var ×5 | – | 37-41 | 1 |
| ISSETTLEDTASK | function | TASK | 43-50 | 7 |
| ISUNUSEDKEY | function | KEY, ENV | 52-61 | 9 |
| SWEEPSETTLEDTASKS | function | ENV | 63-75 | 12 |
| CONSOLIDATEENV | function | ENV | 77-83 | 6 |
| SELECTPERSISTENTSLICES | function | ENV | 85-90 | 5 |
| SETINPATH | function | OBJ, PATH, VALUE | 92-102 | 10 |
| APPLYVALUESET | function | ENV, UPDATES | 104-106 | 1 |
| PERSISTENV | function | ENV | 108-122 | 14 |
| DOPERSIST | function | ENV | 124-138 | 14 |
| RECOVERENV | function | – | 140-148 | 8 |
| WORLDMAPBEHAVIORUPDATE | function | ENV, ARGS | 154-166 | 12 |
| WORLDMAPBEHAVIORUPDATEFN | function | ENV, ARGS | 168-177 | 9 |
| WORLDMAPBEHAVIOROBSERVE | function | ENV, ARGS | 179-182 | 3 |
| WORLDMAPBEHAVIORUNOBSERVE | function | ENV, ARGS | 184-187 | 3 |
| WORLDMAPBEHAVIORGETENV | function | ENV, ARGS | 190-192 | 2 |
| WORLDMAPBEHAVIOR | function | ENV, MESSAGE | 220-224 | 3 |
| STARTWORLDMAPACTOR | function | OPTIONS | 234-251 | 17 |
| WORLDMAPHANDLE | var | – | 257-257 | 1 |
| WORLDMAPHANDLEINSTANCE | function | – | 259-262 | 2 |
| SUBMIT | function | ACTION | 264-264 | 1 |
| EXPECT | function | ID, INTERVAL, TIMEOUT | 265-265 | 1 |
| GETACTIONRESULT | function | ID | 266-266 | 1 |
| SENDWORLDMAPPATCH | function | PATCH, RESPONSESPEC | 272-277 | 5 |
| UPDATEWORLDMAPFN | function | FN, RESPONSESPEC | 279-282 | 3 |
| OBSERVEWORLDMAP | function | OBSERVER, RESPONSESPEC | 284-287 | 3 |
| UNOBSERVEWORLDMAP | function | OBSERVER, RESPONSESPEC | 289-292 | 3 |
| GETWORLDMAP | function | RESPONSESPEC | 294-297 | 3 |

41 declarations.

### Near-duplicates
* **`WORLDMAPBEHAVIORUPDATE`(154-166) and `WORLDMAPBEHAVIORUPDATEFN`(168-177)** share the
  identical tail — observer fan-out with per-observer try/catch + `PERSISTENV` (161-164 vs
  172-175). Only the env-derivation line differs.
* **`SUBMIT`(264)/`EXPECT`(265)/`GETACTIONRESULT`(266) duplicate renderactor.js
  167-169 byte-for-byte** with a different singleton — a genuine cross-file name collision
  (see renderactor §).
* `WORLDMAPBEHAVIOR`(220-224) ≡ `RENDERBEHAVIOR`(renderactor 99-103).
* `STARTWORLDMAPACTOR`'s verbosity block (235-242) ≡ `STARTRENDERACTOR`'s (renderactor
  172-178).
* `SENDWORLDMAPPATCH`(272-277) / `UPDATEWORLDMAPFN`(279-282) / `OBSERVEWORLDMAP`(284-287) /
  `UNOBSERVEWORLDMAP`(289-292) / `GETWORLDMAP`(294-297) are five copies of
  `var TAG = GENERATETAG(); SENDINSTRUCTION('WORLDMAPACTOR', '<VERB>', {...}, TAG, 'system',
  RESPONSESPEC);` — differing only in verb name and payload key.
* `SETINPATH` (92-102) is called twice in one line's worth of work in
  `APPLYVALUESET`(104-106) and again in the OBSERVE/UNOBSERVE behaviours (181, 186) where a
  direct object spread would do.

### Comment inventory
0 comment runs; no `//` or `/*`; none inside strings.

### Contract surface
6 types (1-16) registered 18-23; slices/keys `FRAMEWORKKEYS`(29) `PERSISTENTSLICES`(35);
env algebra `ISSETTLEDTASK`(43) `ISUNUSEDKEY`(52) `SWEEPSETTLEDTASKS`(63) `CONSOLIDATEENV`(77)
`SELECTPERSISTENTSLICES`(85) `SETINPATH`(92) `APPLYVALUESET`(104) `PERSISTENV`(108)
`DOPERSIST`(124) `RECOVERENV`(140); behaviours 154-192; `WORLDMAPBEHAVIOR`(220) +
`REGISTERDISPATCH('WORLDMAPACTOR', …)`(226); `REGISTERACTORSTATE('WORLDMAPACTOR', {})`(232);
`STARTWORLDMAPACTOR`(234) `WORLDMAPHANDLEINSTANCE`(259) `SUBMIT`(264) `EXPECT`(265)
`GETACTIONRESULT`(266) `SENDWORLDMAPPATCH`(272) `UPDATEWORLDMAPFN`(279) `OBSERVEWORLDMAP`(284)
`UNOBSERVEWORLDMAP`(289) `GETWORLDMAP`(294).
Persistence keys: `'actor:state:env'`(130,143); slices `HYPERVISOR`, `db`(35).

### Anomalies
* `SUBMIT`/`EXPECT`/`GETACTIONRESULT` collide with renderactor.js 167-169; in a flat global
  script the later-loaded file wins and the other actor's facade silently disappears.
* `WORLDMAPBEHAVIORGETENV` (190-192) returns `{ENV: ENV, RESPONSE: ENV}` — the only handler
  in G3 whose envelope shape differs (adds a bare `ENV` key beside `RESPONSE`); it is
  registered for **two** types (210-214).
* `WORLDMAPBEHAVIORUNOBSERVE`(184-187) returns a *new* env via `SETINPATH` but never calls
  `PERSISTENV` — observer list changes are not persisted, while UPDATE/UPDATEFN are.
* `STARTWORLDMAPACTOR` (234-251) sets `WORLDMAPSTATE` (238) and the actor state via
  `SETACTORSTATE`(245) *after* `RECOVERENV()` — the recovered env overwrites anything seeded
  before it, so the `OPTIONS.VERBOSITY` write at 240 can be lost on the recovery path.
* `DOPERSIST` (124-138) picks `DBSTORE` or `DB_STORE` or a no-op (128) — a third silent
  fallback pattern; on persist failure it only logs (131-132), never retries.
* `PERSISTDEBOUNCE`/`PERSISTMAXDEFER` (37-38) are bare numbers with no unit comment; the
  max-defer timer (116-121) can still fire a persist after `PERSISTTIMER` was reset.
* `CONSOLIDATEENV` (77-83) *drops* keys not in `FRAMEWORKKEYS` or `PIPELINEUSEDKEYS` — a
  destructive normalisation applied on every UPDATE; any slice a later actor adds without
  registering a used-key entry is silently deleted.

---

## 14. Cross-file handler-name matrix (the `renderactorhandler*` family)

**No `RENDERHANDLER_*` function is defined in more than one file.** The family splits the
verb space cleanly, one file per verb group:

| file | `RENDERHANDLER_*` names | count |
|---|---|---|
| canonical | `_CANONICAL` | 1 |
| io | `_PING` `_CRYPTO` `_PERSISTENCE` `_CREATEELEMENT` `_CREATECONTAINER` `_CREATEFROMHTML` `_PROPERTY` `_GEOLOCATION` `_LOADSCRIPT` `_RECOVER` `_LOADINGINDICATOR` `_REGISTEREVENTLISTENER` | 12 |
| layout | `_CHECKOVERFLOW` `_CORRECTOVERFLOW` `_CHECKSPACING` `_CORRECTSPACING` `_CHECKOVERLAP` `_CORRECTOVERLAP` `_CHECKSCROLLABILITY` `_CORRECTSCROLLABILITY` `_CHECKCONTROLLEDOVERLAY` `_CORRECTCONTROLLEDOVERLAY` `_REWRITESTYLEATTRS` `_CONSOLIDATESTYLES` `_PANELAYOUT` | 13 |
| queries | `_GETHTML` `_GETVALUE` `_GETSTYLE` `_GETPOSITION` `_GETLAYOUT` `_GETVIEWPORT` `_GETSCREEN` `_MATCHMEDIA` `_GETBODYHTML` `_GETELEMENTS` | 10 |
| setters | `_RENDER` `_CLEAR` `_REMOVE` `_HTML` `_SETSTYLES` `_SETATTR` `_TOGGLECLASS` `_SETHTML` `_SETPOSITION` `_SETSTYLE` `_SETVALUE` `_SETLAYOUT` `_RESTOREBODYHTML` | 13 |
| theme | `_PALETTEGENERATE` `_SETACCENT` `_OPTIMIZECONTRAST` `_OPTIMIZEHARMONY` `_OPTIMIZETEXTVISIBILITY` `_OPTIMIZEBUTTONVISIBILITY` `_VERIFYCONTRAST` `_VERIFYTEXTVISIBILITY` `_VERIFYBUTTONVISIBILITY` `_VERIFYHARMONY` `_CHECKFOCUSVISIBILITY` | 11 |

Total 60 distinct handler names, 60 distinct verbs, zero overlaps — i.e. same-name collisions
are **absent by construction**, and the real duplication is in the *shapes*, not the names:

1. Across the family the `document.getElementById(ARGS.ID)` + not-found/`APPLIED:false`
   guard appears **16×** (layout 10, queries 6) and the `ERROR:` variant **6×** more
   (theme 8, io `PROPERTY`).
2. The `SC = (typeof stylizercore !== 'undefined') ? stylizercore : null` probe appears
   **15×** (layout 7, theme 8).
3. `{RESPONSE:{VIOLATIONS: SU*/LC*(...)}}` is the same one-line adapter in **14** handlers
   (theme 5, layout 4, plus their `applied/converged` twins).

**Names that DO collide outside the handler family** (true redeclarations, identical bodies):
`SUBMIT` (renderactor 167 ≡ worldmap 264), `EXPECT` (168 ≡ 265), `GETACTIONRESULT`
(169 ≡ 266). Plus near-identical wrappers: `RENDERBEHAVIOR`(99) ≡ `WORLDMAPBEHAVIOR`(220),
`STARTRENDERACTOR`(171) ≈ `STARTWORLDMAPACTOR`(234).

**Cross-file symbols consumed but defined elsewhere in the group** (load-order hazards):
`PINGTYPE` (mailactor 4 → io 263) · `RECOVERTYPE` (nowhere in G3 → io 290) ·
`LCISINTENTIONALCLIP` (events 1 → style 1009) · all `LC*DOC`/`SU*` (style → layout handlers) ·
`SUDETECT*` (metrics → layout, style) · `WITHELEMENT`/`WITHELEMENTRETRY`/`WAITFORDOMREADY`/
`ENSURERENDERSLICE` (primitives → setters, io) · `GENERATETAG`/`SENDINSTRUCTION`/
`REGISTERACTORMESSAGE`/`INVOKEHANDLER` (mailactor → every other file).

**Globals referenced but defined in none of the 13 files:** `trampoline` (style 899,929,952,
975,1019) · `RECOVERTYPE` (io 290) · `INFERDISPATCHSTRATEGY` `ENQUEUEBATCH` `DISPATCHTOACTOR`
`ACTORCONSUMERS` (mailactor) · `tx*`/`wtparsehtml`/`iscanonicalmember`/`txtrimleft`
(canonical) · `stylizercore`/`colorcore`/`colorcontrast`/`colorharmony` (style, layout, theme) ·
`CREATEGARBAGECOLLECTOR`/`LISTOBJECTS`/`REGISTEROBJECT`/`INCREMENTRECEIVED`/`INCREMENTSENT`/
`COLLECTENDED` (events, io) · `createverbosityconstants`/`messagetype`/`stringtype`/
`objecttype`/`arraytype`/`numbertype`/`booleantype`/`anytype`/`functiontype`/`optionaltype`/
`REGISTERMESSAGETYPE`/`REGISTERRESPONSETYPE`/`GETMESSAGETYPE`/`MESSAGETYPEEXISTS`/
`DISPATCHTOACTOR`/`DBSTORE`/`DBRESTORE`/`DBLISTPREFIX`/`DBDELETE`/`mailboxresolve`/
`CREATEACTORHANDLE`/`REGISTERDISPATCH`/`REGISTERACTORSTATE`/`GETACTORSTATE`/`SETACTORSTATE`/
`ENSUREENVSLICE`/`createdomref`/`loginfo`/`logwarn`/`logdebug`.

---

## 15. Group-level anomalies (ranking)

1. **Five-copy convergence harness** in style.js (886-1021): ~70 lines, one implementation,
   five names. A single `RUNCONVERGENCELOOP(checkfn, mutatefn)` would collapse it and the
   corresponding five layout handlers.
2. **`trampoline` is undefined in G3 yet all five correction loops depend on it** — a single
   missing load-order entry breaks every CORRECT* verb with `ReferenceError`, and the failure
   surfaces only at the first layout repair, not at load.
3. **`RECOVERTYPE` is registered (io 290) but defined nowhere in the group** — the same
   load-order class of failure, and the only one that throws at *registration* time.
4. **Three globals are declared twice with identical bodies** (`SUBMIT`/`EXPECT`/
   `GETACTIONRESULT`, renderactor 167-169 vs worldmap 264-266) — whichever script is later
   silently rebinds the earlier actor's public facade.
5. **Two env slices named `render` and `RENDER`** (io 221-222 vs io 176-186, primitives 77,
   styles' callers) — the render actor keeps its state in a lowercase slice while its own
   recovery handler writes an uppercase path through `SETINPATH('RENDER')`.
6. **`DOMQUERYCOMMANDREGISTRY` is a declared contract with no enforcement** (primitives
   1-75); its `messages` list has drifted from the actual verb set (`canonical`, `property`
   present; `getbodyhtml` missing from `getters`; `getbodyhtml` not in `idexempt` despite
   taking no id).
7. **Comment coverage is effectively zero** (12/13 files silent; 14 comment lines total in
   the group, all in canonical + style 332) while the files carry 60 handler names, 22
   enqueuers and 57 verb strings whose cross-file relationships are only inferable.
8. **No function exceeds 80 lines** — the complexity is distributed across ~250 small
   functions, so the risk is not long functions but the 16 identical not-found prologues and
   the 15 identical `stylizercore` probes.
9. **Byte-identical verb pairs**: `RENDERHANDLER_SETPOSITION` ≡ `_SETSTYLE` (setters 162-167
   vs 169-174), `REGISTERBROADCASTTYPE` ≡ `REGISTERMAILBOXEXEMPT` (mailactor 168-179 vs
   208-219), `SUDETECTVIEWPORTWIDTH` ≡ `SUDETECTVIEWPORTHEIGHT` (metrics 1-13 vs 37-49),
   `axisstep` ≡ `buildstep` (style 73-83 vs 501-511).
10. **`worldmapactor.CONSOLIDATEENV` is destructive by default** (77-83) — every UPDATE
    prunes any env key not in `FRAMEWORKKEYS`(29) or a pipeline's `PIPELINEUSEDKEYS`, and the
    pruned result is what gets persisted (108-138); a slice registered later without a
    used-key entry is deleted on the next update rather than kept.
