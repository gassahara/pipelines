# TRANSFORMATIONS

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
the current set (blockcompilersblocks.js) and sent as payload TRANSFORMERS; the HTML handler
passes the payload's TRANSFORMERS as domContext to applywritertransformers. Container blocks
(modalform/panelcontainer) send payload key `transformers` from the spec; the container
handler passes that value directly as domContext (renderactorhandlercontainers.js), so a
container transformer value must be a transformer set object (or supplied through the
writer/registry path).

## Worked example

A design attribute rule: scope 'tree', match returns true for elements with tag section,
transform sets node attr data-band and returns node; ids are preserved because the transform
returns the parsed tree with original id attributes.
