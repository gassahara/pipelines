# Animation blocks

Three block types draw a surface that moves while a condition holds:

| type | on STOP | survives |
|---|---|---|
| `modalanimation` | status line is replaced by the completion line, then the host leaves the document after `dwell` | no |
| `paneanimation` | status line is replaced by the completion line; the pane stays | yes |
| `animationupdate` | retargets a surface that already exists | — |

All three are ordinary blocks: they may appear wherever a block may appear, they return values into
`env`, and they are compiled by `js/factory/blockcompilersanimation.js`.

## 1 The three lines

`status` and `completion` are **objects**, not strings, because the caller supplies HTML and the block
owns the semantics of the live region:

```js
modalanimation "loadergate" {
  status:     { html: '<b>Consulting the oracle…</b>', role: 'status', live: 'polite' }
  completion: { html: '<b>Answer received.</b>',       role: 'status', live: 'assertive' }
  condition:  { inputs: ['apiresult'], fn: function (v, env) { return env.apiresult === undefined; } }
  motion:     { kind: 'spin', svg: '<svg …>', duration: 1400 }
  startname:  'startgate'
}
```

`role` defaults to `status`, `live` to `polite`, `atomic` to `true`. The completion line goes into the
**same** element as the status line: that is what "the animation stops" means — the moving subtree dies
with the old `innerHTML`.

A `modalanimation` also removes its host after `dwell` milliseconds (default 240) so the modal exits.
A `paneanimation` never removes anything.

## 2 The condition is polled, not awaited

`condition.fn(value, env)` is asked again on every tick, default 150 ms (`interval`). The block returns as
soon as the surface is drawn, so the pipeline keeps running:

```js
modalanimation "loadergate" { … condition: { inputs: ['apiresult'], fn: … } }
io  "calloracle"  { … }              // runs while the modal animates
```
The API call writes `env.apiresult`; the next tick reads it and the modal closes. Nothing in the block
awaits the condition, which is the whole point: control goes back to the pipeline immediately.

When the condition yields `false`, the block sends `STOP`, schedules the completion line and — for the
modal — the removal. `termination` records `COMPLETE`, `TIMEOUT` (when `timeout` elapsed first) or
`CANCELLED`.

## 3 What the block returns

Two things, both into `env`:

```js
env['loadergateanimation']      // the ANIMATION OBJECT (data only)
env['startgate']                // the starter function, under the name you declared
```

The object is data only — no DOM nodes, no functions — so it survives the framework's state
sanitisation. One identity per surface, mutated in place as the animation runs:

| field | meaning |
|---|---|
| `id`, `kind` | `'modal'` or `'pane'` |
| `surface`, `panel`, `parent` | ids of the host, the panel, the mount point |
| `parts` | `{ status, graphic, text, backdrop, pane }` — element ids |
| `motion`, `motionroot`, `motionkind` | the compiled AST, the element it applies to, the kind |
| `condition`, `lines` | the live predicate (function kept on the live record) and both lines |
| `interval`, `timeout`, `dwell` | timings in force |
| `revision`, `runs`, `phase`, `startedat`, `polls`, `termination` | lifecycle |
| `start` | the starter for this surface (live record only) |

`phase` is `idle`, `run`, `stopped`, `complete` or `absent`.

## 4 The starter, and why its name is a property

`startname` is **required**: it is the name the framework binds the starter to, and it must appear in the
block's `outputs`. Two consequences, both intended:

* several animations coexist in one pipeline — `startroll` and `startgate` do not collide;
* a duplicate name is refused rather than silently overwritten
  (`[ANIMATION] startname "<name>" already bound in this pipeline`).

```js
var GATEPARAMS = { condition: { inputs: ['retries'], fn: function (v, env) { return env.retries < 3; } } }
```
Call it with no argument to restart the declared motion, with a function to swap the predicate, or with a
patch:

```js
fn "gate" { … env.startgate(GATEPARAMS) … }
fn "gate2" { … env.startgate({ status: { html: '<b>Retrying…</b>' } }) … }
```

