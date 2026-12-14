#!/usr/bin/env bash
set -u
cd "$(dirname "$0")"
FILE="js/factory/blockcompilersblocks.js"
FILE1="js/actors/renderactorhandlertheme.js"
FILE1_POST_SHA="7feda94bd5920b95b5b03cfa7bf8975039ea0b7a34fa8d54813f83f775fe8964"
INSTRUCTION_ID="INS-02"
PROPOSAL_REF="P2"
PLAN_REF="PLAN-palettegenerate-materialization#F2/OP1"
ORDER="2"
EXPECTED_SHA256="a6d3fa91e99518a8a0580526fb1a19162297ee7d21342bb5fef24b43f5e78566"

TMP=$(mktemp -d "js/factory/.inst02.XXXXXX") || exit 10
STAGED="$TMP/blockcompilersblocks.js"
cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT
fail() { echo "REFUSED ${INSTRUCTION_ID} ${FILE} $1"; exit "${2:-20}"; }

ACTUAL=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ACTUAL" = "$EXPECTED_SHA256" ] || fail "sha mismatch expected $EXPECTED_SHA256 got $ACTUAL" 11

awk 'NR>=225 && NR<=228' "$FILE" > "$TMP/span_rules"
cat > "$TMP/exp_rules" <<'EOF'
      var resolvedrules = props.rules;
      if (typeof props.rules === 'string' && (containspathaccessorchars(props.rules) || (sig.inputs || []).indexOf(props.rules) !== -1)) {
        resolvedrules = compilepathaccessor(props.rules)(env);
      }
EOF
cmp -s "$TMP/span_rules" "$TMP/exp_rules" || fail "correctness span L225-L228 mismatch" 12

awk 'NR>=332 && NR<=335' "$FILE" > "$TMP/span_pal"
cat > "$TMP/exp_pal" <<'EOF'
      if (cmd === 'palettegenerate') {
        outbound.RULESET = props.ruleset;
        outbound.OVERRIDES = props.overrides;
      }
EOF
cmp -s "$TMP/span_pal" "$TMP/exp_pal" || fail "correctness span L332-L335 mismatch" 13

