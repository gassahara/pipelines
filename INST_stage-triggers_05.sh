#!/bin/bash
set -u
FILE="js/actors/renderactorhandlerio.js"
INSTRUCTION_ID="INS-05"
PROPOSAL_REF="P2,P5,P8"
PLAN_REF="PLAN-st/5a,PLAN-st/5b,PLAN-st/5c"
ORDER="5"
EXPECTED_SHA256="3391f1a7d85af6b700ad2f50105a04546bf5d0508b075326a0ab7ba3403260b4"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT

ds=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
awk 'NR==51' "$FILE" | grep -qF "var REGISTEREVENTLISTENERTYPE = messagetype('REGISTEREVENTLISTENER', {" || { echo "GATE1 FAIL 51"; exit 2; }
awk 'NR==63' "$FILE" | grep -qxF "});" || { echo "GATE1 FAIL 63"; exit 2; }
awk 'NR==230' "$FILE" | grep -qF "function RENDERHANDLER_REGISTEREVENTLISTENER(ENV, ARGS) {" || { echo "GATE1 FAIL 230"; exit 2; }
awk 'NR==269' "$FILE" | grep -qxF "}" || { echo "GATE1 FAIL 269"; exit 2; }
cp "$FILE" "$TMP/orig.js"

# --- op descending 1 (PLAN-st/5a): replace 230-269 with P5 handler ---
cat > "$TMP/p5" <<'EOF'
function RENDERHANDLER_REGISTEREVENTLISTENER(ENV, ARGS) {
  var NEXTENV = ENSURERENDERSLICE(ENV);
  var RENDERSLICE = NEXTENV.render;
  if (!RENDERSLICE.TRIGGERS) RENDERSLICE.TRIGGERS = CREATETRIGGERREGISTRY();
  var TRIGGER = (ARGS.TRIGGER && typeof ARGS.TRIGGER === 'object') ? ARGS.TRIGGER : null;
  if (!TRIGGER && ARGS.SOURCEID && ARGS.EVENT) {
    TRIGGER = { KIND: 'element', SOURCEID: ARGS.SOURCEID, EVENT: ARGS.EVENT, DOMEVENT: ARGS.EVENT };
  }
  if (!TRIGGER) return { RESPONSE: { error: '[registereventstage] trigger descriptor absent' } };
  loginfo(ENV, '[RENDERACTOR]', 'REGISTEREVENTLISTENER START:', {
    SOURCEID: ARGS.SOURCEID, EVENT: ARGS.EVENT, KIND: TRIGGER.KIND,
    PIPELINEID: ARGS.PIPELINEID, STAGEID: ARGS.STAGEID
  });
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.CONTROL && ARGS.CONTROL.trigger && ARGS.CONTROL.trigger.id ? ARGS.CONTROL.trigger.id : ARGS.STAGEID);
  var PREVIOUS = GETTRIGGERMAP(RENDERSLICE.TRIGGERS)[KEY] || null;
  if (PREVIOUS && typeof PREVIOUS.CANCEL === 'function') PREVIOUS.CANCEL();

  var RECORD = {
    KEY: KEY,
    PIPELINEID: ARGS.PIPELINEID,
    STAGEID: ARGS.STAGEID,
    STAGEPATH: ARGS.STAGEPATH || [],
    KIND: TRIGGER.KIND,
    SOURCEID: TRIGGER.SOURCEID || null,
    EVENT: TRIGGER.EVENT || TRIGGER.KIND,
    DOMEVENT: TRIGGER.DOMEVENT || TRIGGER.EVENT || null,
    DELAY: TRIGGER.DELAY || null,
    REPEAT: TRIGGER.REPEAT === true,
    MINWIDTHDELTA: TRIGGER.MINWIDTHDELTA,
    MINHEIGHTDELTA: TRIGGER.MINHEIGHTDELTA,
    LASTVIEWPORT: null,
    STAGE: ARGS.STAGE,
    ENV: ARGS.ENV || {},
    OPTIONS: ARGS.OPTIONS || {},
    FIRECOUNT: 0
  };

  if (TRIGGER.KIND === 'element') {
    ENSUREEVENTOBSERVER(RENDERSLICE);
    if (TRIGGER.EVENT === 'hover' || TRIGGER.EVENT === 'mouseexit') {
      var ELEMENT = (typeof document !== 'undefined') ? document.getElementById(TRIGGER.SOURCEID) : null;
      if (!ELEMENT) return { RESPONSE: { error: 'element not found: ' + TRIGGER.SOURCEID } };
      var LISTENER = function(EVENT) {
        RECORD.FIRECOUNT += 1;
        TRIGGERFIRE(RECORD, {
          KIND: 'element', TYPE: TRIGGER.EVENT, DOMEVENT: TRIGGER.DOMEVENT,
          TARGETID: TRIGGER.SOURCEID, TIMESTAMP: Date.now()
        });
      };
      ELEMENT.addEventListener(TRIGGER.DOMEVENT, LISTENER);
      RECORD.CANCEL = function() {
        if (ELEMENT && typeof ELEMENT.removeEventListener === 'function') {
          ELEMENT.removeEventListener(TRIGGER.DOMEVENT, LISTENER);
        }
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
      };
    } else {
      RECORD.CANCEL = function() {
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
      };
    }
  } else if (TRIGGER.KIND === 'window' || TRIGGER.KIND === 'location' || TRIGGER.KIND === 'viewport') {
    ENSUREWINDOWKINDS(RENDERSLICE, TRIGGER.KIND);
    RECORD.CANCEL = function() {
      if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
    };
  } else if (TRIGGER.KIND === 'time') {
    var RESCHEDULE = function() {
      RECORD.TIMER = setTimeout(function() {
        RECORD.FIRECOUNT += 1;
        TRIGGERFIRE(RECORD, {
          KIND: 'time', TYPE: 'time', DELAY: TRIGGER.DELAY,
          FIRECOUNT: RECORD.FIRECOUNT, TIMESTAMP: Date.now()
        });
        if (TRIGGER.REPEAT === true) {
          if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
          if (typeof REGISTERTRIGGER === 'function') REGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY, RECORD);
          RESCHEDULE();
        } else {
          RECORD.TIMER = null;
          if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
        }
      }, TRIGGER.DELAY);
    };
    RECORD.TIMER = null;
    RECORD.CANCEL = function() {
      if (RECORD.TIMER !== null) { clearTimeout(RECORD.TIMER); RECORD.TIMER = null; }
      if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
    };
    RESCHEDULE();
  }

  REGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY, RECORD);
  SCHEDULEGCCYCLE(RENDERSLICE);
  SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
    UPDATES: [{ PATH: 'RENDER', VALUE: RENDERSLICE }]
  }, GENERATETAG(), 'RENDERACTOR');
  return { RESPONSE: { REGISTERED: true, SOURCEID: TRIGGER.SOURCEID || null, EVENT: RECORD.EVENT, KIND: TRIGGER.KIND, KEY: KEY } };
}
EOF
{ head -n 229 "$TMP/orig.js"; cat "$TMP/p5"; tail -n +270 "$TMP/orig.js"; } > "$TMP/step1.js"

