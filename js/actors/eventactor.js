// EVENTACTOR — event registration, the event monitor, and the dispatchers.
// Owns its own tables (trigger registry + monitor) and speaks only via messages.

var EVENTLISTENERREGISTEREDTYPE = messagetype('EVENTLISTENERREGISTERED', {});
REGISTERMESSAGETYPE(EVENTLISTENERREGISTEREDTYPE);
REGISTERRESPONSETYPE('EVENTLISTENERREGISTERED');

// The monitor is the stack of fired events that feeds dispatchers. Encapsulated in a
// block because it is the one piece of cross-message state that is not in the env slice.
var EVENTMONITORBLOCK = { entries: [] };
var EVENTMONITORMAX = 256;

function EVENTMONITOR() {
  return EVENTMONITORBLOCK.entries.slice();
}

function EVENTMONITORRECORD(KIND, TYPE, SOURCEID, TIMESTAMP) {
  var ENTRIES = EVENTMONITORBLOCK.entries;
  ENTRIES.push({ KIND: KIND, TYPE: TYPE, SOURCEID: SOURCEID, TIMESTAMP: TIMESTAMP });
  if (ENTRIES.length > EVENTMONITORMAX) ENTRIES.splice(0, ENTRIES.length - EVENTMONITORMAX);
  return ENTRIES.length;
}

function ENSUREEVENTSLICE(ENV) {
  return ENSUREENVSLICE(ENV, 'events', function() {
    return {
      TRIGGERS: (typeof CREATETRIGGERREGISTRY === 'function' ? CREATETRIGGERREGISTRY() : null),
      TRIGGEROBSERVERS: {},
      TRIGGEROBSERVERINSTALLED: false,
      TRIGGERGCSCHEDULED: false,
      MONITORS: {},
      GC: (typeof CREATEGARBAGECOLLECTOR === 'function' ? CREATEGARBAGECOLLECTOR() : {})
    };
  });
}

// DOM EVENTS VOCABULARY — the only events a DOM object monitor may subscribe to.
var DOMEVENTVOCABULARY = Object.freeze({
  click: true, change: true, focus: true, blur: true, input: true, submit: true, reset: true,
  keydown: true, keyup: true, keypress: true, mousedown: true, mouseup: true, mousemove: true,
  mouseover: true, mouseout: true, mouseenter: true, mouseleave: true, hover: true, mouseexit: true,
  dblclick: true, contextmenu: true, scroll: true, wheel: true, touchstart: true, touchend: true,
  touchmove: true, pointerdown: true, pointerup: true, pointermove: true, load: true, error: true,
  resize: true, select: true, focusin: true, focusout: true
});

function DOMEVENTALLOWED(EVENTNAME) {
  return typeof EVENTNAME === 'string' && DOMEVENTVOCABULARY[EVENTNAME] === true;
}

function LCISINTENTIONALCLIP(EL) {
  if (!EL || !EL.style) return false;
  var ov = EL.style.overflow;
  if (ov === 'hidden' || ov === 'clip') return true;
  return false;
}

function SCHEDULEGCCYCLE(EVENTSLICE) {
  if (!EVENTSLICE) return;
  if (EVENTSLICE.TRIGGERGCSCHEDULED) return;
  EVENTSLICE.TRIGGERGCSCHEDULED = true;
  setTimeout(function() {
    EVENTSLICE.TRIGGERGCSCHEDULED = false;
    var GC = EVENTSLICE.GC;
    if (GC) {
      if (typeof COLLECTENDED === 'function') COLLECTENDED(GC);
    }
  }, 0);
}

var TRIGGERKINDOBSERVERS = Object.freeze({
  window: Object.freeze(['resize', 'orientationchange', 'popstate', 'hashchange']),
  location: Object.freeze(['popstate', 'hashchange']),
  viewport: Object.freeze(['resize', 'orientationchange'])
});

function TRIGGERKEY(PIPELINEID, STAGEID, BLOCKID) {
  return String(PIPELINEID) + '\u0000' + String(STAGEID) + '\u0000' + String(BLOCKID);
}

