function domquerycmd(CMD, KIND, MSGTYPE, MEMBERS, BLOCKPROPS, IDEXEMPT, REQUIREDPROPS) {
  return Object.freeze({ CMD: CMD, KIND: KIND, MSGTYPE: MSGTYPE, MEMBERS: Object.freeze(MEMBERS), BLOCKPROPS: Object.freeze(BLOCKPROPS), IDEXEMPT: IDEXEMPT, REQUIREDPROPS: Object.freeze(REQUIREDPROPS) });
}

var DOMQUERYCOMMANDS = Object.freeze({
  gethtml: domquerycmd('gethtml', 'getter', 'GETHTML', ['ID'], ['id'], false, []),
  getvalue: domquerycmd('getvalue', 'getter', 'GETVALUE', ['ID'], ['id'], false, []),
  getstyle: domquerycmd('getstyle', 'getter', 'GETSTYLE', ['ID'], ['id'], false, []),
  getposition: domquerycmd('getposition', 'getter', 'GETPOSITION', ['ID'], ['id'], false, []),
  getlayout: domquerycmd('getlayout', 'getter', 'GETLAYOUT', ['ID'], ['id'], false, []),
  sethtml: domquerycmd('sethtml', 'setter', 'SETHTML', ['ID','VALUE'], ['id','value'], false, ['value']),
  setposition: domquerycmd('setposition', 'setter', 'SETPOSITION', ['ID','VALUE','OVERLAP'], ['id','value','overlap'], false, ['value']),
  setstyle: domquerycmd('setstyle', 'setter', 'SETSTYLE', ['ID','VALUE'], ['id','value'], false, ['value']),
  setvalue: domquerycmd('setvalue', 'setter', 'SETVALUE', ['ID','VALUE'], ['id','value'], false, ['value']),
  setlayout: domquerycmd('setlayout', 'setter', 'SETLAYOUT', ['ID','VALUE'], ['id','value'], false, ['value']),
  toggleclass: domquerycmd('toggleclass', 'setter', 'TOGGLECLASS', ['ID','CLASSNAME','FORCE'], ['id','classname','force'], false, ['classname']),
  property: domquerycmd('property', 'message', 'PROPERTY', ['ID','NAME','ARGUMENTS'], ['id','name','arguments'], false, []),
  getviewport: domquerycmd('getviewport', 'getter', 'GETVIEWPORT', [], [], true, []),
  getscreen: domquerycmd('getscreen', 'getter', 'GETSCREEN', [], [], true, []),
  matchmedia: domquerycmd('matchmedia', 'getter', 'MATCHMEDIA', ['QUERY'], ['query'], true, []),
  getelements: domquerycmd('getelements', 'getter', 'GETELEMENTS', ['ID','TAGNAME','LIMIT'], ['id','tagname','limit'], false, []),
  getelement: domquerycmd('getelement', 'getter', 'GETELEMENT', ['ID'], ['id'], false, []),
  checkoverflow: domquerycmd('checkoverflow', 'getter', 'CHECKOVERFLOW', ['ID','OPTIONS'], ['id','options'], false, []),
  checkspacing: domquerycmd('checkspacing', 'getter', 'CHECKSPACING', ['ID','OPTIONS'], ['id','options'], false, []),
  checkoverlap: domquerycmd('checkoverlap', 'getter', 'CHECKOVERLAP', ['ID','OPTIONS'], ['id','options'], false, []),
  checkscrollability: domquerycmd('checkscrollability', 'getter', 'CHECKSCROLLABILITY', ['ID','OPTIONS'], ['id','options'], false, []),
  checkcontrolledoverlay: domquerycmd('checkcontrolledoverlay', 'getter', 'CHECKCONTROLLEDOVERLAY', ['ID','OPTIONS'], ['id','options'], false, []),
  correctoverflow: domquerycmd('correctoverflow', 'setter', 'CORRECTOVERFLOW', ['ID','OPTIONS'], ['id','options'], false, []),
  correctspacing: domquerycmd('correctspacing', 'setter', 'CORRECTSPACING', ['ID','OPTIONS'], ['id','options'], false, []),
  correctoverlap: domquerycmd('correctoverlap', 'setter', 'CORRECTOVERLAP', ['ID','OPTIONS'], ['id','options'], false, []),
  correctscrollability: domquerycmd('correctscrollability', 'setter', 'CORRECTSCROLLABILITY', ['ID','OPTIONS'], ['id','options'], false, []),
  correctcontrolledoverlay: domquerycmd('correctcontrolledoverlay', 'setter', 'CORRECTCONTROLLEDOVERLAY', ['ID','OPTIONS'], ['id','options'], false, []),
  rewritestyleattrs: domquerycmd('rewritestyleattrs', 'setter', 'REWRITESTYLEATTRS', ['ID','RULES','AXES'], ['id','rules','axes'], false, ['rules']),
  consolidatestyles: domquerycmd('consolidatestyles', 'setter', 'CONSOLIDATESTYLES', ['ID','SAFEPROPS'], ['id','safeprops'], false, []),
  boardlayout: domquerycmd('boardlayout', 'setter', 'BOARDLAYOUT', ['ID','STACK','RECT','AGAINST','RELATION','VIEWPORT','FORCE','ARRANGE','GAP','LATCH','MEMORY'], ['id','stack','rect','against','relation','viewport','force','arrange','gap','latch','memory'], false, []),
  palettegenerate: domquerycmd('palettegenerate', 'message', 'PALETTEGENERATE', ['ID','RULESET','OVERRIDES'], ['id','ruleset','overrides'], false, []),
  optimizecontrast: domquerycmd('optimizecontrast', 'setter', 'OPTIMIZECONTRAST', ['ID','THEMESTYLES','OPTIONS'], ['id','themestyles','options'], false, []),
  optimizeharmony: domquerycmd('optimizeharmony', 'setter', 'OPTIMIZEHARMONY', ['ID','THEMESTYLES','OPTIONS'], ['id','themestyles','options'], false, []),
  optimizetextvisibility: domquerycmd('optimizetextvisibility', 'setter', 'OPTIMIZETEXTVISIBILITY', ['ID','THEMESTYLES','OPTIONS'], ['id','themestyles','options'], false, []),
  optimizebuttonvisibility: domquerycmd('optimizebuttonvisibility', 'setter', 'OPTIMIZEBUTTONVISIBILITY', ['ID','THEMESTYLES','OPTIONS'], ['id','themestyles','options'], false, []),
  verifycontrast: domquerycmd('verifycontrast', 'getter', 'VERIFYCONTRAST', ['ID','MINRATIO'], ['id','minratio'], false, []),
  verifytextvisibility: domquerycmd('verifytextvisibility', 'getter', 'VERIFYTEXTVISIBILITY', ['ID'], ['id'], false, []),
  verifybuttonvisibility: domquerycmd('verifybuttonvisibility', 'getter', 'VERIFYBUTTONVISIBILITY', ['ID'], ['id'], false, []),
  verifyharmony: domquerycmd('verifyharmony', 'getter', 'VERIFYHARMONY', ['ID','OPTIONS'], ['id','options'], false, []),
  checkfocusvisibility: domquerycmd('checkfocusvisibility', 'getter', 'CHECKFOCUSVISIBILITY', ['ID'], ['id'], false, []),
  boardof: domquerycmd('boardof', 'getter', 'BOARDOF', ['ID', 'LABEL'], ['id', 'label'], false, ['id']),
  relayout: domquerycmd('relayout', 'message', 'RELAYOUT', ['ID','OPTIONS','VIEWPORT'], ['id','options','viewport'], false, []),
  fitmonitor: domquerycmd('fitmonitor', 'setter', 'FITMONITOR', ['ID','ORDER','AXIS'], ['id','order','axis'], false, ['order']),
  fit: domquerycmd('fit', 'setter', 'LAYOUTFIT', ['ID','MODE','AXIS'], ['id','mode','axis'], false, ['mode']),
  resize: domquerycmd('resize', 'setter', 'LAYOUTRESIZE', ['ID','WIDTH','HEIGHT','MINWIDTH','MAXWIDTH','MINHEIGHT','MAXHEIGHT','OVERLAP'], ['id','width','height','minwidth','maxwidth','minheight','maxheight','overlap'], false, []),
  hide: domquerycmd('hide', 'setter', 'LAYOUTHIDE', ['ID','MODE'], ['id','mode'], false, []),
  show: domquerycmd('show', 'setter', 'LAYOUTSHOW', ['ID','DISPLAY'], ['id','display'], false, []),
  organizationaudit: domquerycmd('organizationaudit', 'getter', 'ORGANIZATIONAUDIT', ['ID','CELLS','RELATIONS','OPTIONS'], ['id','cells','relations','options'], false, [])
});
function DOMQUERYTABLEFROMCOMMANDS(FIELD) {
  var OUT = {};
  Object.keys(DOMQUERYCOMMANDS).forEach(function (C) { OUT[C] = DOMQUERYCOMMANDS[C][FIELD]; });
  return Object.freeze(OUT);
}

var DOMQUERYMESSAGEFIELDS = DOMQUERYTABLEFROMCOMMANDS('MEMBERS');

var DOMQUERYBLOCKPROPERTIES = DOMQUERYTABLEFROMCOMMANDS('BLOCKPROPS');

function DOMWALKELEMENTS(SUBJECT) {
  var OUT = [];
  function add(S) {
    if (S === null || S === undefined) return;
    if (Array.isArray(S)) { S.forEach(add); return; }
    if (typeof S === 'string') {
      if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
        var EL = document.getElementById(S);
        if (EL) OUT.push(EL);
      }
      return;
    }
    if (typeof S === 'object') OUT.push(S);
  }
  add(SUBJECT);
  return OUT;
}

function DOMDESCENDANTS(EL) {
  var OUT = [];
  function walk(NODE) {
    if (!NODE) return;
    OUT.push(NODE);
    var KIDS = NODE.children || [];
    for (var I = 0; I < KIDS.length; I += 1) walk(KIDS[I]);
  }
  walk(EL);
  return OUT;
}

function WITHELEMENT(ID, REJECT, FN) {
  if (!ID || typeof ID !== 'string') {
    if (typeof REJECT === 'function') REJECT(new Error('[RENDERACTOR] id must be a non-empty string'));
    return null;
  }
  var EL = document.getElementById(ID);
  if (!EL) {
    if (typeof REJECT === 'function') REJECT(new Error('[RENDERACTOR] element not found: ' + ID));
    return null;
  }
  return FN(EL);
}

function WITHELEMENTRETRY(ID, REJECT, FN, TIMEOUT) {
  if (TIMEOUT === undefined) TIMEOUT = 5000;
  var EXISTING = document.getElementById(ID);
  if (EXISTING) {
    try { return Promise.resolve(FN(EXISTING)); }
    catch (ERR) { return Promise.reject(ERR); }
  }
  return new Promise(function(RESOLVE, REJECTPROMISE) {
    var OBSERVER = null;
    var TIMEOUTID = setTimeout(function() {
      if (OBSERVER) OBSERVER.disconnect();
      REJECTPROMISE(new Error('[RENDERACTOR] element not found after timeout: ' + ID));
    }, TIMEOUT);
    OBSERVER = new MutationObserver(function() {
      var EL = document.getElementById(ID);
      if (EL) {
        clearTimeout(TIMEOUTID);
        OBSERVER.disconnect();
        try { RESOLVE(FN(EL)); } catch (ERR) { REJECTPROMISE(ERR); }
      }
    });
    OBSERVER.observe(document.body, { childList: true, subtree: true });
  });
}

function WAITFORDOMREADY() {
  if (typeof document === 'undefined') return Promise.resolve();
  if (document.readyState === 'loading') {
    return new Promise(function(RESOLVE) { document.addEventListener('DOMContentLoaded', RESOLVE, { once: true }); });
  }
  if (document.readyState !== 'complete') {
    return new Promise(function(RESOLVE) { window.addEventListener('load', RESOLVE, { once: true }); });
  }
  return Promise.resolve();
}

function REINJECTSCRIPTTAGS(SCRIPTTAGS) {
  if (!SCRIPTTAGS || !SCRIPTTAGS.length || typeof document === 'undefined') return;
  var EXISTINGSRCS = {};
  Array.prototype.slice.call(document.head.getElementsByTagName('script')).forEach(function(S) { if (S.src) EXISTINGSRCS[S.src] = true; });
  SCRIPTTAGS.forEach(function(SRC) {
    if (!EXISTINGSRCS[SRC]) {
      var SCRIPT = document.createElement('script');
      SCRIPT.src = SRC;
      document.head.appendChild(SCRIPT);
      loginfo({}, '[RENDERACTOR]', 'RE-INJECTED SCRIPT TAG:', SRC);
    }
  });
}

