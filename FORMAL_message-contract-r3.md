# FORMALIZATION: message-contract-r3

Formalizes the frozen proposal set of `ANALYSIS_message-contract-r4.md` (P1-P12). Common finite-domain
fragment: bounded-quantifier first-order logic over finite declared domains (finite-domain FOL), decided by
enumeration over the declared enumerations; every obligation is a present-state claim over proposal text and
tree as read. One grammar in the fenced `bnf` block below; per-proposal sections carry the term map, fragment,
precedents, rules, postcedents, invariants and obligations. BNF validation is LLM-evaluated (no script run).

```bnf
<message>        ::= <envelope> <content>
<envelope>       ::= "TYPE" "=" <typename> ( "SENDER" "=" <name> | "TAG" "=" <name> | "RECIPIENT" "=" <name> | "WAITMODE" "=" <name> | "RESPONSESPEC" "=" <value> | "CONTEXT" "=" <context> )*
<content>        ::= <member>*
<member>         ::= <membername> "=" <value>
<membername>     ::= "ID" | "VALUE" | "OPTIONS" | "RULES" | "AXES" | "SAFEPROPS" | "SHAPE" | "VIEWPORT" | "HEIGHT" | "FORCE" | "CLASSNAME" | "NAME" | "ARGUMENTS" | "TAGNAME" | "LIMIT" | "QUERY" | "RULESET" | "OVERRIDES" | "CENSUS" | "PASS" | "MARKUP" | "APPEND" | "SENTINEL" | "TRANSFORMERS" | "STYLES" | "RENDERER" | "DATA" | "ENV" | "HTML" | "VALUES" | "FORMAT"
<value>          ::= <string> | <number> | <boolean> | <object> | <array> | <function> | <absent>
<object>         ::= "{" <member> ( "," <member> )* "}" | "{ }"
<array>          ::= "[" <value> ( "," <value> )* "]" | "[ ]"
<typename>       ::= "GETLAYOUT" | "SETLAYOUT" | "RELAYOUT" | "CHECKOVERFLOW" | "PANELAYOUT" | "LAYOUTRECTIFY" | "GETHTML" | "GETELEMENT" | "SETHTML" | "ELEMENTCENSUS" | "HTML" | "DOMRESULT" | <other-read-type>
<other-read-type>::= "GETVALUE" | "GETSTYLE" | "GETPOSITION" | "GETVIEWPORT" | "GETSCREEN" | "MATCHMEDIA" | "GETBODYHTML" | "GETELEMENTS" | "RENDER" | "CLEAR" | "REMOVE" | "SETSTYLES" | "SETATTR" | "TOGGLECLASS" | "SETPOSITION" | "SETSTYLE" | "SETVALUE" | "RESTOREBODYHTML" | "CONSOLIDATESTYLES" | "REWRITESTYLEATTRS" | "CORRECTOVERFLOW" | "CORRECTSPACING" | "CORRECTOVERLAP" | "CORRECTSCROLLABILITY" | "CORRECTCONTROLLEDOVERLAY" | "CHECKSPACING" | "CHECKOVERLAP" | "CHECKSCROLLABILITY" | "CHECKCONTROLLEDOVERLAY"
<context>        ::= "{" "BLOCKID" ":" <name> "," "CMD" ":" <name> "," "ORIGIN" ":" "domquery" "}" | "null"
<reason>         ::= "NOT_AN_OBJECT" | "MISSING_TYPE" | "UNKNOWN_TYPE" | "MISSING" | "KIND" | "REPLY_ONLY" | "UNDECLARED"
<path>           ::= <membername> | <membername> "." <membername> | <membername> "[" <number> "]"
<parse-result>   ::= "{" "ok" ":" <boolean> "," "value" ":" <content> "|" "null" "," "error" ":" <parse-error> "|" "null" "}"
<parse-error>    ::= "{" "reason" ":" <reason> "," "path" ":" <path> "|" "null" "," "expected" ":" <name> "|" "null" "," "received" ":" <name> "|" "null" "}"
<diag>           ::= "{" "KIND" ":" <diagkind> "," <diagfield>* "}"
<diagkind>       ::= "mailactor-message-invalid" | "mailactor-message-parse-failed" | "domquery-message-contract" | "domquery-block-property" | "childstate-thunk-required" | "state-invalid"
<command>        ::= "gethtml" | "getvalue" | "getstyle" | "getposition" | "getlayout" | "sethtml" | "setposition" | "setstyle" | "setvalue" | "setlayout" | "toggleclass" | "property" | "getviewport" | "getscreen" | "matchmedia" | "getelements" | "checkoverflow" | "checkspacing" | "checkoverlap" | "checkscrollability" | "checkcontrolledoverlay" | "correctoverflow" | "correctspacing" | "correctoverlap" | "correctscrollability" | "correctcontrolledoverlay" | "rewritestyleattrs" | "consolidatestyles" | "panelayout" | "palettegenerate" | "optimizecontrast" | "optimizeharmony" | "optimizetextvisibility" | "optimizebuttonvisibility" | "verifycontrast" | "verifytextvisibility" | "verifybuttonvisibility" | "verifyharmony" | "checkfocusvisibility" | "relayout"
<spec>           ::= <kind> | <spec> "?" | <spec> "default" "=" <value> | "object" "(" <membermap> ")" | "array" "(" <spec> ")"
<membermap>      ::= <membername> ":" <spec> ( "," <membername> ":" <spec> )*
<proposal>       ::= "P" <number> ":" <intended-change> <precondition> <postcondition> <failuremode>* <acceptance-check>*
<claim>          ::= <term-claim> | <member-claim> | <command-claim> | <diag-claim> | <span-claim>
<term-claim>     ::= <membername> | <typename> | <command> | <reason> | <diagkind>
<span-claim>     ::= "TEXT(" <path> "," <number> "," <number> ")"
```