function TRIGGERMAPOF(EVENTSLICE) {
  if (!EVENTSLICE.TRIGGERS) EVENTSLICE.TRIGGERS = CREATETRIGGERREGISTRY();
  return GETTRIGGERMAP(EVENTSLICE.TRIGGERS);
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
  EVENTMONITORRECORD(PAYLOAD && PAYLOAD.KIND, PAYLOAD && PAYLOAD.TYPE,
    (PAYLOAD && PAYLOAD.TARGETID) || (PAYLOAD && PAYLOAD.VARIABLE) || RECORD.SOURCEID || null,
    (PAYLOAD && PAYLOAD.TIMESTAMP) || Date.now());
  SENDINSTRUCTION('HYPERVISORACTOR', 'EVENTTRIGGERED', EVENTTRIGGERPAYLOAD, null, 'EVENTACTOR');
  return EVENTTRIGGERPAYLOAD;
}

function TRIGGERMATCHING(EVENTSLICE, KIND, EVENTNAME, TARGETID) {
  var MAP = TRIGGERMAPOF(EVENTSLICE);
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

function ENSUREWINDOWTRIGGEROBSERVER(EVENTSLICE, EVENTNAME, DISPATCHER) {
  if (!EVENTSLICE || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  if (!EVENTSLICE.TRIGGEROBSERVERS) EVENTSLICE.TRIGGEROBSERVERS = {};
  var KEY = 'window:' + EVENTNAME;
  if (EVENTSLICE.TRIGGEROBSERVERS[KEY] === true) return;
  EVENTSLICE.TRIGGEROBSERVERS[KEY] = true;
  window.addEventListener(EVENTNAME, function(EVENT) {
    DISPATCHER(EVENTSLICE, EVENT);
  });
}

function TRIGGERWINDOWDISPATCH(EVENTSLICE, KIND, EVENTNAME, EVENT) {
  var RECORDS = TRIGGERMATCHING(EVENTSLICE, KIND, EVENTNAME, null);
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

function ENSUREWINDOWKINDS(EVENTSLICE, KIND) {
  var LIST = TRIGGERKINDOBSERVERS[KIND];
  if (!LIST) return;
  for (var I = 0; I < LIST.length; I += 1) {
    var EVENTNAME = LIST[I];
    ENSUREWINDOWTRIGGEROBSERVER(EVENTSLICE, EVENTNAME, function(EVENTSLICEARG, EVENT) {
      TRIGGERWINDOWDISPATCH(EVENTSLICEARG, KIND, EVENTNAME, EVENT);
    });
  }
}

function ENSUREEVENTOBSERVER(EVENTSLICE) {
  if (!EVENTSLICE || EVENTSLICE.TRIGGEROBSERVERINSTALLED) return;
  if (typeof document === 'undefined') return;
  EVENTSLICE.TRIGGEROBSERVERINSTALLED = true;
  loginfo(EVENTSLICE, '[EVENTACTOR]', 'INSTALLING GLOBAL DOM EVENT OBSERVER FOR EVENT STAGES');

  var ELEMENTHANDLER = function(EVENT) {
    var TARGET = EVENT.target;
    var TARGETID = TARGET && TARGET.id;
    var GC = EVENTSLICE.GC;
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
        EVENTMONITORRECORD('element', EVENT.type, TARGETID, Date.now());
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
        }, null, 'EVENTACTOR');
      });
    }
    var RECORDS = TRIGGERMATCHING(EVENTSLICE, 'element', EVENT.type, TARGETID);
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
  loginfo(EVENTSLICE, '[EVENTACTOR]', 'GLOBAL EVENT OBSERVER INSTALLED FOR CLICK/INPUT/CHANGE');
}

var REGISTEREVENTLISTENERTYPE = messagetype('REGISTEREVENTLISTENER', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  STAGEPATH: arraytype(),
  SOURCEID: optionaltype(stringtype()),
  EVENT: optionaltype(stringtype()),
  TRIGGER: optionaltype(objecttype()),
  CONTROL: objecttype(),
  ELEMENTS: arraytype(),
  BRIEFCASE: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype()),
  STAGE: objecttype(),
  ENV: objecttype()
});

var UNREGISTERTRIGGERTYPE = messagetype('UNREGISTERTRIGGER', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  BLOCKID: stringtype()
});

