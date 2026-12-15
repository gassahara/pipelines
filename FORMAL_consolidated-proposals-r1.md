# FORMAL: consolidated-proposals-r1

Finite-domain formal fragment (iteration 1). Domains and definitions are stated over the governing texts of
`ANALYSIS_consolidated-proposals-r1.md` §1 as they stand (pre-resolution of V5/V6).

## 0 SORTS AND FUNCTIONS

Sorts: Name (non-empty String), Global, TypeValue, Spec, Map, Prop (plain record), Cmd, Row, Motion.
K7 = {string, number, boolean, object, array, function, any} (seven spec kinds).
R6 = {UNKNOWN_TYPE, NOT_AN_OBJECT, MISSING, REPLY_ONLY, KIND, UNDECLARED} (parser reasons).
R7 = R6 ∪ {MISSING_TYPE} (validate reasons).
Envelope = {TYPE, SENDER, TAG, RECIPIENT, WAITMODE, RESPONSESPEC, CONTEXT}.
PR = {ok: Bool, value: Option, error: Option<{reason: R6, path: Option<String>, expected, received}>}
VR = {valid: Bool, error: Option<String>, type, recipient, reason: Option<R7>, received: List, missing: List,
      undeclared: List, replyonly: List, expected, path, expectedkind} (12 keys).

D-TYPE. A type value T is a function with T.typename : Name, T.iface : Map<Name, Spec>,
T.structure() → {name, required, optional, replyonly, members}, T.validate, T.produce : Prop → Prop (throws on
invalid), T.project : Prop → Prop (declared keys present only).
D-SPEC. Spec = {kind ∈ K7, optional ∈ Bool, replyonly ∈ Bool, defaultvalue ∈ Option, members ∈ Option<Map>,
items ∈ Option<Spec>, closed ∈ Option<Bool>}.
D-PARSE (MC8, source-verified). MAILPARSE(T : TypeValue, S : Prop) → PR;
MAILPARSEFAIL(reason, path, expected, received) = {ok:false, value:null, error:{reason,path,expected,received}};
reason UNKNOWN_TYPE iff T is not a type value; NOT_AN_OBJECT iff S not a non-null non-array object; MISSING iff
required member absent (default applies first, optional skipped); REPLY_ONLY iff replyonly member present;
KIND iff kind mismatch (recursing members/items with dotted/indexed path); UNDECLARED iff closed and a defined
key of S is neither a member nor an envelope key.
D-VALIDATE (MC1). MAILACTORVALIDATE(A : Name, M : Object) → VR; order: object check (NOT_AN_OBJECT), TYPE/type
string (MISSING_TYPE), resolver (UNKNOWN_TYPE), scan members (UNDECLARED, REPLY_ONLY), then MAILPARSE (MISSING,
KIND, ...) mapped into VR; valid iff no branch failed; expected = T.structure().
D-BUILD (MC2). MAILACTORBUILD(A, TYPEARG, P) → {TYPE: name, PAYLOAD: P minus Envelope} where PAYLOAD =
project(P) when a type value resolves (TYPEARG a type value or a registered string), else P minus Envelope;
unknown string throws.
D-DOMQUERY (MC3, MC12, MC13, RR3).
- A command set C, |C| = 40 (the compiler's switch commands); canonical ∉ C.
- Member row M(c) ⊆ Names; block-prop row B(c) ⊆ lowercase Names.
- MC12 rule: B(c) = (c ∉ IDEXEMPT ? {id} : ∅) ∪ {lower(m) | m ∈ M(c) ∧ compiler-emits(c, m)}.
- MC13 corrected literals: M(optimize*) = {ID, THEMESTYLES, OPTIONS}; M(verifycontrast) = {ID, MINRATIO};
  M(verifytextvisibility) = M(verifybuttonvisibility) = M(checkfocusvisibility) = {ID};
  M(verifyharmony) = {ID, OPTIONS}; M(palettegenerate) = {ID, RULESET, OVERRIDES}; M(property) unknown (owed).
- Compile check: for a block (BLOCKID, CMD, props): CMD ∉ C → `domquery-command-unknown`;
  prop ∉ B(CMD) → `domquery-block-property` {BLOCKID, CMD, PROPERTY, ACCEPTED}; outbound member not in M(CMD)
  → `domquery-message-contract`.
D-EXT (RR2). Extension kinds EK = {blocktypes, compilers, analyzers};
sig(blocktypes) = non-empty String; sig(compilers) = Function of arity 4 (BLOCK, ID, BLOCKIO, INHERITED) →
Function(ENV); sig(analyzers) = Function of arity 1 (BLOCK) → {valid: Bool, errors: List<String>}.
registerblockcompilerextension(K, KEY, V) returns {valid:Bool, errors:List<String>}; stores iff valid.
D-MANIFEST (RR1). Registry pairs Reg = {(owner, type)}; manifest list Man = {(owner, type)} from owner/types.
checkregistration(owner,type) iff MAILACTORRESOLVETYPE(owner,type) ≠ null ∧ has iface ∧ handler function.
checkmanifesttypes() → [{OWNER, TYPE, KIND}] with KIND ∈ {manifest-only, registry-only}. (Resolution V5.)
D-LEG (RR4, resolution V5 pending in iteration 1 text as written: {ok, profile, errors}).
D-MOTION (RR5). MOTIONTYPES enums KINDS, CMDS, CLOCKS, EASINGS + number+unit (unit ∈ U = {'', px, em, rem, %,
s, ms, deg, rad}); PARSEMOTIONVALUE(S) → {ok, value, error:{path, reason, expected, received}};
MOTIONNUMBER(V) → {VALUE, UNIT} | null preserved for ANIMATIONLERP.

## 1 INVARIANTS (from acceptance criteria)

INV1 for every MC1 valid message, MAILACTORVALIDATE.valid ⇔ MAILPARSE.ok.
INV2 for every MC2 resolved type, dom(PAYLOAD) ⊆ dom(iface) \ Envelope.
INV3 |C| = 40; ∀c ∈ C, dom(DOMQUERYMESSAGEFIELDS[c]) = M(c); DOMQUERYBLOCKPROPERTIES[c] = B(c).
INV4 canonical ∉ C.
INV5 ∀c with read declaration, M(c) = declared members ∩ compiler-emitted.
INV6 MC13 rows equal the corrected literals above.
INV7 RR2: no invalid extension stored; valid registrations stored copy-on-write.
INV8 RR1: drift rows = symmetric difference Reg Δ Man.
INV9 RR4: 55 shipped rows parse; unknown METRIC → error path rows[i].METRIC.
INV10 RR5: MOTIONNUMBER shape unchanged; PARSEMOTIONVALUE unknown kind → error path kind.
