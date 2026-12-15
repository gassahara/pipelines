#!/bin/bash
set -u
FILE="docs/DEV-COMPILERS.md"
INSTRUCTION_ID="INS-15"
PROPOSAL_REF="P1"
PLAN_REF="PLAN-st/10.6"
ORDER="15"
EXPECTED_SHA256="220512a04a971b4a074bf29a94df605e097ba9b466c0bbef7d20ce6a868f1b12"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT
ds=$(sha256sum "$FILE" | awk '{print $1}'); [ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
cp "$FILE" "$TMP/orig"
cat > "$TMP/h" <<'EOF'
# DEV-COMPILERS — the six type-specific compilers (L3)

Audience: the developer who writes the next type-specific compiler. This is the tree's most common extension
point, and the six files here are six instances of one shape: a block type whose work is a message to an actor,
whose outputs are bound from the reply (the sixth, `factory/blockcompilerstriggers.js`, is value-producing: its
compilers return a frozen trigger value and wrap nothing).

This document covers 6 elements: `factory/blockcompilerscontainers.js`, `factory/blockcompilersanimation.js`,
`factory/blockcompilerslegibility.js`, `factory/blockcompilerslayout.js`, `factory/blockcompilersascii.js`,
`factory/blockcompilerstriggers.js` — one `###` section each, in manifest order, and the coverage claim is the
heading count: six headings, six rows.
EOF
{ cat "$TMP/h"; tail -n +11 "$TMP/orig"; } > "$TMP/cur"
awk '{print} index($0,"- **COMPILERS — 5**")>0 { }' "$TMP/cur" > /dev/null 2>&1 || true
cat >> "$TMP/cur" <<'EOF'

### factory/blockcompilerstriggers.js

**Surface**

```
TRIGGERBLOCKKINDS TRIGGERELEMENTEVENTS TRIGGERWINDOWEVENTS TRIGGEREVENTALIASES
TRIGGERLISTCONTAINS TRIGGERFAIL
TRIGGERELEMENTCOMPILER TRIGGERWINDOWCOMPILER TRIGGERLOCATIONCOMPILER
TRIGGERVIEWPORTCOMPILER TRIGGERTIMECOMPILER
```

**Workings.** Eleven globals, all advertised; the manifest row (`js/bootloader.js:336-343`) requires
`registerblockcompilerextension`. Ten calls register the five trigger block types (`triggerelement`,
`triggerwindow`, `triggerlocation`, `triggerviewport`, `triggertime`): one `blocktypes` and one `compilers`
triple each. Each compiler has the four-argument shape `(MERGED, ID, SIG, INHERITED)`, validates its own
attributes (element: non-empty `sourceid` plus declared `event`; window: declared `event`; viewport: finite
`minwidthdelta`/`minheightdelta >= 0` with defaults 8/0; time: finite `delay > 0` plus boolean `repeat`), and
returns a one-argument function yielding a frozen trigger descriptor under key `TRIGGER`. Invalid input throws
`TRIGGERFAIL(KIND, message)` with `diagnostic.KIND = 'trigger-invalid'`. No analyzer entry is registered and no
`wrapcompiledfn`/`wrapblockresult` is used. Its consumers are `registereventstage`
(`js/factory/pipelineorchestration.js:193-247`) and the `RENDERACTOR` trigger handler
(`js/actors/renderactorhandlerio.js:231-306,331-358`). Line citations in the five sections above predate the
P1–P9 edits (CB12 drift notice).
EOF
h=$(grep -cF "### " "$TMP/cur")
c1=$(grep -oF "covers 6 elements" "$TMP/cur" | awk 'END{print NR+0}')
c2=$(grep -oF "### factory/blockcompilerstriggers.js" "$TMP/cur" | awk 'END{print NR+0}')
[ "$h" -eq 6 ] || { echo "GATE2 FAIL headings=$h"; exit 2; }
[ "$c1" = "1" ] || { echo "GATE4 FAIL cov=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL sec=$c2"; exit 2; }
mv "$TMP/cur" "$FILE" || exit 2
echo "INS-15 | $FILE | sha $(sha256sum "$FILE" | awk '{print $1}') | exit 0"