function SUDETECTVIEWPORTWIDTH() {
  if (typeof document !== 'undefined' && document.documentElement && document.documentElement.clientWidth > 0) {
    return document.documentElement.clientWidth;
  }
  if (typeof window !== 'undefined' && typeof window.innerWidth === 'number' && window.innerWidth > 0) {
    return window.innerWidth;
  }
  if (typeof window !== 'undefined' && window.screen && typeof window.screen.width === 'number' && window.screen.width > 0) {
    var dpr = (typeof window.devicePixelRatio === 'number' && window.devicePixelRatio > 0) ? window.devicePixelRatio : 1;
    return Math.round(window.screen.width / dpr);
  }
  return null;
}

function SUDETECTFONTSIZE(NODE) {
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    try {
      if (NODE && typeof NODE === 'object' && NODE.nodeType === 1) {
        var cs = window.getComputedStyle(NODE);
        if (cs && cs.fontSize) {
          var v = parseFloat(cs.fontSize);
          if (isFinite(v) && v > 0) return v;
        }
      }
      if (typeof document !== 'undefined' && document.documentElement) {
        var csr = window.getComputedStyle(document.documentElement);
        if (csr && csr.fontSize) {
          var vr = parseFloat(csr.fontSize);
          if (isFinite(vr) && vr > 0) return vr;
        }
      }
    } catch (_) {  }
  }
  return 16;
}

function SUDETECTVIEWPORTHEIGHT() {
  if (typeof document !== 'undefined' && document.documentElement && document.documentElement.clientHeight > 0) {
    return document.documentElement.clientHeight;
  }
  if (typeof window !== 'undefined' && typeof window.innerHeight === 'number' && window.innerHeight > 0) {
    return window.innerHeight;
  }
  if (typeof window !== 'undefined' && window.screen && typeof window.screen.height === 'number' && window.screen.height > 0) {
    var dpr = (typeof window.devicePixelRatio === 'number' && window.devicePixelRatio > 0) ? window.devicePixelRatio : 1;
    return Math.round(window.screen.height / dpr);
  }
  return null;
}

var EVENTLISTENERREGISTEREDTYPE;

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

var EVENTWORLDSNAPSHOT = { current: null, requested: false };

function OBSERVEWORLDMAPONCE() {
  if (EVENTWORLDSNAPSHOT.requested) return;
  EVENTWORLDSNAPSHOT.requested = true;
  SENDINSTRUCTION('WORLDMAPACTOR', 'OBSERVE', {
    OBSERVER: function (ENV) { EVENTWORLDSNAPSHOT.current = ENV; }
  });
}

function PIPELINEENVOF(PIPELINEID) {
  var WORLD = EVENTWORLDSNAPSHOT.current;
  if (WORLD !== null && WORLD.PIPELINES && typeof WORLD.PIPELINES === 'object' &&
      WORLD.PIPELINES[PIPELINEID] !== undefined) {
    return WORLD.PIPELINES[PIPELINEID];
  }
  return {};
}

function TRIGGERFIRE(RECORD, PAYLOAD) {

  var EVENTTRIGGERPAYLOAD = {
    PIPELINEID: RECORD.PIPELINEID,
    STAGEID: RECORD.STAGEID,
    STAGEPATH: RECORD.STAGEPATH,
    EVENTPAYLOAD: PAYLOAD,
    STAGE: RECORD.STAGE,
    ENV: PIPELINEENVOF(RECORD.PIPELINEID),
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
    var IDBEARER = TARGET;
    while (IDBEARER && !IDBEARER.id) IDBEARER = IDBEARER.parentElement;
    var TARGETID = IDBEARER ? IDBEARER.id : null;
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
          ENV: PIPELINEENVOF(CONSUMER.PIPELINEID),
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

var REGISTEREVENTLISTENERTYPE;

var UNREGISTERTRIGGERTYPE;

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
    OPTIONS: ARGS.OPTIONS || {},
    FIRECOUNT: 0
  };

  if (TRIGGER.KIND === 'element') {
    var ELEMENT = (TRIGGER.ELEMENT && typeof TRIGGER.ELEMENT === 'object') ? TRIGGER.ELEMENT : null;
    if (!ELEMENT && typeof document !== 'undefined' && typeof TRIGGER.SOURCEID === 'string' && TRIGGER.SOURCEID.length > 0) {
      ELEMENT = document.getElementById(TRIGGER.SOURCEID);
    }
    var DOMEVENT = TRIGGER.DOMEVENT || TRIGGER.EVENT;
    if (!ELEMENT) {
      if (DOMEVENT === 'click' || DOMEVENT === 'input' || DOMEVENT === 'change') {
        ENSUREEVENTOBSERVER(EVENTSLICE);
        RECORD.CANCEL = function() {
          if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
        };
      } else {
        return { ENV: NEXTENV, RESPONSE: { error: 'element not found: ' + String(TRIGGER.SOURCEID || '') } };
      }
    } else {
    var GLOBALHANDLED = (DOMEVENT === 'click' || DOMEVENT === 'input' || DOMEVENT === 'change')
      && ELEMENT.id && typeof document !== 'undefined' && document.getElementById(ELEMENT.id) === ELEMENT;
    if (GLOBALHANDLED) {
      ENSUREEVENTOBSERVER(EVENTSLICE);
      RECORD.CANCEL = function() {
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
      };
    } else {
      var DIRECTLISTENER = function(EVENT) {
        RECORD.FIRECOUNT += 1;
        var TARGET = (EVENT && EVENT.target) ? EVENT.target : ELEMENT;
        var PAYLOAD = {
          KIND: 'element', TYPE: TRIGGER.EVENT, DOMEVENT: DOMEVENT,
          TARGETID: (TARGET && TARGET.id) ? TARGET.id : (TRIGGER.SOURCEID || ELEMENT.id || ''),
          KEY: (EVENT && typeof EVENT.key === 'string') ? EVENT.key : '',
          VALUE: (TARGET && typeof TARGET.value !== 'undefined') ? TARGET.value : null,
          SHIFT: !!(EVENT && EVENT.shiftKey === true),
          TIMESTAMP: Date.now()
        };
        TRIGGERFIRE(RECORD, PAYLOAD);
      };
      ELEMENT.addEventListener(DOMEVENT, DIRECTLISTENER);
      RECORD.ELEMENT = ELEMENT;
      RECORD.CANCEL = function() {
        if (ELEMENT && typeof ELEMENT.removeEventListener === 'function') {
          ELEMENT.removeEventListener(DOMEVENT, DIRECTLISTENER);
        }
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(EVENTSLICE.TRIGGERS, KEY);
      };
    }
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


var WATCHVARIABLETYPE;

var VARIABLEWATCHES = {};

function WXWATCHKEY(PIPELINEID, VARIABLE) {
  return String(PIPELINEID) + '\u0001' + String(VARIABLE);
}

function WXFIREWATCHERS(W) {
  var KEYS = Object.keys(W.WATCHERS);
  var KI = 0;
  while (KI < KEYS.length) {
    var REC = W.WATCHERS[KEYS[KI]];
    if (REC && REC.CANCELLED !== true) {
      REC.FIRECOUNT = (REC.FIRECOUNT || 0) + 1;
      TRIGGERFIRE(REC, { KIND: 'variable', TYPE: 'variable', VARIABLE: W.VARIABLE, TIMESTAMP: Date.now() });
    }
    KI = KI + 1;
  }
}

function WXSWEEP(W) {
  W.TIMER = null;
  var NOWMS = Date.now();
  var LIVE = {};
  var ANYLIVE = false;
  var IDS = Object.keys(W.WATCHERS);
  var II = 0;
  while (II < IDS.length) {
    var CAND = W.WATCHERS[IDS[II]];
    if (CAND && CAND.CANCELLED !== true && (CAND.EXPIRES === null || NOWMS < CAND.EXPIRES)) {
      LIVE[IDS[II]] = CAND;
      ANYLIVE = true;
    }
    II = II + 1;
  }
  W.WATCHERS = LIVE;
  if (ANYLIVE !== true) {
    if (VARIABLEWATCHES[W.KEY] === W) delete VARIABLEWATCHES[W.KEY];
    return;
  }
  try {
    var WORLD = EVENTWORLDSNAPSHOT.current;
    var WATCH = (WORLD && WORLD.WATCH && typeof WORLD.WATCH === 'object' && WORLD.WATCH[W.PIPELINEID] && typeof WORLD.WATCH[W.PIPELINEID] === 'object') ? WORLD.WATCH[W.PIPELINEID] : null;
    if (WATCH && WATCH[W.VARIABLE] === true) {
      var SLOT = 'WATCH.' + W.PIPELINEID + '.' + W.VARIABLE;
      if (typeof exchange === 'function') {
        var ENVSLOT = 'PIPELINES.' + W.PIPELINEID + '.' + W.VARIABLE;
        var WXCONSUME = function(RETRY) {
          Promise.resolve(exchange('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: SLOT, VALUE: false }, { PATH: ENVSLOT, VALUE: false }] }, 2000, 'RESPONSE'))
            .then(function() {
              return exchange('WORLDMAPACTOR', 'GETWORLDMAP', {}, 2000, 'RESPONSE');
            })
            .then(function(CONFIRMED) {
              var WSLOT = CONFIRMED && CONFIRMED.WATCH ? CONFIRMED.WATCH[W.PIPELINEID] : null;
              var CV = (WSLOT && typeof WSLOT === 'object') ? WSLOT[W.VARIABLE] : undefined;
              if (CV === true && RETRY > 0) { WXCONSUME(RETRY - 1); return; }
              if (CV !== true) WXFIREWATCHERS(W);
            })
            .catch(function() { });
        };
        WXCONSUME(4);
      } else {
        if (typeof SENDINSTRUCTION === 'function') {
          SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: SLOT, VALUE: false }, { PATH: 'PIPELINES.' + W.PIPELINEID + '.' + W.VARIABLE, VALUE: false }] }, GENERATETAG(), 'EVENTACTOR');
        }
        WXFIREWATCHERS(W);
      }
    }
  } catch (sweeperr) { }
  if (VARIABLEWATCHES[W.KEY] === W && W.TIMER === null) {
    W.TIMER = setTimeout(function() { WXSWEEP(W); }, W.INTERVAL);
  }
}

function EVENTHANDLER_WATCHVARIABLE(ENV, ARGS) {
  var NEXTENV = ENSUREEVENTSLICE(ENV);
  var TRIGGER = (ARGS.TRIGGER && typeof ARGS.TRIGGER === 'object') ? ARGS.TRIGGER : {};
  var VARIABLE = (typeof ARGS.VARIABLE === 'string' && ARGS.VARIABLE.length > 0)
    ? ARGS.VARIABLE
    : ((typeof TRIGGER.VARIABLE === 'string' && TRIGGER.VARIABLE.length > 0) ? TRIGGER.VARIABLE : '');
  var INTERVAL = (typeof ARGS.INTERVAL === 'number' && ARGS.INTERVAL > 0)
    ? ARGS.INTERVAL
    : ((typeof TRIGGER.INTERVAL === 'number' && TRIGGER.INTERVAL > 0) ? TRIGGER.INTERVAL : null);
  var TIMEOUT = (typeof ARGS.TIMEOUT === 'number' && ARGS.TIMEOUT > 0)
    ? ARGS.TIMEOUT
    : ((typeof TRIGGER.TIMEOUT === 'number' && TRIGGER.TIMEOUT > 0) ? TRIGGER.TIMEOUT : null);
  var PIPELINEID = (typeof ARGS.PIPELINEID === 'string' && ARGS.PIPELINEID.length > 0) ? ARGS.PIPELINEID : '';
  if (!VARIABLE) return { ENV: NEXTENV, RESPONSE: { error: '[watchvariable] variable name required' } };
  if (INTERVAL === null) return { ENV: NEXTENV, RESPONSE: { error: '[watchvariable] interval is required' } };
  if (!PIPELINEID) return { ENV: NEXTENV, RESPONSE: { error: '[watchvariable] pipeline id required' } };

  OBSERVEWORLDMAPONCE();
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.CONTROL && ARGS.CONTROL.trigger && ARGS.CONTROL.trigger.id ? ARGS.CONTROL.trigger.id : ARGS.STAGEID);
  var WKEY = WXWATCHKEY(PIPELINEID, VARIABLE);
  var W = VARIABLEWATCHES[WKEY];
  if (!W) {
    W = { KEY: WKEY, PIPELINEID: PIPELINEID, VARIABLE: VARIABLE, INTERVAL: INTERVAL, TIMER: null, WATCHERS: {} };
    VARIABLEWATCHES[WKEY] = W;
  } else {
    if (INTERVAL < W.INTERVAL) W.INTERVAL = INTERVAL;
    var OLDA = W.WATCHERS[KEY];
    if (OLDA) OLDA.CANCELLED = true;
  }

  var RECORD = {
    KEY: KEY, PIPELINEID: PIPELINEID, STAGEID: ARGS.STAGEID, STAGEPATH: ARGS.STAGEPATH || [],
    KIND: 'variable', VARIABLE: VARIABLE, EVENT: 'variable', SOURCEID: VARIABLE,
    STAGE: (ARGS.STAGE && typeof ARGS.STAGE === 'object') ? ARGS.STAGE : {},
    OPTIONS: ARGS.OPTIONS || {}, FIRECOUNT: 0,
    EXPIRES: (TIMEOUT === null) ? null : (Date.now() + TIMEOUT), CANCELLED: false
  };
  RECORD.CANCEL = function() { RECORD.CANCELLED = true; };
  W.WATCHERS[KEY] = RECORD;
  if (W.TIMER === null) {
    W.TIMER = setTimeout(function() { WXSWEEP(W); }, W.INTERVAL);
  }
  return { ENV: NEXTENV, RESPONSE: { WATCHED: true, KIND: 'variable', VARIABLE: VARIABLE, KEY: KEY } };
}


