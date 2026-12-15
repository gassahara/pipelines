#!/bin/bash
set -u
FILE="js/actors/hypervisoractor.js"
INSTRUCTION_ID="INS-07"
PROPOSAL_REF="P6"
PLAN_REF="PLAN-st/7"
ORDER="7"
EXPECTED_SHA256="1da05ca63452746c121a944e4679134b3b93ed8dd32bb96e3069fa84e56c2efc"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT

ds=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
awk 'NR==280' "$FILE" | grep -qF "function HYPERVISORBEHAVIOREVENTTRIGGERED(ENV, ARGS) {" || { echo "GATE1 FAIL 280"; exit 2; }
awk 'NR==300' "$FILE" | grep -qxF "}" || { echo "GATE1 FAIL 300"; exit 2; }
cp "$FILE" "$TMP/orig.js"

cat > "$TMP/repl" <<'EOF'
function HYPERVISORBEHAVIOREVENTTRIGGERED(ENV, ARGS) {
  if (!ARGS.STAGE) {
    logwarn(ENV, '[HYPERVISOR]', 'EVENTTRIGGERED received without STAGE; no walk performed',
      'PIPELINEID:', ARGS.PIPELINEID, 'STAGEID:', ARGS.STAGEID);
    return ENV;
  }
  var ISOLATEDENV = {};
  Object.keys(ARGS.ENV || {}).forEach(function(K) { ISOLATEDENV[K] = ARGS.ENV[K]; });
  var PAYLOAD = (ARGS.EVENTPAYLOAD && typeof ARGS.EVENTPAYLOAD === 'object') ? ARGS.EVENTPAYLOAD : {};
  var COPY = {};
  Object.keys(PAYLOAD).forEach(function(K) { COPY[K] = PAYLOAD[K]; });
  ISOLATEDENV.triggerevent = COPY;
  return orchestratestage(
    ARGS.STAGE,
    ARGS.PIPELINEID || 'event',
    ISOLATEDENV,
    ARGS.STAGEPATH || [],
    ARGS.OPTIONS || {},
    true
  ).then(function(RESOLVED) {
    var NEXTENV = {};
    Object.keys(RESOLVED || {}).forEach(function(K) { NEXTENV[K] = RESOLVED[K]; });
    return NEXTENV;
  });
}
EOF
{ head -n 279 "$TMP/orig.js"; cat "$TMP/repl"; tail -n +301 "$TMP/orig.js"; } > "$TMP/staged.js"
node --check "$TMP/staged.js" || { echo "GATE2 FAIL"; exit 2; }

decls() { awk 'substr($0,1,4)=="var "{n=$2; sub(/=.*/,"",n); print "var " n; next} substr($0,1,9)=="function "{n=$2; sub(/\(.*/,"",n); print "function " n}' "$1" | LC_ALL=C sort; }
decls "$TMP/orig.js" > "$TMP/d_before"; decls "$TMP/staged.js" > "$TMP/d_after"
cmp -s "$TMP/d_before" "$TMP/d_after" || { echo "GATE3 FAIL decls"; exit 2; }

c1=$(grep -oF "ISOLATEDENV.triggerevent = COPY;" "$TMP/staged.js" | awk 'END{print NR+0}')
c2=$(grep -oF "Object.keys(PAYLOAD).forEach" "$TMP/staged.js" | awk 'END{print NR+0}')
c3=$(grep -oF "EVENTTRIGGEREDTYPE = messagetype('EVENTTRIGGERED'," "$TMP/staged.js" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL te=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL copy=$c2"; exit 2; }
[ "$c3" = "1" ] || { echo "GATE4 FAIL type=$c3"; exit 2; }

mv "$TMP/staged.js" "$FILE" || exit 2
LINES=$(awk 'END{print NR}' "$FILE"); SHA=$(sha256sum "$FILE" | awk '{print $1}')
echo "INS-07 | $FILE | lines 466 -> $LINES | sha $SHA | exit 0"
exit 0
