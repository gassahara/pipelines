# DEV-COMPILERS — the six type-specific compilers (L3)

Audience: the developer who writes the next type-specific compiler. This is the tree's most common extension
point, and the six files here are six instances of one shape: a block type whose work is a message to an actor,
whose outputs are bound from the reply (the sixth, `factory/blockcompilerstriggers.js`, is value-producing: its
compilers return a frozen trigger value and wrap nothing).

This document covers 6 elements: `factory/blockcompilerscontainers.js`, `factory/blockcompilersanimation.js`,
`factory/blockcompilerslegibility.js`, `factory/blockcompilerslayout.js`, `factory/blockcompilersascii.js`,
`factory/blockcompilerstriggers.js` — one `###` section each, in manifest order, and the coverage claim is the
heading count: six headings, six rows.
## The shared shape

All five register the same way: two `registerblockcompilerextension` calls per block type, one for the type and one
for the compiler (`factory/blockcompiler.js:50-68`). All five wrap their result in `wrapcompiledfn`
(`factory/pipelineorchestration.js:86`) and their outputs in `wrapblockresult` (`factory/blockcompilers.js:130`).
None of them is `source:`-concatenated: each is its own manifest row, loaded as its own script
(`js/bootloader.js:359`, `:390`, `:401`, `:407`, `:429`).

**The manifest's `requires` is not the call graph.** `blockcompilerslegibility.js` declares exactly one requirement
(`js/bootloader.js:402`) and then calls `sendandawait`, `wrapblockresult`, `wrapcompiledfn`, `mailboxresolve`,
`RENDERACTORNAMES`, `CONTAINERRESOLVEPROPERTY`, `ELEMENTCENSUS` and `DOMRESULT`. The other four declare more
(`:391-393`, `:408`, `:430-432`) but still call names they do not list. `checkrequirements`
(`js/bootloader.js:510-526`) checks only that declared names are available in load order — it is not a dependency
proof, and no compiler in this layer relies on it being one.

---

### factory/blockcompilerscontainers.js

**Surface**

```
CONTAINERRESOLVEPROPERTY :1   CONTAINEROUTBOUND :11   CONTAINEROPTION :19   CONTAINERPAYLOAD :24
CONTAINERSEND :49   CONTAINERLAYOUTOF :72   CONTAINEROBJECTNAME :77   CONTAINERSENDER :98
CONTAINERSEED :112   CONTAINEROBJECT :131   CONTAINEROUT :135   CONTAINERBIND :153
CONTAINERCOMPILER :175   compilepanelcontainerblock :181   compilepanecontainerblock :182
compilemodalpanelblock :183   compilemodalformblock :184
```

Also present and **not** advertised by the manifest row: `containspathaccessorchars`, `compilepathaccessor` (both
free identifiers, resolved from another row), and `REFLECTIVEOBJECT`, `PANELDECIDE`, `PANELCANONICAL`, `PANELORDER`
(declared in `requires`, `js/bootloader.js:360`).

**Workings**

Registrations are four types, each as a `(TYPE, KIND)` pair passed to one factory
(`:181-184`) and registered twice (`:186-193`):

```
panelcontainer → PANELBUILD    / 'panel'       :186-187
panecontainer  → PANEBUILD     / 'pane'        :188-189
modalpanel     → MODALPANEL    / 'modalpanel'  :190-191
modalform      → MODALFORM     / 'modalform'   :192-193
```

The compile path is: properties → payload → actor reply → object → outputs.

1. `CONTAINEROBJECTNAME` (`:77-96`) validates `objectname`: non-empty string (`:79-83`), declared in the block's own
   `outputs` (`:84-89`), and not already bound in the env (`:90-94`).
2. `CONTAINERPAYLOAD` (`:24-47`) resolves every property through `CONTAINEROUTBOUND` (`:11-17`), then copies
   nineteen of them into payload fields via `CONTAINEROPTION` (`:27-45`) — `spec→SPEC`, `shape→SHAPE`,
   `panel→PANELID`, `sibling→SIBLINGID`, `relayout→OPTIONS`, and so on. A property that is absent is simply not
   set (`:20`).
3. `CONTAINERRESOLVEPROPERTY` (`:1-9`) is the resolver every other compiler in this layer reuses: a string that is
   a declared input or a path becomes `compilepathaccessor(VALUE)(ENV)` (`:4-7`); anything else is returned as the
   literal it is (`:8`).
