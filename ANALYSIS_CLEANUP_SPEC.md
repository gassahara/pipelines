# ANALYSIS — CLEANUP SPECIFICATION (C1-C13)

Status: analysis, iteration 1 of the ANALYSIS-REASONER cycle. Every proposal is stated as an executable edit with an
acceptance criterion. No code written, nothing run.

Governing finding of this cycle, from reading the two registries:

> `REGISTERMESSAGETYPE` is **identity-strict** — the same object twice is a silent no-op, a *different* object under
> the same name throws (`messagetypes.js:177-180`).
> `REGISTERACTORMESSAGE` is **last-write-wins** — it overwrites the dispatch entry with no check at all
> (`mailactor.js:100`).

So the type namespace is guarded and the dispatch namespace is not. The crash was the guarded side firing. Had
`containers` only re-registered a *handler*, nothing would have thrown and `GETLAYOUT` would have silently become the
panel read for the whole framework.

---

## C1 — REMOVE THE HIJACKED TYPE (fatal, first)

**Site** `js/actors/renderactorhandlercontainers.js:489-494`.
**Change** delete the `GETLAYOUTTYPE` declaration outright.
**Why** the name belongs to `renderactorhandlerqueries.js:13` (`{ID}` → `OFFSETWIDTH…`).
**Accept** no `messagetype('GETLAYOUT'` remains in that file; the file still parses.

## C2 — REMOVE ITS REGISTRATION

**Site** `:510`. **Change** delete `REGISTERMESSAGETYPE(GETLAYOUTTYPE);`.
**Accept** the file's registration block lists only `PANELEDIT`, `MODALPANEL` (and, further down, `PANELMEASURE`,
`PANELBUILD`, `PANEBUILD`, `MODALFORM`).

## C3 — EXTRACT THE MEASURE BODY, DELETE THE DUPLICATE COMMAND

**Site** `:743-…` (containers `RENDERHANDLER_GETLAYOUT`) and `:998-999` (its registration).
**Change** rename the function to `PANELMEASUREOF(PANELID)` — same body, first parameter is the id, no `ENV`/`ARGS`
unwrapping — and delete its registration. The panel read then has exactly one public name, `PANELMEASURE`.
**Accept** no `RENDERHANDLER_GETLAYOUT` and no `REGISTERACTORMESSAGE(…, GETLAYOUTTYPE, …)` remain in the file;
`PANELMEASUREOF` is declared before its two callers.

## C4 — INVERT THE TWO CALLERS

**Site** `RENDERHANDLER_PANELMEASURE` (`:730-741`) and the `PANELEDIT` branch at `:792`.
**Change**
- `RENDERHANDLER_PANELMEASURE(ENV, ARGS)` becomes `var REC = PANELMEASUREOF(String(ARGS.ID)); REC.RESPONSE.ACTION =
  'MEASURE'; REC.RESPONSE.APPLIED = false; …; return REC;` — no delegation to another handler.
- the `if (ACTION === 'GETLAYOUT') return RENDERHANDLER_GETLAYOUT(ENV, ARGS);` line is deleted, because that action
  no longer exists in this file.
- the `LAYOUT`/`OPTIONS` branch keeps calling `PANELMEASUREOF` for its post-apply re-measurement.
**Accept** the word `GETLAYOUT` does not appear anywhere in the containers handler.

## C5 — REPOINT THE OBJECT AND THE COMPILER

**Site** `js/factory/reflectiveobject.js:398` (`reflect()`), `js/factory/blockcompilerscontainers.js:102`.
**Change** both send `MEASURE` / map to `PANELMEASURE`. The compiler's `ACTION` vocabulary becomes
`REFLECT | MEASURE | LAYOUT | OPTIONS | INSERT | REMOVE | REMOVETAG`.
**Accept** neither file contains the string `GETLAYOUT`.

## C6 — KEEP THE CORE COMMAND UNTOUCHED, AND SAY WHY

**Site** `js/factory/blockcompilersblocks.js:266` — `case 'getlayout': msgtype = RNAMES.GETLAYOUT`.
**Change** none. That is the *element metrics* command for ordinary blocks and it continues to mean what it meant.
**Accept** documented distinction: `GETLAYOUT` = element metrics (`{ID}`); `PANELMEASURE` = panel record
(`{ID, KIND?, ACTION?, RESERVE?}`); the panel object never uses the former.

## C7 — RECONCILE `MARKBOOT` (silent duplicate, one file)

**Site** `js/actors/hypervisoractor.js:40-45`, two `messagetype('MARKBOOT', …)` calls; the second assignment to
`MARKBOOTTYPE` wins, so `{BOOLEAN?}` is registered nowhere and `{BOOT}` is required.
**Change** one declaration:
`messagetype('MARKBOOT', { BOOT: optionaltype(booleantype()), BOOLEAN: optionaltype(booleantype()) })`, and the
handler reads `ARGS.BOOT === true || ARGS.BOOLEAN === true`. Both call shapes keep working; neither field is
required, so no caller breaks.
**Accept** one `messagetype('MARKBOOT'` in the file; the handler's truth test names both fields.

## C8 — DELETE THE PHANTOM FILES

**Site** `js/actors/.fuse_hidden0074fd1700000203`, `js/factory/.fuse_hidden007000390000020b`.
**Change** delete. They are FUSE leftovers from interrupted writes, are not loadable modules, and appear in censuses
as if they were source.
**Accept** the census over `js/` lists 18 files where it listed 19/20.

