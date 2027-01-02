var COMPSHAPES = Object.freeze({ container: 'container', element: 'element', written: 'written' });
var COMPCONTAINERS = Object.freeze(['card', 'board', 'modal']);
var COMPINSERTABLE = Object.freeze(['card', 'board', 'modal', 'text', 'title', 'button', 'label', 'input',
                                    'select', 'animation', 'writer']);
var COMPGROUNDTYPES = Object.freeze(['text', 'password', 'number', 'date', 'time', 'datetime-local', 'email', 'search']);
var COMPFITMODES = Object.freeze(['fixed', 'autofit', 'refit']);
var COMPFITAXES = Object.freeze(['horizontal', 'vertical', 'both']);
var MODALSTATES = {};

function compfreezevalue(VAL) {
  if (VAL === null || VAL === undefined || typeof VAL !== 'object') return VAL;
  if (Array.isArray(VAL)) return Object.freeze(VAL.map(compfreezevalue));
  return Object.freeze(Object.keys(VAL).reduce(function (ACC, KEY) {
    ACC[KEY] = compfreezevalue(VAL[KEY]);
    return ACC;
  }, {}));
}

function compnextfitmode(CUR) {
  var IX = COMPFITMODES.indexOf(CUR);
  if (IX === -1) return COMPFITMODES[0];
  return COMPFITMODES[(IX + 1) % COMPFITMODES.length];
}

function COMPISTYPEABLE(KIND, LIST) {
  return LIST.reduce(function (HIT, ENTRY) { return HIT || ENTRY === KIND; }, false);
}

function comptrimleft(text, index) {
  if (index >= text.length) return '';
  var ch = text.charAt(index);
  if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') return comptrimleft(text, index + 1);
  return text.slice(index);
}

function comptrimright(text, index) {
  if (index <= 0) return '';
  var ch = text.charAt(index - 1);
  if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') return comptrimright(text, index - 1);
  return text.slice(0, index);
}

function comptrimtext(text) {
  var left = comptrimleft(String(text || ''), 0);
  return comptrimright(left, left.length);
}

function compscandigits(text, index, seenpoint, seendigit) {
  if (index >= text.length) return { end: index, valid: seendigit };
  var ch = text.charAt(index);
  if (ch >= '0' && ch <= '9') return compscandigits(text, index + 1, seenpoint, true);
  if (ch === '.' && seenpoint === false) return compscandigits(text, index + 1, true, seendigit);
  return { end: index, valid: seendigit };
}

function compparsedim(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'object') {
    var val = (raw.value !== undefined) ? raw.value : raw.AMOUNT;
    var rawunit = (raw.unit !== undefined) ? raw.unit : raw.UNIT;
    if (typeof val === 'number' && isFinite(val)) {
      return Object.freeze({
        value: val,
        unit: (typeof rawunit === 'string' && rawunit.length > 0) ? rawunit : 'px'
      });
    }
    return null;
  }
  if (typeof raw === 'number') {
    return isFinite(raw) ? Object.freeze({ value: raw, unit: 'px' }) : null;
  }
  var trimmed = comptrimtext(String(raw));
  if (trimmed.length === 0) return null;
  var head = trimmed.charAt(0);
  var start = (head === '+' || head === '-') ? 1 : 0;
  var scan = compscandigits(trimmed, start, false, false);
  if (scan.valid !== true) return null;
  var num = Number(trimmed.slice(0, scan.end));
  if (!isFinite(num)) return null;
  var unit = comptrimtext(trimmed.slice(scan.end));
  return Object.freeze({ value: num, unit: unit.length > 0 ? unit : 'px' });
}

function compformatdim(dim) {
  var parsed = compparsedim(dim);
  if (parsed === null) return '';
  return String(parsed.value) + parsed.unit;
}

function compactordim(dim) {
  if (dim === null) return null;
  return Object.freeze({ AMOUNT: dim.value, UNIT: dim.unit });
}

function compboxtolayout(box) {
  if (!box || typeof box !== 'object') {
    return Object.freeze({ mode: 'flow', x: null, y: null, width: null, height: null });
  }
  var mode = (box.MODE === 'placed' || box.mode === 'placed') ? 'placed' : 'flow';
  return Object.freeze({
    mode: mode,
    x: compparsedim(box.X !== undefined ? box.X : box.x),
    y: compparsedim(box.Y !== undefined ? box.Y : box.y),
    width: compparsedim(box.WIDTH !== undefined ? box.WIDTH : box.width),
    height: compparsedim(box.HEIGHT !== undefined ? box.HEIGHT : box.height)
  });
}

function compenforcerfromactor(actorbox, dimensions) {
  var src = (actorbox && typeof actorbox === 'object') ? actorbox : {};
  return Object.freeze({
    overlap: src.OVERLAP === 'ban' ? 'ban' : 'allow',
    overflow: src.OVERFLOW === 'clamp' ? 'clamp' : 'allow',
    growcap: typeof src.GROWCAP === 'number' ? src.GROWCAP : 0,
    gap: typeof src.GAP === 'number' ? src.GAP : 16,
    reflowgap: typeof src.REFLOWGAP === 'number' ? src.REFLOWGAP : 8,
    beside: typeof src.BESIDE === 'string' ? src.BESIDE : 'adaptive',
    push: typeof src.PUSH === 'string' ? src.PUSH : 'siblings',
    allowshrink: src.ALLOWSHRINK !== false,
    clampviewport: src.CLAMPVIEWPORT !== false,
    rules: Array.isArray(src.RULES) ? compfreezevalue(src.RULES) : Object.freeze([]),
    dimensions: dimensions
  });
}

function compspacefromactor(actorlayout, fallbackbox) {
  var sp = (actorlayout && actorlayout.SPACE && typeof actorlayout.SPACE === 'object') ? actorlayout.SPACE : {};
  var w = typeof sp.WIDTH === 'number' ? sp.WIDTH : (fallbackbox.width && fallbackbox.width.unit === 'px' ? fallbackbox.width.value : null);
  var h = typeof sp.HEIGHT === 'number' ? sp.HEIGHT : (fallbackbox.height && fallbackbox.height.unit === 'px' ? fallbackbox.height.value : null);
  var x = typeof sp.X === 'number' ? sp.X : (fallbackbox.x && fallbackbox.x.unit === 'px' ? fallbackbox.x.value : null);
  var y = typeof sp.Y === 'number' ? sp.Y : (fallbackbox.y && fallbackbox.y.unit === 'px' ? fallbackbox.y.value : null);
  var area = (typeof w === 'number' && typeof h === 'number') ? Math.round(w * h) : 0;
  return Object.freeze({ x: x, y: y, width: w, height: h, area: area });
}

var COMPOBJECTCONFIG = Object.freeze({
  board: Object.freeze({ type: 'BOARD', container: true, movable: false }),
  modal: Object.freeze({ type: 'BOARD', container: true, movable: false }),
  card: Object.freeze({ type: 'CARD', container: false, movable: true }),
  text: Object.freeze({ type: 'TEXT', container: false, movable: true }),
  title: Object.freeze({ type: 'TEXT', container: false, movable: true }),
  button: Object.freeze({ type: 'TEXT', container: false, movable: true }),
  label: Object.freeze({ type: 'TEXT', container: false, movable: true }),
  input: Object.freeze({ type: 'TEXT', container: false, movable: true }),
  select: Object.freeze({ type: 'TEXT', container: false, movable: true }),
  animation: Object.freeze({ type: 'TEXT', container: false, movable: true }),
  writer: Object.freeze({ type: 'TEXT', container: false, movable: true })
});

function compcheckinterface(typevalue, keys, label) {
  if (!typevalue || typeof typevalue.structure !== 'function') return;
  var structure = typevalue.structure();
  var members = structure.members || {};
  var unknown = keys.filter(function (k) { return !Object.prototype.hasOwnProperty.call(members, k); });
  var missing = structure.required.filter(function (k) { return keys.indexOf(k) === -1; });
  var diffs = unknown.map(function (k) { return 'unknown field ' + k; }).concat(missing.map(function (k) { return 'missing required field ' + k; }));
  if (diffs.length > 0) {
    throw COMPOSITIONERROR('message interface diff for ' + label + ': ' + diffs.join('; '), 'composition-interface', { LABEL: label, DIFFS: diffs });
  }
}

function compcheckpayload(typevalue, payload, label) {
  compcheckinterface(typevalue, Object.keys(payload || {}), label);
  if (!typevalue || typeof typevalue.validate !== 'function') return;
  var result = typevalue.validate(payload);
  if (result.valid !== true) {
    throw COMPOSITIONERROR('message payload rejected for ' + label + ': ' + result.errors.join('; '), 'composition-interface', { LABEL: label, ERRORS: result.errors });
  }
}

