# ANALYSIS — documenting the relayout feature

Mode: ANALYSIS (semantic). Reads documentation and source, writes this artefact only. No matcher was
used; the instrument is the whole-file read, and every claim names a heading or a line.

Query verification: PASS. The order is "update all documentation to the new feature", which is a second
order beside the crash analysis; it is answered here in its own artefact, complete on its own, and it
does not reopen `ANALYSIS_RELAYOUT_BOOTCRASH.md`.

---

## 1 — REQUIREMENTS

R1. Document the feature at every surface a consumer actually reads: the command catalogue, the user
    reference, the actor model, the developer reference.
R2. Document the *mechanism* the feature depends on and that no document currently describes — the
    layout-measurement helpers — because that is the surface the boot crash came out of.
R3. Correct the drift the same edits expose, in the same cycle, rather than leaving a doc that contradicts
    the code beside a doc that describes it.
R4. Each proposal must quote the anchor it edits, so the writer slices rather than retypes.

## 2 — CONSTRAINTS

C1. Documentation only: no source file is edited by these proposals.
C2. A document describes the code **as materialised**. Where a sentence describes behaviour that P13-P16
    will change, the doc cycle runs after those proposals land — not before.
C3. No new vocabulary: the docs use the framework's own names (`RELAYOUT`, `relayout`,
    `REGISTERACTORAFTERHOOK`, `DISPATCHAFTERHOOKS`, `RELAYOUTAPPLYFIT`), not application words.
C4. Examples stay ES5, matching every existing doc (`PIPELINE-AUTHORING.md` §8).
C5. Line-number citations must be re-derived at edit time; a doc that cites a moved line is worse than a
    doc that cites a symbol.

## 3 — ISSUES

**I1 — the command catalogue has no `relayout` row, and its registry section predates P7.**
`docs/DOMQUERY-COMMANDS.md` (132 lines, read whole). §5 "Layout" is a twelve-row table (`:73-86`) whose
rows are `panelayout`, the five `check*`, the five `correct*` and `consolidatestyles`; there is no
`relayout`. §2 (`:18-24`) says the surface is "`domquerygetters`, `domquerysetters`, `domquerymessages`
in `renderactorprimitives.js`" and that `VALIDATEDOMQUERYCOMMAND` gates `properties.id` "except
`getviewport`, `getscreen`, `matchmedia`" — true of the code, but by a route the doc does not state: after
P7 the acceptance set is `messages ∪ getters ∪ setters`, so those three are admitted *because they are
getters*, not because the messages list happens to hold them. §4's "Registry authority" paragraph
(`:57-69`) states the older, stricter rule ("validates against `messages` … and it does **not** admit
`html`, `clear`, `remove`, `setattr`, `render` or `restorebodyhtml`"), cites
`js/actors/renderactorprimitives.js:21-36` — line numbers that moved when P7 added the union and
`palettegenerate` — and lists `settransformations` among the admitted names, which the `messages` array
read in the previous cycle does not contain.

**I2 — the user reference never mentions the pass, and lists a command set that omits it.**
`docs/framework-user-ref.md` (317 lines, read whole). F-10's `domquery` bullet (`:192-197`) enumerates
fourteen commands and ends "and others. See RENDERACTOR's dispatch for the full set" — `relayout` is not
among them. F-11's message-type list (`:253-262`) names `EXECUTEELEMENT`, `TASKRESULT`, `UPDATE`,
`EVENTTRIGGERED`, `REGISTEREVENTLISTENER`; `RELAYOUT` is absent. Nothing in the document tells an author
the fact that matters most about this feature: that a layout pass now follows every document-writing
message automatically, what it may change, and how to switch it off for one message.

**I3 — the actor model has no post-dispatch hook section.**
`docs/ACTOR-MODEL.md` (66 lines, read whole) documents actors, the message envelope, routing, ifaces,
event isolation and cancellation, and stops. `REGISTERACTORAFTERHOOK` and `DISPATCHAFTERHOOKS`
(added by F2 in `js/actors/actorcore.js`, called from `js/actors/mailactor.js:131-152`) are a framework
capability any actor can use, and the only trace of them in the documentation is nowhere. The docs table
in `README.md:16` describes ACTOR-MODEL as covering "dispatch, mailbox, broadcast, event isolation,
cancellation" — accurate, and precisely why the hooks are invisible.

**I4 — the dev reference predates the module and the message type.**
`docs/framework-dev-ref.md` (460 lines; this pass read F-1 to F-3, `:1-200`). The document's pattern is a
"Where implemented" table per construct (`:61-68`, `:114-118`, `:146-153`, `:185-189`), and the user ref
points at "DEV REF F-4" for message types (`framework-user-ref.md:255-256`). F-4 was not read in this
pass, so this artefact does not assert its content; what is established is that no read section names
`js/actors/renderactorrelayout.js`, `RELAYOUTTYPE` or the hook API, and that F-4 is where the message
vocabulary is attested to live.

**I5 — the measurement helpers are undocumented, and that is where the crash came from.**
`docs/STYLE-WALKER.md` (62 lines, read whole) documents `SUREWRITESTYLEATTRS` and `SUAPPLYSTEP` only. The
functions the overflow correction actually calls — `parselength` (`stylizerutilities.js:99-142`, the unit
table at `:106-117`, the throw at `:137-139`), `parseshorthandlengths` (`:190-201`),
`SUBUILDLAYOUTPROPERTYMAP` (`renderactorstyle.js:301-330`, eighteen properties at `:307`),
`SUCOMPUTEINTRINSICSIZE` (`:353+`) and `SUDETECTFONTSIZE` (called at `:302`) — appear in no document. A
reader of the docs cannot learn that an inline viewport length is fatal, which is what the crash was.
The same file also cites its source as `./js/factory/renderactorstyle.js` (`STYLE-WALKER.md:6`), while the
file lives at `js/actors/renderactorstyle.js` — a path drift of the same kind as I1's line drift.

**I6 — citation drift is a class, not an incident.**
Three of the four documents cite line numbers (`DOMQUERY-COMMANDS.md:58`,
`framework-dev-ref.md:97`, `STYLE-WALKER.md:14`), and every one of them moved during the last two cycles.
The fix is not "update the numbers": it is to cite the symbol and, where a number is genuinely useful,
to derive it in the cycle that writes the sentence.

## 4 — DEPENDENCIES

D1. P17's §4 rewrite depends on the post-P7 registry shape, which is materialised (`DOMQUERYCOMMANDREGISTRY`
    with `messages`, `getters`, `setters`, `idexempt`, `setterreqs`).
