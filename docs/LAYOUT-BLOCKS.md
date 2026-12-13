# LAYOUT-BLOCKS

> Project: **FRAMEWORK**
> The two blocks that measure an element, apply a rule set to it, and return the object: `layoutrectify` and `legibilityaudit`.

Sources: `./js/factory/blockcompilerslayout.js`, `./js/factory/blockcompilerslegibility.js`,
`./js/actors/renderactorhandlerlayout.js`, `./js/actors/renderactorlegibility.js`,
`./js/actors/renderactorhandlerqueries.js`, `./js/factory/blockcompilerscontainers.js`.

## 1. The two-exchange protocol

Both blocks converse with RENDERACTOR, and neither one does its work in a single message.

```text
1. CENSUS   block → RENDERACTOR : ELEMENTCENSUS { ID | VALUE, IDS, ANCESTORS, SIBLINGS }
            actor → block       : { MEASURED, SUBJECTID, CONTENT, CONTEXT, RELATIONS, VIEWPORT }

2. APPLY    block → RENDERACTOR : LAYOUTRECTIFY  { RULES, CENSUS, VALUE?, PASS }
            actor → block       : { OBJECT, VIOLATIONS, APPLIED, CONFORMING, PASS }
```

- `CONTENT` is the subject's own rect and box. `CONTEXT` is the offset parent followed by the ancestor
  chain. `RELATIONS` is the element siblings in document order plus every id the caller asked for.
- A payload carries **records**, never elements: an element reference throws on the mailbox clone.
- The pass bound and the termination belong to the block compiler, not to the actor; one pass is one message.

## 2. `ELEMENTCENSUS`

| field | required | meaning |
|---|---|---|
| `ID` | one of ID / VALUE | the id of the element to measure |
| `VALUE` | one of ID / VALUE | an object supplied by the caller; the actor measures nothing and `MEASURED` is false |
| `IDS` | optional | ids whose rects the caller needs — the rules' targets |
| `ANCESTORS` | optional | ancestor levels to return, default 3 |
| `SIBLINGS` | optional | return the element siblings in document order |
| `CHILDREN` | optional | return the element's own children, in document order, as records |

Reply fields: `MEASURED` (boolean), `SUBJECTID`, `CONTENT` (one record), `CONTEXT`
(`[{ DEPTH, KIND: 'offset-parent'|'ancestor', RECORD }]`), `RELATIONS`
(`[{ ORDER, KIND: 'sibling'|'resolved', RECORD }]`, `ORDER` = index among element children, the subject
included), `CHILDREN` (`[{ ORDER, KIND: 'child', RECORD }]`, present as `[]` unless asked for), `VIEWPORT`.

A record carries `ID`, `X`, `Y`, `WIDTH`, `HEIGHT`, `TOP`, `RIGHT`, `BOTTOM`, `LEFT`, `Z`, `DISPLAY`,
`POSITION`, `OFFSETWIDTH`, `OFFSETHEIGHT`, `CLIENTWIDTH`, `CLIENTHEIGHT`, `SCROLLWIDTH`, `SCROLLHEIGHT`.

## 3. The `layoutrectify` block

    makeblock(id, 'layoutrectify', null, {
        inputs:  [ '<name>', … ],
        outputs: { rectifiedobject: 'object', rectifiedreport: 'object' },
        command: { properties: { id: '<element>', rules: <record or env key> } }
    })

Properties:

| property | required | meaning |
|---|---|---|
| `id:` | one of id / value | the element to rectify; the actor measures it |
| `value:` | one of id / value | an object to rectify; may name an env key or an input |
| `rules:` | optional | the rule record, or a string naming an env key holding it; absent means defaults |

Exactly one of `id:`/`value:`; two is refused as over-specified, none as absent.
Outputs: `rectifiedid`, `rectifiedobject`, `rectifiedcontext`, `rectifiedrelations`,
`rectifiedreport{ conforms, passes, applied, violations, termination }`.

## 4. The rule set

