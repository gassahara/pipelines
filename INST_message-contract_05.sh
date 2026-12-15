#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET="$ROOT/js/factory/blockcompilersblocks.js"
SCRATCH="/home/user/.hermes/cache/scratch"
STAGED="$SCRATCH/blockcompilersblocks.new.js"
TMPO="$(mktemp)"; TMPN="$(mktemp)"
trap 'rm -f "$TMPO" "$TMPN"' EXIT

echo "== G1 correctness: baseline anchors =="
LINES_BEFORE="$(wc -l < "$TARGET")"
[ "$LINES_BEFORE" -eq 648 ] || { echo "G1 FAIL baseline lines=$LINES_BEFORE expected 648"; exit 2; }
printf '%s\n' 'function createblockcompilers(blocktypes, inheritedkeys, options) {' | cmp - <(awk 'NR==14' "$TARGET") || { echo "G1 FAIL NR=14"; exit 2; }
printf '%s\n' '  compilers[blocktypes.domquery] = function(merged, id, sig) {' | cmp - <(awk 'NR==210' "$TARGET") || { echo "G1 FAIL NR=210"; exit 2; }
printf '%s\n' '    var innerfn = function(env) {' | cmp - <(awk 'NR==221' "$TARGET") || { echo "G1 FAIL NR=221"; exit 2; }
printf '%s\n' '      var msgtype;' | cmp - <(awk 'NR==280' "$TARGET") || { echo "G1 FAIL NR=280"; exit 2; }
printf '%s\n' '      return sendandawait('"'"'RENDERACTOR'"'"', msgtype, outbound, mailboxresolve('"'"'mailboxwaittimeout'"'"'), RNAMES.DOMRESULT)' | cmp - <(awk 'NR==357' "$TARGET") || { echo "G1 FAIL NR=357"; exit 2; }
printf '%s\n' '}' | cmp - <(awk 'NR==648' "$TARGET") || { echo "G1 FAIL NR=648"; exit 2; }
echo "G1 PASS anchors 14,210,221,280,357,648; baseline 648 lines"
SHA_BEFORE="$(sha256sum "$TARGET" | awk '{print $1}')"
echo "baseline sha256: $SHA_BEFORE"

echo "== build staged =="
awk 'NR>=1 && NR<=13' "$TARGET" > "$STAGED"
cat "$SCRATCH/dq_helper.js" >> "$STAGED"
awk 'NR>=14 && NR<=220' "$TARGET" >> "$STAGED"
cat "$SCRATCH/dq_checks.js" >> "$STAGED"
awk 'NR>=221 && NR<=279' "$TARGET" >> "$STAGED"
cat "$SCRATCH/dq_msgtype.js" >> "$STAGED"
awk 'NR>=324 && NR<=324' "$TARGET" >> "$STAGED"
cat "$SCRATCH/dq_outbound.js" >> "$STAGED"
awk 'NR>=356 && NR<=356' "$TARGET" >> "$STAGED"
cat "$SCRATCH/dq_send.js" >> "$STAGED"
awk 'NR>=358 && NR<=648' "$TARGET" >> "$STAGED"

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
[ "$ADDED" = "DOMQUERYMSGTYPEFOR" ] || { echo "G3 FAIL added delta got [$ADDED]"; exit 2; }
echo "G3 PASS"

echo "== G4 contract =="
for TOK in "KIND: 'domquery-block-property'" "KIND: 'domquery-message-contract'" "ORIGIN: 'domquery'" "DOMQUERYMSGTYPEFOR(cmd, RNAMES)" "DOMQUERYMESSAGEFIELDS[cmd]" "DOMQUERYBLOCKPROPERTIES[gatecmd]"; do
  if ! grep -Fq "$TOK" "$STAGED"; then echo "G4 FAIL missing token: $TOK"; exit 2; fi
done
SWCH="$(awk '/compilers\[blocktypes\.domquery\]/ { inblock=1 } /compilers\[blocktypes\.crypto\]/ { inblock=0 } inblock && (index($0,"var msgtype;") > 0 || index($0,"switch (cmd)") > 0) { c++ } END { print c+0 }' "$STAGED")"
echo "residual old switch occurrences inside DOMQUERY block: $SWCH (expect 0)"
[ "$SWCH" -eq 0 ] || { echo "G4 FAIL old switch residue"; exit 2; }
CALLS="$(awk 'index($0,"DOMQUERYMSGTYPEFOR(") > 0 { c++ } END { print c+0 }' "$STAGED")"
echo "DOMQUERYMSGTYPEFOR references: $CALLS (expect 3: definition + compile check + runtime)"
[ "$CALLS" -eq 3 ] || { echo "G4 FAIL helper reference count"; exit 2; }
echo "G4 PASS"

cp "$STAGED" "$TARGET"
SHA_AFTER="$(sha256sum "$TARGET" | awk '{print $1}')"
LINES_AFTER="$(wc -l < "$TARGET")"
echo "G1-G4 PASS; sha $SHA_BEFORE -> $SHA_AFTER; lines $LINES_BEFORE -> $LINES_AFTER"
