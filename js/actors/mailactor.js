var STORETYPE;
var RESTORETYPE;
var LISTTYPE;
var DELETETYPE;
var DBRESULTTYPE;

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

var DBVERBOSITYCONSTANTS;
var DBSTATE;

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
  return ENSUREENVSLICE(ENV, 'db', function () { return { STORE: {} }; });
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
    VALUE.forEach(function (VAL, KEY) { MAPOBJ.ENTRIES.push([SERIALIZEFORPERSISTENCE(KEY, SEEN, REFMAP), SERIALIZEFORPERSISTENCE(VAL, SEEN, REFMAP)]); });
    return MAPOBJ;
  }
  if (typeof Set !== 'undefined' && VALUE instanceof Set) {
    var SETARR = [];
    VALUE.forEach(function (ITEM) { SETARR.push(SERIALIZEFORPERSISTENCE(ITEM, SEEN, REFMAP)); });
    return { TYPEMARKER: 'set', VALUES: SETARR };
  }
  if (typeof VALUE === 'object') {
    var REFINDEX = REFMAP.indexOf(VALUE);
    if (REFINDEX !== -1) return { TYPEMARKER: 'ref', REFINDEX: REFINDEX };
    if (SEEN.indexOf(VALUE) !== -1) return { TYPEMARKER: 'circular' };
    REFMAP.push(VALUE);
    SEEN.push(VALUE);
    var RESULT;
    if (Array.isArray(VALUE)) RESULT = VALUE.map(function (ITEM) { return SERIALIZEFORPERSISTENCE(ITEM, SEEN, REFMAP); });
    else {
      RESULT = {};
      Object.keys(VALUE).forEach(function (KEY) { RESULT[KEY] = SERIALIZEFORPERSISTENCE(VALUE[KEY], SEEN, REFMAP); });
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

// ── Async RT backup scheduler for DBACTOR (live mirror stays immediate in memory) ──
var DBRTSTATE = { TIMER: null, PENDING: null, DEBOUNCEMS: 250 };

function DBRTFLUSH() {
  if (DBRTSTATE.TIMER !== null) {
    clearTimeout(DBRTSTATE.TIMER);
    DBRTSTATE.TIMER = null;
  }
  var SNAP = DBRTSTATE.PENDING;
  DBRTSTATE.PENDING = null;
  if (SNAP === null) return false;
  return PERSIST(SNAP);
}

function DBRTSCHEDULE(STORE) {
  DBRTSTATE.PENDING = STORE;
  if (DBRTSTATE.TIMER !== null) return true;
  DBRTSTATE.TIMER = setTimeout(function () {
    DBRTSTATE.TIMER = null;
    var RUN = function () { DBRTFLUSH(); };
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      try { window.requestIdleCallback(RUN, { timeout: 500 }); return; } catch (IGN) { }
    }
    RUN();
  }, DBRTSTATE.DEBOUNCEMS);
  return true;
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
      Object.keys(BRIEFCASE).forEach(function (KEY) { var REFID = STOREPAIR(KEY, BRIEFCASE[KEY]); BRIEFCASE[KEY] = { PAIRREFERENCE: REFID }; });
    }
    if (NODE.ELEMENT === 'BLOCK') {
      Object.keys(NODE).forEach(function (KEY) { if (KEY === 'ELEMENTS') return; var REFID = STOREPAIR(KEY, NODE[KEY]); NODE[KEY] = { PAIRREFERENCE: REFID }; });
      return NODE;
    }
    Object.keys(NODE).forEach(function (KEY) { NODE[KEY] = CONSOLIDATEGRAPH(NODE[KEY]); });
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
    Object.keys(NODE).forEach(function (KEY) { NODE[KEY] = RESTOREGRAPH(NODE[KEY]); });
    return NODE;
  }
  return NODE;
}

function DBBEHAVIORSTORE(ENV, MESSAGE) {
  logdebug(DBSTATE, '[DBACTOR]', 'ACTION STORE KEY:', MESSAGE.KEY);
  var NEXTENV = ENSUREDBSLICE(ENV);
  var STORE = NEXTENV.db.STORE;
  var KEYS = Object.keys(STORE);
  if (KEYS.length >= MAXKEYS && !STORE[MESSAGE.KEY]) {
    var OLDEST = KEYS[0];
    if (OLDEST) delete STORE[OLDEST];
  }
  STORE[MESSAGE.KEY] = MESSAGE.VALUE;
  DBRTSCHEDULE(STORE);
  return { ENV: NEXTENV, RESPONSE: { RESULT: true } };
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
  DBRTSCHEDULE(STORE);
  return { ENV: NEXTENV, RESPONSE: { RESULT: true } };
}

function DBBEHAVIORDEFAULT(ENV, MESSAGE) {
  logwarn(ENV, '[DBACTOR]', 'UNKNOWN ACTION:', MESSAGE.TYPE);
  return { ENV: ENV, RESPONSE: { ERROR: '[DBACTOR] unknown message type' } };
}

