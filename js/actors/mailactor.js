var STORETYPE = messagetype('STORE', {
  KEY: stringtype(),
  VALUE: anytype()
});
var RESTORETYPE = messagetype('RESTORE', {
  KEY: stringtype()
});
var LISTTYPE = messagetype('LIST', {});
var DELETETYPE = messagetype('DELETE', {
  KEY: stringtype()
});
var DBRESULTTYPE = messagetype('DBRESULT', {});

REGISTERMESSAGETYPE(STORETYPE);
REGISTERMESSAGETYPE(RESTORETYPE);
REGISTERMESSAGETYPE(LISTTYPE);
REGISTERMESSAGETYPE(DELETETYPE);
REGISTERMESSAGETYPE(DBRESULTTYPE);

REGISTERRESPONSETYPE('DBRESULT');












var DBTAGCOUNTER = 0;

function GENERATEDBTAG() {
  DBTAGCOUNTER = DBTAGCOUNTER + 1;
  return 'DBTAG' + Date.now() + DBTAGCOUNTER;
}

function SENDDBINSTRUCTION(TYPE, PAYLOAD, RESPONSESPEC) {
  var MESSAGE = {
    TYPE: TYPE,
    TAG: GENERATEDBTAG(),
    SENDER: 'DBACTOR',
    WAITMODE: 'promise'
  };
  if (RESPONSESPEC !== undefined) MESSAGE.RESPONSESPEC = RESPONSESPEC;
  if (PAYLOAD && typeof PAYLOAD === 'object') {
    Object.keys(PAYLOAD).forEach(function (KEY) { MESSAGE[KEY] = PAYLOAD[KEY]; });
  }
  var CURRENTENV = GETACTORSTATE('WORLDMAPACTOR') || {};
  var RESULT = DBBEHAVIOR(CURRENTENV, MESSAGE);
  if (RESULT && typeof RESULT === 'object') {
    if (RESULT.ENV !== undefined) SETACTORSTATE('WORLDMAPACTOR', RESULT.ENV);
    if (RESULT.RESPONSE !== undefined) return Promise.resolve(RESULT.RESPONSE);
  }
  return Promise.resolve(RESULT);
}

var DBVERBOSITYCONSTANTS = createverbosityconstants();
var DBSTATE = { level: DBVERBOSITYCONSTANTS.DEBUG };

var ROOTKEY = 'FRAMEWORKDBACTORMAP';
var MAXKEYS = 200;
var MAXENTRYBYTES = 6 * 1024 * 1024;

function GETSTORAGE() {
  try {
    var STORAGE = typeof localStorage !== 'undefined' ? localStorage :
      (typeof globalThis !== 'undefined' ? globalThis.localStorage : null);
    if (STORAGE && typeof STORAGE.getItem === 'function' && typeof STORAGE.setItem === 'function') return STORAGE;
  } catch (E) {}
  return null;
}

function ENSUREDBSLICE(ENV) {
  return ENSUREENVSLICE(ENV, 'db', function() { return { STORE: {} }; });
}

function SERIALIZEFORPERSISTENCE(VALUE, SEEN, REFMAP) {
  if (SEEN === undefined) SEEN = [];
  if (REFMAP === undefined) REFMAP = [];
  if (VALUE === null) return null;
  var T = typeof VALUE;
  if (T === 'string' || T === 'boolean') return VALUE;
  if (T === 'number') return (isNaN(VALUE) || !isFinite(VALUE)) ? String(VALUE) : VALUE;
  if (T === 'undefined') return { TYPEMARKER: 'undefined' };
  if (T === 'function') return { TYPEMARKER: 'function', SOURCE: VALUE.toString() };
  if (typeof HTMLElement !== 'undefined' && VALUE instanceof HTMLElement) return { TYPEMARKER: 'dom', TAG: VALUE.tagName, ID: VALUE.id || null };
  if (typeof Node !== 'undefined' && VALUE instanceof Node) return { TYPEMARKER: 'node', NODENAME: VALUE.nodeName };
  if (typeof EventTarget !== 'undefined' && VALUE instanceof EventTarget) return { TYPEMARKER: 'eventtarget' };
  if (VALUE instanceof Date) return { TYPEMARKER: 'date', ISO: VALUE.toISOString() };
  if (Object.prototype.toString.call(VALUE) === '[object RegExp]') return { TYPEMARKER: 'regexp', SOURCE: VALUE.source, FLAGS: VALUE.flags || '' };
  if (VALUE instanceof Error) return { TYPEMARKER: 'error', NAME: VALUE.name, MESSAGE: VALUE.message, STACK: VALUE.stack };
  if (typeof Map !== 'undefined' && VALUE instanceof Map) {
    var MAPOBJ = { TYPEMARKER: 'map', ENTRIES: [] };
    VALUE.forEach(function(VAL, KEY) { MAPOBJ.ENTRIES.push([SERIALIZEFORPERSISTENCE(KEY, SEEN, REFMAP), SERIALIZEFORPERSISTENCE(VAL, SEEN, REFMAP)]); });
    return MAPOBJ;
  }
  if (typeof Set !== 'undefined' && VALUE instanceof Set) {
    var SETARR = [];
    VALUE.forEach(function(ITEM) { SETARR.push(SERIALIZEFORPERSISTENCE(ITEM, SEEN, REFMAP)); });
    return { TYPEMARKER: 'set', VALUES: SETARR };
  }
  if (typeof VALUE === 'object') {
    var REFINDEX = REFMAP.indexOf(VALUE);
    if (REFINDEX !== -1) return { TYPEMARKER: 'ref', REFINDEX: REFINDEX };
    if (SEEN.indexOf(VALUE) !== -1) return { TYPEMARKER: 'circular' };
    REFMAP.push(VALUE);
    SEEN.push(VALUE);
    var RESULT;
    if (Array.isArray(VALUE)) RESULT = VALUE.map(function(ITEM) { return SERIALIZEFORPERSISTENCE(ITEM, SEEN, REFMAP); });
    else {
      RESULT = {};
      Object.keys(VALUE).forEach(function(KEY) { RESULT[KEY] = SERIALIZEFORPERSISTENCE(VALUE[KEY], SEEN, REFMAP); });
    }
    SEEN.pop();
    return RESULT;
  }
  return VALUE;
}

