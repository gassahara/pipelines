# SYSTEM-MAP — the 75 manifest entries, one per row

`js/bootloader.js` holds one array, `pipelinesmanifest` (`:1-467`), and the boot is nothing but a walk over it.
Every loadable script in this tree is a row there; nothing loads that is not in it, and everything in it must define
what it claims. This file is that array as a table, with the one column the array does not have: which DEV document
covers the row. If you are looking for a file and it is not in §2, it is in §5.

## 1 HOW TO READ THIS MAP

Six columns, each taken from the row itself:

- **`src`** — the manifest string verbatim, subdirectory included. It is relative to `js/`: `pipelinesbase = "js/"`
  (`js/bootloader.js:571`) and the loader builds the URL as `s.src = pipelinesbase + entry.src` (`:576`). So
  `factory/parser.js` is `js/factory/parser.js` on disk.
- **`layer`** — one of the eight names in §3. Assigned by what the file does, not by where it sits: `js/evalstack.js`
  is DOMAINS although it lives at the root beside `verbosity.js`, which is KERNEL.
- **`publishes (count)`** — the length of the row's `provides` array: how many globals the script must define for
  `checkexistence` to pass (`:476-478`). A count, not a list; the list belongs to the row's section in its DEV document.
- **`requires`** — the row's `requires` array verbatim. `—` means the key is absent (61 rows) or present and empty
  (`factory/reflectiveobject.js`, `:351`); `checkrequirements` reads both as `[]` (`:514`).
- **`owner/types`** — filled only on the six rows carrying an `owner` key: the actor name `checkregistration` will
  query, and how many entry types the row declares, with the `types` array's lines. `—` means neither key exists, so
  no per-type registration is checked for that row (`:483`).
- **`documented in`** — exactly one DEV document, fixed by the layer: the document that has, or will have, a section
  for this row's file. The mapping is one-to-one in both directions (§3). **Today 25 of the 74 rows have their
  section** — the 8 kernel, 4 language, 8 declaration and 5 compiler rows. The other **49** belong to
  `DEV-ACTORS-CORE.md` (8), `DEV-ACTORS-RENDER.md` (16), `DEV-DOMAINS.md` (14) and `DEV-TRANSDUCERS.md` (11), none of
  which is written; `README.md` §State says so as well.

`—` always means "this key is absent from the entry", never "unknown". A row may publish nothing: three do, and those
cells carry the array's line (`:158`, `:204`, `:225`) rather than a bare zero.

Row order is manifest order, so the table is also the load order. `runpipelineboot` walks the array with one index
(`:554-556`), and `checkrequirements` accumulates `PROVIDED` in that same order (`:523`) — so a `requires` name must be
published by an *earlier* row, or be a host global, or the boot fails.

Seven keys appear in the array; the table carries all but one. `src`, `provides`, `requires`, `owner`, `types` are
cells; `source:` is §4's subject; `exemptFromL1L2` is set on exactly one row, `actors/dbactor.js` (`:115`), and no
check in `js/bootloader.js:469-595` reads it.

## 2 THE MAP

76 rows, in manifest order, one per entry. Sources: `js/bootloader.js:1-467` (the rows), `:469-526` (the checks).

