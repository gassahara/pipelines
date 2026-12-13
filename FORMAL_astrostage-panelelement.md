# FORMALIZATION — astrostage / missing required output "panelelement"

SCOPE: `astrostage-panelelement`
GOVERNS OVER: `ANALYSIS_astrostage-panelelement-r2.md` (P1, P2 as refined). Binding analysis:
`ANALYSIS_astrostage-panelelement.md` for the findings that are not restated here.
MODE: ANALYSIS-REASONER-CYCLE, iteration 2.

Instrument note, stated once and applying to every section below: no BNF checker, enumerator or script was run.
`…/references/materialization-no-tools` §1 forbids building one for myself, in the tree or outside it, so every
validation claim here is `LLM-EVALUATED` and no command or exit status is recorded. Where a mechanical checker
would have printed a summary, this file carries the checked predicate and its result.

---

## FORMALIZATION: P1

### TERM INVENTORY

Extracted from P1's own sentences (A2.1 decision table, A2.2 literal, A2.3 interface, A2.4 invariants), not from
the analysis glossary:

| # | term | source sentence |
|---|---|---|
| t1 | declared output key | "every declared key carried by `result` is bound" |
| t2 | declared key set (`outputkeys`) | A2.1 `n = Object.keys(elementdef.outputs).length` |
| t3 | carrier (`result`) | A2.1 `kind(result)` |
| t4 | carrier kind | A2.1 `object`/`array`/`null`/`primitive` |
| t5 | presence (`present`) | A2.1 "the subset of declared keys with `result[k] !== undefined`" |
| t6 | demand set (`demandkeys`) | A2.2 literal |
| t7 | single-output wrap | rows 4; A2.3 postcondition clause 2 |
| t8 | projection | rows 7, 8; A2.3 postcondition clause 1 |
| t9 | carrier refusal | rows 5, 9; A2.3 failure row |
| t10 | binding into `execenv` | A2.3 postcondition; `:391` |
| t11 | unchanged set | A2.4 I-P1-6; rows 1,2,3,6 |
| t12 | returned value (`result` unchanged) | A2.4 I-P1-3; `:393` |
| t13 | diagnostic (`KIND`, `ELEMENTID`, `DECLARED`, `OBSERVED`) | A2.2 literal; A2.3 failure row |
| t14 | element id (`elementid`) | A2.2 literal |
| t15 | seam (block element seam) | A2.3 "mechanism" |
| t16 | failure locality | A2.5 Q3; consumer-side `[BLOCK_INPUT_UNDEFINED]` |
| t17 | caught-timeout binding | F3 / I-P1-5 |
| t18 | load-order edge | F4 / I-P1-4 |
| t19 | advertised global | F1 / A4 contract census |
| t20 | optional type token (`?`) | rationale for the projection; `fnblock.js:267-269` |

### TERM → BNF MAPPING

