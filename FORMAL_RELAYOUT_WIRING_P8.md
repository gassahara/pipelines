# FORMALIZATION — P8 (per-cycle audit baseline)

Proposal: P8 in `ANALYSIS_RELAYOUT_WIRING.md` §7, amended by Q6. Scope: `.modes/audit_relayout.py`
(`gate3`) and the instruction generators under `.modes/`.

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| cycle | one file's instruction group and its execution | `CYCLE` |
| pre-image | the file's bytes immediately before that cycle | `PREIMAGE` |
| fallback | the pre-MODES backup used when no per-cycle image exists | `FALLBACK` |
| inventory | the ordered top-level declaration list of a file | `INVENTORY` |
| delta | what a cycle added or removed against its pre-image | `DELTA` |

## 2 — BNF

```bnf
<spec>     ::= <cycle> <pick> <compare> <delta>
<cycle>    ::= CYCLE <number> <file>
<file>     ::= FILE <word>
<pick>     ::= PERCYCLE <file> <number> | FALLBACK <file>
<compare>  ::= COMPARE <before> <after>
<before>   ::= BEFORE <number>
<after>    ::= AFTER <number>
<delta>    ::= CLEAN | REMOVED <number> | ADDED <number>
<number>   ::= <digit> <number> | <digit>
<word>     ::= <letter> <wordrest>
<wordrest> ::= <letter> <wordrest> | <digit> <wordrest> | ε
<letter>   ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
<digit>    ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`. All non-terminals reachable and productive. `<number>` is the right-recursive
closure of `<digit>`; `<wordrest>` is the right-recursive closure of `<letter>|<digit>` — both justified
as repetition with a terminating alternative.

## 3 — Declared decidable fragment of FOL

Sorts: `CYCLE` (finite), `FILE` (finite), `NAT` (counts).
Predicates: `PreImage(f, n)` · `Fallback(f)` · `Decls(f, n)` · `Delta(f, d)` · `Exists(f, n)`
No function symbols.

## 4 — Rules, postcedents, invariants

Rules:
- **TR8.1** `PreImage(f, n) → use(f, n)`
- **TR8.2** `¬PreImage(f, n) ∧ Fallback(f) → use(f, orig) ∧ Report(FALLBACK)`
- **TR8.3** `Delta(f) = Decls(after) − Decls(before)` for the *same* pre-image
- **TR8.4** the generator copies the target to `<slug>.C<n>.orig` before invoking the executor

Postcedents:
- **PC8.1** `∀f, n . Delta(f, n) = additions(f, n)` — a cycle's delta names that cycle's work
- **PC8.2** `∀f . ¬Exists(f, n) → Report(FALLBACK)` — the audit never silently substitutes
- **PC8.3** `∀f . removed(f, n) → Delta(f, n) ≠ CLEAN`

Invariants:
- **INV8.1** the baseline is never newer than the cycle it measures
- **INV8.2** a missing per-cycle image degrades to the old behaviour, never to a pass without a
  baseline

## 5 — Derivations (LLM-EVALUATED)

**D8.1 — the second-cycle defect.** With a single pre-MODES image, for the second cycle `n = 2` on the
same file, `Decls(before)` describes the state before cycle 1, so `Delta = additions(1) ∪ additions(2)`.
PC8.1 fails: the delta no longer names that cycle's work, and a removal made in cycle 2 can be masked
by an addition in cycle 1.
**D8.2 — PC8.1 after the change.** TR8.1 selects the image written by TR8.4 at the start of the cycle,
so `Decls(before)` is that cycle's pre-state and the delta is exactly its own work.
**D8.3 — PC8.2.** TR8.2 makes the fallback visible in the audit's output rather than implicit; the
criterion requires the message, so a reader can tell which baseline produced the row.

## 6 — Decidability conditions and the residue

Decidable: PC8.1-PC8.3 and INV8.1-INV8.2 as finite checks over file existence and two declaration
lists.
Not decided here: whether the *audit's* parser covers every declaration form; that is the audit's own
reach, recorded in its output and out of this proposal's scope.

Grammar validation: `PROOF_RELAYOUT_WIRING.md` §2.