4. `CONTAINERSEND` (`:49-70`) refuses an unregistered message type (`:55-59`) and a reply carrying `ERROR`
   (`:63-67`), then awaits through `sendandawait`.
5. `CONTAINEROBJECT` (`:131-133`) builds a reflective object: `REFLECTIVEOBJECT(KIND, ID, CONTAINERSENDER(ID,
   KIND), CONTAINERSEED(REPLY))`. `CONTAINERSENDER` (`:98-110`) is the object's own command channel: `MEASURE` and
   `GETLAYOUT` route to `PANELMEASURE` (`:102`), everything else to `PANELEDIT` (`:101`).
6. `CONTAINEROUT` (`:135-151`) writes the declared keys, and `CONTAINERBIND` (`:153-173`) writes them into the
   result.

**Contract**

`CONTAINEROUT` always writes five keys (`:138-142`): `[objectname]`, `[KIND+'id']`, `[KIND+'element']`,
`[KIND+'object']`, `[KIND+'layout']`. For `pane` it adds four (`:143-148`); for `modalpanel`/`modalform` it adds
`modalparts` (`:149`).

`KIND + 'settle'` is written on **both** branches, which is the branch repaired in the previous cycle:

```
:160-163   settleNow absent → UNSETTLED = CONTAINEROUT(...); UNSETTLED[KIND+'settle'] = null
:165-170   settleNow present → OUT[KIND+'settle'] = SETTLE; layout re-written from the object if known
```

Messages, with the line that raises each:

```
[PANEL] block "<id>" must declare objectname as a non-empty string          :80
[PANEL] block "<id>" declares objectname "<name>" but its outputs do not    :86
[PANEL] objectname "<name>" already bound in this pipeline                  :91
[CONTAINER] message type not registered: <TYPE>                             :56
[CONTAINER] <TYPE> failed for "<id>": <error>                               :64
```

Each carries a `.diagnostic` with a `KIND`: `panel-objectname`, `panel-objectname-outputs`,
`panel-objectname-bound`, `container-message`, `container-renderactor-failed` (`:81`, `:87`, `:92`, `:57`, `:65`).

**Arguments**

The objectname triple-check is the design choice: a name that is empty, undeclared, or already bound is refused at
compile time rather than shadowing a binding at run time. The alternative — let the block write whatever name it
likes into the env — would make a later `inputs: ['panel']` silently read another block's object, and the failure
would appear where the value is *used*, not where it was written. The cost is three checks per container block and
the requirement that every container declare its `objectname` in `outputs` (`:84-89`).

---

### factory/blockcompilersanimation.js

**Surface**

```
ANIMATIONDESCRIBE :1   ANIMATIONERROR :31   ANIMATIONRESOLVE :37   ANIMATIONLINE :41
ANIMATIONCONDITION :53   ANIMATIONMOTION :60   ANIMATIONPROPERTIES :71   ANIMATIONSEND :120
ANIMATIONWRITERECORD :135   ANIMATIONAPPLY :140   ANIMATIONSTARTER :177   ANIMATIONTICK :210
ANIMATIONSTOP :236   ANIMATIONSTART :256   compileanimationblock :331
compilemodalanimationblock :361   compilepaneanimationblock :362   compileanimationupdateblock :363
```

**Workings**

Three registered types (`:365-370`): `modalanimation → MODALANIMATE`, `paneanimation → PANEANIMATE`,
`animationupdate → PANEANIMATE` (the update compiler is hard-wired to the pane message at `:337`).

`ANIMATIONPROPERTIES` (`:71-118`) is the whole declaration surface: `id` (`:75-78`), `startname` (`:79-86`),
`status` (`:87-90`), `completion` (`:91-94`), `condition` (`:95-98`), and the defaults `interval: 150` (`:99`),
`timeout: null` (`:100`), `dwell: MOTIONDEFAULTS.DWELL` (`:101`), `panel: ID + '-panel'` (`:112`),
`parent: 'body'` (`:113`), `span: 1` (`:114`), `autostart: true` (`:115`).

The motion is compiled once at compile time, not per tick: `ANIMATIONMOTION` (`:60-69`) delegates to
`ANIMATIONCOMPILEMOTION` (`:64`) and carries the compiled value in the record (`:108`).

`ANIMATIONSTART` (`:256-329`) sends `START` with the status/completion lines, motion, panel, parent, span and dwell
(`:262-272`), then builds the record from the reply's ids (`:275-305`) and writes the outputs (`:309-314`):

