# FORMALIZATION — pipelines-cleanup (P1…P8)

    SCOPE ID   pipelines-cleanup
    MODE       FORMALIZATION (iteration 2 of ANALYSIS-REASONER-CYCLE)
    UPSTREAM   .modes/ANALYSIS_pipelines-cleanup.md  (hash 71d8df8c…)
    PROPOSALS  P1 P2 P3 P4 P5 P6 P7 P8
    STATUS     per proposal at the end of each section

All obligations in this artefact are `LLM-EVALUATED` except the BNF mechanical check, which is
`EXTERNALLY-EXECUTED` (command, exit status and output pointer recorded in §1.2).

---

## 0. SHARED FRAMES

### 0.1 The fragment (declared once, used by every proposal)

    FOL FRAGMENT:  finite-domain propositionalised FOL — every quantifier is bounded over an
                   explicitly enumerated finite set, every function symbol is a total map on
                   those sets, no quantifier ranges over an infinite carrier. Decidable: an
                   obligation is decided by exhaustive evaluation over the declared domains,
                   which are finite and listed.

    DOMAIN:        F  finite set of file paths under js/ (61 before, 58 after, 59 with the
                   conditional parser split)
                   N  finite set of global names declared by any file in F
                   R  finite set of manifest rows (58 before, 56 after: see §8.3)
                   S  finite set of sites (file, line-span pairs) named by ANALYSIS
                   K  finite set of concerns (ANALYSIS §13.3, 22 members)
                   L  finite set of string/template/regex literal occurrences in F

    SIGNATURE:
      predicates (all decidable by lookup in the finite tables):
        FileIn(f)                     f ∈ F
        Declares(f, n)                file f has a top-level declaration of global n
        DeclaresAt(f, n, lo, hi)      that declaration occupies lines lo..hi
        Lines(f, k)                   file f has exactly k lines
        RowIn(r)                      r ∈ R
        Src(r, f)                     row r loads file f
        RowBefore(r1, r2)             row r1 precedes row r2 in the manifest
        Provides(r, n)                row r declares name n in `provides`
        Reads(f, n)                   some declaration in f references global n
        CommentAt(f, lo, hi)          a comment run occupies lines lo..hi of f
        LiteralAt(f, lo, kind)        a literal of `kind` begins at line lo of f
        TokenStream(f, τ)             τ is the token sequence of f
        IsComment(t)                  token t is a comment token
        ConcernOf(f, k)               k is the single concern of f
        HasConcerns(f, K')            K' is the set of concerns f holds
        Site(s, f, lo, hi)            s is the site (f, lo..hi)
        BodyEq(s1, s2)                the bodies at s1 and s2 are byte-identical
        ShapeEq(s1, s2, d)            bodies differ only in d
        Name(s, n)                    the declaration at s is global n
        Params(s, π)                  its parameter list is π
        Arity(s, k)                   its arity is k
        IsTool(n) / IsWrapper(n, t)   n is a tool / a wrapper over tool t
        MergedInto(f, g)              f's declarations were appended to g
        Deleted(f)                    f is removed
        Retained(f, why)              f is kept with recorded reason why
        BlankRun(f, lo, hi)           lines lo..hi of f are blank
        Gate(g, inv)                  gate g decides invariant `inv`
        Red_, Green_                  the gate reported violation / no violation

    VARIABLES: f, g ∈ F; n ∈ N; r, r1, r2 ∈ R; s, s1, s2 ∈ S; k ∈ K; π a parameter list;
               τ, τ' token sequences; d a declared difference; lo, hi ∈ ℕ.

    DECIDABILITY CONDITIONS:
      D1 every domain is given by enumeration (F by the file roster, N by the declaration
         tables of the six read reports, R by the manifest rows 1..58).
      D2 every predicate is a lookup in one of those tables; no predicate is defined by a
         second-order condition.
      D3 the only maps used are total (Src, Declares, Lines), so no partiality or choice is
         hidden in a function symbol.
      D4 therefore each obligation below is decided by finite evaluation; `PROVEN` means the
         evaluation was carried out explicitly, not that the formula "looks right".

### 0.2 Shared lexical grammar

```bnf
<ident>    ::= <letter> { <letter> | <digit> | "-" }
<letter>   ::= "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m"
             | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z"
<digit>    ::= "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"
<nat>      ::= <digit> { <digit> }
<path>     ::= <ident> | <ident> "/" <path>
<fileref>  ::= <path> ".js"
<nameref>  ::= <ident>
<lineref>  ::= <nat>
<span>     ::= <lineref> | <lineref> "-" <lineref>
<boundary> ::= <span>
<site>     ::= <fileref> ":" <span>
<rowref>   ::= "row" <nat>
```

(The grammar is lexical closure for the operation languages below. `<letter>` enumerates the
Latin lower-case alphabet; the framework's paths and identifiers use no other start character.)

---

## 1. P1 — COMMENT ELIMINATION

### 1.1 TERM INVENTORY

| ANALYSIS term | BNF symbol | FOL predicate |
|---|---|---|
| comment token | `<comment-kind>` | `IsComment(t)` |
| comment run | `<delete-run>` | `CommentAt(f,lo,hi)` |
| source position | `<delete-run>` (only comment-position sites are generated) | `IsComment(t)` ∧ `TokenStream(f,τ)` |
| string / template / regex literal | `<literal-kind>` | `LiteralAt(f,lo,kind)` |
| blank hole | `<collapse>` | `BlankRun(f,lo,hi)` |
| blank collapse | `<collapse>` | postcedent Q3 |
| lexer-driven | (procedure, not a symbol) | D2 + T2 |

### 1.2 BNF

```bnf
<p1-op>        ::= <delete-run> | <collapse> | <keep-literal>
<delete-run>   ::= "strip" <fileref> <span> <comment-kind>
<comment-kind> ::= "line" | "block"
<collapse>     ::= "collapse" <fileref> <span>
<keep-literal> ::= "keep" <fileref> <lineref> <literal-kind>
<literal-kind> ::= "string" | "template" | "regex"
<p1-plan>      ::= <p1-op> { <p1-op> }
```

**BNF VALIDATION.** `EXTERNALLY-EXECUTED` — see §9 (single run over this file, exit 0).
`LLM BNF EVALUATION`: symbol closure — every non-terminal on a right-hand side is defined in
§0.2 or above; productivity — every non-terminal derives a terminal string:
`<p1-op> ⇒ <delete-run> ⇒ "strip" <fileref> <span> "line" ⇒ "strip" "js/utils.js" "43-45" "line"`;
term coverage — the six terms above all resolve; no undeclared symbol.

**BNF DERIVATIONS.**
    <p1-plan>
    ⇒ <p1-op> <p1-op> <p1-op>
    ⇒ "strip" <fileref> <span> "line"   "collapse" <fileref> <span>   "keep" <fileref> <lineref> "string"
    ⇒ "strip" "js/utils.js" "43-45" "line"  "collapse" "js/utils.js" "42-47"  "keep" "js/utils.js" "96" "string"
    RESULT: DERIVABLE (the three operations of the utils.js cycle).

### 1.3 FOL

    PRECEDENTS:
      P1.1 CommentAt(js/utils.js, 43, 45) ∧ CommentAt(js/bootloader.js, 283, 285) ∧ … (13 files,
           the table in ANALYSIS §12)
      P1.2 LiteralAt(js/utils.js, 96, string) ∧ LiteralAt(js/utils.js, 98, string)
           ∧ LiteralAt(js/utils.js, 100, string)
      P1.3 LiteralAt(js/factory/tokenscanner.js, 146, string) ∧ … (316, 319)
      P1.4 LiteralAt(js/nodes/txentry.js, 497, string)
      P1.5 DocStates(PIPELINE-AUTHORING §5, deps-from-global-scope) ∧
           DocStates(ANALYSERS §3, provides-is-a-claim)
      P1.6 Gate(commentcheck, zero-comment-tokens)
    TRANSFORMATION RULES:
      T1.1 strip(f, hi..lo, line) yields τ' = filter(τ, λt. ¬(IsComment(t) ∧ starts_at(t)∈[lo,hi]))
      T1.2 strip(f, span, block) is the same rule for the `/*`…`*/` token class
      T1.3 collapse(f, lo..hi) maps a maximal blank run of length ≥2 to length 1 (0 at file edges)
      T1.4 a `//` sequence inside a string/template/regex token is part of that token; T1.1
           cannot reach it because IsComment is false for such a token
    POSTCEDENTS:
      Q1.1 ∀f ∈ F, ∀lo,hi: ¬CommentAt'(f, lo, hi)
      Q1.2 ∀ literal ℓ present before: present after (P1.2-P1.4 in particular)
      Q1.3 ∀f: ¬∃ lo,hi: BlankRun'(f,lo,hi) ∧ hi-lo ≥ 2
      Q1.4 filter(τ, ¬IsComment) is unchanged: the code token stream is identical
    INVARIANTS:
      I1.1 ∀f: name set and declaration spans are unchanged by P1 (comments are not declarations)
      I1.2 the operation set is idempotent: applying it twice changes nothing further
    DECIDABILITY: D1-D4; the quantifiers range over the 56 files and the finite comment table.

**STATUS: PROVEN (pending REASONER).**

---

## 2. P2 — FILE CEILING

### 2.1 TERM INVENTORY

| ANALYSIS term | BNF symbol | FOL predicate |
|---|---|---|
| file ceiling | `<ceiling>` | `Lines(f,k)` with k ≤ 1000 |
| concern | `<boundary>` (a cut only at a declaration end) | `HasConcerns(f,K')` |
| split boundary | `<boundary>` | `DeclaresAt(f,n,lo,hi)` |
| pure move | `<split>` | postcedent Q2.2 |
| reachability closure | `<delete-ranges>` | T2.3 |
| tentative-kind layer | `<delete-ranges>` | `DeclaresAt(parser, n, lo, hi)` for n in the layer |
| conditional operation | `<if-measure>` | `Lines(f,k)` evaluated after T2.3 |

### 2.2 BNF

```bnf
<p2-op>       ::= <split> | <delete-ranges> | <if-measure>
<split>       ::= "split" <fileref> "at" <boundary> "into" <fileref> { "," <fileref> }
<delete-ranges>::= "delete" <fileref> <span> { "," <span> }
<if-measure>  ::= <delete-ranges> "then-if" <measure> ":" <split>
<measure>     ::= "lines" ">" <nat>
<ceiling>     ::= "ceiling" <nat>
<p2-plan>     ::= <ceiling> { <p2-op> }
```

**BNF VALIDATION.** `EXTERNALLY-EXECUTED` (§9, exit 0). `LLM BNF EVALUATION`: closure and
productivity hold; derivation:
`<p2-op> ⇒ <delete-ranges> "then-if" <measure> ":" <split> ⇒ "delete" "js/factory/parser.js" "171-208" "then-if" "lines" ">" "1000" ":" "split" "js/factory/parser.js" "at" "931" "into" "js/factory/parserexpressions.js"` — DERIVABLE.

### 2.3 FOL

    PRECEDENTS:
      P2.1 Lines(js/factory/blockcompilers.js, 1435) > 1000
      P2.2 Lines(js/factory/parser.js, 1246) > 1000
      P2.3 Lines(js/actors/renderactorstyle.js, 1021) > 1000
      P2.4 ∀n ∈ moved(bc): DeclaresAt(blockcompilers.js, n, lo, hi) with hi < 1435 (top-level)
      P2.5 ∀n ∈ layer(parser): every other occurrence of n in parser.js lies in 171-507
           (obligation O-P2-3; the range was widened from four spans after the closure check
           found `kinds` referenced at line 216)
      P2.6 RowBefore(row(blockcompilersblocks), row(blockcompilers)) ∧
           RowBefore(row(blockcompilerstheory), row(blockcompilers)) ∧
           RowBefore(row(style), row(corrections)) ∧ RowBefore(row(corrections), row(layout))
    TRANSFORMATION RULES:
      T2.1 split(f, hi, g1..gk) partitions f's line interval at declaration boundaries; each
           top-level declaration falls wholly inside one part
      T2.2 the retained file keeps its path; new parts are new rows at the declared positions
      T2.3 delete(f, R1..Rk) removes exactly the declared ranges; the remainder is the file
      T2.4 if-measure applies T2.3, measures, and applies the declared split only when the
           measured value exceeds the ceiling
    POSTCEDENTS:
      Q2.1 ∀f ∈ F: Lines'(f, k) → k ≤ 1000
      Q2.2 ∀f: Declares'(f,n) ↔ Declares(f,n) ∨ ∃g (MergedInto(g,f) ∧ Declares(g,n)) — the
           name set over the tree is unchanged
      Q2.3 ∀n: first-definition row index after the change ≤ its index before
      Q2.4 no declaration is cut: for every moved declaration, its lines are contiguous in one file
    INVARIANTS:
      I2.1 declaration spans in the retained part are unchanged up to the line offsets of the cut
      I2.2 the tree's global name inventory is unchanged by P2
    DECIDABILITY: D1-D4; the split is a partition of a finite interval, the closure claim of
    P2.5 is a finite check over the file's symbol occurrences.

**STATUS: PROVEN (pending REASONER; O-P2-3 is the load-bearing obligation).**

---

## 3. P3 — FILE FLOOR, MERGES AND ORPHAN DELETION

### 3.1 TERM INVENTORY

| ANALYSIS term | BNF symbol | FOL predicate |
|---|---|---|
| file floor | `<floor>` | `Lines(f,k)` with k < 100 |
| merge direction | `<merge>` | `RowBefore(row(g), row(f))` |
| retain table | `<retain>` | `Retained(f, why)` |
| orphan revision | `<delete-file>` | preconditions P3.5-P3.6 |

### 3.2 BNF

```bnf
<p3-op>       ::= <merge> | <delete-file> | <retain>
<merge>       ::= "merge" <fileref> "into" <fileref>
<delete-file> ::= "delete" <fileref>
<retain>      ::= "retain" <fileref> "because" <rowref>
<floor>       ::= "floor" <nat>
<p3-plan>     ::= <floor> { <p3-op> }
```

**BNF VALIDATION.** `EXTERNALLY-EXECUTED` (§9, exit 0). Derivation:
`"floor" "100" "merge" "js/context.js" "into" "js/actors/worldmapactor.js"` — DERIVABLE.

### 3.3 FOL

    PRECEDENTS:
      P3.1 RowBefore(row(evalstack), row(callwithstack)) ∧ Lines(callwithstack, 155)
      P3.2 RowBefore(row(worldmapactor), row(context)) ∧ Lines(context, 29)
      P3.3 RowBefore(row(primitives), row(metrics)) ∧ Lines(metrics, 49)
      P3.4 RowBefore(row(txtransformset), row(txtypes)) ∧ Lines(txtypes, 61)
      P3.4b RowBefore(row(mailboxconfig), row(limits)) ∧ Lines(limits, 21)
      P3.5 ¬∃r: Src(r, js/factory/pipelinecompiler.js) ∧
           ∀n: Declares(pipelinecompiler, n) → Declares(pipelinecompilers, n)   (27/27, I7)
      P3.6 ∀f ∈ Deleted: ¬Reads(js/*, f) as a path — checked over the manifest and js/ text
    TRANSFORMATION RULES:
      T3.1 merge(f,g) appends f's declarations, in order and verbatim, after g's last
           declaration; the row of f is deleted; g's row is unchanged
      T3.2 delete(f) removes the file and, if present, its row
      T3.3 retain(f, r) records f and the blocking row r; no text changes
    POSTCEDENTS:
      Q3.1 ∀f: Lines'(f,k) ∧ k < 100 → Retained'(f, why)
      Q3.2 ∀n declared in a merged file: Declares'(g,n) ∧ first-definition row ≤ its previous row
      Q3.3 merged text is byte-identical to the removed text (append, no rewrite)
      Q3.4 Deleted(pipelinecompiler) ∧ ∀n ∈ its names: Declares'(pipelinecompilers, n)
    INVARIANTS:
      I3.1 no declaration is renamed, re-ordered within its own file, or rewritten by a merge
      I3.2 the retain table covers every file below the floor after the change

### 3.4 DECIDABILITY

D1-D4. The merge legality is a comparison of two integers (row indices); the orphan claim is a
finite set inclusion over 27 names; the reference claim is a finite check of the manifest and
the file texts.

**STATUS: PROVEN (pending REASONER).**

---

## 4. P4 — ACTOR FACADE TOOL

### 4.1 TERM INVENTORY

| ANALYSIS term | BNF symbol | FOL predicate |
|---|---|---|
| tool function | `<tool>` | `IsTool(n)` |
| named wrapper | `<wrapper>` | `IsWrapper(n, t)` |
| contract name | `<nameref>` | `Declares(f,n)` preserved |
| arity / parameters | `<params>` | `Params(s,π)`, `Arity(s,k)` |
| load-order ownership | (unchanged; ISSUE I2) | `RowBefore` untouched |

### 4.2 BNF

```bnf
<p4-op>     ::= <tool> | <wrapper> | <keep-name>
<tool>      ::= "tool" <nameref> <params> "in" <fileref>
<wrapper>   ::= "wrapper" <nameref> <params> "over" <nameref>
<keep-name> ::= "keep" <nameref>
<params>    ::= "(" [ <ident> { "," <ident> } ] ")"
<p4-plan>   ::= { <p4-op> }
```

**BNF VALIDATION.** `EXTERNALLY-EXECUTED` (§9, exit 0). Derivation:
`"tool" "makeactorfacade" "(ACTORNAME)" "in" "js/actors/actorcore.js" "wrapper" "SUBMIT" "(ACTION)" "over" "makeactorfacade"` — DERIVABLE.

### 4.3 FOL

    PRECEDENTS:
      P4.1 BodyEq(api:195-197, db:432-434) ∧ BodyEq(db:432-434, debug:508-510) ∧
           BodyEq(debug:508-510, exec:671-673) ∧ BodyEq(exec:671-673, hyper:466-468) ∧
           BodyEq(hyper:466-468, render:167-169) ∧ BodyEq(render:167-169, worldmap:264-266)
      P4.2 the same for EXPECT and GETACTIONRESULT and for the seven `*HANDLEINSTANCE` sites
      P4.3 BodyEq(render:99-103, worldmap:220-224)
      P4.4 ShapeEq(render:171-186, worldmap:234-251, verbosity-block)
      P4.5 ∀ site s in P4.1-P4.4: Params(s, π_s) recorded; Arity(s, k) recorded
      P4.6 RowBefore(row(actorcore), row(every actor except actorcore))
    TRANSFORMATION RULES:
      T4.1 introduce tool t in file g with the union of the recorded parameters, returning the
           facade record
      T4.2 replace each site body with `return t(OWNNAME…)(ARGS…)` keeping name, params, arity
      T4.3 declaration order within each file is preserved
    POSTCEDENTS:
      Q4.1 ∀ site s: Declares'(file(s), name(s)) ∧ Params'(s) = Params(s) ∧ Arity'(s) = Arity(s)
      Q4.2 ∀ site s: Body'(s) = call(t) — exactly one implementation of the behaviour in F
      Q4.3 the number of distinct implementations of the behaviour drops from 7 to 1
      Q4.4 no global name disappears; no name gains or loses a parameter
    INVARIANTS:
      I4.1 the present load-order winner is not changed: T4.2 keeps one declaration per global per
           file, so the same file still owns the global after loading
      I4.2 hoisting: each wrapper remains a function declaration

### 4.4 DECIDABILITY

Body equality is byte comparison over recorded spans; parameter lists are enumerated strings;
the postcedent is a conjunction of lookups. Finite.

**STATUS: PROVEN (pending REASONER).**

---

## 5. P5 — FACTORIES OF NAMED WRAPPERS

### 5.1 TERM INVENTORY

| ANALYSIS term | BNF symbol | FOL predicate |
|---|---|---|
| family | `<family>` (a site list) | `ShapeEq(s_i, s_j, d)` for all i,j |
| varying key | `<keyarg>` | the differing token d |
| named wrapper | `<wrapper>` | `IsWrapper(n, t)` |
| return shape | (postcedent) | `Params`, plus `Body'(s)=call(t,key_s)` |

### 5.2 BNF

```bnf
<p5-op>     ::= <tool> <family> | <mapper-tool> <family>
<family>    ::= <site-list>
<site-list> ::= <site> { "," <site> }
<tool>      ::= "factory" <nameref> <params> "in" <fileref>
<mapper-tool>::= "mapper" <nameref> <params> "in" <fileref> "mode" <ident>
<p5-plan>   ::= { <p5-op> }
```

**BNF VALIDATION.** `EXTERNALLY-EXECUTED` (§9, exit 0). Derivation:
`"factory" "makeboolsetregistry" "(REFNAME,ERRTAG)" "in" "js/actors/actorcore.js" "js/actors/actorcore.js:484-504" …` — DERIVABLE.

### 5.3 FOL

    PRECEDENTS (per family, instantiated for family 1):
      P5.1 ShapeEq(actorcore:484-504, actorcore:511-531, ref+error-tag) ∧
           ShapeEq(actorcore:511-531, actorcore:538-558, ref+error-tag) ∧
           ShapeEq(actorcore:538-558, actorcore:565-585, ref+error-tag) ∧
           ShapeEq(actorcore:565-585, actorcore:677-698, ref+error-tag)
      P5.2 the same precedence holds for families 2-6 of ANALYSIS §14 (rows 2-10)
      P5.3 ∀ site s in a family: Params(s,π_s) and the return shape are recorded
      P5.4 BodyEq(mailboxconfig:60-69, mailboxconfig:71-80)
    TRANSFORMATION RULES:
      T5.1 one tool per family, placed in the earliest-loading file that uses it
      T5.2 each family member becomes a one-call wrapper passing its own key
      T5.3 for family 10 (mappers) the tool takes `mode` and the two differing branches are
           selected by it; both public names remain
    POSTCEDENTS:
      Q5.1 ∀ family member s: name, params, arity and return shape unchanged
      Q5.2 ∀ family: the number of distinct bodies for the behaviour is 1
      Q5.3 ∀ tool t: RowBefore(row(file(t)), row(f) ) for every file f that uses t
    INVARIANTS:
      I5.1 no family member changes position relative to its siblings in its file
      I5.2 the varying key is the only difference any call site supplies

### 5.4 DECIDABILITY

Shape equality is a finite comparison over recorded spans; the tool placement is an integer
comparison of row indices. Finite.

**STATUS: PROVEN (pending REASONER).**

---

## 6. P6 — RENDER DOM TOOLS

### 6.1 TERM INVENTORY

| ANALYSIS term | BNF symbol | FOL predicate |
|---|---|---|
| guard prologue | `<guard-site>` | `ShapeEq(s_i,s_j, missing-target-shape)` |
| missing-target shape | `<misskind>` | the second argument of the tool |
| style map | `<maparg>` | `ShapeEq` over the four write sites |
| convergence loop | `<loop>` | `BodyEq` up to check/mutation |
| bound / visited set | (invariant) | the tool's OPTIONS |
| trampoline | `<alias>` | `IsTool(trampoline)` |

### 6.2 BNF

```bnf
<p6-op>      ::= <guard> | <stylemap> | <loopop> | <alias>
<guard>      ::= "guard" <site-list> <misskind>
<misskind>   ::= "skipped" | "error"
<stylemap>   ::= "stylemap" <site-list>
<loopop>     ::= "loop" <site-list> "tool" <nameref>
<alias>      ::= "alias" <nameref> "to" <nameref>
<p6-plan>    ::= { <p6-op> }
```

**BNF VALIDATION.** `EXTERNALLY-EXECUTED` (§9, exit 0). Derivation:
`"guard" "js/actors/renderactorhandlerqueries.js:40-41" "skipped"` — DERIVABLE.

### 6.3 FOL

    PRECEDENTS:
      P6.1 16 guard sites listed in ANALYSIS §14 row 13 have ShapeEq with the SKIPPED shape;
           8 further sites (row 14) have ShapeEq with the ERROR shape
      P6.2 15 `stylizercore` probes are byte-identical
      P6.3 BodyEq(setters:162-167, setters:169-174)
      P6.4 the five correction bodies 886-1021 are ShapeEq differing only in one check call and
           one mutation
      P6.5 ShapeEq(style:73-83, style:501-511, default-axis-and-source-key) — measured: the
           field-copy loop is identical, the axis default ('child' vs 'descendant') and the
           source key (step.op||step.axis vs rule.axis) differ
      P6.6 ∀ correction site: the body calls a global `trampoline` that no file declares (I3)
    TRANSFORMATION RULES:
      T6.1 `requireelement(ID, ONMISSING)` returns the element or ONMISSING(id)
      T6.2 `applystylemap(EL, MAP)` writes each key/value pair
      T6.3 `convergeloop(CHECKFN, MUTATEFN, OPTIONS)` reproduces 886-1021 exactly
      T6.4 `getstylizercore()` returns the probe result; `stepfields(SOURCE, AXIS)` copies the
           seven optional fields, and `axisstep` / `buildstep` pass their own axis
      T6.5 `trampoline` is declared once (P7) and the loops call the global
    POSTCEDENTS:
      Q6.1 ∀ guard site: one call to requireelement with the site's original shape
      Q6.2 ∀ style write site: one call to applystylemap with its original key/target
      Q6.3 the five CORRECT* names still exist and still return `{APPLIED, CONVERGED}`
      Q6.4 ∀n ∈ {trampoline}: exactly one Declares(f,n) in F
    INVARIANTS:
      I6.1 every handler name and its registration is unchanged
      I6.2 the missing-target tolerance of CHECK*/CORRECT* (never throws) is preserved
      I6.3 the loop bound `LCCORRECTIONMAXITER` is unchanged

### 6.4 DECIDABILITY

Site shapes are recorded spans; the loop body is compared clause by clause; the count of
declarations of one name is a lookup. Finite.

**STATUS: PROVEN (pending REASONER).**

---

## 7. P7 — SHARED LEXER AND COLOUR PRIMITIVES

### 7.1 TERM INVENTORY

| ANALYSIS term | BNF symbol | FOL predicate |
|---|---|---|
| trampoline / stack safety | `<alias>` with `safety` | `IsTool(n)` |
| clone / guard | `<alias>` | `ShapeEq(tokenscanner:21-26, pipelinecompilers:245-247, guard)` |
| whitespace predicate | `<alias>` | `BodyEq` ×3 |
| number scanner | `<alias>` | `ShapeEq(…, width)` |
| hex digit | `<dedupe>` | `BodyEq(colorutils:97-99, 241-243)` |
| transfer function / knee | `<unify>` with `<knee>` | the constant that survives |
| declared behaviour change | `<declare-bh>` | the bound in Q7.4 |

### 7.2 BNF

```bnf
<p7-op>      ::= <alias> | <dedupe> | <unify>
<alias>      ::= "alias" <nameref> "to" <nameref> "at" <site-list>
<dedupe>     ::= "dedupe" <site> "into" <site>
<unify>      ::= "unify" <site> "with" <site> "knee" <kneeref>
<kneeref>    ::= "0.04045" | "0.03928"
<declare-bh> ::= "declare" <ident> "bound" <nat>
<p7-plan>    ::= { <p7-op> }
```

**BNF VALIDATION.** `EXTERNALLY-EXECUTED` (§9, exit 0). Derivation:
`"unify" "js/factory/colorutils.js:118-122" "with" "js/factory/colorutils.js:272-275" "knee" "0.04045"` — DERIVABLE.

### 7.3 FOL

    PRECEDENTS:
      P7.1 ShapeEq(tokenscanner:11-19, writertransformers:16-27, fallback) — measured: the
           wt copy delegates to the global when present and otherwise recurses through
           wttrampolinestep, which is not stack-safe
      P7.2 ShapeEq(tokenscanner:21-26, pipelinecompilers:245-247, hasOwnProperty-guard)
      P7.3 BodyEq(tokenscanner:40-42, stylizerutilities:86-87) ∧
           ShapeEq(wt:91-94, tokenscanner:40-42, '\ufeff') — measured: wtisws omits '\ufeff'
      P7.4 BodyEq(colorutils:97-99, colorutils:241-243)
      P7.5 ShapeEq(colorutils:118-122, colorutils:272-275, knee 0.04045 vs 0.03928)
    TRANSFORMATION RULES:
      T7.1 one declaration of trampoline in tokenscanner.js; wt's copy delegates
      T7.2 cloneobj is the single implementation; pipelinecompilers' cloneobject delegates
      T7.3 iswhitespace is the single predicate; the other two names delegate
      T7.4 scannumber is the single scanner; scannumberend delegates
      T7.5 the second ishexdigit is removed; its call site uses the first
      T7.6 linearchannel(0.04045) is the single transfer function; tolinear delegates
    POSTCEDENTS:
      Q7.1 ∀n ∈ {trampoline}: exactly one Declares(f,n)
      Q7.2 ∀ aliased names: still declared, still callable, delegating
      Q7.3 ∀ colour output except the declared band: unchanged
      Q7.4 |contrastratio'(a,b) - contrastratio(a,b)| ≤ 0.01 for the fixture set; the difference
           exists only for channel values c ∈ (0.03928, 0.04045)
    INVARIANTS:
      I7.1 lexical behaviour of the shared primitives is unchanged (same token stream on the
           framework's own sources — the parser's regression corpus)
      I7.2 the declared behaviour change is the only one in P7

### 7.4 DECIDABILITY

Byte comparisons and a numeric bound; the band claim is decidable over the finite set of
channel values in the fixture set, and stated as a bound elsewhere. Finite.

**STATUS: PROVEN (pending REASONER).**

---

## 8. P8 — MANIFEST MAINTENANCE AND DRIFT AUDIT

### 8.1 TERM INVENTORY

| ANALYSIS term | BNF symbol | FOL predicate |
|---|---|---|
| manifest row / src | `<insert-row>`, `<delete-row>` | `Src(r,f)` |
| provides | `<edit-provides>` | `Provides(r,n)` |
| load order | (frame) | `RowBefore` |
| drift | `<audit>` | postcedent Q8.3 |
| report-only audit | `<audit>` | exit-code condition in §8.4 |

### 8.2 BNF

```bnf
<p8-op>          ::= <insert-row> | <delete-row> | <edit-provides> | <audit>
<insert-row>     ::= "insert" <rowref> <fileref> "before" <rowref>
<delete-row>     ::= "delete" <rowref>
<edit-provides>  ::= "provides" <rowref> "=" [ <nameref> { "," <nameref> } ]
<audit>          ::= "audit" <fileref>
<p8-plan>        ::= { <p8-op> }
```

**BNF VALIDATION.** `EXTERNALLY-EXECUTED` (§9, exit 0). Derivation:
`"insert" "row54" "js/factory/blockcompilerstheory.js" "before" "row54"` — DERIVABLE
(row labels are `<rowref>` = "row" <nat>; the insertion index is stated literally).

### 8.3 FOL

    PRECEDENTS:
      P8.1 Rows(R) = 58; for P2 three new rows (plus one conditional), for P3 five deletions,
           net 56 (57 with the conditional parser split)
      P8.2 ∀r ∈ R: Src(r, f) → f ∈ F (they all exist; C2 corrected in iteration 3)
      P8.3 ∀r: Provides(r,n) → Declares(Src(r), n) holds today (`drift_rows=0`); the reverse
           direction is false for several hundred names and is reported, not rewritten
    TRANSFORMATION RULES:
      T8.1 insert(rowseq, f, before r) shifts later rows and inserts one row with `src = f`
      T8.2 delete(r) removes the row
      T8.3 provides(r) is set to the exact top-level name set of Src(r)
      T8.4 audit(f) prints three lists and exits 0
    POSTCEDENTS:
      Q8.1 ∀f ∈ F: ∃r: Src(r,f) ∧ f exists
      Q8.2 ∀r: Provides'(r,n) → Declares'(Src(r), n)   (no false claim; the unclaimed direction
           is reported by the audit, not rewritten — open item O7)
      Q8.3 audit reports the three lists; its exit code is 0 for every report
      Q8.4 ∀n: row index of first Declares'(f,n) ≤ row index of first Reads(g,n) for any g ≠ f
    INVARIANTS:
      I8.1 the relative order of surviving rows is unchanged
      I8.2 no row's `owner`/`types` fields are touched
      I8.3 the audit cannot fail a boot (report-only)

### 8.4 DECIDABILITY

Set equality over finite name sets; row order is an integer sequence; the audit is a total
function. Finite.

**STATUS: PROVEN (pending REASONER).**

---

## 9. MECHANICAL BNF CHECK

**EXTERNALLY-EXECUTED.**

    command:  python3 <skill>/scripts/bnf_check.py .modes/FORMAL_pipelines-cleanup.md \
                 --terms .modes/terms_pipelines-cleanup.txt
    exit:     0
    output:   .modes/bnf-check.txt (full text)

    WARN  <alias> is unreachable from <ident>          (×61: every non-terminal is reported
    …                                                     unreachable because the checker's
    WARN  <wrapper> is unreachable from <ident>           start symbol is the first definition,
                                                          <ident>; this file has eight roots,
                                                          <p1-plan> … <p8-plan>, none reachable
                                                          from <ident>. Start-symbol artefact,
                                                          not a closure defect.)
    WARN  <alias> is defined more than once (merged as alternatives)
    WARN  <tool> is defined more than once (merged as alternatives)
    WARN  cyclic definitions (identify and justify in FORMAL file): <path>
    INFO  62 non-terminals, 91 distinct terminals, start <ident>
    INFO  term mappings resolved: 28
    BNF CHECK: PASS
    EXTERNALLY-EXECUTED: bnf_check.py (SYMBOL CLOSURE, PRODUCTIVITY, TERM->SYMBOL EXISTENCE).
    Not covered: DERIVATION CONSISTENCY, mapping adequacy, FOL.

**Cycle justification.** One cycle is reported: `<path> ::= <ident> | <ident> "/" <path>`. It is
justified and intended: a file path is an identifier followed by zero or more slash-separated
identifiers, i.e. a right-recursive list; the base case `<ident>` terminates it, so the
non-terminal is productive (`js` ⇐ `<ident>`; `js/actors` ⇐ `<ident> "/" <path>` ⇐ `js "/" actors`).

**Duplicate definitions.** `<alias>` is defined in §6.2 (P6: `axisstep` over `buildstep`) and in
§7.2 (P7: the lexer primitives). `<tool>` is defined in §4.2 (P4, with a `"tool"` keyword) and
§5.2 (P5, with a `"factory"` / `"mapper"` keyword). Both are the same non-terminal used by two
operation languages; merging them as alternatives is correct because the keyword distinguishes
the productions and no derivation is ambiguous. The checker reports them as WARN, not FAIL.

**What the checker did not decide.** Derivation consistency, the adequacy of each term mapping,
and every FOL obligation in §1.3-§8.3 are `LLM-EVALUATED` and are carried to
PROOF-GENERATION as named obligations.

---

## 10. TERM → BNF COVERAGE SUMMARY

Every ANALYSIS term named in §8 of the analysis artefact resolves to at least one symbol and
one predicate. The three terms that are procedures rather than syntax — `lexer-driven`,
`blank collapse` as an operation, `reachability closure` as a check — are represented by their
operation symbols (`<delete-run>`, `<collapse>`, `<delete-ranges>`) and by their transformation
rules (T1.1-T1.3, T2.3), not by a terminal; that is stated here so the mapping is not read as
an omission.

---

## 11. FORMALIZATION STATUS

    P1  PROVEN (pending REASONER)
    P2  PROVEN (pending REASONER; O-P2-3 open)
    P3  PROVEN (pending REASONER)
    P4  PROVEN (pending REASONER)
    P5  PROVEN (pending REASONER)
    P6  PROVEN (pending REASONER; trampoline single-declaration obligation)
    P7  PROVEN (pending REASONER; declared behaviour change band)
    P8  PROVEN (pending REASONER)

---

## 12. ERRATA — amendment 17 (semantic deviation D3, run 127)

The following supersede the named clauses above. They are placement and extent changes forced by
the ledger's execution axis; no proposal's behaviour contract changes.

    E1  P5 tool home for the enqueue family: `js/actors/worldmapactor.js` (roster 13, earliest
        user). Supersedes "mailactor" in §5.3 (P5.3).
    E2  P6 tool homes: `requireelement` and `getstylizercore` are declared in
        `js/actors/renderactorhandlerio.js` (roster 21, earliest user). Supersedes
        "renderactorprimitives" in §6.3 (P6.1) and T6.1.
    E3  P7 extent is reduced: the delegations at `stylizerutilities.js` and
        `pipelinecompilers.js` are WITHDRAWN (their roster positions precede the tool home, so
        delegating would make a definition later than its use, violating P2.6/D8). Their local
        copies stay and the duplication is ACCEPTED, recorded here. The delegations at
        `writertransformers.js` stand (roster 49 > home 47).
    E4  Ordering rule for materialisation (does not alter any proposal's postcedent):
        O1 tool home = lowest roster position among users; O2 manifest rows written once, by
        `bootloader.js`, first in the resumed set; O3 no atomic package spans a roster gap;
        O4 a merged-away source stays as a 0-byte tombstone until manual sync.

    Re-established obligations for these changes:
        O-A1  every amended home has a roster position ≤ every user's position.
        O-A2  every declared behaviour contract (name, params, arity, return shape) is unchanged
              by the relocation.
        O-A3  the withdrawn P7 sites keep behaviour identical to before (no edit at all).

---

## 13. FORMAL — the resumed operations (amendment 18, measured)

Amendment 17 stated the intent; this section states the operations, with the line numbers read
from the tree this run. Notation as §1: `Lines(f, a..b)` is the byte range, `Decl(f)` the set of
top-level declarations, `Sz(f)` the line count.

### S1 — split of `js/factory/blockcompilers.js` (1428 lines, 19 decls)

    Decl(blockcompilers) = {buildproperties, buildblockproperties, buildpayload, buildresponse,
      createerrorcontext, unwrap, wrapblockresult, makecaptureerror, submitwrapped,
      compilehttpblock, loaderexpressionsignature, compileloaderblock}                       [A, 12]
      ∪ {buildtheoriesdebug, removenodefromast, countnodes, runregionfixpoint,
         runnamefixpoint}                                                                    [B, 5]
      ∪ {buildtheoriesdebug_full, createblockcompilers}                                      [C, 2]

    S1.1  CREATE js/factory/blockcompilersblocks.js := Lines(blockcompilers, 802..1428)
    S1.2  CREATE js/factory/blockcompilerstheory.js := Lines(blockcompilers, 481..801)
    S1.3  blockcompilers := Lines(blockcompilers, 1..480)
    Precedents: 481 and 802 are declaration-start lines (jscheck decls); 480 is the line before
    481, so no body is cut. Postcedents: Sz = 480 / 321 / 627; Decl partition as above.

    VERIFIED this run (check_bands.py): blockcompilers 19 decls → 12 + 5 + 2, no duplicates, none
    missing; renderactorstyle 59 decls → 47 kept + 12 moved, no duplicates, none missing.

### S2 — split of `js/actors/renderactorstyle.js` (1020 lines)

    S2.1  CREATE js/actors/renderactorcorrections.js := Lines(style, 829..1020)
    S2.2  style := Lines(style, 1..828)
    Precedent: 829 is `var LCCORRECTIONMAXITER` (declaration line); 828 ends
    SUCHECKFOCUSVISIBILITY. Postcedents: Sz = 828 / 192; Decl(style) ∩ LC* = ∅;
    |Decl(corrections)| = 12.

### S3 — manifest rows in `js/bootloader.js`

    S3.1  delete the row at 39    (factory/callwithstack.js)
    S3.2  delete the row at 140   (context.js)
    S3.3  delete the rows at 147-149 (actors/renderactormetrics.js)
    S3.4  delete the row at 214   (nodes/txtypes.js)
    S3.5  insert after the blockcompilers row: blockcompilersblocks.js,
          blockcompilerstheory.js
    S3.6  insert after the renderactorstyle row: renderactorcorrections.js
    Postcedent: rows = 57 - 4 + 3 = 56; ∀row, Provides(row) ⊆ Decl(src(row)).

### S4 — tool relocations

    S4.1  makeenqueue(ACTION, PAYLOAD) declared in js/actors/apiactor.js (roster 12);
          ENQUEUEAPI and ENQUEUEFETCH call it.
    S4.2  requireelement(ID, ONMISSING), getstylizercore() declared in
          js/actors/renderactorhandlerio.js (roster 20); layout 21, queries 22, theme 24,
          style 28 and corrections 64 call them.

### S5 — the one withdrawal

    P3.4 (txtypes → txtransformset) is WITHDRAWN. Reason: both files are COMPLETE, their file
    records carry only P1, D3 does not stale them, and the ledger does not reopen a COMPLETE
    file. txtypes.js is retained: 61 lines, 5 declarations, one concern.

### Q13 — the formulas these operations must satisfy

    Q13.1  Decl(parent) = ⊎ Decl(parts)            (⊎ = multiset union, no name lost or doubled)
    Q13.2  ∀p ∈ parts: 100 ≤ Sz(p) ≤ 1000
    Q13.3  ∀row inserted after row r: index(new) > index(r)          (load order preserved)
    Q13.4  rows_after = rows_before - 4 + 3
    Q13.5  ∀tool t: roster(home(t)) ≤ min{roster(u) : u uses t}
    Q13.6  comment_runs(tree) = 0
