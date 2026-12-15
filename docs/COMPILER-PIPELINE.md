# The compiler pipeline

Everything here is a browser global: no modules, no build step, no bundler. Files are concatenated into the page by the bootloader in manifest order (`js/bootloader.js:1-30`), so a compiler file may call `registerblockcompilerextension` at load time (`js/factory/blockcompilerscontainers.js:186-193`) only because an earlier manifest row already provided it (`js/bootloader.js:360`).

## 1  THE CHAIN, IN ORDER

A pipeline is built as a value, then compiled element by element, then run. The builders and the two entry points are:

| step | symbol | home | what it returns |
|---|---|---|---|
| make | `makeblock` | `js/factory/pipelinecompilers.js:14` | a new block value: attrs copied first, then `element:'BLOCK'`, `id`, `type`, a fresh `token` (`js/factory/pipelinecompilers.js:16-21`) |
| attach block | `appendblock` | `js/factory/pipelinecompilers.js:190` | a copy of the stage whose `elements` is the old array plus the block (`js/factory/pipelinecompilers.js:197-200`) |
| attach stage | `appendstage` | `js/factory/pipelinecompilers.js:116` | 2-arg form returns a copy of the stage with the child appended (`js/factory/pipelinecompilers.js:126-129`); 3-arg form delegates to `execappend` (`js/factory/pipelinecompilers.js:131-133`) |
| make pipeline | `pipeline` | `js/factory/pipelinecompilers.js:65` | `{type, name, libs, programs, elements, env, compileonly, pending, compilerconstants, dnaconstants, compileroptions}` (`js/factory/pipelinecompilers.js:69-81`) |
| run | `run` | `js/factory/pipelineorchestration.js:539` | a promise of the final env; it also assigns `p.env = finalenv` (`js/factory/pipelineorchestration.js:546-550`) |
| compile only | `compile` | `js/factory/pipelineorchestration.js:554` | a promise of `p` after resources load (`js/factory/pipelineorchestration.js:557-559`) |

`appendblock` refuses any first argument that is not a `STAGE` and any second argument that is not a `BLOCK` (`js/factory/pipelinecompilers.js:191-196`). `appendstage`'s 2-arg form refuses both non-stage arguments (`js/factory/pipelinecompilers.js:120-125`), and its 3-arg form goes through `execappend`, which additionally demands that `parentref` carry a `token` (`js/factory/pipelinecompilers.js:153-155`).

The 3-arg path returns `scheduleexecution(attached, stage)`, and `scheduleexecution` today is the identity on the pipeline (`js/factory/pipelinecompilers.js:163`, `js/factory/pipelinecompilers.js:186-188`). Attaching a stage to a non-root parent rebuilds the tree by token through `insertchildbytoken` (`js/factory/pipelinecompilers.js:166-183`).

`pipeline()` freezes nothing; it snapshots the extension state once, at construction, by calling `makecompilerconstants(opts)` (`js/factory/pipelinecompilers.js:68`). Extensions registered after a pipeline value exists do not reach that value.

`run` loads resources, then delegates to `orchestratepipeline` from index 0 (`js/factory/pipelineorchestration.js:543-546`). `compile` performs the same load and returns the pipeline untouched (`js/factory/pipelineorchestration.js:557-559`) — it is a load gate, not a separate code path.

## 2  THE DECLARATION SURFACE

`makeblock(id, type, behaviour, attrs)` takes attrs as the last argument and copies them into the new value before stamping the reserved fields, so an attrs entry named `element`, `id`, `type` or `token` is overwritten (`js/factory/pipelinecompilers.js:16-21`). `behaviour` is attached only when it is neither `null` nor `undefined` (`js/factory/pipelinecompilers.js:22`).

That one line is what lets a construction type be declared with `behaviour: null`: no `behaviour` key is written at all, and `compileblock` never demands one — its only mandatory lookup is the compiler (`js/factory/blockcompiler.js:140-141`). The `strictrefonly` guard fires only when there is no behaviour function *and* a legacy `fn:` or `ref:` is present (`js/factory/blockcompiler.js:125-133`), so it does not affect a construction type that declares neither.

`inputs` and `outputs` are not part of `makeblock`; they arrive as attrs and are read by `compileblock`, which builds the signature value `{inputs: block.inputs || [], outputs: block.outputs || {}}` and passes it to the compiler (`js/factory/blockcompiler.js:147-148`). A block with no `outputs` key is therefore compiled with `outputs: {}`, not with `undefined`.

At run time `buildblockproperties` turns the signature into properties: every declared input is read out of the env through `compilepathaccessor` and collected into `properties.inputs` (`js/factory/blockcompilers.js:27-32`), and `properties.outputs` is the declared map (`js/factory/blockcompilers.js:32`). `deps` is resolved against the global object, and a missing dep throws at that moment (`js/factory/blockcompilers.js:36-49`).