function COMPOBJECTCREATE(type, tag, kind, place, movable, fit, fitaxis, policy, markup, elementId, parentId) {
  var resolvedType = type;
  var xdim = compparsedim(place && place.x);
  var ydim = compparsedim(place && place.y);
  var wdim = compparsedim(place && place.width);
  var hdim = compparsedim(place && place.height);
  var mode = (xdim !== null || ydim !== null) ? 'placed' : 'flow';

  var originVal = Object.freeze({
    MODE: mode,
    X: compactordim(xdim),
    Y: compactordim(ydim),
    WIDTH: compactordim(wdim),
    HEIGHT: compactordim(hdim)
  });
  var dimensionsVal = Object.freeze({
    WIDTH: compactordim(wdim),
    HEIGHT: compactordim(hdim)
  });
  var styleAttr = {};
  if (wdim !== null) styleAttr.width = compformatdim(wdim);
  if (hdim !== null) styleAttr.height = compformatdim(hdim);

  var NODE = COMPNODEFROM(markup, elementId);
  var ELEMENTREF = null;
  if (NODE !== null) {
    Object.keys(styleAttr).forEach(function (KEY) { NODE.style[KEY] = styleAttr[KEY]; });
    ELEMENTREF = (typeof createdomref === 'function') ? createdomref(NODE, null) : NODE;
  }

  var payload = {
    ID: elementId, MARKUP: markup,
    TAG: tag || 'div',
    KIND: kind, TYPE: resolvedType,
    MOVABLE: movable,
    FIT: fit, FITAXIS: fitaxis,
    POLICY: policy ? compfreezevalue(policy) : null,
    PLACE: originVal, STYLE: styleAttr, PARENT: parentId || null,
    OVERLAP: (place && Number(place.overlap) === 1) ? 1 : 0,
    ORIGIN: originVal,
    GEOMETRY: originVal,
    DIMENSIONS: dimensionsVal,
    REF: ELEMENTREF
  };
  compcheckpayload((typeof OBECREATETYPE !== 'undefined') ? OBECREATETYPE : null, payload, 'OBECREATE');

  return sendandawait('OBJECTACTOR', 'OBECREATE', payload, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT').then(function (reply) {
    if (!reply || reply.ERROR !== undefined) {
      throw COMPOSITIONERROR('objectcreate failed for "' + elementId + '": ' + String(reply && reply.ERROR), 'composition-create', { BLOCKID: elementId });
    }
    return {
      ID: reply.ID || elementId,
      REF: ELEMENTREF,
      ELEMENT: NODE,
      ENFORCER: reply.ENFORCER || null,
      GEOMETRY: reply.GEOMETRY || originVal,
      DIMENSIONS: reply.DIMENSIONS || dimensionsVal,
      LAYOUT: reply.LAYOUT || null
    };
  });
}

function COMPATTACHTREE(targetId, childEntries) {
  if (!targetId || !Array.isArray(childEntries) || childEntries.length === 0) return Promise.resolve(null);
  var ids = childEntries.reduce(function (acc, entry) {
    var cid = (entry && entry.ID !== undefined) ? entry.ID : (entry && entry.id);
    if (cid !== undefined && cid !== null && String(cid).length > 0) return acc.concat([String(cid)]);
    return acc;
  }, []);
  if (ids.length === 0) return Promise.resolve(null);

  var payload = {
    TARGET: String(targetId),
    CHILDREN: ids
  };
  compcheckpayload((typeof OBEATTACHTYPE !== 'undefined') ? OBEATTACHTYPE : null, payload, 'OBEATTACH');
  return sendandawait('OBJECTACTOR', 'OBEATTACH', payload, mailboxresolve('mailboxwaittimeout'), 'RESPONSE').then(function (result) {
    if (result && result.RESPONSE) return result.RESPONSE;
    return result;
  }).catch(function () { return null; });
}

function COMPMOTION(PROPS, ENV, SIG, BLOCKID, ANIMATIONID) {
  var GIVEN = COMPOSITIONOPTION(PROPS.motion, ENV, SIG);
  if (!GIVEN || typeof GIVEN !== 'object') {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" requires motion as an object with a kind or states',
      'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: 'motion' });
  }
  var SPEC = GIVEN;
  if (typeof SPEC.origin !== 'string' || SPEC.origin.length === 0) {
    SPEC = (typeof copykeys === 'function') ? copykeys(SPEC, {}) : Object.keys(SPEC).reduce(function (ACC, KEY) {
      ACC[KEY] = SPEC[KEY]; return ACC;
    }, {});
    SPEC.origin = ANIMATIONID;
  }
  if (typeof ANIMATIONMOTION !== 'function') {
    throw COMPOSITIONERROR('the motion grammar is unavailable: ANIMATIONMOTION', 'composition-message', null);
  }
  var COMPILED = null;
  try { COMPILED = ANIMATIONMOTION({ motion: SPEC, graphic: PROPS.graphic }); } catch (REJECTED) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" has an invalid motion: '
      + String((REJECTED && REJECTED.message) || REJECTED), 'composition-motion',
      { BLOCKID: BLOCKID, DETAIL: String((REJECTED && REJECTED.message) || REJECTED) });
  }
  if (!COMPILED || !COMPILED.ast) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" motion did not compile to a timeline', 'composition-motion', { BLOCKID: BLOCKID });
  }
  var NUMBER = function (VALUE, FALLBACK) { return (typeof VALUE === 'number' && isFinite(VALUE) && VALUE > 0) ? VALUE : FALLBACK; };
  var TIMING = function (NAME, VALUE, LOW) {
    if (VALUE === undefined || VALUE === null) return null;
    if (typeof VALUE !== 'number' || isFinite(VALUE) === false || VALUE < LOW) {
      throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" ' + NAME + ' must be a number of milliseconds at '
        + (LOW === 0 ? 'or above zero' : 'or above the ' + String(LOW) + ' ms cadence'),
        'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: NAME, RECEIVED: String(VALUE) });
    }
    return VALUE;
  };
  TIMING('interval', COMPOSITIONOPTION(PROPS.interval, ENV, SIG), 16);
  TIMING('timeout', COMPOSITIONOPTION(PROPS.timeout, ENV, SIG), 1);
  TIMING('dwell', COMPOSITIONOPTION(PROPS.dwell, ENV, SIG), 0);
  var NATIVE = String(SPEC.kind || '');
  var LIST = function (NAME) {
    var ITEMS = SPEC[NAME];
    if (Array.isArray(ITEMS) === false || ITEMS.length < 2
        || ITEMS.reduce(function (BAD, ITEM) { return BAD || typeof ITEM !== 'string'; }, false)) {
      throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" motion of kind ' + NATIVE + ' requires ' + NAME
        + ' as at least two strings', 'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: 'motion.' + NAME, KIND: NATIVE });
    }
  };
  if (NATIVE === 'colour') LIST('colors');
  if (NATIVE === 'frames') LIST('svgs');
  return { ast: COMPILED.ast, kind: (typeof SPEC.kind === 'string') ? SPEC.kind : null, origin: String(SPEC.origin), interval: NUMBER(COMPOSITIONOPTION(PROPS.interval, ENV, SIG), 16), colors: Array.isArray(SPEC.colors) ? SPEC.colors.slice() : null, svgs: Array.isArray(SPEC.svgs) ? SPEC.svgs.slice() : null, every: (typeof SPEC.every === 'number' && SPEC.every > 0) ? SPEC.every : null, timeout: (function () { var GIVENED = COMPOSITIONOPTION(PROPS.timeout, ENV, SIG); return (typeof GIVENED === 'number' && isFinite(GIVENED) && GIVENED > 0) ? GIVENED : null; })(), dwell: NUMBER(COMPOSITIONOPTION(PROPS.dwell, ENV, SIG), 240), loop: COMPILED.ast.loop === true, duration: COMPILED.ast.duration };
}

function COMPCOND(PROPS, ENV, SIG, BLOCKID) {
  if (PROPS.condition === undefined || PROPS.condition === null) return null;
  if (typeof ANIMATIONCONDITION === 'function') {
    var CHECKED = ANIMATIONCONDITION(PROPS.condition);
    if (CHECKED === null) {
      throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" condition must be {fn, inputs} with a function', 'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: 'condition' });
    }
    return CHECKED;
  }
  if (typeof PROPS.condition.fn !== 'function') {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" condition.fn must be a function literal in the block', 'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: 'condition' });
  }
  return { fn: PROPS.condition.fn, inputs: Array.isArray(PROPS.condition.inputs) ? PROPS.condition.inputs : [] };
}

function COMPGATE(RUNID, CONDITION, ENV, INTERVAL) {
  if (!CONDITION) return true;
  var HOLDS = false;
  try { HOLDS = CONDITION.fn({}, ENV) === true; } catch (IGNORED) { HOLDS = false; }
  if (HOLDS === false) return false;
  setTimeout(function () {
    if (!document.getElementById(RUNID)) return;
    var STILL = false;
    try { STILL = CONDITION.fn({}, ENV) === true; } catch (IGNORED) { STILL = false; }
    if (STILL === true) { COMPGATE(RUNID, CONDITION, ENV, INTERVAL); return; }
    if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('RENDERACTOR', 'GRAPHICANIMATE')) {
      sendandawait('RENDERACTOR', 'GRAPHICANIMATE', { ACTION: 'END', ANIMATIONID: RUNID }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
    }
  }, Math.max(Number(INTERVAL) || 16, 16));
  return true;
}

function COMPSIGNAL(ID, SPEC, ACTION, PATCH) {
  var PAYLOAD = { ACTION: ACTION, ANIMATIONID: String(ID) };
  if (ACTION === 'START') PAYLOAD.MOTION = { ast: SPEC.ast, kind: SPEC.kind };
  if (ACTION === 'UPDATE' && PATCH && PATCH.motion) {
    var REPLACEMENT = COMPMOTION({ motion: PATCH.motion, graphic: '' }, {}, { outputs: {} }, String(ID), String(ID));
    SPEC.ast = REPLACEMENT.ast; SPEC.kind = REPLACEMENT.kind; SPEC.loop = REPLACEMENT.loop; SPEC.duration = REPLACEMENT.duration;
    if (typeof PATCH.interval === 'number') SPEC.interval = PATCH.interval;
    if (PATCH.timeout !== undefined) SPEC.timeout = PATCH.timeout;
    if (typeof PATCH.dwell === 'number') SPEC.dwell = PATCH.dwell;
    PAYLOAD.MOTION = { ast: SPEC.ast, kind: SPEC.kind };
  }
  if (ACTION === 'UPDATE' && (!PATCH || typeof PATCH !== 'object')) {
    return Promise.reject(COMPOSITIONERROR('update takes an object of motion, interval, timeout, dwell', 'composition-argument', { ID: ID }));
  }
  if (typeof SPEC.interval === 'number') PAYLOAD.INTERVAL = SPEC.interval;
  if (SPEC.timeout !== null && typeof SPEC.timeout === 'number') PAYLOAD.TIMEOUT = SPEC.timeout;
  if (typeof SPEC.dwell === 'number') PAYLOAD.DWELL = SPEC.dwell;
  if (PATCH && PATCH.restart === true) PAYLOAD.RESTART = true;
  if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', 'GRAPHICANIMATE')) {
    return Promise.reject(COMPOSITIONERROR('message type not registered: GRAPHICANIMATE', 'composition-message', null));
  }
  return sendandawait('RENDERACTOR', 'GRAPHICANIMATE', PAYLOAD, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
}

