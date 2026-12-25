# DEV-DOMAINS — the fourteen domain vocabularies (DOMAINS)

Audience: the developer who needs a constant, a threshold or a predicate in this layer to mean something. None of
these fourteen files runs a pipeline stage; each is a vocabulary — a table, a rule set or a small language — that a
compiler or a handler reads.

This document covers **14 elements**, one `###` section each, in historical manifest order. Thirteen are live
vocabularies (their old `js/factory/*.js` member names resolve into this tree's files, see `docs/FILEMAP.md` §2);
one, `factory/reflectiveobject.js`, is a **record of code deleted 2026-12-25** and is marked as such:

| element | declarations | file lines | section |
| --- | --- | --- | --- |
| `factory/domqueryconstants.js` | 3 | 34 | `:65` |
| `messagetypes.js` | 21 | 233 | `:105` |
| `evalstack.js` | 15 | 221 | `:167` |
| `factory/colorutils.js` | 7 | 675 | `:224` |
| `factory/legibilityprofile.js` | 11 | 230 | `:295` |
| `messageregistry.js` | 4 | 246 | `:357` |
| `factory/layoutdirectives.js` | 31 | 335 | `:414` |
| `factory/stylizerutilities.js` | 2 | 224 | `:470` |
| `factory/panelheuristics.js` | 35 | 470 | `:526` |
| `factory/reflectiveobject.js` | — | — | **deleted 2026-12-25**, historical record |
| `factory/motionvocabulary.js` | 30 | 309 | `:664` |
| `factory/motionlanguage.js` | 22 | 465 | `:731` |
| `factory/asciidesign.js` | 30 | 531 | `:797` |
| `factory/asciirelate.js` | 17 | 273 | `:1012` |

The `declarations` column counts `var` and `function` declarations at the top of each file — 229 across the living
thirteen — and it is **not** the manifest's `provides` count. Six of them declare helpers the manifest does not
advertise: `factory/layoutdirectives.js` declares 31 and publishes 1, `factory/stylizerutilities.js` declares 2 and
publishes 1, `messageregistry.js` declares 4 and publishes 3, `factory/colorutils.js` declares 7 and publishes 4,
`evalstack.js` and `messagetypes.js` likewise declare more than
they publish. Where a section names a symbol "unadvertised", that gap is the reason.

Two conventions hold throughout. A citation of the form `:NNN` means line NNN **of the section's own file**; every
other file is named in full. And the four axis labels are fixed: **Surface** (what the manifest advertises, and
where it is defined), **Workings** (data in, transformation, data out), **Contract** (preconditions, postconditions,
every refusal with the line that raises it), **Arguments** (the choice recorded in the file and the alternative it
refuses, or the exact sentence `no choice recorded in this file.`).


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## Terms this pair supplies

`factory/asciidesign.js`:

```
sheet       the text block as drawn: rows on '\n', padded to a rectangle      :46, :54-58
token       a label occurrence: a [bracketed] body or a bare word run,
            naming a position, never a wall                                    :3-5, :90-144
wall        any character of the frozen union ASCIIWALLS                      :17-25, :62-65
family      one of five wall groups (horizontal, vertical, corner, junction, fill)  :7-14
region      a maximal set of non-wall cells, found by flood fill              :192-224
partition   the assignment of every non-wall cell to exactly one region       :226-250
frame       the bounding box of every wall cell in the sheet                  :169-190
chain       the closed boxes around a label, innermost first                  :287-307
```

`factory/asciirelate.js`:

```
row / band  nodes sharing one grid row; a band is that row's ordered members  :61-72
gap         columns between two nodes on one row; -1 when they overlap        :74-78
centre      the midpoint of a column range                                    :93-95
fraction    a node's position and size as a fraction of its container         :97-108
```

---

### factory/domqueryconstants.js

**Surface**

| name | defined at | members |
|---|---|---|
| `domquerygetters` | `js/factory/domqueryconstants.js:22` | 8 |
| `domquerysetters` | `:27` | 6 |
| `domquerymessages` | `:31` | 13 |

**Workings**

Three `Object.freeze`d string arrays and nothing else: 22 blank lines above them (`:1-21`) and no function in the
file. The three sets nest and diverge, and the difference is the file's content:

- `domquerymessages` (`:31-34`) holds 13 names and is the union of the other two plus two: `property` and
  `relayout` (`:33`).
- `domquerysetters` (`:27-29`) is a subset of `domquerymessages` — all six of its names appear there (`:33`).
- `domquerygetters` (`:22-25`) overlaps the message list by five (`gethtml`, `getvalue`, `getstyle`, `getposition`,
  `getlayout`) and carries three the message list does not: `getviewport`, `getscreen`, `matchmedia` (`:24`).

So the file answers three questions: which commands exist (13), which of them write (6), and which of the read
family were promoted to messages (8, of which 3 are query-only).

**Contract**

Each array is frozen at its own line (`:22`, `:27`, `:31`), so no consumer can extend a command family at run time.
The file raises nothing and returns no value; the three arrays are its whole surface. The domquery command
declaration is the single table `DOMQUERYCOMMANDS` in `js/actors/renderactorprimitives.js` (`docs/DEV-ACTORS-RENDER.md`,
"DOMQUERY command declarations"); the domquery compiler reads that table through `DOMQUERYMSGTYPEFOR`
(`js/factory/blockcompilersblocks.js:14`) and derives its member rows from it. These three arrays remain the
frozen name families — `domquerymessages` names the commands promoted to messages, `domquerysetters` the writing
subset and `domquerygetters` the read family, including three (`getviewport`, `getscreen`, `matchmedia`) that are
not messages.

**Arguments**

The freeze is the choice. A closed vocabulary means a new domquery command is a change in the file that registers its
handler, never a push into an array at run time; the alternative — mutable arrays — would let one script advertise a
command no handler serves, and the failure would surface as a render-actor refusal at the first send rather than at
the edit. The cost is that the three arrays must be edited in step with the registry that consumes them, and nothing
here enforces that step.

### messagetypes.js

**Surface**

Four readers and two registry functions: `GETDYNAMICMESSAGETYPES` · `GETMESSAGETYPE` · `GETTYPESTRUCTURE` ·
`MESSAGETYPEEXISTS` · `REGISTERMESSAGETYPE` · `UNREGISTERMESSAGETYPE`. The constructor `messagetype`. Seven base
spec constructors — `stringtype`, `numbertype`, `booleantype`, `objecttype`, `arraytype`, `functiontype`, `anytype`
— and three modifiers: `optionaltype`, `replyonlytype`, `defaultedtype`. Contract primitives: `copiespec`,
`memberdescriptor`, `MAILPARSEMEMBERMAP`, `MAILPARSE`, `MAILPARSEFAIL` and the frozen envelope key table
`MESSAGEENVELOPEKEYS` (aliased by `MAILACTORENVELOPEKEYS`). Two file-level state holders sit behind them:
`DYNAMICMESSAGETYPESREF` and `MESSAGETYPEVALUESREF`.

**Workings**

This is the only file in the DOMAINS layer that builds types rather than tabulating them. A spec is a plain object
`{ kind, optional, replyonly, defaultvalue }`; `messagetypevalidkinds` (`:25-33`) fixes the seven kinds, and
`kindmatches` (`:35-40`) is the whole kind test — `any` passes, `array` is `Array.isArray`, `object` is a non-null
non-array object, everything else is `typeof`.

`messagetype(NAME, SPEC)` (`:79-184`) validates the spec (`:80-95`), builds `IFACE` from it (`:97-101`) and returns a
function `TYPEFN` that is also a record. `TYPEFN` carries `typename` (`:113`), `iface` (`:114`), and four methods:
`structure` (`:116-129`) splits the fields into `required` / `optional` / `replyonly`; `validate` (`:131-151`) checks
the message is an object, then each field for presence and kind; `produce` (`:153-172`) filters an input to declared
keys, applies defaults and validates the result; `project` (`:174-181`) copies only the declared keys that are present.
Calling `TYPEFN` itself validates and returns the message or throws (`:103-111`).

The parser is `MAILPARSE(TYPEVALUE, SOURCE)` (`js/messagetypes.js:444-452`): it refuses a non-type value with
`UNKNOWN_TYPE`, a non-object source with `NOT_AN_OBJECT`, then walks the iface through the recursive member parser
`MAILPARSEMEMBERMAP(SPECMAP, SOURCE, PREFIX, CLOSED)` (`:371-442`). A missing required member is `MISSING` (a
default value is applied first, an optional member is skipped); a reply-only member present is `REPLY_ONLY`; a kind
mismatch is `KIND` carrying the dotted or indexed `path` and the expected kind; with a closed map a defined key
that is neither a member nor an envelope key is `UNDECLARED`. The result is
`{ok: true, value: <new object>, error: null}` or `{ok: false, value: null, error: {reason, path, expected,
received}}`; `MAILPARSEFAIL(REASON, PATH, EXPECTED, RECEIVED)` constructs the failure (`:363-369`), and the parser
never throws. `memberdescriptor(NAME, SPEC)` describes one member for `structure()`; it is not a parser.
The registry is copy-on-write. `REGISTERMESSAGETYPE` (`:186-209`) refuses a re-registration that differs from the
stored value (`:192-194`), otherwise copies and replaces `MESSAGETYPEVALUESREF.current` (`:196-199`) and — when the name
is new — copies and **freezes** the dynamic map (`:201-207`). `UNREGISTERMESSAGETYPE` (`:211-232`) removes from both and
reports whether anything was removed (`:232`).

**Contract**

The contract includes throws, which is unusual in this layer and is why the section states them: every one carries a
`[tag]` prefix, and the two validation throws carry a `diagnostic` payload.

```
optionaltype / replyonlytype / defaultedtype(non-spec or unknown kind)   throw  :52, :55, :62, :65, :72, :75
messagetype(bad NAME / bad SPEC / bad field)                             throw  :81, :84, :90, :93
TYPEFN(message) failing validation                                       throw  :106-108
   diagnostic { KIND: 'messagetype-validation-failed', TYPENAME, ERRORS }
produce(partial) failing validation                                      throw  :167-169
   diagnostic { KIND: 'messagetype-produce-failed', TYPENAME, ERRORS }
REGISTERMESSAGETYPE(conflicting re-registration)                         throw  :194
GETMESSAGETYPE(unknown or non-string)                                    null   :8, :11
GETTYPESTRUCTURE(unknown)                                                null   :16
MAILPARSE(TYPEVALUE, SOURCE)                                             {ok, value, error}   (never throws)
   reasons: UNKNOWN_TYPE, NOT_AN_OBJECT, MISSING, REPLY_ONLY, KIND, UNDECLARED
MAILPARSEFAIL(REASON, PATH, EXPECTED, RECEIVED)                          failure record   :363-369
```

Three behaviours are easy to misread. A field with a default is not required: `validate` reports a missing field only
when it is neither optional **and** has no default (`:141-142`). `produce` silently drops keys the type does not
declare (`:157`). And re-registering the *same* function value is a no-op that returns the name (`:193`), while
re-registering a different one is an error (`:194`) — so two modules may both register a type they agree on, but not
two different versions of it.

**Arguments**

Types are values, not declarations (`:79-184`): a type is a function carrying its own iface, validator, producer and
projector, so a consumer can hold one and pass it around rather than look it up by name at every use. The alternative —
a central name table with a switch — is what the last draft of this section wrongly described; it would keep every
rule in one place but would make the iface data the only truth, and a per-type `project` could not exist. The cost is
that the registry is mutable at runtime with copy-on-write (`:196-207`), so `MESSAGETYPEEXISTS` (`:20-24`) consults a
frozen snapshot that a later registration replaces rather than mutates.

### evalstack.js

**Surface**

`evalstackidentity` `:1` · `initialevalstack` `:5` · `evalstackstate` `:64` · `pushframe` `:9` · `popframe` `:23` ·
`peekframe` `:32` · `snapshotstack` `:36` · `restorestack` `:40` · `currentcontinuation` `:44` ·
`chaincontinuations` `:50` · `getcurrentcallerid` `:59`.

Four names are defined and advertised nowhere: `callstackstate` (`:67`), `safeshallowclone` (`:69`), `applyccc`
(`:88`) and `callwithstack` (`:117`). The last two are the ones every block runs inside, so the row's manifest
surface and its real surface are different sets.

**Workings**

A frame is a six-field record — `fn`, `args`, `pipestate`, `cont`, `meta`, `ts` (`:12-19`). The stack is an array
and every operation returns a new one: `pushframe` concatenates (`:20`), `popframe` slices (`:27-29`), `snapshotstack`
and `restorestack` are slices (`:36-42`). `popframe` on an empty stack returns the stack unchanged with `frame: null`
(`:24-26`), so a pop is total.

`chaincontinuations` (`:50-57`) folds the frames' continuations right-to-left, so the outermost frame's continuation
runs last; `getcurrentcallerid` reads `meta.callerid` off the top frame and falls back to `'system'` (`:59-62`).

**Two stacks, one advertised.** `evalstackstate` is initialised at `:64` and nothing in this file reads it again;
the live stack is `callstackstate` (`:67`), pushed and popped inside `callwithstack` (`:156`, `:163`, `:172-173`).
A reader who assumes the advertised global is the running stack will read an array that never changes.

`callwithstack` (`:117-221`) is the only place a frame is pushed. It captures, per call: the continuation (`:135-149`,
with a shallow-cloned snapshot of `pipestate` and `env` at `:146-147`), the error continuation `errk` (`:128`), and
the optional `thenfn`/`catchfn` hooks (`:126-127`, `:165`, `:201`). On failure it attaches the stack snapshot as
`diagnostic.DEBUGTRACE` and the captured continuation as `diagnostic.CONTINUATION` (`:169-171`), optionally notifies
`DEBUGACTOR` (`:188-199`), then offers the error to `errk` before rejecting (`:202-209`).

**Contract**

`callwithstack` has one special case that matters beyond this file: when `label` begins `'fn:'` and no `typecheck` is
supplied, it installs a result rule requiring a non-null, non-array object (`:119-125`). `js/factory/fnblock.js:607`
calls it with `'fn:' + id`, so **an `fn` block that returns a bare value is refused here first** — before the element
seam sees it — with:

```
[CCC:TYPEVIOLATION] argument <n> failed type check        :97
[CCC:TYPEVIOLATION] return value failed type check        :107
```

`type === 'sync'` runs the body inline (`:213`); a thenable is awaited (`:214-216`); a throw from the body is routed to
the same failure path (`:217`), so a synchronous throw and a rejection produce the same diagnostic shape. `errk` may
itself return a promise, in which case its result resolves the call (`:204-206`); if it throws, the throw is swallowed
and the original error still rejects (`:207`, `:209`).

**Arguments**

Frames are immutable — `concat` and `slice`, never `push`/`pop` in place. That is what makes
`snapshotstack`/`restorestack` honest (`:36-42`) and what lets `callwithstack` hand a real
`PIPESTATESNAPSHOT`/`ENVSNAPSHOT` to a captured continuation (`:146-147`); with a mutated array every captured
snapshot would alias the live stack and the debug continuation would describe the failure after the fact. The cost is
one array copy per push and per pop, paid on every block execution in the tree.

### factory/colorutils.js

**Surface**

Four objects, each a namespace: `colorcore` `:34` · `colorharmony` `:285` · `colorcontrast` `:416` ·
`colorpalettes` `:565`.

Three names are defined and advertised nowhere: `rangemap` (`:2`), `ishexdigit` (`:6`) and `colorcoreof`
(`:673`). A fourth `ishexdigit` exists inside `parsecomponent` (`:101-103`) with the same body as the module-level
one; `hextorgb` calls the outer (`:245`), `parsecomponent` calls its own (`:107`).

**Workings**

`colorcore` is the arithmetic and the parsers. `createcolorconstants` (`:35-41`) freezes nine candidate hues, four
saturations and `maxforegroundadjustments: 20`. `rgbtohsl`/`hsltorgb` (`:43-80`) are the standard conversions;
`linearchannel` (`:122-126`), `linearrgbtooklab` (`:130-142`) and `oklabtolinearrgb` (`:146-158`) are the sRGB →
Oklab pair. `rgbtooklch` (`:203-215`) reaches LCh through them.

`oklchtorgb` (`:164-199`) is the only function in the file with a loop bound: it starts at the requested chroma and
multiplies by `0.97` per attempt until the linear RGB triple is inside `[-0.0001, 1.0001]`, or until `cap` attempts
(default 60, `:165`) are spent — and it reports which happened through `inGamut` (`:186`, `:197`). The decay is why a
requested chroma is an upper bound rather than a promise.

`hextorgb` (`:221-255`) accepts `rgb(r,g,b)` (`:225-233`), `#rrggbb` and `0xrrggbb` (`:237-241`), and **requires
exactly six digits** (`:243`); a three-digit shorthand is not extended and falls to the fallback.

`colorharmony` turns one hex into a family: `shifthues` (`:286-292`) rotates the hue, and `analogous` (`:298-308`),
`monochromatic` (`:322-338`), `shades` (`:340-352`), `tints` (`:354-366`) interpolate lightness over `count`.
`colorharmonyscore` (`:372-383`) bands the hue distance into 1 / 0.9 / 0.95 / 0.4 / 0.7.

`colorcontrast` implements WCAG: `contrastratio` (`:417-424`) is `(Lmax + 0.05) / (Lmin + 0.05)` on relative
luminance (`:270-278`). `computeforeground` (`:426-443`) steps lightness by ±5 up to
`maxforegroundadjustments` times (`:432-442`). `getcontrastingpalette` (`:460-515`) walks nine hues × four
saturations and, per pair, calls `findbestlight` (`:474-486`) — which is not a binary search: it takes the midpoint,
tests it, and moves one bound by 5 per attempt up to 30, then dedupes the survivors by lower-cased hex (`:501-508`)
and sorts by ratio (`:511`). `getoptimalforeground` (`:517-555`) scores a five-colour palette by ratio and harmony and
orders it per `options.preference` (`:544-552`).

`colorpalettes` is the solver: `lcurve` (`:571-587`) interpolates a piecewise-linear anchor table, `clamp` (`:590-594`)
bounds a value, and `solvel` (`:606-661`) takes five lightness samples, brackets the target contrast (`:625-632`),
then bisects 50 times (`:648-659`), returning `approximate: true` only when no bracket exists (`:634-642`).

**Contract**

The file prefers a fallback to a throw, and the fallbacks are specific:

```
hextorgb   any malformed input → [0, 0, 0]        :227 · :232 · :243 · :245 · :254
rgbtohex   any component null   → '#000000'       :260
parsecomponent  out of range, non-digit or empty → null   :84 · :87 · :91 · :107 · :109 · :113 · :116
lcurve     fewer than two anchors → throw         :573
generate   ruleset not a function → throw         :667
```

`parsecomponent` accepts a number only when it is an integer in `[0,255]` (`:84`), and a string as decimal or
`0x`-prefixed hex (`:96-116`). `oklchtorgb` returns `inGamut: false` with the last clipped triple rather than a
partial result (`:191-198`). `pick` (`:368-370`) clamps rather than throwing, so an out-of-range index reads the end
of the array.

**Arguments**

Fallback-to-black instead of throwing is the choice (`:227`, `:243`, `:260`), and it is deliberate: these functions sit
under the stylizer, where a colour reaches a CSS property and a thrown exception would abort a whole rule pass over one
malformed token. The cost is exactly the one this document has to keep stating — `#fff` and `#ffffffff` are valid CSS
that `hextorgb` silently reads as black (`:243`), so a caller with a shorthand must expand it first.

`solvel` brackets on five samples before bisecting (`:606-661`) rather than scanning lightness linearly: contrast is
monotone in L within one hue/chroma, so the bracket is cheap and the 50 bisections buy precision the linear scan would
need thousands of steps for. The `approximate` flag is the honest edge — when the target is unreachable at that
chroma, the function says so instead of returning the closest value as if it were exact.

### factory/legibilityprofile.js

**Surface**

`LEGIBILITYPROFILE` `:1` · `legibilityfixnames` `:143` · `legibilityscopes` `:147` · `legibilityfamilies` `:151` ·
`legibilityrow` `:155` · `legibilitythreshold` `:163` · `legibilitylevels` `:168` · `legibilityrows` `:174` ·
`legibilityisrow` `:185` · `legibilityisclaimed` `:205` · `legibilityfamilystate` `:219`.

Nothing here is unadvertised: the eleven names are the whole file, and every one of them is a read of the frozen
object at `:1` or a small query over it.

**Workings**

`LEGIBILITYPROFILE` is one frozen literal with six parts: `version` (`:2`), `defaults`
(`:3` — profile `aa`, `maxpasses 8`, `mingap 12`), three named profiles (`:4-8`), **55 rows** (`:9-65`,
`L01`-`L04` and `L06`-`L56`, so `L05` does not exist), 25 families (`:66-92`), an `extra` list giving a reason for
every row a family does not claim (`:93-128`), three draft notes (`:129-133`) and five excluded families
(`:134-140`).

A row is fifteen fields declared by `LEGIBILITYROWTYPE` (`:143`): `ROW`, `ORDER`, `CONCERN`, `DOC`, `SC`, `LEVEL`,
`METRIC`, `SCOPE`, `THRESHOLD`, `UNIT`, `EXEMPT`, `FIX`, `ANNOTATE`, `STATUS`, `EVIDENCE` (e.g. `:10`). The row
type fixes the enums: `METRICS` has the twelve metric names the dispatcher implements, `UNITS` the eight units used
by the rows (`ratio`, `boolean`, `px`, `em`, `characters`, `sequence`, `string`, `seconds`), `SCOPES` the five values
`legibilityscopes()` returns, `LEVELS` `A`/`AA`/`AAA`/`HOUSE`, `STATUS` `VERIFIED`/`PROXY`/`HOUSE`, `FIXES` the
fourteen `legibilityfixnames()` or `null`, and `EXEMPTTOKENS` the twenty-six exempt tokens the rows use.
`PARSELEGIBILITYPROFILE(PROFILE)` (`:197`) validates every row against that type and returns `{ok: true, value:
rows, error: null}` or the first failure `{ok: false, value: null, error: {reason, path, expected, received}}`;
`legibilityrows(profile)` runs that parse before selecting rows, so a profile the parse refuses raises
`legibility-profile-invalid` with the failing path rather than returning rows.

The queries are linear scans over that literal: `legibilityrow` finds by id and returns `null` when absent
(`:155-161`); `legibilitythreshold` returns the row's `THRESHOLD` or `null` (`:163-166`); `legibilitylevels` returns
the profile's level array, or `null` for an unknown profile (`:168-172`); `legibilityrows` filters by level and
**always includes `HOUSE` rows whatever the profile** (`:174-183`, the `:179` branch).

Two checks decide whether the table is honest. `legibilityisrow` (`wrapper`) returns `{ valid, errors }` and reports a non-numeric or non-finite `THRESHOLD`, an
unknown `SCOPE`, a `VERIFIED` row with no `EVIDENCE`, a `FIX` outside the fourteen names, and an unknown `METRIC`,
`LEVEL`, `STATUS`, `UNIT` or `EXEMPT` token. `legibilityisclaimed` (`:205-217`) counts family and `extra` membership
and reports `claimed` only when **exactly one** side names the row. `legibilityfamilystate` (`:219-230`) answers
`CHECKED` / `UNCHECKED` for one family under one profile. The parser's `METRIC` enum is the one dispatch reads: a
row whose metric is not one of the twelve fails parse at `rows[i].METRIC`, with reason `ENUM`, instead of being
treated as a `PROXY` row by the dispatcher.

**Contract**

The file raises nothing — there is no `throw` anywhere in it, and that is the contract: an unknown row, an unknown
profile and an unreadable family all come back as `null`, `[]` or `UNCHECKED` rather than as exceptions. The four
return shapes are:

```
legibilityrow / legibilitythreshold / legibilitylevels   → the value, or null
legibilityrows                                         → an array, possibly []
legibilityisrow                                        → { valid: boolean, errors: string[] }
legibilityisclaimed                                     → { claimed, infamily, inextra }
legibilityfamilystate                                   → 'CHECKED' | 'UNCHECKED'
```

Two consequences follow from the code and are easy to misread. A row named in **both** a family and `extra` reports
`claimed: false` (`:214-216` requires one side to be zero), so a double claim reads as no claim. And a family whose
rows are all out of scope for the profile answers `UNCHECKED` (`:220-229`), the same word as a family that names no
rows — "not applicable" and "not examined" are one value here.

**Arguments**

The profile is data, not code (`:1-141`): 55 thresholds, 25 family bindings and a reason for every unbound row, all
frozen literals. The alternative — thresholds inline in the audit — would put each number in two places, and the
document and the check would drift the first time one changed. The cost is that adding a criterion is an edit to a
141-line literal, and `legibilityisrow` (`:185-203`) exists because nothing else validates a hand-edited row: it is
the only thing that refuses a `VERIFIED` claim with no evidence behind it.

### messageregistry.js

**Surface**

`MESSAGETYPES` `:1` · `MAILBOXFILTERTYPES` `:135` · `MESSAGEREGISTRY` `:163`.

One unadvertised global: `MESSAGEREGISTRYSTORE` (`:161`), the mutable object every lookup reads.

**Workings**

`MESSAGETYPES` is a frozen name table, `KEY: 'KEY'` from `:2` to `:129` — 128 entries. `GETLAYOUT` is declared
twice, at `:48` and again at `:124`; the second wins, so the table holds 128 literals and **127 distinct names**.
`MAILBOXFILTERTYPES` (`:135-144`) is the eight-name subset a mailbox filters on, each aliased to its `MESSAGETYPES`
value rather than re-typed.

`MESSAGEREGISTRY` holds four functions over the store. `register(owner, type, iface, handler)` (`:164-176`) writes
`{ iface, handler }` under `STORE[owner][type]`, then mirrors the handler into `ACTORCONSUMERS` under **two** keys —
`owner + ':' + type` and `owner + ':' + String(type).toLowerCase()` (`:174-175`), which is why a handler is reachable
by its declared case and by lower case. `getinterfaces` (`:177-184`) projects one owner's iface map; `gethandler`
(`:185-189`) returns `undefined` for an unknown pair.

`validate(owner, message)` (`:190-245`) is the gate: message must be an object (`:191-193`), `TYPE` or `type` must be
a string (`:194-197`), then it looks for the iface. When the owner has no iface for that type it falls back to the
dynamic registry — `MESSAGETYPEEXISTS(type)` admits the message with an empty iface (`:204-210`), otherwise the type
is refused. Field checks: a trailing `?` in the spec makes the field optional (`:216-217`); the value is read at its
declared case, its lower case, then its upper case (`:218-220`); a missing required field is an error (`:221-225`);
`any` passes (`:227`), `array` and `object` are checked structurally (`:228-235`), anything else by `typeof`
(`:236-241`).

**Contract**

No `throw` in the file. `validate` returns `{ valid, error, type }` and stops at the first failing field (`:213-214`,
`:243`). The messages it produces are the contract a caller sees:

```
message must be a non-null object                                   :192
message type must be a string, got: <typeof>                        :196
unknown message type: <type>                                        :208
type "<type>" missing required field "<key>" (<expected>)           :223
type "<type>" field "<key>" expected array got <actual>             :230
type "<type>" field "<key>" expected object got <null|typeof>       :234
type "<type>" field "<key>" expected <expected> got <actual>        :239
```

`register` has no uniqueness check: a second registration under the same `(owner, type)` silently replaces the iface
and the handler (`:170`), and because the `ACTORCONSUMERS` mirror is keyed by both spellings, a later registration in
a different case overwrites the earlier consumer for that pair.

**Arguments**

The dual-key mirror in `ACTORCONSUMERS` (`:174-175`) is the choice: a message type reaches the dispatcher whether the
sender writes `GETHTML` or `gethtml`, because the registry cannot know which spelling a pipeline will use and the
domquery compiler emits lower-case command names while actors register upper-case type names. The alternative — one
key, canonical case — would need every call site to agree on case, and the failure would be a silent no-handler at
send time. The cost is two entries per registration and a silently-shadowed consumer when one name is registered in
both cases.

### factory/layoutdirectives.js

**Surface**

One advertised name: `createlayoutdirectives` (`:235`), which returns `{ layoutdirectivecore }` (`:332-334`) exposing
three methods — `createlayoutconstants` (`:237-263`), `parsedirectives` (`:265-305`) and
`generatecssfromdirectives` (`:307-329`).

Everything else is unadvertised and is the file's substance: eleven parser functions (`dpedge` `:21`,
`dpbetween` `:27`, `dpvaluewithcontainer` `:39`, `dpvalue` `:44`, `dpanchor` `:48`, `dpzstack` `:54`, `dpmode` `:59`,
`dprespectmargins` `:63`, `dpoverflowmargins` `:67`, `dpscreencorner` `:71`, `dpflex` `:79`) serving seventeen entries
in the parser table `directiveparsers` (`:90-108`), sixteen emitter functions (`deleftof` `:111` … `deflex` `:196`) in
the emitter table `directiveemitters` (`:214-231`), and `hasobj` (`:16`).