function DBBEHAVIORDISPATCH(ENV, MESSAGE) {
  switch (MESSAGE.TYPE) {
    case 'STORE': return DBBEHAVIORSTORE(ENV, MESSAGE);
    case 'RESTORE': return DBBEHAVIORRESTORE(ENV, MESSAGE);
    case 'LIST': return DBBEHAVIORLIST(ENV, MESSAGE);
    case 'DELETE': return DBBEHAVIORDELETE(ENV, MESSAGE);
    default: return DBBEHAVIORDEFAULT(ENV, MESSAGE);
  }
}

function DBBEHAVIOR(ENV, MESSAGE) {
  logdebug(DBSTATE, '[DBACTOR]', 'BEHAVIOR HANDLING ACTION:', MESSAGE.TYPE);
  return DBBEHAVIORDISPATCH(ENV, MESSAGE);
}

function makedbverb(verb, buildpayload, fallback) {
  return function (KEY, VALUE) {
    return SENDDBINSTRUCTION(verb, buildpayload(KEY, VALUE), { responsetype: 'DBRESULT' })
      .then(function (RESPONSE) { return RESPONSE && RESPONSE.RESULT !== undefined ? RESPONSE.RESULT : fallback; });
  };
}

var DBSTORESEND = makedbverb('STORE', function (KEY, VALUE) { return { KEY: KEY, VALUE: VALUE }; }, undefined);
var DBRESTORESEND = makedbverb('RESTORE', function (KEY) { return { KEY: KEY }; }, undefined);
var DBLISTSEND = makedbverb('LIST', function () { return {}; }, undefined);
var DBLISTPREFIXSEND = makedbverb('LIST', function (PREFIX) { return { PREFIX: PREFIX }; }, []);
var DBDELETESEND = makedbverb('DELETE', function (KEY) { return { KEY: KEY }; }, undefined);

function DBSTORE(KEY, VALUE) { return DBSTORESEND(KEY, VALUE); }
function DBRESTORE(KEY) { return DBRESTORESEND(KEY); }
function DBLIST() { return DBLISTSEND(); }
function DBLISTPREFIX(PREFIX) { return DBLISTPREFIXSEND(PREFIX); }
function DBDELETE(KEY) { return DBDELETESEND(KEY); }

function STARTDBACTOR(OPTIONS) {
  if (OPTIONS !== undefined) {
    var LVL = verbositylevel(OPTIONS);
    if (LVL !== undefined) { SETWORLDMAPVERBOSITY(LVL); }
  }
  return {
    GETSTATE: function () { return GETACTORSTATE('WORLDMAPACTOR'); },
    DISPATCH: function (MESSAGE) { return DISPATCHTOACTOR('DBACTOR', DBBEHAVIOR, MESSAGE); }
  };
}

// ── Redis-style in-memory MAILBOX (decoupled from DBACTOR, microtask drain + async RT mirror) ──
var MAILMEM = {
  QUEUES: Object.freeze({}),
  KEYS: Object.freeze({}),
  DRAINING: Object.freeze({}),
  DIRTY: false,
  RTTIMER: null,
  RTDEBOUNCEMS: 500
};

function MAILMEMCOPY(SRC) {
  var OUT = {};
  Object.keys(SRC || {}).forEach(function (K) { OUT[K] = SRC[K]; });
  return OUT;
}

function MAILMEMSET(KEY, VALUE) {
  var NEXT = MAILMEMCOPY(MAILMEM.KEYS);
  NEXT[String(KEY)] = VALUE;
  MAILMEM.KEYS = Object.freeze(NEXT);
  MAILRTSCHEDULE();
  return VALUE;
}

function MAILMEMGET(KEY) {
  var K = String(KEY);
  return Object.prototype.hasOwnProperty.call(MAILMEM.KEYS, K) ? MAILMEM.KEYS[K] : null;
}

function MAILMEMDEL(KEY) {
  var K = String(KEY);
  if (!Object.prototype.hasOwnProperty.call(MAILMEM.KEYS, K)) return false;
  var NEXT = Object.keys(MAILMEM.KEYS).reduce(function (ACC, CUR) {
    if (CUR !== K) ACC[CUR] = MAILMEM.KEYS[CUR];
    return ACC;
  }, {});
  MAILMEM.KEYS = Object.freeze(NEXT);
  MAILRTSCHEDULE();
  return true;
}

function MAILMEMENQUEUE(RECIPIENT, MESSAGE) {
  var R = String(RECIPIENT);
  var PRIOR = Array.isArray(MAILMEM.QUEUES[R]) ? MAILMEM.QUEUES[R] : [];
  var NEXTQ = MAILMEMCOPY(MAILMEM.QUEUES);
  NEXTQ[R] = Object.freeze(PRIOR.concat([MESSAGE]));
  MAILMEM.QUEUES = Object.freeze(NEXTQ);
  MAILUNOPENEDCOUNT = MAILUNOPENEDCOUNT + 1;
  return NEXTQ[R].length;
}

