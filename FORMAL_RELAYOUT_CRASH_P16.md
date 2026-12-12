# FORMALIZATION — P16 (no pass before the document is ready)

Proposal: P16 in `ANALYSIS_RELAYOUT_BOOTCRASH.md` §7, amended by Q10. Scope:
`js/actors/renderactorrelayout.js` — `RENDERRELAYOUTAFTER` (`:538-546`).

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| path | hook-triggered or explicitly commanded | `PATH` |
| readiness | the document's own state | `READINESS` |
| decision | schedule or decline | `DECISION` |
| token | the pending schedule, if any | `TOKEN` |
| boot write | a write issued by the loader | `BOOT-WRITE` |

## 2 — BNF

```bnf
<spec>      ::= <path> <readiness> <decision> <token>
<path>      ::= HOOK | COMMAND
<readiness> ::= LOADING | INTERACTIVE | COMPLETE | NODOCUMENT
<decision>  ::= DECLINE | SCHEDULE
<token>     ::= TOKEN <number> | NOTOKEN
<number>    ::= <digit> <number> | <digit>
<digit>     ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`; `<number>` is a right-recursive repetition.

## 3 — Declared decidable fragment of FOL

Sorts: `MSG` (finite), `STATE` (four constants), `DEC` (two constants), `ENV`.
Predicates: `Hook(m)` · `Command(m)` · `Ready(s)` · `Scheduled(m)` · `EnvUnchanged(m, e)` ·
`Boot(m)` · `Ran(p, m)`
No function symbols.

## 4 — Rules, postcedents, invariants

Rules:
- **TR16.1** `Hook(m) ∧ ¬Ready(s) → DECLINE ∧ ¬Scheduled(m)`
- **TR16.2** `Hook(m) ∧ Ready(s) → SCHEDULE`
- **TR16.3** `Command(m) → SCHEDULE` — the explicit path is not gated
- **TR16.4** `¬document → SCHEDULE` — the harness case

Postcedents:
- **PC16.1** `∀m, e . Hook(m) ∧ ¬Ready(s) → EnvUnchanged(m, e) ∧ ¬Scheduled(m)`
- **PC16.2** `∀m . Hook(m) ∧ Ready(s) → ∃t Scheduled(m)`
- **PC16.3** `∀m . Boot(m) ∧ ¬Ready(s) → ¬Ran(p, m)` — no pass runs on a boot write
- **PC16.4** `∀m . Command(m) → Ran(p, m)` — the command still runs inline and synchronously

Invariants:
- **INV16.1** the trigger set is unchanged; the gate is a precondition, not a filter on types
- **INV16.2** the hook still returns `ENV` on every path
- **INV16.3** nothing is scheduled, and nothing is cancelled, when the gate declines

## 5 — Derivations (LLM-EVALUATED)

**D16.1 — PC16.3 holds by TR16.1.** A boot write is a `Hook(m)` while `readyState === 'loading'`
(`document.readyState` is `loading` until the initial parse completes), so no schedule is created and no
pass runs; the trace's `showbootloader → … → RENDERRELAYOUTAFTER` path ends in a decline.
**D16.2 — PC16.1 is stronger than "no pass".** The hook must not mutate the env on the declining path
either, or the gate would be observable as a side effect. The implementation returns `ENV` unchanged, which
is also what the hook does today on an unsupported type.
**D16.3 — PC16.4 is the reason the gate lives in the hook.** Gating inside `RELAYOUTPASS` would gate the
command too; gating in `RELAYOUTSCHEDULE` would gate the viewport watcher as well. The hook is the only
site with exactly the right scope.
**D16.4 — PC16.2 and the coalescer.** The gate does not touch `RELAYOUTSTATE.SCHEDULED`, so a pass already
pending from a pre-`loading` write (impossible in practice, but not excluded by the code) is unaffected.

## 6 — Decidability conditions and the residue

Decidable: PC16.1-PC16.4 as a finite case split over path and readiness state.
Not decided here: whether `readyState === 'loading'` is the right proxy for "the document is assembled".
It is the only readiness signal the framework has (D4), and it is a *sufficient* condition for declining —
the residue is that a document that finishes parsing with an empty body still gets its first pass, which is
the behaviour wanted.
