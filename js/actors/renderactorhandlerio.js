function requireelement(ID, ONMISSING) {
  var EL = document.getElementById(ID);
  if (!EL) return ONMISSING ? ONMISSING(ID) : null;
  return EL;
}

function getstylizercore() {
  return (typeof stylizercore !== 'undefined') ? stylizercore : null;
}

var CRYPTOTYPE = messagetype('CRYPTO', {
  BYTES: numbertype()
});
var PERSISTENCETYPE = messagetype('PERSISTENCE', {
  ACTION: stringtype(),
  KEY: optionaltype(stringtype()),
  VALUE: optionaltype(stringtype())
});
var CREATEELEMENTTYPE = messagetype('CREATEELEMENT', {
  TAG: stringtype(),
  PROPS: optionaltype(objecttype())
});
var CREATECONTAINERTYPE = messagetype('CREATECONTAINER', {});
var CREATEFROMHTMLTYPE = messagetype('CREATEFROMHTML', {
  HTML: stringtype()
});
var PROPERTYTYPE = messagetype('PROPERTY', {
  ID: stringtype(),
  NAME: stringtype(),
  ARGUMENTS: optionaltype(arraytype())
});
var GEOLOCATIONTYPE = messagetype('GEOLOCATION', {
  ENABLEHIGHACCURACY: booleantype(),
  TIMEOUT: numbertype()
});
var LOADSCRIPTTYPE = messagetype('LOADSCRIPT', {
  SRC: stringtype()
});
var LOADINGINDICATORTYPE = messagetype('LOADINGINDICATOR', {
  ACTION: stringtype(),
  MARKUP: optionaltype(stringtype()),
  ID: optionaltype(stringtype())
});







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

REGISTERMESSAGETYPE(CRYPTOTYPE);
REGISTERMESSAGETYPE(PERSISTENCETYPE);
REGISTERMESSAGETYPE(CREATEELEMENTTYPE);
REGISTERMESSAGETYPE(CREATECONTAINERTYPE);
REGISTERMESSAGETYPE(CREATEFROMHTMLTYPE);
REGISTERMESSAGETYPE(PROPERTYTYPE);
REGISTERMESSAGETYPE(GEOLOCATIONTYPE);
REGISTERMESSAGETYPE(LOADSCRIPTTYPE);
REGISTERMESSAGETYPE(LOADINGINDICATORTYPE);
REGISTERMESSAGETYPE(REGISTEREVENTLISTENERTYPE);



function RENDERHANDLER_PING(ENV, ARGS) { return true; }

function RENDERHANDLER_CRYPTO(ENV, ARGS) {
  var WIN = typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : null));
  var ARRAY = new Uint8Array(ARGS.BYTES);
  WIN.crypto.getRandomValues(ARRAY);
  return { RESPONSE: Array.prototype.slice.call(ARRAY) };
}