function EVENTHANDLER_REGISTEREVENTLISTENER(ENV, ARGS) {
  var NEXTENV = ENSUREEVENTSLICE(ENV);
  var EVENTSLICE = NEXTENV.events;
  if (!EVENTSLICE.TRIGGERS) EVENTSLICE.TRIGGERS = CREATETRIGGERREGISTRY();
  var TRIGGER = (ARGS.TRIGGER && typeof ARGS.TRIGGER === 'object') ? ARGS.TRIGGER : null;
  if (!TRIGGER && ARGS.SOURCEID && ARGS.EVENT) {
    TRIGGER = { KIND: 'element', SOURCEID: ARGS.SOURCEID, EVENT: ARGS.EVENT, DOMEVENT: ARGS.EVENT };
  }
  if (!TRIGGER) return { ENV: NEXTENV, RESPONSE: { error: '[registereventstage] trigger descriptor absent' } };
  if (TRIGGER.KIND === 'element' && typeof TRIGGER.EVENT === 'string' && !DOMEVENTALLOWED(TRIGGER.EVENT)) {
    return { ENV: NEXTENV, RESPONSE: { error: 'event "' + TRIGGER.EVENT + '" is not in the DOM event vocabulary' } };
  }
  loginfo(ENV, '[EVENTACTOR]', 'REGISTEREVENTLISTENER START:', {
    SOURCEID: ARGS.SOURCEID, EVENT: ARGS.EVENT, KIND: TRIGGER.KIND,
    PIPELINEID: ARGS.PIPELINEID, STAGEID: ARGS.STAGEID
  });
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.CONTROL && ARGS.CONTROL.trigger && ARGS.CONTROL.trigger.id ? ARGS.CONTROL.trigger.id : ARGS.STAGEID);
  var PREVIOUS = GETTRIGGERMAP(EVENTSLICE.TRIGGERS)[KEY] || null;
  if (PREVIOUS && typeof PREVIOUS.CANCEL === 'function') PREVIOUS.CANCEL();

  var RECORD = {
    KEY: KEY,
    PIPELINEID: ARGS.PIPELINEID,
    STAGEID: ARGS.STAGEID,
    STAGEPATH: ARGS.STAGEPATH || [],
    KIND: TRIGGER.KIND,
    SOURCEID: TRIGGER.SOURCEID || null,
    EVENT: TRIGGER.EVENT || TRIGGER.KIND,
    DOMEVENT: TRIGGER.DOMEVENT || TRIGGER.EVENT || null,
    DELAY: TRIGGER.DELAY || null,
    REPEAT: TRIGGER.REPEAT === true,
    MINWIDTHDELTA: TRIGGER.MINWIDTHDELTA,
    MINHEIGHTDELTA: TRIGGER.MINHEIGHTDELTA,
    LASTVIEWPORT: null,
    STAGE: ARGS.STAGE,
    ENV: ARGS.ENV || {},
    OPTIONS: ARGS.OPTIONS || {},
    FIRECOUNT: 0
  };

  if (TRIGGER.KIND === 'element') {
    ENSUREEVENTOBSERVER(EVENTSLICE);
    if (TRIGGER.EVENT === 'hover' || TRIGGER.EVENT === 'mouseexit') {
      var ELEMENT = (typeof document !== 'undefined') ? document.getElementById(TRIGGER.SOURCEID) : null;
      if (!ELEMENT) return { ENV: NEXTENV, RESPONSE: { error: 'element not found: ' + TRIGGER.SOURCEID } };
      var LISTENER = function(EVENT) {
        RECORD.FIRECOUNT += 1;
        TRIGGERFIRE(RECORD, {
          KIND: 'element', TYPE: TRIGGER.EVENT, DOMEVENT: TRIGGER.DOMEVENT,
          TARGETID: TRIGGER.SOURCEID, TIMESTAMP: Date.now()
        });
      };
      ELEMENT.addEventListener(TRIGGER.DOMEVENT, LISTENER);
      RECORD.CANCEL = function() {
        if (ELEMENT && typeof ELEMENT.removeEventListener === 'function') {
          ELEMENT.removeEventListener(TRIGGER.DOMEVENT, LISTENER);
        }
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
      };
    } else {
      RECORD.CANCEL = function() {
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
      };
    }
  } else if (TRIGGER.KIND === 'window' || TRIGGER.KIND === 'location' || TRIGGER.KIND === 'viewport') {
    ENSUREWINDOWKINDS(EVENTSLICE, TRIGGER.KIND);
    RECORD.CANCEL = function() {
      if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
    };
  } else if (TRIGGER.KIND === 'time') {
    var RESCHEDULE = function() {
      RECORD.TIMER = setTimeout(function() {
        RECORD.FIRECOUNT += 1;
        TRIGGERFIRE(RECORD, {
          KIND: 'time', TYPE: 'time', DELAY: TRIGGER.DELAY,
          FIRECOUNT: RECORD.FIRECOUNT, TIMESTAMP: Date.now()
        });
        if (TRIGGER.REPEAT === true) {
          if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
          if (typeof REGISTERTRIGGER === 'function') REGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY, RECORD);
          RESCHEDULE();
        } else {
          RECORD.TIMER = null;
          if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
        }
      }, TRIGGER.DELAY);
    };
    RECORD.TIMER = null;
    RECORD.CANCEL = function() {
      if (RECORD.TIMER !== null) { clearTimeout(RECORD.TIMER); RECORD.TIMER = null; }
      if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
    };
    RESCHEDULE();
  }

  REGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY, RECORD);
  SCHEDULEGCCYCLE(EVENTSLICE);
  return { ENV: NEXTENV, RESPONSE: { REGISTERED: true, SOURCEID: TRIGGER.SOURCEID || null, EVENT: RECORD.EVENT, KIND: TRIGGER.KIND, KEY: KEY } };
}

