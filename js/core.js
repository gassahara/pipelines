var DYNAMICMESSAGETYPESREF = { current: Object.freeze({}) };
var MESSAGETYPEVALUESREF = { current: {} };

var MESSAGEENVELOPEKEYS = Object.freeze({
  TYPE: true,
  SENDER: true,
  TAG: true,
  RECIPIENT: true,
  WAITMODE: true,
  RESPONSESPEC: true,
  CONTEXT: true
});

function GETMESSAGETYPE(NAME) {
  if (typeof NAME !== 'string' || NAME.length === 0) return null;
  var VALUES = MESSAGETYPEVALUESREF.current;
  if (!Object.prototype.hasOwnProperty.call(VALUES, NAME)) return null;
  return VALUES[NAME];
}

function MESSAGETYPEEXISTS(TYPE) {
  if (typeof TYPE !== 'string' || TYPE.length === 0) return false;
  var DYNAMIC = DYNAMICMESSAGETYPESREF.current;
  return DYNAMIC && DYNAMIC[TYPE] !== undefined;
}
var messagetypevalidkinds = {
  string: true,
  number: true,
  boolean: true,
  object: true,
  array: true,
  'function': true,
  any: true
};
function copiespec(SPEC) {
  var OUT = {
    kind: SPEC.kind,
    optional: SPEC.optional === true,
    defaultvalue: SPEC.defaultvalue
  };
  if (SPEC.replyonly === true) OUT.replyonly = true;
  if (SPEC.members !== undefined && SPEC.members !== null) OUT.members = SPEC.members;
  if (SPEC.items !== undefined && SPEC.items !== null) OUT.items = SPEC.items;
  if (SPEC.closed === true) OUT.closed = true;
  return OUT;
}

function kindmatches(VALUE, KIND, SPEC) {
  if (KIND === 'any') return true;
  if (KIND === 'array') {
    if (!Array.isArray(VALUE)) return false;
    if (SPEC && SPEC.items) {
      for (var AI = 0; AI < VALUE.length; AI += 1) {
        var ITEM = VALUE[AI];
        if (ITEM === undefined || ITEM === null) {
          if (SPEC.items.optional !== true && SPEC.items.defaultvalue === undefined) return false;
          continue;
        }
        if (SPEC.items.replyonly === true) return false;
        if (!kindmatches(ITEM, SPEC.items.kind, SPEC.items)) return false;
      }
    }
    return true;
  }
  if (KIND === 'object') {
    if (typeof VALUE !== 'object' || VALUE === null || Array.isArray(VALUE)) return false;
    if (SPEC && SPEC.members) {
      var MEMBERS = SPEC.members;
      var KEYS = Object.keys(MEMBERS);
      for (var MI = 0; MI < KEYS.length; MI += 1) {
        var MK = KEYS[MI];
        var MS = MEMBERS[MK];
        var MV = VALUE[MK];
        if (MV === undefined || MV === null) {
          if (MS.optional !== true && MS.defaultvalue === undefined) return false;
          continue;
        }
        if (MS.replyonly === true) return false;
        if (!kindmatches(MV, MS.kind, MS)) return false;
      }
      if (SPEC.closed === true) {
        var VKEYS = Object.keys(VALUE);
        for (var VI = 0; VI < VKEYS.length; VI += 1) {
          var VK = VKEYS[VI];
          if (VALUE[VK] === undefined) continue;
          if (!Object.prototype.hasOwnProperty.call(MEMBERS, VK)) return false;
        }
      }
    }
    return true;
  }
  return typeof VALUE === KIND;
}

function stringtype()   { return { kind: 'string',   optional: false, defaultvalue: undefined }; }
function numbertype()   { return { kind: 'number',   optional: false, defaultvalue: undefined }; }
function booleantype()  { return { kind: 'boolean',  optional: false, defaultvalue: undefined }; }
function objecttype(MEMBERS) {
  if (MEMBERS === undefined || MEMBERS === null) {
    return { kind: 'object', optional: false, defaultvalue: undefined, members: null, closed: false, items: null };
  }
  if (typeof MEMBERS !== 'object' || Array.isArray(MEMBERS)) {
    throw new Error('[objecttype] MEMBERS must be a non-null member map');
  }
  var KEYS = Object.keys(MEMBERS);
  KEYS.forEach(function (K) {
    var S = MEMBERS[K];
    if (!S || typeof S !== 'object' || typeof S.kind !== 'string' || messagetypevalidkinds[S.kind] !== true) {
      throw new Error('[objecttype] member ' + K + ' must be a spec object with a known kind');
    }
  });
  return { kind: 'object', optional: false, defaultvalue: undefined, members: MEMBERS, closed: true, items: null };
}
function arraytype(ITEMSPEC) {
  if (ITEMSPEC === undefined || ITEMSPEC === null) {
    return { kind: 'array', optional: false, defaultvalue: undefined, members: null, closed: false, items: null };
  }
  if (!ITEMSPEC || typeof ITEMSPEC !== 'object' || typeof ITEMSPEC.kind !== 'string') {
    throw new Error('[arraytype] ITEMSPEC must be a spec object produced by a spec constructor');
  }
  if (messagetypevalidkinds[ITEMSPEC.kind] !== true) {
    throw new Error('[arraytype] unknown kind: ' + ITEMSPEC.kind);
  }
  return { kind: 'array', optional: false, defaultvalue: undefined, members: null, closed: false, items: ITEMSPEC };
}
function functiontype() { return { kind: 'function', optional: false, defaultvalue: undefined }; }
function anytype()      { return { kind: 'any',      optional: false, defaultvalue: undefined }; }

function optionaltype(SPEC) {
  if (!SPEC || typeof SPEC !== 'object' || typeof SPEC.kind !== 'string') {
    throw new Error('[optionaltype] SPEC must be a spec object produced by a spec constructor');
  }
  if (messagetypevalidkinds[SPEC.kind] !== true) {
    throw new Error('[optionaltype] unknown kind: ' + SPEC.kind);
  }
  var OUT = copiespec(SPEC);
  OUT.optional = true;
  return OUT;
}

function replyonlytype(SPEC) {
  if (!SPEC || typeof SPEC !== 'object' || typeof SPEC.kind !== 'string') {
    throw new Error('[replyonlytype] SPEC must be a spec object produced by a spec constructor');
  }
  if (messagetypevalidkinds[SPEC.kind] !== true) {
    throw new Error('[replyonlytype] unknown kind: ' + SPEC.kind);
  }
  var OUT = copiespec(SPEC);
  OUT.optional = true;
  OUT.replyonly = true;
  return OUT;
}

function defaultedtype(SPEC, VALUE) {
  if (!SPEC || typeof SPEC !== 'object' || typeof SPEC.kind !== 'string') {
    throw new Error('[defaultedtype] SPEC must be a spec object produced by a spec constructor');
  }
  if (messagetypevalidkinds[SPEC.kind] !== true) {
    throw new Error('[defaultedtype] unknown kind: ' + SPEC.kind);
  }
  var OUT = copiespec(SPEC);
  OUT.defaultvalue = VALUE;
  return OUT;
}
function memberdescriptor(NAMEKEY, S) {
  var D = {
    name: NAMEKEY,
    kind: S.kind,
    required: S.optional !== true && S.replyonly !== true,
    optional: S.optional === true,
    replyonly: S.replyonly === true,
    default: S.defaultvalue === undefined ? null : S.defaultvalue,
    members: null,
    items: null
  };
  if (S.kind === 'object' && S.members) {
    D.members = {};
    Object.keys(S.members).forEach(function (K) {
      D.members[K] = memberdescriptor(K, S.members[K]);
    });
  }
  if (S.kind === 'array' && S.items) {
    D.items = memberdescriptor('item', S.items);
  }
  return D;
}
function messagetype(NAME, SPEC) {
  if (typeof NAME !== 'string' || NAME.length === 0) {
    throw new Error('[messagetype] NAME must be a non-empty string');
  }
  if (!SPEC || typeof SPEC !== 'object' || Array.isArray(SPEC)) {
    throw new Error('[messagetype] SPEC must be a non-null object');
  }
  var FIELDKEYS = Object.keys(SPEC);
  FIELDKEYS.forEach(function (K) {
    var S = SPEC[K];
    if (!S || typeof S !== 'object' || typeof S.kind !== 'string') {
      throw new Error('[messagetype] field ' + K + ' must be a spec object with a kind');
    }
    if (messagetypevalidkinds[S.kind] !== true) {
      throw new Error('[messagetype] field ' + K + ' has unknown kind: ' + S.kind);
    }
  });

  var IFACE = {};
  FIELDKEYS.forEach(function (K) {
    var S = SPEC[K];
    IFACE[K] = {
      kind: S.kind,
      optional: S.optional === true,
      replyonly: S.replyonly === true,
      defaultvalue: S.defaultvalue,
      members: S.members === undefined ? null : S.members,
      closed: S.closed === true,
      items: S.items === undefined ? null : S.items
    };
  });

  function TYPEFN(MESSAGE) {
    var R = TYPEFN.validate(MESSAGE);
    if (R.valid !== true) {
      var E = new Error('[messagetype] ' + NAME + ' validation failed: ' + R.errors.join('; '));
      E.diagnostic = { KIND: 'messagetype-validation-failed', TYPENAME: NAME, ERRORS: R.errors };
      throw E;
    }
    return MESSAGE;
  }

  TYPEFN.typename = NAME;
  TYPEFN.iface = IFACE;

  TYPEFN.structure = function () {
    var REQUIRED = [];
    var OPTIONAL = [];
    var REPLYONLY = [];
    var MEMBERS = {};
    FIELDKEYS.forEach(function (K) {
      var S = IFACE[K];
      MEMBERS[K] = memberdescriptor(K, S);
      if (S.replyonly === true) {
        REPLYONLY.push(K);
        return;
      }
      if (S.optional === true) OPTIONAL.push(K);
      else REQUIRED.push(K);
    });
    return { name: NAME, required: REQUIRED, optional: OPTIONAL, replyonly: REPLYONLY, members: MEMBERS };
  };

  TYPEFN.validate = function (MESSAGE) {
    var ERRORS = [];
    if (!MESSAGE || typeof MESSAGE !== 'object' || Array.isArray(MESSAGE)) {
      ERRORS.push('message must be a non-null object');
      return { valid: false, errors: ERRORS };
    }
    FIELDKEYS.forEach(function (K) {
      var S = IFACE[K];
      var V = MESSAGE[K];
      if (V === undefined || V === null) {
        if (S.optional !== true && S.defaultvalue === undefined) {
          ERRORS.push('missing required field ' + K);
        }
        return;
      }
      if (!kindmatches(V, S.kind, S)) {
        ERRORS.push('field ' + K + ' expected ' + S.kind + ' got ' + (Array.isArray(V) ? 'array' : typeof V));
      }
    });
    return { valid: ERRORS.length === 0, errors: ERRORS };
  };

  TYPEFN.produce = function (PARTIAL) {
    var OUT = {};
    if (PARTIAL && typeof PARTIAL === 'object' && !Array.isArray(PARTIAL)) {
      Object.keys(PARTIAL).forEach(function (K) {
        if (Object.prototype.hasOwnProperty.call(IFACE, K)) OUT[K] = PARTIAL[K];
      });
    }
    FIELDKEYS.forEach(function (K) {
      if (OUT[K] !== undefined) return;
      var S = IFACE[K];
      if (S.defaultvalue !== undefined) OUT[K] = S.defaultvalue;
    });
    var R = TYPEFN.validate(OUT);
    if (R.valid !== true) {
      var E = new Error('[messagetype] ' + NAME + ' produce failed: ' + R.errors.join('; '));
      E.diagnostic = { KIND: 'messagetype-produce-failed', TYPENAME: NAME, ERRORS: R.errors };
      throw E;
    }
    return OUT;
  };

  TYPEFN.project = function (MESSAGE) {
    var OUT = {};
    if (!MESSAGE || typeof MESSAGE !== 'object') return OUT;
    FIELDKEYS.forEach(function (K) {
      if (MESSAGE[K] !== undefined) OUT[K] = MESSAGE[K];
    });
    return OUT;
  };

  return TYPEFN;
}

