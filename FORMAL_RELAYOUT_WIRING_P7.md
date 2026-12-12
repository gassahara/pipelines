# FORMALIZATION — P7 (acceptance set = the registry's partition)

Proposal: P7 in `ANALYSIS_RELAYOUT_WIRING.md` §7, amended by Q5. Scope:
`js/actors/renderactorprimitives.js` — `DOMQUERYCOMMANDREGISTRY` (`:1-46`),
`VALIDATEDOMQUERYCOMMAND` (`:48-75`).

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| registry list | one of `getters`, `setters`, `messages`, `idexempt` | `REGISTRY-LIST` |
| member | a command name inside a list | `MEMBERSHIP` |
| command | the `COMMAND` a block carries, with its properties | `COMMAND` |
| properties | the fields a block supplies for the command | `PROPERTIES` |
| verdict | accept, or refuse with a reason | `VERDICT` |
| refusal reason | unknown command, missing id, missing required field | `REFUSAL` |

## 2 — BNF

```bnf
<spec>    ::= <lists> <command> <verdict>
<lists>   ::= <list> <lists> | <list>
<list>    ::= LIST <listname> <members>
<listname> ::= getters | setters | messages | idexempt | setterreqs
<members> ::= <member> <members> | EMPTY
<member>  ::= <word>
<command> ::= COMMAND <word> <props>
<props>   ::= PROPS <propid> <fields> | NOPROPS
<propid>  ::= <word>
<fields>  ::= <field> <fields> | EMPTY
<field>   ::= <word>
<verdict> ::= ACCEPT | REFUSE <reason>
<reason>  ::= UNKNOWN | NOID | NOREQS | FIELDLESS
<word>    ::= <letter> <wordrest>
<wordrest> ::= <letter> <wordrest> | <digit> <wordrest> | ε
<letter>  ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
<digit>   ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`. `<lists>` and `<members>` are Kleene closures; `<fields>` is the Kleene closure of
`<field>`; `<wordrest>` is the right-recursive closure of `<letter>|<digit>`. All four are justified as
repetition, not as accidental cycles, and each has a terminating alternative.

## 3 — Declared decidable fragment of FOL

Sorts: `CMD` (finite, the command names), `LIST` (five constants), `PROPS` (finite field sets).
Predicates: `In(c, l)` · `Exempt(c)` · `HasId(p)` · `Requires(c, f)` · `Given(p, f)` · `Accepted(c, p)`
No function symbols; membership is a finite relation. Decidable by enumeration.

## 4 — Precedents, rules, postcedents, invariants

Rules:
- **TR7.1** `ACCEPTED = messages ∪ getters ∪ setters`
- **TR7.2** `¬∃l . In(c, ACCEPTED) → REFUSE(UNKNOWN)`
- **TR7.3** `In(c, ACCEPTED) ∧ c ∉ {getters ∪ idexempt} ∧ ¬HasId(p) → REFUSE(NOID)`
- **TR7.4** `Requires(c, f) ∧ ¬Given(p, f) → REFUSE(FIELDLESS)`
- **TR7.5** `palettegenerate ∈ messages`

Postcedents:
- **PC7.1** `∀c . Dispatched(c) → ∃p . Accepted(c, p)` — every command the compiler dispatches can be
  validated
- **PC7.2** `∀c . Exempt(c) → Accepted(c, ∅)` — an exemption implies acceptance, not the reverse
- **PC7.3** `∀c ∉ ACCEPTED . ∀p . ¬Accepted(c, p)`
- **PC7.4** `relayout ∈ messages ∧ relayout ∉ setters ∧ relayout ∉ idexempt`

Invariants:
- **INV7.1** `setterreqs` stays partial; its absence means "no required fields", not "no requirements"
- **INV7.2** the id rule is unchanged for setters and non-exempt getters
- **INV7.3** no regex; membership is `indexOf` over literal arrays

## 5 — Derivations (LLM-EVALUATED)

**D7.1 — PC7.1 before the change.** `getviewport`, `getscreen`, `matchmedia` appear in `getters` and in
`idexempt` and have dispatch cases, but not in `messages`; the old rule TR7.2-style test used
`messages` alone, so `Accepted(c, p)` was false for all `p`. That is a direct contradiction with
`Exempt(c)` (PC7.2), and the contradiction is internal to one function.
**D7.2 — PC7.1 after.** With TR7.1 the union contains all three, so acceptance holds and the exemption
then suppresses the id demand (TR7.3's second conjunct).
**D7.3 — PC7.4 preserved.** `relayout` is added to `messages` only; it is not in `getters` or `setters`,
so it keeps requiring `properties.id`, which is the behaviour P4 asserted and F8 materialised.
**D7.4 — `palettegenerate`.** It has a dispatch case and no list entry; TR7.5 puts it in `messages`,
which is where a command that carries neither `value` nor `rules` belongs.

## 6 — Decidability conditions and the residue

Decidable: PC7.1-PC7.4 and INV7.2 as finite membership tests.
Not decided here: whether the *compiler's* case list and the registry will stay in step. That is P7's
standing audit (criterion d) and it is a check, not a theorem; the fragment cannot quantify over a
future edit.

Grammar validation: `PROOF_RELAYOUT_WIRING.md` §2.
