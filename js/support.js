var ACTORCONSUMERS = {};

function REGISTERDISPATCH(ACTORNAME, BEHAVIOR) {
  if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
    throw new Error('[REGISTERDISPATCH] ACTORNAME must be a non-empty string');
  }
  if (typeof BEHAVIOR !== 'function') {
    throw new Error('[REGISTERDISPATCH] BEHAVIOR must be a function');
  }
  var WRAPPED = function (ENV, MESSAGE) {
    return Promise.resolve().then(function () {
      return BEHAVIOR(ENV, MESSAGE);
    });
  };
  ACTORCONSUMERS[ACTORNAME] = WRAPPED;
  return WRAPPED;
}

var ACTORAFTERHOOKSREF = { current: Object.freeze({}) };

function REGISTERACTORAFTERHOOK(ACTORNAME, FN) {
  if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
    throw new Error('[REGISTERACTORAFTERHOOK] ACTORNAME must be a non-empty string');
  }
  if (typeof FN !== 'function') {
    throw new Error('[REGISTERACTORAFTERHOOK] FN must be a function');
  }
  var CURRENT = ACTORAFTERHOOKSREF.current;
  var LIST = Object.prototype.hasOwnProperty.call(CURRENT, ACTORNAME) ? CURRENT[ACTORNAME] : [];
  var NEXT = {};
  copykeys(CURRENT, NEXT);
  NEXT[ACTORNAME] = Object.freeze(LIST.concat([FN]));
  ACTORAFTERHOOKSREF.current = Object.freeze(NEXT);
  return FN;
}

function GETACTORAFTERHOOKS(ACTORNAME) {
  var CURRENT = ACTORAFTERHOOKSREF.current;
  return Object.prototype.hasOwnProperty.call(CURRENT, ACTORNAME) ? CURRENT[ACTORNAME] : [];
}

function DISPATCHAFTERHOOKS(ACTORNAME, ENV, MESSAGE, OUT) {
  var HOOKS = GETACTORAFTERHOOKS(ACTORNAME);
  var RESULT = ENV;
  for (var i = 0; i < HOOKS.length; i += 1) {
    try {
      var NEXTENV = HOOKS[i](ENV, MESSAGE, OUT);
      if (NEXTENV !== undefined) RESULT = NEXTENV;
    } catch (E) { }
  }
  return RESULT;
}

var WORLDMAPACTORNAME = 'WORLDMAPACTOR';

// [Actor] The world map is the environment every actor acts in. One owner (the world
// map actor), one writer (a message carrying UPDATES or FN), and readers that ask for
// it the way they ask for anything else — by sending a message. An actor's state is a
// slot inside it, so state and environment are one store and never two copies.
var WORLDMAPREF = { current: Object.freeze({}) };

function GETENVFROMWORLDMAP() {
  return WORLDMAPREF.current;
}

function UPDATEWORLDMAP(ENV) {
  var NEXT = Object.freeze(ENV && typeof ENV === 'object' ? ENV : {});
  WORLDMAPREF.current = NEXT;
  // [Actor] Every change of the world is announced to whoever asked for it: an
  // observer is a request answered by push, and push is how the env leaves its
  // owner. No actor reads another's state to learn it.
  (NEXT.OBSERVERS || []).forEach(function (OBSERVER) {
    try { OBSERVER(NEXT); } catch (ERR) { }
  });
  return NEXT;
}

function READWORLDMAP(PATH) {
  var NOW = WORLDMAPREF.current;
  if (typeof PATH !== 'string' || PATH.length === 0) return NOW;
  var KEYS = PATH.split('.');
  var AT = NOW;
  var K = 0;
  while (K < KEYS.length && AT !== null && AT !== undefined) {
    AT = typeof AT === 'object' ? AT[KEYS[K]] : undefined;
    K = K + 1;
  }
  return AT;
}

// [Actor] Registration tables are never patched: slots and observers are registered
// one at a time, so a patch written before a registration cannot undo it.
var WORLDMAPREGISTRATIONS = { ACTOR: true, OBSERVERS: true };

function MERGEWORLDMAP(PATCH) {
  if (PATCH === null || typeof PATCH !== 'object') return WORLDMAPREF.current;
  var NOW = WORLDMAPREF.current;
  var NEXT = {};
  copykeys(NOW, NEXT);
  Object.keys(PATCH).forEach(function (K) {
    if (WORLDMAPREGISTRATIONS[K] !== true) NEXT[K] = PATCH[K];
  });
  if (PATCH.ACTOR !== null && typeof PATCH.ACTOR === 'object') {
    var SLOTS = {};
    copykeys(NOW.ACTOR || {}, SLOTS);
    Object.keys(PATCH.ACTOR).forEach(function (K) { SLOTS[K] = PATCH.ACTOR[K]; });
    NEXT.ACTOR = SLOTS;
  }
  if (Array.isArray(PATCH.OBSERVERS)) {
    var SEEN = NOW.OBSERVERS || [];
    PATCH.OBSERVERS.forEach(function (OBS) { if (SEEN.indexOf(OBS) === -1) SEEN = SEEN.concat([OBS]); });
    NEXT.OBSERVERS = SEEN;
  }
  return UPDATEWORLDMAP(NEXT);
}

// [Actor] The task discipline in one place: look at the world, act, publish what
// changed. Nothing reads the world without writing it back.
function WITHWORLDMAP(WORK) {
  var BEFORE = WORLDMAPREF.current;
  var RESULT = WORK(BEFORE);
  var AFTER = (RESULT !== null && typeof RESULT === 'object' && RESULT.ENV !== undefined)
    ? RESULT.ENV
    : BEFORE;
  if (AFTER !== BEFORE) MERGEWORLDMAP(AFTER);
  return RESULT;
}

// [Actor] Registration is message dispatch and nothing else: one mechanism, one
// registry — the slot table of the world map.
function REGISTERSLOT(ACTORNAME, SLOT) {
  if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
    throw new Error('[REGISTERSLOT] ACTORNAME must be a non-empty string');
  }
  if (SLOT === undefined) throw new Error('[REGISTERSLOT] SLOT must be a value');
  var NOW = WORLDMAPREF.current;
  var SLOTS = {};
  copykeys(NOW.ACTOR || {}, SLOTS);
  SLOTS[ACTORNAME] = SLOT;
  var NEXT = {};
  copykeys(NOW, NEXT);
  NEXT.ACTOR = SLOTS;
  return UPDATEWORLDMAP(NEXT);
}

function GETSLOT(ACTORNAME) {
  var SLOTS = READWORLDMAP('ACTOR');
  return SLOTS !== null && typeof SLOTS === 'object' ? SLOTS[ACTORNAME] : undefined;
}

function REGISTERACTORSTATE(ACTORNAME, INITIAL) {
  if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
    throw new Error('[REGISTERACTORSTATE] ACTORNAME must be a non-empty string');
  }
  if (ACTORNAME === WORLDMAPACTORNAME) return UPDATEWORLDMAP(INITIAL);
  var EXISTING = GETSLOT(ACTORNAME);
  if (EXISTING !== undefined) return EXISTING;
  return REGISTERSLOT(ACTORNAME, INITIAL === undefined ? {} : INITIAL);
}

// [Actor] Reading an actor's state reads its slot in the world map, so there is one
// value of the world at any moment and no actor can be looking at an older one.
function GETACTORSTATE(ACTORNAME) {
  if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
    throw new Error('[GETACTORSTATE] ACTORNAME must be a non-empty string');
  }
  if (ACTORNAME === WORLDMAPACTORNAME) return WORLDMAPREF.current;
  return GETSLOT(ACTORNAME);
}

function SETACTORSTATE(ACTORNAME, ENV) {
  if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
    throw new Error('[SETACTORSTATE] ACTORNAME must be a non-empty string');
  }
  if (ACTORNAME === WORLDMAPACTORNAME) return UPDATEWORLDMAP(ENV);
  REGISTERSLOT(ACTORNAME, ENV === undefined ? {} : ENV);
  return ENV;
}

function SETWORLDMAPVERBOSITY(LVL) {
  if (LVL === undefined) return WORLDMAPREF.current;
  // [Actor] Even configuration travels as a message: the world map is asked to
  // change, never changed from outside.
  if (typeof SENDINSTRUCTION === 'function') {
    SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'VERBOSITY', VALUE: LVL }] });
    return WORLDMAPREF.current;
  }
  var NEXT = {};
  copykeys(WORLDMAPREF.current, NEXT);
  NEXT.VERBOSITY = LVL;
  return UPDATEWORLDMAP(NEXT);
}

function ENSUREENVSLICE(ENV, SLICENAME, INITFN) {
  var E = ENV || {};
  if (E[SLICENAME] !== undefined && E[SLICENAME] !== null) return E;
  var SLICE = (typeof INITFN === 'function') ? INITFN() : {};
  var NEXT = {};
  Object.keys(E).forEach(function (K) { NEXT[K] = E[K]; });
  NEXT[SLICENAME] = SLICE;
  return NEXT;
}

function DISPATCHPROJECT(VALUE, MESSAGE, ACTORNAME) {
  var OUT = { ENV: undefined, RESPONSE: undefined };
  if (VALUE === undefined || VALUE === true || VALUE === false) return OUT;
  if (VALUE === null) return OUT;
  if (typeof VALUE !== 'object') return OUT;
  if (Object.prototype.hasOwnProperty.call(VALUE, 'ENV') ||
      Object.prototype.hasOwnProperty.call(VALUE, 'RESPONSE')) {
    if (Object.prototype.hasOwnProperty.call(VALUE, 'ENV')) OUT.ENV = VALUE.ENV;
    if (Object.prototype.hasOwnProperty.call(VALUE, 'RESPONSE')) OUT.RESPONSE = VALUE.RESPONSE;
    return OUT;
  }
  OUT.ENV = VALUE;
  return OUT;
}

// [Actor] What a behaviour returns is its own slot; only WORLDMAPACTOR publishes the
// world itself. Everything lands in the same store — the world map.
function DISPATCHPUBLISH(ACTORNAME, ENV) {
  if (ENV === undefined || ENV === null) return;
  if (ACTORNAME === WORLDMAPACTORNAME) {
    UPDATEWORLDMAP(ENV);
    return;
  }
  SETACTORSTATE(ACTORNAME, ENV);
}