function REGISTERMESSAGETYPE(TYPEVALUE) {
  if (typeof TYPEVALUE !== 'function' || typeof TYPEVALUE.typename !== 'string' || TYPEVALUE.typename.length === 0) {
    throw new Error('[REGISTERMESSAGETYPE] argument must be a type value produced by messagetype');
  }
  var NAME = TYPEVALUE.typename;
  var VALUES = MESSAGETYPEVALUESREF.current;
  if (Object.prototype.hasOwnProperty.call(VALUES, NAME)) {
    if (VALUES[NAME] === TYPEVALUE) return NAME;
    throw new Error('[REGISTERMESSAGETYPE] conflicting re-registration for ' + NAME);
  }
  var NEXTVALUES = {};
  Object.keys(VALUES).forEach(function (K) { NEXTVALUES[K] = VALUES[K]; });
  NEXTVALUES[NAME] = TYPEVALUE;
  MESSAGETYPEVALUESREF.current = NEXTVALUES;

  var CURRENT = DYNAMICMESSAGETYPESREF.current;
  if (CURRENT[NAME] === undefined) {
    var NEXT = {};
    copykeys(CURRENT, NEXT);
    NEXT[NAME] = NAME;
    DYNAMICMESSAGETYPESREF.current = Object.freeze(NEXT);
  }
  return NAME;
}

function MAILPARSEFAIL(REASON, PATH, EXPECTED, RECEIVED) {
  return {
    ok: false,
    value: null,
    error: { reason: REASON, path: PATH, expected: EXPECTED, received: RECEIVED }
  };
}

function MAILPARSEMEMBERMAP(SPECMAP, SOURCE, PREFIX, CLOSED) {
  var OUT = {};
  var KEYS = Object.keys(SPECMAP);
  for (var KI = 0; KI < KEYS.length; KI += 1) {
    var K = KEYS[KI];
    var S = SPECMAP[K];
    var V = SOURCE[K];
    var P = PREFIX === null ? K : PREFIX + '.' + K;
    if (V === undefined || V === null) {
      if (S.defaultvalue !== undefined) { OUT[K] = S.defaultvalue; continue; }
      if (S.optional === true) continue;
      return MAILPARSEFAIL('MISSING', P, S.kind, 'absent');
    }
    if (S.replyonly === true) return MAILPARSEFAIL('REPLY_ONLY', P, S.kind, typeof V);
    if (S.kind === 'any') { OUT[K] = V; continue; }
    if (S.kind === 'object') {
      if (typeof V !== 'object' || Array.isArray(V)) {
        return MAILPARSEFAIL('KIND', P, 'object', Array.isArray(V) ? 'array' : typeof V);
      }
      if (S.members) {
        var NESTED = MAILPARSEMEMBERMAP(S.members, V, P, S.closed === true);
        if (NESTED.ok !== true) return NESTED;
        OUT[K] = NESTED.value;
        continue;
      }
      OUT[K] = V;
      continue;
    }
    if (S.kind === 'array') {
      if (!Array.isArray(V)) return MAILPARSEFAIL('KIND', P, 'array', typeof V);
      if (S.items) {
        var ITEMS = [];
        for (var AJ = 0; AJ < V.length; AJ += 1) {
          var ITEM = V[AJ];
          var IP = P + '[' + AJ + ']';
          if (ITEM === undefined || ITEM === null) {
            if (S.items.optional === true) { ITEMS.push(ITEM); continue; }
            return MAILPARSEFAIL('MISSING', IP, S.items.kind, 'absent');
          }
          if (S.items.kind === 'any') { ITEMS.push(ITEM); continue; }
          if (!kindmatches(ITEM, S.items.kind, S.items)) {
            return MAILPARSEFAIL('KIND', IP, S.items.kind, Array.isArray(ITEM) ? 'array' : typeof ITEM);
          }
          if (S.items.kind === 'object' && S.items.members) {
            var PARSEDITEM = MAILPARSEMEMBERMAP(S.items.members, ITEM, IP, S.items.closed === true);
            if (PARSEDITEM.ok !== true) return PARSEDITEM;
            ITEMS.push(PARSEDITEM.value);
            continue;
          }
          ITEMS.push(ITEM);
        }
        OUT[K] = ITEMS;
        continue;
      }
      OUT[K] = V;
      continue;
    }
    if (typeof V !== S.kind) return MAILPARSEFAIL('KIND', P, S.kind, typeof V);
    OUT[K] = V;
  }
  if (CLOSED === true) {
    var SKEYS = Object.keys(SOURCE);
    for (var SKI = 0; SKI < SKEYS.length; SKI += 1) {
      var SK = SKEYS[SKI];
      if (SOURCE[SK] === undefined) continue;
      if (Object.prototype.hasOwnProperty.call(SPECMAP, SK)) continue;
      if (PREFIX === null && MESSAGEENVELOPEKEYS[SK] === true) continue;
      return MAILPARSEFAIL('UNDECLARED', PREFIX === null ? SK : PREFIX + '.' + SK, 'none', typeof SOURCE[SK]);
    }
  }
  return { ok: true, value: OUT, error: null };
}

function MAILPARSE(TYPEVALUE, SOURCE) {
  if (typeof TYPEVALUE !== 'function' || !TYPEVALUE.iface || typeof TYPEVALUE.iface !== 'object') {
    return MAILPARSEFAIL('UNKNOWN_TYPE', null, 'message type value', TYPEVALUE === undefined ? 'undefined' : typeof TYPEVALUE);
  }
  if (!SOURCE || typeof SOURCE !== 'object' || Array.isArray(SOURCE)) {
    return MAILPARSEFAIL('NOT_AN_OBJECT', null, 'object', SOURCE === null ? 'null' : typeof SOURCE);
  }
  return MAILPARSEMEMBERMAP(TYPEVALUE.iface, SOURCE, null, true);
}
function createverbosityconstants() {
  var levels = {
    none: 0,
    critical: 0,
    error: 1,
    warn: 2,
    info: 3,
    debug: 4,
    all: 4
  };

  Object.keys(levels).forEach(function(name) {
    var upper = name.toUpperCase();
    if (upper !== name && levels[upper] === undefined) levels[upper] = levels[name];
  });
  return levels;
}

var constants = createverbosityconstants();

function resolvelevel(val) {
  if (typeof val === 'number') {
    return Math.max(constants.none, Math.min(constants.debug, Math.floor(val)));
  }
  if (typeof val === 'string') {
    var upper = val.toUpperCase();
    if (constants[upper] !== undefined) return constants[upper];
    var parsed = parseInt(val, 10);
    if (!isNaN(parsed)) return Math.max(constants.none, Math.min(constants.debug, parsed));
  }
  return null;
}

function getverbosity(state) {
  if (state === undefined || state === null) return constants.debug;
  var direct = resolvelevel(state);
  if (direct !== null) return direct;
  if (typeof state === 'object') {
    if (state.level !== undefined) {
      var l = resolvelevel(state.level);
      if (l !== null) return l;
    }
    if (state.verbosity !== undefined) {
      var v = resolvelevel(state.verbosity);
      if (v !== null) return v;
    }
    if (state.verbositylevel !== undefined) {
      var vl = resolvelevel(state.verbositylevel);
      if (vl !== null) return vl;
    }
    if (state.options) {
      return getverbosity(state.options);
    }
  }
  return constants.debug;
}

function emit(level, state, prefix, args) {
  if (getverbosity(state) >= level) {
    var full = prefix ? [prefix].concat(args) : args;
    if (level === constants.error || level === constants.critical) {
      console.error.apply(console, full);
    } else if (level === constants.warn) {
      console.warn.apply(console, full);
    } else {
      console.log.apply(console, full);
    }
  }
}

function makeloglevel(level) {
  return function(state, prefix) {
    emit(level, state, prefix, Array.prototype.slice.call(arguments, 2));
  };
}

var logerror = makeloglevel(constants.error);
var logwarn = makeloglevel(constants.warn);
var loginfo = makeloglevel(constants.info);
var logdebug = makeloglevel(constants.debug);

function logblockdebug(state, prefix, blockid, values) {
  if (getverbosity(state) < constants.debug) return;
  var serialized;
  if (values === null || values === undefined) {
    serialized = String(values);
  } else if (typeof values === 'object') {
    try {
      serialized = JSON.stringify(values);
    } catch (e) {
      serialized = String(values);
    }
  } else {
    serialized = String(values);
  }
  logdebug(state, prefix, blockid + ' ' + serialized);
}

function verbositylevel(OPTIONS) {
  if (typeof OPTIONS === 'number') return OPTIONS;
  if (OPTIONS && OPTIONS.VERBOSITY !== undefined) return OPTIONS.VERBOSITY;
  return OPTIONS && OPTIONS.VERBOSITYLEVEL;
}
var just = function(value) {
    return {
        tag: 'just',
        value: value,
        map: function(fn) { return just(fn(value)); },
        chain: function(fn) { return fn(value); },
        getorelse: function(defaultvalue) {
            if (typeof defaultvalue === 'function') {
                throw new Error(
                    '[just.getorelse] invalid call: argument is a function. ' +
                    'getorelse expects a value, not a function. ' +
                    'use chain() or map() for function composition.'
                );
            }
            return value;
        }
    };
};