**Workings**

`parsedirectives(str)` (`:265-305`) splits on `;`, trims and drops empties (`:268`), then parses each part as
`type: param, param, …` (`:270-286`). A part beginning `@` carries a breakpoint name before its colon (`:293-299`).
An unrecognised type becomes `{ raw: { property, value } }` (`:282`), and a part its parser marks `invalid` is
filtered out of the result (`:289`) — `between` does that when its parameter has no `and` (`:28-31`).

`generatecssfromdirectives` (`:307-329`) emits only the directives with **no** breakpoint (`:314`), reduces them
through the emitter table, and returns `{ inline }` (`:328`). Each emitter writes a fixed property set: `left-of`
sets `order`/`marginRight` (`:111`), `align` sets `display: flex` + `justifyContent` (`:116-120`), `anchor` sets
`position: absolute` and an `anchor` record (`:143-147`), `z-stack` sets `zIndex: 'auto'` plus one of four flags
(`:149-156`), `overflow` adds `overflowWrap`/`wordWrap` for `auto`/`scroll` (`:166-173`). `position` and
`screen-corner` copy from frozen maps (`:239-261`) rather than emitting literals.

**Contract**

Nothing in the file throws. The contracts are the shapes:

```
createlayoutconstants()   → { positionmap: 15 entries, cornermap: 4 entries }   :239-261
parsedirectives(str)      → an array of directive objects, invalid parts removed, [] for a falsy string  :266
generatecssfromdirectives → { inline: {…} }
```

