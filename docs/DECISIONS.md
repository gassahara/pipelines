# DECISIONS — the twenty-two choices that shape this system

One entry per decision that a reader cannot recover from the code alone: what was chosen, where it is written, what
the alternative was, and what the choice costs. No entry is a summary of a document; each names the symbol and file
that decide it.

---

> **Consolidation note.** Earlier revisions of this document cited pre-consolidation file paths
> (`js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/messagetypes.js`, `js/messageregistry.js`, `js/factory/colorutils.js`,
> `js/factory/stylizerutilities.js`, `js/factory/layoutdirectives.js`, `js/factory/legibilityprofile.js`,
> `js/factory/motionvocabulary.js`, `js/factory/motionlanguage.js`, `js/factory/reflectiveobject.js`,
> `js/actors/renderactorprimitives.js`). Those files were consolidated into `js/core.js`, `js/parser.js`,
> `js/factory/design.js`, `js/factory/ascii.js`, and `js/actors/*` (see **`docs/FILEMAP.md`** §2).
> Symbol names are authoritative; **`docs/FILEMAP.md`** §3 lists what was removed (`tx`/`canonical`,
> `REFLECTIVE*`, etc.).

## 1. Outputs are projected twice, by two different operations

An element's outputs are mapped onto the environment by `mapoutputs` at the seam (`js/parser.js`)
after the carrier is validated. A compiler that returns a single value does not project anything itself —
it calls `wrapblockresult`, which turns zero outputs into `{}`, exactly one into
`{ key: response }`, and two or more into the response unchanged.
**Alternative** — let each compiler project. **Cost** — two operations that coincide only for one-output blocks, and
compilers that call the adapter against those that do not (`fn`, `writer`, `loader`, `captureerror`,
`theory`, `assertion`).

## 2. A missing declared output fails at the seam, not at the producer

The seam refuses a carrier that does not hold every demanded key (`js/factory/pipelinecompilers.js:390-402`,
`KIND: 'output-carrier-not-object'`). The refusal is deliberate: a block that silently omitted an output would hand a
downstream stage `undefined` and the failure would surface in the next stage's input check, one stage removed from
its cause. **Cost** — the message names the block and the key, not the branch that omitted it.

## 3. A trailing `?` makes a declared output optional, and the seam honours it

`js/factory/fnblock.js:265-269` (`MATCHESTYPES`) and `:276` (`DESCRIBEOBSERVED`) treat `key?"kind"` as optional;
`mapoutputs` (`:296-306`) skips an absent key whose spec is optional. **Alternative** — refuse every absent key
regardless of declaration. **Cost** — two schema dialects in one string, and a consumer that writes `"string?"` must
not be surprised when the key is absent.

## 4. An `fn` block's return value is checked against its own declaration

`js/evalstack.js:107` raises `[CCC:TYPEVIOLATION]` and `:119-125` applies the result rule for `'fn:'` labels. An `fn`
compiler has no adapter in its compile path (`js/factory/fnblock.js:618` returns the bare function), so the author must
return the declared keys. **Cost** — the most common authoring error in this tree is an `fn` block returning a scalar
where it declared `{ value: "string" }`.

## 5. The dependency map declares the framework; the bootloader loads its table

