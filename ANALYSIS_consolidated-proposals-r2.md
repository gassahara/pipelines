# ANALYSIS: consolidated-proposals-r2 (repair pass; closes V2-V6)

Pass statement. Scope `consolidated-proposals`, iteration 2 of ANALYSIS-REASONER-CYCLE; verifies against and
governs over r1. No new source reads (evidence from r1 verification reads: messagetypes.js:230-452,
mailactor.js:24-223, docs reads r3). No source write. Resolutions V1-V6 of r1 §2 are now in force as the
consolidated proposal text.

## 1 RESOLUTIONS IN FORCE (literals)

R-1 RR1 (manifest drift). checkmanifesttypes() → [{OWNER, TYPE, KIND}] with
KIND ∈ {'manifest-only', 'registry-only'}; 'manifest-only' = listed in the manifest owner/types and not
registered; 'registry-only' = registered in MAILACTORVOCABULARY and not listed. checkregistration uses
MAILACTORRESOLVETYPE(OWNER, TYPE:string) (measured signature, mailactor.js:38-44), requires a type value with
iface and a handler function; report mode: rows go to the boot report field manifestdrift, no boot failure;
failure record {src, missingtypes} unchanged.

R-2 RR2 (typed extension). Signature table:
'blocktypes' → non-empty string; 'compilers' → function of arity 4 (BLOCK, ID, BLOCKIO, INHERITED) returning
function(ENV); 'analyzers' → function of arity 1 (BLOCK) returning {valid: Bool, errors: List<String>}.
registerblockcompilerextension(KIND, KEY, VALUE) returns {valid: Bool, errors: List<String>}; stores iff valid;
report mode until the extension-call census (owed read) is closed.

R-3 RR3 (single DOMQUERY table). DOMQUERYCOMMANDS: Map with 40 entries, CMD → record
{CMD, KIND ∈ {getter, setter, message}, MSGTYPE, MEMBERS, BLOCKPROPS, IDEXEMPT, REQUIREDPROPS}.
DOMQUERYMESSAGEFIELDS[c] = MEMBERS(c); DOMQUERYBLOCKPROPERTIES[c] = BLOCKPROPS(c) (P12 rule); DOMQUERYCOMMANDREGISTRY
derived view. DOMQUERYMSGTYPEFOR(CMD, NAMES): declared CMD → MSGTYPE; undeclared CMD → null and the compiler
raises `domquery-command-unknown`. canonical ∉ DOMQUERYCOMMANDS. Initial MEMBERS/BLOCKPROPS rows = MC13
corrected rows (R-6). Exported names preserved: DOMQUERYCOMMANDREGISTRY, DOMQUERYMESSAGEFIELDS,
DOMQUERYBLOCKPROPERTIES, DOMQUERYMSGTYPEFOR, VALIDATEDOMQUERYCOMMAND.

R-4 RR4 (legibility). LEGIBILITYROWTYPE 15 fields (ROW, ORDER, CONCERN, DOC, SC, LEVEL, METRIC, SCOPE,
THRESHOLD, UNIT, EXEMPT, FIX, ANNOTATE, STATUS, EVIDENCE); enums: METRIC 12 values, SCOPE 5, LEVEL profile names,
FIX 14 or null, STATUS {VERIFIED, PROXY, HOUSE}, EXEMPT tokens enumerated from the 55 rows;
PARSELEGIBILITYPROFILE(PROFILE) → {ok: Bool, value: Option<rows>, error: Option<{reason, path, expected,
received}>} (first failure, P8 shape); row count 55 (L01-L04, L06-L56); unknown METRIC → error path
'rows[i].METRIC'; legibilityisrow remains wrapper returning {valid, errors}; legibilityrows/legibilityrow/
legibilitythreshold/legibilitylevels/legibilityfamilies/legibilityfamilystate signatures unchanged;
LEGIBILITYEXEMPT gains the token branches.

R-5 RR5 (motion). MOTIONTYPES enums KINDS, CMDS, CLOCKS, EASINGS + number+unit type with unit enum
{'', px, em, rem, %, s, ms, deg, rad}; PARSEMOTIONVALUE(SOURCE) → {ok, value, error:{reason, path, expected,
received}}; enum lookup by hasOwnProperty; MOTIONNUMBER keeps {VALUE, UNIT}|null over the shared parser;
MOTIONKIND/MOTIONCOMMAND/MOTIONDESUGAR/ANIMATIONEASE contracts unchanged.

