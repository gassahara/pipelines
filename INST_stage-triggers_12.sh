#!/bin/bash
set -u
FILE="docs/DEV-DECLARATION.md"
INSTRUCTION_ID="INS-12"
PROPOSAL_REF="P1,P2"
PLAN_REF="PLAN-st/10.3"
ORDER="12"
EXPECTED_SHA256="24cb2826af181693e92e9dd927740331eeb75d2db43efd5ca4de3dd7482253e0"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT
ds=$(sha256sum "$FILE" | awk '{print $1}'); [ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
cp "$FILE" "$TMP/cur"
cat > "$TMP/repl" <<'EOF'
*`registereventstage`.* `(stage, pipelinename, stagepath, env, options)` (`:193-247`) dispatches on `stage.control.trigger`: when present it must be a block value (`element: 'BLOCK'`), is compiled through `compileblock` and must yield a frozen trigger value, else the returned promise rejects with `[registereventstage] …` (`:193-211`); when absent the legacy branch still requires `sourceid` and `event`, else rejects with `[registereventstage] EVENT stage missing sourceid/event` (`:212-215`). It sends the payload to `RENDERACTOR` `REGISTEREVENTLISTENER` (`:216-232`) carrying `TRIGGER`, `CONTROL`, the unevaluated `ELEMENTS`, the whole `STAGE` and `ENV`; a reply with `error` throws `[registereventstage] Registration failed for <stageid>: <error>`; anything else resolves `RESULT`, `result` or `true`. The five trigger block types and their compilers live in `js/factory/blockcompilerstriggers.js` (manifest row `js/bootloader.js:336-343`); they extend the compiler table at boot without changing the fourteen base types listed above.
EOF
{ head -n 591 "$TMP/cur"; cat "$TMP/repl"; tail -n +600 "$TMP/cur"; } > "$TMP/next" || exit 2
mv "$TMP/next" "$TMP/cur"
cat >> "$TMP/cur" <<'EOF'

### Trigger block types (P1–P9)

Five block types are registered by extension rather than by the base table: `triggerelement` (`sourceid` non-empty string, `event` in `click|input|change|hover|mouseexit`), `triggerwindow` (`event` in `resize|orientationchange|popstate|hashchange`), `triggerlocation` (no attrs), `triggerviewport` (`minwidthdelta` default 8, `minheightdelta` default 0, both finite >= 0) and `triggertime` (`delay` finite > 0, `repeat` default false). Each has a 4-argument compiler in `js/factory/blockcompilerstriggers.js` returning a frozen trigger value; `registerblockcompilerextension` is called ten times (five `blocktypes`, five `compilers`) in that file, which provides eleven globals and whose manifest row is `js/bootloader.js:336-343`. `control.trigger` is a block value; legacy `{sourceid, event}` control remains accepted. Variant `validateeventstage` accepts block-trigger controls with known type and `validateblocktype` admits the five type names (`js/typesystem.js:325,380-402`).
EOF
h=$(grep -cF "### " "$TMP/cur"); [ "$h" -ge 9 ] || { echo "GATE2 FAIL headings=$h"; exit 2; }
c1=$(grep -oF "Trigger block types (P1–P9)" "$TMP/cur" | awk 'END{print NR+0}')
c2=$(grep -oF "js/factory/blockcompilerstriggers.js" "$TMP/cur" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL head=$c1"; exit 2; }
[ "$c2" -ge "2" ] || { echo "GATE4 FAIL ref=$c2"; exit 2; }
mv "$TMP/cur" "$FILE" || exit 2
echo "INS-12 | $FILE | sha $(sha256sum "$FILE" | awk '{print $1}') | exit 0"
