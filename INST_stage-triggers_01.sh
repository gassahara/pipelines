#!/bin/bash
set -u
FILE="js/factory/blockcompilerstriggers.js"
INSTRUCTION_ID="INS-01"
PROPOSAL_REF="P1"
PLAN_REF="PLAN-st/1"
ORDER="1"
EXPECTED_SHA256="NEW"
cd "$(dirname "$0")" || exit 3
TMP=$(mktemp -d "$(dirname "$FILE")/.inst.XXXXXX") || exit 3
trap 'rm -rf "$TMP"' EXIT

# Gate 1 correctness: target must not exist
if [ -e "$FILE" ]; then echo "SOURCE CONDITION NOT FOUND: $FILE already exists"; exit 2; fi

cat > "$TMP/staged.js" <<'EOF'
var TRIGGERBLOCKKINDS = Object.freeze({
  triggerelement: Object.freeze({ KIND: 'element' }),
  triggerwindow: Object.freeze({ KIND: 'window' }),
  triggerlocation: Object.freeze({ KIND: 'location' }),
  triggerviewport: Object.freeze({ KIND: 'viewport' }),
  triggertime: Object.freeze({ KIND: 'time' })
});

var TRIGGERELEMENTEVENTS = Object.freeze(['click', 'input', 'change', 'hover', 'mouseexit']);
var TRIGGERWINDOWEVENTS = Object.freeze(['resize', 'orientationchange', 'popstate', 'hashchange']);
var TRIGGEREVENTALIASES = Object.freeze({ hover: 'mouseenter', mouseexit: 'mouseleave' });

function TRIGGERLISTCONTAINS(LIST, VALUE) {
  for (var I = 0; I < LIST.length; I += 1) { if (LIST[I] === VALUE) return true; }
  return false;
}

function TRIGGERFAIL(KIND, MESSAGE) {
  var E = new Error('[trigger:' + KIND + '] ' + MESSAGE);
  E.diagnostic = { KIND: 'trigger-invalid', TRIGGERKIND: KIND };
  return E;
}

