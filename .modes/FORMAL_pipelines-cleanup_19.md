# FORMAL — pipelines-cleanup — 19 (P9-P12)

    INPUT      .modes/ANALYSIS_pipelines-cleanup_amendment19.md
               .modes/ANALYSIS_pipelines-cleanup_amendment20.md
    MODE       FORMALIZATION (cycle iteration 2)
    RESULT     four propositions, five derived obligations, one decidable fragment

## 1. COMPLETE TERM INVENTORY

    T1  F, G, H        files: js/bootloader.js, js/actors/*.js, js/factory/*.js, js/nodes/*.js
    T2  row(F)         the index of F's entry in the literal `pipelinesmanifest` array
                       (bootloader.js:1-288). Integer, 1 <= row(F) <= 56, total and injective on
                       files that appear (some files appear once only; split parts appear as their
                       own rows with `source:` pointing at the parent).
    T3  Declares(F,s)  F contains, at top level, either `function s(...)` or `var s = ...`.
    T4  LoadConsumes(F,s)
                       F contains, in a statement that is evaluated while F is evaluated (i.e. not
                       inside a function body that would be called later), an expression whose
                       evaluation requires the binding s.
    T5  Claims(F,s)    s is an element of the `provides` array of row(F).
    T6  Introduced(s)  s is a name first made available by the cleanup proposals P4-P6.
    T7  Base(F)        the literal prefix concatenated with entry.src before insertion
                       (bootloader.js:368).
    T8  Served(u)      a URL u that the browser has been observed requesting, as reported in a
                       console frame.
    T9  Gate(e)        the function checkexistence(e) (bootloader.js:294-301); returns
                       {ok, missing} where missing lists names in row(e).provides with
                       typeof root[name] === 'undefined'.
    T10 Silent(s)      Introduced(s) ∧ ¬∃G Claims(G,s).
    T11 Fragment       a statement in the actor files of the form
                       `var X = tool(A, B);` at top level.
    T12 Partial deploy the published tree contains a consumer newer than its declarer.

## 2. BNF

### 2.1 Manifest

    <manifest>   ::= "[" <row> ("," <row>)* "]"
    <row>        ::= "{" <src> ("," <provides>)? ("," <owner>)? ("," <types>)? "}"
    <src>        ::= "\"src\"" ":" <string>
    <provides>   ::= "\"provides\"" ":" "[" (<string> ("," <string>)*)? "]"
    <owner>      ::= "\"owner\"" ":" <string>
    <types>      ::= "\"types\"" ":" "[" (<string> ("," <string>)*)? "]"
    <string>     ::= "'" <char>+ "'"

### 2.2 Top-level forms that constitute a load-time binding

    <toplevel>   ::= <funcdecl> | <vardecl> | <callstmt> | <manifestslice>
    <funcdecl>   ::= "function" <ident> "(" <params> ")" <block>
    <vardecl>    ::= "var" <ident> "=" <expr> ";"
    <loadbind>   ::= "var" <ident> "=" <ident> "(" <args> ")" ";"
                   where <ident> is declared in another file and the statement is not inside a
                   <funcdecl> or <block> that is only entered later.

### 2.3 Claim

    <claim>      ::= <string> ∈ <provides>(<row>)

## 3. BNF VALIDATION

    V1  The manifest at bootloader.js:1-288 is a <manifest> of 56 <row>s: 43 rows carry
        <provides>, 9 carry <owner> and <types> as well, and 4 carry <provides> plus a
        `source:` key that the grammar above does not require but does not forbid (an optional
        member; the grammar is permissive at the row level by design, since the loader reads only
        src, source, provides, owner, types).
    V2  Each <loadbind> in §2.2 is derivable: worldmapactor.js:220 = "var" WORLDMAPBEHAVIOR "="
        makebehaviour "(" 'WORLDMAPACTOR' ")" ";" — a <loadbind> at top level, since the nearest
        enclosing construct is the file, not a function.
    V3  actorcore.js:748 and mailactor.js:739 are <funcdecl>s at top level: their enclosing
        construct is the file; actorcore's is preceded by a <funcdecl> that ends at 746, and
        mailactor's follows a <callstmt> at 736.
    V4  No <loadbind> appears inside a function body in the ten sites of P11.2; each was read at
        its line and the preceding brace structure was checked to be at depth 0.

## 4. DECIDABILITY AND DERIVATION OBLIGATIONS

    The fragment needed is: finite integer comparison over row indices, plus finite set membership
    over the union of provides arrays. Both are decidable by a single pass over a 56-row literal
    array and a finite list of names. No quantification over programs, no fixpoint, no undecidable
    question arises.

    OD1  row(F) is well defined for every F that appears in the manifest (56 rows, distinct srcs
         apart from the `source:` parents which are not their own rows).
    OD2  Declares(F,s) is decidable by reading F: the declaration forms are syntactically
         distinguishable at depth 0.
    OD3  LoadConsumes(F,s) is decidable given the depth-0 criterion of V4.
    OD4  Claims(F,s) is decidable by inspecting the literal array.
    OD5  Gate(e) is decidable at runtime: it iterates a finite array and tests typeof.

## 5. FOL FRAGMENT

    Signature: Row(-,-) : File × Int; Declares(-,-) : File × Name; LoadConsumes(-,-) : File × Name;
               Claims(-,-) : File × Name; Eval(-,-) : File × Time.

    A1  ∀F ∀s ( LoadConsumes(F,s) → ∃G ( Declares(G,s) ∧ Row(G) < Row(F) ) )
    A2  ∀s ( Introduced(s) → ∃G ( Declares(G,s) ∧ Claims(G,s) ) )
    A3  ∀F ∀s ( LoadConsumes(F,s) ∧ ¬∃G(Declares(G,s) ∧ Row(G) < Row(F)) → ¬Bound(s, Eval(F)) )
    A4  ∀e ( Gate(e).ok → ∀s ∈ provides(e) Bound(s, Eval(e)) )
    A5  ∀F ∀s ( LoadConsumes(F,s) ∧ ¬Bound(s,Eval(F)) → ReferenceError(F,s) )
    A6  ∀s ( Silent(s) → ¬∃e Gate(e) reports s )

## 6. PRECEDENTS AND POSTCEDENTS

    P9  PRECEDENT  Declares(mailactor, makebehaviour) ∧ ∃F LoadConsumes(F, makebehaviour, row(F) > 105)
        POSTCEDENT Declares(actorcore, makebehaviour) ∧ ¬Declares(mailactor, makebehaviour)
                   ∧ Row(actorcore) = 43 < Row(F) for every consumer F
        FORMAL     A1 holds after P9 for s = makebehaviour because the unique declarer's row is
                   strictly less than every consumer row established in P11.2.

    P10 PRECEDENT  Silent(makeactorfacade) ∧ Silent(makebehaviour) ∧ Silent(WORLDMAPFACADE) ∧ …
        POSTCEDENT Claim(actorcore, makebehaviour) ∧ Claim(actorcore, makeactorfacade)
                   ∧ Claim(worldmap, WORLDMAPFACADE) ∧ Claim(debug, DEBUGFACADE) ∧ …
        FORMAL     A2 becomes true; by A4 a missing definiens yields Gate(e).ok = false with
                   s ∈ missing, hence by A6 ¬Silent(s) after P10.

    P11 PRECEDENT  no table exists recording A1's instances
        POSTCEDENT a table with 9 rows, holds = true on each, transcribed from §3 of amendment 20
        FORMAL     P11 asserts no new proposition; it is the witness set for A1 at the current tree.

    P12 PRECEDENT  Base(bootloader) = "FRAMEWORK/js/" ∧ Served("https://…/pipelines/js/actors/…")
        POSTCEDENT Base(bootloader) = "js/" ∨ the published tree contains the FRAMEWORK wrapper
        FORMAL     ∀e ( Served(Base(e) + e.src) ) — the loader requests only URLs the site serves.
                   P12 is conditional: it is decided by one observed request line.

## 7. PROPOSITION → PROPOSAL MAP

    A1  ⇐ P9 (+ P11 as witness)        A2 ⇐ P10        A3/A5 ⇐ the diagnosis of amendment 19
    A4  ⇐ POSTCEDENT of P10            A6 ⇐ P10        Base parity ⇐ P12

## 8. WHAT THE FORMALIZATION REJECTS

    R1  A matcher-based check of A1 is rejected as a formal method: string matching decides
        "s occurs in F", not LoadConsumes, and cannot see depth-0 or evaluation time (OD3).
    R2  A lazy-facade redesign is rejected at this point: it would move A5 from load time to first
        call, weakening loudness instead of establishing A2. If P10 is applied, A2 is sufficient.