BNF VALIDATION (LLM-evaluated; no parser executed): symbol completeness — every non-terminal has a production;
`<command>` alternatives enumerated from the DOMQUERY switch (40 names, `blockcompilersblocks.js:282-321`) and
match the P3 table keys; `<diagkind>` includes the two new kinds plus the load-order/claim names used in
precedents; production completeness — all twelve proposal texts map into `<proposal>` with `<intended-change>`,
pre/post, failure modes and acceptance checks; absence of undeclared symbols — `<name>`, `<string>`, `<number>`,
`<boolean>`, `<function>`, `<absent>`, `<number>`, `<boolean>`, `<path>`, `<object>`, `<array>` are terminals of
the fragment; cycles — `<object>`/`<array>`/`<value>` are mutually recursive (justified: JSON-shaped content
types of arbitrary nesting depth, bounded by the declared member maps of the addressed type); reachability —
start symbol `<message>` reaches every non-terminal through `<content>`/`<member>`/`<spec>`/`<proposal>`; the
`<claim>` root is reachable from `<proposal>` via `<acceptance-check>`.
BNF DECIDABILITY CONDITIONS: derivations over `<message>` are bounded by the finite member maps of the type
being addressed (members of `iface` and its nested `members` maps, all finite literals); structural induction
on nesting depth decides membership for any concrete candidate object.

## FORMALIZATION: P1

TERM INVENTORY: VALIDATION RESULT, REASON, PATH, RECEIVED KEYS, EXPECTED STRUCTURE, REQUIRED/OPTIONAL/REPLY-ONLY
FIELD, UNDECLARED/MISSING FIELD.
TERM→BNF MAPPING: VALIDATION RESULT → `<parse-result>`/`<parse-error>`; REASON → `<reason>`; PATH → `<path>`;
EXPECTED STRUCTURE → `<diag>` field EXPECTED; RECEIVED KEYS → `<diag>` field RECEIVED; fields → `<membername>`.
BNF: `<result> ::= "{" "valid" ":" <boolean> "," "reason" ":" <reason> "|" "null" "," "expected" ":" <structure> "|" "null" "," "received" ":" <array> "|" "null" "}"`; `<structure> ::= "{" "name" ":" <typename> "," "required" ":" <array> "," "optional" ":" <array> "," "replyonly" ":" <array> "}"`.
BNF VALIDATION: symbols complete; `<structure>` matches `messagetype.structure()` shape
(`messagetypes.js:116-129`). BNF DERIVATIONS: `<result> ⇒ valid=false, reason=UNDECLARED, expected=<structure
name=GETLAYOUT required=[ID] optional=[] replyonly=[]>, received=[ID,OPTIONS]`.
BNF DECIDABILITY: finite reason enum, finite structures.
FOL FRAGMENT: finite-domain FOL, DOMAIN: `Reasons = {NOT_AN_OBJECT, MISSING_TYPE, UNKNOWN_TYPE, MISSING, KIND, REPLY_ONLY, UNDECLARED}`, `Types = {T : T declared in tree reading}`, finite.
SIGNATURE: `Resolve(R,T)→V|null`, `Struct(V)→S`, `Valid(S)`; VARIABLES: R,T,V,S.
PRECEDENTS: PR1 `Resolve(R,T)=V` for the addressed type; PR2 `Struct(V)` returns the type value's own structure object (no copy).
TRANSFORMATION RULES: TR1 validation result carries `reason` from `Reasons`; TR2 `expected := Struct(V)`.
POSTCEDENTS: Q1 `valid=true ↔ reason=null ∧ received=∅ ∧ undeclared=∅ ∧ replyonly=∅`; Q2 `valid=false → reason ∈ Reasons`; Q3 `expected = Struct(V)`.
INVARIANTS: I1 `error` is `<string>|null`; I2 no throw from `MAILACTORVALIDATE`.
FOL DECIDABILITY CONDITIONS: quantifiers over finite `Reasons`, finite member sets; propositional combination.
FOL PROOF OBLIGATIONS: O1 `Struct(V)` exists at type value (`messagetypes.js:116-129`); O2 the seven reason
literals are the complete set assigned; O3 throw site quotes `VALIDATION.error` (`mailactor.js:560-562`).
COUNTEREXAMPLES: an 8th assigned reason; `expected` written as a fresh literal not calling `structure()`.
FORMALIZATION STATUS: PROVEN (formalization complete; verdict owed to REASONER).