| src | layer | publishes (count) | requires | owner/types | documented in |
| --- | --- | --- | --- | --- | --- |
| `factory/mailboxconfig.js` | KERNEL | 4 | — | — | `DEV-KERNEL.md` |
| `factory/contract.js` | KERNEL | 1 | — | — | `DEV-KERNEL.md` |
| `factory/tokenscanner.js` | LANGUAGE | 2 | — | — | `DEV-LANGUAGE.md` |
| `factory/parser.js` | LANGUAGE | 2 | — | — | `DEV-LANGUAGE.md` |
| `factory/fnblock.js` | LANGUAGE | 9 | — | — | `DEV-LANGUAGE.md` |
| `factory/domqueryconstants.js` | DOMAINS | 3 | — | — | `DEV-DOMAINS.md` |
| `factory/theory.js` | DECLARATION | 7 | — | — | `DEV-DECLARATION.md` |
| `messagetypes.js` | DOMAINS | 16 | — | — | `DEV-DOMAINS.md` |
| `verbosity.js` | KERNEL | 9 | — | — | `DEV-KERNEL.md` |
| `functorial/maybe.js` | KERNEL | 5 | — | — | `DEV-KERNEL.md` |
| `evalstack.js` | DOMAINS | 11 | — | — | `DEV-DOMAINS.md` |
| `factory/colorutils.js` | DOMAINS | 4 | — | — | `DEV-DOMAINS.md` |
| `factory/legibilityprofile.js` | DOMAINS | 11 | — | — | `DEV-DOMAINS.md` |
| `factory/closureconsolidator.js` | KERNEL | 1 | — | — | `DEV-KERNEL.md` |
| `actors/actorcore.js` | ACTORS-CORE | 78 | — | — | `DEV-ACTORS-CORE.md` |
| `messageregistry.js` | DOMAINS | 3 | — | — | `DEV-DOMAINS.md` |
| `factory/layoutdirectives.js` | DOMAINS | 1 | — | — | `DEV-DOMAINS.md` |
| `fundamental/domref.js` | TRANSDUCERS | 4 | — | — | `DEV-TRANSDUCERS.md` |
| `typesystem.js` | LANGUAGE | 18 | — | — | `DEV-LANGUAGE.md` |
| `factory/stylizerutilities.js` | DOMAINS | 1 | — | — | `DEV-DOMAINS.md` |
| `debugformatter.js` | KERNEL | 1 | — | — | `DEV-KERNEL.md` |
| `utils.js` | KERNEL | 11 | — | — | `DEV-KERNEL.md` |
| `factory/writertransformers.js` | KERNEL | 14 | — | — | `DEV-KERNEL.md` |
| `actors/dbactor.js` | ACTORS-CORE | 13 | — | — | `DEV-ACTORS-CORE.md` |
| `actors/mailactor.js` | ACTORS-CORE | 10 | — | — | `DEV-ACTORS-CORE.md` |
| `actors/worldmapactor.js` | ACTORS-CORE | 11 | — | WORLDMAPACTOR · 5 types, the `types` array on `:126` | `DEV-ACTORS-CORE.md` |
| `actors/apiactor.js` | ACTORS-CORE | 8 | — | APIACTOR · 2 types, `:131` | `DEV-ACTORS-CORE.md` |
| `actors/debugactor.js` | ACTORS-CORE | 9 | — | DEBUGACTOR · 6 types, `:136` | `DEV-ACTORS-CORE.md` |
| `actors/executionactor.js` | ACTORS-CORE | 24 | — | EXECUTIONACTOR · 16 types, `:147-149` | `DEV-ACTORS-CORE.md` |
| `actors/renderactorprimitives.js` | ACTORS-RENDER | 3 | — | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorevents.js` | ACTORS-RENDER | 0 (:156) | — | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorstyle.js` | ACTORS-RENDER | 1 | — | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorcorrections.js` | ACTORS-RENDER | 12 | — | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorhandlerqueries.js` | ACTORS-RENDER | 8 | messagetype, stringtype, numbertype, booleantype, objecttype, arraytype, anytype, optionaltype, REGISTERMESSAGETYPE, REGISTERACTORMESSAGE | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorhandleranimation.js` | ACTORS-RENDER | 23 | messagetype, stringtype, numbertype, objecttype, anytype, optionaltype, REGISTERMESSAGETYPE, REGISTERACTORMESSAGE | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorhandlersetters.js` | ACTORS-RENDER | 1 | — | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorhandlerlayout.js` | ACTORS-RENDER | 14 | messagetype, stringtype, numbertype, booleantype, objecttype, arraytype, anytype, optionaltype, REGISTERMESSAGETYPE, REGISTERACTORMESSAGE | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorhandlertheme.js` | ACTORS-RENDER | 0 (:202) | — | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorlegibility.js` | ACTORS-RENDER | 45 | messagetype, stringtype, numbertype, booleantype, objecttype, anytype, optionaltype, REGISTERMESSAGETYPE, REGISTERACTORMESSAGE | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorhandlerio.js` | ACTORS-RENDER | 0 (:223) | — | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorhandlercanonical.js` | ACTORS-RENDER | 4 | — | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactorrelayout.js` | ACTORS-RENDER | 13 | — | — | `DEV-ACTORS-RENDER.md` |
| `actors/renderactor.js` | ACTORS-RENDER | 32 | — | RENDERACTOR · 73 types, 72 distinct, `:251-270` (`GETLAYOUT` at `:255` and `:269`) | `DEV-ACTORS-RENDER.md` |
| `frameworkblocks.js` | TRANSDUCERS | 9 | — | — | `DEV-TRANSDUCERS.md` |
| `nodes/txnode.js` | TRANSDUCERS | 15 | — | — | `DEV-TRANSDUCERS.md` |
| `nodes/txcanonical.js` | TRANSDUCERS | 16 | — | — | `DEV-TRANSDUCERS.md` |
| `nodes/txdetect.js` | TRANSDUCERS | 8 | — | — | `DEV-TRANSDUCERS.md` |
| `nodes/txentry.js` | TRANSDUCERS | 24 | — | — | `DEV-TRANSDUCERS.md` |
| `nodes/txtransformset.js` | TRANSDUCERS | 5 | — | — | `DEV-TRANSDUCERS.md` |
| `blocks/txblocks.js` | TRANSDUCERS | 26 | — | — | `DEV-TRANSDUCERS.md` |
| `nodes/txconvert.js` | TRANSDUCERS | 5 | — | — | `DEV-TRANSDUCERS.md` |
| `nodes/txprojection.js` | TRANSDUCERS | 17 | — | — | `DEV-TRANSDUCERS.md` |
| `blocks/ruleblocks.js` | TRANSDUCERS | 7 | — | — | `DEV-TRANSDUCERS.md` |
| `factory/pipelinecompilers.js` | DECLARATION | 13 | — | — | `DEV-DECLARATION.md` |
| `factory/blockcompilers.js` | DECLARATION | 2 | — | — | `DEV-DECLARATION.md` |
| `factory/blockcompilersblocks.js` | DECLARATION | 2 | — | — | `DEV-DECLARATION.md` |
| `factory/blockcompilerstheory.js` | DECLARATION | 5 | — | — | `DEV-DECLARATION.md` |
| `factory/pipelineorchestration.js` | DECLARATION | 12 | — | — | `DEV-DECLARATION.md` |
| `factory/pipelinediagnostics.js` | DECLARATION | 3 | — | — | `DEV-DECLARATION.md` |
| `factory/blockcompiler.js` | DECLARATION | 10 | — | — | `DEV-DECLARATION.md` |
| `factory/blockcompilerstriggers.js` | COMPILERS | 11 | registerblockcompilerextension | — | `DEV-COMPILERS.md` |
| `factory/panelheuristics.js` | DOMAINS | 32 | — | — | `DEV-DOMAINS.md` |
| `actors/renderactorhandlerpanelmeasure.js` | ACTORS-RENDER | 8 | — | — | `DEV-ACTORS-RENDER.md` |
| `factory/reflectiveobject.js` | DOMAINS | 20 | — | — | `DEV-DOMAINS.md` |
| `factory/blockcompilerscontainers.js` | COMPILERS | 17 | registerblockcompilerextension, REFLECTIVEOBJECT, PANELDECIDE, PANELCANONICAL, PANELORDER | — | `DEV-COMPILERS.md` |
| `factory/motionvocabulary.js` | DOMAINS | 30 | — | — | `DEV-DOMAINS.md` |
| `factory/blockvocabulary.js` | DOMAINS | 3 | DOMQUERYCOMMANDS, LAYOUTRULEDEFAULTS, LAYOUTRELATIONS, LAYOUTRECTKEYS, TRIGGERBLOCKKINDS, TRIGGERELEMENTEVENTS, TRIGGERWINDOWEVENTS, TRIGGEREVENTALIASES, MOTIONKINDS, MOTIONCMDS, MOTIONCLOCKS, MOTIONEASINGS, MOTIONDEFAULTS, MOTIONCOMMANDSPEC | — | `DEV-DOMAINS.md` |
| `factory/motionlanguage.js` | DOMAINS | 22 | MOTIONCLOCKS, MOTIONEASINGS, MOTIONCMDS, MOTIONKINDS, MOTIONDEFAULTS, MOTIONDESUGAR, MOTIONNATIVE, MOTIONROUTABLE, MOTIONACCUMULABLE, MOTIONKIND, MOTIONCOMMAND, ASTTIMELINE, ASTSTATE, ASTCMD, ASTROUTE, ASTSTART | — | `DEV-DOMAINS.md` |
| `factory/blockcompilersanimation.js` | COMPILERS | 17 | registerblockcompilerextension, CONTAINERRESOLVEPROPERTY, wrapblockresult, wrapcompiledfn, RENDERACTORNAMES, mailboxresolve, sendandawait, ANIMATIONCOMPILEMOTION, MOTIONDEFAULTS | — | `DEV-COMPILERS.md` |
| `factory/blockcompilerslegibility.js` | COMPILERS | 7 | registerblockcompilerextension | — | `DEV-COMPILERS.md` |
| `factory/blockcompilerslayout.js` | COMPILERS | 8 | registerblockcompilerextension, CONTAINERRESOLVEPROPERTY | — | `DEV-COMPILERS.md` |
| `factory/asciidesign.js` | DOMAINS | 30 | — | — | `DEV-DOMAINS.md` |
| `factory/asciirelate.js` | DOMAINS | 17 | asciitokens | — | `DEV-DOMAINS.md` |
| `factory/blockcompilersascii.js` | COMPILERS | 8 | registerblockcompilerextension, CONTAINERRESOLVEPROPERTY, wrapblockresult, RENDERACTORNAMES, mailboxresolve, asciiplan, asciiplace, asciiids, relrelate | — | `DEV-COMPILERS.md` |
| `actors/renderactorhandlercontainers.js` | ACTORS-RENDER | 6 | messagetype, stringtype, objecttype, arraytype, booleantype, anytype, optionaltype, replyonlytype, REGISTERMESSAGETYPE, REGISTERACTORMESSAGE | — | `DEV-ACTORS-RENDER.md` |
| `actors/hypervisoractor.js` | ACTORS-CORE | 25 | — | HYPERVISORACTOR · 21 types, `:458-466` | `DEV-ACTORS-CORE.md` |