The optional token `?` lives on the *type spec*, not on the value. `MATCHESTYPES` reads the last character of the spec — `var OPTIONAL = SPEC.charAt(SPEC.length - 1) === '?'` — then strips it into `EXPECTED` (`js/factory/fnblock.js:267-268`). An `undefined` or `null` value returns `OPTIONAL` and nothing else (`js/factory/fnblock.js:269`), so `'object?'` admits `null` (`js/factory/fnblock.js:272`). Other specs fall back to `typeof` (`js/factory/fnblock.js:273`), with `'any'`, `'array'` and `'object'` special-cased first (`js/factory/fnblock.js:270-272`). The `?` suffix is read in exactly one place in the factory: `js/factory/fnblock.js:267`.

## 3  THE REGISTRATION TRIPLE

`registerblockcompilerextension(KIND, KEY, VALUE)` accepts exactly three kinds: `'blocktypes'`, `'compilers'`, `'analyzers'` (`js/factory/blockcompiler.js:74`). KEY must be a non-empty string. VALUE is validated against the declared signature of its kind by `BLOCKCOMPILEREXTENSIONVALUEVALID` (`:58`): `'blocktypes'` is a non-empty string; `'compilers'` is a function declaring four parameters `(BLOCK, ID, BLOCKIO, INHERITED)` returning a function of `ENV`; `'analyzers'` is a function declaring one parameter `(BLOCK)` returning `{valid, errors}`. A valid registration returns `{valid:true, errors:[]}` and stores the value; an invalid value returns `{valid:false, errors:[...]}` and is recorded in `blockcompilerextensionreport.rows` (report mode, `{KIND, KEY, ERRORS}`) without failing the boot. The store is copy-on-write and frozen: the current tuple is copied, one kind is replaced, the whole record is re-frozen and swapped into `blockcompilerextensionsref.current` (`:75-96`). `unregisterblockcompilerextension` is the same operation with the key deleted, and returns `false` instead of throwing on a bad kind or an absent key.

`makecompilerconstants(options)` merges in three passes over the same key space:

1. base block types from `createblockcompilerconstants()` (`js/factory/blockcompiler.js:95`, `js/factory/blockcompiler.js:99-101`);
2. analyzers from `createblockanalyzers(blocktypes, dnaconstants)`, then each `extensions.analyzers` entry overwrites the same key (`js/factory/blockcompiler.js:103-104`);
3. compilers from `createblockcompilers(blocktypes, inheritedkeys, options)`, then each `extensions.compilers` entry overwrites the same key (`js/factory/blockcompiler.js:106-107`).

The return is `{blocktypes, inheritedkeys, analyzers, compilers}` (`js/factory/blockcompiler.js:109-114`). Extension entries are merged *after* the built-ins, so a registration with key `'fn'` replaces the built-in fn analyzer or compiler rather than adding beside it (`js/factory/blockcompiler.js:104`, `js/factory/blockcompiler.js:107`).

Dispatch in `compileblock` is two lookups on the block's own `type` string:

    var compiler = constants.compilers[block.type];
    if (!compiler) throw new Error('[compileblock] Unknown block type: ' + block.type);
    var analyzer = constants.analyzers[block.type];
    if (analyzer) {
      var check = analyzer(block);
      if (!check.valid) throw new Error('[compileblock] Analysis failed: ' + check.errors.join(', '));
    }

(`js/factory/blockcompiler.js:140-146`). The analyzer is optional — `if (analyzer)` — so a type with a compiler and no analyzer entry compiles without any analysis (`js/factory/blockcompiler.js:142-143`). The compiler is mandatory (`js/factory/blockcompiler.js:141`). `compileblock` also resolves a legacy `ref:` string into `block.behaviour` before dispatch (`js/factory/blockcompiler.js:135-138`), which mutates the block value it was given.

## 4  THE ANALYSER GATE

`createblockanalyzers(blocktypes, dnaconstants)` returns a two-entry map: an analyzer under `blocktypes.fn` and the *same function* under `blocktypes.writer` (`js/factory/fnblock.js:568-582`). Nothing else gets a built-in analyzer, so every construction type and every other built-in type reaches `compileblock` with no analyzer entry (`js/factory/blockcompiler.js:142-143`).

The fn analyzer body is small: it requires a behaviour function (`js/factory/fnblock.js:572`), rejects direct DOM access with the literal `[KLEISLI VIOLATION] fn block accesses DOM directly` (`js/factory/fnblock.js:574-575`), and concatenates `validaterevivablefunctionblock`'s errors (`js/factory/fnblock.js:577`). The DOM test is textual: the source must not contain `document.` and `containsstyleaccess` must be false (`js/factory/fnblock.js:574`); `containsstyleaccess` masks comments before scanning (`js/factory/fnblock.js:106-134`).

