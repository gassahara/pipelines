#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET="$ROOT/js/messageregistry.js"
STAGED="/home/user/.hermes/cache/scratch/messageregistry.new.js"

echo "== G1 correctness =="
[ -f "$TARGET" ] || { echo "G1 FAIL target missing"; exit 2; }
LINES_BEFORE="$(wc -l < "$TARGET")"
[ "$LINES_BEFORE" -eq 246 ] || { echo "G1 FAIL baseline lines=$LINES_BEFORE expected 246"; exit 2; }
printf '%s\n' 'var MESSAGEREGISTRY = {' | cmp - <(awk 'NR==163' "$TARGET") || { echo "G1 FAIL NR=163"; exit 2; }
N="$(awk 'index($0,"  validate: function(owner, message) {") == 1 { print NR; exit }' "$TARGET")"
[ "$N" = "190" ] || { echo "G1 FAIL validate anchor at $N expected 190"; exit 2; }
echo "G1 PASS anchors 163,190; baseline 246 lines"
SHA_BEFORE="$(sha256sum "$TARGET" | awk '{print $1}')"
echo "baseline sha256: $SHA_BEFORE"

awk -v n="$N" 'NR<n' "$TARGET" > "$STAGED"
printf '%s\n' "    // superseded by MAILACTORVALIDATE (mailactor.js); string-spec iface retained for legacy callers" >> "$STAGED"
awk -v n="$N" 'NR>=n' "$TARGET" >> "$STAGED"

echo "== G2 syntax =="
node --check "$STAGED"
echo "G2 PASS"

echo "== G3 dataflow =="
A="$(awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$TARGET" | sort)"
B="$(awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$STAGED" | sort)"
[ "$A" = "$B" ] || { echo "G3 FAIL declaration delta not empty"; exit 2; }
echo "G3 PASS declaration set identical"

echo "== G4 contract =="
C1="$(grep -c 'superseded by MAILACTORVALIDATE' "$STAGED" || true)"
echo "superseded comment lines: $C1 (expect 1)"
[ "$C1" -eq 1 ] || { echo "G4 FAIL comment count"; exit 2; }
OLDBODY="$(awk -F: 'NR>=190 && NR<=245' "$TARGET" | sha256sum | awk '{print $1}')"
NEWBODY="$(awk -F: 'NR>=191 && NR<=246' "$STAGED" | sha256sum | awk '{print $1}')"
echo "body hash before/after: $OLDBODY / $NEWBODY"
[ "$OLDBODY" = "$NEWBODY" ] || { echo "G4 FAIL body changed"; exit 2; }
echo "G4 PASS body byte-identical"

cp "$STAGED" "$TARGET"
SHA_AFTER="$(sha256sum "$TARGET" | awk '{print $1}')"
LINES_AFTER="$(wc -l < "$TARGET")"
echo "G1-G4 PASS; sha $SHA_BEFORE -> $SHA_AFTER; lines $LINES_BEFORE -> $LINES_AFTER"