```
[PREFIX]id · [PREFIX]object · [PREFIX]report     where PREFIX is modalanimation | paneanimation   :310-313
[startname] = RECORD.start                                                                        :314
```

`start`, `describe` and `remove` are attached as closures on the record (`:306-308`).

**Contract**

`startname` must be declared in the block's own `outputs` (`:83-86`) and must not already be bound in the env at
start (`:258-261`). `completion` and `condition` are required for `modalanimation`/`paneanimation` but not for
`animationupdate` (`:92`, `:96`).

The tick loop is one `setTimeout` per tick, not an interval (`:231`), and it stops on three conditions: the
condition function returning false → `COMPLETE` (`:222-225`), the timeout elapsing → `TIMEOUT` (`:226-230`), or
`ANIMATIONSTOP` (`:236-254`). `interval` is the only bound the loop honours; there is no pass cap, because the
termination is the condition or the timeout.

`ANIMATIONAPPLY` requires at least one of seven keys and refuses an empty update (`:145-151`).

Messages:

```
[ANIMATION] motion absent                                         :62
[ANIMATION] <detail> (motion compile failure, with PATH)          :66
[ANIMATION] block properties absent                               :73
[ANIMATION] block "<id>" must declare id as a non-empty string     :77
[ANIMATION] block "<id>" must declare startname as a non-empty string  :81
[ANIMATION] block "<id>" declares startname "<name>" but its outputs do not :85
[ANIMATION] block "<id>" requires status.html                      :89
[ANIMATION] block "<id>" requires completion.html                  :93
[ANIMATION] block "<id>" requires condition.fn                     :97
[ANIMATION] block "<id>" requires at least one of ... (update)     :150
[ANIMATION] message type not registered: <TYPE>                    :123
[ANIMATION] <TYPE> failed: <error>                                 :129
[ANIMATION] startname "<name>" already bound in this pipeline      :260
```

**Arguments**

`ANIMATIONLINE` (`:41-51`) normalises a status line to `{html, role, live, atomic}` with defaults `role: 'status'`,
`live: 'polite'`, `atomic: true` (`:46-48`). The alternative — accept whatever object the author writes — would put
the ARIA burden on every animation block; the cost is that a line without `html` is refused outright (`:43`).
The refusal is deliberate: an animation status with no text is a live region that announces nothing.

---

### factory/blockcompilerslegibility.js

**Surface**

```
LEGIBILITYMAXPASSES :1   LEGIBILITYRESOLVESUBJECT :3   LEGIBILITYAUDITBIND :37   LEGIBILITYSEND :66
LEGIBILITYCENSUSOF :79   LEGIBILITYSTEP :95   compilelegibilityauditblock :131
```

**Workings**

One registered type, `legibilityaudit` (`:148-149`). The subject is exactly one of `fn:`, `value:` or `id:`
(`:8-13`), with `over` and `absent` refused before any message is sent (`:14-19`). `value:` must resolve to a
non-array object (`:25-27`); `id:` to a non-empty string (`:31-33`).

`LEGIBILITYSTEP` (`:95-129`) is the loop: census once (`:102`), then audit → bind → decide. The bound is
`LEGIBILITYMAXPASSES = 8` (`:1`), checked before each pass (`:96-101`), and exhaustion returns the last bind with
`termination: 'EXHAUSTED'` (`:99`). The census is reused while the pass is applying corrections and dropped when
none were applied (`:106`).

**Contract**

Four terminations, each written explicitly: `CONVERGED` (`:107-112`), `UNRECTIFIED` when `correct: false`
(`:113-118`), `STALLED` when `applied === 0` (`:119-125`), `EXHAUSTED` at the cap (`:96-101`).

Outputs are five keys, always (`:47-63`): `auditid`, `auditobject`, `auditreport{conforms, converged, stalled,
scope, passes, applied, violations, blockers, families, profile, version}`. A reply with no `AUDIT` object binds a
`conforms: false` report with empty arrays (`:40-46`) rather than throwing: an actor that cannot audit is reported
as not conforming, not as a crash.

Messages:

```
[LEGIBILITY] subject absent: declare fn:, value: or id:                       :5 (also :15)
[LEGIBILITY] subject over-specified: exactly one of fn:, value: or id:        :18
[LEGIBILITY] value must resolve to an object                                  :26
[LEGIBILITY] id must resolve to a non-empty string                            :32
[LEGIBILITY] ELEMENTCENSUS failed: <error>                                    :87
[LEGIBILITY] <subject error> (raised with FORM in the diagnostic)             :137
```

