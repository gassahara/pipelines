# FORMAL: consolidated-proposals-r2 (corrected definitions)

Formal revision. Carries `FORMAL_consolidated-proposals-r1.md` §0-§1 for MC1-MC12, RR5 and D-TYPE/D-SPEC/D-PARSE/
D-VALIDATE/D-BUILD/D-MOTION unchanged; replaces the four definitions and one invariant named below (resolutions
R-1..R-6 of ANALYSIS r2). Sorts: kinds added KIND_DRIFT = {manifest-only, registry-only}; record fields of a
command as stated.

## D-MANIFEST' (RR1)

Reg = {(owner, type) | MAILACTORVOCABULARY[owner][type].type is a type value}; Man = {(owner, type) | manifest
row owner has type in its types list}.
checkregistration(owner, type) ⇔ let T = MAILACTORRESOLVETYPE(owner, type:string):
T ≠ null ∧ T.iface is object ∧ ∃ handler h = RESOLVEHANDLER(owner, type) with typeof h = function.
checkmanifesttypes() = [{OWNER: o, TYPE: t, KIND: k} | (o,t) ∈ Reg Δ Man ∧ k = (t listed in manifest ∧ (o,t) ∉ Reg
? 'manifest-only' : 'registry-only')].
Report mode: rows appended to runpipelineboot().manifestdrift; ok unaffected. Failure record shape unchanged:
{src, missingtypes}.

## D-EXT' (RR2)

sig = {blocktypes: λv. typeof v = string ∧ v ≠ '',
       compilers: λv. typeof v = function ∧ arity(v) = 4 (BLOCK, ID, BLOCKIO, INHERITED) ∧ ∀x. typeof v(...) = function (arity 1, ENV),
       analyzers: λv. typeof v = function ∧ arity(v) = 1 (BLOCK) ∧ result has Bool valid and List<String> errors}.
registerblockcompilerextension(KIND, KEY, VALUE) = {valid: Bool, errors: List<String>};
stored ⇔ valid; report mode records invalid values without altering boot (precondition: census closed).

## D-DQ' (RR3, carries MC13 rows)

DOMQUERYCOMMANDS : Map(CMD → CD), CD = {CMD: Name, KIND: {getter,setter,message}, MSGTYPE: Name, MEMBERS:
List<Name>, BLOCKPROPS: List<Name>, IDEXEMPT: Bool, REQUIREDPROPS: List<Name>}; |dom(DOMQUERYCOMMANDS)| = 40;
canonical ∉ dom.
DOMQUERYMESSAGEFIELDS[c] = CD(c).MEMBERS; DOMQUERYBLOCKPROPERTIES[c] = CD(c).BLOCKPROPS = P12 rule applied to
MEMBERS, IDEXEMPT, compiler-emitted set.
DOMQUERYMSGTYPEFOR(CMD, NAMES) = CD(CMD).MSGTYPE if CMD ∈ dom; null otherwise → refuse domquery-command-unknown.
Initial CD rows MEMBERS/BLOCKPROPS = MC13 literals:
optimize* {ID,THEMESTYLES,OPTIONS}/{id,themestyles,options}; verifycontrast {ID,MINRATIO}/{id,minratio};
verifytextvisibility, verifybuttonvisibility, checkfocusvisibility {ID}/{id}; verifyharmony {ID,OPTIONS}/
{id,options}; palettegenerate {ID,RULESET,OVERRIDES}/{id,ruleset,overrides}; property owed (unassigned).
Exports preserved: DOMQUERYCOMMANDREGISTRY, DOMQUERYMESSAGEFIELDS, DOMQUERYBLOCKPROPERTIES, DOMQUERYMSGTYPEFOR,
VALIDATEDOMQUERYCOMMAND.

## D-LEG' (RR4)

Row fields 15 as D-LEG; enums M12, S5, Lprofiles, F14∪{null}, ST3, T(exempt tokens over 55 rows);
|rows| = 55.
PARSELEGIBILITYPROFILE(PROFILE) → {ok: Bool, value: Option<List<Row>>, error: Option<{reason, path, expected,
received}>}; first failure; unknown METRIC at row i → error.path = 'rows[' + i + '].METRIC';
legibilityisrow ↔ {valid: Bool, errors: List<String>} (wrapper).

## DOC (corrected documentation set)

The R8 documentation text for MC1-MC12 is the corrected text of ANALYSIS r2 §2 (MAILPARSE(TYPEVALUE, SOURCE),
PR shape, MAILPARSEMEMBERMAP as parser, memberdescriptor as descriptor, MAILACTORRESOLVETYPE string-only,
MAILACTORBUILD value-or-string) plus r3 part (a) for the remainder.

## INVARIANTS (replaces INV7-INV9 of r1)

INV7' no invalid extension stored; valid registrations stored copy-on-write; report mode does not alter boot.
INV8' drift rows = Reg Δ Man with KIND ∈ KIND_DRIFT, reported in manifestdrift; boot ok unaffected in report mode.
INV9' 55 shipped rows parse; unknown METRIC error path rows[i].METRIC; PARSELEGIBILITYPROFILE result = PR shape.
INV10' (RR5) unchanged; MOTIONNUMBER shape preserved.
