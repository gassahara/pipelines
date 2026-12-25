/* Composition: element blocks and containers.
   An element block describes an element; the actor builds it detached; insertion mounts it.
   Nothing in this file renders markup for a consumer, and nothing stores objects by id. */

var COMPSHAPES = Object.freeze({ container: 'container', element: 'element', written: 'written' });
var COMPCONTAINERS = Object.freeze(['card', 'board', 'modal']);
var COMPINSERTABLE = Object.freeze(['card', 'text', 'title', 'button', 'label', 'input', 'select',
                                   'animation', 'writer']);
var COMPGROUNDTYPES = Object.freeze(['text', 'password', 'number', 'date', 'time', 'datetime-local', 'email', 'search']);
var MODALSTATES = {};

function COMPISTYPEABLE(KIND, LIST) {
  return LIST.reduce(function (HIT, ENTRY) { return HIT || ENTRY === KIND; }, false);
}

/* Motion is parsed by the framework's own motion grammar (`ANIMATIONCOMPILEMOTION`, js/factory/design.js),
   so a composed animation accepts exactly the timelines an animation block accepted: a desugared kind, or
   explicit states and routes. The result is an ast; the actor ticks it, never a pipeline stage. */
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

/* The gate is polled where the pipeline env lives (the same shape ANIMATIONTICK uses), and it hands the run
   to the actor when the predicate stops holding. A stage never drives frames; it only decides whether the
   motion still applies. The return value says whether the run may proceed. */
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

/* A block argument that is a plain string is a name only when the pipeline can resolve it: an input, a dep, or
   a path. Anything else is a literal, and a literal cannot be a container or an array of built objects. */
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

/* A composed animation moves its own graphic and nothing else. The ids the graphic can be moved by are the
   object id plus the ids the actor numbered into it, so a motion that names any other id is refused here —
   the alternative is a pose writer that silently writes to somebody else's node. */