**Arguments**

The pass cap is 8, against layout's 32 (`blockcompilerslayout.js:1`). The difference is the subject: legibility
corrections are colour and size changes that either change the computed contrast or do not, while layout
corrections move geometry and can need many passes to settle. A single shared cap would either give contrast
correction 32 guesses at a fixed point or give layout 8 — hence one constant per compiler, with the value chosen for
the correction it bounds.

---

### factory/blockcompilerslayout.js

**Surface**

```
LAYOUTMAXPASSES :1   LAYOUTRESOLVESUBJECT :3   LAYOUTRULEIDS :29   LAYOUTSEND :46
LAYOUTCENSUSOF :65   LAYOUTBIND :72   LAYOUTSTEP :90   compilelayoutrectifyblock :116
```

**Workings**

One registered type, `layoutrectify` (`:141-142`). Subject: exactly one of `id:` or `value:` (`:7-11`).

`LAYOUTRULEIDS` (`:29-44`) collects the ids the census must include, from three places in the rule set: `others`
(`:36-37`), `bounds` (`:38`), and the `target` of each obligation (`:39-42`), de-duplicated (`:33`).

The loop is `LAYOUTSTEP` (`:90-114`): send `LAYOUTRECTIFY` with `{RULES, CENSUS, PASS}`, bind, and either stop on
`conforms` (`:101-105`), stop on `applied === 0` (`:106-110`), or recurse with the *rectified object* as the new
subject (`:111-112`). The bound is `LAYOUTMAXPASSES = 32` (`:1`), checked before each pass (`:91-96`).

**Contract**

Outputs are five keys, always (`:75-87`): `rectifiedid`, `rectifiedobject`, `rectifiedcontext`,
`rectifiedrelations`, `rectifiedreport{conforms, passes, applied, violations, termination}`. Three terminations:
`CONVERGED`, `STALLED`, `EXHAUSTED`.

The census is a precondition, not an optimisation: if it returns no `CONTENT`, the block throws
(`:128-132`) rather than rectifying nothing silently.

Messages:

```
[LAYOUT] subject absent: declare one of id: or value:                       :5 (also :26)
[LAYOUT] subject over-specified: exactly one of id: or value:               :10
[LAYOUT] value must resolve to an object                                    :15
[LAYOUT] id must resolve to a non-empty string                              :22
[LAYOUT] <TYPE> failed: <error>                                             :52
[LAYOUT] <subject error> (diagnostic carries FORM)                          :122
[LAYOUT] census returned no CONTENT for block "<id>"                         :129
```

**Arguments**

The 32-pass cap and the object-carrying recursion are one decision: a rectification pass that changes geometry can
invalidate the census the next pass measures, so each pass must re-measure the object it just produced, not the
element it started from (`:111-112`). The alternative — re-census the same element id each pass — would rectify a
stale layout and report convergence against the wrong oracle.

---

### factory/blockcompilersascii.js

**Surface**

```
ASCIIRESOLVESUBJECT :1   ASCIISEND :25   ASCIICENSUSOF :39   ASCIIOBJECTS :46
ASCIILAYERS :56   ASCIILAID :69   ASCIIBIND :82   compileasciilayoutblock :110
```

**Workings**

One registered type, `asciilayout` (`:142-143`). Subject: exactly one of `objects:` or `id:` (`:5-9`); `objects`
must resolve to an array (`:12`). `design` is required and must be a non-empty string (`:120-125`).

The pipeline is synchronous apart from the census (`:129-137`):

```
census → ASCIIOBJECTS → asciiids → asciiplan(design, ids, bounds, cells)
       → asciiplace(objects, plan) → relrelate(plan, relations_rules)
       → ASCIILAID(relations, ASCIILAYERS(objects)) → ASCIIBIND → wrapblockresult
```

**Contract**

Outputs are six keys, always (`:88-107`): `asciifield{placed, wanted, missing, duplicates, unlabelled, containers,
emptyboxes, frame, gridwidth, gridheight, termination}`, `asciiobjects`, `asciitokens`, `asciicontainers`,
`asciirelations`, `asciimeasured`.

