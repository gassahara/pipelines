# DEV-LANGUAGE — the scanner, the parser, the type rules and the fn-block analyser

This document covers 4 elements: `factory/tokenscanner.js` · `factory/parser.js` · `typesystem.js` ·
`factory/fnblock.js`. The coverage claim is the heading count: four `### <src>` headings follow, in manifest
order (`js/bootloader.js:6-11`), and each carries the four axes — **Surface**, **Workings**, **Contract**,
**Arguments**.

These four rows are the language layer: a character scanner, a free-identifier parser built on it, a
twenty-function type vocabulary that nothing calls, and the gate that decides whether an authored `fn`/`writer`
block may run. The dependency runs one way — `tokenscanner.js` is required by `parser.js`
(`js/factory/parser.js:83`, `:888`) and by `fnblock.js` (`js/factory/fnblock.js:15`, `:21`, `:362`);
`parser.js` is required by `fnblock.js` at `js/factory/fnblock.js:443`; `typesystem.js` requires nothing and is
required by nothing in this tree (see §3).

---

### factory/tokenscanner.js

**Surface**

Twenty-six top-level names are defined in the file. The manifest advertises exactly two of them —
`isidentifierstart` and `isidentifierpart` — on one row (`js/bootloader.js:6-8`). The other twenty-four are
file-local by the manifest's own count: `hasown` (`:9`), `trampoline` (`:11`), `cloneobj` (`:21`), `has` (`:28`),
`contains` (`:32`), `iswhitespace` (`:40`), `islineterminator` (`:44`), `isdigit` (`:48`), `reserved` (`:64`),
`builtins` (`:76`), `isreserved` (`:88`), `isbuiltin` (`:89`), `punctuators` (`:95`), `startswithat` (`:113`),
`matchpunctuator` (`:117`), `skiplinecomment` (`:133`), `skipblockcomment` (`:143`), `scanregexp` (`:156`),
`scanstring` (`:190`), `scantemplate` (`:206`), `scannumber` (`:243`), `maketoken` (`:261`), `tokenize` (`:272`),
`createstate` (`:390`). `tokenize` in particular is not advertised, yet three other manifest rows call it
(`js/factory/parser.js:888`, `js/factory/fnblock.js:362`), so the boot's `checkexistence` pass
(`js/bootloader.js:469-526`) is not what keeps the tree coherent here.

The character classes are four predicates and no Unicode table:

| predicate | line | accepts |
|---|---|---|
| `isidentifierstart` | `:52-54` | `a-z`, `A-Z`, `_`, `$` — nothing else |
| `isidentifierpart` | `:56-58` | `isidentifierstart` or `isdigit` |
| `isdigit` | `:48-50` | the character range `'0'`–`'9'`, compared as strings |
| `iswhitespace` | `:40-42` | space, `\t`, `\n`, `\r`, `\v`, `\f`, `\ufeff` |
| `islineterminator` | `:44-46` | `\n`, `\r`, `\u2028`, `\u2029` |

The two word maps have exact extents. `reserved` is fifty words listed at `:66-70` and folded once into a
lookup map by a `reduce` at `:72`; `builtins` is thirty-nine words at `:78-82`, folded the same way at `:84`.
Both are `var`-bound IIFEs (`:64`, `:76`), built at load time and never mutated. Two readers wrap them:
`isreserved` (`:88`) and `isbuiltin` (`:89`). Only `reserved` changes what the scanner emits (`:363-367`);
`builtins` is consulted by the parser, not the scanner (`js/factory/parser.js:83`).

The punctuator table is fifty-three `[text, kind]` pairs on fifteen lines (`:95-110`), with fourteen distinct
kinds: `binary`, `assignment`, `prefixorpostfix`, `arrow`, `spread`, `open`, `close`, `dot`, `separator`,
`colon`, `optionalaccess`, `conditional`, `binaryorprefix`, `prefix`. It is matched by `matchpunctuator`
(`:117-127`), which walks the array in order and returns the first entry whose text is a prefix of the source
at `i` (`:119-125`). Order, not length, is the contract.

The tokenizer state is `createstate` (`:390-400`): `{tokens, index, scopes, freevars, contextstack,
expectexpression, tentativestack}`. `tokenize` itself keeps no object — its whole cursor is the pair
`(i, exprallowed)` threaded through one trampolined loop (`:308`). Tokens are `{type, value}` with an optional
`kind` and an optional `extra` (`maketoken`, `:261-266`); the eight types actually emitted are
`regexpliteral`, `stringliteral`, `numericliteral`, `templateliteral`, `identifier`, `keyword`, `punctuator`,
`eof` (`:326`, `:336`, `:345`, `:354`, `:364`, `:366`, `:373`, `:382`).

**Workings**

`tokenize` is one continuation-passing loop. `trampoline` (`:11-19`) calls a function and keeps calling the
*result* while the result is itself a function (`:14-16`), which is how every scanner step expresses "next
iteration" without growing the JS stack. Loop length is therefore unbounded; nesting is not, because the
scanner's own recursion is only through the trampoline.

The dispatch order inside `loop` is fixed and matters: whitespace and line terminators (`:312-314`), `//`
(`:316-318`), `/*` (`:319-321`), `/` (`:323-331`), quote (`:333-340`), backtick (`:342-349`), digit or
`.`+digit (`:351-357`), identifier start (`:359-369`), punctuator (`:371-375`), and a one-character skip for
anything else (`:377`). Nothing throws on an unrecognised character; it is dropped.

`exprallowed` is a one-bit mode that decides whether `/` opens a regular expression (`:324`) and is fed back
from `pushtoken`'s return value. That feedback is consumed at exactly one call site — the punctuator branch
(`:373-374`) — while every other branch hard-codes the next mode: `false` after a regexp (`:327`), a string
(`:337`), a template (`:346`), a number (`:355`) and an identifier or keyword (`:368`), and `true` after the
fallback `/` (`:330`). Whitespace and comment branches preserve the incoming value (`:313`, `:317`, `:320`).
The keyword clause in `pushtoken` (`:296-297`, the eleven words `return throw case new typeof void delete
yield await else in instanceof`) is therefore dead: keywords reach `pushtoken` at `:364`, inside the identifier
branch, which discards the return value at `:368`.