var EVENTBEHAVIOR;

var STYLETABLEBLOCK = { current: Object.freeze({}) };

function STYLETABLE() {
  return STYLETABLEBLOCK.current;
}

function STYLETABLEGET(ID) {
  var CURRENT = STYLETABLEBLOCK.current;
  return Object.prototype.hasOwnProperty.call(CURRENT, ID) ? CURRENT[ID] : null;
}

function styledcontextofl(EL) {
  if (!EL) return null;
  var PARENT = EL.parentNode || null;
  return Object.freeze({
    TAG: EL.tagName ? String(EL.tagName).toLowerCase() : null,
    ID: EL.id || null,
    CLASS: (typeof EL.className === 'string') ? EL.className : '',
    PARENTID: PARENT && PARENT.id ? PARENT.id : null,
    PARENTTAG: PARENT && PARENT.tagName ? String(PARENT.tagName).toLowerCase() : null,
    CONTENT: (typeof EL.textContent === 'string') ? EL.textContent.slice(0, 200) : ''
  });
}

function STYLETABLERECORD(EL, STYLE) {
  if (!EL || !EL.id || !STYLE) return false;
  var CURRENT = STYLETABLEBLOCK.current;
  var PREV = Object.prototype.hasOwnProperty.call(CURRENT, EL.id) ? CURRENT[EL.id] : null;
  var PROPS = {};
  if (PREV && PREV.PROPS) Object.keys(PREV.PROPS).forEach(function (K) { PROPS[K] = PREV.PROPS[K]; });
  Object.keys(STYLE).forEach(function (K) { PROPS[K] = STYLE[K]; });
  var NEXT = {};
  Object.keys(CURRENT).forEach(function (K) { NEXT[K] = CURRENT[K]; });
  NEXT[EL.id] = Object.freeze({
    ID: EL.id,
    PROPS: Object.freeze(PROPS),
    CONTEXT: styledcontextofl(EL)
  });
  STYLETABLEBLOCK.current = Object.freeze(NEXT);
  return true;
}

function STYLETABLECLEAR() {
  STYLETABLEBLOCK.current = Object.freeze({});
  return true;
}

function ENSURESTYLESLICE(ENV) {
  return ENSUREENVSLICE(ENV, 'style', function() {
    return { TABLE: {}, RULES: [] };
  });
}

var STYLEBEHAVIOR;

var APPLYSTYLETYPE;

function STYLESNAPSHOTOF(EL) {
  var OUT = {};
  if (!EL || !EL.style) return OUT;
  try {
    Object.keys(EL.style).forEach(function (K) { if (typeof EL.style[K] !== 'function') OUT[K] = EL.style[K]; });
    if (typeof EL.style.length === 'number') {
      for (var I = 0; I < EL.style.length; I += 1) {
        var P = EL.style[I];
        if (typeof EL.style.getPropertyValue === 'function') OUT[P] = EL.style.getPropertyValue(P);
      }
    }
  } catch (E) { }
  return OUT;
}

function STYLEHANDLER_APPLYSTYLE(ENV, ARGS) {
  var LIST = (typeof DOMWALKELEMENTS === 'function') ? DOMWALKELEMENTS(ARGS.OBJECT) : [];
  var APPLIED = 0;
  var RULESAPPLIED = 0;
  var FN = (typeof ARGS.FN === 'function') ? ARGS.FN : null;
  var CONTEXTENV = (ARGS.ENV && typeof ARGS.ENV === 'object') ? ARGS.ENV : (ENV || {});
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : (typeof stylizercore !== 'undefined' ? stylizercore : null);
  var RULES = Array.isArray(ARGS.RULES) ? ARGS.RULES : [];
  LIST.forEach(function (EL) {
    if (FN) {
      FN(EL, CONTEXTENV);
      STYLETABLERECORD(EL, STYLESNAPSHOTOF(EL));
      APPLIED += 1;
    }
    if (RULES.length > 0 && typeof SUREWRITESTYLEATTRS === 'function') {
      RULESAPPLIED += SUREWRITESTYLEATTRS(EL, RULES, SC, ARGS.AXES || []);
      STYLETABLERECORD(EL, STYLESNAPSHOTOF(EL));
    }
  });
  var ENTRIES = [];
  LIST.forEach(function (EL) {
    if (EL && EL.id && STYLETABLEGET(EL.id)) ENTRIES.push(STYLETABLEGET(EL.id));
  });
  return { RESPONSE: { APPLIED: APPLIED, RULESAPPLIED: RULESAPPLIED, ENTRIES: ENTRIES } };
}


var STYLERULEAXISOPS = Object.freeze(['self', 'parent', 'ancestor', 'child', 'descendant', 'nextsibling', 'previoussibling']);
var STYLERULETRANSFORMKINDS = Object.freeze(['style', 'stylefn', 'tag', 'attrs', 'wrap', 'unwrap', 'text', 'children', 'replace']);

function stylerulechecktransforms(TRANSFORMS, LABEL, BLOCKNOTE) {
  if (!Array.isArray(TRANSFORMS)) return LABEL + ' transforms must be an array';
  if (TRANSFORMS.length === 0) return LABEL + ' transforms must carry at least one transform';
  var FAULT = '';
  TRANSFORMS.some(function (T, TI) {
    var ATLABEL = LABEL + '.transforms[' + TI + ']';
    if (!T || typeof T !== 'object' || Array.isArray(T)) { FAULT = ATLABEL + ' is not an object'; return true; }
    if (STYLERULETRANSFORMKINDS.indexOf(T.kind) === -1) { FAULT = ATLABEL + ' kind "' + String(T.kind) + '" is not one of ' + STYLERULETRANSFORMKINDS.join(', '); return true; }
    if (T.kind === 'stylefn' && typeof T.stylefn !== 'function') { FAULT = ATLABEL + ' needs a stylefn function'; return true; }
    if (T.kind === 'style') {
      try { stylercheckstylemap(T.style, ATLABEL + '.style', BLOCKNOTE); }
      catch (STERR) { FAULT = ATLABEL + ': ' + (STERR && STERR.message ? STERR.message : String(STERR)); return true; }
      if (!T.style || typeof T.style !== 'object' || Array.isArray(T.style)) FAULT = ATLABEL + ' needs a style map';
      return FAULT !== '';
    }
    if (T.kind === 'attrs') {
      if (T.set && typeof T.set === 'object' && Object.prototype.hasOwnProperty.call(T.set, 'style')) {
        FAULT = ATLABEL + ' sets raw "style" attribute: use style: {} with appearance properties only';
        return true;
      }
      if ((T.set === undefined || T.set === null || typeof T.set !== 'object') && !Array.isArray(T.remove)) FAULT = ATLABEL + ' needs set or remove';
      return FAULT !== '';
    }
    if (T.kind === 'tag' && typeof T.tag !== 'string') { FAULT = ATLABEL + ' needs a tag name'; return true; }
    if ((T.kind === 'wrap' || T.kind === 'replace') && typeof T.tag !== 'string') { FAULT = ATLABEL + ' needs a tag name'; return true; }
    if (T.kind === 'text' && T.value === undefined) { FAULT = ATLABEL + ' needs a value'; return true; }
    if (T.kind === 'children' && Array.isArray(T.nodes) !== true) { FAULT = ATLABEL + ' needs a nodes array'; return true; }
    return false;
  });
  return FAULT;
}

function STYLERULESVALIDATE(RULES) {
  var APPLIED = [];
  var REJECTED = [];
  var LIST = Array.isArray(RULES) ? RULES : [];
  LIST.forEach(function (RULE, AT) {
    if (!RULE || typeof RULE !== 'object' || Array.isArray(RULE)) {
      REJECTED.push({ AT: AT, KIND: '', REASON: 'a style rule is {category, style|stylefn|transforms}, {name, path, transforms} or one of id/tag/class with style|stylefn' });
      return;
    }
    if (RULE.category !== undefined) {
      if (typeof RULE.category !== 'object' || RULE.category === null || Array.isArray(RULE.category)) {
        REJECTED.push({ AT: AT, KIND: 'category', REASON: 'category must be an object' });
        return;
      }
      var CATFAULT = (typeof sucategoryerror === 'function') ? sucategoryerror(RULE.category) : null;
      if (CATFAULT) { REJECTED.push({ AT: AT, KIND: 'category', REASON: CATFAULT }); return; }
      if (RULE.style === undefined && RULE.stylefn === undefined && RULE.transforms === undefined) {
        REJECTED.push({ AT: AT, KIND: 'category', REASON: 'a category rule carries no style, stylefn or transforms' });
        return;
      }
      if (RULE.style !== undefined) {
        try { stylercheckstylemap(RULE.style, 'rules[' + AT + '].style', 'policy'); }
        catch (STERR) { REJECTED.push({ AT: AT, KIND: 'category', REASON: STERR && STERR.message ? STERR.message : String(STERR) }); return; }
      }
      if (RULE.stylefn !== undefined && typeof RULE.stylefn !== 'function') {
        REJECTED.push({ AT: AT, KIND: 'category', REASON: 'stylefn must be a function' });
        return;
      }
      if (RULE.transforms !== undefined) {
        var CTRANS = stylerulechecktransforms(RULE.transforms, 'rules[' + AT + ']', 'policy');
        if (CTRANS) { REJECTED.push({ AT: AT, KIND: 'category', REASON: CTRANS }); return; }
      }
      APPLIED.push({ KIND: 'category', RULE: RULE });
      return;
    }
    if (isaxis(RULE)) {
      var STEPFAULT = '';
      RULE.path.some(function (STEP, SI) {
        var OP = (STEP && typeof STEP === 'object' && STEP.op !== undefined) ? STEP.op : 'child';
        if (STYLERULEAXISOPS.indexOf(OP) === -1) { STEPFAULT = 'path[' + SI + '] axis "' + String(OP) + '" is not one of ' + STYLERULEAXISOPS.join(', '); return true; }
        return false;
      });
      if (STEPFAULT) { REJECTED.push({ AT: AT, KIND: 'axis', REASON: STEPFAULT }); return; }
      var ATRANS = stylerulechecktransforms(RULE.transforms, 'rules[' + AT + ']', 'policy');
      if (ATRANS) { REJECTED.push({ AT: AT, KIND: 'axis', REASON: ATRANS }); return; }
      APPLIED.push({ KIND: 'axis', RULE: RULE });
      return;
    }
    var SELECTORS = (RULE.id !== undefined ? 1 : 0) + (RULE.tag !== undefined ? 1 : 0) + (RULE.class !== undefined ? 1 : 0);
    if (SELECTORS === 0) {
      REJECTED.push({ AT: AT, KIND: 'rule', REASON: 'a style rule names none of category, path or a selector' });
      return;
    }
    if (SELECTORS > 1) {
      REJECTED.push({ AT: AT, KIND: 'rule', REASON: 'a legacy rule names more than one selector' });
      return;
    }
    if (RULE.style === undefined && typeof RULE.stylefn !== 'function') {
      REJECTED.push({ AT: AT, KIND: 'rule', REASON: 'a legacy rule needs style or stylefn' });
      return;
    }
    if (RULE.axis !== undefined && STYLERULEAXISOPS.indexOf(RULE.axis) === -1) {
      REJECTED.push({ AT: AT, KIND: 'rule', REASON: 'axis "' + String(RULE.axis) + '" is not one of ' + STYLERULEAXISOPS.join(', ') });
      return;
    }
    if (RULE.style !== undefined) {
      try { stylercheckstylemap(RULE.style, 'rules[' + AT + '].style', 'policy'); }
      catch (STERR2) { REJECTED.push({ AT: AT, KIND: 'rule', REASON: STERR2 && STERR2.message ? STERR2.message : String(STERR2) }); return; }
    }
    APPLIED.push({ KIND: 'rule', RULE: RULE });
  });
  return { APPLIED: APPLIED, REJECTED: REJECTED };
}

var STYLERULESTATE = (function () {
  var TABLE = {};
  return {
    set: function (TARGET, ENTRIES) { TABLE[TARGET] = { RULES: ENTRIES, AT: Date.now() }; return TABLE[TARGET]; },
    own: function (TARGET) { return Object.prototype.hasOwnProperty.call(TABLE, TARGET) ? TABLE[TARGET] : null; },
    drop: function (TARGET) { var HAD = Object.prototype.hasOwnProperty.call(TABLE, TARGET); delete TABLE[TARGET]; return HAD; },
    targets: function () { return Object.keys(TABLE); },
    reset: function () { TABLE = {}; }
  };
})();

