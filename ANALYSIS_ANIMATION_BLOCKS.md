# ANALYSIS — ANIMATION MODAL AND ANIMATION PANE BLOCKS

> Mode: ANALYSIS. Scope: three new pipeline block types (`modalanimation`, `paneanimation`,
> `animationupdate`), the ANIMATION OBJECT they produce and retarget, their RENDERACTOR messages and
> handlers, their manifest rows, and every document that must state them.
> Tree: `shared-functions/pipelines` (the FRAMEWORK tree published as
> `https://gassahara.github.io/pipelines/js/`).
> Date of reading pass: 2026-12-13.

---

## 1. REQUIREMENTS

R1. **Two block types, compiled by the block compiler.** `modalanimation` and `paneanimation` are
    pipeline blocks registered through the block-compiler extension registry
    (`registerblockcompilerextension('blocktypes'|'compilers', …)`), declared with `behaviour: null`
    and carrying their work in `command.properties` — the shape `panelcontainer`, `panecontainer`,
    `modalform`, `layoutrectify`, `legibilityaudit` and `asciilayout` already use.

R2. **The status line is an object, not a string.** The caller supplies the status line as a record
    that *carries* HTML, not as a bare HTML string.

R3. **The completion line is the same object shape.** One shape, two instances.

R4. **A condition governs the run.** While the condition holds, the animation runs and — for the
    modal — the modal stays present.

R5. **The condition is evaluated continuously and asynchronously.** The block returns to the pipeline
    before the condition settles, so the pipeline continues (an `api` block after the animation block
    can run).

R6. **A value written after the block returned is seen by the next evaluation.** The canonical case:
    the modal starts before an API call; the API block's declared output lands in `env`; the
    condition reads that input; the next poll observes the new value and stops the animation.

R7. **STOP, pane.** The pane's animation stops and the completion line is displayed in its place. The
    pane itself remains.

R8. **STOP, modal.** The modal's animation stops, the completion line is displayed, and the modal
    then exits (closes).

R9. **Documentation.** Every document that enumerates block types, messages or authoring discipline
    states both blocks, in full: the line object, the condition, the poll, the termination values,
    the record, the two observation channels, the motion model, the closed motion vocabulary and the
    accessibility constraints.

R10. **Names are derived, never written by a caller.** Every element id is a suffix of the block id,
    as `panelcontainer`/`panecontainer`/`modalform` already do. No caller writes `-host`, `-pane`,
    `-backdrop` or `-status`.

R11. **Documentation is a deliverable in every mode, in the same cycle.** Every declared property,
    message, reply field, output, refusal string, life-cycle step, report channel, accessibility
    mechanism and invariant reaches the documents, with worked examples whose literals are copied from
    the tables rather than retyped. ANALYSIS proposes the doc edits (P10, P11), BLUEPRINTS schedules
    them (cycles 4-13), INSTRUCTIONS specifies them, EXECUTION lands them before the cycle closes.
    "Documentation later" is not a state this process has: a construct whose code is green and whose
    documents are silent is half-landed, and the next pass reads `docs/`, not the transcript.

R12. **The block produces the object, and the object is the handle.** Each block returns a
    **data-only** ANIMATION OBJECT (P1(c)) in `env[<type>object>`: the surface's ids, the applied
    motion, the lines, the condition's *inputs*, and a `revision`. It contains no function and no
    element, so a stage may carry it, pass it to a writer, or persist it. The live record at
    `env[<id> + 'animation']` is the same object plus the condition's `fn` and the timer handle — the
    two things that must never leave the running env.

R13. **The object is reusable: an existing surface is retargeted, not rebuilt.** A second block type,
    `animationupdate` (P15), takes the id of a live surface and patches any of `condition`, `status`,
    `completion`, `motion`, `interval`, `timeout`, `dwell`, without re-creating the DOM, without
    losing the running chain's surface, and without a second poll. The running poll reads the condition
    from the record every tick (P4), so a condition replaced between two ticks takes effect on the next
    one.

R14. **The block draws into the parent it is given and returns a starter, under the name the caller
    passes.** Drawing and starting are two acts: the block builds the surface inside `parent` (modal)
    or `panel` (pane) — it must, because the graphic has to exist before it can be ided and measured —
    and it exposes a **starter function** (`start(options)`, P16) bound at the env name the block's
    `startname` property supplies. `autostart` decides whether the first run happens during the block
    or waits. Because the name is a parameter, several animations coexist in one pipeline
    (`startgate`, `startroll`, …) and a stage reaches each by its own name; a name already bound in the
    pipeline is refused rather than silently overwritten. The starter is the sanctioned way to hold
    parameters in a variable and apply them when the moment is right: an `io` block calls it,
    optionally passing a fresh predicate as an `fn`. The object stays data-only; the function lives at
    `env[startname]` and on the live record, by the same reference.

R15. **A pose is sayable at a moment.** The motion language carries **time**: a state may be placed at an
    absolute `at` (ms on the timeline) or an `interval` (ms after the previous state), and its `pose` is
    the set of commands that hold from there — so "at 3 000 ms the hand is at 90°" is a declaration, not
    an animation invented in code.

R16. **Interpolation is a command, not an assumption.** Between two states a gap interpolates only the
    commands named in `interpolate`; every unnamed command holds its source value and snaps at the next
    state's time. The transition therefore speaks the same vocabulary as the pose, and a tick is a step
    until a route says otherwise.

R17. **Date and time are two references, not one switch.** A timeline declares its clock — `elapsed`
    (ms since the run began), `time` (time of day, recurring daily) or `date` (a calendar instant) — and
    its states carry stamps in that clock's own units. "At ten this angle, at eleven that angle" is a
    `time` timeline; "at 2026-12-13T10:00 this angle" is a `date` timeline; a value at the current
    instant is the interpolation between the two stamps that bracket now. My earlier objection to a
    clock was that one `basis` switch conflated the two and threw the stamp away; naming the three
    references removes the objection.

R18. **A run can state when it may begin, and a command can repeat.** A timeline may carry a `start`
    gate (`at`, `after`, `when`, `once`) so "begins at ten", "begins 2 s after the block ran" and
    "begins when `oracleresult` is defined" are declarations rather than pipeline choreography; and a
    command may carry `every` so a repeating delta — "translate 1x 2y every 1s" — is a pose, not a
    loop the caller writes.

R19. **A flipbook is paced and anchored in the same language.** A `FRAMES` command takes an array of
    SVGs and advances through it every `every` ms, and its anchor is the state's time in the timeline's
    own clock — so a flipbook can be pinned to a date or a time of day and, opened mid-cycle, show the
    frame that instant implies. There is no separate frame-rate dialect: a flipbook's period is `every`
    and its origin is a stamp, exactly like every other command.

### 1.1 The async requirement, restated (the point the request makes)

The block must not wait for the condition inside its own exchange. It performs one START exchange,
launches the condition poll, and resolves its declared outputs. The pipeline then walks on. The poll
re-reads `env` **per tick** (`compilepathaccessor(name)(env)`, not a value captured at compile time),
so a value an `api` block writes into `env` one block later is visible to the next tick. This is
exactly the mechanism `compileloaderblock` uses (`js/factory/blockcompilers.js:385-476`: `resolvestate()`
is called inside `pollstep()`, line 440, and `launchbackgroundpoll()` returns immediately, lines
463-472). The animation block reuses that mechanism and adds the stop semantics, the two lines and the
motion.

---

## 2. CONSTRAINTS

All line references are from this pass's reads; whole-file reads are listed in §10.1.

| # | Constraint | Evidence |
|---|---|---|
| C1 | A new block type compiles with a `compilers` registration alone; `createblockanalyzers` registers analysers for `fn` and `writer` only, and `compileblock` runs one only `if (analyzer)`. A construction block therefore has **no purity analyzer and no `deps` purity pass**; its discipline is the compiler, not the analyser. | `js/factory/fnblock.js:564-579`, `js/factory/blockcompiler.js:140-146` |
| C2 | Container properties resolve through `CONTAINERRESOLVEPROPERTY`: a **string** that is a path (contains `.`/`[`/`]`) or that names a declared input is resolved against `env`; every other value — including an **object** — passes through untouched. | `js/factory/blockcompilerscontainers.js:1-17` |
| C3 | `wrapblockresult` hands the whole value to a single declared output and passes a 2+-output result through unchanged. Both blocks declare three outputs, so both return the keyed object. | `js/factory/blockcompilers.js:130-139` |
| C4 | `mapoutputs` throws `missing required output "<key>"` when a declared key is absent from the returned object; declared types are documentation for block outputs, not a check at that seam. | `js/factory/fnblock.js:283-319`, `js/factory/pipelinecompilers.js:389-391` |
| C5 | A message payload is validated against the recipient's registered iface and **a field the type does not declare is refused** (`undeclared fields: …`) before the handler runs. | `js/actors/mailactor.js:50-83`, especially 72-80 |
| C6 | A new render message is three registrations: `messagetype(NAME, SPEC)`, `REGISTERMESSAGETYPE(TYPE)`, `REGISTERACTORMESSAGE('RENDERACTOR', TYPE, HANDLER)`. Dispatch is keyed by the **string** name (`ACTORCONSUMERS[owner + ':' + type]`). | `js/messagetypes.js:69-194`, `js/messageregistry.js:157-169` |
| C7 | The name lives in two frozen literals — `MESSAGETYPES` (`js/messageregistry.js:1-124`) and `RENDERACTORNAMES` (`js/actors/renderactor.js:29-100`) — and the boot check reads a third: the render actor's `types:` array in the manifest. | `js/bootloader.js:240-258`, `js/bootloader.js:409-419` |
| C8 | A manifest row's `requires` is checked **in list order** against earlier rows' `provides`; naming a host global (`setTimeout`, `setInterval`, `requestAnimationFrame`, …) is a **hard boot failure**, not a warning. | `js/bootloader.js:428-453` |
| C9 | `sendandawait` / `exchange` are declared by no manifest row, so a new row **may not** list them in `requires`. The shipped sibling rows omit them for this reason (`blockcompilersascii` requires `RENDERACTORNAMES` and `mailboxresolve` but not `sendandawait`). | `js/factory/pipelineorchestration.js:24-54`, `js/bootloader.js:356-363` |
| C10 | The env is one object, mutated in place, and it is the block's only channel. The element wrapper writes each mapped output into it (`execenv[k] = mapped[k]`); `EXECUTIONACTOR` executes the block against `DESCRIPTOR.ENV`, i.e. the same object. | `js/factory/pipelinecompilers.js:314-421` (write at 391), `js/actors/executionactor.js:612-638`, `js/factory/pipelineorchestration.js:418-465` |
| C11 | `SENDINSTRUCTION` copies payload fields **by reference**; there is no clone on the instruction path. An env object held by a compiler closure and the env the pipeline continues to mutate are the same object. | `js/actors/mailactor.js:520-598` (field copy at 538-545) |
| C12 | A mailbox exchange defaults to a 25 000 ms bound (`mailboxwaittimeout`); `expectationtimeout` is 20 000 ms and `pollinterval` 150 ms. A start/stop exchange is immediate; the exit dwell must therefore be **scheduled after the reply**, never awaited inside the handler. | `js/factory/mailboxconfig.js:25-31`, `js/actors/renderactorrelayout.js:541-556` (schedule-and-reply precedent) |
| C13 | The tree offers exactly three ways to change what is on screen over time: an **attribute or style write from a handler** (`CONTAINERAPPLYBOX` writes position, display, flex and z-index inline, `:224-239`); an **SMIL element inside markup**; and a **CSS declaration the browser animates**. Two CSS forms are unavailable anyway — there is no `<style>` element in the shell and no `@keyframes`, the DOMQUERY registry has no keyframe command, and `stylizercore` has no animation primitive. Which of the three this construct uses is decided by C23, not by availability. | `js/actors/renderactorhandlercontainers.js:224-239, 490-513`, `js/actors/renderactorprimitives.js:1-46`, `js/factory/stylizerutilities.js:32-224` |
| C14 | The DOM event observer binds `click`, `input` and `change` only, in the capture phase, and matches `event.target.id` **exactly** — a pipeline EVENT stage can bind a user stop control only if it is one of those three events on the element carrying the id. | `js/actors/renderactorevents.js:42-97` |
| C15 | An EVENT stage runs on an **isolated copy** of the env captured at registration; its writes are run-local. A condition started inside an EVENT stage therefore sees that stage's env, not the boot env, and cannot see another stage's writes. | `js/actors/hypervisoractor.js:282-302`, `docs/ACTOR-MODEL.md:45-56` |
| C16 | A RENDERACTOR message that changes the DOM schedules no relayout pass unless its type is in `RELAYOUTTRIGGERTYPES`; the table currently lists `PANELBUILD`, `PANEBUILD`, `MODALFORM` and not the animation messages. | `js/actors/renderactorrelayout.js:4-14` |
| C17 | The modal lifecycle that exists is build-and-hide, not build-and-show: `MODALFORM` prunes the previous record and clears `-form`, `-close`, `-status`, `-host`, `-backdrop` before rebuilding (`js/actors/renderactorhandlercontainers.js:472-501`), and `CONTAINERCLOSEMODAL` sets `display:none`, `aria-hidden="true"`, restores focus and dispatches a bubbling `modalclose` (`:350-373`). There is **no open/close message** for an existing modal. | as cited |
| C18 | `CONTAINERMODALS[ID]` is keyed by the block id while every element name is derived from it, so two live surfaces with one id collide silently. | `js/actors/renderactorhandlercontainers.js:534-536` |
| C19 | WCAG 2.2 SC 2.2.2 (Pause, Stop, Hide, Level A) requires, for moving/blinking/scrolling information that starts automatically, lasts more than five seconds and is presented in parallel with other content, "a mechanism for the user to pause, stop, or hide it unless the movement … is part of an activity where it is essential"; its Note 4 allows a preload-phase animation to count as essential "if interaction cannot occur during that phase for all users". The auto-updating clause has no five-second condition. | `wcag22.txt:891-922` (fetched `https://www.w3.org/TR/WCAG22/`, 512 457 bytes, 4 021 lines after `pandoc -f html -t plain`) |
| C20 | WCAG 2.2 SC 2.3.3 (Animation from Interactions, Level AAA): "Motion animation triggered by interaction can be disabled, unless the animation is essential…". | `wcag22.txt:993-1000` |
| C21 | DOM access follows the tree's idiom and its boundary. Inside a handler an element is obtained with `document.getElementById` (`requireelement`, `js/actors/renderactorhandlerio.js:1-5`; `EXPECTELEMENT`, `js/actors/renderactor.js:222-275`); `querySelector` is **not** the house accessor — the two shipped selector uses are a write-proof sentinel (`js/factory/blockcompilersblocks.js:98-99`) and a diagnostic count (`js/actors/renderactor.js:266`). Outside the render actor there is no DOM access at all: a block compiler that needs an object obtains it by **message** — `ELEMENTCENSUS` with `CHILDREN: true` answers child records (handler `js/actors/renderactorhandlerqueries.js`, consumer `js/factory/blockcompilersascii.js:39-54`), and a construction reply returns the ids it created. Records and ids cross the boundary; elements do not. | `js/actors/renderactorhandlerio.js:1-5`, `js/actors/renderactor.js:222-275`, `js/factory/blockcompilersascii.js:39-54` |
| C22 | A scheduled callback inside an actor handler is precedented and must die with its surface: `RELAYOUTSCHEDULE` holds a token, re-checks it before running and clears it (`:541-556`); `MAILCONSUMERSCHEDULE` re-arms itself and keeps its handle (`js/actors/mailactor.js:733-740`). A handler that starts a per-frame loop owns its handle, cancels it at STOP, and self-cancels when its target element is gone. | `js/actors/renderactorrelayout.js:541-556`, `js/actors/mailactor.js:733-740` |
| C23 | **JS is the engine; CSS carries values only; the clock is a `setTimeout` chain.** No `transition`, `animation`, `animation-name`, `animation-duration`, `@keyframes` or `<style>` may be the timing model of any motion in this construct — CSS properties are written per frame by JS as the value of that frame. The timer is `setTimeout`, not `requestAnimationFrame`, because the frame period must be a number the pipeline owns: an explicit cadence can be slow (sprite frames at 80 ms) or fast (interpolation at 16 ms), does not depend on the compositor deciding to paint, and can be driven from a tick that mutates the SVG directly. Two obligations follow and both are gates: the phase is derived from `Date.now() - startedat` on every tick, never from a tick counter (a late tick must produce a larger step, not a slower animation); and every chain owns exactly one `TIMERID`, cleared at STOP and self-cleared when its element is gone. The cost, stated rather than hidden: a background tab clamps `setTimeout` (to roughly one tick per second), so the loop cannot assume its period and must clamp its own phase. | project doctrine — recorded here; the choice it forces is P7 and P14(e) |
| C24 | **File discipline.** No source file may exceed 1 000 lines; no file may be created that could be folded into an existing one and still leave both under that ceiling (a file shorter than ~150 lines is only justified by a hard boundary — browser vs actor, data vs code, manifest vs implementation). The construct's four files are budgeted in P21(f) and the budget is a gate, not an aspiration. | project constraint — verified per file by line count in EXECUTION |
| C25 | **Paradigm.** Compile-time code — parsing, normalisation, checking, desugaring — is written functionally, recursively and declaratively: pure functions over the declaration value, recursion for the descent, frozen tables instead of `switch` chains, and no mutation of the input. The per-frame path is the one stated exception: a 16 ms budget admits table lookups and direct writes only, no `map` and no allocation per frame. | project constraint; the split is why P21 and P7 are deliberately different styles |
| C26 | **The language is compiled before it is consumed.** `parse → normalise → check → freeze` runs once, at block compile time, and returns either a frozen AST or a diagnostic carrying a path (`motion.states[3].interpolate[0]`); the block compiler raises the exact refusal string from that diagnostic. Nothing downstream validates: the handler and the tick receive an AST they may assume. A validator in the handler is a defect, not a safety net. | project constraint; P21 |

**The WCAG rows are constraints, not a conformance verdict.** These two criteria are stated by the
text; the instrument for them is a reading of the handler and of the documented authoring recipe
(C19, C20), and both are enabled rows: a violation is a blocker for the design, not an exemption.

---

## 3. ISSUES

I1. **No animation construct exists on any surface that enumerates capability.** Read whole in this
    pass: the built-in block types (`js/factory/blockcompiler.js:18-32`), every built-in compiler
    (`js/factory/blockcompilersblocks.js:14-628`), the extension registrations
    (`js/factory/blockcompilerscontainers.js:101-110`, `blockcompilerslayout.js:141-142`,
    `blockcompilerslegibility.js:…`, `blockcompilersascii.js:142-143`), the DOMQUERY registry and its
    dispatch switch (`js/actors/renderactorprimitives.js:1-46`,
    `js/factory/blockcompilersblocks.js:260-303`), `RENDERACTORNAMES`
    (`js/actors/renderactor.js:29-100`), `MESSAGETYPES` (`js/messageregistry.js:1-124`), the three
    container handlers (`js/actors/renderactorhandlercontainers.js:383-568`), the relayout trigger
    table (`js/actors/renderactorrelayout.js:4-14`) and the event observer
    (`js/actors/renderactorevents.js:36-97`). None carries an animation, transition, keyframe or
    open/close-a-surface construct.
    **Boundary of this claim.** It is a claim about those enumerated surfaces, not about the whole
    tree: `js/actors/renderactorstyle.js` (38 689 bytes), `js/actors/renderactorrelayout.js` past
    line 90, `js/actors/renderactorlegibility.js`, `js/actors/renderactorhandlerlayout.js` and
    `js/factory/colorutils.js` were not read whole in this pass (see §10.1).

I2. **`docs/framework-dev-ref.md:297` describes `loader` wrongly.** The row reads
    "`(no behaviour; uses src)` | source loading". `compileloaderblock`
    (`js/factory/blockcompilers.js:385-476`) requires a `behaviour` function (refused with
    `[LOADER] Block "<id>" must declare a behaviour function (the expression)`, lines 366-368), reads
    `interval`, `timeout` and `markup`, polls `behaviour(properties, state)` and shows/hides a
    loading overlay. `docs/BLOCK-DISCIPLINE.md:60-76` documents the poll correctly. The dev-ref row
    is the drift, and it is the row the new animation documentation would cite as precedent.

I3. **`renderactorhandlerio.js` provides an empty list while the file exports symbols other files
    use.** The manifest row is `{ src: 'actors/renderactorhandlerio.js', source: 'actors/renderactor.js', provides: [] }`
    (`js/bootloader.js:212-214`), yet the file defines `FAILEDELEMENT` and `SKIPPEDELEMENT`
    (`js/actors/renderactorhandlerio.js:309-315`) and every sibling handler calls them. The existence
    check therefore certifies nothing about the file.

I4. **The container helpers are load-bearing across files and undeclared.** `CONTAINERCLOSEMODAL`,
    `CONTAINERMODALS`, `CONTAINERENSURE`, `CONTAINERCLEAR`, `CONTAINERSUFFIX`, `CONTAINERESCAPE`,
    `CONTAINEREMIT`, `CONTAINERAPPLYBOX` are defined in `renderactorhandlercontainers.js` and reached
    by any surface that wants the same lifecycle, but the row provides only the three message types
    and the three handlers (`js/bootloader.js:364-369`). A new file may not name them in `requires`
    without a boot failure (C8).

I5. **There is no reopen path for a built modal** (C17). An animated modal that must open, hold,
    show a completion line and close cannot be expressed as `MODALFORM` + something: rebuilding
    clears the parts.

I6. **This tree has no project verifier.** The only cross-file instrument is the boot aggregate
    (`runpipelineboot` → `checkexistence` / `checkregistration` / `checkrequirements`,
    `js/bootloader.js:400-453, 455-496`) and the language's own parser (`node --check`). Any acceptance
    row whose predicate needs a browser is recorded as owned by EXECUTION, never as passed here.

I7. **`loader` cannot serve as the animation surface.** It owns one overlay id, shows a
    `loadingindicator` div on `SHOW` and removes it on `HIDE` (`js/actors/renderactorhandlerio.js:205-228`),
    declares no outputs, and releases silently at `timeout`. It is the *poll* precedent, not the
    surface.

I8. **A framework compiler may schedule; a block body may not.** `compilers.wait` schedules
    `setTimeout` (`js/factory/blockcompilersblocks.js:395-403`) and `compileloaderblock` schedules its
    poll (`js/factory/blockcompilers.js:455-459`). The prohibition is on block bodies and on DOM
    writes outside the routed channel, not on compiler code. Any document that repeats "no timers
    anywhere" is contradicted by these two lines and must not be written again.

---

## 4. DEPENDENCIES

| # | Dependency | Where it lives | Why the proposal cannot land without it |
|---|---|---|---|
| D1 | Message vocabulary and ifaces | `js/messagetypes.js`, `js/messageregistry.js` | both new messages are `messagetype` values; an unregistered type is refused by `SENDINSTRUCTION` (`[SENDINSTRUCTION] unknown message type`) |
| D2 | Render actor name table | `js/actors/renderactor.js:29-100` | the compiler resolves `RNAMES[TYPE]`; a name absent from the table yields `undefined` and the send throws |
| D3 | Block-compiler extension registry | `js/factory/blockcompiler.js:50-68` | a type absent from `blocktypes`/`compilers` throws `[compileblock] Unknown block type` |
| D4 | Manifest rows and order | `js/bootloader.js:1-394` | load order is list order; `requires` is checked against earlier `provides` only (C8) |
| D5 | Container lifecycle helpers | `js/actors/renderactorhandlercontainers.js:153-260, 350-373` | the modal exit must reuse `CONTAINERCLOSEMODAL`, not re-implement it |
| D6 | Relayout trigger table | `js/actors/renderactorrelayout.js:4-14` | a pane that changes the panel's flow schedules no pass otherwise (C16) |
| D7 | Documentation set | `docs/README.md:9-24` | the new document must be indexed, or it is invisible to the next pass |
| D8 | The line object's rendering rules | `CONTAINERESCAPE` (`:265-268`) vs `SPEC.content` written as innerHTML (`:432-435`) | the line's `html` is markup (trusted, like `SPEC.content`); its **attributes** are escaped |