function MAILMEMDEQUEUE(RECIPIENT) {
  var R = String(RECIPIENT);
  var PRIOR = Array.isArray(MAILMEM.QUEUES[R]) ? MAILMEM.QUEUES[R] : [];
  if (PRIOR.length === 0) return null;
  var HEAD = PRIOR[0];
  var NEXTQ = MAILMEMCOPY(MAILMEM.QUEUES);
  NEXTQ[R] = Object.freeze(PRIOR.slice(1));
  MAILMEM.QUEUES = Object.freeze(NEXTQ);
  MAILUNOPENEDCOUNT = Math.max(0, MAILUNOPENEDCOUNT - 1);
  return HEAD;
}

function MAILRTBACKUP() {
  if (MAILMEM.DIRTY !== true) return Promise.resolve(false);
  MAILMEM.DIRTY = false;
  var SERIALIZABLE = Object.keys(MAILMEM.KEYS).reduce(function (ACC, K) {
    var V = MAILMEM.KEYS[K];
    if (V !== null && typeof V !== 'function') ACC[K] = V;
    return ACC;
  }, {});
  if (Object.keys(SERIALIZABLE).length === 0) return Promise.resolve(true);
  return DBSTORE('mailbox:rtmirror', SERIALIZABLE).catch(function () { return false; });
}

function MAILRTSCHEDULE() {
  MAILMEM.DIRTY = true;
  if (MAILMEM.RTTIMER !== null) return;
  MAILMEM.RTTIMER = setTimeout(function () {
    MAILMEM.RTTIMER = null;
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      try { window.requestIdleCallback(function () { MAILRTBACKUP(); }, { timeout: 1000 }); return; } catch (IGN) { }
    }
    MAILRTBACKUP();
  }, MAILMEM.RTDEBOUNCEMS);
}

var MAILVERBOSITYCONSTANTS;
var MAILSTATE;

var PINGTYPE;
var RESPONSETYPE;
var SENDTYPE;
var ACKTYPE;

var MAILACTORVOCABULARY = {};
var MAILACTORENVELOPEKEYS;

// Self-contained message interface registration (no separate dispatch registry required)
function REGISTERINTERFACE(TYPEVALUE, HANDLERFN, OWNER) {
  if (typeof TYPEVALUE !== 'function' || typeof TYPEVALUE.typename !== 'string') {
    throw new Error('[REGISTERINTERFACE] TYPEVALUE must come from messagetype');
  }
  var RECIPIENT = (typeof OWNER === 'string' && OWNER.length > 0) ? OWNER : String(TYPEVALUE.owner || 'BROADCAST');
  TYPEVALUE.owner = RECIPIENT;
  if (typeof HANDLERFN === 'function') TYPEVALUE.handler = HANDLERFN;
  return REGISTERACTORMESSAGE(RECIPIENT, TYPEVALUE, HANDLERFN || null);
}

function ACTORTYPEBOUND(ACTORNAME, TYPE) {
  if (typeof MAILACTORVOCABULARY === 'undefined' || !MAILACTORVOCABULARY) return false;
  var ENTRY = MAILACTORVOCABULARY[ACTORNAME];
  return !!(ENTRY && Object.prototype.hasOwnProperty.call(ENTRY, TYPE));
}

function ACTORFORTYPE(TYPE) {
  if (typeof MAILACTORVOCABULARY === 'undefined' || !MAILACTORVOCABULARY) return null;
  var ACTORS = Object.keys(MAILACTORVOCABULARY);
  var HIT = ACTORS.reduce(function (ACC, ACTOR) {
    var ENTRY = MAILACTORVOCABULARY[ACTOR];
    if (ENTRY && Object.prototype.hasOwnProperty.call(ENTRY, TYPE)) {
      if (ACC.COUNT === 0) return { COUNT: 1, NAME: ACTOR };
      return { COUNT: ACC.COUNT + 1, NAME: null };
    }
    return ACC;
  }, { COUNT: 0, NAME: null });
  return HIT.COUNT === 1 ? HIT.NAME : null;
}

