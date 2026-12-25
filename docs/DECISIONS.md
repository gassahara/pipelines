# DECISIONS — the nineteen choices that shape this system

One entry per decision that a reader cannot recover from the code alone: what was chosen, where it is written, what
the alternative was, and what the choice costs. Every citation is a line in this tree. No entry is a summary of a
document; each names the line that decides it.

---


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## 1. Outputs are projected twice, by two different operations

An element's outputs are mapped onto the environment by `mapoutputs` at the seam (`js/factory/pipelinecompilers.js:403-410`)
after the carrier is validated (`:390-402`). A compiler that returns a single value does not project anything itself —
it calls `wrapblockresult`, which turns zero outputs into `{}` (`js/factory/blockcompilers.js:132`), exactly one into
`{ key: response }` (`:133-137`), and two or more into the response unchanged (`:138`).
**Alternative** — let each compiler project. **Cost** — two operations that coincide only for one-output blocks, and
seven compilers that call the adapter against seven that do not (`fn`, `writer`, `loader`, `canonical`, `captureerror`,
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

## 5. The manifest is the declaration of the whole framework

`js/bootloader.js:1-1159` is one table of **eleven** rows (`pipelinesmanifest`, `:1`), each with `src`,
`requires`, `provides`. Loading is driven by it (`bootpipeline` `:1285`, `loadnext`/`loadprogram`), so a file that
exists and is not in the manifest is not part of the system (`js/support.js` is exactly that case), and a manifest
row whose file is missing is a boot failure rather than a lazy gap. **Cost** — the manifest must be edited by hand
whenever a file arrives, and every `requires` name must have been `provides`-declared by an *earlier* row
(`checkrequirements`, `:1216`), which is what makes the load order strictly sequential and keeps `core.js` first.
An earlier revision of this section claimed 74 rows, a duplicated `GETLAYOUT` row, three empty-`provides` rows and
a row-less `js/context.js`; none of that is in the file — the table has 11 rows, no `types` key at all, no empty
`provides` list, and no `js/context.js` exists (`docs/FILEMAP.md` §3).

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

`js/factory/panelheuristics.js:77-81` defines a band around each boundary (`520`/`880` px wide, `:61-65`; `480`/`800`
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

## 18. The writer's sentinel is what makes style writes observable

`js/factory/blockcompilersblocks.js:101-109` returns a fixed record from `writer` rather than the mutation it caused.
**Alternative** — return the element. **Cost** — a consumer that wants the element must query it, which is why
`executionquery` exists in the same layer.

## 19. Declarations are the documentation; a parser is the declaration's enforcement

The type value with its `iface` (`js/messagetypes.js`), the single command table `DOMQUERYCOMMANDS`
(`js/actors/renderactorprimitives.js:1`), the legibility row type `LEGIBILITYROWTYPE`
(`js/factory/legibilityprofile.js:143`) and the motion type `MOTIONTYPES` (`js/factory/motionvocabulary.js:98`) are
written as data and read by both the validators and this documentation; the parsers `MAILPARSE`
(`js/messagetypes.js:444`), `PARSEMOTIONVALUE` (`js/factory/motionvocabulary.js:175`) and
`PARSELEGIBILITYPROFILE` (`js/factory/legibilityprofile.js:197`) are the declarations' enforcement, and
`checkmanifesttypes` (`js/bootloader.js:496`) reports registry-vs-manifest drift instead of letting name strings
drift silently. **Alternative** — keep contracts in prose and let each sender build its union bag, which produced
`undeclared fields: OPTIONS`. **Cost** — every new field, command or row must be declared in the table and in the
documentation that cites it, or a testable defect exists.