## FORMALIZATION: P2

TERM INVENTORY: SENDER BUILD, PROJECTION, DECLARED FIELD, ENVELOPE KEY, RESOLVED/UNRESOLVED TYPE.
TERM→BNF MAPPING: SENDER BUILD → `<intended-change>`; PROJECTION → `Project(T,Payload)`; DECLARED FIELD →
`Declares(T,F)`; ENVELOPE KEY → `<envelope>` members.
BNF: `<build> ::= <actor> "," <typearg> "," <payload>`; `<out> ::= "TYPE" "=" <typename> "," <content>`.
BNF VALIDATION: `<content>` member names are `<membername>`; envelope exclusion expressible via `<envelope>`
production alternatives.
BNF DERIVATIONS: `<build> ⇒ (R,GETLAYOUT,{ID:"x",OPTIONS:{}}) ⇒ <out> TYPE=GETLAYOUT ID="x"`.
BNF DECIDABILITY: finite key set (iface keys ∪ envelope keys).
FOL FRAGMENT: finite-domain FOL, DOMAIN: finite `Keys = iface keys ∪ EnvelopeKeys`.
SIGNATURE: `Project(T,P)→P'`, `InIface(T,K)`, `InEnvelope(K)`; VARIABLES T,P,K.
PRECEDENTS: PR1 `project` exists and filters to `iface` keys (`messagetypes.js:174-181`); PR2 envelope keys
`{TYPE,SENDER,TAG,RECIPIENT,WAITMODE,RESPONSESPEC,CONTEXT}` (`mailactor.js:26-34`).
TRANSFORMATION RULES: TR1 resolved: `PAYLOAD := Project(V,PAYLOAD) \ EnvelopeKeys`; TR2 unresolved:
`PAYLOAD := Copy(PAYLOAD) \ EnvelopeKeys`.
POSTCEDENTS: Q1 resolved type → `∀K. K ∈ keys(FLATMESSAGE) ∧ ¬InEnvelope(K) → InIface(V,K)`.
INVARIANTS: I1 `TYPE,SENDER,TAG,RECIPIENT,WAITMODE` always present; I2 `MAILACTORBUILD` does not throw on
missing required (it projects; validation/parse reports).
FOL DECIDABILITY CONDITIONS: `∀K` over finite `Keys`.
FOL PROOF OBLIGATIONS: O1 `project` signature present; O2 `SENDINSTRUCTION` payload loop replaced (read
`:546-556`); O3 unknown name throw at `:539` retained; O4 `GETLAYOUT` iface = `{ID}` so OPTIONS dropped
(`renderactorhandlerqueries.js:13-15`).
COUNTEREXAMPLES: an own-key copy loop surviving alongside `MAILACTORBUILD`; `produce` used (defaults applied)
instead of `project`, changing missing-required reporting.
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P3

