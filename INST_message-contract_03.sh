#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET="$ROOT/js/actors/renderactorprimitives.js"
SCRATCH="/home/user/.hermes/cache/scratch"
TABLES="$SCRATCH/domquerytables.js"
STAGED="$SCRATCH/renderactorprimitives.new.js"
TMPO="$(mktemp)"; TMPN="$(mktemp)"
trap 'rm -f "$TMPO" "$TMPN"' EXIT

echo "== G1 correctness: baseline anchors =="
LINES_BEFORE="$(wc -l < "$TARGET")"
[ "$LINES_BEFORE" -eq 206 ] || { echo "G1 FAIL baseline lines=$LINES_BEFORE expected 206"; exit 2; }
printf '%s\n' 'var DOMQUERYCOMMANDREGISTRY = {' | cmp - <(awk 'NR==1' "$TARGET") || { echo "G1 FAIL NR=1"; exit 2; }
printf '%s\n' 'function VALIDATEDOMQUERYCOMMAND(CMD, PROPS) {' | cmp - <(awk 'NR==48' "$TARGET") || { echo "G1 FAIL NR=48"; exit 2; }
printf '%s\n' '}' | cmp - <(awk 'NR==206' "$TARGET") || { echo "G1 FAIL NR=206"; exit 2; }
echo "G1 PASS anchors 1,48,206; baseline 206 lines"
SHA_BEFORE="$(sha256sum "$TARGET" | awk '{print $1}')"
echo "baseline sha256: $SHA_BEFORE"

echo "== build staged =="
awk 'NR>=1 && NR<=46' "$TARGET" > "$STAGED"
printf '\n' >> "$STAGED"
cat "$TABLES" >> "$STAGED"
awk 'NR>=47 && NR<=206' "$TARGET" >> "$STAGED"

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
[ -z "$REMOVED" ] || { echo "G3 FAIL removals"; exit 2; }
EXPECT_ADDED="DOMQUERYMESSAGEFIELDS DOMQUERYBLOCKPROPERTIES"
ADDED_SORTED="$(printf '%s\n' $ADDED | sort | tr '\n' ' ' | sed 's/ $//')"
EXPECT_SORTED="$(printf '%s\n' $EXPECT_ADDED | sort | tr '\n' ' ' | sed 's/ $//')"
[ "$ADDED_SORTED" = "$EXPECT_SORTED" ] || { echo "G3 FAIL delta got [$ADDED_SORTED]"; exit 2; }
echo "G3 PASS"

echo "== G4 contract =="
MISS=""
for N in DOMQUERYCOMMANDREGISTRY DOMQUERYMESSAGEFIELDS DOMQUERYBLOCKPROPERTIES VALIDATEDOMQUERYCOMMAND ENSURERENDERSLICE WITHELEMENT WITHELEMENTRETRY WAITFORDOMREADY REINJECTSCRIPTTAGS SUDETECTVIEWPORTWIDTH SUDETECTFONTSIZE SUDETECTVIEWPORTHEIGHT; do
  if ! awk -v n="$N" 'index($0, "function " n "(") == 1 || index($0, "var " n " =") == 1 { found=1 } END { exit (found==1 ? 0 : 1) }' "$STAGED"; then MISS="$MISS $N"; fi
done
[ -z "$MISS" ] || { echo "G4 FAIL missing:$MISS"; exit 2; }
ROWS="$(awk 'index($0,": Object.freeze([") > 0 { c++ } END { print c+0 }' "$STAGED")"
echo "frozen table rows: $ROWS (expect 80: 40 fields rows + 40 property rows)"
[ "$ROWS" -eq 80 ] || { echo "G4 FAIL row count=$ROWS"; exit 2; }
echo "G4 PASS"

cp "$STAGED" "$TARGET"
SHA_AFTER="$(sha256sum "$TARGET" | awk '{print $1}')"
LINES_AFTER="$(wc -l < "$TARGET")"
echo "G1-G4 PASS; sha $SHA_BEFORE -> $SHA_AFTER; lines $LINES_BEFORE -> $LINES_AFTER"
