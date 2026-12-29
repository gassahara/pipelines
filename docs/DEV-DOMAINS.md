# DEV-DOMAINS — domain vocabularies

Audience: the framework developer reading or extending the declared vocabularies, message types, colour/WCAG
tables, legibility profiles, layout rules, motion grammar, and ASCII/wire languages.

All domain vocabularies now live in five consolidated files (`docs/FILEMAP.md`):

| Domain | Source file | Key symbols |
|---|---|---|
| Message types, CCC, Colour/WCAG, Legibility, Stylizer core | `js/core.js` | `messagetype`, `MAILPARSE`, `applyccc`, `callwithstack`, `colorcore`, `hextorgb`, `WCAGFACTS`, `legibilityprofile`, `stylizercore` |
| DOM query commands | `js/actors/renderactors.js` | `DOMQUERYCOMMANDS` (48 commands), `DOMQUERYBLOCKPROPERTIES`, `DOMQUERYMESSAGEFIELDS` |
| Layout directives, rules & negotiation | `js/actors/layoutengine.js`, `js/actors/layoutrules.js` | `LAYOUTRECTIFY`, `LAYOUTRULESKINDS`, `LAYOUTHARDRULES`, `LAYOUTBASETABLE`, `LAYOUTSIGNAL*` |
| Board arrangement & motion grammar | `js/factory/design.js` | `BOARDDECIDE`, `BOARDCLASSIFY`, `BOARDRANKS`, `MOTIONKINDS`, `MOTIONDESUGAR`, `ANIMATIONCOMPILEMOTION`, `MOTIONREADCMD` |
| ASCII grid, relation & wire language | `js/factory/ascii.js` | `asciiwire*`, `asciilayout`, `asciigather`, `wire` |

Note: `reflectiveobject.js` (`REFLECTIVE*`) was deleted on 2026-12-25 (`docs/FILEMAP.md` §3).

---

## 1. Message types & envelope parser (`js/core.js`)

**Surface**: `MESSAGETYPESBLOCK`, `MESSAGEENVELOPEKEYS`, `messagetypevalidkinds`, `GETMESSAGETYPE`,
`MESSAGETYPEEXISTS`, `copiespec`, `kindmatches`, `stringtype`, `numbertype`, `booleantype`, `functiontype`,
`anytype`, `objecttype`, `arraytype`, `optionaltype`, `replyonlytype`, `defaultedtype`, `memberdescriptor`,
`messagetype`, `REGISTERMESSAGETYPE`, `MAILPARSEFAIL`, `MAILPARSEARRAY`, `MAILPARSEMEMBERMAP`, `MAILPARSE`.

**Contract**:
- `MESSAGEENVELOPEKEYS`: `['TYPE', 'SENDER', 'TAG', 'RECIPIENT', 'WAITMODE', 'RESPONSESPEC', 'CONTEXT']`.
- `messagetype(NAME, SPEC)` builds a frozen type value carrying `typename`, `iface`, `structure`, `validate`,
  `produce`, and `project`.
- `REGISTERMESSAGETYPE` is copy-on-write and refuses conflicting re-registrations.
- `MAILPARSE(TYPEVALUE, SOURCE)` returns `{ ok: true, value, error: null }` or
  `{ ok: false, value: null, error: { reason, path, expected, received } }` with reasons `UNKNOWN_TYPE`,
  `NOT_AN_OBJECT`, `MISSING`, `REPLY_ONLY`, `KIND`, `UNDECLARED`.

---

## 2. Eval stack & CCC (`js/core.js`)

**Surface**: `evalstackidentity`, `initialevalstack`, `pushframe`, `popframe`, `snapshotstack`, `callstackblock`,
`safeshallowclone`, `applyccc`, `callwithstack`.

**Contract**:
- `callwithstack(fn, label, args, resultrule)` runs `fn` inside a frame on `callstackblock`.
- For `fn:<id>` labels, the compiler arms a result rule requiring a non-null, non-array object; failure raises
  `[CCC:TYPEVIOLATION] return value failed type check`.
- On failure, `callwithstack` notifies `DEBUGACTOR` (`SHOW`) and `CCCNOTIFY` attaches `CAUSE: ERRORCAUSECHAIN(...)`.

---

## 3. Colour, WCAG facts, legibility & styler core (`js/core.js`)

- **Colour (`colorcore`, `colorharmony`, `colorcontrast`, `colorpalettes`, `colorcoreof`)**:
  - `hextorgb` accepts `#rrggbb`, `0xrrggbb`, and `rgb(...)` only; any unparseable token (including CSS custom
    properties or named colours) returns `[0, 0, 0]` (`docs/STYLE-WALKER.md`).
  - `rgbtohex` returns `#000000` on invalid components.