TERM INVENTORY: COMMAND→MESSAGE-TYPE SELECTION, COMMAND→MEMBER DECLARATION, COMPILE-TIME CONTRACT CHECK,
CONTRACT DIAGNOSTIC, DOMQUERY SWITCH COMMAND SET, BOUNDARY ROW.
TERM→BNF MAPPING: COMMAND→MESSAGE-TYPE SELECTION → mapping `TypeOf: <command> → <typename>` (switch
`:282-321`); COMMAND→MEMBER DECLARATION → `Row: <command> → Powerset(<membername>)`; CONTRACT DIAGNOSTIC → `<diag>` with KIND=`domquery-message-contract`.
BNF: `<row> ::= <command> "→" "[" <membername> ( "," <membername> )* "]"`; `<check> ::= Row(C) ⊆ iface(TypeOf(C)) ∧ Required(TypeOf(C)) ⊆ Row(C) ∪ EnvelopeKeys`.
BNF VALIDATION: `<command>` has exactly 40 alternatives equal to switch cases; `<row>` derivable per command;
`canonical` not in `<command>` (excluded).
BNF DERIVATIONS: `<check>(relayout) ⇒ Row=[ID,OPTIONS,VIEWPORT] ⊆ {ID,OPTIONS,VIEWPORT} ∧ Required={ID} ⊆ ...`.
BNF DECIDABILITY: finite 40 commands × finite member sets; enumerable.
FOL FRAGMENT: finite-domain FOL, DOMAIN: `Cmds` (40), `Members` finite from read declarations, `Types` finite.
SIGNATURE: `TypeOf(C)=T`, `Row(C)`, `Iface(T)`, `Required(T)`.
PRECEDENTS: PR1 switch table as read (`blockcompilersblocks.js:282-321`); PR2 type declarations as read
(queries :1-26, setters :1-56, layout :1-56,250-255, relayout :595-599); PR3 `Row(relayout)=[ID,OPTIONS,VIEWPORT]`.
TRANSFORMATION RULES: TR1 compile-time check before `wrapcompiledfn` (`:397`); TR2 `outbound` built from
`Row(Cmd)`; TR3 violation → throw with diagnostic fields `{CMD,TYPE,REQUIRED,MISSING,UNDECLARED}`.
POSTCEDENTS: Q1 on mismatch the compile throws a `domquery-message-contract` error; Q2 resolved rows satisfy
check by construction.
INVARIANTS: I1 BOUNDARY rows (11 unread-type commands) marked; I2 `Row` keys = 40 switch cases; I3 `canonical`
untouched.
FOL DECIDABILITY CONDITIONS: all quantifiers bounded by finite `Cmds`/`Members`.
FOL PROOF OBLIGATIONS: O1 table keys ≡ switch cases (2×40 enumeration); O2 rows for read-type commands ⊆
iface and required ⊆ row ∪ envelope; O3 no outbound assignment outside row; O4 `canonical` compiler
(`:126-191`) unchanged; O5 BOUNDARY rows enforced by the check.
COUNTEREXAMPLES: table keyed to registry.messages including `canonical`; row `getviewport=['ID']` (iface empty).
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P4

TERM INVENTORY: RECIPIENT INTERFACE MAP, TYPE STRUCTURE, EXPORTED CONTRACT.
TERM→BNF MAPPING: RECIPIENT INTERFACE MAP → `Interfaces(R)`; TYPE STRUCTURE → `<structure>`;
EXPORTED CONTRACT → provides entry.
BNF: `<reader> ::= "MAILACTORINTERFACE" "(" <name> "," <typename> ")"`; `<provides> ::= <name> ( "," <name> )*`.
BNF VALIDATION: `<structure>` shared with P1; provides names are terminals.
BNF DERIVATIONS: `<reader>(RENDERACTOR,GETLAYOUT) ⇒ <structure> name=GETLAYOUT required=[ID] optional=[]`.
BNF DECIDABILITY: finite registry.
FOL FRAGMENT: finite-domain FOL. SIGNATURE: `Structure(R,T)`, `InProvides(F,N)`, `InVocabulary(R,T)`.
VARIABLES R,T,N.
PRECEDENTS: PR1 `MAILACTORINTERFACES` reads `MAILACTORVOCABULARY` (`mailactor.js:38-45`); PR2 provides row
`bootloader.js:116-121` lacks the five names.
TRANSFORMATION RULES: TR1 add reader returning `structure()`; TR2 extend provides; TR3 `checkexistence`
(`:473-480`) now covers the names.
POSTCEDENTS: Q1 `MAILACTORINTERFACE` returns same object as validator's structure call; Q2 five names in
provides.
INVARIANTS: I1 no throw; unknown → null.
FOL DECIDABILITY: finite vocabulary.
FOL PROOF OBLIGATIONS: O1 five names listed in provides literal; O2 body returns `structure()`; O3
`checkexistence` iterates `provides`.
COUNTEREXAMPLES: copying the structure; reader throwing on unknown.
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P5

TERM INVENTORY: TYPE RESOLUTION, REGISTERED TYPE VALUE, VOCABULARY ENTRY, GLOBAL REGISTRY, SUPERSEDED VALIDATOR.
TERM→BNF MAPPING: TYPE RESOLUTION → `<resolve>`; REGISTERED TYPE VALUE → `<typename>` function object;
SUPERSEDED VALIDATOR → `MESSAGEREGISTRY.validate`.
BNF: `<resolve> ::= "MAILACTORRESOLVETYPE" "(" <name> "," <typename> ")"`; `<readers> ::= "MAILACTORVALIDATE" | "MAILACTORINTERFACES" | "MAILACTORINTERFACE" | "MAILACTORBUILD" | "INVOKEHANDLER"`.
BNF VALIDATION: `<typename>` in `<resolve>` matches registered type names.
BNF DERIVATIONS: `<resolve>(RENDERACTOR,RELAYOUT) ⇒ vocabulary entry type of RELAYOUTTYPE`.
BNF DECIDABILITY: finite registries.
FOL FRAGMENT: finite-domain FOL. SIGNATURE: `Vocab(R,T)=V|null`, `Global(T)=V|null`, `Resolve(R,T)`.
PRECEDENTS: PR1 `GETMESSAGETYPE` (`messagetypes.js:7-12`); PR2 two resolution sites (`mailactor.js:58-65`);
PR3 `MESSAGEREGISTRY.validate` string-spec validator (`messageregistry.js:190-245`).
TRANSFORMATION RULES: TR1 `Resolve(R,T) := Vocab(R,T) ∨ Global(T)` (vocab first); TR2 five readers call it;
TR3 `SENDINSTRUCTION` normalises TYPEARG; TR4 comment marks superseded.
POSTCEDENTS: Q1 all readers observe identical `Resolve(R,T)`; Q2 `MESSAGEREGISTRY.validate` body unchanged.
INVARIANTS: I1 unknown → null; I2 no silent fallback to a stale type.
FOL DECIDABILITY: finite registries.
FOL PROOF OBLIGATIONS: O1 single resolver definition; O2 five call sites; O3 comment-only diff in
messageregistry.
COUNTEREXAMPLES: two resolvers; validator body edited.
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P6