function PERSISTATTEMPT(STORE, ROOT, STORAGE) {
  try { STORAGE.setItem(ROOTKEY, JSON.stringify(SERIALIZEFORPERSISTENCE(ROOT))); return true; }
  catch (ERR) { logwarn(DBSTATE, '[DBACTOR]', 'PERSIST FAILED:', ERR && ERR.message ? ERR.message : String(ERR)); return false; }
}

function PERSIST(STORE) {
  var ROOT = { NAMESPACE: 'FRAMEWORKDBACTORV1', UPDATEDAT: Date.now(), KEYS: STORE };
  var STORAGE = GETSTORAGE();
  if (!STORAGE) return false;
  return PERSISTATTEMPT(STORE, ROOT, STORAGE);
}



function DNAREPLACER(KEY, VALUE) { if (typeof VALUE === 'function') return { SERIALIZEDFUNCTION: true, SOURCE: VALUE.toString() }; return VALUE; }

function DNAREVIVER(KEY, VALUE) {
  if (VALUE && typeof VALUE === 'object' && VALUE.SERIALIZEDFUNCTION === true) {
    try {
      if (VALUE.DEPS) {
        var DEPS = VALUE.DEPS;
        var REVIVED = new Function('return (' + VALUE.SOURCE + ')')();
        return function() { var ARGS = Array.prototype.slice.call(arguments); return REVIVED.apply(null, ARGS.concat([DEPS])); };
      }
      return new Function('return (' + VALUE.SOURCE + ')')();
    } catch (ERR) { return function() { throw new Error('revived function failed'); }; }
  }
  return VALUE;
}




var PAIRSTORE = {};
var PAIRCOUNTER = 0;

function PAIRIDENTITY(KEY, VALUE) {
  var NORMALIZED;
  if (typeof VALUE === 'function') NORMALIZED = 'function:' + VALUE.toString();
  else if (typeof VALUE === 'object' && VALUE !== null) {
    try { NORMALIZED = 'json:' + JSON.stringify(VALUE); }
    catch (E) { NORMALIZED = 'object:' + (VALUE.constructor && VALUE.constructor.name ? VALUE.constructor.name : 'Object'); }
  } else NORMALIZED = typeof VALUE + ':' + String(VALUE);
  return KEY + '\u0000' + NORMALIZED;
}

function STOREPAIR(KEY, VALUE) {
  var IDENTITY = PAIRIDENTITY(KEY, VALUE);
  var REFID = PAIRSTORE[IDENTITY];
  if (!REFID) {
    PAIRCOUNTER += 1;
    REFID = 'PAIR' + PAIRCOUNTER;
    PAIRSTORE[IDENTITY] = REFID;
    PAIRSTORE['REF:' + REFID] = { KEY: KEY, VALUE: VALUE };
  }
  return REFID;
}

function CONSOLIDATEGRAPH(NODE) {
  if (NODE === null || NODE === undefined) return NODE;
  if (typeof NODE === 'object') {
    if (NODE.PAIRREFERENCE) return NODE;
    if (Array.isArray(NODE)) return NODE.map(CONSOLIDATEGRAPH);
    if (NODE.BRIEFCASE && typeof NODE.BRIEFCASE === 'object') {
      var BRIEFCASE = NODE.BRIEFCASE;
      Object.keys(BRIEFCASE).forEach(function(KEY) { var REFID = STOREPAIR(KEY, BRIEFCASE[KEY]); BRIEFCASE[KEY] = { PAIRREFERENCE: REFID }; });
    }
    if (NODE.ELEMENT === 'BLOCK') {
      Object.keys(NODE).forEach(function(KEY) { if (KEY === 'ELEMENTS') return; var REFID = STOREPAIR(KEY, NODE[KEY]); NODE[KEY] = { PAIRREFERENCE: REFID }; });
      return NODE;
    }
    Object.keys(NODE).forEach(function(KEY) { NODE[KEY] = CONSOLIDATEGRAPH(NODE[KEY]); });
    return NODE;
  }
  return NODE;
}

function RESTOREGRAPH(NODE) {
  if (NODE === null || NODE === undefined) return NODE;
  if (typeof NODE === 'object') {
    var REFID = NODE.PAIRREFERENCE;
    if (REFID) { var ENTRY = PAIRSTORE['REF:' + REFID]; return ENTRY ? ENTRY.VALUE : undefined; }
    if (Array.isArray(NODE)) return NODE.map(RESTOREGRAPH);
    Object.keys(NODE).forEach(function(KEY) { NODE[KEY] = RESTOREGRAPH(NODE[KEY]); });
    return NODE;
  }
  return NODE;
}

function DBBEHAVIORSTORE(ENV, MESSAGE) {
  logdebug(ENV, '[DBACTOR]', 'ACTION STORE KEY:', MESSAGE.KEY);
  var NEXTENV = ENSUREDBSLICE(ENV);
  var STORE = NEXTENV.db.STORE;

  try {
    var SERIALIZED = JSON.stringify(SERIALIZEFORPERSISTENCE(MESSAGE.VALUE));
    if (SERIALIZED.length > MAXENTRYBYTES) {
      return { ENV: NEXTENV, RESPONSE: { ERROR: 'value too large' } };
    }
  } catch (E) {
    return { ENV: NEXTENV, RESPONSE: { ERROR: E.message || String(E) } };
  }
  var KEYS = Object.keys(STORE);
  if (KEYS.length >= MAXKEYS && !STORE[MESSAGE.KEY]) {
    var OLDEST = KEYS[0];
    if (OLDEST) delete STORE[OLDEST];
  }
  STORE[MESSAGE.KEY] = MESSAGE.VALUE;
  var PERSISTED = PERSIST(STORE);
  return { ENV: NEXTENV, RESPONSE: PERSISTED ? { RESULT: true } : { ERROR: 'persist failed' } };
}

function DBBEHAVIORRESTORE(ENV, MESSAGE) {
  var NEXTENV = ENSUREDBSLICE(ENV);
  var STORE = NEXTENV.db.STORE;
  var RESTOREDVALUE = STORE[MESSAGE.KEY] !== undefined ? STORE[MESSAGE.KEY] : null;
  return { ENV: NEXTENV, RESPONSE: { RESULT: RESTOREDVALUE } };
}





