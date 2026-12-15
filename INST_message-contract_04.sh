#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET="$ROOT/js/factory/pipelineorchestration.js"
SCRATCH="/home/user/.hermes/cache/scratch"
BLOCK="$SCRATCH/exchangeblock.js"
STAGED="$SCRATCH/pipelineorchestration.new.js"
TMPO="$(mktemp)"; TMPN="$(mktemp)"
trap 'rm -f "$TMPO" "$TMPN"' EXIT

echo "== G1 correctness: baseline anchors =="
LINES_BEFORE="$(wc -l < "$TARGET")"
[ "$LINES_BEFORE" -eq 561 ] || { echo "G1 FAIL baseline lines=$LINES_BEFORE expected 561"; exit 2; }
printf '%s\n' 'function exchange(recipient, type, payload, timeout, responsetype, tag) {' | cmp - <(awk 'NR==1' "$TARGET") || { echo "G1 FAIL NR=1"; exit 2; }
printf '%s\n' 'function sendandawait(recipient, type, payload, timeout, responsetype) {' | cmp - <(awk 'NR==24' "$TARGET") || { echo "G1 FAIL NR=24"; exit 2; }
printf '%s\n' 'function loadscriptwithwitness(entry, basepath, timeout) {' | cmp - <(awk 'NR==60' "$TARGET") || { echo "G1 FAIL NR=60"; exit 2; }
echo "G1 PASS anchors 1,24,60; baseline 561 lines"
SHA_BEFORE="$(sha256sum "$TARGET" | awk '{print $1}')"
echo "baseline sha256: $SHA_BEFORE"

echo "== build staged =="
cat "$BLOCK" > "$STAGED"
awk 'NR>=55 && NR<=561' "$TARGET" >> "$STAGED"

echo "== G2 syntax =="
node --check "$STAGED"
echo "G2 PASS"

echo "== G3 dataflow =="
awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$TARGET" | sort > "$TMPO"
awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$STAGED" | sort > "$TMPN"
REMOVED="$(comm -23 "$TMPO" "$TMPN" | tr '\n' ' ' | sed 's/ $//')"
ADDED="$(comm -13 "$TMPO" "$TMPN" | tr '\n' ' ' | sed 's/ $//')"
echo "removed: [$REMOVED]"
echo "added:   [$ADDED]"
[ -z "$REMOVED" ] && [ -z "$ADDED" ] || { echo "G3 FAIL unexpected delta"; exit 2; }
echo "G3 PASS (bodies changed, declaration set identical)"

echo "== G4 contract =="
grep -q 'function exchange(recipient, type, payload, timeout, responsetype, tag, context) {' "$STAGED" || { echo "G4 FAIL exchange signature"; exit 2; }
grep -q 'function sendandawait(recipient, type, payload, timeout, responsetype, context) {' "$STAGED" || { echo "G4 FAIL sendandawait signature"; exit 2; }
CTXCOUNT="$(awk 'index($0,"CONTEXTARG") > 0 { c++ } END { print c+0 }' "$STAGED")"
echo "CONTEXTARG occurrences: $CTXCOUNT (expect 3: declaration + 2 SENDINSTRUCTION args)"
[ "$CTXCOUNT" -eq 3 ] || { echo "G4 FAIL context forwarding"; exit 2; }
echo "G4 PASS"

cp "$STAGED" "$TARGET"
SHA_AFTER="$(sha256sum "$TARGET" | awk '{print $1}')"
LINES_AFTER="$(wc -l < "$TARGET")"
echo "G1-G4 PASS; sha $SHA_BEFORE -> $SHA_AFTER; lines $LINES_BEFORE -> $LINES_AFTER"
