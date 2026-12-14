# FORMAL — palettegenerate-residual

Governing ANALYSIS: ANALYSIS_palettegenerate-residual-r3.md (governs over residual r2/r1).
All evaluation is LLM BNF EVALUATION / LLM logical evaluation; no grammar engine, script or parser was executed.

## Specification drift check against r2

| proposal | r2 mechanism | r3 statement | verdict | deciding line |
|---|---|---|---|---|
| P1 | choose carrier F or S | exact literal function (overrides) { return astropalettetable; } | NARROWED (legitimate: r3 reads astro-pipeline.js:112 and astro-theme.js:145 showing no palette function exists and astropalettetable is the consumer's palette record) | astro-pipeline.js:112; astro-theme.js:145 |
| P2 | compile gate + runtime guard literals | same literals, same anchors | MATCH | blockcompilersblocks.js:210-212,236-237 |

---

## FORMALIZATION: P1

### TERM INVENTORY
palettegenerate block; command.properties; props.ruleset; astropaletteroles; astropalettetable; function literal carrier; overrides; RULESET; functiontype; handler call RULESET(OVERRIDES||{}); RESPONSE.PALETTE; wrapblockresult; message validation; declarative rule-set object (refused).

### TERM → BNF MAPPING
replacement literal -> <proposalP1>; carrier -> <carrier>; keyword/param/return -> terminals; astropalettetable -> <tableRef>; overrides bag -> <overridesBag>.

### BNF
```bnf
<proposalP1> ::= "ruleset: " <carrier> ", overrides: {}"
<carrier> ::= "function (overrides) { " <returnStmt> " }"
<returnStmt> ::= "return " <tableRef> ";"
<tableRef> ::= "astropalettetable"
```

### BNF VALIDATION
LLM BNF EVALUATION. Four non-terminals, each defined once; terminals identified as quoted tokens; balanced braces/parens; term inventory mapped (the enclosing declaration line is the context quoted in ANALYSIS r3, not rewritten); no undeclared symbol.

### BNF DERIVATIONS
<proposalP1> => "ruleset: " <carrier> ", overrides: {}" => "ruleset: function (overrides) { return astropalettetable; }, overrides: {}". Result: DERIVABLE.

### BNF DECIDABILITY CONDITIONS
Finite productions; membership decidable by fixed token sequence inspection.

### FOL FRAGMENT
Finite-domain propositionalised FOL with bounded quantifiers.

### DOMAIN
CarrierClass = {FunctionLiteral, NonArrayObject, Array, Number, Boolean, Undefined, Null, OtherString} (8 values).
Kind = {function, object, array, number, boolean, undefined, string} (7 values).
MailOutcome = {Valid, FieldKindError, MissingFieldError, UndeclaredError} (4 values).
HandlerOutcome = {PaletteTableReturned, HandlerError}.

### SIGNATURE
Constants: FunctionLiteral, NonArrayObject, Array, Undefined, Null, Valid.
Predicates: TypeOf(c,k); IsFunctionCarrier(c) := c = FunctionLiteral; MsgRulesetKind(m,k); MsgValid(m); HandlerError(m); HandlerReturnsTable(m); IsTableRefDefined(t) := t = astropalettetable and defined var (astro-theme.js:145).

### VARIABLES
c over CarrierClass; k over Kind; m over message state; t over table reference.

### PRECEDENTS
P1-PRE-1 (read): astro-pipeline.js:112 currently sets `ruleset: astropaletteroles, overrides: {}`; astro-theme.js:88 defines astropaletteroles as a populated object (24 role names).
P1-PRE-2 (read): astro-theme.js:145 defines `var astropalettetable = ...` as a top-level global object in the same granted script family.
P1-PRE-3 (read): PALETTEGENERATE.RULESET is functiontype() (renderactorhandlertheme.js:3); handler refuses non-function and otherwise returns {RESPONSE:{PALETTE: ARGS.RULESET(ARGS.OVERRIDES || {})}} (:62-65).
P1-PRE-4 (read): DOMQUERY resolution passes a non-string props.ruleset through unchanged (blockcompilersblocks.js:229-236, :340-343).
P1-PRE-5 (read): message validation checks declared fields kinds (messagetypes.js:131-151) and errors on non-function RULESET; MAILACTORVALIDATE throws at :562.
P1-PRE-6 (read): recorded refusal of a declarative rule-set object (docs/DEV-ACTORS-RENDER.md:335-337).

### TRANSFORMATION RULES
T1: Replace the literal `ruleset: astropaletteroles` in astro-pipeline.js:112 with `ruleset: function (overrides) { return astropalettetable; }`, leaving `, overrides: {}` and every other character of the line/file unchanged. The carrier class changes from NonArrayObject to FunctionLiteral.

### POSTCEDENTS
Q1: Post-edit line 112 has TypeOf(carrier, function) = true (carrier = FunctionLiteral).
Q2: outbound.RULESET = carrier; MsgRulesetKind(m,function) = true; MailOutcome(m) = Valid (ID string optional present as 'approot', OVERRIDES object {}).
Q3: HandlerError(m) = false; HandlerReturnsTable(m) = true: handler calls the literal with overrides {}, receives astropalettetable, returns {RESPONSE:{PALETTE: astropalettetable}}; domquery branch returns wrapblockresult(r.PALETTE, sig).
Q4: No other line of astro-pipeline.js changes; no new top-level declaration; no palette algorithm invented (return is the existing astropalettetable).
Q5: IsTableRefDefined(astropalettetable) = true (var at astro-theme.js:145).

### INVARIANTS
I1: RULESET carrier is not an object/array/number/boolean/null/undefined/string in the post-state.
I2: The replacement substring `ruleset: astropaletteroles` occurs 0 times post-edit; new literal occurs 1 time at line 112.
I3: Handler code and message type unchanged.

### FOL DECIDABILITY CONDITIONS
Finite CarrierClass (8), Kind (7), MailOutcome (4), HandlerOutcome (2); bounded quantifiers; no arithmetic; decidable by finite enumeration.

### FOL PROOF OBLIGATIONS
O1-P1 BNF validity/derivation; O2-P1 precedents; O3-P1 T1 |= Q1; O4-P1 Q2; O5-P1 Q3/Q5; O6-P1 Q4; O7-P1 tree invariant (current carrier object contradicts Q1); O8-P1 class-B realisation.

### FORMALIZATION STATUS
PROVEN (well-formed formalization; verdicts in REASONED).

---

## FORMALIZATION: P2

### TERM INVENTORY
DOMQUERY block; palettegenerate; command.properties; props.ruleset; gatecmd; gateprops; gaters; gatevalid; compile gate; resolvedruleset; pre-send guard; sendandawait; outbound.RULESET; error literal; other commands; top-level declarations; carrier classes.

### TERM → BNF MAPPING
compile guard -> <compileGate>; report kind -> <kindExpr>; runtime guard -> <runtimeGuard>; command predicate -> <cmdCond>; type predicate -> <typeCond>; error strings -> terminals.

### BNF
```bnf
<proposalP2> ::= <compileGateInsertion> <runtimeGuardInsertion>
<compileGateInsertion> ::= "var gatecmd = merged.command && merged.command.COMMAND;" <compileIf>
<compileIf> ::= "if (gatecmd === 'palettegenerate') {" <compileBody> "}"
<compileBody> ::= "var gateprops = merged.command.properties || {};" "var gaters = gateprops.ruleset;" "var gatevalid = typeof gaters === 'function' || (typeof gaters === 'string' && gaters.length > 0);" <compileThrowIf>
<compileThrowIf> ::= "if (!gatevalid) { throw new Error(" <compileMsg> "); }"
<compileMsg> ::= "[DOMQUERY] palettegenerate block \"' + id + '\" requires command.properties.ruleset as a function or a non-empty resolveable string, got " <kindExprG>
<runtimeGuardInsertion> ::= <rtIf>
<rtIf> ::= "if (cmd === 'palettegenerate' && typeof resolvedruleset !== 'function') { throw new Error(" <rtMsg> "); }"
<rtMsg> ::= "[DOMQUERY] palettegenerate block \"' + id + '\" RULESET must resolve to a function, got " <kindExprR>
<kindExprG> ::= "(gaters === undefined ? 'undefined' : (Array.isArray(gaters) ? 'array' : typeof gaters))"
<kindExprR> ::= "(resolvedruleset === undefined ? 'undefined' : (Array.isArray(resolvedruleset) ? 'array' : typeof resolvedruleset))"
```

### BNF VALIDATION
LLM BNF EVALUATION. Every non-terminal defined once; terminals are the quoted insertion text; balanced braces matching the source indentation pattern; term inventory mapped; no undeclared symbol. The guard conditions and throw expressions are themselves well-formed JS expressions by inspection.

### BNF DERIVATIONS
<proposalP2> => <compileGateInsertion> <runtimeGuardInsertion> => compile var/if/body with throw and runtime if with throw. Result: DERIVABLE.

### BNF DECIDABILITY CONDITIONS
Finite token sequences; membership by token-wise comparison.

### FOL FRAGMENT
Finite-domain propositionalised FOL with bounded quantifiers.

### DOMAIN
CarrierClass = {FunctionLiteral, NonEmptyString, EmptyString, NonArrayObject, Array, Number, Boolean, Undefined, Null} (9 values).
Cmd = {palettegenerate, other} (2 values).
Phase = {compile, runtime, send} (3 values).
GateOutcome = {CompileThrow, RuntimeThrow, SendWithFunction, SendWithoutPalette, OtherCommandUnchanged} (5 values).

### SIGNATURE
Constants: palettegenerate, other, FunctionLiteral, NonEmptyString, EmptyString, NonArrayObject, Array, Undefined.
Predicates: CmdIs(cmd, c); StaticLegal(v) := v = FunctionLiteral OR v = NonEmptyString; ResolvedClass(v) := class after P2 resolution rule (non-string identity; string with path char or input name -> Res(v) else v); IsFunction(r) := r = FunctionLiteral; CompileThrows(v) := NOT StaticLegal(v); RuntimeThrows(v) := StaticLegal(v) AND NOT IsFunction(ResolvedClass(v)); SendReached(cmd, phase).
Functions: Res(v) finite map to {FunctionLiteral, NonArrayObject, Undefined, Other}.

### VARIABLES
v over CarrierClass; cmd over Cmd; phase over Phase; o over GateOutcome.

### PRECEDENTS
P2-PRE-1 (read): domquery compiler function entry `compilers[blocktypes.domquery] = function(merged, id, sig) {` at line 210, logdebug at 211, innerfn at 212; insertion anchor after 211 valid scope has merged, id.
P2-PRE-2 (read): resolution block ends line 236; line 237 is `var resolvedaxes = props.axes;`; insertion after 236 inside innerfn has cmd (line 213), id (closure), resolvedruleset (line 229-232).
P2-PRE-3 (read): palettegenerate branch sets outbound.RULESET = resolvedruleset (line 340-343) and sends at line 345 via sendandawait.
P2-PRE-4 (read): createblockanalyzers has only fn and writer (fnblock.js:568-583); compileblock runs analyzer then compiler (blockcompiler.js:140-148); domains compiler gate runs for every domquery block through compileblock.
P2-PRE-5 (read): message type requires RULESET function (renderactorhandlertheme.js:3); handler refuses non-function (theme:62-65); mail validation throws at mailactor.js:562.
P2-PRE-6 (read): VALIDATEDOMQUERYCOMMAND exists at renderactorprimitives.js:48-78 but is not invoked by compileblock or pipeline orchestration in the read files; this proposal does not alter it.
P2-PRE-7 (read): current file has no top-level declarations added by these insertions (both inside function bodies; new compile locals gatecmd/gateprops/gaters/gatevalid are new names not appearing in the domquery compiler function in the read file).

### TRANSFORMATION RULES
T2: Insert compile gate G at line 211/212 boundary; insert runtime guard R at line 236/237 boundary. For cmd = palettegenerate: if NOT StaticLegal(props.ruleset) throw at compile before innerfn creation; else at runtime if NOT IsFunction(ResolvedClass(props.ruleset)) throw before outbound/send. For cmd = other: both guards are skipped (gatecmd check false; runtime condition cmd === palettegenerate false). Message send path unchanged for legal function carrier.

### POSTCEDENTS
Q1: CmdIs(cmd,palettegenerate) AND CompileThrows(v) => GateOutcome = CompileThrow; SendReached(palettegenerate, compile) = false; error message matches the compile literal with kind of v.
Q2: CmdIs(cmd,palettegenerate) AND StaticLegal(v) AND RuntimeThrows(v) => GateOutcome = RuntimeThrow; SendReached(palettegenerate, send) = false; error message matches the runtime literal with kind of resolved value.
Q3: CmdIs(cmd,palettegenerate) AND StaticLegal(v) AND IsFunction(ResolvedClass(v)) => GateOutcome = SendWithFunction; outbound.RULESET = ResolvedClass(v) with typeof function; send proceeds.
Q4: CmdIs(cmd,other) => GateOutcome = OtherCommandUnchanged; both guards skipped and behaviour identical to pre-edit.
Q5: No new top-level declaration; inserted identifiers {gatecmd, gateprops, gaters, gatevalid} declared inside the compiler function body; runtime guard declares no identifier.
Q6: For v = NonArrayObject (current ruleset astropaletteroles), CompileThrows(v) = true.

### INVARIANTS
I1: No palettegenerate send occurs when RULESET is not a function.
I2: Non-palettegenerate commands keep exactly their pre-edit path.
I3: Error throw occurs before outbound construction/sendandawait for both gates.

### FOL DECIDABILITY CONDITIONS
Finite CarrierClass (9), Cmd (2), Phase (3), GateOutcome (5); bounded quantifiers; no arithmetic; finite enumeration decidable.

### FOL PROOF OBLIGATIONS
O1-P2 BNF; O2-P2 precedents; O3-P2 Q1/Q6; O4-P2 Q2; O5-P2 Q3; O6-P2 Q4; O7-P2 Q5; O8-P2 tree invariant (current compiler lacks both guards); O9-P2 class-B realisation; O10-P2 class-B existing blocks census.

### FORMALIZATION STATUS
PROVEN (well-formed formalization; verdicts in REASONED).