function MAILACTORINTERFACES(ACTORNAME) {
  var ENTRY = MAILACTORVOCABULARY[ACTORNAME] || {};
  return Object.keys(ENTRY).reduce(function (MAP, TYPE) {
    var TYPEVALUE = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
    MAP[TYPE] = (TYPEVALUE && TYPEVALUE.iface) ? TYPEVALUE.iface : {};
    return MAP;
  }, {});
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
    RESULT.reason = 'NOT_AN_OBJECT'; RESULT.error = 'message must be a non-null object'; return RESULT;
  }
  var TYPE = MESSAGE.TYPE || MESSAGE.type;
  if (!TYPE || typeof TYPE !== 'string') {
    RESULT.reason = 'MISSING_TYPE'; RESULT.type = String(TYPE); RESULT.error = 'message type must be a string, got: ' + typeof TYPE; return RESULT;
  }
  RESULT.type = TYPE;
  var TYPEVALUE = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
  if (!TYPEVALUE) {
    RESULT.reason = 'UNKNOWN_TYPE'; RESULT.error = 'unknown message type: ' + TYPE; return RESULT;
  }
  RESULT.expected = typeof TYPEVALUE.structure === 'function' ? TYPEVALUE.structure() : null;
  Object.keys(MESSAGE).forEach(function (K) {
    if (MAILACTORENVELOPEKEYS[K] === true || MESSAGE[K] === undefined) return;
    RESULT.received.push(K);
    var SPEC = TYPEVALUE.iface[K];
    if (SPEC === undefined) RESULT.undeclared.push(K);
    else if (SPEC.replyonly === true) RESULT.replyonly.push(K);
  });
  if (RESULT.undeclared.length > 0) { RESULT.reason = 'UNDECLARED'; RESULT.error = 'undeclared fields: ' + RESULT.undeclared.join(', '); return RESULT; }
  if (RESULT.replyonly.length > 0) { RESULT.reason = 'REPLY_ONLY'; RESULT.error = 'reply-only fields: ' + RESULT.replyonly.join(', '); return RESULT; }
  var PARSED = MAILPARSE(TYPEVALUE, MESSAGE);
  if (PARSED.ok !== true) {
    RESULT.reason = PARSED.error.reason; RESULT.path = PARSED.error.path; RESULT.expectedkind = PARSED.error.expected;
    RESULT.error = PARSED.error.reason + ' at ' + String(PARSED.error.path);
    return RESULT;
  }
  RESULT.valid = true;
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
  var SOURCE = (TYPEVALUE && TYPEVALUE.iface) ? TYPEVALUE.project(PAYLOAD && typeof PAYLOAD === 'object' ? PAYLOAD : {}) : (PAYLOAD && typeof PAYLOAD === 'object' ? PAYLOAD : {});
  Object.keys(SOURCE).forEach(function (K) {
    if (MAILACTORENVELOPEKEYS[K] !== true) OUT[K] = SOURCE[K];
  });
  return { TYPE: TYPE, PAYLOAD: OUT };
}

function REGISTERACTORMESSAGE(ACTORNAME, TYPEVALUE, HANDLERFN) {
  if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) throw new Error('[REGISTERACTORMESSAGE] ACTORNAME must be a non-empty string');
  if (typeof TYPEVALUE !== 'function' || typeof TYPEVALUE.typename !== 'string' || TYPEVALUE.typename.length === 0) throw new Error('[REGISTERACTORMESSAGE] TYPEVALUE must be a type value produced by messagetype');
  if (HANDLERFN !== null && HANDLERFN !== undefined && typeof HANDLERFN !== 'function') throw new Error('[REGISTERACTORMESSAGE] handler for ' + TYPEVALUE.typename + ' must be a function or null');
  REGISTERMESSAGETYPE(TYPEVALUE);
  if (HANDLERFN === null || HANDLERFN === undefined) REGISTERBROADCASTTYPE(TYPEVALUE.typename);
  var ENTRY = MAILACTORVOCABULARY[ACTORNAME];
  if (!ENTRY) { ENTRY = {}; MAILACTORVOCABULARY[ACTORNAME] = ENTRY; }
  TYPEVALUE.owner = ACTORNAME;
  if (typeof HANDLERFN === 'function') TYPEVALUE.handler = HANDLERFN;
  ENTRY[TYPEVALUE.typename] = { type: TYPEVALUE, handler: HANDLERFN || null };
  return ENTRY[TYPEVALUE.typename];
}

function RESOLVEHANDLER(ACTORNAME, TYPE) {
  var ENTRY = MAILACTORVOCABULARY[ACTORNAME];
  if (ENTRY && ENTRY[TYPE] && typeof ENTRY[TYPE].handler === 'function') return ENTRY[TYPE].handler;
  var TV = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
  if (TV && typeof TV.handler === 'function') return TV.handler;
  return null;
}

function EXTRACTPAYLOAD(ACTORNAME, TYPE, MESSAGE) {
  var TYPEVALUE = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
  if (!TYPEVALUE) return {};
  var PROJECTED = TYPEVALUE.project(MESSAGE);
  Object.keys(MAILACTORENVELOPEKEYS).forEach(function (K) {
    if (MAILACTORENVELOPEKEYS[K] === true && Object.prototype.hasOwnProperty.call(PROJECTED, K)) delete PROJECTED[K];
  });
  return PROJECTED;
}