## 3 THE LAYERS

Eight names, one document each, one row of the table each. The counts are the table's rows, not estimates:

- **KERNEL — 8** · boot configuration and the mailbox handoff (`factory/mailboxconfig.js`, `factory/contract.js`),
  logging (`verbosity.js`, `debugformatter.js`), the property/HTML utilities (`utils.js`), the writer transform set
  (`factory/writertransformers.js`), and two small helpers with no caller in the manifest (`functorial/maybe.js`,
  `factory/closureconsolidator.js`). → `DEV-KERNEL.md`
- **LANGUAGE — 4** · `factory/tokenscanner.js`, `factory/parser.js`, `typesystem.js`, `factory/fnblock.js`: source text
  in, validated function blocks out. → `DEV-LANGUAGE.md`
- **DECLARATION — 8** · the compiler host `factory/blockcompiler.js` (`:322`), the six files concatenated into it (§4),
  and `factory/theory.js`, which is not. Blocks in, declared pipeline out. → `DEV-DECLARATION.md`
- **COMPILERS — 6** · the six extensions that register themselves on the host — every one of the six names
  `registerblockcompilerextension` in its `requires` (`:337`, `:360`, `:391`, `:402`, `:408`, `:430`). → `DEV-COMPILERS.md`
- **ACTORS-CORE — 8** · `actors/actorcore.js` (78 names, the largest row) plus the seven actors; six of the eight
  declare `owner`+`types`. → `DEV-ACTORS-CORE.md`