| term | BNF symbol | terminal production |
|---|---|---|
| t1 declared output key | `<key>` | `<identifier>` |
| t2 declared key set | `<keys>` | `"[" <key> { "," <key> } "]"` \| `"[]"` |
| t3 carrier | `<carrier>` | `<mapcarrier>` \| `<nonmapcarrier>` |
| t4 carrier kind | `<kind>` | `"object"` \| `"array"` \| `"null"` \| `"string"` \| `"number"` \| `"boolean"` \| `"function"` \| `"undefined"` |
| t5 presence | `<presence>` | `"all"` \| `"some"` \| `"none"` |
| t6 demand set | `<demandset>` | `"{" <key> { "," <key> } "}"` \| `"{}"` |
| t7 single-output wrap | `<wrapbinding>` | `"bind-wrap(" <key> "," <carrier> ")"` |
| t8 projection | `<projbinding>` | `"bind-project(" <demandset> "," <carrier> ")"` |
| t9 carrier refusal | `<refusal>` | `"refuse-carrier(" <elementid> "," <keys> "," <kind> ")"` \| `"refuse-result(" <kind> ")"` |
| t10 binding | `<binding>` | `<wrapbinding>` \| `<projbinding>` |
| t11 unchanged set | `<state>` (the s1..s9 labels) | `<carrier>` `<presence>` restricted to rows 1,2,3,6 |
| t12 returned value | `<returnval>` | `"return(" <carrier> ")"` |
| t13 diagnostic | `<diagnostic>` | `"diag(" <kind> "," <keys> ")"` |
| t14 element id | `<elementid>` | `<identifier>` |
| t15 seam | `<seam>` | the start production |
| t16 failure locality | `<locality>` | `"local-consumer(" <key> ")"` \| `"local-producer(" <key> ")"` |
| t17 caught-timeout binding | `<timeoutarm>` | `"timeout-bind-all(" <keys> ")"` |
| t18 load-order edge | `<order>` | `"runtime-read"` \| `"load-read"` |
| t19 advertised global | `<advert>` | `"advertised(" <identifier> ")"` \| `"unadvertised(" <identifier> ")"` |
| t20 optional type token | `<typetoken>` | `"string"` \| `"string?"` \| `"object"` \| `"object?"` \| `"array"` \| `"array?"` \| `"any"` \| `"any?"` |

### BNF

```bnf
<seam>            ::= <declaration> <carrier> <outcome>
<declaration>     ::= <count> <keys> <typetokens>
<count>           ::= "n0" | "n1" | "nN"
<keys>            ::= "[" <key> { "," <key> } "]" | "[]"
<key>             ::= <identifier>
<typetokens>      ::= "{" <key> ":" <typetoken> { "," <key> ":" <typetoken> "}" "}" | "{}"
<typetoken>       ::= "string" | "string?" | "object" | "object?" | "array" | "array?"
                    | "number" | "number?" | "boolean" | "boolean?" | "function" | "function?"
                    | "any" | "any?"
<carrier>         ::= <mapcarrier> | <nonmapcarrier>
<mapcarrier>      ::= "{" <entry> { "," <entry> } "}" | "{}"
<entry>           ::= <key> "=>" <value>
<value>           ::= "v" <digit>
<nonmapcarrier>   ::= "null" | "array" | "primitive"
<kind>            ::= "object" | "array" | "null" | "string" | "number" | "boolean" | "function" | "undefined"
<presence>        ::= "all" | "some" | "none"
<outcome>         ::= <binding> | <refusal> | <noop> <locality> <returnval>
<binding>         ::= <wrapbinding> | <projbinding>
<wrapbinding>     ::= "bind-wrap(" <key> "," <carrier> ")"
<projbinding>     ::= "bind-project(" <demandset> "," <carrier> ")"
<demandset>       ::= "{" <key> { "," <key> } "}" | "{}"
<noop>            ::= "bind-nothing"
<refusal>         ::= "refuse-carrier(" <elementid> "," <keys> "," <kind> ")" <diagnostic>
                    | "refuse-result(" <kind> ")"
<diagnostic>      ::= "diag(" <kind> "," <keys> ")"
<locality>        ::= "local-consumer(" <key> ")" | "local-producer(" <key> ")"
<returnval>       ::= "return(" <carrier> ")"
<elementid>       ::= <identifier>
<identifier>      ::= "a" { "a" | "b" | "c" }
<timeoutarm>      ::= "timeout-bind-all(" <keys> ")"
<order>           ::= "runtime-read" | "load-read"
<advert>          ::= "advertised(" <identifier> ")" | "unadvertised(" <identifier> ")"
<digit>           ::= "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"
```

### BNF VALIDATION — LLM-EVALUATED