var nothing = function() {
    return {
        tag: 'nothing',
        map: function() { return nothing(); },
        chain: function() { return nothing(); },
        getorelse: function(defaultvalue) {
            if (typeof defaultvalue === 'function') {
                throw new Error(
                    '[nothing.getorelse] invalid call: argument is a function. ' +
                    'getorelse expects a value, not a function. ' +
                    'use getorelselazy() if lazy evaluation is required.'
                );
            }
            if (defaultvalue === undefined) {
                console.warn('[nothing.getorelse] called with undefined default value – returning undefined');
            }
            return defaultvalue;
        }
    };
};

var getorelselazy = function(maybe, fn) {
    if (maybe.tag === 'just') return maybe.value;
    if (typeof fn !== 'function') {
        throw new Error('[getorelselazy] second argument must be a function');
    }
    return fn();
};

function evalstackidentity(value) {
    return value;
}

function initialevalstack() {
    return [];
}

function pushframe(state, fn, args, pipestate, cont, meta) {
    var m = meta === undefined ? {} : meta;
    var k = typeof cont === 'function' ? cont : evalstackidentity;
    var frame = {
        fn: fn,
        args: args,
        pipestate: pipestate || null,
        cont: k,
        meta: m,
        ts: Date.now()
    };
    return state.concat([frame]);
}

function popframe(state) {
    if (state.length === 0) {
        return { state: state, frame: null };
    }
    var frame = state[state.length - 1];
    var next = state.slice(0, -1);
    return { state: next, frame: frame };
}

function snapshotstack(state) {
    return state.slice();
}

var callstackstate = initialevalstack();

function safeshallowclone(obj) {
    if (obj == null || typeof obj !== 'object') return obj;
    try { return JSON.parse(JSON.stringify(obj)); }
    catch (e) {
        var clone = {};
        var keys = Object.keys(obj);
        keys.forEach(function(key) {
            var val = obj[key];
            if (typeof val === 'function') clone[key] = '[FUNCTION]';
            else if (typeof HTMLElement !== 'undefined' && (val instanceof HTMLElement || val instanceof Node)) clone[key] = '[DOMNODE]';
            else if (typeof val === 'object' && val !== null) {
                try { JSON.stringify(val); clone[key] = safeshallowclone(val); }
                catch (e2) { clone[key] = '[NONSERIALIZABLE]'; }
            } else clone[key] = val;
        });
        return clone;
    }
}

function applyccc(fn, typecheck) {
    if (!typecheck) return fn;
    var argrules = typecheck.argrules;
    var resultrule = typecheck.resultrule;
    return function() {
        var args = Array.prototype.slice.call(arguments);
        if (argrules) {
            argrules.forEach(function(rule, ri) {
                if (rule && !rule(args[ri])) {
                    var err = new Error('[CCC:TYPEVIOLATION] argument ' + ri + ' failed type check');
                    err.diagnostic = { TYPECHECK: 'arg', INDEX: ri, VALUE: args[ri], RULE: rule.name || 'custom' };
                    throw err;
                }
            });
        }
        var result = fn.apply(null, args);
        if (!resultrule) return result;
        var check = function(v) {
            if (!resultrule(v)) {
                var err2 = new Error('[CCC:TYPEVIOLATION] return value failed type check');
                err2.diagnostic = { TYPECHECK: 'result', VALUE: v, RULE: resultrule.name || 'custom' };
                throw err2;
            }
            return v;
        };
        return result && typeof result.then === 'function' ? result.then(check) : check(result);
    };
}

function callwithstack(initialstate, label, type, fn, args, options) {
    if (options === undefined) options = {};
    if (label && label.indexOf('fn:') === 0 && !options.typecheck) {
        var merged = {};
        var optkeys = Object.keys(options);
        optkeys.forEach(function(k) { merged[k] = options[k]; });
        merged.typecheck = { resultrule: function(v) { return v != null && typeof v === 'object' && !Array.isArray(v); } };
        options = merged;
    }
    var thenfn = options.thenfn;
    var catchfn = options.catchfn;
    var errk = options.errk;
    var context = options.context;
    var capturecontinuation = options.capturecontinuation !== undefined ? options.capturecontinuation : true;
    var attachcontinuation = (options.attachcontinuation !== undefined ? options.attachcontinuation : options.attachContinuation) !== false;
    var typecheck = options.typecheck;
    var wrappedfn = applyccc(fn, typecheck);
    var captured = null;
    if (capturecontinuation) {
        var capturedoptions = {};
        var ckeys = Object.keys(options);
        ckeys.forEach(function(k) { capturedoptions[k] = options[k]; });
        capturedoptions.capturecontinuation = false;
        captured = {
            FN: wrappedfn,
            ARGS: args,
            LABEL: label,
            TYPE: type,
            OPTIONS: capturedoptions,
            PIPESTATESNAPSHOT: safeshallowclone(context && context.pipestate),
            ENVSNAPSHOT: safeshallowclone(context && context.env)
        };
    }

    var k;
    var promise = new Promise(function(resolve, reject) {
        k = resolve;
        var meta = { label: label };
        if (context && context.callerid) meta.callerid = context.callerid;
        callstackstate = pushframe(callstackstate, wrappedfn, args, context && context.pipestate, k, meta);

        var onsuccess = function(result) {
            var popped = popframe(callstackstate);
            callstackstate = popped.state;
            if (thenfn) thenfn(result, context);
            k(result);
        };
        var onfailure = function(err) {
            if (!err.diagnostic) err.diagnostic = {};
            if (!err.diagnostic.DEBUGTRACE) err.diagnostic.DEBUGTRACE = snapshotstack(callstackstate);
            if (captured && !err.diagnostic.CONTINUATION) err.diagnostic.CONTINUATION = captured;
            var popped = popframe(callstackstate);
            callstackstate = popped.state;

            if (!options.suppressshow) {
                var sendinstfn = (typeof SENDINSTRUCTION === 'function') ? SENDINSTRUCTION : null;
                var gentagfn = (typeof GENERATETAG === 'function') ? GENERATETAG : function() { return 'tag'; };
                if (sendinstfn) {
                    try {
                        sendinstfn('DEBUGACTOR', DEBUGACTORSHOWTYPENAME(), {
                            ERROR: err,
                            CONTINUATION: (err.diagnostic && err.diagnostic.CONTINUATION) || null
                        }, gentagfn(), 'callwithstack');
                    } catch (notifyerr) {}
                }
            }

            if (catchfn) catchfn(err, context);
            if (typeof errk === 'function') {
                try {
                    var r = errk(err);
                    if (r && typeof r.then === 'function') { r.then(k); return; }
                    k(r); return;
                } catch (e3) {}
            }
            reject(err);
        };

        try {
            if (type === 'sync') { onsuccess(wrappedfn.apply(null, args)); return; }
            var p = wrappedfn.apply(null, args);
            if (!p || typeof p.then !== 'function') { onsuccess(p); return; }
            p.then(onsuccess).catch(onfailure);
        } catch (err) { onfailure(err); }
    });
    promise.cont = k;
    return promise;
}

function rangemap(count, fn) {
  return Array.apply(null, new Array(count)).map(function(unused, i) { return fn(i); });
}

function ishexdigit(ch) {
  return (ch >= '0' && ch <= '9') || (ch >= 'a' && ch <= 'f') || (ch >= 'A' && ch <= 'F');
}