function COMPNAMESVALUE(VALUE, SIG, BLOCKID, ARGUMENT, NOUN) {
  if (typeof VALUE !== 'string') {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" ' + ARGUMENT + ' must name ' + NOUN + ': a '
      + (typeof VALUE) + (Array.isArray(VALUE) ? ' literal' : ' value') + ' is not a name',
      'composition-kind', { BLOCKID: BLOCKID, ARGUMENT: ARGUMENT, RECEIVED: typeof VALUE });
  }
  if (COMPISDYNAMIC(VALUE, SIG) === true) return;
  var DEPS = (SIG && SIG.deps) ? SIG.deps : [];
  if (DEPS.indexOf(VALUE) !== -1) return;
  throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" ' + ARGUMENT + ' names "' + VALUE + '" but nothing in '
    + 'the chain produces it: ' + NOUN + ' comes from a block output', 'composition-name',
    { BLOCKID: BLOCKID, ARGUMENT: ARGUMENT, NAME: VALUE, INPUTS: ((SIG && SIG.inputs) || []).join(', ') });
}

function COMPMOTIONTARGETS(AST) {
  var STATES = Array.isArray(AST.states) ? AST.states : [];
  return STATES.reduce(function (ACC, STATE) {
    var POSE = (STATE && Array.isArray(STATE.pose)) ? STATE.pose : [];
    return POSE.reduce(function (INNER, CMD) {
      if (!CMD) return INNER;
      var NEXT = INNER;
      if (typeof CMD.target === 'string' && CMD.target.length > 0 && CMD.target.indexOf(' ') < 0) NEXT = NEXT.concat([CMD.target]);
      var PIVOT = (CMD.fields && typeof CMD.fields.origin === 'string') ? CMD.fields.origin : '';
      if (PIVOT.length > 0 && PIVOT.indexOf(' ') < 0) NEXT = NEXT.concat([PIVOT]);
      return NEXT;
    }, ACC);
  }, []);
}

function COMPCHECKTARGETS(MOTION, ALLOWED, BLOCKID, ANIMATIONID) {
  if (!MOTION || !MOTION.ast) return;
  var STRAY = COMPMOTIONTARGETS(MOTION.ast).reduce(function (ACC, TARGET) {
    if (ALLOWED.indexOf(TARGET) !== -1) return ACC;
    return ACC.indexOf(TARGET) === -1 ? ACC.concat([TARGET]) : ACC;
  }, []);
  if (STRAY.length === 0) return;
  throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" ("' + String(ANIMATIONID) + '") moves ids that are not '
    + 'part of its graphic: ' + STRAY.join(', ') + '. The graphic offers ' + ALLOWED.join(', ')
    + ' — motion targets stay inside the object', 'composition-motion-target',
    { BLOCKID: BLOCKID, ID: String(ANIMATIONID), STRAY: STRAY, ALLOWED: ALLOWED });
}

function COMPGEOATTRS(PLACE, FORKIND) {
  var STYLE = {};
  var P = PLACE || {};
  if (P.width !== null && P.width !== undefined) STYLE.width = compformatdim(P.width);
  if (P.height !== null && P.height !== undefined) STYLE.height = compformatdim(P.height);
  return STYLE;
}

function COMPREPORT(REPLY, IDS) {
  var R = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  return { animationid: String(R.ANIMATIONID || ''), phase: String(R.PHASE || 'absent'), ticks: Number(R.TICKS || 0), motionids: Array.isArray(R.MOTIONIDS) ? R.MOTIONIDS : IDS, error: R.ERROR !== undefined ? String(R.ERROR) : null };
}

function COMPREQUIREDOUTPUTS(SIG, BLOCKID, NAME, SUFFIXES) {
  var DECLARED = SIG && SIG.outputs ? SIG.outputs : {};
  var MISSING = SUFFIXES.reduce(function (ACC, SUFFIX) {
    return Object.prototype.hasOwnProperty.call(DECLARED, NAME + SUFFIX) ? ACC : ACC.concat([NAME + SUFFIX]);
  }, []);
  if (MISSING.length > 0) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" must declare ' + MISSING.join(', ')
      + ' as outputs: a control surface an author cannot name is not a contract', 'composition-outputs',
      { BLOCKID: BLOCKID, MISSING: MISSING });
  }
}

function COMPOSITIONERROR(DETAIL, KIND, EXTRA) {
  var FAILED = new Error('[COMPOSITION] ' + DETAIL);
  FAILED.diagnostic = { KIND: KIND || 'composition', DETAIL: DETAIL, EXTRA: EXTRA || null };
  return FAILED;
}

function COMPPROPS(MERGED) { return (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {}; }
function COMPOSITIONOPTION(VALUE, ENV, SIG) { return (typeof OPTIONVALUE === 'function') ? OPTIONVALUE(VALUE, ENV, SIG) : VALUE; }

function COMPISDYNAMIC(VALUE, SIG) {
  if (typeof VALUE !== 'string' || VALUE.length === 0) return false;
  var INPUTS = (SIG && SIG.inputs) ? SIG.inputs : [];
  if (INPUTS.indexOf(VALUE) !== -1) return true;
  return (typeof containspathaccessorchars === 'function') && containspathaccessorchars(VALUE);
}

function COMPSTATIC(VALUE, SIG) { return COMPISDYNAMIC(VALUE, SIG) ? null : VALUE; }

function COMPNAME(PROPS, KIND, SIG, BLOCKID) {
  var NAME = (typeof PROPS.objectname === 'string' && PROPS.objectname.length > 0) ? PROPS.objectname : (KIND + 'object');
  if (!Object.prototype.hasOwnProperty.call(SIG.outputs || {}, NAME)) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" must declare ' + NAME
      + ' as an output: objectname has to be one of the block outputs so the built object reaches the chain',
      'composition-outputs', { BLOCKID: BLOCKID, NAME: NAME, FOUND: Object.keys(SIG.outputs || {}).join(', ') });
  }
  return NAME;
}

function COMPID(PROPS, ENV, SIG, BLOCKID, SUFFIX) {
  var GIVEN = COMPOSITIONOPTION(PROPS.id, ENV, SIG);
  return (typeof GIVEN === 'string' && GIVEN.length > 0) ? GIVEN : (String(BLOCKID) + SUFFIX);
}

function COMPREQUIREDTEXT(PROPS, SIG, BLOCKID, NAME) {
  var GIVEN = COMPSTATIC(PROPS[NAME], SIG);
  if (GIVEN === null) return;
  if (typeof GIVEN !== 'string' || GIVEN.length === 0) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" requires ' + NAME + ' as a non-empty string', 'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: NAME, RECEIVED: typeof GIVEN });
  }
}

function COMPSPEC(KIND, TAG, PROPS) {
  var SIZE = function (VALUE) {
    if (VALUE === undefined || VALUE === null || VALUE === '') return null;
    return (typeof VALUE === 'string' || typeof VALUE === 'number') ? VALUE : null;
  };
  return {
    kind: KIND, tag: TAG,
    attrs: { name: PROPS.name, value: PROPS.value, type: PROPS.type, inputmode: PROPS.inputmode, step: PROPS.step, placeholder: PROPS.placeholder, autocomplete: PROPS.autocomplete, for: PROPS.for, label: PROPS.label },
    text: (typeof PROPS.text === 'string') ? PROPS.text : '', motion: null, graphic: (typeof PROPS.graphic === 'string') ? PROPS.graphic : null,
    options: Array.isArray(PROPS.options) ? PROPS.options.slice() : null, level: (typeof PROPS.level === 'number') ? PROPS.level : null,
    place: { x: SIZE(PROPS.x), y: SIZE(PROPS.y), overlap: (Number(PROPS.overlap) === 1) ? 1 : 0, width: SIZE(PROPS.width), height: SIZE(PROPS.height) }
  };
}

function COMTESCAPE(VALUE) {
  return String(VALUE === undefined || VALUE === null ? '' : VALUE).split('').reduce(function (ACC, CH) {
    return ACC + ((CH === '&') ? '&amp;' : (CH === '<') ? '&lt;' : (CH === '>') ? '&gt;' : (CH === '"') ? '&quot;' : (CH === "'") ? '&#39;' : CH);
  }, '');
}

function COMPATTRSTRING(ATTRS) {
  return Object.keys(ATTRS || {}).reduce(function (ACC, KEY) {
    var VALUE = ATTRS[KEY];
    if (VALUE === undefined || VALUE === null || VALUE === false || KEY === 'label') return ACC;
    if (VALUE === true) return ACC + ' ' + KEY + '="' + KEY + '"';
    return ACC + ' ' + KEY + '="' + COMTESCAPE(VALUE) + '"';
  }, '');
}

function COMPSIZEATTR(VALUE) { return (VALUE === null || VALUE === undefined) ? '' : ((typeof VALUE === 'number') ? String(VALUE) + 'px' : String(VALUE)); }
function COMPCONTAINERATTRS(SPEC) {
  var LABEL = SPEC.attrs && SPEC.attrs['aria-label'];
  return (typeof LABEL === 'string' && LABEL.length > 0) ? ' aria-label="' + COMTESCAPE(LABEL) + '"' : '';
}