function INVOKEHANDLER(ACTORNAME, ENV, MESSAGE) {
  if (!MESSAGE || typeof MESSAGE !== 'object') return { matched: false, result: undefined };
  var TYPE = MESSAGE.TYPE;
  if (typeof TYPE !== 'string' || TYPE.length === 0) return { matched: false, result: undefined };
  var HANDLER = RESOLVEHANDLER(ACTORNAME, TYPE);
  if (typeof HANDLER !== 'function') return { matched: false, result: undefined };
  var TYPEVALUE = MAILACTORRESOLVETYPE(ACTORNAME, TYPE);
  var EXTRACTED = EXTRACTPAYLOAD(ACTORNAME, TYPE, MESSAGE);
  var PARSED = TYPEVALUE ? MAILPARSE(TYPEVALUE, EXTRACTED) : { ok: true, value: EXTRACTED, error: null };
  if (PARSED.ok !== true) {
    return { matched: true, result: { RESPONSE: { ERROR: 'message parse failed', DIAGNOSTIC: PARSED.error } }, parsefailed: true };
  }
  var OUT = { matched: true, result: HANDLER(ENV, PARSED.value) };
  if (typeof DISPATCHAFTERHOOKS === 'function') {
    try { DISPATCHAFTERHOOKS(ACTORNAME, ENV, MESSAGE, OUT); } catch (E) { }
  }
  return OUT;
}

var EXPECTATIONS = {};
var BROADCASTTYPESREF = { current: Object.freeze({}) };
function GETBROADCASTTYPES() { return BROADCASTTYPESREF.current; }
function REGISTERBROADCASTTYPE(TYPE) {
  if (typeof TYPE !== 'string' || TYPE.length === 0) throw new Error('[REGISTERBROADCASTTYPE] TYPE must be a non-empty string');
  var CURRENT = BROADCASTTYPESREF.current;
  if (CURRENT[TYPE] !== undefined) return TYPE;
  var NEXT = {}; copykeys(CURRENT, NEXT); NEXT[TYPE] = true;
  BROADCASTTYPESREF.current = Object.freeze(NEXT);
  return TYPE;
}

var MAILBOXEXEMPTREF = { current: Object.freeze({}) };
function REGISTERMAILBOXEXEMPT(RECIPIENT) {
  if (typeof RECIPIENT !== 'string' || RECIPIENT.length === 0) throw new Error('[REGISTERMAILBOXEXEMPT] RECIPIENT must be a non-empty string');
  var CURRENT = MAILBOXEXEMPTREF.current;
  if (CURRENT[RECIPIENT] !== undefined) return RECIPIENT;
  var NEXT = {}; copykeys(CURRENT, NEXT); NEXT[RECIPIENT] = true;
  MAILBOXEXEMPTREF.current = Object.freeze(NEXT);
  return RECIPIENT;
}
REGISTERMAILBOXEXEMPT('BROADCAST');

function CREATEEXPECTATION(TAG, RECIPIENT, SENDER, TYPE, CONTEXT, RESPONSESPEC) {
  if (EXPECTATIONS[TAG] && EXPECTATIONS[TAG].STATUS === 'PENDING') return EXPECTATIONS[TAG];
  var EXPECTATION = {
    TAG: TAG, RECIPIENT: RECIPIENT, SENDER: SENDER || 'system', TYPE: TYPE,
    CONTEXT: CONTEXT, RESPONSESPEC: RESPONSESPEC, STATUS: 'PENDING',
    CREATEDAT: Date.now(), RESOLVEDAT: null, ERROR: null, READ: 'UNREAD',
    RESOLVERS: [], REJECTERS: [], TIMEOUTID: null
  };
  EXPECTATIONS[TAG] = EXPECTATION;
  EXPECTATION.TIMEOUTID = setTimeout(function () {
    if (EXPECTATIONS[TAG] && EXPECTATIONS[TAG].STATUS === 'PENDING') {
      REJECTEXPECTATION(TAG, { MESSAGE: 'Response timeout for tag ' + TAG });
    }
  }, mailboxresolve('expectationtimeout'));
  return EXPECTATION;
}

function ARMEXPECTATIONRESOLVER(TAG, ONRESOLVE, ONREJECT) {
  var EXP = EXPECTATIONS[TAG];
  if (EXP && EXP.STATUS === 'PENDING') {
    if (typeof ONRESOLVE === 'function') EXP.RESOLVERS.push(ONRESOLVE);
    if (typeof ONREJECT === 'function') EXP.REJECTERS.push(ONREJECT);
    return true;
  }
  return false;
}

function RESOLVEEXPECTATION(TAG, ENVELOPE) {
  var EXP = EXPECTATIONS[TAG];
  if (!EXP) return;
  EXP.STATUS = 'RESOLVED'; EXP.RESOLVEDAT = Date.now(); EXP.READ = 'READ';
  if (EXP.TIMEOUTID) { clearTimeout(EXP.TIMEOUTID); EXP.TIMEOUTID = null; }
  delete EXPECTATIONS[TAG];
  EXP.RESOLVERS.slice().forEach(function (FN) { try { FN(ENVELOPE); } catch (E) { } });
}