function DBBEHAVIORLIST(ENV, MESSAGE) {
  var NEXTENV = ENSUREDBSLICE(ENV);
  var STORE = NEXTENV.db.STORE;
  var ALLKEYS = Object.keys(STORE);
  var PREFIX = MESSAGE.PREFIX;
  var RESULT = (typeof PREFIX === 'string' && PREFIX.length > 0)
    ? ALLKEYS.filter(function (K) { return K.indexOf(PREFIX) === 0; })
    : ALLKEYS;
  return { ENV: NEXTENV, RESPONSE: { RESULT: RESULT } };
}

function DBBEHAVIORDELETE(ENV, MESSAGE) {
  var NEXTENV = ENSUREDBSLICE(ENV);
  var STORE = NEXTENV.db.STORE;
  delete STORE[MESSAGE.KEY];
  var PERSISTEDDEL = PERSIST(STORE);
  return { ENV: NEXTENV, RESPONSE: PERSISTEDDEL ? { RESULT: true } : { ERROR: 'persist failed' } };
}

function DBBEHAVIORDEFAULT(ENV, MESSAGE) {
  logwarn(ENV, '[DBACTOR]', 'UNKNOWN ACTION:', MESSAGE.TYPE);
  return { ENV: ENV, RESPONSE: { ERROR: '[DBACTOR] unknown message type' } };
}






function DBBEHAVIORDISPATCH(ENV, MESSAGE) {
  switch (MESSAGE.TYPE) {
    case 'STORE':   return DBBEHAVIORSTORE(ENV, MESSAGE);
    case 'RESTORE': return DBBEHAVIORRESTORE(ENV, MESSAGE);
    case 'LIST':    return DBBEHAVIORLIST(ENV, MESSAGE);
    case 'DELETE':  return DBBEHAVIORDELETE(ENV, MESSAGE);
    default:        return DBBEHAVIORDEFAULT(ENV, MESSAGE);
  }
}

function DBBEHAVIOR(ENV, MESSAGE) {
  logdebug(ENV, '[DBACTOR]', 'BEHAVIOR HANDLING ACTION:', MESSAGE.TYPE);
  return DBBEHAVIORDISPATCH(ENV, MESSAGE);
}

REGISTERDISPATCH('DBACTOR', DBBEHAVIOR);





function makedbverb(verb, buildpayload, fallback) {
  return function(KEY, VALUE) {
    return SENDDBINSTRUCTION(verb, buildpayload(KEY, VALUE), { responsetype: 'DBRESULT' })
      .then(function(RESPONSE) { return RESPONSE && RESPONSE.RESULT !== undefined ? RESPONSE.RESULT : fallback; });
  };
}

var DBSTORESEND = makedbverb('STORE', function(KEY, VALUE) { return { KEY: KEY, VALUE: VALUE }; }, undefined);
var DBRESTORESEND = makedbverb('RESTORE', function(KEY) { return { KEY: KEY }; }, undefined);
var DBLISTSEND = makedbverb('LIST', function() { return {}; }, undefined);
var DBLISTPREFIXSEND = makedbverb('LIST', function(PREFIX) { return { PREFIX: PREFIX }; }, []);
var DBDELETESEND = makedbverb('DELETE', function(KEY) { return { KEY: KEY }; }, undefined);

function DBSTORE(KEY, VALUE) { return DBSTORESEND(KEY, VALUE); }
function DBRESTORE(KEY) { return DBRESTORESEND(KEY); }
function DBLIST() { return DBLISTSEND(); }
function DBLISTPREFIX(PREFIX) { return DBLISTPREFIXSEND(PREFIX); }
function DBDELETE(KEY) { return DBDELETESEND(KEY); }












function STARTDBACTOR(OPTIONS) {
  if (OPTIONS !== undefined) {
    var LVL = verbositylevel(OPTIONS);
    if (LVL !== undefined) { var ENV = GETACTORSTATE('WORLDMAPACTOR'); if (ENV) ENV.VERBOSITY = LVL; }
  }
  return {
    GETSTATE: function() { return GETACTORSTATE('WORLDMAPACTOR'); },
    DISPATCH: function(MESSAGE) { return DISPATCHTOACTOR('DBACTOR', DBBEHAVIOR, MESSAGE); },
    SUBMIT: SUBMIT, EXPECT: EXPECT, GETACTIONRESULT: GETACTIONRESULT
  };
}
var MAILVERBOSITYCONSTANTS = createverbosityconstants();
var MAILSTATE = { level: MAILVERBOSITYCONSTANTS.DEBUG };

var PINGTYPE = messagetype('PING', {
  SENDER: optionaltype(stringtype()),
  TAG: optionaltype(stringtype())
});
var RESPONSETYPE = messagetype('RESPONSE', {});
var SENDTYPE = messagetype('SEND', {
  RECIPIENT: stringtype(),
  MESSAGE: objecttype()
});
var ACKTYPE = messagetype('ACK', {
  RECIPIENT: stringtype(),
  IDS: arraytype()
});

REGISTERMESSAGETYPE(RESPONSETYPE);
REGISTERMESSAGETYPE(SENDTYPE);
REGISTERMESSAGETYPE(ACKTYPE);

REGISTERRESPONSETYPE('RESPONSE');
var MAILACTORVOCABULARY = {};

var MAILACTORENVELOPEKEYS = MESSAGEENVELOPEKEYS;

// Is TYPE bound to ACTORNAME in the single vocabulary? Used by senders as a cheap,
// strongly typed pre-flight check instead of a hand-maintained name table.
function ACTORTYPEBOUND(ACTORNAME, TYPE) {
  if (typeof MAILACTORVOCABULARY === 'undefined' || !MAILACTORVOCABULARY) return false;
  var ENTRY = MAILACTORVOCABULARY[ACTORNAME];
  return !!(ENTRY && Object.prototype.hasOwnProperty.call(ENTRY, TYPE));
}