`tools/dependencymap.js` is the framework's declaration: per file, `provide` = top-level declarations extracted
from source, `require` = names it references at load time, and the `after` edges = pure ordering constraints the
name graph cannot express (load-time `var`/`function` collisions). `js/bootloader.js` embeds that map
(`frameworkdependencies`, thirteen files) and boots it through ONE mechanism (`runframeworkboot`):
`dependencybatches` consolidates provide→file and require→file into a loading table of rows
`{file, witness, concurrentWith}`, and the rows are walked in order, each an awaited `loadwithwitness` call that
attaches the row's files together and polls their witnesses on an interval until the whole slot is present. The
row sequence IS the dependency order: a file's execution is certified by its witnesses, never by an ordering
attribute. `dependencybatches` refuses a plan whose edges are wrong or whose name ownership is ambiguous
(`FRAMEWORKKNOWNEXCEPTIONS` is the explicit, exhaustive exception list — `select` is the one current entry; its
runtimeactors→renderactors `after` edge is what makes renderactors' function declaration win the global). A file
that exists and is not in the map is not part of the system (`js/support.js` is exactly that case); a mapped file
that fails to fetch or whose witness set never completes is a boot failure at its own src, not a later mystery.
**Cost** — the map is generated, not hand-kept: changing a file's load-time surface means regenerating the map
and the embedding together. The 2026-12-29 morning design attached all thirteen tags up-front as one `defer`-
flagged chain; it broke in production because **dynamically appended script tags ignore `defer`** — execution
followed download completion, and wave-4 files ran before their dependencies (`messagetype is not defined`). The
pre-2026-12-29 design was a hand-maintained `pipelinesmanifest` with witness rosters polled by `waitforwitness`,
loading strictly sequentially; it was replaced because the rosters drifted from the code and the chain serialized
every fetch. Polling stayed, the hand-keeping did not: witnesses are the map's own `provide` arrays.

## 6. Registrations are checked per `(owner, type)` at boot

`js/bootloader.js:482-492` walks the registrations each row makes and reports a missing or duplicated `(owner, type)`
pair. **Alternative** — let a duplicate silently win at dispatch time. **Cost** — boot does more work, and a
legitimate re-registration must be expressed rather than expressed twice.

## 7. A container settles on both branches

`js/factory/parser.js:160-165` publishes the settle record on the settling branch, and `:167`
(`wrapblockresult(OUT, SIG)`) does so on the non-settling one. **Alternative** — publish the key only when an element
actually settled. **Cost** — the consumer must distinguish "settled with nothing pending" from "never settled", and it
cannot, because both arrive as the same object.

## 8. A message type is a value, not an entry in a name table

`js/messagetypes.js:79-184` returns a function carrying its own `typename`, `iface`, `validate`, `produce` and
`project`, so a consumer holds the type instead of looking it up by name at every use. The registry behind it is
copy-on-write (`:196-207`) and refuses a conflicting re-registration while accepting an identical one (`:192-194`).
**Alternative** — one central table of type names with a validating switch. **Cost** — the registry is mutable at
runtime, so `MESSAGETYPEEXISTS` (`:20-24`) and `GETDYNAMICMESSAGETYPES` (`:4-6`) read a frozen snapshot that a later
registration replaces rather than mutates, and two modules may register a type they agree on but not two versions of it.

## 9. A handler is dispatched under two spellings

`js/messageregistry.js:174-175` mirrors each registration into `ACTORCONSUMERS` under `owner + ':' + type` **and**
under the lower-cased form. **Alternative** — one canonical key. **Cost** — two entries per registration, and a
registration in both cases shadows the earlier consumer without a word.

## 10. Layout classes are chosen with hysteresis, in two places

`js/factory/design.js:77-81` defines a band around each boundary (`520`/`880` px wide, `:61-65`; `480`/`800`
tall, `:67-71`), `:83-103` keeps the previous band while the measurement sits inside it, and `:105-113` requires a
changed class twice before adopting it. **Alternative** — classify from the raw measurement each time. **Cost** — the
first real crossing is reported one measurement late, which is why the record carries `CHANGED` (`:168`).

## 11. Directives are parsed into records and emitted by a separate table

`js/factory/layoutdirectives.js:90-108` is the parser table and `:214-231` the emitter table; `parsedirectives`
(`:265-305`) never touches a style object, and an unrecognised directive survives as `raw` (`:282`). **Cost** — the two
tables must agree by hand, and they do not: `between` has a parser (`:95`) and no emitter.

## 12. The legibility profile is data, not code

`js/factory/legibilityprofile.js:1-141` is one frozen literal — 55 rows, 25 families, a reason for every unbound row —
and the only validator is `legibilityisrow` (`:185-203`), which refuses a `VERIFIED` row that carries no `EVIDENCE`.
**Alternative** — thresholds inline in the audit. **Cost** — adding a criterion is an edit to a 141-line literal, and
nothing but that one function refuses a hand-edited row.

## 13. An unknown unit yields `NaN`, not zero

`js/factory/stylizerutilities.js:151-153` returns `NaN` from `parselength`; `parseshorthandlengths` then collapses the
whole rectangle to `null` (`:214`). **Alternative** — default to zero. **Cost** — a bad unit loses one rectangle
instead of producing a plausible layout with a collapsed side, which is the failure that survives a check.

## 14. Three motion kinds are native, five are desugared

`js/factory/motionvocabulary.js:43-55` splits the eight kinds; `MOTIONDESUGAR` returns `null` for a native kind
(`:261`) and `ANIMATIONCOMPILEMOTION` passes native kinds through as `ASTNATIVEMOTION`
(`js/factory/motionlanguage.js:430-432`). **Cost** — every caller must handle the native path, since three of eight
kinds never become states.

## 15. A motion refusal carries the path to the field, not a stack

`js/factory/motionlanguage.js:1-3` is the refusal shape `{ OK: false, PATH, DETAIL }`; an inner failure is returned
unchanged (`:245`, `:255`, `:279`), so `PATH` is the deepest failing field. **Alternative** — throw. **Cost** — the
first error hides the rest; a motion with three bad commands reports one.

## 16. A settle retries once rather than trusting a contradiction

`js/factory/reflectiveobject.js:214` is the `GUARDHELD` verdict and `:243-251` clears the latch, the seen list and the
round counter to start a new generation, bounded by `REFLECTIVEGENERATIONS` (`:5`). **Alternative** — trust the second
measurement. **Cost** — a bounded re-run per settle, recorded in `reason`.

## 17. Colour degradation is a fallback chain, never a refusal

`js/factory/colorutils.js:227` and `:243` fall back from a malformed hex, `:260` from an unparseable keyword, and
`:606-661` returns an approximate solution when the solver cannot bracket the target. **Alternative** — refuse a colour
that cannot be computed. **Cost** — a wrong colour is indistinguishable from a right one at the call site, so the
approximate path is flagged (`approximate: true`) rather than silent.

## 18. The writer's proof is what makes a style write observable

The `writer` compiler returns a record about the write rather than the mutation it caused, and it proves the write
happened: the compiler sends the proof *text* (`writerproof:<block id>`) as a value, the render actor wraps it into a
hidden span when it renders, and the compiler then reads `#target`'s `textContent` back and fails with
`[WRITER-WRITE-PROOF-FAILED]` when the text is absent. A detached writer receives the same proof inside the object the
actor builds, so the evidence travels with the node it certifies.
**Alternative** — return the element. **Cost** — a consumer that wants the element must query it, which is why
`executionquery` exists in the same layer; and without the proof, "rendered into the wrong node" is
indistinguishable from success.

## 19. Declarations are the documentation; a parser is the declaration's enforcement

The type value with its `iface` (`js/core.js`), the single command table `DOMQUERYCOMMANDS`
(`js/actors/renderactors.js`), the legibility row type `legibilityrowtype`
(`js/core.js`) and the motion grammar (`MOTIONKINDS`, `js/factory/design.js`) are
written as data and read by both the validators and this documentation; `MAILPARSE` (`js/core.js`),
`ANIMATIONCOMPILEMOTION` (`js/factory/design.js`) and `parselegibilityprofile` (`js/core.js`) are the
declarations' enforcement, and `checkvocabulary` (`js/bootloader.js`) checks every `REGISTERACTORMESSAGE`
binding at boot instead of letting name strings drift silently. **Alternative** — keep contracts in prose and let
each sender build its union bag, which produced `undeclared fields: OPTIONS`. **Cost** — every new field, command
or row must be declared in the table and in the documentation that cites it, or a testable defect exists.

## 20. Markup hygiene belongs to the render actor, not to the body

A `writer` body returns `{id, html}` with the datum interpolated as it stands. It does not escape, and it may not
name an escape function: `escapehtml` is a framework-internal string helper (the debug overlay calls it) and is
deliberately **not** a registered framework block, so the analyzer rejects it inside a body. Every markup string the
actor renders passes `WRITEHYGIENE` (`js/actors/renderactorhandlers.js`) before it reaches the document: `script`,
`style`, `iframe`, `object`, `embed`, `link`, `meta`, `base`, `form` and `title` elements are removed, every `on*`
attribute is removed, and a `javascript:` or `data:text/html` value in a URL-bearing attribute is removed; the
re-serialisation is what turns authored text back into text. It applies at all three write seams — the `HTML`
write, the `WRITERDETACH` write, the `ELEMENTBUILD` construction — so an author-supplied animation `graphic` is
covered too.
**Alternative** — bless an escape name and make every body call it. That was tried on 2026-12-25 and reverted: it put
a framework responsibility into every consumer body, guaranteed one of them would forget it, and turned a string
helper into a fake block. **Cost** — the actor parses and re-serialises every string it renders, and a body that
genuinely wants raw markup cannot bypass the filter, by design.

## 21. `tx` and the `canonical` block are removed (2026-12-25)

The canonical-tree vocabulary — `TXBLOCKS`, `txregister` and the fourteen `tx.*` framework blocks, the tree grammar
and converters, `txconvert`/`txtmergerules`, the `canonical` block type and its compiler, the `CANONICAL` message and
`RENDERHANDLER_CANONICAL` with its `yjcanonical*` converters, and `docs/DEV-TRANSDUCERS.md` — is deleted: 2,440 lines,
and the base block types go from fifteen to fourteen. Its job was turning markdown and JSON into a tree for
rendering. Writers already author markup and the actor already normalises it (§20), so the subsystem sat between two
seams that own its work, and its presence invited the confusion this record keeps logging: readers assumed `tx` was
part of the writer path. **Alternative** — keep it as the `md` converter. **Cost** — markdown conversion is no longer
a framework feature; an application that needs it converts before it authors, and every `canonical` mention in an
older document is now dead. Neither astro nor kitchen authored a `canonical` block, so no frontend moved.
**Follow-up (2026-12-25):** the family's plumbing — the `yj*` canonical-node readers, the `yjrule*` table validators
and the `rule.validate` registration — survived that cut in `js/core.js` and has now been deleted too. The
`registerframeworkblock`/`frameworkblockfn`/`frameworkblockids` registry **mechanism** remains (F23's rule that
`escapehtml` is *not* a registered block presupposes the gate), with an empty registry: no framework function is
blessed as a name a body may reach. `frameworkblockids()` is now empty; the fn purity whitelist tolerates it
(`analyzefnblock`, `js/parser.js`).

## 22. No document is an authority over `js/`

`docs/FILEMAP.md` used to publish `file:line` coordinates for the whole tree and ask other documents to trust it.
Every one of those numbers went stale the moment code moved — the §21 deletion alone invalidated 155 citations — so a
map that has to be re-derived by script after each edit is not an authority, it is a second source of truth that
loses. FILEMAP now states which file owns which concern and how to check a claim (`grep -rn "function NAME" js/`,
then the four boot gates) and says plainly that the code is the truth. Documents that carry historical coordinates
(`DEV-KERNEL.md`, `DEV-ACTORS-RENDER.md`, `DEV-DECLARATION.md`, `AUTHORING-COOKBOOK.md`, this one) keep them, because
their prose quotes them, and each opens by declaring them hints rather than locations. **Alternative** — regenerate
the numbers on every commit. **Cost** — the generator becomes the authority in practice, and it was already wrong.
