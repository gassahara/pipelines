var COMPSHAPES = Object.freeze({ container: 'container', element: 'element', written: 'written' });
var COMPCONTAINERS = Object.freeze(['card', 'board', 'modal']);
var COMPINSERTABLE = Object.freeze(['card', 'board', 'modal', 'text', 'title', 'button', 'label', 'input',
                                    'select', 'animation', 'writer']);
var COMPGROUNDTYPES = Object.freeze(['text', 'password', 'number', 'date', 'time', 'datetime-local', 'email', 'search']);
var MODALSTATES = {};

function COMPISTYPEABLE(KIND, LIST) {
  return LIST.reduce(function (HIT, ENTRY) { return HIT || ENTRY === KIND; }, false);
}

function COMPREGISTERELEMENT(ID, KIND, TAG, REF, PROPS) {
  if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('ELEMENTACTOR', 'ELEMENTREGISTER') === true
      && typeof sendandawait === 'function') {
    var TYPE = (KIND === 'board' || KIND === 'modal') ? 'BOARD' : (KIND === 'card' ? 'CARD' : 'ELEMENT');
    var MSG = {
      ID: String(ID),
      KIND: String(KIND),
      TYPE: TYPE,
      TAG: String(TAG || 'div').toLowerCase(),
      REF: REF || null
    };
    if (PROPS && typeof PROPS.fit === 'string') MSG.fit = PROPS.fit;
    if (PROPS && typeof PROPS.axis === 'string') MSG.fitaxis = PROPS.axis;
    if (PROPS && typeof PROPS.movable === 'boolean') MSG.movable = PROPS.movable;
    return sendandawait('ELEMENTACTOR', 'ELEMENTREGISTER', MSG, mailboxresolve('mailboxwaittimeout'), 'RESPONSE').catch(function () { return null; });
  }
  return Promise.resolve(null);
}

function COMPATTACHELEMENTS(TARGETID, ELEMENTS) {
  if (!TARGETID || !Array.isArray(ELEMENTS) || ELEMENTS.length === 0) return Promise.resolve(null);
  if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('ELEMENTACTOR', 'ELEMENTATTACH') === true
      && typeof sendandawait === 'function') {
    var LIST = ELEMENTS.map(function (E) {
      return {
        ID: String(E.ID),
        KIND: String(E.KIND || 'element'),
        TYPE: (E.KIND === 'board' || E.KIND === 'modal') ? 'BOARD' : (E.KIND === 'card' ? 'CARD' : 'ELEMENT')
      };
    });
    return sendandawait('ELEMENTACTOR', 'ELEMENTATTACH', {
      TARGET: String(TARGETID),
      CHILDREN: LIST
    }, mailboxresolve('mailboxwaittimeout'), 'RESPONSE').catch(function () { return null; });
  }
  return Promise.resolve(null);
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
  try {
    COMPILED = ANIMATIONMOTION({ motion: SPEC, graphic: PROPS.graphic });
  } catch (REJECTED) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" has an invalid motion: '
      + String((REJECTED && REJECTED.message) || REJECTED), 'composition-motion',
      { BLOCKID: BLOCKID, DETAIL: String((REJECTED && REJECTED.message) || REJECTED) });
  }
  if (!COMPILED || !COMPILED.ast) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" motion did not compile to a timeline',
      'composition-motion', { BLOCKID: BLOCKID });
  }
  var NUMBER = function (VALUE, FALLBACK) {
    return (typeof VALUE === 'number' && isFinite(VALUE) && VALUE > 0) ? VALUE : FALLBACK;
  };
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
    var GIVEN = SPEC[NAME];
    if (Array.isArray(GIVEN) === false || GIVEN.length < 2
        || GIVEN.reduce(function (BAD, ITEM) { return BAD || typeof ITEM !== 'string'; }, false)) {
      throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" motion of kind ' + NATIVE + ' requires ' + NAME
        + ' as at least two strings', 'composition-argument',
        { BLOCKID: BLOCKID, ARGUMENT: 'motion.' + NAME, KIND: NATIVE });
    }
  };
  if (NATIVE === 'colour') LIST('colors');
  if (NATIVE === 'frames') LIST('svgs');
  return {
    ast: COMPILED.ast,
    kind: (typeof SPEC.kind === 'string') ? SPEC.kind : null,
    origin: String(SPEC.origin),
    interval: NUMBER(COMPOSITIONOPTION(PROPS.interval, ENV, SIG), 16),
    colors: Array.isArray(SPEC.colors) ? SPEC.colors.slice() : null,
    svgs: Array.isArray(SPEC.svgs) ? SPEC.svgs.slice() : null,
    every: (typeof SPEC.every === 'number' && SPEC.every > 0) ? SPEC.every : null,
    timeout: (function () {
      var GIVENED = COMPOSITIONOPTION(PROPS.timeout, ENV, SIG);
      return (typeof GIVENED === 'number' && isFinite(GIVENED) && GIVENED > 0) ? GIVENED : null;
    })(),
    dwell: NUMBER(COMPOSITIONOPTION(PROPS.dwell, ENV, SIG), 240),
    loop: COMPILED.ast.loop === true,
    duration: COMPILED.ast.duration
  };
}

function COMPCOND(PROPS, ENV, SIG, BLOCKID) {
  if (PROPS.condition === undefined || PROPS.condition === null) return null;
  if (typeof ANIMATIONCONDITION === 'function') {
    var CHECKED = ANIMATIONCONDITION(PROPS.condition);
    if (CHECKED === null) {
      throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" condition must be {fn, inputs} with a function',
        'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: 'condition' });
    }
    return CHECKED;
  }
  if (typeof PROPS.condition.fn !== 'function') {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" condition.fn must be a function literal in the block',
      'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: 'condition' });
  }
  return { fn: PROPS.condition.fn, inputs: Array.isArray(PROPS.condition.inputs) ? PROPS.condition.inputs : [] };
}

function COMPGATE(RUNID, CONDITION, ENV, INTERVAL) {
  if (!CONDITION) return true;
  var HOLDS = false;
  try {
    HOLDS = CONDITION.fn({}, ENV) === true;
  } catch (IGNORED) {
    HOLDS = false;
  }
  if (HOLDS === false) return false;
  setTimeout(function () {
    if (!document.getElementById(RUNID)) return;
    var STILL = false;
    try {
      STILL = CONDITION.fn({}, ENV) === true;
    } catch (IGNORED) {
      STILL = false;
    }
    if (STILL === true) {
      COMPGATE(RUNID, CONDITION, ENV, INTERVAL);
      return;
    }
    if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('RENDERACTOR', 'GRAPHICANIMATE')) {
      sendandawait('RENDERACTOR', 'GRAPHICANIMATE', { ACTION: 'END', ANIMATIONID: RUNID },
        mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
    }
  }, Math.max(Number(INTERVAL) || 16, 16));
  return true;
}

