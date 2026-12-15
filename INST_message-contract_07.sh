#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET="$ROOT/js/bootloader.js"
SCRATCH="/home/user/.hermes/cache/scratch"
STAGED="$SCRATCH/bootloader.new.js"

echo "== G1 correctness =="
[ -f "$TARGET" ] || { echo "G1 FAIL target missing"; exit 2; }
LINES_BEFORE="$(wc -l < "$TARGET")"
[ "$LINES_BEFORE" -eq 595 ] || { echo "G1 FAIL baseline lines=$LINES_BEFORE expected 595"; exit 2; }
printf '%s\n' 'var pipelinesmanifest = [' | cmp - <(awk 'NR==1' "$TARGET") || { echo "G1 FAIL NR=1"; exit 2; }
MT_START="$(awk -v pat="src: 'messagetypes.js'" 'index($0,pat) > 0 { print NR; exit }' "$TARGET")"
[ "$MT_START" = "25" ] || { echo "G1 FAIL messagetypes entry at $MT_START expected 25"; exit 2; }
MT_END="$(awk -v s="$MT_START" 'NR>s && index($0,"] },") > 0 { print NR; exit }' "$TARGET")"
[ "$MT_END" = "30" ] || { echo "G1 FAIL messagetypes entry end at $MT_END expected 30"; exit 2; }
MA_START="$(awk -v pat="src: 'actors/mailactor.js'" 'index($0,pat) > 0 { print NR; exit }' "$TARGET")"
[ "$MA_START" = "116" ] || { echo "G1 FAIL mailactor entry at $MA_START expected 116"; exit 2; }
MA_END="$(awk -v s="$MA_START" 'NR>s && index($0,"] },") > 0 { print NR; exit }' "$TARGET")"
[ "$MA_END" = "121" ] || { echo "G1 FAIL mailactor entry end at $MA_END expected 121"; exit 2; }
echo "G1 PASS entries at 25-30 and 116-121; baseline 595 lines"
SHA_BEFORE="$(sha256sum "$TARGET" | awk '{print $1}')"
echo "baseline sha256: $SHA_BEFORE"

echo "== build staged =="
awk -v e="$MT_START" 'NR<e' "$TARGET" > "$STAGED"
cat "$SCRATCH/mt_entry.js" >> "$STAGED"
awk -v s="$MT_END" -v e="$MA_START" 'NR>s && NR<e' "$TARGET" >> "$STAGED"
cat "$SCRATCH/ma_entry.js" >> "$STAGED"
awk -v s="$MA_END" 'NR>s' "$TARGET" >> "$STAGED"

echo "== G2 syntax =="
node --check "$STAGED"
echo "G2 PASS"

echo "== G3 dataflow =="
A="$(awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$TARGET" | sort)"
B="$(awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$STAGED" | sort)"
[ "$A" = "$B" ] || { echo "G3 FAIL declaration delta not empty"; exit 2; }
echo "G3 PASS declaration set identical"

echo "== G4 contract =="
for N in MAILPARSE MESSAGEENVELOPEKEYS MAILACTORVALIDATE MAILACTORINTERFACES MAILACTORENVELOPEKEYS MAILACTORBUILD MAILACTORINTERFACE; do
  C="$(grep -c "'$N'" "$STAGED" || true)"
  echo "provides $N count: $C (expect 1)"
  [ "$C" -eq 1 ] || { echo "G4 FAIL provides $N"; exit 2; }
done
echo "G4 PASS"

cp "$STAGED" "$TARGET"
SHA_AFTER="$(sha256sum "$TARGET" | awk '{print $1}')"
LINES_AFTER="$(wc -l < "$TARGET")"
echo "G1-G4 PASS; sha $SHA_BEFORE -> $SHA_AFTER; lines $LINES_BEFORE -> $LINES_AFTER"
