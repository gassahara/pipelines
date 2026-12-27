# docs/example — one runnable application

Three files, no build step, no dependencies beyond this repository:

```
docs/example/index.html                  host page + boot descriptor
docs/example/pipelines/hello.js          root program: 5 stages, ledger, cues, triggers
docs/example/pipelines/hellostyle.js     front module: 1 stage, styler + measurement chain
```

## Run it

Serve the repository root (the page reaches the framework through a relative script path, so any static server
whose root is the repo works):

```sh
python3 -m http.server 30005 --directory .        # from the repository root
```

then open `http://localhost:30005/docs/example/`. Type a name and press the button. The status line under the
title is measured, not authored: it is written by the `look` stage from what `verifycontrast` and
`checkfocusvisibility` answered about the live DOM.

## What each part proves

| part | contract | where it is enforced |
|---|---|---|
| `index.html` | bootloader script before one descriptor call; `#bootloader` + `#approot`; four global witnesses | `js/bootloader.js` `normalizeconfig`, `:1500`, `:1516-1517` |
| `helloprobe` | a probe is an ordinary function returning a value | `:1517` only checks it exists and is callable |
| `pipeline('hello','hello',{baseenv})` → `run(p, opts)` | a pipeline is a value; `autorun:false` / `compileonly:true` returns it unrun | `js/parser.js:3611`, `:5506` |
| `content`, `typed`, `clicked` declared before `boot` | a stage's trigger registers when the stage is visited, so a responder must exist before anything can emit its cue | `registereventstage`, `js/parser.js:5118`; watch registration `:5171` |
| `triggervalue {variable:'contentboolean', interval:150}` | polls the watched slot, clears it, then fires | `js/actors/renderactors.js:657-677` |
| `fn` returning `{ contentboolean: true }` | a cue is a **literal `true`**; `1` or `'true'` never pulses | `js/parser.js:3902-3905` |
| `triggerelement {sourceid:'namefield', event:'input'}` | element events are limited to `click,input,change,hover,mouseexit`; the payload carries `TARGETID`, never the field's value | `js/parser.js:7214`, `:7077`; payload `js/actors/renderactors.js:431-434` |
| `domquery {COMMAND:'getvalue', properties:{id:'namefield'}}` | reading the DOM is a block, with a declared output | `js/actors/renderactorhandlers.js:38-45` |
| `writer` returning `{id:'card', html}` | target = returned id, then `targetlabel`, then `env.approot`; the html must be declarative markup; text is escaped **by the body**, not by the writer | `js/parser.js:6148-6151` |
| the hidden `writerproof:<block id>` span | the writer proves its own write; a failed proof throws | `js/parser.js:6154-6155`, `:6200-6208` |
| `styler {dom:['approot'], rules, axes}` | rules are data (`{id|tag, axis, style}`), applied as inline styles from the root down | `bothblock('styler', …)`, `js/parser.js:8386` |
| `domquery verifycontrast` / `checkfocusvisibility` | check commands answer `{VIOLATIONS: rows}` — read back, do not trust the apply report | `OPTIMIZERCOMMANDHANDLER`, `js/parser.js:8959` |
| `domquery relayout {id:'approot'}` | an explicit re-fit pass rooted at the surface the chain just changed | `js/actors/renderactor.js:584-597` |

## Observed, 2026-12-25 (Chromium 1228, 1180×820)

```
page errors                     0
console faults                  0
#approot inline style after boot color: rgb(19,26,38); background-color: rgb(244,246,250);
                               font-size: 17px; line-height: 1.5; padding: 28px
status line (1180 px)           roomy · 17px · contrast violations 0 · lowest ratio — · focus audit rows 2
after typing "Ada" + 2 clicks   card text "hello, Ada" · count 2 · ledger {name:'Ada', count:2, at:…}
after resizing to 520 px        narrow · 15px · padding 14px · scaffold max-width none
WATCH.hello after settling      {contentboolean: false, lookboolean: false}   (slots drained, as designed)
```

The band, font size, padding and measure change because `lookrules` reads `getviewport` — not because a
stylesheet has media queries. There are no CSS custom properties, no classes and no `data-*` attributes in this
example; appearance is one authored rule table handed to the styler.

**`focus audit rows 2` is not a failure.** `SUCHECKFOCUSVISIBILITY` (`js/actors/renderactors.js:1778-1787`)
looks only at *inline* `outline`, and no rule shape or optimizer in the framework can express `:focus`
(`docs/STYLE-WALKER.md` shapes: id/tag/class/`state:{attr,value}`). So a nonzero count means "no inline outline
declared", not "no focus ring" — the browser default ring is still there. Naming `outline` in a rule row would
make the count zero and the ring permanent, which is a worse page.

## A second example: `compose/`

`docs/example/compose/` is the runnable proof of the composition kinds — a board, a card built detached and
inserted, a title, label, input, select and button, a modal opened, closed and dismissed by Escape, animations
started, patched and retired, writer markup sanitised at the actor, compiler refusals enumerated, and the
`boardlayout` **arrange** mode ranking two measured cells into a CSS grid. See `docs/COMPOSITION.md` §0 for what
was observed.

## What this example deliberately leaves out

* **Surfaces** — retired 2026-12-25 with the kinds: `board`, `card`, `modalpanel`, `modalform` now refuse as
  `unknown block type`, and their history is marked as such in **`docs/OBJECTS.md`**. Composition has no surface
  to get wrong.
* **`api` / `fetch`**: they need an HTTP target and, without `window.__API_CONFIG__`, refuse
  `AUTH_URL_ABSENT` (`docs/USER-APP-GUIDE.md` §11). `io` blocks are the descriptor-only path.
* **`fnencapsulation`, refs, `deps`**: sharing devices. The framework offers them, `docs/PIPELINE-AUTHORING.md`
  asks you not to reach for them first, and this example needs none.
* **ASCII sheets and layout rectification**: `docs/ASCII-LAYOUT.md`, `docs/DEV-STAGES.md`.