function COMPSIGNAL(ID, SPEC, ACTION, PATCH) {
  var PAYLOAD = { ACTION: ACTION, ANIMATIONID: String(ID) };
  var MOTION = null;
  if (ACTION === 'START') MOTION = { ast: SPEC.ast, kind: SPEC.kind };
  if (ACTION === 'UPDATE' && PATCH && PATCH.motion) {
    var REPLACEMENT = COMPMOTION({ motion: PATCH.motion, graphic: '' }, {}, { outputs: {} }, String(ID), String(ID));
    SPEC.ast = REPLACEMENT.ast;
    SPEC.kind = REPLACEMENT.kind;
    SPEC.loop = REPLACEMENT.loop;
    SPEC.duration = REPLACEMENT.duration;
    if (typeof PATCH.interval === 'number') SPEC.interval = PATCH.interval;
    if (PATCH.timeout !== undefined) SPEC.timeout = PATCH.timeout;
    if (typeof PATCH.dwell === 'number') SPEC.dwell = PATCH.dwell;
    MOTION = { ast: SPEC.ast, kind: SPEC.kind };
  }
  if (ACTION === 'UPDATE' && (!PATCH || typeof PATCH !== 'object')) {
    return Promise.reject(COMPOSITIONERROR('update takes an object of motion, interval, timeout, dwell',
      'composition-argument', { ID: ID }));
  }
  if (MOTION) PAYLOAD.MOTION = MOTION;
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
  var TARGETS = [];
  var STATES = Array.isArray(AST.states) ? AST.states : [];
  STATES.reduce(function (IGNORE, STATE) {
    var POSE = (STATE && Array.isArray(STATE.pose)) ? STATE.pose : [];
    POSE.forEach(function (CMD) {
      if (!CMD) return;
      if (typeof CMD.target === 'string' && CMD.target.length > 0 && CMD.target.indexOf(' ') < 0) TARGETS.push(CMD.target);
      var PIVOT = (CMD.fields && typeof CMD.fields.origin === 'string') ? CMD.fields.origin : '';
      if (PIVOT.length > 0 && PIVOT.indexOf(' ') < 0) TARGETS.push(PIVOT);
    });
    return null;
  }, null);
  return TARGETS;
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
  if (P.width !== null && P.width !== undefined) {
    STYLE.width = (typeof P.width === 'number') ? String(P.width) + 'px' : String(P.width);
  }
  if (P.height !== null && P.height !== undefined) {
    STYLE.height = (typeof P.height === 'number') ? String(P.height) + 'px' : String(P.height);
  }
  return STYLE;
}

function COMPREPORT(REPLY, IDS) {
  var R = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  return {
    animationid: String(R.ANIMATIONID || ''), phase: String(R.PHASE || 'absent'),
    ticks: Number(R.TICKS || 0), motionids: Array.isArray(R.MOTIONIDS) ? R.MOTIONIDS : IDS,
    error: R.ERROR !== undefined ? String(R.ERROR) : null
  };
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

function COMPPROPS(MERGED) {
  return (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
}

function COMPOSITIONOPTION(VALUE, ENV, SIG) {
  return (typeof OPTIONVALUE === 'function') ? OPTIONVALUE(VALUE, ENV, SIG) : VALUE;
}

function COMPISDYNAMIC(VALUE, SIG) {
  if (typeof VALUE !== 'string' || VALUE.length === 0) return false;
  var INPUTS = (SIG && SIG.inputs) ? SIG.inputs : [];
  if (INPUTS.indexOf(VALUE) !== -1) return true;
  return (typeof containspathaccessorchars === 'function') && containspathaccessorchars(VALUE);
}

function COMPSTATIC(VALUE, SIG) {
  return COMPISDYNAMIC(VALUE, SIG) ? null : VALUE;
}

function COMPNAME(PROPS, KIND, SIG, BLOCKID) {
  var NAME = (typeof PROPS.objectname === 'string' && PROPS.objectname.length > 0)
    ? PROPS.objectname : (KIND + 'object');
  if (!Object.prototype.hasOwnProperty.call(SIG.outputs || {}, NAME)) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" must declare ' + NAME
      + ' as an output: objectname has to be one of the block outputs so the built object reaches the chain',
      'composition-outputs', { BLOCKID: BLOCKID, NAME: NAME, FOUND: Object.keys(SIG.outputs || {}).join(', ') });
  }
  return NAME;
}

function COMPID(PROPS, ENV, SIG, BLOCKID, SUFFIX) {
  var GIVEN = COMPOSITIONOPTION(PROPS.id, ENV, SIG);
  if (typeof GIVEN === 'string' && GIVEN.length > 0) return GIVEN;
  return String(BLOCKID) + SUFFIX;
}

function COMPREQUIREDTEXT(PROPS, SIG, BLOCKID, NAME) {
  var GIVEN = COMPSTATIC(PROPS[NAME], SIG);
  if (GIVEN === null) return;
  if (typeof GIVEN !== 'string' || GIVEN.length === 0) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" requires ' + NAME + ' as a non-empty string',
      'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: NAME, RECEIVED: typeof GIVEN });
  }
}

function COMPSPEC(KIND, TAG, PROPS) {
  var NUMBER = function (VALUE) { return (typeof VALUE === 'number' && isFinite(VALUE)) ? VALUE : null; };
  var SIZE = function (VALUE) {
    if (VALUE === undefined || VALUE === null) return null;
    if (typeof VALUE === 'string') return VALUE;
    return NUMBER(VALUE);
  };
  var px = function (VALUE) { return (typeof VALUE === 'number') ? String(VALUE) + 'px' : String(VALUE); };
  return {
    kind: KIND,
    tag: TAG,
    attrs: {
      name: PROPS.name, value: PROPS.value, type: PROPS.type, inputmode: PROPS.inputmode,
      step: PROPS.step, placeholder: PROPS.placeholder, autocomplete: PROPS.autocomplete, for: PROPS.for,
      label: PROPS.label
    },
    text: (typeof PROPS.text === 'string') ? PROPS.text : '',
    motion: null,
    graphic: (typeof PROPS.graphic === 'string') ? PROPS.graphic : null,
    options: Array.isArray(PROPS.options) ? PROPS.options.slice() : null,
    level: (typeof PROPS.level === 'number') ? PROPS.level : null,
    place: {
      x: NUMBER(PROPS.x), y: NUMBER(PROPS.y),
      overlap: (Number(PROPS.overlap) === 1) ? 1 : 0,
      width: SIZE(PROPS.width), height: SIZE(PROPS.height),
      px: px
    }
  };
}

