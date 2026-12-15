#!/bin/bash
set -u
FILE="js/factory/pipelineorchestration.js"
INSTRUCTION_ID="INS-08"
PROPOSAL_REF="P2"
PLAN_REF="PLAN-st/8"
ORDER="8"
EXPECTED_SHA256="567798dfd235efba35feb515067388f40a76a80e2655ab718b8fa0fdf45fa07e"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT

ds=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
awk 'NR==193' "$FILE" | grep -qF "function registereventstage(stage, pipelinename, stagepath, env, options) {" || { echo "GATE1 FAIL 193"; exit 2; }
awk 'NR==226' "$FILE" | grep -qxF "}" || { echo "GATE1 FAIL 226"; exit 2; }
cp "$FILE" "$TMP/orig.js"

cat > "$TMP/repl" <<'EOF'
function registereventstage(stage, pipelinename, stagepath, env, options) {
  var CONTROL = stage.control || {};
  var TRIGGER = null;
  var DECL = CONTROL.trigger;
  if (DECL !== undefined && DECL !== null) {
    if (typeof DECL !== 'object' || DECL.element !== 'BLOCK') {
      return Promise.reject(new Error('[registereventstage] EVENT stage control.trigger must be a block value'));
    }
    try {
      var constants = makecompilerconstants(options || {});
      var compiled = compileblock(DECL, {}, constants, options || {});
      var specout = compiled(env || {});
      TRIGGER = (specout && specout.TRIGGER) ? specout.TRIGGER : null;
    } catch (E) {
      return Promise.reject(new Error('[registereventstage] ' + (E && E.message ? E.message : String(E))));
    }
    if (!TRIGGER) {
      return Promise.reject(new Error('[registereventstage] trigger block ' + String(DECL.id) + ' produced no trigger'));
    }
  } else {
    var sourceid = CONTROL.sourceid;
    var event = CONTROL.event;
    if (!sourceid || !event) {
      return Promise.reject(new Error('[registereventstage] EVENT stage missing sourceid/event'));
    }
    TRIGGER = Object.freeze({
      KIND: 'element', SOURCEID: sourceid, EVENT: event,
      DOMEVENT: TRIGGEREVENTALIASES[event] || event
    });
  }
  var payload = {
    PIPELINEID: pipelinename,
    STAGEID: stage.id,
    STAGEPATH: stagepath,
    SOURCEID: (typeof TRIGGER.SOURCEID === 'string') ? TRIGGER.SOURCEID : '',
    EVENT: (typeof TRIGGER.EVENT === 'string' && TRIGGER.EVENT.length > 0) ? TRIGGER.EVENT : TRIGGER.KIND,
    TRIGGER: TRIGGER,
    CONTROL: stage.control,
    ELEMENTS: stage.elements,
    STAGE: stage,
    ENV: env || {},
    BRIEFCASE: stage.briefcase || {},
    OPTIONS: options || {}
  };
  var RNAMES = RENDERACTORNAMES();
  return sendandawait('RENDERACTOR', RNAMES.REGISTEREVENTLISTENER, payload, mailboxresolve('mailboxwaittimeout'), RNAMES.EVENTLISTENERREGISTERED)
    .then(function(response) {
      if (response && response.error) {
        throw new Error('[registereventstage] Registration failed for ' + stage.id + ': ' + response.error);
      }
      if (response && response.RESULT !== undefined) return response.RESULT;
      if (response && response.result !== undefined) return response.result;
      return true;
    });
}
EOF
{ head -n 192 "$TMP/orig.js"; cat "$TMP/repl"; tail -n +227 "$TMP/orig.js"; } > "$TMP/staged.js"
node --check "$TMP/staged.js" || { echo "GATE2 FAIL"; exit 2; }

decls() { awk 'substr($0,1,4)=="var "{n=$2; sub(/=.*/,"",n); print "var " n; next} substr($0,1,9)=="function "{n=$2; sub(/\(.*/,"",n); print "function " n}' "$1" | LC_ALL=C sort; }
decls "$TMP/orig.js" > "$TMP/d_before"; decls "$TMP/staged.js" > "$TMP/d_after"
cmp -s "$TMP/d_before" "$TMP/d_after" || { echo "GATE3 FAIL decls"; exit 2; }

c1=$(grep -oF "function registereventstage(stage, pipelinename, stagepath, env, options) {" "$TMP/staged.js" | awk 'END{print NR+0}')
c2=$(grep -oF "TRIGGER: TRIGGER," "$TMP/staged.js" | awk 'END{print NR+0}')
c3=$(grep -oF "makecompilerconstants(options || {})" "$TMP/staged.js" | awk 'END{print NR+0}')
c4=$(grep -oF "EVENT stage missing sourceid/event" "$TMP/staged.js" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL fn=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL trig=$c2"; exit 2; }
[ "$c3" = "1" ] || { echo "GATE4 FAIL mc=$c3"; exit 2; }
[ "$c4" = "1" ] || { echo "GATE4 FAIL leg=$c4"; exit 2; }

mv "$TMP/staged.js" "$FILE" || exit 2
LINES=$(awk 'END{print NR}' "$FILE"); SHA=$(sha256sum "$FILE" | awk '{print $1}')
echo "INS-08 | $FILE | lines 562 -> $LINES | sha $SHA | exit 0"
exit 0
