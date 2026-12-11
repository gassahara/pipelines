# FACTS_A — structural fact sheet for G1, G2, G3 (29 files)

Compressed from `.modes/raw/READ_G1.md`, `READ_G2.md`, `READ_G3.md` only; no source file was read.
Report-stated totals: G1 1974 lines / 10 files, G2 3135 / 6, G3 3896 / 13. The per-file rows below sum to
1975 for G1 (READ_G1's own total differs from its row sum by 1); G2 and G3 row sums match their stated totals.
`n/s` = not stated in the report. Line numbers are reproduced exactly as the reports write them.

## TABLE

path | lines | SINGLE/MULTI | sub-concern ranges | #top-level decls | comment runs (kinds) | dup? | anomalies
js/bootloader.js | 378 | MULTI | a 1-276, b 278-311, c 313-378 | 8 | 1 (// 283-285, 3 lines) | Y | Y
js/context.js | 29 | MULTI (weak) | a 1-20, b 22-27, c 29 | 3 | 0 | N | Y
js/debugformatter.js | 63 | SINGLE | 13-63 (1-12 blank) | 1 | 0 | Y | Y
js/evalstack.js | 64 | SINGLE | 1-64 | 11 | 0 | Y | Y
js/frameworkblocks.js | 131 | MULTI | a 14-67, b 74-112, c 118-131 | 10 (+5 statement-level registrations) | 0 | Y | Y
js/messageregistry.js | 277 | MULTI | a 1-134, b 151-190, c 192-277 | 9 | 0 | Y | Y
js/messagetypes.js | 218 | MULTI | a 25-169, b 1-24 + 171-218 | 20 | 0 | Y | Y
js/typesystem.js | 421 | MULTI | a 1-19, b 21-50, c 52-79, d 82-188, e 190-321, f 324-421 | 21 | 0 | Y | Y
js/utils.js | 260 | MULTI | a 1-14, b 18-30, c 36-58, d 63-80, e 82-102, f 104-186, g 188-260 | 17 | 1 (// 43-45, 3 lines) | Y | Y
js/verbosity.js | 134 | SINGLE | 1-134 | 13 | 0 | Y | Y
js/actors/actorcore.js | 811 | MULTI | 1-47, 49-163, 167-201, 205-249, 253-279, 283-371, 375-440, 463-625, 629-664, 673-698, 714-749, 755-807 | 65 fn (+3 nested) + 17 vars | 0 | Y | Y
js/actors/apiactor.js | 197 | SINGLE | whole 1-197, subordinate 42-70 | 15 fn (+1 nested) + 6 vars | 3 (// 115, 120, 135 — 1 line each) | Y | Y
js/actors/dbactor.js | 450 | MULTI | 60-154, 158-301, 309-419, 425-450 | 35 fn (+4 nested) + 14 vars | 0 | Y | Y
js/actors/debugactor.js | 510 | MULTI | 1-48, 51-86, 104-186, 192-473, 475-510 | 24 fn + 11 vars | 0 | Y | Y
js/actors/executionactor.js | 687 | MULTI | 1-124, 127-155, 157-264, 284-491, 566-638, 644-658, 664-687 | 53 fn + 18 vars | 0 | Y | Y
js/actors/hypervisoractor.js | 480 | MULTI | 1-79, 82-128, 134-345, 351-412, 418-480 | 51 fn + 19 vars | 0 | Y | Y
js/actors/mailactor.js | 736 | SINGLE | 1-145, 156-328, 162-474, 649-736 | 51 decls (+1 top-level call) | 0 | Y | Y
js/actors/renderactor.js | 268 | MULTI | 29-93, 111-154, 160-186, 214-268 | 24 decls | 0 | Y | Y
js/actors/renderactorevents.js | 97 | MULTI | 1-6, 8-21, 23-34, 36-97 | 4 | 0 | Y | Y
js/actors/renderactorhandlercanonical.js | 176 | MULTI | 57-117, 119-147, 149-174 | 7 | 3 (// 1-11 header, 121-122, 168) | Y | Y
js/actors/renderactorhandlerio.js | 297 | MULTI | 1-64, 68-125, 129-218, 220-259 | 20 (10 types + 10 handlers) | 0 | Y | Y
js/actors/renderactorhandlerlayout.js | 236 | SINGLE | CHECK 82-166, CORRECT 94-166 | 30 (13 types + 17 handlers) | 0 | Y | Y
js/actors/renderactorhandlerqueries.js | 152 | SINGLE | types 1-26, handlers 39-122, registrations 124-152 | 17 | 0 | Y | Y
js/actors/renderactorhandlersetters.js | 235 | MULTI | 1-70, 72-88, 90-114, 116-196 | 16 | 0 | Y | Y
js/actors/renderactorhandlertheme.js | 180 | SINGLE | types 1-47, handlers 61-147, registrations 149-180 | 21 | 0 | Y | Y
js/actors/renderactormetrics.js | 49 | SINGLE | 1-49 | 3 | 0 | Y | Y
js/actors/renderactorprimitives.js | 152 | MULTI | 1-75, 77-89, 91-127, 129-152 | 7 | 0 | Y | Y
js/actors/renderactorstyle.js | 1021 | MULTI | 1-65, 103-172, 176-283, 301-443, 445-477, 493-636, 638-654, 656-828, 830-1021 | 59 | 1 (// 332, 1 line) | Y | Y
js/actors/worldmapactor.js | 297 | MULTI | 1-23, 29-106, 108-148, 154-192, 198-226, 232-297 | 41 | 0 | Y | Y

## DUPLICATES

G1 — js/
checkexistence (bootloader.js:282-292) ~ checkregistration (bootloader.js:294-304) — difference is the predicate (`typeof root[name] === 'undefined'` vs `RESOLVEHANDLER(entry.owner, type) !== 'function'`) and the early-out on `!entry.owner`.
checkstateregistration (bootloader.js:306-311) ~ checkexistence skeleton (282-292) — difference is a hard-coded `'WORLDMAPACTOR'` literal instead of an iteration.
render-actor shard rows (bootloader.js:145-176) ~ one row template — difference is the `src` string and the `provides` contents (4 of 10 rows carry `provides: []`).
block-compiler shard rows (bootloader.js:219-247) ~ one row template — difference is `src`/`provides`; the 5th row (248-251) omits `source`.
peekframe (evalstack.js:32-34) ~ currentcontinuation (evalstack.js:44-48) — difference is the fallback (`null` vs `evalstackidentity`) and the projection (`.cont`).
snapshotstack (evalstack.js:36-38) ~ restorestack (evalstack.js:40-42) — difference is the identifier only; restorestack ignores its first parameter.
frameworkblockfn (frameworkblocks.js:52-55) ~ frameworkblock (frameworkblocks.js:57-60) — difference is the returned expression (`[id].fn` vs `[id]`).
yjtagof (frameworkblocks.js:82-85) ~ yjattrsof (88-92) ~ yjsubnodes (108-112) — difference is the default (`''` vs `Array.isArray` rejection vs `[]`).
yjtextof (frameworkblocks.js:96-105) ~ yjnodekind (74-79) — difference is yjtextof inlines the two type probes instead of calling yjnodekind.
REGISTERMESSAGETYPE (messageregistry.js:165-177) ~ UNREGISTERMESSAGETYPE (179-190) — difference is register returns TYPE on a hit while unregister returns `false` and refuses static names.
MESSAGEREGISTRY.validate field loop (messageregistry.js:242-273) ~ validatefields (typesystem.js:34-50) ~ TYPEFN.validate (messagetypes.js:116-136) — difference is the spec dialect (string `'string'|'array?'|'any'`, `?` = optional).
validate error objects (messageregistry.js:254, 261, 265, 270) ~ one literal — difference is the message clause only.
seven primitive constructors (messagetypes.js:42-48) ~ one body — difference is the `kind` string literal only.
optionaltype (messagetypes.js:50-58) ~ defaultedtype (60-68) — difference is the returned `optional` flag and `defaultvalue`.
messagetype FIELDKEYS pass 1 (messagetypes.js:77-85) ~ pass 2 (88-91) — difference is pass 2 rebuilds `IFACE` from data pass 1 already validated.
REGISTERMESSAGETYPE (messagetypes.js:171-194) ~ UNREGISTERMESSAGETYPE (196-218) — difference is the same copy-on-write block appears twice in each (4 instances in 48 lines).
validateformalblock (typesystem.js:190-198) ~ validatecontainerrefs (277-305) ~ validatespawncontracts (307-321) — difference is `errors.push` vs `reduce` and spawncontracts' extra both-dna-and-dnaref rule (314).
validatefields (typesystem.js:34-50) ~ validatecall (61-79) — difference is push vs throw and `rules.required` vs `rule.required`.
nextoneof (typesystem.js:98-114) ~ nextproperty (141-153) ~ nextitem (159-168) ~ nextvalidator (173-179) — difference is the collection, the context string and whether errors are aggregated before retrying.
validatedomqueryblock (typesystem.js:338-351) ~ validateexecutionqueryblock (354-362) ~ validatestorequeryblock (364-370) ~ validateblockproperties (372-377) — difference is the allow-list (external validator vs inlined arrays vs object check).
getproperty (utils.js:212-217) ~ getfunction (utils.js:219-224) — difference is the predicate (`!== 'function'` vs `=== 'function'`).
markdowntohtml (utils.js:149-176) ~ formataitext (178-186) — difference is split on `'\n'` with block grouping vs split on `'\n\n'` with `<br>`.
apidebugenabled (utils.js:18-30) ~ apidebugdisplayplan (63-80) — difference is boolean vs entry list, plus the fallback to `callsiteid` as endpoint key (25 vs 70).
resolvepath (utils.js:188-197) ~ getprop (199-210) — difference is none; they are sequential halves of one lookup, split arbitrarily.
TRANSDUCEKINDS recipe/step/scenario entries (utils.js:37-39) — 3-way duplicate in a 6-line table, difference is the key name only.
logcritical (verbosity.js:85-87) ~ logerror (89-91) ~ logwarn (93-95) ~ loginfo (97-99) ~ logdebug (101-103) — difference is the `constants.X` member only (logcritical passes `constants.none`).
getverbosity level blocks (verbosity.js:39-42, 43-46, 47-50) — difference is the local temp name (`l`, `v`, `vl`).
getverbosityname switch (verbosity.js:107-114) ~ creatverbosityconstants table (3-10) — difference is `case` labels vs object keys; `none === critical === 0` makes both return `'none'`.
resolvelevel (verbosity.js:21-32) ~ getverbosity (34-56) — difference is getverbosity re-enters resolvelevel instead of inlining the clamp.
logblockdebug (verbosity.js:118-133) ~ debugformatter.js JSON.stringify-in-try/catch (36-44) — difference is no shared helper between the two copies.
DYNAMICMESSAGETYPESREF/GETDYNAMICMESSAGETYPES/MESSAGETYPEEXISTS/REGISTERMESSAGETYPE/UNREGISTERMESSAGETYPE (messagetypes.js:1-24, 171-218) ~ same five names (messageregistry.js:151-190) — difference is the signature (`TYPEVALUE: function` vs `TYPE: string`) and later-load-wins.

G2 — js/actors/
REGISTERPOLLERRECIPIENT (actorcore.js:484-495) ~ REGISTERBROADCASTRECIPIENT (511-522) ~ REGISTERSUPPRESSIBLETYPE (538-549) ~ REGISTERBATCHABLETYPE (565-576) ~ REGISTERRESPONSETYPE (677-688) — difference is the `*REF` name, the `[REGISTERX]` tag and `CURRENT[NAME] === true` vs `hasOwnProperty`.
UNREGISTERPOLLERRECIPIENT (actorcore.js:496-504) ~ UNREGISTERBROADCASTRECIPIENT (523-531) ~ UNREGISTERSUPPRESSIBLETYPE (550-558) ~ UNREGISTERBATCHABLETYPE (577-585) ~ UNREGISTERRESPONSETYPE (690-698) — difference is the same three items.
INCREMENTSENT (actorcore.js:332-343) ~ INCREMENTRECEIVED (345-356) — difference is `SENTCOUNT` vs `RECEIVEDCOUNT`.
immutable-expand-freeze idiom (actorcore.js:59-62, 75-78, 88-91, 182-185, 217-220, 229-232, 245-247, 490-493, 500-502, 517-520, 544-546, 571-573) — 12 copies, difference is none structurally.
SETACTORSTATE (actorcore.js:73-80) ~ SETRENDERACTOR (177-187) ~ REGISTERTRIGGER (209-222) — difference is SETRENDERACTOR hardcodes the `RENDERACTOR` key.
REGISTERTRIGGER (actorcore.js:209-222) ~ REGISTERCCCHANDLER (718-731) — difference is the CCC variant validates `HANDLER` is a function.
REVALIDATEALL (actorcore.js:242-249) ~ copy→freeze→return — difference is none; it is a no-op rebuild, functionally dead.
ENQUEUEAPI (apiactor.js:165-174) ~ ENQUEUEFETCH (176-184) — difference is the verb, the payload keys and an extra `ROUTER` field.
APIHANDLER_API (apiactor.js:151) ~ APIHANDLER_FETCH (152) — difference is the `ISTEXTUAL` boolean.
APIDEBUGSITES (apiactor.js:46-48) ~ apidebugsites (49) — difference is casing only (literal alias).
DEBUGON gate (apiactor.js:74-76) ~ same gate (102-110, 138, 141, 146) — difference is none; one flag re-tested 5×.
SUBMIT/EXPECT/GETACTIONRESULT (apiactor.js:195-197) ~ debugactor.js:508-510 ~ dbactor.js:432-434 ~ executionactor.js:671-673 ~ hypervisoractor.js:466-468 — difference is none; same three global names rebound five times.
APIHANDLEINSTANCE (apiactor.js:188-193) ~ debugactor.js:503-506 ~ dbactor.js:427-430 ~ executionactor.js:666-669 ~ hypervisoractor.js:461-464 — difference is none (lazy singleton ×5).
DBSTORE (dbactor.js:393-396) ~ DBRESTORE (398-401) ~ DBLIST (403-406) ~ DBDELETE (416-419) — difference is the verb, the payload key and the fallback (`undefined` vs `[]`).
DBLIST (dbactor.js:403-406) ~ DBLISTPREFIX (411-414) — difference is a `PREFIX` payload.
CONSOLIDATEGRAPH (dbactor.js:183-200) ~ PASSOBJECTPAIRDEDUP (236-262) — difference is the nested copy inlines STOREPAIR and also accepts lowercase `pairReference` (239).
RESTOREGRAPH (dbactor.js:202-212) ~ RESOLVENODE (290-299) — difference is RESOLVENODE lacks the null/undefined head guard.
PAIRIDENTITY (dbactor.js:161-169) ~ inline copies at 243 and 252 — difference is call vs inline (3 copies of normalize-then-lookup).
SERIALIZEFORPERSISTENCE (dbactor.js:80-121) ~ SANITIZEFORSTATE (executionactor.js:129-144) — difference is typed markers + REFMAP vs string flattening.
STARTDBACTOR (dbactor.js:440-450) ~ STARTEXECUTIONACTOR (executionactor.js:675-685) ~ STARTHYPERVISORACTOR (hypervisoractor.js:470-480) — difference is the actor-name literal.
ENQUEUEDEBUGPING (debugactor.js:487-490) ~ ENQUEUEDEBUGRECOVER (492-495) — difference is the verb literal.
log-panel refresh block (debugactor.js:329-331) ~ (337-339) ~ (399-405 with 346-348) — difference is the log list passed (filtered vs `[]`).
SENDINSTRUCTION('WORLDMAPACTOR','UPDATE',…) line (debugactor.js:220-222) ~ 239-241 ~ 318-320 ~ 331 ~ 339 ~ 349 ~ 430-432 — difference is none; byte-identical 7×.
debug-slice default literal (debugactor.js:128-138) ~ (416-426) — difference is factory vs RECOVER fallback only.
ENTRY projection literal (debugactor.js:366-372) ~ (375-381) — difference is batch vs single branch.
CCC button triple (debugactor.js:289-294, 295-300, 303-309) — difference is the EXECUTIONACTOR verb only.
DEBUGBEHAVIORRECOVER (debugactor.js:413-438) ~ EXECUTIONBEHAVIORRECOVER (executionactor.js:466-476) ~ HYPERVISORBEHAVIORRECOVER (hypervisoractor.js:326-341) — difference is the db slice key, the fallback literal and hypervisor's extra `typeof` guard.
TASKINDEX projection (executionactor.js:173, 186, 338-339, 392) — 5 copies, difference is none.
task summary projection (executionactor.js:373, 381, 392) — difference is `SERIALIZED`/`CONSUMERCOUNT` constants vs merged.
CANCELTASK (executionactor.js:233-248) ~ STOPTASK (250-264) — difference is CANCEL recurses into `CHILDTASKIDS` and the status/error strings.
EXECUTIONBEHAVIORCANCELTASK (executionactor.js:396-402) ~ EXECUTIONBEHAVIORSTOPTASK (404-410) — difference is one call.
14 enqueue one-liners (executionactor.js:644-658) — difference is the verb and payload only.
SETTLETASK (executionactor.js:566-610) ~ EXECUTIONBEHAVIORTASKSETTLED (447-464) — difference is SETTLETASK also broadcasts `BLOCKEXECUTED`/`BLOCKFAILED` (585-598).
EXECUTIONBEHAVIORPIPELINELOADED (executionactor.js:284-293) ~ EXECUTIONBEHAVIORREGISTERPIPELINE (478-487) — difference is `STATUS='running'` vs `USESELEMENTSNAPSHOTS=true`.
MARKBOOTTYPE (hypervisoractor.js:40-42) ~ MARKBOOTTYPE redeclaration (43-45) — difference is `optionaltype(booleantype())` vs `booleantype()`.
HYPERVISORBEHAVIORGETENV (hypervisoractor.js:147-155) ~ GETLATESTENV (171-179) — difference is the local and returned variable names only.
HYPERVISORBEHAVIORGETROUTE (hypervisoractor.js:213-218) ~ GETPROGRAM (269-275) — difference is which slice field is read.
WORLDMAPACTOR/UPDATE publish block (hypervisoractor.js:124-126, 141-143, 165-167, 191-193, 207-209, 225-227, 250-252, 263-265, 281-283, 334-336) — difference is the slice variable only.
17 setter handlers (hypervisoractor.js:138-145, 157-169, 187-195, 203-211, 220-229, 244-254, 256-267, 277-285) — difference is the mutated field only.
19 enqueue one-liners (hypervisoractor.js:435-453) — difference is verb/payload only; all delegate to ENQUEUEHYPERVISOR (430-433).

G3 — js/actors/ (mail + render family)
REGISTERBROADCASTTYPE (mailactor.js:168-179) ~ REGISTERMAILBOXEXEMPT (208-219) — difference is the target ref and the param name.
UNREGISTERBROADCASTTYPE (mailactor.js:181-191) ~ UNREGISTERMAILBOXEXEMPT (221-231) — difference is the target ref and the param name.
CREATEEXPECTATION (mailactor.js:248-275) ~ WAITFORMAILBOX (387-414) — difference is none; both arm a `setTimeout` fabricating the same `mailbox-wait-timeout`.
SENDINSTRUCTION (mailactor.js:516-594) ~ MAILDELIVER (702-721) — difference is none in the INFERDISPATCHSTRATEGY ladder (556-586 vs 713-719).
22 ENQUEUE* vars (renderactor.js:131-154) — difference is the verb; 14 share the identical `{ VALUE: REST[0] }` payload body.
SUBMIT (renderactor.js:167) ~ SUBMIT (worldmapactor.js:264) — difference is the bound singleton (`RENDERACTORHANDLE` vs `WORLDMAPHANDLE`).
EXPECT (renderactor.js:168) ~ EXPECT (worldmapactor.js:265) — difference is the bound singleton.
GETACTIONRESULT (renderactor.js:169) ~ GETACTIONRESULT (worldmapactor.js:266) — difference is the bound singleton.
RENDERBEHAVIOR (renderactor.js:99-103) ~ WORLDMAPBEHAVIOR (worldmapactor.js:220-224) — difference is the actor name.
STARTRENDERACTOR (renderactor.js:171-186) ~ STARTWORLDMAPACTOR (worldmapactor.js:234-242) — difference is `WORLDMAPSTATE` vs `ENV.VERBOSITY` in the verbosity block.
MATCHINGOBJECTS filter (renderactorevents.js:50-55) ~ EXISTING filter (renderactorhandlerio.js:235-240) — difference is the `domevent` vs `dom-event` alternative.
yjcanonicalfrommd branches (renderactorhandlercanonical.js:65-115) — five clone branches, difference is the tag and the inner parser.
yjcanonicaljsonnode array branch (renderactorhandlercanonical.js:20-24) ~ yjcanonicalfrommd list branch (72-82) — difference is that the `dl > dt/dd` branch (26-32) is new work.
REG/DOMREFFN prologue (renderactorhandlerio.js:94-96) ~ (102-104) ~ (113-115) — difference is identifiers bumped to `REG2/DOMREFFN2`, `REG3/DOMREFFN3`.
WIN platform ladder (renderactorhandlerio.js:71) ~ (78) ~ (131) — difference is none.
try/catch ERROR wrapper (renderactorhandlerio.js:87, 91-97, 101-105, 109-116, 124) — difference is none across 5 handlers.
RENDERHANDLER_RECOVER env-rebuild blocks (renderactorhandlerio.js:174-182) ~ (184-190) — difference is whether the DB value is used.
CHECK/CORRECT not-found prologue (renderactorhandlerlayout.js:82-84, 94-96, 107-109, 118-120, 129-131, 135-137, 142-144, 148-150, 155-157, 161-163) — 10 byte-identical prologues, difference is none.
no-option CORRECT tail (renderactorhandlerlayout.js:94-105, 135-140, 148-153, 161-166) — difference is none (`APPLIED`/`CONVERGED` pair).
stylizercore probe (renderactorhandlerlayout.js:89, 101, 112, 123, 171, 178, 186) — difference is none (7 sites incl. PANELAYOUT).
options-resolution preamble (renderactorhandlerlayout.js:85-90, 97-102, 110-113, 121-124) — difference is none.
EL not-found prologue (renderactorhandlerqueries.js:40-41, 46-47, 55-56, 66-67, 73-74, 102-103) ~ layout prologue — difference is the `ERROR` vs `SKIPPED` key.
RENDERHANDLER_GETPOSITION (renderactorhandlerqueries.js:65-70) ~ GETLAYOUT (72-81) — difference is the projected fields, no shared helper.
RENDERHANDLER_SETPOSITION (renderactorhandlersetters.js:162-167) ~ SETSTYLE (169-174) — difference is the function name only (byte-identical).
RENDERHANDLER_SETSTYLES (renderactorhandlersetters.js:136-141) ~ SETSTYLE body — difference is `ARGS.STYLES` vs `ARGS.VALUE`.
RENDERHANDLER_SETLAYOUT (renderactorhandlersetters.js:182-187) ~ SETSTYLE — difference is `EL.style` → `EL` (one token).
.then/.catch response tail (renderactorhandlersetters.js:133, 139-140, 145-146, 151-152, 158-159, 165-166, 172-173, 178-179, 185-186) — difference is none across 9 of 13 handlers.
climbancestors (renderactorhandlersetters.js:103-106) ~ SUGETANCESTORS (renderactorstyle.js:2-6) — difference is none; same `acc.concat([p])` climb.
DESCRIBEDOMELEMENT (renderactorhandlersetters.js:90-100) ~ sukindof (renderactorstyle.js:176-190) — difference is intent only, not byte structure.
four OPTIMIZE handlers (renderactorhandlertheme.js:85-111) — difference is the `SU*` callee only.
five VERIFY/CHECK handlers (renderactorhandlertheme.js:113-147) — difference is the `SU*` callee only.
theme not-found + SC prologue (renderactorhandlertheme.js:86-88, 93-95, 100-102, 107-109, 114-116, 122-124, 129-131, 136-138, 143-145) — 8 copies, difference is none.
RENDERHANDLER_SETACCENT (renderactorhandlertheme.js:66-83) ~ `axisfromrule`/`buildstep` (renderactorstyle.js) — difference is a third encoding of "a style rule".
SUDETECTVIEWPORTWIDTH (renderactormetrics.js:1-13) ~ SUDETECTVIEWPORTHEIGHT (37-49) — difference is `clientWidth/innerWidth/width` vs `clientHeight/innerHeight/height`.
WITHELEMENT (renderactorprimitives.js:91-102) ~ WITHELEMENTRETRY (104-127) — difference is RETRY adds a `MutationObserver`.
getters (renderactorprimitives.js:2-9) / setters (10-19) / messages (20-35) — difference is none; 19 of 34 verb strings repeat.
ENSURERENDERSLICE slice literal (renderactorprimitives.js:77-89) ~ inline slices (renderactorhandlerio.js:176-186, 221-222) — difference is a third spelling of the same keys.
axisstep (renderactorstyle.js:73-83) ~ buildstep (renderactorstyle.js:501-511) — difference is the local name and one default value.
matchentry (renderactorstyle.js:547-554) ~ suismatch (192-224) — difference is matchentry is a strict subset (no kind/depth/ancestor/sibling/role/state).
SUGETANCESTORS (renderactorstyle.js:1-7) ~ SUGETSIBLINGS (9-15) ~ SUGETDEPTH (17-21) ~ SUGETALLDESCENDANTS (23-28) — difference is the return shape (array vs count).
LCCORRECTSPACINGDOC (renderactorstyle.js:886-901) ~ LCCORRECTOVERLAPDOC (917-931) ~ LCCORRECTSCROLLABILITYDOC (940-954) ~ LCCORRECTCONTROLLEDOVERLAYDOC (963-977) ~ LCCORRECTOVERFLOWDOC (998-1021) — difference is which `LCCHECK*` is called and the single mutation.
LCCHECKSCROLLABILITYDOC (renderactorstyle.js:933-938) ~ LCCHECKCONTROLLEDOVERLAYDOC (956-961) — difference is the predicate only.
SUOPTIMIZECONTRAST (renderactorstyle.js:656-678) ~ SUOPTIMIZEHARMONY (680-699) ~ SUVERIFYHARMONY (795-817) — difference is none in the core/contrast/harmony triple-resolution.
SUGETRGBHEX (renderactorstyle.js:458-463) ~ inlined pattern at 459, 466, 660-662, 683-684, 743-744, 798-799 — difference is inline vs call (6 sites).
applystyle (renderactorstyle.js:556-558) ~ setters inline mutation (renderactorhandlersetters.js:138, 163-164, 170-171, 184) — difference is inline vs helper.
sasplitwhitespace (renderactorstyle.js:333-347) ~ `sc.tokenizewhitespace` (366, 428) — difference is none; the fallback fork exists twice.
SUAPPLYSTEP (renderactorstyle.js:30-65) ~ `stylizercore.applystep` (834) — difference is the file defines the fallback and prefers the external implementation.
WORLDMAPBEHAVIORUPDATE (worldmapactor.js:154-166) ~ WORLDMAPBEHAVIORUPDATEFN (168-177) — difference is the env-derivation line.
SENDWORLDMAPPATCH (worldmapactor.js:272-277) ~ UPDATEWORLDMAPFN (279-282) ~ OBSERVEWORLDMAP (284-287) ~ UNOBSERVEWORLDMAP (289-292) ~ GETWORLDMAP (294-297) — difference is verb name and payload key only.
SETINPATH (worldmapactor.js:92-102) ~ reuse at 104-106, 181, 186 — difference is a direct object spread would do.

## COMMENT HAZARDS

js/utils.js:96 — string literal `'https://vflkhntzwfovnuyccxow.supabase.co/functions/v1/shared-frontend-api'` (fallback arg to `pick(...)` inside `createapiconstants`).
js/utils.js:98 — string literal `'https://vflkhntzwfovnuyccxow.supabase.co/functions/v1/kis-router'`.
js/utils.js:100 — string literal `'https://vflkhntzwfovnuyccxow.supabase.co/functions/v1'`.
Only these three in all of G1; the report says a naive `//`→EOL stripper truncates them mid-URL and yields unterminated strings from line 96 onward, corrupting the file.
near-miss, not a hazard — js/actors/apiactor.js:109 `'text/plain, */*'`: contains `*/*`, not `//`; flagged only as mis-tokenisable by a regex scanner.
near-miss, not a hazard — js/actors/renderactorhandlercanonical.js:132, 139, 154 `'/values'`: single slashes, JSON-pointer strings. G2/G3 report zero `//` or `/*` inside any string, template or regex literal.

## CONTRACT SURFACE

js/bootloader.js: pipelinesmanifest getroot checkexistence checkregistration checkstateregistration runpipelineboot pipelinesbase bootpipeline
js/context.js: createinitialworldmap updateworldmap select
js/debugformatter.js: formatdebugtrace
js/evalstack.js: evalstackidentity initialevalstack pushframe popframe peekframe snapshotstack restorestack currentcontinuation chaincontinuations getcurrentcallerid evalstackstate
js/frameworkblocks.js: FRAMEWORKBLOCKREGISTRY registerframeworkblock frameworkblockfn frameworkblock frameworkblockids yjnodekind yjtagof yjattrsof yjtextof yjsubnodes
js/messageregistry.js: MESSAGETYPES MAILBOXFILTERTYPES DYNAMICMESSAGETYPESREF GETDYNAMICMESSAGETYPES MESSAGETYPEEXISTS REGISTERMESSAGETYPE UNREGISTERMESSAGETYPE MESSAGEREGISTRYSTORE MESSAGEREGISTRY
js/messagetypes.js: DYNAMICMESSAGETYPESREF MESSAGETYPEVALUESREF GETDYNAMICMESSAGETYPES GETMESSAGETYPE GETTYPESTRUCTURE MESSAGETYPEEXISTS messagetypevalidkinds kindmatches stringtype numbertype booleantype objecttype arraytype functiontype anytype optionaltype defaultedtype messagetype REGISTERMESSAGETYPE UNREGISTERMESSAGETYPE
js/typesystem.js: extractstagesblocks typeschema validatefields validate validatecall validateschemainner validateschema validateformalblock validatestageflow validatemonadalgebra validateblockio validateblockfnio validatecontainerrefs validatespawncontracts validateblocktype validatedomqueryblock validateexecutionqueryblock validatestorequeryblock validateblockproperties validateeventstage validateexplicitblockcontract
js/utils.js: deepmerge apidebugenabled TRANSDUCEKINDS transduce apidebugdisplayplan createapiconstants escapehtml formatinlinetext parseline markdowntohtml formataitext resolvepath getprop getproperty getfunction setproperty createnodefromtemplate
js/verbosity.js: creatverbosityconstants constants resolvelevel getverbosity setverbosity emit logcritical logerror logwarn loginfo logdebug getverbosityname logblockdebug
js/actors/actorcore.js: ACTORCONSUMERS ACTORSURFACEREGISTRY AGGREGATEBEHAVIOR ACTORSTATESREF ACTORREGISTRYREF SCRIPTLOADTIMEOUTREF POLLERRECIPIENTSREF BROADCASTRECIPIENTSREF SUPPRESSIBLETYPESREF BATCHABLETYPESREF BATCHWINDOWSREF VERBOSITYTHRESHOLDREF RESPONSETYPESREF CCCREGISTRYREF BATCHBUFFERS REGISTERACTORSURFACE REGISTERDISPATCH GETACTORSURFACE GETAGGREGATEBEHAVIOR REGISTERACTORHANDLER REGISTERACTORSTATE GETACTORSTATE SETACTORSTATE ENSUREENVSLICE DISPATCHPROJECT …
js/actors/apiactor.js: APITYPE FETCHTYPE APIRESULTTYPE FETCHRESULTTYPE APIDEBUGSITEREF APIACTORNAMES REGISTERAPIDEBUGSITE APIDEBUGSITES apidebugsites EMITAPIDEBUG APIREQUESTCORE APIHANDLER_API APIHANDLER_FETCH APIBEHAVIOR ENQUEUEAPI ENQUEUEFETCH APIHANDLE APIHANDLEINSTANCE SUBMIT EXPECT GETACTIONRESULT
js/actors/dbactor.js: STORETYPE RESTORETYPE LISTTYPE DELETETYPE DBRESULTTYPE DBTAGCOUNTER DBVERBOSITYCONSTANTS DBSTATE ROOTKEY MAXKEYS MAXENTRYBYTES SERIALIZEDNA DESERIALIZEDNA PAIRSTORE PAIRCOUNTER DBACTORHANDLE GENERATEDBTAG SENDDBINSTRUCTION GETSTORAGE ENSUREDBSLICE SERIALIZEFORPERSISTENCE PERSISTATTEMPT PERSIST DNAREPLACER DNAREVIVER …
js/actors/debugactor.js: INITOVERLAYTYPE SHOWTYPE HIDETYPE LOGLINETYPE RECOVERTYPE GETLOGSTYPE DEBUGLOGSMAX DEBUGLOGSMIRROR DEBUGLOGDATAMAX DEBUGSLICEUPDATEDEBOUNCE DEBUGSLICEUPDATETIMER DEBUGSLICEUPDATEENV DEBUGHANDLE DEBUGACTORSHOWTYPENAME DEBUGACTORNAMES debugactorlogs TRUNCATELOGDATA SCHEDULEDEBUGSLICEUPDATE GETCTX BTN ENSUREOVERLAY ENSUREDEBUGSLICE BUILDLOGVIEWERHTML DEBUGBEHAVIORPING DEBUGBEHAVIORINITOVERLAY …
js/actors/executionactor.js: PIPELINELOADEDTYPE ENVUPDATEDTYPE GETSTATUSTYPE EXECUTEELEMENTTYPE AWAITTASKTYPE GETTASKSTYPE GETTASKSTATUSTYPE CANCELTASKTYPE STOPTASKTYPE CCCABORTTYPE CCCCONTINUETYPE CCCRETRYTYPE TASKSETTLEDTYPE REGISTERPIPELINETYPE TASKRESULTTYPE TASKHISTORYMAX EXECUTIONACTORHANDLE EXECUTIONACTORSUBMISSIONTYPES EXECUTIONACTORNAMES SANITIZEFORSTATE ENSUREEXECUTIONSLICE NEXTTASKID ISSETTLED SWEEPSETTLEDTASKS REMOVETASKFROMHISTORY …
js/actors/hypervisoractor.js: LOADTYPE SAVETYPE SETENVTYPE GETLATESTENVTYPE GETRENDERHTMLTYPE SETRENDERHTMLTYPE GETEXECUTIONSTACKTYPE SETEXECUTIONSTACKTYPE GETROUTETYPE SETROUTETYPE GETACTIVEPIPELINESTYPE UNREGISTERPIPELINETYPE SETPROGRAMTYPE GETPROGRAMTYPE MARKBOOTTYPE EVENTTRIGGEREDTYPE ACTIVATEACTORSTYPE HYPERVISORPERSISTENTFIELDS HYPERVISORACTORHANDLE ENSUREHYPERVISORSLICE SWEEPHYPERVISORSLICE CREATEHYPERVISORERRORCONTEXT REGISTERHYPERVISORPIPELINE HYPERVISORBEHAVIORLOAD HYPERVISORBEHAVIORSAVE …
js/actors/mailactor.js: MAILVERBOSITYCONSTANTS MAILSTATE PINGTYPE RESPONSETYPE SENDTYPE ACKTYPE MAILACTORVOCABULARY MAILACTORENVELOPEKEYS MAILACTORINTERFACES MAILACTORVALIDATE REGISTERACTORMESSAGE RESOLVEHANDLER EXTRACTPAYLOAD INVOKEHANDLER EXPECTATIONS BROADCASTTYPESREF GETBROADCASTTYPES REGISTERBROADCASTTYPE UNREGISTERBROADCASTTYPE MAILBOXEXEMPTREF GETMAILBOXEXEMPT REGISTERMAILBOXEXEMPT UNREGISTERMAILBOXEXEMPT CREATEEXPECTATION ARMEXPECTATIONRESOLVER …
js/actors/renderactor.js: DOMRESULTTYPE EVENTLISTENERREGISTEREDTYPE SCRIPTLOADEDTYPE RENDERACTORNAMES RENDERBEHAVIOR CREATEENQUEUER ENQUEUERENDER…ENQUEUEMATCHMEDIA (22 vars) RENDERACTORHANDLE RENDERACTORHANDLEINSTANCE SUBMIT EXPECT GETACTIONRESULT STARTRENDERACTOR EXPECTELEMENT
js/actors/renderactorevents.js: LCISINTENTIONALCLIP CREATEEVENTPRODUCERCONSUMER SCHEDULEGCCYCLE ENSUREEVENTOBSERVER
js/actors/renderactorhandlercanonical.js: CANONICALTYPE yjcanonicaljsonnode yjcanonicalmdheading yjcanonicalmdlist yjcanonicalfrommd yjcanonicalmember RENDERHANDLER_CANONICAL
js/actors/renderactorhandlerio.js: CRYPTOTYPE PERSISTENCETYPE CREATEELEMENTTYPE CREATECONTAINERTYPE CREATEFROMHTMLTYPE PROPERTYTYPE GEOLOCATIONTYPE LOADSCRIPTTYPE LOADINGINDICATORTYPE REGISTEREVENTLISTENERTYPE RENDERHANDLER_PING _CRYPTO _PERSISTENCE _CREATEELEMENT _CREATECONTAINER _CREATEFROMHTML _PROPERTY _GEOLOCATION _LOADSCRIPT _RECOVER _LOADINGINDICATOR _REGISTEREVENTLISTENER
js/actors/renderactorhandlerlayout.js: CHECKOVERFLOWTYPE CORRECTOVERFLOWTYPE CHECKSPACINGTYPE CORRECTSPACINGTYPE CHECKOVERLAPTYPE CORRECTOVERLAPTYPE CHECKSCROLLABILITYTYPE CORRECTSCROLLABILITYTYPE CHECKCONTROLLEDOVERLAYTYPE CORRECTCONTROLLEDOVERLAYTYPE REWRITESTYLEATTRSTYPE CONSOLIDATESTYLESTYPE PANELAYOUTTYPE RENDERHANDLER_CHECKOVERFLOW _CORRECTOVERFLOW _CHECKSPACING _CORRECTSPACING _CHECKOVERLAP _CORRECTOVERLAP _CHECKSCROLLABILITY _CORRECTSCROLLABILITY _CHECKCONTROLLEDOVERLAY _CORRECTCONTROLLEDOVERLAY _REWRITESTYLEATTRS …
js/actors/renderactorhandlerqueries.js: GETHTMLTYPE GETVALUETYPE GETSTYLETYPE GETPOSITIONTYPE GETLAYOUTTYPE GETVIEWPORTTYPE GETSCREENTYPE MATCHMEDIATYPE GETBODYHTMLTYPE GETELEMENTSTYPE RENDERHANDLER_GETHTML _GETVALUE _GETSTYLE _GETPOSITION _GETLAYOUT _GETVIEWPORT _GETSCREEN _MATCHMEDIA _GETBODYHTML _GETELEMENTS
js/actors/renderactorhandlersetters.js: RENDERTYPE CLEARTYPE HTMLTYPE REMOVETYPE SETSTYLESTYPE SETATTRTYPE TOGGLECLASSTYPE SETHTMLTYPE SETPOSITIONTYPE SETSTYLETYPE SETVALUETYPE SETLAYOUTTYPE RESTOREBODYHTMLTYPE RENDERHANDLER_RENDER _CLEAR _REMOVE DESCRIBEDOMELEMENT BUILDWRITERDOMCONTEXT _HTML _SETSTYLES _SETATTR _TOGGLECLASS _SETHTML _SETPOSITION …
js/actors/renderactorhandlertheme.js: PALETTEGENERATETYPE SETACCENTTYPE OPTIMIZECONTRASTTYPE OPTIMIZEHARMONYTYPE OPTIMIZETEXTVISIBILITYTYPE OPTIMIZEBUTTONVISIBILITYTYPE VERIFYCONTRASTTYPE VERIFYTEXTVISIBILITYTYPE VERIFYBUTTONVISIBILITYTYPE VERIFYHARMONYTYPE CHECKFOCUSVISIBILITYTYPE RENDERHANDLER_PALETTEGENERATE _SETACCENT _OPTIMIZECONTRAST _OPTIMIZEHARMONY _OPTIMIZETEXTVISIBILITY _OPTIMIZEBUTTONVISIBILITY _VERIFYCONTRAST _VERIFYTEXTVISIBILITY _VERIFYBUTTONVISIBILITY _VERIFYHARMONY _CHECKFOCUSVISIBILITY
js/actors/renderactormetrics.js: SUDETECTVIEWPORTWIDTH SUDETECTFONTSIZE SUDETECTVIEWPORTHEIGHT
js/actors/renderactorprimitives.js: DOMQUERYCOMMANDREGISTRY VALIDATEDOMQUERYCOMMAND ENSURERENDERSLICE WITHELEMENT WITHELEMENTRETRY WAITFORDOMREADY REINJECTSCRIPTTAGS
js/actors/renderactorstyle.js: SUGETANCESTORS SUGETSIBLINGS SUGETDEPTH SUGETALLDESCENDANTS SUAPPLYSTEP isaxis axisstep select makeaxiselement applytransform applyaxes sukindof suismatch sucategoryerror sustructural sudescenapply axisfromrule SUBUILDLAYOUTPROPERTYMAP sasplitwhitespace SUGETPROPSFROMMAP SUCOMPUTEINTRINSICSIZE SUESTIMATERECURSIVEBOUNDS SUGETEFFECTIVEBACKGROUND SUGETRGBHEX …
js/actors/worldmapactor.js: UPDATETYPE UPDATEFNTYPE OBSERVETYPE UNOBSERVETYPE GETWORLDMAPTYPE GETENVTYPE WORLDMAPSTATE FRAMEWORKKEYS PERSISTENTSLICES PERSISTDEBOUNCE PERSISTMAXDEFER PERSISTTIMER PERSISTMAXTIMER PERSISTPENDING ISSETTLEDTASK ISUNUSEDKEY SWEEPSETTLEDTASKS CONSOLIDATEENV SELECTPERSISTENTSLICES SETINPATH APPLYVALUESET PERSISTENV DOPERSIST RECOVERENV WORLDMAPBEHAVIORUPDATE …

## ANOMALIES

Oversized (over 80 lines, body size = end-start+1 per the report):
js/messagetypes.js:messagetype:69-169:101
js/typesystem.js:validateschemainner:82-181:100
js/actors/debugactor.js:DEBUGBEHAVIORSHOW:246-355:110

G1:
bootloader.js — 58-entry manifest with 14 rows built from 2 shard templates (145-176, 219-251).
bootloader.js — SUBMIT/EXPECT/GETACTIONRESULT claimed as provided by six rows (118, 122, 129, 139, 188, 266).
bootloader.js — `source`, `owner`, `types`, `exemptFromL1L2` never read; only entry.src/provides/owner/types are (286-303).
bootloader.js — checkstateregistration returns `{ok:true}` for every owner except WORLDMAPACTOR (308).
bootloader.js — formatting drift: line 217 indented 4 spaces deeper, line 218 has no indentation; line 354 ends in a trailing space; `pipelinesbase` is a var between two functions.
bootloader.js — bootpipeline touches document.head/createElement with no typeof guard (358, 368) while getroot is guarded (279).
context.js — `select` is a generic single-word global (29) in a flat namespace.
context.js — createinitialworldmap's reduce accumulator is the seed object, so baseenv escapes as env (9-12).
context.js — undeclared, unguarded UPDATEWORLDMAPFN (24) and SENDWORLDMAPPATCH (26).
context.js — zero comments despite a non-obvious function→dispatch / non-function→patch contract.
debugformatter.js — undeclared `frames` read (14); in a browser it is window.frames, so line 18 discards it and the trace renders empty — the default is dead.
debugformatter.js — unescaped interpolation of message (24), fnname (54), callerid (55), safeargs (56) into HTML.
debugformatter.js — safeargs uses two truncation rules (38-43 objects with ellipsis, 46 primitives without).
debugformatter.js — 12 blank leading lines (1-12).
evalstack.js — restorestack's unused `state` parameter (40); nothing in G1 calls it.
evalstack.js — chaincontinuations reverses then reduces (50-57); direction is load-bearing and uncommented.
evalstack.js — evalstackstate (64) mutable singleton beside an immutable API, boundary unmarked.
evalstack.js — 4-space indentation while every other G1 file uses 2.
frameworkblocks.js — registerframeworkblock performs 8 sequential hand-written `throw new TypeError` guards (16-50).
frameworkblocks.js — spec.deps rejected (32-34) while spec.meta/spec.fn are coerced to `{}`/`null` (47-48); `fn: null` is an accepted entry.
frameworkblocks.js — frameworkblockids copies the key array element-by-element for no reason (62-67).
frameworkblocks.js — 5 registration objects re-create an identical `inputs` object (118-131); 13 blank leading lines.
messageregistry.js — MESSAGEREGISTRY object literal is 84 lines (194-277); validate alone is 56 (221-276).
messageregistry.js — file is not in the load manifest (no `src: 'messageregistry.js'` in bootloader 1-276).
messageregistry.js — five of its names are also defined in messagetypes.js with different signatures; later load silently wins.
messageregistry.js — undeclared ACTORCONSUMERS write (205-206), two keys per registration (exact + lower-cased), no typeof guard.
messageregistry.js — validate accepts known types the owner never declared, validating against `iface = {}` (235-241); unknown fields are never rejected.
messageregistry.js — two incompatible iface dialects coexist (125-134 type-name strings vs 201 `{iface, handler}`).
messageregistry.js — register never checks for a duplicate `owner:type`; re-registration silently overwrites.
messagetypes.js — five globals re-declare messageregistry.js names with different semantics (REGISTERMESSAGETYPE function-vs-string, MESSAGETYPEEXISTS static-table check, UNREGISTERMESSAGETYPE value purge).
messagetypes.js — the two registries drift: the dynamic name set is mirrored only if absent (186-192), values set is the source of truth.
messagetypes.js — GETTYPESTRUCTURE blindly calls `V.structure()` on whatever GETMESSAGETYPE returned (14-18).
messagetypes.js — TYPEFN.produce silently drops unknown keys (142); TYPEFN.project is the same filter without validation.
messagetypes.js — duplicate diagnostic literal `{KIND, TYPENAME, ERRORS}` at 97 and 153.
messagetypes.js — mixed identifier conventions (SCREAMING, flat-lowercase, abbreviated caps) with no comment.
typesystem.js — case-mismatch bug at 343: probes lowercase `validatedomquerycommand` while the manifest (bootloader 148) provides `VALIDATEDOMQUERYCOMMAND`, so every domquery block fails validation.
typesystem.js — validateblocktype allow-list (325) omits `'storequery'` and `'spawn'` although validatestorequeryblock (364-370) and the spawn validators exist.
typesystem.js — three unclaimed globals: extractstagesblocks (1), validateschemainner (82), validateexplicitblockcontract (393).
typesystem.js — `validate` (52) returns `{tag:'success'}` for an unknown schema name (54) and is the name utils.js probes at 203.
typesystem.js — four hand-kept literal tables: type allow-list (325), execution commands (359), store commands (368), ambientkeys (203-207).
typesystem.js — dead: validatemonadalgebra (247-255) has no caller; refsproduced records only writer/fn outputs (279-290).
utils.js — six unclaimed globals: TRANSDUCEKINDS, transduce, apidebugenabled, apidebugdisplayplan, formatinlinetext, parseline.
utils.js — transduce depends on unguarded `deps.yjexprendercontainer` (37-39); 3 of 4 TRANSDUCEKINDS entries are the same one-liner.
utils.js — getprop probes `typeof validate === 'function'` (203) and falls back to a no-op validator — silent soft dependency on typesystem.js.
utils.js — getproperty/getfunction/createnodefromtemplate inline Maybe literals 6× (214, 216, 221, 223, 236, 259).
utils.js — formatinlinetext's replacepairs applies `'***'`, `'**'`, `'*'` in order-dependent sequence (118-125), no warning.
utils.js — escapehtml is a per-character array round-trip (104-114); resolvepath's inner walk is recursive with no depth cap (191-195).
utils.js — deepmerge returns `source` wholesale when either argument is a non-object/array (1-14).
verbosity.js — `constants` (19) is a collision-prone global not in the manifest; `emit` (72), `resolvelevel` (21), `logblockdebug` (118) also unclaimed.
verbosity.js — level collision: `none` and `critical` both map to 0 (3-4), so logcritical cannot be silenced and getverbosityname(0) returns `'none'` (108).
verbosity.js — uppercase mirror loop adds 7 aliases, making `constants` a 14-key object built by string upper-casing (12-15).
verbosity.js — setverbosity writes `level` and `verbosity` only (63-64) while getverbosity reads four keys — setter and getter disagree on state shape.
verbosity.js — emit treats critical and error identically (75); the first clause is what fires for logcritical, so the disjunction is redundant there.

G2:
actorcore.js — REGISTERACTORHANDLER ignores ACTORNAME and hardcodes `'WORLDMAPACTOR'` (40, 45): every actor's handler lands in the worldmap cell.
actorcore.js — DISPATCHPROJECT(VALUE, MESSAGE, ACTORNAME) never reads MESSAGE or ACTORNAME (94).
actorcore.js — DISPATCHIMMUTABLE, GETAGGREGATEBEHAVIOR, GETACTORREGISTRY and REVALIDATEALL have no call site in this file.
actorcore.js — `gcfindobject` (310) is the only lowercase name in an all-CAPS namespace.
actorcore.js — ~40 of 811 lines are separator blanks: 443-462 (20), 588-591, 666-672, 700-713, 751-754, 809-811.
actorcore.js — EXPECT polls with setTimeout at 50 ms default, no backoff, 30 s default timeout (409-424).
apiactor.js — APIREQUESTCORE is 78 lines mixing URL selection, headers, payload rewrite, fetch, parse, error mapping and env publication (72-149).
apiactor.js — REGISTERAPIDEBUGSITE pushes into a module-level array with no cap and no dedupe (43).
apiactor.js — EMITAPIDEBUG swallows all errors with an empty catch (69).
apiactor.js — `Authorization: 'Bearer ' + (ARGS.TOKEN || '')` always sent even when empty (103); body undefined for non-POST (133).
apiactor.js — APIRESULTTYPE/FETCHRESULTTYPE declared, registered and response-typed but never constructed (16-25; handler returns plain `{STATUS, DATA}` at 142).
apiactor.js — bare string errors API_BASE_ABSENT (117), AUTH_URL_ABSENT (122), ROUTER_URL_ABSENT (126), ROUTE_ABSENT (127).
dbactor.js — DNAREVIVER executes stored source via `new Function('return (' + VALUE.SOURCE + ')')()` (144, 147) — persisted data becomes code on restore; highest-severity G2 finding.
dbactor.js — OPTIMIZESERIALIZEDDNA recursive via OPTIMIZECYCLE with no depth cap; each cycle JSON.parse(JSON.stringify(...)) a full copy (231-284).
dbactor.js — DBBEHAVIORSTORE eviction treats `Object.keys(STORE)[0]` as "oldest" — insertion-order assumption, no timestamp (322-326).
dbactor.js — DBLIST silently drops PREFIX support that DBBEHAVIORLIST implements (403 vs 347-350).
dbactor.js — MAXENTRYBYTES = 6 MB per entry against a typically 5 MB localStorage quota (65).
dbactor.js — PERSIST rewrites the entire store on every write (128, 124), synchronous.
dbactor.js — DBSTATE is built from `createverbosityconstants()` at load (61); a missing factory throws before any handler registers.
dbactor.js — GETSTORAGE silently returns null on failure so quota errors are indistinguishable from absence (67-74).
debugactor.js — REGISTERACTORMESSAGE for GETLOGS (462-463) precedes the declaration of DEBUGBEHAVIORGETLOGS (469-473) — hoisting-only ordering outlier.
debugactor.js — HTML injection: BUILDLOGVIEWERHTML concatenates MESSAGE/PREFIX/TIME/JSON.stringify(DATA) into innerHTML with no escaping (176-181, 401); assertion table splices ROW.desc/ROW.values (266-273).
debugactor.js — PINGTYPE used at 444 is declared in none of the six G2 files.
debugactor.js — DEBUGACTORSHOWTYPENAME (21) returns a constant and has no caller.
debugactor.js — GETCTX uses UPPERCASE sentinels while the ABORT fallback at 304 uses lowercase — same sentinel, two casings.
debugactor.js — global listeners guarded by an ENV-slice flag, so RECOVER re-installs and leaks them (203-217).
debugactor.js — log cap enforced twice against different caps while BUILDLOGVIEWERHTML independently slices to 200 (145, 387-394).
debugactor.js — TRUNCATELOGDATA caps DATA at 2048 but the mirror keeps the truncated object, losing the original (55, 60-70).
executionactor.js — EXECUTIONBEHAVIORCCCCONTINUE is a no-op stub returning `{ENV, RESPONSE:{}}` (412-415) while ABORT/RETRY are implemented.
executionactor.js — AWAITTASK blocks on a promise in mutable task state; if the task is trimmed the waiter is never resolved and the resolve fn is dropped (358, 192-200).
executionactor.js — TRIMTASKORDER uses a trampoline (199) while RUNELEMENTTASK/SETTLETASK and CANCELTASK (238) are plain recursion.
executionactor.js — SETTLETASK mutates NEXTENV.execution in place and returns it, so the actor's ENV and RESPONSE alias one object graph (566).
executionactor.js — EXECUTIONBEHAVIOREXECUTEELEMENT calls MAKETASK then RUNELEMENTTASK synchronously before returning, so the returned ENV may be stale (311).
executionactor.js — naming drift: P3 (298), T2 (390), TASK4 (451), P10 (482), CAPTURED_ENV (357, only snake_case in G2).
executionactor.js — dead: ENSUREEXECUTIONACTORREADY (687) and EXECUTIONACTORSUBMISSIONTYPES (78-80) have no caller in this file.
executionactor.js — SANITIZEFORSTATE applied on ENVUPDATED/REGISTERPIPELINE (299, 484) but not on PIPELINELOADED's ARGS.ENV (289).
hypervisoractor.js — GETENVTYPE used at 357 is declared nowhere in this file: ReferenceError at load and 20 handlers never register — highest-risk G2 line.
hypervisoractor.js — MARKBOOTTYPE double declaration (40-45) with incompatible schemas; MARKBOOT reads `ARGS.BOOT !== false` (280), so the stricter schema won.
hypervisoractor.js — HYPERVISORBEHAVIORLOAD (134-136) and ACTIVATEACTORS (343-345) are pure no-op stubs; ACTIVATEACTORS still has a type, registration and enqueue helper.
hypervisoractor.js — GETENV duplicates GETLATESTENV exactly; GETENVTYPE's absence leaves one working verb plus one broken registration.
hypervisoractor.js — SWEEPHYPERVISORSLICE and CREATEHYPERVISORERRORCONTEXT have no caller, so the persistent-field allow-list is never applied and SAVE publishes the whole slice (102-118, 138).
hypervisoractor.js — REGISTERHYPERVISORPIPELINE publishes a WORLD MAP update as a registration side effect, so REGISTERPIPELINE publishes twice (120, 237-242).
hypervisoractor.js — SETENV stores ARGS.ENV unsanitized; functions, DOM nodes and cycles can enter the slice (157-169).
hypervisoractor.js — EVENTTRIGGERED returns bare ENV for the STAGE-absent case, indistinguishable from a stage that ran (304).

G3:
mailactor.js — SENDINSTRUCTION span 79 / body 77 is the group's largest function and the only one near the 80-line threshold.
mailactor.js — dead BROADCASTNAMES (370-375) duplicates the two REGISTERBROADCASTTYPE calls at 195-196; nothing reads it.
mailactor.js — MAILGETACTIONSTATUS can never return TIMEOUT because REJECTEXPECTATION deletes the entry first (323).
mailactor.js — four frozen-ref registries (162-231) are four hand-rolled versions of one idea.
mailactor.js — undeclared couplings: INFERDISPATCHSTRATEGY (556), ENQUEUEBATCH (559), DISPATCHTOACTOR (584), ACTORCONSUMERS (551, 569, 717), DBSTORE (588), mailboxresolve (273, 388, 733), MESSAGETYPEEXISTS (525), GETMESSAGETYPE (61, 600).
renderactor.js — EXPECTELEMENT reads GETACTORSTATE('WORLDMAPACTOR') (222, 242) — a render helper reaching into worldmap state.
renderactor.js — STARTRENDERACTOR mixes worldmap state too (175-176, 180).
renderactor.js — RENDERACTORNAMES is a 57-key table with no consumer in this file; drift against registrations is unverifiable locally.
renderactor.js — CREATEENQUEUER's response-spec sniff inspects `arguments[arguments.length-1]` and accepts last-arg-as-object only with responsetype/responseType (122-126).
renderactorevents.js — ENSUREEVENTOBSERVER installs three document-level capture listeners behind one boolean; a second render slice gets no observer — silent event loss (93-95).
renderactorevents.js — four `typeof X === 'function' ? X : fallback` probes (31, 48-49) repeat a pattern used in handlerio (232-234) and style (834, 984-986).
renderactorhandlercanonical.js — lowercase `yj*` naming breaks the family's SCREAMING convention and reads like an inlined import.
renderactorhandlercanonical.js — seven tx-* globals with no guard except txclassifyvalue (34).
renderactorhandlercanonical.js — yjcanonicalfrommd is a 59-line hand-written parser that cannot handle nested lists, inline emphasis or indented continuation.
renderactorhandlercanonical.js — FORMAT read per value (159) but txdetect ignores it when present.
renderactorhandlerio.js — RECOVERTYPE referenced at 290, defined nowhere in G3 — throws at registration time if load order is wrong.
renderactorhandlerio.js — PINGTYPE at 263 is defined in mailactor.js (4-7): silent dependency on the mail core loading first.
renderactorhandlerio.js — two state slices for one actor: RECOVER writes uppercase `NEXTENV.RENDER` (176-186) while REGISTEREVENTLISTENER uses lowercase `NEXTENV.render` (221-222).
renderactorhandlerio.js — LOADSCRIPT reimplements settle-once + timeout with no dedupe against an existing `<script src>`.
renderactorhandlerio.js — trailing registration block mixes tabs and spaces (263-297).
renderactorhandlerlayout.js — all ten CHECK/CORRECT handlers are thin adapters over LC*/SU* globals defined in style.js and events.js; correctness depends on four files' load order.
renderactorhandlerlayout.js — CONSOLIDATESTYLES (179) vs SUCONSOLIDATESTYLES (style 639) carry two different default safe-prop lists.
renderactorhandlerlayout.js — PANELAYOUT mutates six EL.style properties with no failure path and hardcodes `'app-shell'`/`'reading-column'` (192).
renderactorhandlerlayout.js — types 1-55 are 13 near-identical `{ID, OPTIONS?}` blocks, 10 of them literally the same two fields.
renderactorhandlerqueries.js — GETELEMENTS' recursive walk is depth-bounded only by DOM depth; LIMIT can be reached too late to prevent overflow (101-122).
renderactorhandlerqueries.js — GETSTYLE enumerates all computed properties per element — the heaviest per-call payload in the group (54-63).
renderactorhandlerqueries.js — GETVALUE returns a bare boolean for checkbox/radio (50) and an object otherwise — polymorphic response shape.
renderactorhandlersetters.js — RENDER does `console.error` + `throw` (75), the only rethrow in the group; every sibling converts to `{RESPONSE:{ERROR}}`.
renderactorhandlersetters.js — SETPOSITION/SETSTYLE mutate `el.style` with arbitrary caller-supplied property names, no allow-list (163-164, 170-171).
renderactorhandlersetters.js — HTML applies `SENTINEL + TRANSFORMED` and, when APPEND is false, replaces innerHTML — the sentinel lands on full rewrites (126-127).
renderactorhandlersetters.js — RESTOREBODYHTML and HTML both write innerHTML with no script-tag sanitisation and are otherwise unlinked.
renderactorhandlertheme.js — hard-coded `document.getElementById('approot')` (72) — the only hard-coded app root id in G3.
renderactorhandlertheme.js — SETACCENT validates only `HEX.charAt(0) === '#'`, not length or digits, so `#zz` passes (70).
renderactorhandlertheme.js — OPTIMIZEBUTTONVISIBILITY forwards only `(ROOT, SC)`, dropping THEMESTYLES/OPTIONS its own type declares (26-30, 106-111).
renderactorhandlertheme.js — stale mtime (2026-10-05 19:42) and the only file where every handler takes ENV yet never touches it.
renderactorhandlertheme.js — SUCHECKFOCUSVISIBILITY returns a bare array (147) while siblings wrap in `{RESPONSE:{VIOLATIONS}}`.
renderactormetrics.js — width/height duplication: two 11-line bodies that should be one parameterised probe.
renderactormetrics.js — all three return null/16 without a document, and callers null-check inconsistently (layout 87, 99, 190 vs style 302).
renderactormetrics.js — SUDETECTFONTSIZE has no DPR fallback, an asymmetry with the width/height probes.
renderactorprimitives.js — VALIDATEDOMQUERYCOMMAND (48-75) has no caller in any of the 13 files — a contract with no enforcement.
renderactorprimitives.js — registry drift: `messages` contains `'canonical'` (34) and `'property'` (23), `getters` omits `'getbodyhtml'`, optimize*/panelayout sit only in `setters`.
renderactorprimitives.js — `idexempt` lists only getviewport/getscreen/matchmedia (36), so a validator would reject `getbodyhtml`, which takes no id.
renderactorprimitives.js — ENSURERENDERSLICE uses lowercase `'render'` while every caller in handlerio writes `'RENDER'`.
renderactorprimitives.js — REINJECTSCRIPTTAGS calls `loginfo({}, …)` with a synthetic empty env (149).
renderactorstyle.js — five-correction-loop copy (886-1021): ~70 lines of identical control flow, one implementation, five names.
renderactorstyle.js — axisstep/buildstep duplication means a new axis field must be added in two places.
renderactorstyle.js — SUREWRITESTYLEATTRS splits rules three ways with try/finally cleanup of DOM marker attributes (603-636, 627-632).
renderactorstyle.js — LCISINTENTIONALCLIP is defined in renderactorevents.js (1-6); style.js throws if it loads first (1009).
renderactorstyle.js — `trampoline` is called at 899, 929, 952, 975, 1019 and defined nowhere in the 13 files; all five correction loops depend on it.
renderactorstyle.js — LCCORRECTOVERFLOWDOC wraps the element in a div with `width:'80%'` / `overflow:'scroll'`, which can introduce a new violation (1010-1014).
renderactorstyle.js — hard-coded magic numbers with no constants table: 1.2 (356), 0.6 (426), 44 (730, 733, 789), 12 (845), 0.5 (692, 808), `'10'` (972), `'pan-y'` (949).
renderactorstyle.js — SUCHECKFOCUSVISIBILITY returns a bare array while siblings return `{RESPONSE:{VIOLATIONS}}` (819-828).
renderactorstyle.js — SUCOMPUTEINTRINSICSIZE throws on missing property-map entries and width-less images (374, 380); its only caller guards with try/catch (994), so the throw is control flow.
worldmapactor.js — SUBMIT/EXPECT/GETACTIONRESULT collide with renderactor.js 167-169; the later script silently rebinds the other actor's facade.
worldmapactor.js — WORLDMAPBEHAVIORGETENV returns `{ENV: ENV, RESPONSE: ENV}` — the only differing envelope in G3 — and is registered for two types (190-192, 210-214).
worldmapactor.js — UNOBSERVE returns a new env via SETINPATH but never calls PERSISTENV, so observer list changes are not persisted (184-187).
worldmapactor.js — STARTWORLDMAPACTOR sets state after RECOVERENV(), so the recovered env can overwrite the OPTIONS.VERBOSITY write at 240 (238-245).
worldmapactor.js — DOPERSIST picks DBSTORE or DB_STORE or a no-op (128) and only logs on failure, never retries (131-132).
worldmapactor.js — PERSISTDEBOUNCE/PERSISTMAXDEFER are bare numbers with no unit comment; the max-defer timer can fire after PERSISTTIMER was reset (37-38, 116-121).
worldmapactor.js — CONSOLIDATEENV destructively drops any env key not in FRAMEWORKKEYS or a pipeline's PIPELINEUSEDKEYS on every UPDATE (77-83).

Cross-file, as recorded by the reports:
G1 — five globals declared twice with incompatible signatures (messagetypes.js vs messageregistry.js).
G1 — only 2 of 10 files carry comments (2 runs, 6 lines in 1974); blank runs of 4-16 lines sit where banners would have been.
G1 — `checkexistence` cannot catch most of the drift it exists for: 6 unclaimed globals in utils.js, 4 in verbosity.js, 3 in typesystem.js, 15 in messagetypes.js, 1 in frameworkblocks.js.
G1 — no file contains any module artefact (no require, module.exports, import/export, window.X =).
G2 — the same handle façade (SUBMIT/EXPECT/GETACTIONRESULT + *HANDLEINSTANCE) is duplicated across five actor files; last script loaded owns the names.
G2 — comment density is effectively zero: 3 comment lines in 3135, all in apiactor.js (115, 120, 135).
G2 — every actor repeats the same declare-messagetype → register → REGISTERACTORMESSAGE → REGISTERDISPATCH block; a table-driven registry would remove roughly 300 of 3135 lines.
G3 — three globals declared twice with identical bodies across renderactor.js and worldmapactor.js.
G3 — two env slices named `render` and `RENDER` coexist for one actor.
G3 — comment coverage: 12 of 13 files silent, 14 comment lines total, all in canonical and style 332.

## REPORT.GAPS

G1 — scope was `js/*.js` only; the subdirectories `actors/`, `blocks/`, `constants/`, `factory/`, `functorial/`, `fundamental/`, `nodes/`, `renderers/`, `types/` are listed but were not read.
G1 — counts are hand enumerations over the returned text; no grep, regex or scanner was used, so no machine cross-check exists.
G1 — n/s: whether any of the unclaimed globals are consumed by files outside G1 (the report only checks the G1 manifest claims).
G2 — stated that all six files were read end to end and no region skipped; no explicit non-reads.
G2 — actorcore.js: DISPATCHIMMUTABLE, GETAGGREGATEBEHAVIOR, GETACTORREGISTRY and REVALIDATEALL have no call site *in this file* and "may be used elsewhere" — call sites outside actorcore were not determined.
G2 — hypervisoractor.js: whether another loaded script defines GETENVTYPE is not determined ("unless another loaded script defines GETENVTYPE").
G3 — scope is exactly the 13 files; the claims "`trampoline` / `RECOVERTYPE` defined nowhere" are asserted only for G3, not for the tree.
G3 — renderactor.js: drift between RENDERACTORNAMES and the actual registrations (spread over six other files) is "unverifiable locally".
G3 — mailactor.js / renderactorevents.js / metrics.js / primitives.js / queries.js / setters.js / theme.js / layout.js / io.js / canonical.js: no unread region or undetermined item is recorded (n/s beyond the above).