function COMTESCAPE(VALUE) {
  return String(VALUE === undefined || VALUE === null ? '' : VALUE)
    .split('').reduce(function (ACC, CH) {
      return ACC + ((CH === '&') ? '&amp;' : (CH === '<') ? '&lt;' : (CH === '>') ? '&gt;'
        : (CH === '"') ? '&quot;' : (CH === "'") ? '&#39;' : CH);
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

function COMPSIZEATTR(VALUE) {
  if (VALUE === null || VALUE === undefined) return '';
  return (typeof VALUE === 'number') ? String(VALUE) + 'px' : String(VALUE);
}

function COMPCONTAINERATTRS(SPEC) {
  var LABEL = SPEC.attrs && SPEC.attrs['aria-label'];
  return (typeof LABEL === 'string' && LABEL.length > 0) ? ' aria-label="' + COMTESCAPE(LABEL) + '"' : '';
}

function COMPCONTAINERMARKUP(SPEC, OPENSTATE) {
  if (SPEC.kind === 'board') {
    var BOARDSTYLE = 'position:relative;box-sizing:border-box;' + ((SPEC.place.width !== null) ? 'width:' + COMPSIZEATTR(SPEC.place.width) + ';' : '')
      + ((SPEC.place.height !== null) ? 'height:' + COMPSIZEATTR(SPEC.place.height) + ';' : '');
    return '<div role="group" data-kind="board"' + COMPCONTAINERATTRS(SPEC) + ' style="' + BOARDSTYLE + '"></div>';
  }
  var CONTENTSTYLE = 'position:relative;z-index:2;box-sizing:border-box;padding-top:44px;'
    + ((SPEC.place.width !== null) ? 'width:' + COMPSIZEATTR(SPEC.place.width) + ';' : '')
    + ((SPEC.place.height !== null) ? 'height:' + COMPSIZEATTR(SPEC.place.height) + ';max-height:none;' : '');
  return '<div role="dialog" aria-modal="true" tabindex="-1"' + COMPCONTAINERATTRS(SPEC)
    + ' style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:900;">'
    + '<div aria-hidden="true" style="position:fixed;inset:0;background:rgba(0, 0, 0, 0.62);z-index:1;"></div>'
    + '<div style="' + CONTENTSTYLE + '"></div>'
    + '<button type="button" aria-label="Close" style="position:absolute;top:8px;right:8px;z-index:3;">×</button>'
    + '</div>';
}

function MODALPARTS(HOST) {
  var KIDS = Array.prototype.slice.call(HOST.children || []);
  var BACKDROP = KIDS.reduce(function (ACC, KID) {
    return ACC || (KID.tagName === 'DIV' && KID.getAttribute('aria-hidden') === 'true' ? KID : null);
  }, null);
  var CONTENT = KIDS.reduce(function (ACC, KID) {
    return ACC || (KID.tagName === 'DIV' && KID !== BACKDROP ? KID : null);
  }, null);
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
    HOST.addEventListener('keydown', function (EVENT) {
      if (EVENT && (EVENT.key === 'Escape' || EVENT.keyCode === 27)) { CLOSEFN(); }
    });
    MODALWIRED[ID] = true;
  }
  return COMPHIDE(ID, !(OPENSTATE !== false && OPENSTATE !== 'false'));
}

var CARDWIRED = {};

var FITBUTTONICONS = Object.freeze({
  fixed: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  autofit: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  refit: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.4 1.8v3.4h-3.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
});

function FITBUTTONHTML(MODE) {
  return FITBUTTONICONS[MODE] || FITBUTTONICONS.autofit;
}

function CARDFITBUTTON(HOST) {
  var KIDS = Array.prototype.slice.call(HOST.children || []);
  return KIDS.reduce(function (ACC, KID) {
    return ACC || (KID.tagName === 'BUTTON' && KID.getAttribute('data-fitbtn') === 'true' ? KID : null);
  }, null);
}

function CARDWIRE(HOST, FIT) {
  var ID = String(HOST.id || '');
  var BTN = CARDFITBUTTON(HOST);
  var MODE = (typeof FIT === 'string' && COMPFITMODES.indexOf(FIT) !== -1) ? FIT : (HOST.getAttribute('data-fit') || 'autofit');
  HOST.setAttribute('data-fit', MODE);
  if (BTN) { BTN.innerHTML = FITBUTTONHTML(MODE); BTN.setAttribute('aria-label', 'Change fit: ' + MODE); BTN.setAttribute('title', MODE); }
  if (CARDWIRED[ID] !== true && BTN) {
    BTN.addEventListener('click', function () {
      var CUR = HOST.getAttribute('data-fit') || 'autofit';
      var IX = COMPFITMODES.indexOf(CUR);
      var NEXT = COMPFITMODES[(IX + 1) % COMPFITMODES.length];
      if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('ELEMENTACTOR', 'ELEMENTDISPATCH') === true) {
        sendandawait('ELEMENTACTOR', 'ELEMENTDISPATCH', { ID: ID, COMMAND: 'fit', PAYLOAD: { ID: ID, MODE: NEXT, AXIS: HOST.getAttribute('data-fit-axis') || 'both' } }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
      } else if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('CARDACTOR', 'CARDFIT') === true) {
        sendandawait('CARDACTOR', 'CARDFIT', { ID: ID, MODE: NEXT, AXIS: HOST.getAttribute('data-fit-axis') || 'both' }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
      } else {
        sendandawait('LAYOUTACTOR', 'LAYOUTFIT', { ID: ID, MODE: NEXT }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
      }
      HOST.setAttribute('data-fit', NEXT);
      BTN.innerHTML = FITBUTTONHTML(NEXT); BTN.setAttribute('aria-label', 'Change fit: ' + NEXT); BTN.setAttribute('title', NEXT);
    });
    CARDWIRED[ID] = true;
  }
  return { id: ID, fit: MODE };
}

function COMPMARKUP(SPEC) {
  if (SPEC.kind === 'board' || SPEC.kind === 'modal') return COMPCONTAINERMARKUP(SPEC, SPEC.open);
  var OPEN = '<' + SPEC.tag + COMPATTRSTRING(SPEC.attrs);
  if (SPEC.kind === 'input') { return OPEN + ' />'; }
  if (SPEC.kind === 'select') {
    var OPTIONS = (SPEC.options || []).reduce(function (ACC, ENTRY) {
      var VALUE = (ENTRY && typeof ENTRY === 'object' && ENTRY.value !== undefined) ? ENTRY.value : ENTRY;
      var LABEL = (ENTRY && typeof ENTRY === 'object' && ENTRY.label !== undefined) ? ENTRY.label : ENTRY;
      return ACC + '<option value="' + COMTESCAPE(VALUE) + '">' + COMTESCAPE(LABEL) + '</option>';
    }, '');
    return OPEN + '>' + OPTIONS + '</' + SPEC.tag + '>';
  }
  if (SPEC.kind === 'card') {
    return OPEN + ' data-kind="card" style="position:relative;">'
      + '<button type="button" data-fitbtn="true" aria-label="Change fit: autofit" title="autofit" style="position:absolute;top:4px;right:4px;z-index:3;display:inline-flex;align-items:center;justify-content:center;padding:4px;">' + FITBUTTONHTML('autofit') + '</button>'
      + '</' + SPEC.tag + '>';
  }
  return OPEN + '>' + COMTESCAPE(SPEC.text) + '</' + SPEC.tag + '>';
}

function COMPELEMENTCOMPILER(KIND, TAG, SUFFIX, CHECK) {
  return function (MERGED, ID, SIG) {
    var PROPS = COMPPROPS(MERGED);
    var NAME = COMPNAME(PROPS, KIND, SIG, ID);
    if (CHECK) CHECK(PROPS, SIG, ID, NAME);
    return function (env) {
      var SPEC = COMPSPEC(KIND, TAG, PROPS);
      var FORVALUE = COMPOSITIONOPTION(PROPS.for, env, SIG);
      if (FORVALUE && typeof FORVALUE === 'object') SPEC.attrs.for = String(FORVALUE.id || '');
      var LEVEL = COMPOSITIONOPTION(PROPS.level, env, SIG);
      if (KIND === 'title') {
        if (LEVEL !== 1 && LEVEL !== 2 && LEVEL !== 3) {
          throw COMPOSITIONERROR('block "' + String(ID) + '" level must be 1, 2 or 3', 'composition-argument',
            { BLOCKID: ID, ARGUMENT: 'level', RECEIVED: String(LEVEL) });
        }
        SPEC.tag = 'h' + LEVEL;
        SPEC.level = LEVEL;
      }
      if (KIND === 'button') SPEC.attrs.type = 'button';
      if (KIND === 'input') {
        var TYPE = COMPOSITIONOPTION(PROPS.type, env, SIG);
        SPEC.attrs.type = (COMPGROUNDTYPES.indexOf(TYPE) === -1) ? 'text' : TYPE;
        if (PROPS.required === true) SPEC.attrs.required = '';
      }
      var TEXT = COMPOSITIONOPTION(PROPS.text, env, SIG);
      if (typeof TEXT === 'string') SPEC.text = TEXT;
      var OPTIONS = COMPOSITIONOPTION(PROPS.options, env, SIG);
      if (Array.isArray(OPTIONS)) SPEC.options = OPTIONS.slice();
      var PLACE = COMPOSITIONOPTION(PROPS.place, env, SIG);
      if (PLACE && typeof PLACE === 'object') SPEC.place = PLACE;
      var LABEL = COMPOSITIONOPTION(PROPS.label, env, SIG);
      if (typeof LABEL !== 'string' && typeof PROPS.title === 'string') { LABEL = PROPS.title; }
      if (typeof LABEL === 'string' && LABEL.length > 0) SPEC.attrs['aria-label'] = LABEL;
      var OPENSTATE = (KIND === 'modal') ? COMPOSITIONOPTION(PROPS.open, env, SIG) : null;
      SPEC.open = OPENSTATE;
      var ELEMENTID = COMPID(PROPS, env, SIG, ID, SUFFIX);
      var MOTION = null;
      var MARKUP = null;
      if (KIND === 'animation') {
        MOTION = COMPMOTION(PROPS, env, SIG, ID, ELEMENTID);
        MARKUP = String(PROPS.graphic);
      } else {
        MARKUP = COMPMARKUP(SPEC);
      }
      if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', 'ELEMENTBUILD')) {
        throw COMPOSITIONERROR('message type not registered: ELEMENTBUILD', 'composition-message', null);
      }
      return sendandawait('RENDERACTOR', 'ELEMENTBUILD', {
        ID: ELEMENTID, MARKUP: MARKUP, KIND: KIND,
        STYLE: (KIND === 'board' || KIND === 'modal') ? {} : COMPGEOATTRS(SPEC.place, KIND)
      }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT').then(function (BUILT) {
        if (!BUILT || typeof BUILT !== 'object' || BUILT.ERROR !== undefined) {
          throw COMPOSITIONERROR('element build failed for "' + ELEMENTID + '": '
            + String((BUILT && BUILT.ERROR) || 'no object returned'), 'composition-build',
            { BLOCKID: ID, KIND: KIND });
        }
        if (KIND === 'animation') {
          COMPCHECKTARGETS(MOTION, [String(BUILT.ID)].concat(Array.isArray(BUILT.MOTIONIDS) ? BUILT.MOTIONIDS : []),
            ID, String(BUILT.ID));
        }
        var ISCONTAINER = (KIND === 'board' || KIND === 'modal');
        var OBJECT = {
          id: String(BUILT.ID), html: MARKUP, element: BUILT.REF, kind: KIND,
          shape: ISCONTAINER ? COMPSHAPES.container : COMPSHAPES.element, place: SPEC.place,
          overlap: (Number(SPEC.place.overlap) === 1) ? 1 : 0,
          motion: MOTION, motionids: Array.isArray(BUILT.MOTIONIDS) ? BUILT.MOTIONIDS : [],
          autostart: PROPS.autostart !== false, open: OPENSTATE
        };
        var OUT = {};
        OUT[NAME] = OBJECT;
        OUT[NAME + 'id'] = OBJECT.id;
        OUT[NAME + 'html'] = MARKUP;
        return COMPREGISTERELEMENT(OBJECT.id, KIND, SPEC.tag, BUILT.REF, { fit: (typeof PROPS.fit === 'string' ? PROPS.fit : undefined), axis: (typeof PROPS.axis === 'string' ? PROPS.axis : undefined), movable: (typeof PROPS.movable === 'boolean' ? PROPS.movable : undefined) }).then(function () {
          if (KIND === 'modal') {
            OUT[NAME + 'open'] = function () { return Promise.resolve(COMPHIDE(OBJECT.id, false)); };
            OUT[NAME + 'close'] = function () { return Promise.resolve(COMPHIDE(OBJECT.id, true)); };
            OUT[NAME + 'shown'] = function () { return COMPSHOWN(OBJECT.id); };
            OUT[NAME + 'isshown'] = MODALSTATES[OBJECT.id] === true;
            return wrapblockresult(OUT, SIG);
          }
          if (KIND === 'board') return wrapblockresult(OUT, SIG);
          if (KIND === 'card') {
            var FIT = COMPFITVALUE(PROPS, env, SIG);
            if (COMPFITMODES.indexOf(FIT) === -1) {
              throw COMPOSITIONERROR('block "' + String(ID) + '" fit must be one of ' + COMPFITMODES.join(', '),
                'composition-argument', { BLOCKID: ID, ARGUMENT: 'fit', RECEIVED: String(FIT) });
            }
            var FITAXIS = COMPOSITIONOPTION(PROPS.axis, env, SIG);
            var FITPAYLOAD = { ID: OBJECT.id, MODE: FIT };
            if (FIT === 'autofit' && typeof FITAXIS === 'string' && FITAXIS.length > 0) FITPAYLOAD.AXIS = FITAXIS;
            OBJECT.fit = FIT;
            var FITACTOR = (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('CARDACTOR', 'CARDFIT') === true) ? 'CARDACTOR' : 'LAYOUTACTOR';
            var FITMSG = FITACTOR === 'CARDACTOR' ? 'CARDFIT' : 'LAYOUTFIT';
            return sendandawait(FITACTOR, FITMSG, FITPAYLOAD,
              mailboxresolve('mailboxwaittimeout'), 'DOMRESULT').then(function () {
                return wrapblockresult(OUT, SIG);
              });
          }
          if (KIND !== 'animation') return wrapblockresult(OUT, SIG);
          var CONDITION = COMPCOND(PROPS, env, SIG, ID);
          OBJECT.autostart = (PROPS.autostart !== false) && COMPGATE(OBJECT.id, CONDITION, env, MOTION.interval);
          OUT[NAME + 'motionids'] = OBJECT.motionids;
          OUT[NAME + 'start'] = function () {
            if (COMPGATE(OBJECT.id, CONDITION, env, MOTION.interval) === false) {
              return Promise.resolve({ animationid: OBJECT.id, phase: 'gated' });
            }
            return COMPSIGNAL(OBJECT.id, MOTION, 'START', null).then(function (REPLY) {
              return COMPREPORT(REPLY, OBJECT.motionids);
            });
          };
          var ALLOWED = ['motion', 'interval', 'timeout', 'dwell', 'restart'];
          OUT[NAME + 'update'] = function (PATCH) {
            var KEYS = (PATCH && typeof PATCH === 'object') ? Object.keys(PATCH) : [];
            var UNKNOWN = KEYS.reduce(function (ACC, KEY) {
              return (ALLOWED.indexOf(KEY) === -1) ? ACC.concat([KEY]) : ACC;
            }, []);
            if (UNKNOWN.length > 0) {
              return Promise.reject(COMPOSITIONERROR('update patches ' + ALLOWED.join(', ') + ' only; this animation '
                + 'owns no ' + UNKNOWN.join(', ') + ' — a composed animation has no surface to write into',
                'composition-argument', { BLOCKID: ID, FIELDS: UNKNOWN }));
            }
            if (KEYS.length === 0) {
              return Promise.reject(COMPOSITIONERROR('update requires at least one of ' + ALLOWED.join(', '),
                'composition-argument', { BLOCKID: ID }));
            }
            return COMPSIGNAL(OBJECT.id, MOTION, 'UPDATE', PATCH).then(function (REPLY) {
              return COMPREPORT(REPLY, OBJECT.motionids);
            });
          };
          return wrapblockresult(OUT, SIG);
        });
      });
    };
  };
}

var COMPILERMAKETEXT = COMPELEMENTCOMPILER('text', 'p', '-text', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
});
var COMPILERMAKETITLE = COMPELEMENTCOMPILER('title', 'h1', '-title', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
  var LEVEL = COMPSTATIC(PROPS.level, SIG);
  if (LEVEL === null) return;
  if (LEVEL !== 1 && LEVEL !== 2 && LEVEL !== 3) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" level must be 1, 2 or 3', 'composition-argument',
      { BLOCKID: ID, ARGUMENT: 'level', RECEIVED: String(LEVEL) });
  }
});
var COMPILERMAKEBUTTON = COMPELEMENTCOMPILER('button', 'button', '-button', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
});
var COMPILERMAKELABEL = COMPELEMENTCOMPILER('label', 'label', '-label', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
  if (PROPS.for === undefined || PROPS.for === null) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires for: a label names the object it belongs to',
      'composition-argument', { BLOCKID: ID, ARGUMENT: 'for' });
  }
});
var COMPILERMAKEINPUT = COMPELEMENTCOMPILER('input', 'input', '-input', function (PROPS, SIG, ID) {
  var TYPE = COMPSTATIC(PROPS.type, SIG);
  if (TYPE === undefined || TYPE === null || TYPE === '') return;
  if (COMPGROUNDTYPES.indexOf(TYPE) === -1) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" type must be one of ' + COMPGROUNDTYPES.join(', '),
      'composition-argument', { BLOCKID: ID, ARGUMENT: 'type', RECEIVED: String(TYPE) });
  }
});
var COMPILERMAKESELECT = COMPELEMENTCOMPILER('select', 'select', '-select', function (PROPS, SIG, ID) {
  var OPTIONS = COMPSTATIC(PROPS.options, SIG);
  if (OPTIONS === null) return;
  if (!Array.isArray(OPTIONS) || OPTIONS.length === 0) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" options must be a non-empty array',
      'composition-argument', { BLOCKID: ID, ARGUMENT: 'options' });
  }
});
var COMPFITMODES = Object.freeze(['fixed', 'autofit', 'refit']);