function compmodalshown(openstate) {
  return !(openstate === false || openstate === 'false');
}

function COMPCONTAINERMARKUP(SPEC, OPENSTATE) {
  if (SPEC.kind === 'board') {
    return '<div role="group"' + COMPCONTAINERATTRS(SPEC) + ' style="position:relative;box-sizing:border-box;"></div>';
  }
  var SHOWN = compmodalshown(OPENSTATE);
  var CARDSTYLE = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;box-sizing:border-box;padding-top:44px;max-width:92vw;max-height:92vh;overflow:auto;' + ((SPEC.place.width !== null) ? 'width:' + COMPSIZEATTR(SPEC.place.width) + ';' : '') + ((SPEC.place.height !== null) ? 'height:' + COMPSIZEATTR(SPEC.place.height) + ';max-height:none;' : '');
  return '<div role="dialog" aria-modal="true" tabindex="-1" aria-hidden="' + (SHOWN ? 'false' : 'true') + '"' + COMPCONTAINERATTRS(SPEC) + ' style="position:fixed;inset:0;display:' + (SHOWN ? 'block' : 'none') + ';z-index:900;">' + '<div aria-hidden="true" style="position:fixed;inset:0;background:rgba(0, 0, 0, 0.62);z-index:1;"></div>' + '<div style="' + CARDSTYLE + '"></div>' + '<button type="button" aria-label="Close" style="position:fixed;top:8px;right:8px;z-index:3">×</button></div>';
}

function MODALPARTS(HOST) {
  var KIDS = Array.prototype.slice.call(HOST.children || []);
  var BACKDROP = KIDS.reduce(function (ACC, KID) { return ACC || (KID.tagName === 'DIV' && KID.getAttribute('aria-hidden') === 'true' ? KID : null); }, null);
  var CONTENT = KIDS.reduce(function (ACC, KID) { return ACC || (KID.tagName === 'DIV' && KID !== BACKDROP ? KID : null); }, null);
  var CLOSE = KIDS.reduce(function (ACC, KID) { return ACC || (KID.tagName === 'BUTTON' ? KID : null); }, null);
  return { backdrop: BACKDROP, content: CONTENT, close: CLOSE };
}

var MODALWIRED = {};

function MODALWIRE(HOST, OPENSTATE) {
  var ID = String(HOST.id || '');
  var PARTS = MODALPARTS(HOST);
  var CLOSEFN = function () { COMPHIDE(ID, true); };
  if (MODALWIRED[ID] !== true) {
    if (PARTS.close) PARTS.close.addEventListener('click', CLOSEFN);
    if (PARTS.backdrop) PARTS.backdrop.addEventListener('click', CLOSEFN);
    HOST.addEventListener('keydown', function (EVENT) { if (EVENT && (EVENT.key === 'Escape' || EVENT.keyCode === 27)) CLOSEFN(); });
    MODALWIRED[ID] = true;
  }
  var SHOWN = (OPENSTATE === undefined) ? (HOST.style && HOST.style.display !== 'none') : compmodalshown(OPENSTATE);
  return COMPHIDE(ID, !SHOWN);
}

var CARDWIRED = {};

var FITBUTTONICONS = Object.freeze({
  fixed: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  autofit: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  refit: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.4 1.8v3.4h-3.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
});

function FITBUTTONHTML(MODE) { return FITBUTTONICONS[MODE] || FITBUTTONICONS.autofit; }

function compfindfitbtnrec(KIDS, INDEX) {
  if (!KIDS || INDEX >= KIDS.length) return null;
  var KID = KIDS[INDEX];
  if (KID && KID.tagName === 'BUTTON' && typeof KID.getAttribute === 'function') {
    var LABEL = String(KID.getAttribute('aria-label') || '');
    if (LABEL.indexOf('Change fit') === 0) return KID;
  }
  return compfindfitbtnrec(KIDS, INDEX + 1);
}

function CARDFITBUTTON(HOST) { return compfindfitbtnrec(Array.prototype.slice.call((HOST && HOST.children) || [], 0), 0); }

function comppaintfitbtn(BTN, MODE) {
  if (!BTN) return;
  BTN.innerHTML = FITBUTTONHTML(MODE);
  BTN.setAttribute('aria-label', 'Change fit: ' + MODE);
  BTN.setAttribute('title', MODE);
}

function CARDWIRE(HOST, FIT, IDOVERRIDE) {
  var ID = String(IDOVERRIDE || (HOST && HOST.id) || '');
  var BTN = CARDFITBUTTON(HOST);
  var INITIALMODE = (typeof FIT === 'string' && COMPFITMODES.indexOf(FIT) !== -1) ? FIT : 'autofit';
  comppaintfitbtn(BTN, INITIALMODE);

  if (BTN && CARDWIRED[ID] !== BTN) {
    BTN.addEventListener('click', function () {
      var TIMEOUT = mailboxresolve('mailboxwaittimeout');
      var PAINTED = INITIALMODE;
      sendandawait('OBJECTACTOR', 'OBEQUERY', { ID: ID }, TIMEOUT, 'RESPONSE').then(function (REPLY) {
        var REC = REPLY && REPLY.RECORD;
        var CURRENTMODE = (REC && COMPFITMODES.indexOf(REC.FIT) !== -1) ? REC.FIT : INITIALMODE;
        var NEXTMODE = compnextfitmode(CURRENTMODE);
        var AXIS = (REC && COMPFITAXES.indexOf(REC.FITAXIS) !== -1) ? REC.FITAXIS : 'both';
        PAINTED = CURRENTMODE;
        comppaintfitbtn(BTN, NEXTMODE);
        return sendandawait('RENDERACTOR', 'OBJECTFIT', {
          ID: ID,
          MODE: NEXTMODE,
          AXIS: AXIS
        }, TIMEOUT, 'DOMRESULT');
      }).catch(function (ERR) {
        comppaintfitbtn(BTN, PAINTED);
        if (typeof console !== 'undefined' && console.warn) console.warn('[CARDWIRE] fit failed for "' + ID + '":', ERR && ERR.message ? ERR.message : ERR);
      });
    });
    CARDWIRED[ID] = BTN;
  }
  return Object.freeze({ id: ID, fit: INITIALMODE });
}

function COMPMARKUP(SPEC) {
  if (SPEC.kind === 'board' || SPEC.kind === 'modal') return COMPCONTAINERMARKUP(SPEC, SPEC.open);
  var OPEN = '<' + SPEC.tag + COMPATTRSTRING(SPEC.attrs);
  if (SPEC.kind === 'input') return OPEN + ' />';
  if (SPEC.kind === 'select') {
    var OPTIONS = (SPEC.options || []).reduce(function (ACC, ENTRY) {
      var VALUE = (ENTRY && typeof ENTRY === 'object' && ENTRY.value !== undefined) ? ENTRY.value : ENTRY;
      var LABEL = (ENTRY && typeof ENTRY === 'object' && ENTRY.label !== undefined) ? ENTRY.label : ENTRY;
      return ACC + '<option value="' + COMTESCAPE(VALUE) + '">' + COMTESCAPE(LABEL) + '</option>';
    }, '');
    return OPEN + '>' + OPTIONS + '</' + SPEC.tag + '>';
  }
  if (SPEC.kind === 'card') {
    var FITMODE = (typeof SPEC.fit === 'string' && COMPFITMODES.indexOf(SPEC.fit) !== -1) ? SPEC.fit : 'autofit';
    return OPEN + ' style="position:relative;">' + '<button type="button" aria-label="Change fit: ' + FITMODE + '" title="' + FITMODE + '" style="position:absolute;top:4px;right:4px;z-index:3;display:block;line-height:0;padding:4px;">' + FITBUTTONHTML(FITMODE) + '</button></' + SPEC.tag + '>';
  }
  return OPEN + '>' + COMTESCAPE(SPEC.text) + '</' + SPEC.tag + '>';
}