* no argument ⇒ `START` again: clock at zero, `startedat` reset, `runs += 1`, `polls = 0`
* `condition`, `status`, `completion`, `interval`, `timeout`, `dwell` only ⇒ `UPDATE` (retarget)
* `motion`, `restart: true`, or a start from `idle`/`stopped` ⇒ `START`
* the surface is gone ⇒ `{ phase: 'absent', termination: 'ABSENT' }`, still callable

`autostart: false` draws the surface, leaves `phase: 'idle'` and starts no timer; the starter is the only
way in.

## 5 Retargeting with `animationupdate`

```js
animationupdate "gatepatch" {
  id:         'loadergate'
  condition:  { inputs: ['apiresult'], fn: function (v, env) { return env.apiresult === undefined; } }
  completion: { html: '<b>Timed out — try again.</b>' }
}
```

One message, one record write, `revision += 1`. No DOM is built and no second poll is started: the tick
reads the predicate from the record on every pass, so a swapped condition takes effect on the next tick.
A missing target refuses with `[ANIMATION] update target absent: <id>`; an empty patch refuses with the
"at least one of" text.

## 6 The motion vocabulary

`motion` accepts a closed vocabulary of eight kinds, and is parametrised by your own SVG:

| kind | fields | native? |
|---|---|---|
| `roll` | `svg`, `distance`, `radius`, `duration` | no — desugars to translate + rotate |
| `spin` | `svg`, `period`, `origin` | no — desugars to rotate 0→360 |
| `translate` | `svg`, `distance` | no |
| `dash` | `svg`, `radius` | no — stroke offset |
| `fade` | `svg` | no — opacity 1→0, no loop |
| `pulse` | `svg`, `period` | yes |
| `colour` | `svg`, `matrix` | yes — fills from a colour matrix |
| `frames` | `svg` array, `every` | yes — a flipbook |

Common fields: `clock`, `duration`, `loop`, `easing` (`linear`, `ease-out`, `ease-in-out`), `origin`
(`'x y'` or an element id), `target`.

For full control there is a second form, `states` + routes, which is what every kind desugars into:

```js
motion: {
  clock: 'elapsed', duration: 2000, loop: true,
  states: [
    { at: 0,    pose: [ { command: 'TRANSLATE', target: 'card', x: 0,   y: 0 } ], interpolate: 'all' },
    { at: 2000, pose: [ { command: 'TRANSLATE', target: 'card', x: 96,  y: 0 } ] }
  ]
}
```

Rules worth knowing:

* `at` **xor** `after` on each state, exactly one; times strictly increasing; at most 512 states.
* Only named commands interpolate: `ROTATE`, `TRANSLATE`, `OPACITY`, `DASH`. `FILL` and `FRAMES` step.
* `every` on a command turns it into a step — `{ command: 'ROTATE', degrees: 0, every: 16 }` advances 1°
  per 16 ms. It is refused on `FILL`.
* Three clocks: `elapsed` (since start), `time` (milliseconds since midnight), `date` (epoch — use a
  stamp to anchor).
* A timeline's `duration` **is** its period: a clock needs three timelines (60 s + 60 s + 24 h), not one.
* `FRAMES` is a flipbook: `svgs` (≥ 2), `every` (frame period), `offset`, `loop`, parsed once at START.

## 7 Why JavaScript and not CSS

No `transition`, no `@keyframes`, no `<style>`. CSS carries the per-frame values the handler writes;
every state, every retarget and every clock lives in JavaScript, because a condition that must be
re-evaluated while the pipeline runs cannot live in a stylesheet. The frame writer is a `setTimeout`
chain at 16 ms, anchored to `Date.now()`, so a slow frame does not accumulate drift.

The motion applies to the element marked in your SVG; ids inside the SVG text are preserved, unnamed
elements get derived ids (`<id>-motion-<n>`), and only `document.getElementById` is used.

## 8 Accessibility

* Both lines are live regions: `role`, `aria-live`, `aria-atomic` are set from the line object.
* The modal is `role="dialog"` with `aria-modal="true"`; the graphic is `aria-hidden="true"`.
* The moving subtree never carries meaning: text lives in the status line.
* Nothing flashes faster than the configured cadence, and the completion line is announced with the
  `live` value you chose (`assertive` is the honest choice for an outcome).