function RENDERHANDLER_PERSISTENCE(ENV, ARGS) {
  var WIN = typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : null));
  var STORAGE = WIN.localStorage;
  if (!STORAGE) return { RESPONSE: { ERROR: 'localStorage unavailable' } };
  try {
    if (ARGS.ACTION === 'getItem') return { RESPONSE: { VALUE: STORAGE.getItem(ARGS.KEY) } };
    else if (ARGS.ACTION === 'setItem') { STORAGE.setItem(ARGS.KEY, ARGS.VALUE); return { RESPONSE: { SUCCESS: true } }; }
    else if (ARGS.ACTION === 'removeItem') { STORAGE.removeItem(ARGS.KEY); return { RESPONSE: { SUCCESS: true } }; }
    else if (ARGS.ACTION === 'clear') { STORAGE.clear(); return { RESPONSE: { SUCCESS: true } }; }
    else return { RESPONSE: { ERROR: 'unknown persistence action: ' + ARGS.ACTION } };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_CREATEELEMENT(ENV, ARGS) {
  try {
    var EL = document.createElement(ARGS.TAG);
    if (ARGS.PROPS) Object.keys(ARGS.PROPS).forEach(function(PROP) { EL[PROP] = ARGS.PROPS[PROP]; });
    var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var DOMREFFN = (typeof createdomref === 'function') ? createdomref : function(E) { return E; };
    return { RESPONSE: DOMREFFN(EL, REG) };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_CREATECONTAINER(ENV, ARGS) {
  try {
    var REG2 = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var DOMREFFN2 = (typeof createdomref === 'function') ? createdomref : function(E) { return E; };
    return { RESPONSE: DOMREFFN2(document.createElement('div'), REG2) };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_CREATEFROMHTML(ENV, ARGS) {
  try {
    var WRAPPER = document.createElement('div');
    WRAPPER.innerHTML = ARGS.HTML;
    var CHILD = WRAPPER.firstElementChild || WRAPPER;
    var REG3 = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var DOMREFFN3 = (typeof createdomref === 'function') ? createdomref : function(E) { return E; };
    return { RESPONSE: DOMREFFN3(CHILD, REG3) };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_PROPERTY(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function() { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var FN = EL[ARGS.NAME];
  if (typeof FN !== 'function') return { RESPONSE: { ERROR: 'property "' + ARGS.NAME + '" is not a function' } };
  try { return { RESPONSE: FN.apply(EL, ARGS.ARGUMENTS || []) }; } catch (E) { return { RESPONSE: { ERROR: E.message } }; }
}



function RENDERHANDLER_GEOLOCATION(ENV, ARGS) {
  return new Promise(function(RESOLVE) {
    var WIN = typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : null));
    var GEO = WIN.navigator && WIN.navigator.geolocation;
    if (!GEO) { RESOLVE({ RESPONSE: { ERROR: 'geolocation API unavailable' } }); return; }
    GEO.getCurrentPosition(
      function(POS) { RESOLVE({ RESPONSE: { LATITUDE: POS.coords.latitude, LONGITUDE: POS.coords.longitude, ACCURACY: POS.coords.accuracy } }); },
      function(ERR) { RESOLVE({ RESPONSE: { ERROR: 'geolocation failed: ' + ERR.message } }); },
      { enableHighAccuracy: ARGS.ENABLEHIGHACCURACY || false, timeout: ARGS.TIMEOUT || 5000 }
    );
  });
}

function RENDERHANDLER_LOADSCRIPT(ENV, ARGS) {
  return new Promise(function(RESOLVE) {
    if (!ARGS.SRC || typeof ARGS.SRC !== 'string') {
      RESOLVE({ RESPONSE: { LOADED: false, ERROR: 'LOADSCRIPT requires SRC as a non-empty string' } });
      return;
    }
    if (typeof document === 'undefined' || !document.head) {
      RESOLVE({ RESPONSE: { LOADED: false, ERROR: 'document.head unavailable' } });
      return;
    }
    var SETTLED = false;
    var TIMER = null;
    function settle(PAYLOAD) {
      if (SETTLED) return;
      SETTLED = true;
      if (TIMER !== null) clearTimeout(TIMER);
      RESOLVE({ RESPONSE: PAYLOAD });
    }
    var S = document.createElement('script');
    S.src = ARGS.SRC;
    S.addEventListener('load', function() { settle({ LOADED: true }); }, { once: true });
    S.addEventListener('error', function() { settle({ LOADED: false, ERROR: 'failed to load ' + ARGS.SRC }); }, { once: true });
    TIMER = setTimeout(function() {
      settle({ LOADED: false, ERROR: 'load-timeout: ' + ARGS.SRC });
    }, GETSCRIPTLOADTIMEOUT());
    document.head.appendChild(S);
  });
}

function RENDERHANDLER_RECOVER(ENV, ARGS) {
  return WAITFORDOMREADY().then(function() {
    return DBRESTORE('actor:state:render').then(function(SAVED) {
      var NEXTENV = {};
      Object.keys(ENV).forEach(function(K) { NEXTENV[K] = ENV[K]; });
      NEXTENV.RENDER = (SAVED !== null && SAVED !== undefined) ? SAVED : { HTML: '', VIEWPORT: null, ACTORREGISTRY: null, SCRIPTTAGS: [] };
      SCHEDULEGCCYCLE(NEXTENV.RENDER);
      REINJECTSCRIPTTAGS(NEXTENV.RENDER.SCRIPTTAGS || NEXTENV.RENDER.scriptTags || []);
      SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
        UPDATES: [{ PATH: 'RENDER', VALUE: NEXTENV.RENDER }]
      }, GENERATETAG(), 'RENDERACTOR');
      return NEXTENV;
    }).catch(function(E) {
      var NEXTENV = {};
      Object.keys(ENV).forEach(function(K) { NEXTENV[K] = ENV[K]; });
      NEXTENV.RENDER = { HTML: '', VIEWPORT: null, ACTORREGISTRY: null, SCRIPTTAGS: [] };
      SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
        UPDATES: [{ PATH: 'RENDER', VALUE: NEXTENV.RENDER }]
      }, GENERATETAG(), 'RENDERACTOR');
      return NEXTENV;
    });
  });
}

function RENDERHANDLER_LOADINGINDICATOR(ENV, ARGS) {
  var action = ARGS.ACTION;
  var id = (typeof ARGS.ID === 'string' && ARGS.ID.length > 0) ? ARGS.ID : 'loadingindicator';
  if (action === 'SHOW') {
    var defaultmarkup = '<span role="status" aria-live="polite"></span>';
    var markup = (typeof ARGS.MARKUP === 'string' && ARGS.MARKUP.length > 0) ? ARGS.MARKUP : defaultmarkup;
    var existing = document.getElementById(id);
    if (!existing) {
      var container = document.createElement('div');
      container.id = id;
      container.innerHTML = markup;
      document.body.appendChild(container);
      return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'SHOW', CREATED: true } };
    }
    existing.innerHTML = markup;
    return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'SHOW', CREATED: false } };
  }
  if (action === 'HIDE') {
    var el = document.getElementById(id);
    if (el && el.parentNode) { el.parentNode.removeChild(el); return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'HIDE', REMOVED: true } }; }
    return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'HIDE', REMOVED: false } };
  }
  return { RESPONSE: { ERROR: 'LOADINGINDICATOR requires ACTION SHOW|HIDE' } };
}