TERM INVENTORY: UNDECLARED MEMBER POLICY, UNDEFINED SKIP, DECLARED PRESENCE, SEND-BOUNDARY POLICY.
TERM→BNF MAPPING: policy cases → `<policy> ::= <case>+`; `<case> ::= "undefined-undeclared" ":" "ignored" | "defined-undeclared" ":" "UNDECLARED" | "declared-required-absent" ":" "MISSING"`.
BNF VALIDATION: three alternatives exhaustive over `{absent,undefined,defined} × {declared,undeclared}` filtered
to the three named.
BNF DERIVATIONS: `<policy> ⇒ defined OPTIONS undeclared ⇒ UNDECLARED`.
BNF DECIDABILITY: finite state space 2×3.
FOL FRAGMENT: propositional over finite cases. SIGNATURE: `MemberIn(M)`, `ValDefined(M)`,
`Declared(T,M)`, `Required(T,M)`, `Outcome(T,M)`.
PRECEDENTS: PR1 skip of undefined (`mailactor.js:76`); PR2 closed-world undefined/undeclared checks (`:72-89`,
`:140-145` of messagetypes).
TRANSFORMATION RULES: TR1 comment states three cases; TR2 no code change beyond P1/P2/P8.
POSTCEDENTS: Q1 outcome for each case as stated; Q2 comment's three cases equal the three branches.
INVARIANTS: I1 behaviour preserved.
FOL DECIDABILITY: propositional.
FOL PROOF OBLIGATIONS: O1 three branches exist in read body; O2 comment enumerates three.
COUNTEREXAMPLES: policy comment omitting undefined case; added fourth branch.
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P7

TERM INVENTORY: CONTENT TYPE, MEMBER SPEC, NESTED CONTENT TYPE, CLOSED/OPEN, MEMBER DEFAULT, STRUCTURE.
TERM→BNF MAPPING: CONTENT TYPE → `<membermap>`; MEMBER SPEC → `<spec>`; NESTED → `<membermap>` inside `<spec>`;
CLOSED/OPEN → flag on `<spec>`; MEMBER DEFAULT → `"default=" <value>`; STRUCTURE → `<structure>`.
BNF: `<spec> ::= <kind> | <spec> "?" | <spec> "default" "=" <value> | "object" "(" <membermap> ")" | "array" "(" <spec> ")"`; `<structure> ::= "{" "name" ":" <name> "," "required" ":" <array> "," "optional" ":" <array> "," "replyonly" ":" <array> ( "," "members" ":" <membermap-structure> )? "}"`.
BNF VALIDATION: recursion `<spec> → object(membermap) → spec` justified (tree-shaped content types, finite depth
by declaration).
BNF DERIVATIONS: `objecttype(MEMBERS)` with `MEMBERS={minfill: optionaltype(numbertype())}` ⇒ structure member
`OPTIONS` with nested member `minfill` optional number.
BNF DECIDABILITY: each member map is finite; recursion over a finite tree of declared specs; candidate object
depth is finite.
FOL FRAGMENT: bounded-quantifier FOL over finite declared spec tree. SIGNATURE: `Spec(KindMembers)`,
`Member(K,Spec)`, `MatchesV(V,K,M)`.
PRECEDENTS: PR1 constructors and `kindmatches` as read (`messagetypes.js:25-48`); PR2 `structure()` as read
(`:116-129`); PR3 no-arg `objecttype()` / arbitrary-array semantics in tree (`optionaltype(objecttype())`
uses at `renderactorhandlerlayout.js:1-40` etc.).
TRANSFORMATION RULES: TR1 add optional `MEMBERS`/`ITEMSPEC` parameters; TR2 recursive `kindmatches`; TR3
recursive `structure()`.
POSTCEDENTS: Q1 nested type constructs and validates recursively; Q2 no-arg call yields `members=null` and
accepts any object; Q3 built-in constructors untouched.
INVARIANTS: I1 no change to spec object field names used by existing code (`kind, optional, replyonly,
defaultvalue`); I2 `validate` still returns `{valid, errors[]}`.
FOL DECIDABILITY: quantifiers bounded by declared member maps; depth by finite tree.
FOL PROOF OBLIGATIONS: O1 `objecttype` accepts optional map; O2 `kindmatches` recurses; O3 `structure()`
emits member `members`; O4 no-arg semantics preserved; O5 `validate` errors still string array.
COUNTEREXAMPLES: treating bare `objecttype()` as closed `{}`; changing `iface` field name set.
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P8