---

## 5. AFFECTED FILES

| # | File | Kind | Sections touched |
|---|---|---|---|
| F1 | `js/actors/renderactor.js` | edit | `RENDERACTORNAMES()` literal, lines 29-100 |
| F2 | `js/messageregistry.js` | edit | `MESSAGETYPES` literal, lines 1-124 |
| F3 | `js/actors/renderactorrelayout.js` | edit | `RELAYOUTTRIGGERTYPES`, lines 4-14 |
| F4 | `js/actors/renderactorhandleranimation.js` | **new** | whole file (two types, two handlers, line builder, motion writer, record map) |
| F5 | `js/factory/blockcompilersanimation.js` | **new** | whole file (three types: `modalanimation`, `paneanimation`, `animationupdate`; the line/condition gates, the poll, the record, the stop, the patch) |
| F6 | `js/bootloader.js` | edit | manifest rows: `renderactorhandlerio` provides (212-214), `renderactorhandlercontainers` provides (364-369), three new rows after 369, render actor `types:` list (240-258) |
| F7 | `docs/PIPELINE-AUTHORING.md` | edit | §3 block-type table (30-48), §4b construction note (58-64) |
| F8 | `docs/DOMQUERY-COMMANDS.md` | edit | §11 container-construction messages (175-213) |
| F9 | `docs/BLOCK-DISCIPLINE.md` | edit | §1 scope list (10-13), a new §3.9 and §3.10 |
| F10 | `docs/ANIMATION-BLOCKS.md` | **new** | whole document |
| F11 | `docs/README.md` | edit | index table (9-24) |
| F12 | `docs/framework-dev-ref.md` | edit | F-3 type union (264-268), F-3 table (285-304), F-4 vocabulary (356-371), F-6 block flow (478-496) |
| F13 | `js/factory/motionvocabulary.js` | **new** | whole file (the closed kind table, the marker contract, the transformer sets, the cadence kinds) |

---

## 6. WORK ITEMS

| # | Item | Produces |
|---|---|---|
| W1 | Fix the dev-ref `loader` row (I2) in the same edit that adds the animation rows | F12 |
| W2 | Declare the two under-declared `provides` lists (I3, I4) | F6 |
| W3 | Add the two names to the two name tables and the manifest `types:` list | F1, F2, F6 |
| W4 | Add the two messages and the two handlers, reusing `CONTAINERCLOSEMODAL` and the container naming | F4 |
| W5 | Add the two block types: compile-time gates, START exchange, per-tick env poll, STOP exchange, env record | F5 |
| W6 | Join the pane construction to the relayout trigger table; keep the modal out of it (fixed overlay) | F3 |
| W7 | Author `docs/ANIMATION-BLOCKS.md` with the eleven sections P10 names | F10 |
| W8 | State both types in the four enumerating documents and in the index | F7, F8, F9, F11, F12 |
| W9 | Author the closed motion vocabulary as transformer rules over the caller's SVG, with the two channels and the no-slip coupling of `roll` | F13 |
| W10 | Apply the vocabulary in the handler, split `-status` into `-graphic` and `-text`, and own the cadence interval's lifetime | F4 |

---

## 7. PROPOSALS

Every proposal carries the eight fields. `FROM:` is the text as it stands; `TO:` is the text that
replaces it. For a new file, `FROM:` is *no file* and `TO:` fixes every externally observable name,
shape and control-flow decision — the body's literal text is the INSTRUCTIONS phase's material, and
no seam is left for it to choose because every name, field and anchor is fixed here.

---

### P1 — `modalanimation` and `paneanimation` are two block types in one new compiler file

* **PROBLEM.** No block type can construct a surface that animates, holds while a condition is met and
  then stops with a completion line (I1).
* **RATIONALE.** The extension registry exists for exactly this (`registerblockcompilerextension`),
  and the construction family (`panelcontainer`, `panecontainer`, `modalform`) is the precedent for a
  block whose work is a message and whose output is the ids and the object.
* **INTENDED CHANGE.** `FROM:` no file `js/factory/blockcompilersanimation.js`.
  `TO:` a new file providing exactly these column-0 globals:
  `ANIMATIONTERMINATIONS`, `ANIMATIONLINESIGNATURE`, `ANIMATIONCONDITIONSIGNATURE`,
  `ANIMATIONRESOLVELINES`, `ANIMATIONOUTBOUND`, `ANIMATIONSEND`, `ANIMATIONBIND`,
  `ANIMATIONWRITERECORD`, `ANIMATIONTICK`, `ANIMATIONSTOP`, `ANIMATIONSTART`, `ANIMATIONCOMPILER`,
  `compilemodalanimationblock`, `compilepaneanimationblock`;
  and ending with these six registration lines, verbatim:
  ```js
  registerblockcompilerextension('blocktypes', 'modalanimation', 'modalanimation');
  registerblockcompilerextension('compilers', 'modalanimation', compilemodalanimationblock);
  registerblockcompilerextension('blocktypes', 'paneanimation', 'paneanimation');
  registerblockcompilerextension('compilers', 'paneanimation', compilepaneanimationblock);
  ```
  `ANIMATIONTERMINATIONS` is frozen and reads
  `{ STOPPED: 'STOPPED', TIMEOUT: 'TIMEOUT', ERROR: 'ERROR', ABSENT: 'ABSENT' }`.
  `ANIMATIONCOMPILER(TYPE, NAME)` takes `TYPE` = `'MODALANIMATE'` or `'PANEANIMATE'` and `NAME` = the
  block type name, and returns a compiler of the container compiler's shape
  (`(merged, id, sig, inheritedproperties) -> wrapcompiledfn(innerfn, NAME, id)`).
* **AFFECTED FILES.** `js/factory/blockcompilersanimation.js` (new); `js/bootloader.js` (row, P5).
* **AFFECTED SECTIONS.** whole file.
* **RELEVANT TERMS.** block type, compiler, extension registry, condition, poll, stop, record,
  termination, line object.
* **ACCEPTANCE CRITERIA.** AC1, AC3, AC4, AC5, AC7, AC8, AC10.

**P1(b) — THE DECLARED INTERFACE (normative; every value here is what INSTRUCTIONS writes).**

Properties, `command.properties` on both types. `resolution` follows `CONTAINERRESOLVEPROPERTY`
(`js/factory/blockcompilerscontainers.js:1-17`): a string that is a path or names a declared input is
resolved against env; every other value passes through.

| property | type | required | default | resolution | refused with |
|---|---|---|---|---|---|
| `id` | string | yes | — | literal; also the stem of every element name | `[ANIMATION] block "<id>" must declare id as a non-empty string` |
| `status` | LINE OBJECT | yes | — | object or an env key naming one | `[ANIMATION] block "<ID>" must declare status.html as a string` |
| `completion` | LINE OBJECT | yes | — | object or an env key naming one | `[ANIMATION] block "<ID>" must declare completion.html as a string` |
| `condition` | `{ inputs: [string], fn: function }` | yes | — | `inputs` are env paths, resolved per tick; `fn` is called `fn(condition, state)` | `[ANIMATION] block "<ID>" must declare condition.fn as a function` / `... condition.inputs as an array of strings` |
| `motion` | MOTION OBJECT (P14) | no | absent ⇒ no graphic, no chain | object or an env key naming one | the P14(b)/P14(c) refusals |
| `interval` | number (ms) | no | `mailboxresolve('pollinterval')` = 150 | literal or env path | `[ANIMATION] block "<ID>" interval must be a positive integer` |
| `timeout` | number (ms) | no | none ⇒ the poll is unbounded | literal or env path | `[ANIMATION] block "<ID>" timeout must be a positive integer` |
| `panel` | string | pane only | `ID + '-panel'` | literal or env path | — |
| `span` | number | pane only | 1 | literal | — |
| `parent` | string | modal only | `body` | literal or env path | — |
| `dwell` | number (ms) | modal only | `ANIMATIONDEFAULTS.DWELL` = 240 | literal or env path | — |
| `startname` | string | yes | — | literal only; must be one of the block's `outputs` keys — the starter is returned under it | `[ANIMATION] block "<ID>" must declare startname as a non-empty string` / `[ANIMATION] block "<ID>" declares startname "<name>" but its outputs do not` / `[ANIMATION] startname "<name>" already bound in this pipeline` |
| `autostart` | boolean | no | `true` | literal only | — |

Outputs. Four per type: three data keys plus the starter under the caller's `startname`. All are
returned by START; `mapoutputs` requires every declared key on every success path
(`js/factory/fnblock.js:283-319`).

| output (pane) | output (modal) | type | value |
|---|---|---|---|
| `paneanimationid` | `modalanimationid` | string | the block id |
| `paneanimationobject` | `modalanimationobject` | object | the **ANIMATION OBJECT** of P1(c) — data only, safe to carry, pass on or persist |
| `paneanimationreport` | `modalanimationreport` | object | the live record at START: `{ id, kind, startedat, polls: 0, interval, timeout, termination: null, phase: 'run', lines: { status, completion } }` |
| `<startname>` | `<startname>` | function | the starter (P16), under the key the author names in both `startname` and `outputs` |

**The starter is a declared output whose key is the caller's name.** `startname` names one of the keys
in the block's `outputs`, and the compiler returns the starter under exactly that key
(`OUT[PROPS.startname] = STARTER`), so the framework's own `mapoutputs` binds it into env: the output
object the compiler returns *is* where the name lives. Two gates follow and both are early: the compiler
refuses `[ANIMATION] block "<ID>" declares startname "<name>" but its outputs do not` when the name is
absent from `sig.outputs`, and a mismatch that slips past is refused by `mapoutputs` as
`missing required output "<name>"` (`js/factory/fnblock.js:283-319`). The same function reference is
also stored on the record as `start`, so a stage that reads only the record still reaches it.

The name is the caller's, which is what lets several animations live in one pipeline at once —
`startroll`, `startgate`, `startmenu`, one declared key and one env binding each — and each is read by
a later block through a declared input of that exact name. A name already set on the env when the block
runs is refused with `[ANIMATION] startname "<name>" already bound in this pipeline`; a second block
that wants the same surface retargets it through the first block's name (P15) instead of shadowing it.

Both declarations, complete and ES5 (the pane one is the rolling circle of P14(g)):

```js
var roll = makeblock('roll', 'paneanimation', null, {
  inputs: [],
  outputs: { paneanimationid: 'string', paneanimationobject: 'object', paneanimationreport: 'object',
             startroll: 'function' },
  command: { properties: {
    id: 'roll',
    startname: 'startroll',
    panel: 'astropanel',
    status: { html: '<span>rolling the die…</span>' },
    completion: { html: '<span>ready</span>' },
    motion: {
      kind: 'roll', distance: 96, duration: 2000, radius: 8,
      svg: '<svg viewBox="0 0 120 40" role="presentation">' +
           '<line x1="0" y1="32" x2="120" y2="32" stroke="currentColor" stroke-width="2" opacity="0.3"/>' +
           '<g data-motion="roll"><circle cx="12" cy="24" r="8" fill="currentColor"/>' +
           '<circle cx="12" cy="16" r="2" fill="#00000055"/></g>' +
           '</svg>'
    },
    condition: {
      inputs: ['oracleresult'],
      fn: function (properties, state) { return state.oracleresult === undefined; }
    },
    interval: 150,
    timeout: 30000
  } }
});

var gate = makeblock('gate', 'modalanimation', null, {
  inputs: [],
  outputs: { modalanimationid: 'string', modalanimationobject: 'object', modalanimationreport: 'object',
             startgate: 'function' },
  command: { properties: {
    id: 'gate',
    startname: 'startgate',
    parent: 'astroshell',
    status: { html: '<span>consulting the oracle…</span>' },
    completion: { html: '<span>the oracle has answered</span>' },
    motion: {
      kind: 'spin', duration: 1200, radius: 18,
      svg: '<svg viewBox="0 0 48 48" role="presentation">' +
           '<circle data-motion="spin" cx="24" cy="24" r="18" fill="none" stroke="currentColor" ' +
           'stroke-width="4" stroke-dasharray="28 85" stroke-linecap="round"/>' +
           '</svg>'
    },
    condition: {
      inputs: ['oracleresult'],
      fn: function (properties, state) { return state.oracleresult === undefined; }
    },
    dwell: 240
  } }
});
```

**P1(c) — THE ANIMATION OBJECT (data only; the handle a stage carries).**

```
ANIMATION OBJECT ::= {
  id: string,                        // the block id
  kind: 'pane' | 'modal',
  surface: string,                   // paneid (pane) or hostid (modal)
  panel: string | null,              // the panel a pane was inserted into
  parent: string | null,             // the host a modal was built under
  parts: { status: string, graphic: string, text: string,
           backdrop: string | null, pane: string | null },
  motion: { kind: string, …resolved parameters },   // the applied record, defaults resolved
  motionroot: string | null,         // P14(b)'s walk result
  motionkind: string | null,
  condition: { inputs: [string] },   // inputs only: the fn is never part of this object
  lines: { status: LINE OBJECT, completion: LINE OBJECT },
  interval: number | null, timeout: number | null, dwell: number | null,
  revision: number,                  // +1 per successful patch (P15/P16); never reset
  runs: number,                      // +1 per start (P16); 0 while idle
  phase: 'idle' | 'armed' | 'run' | 'exit' | 'stopped' | 'closed' | 'absent',
  startgate: 'at' | 'after' | 'when' | null,   // P19(b): which gate is holding an 'armed' surface
  startedat: number | null, polls: number, termination: string | null
}
```

Three rules make this object usable by a stage and safe to persist:

1. **No function, no element.** `condition.fn`, the timer handle and the starter `start` live only in
   the live record (`env[<id> + 'animation']`), because `SANITIZEFORSTATE` turns a function into
   `'[Function]'` when execution state is reported (`js/actors/executionactor.js:129-144`) — an object
   that carried a closure would come back from persistence as a stranger, and a writer that received an
   element would throw on the clone (C5). The returned object is exactly the record minus those three
   fields.
2. **One identity, mutated in place.** `env[<id> + 'animation']` and `env[<type>object]` are the *same*
   object. An UPDATE (P15) mutates it and bumps `revision`, so a stage that kept the value sees the
   revision, and a stage that re-reads sees the patch. Nothing in this construct returns a copy.
3. **Ids, not nodes.** Every field that names a surface is an id. The stage that wants to place,
   inspect or hand the surface to another block passes the id; it never receives the node.

What "inserted by the stages" means concretely: the pane is inserted into the panel named by `panel`
(the `PANEBUILD` convention, `docs/DOMQUERY-COMMANDS.md:185`), and the modal is built under `parent`
(the `PANELBUILD` convention, `:184`). The block does that insertion itself — it must, because the
pane must exist before its graphic can be measured — and the object it returns is what the stage uses
afterwards: to hand the surface to a writer or a layout rule, to read `parts.*`, or to retarget it with
`animationupdate`. A stage that wants the surface somewhere else retargets or re-declares it; it does
not move a node it never held.

---

### P2 — The line object, and the two compile-time gates

* **PROBLEM.** R2/R3 require an object; nothing defines its shape, and an under-specified field hands
  the instruction writer a choice of seam.
* **RATIONALE.** The shape must (a) distinguish *absent* from *empty*, (b) carry the accessibility
  attributes the two surfaces need, (c) keep markup trusted the way `SPEC.content` already is
  (`js/actors/renderactorhandlercontainers.js:432-435`) while escaping only attributes
  (`CONTAINERESCAPE`, `:265-268`).
* **INTENDED CHANGE.** `FROM:` no definition. `TO:` the term **LINE OBJECT**, defined as a record of
  exactly these keys, every one optional except `html`:
  ```
  LINE OBJECT ::= { html: string, tag?: string, role?: string, live?: string, atomic?: boolean, attrs?: { name: string } }
  ```
  with defaults `tag = 'div'`, `role = 'status'`, `live = 'polite'`, `atomic = true`, `attrs = {}`.
  `html` is markup and is written verbatim; every value from `tag` and `attrs` is passed through
  `CONTAINERESCAPE` before it reaches an attribute.
  `ANIMATIONLINESIGNATURE(PROPS, ID)` refuses, at **compile time**, with
  `[ANIMATION] block "<ID>" must declare status.html as a string` and
  `[ANIMATION] block "<ID>" must declare completion.html as a string`;
  `ANIMATIONCONDITIONSIGNATURE(PROPS, ID)` refuses with
  `[ANIMATION] block "<ID>" must declare condition.fn as a function` and
  `[ANIMATION] block "<ID>" must declare condition.inputs as an array of strings`.
  Both raise an `Error` carrying `err.diagnostic = { KIND: 'animation-declaration', BLOCKID: ID, FIELD: <field> }`.
* **AFFECTED FILES.** `js/factory/blockcompilersanimation.js`; `docs/ANIMATION-BLOCKS.md` §2.
* **AFFECTED SECTIONS.** the two signature functions; the doc's §2.
* **RELEVANT TERMS.** LINE OBJECT, status line, completion line, markup, attribute escaping.
* **ACCEPTANCE CRITERIA.** AC4, AC6, AC11.

---

### P3 — The condition: signature, polarity, per-tick resolution

* **PROBLEM.** R4-R6 need a predicate that (i) is evaluated against *current* env, (ii) does not
  block the pipeline, (iii) may read a value that does not exist yet.
* **RATIONALE.** Two shipped constructs already have this exact signature — a LOOP stage's
  `fn(properties, state)` (`docs/framework-user-ref.md:106-123`) and a loader's
  `behaviour(properties, state)` (`docs/BLOCK-DISCIPLINE.md:60-76`) — and the loader already resolves
  its inputs **inside** the tick (`js/factory/blockcompilers.js:404-410, 438-441`). Reusing the
  signature invents no vocabulary.
* **INTENDED CHANGE.** `FROM:` no definition. `TO:` the property
  ```js
  condition: { inputs: ['<env path>', …], fn: function (properties, state) { … } }
  ```
  evaluated once per tick as `condition.fn(condition, state)` where
  `state[k] = compilepathaccessor(k)(env)` is recomputed **inside** the tick (never hoisted out of the
  compiler body), with these rules, all of them normative:
  1. **Polarity.** A truthy return means *hold*: poll again after `interval`. A falsy return means
     stop. This is the loader's polarity (`docs/BLOCK-DISCIPLINE.md:65-68`) and the LOOP stage's.
  2. **Undefined inputs are legal.** The compiler does **not** run `assertdefinedinputs`
     (`js/factory/fnblock.js:325-345`); an input that is `undefined` at tick *n* and defined at tick
     *n+1* is the intended use (R6).
  3. **Thenable returns are awaited** (`Promise.resolve(verdict)`), so a predicate may be async; an
     async predicate that rejects is `ERROR`.
  4. **A throwing predicate is `ERROR`**: the animation is stopped, the record carries
     `termination: 'ERROR'` and `error: String(err)`, and `logwarn` records the same text. The error is
     **not** rethrown into the pipeline, because the block has already returned and no caller holds
     the promise (contrast `compileloaderblock`, which releases and rethrows, `:443-450`).
  5. **No bound by default.** `timeout` (ms) is optional; when set, a tick past `starttime + timeout`
     stops with `termination: 'TIMEOUT'` and never evaluates the predicate again. When absent the poll
     is unbounded — that is the semantic of "while the condition is met", and it is stated in the doc.
  6. **`interval`** defaults to `mailboxresolve('pollinterval')` (150 ms, `js/factory/mailboxconfig.js:27`);
     a non-positive or non-integer value is refused at compile time, mirroring
     `loaderexpressionsignature` (`js/factory/blockcompilers.js:369-381`).
* **AFFECTED FILES.** `js/factory/blockcompilersanimation.js`; `docs/ANIMATION-BLOCKS.md` §3.
* **AFFECTED SECTIONS.** `ANIMATIONCONDITIONSIGNATURE`, `ANIMATIONTICK`.
* **RELEVANT TERMS.** condition, hold, poll, tick, interval, timeout, termination.
* **ACCEPTANCE CRITERIA.** AC7, AC8, AC9, AC12.

---

### P4 — START returns to the pipeline; the poll runs detached

* **PROBLEM.** R5: a block that awaited its condition would hold the stage.
* **RATIONALE.** The loader launches its poll without awaiting it and returns `{}` at once
  (`js/factory/blockcompilers.js:463-472`); the same shape, with real outputs.
* **INTENDED CHANGE.** `FROM:` no code. `TO:` `ANIMATIONSTART(TYPE, ID, PROPS, SIG, ENV)` returns
  `ANIMATIONSEND(TYPE, ID, PROPS-with-ACTION-'START', SIG, ENV).then(onstart)` where `onstart`:
  1. builds `RECORD = { id, kind: (TYPE === 'MODALANIMATE' ? 'modal' : 'pane'), startedat: null,
     polls: 0, runs: 0, interval, timeout, dwell, termination: null, phase: 'idle',
     lines: { status: PROPS.status, completion: PROPS.completion } }`;
  2. defines `STARTER` (P16) closing over `ID`, `ENV` and `RECORD`, stores it on the record as
     `RECORD.start`, and puts it in the returned outputs as `OUT[PROPS.startname] = STARTER`;
  3. writes `ENV[String(ID) + 'animation'] = RECORD` (compiler-side env write; precedent:
     `env[wrapped.id + 'refusal'] = msg.DIAGNOSTIC`, `js/factory/blockcompilers.js:218`, and
     `env[target] = domref`, `js/factory/blockcompilersblocks.js:112-118`), after refusing a
     `startname` already present in `ENV`;
  4. runs `STARTER()` itself when `autostart` is not `false`, and **returns the outputs immediately**
     either way — a surface with `autostart: false` comes back `phase: 'idle'`, drawn and addressable,
     with no timer and no poll until the caller starts it.
  The tick resolves its condition **from the record on every tick** —
  `CONDITION = ENV[String(ID) + 'animation'].condition` — and never from the compiler's closure, so a
  replacement predicate (P15/P16) takes effect on the very next tick without restarting the poll. The
  tick holds its own closure over `ENV`; `ANIMATIONSTOP` rewrites the same env key with
  `phase: 'stopped'`, `termination`, `stoppedat`, `polls`.
  `ANIMATIONWRITERECORD(ENV, ID, RECORD)` is the single writer of that key.
* **AFFECTED FILES.** `js/factory/blockcompilersanimation.js`.
* **AFFECTED SECTIONS.** `ANIMATIONSTART`, `ANIMATIONTICK`, `ANIMATIONWRITERECORD`.
* **RELEVANT TERMS.** start, poll, record, env record, phase.
* **ACCEPTANCE CRITERIA.** AC8, AC13.

---

### P5 — STOP: the pane keeps its surface, the modal exits after a dwell

* **PROBLEM.** R7/R8 differ in one respect only — whether the surface survives — and the difference
  must be in the handler, not in two divergent compilers.
