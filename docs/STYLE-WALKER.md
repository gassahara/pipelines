# STYLE-WALKER

> Project: **FRAMEWORK**
> The rule walker `SUREWRITESTYLEATTRS` and its companion `SUAPPLYSTEP`.

Source: `./js/actors/renderactorstyle.js`.

## 1. Public entry

    SUREWRITESTYLEATTRS(root, rules, sc, axes) → <count>

Applies every matching rule's declarations to every matching element in
`root`'s subtree; returns the count of applied declarations. Invoked by
the DOMQUERY command `rewritestyleattrs` (see `DOMQUERY-COMMANDS.md` §6).

## 2. Rule families

`SUREWRITESTYLEATTRS` sorts every rule it is given — `rules` first, then the
`axes` argument — into one of three families and runs each by its own path.

### 2.1 Category rules — `{ category }`
A rule carrying `category` is a **category rule**. `category` may not name a
class (`[RULER] category names a class`). Category rules are applied by
`sudescenapply(root, catlist)`.

### 2.2 Axis rules — `{ path, transforms }` or the `{ axis | op, … }` step form
A rule `isaxis` recognises, or one that `axisfromrule` turns into an axis, is an
**axis rule**: `applyaxes` resolves the rule's `path` once and applies each entry
of `transforms` to every selected node. An axis with `enabled: false` is skipped.

### 2.3 Legacy selector rules — `{ id, tag, class }`
Everything else is a legacy rule; any one of `id`, `tag`, `class` matches. These
are the only rules that reach `buildplan` → `walknode` → `cleanup`.

### 2.4 Step fields
A legacy rule may carry step fields (`{ axis, index, skip, depth, content }`) and
then selects through `SUAPPLYSTEP`:

- `axis`: `self|parent|ancestor|child|descendant|nextsibling|previoussibling`
  (default `child`).
- `index`: 0-based ordinal.
- `skip`: sibling offset.
- `depth`: descendant depth.
- `content`: `{ text, mode:'substring'|'exact', casesensitive:bool }`.

### 2.5 Transform kinds
An axis rule's `transforms` entries are `{ kind, … }`; `applytransform` recognises
nine: `style`, `stylefn`, `tag`, `attrs`, `wrap`, `unwrap`, `text`, `children`,
`replace`.

### 2.6 Style forms
- **Record**: `style: { … }` — applied identically to every match.
- **Function**: `stylefn: function(EL, rulecontext) { … }` — invoked
  once per match; the returned record is applied.

If both present, `stylefn` wins. `rulecontext` is `{ root, sc }`,
computed once per rule per invocation.

## 3. Plan / apply

`SUREWRITESTYLEATTRS` factors its work by family:

- **Category**: `sudescenapply(root, catlist)` — one descending pass per
  category rule.
- **Axis**: `applyaxes(root, axislist)` — `select(path, root, sc)` once per axis,
  then `applytransform` per entry of `transforms`.
- **Legacy** — `buildplan` → `walknode` → `cleanup`:
  - **Plan**: `buildplan(root, rules, sc, sink)` — for each step rule,
    `SUAPPLYSTEP` runs once and candidates are marked with
    `SRSAMARKERPREFIX + ri`. Each rule gets a `rulecontext`.
  - **Apply**: recursive walk over `EL.children`; per element per rule,
    `matchentry` (O(1) for step rules via the marker; three-way check for
    legacy); on match, `applyentry` dispatches `stylefn` or `style`.
  - **Cleanup**: `try { … } finally { cleanup(plan); }` — removes every
    expando marker, including on a partial plan.

## 4. Cost

**O(N · K)** per invocation.

## 5. Invariants

- I-1. Behaviour is independent of legacy vs. step selectors.
- I-2. `stylefn` wins over `style` on the same rule.
- I-3. No marker remains after the walker returns.
- I-4. ES5; functional-recursive walk.
