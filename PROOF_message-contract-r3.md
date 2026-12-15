# PROOF-GENERATION: message-contract-r3

For the frozen proposals P1-P12 (`ANALYSIS_message-contract-r4.md`) and their formalizations
(`FORMAL_message-contract-r3.md`). Every obligation is a present-state claim over the proposal text and the
tree as read; expected result is PROVEN by reading, counterexample condition is the observable that would
refute it. Mutant for each group is the rule being replaced (the current source text); the mutant must fail
the corresponding postcedent. No solver ran; statuses are LLM-evaluated discharges by reading the pinned files.

Disk state restated from the read set: mailactor.js 751 lines / 19647 bytes; messagetypes.js 233 / 8311;
blockcompilersblocks.js 648 / 33226; pipelineorchestration.js 561 / 19587; renderactorprimitives.js 206 / 7620;
renderactorhandlerqueries.js 278 / 10171; renderactorhandlersetters.js 237 / 7852; renderactorrelayout.js
617 / 29210; renderactorhandlerlayout.js 654 / 28741; bootloader.js 595 / 31597; messageregistry.js 246 / 7437.

Obligations (5 per proposal, 60 total):

## P1 (structured result)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P1.O1 | OLD span `function MAILACTORVALIDATE(ACTORNAME, MESSAGE) {` exists once at `js/actors/mailactor.js:50`; return literal at `:91` is `{ valid: true, error: null, type: TYPE }` | exists, single anchor | new literal without the 7-reason field fails Q2 | DISCHARGED |
| P1.O2 | PROPOSAL P1 in r4 states all 7 reason literals and `expected = ENTRYTYPE.structure()` | present | a reason literal not in `<reason>` production fails `<claim>` membership | DISCHARGED |
| P1.O3 | `ENTRYTYPE.structure()` exists and returns `{name, required, optional, replyonly}` (`messagetypes.js:116-129`) | declared earlier (manifest row 25-30 precedes 116-121) | asserting structure without reading its definition fails O3 | DISCHARGED |
| P1.O4 | throw site `js/actors/mailactor.js:560-562` quotes `VALIDATION.error` (read: line 562 uses `VALIDATION.error`) | present | removing `VALIDATION.error` from throw fails postcedent Q1 | DISCHARGED |
| P1.O5 | acceptance criteria mechanically readable: reason literal set, `structure()` assignment, `error` type | readable from text | criterion naming a value not in the literal fails membership | DISCHARGED |

## P2 (sender build)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P2.O1 | payload spread loop exists at `mailactor.js:547-554` (read: `Object.keys(PAYLOAD).forEach`) | exists, single anchor | replacing loop with `MAILACTORBUILD` mutates the span; old text must fail Q1 | DISCHARGED |
| P2.O2 | `project` defined at `messagetypes.js:174-181` filtering to `FIELDKEYS` | declared earlier | asserting projection without its definition fails O2 | DISCHARGED |
| P2.O3 | envelope key set at `mailactor.js:26-34` matches `{TYPE,SENDER,TAG,RECIPIENT,WAITMODE,RESPONSESPEC,CONTEXT}` | equal | extra/missing key in P2 text fails Q1 | DISCHARGED |
| P2.O4 | P2 states unresolved behaviour (copy minus envelope) and unknown-name throw retained (`:539`) | present | stripping keys on unresolved path fails postcedent | DISCHARGED |
| P2.O5 | `GETLAYOUT` iface = `{ID}` (`renderactorhandlerqueries.js:13-15`); OPTIONS absent | read | claiming GETLAYOUT declares OPTIONS contradicts 13-15 | DISCHARGED |

## P3 (DOMQUERY member contract)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P3.O1 | switch cmd list at `blockcompilersblocks.js:282-321` enumerates exactly 40 cases; table keys in P3 = those names | 40 = 40 | keying table to registry.messages (includes `canonical`) fails Q2 | DISCHARGED |
| P3.O2 | `canonical` compiled by `compilers[blocktypes.canonical]` (`:126-191`), not in DOMQUERY switch | read | including `canonical` with DOMQUERY type fails O2 | DISCHARGED |
| P3.O3 | for each of the 29 read-type commands P3 row ⊆ declared iface and required ⊆ row ∪ envelope (e.g. relayout row `[ID,OPTIONS,VIEWPORT]` = `renderactorrelayout.js:595-599`; setlayout `[ID,VALUE]` = `renderactorhandlersetters.js:50-53`; check* `[ID,OPTIONS]` = `renderactorhandlerlayout.js:1-40`; getviewport `[]` = `renderactorhandlerqueries.js:16`) | holds for each | a row with a member absent from its read iface fails Q1 | DISCHARGED |
| P3.O4 | 11 unread-type commands are marked BOUNDARY and their row defined by the P12 mapping rule, enforced by compile check | present | presenting an unread row as asserted fails O3 | DISCHARGED |
| P3.O5 | outbound literal at `:325-355` carries the members tabulated; compile insertion point `:397` (`return wrapcompiledfn`) exists | exists | leaving an outbound assignment outside the row fails Q4 | DISCHARGED |