The second, deeper gate is not in the analyzer map at all. `buildblockproperties` runs it for `merged.type === 'fn' || merged.type === 'writer'` only (`js/factory/blockcompilers.js:55`), which means it is keyed on the type string, not on the registered compiler. Inside it:

| code | exact raising line | condition |
|---|---|---|
| `[FN_CONTRACT]` inputs | `js/factory/blockcompilers.js:57` | `io.inputs` is not an array |
| `[FN_CONTRACT]` outputs | `js/factory/blockcompilers.js:60` | `io.outputs` is not a plain object |
| `[FN_CONTRACT]` deps | `js/factory/blockcompilers.js:63` | `merged.deps` present and not an array |
| `[FN_ANALYSIS_FAILED]` | `js/factory/blockcompilers.js:70` | analysis kind is `parser-rejected` or `parser-absent` |
| `[FN_PURITY_VIOLATION]` | `js/factory/blockcompilers.js:73` | any other invalid analysis |

The individual violation strings are produced in `analyzefnblock`, and their raising lines are the `push`/`concat` sites:

| code | exact line that emits it |
|---|---|
| `[KLEISLI VIOLATION]` | `js/factory/fnblock.js:575` |
| `[FN_TOO_LARGE]` | `js/factory/fnblock.js:455` (ceiling `fnmaxsourcechars`, `50000`, `js/factory/mailboxconfig.js:83`) |
| `[FN_INPUT_UNDECLARED]` | `js/factory/fnblock.js:522` |
| `[FN_INPUT_UNUSED]` | `js/factory/fnblock.js:527`, gated on `block.strictinputs === true` (`js/factory/fnblock.js:525`) |
| `[FN_DEP_UNDECLARED]` | `js/factory/fnblock.js:533` |
| `[FN_ANALYSIS_FAILED]` | `js/factory/blockcompilers.js:70` (prefix), after the console warning `[FN_ANALYSIS_FAILED][parser-rejected]` at `js/factory/fnblock.js:488` |

`[FN_CONTRACT]`, `[FN_PURITY_VIOLATION]` and `[FN_ANALYSIS_FAILED]` are thrown, not collected: `buildblockproperties` throws on the first invalid analysis (`js/factory/blockcompilers.js:66-74`). Everything upstream is collected into an array and joined: the analyzer at `js/factory/blockcompiler.js:145` reports all errors at once with `check.errors.join(', ')`.

Two early returns in `analyzefnblock` short-circuit before any parsing: a non-function behaviour (`js/factory/fnblock.js:445-447`) and a native function whose source contains `[native code]` (`js/factory/fnblock.js:449-451`).

## 5  THE PARSERS

`tokenize(source)` returns a flat token array terminated by an `eof` token (`js/factory/tokenscanner.js:382-383`). It walks the source with a trampolined loop (`js/factory/tokenscanner.js:380`) and classifies by character class:

- whitespace and line terminators are skipped (`js/factory/tokenscanner.js:40-46`, `js/factory/tokenscanner.js:312-314`);
- `//` and `/* */` comments are skipped (`js/factory/tokenscanner.js:316-321`);
- `/` becomes a regex literal only when the previous token allows an expression, otherwise a binary punctuator (`js/factory/tokenscanner.js:323-331`);
- strings and templates throw when unterminated (`js/factory/tokenscanner.js:339`, `js/factory/tokenscanner.js:348`);
- identifiers start with `[A-Za-z_$]` and continue with digits (`js/factory/tokenscanner.js:52-58`); a word in `reserved` becomes a `keyword`, otherwise an `identifier` (`js/factory/tokenscanner.js:363-367`).

`reserved` is a word map built once (`js/factory/tokenscanner.js:64-74`); `builtins` is a separate map (`js/factory/tokenscanner.js:76-86`) read only by `isbuiltin` (`js/factory/tokenscanner.js:89`), which the parser uses to keep host names out of the free set (`js/factory/parser.js:83`). `punctuators` is an ordered table of `[text, kind]` pairs, longest-first (`js/factory/tokenscanner.js:95-111`), matched by prefix scan (`js/factory/tokenscanner.js:117-126`). The `kind` strings (`binary`, `assignment`, `open`, `close`, `dot`, `optionalaccess`, `conditional`, `arrow`, `spread`, …) are what `pushtoken` uses to decide whether the next `/` may start a regex (`js/factory/tokenscanner.js:283-295`).

`detectfreeidentifiers(source)` is three lines: tokenize, build a parser state, run the program production (`js/factory/parser.js:887-891`). The program production returns an array of free-identifier names drawn from `freevars` keys (`js/factory/parser.js:247-249`), so the function's value is that array; a production that returns no state throws `[PARSER_RETURN_UNDEFINED]` (`js/factory/parser.js:42-46`), which is what `parsesource` catches. The state it builds holds `tokens`, `index`, `scopes`, `freevars`, `contextstack`, `expectexpression` and `tentativestack` (`js/factory/tokenscanner.js:390-400`).