function COMPFITVALUE(PROPS, ENV, SIG) {
  return COMPOSITIONOPTION(PROPS.fit, ENV, SIG);
}

function COMPCARDDIMS(PROPS) {
  var PLACE = (PROPS.place && typeof PROPS.place === 'object') ? PROPS.place : {};
  var W = (PROPS.width !== undefined && PROPS.width !== null && PROPS.width !== '') ? PROPS.width : PLACE.width;
  var H = (PROPS.height !== undefined && PROPS.height !== null && PROPS.height !== '') ? PROPS.height : PLACE.height;
  return { W: W, H: H };
}

function COMPCARDFITCHECK(PROPS, SIG, ID) {
  var FIT = COMPSTATIC(PROPS.fit, SIG);
  if (FIT === null) return;
  if (FIT === undefined || FIT === null || COMPFITMODES.indexOf(FIT) === -1) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires fit as one of ' + COMPFITMODES.join(', ')
      + ': a card states how its dimensions are governed', 'composition-argument',
      { BLOCKID: ID, ARGUMENT: 'fit', RECEIVED: String(FIT) });
  }
  if (FIT === 'fixed') {
    var DIMS = COMPCARDDIMS(PROPS);
    if (DIMS.W === undefined || DIMS.W === null || DIMS.W === '' || DIMS.H === undefined || DIMS.H === null || DIMS.H === '') {
      throw COMPOSITIONERROR('block "' + String(ID) + '" fit is fixed, so it must specify width and height'
        + ': a fixed card is an anchor with declared dimensions', 'composition-argument',
        { BLOCKID: ID, ARGUMENT: 'fit', RECEIVED: 'fixed' });
    }
  }
}