R-6 MC13 (row repair; prerequisite of RR3). DOMQUERYMESSAGEFIELDS rows: optimizecontrast/optimizeharmony/
optimizetextvisibility/optimizebuttonvisibility = ['ID','THEMESTYLES','OPTIONS']; verifycontrast =
['ID','MINRATIO']; verifytextvisibility = verifybuttonvisibility = checkfocusvisibility = ['ID']; verifyharmony =
['ID','OPTIONS']; palettegenerate = ['ID','RULESET','OVERRIDES']; property remains owed.
DOMQUERYBLOCKPROPERTIES derived by P12 rule: optimize* ['id','themestyles','options']; verifycontrast
['id','minratio']; the three ['id']; verifyharmony ['id','options']; palettegenerate ['id','ruleset','overrides'].

## 2 DOCUMENTATION CORRECTION (R8; corrected text, replaces r3 part (a) where it differs)

`docs/DEV-DOMAINS.md` `messagetypes.js` section — Workings paragraph on the parser rewritten:
"The parser is `MAILPARSE(TYPEVALUE, SOURCE)` (`js/messagetypes.js:444-452`): it checks that `TYPEVALUE` is a
type value (`UNKNOWN_TYPE`), that `SOURCE` is a non-null non-array object (`NOT_AN_OBJECT`), then walks the
iface through `MAILPARSEMEMBERMAP(SPECMAP, SOURCE, PREFIX, CLOSED)` (`:371-442`). A missing required member is
`MISSING` (a default value is applied first, an optional member is skipped); a reply-only member present is
`REPLY_ONLY`; a kind mismatch is `KIND` with the dotted or indexed `path` and the expected kind; with a closed
map a defined key that is neither a member nor an envelope key is `UNDECLARED`. It returns
`{ok:true, value:<new object>, error:null}` or `{ok:false, value:null, error:{reason, path, expected,
received}}`; `MAILPARSEFAIL(REASON, PATH, EXPECTED, RECEIVED)` constructs the failure (`:363-369`), and the
parser never throws. `memberdescriptor(NAME, SPEC)` describes one member for `structure()`; it is not a parser."
Contract table row added: "MAILPARSE(TYPEVALUE, SOURCE) → PR (6 reasons: UNKNOWN_TYPE, NOT_AN_OBJECT, MISSING,
REPLY_ONLY, KIND, UNDECLARED); MAILPARSEFAIL → the failure record."

`docs/DEV-COMMUNICATION.md` §1 step 3 (corrected):
"3. Type resolution: `MAILACTORRESOLVETYPE(ACTORNAME, TYPE)` takes a string name and returns the registered
type value or `null`; `MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD)` accepts a type value or a registered
string and returns `{TYPE: name, PAYLOAD}`; a string that resolves to nothing throws `[SENDINSTRUCTION]
unknown message type:`."
§1 step 5 (corrected):
"5. `MAILACTORVALIDATE(RECIPIENT, MESSAGE)` returns the 12-key result `{valid, error, type, recipient, reason,
received, missing, undeclared, replyonly, expected, path, expectedkind}` with `reason` ∈ {NOT_AN_OBJECT,
MISSING_TYPE, UNKNOWN_TYPE, UNDECLARED, REPLY_ONLY, MISSING, KIND}; a recipient with a dispatch behaviour but
no registered interfaces is refused (`[MAILACTOR] no-interface-for-recipient`)."
§3 second bullet (corrected):
"`MAILPARSE(TYPEVALUE, SOURCE)` is the parser over a type value (see `docs/DEV-DOMAINS.md` messagetypes
section); the validate result above is its wrapper: it classifies object/type/resolver first, scans
undeclared/reply-only members, then calls the parser for MISSING and KIND. `MAILACTORINTERFACES(OWNER)` returns
the owner's interface map; `MAILACTORINTERFACE(OWNER, TYPE)` returns `structure()` or `null`;
`MAILACTORRESOLVETYPE(OWNER, TYPE)` takes the type name string; `MAILACTORBUILD` accepts a type value or a
registered name."

All other r3 part (a)/(b) text is carried unless it stated a literal corrected by §1 (RR1 KIND, RR3 fields,
RR4 count/shape, RR2 parameter names, DOMQUERYMSGTYPEFOR fallback).

## 3 VERDICT

Seven violations of r1 are resolved by the literals of §1 and the corrected doc text of §2. Iteration 2 proof
re-discharges them; no new issue raised. Halt on 73 PROVEN / 0 VIOLATION / 0 UNDECIDABLE.