`parsesource(source)` wraps that in a result object and never throws: on success `{ok: true, identifiers, errors: [], diagnostic: null}`, on failure `{ok: false, identifiers: [], errors: [message], diagnostic}` (`js/factory/parser.js:893-905`).

That shape is exactly what `analyzefnblock` consumes. It calls `parser(src)` (`js/factory/fnblock.js:473`), treats a falsy return as `parser-absent` (`js/factory/fnblock.js:474-481`), treats `parsed.ok !== true` as `parser-rejected` with `parsed.errors` joined into the message (`js/factory/fnblock.js:482-505`), and otherwise uses `parsed.identifiers` as the free set (`js/factory/fnblock.js:516`). The parser argument defaults to the global `parsesource` (`js/factory/fnblock.js:443`); `blockcompiler.js` supplies a fallback chain if that global is absent, ending in a stub that always fails (`js/factory/blockcompiler.js:6-15`).

Before filtering, the declared set is assembled from the resolved deps keys, the declared inputs, a hard-coded builtin list, and `frameworkblockids()` when present (`js/factory/fnblock.js:506-515`). Everything left over is a violation (`js/factory/fnblock.js:516`). The property-read scans only run when that first filter is clean (`js/factory/fnblock.js:518-536`).

## 6  THE OUTPUT SEAM

Two functions and two call sites. `mapoutputs(rawresult, outputkeys, outputtypes)` (`js/factory/fnblock.js:283`) projects a carrier down to the declared keys, enforcing presence and type. `wrapblockresult(response, sig)` (`js/factory/blockcompilers.js:130`) does the inverse for the common case: zero declared outputs gives `{}`, one declared output gives `{thatkey: response}`, more than one returns the response untouched (`js/factory/blockcompilers.js:131-138`).

**Seam A — block element.** `createpersistentelementwrapper` receives the mailbox reply, unwraps up to two envelope layers (`js/factory/pipelinecompilers.js:356-359`), then: if the result carries an `ERROR`, it throws a reconstructed failure (`js/factory/pipelinecompilers.js:360-388`); if outputs were declared but the result is not a plain object, it throws the carrier refusal (`js/factory/pipelinecompilers.js:390-402`); if exactly one output is declared and that key is `undefined`, it wraps the whole result under that key (`js/factory/pipelinecompilers.js:403-406`); then it filters to the keys that are actually present (`js/factory/pipelinecompilers.js:407-409`), calls `mapoutputs` (`js/factory/pipelinecompilers.js:410`) and writes each mapped value into the exec env (`js/factory/pipelinecompilers.js:411`).

The carrier refusal has `KIND: 'output-carrier-not-object'`, with `DECLARED` and `OBSERVED` fields, where observed is `'null'`, `'array'` or `typeof result` (`js/factory/pipelinecompilers.js:395-400`; observed classification at `js/factory/pipelinecompilers.js:391`).

**Seam B — pipeline element.** `processpipelineelement` runs the child pipeline, then wraps and maps with the *element's* outputs (`js/factory/pipelineorchestration.js:180-182`), writes into the *parent* env (`js/factory/pipelineorchestration.js:183`) and returns the wrapped value, not the mapped one (`js/factory/pipelineorchestration.js:184`). Here `mapoutputs` is called with the full key list `Object.keys(el.outputs || {})` and with the output map itself as the type map (`js/factory/pipelineorchestration.js:182`).

The two seams differ in what they hand `mapoutputs`:

- Seam A passes only keys present on the carrier (`js/factory/pipelinecompilers.js:407-410`), so the `missing required output` throw in `mapoutputs` (`js/factory/fnblock.js:302`) is unreachable there — a partial multi-output result is silently projected.
- Seam B passes every declared key (`js/factory/pipelineorchestration.js:182`), so the same throw is reachable, and an absent non-optional output fails the pipeline element.

Presence and optionality are decided in one place, `mapoutputs`'s scan. An `undefined` value is skipped only when the declared spec matches it — which for `undefined` means the spec ended in `?` (`js/factory/fnblock.js:298-303`, via `js/factory/fnblock.js:267-269`); otherwise it throws `missing required output "<key>" from block result` (`js/factory/fnblock.js:302`).

Projection is `acc[key] = rawresult[key]` for each surviving key (`js/factory/fnblock.js:319`), seeded with `{}` (`js/factory/fnblock.js:322`). Extra keys on the carrier are dropped, never forwarded. A spec of `null` (key absent from the type map) disables the type check entirely for that key (`js/factory/fnblock.js:297`, `js/factory/fnblock.js:304`).

