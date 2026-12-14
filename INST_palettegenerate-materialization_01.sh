#!/usr/bin/env bash
set -u
cd "$(dirname "$0")"
FILE="js/actors/renderactorhandlertheme.js"
INSTRUCTION_ID="INS-01"
PROPOSAL_REF="P1"
PLAN_REF="PLAN-palettegenerate-materialization#F1/OP1"
ORDER="1"
EXPECTED_SHA256="15a738d5d9ec5ad3822bad473b5fb6659634db789e693d1c6eb963ce263855e9"

TMP=$(mktemp -d "js/actors/.inst01.XXXXXX") || exit 10
STAGED="$TMP/renderactorhandlertheme.js"
cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT
fail() { echo "REFUSED ${INSTRUCTION_ID} ${FILE} $1"; exit "${2:-20}"; }

ACTUAL=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ACTUAL" = "$EXPECTED_SHA256" ] || fail "sha mismatch expected $EXPECTED_SHA256 got $ACTUAL" 11

awk 'NR>=1 && NR<=4' "$FILE" > "$TMP/span"
cat > "$TMP/expected" <<'EOF'
var PALETTEGENERATETYPE = messagetype('PALETTEGENERATE', {
  RULESET: functiontype(),
  OVERRIDES: optionaltype(objecttype())
});
EOF
cmp -s "$TMP/span" "$TMP/expected" || fail "correctness span L1-L4 mismatch" 12
[ "$(grep -cF "var PALETTEGENERATETYPE = messagetype('PALETTEGENERATE', {" "$FILE")" = "1" ] || fail "anchor count != 1" 13

{ head -n 1 "$FILE"; printf '%s\n' "  ID: optionaltype(stringtype()),"; tail -n +2 "$FILE"; } > "$STAGED"

node --check "$STAGED" || fail "syntax gate failed" 14

[ "$(grep -cF "  ID: optionaltype(stringtype())," "$STAGED")" = "1" ] || fail "ID line count != 1" 15
[ "$(grep -cF "  RULESET: functiontype()," "$STAGED")" = "1" ] || fail "RULESET line count != 1" 16
[ "$(grep -cF "  OVERRIDES: optionaltype(objecttype())" "$STAGED")" = "1" ] || fail "OVERRIDES line count != 1" 17
LINES_AFTER=$(awk 'END{print NR}' "$STAGED")
[ "$LINES_AFTER" = "181" ] || fail "line count $LINES_AFTER != 181" 18
awk 'NR>=2' "$FILE" > "$TMP/orig_tail"
awk 'NR>=3' "$STAGED" > "$TMP/new_tail"
cmp -s "$TMP/orig_tail" "$TMP/new_tail" || fail "postcondition tail not preserved" 19

awk '$1=="function"||$1=="var"{print $1,$2}' "$FILE" > "$TMP/decl_before"
awk '$1=="function"||$1=="var"{print $1,$2}' "$STAGED" > "$TMP/decl_after"
cmp -s "$TMP/decl_before" "$TMP/decl_after" || fail "dataflow declaration inventory differs" 20

count() { grep -F -o -- "$1" "$2" | awk 'END{print NR}'; }
P_B=$(count "optionaltype(" "$FILE"); P_A=$(count "optionaltype(" "$STAGED")
[ "$P_A" -eq $((P_B+1)) ] || fail "census optionaltype( delta not +1 ($P_B -> $P_A)" 21
S_B=$(count "stringtype()" "$FILE"); S_A=$(count "stringtype()" "$STAGED")
[ "$S_A" -eq $((S_B+1)) ] || fail "census stringtype() delta not +1 ($S_B -> $S_A)" 22
F_B=$(count "functiontype(" "$FILE"); F_A=$(count "functiontype(" "$STAGED")
[ "$F_A" -eq "$F_B" ] || fail "census functiontype( changed ($F_B -> $F_A)" 23
O_B=$(count "objecttype(" "$FILE"); O_A=$(count "objecttype(" "$STAGED")
[ "$O_A" -eq "$O_B" ] || fail "census objecttype( changed ($O_B -> $O_A)" 24
M_B=$(count "messagetype(" "$FILE"); M_A=$(count "messagetype(" "$STAGED")
[ "$M_A" -eq "$M_B" ] || fail "census messagetype( changed ($M_B -> $M_A)" 25

echo "GATE1 correctness PASS span L1-L4"
echo "GATE2 syntax PASS node --check staged"
echo "GATE3 dataflow PASS top-level inventory identical"
echo "GATE4 contract PASS census optionaltype( $P_B->$P_A stringtype() $S_B->$S_A functiontype( $F_B->$F_A objecttype( $O_B->$O_A messagetype( $M_B->$M_A"
echo "POSTCONDITIONS PASS ID line 1, RULESET line 1, OVERRIDES line 1, lines 180->181, tail preserved"

mv "$STAGED" "$FILE" || fail "commit mv failed" 26
NEW_SHA=$(sha256sum "$FILE" | awk '{print $1}')
NEW_LINES=$(awk 'END{print NR}' "$FILE")
echo "TRACE $INSTRUCTION_ID | $PROPOSAL_REF | $PLAN_REF | $FILE | lines 180 -> $NEW_LINES | sha $NEW_SHA | exit 0"
exit 0