function REJECTEXPECTATION(TAG, ERROR) {
  var EXP = EXPECTATIONS[TAG];
  if (!EXP) return;
  EXP.STATUS = 'TIMEOUT'; EXP.RESOLVEDAT = Date.now(); EXP.ERROR = ERROR; EXP.READ = 'READ';
  if (EXP.TIMEOUTID) { clearTimeout(EXP.TIMEOUTID); EXP.TIMEOUTID = null; }
  var ERR = new Error(ERROR && ERROR.MESSAGE ? ERROR.MESSAGE : 'Expectation rejected');
  ERR.diagnostic = ERR.diagnostic || {}; ERR.diagnostic.KIND = 'mailbox-wait-timeout';
  if (EXP.RESPONSESPEC && typeof EXP.RESPONSESPEC.reject === 'function') EXP.RESPONSESPEC.reject(ERR);
  delete EXPECTATIONS[TAG];
  EXP.REJECTERS.slice().forEach(function (FN) { try { FN(ERR); } catch (E) { } });
}

var BLOCKEXECUTEDTYPE;
var BLOCKFAILEDTYPE;

function WAITFORMAILBOX(FILTER, TIMEOUT) {
  if (TIMEOUT === undefined) TIMEOUT = mailboxresolve('expectationtimeout');
  var TAGVAL = FILTER && FILTER.TAG;
  if (!TAGVAL) return Promise.reject(new Error('[WAITFORMAILBOX] FILTER must carry a TAG'));
  CREATEEXPECTATION(TAGVAL, FILTER.RECIPIENT || '', FILTER.SENDER || 'system', null, null, null);
  return new Promise(function (RESOLVE, REJECT) {
    var SETTLED = false;
    function ONSETTLE(FN, ARG) { if (SETTLED) return; SETTLED = true; FN(ARG); }
    ARMEXPECTATIONRESOLVER(TAGVAL, function (P) { ONSETTLE(RESOLVE, P); }, function (E) { ONSETTLE(REJECT, E); });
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
  if (!PATTERN || typeof PATTERN !== 'object') throw new Error('[SUBSCRIBEBROADCAST] PATTERN must be a non-null object');
  if (typeof HANDLER !== 'function') throw new Error('[SUBSCRIBEBROADCAST] HANDLER must be a function');
  BROADCASTSUBCOUNTER += 1;
  var SUBID = 'BSUB' + BROADCASTSUBCOUNTER;
  BROADCASTSUBSCRIPTIONS[SUBID] = { PATTERN: PATTERN, HANDLER: function (M) { return Promise.resolve().then(function () { return HANDLER(M); }); } };
  return SUBID;
}

function UNSUBSCRIBEBROADCAST(SUBID) {
  if (typeof SUBID !== 'string' || SUBID.length === 0 || !BROADCASTSUBSCRIPTIONS[SUBID]) return false;
  delete BROADCASTSUBSCRIPTIONS[SUBID];
  return true;
}

function PATTERNMATCHES(PATTERN, MESSAGE) {
  return Object.keys(PATTERN).every(function (KEY) { return MESSAGE[KEY] !== undefined && MESSAGE[KEY] === PATTERN[KEY]; });
}

function DISPATCHBROADCAST(MESSAGE) {
  return Object.keys(BROADCASTSUBSCRIPTIONS).reduce(function (CHAIN, SUBID) {
    return CHAIN.then(function () {
      var SUB = BROADCASTSUBSCRIPTIONS[SUBID];
      if (!SUB || !PATTERNMATCHES(SUB.PATTERN, MESSAGE)) return;
      return Promise.resolve().then(function () { return SUB.HANDLER(MESSAGE); }).catch(function () { });
    });
  }, Promise.resolve());
}

function GENERATETAG() {
  return 'TAG' + Date.now() + Math.random().toString(36).slice(2, 10);
}

// ── Microtask in-memory MAILBOX drain (no localStorage polling!) ─────
function MAILMEMDRAIN(RECIPIENT) {
  var R = String(RECIPIENT);
  if (MAILMEM.DRAINING[R] === true) return Promise.resolve();
  var NEXTD = MAILMEMCOPY(MAILMEM.DRAINING);
  NEXTD[R] = true;
  MAILMEM.DRAINING = Object.freeze(NEXTD);
  function step() {
    var MSG = MAILMEMDEQUEUE(R);
    if (MSG === null) {
      var DONE = MAILMEMCOPY(MAILMEM.DRAINING);
      delete DONE[R];
      MAILMEM.DRAINING = Object.freeze(DONE);
      return Promise.resolve();
    }
    return Promise.resolve().then(function () { return MAILDELIVER(MSG); }).then(step);
  }
  return step();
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
    if (MAILACTORENVELOPEKEYS[KEY] !== true) FLATMESSAGE[KEY] = BUILT.PAYLOAD[KEY];
  });
  if (RESPONSESPEC) FLATMESSAGE.RESPONSESPEC = RESPONSESPEC;
  if (CONTEXT) FLATMESSAGE.CONTEXT = CONTEXT;

  var IFACES = MAILACTORINTERFACES(RECIPIENT);
  var TYPEVALUE = MAILACTORRESOLVETYPE(RECIPIENT, TYPE);
  if (TYPEVALUE) {
    var PARSED = MAILPARSE(TYPEVALUE, FLATMESSAGE);
    if (PARSED.ok !== true) {
      var VALIDATIONERROR = new Error('[MAILACTOR] Message validation failed for ' + RECIPIENT + ': ' +
        PARSED.error.reason + ' at ' + String(PARSED.error.path) + ' (type ' + TYPE + ')');
      VALIDATIONERROR.diagnostic = {
        KIND: 'mailactor-message-invalid', RECIPIENT: RECIPIENT, TYPE: TYPE,
        ERROR: PARSED.error, EXPECTED: typeof TYPEVALUE.structure === 'function' ? TYPEVALUE.structure() : null,
        ORIGIN: CONTEXT || null
      };
      throw VALIDATIONERROR;
    }
  } else if (IFACES && Object.keys(IFACES).length > 0) {
    throw new Error('[MAILACTOR] Message validation failed for ' + RECIPIENT + ': unknown message type: ' + TYPE);
  }

  // Response envelopes resolve pending expectations immediately in memory
  if (TAG && EXPECTATIONS[TAG] && EXPECTATIONS[TAG].STATUS === 'PENDING' &&
      typeof GETRESPONSETYPES === 'function' && GETRESPONSETYPES()[TYPE] === true) {
    RESOLVEEXPECTATION(TAG, FLATMESSAGE);
    return Promise.resolve(TAG);
  }

  var STRATEGY = INFERDISPATCHSTRATEGY(RECIPIENT, TYPE, FLATMESSAGE, SENDER, TAG, RESPONSESPEC);
  if (STRATEGY.suppress === true) return Promise.resolve(TAG);
  if (STRATEGY.batch === true) {
    ENQUEUEBATCH(RECIPIENT, TYPE, FLATMESSAGE, TAG, SENDER, RESPONSESPEC);
    return Promise.resolve(TAG);
  }
  if (STRATEGY.route === 'broadcast' || RECIPIENT === 'BROADCAST') {
    if (GETBROADCASTTYPES()[TYPE] === true) DISPATCHBROADCAST(FLATMESSAGE);
    return Promise.resolve(TAG);
  }

  // Fast direct microtask delivery when caller expects a Promise response or actor handler is bound
  var CONSUMER = GETACTORCONSUMER(RECIPIENT);
  if (typeof CONSUMER === 'function') {
    var INSTALLER = function (stagedmessage) {
      var stagedspec = stagedmessage && stagedmessage.RESPONSESPEC;
      if (stagedspec && stagedmessage.TAG) {
        CREATEEXPECTATION(stagedmessage.TAG, RECIPIENT, stagedmessage.SENDER || 'system', stagedmessage.TYPE, stagedmessage.CONTEXT || null, stagedspec);
      }
    };
    return DISPATCHTOACTOR(RECIPIENT, CONSUMER, FLATMESSAGE, INSTALLER);
  }

  // In-memory Redis-style mailbox queue (no DBACTOR / localStorage blocking!)
  var IFACEHANDLER = RESOLVEHANDLER(RECIPIENT, TYPE);
  if (typeof IFACEHANDLER === 'function') {
    var ENV = (typeof GETACTORSTATE === 'function') ? (GETACTORSTATE(RECIPIENT) || {}) : {};
    return Promise.resolve().then(function () { return INVOKEHANDLER(RECIPIENT, ENV, FLATMESSAGE); })
      .then(function (OUT) { return (OUT && OUT.result !== undefined) ? OUT.result : TAG; });
  }
  MAILMEMENQUEUE(RECIPIENT, FLATMESSAGE);
  return MAILMEMDRAIN(RECIPIENT).then(function () { return TAG; });
}