D2. P18's readiness sentence depends on P16; its `reorganise` sentence depends on P12; both are materialised
    or proposed in their own artefacts. Written before them, the sentence would describe code that does not
    exist.
D3. P19's hook contract depends on `actorcore.js` (F2, materialised) and `mailactor.js:131-152`
    (F7, materialised).
D4. P20 depends on P17-P19 for vocabulary consistency, and on F-4 being read first.
D5. P21 depends on P13 and P14: the unit table it documents is the one those proposals produce.
    **This is the ordering rule of the whole order: documentation follows materialisation.**

## 5 — AFFECTED FILES (read set, pinned)

| file | lines | sha256 | read |
|---|---|---|---|
| `docs/README.md` | 37 | `17b3c318615d75f33c5f1c51081492f1d1d3341f18ba9c4bc5ee2e68987849e0` | whole |
| `docs/DOMQUERY-COMMANDS.md` | 132 | `22859ce489706069bb3fcca96efba07000b8e41a020da41299167c96d9c625f5` | whole |
| `docs/ACTOR-MODEL.md` | 66 | `fa43ad26d64c3141ac9c9eb842593c763f44efc71b90e8a59d81051ff8f9ab12` | whole |
| `docs/PIPELINE-AUTHORING.md` | 106 | `1691cbd2da0d927cc002a3703e1ec7901982eb1990d26ddb5251245ab8293deb` | whole |
| `docs/framework-user-ref.md` | 317 | `c611621fa089b2f5ed3408069b220e3455b3000b721b42062e8efae215b2549f` | whole |
| `docs/framework-dev-ref.md` | 460 | `de0fdf9999f58e279031cd59e3c156b09be1e462aa89ffc3990b2cee76ea47d8` | `:1-200` (F-1 to F-3) |
| `docs/STYLE-WALKER.md` | 62 | `4cb726743bb1e09a1967e442a82825e53fd2110e40769dc05280328b8dcbc749` | whole |

