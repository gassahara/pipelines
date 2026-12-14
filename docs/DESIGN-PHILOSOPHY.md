# DESIGN PHILOSOPHY

## 1  WHAT THE SYSTEM IS

The framework is a directory of plain scripts plus a manifest that lists them in order
(js/bootloader.js:1-2). Every name it exposes is a global `var` or function declared in one
of those files, and the manifest names that global under `provides` (js/bootloader.js:2-4).
Nothing is exported, imported, or resolved by a module loader.

A consuming application writes programs, not scripts. A program declares blocks as values:
`makeblock(id, type, behaviour, attrs)` builds a record carrying `element: 'BLOCK'`, an id,
a type, a token, and the function itself (js/factory/pipelinecompilers.js:14-24). That record
is data. It does nothing until something compiles it.

Compilation turns a declared block into a callable element. `compileblock` looks the compiler
up by `block.type`, runs the type's analyser when one is registered, and hands the compiler a
normalised `{ inputs, outputs }` pair (js/factory/blockcompiler.js:140-148). The orchestrator
then tags the compiled function with the block's metadata and wraps it in a persistent element
wrapper (js/factory/pipelineorchestration.js:117-125). The wrapper, not the block, is what a
stage loop calls.

The wrapper is also where a block stops being a function and becomes a task. It builds a
descriptor holding the pipeline id, stage path, element id, environment, signature, executor,
and token (js/factory/pipelinecompilers.js:327-337), submits it to `EXECUTIONACTOR` through
the mailbox, and waits for a reply (js/factory/pipelinecompilers.js:348-350). Effects therefore
happen in two places only: inside the executor the actor calls, and inside the actors that the
executor's block messages reach.

The split between the two halves is spatial and visible in the loader. Framework libraries load
from `pipelinesbase`, which is `js/`; application programs load from a separate frontend base
(js/factory/pipelineorchestration.js:127-137). The framework half ships code and knows nothing
about a particular product. The application half ships declarations — block ids, types, inputs,
outputs, and behaviour functions — and knows nothing about load order, because the framework's
manifest already fixed it.

One stage loop ties the halves together. `orchestratestage` walks `stage.elements` by index,
dispatches each to the right seam by its `element` field, awaits the compiled function against
the environment, and stops the stage on the first failure
(js/factory/pipelineorchestration.js:418-461). Sequential and single-threaded.

## 2  WHY NO BUILD STEP

The manifest is the build. `pipelinesmanifest` is an array of entries, each with a `src`, a
`provides` list, and optionally `requires`, an `owner`, and message `types`
(js/bootloader.js:1-30). `bootpipeline` walks that array, creates a `script` element for each
`src`, appends it to the document head, and continues on `onload` (js/bootloader.js:574-586).
Concurrency is one script.

Order is not incidental; it is checked. After each load, `checkexistence` verifies that every
name the entry promised is now defined on the root object (js/bootloader.js:473-480). After all
loads, `checkrequirements` re-walks the list accumulating a `PROVIDED` map and fails any entry
whose `requires` were not provided by an earlier row (js/bootloader.js:510-526). That is a
left-to-right dependency check over a static list, which is what a bundler would otherwise
compute — except that here the result is a boot report rather than a file.

The report is a single aggregate. Load, existence, registration, and requirement failures are
concatenated and reported once with the count of programs that did load
(js/bootloader.js:535-552); the boot log prints that count on success and the serialised
failures on failure (js/bootloader.js:587-592). There is no partially good boot.

What it buys: the stack frame is the running source. The text a browser executes is the text in
the repository, at the path named in the manifest, with no intermediate artefact and no source
map. This matters more than it sounds, because the analyser reads function source off the live
function object (js/factory/fnblock.js:448). If a build step rewrote a body, the analysis and
the execution would be looking at different programs.

