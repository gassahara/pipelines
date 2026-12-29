# DEV-KERNEL — the kernel elements

The kernel layer provides foundational data structures, configuration, logging, contracts, writer markup
transformers, DOM references, schema validation, and pure solvers. All kernel primitives live in `js/core.js`
(manifest row 1) except mailbox configuration and pipeline contracts/theories, which live in `js/parser.js`
(manifest row 2). See `docs/FILEMAP.md`.

---

## 1. Mailbox configuration (`js/parser.js`)

**Surface**: `MAILBOXCONFIG`, `MAILBOXCONFIGFIELDORDER`, `MAILBOXCONFIGBLOCK`, `mailboxconfigvalid`,
`mailboxconfigapply`, `mailboxresolve`, `bootloadermailboxconfig`.

**Workings & Contract**:
- `MAILBOXCONFIGFIELDORDER`: `['expectationtimeout', 'pollinterval', 'mailboxwaittimeout', 'scriptwitnesstimeout', 'storewaittimeout']`.
- Defaults: `20000 / 100 / 25000 / 5000 / 20000`.
- `mailboxconfigvalid(obj)` validates that every provided key is a positive finite number.
- `bootloadermailboxconfig(options)` applies layered configuration once (`APPLIED` guard): defaults →
  `window.APPINITBOOTLOADERMAILBOXCONFIG` → `options.mailboxconfig`.
- `mailboxresolve(key)` returns the active timeout/interval value for `key`.

---

## 2. Contracts & Theories (`js/parser.js`, `js/core.js`)

**Surface (`js/parser.js`)**: `makecontract`, `isvalidtheoryfunction`, `isvalidwitness`, `isvalidtheory`,
`isvalidtheoryblock`, `failtheorycontract`, `maketheoryfunction`, `makewitness`, `maketheory`, `maketheoryblock`,
`addtheoryfunction`, `addtheory`, `runtheories`.
**Surface (`js/core.js`)**: `theoryfnregistry`, `theoryfn`, `theoryfns`, `theorycall`.

**Workings & Contract**:
- `makecontract(spec)` constructs a declarative contract record checked by `assertion` blocks.
- `theoryfn(name, fn)` registers pure theory functions in `theoryfnregistry` (e.g. `'wcag-facts'`,
  `'wcag-floor'`, `'wcag-target'`, `'wcag-pair'`); `theorycall(name, ...args)` invokes them.
- `theory` blocks in `js/parser.js` bind their functions by value (`props.fn`), not by `fnname` resolved from
  `deps` (`runtheories`).

---

## 3. Verbosity & logging (`js/core.js`)

**Surface**: `createverbosityconstants`, `verbosityconstantsblock`, `resolvelevel`, `getverbosity`, `emitlog`,
`makeloglevel`, `logerror`, `logwarn`, `loginfo`, `logdebug`, `logblockdebug`, `verbositylevel`.

**Workings & Contract**:
- Levels: `SILENT`, `ERROR`, `WARN`, `INFO`, `DEBUG`, `TRACE` (ordered numerically via `resolvelevel`).
- `emitlog(level, tag, message, data)` formats and emits log records; `logerror` / `logwarn` / `loginfo` /
  `logdebug` / `logblockdebug` are level-bound helpers.
- `DISPATCHBLOCK.VERBOSITY` controls suppression in `INFERDISPATCHSTRATEGY`.

---

## 4. Core utilities, API config, DOM refs, schema & trace (`js/core.js`)

**Utilities**: `trampoline` (stack-safe recursion used across `js/` instead of loops), `copykeys`,
`iswhitespace`, `ishexdigit`, `rangemap`, `deepmerge`, `resolvepath`, `escapehtml` (framework-internal string
helper used by debug overlay; **not** a registered framework block).

**API config**: `apiconfigblock`, `setapiconfig`, `setapidebug`, `apidebugenabled`, `createapiconstants`.
- `createapiconstants()` reads `apiconfigblock` / `window.__API_CONFIG__` (`authUrl`, `routerUrl`, `apiBase`).