Two asymmetries are worth stating because they are invisible at the call site. **`between` has a parser and no
emitter**: it appears in `directiveparsers` (`:95`) and not in `directiveemitters` (`:214-231`), so a well-formed
`between:` directive parses and then contributes nothing to the emitted styles. And **the breakpoint machinery is
parse-only**: `parsedirectives` annotates directives with `breakpoint`, `generatecssfromdirectives` takes a
`breakpointmap` argument (`:307`) and never reads it, filtering breakpoint directives out instead (`:314`).

An unknown property survives by a different route: `generatecssfromdirectives` passes `d.raw` through
`stylizercore.kebabcamel` (`:323`), so `border-radius: 4px` written as a directive reaches the style object as
`borderRadius`.

**Arguments**

Directives are parsed into records and then emitted by a second table (`:90`, `:214`) rather than translated in one
pass. That split is what lets the parser be pure data — `parsedirectives` never touches a style object, and the
emitter table is the only thing that knows CSS — so an unknown directive can pass through as `raw` (`:282`) while a
known one gets a structured emitter. The cost is the coupling the two tables must keep by hand: the missing
`between` emitter is exactly that cost, and nothing in the file reports it.

### factory/stylizerutilities.js

**Surface**

One advertised name: `stylizercore` (`:32`), an object of nine functions plus a `color` attachment (`:220-224`) that
holds `core`, `harmony` and `contrast` — the three `colorutils` namespaces, so a consumer reaches colour through the
stylizer. One unadvertised helper: `scannumberend` (`:25`).

