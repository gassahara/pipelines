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

function GETDYNAMICMESSAGETYPES() {
  return DYNAMICMESSAGETYPESREF.current;
}
function GETMESSAGETYPE(NAME) {
  if (typeof NAME !== 'string' || NAME.length === 0) return null;
  var VALUES = MESSAGETYPEVALUESREF.current;
  if (!Object.prototype.hasOwnProperty.call(VALUES, NAME)) return null;
  return VALUES[NAME];
}

function GETTYPESTRUCTURE(NAME) {
  var V = GETMESSAGETYPE(NAME);
  if (V === null) return null;
  return V.structure();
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

function UNREGISTERMESSAGETYPE(TYPE) {
  if (typeof TYPE !== 'string' || TYPE.length === 0) return false;
  var VALUES = MESSAGETYPEVALUESREF.current;
  var REMOVED = false;
  if (Object.prototype.hasOwnProperty.call(VALUES, TYPE)) {
    var NEXTVALUES = {};
    Object.keys(VALUES).forEach(function (K) {
      if (K !== TYPE) NEXTVALUES[K] = VALUES[K];
    });
    MESSAGETYPEVALUESREF.current = NEXTVALUES;
    REMOVED = true;
  }
  var CURRENT = DYNAMICMESSAGETYPESREF.current;
  if (CURRENT[TYPE] !== undefined) {
    var NEXT = {};
    Object.keys(CURRENT).forEach(function (K) {
      if (K !== TYPE) NEXT[K] = CURRENT[K];
    });
    DYNAMICMESSAGETYPESREF.current = Object.freeze(NEXT);
    REMOVED = true;
  }
  return REMOVED;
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