function TRIGGERELEMENTCOMPILER(MERGED, ID, SIG, INHERITED) {
  var SOURCEID = MERGED.sourceid;
  if (typeof SOURCEID !== 'string' || SOURCEID.length === 0) {
    throw TRIGGERFAIL('element', 'sourceid must be a non-empty string');
  }
  var EVENT = MERGED.event;
  if (typeof EVENT !== 'string' || !TRIGGERLISTCONTAINS(TRIGGERELEMENTEVENTS, EVENT)) {
    throw TRIGGERFAIL('element', 'event must be one of ' + TRIGGERELEMENTEVENTS.join(', '));
  }
  var SPEC = Object.freeze({
    KIND: 'element', SOURCEID: SOURCEID, EVENT: EVENT,
    DOMEVENT: TRIGGEREVENTALIASES[EVENT] || EVENT
  });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERWINDOWCOMPILER(MERGED, ID, SIG, INHERITED) {
  var EVENT = MERGED.event;
  if (typeof EVENT !== 'string' || !TRIGGERLISTCONTAINS(TRIGGERWINDOWEVENTS, EVENT)) {
    throw TRIGGERFAIL('window', 'event must be one of ' + TRIGGERWINDOWEVENTS.join(', '));
  }
  var SPEC = Object.freeze({ KIND: 'window', EVENT: EVENT });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERLOCATIONCOMPILER(MERGED, ID, SIG, INHERITED) {
  var SPEC = Object.freeze({ KIND: 'location' });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERVIEWPORTCOMPILER(MERGED, ID, SIG, INHERITED) {
  if (MERGED.minwidthdelta !== undefined &&
      (typeof MERGED.minwidthdelta !== 'number' || !isFinite(MERGED.minwidthdelta) || MERGED.minwidthdelta < 0)) {
    throw TRIGGERFAIL('viewport', 'minwidthdelta must be a finite number >= 0');
  }
  if (MERGED.minheightdelta !== undefined &&
      (typeof MERGED.minheightdelta !== 'number' || !isFinite(MERGED.minheightdelta) || MERGED.minheightdelta < 0)) {
    throw TRIGGERFAIL('viewport', 'minheightdelta must be a finite number >= 0');
  }
  var SPEC = Object.freeze({
    KIND: 'viewport',
    MINWIDTHDELTA: (MERGED.minwidthdelta === undefined) ? 8 : MERGED.minwidthdelta,
    MINHEIGHTDELTA: (MERGED.minheightdelta === undefined) ? 0 : MERGED.minheightdelta
  });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERTIMECOMPILER(MERGED, ID, SIG, INHERITED) {
  if (typeof MERGED.delay !== 'number' || !isFinite(MERGED.delay) || MERGED.delay <= 0) {
    throw TRIGGERFAIL('time', 'delay must be a finite number > 0');
  }
  if (MERGED.repeat !== undefined && typeof MERGED.repeat !== 'boolean') {
    throw TRIGGERFAIL('time', 'repeat must be a boolean');
  }
  var SPEC = Object.freeze({ KIND: 'time', DELAY: MERGED.delay, REPEAT: MERGED.repeat === true });
  return function(env) { return { TRIGGER: SPEC }; };
}

registerblockcompilerextension('blocktypes', 'triggerelement', 'triggerelement');
registerblockcompilerextension('blocktypes', 'triggerwindow', 'triggerwindow');
registerblockcompilerextension('blocktypes', 'triggerlocation', 'triggerlocation');
registerblockcompilerextension('blocktypes', 'triggerviewport', 'triggerviewport');
registerblockcompilerextension('blocktypes', 'triggertime', 'triggertime');
registerblockcompilerextension('compilers', 'triggerelement', TRIGGERELEMENTCOMPILER);
registerblockcompilerextension('compilers', 'triggerwindow', TRIGGERWINDOWCOMPILER);
registerblockcompilerextension('compilers', 'triggerlocation', TRIGGERLOCATIONCOMPILER);
registerblockcompilerextension('compilers', 'triggerviewport', TRIGGERVIEWPORTCOMPILER);
registerblockcompilerextension('compilers', 'triggertime', TRIGGERTIMECOMPILER);
EOF

# Gate 2 syntax
node --check "$TMP/staged.js" || { echo "GATE2 FAIL"; exit 2; }

# Gate 3 dataflow: expected declaration set
DECLS=$(awk 'substr($0,1,4)=="var "{n=$2; sub(/=.*/,"",n); print "var " n; next} substr($0,1,9)=="function "{n=$2; sub(/\(.*/,"",n); print "function " n}' "$TMP/staged.js" | LC_ALL=C sort)
cat > "$TMP/expdecls" <<'EOF'
function TRIGGERELEMENTCOMPILER
function TRIGGERFAIL
function TRIGGERLISTCONTAINS
function TRIGGERLOCATIONCOMPILER
function TRIGGERTIMECOMPILER
function TRIGGERVIEWPORTCOMPILER
function TRIGGERWINDOWCOMPILER
var TRIGGERBLOCKKINDS
var TRIGGERELEMENTEVENTS
var TRIGGEREVENTALIASES
var TRIGGERWINDOWEVENTS
EOF
printf '%s\n' "$DECLS" | cmp -s - "$TMP/expdecls" || { echo "GATE3 FAIL decls"; exit 2; }

# Gate 4 contract: terminated counts
c1=$(grep -oF "registerblockcompilerextension(" "$TMP/staged.js" | awk 'END{print NR+0}')
c2=$(grep -oF "function TRIGGER" "$TMP/staged.js" | awk 'END{print NR+0}')
c3=$(grep -oF "RegExp" "$TMP/staged.js" | awk 'END{print NR+0}')
[ "$c1" = "10" ] || { echo "GATE4 FAIL ext=$c1"; exit 2; }
[ "$c2" = "7" ] || { echo "GATE4 FAIL fns=$c2"; exit 2; }
[ "$c3" = "0" ] || { echo "GATE4 FAIL regexp=$c3"; exit 2; }

# Commit
mv "$TMP/staged.js" "$FILE" || exit 2
LINES=$(awk 'END{print NR}' "$FILE")
SHA=$(sha256sum "$FILE" | awk '{print $1}')
echo "INS-01 | $FILE | lines 0 -> $LINES | sha $SHA | exit 0"
exit 0
