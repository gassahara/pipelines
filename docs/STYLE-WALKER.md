# STYLE-WALKER

## Appearance-only vocabulary (enforced at compile time and runtime)

`styler` blocks (`bothblock('styler', ...)` in `js/parser.js`), `domquery` `setstyle` (`RENDERHANDLER_SETSTYLE`),
and `STYLERACTOR` (`applystyle` in `js/actors/renderactors.js`) enforce `STYLERAPPEARANCEPROPS` — **appearance properties only**.
Layout, positioning, box dimensions, `margin*`, `padding*`, `display`, `flex*`, `grid*`, `gap`,
`top`/`left`/`right`/`bottom`, `float`, `zIndex`, `overflow*`, `transform`, and raw `attrs.set.style`
are **forbidden** in `styler` and `setstyle`, throwing `[STYLER]` at compile time (`analyzestylerblock` for literal
`rules`/`axes`, `domquery` for literal `setstyle.value`) and at runtime (`APPLYBLOCKCOMPILER`, `domquery`,
`RENDERHANDLER_SETSTYLE`, and `applystyle`). Layout mutations belong to the wiring design
(`docs/WIRING-LANGUAGE.md`), `asciilayout`, `layout`, `boardlayout`, or the `resize` / `hide` / `show`
layout command blocks (`LAYOUTACTOR`).

## Rule buckets consumed by rewritestyleattrs

`rules` (required array, or input resolving to an array) and `axes` (optional array, or input resolving to an array).
`SUREWRITESTYLEATTRS` (`js/actors/renderactors.js`) concatenates the two buckets (defaulting non-arrays to `[]`).
Three rule shapes exist:
1. category ruler: `{category: {tag | id | kind | role | state: {attr, value} | depth | parent
   | ancestor | sibling: {first | last | index}}, style | stylefn | transforms}`;
2. axis rule: `{name, path: [{op: 'self'|'parent'|'ancestor'|'child'|'descendant'|'nextsibling'|'previoussibling',
   id?, tag?, class?, index?, skip?, depth?, content?}], transforms: [...], enabled: true}`;
3. legacy id/tag/class rule: exactly one of `id`, `tag`, `class`; `axis` (default `'descendant'`);
   `style` or `stylefn`.
Rules with two selectors, no selector and no axis, or no style/stylefn are ignored.

Default axis facts: SUAPPLYSTEP default 'child'; legacy buildstep default 'descendant'.

## Transform kinds and payloads

style (camelCase CSS map), stylefn (function(el, env) -> style map), tag (string),
attrs ({set: {k: v}, remove: [k]}), wrap ({tag, attrs}), unwrap,
text ({value}), children ({nodes: [{tag, text} | {tag, attrs, children}]}),
replace ({tag, attrs, children}). Unknown axis names in a path fail with
`Unknown axis: <axis>`; a category selecting a class fails with
`[RULER] category names a class`.

## Palette tokens

`palettegenerate` is a domquery command (`DOMQUERYCOMMANDS`, `js/actors/renderactors.js`), not a block type.
Its handler is in `js/actors/renderactorhandlers.js`:

```js
if (typeof ARGS.RULESET !== 'function') return { RESPONSE: { ERROR: 'PALETTEGENERATE requires RULESET as a function' } };
return { RESPONSE: { PALETTE: ARGS.RULESET(ARGS.OVERRIDES || {}) } };
```

So the `ruleset` must **resolve to a function by the time it reaches the actor** — a literal at the property, or
an input naming one (the compile gate is in `compilers[blocktypes.domquery]` in `js/parser.js`). The function is invoked inside the actor with
one argument, so it cannot close over the pipeline environment, and whatever it returns arrives under the reply
key `PALETTE`. The conventional return is `{name, rules}` where `rules` is a styler rule array, but nothing in the
handler checks that shape: an application that returns `{name, rules, axes, tokens}` is answering its own contract.

Whether that rule table uses CSS custom properties (`--ink`, `var(--surface)`) or concrete values is the
application's decision. What the framework guarantees is only this: **the measurement helpers read inline styles
through the colour parser, and that parser is strict.**

`hextorgb` (`js/core.js`) accepts `#rrggbb`, `0xrrggbb` and `rgb(...)` only. Anything else — `#fff`,
`red`, `hsl(220 60% 50%)`, `var(--ink)`, an empty string — returns `[0, 0, 0]`, and `rgbtohex` returns
`#000000` when a component fails to parse. Since `SUVERIFYCONTRAST` reads `EL.style.color`
(`js/actors/renderactors.js`) and `SUGETRGBHEX` funnels it through that parser, a token the parser
cannot read is **measured as black**: `verifycontrast` reports a ratio against `#000000`, and `optimizecontrast`
will happily "fix" colours toward that misreading rather than toward what the page shows.

Practical rule, therefore: entries that a `verify*`/`check*`/`optimize*` pass must read carry `#rrggbb` (six digits)
or `rgb(...)` values. If an application wants custom properties, they belong in entries nothing audits, or the audit
has to be done against the resolved values, not the authored ones.

## consolidatestyles

`consolidatestyles {id, safeprops?}` is a domquery command (NOT a block type). It is a **deduplication** pass, not
a sanitizer: for each element child, it removes an inline property only when that property is in the safe list
*and* the parent's inline value is identical (`SUCONSOLIDATESTYLES`, `js/actors/renderactors.js:1583-1597`):

```js
if (safeprops.indexOf(prop) !== -1 && EL.style && EL.style[prop] === child.style[prop]) { child.style.removeProperty(prop); count++; }
```

The default list has **13** properties — `color, font-family, font-size, font-weight, font-style, line-height,
text-align, cursor, letter-spacing, word-spacing, text-transform, text-decoration, font-variant`
(`js/actors/renderactors.js`, mirrored as the styler constant `safeprops` in `js/core.js`). Passing
`safeprops` replaces the list for that call. Nothing is added, normalised or removed outside those conditions, and
the answer is the number of properties removed.

## Style policies (`policy` block, `kind: 'style'`)

A `styler` block carries its rules per call and stores nothing. The `policy` block with `kind: 'style'`
installs a **persisted rule set per target** (`STYLERULESTATE`, `js/actors/renderactors.js`): the rules are the
same three closed shapes above (category / axis-path / legacy selector — `STYLERULESVALIDATE` refuses anything
else, including any non-appearance property, with the same `[STYLER]`-shaped messages), stored whole-kind per
target, and re-applied on **every relayout pass** before the optimization ladder (`STYLERULESREAPPLY` at the top
of `RELAYOUTRUN`; the pass report carries the re-apply results in its `POLICY` field). Hard rules are untouched:
contrast floors and WCAG optimizers still run after the policy, and the style store can never express a layout
mutation. Conversation verbs: `STYLESETRULES` (validate + replace), `STYLEDROPRULES`, `STYLERULESQUERY`
(DECLARED = what that target installed, EFFECTIVE = a live re-apply census `{target, applied}`); `mode: 'drop'`
and `mode: 'query'` reach them through the block. Refusals, contract and probes: `docs/BLOCK-CONTRACTS.md`
Part D, `docs/USER-APP-GUIDE.md`.