**Workings**

`createstylizerconstants` (`:33-48`) freezes five things: thirteen `safeprops` (the properties a stylizer may write),
two `blockdisplayvalues`, fourteen `blocktags`, `defaultmingap: 12` and `defaultminratio: 4.5`.

The two case converters are hand-written character scans, not regular expressions:
`cameltokebab` (`:50-58`) walks the string and prefixes `-` before each upper-case letter; `kebabcamel` (`:60-74`) is a
recursive scan that consumes `-` plus a lower-case letter as one upper-case character. `tokenizewhitespace`
(`:76-97`) splits on `iswhitespace` from the scanner row and drops empty tokens.

`parselength` (`:99-156`) is the numeric core. A number passes through unchanged (`:133`); five keywords map to
multiples of the reference size — `auto: 1`, `medium: 1.3`, `large: 1.5`, `small: 0.7`, `tiny: 0.5` (`:102-104`);
then the string is split into a numeric part (scanned by `scannumberend`) and a unit, and the unit selects a
factor (`:116-131`). Absolute units are constants; `%`, `em` and `vw`/`vh`/`vmin`/`vmax` are functions of the
reference size or the viewport (`:118`, `:127-130`); `rem` and `pc` both use 16 (`:120`, `:122`).

`computebasespacing` (`:158-175`) scales every metric by `min(1, viewportwidth / 960)` (`:160`) and returns eight
rounded values plus the scale. `computepanemaxwidth` (`:184-202`) returns `'100%'` below 960 px (`:189`), and above it
subtracts a two-pad gutter and caps the reading column at `72 × 16 × 0.5 = 576` px (`:195-201`) unless the pane role is
`app-shell`, which takes the whole available width.

`parseshorthandlengths` (`:204-216`) expands one to four tokens into `top/right/bottom/left` by the CSS rule
(`:209-212`).

**Contract**

The fallbacks are the contract, and one of them is a `NaN` that travels:

```
parselength(number)         → the number, unchanged                        :133
parselength(falsy)          → 0                                            :134
parselength(unknown unit)   → NaN                                          :151-153
parseshorthandlengths(falsy or all-empty)  → null                          :205-207
parseshorthandlengths(any non-finite side) → null                          :214
cameltokebab / kebabcamel (non-string)     → the value, unchanged           :51, :61
computepanemaxwidth(non-positive width)    → treated as 1024               :185
```

Nothing throws. The `NaN` is deliberate and visible: an unknown unit is not silently zero, so a caller that feeds
`parseshorthandlengths` gets `null` (`:214`) rather than a rectangle with a hole in it.

**Arguments**

`parselength` returns `NaN` for an unknown unit instead of throwing or defaulting to zero (`:151-153`). That choice
makes the failure arithmetic — `parseshorthandlengths` tests `isFinite` on all four sides and collapses to `null`
(`:214`) — so a bad unit costs one rectangle, not one pipeline. Defaulting to zero would have produced a plausible
layout with a collapsed dimension, which is the failure mode that survives a check.

### factory/panelheuristics.js

**Surface**

Thirty-five declarations; thirty-two of them are advertised. Seven frozen tables: `PANELREVISION` `:1` · `PANELSPACINGDEFAULT` `:3` ·
`PANELORDER` `:5` · `PANELCOLUMNS` `:7` · `PANELBASES` `:9` · `PANELLABELS` `:17` · `PANELALIASES` `:25`. Twenty-eight
functions: `PANELCANONICAL` `:31` · `PANELRANKSORT` `:38` · `PANELRANKS` `:47` · `PANELBOUNDARYWIDTH` `:61` ·
`PANELBOUNDARYHEIGHT` `:67` · `PANELSPACING` `:73` · `PANELINBAND` `:77` · `PANELBANDEDWIDTH` `:83` ·
`PANELBANDEDHEIGHT` `:94` · `PANELSTEPCLASS` `:105` · `PANELPOSOF` `:123` · `PANELPOS` `:144` · `PANELCLASSIFY` `:152` ·
`PANELAREA` `:177` · `PANELKINDOF` `:187` · `PANELDOMINANTID` `:198` · `PANELEDGE` `:214` · `PANELCONTENT` `:222` ·
`PANELGEOM` `:293` · `PANELHARD` `:307` · `PANELPRE` `:319` · `PANELPOST` `:362` · `PANELRAGGED` `:392` ·
`PANELRANK` `:398` · `PANELPROJECTION` `:432` · `PANELSIGNATURE` `:444` · `PANELDECIDE` `:449`. One is unadvertised:
`PANELPOSWEIGHT` (`:115`).

**Workings**

The file is a scoring machine for five layouts — `stack`, `split`, `grid-2`, `grid-3`, `sidebar` (`:5`) — over a
measured panel. `PANELCLASSIFY` (`:152-175`) turns a measurement into classes: a width band, a height band, a sibling
count band (`empty` / `few` / `many`, `:171`), a scroll position (`:123-142`) and the spacing used.

Two hysteresis devices keep the classes from flapping. `PANELBANDEDWIDTH`/`HEIGHT` (`:83-103`) compare the raw band to
the remembered one and, when a boundary is crossed within `PANELSPACING` of the cut point (`:80`, `:91`), keep the
previous band — the cuts are 520 / 880 px (`:62-64`) and 480 / 800 px (`:68-70`). `PANELSTEPCLASS` (`:105-113`) is a
two-step debounce: a changed class is reported immediately only from `COUNT` 0; otherwise the previous class is kept
with `COUNT + 1`, and a class that holds for two measurements is accepted (`:111-112`).

Content is described by `PANELCONTENT` (`:222-291`): per-pane area (`PANELAREA` `:177-185`), a kind
(`PANELKINDOF` `:187-196` — `form` if any button, `drawing` if an image and little text, `tabular` past 200 text
units, else `prose`), shares per kind, the dominant pane and its area, the dominant pane's edge, plus sums of scroll,
span, text, buttons and images. A kind wins outright when it holds half the area (`:257`), so `KIND` is `mixed` unless
one kind dominates.

Scoring is two halves against one geometry. `PANELPRE` (`:319-360`) starts from `PANELBASES[NAME][widthclass]`
(`:10-14`) and adds named contributions per layout — `prose +2` for stack, `drawing +3` for split, `tabular +3/+4` for
the grids, `dominant +3` for sidebar — plus the position weight from `PANELPOSWEIGHT` (`:115-121`, `:357-358`).
`PANELPOST` (`:362-390`) scores fit: `+1` when the column clear the widest pane, `-1`/`-2`/`-3` as it gets tight
(`:371-381`), `-1` for a ragged span sum on a grid (`:383-388`).

`PANELHARD` (`:307-317`) is the only feasible/infeasible gate and it is checked first: sidebar needs two panes, a
dominant child at an edge, and a narrow column at or above the non-dominant minimum.

`PANELRANK` (`:398-430`) evaluates all five, annotates each with its label, sorts by availability then score then
column count then declaration order (`:38-45`), ranks the available ones 1…n (`:47-59`) and returns the winner.

**Contract**

Nothing throws; every function returns a record and every guard is a fallback:

```
PANELCANONICAL(non-string or unknown)      → null                                   :32, :35
PANELHARD infeasible                       → { FEASIBLE: false, REASON: '<code>' }   :311-316
PANELGEOM COLW                             → 0 when the width is not a number       :294
PANELDECIDE MEASURED === false             → AVAILABLE: null, not 0                  :455, :462
```

Four `REASON` codes are the complete infeasibility vocabulary (`:311-316`): `sidebar<two-panes`,
`sidebar<dominant-not-edge`, `sidebar<narrow-below-minimum`, `column-below-minimum`.

**Arguments**

Hysteresis is the choice, in two places (`:83-103`, `:105-113`), and it is what makes the decision usable: a panel
whose width sits on 520 px would otherwise reclassify on every measurement, and `PANELSTEPCLASS` requires the same new
band twice before it is adopted. The alternative — classify from the raw measurement every time — is simpler and
produces a layout that changes under the reader at a container edge. The cost is that the first real crossing is
reported one measurement late, which is why `CHANGED` (`:168`) exists: the record says whether the accepted class is
new, so a caller can distinguish "same layout, new measurement" from "layout adopted".

### factory/reflectiveobject.js — DELETED 2026-12-25

