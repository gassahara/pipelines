# ANALYSIS — PANEL SPEC, REVISION 4: reconciliation with what was built

Status: analysis. This is the amendment the execution cycle owed (D-4) plus the reconciliation of every place
where the built system is narrower, wider or simply different from the specification. Nothing here is verified at
runtime; "implemented" means the code exists and parses, not that it has been exercised.

---

## 1 THE `settle` COLLISION — the owed amendment (closes D-4)

Revision 1-3 gave one name to two things. It cannot: `settle` is a **record** and `settleNow()` is the **verb**.
The record wins the name because it is read far more often than the verb is called.

| member | kind | meaning |
|---|---|---|
| `settle` | data | `{ rounds, generations, converged, reason, signature, history[≤8] }` |
| `settleNow(options)` | verb | drives the fixpoint of §2.6 to a stop condition |

Applied in place to `ANALYSIS_REFLECTIVE_OBJECTS.md` §2 and §4. Implemented in
`js/factory/reflectiveobject.js` as `REFLECTIVECONVERGE`, exposed as `settleNow`.

## 2 CONTRACT: SHAPE, NOT MEMBERSHIP (formal closing of A1 / D-14)

The four producers share a member **shape**; they do not share membership. The membership matrix as built:

| member | panel | pane | modalpanel | animation |
|---|---|---|---|---|
| `id` `kind` `parts` `phase` `revision` `lastresult` | ✓ | ✓ | ✓ | ✓ |
| `describe()` | ✓ | ✓ | ✓ | ✓ |
| `layout` `options` `content` `context` | ✓ | ✓ | ✓ | — |
| `settle` / `settleNow` | ✓ | ✓ | ✓ | — |
| `insert` | ✓ | ✓ (replace-in-one) | ✓ | — |
| `remove` `removeByTag` | ✓ | ✓ | ✓ | ✓ |
| `relayout` `reflect` | ✓ | ✓ | ✓ | ✓ |
| `setOptions` `getOptions` | ✓ | ✓ | ✓ | — |
| `open` `close` | — | — | ✓ | — |

An absent verb is **absent**, never a stub: `typeof anim.insert === 'undefined'` is the test a pipeline branches on.
The animation object is therefore a reflective surface with a narrower verb set, not a defective panel.

## 3 WHERE THE BUILD IS NARROWER THAN THE SPEC — gaps, not amendments

**3.1 RETRACTED — "the panel does not converge during the build".** This section originally amended the
requirement so that build decides once and `settle` stays null. That was wrong in kind: a requirement is not
something an implementation may redefine to match itself. The requirement stands as written in
`ANALYSIS_PANEL_SPEC.md` §7 — **the build converges and returns `SETTLE`** — and the implementation currently
fails it. See `ANALYSIS_PANEL_SPEC_R5.md` for the gap and the obligation it creates.

**3.2 The convergence driver sends one message per round, and the handler applies.** As specified. What was not
specified: the handler's `LAYOUT` action both decides and applies in a single dispatch, so a round is one message
carrying both the measurement and the effect. Recorded because it makes a round cheaper than §2.6 implied.

**3.3 `PANELAPPLY` writes widths directly.** `CONTAINERDISTRIBUTE` remains the older path used by `PANEBUILD`'s
`DISTRIBUTE` flag. The panel's own apply writes `width`, `flexDirection`, `flexWrap`, `gap` and
`data-pane-span`-derived widths itself, because the candidate's column width is already computed. Two mechanisms
exist; the newer one is authoritative for `LAYOUT`, and this is stated here rather than discovered later.

**3.4 `MODALPANEL` builds the host through `PANELBUILD` and does not create a backdrop.** `BACKDROPID` is returned
as `null`; the dim layer is inherited from `MODALFORM`'s path only for forms. A content modal that wants a dim
layer needs it added; recorded as a gap rather than a feature.

**3.5 `close()` hides, `remove()` destroys.** As specified in A13/A18, and now implemented: `close` sets
`phase: 'stopped'` and leaves `parts` intact; `PANELEDIT REMOVE` is the only path to `gone`.

## 4 MESSAGES AS BUILT

