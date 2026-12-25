# TRANSFORMATIONS


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## Writer transformer set shape

A transformer set is {element: 'WRITER_TRANSFORMER_SET', order: [rule names],
rules: {name: {name, scope: 'root'|'tree', match(node, ctx), transform(node, ctx), path?}}}.
Validation refusals: `[writertransformers] rule entry must be an object`,
`rule.name must be a non-empty string`,
`rule "<n>" scope must be "root" or "tree"`, `must supply a match function`,
`must supply a transform function`.

## Registry operations

make / replace / wrap / add / remove / merge / get / set / update / reset. The default set
contains rules named enclosingdiv, nestedlist, innerdivs.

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
