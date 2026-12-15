#!/bin/bash
set -u
FILE="js/actors/renderactorevents.js"
INSTRUCTION_ID="INS-04"
PROPOSAL_REF="P4"
PLAN_REF="PLAN-st/4"
ORDER="4"
EXPECTED_SHA256="c75c869a1be599a7869a33f263ac982962aa3b75c715da796b4417a418dc7d67"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT

ds=$(sha256sum "$FILE" | awk '{print $1}')
[ "$ds" = "$EXPECTED_SHA256" ] || { echo "GATE1 FAIL sha"; exit 2; }
awk 'NR==36' "$FILE" | grep -qF "function ENSUREEVENTOBSERVER(RENDERSLICE) {" || { echo "GATE1 FAIL 36"; exit 2; }
awk 'NR==97' "$FILE" | grep -qxF "}" || { echo "GATE1 FAIL 97"; exit 2; }
cp "$FILE" "$TMP/orig.js"

cat > "$TMP/repl" <<'EOF'
var TRIGGERKINDOBSERVERS = Object.freeze({
  window: Object.freeze(['resize', 'orientationchange', 'popstate', 'hashchange']),
  location: Object.freeze(['popstate', 'hashchange']),
  viewport: Object.freeze(['resize', 'orientationchange'])
});

function TRIGGERKEY(PIPELINEID, STAGEID, BLOCKID) {
  return String(PIPELINEID) + '\u0000' + String(STAGEID) + '\u0000' + String(BLOCKID);
}

function TRIGGERMAPOF(RENDERSLICE) {
  if (!RENDERSLICE.TRIGGERS) RENDERSLICE.TRIGGERS = CREATETRIGGERREGISTRY();
  return GETTRIGGERMAP(RENDERSLICE.TRIGGERS);
}

function TRIGGERFIRE(RECORD, PAYLOAD) {
  var EVENTTRIGGERPAYLOAD = {
    PIPELINEID: RECORD.PIPELINEID,
    STAGEID: RECORD.STAGEID,
    STAGEPATH: RECORD.STAGEPATH,
    EVENTPAYLOAD: PAYLOAD,
    STAGE: RECORD.STAGE,
    ENV: RECORD.ENV,
    OPTIONS: RECORD.OPTIONS
  };
  SENDINSTRUCTION('HYPERVISORACTOR', 'EVENTTRIGGERED', EVENTTRIGGERPAYLOAD, null, 'RENDERACTOR');
  return EVENTTRIGGERPAYLOAD;
}

function TRIGGERMATCHING(RENDERSLICE, KIND, EVENTNAME, TARGETID) {
  var MAP = TRIGGERMAPOF(RENDERSLICE);
  var KEYS = Object.keys(MAP);
  var OUT = [];
  for (var I = 0; I < KEYS.length; I += 1) {
    var RECORD = MAP[KEYS[I]];
    if (!RECORD || RECORD.KIND !== KIND) continue;
    if (KIND === 'element') {
      if (RECORD.DOMEVENT !== EVENTNAME) continue;
      if (RECORD.SOURCEID !== TARGETID) continue;
    } else if (KIND === 'window') {
      if (RECORD.EVENT !== EVENTNAME) continue;
    } else if (!TRIGGERLISTCONTAINS(TRIGGERKINDOBSERVERS[KIND], EVENTNAME)) {
      continue;
    }
    OUT.push(RECORD);
  }
  return OUT;
}