var colorcore = {
  createcolorconstants: function() {
    return Object.freeze({
      candidatehues: [180, 150, 210, 120, 240, 60, 300, 90, 270],
      saturations: [100, 80, 60, 40],
      maxforegroundadjustments: 20
    });
  },

  rgbtohsl: function(r, g, b) {
    var nr = r / 255, ng = g / 255, nb = b / 255;
    var max = Math.max(nr, ng, nb);
    var min = Math.min(nr, ng, nb);
    var d = max - min;
    var l = (max + min) / 2;
    var s = d === 0 ? 0 : l > 0.5 ? d / (2 - max - min) : d / (max + min);
    var h = d === 0 ? 0 : (max === nr ? (ng - nb) / d + (ng < nb ? 6 : 0) : max === ng ? (nb - nr) / d + 2 : (nr - ng) / d + 4) / 6;

    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  },

  hsltorgb: function(h, s, l) {
    h /= 360; s /= 100; l /= 100;

    if (s === 0) {
      var val = Math.round(l * 255);
      return { r: val, g: val, b: val };
    }

    function hue2rgb(p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }

    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;

    return {
      r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
      g: Math.round(hue2rgb(p, q, h) * 255),
      b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
    };
  },

  parsecomponent: function(comp) {
    if (typeof comp === 'number') {
      return comp === Math.floor(comp) && comp >= 0 && comp <= 255 ? comp : null;
    }

    if (typeof comp !== 'string') return null;

    var s = comp.trim();

    if (s === '') return null;

    var ishex = false;
    var start = 0;

    if (s.charAt(0) === '0' && (s.charAt(1) === 'x' || s.charAt(1) === 'X')) {
      ishex = true;
      start = 2;
    }

    function ishexdigit(ch) {
      return (ch >= '0' && ch <= '9') || (ch >= 'a' && ch <= 'f') || (ch >= 'A' && ch <= 'F');
    }

    if (ishex) {
      var hexpart = s.slice(start);
      if (!hexpart.split('').every(ishexdigit)) return null;
      var val = parseInt(hexpart, 16);
      return isNaN(val) || val < 0 || val > 255 ? null : val;
    }

    var decpart = s;
    if (!decpart.split('').every(function(c) { return c >= '0' && c <= '9'; })) return null;

    var dec = parseInt(s, 10);
    return isNaN(dec) || dec < 0 || dec > 255 ? null : dec;
  },

  linearchannel: function(c) {
    var v = c / 255;
    if (v <= 0.04045) return v / 12.92;
    return Math.pow((v + 0.055) / 1.055, 2.4);
  },

  linearrgbtooklab: function(r, g, b) {
    var l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
    var m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
    var s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
    var l_ = Math.cbrt(l);
    var m_ = Math.cbrt(m);
    var s_ = Math.cbrt(s);
    return [
      0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
      1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
      0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_
    ];
  },

  oklabtolinearrgb: function(L, a, b) {
    var l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    var m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    var s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    var l = l_ * l_ * l_;
    var m = m_ * m_ * m_;
    var s = s_ * s_ * s_;
    return [
       4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    ];
  },

  oklchtorgb: function(L, chroma, h, chromasteps) {
    var cap = (typeof chromasteps === 'number' && chromasteps > 0) ? chromasteps : 60;
    var radians = h * Math.PI / 180;
    var c = chroma;
    var lastrgb = [0, 0, 0];
    var lastok = false;
    for (var n = 0; n < cap; n++) {
      var a = c * Math.cos(radians);
      var b = c * Math.sin(radians);
      var lin = colorcore.oklabtolinearrgb(L, a, b);
      var ok = lin[0] >= -0.0001 && lin[0] <= 1.0001 &&
               lin[1] >= -0.0001 && lin[1] <= 1.0001 &&
               lin[2] >= -0.0001 && lin[2] <= 1.0001;
      lastrgb = lin;
      lastok = ok;
      if (ok) {
        return {
          rgb: [
            Math.round(Math.max(0, Math.min(1, lin[0])) * 255),
            Math.round(Math.max(0, Math.min(1, lin[1])) * 255),
            Math.round(Math.max(0, Math.min(1, lin[2])) * 255)
          ],
          inGamut: true
        };
      }
      c *= 0.97;
    }
    return {
      rgb: [
        Math.round(Math.max(0, Math.min(1, lastrgb[0])) * 255),
        Math.round(Math.max(0, Math.min(1, lastrgb[1])) * 255),
        Math.round(Math.max(0, Math.min(1, lastrgb[2])) * 255)
      ],
      inGamut: lastok
    };
  },

  rgbtooklch: function(r, g, b) {
    var lr = colorcore.linearchannel(r);
    var lg = colorcore.linearchannel(g);
    var lb = colorcore.linearchannel(b);
    var lab = colorcore.linearrgbtooklab(lr, lg, lb);
    var L = lab[0];
    var a = lab[1];
    var bb = lab[2];
    var chroma = Math.sqrt(a * a + bb * bb);
    var h = Math.atan2(bb, a) * 180 / Math.PI;
    if (h < 0) h += 360;
    return { L: L, chroma: chroma, h: h };
  },

  pad2: function(n) {
    return n < 16 ? '0' + n.toString(16) : n.toString(16);
  },

  hextorgb: function(input, colorcore) {
    if (typeof input === 'string') {
      var trimmed = input.trim();

      if (trimmed.indexOf('rgb(') === 0) {
        var close = trimmed.indexOf(')');
        if (close === -1) return [0, 0, 0];

        var body = trimmed.slice(4, close);
        var parts = body.split(',').map(function(s) { return s.trim(); }).map(colorcore.parsecomponent);

        return parts.length === 3 && parts.every(function(n) { return n !== null; }) ? parts : [0, 0, 0];
      }

      var hex = trimmed;

      if (hex.charAt(0) === '#') {
        hex = hex.slice(1);
      } else if (hex.charAt(0) === '0' && (hex.charAt(1) === 'x' || hex.charAt(1) === 'X')) {
        hex = hex.slice(2);
      }

      if (hex.length !== 6) return [0, 0, 0];

      if (!hex.split('').every(ishexdigit)) return [0, 0, 0];

      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16)
      ];
    }

    return [0, 0, 0];
  },

  rgbtohex: function(r, g, b, colorcore) {
    var nums = [r, g, b].map(colorcore.parsecomponent);

    if (nums.some(function(n) { return n === null; })) return '#000000';

    return '#' + nums.map(function(n) { return colorcore.pad2(n); }).join('');
  },

  hsltohex: function(h, s, l, colorcore) {
    var rgb = colorcore.hsltorgb(h, s, l);
    return colorcore.rgbtohex(rgb.r, rgb.g, rgb.b, colorcore);
  },

  relativeluminance: function(rgb) {
    var r = rgb[0], g = rgb[1], b = rgb[2];

    function tolinear(c) {
      return colorcore.linearchannel(c);
    }

    return 0.2126 * tolinear(r) + 0.7152 * tolinear(g) + 0.0722 * tolinear(b);
  },

  extractinlinestyle: function(el, prop) {
    return el.style[prop] || '';
  }
};

var colorharmony = {
  shifthues: function(hex, shifts, colorcore) {
    var hsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(hex, colorcore));

    return shifts.map(function(shift) {
      return colorcore.hsltohex((hsl.h + shift + 360) % 360, hsl.s, hsl.l, colorcore);
    });
  },

  complementary: function(hex, colorharmony, colorcore) {
    return colorharmony.shifthues(hex, [180], colorcore);
  },

  analogous: function(hex, count, step, colorcore) {
    if (count === undefined) count = 3;
    if (step === undefined) step = 30;

    var hsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(hex, colorcore));
    var starth = hsl.h - (step * (count - 1)) / 2;

    return rangemap(count, function(i) {
      return colorcore.hsltohex(((starth + i * step) % 360 + 360) % 360, hsl.s, hsl.l, colorcore);
    });
  },

  triadic: function(hex, colorharmony, colorcore) {
    return [hex].concat(colorharmony.shifthues(hex, [120, 240], colorcore));
  },

  splitcomplementary: function(hex, colorharmony, colorcore) {
    return [hex].concat(colorharmony.shifthues(hex, [150, 210], colorcore));
  },

  tetradic: function(hex, colorharmony, colorcore) {
    return [hex].concat(colorharmony.shifthues(hex, [60, 180, 240], colorcore));
  },

  monochromatic: function(hex, count, lightnessrange, colorcore) {
    if (count === undefined) count = 5;
    if (lightnessrange === undefined) lightnessrange = 60;

    var hsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(hex, colorcore));
    var startl = Math.max(0, hsl.l - lightnessrange / 2);
    var endl = Math.min(100, hsl.l + lightnessrange / 2);

    return rangemap(count, function(i) {
      return colorcore.hsltohex(
        hsl.h,
        hsl.s,
        count === 1 ? hsl.l : startl + ((endl - startl) * i) / (count - 1),
        colorcore
      );
    });
  },

  shades: function(hex, count, colorcore) {
    if (count === undefined) count = 5;
    var hsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(hex, colorcore));

    return rangemap(count, function(i) {
      return colorcore.hsltohex(
        hsl.h,
        hsl.s,
        count === 1 ? hsl.l : hsl.l - (hsl.l * i) / (count - 1),
        colorcore
      );
    });
  },

  tints: function(hex, count, colorcore) {
    if (count === undefined) count = 5;
    var hsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(hex, colorcore));

    return rangemap(count, function(i) {
      return colorcore.hsltohex(
        hsl.h,
        hsl.s,
        count === 1 ? hsl.l : hsl.l + ((100 - hsl.l) * i) / (count - 1),
        colorcore
      );
    });
  },

  pick: function(colors, index) {
    return colors[Math.max(0, Math.min(index, colors.length - 1))];
  },

  colorharmonyscore: function(fghex, bghex, colorcore) {
    var fghsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(fghex, colorcore));
    var bghsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(bghex, colorcore));
    var huedist = Math.abs(fghsl.h - bghsl.h);
    var normalizeddist = huedist > 180 ? 360 - huedist : huedist;

    if (normalizeddist < 30) return 1;
    if (normalizeddist < 60) return 0.9;
    if (normalizeddist > 150 && normalizeddist < 180) return 0.95;
    if (normalizeddist > 90 && normalizeddist < 120) return 0.4;
    return 0.7;
  },

  getharmoniouspalette: function(basehex, count, options, colorharmony, colorcore) {
    if (count === undefined) count = 3;
    if (options === undefined) options = {};

    var scheme = options.scheme || 'analogous';

    switch (scheme) {
      case 'complementary': return colorharmony.complementary(basehex, colorharmony, colorcore).slice(0, count);
      case 'triadic': return colorharmony.triadic(basehex, colorharmony, colorcore).slice(0, count);
      case 'split': return colorharmony.splitcomplementary(basehex, colorharmony, colorcore).slice(0, count);
      case 'tetradic': return colorharmony.tetradic(basehex, colorharmony, colorcore).slice(0, count);
      case 'analogous':
      default: return colorharmony.analogous(basehex, count, options.step, colorcore);
    }
  },

  emphasize: function(color, bg, intensity, colorcore) {
    if (intensity === undefined) intensity = 1;

    var fghsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(String(color), colorcore));
    var bghsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(String(bg), colorcore));
    var h = Math.abs(fghsl.h - bghsl.h) < 30 ? (fghsl.h + 30) % 360 : fghsl.h;
    var s = Math.min(100, fghsl.s + 15 * intensity);
    var l = Math.abs(fghsl.l - bghsl.l) < 40
      ? (fghsl.l > bghsl.l ? Math.min(100, fghsl.l + 20) : Math.max(0, fghsl.l - 20))
      : fghsl.l;

    return colorcore.hsltohex(h, s, l, colorcore);
  }
};