Boundary: F-4 of the dev reference was not read, so no claim here describes it beyond its existence as
the message-type section the user ref points to. `PIPELINE-AUTHORING.md` was read whole and needs **no**
change (its §3 `domquery` row says "dispatches to RENDERACTOR", which stays true); it is listed here
because the order said "all documentation" and a document that needs nothing is part of the answer.

## 6 — WORK ITEMS

W1. Decide whether the pass gets its own document or a section in the user ref (P18 chooses a section,
    P21 creates a document — the split is by audience, not by size).
W2. Decide whether `docs/README.md` gains a row (it must, if P21 lands).
W3. Re-derive every line citation at edit time (I6).

## 7 — PROPOSALS

### P17 — `DOMQUERY-COMMANDS.md`: the command, and the authority that admits it

- ID: P17
- PROBLEM: I1. No `relayout` row; §2 and §4 describe the pre-P7 acceptance rule and cite moved lines.
- RATIONALE: this is the catalogue, so a command that exists and is not listed is the defect; the
  registry paragraph is the one a block author reads before writing a command, and it currently states a
  rule the code no longer applies.
- INTENDED CHANGE: in §5 "Layout", after the `| consolidatestyles | … |` row, add a row
  `| relayout | id; opt options | the pass report (see `framework-dev-ref.md`, the layout-pass section) |`;
  in §2, replace
  "`domquerygetters`, `domquerysetters`, `domquerymessages` in `renderactorprimitives.js` enumerate the surface; `VALIDATEDOMQUERYCOMMAND` gates `properties.id` (string) — except `getviewport`, `getscreen`, `matchmedia` — and the setters' declared requirements."
  with a sentence naming `DOMQUERYCOMMANDREGISTRY` and its five lists, stating that the acceptance set is
  `messages ∪ getters ∪ setters`, that `idexempt` names the three id-free getters, and that `setterreqs`
  is partial by design;
  in §4, replace the "Registry authority" paragraph so that it states the union, drops the
  `renderactorprimitives.js:21-36` citation in favour of the symbol name, and corrects the
  `settransformations` claim to whatever the array holds at edit time (it must be read, not assumed).
- AFFECTED FILES: `docs/DOMQUERY-COMMANDS.md`.
- AFFECTED SECTIONS: §2 (`:18-24`), §4 authority paragraph (`:57-69`), §5 table (`:73-86`).
- RELEVANT TERMS: command catalogue, acceptance set, registry list, id exemption.
- ACCEPTANCE CRITERIA: (a) `relayout` appears in §5 with its required properties and its response class;
  (b) no sentence in the file asserts that `messages` alone is the acceptance set; (c) every command name
  the file lists is present in one of the three accepted lists or is `canonical`; (d) no line-number
  citation to `renderactorprimitives.js` remains; (e) the file's other twelve §5 rows are unchanged.

### P18 — `framework-user-ref.md`: what an author must know about the pass

- ID: P18
- PROBLEM: I2. The pass is invisible to the audience the document serves, including its automatic
  behaviour and its off switch.
- RATIONALE: this document is the one place an author learns that a construct has side effects. An
  automatic pass that resizes and reorders is exactly such a side effect, and a per-message opt-out that
  nobody documents may as well not exist.
- INTENDED CHANGE: in F-10's `domquery` bullet, add `relayout` to the enumerated commands; in F-11's
  message list, add "`RELAYOUT` — run the layout pass on one element and return its report"; and add a new
  subsection after F-10's `domquery` bullet, "### The automatic layout pass", stating in that order: a
  pass follows every message whose handler writes the document; it runs after the response, coalesced to
  one pass per frame; it may `stretch`, `extend`, `shrink`, `reflow` and `reorganise` (same parent,
  never an element holding focus or containing a form control); it declines while
  `document.readyState === 'loading'`; it is switched off for one message with `RELAYOUT: 'off'` and
  tuned with `RELAYOUTOPTIONS`; and the `relayout` command is the synchronous form for a caller that
  needs the result.