```
PANELEDIT   ACTION ∈ { INSERT, REMOVE, REMOVETAG, OPTIONS, LAYOUT, GETLAYOUT }
GETLAYOUT   { ID, RESERVE } → measurement + one-shot decision + PANES[]
MODALPANEL  ACTION ∈ { BUILD, OPEN, CLOSE }
```

`PANELEDIT` reply: `LAYOUT OPTIONS CONTENT CONTEXT CHANGED DESTROYED SIGNATURE APPLIED PINNED REASON`. `GETLAYOUT`
reply adds `W H N SP MINW MAXW GAP PANES[]`. `PANES[]` entries: `{ ID INTRINSICW INTRINSICH MINWIDTH TEXT BUTTONS
IMAGES SCROLL SPAN }` — the exact record `panelheuristics.js` consumes.

Refusals as built, all `[PANEL] `: `must declare objectname as a non-empty string`, `objectname "<n>" already
bound in this pipeline`, `insert requires an id, an element or an object`, `remove refused: subtree holds live
surface "<id>"`, `update target absent: <id>`, `unknown ACTION: <v>`. `REMOVETAG` additionally returns `ENTRIES`
(≤3) and `MATCHED`.

## 5 REVISIONS AND TRACES — the three that must be recorded side by side

| string | lives in | value |
|---|---|---|
| `heuristicrevision` | `layout.heuristicrevision` | `h2` — the scoring tables that produced the decision |
| `objectrevision` | `describe().objectrevision` | `r1` — the object contract that produced the shape |
| `settle.signature` | the fixpoint record | the measurement projection that produced the round |

A layout complaint is answerable only with all three: which rules, which contract, which measurement.

## 6 ACCEPTANCE ROWS — reclassified

The rows of `ANALYSIS_PANEL_SPEC.md` §13 and the earlier D/E/B/C rows are now split by what can honestly be said:

| claim | status after this cycle |
|---|---|
| E-1 every producer returns the §2 shape | **implemented** (D-14 governs membership) |
| E-2 `insert` moves; timers survive | **implemented**, unverified |
| E-3 removal guard refuses with the holder named | **implemented**, unverified |
| E-4 `h2` reproduces the benchmarks | **by hand only** — no harness; the arithmetic stands in `ANALYSIS_PANEL_PROTOCOL_V2.md` §7-§9 |
| E-5 sidebar competitiveness | **implemented**, now conditioned on the edge predicate (A7) |
| E-6 `UNPINNED` reported | **implemented as `PINNED:false` + `REASON`** in the `LAYOUT`/`OPTIONS` reply — a weaker form than the spec's post-condition, so the spec is amended to name the reply fields |
| E-7 example coverage | **satisfied** — 22 examples across `PANEL-BLOCKS.md` and `REFLECTIVE-OBJECTS.md` |
| E-8 compiler containment | **implemented and probed**: no `document.` and no measurement member in either compiler |
| C3 `removeByTag` sees a live animation | **implemented** — the animation registers in `PANELSURFACES` |
| B10-B12 one message per verb | **implemented by construction** in `REFLECTIVESEND` |
| D1-D7 convergence behaviour | **unverified** — no browser has run this |

## 7 WHAT REMAINS OWED TO THIS MODE

1. **`E-6` in the stricter form.** `UNPINNED` is reported as reply fields, not as a settle reason; the spec now says
   so (below), but if the stronger form is wanted it is a later amendment plus one line in the handler.
2. **`E17b` — the sidebar refusal example** was referenced in the proof ledger and given a home in
   `PANEL-BLOCKS.md` E17; no further numbering owed.
3. **The backdrop gap (3.4).** Either `modalpanel` gains a dim layer or the documentation says plainly that it has
   none. It currently says `BACKDROPID: null` in `DOMQUERY-COMMANDS.md` §12, which is honest but easy to miss.
4. **Nothing about `h2`'s constants.** Tuning them is not an analysis act; it needs a running page.

## 8 NET EFFECT OF THIS REVISION

The specification and the code now describe the same system: five amendments (the `settle` rename, build-decides-
once, the two apply mechanisms, the `UNPINNED` reply form, the modal backdrop gap) and one clarification that was
already true but unstated (a round is one message that both measures and applies). Every earlier contradiction
between `ANALYSIS_*` and `LEDGER_panels.md` is closed here or explicitly carried in §7.