- **WCAG facts (`WCINTERACTIVES`, `WCAGFACTS`, `wcagfacts`, `wcagcontrastfloor`, `wcagtargetfloor`,
  `wcshiftlight`, `wcpairtheory`, `wcagpairs`)**: registered as pure theory functions via `theoryfn`
  (`'wcag-facts'`, `'wcag-floor'`, `'wcag-target'`, `'wcag-pair'`).
- **Legibility profile (`legibilityprofile`, `legibilityrowtype`, `legibilityrowsfrom`, `legibilityfixnames`,
  `legibilityscopes`, `legibilityparsefail`, `legibilityparserow`, `parselegibilityprofile`, `legibilityrow`,
  `legibilitylevels`, `legibilityrows`, `legibilityfamilystate`)**: declarative audit rows with `VERIFIED`
  requiring `EVIDENCE`.
- **Stylizer core (`stylizercore`, `scannumberend`)**: `createstylizerconstants()` defines `safeprops` (the 13
  deduplicated properties used by `consolidatestyles`, `docs/STYLE-WALKER.md`).

---

## 4. `DOMQUERYCOMMANDS` (`js/actors/renderactors.js`)

**Surface**: `DOMQUERYCOMMANDS` (48 commands), `DOMQUERYBLOCKPROPERTIES`, `DOMQUERYMESSAGEFIELDS`. Rule
stores are not part of this surface — layout and style rules install through the `policy` block.
Each entry is declared via `domquerycmd(CMD, KIND, MSGTYPE, MEMBERS, BLOCKPROPS, IDEXEMPT, REQUIREDPROPS)`.
See `docs/DOMQUERY-COMMANDS.md` for the full 43-command table.

---

## 5. Layout rules & negotiation (`js/actors/layoutrules.js`, `js/actors/layoutengine.js`)

- **`js/actors/layoutrules.js`**:
  - `LAYOUTRULESKINDS`: `read`, `reading`, `relation`, `ladder`, `budget`, `veto`, `guard`, `fit`, `arrange`,
    `weights`, `bounds`, `placement`.
  - `LAYOUTHARDRULES`: `{ MINPX: 1, TARGETPX: 44, FONTMINPX: 12 }`.
  - `LAYOUTBASETABLE`, `LAYOUTRULESvalidate`, `LAYOUTRULESTATE`, `LAYOUTRULESmerge`, `LAYOUTRULESfor`,
    `LAYOUTPLACEMENTFOR`.
  - Signals: `LAYOUTSIGNALSTATE`, `LAYOUTSIGNALCLAIM`, `LAYOUTSIGNALPOST`, `LAYOUTSIGNALRESOLVE`,
    `LAYOUTSIGNALFORGET`, `LAYOUTSIGNALREPORT` (consumed by `RELAYOUTAPPLY` in `js/actors/renderactor.js`).
- **`js/actors/layoutengine.js`**:
  - `LAYOUTRECTIFY` bounded convergence pass and `RENDERHANDLER_BOARDLAYOUT` (explicit place & `arrange` modes).

---

## 6. Board arrangement & motion grammar (`js/factory/design.js`)

- **Board arrangement**: `BOARDDECIDE`, `BOARDCLASSIFY` (hysteresis bands around `520`/`880` px width and
  `480`/`800` px height), `BOARDRANKS`, `BOARDORDER`, `BOARDCANONICAL`, registered as
  `optimizertype('boardorganizer')` and invoked by `boardlayout` in `arrange: true` mode.
- **Motion grammar**: `MOTIONKINDS`, `MOTIONDESUGAR`, `ANIMATIONCOMPILEMOTION`, `MOTIONREADCMD` (including
  `rotate` keeping target in `TARGET` and pivot in `FIELDS.ORIGIN`). Refusals return `{ OK: false, PATH, DETAIL }`.
  See `docs/ANIMATION-BLOCKS.md`.

---

## 7. ASCII & wire language (`js/factory/ascii.js`)

**Surface**: `asciilayout`, `asciigather`, `wire`, `asciiwirehulls`, `asciiwirefit`, `asciiwiregenerate`,
`ASCIIWIREORDERS` (`autofit`, `refit`), `ASCIIWIREAXES` (`horizontal`, `vertical`, `both`).
Pure parser/generator for ASCII box grids, relations, and wire sheets (`docs/ASCII-LAYOUT.md`,
`docs/WIRE-READER.md`, `docs/AUTOFIT-REFIT.md`).