Two smaller asymmetries are visible from the same read. `pushtoken`'s literal-type test names `closeparen`,
`closebracket` and `closebrace` (`:280-281`), but the scanner emits those as `punctuator` with kind `close`
(`:104`) — three of the eight types in that test are unreachable. And `matchpunctuator`'s first-match rule
will not find any entry that is a strict extension of an earlier one: `['>>>','binary']` sits at `:96` and
`['>>>=','assignment']` at `:102`, so `>>>=` scans as `>>>` followed by `=`.

Numbers are `scannumber` (`:243-255`): digits, `.` and `_` only (`:247`). There is no exponent, no radix
prefix and no sign, so `1e5` yields `numericliteral "1"` then `identifier "e5"`.

String bodies keep their source spelling — the backslash and the escaped character are copied verbatim
(`:194-196`) — so a `stringliteral`'s `value` is source text, not a computed value. Templates collect `${…}`
bodies as raw slices (`:228-235`) and hand the text to the parser to re-tokenize
(`js/factory/parser.js:736-752`).

Failure paths: unterminated string and unterminated template throw, both prefixed `[freevarparser]`
(`:339`, `:348`). Unterminated block comment does not — `skipblockcomment` returns `source.length` when it
runs out (`:145`) and the loop then ends normally (`:309`). Unterminated regexp does not either:
`scanregexp` returns `null` at end of input or at a line terminator (`:160`, `:183`), and the `/` branch falls
back to a binary punctuator (`:329`). The stream always ends with one `eof` token appended after the loop
(`:382`).

**Contract**

- `tokenize` always returns an array whose last element is `{type: 'eof', value: null}` (`:382`).
- Its only two throws are `[freevarparser] unterminated string literal at <i>` (`:339`) and
  `[freevarparser] unterminated template literal at <i>` (`:348`). Both carry the source index.
- It never throws on unknown input: one character is skipped (`:377`).
- `extra` is the only place per-token data other than text and kind lives: `{flags}` for a regexp (`:326`),
  `{expressions}` for a template (`:345`).
- `advance`-style state is not the scanner's business; `createstate` (`:390-400`) only shapes the object the
  parser builds. Three of its seven fields are inert: `expectexpression` is written only by
  `setexpectexpression` (`js/factory/parser.js:161-165`), which no line calls; `tentativestack` is never read;
  `contextstack` is pushed and popped around every expression (`js/factory/parser.js:595-597`) and never
  consulted.

**Arguments**

- *ASCII-only identifier classes* (`:52-58`). An identifier outside `[A-Za-z0-9_$]` cannot be a token; the
  cost is that such a character is silently skipped at `:377` and the following text becomes a fresh token.
- *First-match punctuator table* (`:119-125`) instead of longest-match. The visible cost is one shadowed entry
  (`>>>=`, `:102` behind `>>>`, `:96`); the benefit is that the table is a literal list a reader can scan.
- *No automatic semicolon insertion.* Line terminators are dropped at `:312-314` with no token and no flag, so
  the parser cannot tell `a = b` from `a =\nb`; the parser's answer is that no statement ever requires a
  semicolon (see §2).
- *One-bit regexp mode* (`:324`) rather than a re-scan. The cost is the dead keyword clause at `:296-297`
  described above: a keyword can never re-enable expression position.
- *Source-spelling string values* (`:194-196`). The tokenizer does not decode escapes; any consumer that wants
  a value must decode it. No consumer in this file does.

---

### factory/parser.js

**Surface**

Two names are advertised: `parsesource` and `detectfreeidentifiers` (`js/bootloader.js:9-11`). The file defines
fifty top-level names: twenty-six `parse*` productions (`:241-857`), twenty-two helpers (state access and
lookahead: `:12-234`, `:863-881`), and the two advertised entry points (`:887-905`).

The surface — what `parsesource` returns, the `eof` token the productions stop on, the three-line body of
`detectfreeidentifiers` — is already documented in `docs/COMPILER-PIPELINE.md:93-111` ("THE PARSERS"). This
section covers the algorithm and does not restate that surface.

**Workings**

The parser is a pure state machine over immutable state objects. Every helper clones before it writes:
`advance` (`:74-78`), `addfreevar` (`:82-89`), `pushscope`/`popscope` (`:91-102`), `declare` (`:104-116`),
`pushcontext`/`popcontext` (`:149-159`), `setexpectexpression` (`:161-165`) — twelve `cloneobj` call sites in
all. Nothing mutates the state it was handed, so a production's only effect is its return value.

Repetition is expressed twice over. `iteratestates(start, done, step, label, hintindex)` (`:62-68`) is the
generic loop: `done` decides, `step` advances, and the trampolined body (`:63-66`) keeps stack depth constant
across iterations. Thirteen call sites use it: `parseprogram` (`:246`), `parseblock` (`:315`),
`parsevariabledeclaration` (`:347`), `parsefunctionbody`'s parameter list (`:398`), `parseswitchstatement`
(`:540`), the class method parameters (`:574`), `parseclassdeclaration` (`:586`),
`parsebinaryexpression` (`:643`), `parseprimaryandmemberandcall`'s member loop (`:732`), `parseobjectliteral`
(`:786`), `parsearrayliteral` (`:800`), `parsearguments` (`:813`), and
`parsearrowfunctionfromtokens`'s parameter list (`:844`).

The statement productions are a keyword `switch` (`:261-300`) over twelve words, with `{` and `;` handled
before the switch (`:256-259`) and everything else falling through to an expression statement
(`:303-304`). There is no statement terminator discipline: `consumesemicolon` (`:863-866`) eats a `;` if one
is there and otherwise returns the state unchanged, so a missing semicolon is not an error anywhere. This is
the parser's answer to the scanner dropping line terminators (§1).

The expression ladder is `parseexpression` → `parseassignmentexpression` → `parseconditionalexpression` →
`parsebinaryexpression` → `parseunaryexpression` → `parsepostfixexpression` →
`parseprimaryandmemberandcall` (`:594-733`). Two properties of that ladder are worth stating precisely:

- Binary operators are **one flat level**. `parsebinaryexpression` (`:627-644`) parses exactly one unary
  operand and then loops while the next token's kind is `binary`, `assignment`, `conditional`, `colon` or
  `binaryorprefix` and its text is not in the caller's stop list (`:630-643`). There is no precedence table
  and no precedence climbing. It costs nothing here because no tree is built.
- Assignment is right-recursive and lists its thirteen operators literally at `:605`, including `>>>=` — an
  operator the scanner cannot produce (§1).