function COMPMOTIONTARGETS(AST) {
  var TARGETS = [];
  var STATES = Array.isArray(AST.states) ? AST.states : [];
  STATES.reduce(function (IGNORE, STATE) {
    var POSE = (STATE && Array.isArray(STATE.pose)) ? STATE.pose : [];
    POSE.forEach(function (CMD) {
      if (CMD && typeof CMD.target === 'string' && CMD.target.length > 0) TARGETS.push(CMD.target);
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

/* Geometry is a value, so it is decided here: numbers become px, strings pass through, and a card that
   declares x/y is placed inside its container. A board is the containing block for that. Nothing is
   positioned when the author said nothing — the object then fits its content and its container. */
function COMPGEOATTRS(PLACE, FORKIND) {
  var STYLE = {};
  var P = PLACE || {};
  var NUMBER = (typeof P.x === 'number' && isFinite(P.x)) || (typeof P.y === 'number' && isFinite(P.y));
  if (NUMBER && FORKIND === 'card') STYLE.position = 'absolute';
  if (typeof P.x === 'number' && isFinite(P.x)) STYLE.left = String(P.x) + 'px';
  if (typeof P.y === 'number' && isFinite(P.y)) STYLE.top = String(P.y) + 'px';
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

/* Escaping is this file's job, never a consumer body's: a value becomes text or an attribute here. */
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

function COMPMARKUP(SPEC) {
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
  if (SPEC.kind === 'card') { return OPEN + '></' + SPEC.tag + '>'; }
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
        ID: ELEMENTID, MARKUP: MARKUP, KIND: KIND, STYLE: COMPGEOATTRS(SPEC.place, KIND)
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
        var OBJECT = {
          id: String(BUILT.ID), html: MARKUP, element: BUILT.REF, kind: KIND,
          shape: COMPSHAPES.element, place: SPEC.place,
          overlap: (Number(SPEC.place.overlap) === 1) ? 1 : 0,
          motion: MOTION, motionids: Array.isArray(BUILT.MOTIONIDS) ? BUILT.MOTIONIDS : [],
          autostart: PROPS.autostart !== false
        };
        var OUT = {};
        OUT[NAME] = OBJECT;
        OUT[NAME + 'id'] = OBJECT.id;
        OUT[NAME + 'html'] = MARKUP;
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
var COMPILERMAKECARD = COMPELEMENTCOMPILER('card', 'div', '-card');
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



var ELEMENTBUILDTYPE = messagetype('ELEMENTBUILD', {
  ID: stringtype(),
  MARKUP: stringtype(),
  KIND: stringtype(),
  STYLE: optionaltype(objecttype())
});
var ELEMENTINSERTTYPE = messagetype('ELEMENTINSERT', {
  TARGET: anytype(),
  ELEMENTS: arraytype()
});
var BOARDBUILDTYPE = messagetype('BOARDBUILD', {
  ID: stringtype(),
  PARENT: optionaltype(stringtype()),
  LABEL: optionaltype(stringtype()),
  GEO: optionaltype(objecttype())
});
var MODALBUILDTYPE = messagetype('MODALBUILD', {
  ID: stringtype(),
  PARENT: optionaltype(stringtype()),
  OPEN: anytype(),
  LABEL: optionaltype(stringtype()),
  GEO: optionaltype(objecttype())
});

function COMPNODEFROM(MARKUP, ID) {
  var SCRATCH = document.createElement('div');
  SCRATCH.innerHTML = String(MARKUP);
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

/* The actor only answers for the document: it resolves the mount point and the objects it was handed,
   replaces what the document already holds under an id, appends, and starts the runs it was told to start.
   Every kind, shape and coherence decision lives in the block compiler (`COMPILERINSERTELEMENT`). */
/* Whoever takes a composed object out of the document says so: the run ends, and so does any run whose
   motion drives that node. Without the announcement a detached run still dies on its own, but only after the
   next tick, and the phase would read `detached` instead of `ended`. */
function GRAPHICANNOUNCE(ID, RAWFN) {
  if (typeof sendandawait !== 'function' || typeof ACTORTYPEBOUND !== 'function') return;
  if (ACTORTYPEBOUND('RENDERACTOR', 'GRAPHICDETACH') === false) return;
  sendandawait('RENDERACTOR', 'GRAPHICDETACH', { ANIMATIONID: String(ID) },
    mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
}

function RENDERHANDLER_ELEMENTINSERT(ENV, ARGS) {
  var RAWFN = (typeof getrawelement === 'function') ? getrawelement : null;
  var TARGET = COMPRETURN(ARGS.TARGET, RAWFN);
  if (!TARGET) {
    return { RESPONSE: { ERROR: '[COMPOSITION] insert target is not in the document: '
      + (typeof ARGS.TARGET === 'string' ? ARGS.TARGET : 'the given mount point') } };
  }
  var INSERTED = [];
  var REPLACED = [];
  var STARTED = [];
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
    INSERTED.push(ID);
    if (ENTRY.RUN && typeof GRAPHICSTART === 'function') {
      var BEGAN = GRAPHICSTART(ID, ENTRY.RUN);
      if (BEGAN && BEGAN.ERROR === undefined) STARTED.push(ID);
    }
  });
  return { RESPONSE: {
    APPLIED: INSERTED.length, TARGETID: String(TARGET.id || ''), INSERTED: INSERTED,
    REPLACED: REPLACED, STARTED: STARTED, UNRESOLVED: UNRESOLVED
  } };
}

function COMPCREATE(ID, TAG, PARENTID, ATTRS, STYLE) {
  var EXISTING = document.getElementById(ID);
  if (EXISTING) return EXISTING;
  var PARENT = (PARENTID && document.getElementById(PARENTID)) || document.body;
  if (!PARENT) return null;
  var NODE = document.createElement(TAG || 'div');
  NODE.id = ID;
  Object.keys(ATTRS || {}).forEach(function (KEY) { NODE.setAttribute(KEY, ATTRS[KEY]); });
  Object.keys(STYLE || {}).forEach(function (KEY) { NODE.style[KEY] = STYLE[KEY]; });
  PARENT.appendChild(NODE);
  return NODE;
}

function COMPBODYID() {
  var SHELL = document.getElementById('shellroot');
  return SHELL ? 'shellroot' : (document.body ? 'approot' : null);
}

function COMPSHOWN(MODALID) {
  return MODALSTATES[String(MODALID)] === true;
}

function COMPHIDE(MODALID, HIDE) {
  MODALSTATES[String(MODALID)] = !HIDE;
  var HOSTID = String(MODALID) + '-host';
  var BACKDROPID = String(MODALID) + '-backdrop';
  var HOST = document.getElementById(HOSTID);
  var BACKDROP = document.getElementById(BACKDROPID);
  if (HOST) {
    HOST.style.display = HIDE ? 'none' : 'block';
    HOST.setAttribute('aria-hidden', HIDE ? 'true' : 'false');
    if (!HIDE) { try { HOST.focus(); } catch (IGNORE) { } }
  }
  if (BACKDROP) BACKDROP.style.display = HIDE ? 'none' : 'block';
  var OPEN = 0;
  Object.keys(MODALSTATES).forEach(function (KEY) { if (MODALSTATES[KEY] === true) { OPEN += 1; } });
  var BACKGROUNDID = COMPBODYID();
  var BACKGROUND = BACKGROUNDID ? document.getElementById(BACKGROUNDID) : null;
  var INERTED = null;
  if (BACKGROUND && OPEN > 0) { BACKGROUND.setAttribute('inert', ''); INERTED = BACKGROUNDID; }
  else if (BACKGROUND) { BACKGROUND.removeAttribute('inert'); }
  return { host: HOSTID, backdrop: BACKDROPID, open: OPEN, inert: INERTED };
}

function RENDERHANDLER_BOARDBUILD(ENV, ARGS) {
  var GEO = (ARGS.GEO && typeof ARGS.GEO === 'object') ? ARGS.GEO : {};
  var STYLE = {};
  Object.keys(GEO).forEach(function (KEY) { STYLE[KEY] = GEO[KEY]; });
  if (!STYLE.position) STYLE.position = 'relative';
  var NODE = COMPCREATE(String(ARGS.ID), 'div', ARGS.PARENT, null, STYLE);
  if (!NODE) return { RESPONSE: { ERROR: '[COMPOSITION] board parent absent: ' + String(ARGS.PARENT) } };
  if (ARGS.LABEL) NODE.setAttribute('aria-label', String(ARGS.LABEL));
  return { RESPONSE: {
    APPLIED: true, ID: String(ARGS.ID), ELEMENTID: String(ARGS.ID),
    PARTS: { container: String(ARGS.ID) }
  } };
}

function RENDERHANDLER_MODALBUILD(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var HOSTID = ID + '-host';
  var BACKDROPID = ID + '-backdrop';
  var CONTENTID = ID + '-content';
  var CLOSEID = ID + '-close';
  var WANTED = ARGS.OPEN !== false && ARGS.OPEN !== 'false';
  var HOST = COMPCREATE(HOSTID, 'div', ARGS.PARENT, { role: 'dialog', 'aria-modal': 'true', tabindex: '-1' },
    ARGS.PARENT ? { position: 'relative', display: 'block', width: '100%' }
                : { position: 'fixed', inset: '0', display: 'block', zIndex: '900' });
  if (!HOST) return { RESPONSE: { ERROR: '[COMPOSITION] modal host absent: ' + ID } };
  var BACKDROP = COMPCREATE(BACKDROPID, 'div', HOSTID, { 'aria-hidden': 'true' },
    { position: 'fixed', inset: '0', background: 'rgba(0, 0, 0, 0.62)', zIndex: '1' });
  var CONTENTSTYLE = { position: 'relative', zIndex: '2', boxSizing: 'border-box' };
  Object.keys(ARGS.GEO || {}).forEach(function (KEY) {
    CONTENTSTYLE[KEY] = (typeof ARGS.GEO[KEY] === 'number') ? String(ARGS.GEO[KEY]) + 'px' : String(ARGS.GEO[KEY]);
  });
  var CONTENT = COMPCREATE(CONTENTID, 'div', HOSTID, {}, CONTENTSTYLE);
  var CLOSE = COMPCREATE(CLOSEID, 'button', HOSTID, { type: 'button', 'aria-label': 'Close' },
    { position: 'absolute', top: '8px', right: '8px', zIndex: '3' });
  var CLOSEFN = function () { COMPHIDE(ID, true); };
  if (CLOSE) {
    CLOSE.textContent = '\u00d7';
    CLOSE.addEventListener('click', CLOSEFN);
    CONTENT.style.paddingTop = '44px';
  }
  if (BACKDROP) BACKDROP.addEventListener('click', CLOSEFN);
  HOST.addEventListener('keydown', function (EVENT) {
    if (EVENT && (EVENT.key === 'Escape' || EVENT.keyCode === 27)) { CLOSEFN(); }
  });
  if (ARGS.LABEL) HOST.setAttribute('aria-label', String(ARGS.LABEL));
  COMPHIDE(ID, !WANTED);
  return { RESPONSE: {
    APPLIED: true, ID: ID, ELEMENTID: HOSTID,
    PARTS: { host: HOSTID, backdrop: BACKDROPID, content: CONTENTID, close: CLOSEID },
    OPENFN: function () { return Promise.resolve(COMPHIDE(ID, false)); },
    CLOSEFN: function () { return Promise.resolve(COMPHIDE(ID, true)); },
    SHOWNFN: function () { return COMPSHOWN(ID); },
    SHOWN: COMPSHOWN(ID)
  } };
}

function COMPSENDER(ID, KIND) {
  return function (BODY) {
    var ACTION = (BODY && BODY.ACTION) ? String(BODY.ACTION) : 'REFLECT';
    var TYPE = (KIND === 'modal') ? 'MODALBUILD' : 'BOARDBUILD';
    if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', TYPE)) {
      throw COMPOSITIONERROR('message type not registered: ' + TYPE, 'composition-message', { TYPE: TYPE });
    }
    return sendandawait('RENDERACTOR', TYPE, { ID: ID, ACTION: ACTION },
      mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
  };
}

function COMPCONTAINER(KIND, TYPE, SUFFIX) {
  return function (MERGED, ID, SIG) {
    var PROPS = COMPPROPS(MERGED);
    var NAME = COMPNAME(PROPS, KIND, SIG, ID);
    if (KIND === 'modal' && PROPS.open === undefined) {
      throw COMPOSITIONERROR('block "' + String(ID) + '" must declare open: a modal says whether it starts open',
        'composition-argument', { BLOCKID: ID, ARGUMENT: 'open' });
    }
    return function (env) {
      if (env[NAME] !== undefined) {
        throw COMPOSITIONERROR('objectname "' + NAME + '" is already bound in this pipeline',
          'composition-bound', { BLOCKID: ID, NAME: NAME });
      }
      var SURFACEID = COMPID(PROPS, env, SIG, ID, SUFFIX);
      var PARENT = COMPOSITIONOPTION(PROPS.parent, env, SIG);
      var LABEL = COMPOSITIONOPTION(PROPS.label, env, SIG);
      if (typeof LABEL !== 'string' && typeof PROPS.title === 'string') { LABEL = PROPS.title; }
      var PLACE = COMPSPEC('place', 'div', PROPS).place;
      var GEO = COMPGEOATTRS(PLACE, KIND);
      var PAYLOAD = {
        ID: SURFACEID,
        PARENT: (typeof PARENT === 'string' && PARENT.length > 0) ? PARENT : null,
        LABEL: (typeof LABEL === 'string' && LABEL.length > 0) ? LABEL : null,
        GEO: GEO
      };
      if (KIND === 'modal') { PAYLOAD.OPEN = COMPOSITIONOPTION(PROPS.open, env, SIG); }
      if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', TYPE)) {
        throw COMPOSITIONERROR('message type not registered: ' + TYPE, 'composition-message', { TYPE: TYPE });
      }
      return sendandawait('RENDERACTOR', TYPE, PAYLOAD, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
        .then(function (REPLY) {
          if (REPLY && REPLY.ERROR !== undefined) {
            throw COMPOSITIONERROR(String(REPLY.ERROR), 'composition-failed', { ID: SURFACEID, RESPONSE: REPLY });
          }
          var SURFACE = (KIND === 'modal')
            ? ((REPLY.PARTS && REPLY.PARTS.content) || REPLY.ELEMENTID) : REPLY.ELEMENTID;
          var OBJECT = {
            id: SURFACEID, kind: KIND, shape: COMPSHAPES.container, parts: REPLY.PARTS || {}, element: SURFACE,
            send: COMPSENDER(SURFACEID, KIND), phase: 'live'
          };
          var OUT = {};
          OUT[NAME] = OBJECT;
          OUT[NAME + 'id'] = SURFACEID;
          OUT[NAME + 'element'] = SURFACE;
          OUT[NAME + 'host'] = REPLY.ELEMENTID;
          OUT[NAME + 'parts'] = REPLY.PARTS || {};
          if (KIND === 'modal') {
            OUT[NAME + 'open'] = REPLY.OPENFN || null;
            OUT[NAME + 'close'] = REPLY.CLOSEFN || null;
            OUT[NAME + 'shown'] = REPLY.SHOWNFN || null;
            OUT[NAME + 'isshown'] = REPLY.SHOWN === true;
          }
          return wrapblockresult(OUT, SIG);
        });
    };
  };
}

var COMPILERBOARD = COMPCONTAINER('board', 'BOARDBUILD', '-board');
var COMPILERMODAL = COMPCONTAINER('modal', 'MODALBUILD', '-modal');

/* One place decides what may be composed: this compiler. An entry that is a bare id, an unknown shape,
   a kind outside the insertable set, or an animation without a compiled timeline is refused here, before a
   message exists. */
function COMPISINSERTABLE(ENTRY) {
  return !!ENTRY && typeof ENTRY === 'object'
    && COMPSHAPES[ENTRY.shape] !== undefined
    && COMPISTYPEABLE(ENTRY.kind, COMPINSERTABLE);
}

function COMPISANIMATION(ENTRY) {
  return !!ENTRY && ENTRY.kind === 'animation';
}

/* A timeline is coherent when it says what to draw: two or more states for a pose motion, or the lists a
   native kind needs. The driver lives in the actor; this is the only place that decides whether it can run. */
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
    var MOUNT = TARGET.element || TARGET.parts && TARGET.parts.content || TARGET.id;
    if (MOUNT === undefined || MOUNT === null || MOUNT === '') {
      throw COMPOSITIONERROR('block "' + String(ID) + '" target ("' + String(TARGET.id)
        + '") carries no mount point', 'composition-build', { BLOCKID: ID, ID: String(TARGET.id) });
    }
    var TARGETID = (typeof MOUNT === 'string') ? MOUNT : String(TARGET.id || '');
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
        ELEMENT: ENTRY.element, RUN: RUN
      }]);
    }, []);
    if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', 'ELEMENTINSERT')) {
      throw COMPOSITIONERROR('message type not registered: ELEMENTINSERT', 'composition-message', null);
    }
    return sendandawait('RENDERACTOR', 'ELEMENTINSERT', { TARGET: MOUNT, ELEMENTS: ELEMENTS },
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
          started: Array.isArray(REPLY.STARTED) ? REPLY.STARTED : []
        };
        return wrapblockresult(OUT, SIG);
      });
  };
}