// The actor that owns TYPE, derived from the vocabulary. Returns null when the type is
// unbound or bound to more than one actor (control messages such as PING).
function ACTORFORTYPE(TYPE) {
  if (typeof MAILACTORVOCABULARY === 'undefined' || !MAILACTORVOCABULARY) return null;
  var ACTORS = Object.keys(MAILACTORVOCABULARY);
  var FOUND = null;
  for (var I = 0; I < ACTORS.length; I += 1) {
    var ENTRY = MAILACTORVOCABULARY[ACTORS[I]];
    if (ENTRY && Object.prototype.hasOwnProperty.call(ENTRY, TYPE)) {
      if (FOUND !== null && FOUND !== ACTORS[I]) return null;
      FOUND = ACTORS[I];
    }
  }
  return FOUND;
}

function MAILACTORINTERFACES(ACTORNAME) {
  var ENTRY = MAILACTORVOCABULARY[ACTORNAME] || {};
  var MAP = {};
  Object.keys(ENTRY).forEach(function (TYPE) {
    var TYPEVALUE = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
    MAP[TYPE] = (TYPEVALUE && TYPEVALUE.iface) ? TYPEVALUE.iface : {};
  });
  return MAP;
}

function MAILACTORRESOLVETYPE(ACTORNAME, TYPE) {
  if (typeof TYPE !== 'string' || TYPE.length === 0) return null;
  var ENTRY = MAILACTORVOCABULARY[ACTORNAME];
  if (ENTRY && ENTRY[TYPE] && ENTRY[TYPE].type) return ENTRY[TYPE].type;
  if (typeof GETMESSAGETYPE === 'function') return GETMESSAGETYPE(TYPE);
  return null;
}

function MAILACTORVALIDATE(ACTORNAME, MESSAGE) {
  var RESULT = {
    valid: false, error: null, type: null, recipient: ACTORNAME, reason: null,
    received: [], missing: [], undeclared: [], replyonly: [],
    expected: null, path: null, expectedkind: null
  };
  if (!MESSAGE || typeof MESSAGE !== 'object') {
    RESULT.reason = 'NOT_AN_OBJECT';
    RESULT.error = 'message must be a non-null object';
    return RESULT;
  }
  var TYPE = MESSAGE.TYPE || MESSAGE.type;
  if (!TYPE || typeof TYPE !== 'string') {
    RESULT.reason = 'MISSING_TYPE';
    RESULT.type = String(TYPE);
    RESULT.error = 'message type must be a string, got: ' + typeof TYPE;
    return RESULT;
  }
  RESULT.type = TYPE;
  var TYPEVALUE = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
  if (!TYPEVALUE) {
    RESULT.reason = 'UNKNOWN_TYPE';
    RESULT.error = 'unknown message type: ' + TYPE;
    return RESULT;
  }
  RESULT.expected = typeof TYPEVALUE.structure === 'function' ? TYPEVALUE.structure() : null;
  var KEYS = Object.keys(MESSAGE);
  for (var I = 0; I < KEYS.length; I += 1) {
    var K = KEYS[I];
    if (MAILACTORENVELOPEKEYS[K] === true) continue;
    if (MESSAGE[K] === undefined) continue;
    RESULT.received.push(K);
    var SPEC = TYPEVALUE.iface[K];
    if (SPEC === undefined) RESULT.undeclared.push(K);
    else if (SPEC.replyonly === true) RESULT.replyonly.push(K);
  }
  if (RESULT.undeclared.length > 0) {
    RESULT.reason = 'UNDECLARED';
    RESULT.error = 'undeclared fields: ' + RESULT.undeclared.join(', ');
    return RESULT;
  }
  if (RESULT.replyonly.length > 0) {
    RESULT.reason = 'REPLY_ONLY';
    RESULT.error = 'reply-only fields: ' + RESULT.replyonly.join(', ');
    return RESULT;
  }
  var PARSED = MAILPARSE(TYPEVALUE, MESSAGE);
  if (PARSED.ok !== true) {
    RESULT.reason = PARSED.error.reason;
    RESULT.path = PARSED.error.path;
    RESULT.expectedkind = PARSED.error.expected;
    if (PARSED.error.reason === 'MISSING') {
      RESULT.missing = [PARSED.error.path];
      RESULT.error = 'missing required field ' + PARSED.error.path;
    } else if (PARSED.error.reason === 'KIND') {
      RESULT.error = 'field ' + PARSED.error.path + ' expected ' + PARSED.error.expected + ' got ' + PARSED.error.received;
    } else if (PARSED.error.reason === 'REPLY_ONLY') {
      RESULT.replyonly = [PARSED.error.path];
      RESULT.error = 'reply-only fields: ' + PARSED.error.path;
    } else if (PARSED.error.reason === 'UNDECLARED') {
      RESULT.undeclared = [PARSED.error.path];
      RESULT.error = 'undeclared fields: ' + PARSED.error.path;
    } else {
      RESULT.error = PARSED.error.reason;
    }
    return RESULT;
  }
  RESULT.valid = true;
  RESULT.error = null;
  return RESULT;
}

function MAILACTORBUILD(ACTORNAME, TYPEARG, PAYLOAD) {
  var TYPE;
  if (typeof TYPEARG === 'function' && typeof TYPEARG.typename === 'string' && TYPEARG.typename.length > 0) {
    TYPE = TYPEARG.typename;
  } else if (typeof TYPEARG === 'string' && TYPEARG.length > 0) {
    if (typeof MESSAGETYPEEXISTS === 'function' && MESSAGETYPEEXISTS(TYPEARG) !== true) {
      throw new Error('[SENDINSTRUCTION] unknown message type: ' + TYPEARG);
    }
    TYPE = TYPEARG;
  } else {
    throw new Error('[SENDINSTRUCTION] TYPE must be a type value or a non-empty string');
  }
  var TYPEVALUE = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
  if (!TYPEVALUE && typeof TYPEARG === 'function') TYPEVALUE = TYPEARG;
  if (!TYPEVALUE && typeof GETMESSAGETYPE === 'function') TYPEVALUE = GETMESSAGETYPE(TYPE);
  var OUT = {};
  if (TYPEVALUE && TYPEVALUE.iface) {
    var PROJECTED = TYPEVALUE.project(PAYLOAD && typeof PAYLOAD === 'object' ? PAYLOAD : {});
    var PKEYS = Object.keys(PROJECTED);
    for (var I = 0; I < PKEYS.length; I += 1) {
      var PK = PKEYS[I];
      if (MAILACTORENVELOPEKEYS[PK] === true) continue;
      OUT[PK] = PROJECTED[PK];
    }
  } else if (PAYLOAD && typeof PAYLOAD === 'object') {
    var AKEYS = Object.keys(PAYLOAD);
    for (var J = 0; J < AKEYS.length; J += 1) {
      var AK = AKEYS[J];
      if (MAILACTORENVELOPEKEYS[AK] === true) continue;
      OUT[AK] = PAYLOAD[AK];
    }
  }
  return { TYPE: TYPE, PAYLOAD: OUT };
}