# --- op 2 (PLAN-st/5b): insert AFTER closing of P5 handler (first line == "}" after its opening) ---
START=$(grep -nF "function RENDERHANDLER_REGISTEREVENTLISTENER(ENV, ARGS) {" "$TMP/step1.js" | head -n 1 | awk -F: '{print $1}')
[ -n "$START" ] || { echo "GATE1 FAIL p5start"; exit 2; }
CLOSE=$(awk -v s="$START" 'NR>s && $0=="}" {print NR; exit}' "$TMP/step1.js")
[ -n "$CLOSE" ] || { echo "GATE1 FAIL p5close"; exit 2; }
cat > "$TMP/p8" <<'EOF'

var UNREGISTERTRIGGERTYPE = messagetype('UNREGISTERTRIGGER', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  BLOCKID: stringtype()
});

REGISTERMESSAGETYPE(UNREGISTERTRIGGERTYPE);

function RENDERHANDLER_UNREGISTERTRIGGER(ENV, ARGS) {
  var RENDERSLICE = ENV.render;
  if (!RENDERSLICE || !RENDERSLICE.TRIGGERS) return { RESPONSE: { RELEASED: false, KEY: null } };
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.BLOCKID);
  var RECORD = GETTRIGGERMAP(RENDERSLICE.TRIGGERS)[KEY] || null;
  if (!RECORD) return { RESPONSE: { RELEASED: false, KEY: KEY } };
  if (typeof RECORD.CANCEL === 'function') RECORD.CANCEL();
  var REMOVED = UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
  SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
    UPDATES: [{ PATH: 'RENDER', VALUE: RENDERSLICE }]
  }, GENERATETAG(), 'RENDERACTOR');
  return { RESPONSE: { RELEASED: REMOVED === true, KEY: KEY } };
}