- **ACTORS-RENDER — 16** · `actors/renderactor.js` and the fifteen `renderactor*` handler files; fourteen of the
  fifteen are concatenation members, one is not (§4). → `DEV-ACTORS-RENDER.md`
- **DOMAINS — 15** · the vocabulary files: colour, legibility, panels, motion, block vocabulary, ASCII, layout directives, styling, message types and registry, the eval stack, the reflective object. → `DEV-DOMAINS.md`
- **TRANSDUCERS — 11** · the `tx*` node and format layer, plus `frameworkblocks.js`, `blocks/ruleblocks.js` and
  `fundamental/domref.js`. → `DEV-TRANSDUCERS.md`

The sum, written as the table counts it:

```
KERNEL 8 + LANGUAGE 4 + DECLARATION 8 + COMPILERS 6 = 26
ACTORS-CORE 8 + ACTORS-RENDER 16 = 24
DOMAINS 15 + TRANSDUCERS 11 = 26

8 + 4 + 8 + 6 + 8 + 16 + 15 + 11 = 76
```

Eight addends, eight names, eight documents. The upstream analysis numbers the kernel `L0+L7+L8`
(`ANALYSIS_documentation-system-r2.md:64`) and splits actors into `L4a`/`L4b` (`:68-69`); counted that way the taxonomy
names nine bands. That is why the column uses names and not numbers: nine bands, eight documents, one addend per
document, and the addends close at 74 exactly once.