function DISPATCHRESPOND(MESSAGE, RESPONSE, ACTORNAME) {
  if (MESSAGE && MESSAGE.WAITMODE === 'promise') return;
  if (RESPONSE !== undefined && MESSAGE.SENDER && MESSAGE.TAG) {
    var RESPONSESPEC = MESSAGE.RESPONSESPEC || MESSAGE.responseSpec;
    var RESPONSETYPE = (RESPONSESPEC && (RESPONSESPEC.responsetype || RESPONSESPEC.responseType)) || 'response';
    SENDRESPONSE(MESSAGE.SENDER, MESSAGE.TAG, RESPONSE, ACTORNAME, RESPONSETYPE);
  }
  if (MESSAGE && MESSAGE.CCC_TOKEN !== undefined && typeof CCCNOTIFY === 'function') {
    CCCNOTIFY(MESSAGE.CCC_TOKEN, {
      TYPE: MESSAGE.TYPE,
      TAG: MESSAGE.TAG,
      SENDER: MESSAGE.SENDER,
      RESPONSE: RESPONSE
    });
  }
}

function DISPATCHINSTALL(INSTALLER, MESSAGE) {
  if (MESSAGE && MESSAGE.WAITMODE === 'promise') return;
  if (typeof INSTALLER === 'function') {
    INSTALLER(MESSAGE);
  }
}

function DISPATCHTOACTOR(ACTORNAME, BEHAVIOR, MESSAGE, INSTALLER) {
  if (typeof BEHAVIOR !== 'function') {
    return Promise.reject(new Error('[DISPATCHTOACTOR] BEHAVIOR must be a function'));
  }
  var ENV = GETACTORSTATE(ACTORNAME);
  if (ENV === undefined) ENV = {};
  // [Actor] Publish in the same turn the behaviour returns: a deferred publish
  // would write an env read before someone else's update and silently undo it.
  function PUBLISH(RESOLVED) {
    var OUT = DISPATCHPROJECT(RESOLVED, MESSAGE, ACTORNAME);
    DISPATCHPUBLISH(ACTORNAME, OUT.ENV);
    DISPATCHINSTALL(INSTALLER, MESSAGE);
    DISPATCHRESPOND(MESSAGE, OUT.RESPONSE, ACTORNAME);
    return RESOLVED;
  }
  var RESOLVED;
  try {
    RESOLVED = BEHAVIOR(ENV, MESSAGE);
  } catch (ERR) {
    return Promise.reject(ERR);
  }
  if (RESOLVED !== null && typeof RESOLVED === 'object' && typeof RESOLVED.then === 'function') {
    return RESOLVED.then(PUBLISH);
  }
  return Promise.resolve(PUBLISH(RESOLVED));
}

function DISPATCHIMMUTABLE(ACTORNAME, BEHAVIOR, MESSAGE) {
  if (typeof BEHAVIOR !== 'function') {
    return Promise.reject(new Error('[DISPATCHIMMUTABLE] BEHAVIOR must be a function'));
  }
  return Promise.resolve().then(function () {
    var ENV = GETACTORSTATE(ACTORNAME);
    if (ENV === undefined) ENV = {};
    return BEHAVIOR(ENV, MESSAGE);
  });
}

function SETRENDERACTOR(REGISTRY, ACTOR) {
  if (!REGISTRY || typeof REGISTRY !== 'object') {
    throw new Error('[SETRENDERACTOR] REGISTRY must be an object');
  }
  var CURRENT = REGISTRY.current || Object.freeze({});
  var NEXT = {};
  copykeys(CURRENT, NEXT);
  NEXT.RENDERACTOR = ACTOR;
  REGISTRY.current = Object.freeze(NEXT);
  return REGISTRY;
}

function GETRENDERACTOR(REGISTRY) {
  if (!REGISTRY || typeof REGISTRY !== 'object' || !REGISTRY.current) return null;
  return REGISTRY.current.RENDERACTOR || null;
}

function CREATETRIGGERREGISTRY() {
  return { current: Object.freeze({}) };
}

function REGISTERTRIGGER(REGISTRY, KEY, VALUE) {
  if (!REGISTRY || typeof REGISTRY !== 'object' || !REGISTRY.current) {
    throw new Error('[REGISTERTRIGGER] REGISTRY must be a trigger-registry value');
  }
  if (typeof KEY !== 'string' || KEY.length === 0) {
    throw new Error('[REGISTERTRIGGER] KEY must be a non-empty string');
  }
  var CURRENT = REGISTRY.current;
  var NEXT = {};
  copykeys(CURRENT, NEXT);
  NEXT[KEY] = VALUE;
  REGISTRY.current = Object.freeze(NEXT);
  return VALUE;
}

function UNREGISTERTRIGGER(REGISTRY, KEY) {
  if (!REGISTRY || typeof REGISTRY !== 'object' || !REGISTRY.current) return false;
  if (typeof KEY !== 'string' || KEY.length === 0) return false;
  var CURRENT = REGISTRY.current;
  if (!Object.prototype.hasOwnProperty.call(CURRENT, KEY)) return false;
  var NEXT = {};
  Object.keys(CURRENT).forEach(function (K) {
    if (K !== KEY) NEXT[K] = CURRENT[K];
  });
  REGISTRY.current = Object.freeze(NEXT);
  return true;
}

function GETTRIGGERMAP(REGISTRY) {
  if (!REGISTRY || typeof REGISTRY !== 'object') return {};
  return REGISTRY.current || {};
}

function CREATEGARBAGECOLLECTOR() {
  return { OBJECTS: Object.freeze([]), NEXTID: 1 };
}

function REGISTEROBJECT(GC, OBJ) {
  if (!GC || typeof GC !== 'object' || !Array.isArray(GC.OBJECTS)) {
    throw new Error('[REGISTEROBJECT] GC must be a garbage-collector value');
  }
  if (!OBJ || typeof OBJ !== 'object') {
    throw new Error('[REGISTEROBJECT] OBJ must be an object');
  }
  var ID = (OBJ.ID !== undefined) ? OBJ.ID : ('GCO' + (GC.NEXTID));
  var ENTRY = {};
  Object.keys(OBJ).forEach(function (K) { ENTRY[K] = OBJ[K]; });
  ENTRY.ID = ID;
  if (ENTRY.SENTCOUNT === undefined) ENTRY.SENTCOUNT = 0;
  if (ENTRY.RECEIVEDCOUNT === undefined) ENTRY.RECEIVEDCOUNT = 0;
  GC.OBJECTS = Object.freeze(GC.OBJECTS.concat([ENTRY]));
  if (OBJ.ID === undefined) GC.NEXTID = GC.NEXTID + 1;
  return ID;
}

function LISTOBJECTS(GC) {
  if (!GC || !Array.isArray(GC.OBJECTS)) return [];
  return GC.OBJECTS.slice();
}

function gcfindobject(GC, ID) {
  if (!GC || !Array.isArray(GC.OBJECTS)) return null;
  var FOUND = null;
  GC.OBJECTS.some(function (O) {
    if (O && O.ID === ID) { FOUND = O; return true; }
    return false;
  });
  return FOUND;
}

function INCREMENTSENT(GC, ID, N) {
  var O = gcfindobject(GC, ID);
  if (!O) return 0;
  var DELTA = (typeof N === 'number' && N > 0) ? N : 1;
  var NEXT = {};
  Object.keys(O).forEach(function (K) { NEXT[K] = O[K]; });
  NEXT.SENTCOUNT = (O.SENTCOUNT || 0) + DELTA;
  GC.OBJECTS = Object.freeze(GC.OBJECTS.map(function (X) {
    return (X && X.ID === ID) ? NEXT : X;
  }));
  return NEXT.SENTCOUNT;
}

function COLLECTENDED(GC) {
  if (!GC || !Array.isArray(GC.OBJECTS)) return 0;
  var BEFORE = GC.OBJECTS.length;
  var NEXT = GC.OBJECTS.filter(function (O) {
    if (!O) return false;
    var TERMINAL = O.STATUS === 'EXECUTED' || O.STATUS === 'FAILED' ||
                   O.STATUS === 'CANCELLED' || O.STATUS === 'STOPPED' ||
                   O.STATUS === 'SETTLED';
    if (!TERMINAL) return true;
    return (O.RECEIVEDCOUNT || 0) < (O.SENTCOUNT || 0);
  });
  GC.OBJECTS = Object.freeze(NEXT);
  return BEFORE - NEXT.length;
}

var SCRIPTLOADTIMEOUTREF = { current: 5000 };

function GETSCRIPTLOADTIMEOUT() { return SCRIPTLOADTIMEOUTREF.current; }

function SETSCRIPTLOADTIMEOUT(MS) {
  if (typeof MS !== 'number' || MS <= 0 || Math.floor(MS) !== MS) {
    throw new Error('[SETSCRIPTLOADTIMEOUT] MS must be a positive integer');
  }
  var MAILBOX = (typeof mailboxresolve === 'function') ? mailboxresolve('expectationtimeout') : null;
  if (MAILBOX !== null && MS >= MAILBOX) {
    throw new Error('[SETSCRIPTLOADTIMEOUT] MS must be strictly smaller than expectationtimeout');
  }
  SCRIPTLOADTIMEOUTREF.current = MS;
  return MS;
}

var POLLERRECIPIENTSREF = { current: Object.freeze({ BLOCKCOMPILER: true }) };

function GETPOLLERRECIPIENTS() { return POLLERRECIPIENTSREF.current; }
var POLLERRECIPIENTSET = makesetregistry(POLLERRECIPIENTSREF, 'REGISTERPOLLERRECIPIENT');
function REGISTERPOLLERRECIPIENT(NAME) { return POLLERRECIPIENTSET.REGISTER(NAME); }
var BROADCASTRECIPIENTSREF = { current: Object.freeze({ BROADCAST: true }) };

function GETBROADCASTRECIPIENTS() { return BROADCASTRECIPIENTSREF.current; }
var BROADCASTRECIPIENTSET = makesetregistry(BROADCASTRECIPIENTSREF, 'REGISTERBROADCASTRECIPIENT');
function REGISTERBROADCASTRECIPIENT(NAME) { return BROADCASTRECIPIENTSET.REGISTER(NAME); }
var SUPPRESSIBLETYPESREF = { current: Object.freeze({}) };