The shape violation is `[RESPONSE-SHAPE-VIOLATION]`, thrown with `KIND: 'response-shape-violation'` and `KEY`/`EXPECTED`/`OBSERVED`/`VALUE` fields (`js/factory/fnblock.js:307-316`). `EXPECTED` is the raw spec including the `?`, while the comparison used the stripped form (`js/factory/fnblock.js:305-308`), so the message reports `object?` against an observed `string`.

Note the ordering: the carrier refusal is a *kind* check on the whole result (`js/factory/pipelinecompilers.js:390-392`), the shape violation is a *per-key* check inside `mapoutputs`, and `wrapblockresult` sits between them, converting a bare single-output value into a carrier so the kind check and the projection both succeed (`js/factory/pipelinecompilers.js:403-405`).

## 7  HOW TO ADD A BLOCK TYPE

Four edits, in this order.

1. **Register the triple.** One `registerblockcompilerextension('blocktypes', KEY, KEY)`, one `('compilers', KEY, fn)` with the four-argument compiler shape, and optionally one `('analyzers', KEY, fn)` with the one-argument analyzer shape; each call returns `{valid, errors}` and an invalid value is recorded, not registered as valid (`js/factory/blockcompiler.js:74`; `docs/COMPILER-PIPELINE.md` §3). The containers file does exactly this for four types in eight consecutive calls (`js/factory/blockcompilerscontainers.js:186-195`).
2. **Write the compiler with the four-argument shape** `(merged, id, sig, inheritedproperties)` returning a function of `env` (`js/factory/blockcompilerscontainers.js:175-179`). Wrap it in `wrapcompiledfn` so it gets the call stack, continuation capture and error context (`js/factory/pipelineorchestration.js:86-99`).
3. **Add a manifest row** with `src` and `provides` listing every global the file defines (`js/bootloader.js:2-4`), plus `requires` for anything it calls at load time (`js/bootloader.js:360`). Compiler rows also carry a `source:` field beside `src:` (`js/bootloader.js:283`, `js/bootloader.js:292`, `js/bootloader.js:308`).
4. **Pass the boot gates.** `checkexistence` requires every `provides` name to be defined on the global root after that file loads (`js/bootloader.js:473-480`); it runs per entry as the file loads (`js/bootloader.js:561-562`). `checkregistration` requires `RESOLVEHANDLER(owner, type)` to be a function for each entry in `types`, but only for rows that declare an `owner` (`js/bootloader.js:482-492`). `checkrequirements` fails a row whose `requires` names a host global (`js/bootloader.js:515-518`) or a name no earlier row provided (`js/bootloader.js:519-523`). All three are aggregated at the end (`js/bootloader.js:535-552`).

A type can clear every one of those gates and still fail at run time, in at least four distinct ways:

- **A dep that does not exist.** Static analysis only checks that identifiers are *declared* (`js/factory/fnblock.js:516`); `buildblockproperties` resolves deps against the global object at call time and throws `[buildblockproperties] Missing dependencies ...` (`js/factory/blockcompilers.js:39-48`).
- **A result that is not a carrier.** Nothing static inspects return values; a declared-output block returning `null`, an array or a number throws `output-carrier-not-object` at the seam (`js/factory/pipelinecompilers.js:390-401`).
- **An output of the wrong type, or absent.** Checked only by `mapoutputs` at run time (`js/factory/fnblock.js:298-317`), and only for keys the seam passes through (`js/factory/pipelinecompilers.js:407-410`).
- **A construction type whose binding names something undeclared.** `CONTAINEROBJECTNAME` throws `panel-objectname` for a missing name (`js/factory/blockcompilerscontainers.js:79-83`), `panel-objectname-outputs` when the name is not in `sig.outputs` (`js/factory/blockcompilerscontainers.js:84-89`), and `panel-objectname-bound` when the name is already in the env (`js/factory/blockcompilerscontainers.js:90-94`); an unregistered actor message throws `container-message` (`js/factory/blockcompilerscontainers.js:55-58`).

One gate is easy to mis-read: registering a type with `fn`-like semantics does not give it the `[FN_CONTRACT]`/purity analysis. That block is hard-coded to the two type strings `'fn'` and `'writer'` (`js/factory/blockcompilers.js:55`), so a new type name skips it even if its block value carries a `behaviour` function. Only the analyzer map is extensible (`js/factory/blockcompiler.js:104`); the deep analysis is not.

Conversely, the unknown-type failure *is* static relative to the pipeline: it fires at compile time, before any element executes (`js/factory/blockcompiler.js:140-141`), which is why a row that registers a `blocktypes` entry without a `compilers` entry boots cleanly and then cannot compile.

## 8  WORKED EXAMPLES

### (a) An fn block with one optional output — the decision code