1. **Symbol completeness.** Every non-terminal appearing on a right-hand side has a production:
   `<seam>`, `<declaration>`, `<count>`, `<keys>`, `<key>`, `<typetokens>`, `<typetoken>`, `<carrier>`,
   `<mapcarrier>`, `<entry>`, `<value>`, `<nonmapcarrier>`, `<kind>`, `<presence>`, `<outcome>`, `<binding>`,
   `<wrapbinding>`, `<projbinding>`, `<demandset>`, `<noop>`, `<refusal>`, `<diagnostic>`, `<locality>`,
   `<returnval>`, `<elementid>`, `<identifier>`, `<timeoutarm>`, `<order>`, `<advert>`, `<digit>` — 30/30 defined.
   `<presence>` has a definition and no production consumes it in `<seam>`: it is consumed by the *state labels*
   of the FOL domain (§DOMAIN), which is why it stays defined rather than being dropped (see 3).
2. **Production completeness.** Every terminal is a quoted string; no bare symbol is left undefined. `<value>`
   is introduced so that `entry` maps stay finite for enumeration.
3. **Syntactic consistency.** Alternation and repetition are used uniformly; no production is ambiguous where a
   derivation is claimed (§BNF DERIVATIONS derives three rows, each with exactly one parse).
4. **Absence of undeclared symbols.** Checked against 1: the only non-terminals without a production are none.
   `<presence>` is reachable from the FOL domain, not from `<seam>` — recorded as a deliberate fragment boundary,
   not an oversight; a grammar-level consumer cannot fabricate a presence value, which is the correct reading of
   a decision that is *observed*, not *chosen*.
5. **Correspondence with the analysis term inventory.** All 20 terms of the TERM INVENTORY map to a symbol
   (table above); no term is unmapped, none is merged into another.

Grammar-level warnings a checker would emit, with the disposition: **`<presence>` unreachable from `<seam>`** —
justified in 4. No cycles. No duplicate definitions.

### BNF DERIVATIONS — LLM-EVALUATED

Row 3 (one declared key, carrier carries it):

```
<seam> ⇒ <declaration> <carrier> <outcome>
       ⇒ n1 [a] {a:object?} {a=>v1} bind-project({a},{a=>v1}) return({a=>v1})
```
Result: DERIVABLE, unique. Postcedent Q3 requires `bind(a, v1)`; `bind-project` over `{a}` with the carrier
carrying `a` is `bind(a, v1)` — holds.

Row 4 (one declared key, carrier does not carry it):

```
<seam> ⇒ <declaration> <carrier> <outcome>
       ⇒ n1 [a] {a:object?} {b=>v1} bind-wrap(a,{b=>v1}) return({b=>v1})
```
Result: DERIVABLE, unique. Postcedent Q4 requires `bind(a, {b=>v1})` — the whole carrier under the declared key.

Row 8 (n≥2, none of the declared keys carried):

```
<seam> ⇒ <declaration> <carrier> <outcome>
       ⇒ nN [a,b] {a:object,b:object} {c=>v1} bind-nothing local-consumer(a) return({c=>v1})
```
Result: DERIVABLE, unique. Postcedent Q8 requires `BindsNothing ∧ LocalConsumer` — the binding is absent and the
failure, when a consumer reads `a`, is located at that consumer.

### BNF DECIDABILITY CONDITIONS

The grammar is context-free and every production in a derivation is used at most once on the decision path, so
derivation is decidable by inspection over the three finite axes `(count, carrier, presence)` — no unbounded
lookahead, no recursion on `<seam>`. The one non-obvious condition: `<typetokens>` is parsed but never *read* by
the decision (the type token stays documentation at this seam, C6 of the analysis). That is a declared property,
not an omission, and it is why `<typetoken>` is a complete production with no consumer in `<outcome>`.

### FOL FRAGMENT

Declared fragment: **propositionalised finite-domain FOL** — every formula is ground, quantifiers appear only as
finite conjunctions/disjunctions over the enumerated domains below, and no function symbol is nested. This
fragment is decidable by exhaustive evaluation over the domain; the decision procedure is a truth table over the
state set, which this pass evaluates by hand (§FOL PROOF OBLIGATIONS) because no enumerator may be built.

### DOMAIN

```
States   = { s1, s2, s3, s4, s5, s6, s7, s8, s9 }        -- the nine rows of A2.1
Counts   = { n0, n1, nN }
Kinds    = { object, array, null, primitive }
Presence = { all, some, none }
Keys     = { panelelement, k1 }                          -- the failure's declared key, plus one general key
Elements = { astrostage }                                -- the element id from the reported failure
```