function RENDERHANDLER_REGISTEREVENTLISTENER(ENV, ARGS) {
  var NEXTENV = ENSURERENDERSLICE(ENV);
  var RENDERSLICE = NEXTENV.render;
  if (!RENDERSLICE.TRIGGERS) RENDERSLICE.TRIGGERS = CREATETRIGGERREGISTRY();
  var TRIGGER = (ARGS.TRIGGER && typeof ARGS.TRIGGER === 'object') ? ARGS.TRIGGER : null;
  if (!TRIGGER && ARGS.SOURCEID && ARGS.EVENT) {
    TRIGGER = { KIND: 'element', SOURCEID: ARGS.SOURCEID, EVENT: ARGS.EVENT, DOMEVENT: ARGS.EVENT };
  }
  if (!TRIGGER) return { RESPONSE: { error: '[registereventstage] trigger descriptor absent' } };
  loginfo(ENV, '[RENDERACTOR]', 'REGISTEREVENTLISTENER START:', {
    SOURCEID: ARGS.SOURCEID, EVENT: ARGS.EVENT, KIND: TRIGGER.KIND,
    PIPELINEID: ARGS.PIPELINEID, STAGEID: ARGS.STAGEID
  });
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.CONTROL && ARGS.CONTROL.trigger && ARGS.CONTROL.trigger.id ? ARGS.CONTROL.trigger.id : ARGS.STAGEID);
  var PREVIOUS = GETTRIGGERMAP(RENDERSLICE.TRIGGERS)[KEY] || null;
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
    ENSUREEVENTOBSERVER(RENDERSLICE);
    if (TRIGGER.EVENT === 'hover' || TRIGGER.EVENT === 'mouseexit') {
      var ELEMENT = (typeof document !== 'undefined') ? document.getElementById(TRIGGER.SOURCEID) : null;
      if (!ELEMENT) return { RESPONSE: { error: 'element not found: ' + TRIGGER.SOURCEID } };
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
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
      };
    } else {
      RECORD.CANCEL = function() {
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
      };
    }
  } else if (TRIGGER.KIND === 'window' || TRIGGER.KIND === 'location' || TRIGGER.KIND === 'viewport') {
    ENSUREWINDOWKINDS(RENDERSLICE, TRIGGER.KIND);
    RECORD.CANCEL = function() {
      if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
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
          if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
          if (typeof REGISTERTRIGGER === 'function') REGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY, RECORD);
          RESCHEDULE();
        } else {
          RECORD.TIMER = null;
          if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
        }
      }, TRIGGER.DELAY);
    };
    RECORD.TIMER = null;
    RECORD.CANCEL = function() {
      if (RECORD.TIMER !== null) { clearTimeout(RECORD.TIMER); RECORD.TIMER = null; }
      if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
    };
    RESCHEDULE();
  }

  REGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY, RECORD);
  SCHEDULEGCCYCLE(RENDERSLICE);
  SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
    UPDATES: [{ PATH: 'RENDER', VALUE: RENDERSLICE }]
  }, GENERATETAG(), 'RENDERACTOR');
  return { RESPONSE: { REGISTERED: true, SOURCEID: TRIGGER.SOURCEID || null, EVENT: RECORD.EVENT, KIND: TRIGGER.KIND, KEY: KEY } };
}