objectblock('maketext', [], {}, COMPILERMAKETEXT);
objectblock('maketitle', [], {}, COMPILERMAKETITLE);
objectblock('makebutton', [], {}, COMPILERMAKEBUTTON);
objectblock('makelabel', [], {}, COMPILERMAKELABEL);
objectblock('makeinput', [], {}, COMPILERMAKEINPUT);
objectblock('makeselect', [], {}, COMPILERMAKESELECT);
objectblock('makecard', [], {}, COMPILERMAKECARD);
objectblock('makeanimation', [], {}, COMPILERMAKEANIMATION);
objectblock('board', [], {}, COMPILERBOARD);
objectblock('modal', [], {}, COMPILERMODAL);
objectblock('insertelement', [], {}, COMPILERINSERTELEMENT);

REGISTERACTORMESSAGE('RENDERACTOR', ELEMENTBUILDTYPE, RENDERHANDLER_ELEMENTBUILD);
REGISTERACTORMESSAGE('RENDERACTOR', ELEMENTINSERTTYPE, RENDERHANDLER_ELEMENTINSERT);
REGISTERACTORMESSAGE('RENDERACTOR', BOARDBUILDTYPE, RENDERHANDLER_BOARDBUILD);
REGISTERACTORMESSAGE('RENDERACTOR', MODALBUILDTYPE, RENDERHANDLER_MODALBUILD);