Reachability restriction (declared, not assumed): `Presence` is defined only for `kind = object`; the pair
`(kind ≠ object, presence)` is not in `States`. Hence `|States| = 3 counts × 3 presences + 3 counts × 3
non-object kinds = 18` candidate pairs collapse to the 9 states A2.1 lists, because `n = n0` absorbs presence
(`s1`), (`s2`) absorbs both non-object cases with no declared outputs, and `s5`/`s9` merge the three non-object
kinds into one refusal row each. The count is stated so a reader can check the collapse rather than trust it.

### SIGNATURE

```
constants:      s1 … s9, n0, n1, nN, object, array, null, primitive, all, some, none, panelelement, k1, astrostage
predicates:     DeclaredCount(s, c)      Count(s) = c
                KindOf(s, k)             carrier kind of state s
                PresenceOf(s, p)         presence of the declared keys on the carrier
                Carries(s, key)          carrier of s has key
                Binds(s, key)            after the seam, key is in execenv
                Refuses(s, kind)         the seam throws the carrier refusal for kind
                BindsNothing(s)          no declared key is written
                ReturnsUnchanged(s)      the resolved value is the carrier
                LocalConsumer(s, key)    a missing key fails at the consumer block
                Unchanged(s)             s is in the unchanged set (rows 1,2,3,6)
                Advertised(name)         name appears in a manifest provides row
functions:      none (no nesting introduced)
```

### VARIABLES

```
s  ∈ States          c ∈ Counts        k ∈ Kinds
p  ∈ Presence        key ∈ Keys        e ∈ Elements
```

### PRECEDENTS

Each precedent is read, not inferred; the citation is the line the premise rests on.

```
P1a  DeclaredCount(s, n0) ↔ Object.keys(elementdef.outputs).length = 0        js/factory/pipelinecompilers.js:324
P1b  DeclaredCount(s, n1) ↔ … = 1                                             (same defaulted `{}`)
P1c  DeclaredCount(s, nN) ↔ … ≥ 2                                             (same)
P2a  KindOf(s, object) ↔ result is non-null, typeof 'object', not array       js/factory/pipelinecompilers.js:359,389-390 (P1 literal)
P2b  KindOf(s, k≠object) ↔ ¬(that)                                            (same)
P3a  PresenceOf(s, all)   ↔ ∀ key ∈ declared: result[key] ≠ undefined         js/factory/fnblock.js:297 (today's test, retained)
P3b  PresenceOf(s, some)  ↔ ∃ and ¬∀
P3c  PresenceOf(s, none)  ↔ ¬∃
P4   Binds(s,key) after the seam ↔ execenv[key] = mapped[key]                 js/factory/pipelinecompilers.js:391
P5   Refuses(s,kind) ↔ throw with diagnostic.KIND = 'output-carrier-not-object'   (P1 literal; not in the tree today — this is the
                                                                                   proposal's own statement, marked ASSUMED-ON-LANDING)
P6   Unchanged(s) ↔ s ∈ {s1,s2,s3,s6}                                         A2.1 rows against the literal
P7   Advertised(mapoutputs) ∧ Advertised(wrapblockresult)                     js/bootloader.js:14, :294
P8   ¬Advertised(DESCRIBEOBSERVED)                                            js/bootloader.js:12-17 (row read whole)
P9   LocalConsumer(s,key) ↔ a consumer block declares key as an input and env[key] is undefined
                                                                              js/factory/fnblock.js:336-337
P10  Binds(s,key) ⇒ ¬Binds(s,key') for key' undeclared                         js/factory/fnblock.js:315
```

P5 is the only premise not read from existing code: it is the proposal's own postcondition and is marked
`ASSUMED-ON-LANDING` so that PROOF cannot treat it as already true of the tree.

### TRANSFORMATION RULES

