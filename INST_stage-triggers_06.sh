#!/bin/bash
set -u
FILE="js/actors/renderactor.js"
INSTRUCTION_ID="INS-06"
PROPOSAL_REF="P8"
PLAN_REF="PLAN-st/6"
ORDER="6"
EXPECTED_SHA256="802df97dd66504873c38adbe3b33f5fb9e702a872e420cd3bf8d15496a1bebd3"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT

ds=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
awk 'NR==60' "$FILE" | grep -qF "REGISTEREVENTLISTENER: 'REGISTEREVENTLISTENER'," || { echo "GATE1 FAIL 60"; exit 2; }
cp "$FILE" "$TMP/orig.js"

cat > "$TMP/repl" <<'EOF'
    REGISTEREVENTLISTENER: 'REGISTEREVENTLISTENER',
    UNREGISTERTRIGGER: 'UNREGISTERTRIGGER',
EOF
{ head -n 59 "$TMP/orig.js"; cat "$TMP/repl"; tail -n +61 "$TMP/orig.js"; } > "$TMP/staged.js"
node --check "$TMP/staged.js" || { echo "GATE2 FAIL"; exit 2; }

decls() { awk 'substr($0,1,4)=="var "{n=$2; sub(/=.*/,"",n); print "var " n; next} substr($0,1,9)=="function "{n=$2; sub(/\(.*/,"",n); print "function " n}' "$1" | LC_ALL=C sort; }
decls "$TMP/orig.js" > "$TMP/d_before"; decls "$TMP/staged.js" > "$TMP/d_after"
cmp -s "$TMP/d_before" "$TMP/d_after" || { echo "GATE3 FAIL decls"; exit 2; }

c1=$(grep -oF "    UNREGISTERTRIGGER: 'UNREGISTERTRIGGER'," "$TMP/staged.js" | awk 'END{print NR+0}')
c2=$(grep -oF "    REGISTEREVENTLISTENER: 'REGISTEREVENTLISTENER'," "$TMP/staged.js" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL unreg=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL reg=$c2"; exit 2; }

mv "$TMP/staged.js" "$FILE" || exit 2
LINES=$(awk 'END{print NR}' "$FILE"); SHA=$(sha256sum "$FILE" | awk '{print $1}')
echo "INS-06 | $FILE | lines 282 -> $LINES | sha $SHA | exit 0"
exit 0