var STYLESETRULESTYPE;
var STYLEDROPRULESTYPE;
var STYLERULESQUERYTYPE;

function STYLEHANDLER_SETRULES(ENV, ARGS) {
  var CHECK = STYLERULESVALIDATE(ARGS.RULES);
  STYLERULESTATE.set(ARGS.TARGET, CHECK.APPLIED);
  return { RESPONSE: { TARGET: ARGS.TARGET, APPLIED: CHECK.APPLIED.length, REJECTED: CHECK.REJECTED } };
}

function STYLEHANDLER_DROPRULES(ENV, ARGS) {
  return { RESPONSE: { TARGET: ARGS.TARGET, APPLIED: STYLERULESTATE.drop(ARGS.TARGET) } };
}

function STYLEHANDLER_QUERYRULES(ENV, ARGS) {
  var OWN = STYLERULESTATE.own(ARGS.TARGET);
  return { RESPONSE: {
    TARGET: ARGS.TARGET,
    DECLARED: OWN === null ? null : OWN.RULES.map(function (E) { return { KIND: E.KIND, RULE: E.RULE }; }),
    EFFECTIVE: OWN === null ? null : STYLERULESREAPPLYTARGET(ARGS.TARGET)
  } };
}

function STYLERULESREAPPLYTARGET(TARGET) {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return { TARGET: TARGET, APPLIED: 0, ABSENT: true };
  var EL = document.getElementById(TARGET);
  var OWN = STYLERULESTATE.own(TARGET);
  if (!EL) return { TARGET: TARGET, APPLIED: 0, ABSENT: true };
  if (OWN === null || OWN.RULES.length === 0) return { TARGET: TARGET, APPLIED: 0, EMPTY: true };
  var RULES = [];
  var AXES = [];
  OWN.RULES.forEach(function (E) { if (E.KIND === 'axis') AXES.push(E.RULE); else RULES.push(E.RULE); });
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : (typeof stylizercore !== 'undefined' ? stylizercore : null);
  var APPLIED = 0;
  try { APPLIED = SUREWRITESTYLEATTRS(EL, RULES, SC, AXES); }
  catch (WERR) { return { TARGET: TARGET, APPLIED: 0, ERROR: WERR && WERR.message ? WERR.message : String(WERR) }; }
  if (typeof STYLETABLERECORD === 'function') STYLETABLERECORD(EL, STYLESNAPSHOTOF(EL));
  return { TARGET: TARGET, APPLIED: APPLIED };
}

function STYLERULESREAPPLY() {
  var OUT = [];
  STYLERULESTATE.targets().forEach(function (TARGET) {
    var OWN = STYLERULESTATE.own(TARGET);
    if (OWN === null || OWN.RULES.length === 0) return;
    var REPLY = STYLERULESREAPPLYTARGET(TARGET);
    if (REPLY.APPLIED > 0 || REPLY.ERROR !== undefined) OUT.push(REPLY);
  });
  return OUT;
}


var LAYOUTTABLEBLOCK = { current: Object.freeze({}) };

function LAYOUTTABLE() {
  return LAYOUTTABLEBLOCK.current;
}

function LAYOUTTABLEGET(ID) {
  var CURRENT = LAYOUTTABLEBLOCK.current;
  return Object.prototype.hasOwnProperty.call(CURRENT, ID) ? CURRENT[ID] : null;
}

function layoutcontextofl(EL) {
  if (!EL) return null;
  var PARENT = EL.parentNode || null;
  return Object.freeze({
    TAG: EL.tagName ? String(EL.tagName).toLowerCase() : null,
    ID: EL.id || null,
    PARENTID: PARENT && PARENT.id ? PARENT.id : null,
    PARENTTAG: PARENT && PARENT.tagName ? String(PARENT.tagName).toLowerCase() : null,
    CONTENT: (typeof EL.textContent === 'string') ? EL.textContent.slice(0, 200) : ''
  });
}

function LAYOUTTABLERECORD(EL, ENTRY) {
  if (!EL || !EL.id || !ENTRY) return false;
  var CURRENT = LAYOUTTABLEBLOCK.current;
  var PREV = Object.prototype.hasOwnProperty.call(CURRENT, EL.id) ? CURRENT[EL.id] : null;
  var PROPS = {};
  if (PREV && PREV.PROPS) Object.keys(PREV.PROPS).forEach(function (K) { PROPS[K] = PREV.PROPS[K]; });
  if (ENTRY.PROPS) Object.keys(ENTRY.PROPS).forEach(function (K) { PROPS[K] = ENTRY.PROPS[K]; });
  var NEXT = {};
  Object.keys(CURRENT).forEach(function (K) { NEXT[K] = CURRENT[K]; });
  NEXT[EL.id] = Object.freeze({
    ID: EL.id,
    KIND: ENTRY.KIND || (PREV ? PREV.KIND : 'layout'),
    PROPS: Object.freeze(PROPS),
    CONTEXT: layoutcontextofl(EL)
  });
  LAYOUTTABLEBLOCK.current = Object.freeze(NEXT);
  return true;
}

function LAYOUTTABLECLEAR() {
  LAYOUTTABLEBLOCK.current = Object.freeze({});
  return true;
}

function ENSURELAYOUTSLICE(ENV) {
  return ENSUREENVSLICE(ENV, 'layout', function() {
    return { TABLE: {}, RULES: [] };
  });
}

var LAYOUTBEHAVIOR;

var APPLYLAYOUTTYPE;

function LAYOUTSNAPSHOTOF(EL) {
  var OUT = {};
  if (!EL || !EL.style) return OUT;
  try {
    Object.keys(EL.style).forEach(function (K) { if (typeof EL.style[K] !== 'function') OUT[K] = EL.style[K]; });
  } catch (E) { }
  return OUT;
}

function LAYOUTRULEMATCH(RULE, EL) {
  if (!RULE || typeof RULE !== 'object') return false;
  if (RULE.id && EL.id !== RULE.id) return false;
  if (RULE.tag && EL.tagName && String(EL.tagName).toLowerCase() !== String(RULE.tag).toLowerCase()) return false;
  if (RULE.class && !(EL.classList && typeof EL.classList.contains === 'function' && EL.classList.contains(RULE.class))) return false;
  return true;
}

function LAYOUTHANDLER_APPLYLAYOUT(ENV, ARGS) {
  var LIST = (typeof DOMWALKELEMENTS === 'function') ? DOMWALKELEMENTS(ARGS.OBJECT) : [];
  var APPLIED = 0;
  var RULESAPPLIED = 0;
  var FN = (typeof ARGS.FN === 'function') ? ARGS.FN : null;
  var CONTEXTENV = (ARGS.ENV && typeof ARGS.ENV === 'object') ? ARGS.ENV : (ENV || {});
  var RULES = Array.isArray(ARGS.RULES) ? ARGS.RULES : [];
  LIST.forEach(function (ROOTEL) {
    var TARGETS = (typeof DOMDESCENDANTS === 'function') ? DOMDESCENDANTS(ROOTEL) : [ROOTEL];
    TARGETS.forEach(function (EL) {
      if (FN) {
        FN(EL, CONTEXTENV);
        LAYOUTTABLERECORD(EL, { KIND: 'fn', PROPS: LAYOUTSNAPSHOTOF(EL) });
        APPLIED += 1;
      }
      RULES.forEach(function (RULE) {
        if (!LAYOUTRULEMATCH(RULE, EL)) return;
        if (typeof RULE.fn === 'function') {
          RULE.fn(EL, CONTEXTENV);
          LAYOUTTABLERECORD(EL, { KIND: 'rule', PROPS: RULE.props || LAYOUTSNAPSHOTOF(EL) });
          RULESAPPLIED += 1;
          return;
        }
        if (RULE.props && typeof RULE.props === 'object') {
          Object.keys(RULE.props).forEach(function (P) { EL.style[P] = RULE.props[P]; });
          LAYOUTTABLERECORD(EL, { KIND: 'rule', PROPS: RULE.props });
          RULESAPPLIED += 1;
        }
      });
    });
  });
  return { RESPONSE: { APPLIED: APPLIED, RULESAPPLIED: RULESAPPLIED } };
}


function SUGETANCESTORS(EL) {
    function climb(p, acc) {
        if (!p || p.nodeType !== 1) return acc;
        return climb(p.parentNode, acc.concat([p]));
    }
    return climb(EL.parentNode, []);
}

function SUGETSIBLINGS(EL, dir) {
    function walk(s, acc) {
        if (!s) return acc;
        return walk(s[dir], s.nodeType === 1 ? acc.concat([s]) : acc);
    }
    return walk(EL[dir], []);
}

function SUGETDEPTH(ancestor, descendant) {
    if (!descendant || descendant === ancestor) return 0;
    if (descendant.nodeType !== 1) return SUGETDEPTH(ancestor, descendant.parentNode);
    return 1 + SUGETDEPTH(ancestor, descendant.parentNode);
}

function SUGETALLDESCENDANTS(EL, stylizercore) {
    var children = Array.prototype.slice.call(EL.children || []);
    return children.reduce(function(all, child) {
        return all.concat(child, SUGETALLDESCENDANTS(child, stylizercore));
    }, []);
}

function SUAPPLYSTEP(nodes, step, filterfn, stylizercore) {
    if (filterfn === undefined) filterfn = null;
    return nodes.reduce(function(next, NODE) {
        var candidates = [];
        switch (step.axis || 'child') {
            case 'self': candidates = [NODE]; break;
            case 'parent': if (NODE.parentNode) candidates = [NODE.parentNode]; break;
            case 'ancestor': candidates = SUGETANCESTORS(NODE); break;
            case 'child': candidates = Array.prototype.slice.call(NODE.children || []); break;
            case 'descendant': candidates = SUGETALLDESCENDANTS(NODE, stylizercore); break;
            case 'nextsibling': candidates = SUGETSIBLINGS(NODE, 'nextSibling'); break;
            case 'previoussibling': candidates = SUGETSIBLINGS(NODE, 'previousSibling'); break;
            default: throw new Error('Unknown axis: ' + step.axis);
        }
        if (step.tag) candidates = candidates.filter(function(EL) { return EL.tagName && EL.tagName.toLowerCase() === step.tag.toLowerCase(); });
        if (step.class) candidates = candidates.filter(function(EL) { return EL.classList && EL.classList.contains(step.class); });
        if (step.id) candidates = candidates.filter(function(EL) { return EL.id === step.id; });
        if (step.index !== undefined) candidates = candidates.length > step.index ? [candidates[step.index]] : [];
        if (step.depth !== undefined && step.axis === 'descendant') candidates = candidates.filter(function(EL) { return SUGETDEPTH(NODE, EL) === step.depth; });
        if (step.skip !== undefined && (step.axis === 'nextsibling' || step.axis === 'previoussibling')) candidates = candidates.length > step.skip ? [candidates[step.skip]] : [];
        if (step.content) {
            var text = step.content.text || '';
            var mode = step.content.mode || 'substring';
            var casesensitive = step.content.casesensitive || false;
            var search = casesensitive ? text : text.toLowerCase();
            candidates = candidates.filter(function(EL) {
                var eltext = casesensitive ? EL.textContent : EL.textContent.toLowerCase();
                if (mode === 'exact') return eltext.trim() === search.trim();
                return eltext.indexOf(search) !== -1;
            });
        }
        if (typeof filterfn === 'function') candidates = candidates.filter(filterfn);
        candidates.forEach(function(c) { if (next.indexOf(c) === -1) next.push(c); });
        return next;
    }, []);
}

function isaxis(x) {
    return !!(x && typeof x === 'object' && Array.isArray(x.path) && Array.isArray(x.transforms));
}

function axisstep(step) {
    var out = { axis: step.op || step.axis || 'child' };
    if (step.tag !== undefined) out.tag = step.tag;
    if (step.class !== undefined) out.class = step.class;
    if (step.id !== undefined) out.id = step.id;
    if (step.index !== undefined) out.index = step.index;
    if (step.skip !== undefined) out.skip = step.skip;
    if (step.depth !== undefined) out.depth = step.depth;
    if (step.content !== undefined) out.content = step.content;
    return out;
}

function select(path, root, sc) {
    var out = [root];
    (Array.isArray(path) ? path : []).forEach(function (step) {
        out = SUAPPLYSTEP(out, axisstep(step), null, sc);
    });
    return out.slice(0);
}

function makeaxiselement(doc, node) {
    var el = doc.createElement(node.tag);
    Object.keys(node.attrs || {}).forEach(function (k) { el.setAttribute(k, String(node.attrs[k])); });
    (node.children || []).forEach(function (c) {
        if (c && c.text !== undefined) el.appendChild(doc.createTextNode(String(c.text)));
        else if (c && c.tag) el.appendChild(makeaxiselement(doc, c));
    });
    return el;
}

