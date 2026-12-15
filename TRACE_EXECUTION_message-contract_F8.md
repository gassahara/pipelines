# TRACE_EXECUTION: message-contract — F8 (T8, P13, js/actors/renderactorprimitives.js)

Instruction: INST_message-contract_08 (I8.1). Script: INST_message-contract_08.sh. Exit code: 0.

## Gate transcript (verbatim)

    == G1 correctness: baseline anchors + old row literals (byte-for-byte, exact line match) ==
    G1 PASS anchors 48,91; 16 old row literals each exactly once; baseline 292 lines
    baseline sha256: 4f2ae2d89156ec77114da8cedad3e82f66ce29cf63ac74d055e5c4fdc48cc599
    == build staged (exact-line map) ==
    == G2 syntax ==
    G2 PASS
    == G3 dataflow ==
    G3 PASS declaration set identical
    == G4 contract: new literals, old gone, row totals ==
    G4 PASS 16 new literals exact-once, 16 old removed, frozen rows 80
    == write (single cp) ==
    G1-G4 PASS; sha 4f2ae2d89156ec77114da8cedad3e82f66ce29cf63ac74d055e5c4fdc48cc599 -> 5e5d9c2ec8ca9f33ce1619d620a6f1cc97e529ca8978ce70d27996455df0c29e; lines 292 -> 292

Post-write verification: `node --check js/actors/renderactorprimitives.js` exit 0; sha256
5e5d9c2ec8ca9f33ce1619d620a6f1cc97e529ca8978ce70d27996455df0c29e; 292 lines.

## File state

js/actors/renderactorprimitives.js: 292 lines, sha 5e5d9c2ec8ca9f33ce1619d620a6f1cc97e529ca8978ce70d27996455df0c29e.
Complete resulting file on disk. Corrected rows: optimizecontrast/harmony/textvisibility/buttonvisibility
['ID','THEMESTYLES','OPTIONS'] / ['id','themestyles','options']; verifycontrast ['ID','MINRATIO'] /
['id','minratio']; verifytextvisibility/verifybuttonvisibility/checkfocusvisibility ['ID'] / ['id'].
verifyharmony and palettegenerate unchanged; property row unchanged (owed).

## Ledger row

| F8 | T8 | T8.1 | INST_message-contract_08 | INST_message-contract_08.sh | js/actors/renderactorprimitives.js | 4f2ae2d8… → 5e5d9c2e… | 292 → 292 | 0 |