var UNREGISTERTRIGGERTYPE = messagetype('UNREGISTERTRIGGER', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  BLOCKID: stringtype()
});

REGISTERMESSAGETYPE(UNREGISTERTRIGGERTYPE);

function RENDERHANDLER_UNREGISTERTRIGGER(ENV, ARGS) {
  var RENDERSLICE = ENV.render;
  if (!RENDERSLICE || !RENDERSLICE.TRIGGERS) return { RESPONSE: { RELEASED: false, KEY: null } };
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.BLOCKID);
  var RECORD = GETTRIGGERMAP(RENDERSLICE.TRIGGERS)[KEY] || null;
  if (!RECORD) return { RESPONSE: { RELEASED: false, KEY: KEY } };
  if (typeof RECORD.CANCEL === 'function') RECORD.CANCEL();
  var REMOVED = UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
  SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
    UPDATES: [{ PATH: 'RENDER', VALUE: RENDERSLICE }]
  }, GENERATETAG(), 'RENDERACTOR');
  return { RESPONSE: { RELEASED: REMOVED === true, KEY: KEY } };
}

REGISTERACTORMESSAGE('RENDERACTOR', UNREGISTERTRIGGERTYPE,
  RENDERHANDLER_UNREGISTERTRIGGER);



REGISTERACTORMESSAGE('RENDERACTOR', PINGTYPE,
  RENDERHANDLER_PING);

REGISTERACTORMESSAGE('RENDERACTOR', CRYPTOTYPE,
  RENDERHANDLER_CRYPTO);

REGISTERACTORMESSAGE('RENDERACTOR', PERSISTENCETYPE,
  RENDERHANDLER_PERSISTENCE);

REGISTERACTORMESSAGE('RENDERACTOR', CREATEELEMENTTYPE,
  RENDERHANDLER_CREATEELEMENT);

REGISTERACTORMESSAGE('RENDERACTOR', CREATECONTAINERTYPE,
  RENDERHANDLER_CREATECONTAINER);

REGISTERACTORMESSAGE('RENDERACTOR', CREATEFROMHTMLTYPE,
  RENDERHANDLER_CREATEFROMHTML);

REGISTERACTORMESSAGE('RENDERACTOR', PROPERTYTYPE,
  RENDERHANDLER_PROPERTY);

REGISTERACTORMESSAGE('RENDERACTOR', GEOLOCATIONTYPE,
  RENDERHANDLER_GEOLOCATION);

REGISTERACTORMESSAGE('RENDERACTOR', LOADSCRIPTTYPE,
  RENDERHANDLER_LOADSCRIPT);

REGISTERACTORMESSAGE('RENDERACTOR', RECOVERTYPE,
  RENDERHANDLER_RECOVER);

REGISTERACTORMESSAGE('RENDERACTOR', LOADINGINDICATORTYPE,
  RENDERHANDLER_LOADINGINDICATOR);

REGISTERACTORMESSAGE('RENDERACTOR', REGISTEREVENTLISTENERTYPE,
		     RENDERHANDLER_REGISTEREVENTLISTENER);

function FAILEDELEMENT(ID) {
  return { RESPONSE: { ERROR: 'element not found: ' + ID } };
}

function SKIPPEDELEMENT(ID) {
  return { RESPONSE: { APPLIED: false, SKIPPED: 'element not found: ' + ID } };
}