var COMPILERMAKECARD = COMPELEMENTCOMPILER('card', 'div', '-card', COMPCARDFITCHECK);
var COMPILERMAKEANIMATION = COMPELEMENTCOMPILER('animation', 'svg', '-animation', function (PROPS, SIG, ID, NAME) {
  if (typeof PROPS.graphic !== 'string' || PROPS.graphic.length === 0) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires graphic as the svg markup to animate',
      'composition-argument', { BLOCKID: ID, ARGUMENT: 'graphic' });
  }
  if (PROPS.motion === undefined || PROPS.motion === null) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires motion: an animation without a timeline is a picture',
      'composition-argument', { BLOCKID: ID, ARGUMENT: 'motion' });
  }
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
  if (NODE === null) {
    return { RESPONSE: { ERROR: 'the markup for "' + String(ARGS.ID)
      + '" is not exactly one element, so no object can be built from it' } };
  }
  var STYLE = (ARGS.STYLE && typeof ARGS.STYLE === 'object') ? ARGS.STYLE : {};
  Object.keys(STYLE).forEach(function (KEY) { NODE.style[KEY] = STYLE[KEY]; });
  var IDS = [];
  if (String(ARGS.KIND) === 'animation' && typeof ANIMATIONMOTIONIDS === 'function') {
    IDS = ANIMATIONMOTIONIDS(NODE, String(ARGS.ID));
  }
  var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
  var REFFN = (typeof createdomref === 'function') ? createdomref : function (E) { return E; };
  return { RESPONSE: { ID: String(ARGS.ID), REF: REFFN(NODE, REG), MOTIONIDS: IDS } };
}