> The `REFLECTIVE*` family is gone from `js/factory/design.js`; no manifest row advertises it, no binder built it,
> and its only consumers (the object binders and container surfaces) were retired the same day. Everything below is
> a record of removed code, kept because `docs/DECISIONS.md` cites the settle-loop as the reason composition
> publishes callables instead of handles. The surviving "arrange by measured content" service is `PANELDECIDE`
> (§panelheuristics), reached by the `panelayout` command's `arrange` mode through `optimizertype('panelorganizer')`.

**Surface**

Twenty advertised names: `REFLECTIVEREVISION` `:1` · `REFLECTIVEBUDGET` `:3` · `REFLECTIVEGENERATIONS` `:5` ·
`REFLECTIVEDEADLINEMS` `:7` · `REFLECTIVEHISTORYCAP` `:9` · `REFLECTIVECAPS` `:11` · `REFLECTIVEHAS` `:19` ·
`REFLECTIVENOW` `:30` · `REFLECTIVELAST` `:34` · `REFLECTIVEFINISH` `:46` · `REFLECTIVEAPPLY` `:62` ·
`REFLECTIVESEND` `:77` · `REFLECTIVEHISTORY` `:90` · `REFLECTIVEKEY` `:99` · `REFLECTIVESEEN` `:111` ·
`REFLECTIVESTATE` `:120` · `REFLECTIVELATCH` `:152` · `REFLECTIVECONVERGE` `:169` · `REFLECTIVEDESCRIBE` `:296` ·
`REFLECTIVEOBJECT` `:323`.

Three helpers are unadvertised: `REFLECTIVEDEADLINE` (`:136`), `REFLECTIVEWINNER` (`:146`) and
`REFLECTIVEPINNED` (`:164`).

**Workings**

The file is a state machine over a remote object. `REFLECTIVEOBJECT` (`:323-432`) builds the local handle: an object
literal with `id`, `kind`, `parts`, `layout`, `options`, `settle`, `latch`, `phase`, `revision`, `lastresult` and the
`send` function the caller supplies (`:324-338`), seeded from `SEED` (`:339-341`), then given only the verbs its kind
admits. `REFLECTIVECAPS` (`:11-17`) is that admission table: `panel` and `pane` get ten verbs, `modalpanel` twelve
(adding `open`/`close`, `:419-428`), `modal` and `animation` six. Every verb begins with the same guard — a handle
whose `phase` is `'gone'` returns `{ phase: 'gone', sent: false }` and sends nothing (`:344`, `:355`, `:362`, `:371`,
`:378`, `:386`, `:408`, `:421`, `:425`).

`REFLECTIVESEND` (`:77-88`) is the one outbound path: it stamps `lastresult` as pending (`:34-44`), sends
`{ACTION, ID, KIND}` merged with the payload (`:79-82`), and on reply records the outcome and, when there is no error,
applies the reply onto the handle (`:62-75`) — phase, layout, options, content, context, settle, parts, children, and a
revision that increments only on `OK: true` when the reply carries none (`:72-73`).

`REFLECTIVECONVERGE` (`:169-294`) is the loop that makes a panel settle: measure, rank, apply, measure again. It runs
under three bounds — `BUDGET` rounds (default 5, `:3`), `GENERATIONS` retries (default 2, `:5`) and a deadline
(`REFLECTIVEDEADLINE` `:136-144`, `min(600, waittimeout - 250)`, floored at 0) — and stops with one of eight
verdicts from `judge` (`:209-220`):

```
ERROR                    the reply carried ERROR                              :211
INFEASIBLE               no winner in the measurement                        :212
UNPINNED                 a pinned layout lost to another                     :213
GUARDHELD                the latch says feasible, the measurement disagrees    :214
CYCLE                    this signature was already seen                     :215
EXHAUSTED:deadline       the deadline passed                                 :216
EXHAUSTED:round-budget   the round budget is spent                           :217
CONVERGED                same signature and same winner twice                 :218
```

`GUARDHELD` is the only verdict that retries: while `settle.generations < GENERATIONS` it clears the latch, the seen
list and the round counter and starts a new generation (`:243-251`). `stop` marks `converged` true for `CONVERGED`
and `UNPINNED` only (`:197`).

**Contract**

Nothing throws. The shape is a handle plus a settle record, and the settle record is the contract:

```
SETTLE  { rounds, generations, converged, reason, signature, available, history }   :121-129
history is capped at REFLECTIVEHISTORYCAP = 8 entries, oldest dropped               :93-95
phase   idle → settling → live | gone                                              :132, :200, :271
verbs   return a promise, or { phase: 'gone', sent: false } once gone               :344
```

`REFLECTIVEDESCRIBE` (`:296-321`) is the read-only snapshot and copies `parts.children` and `options` so a caller
cannot mutate the handle through the description (`:310`, `:313`).

**Arguments**

The latch-and-generation retry is the design choice (`:214`, `:243-251`). A layout that measured as feasible and then
measured as infeasible is ambiguous — the element may not have applied yet, or the ranking may be wrong — so instead
of accepting either answer the loop clears its memory and re-derives once, up to `GENERATIONS`. The alternative
would be to trust the second measurement, which turns a slow apply into a permanent wrong layout. The cost is a
bounded re-run per settle, and the reason string records that it happened.

### factory/motionvocabulary.js

**Surface**

Thirty advertised names in four kinds. Five frozen tables: `MOTIONKINDS` `:1` · `MOTIONCMDS` `:12` · `MOTIONCLOCKS`
`:21` · `MOTIONEASINGS` `:27` · `MOTIONDEFAULTS` `:33`. Three more frozen: `MOTIONDESUGARED` `:43` · `MOTIONNATIVE`
`:51` · `MOTIONCOMMANDSPEC` `:57`. One constant: `MOTIONDAYMILLIS` `:66`. The declared vocabulary is `MOTIONTYPES` `:98`: the four enum maps
(`KINDS`/`KINDVALUES`, `CMDS`/`CMDVALUES`, `CLOCKS`/`CLOCKVALUES`, `EASINGS`/`EASINGVALUES`), the unit enum `UNITS`
and `UNITVALUES` (`''`, `px`, `em`, `rem`, `%`, `s`, `ms`, `deg`, `rad`) and the declared field list `FIELDS`
(`kind`, `command`, `clock`, `easing`, `duration`, `cadence`, `distance`, `dwell`, `opacity`). The parser is
`PARSEMOTIONVALUE(SOURCE)` `:175`, with `PARSEMOTIONNUMBER(SOURCE)` beneath it. Sixteen functions: `MOTIONKIND` `:68` ·
`MOTIONCOMMAND` `:78` · `MOTIONROUTABLE` `:83` · `MOTIONACCUMULABLE` `:88` · `MOTIONMOD` `:93` · `MOTIONCLAMP` `:99` ·
`MOTIONNUMBER` `:105` · `MOTIONFORMAT` `:139` · `MOTIONSTEP` `:187` · `MOTIONFRAMEINDEX` `:193` · `MOTIONCLOCKREAD`
`:204` · `MOTIONDESUGAR` `:258`. Six timeline constructors: `ANIMATIONEASE` `:146` · `ANIMATIONLERP` `:157` ·
`ANIMATIONINTERPOLATE` `:167` · `ANIMATIONPHASE` `:179` · `ASTROUTE` `:212` · `ASTCMD` `:217` · `ASTSTATE` `:229` ·
`ASTSTART` `:237` · `ASTTIMELINE` `:246`.

Nothing is unadvertised: the thirty names are the whole file.

**Workings**

Two vocabularies that meet. **Kinds** are what an author names — `roll`, `spin`, `translate`, `dash`, `pulse`, `fade`,
`colour`, `frames` (`:2-9`) — and **commands** are what the renderer executes — `ROTATE`, `TRANSLATE`, `OPACITY`,
`DASH`, `FILL`, `FRAMES` (`:13-18`). `MOTIONDESUGARED` (`:43-49`) and `MOTIONNATIVE` (`:51-55`) split the eight kinds
five to three: a kind in the first set is expanded into commands, a kind in the second is handed to the renderer
whole.

`MOTIONCOMMANDSPEC` (`:57-64`) is the per-command contract: the fields it carries, whether it interpolates, whether it
accumulates, and the attribute it writes. `FILL` is the only non-interpolable, non-accumulable command (`:62`);
`FRAMES` interpolates nothing but accumulates (`:63`).

The numeric helpers are hand-written. `PARSEMOTIONNUMBER(SOURCE)` walks a string once, accepting one sign, one dot
and any number of digits, and returns `{ok: true, value: {value, unit}, error: null}` or a failure carrying reason,
path, expected and received; `PARSEMOTIONVALUE(SOURCE)` accepts a number or number+unit string (unit must be in
`MOTIONTYPES.UNITS`) or a motion value object whose members are `MOTIONTYPES.FIELDS` and whose enums are the four
value maps (`kind`, `command`, `clock`, `easing` must be declared values; `duration`, `cadence`, `distance`, `dwell`
are non-negative numbers or number+unit with a declared unit; `opacity` is a unitless number in `[0,1]`), returning
`{ok: true, value: <typed value>, error: null}` or `{ok: false, value: null, error: {reason, path, expected,
received}}`. `MOTIONNUMBER(VALUE)` keeps its old shape `{ VALUE, UNIT }` or `null` over the same number parser;
`MOTIONFORMAT` rounds to three decimals and re-attaches the unit. `MOTIONKIND` looks up `MOTIONKINDVALUES` by own
property, and `ANIMATIONEASE` looks up `MOTIONEASERFUNCTIONS` the same way (no string `===` chain);
`ANIMATIONLERP` (`:157-165`) interpolates only when both ends parse to the same unit — otherwise it steps at the
halfway point (`:161-163`). `ANIMATIONPHASE` (`:179-185`) wraps for a loop and clamps otherwise.

`MOTIONDESUGAR` (`:258-309`) is the composition: for a desugarable kind it builds two states — at time 0 and at
`duration` — of `ASTCMD` records, publishes a route for every interpolable command that appears in the final state
(`:296-302`), and returns an `ASTTIMELINE` on the `elapsed` clock (`:303-308`).

Two arithmetic details are worth the reader's attention. A `roll` converts distance to rotation by circumference:
`degrees = 360 × distance / (2πr)`, falling back to 360 when no radius is given (`:280-281`). A `dash` uses the same
circumference as its offset span and writes it negative (`:288-290`).

**Contract**

No throws. The refusals are `null` and the defaults are explicit:

