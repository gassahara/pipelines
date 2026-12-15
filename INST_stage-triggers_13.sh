#!/bin/bash
set -u
FILE="docs/DEV-BOOTSTRAP.md"
INSTRUCTION_ID="INS-13"
PROPOSAL_REF="P1,P2,P6"
PLAN_REF="PLAN-st/10.4"
ORDER="13"
EXPECTED_SHA256="b64f230bdd1f35fdd3757686f5d903f1a0d16f01862156b57ffc304688ad96a5"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT
ds=$(sha256sum "$FILE" | awk '{print $1}'); [ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
awk 'NR==71' "$FILE" | grep -qF "EVENT registration" || { echo "GATE1 FAIL 71"; exit 2; }
awk 'NR==78' "$FILE" | grep -qF "Fired walk" || { echo "GATE1 FAIL 78"; exit 2; }
cp "$FILE" "$TMP/orig"
cat > "$TMP/r78" <<'EOF'
- **Fired walk.** `HYPERVISORBEHAVIOREVENTTRIGGERED` shallow-copies the env into `ISOLATEDENV`, sets
  `ISOLATEDENV.triggerevent` to a shallow copy of `EVENTPAYLOAD`, and walks with `runblocks` true
  (`js/actors/hypervisoractor.js:280-303`); the returned copy becomes the actor's state
  (`js/actors/actorcore.js:129-148,180-184`), not a pipeline-env merge.
EOF
{ head -n 77 "$TMP/orig"; cat "$TMP/r78"; tail -n +81 "$TMP/orig"; } > "$TMP/step1"
cat > "$TMP/r71" <<'EOF'
- **EVENT registration.** `registereventstage` accepts `control.trigger` as a block value (compiled through
  `compileblock` to a frozen trigger value) or the legacy `sourceid`/`event` control, builds the payload with
  `TRIGGER`, `CONTROL`, `ELEMENTS`, `STAGE`, `ENV`, and `sendandawait`s `REGISTEREVENTLISTENER`
  (`js/factory/pipelineorchestration.js:193-247`).
EOF
{ head -n 70 "$TMP/step1"; cat "$TMP/r71"; tail -n +74 "$TMP/step1"; } > "$TMP/cur"
cat >> "$TMP/cur" <<'EOF'

## Trigger block types (P1–P9 materialisation)

- **Compiler extension.** `js/factory/blockcompilerstriggers.js` (manifest row `js/bootloader.js:336-343`) registers five block types and compilers: `triggerelement`, `triggerwindow`, `triggerlocation`, `triggerviewport`, `triggertime` (ten `registerblockcompilerextension` calls).
- **Observers.** `ENSUREEVENTOBSERVER` (`js/actors/renderactorevents.js:134-186`) keeps the three document capture binds and the legacy GC `domevent` path; `ENSUREWINDOWKINDS` (`:123-132`) binds `popstate`, `hashchange`, `resize`, `orientationchange` on `window` per registered kind.
- **Handler and timers.** `RENDERHANDLER_REGISTEREVENTLISTENER` (`js/actors/renderactorhandlerio.js:231-306`) builds a per-kind trigger record keyed `PIPELINEID\0STAGEID\0BLOCKID`, owns `setTimeout` timers for `time` (one-shot or `repeat`), element-bound `mouseenter`/`mouseleave` listeners for `hover`/`mouseexit`, and the `UNREGISTERTRIGGER` command (`:331-358`) releases the record.
- **Env channel.** The fired walk writes `triggerevent` into its env copy (`js/actors/hypervisoractor.js:280-303`); `EVENTPAYLOAD` follows the per-kind field table of `ANALYSIS.md` §7 P7.
EOF
h=$(grep -cF "## " "$TMP/cur"); [ "$h" -ge 4 ] || { echo "GATE2 FAIL headings=$h"; exit 2; }
c1=$(grep -oF "ISOLATEDENV.triggerevent" "$TMP/cur" | awk 'END{print NR+0}')
c2=$(grep -oF "js/factory/blockcompilerstriggers.js" "$TMP/cur" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL te=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL new=$c2"; exit 2; }
mv "$TMP/cur" "$FILE" || exit 2
echo "INS-13 | $FILE | sha $(sha256sum "$FILE" | awk '{print $1}') | exit 0"
