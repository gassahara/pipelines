# FORMAL — P4 (the domquery command and the block-visible contract)

Scope: proposal P4 of `ANALYSIS_RELAYOUT_FRAMEWORK.md`, with the iteration-2 finding that
`RELAYOUT` must be named in **two** frozen tables (`MESSAGETYPES` at `js/messageregistry.js:1-120`,
`RENDERACTORNAMES` at `js/actors/renderactor.js:29-93`) and that dispatch resolves through
`ACTORCONSUMERS[owner + ':' + type]` (`messageregistry.js:164-165`).

## 1 — Term inventory

| analysis term | symbol | sort |
|---|---|---|
| command | `<command>` | Cmd |
| command name | `name(c)` | Ident |
| properties | `props(c)` | Props ⊆ {id, options} |
| message | `<message>` | Msg |
| command lists | `G, S, M` | Set(Ident) — getters, setters, messages |
| setter requirement | `req(s)` | Set(Ident) ⊆ {value, rules, classname} |
| membership | `mem(c)` | {getter, setter, message} |
| validation outcome | `ok(c)`, `bad(c)` | Bool |
| handler | `h` | Handler |
| response | `<response>` | Report (P1) |

## 2 — Grammar

```bnf
<spec> ::= <command> <message> <response>
<command> ::= command <cname> <properties>
<cname> ::= "relayout"
<properties> ::= <pid> <poptions>
<pid> ::= "id" <ident>
<poptions> ::= "options" <opts> | <none>
<none> ::= "none"
<opts> ::= <optkey> <opts> | <empty>
<optkey> ::= "passes" | "mingap" | "minfill" | "mingain" | "slack" | "correctfocus" | "movable" | "flowable" | "maxcolumns"
<message> ::= message "RELAYOUT" <pid> <poptions>
<response> ::= response <nat> <bool> <nat> <nat> <nat>
<ident> ::= <letter> <identtail>
<identtail> ::= <empty> | <letter> <identtail> | <digit> <identtail>
<letter> ::= "a" | "b"
<digit> ::= "0" | "1"
<nat> ::= "0" | <nat> "1"
<bool> ::= "true" | "false"
<empty> ::= ""
```

## 3 — BNF validation

Cyclic productions are intended and justified: `<nat>` is the unary counter, `<identtail>` closes the
identifier alphabet, `<opts>` is a Kleene closure over the finite option keys. No production is
left-recursive.

`bnf_check.py` result in `PROOF_RELAYOUT_FRAMEWORK.md` §2. Derivation:

```
<command> ⇒ command "relayout" <properties> ⇒ command "relayout" "id" arriba "options" "mingain" <opts> …
<message> ⇒ message "RELAYOUT" "id" arriba <poptions>
```

## 4 — Declared decidable FOL fragment

The universe of command names accepted by the compiler and by the validator is finite (the three
frozen lists). Quantification over `Ident` is therefore finite, and the obligations below are decided
by inspecting those three lists and the finite set of setter requirements.

Formulas allowed: `∀ x ∈ Ident`, membership `x ∈ G ∪ S ∪ M`, `mem(c) = k` for k in a three-element
sort, `req(s) ⊆ {value, rules, classname}`, and the implication forms below. No arithmetic.

## 5 — Precedents, rules, postcedents, invariants

Precedent P4.pre: `props(c)` contains `id`; `options` is absent or an object.

Rules
 - R4.1 `name(c) = "relayout" ⟹ mem(c) = message` — membership is `message`, not getter, not setter.
 - R4.2 `mem(c) = message ⟹ name(c) ∈ M`.
 - R4.3 `mem(c) = setter ⟹ props(c) ∩ req(name(c)) ≠ ∅` — the validator demands one of the setter
       fields; therefore a command with no such field must not be a setter.
 - R4.4 `compile(c) ⟹ ok(c) ⟺ id(c) is a non-empty string ∧ name(c) ∈ M`.
 - R4.5 `ok(c) ⟹ ∃! h · h(ENV, {ID, OPTIONS}) = { RESPONSE: report }`.
 - R4.6 `named(RELAYOUT)` holds in `MESSAGETYPES` ∧ `RENDERACTORNAMES`.

Postcedent P4.post: a block declaring the command receives the P1 report, or the validator refuses it
with the missing-id diagnostic — never a silent skip.

Invariants
 - I4.1 Partition consistency: `G ∩ S = ∅`, `M ⊇ G ∪ S ∪ {property, relayout}`, and every name
   accepted by the compiler appears in `M` (`domqueryconstants.js:22-34` is the live list; the
   compiler's accepted set is the authority it mirrors).
 - I4.2 No false requirement: `relayout ∈ S ⟹ ¬ok(c)` for every well-formed call — the contradiction
   that motivates R4.1.
 - I4.3 Id requirement: `relayout` is not id-exempt (unlike `getviewport`, `getscreen`,
   `matchmedia`).
 - I4.4 Idempotent listing: the name appears exactly once in `M`.

## 6 — Decidability conditions

D1. Three finite lists + one finite requirement set → membership obligations decide by inspection.
D2. `ok(c)` depends only on `id` presence and list membership, both finite predicates.
D3. The response shape is P1's report, already declared decidable.

Verdict on completeness: every P4 term has a symbol and a production. The two-table naming
requirement (R4.6, I4.1) is the iteration-2 addition and is represented rather than assumed.