function compcompiledraw(elementid, kind, defaultbox) {
  return function draw(box, extra) {
    var chosen = (box && typeof box === 'object') ? box : defaultbox;
    if (typeof OBJECTCOMPILEDRAW === 'function') return OBJECTCOMPILEDRAW(elementid, kind)(chosen, extra);
    return sendandawait('RENDERACTOR', 'COMMITPLAN', {
      PLAN: [Object.freeze({
        ID: elementid,
        KIND: kind,
        MODE: (chosen && chosen.mode) || 'flow',
        X: chosen ? chosen.x : null,
        Y: chosen ? chosen.y : null,
        WIDTH: chosen ? chosen.width : null,
        HEIGHT: chosen ? chosen.height : null,
        EXTRA: extra || null
      })]
    }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
  };
}

function compcompileinsertinto(elementid, kind) {
  if (COMPISTYPEABLE(kind, COMPCONTAINERS) !== true) return null;
  if (typeof OBJECTCOMPILEINSERTINTO === 'function') return OBJECTCOMPILEINSERTINTO(elementid, kind);
  return function insertinto(children) {
    var list = Array.isArray(children) ? children : (children ? [children] : []);
    return sendandawait('RENDERACTOR', 'ELEMENTINSERT', {
      TARGET: elementid,
      TARGETID: elementid,
      TARGETKIND: kind,
      ELEMENTS: list.map(compinsertentry)
    }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
  };
}

function COMPELEMENTCOMPILER(KIND, TAG, SUFFIX, CHECK) {
  return function (MERGED, ID, SIG) {
    var PROPS = COMPPROPS(MERGED);
    var NAME = COMPNAME(PROPS, KIND, SIG, ID);
    if (CHECK) CHECK(PROPS, SIG, ID, NAME);
    var CONFIG = COMPOBJECTCONFIG[KIND] || COMPOBJECTCONFIG.text;
    compcheckinterface((typeof OBECREATETYPE !== 'undefined') ? OBECREATETYPE : null, ['ID', 'MARKUP', 'TAG', 'KIND', 'TYPE', 'MOVABLE', 'FIT', 'FITAXIS', 'POLICY', 'PLACE', 'STYLE', 'PARENT', 'OVERLAP', 'ORIGIN', 'GEOMETRY', 'DIMENSIONS', 'REF'], 'OBECREATE');

    return function (env) {
      var SPEC = COMPSPEC(KIND, TAG, PROPS);
      var FORVALUE = COMPOSITIONOPTION(PROPS.for, env, SIG);
      if (FORVALUE && typeof FORVALUE === 'object') SPEC.attrs.for = String(FORVALUE.id || '');
      else if (typeof FORVALUE === 'string' && FORVALUE.length > 0) SPEC.attrs.for = FORVALUE;
      var LEVEL = COMPOSITIONOPTION(PROPS.level, env, SIG);
      if (KIND === 'title') {
        if (LEVEL !== 1 && LEVEL !== 2 && LEVEL !== 3) {
          throw COMPOSITIONERROR('block "' + String(ID) + '" level must be 1, 2 or 3', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'level', RECEIVED: String(LEVEL) });
        }
        SPEC.tag = 'h' + LEVEL; SPEC.level = LEVEL;
      }
      if (KIND === 'button') SPEC.attrs.type = 'button';
      if (KIND === 'input') {
        var TYPE = COMPOSITIONOPTION(PROPS.type, env, SIG);
        SPEC.attrs.type = (COMPGROUNDTYPES.indexOf(TYPE) === -1) ? 'text' : TYPE;
        if (COMPOSITIONOPTION(PROPS.required, env, SIG) === true) SPEC.attrs.required = '';
      }
      ['name', 'value', 'placeholder', 'inputmode', 'step', 'autocomplete'].forEach(function (KEY) {
        var ATTRVALUE = COMPOSITIONOPTION(SPEC.attrs[KEY], env, SIG);
        if (ATTRVALUE !== undefined) SPEC.attrs[KEY] = ATTRVALUE;
      });
      var TEXT = COMPOSITIONOPTION(PROPS.text, env, SIG);
      if (typeof TEXT === 'string') SPEC.text = TEXT;
      var OPTIONS = COMPOSITIONOPTION(PROPS.options, env, SIG);
      if (Array.isArray(OPTIONS)) SPEC.options = OPTIONS.slice();
      var PLACE = COMPOSITIONOPTION(PROPS.place, env, SIG);
      if (PLACE && typeof PLACE === 'object') {
        ['x', 'y', 'width', 'height', 'overlap'].forEach(function (KEY) {
          if (PLACE[KEY] !== undefined) SPEC.place[KEY] = PLACE[KEY];
        });
      }
      ['x', 'y', 'width', 'height', 'overlap'].forEach(function (KEY) {
        var PLACEVALUE = COMPOSITIONOPTION(SPEC.place[KEY], env, SIG);
        if (PLACEVALUE !== undefined) SPEC.place[KEY] = PLACEVALUE;
      });
      var LABEL = COMPOSITIONOPTION(PROPS.label, env, SIG);
      if (typeof LABEL !== 'string' && typeof PROPS.title === 'string') LABEL = PROPS.title;
      if (typeof LABEL === 'string' && LABEL.length > 0) SPEC.attrs['aria-label'] = LABEL;
      var OPENSTATE = (KIND === 'modal') ? COMPOSITIONOPTION(PROPS.open, env, SIG) : null;
      SPEC.open = OPENSTATE;

      var givenmovable = COMPOSITIONOPTION(PROPS.movable, env, SIG);
      var MOVABLE = (typeof givenmovable === 'boolean') ? givenmovable : CONFIG.movable;
      var givenpolicy = COMPOSITIONOPTION(PROPS.policy, env, SIG);
      var POLICY = (givenpolicy && typeof givenpolicy === 'object') ? compfreezevalue(givenpolicy) : null;
      var givenfit = (KIND === 'card') ? COMPFITVALUE(PROPS, env, SIG) : COMPOSITIONOPTION(PROPS.fit, env, SIG);
      var DEFAULTFIT = (KIND === 'card') ? 'autofit' : 'fixed';
      var FIT = (typeof givenfit === 'string' && COMPFITMODES.indexOf(givenfit) !== -1) ? givenfit : DEFAULTFIT;
      var givenAxis = COMPOSITIONOPTION(PROPS.axis, env, SIG);
      var FITAXIS = (typeof givenAxis === 'string' && COMPFITAXES.indexOf(givenAxis) !== -1) ? givenAxis : 'both';

      if (KIND === 'card' && COMPFITMODES.indexOf(FIT) === -1) {
        throw COMPOSITIONERROR('block "' + String(ID) + '" fit must be one of ' + COMPFITMODES.join(', '), 'composition-argument', { BLOCKID: ID, ARGUMENT: 'fit', RECEIVED: String(FIT) });
      }
      SPEC.fit = FIT;
      SPEC.fitaxis = FITAXIS;

      var ELEMENTID = COMPID(PROPS, env, SIG, ID, SUFFIX);
      var MOTION = null;
      var MARKUP = null;
      if (KIND === 'animation') {
        var GRAPHIC = COMPOSITIONOPTION(PROPS.graphic, env, SIG);
        var MOTIONPROPS = Object.keys(PROPS).reduce(function (ACC, KEY) { ACC[KEY] = PROPS[KEY]; return ACC; }, {});
        MOTIONPROPS.graphic = GRAPHIC;
        MOTION = COMPMOTION(MOTIONPROPS, env, SIG, ID, ELEMENTID);
        MARKUP = String(GRAPHIC);
      } else {
        MARKUP = COMPMARKUP(SPEC);
      }

      return COMPOBJECTCREATE(CONFIG.type, SPEC.tag, KIND, SPEC.place, MOVABLE, FIT, FITAXIS, POLICY, MARKUP, ELEMENTID, null)
        .then(function (builtReply) {
          var ISCONTAINER = CONFIG.container;
          var DIMENSIONS = Object.freeze({
            width: compparsedim(SPEC.place.width),
            height: compparsedim(SPEC.place.height)
          });
          var ORIGINALBOX = Object.freeze({
            mode: ((SPEC.place.x != null) || (SPEC.place.y != null)) ? 'placed' : 'flow',
            x: compparsedim(SPEC.place.x),
            y: compparsedim(SPEC.place.y),
            width: DIMENSIONS.width,
            height: DIMENSIONS.height
          });
          var CURRENTBOX = compboxtolayout(builtReply.GEOMETRY || ORIGINALBOX);
          var ENFORCER = compenforcerfromactor(builtReply.ENFORCER, DIMENSIONS);
          var SPACE = compspacefromactor(builtReply.LAYOUT, CURRENTBOX);
          var LAYOUT = Object.freeze({
            mode: CURRENTBOX.mode,
            fit: FIT,
            fitaxis: FITAXIS,
            parent: (builtReply.LAYOUT && builtReply.LAYOUT.PARENT) ? builtReply.LAYOUT.PARENT : null,
            children: Object.freeze([]),
            gap: ENFORCER.gap,
            space: SPACE
          });
          var GEOMETRY = Object.freeze({
            original: ORIGINALBOX,
            current: CURRENTBOX,
            layout: LAYOUT
          });
          var DRAWFN = compcompiledraw(ELEMENTID, KIND, ORIGINALBOX);
          var INSERTFN = compcompileinsertinto(ELEMENTID, KIND);

          var OBJFIELDS = {
            id: ELEMENTID, html: MARKUP, element: builtReply.REF || builtReply.ELEMENT || builtReply.ID || ELEMENTID,
            kind: KIND, tag: SPEC.tag, shape: ISCONTAINER ? COMPSHAPES.container : COMPSHAPES.element,
            place: compfreezevalue(SPEC.place),
            dimensions: DIMENSIONS,
            enforcer: ENFORCER,
            origin: ORIGINALBOX,
            geometry: GEOMETRY,
            layout: LAYOUT,
            draw: DRAWFN,
            overlap: (Number(SPEC.place.overlap) === 1) ? 1 : 0,
            movable: MOVABLE, policy: POLICY, fit: FIT, fitaxis: FITAXIS,
            motion: MOTION, motionids: (KIND === 'animation' && builtReply.ELEMENT && typeof ANIMATIONMOTIONIDS === 'function') ? ANIMATIONMOTIONIDS(builtReply.ELEMENT, ELEMENTID) : [],
            autostart: PROPS.autostart !== false, open: OPENSTATE
          };
          if (INSERTFN !== null) OBJFIELDS.insertinto = INSERTFN;
          var OBJECT = Object.freeze(OBJFIELDS);

          var OUT = {};
          OUT[NAME] = OBJECT;
          OUT[NAME + 'id'] = OBJECT.id;
          OUT[NAME + 'html'] = MARKUP;

          if (KIND === 'modal') {
            MODALSTATES[OBJECT.id] = compmodalshown(OPENSTATE);
            OUT[NAME + 'open'] = function () { return Promise.resolve(COMPHIDE(OBJECT.id, false)); };
            OUT[NAME + 'close'] = function () { return Promise.resolve(COMPHIDE(OBJECT.id, true)); };
            OUT[NAME + 'shown'] = function () { return COMPSHOWN(OBJECT.id); };
            OUT[NAME + 'isshown'] = compmodalshown(OPENSTATE);
            return wrapblockresult(OUT, SIG);
          }

          if (KIND === "card") return wrapblockresult(OUT, SIG);

          if (KIND !== 'animation') return wrapblockresult(OUT, SIG);

          var CONDITION = COMPCOND(PROPS, env, SIG, ID);
          var AUTOSTART = (PROPS.autostart !== false) && COMPGATE(OBJECT.id, CONDITION, env, MOTION.interval);
          void AUTOSTART;
          OUT[NAME + 'motionids'] = OBJECT.motionids;
          OUT[NAME + 'start'] = function () {
            if (COMPGATE(OBJECT.id, CONDITION, env, MOTION.interval) === false) {
              return Promise.resolve({ animationid: OBJECT.id, phase: 'gated' });
            }
            return COMPSIGNAL(OBJECT.id, MOTION, 'START', null).then(function (REPLY) { return COMPREPORT(REPLY, OBJECT.motionids); });
          };
          var ALLOWED = ['motion', 'interval', 'timeout', 'dwell', 'restart'];
          OUT[NAME + 'update'] = function (PATCH) {
            var KEYS = (PATCH && typeof PATCH === 'object') ? Object.keys(PATCH) : [];
            var UNKNOWN = KEYS.reduce(function (ACC, KEY) { return (ALLOWED.indexOf(KEY) === -1) ? ACC.concat([KEY]) : ACC; }, []);
            if (UNKNOWN.length > 0) { return Promise.reject(COMPOSITIONERROR('update patches ' + ALLOWED.join(', ') + ' only', 'composition-argument', { BLOCKID: ID, FIELDS: UNKNOWN })); }
            if (KEYS.length === 0) { return Promise.reject(COMPOSITIONERROR('update requires at least one of ' + ALLOWED.join(', '), 'composition-argument', { BLOCKID: ID })); }
            return COMPSIGNAL(OBJECT.id, MOTION, 'UPDATE', PATCH).then(function (REPLY) { return COMPREPORT(REPLY, OBJECT.motionids); });
          };
          return wrapblockresult(OUT, SIG);
        });
    };
  };
}

var COMPILERMAKETEXT = COMPELEMENTCOMPILER('text', 'p', '-text', function (PROPS, SIG, ID) { COMPREQUIREDTEXT(PROPS, SIG, ID, 'text'); });
var COMPILERMAKETITLE = COMPELEMENTCOMPILER('title', 'h1', '-title', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
  var LEVEL = COMPSTATIC(PROPS.level, SIG);
  if (LEVEL !== null && LEVEL !== 1 && LEVEL !== 2 && LEVEL !== 3) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" level must be 1, 2 or 3', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'level', RECEIVED: String(LEVEL) });
  }
});
var COMPILERMAKEBUTTON = COMPELEMENTCOMPILER('button', 'button', '-button', function (PROPS, SIG, ID) { COMPREQUIREDTEXT(PROPS, SIG, ID, 'text'); });
var COMPILERMAKELABEL = COMPELEMENTCOMPILER('label', 'label', '-label', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
  if (PROPS.for === undefined || PROPS.for === null) throw COMPOSITIONERROR('block "' + String(ID) + '" requires for', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'for' });
});
var COMPILERMAKEINPUT = COMPELEMENTCOMPILER('input', 'input', '-input', function (PROPS, SIG, ID) {
  var TYPE = COMPSTATIC(PROPS.type, SIG);
  if (TYPE !== undefined && TYPE !== null && TYPE !== '' && COMPGROUNDTYPES.indexOf(TYPE) === -1) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" type must be one of ' + COMPGROUNDTYPES.join(', '), 'composition-argument', { BLOCKID: ID, ARGUMENT: 'type', RECEIVED: String(TYPE) });
  }
});
var COMPILERMAKESELECT = COMPELEMENTCOMPILER('select', 'select', '-select', function (PROPS, SIG, ID) {
  var OPTIONS = COMPSTATIC(PROPS.options, SIG);
  if (OPTIONS !== null && (!Array.isArray(OPTIONS) || OPTIONS.length === 0)) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" options must be a non-empty array', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'options' });
  }
});