Arrow functions are decided by token lookahead, not by trial parse: `isarrowfunctionstart` (`:176-205`) checks
`tokens[index+1]` for `=>` after an identifier (`:180-182`) or scans the balanced paren pair to the `=>`
(`:184-201`); `isasyncarrowstart` (`:207-234`) does the same one token later. Both are consulted before the
identifier is treated as a free variable (`:674`, `:677`, `:694`).

Name tracking happens in three places. `declare` writes into the top scope and deletes the name from
`freevars` (`:104-116`); `addfreevar` refuses to record a name that is declared, builtin or reserved
(`:83`) — this is the one place `builtins` (`js/factory/tokenscanner.js:76-86`) reaches the parser;
`popscope` refuses to drop the last scope (`:98`). The free set leaves the parser as
`Object.keys(finalstate.freevars)` filtered through `has` (`:247-249`): an array of distinct name strings,
with no type, no position and no per-use record. That is the whole shape — which is why the analyser in §4 can
only ask *whether* a name was used, never *how*.

Templates re-enter the scanner and the parser: `parsetemplatetoken` (`:736-752`) tokenizes each raw `${…}` body
(`:741`), builds a fresh state and grafts the *same* `scopes` and `freevars` onto it (`:743-744`), parses it as
an expression (`:745`), then writes the resulting `freevars` back (`:746-748`). A free identifier inside an
interpolation lands in the enclosing set by this path only.

The refusal is `assertparserstate` (`:31-47`). It accepts any value that is an object carrying an array
`tokens` (`:32-34`) and otherwise throws — with the production label that failed, the index if known, and the
observed `typeof`, plus a captured `stack` on `err.diagnostic` (`:35-46`):

```
[PARSER_RETURN_UNDEFINED] production=<label> index=<n|?> typeofReturn=<typeof>
```

Seventy-three lines in the file carry the name, one of which is the definition at `:31`; forty distinct
production labels are used. `iteratestates` applies the same check to the loop's final value (`:67`), so a
`step` that returns `undefined` is caught at the loop boundary rather than at the next production. A second,
different refusal guards token access: `peek` (`:12-26`) throws
`[freevarparser] peek called with invalid state` (`:23`) with a `peek-invalid-state` diagnostic (`:14-22`) when
it is handed anything without a `tokens` array.

An unterminated construct never reaches the productions as a special case, because `peek` synthesises an `eof`
token once `index` runs past the array (`:27`). The construct then dies in `expect` (`:872-878`), which throws
the one message that is not a diagnostics object:

```
expected <kind> <value> but got <type> <value>
```

so `parseblock` stops its statement loop at `eof` (`:311`) and then throws `expected punctuator } but got eof
null` at `:316`. The same shape holds for `)`, `]` and `}` at every closing site: `:399`, `:417`, `:442`,
`:452`, `:458`, `:461`, `:473`, `:541`, `:587`, `:697`, `:726`, `:787`, `:801`, `:814`, `:845`.

`parsesource` (`:893-905`) is the only catch: it converts any thrown error into
`{ok: false, identifiers: [], errors: [message], diagnostic: <err.diagnostic or null>}` (`:897-904`).
`detectfreeidentifiers` (`:887-891`) has no such guard — its three lines throw straight out. The tree's compiler
point is `blockcompilertools.parsesource` (`js/factory/blockcompiler.js:5-16`), which prefers the global
`parsesource` when it exists (`:6`) and only falls back to a `try/catch` wrapper over `detectfreeidentifiers`
when it does not (`:7-12`).

**Contract**

- `parsesource` never throws; `detectfreeidentifiers` can. Callers that need a total function must use the
  first (`js/factory/blockcompiler.js:6`).
- State is never mutated — each helper returns a new object — so the refusal tests *shape*, not identity
  (`:32-34`).
- The free-identifier result is `string[]`, distinct, unordered in contract (`:247-249`).
- Stop lists are per-call-site literals (`[';']` at `:303`, `[';', '}']` at `:284`, `[':',',','}',']']`
  spread across `:619`, `:745`, `:766`, `:853`); there is no global terminator set.
- Reserved and builtin words never appear in the free set (`:83`).
- A thrown parse error carries `err.diagnostic` only when it came from `assertparserstate` or `peek`
  (`:45`, `:24`); `expect`'s errors carry none, which is why `parsesource` guards the field with a ternary
  (`:902`).

**Interaction with `js/evalstack.js`.** `parser.js` references no name defined in `evalstack.js` — none of the
twelve advertised there (`js/bootloader.js:36-40`) appears in the file. The two share an idiom and nothing
else: `evalstack` threads immutable stacks (`pushframe` returns `state.concat([frame])`,
`js/evalstack.js:20`; `popframe` returns a new `{state, frame}`, `:23-30`) exactly as the parser threads
`scopes` (`:93`) and `freevars` (`:84-88`). The genuine meeting point is at run time: `compilefnblock`'s block
body calls `buildblockproperties` (`js/factory/fnblock.js:604`) *inside* the function handed to
`callwithstack` (`:607`), and that call reaches `analyzefnblock` → `parser(src)`
(`js/factory/blockcompilers.js:65`, `js/factory/fnblock.js:473`). A parser throw therefore lands in
`callwithstack`'s failure path, which attaches `err.diagnostic.DEBUGTRACE` from the call stack
(`js/evalstack.js:168-171`). Note that `evalstack.js` belongs to DOMAINS, not to this layer
(`ANALYSIS_documentation-system-r2.md:51-53`); it is cited here only for that one seam.

**Arguments**

- *No AST* — refused, and visibly so: the file has no node constructor and returns only a name array
  (`:247-249`). The cost is that every later question about a block body must be answered by re-scanning its
  text, which is exactly what `containsstyleaccess` and `analyzecolumnusage` do (§4).
- *Flat binary level* (`:630-643`). Defensible only because nothing is built; the cost is that the parser
  accepts operand/operator sequences a precedence parser would reject, and rejects none.
- *`eof` as sentinel* (`peek`, `:27`) instead of bounds checks in every production. The cost is that
  "unexpected end of input" is reported as "expected punctuator `)` but got eof null" from `expect`
  (`:875`) rather than as an unterminated-construct error.
- *Refuse at every boundary* — seventy-two `assertparserstate` call sites rather than trusting productions.
  The cost is the diagnostic plumbing at `:35-46`; the benefit is that a production returning `undefined`
  names itself instead of failing three frames later.