- AFFECTED FILES: `docs/framework-user-ref.md`.
- AFFECTED SECTIONS: F-10 `domquery` bullet (`:192-197`), F-11 message types (`:253-262`), new subsection
  in F-10.
- RELEVANT TERMS: automatic pass, opt-out, pass options, report, transformation vocabulary.
- ACCEPTANCE CRITERIA: (a) `relayout` appears in F-10 and `RELAYOUT` in F-11; (b) the new subsection
  names the five transformations and the focus/form-control refusal; (c) it states the opt-out and the
  option key verbatim; (d) it states that the pass is post-response and the command is inline; (e) it
  does not describe the crash or any internal guard — that belongs to the dev ref.

### P19 — `ACTOR-MODEL.md`: post-dispatch hooks

- ID: P19
- PROBLEM: I3. A framework capability introduced for this feature is undocumented, so every future actor
  author will reinvent it.
- RATIONALE: the hook is generic — it takes an actor name, a handler and the message, and returns an env —
  and its contract has three non-obvious clauses that a reader must be told: the handler has already run
  and its `OUT` is passed in; a returned value replaces the env, `undefined` does not; and `OUT.result`
  may be a thenable, so the DOM may not be written yet.
- INTENDED CHANGE: add a section "## 8. Post-dispatch hooks" before `## 7. Invariants` (renumbering the
  invariants section to 9), stating `REGISTERACTORAFTERHOOK(ACTORNAME, FN)` and
  `DISPATCHAFTERHOOKS(ACTORNAME, ENV, MESSAGE, OUT)`, that `INVOKEHANDLER` calls the latter after the
  handler returns and before it returns its own result (`js/actors/mailactor.js`), that a hook's non-undefined
  return replaces the env, that a throwing hook is swallowed and the remaining hooks still run, and that
  `OUT.result` may be a promise so a hook that touches the document must handle both cases.
- AFFECTED FILES: `docs/ACTOR-MODEL.md`.
- AFFECTED SECTIONS: new §8; the invariants section moves to §9 and gains one invariant
  ("I-4. A hook never changes a message's response; `OUT` is read-only to it.").
- RELEVANT TERMS: after-hook, dispatch result, thenable, env replacement.
- ACCEPTANCE CRITERIA: (a) both function names appear with their signatures; (b) the call site is named
  by file and symbol; (c) the thenable clause is stated; (d) the response-immutability invariant is
  present; (e) no application vocabulary.

### P20 — `framework-dev-ref.md`: the module, the type, and the sites

- ID: P20
- PROBLEM: I4. The dev reference has no entry for `renderactorrelayout.js`, its provided names, its
  message type, or the hook API's implementation.
- RATIONALE: this document's contract is "which file, which function, which line", and the module is the
  newest construct in the tree. F-4 is where the message vocabulary is attested to live, so the type
  belongs there; the module belongs in a "Where implemented" table of its own.
- INTENDED CHANGE: read F-4 first (this pass read F-1 to F-3 only), then add `RELAYOUT` to the message
  vocabulary it lists; add a new layout-pass section numbered one past the last existing section (the
  numbering is read at edit time — this pass knows only that F-4 exists and that the file runs to 460
  lines), carrying a "Where implemented" table **keyed by the manifest row's `provides` list** (Q6) — one
  row per provided name, grouped by the module's own layering as the file shows it — plus a short paragraph
  pointing at `ANALYSIS_RELAYOUT_FRAMEWORK.md` and `REASONED_RELAYOUT_WIRING.md` for the why.
- AFFECTED FILES: `docs/framework-dev-ref.md`.
- AFFECTED SECTIONS: F-4 (message vocabulary), new F-14.
- RELEVANT TERMS: module row, provides, message type, where-implemented table.
- ACCEPTANCE CRITERIA: (a) every name in the manifest row's `provides` appears in F-14's table; (b) F-4
  lists `RELAYOUT`; (c) no function is claimed to live in a file it does not; (d) the section adds no
  algorithm narrative; (e) every line citation is derived at edit time or omitted.

### P21 — a document for the measurement helpers, and the index row that finds it