function RENDERHANDLER_ELEMENTBUILD(ENV, ARGS) {
  return WAITFORDOMREADY()
    .then(function () {
      if (typeof document === 'undefined' || !document.createElement) {
        return { RESPONSE: { ERROR: '[COMPOSITION] element build needs a document' } };
      }
      return COMPRETRY(ENV, ARGS);
    })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function COMPRETURN(VALUE, RAWFN) {
  if (VALUE && typeof VALUE.nodeType === 'number') return VALUE;
  if (typeof VALUE === 'string') return document.getElementById(VALUE);
  return RAWFN ? RAWFN(VALUE) : null;
}

function GRAPHICANNOUNCE(ID, RAWFN) {
  if (typeof sendandawait !== 'function' || typeof ACTORTYPEBOUND !== 'function') return;
  if (ACTORTYPEBOUND('RENDERACTOR', 'GRAPHICDETACH') === false) return;
  sendandawait('RENDERACTOR', 'GRAPHICDETACH', { ANIMATIONID: String(ID) },
    mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
}

function COMPCONTEXT(TARGET) {
  var POSITIONED = '';
  if (typeof getComputedStyle === 'function') {
    try { POSITIONED = getComputedStyle(TARGET).position; } catch (IGNORED) { }
  }
  if (POSITIONED !== 'static' && POSITIONED !== '') return;
  if (TARGET.style) TARGET.style.position = 'relative';
}

function COMPOFFSET(NODE, TARGETX, TARGETY, HOST) {
  var NUM = function (V) { var N = Number(V); return (isFinite(N)) ? N : 0; };
  var FLOW = (typeof NODE.getBoundingClientRect === 'function') ? NODE.getBoundingClientRect() : { left: 0, top: 0 };
  var ANCHOREL = HOST || NODE.offsetParent;
  var ANCHOR = (ANCHOREL && typeof ANCHOREL.getBoundingClientRect === 'function') ? ANCHOREL.getBoundingClientRect() : { left: 0, top: 0 };
  return { X: Math.round(TARGETX + NUM(ANCHOR.left) - NUM(FLOW.left)), Y: Math.round(TARGETY + NUM(ANCHOR.top) - NUM(FLOW.top)) };
}

function COMPRESPCT(VALUE, SPAN) {
  if (typeof VALUE === 'number' && isFinite(VALUE)) return VALUE;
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
  if (KIND === 'board') {
    if (NODE.style.position !== 'fixed') NODE.style.position = 'relative';
    NODE.style.boxSizing = 'border-box';
    NODE.setAttribute('data-kind', 'board');
    var HOSTNODE = NODE.parentNode;
    if (HOSTNODE && HOSTNODE.id !== 'shellroot' && HOSTNODE !== (typeof document !== 'undefined' ? document.body : null)) {
      NODE.setAttribute('data-subboard', 'true');
    }
  }
  if (HASX || HASY) {
    var HOST = NODE.parentNode;
    var RECT = (HOST && typeof HOST.getBoundingClientRect === 'function') ? HOST.getBoundingClientRect() : { width: 0, height: 0 };
    var Xv = HASX ? COMPRESPCT(P.x, RECT.width) : 0;
    var Yv = HASY ? COMPRESPCT(P.y, RECT.height) : 0;
    var X = (Xv !== null && isFinite(Xv));
    var Y = (Yv !== null && isFinite(Yv));
    if (NODE.style.position !== 'fixed') NODE.style.position = 'relative';
    NODE.style.marginLeft = '';
    NODE.style.marginRight = '';
    NODE.style.left = '';
    NODE.style.top = '';
    var TARGET = COMPOFFSET(NODE, X ? Xv : 0, Y ? Yv : 0, HOST);
    if (X) NODE.style.left = String(TARGET.X) + 'px';
    if (Y) NODE.style.top = String(TARGET.Y) + 'px';
    return;
  }
  if (KIND === 'modal') return;
  if (KIND === 'board') {
    if (!NODE.style.width) NODE.style.width = '100%';
    return;
  }
  NODE.style.marginLeft = 'auto';
  NODE.style.marginRight = 'auto';
  if (!NODE.style.width && KIND !== 'card') NODE.style.width = 'fit-content';
  if (NODE.style.display === '' && (KIND === 'button' || KIND === 'input' || KIND === 'select'
      || KIND === 'label' || KIND === 'animation')) {
    NODE.style.display = 'block';
  }
}

function RENDERHANDLER_ELEMENTINSERT(ENV, ARGS) {
  var RAWFN = (typeof getrawelement === 'function') ? getrawelement : null;
  var TARGET = COMPRETURN(ARGS.TARGET, RAWFN);
  if (!TARGET) {
    return { RESPONSE: { ERROR: '[COMPOSITION] insert target is not in the document: '
      + (typeof ARGS.TARGET === 'string' ? ARGS.TARGET : 'the given object') } };
  }
  var TARGETID = String(ARGS.TARGETID || TARGET.id || '');
  if (String(ARGS.TARGETKIND || '') === 'modal') {
    var BOX = MODALPARTS(TARGET).content;
    if (BOX) TARGET = BOX;
  }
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
    if (!NODE) {
      UNRESOLVED.push({ index: INDEX, id: ID, reason: 'the object carries no node the actor can resolve' });
      return;
    }
    var PRIOR = document.getElementById(ID);
    if (PRIOR && PRIOR !== NODE) {
      if (PRIOR.parentNode) PRIOR.parentNode.removeChild(PRIOR);
      GRAPHICANNOUNCE(ID, RAWFN);
      REPLACED.push(ID);
    }
    if (NODE.parentNode) NODE.parentNode.removeChild(NODE);
    TARGET.appendChild(NODE);
    COMPPLACEONINSERT(NODE, ENTRY.PLACE, String(ENTRY.KIND || ''));
    INSERTED.push(ID);
    ATTACHED.push({ ID: ID, KIND: String(ENTRY.KIND || 'element') });
    if (ENTRY.RUN && typeof GRAPHICSTART === 'function') {
      var BEGAN = GRAPHICSTART(ID, ENTRY.RUN);
      if (BEGAN && BEGAN.ERROR === undefined) STARTED.push(ID);
    }
    if (ENTRY.KIND === 'modal') {
      var APPLIED = MODALWIRE(NODE, ENTRY.OPEN);
      if (APPLIED && APPLIED.shown === true) OPENED.push(ID);
    }
    if (ENTRY.KIND === 'card') {
      CARDWIRE(NODE, ENTRY.FIT);
      NODE.setAttribute('data-overlap', String(ENTRY.OVERLAP === 1 ? 1 : 0));
    }
  });
  return COMPATTACHELEMENTS(TARGETID, ATTACHED).then(function () {
    return { RESPONSE: {
      APPLIED: INSERTED.length, TARGETID: TARGETID, INSERTED: INSERTED,
      REPLACED: REPLACED, STARTED: STARTED, OPENED: OPENED, UNRESOLVED: UNRESOLVED
    } };
  });
}

function COMPBODYID() {
  var SHELL = document.getElementById('shellroot');
  return SHELL ? 'shellroot' : (document.body ? 'approot' : null);
}

function COMPSHOWN(MODALID) {
  return MODALSTATES[String(MODALID)] === true;
}