* **RATIONALE.** The exit path already exists: `CONTAINERCLOSEMODAL(ID)` hides the host, hides the
  backdrop, restores focus and dispatches a bubbling `modalclose`
  (`js/actors/renderactorhandlercontainers.js:350-373`). Re-implementing it would create a second
  owner of the close state, which is the defect the discipline forbids. The dwell must be scheduled
  **after** the reply, because the mailbox bound is 25 s and a dwell inside the handler would couple
  display timing to transport (`js/actors/renderactorrelayout.js:541-556` is the schedule-and-reply
  precedent).
* **INTENDED CHANGE.** `FROM:` no code. `TO:` `ANIMATIONSTOP(TERMINATION, ERR)` sends
  `ACTION: 'STOP'` with the same `ID`/`PROPS`, and on reply sets
  `RECORD.termination = (REPLY && REPLY.SKIPPED) ? 'ABSENT' : TERMINATION`, `phase = 'stopped'`,
  `polls`, `stoppedat`, then `ANIMATIONWRITERECORD`. A reply carrying `ERROR` sets
  `termination: 'ERROR'` with the reply text. A skipped reply (element not found) ends the poll with
  `ABSENT` and is not an error (precedent: the missing-target tolerance,
  `docs/DOMQUERY-COMMANDS.md:139-143`).
  The **handler** owns the display difference:
  * `PANEANIMATE` STOP writes the completion LINE OBJECT into the pane's status element and leaves the
    pane in place;
  * `MODALANIMATE` STOP writes the completion LINE OBJECT into the status element, writes the exit
    motion, and schedules `setTimeout(function () { CONTAINERCLOSEMODAL(ID); }, DWELL)` before
    replying. `DWELL` defaults to the motion duration (240 ms).
* **AFFECTED FILES.** `js/factory/blockcompilersanimation.js`; `js/actors/renderactorhandleranimation.js`;
  `docs/ANIMATION-BLOCKS.md` §4.
* **AFFECTED SECTIONS.** `ANIMATIONSTOP`; `RENDERHANDLER_MODALANIMATE`, `RENDERHANDLER_PANEANIMATE`
  STOP branches.
* **RELEVANT TERMS.** stop, termination, completion line, dwell, exit, close.
* **ACCEPTANCE CRITERIA.** AC14, AC15.

---

### P6 — The two messages, their ifaces, and the handler file

* **PROBLEM.** The surface must be constructed and later mutated by a compiler-initiated exchange, and
  there is no message for it.
* **RATIONALE.** `PANELBUILD`/`PANEBUILD`/`MODALFORM` are the pattern: one type per construction,
  `ACTION`-style mutation is already precedented by `LOADINGINDICATOR` (`SHOW`/`HIDE`,
  `js/actors/renderactorhandlerio.js:205-228`), and `functiontype()` is a legal field kind
  (`js/messagetypes.js:47`) so nothing here needs a new kind.
* **INTENDED CHANGE.** `FROM:` no file `js/actors/renderactorhandleranimation.js`.
  `TO:` a new file with exactly two `messagetype` values and this field set, verbatim:
  ```js
  var MODALANIMATETYPE = messagetype('MODALANIMATE', {
    ID: stringtype(), ACTION: stringtype(),
    STATUS: optionaltype(objecttype()), COMPLETION: optionaltype(objecttype()),
    MOTION: optionaltype(objecttype()), DWELL: optionaltype(numbertype()),
    PARENT: optionaltype(stringtype())
  });
  var PANEANIMATETYPE = messagetype('PANEANIMATE', {
    ID: stringtype(), ACTION: stringtype(),
    STATUS: optionaltype(objecttype()), COMPLETION: optionaltype(objecttype()),
    MOTION: optionaltype(objecttype()), DWELL: optionaltype(numbertype()),
    PANELID: optionaltype(stringtype()), SPAN: optionaltype(numbertype())
  });
  REGISTERMESSAGETYPE(MODALANIMATETYPE);
  REGISTERMESSAGETYPE(PANEANIMATETYPE);
  ```
  and, at the end of the file:
  ```js
  REGISTERACTORMESSAGE('RENDERACTOR', MODALANIMATETYPE, RENDERHANDLER_MODALANIMATE);
  REGISTERACTORMESSAGE('RENDERACTOR', PANEANIMATETYPE, RENDERHANDLER_PANEANIMATE);
  ```
  Globals provided by the file: `MODALANIMATETYPE`, `PANEANIMATETYPE`, `ANIMATIONDEFAULTS`,
  `ANIMATIONRECORDS`, `ANIMATIONNUM`, `ANIMATIONREDUCED`, `ANIMATIONLINE`, `ANIMATIONLINEATTRS`,
  `ANIMATIONEASE`, `ANIMATIONINTERPOLATE`, `ANIMATIONFRAME`, `ANIMATIONRECORDOF`,
  `RENDERHANDLER_MODALANIMATE`, `RENDERHANDLER_PANEANIMATE`.
  `ANIMATIONDEFAULTS` is frozen and reads
  `{ DURATION: 240, EASING: 'ease-out', DWELL: 240, CADENCE: 16, FRAMECADENCE: 80, LOOP: true, ENTER: { opacity: '0', transform: 'translateY(8px)' }, RESTING: { opacity: '1', transform: 'none' }, EXIT: { opacity: '0' } }`.
  Element names, all derived from `ID` (R10). The status surface is three parts inside one element —
  `-status` carries the role/aria attributes, `-graphic` holds the animated SVG (P14), `-text` holds
  the line's `html` — so one announcement region has two write targets and the running animation can
  be discarded without discarding the text:
  modal — `ID + '-host'`, `ID + '-backdrop'`, `ID + '-status'`, `ID + '-graphic'`, `ID + '-text'`;
  pane — `ID + '-pane'`, `ID + '-status'`, `ID + '-graphic'`, `ID + '-text'`; `PANELID` defaults to
  `ID + '-panel'`.
  Refusals, by action: `{ ERROR: '[ANIMATION] START requires STATUS' }`,
  `{ ERROR: '[ANIMATION] STOP requires COMPLETION' }`,
  `{ ERROR: '[ANIMATION] unknown ACTION: <value>' }`.
  Reply shapes, by type and action — field names exactly as the handler returns them:

  | type | ACTION | reply |
  |---|---|---|
  | `MODALANIMATE` | `START` | `{ APPLIED:true, ACTION:'START', PHASE:'run', ANIMATIONID, HOSTID, BACKDROPID, STATUSID, GRAPHICID, TEXTID, MOTIONROOT, MOTIONKIND, MOTION, DWELL }` |
  | `MODALANIMATE` | `STOP` | `{ APPLIED:true, ACTION:'STOP', PHASE:'exit', ANIMATIONID, HOSTID, STATUSID, TEXTID, DWELL, CLOSESAT:true }` |
  | `PANEANIMATE` | `START` | `{ APPLIED:true, ACTION:'START', PHASE:'run', ANIMATIONID, PANEID, PANELID, STATUSID, GRAPHICID, TEXTID, MOTIONROOT, MOTIONKIND, MOTION }` |
  | `PANEANIMATE` | `STOP` | `{ APPLIED:true, ACTION:'STOP', PHASE:'stopped', ANIMATIONID, PANEID, STATUSID, TEXTID }` |
  | `MODALANIMATE` | `UPDATE` | `{ APPLIED:true, ACTION:'UPDATE', PHASE:'run'\|'exit', ANIMATIONID, HOSTID, STATUSID, TEXTID, REVISION, MOTION?, MOTIONROOT?, MOTIONKIND? }` |
  | `PANEANIMATE` | `UPDATE` | `{ APPLIED:true, ACTION:'UPDATE', PHASE:'run'\|'idle'\|'stopped', ANIMATIONID, PANEID, STATUSID, TEXTID, REVISION, MOTION?, MOTIONROOT?, MOTIONKIND? }` |
  | either | any, target missing | `{ APPLIED:false, SKIPPED:'element not found: <id>' }` |

  `UPDATE` carries only the fields whose targets it touched, plus `REVISION` (the record's number after
  the patch), so a caller can tell a no-op from an applied change without reading the env.

  `MOTION` in a START reply is the **applied** record (P14's defaults resolved), not the caller's
  object. `MOTIONROOT` and `MOTIONKIND` are P14(b)'s walk result and are `null` when no graphic was
  given. `CLOSESAT: true` records that a `setTimeout` was armed to call `CONTAINERCLOSEMODAL(ID)` after
  `DWELL`; the reply is sent before that timer fires (C12), and `phase:'exit'` is the state in which the
  surface is showing the completion line and waiting.
* **AFFECTED FILES.** `js/actors/renderactorhandleranimation.js` (new); `js/actors/renderactor.js`;
  `js/messageregistry.js`; `js/bootloader.js`; `docs/DOMQUERY-COMMANDS.md` §11.
* **AFFECTED SECTIONS.** whole file.
* **RELEVANT TERMS.** message, iface, action, element name, refusal.
* **ACCEPTANCE CRITERIA.** AC3, AC5, AC6.

---

### P7 — The motion model: one JS clock per surface, three style records interpolated per frame

* **PROBLEM.** "Animation" must be defined mechanically, and the definition may not lean on a CSS
  transition, a keyframe block or an SMIL timeline: the project ranks JS above CSS as an engine
  (C23), so a motion whose only description is a CSS shorthand has no readable state, cannot be
  sampled, cannot be re-targeted from env, and cannot be stopped at a known frame.
* **RATIONALE.** The handler already owns writes to an element's style and attributes
  (`CONTAINERAPPLYBOX`, `js/actors/renderactorhandlercontainers.js:224-239`), and a self-arming timer
  inside a handler has a shipped precedent: `MAILCONSUMERSCHEDULE` re-arms `setTimeout` and keeps its
  handle (`js/actors/mailactor.js:733-740`), while `RELAYOUTSCHEDULE` shows the other half — a token
  held, re-checked and cleared before the callback acts (`js/actors/renderactorrelayout.js:541-556`).
  The clock here is a **`setTimeout` chain**, not a paint callback, because the period must be a
  number the pipeline owns: 16 ms for an interpolation that must look smooth, 80 ms for sprite frames
  or a colour matrix that must not churn, one knob each, and neither dependent on when the compositor
  decides to paint. JS is preferred over CSS for four reasons that are properties of the mechanism,
  not taste: (1) the phase is a value the framework holds, so a stop is `clearTimeout` at a known tick
  instead of a `transitionend` race with a cancelled compositor transition; (2) one chain drives the
  entrance, the exit *and* the continuous vocabulary, so there is one scheduler per surface and not
  three; (3) the loop can be re-targeted mid-flight when a condition input changes, which no
  declarative animation allows; (4) a tick can do arbitrary work — swap a frame, step a matrix,
  recompute a rolling angle — which a CSS shorthand cannot express at all.
  `setTimeout` and `clearTimeout` are host globals (`js/bootloader.js:428-435`) and are used **inside
  the actor handler**, never in a block body. The cost is stated, not hidden: a background tab clamps
  the timer, so the phase must come from the wall clock and never from a tick count (C23).
* **INTENDED CHANGE.** `FROM:` no definition. `TO:` the property
  ```js
  motion: { duration?: number, easing?: string, enter?: <style record>, resting?: <style record>, exit?: <style record> }
  ```
  with every key optional and each defaulting to `ANIMATIONDEFAULTS`; the three records are the
  **endpoints of a JS interpolation**, not the two ends of a CSS transition. Fixed here:
  `ANIMATIONEASE(NAME, K)` implements exactly three names and refuses any other at compile time with
  `[ANIMATION] unknown motion.easing: <value>`: `'linear'` → `K`; `'ease-out'` → `1 - (1 - K)³`;
  `'ease-in-out'` → `K < 0.5 ? 4K³ : 1 - ((-2K + 2)³ / 2)`.
  `ANIMATIONINTERPOLATE(FROM, TO, K)` returns a record in which every property whose `FROM` and `TO`
  values both parse as a number (a leading sign, digits, at most one dot) is lerped
  `from + (to - from) * K` and rendered with the `TO` value's own unit suffix, and every other
  property takes the `TO` value once `K >= 0.5` and the `FROM` value before that.
  `ANIMATIONFRAME(EL, MOTION, FROMKEYSET, TOKEYSET, PHASE, ONFRAME)` starts one chain:
  1. `ELAPSED = Date.now() - STARTEDAT; K = DURATION > 0 ? Math.min(1, ELAPSED / DURATION) : 1` — the
     phase is derived from the wall clock on every tick; there is no tick counter anywhere (C23);
  2. `applystylemap(EL, ANIMATIONINTERPOLATE(FROM, TO, ANIMATIONEASE(EASING, K)), 'style')`
     (`applystylemap`, `js/actors/renderactorhandlersetters.js:136-139`) — the only write to the
     surface's style, and it writes **property values**, never a `transition` or `animation` shorthand;
  3. `ONFRAME(K, ELAPSED)` for the vocabulary's own per-frame work (P14); what it returns is the
     frame's `wrote` list;
  4. `TIMERID = setTimeout(STEP, CADENCE)` while `K < 1`, else the target record is written once and
     `TIMERID = null` — the chain re-arms itself the way `MAILCONSUMERSCHEDULE` does (`:733-740`), and
     holds the handle the way `RELAYOUTSCHEDULE` does (`:541-556`);
  5. `clearTimeout(TIMERID)` is the only stop; a stopped chain leaves the element in the last frame it
     wrote, which the STOP path overwrites with the resting record. A tick that finds
     `document.getElementById(EL.id) === null` clears its own handle and returns (C22).
  `CADENCE` is `MOTION.cadence`, default **16 ms** (62.5 nominal Hz); the discrete kinds quantise the
  same elapsed clock at `MOTION.framecadence`, default **80 ms** (12.5 fps) — P14(c).
  **No `transition`, `animation`, `animation-name`, `animation-duration`, `@keyframes` or `<style>`
  is ever written by this construct** — the census is a literal list, and AC10 counts it. What the CSS
  properties carry is a *value for this frame*; the timing model is the framework's.
  `ANIMATIONREDUCED()` reads `window.matchMedia('(prefers-reduced-motion: reduce)').matches` (guarded
  for absence); when true no loop is started at all, the target record is written once, and the
  vocabulary emits its frame 0 (P14(f)).
  Normative statement for the doc: continuous motion is neither hand-written by the caller nor a
  declaration the browser animates. It is produced by P14's closed vocabulary, evaluated on P7's
  clock, one frame at a time. "The animation stops" is therefore an ordering fact: the loop is
  cancelled, `-graphic` is emptied, and the completion line is written into `-text` (P14(d)).
* **AFFECTED FILES.** `js/actors/renderactorhandleranimation.js`; `docs/ANIMATION-BLOCKS.md` §5.
* **AFFECTED SECTIONS.** `ANIMATIONEASE`, `ANIMATIONINTERPOLATE`, `ANIMATIONFRAME`,
  `ANIMATIONREDUCED`, `ANIMATIONDEFAULTS`.
* **RELEVANT TERMS.** clock, timer handle, phase, loop, frame, interpolation, easing, enter, resting,
  exit, reduced motion, CSS-as-value.
* **ACCEPTANCE CRITERIA.** AC9, AC10, AC16, AC24, AC25, AC26.

---

### P8 — Two observation channels for the stop

* **PROBLEM.** The block's outputs are bound at START; the stop happens later, so nothing in the
  pipeline can read its outcome.
* **RATIONALE.** Two shipped channels already exist and neither needs new machinery: (a) a
  compiler-side env write of a derived key (`captureerror` writes `env[id + 'refusal']`,
  `js/factory/blockcompilers.js:218`; the writer writes `env[target]`, `js/factory/blockcompilersblocks.js:112-118`);
  (b) a bubbling DOM `CustomEvent` emitted on the host, exactly as the modal close does
  (`CONTAINEREMIT(HOST, 'modalclose', …)`, `js/actors/renderactorhandlercontainers.js:371`).
  A third channel — a broadcast type — is rejected: it would add a registration site in
  `mailactor.js` plus a name in `BROADCASTNAMES`, and the env record already carries the same facts
  to the pipeline.
* **INTENDED CHANGE.** `FROM:` no definition. `TO:` two channels, both stated in the doc:
  1. `env[<blockid> + 'animation']` — the live record. Readable by any later block through a declared
     input (e.g. `inputs: ['pane1animation']`). Keys: `id`, `kind`, `startedat`, `polls`, `interval`,
     `timeout`, `phase` (`'run'` on start, `'stopped'` on stop), `termination`
     (`null` while running, then one of `ANIMATIONTERMINATIONS`), `stoppedat`, `error`, `lines`.
  2. a bubbling `animationstop` CustomEvent on the surface element, `detail` = a projection of the
     record `{ id, kind, phase, termination, polls, stoppedat }`. The modal also emits the existing
     `modalclose` after its dwell (from `CONTAINERCLOSEMODAL`).
  The doc states the limit plainly: the event observer binds `click`/`input`/`change` only (C14), so
  a pipeline stage cannot subscribe to `animationstop`; the pipeline reads the env record, the page
  reads the event.
* **AFFECTED FILES.** `js/factory/blockcompilersanimation.js`; `js/actors/renderactorhandleranimation.js`;
  `docs/ANIMATION-BLOCKS.md` §6.
* **AFFECTED SECTIONS.** `ANIMATIONWRITERECORD`, the STOP branches.
* **RELEVANT TERMS.** record, env record, event, phase, termination.
* **ACCEPTANCE CRITERIA.** AC13, AC14.

---

### P9 — Name-table and manifest edits (three name tables, two new rows, two repaired rows)

* **PROBLEM.** C7: a message name must sit in `MESSAGETYPES`, `RENDERACTORNAMES` and the render actor's
  manifest `types:` list; I3/I4 mean two existing rows cannot be named in a `requires` list.
* **RATIONALE.** One declared name in three literals is a fact of this tree, not a design choice; and
  the boot aggregate is the only cross-file instrument (I6), so the rows must be complete or the check
  is silent.
* **INTENDED CHANGE.** `FROM:` the current literals. `TO:` four edits.
  (a) `js/actors/renderactor.js` — replace
  `    LOADINGINDICATOR: 'LOADINGINDICATOR'` (line 98) with
  `    LOADINGINDICATOR: 'LOADINGINDICATOR',` and add, after it,
  `    MODALANIMATE: 'MODALANIMATE',` / `    PANEANIMATE: 'PANEANIMATE'`.
  (b) `js/messageregistry.js` — replace
  `  BLOCKFAILED: 'BLOCKFAILED'` (line 123) with
  `  BLOCKFAILED: 'BLOCKFAILED',` and add, after it,
  `  MODALANIMATE: 'MODALANIMATE',` / `  PANEANIMATE: 'PANEANIMATE'`.
  (c) `js/bootloader.js` — three edits in the manifest:
  replace `    provides: [] }` in the `actors/renderactorhandlerio.js` row (line 214) with
  `    provides: ['FAILEDELEMENT', 'SKIPPEDELEMENT'] }`;
  extend the `actors/renderactorhandlercontainers.js` row's `provides` (lines 366-369) with
  `'CONTAINERSUFFIX', 'CONTAINERENSURE', 'CONTAINERCLEAR', 'CONTAINERESCAPE', 'CONTAINEREMIT',
  'CONTAINERAPPLYBOX', 'CONTAINERMODALS', 'CONTAINERCLOSEMODAL'`;
  insert, immediately after that row (line 369), the three new rows, in this order:
  ```js
  { src: 'factory/motionvocabulary.js',
    provides: [
      'MOTIONKINDS', 'MOTIONFRAMES', 'MOTIONDEFAULTS', 'motionkind', 'motionparams', 'motionframe'
    ] },
  { src: 'factory/blockcompilersanimation.js',
    requires: ['registerblockcompilerextension', 'CONTAINERRESOLVEPROPERTY', 'wrapblockresult',
      'RENDERACTORNAMES', 'mailboxresolve', 'motionkind'],
    provides: [
      'ANIMATIONTERMINATIONS', 'ANIMATIONLINESIGNATURE', 'ANIMATIONCONDITIONSIGNATURE',
      'ANIMATIONRESOLVELINES', 'ANIMATIONOUTBOUND', 'ANIMATIONSEND', 'ANIMATIONBIND',
      'ANIMATIONWRITERECORD', 'ANIMATIONTICK', 'ANIMATIONSTOP', 'ANIMATIONSTART',
      'ANIMATIONCOMPILER', 'compilemodalanimationblock', 'compilepaneanimationblock'
    ] },
  { src: 'actors/renderactorhandleranimation.js',
    requires: ['messagetype', 'stringtype', 'numbertype', 'objecttype', 'booleantype', 'optionaltype',
      'REGISTERMESSAGETYPE', 'REGISTERACTORMESSAGE', 'CONTAINERSUFFIX', 'CONTAINERENSURE',
      'CONTAINERCLEAR', 'CONTAINERESCAPE', 'CONTAINEREMIT', 'CONTAINERAPPLYBOX',
      'CONTAINERMODALS', 'CONTAINERCLOSEMODAL', 'FAILEDELEMENT', 'SKIPPEDELEMENT',
      'motionframe', 'MOTIONFRAMES', 'motionparams', 'motionkind', 'MOTIONDEFAULTS'],
    provides: [
      'MODALANIMATETYPE', 'PANEANIMATETYPE', 'ANIMATIONDEFAULTS', 'ANIMATIONRECORDS',
      'ANIMATIONNUM', 'ANIMATIONREDUCED', 'ANIMATIONLINE', 'ANIMATIONLINEATTRS',
      'ANIMATIONEASE', 'ANIMATIONINTERPOLATE', 'ANIMATIONFRAME',
      'ANIMATIONRECORDOF', 'RENDERHANDLER_MODALANIMATE', 'RENDERHANDLER_PANEANIMATE'
    ] };
  ```
  and add `'MODALANIMATE', 'PANEANIMATE'` to the render actor row's `types:` list (lines 240-258),
  after `'PANELBUILD', 'PANEBUILD', 'MODALFORM', 'ELEMENTCENSUS', 'LAYOUTRECTIFY'`.
  The order is not cosmetic: every name in `requires` must be provided by an **earlier** row (C8),
  which is why the vocabulary row precedes the compiler row (the compiler calls `motionkind` at
  compile time), the compiler row precedes nothing it needs, and the handler row follows both. All
  three follow the containers row (helpers) and the `writertransformers.js` row (`applywritertransformers`,
  `makewritertransformerset`, `wtmakenode`). `sendandawait`, `setTimeout`, `setInterval` and
  `requestAnimationFrame` are **deliberately absent** from every `requires` (C8, C9).
* **AFFECTED FILES.** `js/actors/renderactor.js`, `js/messageregistry.js`, `js/bootloader.js`.
* **AFFECTED SECTIONS.** as cited by line.
* **RELEVANT TERMS.** name table, manifest row, provides, requires, registration check.
* **ACCEPTANCE CRITERIA.** AC2, AC3, AC5.

---

### P10 — `docs/ANIMATION-BLOCKS.md`, the new document

* **PROBLEM.** R9: the construct has eleven aspects and no document owns them.
* **RATIONALE.** The tree gives each block family its own document (`LAYOUT-BLOCKS.md`,
  `ASCII-LAYOUT.md`) and the index names each one; a paragraph inside `DOMQUERY-COMMANDS.md` cannot
  carry the condition, the poll, the record and the accessibility rules.
* **INTENDED CHANGE.** `FROM:` no file `docs/ANIMATION-BLOCKS.md`. `TO:` a document with these eleven
  sections, in this order:
  1. **The three types and the object** — `modalanimation`, `paneanimation`, `animationupdate`; the
     thirteen properties with their defaults and refusals; the four outputs; the ANIMATION OBJECT of
     P1(c) with its three rules (no function, no element; one identity, mutated in place; ids, not
     nodes); the starter (P16) — its `startname`, its argument forms, and the effect-position rule for
     calling it; the two surfaces and the names they derive; and where the block inserts what it builds
     (pane into `panel`, modal under `parent`).
  2. **The line object** — the shape of P2, defaults, what is markup and what is escaped, why an
     object and not a string (absent vs empty; per-line `role`/`live`/`atomic`; the completion line is
     a record in the report).
  3. **The condition** — the shape of P3 and its six rules, including the unbounded default and the
     undefined-input allowance.
  4. **The cycle** — a drawn sequence: START exchange → outputs bound → poll ticks (each resolving
     `condition.inputs` from env) → STOP exchange → completion line → dwell → close (modal only).
  5. **Motion** — the `setTimeout` chain and its two periods (`cadence` 16 ms, `framecadence` 80 ms),
     the phase from the wall clock, the three **clocks** (`elapsed`, `time`, `date`) and their stamps,
     `loop`, the **start gate** (`at`, `after`, `when`, `once`) with the `armed` phase, P14's closed
     vocabulary with its eight kinds and their formulas, **P18's timeline** — states placed at `at` or
     `after`, poses of the seven commands, routes that interpolate only what they name, the desugaring
     table that makes five kinds shorthand, and `hands` for multi-element sweeps — the **`every`** step
     form, **`FRAMES`** (a flipbook as an array of SVGs, paced by `every` and anchored by the same
     stamp, with its frames parsed once), **the front end** (P21: the accepted grammar in BNF, the four
     passes, the frozen AST, the diagnostic path, and the sentence that nothing downstream validates),
     `prefers-reduced-motion`, and the sentence that CSS carries values but never timing: no
     `transition`, no `@keyframes`, no `<style>`.
  6. **The record and the two channels** — the env key and the `animationstop` event, with the C14
     limit stated.
  7. **The canonical composition** — a full example: `modalanimation` declared with
     `condition: { inputs: ['oracleresult'], fn: function (properties, state) { return state.oracleresult === undefined; } }`,
     then an `api` block writing `oracleresult`, then the stop. Plus the EVENT-stage variant with the
     C15 caveat.
  8. **Accessibility** — the C19/C20 rows as a table with `DOC`/`SC`/`LEVEL`/`TEXT`/`MECHANISM`, the
     mechanism being (i) reduced motion, (ii) for a pane whose motion can exceed five seconds, a
     user-operable stop control in the line markup whose id an EVENT stage binds, and the statement
     that a modal's status animation is the preload-phase case of Note 4 only while interaction cannot
     occur.
  9. **Worked examples — seventeen, and each one lifted from the tables above** (this is the section
     that makes the document usable, and it is gated):
      E1 the minimal pane — `frames` with a two-element `svgs` array, no condition movement, smallest
        possible declaration;
      E2 **the rolling circle** — P1(b)'s `roll` literal verbatim, plus the tick table of P14(g)
        (`translate(0.768 0) rotate(5.5004 12 24)` at 16 ms through
        `translate(95.232 0) rotate(682.049 12 24)` at 1984 ms) so a reader can check their own numbers;
      E3 the modal before an API call — P1(b)'s `gate` plus the `api` block that writes
        `oracleresult`, in one stage, showing block order (animation first, API second) and the
        comment that the poll is detached;
      E4 the pane with a user stop control — line markup carrying
        `<button id="rollstop" type="button">stop</button>` and the EVENT stage
        `makestage('rollstop', { command:'EVENT', sourceid:'rollstop', event:'click' })` whose single
        `fn` block sets the condition's input to a defined value (the C19 mechanism, in code);
      E5 a colour matrix — `colour` with `palette: ['#38a169', '#00bbf9', '#ff9f0a']` and
        `matrix: [[0,1,2],[1,2,0],[2,0,1]]` over three `data-motion-cell` circles;
      E6 a failure — the exact text of `[ANIMATION] unknown motion.kind: wobble` and of
        `[ANIMATION] STOP requires COMPLETION`, each with the line that produces it;
      E7 the EVENT-stage caveat — the same animation declared inside an EVENT stage, with the note that
        its env is the stage's isolated copy (C15) and the condition therefore cannot see another
        stage's writes;
      E8 **the retarget** — `roll` started, then an `animationupdate` that swaps the condition to a
        different input and the status line to a different message, with the note that the picture, the
        poll and the phase survive and only `revision` changes — plus the second `animationupdate` that
        replaces `motion` and therefore restarts the chain at `K = 0`, so the two updates are seen to
        be different acts;
      E9 **the starter held in a variable** — `gate` declared with `autostart: false` and
        `startname: 'startgate'`; a `params` object the pipeline may rewrite (an `api` block writes
        `oracleresult`, a `fn` block assembles the patch); then the `io` block that spends it:
        `makeblock('arm', 'io', function (inputs, env) { return inputs.startgate(inputs.params); },
        { inputs: ['startgate', 'params'], outputs: { armed: 'object' } })` — the patch object held in a
        variable and applied at the chosen moment — and the one-argument form
        `inputs.startgate(function (properties, state) { return state.oracleresult === undefined; })`,
        which installs a fresh predicate and touches neither line. The note: both call sites are effect
        positions; a `fn` block would not be one (AC37);
      E10 **the clock (the benchmark)** — P17(c)'s declaration verbatim, with P17(d)'s numbers table
        beside it: why `basis: 'wallclock'` is what makes the first tick true rather than 12:00:00, why
        `hands` is what makes three periods reachable, why `cadence: 1000` with `tick: true` is the
        honest cost (3 writes/s), and the sentence that a stopped clock is a wrong clock — the reason
        reduced motion quantises instead of freezing;
      E11 **the loading clock as a timeline** — P18(e) verbatim: 60 states at 1 000 ms, two `ROTATE`
        commands per pose under `basis:'wallclock'`, routed linear; the numbers table of P17(d) beside it,
        and the one-line variant that omits `interpolate` so the same declaration ticks instead of
        sweeping;
      E12 **a mixed timeline** — four states that combine `TRANSLATE`, `ROTATE` and `OPACITY` in one pose,
        with a route that names only `ROTATE`: the reader sees the other two hold and snap while the
        rotation glides, which is the whole of R16 in one table;
      E13 **the clock, complete** — P18(h) verbatim: the `STEPS` builder, three timelines (60 + 60 + 24
        states), the hands table with 180.0000° / 51.0000° / 304.2500° at `now = 36 510 000`, and the
        negative result beside it — one shared 60 000 ms timeline sends the hour hand backwards to
        0.0000° at the wrap, and the honest single-timeline form needs 43 200 states, refused at 512.
        This is the example that teaches why a timeline has a period;
      E14 **the clock said in `time`** — the same clock as two `time`-clock states, `10:00:00` at 300° and
        `11:00:00` at 330° with a routed `ROTATE`, P19(e)'s numbers beside it (311.7500° at 10:23:30,
        `u = 0.391667`), and the cross-midnight pair `23:30:00 → 00:30:00` showing a 3 600 s span rather
        than a negative one;
      E15 **the gate and the step** — a pane whose timeline declares
        `start: { when: { inputs: ['oracleresult'], fn: … } }` and stays `armed` until an `api` block
        writes that input, next to a pose whose command is
        `{ command:'TRANSLATE', x:1, y:2, every:1000 }` — the two sentences R18 asked for, each with the
        numbers that make it checkable ((0,0), (1,2), (5,10), (10,20));
      E16 **the flipbook, in three clocks** — one `FRAMES` command over four SVGs declared three times:
        `clock:'elapsed'` (frame 0 at the run, wrapping every 1 000 ms — 0,0,1,3,0 at
        `T = 0,249,250,999,1000`), `clock:'time'` with 24 hourly frames (frame 10 at `10:23:30`), and
        `clock:'date'` pinned at `2026-12-13T10:00:00+01:00` (frame 1 at `10:07:13.400`), so a reader sees
        that the only thing that changed between the three is the clock;
      E17 **a diagnostic** — the four passes of P21 shown on one broken declaration: the state that names
        both `at` and `after`, the route that names a command absent from both poses (with its path
        `motion.states[3].interpolate[0]`), and the refusal string the block compiler raises from each,
        plus the sentence that nothing downstream validates — the handler is given an AST it may assume.
  10. **Refusals and errors** — the compile-time codes of P2/P3 and P14, and the run-time `ERROR`/`SKIPPED`
      replies of P6, in one table with the site that raises each.
  11. **Invariants** — I-1 the block returns before the condition settles; I-2 every tick resolves its
      inputs from env; I-3 the env record is written by one function; I-4 the modal exits only through
      `CONTAINERCLOSEMODAL`; I-5 nothing is animated by CSS — the chain writes values; I-6 reduced motion
      means no chain and one frame; I-7 no selector, no `document` outside the handler; I-8 the starter
      is returned under a declared output key and called from an effect position only; I-9 a surface is
      drawn once and re-run many times (`runs`), never rebuilt by an update.

  The example set is not optional dressing: E2 and E3 are the two compositions the request named, E4
  is the C19 mechanism made executable, E6 is the only thing that tells a reader what a refusal looks
  like, and E9 is the only place the starter's call position is shown rather than asserted. Each
  example's literals are copied from P1(b), P6, P14 and P16 — never retyped — so the doc's examples and
  the tables cannot disagree, and AC30 checks exactly that.