function applytransform(t, nodes) {
    if (!t || typeof t !== 'object') return 0;
    var n = 0;
    nodes.forEach(function (EL) {
        if (!EL || EL.nodeType !== 1) return;
        if (t.kind === 'style' && t.style) { applystyle(EL, t.style); n++; return; }
        if (t.kind === 'stylefn' && typeof t.stylefn === 'function') {
            var computed = t.stylefn(EL, {});
            if (computed) { applystyle(EL, computed); n++; }
            return;
        }
        if (t.kind === 'tag' && typeof t.tag === 'string' && EL.ownerDocument) {
            var next = EL.ownerDocument.createElement(t.tag);
            Object.keys(EL.attributes || {}).forEach(function (k) {
                next.setAttribute(EL.attributes[k].name, EL.attributes[k].value);
            });
            while (EL.firstChild) next.appendChild(EL.firstChild);
            if (EL.parentNode) EL.parentNode.replaceChild(next, EL);
            n++;
            return;
        }
        if (t.kind === 'attrs') {
            (t.set ? Object.keys(t.set) : []).forEach(function (k) { EL.setAttribute(k, String(t.set[k])); });
            (Array.isArray(t.remove) ? t.remove : []).forEach(function (k) { EL.removeAttribute(k); });
            n++;
            return;
        }
        if (t.kind === 'wrap' && typeof t.tag === 'string' && EL.ownerDocument && EL.parentNode) {
            var wrap = EL.ownerDocument.createElement(t.tag);
            Object.keys(t.attrs || {}).forEach(function (k) { wrap.setAttribute(k, String(t.attrs[k])); });
            EL.parentNode.replaceChild(wrap, EL);
            wrap.appendChild(EL);
            n++;
            return;
        }
        if (t.kind === 'unwrap' && EL.parentNode) {
            var parent = EL.parentNode;
            while (EL.firstChild) parent.insertBefore(EL.firstChild, EL);
            parent.removeChild(EL);
            n++;
            return;
        }
        if (t.kind === 'text') { EL.textContent = String(t.value === undefined ? '' : t.value); n++; return; }
        if (t.kind === 'children' && Array.isArray(t.nodes) && EL.ownerDocument) {
            EL.innerHTML = '';
            t.nodes.forEach(function (child) {
                if (child && child.text !== undefined) EL.appendChild(EL.ownerDocument.createTextNode(String(child.text)));
                else if (child && child.tag) EL.appendChild(makeaxiselement(EL.ownerDocument, child));
            });
            n++;
            return;
        }
        if (t.kind === 'replace' && t.tag && EL.ownerDocument && EL.parentNode) {
            EL.parentNode.replaceChild(makeaxiselement(EL.ownerDocument, { tag: t.tag, attrs: t.attrs || {}, children: t.children || [] }), EL);
            n++;
        }
    });
    return n;
}

function applyaxes(root, axes) {
    var sc = (typeof stylizercore !== 'undefined') ? stylizercore : null;
    var applied = 0;
    (Array.isArray(axes) ? axes : []).forEach(function (axis) {
        if (!axis || axis.enabled === false) return;
        var nodes = select(axis.path, root, sc);
        (axis.transforms || []).forEach(function (t) { applied += applytransform(t, nodes); });
    });
    return applied;
}

function sukindof(EL) {
    var t = EL && EL.tagName ? EL.tagName.toLowerCase() : '';
    if (t === 'section' || t === 'article' || t === 'main' || t === 'aside' || t === 'header' || t === 'footer' || t === 'nav') return 'section';
    if (t === 'ul' || t === 'ol' || t === 'menu') return 'list';
    if (t === 'li') return 'listitem';
    if (t === 'table') return 'table';
    if (t === 'tr') return 'row';
    if (t === 'td' || t === 'th') return 'cell';
    if (t === 'button' || t === 'input' || t === 'select' || t === 'textarea') return 'control';
    if (t === 'a') return 'link';
    if (t === 'h1' || t === 'h2' || t === 'h3' || t === 'h4' || t === 'h5' || t === 'h6') return 'heading';
    if (t === 'p' || t === 'span' || t === 'dt' || t === 'dd' || t === 'label') return 'text';
    if (t === 'img' || t === 'svg') return 'media';
    return 'block';
}

function suismatch(cat, EL, env) {
    if (!cat) return true;
    if (cat.class !== undefined) return false;
    if (cat.classname !== undefined) return false;
    if (cat.kind) {
        var k = sukindof(EL);
        if (Object.prototype.toString.call(cat.kind) === '[object Array]') {
            if (cat.kind.indexOf(k) === -1) return false;
        } else if (k !== cat.kind) return false;
    }
    if (cat.tag && (!EL.tagName || EL.tagName.toLowerCase() !== String(cat.tag).toLowerCase())) return false;
    if (cat.id !== undefined && EL.id !== cat.id) return false;
    if (cat.depth !== undefined && env.depth !== cat.depth) return false;
    if (cat.parent && env.ancestors[env.ancestors.length - 1] !== cat.parent) return false;
    if (cat.ancestor && env.ancestors.indexOf(cat.ancestor) === -1) return false;
    if (cat.sibling) {
        if (cat.sibling.first === true && env.siblingindex !== 0) return false;
        if (cat.sibling.last === true && env.siblingindex !== env.siblingcount - 1) return false;
        if (cat.sibling.index !== undefined) {
            if (env.siblingcount !== 2) return false;
            if (env.siblingindex !== cat.sibling.index) return false;
        }
    }
    if (cat.role !== undefined) {
        var rv = (EL.getAttribute ? EL.getAttribute('class') : '') || '';
        if ((' ' + String(rv) + ' ').indexOf(' ' + String(cat.role) + ' ') === -1) return false;
    }
    if (cat.state) {
        var sv = (EL.getAttribute ? EL.getAttribute(cat.state.attr) : null);
        if (sv === null || String(sv) !== String(cat.state.value)) return false;
    }
    return true;
}

function sucategoryerror(cat) {
    if (!cat || typeof cat !== 'object') return null;
    if (cat.class !== undefined || cat.classname !== undefined) return 'category names a class';
    if (cat.sibling && cat.sibling.index !== undefined) return 'sibling index requires a two-cell row at match time';
    return null;
}

function sustructural(t) {
    if (!t) return false;
    return t.kind === 'tag' || t.kind === 'wrap' || t.kind === 'unwrap' || t.kind === 'replace' || t.kind === 'insert' || t.kind === 'remove';
}

function sudescenapply(root, rulers) {
    var applied = 0;
    var list = Array.isArray(rulers) ? rulers : [];
    function rulertransforms(r) {
        if (Array.isArray(r.transforms)) return r.transforms;
        var ts = [];
        if (typeof r.stylefn === 'function') ts.push({ kind: 'stylefn', stylefn: r.stylefn });
        if (r.style) ts.push({ kind: 'style', style: r.style });
        return ts;
    }
    function transformsfor(EL, here, wantstructural) {
        var n = 0;
        list.forEach(function (r) {
            if (!r) return;
            if (!suismatch(r.category, EL, here)) return;
            rulertransforms(r).forEach(function (t) {
                if (sustructural(t) !== wantstructural) return;
                n += applytransform(t, [EL]);
            });
        });
        return n;
    }
    function visit(EL, env, idx) {
        var parentref = EL.parentNode;
        var live = EL;
        applied += transformsfor(live, env, true);
        if (parentref && idx !== undefined) {
            var sibs = Array.prototype.slice.call(parentref.children || []);
            if (sibs[idx]) live = sibs[idx];
        }
        var kind = sukindof(live);
        var kids = Array.prototype.slice.call(live.children || []);
        kids.forEach(function (child, i) {
            visit(child, {
                depth: env.depth + 1,
                ancestors: env.ancestors.concat([kind]),
                siblingindex: i,
                siblingcount: kids.length,
                path: env.path.concat([kind + ':' + i])
            }, i);
        });
        applied += transformsfor(live, env, false);
    }
    visit(root, { depth: 0, ancestors: [], siblingindex: 0, siblingcount: 1, path: [] });
    return applied;
}

function axisfromrule(rule) {
    if (!rule || typeof rule !== 'object') return null;
    if (isaxis(rule)) return rule;
    var selectors = (rule.tag !== undefined ? 1 : 0) + (rule.class !== undefined ? 1 : 0) + (rule.id !== undefined ? 1 : 0);
    if (selectors > 1) return null;
    if (selectors === 0 && rule.axis === undefined) return null;
    var step = axisstep({ op: (rule.axis !== undefined) ? rule.axis : 'descendant',
                          tag: rule.tag, class: rule.class, id: rule.id,
                          index: rule.index, skip: rule.skip, depth: rule.depth, content: rule.content });
    var transforms = [];
    if (typeof rule.stylefn === 'function') transforms.push({ kind: 'stylefn', stylefn: rule.stylefn });
    if (rule.style) transforms.push({ kind: 'style', style: rule.style });
    if (transforms.length === 0) return null;
    return { name: String(rule.tag || rule.class || rule.id) + '-style', path: [step], transforms: transforms, enabled: true };
}

function SUBUILDLAYOUTPROPERTYMAP(rootel, viewportwidth, inheritedfontsize, stylizercore) {
    if (inheritedfontsize === undefined) inheritedfontsize = SUDETECTFONTSIZE(rootel);
    var sc = stylizercore || (typeof stylizercore !== 'undefined' ? stylizercore : null);
    var VIEWPORT = { WIDTH: 0, HEIGHT: 0 };
    if (viewportwidth && typeof viewportwidth === 'object') {
        VIEWPORT.WIDTH = (typeof viewportwidth.WIDTH === 'number') ? viewportwidth.WIDTH : 0;
        VIEWPORT.HEIGHT = (typeof viewportwidth.HEIGHT === 'number') ? viewportwidth.HEIGHT : 0;
    } else if (typeof viewportwidth === 'number' && viewportwidth > 0) {
        VIEWPORT.WIDTH = viewportwidth;
    }
    if (!VIEWPORT.WIDTH && typeof document !== 'undefined' && document.documentElement) {
        VIEWPORT.WIDTH = document.documentElement.clientWidth;
    }
    if (!VIEWPORT.HEIGHT && typeof document !== 'undefined' && document.documentElement) {
        VIEWPORT.HEIGHT = document.documentElement.clientHeight;
    }
    function walk(EL, parentavailablewidth, parentfontsize, acc) {
        var style = EL.style || {};
        var props = { fontsize: parentfontsize, width: null, minwidth: null, height: null, paddingtop: 0, paddingbottom: 0, paddingleft: 0, paddingright: 0, bordertopwidth: 0, borderbottomwidth: 0, borderleftwidth: 0, borderrightwidth: 0, availablewidth: parentavailablewidth };
        var propnames = ['fontsize','width','minwidth','height','paddingtop','paddingbottom','paddingleft','paddingright','bordertopwidth','borderbottomwidth','borderleftwidth','borderrightwidth'];
        propnames.forEach(function(prop) {
            if (style[prop] && sc && sc.parselength) {
                var V = sc.parselength(style[prop], prop === 'fontsize' ? parentfontsize : parentavailablewidth, VIEWPORT);
                if (isFinite(V)) props[prop] = V;
            }
        });
        if (style.padding && sc && sc.parseshorthandlengths) {
            var sh2 = sc.parseshorthandlengths(style.padding, parentavailablewidth, sc);
            if (sh2) { props.paddingtop = sh2.top; props.paddingright = sh2.right; props.paddingbottom = sh2.bottom; props.paddingleft = sh2.left; }
        }
        var contentwidth = Math.max(0, parentavailablewidth - props.paddingleft - props.paddingright - props.borderleftwidth - props.borderrightwidth);
        var selfavailable = contentwidth;
        if (props.width !== null) selfavailable = Math.min(selfavailable, props.width);
        if (props.minwidth !== null) selfavailable = Math.max(selfavailable, props.minwidth);
        props.availablewidth = selfavailable;
        var nextacc = acc.concat([{ element: EL, props: props }]);
        var children = SUAPPLYSTEP([EL], { axis: 'child' }, null, sc);
        return children.reduce(function(inneracc, child) { return walk(child, selfavailable, props.fontsize, inneracc); }, nextacc);
    }
    return walk(rootel, viewportwidth, inheritedfontsize, []);
}

function sasplitwhitespace(str) {
    var s = String(str === undefined || str === null ? '' : str);
    var out = [], cur = '';
    for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' ||
            ch === '\v' || ch === '\f' || ch === '\ufeff') {
            if (cur !== '') { out.push(cur); cur = ''; }
        } else {
            cur += ch;
        }
    }
    if (cur !== '') out.push(cur);
    return out;
}

function SUGETPROPSFROMMAP(propsmap, EL, stylizercore) {
    var entry = propsmap.filter(function(item) { return item.element === EL; })[0];
    return entry ? entry.props : null;
}