function COMPHIDE(MODALID, HIDE) {
  var ID = String(MODALID);
  MODALSTATES[ID] = !HIDE;
  var HOST = document.getElementById(ID);
  var SHOWN = false;
  if (HOST) {
    HOST.style.display = HIDE ? 'none' : 'flex';
    HOST.setAttribute('aria-hidden', HIDE ? 'true' : 'false');
    var PARTS = MODALPARTS(HOST);
    if (PARTS.backdrop) PARTS.backdrop.style.display = HIDE ? 'none' : 'block';
    if (!HIDE) { try { HOST.focus(); } catch (IGNORE) { } }
    SHOWN = !HIDE;
  }
  var OPEN = 0;
  Object.keys(MODALSTATES).forEach(function (KEY) { if (MODALSTATES[KEY] === true) { OPEN += 1; } });
  var BACKGROUNDID = COMPBODYID();
  var BACKGROUND = BACKGROUNDID ? document.getElementById(BACKGROUNDID) : null;
  var INERTED = null;
  if (BACKGROUND && OPEN > 0) { BACKGROUND.setAttribute('inert', ''); INERTED = BACKGROUNDID; }
  else if (BACKGROUND) { BACKGROUND.removeAttribute('inert'); }
  return { id: ID, shown: SHOWN, open: OPEN, inert: INERTED, attached: !!HOST };
}

var COMPILERBOARD = COMPELEMENTCOMPILER('board', 'div', '-board');
var COMPILERMODAL = COMPELEMENTCOMPILER('modal', 'div', '-modal', function (PROPS, SIG, ID, NAME) {
  if (PROPS.open === undefined) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" must declare open: a modal says whether it starts open',
      'composition-argument', { BLOCKID: ID, ARGUMENT: 'open' });
  }
  COMPREQUIREDOUTPUTS(SIG, ID, NAME, ['open', 'close', 'shown', 'isshown', 'html']);
});

function COMPISINSERTABLE(ENTRY) {
  return !!ENTRY && typeof ENTRY === 'object'
    && COMPSHAPES[ENTRY.shape] !== undefined
    && COMPISTYPEABLE(ENTRY.kind, COMPINSERTABLE);
}

function COMPISANIMATION(ENTRY) {
  return !!ENTRY && ENTRY.kind === 'animation';
}

function COMPMOTIONISCOHERENT(MOTION) {
  if (!MOTION || typeof MOTION !== 'object') return 'motion';
  if (!MOTION.ast || typeof MOTION.ast !== 'object') return 'motion.ast';
  if (typeof MOTION.ast.duration !== 'number' || isFinite(MOTION.ast.duration) === false
      || MOTION.ast.duration <= 0) return 'motion.ast.duration';
  if (typeof MOTION.interval !== 'number' || isFinite(MOTION.interval) === false || MOTION.interval < 16) {
    return 'motion.interval';
  }
  if (typeof MOTION.dwell !== 'number' || isFinite(MOTION.dwell) === false || MOTION.dwell < 0) {
    return 'motion.dwell';
  }
  if (MOTION.timeout !== null && (typeof MOTION.timeout !== 'number' || isFinite(MOTION.timeout) === false
      || MOTION.timeout <= 0)) return 'motion.timeout';
  if (MOTION.ast.native !== undefined && MOTION.ast.native !== null) {
    if (MOTION.ast.native === 'colour' && (Array.isArray(MOTION.colors) === false || MOTION.colors.length < 2)) {
      return 'motion.colors';
    }
    if (MOTION.ast.native === 'frames' && (Array.isArray(MOTION.svgs) === false || MOTION.svgs.length < 2)) {
      return 'motion.svgs';
    }
    return null;
  }
  if (Array.isArray(MOTION.ast.states) === false || MOTION.ast.states.length < 2) return 'motion.ast.states';
  return null;
}

function COMPENTRYBROKEN(ENTRY, INDEX, BLOCKID) {
  if (!ENTRY || typeof ENTRY !== 'object') {
    return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX
      + '] is ' + (typeof ENTRY) + ': objects travel as values, never as ids', 'composition-kind',
      { BLOCKID: BLOCKID, INDEX: INDEX, RECEIVED: (ENTRY === undefined ? 'undefined' : typeof ENTRY) });
  }
  if (COMPSHAPES[ENTRY.shape] === undefined) {
    return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] carries shape "'
      + String(ENTRY.shape) + '": a composition object knows its shape', 'composition-shape',
      { BLOCKID: BLOCKID, INDEX: INDEX, SHAPE: String(ENTRY.shape), EXPECTED: Object.keys(COMPSHAPES).join(', ') });
  }
  if (!COMPISTYPEABLE(ENTRY.kind, COMPINSERTABLE)) {
    return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] is a '
      + (ENTRY.kind ? String(ENTRY.kind) : 'kind-less object') + ': insertable kinds are '
      + COMPINSERTABLE.join(', '), 'composition-kind',
      { BLOCKID: BLOCKID, INDEX: INDEX, KIND: String(ENTRY.kind || ''), EXPECTED: COMPINSERTABLE.join(', ') });
  }
  if (typeof ENTRY.id !== 'string' || ENTRY.id.length === 0) {
    return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX
      + '] carries no id: an unidentifiable object cannot be attached or replaced', 'composition-id',
      { BLOCKID: BLOCKID, INDEX: INDEX, KIND: String(ENTRY.kind) });
  }
  if (ENTRY.element === undefined || ENTRY.element === null || ENTRY.element === '') {
    return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] ("' + String(ENTRY.id)
      + '") was never built: an object reaches the document with its node', 'composition-build',
      { BLOCKID: BLOCKID, INDEX: INDEX, ID: String(ENTRY.id) });
  }
  if (COMPISANIMATION(ENTRY)) {
    var MISSING = COMPMOTIONISCOHERENT(ENTRY.motion);
    if (MISSING !== null) {
      return COMPOSITIONERROR('block "' + String(BLOCKID) + '" elements[' + INDEX + '] ("' + String(ENTRY.id)
        + '") is an animation without a coherent timeline: ' + MISSING + ' is missing', 'composition-motion',
        { BLOCKID: BLOCKID, INDEX: INDEX, ID: String(ENTRY.id), FIELD: MISSING });
    }
  }
  return null;
}