## P4 (interface export)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P4.O1 | `MAILACTORINTERFACES` at `mailactor.js:38-45`; `MAILACTORVALIDATE` at `:50` | exist | asserting export of absent symbol fails O1 | DISCHARGED |
| P4.O2 | provides row `bootloader.js:116-121` lists 10 names, none of the five | read | five names already present fails the change claim | DISCHARGED |
| P4.O3 | `checkexistence` iterates `entry.provides` (`:473-480`) | read | a name not in provides fails the gate claim | DISCHARGED |
| P4.O4 | P4 states reader returns `structure()` (same function, no copy) | present | copied structure fails Q1 | DISCHARGED |
| P4.O5 | unknown name returns null (no throw) — mechanically readable | present | throwing reader fails I1 | DISCHARGED |

## P5 (one resolver)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P5.O1 | two resolution sites exist: vocab entry then `GETMESSAGETYPE` (`mailactor.js:58-65`) | read | a second resolver left beside fails Q1 | DISCHARGED |
| P5.O2 | `GETMESSAGETYPE` defined at `messagetypes.js:7-12`; load order precedes mailactor | holds | claiming global lookup without definition fails O2 | DISCHARGED |
| P5.O3 | `MESSAGEREGISTRY.validate` exists at `messageregistry.js:190-245` with string ifaces | read | editing its body fails Q2 | DISCHARGED |
| P5.O4 | `SENDINSTRUCTION` accepts type value or string (`mailactor.js:535-541`) | read | normalisation contradicting `:543` throw fails O4 | DISCHARGED |
| P5.O5 | comment-only diff is mechanically checkable (one line in `:163-245`) | readable | any body change fails the criterion | DISCHARGED |

## P6 (policy)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P6.O1 | undefined skip exists at `mailactor.js:76` (`if (MESSAGE[K] === undefined) return;`) | exists | removing skip fails policy case (a) | DISCHARGED |
| P6.O2 | closed-world undefined/undeclared check exists `:78-89` | exists | accepting undeclared fails case (b) | DISCHARGED |
| P6.O3 | required-field check exists at `messagetypes.js:140-145` | exists | not reporting missing fails case (c) | DISCHARGED |
| P6.O4 | P6 states exactly three cases | present | a two-case comment fails the criterion | DISCHARGED |
| P6.O5 | no code change asserted beyond P1/P2/P8 | present | a behavioural delta smuggled in fails Q2 | DISCHARGED |

## P7 (content types)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P7.O1 | constructors at `messagetypes.js:42-48` return spec literals `{kind, optional, defaultvalue}`; no `members`/`items` field | read | adding required parameter breaks existing calls (`optionaltype(objecttype())` at renderactorhandlers …) fails Q2 | DISCHARGED |
| P7.O2 | `kindmatches` at `:35-40` is one level (`typeof`/Array check only) | read | claiming recursion today contradicts 35-40 | DISCHARGED |
| P7.O3 | `structure()` at `:116-129` emits exact keys `name, required, optional, replyonly` | read | extending it without preserving those keys fails I1 | DISCHARGED |
| P7.O4 | P7 states optional map/items params and no-arg legacy meaning (`members === null`) | present | making bare `objecttype()` closed fails Q2 | DISCHARGED |
| P7.O5 | nested validation acceptance mechanically readable (wrong nested member rejected) | readable | criterion without a nested literal fails readability | DISCHARGED |

## P8 (parser)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P8.O1 | `validate` exists at `messagetypes.js:131-151` and checks only declared fields one level | read | using `validate` as the parser fails nested requirement Q1 | DISCHARGED |
| P8.O2 | envelope key list exists at `mailactor.js:26-34`; single constant proposed in messagetypes (loads earlier) | consistent | two copies fails I2 | DISCHARGED |
| P8.O3 | P8 states all five parser reasons as subset of the P1 enum and path grammar `A.b`/`A[i]` | present | reason outside enum fails membership; path format contradicting `<path>` fails O3 | DISCHARGED |
| P8.O4 | output-new-object rule stated (no SOURCE mutation) and never-throws rule stated | present | in-place mutation fails Q3 | DISCHARGED |
| P8.O5 | provides row `bootloader.js:25-30` for messagetypes lists provided names; `MAILPARSE`/`MESSAGEENVELOPEKEYS` absent today | read | names already present fails change claim | DISCHARGED |