function GETSUPPRESSIBLETYPES() { return SUPPRESSIBLETYPESREF.current; }
var SUPPRESSIBLETYPESET = makesetregistry(SUPPRESSIBLETYPESREF, 'REGISTERSUPPRESSIBLETYPE');
function REGISTERSUPPRESSIBLETYPE(TYPE) { return SUPPRESSIBLETYPESET.REGISTER(TYPE); }
var BATCHABLETYPESREF = { current: Object.freeze({}) };

function GETBATCHABLETYPES() { return BATCHABLETYPESREF.current; }
var BATCHABLETYPESET = makesetregistry(BATCHABLETYPESREF, 'REGISTERBATCHABLETYPE');
function REGISTERBATCHABLETYPE(TYPE) { return BATCHABLETYPESET.REGISTER(TYPE); }
var BATCHWINDOWSREF = { current: Object.freeze({}) };

function GETBATCHWINDOWS() { return BATCHWINDOWSREF.current; }
function SETBATCHWINDOW(TYPE, MS) {
  if (typeof TYPE !== 'string' || TYPE.length === 0) {
    throw new Error('[SETBATCHWINDOW] TYPE must be a non-empty string');
  }
  if (typeof MS !== 'number' || MS < 0 || Math.floor(MS) !== MS) {
    throw new Error('[SETBATCHWINDOW] MS must be a non-negative integer');
  }
  var CURRENT = BATCHWINDOWSREF.current;
  var NEXT = {};
  copykeys(CURRENT, NEXT);
  NEXT[TYPE] = MS;
  BATCHWINDOWSREF.current = Object.freeze(NEXT);
  return MS;
}

var VERBOSITYTHRESHOLDREF = { current: Object.freeze({ LOGLINE: 'DEBUG' }) };

function GETVERBOSITYTHRESHOLD() { return VERBOSITYTHRESHOLDREF.current; }
function SETVERBOSITYTHRESHOLD(TYPE, LEVEL) {
  if (typeof TYPE !== 'string' || TYPE.length === 0) {
    throw new Error('[SETVERBOSITYTHRESHOLD] TYPE must be a non-empty string');
  }
  var CURRENT = VERBOSITYTHRESHOLDREF.current;
  var NEXT = {};
  copykeys(CURRENT, NEXT);
  NEXT[TYPE] = LEVEL;
  VERBOSITYTHRESHOLDREF.current = Object.freeze(NEXT);
  return LEVEL;
}

function INFERDISPATCHSTRATEGY(RECIPIENT, TYPE, PAYLOAD, SENDER, TAG, RESPONSESPEC) {
  var POLLERS = GETPOLLERRECIPIENTS();
  var BROADCASTERS = GETBROADCASTRECIPIENTS();
  var SUPPRESSIBLE = GETSUPPRESSIBLETYPES();
  var BATCHABLE = GETBATCHABLETYPES();
  var THRESHOLD = GETVERBOSITYTHRESHOLD();
  var RESPONSETYPES = (typeof GETRESPONSETYPES === 'function') ? GETRESPONSETYPES() : {};

  if (RESPONSETYPES[TYPE] === true) {
    return { route: 'mailbox', batch: false, suppress: false, reason: 'response-type' };
  }
  if (POLLERS[RECIPIENT] === true) {
    return { route: 'mailbox', batch: false, suppress: false, reason: 'poller-recipient' };
  }
  if (BROADCASTERS[RECIPIENT] === true) {
    return { route: 'broadcast', batch: false, suppress: false, reason: 'broadcast-recipient' };
  }
  if (Object.prototype.hasOwnProperty.call(ACTORCONSUMERS, RECIPIENT)) {
    if (BATCHABLE[TYPE] === true) {
      return { route: 'direct', batch: true, suppress: false, reason: 'batchable-to-actor' };
    }
    return { route: 'direct', batch: false, suppress: false, reason: 'known-actor' };
  }
  if (SUPPRESSIBLE[TYPE] === true) {
    var level = THRESHOLD[TYPE];
    var current = (typeof getverbosity === 'function') ? getverbosity(blockcompilerstate) : null;
    var levelval = (typeof resolvelevel === 'function') ? resolvelevel(level) : null;
    if (current !== null && levelval !== null && current < levelval) {
      return { route: 'mailbox', batch: false, suppress: true, reason: 'suppressed-below-threshold' };
    }
  }
  if (BATCHABLE[TYPE] === true) {
    return { route: 'mailbox', batch: true, suppress: false, reason: 'batchable-to-mailbox' };
  }
  return { route: 'mailbox', batch: false, suppress: false, reason: 'fallback' };
}

var RESPONSETYPESREF = { current: Object.freeze({}) };

function GETRESPONSETYPES() { return RESPONSETYPESREF.current; }

var RESPONSETYPESET = makesetregistry(RESPONSETYPESREF, 'REGISTERRESPONSETYPE');
function REGISTERRESPONSETYPE(TYPE) { return RESPONSETYPESET.REGISTER(TYPE); }
var CCCREGISTRYREF = { current: Object.freeze({}) };

function REGISTERCCCHANDLER(TOKEN, HANDLER) {
  if (typeof TOKEN !== 'string' || TOKEN.length === 0) {
    throw new Error('[REGISTERCCCHANDLER] TOKEN must be a non-empty string');
  }
  if (typeof HANDLER !== 'function') {
    throw new Error('[REGISTERCCCHANDLER] HANDLER must be a function');
  }
  var CURRENT = CCCREGISTRYREF.current;
  var NEXT = {};
  copykeys(CURRENT, NEXT);
  NEXT[TOKEN] = HANDLER;
  CCCREGISTRYREF.current = Object.freeze(NEXT);
  return HANDLER;
}

function UNREGISTERCCCHANDLER(TOKEN) {
  if (typeof TOKEN !== 'string' || TOKEN.length === 0) return false;
  var CURRENT = CCCREGISTRYREF.current;
  if (!Object.prototype.hasOwnProperty.call(CURRENT, TOKEN)) return false;
  var NEXT = {};
  Object.keys(CURRENT).forEach(function (K) { if (K !== TOKEN) NEXT[K] = CURRENT[K]; });
  CCCREGISTRYREF.current = Object.freeze(NEXT);
  return true;
}

function CCCNOTIFY(TOKEN, SIGNAL) {
  if (typeof TOKEN !== 'string' || TOKEN.length === 0) return;
  var CURRENT = CCCREGISTRYREF.current;
  var HANDLER = CURRENT[TOKEN];
  if (typeof HANDLER !== 'function') return;
  try { HANDLER(SIGNAL); } catch (E) {  }
}

var BATCHBUFFERS = {};

function BATCHKEY(RECIPIENT, TYPE) {
  return RECIPIENT + '\u0000' + TYPE;
}

function ENQUEUEBATCH(RECIPIENT, TYPE, MESSAGE, TAG, SENDER, RESPONSESPEC) {
  var KEY = BATCHKEY(RECIPIENT, TYPE);
  if (!BATCHBUFFERS[KEY]) {
    BATCHBUFFERS[KEY] = { RECIPIENT: RECIPIENT, TYPE: TYPE, ITEMS: [], TIMER: null };
  }
  var BUF = BATCHBUFFERS[KEY];
  BUF.ITEMS.push({ MESSAGE: MESSAGE, TAG: TAG, SENDER: SENDER, RESPONSESPEC: RESPONSESPEC });
  if (BUF.TIMER === null) {
    var WINDOWS = GETBATCHWINDOWS();
    var MS = (typeof WINDOWS[TYPE] === 'number') ? WINDOWS[TYPE] : 0;
    BUF.TIMER = setTimeout(function () { FLUSHBATCH(KEY); }, MS);
  }
  return TAG;
}

function FLUSHBATCH(KEY) {
  var BUF = BATCHBUFFERS[KEY];
  if (!BUF) return;
  delete BATCHBUFFERS[KEY];
  var ITEMS = BUF.ITEMS;
  if (ITEMS.length === 0) return;
  var FIRST = ITEMS[0];
  var FLAT = {
    TYPE: BUF.TYPE,
    SENDER: FIRST.SENDER || 'system',
    TAG: FIRST.TAG,
    ITEMS: ITEMS.map(function (it) { return it.MESSAGE; })
  };
  if (FIRST.RESPONSESPEC) FLAT.RESPONSESPEC = FIRST.RESPONSESPEC;
  var CONSUMER = ACTORCONSUMERS[BUF.RECIPIENT];
  if (typeof CONSUMER === 'function') {
    DISPATCHTOACTOR(BUF.RECIPIENT, CONSUMER, FLAT);
  } else if (typeof SENDINSTRUCTION === 'function') {
    SENDINSTRUCTION(BUF.RECIPIENT, BUF.TYPE, FLAT, FLAT.TAG, FLAT.SENDER);
  }
}

function makesetregistry(ref, tag) {
  function register(name) {
    if (typeof name !== 'string' || name.length === 0) {
      throw new Error('[' + tag + '] NAME must be a non-empty string');
    }
    var current = ref.current;
    if (current[name] === true) return name;
    var next = {};
    Object.keys(current).forEach(function (k) { next[k] = current[k]; });
    next[name] = true;
    ref.current = Object.freeze(next);
    return name;
  }
  function unregister(name) {
    if (typeof name !== 'string' || name.length === 0) return false;
    var current = ref.current;
    if (current[name] !== true) return false;
    var next = {};
    Object.keys(current).forEach(function (k) { if (k !== name) next[k] = current[k]; });
    ref.current = Object.freeze(next);
    return true;
  }
  return { REGISTER: register, UNREGISTER: unregister };
}

function makebehaviour(ACTORNAME) {
  return function (ENV, MESSAGE) {
    var OUT = INVOKEHANDLER(ACTORNAME, ENV, MESSAGE);
    if (OUT.matched !== true) return ENV;
    return OUT.result;
  };
}