function SUCOMPUTEINTRINSICSIZE(NODE, propertymap, inheritedprops, stylizercore) {
    if (inheritedprops === undefined) inheritedprops = {};
    var defaultlineheightfactor = 1.2;
    var sc = stylizercore || (typeof stylizercore !== 'undefined' ? stylizercore : null);
    if (!NODE) return { width: 0, height: 0 };
    if (NODE.nodeType === 3) {
        var txt = NODE.nodeValue.trim();
        if (!txt) return { width: 0, height: 0 };
        var fontsize = inheritedprops.fontsize || SUDETECTFONTSIZE(NODE.parentElement);
        var lines = txt.split('\n');
        var isnowrap = inheritedprops.whitespace === 'nowrap' || inheritedprops.whitespace === 'pre';
        var maxlinelen = Math.max.apply(null, lines.map(function(line) {
            var words = isnowrap ? [line] : (sc && sc.tokenizewhitespace ? sc.tokenizewhitespace(line) : sasplitwhitespace(line));
            return words.reduce(function(len, w, i) { return len + w.length * fontsize + (i > 0 ? fontsize : 0); }, 0);
        }));
        var lineheight = inheritedprops.lineheight || fontsize * defaultlineheightfactor;
        return { width: maxlinelen, height: lines.length * lineheight };
    }
    if (NODE.nodeType !== 1) return { width: 0, height: 0 };
    var props = SUGETPROPSFROMMAP(propertymap, NODE, sc);
    if (!props) throw new Error('[computeintrinsicsize] Missing property map entry: ' + NODE.tagName);
    var tag = NODE.tagName.toLowerCase();
    var padh = (props.paddingleft || 0) + (props.paddingright || 0) + (props.borderleftwidth || 0) + (props.borderrightwidth || 0);
    var padv = (props.paddingtop || 0) + (props.paddingbottom || 0);
    if (tag === 'img' || tag === 'svg') {
        if (props.width !== null) return { width: props.width, height: props.height || (props.width * 0.75) };
        throw new Error('[computeintrinsicsize] Image without explicit width');
    }
    if (tag === 'table') {
        if (props.width !== null) return { width: props.width, height: props.height || 0 };
        var rows = SUAPPLYSTEP([NODE], { axis: 'descendant', tag: 'tr' }, null, sc);
        var colmax = {};
        var totalh = 0;
        rows.forEach(function(row) {
            var rowh = 0;
            SUAPPLYSTEP([row], { axis: 'child' }, null, sc).forEach(function(cell, idx) {
                var s = SUCOMPUTEINTRINSICSIZE(cell, propertymap, props, sc);
                colmax[idx] = Math.max(colmax[idx] || 0, s.width);
                rowh = Math.max(rowh, s.height);
            });
            totalh += rowh;
        });
        var colvals = Object.keys(colmax).map(function(k) { return colmax[k]; });
        var totalw = colvals.reduce(function(sum, w) { return sum + w; }, 0) + padh;
        return { width: totalw, height: totalh + padv };
    }
    var children = Array.prototype.slice.call(NODE.childNodes);
    if (!children.length) return { width: padh, height: padv };

    var maxw = 0, totalh = 0;
    children.forEach(function(child) {
        var s = SUCOMPUTEINTRINSICSIZE(child, propertymap, props, sc);
        maxw = Math.max(maxw, s.width);
        totalh += s.height;
    });
    return { width: maxw + padh, height: totalh + padv };
}

function SUESTIMATERECURSIVEBOUNDS(NODE, stylizercore) {
    var sc = stylizercore || (typeof stylizercore !== 'undefined' ? stylizercore : null);
    if (NODE.nodeType === 3) {
        var txt = NODE.nodeValue.trim();
        if (!txt) return 0;
        var fsize = SUDETECTFONTSIZE(NODE.parentElement || NODE);
        var isnowrap = false;
        function climb(p, size, nowrap) {
            if (!p || !p.style) return { size: size, nowrap: nowrap };
            if (p.style.fontSize) { var raw = p.style.fontSize; return { size: (raw.indexOf('rem') !== -1 || raw.indexOf('em') !== -1) ? parseFloat(raw) * 16 : parseFloat(raw), nowrap: nowrap }; }
            return climb(p.parentElement, size, nowrap || p.style.whiteSpace === 'nowrap');
        }
        var resolved = climb(NODE.parentElement, fsize, isnowrap);
        fsize = resolved.size; isnowrap = resolved.nowrap;
        var charpx = fsize * 0.6;
        if (isnowrap) return txt.length * charpx;
        var words = (sc && sc.tokenizewhitespace) ? sc.tokenizewhitespace(txt) : sasplitwhitespace(txt);
        var maxwordlen = Math.max.apply(null, words.map(function(w) { return w.length; }));
        return maxwordlen * charpx;
    }
    if (NODE.nodeType === 1) {
        if (NODE.tagName && (NODE.tagName.toLowerCase() === 'img' || NODE.tagName.toLowerCase() === 'svg')) return parseFloat(NODE.style.width || NODE.getAttribute('width') || 24);
        var totalw = 0;
        Array.prototype.slice.call(NODE.childNodes).forEach(function(child) {
            var w = SUESTIMATERECURSIVEBOUNDS(child, sc);
            totalw = Math.max(totalw, w);
        });
        return totalw;
    }
    return 0;
}

function SUGETEFFECTIVEBACKGROUND(EL, stylizercore) {
    function findhexcolor(str) {
        function scanhex(j, count) { if (j < str.length && ishexdigit(str.charAt(j))) return scanhex(j + 1, count + 1); return { j: j, count: count }; }
        function scan(i) { if (i >= str.length) return null; if (str.charAt(i) === '#') { var res = scanhex(i + 1, 0); if (res.count === 3 || res.count === 6) return str.slice(i, res.j); } return scan(i + 1); }
        return scan(0);
    }
    function findrgbcolor(str) { var idx = str.indexOf('rgb('); if (idx === -1) return null; var end = str.indexOf(')', idx); if (end === -1) return null; return str.slice(idx, end + 1); }
    function extractbgfromshorthand(NODE) { if (NODE.style.backgroundColor) return NODE.style.backgroundColor; var bg = NODE.style.background; if (!bg) return null; return findhexcolor(bg) || findrgbcolor(bg) || null; }
    function climbbg(curr) { if (!curr || curr.nodeType !== 1) return ''; var bg = extractbgfromshorthand(curr); if (bg) return bg; return climbbg(curr.parentNode); }
    return climbbg(EL);
}

function SUGETRGBHEX(input, sc) {
    var core = colorcoreof(sc);
    if (!core) return input;
    var rgb = core.hextorgb(input, core);
    return core.rgbtohex(rgb[0], rgb[1], rgb[2], core);
}

function SUHARMONYSCORE(fg, bg, sc) {
    var core = colorcoreof(sc);
    if (!core) return 0.7;
    var fghsl = core.rgbtohsl.apply(null, core.hextorgb(fg, core));
    var bghsl = core.rgbtohsl.apply(null, core.hextorgb(bg, core));
    var huedist = Math.abs(fghsl.h - bghsl.h);
    var normalizeddist = huedist > 180 ? 360 - huedist : huedist;
    if (normalizeddist < 30) return 1;
    if (normalizeddist < 60) return 0.9;
    if (normalizeddist > 150 && normalizeddist < 180) return 0.95;
    if (normalizeddist > 90 && normalizeddist < 120) return 0.4;
    return 0.7;
}

var SRSAMARKERPREFIX = '__srsa_step_';

function hasstepfields(rule) {
    return (rule.axis !== undefined) || (rule.index !== undefined) ||
           (rule.skip !== undefined) || (rule.depth !== undefined) ||
           (rule.content !== undefined);
}

function buildstep(rule) {
    var step = { axis: (rule.axis !== undefined) ? rule.axis : 'descendant' };
    if (rule.tag !== undefined) step.tag = rule.tag;
    if (rule.class !== undefined) step.class = rule.class;
    if (rule.id !== undefined) step.id = rule.id;
    if (rule.index !== undefined) step.index = rule.index;
    if (rule.skip !== undefined) step.skip = rule.skip;
    if (rule.depth !== undefined) step.depth = rule.depth;
    if (rule.content !== undefined) step.content = rule.content;
    return step;
}

function buildplan(root, rules, sc, sink) {
    return rules.reduce(function(plan, rule, ri) {
        var entry;
        if (hasstepfields(rule)) {
            var candidates = SUAPPLYSTEP([root], buildstep(rule), null, sc);
            var markkey = SRSAMARKERPREFIX + ri;
            candidates.forEach(function(c) { c[markkey] = true; });
            entry = {
                rule: rule,
                isstep: true,
                markkey: markkey,
                candidates: candidates,
                rulecontext: { root: root, sc: sc }
            };
        } else {
            entry = {
                rule: rule,
                isstep: false,
                markkey: null,
                candidates: null,
                rulecontext: { root: root, sc: sc }
            };
        }
        var nextplan = plan.concat([entry]);
        sink(nextplan);
        return nextplan;
    }, []);
}

function matchentry(EL, entry) {
    if (entry.isstep) return EL[entry.markkey] === true;
    var rule = entry.rule;
    if (rule.id && EL.id === rule.id) return true;
    if (rule.tag && EL.tagName && EL.tagName.toLowerCase() === rule.tag.toLowerCase()) return true;
    if (rule.class && EL.classList && EL.classList.contains(rule.class)) return true;
    return false;
}

function applystyle(EL, style) {
    Object.keys(style).forEach(function(prop) {
        if (typeof stylerisappearanceprop === 'function' && stylerisappearanceprop(prop) !== true) {
            throw new Error('[STYLER] property "' + prop + '" is not an allowed appearance property (no layout, positioning, margin, padding, or dimensions in styler)');
        }
        EL.style[prop] = style[prop];
    });
    if (typeof STYLETABLERECORD === 'function') STYLETABLERECORD(EL, style);
}

function applyentry(EL, entry, counter) {
    if (!matchentry(EL, entry)) return counter;
    if (typeof entry.rule.stylefn === 'function') {
        var computed = entry.rule.stylefn(EL, entry.rulecontext);
        if (computed) {
            applystyle(EL, computed);
            return counter + 1;
        }
        return counter;
    }
    if (entry.rule.style) {
        applystyle(EL, entry.rule.style);
        return counter + 1;
    }
    return counter;
}

function applyplan(EL, plan, counter) {
    return plan.reduce(function(acc, entry) { return applyentry(EL, entry, acc); }, counter);
}

function walkchildren(children, i, plan, counter) {
    if (i >= children.length) return counter;
    var afternode = walknode(children[i], plan, counter);
    return walkchildren(children, i + 1, plan, afternode);
}

function walknode(EL, plan, counter) {
    var afterplan = applyplan(EL, plan, counter);
    return walkchildren(Array.prototype.slice.call(EL.children), 0, plan, afterplan);
}

function cleanup(plan) {
    plan.forEach(function(entry) {
        if (entry.isstep && entry.candidates) {
            entry.candidates.forEach(function(c) { delete c[entry.markkey]; });
        }
    });
}

function SUREWRITESTYLEATTRS(root, rules, sc, axes) {
    var all = (Array.isArray(rules) ? rules : []).concat(Array.isArray(axes) ? axes : []);
    var axislist = [];
    var catlist = [];
    var legacy = [];
    all.forEach(function (r) {
        if (r && r.category) {
            var err = sucategoryerror(r.category);
            if (err) throw new Error('[RULER] ' + err);
            catlist.push(r);
            return;
        }
        if (isaxis(r)) { axislist.push(r); return; }
        var a = axisfromrule(r);
        if (a) { axislist.push(a); return; }
        legacy.push(r);
    });
    var applied = 0;
    if (catlist.length > 0) applied += sudescenapply(root, catlist);
    if (axislist.length > 0) applied += applyaxes(root, axislist);
    if (legacy.length > 0) {
        var plan = [];
        var counter = { n: 0 };
        function sink(nextplan) { plan = nextplan; }
        try {
            buildplan(root, legacy, sc, sink);
            walknode(root, plan, counter);
        } finally {
            cleanup(plan);
        }
        applied += counter.n;
    }
    return applied;
}

function SUCONSOLIDATESTYLES(root, safeprops, sc) {
    if (!safeprops) safeprops = ['color','font-family','font-size','font-weight','font-style','line-height','text-align','cursor','letter-spacing','word-spacing','text-transform','text-decoration','font-variant'];
    var count = 0;
    function walk(EL) {
        Array.prototype.slice.call(EL.children).forEach(function(child) {
            if (child.style) {
                var styleprops = Array.prototype.slice.call(child.style);
                styleprops.forEach(function(prop) {
                    if (safeprops.indexOf(prop) !== -1 && EL.style && EL.style[prop] === child.style[prop]) { child.style.removeProperty(prop); count++; }
                });
            }
            walk(child);
        });
    }
    walk(root);
    return count;
}