// SINGLE REGISTRATION PATH.
//   handler function -> the actor consumes the type itself (request)
//   handler null     -> the type is a broadcast: consumed by subscription fan-out
// One call registers the type globally AND binds it to the actor AND, for broadcasts,
// marks it as a broadcast type. Nothing else needs a second registration.
function REGISTERACTORMESSAGE(ACTORNAME, TYPEVALUE, HANDLERFN) {
  if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
    throw new Error('[REGISTERACTORMESSAGE] ACTORNAME must be a non-empty string');
  }
  if (typeof TYPEVALUE !== 'function' || typeof TYPEVALUE.typename !== 'string' || TYPEVALUE.typename.length === 0) {
    throw new Error('[REGISTERACTORMESSAGE] TYPEVALUE must be a type value produced by messagetype');
  }
  if (HANDLERFN !== null && HANDLERFN !== undefined && typeof HANDLERFN !== 'function') {
    throw new Error('[REGISTERACTORMESSAGE] handler for ' + TYPEVALUE.typename + ' must be a function or null');
  }
  REGISTERMESSAGETYPE(TYPEVALUE);
  if (HANDLERFN === null || HANDLERFN === undefined) REGISTERBROADCASTTYPE(TYPEVALUE.typename);
  var ENTRY = MAILACTORVOCABULARY[ACTORNAME];
  if (!ENTRY) {
    ENTRY = {};
    MAILACTORVOCABULARY[ACTORNAME] = ENTRY;
  }
  ENTRY[TYPEVALUE.typename] = { type: TYPEVALUE, handler: HANDLERFN || null };
  return ENTRY[TYPEVALUE.typename];
}

function RESOLVEHANDLER(ACTORNAME, TYPE) {
  var ENTRY = MAILACTORVOCABULARY[ACTORNAME];
  if (ENTRY && ENTRY[TYPE] && typeof ENTRY[TYPE].handler === 'function') {
    return ENTRY[TYPE].handler;
  }
  return null;
}

function EXTRACTPAYLOAD(ACTORNAME, TYPE, MESSAGE) {
  var TYPEVALUE = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
  if (!TYPEVALUE) return {};
  var PROJECTED = TYPEVALUE.project(MESSAGE);
  Object.keys(MAILACTORENVELOPEKEYS).forEach(function (K) {
    if (MAILACTORENVELOPEKEYS[K] === true && Object.prototype.hasOwnProperty.call(PROJECTED, K)) {
      delete PROJECTED[K];
    }
  });
  return PROJECTED;
}

function INVOKEHANDLER(ACTORNAME, ENV, MESSAGE) {
  if (!MESSAGE || typeof MESSAGE !== 'object') {
    return { matched: false, result: undefined };
  }
  var TYPE = MESSAGE.TYPE;
  if (typeof TYPE !== 'string' || TYPE.length === 0) {
    return { matched: false, result: undefined };
  }
  var HANDLER = RESOLVEHANDLER(ACTORNAME, TYPE);
  if (typeof HANDLER !== 'function') {
    return { matched: false, result: undefined };
  }
  var TYPEVALUE = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
  var EXTRACTED = EXTRACTPAYLOAD(ACTORNAME, TYPE, MESSAGE);
  var PARSED = TYPEVALUE ? MAILPARSE(TYPEVALUE, EXTRACTED) : { ok: true, value: EXTRACTED, error: null };
  if (PARSED.ok !== true) {
    return {
      matched: true,
      result: { RESPONSE: { ERROR: 'message parse failed', DIAGNOSTIC: PARSED.error } },
      parsefailed: true
    };
  }
  var OUT = { matched: true, result: HANDLER(ENV, PARSED.value) };
  if (typeof DISPATCHAFTERHOOKS === 'function') {
    try { DISPATCHAFTERHOOKS(ACTORNAME, ENV, MESSAGE, OUT); } catch (E) { }
  }
  return OUT;
}










var EXPECTATIONS = {};





var BROADCASTTYPESREF = { current: Object.freeze({}) };

function GETBROADCASTTYPES() {
  return BROADCASTTYPESREF.current;
}

function REGISTERBROADCASTTYPE(TYPE) {
  if (typeof TYPE !== 'string' || TYPE.length === 0) {
    throw new Error('[REGISTERBROADCASTTYPE] TYPE must be a non-empty string');
  }
  var CURRENT = BROADCASTTYPESREF.current;
  if (CURRENT[TYPE] !== undefined) return TYPE;
  var NEXT = {};
  copykeys(CURRENT, NEXT);
  NEXT[TYPE] = true;
  BROADCASTTYPESREF.current = Object.freeze(NEXT);
  return TYPE;
}

var MAILBOXEXEMPTREF = { current: Object.freeze({}) };

function REGISTERMAILBOXEXEMPT(RECIPIENT) {
  if (typeof RECIPIENT !== 'string' || RECIPIENT.length === 0) {
    throw new Error('[REGISTERMAILBOXEXEMPT] RECIPIENT must be a non-empty string');
  }
  var CURRENT = MAILBOXEXEMPTREF.current;
  if (CURRENT[RECIPIENT] !== undefined) return RECIPIENT;
  var NEXT = {};
  copykeys(CURRENT, NEXT);
  NEXT[RECIPIENT] = true;
  MAILBOXEXEMPTREF.current = Object.freeze(NEXT);
  return RECIPIENT;
}

REGISTERMAILBOXEXEMPT('BROADCAST');














