# INSTRUCTIONS — FILE 3 `astro/frontend/pipelines/astro-panels.js`

Pre-image: 155 lines, 7418 bytes. Result: 156 lines.
Proposal: P4.2 (r2 §3). Obligations: O16, O17, O22, O24 (r2 §5.5).

## I7 — P4.2, `astropaneloutputs` (line 58)

Requirement row: the output map gains one key beside the layout key it belongs to; no spec entry, property or element id changes, which is what O24 checks.

expected

```
  out[kind + "layout"] = "object";
```

replacement

```
  out[kind + "layout"] = "object";
  out[kind + "element"] = "string?";
```

Delta +1.

## Gates for this file

1 correctness — the span occurs once (the other `out[...]` lines name different keys).
2 syntax — `node --check`.
3 dataflow — the builder gains one key in a local object; no declaration added.
4 contract — the key matches FILE 2's published key name (`<kind>element`), and the app's own consumers are unchanged because the key is additive; the eight specs that already exist compare `paneid` and `panelid`, neither of which moves.