function SENDRESPONSE(RECIPIENT, TAG, RESULT, SENDER, RESPONSETYPE) {
  if (RESPONSETYPE === undefined) throw new Error('[SENDRESPONSE] responseType is required');
  var TYPEVALUE = (typeof RESPONSETYPE === 'function') ? RESPONSETYPE : GETMESSAGETYPE(RESPONSETYPE);
  if (!TYPEVALUE) throw new Error('[SENDRESPONSE] unknown response type: ' + RESPONSETYPE);
  SENDINSTRUCTION(RECIPIENT, TYPEVALUE, { RESULT: RESULT }, TAG, SENDER, undefined, null, 'mailbox');
}

var MAILUNOPENEDCOUNT = 0;
var MAILOPENEDCOUNT = 0;
var MAILCONSUMERBOOTED = true;

function MAILCONSUMERSTEP() {
  Object.keys(MAILMEM.QUEUES).forEach(function (R) {
    if (Array.isArray(MAILMEM.QUEUES[R]) && MAILMEM.QUEUES[R].length > 0) MAILMEMDRAIN(R);
  });
}
function MAILGCSTEP() { return Promise.resolve(); }
function MAILREADSTEP() { return Promise.resolve(MAILCONSUMERSTEP()); }
function MAILCONSUMEONE(KEY) {
  var MESSAGE = MAILMEMGET(KEY);
  if (MESSAGE === null) return Promise.resolve();
  MAILMEMDEL(KEY);
  MAILOPENEDCOUNT = MAILOPENEDCOUNT + 1;
  return Promise.resolve().then(function () { return MAILDELIVER(MESSAGE); });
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
  if (STRATEGY.route === 'broadcast' || RECIPIENT === 'BROADCAST') { DISPATCHBROADCAST(MESSAGE); return; }
  var CONSUMER = GETACTORCONSUMER(RECIPIENT);
  if (typeof CONSUMER === 'function') { DISPATCHTOACTOR(RECIPIENT, CONSUMER, MESSAGE); return; }
  var HANDLER = RESOLVEHANDLER(RECIPIENT, TYPE);
  if (typeof HANDLER === 'function') {
    INVOKEHANDLER(RECIPIENT, (typeof GETACTORSTATE === 'function' ? GETACTORSTATE(RECIPIENT) : {}) || {}, MESSAGE);
    return;
  }
  logwarn(MAILSTATE, '[MAILACTOR]', 'DISCARDED UNROUTABLE ENVELOPE:', TYPE, TAG);
}