function CREATEEXPECTATION(TAG, RECIPIENT, SENDER, TYPE, CONTEXT, RESPONSESPEC) {
  if (EXPECTATIONS[TAG] && EXPECTATIONS[TAG].STATUS === 'PENDING') {
    return EXPECTATIONS[TAG];
  }
  var EXPECTATION = {
    TAG: TAG,
    RECIPIENT: RECIPIENT,
    SENDER: SENDER || 'system',
    TYPE: TYPE,
    CONTEXT: CONTEXT,
    RESPONSESPEC: RESPONSESPEC,
    STATUS: 'PENDING',
    CREATEDAT: Date.now(),
    RESOLVEDAT: null,
    ERROR: null,
    READ: 'UNREAD',
    RESOLVERS: [],
    REJECTERS: [],
    TIMEOUTID: null
  };
  EXPECTATIONS[TAG] = EXPECTATION;
  EXPECTATION.TIMEOUTID = setTimeout(function() {
    if (EXPECTATIONS[TAG] && (EXPECTATIONS[TAG].STATUS === 'PENDING')) {
      REJECTEXPECTATION(TAG, { MESSAGE: 'Response timeout for tag ' + TAG });
    }
  }, mailboxresolve('expectationtimeout'));
  return EXPECTATION;
}

function ARMEXPECTATIONRESOLVER(TAG, ONRESOLVE, ONREJECT) {
  var EXPECTATION = EXPECTATIONS[TAG];
  if (EXPECTATION && EXPECTATION.STATUS === 'PENDING') {
    if (typeof ONRESOLVE === 'function') EXPECTATION.RESOLVERS.push(ONRESOLVE);
    if (typeof ONREJECT === 'function') EXPECTATION.REJECTERS.push(ONREJECT);
    return true;
  }
  return false;
}

function RESOLVEEXPECTATION(TAG, ENVELOPE) {
  var EXP = EXPECTATIONS[TAG];
  if (!EXP) return;
  EXP.STATUS = 'RESOLVED';
  EXP.RESOLVEDAT = Date.now();
  EXP.READ = 'READ';
  if (EXP.TIMEOUTID) {
    clearTimeout(EXP.TIMEOUTID);
    EXP.TIMEOUTID = null;
  }
  delete EXPECTATIONS[TAG];
  var FIREPAYLOAD = ENVELOPE;
  var RESOLVERS = EXP.RESOLVERS.slice();
  RESOLVERS.forEach(function(FN) {
    try { FN(FIREPAYLOAD); } catch (E) {  }
  });
}

function REJECTEXPECTATION(TAG, ERROR) {
  var EXP = EXPECTATIONS[TAG];
  if (!EXP) return;
  EXP.STATUS = 'TIMEOUT';
  EXP.RESOLVEDAT = Date.now();
  EXP.ERROR = ERROR;
  EXP.READ = 'READ';
  if (EXP.TIMEOUTID) {
    clearTimeout(EXP.TIMEOUTID);
    EXP.TIMEOUTID = null;
  }
  var SPEC = EXP.RESPONSESPEC;
  var REJECTIONERROR = new Error(ERROR && ERROR.MESSAGE ? ERROR.MESSAGE : 'Expectation rejected');
  REJECTIONERROR.diagnostic = REJECTIONERROR.diagnostic || {};
  REJECTIONERROR.diagnostic.KIND = 'mailbox-wait-timeout';
  if (SPEC && typeof SPEC.reject === 'function') {
    SPEC.reject(REJECTIONERROR);
  }
  delete EXPECTATIONS[TAG];
  var REJECTERS = EXP.REJECTERS.slice();
  REJECTERS.forEach(function(FN) {
    try { FN(REJECTIONERROR); } catch (E) {  }
  });
}















var BLOCKEXECUTEDTYPE = messagetype('BLOCKEXECUTED', {
  PIPELINEID: optionaltype(stringtype()),
  STAGEPATH: optionaltype(arraytype()),
  ELEMENTID: optionaltype(stringtype()),
  TOKEN: optionaltype(stringtype()),
  RESULT: objecttype()
});
REGISTERACTORMESSAGE('BROADCAST', BLOCKEXECUTEDTYPE, null);

var BLOCKFAILEDTYPE = messagetype('BLOCKFAILED', {
  PIPELINEID: optionaltype(stringtype()),
  STAGEPATH: optionaltype(arraytype()),
  ELEMENTID: optionaltype(stringtype()),
  TOKEN: optionaltype(stringtype()),
  ERROR: stringtype(),
  DIAGNOSTIC: objecttype()
});
REGISTERACTORMESSAGE('BROADCAST', BLOCKFAILEDTYPE, null);






function WAITFORMAILBOX(FILTER, TIMEOUT) {
  if (TIMEOUT === undefined) TIMEOUT = mailboxresolve('expectationtimeout');
  var TAGVAL = FILTER && FILTER.TAG;
  if (!TAGVAL) {
    return Promise.reject(new Error('[WAITFORMAILBOX] FILTER must carry a TAG'));
  }
  CREATEEXPECTATION(TAGVAL, FILTER.RECIPIENT || '', FILTER.SENDER || 'system', null, null, null);
  return new Promise(function (RESOLVE, REJECT) {
    var SETTLED = false;
    function ONSETTLE(FN, ARG) {
      if (SETTLED) return;
      SETTLED = true;
      FN(ARG);
    }
    ARMEXPECTATIONRESOLVER(
      TAGVAL,
      function (PAYLOADVAL) { ONSETTLE(RESOLVE, PAYLOADVAL); },
      function (ERR) { ONSETTLE(REJECT, ERR); }
    );
    setTimeout(function () {
      if (SETTLED) return;
      var TIMEOUTERR = new Error('Mailbox wait timeout for tag: ' + TAGVAL);
      TIMEOUTERR.diagnostic = TIMEOUTERR.diagnostic || {};
      TIMEOUTERR.diagnostic.KIND = 'mailbox-wait-timeout';
      ONSETTLE(REJECT, TIMEOUTERR);
    }, TIMEOUT);
  });
}











var BROADCASTSUBSCRIPTIONS = {};
var BROADCASTSUBCOUNTER = 0;

function SUBSCRIBEBROADCAST(PATTERN, HANDLER) {
  if (!PATTERN || typeof PATTERN !== 'object') {
    throw new Error('[SUBSCRIBEBROADCAST] PATTERN must be a non-null object');
  }
  if (typeof HANDLER !== 'function') {
    throw new Error('[SUBSCRIBEBROADCAST] HANDLER must be a function');
  }
  var WRAPPED = function (MESSAGE) {
    return Promise.resolve().then(function () {
      return HANDLER(MESSAGE);
    });
  };
  BROADCASTSUBCOUNTER += 1;
  var SUBID = 'BSUB' + BROADCASTSUBCOUNTER;
  BROADCASTSUBSCRIPTIONS[SUBID] = { PATTERN: PATTERN, HANDLER: WRAPPED };
  return SUBID;
}