* **AFFECTED FILES.** `docs/ANIMATION-BLOCKS.md` (new); `docs/README.md` (P11).
* **AFFECTED SECTIONS.** whole document.
* **RELEVANT TERMS.** all of §8.
* **ACCEPTANCE CRITERIA.** AC28, AC29, AC30.

**P10-A — the documentation set, per file, and the example catalogue.** P10 states the shape of the new
page; this states what every file must carry, which example proves which aspect, and the five gates that
decide it. Documentation is a deliverable of this cycle, so it is specified here rather than left to the
execution pass.

*(1) The files and what each must state.*

| file | section | must state | gate |
|---|---|---|---|
| `docs/ANIMATION-BLOCKS.md` (new) | §1-§11 per P10, plus the grammar and the clocks | every property with default and refusal; the ANIMATION OBJECT and its three rules; the starter and its call position; the three clocks and their stamps; the timeline, its states, poses, routes, `every`; the seven commands; the flipbook; `hands`; reduced motion; the record and the event; the grammar, the four passes and the diagnostic path; refusals; invariants | D1-D5 |
| `docs/PIPELINE-AUTHORING.md` | §3 block-type table | three rows (`modalanimation`, `paneanimation`, `animationupdate`), each with a minimal declaration and its outputs | D1, D4 |
| `docs/DOMQUERY-COMMANDS.md` | §11 | `MODALANIMATE` / `PANEANIMATE`: iface, `ACTION` values (`START`, `STOP`, `UPDATE`), every reply field, every refusal, and the parameter list per kind and command | D1, D2 |
| `docs/BLOCK-DISCIPLINE.md` | the discipline list | the effect-position rule for a returned function (P16); compile-before-consume (C26); the file budget and no-comments rule (C24); one impure op per `io` block, restated with the starter as the example | D1 |
| `docs/framework-dev-ref.md` | F-3 union, manifest table, block flow | the three type names, the two meshes, the four globals the front end provides, the file budgets | D1, D4 |
| `docs/README.md` | the index | one row pointing at the new page, placed with the other block-family pages | D1 |

*(2) The aspect checklist — the set a reviewer counts.* Every one of the following must have a heading or a
table row in `docs/ANIMATION-BLOCKS.md`, and the count is the gate (D5):
properties · defaults · refusal strings · the line object · the two surfaces and derived names · the three
types and their outputs · the ANIMATION OBJECT · the starter and `startname` · `autostart` and `armed` ·
the poll and its termination values · the record · the `animationstop` event · the three clocks and stamp
shapes · the timeline, states, poses, routes · hold vs interpolate · `every` · the seven commands · the
flipbook and `every` anchoring · `hands` · reduced motion and the clock's exception · the effect-position
rule · the grammar, passes and diagnostic path · file budgets · the accessibility row with its criterion
ids.

*(3) The example catalogue — seventeen, each proving a named aspect.*

| ex. | proves | lives in |
|---|---|---|
| E1 | the smallest legal pane (`frames`, two SVGs) — properties, defaults, outputs | §1, §3 |
| E2 | `roll` with the tick table — kind shorthand, the worked numbers | §5 |
| E3 | modal before an API call — the detached poll, block order | §7 |
| E4 | user stop control — C19's mechanism as an EVENT stage | §8 |
| E5 | colour matrix over `data-motion-cell` — FILL | §5 |
| E6 | two exact refusal texts — the error surface | §10 |
| E7 | EVENT-stage caveat — isolated env (C15) | §7 |
| E8 | retarget: condition swap then motion swap — `revision`, `K = 0` | §1, §7 |
| E9 | the starter held in a variable — effect position, bare `fn` overload | §1, §7 |
| E10 | the clock as `spin` + `hands` — periods, `tick`, the numbers | §5 |
| E11 | the loading clock as a timeline — 60 states, routed ROTATE | §5 |
| E12 | a mixed timeline — only the routed command glides | §5 |
| E13 | the clock, complete — three timelines and the negative result | §5 |
| E14 | the clock said in `time` — stamps, cross-midnight span | §5 |
| E15 | the gate and the step — `start.when`, `every` | §4, §5 |
| E16 | the flipbook in three clocks — anchor semantics | §5 |
| E17 | a diagnostic — the four passes and the refusal it raises | §5 |

*(4) The five documentation gates.* These are the roster's checks for a prose file, per the governance
gates: named here so the execution pass cannot invent weaker ones.
D1 every R, C and P id appears in at least one doc row, or is listed as internal with its reason.
D2 every `[ANIMATION]` refusal literal appears exactly once in §10 with the site that raises it, and no
literal appears in a doc that does not exist in code (the table is a copy of the declaration — gate 5).
D3 every example is syntactically valid as written and E1-E17 each appear once (AC30).
D4 every table of defaults, names or relations equals the declaration field-for-field (a restating
document is authored after the declaration, never beside it).
D5 the aspect checklist of (2) is fully covered, counted by heading or table row, and the count is
recorded in the doc's own §0.

---

### P11 — The enumerating documents state both blocks

* **PROBLEM.** R9: four documents enumerate block types or messages; a reader who opens any one of
  them and not the new document is misinformed by omission.
* **RATIONALE.** Each of these files is a *restatement of a declaration* and must equal the code
  field for field; the equality is the gate (`ANALYSIS` §2 and the corpus gate in
  `modes-governance` references).
* **INTENDED CHANGE.** `FROM:`/`TO:` per file.
  (a) `docs/PIPELINE-AUTHORING.md` — after the `modalform` row (line 48) add two rows:
  ```
  | modalanimation | construction | sends `MODALANIMATE`; outputs `modalanimationid`, `modalanimationobject`, `modalanimationreport` |
  | paneanimation | construction | sends `PANEANIMATE`; outputs `paneanimationid`, `paneanimationobject`, `paneanimationreport` |
  ```
  and in §4b (after line 64) add: "An animation block returns at START. Its condition is polled after
  the exchange, so the block's outputs describe the start, not the stop; the stop is read from
  `env[<blockid> + 'animation']`. See `ANIMATION-BLOCKS.md`."
  (b) `docs/DOMQUERY-COMMANDS.md` §11 — after the `MODALFORM` row (line 186) add:
  ```
  | MODALANIMATE | `ID`, `ACTION`, opt `STATUS`, `COMPLETION`, `MOTION`, `DWELL`, `PARENT` | `{ APPLIED, ACTION, PHASE, ANIMATIONID, HOSTID, BACKDROPID, STATUSID, MOTION, DWELL }` |
  | PANEANIMATE | `ID`, `ACTION`, opt `STATUS`, `COMPLETION`, `MOTION`, `DWELL`, `PANELID`, `SPAN` | `{ APPLIED, ACTION, PHASE, ANIMATIONID, PANEID, PANELID, STATUSID, MOTION, DWELL }` |
  ```
  and, after the `CLOSEON` paragraph (line 211-213), add: "`MODALANIMATE` and `PANEANIMATE` are
  **not** domquery commands and are **not** constructions of the `modalform` family: they carry
  `ACTION`, they mutate an existing surface, and their stop path is the only path that displays the
  completion line. Their block types are `modalanimation` and `paneanimation`; property→field map:
  `id`→`ID`, `status`→`STATUS`, `completion`→`COMPLETION`, `motion`→`MOTION`, `dwell`→`DWELL`,
  `parent`→`PARENT` (modal), `panel`→`PANELID` and `span`→`SPAN` (pane). `ACTION` is written by the
  compiler, never by the caller."
  (c) `docs/BLOCK-DISCIPLINE.md` — add the two types to the §1 scope list (line 12-13) and two
  sections after §3.8: **§3.9 `modalanimation`** and **§3.10 `paneanimation`**, each stating:
  declarative (no behaviour), the four properties, that the compiler owns the poll and the stop, that
  the block body rule ("no DOM, no scheduler") still binds the *caller's* `condition.fn` (a predicate,
  not a body), and the two errors a declaration can raise.
  (d) `docs/framework-dev-ref.md` — add both types to the F-3 union (lines 264-268) and two table rows
  after the `asciilayout` row (line 304), each of the shape used there
  (`builder | behaviour signature | notes`), and add `MODALANIMATE`/`PANEANIMATE` to the F-4
  vocabulary paragraph, and one sentence in F-6 stating that a construction block's compiler may
  perform more than one exchange over the life of a block (start, then stop) while the block's own
  promise settles at the first.
  (e) `docs/README.md` — add to the table (after line 19):
  `| \`ANIMATION-BLOCKS.md\` | \`modalanimation\` and \`paneanimation\`: the line object, the polled condition, the stop and the motion model |`.
* **AFFECTED FILES.** the five documents.
* **AFFECTED SECTIONS.** as cited by line.
* **RELEVANT TERMS.** block type, construction, message, property→field map, action.
* **ACCEPTANCE CRITERIA.** AC6, AC17.

---

### P12 — The dev-ref `loader` row is corrected in the same edit (I2)

* **PROBLEM.** The row that the new documentation would cite as the poll precedent describes a
  different block.
* **RATIONALE.** A restated declaration must equal the declaration; the row is false against
  `js/factory/blockcompilers.js:365-476` and against `docs/BLOCK-DISCIPLINE.md:60-76`.
* **INTENDED CHANGE.** `FROM:` the row body
  `| \`loader\` | \`compilers.loader\` → \`compileloaderblock\` (in \`js/factory/blockcompilers.js\`) | (no behaviour; uses \`src\`) | source loading; see BLOCK-DISCIPLINE §3.7 |`
  `TO:`
  `| \`loader\` | \`compilers.loader\` → \`compileloaderblock\` (in \`js/factory/blockcompilers.js\`) | \`(properties, state) -> boolean | Promise<boolean>\` | polling fix-point: truthy polls again after \`interval\`, falsy releases; \`timeout\` bounds the poll; \`markup\` is the overlay it shows and hides. See BLOCK-DISCIPLINE §3.7 |`
* **AFFECTED FILES.** `docs/framework-dev-ref.md` (line 297).
* **AFFECTED SECTIONS.** F-3 table.
* **RELEVANT TERMS.** loader, poll, interval, timeout, markup.
* **ACCEPTANCE CRITERIA.** AC6.

---

### P13 — The pane construction joins the relayout trigger table; the modal does not

* **PROBLEM.** C16: a construction that changes the panel's flow schedules no pass, so an animated
  pane lands outside the panel's arrangement until something else triggers a pass.
* **RATIONALE.** `PANEBUILD` and `MODALFORM` are both in the table; the pane is a flex row and the
  modal is a fixed overlay. The pane must be fitted; the overlay must not be re-laid out (its
  geometry is `position:fixed; inset:0`, and a pass that acts on it would fight the motion writes).
* **INTENDED CHANGE.** `FROM:` the frozen table
  `  PANELBUILD: 1, PANEBUILD: 1, MODALFORM: 1,` (line 9)
  `TO:`
  `  PANELBUILD: 1, PANEBUILD: 1, MODALFORM: 1, PANEANIMATE: 1,`
  and a comment line beneath the table:
  `// MODALANIMATE is deliberately absent: a fixed overlay is not a layout row, and a pass that`
  `// rewrites its style would race the enter/exit transition.`
* **AFFECTED FILES.** `js/actors/renderactorrelayout.js`.
* **AFFECTED SECTIONS.** `RELAYOUTTRIGGERTYPES` (4-14).
* **RELEVANT TERMS.** relayout, trigger, pass, overlay.
* **ACCEPTANCE CRITERIA.** AC16.

---

### P14 — The SVG input and the closed motion vocabulary (parameterised, one clock, one worked example)

* **PROBLEM.** P7 defines a clock and a per-frame write but no vocabulary: there is no way to say
  "roll this", no parameterisation, and nothing a declaration can be refused against. A block whose
  only vocabulary is "write your own SMIL" is the same block with the work moved into the pipeline,
  and it cannot refuse a malformed animation, cannot honour reduced motion for it, and cannot stop it
  other than by destroying the element.
* **STATUS UNDER P18.** The eight kinds are the *shorthand* form of P18's timeline: `spin`, `roll`,
  `translate`, `dash` and `fade` desugar into two-state timelines, while `pulse`, `colour` and `frames`
  stay native frame functions because their value is a function of time rather than an interpolation.
  The tables below remain the definition of what each kind writes; P18 adds states and routes around
  them, and never changes what a kind means.
* **RATIONALE.** Three facts of the tree make a closed vocabulary of **frame functions** the cheap
  form. First, a handler owns attribute writes: the container handlers set position, display, flex,
  z-index and attributes directly (`CONTAINERAPPLYBOX`, `js/actors/renderactorhandlercontainers.js:224-239`;
  `HOST.setAttribute('aria-hidden', …)`, `:545`), so writing `transform` on an SVG node is the same
  kind of act, not a new channel. Second, the graphic's elements are identified once, at START, by ids the handler assigns, and every
  write after that resolves through `document.getElementById` — the accessor the tree's handlers
  already use (C21) — while a compiler that needs structure asks RENDERACTOR for **records**
  (`ELEMENTCENSUS` with `CHILDREN: true`, consumer `js/factory/blockcompilersascii.js:39-54`). No
  selector and no element ever crosses an actor boundary. Third, C23 fixes the engine: JS evaluates,
  CSS only carries the value of the frame. A vocabulary is therefore a frozen table of pure functions
  `(GRAPHIC, ROOT, PARAMS, K, ELAPSED) -> writes`, evaluated by P7's loop — a closed set, each entry
  decidable by reading, none of them a declaration handed to the browser to animate.
