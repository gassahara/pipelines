#!/bin/bash
set -u
FILE="docs/DEV-ACTORS-RENDER.md"
INSTRUCTION_ID="INS-10"
PROPOSAL_REF="P1,P8"
PLAN_REF="PLAN-st/10.1"
ORDER="10"
EXPECTED_SHA256="f3a6b407bef8bf8289a8471f40227ab41421c132d888689669fad0e50633eeb8"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT
ds=$(sha256sum "$FILE" | awk '{print $1}'); [ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
cp "$FILE" "$TMP/cur"
r() {
  printf '%s' "$2" > "$TMP/old"; printf '%s' "$3" > "$TMP/new"
  awk -v o="$TMP/old" -v n="$TMP/new" 'BEGIN{getline OLD < o; getline NEW < n} {i=index($0,OLD); if(i>0){print substr($0,1,i-1) NEW substr($0,i+length(OLD)); c++; next} print} END{if(c!=1){print "MATCH FAIL" > "/dev/stderr"; exit 3}}' "$TMP/cur" > "$TMP/next" || exit 2
  mv "$TMP/next" "$TMP/cur"
}
r 1 "The command surface is 72 distinct types. The host's \`types\` array (\`js/bootloader.js:251-270\`) holds 73 entries and 72" "The command surface is 73 distinct types. The host's \`types\` array (\`js/bootloader.js:251-270\`) holds 74 entries and 73"
r 2 "distinct: \`GETLAYOUT\` appears twice, at \`:255\` and \`:269\`. Those 72 are exactly the 72" "distinct: \`GETLAYOUT\` appears twice, at \`:255\` and \`:269\`. Those 73 are exactly the 73"
r 3 "11, legibility 1, io 12, canonical 1, relayout 1, containers 6. Seventy are defined by the members as \`messagetype(…)\`;" "11, legibility 1, io 13, canonical 1, relayout 1, containers 6. Seventy-one are defined by the members as \`messagetype(…)\`;"
r 4 "The owner's surface is the 73-entry \`types\` array at the manifest (\`js/bootloader.js:251-270\`), mirrored in the script as \`RENDERACTORNAMES\` (\`:29-106\`) — 74 entries, 73 distinct," "The owner's surface is the 74-entry \`types\` array at the manifest (\`js/bootloader.js:251-270\`), mirrored in the script as \`RENDERACTORNAMES\` (\`:29-106\`) — 75 entries, 74 distinct,"
cat >> "$TMP/cur" <<'EOF'

## Trigger block extensions (P1–P9)

Five trigger block types extend the compiler table at boot from `js/factory/blockcompilerstriggers.js` (manifest row `js/bootloader.js:336-343`): `triggerelement`, `triggerwindow`, `triggerlocation`, `triggerviewport`, `triggertime`. The render slice carries `TRIGGERS` and `TRIGGEROBSERVERS` (`js/actors/renderactorprimitives.js:98-112`). The events member now adds `TRIGGERKINDOBSERVERS`, `TRIGGERKEY`, `TRIGGERMAPOF`, `TRIGGERFIRE`, `TRIGGERMATCHING`, `ENSUREWINDOWTRIGGEROBSERVER`, `TRIGGERWINDOWDISPATCH` and `ENSUREWINDOWKINDS` (`js/actors/renderactorevents.js:36-127`); `ENSUREEVENTOBSERVER` (`:134-186`) keeps the three document capture binds for `click`/`input`/`change`, skips `hover`/`mouseexit` in the document handler, and the legacy GC `domevent` path is preserved. The io member adds the `UNREGISTERTRIGGER` type and `RENDERHANDLER_UNREGISTERTRIGGER` (`js/actors/renderactorhandlerio.js:331-358`), and `RENDERHANDLER_REGISTEREVENTLISTENER` (`:231-306`) now builds a per-kind trigger record with timers and element-bound hover listeners. `RENDERACTORNAMES` gains `UNREGISTERTRIGGER` (`js/actors/renderactor.js:61`), so the owner's `types` array holds 74 entries / 73 distinct and the names object 75 entries / 74 distinct. Line citations in the earlier sections of this document predate the P1–P9 edits (CB12 drift notice) and were not renumbered.
EOF
node --check /dev/null 2>/dev/null || true
h=$(grep -cF "## " "$TMP/cur"); [ "$h" -ge 8 ] || { echo "GATE2 FAIL headings=$h"; exit 2; }
c1=$(grep -oF "73 distinct types" "$TMP/cur" | awk 'END{print NR+0}')
c2=$(grep -oF "74 entries / 73 distinct" "$TMP/cur" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL types=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL count=$c2"; exit 2; }
mv "$TMP/cur" "$FILE" || exit 2
echo "INS-10 | $FILE | sha $(sha256sum "$FILE" | awk '{print $1}') | exit 0"