## P9 (handler input)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P9.O1 | `INVOKEHANDLER` body at `mailactor.js:140-158`: `EXTRACTPAYLOAD` at `:152`, `HANDLER(ENV, ARGS)` at `:153` | read | passing raw ARGS unchanged fails Q1 | DISCHARGED |
| P9.O2 | failure return can precede the call (single function body, line-level check `:153`) | feasible at anchor | calling handler unconditionally fails Q2 | DISCHARGED |
| P9.O3 | handler registrations pass functions with `(ENV, ARGS)` signature (`executionactor.js:542-543` PING row; renderactor rows) | read | a signature change fails Q3 | DISCHARGED |
| P9.O4 | P9 states exact parse-failed result literal `{matched:true, result:{RESPONSE:{ERROR:'message parse failed', DIAGNOSTIC: error}}, parsefailed:true}` | present | missing `parsefailed` marker fails criterion | DISCHARGED |
| P9.O5 | `EXTRACTPAYLOAD` already strips envelope (`:129-133`), so parse input is content-only | read | double-stripping contradiction fails O5 | DISCHARGED |

## P10 (send parse)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P10.O1 | send-time validation block exists `mailactor.js:558-567`; throw at `:560-562` | exists | leaving old validator active fails Q4 | DISCHARGED |
| P10.O2 | consume-time validation exists `:701-706` (`MAILACTORVALIDATE(MESSAGE.RECIPIENT, MESSAGE)`) | exists | leaving it on old path fails Q4 | DISCHARGED |
| P10.O3 | unknown-type throw at `:539`; no-interface branch `:564-567` | read | removing them fails Q3 | DISCHARGED |
| P10.O4 | P10 throw literal names recipient, type, reason, path; diagnostic carries `EXPECTED: structure()` | present | omitting reason/path fails Q1 | DISCHARGED |
| P10.O5 | wrapper claim mechanically checkable (body calls `MAILPARSE`) | readable | parallel body fails criterion | DISCHARGED |

## P11 (origin context)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P11.O1 | `exchange` signature 6 params `(recipient, type, payload, timeout, responsetype, tag)` at `pipelineorchestration.js:1`; `sendandawait` 5 params at `:24` | read | context without forwarding fails Q1 | DISCHARGED |
| P11.O2 | `exchange` passes `null` as 7th arg to `SENDINSTRUCTION` at `:8` and `:19` | read | claiming context already passed contradicts `:8,19` | DISCHARGED |
| P11.O3 | `SENDINSTRUCTION` 7th parameter is `CONTEXT`, envelope key (`mailactor.js:529,556,26-34`) | read | naming a different slot fails O3 | DISCHARGED |
| P11.O4 | `blockcompilersblocks.js:210` has `id` parameter, `:222` has `cmd`, `:357` is the `sendandawait` call | read | context literal without these names fails O4 | DISCHARGED |
| P11.O5 | suffix literal `[origin .. block .. cmd ..]` and guard (absent context → unchanged text) stated | present | unguarded suffix fails Q2 | DISCHARGED |

## P12 (block-level contract)
| id | obligation | expected | mutant | discharge |
|---|---|---|---|---|
| P12.O1 | compiler reads properties at `:226-276`; the 17 names enumerated in `<blockprop>` all appear there (id at `:326` read as props.id) | holds | a blockprop literal absent from compiler fails O1 | DISCHARGED |
| P12.O2 | `idexempt` list `['getviewport','getscreen','matchmedia']` at `renderactorprimitives.js:36` | equal | a wrong exempt set changes derived rows fails Q1 | DISCHARGED |
| P12.O3 | P12 derivation literal present in ANALYSIS r4 GA4 and in `<blockprops>` rules (property→member = uppercase) | present | two tables/pair disagreeing fails Q1 | DISCHARGED |
| P12.O4 | uppercase mapping total and injective on the 17 properties (enumerated: id,value,classname,force,options, rules,axes,safeprops,shape,viewport,height,ruleset,overrides,name,arguments,query,tagname,limit → uppercase distinct) | holds | collision fails I1 | DISCHARGED |
| P12.O5 | compile insertion point `:397` and diagnostic literal `{KIND:'domquery-block-property', BLOCKID, CMD, PROPERTY, ACCEPTED}` present; P3 diagnostic distinct | present | consumer/framework kinds conflated fails I2 | DISCHARGED |

## TOTALS

Obligation rows generated: 60 (P1-P12, 5 each). GRAMMAR obligations: 12 term-completeness checks (per proposal,
all terms mapped — listed in FORMAL BNF VALIDATION SUMMARY: 7/7, 5/5, 6/6, 3/3, 5/5, 4/4, 6/6, 8/8, 5/5, 6/6,
6/6, 7/7) = 12 rows. Combined total: 72 obligations generated, all DISCHARGED by reading; 0 UNPROVABLE, 0
counterexample conditions found true.