What it costs: load order is law. A name is only available to entries after the row that
provides it (js/bootloader.js:519-523), so a file that reads a global from a later row does not
fail at authoring time — it fails at boot, or worse, at first call. There is no cycle tolerance
and no lazy resolution: the provides map is built once, in array order.

The second cost is that host globals cannot be smuggled in as dependencies. `checkrequirements`
rejects a `requires` entry that names a host global such as `window`, `document`, `Math`, or
`Promise`, because those are declared separately in `BOOTLOADERHOSTGLOBALS`
(js/bootloader.js:501-518). A manifest row must depend on framework names or on nothing.

## 3  WHY ES5 AND WHY NO COMMENTS

The analyser's input is a function's own source text. `analyzefnblock` takes `block.behaviour`,
calls `fn.toString()`, rejects native code outright, then feeds that string to the free-identifier
parser (js/factory/fnblock.js:442-473). There is no AST retained from authoring, no annotation
passed alongside the function, and no type declaration to consult. The function is its own
specification.

That is why the framework is ES5. The body that gets analysed must be a body the parser accepts
and a body the browser executes; there is no transpile stage in the boot path
(js/bootloader.js:574-586), so those are the same text by construction. `var` and function
expressions are what the framework itself uses throughout (js/bootloader.js:469-471, 528-530),
and they are what the loader can hand to a script tag without rewriting.

It is also why block bodies carry no comments. The purity check is a substring scan over the
source string: an `fn` or `writer` body is rejected if `block.behaviour.toString()` contains
`document.` or a style access (js/factory/fnblock.js:574-576). A scan of that kind cannot
distinguish a dereference from a sentence. A comment that mentions `document.` fails the block
exactly as an access would.

So the rule is not stylistic. Removing comments from a body makes the analysed text and the
intended text identical: what the parser sees is what the author meant, with no second channel
of meaning that the analyser cannot read. The same argument covers the free-identifier pass,
which flags any identifier not in the declared set (js/factory/fnblock.js:506-516). A comment
that names a variable is invisible to that pass; a body without comments has nothing to hide.

The ceiling is explicit too: a behaviour longer than `fnmaxsourcechars` is rejected with a
`fn-too-large` diagnostic before parsing begins (js/factory/fnblock.js:452-463).

## 4  WHY ONE EFFECT PER BLOCK

Two block types are held to purity: `fn` and `writer`. Inside `buildblockproperties`, when
`merged.type` is either of those, the declaration is checked for shape and then submitted to
`analyzefnblock` (js/factory/blockcompilers.js:55-74). Nothing else in the type table gets that
treatment.

What purity means here is narrow and mechanical. An `fn` block may read declared inputs,
declared deps, and a fixed list of builtins, and nothing else (js/factory/fnblock.js:506-516).
It may not touch the DOM: the analyser rejects a body that mentions `document.` or a style
access with `[KLEISLI VIOLATION]` (js/factory/fnblock.js:574-576). A writer is analysed by the
same function, aliased to the `fn` analyser (js/factory/fnblock.js:581).

Effects have owners, and the owners are compilers, not blocks. A `domquery` block names a
`COMMAND`, the compiler maps that command to a render-actor message type, sends it with
`sendandawait('RENDERACTOR', ...)`, and awaits the reply
(js/factory/blockcompilersblocks.js:258-302, js/factory/blockcompilersblocks.js:337). An `api`
or `fetch` block builds a message with endpoint or route, method, payload, and token, then calls
`sendandawait('APIACTOR', ...)` (js/factory/blockcompilers.js:310-334). An `io` block calls its
declared behaviour under an evaluation-stack frame so the call is captured and continuable
(js/factory/blockcompilersblocks.js:193-205). A construction block sends `CONTAINERSEND` and
settles the object it receives (js/factory/blockcompilerscontainers.js:153-171).

Compilers are exempt because they are not declared behaviour. The gate is keyed on `block.type`
(js/factory/blockcompilers.js:55), and compiler code is framework code, written and shipped as
part of the framework — not authored by the consuming application and not the thing being
analysed. A compiler's job is to be the single place where one effect is expressed, so purity
there would be a contradiction: the compiler exists to make the effect happen.