function copykeys(SRC, DST) {
  Object.keys(SRC).forEach(function (K) { DST[K] = SRC[K]; });
}
var rawmap = [];
var domrefidcounter = 0;
function generatedomrefid() {
  domrefidcounter += 1;
  return 'domref' + Date.now() + domrefidcounter;
}
function setrawelement(ref, element) {
  rawmap.push({ ref: ref, element: element });
}
function getrawelement(ref) {
  var found = rawmap.filter(function(entry) { return entry.ref === ref; });
  return found.length > 0 ? found[0].element : null;
}
function removerawelementref(ref) {
  rawmap = rawmap.filter(function(entry) { return entry.ref !== ref; });
}
function createdomref(rawelement, actorregistry) {
  if (!rawelement || (typeof HTMLElement !== 'undefined' && !(rawelement instanceof HTMLElement))) {
    if (typeof HTMLElement !== 'undefined') {
      throw new Error('[createdomref] invalid element');
    }
  }
  var getrenderactorfn = (typeof GETRENDERACTOR === 'function') ? GETRENDERACTOR : function() { return { send: function() {} }; };
  var ref = {
    project: function(renderer, data, env) {
      var actor = getrenderactorfn(actorregistry);
      actor.send({
        type: 'render',
        id: generatedomrefid(),
        renderer: renderer,
        data: data,
        env: env || {}
      });
    },
    appendchild: function(childref) {
      var actor = getrenderactorfn(actorregistry);
      actor.send({
        type: 'render',
        id: generatedomrefid(),
        renderer: function() {
          var parent = getrawelement(ref);
          var child = getrawelement(childref);
          if (parent && child) parent.appendChild(child);
        },
        data: {}
      });
    },
    remove: function() {
      var actor = getrenderactorfn(actorregistry);
      actor.send({
        type: 'render',
        id: generatedomrefid(),
        renderer: function() {
          var el = getrawelement(ref);
          if (el && el.parentNode) el.parentNode.removeChild(el);
        },
        data: {}
      });
      removerawelementref(ref);
    }
  };

  setrawelement(ref, rawelement);
  return ref;
}

function removeref(ref) {
  removerawelementref(ref);
}

function isvaliddomref(ref) {
  return ref && typeof ref === 'object' && typeof ref.project === 'function';
}
var typeschema = {
  agent: { dna: { type: 'object', required: true }, pipeline: { type: 'function', required: true } },
  oracledna: { identity: { type: 'object', required: true }, pipeline: { type: 'object', required: true }, presentation: { type: 'object', required: false } },
  layoutcomponent: { key: { type: 'string', required: true }, parent: { type: 'string' }, id: { type: 'string' }, datapath: { type: 'string' } },
  pipeline: { stages: { type: 'array', required: true }, briefcase: { type: 'object', required: false } },
  stage: { id: { type: 'string', required: true }, type: { type: 'string', required: true }, intent: { type: 'string' }, blocks: { type: 'array' }, async: { type: 'boolean' }, briefcase: { type: 'object', required: false } },
  block: { id: { type: 'string', required: true }, type: { type: 'string', required: true }, ref: { type: 'string' }, intent: { type: 'string' }, args: { type: 'array' }, output: { type: 'string' }, target: { type: 'string' }, datapath: { type: 'string' }, mappings: { type: 'object' }, inputs: { type: 'array' }, outputs: { type: 'object' } },
  rewriterspec: { rewriter: { type: 'function', required: true }, label: { type: 'string', required: true } },
  responseadapter: { functionname: { type: 'string', required: true }, registerkey: { type: 'string', required: true }, pipelinesource: { type: 'string', required: true }, targetapiref: { type: 'string', required: true }, validatedfields: { type: 'array' } },
  paramadapter: { functionname: { type: 'string', required: true }, registerkey: { type: 'string', required: true }, pipelinesource: { type: 'string', required: true }, targetapiref: { type: 'string', required: true }, readkeys: { type: 'array', required: true } },
  blockcontract: { id: { type: 'string', required: true }, type: { type: 'string', required: true }, reads: { type: 'array' }, ref: { type: 'string' }, schemaref: { type: 'string' }, responseadapterref: { type: 'string' }, paramsfrom: { type: 'string' }, resultto: { type: 'string' }, datalabel: { type: 'string' }, targetlabel: { type: 'string' }, stylizer: { type: 'function' }, output: { type: 'string' } }
};

function validatefields(value, fieldspecs) {
  if (value == null) return ['VALUE IS NULL OR UNDEFINED'];
  var keys = Object.keys(fieldspecs || {});
  return keys.reduce(function(errors, key) {
    var rules = fieldspecs[key];
    var propvalue = value[key];
    if (rules.required && propvalue == null) {
      errors.push('REQUIRED PROPERTY "' + key + '" IS MISSING');
    } else if (propvalue != null && rules.type) {
      var actual = Array.isArray(propvalue) ? 'array' : typeof propvalue;
      if (actual !== rules.type) {
        errors.push('PROPERTY "' + key + '" MUST BE OF TYPE ' + rules.type + ' (GOT ' + actual + ')');
      }
    }
    return errors;
  }, []);
}

var validate = function(value, schemaname) {
  var schema = typeschema[schemaname];
  if (!schema) return { tag: 'success' };
  var errors = validatefields(value, schema);
  return errors.length
    ? { tag: 'failure', message: 'VALIDATION FAILED FOR SCHEMA "' + schemaname + '": ' + errors.join('; ') }
    : { tag: 'success' };
};

function scannumberend(str, i) {
  if (i >= str.length) return i;
  var c = str.charAt(i);
  if ((c >= '0' && c <= '9') || c === '.') return scannumberend(str, i + 1);
  return i;
}

var stylizercore = {
  createstylizerconstants: function() {
    return Object.freeze({
      safeprops: Object.freeze([
        'color', 'font-family', 'font-size', 'font-weight', 'font-style',
        'line-height', 'text-align', 'cursor', 'letter-spacing', 'word-spacing',
        'text-transform', 'text-decoration', 'font-variant'
      ]),
      blockdisplayvalues: Object.freeze(['block', 'grid']),
      blocktags: Object.freeze([
        'div', 'section', 'article', 'header', 'footer', 'nav', 'p',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li'
      ]),
      defaultmingap: 12,
      defaultminratio: 4.5
    });
  },

  cameltokebab: function(str) {
    if (typeof str !== 'string') return str;
    return str.split('').reduce(function(out, ch) {
      if (ch >= 'A' && ch <= 'Z') {
        return out + '-' + ch.toLowerCase();
      }
      return out + ch;
    }, '');
  },

  kebabcamel: function(str) {
    if (typeof str !== 'string') return str;
    function scan(i, out) {
      if (i >= str.length) return out;
      var ch = str.charAt(i);
      if (ch === '-' && i + 1 < str.length) {
        var next = str.charAt(i + 1);
        if (next >= 'a' && next <= 'z') {
          return scan(i + 2, out + next.toUpperCase());
        }
      }
      return scan(i + 1, out + ch);
    }
    return scan(0, '');
  },

  tokenizewhitespace: function(str) {
    var s = String(str);

    function scan(i, current, tokens) {
      if (i >= s.length) {
        if (current !== '') tokens.push(current);
        return tokens;
      }
      var ch = s.charAt(i);

      if (iswhitespace(ch)) {
        if (current !== '') {
          tokens.push(current);
          current = '';
        }
        return scan(i + 1, current, tokens);
      }
      return scan(i + 1, current + ch, tokens);
    }

    return scan(0, '', []);
  },

  parselength: function(value, referencepx, viewport) {
    if (referencepx === undefined) referencepx = 16;

    var keywordlengths = {
      auto: 1, medium: 1.3, large: 1.5, small: 0.7, tiny: 0.5
    };

    function vpwidth(vp) {
      if (typeof vp === 'number') return vp;
      if (vp && typeof vp.WIDTH === 'number') return vp.WIDTH;
      return 0;
    }
    function vpheight(vp) {
      if (vp && typeof vp.HEIGHT === 'number') return vp.HEIGHT;
      return vpwidth(vp);
    }

    var lengthfactors = {
      px: 1, '': 1,
      '%': function(n, ref) { return (n / 100) * ref; },
      em: function(n, ref) { return n * ref; },
      rem: function(n) { return n * 16; },
      pt: function(n) { return n * (96 / 72); },
      pc: function(n) { return n * 16; },
      in: function(n) { return n * 96; },
      cm: function(n) { return n * (96 / 2.54); },
      mm: function(n) { return n * (96 / 25.4); },
      q: function(n) { return n * (96 / 101.6); },
      vw: function(n, ref, vp) { return (n * vpwidth(vp)) / 100; },
      vh: function(n, ref, vp) { return (n * vpheight(vp)) / 100; },
      vmin: function(n, ref, vp) { return (n * Math.min(vpwidth(vp), vpheight(vp))) / 100; },
      vmax: function(n, ref, vp) { return (n * Math.max(vpwidth(vp), vpheight(vp))) / 100; }
    };

    if (typeof value === 'number') return value;
    if (!value) return 0;
    if (keywordlengths[value] !== undefined) {
      value = referencepx * keywordlengths[value];
    }

    var str = String(value).trim();
    var i = 0;
    if (str.charAt(i) === '+' || str.charAt(i) === '-') i += 1;

    var start = i;
    var end = scannumberend(str, i);

    var numstr = str.slice(start, end);
    var unit = str.slice(end).toLowerCase();
    var num = parseFloat(numstr);

    var factor = lengthfactors[unit];
    if (factor === undefined) {
      return NaN;
    }

    return typeof factor === 'function' ? factor(num, referencepx, viewport) : num * factor;
  },

  computebasespacing: function(viewportwidth, basefontsize) {
    if (basefontsize === undefined) basefontsize = 16;
    var scale = Math.min(1, (viewportwidth || 960) / 960);

    function round(v) { return Math.round(v); }

    return {
      pad: round(16 * scale),
      margin: round(8 * scale),
      listindent: round(24 * scale),
      codepad: round(12 * scale),
      cardpad: round(12 * scale),
      btnpadv: round(8 * scale),
      btnpadh: round(16 * scale),
      gap: round(8 * scale),
      scale: scale
    };
  },

  computepanemaxwidth: function(viewportwidth, panerole) {
    if (typeof viewportwidth !== 'number' || viewportwidth <= 0) viewportwidth = 1024;
    if (panerole === undefined) panerole = 'reading-column';

    var tablet = 960;
    if (viewportwidth < tablet) return Math.round(viewportwidth);

    var spacing = this.computebasespacing(viewportwidth);
    var gutter = 2 * spacing.pad;

    var fontsize = 16;
    var charstarget = 72;
    var charfactor = 0.5;
    var readingwidth = charstarget * fontsize * charfactor;

    var avail = viewportwidth - gutter;
    var result = (panerole === 'app-shell') ? avail : Math.min(avail, readingwidth);
    return Math.round(result);
  },

  parseshorthandlengths: function(value, referencepx, stylizercore) {
    if (!value) return null;
    var tokens = stylizercore.tokenizewhitespace(String(value));
    if (!tokens.length) return null;

    var t = stylizercore.parselength(tokens[0], referencepx);
    var r = tokens[1] !== undefined ? stylizercore.parselength(tokens[1], referencepx) : t;
    var b = tokens[2] !== undefined ? stylizercore.parselength(tokens[2], referencepx) : t;
    var l = tokens[3] !== undefined ? stylizercore.parselength(tokens[3], referencepx) : r;

    if (!isFinite(t) || !isFinite(r) || !isFinite(b) || !isFinite(l)) return null;
    return { top: t, right: r, bottom: b, left: l };
  }
};

