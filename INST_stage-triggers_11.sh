#!/bin/bash
set -u
FILE="docs/SYSTEM-MAP.md"
INSTRUCTION_ID="INS-11"
PROPOSAL_REF="P1,P8"
PLAN_REF="PLAN-st/10.2"
ORDER="11"
EXPECTED_SHA256="be957207cbdad21585e86235d7fe4509c860b582068481a62d71832f40d0c47e"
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
r 1 "# SYSTEM-MAP — the 74 manifest entries, one per row" "# SYSTEM-MAP — the 75 manifest entries, one per row"
r 2 "74 rows, in manifest order, one per entry." "75 rows, in manifest order, one per entry."
r 3 "- **COMPILERS — 5** · the five extensions that register themselves on the host — every one of the five names" "- **COMPILERS — 6** · the six extensions that register themselves on the host — every one of the six names"
r 4 "\`registerblockcompilerextension\` in its \`requires\` (\`:360\`, \`:391\`, \`:402\`, \`:408\`, \`:430\`)." "\`registerblockcompilerextension\` in its \`requires\` (\`:337\`, \`:360\`, \`:391\`, \`:402\`, \`:408\`, \`:430\`)."
r 5 "KERNEL 8 + LANGUAGE 4 + DECLARATION 8 + COMPILERS 5 = 25" "KERNEL 8 + LANGUAGE 4 + DECLARATION 8 + COMPILERS 6 = 26"
r 6 "8 + 4 + 8 + 5 + 8 + 16 + 14 + 11 = 74" "8 + 4 + 8 + 6 + 8 + 16 + 14 + 11 = 75"
r 7 "- **872** provides names over 74 rows, **854** distinct." "- **883** provides names over 75 rows, **865** distinct."
r 8 "- **90** \`requires\` names on **12** rows" "- **91** \`requires\` names on **13** rows"
r 9 "\`RENDERACTOR\`'s \`types\` array holds **73 entries, 72 distinct**: \`GETLAYOUT\` appears at \`:255\` and again at \`:269\`." "\`RENDERACTOR\`'s \`types\` array holds **74 entries, 73 distinct**: \`GETLAYOUT\` appears at \`:255\` and again at \`:269\`."
r 10 "73 entries / 72 distinct, never as 73 types." "74 entries / 73 distinct, never as 74 types."
# insert table row after the blockcompiler.js row
awk '{print} index($0,"| `factory/blockcompiler.js` | DECLARATION | 10 | — | — | `DEV-DECLARATION.md` |")==1 {print "| `factory/blockcompilerstriggers.js` | COMPILERS | 11 | registerblockcompilerextension | — | `DEV-COMPILERS.md` |"}' "$TMP/cur" > "$TMP/next" || exit 2
mv "$TMP/next" "$TMP/cur"
cat >> "$TMP/cur" <<'EOF'

Note (P1–P9 materialisation): the manifest now carries 75 rows; `factory/blockcompilerstriggers.js` (COMPILERS, 11 provides, requires `registerblockcompilerextension`) was inserted after `factory/blockcompiler.js` (`js/bootloader.js:336-343`), the `RENDERACTOR` `types` array gained `UNREGISTERTRIGGER` (`js/bootloader.js:259`, 74 entries / 73 distinct), and line citations elsewhere in this document predate the edits (CB12 drift notice).
EOF
h=$(grep -cF "| " "$TMP/cur"); [ "$h" -ge 75 ] || { echo "GATE2 FAIL rows=$h"; exit 2; }
c1=$(grep -oF "| \`factory/blockcompilerstriggers.js\` | COMPILERS | 11 |" "$TMP/cur" | awk 'END{print NR+0}')
c2=$(grep -oF "= 75" "$TMP/cur" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL row=$c1"; exit 2; }
[ "$c2" -ge "1" ] || { echo "GATE4 FAIL sum=$c2"; exit 2; }
mv "$TMP/cur" "$FILE" || exit 2
echo "INS-11 | $FILE | sha $(sha256sum "$FILE" | awk '{print $1}') | exit 0"
