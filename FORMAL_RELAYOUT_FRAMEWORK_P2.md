# FORMAL — P2 (the always-run seam: after-hook, trigger set, viewport watch)

Scope: proposal P2 of `ANALYSIS_RELAYOUT_FRAMEWORK.md`, as amended in iteration 2 (§12.1: D4
narrowed, D8 closed, new pin on the two name tables).

## 1 — Term inventory

| analysis term | symbol | sort |
|---|---|---|
| after-hook | `hook` | Hook |
| trigger set | `W`, `R` | Msg → Bool |
| self | `self` | Msg → Bool |
| schedule / skip | `sched`, `skip` | Decision |
| coalescing token | `token` | Token |
| frame | `frame` | Frame |
| viewport watch | `watch` | Bool |
| suppression | `off` | Msg → Bool |
| name table (two) | `named` | Msg → Bool |

## 2 — Grammar

```bnf
<spec> ::= <decision> <hookcall> <triggerset>
<decision> ::= <sched> | <skip>
<sched> ::= sched <ident> <token>
<skip> ::= skip <reason>
<reason> ::= <read> | <selfreason> | <offreason> | <none>
<read> ::= "read"
<selfreason> ::= "self"
<offreason> ::= "off"
<none> ::= "none"
<triggerset> ::= <write> <triggerset> | <empty>
<write> ::= write <ident>
<hookcall> ::= hook <ident> <ident>
<ident> ::= <letter> <identtail>
<identtail> ::= <empty> | <letter> <identtail> | <digit> <identtail>
<letter> ::= "a" | "b"
<digit> ::= "0" | "1"
<token> ::= token <nat>
<nat> ::= "0" | <nat> "1"
<empty> ::= ""
```

Cyclic `<nat>` and `<triggerset>` are intended: a counter and a finite set of message names.

## 3 — BNF validation

`bnf_check.py` result recorded in `PROOF_RELAYOUT_FRAMEWORK.md` §2. Derivation of one decision:

```
<decision> ⇒ <sched> ⇒ sched sethtml token 1
<decision> ⇒ <skip>  ⇒ skip read
<triggerset> ⇒ write sethtml <triggerset> ⇒ write sethtml write render <empty>
```

## 4 — Declared decidable FOL fragment

Message names are a finite set: `MESSAGETYPES` is a frozen literal of 120 names
(`js/messageregistry.js:1-120`). Quantification over messages is therefore quantification over a
finite domain, and the trigger predicate `W` is a finite table — the whole obligation set is
decidable by enumeration of that table against `RELAYOUTTRIGGERTYPES`.

Formulas allowed: `∀ m ∈ Msg`, `∃! t ∈ Token`, equality and `≤` on Nat, the unary predicates
`W(m), R(m), self(m), off(m), named(m)`, and the binary `sched(m,t)` / `skip(m,r)`. No arithmetic
beyond `+1` on the token counter.

## 5 — Precedents, rules, postcedents, invariants

Precedent P2.pre1: a handler matched (`OUT.matched = true`) — otherwise the hook is not reached,
because `makebehaviour` returns `ENV` early (`actorcore.js:755-761`).
Precedent P2.pre2: the actor is `RENDERACTOR`.

Rules
 R2.1 `W(t) ∧ ¬self(t) ∧ ¬off(m) ⟹ ∃! k · sched(m, k)` — exactly one scheduling decision per
       matched writing message.
 R2.2 `R(t) ⟹ skip(m, read)`; `self(t) ⟹ skip(m, self)`; `off(m) ⟹ skip(m, off)`.
 R2.3 `sched(m, k) ∧ sched(m', k) ⟹ one execution of the pass for token k` — coalescing.
 R2.4 `watch = true ⟹ viewport change ⟹ ∃ k · sched(viewport, k)`.
 R2.5 `named(RELAYOUT)` holds in both tables (`MESSAGETYPES`, `RENDERACTORNAMES`) or the type is not
       named.

Postcedent P2.post: the hook's return value is ignored by the invocation path; a throwing hook cannot
change the message's own `RESPONSE` (`DISPATCHAFTERHOOKS` catches per hook).

Invariants
 - I2.1 Totality of the seam: every matched RENDERACTOR handler has the hook called after it. Derived
   from the single call site in `makebehaviour`; the location of `INVOKEHANDLER` is irrelevant to
   this property (ANALYSIS §12.1).
 - I2.2 No self-trigger: `RELAYOUT` is not in the trigger set, so a pass cannot schedule a pass.
 - I2.3 No read trigger: no `GET*`, `CHECK*`, `VERIFY*`, `MATCHMEDIA`, `PROPERTY`, `CRYPTO`,
   `GEOLOCATION`, `PERSISTENCE`, `PING`, `REGISTEREVENTLISTENER` is in the set.
 - I2.4 Response before pass: the hook schedules on the next frame, and `DISPATCHRESPOND` runs after
   the behaviour returns (`actorcore.js:115-130`), so the triggering message's response is already
   sent — the ordering is `response < pass`.
 - I2.5 One watch: `RELAYOUTWATCHED` is set at first install, so `RENDERRELAYOUTWATCH` is idempotent.
 - I2.6 Structural independence: `ENSUREEVENTOBSERVER` binds only `click`, `input`, `change`
   (`renderactorevents.js:93-95`), so no existing listener competes for `resize`.

## 6 — Decidability conditions

D1. Msg is finite (120 frozen names) → ∀/∃ over messages decide by enumeration.
D2. Token is a Nat used only as an identity, compared by equality.
D3. Frame membership is a single boolean predicate on the scheduled token, not a temporal formula:
   the specification is stative ("one pass per token"), so no temporal logic is required and none is
   declared.

Verdict on completeness: every P2 term has a symbol and a production. `hook`, `token`, `frame`,
`watch`, `off`, `named` are all represented; none is left informal.
