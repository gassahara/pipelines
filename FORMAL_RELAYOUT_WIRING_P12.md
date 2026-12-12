# FORMALIZATION — P12 (transformation vocabulary, branch A as resolved by Q1)

Proposal: P12 in `ANALYSIS_RELAYOUT_WIRING.md` §7, amended by Q1. Scope:
`js/actors/renderactorrelayout.js` — `RELAYOUTPROPOSALS` (`:312-334`), `RELAYOUTAPPLYFIT`
(`:336-366`), `RELAYOUTPASS` (`:425`), `RELAYOUTSOLE`/`RELAYOUTSHARES` (`:171-190`).

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| census row | one measured element with its headroom and its role among siblings | `CENSUS-ROW` |
| headroom | parent content box minus the element's box on the horizontal axis | `HEADROOM` |
| role | sole, shared, or wrapper among its parent's element children | `ROLE` |
| proposal | a candidate transformation over one row | `PROPOSAL` |
| kind | one of `stretch`, `extend`, `shrink`, `reorganise`, `reflow` | `KIND` |
| dispatch branch | the code that applies a kind, with its guard | `DISPATCH-BRANCH` |
| focus guard | the predicate that refuses a move involving focus or a form control | `FOCUS-GUARD` |
| outcome | applied-and-kept, or rolled back | `OUTCOME` |

## 2 — BNF

```bnf
<spec>     ::= <census> <proposals> <dispatch> <outcome>
<census>   ::= <row> <census> | <row>
<row>      ::= ROW <address> <headroom> <role>
<address>  ::= <word> | NOID
<headroom> ::= HEADROOM <number>
<role>     ::= SOLE | SHARED | WRAPPER
<proposals> ::= <proposal> <proposals> | EMPTY
<proposal> ::= PROPOSE <kind> <address>
<kind>     ::= stretch | extend | shrink | reorganise | reflow
<dispatch> ::= <branch> <dispatch> | <branch>
<branch>   ::= BRANCH <kind> <guard>
<guard>    ::= FOCUSFREE | REFUSED
<outcome>  ::= KEPT <number> | ROLLEDBACK <number>
<number>   ::= <digit> <number> | <digit>
<word>     ::= <letter> <wordrest>
<wordrest> ::= <letter> <wordrest> | ε
<letter>   ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
<digit>    ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`. `<census>`, `<proposals>` and `<dispatch>` are Kleene closures; `<number>` and
`<wordrest>` are right-recursive repetitions. Every cycle has a terminating alternative, so each
non-terminal is productive.

## 3 — Declared decidable fragment of FOL

Sorts: `ROW` (finite), `PROP` (finite), `KIND` (five constants), `BRANCH` (finite).
Predicates: `Emitted(k, x)` · `Branch(k)` · `Dispatched(k, x)` · `SameParent(x, y)` ·
`HoldsFocus(x)` · `HasControl(x)` · `Wrapper(x)` · `Sibling(x, y)` · `Kept(x)`
No function symbols.

## 4 — Precedents, rules, postcedents, invariants

Rules:
- **TR12.1** `Headroom(x) > 0 ∧ Role(x) = SHARED` → `Emitted(reorganise, x)`
- **TR12.2** `Role(x) = SOLE ∧ Headroom(x) > 0` → `Emitted(stretch, x)`
- **TR12.3** `Overflows(x) ∧ Authored(x, width)` → `Emitted(reflow, x)` and `Dispatched(shrink, x)`
- **TR12.4** `HoldsFocus(x) ∨ HasControl(x) ∨ ¬SameParent(x, y)` → `Refused(reorganise, x)`
- **TR12.5** `Wrapper(w)` → `¬Sibling(w, x)` for the purposes of `Role`

- **TR12.6** `Moved(x) → Snapshot(x) = previousElementSibling(x)` and `¬Kept(f) → Restored(x)` by
  re-insertion before that sibling (Q9); the style snapshot alone cannot undo a move

Postcedents:
- **PC12.1** `∀k, x . Emitted(k, x) → Branch(k) ∧ Dispatched(k, x)` — no kind is produced and dropped
- **PC12.2** `∀x, y . Moved(x, y) → SameParent(x, y)`
- **PC12.3** `∀x . Moved(x, ·) → ¬HoldsFocus(x) ∧ ¬HasControl(x)`
- **PC12.4** `¬∃x . Emitted(unwrap, x)` — withdrawn, and absent from `<kind>`
- **PC12.5** `∀w, x . Wrapper(w) → ¬Sibling(w, x)`
- **PC12.6** `∀f . Moves(f) → Restorable(f)` — every reordering a fit performs can be undone exactly

Invariants:
- **INV12.1** the vocabulary in `<kind>` equals the set of branches in `<dispatch>`
- **INV12.2** a reorganisation is scored by the same acceptance test as a resize (P6/P10/P11 apply)
- **INV12.3** no transformation crosses a parent boundary

## 5 — Derivations (LLM-EVALUATED)

**D12.1 — PC12.1 fails before the change and holds after.** Before, `<dispatch>` contained a skip list
for three kinds no rule emitted: so the implication held vacuously for those, while the *intent* (a
dispatch for every kind) was false. After TR12.1-TR12.3, every emitted kind has a branch and the skip
list is gone; the implication is non-vacuous for all five.
**D12.2 — PC12.2 from TR12.4.** The refusal rule names `¬SameParent`, so a crossing move is refused by
construction; there is no branch that reorders across parents.
**D12.3 — PC12.5 is the surviving part of `unwrap`.** Withdrawal removes the transformation but keeps
the predicate: `Role` is computed over element children excluding wrappers, which is what makes a
single-child wrapper transparent to `RELAYOUTSOLE`.
**D12.4 — `reflow` cannot double-apply.** TR12.3 routes it to the `shrink` branch, so one tree cannot
receive both a `shrink` and a `reflow` for the same row; the emit rule fires once per row.

## 6 — Decidability conditions and the residue

Decidable: PC12.1-PC12.5 and INV12.1 as finite case splits over `Role`, `Headroom`, `Emitted` and
branch membership.
Not decided here: whether reordering improves the *reading* of a page. The acceptance test ranks by
area, and a reorganisation that leaves the area unchanged produces `gain = 0` and is rolled back by
P6's rule — so the transformation is a no-op unless it changes occupancy. That consequence is stated
rather than hidden: `reorganise` is only effective when moving an element changes the packing, which is
true for flex/grid parents and false for block flow with fixed heights.
