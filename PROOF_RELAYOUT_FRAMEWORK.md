# PROOF — relayout framework capability (P1-P5)

Every obligation below is stated against the corrected FORMAL texts (iteration 2 of the
ANALYSIS-REASONER-CYCLE), with the expected result a checker or an observation must produce and the
counterexample condition that would falsify it. Evidence labels follow the mode: `EXTERNALLY-EXECUTED`
records a real run with its command and exit status; `LLM-EVALUATED` records an explicit derivation.

A generated proof program is not a run program: nothing here is claimed to have executed the DOM.

## 1 — Evidence already obtained

| what | label | record |
|---|---|---|
| P1 grammar: symbol closure, productivity, term-to-symbol existence | EXTERNALLY-EXECUTED | `python3 bnf_check.py FORMAL_RELAYOUT_FRAMEWORK_P1.md --terms terms_P1.txt` → `BNF CHECK: PASS`, exit 0 |
| P2 grammar (after start-symbol correction) | EXTERNALLY-EXECUTED | `… P2.md --terms terms_P2.txt` → `PASS`, `start <spec>`, exit 0 |
| P3 grammar | EXTERNALLY-EXECUTED | `… P3.md --terms terms_P3.txt` → `PASS`, exit 0 |
| P4 grammar (after start-symbol correction) | EXTERNALLY-EXECUTED | `… P4.md --terms terms_P4.txt` → `PASS`, `start <spec>`, exit 0 |
| P5 grammar (after start-symbol correction) | EXTERNALLY-EXECUTED | `… P5.md --terms terms_P5.txt` → `PASS`, `start <spec>`, exit 0 |

The first run of the checker reported `<hookcall>`, `<triggerset>`, `<message>`, `<response>`,
`<transition>` and the report non-terminal as unreachable from the declared start. That is a defect
in the grammar's shape — a fragment no derivation from the start can reach — and it was corrected by
a `<spec>` production rather than argued away. The re-run is the evidence above.
Not covered by any tool: derivation consistency, mapping adequacy, and every FOL obligation.

## 2 — P1 obligations

O1.1 Serialisability. Expected: no element-sort term occurs in any `report` derivation, so
`JSON.stringify` round-trips it. Counterexample condition: any grammar path that admits an element
term, or a builder that copies `elementref` from `LCCHECKOVERLAPDOC`'s violation
(`renderactorcorrections.js:89`) into `REMAINING`.
O1.2 Caps and totals. Expected: `|written| ≤ 200 ∧ writtenTotal ≥ |written|`, likewise `remaining`.
Counterexample condition: a total that counts only the kept list, or a cap applied without a total.
O1.3 Monotone counter. Expected `passno(r') = passno(r) + 1`. Counterexample: a reset on reload that
makes two reports share a number.
O1.4 Order fidelity. Expected `stages(r)` is the ladder order restricted to rows that ran.
Counterexample: a row appended out of order by the report builder.
O1.5 Accounting. Expected every rejected transformation appears with `kept = false`. Counterexample:
a batch that drops refusals, which is the accounting form of a silent rollback.

## 3 — P2 obligations

O2.1 One schedule per writing message. Expected: `W(t) ∧ ¬self(t) ∧ ¬off(m) ⟹ ∃! k`.
Counterexample: two schedulers installed (the hook registered twice) producing two tokens.
O2.2 No read trigger. Expected: no `GET*`, `CHECK*`, `VERIFY*`, `MATCHMEDIA`, `PROPERTY` in
`RELAYOUTTRIGGERTYPES`. Counterexample: a handler that writes as a side effect of a read (e.g. a
`property` call to `setAttribute`) — the type would be a read by name and a write by effect. This is
the one place where the type-name rule and the behaviour could disagree; it is recorded, not
resolved by the name.
O2.3 No self-trigger. Expected: `RELAYOUT ∉ W`. Counterexample: adding the command to the set while
"completing" it.
O2.4 Response before pass. Expected ordering `response < pass`, derived from
`DISPATCHRESPOND` running after the behaviour returns (`actorcore.js:115-130`) and the hook
scheduling on the next frame. Counterexample: a hook that calls `RELAYOUTPASS` inline.
O2.5 One watch. Expected `RELAYOUTWATCHED` set at first install. Counterexample: two
`orientationchange` + `resize` listeners double-scheduling — harmless for correctness because of
coalescing, harmful for the `fires = 1` property.
O2.6 Two name tables. Expected `RELAYOUT` in `MESSAGETYPES` (`messageregistry.js:1-120`) **and**
`RENDERACTORNAMES` (`renderactor.js:29-93`). Counterexample: dispatch working while probes reading
`RENDERACTORNAMES` report the type as absent.

## 4 — P3 obligations