**DOM references**: `domrefidcounter`, `generatedomrefid`, `setrawelement`, `getrawelement`, `removerawelementref`,
`createdomref`, `removeref`, `isvaliddomref`.
- Wraps raw DOM nodes in serializable reference records so pipelines and actor messages never leak raw DOM
  elements into `JSON.stringify` or worldmap snapshots.

**Schema validation**: `typeschema`, `validatefields`, `validate`.

**Debug trace**: `formatdebugtrace(error, trace)` formats error chains (`ERRORCAUSECHAIN`) and stack frames for
`DEBUGACTOR` `SHOW`.

---

## 5. Writer transformers (`js/core.js`)

**Surface**: `wtvoidtags`, `wtrawtexttags`, `wtnonvisualtags`, `wtcloneattrs`, `wtsplitclasses`,
`wtaddclasstoken`, `wtmakenode`, `wttrim`, `wtfindtagend`, `wtfindspace`, `wtskipws`, `wtreadattrkey`,
`wtreadunquotedval`, `wtparseattrs`, `wtfindrawtextclose`, `wtparsetag`, `wtparsehtml`, `wtserializeattr`,
`wtserializesingle`, `wtserializenode`, `wtvalidaterule`, `wtbuildset`, `iswritertransformerset`,
`makewritertransformerset`, `replacewritertransformer`, `wrapwritertransformer`, `addwritertransformer`,
`removewritertransformer`, `mergewritertransformers`, `wtcomputechildstats`, `wtcountlisttags`,
`wtdomlistancestors`, `wthasdirectchildlist`, `wtislistcontext`, `wtruleenclosingdiv`, `wtrulenestedlist`,
`wtruleinnerdivs`, `writertransformerblock`, `getwritertransformerset`, `setwritertransformerset`,
`updatewritertransformerset`, `wtflattenresults`, `wtrunruleonnodes`, `wtstepnodes`, `applywritertransformers`.

**Workings & Contract**:
- A transformer set has `{ element: 'writertransformerset', order: [...], rules: {...} }`.
- Rules validate with `[writertransformers] rule ...` messages (`docs/TRANSFORMATIONS.md`).
- Default rules: `enclosingdiv`, `nestedlist`, `innerdivs`.
- `applywritertransformers(html, domContext, transformerSet)` parses HTML without regex (`wtparsehtml`), applies
  `root` and `tree` rules, and serializes back (`wtserializenode`).

---

## 6. Framework block registry (`js/core.js`)

**Surface**: `frameworkblockblock`, `registerframeworkblock`, `frameworkblockfn`, `frameworkblockids`.

- Since the `tx`/canonical removal (2026-12-25, `docs/FILEMAP.md` §3), the registry is intentionally **empty**:
  `frameworkblockids()` returns `[]`, and no framework function is blessed as a free identifier inside `fn` or
  `writer` bodies.

---

## 7. Maybe functor (`js/core.js`)

**Surface**: `just`, `nothing`, `maybemap`, `maybechain`, `getorelse`, `getorelselazy`.

- Pure tagged option values (`{ isjust: true, value }` / `{ isjust: false }`) for total optional chaining without
  `null`/`undefined` checks.

---

## 8. Linear programming & tableau solvers (`js/core.js`)

**Surface**:
- LP solver: `lpproblem`, `lpvariable`, `lprule`, `lpgoal`, `lpsolve`, `lpterms`, `lpsystemrows`, `lpfromvector`,
  `lpprojection`, `lpbounds`, `lpsolvekaczmarz`, `lpsignature`, `lpmemocache`, `lpmemorize`, `lpmemofetch`,
  `lpmemoclear`, `lpsimplexsolve`, `lptableau`, `lpcolumns`, `lpmatrix`.
- Layout/choice tableau (`lt*`): `ltableau`, `ltobject`, `ltcandidate`, `ltclause`, `ltall`, `ltprefer`,
  `ltdegree`, `ltnumber`, `ltsolve`.

Used by `js/factory/design.js`, `js/actors/layoutengine.js`, and `js/core.js` WCAG/contrast theory solvers.
