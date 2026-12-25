# STYLE-WALKER

## Rule buckets consumed by rewritestyleattrs

`rules` (required string resolveable to an array) and `axes` (optional string resolveable to
an array). SUREWRITESTYLEATTRS concatenates the two buckets. Three rule shapes exist:
1. category ruler: {category: {tag | id | kind | role | state: {attr, value} | depth | parent
   | ancestor | sibling: {first | last | index}}, style | stylefn | transforms};
2. axis rule: {name, path: [{op: 'self'|'descendant'|'child', id?, tag?, class?, index?,
   skip?, depth?, content?}], transforms: [...], enabled: true};
3. legacy id/tag/class rule: exactly one of id, tag, class; axis (default 'descendant');
   style or stylefn.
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

`palettegenerate` is a domquery command (`DOMQUERYCOMMANDS`, `js/actors/renderactors.js:36`), not a block type.
Its handler is three lines (`js/actors/renderactorhandlers.js:681-684`):

```js
if (typeof ARGS.RULESET !== 'function') return { RESPONSE: { ERROR: 'PALETTEGENERATE requires RULESET as a function' } };
return { RESPONSE: { PALETTE: ARGS.RULESET(ARGS.OVERRIDES || {}) } };
```

So the `ruleset` must **resolve to a function by the time it reaches the actor** — a literal at the property, or
an input naming one (the compile gate is `js/parser.js:6313-6320`). The function is invoked inside the actor with
one argument, so it cannot close over the pipeline environment, and whatever it returns arrives under the reply
key `PALETTE`. The conventional return is `{name, rules}` where `rules` is a styler rule array, but nothing in the
handler checks that shape: an application that returns `{name, rules, axes, tokens}` is answering its own contract.

Whether that rule table uses CSS custom properties (`--ink`, `var(--surface)`) or concrete values is the
application's decision. What the framework guarantees is only this: **the measurement helpers read inline styles
through the colour parser, and that parser is strict.**

`hextorgb` (`js/core.js:1389-1404`) accepts `#rrggbb`, `0xrrggbb` and `rgb(...)` only. Anything else — `#fff`,
`red`, `hsl(220 60% 50%)`, `var(--ink)`, an empty string — returns `[0, 0, 0]`, and `rgbtohex` returns
`#000000` when a component fails to parse (`:1406-1410`). Since `SUVERIFYCONTRAST` reads `EL.style.color`
(`js/actors/renderactors.js:1703`) and `SUGETRGBHEX` funnels it through that parser (`:1422`), a token the parser
cannot read is **measured as black**: `verifycontrast` reports a ratio against `#000000`, and `optimizecontrast`
will happily "fix" colours toward that misreading rather than toward what the page shows.

Practical rule, therefore: rows that a `verify*`/`check*`/`optimize*` pass must read carry `#rrggbb` (six digits)
or `rgb(...)` values. If an application wants custom properties, they belong in rows nothing audits, or the audit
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
(`js/actors/renderactors.js:1584`, mirrored as the styler constant `safeprops` in `js/core.js:1661-1665`). Passing
`safeprops` replaces the list for that call. Nothing is added, normalised or removed outside those conditions, and
the answer is the number of properties removed.