[ "$(grep -cF "      var resolvedaxes = props.axes;" "$FILE")" = "1" ] || fail "anchor L229 count != 1" 14
[ "$(grep -cF "      if (cmd === 'palettegenerate') {" "$FILE")" = "1" ] || fail "palettegenerate guard count != 1" 15

cat > "$TMP/insert" <<'EOF'
      var resolvedruleset = props.ruleset;
      if (typeof props.ruleset === 'string' && (containspathaccessorchars(props.ruleset) || (sig.inputs || []).indexOf(props.ruleset) !== -1)) {
        resolvedruleset = compilepathaccessor(props.ruleset)(env);
      }
      var resolvedoverrides = props.overrides;
      if (typeof props.overrides === 'string' && (containspathaccessorchars(props.overrides) || (sig.inputs || []).indexOf(props.overrides) !== -1)) {
        resolvedoverrides = compilepathaccessor(props.overrides)(env);
      }
EOF
cat > "$TMP/repl" <<'EOF'
        outbound.RULESET = resolvedruleset;
        outbound.OVERRIDES = resolvedoverrides;
EOF

{ head -n 228 "$FILE"; cat "$TMP/insert"; awk 'NR>=229 && NR<=332' "$FILE"; cat "$TMP/repl"; awk 'NR>=335' "$FILE"; } > "$STAGED"

node --check "$STAGED" || fail "syntax gate failed" 16

[ "$(grep -cF "      var resolvedrules = props.rules;" "$STAGED")" = "1" ] || fail "sibling resolvedrules lost" 17
[ "$(grep -cF "      var resolvedruleset = props.ruleset;" "$STAGED")" = "1" ] || fail "resolvedruleset var line count != 1" 18
[ "$(grep -cF "      var resolvedoverrides = props.overrides;" "$STAGED")" = "1" ] || fail "resolvedoverrides var line count != 1" 19
[ "$(grep -cF "        outbound.RULESET = resolvedruleset;" "$STAGED")" = "1" ] || fail "new RULESET assignment count != 1" 20
[ "$(grep -cF "        outbound.OVERRIDES = resolvedoverrides;" "$STAGED")" = "1" ] || fail "new OVERRIDES assignment count != 1" 21
[ "$(grep -cF "        outbound.RULESET = props.ruleset;" "$STAGED")" = "0" ] || fail "old RULESET assignment still present" 22
[ "$(grep -cF "        outbound.OVERRIDES = props.overrides;" "$STAGED")" = "0" ] || fail "old OVERRIDES assignment still present" 23
[ "$(grep -cF "      if (cmd === 'palettegenerate') {" "$STAGED")" = "1" ] || fail "guard lost" 24
LINES_AFTER=$(awk 'END{print NR}' "$STAGED")
[ "$LINES_AFTER" = "636" ] || fail "line count $LINES_AFTER != 636" 25
head -n 228 "$FILE" > "$TMP/orig_head"
head -n 228 "$STAGED" > "$TMP/new_head"
cmp -s "$TMP/orig_head" "$TMP/new_head" || fail "head lines 1-228 not preserved" 26
awk 'NR>=335' "$FILE" > "$TMP/orig_tail"
awk 'NR>=343' "$STAGED" > "$TMP/new_tail"
cmp -s "$TMP/orig_tail" "$TMP/new_tail" || fail "tail lines 335+ not preserved" 27

awk 'substr($0,1,9)=="function "||substr($0,1,4)=="var "{print $1,$2}' "$FILE" > "$TMP/decl_before"
awk 'substr($0,1,9)=="function "||substr($0,1,4)=="var "{print $1,$2}' "$STAGED" > "$TMP/decl_after"
cmp -s "$TMP/decl_before" "$TMP/decl_after" || fail "dataflow declaration inventory differs" 28

count() { grep -F -o -- "$1" "$2" | awk 'END{print NR}'; }
C_B=$(count "compilepathaccessor(" "$FILE"); C_A=$(count "compilepathaccessor(" "$STAGED")
[ "$C_A" -eq $((C_B+2)) ] || fail "census compilepathaccessor( delta not +2 ($C_B -> $C_A)" 29
H_B=$(count "containspathaccessorchars(" "$FILE"); H_A=$(count "containspathaccessorchars(" "$STAGED")
[ "$H_A" -eq $((H_B+2)) ] || fail "census containspathaccessorchars( delta not +2 ($H_B -> $H_A)" 30
R_B=$(count "outbound.RULESET = props.ruleset;" "$FILE"); R_A=$(count "outbound.RULESET = props.ruleset;" "$STAGED")
[ "$R_B" -eq 1 ] && [ "$R_A" -eq 0 ] || fail "census old RULESET assignment not 1->0 ($R_B -> $R_A)" 31
V_B=$(count "outbound.OVERRIDES = props.overrides;" "$FILE"); V_A=$(count "outbound.OVERRIDES = props.overrides;" "$STAGED")
[ "$V_B" -eq 1 ] && [ "$V_A" -eq 0 ] || fail "census old OVERRIDES assignment not 1->0 ($V_B -> $V_A)" 32
N1_B=$(count "outbound.RULESET = resolvedruleset;" "$FILE"); N1_A=$(count "outbound.RULESET = resolvedruleset;" "$STAGED")
[ "$N1_B" -eq 0 ] && [ "$N1_A" -eq 1 ] || fail "census new RULESET assignment not 0->1 ($N1_B -> $N1_A)" 33
N2_B=$(count "outbound.OVERRIDES = resolvedoverrides;" "$FILE"); N2_A=$(count "outbound.OVERRIDES = resolvedoverrides;" "$STAGED")
[ "$N2_B" -eq 0 ] && [ "$N2_A" -eq 1 ] || fail "census new OVERRIDES assignment not 0->1 ($N2_B -> $N2_A)" 34
T_B=$(count "functiontype(" "$FILE"); T_A=$(count "functiontype(" "$STAGED")
[ "$T_A" -eq "$T_B" ] || fail "census functiontype( changed ($T_B -> $T_A)" 35

F1_ACTUAL=$(sha256sum "$FILE1" | awk '{print $1}')
[ "$F1_ACTUAL" = "$FILE1_POST_SHA" ] || fail "cross-file: file 1 sha $F1_ACTUAL != $FILE1_POST_SHA" 36
[ "$(grep -cF "  ID: optionaltype(stringtype())," "$FILE1")" = "1" ] || fail "cross-file: file 1 ID line count != 1" 37
[ "$(grep -cF "  RULESET: functiontype()," "$FILE1")" = "1" ] || fail "cross-file: file 1 RULESET line count != 1" 38

echo "GATE1 correctness PASS spans L225-L228 and L332-L335"
echo "GATE2 syntax PASS node --check staged"
echo "GATE3 dataflow PASS top-level inventory identical"
echo "GATE4 contract PASS census compilepathaccessor( $C_B->$C_A containspathaccessorchars( $H_B->$H_A oldRULESET $R_B->$R_A oldOVERRIDES $V_B->$V_A newRULESET $N1_B->$N1_A newOVERRIDES $N2_B->$N2_A functiontype( $T_B->$T_A"
echo "CROSS-FILE PASS file1 sha verified and ID/RULESET lines present"
echo "POSTCONDITIONS PASS locals 1 each, old raw assignments absent, guard present, lines 628->636, head and tail preserved"

mv "$STAGED" "$FILE" || fail "commit mv failed" 39
NEW_SHA=$(sha256sum "$FILE" | awk '{print $1}')
NEW_LINES=$(awk 'END{print NR}' "$FILE")
echo "TRACE $INSTRUCTION_ID | $PROPOSAL_REF | $PLAN_REF | $FILE | lines 628 -> $NEW_LINES | sha $NEW_SHA | exit 0"
exit 0