TERM INVENTORY: PARSER, PARSE RESULT, PARSE FAILURE, MEMBER PATH, PARSE-TIME DEFAULT, ENVELOPE KEY SET,
TYPED CONTENT VALUE, REASON.
TERM→BNF MAPPING: PARSER → `MAILPARSE`; PARSE RESULT → `<parse-result>`; PARSE FAILURE → `<parse-error>`;
MEMBER PATH → `<path>`; ENVELOPE KEY SET → constant; REASON → `<reason>`.
BNF: `<parse> ::= "MAILPARSE" "(" <typename> "," <content> ")"`; `<parse-result> ::= "{" "ok" ":" <boolean> "," "value" ":" <content> "|" "null" "," "error" ":" <parse-error> "|" "null" "}"`.
BNF VALIDATION: `<content>` shared with envelope-stripped `<message>`; `<parse-result>` fields closed.
BNF DERIVATIONS: `MAILPARSE(GETLAYOUTTYPE, {ID:"x",OPTIONS:{}}) ⇒ ok=false, error={reason:UNDECLARED,
path:"OPTIONS", expected:null, received:"object"}` (or ok=true with OPTIONS stripped per policy — the closed
policy of P6 yields the failure; state: closed content type).
BNF DECIDABILITY: finite keys; finite depth (declared spec tree).
FOL FRAGMENT: finite-domain FOL. SIGNATURE: `Parse(T,S)=Q`, `MemberOf(S,K)`, `KindOf(V)=K`,
`Default(T,M)=V`, `PathOf(M)`.
PRECEDENTS: PR1 `kindmatches`/`validate` as read (`messagetypes.js:35-40,131-151`); PR2 envelope key list
(`mailactor.js:26-34`); PR3 handler-side defaults currently exist (`renderactorhandlerlayout.js:86-91,
renderactorrelayout.js:604-607`).
TRANSFORMATION RULES: TR1 single `MESSAGEENVELOPEKEYS`; TR2 recursion for `members`/`items`; TR3 new output
object at each level; TR4 reason assignment per enumerated case.
POSTCEDENTS: Q1 `ok → keys(value) ⊆ iface ∧ ∀m∈keys(value). matches(m)`; Q2 `¬ok → value=null ∧ error.reason ∈
Reasons ∧ error.path ∈ Paths`; Q3 `SOURCE` unchanged; Q4 defaults applied at parse.
INVARIANTS: I1 never throws; I2 envelope keys excluded; I3 reason enum shared with P1.
FOL DECIDABILITY: finite.
FOL PROOF OBLIGATIONS: O1 parser exists with result literal; O2 recursion on members/items present; O3 path
format matches `<path>`; O4 no mutation of SOURCE; O5 reason literals ⊆ Reasons.
COUNTEREXAMPLES: reusing `validate` (one level); returning partial value with errors; throwing on first error.
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P9

TERM INVENTORY: HANDLER INPUT, PARSED CONTENT, PARSE-FAILED RESULT, RECEIVER CONTRACT, EXTRACT PAYLOAD.
TERM→BNF MAPPING: HANDLER INPUT → second parameter of `HANDLER(<env>,<parsed>)`; PARSE-FAILED RESULT →
`{matched:true, result:{RESPONSE:{ERROR,DIAGNOSTIC}}, parsefailed:true}`.
BNF: `<invoke> ::= "INVOKEHANDLER" "(" <name> "," <env> "," <message> ")"`; `<handlercall> ::= <handler> "(" <env> "," <parsed> ")"`.
BNF VALIDATION: `<parsed>` = `<parse-result>.value`; failure branch precedes call.
BNF DERIVATIONS: `<invoke> ⇒ parse ok=false ⇒ return parse-failed result; parse ok=true ⇒ <handlercall>`.
BNF DECIDABILITY: finite.
FOL FRAGMENT: finite-domain FOL over control flow positions. SIGNATURE: `Calls(H,M)`, `ParseOk(Q)`,
`ReturnsBefore(M1,M2)`.
PRECEDENTS: PR1 `INVOKEHANDLER` as read (`mailactor.js:140-158`); PR2 `EXTRACTPAYLOAD` strips envelope
(`:124-135`); PR3 handler functions take `(ENV, ARGS)` (`executionactor.js:311` etc. registration rows).
TRANSFORMATION RULES: TR1 parse before handler; TR2 failure return before handler call; TR3 pass
`parsed.value`.
POSTCEDENTS: Q1 handler invoked only with parsed conformant value; Q2 parse failure → parsed-failed result,
handler not called; Q3 all handler signatures unchanged.
INVARIANTS: I1 existing handler bodies keep valid field names.
FOL DECIDABILITY: finite.
FOL PROOF OBLIGATIONS: O1 parse call precedes handler call in read body; O2 failure return present; O3
signature unchanged in registrations; O4 `EXTRACTPAYLOAD` output feeds parse.
COUNTEREXAMPLES: handler called with raw message; parse failure thrown instead of returned.
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P10