stylizercore.color = {
  core: colorcore,
  harmony: colorharmony,
  contrast: colorcontrast
};

function formatdebugtrace(error, framelist) {
  if (framelist === undefined) framelist = frames;

  var err = error || {};
  var message = (typeof err === 'string') ? err : (err.message || 'unknown error');
  var list = Array.isArray(framelist) ? framelist : [];
  var framelistcopy = list.slice();

  var html = ''
  + '<div class="debug-trace" style="font-family:monospace; background:#111; color:#eee; padding:2rem; overflow-y:auto; height:100vh; font-size: 14px; line-height: 1.6;">\n'
  + '  <h3 style="color:#ff5555; border-bottom: 2px solid #ff5555; padding-bottom: 0.5rem; margin-top: 0;">FATAL EXCEPTION :: SYSTEM_HALT</h3>\n'
  + '  <p style="font-size: 1.2em; color: #fff;"><strong>Error:</strong> ' + message + '</p>\n'
  + '  <div style="margin-top: 1.5rem; color: #888; text-transform: uppercase; font-size: 0.8em; letter-spacing: 1px;">Pervasive Continuation Trace</div>\n'
  + '  <ul style="list-style:none; padding:0; margin-top: 1rem;">';

  framelistcopy.reverse().forEach(function(frame, idx) {
    var fnname = (frame.meta && frame.meta.label) || (frame.fn && frame.fn.name) || 'anonymous';
    var callerid = (frame.meta && frame.meta.callerid) || 'unknown';

    var argarray = Array.isArray(frame.args) ? frame.args : [frame.args];
    var safeargs = argarray.map(function(a) {
      if (a === null) return 'null';
      if (typeof a === 'undefined') return 'undefined';
      if (typeof a === 'object') {
        try {
          var str = JSON.stringify(a, function(key, value) {
            if (key === 'container' || key === 'canvas' ||
                (typeof HTMLElement !== 'undefined' && value instanceof HTMLElement)) return '[DOM_NODE]';
            return value;
          });
          return str.length > 120 ? str.slice(0, 120) + '...' : str;
        } catch (e) { return '{…}'; }
      }
      return String(a).slice(0, 120);
    }).join(', ');

    var pipestatekeys = frame.pipestate ? Object.keys(frame.pipestate).join(', ') : 'none';

    html += ''
    + '\n        <li style="margin-bottom:1.5rem; border-left:4px solid #333; padding-left:1rem; position: relative;">\n'
    + '          <span style="color:#f0f; font-weight: bold;">#' + (framelistcopy.length - 1 - idx) + '</span>\n'
    + '          <span style="color:#0ff; font-weight: bold; margin-left: 0.5rem;">' + fnname + '</span>\n'
    + '          <span style="color:#aa0; font-size:0.8rem; margin-left: 0.5rem;">[' + callerid + ']</span>\n'
    + '          <div style="margin-top:0.3rem; color:#666; font-size: 0.9em;">Args: <span style="color: #aaa;">(' + safeargs + ')</span></div>\n'
    + '          <div style="color:#666; font-size: 0.9em;">Pipe State: <span style="color: #888;">{' + pipestatekeys + '}</span></div>\n'
    + '        </li>';
  });

  html += '</ul></div>';
  return html;
}
var deepmerge = function(target, source) {
  if (!target || typeof target !== 'object' || Array.isArray(target)) return source;
  if (!source || typeof source !== 'object' || Array.isArray(source)) return source;
  var out = Object.keys(target).reduce(function(acc, k) {
    acc[k] = target[k];
    return acc;
  }, {});
  return Object.keys(source).reduce(function(acc, k) {
    acc[k] = (typeof source[k] === 'object' && !Array.isArray(source[k]) && k in target)
      ? deepmerge(target[k], source[k])
      : source[k];
    return acc;
  }, out);
};

function apidebugenabled(callsiteid, endpoint) {
  var master = (typeof window !== 'undefined' && window.__FRAMEWORK_DEBUG__ === true);
  var sites = (typeof window !== 'undefined' && window.__FRAMEWORK_DEBUG_CALLSITES__) || null;
  if (sites !== null && typeof sites === 'object' && Object.prototype.hasOwnProperty.call(sites, callsiteid)) {
    return sites[callsiteid] === true;
  }
  var map = (typeof window !== 'undefined' && window.__FRAMEWORK_DEBUG_ENDPOINTS__) || null;
  var epkey = (endpoint === undefined) ? callsiteid : endpoint;
  if (map !== null && typeof map === 'object' && Object.prototype.hasOwnProperty.call(map, epkey)) {
    return map[epkey] === true;
  }
  return master;
}

var APICONFIGBLOCK = { current: null };

function setapiconfig(cfg) {
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) {
    APICONFIGBLOCK.current = null;
    return null;
  }
  var NEXT = {
    authurl: (typeof cfg.authurl === 'string' && cfg.authurl.length > 0) ? cfg.authurl : ((typeof cfg.authUrl === 'string') ? cfg.authUrl : ''),
    routerurl: (typeof cfg.routerurl === 'string' && cfg.routerurl.length > 0) ? cfg.routerurl : ((typeof cfg.routerUrl === 'string') ? cfg.routerUrl : ''),
    apibase: (typeof cfg.apibase === 'string' && cfg.apibase.length > 0) ? cfg.apibase : ((typeof cfg.apiBase === 'string') ? cfg.apiBase : '')
  };
  APICONFIGBLOCK.current = Object.freeze(NEXT);
  return APICONFIGBLOCK.current;
}

function createapiconstants() {
  var api = (APICONFIGBLOCK.current !== null && typeof APICONFIGBLOCK.current === 'object')
    ? APICONFIGBLOCK.current
    : ((typeof window !== 'undefined' && window.__API_CONFIG__ && typeof window.__API_CONFIG__ === 'object') ? window.__API_CONFIG__ : {});
  function pick(key, alt) {
    var value = (typeof api[key] === 'string' && api[key] !== '') ? api[key] : '';
    if (value !== '') return value;
    var altvalue = (typeof api[alt] === 'string' && api[alt] !== '') ? api[alt] : '';
    if (altvalue !== '') return altvalue;
    return '';
  }
  var AUTHURL = pick('authurl', 'authUrl');
  var ROUTERURL = pick('routerurl', 'routerUrl');
  var APIBASE = pick('apibase', 'apiBase');
  return Object.freeze({
    AUTHURL: AUTHURL,
    ROUTERURL: ROUTERURL,
    APIBASE: APIBASE
  });
}

function escapehtml(str) {
  if (typeof str !== 'string') return '';
  return str.split('').map(function(ch) {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === "'") return '&#39;';
    if (ch === '"') return '&quot;';
    return ch;
  }).join('');
}

function formatinlinetext(text) {
  if (!text) return '';
  function replacepairs(input, delim, opentag, closetag) {
    var parts = input.split(delim);
    if (parts.length < 3) return input;
    return parts.reduce(function(acc, part, idx) {
      if (idx === 0) return part;
      return acc + (idx % 2 === 1 ? opentag : closetag) + part;
    }, '');
  }
  var res = replacepairs(text, '***', '<strong><em>', '</em></strong>');
  res = replacepairs(res, '**', '<strong>', '</strong>');
  res = replacepairs(res, '*', '<em>', '</em>');
  return res;
}

function parseline(line) {
  var trimmed = line.trim();
  if (trimmed.indexOf('### ') === 0) {
    return '<h4>' + trimmed.slice(4) + '</h4>';
  }
  if (trimmed.indexOf('## ') === 0) {
    return '<h3>' + trimmed.slice(3) + '</h3>';
  }
  if (trimmed.indexOf('# ') === 0) {
    return '<h2>' + trimmed.slice(2) + '</h2>';
  }
  if (trimmed.indexOf('- ') === 0 || trimmed.indexOf('* ') === 0 || trimmed.indexOf('+ ') === 0) {
    return '<li>' + trimmed.slice(2) + '</li>';
  }
  return trimmed;
}

function resolvepath(path, source) {
  if (!path || typeof path !== 'string') return source;
  var keys = path.split('.');
  function walk(index, current) {
    if (index >= keys.length) return current;
    if (current == null || typeof current !== 'object') return null;
    return walk(index + 1, current[keys[index]]);
  }
  return walk(0, source);
}

function createnodefromtemplate(templateobj, doc) {
  if (!templateobj) return (typeof nothing === 'function') ? nothing() : { tag: 'NOTHING' };

  var documentref = doc || (typeof document !== 'undefined' ? document : null);
  if (!documentref || typeof documentref.createElement !== 'function') {
    throw new Error('[createnodefromtemplate] Document object not available; provide a valid DOM document.');
  }

  var html = templateobj.html;
  var tagname = templateobj.tagname || 'div';
  var attributes = templateobj.attributes || {};

  var container = documentref.createElement(tagname);

  Object.keys(attributes).forEach(function(k) {
    var v = attributes[k];
    if (k === 'class') {
      container.className = v;
    } else {
      container.setAttribute(k, v);
    }
  });

  if (html) container.innerHTML = html;
  return (typeof just === 'function') ? just(container) : { tag: 'JUST', value: container };
}

