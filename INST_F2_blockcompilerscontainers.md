# INSTRUCTIONS — FILE 2 `js/factory/blockcompilerscontainers.js`

Pre-image: 190 lines, 8238 bytes. Result: 191 lines.
Proposal: P4.1 (r2 §3). Obligations: O11-O14, O16, O17 (r2 §5.5).

## I6 — P4.1, `CONTAINEROUT` (line 139)

Requirement row: the published identity line is carried into the replacement unchanged and the new key follows it, so no existing output changes value; `R` is the reply bound at line 137; the projection reads the four reply fields in the order the frozen text states.

expected

```
  OUT[KIND + 'id'] = ID;
```

replacement

```
  OUT[KIND + 'id'] = ID;
  OUT[KIND + 'element'] = (typeof R.PANEID === 'string') ? R.PANEID : ((R.PARTS && typeof R.PARTS.panel === 'string') ? R.PARTS.panel : ((typeof R.PANELID === 'string') ? R.PANELID : ((R.PARTS && typeof R.PARTS.host === 'string') ? R.PARTS.host : null)));
```

Delta +1.

## Gates for this file

1 correctness — the span above occurs once in the file (the other `OUT[` assignments differ in key).
2 syntax — `node --check`.
3 dataflow — +1 property assignment; no declaration added or removed; `R` is an existing local.
4 contract — the block's outputs are declared by its consumers; the key is declared in FILE 3's output map, and `wrapblockresult` passes a multi-output response through unchanged (`blockcompilers.js:130-139`), so the extra key survives whether or not a consumer lists it.