`termination` is total over three states and is computed before the object is returned (`:83-87`):
`EMPTY` when nothing was placed, `PLACED` when every wanted box was placed with no missing and no duplicates,
`PARTIAL` otherwise. There is no pass bound: this compiler performs one plan, not a fixpoint (`:129-137`).

Messages:

```
[ASCII] subject absent: declare one of objects: or id:                      :3 (also :22)
[ASCII] subject over-specified: exactly one of objects: or id:              :8
[ASCII] objects must resolve to an array                                    :12
[ASCII] id must resolve to a non-empty string                               :17
[ASCII] <TYPE> failed: <error>                                              :31
[ASCII] <subject error> (diagnostic carries FORM)                           :116
[ASCII] design absent for block "<id>"                                      :122
```

**Arguments**

`ASCIILAID` (`:69-80`) copies the relation graph and stamps each edge with its object's `LAYER` (`:73-78`) instead
of mutating the graph in place. The alternative — write the layer onto each edge where it is produced — would make
the relation pass depend on object order; the copy costs one allocation per edge and keeps `relrelate` a pure
function of the plan and the rules.

### factory/blockcompilerstriggers.js

**Surface**

```
TRIGGERBLOCKKINDS TRIGGERELEMENTEVENTS TRIGGERWINDOWEVENTS TRIGGEREVENTALIASES
TRIGGERLISTCONTAINS TRIGGERFAIL
TRIGGERELEMENTCOMPILER TRIGGERWINDOWCOMPILER TRIGGERLOCATIONCOMPILER
TRIGGERVIEWPORTCOMPILER TRIGGERTIMECOMPILER
```

**Workings.** Eleven globals, all advertised; the manifest row (`js/bootloader.js:336-343`) requires
`registerblockcompilerextension`. Ten calls register the five trigger block types (`triggerelement`,
`triggerwindow`, `triggerlocation`, `triggerviewport`, `triggertime`): one `blocktypes` and one `compilers`
triple each. Each compiler has the four-argument shape `(MERGED, ID, SIG, INHERITED)`, validates its own
attributes (element: non-empty `sourceid` plus declared `event`; window: declared `event`; viewport: finite
`minwidthdelta`/`minheightdelta >= 0` with defaults 8/0; time: finite `delay > 0` plus boolean `repeat`), and
returns a one-argument function yielding a frozen trigger descriptor under key `TRIGGER`. Invalid input throws
`TRIGGERFAIL(KIND, message)` with `diagnostic.KIND = 'trigger-invalid'`. No analyzer entry is registered and no
`wrapcompiledfn`/`wrapblockresult` is used. Its consumers are `registereventstage`
(`js/factory/pipelineorchestration.js:193-247`) and the `RENDERACTOR` trigger handler
(`js/actors/renderactorhandlerio.js:231-306,331-358`). Line citations in the five sections above predate the
P1–P9 edits (CB12 drift notice).

## COMPILER CCC AND FNENCAPSULATION CORRECTION (C3/C4/C5)

The shared compiler shape is a raw function: compilers receive `(merged, id, sig, inheritedproperties)` and return a function `(env)` without manually calling `wrapcompiledfn` or `callwithstack`. `compileblock` (`js/factory/blockcompiler.js`) owns the single CCC wrap: it returns `compiler(...)` unchanged when `compiler.sync === true` (the five trigger compilers mark `.sync = true`), rejects non-functions with `[compileblock] compiler "<type>" returned no compiled function for block "<id>"`, takes the effective kind from `compiled.kind` when present (containers `KIND`, animation `'animation'`), otherwise `block.type`, and returns `wrapcompiledfn(compiled, kind, block.id)`. `wrapcompiledfn` remains defined in `js/factory/pipelineorchestration.js`; `callwithstack` remains only in the evalstack and non-block pipeline sites.

`fnencapsulation` is registered in the blocktypes literal, the compiler table, the analyzer alias, and `js/typesystem.js`; its compiler `compilefnencapsulationblock` and `makefncapsulecallable` are nested inside `createblockcompilers` in `blockcompilersblocks.js`. It publishes a frozen capsule `{ contract, call }` into its single output variable. Contract keys are lowercase `{name, id, type:'fn', inputs, outputs, deps}`; validation errors use `[fnencapsulation] block "<id>" ...`; arity uses `[fnencapsulation] function "<name>" ...`. No new top-level globals are added. Line-number citations in earlier sections predate C1-C5 and are superseded by symbol names.