function hasobj(obj, key) {
  return !!obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key);
}

function wttrampoline(fn) {
  return trampoline(fn);
}

function wtisarray(v) {
  return Array.isArray(v);
}

function wthasown(obj, key) {
  return hasobj(obj, key);
}

function wtcloneattrs(attrs) {
  var out = {};
  if (!attrs || typeof attrs !== 'object') return out;
  Object.keys(attrs).forEach(function (k) { out[k] = attrs[k]; });
  return out;
}

function wtsplitclasses(str) {
  if (typeof str !== 'string' || str.length === 0) return [];
  return str.split(' ').filter(function (s) { return s.length > 0; });
}

function wtaddclasstoken(attrs, token) {
  if (typeof token !== 'string' || token.length === 0) return wtcloneattrs(attrs);
  var base = wtcloneattrs(attrs);
  var tokens = wtsplitclasses(base['class']);
  if (tokens.indexOf(token) !== -1) return base;
  base['class'] = tokens.length > 0 ? tokens.join(' ') + ' ' + token : token;
  return base;
}

function wtmakenode(tag, rawtag, attrs, children, selfclose) {
  var node = {
    tag: tag,
    attrs: attrs || {},
    children: children || []
  };
  if (rawtag && rawtag !== tag) node.rawtag = rawtag;
  if (selfclose === true) node.selfclose = true;
  return node;
}

var WTVOIDTAGS = Object.freeze({
  area: true, base: true, br: true, col: true, embed: true,
  hr: true, img: true, input: true, link: true, meta: true,
  param: true, source: true, track: true, wbr: true
});

var WTRAWTEXTTAGS = Object.freeze({
  style: true,
  script: true
});

var WTNONVISUALTAGS = Object.freeze({
  style: true,
  script: true,
  link: true,
  meta: true
});

function wtisws(ch) {
  return iswhitespace(ch);
}

function wttrim(s) {
  if (typeof s !== 'string') return '';
  var len = s.length;
  function findstart(i) {
    if (i >= len) return len;
    if (wtisws(s.charAt(i))) return function () { return findstart(i + 1); };
    return i;
  }
  function findend(i) {
    if (i <= 0) return 0;
    if (wtisws(s.charAt(i - 1))) return function () { return findend(i - 1); };
    return i;
  }
  var start = wttrampoline(findstart)(0);
  var end = wttrampoline(findend)(len);
  if (start >= end) return '';
  return s.substring(start, end);
}

function wtfindtagend(s, i) {
  function step(pos, quote) {
    if (pos >= s.length) return -1;
    var ch = s.charAt(pos);
    if (quote !== null) {
      if (ch === quote) return function () { return step(pos + 1, null); };
      return function () { return step(pos + 1, quote); };
    }
    if (ch === '>') return pos;
    if (ch === '"' || ch === "'") return function () { return step(pos + 1, ch); };
    return function () { return step(pos + 1, null); };
  }
  return wttrampoline(step)(i, null);
}

function wtfindspace(body, i) {
  function step(pos) {
    if (pos >= body.length) return -1;
    if (wtisws(body.charAt(pos))) return pos;
    return function () { return step(pos + 1); };
  }
  return wttrampoline(step)(i);
}

function wtskipws(s, i) {
  function step(pos) {
    if (pos >= s.length) return pos;
    if (wtisws(s.charAt(pos))) return function () { return step(pos + 1); };
    return pos;
  }
  return wttrampoline(step)(i);
}

function wtreadattrkey(s, i) {
  function step(pos) {
    if (pos >= s.length) return pos;
    var c = s.charAt(pos);
    if (wtisws(c) || c === '=') return pos;
    return function () { return step(pos + 1); };
  }
  return wttrampoline(step)(i);
}

function wtreadunquotedval(s, i) {
  function step(pos) {
    if (pos >= s.length) return pos;
    if (wtisws(s.charAt(pos))) return pos;
    return function () { return step(pos + 1); };
  }
  return wttrampoline(step)(i);
}

function wtparseattrs(str) {
  var attrs = {};
  if (typeof str !== 'string' || str.length === 0) return attrs;
  function step(i) {
    var start = wtskipws(str, i);
    if (start >= str.length) return attrs;
    var keyend = wtreadattrkey(str, start);
    var key = str.substring(start, keyend);
    if (key.length === 0) return function () { return step(start + 1); };
    var afterkey = wtskipws(str, keyend);
    if (afterkey >= str.length || str.charAt(afterkey) !== '=') {
      attrs[key] = null;
      return function () { return step(afterkey); };
    }
    var vstart = wtskipws(str, afterkey + 1);
    if (vstart >= str.length) {
      attrs[key] = '';
      return attrs;
    }
    var q = str.charAt(vstart);
    if (q === '"' || q === "'") {
      var close = str.indexOf(q, vstart + 1);
      if (close === -1) {
        attrs[key] = str.substring(vstart + 1);
        return attrs;
      }
      attrs[key] = str.substring(vstart + 1, close);
      return function () { return step(close + 1); };
    }
    var vend = wtreadunquotedval(str, vstart);
    attrs[key] = str.substring(vstart, vend);
    return function () { return step(vend); };
  }
  return wttrampoline(step)(0);
}

function wtfindrawtextclose(lowerhtml, tagname, from) {
  var needle = '</' + tagname;
  function step(pos) {
    var idx = lowerhtml.indexOf(needle, pos);
    if (idx === -1) return null;
    var after = idx + needle.length;
    if (after < lowerhtml.length) {
      var ch = lowerhtml.charAt(after);
      if (ch !== '>' && !wtisws(ch)) {
        return function () { return step(after); };
      }
    }
    var gt = lowerhtml.indexOf('>', after);
    if (gt === -1) return null;
    return { contentend: idx, tagend: gt + 1 };
  }
  return wttrampoline(step)(from);
}

function wtparsetag(html, i) {
  if (html.charAt(i) !== '<') return null;
  if (html.substring(i, i + 4) === '<!--') {
    var cend = html.indexOf('-->', i + 4);
    var endpos = cend === -1 ? html.length : cend + 3;
    return { kind: 'raw', raw: html.substring(i, endpos), endpos: endpos };
  }
  var firstAfter = html.charAt(i + 1);
  if (firstAfter === '!' || firstAfter === '?') {
    var declend = wtfindtagend(html, i + 2);
    var dendpos = declend === -1 ? html.length : declend + 1;
    return { kind: 'raw', raw: html.substring(i, dendpos), endpos: dendpos };
  }
  var end = wtfindtagend(html, i + 1);
  if (end === -1) return null;
  var inner = html.substring(i + 1, end);
  if (inner.length === 0) return null;
  var isclose = inner.charAt(0) === '/';
  var isselfclose = !isclose && inner.charAt(inner.length - 1) === '/';
  var body = inner;
  if (isclose) body = body.substring(1);
  if (isselfclose) body = body.substring(0, body.length - 1);
  body = wttrim(body);
  if (body.length === 0) return { kind: 'skip', endpos: end + 1 };
  var spaceidx = wtfindspace(body, 0);
  var rawtag = spaceidx === -1 ? body : body.substring(0, spaceidx);
  var tag = rawtag.toLowerCase();
  if (isclose) {
    return { kind: 'close', tag: tag, endpos: end + 1 };
  }
  var attrstr = spaceidx === -1 ? '' : body.substring(spaceidx + 1);
  var attrs = wtparseattrs(attrstr);
  if (WTRAWTEXTTAGS[tag] === true) {
    return { kind: 'rawtext', tag: tag, rawtag: rawtag, attrs: attrs, endpos: end + 1 };
  }
  if (isselfclose || WTVOIDTAGS[tag] === true) {
    return { kind: 'void', tag: tag, rawtag: rawtag, attrs: attrs, selfclose: isselfclose, endpos: end + 1 };
  }
  return { kind: 'open', tag: tag, rawtag: rawtag, attrs: attrs, endpos: end + 1 };
}

function wtparsehtml(html) {
  if (typeof html !== 'string' || html.length === 0) return [];
  var lowerhtml = html.toLowerCase();
  var root = { tag: '__wtroot__', children: [] };
  var stack = [root];

  function popmatching(tag) {
    function findidx(idx) {
      if (idx <= 0) return -1;
      if (stack[idx].tag === tag) return idx;
      return function () { return findidx(idx - 1); };
    }
    var matchidx = wttrampoline(findidx)(stack.length - 1);
    if (matchidx > 0) {
      stack.length = matchidx;
    }
  }

  function scan(i) {
    if (i >= html.length) return null;
    var parent = stack[stack.length - 1];
    if (html.charAt(i) === '<') {
      var info = wtparsetag(html, i);
      if (!info) {
        var nextlt = html.indexOf('<', i + 1);
        var textend = nextlt === -1 ? html.length : nextlt;
        parent.children.push({ text: html.substring(i, textend) });
        return function () { return scan(textend); };
      }
      if (info.kind === 'skip') {
        return function () { return scan(info.endpos); };
      }
      if (info.kind === 'raw') {
        parent.children.push({ raw: info.raw });
        return function () { return scan(info.endpos); };
      }
      if (info.kind === 'rawtext') {
        var closed = wtfindrawtextclose(lowerhtml, info.tag, info.endpos);
        if (!closed) {
          var resttext = html.substring(info.endpos);
          parent.children.push(wtmakenode(info.tag, info.rawtag, info.attrs, resttext ? [{ text: resttext }] : [], false));
          return null;
        }
        var rawcontent = html.substring(info.endpos, closed.contentend);
        parent.children.push(wtmakenode(info.tag, info.rawtag, info.attrs, rawcontent ? [{ text: rawcontent }] : [], false));
        return function () { return scan(closed.tagend); };
      }
      if (info.kind === 'void') {
        parent.children.push(wtmakenode(info.tag, info.rawtag, info.attrs, [], info.selfclose));
        return function () { return scan(info.endpos); };
      }
      if (info.kind === 'open') {
        var elem = wtmakenode(info.tag, info.rawtag, info.attrs, [], false);
        parent.children.push(elem);
        stack.push(elem);
        return function () { return scan(info.endpos); };
      }
      if (info.kind === 'close') {
        popmatching(info.tag);
        return function () { return scan(info.endpos); };
      }
    }
    var nexttag = html.indexOf('<', i);
    var endpos = nexttag === -1 ? html.length : nexttag;
    parent.children.push({ text: html.substring(i, endpos) });
    return function () { return scan(endpos); };
  }

  wttrampoline(scan)(0);
  return root.children;
}

