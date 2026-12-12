# FORMALIZATION — P6 (deferred-write scheduling)

Proposal: P6 in `ANALYSIS_RELAYOUT_WIRING.md` §7. Scope: `js/actors/renderactorrelayout.js`
(`RENDERRELAYOUTAFTER`), informed by `mailactor.js:131-152` (`OUT.result` binding) and
`renderactorprimitives.js:104-127` (`WITHELEMENTRETRY`).

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| after-hook | the function called once per dispatched message with the handler's result | `AFTER-HOOK` |
| message type | the string naming the dispatched message kind | `MESSAGE-TYPE` |
| trigger test | membership of the type in the schedule set | `TRIGGER-TEST` |
| suppression | an explicit per-message opt-out | `SUPPRESSION` |
| thenable result | a handler result that settles later | `THENABLE-RESULT` |
| record invalidation | clearing the record when a write replaces a subtree | `RECORD-INVALIDATION` |
| first schedule | the schedule performed at message receipt | `FIRST-SCHEDULE` |
| second schedule | the schedule performed when the result settles | `SECOND-SCHEDULE` |
| settled tree | the document after every in-flight write has landed | `SETTLED-TREE` |

## 2 — BNF

```bnf
<spec>       ::= <hook> <guard> <invalidate> <plan>
<hook>       ::= HOOK <msgtype> <msgid> <out>
<msgtype>    ::= TYPE <cmd>
<msgid>      ::= ID <cmd>
<out>        ::= OUT <result>
<result>     ::= THENABLE | PLAIN
<guard>      ::= <trig> <off>
<trig>       ::= SUPPORTED | UNSUPPORTED
<off>        ::= SUPPRESSED | ACTIVE
<invalidate> ::= CLEARED | PRESERVED
<plan>       ::= <first> <second>
<first>      ::= SCHEDULE <msgid> <trigger>
<second>     ::= ARM <outcome> | NOARM
<outcome>    ::= RESOLVED <msgid> <trigger> | REJECTED <msgid> <trigger>
<trigger>    ::= TRIGGER <cmd>
<cmd>        ::= <letter> <cmdrest>
<cmdrest>    ::= <letter> <cmdrest> | <digit> <cmdrest> | ε
<letter>     ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
<digit>      ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`. No production is left-recursive. `<cmdrest>` is right-recursive; it is the
Kleene closure of `<letter>|<digit>` and is justified as such (see `terms_P6.txt`).

## 3 — Declared decidable fragment of FOL

Sorts: `MSG` (the messages dispatched in one session), `PASS` (the passes that ran), `TOKEN`
(the pending schedule token, at most one per instant). All three are finite.

Predicates (monadic and binary only, no function symbols):
`Hook(m)` · `Supported(m)` · `Suppressed(m)` · `Thenable(m)` · `Scheduled(m)` ·
`Ran(p, m)` · `Observes(p, settled)` · `Pending(token)` · `After(p1, p2)`

Formulas are guarded implications over the finite sorts, with at most two quantifier alternations and
no equality between distinct sorts. Decidability: because every sort is finite and no function symbol
occurs, each formula has a finite set of ground instances; the fragment is decided by enumeration. It
is deliberately weaker than full FOL, which is undecidable.

## 4 — Precedents, transformation rules, postcedents, invariants

Precedents (state before the hook body runs): `Hook(m)` holds; `m` carries `TYPE` and `ID`;
`OUT.result` is either a thenable or a plain value.

Transformation rules:
- **TR6.1** `Pending(null) ∧ Supported(m) ∧ ¬Suppressed(m)` → `Pending(t') ∧ After(nextframe, now)`
- **TR6.2** `Pending(t) ∧ Supported(m)` → `Scheduled(m) ∧ Pending(t)` (coalesced; no second frame)
- **TR6.3** `Pending(null) ∧ resolved(m)` → `Pending(t'')` (a real second schedule)
- **TR6.4** `Pending(t) ∧ resolved(m)` → `Pending(t)` (coalesced; the pending pass already covers it)
- **TR6.5** `Pending(any) ∧ rejected(m)` → the same as TR6.3/TR6.4 by the same rule

Postcedents:
- **PC6.1** `∀m . Hook(m) ∧ Supported(m) ∧ ¬Suppressed(m) → ∃t Pending(t) ∨ Scheduled(m)`
- **PC6.2** `∀m . Hook(m) ∧ Thenable(m) → Scheduled(m) ∨ ∃t Scheduled'(m)`
- **PC6.3** `∀m . Hook(m) ∧ Thenable(m) → ∃p . Ran(p, m) ∧ Observes(p, settled)`
- **PC6.4** `∀m . rejected(m) → ¬UnhandledRejection`

Invariants:
- **INV6.1** At most one pending token exists at any instant.
- **INV6.2** No pass is scheduled for a type outside the trigger set, or for `RELAYOUT` itself.
- **INV6.3** The hook mutates neither `ENV` nor `OUT`.

## 5 — Derivations (LLM-EVALUATED)

**D6.1 — PC6.3 holds in both orderings.** Let `m` be thenable. Two cases:
(a) *resolves before the next frame.* TR6.1 set a token; TR6.4 finds it pending and coalesces; the
frame runs the pass after the microtask queue drained, so the write has landed and `Observes(p, settled)`.
(b) *resolves after the pass ran.* The pass cleared the token; TR6.3 therefore creates a new one, and the
following frame runs a pass on the settled tree. Either way PC6.3 is satisfied; no third case exists
because the resolution and the frame are totally ordered.
**D6.2 — INV6.1 holds.** The only token-setter is TR6.1, guarded by `Pending(null)`; TR6.3 sets a token
only under the same guard. TR6.2 and TR6.4 never set one.
**D6.3 — PC6.1 is independent of the thenable arm.** TR6.1 alone satisfies it; the arm cannot weaken it
because it only adds schedules.

## 6 — Decidability conditions and the residue

Decidable: membership in the trigger set, the guard ordering, PC6.1/PC6.2, INV6.1/INV6.3 — all are
finite case splits over `Supported`, `Suppressed`, `Thenable`, `Pending`.
Not decided here: the *timing* of a frame against a promise resolution is a property of the host
scheduler, not of the program text; PC6.3 is proven over the abstraction "resolution is totally ordered
with the frame", which is true of every browser event loop and is stated as an assumption rather than
proven. Nothing in this fragment depends on how long `WITHELEMENTRETRY` waits.

Grammar validation: recorded in `PROOF_RELAYOUT_WIRING.md` §2 (`bnf_check.py`, exit status quoted).