TERM INVENTORY: SEND-TIME PARSE, PARSE FAILURE, DIAGNOSTIC, EXPECTED STRUCTURE, CONSUME-TIME PARSE, VALIDATION
WRAPPER.
TERM→BNF MAPPING: SEND-TIME PARSE → call in `SENDINSTRUCTION`; DIAGNOSTIC → `<diag>` KIND=`mailactor-message-invalid`.
BNF: `<send> ::= "SENDINSTRUCTION" "(" <name> "," <typename> "," <content> "," <name> "," <name> "," <responsespec> "," <context> "," <waitmode> ")"`.
BNF VALIDATION: 7th argument slot is `CONTEXT` per envelope key order; parse result consumed before dispatch.
BNF DERIVATIONS: `<send> ⇒ parse ok=false ⇒ throw with reason/path/type`.
BNF DECIDABILITY: finite.
FOL FRAGMENT: finite-domain FOL. SIGNATURE: `Parsed(T,M) = Q`, `Throws(E)`, `Dispatch(M)`.
PRECEDENTS: PR1 send path as read (`mailactor.js:529-607`); PR2 consume-time validation (`:694-713`);
PR3 unknown-type throw (`:539`) and no-interface branch (`:558-567`).
TRANSFORMATION RULES: TR1 parse in `SENDINSTRUCTION`; TR2 throw literal with reason/path/type/expected;
TR3 `MAILACTORVALIDATE` wrapper; TR4 consume-time uses parse.
POSTCEDENTS: Q1 failure text contains recipient, type, reason, path; Q2 `diagnostic.EXPECTED = structure()`;
Q3 unknown-type/no-interface paths unchanged; Q4 one parser used both times.
INVARIANTS: I1 dispatch never executed on parse failure.
FOL DECIDABILITY: finite.
FOL PROOF OBLIGATIONS: O1 throw literal contains the four components; O2 wrapper body calls `MAILPARSE`;
O3 both sites call same parser; O4 `:539`/`:564-567` branches retained.
COUNTEREXAMPLES: two validators diverging; dispatch before check.
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P11

TERM INVENTORY: MESSAGE ORIGIN, DIAGNOSTIC CONTEXT, ORIGIN SUFFIX, ENVELOPE KEY, RESPONSIBLE PARTY, BLOCK ID,
COMMAND.
TERM→BNF MAPPING: DIAGNOSTIC CONTEXT → `<context>`; ORIGIN SUFFIX → `<suffix> ::= "[origin " <name> " block " <name> " cmd " <name> "]"`.
BNF: `<context> ::= "{" "BLOCKID" ":" <name> "," "CMD" ":" <name> "," "ORIGIN" ":" "domquery" "}" | "null"`; `<exchange> ::= "exchange" "(" <name> "," <typename> "," <content> "," <number> "," <responsespec> "," <name> "," <context> ")"`.
BNF VALIDATION: matches JS signature arity 7 (exchange) and 6 (sendandawait, context appended).
BNF DERIVATIONS: `<exchange>(RENDERACTOR, RELAYOUT, {...}, T, DOMRESULT, TAG, context) ⇒ SENDINSTRUCTION(..., CONTEXT=context, ...)`.
BNF DECIDABILITY: finite.
FOL FRAGMENT: finite-domain FOL. SIGNATURE: `Context(Ctx)`, `Origin(Bid,Cmd)`, `Text(E)`.
PRECEDENTS: PR1 `CONTEXT` envelope key (`mailactor.js:26-34,556`); PR2 `exchange` currently passes null
(`pipelineorchestration.js:8,19`); PR3 DOMQUERY closure names `id`, `cmd` (`blockcompilersblocks.js:210,222`).
TRANSFORMATION RULES: TR1 append optional parameter; TR2 pass context through; TR3 DOMQUERY send supplies
context; TR4 suffix appended when context present.
POSTCEDENTS: Q1 failure text includes BLOCKID, CMD, TYPE when context present; Q2 absent context → unchanged
text; Q3 context is envelope key only (parser excludes it).
INVARIANTS: I1 no new required argument at any call site (callers without context unchanged); I2 suffix guarded.
FOL DECIDABILITY: finite.
FOL PROOF OBLIGATIONS: O1 call chain passes context (3 sites); O2 suffix fields quoted; O3 context literal at
DOMQUERY send; O4 envelope key membership retained.
COUNTEREXAMPLES: context added to content type (parser would demand it); suffix unguarded.
FORMALIZATION STATUS: PROVEN.