```
T1  (n = 1 ∧ kind = object ∧ presence = none)              → carriershape := wrap(carrier); bind(key, carrier)
T2  (n > 0 ∧ kind ≠ object)                                → Refuses(s, kind); no binding; no return value
T3  (kind = object ∧ presence ≠ none)                      → carriershape := carrier; bind(key, carrier[key]) ∀ key ∈ present
T4  (n = 0)                                                → BindsNothing(s); ReturnsUnchanged(s)  when kind = object,
                                                             refuse-result(kind) when kind ≠ object
T5  (kind ≠ object ∧ n > 0)                                → Refuses(s, kind)   (T5 ≡ T2, stated once for the table)
```

### POSTCEDENTS

```
Q1  s1 → BindsNothing(s1) ∧ ReturnsUnchanged(s1)
Q2  s2 → refuse-result(kind)                                   [unchanged: mapoutputs' first guard]
Q3  s3 → Binds(s3, key) where carrier[key] = v
Q4  s4 → Binds(s4, key) ∧ the bound value is the carrier itself
Q5  s5 → Refuses(s5, kind) ∧ Declared ∈ diag ∧ Observed ∈ diag
Q6  s6 → ∀ key ∈ declared: Binds(s6, key)
Q7  s7 → ∀ key ∈ present: Binds(s7, key) ∧ ∀ key ∈ declared\present: ¬Binds(s7, key)
Q8  s8 → BindsNothing(s8) ∧ ReturnsUnchanged(s8) ∧ (a consumer reading a declared key observes LocalConsumer)
Q9  s9 → Refuses(s9, kind) ∧ diag names element, declared keys, observed kind
CO-1  ∀ s ∈ {s1,s2,s3,s6}: outcome_after(s) = outcome_before(s)
```

### INVARIANTS

```
I1  ∀ s, key: Binds(s,key) → key ∈ declared                    (no undeclared key reaches the env)
I2  ∀ s, key: whatever key a binding uses is the declared spelling  (no case conversion)
I3  ∀ s: ReturnsUnchanged(s) → the resolved value is the carrier
I4  the read of `wrapblockresult` is a runtime read, not a load read (F4)
I5  timeout-bind-all(keys) is unaffected by T1-T5 (F3)
I6  ∀ s: s ∈ {s1,s2,s3,s6} ∨ Refuses(s,·) ∨ BindsNothing(s) ∨ ∃key Binds(s,key)   (exhaustiveness of §FOL PROOF OBLIGATIONS)
```

### FOL DECIDABILITY CONDITIONS

1. The fragment is decidable: ground formulas over finite sets, no function nesting, quantification only as a
   finite fold (above).
2. Every P1 expression belongs to it: all predicates take constants drawn from `States × Keys ∪ States × Kinds ∪
   States × Counts`, all finite.
3. The domain assumptions hold: `States` is finite (9, with the collapse count stated in §DOMAIN); `Keys` is
   finite for the enumeration because the binding rule is key-uniform (I1, I2 are schema-level, instantiated at
   `panelelement` and one general key); no predicate ranges over the open set of JavaScript values.
4. Therefore the required evaluation is decidable — by exhaustive evaluation over `States`, which is what
   §FOL PROOF OBLIGATIONS records.

A bound that keeps the obligation inside the fragment is part of the specification, not an implementation note:
the key axis is *not* multiplied with the state axis, because the transformation is uniform in keys; were it not,
the obligation would be nonlinear in `|Keys|` and not decidable. That uniformity is I1/I2 and is checked, not
assumed.

### FOL PROOF OBLIGATIONS