function SUOPTIMIZECONTRAST(root, themestyles, options, sc) {
    var OVERRIDE = (options && options.minratio != null) ? options.minratio : null;
    var count = 0;
    var els = Array.prototype.slice.call(root.getElementsByTagName('*'));
    var core = colorcoreof(sc);
    var contrast = (sc && sc.color && sc.color.contrast) || (typeof colorcontrast !== 'undefined' ? colorcontrast : null);
    var harmony = (sc && sc.color && sc.color.harmony) || (typeof colorharmony !== 'undefined' ? colorharmony : null);
    if (!core || !contrast) return 0;
    els.forEach(function(EL) {
        if (EL.textContent.trim() && EL.style.color) {
            var bg = SUGETEFFECTIVEBACKGROUND(EL, sc);
            if (!bg) return;
            var fghex = SUGETRGBHEX(EL.style.color, sc);
            var bghex = SUGETRGBHEX(bg, sc);
            var FONTPX = OVERRIDE !== null ? 0 : (parseFloat(EL.style.fontSize) || (typeof getComputedStyle === 'function' ? parseFloat(getComputedStyle(EL).fontSize) : 0) || wcagfacts().TEXTMINPX);
            var BOLD = OVERRIDE !== null ? false : ((parseInt(EL.style.fontWeight, 10) || (typeof getComputedStyle === 'function' ? parseInt(getComputedStyle(EL).fontWeight, 10) : 0) || 400) >= 700);
            var FLOOR = OVERRIDE !== null ? OVERRIDE : wcagcontrastfloor('text', FONTPX, BOLD);
            if (contrast.contrastratio(fghex, bghex, core) < FLOOR) {
                var newfg = contrast.getoptimalforeground(bghex, FLOOR, { scheme: 'complementary' }, harmony, contrast, core);
                EL.style.color = newfg;
                count++;
            }
        }
    });
    return count;
}

function SUOPTIMIZEHARMONY(root, themestyles, options, sc) {
    var count = 0;
    var els = Array.prototype.slice.call(root.getElementsByTagName('*'));
    var core = colorcoreof(sc);
    var harmony = (sc && sc.color && sc.color.harmony) || (typeof colorharmony !== 'undefined' ? colorharmony : null);
    var contrast = (sc && sc.color && sc.color.contrast) || (typeof colorcontrast !== 'undefined' ? colorcontrast : null);
    if (!core || !harmony || !contrast) return 0;
    els.forEach(function(EL) {
        if (EL.textContent.trim() && EL.style.color) {
            var bg = SUGETEFFECTIVEBACKGROUND(EL, sc);
            if (!bg) return;
            var fg = SUGETRGBHEX(EL.style.color, sc);
            var bghex = SUGETRGBHEX(bg, sc);
            if (SUHARMONYSCORE(fg, bghex, sc) < 0.5) {
                var FONTPX = parseFloat(EL.style.fontSize) || (typeof getComputedStyle === 'function' ? parseFloat(getComputedStyle(EL).fontSize) : 0) || wcagfacts().TEXTMINPX;
                var BOLD = (parseInt(EL.style.fontWeight, 10) || (typeof getComputedStyle === 'function' ? parseInt(getComputedStyle(EL).fontWeight, 10) : 0) || 400) >= 700;
                var FLOOR = wcagcontrastfloor('text', FONTPX, BOLD);
                var pal = harmony.getharmoniouspalette(bghex, 3, { scheme: 'analogous' }, harmony, core);
                var keep = null;
                pal.forEach(function (cand) {
                    if (keep === null && contrast.contrastratio(cand, bghex, core) >= FLOOR) keep = cand;
                });
                if (keep !== null) { EL.style.color = keep; count++; }
            }
        }
    });
    return count;
}

function SUOPTIMIZETEXTVISIBILITY(root, themestyles, options, sc) {
    if (!themestyles) themestyles = {};
    var minlh = (options && options.minlineheight != null) ? options.minlineheight : 1.2;
    var count = 0;
    var els = Array.prototype.slice.call(root.getElementsByTagName('*'));
    els.forEach(function(EL) {
        if (EL.textContent.trim()) {
            var tag = EL.tagName.toLowerCase();
            var minsize = (sc && sc.parselength) ? sc.parselength(themestyles[tag] && themestyles[tag].fontsize || themestyles['p'] && themestyles['p'].fontsize || '12px', 16) : 12;
            var cursize = (sc && sc.parselength) ? sc.parselength(EL.style.fontSize, 16) || 0 : (parseFloat(EL.style.fontSize) || 0);
            var curlh = parseFloat(EL.style.lineHeight) || 0;
            var modified = false;
            if (cursize > 0 && cursize < minsize) { EL.style.fontSize = minsize + 'px'; modified = true; }
            if (curlh && curlh < minlh) { EL.style.lineHeight = String(minlh); modified = true; }
            if (modified) count++;
        }
    });
    return count;
}

function SUOPTIMIZEBUTTONVISIBILITY(root, sc) {
    var count = 0;
    var els = Array.prototype.slice.call(root.getElementsByTagName('*')).filter(function(EL) {
        var tag = EL.tagName.toLowerCase();
        return tag === 'button' || EL.getAttribute('role') === 'button' || (tag === 'input' && ['submit', 'button'].indexOf(EL.getAttribute('type')) !== -1);
    });
    els.forEach(function(btn) {
        var w = parseFloat(btn.style.width) || 0;
        var h = parseFloat(btn.style.height) || 0;
        var minw = Math.max(44, SUESTIMATERECURSIVEBOUNDS(btn, sc) + 24);
        var modified = false;
        if (w < minw) { btn.style.minWidth = minw + 'px'; modified = true; }
        if (h < 44) { btn.style.minHeight = '44px'; modified = true; }
        if (!btn.style.cursor) { btn.style.cursor = 'pointer'; modified = true; }
        if (modified) count++;
    });
    return count;
}

function SUVERIFYCONTRAST(root, minratio, sc) {
    var OVERRIDE = minratio;
    var violations = [];
    var core = colorcoreof(sc);
    var contrast = (sc && sc.color && sc.color.contrast) || (typeof colorcontrast !== 'undefined' ? colorcontrast : null);
    if (!core || !contrast) return violations;
    function walk(EL) {
        if (EL.nodeType === 1 && EL.textContent.trim() && EL.style.color) {
            var bg = SUGETEFFECTIVEBACKGROUND(EL, sc);
            if (bg) {
                var fghex = SUGETRGBHEX(EL.style.color, sc);
                var bghex = SUGETRGBHEX(bg, sc);
                var FONTPX = OVERRIDE !== undefined ? 0 : (parseFloat(EL.style.fontSize) || (typeof getComputedStyle === 'function' ? parseFloat(getComputedStyle(EL).fontSize) : 0) || wcagfacts().TEXTMINPX);
                var BOLD = OVERRIDE !== undefined ? false : ((parseInt(EL.style.fontWeight, 10) || (typeof getComputedStyle === 'function' ? parseInt(getComputedStyle(EL).fontWeight, 10) : 0) || 400) >= 700);
                var FLOOR = OVERRIDE !== undefined ? OVERRIDE : wcagcontrastfloor('text', FONTPX, BOLD);
                var ratio = contrast.contrastratio(fghex, bghex, core);
                if (ratio < FLOOR) violations.push({ element: EL.tagName + (EL.id ? '#' + EL.id : ''), ratio: ratio, expected: FLOOR, color: fghex, bg: bghex });
            }
        }
        Array.prototype.slice.call(EL.children).forEach(walk);
    }
    walk(root);
    return violations;
}

function SUVERIFYTEXTVISIBILITY(root, sc) {
    var violations = [];
    function walk(EL) {
        if (EL.nodeType === 1 && EL.textContent.trim()) {
            var fsize = (sc && sc.parselength) ? sc.parselength(EL.style.fontSize, 16) || 0 : (parseFloat(EL.style.fontSize) || 0);
            var lh = parseFloat(EL.style.lineHeight) || 0;
            var col = EL.style.color;
            var id = EL.tagName + (EL.id ? '#' + EL.id : '');
            if (fsize && fsize < 12) violations.push({ element: id, issue: 'font-size too small', value: fsize });
            if (lh && lh < 1.2) violations.push({ element: id, issue: 'line-height too tight', value: lh });
            if (!col || col === 'transparent') violations.push({ element: id, issue: 'text color not set or transparent' });
        }
        Array.prototype.slice.call(EL.children).forEach(walk);
    }
    walk(root);
    return violations;
}

function SUVERIFYBUTTONVISIBILITY(root, sc) {
    var violations = [];
    Array.prototype.slice.call(root.getElementsByTagName('*')).filter(function(EL) {
        var tag = EL.tagName.toLowerCase();
        return tag === 'button' || EL.getAttribute('role') === 'button' || (tag === 'input' && ['submit', 'button'].indexOf(EL.getAttribute('type')) !== -1);
    }).forEach(function(btn) {
        var w = parseFloat(btn.style.width) || 0;
        var h = parseFloat(btn.style.height) || 0;
        var id = btn.tagName + (btn.id ? '#' + btn.id : '');
        if (w < 44 || h < 44) violations.push({ element: id, issue: 'touch target too small', w: w, h: h });
        if (btn.style.cursor !== 'pointer') violations.push({ element: id, issue: 'cursor not pointer' });
    });
    return violations;
}

function SUVERIFYHARMONY(root, options, sc) {
    if (options === undefined) options = {};
    var violations = [];
    var core = colorcoreof(sc);
    var harmony = (sc && sc.color && sc.color.harmony) || (typeof colorharmony !== 'undefined' ? colorharmony : null);
    if (!core || !harmony) return violations;
    Array.prototype.slice.call(root.getElementsByTagName('*')).forEach(function(EL) {
        if (!EL.textContent.trim() || !EL.style.color) return;
        var bg = SUGETEFFECTIVEBACKGROUND(EL, sc);
        if (!bg) return;
        var fg = SUGETRGBHEX(EL.style.color, sc);
        var bghex = SUGETRGBHEX(bg, sc);
        var score = harmony.colorharmonyscore(fg, bghex, core);
        if (score < 0.5) {
            violations.push({ element: EL.tagName + (EL.id ? '#' + EL.id : ''), score: score, color: fg, bg: bg });
            if (options.autocorrect) {
                var pal = harmony.getharmoniouspalette(bghex, 3, { scheme: 'analogous' }, harmony, core);
                if (pal.length) EL.style.color = pal[0];
            }
        }
    });
    return violations;
}

function SUCHECKFOCUSVISIBILITY(root, sc) {
    return Array.prototype.slice.call(root.getElementsByTagName('*')).filter(function(EL) {
        var tag = EL.tagName.toLowerCase();
        return (tag === 'a' && EL.getAttribute('href')) || ['button', 'input', 'select', 'textarea'].indexOf(tag) !== -1 || EL.getAttribute('tabindex') !== null;
    }).filter(function(EL) {
        return !EL.hasAttribute('onfocus') && (!EL.style.outline || ['none', '0px'].indexOf(EL.style.outline) !== -1);
    }).map(function(EL) {
        return { element: EL.tagName + (EL.id ? '#' + EL.id : ''), issue: 'no focus indicator' };
    });
}

var LCCORRECTIONMAXITER = 32;

function convergeloop(ROOT, CHECK, KEYFN, FIXFN, LIMIT) {
    var REGISTER = new WeakSet();
    var APPLIED = 0;
    var CONVERGED = false;
    function STEP(ITER) {
        if (ITER >= (LIMIT || LCCORRECTIONMAXITER)) return null;
        var VIOLATIONS = CHECK(ROOT);
        var UNCORRECTED = VIOLATIONS.filter(function(V) { var K = KEYFN(V); return !!K && !REGISTER.has(K); });
        if (UNCORRECTED.length === 0) { CONVERGED = true; return null; }
        UNCORRECTED.forEach(function(V) { var K = KEYFN(V); REGISTER.add(K); if (FIXFN(V, K) !== false) APPLIED += 1; });
        return function() { return STEP(ITER + 1); };
    }
    trampoline(STEP)(0);
    return { applied: APPLIED, converged: CONVERGED };
}

function LCGETCANDIDATEELEMENTS(root, stylizercore) {
    var sc = stylizercore || (typeof stylizercore !== 'undefined' ? stylizercore : null);
    var applyfn = (sc && sc.applystep) ? sc.applystep : SUAPPLYSTEP;
    return applyfn([root], { axis: 'descendant' }, null, sc).filter(function(EL) {
        var tag = EL.tagName.toLowerCase();
        if (tag === 'table' || tag === 'pre' || tag === 'img') return true;
        if (tag === 'div' && EL.style && EL.style.width) return true;
        return false;
    });
}

function LCZINDEXOF(EL) {
    var Z = (EL && EL.style) ? String(EL.style.zIndex || '') : '';
    return (Z === '') ? 'auto' : Z;
}

function LCLAYERSAME(A, B) {
    return LCZINDEXOF(A) === LCZINDEXOF(B);
}

function LCGEOBOX(EL) {
    if (EL.getBoundingClientRect) {
        var R = EL.getBoundingClientRect();
        return { top: R.top, bottom: R.bottom, left: R.left, right: R.right };
    }
    var TOP = EL.offsetTop || 0;
    var LEFT = EL.offsetLeft || 0;
    return { top: TOP, bottom: TOP + (EL.offsetHeight || 0), left: LEFT, right: LEFT + (EL.offsetWidth || 0) };
}

