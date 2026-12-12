# ANALYSIS — relayout boot crash: `parselength` throws on `vw`

Mode: ANALYSIS (semantic). Reads source, writes this artefact only. Nothing was executed; no matcher was
used; the instrument is the whole-file or whole-function read, named by line in every claim.

Query verification: PASS. The request supplies a real stack trace and names ANALYSIS. The trace is
treated as evidence of a mechanism, not as a diagnosis — every frame it names was read.

---

## 1 — REQUIREMENTS

R1. Explain the crash by mechanism: which line throws, which value reaches it, and which call path made a
    latent parser gap into a boot-fatal error.
R2. Separate the *cause* (a unit the parser does not know) from the *amplifier* (a correction stage that
    does not guard its map build) from the *trigger* (a pass that runs during boot and contains nothing).
R3. Propose a fix per layer, each at a seam that was read in this pass, with acceptance criteria.
R4. Leave the frozen wiring proposals alone: none of them is wrong, and no freeze comes down.

## 2 — CONSTRAINTS

C1. ANALYSIS reads; it never matches. No `grep`, no census script, no token count is an instrument here.
C2. No source write and no ledger write. The relayout-wiring freeze (16 artefacts) stays as it is.
C3. Framework files carry no application vocabulary and no regex.
C4. Absence claims are bounded by what was read (see §5's read boundary).
C5. **The framework's calling discipline, stated as a rule this artefact measures against:** every
    function here is either called declaratively or invoked by message, so all contextual information it
    needs must arrive in its arguments or in the message. A function that reaches for ambient state
    (`document`, a module-level variable) instead of taking that state as a parameter is out of contract,
    and a multi-stage operation must resolve its context **once** and hand the same value to every stage,
    or the stages are not reporting on the same document.

## 3 — ISSUES

**I1 — `parselength` knows no viewport unit, and throws on any unit it does not know.**
Whole-file read, `js/factory/stylizerutilities.js` (209 lines). The unit table is `lengthfactors`
(`:106-117`) and holds exactly `px`, the empty unit, `%`, `em`, `rem`, `pt`, `pc`, `in`, `cm`, `mm`, `q`.
There is no `vw`, `vh`, `vmin`, `vmax`, `ch`, `ex`, `lh` or `rlh`. The lookup is
`var factor = lengthfactors[unit];` (`:136`) followed by
`if (factor === undefined) { throw new Error('[parselength] Unknown unit: ' + unit); }` (`:137-139`).
So a viewport-relative inline length is not a value this parser can degrade on — it is an exception.

**I2 — the property-map walk feeds it authored inline values, unguarded, for eighteen properties.**
Read region `js/actors/renderactorstyle.js:250-359` (the file is 827 lines; boundary in §5).
`SUBUILDLAYOUTPROPERTYMAP` (`:301-330`) builds `propnames` (`:307`) as `fontsize`, `width`, `maxwidth`,
`minwidth`, `height`, the four margins, the four paddings and the four border widths, then for each one:
`if (style[prop] && sc && sc.parselength) props[prop] = sc.parselength(style[prop], ...)` (`:308-310`).
`style` is `EL.style` (`:305`) — the element's **inline** style, verbatim. One element carrying
`style="width: 50vw"` therefore aborts the map for the whole document, because the walk is a plain
`reduce` over children (`:326-327`) with no per-element guard.

**I3 — the correction's `try` encloses the wrong call.**
Read region `js/actors/renderactorcorrections.js:100-163` (to end of file; boundary in §5).
`LCCHECKOVERFLOWDOC` (`:131-148`) calls the map builder at `:139`
(`var propertymap = buildmapfn(root, viewportwidth, undefined, stylizercore);`) with **no** guard, and
then guards the intrinsic-size computation at `:145-146`
(`try { var size = computefn(...) } catch (err) { ... return false; }`).
The function already has the right instinct — "a value we cannot compute is not an overflow" — applied to
the call that cannot throw and not to the call that does. The guard is one line away from the throw.

**I4 — the pass is the amplifier: it calls five stages with no containment anywhere above them.**
Read region `js/actors/renderactorrelayout.js:268-307` (the file is 586 lines after this cycle's edits).
`RELAYOUTAPPLYROW` (`:279-300`) calls `LCCORRECTOVERFLOWDOC` (`:282`), `LCCORRECTSPACINGDOC` (`:286`),
`LCCORRECTOVERLAPDOC` (`:290`), `LCCORRECTCONTROLLEDOVERLAYDOC` (`:294`) and
`LCCORRECTSCROLLABILITYDOC` (`:298`) directly, with no `try`. `RELAYOUTPASS` wraps its body in
`try { ... } finally { INPASS = false }` — a state-hygiene finally, not a catch — so a throw propagates
after the flag is cleared. `RELAYOUTSCHEDULE`'s `RUN` calls `RELAYOUTPASS` with nothing around it, and it
is `RUN` that runs inside the animation frame, where an escape is uncaught by definition. The trace shows
exactly that: `LCCORRECTOVERFLOWDOC` → `RELAYOUTAPPLYROW:282` → `RELAYOUTPASS` → `RUN:523` →
`RELAYOUTSCHEDULE:525` → `Uncaught`.
Note the internal asymmetry: the same file's `RELAYOUTVIOLATIONCOUNT` guards each of its three calls with
`try { ... } catch (E) { }`. The pass defends its *measurement* and not its *mutations*.

**I5 — the pass runs during boot, over a document that is still being assembled.**
The trace's lower half is `boot` → `showbootloader` (`js/factory/pipelinediagnostics.js:115`) →
`SENDINSTRUCTION` (`mailactor.js:588`) → `DISPATCHTOACTOR` → `INVOKEHANDLER` (`mailactor.js:146`) →
`RENDERRELAYOUTAFTER` (`renderactorrelayout.js:542`). That is the bootloader's own HTML write being
dispatched, the after-hook firing on it, and the pass scheduling itself inside the boot sequence. The
"always run after every write" decision (frozen P6/P2.1) assumed the writes it follows are the
application's; the bootloader's own writes are also in the trigger set, so the first pass of a session
measures `body` while the loader is still inserting its diagnostics. Scheduling is unconditional —
`RENDERRELAYOUTAFTER` has no readiness gate — so the first pass of every session is also the least
informed one, and, as here, the first to touch a document whose styles the framework did not write.

**I6 — the pass does not thread its context: one stage receives the viewport, four receive nothing, and
the two measurements that produce `GAIN` re-derive it independently.**
Read `js/actors/renderactorrelayout.js:279-300` and `:336-366` (current numbering; the file is 586 lines).
- `RELAYOUTPASS` resolves the context once and hands it to `RELAYOUTAPPLYROW`, which uses exactly one
  field of it: `LCCORRECTOVERFLOWDOC(ROOT, CTX.VIEWPORTWIDTH, {}, SC)` (`:282`). The other four stages
  are called with the root alone — `LCCORRECTSPACINGDOC(ROOT, mingap, SC)` (`:286`),
  `LCCORRECTOVERLAPDOC(ROOT)` (`:290`), `LCCORRECTCONTROLLEDOVERLAYDOC(ROOT)` (`:294`),
  `LCCORRECTSCROLLABILITYDOC(ROOT)` (`:298`) — so five stages of one pass run against five different
  notions of context: one has the viewport, four have none.
- `RELAYOUTAPPLYFIT` never receives the context. It calls `RELAYOUTMEASURE(ROOT, OPTS)` twice and
  `RELAYOUTVIOLATIONCOUNT(ROOT, SC, OPTS)` twice, and each of those re-derives the viewport internally
  (`RELAYOUTMEASURE` → `RELAYOUTCONTEXT` → `RELAYOUTVIEWPORT`; `RELAYOUTVIOLATIONCOUNT` →
  `RELAYOUTVIEWPORT().VIEWPORTWIDTH`). BEFORE and AFTER are therefore computed against two independently
  obtained viewports, and `GAIN = AFTER − BEFORE` divides two different viewport areas.
- It is not theoretical: the overflow stage this pass calls *inserts a wrapper* with `overflow: scroll`
  (`renderactorcorrections.js:156-160`). A scrollbar changes `document.documentElement.clientWidth`, so a
  pass that corrects overflow and then re-measures compares a pre-scrollbar area with a post-scrollbar
  one. The acceptance test can then reject a change that helped, or keep one that did not — with every
  gate green, because nothing checks that the two numbers share a denominator.
- On the message side the same rule is broken once more: `RELAYOUTTYPE` declares `ID` and `OPTIONS` only,
  so a caller has no way to supply the dimensions the pass is about to act on. The pass reads ambient
  state instead, which is precisely what C5 forbids: these functions are declarative or message-driven so
  that context travels in an argument or in the message.

## 4 — DEPENDENCIES

D1. P13's reference value comes from `SUBUILDLAYOUTPROPERTYMAP`'s own `viewportwidth` parameter
    (`renderactorstyle.js:303`, `:329`) — the walk already has it, so no new source of truth is needed.
D2. P14 depends only on `LCCHECKOVERFLOWDOC`'s existing structure (`:139`, `:145-146`): the guard that is
    wanted already exists one call below.
D3. P15 depends on `RELAYOUTAPPLYROW`'s single-exit-per-stage shape (`:279-300`) — each stage returns a
    value, so a caught failure can be reported in the same shape the stage would have returned.
D4. P16 depends on the hook's position (`renderactorrelayout.js:538-546`) and on `document.readyState`,
    which is the only signal the framework has for "the parser is done with the initial document".
D5. Roster order matters: P13 lands in a file the manifest loads before the actor layer, P14 in the
    corrections actor file, P15/P16 in the module that `renderactor.js` depends on.
D6. P22 spans two files and one order: the helper signatures in `js/actors/renderactorcorrections.js` must
    accept the extra argument **before** the module passes it, so the corrections cycle runs first. P22 and
    P14 touch the same helpers, so they belong in one cycle each side and not two.

## 5 — AFFECTED FILES, WITH THE READ BOUNDARY

| file | lines | sha256 | what this pass read |
|---|---|---|---|
| `js/factory/stylizerutilities.js` | 209 | `dda89143faeb66f7e35eba4afbedc003222640e8c9f02d24952fbc7f3669ec3f` | **whole** |
| `js/actors/renderactorstyle.js` | 827 | `9446f6d2270cd67145189c3b8451dc72db0498c1f5a4c52cc534194a299d6e38` | `:250-359` only |
| `js/actors/renderactorcorrections.js` | 163 | `20664820ddd45588d75bd95152b0ed57f0d76c04768ecc50f9dcefd24883dc14` | `:100-163` (to EOF) |
| `js/actors/renderactorrelayout.js` | 586 | `500219c5deb78efd82ca438586b124b4e278edf4743b0a42f08d31a1e37c5789` | `:268-307` |

Stated plainly: `renderactorstyle.js` was read only in the region the trace names, so every claim about it
is a claim about `SUBUILDLAYOUTPROPERTYMAP` and the walk above it, and nothing here describes the rest of
that file. `renderactorcorrections.js` is described from `:100` onward; the first 99 lines are not part of
any claim in this artefact beyond the shared `convergeloop` shape visible in the stack.

## 6 — WORK ITEMS

W1. Decide P13's failure mode: NaN versus throw for a unit the parser still does not know.
W2. Decide whether P15's containment records a warning per stage or one summary row.
W3. Decide P16's readiness signal: `document.readyState` alone, or a first-pass flag as well.

## 7 — PROPOSALS

### P13 — Parse the viewport units, and never throw over a length

- ID: P13
- PROBLEM: I1. `lengthfactors` has no viewport unit, and an unknown unit throws, so one authored
  `width: 50vw` is an exception rather than a value.
- RATIONALE: the parser's job in this walk is "how many pixels is this?", and a viewport unit has an exact
  answer whenever the viewport width is known — which the caller already holds. For units that remain
  unknown, a layout walk must degrade: NaN propagates as "not computable", which the caller already
  handles (`LCCHECKOVERFLOWDOC:145-146` catches exactly that), while a throw aborts the document.
- INTENDED CHANGE: in `js/factory/stylizerutilities.js`,
  `parselength: function(value, referencepx) {` → `parselength: function(value, referencepx, viewport) {`
  where `viewport` is `{ WIDTH, HEIGHT }` or a bare number (Q7); the table gains four entries reading it
  (`vw: function(n, ref, vp) { return n * (vpwidth(vp) || ref) / 100; }`, `vh: … (vpheight(vp) ||
  vpwidth(vp))`, `vmin: … Math.min`, `vmax: … Math.max`), the factor call site
  `return typeof factor === 'function' ? factor(num, referencepx) : num * factor;` →
  `return typeof factor === 'function' ? factor(num, referencepx, viewport) : num * factor;`,
  and the throw
  `throw new Error('[parselength] Unknown unit: ' + unit);` → `return NaN;`
  (no ambient read inside the parser — C5).
  Caller (Q8): `renderactorstyle.js:308-310` becomes
  `var V = sc.parselength(style[prop], prop === 'fontsize' ? parentfontsize : parentavailablewidth, VIEWPORT);
  if (isFinite(V)) props[prop] = V;`
  where `SUBUILDLAYOUTPROPERTYMAP` builds `VIEWPORT` once from its own `viewportwidth` and the document's
  client height, and passes it down rather than letting the parser reach for either.
  Shorthand (Q13): in `parseshorthandlengths`, before its `return { top: t, right: r, bottom: b, left: l };`,
  insert `if (!isFinite(t) || !isFinite(r) || !isFinite(b) || !isFinite(l)) return null;` — so a shorthand
  carrying an unknown unit leaves the four properties at their defaults instead of poisoning them.
- AFFECTED FILES: `js/factory/stylizerutilities.js`, `js/actors/renderactorstyle.js`.
- AFFECTED SECTIONS: `parselength` (`:99-142`), the walk's property loop (`:308-310`), the function head
  (`:301-303`).
- RELEVANT TERMS: viewport unit, reference length, degradation, property map, finite guard.
- ACCEPTANCE CRITERIA: (a) `50vw` at a 1000px viewport is 500; (b) `100vh` at 800 is 800; (c) `10vmin`
  and `10vmax` pick the shorter and longer axis; (d) every unit in the existing table returns the same
  number it returned before, for the same inputs; (e) an unknown unit returns NaN and throws nothing, and
  the map completes on a document containing `width:50vw` with `availablewidth` still finite and that
  property simply unknown; (f) no `document` reference appears inside `parselength`.

### P14 — Guard the map build where the throw happens

- ID: P14
- PROBLEM: I3. `LCCHECKOVERFLOWDOC:139` builds the property map outside the `try` whose `catch` (`:145-146`)
  already encodes the right policy for uncomputable values.
- RATIONALE: the correction's contract is "a value we cannot compute is not an overflow", and it is
  already implemented one call too low. Moving the boundary up makes the whole stage total, so a single
  unparseable element cannot remove overflow checking for the document — which is what happens today,
  by exception.
- INTENDED CHANGE: in `js/actors/renderactorcorrections.js`,
  `var propertymap = buildmapfn(root, viewportwidth, undefined, stylizercore);` →
  ```
      var propertymap;
      try { propertymap = buildmapfn(root, viewportwidth, undefined, stylizercore); }
      catch (err) { if (stylizercore && stylizercore.warn) { stylizercore.warn('[checkoverflowdoc] Failed to build the property map:', err); } return []; }
  ```
- AFFECTED FILES: `js/actors/renderactorcorrections.js`.
- AFFECTED SECTIONS: `LCCHECKOVERFLOWDOC` (`:131-148`).
- RELEVANT TERMS: total stage, degradation, property map, overflow candidate.
- ACCEPTANCE CRITERIA: (a) a document with one unparseable inline length returns `[]` instead of throwing;
  (b) `convergeloop` still converges on a clean document; (c) the warning is emitted once per call, not
  once per element; (d) the candidate list on a clean document is identical to today's.

### P15 — Contain every stage, so a layout pass can never break the page

- ID: P15
- PROBLEM: I4. Five stage calls and the frame runner are unguarded, so a throw is uncaught in the
  animation frame and aborts the caller's task.
- RATIONALE: the pass is a *pass* — an optimisation that may decline to act. It has no business being
  able to fail a page. The file already reports declined work in a defined shape (`SKIPPED: '…'`), so
  containment is a matter of producing that shape instead of propagating.
- INTENDED CHANGE: in `js/actors/renderactorrelayout.js`, each stage call is wrapped so the stage's own
  return shape is preserved on success and a caught failure becomes a declined row:
  `var OF = LCCORRECTOVERFLOWDOC(ROOT, CTX.VIEWPORTWIDTH, {}, SC);` →
  ```
      var OF;
      try { OF = LCCORRECTOVERFLOWDOC(ROOT, CTX.VIEWPORTWIDTH, {}, SC); }
      catch (E) { return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'stage-error:' + (E && E.message ? E.message : String(E)) }; }
  ```
  and the same treatment for the other four stages; and in `RELAYOUTSCHEDULE`'s `RUN`,
  `RELAYOUTPASS(TARGET, OPTS);` → a `try { … } catch (E) { RELAYOUTSTATE.LAST = { PASS: RELAYOUTSTATE.PASS, ROOT: String(TARGET), ERROR: String(E && E.message ? E.message : E) }; }`.
- AFFECTED FILES: `js/actors/renderactorrelayout.js`.
- AFFECTED SECTIONS: `RELAYOUTAPPLYROW` (`:279-300`), `RELAYOUTSCHEDULE`'s `RUN` (`:515-525`).
- RELEVANT TERMS: containment, declined stage, uncaught error, report shape.
- ACCEPTANCE CRITERIA: (a) a stage forced to throw yields `APPLIED: 0`, `SKIPPED: 'stage-error:…'`, and
  the pass completes; (b) `APPLIEDTOTAL` for that pass is 0 and the other stages still run; (c) the
  report's shape is unchanged for a caller; (d) nothing escapes the animation frame — asserted by a
  harness that installs a throwing stub stage and requires the pass to return a report.

### P16 — Do not measure a document that is still being assembled

- ID: P16
- PROBLEM: I5. The after-hook schedules on the bootloader's own writes, so the first pass of a session
  runs inside boot over a half-built document.
- RATIONALE: readiness is observable (`document.readyState`) and the hook is the only place that can
  cheaply decline. Declining costs one comparison per message during boot and removes both the wasted
  first pass and the class of failure where framework code touches a document the application has not
  finished writing.
- INTENDED CHANGE: in `RENDERRELAYOUTAFTER`, before the schedule,
  `  var OPTS = { trigger: TYPE };` →
  ```
    if (typeof document !== 'undefined' && document && document.readyState === 'loading') return ENV;
    var OPTS = { trigger: TYPE };
  ```
- AFFECTED FILES: `js/actors/renderactorrelayout.js`.
- AFFECTED SECTIONS: `RENDERRELAYOUTAFTER` (`:538-546`).
- RELEVANT TERMS: readiness, boot write, first pass, scheduling.
- ACCEPTANCE CRITERIA: (a) a write dispatched while `readyState === 'loading'` schedules nothing and the
  hook returns `ENV` unchanged; (b) a write dispatched after `interactive` schedules exactly one pass;
  (c) a `domquery` `relayout` call still runs inline regardless of readiness (it is an explicit request,
  not an automatic pass); (d) the readiness test is skipped when `document` is undefined, so the module
  still loads in a Node harness.

### P22 — Thread one context through every stage, and let the message carry it

- ID: P22
- PROBLEM: I6. Five stages of one pass run with three different contexts, and the two measurements behind
  `GAIN` derive their own, so the report can compare two different documents.
- RATIONALE: a pass is a sequence of measurements and mutations of one document at one instant. Resolving
  the context once and passing it is what makes the sequence coherent, and it is what makes the pass
  testable without a browser — a harness can pin the dimensions instead of inventing a DOM. It is also the
  framework's own rule (C5): context travels in an argument, or in the message.
- INTENDED CHANGE:
  (a) In `RELAYOUTMEASURE`, `function RELAYOUTMEASURE(ROOT, OPTIONS) {` → `function RELAYOUTMEASURE(ROOT, OPTIONS, CTXPIN) {`
      and `var CTX = RELAYOUTCONTEXT(ROOT);` → `var CTX = CTXPIN || RELAYOUTCONTEXT(ROOT);`
  (b) In `RELAYOUTVIOLATIONCOUNT`, `function RELAYOUTVIOLATIONCOUNT(ROOT, SC, OPTS) {` →
      `function RELAYOUTVIOLATIONCOUNT(ROOT, SC, OPTS, CTXPIN) {`, and each
      `RELAYOUTVIEWPORT().VIEWPORTWIDTH` → `(CTXPIN ? CTXPIN.VIEWPORTWIDTH : RELAYOUTVIEWPORT().VIEWPORTWIDTH)`
      — three occurrences, one per check.
  (c) In `RELAYOUTAPPLYFIT`, `function RELAYOUTAPPLYFIT(PROP, OPTS, SC, ROOT) {` →
      `function RELAYOUTAPPLYFIT(PROP, OPTS, SC, ROOT, CTX) {`; its four measurement calls gain the
      argument (`RELAYOUTMEASURE(ROOT, OPTS, CTX)`, `RELAYOUTVIOLATIONCOUNT(ROOT, SC, OPTS, CTX)`); and the
      call site `RELAYOUTAPPLYFIT(PROPOSALS[p], OPTS, SC, ROOT);` → `RELAYOUTAPPLYFIT(PROPOSALS[p], OPTS, SC, ROOT, CTX);`
  (d) In `RELAYOUTAPPLYROW`, the pass resolves one viewport value at entry —
      `var VP = { WIDTH: CTX.VIEWPORTWIDTH, HEIGHT: CTX.VIEWPORTHEIGHT };` (Q14) — and every stage takes it
      as one trailing argument: `LCCORRECTOVERFLOWDOC(ROOT, VP, {}, SC)`,
      `LCCORRECTSPACINGDOC(ROOT, RELAYOUTNUM(OPTS.mingap, 12), SC, VP)`, `LCCORRECTOVERLAPDOC(ROOT, VP)`,
      `LCCORRECTCONTROLLEDOVERLAYDOC(ROOT, VP)`, `LCCORRECTSCROLLABILITYDOC(ROOT, VP)`. Each helper in
      `js/actors/renderactorcorrections.js` takes that parameter and reads `VP.WIDTH`/`VP.HEIGHT` where it
      previously read a width or derived nothing.
  (e) `RELAYOUTTYPE` gains `VIEWPORT: optionaltype(objecttype())`, and `RENDERHANDLER_RELAYOUT` builds the
      pinned context when the message carries one, through a new `RELAYOUTCONTEXTFROMPIN(PIN, ROOT)` that
      returns the same shape `RELAYOUTCONTEXT` returns, so a caller or a harness can pin the dimensions.
- AFFECTED FILES: `js/actors/renderactorrelayout.js`, `js/actors/renderactorcorrections.js`.
- AFFECTED SECTIONS: `RELAYOUTMEASURE` (`:192-254`), `RELAYOUTVIOLATIONCOUNT`, `RELAYOUTAPPLYFIT`
  (`:336-366`), `RELAYOUTAPPLYROW` (`:279-300`), `RELAYOUTTYPE` (`:566-569`), `RENDERHANDLER_RELAYOUT`
  (`:571-583`).
- RELEVANT TERMS: context, resolved once, pinned viewport, denominator, message-carried context.
- ACCEPTANCE CRITERIA: (a) `RELAYOUTVIEWPORT` is called exactly once per pass — counted by a harness stub,
  not inferred; (b) with a stage that changes `clientWidth` mid-pass, BEFORE and AFTER report the same
  `VIEWPORTAREA`; (c) every stage call in one pass receives the same `VP` object and every measurement the
  same `CTX` (identity, not equality — Q14); (d) a `RELAYOUT` message carrying
  `VIEWPORT: { WIDTH: 800, HEIGHT: 600 }` produces a report whose `CONTEXT` carries those numbers whatever
  the live document says; (e) a message without `VIEWPORT` behaves exactly as today.

## 12 — ANALYSIS ITERATION: questions raised before formalisation, and their decisions

Q7. **P13's reference cannot be a width.** `vw` needs the width, but `vh`, `vmin` and `vmax` need the
    height, and `SUBUILDLAYOUTPROPERTYMAP` carries only `viewportwidth` (`renderactorstyle.js:303`,
    `:329`). Resolving the height from `document.documentElement` inside `parselength` would be ambient
    state — forbidden by C5. **Decision:** the third parameter is a *viewport object*
    (`{ WIDTH, HEIGHT }`) or a bare number for compatibility; `vw` uses `WIDTH`, `vh` uses `HEIGHT` when
    present and falls back to `WIDTH`, `vmin`/`vmax` use both when both are known. The walk passes a
    full object, and `renderactorstyle.js` gains a viewport object at its one call site.

Q8. **A NaN parser poisons the map unless the caller filters.** If `parselength` returns NaN for an
    unknown unit, `props.availablewidth` becomes NaN for that element and every descendant inherits it
    (`:319-324`), so overflow checking silently disappears for the whole subtree while the map still
    looks built. **Decision:** the parser returns NaN and the *caller* refuses a non-finite result —
    `var V = sc.parselength(...); if (isFinite(V)) props[prop] = V;` — so the property is simply unknown
    and the walk stays total. P13 gains this clause as part (d), and its criterion (e) becomes "the map
    completes with the property unknown, and `availablewidth` remains finite".

Q9. **P15's containment reports per stage.** A single summary row would lose which stage failed, and the
    file already has the shape that carries it (`SKIPPED`). **Decision:** each stage's failure becomes
    that stage's row (`APPLIED: 0`, `SKIPPED: 'stage-error:<message>'`), and the pass adds
    `'stage-error:<name>'` to `WARNINGS`.

Q10. **P16's readiness signal is `document.readyState` alone.** A first-pass flag would make the gate
    depend on whether an earlier pass succeeded, which is a different question. **Decision:** decline
    scheduling while `readyState === 'loading'`; the explicit `relayout` command stays ungated.

Q11. **P22's parameter shape.** **Decision:** the parameter is named `CTX` where it is passed down
    (`RELAYOUTAPPLYFIT`, `RELAYOUTAPPLYROW`) and `CTXPIN` where it is an optional override
    (`RELAYOUTMEASURE`, `RELAYOUTVIOLATIONCOUNT`), so a reader can tell the resolver from the consumer.
    The message field is `VIEWPORT: { WIDTH, HEIGHT }`, optional, and `RELAYOUTCONTEXTFROMPIN` returns the
    same shape `RELAYOUTCONTEXT` does, with `SCROLLX`/`SCROLLY` zero and the document sizes taken from the
    root's own box.

Q12. **P17-P21 are excluded from this freeze, out loud.** They are documentation orders whose subject is
    the code P13-P16 and P22 will produce; formalising them now would prove statements about a tree that
    does not exist yet, and their anchors (a table row, a paragraph, a Source line) are textual facts that
    the doc cycle reads for itself. They stay DRAFT in `ANALYSIS_RELAYOUT_DOCUMENTATION.md`, and the
    exclusion is recorded rather than the proposals being quietly dropped.

### Second iteration — questions raised by PROOF-GENERATION

Q13. **The finite guard does not reach the shorthand path (raised by O13.4).** `SUBUILDLAYOUTPROPERTYMAP`
    also builds margins and paddings through `parseshorthandlengths` (`:311-318`), whose four components
    each call `parselength`; a NaN there enters `props` by a route the property-loop guard does not watch.
    **Decision:** `parseshorthandlengths` returns `null` when any component is not finite — a shorthand
    with an unknown unit is not a usable shorthand — and the caller's existing `if (sh)` guard then does
    the rest. P13 gains this as part (e).

Q14. **The overflow stage receives a number, not the context (raised by O22.5).** The call
    `LCCORRECTOVERFLOWDOC(ROOT, CTX.VIEWPORTWIDTH, {}, SC)` breaks P22's "one object" claim before the
    claim is even materialised. **Decision:** the pass resolves a single viewport value
    `VP = { WIDTH: CTX.VIEWPORTWIDTH, HEIGHT: CTX.VIEWPORTHEIGHT }` at its entry and passes `VP` to every
    stage as one trailing argument — overflow's second parameter becomes `VP` instead of a width — so each
    helper reads `VP.WIDTH`/`VP.HEIGHT`. P22's criterion (c) becomes: every stage receives the same `VP`,
    and the two measurements receive the same `CTX`.

These six decisions are §7-§8's amended where they touch it: P13 gains (d) and a revised criterion (e);
P22 gains the naming decision; P14, P15, P16 are unchanged.

## 13 — TERM INVENTORY

| term | definition | home |
|---|---|---|
| viewport unit | a length expressed against the viewport rather than the parent | `vw`, `vh`, `vmin`, `vmax`; absent from `lengthfactors` |
| reference length | the pixel basis a relative unit is resolved against | `parselength`'s second parameter |
| property map | per-element computed lengths built once per correction call | `SUBUILDLAYOUTPROPERTYMAP:301-330` |
| total stage | a stage that returns a value for every input, including bad ones | what P14 makes `LCCHECKOVERFLOWDOC` |
| containment | catching a stage's failure and reporting it as declined work | what P15 adds to the pass |
| declined stage | a stage row with `APPLIED: 0` and a `SKIPPED` reason | existing `RELAYOUTAPPLYROW` shape |
| readiness | the document has finished its initial parse | `document.readyState` |
| boot write | a document write issued by the loader itself | `pipelinediagnostics.js:115` path |
| context | the viewport, scroll offsets and document size one pass acts on | `RELAYOUTCONTEXT` |
| resolved once | obtained at the entry to a multi-stage operation and passed on, never re-derived | what P22 makes true |
| pinned viewport | dimensions supplied by the caller through the message instead of read from the document | `RELAYOUT.VIEWPORT` (P22) |
| denominator | the viewport area a utilisation figure is divided by | `TOTALS.VIEWPORTAREA` |

## 9 — ACCEPTANCE CRITERIA (artefact level)

A1. The crash is answered by mechanism: `lengthfactors` lacks `vw` (I1), the walk passes inline values
    through unguarded (I2), the guard sits one call too low (I3), the pass contains nothing (I4), and the
    hook schedules during boot (I5).
A2. Each proposal lands at a seam read in this pass, and each names the line it replaces.
A3. No frozen proposal changes; the relayout-wiring freeze stands and is not re-taken.
A4. The read boundary is stated: `renderactorstyle.js` was read at `:250-359` only, and no claim in this
    artefact describes the rest of it.
A5. The fix is layered on purpose: P13 removes the cause, P14 makes the stage total, P15 makes the pass
    non-fatal, P16 removes the boot-time trigger. Any one of them alone would stop this crash; all four
    stop the class.

## 10 — REFERENCE INDEX

- `js/factory/stylizerutilities.js:99-142` — `parselength`; units `:106-117`; throw `:137-139`.
- `js/actors/renderactorstyle.js:301-330` — `SUBUILDLAYOUTPROPERTYMAP`; eighteen properties `:307`;
  unguarded parse `:308-310`; recursion `:326-327`.
- `js/actors/renderactorcorrections.js:131-148` — `LCCHECKOVERFLOWDOC`; map build `:139`; existing guard
  `:145-146`.
- `js/actors/renderactorcorrections.js:150-162` — `LCCORRECTOVERFLOWDOC`, the convergeloop and the wrapper
  it inserts (`:156-160`), which is the wrapper `RELAYOUTWRAPPER` was added for.
- `js/actors/renderactorrelayout.js:279-300` — `RELAYOUTAPPLYROW`'s five unguarded stage calls.
- `js/actors/renderactorrelayout.js:538-546` — `RENDERRELAYOUTAFTER`, where P16's readiness test belongs.
- `js/factory/pipelinediagnostics.js:115` — `showbootloader`, the write that triggers the first pass.
- The stack trace supplied with the request — the evidence that the path is live in a session.

## 11 — FILE CYCLE ORDER (for a later blueprint)

| # | file | proposals | note |
|---|---|---|---|
| 1 | `js/factory/stylizerutilities.js` | P13 | loaded with the stylizer, before the actor layer; its `provides` are already in the manifest |
| 2 | `js/actors/renderactorstyle.js` | P13 (caller) | the third argument at `:309`; same cycle as its callee would violate roster order — this file is later in the manifest, so the order is correct |
| 3 | `js/actors/renderactorcorrections.js` | P14, P22 (helper signatures) | the stage becomes total, and each helper accepts the resolved context |
| 4 | `js/actors/renderactorrelayout.js` | P15, P16, P22 | containment, readiness, then context threading — the guard first, so the threaded calls are inside it |

Notes the next blueprint must carry:
- P13 changes a function's arity; the caller in `renderactorstyle.js` must be updated in the same run, and
  a third caller (`parseshorthandlengths`, same file `:190-201`) calls `parselength` with two arguments and
  must keep working — the third parameter is optional, so it does.
- P15's five wrapped calls are five separate operations; each is a substitution of one statement, and each
  must be sliced from disk.
- P16 is a single insertion and must not gate `RENDERHANDLER_RELAYOUT`, which is an explicit request.