function wtserializeattr(k, v) {
  if (v === null || v === undefined) return ' ' + k;
  var sv = String(v);
  if (sv.indexOf('"') !== -1 && sv.indexOf("'") === -1) {
    return ' ' + k + "='" + sv + "'";
  }
  return ' ' + k + '="' + sv + '"';
}

function wtserializesingle(node) {
  if (!node) return '';
  if (typeof node.raw === 'string') return node.raw;
  if (typeof node.text === 'string') return node.text;
  if (typeof node.tag !== 'string') return '';
  var tagname = node.rawtag || node.tag;
  var attrs = node.attrs || {};
  var attrstr = Object.keys(attrs).map(function (k) {
    return wtserializeattr(k, attrs[k]);
  }).join('');
  var kids = wtisarray(node.children) ? node.children : [];
  if (WTVOIDTAGS[node.tag] === true || (node.selfclose === true && kids.length === 0)) {
    return '<' + tagname + attrstr + ' />';
  }
  var inner = kids.map(wtserializesingle).join('');
  return '<' + tagname + attrstr + '>' + inner + '</' + tagname + '>';
}

function wtserializenode(nodeOrNodes) {
  if (wtisarray(nodeOrNodes)) {
    return nodeOrNodes.map(wtserializesingle).join('');
  }
  return wtserializesingle(nodeOrNodes);
}

function wtvalidaterule(entry) {
  if (!entry || typeof entry !== 'object') {
    throw new Error('[writertransformers] rule entry must be an object');
  }
  if (typeof entry.name !== 'string' || entry.name.length === 0) {
    throw new Error('[writertransformers] rule.name must be a non-empty string');
  }
  var scope = entry.scope === undefined ? 'tree' : entry.scope;
  if (scope !== 'root' && scope !== 'tree') {
    throw new Error('[writertransformers] rule "' + entry.name + '" scope must be "root" or "tree"');
  }
  if (typeof entry.match !== 'function') {
    throw new Error('[writertransformers] rule "' + entry.name + '" must supply a match function');
  }
  if (typeof entry.transform !== 'function') {
    throw new Error('[writertransformers] rule "' + entry.name + '" must supply a transform function');
  }
  return Object.freeze({
    name: entry.name,
    scope: scope,
    match: entry.match,
    transform: entry.transform,
    path: (Array.isArray(entry.path) ? Object.freeze(entry.path.slice()) : undefined)
  });
}

function wtbuildset(order, rulesMap) {
  var frozenOrder = Object.freeze(order.slice());
  var frozenRules = {};
  frozenOrder.forEach(function (name) {
    frozenRules[name] = rulesMap[name];
  });
  return Object.freeze({
    element: 'WRITER_TRANSFORMER_SET',
    order: frozenOrder,
    rules: Object.freeze(frozenRules)
  });
}

function iswritertransformerset(val) {
  return !!(val && typeof val === 'object' &&
    val.element === 'WRITER_TRANSFORMER_SET' &&
    wtisarray(val.order) &&
    val.rules && typeof val.rules === 'object');
}

function makewritertransformerset(ruleEntries) {
  if (!wtisarray(ruleEntries)) {
    throw new Error('[makewritertransformerset] ruleEntries must be an array');
  }
  var order = [];
  var rulesMap = {};
  ruleEntries.forEach(function (raw) {
    var rule = wtvalidaterule(raw);
    if (wthasown(rulesMap, rule.name)) {
      throw new Error('[makewritertransformerset] duplicate rule name: ' + rule.name);
    }
    order.push(rule.name);
    rulesMap[rule.name] = rule;
  });
  return wtbuildset(order, rulesMap);
}

function replacewritertransformer(set, name, patch) {
  if (!iswritertransformerset(set)) {
    throw new Error('[replacewritertransformer] first argument must be a WriterTransformerSet');
  }
  if (typeof name !== 'string' || !wthasown(set.rules, name)) {
    throw new Error('[replacewritertransformer] unknown rule: ' + String(name));
  }
  var prev = set.rules[name];
  var nextSpec;
  if (typeof patch === 'function') {
    nextSpec = { name: name, scope: prev.scope, match: prev.match, transform: patch };
  } else if (patch && typeof patch === 'object') {
    nextSpec = {
      name: name,
      scope: patch.scope !== undefined ? patch.scope : prev.scope,
      match: patch.match !== undefined ? patch.match : prev.match,
      transform: patch.transform !== undefined ? patch.transform : prev.transform
    };
  } else {
    throw new Error('[replacewritertransformer] patch must be a transform function or patch object');
  }
  var nextRules = {};
  Object.keys(set.rules).forEach(function (k) { nextRules[k] = set.rules[k]; });
  nextRules[name] = wtvalidaterule(nextSpec);
  return wtbuildset(set.order, nextRules);
}

function wrapwritertransformer(set, name, wrapperFn) {
  if (!iswritertransformerset(set)) {
    throw new Error('[wrapwritertransformer] first argument must be a WriterTransformerSet');
  }
  if (typeof name !== 'string' || !wthasown(set.rules, name)) {
    throw new Error('[wrapwritertransformer] unknown rule: ' + String(name));
  }
  if (typeof wrapperFn !== 'function') {
    throw new Error('[wrapwritertransformer] wrapperFn must be a function(prevTransform)');
  }
  var prev = set.rules[name];
  var nextTransform = wrapperFn(prev.transform);
  if (typeof nextTransform !== 'function') {
    throw new Error('[wrapwritertransformer] wrapperFn must return a transform function');
  }
  return replacewritertransformer(set, name, { transform: nextTransform });
}

function addwritertransformer(set, ruleEntry, position) {
  if (!iswritertransformerset(set)) {
    throw new Error('[addwritertransformer] first argument must be a WriterTransformerSet');
  }
  var rule = wtvalidaterule(ruleEntry);
  if (wthasown(set.rules, rule.name)) {
    throw new Error('[addwritertransformer] rule already exists: ' + rule.name);
  }
  var nextOrder = set.order.slice();
  if (position && typeof position === 'object') {
    if (typeof position.before === 'string') {
      var bidx = nextOrder.indexOf(position.before);
      if (bidx === -1) throw new Error('[addwritertransformer] position.before not found: ' + position.before);
      nextOrder.splice(bidx, 0, rule.name);
    } else if (typeof position.after === 'string') {
      var aidx = nextOrder.indexOf(position.after);
      if (aidx === -1) throw new Error('[addwritertransformer] position.after not found: ' + position.after);
      nextOrder.splice(aidx + 1, 0, rule.name);
    } else {
      nextOrder.push(rule.name);
    }
  } else {
    nextOrder.push(rule.name);
  }
  var nextRules = {};
  Object.keys(set.rules).forEach(function (k) { nextRules[k] = set.rules[k]; });
  nextRules[rule.name] = rule;
  return wtbuildset(nextOrder, nextRules);
}

function removewritertransformer(set, name) {
  if (!iswritertransformerset(set)) {
    throw new Error('[removewritertransformer] first argument must be a WriterTransformerSet');
  }
  if (typeof name !== 'string' || !wthasown(set.rules, name)) return set;
  var nextOrder = set.order.filter(function (k) { return k !== name; });
  var nextRules = {};
  nextOrder.forEach(function (k) { nextRules[k] = set.rules[k]; });
  return wtbuildset(nextOrder, nextRules);
}

function mergewritertransformers(baseSet, overrideArg) {
  if (!iswritertransformerset(baseSet)) {
    throw new Error('[mergewritertransformers] baseSet must be a WriterTransformerSet');
  }
  if (overrideArg === undefined || overrideArg === null) return baseSet;
  if (iswritertransformerset(overrideArg)) return overrideArg;
  if (typeof overrideArg === 'function') {
    var built = overrideArg(baseSet);
    if (!iswritertransformerset(built)) {
      throw new Error('[mergewritertransformers] override function must return a WriterTransformerSet');
    }
    return built;
  }
  if (typeof overrideArg !== 'object' || wtisarray(overrideArg)) {
    throw new Error('[mergewritertransformers] overrideArg must be a WriterTransformerSet, function, or patch map');
  }
  return Object.keys(overrideArg).reduce(function (acc, key) {
    var val = overrideArg[key];
    if (val === null) return removewritertransformer(acc, key);
    if (wthasown(acc.rules, key)) return replacewritertransformer(acc, key, val);
    if (val && typeof val === 'object') {
      var ruleSpec = {
        name: key,
        scope: val.scope,
        match: val.match,
        transform: val.transform
      };
      return addwritertransformer(acc, ruleSpec, val.position);
    }
    throw new Error('[mergewritertransformers] new rule "' + key + '" must specify { match, transform }');
  }, baseSet);
}

function wtcomputechildstats(node) {
  var children = (node && wtisarray(node.children)) ? node.children : [];
  return children.reduce(function (acc, child) {
    if (child && typeof child.tag === 'string') {
      acc.elementCount = acc.elementCount + 1;
      if (child.tag === 'div') acc.divCount = acc.divCount + 1;
      else acc.nonDivElementCount = acc.nonDivElementCount + 1;
    } else if (child && typeof child.text === 'string' && wttrim(child.text).length > 0) {
      acc.hasTextChildren = true;
    }
    return acc;
  }, { elementCount: 0, divCount: 0, nonDivElementCount: 0, hasTextChildren: false });
}

function wtcountlisttags(list) {
  return (list || []).reduce(function (acc, item) {
    var t = typeof item === 'string' ? item : (item && item.tag);
    return (t === 'ul' || t === 'ol') ? acc + 1 : acc;
  }, 0);
}

function wtdomlistancestors(ctx) {
  var domList = [];
  if (ctx && ctx.target) domList.push(ctx.target);
  if (ctx && wtisarray(ctx.ancestors)) domList = domList.concat(ctx.ancestors);
  return wtcountlisttags(domList);
}

function wthasdirectchildlist(node) {
  var children = (node && wtisarray(node.children)) ? node.children : [];
  return children.some(function (c) {
    return c && (c.tag === 'ul' || c.tag === 'ol');
  });
}