REGISTERACTORMESSAGE('RENDERACTOR', UNREGISTERTRIGGERTYPE,
  RENDERHANDLER_UNREGISTERTRIGGER);
EOF
{ head -n "$CLOSE" "$TMP/step1.js"; cat "$TMP/p8"; tail -n +$((CLOSE + 1)) "$TMP/step1.js"; } > "$TMP/step2.js"

# --- op 3 (PLAN-st/5c): replace 51-63 with widened type ---
cat > "$TMP/p2" <<'EOF'
var REGISTEREVENTLISTENERTYPE = messagetype('REGISTEREVENTLISTENER', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  STAGEPATH: arraytype(),
  SOURCEID: optionaltype(stringtype()),
  EVENT: optionaltype(stringtype()),
  TRIGGER: optionaltype(objecttype()),
  CONTROL: objecttype(),
  ELEMENTS: arraytype(),
  BRIEFCASE: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype()),
  STAGE: objecttype(),
  ENV: objecttype()
});
EOF
{ head -n 50 "$TMP/step2.js"; cat "$TMP/p2"; tail -n +64 "$TMP/step2.js"; } > "$TMP/staged.js"

node --check "$TMP/staged.js" || { echo "GATE2 FAIL"; exit 2; }

decls() { awk 'substr($0,1,4)=="var "{n=$2; sub(/=.*/,"",n); print "var " n; next} substr($0,1,9)=="function "{n=$2; sub(/\(.*/,"",n); print "function " n}' "$1" | LC_ALL=C sort; }
decls "$TMP/orig.js" > "$TMP/d_before"; decls "$TMP/staged.js" > "$TMP/d_after"
comm -13 "$TMP/d_before" "$TMP/d_after" > "$TMP/added"; comm -23 "$TMP/d_before" "$TMP/d_after" > "$TMP/removed"
cat > "$TMP/expadded" <<'EOF'
function RENDERHANDLER_UNREGISTERTRIGGER
var UNREGISTERTRIGGERTYPE
EOF
cmp -s "$TMP/added" "$TMP/expadded" || { echo "GATE3 FAIL added"; cat "$TMP/added"; exit 2; }
[ -s "$TMP/removed" ] && { echo "GATE3 FAIL removed"; cat "$TMP/removed"; exit 2; }

c1=$(grep -oF "TRIGGER: optionaltype(objecttype())," "$TMP/staged.js" | awk 'END{print NR+0}')
c2=$(grep -oF "function RENDERHANDLER_UNREGISTERTRIGGER(ENV, ARGS) {" "$TMP/staged.js" | awk 'END{print NR+0}')
c3=$(grep -oF "function RENDERHANDLER_REGISTEREVENTLISTENER(ENV, ARGS) {" "$TMP/staged.js" | awk 'END{print NR+0}')
c4=$(grep -oF "REGISTERMESSAGETYPE(UNREGISTERTRIGGERTYPE);" "$TMP/staged.js" | awk 'END{print NR+0}')
c5=$(grep -oF "REGISTERACTORMESSAGE('RENDERACTOR', UNREGISTERTRIGGERTYPE," "$TMP/staged.js" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL t=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL uh=$c2"; exit 2; }
[ "$c3" = "1" ] || { echo "GATE4 FAIL rh=$c3"; exit 2; }
[ "$c4" = "1" ] || { echo "GATE4 FAIL rmt=$c4"; exit 2; }
[ "$c5" = "1" ] || { echo "GATE4 FAIL ram=$c5"; exit 2; }

mv "$TMP/staged.js" "$FILE" || exit 2
LINES=$(awk 'END{print NR}' "$FILE"); SHA=$(sha256sum "$FILE" | awk '{print $1}')
echo "INS-05 | $FILE | lines 315 -> $LINES | sha $SHA | exit 0"
exit 0
