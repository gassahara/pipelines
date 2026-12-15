#!/bin/bash
set -u
FILE="js/bootloader.js"
INSTRUCTION_ID="INS-02"
PROPOSAL_REF="P1,P8"
PLAN_REF="PLAN-st/2a,PLAN-st/2b"
ORDER="2"
EXPECTED_SHA256="8596a3d6da53344cb44aa599721d04cc163c8bc108bd2ff2b47a2d40ca4f50a1"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT

# Gate 1 correctness: sha + anchors
ds=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
awk 'NR==335' "$FILE" | grep -qxF '  ] },' || { echo "GATE1 FAIL line335"; exit 2; }
awk 'NR==336' "$FILE" | grep -qF "factory/panelheuristics.js" || { echo "GATE1 FAIL line336"; exit 2; }
awk 'NR==259' "$FILE" | grep -qF "'RECOVER', 'PING', 'REGISTEREVENTLISTENER'," || { echo "GATE1 FAIL line259"; exit 2; }
n=$(grep -cF "  ] }," "$FILE" || true)

cp "$FILE" "$TMP/orig.js"
# op 1 (PLAN-st/2b): insert manifest row after line 335
cat > "$TMP/newrow" <<'EOF'
  { src: 'factory/blockcompilerstriggers.js',
    requires: ['registerblockcompilerextension'],
    provides: [
      'TRIGGERBLOCKKINDS', 'TRIGGERELEMENTEVENTS', 'TRIGGERWINDOWEVENTS',
      'TRIGGEREVENTALIASES', 'TRIGGERLISTCONTAINS', 'TRIGGERFAIL',
      'TRIGGERELEMENTCOMPILER', 'TRIGGERWINDOWCOMPILER', 'TRIGGERLOCATIONCOMPILER',
      'TRIGGERVIEWPORTCOMPILER', 'TRIGGERTIMECOMPILER'
    ] },
EOF
{ head -n 335 "$TMP/orig.js"; cat "$TMP/newrow"; tail -n +336 "$TMP/orig.js"; } > "$TMP/step1.js"
# op 2 (PLAN-st/2a): replace line 259 (unchanged index)
cat > "$TMP/new259" <<'EOF'
    'RECOVER', 'PING', 'REGISTEREVENTLISTENER', 'UNREGISTERTRIGGER',
EOF
{ head -n 258 "$TMP/step1.js"; cat "$TMP/new259"; tail -n +260 "$TMP/step1.js"; } > "$TMP/staged.js"

# Gate 2 syntax
node --check "$TMP/staged.js" || { echo "GATE2 FAIL"; exit 2; }

# Gate 3 dataflow: decls identical
decls() { awk 'substr($0,1,4)=="var "{n=$2; sub(/=.*/,"",n); print "var " n; next} substr($0,1,9)=="function "{n=$2; sub(/\(.*/,"",n); print "function " n}' "$1" | LC_ALL=C sort; }
decls "$TMP/orig.js" > "$TMP/d_before"
decls "$TMP/staged.js" > "$TMP/d_after"
cmp -s "$TMP/d_before" "$TMP/d_after" || { echo "GATE3 FAIL decls"; exit 2; }

# Gate 4 contract
r1=$(grep -cF "{ src: '" "$TMP/staged.js" || true)
r2=$(grep -oF "    'RECOVER', 'PING', 'REGISTEREVENTLISTENER', 'UNREGISTERTRIGGER'," "$TMP/staged.js" | awk 'END{print NR+0}')
r3=$(grep -oF "src: 'factory/blockcompilerstriggers.js'," "$TMP/staged.js" | awk 'END{print NR+0}')
r4=$(grep -oF "src: 'factory/blockcompiler.js'," "$TMP/staged.js" | awk 'END{print NR+0}')
[ "$r1" = "75" ] || { echo "GATE4 FAIL srows=$r1"; exit 2; }
[ "$r2" = "1" ] || { echo "GATE4 FAIL unreg=$r2"; exit 2; }
[ "$r3" = "1" ] || { echo "GATE4 FAIL newrow=$r3"; exit 2; }
[ "$r4" = "1" ] || { echo "GATE4 FAIL hostrow=$r4"; exit 2; }

mv "$TMP/staged.js" "$FILE" || exit 2
LINES=$(awk 'END{print NR}' "$FILE")
SHA=$(sha256sum "$FILE" | awk '{print $1}')
echo "INS-02 | $FILE | lines 626 -> $LINES | sha $SHA | exit 0"
exit 0