function COMPFITVALUE(PROPS, ENV, SIG) { return COMPOSITIONOPTION(PROPS.fit, ENV, SIG); }
function COMPCARDDIMS(PROPS) {
  var PLACE = (PROPS.place && typeof PROPS.place === 'object') ? PROPS.place : {};
  return {
    W: (PROPS.width !== undefined && PROPS.width !== null && PROPS.width !== '') ? PROPS.width : PLACE.width,
    H: (PROPS.height !== undefined && PROPS.height !== null && PROPS.height !== '') ? PROPS.height : PLACE.height
  };
}
function COMPCARDFITCHECK(PROPS, SIG, ID) {
  var FIT = COMPSTATIC(PROPS.fit, SIG);
  if (FIT === null) return;
  if (FIT === undefined || FIT === null || COMPFITMODES.indexOf(FIT) === -1) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires fit as one of ' + COMPFITMODES.join(', '), 'composition-argument', { BLOCKID: ID, ARGUMENT: 'fit', RECEIVED: String(FIT) });
  }
  if (FIT === 'fixed') {
    var DIMS = COMPCARDDIMS(PROPS);
    if (DIMS.W === undefined || DIMS.W === null || DIMS.W === '' || DIMS.H === undefined || DIMS.H === null || DIMS.H === '') {
      throw COMPOSITIONERROR('block "' + String(ID) + '" fit is fixed, so it must specify width and height', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'fit', RECEIVED: 'fixed' });
    }
  }
}

var COMPILERMAKECARD = COMPELEMENTCOMPILER('card', 'div', '-card', COMPCARDFITCHECK);
var COMPILERMAKEANIMATION = COMPELEMENTCOMPILER('animation', 'svg', '-animation', function (PROPS, SIG, ID, NAME) {
  if (typeof PROPS.graphic !== 'string' || PROPS.graphic.length === 0) throw COMPOSITIONERROR('block "' + String(ID) + '" requires graphic', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'graphic' });
  if (PROPS.motion === undefined || PROPS.motion === null) throw COMPOSITIONERROR('block "' + String(ID) + '" requires motion', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'motion' });
  COMPREQUIREDOUTPUTS(SIG, ID, NAME, ['start', 'update', 'motionids', 'html']);
});

var ELEMENTBUILDTYPE;
var ELEMENTINSERTTYPE;

function COMPNODEFROM(MARKUP, ID) {
  var CLEAN = (typeof WRITEHYGIENE === 'function') ? WRITEHYGIENE(MARKUP) : String(MARKUP);
  var SCRATCH = document.createElement('div');
  SCRATCH.innerHTML = CLEAN;
  if (SCRATCH.children.length !== 1) return null;
  var NODE = SCRATCH.children[0];
  NODE.id = String(ID);
  return NODE;
}

function COMPRETRY(ENV, ARGS) {
  var NODE = COMPNODEFROM(ARGS.MARKUP, ARGS.ID);
  if (NODE === null) return { RESPONSE: { ERROR: 'the markup for "' + String(ARGS.ID) + '" is not exactly one element' } };
  var STYLE = (ARGS.STYLE && typeof ARGS.STYLE === 'object') ? ARGS.STYLE : {};
  Object.keys(STYLE).forEach(function (KEY) { NODE.style[KEY] = STYLE[KEY]; });
  var IDS = (String(ARGS.KIND) === 'animation' && typeof ANIMATIONMOTIONIDS === 'function') ? ANIMATIONMOTIONIDS(NODE, String(ARGS.ID)) : [];
  var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
  var REFFN = (typeof createdomref === 'function') ? createdomref : function (E) { return E; };
  return { RESPONSE: { ID: String(ARGS.ID), REF: REFFN(NODE, REG), MOTIONIDS: IDS } };
}

