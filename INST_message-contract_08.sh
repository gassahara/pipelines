#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET="$ROOT/js/actors/renderactorprimitives.js"
SCRATCH="/home/user/.hermes/cache/scratch"
AWKP="$SCRATCH/p13replace.awk"
STAGED="$SCRATCH/renderactorprimitives.p13.js"

echo "== G1 correctness: baseline anchors + old row literals (byte-for-byte, exact line match) =="
LINES_BEFORE="$(wc -l < "$TARGET")"
[ "$LINES_BEFORE" -eq 292 ] || { echo "G1 FAIL baseline lines=$LINES_BEFORE expected 292"; exit 2; }
printf '%s\n' 'var DOMQUERYMESSAGEFIELDS = Object.freeze({' | cmp - <(awk 'NR==48' "$TARGET") || { echo "G1 FAIL NR=48"; exit 2; }
printf '%s\n' 'var DOMQUERYBLOCKPROPERTIES = Object.freeze({' | cmp - <(awk 'NR==91' "$TARGET") || { echo "G1 FAIL NR=91"; exit 2; }
OLDLINES=(
"  optimizecontrast: Object.freeze(['ID', 'OPTIONS']),"
"  optimizeharmony: Object.freeze(['ID', 'OPTIONS']),"
"  optimizetextvisibility: Object.freeze(['ID', 'OPTIONS']),"
"  optimizebuttonvisibility: Object.freeze(['ID', 'OPTIONS']),"
"  verifycontrast: Object.freeze(['ID', 'OPTIONS']),"
"  verifytextvisibility: Object.freeze(['ID', 'OPTIONS']),"
"  verifybuttonvisibility: Object.freeze(['ID', 'OPTIONS']),"
"  checkfocusvisibility: Object.freeze(['ID', 'OPTIONS']),"
"  optimizecontrast: Object.freeze(['id', 'options']),"
"  optimizeharmony: Object.freeze(['id', 'options']),"
"  optimizetextvisibility: Object.freeze(['id', 'options']),"
"  optimizebuttonvisibility: Object.freeze(['id', 'options']),"
"  verifycontrast: Object.freeze(['id', 'options']),"
"  verifytextvisibility: Object.freeze(['id', 'options']),"
"  verifybuttonvisibility: Object.freeze(['id', 'options']),"
"  checkfocusvisibility: Object.freeze(['id', 'options']),"
)
for L in "${OLDLINES[@]}"; do
  C="$(awk -v l="$L" '$0 == l { c++ } END { print c+0 }' "$TARGET")"
  [ "$C" -eq 1 ] || { echo "G1 FAIL old literal count=$C for [$L]"; exit 2; }
done
echo "G1 PASS anchors 48,91; 16 old row literals each exactly once; baseline 292 lines"
SHA_BEFORE="$(sha256sum "$TARGET" | awk '{print $1}')"
echo "baseline sha256: $SHA_BEFORE"

echo "== build staged (exact-line map) =="
awk -f "$AWKP" "$TARGET" > "$STAGED"

echo "== G2 syntax =="
node --check "$STAGED"
echo "G2 PASS"

echo "== G3 dataflow =="
A="$(awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$TARGET" | sort)"
B="$(awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$STAGED" | sort)"
[ "$A" = "$B" ] || { echo "G3 FAIL declaration delta not empty"; exit 2; }
echo "G3 PASS declaration set identical"

echo "== G4 contract: new literals, old gone, row totals =="
NEWLINES=(
"  optimizecontrast: Object.freeze(['ID', 'THEMESTYLES', 'OPTIONS']),"
"  optimizeharmony: Object.freeze(['ID', 'THEMESTYLES', 'OPTIONS']),"
"  optimizetextvisibility: Object.freeze(['ID', 'THEMESTYLES', 'OPTIONS']),"
"  optimizebuttonvisibility: Object.freeze(['ID', 'THEMESTYLES', 'OPTIONS']),"
"  verifycontrast: Object.freeze(['ID', 'MINRATIO']),"
"  verifytextvisibility: Object.freeze(['ID']),"
"  verifybuttonvisibility: Object.freeze(['ID']),"
"  checkfocusvisibility: Object.freeze(['ID']),"
"  optimizecontrast: Object.freeze(['id', 'themestyles', 'options']),"
"  optimizeharmony: Object.freeze(['id', 'themestyles', 'options']),"
"  optimizetextvisibility: Object.freeze(['id', 'themestyles', 'options']),"
"  optimizebuttonvisibility: Object.freeze(['id', 'themestyles', 'options']),"
"  verifycontrast: Object.freeze(['id', 'minratio']),"
"  verifytextvisibility: Object.freeze(['id']),"
"  verifybuttonvisibility: Object.freeze(['id']),"
"  checkfocusvisibility: Object.freeze(['id']),"
)
for L in "${NEWLINES[@]}"; do
  C="$(awk -v l="$L" '$0 == l { c++ } END { print c+0 }' "$STAGED")"
  [ "$C" -eq 1 ] || { echo "G4 FAIL new literal count=$C for [$L]"; exit 2; }
done
for L in "${OLDLINES[@]}"; do
  C="$(awk -v l="$L" '$0 == l { c++ } END { print c+0 }' "$STAGED")"
  [ "$C" -eq 0 ] || { echo "G4 FAIL old literal survives [$L]"; exit 2; }
done
ROWS="$(awk 'index($0,": Object.freeze([") > 0 { c++ } END { print c+0 }' "$STAGED")"
[ "$ROWS" -eq 80 ] || { echo "G4 FAIL row count=$ROWS"; exit 2; }
echo "G4 PASS 16 new literals exact-once, 16 old removed, frozen rows 80"
echo "G4 note: verifyharmony ['ID','OPTIONS']/['id','options'], palettegenerate ['ID','RULESET','OVERRIDES']/['id','ruleset','overrides'], property row unchanged (outside P13) ; LINES BEFORE/AFTER check follows"

cp "$STAGED" "$TARGET"
SHA_AFTER="$(sha256sum "$TARGET" | awk '{print $1}')"
LINES_AFTER="$(wc -l < "$TARGET")"
echo "G1-G4 PASS; sha $SHA_BEFORE -> $SHA_AFTER; lines $LINES_BEFORE -> $LINES_AFTER"