var MAILCONSUMERINTERVALID = null;
function MAILCONSUMERSCHEDULE() {
  // Microtask-driven mailbox needs no polling interval; backup runs asynchronously via MAILRTSCHEDULE.
  MAILCONSUMERINTERVALID = null;
}

function mailactorregister() {
  STORETYPE = messagetype('STORE', { KEY: stringtype(), VALUE: anytype() });
  RESTORETYPE = messagetype('RESTORE', { KEY: stringtype() });
  LISTTYPE = messagetype('LIST', {});
  DELETETYPE = messagetype('DELETE', { KEY: stringtype() });
  DBRESULTTYPE = messagetype('DBRESULT', {});
  REGISTERMESSAGETYPE(STORETYPE);
  REGISTERMESSAGETYPE(RESTORETYPE);
  REGISTERMESSAGETYPE(LISTTYPE);
  REGISTERMESSAGETYPE(DELETETYPE);
  REGISTERMESSAGETYPE(DBRESULTTYPE);
  REGISTERRESPONSETYPE('DBRESULT');
  DBVERBOSITYCONSTANTS = createverbosityconstants();
  DBSTATE = { level: DBVERBOSITYCONSTANTS.INFO };
  REGISTERDISPATCH('DBACTOR', DBBEHAVIOR);
  MAILVERBOSITYCONSTANTS = createverbosityconstants();
  MAILSTATE = { level: MAILVERBOSITYCONSTANTS.INFO };
  PINGTYPE = messagetype('PING', { SENDER: optionaltype(stringtype()), TAG: optionaltype(stringtype()) });
  RESPONSETYPE = messagetype('RESPONSE', {});
  SENDTYPE = messagetype('SEND', { RECIPIENT: stringtype(), MESSAGE: objecttype() });
  ACKTYPE = messagetype('ACK', { RECIPIENT: stringtype(), IDS: arraytype() });
  REGISTERMESSAGETYPE(RESPONSETYPE);
  REGISTERMESSAGETYPE(SENDTYPE);
  REGISTERMESSAGETYPE(ACKTYPE);
  REGISTERRESPONSETYPE('RESPONSE');
  MAILACTORENVELOPEKEYS = MESSAGEENVELOPEKEYS;
  BLOCKEXECUTEDTYPE = messagetype('BLOCKEXECUTED', {
    PIPELINEID: optionaltype(stringtype()), STAGEPATH: optionaltype(arraytype()),
    ELEMENTID: optionaltype(stringtype()), TOKEN: optionaltype(stringtype()), RESULT: objecttype()
  });
  REGISTERACTORMESSAGE('BROADCAST', BLOCKEXECUTEDTYPE, null);
  BLOCKFAILEDTYPE = messagetype('BLOCKFAILED', {
    PIPELINEID: optionaltype(stringtype()), STAGEPATH: optionaltype(arraytype()),
    ELEMENTID: optionaltype(stringtype()), TOKEN: optionaltype(stringtype()),
    ERROR: stringtype(), DIAGNOSTIC: objecttype()
  });
  REGISTERACTORMESSAGE('BROADCAST', BLOCKFAILEDTYPE, null);
}