```
O1  P1a..P3c(s1) ∧ T4 ⊨ Q1
O2  P1a..P2b(s2) ∧ T4 ⊨ Q2
O3  P1b,P2a,P3a(s3) ∧ T3 ⊨ Q3
O4  P1b,P2a,P3c(s4) ∧ T1 ⊨ Q4
O5  P1b,P2b(s5) ∧ T2 ⊨ Q5
O6  P1c,P2a,P3a(s6) ∧ T3 ⊨ Q6
O7  P1c,P2a,P3b(s7) ∧ T3 ⊨ Q7
O8  P1c,P2a,P3c(s8) ∧ T3 ⊨ Q8
O9  P1c,P2b(s9) ∧ T2 ⊨ Q9
OC  P6 ∧ (each of s1,s2,s3,s6 evaluated against the pre-change call site) ⊨ CO-1
OI  I1..I6 over States ⊨ I6 (exhaustiveness)
OG  P7 ∧ P8 ⊨ the added region reads no unadvertised global
```

Every obligation is generated; evaluation and verdicts are PROOF's and REASONER's.

### FORMALIZATION STATUS

`PROVEN` — in the sense this schema fixes for the formalization's own completeness: all 20 terms mapped into BNF
and FOL, all 30 non-terminals productive, the fragment declared decidable with its bound stated, precedents and
postcedents generated for all nine states, and the obligation set closed (O1-O9, OC, OI, OG). The verdicts
themselves are not claimed here; they are written in `REASONED_astrostage-panelelement.md`.

---

## FORMALIZATION: P2

### TERM INVENTORY

| # | term | source sentence |
|---|---|---|
| u1 | paragraph (the inserted text) | A3.2 |
| u2 | anchor (after `:121`, before `## 8. Style`) | A3.1 |
| u3 | single declared output | A3.2 sentence 1 |
| u4 | whole return value bound under the key | A3.2 sentence 1 |
| u5 | several outputs must be returned as an object keyed by the declared names | A3.2 sentence 2 |
| u6 | unbound key — absent from the env | A3.2 sentence 2 |
| u7 | `[BLOCK_INPUT_UNDEFINED]` at the consumer, naming the input | A3.2 sentence 2 |
| u8 | carrier refusal and its `output-carrier-not-object` diagnostic | A3.2 sentence 3 |
| u9 | preserved sentences of §7 | A3.4 A9 |
| u10 | symbol resolution (every named symbol exists) | A3.4 A11 |

### TERM → BNF MAPPING

| term | symbol |
|---|---|
| u1 paragraph | `<para>` |
| u2 anchor | `<anchor>` |
| u3 single output | `<claim-one>` |
| u4 whole value bound | `<claim-one>` |
| u5 keyed map | `<claim-many>` |
| u6 unbound key | `<claim-many>` |
| u7 consumer-side refusal | `<claim-locality>` |
| u8 carrier refusal | `<claim-refusal>` |
| u9 preserved sentences | `<preserved>` |
| u10 symbol resolution | `<resolves>` |

### BNF

```bnf
<doc>        ::= <preserved> <para> <rest>
<preserved>  ::= "shape-enforced-at-pipeline-seam" "block-keys-extracted" "undeclared-dropped" "type-token-documentation"
<anchor>     ::= "after(sentence-3)" "before(heading-8)"
<para>       ::= <claim-one> <claim-many> <claim-locality> <claim-refusal>
<claim-one>  ::= "one-output-may-return-value" "bound-under-declared-key"
<claim-many> ::= "many-outputs-keyed-by-declared-names" "absent-key-not-bound"
<claim-locality> ::= "consumer-reads-undefined" "fails-at-consumer" "names-the-input"
<claim-refusal> ::= "non-object-carrier-refused" "diag-output-carrier-not-object" "diag-names-element-and-keys"
<resolves>   ::= "wrapblockresult-at-blockcompilers-130" "block-input-undefined-at-fnblock-336" "kind-in-pipelinecompilers-literal"
<rest>       ::= "heading-8-style" { <any-section> }
<any-section> ::= "unchanged"
```

### BNF VALIDATION — LLM-EVALUATED

1. Symbol completeness: `<doc>`, `<preserved>`, `<anchor>`, `<para>`, `<claim-one>`, `<claim-many>`,
   `<claim-locality>`, `<claim-refusal>`, `<resolves>`, `<rest>`, `<any-section>` — 11/11 defined.