function wtislistcontext(ctx) {
  if (!ctx) return false;
  if (ctx.parentTag === 'ul' || ctx.parentTag === 'ol' || ctx.parentTag === 'li') return true;
  if (ctx.target && (ctx.target.tag === 'ul' || ctx.target.tag === 'ol' || ctx.target.tag === 'li')) return true;
  if (wtdomlistancestors(ctx) > 0) return true;
  if (wtcountlisttags(ctx.ancestorTags) > 0) return true;
  return false;
}

var WTRULE_ENCLOSINGDIV = {
  name: 'enclosingdiv',
  scope: 'root',
  match: function (node, ctx) {
    return !!(node && typeof node.tag === 'string' &&
      WTNONVISUALTAGS[node.tag] !== true &&
      ctx && ctx.target && ctx.target.tag === 'div');
  },
  transform: function (node, ctx) {
    var nextAttrs = wtaddclasstoken(node.attrs, 'wt-in-div');
    var isBareDiv = node.tag === 'div' &&
      !(node.attrs && node.attrs.id) &&
      !(node.attrs && node.attrs['class']);
    if (ctx.append === true && isBareDiv && wtisarray(ctx.existingChildren) && ctx.existingChildren.length > 0) {
      nextAttrs = wtaddclasstoken(nextAttrs, 'wt-div-segment');
    }
    return wtmakenode(node.tag, node.rawtag, nextAttrs, node.children, node.selfclose);
  }
};

var WTRULE_NESTEDLIST = {
  name: 'nestedlist',
  scope: 'tree',
  match: function (node, ctx) {
    if (!node || (node.tag !== 'ul' && node.tag !== 'ol')) return false;
    return wtislistcontext(ctx) || wthasdirectchildlist(node);
  },
  transform: function (node, ctx) {
    var children = wtisarray(node.children) ? node.children : [];
    var fixedChildren = children.map(function (c) {
      if (c && (c.tag === 'ul' || c.tag === 'ol')) {
        return wtmakenode('li', 'li', { 'class': 'wt-nested-list-item' }, [c], false);
      }
      return c;
    });
    var enclosingLists = wtdomlistancestors(ctx) + wtcountlisttags(ctx.ancestorTags);
    var nextAttrs = wtcloneattrs(node.attrs);
    if (enclosingLists >= 1) {
      var listDepth = enclosingLists + 1;
      nextAttrs = wtaddclasstoken(nextAttrs, 'wt-nested-list');
      nextAttrs = wtaddclasstoken(nextAttrs, 'wt-list-depth-' + listDepth);
    }
    var rebuilt = wtmakenode(node.tag, node.rawtag, nextAttrs, fixedChildren, node.selfclose);
    if (ctx.depth === 0 && ctx.target && (ctx.target.tag === 'ul' || ctx.target.tag === 'ol')) {
      return wtmakenode('li', 'li', { 'class': 'wt-nested-list-item' }, [rebuilt], false);
    }
    return rebuilt;
  }
};

var WTRULE_INNERDIVS = {
  name: 'innerdivs',
  scope: 'tree',
  match: function (node, ctx) {
    if (!node || node.tag !== 'div') return false;
    var hasInnerDivs = !!(ctx && ctx.childStats && ctx.childStats.divCount > 0);
    return hasInnerDivs;
  },
  transform: function (node, ctx) {
    var nextAttrs = wtcloneattrs(node.attrs);
    var stats = (ctx && ctx.childStats) ? ctx.childStats : wtcomputechildstats(node);
    if (stats.divCount > 0) {
      nextAttrs = wtaddclasstoken(nextAttrs, 'wt-div-container');
      nextAttrs = wtaddclasstoken(nextAttrs, 'wt-div-children-' + stats.divCount);
      if (stats.divCount >= 2) {
        nextAttrs = wtaddclasstoken(nextAttrs, 'wt-div-group');
      }
    }
    if (ctx && ctx.parentTag === 'div') {
      if (stats.elementCount === 0) {
        nextAttrs = wtaddclasstoken(nextAttrs, 'wt-div-leaf');
      } else {
        nextAttrs = wtaddclasstoken(nextAttrs, 'wt-div-branch');
      }
    }
    return wtmakenode(node.tag, node.rawtag, nextAttrs, node.children, node.selfclose);
  }
};

var WT_DEFAULT_TRANSFORMER_SET = makewritertransformerset([
  WTRULE_ENCLOSINGDIV,
  WTRULE_NESTEDLIST,
  WTRULE_INNERDIVS
]);

var WRITERTRANSFORMERSETREF = { current: WT_DEFAULT_TRANSFORMER_SET };

function getwritertransformerset() {
  return WRITERTRANSFORMERSETREF.current;
}

function setwritertransformerset(setOrFn) {
  var next;
  if (typeof setOrFn === 'function') {
    next = setOrFn(WRITERTRANSFORMERSETREF.current);
  } else {
    next = setOrFn;
  }
  if (!iswritertransformerset(next)) {
    throw new Error('[setwritertransformerset] value must be a WriterTransformerSet');
  }
  WRITERTRANSFORMERSETREF.current = next;
  return next;
}

function updatewritertransformerset(updaterFn) {
  if (typeof updaterFn !== 'function') {
    throw new Error('[updatewritertransformerset] updaterFn must be a function');
  }
  return setwritertransformerset(updaterFn);
}

function wtflattenresults(arr) {
  return (arr || []).reduce(function (acc, item) {
    if (item === null || item === undefined) return acc;
    if (wtisarray(item)) return acc.concat(wtflattenresults(item));
    return acc.concat([item]);
  }, []);
}

function wtrunruleonnodes(nodes, rule, domCtx) {
  var targetTag = (domCtx && domCtx.target && domCtx.target.tag) ? domCtx.target.tag : null;

  function applynode(node, parentTag, ancestorTags, depth, idx, sibCount) {
    if (!node || typeof node !== 'object') return node;
    if (typeof node.tag !== 'string') return node;
    var ctx = {
      target: domCtx ? domCtx.target : null,
      ancestors: domCtx && wtisarray(domCtx.ancestors) ? domCtx.ancestors : [],
      append: !!(domCtx && domCtx.append),
      existingChildren: domCtx && wtisarray(domCtx.existingChildren) ? domCtx.existingChildren : [],
      parentTag: parentTag,
      ancestorTags: ancestorTags,
      depth: depth,
      indexInParent: idx,
      siblingCount: sibCount,
      childStats: wtcomputechildstats(node)
    };
    var transformed = rule.match(node, ctx) ? rule.transform(node, ctx) : node;
    if (transformed === null || transformed === undefined) return null;
    if (wtisarray(transformed)) {
      if (rule.scope === 'root') return transformed;
      return transformed.map(function (t, ti) {
        if (!t || typeof t.tag !== 'string' || WTRAWTEXTTAGS[t.tag] === true) return t;
        var tKids = wtisarray(t.children) ? t.children : [];
        var nextAnc = ancestorTags.concat([t.tag]);
        var mappedKids = wtflattenresults(tKids.map(function (c, ci) {
          return applynode(c, t.tag, nextAnc, depth + 1, ci, tKids.length);
        }));
        return wtmakenode(t.tag, t.rawtag, t.attrs, mappedKids, t.selfclose);
      });
    }
    if (rule.scope === 'root' || WTRAWTEXTTAGS[transformed.tag] === true) {
      return transformed;
    }
    var kids = wtisarray(transformed.children) ? transformed.children : [];
    var nextAncestors = ancestorTags.concat([transformed.tag]);
    var walkedKids = wtflattenresults(kids.map(function (child, ci) {
      return applynode(child, transformed.tag, nextAncestors, depth + 1, ci, kids.length);
    }));
    return wtmakenode(transformed.tag, transformed.rawtag, transformed.attrs, walkedKids, transformed.selfclose);
  }

  return wtflattenresults(nodes.map(function (n, i) {
    return applynode(n, targetTag, [], 0, i, nodes.length);
  }));
}

function wtstepnodes(list, step) {
  var op = step.op || 'child';
  var out = [];
  function kidsofelement(n) {
    return (n && Array.isArray(n.children)) ? n.children.filter(function (c) { return c && typeof c.tag === 'string'; }) : [];
  }
  function descendants(ns) {
    return ns.reduce(function (acc, c) {
      return acc.concat([c], descendants(kidsofelement(c)));
    }, []);
  }
  list.forEach(function (n) {
    if (!n || typeof n.tag !== 'string') return;
    var cand = [];
    if (op === 'self') cand = [n];
    else if (op === 'child') cand = kidsofelement(n);
    else if (op === 'descendant') cand = descendants(kidsofelement(n));
    if (step.tag) cand = cand.filter(function (c) { return c.tag === step.tag; });
    if (step.index !== undefined) cand = cand.length > step.index ? [cand[step.index]] : [];
    cand.forEach(function (c) { if (out.indexOf(c) === -1) out.push(c); });
  });
  return out;
}

function applywritertransformers(html, domContext, transformerSet) {
  if (typeof html !== 'string') return '';
  var activeSet = iswritertransformerset(transformerSet)
    ? transformerSet
    : getwritertransformerset();
  if (!activeSet || !wtisarray(activeSet.order) || activeSet.order.length === 0) {
    return html;
  }
  var ast = wtparsehtml(html);
  var domCtx = domContext && typeof domContext === 'object' ? domContext : {};
  var finalAst = activeSet.order.reduce(function (currentNodes, ruleName) {
    var rule = activeSet.rules[ruleName];
    if (!rule) return currentNodes;
    if (Array.isArray(rule.path)) {
      var selected = rule.path.reduce(function (cur, step) { return wtstepnodes(cur, step); }, currentNodes);
      selected.forEach(function (n) { n.__wtselected = true; });
      var wrapped = {
        name: rule.name,
        scope: rule.scope,
        match: function (n) { return !!(n && n.__wtselected === true); },
        transform: rule.transform
      };
      var outnodes = wtrunruleonnodes(currentNodes, wrapped, domCtx);
      selected.forEach(function (n) { delete n.__wtselected; });
      return outnodes;
    }
    return wtrunruleonnodes(currentNodes, rule, domCtx);
  }, ast);
  return wtserializenode(finalAst);
}