## 9 Refusals

All begin `[ANIMATION] `:

```
block "<id>" must declare status.html as a string
block "<id>" must declare completion.html as a string
block "<id>" must declare condition.fn as a function
block "<id>" must declare startname as a non-empty string
startname "<name>" already bound in this pipeline
motion.kind "<kind>" requires <field>
unknown motion.kind: <value>
unknown motion.easing: <value>
unknown motion.clock: <value>
motion.states exceeds 512 entries
motion command FRAMES requires svgs as an array of at least two strings
motion command FRAMES cannot be interpolated
command target absent: <id>
update target absent: <id>
START requires STATUS
STOP requires COMPLETION
unknown ACTION: <value>
```

## 10 Examples

**A gate that closes when an API answers.** §1 and §2 above: modal, `spin`, condition on `apiresult`,
`startname: 'startgate'`.

**A pane that keeps its place.** Identical, but `paneanimation`: on STOP the completion line replaces the
animation and the pane stays put — use it for a status strip that should keep saying "done".

**Restarting a stopped pane.** `env.startgate()` re-enters at `K = 0`; `runs` becomes 2 and the same
surface is retargeted rather than rebuilt.

**Retargeting without a restart.** `animationupdate` with a new `completion` and condition (§5): the
graphic keeps its phase, only the finishing line changes.

**A flipbook in wall time.** `{ kind: 'frames', clock: 'date', start: { at: '2026-12-13T10:00:00+01:00' },
svgs: [f0, f1, f2, f3], every: 250 }` — at `10:07:13.400` the index is `1733 mod 4 = 1`.

**A clock face.** Three timelines, one per hand: second (60 states, 1 s), minute (60 states, 60 s), hour
(24 states, 1 h), all `clock: 'time'`. At 10:08:30 the hands read 180.0°, 51.0° and 304.25°.

**A stepped blink.** `{ command: 'OPACITY', value: 0.35, every: 500 }` — discrete, no interpolation, and
it does not repaint between steps.

**A diagnostic.** An unknown `motion.kind` refuses with `unknown motion.kind: <value>` and no surface is
drawn, so a broken block never leaves half a modal on screen.

## 11 What to read next

`PIPELINE-AUTHORING.md` for block syntax, `BLOCK-DISCIPLINE.md` for the rules a block author must keep,
`framework-dev-ref.md` for the compiler and handler entry points, `DOMQUERY-COMMANDS.md` §11 for the two
render messages these blocks send.

## 12 The object contract, and the two modal lifecycles

The animation object is one instance of the contract in `REFLECTIVE-OBJECTS.md`: it carries `id`, `kind`,
`parts`, `phase`, `revision`, `lastresult`, `describe()` and `remove()`, and — from this revision — its surface is
built through `PANEBUILD`, so it carries `data-pane-span` and can be inserted into a panel without losing its
frame clock. `startname`, `condition`, `lines` and `motion` are unchanged; the change is additive.

Two modal shapes now exist and must not be conflated:

| | `modalanimation` | `modalpanel` |
|---|---|---|
| status line | required — it is where the completion line lands | none |
| closes on | condition false → completion line → host removed after `dwell` | `close()`, `Escape`, backdrop |
| survives close | no | yes, hidden and reopenable |

An animation modal *exits*; a modal panel *hides*. The first is a verb-shaped outcome, the second is a shell.

## 12 What an animation assumes about its host

An animation placed inside a panel settles against a surface the panel has already settled: a panel's build does not
return until its own convergence stops, so by the time an animation block compiles, the width it measures is final for
that round. If the panel's settle reason was a non-convergence (`EXHAUSTED`, `INFEASIBLE`, `GUARDHELD`), the animation
inherits a legal but unsettled width — it builds, and it records that fact rather than refusing. A panel that later
re-applies a layout changes the width under the animation, and the animation's recorded signature is then stale:
re-open it with `relayout`, exactly as a pane is refreshed with `reflect()`.