- ID: P21
- PROBLEM: I5. The helpers the correction stages depend on are undocumented, and the one document that
  could have carried them cites the wrong source path.
- RATIONALE: the crash was not a mystery of the pass — it was an undocumented unit table in a helper
  three layers below it. A document that states the unit table, the eighteen properties the map reads,
  and the policy "a value we cannot compute is not an overflow" would have made the failure legible
  before it fired.
- INTENDED CHANGE: create `docs/LAYOUT-MEASUREMENT.md` with sections: 1. `parselength(value, referencepx,
  viewportwidth)` — the unit table including the viewport units P13 adds, the keyword lengths, and the
  unknown-unit behaviour (`NaN`, not a throw); 2. `parseshorthandlengths`; 3. `SUDETECTFONTSIZE`;
  4. `SUBUILDLAYOUTPROPERTYMAP` — the eighteen inline properties, the recursion, and the fact that it
  reads `EL.style` and not the computed style; 5. `SUCOMPUTEINTRINSICSIZE`; 6. Invariants — a stage that
  cannot compute a value declines it rather than throwing (P14), and the pass contains a stage failure
  (P15). Then add a row to `docs/README.md`'s Documents table after the `STYLE-WALKER.md` row, and correct
  `STYLE-WALKER.md:6`'s source path to `./js/actors/renderactorstyle.js`.
- AFFECTED FILES: `docs/LAYOUT-MEASUREMENT.md` (new), `docs/README.md`, `docs/STYLE-WALKER.md`.
- AFFECTED SECTIONS: README's Documents table (`:9-19`); STYLE-WALKER's "Source" line (`:6`).
- RELEVANT TERMS: measurement helper, property map, reference length, total stage.
- ACCEPTANCE CRITERIA: (a) the unit table in the new doc matches the materialised `lengthfactors` entry
  for entry; (b) it states that the map reads inline style; (c) it states the unknown-unit behaviour that
  is actually in the code; (d) `docs/README.md` lists the new document; (e) `STYLE-WALKER.md` cites the
  path the file has.

## 8 — TERM INVENTORY

| term | definition | home |
|---|---|---|
| command catalogue | the table of DOMQUERY commands and their required properties | `DOMQUERY-COMMANDS.md` §3-§8 |
| acceptance set | the union of registry lists a command must appear in to be admitted | `renderactorprimitives.js` |
| id exemption | commands that need no `properties.id` | `idexempt` |
| after-hook | a function run after an actor handler, with the dispatch result | `actorcore.js` |
| measurement helper | a function that turns inline style into computed lengths | `stylizerutilities.js`, `renderactorstyle.js` |
| property map | per-element computed lengths built once per correction call | `SUBUILDLAYOUTPROPERTYMAP` |
| citation drift | a doc citing a line or path that has moved | this artefact, I6 |
| total stage | a stage that returns a value for every input, including bad ones | P14 |

## 9 — ACCEPTANCE CRITERIA (artefact level)

A1. Every one of the seven documents is accounted for: six need changes and `PIPELINE-AUTHORING.md`
    needs none, with the reason stated (§5).
A2. Each proposal quotes the anchor it edits — a table row, a paragraph, a Source line — so the writer
    slices from disk.
A3. The ordering rule is explicit: documentation follows materialisation (D2, D5), so P18 and P21 cannot
    be written before P12, P13, P14 and P16 land.
A4. No proposal asserts the content of `framework-dev-ref.md` F-4, which this pass did not read; P20
    carries that read as its first step.
A5. The drift class (I6) is answered by a rule — cite the symbol; derive a number at edit time — not by a
    one-off renumbering.

## 10 — REFERENCE INDEX

- `docs/DOMQUERY-COMMANDS.md:18-24` (§2 registry), `:57-69` (§4 authority), `:73-86` (§5 layout table).
- `docs/framework-user-ref.md:192-197` (domquery bullet), `:253-262` (message types), `:255-256` (pointer
  to DEV REF F-4).