The payoff is ownership of failure. Because exactly one block type can write a surface, one
block type can call the network, and one block type can build a container, a failure has one
plausible owner. The diagnostic that comes back names the element, the pipeline, and the stage
path, and the stage loop stops at that element rather than continuing with a half-applied effect
(js/factory/pipelineorchestration.js:457-461).

## 5  WHY THE ENV IS THE ONLY CHANNEL

An element receives one argument: the environment. `buildblockproperties` assembles what the
body will see. It starts from inherited properties cloned into a fresh object
(js/factory/blockcompilers.js:3-6), attaches `inputs` by sampling each declared name out of the
env through an accessor (js/factory/blockcompilers.js:27-32), attaches `outputs` as the declared
map (js/factory/blockcompilers.js:32), and resolves `deps` from globals, throwing if any name is
absent (js/factory/blockcompilers.js:34-49). The block's `fn` and `behaviour` keys are
deliberately excluded from the property bag (js/factory/blockcompilers.js:3-5).

The inherited half is a fixed list: `authsessionaccesstoken`, `currenttheme`, `themetokens`,
`cssprefix`, and `agents` (js/factory/blockcompiler.js:30). A nested pipeline copies parent env
keys into the child only where the child has not defined them
(js/factory/pipelineorchestration.js:159-164), so a child can shadow a value but not lose it.

Nothing else is passed. The compiled element's body signature is one parameter, and every read
it performs is either a property of that bag or a violation the analyser will catch. That is why
the analyser can be a free-identifier check at all: there is no ambient state a well-formed
block could reach, so any reach is a bug the scan can see.

Outputs come back as an object and are projected, not merged wholesale. `mapoutputs` walks the
declared keys, refuses a non-object carrier, and copies only keys that were declared
(js/factory/fnblock.js:283-322). The projection is then written into the environment key by key
(js/factory/pipelinecompilers.js:407-411). A block cannot publish a name it did not declare,
because the projection only iterates declared keys.

The declared type may end in `?`. `MATCHESTYPES` strips a trailing question mark, treats it as
"may be absent", and returns true when the value is `undefined` or `null` under an optional spec
(js/factory/fnblock.js:265-269). In `mapoutputs`, an absent key whose declared type accepts the
absence is skipped rather than thrown on; an absent key with no optional marker is a hard error
(js/factory/fnblock.js:298-302). That is how a declared key may be legitimately absent: the
declaration said so.

Type mismatches do not pass quietly. A value of the wrong shape produces
`[RESPONSE-SHAPE-VIOLATION]` with `KIND: 'response-shape-violation'`, the key, the expected spec,
and the observed type (js/factory/fnblock.js:304-317). The element seam applies the same
projection with types when a nested pipeline returns, mapping into the parent env
(js/factory/pipelineorchestration.js:180-184).

## 6  WHY DECLARATIONS ARE CONTRACTS

A declaration is checked before anything runs. For `fn` and `writer`, `buildblockproperties`
requires `inputs` to be an array, `outputs` to be a non-array object, and `deps`, if present, to
be an array; each failure throws a `[FN_CONTRACT]` error naming the block
(js/factory/blockcompilers.js:55-64). The strings in `inputs` are not documentation: they are the
exact list that the same function samples from the env through an accessor before any block
runs (js/factory/blockcompilers.js:27-29).

The analysis result is split by cause, not lumped into one message. If the analyser reports
`parser-rejected` or `parser-absent`, the compiler raises `[FN_ANALYSIS_FAILED]` and says the
analysis could not complete; anything else becomes `[FN_PURITY_VIOLATION]` with the undeclared
identifiers listed (js/factory/blockcompilers.js:66-74). The distinction matters: one of those
means the block is wrong, the other means the gate could not judge.