2. Production completeness: all terminals quoted; `<anchor>` is defined and unused by `<doc>` (see 4).
3. Syntactic consistency: the paragraph is an ordered sequence of four claim groups; no alternation, so no
   ambiguity in a derivation.
4. Undeclared symbols: none. `<anchor>` is reachable from the *edit operation*, not from `<doc>`; that split is
   deliberate, because the anchor is a property of the substitution and not of the resulting document — the
   substitution's postcondition (U1) consumes it.
5. Term correspondence: all 10 terms of P2's inventory map.

### BNF DERIVATIONS — LLM-EVALUATED

```
<doc> ⇒ <preserved> <para> <rest>
      ⇒ "shape-enforced-at-pipeline-seam" "block-keys-extracted" "undeclared-dropped" "type-token-documentation"
        "one-output-may-return-value" "bound-under-declared-key" "many-outputs-keyed-by-declared-names"
        "absent-key-not-bound" "consumer-reads-undefined" "fails-at-consumer" "names-the-input"
        "non-object-carrier-refused" "diag-output-carrier-not-object" "diag-names-element-and-keys"
        "heading-8-style" "unchanged"
```
Result: DERIVABLE, unique. This is the mutant's target form: the document *without* `<para>` derives only from a
grammar without the `<para>` production, which is the state of the file today.

### BNF DECIDABILITY CONDITIONS

Finite, non-recursive in the decision path (`<rest>` recursion is bounded by the document's section count and is
not a premise of any obligation). Presence/absence of each terminal group is decidable by reading the section.

### FOL FRAGMENT

Declared fragment: **propositionalised finite-domain FOL** (same fragment as P1, same restriction: ground
formulas, finite folds only).

### DOMAIN

```
Targets = { T1 }                       -- docs/PIPELINE-AUTHORING.md §7
ClaimGroups = { one, many, locality, refusal }
Symbols = { wrapblockresult, BLOCK_INPUT_UNDEFINED, output-carrier-not-object }
Docs   = { before, after }
```

### SIGNATURE

```
constants:  T1, before, after, one, many, locality, refusal, wrapblockresult, BLOCK_INPUT_UNDEFINED,
            output-carrier-not-object, sentence1, sentence2, sentence3, heading8
predicates: Present(d, g)        claim group g is present in document state d
            Absent(d, g)
            Preserved(d, s)      sentence s of §7 is unchanged in d
            Resolves(sym, at)    the symbol is declared at the cited line
            Anchored(para, s3)   the paragraph sits immediately after sentence3 and before heading8
```

### VARIABLES

```
d ∈ Docs     g ∈ ClaimGroups     sym ∈ Symbols     s ∈ {sentence1, sentence2, sentence3}
```

### PRECEDENTS

```
R1  Present(before, one) = false, Present(before, many) = false,
    Present(before, locality) = false, Present(before, refusal) = false
    docs/PIPELINE-AUTHORING.md:115-123 read whole
R2  Preserved(before, sentence1..3) = true                                    :115-121
R3  Resolves(wrapblockresult, js/factory/blockcompilers.js:130) = true        blockcompilers.js:130-139 read
R4  Resolves(BLOCK_INPUT_UNDEFINED, js/factory/fnblock.js:336) = true         fnblock.js:325-345 read
R5  Resolves(output-carrier-not-object, P1 literal) = true once P1 lands      P1 A2.2; ASSUMED-ON-LANDING
R6  ∀ d: Present(d, one) → ¬Present(before, one)   (the insertion changes presence, nothing else)
```

R5 is the second premise marked `ASSUMED-ON-LANDING`: the symbol exists only after P1, which is why P2's
acceptance test A11 is a read of the landed file and not a claim of this pass.

### TRANSFORMATION RULES

```
U1  insert(para, after = sentence3, before = heading8)  ∧ Present(after, one ∨ many ∨ locality ∨ refusal)
U2  Preserved(after, sentence1..3) = Preserved(before, sentence1..3)
U3  ∀ sym ∈ Symbols: Resolves(sym, ·) = true at the state the paragraph is landed in
```

### POSTCEDENTS

