#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET="$ROOT/js/actors/mailactor.js"
SCRATCH="/home/user/.hermes/cache/scratch"
PART1="$SCRATCH/mailactor.part1.js"
SEND="$SCRATCH/mailactor.send.js"
STAGED="$SCRATCH/mailactor.new.js"
TMPO="$(mktemp)"; TMPN="$(mktemp)"
trap 'rm -f "$TMPO" "$TMPN"' EXIT

echo "== G1 correctness: baseline anchors (byte-for-byte) =="
[ -f "$TARGET" ] || { echo "G1 FAIL target missing"; exit 2; }
LINES_BEFORE="$(wc -l < "$TARGET")"
[ "$LINES_BEFORE" -eq 751 ] || { echo "G1 FAIL baseline lines=$LINES_BEFORE expected 751"; exit 2; }
printf '%s\n' 'var MAILACTORENVELOPEKEYS = {' | cmp - <(awk 'NR==26' "$TARGET") || { echo "G1 FAIL anchor NR=26"; exit 2; }
printf '%s\n' 'function MAILACTORVALIDATE(ACTORNAME, MESSAGE) {' | cmp - <(awk 'NR==50' "$TARGET") || { echo "G1 FAIL anchor NR=50"; exit 2; }
printf '%s\n' 'function INVOKEHANDLER(ACTORNAME, ENV, MESSAGE) {' | cmp - <(awk 'NR==140' "$TARGET") || { echo "G1 FAIL anchor NR=140"; exit 2; }
printf '%s\n' 'function SENDINSTRUCTION(RECIPIENT, TYPEARG, PAYLOAD, TAG, SENDER, RESPONSESPEC, CONTEXT, WAITMODE) {' | cmp - <(awk 'NR==529' "$TARGET") || { echo "G1 FAIL anchor NR=529"; exit 2; }
printf '%s\n' 'function SENDRESPONSE(RECIPIENT, TAG, RESULT, SENDER, RESPONSETYPE) {' | cmp - <(awk 'NR==609' "$TARGET") || { echo "G1 FAIL anchor NR=609"; exit 2; }
printf '%s\n' 'MAILCONSUMERSCHEDULE();' | cmp - <(awk 'NR==749' "$TARGET") || { echo "G1 FAIL anchor NR=749"; exit 2; }
echo "G1 PASS anchors 26,50,140,529,609,749 match; baseline 751 lines"
SHA_BEFORE="$(sha256sum "$TARGET" | awk '{print $1}')"
echo "baseline sha256: $SHA_BEFORE"

echo "== build staged: part1 + original 159..528 + new SENDINSTRUCTION + original 608..751 =="
cat "$PART1" > "$STAGED"
awk 'NR>=159 && NR<=528' "$TARGET" >> "$STAGED"
cat "$SEND" >> "$STAGED"
awk 'NR>=608 && NR<=751' "$TARGET" >> "$STAGED"

echo "== G2 syntax: node --check on staged =="
node --check "$STAGED"
echo "G2 PASS node --check exit 0"

echo "== G3 dataflow: terminated top-level declaration inventory =="
awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$TARGET" | sort > "$TMPO"
awk 'match($0,/^(function|var)[[:space:]]+[A-Za-z0-9_$]+/) { s=substr($0,RSTART,RLENGTH); sub(/^(function|var)[[:space:]]+/,"",s); print s }' "$STAGED" | sort > "$TMPN"
REMOVED="$(comm -23 "$TMPO" "$TMPN" | tr '\n' ' ' | sed 's/ $//')"
ADDED="$(comm -13 "$TMPO" "$TMPN" | tr '\n' ' ' | sed 's/ $//')"
echo "removed: [$REMOVED]"
echo "added:   [$ADDED]"
[ -z "$REMOVED" ] || { echo "G3 FAIL unexpected removals"; exit 2; }
EXPECT_ADDED="MAILACTORBUILD MAILACTORINTERFACE MAILACTORRESOLVETYPE"
ADDED_SORTED="$(printf '%s\n' $ADDED | sort | tr '\n' ' ' | sed 's/ $//')"
EXPECT_SORTED="$(printf '%s\n' $EXPECT_ADDED | sort | tr '\n' ' ' | sed 's/ $//')"
[ "$ADDED_SORTED" = "$EXPECT_SORTED" ] || { echo "G3 FAIL added delta mismatch: got [$ADDED_SORTED] expected [$EXPECT_SORTED]"; exit 2; }
echo "G3 PASS declaration delta equals predicted additions, none removed"

echo "== G4 contract: provides/consumes census (terminated tokens) =="
PROVIDES="GENERATETAG SENDINSTRUCTION SENDRESPONSE WAITFORMAILBOX MAILGETACTIONSTATUS REGISTERACTORMESSAGE RESOLVEHANDLER EXTRACTPAYLOAD INVOKEHANDLER BROADCASTNAMES MAILACTORVALIDATE MAILACTORINTERFACES MAILACTORRESOLVETYPE MAILACTORINTERFACE MAILACTORBUILD"
MISSING=""
for N in $PROVIDES; do
  if ! awk -v n="$N" 'index($0, "function " n "(") == 1 || index($0, "var " n " =") == 1 { found=1 } END { exit (found==1 ? 0 : 1) }' "$STAGED"; then
    MISSING="$MISSING $N"
  fi
done
[ -z "$MISSING" ] || { echo "G4 FAIL missing provides:$MISSING"; exit 2; }
echo "G4 PASS provides present: $(printf '%s\n' $PROVIDES | wc -l) names"
for SYM in MAILPARSE MESSAGEENVELOPEKEYS MAILACTORVOCABULARY; do
  CNT="$(awk -v s="$SYM" 'index($0, s) > 0 { c++ } END { print c+0 }' "$STAGED")"
  echo "G4 consume census $SYM occurrences: $CNT"
  [ "$CNT" -gt 0 ] || { echo "G4 FAIL consume $SYM absent"; exit 2; }
done
if ! awk 'index($0,"var MAILACTORENVELOPEKEYS = MESSAGEENVELOPEKEYS;") == 1 { found=1 } END { exit (found==1?0:1) }' "$STAGED"; then
  echo "G4 FAIL envelope alias line missing"; exit 2
fi
echo "G4 PASS envelope alias single-source line present"
echo "G4 note: provides row bootloader.js:116-121 not yet extended -> predicted delta T7.1"

echo "== write (single cp) =="
cp "$STAGED" "$TARGET"
SHA_AFTER="$(sha256sum "$TARGET" | awk '{print $1}')"
LINES_AFTER="$(wc -l < "$TARGET")"
echo "G1-G4 PASS; sha $SHA_BEFORE -> $SHA_AFTER; lines $LINES_BEFORE -> $LINES_AFTER"