```
MOTIONKIND(non-string or unknown)        → null            :69, :75
MOTIONCOMMAND(unknown)                   → null            :80
MOTIONNUMBER(unparseable)                → null            :107, :109, :133, :135
PARSEMOTIONVALUE(declared value)          → {ok:true, value, error:null}   :175
PARSEMOTIONVALUE(unknown kind)            → {ok:false, error:{reason:'ENUM', path:'kind', expected, received}}
PARSEMOTIONVALUE(malformed number member) → {ok:false, error:{reason:'KIND', path:<member>, expected, received}}
PARSEMOTIONVALUE(undeclared member)       → {ok:false, error:{reason:'UNDECLARED', path:<member>, expected, received}}
ANIMATIONEASE(unknown easing)            → null            :154
MOTIONDESUGAR(unknown or native kind)    → null            :260-261
ANIMATIONLERP(unit mismatch)             → the nearer end  :161-163
```

`MOTIONDEFAULTS` (`:33-41`) supplies every value a desugared timeline needs: `duration 1600`, `cadence 16`,
`distance 96`, `opacity '0.55'`, `easing 'ease-out'`, `loop true`, `dwell 240`. `fade` is the one kind that never
loops, whatever the property says (`:307`).

**Arguments**

The five/three split (`:43-55`) is the choice that keeps this file small: only the kinds that can be written as
command pairs are desugared here, and `pulse`, `colour` and `frames` are declared native and passed through, so the
renderer owns them. The alternative — desugar all eight — would need a command vocabulary wide enough to express a
colour cycle and a sprite sequence, and the renderer would then execute compound commands it does not have. The cost
is that `MOTIONDESUGAR` returns `null` for three of eight kinds (`:261`), and every caller must handle the native path
itself.

### factory/motionlanguage.js

**Surface**

Twenty-two advertised names, all one job — read a `motion` declaration and either refuse it with a path or return a
frozen timeline. Result constructors: `MOTIONFAIL` `:1` · `MOTIONPASS` `:5`. Scanners: `MOTIONISDIGIT` `:9` ·
`MOTIONSCAN` `:13` · `MOTIONREADHMSAT` `:26` · `MOTIONREADHMS` `:58` · `MOTIONREADOFFSET` `:65` · `MOTIONREADISO`
`:89` · `MOTIONREADSTAMP` `:120`. Field readers: `MOTIONREADORIGIN` `:138` · `MOTIONREADNUMERIC` `:145` ·
`MOTIONREADCMD` `:150` · `MOTIONREADROUTE` `:212` · `MOTIONREADSTATE` `:224` · `MOTIONREADSTART` `:271`. Passes over
the state list: `MOTIONABSOLUTETIMES` `:305` · `MOTIONEXPANDROUTES` `:333` · `MOTIONCHECKROUTES` `:354` ·
`MOTIONCHECKTARGETS` `:381` · `MOTIONFREEZEMOTION` `:397`. Plus `ASTNATIVEMOTION` `:405` and the entry point
`ANIMATIONCOMPILEMOTION` `:419`.

Nothing is unadvertised: the twenty-two names are the whole file.

**Workings**

The compiler is pure and total: `ANIMATIONCOMPILEMOTION` (`:419-465`) never throws and never half-accepts. Either the
motion declares a `kind` — native kinds pass through as `ASTNATIVEMOTION` (`:430-432`), the five desugarable ones go to
`MOTIONDESUGAR` (`:433-435`) — or it declares `states`, which are read, absolute-timed, route-expanded, route-checked
and target-checked in that order (`:437-457`).

Every reader returns `{ OK: false, PATH, DETAIL }` or `{ OK: true, VALUE }` and returns an inner failure **unchanged**,
so a bad field deep inside a state surfaces with the path that reached it (`:245`, `:255`, `:279`).

The parsers are hand-written character scans, not `Date.parse`. `MOTIONSCAN` (`:13-24`) reads digits with a minimum and
maximum count and reports how far it advanced. `MOTIONREADHMSAT` (`:26-56`) reads `HH:MM`, optional `:SS` and optional
`.mmm`, scaling the fraction by its digit count — one digit is hundredths, three are milliseconds (`:50`).
`MOTIONREADOFFSET` (`:65-87`) reads `Z` or `±HH:MM`; `MOTIONREADISO` (`:89-118`) composes year, month, day, `T`, time
and offset, requires the offset to end the string (`:111`), and builds the instant with `Date.UTC` (`:116`).
`MOTIONREADSTAMP` (`:120-136`) is the per-clock dispatch: `time` demands `HH:MM:SS`, `date` accepts `now` or ISO,
`elapsed` demands a finite non-negative number.

Two passes give the states their timeline. `MOTIONABSOLUTETIMES` (`:305-331`) converts a chain of `after` intervals
into absolute times by adding each to its predecessor (`:313`) and requires the sequence to increase strictly
(`:314`), with 2 to 512 states (`:306-307`). `MOTIONEXPANDROUTES` (`:333-352`) turns `interpolate: 'all'` into one
route per command that appears in **both** this state and the next (`:339-346`).

**Contract**

The refusal shape is the contract, and its `DETAIL` is written for a user:

```
{ OK: false, PATH: '<field path>', DETAIL: '<sentence>' }        :2
{ OK: true,  VALUE: <frozen AST record> }                        :6
```

The rule set is finite: exactly one of `at` and `after` per state (`:228-229`); `pose` must be an array (`:241`);
`interpolate` must be an array or the string `'all'` (`:251-252`); `every` only on accumulable commands (`:157`);
`OPACITY` within 0-1 (`:177`); `FRAMES` needs at least two svgs (`:192-194`); a route's command must exist in both
states with identical `target` and `origin` (`:365-373`); every declared `target` must be one of the SVG ids the
caller passes (`:390`). `DURATION` defaults to the last state's time and is raised to it if smaller (`:455-457`).

Two facts a reader should not have to discover by experiment. **`FRAMES` discards its declared offset**: the value is
validated (`:202-207`) and then `FRAMEINDEX * 0` is written instead (`:199`, `:209`), which is always zero, so an
author's `offset` has no effect. And **day-of-month is bounded but not validated against the month**: `31` is accepted
for any month (`:102-103`), so `2026-02-31T00:00:00Z` compiles to `2026-03-03T00:00:00Z` through `Date.UTC`.

**Arguments**

The failure-with-path shape (`:1-3`) is the choice. A compiler that threw would give a stack into the language rather
than into the declaration, and the author needs the declaration: `motion.states[2].pose[0]` says what to edit, a
stack frame does not. The rule is that an inner failure is returned, never wrapped (`:245-246`), so the path is the
deepest one that failed. The cost is that the first error hides the rest — a motion with three bad commands reports
one — which is the right trade for a declaration an author edits one field at a time.

### factory/asciidesign.js

The sheet language. A character grid is tokenised, walls partition it into regions, regions become pixel rects.
18 826 bytes, 531 lines, no `requires` key on its row (`js/bootloader.js:413-421`); its output is consumed by
`factory/blockcompilersascii.js`, which requires `asciiplan`, `asciiplace`, `asciiids` (`js/bootloader.js:431-432`).

**Surface**

Thirty names, grouped by the stage that reads them.

```
A  the alphabet
ASCIIWALLFAMILIES :7   ASCIIWALLS :17   ASCIIDEFAULTS :27

B  characters and cells
asciicharat :36   asciigrid :44   asciiiswall :62   asciiisword :67   asciihasalnum :73
asciiallidword :79   asciistriphash :84

C  tokens
asciitokens :90   asciinamematch :362

D  cell kinds
asciikindsof :146   asciikindof :158   asciiwallisblocked :165

E  frame, regions, partition
asciiframe :169   asciiregion :192   asciipartition :226   asciicontainsbox :252
asciidepths :257

F  rings and chains
asciiringof :270   asciichainof :287

G  grid to pixels
asciirectof :309

H  configuration and refusal
asciirules :328   asciifail :341   asciibounds :347

I  the plan
asciiplan :366

J  the plan consumed
asciibyid :491   asciiplace :497   asciiids :522
```

All thirty appear on the manifest row (`js/bootloader.js:415-420`); the file declares nothing it does not
advertise, and advertises nothing it does not declare. `ASCIIWALLFAMILIES` is read only to build `ASCIIWALLS`
(`:19-20`), which is why family identity does not survive into any test: `asciiiswall` tests the deduplicated union
(`:64`), 56 characters over five families (`:8`, `:9`, `:10`, `:12`, `:14`; `+` appears in both corner and junction
and is collapsed at `:21`).

**Workings**

*Data in:* `(TEXT, IDS, GIVENBOUNDS, GIVENRULES)` (`:366`). *Data out:* one plan object with thirteen keys —
`FRAME`, `GRIDWIDTH`, `GRIDHEIGHT`, `BOUNDS`, `RULES`, `TOKENS`, `CONTAINERS`, `EMPTYBOXES`, `UNLABELLED`,
`MISSING`, `DUPLICATES`, `PLACED`, `WANTED` (`:474-488`).

**Configuration.** `ASCIIDEFAULTS` is six frozen values, applied by `asciirules` unless the caller overrides one
(`:328-332`):

```
mincellwidth 8 (:28)   mincellheight 8 (:29)   maxcells 262144 (:30)
chainlimit 8 (:31)     rectify 'label' (:32)   requireclosed false (:33)
```

Three of the six are budgets: `maxcells` bounds the sheet (`:371`) and, separately, a single region (`:213`);
`chainlimit` bounds the ring walk (`:406`); the two minimum cell sizes are floors applied after scaling
(`:319-320`). `rectify` is read once (`:416`) and `requireclosed` once (`:398`).

**The accepted grammar.** A sheet's characters and rows mean exactly this much, and no more:

```
sheet    := row ('\n' row)*                        split at :46, CR dropped at :50
row      := character*                             right-padded with ' ' to the widest row (:54-58)
character:= label | wall | space                   classified at :158-163; off-grid is 'outside' (:159)
label    := '[' body ']' | word-run                bracketed scan :98-111, bare scan :124-141
body     := '#'? word+                             one leading '#' stripped (:102), then :79-82, :73-77
wall     := a character of ASCIIWALLS              union :17-25, membership test :62-65
word     := a-z A-Z 0-9 '_' '-' '.'                :67-71
```