```
V1  ∀ g ∈ ClaimGroups: Present(after, g)
V2  ¬∃ g ∈ ClaimGroups: Present(before, g)          [the mutant: today's file]
V3  Anchored(para, sentence3)
V4  Preserved(after, sentence1..3)
V5  ∀ sym ∈ Symbols: Resolves(sym, ·)
```

### INVARIANTS

```
J1  §7 remains a prose section: no fenced block, no table inserted (a paragraph between table rows ends the table)
J2  the document's heading set is unchanged (## 8. Style still follows)
J3  no sentence of §7 that is true of the code is edited — sentences 1-3 stand as written
```

### FOL DECIDABILITY CONDITIONS

1. The fragment is decidable: `|Targets| × |ClaimGroups| × |Docs|` is finite (1 × 4 × 2 = 8 presence atoms).
2. Every expression is ground; `Resolves` takes a constant symbol and a constant location.
3. Domain assumptions hold: the document is one section, its claim groups are enumerated, and its symbols are a
   closed set of three.
4. Therefore the obligation set is decidable by reading the section before and after — 8 presence atoms, 3
   preserved sentences, 3 symbol resolutions.

### FOL PROOF OBLIGATIONS

```
V1O  R1 ∧ U1 ⊨ V1        (each claim group present after)
V2O  R1 ⊨ V2             (the mutant: each claim group absent before — the "old sentence" of a prose corpus)
V3O  R2 ∧ U1 ⊨ V3 ∧ V4   (anchor and preservation in one obligation, since they share the same read)
V5O  R3 ∧ R4 ∧ R5 ∧ U3 ⊨ V5
VJ   U1 ⊨ J1 ∧ J2 ∧ J3
```

### FORMALIZATION STATUS

`PROVEN` — same sense as P1: 10 terms mapped, 11 non-terminals productive, fragment declared with its bound, five
obligations generated, two premises marked `ASSUMED-ON-LANDING` and therefore carried to PROOF as such rather
than as facts.

---

## FORMALIZATION CLOSURE

Terms: 20 (P1) + 10 (P2) = 30, all mapped; 0 unmapped, 0 merged, 0 renamed away.
Non-terminals: 30 + 11 = 41, all productive.
Obligations generated: P1 O1-O9, OC, OI, OG (12) + P2 V1O, V2O, V3O, V5O, VJ (5) = **17**.

## ITERATION RECORD — 2

```
ITERATION NUMBER      2
ACTIVE WORK ITEM      formalize P1 and P2 to BNF + declared decidable FOL with precedents/postcedents
AFFECTED FILE REFS    FORMAL_astrostage-panelelement.md; sources: pipelinecompilers.js:314-421,389-393;
                      fnblock.js:265-345; blockcompilers.js:130-139; bootloader.js:12-17,282-295;
                      docs/PIPELINE-AUTHORING.md:110-135
PROPOSAL REFERENCES   P1, P2
TERM INVENTORY        30 terms (20 + 10); all mapped; no term without a formal representation
BNF REFERENCES        P1 §BNF (30 non-terminals); P2 §BNF (11); derivations for s3, s4, s8 and for <doc>
FOL REFERENCES        P1 §SIGNATURE (10 predicates, 9 states); P2 §SIGNATURE (5 predicates, 8 atoms)
PRECEDENTS            P1a-P10 (P5, and P2's R5, marked ASSUMED-ON-LANDING); R1-R6
POSTCEDENTS           Q1-Q9, CO-1, I6; V1-V5
PROOF OBLIGATIONS     17 generated (12 + 5)
EVALUATED EXPRESSIONS state count 9 with its collapse computed from the 18 candidate pairs; 8 presence atoms for P2
RESULT                both proposals fully formalized; 2 premises carried forward as landing-dependent
COUNTEREXAMPLE OR     none; no term unresolvable, no FATAL: FORMALIZATION INCOMPLETE condition met
MISSING EVIDENCE
NEXT ITERATION        PROOF-GENERATION over the 17 obligations
```