function RENDERHANDLER_ELEMENTBUILD(ENV, ARGS) {
  return WAITFORDOMREADY()
    .then(function () {
      if (typeof document === 'undefined' || !document.createElement) return { RESPONSE: { ERROR: '[COMPOSITION] element build needs a document' } };
      return COMPRETRY(ENV, ARGS);
    })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function COMPRETURN(VALUE, RAWFN) {
  if (VALUE && typeof VALUE.nodeType === 'number') return VALUE;
  if (typeof VALUE === 'string') return document.getElementById(VALUE);
  return RAWFN ? RAWFN(VALUE) : null;
}

function GRAPHICANNOUNCE(ID) {
  if (typeof sendandawait !== 'function' || typeof ACTORTYPEBOUND !== 'function') return;
  if (ACTORTYPEBOUND('RENDERACTOR', 'GRAPHICDETACH') === false) return;
  sendandawait('RENDERACTOR', 'GRAPHICDETACH', { ANIMATIONID: String(ID) }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
}

function COMPCONTEXT(TARGET) {
  var POSITIONED = '';
  if (typeof getComputedStyle === 'function') { try { POSITIONED = getComputedStyle(TARGET).position; } catch (IGNORED) { } }
  if (POSITIONED !== 'static' && POSITIONED !== '') return;
  if (TARGET.style) TARGET.style.position = 'relative';
}

function COMPOFFSET(NODE, TARGETX, TARGETY, HOST) {
  var NUM = function (V) { var N = Number(V); return isFinite(N) ? N : 0; };
  var FLOW = (typeof NODE.getBoundingClientRect === 'function') ? NODE.getBoundingClientRect() : { left: 0, top: 0 };
  var ANCHOREL = HOST || NODE.offsetParent;
  var ANCHOR = (ANCHOREL && typeof ANCHOREL.getBoundingClientRect === 'function') ? ANCHOREL.getBoundingClientRect() : { left: 0, top: 0 };
  return { X: Math.round(TARGETX + NUM(ANCHOR.left) - NUM(FLOW.left)), Y: Math.round(TARGETY + NUM(ANCHOR.top) - NUM(FLOW.top)) };
}

function COMPRESPCT(VALUE, SPAN) {
  if (typeof VALUE === 'number' && isFinite(VALUE)) return VALUE;
  if (typeof VALUE === 'object' && VALUE !== null) {
    var parsed = compparsedim(VALUE);
    if (parsed === null) return null;
    if (parsed.unit === '%') return SPAN > 0 ? Math.round(parsed.value * SPAN / 100) : null;
    return parsed.value;
  }
  var S = String(VALUE);
  if (S.charAt(S.length - 1) === '%') {
    var N = parseFloat(S.slice(0, S.length - 1));
    return (isFinite(N) && SPAN > 0) ? Math.round(N * SPAN / 100) : null;
  }
  var P = parseFloat(S);
  return isFinite(P) ? P : null;
}

function COMPPLACEONINSERT(NODE, PLACE, KIND) {
  var P = (PLACE && typeof PLACE === 'object') ? PLACE : {};
  var HASX = (P.x !== null && P.x !== undefined && P.x !== '');
  var HASY = (P.y !== null && P.y !== undefined && P.y !== '');
  if (KIND === 'board') { if (NODE.style.position !== 'fixed') NODE.style.position = 'relative'; NODE.style.boxSizing = 'border-box'; }
  if (HASX || HASY) {
    var HOST = NODE.parentNode;
    var RECT = (HOST && typeof HOST.getBoundingClientRect === 'function') ? HOST.getBoundingClientRect() : { width: 0, height: 0 };
    var Xv = HASX ? COMPRESPCT(P.x, RECT.width) : 0;
    var Yv = HASY ? COMPRESPCT(P.y, RECT.height) : 0;
    var X = (Xv !== null && isFinite(Xv));
    var Y = (Yv !== null && isFinite(Yv));
    if (NODE.style.position !== 'fixed') NODE.style.position = 'relative';
    NODE.style.marginLeft = ''; NODE.style.marginRight = ''; NODE.style.left = ''; NODE.style.top = '';
    var TARGET = COMPOFFSET(NODE, X ? Xv : 0, Y ? Yv : 0, HOST);
    if (X) NODE.style.left = String(TARGET.X) + 'px';
    if (Y) NODE.style.top = String(TARGET.Y) + 'px';
    return;
  }
  if (KIND === 'modal') return;
  if (KIND === 'board') { if (!NODE.style.width) NODE.style.width = '100%'; return; }
  NODE.style.marginLeft = 'auto'; NODE.style.marginRight = 'auto';
  if (!NODE.style.width && KIND !== 'card') NODE.style.width = 'fit-content';
  if (NODE.style.display === '' && (KIND === 'button' || KIND === 'input' || KIND === 'select' || KIND === 'label' || KIND === 'animation')) { NODE.style.display = 'block'; }
}

function RENDERHANDLER_ELEMENTINSERT(ENV, ARGS) {
  var RAWFN = (typeof getrawelement === 'function') ? getrawelement : null;
  var TARGET = COMPRETURN(ARGS.TARGET, RAWFN);
  if (!TARGET) return { RESPONSE: { ERROR: '[COMPOSITION] insert target is not in the document' } };
  var TARGETID = String(ARGS.TARGETID || TARGET.id || '');
  if (String(ARGS.TARGETKIND || '') === 'modal') { var BOX = MODALPARTS(TARGET).content; if (BOX) TARGET = BOX; }
  COMPCONTEXT(TARGET);
  var INSERTED = [];
  var ATTACHED = [];
  var REPLACED = [];
  var STARTED = [];
  var OPENED = [];
  var UNRESOLVED = [];

  (Array.isArray(ARGS.ELEMENTS) ? ARGS.ELEMENTS : []).forEach(function (ENTRY, INDEX) {
    var NODE = COMPRETURN(ENTRY && ENTRY.ELEMENT, RAWFN);
    var ID = String((ENTRY && ENTRY.ID) || (NODE && NODE.id) || '');
    if (!NODE) { UNRESOLVED.push({ index: INDEX, id: ID, reason: 'no node' }); return; }
    var PRIOR = document.getElementById(ID);
    if (PRIOR && PRIOR !== NODE) { if (PRIOR.parentNode) PRIOR.parentNode.removeChild(PRIOR); GRAPHICANNOUNCE(ID); REPLACED.push(ID); }
    if (NODE.parentNode) NODE.parentNode.removeChild(NODE);
    TARGET.appendChild(NODE);
    COMPPLACEONINSERT(NODE, ENTRY.PLACE, String(ENTRY.KIND || ''));
    INSERTED.push(ID);
    ATTACHED.push({ ID: ID, KIND: String(ENTRY.KIND || 'element'), MOVABLE: ENTRY.MOVABLE === true, POLICY: ENTRY.POLICY || null, ORIGIN: ENTRY.ORIGIN || null, GEOMETRY: ENTRY.GEOMETRY || null, FIT: ENTRY.FIT || 'fixed', FITAXIS: ENTRY.FITAXIS || 'both' });
    if (ENTRY.RUN && typeof GRAPHICSTART === 'function') { var BEGAN = GRAPHICSTART(ID, ENTRY.RUN); if (BEGAN && BEGAN.ERROR === undefined) STARTED.push(ID); }
    if (ENTRY.KIND === 'modal') { var APPLIED = MODALWIRE(NODE, ENTRY.OPEN); if (APPLIED && APPLIED.shown === true) OPENED.push(ID); }
    if (ENTRY.KIND === 'card') { CARDWIRE(NODE, ENTRY.FIT, ID); }
  });

  return COMPATTACHTREE(TARGETID, ATTACHED).then(function (attachResult) {
    return { RESPONSE: { APPLIED: INSERTED.length, TARGETID: TARGETID, INSERTED: INSERTED, REPLACED: REPLACED, STARTED: STARTED, OPENED: OPENED, UNRESOLVED: UNRESOLVED } };
  });
}

function COMPBODYID() { var SHELL = document.getElementById('shellroot'); return SHELL ? 'shellroot' : (document.body ? 'approot' : null); }
function COMPSHOWN(MODALID) { return MODALSTATES[String(MODALID)] === true; }
function COMPHIDE(MODALID, HIDE) {
  var ID = String(MODALID);
  MODALSTATES[ID] = !HIDE;
  var HOST = document.getElementById(ID);
  var SHOWN = false;
  if (HOST) {
    HOST.style.display = HIDE ? 'none' : 'block';
    HOST.setAttribute('aria-hidden', HIDE ? 'true' : 'false');
    var PARTS = MODALPARTS(HOST);
    if (PARTS.backdrop) PARTS.backdrop.style.display = HIDE ? 'none' : 'block';
    if (!HIDE) { try { HOST.focus(); } catch (IGNORE) { } }
    SHOWN = !HIDE;
  }
  var OPEN = 0;
  Object.keys(MODALSTATES).forEach(function (KEY) { if (MODALSTATES[KEY] === true) OPEN += 1; });
  var BACKGROUNDID = COMPBODYID();
  var BACKGROUND = BACKGROUNDID ? document.getElementById(BACKGROUNDID) : null;
  var INERTED = null;
  if (BACKGROUND && OPEN > 0) { BACKGROUND.setAttribute('inert', ''); INERTED = BACKGROUNDID; }
  else if (BACKGROUND) { BACKGROUND.removeAttribute('inert'); }
  return { id: ID, shown: SHOWN, open: OPEN, inert: INERTED, attached: !!HOST };
}

var COMPILERBOARD = COMPELEMENTCOMPILER('board', 'div', '-board');
var COMPILERMODAL = COMPELEMENTCOMPILER('modal', 'div', '-modal', function (PROPS, SIG, ID, NAME) {
  if (PROPS.open === undefined) throw COMPOSITIONERROR('block "' + String(ID) + '" must declare open', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'open' });
  COMPREQUIREDOUTPUTS(SIG, ID, NAME, ['open', 'close', 'shown', 'isshown', 'html']);
});

function COMPISINSERTABLE(ENTRY) { return !!ENTRY && typeof ENTRY === 'object' && COMPSHAPES[ENTRY.shape] !== undefined && COMPISTYPEABLE(ENTRY.kind, COMPINSERTABLE); }
function COMPISANIMATION(ENTRY) { return !!ENTRY && ENTRY.kind === 'animation'; }
function compentryrun(entry) {
  if (!entry || entry.kind !== 'animation' || !entry.motion || entry.autostart === false) return null;
  return {
    motion: { ast: entry.motion.ast, kind: entry.motion.kind },
    interval: entry.motion.interval,
    timeout: entry.motion.timeout,
    dwell: entry.motion.dwell
  };
}
function COMPMOTIONISCOHERENT(MOTION) {
  if (!MOTION || typeof MOTION !== 'object') return 'motion';
  if (!MOTION.ast || typeof MOTION.ast !== 'object') return 'motion.ast';
  if (typeof MOTION.ast.duration !== 'number' || !isFinite(MOTION.ast.duration) || MOTION.ast.duration <= 0) return 'motion.ast.duration';
  if (typeof MOTION.interval !== 'number' || !isFinite(MOTION.interval) || MOTION.interval < 16) return 'motion.interval';
  if (typeof MOTION.dwell !== 'number' || !isFinite(MOTION.dwell) || MOTION.dwell < 0) return 'motion.dwell';
  if (MOTION.timeout !== null && (typeof MOTION.timeout !== 'number' || !isFinite(MOTION.timeout) || MOTION.timeout <= 0)) return 'motion.timeout';
  if (MOTION.ast.native !== undefined && MOTION.ast.native !== null) {
    if (MOTION.ast.native === 'colour' && (!Array.isArray(MOTION.colors) || MOTION.colors.length < 2)) return 'motion.colors';
    if (MOTION.ast.native === 'frames' && (!Array.isArray(MOTION.svgs) || MOTION.svgs.length < 2)) return 'motion.svgs';
    return null;
  }
  if (!Array.isArray(MOTION.ast.states) || MOTION.ast.states.length < 2) return 'motion.ast.states';
  return null;
}

function COMPENTRYBROKEN(ENTRY, INDEX, BLOCKID) {
  if (!ENTRY || typeof ENTRY !== 'object') return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] is ' + (typeof ENTRY), 'composition-kind', { BLOCKID: BLOCKID, INDEX: INDEX });
  if (COMPSHAPES[ENTRY.shape] === undefined) return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] carries unknown shape', 'composition-shape', { BLOCKID: BLOCKID, INDEX: INDEX });
  if (!COMPISTYPEABLE(ENTRY.kind, COMPINSERTABLE)) return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] is not insertable', 'composition-kind', { BLOCKID: BLOCKID, INDEX: INDEX });
  if (typeof ENTRY.id !== 'string' || ENTRY.id.length === 0) return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] carries no id', 'composition-id', { BLOCKID: BLOCKID, INDEX: INDEX });
  if (ENTRY.element === undefined || ENTRY.element === null || ENTRY.element === '') return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] was never built', 'composition-build', { BLOCKID: BLOCKID, INDEX: INDEX });
  if (COMPISANIMATION(ENTRY)) { var MISSING = COMPMOTIONISCOHERENT(ENTRY.motion); if (MISSING !== null) return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] animation missing ' + MISSING, 'composition-motion', { BLOCKID: BLOCKID, INDEX: INDEX, FIELD: MISSING }); }
  return null;
}

