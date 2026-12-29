# TRANSFORMATIONS

Authority: `js/core.js` (`wtbuildset`, `iswritertransformerset`, `makewritertransformerset`, `applywritertransformers`,
`writertransformerblock`, `wtrule*`), `js/parser.js` (`writer` compiler), and `js/actors/renderactorhandlers.js`
(`HTML` and `WRITERDETACH` handlers).
## Writer transformer set shape

A transformer set is `{element: 'writertransformerset', order: [rule names],
rules: {name: {name, scope: 'root'|'tree', match(node, ctx), transform(node, ctx), path?}}}`.
Validation refusals (`js/core.js`): `[writertransformers] rule entry must be an object`,
`rule.name must be a non-empty string`,
`rule "<n>" scope must be "root" or "tree"`, `rule "<n>" must supply a match function`,
`rule "<n>" must supply a transform function`.

## Registry operations

`makewritertransformerset` / `replacewritertransformer` / `wrapwritertransformer` / `addwritertransformer` /
`removewritertransformer` / `mergewritertransformers` / `getwritertransformerset` / `setwritertransformerset` /
`updatewritertransformerset` (`js/core.js`). The default set contains rules named `enclosingdiv`, `nestedlist`,
`innerdivs` (`wtruleenclosingdiv`, `wtrulenestedlist`, `wtruleinnerdivs`).

## Application

applywritertransformers(html, domContext, transformerSet) parses the markup and runs rules in
order. Writer blocks apply the active set: a writer block attr `transformers` is merged with
the current set and sent as payload TRANSFORMERS; the HTML and WRITERDETACH handlers pass the
payload's TRANSFORMERS as domContext to applywritertransformers. Composition objects carry no
transformers member: `ELEMENTBUILD`/`ELEMENTINSERT` build markup that the compiler already
normalised, and the render actor re-applies hygiene at the write seam — a composed element is
styled through `style`/the styler path, never by rewriting its markup on insert. (The retired
container kinds used to pass a spec `transformers` straight into their handler; that route is
gone with them.)

## Worked example

A design attribute rule: scope 'tree', match returns true for elements with tag section,
transform sets node attr band and returns node; ids are preserved because the transform
returns the parsed tree with original id attributes.