* **INTENDED CHANGE.**
  (a) **New file** `js/factory/motionvocabulary.js` providing:
  `MOTIONKINDS`, `MOTIONFRAMES`, `MOTIONDEFAULTS`, `motionkind`, `motionparams`, `motionframe`.
  `MOTIONKINDS` is frozen and reads
  `{ ROLL: 'roll', SPIN: 'spin', TRANSLATE: 'translate', DASH: 'dash', PULSE: 'pulse', FADE: 'fade', COLOUR: 'colour', FRAMES: 'frames' }`.
  `MOTIONFRAMES` is frozen and maps each kind name to its frame function — the table is the closed
  vocabulary, and a kind with no entry cannot be selected:
  `{ roll: fnroll, spin: fnspin, translate: fntranslate, dash: fndash, pulse: fnpulse, fade: fnfade, colour: fncolour, frames: fnframes }`.
  `MOTIONDEFAULTS` is frozen and reads
  `{ DURATION: 1600, CADENCE: 16, FRAMECADENCE: 80, DISTANCE: 96, OPACITY: '0.55', EASING: 'ease-out', LOOP: true }`.
  `motionkind(PROPS, ID)` refuses at **compile time** with
  `[ANIMATION] unknown motion.kind: <value>` (the value is echoed), and refuses a kind whose
  parameters are absent with `[ANIMATION] motion.kind "<kind>" requires <field>`.
  `motionparams(PROPS)` returns the resolved parameter record.
  `motionframe(KIND)` returns `MOTIONFRAMES[KIND]`; a kind absent from the table raises
  `[ANIMATION] unknown motion.kind: <value>`. Every frame function has the signature
  `(GRAPHICEL, ROOTEL, PARAMS, K, ELAPSED)` — two **elements** the handler already holds, never a
  selector string — and returns `{ wrote: [<attribute names>] }`, so the surface record can report what
  the last frame touched.
  (b) **The motion root, by id.** At START the handler walks the graphic's elements in document order
  (`GRAPHICEL.getElementsByTagName('*')`), gives every element that has no id a deterministic one —
  `ID + '-g' + index` — keeps an id the caller already set, and reads `getAttribute('data-motion')` on
  each. The root is the first element whose marker is a `MOTIONKINDS` member; with no marker it is the
  graphic's own first element child. The chosen id and kind are recorded and returned (`motionroot:
  ID + '-g3'`, `motionkind: 'roll'`), so nothing downstream repeats the walk. From the first tick onward
  the root is resolved with `document.getElementById(ROOTID)` — the accessor the tree's handlers
  already use (`requireelement`, `js/actors/renderactorhandlerio.js:1-5`) — and never by a selector. A
  marker whose value is not a `MOTIONKINDS` member is refused with
  `[ANIMATION] unknown data-motion value: <value>`; a graphic with no element children is refused with
  `[ANIMATION] motion root absent in block "<ID>"`. The marker attribute is left on the element (inert,
  and it documents the surface).
  (c) **The kind table** — each kind is one frame function `(GRAPHICEL, ROOTEL, PARAMS, K, ELAPSED)`
  that writes attributes on the SVG for that frame; nothing is appended to the markup. `K` is the phase,
  `loop` ⇒ `(ELAPSED / duration) mod 1` and otherwise `min(1, ELAPSED / duration)`. `<ox> <oy>` is the
  rotation origin (`params.origin`, else the root's `cx`/`cy`, else its first element child's `cx`/`cy`,
  else `0 0`); `<r>` is `params.radius` else the root's `r`; `<c>` is the circumference `2πr`;
  transforms are written with `setAttribute('transform', …)` — the SVG attribute, never a CSS
  `transform`:

  | kind | what the frame writes | formula | parameters (defaults) | refused when |
  |---|---|---|---|---|
  | `roll` | `transform` on the root: `translate(<tx> 0) rotate(<deg> <ox> <oy>)` | `tx = distance·K` (`pingpong` ⇒ `distance·(1−|2K−1|)`); `deg = 360·tx/c` | `distance` (96), `duration` (1600 ms), `radius`, `origin`, `pingpong` (false), `loop` (true) | no resolvable `r` |
  | `spin` | `transform="rotate(<deg> <ox> <oy>)"` — one attribute per hand when `hands` is given | `deg = 360·K`; with `basis` and `hands` (P17): `deg = 360·BASIS(ELAPSED, hand.period, basis) + offset` | `duration`, `origin`, `loop` (true), `basis` ('elapsed'), `hands` (none) | origin unresolvable in a multi-root SVG; `hands` with any other kind |
  | `translate` | `transform="translate(<tx> 0)"` | `tx = distance·K` (`pingpong` ⇒ `distance·(1−|2K−1|)`) | `distance`, `duration`, `pingpong` (false), `loop` (true) | — |
  | `dash` | `stroke-dasharray` set once at the first tick, then `stroke-dashoffset` | `dashoffset = −c·K` | `dash`, `gap`, `radius`, `duration`, `loop` (true) | no resolvable `r` |
  | `pulse` | `opacity` on the root | `opacity = 1 − (1 − <opacity>)·(0.5 − 0.5·cos(2πK))` | `duration`, `opacity` ('0.55'), `loop` (true) | — |
  | `fade` | `opacity` on the root | `opacity = 1 − K` (one-shot; STOP overwrites it) | `duration`, `loop` (false) | — |
  | `colour` | `fill` (or `params.property`) on every `[data-motion-cell]` | `step = floor(ELAPSED / framecadence) mod ROWS`; cell `j` takes `palette[matrix[step][j]]` | `palette` (colour strings), `matrix` (array of index rows), `framecadence` (80 ms), `property` ('fill') | `palette` absent or empty |
  | `frames` | `-graphic`'s `innerHTML` | `step = floor(ELAPSED / framecadence) mod length`; writes `svgs[step]` | `svgs` (markup strings), `framecadence` (80 ms), `loop` (true) | `svgs` absent, not an array, or empty |

  `roll`'s angle is **computed per frame, not guessed**: with `distance` = 96 px and `r` = 8 the
  circumference is `2πr = 50.2655` px, so the angle per pixel is `360 / 50.2655 = 7.16197` degrees and
  the loop total is `360 · 96 / 50.2655 = 687.5494°`, i.e. `1.90986` turns, at `343.7747` deg/s over
  2 s (all computed in this pass). A rotation that does not satisfy that relation is a ball that
  skids; the formula is the whole point of the kind, and it is a subtraction the frame function does
  every frame rather than a number anyone types.
  (d) **The status surface** (revising P6): `-status` holds `-graphic` and `-text`. START writes
  `motion.svg` into `-graphic` **verbatim** (no rewriting: the SVG the caller authored is the SVG the
  browser gets), or frame 0 of `motion.svgs`, or nothing when neither is given, and writes the status
  line's `html` into `-text`. The graphic's elements are then ided and the root chosen by the walk of
  P14(b); from then on the frame function receives the two elements — graphic and root, each resolved
  with `document.getElementById` — and the reply carries `motionroot` and `motionkind`. STOP clears the
  chain, empties `-graphic`, and writes the completion line's `html` into `-text`; emptying is what
  guarantees no frame can be written after the stop even if a queued callback still fires. `-graphic`
  carries `aria-hidden="true"`; the announcement region is `-status` (`role`, `aria-live` from the line
  object), so the picture is never announced twice.
  (e) **One clock, a `setTimeout` chain.** The vocabulary starts no timer of its own. Every kind —
  continuous or discrete — is a function of the single elapsed clock P7's chain carries, and the
  discrete kinds quantise that clock: `STEP = Math.floor(ELAPSED / FRAMECADENCE)`. There is no
  `requestAnimationFrame`, no `setInterval` and no second scheduler in this construct: one `TIMERID`
  per surface, re-armed by each tick, `clearTimeout` at STOP, and a tick that finds
  `document.getElementById(GRAPHICID)` null clears its own handle (C22). Because the chain can be
  late — a background tab clamps it to about one tick per second — every kind computes its phase from
  `ELAPSED`, never from how many ticks happened, and `loop: true` (the default for the six continuous
  kinds) wraps the phase with `K = (ELAPSED / DURATION) mod 1` so a loader rolls for as long as the
  condition holds. `fade` defaults to `loop: false` and ends at the target; that is the only
  difference between a looping animation and a one-shot one.
  (f) **Reduced motion.** When `ANIMATIONREDUCED()` is true P7 starts no loop and the vocabulary is
  evaluated exactly once at `K = 0`: the graphic shows the caller's SVG (or frame 0) and stays. There
  is nothing to pause, because nothing was ever scheduled.
  (g) **Worked example — the rolling circle.** The declaration:
  ```js
  makeblock('roll', 'paneanimation', null, {
    inputs: [],
    outputs: { paneanimationid: 'string', paneanimationobject: 'object', paneanimationreport: 'object',
               startroll: 'function' },
    command: { properties: {
      id: 'roll', startname: 'startroll', panel: 'astropanel',
      status:     { html: '<span>rolling the die…</span>' },
      completion: { html: '<span>ready</span>' },
      motion: { kind: 'roll', distance: 96, duration: 2000, radius: 8,
                svg: '<svg viewBox="0 0 120 40" role="presentation">' +
                     '<line x1="0" y1="32" x2="120" y2="32" stroke="currentColor" stroke-width="2" opacity="0.3"/>' +
                     '<g data-motion="roll"><circle cx="12" cy="24" r="8" fill="currentColor"/>' +
                     '<circle cx="12" cy="16" r="2" fill="#00000055"/></g>' +
                     '</svg>' },
      condition: { inputs: ['oracleresult'], fn: function (properties, state) { return state.oracleresult === undefined; } }
    } })
  ```
  `-graphic` receives the caller's SVG **unchanged**; the chain then writes exactly one attribute on
  the marked `<g>` per tick. At `cadence` 16 ms that is 125 ticks per 2000 ms loop — 0.768 px and
  5.5004° nominal per tick; the phase comes from `ELAPSED`, so a late tick simply steps further.
  Sample frames (`r` = 8, `distance` = 96, `duration` = 2000 ms, `pingpong` off, `loop` on):

  | t | `K = (t / 2000) mod 1` | `tx` | `deg = 360·tx/c` | attribute written |
  |---|---|---|---|---|
  | 0 ms | 0.0000 | 0.0000 | 0.0000 | `transform="translate(0 0) rotate(0 12 24)"` |
  | 16 ms | 0.0080 | 0.7680 | 5.5004 | `transform="translate(0.768 0) rotate(5.5004 12 24)"` |
  | 1000 ms | 0.5000 | 48.0000 | 343.7747 | `transform="translate(48 0) rotate(343.7747 12 24)"` |
  | 1984 ms | 0.9920 | 95.2320 | 682.0490 | `transform="translate(95.232 0) rotate(682.049 12 24)"` |
  | 2500 ms | 0.2500 | 24.0000 | 171.8873 | `transform="translate(24 0) rotate(171.8873 12 24)"` |

  Two facts make this a *rolling* circle rather than a sliding one, and both must be stated in the
  doc because neither is implied by the code: (1) the marked group carries a rim dot, because the
  rotation of a rotationally symmetric circle about its own centre is invisible — the vocabulary
  cannot author that reference, so `roll` refuses a root whose geometry it cannot rotate visibly only
  by documenting the requirement; (2) the two motions are one attribute composed in the order
  `translate` then `rotate`, with the rotation pivot in the element's own coordinates, so the mark
  turns about its contact point and travels with it instead of spinning in the air. A single
  `transform` attribute is why there is no `additive` question here: composition is explicit, in the
  order the string writes it.
  (h) **What the vocabulary deliberately does not do.** It does not author artwork, does not change
  geometry, does not morph between shapes, and does not read env — a value that must come from a
  condition input goes through `colour`'s `palette`/`matrix`, which the handler supplies from the
  message, or through `frames`.
* **AFFECTED FILES.** `js/factory/motionvocabulary.js` (new); `js/actors/renderactorhandleranimation.js`
  (evaluates the frame function on P7's clock and builds the three-part status surface);
  `js/bootloader.js` (row + its `provides`); `docs/ANIMATION-BLOCKS.md` §5;
  `docs/PIPELINE-AUTHORING.md` (P11(a) gains the kind vocabulary pointer).
* **AFFECTED SECTIONS.** the new file whole; `ANIMATIONFRAME`'s `ONFRAME` hook and the START/STOP
  branches of both handlers; the doc's §5.
* **RELEVANT TERMS.** motion kind, frame function, marker, motion root, graphic element, phase,
  cadence step, palette, matrix, no-slip relation, rotation origin, reduced motion.
* **ACCEPTANCE CRITERIA.** AC18, AC19, AC20, AC21, AC22, AC23, AC27.

---

### P15 — `animationupdate`: retarget a live surface (condition, lines, motion) without rebuilding it

* **PROBLEM.** R13. A surface that exists cannot change its condition or its status line: the only
  route today is to declare a second animation block with a new id, which builds a second surface,
  starts a second poll, and leaves the first one running until its condition falls. The object the
  first block produced is therefore a handle nobody can use.
* **RATIONALE.** ACTION is the precedented discriminator on one message (`LOADINGINDICATOR`
  `SHOW`/`HIDE`, `js/actors/renderactorhandlerio.js:205-228`), the handler already knows how to mutate a
  built surface (`-text`, `-graphic`), and the record in env is exactly the live state a patch needs.
  One block, one exchange, no second poll — and because the poll reads its predicate from the record
  (P4), a condition change needs no restart at all.
* **INTENDED CHANGE.** `FROM:` no type. `TO:` a third block type in the same compiler file:
  ```js
  registerblockcompilerextension('blocktypes', 'animationupdate', 'animationupdate');
  registerblockcompilerextension('compilers', 'animationupdate', compileanimationupdateblock);
  ```
  Properties (`command.properties`): `id` (required, the live surface's block id) and **any** of
  `condition`, `status`, `completion`, `motion`, `interval`, `timeout`, `dwell` — each resolved by
  `CONTAINERRESOLVEPROPERTY`, each optional, each replacing only what it names.
  Compiler, ordered:
  1. `TARGET = ENV[String(ID) + 'animation']`; absent ⇒ throw
     `[ANIMATION] update target absent: <id>` with `err.diagnostic.KIND = 'animation-update'`;
  2. no patchable key present ⇒ `[ANIMATION] update requires at least one of condition, status,
     completion, motion, interval, timeout, dwell`;
  3. `TYPE = TARGET.kind === 'modal' ? 'MODALANIMATE' : 'PANEANIMATE'`;
  4. one `ANIMATIONSEND(TYPE, ID, PROPS-with-ACTION-'UPDATE', SIG, ENV)`;
  5. patch the record through `ANIMATIONWRITERECORD`: `condition` (inputs **and** fn), `interval`,
     `timeout`, `dwell`, `lines.*`, `motion` as supplied; `TARGET.revision += 1`; `TARGET.updatedat =
     Date.now()`;
  6. return `{ animationupdateid, animationupdateobject, animationupdatereport }` where the report is
     `{ id, revision, changed: [<keys actually patched>], phase, at }`.
  Handler, `ACTION:'UPDATE'` on either type:
  * `STATUS` ⇒ rewrite `-text` (`ANIMATIONLINE(STATUS)`) and re-apply the line's `role`/`aria-live`/
    `aria-atomic`; `COMPLETION` ⇒ replace the stored completion line only (it is not displayed until
    STOP);
  * `MOTION` ⇒ `clearTimeout(TIMERID)`, rewrite `-graphic` with the new SVG or frame 0, re-walk the
    ids (P14(b)), and restart the chain at `K = 0` with `startedat` reset — a new picture is a new
    animation, and pretending to carry the old phase across a different picture is a lie the numbers
    would contradict;
  * reply: the START-shaped object with `REVISION` and `PHASE`.
  `interval`, `timeout` and `dwell` never reach the handler: they belong to the compiler's poll and the
  modal's dwell timer, and they are patched into the record only.
* **AFFECTED FILES.** `js/factory/blockcompilersanimation.js` (the new compiler); the handler file
  (the `UPDATE` branch of both handlers); `docs/ANIMATION-BLOCKS.md` §1 and §9 (E8);
  `docs/PIPELINE-AUTHORING.md` §3 (the third row); `docs/framework-dev-ref.md` F-3.
* **AFFECTED SECTIONS.** the compiler file's registrations and `ANIMATIONUPDATE`; both handlers'
  `ACTION` branches.
* **RELEVANT TERMS.** retarget, patch, revision, live record, update target, ACTION.
* **ACCEPTANCE CRITERIA.** AC31, AC32, AC33.

---

### P16 — The starter: `start(options)`, returned under `startname`

* **PROBLEM.** R14. The object cannot start anything, and a block that always starts cannot be held:
  a pipeline that wants the surface drawn now and the run begun later — after an API call, on a click,
  when a variable it will read reaches a value — has no callable to invoke. Drawing and starting are two
  acts and the current design fuses them.
* **RATIONALE.** The compiler already holds `ENV` and `sendandawait`, so the starter is a one-function
  effect with no new machinery; a function-valued env binding is precedented (a stage's `control.fn`, a
  block's behaviour, a registered listener), and an `io` block is the sanctioned effect position for
  calling one — it receives `env` and may perform an impure op. The starter and `animationupdate` (P15)
  share one implementation, `ANIMATIONAPPLY(ID, ENV, OPTIONS, KIND-OF-CALL)`, so there is still exactly
  one owner of "change this surface".
* **INTENDED CHANGE.** `ANIMATIONSTART` (P4) defines and returns
  ```
  STARTER(OPTIONS) -> Promise<ANIMATION OBJECT>
  ```
  Argument handling, in order:
  1. `OPTIONS` is a **function** ⇒ treated as
     `{ condition: { inputs: RECORD.condition.inputs, fn: OPTIONS } }` — the "execute the function with
     an fn" form: the caller supplies only a new predicate;
  2. `OPTIONS` absent, `null` or `{}` ⇒ nothing patched; a plain (re)start with the record's parameters;
  3. `OPTIONS` an object ⇒ any subset of `condition`, `status`, `completion`, `motion`, `interval`,
     `timeout`, `dwell`, plus `restart: boolean`; the same resolvers and the same refusal strings as the
     declaration (P2/P3), so an update cannot introduce a value a declaration could not.
  Dispatch — one message per call, chosen by what the patch implies:
  * a patch that touches only `condition`, `interval`, `timeout`, `dwell`, or the *completion* line ⇒
    `ACTION:'UPDATE'` (the picture and the phase survive; the tick reads the new predicate next tick);
  * `motion`, `restart: true`, or a start from `idle`/`stopped` ⇒ `ACTION:'START'` (the chain restarts at
    `K = 0`, `startedat` resets);
  * either way the compiler then patches the record through `ANIMATIONWRITERECORD`, with `runs += 1`,
    `polls = 0`, `phase = 'run'` for a start, `revision += 1` for a patch, and resolves with the object.
  A start from `stopped` re-runs the same surface: the status line is written back into `-text`, the
  completion text is cleared from the display, and the chain begins at `K = 0` — one surface, many runs,
  no new DOM.
  The surface is gone (`document.getElementById(SURFACE) === null` inside the handler ⇒ `SKIPPED`): the
  starter resolves `{ ...object, phase: 'absent', termination: 'ABSENT' }`, clears any handle it holds,
  builds nothing, and stays callable in case a new surface with the same id is built later.
  **Call position.** The starter sends a message and arms timers, so it is called from an effect
  position only: an `io` block (`function (inputs, env) { return inputs.startgate({ … }); }`) or an actor
  handler. A `fn` block must not call it — purity is not enforceable there by the analyser, so it is a
  stated rule and the documentation's only call sites are `io` blocks (E9) and handlers.
* **AFFECTED FILES.** `js/factory/blockcompilersanimation.js` (`STARTER`, `ANIMATIONAPPLY`); the two
  handlers (they already answer `START`/`UPDATE`; no new branch); `docs/ANIMATION-BLOCKS.md` §1 and §9
  (E9); `docs/BLOCK-DISCIPLINE.md` (the effect-position rule for a returned function).
* **AFFECTED SECTIONS.** `ANIMATIONSTART`, `ANIMATIONAPPLY`.
* **RELEVANT TERMS.** starter, startname, start, run, idle, effect position, dispatch.
* **ACCEPTANCE CRITERIA.** AC34, AC35, AC36, AC37.

---

### P17 — The clock benchmark: the vocabulary must express absolute time

* **PROBLEM.** The benchmark named as the test of this proposal: an analogue clock — three hands, three
  periods (60 s, 3 600 s, 43 200 s), positions taken from the wall clock rather than from when the block
  ran. The vocabulary as it stands cannot express it, on three counts:
  1. **every kind derives `K` from `ELAPSED`** (P14(e)), so a clock started at 10:08:29 would sit at
     12:00:00 and sweep from there — the phase origin is wrong, not the drawing;
  2. **one kind writes one attribute on the motion root** (P14(c)), so three hands moving at different
     angular velocities are not reachable at all;
  3. **`frames` cannot stand in**: quantised to one frame per second the hour hand needs 43 200 frames
     per revolution, and precomputed at 16 ms the second hand needs 3 750 — a clock has no frame table.
* **RATIONALE.** Keep the vocabulary closed by **parameterising** it rather than growing it: the phase
  origin becomes a parameter every rotation kind understands, and a rotation may carry several hands.
  Both are still one function writing the attributes it names, with no selector engine and no keyframes,
  driven by the same chain — and the refusal set stays finite.
* **INTENDED CHANGE.**
  (a) **`basis`** — added to the parameter set of the kinds that derive a phase: `'elapsed'` (default) or
  `'wallclock'`. *(Superseded by P19: `basis` becomes the timeline's `clock`, where `'wallclock'` is
  spelled `clock: 'time'` and a calendar instant is its own `clock: 'date'`. This paragraph is kept
  because `hands` still accept `period`, and the desugaring below is what P19(g) relies on.)*
  ```
  BASIS(ELAPSED, PERIOD, NAME) = NAME === 'wallclock'
      ? (Date.now() % PERIOD) / PERIOD
      : (ELAPSED / PERIOD) % 1
  ```
  `K = BASIS(...)`; `loop` is unaffected (a wall-clock phase is already bounded by its period). An
  unknown value refuses `[ANIMATION] motion.basis must be 'elapsed' or 'wallclock'`.
  (b) **`hands`** — `spin`, and only `spin`, accepts
  `hands: [ { id | index, period, offset?, tick? } ]`. The start-up id walk (P14(b)) resolves each hand to
  an element id it records, and every tick writes one attribute per hand:
  ```
  deg  = 360 * BASIS(ELAPSED, hand.period, basis) + (hand.offset || 0)
  deg  = hand.tick ? 6 * Math.floor(BASIS(ELAPSED, hand.period, basis) * 60) : deg
  attr = 'rotate(' + deg.toFixed(3) + ' <ox> <oy>)'
  ```
  A hand whose degree has not changed since its last write is **not written again**: `fnspin` keeps the
  last quantised degree per hand, so `tick: true` at a 50 ms cadence costs three attribute writes per
  second, not sixty — and the step lands within 50 ms of the true second instead of lagging a whole
  cadence.
  Refusals: `[ANIMATION] motion.hands requires an array of { id | index, period }`,
  `[ANIMATION] motion.hands refers to absent element <n>`, `[ANIMATION] motion.hands allowed only for
  kind "spin"`. Absent `hands`, `spin` behaves exactly as P14(c) says — the root sweeps once per
  `duration`.
  (c) **The declaration** (a working clock, no condition of its own: it runs until something stops it):
  ```js
  var clock = makeblock('clock', 'paneanimation', null, {
    inputs: [],
    outputs: { paneanimationid: 'string', paneanimationobject: 'object',
               paneanimationreport: 'object', startclock: 'function' },
    command: { properties: {
      id: 'clock',
      startname: 'startclock',
      panel: 'astropanel',
      status:     { html: '<span>clock</span>' },
      completion: { html: '<span>clock stopped</span>' },
      motion: {
        kind: 'spin', basis: 'wallclock', cadence: 1000, duration: 60000,
        hands: [ { index: 0, period: 60000,    tick: true },
                 { index: 1, period: 3600000,  tick: false },
                 { index: 2, period: 43200000, tick: false } ],
        svg: '<svg viewBox="0 0 100 100" role="img" aria-label="clock">' +
             '<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2" opacity="0.4"/>' +
             '<g data-motion="spin"><line x1="50" y1="50" x2="50" y2="22" stroke="currentColor" stroke-width="1"/></g>' +
             '<g data-motion="spin"><line x1="50" y1="50" x2="50" y2="16" stroke="currentColor" stroke-width="2"/></g>' +
             '<g data-motion="spin"><line x1="50" y1="50" x2="50" y2="28" stroke="currentColor" stroke-width="3"/></g>' +
             '</svg>'
      },
      condition: { inputs: [], fn: function () { return true; } },
      interval: 1000
    } }
  });
  ```
  (d) **Numbers**, computed in this pass, `r` and `ox`/`oy` at the centre (50, 50):

  | hand | period | °/s | °/tick @1000 ms | °/tick @16 ms | frames needed | verdict |
  |---|---|---|---|---|---|---|
  | second | 60 000 | 6.000000 | 6.000000 | 0.096000 | 60 (ticking) / 3 750 (16 ms) | `frames` unusable at 16 ms |
  | minute | 3 600 000 | 0.100000 | 0.100000 | 0.001600 | 3 600 / 225 000 | `frames` absurd |
  | hour | 43 200 000 | 0.008333 | 0.008333 | 0.00013333 | 43 200 / 2 700 000 | `frames` impossible |

  Sample, `basis: 'wallclock'`, at 10:08:30.000 (`now = 36 510 000`): second `180.0000°`, minute
  `51.0000°`, hour `304.250000°`; the same three values fall out of `(now % period) / period` for all
  three periods, which is the whole point of the basis. Cadence choice at 3 writes per tick: 1000 ms ⇒
  3 writes/s (a ticking clock), 16 ms ⇒ 187.5 writes/s (a sweeping clock, invisible on a 1-px hand).
  (e) **Reduced motion, honestly.** A stopped clock is a *wrong* clock, so the usual "no chain, one
  frame" rule cannot apply: under `prefers-reduced-motion` the chain still runs, `basis` is still
  wall-clock, and every hand is written with `tick: true` regardless of its declaration — the time stays
  true and the motion becomes a once-per-second step. For a clock that is decorative rather than
  informative, C19's stop control is the mechanism and `tick: true` is not needed.
* **AFFECTED FILES.** `js/factory/motionvocabulary.js` (`BASIS`, the `spin` hand table);
  `js/actors/renderactorhandleranimation.js` (the per-hand write, the walk's hand resolution);
  `js/factory/blockcompilersanimation.js` (the `basis`/`hands` gates); `docs/ANIMATION-BLOCKS.md` §5 and
  §9 (E10); `docs/DOMQUERY-COMMANDS.md` §11 (the param list on the `spin` row).
* **AFFECTED SECTIONS.** `MOTIONKINDS.spin`, `MOTIONDEFAULTS`, `ANIMATIONFRAME`.
* **RELEVANT TERMS.** basis, wall clock, hand, period, tick, quantise.
* **ACCEPTANCE CRITERIA.** AC38, AC39, AC40.

---

### P18 — Time and interpolation: the timeline form, and the command vocabulary

* **PROBLEM.** R15/R16. The language can describe a *procedure* (a kind, a period, a phase) but not a
  *pose at a moment*: "at 3 000 ms the hand is at 90°" is not sayable, and neither is "between those two
  moments, rotate and nothing else". Every richer animation — a loading clock, a spinner with a snap, a
  progress clock that steps — has to be invented as a new kind, which is exactly the growth the closed
  vocabulary exists to prevent.
* **RATIONALE.** Two ideas, both from the vocabulary's own material: (i) a **time** is a first-class
  field — a state may be placed at `at` (absolute ms) or `interval` (ms after the previous state);
  (ii) a **transition** is a *command*, not an assumption — a gap interpolates only the commands it
  names, and an unnamed command holds and then snaps. Because the transition speaks the same six
  commands the poses do, there is one vocabulary and one writer, and the eight kinds become shorthand
  over the same machinery (five desugar; three stay native because their value is a function of time
  rather than an interpolation).
* **INTENDED CHANGE.**
  (a) **The command vocabulary** — closed, seven entries. A pose is a list of these; the tick writes what
  they name, exactly as P14(c) does today.
  ```
  COMMAND ::= { command: 'ROTATE'   , degrees, origin, target? }
            | { command: 'TRANSLATE', x, y, target? }
            | { command: 'OPACITY'  , value, target? }
            | { command: 'DASH'     , offset, dash?, gap?, target? }
            | { command: 'FILL'     , value, cell? }
            | { command: 'FRAMES'   , svgs, every?, loop?, offset?, target? }   // `FRAME` + svg ≡ FRAMES [svg]
  ```
  `target` is the element the command writes, resolved once by the start-up walk (P14(b)) and defaulting
  to the motion root; a target that names no element refuses with
  `[ANIMATION] command target absent: <id>`. Two commands of the same name may appear in one pose when
  their targets differ — that is how one state drives several hands at once.

  | command | writes | interpolable | refused when |
  |---|---|---|---|
  | `ROTATE` | `transform="rotate(<deg> <ox> <oy>)"` (composed after TRANSLATE) | yes, `degrees` | `origin` unresolvable in a multi-root SVG |
  | `TRANSLATE` | `transform="translate(<x> <y>)"` (composed before ROTATE) | yes, `x`, `y` | — |
  | `OPACITY` | `opacity` on the root | yes, `value` | value outside 0–1 |
  | `DASH` | `stroke-dasharray` once, then `stroke-dashoffset` | yes, `offset` | `offset` not numeric |
  | `FILL` | `fill` on the `[data-motion-cell]` named | no (colour is not lerped here) | cell absent |
  | `FRAME` | `-graphic.innerHTML = svg` | no (a frame is a picture, not a number) | `svg` not a string |
  | `FRAMES` | the visible frame of a parsed flipbook, into `target` (P20) | no (a flipbook is discrete) | `svgs` not an array of ≥2 strings; `every` not a positive integer; `offset` ≥ `svgs.length` |
  (b) **The timeline** — a list of states, and the gaps between them:
  ```
  TIMELINE ::= { clock?: 'elapsed' | 'time' | 'date', duration?: ms, loop?: boolean,
                 start?: { at?, after?, when?, once? },          // P19(b)
                 states: [ { at?: ms | stamp, interval?: ms, pose: [COMMAND, …],
                             interpolate?: [ { command: <name>, easing? } … ] | 'all' }, … ] }
  ```
  1. exactly one of `at` / `interval` per state; `at` defaults to `0` on the first state;
  2. `at` strictly increasing; `interval` a positive integer; the absolute times are the running sum;
  3. `duration` defaults to the last state's absolute time and must not be smaller;
  4. `interpolate` on state *A* governs the gap *A→B*; omitted means **hold** — the source values stay
     until *B*'s time, then snap;
  5. a route may name only a command present in **both** poses, with identical non-numeric fields
     (`origin`, `cell`, `dash`/`gap`) — otherwise the transition is not well defined;
  6. `easing` is the closed set of `ANIMATIONEASE` (`linear`, `ease-out`, `ease-in-out`), default
     `linear`; `interpolate: 'all'` is shorthand for every routable command with `linear`;
  7. **a timeline's `duration` is its period.** Elements that share a period share a timeline; elements
     with different periods get one timeline each (a `hands` entry may carry its own `timeline` instead
     of `period`+`tick`), because a single shared timeline can only wrap on one period — which is the
     arithmetic P18(h) works out on the clock, and the reason the 512-state ceiling is not a limitation
     in practice.
  (c) **The tick**, replacing the phase computation inside `ANIMATIONFRAME`:
  ```
  P = PHASE(CLOCK(clock, startedat), DURATION, loop)   // P19(a): supersedes P17(a)'s BASIS; P ∈ [0,1)
  T = P * DURATION
  find A, B  such that A.at <= T <= B.at       // linear scan; at most 512 states
  U = EASE((T - A.at) / (B.at - A.at), route.easing)
  for each command in B.pose:
      value = routed(command) ? LERP(A.pose[command], B.pose[command], U) : A.pose[command]
  write each value that differs from the last written value for that command
  ```
  (d) **The kinds are shorthand.** Five desugar into exactly this, so the two forms cannot disagree:
  | kind | timeline it is |
  |---|---|
  | `spin` | states `[{at:0, pose:[ROTATE 0]}, {at:duration, pose:[ROTATE 360]}]`, `interpolate:'all'`, `loop` |
  | `roll` | `[{at:0, pose:[TRANSLATE 0 0, ROTATE 0]}, {at:duration, pose:[TRANSLATE distance 0, ROTATE 360·distance/c]}]`, `'all'`, `loop` |
  | `translate` | `[{at:0, pose:[TRANSLATE 0 0]}, {at:duration, pose:[TRANSLATE distance 0]}]`, `'all'`, `loop` |
  | `dash` | `[{at:0, pose:[DASH 0]}, {at:duration, pose:[DASH −c]}]`, `'all'`, `loop` |
  | `fade` | `[{at:0, pose:[OPACITY 1]}, {at:duration, pose:[OPACITY 0]}]`, `'all'`, `loop:false` |
  | `pulse`, `colour`, `frames` | **native** — a cosine, a matrix step and a picture swap are functions of time, not interpolations; they remain frame functions of P14(c) and keep their own rows |
  `hands` (P17(b)) likewise: a hand may carry `timeline` instead of `period`+`tick`, and `period`+`tick`
  desugars into a two-state `ROTATE` timeline under `basis:'wallclock'`.

  (e) **Worked example — the loading clock** (the benchmark, as a timeline: a 60-state second hand, a
  sweeping minute hand between its states, and a snap at each second):
  ```js
  motion: {
    basis: 'wallclock', duration: 60000, loop: true, cadence: 50,
    svg: '<svg viewBox="0 0 100 100" role="img" aria-label="clock">' +
         '<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2" opacity="0.4"/>' +
         '<g data-motion="hand" id="clocksecond"><line x1="50" y1="50" x2="50" y2="22" stroke="currentColor"/></g>' +
         '<g data-motion="hand" id="clockminute"><line x1="50" y1="50" x2="50" y2="16" stroke="currentColor" stroke-width="2"/></g>' +
         '</svg>',
    states: (function () {                                  // 60 states, one per second
      var S = [], I;
      for (I = 0; I < 60; I += 1) {
        S.push({ at: I * 1000,
                 pose: [ { command: 'ROTATE', degrees: I * 6, origin: '50 50', target: 'clocksecond' },
                         { command: 'ROTATE', degrees: I * 0.1, origin: '50 50', target: 'clockminute' } ],
                 interpolate: [ { command: 'ROTATE', easing: 'linear' } ] });
      }
      return S;
    }())
  }
  ```
  Numbers, computed in this pass: 60 states × 1 000 ms = 60 000 ms of timeline, 6°/state and 0.1°/state
  (6 °/s and 0.1 °/s), so state 30 sits at 30 000 ms with 180.000° / 3.000°; routed `ROTATE` between
  states 30 and 31 gives 183.000° / 3.050° at `u = 0.5`; the same table with `interpolate` omitted holds
  180.000° until 31 000 ms and then snaps — the difference between a sweep and a tick, expressed twice,
  in the same language, with no new kind and no frame table.
  A four-state spinner is the same shape at another scale: `ROTATE 0/90/180/270` at `interval: 750`,
  duration 3 000 ms, 120 °/s, 1.92° per 16 ms tick, 135° at `t = 1 125`.
  (f) **Cost, stated.** A linear scan of at most 512 states, and a write only when a value changed;
  measured in comparisons: 3 750/s for 60 states at 16 ms cadence, 32 000/s at the 512 ceiling — both
  trivial next to a single style recalculation, which is why no index structure is proposed.
  (g) **Refusals** (compile time, all of them):
  `[ANIMATION] motion.states requires an array of at least two states`,
  `[ANIMATION] motion.states[<n>] declares both at and interval`,
  `[ANIMATION] motion.states[<n>].at must be strictly increasing`,
  `[ANIMATION] motion.states[<n>].interval must be a positive integer`,
  `[ANIMATION] unknown motion command: <value>`,
  `[ANIMATION] motion.states[<n>].interpolate names <command> absent from both states`,
  `[ANIMATION] motion.states[<n>].interpolate requires identical <field>`,
  `[ANIMATION] motion.states exceeds 512 entries`.
  (h) **The clock, both readings — the complete declaration.** This is the benchmark carried all the way
  through, and it is also where the ceiling bites and stops biting:
  ```js
  function STEPS(COUNT, STEPMS) {            // one pose per step, 360/COUNT degrees apart
    var S = [], I;
    for (I = 0; I < COUNT; I += 1) {
      S.push({ at: I * STEPMS,
               pose: [ { command: 'ROTATE', degrees: I * (360 / COUNT), origin: '50 50' } ],
               interpolate: [ { command: 'ROTATE', easing: 'linear' } ] });
    }
    return S;
  }

  var clock = makeblock('clock', 'paneanimation', null, {
    inputs: [],
    outputs: { paneanimationid: 'string', paneanimationobject: 'object',
               paneanimationreport: 'object', startclock: 'function' },
    command: { properties: {
      id: 'clock',
      startname: 'startclock',
      panel: 'astropanel',
      status:     { html: '<span>clock</span>' },
      completion: { html: '<span>clock stopped</span>' },
      motion: {
        kind: 'spin', basis: 'wallclock', cadence: 50,
        hands: [
          { id: 'clocksecond', timeline: { duration: 60000,    loop: true, states: STEPS(60, 1000)    } },
          { id: 'clockminute', timeline: { duration: 3600000,  loop: true, states: STEPS(60, 60000)   } },
          { id: 'clockhour',   timeline: { duration: 43200000, loop: true, states: STEPS(24, 1800000) } }
        ],
        svg: '<svg viewBox="0 0 100 100" role="img" aria-label="clock">' +
             '<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2" opacity="0.4"/>' +
             '<g data-motion="hand" id="clockhour"><line x1="50" y1="50" x2="50" y2="28" stroke="currentColor" stroke-width="3"/></g>' +
             '<g data-motion="hand" id="clockminute"><line x1="50" y1="50" x2="50" y2="16" stroke="currentColor" stroke-width="2"/></g>' +
             '<g data-motion="hand" id="clocksecond"><line x1="50" y1="50" x2="50" y2="12" stroke="currentColor" stroke-width="1"/></g>' +
             '</svg>'
      },
      condition: { inputs: [], fn: function () { return true; } },
      interval: 1000
    } }
  });
  ```
  Three timelines, 60 + 60 + 24 = **144 states**, each wrapping on its own period, each interpolating
  `ROTATE` linearly, each scoped to one hand (so no `target` field is needed). Sample at
  `now = 36 510 000` (10:08:30.000), from `(now % period) / period`:

  | hand | states | step | period | phase | degrees |
  |---|---|---|---|---|---|
  | second | 60 @ 1 000 ms | 6.000° | 60 000 | 0.500000 | **180.0000°** |
  | minute | 60 @ 60 000 ms | 6.000° | 3 600 000 | 0.141667 | **51.0000°** |
  | hour | 24 @ 1 800 000 ms | 15.000° | 43 200 000 | 0.845139 | **304.2500°** |

  And the negative result that justified rule 7 — **one shared timeline cannot carry all three hands**:
  with a single 60 000 ms timeline the hour hand advances 0.008333°/state, reaching 0.4917° at state 59
  and jumping **backwards to 0.0000°** on the wrap; covering twelve hours honestly at one-second states
  needs 43 200 states, which the 512 ceiling refuses. So the clock is expressible, but only as three
  timelines — and the refusal is what says so at compile time instead of leaving a hand that ticks
  backwards at the top of every minute.
  The *loading* clock has no such problem: one period, one timeline, and it is the same declaration with
  a single hand — `duration 1 200 ms` sweeping 300 °/s (4.8° per 16 ms tick, 75 ticks per revolution) or
  `duration 3 000 ms` at 120 °/s (1.92° per tick, 187.5 ticks per revolution).
* **AFFECTED FILES.** `js/factory/motionvocabulary.js` (`MOTIONCOMMANDS`, `MOTIONROUTES`, the state
  validators, the desugaring table); `js/actors/renderactorhandleranimation.js` (the bracket search and
  the per-command write, replacing the kind switch's body but not its interface);
  `js/factory/blockcompilersanimation.js` (the state gates);
  `docs/ANIMATION-BLOCKS.md` §5 and §9 (E11, E12); `docs/DOMQUERY-COMMANDS.md` §11.
* **AFFECTED SECTIONS.** `MOTIONKINDS` (now shorthand), `MOTIONFRAMES`, `ANIMATIONFRAME`, `ANIMATIONEASE`.
* **RELEVANT TERMS.** timeline, state, pose, command, route, hold, snap, interpolate, duration.
* **ACCEPTANCE CRITERIA.** AC41, AC42, AC43, AC44, AC45.

---

### P19 — Three clocks, a start gate, and a repeating command

* **PROBLEM.** R17/R18. The language has exactly one notion of *when*: milliseconds since the run
  began — plus P17's `basis` switch, which turned "show real time" into a boolean and threw away the
  stamp. So a timeline cannot say "at 10:00 the hand is at 300°, at 11:00 at 330°" (`time`), nor "at
  2026-12-13T10:00 open at 0° and be at 360° by noon" (`date`), nor "start only when the result exists",
  nor "translate 1x 2y every second". The clock benchmark only closed because `basis` was doing two jobs
  badly; naming the references is the honest fix.
* **RATIONALE.** A clock is a *function from the wall to a number in that clock's units*, and a stamp is
  a number in the same units. Three references cover every case the pipeline has: since the run, since
  midnight, since the epoch. The tick does not change shape — it still brackets two numbers and lerps —
  what changes is where the numbers come from. The same discipline gives the start gate for free (`at` /
  `after` are stamps; `when` is the same predicate form the block already uses) and the repeating command
  (`every` makes a value a step instead of a target).
* **INTENDED CHANGE.**
  (a) **`clock`** replaces `basis` on a timeline:

  | clock | unit of `at` | origin | wraps | what the tick computes |
  |---|---|---|---|---|
  | `elapsed` | ms | the run's start (`startedat`) | no | `T = Date.now() - startedat` |
  | `time` | `'HH:MM:SS[.mmm]'` | local midnight | daily, 86 400 000 ms | `T = msSinceLocalMidnight(Date.now())` |
  | `date` | `'YYYY-MM-DDTHH:MM:SS±HH:MM'` or `'now'` | the epoch | no (one-shot, clamped) | `T = Date.now()` |
  `after: <ms>` stays available in every clock and means "this much after the previous state's resolved
  instant"; `at` xor `after` per state, as in P18(b). Stamps are parsed field by field — fixed offsets,
  no regex, no `Date.parse` of arbitrary text — and a stamp in the wrong clock's shape is refused, not
  coerced.
  For a period-driven hand (P17(b)) the phase generalises to `(T mod period) / period`, so `period` keeps
  its meaning in all three clocks.
  (b) **`start` — the gate.** A timeline may carry
  ```
  start ::= { at?: <stamp in this clock>, after?: <ms since the block ran>, when?: { inputs: [string], fn: function },
              once?: boolean }
  ```
  * `at` / `after` delay the first tick; until then the surface is drawn and `phase: 'armed'`.
  * `when` is evaluated on the same poll as the block's `condition`, with the same resolver: while it is
    false the timeline does not advance and nothing is written twice. On the poll that sees it true the
    gate opens — `startedat` is set to that instant for `elapsed`, and for `time` / `date` the timeline
    simply shows where "now" already is (that is the point of a stamp: releasing late shows the truth,
    not a rewind).
  * `once: true` keeps the gate shut after a re-run (P16's `start()`), so "begin when the result exists"
    cannot silently begin again for a second run.
  * new record/phase value: `armed` (P1(c)), and `startgate: 'at'|'after'|'when'|null` in the record.
  (c) **`every` — a repeating command.** Any interpolable command may carry `every: <ms>`, which turns its
  value into a **step accumulated from the state's instant**:
  ```
  value = base + delta * floor((T - A.at) / every)
  ```
  so `{ command:'TRANSLATE', x:1, y:2, every:1000 }` moves one unit right and two down each second —
  "translate 1x 2y every 1s" as a pose. `every` is refused on `FILL` only (a colour is not accumulable);
  on `FRAMES` it *is* the frame period (P20), and a command with `every` is not interpolated across the
  gap, because the step is the interpolation.
  (d) **The tick, complete** (this supersedes P18(c)'s first two lines):
  ```
  T  = CLOCK(clock, startedat)                     // elapsed | time | date, per (a)
  A, B = bracket(T)
  U  = EASE((T - A.at) / (B.at - A.at), route.easing)
  value = cmd.every ? base + delta * floor((T - A.at) / cmd.every)
        : routed   ? LERP(A, B, U)
        :            A.value
  ```
  (e) **Worked examples with numbers** (computed in this pass):
  * `time` clock, `10:00:00` → `11:00:00`, at `10:23:30`: `u = 0.391667`; hour hand `300° → 330°` reads
    **311.7500°**; minute hand `0° → 360°` reads **141.0000°**; an `OPACITY 1 → 0.25` reads **0.7063**.
  * cross-midnight: `23:30:00` → `00:30:00` is a 3 600 s span (the wrap is 86 400 s, not negative), and
    at `23:45:00` `u = 0.25`.
  * `date` clock, `2026-12-13T10:00:00+01:00` → `12:00:00+01:00`, at `10:30:00`: `u = 0.25`, hour hand
    `300° → 360°` reads **315.0°**; before the first stamp the first pose holds, after the last it clamps
    unless `loop`.
  * `every: 1000` with `TRANSLATE 1 2`: `t = 0 → (0,0)`, `1 s → (1,2)`, `5 s → (5,10)`, `10 s → (10,20)`;
    with `ROTATE 6°` the dial reads `60.000°` at 10 s and `354.000°` at 59 s.
  (f) **Refusals** (compile time):
  `[ANIMATION] unknown motion.clock: <value>`,
  `[ANIMATION] motion.clock "time" requires stamps as 'HH:MM:SS'`,
  `[ANIMATION] motion.clock "date" requires stamps as ISO date-time or 'now'`,
  `[ANIMATION] motion.states[<n>].at is not a valid <clock> stamp: <value>`,
  `[ANIMATION] motion.states mixes stamp types: <a> and <b>`,
  `[ANIMATION] motion command <name> cannot carry every`,
  `[ANIMATION] motion command <name> every requires a numeric delta`,
  `[ANIMATION] motion.start.after must be a positive integer`,
  `[ANIMATION] motion.start.when requires inputs as an array of strings`.
  (g) **What is replaced.** P17's `basis` is subsumed: `basis:'wallclock'` is spelled `clock:'time'`, and
  a `hands` entry with `period` desugars into a two-state `ROTATE` timeline in that clock. One mechanism
  answers "when", so the two cannot disagree.
* **AFFECTED FILES.** `js/factory/motionvocabulary.js` (`MOTIONCLOCKS`, `CLOCKSTAMP`, the `start` and
  `every` validators); `js/actors/renderactorhandleranimation.js` (the clock resolution and the step
  form); `js/factory/blockcompilersanimation.js` (`start` gating on the poll, `armed` phase);
  `docs/ANIMATION-BLOCKS.md` §4, §5 and §9 (E14, E15); `docs/DOMQUERY-COMMANDS.md` §11.
* **AFFECTED SECTIONS.** `MOTIONKINDS`, `ANIMATIONFRAME`, `ANIMATIONSTART`, `ANIMATIONTICK`.
* **RELEVANT TERMS.** clock, stamp, time of day, date, start gate, armed, every, step.
* **ACCEPTANCE CRITERIA.** AC46, AC47, AC48, AC49.

---

### P20 — `FRAMES`: the flipbook, paced and anchored in the same language

* **PROBLEM.** R19. The vocabulary already has a flipbook (`frames`, P14(c)), but it is paced by a
  parameter of its own (`framecadence`, 80 ms), it is positioned only "since the run started", and it
  cannot be combined with the timeline at all. So a flipbook cannot be pinned to a date or a time of
  day, cannot resume at the frame its instant implies when the app opens mid-cycle, and its period is the
  one part of the language that speaks a different dialect from `every`.
* **RATIONALE.** A flipbook is a discrete step whose value is an index into an array — which is exactly
  what P19(c)'s `every` already computes, and its origin is exactly a P19(a) stamp. Nothing new has to
  be invented: `index = ((offset || 0) + floor((T − A.at) / every)) mod svgs.length`. The one genuinely
  new thing is execution cost, and that is handled by parsing the frames once instead of per tick.
* **INTENDED CHANGE.**
  (a) **The command.**
  ```
  FRAMES ::= { command: 'FRAMES', svgs: [string, string, …], every?: ms, loop?: boolean,
               offset?: non-negative integer, target?: element id }
  ```
  * `every` defaults to `duration / svgs.length`, i.e. exactly one cycle across the timeline;
  * `loop` defaults `true`; `false` holds the last frame when the count runs out;
  * `offset` starts the book at a frame other than 0 (the anchor stays the state's time);
  * `FRAME` with a single `svg` is normalised to `FRAMES [svg]` at compile time, so there is one
    implementation and one table row;
  * the index is the P19(c) step, wrapped: `index = ((offset||0) + floor((T − A.at)/every)) mod N`
    (clamped to `N − 1` when `loop:false`).
  (b) **Anchoring, in all three clocks.** The anchor `A.at` is the state's own time, so the flipbook
  inherits the language rather than a mode of its own:

  | clock | what the book does |
  |---|---|
  | `elapsed` | begins at frame `offset` when the run begins |
  | `time` | is at the frame implied by the time of day, every day — at `10:23:30` with 24 frames at one hour each, frame 10 |
  | `date` | is at the frame implied by the calendar instant, forever — a book pinned at `2026-12-13T10:00:00+01:00` with 4 frames at 250 ms shows frame **1** at `10:07:13.400` (step 1733, mod 4) |
  (c) **Parsing once, swapping after.** At START every `svg` is parsed once into an element array (the
  same `CREATEFROMHTML` path the graphic uses), and a tick only replaces the visible child. Without this
  a 16 ms book would re-parse markup 62 times a second; with it the cost is a node swap. A frame period
  shorter than `cadence` is allowed and **samples** rather than queues — a 20 ms book at a 50 ms cadence
  shows frames 0, 2, 5, 7, … — and the document says so instead of leaving a caller to infer a rate that
  was never promised.
  (d) **Not interpolable.** A flipbook is discrete: a route naming `FRAMES` is refused rather than
  silently ignored, and `interpolate: 'all'` skips it.
  (e) **Numbers** (computed in this pass): 4 frames at 250 ms cycle every 1 000 ms and read 0, 0, 1, 3, 0
  at `T = 0, 249, 250, 999, 1000`; 12 frames at 250 ms is a 3 000 ms cycle (4 fps) and at 100 ms a
  1 200 ms cycle (10 fps); 24 frames at 3 600 000 ms is one frame per hour, so the book is a clock in the
  `time` clock with no rotation at all.
  (f) **Refusals** (compile time):
  `[ANIMATION] motion command FRAMES requires svgs as an array of at least two strings`,
  `[ANIMATION] motion command FRAMES every must be a positive integer`,
  `[ANIMATION] motion command FRAMES offset must be a non-negative integer below svgs.length`,
  `[ANIMATION] motion command FRAMES cannot be interpolated`.
  (g) **What is replaced.** `kind:'frames'` (P14(c)) desugars into a one-state timeline whose pose is a
  single `FRAMES` command with `every = duration / svgs.length` and `loop` from the kind — so the kind
  stays as shorthand (P18(d)) and `framecadence` stops being a separate frame dialect. Two edits follow
  and both are part of this proposal, not a later tidy-up: `MOTIONDEFAULTS` drops its `FRAMECADENCE: 80`
  key (P14(a)'s table keeps six keys, not seven), and P14(e)'s sentence about the 80 ms discrete period is
  replaced by "a discrete kind steps at its own `every`, defaulting to `duration / |svgs|`" — a second
  default for frame pacing is the duplication C26 exists to prevent.
* **AFFECTED FILES.** `js/factory/motionvocabulary.js` (`MOTIONCOMMANDS.FRAMES`, the index step, the
  parse-once array); `js/actors/renderactorhandleranimation.js` (the node swap, the frame cache on the
  record); `js/factory/blockcompilersanimation.js` (the `FRAMES` and `offset` gates);
  `docs/ANIMATION-BLOCKS.md` §5 and §9 (E16); `docs/DOMQUERY-COMMANDS.md` §11.
* **AFFECTED SECTIONS.** `MOTIONKINDS.frames`, `MOTIONFRAMES`, `ANIMATIONFRAME`.
* **RELEVANT TERMS.** flipbook, frame index, anchor, frame cache, sampling.
* **ACCEPTANCE CRITERIA.** AC50, AC51, AC52.

**P20-A — the flipbook in the `date` clock, complete.** The same book pinned to a calendar instant, with
the pre-anchor rule that the maths forces:
  ```js
  var poster = makeblock('poster', 'paneanimation', null, {
    inputs: [],
    outputs: { paneanimationid: 'string', paneanimationobject: 'object',
               paneanimationreport: 'object', startposter: 'function' },
    command: { properties: {
      id: 'poster',
      startname: 'startposter',
      panel: 'astropanel',
      status:     { html: '<span>poster</span>' },
      completion: { html: '<span>poster done</span>' },
      motion: {
        clock: 'date',
        cadence: 100,
        svg: '<svg viewBox="0 0 120 120" role="img" aria-label="poster">' +
             '<g id="posterframes"></g>' +
             '</svg>',
        states: [ { at: '2026-12-13T10:00:00+01:00',
                    pose: [ { command: 'FRAMES', target: 'posterframes', every: 250,
                              svgs: [ '<g><circle cx="60" cy="60" r="20" fill="currentColor"/></g>',
                                      '<g><circle cx="60" cy="60" r="28" fill="currentColor"/></g>',
                                      '<g><circle cx="60" cy="60" r="36" fill="currentColor"/></g>',
                                      '<g><circle cx="60" cy="60" r="44" fill="currentColor"/></g>' ] } ] } ]
      },
      condition: { inputs: [], fn: function () { return true; } },
      interval: 1000
    } }
  });
  ```
  `T = Date.now()` (P19(a)), `A.at` = the epoch ms of the stamp, and the index is
  `floor((T − A.at) / 250) mod 4`:
  * `10:00:00.000` (the anchor) → step 0 → **frame 0**;
  * `10:00:01.000` → step 4 → **frame 0** (one full cycle);
  * `10:07:13.400` → step 1733 → 1733 mod 4 = 1 → **frame 1** — opening the app at that instant shows the
    frame the instant implies, with no state carried anywhere;
  * **before** the anchor `T − A.at` is negative, and JS `%` would return a negative index, so the rule
    is a clamp: while `T < A.at` the book holds `offset` (frame 0 here) and does not advance. A flipbook
    pinned to a future date is a still picture until that date, not an error and not a negative index;
  * `loop: false` turns the same book into a one-shot: it runs frames 0→3 and holds 3 for ever after.
  Nothing in the declaration names a frame rate dialect, an anchor mode, or a start flag: `clock`, `at`,
  `every` and `loop` are the four words the whole sentence needs.

---

### P21 — The front end: one grammar, a recursive-descent compiler, and nothing validating downstream

* **PROBLEM.** C24-C26. The language of P18-P20 now has seven commands, three clocks, stamp grammars,
  routes, start gates, a desugaring table and roughly forty refusal strings. Spread across the block
  compiler, the vocabulary table and the handler, those rules have three places to disagree — and the
  handler would end up re-checking values on the per-frame path, at 16 ms, for declarations that were
  already final. The tree's own habit points the other way: `makeblock` parses a declaration once and
  everything afterwards consumes the result.
* **RATIONALE.** Recursive descent fits the grammar because the grammar *is* recursive (motion →
  timeline → state → pose → command → field, with stamps as a character-level sub-descent). Each
  production becomes one pure function returning either a node or a diagnostic, so there is no global
  state, no exception inside the descent, and every failure carries a path. The parse runs once at
  compile time, so the functional/recursive style C25 asks for costs nothing on the animation path: the
  tick receives numbers, not declarations.
* **INTENDED CHANGE.**
  (a) **A new file, and the only new one.** `js/factory/motionlanguage.js` holds the token-level stamp
  parsers (`STAMP`, `HMS`, `ISO`, `CLOCKSTAMP` — fixed-offset character descent, no regex, no
  `Date.parse` of arbitrary text), the descent (`PARSEMOTION`, `PARSESTATE`, `PARSECOMMAND`,
  `PARSEROUTE`, `PARSESTART`), the checks (`CHECKORDER`, `CHECKROUTES`, `CHECKTARGETS`, `CHECKCAPS`), and
  the emitter (`FREEZEAST`). It is data-agnostic: every command name, clock name and easing name it
  accepts comes from `motionvocabulary.js`, so the vocabulary stays the single table and the parser
  never grows a second list.
  (b) **The accepted grammar**, on the value form (this is what is compiled; there is no text DSL, see
  (g)):
  ```
  MOTION    ::= TIMELINE | POSE | KIND
  TIMELINE  ::= { clock?: CLOCK, duration?: MS, loop?: BOOL, start?: START, states: [STATE …] }
  CLOCK     ::= 'elapsed' | 'time' | 'date'
  START     ::= { at?: STAMP, after?: MS, when?: { inputs: [ID …], fn: FUNCTION }, once?: BOOL }
  STATE     ::= { at?: STAMP, after?: MS, pose: [COMMAND …], interpolate?: [ROUTE …] | 'all' }
  STAMP     ::= MS | HMS | ISO | 'now'          /* which shapes are legal is the clock's business */
  HMS       ::= D{1,2} ':' D{2} (':' D{2} ('.' D{1,3})?)?
  ISO       ::= D{4} '-' D{2} '-' D{2} 'T' HMS ( ('+'|'-') D{2} ':' D{2} | 'Z' )
  COMMAND   ::= ROTATE | TRANSLATE | OPACITY | DASH | FILL | FRAMES
  ROTATE    ::= { command:'ROTATE', degrees: NUM, origin: ORIGIN, target?: ID }
  TRANSLATE ::= { command:'TRANSLATE', x: NUM, y: NUM, every?: MS, target?: ID }
  OPACITY   ::= { command:'OPACITY', value: NUM, every?: MS, target?: ID }
  DASH      ::= { command:'DASH', offset: NUM, dash?: NUM, gap?: NUM, every?: MS, target?: ID }
  FILL      ::= { command:'FILL', value: STRING, cell?: ID }
  FRAMES    ::= { command:'FRAMES', svgs: [STRING STRING …], every?: MS, loop?: BOOL,
                  offset?: INDEX, target?: ID }
  ROUTE     ::= { command: CMDNAME, easing?: EASING }
  ORIGIN    ::= NUM NUM | ID
  ```
  (c) **Four passes, each a pure function of the last.**
  1. **parse** — structure only: every field the grammar names is present and of its type; nothing is
     interpreted. Anything else is a diagnostic at its path.
  2. **normalise** — defaults filled, `FRAME` folded into `FRAMES`, `kind:` desugared into the
     two-state timelines of P18(d), `period` hands desugared per P19(g), `at`/`after` resolved into
     absolute timeline numbers, `duration` defaulted to the last stamp, `every` defaulted to
     `duration / svgs.length`.
  3. **check** — the semantic gates: stamps strictly ordered, one of `at`/`after`, routes naming
     commands present in both poses with identical origins/cells, targets resolvable against the
     element ids the declaration supplies, `every` only where it accumulates, the 512-state cap, the
     `time`-clock stamp shape, `start.when` needing inputs.
  4. **freeze** — `Object.freeze` at every level and one immutable AST per block, so a later block cannot
     mutate a shared node and the handler may cache lookups against it.
  (d) **The AST is five records, nothing else.**
  ```
  AST      ::= { clock, duration, loop, start, states, source: 'motion' }
  STATE    ::= { at: ms, pose: [CMD …], routes: [ROUTE …] }
  CMD      ::= { cmd: NAME, target: elementId, fields: {…}, every: ms|null }
  ROUTE    ::= { cmd: NAME, easing: NAME }
  START    ::= { at: ms|null, after: ms|null, when: { inputs, fn }|null, once: bool }
  ```
  Every value in it is a primitive, an id, or a function the caller supplied — no declaration objects,
  no strings that still need parsing, no defaults left to the consumer.
  (e) **Failure model.** Every function returns `{ ok: true, value }` or
  `{ ok: false, path, code, detail }`; the descent stops at the first failure, because the documentation
  promises one message per construct. The block compiler maps `code` to the exact refusal string of
  P2/P3/P14/P17/P18/P19/P20 and throws it with `err.diagnostic.KIND = 'animation'`, carrying `path`.
  Example: a route naming an absent command yields
  `[ANIMATION] motion.states[3].interpolate names ROTATE absent from both states`.
  (f) **File budgets (C24), and why four files and not six.**

  | file | budget | holds |
  |---|---|---|
  | `js/factory/motionvocabulary.js` | ≤ 700 | command/kind/clock tables, AST constructors, `EASE`, `LERP`, desugaring, frame index |
  | `js/factory/motionlanguage.js` | ≤ 900 | stamps, descent, checks, freeze (this proposal) |
  | `js/factory/blockcompilersanimation.js` | ≤ 700 | three block types, gates, poll, record, starter, code→string mapping |
  | `js/actors/renderactorhandleranimation.js` | ≤ 600 | messages, build, tick, frame cache, stop, dwell |
  Six files would mean splitting the front end into tokenizer + parser + checker, three files of 250-350
  lines each — smaller than the tree's habit and harder to hold in one reading. So the front end is one
  file, and it is split **only** if it passes 1 000 lines, at the token boundary. Additions to existing
  files (`bootloader.js`, `messageregistry.js`, `renderactor.js`, `renderactorrelayout.js`) are rows in
  those files, never new files.
  (g) **Deliberately not done.** No text DSL: every construct is already expressible as a value, and a
  second spelling would double the surface the documentation must keep equal. No AST cache across
  blocks: a parse is microseconds and a cache would create a second owner of identity. No `eval`, no
  `Function`, no `Date.parse` of caller text, no regex anywhere in the front end.
* **AFFECTED FILES.** `js/factory/motionlanguage.js` (new); `js/factory/motionvocabulary.js`;
  `js/factory/blockcompilersanimation.js`; `docs/ANIMATION-BLOCKS.md` §5 (the grammar, the passes, the
  AST) and §9 (E17).
* **AFFECTED SECTIONS.** the front end's whole file; `ANIMATIONPARSE`, `ANIMATIONCHECK`, `ANIMATIONFREEZE`.
* **RELEVANT TERMS.** front end, grammar, pass, AST, diagnostic path, budget.
* **ACCEPTANCE CRITERIA.** AC53, AC54, AC55.

---

## 8. TERM INVENTORY

| Term | Meaning fixed here | Where it is encoded / decided |
|---|---|---|
| animation block | a block whose work is one START exchange and a detached condition poll | `blockcompilersanimation.js` (P1, P4) |
| status line | the LINE OBJECT shown from START until STOP | property `status` (P2) |
| completion line | the LINE OBJECT shown at STOP | property `completion` (P2) |
| LINE OBJECT | `{ html, tag?, role?, live?, atomic?, attrs? }` | P2 |
| markup vs attribute | `html` is written verbatim; `tag` and `attrs` are escaped | P2, `CONTAINERESCAPE` `:265-268` |
| condition | `{ inputs, fn }`, `fn(properties, state)` | P3 |
| hold | a truthy verdict: poll again | P3 rule 1 |
| tick | one evaluation of the condition against freshly resolved inputs | `ANIMATIONTICK` (P3) |
| interval | ms between ticks; default `mailboxresolve('pollinterval')` | P3 rule 6 |
| timeout | optional ms bound on the poll | P3 rule 5 |
| STOP | the transition from poll to completion display | P4/P5 |
| termination | `STOPPED` / `TIMEOUT` / `ERROR` / `ABSENT` | `ANIMATIONTERMINATIONS` (P1/P3/P5) |
| dwell | ms between the completion line and the modal close | property `dwell` (P5) |
| exit | the close of the modal surface, performed by `CONTAINERCLOSEMODAL` | P5, `:350-373` |
| surface element | the element the entrance/exit motion is applied to (`-host` / `-pane`) | P6 |
| status element | the announcement region: `-status` holding `-graphic` and `-text` | P6, P14(d) |
| motion | `{ duration, easing, enter, resting, exit }` | P7 |
| reduced motion | `prefers-reduced-motion: reduce` ⇒ no motion, immediate state | P7 |
| record | the live object at `env[<id> + 'animation']`: the ANIMATION OBJECT plus `condition.fn`, the timer handle and `start` | P1(c), P8 |
| object | the block's `<type>object` output — the same object by identity, data-only | P1(c), R12 |
| revision | `0` at START, `+1` per successful patch (P15/P16); never reset | P1(c), P15, P16 |
| retarget | patching a live surface's condition/lines/motion in place, never rebuilding it | P15, R13 |
| starter | the function `start(options)` the block returns; the only sanctioned way to begin or retarget a run from a variable | P16, R14 |
| `startname` | the caller's name for the starter; a declared `outputs` key, so the framework binds it into env | P1(b), P16 |
| run | one execution of the cycle, counted by `runs`; a new run on an existing surface is a re-start, not a rebuild | P16, AC36 |
| idle | drawn, addressable, no timer and no poll — the state a surface has between `autostart: false` and its first start | P1(c), P16 |
| effect position | a place that may perform an impure op: an `io` block or an actor handler; the only places a starter may be called | P16, AC37 |
| basis | the phase origin: `'elapsed'` (since the run started) or `'wallclock'` (absolute, from `Date.now() % period`) | P17(a), P14(c) |
| hand | one rotating element of a `spin` surface with its own period, offset and quantisation | P17(b) |
| period | the time one full revolution of a hand takes, in ms; the divisor of the wall-clock phase | P17(a) |
| tick | `tick: true` quantises a hand to whole period-units — a ticking clock instead of a sweep | P17(b), AC39 |
| timeline | the ordered list of states plus the gaps between them; the general motion form | P18(b), R15 |
| state | one pose placed at a moment: `at` (absolute ms) or `interval` (ms after the previous state) | P18(b), R15 |
| pose | the ordered list of commands that hold from a state's moment | P18(a) |
| command | one writer from the closed set `ROTATE`, `TRANSLATE`, `OPACITY`, `DASH`, `FILL`, `FRAME` | P18(a) |
| route | the `interpolate` entry that names a command to animate across one gap, with an easing | P18(b), R16 |
| hold / snap | the default transition: the source value stays until the next state's time, then changes at once | P18(b), R16 |
| clock | which reference a timeline's stamps live in: `elapsed` (since the run), `time` (since local midnight), `date` (since the epoch) | P19(a), R17 |
| stamp | a state's time, in its clock's units: ms, `'HH:MM:SS'`, or an ISO date-time | P19(a) |
| time of day | the recurring reference: 86 400 000 ms, wrapping at midnight; the spelling of P17's `wallclock` | P19(a) |
| date | the one-shot reference: a calendar instant, clamped at both ends unless `loop` | P19(a) |
| start gate | the timeline's `start` (`at`, `after`, `when`, `once`); while shut the surface is `armed` and nothing advances | P19(b), R18 |
| armed | drawn and gated — the phase between the block returning and the timeline's first tick | P19(b), P1(c) |
| every | a command's repeating step: `value = base + delta·floor((T − A.at)/every)` | P19(c), R18 |
| flipbook | a `FRAMES` command: an array of SVGs advanced by `every`, anchored at the state's stamp | P20, R19 |
| frame index | `((offset||0) + floor((T − A.at)/every)) mod N`, clamped when `loop:false` | P20(a) |
| frame cache | the SVGs parsed once at START into detached elements; a tick swaps the visible child | P20(c) |
| sampling | a frame period below `cadence` shows every *n*th frame rather than queueing the rest — stated, not hidden | P20(c), AC52 |
| front end | `parse → normalise → check → freeze`, run once at block compile time; the only place the language is validated | P21, C26 |
| pass | one pure function of the previous value in that chain; four in total | P21(c) |
| AST | the frozen result: five records of primitives, ids and one function — what the handler consumes | P21(d) |
| diagnostic path | the dotted location a failure carries (`motion.states[3].interpolate[0]`), raised as the refusal string by the block compiler | P21(e) |
| budget | the line ceiling per file, a gate rather than a target (C24) | P21(f), AC55 |
| report | the block's third output — the record itself, at START (same identity, not a copy) | P1/P4 |
| observer channel | the `animationstop` bubbling event; not reachable by a pipeline stage | P8, C14 |
| instance key | the block id; names and records are derived from it | R10, P6 |
| construction message | a RENDERACTOR message reached only by a block compiler | `docs/DOMQUERY-COMMANDS.md:175-181` |
| motion kind | one of the eight frozen names: `roll`, `spin`, `translate`, `dash`, `pulse`, `fade`, `colour`, `frames` | `MOTIONKINDS` (P14) |
| engine | JS: one self-arming `setTimeout` chain per surface; CSS carries the value of a frame, never the timing | C23, P7 |
| timer handle | `TIMERID`, one per surface; `clearTimeout` at STOP, self-cleared when the target is gone | P7, C22 |
| frame function | `(GRAPHICEL, ROOTEL, PARAMS, K, ELAPSED) -> { wrote }`, one per kind | `MOTIONFRAMES` (P14) |
| phase | `K`: `loop` ⇒ `(ELAPSED / duration) mod 1`, else `min(1, ELAPSED / duration)` | P7, P14(c) |
| marker | `data-motion="<kind>"` on the element that is the animation root; read once at START | P14(b) |
| motion root | the element the frame function acts on, identified as `ID + '-g' + index` and resolved with `document.getElementById` | P14(b) |
| graphic element | `-graphic`: the SVG the vocabulary writes into; `aria-hidden="true"` | P6, P14(d) |
| text element | `-text`: the line object's `html` | P6, P14(d) |
| cadence | the chain's period: `cadence` 16 ms (62.5 nominal Hz) drives interpolation; `framecadence` 80 ms (12.5 fps) quantises the discrete kinds | P7, P14(c) |
| cadence step | `floor(ELAPSED / framecadence)`, the quantiser the discrete kinds use | P14(c) |
| frame | one element of `motion.svgs`, selected by the cadence step | P14(c) |
| rotation relation | `deg = 360 · tx / (2πr)` — the no-slip coupling of `roll` | P14(c) |
| palette / matrix | the colour list and the per-step index rows of the `colour` kind | P14(c) |

---

## 9. ACCEPTANCE CRITERIA

Instruments: **R** = decidable by reading the cited text in this pass or the next one; **P** = `node --check`
(the language parser); **B** = the boot aggregate (`runpipelineboot`, `js/bootloader.js:455-496`) — needs
a browser and is owned by EXECUTION.

| # | Criterion | Instrument | Status |
|---|---|---|---|
| AC1 | Every new/edited `.js` file parses | P | not yet run |
| AC2 | The boot aggregate reports `ok:true` with both new rows loaded and both names resolving through `RESOLVEHANDLER` | B | not yet verified — execution gate |
| AC3 | Each of `MODALANIMATE` and `PANEANIMATE` appears exactly once in `MESSAGETYPES`, once in `RENDERACTORNAMES`, once in the render actor `types:` list, once in `REGISTERMESSAGETYPE`, once in `REGISTERACTORMESSAGE`, once in the compiler's `RNAMES[TYPE]` use | R | not yet verified |
| AC4 | Each block's returned object supplies every declared output key on the success path **and** on the skipped path | R | not yet verified |
| AC5 | Every field the compiler sends is declared in the message SPEC, and every declared field the handler reads is sent | R | not yet verified |
| AC6 | Every document row of P11/P12 equals the declaration it restates, field for field (message fields, output names, property→field map, defaults) | R | not yet verified |
| AC7 | `condition.inputs` are resolved **inside** the tick function, not before it | R | not yet verified |
| AC8 | The block's promise settles before the first tick's verdict is known (the poll is launched without `return`, as `compileloaderblock` does at `:469-472`) | R | not yet verified |
| AC9 | `prefers-reduced-motion` suppresses the transition and applies the resting record immediately | R | not yet verified |
| AC10 | Zero occurrences of `'<style'` and `'@keyframes'` in both new files | R | not yet verified |
| AC11 | A declaration missing `status.html`, `completion.html`, `condition.fn` or `condition.inputs` throws at compile time with the exact codes of P2/P3 | R | not yet verified |
| AC12 | A throwing predicate stops the surface, records `ERROR`, logs once, and does not reject anything the pipeline awaits | R | not yet verified |
| AC13 | At STOP the env record carries `phase:'stopped'`, a termination from the frozen enum, `polls`, `stoppedat`; at START `termination` is `null` | R | not yet verified |
| AC14 | The modal stop path calls `CONTAINERCLOSEMODAL(ID)` and nothing else, so `aria-hidden`, focus restore and the `modalclose` event are the existing ones | R | not yet verified |
| AC15 | The pane stop path writes the completion line and removes no element | R | not yet verified |
| AC16 | `PANEANIMATE` is in `RELAYOUTTRIGGERTYPES`; `MODALANIMATE` is not, and the reason is written beside the table | R | not yet verified |
| AC17 | `docs/ANIMATION-BLOCKS.md` names every term of §8 with the meaning fixed here, and the index lists it | R | not yet verified |
| AC18 | `motion.kind` and the `data-motion` marker value are both checked against the single `MOTIONKINDS` table, so no kind can be accepted at one site and refused at the other | R | not yet verified |
| AC19 | For `roll`, the angle written at phase `K` equals `360 · distance · K / (2πr)` for the declared `r` and `distance`, so the loop total is `687.5494°` (1.90986 turns) for `r=8`, `distance=96`, and the string is composed translate-then-rotate about the declared origin | R | not yet verified |
| AC20 | The markup written into `-graphic` is byte-identical to `motion.svg`, and after the one start-up id walk the only writes are the attributes the kind row names | R | not yet verified |
| AC21 | `-graphic` is emptied at STOP and the completion line goes to `-text`, so no frame can be written after a stop even if a queued callback still fires | R | not yet verified |
| AC22 | There is exactly one `setTimeout` chain per surface and no `setInterval` and no `requestAnimationFrame` anywhere in the construct; the chain is cleared at STOP and self-clears when `document.getElementById` for its graphic answers null | R | not yet verified |
| AC23 | Under `prefers-reduced-motion: reduce` no chain is started and the frame function is evaluated exactly once at `K = 0` | R | not yet verified |
| AC24 | The C23 census: no `transition`, `animation`, `animation-name`, `animation-duration`, `@keyframes` or `<style>` literal is written by either new file; the only CSS writes are per-frame property values through `applystylemap` | R | not yet verified |
| AC25 | The chain's handle is stored on the surface record, `clearTimeout` is the only stop, and the frame function guards a null root so a callback that outlives its element writes nothing | R | not yet verified |
| AC26 | The phase is computed from `Date.now() - startedat` on every tick and no tick counter exists anywhere, so a delayed or clamped tick produces a larger step and never a slower animation; `loop: true` wraps it as `(ELAPSED / duration) mod 1` | R | not yet verified |
| AC27 | Neither new file contains `querySelector` or `querySelectorAll`, and no block compiler touches `document`: the only DOM reads are `document.getElementById` and the single start-up walk `getElementsByTagName('*')` inside the handler; structure a compiler needs arrives as records over `ELEMENTCENSUS` | R | not yet verified |
| AC28 | Documentation completeness: every row of P1(b)'s property table, every reply field of P6, every output of P1(b), every kind of P14(c) and every refusal string appears in `docs/ANIMATION-BLOCKS.md`; the count of documented properties equals the count of declared ones | R | not yet verified |
| AC29 | Every refusal literal in either new file appears verbatim in the document's refusal table, and every refusal row names the site that raises it — no code without a row, no row without a code | R | not yet verified |
| AC30 | The seventeen examples E1-E17 exist, each is syntactically valid as written, and every literal in them is identical to its source in P1(b)/P6/P14/P16/P17/P18/P19/P20/P21 (copied, never retyped); E4's control id, E3's block order, E8's revision arithmetic, E9's effect-position note, E10's numbers, E11's state count, E12's route, E13's three-timeline form, E14's `u`, E15's step values, E16's three clocks and E17's diagnostic path match the text that describes them | R | not yet verified |
| AC31 | The object the block returns is the live record by identity — `env['<id>animation'] === env['<type>object']`, not a copy — and it carries no function and no element node, so a persist round-trip cannot change it | R | not yet verified |
| AC32 | Replacing `condition` through `animationupdate` changes the next tick's verdict with no new timer: one poll chain per surface for the surface's whole life, `polls` continuing to rise across the patch | R | not yet verified |
| AC33 | `animationupdate` builds no DOM: exactly one message and one record write per call, a missing target refuses with `[ANIMATION] update target absent: <id>`, and an empty patch refuses with the "at least one of" text | R | not yet verified |
| AC34 | Two animations in one pipeline, each with its own `startname` (`startroll`, `startgate`), return their starters under those keys and are both callable; a `startname` already bound in the env is refused, and a `startname` absent from the block's `outputs` is refused with the exact text of P1(b) | R | not yet verified |
| AC35 | With `autostart: false` the block returns `phase: 'idle'` with no timer and no poll, and one call to the starter from an `io` block moves it to `phase: 'run'` with `runs` 1 and `polls` counting from 0; the same call passing a bare `fn` installs it as the condition and leaves both lines untouched | R | not yet verified |
| AC36 | A starter called on a `stopped` surface re-runs the same surface: the status line is back in `-text`, the completion text is gone from the display, the chain begins at `K = 0`, `runs` is 2 and `revision` is unchanged; no second surface is built | R | not yet verified |
| AC37 | No `fn` block in the documents calls a starter: every call site shown is an `io` block or an actor handler, and `docs/BLOCK-DISCIPLINE.md` states the effect-position rule for a returned function | R | not yet verified |
| AC38 | The clock of P17(c), started at any moment, shows the true time on its first tick and does not drift: at `now = 36 510 000` the three hands read `180.0000°`, `51.0000°`, `304.250000°`, and an hour later each hands' phase still equals `(now % period) / period` | R | not yet verified |
| AC39 | `tick: true` quantises a hand to whole period-units: a tick inside the same second writes nothing (the quantised degree is unchanged), a tick after a boundary writes exactly one more step, and the step lands within one cadence of the true boundary — measured wall-clock, not tick-count | R | not yet verified |
| AC40 | The clock needs no new kind: `MOTIONKINDS` still has exactly eight entries, `spin`'s row names `basis` and `hands`, and `hands` given to any other kind refuses with the P17 text | R | not yet verified |
| AC41 | The five desugared kinds are byte-identical to their timeline spelling: at sampled ticks `spin`, `roll`, `translate`, `dash` and `fade` write exactly the attributes the equivalent two-state timeline writes, and the desugaring table is the only place the equivalence is stated | R | not yet verified |
| AC42 | A state declares `at` xor `interval`; declaring both refuses, `at` must strictly increase, and the absolute times of a timeline equal the running sum of its intervals — checked on a 4-state spinner (0/750/1500/2250) and a 60-state clock (0…59 000) | R | not yet verified |
| AC43 | Only routed commands interpolate: with `interpolate` omitted a value holds and then snaps at the next state's time; with `ROTATE` routed, the samples at `u = 0.25/0.5/0.75` are `linear` 0.25/0.5/0.75, `ease-out` 0.578125/0.875/0.984375, `ease-in-out` 0.0625/0.5/0.9375 of the gap | R | not yet verified |
| AC44 | The loading clock of P18(e) is a timeline of 60 states at 1 000 ms with 6°/state: state 30 reads 180.000° at 30 000 ms, the routed gap to state 31 reads 183.000° at `u = 0.5`, the unrouted variant holds 180.000° and snaps at 31 000 ms, and under `basis:'wallclock'` the first tick shows the true second | R | not yet verified |
| AC45 | A clock carried by one shared 60 000 ms timeline is refused rather than built wrong: the hour hand would reach 0.4917° at state 59 and jump backwards to 0.0000° on the wrap, and the honest single-timeline form (43 200 one-second states) exceeds the 512-state ceiling; the three-timeline form of P18(h) — 60 + 60 + 24 states — is accepted and reads 180.0000° / 51.0000° / 304.2500° at `now = 36 510 000` | R | not yet verified |
| AC46 | The `time` clock interpolates between two stamps of the *same day*: `10:00:00 → 11:00:00` at `10:23:30` gives `u = 0.391667` and reads 311.7500° / 141.0000° / opacity 0.7063; `23:30:00 → 00:30:00` is a 3 600 s span (never negative) and reads `u = 0.25` at `23:45:00` | R | not yet verified |
| AC47 | The `date` clock is a calendar instant: `2026-12-13T10:00:00+01:00 → 12:00:00+01:00` at `10:30:00` gives `u = 0.25` and 315.0°; before the first stamp the first pose holds, after the last it clamps unless `loop`; a stamp in another clock's shape is refused, never coerced | R | not yet verified |
| AC48 | `every` turns a value into a step: `TRANSLATE 1 2 every 1000` reads (0,0) at 0 s, (1,2) at 1 s, (5,10) at 5 s, (10,20) at 10 s; `ROTATE 6° every 1000` reads 60.000° at 10 s and 354.000° at 59 s; `every` on `FILL` or `FRAME` refuses | R | not yet verified |
| AC49 | The `start` gate holds the run: with `when` false the surface is `armed`, no pose is written more than once and no timeline time advances; the poll that sees the predicate true opens the gate, sets `startedat` to that instant for `elapsed`, and for `time`/`date` shows the instant it actually is — and `once: true` keeps it shut on a P16 re-run | R | not yet verified |
| AC50 | `FRAMES` steps by `every` and wraps: 4 frames at 250 ms read 0, 0, 1, 3, 0 at `T = 0, 249, 250, 999, 1000`; `loop:false` clamps at frame 3 instead of wrapping; `offset` shifts the start and the anchor stays the state's time | R | not yet verified |
| AC51 | A flipbook is anchored by its clock: `time` + 24 frames at 3 600 000 ms reads frame 10 at `10:23:30`; `date` pinned at `2026-12-13T10:00:00+01:00` with 4 frames at 250 ms reads frame **1** at `10:07:13.400` (step 1733 mod 4), so opening mid-cycle shows the frame that instant implies | R | not yet verified |
| AC52 | The flipbook is parsed once: after START the frames exist as detached elements and a tick only swaps the visible child (no re-parse); a frame period below `cadence` samples rather than queues (20 ms book at 50 ms cadence reads 0, 2, 5, 7, 10, 12), and a route naming `FRAMES` is refused | R | not yet verified |
| AC53 | The front end is pure and total: for an accepted declaration the AST is frozen at every level, the caller's declaration value is unmodified, and compiling the same declaration twice yields deeply equal ASTs; for a refused one, the diagnostic carries a path and the descent stops at the first failure | R | not yet verified |
| AC54 | No refusal string is built outside the checker: the `[ANIMATION]` literals appear only in `motionlanguage.js` and in the block compiler's code→string table, and no validator remains in the handler or in any tick path | R | not yet verified |
| AC55 | Budgets hold: `motionvocabulary.js` ≤ 700, `motionlanguage.js` ≤ 900, `blockcompilersanimation.js` ≤ 700, `renderactorhandleranimation.js` ≤ 600 lines, no file in the set is under 150 lines, no file exceeds 1 000, and no file carries a comment | R | not yet verified |

No row above is recorded as passed in this pass. AC1-P could have been run, but ANALYSIS does not
execute (`MODES` §8: ANALYSIS writes `ANALYSIS_*` and nothing else, and §1 bars the harness).

---

## 10. REFERENCE INDEX

| Ref | File:line | What it establishes |
|---|---|---|
| A1 | `js/factory/blockcompiler.js:18-32` | the built-in block-type table (no animation type) |
| A2 | `js/factory/blockcompiler.js:50-68, 121-149` | extension registry; `compileblock` dispatch and `if (analyzer)` |
| A3 | `js/factory/blockcompilersblocks.js:14-628` | every built-in compiler, including `wait` (395-403) and the domquery switch (261-303) |
| A4 | `js/factory/blockcompilers.js:130-139` | `wrapblockresult` |
| A5 | `js/factory/blockcompilers.js:365-476` | `loader`: signature gate, per-tick `resolvestate`, detached launch, overlay |
| A6 | `js/factory/blockcompilerscontainers.js:1-110` | property resolution, outbound map, `CONTAINERCOMPILER`, the three registrations |
| A7 | `js/factory/blockcompilerslayout.js:116-142` | the compiler shape a new type copies (compile-time gates, one census, `wrapblockresult`) |
| A8 | `js/actors/renderactorhandlercontainers.js:153-260` | `CONTAINERCLEAR`, `CONTAINERENSURE`, `CONTAINERAPPLYBOX`, `CONTAINEREMIT`, `CONTAINERESCAPE` |
| A9 | `js/actors/renderactorhandlercontainers.js:350-373` | `CONTAINERCLOSEMODAL` (exit semantics) |
| A10 | `js/actors/renderactorhandlercontainers.js:472-568` | `MODALFORM` build, parts, record, close binding |
| A11 | `js/actors/renderactorhandlerio.js:205-228, 309-315` | `LOADINGINDICATOR` action shape; `FAILEDELEMENT` / `SKIPPEDELEMENT` |
| A12 | `js/actors/renderactor.js:29-100` | `RENDERACTORNAMES` (the name table, no animation name) |
| A13 | `js/messageregistry.js:1-124` | `MESSAGETYPES` |
| A14 | `js/messagetypes.js:42-58, 69-194` | type constructors incl. `functiontype`; `messagetype` validation |
| A15 | `js/actors/mailactor.js:50-83, 520-598` | iface validation incl. undeclared-field refusal; by-reference field copy |
| A16 | `js/bootloader.js:212-214, 240-258, 322-327, 364-369, 428-453, 455-496` | manifest rows, render actor types, host-global refusal, boot aggregate |
| A17 | `js/factory/pipelinecompilers.js:277-287, 314-421` | `compilepathaccessor`; the wrapper's env write at 391 |
| A18 | `js/factory/pipelineorchestration.js:24-54, 418-465` | `sendandawait`; `orchestratestage` walk |
| A19 | `js/actors/executionactor.js:612-638` | a block executes against `DESCRIPTOR.ENV` (the same object) |
| A20 | `js/actors/hypervisoractor.js:282-302` | EVENT stage env isolation |
| A21 | `js/actors/renderactorevents.js:36-97` | observer types and exact-id match |
| A22 | `js/actors/renderactorrelayout.js:4-14, 541-556` | trigger table; the schedule-and-reply loop (`requestAnimationFrame`, `setTimeout` fallback) |
| A23 | `js/factory/mailboxconfig.js:25-31` | `pollinterval` 150, `expectationtimeout` 20000, `mailboxwaittimeout` 25000 |
| A24 | `js/factory/fnblock.js:283-319, 325-345, 564-579` | `mapoutputs`; `assertdefinedinputs`; analyzers for `fn`/`writer` only |
| A25 | `js/factory/stylizerutilities.js:32-224` | `stylizercore`: no animation primitive |
| A26 | `js/actors/renderactorprimitives.js:1-46` | DOMQUERY registry: no animation command |
| A27 | `docs/PIPELINE-AUTHORING.md:30-48, 58-64` | block-type table; construction note |
| A28 | `docs/DOMQUERY-COMMANDS.md:175-213` | construction messages, property map, `CLOSEON` |
| A29 | `docs/BLOCK-DISCIPLINE.md:10-13, 60-76` | scope list; the `loader` poll discipline |
| A30 | `docs/README.md:9-24` | the document index |
| A31 | `docs/framework-dev-ref.md:264-304, 356-371, 478-496` | type union, type table, vocabulary, element compilation |
| A32 | `docs/ACTOR-MODEL.md:45-56` | event-stage isolation contract |
| A33 | `wcag22.txt:891-922` (from `https://www.w3.org/TR/WCAG22/`) | SC 2.2.2 text and Note 4 |
| A34 | `wcag22.txt:993-1000` | SC 2.3.3 text |
| A35 | `js/actors/renderactorhandlerio.js:1-5`, `js/actors/renderactor.js:222-275` | `requireelement` / `EXPECTELEMENT` — an element is reached with `document.getElementById`, the house accessor |
| A36 | `js/actors/renderactorhandlerqueries.js` (`ELEMENTCENSUS`), `js/factory/blockcompilersascii.js:39-54` | objects obtained by **message**: the compiler asks RENDERACTOR for child records and works with records, never with elements |
| A37 | `js/actors/renderactorhandlersetters.js:136-139` | `applystylemap` — the style-record write each frame uses |
| A38 | `js/actors/mailactor.js:733-740` | a framework-side scheduled callback (`MAILCONSUMERSCHEDULE`) — the handle-ownership precedent |

The fetched copy behind A33/A34 is `/home/user/.hermes/cache/scratch/wcag22.txt` (source HTML
`/home/user/.hermes/cache/scratch/wcag22.html`, 512 457 bytes; 4 021 lines after
`pandoc -f html -t plain --wrap=none`). It sits outside the tree and is a read, not an artefact.

### 10.1 What was read whole, and what was not

Read whole in this pass: `docs/PIPELINE-AUTHORING.md`,
`docs/BLOCK-DISCIPLINE.md`, `docs/DOMQUERY-COMMANDS.md`, `docs/LAYOUT-BLOCKS.md`,
`docs/framework-user-ref.md`, `docs/framework-dev-ref.md`, `docs/README.md`, `docs/ANALYSERS.md`,
`docs/ACTOR-MODEL.md`; `js/factory/blockcompiler.js`, `blockcompilers.js`, `blockcompilersblocks.js`,
`blockcompilerscontainers.js`, `blockcompilerslayout.js`, `blockcompilersascii.js`, `fnblock.js`,
`pipelineorchestration.js`, `pipelinecompilers.js`, `mailboxconfig.js`, `stylizerutilities.js`;
`js/actors/renderactor.js`, `renderactorhandlercontainers.js`, `renderactorhandlerio.js`,
`renderactorhandlersetters.js`, `renderactorprimitives.js`, `renderactorevents.js`, `mailactor.js`,
`executionactor.js`, `hypervisoractor.js`; `js/messagetypes.js`, `js/messageregistry.js`,
`js/bootloader.js`, `js/factory/writertransformers.js`.

Read partially: `js/actors/renderactorrelayout.js` lines 1-90, 95-174 and 400-599 of 617 (the trigger
table, the context/census helpers, the pass, the schedule and the after-hook); lines 175-399 and
600-617 were not read. Not read at all: `renderactorstyle.js`,
`renderactorlegibility.js`, `renderactorcorrections.js`, `renderactorhandlerlayout.js`,
`renderactorhandlerqueries.js`, `renderactorhandlertheme.js`, `renderactorhandlercanonical.js`,
`actorcore.js`, `apiactor.js`, `dbactor.js`, `debugactor.js`, `worldmapactor.js`,
`js/factory/colorutils.js`, `parser.js`, `tokenscanner.js`, `theory.js`,
`blockcompilerstheory.js`, `layoutdirectives.js`, `legibilityprofile.js`,
`blockcompilerslegibility.js`, `asciidesign.js`, `asciirelate.js`, `domqueryconstants.js`,
`contract.js`, `callwithstack.js`, `pipelinecompiler.js`, `renderactormetrics.js`, `js/nodes/*`,
`js/blocks/*`, `js/frameworkblocks.js`, `js/typesystem.js`, `js/utils.js`, `js/evalstack.js`,
`js/debugformatter.js`, `js/verbosity.js`, `js/context.js`, `docs/STYLE-WALKER.md`,
`docs/COLOR-UTILITIES.md`, `docs/CONSUMER-DISCIPLINE.md`, `docs/ACTOR-DISCIPLINE.md`,
`docs/ASCII-LAYOUT.md`.

**Consequence.** Two claims are scoped by that boundary and no further: I1 (no animation construct —
asserted of the enumerating surfaces only) and P7's choice of transition-over-keyframes (asserted over
the DOMQUERY registry and `stylizercore`; `renderactorstyle.js` was not read and may hold a rule-walker
capability the plan should reuse if it exists).