function ENSUREWINDOWTRIGGEROBSERVER(RENDERSLICE, EVENTNAME, DISPATCHER) {
  if (!RENDERSLICE || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  if (!RENDERSLICE.TRIGGEROBSERVERS) RENDERSLICE.TRIGGEROBSERVERS = {};
  var KEY = 'window:' + EVENTNAME;
  if (RENDERSLICE.TRIGGEROBSERVERS[KEY] === true) return;
  RENDERSLICE.TRIGGEROBSERVERS[KEY] = true;
  window.addEventListener(EVENTNAME, function(EVENT) {
    DISPATCHER(RENDERSLICE, EVENT);
  });
}

function TRIGGERWINDOWDISPATCH(RENDERSLICE, KIND, EVENTNAME, EVENT) {
  var RECORDS = TRIGGERMATCHING(RENDERSLICE, KIND, EVENTNAME, null);
  for (var R = 0; R < RECORDS.length; R += 1) {
    if (KIND === 'location') {
      var HREF = (typeof window !== 'undefined' && window.location) ? String(window.location.href) : '';
      TRIGGERFIRE(RECORDS[R], { KIND: 'location', TYPE: EVENTNAME, LOCATION: { HREF: HREF }, TIMESTAMP: Date.now() });
      continue;
    }
    if (KIND === 'viewport') {
      var W = (typeof SUDETECTVIEWPORTWIDTH === 'function') ? SUDETECTVIEWPORTWIDTH() : null;
      var H = (typeof SUDETECTVIEWPORTHEIGHT === 'function') ? SUDETECTVIEWPORTHEIGHT() : null;
      var LAST = RECORDS[R].LASTVIEWPORT || null;
      RECORDS[R].LASTVIEWPORT = { W: W, H: H };
      if (LAST === null) continue;
      var DW = (typeof W === 'number' && typeof LAST.W === 'number') ? Math.abs(W - LAST.W) : 0;
      var DH = (typeof H === 'number' && typeof LAST.H === 'number') ? Math.abs(H - LAST.H) : 0;
      if (DW < RECORDS[R].MINWIDTHDELTA && DH < RECORDS[R].MINHEIGHTDELTA) continue;
      TRIGGERFIRE(RECORDS[R], {
        KIND: 'viewport', TYPE: EVENTNAME,
        VIEWPORT: { WIDTH: W, HEIGHT: H }, TIMESTAMP: Date.now()
      });
      continue;
    }
    TRIGGERFIRE(RECORDS[R], { KIND: 'window', TYPE: EVENTNAME, TIMESTAMP: Date.now() });
  }
}

function ENSUREWINDOWKINDS(RENDERSLICE, KIND) {
  var LIST = TRIGGERKINDOBSERVERS[KIND];
  if (!LIST) return;
  for (var I = 0; I < LIST.length; I += 1) {
    var EVENTNAME = LIST[I];
    ENSUREWINDOWTRIGGEROBSERVER(RENDERSLICE, EVENTNAME, function(RENDERSLICEARG, EVENT) {
      TRIGGERWINDOWDISPATCH(RENDERSLICEARG, KIND, EVENTNAME, EVENT);
    });
  }
}

function ENSUREEVENTOBSERVER(RENDERSLICE) {
  if (!RENDERSLICE || RENDERSLICE.TRIGGEROBSERVERINSTALLED) return;
  if (typeof document === 'undefined') return;
  RENDERSLICE.TRIGGEROBSERVERINSTALLED = true;
  loginfo(RENDERSLICE, '[RENDERACTOR]', 'INSTALLING GLOBAL DOM EVENT OBSERVER FOR EVENT STAGES');

  var ELEMENTHANDLER = function(EVENT) {
    var TARGET = EVENT.target;
    var TARGETID = TARGET && TARGET.id;
    var GC = RENDERSLICE.GC;
    if (!TARGETID || !GC) return;
    var LISTFN = (typeof LISTOBJECTS === 'function') ? LISTOBJECTS : function() { return []; };
    var INCSENTFN = (typeof INCREMENTSENT === 'function') ? INCREMENTSENT : function() {};
    var MATCHINGOBJECTS = LISTFN(GC).filter(function(GCOBJ) {
      var PRODUCER = GCOBJ.PRODUCER || {};
      return (PRODUCER.TYPE === 'domevent' || PRODUCER.TYPE === 'dom-event') &&
             PRODUCER.ID === TARGETID &&
             PRODUCER.EVENT === EVENT.type;
    });
    if (MATCHINGOBJECTS.length > 0) {
      MATCHINGOBJECTS.forEach(function(GCOBJ) {
        INCSENTFN(GC, GCOBJ.ID, 1);
        var CONSUMER = GCOBJ.CONSUMER || {};
        var METADATA = GCOBJ.METADATA || {};
        SENDINSTRUCTION('HYPERVISORACTOR', 'EVENTTRIGGERED', {
          PIPELINEID: CONSUMER.PIPELINEID,
          STAGEID: CONSUMER.STAGEID,
          STAGEPATH: METADATA.STAGEPATH || [CONSUMER.STAGEID],
          EVENTPAYLOAD: {
            KIND: 'element', TYPE: EVENT.type, DOMEVENT: EVENT.type,
            TARGETID: TARGETID, TIMESTAMP: Date.now()
          },
          STAGE: METADATA.STAGE,
          ENV: METADATA.ENV,
          OPTIONS: METADATA.OPTIONS
        }, null, 'RENDERACTOR');
      });
    }
    var RECORDS = TRIGGERMATCHING(RENDERSLICE, 'element', EVENT.type, TARGETID);
    for (var R = 0; R < RECORDS.length; R += 1) {
      if (RECORDS[R].EVENT === 'hover' || RECORDS[R].EVENT === 'mouseexit') continue;
      TRIGGERFIRE(RECORDS[R], {
        KIND: 'element', TYPE: RECORDS[R].EVENT, DOMEVENT: RECORDS[R].DOMEVENT,
        TARGETID: TARGETID, TIMESTAMP: Date.now()
      });
    }
  };

  document.addEventListener('click', ELEMENTHANDLER, true);
  document.addEventListener('input', ELEMENTHANDLER, true);
  document.addEventListener('change', ELEMENTHANDLER, true);
  loginfo(RENDERSLICE, '[RENDERACTOR]', 'GLOBAL EVENT OBSERVER INSTALLED FOR CLICK/INPUT/CHANGE');
}
EOF
{ head -n 35 "$TMP/orig.js"; cat "$TMP/repl"; tail -n +98 "$TMP/orig.js"; } > "$TMP/staged.js"
node --check "$TMP/staged.js" || { echo "GATE2 FAIL"; exit 2; }

decls() { awk 'substr($0,1,4)=="var "{n=$2; sub(/=.*/,"",n); print "var " n; next} substr($0,1,9)=="function "{n=$2; sub(/\(.*/,"",n); print "function " n}' "$1" | LC_ALL=C sort; }
decls "$TMP/orig.js" > "$TMP/d_before"; decls "$TMP/staged.js" > "$TMP/d_after"
comm -13 "$TMP/d_before" "$TMP/d_after" > "$TMP/added"
comm -23 "$TMP/d_before" "$TMP/d_after" > "$TMP/removed"
cat > "$TMP/expadded" <<'EOF'
function ENSUREWINDOWKINDS
function ENSUREWINDOWTRIGGEROBSERVER
function TRIGGERFIRE
function TRIGGERKEY
function TRIGGERMAPOF
function TRIGGERMATCHING
function TRIGGERWINDOWDISPATCH
var TRIGGERKINDOBSERVERS
EOF
cmp -s "$TMP/added" "$TMP/expadded" || { echo "GATE3 FAIL added"; cat "$TMP/added"; exit 2; }
[ -s "$TMP/removed" ] && { echo "GATE3 FAIL removed"; cat "$TMP/removed"; exit 2; }

c1=$(grep -oF "document.addEventListener('click', ELEMENTHANDLER, true);" "$TMP/staged.js" | awk 'END{print NR+0}')
c2=$(grep -oF "function ENSUREWINDOWKINDS(RENDERSLICE, KIND) {" "$TMP/staged.js" | awk 'END{print NR+0}')
c3=$(grep -oF "SENDINSTRUCTION('HYPERVISORACTOR', 'EVENTTRIGGERED'," "$TMP/staged.js" | awk 'END{print NR+0}')
c4=$(grep -oF "function ENSUREEVENTOBSERVER(RENDERSLICE) {" "$TMP/staged.js" | awk 'END{print NR+0}')
[ "$c1" = "1" ] || { echo "GATE4 FAIL click=$c1"; exit 2; }
[ "$c2" = "1" ] || { echo "GATE4 FAIL k=$c2"; exit 2; }
[ "$c3" = "2" ] || { echo "GATE4 FAIL send=$c3"; exit 2; }
[ "$c4" = "1" ] || { echo "GATE4 FAIL obs=$c4"; exit 2; }

mv "$TMP/staged.js" "$FILE" || exit 2
LINES=$(awk 'END{print NR}' "$FILE"); SHA=$(sha256sum "$FILE" | awk '{print $1}')
echo "INS-04 | $FILE | lines 97 -> $LINES | sha $SHA | exit 0"
exit 0