function EVENTHANDLER_UNREGISTERTRIGGER(ENV, ARGS) {
  var EVENTSLICE = ENV && ENV.events;
  if (!EVENTSLICE || !EVENTSLICE.TRIGGERS) return { RESPONSE: { RELEASED: false, KEY: null } };
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.BLOCKID);
  var RECORD = GETTRIGGERMAP(EVENTSLICE.TRIGGERS)[KEY] || null;
  if (!RECORD) return { RESPONSE: { RELEASED: false, KEY: KEY } };
  if (typeof RECORD.CANCEL === 'function') RECORD.CANCEL();
  var REMOVED = UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
  return { ENV: ENV, RESPONSE: { RELEASED: REMOVED === true, KEY: KEY } };
}

REGISTERACTORMESSAGE('EVENTACTOR', REGISTEREVENTLISTENERTYPE, EVENTHANDLER_REGISTEREVENTLISTENER);
REGISTERACTORMESSAGE('EVENTACTOR', UNREGISTERTRIGGERTYPE, EVENTHANDLER_UNREGISTERTRIGGER);

// VARIABLE MONITORING: the stage runs when a variable meets a condition expression.
var REGISTERVARIABLEMONITORTYPE = messagetype('REGISTERVARIABLEMONITOR', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  STAGEPATH: optionaltype(arraytype()),
  SOURCEID: optionaltype(stringtype()),
  EVENT: optionaltype(stringtype()),
  TRIGGER: optionaltype(anytype()),
  CONTROL: optionaltype(anytype()),
  ELEMENTS: optionaltype(arraytype()),
  BRIEFCASE: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype()),
  STAGE: optionaltype(anytype()),
  ENV: optionaltype(anytype()),
  VARIABLE: optionaltype(stringtype()),
  CONDITION: optionaltype(anytype()),
  DELAY: optionaltype(anytype()),
  READ: optionaltype(anytype())
});

function VARIABLEVALUEOF(SNAPSHOT, VARIABLE) {
  if (typeof compilepathaccessor === 'function') return compilepathaccessor(VARIABLE)(SNAPSHOT);
  return SNAPSHOT ? SNAPSHOT[VARIABLE] : undefined;
}

function VARIABLECONDITIONMET(CONDITION, VALUE, SNAPSHOT) {
  if (typeof CONDITION === 'function') return CONDITION(VALUE, SNAPSHOT) === true;
  if (CONDITION === null || CONDITION === undefined) return VALUE !== undefined && VALUE !== null && VALUE !== false;
  if (typeof CONDITION === 'string') return String(VALUE) === CONDITION;
  return VALUE === CONDITION;
}