Five rules govern what that grammar means in practice:

1. **A label is a position, not a box** (`:3-4`). Labels are tokenised first (`:94-122`) and their cells are
   recorded as `word` before any wall test runs (`:146-156`), so `[#nav-logo]` is a token named `nav-logo` and its
   `#` is interior, not wall (`:5`, `:102`).
2. **A bracketed label must look like an identifier**: all word characters and at least one alphanumeric
   (`:103`). Anything else is left to the bare-word scan, which applies the same two tests (`:135`) — so `[v2]`
   is a label and `[--]` is not.
3. **Bare words are labels too**, as maximal runs of word characters not already covered by a bracketed token
   (`:128-137`). The `COVERED` map (`:92`, `:106-109`) is what stops `nav-logo` inside `[#nav-logo]` from being
   found twice.
4. **A wall has no thickness, direction or family.** It is any character in `ASCIIWALLS` (`:62-65`); the frame is
   the min/max of every wall cell (`:178-183`), so decoration outside a box widens the frame and a sheet with one
   stray wall anywhere still has a frame.
5. **Nothing enforces a rectangle.** No scan checks that corners alternate or that a box closes; closure is
   discovered, not required, by the flood fill (`:206`, `:223`).

**How a plan is produced.** Eleven steps, in this order:

1. rules, then bounds, then the grid (`:367-369`) — so a malformed rule is reported before an empty sheet.
2. two guards on the sheet itself: non-empty (`:370`) and within `maxcells` (`:371-373`).
3. wanted ids filtered to non-empty scalars (`:374-376`); duplicates in `IDS` are harmless because matching is by
   name.
4. tokens (`:377`), their cell kinds (`:378`), the frame (`:379`).
5. partition: every unassigned non-wall cell seeds a flood fill; `REGIONOF` maps cell → region index (`:226-250`).
6. depths: for each region, the number of **closed** boxes that strictly contain it (`:257-268`) — O(n²) over
   regions, and the only place `DEPTH` is computed for a region.
7. per wanted id, first match wins (`:389`): a missing id becomes `MISSING` with `REASON: 'not-drawn'` (`:388`),
   a second drawing of the same id becomes `DUPLICATES` with its count (`:390`), and the first is the one placed.
8. the token's label rect and its container rect are both computed (`:394-396`); `CONTAINED` is simply "a closed
   container exists" (`:397`); `requireclosed` turns a false into `MISSING` with `REASON: 'unclosed'` (`:398-400`).
9. the chain (`:406`) sets `DEPTH = CHAIN.length - 1` (`:414`), and `RECT` is the container rect only when
   `rectify === 'container'` (`:416`).
10. boxes accumulate across all tokens, keyed by their four-cell box, indexed in first-appearance order
    (`:422-442`); `EMPTYBOXES` then lists the closed regions no chain ever reached (`:450-462`), and `UNLABELLED`
    the tokens no wanted id matched (`:463-473`).
11. `PLACED` is `TOKENS.length` and `WANTED` is the filtered id count (`:486-487`), so a plan may return
    `PLACED < WANTED` and still be a success.

Three consequences a reader of the output needs:

- **The chain is innermost-first.** `asciichainof` fills the region containing the label, emits it, marks its ring
  passable, and refills (`:292-304`); `CHAIN[0]` is therefore the box around the label and the last element is the
  outermost closed box. `CONTAINER` is re-derived from `CHAIN[0]` (`:446-448`), which means the value written at
  `:412` never survives — and the two are different index spaces: `:412` carries a region index, `:448` a container
  index into `CONTAINERS` (`:429`).
- **`asciirectof` scales against a span it measures inconsistently.** Width is inclusive, `CELL.RIGHT -
  CELL.LEFT + 1` (`:315`), while the frame span it is divided by is not, `FRAME.RIGHT - FRAME.LEFT` (`:310-311`).
  A cell spanning the whole frame therefore rounds wider than `AVAILW`, and is pulled back inside by the clamp
  (`:321-322`) rather than by the arithmetic. Minimum sizes are applied before the clamp (`:319-320`).
- **Placement is total.** `asciiplace` copies each object and overwrites only geometry keys (`:502-518`); an object
  whose id is absent gets `PLACED: false` and no `X`/`Y`/`WIDTH`/`HEIGHT` at all (`:504-507`). `ID` and `id` are
  both accepted (`:500`), and the lookup retries with one `#` stripped (`:501`), so `'#nav'` and `'nav'` are the
  same request.

Single-sentence algorithm summaries for the rest: `asciicharat` (`:36-42`) reads a cell and returns `''` off-grid
rather than `undefined`; `asciigrid` (`:44-60`) splits, strips one trailing `\r`, and pads rows to a rectangle;
`asciisword`/`asciihasalnum`/`asciiallidword` (`:67-82`) are the three character predicates the token scans use, all
returning `false` for a non-string; `asciistriphash` (`:84-88`) removes at most one leading `#`; `asciikindsof`
(`:146-156`) writes `word` over every cell of every token span; `asciikindof` (`:158-163`) answers `outside`,
`word`, `wall` or `space`; `asciiwallisblocked` (`:165-167`) is that predicate, narrowed; `asciiframe` (`:169-190`)
is the wall bounding box or `null`; `asciiregion` (`:192-224`) is a breadth-first fill with an optional passable
override and a leak flag; `asciicontainsbox` (`:252-255`) is strict containment, including the cell-count test;
`asciiringof` (`:270-285`) is the neighbour ring a fill does not own; `asciirectof` (`:309-326`) is the grid→pixel
map; `asciirules` (`:328-339`) and `asciibounds` (`:347-360`) are the two configuration appliers;
`asciinamematch` (`:362-364`) is id equality after one strip on both sides; `asciibyid` (`:491-495`) is the id→token
map `asciiplace` reads; `asciiids` (`:522-531`) is the order-preserving distinct-id list.

*State read and written:* none. Every function takes its data as arguments and returns a new object; there is no
module-level mutable binding in the file — the three module-level bindings are frozen (`:7`, `:27`) or derived once
at load (`:17-25`). `asciidepths` mutates the region objects `asciipartition` made (`:265`), and `asciiplan` mutates
its own `TOKENS` entries after building `BOXES` (`:403-404`, `:444-449`), but both objects were created in the same
call.

**Contract**

*Preconditions.* `TEXT` is a string; a non-string or empty one yields a zero-size grid (`:45`) and is refused at
`:370`. At least one wall character must be drawn (`:380`). The grid must satisfy `WIDTH * HEIGHT <= maxcells`
(`:371`). Bounds must be non-degenerate (`:358`), and a `right`/`bottom` pair that is exactly `0`/`0` — with any
`left`/`top` — is replaced by `0,0,1024,768` (`:355-357`), which silently discards a caller's `left`/`top`.
Rules must be positive and `rectify` must be one of two strings (`:333-337`). `IDS` may be anything: non-array
becomes `[]` and each entry is filtered by `String(ID).length > 0` (`:374-376`).

*Postconditions.* The returned object always carries the thirteen keys, even when nothing placed (`:474-488`).
`TOKENS.length === PLACED` and `0 <= PLACED <= WANTED` (`:486-487`); every token has `CELL`, `RECT`, `LABELRECT`
and `CONTAINER` (`:407-420`); `CONTAINER` is `null` or an index present in `CONTAINERS` (`:448`); `DUPLICATES` is
non-empty only for ids drawn more than once (`:390`, and the count is the number of drawings, not of placements).
No postcondition relates `PLACED` to `WANTED`: the plan is returned with both numbers and no verdict.

*Refusals.* The file has one error constructor, `asciifail` (`:341-345`), which **returns** an `Error` rather than
throwing it — `'[ASCII] ' + CODE + ': ' + DETAIL` (`:342`) with `.diagnostic = { KIND: 'ascii-' + CODE.toLowerCase(),
CODE, DETAIL }` (`:343`). Eight sites throw it:

```
:213  asciifail('REGION_TOO_LARGE', 'a region exceeded ' + RULES.maxcells + ' cells')
:333  asciifail('RULES_INVALID', 'maxcells must be positive')
:334  asciifail('RULES_INVALID', 'mincell sizes must be positive')
:336  asciifail('RULES_INVALID', 'rectify must be "label" or "container"')
:358  asciifail('BOUNDS_INVALID', 'right/bottom must exceed left/top')
:370  asciifail('DESIGN_EMPTY', 'the design is empty')
:372  asciifail('DESIGN_TOO_LARGE', GRID.WIDTH + 'x' + GRID.HEIGHT + ' exceeds ' + RULES.maxcells + ' cells')
:380  asciifail('DESIGN_FRAMELESS', 'the design carries no wall character')
```

`:213` cannot fire on the path `asciiplan` takes: `:371` has already refused a grid whose cell count exceeds the
same budget, and a region is a subset of the grid. It is reachable only when `asciiregion` is called directly —
which the manifest allows, since it is published (`js/bootloader.js:417`).

*The soft refusal path.* A sheet that breaks no precondition is never rejected for its content. An id that is not
drawn, drawn twice, or drawn unclosed produces a `MISSING` or `DUPLICATES` record and the plan is returned
(`:388-390`, `:398-400`); a label drawn but not asked for is `UNLABELLED` (`:463-473`); a box with no label in it is
`EMPTYBOXES` (`:450-462`); an object not in the plan is `PLACED: false` (`:504-507`). This is the language's refusal
path: it refuses to *fail* on a drawing it cannot fully account for, and reports the accounting instead.

**Arguments**

The choice is **a label marks a position, a box marks the container, and which rect a token reports is a rule, not
a fact.** The header states the first half explicitly — "A LABEL is a delimited token … and marks a POSITION. The
box around it marks a CONTAINER; many labels legitimately share one container" (`:3-4`) — and `rectify` makes the
second half a decision with a default: `'label'` (`:32`), validated to `'label'` or `'container'` (`:335-337`), and
consulted once, at the point where `RECT` is chosen (`:416`), while `LABELRECT` and `CONTAINERRECT` are both kept
either way (`:417-418`). The alternative refused is the one that looks simpler: always report the enclosing box, so
that a token's rect *is* its container. That version makes an unboxed label unplaceable — `CONTAINER` is `null`
whenever no closed region exists (`:395-396`), and `requireclosed` is off by default (`:33`), so a sheet may carry
a bare word with no box — and it throws away the label's own measured span, which is the only thing that
knows where the text actually sits. Keeping both rects and choosing at `:416` costs two calls to `asciirectof` per
token (`:394-396`) and buys a plan in which the box and the mark are independently addressable.