---

## 11. FILE CYCLE ORDER

Provider before consumer; a restating document after the declaration it restates; within a file,
subtasks run bottom-up.

| Cycle | File | Proposal | Precondition |
|---|---|---|---|
| 1 | `js/actors/renderactor.js` | P9(a) | none |
| 2 | `js/messageregistry.js` | P9(b) | none |
| 3 | `js/actors/renderactorrelayout.js` | P13 | none |
| 4 | `js/factory/motionvocabulary.js` | P14 (vocabulary half) | `makewritertransformerset` and `wtmakenode` are provided by the `writertransformers.js` row, which precedes every consumer in the manifest |
| 5 | `js/actors/renderactorhandleranimation.js` | P6, P5 (handler half), P7, P8 (event half), P2 (line builder), P14 (handler half: apply, cadence, `-graphic`/`-text`) | cycles 1-4 supply the names it registers against and the vocabulary it applies; the container helpers exist and are declared by cycle 7 |
| 6 | `js/factory/blockcompilersanimation.js` | P1, P2 (gates), P3, P4, P5 (compiler half), P8 (record) | cycle 5 supplies the messages the compiler sends |
| 7 | `js/bootloader.js` | P9(c) | cycles 1-6 supply every `provides` name it must list, including the two repaired rows (I3, I4) and the vocabulary row |
| 8 | `docs/PIPELINE-AUTHORING.md` | P11(a) | cycle 6 |
| 9 | `docs/DOMQUERY-COMMANDS.md` | P11(b) | cycles 5-6 |
| 10 | `docs/BLOCK-DISCIPLINE.md` | P11(c) | cycle 6 |
| 11 | `docs/ANIMATION-BLOCKS.md` | P10 | cycles 4-10 |
| 12 | `docs/README.md` | P11(e) | cycle 11 |
| 13 | `docs/framework-dev-ref.md` | P11(d), P12 | cycles 4-12 |

Cycle 7 is deliberately last among the code files: the manifest is the one file that names every
global the others introduce, so it cannot be authored before them and still be true. Its boot
aggregate is the only cross-file gate (I6) and runs after cycle 7 closes, in EXECUTION.