function UNSUBSCRIBEBROADCAST(SUBID) {
  if (typeof SUBID !== 'string' || SUBID.length === 0) return false;
  if (!BROADCASTSUBSCRIPTIONS[SUBID]) return false;
  delete BROADCASTSUBSCRIPTIONS[SUBID];
  return true;
}

function PATTERNMATCHES(PATTERN, MESSAGE) {
  var KEYS = Object.keys(PATTERN);
  return KEYS.every(function(KEY) {
    if (MESSAGE[KEY] === undefined) return false;
    return MESSAGE[KEY] === PATTERN[KEY];
  });
}

function DISPATCHBROADCAST(MESSAGE) {
  var SUBIDS = Object.keys(BROADCASTSUBSCRIPTIONS);
  return SUBIDS.reduce(function (CHAIN, SUBID) {
    return CHAIN.then(function () {
      var SUB = BROADCASTSUBSCRIPTIONS[SUBID];
      if (!SUB) return;
      if (!PATTERNMATCHES(SUB.PATTERN, MESSAGE)) return;
      return Promise.resolve().then(function () {
        return SUB.HANDLER(MESSAGE);
      }).catch(function (E) {  });
    });
  }, Promise.resolve());
}





function GENERATETAG() {
  return 'TAG' + Date.now() + Math.random().toString(36).slice(2, 10);
}

































function SENDINSTRUCTION(RECIPIENT, TYPEARG, PAYLOAD, TAG, SENDER, RESPONSESPEC, CONTEXT, WAITMODE) {
  if (TAG === undefined) TAG = GENERATETAG();
  if (SENDER === undefined) SENDER = 'system';
  if (WAITMODE === undefined) WAITMODE = RESPONSESPEC ? 'mailbox' : 'promise';

  var TYPE;
  if (typeof TYPEARG === 'function' && typeof TYPEARG.typename === 'string' && TYPEARG.typename.length > 0) {
    TYPE = TYPEARG.typename;
  } else if (typeof TYPEARG === 'string' && TYPEARG.length > 0) {
    if (typeof MESSAGETYPEEXISTS === 'function' && MESSAGETYPEEXISTS(TYPEARG) !== true) {
      throw new Error('[SENDINSTRUCTION] unknown message type: ' + TYPEARG);
    }
    TYPE = TYPEARG;
  } else {
    throw new Error('[SENDINSTRUCTION] TYPE must be a type value or a non-empty string');
  }

  var BUILT = MAILACTORBUILD(RECIPIENT, TYPEARG, PAYLOAD);
  var FLATMESSAGE = { TYPE: TYPE, SENDER: SENDER, TAG: TAG, RECIPIENT: RECIPIENT, WAITMODE: WAITMODE };
  Object.keys(BUILT.PAYLOAD).forEach(function (KEY) {
    if (KEY !== 'TYPE' && KEY !== 'SENDER' && KEY !== 'TAG' &&
        KEY !== 'RECIPIENT' && KEY !== 'RESPONSESPEC' && KEY !== 'CONTEXT' && KEY !== 'WAITMODE') {
      FLATMESSAGE[KEY] = BUILT.PAYLOAD[KEY];
    }
  });
  if (RESPONSESPEC) FLATMESSAGE.RESPONSESPEC = RESPONSESPEC;
  if (CONTEXT) FLATMESSAGE.CONTEXT = CONTEXT;

  var IFACES = MAILACTORINTERFACES(RECIPIENT);
  var TYPEVALUE = MAILACTORRESOLVETYPE(RECIPIENT, TYPE);
  if (TYPEVALUE) {
    var PARSED = MAILPARSE(TYPEVALUE, FLATMESSAGE);
    if (PARSED.ok !== true) {
      var SUFFIX = '';
      if (CONTEXT && typeof CONTEXT === 'object') {
        SUFFIX = ' [origin ' + String(CONTEXT.ORIGIN === undefined ? '' : CONTEXT.ORIGIN) +
          ' block ' + String(CONTEXT.BLOCKID === undefined ? '' : CONTEXT.BLOCKID) +
          ' cmd ' + String(CONTEXT.CMD === undefined ? '' : CONTEXT.CMD) + ']';
      }
      var VALIDATIONERROR = new Error('[MAILACTOR] Message validation failed for ' + RECIPIENT + ': ' +
        PARSED.error.reason + ' at ' + String(PARSED.error.path) + ' (type ' + TYPE +
        (PARSED.error.expected ? ', expected ' + PARSED.error.expected : '') + ')' + SUFFIX);
      VALIDATIONERROR.diagnostic = {
        KIND: 'mailactor-message-invalid',
        RECIPIENT: RECIPIENT,
        TYPE: TYPE,
        ERROR: PARSED.error,
        EXPECTED: typeof TYPEVALUE.structure === 'function' ? TYPEVALUE.structure() : null,
        ORIGIN: CONTEXT || null
      };
      throw VALIDATIONERROR;
    }
  } else if (IFACES && Object.keys(IFACES).length > 0) {
    throw new Error('[MAILACTOR] Message validation failed for ' + RECIPIENT + ': unknown message type: ' + TYPE);
  } else if (typeof ACTORCONSUMERS[RECIPIENT] === 'function') {
    throw new Error('[MAILACTOR] no-interface-for-recipient: ' + RECIPIENT +
      ' has a registered dispatch behaviour but no registered message-type ifaces');
  }

  var STRATEGY = INFERDISPATCHSTRATEGY(RECIPIENT, TYPE, FLATMESSAGE, SENDER, TAG, RESPONSESPEC);
  if (STRATEGY.suppress === true) return Promise.resolve(TAG);
  if (STRATEGY.batch === true) {
    ENQUEUEBATCH(RECIPIENT, TYPE, FLATMESSAGE, TAG, SENDER, RESPONSESPEC);
    return Promise.resolve(TAG);
  }
  if (STRATEGY.route === 'broadcast') {
    if (GETBROADCASTTYPES()[TYPE] === true) {
      DISPATCHBROADCAST(FLATMESSAGE);
    }
    return Promise.resolve(TAG);
  }
  if (STRATEGY.route === 'direct') {
    var CONSUMER = ACTORCONSUMERS[RECIPIENT];
    if (typeof CONSUMER === 'function') {
      var INSTALLER = function(stagedmessage) {
        var stagedspec = stagedmessage && stagedmessage.RESPONSESPEC;
        if (stagedspec && stagedmessage.TAG) {
          CREATEEXPECTATION(
            stagedmessage.TAG,
            RECIPIENT,
            stagedmessage.SENDER || 'system',
            stagedmessage.TYPE,
            stagedmessage.CONTEXT || null,
            stagedspec
          );
        }
      };
      return DISPATCHTOACTOR(RECIPIENT, CONSUMER, FLATMESSAGE, INSTALLER);
    }
  }
  MAILUNOPENEDCOUNT = MAILUNOPENEDCOUNT + 1;
  return DBSTORE('mail:unopened:' + TAG, FLATMESSAGE)
    .then(function () { return TAG; })
    .catch(function (ERR) {
      MAILUNOPENEDCOUNT = Math.max(0, MAILUNOPENEDCOUNT - 1);
      throw ERR;
    });
}