A second choice is recorded in the same header and enforced structurally: **no regular expressions** (`:2`). Every
scan is `charAt`/`slice` with an explicit index (`:97-120`, `:127-140`), and `asciiisword` is a character-range test
(`:69-70`) rather than a class. The alternative — a token regex over each row — would have been shorter and is
refused tree-wide (P-10, decision 13).

---

### factory/asciirelate.js

The relation vocabulary. It takes an `asciiplan` plan and returns the relations the drawing expresses — row bands,
gaps, widths, containment, alignment, centring — with positions demoted to a by-product. 9 153 bytes, 273 lines,
one requirement (`js/bootloader.js:423`), seventeen published names (`:425-427`).

**Surface**

```
A  configuration
RELDEFAULTS :5   relrules :13

B  the node
relnode :21

C  lookup into the plan
relboxindex :34   relcontainerof :88

D  order and bands
relordered :54   relbands :61   relbandfacts :145

E  measures
relgap :74   relwidth :80   relsamewidth :84   relcentre :93   relfraction :97

F  the parent box
relparent :42

G  neighbours
relneighbours :110

H  per-container facts
relcontainers :176

I  composition
relrelate :210
```

The row's one requirement is transitive, not a call: the file never mentions `asciitokens`, which it declares
(`js/bootloader.js:423`) — it reads the tokens `asciiplan` built with it (`:212`, `:217`, `:268`).

**Workings**

*Data in:* a plan (`asciiplan`'s return) and optional rules. *Data out:* five keys — `RULES`, `ORDER`, `BANDS`,
`EDGES`, `CONTAINERS` (`:266-272`), where `EDGES` is one twenty-six-field record per node (`:236-264`) and
`CONTAINERS` one fifteen-field record per box (`:188-206`).

**Configuration.** `RELDEFAULTS` is five values, applied by `relrules` unless the caller overrides one (`:13-19`):

```
adjacentgap 2 (:6)   tolwidth 1 (:7)   tolcenter 1 (:8)   minband 2 (:9)   topoverlap 0.5 (:10)
```

Three are read — `adjacentgap` at `:249-250`, `tolwidth` at `:85`, `:160`, `:234` and `tolcenter` at `:204`, `:263`
— and two are not, which the Contract records.

`relrelate` composes the other sixteen names in a fixed order (`:211-271`):

```
relrules        five defaults, caller wins                         :13-19
relordered      TOKENS → nodes, sorted by ROW then COL             :54-58, and relnode :21-32
relbands        nodes → maximal runs of equal ROW                  :61-72
relbandfacts    band → COUNT, GAPS, EQUALSPACING, EQUALWIDTHS, SPAN :145-174
EDGES           node → container, neighbours, band, siblings,
                parent, alignment peers, fractions                 :216-265
relcontainers   box → children, rows, bands, sizes, centre,
                centred labels                                     :176-208
```

Each relation, in one sentence:

- `relnode` (`:21-32`) projects a plan token onto the eight fields the relations need — it reads `CELL` and keeps
  `ID`, `ROW`, `COL`, `ENDCOL`, `WIDTH`, `CONTAINER`, `DEPTH`, `CHAIN` — and therefore carries neither of the
  token's two rects nor its cell count.
- `relboxindex` (`:34-40`) identifies a box by exact equality of all four cell edges against `PLAN.CONTAINERS`,
  `null` when no container has those edges.
- `relcontainerof` (`:88-91`) is the same lookup by `INDEX`.
- `relordered` (`:54-58`) is the total order: row-major, `ROW` then `COL`.
- `relbands` (`:61-72`) groups **consecutive** nodes with equal `ROW` — bands are a property of the ordering, so
  they must be computed after it.
- `relgap` (`:74-78`) is the number of columns between two nodes on a row, and **`-1` when their column ranges
  overlap** (`:77`) — so a negative gap means overlap, never a negative distance, and an overlapping pair satisfies
  the adjacency test at `:249-250` rather than failing it.
- `relwidth` (`:80-82`) is the inclusive column span; `relsamewidth` (`:84-86`) is equality within `tolwidth`.
- `relcentre` (`:93-95`) is the midpoint of a column range and may be fractional.
- `relfraction` (`:97-108`) expresses a node inside a container as four fractions rounded to three decimals
  (`:103-106`); `h` is always `1 / H` because a node is exactly one grid row tall (`:106`).
- `relparent` (`:42-52`) walks one ring out — `CHAIN[1]` (`:44`) — returns its box index, its cell, and the node's
  fraction *in that box's frame* (`:47-51`), and returns the triple of nulls when the chain is shorter than two
  (`:43`), which is what makes `PARENTBOX`/`PARENTFRACTION` null for a top-level label.
- `relneighbours` (`:110-143`) picks the nearest left/right on the same row by column order (`:116-123`) and the
  nearest above/below **in the same container only** (`:128`), then the four gaps (`:136-142`).
- `relbandfacts` (`:145-174`) reports a band's count, the gaps between consecutive members, whether the spacing is
  even within a hard-coded ±1 (`:155-157`), whether the widths are equal within `tolwidth` (`:159-161`), and the
  span from first `COL` to last `ENDCOL` (`:169-172`).
- `relcontainers` (`:176-208`) reports per box: depth, cell, rect, cell count, width and height in cells, **direct**
  children only (`:178`), the distinct rows they occupy (`:179-182`), the bands re-derived over those children
  (`:184`), widest and narrowest child widths (`:185-187`), the box centre, and the children centred within
  `tolcenter` (`:203-205`).

*State read and written:* none beyond the plan it is given. The one write into an input object is `NODE.ORDER` on
nodes `relordered` created itself (`:215`), immediately before the edges are built from that order (`:238`).

**Contract**

*Preconditions.* `PLAN` is `asciiplan`'s return: `relnode` reads `TOKEN.CELL.TOP`, `.LEFT`, `.RIGHT`
(`:24-27`), and `relparent` reads `TOKEN.CHAIN` (`:43-44`). A plan missing `CELL` would fail as a `TypeError` in
`relnode` — there is no guard, and nothing in the file states or tests the shape. `PLAN.CONTAINERS` must carry
`CELL` and `RECT` for `relcontainers` (`:191-192`). `GIVENRULES` is optional and any subset is honoured
(`:15-17`).

*Postconditions.* `ORDER` is a permutation of the token ids in reading order (`:268`); `EDGES[i].ORDER === i`
(`:215`, `:238`); `BANDS` partition `EDGES` by `ROW` because both are derived from the same ordered node list
(`:213`); every `NEXT`/`PREV`/`ABOVE`/`BELOW`/`PARENTBOX` is `null` or an id/index that exists (`:245-252`,
`:259`); `FRACTION` is `null` exactly when the container lookup returned `null` (`:98`, `:261`).

*Refusals.* The file contains **no `throw` and no message literal**. Its whole refusal vocabulary is `null` and
`false`: `null` for a box that is not in the plan (`:39`), a container index that is not found (`:90`), a parent
that does not exist (`:43`), a fraction with no container or a degenerate one (`:98`, `:101`), and each of the four
neighbours and their gaps (`:138-141`); `false` for `BANDEQUALSPACING` when there is no band or one member
(`:244`, `:155`), and for `CENTREDINCONTAINER` with no container (`:262`). A caller therefore cannot distinguish
"not adjacent" from "not computed" except by checking the id field for `null` first — which is why the gap fields
travel beside the id fields rather than instead of them.

Two defaults are written and never read: `minband` (`:9`) and `topoverlap` (`:10`) are copied by `relrules`
(`:15-17`) and appear nowhere else in the file. The three that are read are `adjacentgap` (`:249-250`), `tolwidth`
(`:85`, `:160`, `:234`) and `tolcenter` (`:204`, `:263`). No band is ever rejected for being too small, and no
overlap fraction is ever computed.

**Arguments**

The choice is **return the relations, make positions a by-product** — stated in the header ("Positions are a
by-product; the deliverable is the relation graph", `:2`) and visible in the shape of the result: `relrelate`'s five
top-level keys contain no geometry (`:266-272`), and where geometry does appear it is fractional and relative to a
container (`:102-107`, `:261`) or carried inside a container record (`:192`). The alternative refused is the
obvious one: return a placement map — id → rect — and let the consumer derive the relations it wants. That version
cannot express the facts this file exists to publish, because they are not per-object: `BANDCOUNT`,
`BANDEQUALSPACING` and `EQUALSPACING` are properties of a set of nodes (`:165-173`, `:243-244`), and
`ALIGNLEFTWITH`/`ALIGNRIGHTWITH`/`SAMEWIDTHAS` are pairwise, computed by comparing a node to every sibling
(`:227-235`). A placement map would push that O(n²) comparison into every consumer, and each would implement it
slightly differently.

The second recorded choice is **tolerance in place of equality.** Five predicates compare against a configured
bound rather than `===`: `relsamewidth` (`:85`), `relbandfacts`' equal-widths (`:160`), `CENTREDINCONTAINER`
(`:263`), `CENTREDLABELS` (`:204`), and both adjacency tests (`:249-250`); the defaults are all non-zero (`:6-8`).
The two alignment relations stay exact (`OTHER.COL === NODE.COL`, `:228`, `:231`), so the vocabulary is split:
alignment is column identity, while size and centring are tolerance. An exact-equality version of the five is what
those `<=` comparisons refuse: with `tolwidth: 0` a band whose labels differ by one cell reports neither
`EQUALWIDTHS` (`:159-161`) nor any `SAMEWIDTHAS` peer (`:233-235`), and with `tolcenter: 0` a label one column off
the box centre reports `CENTREDINCONTAINER: false` (`:262-263`) and drops out of `CENTREDLABELS` (`:203-205`). The
cost is visible in `relbandfacts`: spacing tolerance is a hard-coded ±1 (`:156`) while width tolerance is
configurable (`:160`), so the two "equal" claims about one band are not tunable by the same rule.