No declaration site in this tree uses a `?`-suffixed output spec; the token is implemented but unused by callers (`js/factory/fnblock.js:267`). The excerpt below is the whole of the optional/presence logic, from `js/factory/fnblock.js:294-303`:

    function scan(index, acc) {
      if (index >= outputkeys.length) return acc;
      var key = outputkeys[index];
      var DECLARED = (TYPES !== null && TYPES[key] !== undefined) ? TYPES[key] : null;
      if (rawresult[key] === undefined) {
        if (DECLARED !== null && MATCHESTYPES(rawresult[key], DECLARED) === true) {
          return scan(index + 1, acc);
        }
        throw new Error('missing required output "' + key + '" from block result');
      }

With one output declared, seam A wraps the whole result under that key whenever the key is absent (`js/factory/pipelinecompilers.js:403-405`), so the skip path above is not taken and the key binds to the carrier itself; `wrapblockresult` does not test the value for `undefined` (`js/factory/blockcompilers.js:133-136`). With several outputs declared, seam A filters to present keys before calling `mapoutputs` (`js/factory/pipelinecompilers.js:407-410`), so there too neither the skip nor the throw is reached. The `?` skip at `js/factory/fnblock.js:298-301` is therefore effective at seam B, where the full key list is passed (`js/factory/pipelineorchestration.js:182`).

### (b) A construction type whose compiler binds a reply

`CONTAINERCOMPILER(TYPE, KIND)` returns exactly the four-argument compiler shape (`js/factory/blockcompilerscontainers.js:175-179`), and `CONTAINERBIND` performs the binding (`js/factory/blockcompilerscontainers.js:153-173`):

    function CONTAINERBIND(KIND, TYPE, MERGED, ID, SIG) {
      var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
      return function (env) {
        var NAME = CONTAINEROBJECTNAME(PROPS, SIG, ID, env);
        var PAYLOAD = CONTAINERPAYLOAD(ID, PROPS, SIG, env);
        return CONTAINERSEND(TYPE, PAYLOAD).then(function (REPLY) {
          var OBJECT = CONTAINEROBJECT(KIND, ID, REPLY, NAME);
          if (typeof OBJECT.settleNow !== 'function') {
            var UNSETTLED = CONTAINEROUT(KIND, ID, OBJECT, NAME, REPLY);
            UNSETTLED[KIND + 'settle'] = null;
            return wrapblockresult(UNSETTLED, SIG);

Four properties are worth naming, all visible above: the name is validated before any message is sent (`js/factory/blockcompilerscontainers.js:156`), the reply becomes a reflective object (`js/factory/blockcompilerscontainers.js:159`, `js/factory/blockcompilerscontainers.js:131-133`), the unsettled branch still returns a full output carrier with a `null` settle value (`js/factory/blockcompilerscontainers.js:160-164`), and both branches end in `wrapblockresult(..., SIG)` (`js/factory/blockcompilerscontainers.js:163`, `js/factory/blockcompilerscontainers.js:169`). The four registrations and their compilers are `js/factory/blockcompilerscontainers.js:181-193`.

`CONTAINERSEED` shows what a reply becomes when the actor answers with a bare envelope: parts fall back to host/panel/children, `phase` defaults to `'live'` and `revision` to `0` (`js/factory/blockcompilerscontainers.js:112-129`).

### (c) A domquery block

`compilers[blocktypes.domquery]` (`js/factory/blockcompilersblocks.js:210`) is the block-type compiler, and its first job is to refuse a block with no command (`js/factory/blockcompilersblocks.js:212-215`):

    var innerfn = function(env) {
      var cmd = merged.command && merged.command.COMMAND;
      if (!cmd) throw new Error('[DOMQUERY] requires COMMAND');
      var props = merged.command.properties || {};
      var resolvedvalue = props.value;
      if (typeof props.value === 'string' && (containspathaccessorchars(props.value) || (sig.inputs || []).indexOf(props.value) !== -1)) {
        resolvedvalue = compilepathaccessor(props.value)(env);
      }

Every string property that names a path or a declared input is resolved against the env with the same two-part test (`js/factory/blockcompilersblocks.js:217-248`). The reply path then maps actor failures to `domquery-renderactor-failed` (`js/factory/blockcompilersblocks.js:355-359`) and passes either the palette or the whole reply through `wrapblockresult` (`js/factory/blockcompilersblocks.js:371-374`), wrapped once at the end by `wrapcompiledfn(innerfn, 'domquery', id)` (`js/factory/blockcompilersblocks.js:377`).

This is the seam-A pattern in full: one `wrapblockresult` call inside the compiler, one more in the element wrapper (`js/factory/pipelinecompilers.js:403-410`), and `mapoutputs` last.

Before the block runs, the compiler checks the command against the single declaration table `DOMQUERYCOMMANDS` in
`js/actors/renderactorprimitives.js`: `DOMQUERYMSGTYPEFOR(COMMAND, RNAMES)` (`js/factory/blockcompilersblocks.js:14`)
reads the record's `MSGTYPE`; an undeclared command raises `domquery-command-unknown` with `{KIND, BLOCKID, CMD}`;
the block's properties are checked against `DOMQUERYBLOCKPROPERTIES` (`domquery-block-property` with BLOCKID, CMD,
PROPERTY, ACCEPTED); the receiver message type's declared members are checked against `DOMQUERYMESSAGEFIELDS`
(`domquery-message-contract` with CMD, TYPE, REQUIRED, MISSING, UNDECLARED). The outbound message is built from the
command's declared field row (`FIELDROW` / `CANDIDATE` projection) and sent with
`sendandawait('RENDERACTOR', TYPE, OUTBOUND, …, {BLOCKID, CMD, ORIGIN: 'domquery'})`.

## 9  REFERENCE TABLE

`manifest row` = a bootloader entry whose `provides` array names the symbol (`js/bootloader.js:1-30`, `js/bootloader.js:282-333`).

| symbol | home file:line | advertised by a manifest row |
|---|---|---|
| `makeblock` | `js/factory/pipelinecompilers.js:14` | yes — `js/bootloader.js:286` |
| `makestage` | `js/factory/pipelinecompilers.js:9` | yes — `js/bootloader.js:286` |
| `makepipelineelement` | `js/factory/pipelinecompilers.js:53` | yes — `js/bootloader.js:286` |
| `pipeline` | `js/factory/pipelinecompilers.js:65` | yes — `js/bootloader.js:285` |
| `appendblock` | `js/factory/pipelinecompilers.js:190` | yes — `js/bootloader.js:287` |
| `appendstage` | `js/factory/pipelinecompilers.js:116` | yes — `js/bootloader.js:287` |
| `execappend` | `js/factory/pipelinecompilers.js:137` | no |
| `scheduleexecution` | `js/factory/pipelinecompilers.js:186` | no |
| `insertchildbytoken` | `js/factory/pipelinecompilers.js:166` | no |
| `createpersistentelementwrapper` | `js/factory/pipelinecompilers.js:314` | yes — `js/bootloader.js:289` |
| `run` | `js/factory/pipelineorchestration.js:539` | yes — `js/bootloader.js:310` |
| `compile` | `js/factory/pipelineorchestration.js:554` | yes — `js/bootloader.js:310` |
| `processelement` | `js/factory/pipelineorchestration.js:117` | yes — `js/bootloader.js:313` |
| `processpipelineelement` | `js/factory/pipelineorchestration.js:140` | yes — `js/bootloader.js:313` |
| `wrapcompiledfn` | `js/factory/pipelineorchestration.js:86` | yes — `js/bootloader.js:310` |
| `compileblock` | `js/factory/blockcompiler.js:121` | yes — `js/bootloader.js:330` |
| `createblockcompilerconstants` | `js/factory/blockcompiler.js:18` | yes — `js/bootloader.js:323` |
| `blockcompilerextensionsref` | `js/factory/blockcompiler.js:38` | yes — `js/bootloader.js:325` |
| `registerblockcompilerextension` | `js/factory/blockcompiler.js:50` | yes — `js/bootloader.js:327` |
| `unregisterblockcompilerextension` | `js/factory/blockcompiler.js:70` | yes — `js/bootloader.js:328` |
| `makecompilerconstants` | `js/factory/blockcompiler.js:94` | yes — `js/bootloader.js:329` |
| `blockcompilertools` | `js/factory/blockcompiler.js:5` | yes — `js/bootloader.js:331` |
| `createblockcompilers` | `js/factory/blockcompilersblocks.js:14` | yes — `js/bootloader.js:299` |
| `buildblockproperties` | `js/factory/blockcompilers.js:9` | yes — `js/bootloader.js:294` |
| `buildproperties` | `js/factory/blockcompilers.js:1` | no |
| `wrapblockresult` | `js/factory/blockcompilers.js:130` | yes — `js/bootloader.js:294` |
| `createerrorcontext` | `js/factory/blockcompilers.js:102` | no |
| `assertdefinedinputs` | `js/factory/fnblock.js:329` | no |
| `MATCHESTYPES` | `js/factory/fnblock.js:265` | no |
| `DESCRIBEOBSERVED` | `js/factory/fnblock.js:276` | no |
| `mapoutputs` | `js/factory/fnblock.js:283` | yes — `js/bootloader.js:14` |
| `analyzefnblock` | `js/factory/fnblock.js:442` | yes — `js/bootloader.js:15` |
| `analyzeinputusage` | `js/factory/fnblock.js:434` | no |
| `analyzedepusage` | `js/factory/fnblock.js:438` | no |
| `createblockanalyzer` | `js/factory/fnblock.js:550` | yes — `js/bootloader.js:15` |
| `createblockanalyzers` | `js/factory/fnblock.js:568` | yes — `js/bootloader.js:15` |
| `compilefnblock` | `js/factory/fnblock.js:589` | yes — `js/bootloader.js:16` |
| `validaterevivablefunctionblock` | `js/factory/fnblock.js:93` | yes — `js/bootloader.js:14` |
| `containsstyleaccess` | `js/factory/fnblock.js:106` | yes — `js/bootloader.js:14` |
| `fnmaxsourcechars` | `js/factory/mailboxconfig.js:83` | no |
| `tokenize` | `js/factory/tokenscanner.js:272` | no |
| `iswhitespace` | `js/factory/tokenscanner.js:40` | no |
| `isidentifierstart` | `js/factory/tokenscanner.js:52` | yes — `js/bootloader.js:7` |
| `isidentifierpart` | `js/factory/tokenscanner.js:56` | yes — `js/bootloader.js:7` |
| `reserved` | `js/factory/tokenscanner.js:64` | no |
| `builtins` | `js/factory/tokenscanner.js:76` | no |
| `punctuators` | `js/factory/tokenscanner.js:95` | no |
| `matchpunctuator` | `js/factory/tokenscanner.js:117` | no |
| `createstate` | `js/factory/tokenscanner.js:390` | no |
| `peek` | `js/factory/parser.js:12` | no |
| `detectfreeidentifiers` | `js/factory/parser.js:887` | yes — `js/bootloader.js:10` |
| `parsesource` | `js/factory/parser.js:893` | yes — `js/bootloader.js:10` |
| `CONTAINERBIND` | `js/factory/blockcompilerscontainers.js:153` | yes — `js/bootloader.js:364` |
| `CONTAINERCOMPILER` | `js/factory/blockcompilerscontainers.js:175` | yes — `js/bootloader.js:364` |
| `CONTAINERSEED` | `js/factory/blockcompilerscontainers.js:112` | yes — `js/bootloader.js:364` |
| `CONTAINERPAYLOAD` | `js/factory/blockcompilerscontainers.js:24` | yes — `js/bootloader.js:362` |
| `CONTAINERSEND` | `js/factory/blockcompilerscontainers.js:49` | yes — `js/bootloader.js:363` |
| `CONTAINEROBJECTNAME` | `js/factory/blockcompilerscontainers.js:77` | yes — `js/bootloader.js:363` |
| `CONTAINEROUT` | `js/factory/blockcompilerscontainers.js:135` | yes — `js/bootloader.js:364` |
| `compilepanelcontainerblock` | `js/factory/blockcompilerscontainers.js:181` | yes — `js/bootloader.js:365` |
| `checkexistence` | `js/bootloader.js:473` | no |
| `checkregistration` | `js/bootloader.js:482` | no |
| `checkrequirements` | `js/bootloader.js:510` | no |
| `runpipelineboot` | `js/bootloader.js:528` | no |

## 9  TRIGGER BLOCK TYPES (P1–P9 materialisation)

Five trigger block types register through the extension triple exactly as §3 and §7 describe, in `js/factory/blockcompilerstriggers.js` (manifest row `js/bootloader.js:336-343`, requires `registerblockcompilerextension`): one `registerblockcompilerextension('blocktypes', KEY, KEY)` and one `registerblockcompilerextension('compilers', KEY, fn)` per type — ten calls in all. The compilers have the four-argument shape `(MERGED, ID, SIG, INHERITED)` and each returns a one-argument function yielding a frozen trigger value; there is no analyzer entry for the five types.

- `triggerelement`: `sourceid` non-empty string, `event` one of `click`, `input`, `change`, `hover`, `mouseexit`; `hover`/`mouseexit` map to `mouseenter`/`mouseleave` via `TRIGGEREVENTALIASES`.
- `triggerwindow`: `event` one of `resize`, `orientationchange`, `popstate`, `hashchange`.
- `triggerlocation`: no attributes.
- `triggerviewport`: `minwidthdelta` (default 8) and `minheightdelta` (default 0), finite numbers >= 0.
- `triggertime`: `delay` finite number > 0 required, `repeat` boolean default false.

The eleven advertised names are `TRIGGERBLOCKKINDS`, `TRIGGERELEMENTEVENTS`, `TRIGGERWINDOWEVENTS`, `TRIGGEREVENTALIASES`, `TRIGGERLISTCONTAINS`, `TRIGGERFAIL`, and the five compiler functions. `stage.control.trigger` is a block value compiled through `compileblock` by `registereventstage` (`js/factory/pipelineorchestration.js:193-247`); the base block-type count in §3 is unchanged (the five are extension entries). Line citations above that predate the P1–P9 edits are covered by the CB12 drift notice.