function SENDRESPONSE(RECIPIENT, TAG, RESULT, SENDER, RESPONSETYPE) {
  if (RESPONSETYPE === undefined) {
    throw new Error('[SENDRESPONSE] responseType is required');
  }
  var TYPEVALUE = (typeof RESPONSETYPE === 'function') ? RESPONSETYPE : GETMESSAGETYPE(RESPONSETYPE);
  if (!TYPEVALUE) {
    throw new Error('[SENDRESPONSE] unknown response type: ' + RESPONSETYPE);
  }
  var PAYLOAD = { RESULT: RESULT };
  SENDINSTRUCTION(RECIPIENT, TYPEVALUE, PAYLOAD, TAG, SENDER, undefined, null, 'mailbox');
}

var MAILUNOPENEDCOUNT = 0;
var MAILOPENEDCOUNT = 0;
var MAILCONSUMERBOOTED = false;

function MAILCONSUMERSTEP() {
  if (MAILCONSUMERBOOTED === true && MAILUNOPENEDCOUNT === 0 && MAILOPENEDCOUNT === 0) {
    return;
  }
  MAILCONSUMERBOOTED = true;
  MAILGCSTEP().then(MAILREADSTEP).catch(function (ERR) {
    logwarn(MAILSTATE, '[MAILACTOR]', 'CONSUMER STEP FAILED:',
            ERR && ERR.message ? ERR.message : String(ERR));
  });
}

function MAILGCSTEP() {
  return DBLISTPREFIX('mail:opened:').then(function (OPENED) {
    return OPENED.reduce(function (CHAIN, K) {
      return CHAIN.then(function () { return DBDELETE(K); })
        .then(function () { MAILOPENEDCOUNT = Math.max(0, MAILOPENEDCOUNT - 1); });
    }, Promise.resolve());
  });
}

function MAILREADSTEP() {
  return DBLISTPREFIX('mail:unopened:').then(function (UNOPENED) {
    return UNOPENED.reduce(function (CHAIN, K) {
      return CHAIN.then(function () { return MAILCONSUMEONE(K); });
    }, Promise.resolve());
  });
}

function MAILCONSUMEONE(KEY) {
  return DBRESTORE(KEY).then(function (MESSAGE) {
    if (MESSAGE === null || MESSAGE === undefined) {
      MAILUNOPENEDCOUNT = Math.max(0, MAILUNOPENEDCOUNT - 1);
      return;
    }
    var TAG = MESSAGE.TAG;
    var VALIDATION = MAILACTORVALIDATE(MESSAGE.RECIPIENT, MESSAGE);
    if (VALIDATION.valid !== true) {
      logwarn(MAILSTATE, '[MAILACTOR]', 'DISCARDED INVALID MESSAGE:', VALIDATION.error);
      MAILUNOPENEDCOUNT = Math.max(0, MAILUNOPENEDCOUNT - 1);
      return DBDELETE(KEY);
    }
    return DBDELETE(KEY)
      .then(function () { MAILUNOPENEDCOUNT = Math.max(0, MAILUNOPENEDCOUNT - 1); })
      .then(function () { return DBSTORE('mail:opened:' + TAG, MESSAGE); })
      .then(function () { MAILOPENEDCOUNT = MAILOPENEDCOUNT + 1; })
      .then(function () { MAILDELIVER(MESSAGE); });
  });
}

function MAILDELIVER(MESSAGE) {
  var TAG = MESSAGE.TAG;
  var SENDER = MESSAGE.SENDER;
  var RECIPIENT = MESSAGE.RECIPIENT;
  var TYPE = MESSAGE.TYPE;
  var RESPONSESPEC = MESSAGE.RESPONSESPEC;

  if (TAG && EXPECTATIONS[TAG] && EXPECTATIONS[TAG].STATUS === 'PENDING') {
    RESOLVEEXPECTATION(TAG, MESSAGE);
    return;
  }
  var STRATEGY = INFERDISPATCHSTRATEGY(RECIPIENT, TYPE, MESSAGE, SENDER, TAG, RESPONSESPEC);
  if (STRATEGY.suppress === true) return;
  if (STRATEGY.route === 'broadcast') { DISPATCHBROADCAST(MESSAGE); return; }
  if (STRATEGY.route === 'direct') {
    var CONSUMER = ACTORCONSUMERS[RECIPIENT];
    if (typeof CONSUMER === 'function') { DISPATCHTOACTOR(RECIPIENT, CONSUMER, MESSAGE); return; }
  }
  logwarn(MAILSTATE, '[MAILACTOR]', 'DISCARDED UNROUTABLE ENVELOPE:', TYPE, TAG);
}





var MAILCONSUMERINTERVALID = null;

function MAILCONSUMERSCHEDULE() {
  MAILCONSUMERINTERVALID = setTimeout(function () {
    MAILCONSUMERSTEP();
    MAILCONSUMERSCHEDULE();
  }, mailboxresolve('pollinterval'));
}

MAILCONSUMERSCHEDULE();