The seam adds its own diagnostics, each with a stable `KIND`. A compiled element that declares
outputs but returns a non-object fails with `KIND: 'output-carrier-not-object'`, carrying the
declared keys and the observed type (js/factory/pipelinecompilers.js:392-401). A nested pipeline
element without a `childstate` function fails with `KIND: 'childstate-thunk-required'`
(js/factory/pipelineorchestration.js:143-146); a `childstate()` that returns a non-object fails
with `KIND: 'state-invalid'` (js/factory/pipelineorchestration.js:152-156). A caught wait that
expires is `KIND: 'mailbox-wait-timeout'` and can be turned into a value when the element asked
for that (js/factory/pipelinecompilers.js:425-434).

`KIND` is the contract's machine-readable half. It is a field on the diagnostic object, so a
caller branches on a value instead of matching a message string, and the human-readable text is
free to change without breaking anyone who reads the code. The envelope that carries a failure
back preserves the whole diagnostic object rather than flattening it
(js/actors/executionactor.js:590-598).

Declared outputs are also what the declaration layer's own checker reads: for `fn` and `writer`
blocks it collects output keys as the set of producible references, then checks that anything
referencing a container was produced by one of them (js/typesystem.js:282-290).

## 7  WHY ACTORS AND A MAILBOX

There is one dispatcher per actor, and it does the same five things every time.
`DISPATCHTOACTOR` reads the actor's state, calls the behaviour with that state and the message,
projects the return into an `ENV` and a `RESPONSE`, publishes the new state, runs any installer,
and sends the response back to the sender under the message's tag
(js/actors/actorcore.js:174-187). The projection is mechanical: a return value that has `ENV`
or `RESPONSE` keys is taken as a pair, and anything else is treated as the next environment
(js/actors/actorcore.js:129-142).

The envelope is built by the caller, not by the framework at send time. The persistent element
wrapper assembles `PIPELINEID`, `PATH`, `ELEMENTID`, `ENV`, `SIGNATURE` with inputs and outputs,
`EXECUTOR`, `PROPERTIES`, `ORIGIN`, and `TOKEN` into one descriptor, then exchanges it with
`EXECUTIONACTOR` under a fresh tag and a resolved wait duration
(js/factory/pipelinecompilers.js:327-349). Everything the actor needs to run the element is
inside that one object, which is why the actor needs no reference to the pipeline.

An element's answer returns as a message, not as a return value. The wrapper's `exchange`
resolves with a mailbox message, and the code then unwraps it deliberately: `PAYLOAD` if it is
an envelope, then `RESULT` or `result` at two nesting levels, because the value that comes back
is a message body rather than the function's return (js/factory/pipelinecompilers.js:350-359).
Nothing about that path is a direct call into the element.

The actor side is equally plain. `RUNELEMENTTASK` builds an execution context from the
descriptor's environment, signature, and properties, checks that `EXECUTOR` is a function, calls
it inside a promise, and settles the task as `EXECUTED` with the result or `FAILED` with the
error (js/actors/executionactor.js:612-637). Settling returns `{ ENV, RESPONSE }`
(js/actors/executionactor.js:609), which is exactly the pair the dispatcher projects and routes.

Waiting is bounded, not hopeful. The element's own `timeout` is used when it is a positive
number, otherwise the mailbox's configured wait is resolved by name
(js/factory/pipelinecompilers.js:339-342). When an element opts in, an expired wait becomes a
`timeout` value with a `KIND` rather than an exception, and every declared output key is filled
from it (js/factory/pipelinecompilers.js:430-434). Opting out is the default; the framework
invents no value for a block that did not ask.

The reason to pay for the mailbox is that the element's failure becomes observable at a
boundary. Because the executor is called by an actor rather than by the stage loop, a
synchronous throw and an asynchronous rejection take the same path to `FAILED`
(js/actors/executionactor.js:626-637), and the stage loop only ever sees either a value or a
thrown error from the wrapper (js/factory/pipelineorchestration.js:452-461).