function COMPILERINSERTELEMENT(MERGED, ID, SIG) {
  var PROPS = COMPPROPS(MERGED);
  var DECLARED = Object.keys(SIG.outputs || {});
  var OUTNAME = (typeof PROPS.objectname === 'string' && PROPS.objectname.length > 0)
    ? PROPS.objectname : (DECLARED.length === 1 ? DECLARED[0] : 'insertion');
  if (!Object.prototype.hasOwnProperty.call(SIG.outputs || {}, OUTNAME)) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" must declare ' + OUTNAME
      + ' as an output: an insertion is effectful, so its status has to reach the chain',
      'composition-outputs', { BLOCKID: ID, NAME: OUTNAME });
  }
  if (PROPS.target === undefined) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires target', 'composition-argument',
      { BLOCKID: ID, ARGUMENT: 'target' });
  }
  if (PROPS.elements === undefined) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires elements', 'composition-argument',
      { BLOCKID: ID, ARGUMENT: 'elements' });
  }
  if (PROPS.target !== undefined) COMPNAMESVALUE(PROPS.target, SIG, ID, 'target', 'a container object');
  if (PROPS.elements !== undefined) COMPNAMESVALUE(PROPS.elements, SIG, ID, 'elements', 'an array of objects');
  return function (env) {
    var TARGET = COMPOSITIONOPTION(PROPS.target, env, SIG);
    if (!TARGET || typeof TARGET !== 'object') {
      throw COMPOSITIONERROR('block "' + String(ID) + '" target resolved to '
        + (TARGET === undefined ? 'undefined' : typeof TARGET) + ': a target is a container object from the chain',
        'composition-kind', { BLOCKID: ID, RECEIVED: (TARGET === undefined ? 'undefined' : typeof TARGET) });
    }
    if (TARGET.shape !== 'container' && !(TARGET.shape === 'element' && TARGET.kind === 'card')) {
      throw COMPOSITIONERROR('block "' + String(ID) + '" target is a ' + String(TARGET.shape || 'object')
        + ' of kind ' + String(TARGET.kind) + ': only card, board and modal objects take children',
        'composition-shape', { BLOCKID: ID, SHAPE: String(TARGET.shape || ''), KIND: String(TARGET.kind) });
    }
    if (!COMPISTYPEABLE(TARGET.kind, COMPCONTAINERS)) {
      throw COMPOSITIONERROR('block "' + String(ID) + '" target is a ' + String(TARGET.kind)
        + ': only card, board and modal objects take children', 'composition-kind',
        { BLOCKID: ID, KIND: String(TARGET.kind), EXPECTED: COMPCONTAINERS.join(', ') });
    }
    var RECIPIENT = TARGET.element || TARGET.parts && TARGET.parts.content || TARGET.id;
    if (RECIPIENT === undefined || RECIPIENT === null || RECIPIENT === '') {
      throw COMPOSITIONERROR('block "' + String(ID) + '" target ("' + String(TARGET.id)
        + '") carries no element', 'composition-build', { BLOCKID: ID, ID: String(TARGET.id) });
    }
    var TARGETID = (typeof RECIPIENT === 'string') ? RECIPIENT : String(TARGET.id || '');
    var GIVEN = COMPOSITIONOPTION(PROPS.elements, env, SIG);
    if (!Array.isArray(GIVEN)) {
      throw COMPOSITIONERROR('block "' + String(ID) + '" elements resolved to '
        + (GIVEN === undefined ? 'undefined' : typeof GIVEN) + ' instead of an array of built objects',
        'composition-argument', { BLOCKID: ID, ARGUMENT: 'elements' });
    }
    var ELEMENTS = GIVEN.reduce(function (ACC, ENTRY, INDEX) {
      var BROKEN = COMPENTRYBROKEN(ENTRY, INDEX, ID);
      if (BROKEN) throw BROKEN;
      var RUN = null;
      if (COMPISANIMATION(ENTRY) && ENTRY.autostart !== false) {
        RUN = { motion: ENTRY.motion, interval: ENTRY.motion.interval,
          timeout: ENTRY.motion.timeout, dwell: ENTRY.motion.dwell };
      }
      return ACC.concat([{
        ID: String(ENTRY.id), KIND: String(ENTRY.kind), SHAPE: String(ENTRY.shape),
        ELEMENT: ENTRY.element, RUN: RUN, OPEN: (ENTRY.kind === 'modal') ? ENTRY.open !== false : null,
        FIT: (ENTRY.kind === 'card' && typeof ENTRY.fit === 'string') ? ENTRY.fit : null,
        OVERLAP: (ENTRY.kind === 'card') ? (Number(ENTRY.overlap) === 1 ? 1 : 0) : null,
        PLACE: (ENTRY.place && typeof ENTRY.place === 'object') ? {
          x: ENTRY.place.x, y: ENTRY.place.y,
          width: ENTRY.place.width, height: ENTRY.place.height,
          overlap: ENTRY.place.overlap
        } : null
      }]);
    }, []);
    if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', 'ELEMENTINSERT')) {
      throw COMPOSITIONERROR('message type not registered: ELEMENTINSERT', 'composition-message', null);
    }
    return sendandawait('RENDERACTOR', 'ELEMENTINSERT', {
      TARGET: RECIPIENT, TARGETID: TARGETID, TARGETKIND: String(TARGET.kind), ELEMENTS: ELEMENTS
    },
      mailboxresolve('mailboxwaittimeout'), 'DOMRESULT').then(function (REPLY) {
        if (REPLY && REPLY.ERROR !== undefined) {
          throw COMPOSITIONERROR(String(REPLY.ERROR), 'composition-failed', { ID: ID, RESPONSE: REPLY });
        }
        var OUT = {};
        OUT[OUTNAME] = {
          applied: Number(REPLY.APPLIED || 0),
          targetid: String(REPLY.TARGETID || TARGETID),
          inserted: Array.isArray(REPLY.INSERTED) ? REPLY.INSERTED : [],
          replaced: Array.isArray(REPLY.REPLACED) ? REPLY.REPLACED : [],
          refused: Array.isArray(REPLY.UNRESOLVED) ? REPLY.UNRESOLVED : [],
          started: Array.isArray(REPLY.STARTED) ? REPLY.STARTED : [],
          opened: Array.isArray(REPLY.OPENED) ? REPLY.OPENED : []
        };
        return wrapblockresult(OUT, SIG);
      });
  };
}

function compositionregister() {
  ELEMENTBUILDTYPE = messagetype('ELEMENTBUILD', {
    ID: stringtype(),
    MARKUP: stringtype(),
    KIND: stringtype(),
    STYLE: optionaltype(objecttype())
  });
  ELEMENTINSERTTYPE = messagetype('ELEMENTINSERT', {
    TARGET: anytype(),
    TARGETID: stringtype(),
    TARGETKIND: stringtype(),
    ELEMENTS: arraytype()
  });
  objectblock('maketext', [], {}, COMPILERMAKETEXT);
  objectblock('maketitle', [], {}, COMPILERMAKETITLE);
  objectblock('makebutton', [], {}, COMPILERMAKEBUTTON);
  objectblock('makelabel', [], {}, COMPILERMAKELABEL);
  objectblock('makeinput', [], {}, COMPILERMAKEINPUT);
  objectblock('makeselect', [], {}, COMPILERMAKESELECT);
  objectblock('makecard', ['objectname', 'id', 'label', 'fit', 'axis', 'width', 'height', 'x', 'y', 'overlap', 'place'],
    { objectname: 'string', id: 'string', label: 'string', fit: 'string', axis: 'string', width: 'any', height: 'any', x: 'number', y: 'number', overlap: 'number', place: 'object' },
    COMPILERMAKECARD);
  objectblock('makeanimation', [], {}, COMPILERMAKEANIMATION);
  objectblock('board', ['objectname', 'id', 'label', 'width', 'height', 'x', 'y', 'place'],
    { objectname: 'string', id: 'string', label: 'string', width: 'any', height: 'any', x: 'number', y: 'number', place: 'object' },
    COMPILERBOARD);
  objectblock('modal', [], {}, COMPILERMODAL);
  objectblock('insertelement', [], {}, COMPILERINSERTELEMENT);
  REGISTERACTORMESSAGE('RENDERACTOR', ELEMENTBUILDTYPE, RENDERHANDLER_ELEMENTBUILD);
  REGISTERACTORMESSAGE('RENDERACTOR', ELEMENTINSERTTYPE, RENDERHANDLER_ELEMENTINSERT);
}