- *Semicolons optional* (`:863-866`). This is a decision taken by omission: the scanner deletes line
  terminators (§1) and the parser never requires `;`, so the language has no ASI rule to get wrong and no way
  to detect a missing semicolon.

---

### typesystem.js

**Surface**

Nineteen `validate*` functions and one schema table. The manifest advertises eighteen strings
(`js/bootloader.js:88-93`): the table `typeschema` (`:21-32`) plus seventeen of the nineteen validators. Not
advertised: `validateschemainner` (`:82`), the recursive walker behind `validateschema`; and
`validateexplicitblockcontract` (`:393`). The helper `extractstagesblocks` (`:1-19`) is unadvertised and is
used only inside this file (`:280`, `:308`).

The call census is worth stating as a fact before anything else: **no line outside this file calls any of the
nineteen.** The only references elsewhere are the manifest row (`js/bootloader.js:88-93`) and two narrative
sentences in `docs/AUTHORING-COOKBOOK.md:116`, `:233` that say so. The type system is an exported vocabulary,
not a running check — consistent with `docs/DESIGN-PHILOSOPHY.md:110` ("Nothing else in the type table gets
that"). The one exception in the tree is the global it delegates to, `VALIDATEDOMQUERYCOMMAND`
(`js/actors/renderactorprimitives.js:48`), which is itself only called from `:346` here.

Verdict shapes are not uniform, which is the first thing a caller must know:

| family | returns |
|---|---|
| `validatefields`, `validateformalblock`, `validateblockio`, `validateblockfnio`, `validatecontainerrefs`, `validatespawncontracts`, `validateblocktype`, the three query validators, `validateblockproperties`, `validateeventstage`, `validateexplicitblockcontract` | `string[]` — empty means clean |
| `validate` | `{tag: 'success'}` or `{tag: 'failure', message}` |
| `validatecall` | a *wrapped function*, which throws instead of reporting |
| `validateschema` | `Promise<string[]>` |
| `validatestageflow` | an array of per-stage contract objects |
| `validatemonadalgebra` | one capability object |

**Workings — by subject**

*Fields.* `validatefields(value, fieldspecs)` (`:34-50`) takes a value and an object map of
`{type, required}` rules and reduces to an error array. Three messages: `VALUE IS NULL OR UNDEFINED`
(`:35`), `REQUIRED PROPERTY "<key>" IS MISSING` (`:41`), `PROPERTY "<key>" MUST BE OF TYPE <type> (GOT
<actual>)` (`:45`). The observed type is `Array.isArray ? 'array' : typeof` (`:43`), so `array` is a first-class
type name here. The type test is in the `else if` (`:42`), so a required property that is absent yields one
error, not two.

`validate(value, schemaname)` (`:52-59`) looks the name up in `typeschema` and delegates. An unknown schema
name returns success (`:54`) — a misspelling passes. The failure message is
`VALIDATION FAILED FOR SCHEMA "<name>": <errors joined by '; '>` (`:57`). `typeschema` itself is nine named
schemas (`agent`, `oracledna`, `layoutcomponent`, `pipeline`, `stage`, `block`, `rewriterspec`,
`responseadapter`, `paramadapter`; `:22-31`) whose field types are drawn from `object`, `function`, `string`,
`array`, `boolean`.

This is the trio, and the relationship is vocabulary, not structure. `validate` → `typeschema` →
`validatefields` is a name-keyed map of field-spec objects and it *accumulates*. `validatecall(schema, fn,
functionname)` (`:61-79`) takes a positional **array** of `{name, type, required}` and it *throws*:
`[TYPESYSTEM] REQUIRED ARGUMENT "<name>" IS MISSING IN <fn>.` (`:68`) and
`[TYPESYSTEM] ARGUMENT "<name>" IN <fn> MUST BE OF TYPE <type> (GOT <actual>).` (`:73`), with
`functionname` defaulting to `'anonymous'` (`:62`). It checks only the positions its schema declares
(`:65-76`), so extra arguments pass silently, and it never inspects the return value.

*Block io.* Three functions, three different notions of "io".
`validateformalblock(block)` (`:190-198`) requires `reads[]` and `writes[]` to be arrays (`:192-193`) and, for
`type === 'api'`, requires `schemaref`, `paramsfrom` and `resultto` (`:194-196`):
`FORMAL: block "<id>" missing reads[]`, `... missing writes[]`, `FORMAL: api block "<id>" missing
schemaref/paramsfrom/resultto`. It checks membership of the bag, not the type of its elements.
`validateblockio(block, cumulativewrites)` (`:257-265`) checks declared reads against a caller-supplied write
set: `BLOCK IO: block "<id>" reads "<key>" but it has not been written yet` (`:261`).
`validateblockfnio(block)` (`:267-275`) compares `block.fn.length` against `block.signature.inputs.length`,
skips any function with zero declared parameters (`:271`), and raises
`FN IO: block "<id>" fn expects <n> params but declares <m> inputs` (`:272`).

*Stage flow.* `validatestageflow(stages)` (`:200-245`) raises nothing; it returns a contract per stage. It
seeds sixteen ambient names into the cumulative write set (`:203-210`), then for each stage unions every
block's `inputs` into reads (`:218-219`) and every `outputs` key into both the stage's and the cumulative write
set (`:221-226`), and returns
`{stageid, stagereads, stagewrites, cumulativereads, cumulativewrites, missingkeys, resolved}` (`:233-241`).
One field is a duplicate: `cumulativereads` is assigned the same array as `stagereads` (`:237`), so despite
the name it does not accumulate across stages.

*Containers.* `validatecontainerrefs(pipeline)` (`:277-305`) makes two passes: first collect the declared
outputs of every `writer` and `fn` block from `b.signature.outputs` (`:285-288`), then inspect every `spawn`
block (`:295-301`). Three messages: `SPAWN: block "<id>" references unproduced container "<c>"` (`:296`),
`SPAWN: block "<id>" must have dna or dnaref` (`:297`), `SPAWN: block "<id>" eventTarget dnaref requires attr
or key` (`:299`). It reads `signature.outputs` only, not `outputs`.

*Spawn.* `validatespawncontracts(pipeline)` (`:307-321`) is a second, overlapping pass over the same blocks,
under a different prefix: `SPAWN CONTRACT: block "<id>" requires dna or dnaref` (`:313`), `... has both dna
and dnaref` (`:314`), `... container must be a string` (`:315`). The first of the three restates
`validatecontainerrefs`' `:297` in other words; the second and third have no counterpart there.

*Block type.* `validateblocktype(block)` (`:324-330`) holds a nine-word whitelist — `fn`, `api`, `fetch`,
`writer`, `domquery`, `io`, `crypto`, `wait`, `executionquery` (`:325`) — and raises
`BLOCK TYPE: block "<id>" invalid type: <t>` (`:327`). `spawn`, `storequery` and `pipeline` are not on that
list although other validators in this file specialise in the first two (`:295`, `:365`).

*Queries.* `validatedomqueryblock(block)` (`:338-351`) delegates to the global
`VALIDATEDOMQUERYCOMMAND(cmd, props)` (`:346`), reports `DOMQUERY: block "<id>" validator unavailable` when
the global is absent (`:344`), and prefixes each delegated error with `DOMQUERY: block "<id>" ` (`:349`).
`validateexecutionqueryblock(block)` (`:354-362`) accepts six commands (`get`, `tasks`, `taskstatus`,
`awaittask`, `canceltask`, `stoptask`; `:359`) and raises
`EXECUTIONQUERY: block "<id>" requires command.COMMAND` (`:358`) or `... unknown COMMAND: <c>` (`:360`).
`validatestorequeryblock(block)` (`:364-370`) folds "absent" and "unknown" into one message,
`STOREQUERY: block "<id>" invalid command` (`:368`), against `store`/`restore`.

*Properties.* `validateblockproperties(block)` (`:372-377`) is named for the property bag but checks one
thing only: a `domquery` block's `command.properties` must be an object —
`DOMQUERY: block "<id>" requires object command.properties` (`:374`). The general schema walker is
`validateschema(value, schema, context, registry, strict)` (`:183-188`), which defaults `context` to
`'stream'`, `registry` to `{}` and `strict` to `false` (`:184-186`) and delegates to `validateschemainner`
(`:82-181`). That walker resolves a string schema through the registry, follows one `schemaref` hop
(`:84-85`), checks `type` with an `integer` special case (`:88-93`), tries `oneof` branches in order and
reports them all on failure (`:95-115`), rejects unknown properties under `strict` (`:118-131`), reports
missing `required` keys (`:133-136`), recurses into `properties` (`:138-154`), recurses into `items`
(`:157-169`) and finally runs any `validators` functions (`:171-180`). Its four messages all carry a dotted
context path built at `:146`: `<ctx>: TYPE MISMATCH. EXPECTED <t>, GOT <a>` (`:91`),
`<ctx>: NO MATCHING VARIANT IN ONEOF.\n<branches>` (`:103`), `<ctx>: UNEXPECTED PROPERTY "<k>"` (`:129`),
`<ctx>: MISSING REQUIRED PROPERTY "<r>"` (`:135`). `validateexplicitblockcontract(block)` (`:393-420`) is
the other property-shaped check: for `fn` and `writer` blocks it requires `inputs` to be an array of non-empty
strings (`:397-405`), `deps` to be an array when present (`:406-408`) and `outputs` to be a non-array object
with non-empty keys (`:409-417`), raising five message forms (`:398`, `:402`, `:407`, `:410`, `:414`) — the
same three conditions `[FN_CONTRACT]` throws on in `blockcompilers.js:57-63` (§4), reported rather than
thrown.

*Event stage.* `validateeventstage(stage)` (`:380-390`) returns early unless `control.command === 'EVENT'`
(`:382`), then requires a non-empty string `control.sourceid` (`:383-385`) and `control.event` (`:386-388`):
`EVENT stage "<id>" requires control.sourceid (non-empty string)` and `... requires control.event (non-empty
string)`.

*The nineteenth.* `validatemonadalgebra(name, impl)` (`:247-255`) belongs to none of the subjects above. It
inspects a monad implementation's `of`/`pure`/`JUST`, `chain`/`bind` and `map` (`:250-252`) and returns
`{type, hasunit, hasbind, hasmap, lawstatus}` with `lawstatus` hardcoded to `'ASSUMED'` (`:253`). It raises
nothing.

**Contract**

- Seventeen of nineteen validators are manifest-visible; `validateschemainner` and
  `validateexplicitblockcontract` are not (`js/bootloader.js:88-93`).
- Verdict shapes differ by family (table above). A caller can rely on `string[]` for twelve of them, and on
  nothing uniform across the rest.
- Only `validatecall` throws (`:68`, `:73`); `validatedomqueryblock` throws only if the delegated global does.
  Everything else reports.
- `validate` returns success for an unknown schema name (`:54`); `validateschema` returns an empty array for an
  unknown schema (`:86`). Both are silent passes.
- The file has no dependency on any other row of the manifest. It reads one global, `VALIDATEDOMQUERYCOMMAND`
  (`:343-346`), and one `HTMLElement`-free path at `:78` does not exist here — the only ambient names used are
  `Promise`, `Object`, `Array`, `Math` and `JSON`-free literals.

**Arguments**

- *Two error styles in one file* — accumulate (`:37-49`) and throw (`:68`, `:73`). The stated benefit is not
  visible in the code; the cost is that a caller must read each signature to know which it gets. Since no
  caller exists (see Surface), neither style has been exercised by the tree.
- *`validate` swallows an unknown schema* (`:54`). A typo in a schema name is a pass, not a failure.
- *`integer` as a special case* (`:90`) while `typeschema` declares only `object`, `function`, `string`,
  `array`, `boolean` (`:22-31`). The branch cannot fire on any schema in this file.
- *Duplicated spawn rules under two prefixes* (`:297` and `:313`). Two passes over the same blocks with
  different message wording; the reason is not recorded in either function.
- *`cumulativereads` copies `stagereads`* (`:237`). A field named for accumulation that does not accumulate.
- *No call sites at all.* The decision to export a type vocabulary without wiring it into the compile or run
  path is the file's largest choice, and it is recorded only by the absence: `docs/AUTHORING-COOKBOOK.md:233`
  states the export-not-call fact in prose.

---

### factory/fnblock.js

**Surface**

Seventeen top-level names; the manifest row lists nine of them (`js/bootloader.js:12-17`):
`containsidentifier`, `creatednaserializerconstants`, `validaterevivablefunctionblock`, `containsstyleaccess`,
`mapoutputs`, `analyzefnblock`, `createblockanalyzer`, `createblockanalyzers`, `compilefnblock`. Unadvertised:
`stripcomments` (`:37`), `checkfnvalue` (`:72`), `MATCHESTYPES` (`:265`), `DESCRIBEOBSERVED` (`:276`),
`assertdefinedinputs` (`:329`), `analyzecontainerusage` (`:355`), `analyzeinputusage` (`:434`),
`analyzedepusage` (`:438`). The last three are the property-read scanners the analyser uses on itself; the
first two are helper machinery behind `validaterevivablefunctionblock` and `createblockanalyzers`.

`fnblock.js` is a leaf in one direction and a hub in the other: it reads `tokenize` and the two identifier
predicates from `tokenscanner.js` (`:15`, `:21`, `:362`), `trampoline` from the same file (`:153`, `:159`,
`:164`, `:169`, `:198`, `:201`, `:233`, `:338`), the global `parsesource` by name (`:443`), the global
`fnmaxsourcechars` (`:452`; `50000` at `js/factory/mailboxconfig.js:83`) and the optional global
`frameworkblockids` (`:513`; `js/frameworkblocks.js:62`).

**Workings — the gate, in the order the code runs it**

The gate has two halves, and they run at different times. That is the single most important fact about this
file.

*Compile-time half.* `compileblock` (`js/factory/blockcompiler.js:121-149`) resolves the compiler for
`block.type` (`:140`) and then the analyzer for the same key (`:142-146`); if one exists it is called and any
`errors` become one thrown message, `[compileblock] Analysis failed: <errors joined by ', '>` (`:145`). The
registry itself is built by `createblockanalyzers(blocktypes, dnaconstants)` (`:568-583`), installed at
`js/factory/blockcompiler.js:103` and extensible at `:104`. It holds exactly one function, registered under
`blocktypes.fn` (`:570`) and aliased to `blocktypes.writer` (`:581`). That function (`:570-580`) requires
`block.behaviour` to be a function (`:572`), then rejects a body whose text contains `document.` or for which
`containsstyleaccess` is true (`:574-575`) with `[KLEISLI VIOLATION] fn block accesses DOM directly`, then
concatenates `validaterevivablefunctionblock(block, blocktypes, dnaconstants)` (`:577`). Every result is
`{valid, errors, warnings: [], dependencies: [], outputs: block.outputs || {}, contracts: []}` (`:564`,
`:579`) — a fixed five-field shape with three fields permanently empty.

`validaterevivablefunctionblock(block, blocktypes, constants)` (`:93-100`) is the type gate: it returns `[]`
unless the type is `fn` or `writer` (`:94`) and the behaviour is a function (`:96`), then delegates to
`checkfnvalue(fn, 'block "<id>"', constants.defaultfnkeys)` (`:98-99`). `checkfnvalue` (`:72-91`) reads
`fn.toString()` and produces up to four errors under one code: a native body (`:75-77`), a function whose
`name` is the literal string `'bound '` (`:78-80`), a `this` occurrence found after `stripcomments`
(`:81-83`), and any own property outside `['length','name','prototype']` (`:84-89`, list from
`creatednaserializerconstants`, `:1-5`).

`containsstyleaccess(source)` (`:106-244`) decides "DOM style access" by masking and two scans. `maskpass`
(`:147-169`) marks every comment and string character in a `masked` array (`:110`) using `scanline` (`:119`),
`scanblock` (`:125`) and `scanstring` (`:135`). `pass2` (`:189-211`) records as a local binding every
`var`/`let`/`const` name whose lowercased form ends in `style` (`:194-206`). `pass3` (`:228-243`) then looks
for the word `style` (case-insensitive, `:232`), not masked, followed by optional whitespace and a `.`
(`:233-234`), not preceded by an identifier character (`:225`), and not among the recorded bindings
(`:236-237`) — returning `true` on the first hit (`:237`). This is why `properties.style.x` is a violation and
`var textstyle = obj; textstyle.x` through a local alias is not.

`createblockanalyzer(rules)` (`:550-566`) is the generic rule-list factory: a rule is
`{field, required, type, custom, message}` and the analyzer walks them (`:553-563`), pushing `rule.message`,
`rule.message + ' (expected <type>, got <typeof>)'` (`:559`) or `rule.message` again when `custom` fails
(`:561`). It has no in-tree user: `createblockanalyzers` builds its fn analyzer inline (`:570-580`) rather
than calling it, and the only other mention is the manifest (`js/bootloader.js:15`).

*Run-time half.* `buildblockproperties(merged, inherited, io, env)` (`js/factory/blockcompilers.js:9-78`) is
where the authored contract is enforced, and it is reached from inside a compiled block body, not from the
compiler: `compilefnblock`'s `blockfn(env)` calls it at `js/factory/fnblock.js:604`, and so do the writer,
api and io block bodies (`js/factory/blockcompilersblocks.js:40`, `:132`, `:445`, `:590`). The gate therefore
runs on **every execution** of the block, not once at compile time. Its order: `buildproperties` copies the
merged bag minus `fn`/`behaviour` (`:1-7`, called at `:16`); `assertdefinedinputs` (`:19-25`); input accessors
compiled per name (`:27-29`); `properties.outputs` assigned from `io.outputs` (`:32`); dependency resolution
against `window`/`globalThis` with `[buildblockproperties] Missing dependencies for block "<id>": <names>`
(`:34-53`); and finally, for `fn` and `writer` only (`:55`), the three `[FN_CONTRACT]` throws (`:57`, `:60`,
`:63`) followed by `analyzefnblock` (`:65`).

`analyzefnblock(block, depsmap, env, parser)` (`:442-544`) is the analyser proper. It defaults `parser` to the
global `parsesource` (`:443`) and returns early, in this order, for: a non-function behaviour (`:445-447`,
`behaviour is not a function`); a native body (`:449-451`, `native function not allowed`); a source longer
than `fnmaxsourcechars` (`:452-464`, `[FN_TOO_LARGE] block "<id>" has <n> chars, ceiling=<c>`, with a
`fn-too-large` diagnostic); a parser that is not a function (`:465-472`, diagnostic kind `parser-absent`); a
parser that returns nothing (`:474-481`, also `parser-absent`); and a parse that failed (`:482-505`, diagnostic
kind `parser-rejected`, with a `console.warn` carrying the source fingerprint at `:488-491`). Then it builds
the declared set — `depsmap` keys (`:507`), `block.inputs` (`:508`), a twenty-one-name builtin list
(`:509-510`) and `frameworkblockids()` when that global is a function (`:513-515`) — and filters
`parsed.identifiers` against it (`:516`). Only if that filter is empty do the three property-read scans run
(`:518-536`). The result is `{valid, violations, free, declared}` (`:538-543`).

The three usage scanners are one function and two wrappers: `analyzecontainerusage(src, container, declared,
opts)` (`:355-432`) tokenizes the body (`:362`), binds `var x = properties.<container>` aliases (`:376-399`,
including aliases of aliases when `opts.aliases`, `:391-394`), collects `properties.<container>.<key>` reads
(`:401-421`) and returns `{used, declared, missingdecl, missinguse}` (`:426-431`).
`analyzeinputusage` calls it with container `'inputs'` and `aliases: false` (`:434-436`); `analyzedepusage`
with `'deps'` and `aliases: true` (`:438-440`). Their findings become three more violation strings, prefixed
`[FN_INPUT_UNDECLARED]` (`:522`), `[FN_INPUT_UNUSED]` (`:527`, gated on `block.strictinputs === true` at
`:525`) and `[FN_DEP_UNDECLARED]` (`:533`).

`assertdefinedinputs(blockid, iokeys, env, accessor, allowundefined)` (`:329-349`) is the input existence check
that runs *before* any of the above: it maps each declared input through the accessor and collects the keys
whose value is `undefined` (`:332-338`), then throws
`[BLOCK_INPUT_UNDEFINED] block "<id>" has undefined inputs: <names>` with
`{BLOCKID, KIND: 'block-input-undefined', MISSING}` on `err.diagnostic` (`:340-347`). The escape hatch is the
fifth parameter, set from `merged.allowundefinedinputs === true` (`js/factory/blockcompilers.js:19-25`).

`compilefnblock(merged, id, sig, inheritedproperties, options, runtime)` (`:589-623`) is the last step: it
pulls six functions off `runtime` (`:591-596`, shadowing the globals of the same names), returns
`blockfn(env)` (`:600-620`) which re-checks the behaviour (`:602-603`), builds properties (`:604`), and runs
the behaviour through `callwithstack(null, 'fn:' + id, 'async-await', …)` (`:607-609`) with
`Promise.resolve(fn.apply(null, [inputs, deps, properties]))` (`:608`) and `result || {}` on the way out
(`:608`). `blockfn.id = id` is the only property set (`:621`).

`mapoutputs(rawresult, outputkeys, outputtypes)` (`:283-323`) is the seam where a block's result becomes
environment bindings. It requires an object (`:284-286`, `mapoutputs: rawresult must be an object`), requires
an array of keys (`:287-289`, `mapoutputs: outputkeys must be an array`), and then walks the keys (`:294-321`):
an absent key with no declared spec throws `missing required output "<key>" from block result` (`:298-303`); a
present key with a spec must pass `MATCHESTYPES` or throw `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected
<spec>, observed <observed>` with a five-field diagnostic (`:304-317`); a key that passes is copied into the
accumulator (`:319`). `DESCRIBEOBSERVED` (`:276-281`) is the four-way classifier behind `observed`: `null`,
`undefined`, `array`, then `typeof`.

**The optional token `?`, end to end**

1. **Declaration.** The token is written into the type string of a declared output, in an element's `outputs`
   map — the vocabulary is quoted at `docs/AUTHORING-COOKBOOK.md:48` ("any of these with a trailing `?`") and
   the concrete case at `:72` (`'pane?'`). The map reaches the seam as `el.outputs`
   (`js/factory/pipelineorchestration.js:181-182`) or as the compiled signature's `outputs`
   (`js/factory/blockcompilers.js:32`). No declaration inside `js/blocks/` or `js/frameworkblocks.js` uses a
   trailing `?` — the tree's own registrations declare plain words such as `'string'`
   (`js/frameworkblocks.js:119-131`) and domain tags such as `'tx-any'` (`js/blocks/txblocks.js:774`).
2. **`MATCHESTYPES` (`:265-274`).** `OPTIONAL` is "last character is `?`" (`:267`); `EXPECTED` is the spec
   with that character stripped (`:268`); `undefined` or `null` returns `OPTIONAL` (`:269`), so the marker's
   entire meaning is "absent or null is acceptable"; a present value must then match `any`, `array`, `object`
   or `typeof` (`:270-273`).
3. **`mapoutputs` (`:298-303`).** This is the only branch that lets a *declared* key be missing: an absent key
   whose spec is non-null and whose `MATCHESTYPES(undefined, spec)` is `true` is skipped without being written
   (`:299-301`). Because the value passed is `undefined` and `:269` returns `OPTIONAL`, only a `?`-suffixed spec
   can reach that branch. Every other absent key throws at `:302`.
4. **The seam.** Two call sites, and they differ. `js/factory/pipelineorchestration.js:182` passes
   `Object.keys(el.outputs || {})` and `el.outputs` — three arguments, so specs are enforced and a skipped
   optional key is simply never bound (`:183` copies only what `mapped` contains).
   `js/factory/pipelinecompilers.js:410` passes two arguments, so `TYPES` is `null` (`:290-292`), `DECLARED` is
   `null` for every key (`:297`), and the optional path is unreachable there: that site demands only the keys it
   filtered as present (`:407-409`). The consequence of a skip at the three-argument site is a downstream hole:
   an input that reads that key is `undefined` and `assertdefinedinputs` throws `[BLOCK_INPUT_UNDEFINED]`
   (`:340`) unless `allowundefinedinputs` is set (`js/factory/blockcompilers.js:19-25`). This is the same chain
   the cookbook describes at `docs/AUTHORING-COOKBOOK.md:70-73`.

**Contract — the seven codes of the gate**

Six codes are *collected* into a violation list and one names an analysis that could not run at all. The
seventh is the code the operator sees when the analyser is refused rather than contradicted.

| code | raising line | collected or thrown |
|---|---|---|
| `[REVIVABILITY]` | `:76`, `:79`, `:82`, `:88` (four messages, one code) | collected by `checkfnvalue`, returned through `validaterevivablefunctionblock` |
| `[KLEISLI VIOLATION]` | `:575` | collected by the fn analyzer |
| `[FN_TOO_LARGE]` | `:455` | collected (violation string with the ceiling inlined) |
| `[FN_INPUT_UNDECLARED]` | `:522` | collected |
| `[FN_INPUT_UNUSED]` | `:527`, gated at `:525` | collected |
| `[FN_DEP_UNDECLARED]` | `:533` | collected |
| `[FN_ANALYSIS_FAILED]` | `:488` (`console.warn`, suffix `[parser-rejected]`) and `js/factory/blockcompilers.js:70` (thrown) | thrown, for kinds `parser-rejected` and `parser-absent` |

The collected six travel two different routes to the operator. `[REVIVABILITY]` and `[KLEISLI VIOLATION]` are
thrown by `compileblock` as part of one joined message, `[compileblock] Analysis failed: <joined>`
(`js/factory/blockcompiler.js:145`), because the fn analyzer returns them in `errors`. The `[FN_*]` four are
thrown by `buildblockproperties` as `[FN_PURITY_VIOLATION] block "<id>" has undeclared free identifiers:
<joined>` (`js/factory/blockcompilers.js:73`) — the code in the message is the *wrapper's*, not the violation's,
so a reader who greps for `[FN_INPUT_UNUSED]` in a log will find it only inside the joined tail.

Three adjacent codes sit in the same two files but belong to other functions, and are named here so they are
not mistaken for gate verdicts: `[BLOCK_INPUT_UNDEFINED]` (`:340`, from `assertdefinedinputs`) and
`[RESPONSE-SHAPE-VIOLATION]` (`:307`, from `mapoutputs`), both in `fnblock.js`; and in
`blockcompilers.js`, the three `[FN_CONTRACT]` messages — `block "<id>" must declare "inputs" as an array of
strings` (`:57`), `... "outputs" as an object` (`:60`), `... "deps" as an array of strings` (`:63`) — plus
`[buildblockproperties] Missing dependencies …` (`:47`). `mapoutputs` also raises two un-coded messages
(`:285`, `:288`) before it looks at any key.

- `analyzefnblock` has exactly six early returns, and two of them (`parser-absent`, `:470`, `:479`) are a
  diagnostic *kind*, not a code: their violation text is `parser not supplied (typeof parser=…)` (`:468`) or
  `parser returned no value (typeof return=…)` (`:477`), and the code appears only when
  `buildblockproperties` maps the kind (`js/factory/blockcompilers.js:69-71`).
- The violation scans are mutually exclusive with the free-identifier scan: the three property-read checks run
  only when `violations.length === 0` at `:518`. A body with one undeclared name therefore reports that name
  and nothing about its input reads.
- `compilefnblock`'s sixth parameter is unused: `options` appears only in the signature (`:589`).
- The analyser is total on its own terms — every path returns the five-or-four-field object rather than
  throwing (`:446`, `:450`, `:453-463`, `:466-471`, `:475-480`, `:493-504`, `:538-543`) — and only
  `buildblockproperties` converts that object into a throw (`js/factory/blockcompilers.js:66-74`).

**Arguments**

- *Analysis at run time, not compile time* (`:604` against `js/factory/blockcompilers.js:9-78`). `compileblock`
  could have run it once; instead `buildblockproperties` sits inside the block body. The cost is a re-analysis
  per invocation and a `[FN_CONTRACT]` throw at the first execution rather than at declaration; the benefit is
  that the analyser sees the `inputs` object that was actually built.
- *Source text as the analyser's input* (`:448`), not an AST from authoring. This is the choice the whole file
  follows from: every check is a scan of `fn.toString()`, which is why `stripcomments` (`:37-66`) and the mask
  in `containsstyleaccess` (`:110-169`) have to exist, and why a minified body analyses differently from the
  body that was written (`docs/DESIGN-PHILOSOPHY.md:63-64`).
- *Three passes to answer one question* in `containsstyleaccess` (`mask`, `pass2`, `pass3`) because binding
  shadowing (`:236-237`) cannot be decided in one left-to-right pass.
- *A 50 000-character ceiling before parsing* (`:452`). The refusal is cheap and total; a parser failure and a
  size failure are reported under different codes so the operator can tell them apart.
- *Refusal kinds rather than codes* for `parser-absent` (`:470`, `:479`). The cost is visible at
  `js/factory/blockcompilers.js:69-71`, which has to test the kind to choose `[FN_ANALYSIS_FAILED]`.
- *`mapoutputs` takes types as an optional third argument* (`:290-292`). A two-argument call silently disables
  shape checking, which is what the element wrapper does (`js/factory/pipelinecompilers.js:410`); the two call
  sites therefore enforce different contracts, and only the three-argument one can honour a `?`.

## FNENCAPSULATION LANGUAGE AND COMPILER (C4/C5)

`fnencapsulation` extends the function block family. Its block declaration provides `name`, `behaviour`, `inputs` in declaration order, `returns` (return-key to type-spec object), `outputs` with exactly one output key, and optional `deps`. Validation walks elements by recursion; every failure carries an exact `[fnencapsulation] block "<id>" ...` message and a diagnostic KIND (`fnencapsulation-name`, `fnencapsulation-behaviour`, `fnencapsulation-inputs`, `fnencapsulation-returns`, `fnencapsulation-outputs`, `fnencapsulation-output-count`, `fnencapsulation-deps`).

The compiler `compilefnencapsulationblock` and `makefncapsulecallable` are nested declarations inside `createblockcompilers` in `js/factory/blockcompilersblocks.js`; no helper is a top-level global. The analyzer alias in `js/factory/fnblock.js` reuses the fn analyzer; `js/typesystem.js` lists the type and applies the explicit contract check. The compiler resolves dependencies once at compile time, runs `analyzefnblock` with the existing fn gates, and publishes a frozen capsule into the single output variable:

`Object.freeze({ contract: Object.freeze({ name, id, type: 'fn', inputs, outputs, deps }), call: callable })`

The lowercase `contract` property is JSON-safe declarative metadata; consumers read `contract.inputs` for names and order before calling the function value `call(...values)` positionally. `call` checks arity with `[fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>` (diagnostic `fnencapsulation-arity`), builds fresh named inputs and properties per invocation, runs the behaviour through the CCC wrapper label `fn:<name>`, and validates the result with three-argument `mapoutputs(result, Object.keys(returns), returns)`. No new top-level globals, loops, regex, OOP, JSON transport, or backchannel state are introduced. Line-number citations predating C1-C5 are superseded by symbol names.