| key | default | meaning |
|---|---|---|
| `minwidth`, `minheight` | `0` | the floor; `minwidth > maxwidth` is refused |
| `maxwidth`, `maxheight` | `Infinity` | the ceiling |
| `bounds` | unbounded | the box the object must lie inside; a **string** names an element |
| `overlap` | `'ban'` | `'ban'` forbids intersection with `others`; `'allow'` forbids nothing |
| `overlapallow` | `[]` | ids permitted to overlap although `overlap` is `'ban'` |
| `gap` | `0` | minimum separation, used by overlap and by every obligation |
| `others` | `[]` | the rects to be placed against; an entry is a record or an id |
| `obligations` | `[]` | `[{ relation, target, gap? }]`; `target` is an id or a record |
| `axis` | `'x-first'` | tie-break when two displacements are equal |

Every default is a no-op: a rule-less call returns the object unchanged.

## 5. The relations

| relation | holds when |
|---|---|
| `right-of` | `LEFT >= T.RIGHT + gap` |
| `left-of` | `RIGHT <= T.LEFT - gap` |
| `below` | `TOP >= T.BOTTOM + gap` |
| `above` | `BOTTOM <= T.TOP - gap` |
| `behind` | `Z < T.Z` — z-order, not geometry; the pass writes `T.Z − 1` |
| `front-of` | `Z > T.Z`; the pass writes `T.Z + 1` |
| `next-to` | an alias for `right-of`, resolved before the pass |

`above`/`below` are geometric with y growing downward. `behind`/`front-of` are stacking order; they are the
only case in which the returned object gains a key (`Z`, when the object had none).

## 6. The pass

    size clamp → bounds confine → overlap ban → obligations → bounds confine

Overlap is cleared by the smallest of four displacements that keeps the object inside `bounds` (the smallest
overall when none does); equal distances resolve to `axis`. The compiler repeats the pass until the
violation list is empty, the pass changes nothing, or `LAYOUTMAXPASSES` (32) is reached.

| termination | meaning |
|---|---|
| `CONVERGED` | no violation survives; `rectifiedobject` satisfies every rule |
| `STALLED` | a pass changed nothing while violations remained |
| `EXHAUSTED` | the bound was reached with violations remaining |

## 7. `legibilityaudit` and the census

`legibilityaudit` takes `fn:` / `value:` / `id:` and the same census. When a census is supplied, the audited
scope is `CENSUS.SUBJECTID` and its descendants — never `document.body` by default — and the reply's
`report.scope` reports `root`, the element count and the census relations, so a reader can tell "conforms"
from "was never looked at". After a pass that applied anything, the compiler asks for a fresh census: the
correction writes `style`, so every rect read before it describes the old layout.

## 8. What the rectifier does not write

The returned object is not applied. A rect is viewport-absolute; `style.left`/`style.top` are
offset-parent-relative, and `width`/`height` may be content-driven. Writing the rect back inside the block
would place the element where the rules never said. Apply the object with `setposition` or a
`rewritestyleattrs` rule set.

## 9. Declaring one

```js
var RECTIFYRULES = {
  minwidth: 240,
  gap: 12,
  bounds: 'astroshell',
  others: ['astrosidebar'],
  obligations: [{ relation: 'right-of', target: 'astrosidebar', gap: 16 }]
};

appendblock(stage, makeblock('rectify-panels', 'layoutrectify', null, {
  inputs: ['panerect'],
  outputs: { rectifiedobject: 'object', rectifiedreport: 'object' },
  command: { properties: { value: 'panerect', rules: RECTIFYRULES } }
}));
```

`value: 'panerect'` names a declared input, so the block rectifies the object an earlier block produced.
Swap it for `id: 'astropanels'` to have the actor measure the element instead.

## 10. Invariants

- I-1. Both blocks ask for a census before they apply anything.
- I-2. A rule naming an id the census did not return is `TARGET_UNRESOLVED`, never a silent skip.
- I-3. A payload carries records, never elements.
- I-4. Every default is a no-op.
- I-5. The rectifier never writes to the element.
- I-6. A pass that changes nothing is a termination, not a retry.
- I-7. `legibilityaudit` re-censuses after a pass that applied anything.