## C9 — DISJOINT OWNERSHIP OF THE PANEL SURFACE (the writer census)

**Finding** three commands write panel geometry: `PANELAYOUT` (`renderactorhandlerlayout.js:183`, writes
`maxWidth`, `margin`, `display`, `flexDirection`, `gap`, `height`), `PANELAPPLY` (containers, writes `flexDirection`,
`flexWrap`, `gap`, child widths), `CONTAINERDISTRIBUTE` (containers, legacy column distribution). The first two
overlap on `flexDirection` and `gap`.
**Change** declare and enforce ownership:
- `PANELAYOUT` owns `maxWidth`, `margin`, `display`, `height`, and the *shape* (`row|column`) at build time;
- `PANELAPPLY` owns `flexDirection`, `flexWrap`, `gap`, child widths, `data-panel-layout` after the surface is built;
- `PANELAYOUT` refuses on a surface that already carries `data-panel-layout` unless `ARGS.FORCE === true`, returning
  `{ APPLIED: false, SKIPPED: 'panel-managed:' + ID }`;
- `CONTAINERDISTRIBUTE` is reachable only from `PANEBUILD` when `DISTRIBUTE` is true.
**Accept** the three writers are disjoint by attribute set, and the guard is the only overlap that remains — a
refusal, not a second write.

## C10 — ONE DECLARATION SITE FOR `PANELMEASURE`

**Site** `:721` (declaration), `:728` (registration), `:740` (handler registration).
**Change** none required; the proposal is a *check*: `PANELMEASURE` must appear in exactly one file, declared once,
registered once. It is the only name this feature adds.
**Accept** census shows one declaration, one `REGISTERMESSAGETYPE`, one `REGISTERACTORMESSAGE`.

## C11 — THE CENSUS AS A STANDING GATE

**Change** a checklist that must run before any cycle closes, performed by reading, not by executing:
1. every `messagetype('NAME'` line collected with file and line;
2. any NAME appearing twice is a defect, whether or not the specs agree;
3. every `REGISTERACTORMESSAGE('ACTOR', TYPE, HANDLER)` collected; any actor+name appearing twice is a defect;
4. the four layout-family commands (`GETLAYOUT`, `PANELAYOUT`, `SETLAYOUT`, `RELAYOUT`) are read before any new
   command that touches geometry is added.
**Accept** the census of the post-cleanup tree has zero duplicate names and zero duplicate registrations.

## C12 — DOCUMENTATION, EXACT DELTAS

| doc | delta |
|---|---|
| `docs/DOMQUERY-COMMANDS.md` §12 | `GETLAYOUT` row restored to "element metrics: `OFFSETWIDTH`, `CLIENTWIDTH`, …"; `PANELMEASURE` row kept as the panel read; `PANELEDIT` row states it never reads; `PANELAYOUT` row states the ownership rule and the `panel-managed` refusal |
| `docs/PANEL-BLOCKS.md` §14 | add subsection "Which command does what" with the four-command table and the disjoint-ownership rule; state that `settle` is reachable only when the containers handler loads, i.e. after C1-C4 |
| `docs/BLOCK-DISCIPLINE.md` | add the namespace law (§ C11) as a rule for block authors, with the crash as the worked example |
| `docs/framework-dev-ref.md` | the two-gate asymmetry: type registry identity-strict, handler registry last-write-wins; never rely on a handler re-registration |
| `docs/REFLECTIVE-OBJECTS.md` | `reflect()` is `PANELMEASURE`; the object never sends `GETLAYOUT` |

## C13 — EXAMPLES (six, one per aspect)

| id | shows | home |
|---|---|---|
| **E31** | `GETLAYOUT` on a `div` returns `OFFSETWIDTH`; `PANELMEASURE` on the same id returns a panel record — same id, two commands, two meanings | `PANEL-BLOCKS.md` §14 |
| **E32** | a panel object's `reflect()` sends `MEASURE`; an actor trace shows `PANELMEASURE`, never `GETLAYOUT` | `REFLECTIVE-OBJECTS.md` |
| **E33** | `PANELAYOUT` then `PANELAPPLY`: the second wins on `flexDirection`, and a later `PANELAYOUT FORCE` is the only way back | `DOMQUERY-COMMANDS.md` §12 |
| **E34** | `PANELAYOUT` on a built surface refuses with `panel-managed:<id>` and writes nothing | same |
| **E35** | `MARKBOOT` sent as `{BOOLEAN: true}` and as `{BOOT: true}` both mark the boot; one declaration accepts both | `framework-dev-ref.md` |
| **E36** | the census: 134 message types, one name twice, and the four-line check that finds it | `BLOCK-DISCIPLINE.md` |

Example count for the feature after this cycle: **36** (E1-E30 from the panel work, E31-E36 here).

---

## WHAT IS STILL NOT SPECIFIED

C9's guard needs `FORCE` to be honoured in `RENDERHANDLER_PANELAYOUT`, and the build order that makes `data-panel-layout`
exist before any later `PANELAYOUT` is a property of block ordering, not of the command. The formalization must state
that ordering as an assumption, and the proof must say what fails if it is violated: a `PANELAYOUT` executed after a
convergence silently resets the direction, with no refusal, because the attribute check passes before the build.

Everything else above is executable as written.