O3.1 Bounds. Expected `mw(k) ≤ w'(k) ≤ pw(k)` after every kept transformation. Counterexample found
during evaluation of the *first* reading: two siblings sharing a row, each raised to `pw`, gives
`Σ w' > pw` — the pass manufactures the overflow its guard then repairs, and `U'` can fall. Corrected
in iteration 2 (A2/R3.2: a shared row takes a `flexGrow` share). Against the corrected rules the
obligation holds.
O3.2 No manufacture. Expected: for every kept τ, `violations(after) ≤ violations(before)`.
Counterexample: the same sibling case, and a wrapper inserted inside a wrapper where the outer one no
longer matches `insidescrollwrapper`.
O3.3 No stale fit. Expected: every `fr(k, p)` from a previous pass is refreshed or withdrawn.
Counterexample: an element re-emitted by the app under the same id with a framework width left in
`style` — the record must be reconciled against the live attribute, not trusted by id alone.
O3.4 Idempotence. Expected: an immediately following pass over an unchanged document yields no
transformation with `gain ≥ m`, hence `U'' = U'`. Counterexample: `extend` with `slack` recomputed
from the *current* height rather than from `mh`, which ratchets upward every pass.
O3.5 Termination. Expected: at most `VA / m` kept steps per pass, each guard stage bounded by
`LCCORRECTIONMAXITER = 32` (`renderactorcorrections.js:1`), and `OPTIONS.passes ≤ 2` by default.
Counterexample: a transformation whose effect is undone by the guard each round — the ratchet in the
other direction; caught by O3.2.
O3.6 Rollback exactness. Expected: `style(k)` after equals the snapshot string byte for byte.
Counterexample found during evaluation: per-property restoration of a property that was *absent*
before leaves an empty declaration in the attribute. Corrected in iteration 2 (R3.8 —
`setAttribute('style', SNAPSHOT)`).
O3.7 Fixed safety. Expected `f(k) ⟹ w'(k) = w(k)`. Counterexample: a shrink that treats an authored
`width` as its own because the record's ids collided.
O3.8 Focus and control safety. Expected: `A4 ⟹ ¬hf(k) ∧ ¬hc(k)`. Counterexample: reorganising a
container whose descendant holds focus, which moves the caret and the reading position.
O3.9 Shared-row share. Expected: `Σ_{s ∈ row(k)} w'(s) ≤ pw(k)`. Counterexample: `flexGrow` applied
to a container whose parent is not a flex container — the property is inert and the gain is 0, so
the transformation must be scored 0 and rejected rather than counted.
O3.10 Reflow linearisation. Expected: `cols ∈ {1,2,3,4}` so `cols × mw` is four ground comparisons.
Counterexample: `cols` left unbounded, which makes the obligation nonlinear integer arithmetic —
undecidable, so the obligation would have to be withdrawn rather than proven.

## 5 — P4 obligations

O4.1 Membership is message-only. Expected `mem(relayout) = message`. Counterexample: adding it to
`domquerysetters` to "make the compiler see it".
O4.2 No false requirement. Expected: the validator's setter rule never fires for `relayout`.
Counterexample: any setter membership, which produces a refusal for every well-formed call.
O4.3 Id required. Expected: a call without `id` is refused with the missing-id diagnostic, not
silently skipped. Counterexample: `id_exempt` membership.
O4.4 Dispatch key. Expected: dispatch resolves through `ACTORCONSUMERS['RENDERACTOR:RELAYOUT']`,
which requires the uppercase string (`messageregistry.js:164-165`). Counterexample: registering with
the type function rather than its `typename`.
O4.5 Accepted-set agreement. Expected: the compiler's accepted command set equals
`domquerymessages`. **UNDECIDABLE in this cycle** — the compiler's dispatch is in
`js/factory/blockcompilersblocks.js` (627 lines, unread), so no evaluation can establish it. It is
not treated as proven; the row is carried open.

## 6 — P5 obligations

O5.1 No nesting. Expected `INPASS = true ⟹ refuse("reentry")` and no DOM write. Counterexample: a
guard corrector that calls back into `RELAYOUTPASS`.
O5.2 One fire per token. Expected `fires(k) ≤ 1`. Counterexample: a token cleared after the fire
rather than before, so a re-entrant schedule reuses it.
O5.3 Monotone counter. Expected `PASS` strictly increases per fire. Counterexample: two passes in
different frames sharing a number because the counter lives per-schedule rather than per-pass.
O5.4 Serialisable report. Same obligation as O1.1, tested at the mailbox boundary rather than at the
builder.
O5.5 Marker discipline. Expected `unwrap(k) ⟹ marked(k)`; the corrector's `div` is unmarked today
(`renderactorcorrections.js:157-160`). Counterexample: unwrapping by shape — two nested `div`s with
`overflow:scroll` are indistinguishable, so shape-matching removes authored wrappers.
O5.6 Bounded work. Expected: one fire is bounded independent of document size. Counterexample: a
guard stage whose convergence depends on the document being small.

## 7 — What these obligations do not establish

- They do not establish that the pass improves any particular page; they establish that when it does
  act, it stays inside its declared bounds and reports truthfully.
- They do not establish rendering outcomes: `U` is a measured quantity, and no obligation here is a
  claim about the browser's final paint.
- They do not establish the two unread rows (O4.5 and the locator for P2's call site).
