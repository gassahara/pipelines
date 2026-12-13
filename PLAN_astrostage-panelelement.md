# PLAN — astrostage-panelelement

Frozen input: P1 (mechanism) and P2 (document), as stated in `ANALYSIS_astrostage-panelelement-r2.md` §A2 and §A3.
This plan orders them; it adds no requirement and removes none.

## Roster (consumer-last)

```
T1  js/factory/pipelinecompilers.js   421 lines / 14482 bytes / 27 top-level declarations   P1
T2  docs/PIPELINE-AUTHORING.md        175 lines /  9187 bytes                              P2
```

T2 depends on T1: the paragraph P2 inserts names `output-carrier-not-object`, a KIND string that exists only
after T1 lands (frozen obligation V5O, gate B5). T2 is therefore scheduled after T1 is verified.

## Task / subtask tree

```
T1  P1 — the block element seam implements the documented output contract
    T1.1  the binding region inside createpersistentelementwrapper
          file      js/factory/pipelinecompilers.js
          section   createpersistentelementwrapper, the `.then` arm that binds outputs
          range     389-391 (3 lines) → 20 lines
          invariants I-P1-1..I-P1-6 (frozen, FORMAL §P1 INVARIANTS)
          gates     CV · syntax · DA · CT · no-regex; suite attempted at close
          budget    27 declarations must stay 27; the six added names are function-local `var`s
T2  P2 — §7 states the boundary
    T2.1  insert one paragraph at the end of §7's "Declared output shapes" paragraph
          file      docs/PIPELINE-AUTHORING.md
          section   §7, after the sentence ending "`?` for a value that may be absent."
          range     insertion after line 123; §8 heading at 125 stays
          invariants J1 (no fence, no table), J2 (heading set), J3 (no true sentence edited)
          gates     CV · structure · cross-reference · symbol resolution; suite attempted at close
          budget    +7 lines, 175 → 182; heading count unchanged
```

## Ordering inside T1

One region, one instruction. The three replaced lines are contiguous and there is no second site.

## Gates and their populations

| gate | instrument | population |
|---|---|---|
| CV | byte compare of the span before the write | 3 lines, `:389-391` |
| syntax | `node --check` on the staged copy | whole file |
| DA | `awk '/^(function\|var) /'` inventory | 27 declarations, before → after |
| CT | terminated-token census (`NAME(`) | `mapoutputs`, `wrapblockresult`, `createpersistentelementwrapper`; predicted 1/1/1 |
| no-regex | `grep -c '\.replace(\|RegExp\|/\^'` | 0 |
| suite | none in tree | recorded NOT YET VERIFIED; boot is B4 |

## Deviations anticipated by this plan

D-1 (already resolved at plan time): the frozen P2 anchor says "after `:121`". The read of §7 taken in
INSTRUCTIONS shows the paragraph continues to `:123` — `121` ends a sentence, not the paragraph. Inserting at 121
would split "the type token is documentation, not a check." from the shape-token sentence that belongs with it.
T2.1 anchors on the paragraph's last line and the deviation is recorded in the ledger. Mechanical, no halt.

## Remaining work after this plan

`B4` — the frontend boot, consumer unmodified, must advance past `astrostage`. Operator-run; this cycle cannot
supply it because it would need a browser.