## 8  THE INVARIANTS, NUMBERED

1. No global without a manifest row. Every name the framework exposes is promised by some
entry's `provides`, and after each script loads, `checkexistence` asserts that the promise is
kept by testing the name against the root object (js/bootloader.js:473-480). A file that defines
an unlisted global, or an entry that lists a global its file does not define, is a boot failure
rather than a latent surprise (js/bootloader.js:561-562).

2. One declaration per name. The framework block registry refuses a second block with an id it
already holds (js/frameworkblocks.js:38-40), and a writer transformer set is keyed by rule name,
so merging a key that exists replaces that rule and a new key adds one — there is no second slot
for a name (js/factory/writertransformers.js:530-541). This is enforced where names are
registered; it is not enforced inside a stage, whose loop walks elements by index without
checking for a repeated id (js/factory/pipelineorchestration.js:425-434).

3. One writer per surface. Only `fn` and `writer` are held to the purity gate
(js/factory/blockcompilers.js:55), and the writer is analysed by the same rules as the function
(js/factory/fnblock.js:581), so a surface's transformation is described by one ordered rule set
rather than by scattered writes. That set is rebuilt, not mutated, on every add or remove
(js/factory/writertransformers.js:503-511), which is what lets a change be reviewed as a whole
surface instead of as a diff against a mutated object.

4. A name sampled before it is used. Inputs are asserted defined before they are read, through
`assertdefinedinputs` against the same accessor the read will use
(js/factory/blockcompilers.js:19-29); deps are resolved and throw if any is missing before the
block runs (js/factory/blockcompilers.js:39-48); and the boot loader samples each entry's
globals immediately after that entry loads (js/bootloader.js:557-563). A missing name is
discovered at the earliest point it could have been present.

5. A gate that cannot run is recorded, not assumed. A missing parser produces a `parser-absent`
diagnostic and an `[FN_ANALYSIS_FAILED]` error, and a parser that rejects the source produces
`parser-rejected` — neither is ever treated as a pass (js/factory/fnblock.js:465-481,
js/factory/blockcompilers.js:69-72). The same rule holds in the loader: state registration is
checked and reported as missing rather than presumed present (js/bootloader.js:494-499).

## 9  WHAT THIS DESIGN REFUSES

Modules. There is no `import`, no `export`, and no registry of module objects; loading is a
`script` element appended to the head (js/bootloader.js:574-586). Modules would reintroduce a
runtime dependency graph, resolved by a loader at execution time, which is precisely the thing
the manifest replaces with a static array.

Bundlers. The manifest already is a dependency graph with declared edges
(js/bootloader.js:510-526). Concatenating files would add a second graph over the first, and the
first would still have to be correct, so a bundler could only hide an ordering error.

Build artefacts. Analysis reads `fn.toString()` off the live function
(js/factory/fnblock.js:448). A minified or transpiled artefact changes what is analysed while
leaving the source unchanged, which reintroduces the divergence between reviewed text and
running text that the missing build step exists to prevent.

Class hierarchies. Extensions are frozen keyed maps — block types, compilers, analysers —
replaced wholesale on registration (js/factory/blockcompiler.js:57-66). Composition is by type
key, and inheritance would reintroduce override ambiguity with no checkable rule for which
ancestor wins.

Implicit ordering. `checkrequirements` fails an entry whose `requires` names a host global, and
fails one whose `requires` was not provided by an earlier row (js/bootloader.js:513-524).
Ordering by luck or by load completion time would reintroduce the bug where a program works on
a fast machine and fails on a slow one.

Silent re-registration. A duplicate framework block id throws (js/frameworkblocks.js:38-40), and
an extension with an unknown kind or an empty key throws rather than being ignored
(js/factory/blockcompiler.js:50-56). Overwriting without complaint would let the last file loaded
decide the behaviour of a name.