## 4 THE CONCATENATION GROUPS

Twenty rows carry `source:`, and every one names another manifest `src` — the script the row's text is concatenated
into. Two hosts, two groups.

**Actors group — host `actors/renderactor.js` (`:238`), 14 members.** Each member's `source:` line:

`renderactorprimitives.js` (:152) · `renderactorevents.js` (:157) · `renderactorstyle.js` (:160) ·
`renderactorcorrections.js` (:163) · `renderactorhandlerqueries.js` (:173) · `renderactorhandleranimation.js` (:180) ·
`renderactorhandlersetters.js` (:191) · `renderactorhandlerlayout.js` (:194) · `renderactorhandlertheme.js` (:203) ·
`renderactorlegibility.js` (:206) · `renderactorhandlerio.js` (:224) · `renderactorhandlercanonical.js` (:227) ·
`renderactorrelayout.js` (:230) · `renderactorhandlerpanelmeasure.js` (:345).

**Declaration group — host `factory/blockcompiler.js` (`:322`), 6 members:**

`pipelinecompilers.js` (:283) · `blockcompilers.js` (:292) · `blockcompilersblocks.js` (:297) ·
`blockcompilerstheory.js` (:302) · `pipelineorchestration.js` (:308) · `pipelinediagnostics.js` (:317).

Three counts that must not be confused:

- **20, not 22.** The hosts carry no `source:` key themselves: `:238-270` and `:322-333` are plain rows. 20 members
  plus 2 hosts is 22 rows in the two groups; the other 52 rows are ordinary.
- **16 rows, 15 handlers, 14 members.** `actors/renderactorhandlercontainers.js` (`:437`) is a render handler with no
  `source:` key — its `requires` (`:438`) and `provides` (`:439-442`) are its own. So 1 host + 14 members + 1 ungrouped
  handler = the 16 rows the layer holds.
- **Being a member does not change what is loaded.** `source:` is read by nothing in `js/bootloader.js`; `loadscript`
  uses `pipelinesbase + entry.src` for every entry (`:574-585`). A member is loaded as its own script and also belongs
  to its host's unit — those are two separate facts about one row.

## 5 THE PLACEHOLDERS

Six files of exactly one byte, every one of them a single newline, none with a manifest row:

- `js/context.js`
- `js/factory/callwithstack.js`
- `js/factory/pipelinecompiler.js` — singular; not `factory/pipelinecompilers.js` (`:282`), which is a real 13-name
  row. One character separates a placeholder from a boot dependency here.
- `js/factory/tuning/limits.js` — the only placeholder inside a subdirectory
- `js/actors/renderactormetrics.js`
- `js/nodes/txtypes.js`

Four empty directories: `js/factory/definitions/`, `js/types/`, `js/renderers/`, `js/constants/`.

No row's `src` is one of those six paths and no row's `src` sits under those four directories, so §2 covers none of
them and no DEV document in this set has a section for them. They are named once, here, so that a reader who finds one
on disk stops looking for its row.

