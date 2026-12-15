#!/bin/bash
set -u
FILE="js/typesystem.js"
INSTRUCTION_ID="INS-09"
PROPOSAL_REF="P9"
PLAN_REF="PLAN-st/9"
ORDER="9"
EXPECTED_SHA256="e451da6670685207100a9dbbf98f8abf2a51b8d299860433fa265400bc90fd7d"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT

ds=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
awk 'NR==380' "$FILE" | grep -qF "function validateeventstage(stage) {" || { echo "GATE1 FAIL 380"; exit 2; }
awk 'NR==390' "$FILE" | grep -qxF "}" || { echo "GATE1 FAIL 390"; exit 2; }
awk 'NR==325' "$FILE" | grep -qF "var valid = ['fn', 'api', 'fetch', 'writer', 'domquery', 'io', 'crypto', 'wait', 'executionquery'];" || { echo "GATE1 FAIL 325"; exit 2; }
cp "$FILE" "$TMP/orig.js"

# op descending 1: replace 380-390 validateeventstage
cat > "$TMP/v1" <<'EOF'
function validateeventstage(stage) {
  var errors = [];
  if (!stage.control || stage.control.command !== 'EVENT') return errors;
  var decl = stage.control.trigger;
  if (decl !== undefined && decl !== null) {
    if (typeof decl !== 'object' || decl.element !== 'BLOCK') {
      errors.push('EVENT stage "' + stage.id + '" control.trigger must be a block value');
      return errors;
    }
    var KNOWN = (typeof TRIGGERBLOCKKINDS !== 'undefined') && Object.prototype.hasOwnProperty.call(TRIGGERBLOCKKINDS, decl.type);
    if (typeof decl.type !== 'string' || !KNOWN) {
      errors.push('EVENT stage "' + stage.id + '" control.trigger has unknown trigger block type: ' + String(decl.type));
    }
    return errors;
  }
  if (typeof stage.control.sourceid !== 'string' || stage.control.sourceid.trim() === '') {
    errors.push('EVENT stage "' + stage.id + '" requires control.sourceid (non-empty string)');
  }
  if (typeof stage.control.event !== 'string' || stage.control.event.trim() === '') {
    errors.push('EVENT stage "' + stage.id + '" requires control.event (non-empty string)');
  }
  return errors;
}
EOF
{ head -n 379 "$TMP/orig.js"; cat "$TMP/v1"; tail -n +391 "$TMP/orig.js"; } > "$TMP/step1.js"
# op 2: replace line 325 whitelist
cat > "$TMP/v2" <<'EOF'
  var valid = ['fn', 'api', 'fetch', 'writer', 'domquery', 'io', 'crypto', 'wait', 'executionquery',
    'triggerelement', 'triggerwindow', 'triggerlocation', 'triggerviewport', 'triggertime'];
EOF
{ head -n 324 "$TMP/step1.js"; cat "$TMP/v2"; tail -n +326 "$TMP/step1.js"; } > "$TMP/staged.js"
node --check "$TMP/staged.js" || { echo "GATE2 FAIL"; exit 2; }

decls() { awk 'substr($0,1,4)=="var "{n=$2; sub(/=.*/,"",n); print "var " n; next} substr($0,1,9)=="function "{n=$2; sub(/\(.*/,"",n); print "function " n}' "$1" | LC_ALL=C sort; }
decls "$TMP/orig.js" > "$TMP/d_before"; decls "$TMP/staged.js" > "$TMP/d_after"
cmp -s "$TMP/d_before" "$TMP/d_after" || { echo "GATE3 FAIL decls"; exit 2; }

c1=$(grep -oF "TRIGGERBLOCKKINDS" "$TMP/staged.js" | awk 'END{print NR+0}')
c2=$(grep -oF "'triggerelement', 'triggerwindow', 'triggerlocation', 'triggerviewport', 'triggertime'];" "$TMP/staged.js" | awk 'END{print NR+0}')
c3=$(grep -oF "requires control.sourceid (non-empty string)" "$TMP/staged.js" | awk 'END{print NR+0}')
c4=$(grep -oF "requires control.event (non-empty string)" "$TMP/staged.js" | awk 'END{print NR+0}')
c5=$(grep -oF "function validateeventstage(stage) {" "$TMP/staged.js" | awk 'END{print NR+0}')
[ "$c1" = "2" ] || { echo "GATE4 FAIL k=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL wl=$c2"; exit 2; }
[ "$c3" = "1" ] || { echo "GATE4 FAIL src=$c3"; exit 2; }
[ "$c4" = "1" ] || { echo "GATE4 FAIL evt=$c4"; exit 2; }
[ "$c5" = "1" ] || { echo "GATE4 FAIL vf=$c5"; exit 2; }

mv "$TMP/staged.js" "$FILE" || exit 2
LINES=$(awk 'END{print NR}' "$FILE"); SHA=$(sha256sum "$FILE" | awk '{print $1}')
echo "INS-09 | $FILE | lines 421 -> $LINES | sha $SHA | exit 0"
exit 0
