#!/bin/bash
set -u
FILE="js/actors/renderactorprimitives.js"
INSTRUCTION_ID="INS-03"
PROPOSAL_REF="P3"
PLAN_REF="PLAN-st/3"
ORDER="3"
EXPECTED_SHA256="de347ad2c1aea6a0a995b75af5e4fcd44304fade5fa1e79d5e2c4720b404d4df"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT

ds=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
awk 'NR==99' "$FILE" | grep -qF "return ENSUREENVSLICE(ENV, 'render', function() {" || { echo "GATE1 FAIL 99"; exit 2; }
awk 'NR==109' "$FILE" | grep -qF "});" || { echo "GATE1 FAIL 109"; exit 2; }
cp "$FILE" "$TMP/orig.js"

cat > "$TMP/repl" <<'EOF'
  return ENSUREENVSLICE(ENV, 'render', function() {
    return {
      HTML: '',
      VIEWPORT: null,
      ACTORREGISTRY: null,
      GC: (typeof CREATEGARBAGECOLLECTOR === 'function' ? CREATEGARBAGECOLLECTOR() : {}),
      TRIGGEROBSERVERINSTALLED: false,
      TRIGGERGCSCHEDULED: false,
      TRIGGERS: (typeof CREATETRIGGERREGISTRY === 'function' ? CREATETRIGGERREGISTRY() : null),
      TRIGGEROBSERVERS: {},
      SCRIPTTAGS: []
    };
  });
EOF
{ head -n 98 "$TMP/orig.js"; cat "$TMP/repl"; tail -n +110 "$TMP/orig.js"; } > "$TMP/staged.js"
node --check "$TMP/staged.js" || { echo "GATE2 FAIL"; exit 2; }

decls() { awk 'substr($0,1,4)=="var "{n=$2; sub(/=.*/,"",n); print "var " n; next} substr($0,1,9)=="function "{n=$2; sub(/\(.*/,"",n); print "function " n}' "$1" | LC_ALL=C sort; }
decls "$TMP/orig.js" > "$TMP/d_before"; decls "$TMP/staged.js" > "$TMP/d_after"
cmp -s "$TMP/d_before" "$TMP/d_after" || { echo "GATE3 FAIL decls"; exit 2; }

c1=$(grep -oF "TRIGGERS:" "$TMP/staged.js" | awk 'END{print NR+0}')
c2=$(grep -oF "TRIGGEROBSERVERS:" "$TMP/staged.js" | awk 'END{print NR+0}')
c3=$(grep -oF "CREATETRIGGERREGISTRY()" "$TMP/staged.js" | awk 'END{print NR+0}')
c4=$(grep -oF "HTML: ''" "$TMP/staged.js" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL TRIGGERS=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL OBS=$c2"; exit 2; }
[ "$c3" = "1" ] || { echo "GATE4 FAIL CT=$c3"; exit 2; }
[ "$c4" = "1" ] || { echo "GATE4 FAIL HTML=$c4"; exit 2; }

mv "$TMP/staged.js" "$FILE" || exit 2
LINES=$(awk 'END{print NR}' "$FILE"); SHA=$(sha256sum "$FILE" | awk '{print $1}')
echo "INS-03 | $FILE | lines 224 -> $LINES | sha $SHA | exit 0"
exit 0