- `docs/ACTOR-MODEL.md` whole; §7 invariants at `:62-66`.
- `docs/framework-dev-ref.md:61-68`, `:114-118`, `:146-153`, `:185-189` (the where-implemented pattern).
- `docs/STYLE-WALKER.md:6` (source path), `:8-15` (public entry).
- `docs/README.md:9-19` (Documents table), `:21-32` (Boundary).
- Source: `js/factory/stylizerutilities.js:99-142`, `js/actors/renderactorstyle.js:301-330`,
  `js/actors/renderactorcorrections.js:131-148`, `js/actors/renderactorrelayout.js` (the twelve provides),
  `js/actors/actorcore.js` (`REGISTERACTORAFTERHOOK`, `DISPATCHAFTERHOOKS`),
  `js/actors/mailactor.js:131-152` (the call site).

## 11 — FILE CYCLE ORDER (for a later blueprint)

| # | file | proposals | note |
|---|---|---|---|
| 1 | `docs/DOMQUERY-COMMANDS.md` | P17 | independent; the catalogue is the entry point |
| 2 | `docs/framework-user-ref.md` | P18 | after P12/P16 land; describes behaviour, not internals |
| 3 | `docs/ACTOR-MODEL.md` | P19 | independent of the pass; describes the hook mechanism |
| 4 | `docs/framework-dev-ref.md` | P20 | read F-4 first; consumes P17-P19's vocabulary |
| 5 | `docs/LAYOUT-MEASUREMENT.md` (new) + `README.md` + `STYLE-WALKER.md` | P21 | after P13/P14 land |

Notes the next blueprint must carry:
- Documentation files are not in the manifest, so there is no load order; the order above is dependency
  order only, and no gate from G1-G5 applies. The gate for these cycles is textual: the anchor was sliced,
  the claim is checkable against the materialised code, and the doc's own invariant list still holds.
- P21 creates a file. Creation is outside the string model's normal path; it is a `create: true`
  instruction with the whole document as `content`, or a directive, and the blueprint must say which
  before the cycle runs.
- P17-P21 are specified and anchored. Their next legal act is the semantic pipeline
  (FORMALIZATION → PROOF → REASONER) — not a blueprint, because they are not yet frozen.

## 12 — QUESTIONS RESOLVED (entering the semantic cycle)

Q1. **What makes a documentation claim formalisable?** A doc statement is *checkable* when it names a
    symbol that exists in the materialised tree — a function (`RELAYOUTPASS`), a message type
    (`RELAYOUT`), a command (`relayout`), a registry list (`idexempt`), a file. A sentence that names
    none is narrative, and narrative is not writable under this order. **Decision:** every clause in
    P17-P21 is expressed as one of three shapes — a row naming a symbol, a bullet naming a symbol, or a
    statement whose truth is a predicate over a symbol — so each can be proven or falsified.
Q2. **How does a doc proposal avoid proving statements about absent code?** By carrying its dependency as
    a *premise*. **Decision:** P18's readiness clause has the premise "P16 materialised", its
    `reorganise` clause "P12 materialised", and P21's unit table "P13 and P14 materialised". The
    formalisation therefore proves a conditional, which is true, instead of an unconditional claim, which
    would be false today.
Q3. **P21 creates a file.** **Decision:** the cycle expresses it as one `create: true` group carrying the
    whole document, and the `docs/README.md` row lands in the same cycle, because the index is the table
    whose owner must be edited together with the entry it records.
Q4. **P19 renumbers a section.** Adding §8 before the invariants moves them to §9. **Decision:** the
    renumber and the new invariant `I-4` are in the same cycle; a document with two §8s is worse than the
    unchanged document it replaced.
Q5. **P17's `settransformations` sentence is a claim about a list.** **Decision:** the replacement text is
    not authored here — the cycle reads `DOMQUERYCOMMANDREGISTRY.messages` at edit time and writes what is
    there. The formalisation records this as a *read step* inside the proposal (a precondition), not as a
    claim this artefact can make.
Q6. **P20's table cannot be keyed by families I invent (raised by O20.2).** Six families cover the
    functions the pass *calls*, and leave the module's own names — its state, its record, its trigger set,
    its message type, its report — with no row, even though the manifest's `provides` lists them. **Decision:**
    the table is keyed by the manifest row's `provides` list, one row per name, grouped only where the
    grouping is read from the file; the twelve names are enumerated at edit time, and the six families
    become a reading aid rather than the table's skeleton.