var colorcontrast = {
  contrastratio: function(color1, color2, colorcore) {
    var rgb1 = colorcore.hextorgb(color1, colorcore);
    var rgb2 = colorcore.hextorgb(color2, colorcore);
    var l1 = colorcore.relativeluminance(rgb1);
    var l2 = colorcore.relativeluminance(rgb2);

    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  },

  computeforeground: function(desired, bg, minratio, colorcontrast, colorcore) {
    if (minratio === undefined) minratio = 4.5;
    if (colorcontrast.contrastratio(desired, bg, colorcore) >= minratio) return desired;

    var constants = colorcore.createcolorconstants();
    var bghsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(bg, colorcore));
    var step = bghsl.l > 50 ? -5 : 5;

    function adjust(attempt, current) {
      if (attempt === 0 || colorcontrast.contrastratio(current, bg, colorcore) >= minratio) return current;

      var hsl = colorcore.rgbtohsl.apply(null, colorcore.hextorgb(current, colorcore));
      var next = colorcore.hsltohex(hsl.h, hsl.s, Math.max(0, Math.min(100, hsl.l + step)), colorcore);
      return adjust(attempt - 1, next);
    }

    return adjust(constants.maxforegroundadjustments, desired);
  },

  contrastinglevel: function(colors, bg, level, colorcontrast, colorcore) {
    if (level === undefined) level = 50;

    var sorted = colors.slice().sort(function(a, b) {
      return colorcontrast.contrastratio(a, bg, colorcore) - colorcontrast.contrastratio(b, bg, colorcore);
    });

    return sorted[Math.round((level / 100) * (sorted.length - 1))];
  },

  emphaticlevel: function(color, bg, level, colorharmony, colorcore) {
    if (level === undefined) level = 50;
    return colorharmony.emphasize(color, bg, (level / 100) * 2, colorcore);
  },

  getcontrastingpalette: function(basehex, mincontrast, options, colorcore, colorcontrast) {
    if (mincontrast === undefined) mincontrast = 4.5;
    if (options === undefined) options = {};

    var constants = colorcore.createcolorconstants();
    var bgrgb = colorcore.hextorgb(basehex, colorcore);
    var bghsl = colorcore.rgbtohsl.apply(null, bgrgb);
    var bglum = colorcore.relativeluminance(bgrgb);
    var candidatehues = constants.candidatehues.map(function(s) {
      return (bghsl.h + s) % 360;
    });
    var saturations = constants.saturations;
    var direction = bglum > 0.4 ? 'lighter' : 'darker';

    function findbestlight(hue, sat, low, high, attempt) {
      if (attempt >= 30) return null;

      var mid = Math.round((low + high) / 2);
      var hex = colorcore.hsltohex(hue, sat, mid, colorcore);

      if (colorcontrast.contrastratio(hex, basehex, colorcore) >= mincontrast) return mid;

      if (direction === 'lighter') {
        return findbestlight(hue, sat, Math.min(100, low + 5), high, attempt + 1);
      }
      return findbestlight(hue, sat, low, Math.max(0, high - 5), attempt + 1);
    }

    var results = candidatehues.reduce(function(acc, hue) {
      return saturations.reduce(function(inneracc, sat) {
        var bestlight = findbestlight(hue, sat, direction === 'lighter' ? 25 : 0, direction === 'lighter' ? 50 : 25, 0);

        if (bestlight !== null) {
          var fghex = colorcore.hsltohex(hue, sat, bestlight, colorcore);
          inneracc.push({ hex: fghex, ratio: colorcontrast.contrastratio(fghex, basehex, colorcore) });
        }

        return inneracc;
      }, acc);
    }, []);

    var uniqueresult = results.reduce(function(acc, r) {
      var lower = r.hex.toLowerCase();
      if (acc.seen.indexOf(lower) === -1) {
        acc.seen.push(lower);
        acc.unique.push(r);
      }
      return acc;
    }, { seen: [], unique: [] });

    var unique = uniqueresult.unique;
    unique.sort(function(a, b) { return a.ratio - b.ratio; });

    var limited = options.maxcolors != null ? unique.slice(0, options.maxcolors) : unique;
    return limited.map(function(c) { return c.hex; });
  },

  getoptimalforeground: function(bghex, minratio, options, colorharmony, colorcontrast, colorcore) {
    if (minratio === undefined) minratio = 4.5;
    if (options === undefined) options = {};

    var scheme = options.scheme || 'complementary';
    var preference = options.preference || 'balanced';

    var palette = colorharmony.getharmoniouspalette(bghex, 5, { scheme: scheme }, colorharmony, colorcore);
    if (palette.length < 5) {
      palette = colorharmony.getharmoniouspalette(bghex, 5, { scheme: 'analogous' }, colorharmony, colorcore);
    }

    var candidates = palette
      .map(function(c) {
        return {
          hex: c,
          ratio: colorcontrast.contrastratio(c, bghex, colorcore),
          harmony: colorharmony.colorharmonyscore(c, bghex, colorcore)
        };
      })
      .filter(function(c) { return c.ratio >= minratio; });

    if (candidates.length === 0) {
      var lightpalette = colorcontrast.getcontrastingpalette(bghex, minratio, {}, colorcore, colorcontrast);
      return lightpalette.length ? lightpalette[0] : colorcontrast.computeforeground('#ffffff', bghex, minratio, colorcontrast, colorcore);
    }

    if (preference === 'contrast') {
      candidates.sort(function(a, b) { return b.ratio - a.ratio; });
    } else if (preference === 'harmony') {
      candidates.sort(function(a, b) { return b.harmony - a.harmony; });
    } else {
      candidates.sort(function(a, b) {
        return (b.ratio * 0.5 + b.harmony * 0.5) - (a.ratio * 0.5 + a.harmony * 0.5);
      });
    }

    return candidates[0].hex;
  }
};

var colorpalettes = {

  lcurve: function(anchors, h) {
    if (!anchors || anchors.length < 2) {
      throw new Error('[colorpalettes.lcurve] anchors must be at least two pairs');
    }
    var hn = ((h % 360) + 360) % 360;
    for (var i = 0; i < anchors.length - 1; i++) {
      var h0 = anchors[i][0];
      var v0 = anchors[i][1];
      var h1 = anchors[i + 1][0];
      var v1 = anchors[i + 1][1];
      if (hn >= h0 && hn <= h1) {
        if (h1 === h0) return v1;
        return v0 + (v1 - v0) * (hn - h0) / (h1 - h0);
      }
    }
    return anchors[anchors.length - 1][1];
  },

  clamp: function(v, lo, hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
  },

  solvel: function(h, chroma, bg, target, options) {
    var opts = options || {};
    var samples = (typeof opts.samples === 'number' && opts.samples > 1) ? opts.samples : 5;
    var steps = (typeof opts.steps === 'number' && opts.steps > 0) ? opts.steps : 50;
    var chromasteps = (typeof opts.chromasteps === 'number' && opts.chromasteps > 0) ? opts.chromasteps : 60;

    var bgrgb = bg;
    if (typeof bg === 'string') bgrgb = colorcore.hextorgb(bg, colorcore);

    var sampleL = [];
    var sampleCR = [];
    for (var k = 0; k < samples; k++) {
      var Lk = k / (samples - 1);
      var rgbr = colorcore.oklchtorgb(Lk, chroma, h, chromasteps).rgb;
      var crk = colorcontrast.contrastratio(rgbr, bgrgb, colorcore);
      sampleL.push(Lk);
      sampleCR.push(crk);
    }

    var bracket = -1;
    for (var j = 0; j < samples - 1; j++) {
      var sj = sampleCR[j] - target;
      var sj1 = sampleCR[j + 1] - target;
      if (sj === 0) return { L: sampleL[j], approximate: false };
      if (sj1 === 0) return { L: sampleL[j + 1], approximate: false };
      if ((sj < 0 && sj1 > 0) || (sj > 0 && sj1 < 0)) { bracket = j; break; }
    }

    if (bracket === -1) {
      var bestidx = 0;
      var bestdiff = Math.abs(sampleCR[0] - target);
      for (var m = 1; m < samples; m++) {
        var d = Math.abs(sampleCR[m] - target);
        if (d < bestdiff) { bestdiff = d; bestidx = m; }
      }
      return { L: sampleL[bestidx], approximate: true };
    }

    var lo = sampleL[bracket];
    var hi = sampleL[bracket + 1];
    var slo = sampleCR[bracket] - target;
    var Lfinal = (lo + hi) / 2;
    for (var n = 0; n < steps; n++) {
      var mid = (lo + hi) / 2;
      var midrgb = colorcore.oklchtorgb(mid, chroma, h, chromasteps).rgb;
      var midcr = colorcontrast.contrastratio(midrgb, bgrgb, colorcore) - target;
      if ((midcr < 0 && slo < 0) || (midcr > 0 && slo > 0)) {
        lo = mid;
        slo = midcr;
      } else {
        hi = mid;
      }
      Lfinal = (lo + hi) / 2;
    }
    return { L: Lfinal, approximate: false };
  },

  generate: function(rulesetFn, overrides) {
    if (typeof rulesetFn !== 'function') {
      throw new Error('[colorpalettes.generate] ruleset must be a function');
    }
    return rulesetFn(overrides || {});
  }
};

function colorcoreof(SC) {
  return (SC && SC.color && SC.color.core) || (typeof colorcore !== 'undefined' ? colorcore : null);
}
// Rows are stored as compact value arrays and expanded by field map at load.
function legibilityrowsfrom(FIELDS, ROWS) {
  return ROWS.map(function (a) {
    var o = {};
    for (var i = 0; i < FIELDS.length; i += 1) o[FIELDS[i]] = a[i];
    return o;
  });
}