function compinsertentry(obj) {
  return {
    ELEMENT: obj && obj.element ? obj.element : null,
    ID: String(obj && obj.id || ''),
    KIND: obj && obj.kind || 'element',
    PLACE: obj && obj.place ? compfreezevalue(obj.place) : {},
    MOVABLE: obj && obj.movable === true,
    POLICY: obj && obj.policy || null,
    ORIGIN: obj && obj.origin || null,
    GEOMETRY: obj && obj.geometry || null,
    FIT: obj && obj.fit || (obj && obj.kind === 'card' ? 'autofit' : 'fixed'),
    FITAXIS: obj && obj.fitaxis || 'both',
    OPEN: obj && obj.kind === 'modal' ? obj.open : undefined,
    OVERLAP: obj && obj.overlap === 1 ? 1 : 0,
    RUN: compentryrun(obj)
  };
}

function COMPILERINSERTELEMENT(MERGED, ID, SIG) {
  var PROPS = COMPPROPS(MERGED);
  var DECLARED = Object.keys(SIG.outputs || {});
  var OUTNAME = (typeof PROPS.objectname === 'string' && PROPS.objectname.length > 0) ? PROPS.objectname : (DECLARED.length === 1 ? DECLARED[0] : 'insertion');
  if (!Object.prototype.hasOwnProperty.call(SIG.outputs || {}, OUTNAME)) throw COMPOSITIONERROR('block "' + String(ID) + '" must declare ' + OUTNAME + ' as an output', 'composition-outputs', { BLOCKID: ID, NAME: OUTNAME });
  if (PROPS.target === undefined) throw COMPOSITIONERROR('block "' + String(ID) + '" requires target', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'target' });
  if (PROPS.elements === undefined) throw COMPOSITIONERROR('block "' + String(ID) + '" requires elements', 'composition-argument', { BLOCKID: ID, ARGUMENT: 'elements' });
  COMPNAMESVALUE(PROPS.target, SIG, ID, 'target', 'a container object');
  COMPNAMESVALUE(PROPS.elements, SIG, ID, 'elements', 'an array of objects');
  compcheckinterface((typeof ELEMENTINSERTTYPE !== 'undefined') ? ELEMENTINSERTTYPE : null, ['TARGET', 'TARGETID', 'TARGETKIND', 'ELEMENTS'], 'ELEMENTINSERT');
  compcheckinterface((typeof OBEATTACHTYPE !== 'undefined') ? OBEATTACHTYPE : null, ['TARGET', 'CHILDREN'], 'OBEATTACH');

  return function (env) {
    var TARGET = COMPOSITIONOPTION(PROPS.target, env, SIG);
    if (!TARGET || typeof TARGET !== 'object') throw COMPOSITIONERROR('block "' + String(ID) + '" target resolved to non-object', 'composition-kind', { BLOCKID: ID });
    if (TARGET.shape !== 'container' && !(TARGET.shape === 'element' && TARGET.kind === 'card')) throw COMPOSITIONERROR('block "' + String(ID) + '" target cannot take children', 'composition-shape', { BLOCKID: ID });
    if (!COMPISTYPEABLE(TARGET.kind, COMPCONTAINERS)) throw COMPOSITIONERROR('block "' + String(ID) + '" target kind cannot take children', 'composition-kind', { BLOCKID: ID });
    var ELEMENTS_LIST = COMPOSITIONOPTION(PROPS.elements, env, SIG);
    if (!Array.isArray(ELEMENTS_LIST)) throw COMPOSITIONERROR('block "' + String(ID) + '" elements resolved to non-array', 'composition-kind', { BLOCKID: ID });

    var VALID = ELEMENTS_LIST.every(function (entry, idx) {
      var err = COMPENTRYBROKEN(entry, idx, ID);
      return !err;
    });
    if (!VALID) throw COMPOSITIONERROR('validation failed for elements list', 'composition-validation', { BLOCKID: ID });

    if (typeof TARGET.insertinto === 'function') {
      return TARGET.insertinto(ELEMENTS_LIST).then(function (result) {
        var REP = result && result.RESPONSE ? result.RESPONSE : result || {};
        return wrapblockresult({ insertion: REP }, SIG);
      });
    }

    var RECIPIENT = TARGET.element || (TARGET.parts && TARGET.parts.content) || TARGET.id;
    if (!RECIPIENT) throw COMPOSITIONERROR('block "' + String(ID) + '" target carries no element', 'composition-build', { BLOCKID: ID });
    var entries = ELEMENTS_LIST.map(compinsertentry);
    var renderPayload = { TARGET: RECIPIENT, ELEMENTS: entries, TARGETID: TARGET.id || '', TARGETKIND: TARGET.kind };
    compcheckpayload((typeof ELEMENTINSERTTYPE !== 'undefined') ? ELEMENTINSERTTYPE : null, renderPayload, 'ELEMENTINSERT');
    return sendandawait('RENDERACTOR', 'ELEMENTINSERT', renderPayload, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
      .then(function (result) {
        var REP = result && result.RESPONSE ? result.RESPONSE : result || {};
        return wrapblockresult({ insertion: REP }, SIG);
      });
  };
}

function compositionregister() {
  ELEMENTBUILDTYPE = messagetype('ELEMENTBUILD', {
    MARKUP: stringtype(),
    ID: stringtype(),
    STYLE: optionaltype(objecttype()),
    KIND: optionaltype(stringtype())
  });
  ELEMENTINSERTTYPE = messagetype('ELEMENTINSERT', {
    TARGET: anytype(),
    TARGETID: optionaltype(stringtype()),
    TARGETKIND: optionaltype(stringtype()),
    ELEMENTS: arraytype()
  });
  REGISTERACTORMESSAGE('RENDERACTOR', ELEMENTBUILDTYPE, RENDERHANDLER_ELEMENTBUILD);
  REGISTERACTORMESSAGE('RENDERACTOR', ELEMENTINSERTTYPE, RENDERHANDLER_ELEMENTINSERT);

  objectblock('board', ['objectname', 'id', 'label', 'width', 'height', 'x', 'y', 'movable', 'policy', 'fit', 'axis', 'place'],
    { objectname: 'string', id: 'string', label: 'string', width: 'number', height: 'number' }, COMPILERBOARD);
  objectblock('modal', ['objectname', 'id', 'open', 'label', 'width', 'height', 'x', 'y', 'movable', 'policy'],
    { objectname: 'string', id: 'string', open: 'boolean', label: 'string' }, COMPILERMODAL);
  objectblock('makecard', ['objectname', 'id', 'x', 'y', 'width', 'height', 'overlap', 'fit', 'axis', 'movable', 'policy', 'place'],
    { objectname: 'string', id: 'string', fit: 'string', axis: 'string', overlap: 'number' }, COMPILERMAKECARD);
  objectblock('maketitle', ['objectname', 'id', 'level', 'text', 'label', 'title'],
    { objectname: 'string', id: 'string', level: 'number', text: 'string' }, COMPILERMAKETITLE);
  objectblock('maketext', ['objectname', 'id', 'text', 'label', 'title'],
    { objectname: 'string', id: 'string', text: 'string' }, COMPILERMAKETEXT);
  objectblock('makelabel', ['objectname', 'id', 'text', 'for', 'label'],
    { objectname: 'string', id: 'string', text: 'string', for: 'string' }, COMPILERMAKELABEL);
  objectblock('makeinput', ['objectname', 'id', 'type', 'name', 'value', 'placeholder', 'inputmode', 'autocomplete'],
    { objectname: 'string', id: 'string', type: 'string', name: 'string' }, COMPILERMAKEINPUT);
  objectblock('makeselect', ['objectname', 'id', 'name', 'options', 'value'],
    { objectname: 'string', id: 'string', name: 'string', options: 'array' }, COMPILERMAKESELECT);
  objectblock('makebutton', ['objectname', 'id', 'text', 'label'],
    { objectname: 'string', id: 'string', text: 'string' }, COMPILERMAKEBUTTON);
  objectblock('makeanimation', ['objectname', 'id', 'graphic', 'motion', 'interval', 'timeout', 'dwell', 'autostart', 'condition'],
    { objectname: 'string', id: 'string', graphic: 'string', motion: 'object', interval: 'number' }, COMPILERMAKEANIMATION);
  objectblock('insertelement', ['objectname', 'target', 'elements'],
    { objectname: 'string', target: 'string', elements: 'array' }, COMPILERINSERTELEMENT);
}