Two corrections to the count as usually stated: the tree has **six** 1-byte files, not five — the five named above
without `js/factory/tuning/limits.js` plus that one — and consequently `js/factory/tuning/` is not empty. The fourth
empty directory is `js/constants/`.

`js/bootloader.js` is the loader and not a row of its own array: the 74 rows at `:1-467` are the scripts it loads, and no row's `src` is `bootloader.js`. Its boot functions and gates are described in `DEV-BOOTSTRAP.md`.

## 6 INVARIANTS OF THE MANIFEST

The array is not just a list; four checks read it and between them impose three invariants. All four run from
`runpipelineboot` (`:528-569`).

**`provides` ⊆ globals — `checkexistence` (`:473-480`).** For each name in `provides`, the failure is
`typeof root[name] === 'undefined'` (`:477`), with `root` being `window` or `globalThis` (`:469-471`). It runs once per
entry immediately after that entry's script loads (`:561-562`), so a row that claims a name it does not define fails at
its own load, not at the end of the run.

**`owner`/`types` resolve — `checkregistration` (`:482-492`)** and **`checkstateregistration` (`:494-499`).** The first
returns early when `!entry.owner` (`:483`), then requires `RESOLVEHANDLER(entry.owner, type)` to be a function for every
declared type (`:489`); six rows are subject to it (§2). The second is narrower still: it applies only to
`WORLDMAPACTOR` (`:496`) and requires `GETACTORSTATE('WORLDMAPACTOR')` to be defined (`:497`). Both run in the aggregate
pass after the last script (`:538-543`), not at load time — a row's types may be registered by code that loads later.

**`requires` ⊆ provided ∪ host — `checkrequirements` (`:510-526`).** Three lines of behaviour, in order: the host table
holds 27 names (`:501-508`); a name found in that table is a *failure* (`:515-518`) even though it exists, because a
manifest may not depend on the host; any other name must already be in `PROVIDED` (`:519-522`), which is filled in
array order (`:523`). The array is therefore topologically ordered by construction, and a forward reference is a boot
failure, not a lint warning.

Measured against the array as it stands:

- **887** provides names over **76** rows, **869** distinct. The 18 republications are exactly `SUBMIT`, `EXPECT` and
  `GETACTIONRESULT`, seven times each, one set per actor facade (`:113`, `:125`, `:129`, `:135`, `:146`, `:249`, `:457`).
  `checkexistence` tests these repeatedly and each test is independent, so a repeated name is redundancy, not a defect.
- **105** `requires` names on **14** rows, every one of them published by an earlier row or not at all — replaying
  `checkrequirements` over `:1-467` produces no failure.
- `RENDERACTOR`'s `types` array holds **74 entries, 73 distinct**: `GETLAYOUT` appears at `:255` and again at `:269`.
  `checkregistration` queries each entry, so the duplicate is queried twice and passes twice. Quote the type count as
  74 entries / 73 distinct, never as 74 types.

Failure reporting is deferred to one point: `aggregate` concatenates load failures (`:559`), existence failures
(`:562`), registration and state failures (`:540-542`) and requirement failures (`:545`), and calls `report` once —
`ok: false` with the whole list, or `ok: true` (`:550-551`). The browser driver `bootpipeline` (`:572-586`) logs the
outcome at `:589` or `:591`, and writes the deferred mailbox config on the first script that loads, once
(`:578-581`).

Note (P1–P9 materialisation): the manifest now carries 76 rows; `factory/blockcompilerstriggers.js` (COMPILERS, 11 provides, requires `registerblockcompilerextension`) was inserted after `factory/blockcompiler.js` (`js/bootloader.js:336-343`), `factory/blockvocabulary.js` (DOMAINS, 3 provides, 14 requires) was inserted after `factory/motionvocabulary.js`, `actors/renderactorprimitives.js` now advertises `DOMQUERYCOMMANDS` as well (3 provides), the `RENDERACTOR` `types` array gained `UNREGISTERTRIGGER` (`js/bootloader.js:259`, 74 entries / 73 distinct), and line citations elsewhere in this document predate the edits (CB12 drift notice).
