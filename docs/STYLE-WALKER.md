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

## Palette tokens and consolidation

palettegenerate requires command.properties.ruleset to be a function or non-empty resolveable
string; ruleset(overrides) returns {name, rules} where rules is a styler array. The astro
pipeline builds a single rule on approot whose style sets CSS custom properties ('--token')
from the paletterules token table, so axis rules may use var(--surface), var(--surfacealt),
var(--ink), var(--edge), var(--accent), etc. All --names referenced must be set by a rule;
undefined var(--x) references are non-compliant.

consolidatestyles {id, safeprops?} is a domquery command (NOT a block type); it normalises
inline style attributes to the safeprops whitelist (default stylizer SAFEPROPS, 20 props).
