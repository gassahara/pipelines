# FORMALIZATION — P22 (one context, resolved once, carried by the message)

Proposal: P22 in `ANALYSIS_RELAYOUT_BOOTCRASH.md` §7, amended by Q11. Scope:
`js/actors/renderactorrelayout.js` — `RELAYOUTMEASURE` (`:192-254`), `RELAYOUTVIOLATIONCOUNT`,
`RELAYOUTAPPLYFIT` (`:336-366`), `RELAYOUTAPPLYROW` (`:279-300`), `RELAYOUTTYPE` (`:566-569`),
`RENDERHANDLER_RELAYOUT` (`:571-583`); `js/actors/renderactorcorrections.js` helper signatures.

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| entry | a message dispatch or a direct call into the pass | `ENTRY` |
| pin | dimensions supplied by the caller | `PIN` |
| resolution | where the context comes from | `RESOLUTION` |
| distribution | what each stage receives | `DISTRIBUTION` |
| measurement | a before/after pair behind the gain | `MEASUREMENT` |
| denominator | the viewport area a utilisation divides by | `AREA` |

## 2 — BNF

```bnf
<spec>         ::= <entry> <resolution> <distribution> <measurement>
<entry>        ::= MESSAGE <id> <pin> | DIRECT <id> <pin>
<id>           ::= <word>
<pin>          ::= PIN <number> <number> | NOPIN
<resolution>   ::= RESOLVE <source>
<source>       ::= PIN | DOCUMENT
<distribution> ::= <stage> <distribution> | <stage>
<stage>        ::= STAGE <name> <context>
<name>         ::= pass | measure | fit | row | overflow | spacing | overlap | overlay | scrollability
<context>      ::= SAME | DERIVED
<measurement>  ::= MEASURE <before> <after>
<before>       ::= BEFORE <area>
<after>        ::= AFTER <area>
<area>         ::= AREA <number>
<number>       ::= <digit> <number> | <digit>
<word>         ::= <letter> <wordrest>
<wordrest>     ::= <letter> <wordrest> | ε
<digit>        ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
<letter>       ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
```

Start symbol: `<spec>`; `<distribution>` is a Kleene closure; `<number>`, `<wordrest>` are right-recursive.

## 3 — Declared decidable fragment of FOL

Sorts: `PASS` (finite), `STAGE` (finite), `CTX` (the context values reached), `NAT`.
Predicates: `Resolved(p, c)` · `ResolvedFrom(p, source)` · `Received(s, c)` · `Same(a, b)` ·
`Denominator(p, a)` · `Pinned(p, w, h)` · `Measures(p, s)`
No function symbols. Area arithmetic is compared, not axiomatised (§6).

## 4 — Rules, postcedents, invariants

Rules:
- **TR22.1** `Pin(w, h) → ResolvedFrom(p, PIN) ∧ Resolved(p, c(w, h))`
- **TR22.2** `¬Pin → ResolvedFrom(p, DOCUMENT)` — exactly once per pass
- **TR22.3** `Resolved(p, c) → ∀m ∈ measures(p) . Received(m, c)` and `Resolved(p, VP) → ∀s ∈ stages(p) .
  Received(s, VP)` — one context for the measurements, one viewport for the stages, both derived once (Q14)
- **TR22.4** `Received(s, c) → ¬Resolved(s)` — a consumer never re-derives

Postcedents:
- **PC22.1** `∀p . ∃!c . Resolved(p, c)` — one resolution per pass
- **PC22.2** `∀p . Denominator(BEFORE) = Denominator(AFTER)` — the gain compares like with like
- **PC22.3** `∀p . Pinned(p, w, h) → Report(p).CONTEXT.VIEWPORTWIDTH = w`
- **PC22.4** `∀p . ¬Pinned(p) → behaviour equals the pre-change behaviour`

Invariants:
- **INV22.1** the report's key set is unchanged
- **INV22.2** every stage still receives a root
- **INV22.3** a stage that derives nothing today (overlap, overlay, scrollability) accepts the argument and
  ignores it

## 5 — Derivations (LLM-EVALUATED)

**D22.1 — PC22.2 fails today, and the counterexample is in the tree.** Let the overflow stage insert its
wrapper (`renderactorcorrections.js:156-160`, `overflow: scroll`). The wrapper's scrollbar reduces
`document.documentElement.clientWidth` by the scrollbar width. `BEFORE` was measured with area `A1`; the
`AFTER` measurement calls `RELAYOUTCONTEXT` again and gets `A2 = A1 − sb·h`. Then
`GAIN = AFTER/A2 − BEFORE/A1` compares two denominators, and a change that raised the used area can score
negative. With TR22.3 both measurements share `A1`, so the ratio is monotone in the used area — which is
what PC22.2 states and what the acceptance test relies on.
**D22.2 — PC22.1 from TR22.2.** `RELAYOUTCONTEXT` is called at the pass entry and nowhere below it; the
only other callers are the two consumers, which now take the value. A single call site is the mechanical
form of "exactly once".
**D22.3 — PC22.3.** `RELAYOUTCONTEXTFROMPIN` builds the same key set from the pin, so no consumer can tell
which source it received; the report's `CONTEXT` therefore carries the pinned numbers verbatim.
**D22.4 — PC22.4.** With no pin the resolution falls back to `RELAYOUTCONTEXT`, which is the current
implementation, so the default path is unchanged by construction rather than by luck.

## 6 — Decidability conditions and the residue

Decidable: PC22.1, PC22.3, PC22.4 and INV22.1-INV22.3 as finite case splits over pin presence and stage
membership.
Not decided here: the arithmetic of `GAIN` and the scrollbar width — both are metatheory. PC22.2 is stated
as an equality of denominators, which the fragment can express because both are values the pass carries,
and it is *checkable* by a harness that stubs a stage to change `clientWidth` mid-pass (criterion b).