var LEGIBILITYPROFILE = Object.freeze({
  version: "wcag22+wcag30wd/6",
  defaults: Object.freeze({"profile":"aa","maxpasses":8,"mingap":12}),
  profiles: Object.freeze({ aa: Object.freeze({"levels":["A","AA"]}), aaa: Object.freeze({"levels":["A","AA","AAA"]}), compound: Object.freeze({"levels":["A","AA","AAA"]}) }),
  rows: Object.freeze(legibilityrowsfrom(["ROW","ORDER","CONCERN","DOC","SC","LEVEL","METRIC","SCOPE","THRESHOLD","UNIT","EXEMPT","FIX","ANNOTATE","STATUS","EVIDENCE"], [
    ["L01",1,"colour","WCAG22","1.4.3","AA","wcag2-ratio","CONTEXT",4.5,"ratio",["incidental","logotype"],"text-foreground","contrast","VERIFIED","D2:560-572"],
    ["L02",2,"colour","WCAG22","1.4.3","AA","wcag2-ratio","CONTEXT",3,"ratio",["incidental","logotype"],"text-foreground","contrast-large","VERIFIED","D2:562-564,2367-2369"],
    ["L03",3,"colour","WCAG22","1.4.6","AAA","wcag2-ratio","CONTEXT",7,"ratio",["incidental","logotype"],"text-foreground","contrast-enhanced","VERIFIED","D2:611-623"],
    ["L04",4,"colour","WCAG22","1.4.11","AA","wcag2-ratio-nontext","CONTEXT",3,"ratio",["inactive","ua-determined"],"component-boundary","nontext-contrast","VERIFIED","D2:715-721"],
    ["L06",5,"colour","WCAG22","1.4.1","A","semantics","CONTEXT",1,"boolean",[],"underline","not-colour-only","VERIFIED","D2:534"],
    ["L07",6,"size","HOUSE",null,"HOUSE","spacing","CONTEXT",12,"px",[],"font-size","text-size","HOUSE","renderactorstyle.js:784"],
    ["L08",7,"size","WCAG22","1.4.12","AA","spacing","CONTEXT",1.5,"ratio",["script-exempt"],"line-height","text-spacing","PROXY","D2:732"],
    ["L09",8,"size","WCAG22","1.4.12","AA","spacing","CONTEXT",2,"ratio",["script-exempt"],"paragraph-spacing","text-spacing","PROXY","D2:733"],
    ["L10",9,"size","WCAG22","1.4.12","AA","spacing","CONTEXT",0.12,"em",["script-exempt"],"letter-spacing","text-spacing","PROXY","D2:734"],
    ["L11",10,"size","WCAG22","1.4.12","AA","spacing","CONTEXT",0.16,"em",["script-exempt"],"word-spacing","text-spacing","PROXY","D2:735"],
    ["L12",11,"size","WCAG22","1.4.8","AAA","size","CONTEXT",80,"characters",[],null,"line-length","VERIFIED","D2:660"],
    ["L13",12,"size","WCAG22","1.4.8","AAA","size","CONTEXT",1,"boolean",[],"text-align","justification","VERIFIED","D2:661"],
    ["L14",13,"layout","WCAG22","1.4.10","AA","structure","CONTEXT",320,"px",["two-dimensional"],null,"reflow","VERIFIED","D2:693-706"],
    ["L15",14,"layout","WCAG22","1.4.10","AA","structure","CONTEXT",1,"boolean",["two-dimensional"],null,"clipping","PROXY","D2:693"],
    ["L16",15,"layout","HOUSE",null,"HOUSE","structure","CONTEXT",12,"px",[],null,"block-gap","HOUSE","renderactorcorrections.js:32"],
    ["L17",16,"layout","HOUSE",null,"HOUSE","structure","CONTEXT",1,"boolean",[],null,"overlap","HOUSE","renderactorcorrections.js:82-94"],
    ["L18",17,"layout","HOUSE",null,"HOUSE","structure","CONTEXT",1,"boolean",[],null,"overlay-zindex","HOUSE","renderactorcorrections.js:117-122"],
    ["L19",18,"target","WCAG22","2.5.8","AA","target","CONTEXT",24,"px",["spacing-circle","equivalent","inline","ua-determined","essential"],"min-target","target-size","VERIFIED","D2:1299-1314"],
    ["L20",19,"target","WCAG22","2.5.5","AAA","target","CONTEXT",44,"px",["equivalent","inline","ua-determined","essential"],"min-target","target-size","VERIFIED","D2:1252-1264"],
    ["L21",20,"focus","WCAG22","2.4.7","AA","focus","STATE",1,"boolean",[],"outline","focus-visible","PROXY","D2:1070"],
    ["L22",21,"focus","WCAG22","2.4.11","AA","focus","STATE",1,"boolean",["user-revealable"],null,"focus-obscured","VERIFIED","D2:1116-1124"],
    ["L23",22,"organization","WCAG22","1.3.1","A","structure","CONTENT",1,"sequence",[],null,"heading-order","PROXY","D2:462"],
    ["L24",23,"organization","WCAG22","1.3.1","A","structure","CONTENT",1,"boolean",[],null,"landmarks","PROXY","D2:462"],
    ["L25",24,"organization","WCAG22","1.3.1","A","structure","CONTENT",1,"boolean",[],null,"list-structure","PROXY","D2:462"],
    ["L26",25,"organization","WCAG22","1.3.1","A","structure","CONTENT",1,"boolean",[],null,"table-headers","PROXY","D2:462"],
    ["L27",26,"organization","WCAG22","3.1.1","A","language","CONTENT",1,"boolean",[],null,"page-language","VERIFIED","D2:1342"],
    ["L28",27,"organization","WCAG22","2.4.2","A","structure","CONTENT",1,"boolean",[],null,"page-title","VERIFIED","D2:1025"],
    ["L29",28,"semantics","WCAG22","1.3.1","A","semantics","CONTEXT",1,"string",[],null,"derived-kind","PROXY","D2:462"],
    ["L30",29,"semantics","WCAG22","4.1.2","A","semantics","CONTENT",1,"boolean",["spec-standard"],null,"accessible-name","VERIFIED","D2:1642-1646"],
    ["L31",30,"meta","HOUSE",null,"HOUSE","semantics","SELF",1,"string",[],null,"provenance","HOUSE","legibilityprofile.js"],
    ["L32",31,"focus","WCAG22","2.4.13","AAA","focus","STATE",3,"ratio",["ua-determined","spec-standard"],null,"focus-appearance","PROXY","D2:1146-1154"],
    ["L33",32,"semantics","WCAG22","1.1.1","A","content","CONTENT",1,"boolean",["decorative-role"],null,"alt","VERIFIED","D2:319-360"],
    ["L34",33,"organization","WCAG22","1.3.1","A","structure","CONTENT",1,"boolean",[],null,"fieldset-legend","PROXY","D2:462"],
    ["L35",34,"organization","WCAG22","1.3.1","A","structure","CONTENT",1,"boolean",[],null,"th-scope","PROXY","D2:462"],
    ["L36",35,"layout","WCAG22","1.3.2","A","structure","CONTEXT",1,"sequence",["positioned-reordered"],null,"dom-order","PROXY","D2:490-500"],
    ["L37",36,"semantics","WCAG22","1.3.5","AA","forms","CONTENT",1,"boolean",["no-known-purpose"],null,"autocomplete","VERIFIED","D2:560"],
    ["L38",37,"semantics","WCAG22","1.4.5","AA","content","CONTENT",1,"boolean",["logotype"],null,"image-of-text","PROXY","D2:592"],
    ["L39",38,"layout","WCAG22","1.4.13","AA","motion","STATE",1,"boolean",["user-revealable"],null,"hover-content","PROXY","D2:759"],
    ["L40",39,"semantics","WCAG22","2.1.1","A","forms","CONTENT",1,"boolean",["native-control"],null,"keyboard","PROXY","D2:900"],
    ["L41",40,"layout","WCAG22","2.2.2","A","motion","CONTEXT",5,"seconds",["user-initiated"],null,"animation","PROXY","D2:960"],
    ["L42",41,"organization","WCAG22","2.4.1","A","structure","CONTENT",1,"boolean",["landmark-set"],null,"bypass","VERIFIED","D2:1010"],
    ["L43",42,"organization","WCAG22","2.4.3","A","structure","CONTEXT",1,"sequence",[],"tabindex","focus-order","VERIFIED","D2:1034"],
    ["L44",43,"semantics","WCAG22","2.4.4","A","content","CONTENT",1,"boolean",["image-link-named"],null,"link-purpose","VERIFIED","D2:1046"],
    ["L45",44,"semantics","WCAG22","2.4.6","AA","content","CONTENT",1,"boolean",[],null,"heading-text","VERIFIED","D2:1058"],
    ["L46",45,"organization","WCAG22","2.4.10","AAA","structure","CONTENT",1,"boolean",["single-section"],null,"section-headings","PROXY","D2:1082"],
    ["L47",46,"semantics","WCAG22","2.5.3","A","forms","CONTENT",1,"boolean",["no-visible-label"],"accessible-name","label-in-name","VERIFIED","D2:1180"],
    ["L48",47,"semantics","WCAG22","3.1.2","AA","language","CONTENT",1,"boolean",["proper-noun"],null,"lang-parts","PROXY","D2:1354"],
    ["L49",48,"semantics","WCAG22","3.3.2","A","forms","CONTENT",1,"boolean",["no-input"],null,"label-association","VERIFIED","D2:1420"],
    ["L50",49,"semantics","WCAG22","4.1.2","A","semantics","CONTENT",1,"boolean",["spec-standard"],null,"state-attributes","VERIFIED","D2:1642-1646"],
    ["L51",50,"semantics","WCAG22","4.1.3","AA","content","CONTENT",1,"boolean",["static-region"],null,"live-region","PROXY","D2:1660"],
    ["L52",51,"semantics","WCAG21TECH","1.3.1","A","semantics","CONTEXT",1,"boolean",[],null,"semantic-element","PROXY","T:G115"],
    ["L53",52,"organization","WCAG21TECH","1.3.1","A","structure","CONTENT",1,"boolean",["layout-table"],null,"table-caption","VERIFIED","T:H39"],
    ["L54",53,"semantics","WCAG21TECH","1.1.1","A","forms","CONTENT",1,"boolean",["no-input"],null,"label-for","VERIFIED","T:H44"],
    ["L55",54,"organization","WCAG21TECH","1.3.1","A","structure","CONTENT",1,"boolean",["inline-list"],null,"list-elements","VERIFIED","T:H48"],
    ["L56",55,"organization","WCAG21TECH","1.3.1","A","structure","CONTENT",1,"boolean",[],"presentation-table","tabular-markup","VERIFIED","T:H51"]
  ])),
  families: Object.freeze(legibilityrowsfrom(["FAMILY","DOC","LINE","CRITERIA","ROWS","STATE"], [
    ["Hue not relied on","WCAG30WD",148,[{"SC":"1.4.1","LEVEL":"A","LINE":534}],["L06"],"BOUND"],
    ["Graphical object contrast sufficient","WCAG30WD",149,[{"SC":"1.4.11","LEVEL":"AA","LINE":720}],["L04"],"BOUND"],
    ["Visual depth not relied on","WCAG30WD",150,[],[],"UNBOUND"],
    ["Blocks of text readable (minimum)","WCAG30WD",158,[{"SC":"1.4.8","LEVEL":"AAA","LINE":660}],["L12","L13"],"BOUND"],
    ["Text style readable (minimum)","WCAG30WD",159,[{"SC":"1.4.8","LEVEL":"AAA","LINE":660}],["L12","L13"],"BOUND"],
    ["Text contrast sufficient (minimum)","WCAG30WD",160,[{"SC":"1.4.3","LEVEL":"AA","LINE":560}],["L01","L02"],"BOUND"],
    ["Blocks of text adjustable","WCAG30WD",161,[{"SC":"1.4.12","LEVEL":"AA","LINE":730}],["L08","L09","L10","L11"],"BOUND-MECHANISM"],
    ["Text style adjustable","WCAG30WD",162,[{"SC":"1.4.12","LEVEL":"AA","LINE":734}],["L10","L11"],"BOUND-MECHANISM"],
    ["Text size adjustable","WCAG30WD",163,[{"SC":"1.4.4","LEVEL":"AA","LINE":581}],["L07"],"BOUND-MECHANISM"],
    ["Text color adjustable","WCAG30WD",164,[{"SC":"1.4.8","LEVEL":"AAA","LINE":659}],[],"BOUND-MECHANISM"],
    ["Blocks of text readable (enhanced)","WCAG30WD",165,[{"SC":"1.4.6","LEVEL":"AAA","LINE":611}],["L03"],"BOUND"],
    ["Text style readable (enhanced)","WCAG30WD",166,[{"SC":"1.4.6","LEVEL":"AAA","LINE":611}],["L03"],"BOUND"],
    ["Text contrast sufficient (enhanced)","WCAG30WD",167,[{"SC":"1.4.6","LEVEL":"AAA","LINE":611}],["L03"],"BOUND"],
    ["Text customizations retained","WCAG30WD",168,[{"SC":"1.4.12","LEVEL":"AA","LINE":730},{"SC":"1.4.4","LEVEL":"AA","LINE":581}],["L08","L09","L10","L11"],"BOUND-MECHANISM"],
    ["Human language detectable","WCAG30WD",171,[{"SC":"3.1.1","LEVEL":"A","LINE":1342}],["L27"],"BOUND"],
    ["Default focus indicator used","WCAG30WD",185,[{"SC":"2.4.7","LEVEL":"AA","LINE":1070}],["L21"],"BOUND"],
    ["Focus indicator contrast sufficient","WCAG30WD",186,[{"SC":"2.4.13","LEVEL":"AAA","LINE":1146}],["L21","L32"],"BOUND"],
    ["Focus indicator size sufficient","WCAG30WD",187,[{"SC":"2.4.13","LEVEL":"AAA","LINE":1148}],["L32"],"BOUND"],
    ["Pointer contrast sufficient","WCAG30WD",192,[{"SC":"1.4.11","LEVEL":"AA","LINE":717}],["L04"],"BOUND"],
    ["Pointer visible","WCAG30WD",195,[{"SC":"2.4.7","LEVEL":"AA","LINE":1070}],["L21"],"BOUND-MECHANISM"],
    ["Focus order meaningful","WCAG30WD",200,[{"SC":"2.4.3","LEVEL":"A","LINE":1034}],["L43"],"BOUND-MECHANISM"],
    ["Interactive element contrast sufficient","WCAG30WD",206,[{"SC":"1.4.11","LEVEL":"AA","LINE":717}],["L04"],"BOUND"],
    ["Interactive element names available","WCAG30WD",207,[{"SC":"4.1.2","LEVEL":"A","LINE":1642}],["L30","L50"],"BOUND"],
    ["Label included in programmatic name","WCAG30WD",210,[{"SC":"4.1.2","LEVEL":"A","LINE":1642}],["L47","L54"],"BOUND"],
    ["Roles, values, states, properties available","WCAG30WD",211,[{"SC":"4.1.2","LEVEL":"A","LINE":1642}],["L29","L30"],"BOUND"]
  ])),
  extra: Object.freeze(legibilityrowsfrom(["ROW","REASON"], [
    ["L14","no 3.0 family names a reflow outcome"],
    ["L15","no 3.0 family names loss of content on reflow"],
    ["L16","house convention, no criterion"],
    ["L17","house convention, no criterion"],
    ["L18","house convention, no criterion"],
    ["L19","no 3.0 family names target size"],
    ["L20","no 3.0 family names target size"],
    ["L22","no 3.0 family names focus not obscured"],
    ["L23","no 3.0 family names heading order"],
    ["L24","no 3.0 family names landmarks"],
    ["L25","no 3.0 family names list structure"],
    ["L26","no 3.0 family names table headers"],
    ["L28","no 3.0 family names page title"],
    ["L31","audit provenance, not a criterion"],
    ["L33","text alternatives are content, not presentation"],
    ["L34","grouping structure, no 3.0 family"],
    ["L35","header scope, no 3.0 family"],
    ["L36","reading order, no 3.0 family"],
    ["L37","input purpose, no 3.0 family"],
    ["L38","images of text, no 3.0 family"],
    ["L39","hover/focus content, no 3.0 family"],
    ["L40","keyboard reachability, no 3.0 family"],
    ["L41","animation duration, no 3.0 family"],
    ["L42","bypass mechanism, no 3.0 family"],
    ["L44","link purpose, no 3.0 family"],
    ["L45","heading and label text, no 3.0 family"],
    ["L46","section headings, no 3.0 family"],
    ["L48","language of parts, no 3.0 family"],
    ["L49","label association, no 3.0 family"],
    ["L51","status messages, no 3.0 family"],
    ["L52","semantic markup technique G115"],
    ["L53","table caption technique H39"],
    ["L55","list markup technique H48"],
    ["L56","tabular markup technique H51"]
  ])),
  notes: Object.freeze(legibilityrowsfrom(["NOTE","DOC","LINE","TEXT"], [
    ["wcag3.text-contrast-measure","WCAG30WD",1534,"The default visual presentation of text meets @@[contrast measure to be determined]"],
    ["wcag3.contrast-algorithm","WCAG30WD",1553,"The contrast algorithm used in WCAG 3 is yet to be determined. For this draft, the requirement assumes the algorithm will include a size/weight factor."],
    ["wcag3.blocks-of-text-values","WCAG30WD",1563,"The presentation of blocks of text can be adjusted ... to meet the @@ [values to be determined]"]
  ])),
  excluded: Object.freeze(legibilityrowsfrom(["FAMILY","LINE","REASON"], [
    ["Transcripts (prerecorded, live)",100,"content-not-presentation"],
    ["Captions (prerecorded, live)",110,"content-not-presentation"],
    ["Audio descriptions",127,"content-not-presentation"],
    ["Sign language",143,"content-not-presentation"],
    ["Text detectable / numerical metadata available",169,"no-page-property"]
  ]))
});
var LEGIBILITYROWTYPE = Object.freeze({
  FIELDS: Object.freeze(['ROW', 'ORDER', 'CONCERN', 'DOC', 'SC', 'LEVEL', 'METRIC', 'SCOPE', 'THRESHOLD', 'UNIT', 'EXEMPT', 'FIX', 'ANNOTATE', 'STATUS', 'EVIDENCE']),
  METRICS: Object.freeze(['wcag2-ratio', 'wcag2-ratio-nontext', 'spacing', 'size', 'target', 'focus', 'structure', 'semantics', 'content', 'forms', 'language', 'motion']),
  UNITS: Object.freeze(['ratio', 'boolean', 'px', 'em', 'characters', 'sequence', 'string', 'seconds']),
  LEVELS: Object.freeze(['A', 'AA', 'AAA', 'HOUSE']),
  STATUSES: Object.freeze(['VERIFIED', 'PROXY', 'HOUSE']),
  FIXES: legibilityfixnames(),
  SCOPES: legibilityscopes(),
  EXEMPTTOKENS: Object.freeze([
    'incidental', 'logotype', 'inactive', 'ua-determined', 'script-exempt', 'two-dimensional',
    'spacing-circle', 'equivalent', 'inline', 'essential', 'user-revealable', 'spec-standard',
    'decorative-role', 'positioned-reordered', 'no-known-purpose', 'native-control', 'user-initiated',
    'landmark-set', 'image-link-named', 'single-section', 'no-visible-label', 'proper-noun',
    'no-input', 'static-region', 'layout-table', 'inline-list'
  ])
});