function EVENTHANDLER_REGISTERVARIABLEMONITOR(ENV, ARGS) {
  var NEXTENV = ENSUREEVENTSLICE(ENV);
  var EVENTSLICE = NEXTENV.events;
  if (!EVENTSLICE.TRIGGERS) EVENTSLICE.TRIGGERS = CREATETRIGGERREGISTRY();
  if (!EVENTSLICE.MONITORS) EVENTSLICE.MONITORS = {};
  var TRIGGER = (ARGS.TRIGGER && typeof ARGS.TRIGGER === 'object') ? ARGS.TRIGGER : {};
  var VARIABLE = (typeof ARGS.VARIABLE === 'string' && ARGS.VARIABLE.length > 0)
    ? ARGS.VARIABLE
    : ((typeof TRIGGER.VARIABLE === 'string' && TRIGGER.VARIABLE.length > 0) ? TRIGGER.VARIABLE : (ARGS.SOURCEID || ''));
  var CONDITION = (ARGS.CONDITION !== undefined && ARGS.CONDITION !== null) ? ARGS.CONDITION : (TRIGGER.CONDITION || null);
  var DELAY = (typeof ARGS.DELAY === 'number' && ARGS.DELAY > 0)
    ? ARGS.DELAY
    : ((typeof TRIGGER.DELAY === 'number' && TRIGGER.DELAY > 0) ? TRIGGER.DELAY : 50);
  var READ = (typeof ARGS.READ === 'function') ? ARGS.READ : null;
  if (!VARIABLE) return { ENV: NEXTENV, RESPONSE: { error: '[registervariablemonitor] variable name required' } };
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.CONTROL && ARGS.CONTROL.trigger && ARGS.CONTROL.trigger.id ? ARGS.CONTROL.trigger.id : ARGS.STAGEID);
  var PREVIOUS = GETTRIGGERMAP(EVENTSLICE.TRIGGERS)[KEY] || null;
  if (PREVIOUS && typeof PREVIOUS.CANCEL === 'function') PREVIOUS.CANCEL();
  var RECORD = {
    KEY: KEY, PIPELINEID: ARGS.PIPELINEID, STAGEID: ARGS.STAGEID, STAGEPATH: ARGS.STAGEPATH || [],
    KIND: 'variable', VARIABLE: VARIABLE, EVENT: 'variable', SOURCEID: VARIABLE, DOMEVENT: null,
    STAGE: (ARGS.STAGE && typeof ARGS.STAGE === 'object') ? ARGS.STAGE : {},
    ENV: ARGS.ENV || {}, OPTIONS: ARGS.OPTIONS || {}, FIRECOUNT: 0, LAST: false
  };
  var TICK = function() {
    try {
      var SNAPSHOT = READ ? READ() : {};
      var VALUE = VARIABLEVALUEOF(SNAPSHOT, VARIABLE);
      var MET = false;
      try { MET = VARIABLECONDITIONMET(CONDITION, VALUE, SNAPSHOT); } catch (e) { MET = false; }
      if (MET && RECORD.LAST !== true) {
        RECORD.FIRECOUNT += 1;
        TRIGGERFIRE(RECORD, { KIND: 'variable', TYPE: 'variable', VARIABLE: VARIABLE, VALUE: VALUE, TIMESTAMP: Date.now() });
      }
      RECORD.LAST = MET === true;
    } catch (tickerr) {
      RECORD.LAST = false;
    }
  };
  RECORD.TIMER = setInterval(TICK, DELAY);
  RECORD.CANCEL = function() {
    if (RECORD.TIMER !== null) { clearInterval(RECORD.TIMER); RECORD.TIMER = null; }
    if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
  };
  REGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY, RECORD);
  if (!EVENTSLICE.MONITORS[VARIABLE]) EVENTSLICE.MONITORS[VARIABLE] = [];
  EVENTSLICE.MONITORS[VARIABLE].push(KEY);
  return { ENV: NEXTENV, RESPONSE: { REGISTERED: true, KIND: 'variable', VARIABLE: VARIABLE, KEY: KEY } };
}

REGISTERACTORMESSAGE('EVENTACTOR', REGISTERVARIABLEMONITORTYPE, EVENTHANDLER_REGISTERVARIABLEMONITOR);

var EVENTBEHAVIOR = makebehaviour('EVENTACTOR');
REGISTERDISPATCH('EVENTACTOR', EVENTBEHAVIOR);

var EVENTACTORHANDLE = null;
function EVENTACTORHANDLEINSTANCE() {
  if (!EVENTACTORHANDLE) EVENTACTORHANDLE = CREATEACTORHANDLE('EVENTACTOR');
  return EVENTACTORHANDLE;
}
var EVENTFACADE = makeactorfacade('EVENTACTOR', EVENTACTORHANDLEINSTANCE);