function LCGAPPIX(A, B) {
    var BOXA = LCGEOBOX(A);
    var BOXB = LCGEOBOX(B);
    var VERTICAL = Math.max(BOXB.top - BOXA.bottom, BOXA.top - BOXB.bottom);
    var HORIZONTAL = Math.max(BOXB.left - BOXA.right, BOXA.left - BOXB.right);
    var SHAREDX = BOXA.left < BOXB.right && BOXB.left < BOXA.right;
    var SHAREDY = BOXA.top < BOXB.bottom && BOXB.top < BOXA.bottom;
    if (SHAREDX && SHAREDY) return -1;
    if (SHAREDX) return VERTICAL;
    if (SHAREDY) return HORIZONTAL;
    return Math.max(VERTICAL, HORIZONTAL);
}

function LCCHECKSPACINGDOC(root, mingap, stylizercore) {
    if (mingap === undefined) mingap = 12;
    var blocktags = ['div','section','article','header','footer','nav','p','h1','h2','h3','h4','h5','h6','li'];
    function contains(arr, item) { return arr.indexOf(item) !== -1; }
    function iseligiblecontainer(EL) {
        var s = EL.style || {};
        return (s.display || '') !== 'grid';
    }
    function iseligiblechild(EL) {
        if (!EL || EL.nodeType !== 1) return false;
        var s = EL.style || {};
        if (s.display === 'none') return false;
        if (contains(blocktags, EL.tagName.toLowerCase())) return true;
        var d = s.display || '';
        return d === 'block' || d === 'grid';
    }
    function filtereligiblechildren(children, index, acc) {
        if (index >= children.length) return acc;
        var child = children[index];
        if (iseligiblechild(child)) acc.push(child);
        return filtereligiblechildren(children, index + 1, acc);
    }
    function comparechildren(children, index, violations) {
        if (index >= children.length - 1) return violations;
        var a = children[index]; var b = children[index + 1];
        if (LCLAYERSAME(a, b)) {
            var gap = LCGAPPIX(a, b);
            if (gap < mingap) violations.push({ elementa: a, elementb: b, gap: gap });
        }
        return comparechildren(children, index + 1, violations);
    }
    function walkparentchildren(parent, childindex, violations) {
        var rawchildren = Array.prototype.slice.call(parent.children);
        if (childindex >= rawchildren.length) return violations;
        walk(rawchildren[childindex], violations);
        return walkparentchildren(parent, childindex + 1, violations);
    }
    function walk(NODE, violations) {
        if (!NODE || NODE.nodeType !== 1) return violations;
        if (!iseligiblecontainer(NODE)) return violations;
        var rawchildren = Array.prototype.slice.call(NODE.children);
        var eligible = filtereligiblechildren(rawchildren, 0, []);
        violations = comparechildren(eligible, 0, violations);
        return walkparentchildren(NODE, 0, violations);
    }
    return walk(root, []);
}

function LCCORRECTSPACINGDOC(ROOT, MINGAP, STYLIZERCORE, VIEWPORT, DRAWN) {
    if (MINGAP === undefined) MINGAP = 12;
    return convergeloop(ROOT,
        function(R) { return LCCHECKSPACINGDOC(R, MINGAP, STYLIZERCORE); },
        function(V) { return V.elementa; },
        function(V) {
            var B = V.elementb;
            if (!B || !B.style) return false;
            var POSITION = String(B.style.position || '');
            if (POSITION !== 'absolute' && POSITION !== 'fixed') return false;

            if (DRAWN && DRAWN[B.id]) return false;
            var SHIFT = MINGAP - V.gap;
            if (!(SHIFT > 0)) return false;
            var TOP = parseFloat(B.style.top);
            if (!isFinite(TOP)) TOP = B.offsetTop;
            B.style.top = Math.round(TOP + SHIFT) + 'px';
            return true;
        });
}

function LCCHECKOVERLAPDOC(root) {
    var positioned = Array.prototype.slice.call(root.getElementsByTagName('*')).filter(function(EL) { return EL.style && (EL.style.position === 'absolute' || EL.style.position === 'fixed'); });
    return positioned.reduce(function(acc, a, i) {
        return positioned.slice(i + 1).reduce(function(inneracc, b) {

            if (a.contains(b) || b.contains(a)) return inneracc;
            if (!LCLAYERSAME(a, b)) return inneracc;
            var BOXA = LCGEOBOX(a), BOXB = LCGEOBOX(b);
            if (BOXA.right <= BOXA.left || BOXA.bottom <= BOXA.top) return inneracc;
            if (BOXB.right <= BOXB.left || BOXB.bottom <= BOXB.top) return inneracc;
            if (BOXA.left < BOXB.right && BOXA.right > BOXB.left && BOXA.top < BOXB.bottom && BOXA.bottom > BOXB.top) {
                return inneracc.concat([{ elementa: a.tagName + (a.id ? '#' + a.id : ''), elementb: b.tagName + (b.id ? '#' + b.id : ''), elementaref: a, elementbref: b }]);
            }
            return inneracc;
        }, acc);
    }, []);
}

function LCCORRECTOVERLAPDOC(ROOT, VIEWPORT, DRAWN) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKOVERLAPDOC(R); },
        function(V) { return V.elementbref; },
        function(V) { var EL = V.elementbref; if (!EL) return false;

            if (DRAWN && DRAWN[EL.id]) return false;
            EL.style.position = 'relative'; return true; });
}

function LCCHECKSCROLLABILITYDOC(root) {
    return Array.prototype.slice.call(root.getElementsByTagName('*')).filter(function(EL) {
        var s = EL.style;
        return s && (s.overflow === 'auto' || s.overflow === 'scroll') && !s.touchAction;
    }).map(function(EL) { return { element: EL.tagName + (EL.id ? '#' + EL.id : ''), elementref: EL }; });
}

function LCCORRECTSCROLLABILITYDOC(ROOT, VIEWPORT) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKSCROLLABILITYDOC(R); },
        function(V) { return V.elementref; },
        function(V) { var EL = V.elementref; if (!EL) return false; EL.style.touchAction = 'pan-y'; return true; });
}

function LCCHECKCONTROLLEDOVERLAYDOC(root) {
    return Array.prototype.slice.call(root.getElementsByTagName('*')).filter(function(EL) {
        var s = EL.style;
        return s && (s.position === 'absolute' || s.position === 'fixed') && !s.zIndex;
    }).map(function(EL) { return { element: EL.tagName + (EL.id ? '#' + EL.id : ''), elementref: EL }; });
}

function LCCORRECTCONTROLLEDOVERLAYDOC(ROOT, VIEWPORT) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKCONTROLLEDOVERLAYDOC(R); },
        function(V) { return V.elementref; },
        function(V) { var EL = V.elementref; if (!EL) return false; EL.style.zIndex = '10'; return true; });
}

function LCCHECKOVERFLOWDOC(root, viewport, containerwidths, stylizercore) {
    function isinsidescrollwrapper(EL) {
        function climb(parent) { if (!parent) return false; var s = parent.style || {}; if (parent.tagName.toLowerCase() === 'div' && s.width && s.overflow === 'scroll') return true; return climb(parent.parentElement); }
        return climb(EL.parentElement);
    }
    var buildmapfn = (stylizercore && stylizercore.buildlayoutpropertymap) ? stylizercore.buildlayoutpropertymap : SUBUILDLAYOUTPROPERTYMAP;
    var getpropsfn = (stylizercore && stylizercore.getpropsfrommap) ? stylizercore.getpropsfrommap : SUGETPROPSFROMMAP;
    var computefn = (stylizercore && stylizercore.computeintrinsicsize) ? stylizercore.computeintrinsicsize : SUCOMPUTEINTRINSICSIZE;
    var propertymap;
    try { propertymap = buildmapfn(root, viewport, undefined, stylizercore); }
    catch (err) { if (stylizercore && stylizercore.warn) { stylizercore.warn('[checkoverflowdoc] Failed to build the property map:', err); } return []; }
    return LCGETCANDIDATEELEMENTS(root, stylizercore)
        .filter(function(EL) { return !isinsidescrollwrapper(EL); })
        .filter(function(EL) {
            var props = getpropsfn(propertymap, EL, stylizercore);
            if (!props) return false;
            try { var size = computefn(EL, propertymap, props, stylizercore); return size.width > props.availablewidth; }
            catch (err) { if (stylizercore && stylizercore.warn) { stylizercore.warn('[checkoverflowdoc] Failed to compute intrinsic size:', EL.tagName, err); } return false; }
        });
}

function LCCORRECTOVERFLOWDOC(ROOT, VIEWPORT, BOXWIDTHS, STYLIZERCORE, FITTED) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKOVERFLOWDOC(R, VIEWPORT, BOXWIDTHS, STYLIZERCORE); },
        function(EL) { return EL; },
        function(EL) {
            if (LCISINTENTIONALCLIP(EL)) return false;
            if (FITTED && EL.id && FITTED[EL.id]) return false;
            var wrapper = document.createElement('div');
            wrapper.style.width = '80%';
            wrapper.style.overflow = 'scroll';
            EL.parentNode.insertBefore(wrapper, EL);
            wrapper.appendChild(EL);
            return true;
        });
}

function renderactorsregister() {
EVENTLISTENERREGISTEREDTYPE = messagetype('EVENTLISTENERREGISTERED', {});
REGISTERMESSAGETYPE(EVENTLISTENERREGISTEREDTYPE);
REGISTERRESPONSETYPE('EVENTLISTENERREGISTERED');
REGISTEREVENTLISTENERTYPE = messagetype('REGISTEREVENTLISTENER', {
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
UNREGISTERTRIGGERTYPE = messagetype('UNREGISTERTRIGGER', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  BLOCKID: stringtype()
});
REGISTERACTORMESSAGE('EVENTACTOR', REGISTEREVENTLISTENERTYPE, EVENTHANDLER_REGISTEREVENTLISTENER);
REGISTERACTORMESSAGE('EVENTACTOR', UNREGISTERTRIGGERTYPE, EVENTHANDLER_UNREGISTERTRIGGER);
WATCHVARIABLETYPE = messagetype('WATCHVARIABLE', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  STAGEPATH: optionaltype(arraytype()),
  TRIGGER: optionaltype(anytype()),
  CONTROL: optionaltype(anytype()),
  OPTIONS: optionaltype(objecttype()),
  STAGE: optionaltype(anytype()),
  ENV: optionaltype(anytype()),
  VARIABLE: optionaltype(stringtype()),
  INTERVAL: optionaltype(anytype()),
  TIMEOUT: optionaltype(anytype())
});
REGISTERACTORMESSAGE('EVENTACTOR', WATCHVARIABLETYPE, EVENTHANDLER_WATCHVARIABLE);
EVENTBEHAVIOR = makebehaviour('EVENTACTOR');
REGISTERDISPATCH('EVENTACTOR', EVENTBEHAVIOR);
STYLEBEHAVIOR = makebehaviour('STYLERACTOR');
REGISTERDISPATCH('STYLERACTOR', STYLEBEHAVIOR);
APPLYSTYLETYPE = messagetype('APPLYSTYLE', {
  OBJECT: anytype(),
  ENV: optionaltype(anytype()),
  FN: optionaltype(anytype()),
  RULES: optionaltype(anytype()),
  AXES: optionaltype(anytype())
});
REGISTERACTORMESSAGE('STYLERACTOR', APPLYSTYLETYPE, STYLEHANDLER_APPLYSTYLE);
STYLESETRULESTYPE = messagetype('STYLESETRULES', {
  TARGET: stringtype(),
  RULES: arraytype()
});
STYLEDROPRULESTYPE = messagetype('STYLEDROPRULES', {
  TARGET: stringtype()
});
STYLERULESQUERYTYPE = messagetype('STYLERULESQUERY', {
  TARGET: stringtype()
});
REGISTERACTORMESSAGE('STYLERACTOR', STYLESETRULESTYPE, STYLEHANDLER_SETRULES);
REGISTERACTORMESSAGE('STYLERACTOR', STYLEDROPRULESTYPE, STYLEHANDLER_DROPRULES);
REGISTERACTORMESSAGE('STYLERACTOR', STYLERULESQUERYTYPE, STYLEHANDLER_QUERYRULES);
LAYOUTBEHAVIOR = makebehaviour('LAYOUTACTOR');
REGISTERDISPATCH('LAYOUTACTOR', LAYOUTBEHAVIOR);
APPLYLAYOUTTYPE = messagetype('APPLYLAYOUT', {
  OBJECT: anytype(),
  ENV: optionaltype(anytype()),
  FN: optionaltype(anytype()),
  RULES: optionaltype(anytype())
});
REGISTERACTORMESSAGE('LAYOUTACTOR', APPLYLAYOUTTYPE, LAYOUTHANDLER_APPLYLAYOUT);
}