function LEGIBILITYPARSEFAIL(reason, path, expected, received) {
  return { ok: false, value: null, error: { reason: reason, path: path, expected: expected, received: received } };
}

function LEGIBILITYPARSEROW(row, INDEX) {
  var PATH = 'rows[' + INDEX + ']';
  if (row === null || typeof row !== 'object' || Array.isArray(row)) {
    return LEGIBILITYPARSEFAIL('KIND', PATH, 'object', row === null ? 'null' : (Array.isArray(row) ? 'array' : typeof row));
  }
  var FIELDS = LEGIBILITYROWTYPE.FIELDS;
  for (var F = 0; F < FIELDS.length; F += 1) {
    var KEY = FIELDS[F];
    if (!Object.prototype.hasOwnProperty.call(row, KEY)) {
      return LEGIBILITYPARSEFAIL('MISSING', PATH + '.' + KEY, 'field', 'absent');
    }
  }
  if (typeof row.ROW !== 'string' || row.ROW.length === 0) return LEGIBILITYPARSEFAIL('KIND', PATH + '.ROW', 'non-empty string', typeof row.ROW);
  if (typeof row.ORDER !== 'number' || !isFinite(row.ORDER)) return LEGIBILITYPARSEFAIL('KIND', PATH + '.ORDER', 'finite number', typeof row.ORDER);
  if (typeof row.THRESHOLD !== 'number' || !isFinite(row.THRESHOLD)) return LEGIBILITYPARSEFAIL('KIND', PATH + '.THRESHOLD', 'finite number', typeof row.THRESHOLD);
  if (LEGIBILITYROWTYPE.METRICS.indexOf(row.METRIC) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.METRIC', LEGIBILITYROWTYPE.METRICS, String(row.METRIC));
  if (LEGIBILITYROWTYPE.UNITS.indexOf(row.UNIT) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.UNIT', LEGIBILITYROWTYPE.UNITS, String(row.UNIT));
  if (LEGIBILITYROWTYPE.SCOPES.indexOf(row.SCOPE) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.SCOPE', LEGIBILITYROWTYPE.SCOPES, String(row.SCOPE));
  if (LEGIBILITYROWTYPE.LEVELS.indexOf(row.LEVEL) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.LEVEL', LEGIBILITYROWTYPE.LEVELS, String(row.LEVEL));
  if (LEGIBILITYROWTYPE.STATUSES.indexOf(row.STATUS) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.STATUS', LEGIBILITYROWTYPE.STATUSES, String(row.STATUS));
  if (row.FIX !== null && LEGIBILITYROWTYPE.FIXES.indexOf(row.FIX) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.FIX', LEGIBILITYROWTYPE.FIXES, String(row.FIX));
  if (!Array.isArray(row.EXEMPT)) return LEGIBILITYPARSEFAIL('KIND', PATH + '.EXEMPT', 'array', typeof row.EXEMPT);
  for (var E = 0; E < row.EXEMPT.length; E += 1) {
    if (LEGIBILITYROWTYPE.EXEMPTTOKENS.indexOf(row.EXEMPT[E]) === -1) {
      return LEGIBILITYPARSEFAIL('ENUM', PATH + '.EXEMPT[' + E + ']', LEGIBILITYROWTYPE.EXEMPTTOKENS, String(row.EXEMPT[E]));
    }
  }
  if (row.STATUS === 'VERIFIED' && (typeof row.EVIDENCE !== 'string' || row.EVIDENCE.length === 0)) {
    return LEGIBILITYPARSEFAIL('KIND', PATH + '.EVIDENCE', 'non-empty string for VERIFIED', 'absent');
  }
  return { ok: true, value: row, error: null };
}

function PARSELEGIBILITYPROFILE(PROFILE) {
  if (!PROFILE || typeof PROFILE !== 'object' || !Array.isArray(PROFILE.rows)) {
    return LEGIBILITYPARSEFAIL('KIND', 'profile', 'object with rows array', PROFILE === null ? 'null' : typeof PROFILE);
  }
  for (var I = 0; I < PROFILE.rows.length; I += 1) {
    var R = LEGIBILITYPARSEROW(PROFILE.rows[I], I);
    if (R.ok !== true) return R;
  }
  return { ok: true, value: PROFILE.rows, error: null };
}

function legibilityfixnames() {
  return Object.freeze(['text-foreground', 'font-size', 'line-height', 'letter-spacing', 'word-spacing', 'paragraph-spacing', 'min-target', 'text-align', 'outline', 'component-boundary', 'underline', 'tabindex', 'accessible-name', 'presentation-table']);
}

function legibilityscopes() {
  return Object.freeze(['SELF', 'CONTEXT', 'CONTENT', 'STATE', 'PROCESS']);
}

function legibilityrow(rowid) {
  var found = null;
  LEGIBILITYPROFILE.rows.forEach(function(row) {
    if (row.ROW === rowid) found = row;
  });
  return found;
}

function legibilitylevels(profile) {
  var named = LEGIBILITYPROFILE.profiles[profile];
  if (named === undefined) return null;
  return named.levels;
}

function legibilityrows(profile) {
  var PARSE = PARSELEGIBILITYPROFILE(LEGIBILITYPROFILE);
  if (PARSE.ok !== true) {
    var PARSEERR = new Error('[LEGIBILITY] profile row ' + PARSE.error.path + ' failed parse: expected ' + String(PARSE.error.expected) + ' got ' + String(PARSE.error.received));
    PARSEERR.diagnostic = { KIND: 'legibility-profile-invalid', PATH: PARSE.error.path, REASON: PARSE.error.reason, EXPECTED: PARSE.error.expected, RECEIVED: PARSE.error.received };
    throw PARSEERR;
  }
  var levels = legibilitylevels(profile);
  if (levels === null) return [];
  var enabled = [];
  LEGIBILITYPROFILE.rows.forEach(function(row) {
    if (row.LEVEL === 'HOUSE') enabled.push(row);
    else if (levels.indexOf(row.LEVEL) !== -1) enabled.push(row);
  });
  return enabled;
}

function legibilityfamilystate(family, profile) {
  if (family.ROWS.length === 0) return 'UNCHECKED';
  var levels = legibilitylevels(profile);
  if (levels === null) return 'UNCHECKED';
  var inscope = 0;
  family.ROWS.forEach(function(rowid) {
    var row = legibilityrow(rowid);
    if (row === null) return;
    if (row.LEVEL === 'HOUSE' || levels.indexOf(row.LEVEL) !== -1) inscope = inscope + 1;
  });
  return inscope === 0 ? 'UNCHECKED' : 'CHECKED';
}

var FRAMEWORKBLOCKREGISTRY = {};

function registerframeworkblock(id, spec) {
    if (typeof id !== 'string' || id.length === 0) {
        throw new TypeError('[FRAMEWORKBLOCK] id must be a non-empty string');
    }
    if (!spec || typeof spec !== 'object') {
        throw new TypeError('[FRAMEWORKBLOCK] spec must be an object: ' + id);
    }
    if (spec.type !== 'fn') {
        throw new TypeError('[FRAMEWORKBLOCK] type must be "fn": ' + id);
    }
    if (!spec.inputs || typeof spec.inputs !== 'object') {
        throw new TypeError('[FRAMEWORKBLOCK] inputs must be an object: ' + id);
    }
    if (!spec.outputs || typeof spec.outputs !== 'object') {
        throw new TypeError('[FRAMEWORKBLOCK] outputs must be an object: ' + id);
    }
    if (spec.deps !== undefined) {
        throw new TypeError('[FRAMEWORKBLOCK] a primitive declares no deps: ' + id);
    }
    if (spec.purity !== 'pure') {
        throw new TypeError('[FRAMEWORKBLOCK] purity must be "pure": ' + id);
    }
    if (Object.prototype.hasOwnProperty.call(FRAMEWORKBLOCKREGISTRY, id)) {
        throw new Error('[FRAMEWORKBLOCK] duplicate id: ' + id);
    }
    FRAMEWORKBLOCKREGISTRY[id] = {
        id: id,
        type: spec.type,
        inputs: spec.inputs,
        outputs: spec.outputs,
        purity: spec.purity,
        meta: (spec.meta && typeof spec.meta === 'object') ? spec.meta : {},
        fn: (typeof spec.fn === 'function') ? spec.fn : null
    };
}

function frameworkblockfn(id) {
    if (!Object.prototype.hasOwnProperty.call(FRAMEWORKBLOCKREGISTRY, id)) return null;
    return FRAMEWORKBLOCKREGISTRY[id].fn;
}

function frameworkblockids() {
    var out = [];
    var keys = Object.keys(FRAMEWORKBLOCKREGISTRY);
    for (var i = 0; i < keys.length; i++) out.push(keys[i]);
    return out;
}

function yjnodekind(n) {
    if (!n || typeof n !== 'object') return 'unknown';
    if (typeof n.tag === 'string') return 'element';
    if (typeof n.text === 'string') return 'text';
    return 'unknown';
}

function yjtagof(n) {
    if (yjnodekind(n) === 'element') return n.tag;
    return '';
}

function yjattrsof(n) {
    if (yjnodekind(n) !== 'element') return {};
    if (n.attrs && typeof n.attrs === 'object' && !Array.isArray(n.attrs)) return n.attrs;
    return {};
}

function yjtextof(n) {
    if (!n || typeof n !== 'object') return '';
    if (typeof n.text === 'string') return n.text;
    if (Array.isArray(n.children)) {
        return n.children.reduce(function (acc, c) {
            return acc + yjtextof(c);
        }, '');
    }
    return '';
}

function yjsubnodes(n) {
    if (yjnodekind(n) !== 'element') return [];
    if (Array.isArray(n.children)) return n.children;
    return [];
}

registerframeworkblock('yjnodekind', {
    type: 'fn', inputs: { n: 'node' }, outputs: { kind: 'string' }, purity: 'pure' });

registerframeworkblock('yjtagof', {
    type: 'fn', inputs: { n: 'node' }, outputs: { tag: 'string' }, purity: 'pure' });

registerframeworkblock('yjattrsof', {
    type: 'fn', inputs: { n: 'node' }, outputs: { attrs: 'object' }, purity: 'pure' });

registerframeworkblock('yjtextof', {
    type: 'fn', inputs: { n: 'node' }, outputs: { text: 'string' }, purity: 'pure' });

registerframeworkblock('yjsubnodes', {
    type: 'fn', inputs: { n: 'node' }, outputs: { nodes: 'array' }, purity: 'pure' });

var YJRULEStages = Object.freeze({
    structure: 'convert',
    classification: 'classify',
    style: 'rule',
    content: 'overrides'
});

function yjrulestage(effect) {
    if (typeof effect !== 'string' || !Object.prototype.hasOwnProperty.call(YJRULEStages, effect)) {
        throw new Error('[RULE] unknown effect: ' + String(effect));
    }
    return YJRULEStages[effect];
}

function yjtruletagalias(tag) {
    var t = String(tag || '');
    if (t === 'dl' || t === 'dt' || t === 'dd') return 'pairs';
    if (t === 'td' || t === 'th' || t === 'tr' || t === 'table') return 'table';
    if (t === 'ul' || t === 'ol' || t === 'li') return 'list';
    if (t === 'h1' || t === 'h2' || t === 'h3' || t === 'h4' || t === 'h5' || t === 'h6') return 'heading';
    return '';
}

function yjtrulecheck(spec, index) {
    var at = '[RULE] rule ' + String(index);
    if (!spec || typeof spec !== 'object' || Array.isArray(spec)) throw new Error(at + ' is not an object');
    if (typeof spec.effect !== 'string') throw new Error(at + ' declares no effect');
    yjrulestage(spec.effect);
    if (spec.category && spec.when) throw new Error(at + ' declares both category and when');
    if (!spec.category && !spec.when) throw new Error(at + ' declares neither category nor when');
    if (typeof spec.tag === 'string' && spec.tag.length > 0 && yjtruletagalias(spec.tag) === '') {
        throw new Error(at + ' carries tag:' + spec.tag + ' which resolves to no kind');
    }
    if (spec.effect === 'structure' && (spec.style || spec.stylefn)) {
        throw new Error(at + ' is structure but carries a style effect');
    }
    if (spec.effect === 'style' && (spec.do || spec.transform)) {
        throw new Error(at + ' is style but carries a structural transform');
    }
    if (spec.when) yjtrulecheckwhen(spec.when, at);
    return true;
}

var YJPREDICATES = Object.freeze({
    hasrole: function (node) { return !!(node && node.attrs && typeof node.attrs['data-role'] === 'string' && node.attrs['data-role'].length > 0); },
    hasclass: function (node) { return !!(node && node.attrs && typeof node.attrs['class'] === 'string' && node.attrs['class'].length > 0); },
    isempty: function (node) { return !node || !Array.isArray(node.children) || node.children.length === 0; },
    istext: function (node) { return !!(node && typeof node.text === 'string'); },
    iselement: function (node) { return !!(node && typeof node.tag === 'string'); }
});

function yjtpredicate(name) {
    if (!Object.prototype.hasOwnProperty.call(YJPREDICATES, name)) {
        throw new Error('[RULE] unknown predicate: ' + String(name));
    }
    return YJPREDICATES[name];
}

function yjtrulecheckwhen(when, at) {
    if (!when || typeof when !== 'object' || Array.isArray(when)) throw new Error(at + ' when must be an object');
    var keys = Object.keys(when);
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var val = when[key];
        if (typeof val === 'function') throw new Error(at + ' when.' + key + ' is an anonymous predicate');
        if (key === 'pred') {
            if (typeof val !== 'string') throw new Error(at + ' when.pred must name a predicate');
            yjtpredicate(val);
        }
    }
    return true;
}

function yjtruletable(rules) {
    var list = Array.isArray(rules) ? rules : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
        yjtrulecheck(list[i], i);
        var src = list[i];
        out.push(Object.freeze({
            effect: src.effect,
            stage: yjrulestage(src.effect),
            category: src.category || null,
            when: src.when || null,
            tag: (typeof src.tag === 'string') ? src.tag : '',
            kind: (typeof src.tag === 'string' && src.tag.length > 0) ? yjtruletagalias(src.tag) : '',
            style: src.style || null,
            stylefn: src.stylefn || null,
            do: src.do || src.transform || null,
            state: src.state || null,
            note: (typeof src.note === 'string') ? src.note : ''
        }));
    }
    return Object.freeze(out);
}

registerframeworkblock('rule.validate', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification' },
    inputs: { rules: 'rule-table' },
    outputs: { rules: 'rule-table' },
    fn: function (input) { return { rules: yjtruletable(input.rules) }; }
});
