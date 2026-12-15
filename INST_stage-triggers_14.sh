#!/bin/bash
set -u
FILE="docs/COMPILER-PIPELINE.md"
INSTRUCTION_ID="INS-14"
PROPOSAL_REF="P1"
PLAN_REF="PLAN-st/10.5"
ORDER="14"
EXPECTED_SHA256="ff423b19cc676efb978cc0702230295a7bf0f2a9ea4a10bea4350e538db7e15d"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT
ds=$(sha256sum "$FILE" | awk '{print $1}'); [ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
cp "$FILE" "$TMP/cur"
cat >> "$TMP/cur" <<'EOF'

## 9  TRIGGER BLOCK TYPES (P1–P9 materialisation)

Five trigger block types register through the extension triple exactly as §3 and §7 describe, in `js/factory/blockcompilerstriggers.js` (manifest row `js/bootloader.js:336-343`, requires `registerblockcompilerextension`): one `registerblockcompilerextension('blocktypes', KEY, KEY)` and one `registerblockcompilerextension('compilers', KEY, fn)` per type — ten calls in all. The compilers have the four-argument shape `(MERGED, ID, SIG, INHERITED)` and each returns a one-argument function yielding a frozen trigger value; there is no analyzer entry for the five types.

- `triggerelement`: `sourceid` non-empty string, `event` one of `click`, `input`, `change`, `hover`, `mouseexit`; `hover`/`mouseexit` map to `mouseenter`/`mouseleave` via `TRIGGEREVENTALIASES`.
- `triggerwindow`: `event` one of `resize`, `orientationchange`, `popstate`, `hashchange`.
- `triggerlocation`: no attributes.
- `triggerviewport`: `minwidthdelta` (default 8) and `minheightdelta` (default 0), finite numbers >= 0.
- `triggertime`: `delay` finite number > 0 required, `repeat` boolean default false.

The eleven advertised names are `TRIGGERBLOCKKINDS`, `TRIGGERELEMENTEVENTS`, `TRIGGERWINDOWEVENTS`, `TRIGGEREVENTALIASES`, `TRIGGERLISTCONTAINS`, `TRIGGERFAIL`, and the five compiler functions. `stage.control.trigger` is a block value compiled through `compileblock` by `registereventstage` (`js/factory/pipelineorchestration.js:193-247`); the base block-type count in §3 is unchanged (the five are extension entries). Line citations above that predate the P1–P9 edits are covered by the CB12 drift notice.
EOF
h=$(grep -cF "## " "$TMP/cur"); [ "$h" -ge 9 ] || { echo "GATE2 FAIL headings=$h"; exit 2; }
c1=$(grep -oF "registerblockcompilerextension('blocktypes', KEY, KEY)" "$TMP/cur" | awk 'END{print NR+0}')
c2=$(grep -oF "TRIGGERBLOCKKINDS" "$TMP/cur" | awk 'END{print NR+0}')
[ "$c1" = "2" ] || { echo "GATE4 FAIL reg=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL names=$c2"; exit 2; }
mv "$TMP/cur" "$FILE" || exit 2
echo "INS-14 | $FILE | sha $(sha256sum "$FILE" | awk '{print $1}') | exit 0"