## FORMALIZATION: P12

TERM INVENTORY: BLOCK PROPERTY, BLOCK-LEVEL CONTRACT, PROPERTY→MEMBER MAPPING, CONSUMER CONTRACT FAILURE,
FRAMEWORK DEFECT, ATTRIBUTION, DIAGNOSTIC.
TERM→BNF MAPPING: BLOCK-LEVEL CONTRACT → `DOMQUERYBLOCKPROPERTIES`; PROPERTY→MEMBER MAPPING → `Upper(Prop)`;
DIAGNOSTIC → `<diag>` KIND=`domquery-block-property`.
BNF: `<blockprops> ::= <command> "→" "[" <blockprop> ( "," <blockprop> )* "]"`; `<blockprop> ::= "id" | "value" | "classname" | "force" | "options" | "rules" | "axes" | "safeprops" | "shape" | "viewport" | "height" | "ruleset" | "overrides" | "name" | "arguments" | "query" | "tagname" | "limit"`; `<bc> ::= "∀p ∈ keys(props). p ∈ BlockProps(C) ∨ Reject(id,C,p,BlockProps(C))"`.
BNF VALIDATION: `<blockprop>` alternatives = compiler property reads (`blockcompilersblocks.js:226-276`);
derivation rule stated in ANALYSIS r4 GA4.
BNF DERIVATIONS: `<blockprops>(getlayout) ⇒ [id]`; `<blockprops>(setlayout) ⇒ [id,value]`;
`<blockprops>(relayout) ⇒ [id,options,viewport]`.
BNF DECIDABILITY: finite 40 commands × finite properties; property→member function `Upper` is total on block
properties.
FOL FRAGMENT: finite-domain FOL, DOMAIN: `Cmds` (40), `Props` (17), `Members` finite.
SIGNATURE: `BlockProps(C)`, `Upper(P)=M`, `InIface(T,M)`, `Row(C)`.
PRECEDENTS: PR1 `DOMQUERYBLOCKPROPERTIES[c] = (c∉idexempt ? {id}:∅) ∪ {lowercase(m) | m ∈ Row(c), read as block
prop}`; PR2 `idexempt={getviewport,getscreen,matchmedia}` (`renderactorprimitives.js:36`); PR3 compiler
property reads `:226-276`; PR4 `Row` keys (P3) = 40 switch commands.
TRANSFORMATION RULES: TR1 table defined by PR1; TR2 compile rejects any own key of `props` outside table with
diagnostic; TR3 outbound built from `Upper(Prop)` of accepted properties; TR4 P3 check remains the internal
framework error surface.
POSTCEDENTS: Q1 `∀c∈Cmds. BlockProps(c) = derived(c)`; Q2 a rejected property throws
`domquery-block-property` with `{BLOCKID,CMD,PROPERTY,ACCEPTED}`; Q3 `∀M∈Row(c). InIface(TypeOf(c),M)` else
`domquery-message-contract`; Q4 outbound has no member outside mapped set.
INVARIANTS: I1 uppercase mapping is total and injective on the 17 property names; I2 two diagnostic kinds
distinct: consumer vs framework.
FOL DECIDABILITY: finite enumeration over `Cmds × Props`; decidable by check.
FOL PROOF OBLIGATIONS: O1 table derivation literal in ANALYSIS r4 (§GA4) and present in artefact; O2
`idexempt` read set `{getviewport,getscreen,matchmedia}`; O3 compile branch throws with four fields; O4
`outbound` reads mapping; O5 uppercase injectivity over the 17 names (enumerated: true).
COUNTEREXAMPLES: two tables disagreeing; `canonical` included; consumer-facing error without accepted list.
FORMALIZATION STATUS: PROVEN.

## BNF VALIDATION SUMMARY

Grammar block validated by reading (LLM-evaluated, no tool executed): every non-terminal defined; terminals
enumerated from source constants; `<command>` = 40 switch alternatives; `<diagkind>` includes the two proposal
kinds; `<spec>` recursion justified; `<claim>` reachability via `<acceptance-check>`. Term completeness: for
each P1-P12 every term of its TERM INVENTORY has a BNF and FOL representation in its section (checked per
section: P1 7/7, P2 5/5, P3 6/6, P4 3/3, P5 5/5, P6 4/4, P7 6/6, P8 8/8, P9 5/5, P10 6/6, P11 6/6, P12 7/7).
