var DOMQUERYCOMMANDS = Object.freeze({
  gethtml: Object.freeze({ CMD: "gethtml", KIND: "getter", MSGTYPE: "GETHTML", MEMBERS: Object.freeze(["ID"]), BLOCKPROPS: Object.freeze(["id"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  getvalue: Object.freeze({ CMD: "getvalue", KIND: "getter", MSGTYPE: "GETVALUE", MEMBERS: Object.freeze(["ID"]), BLOCKPROPS: Object.freeze(["id"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  getstyle: Object.freeze({ CMD: "getstyle", KIND: "getter", MSGTYPE: "GETSTYLE", MEMBERS: Object.freeze(["ID"]), BLOCKPROPS: Object.freeze(["id"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  getposition: Object.freeze({ CMD: "getposition", KIND: "getter", MSGTYPE: "GETPOSITION", MEMBERS: Object.freeze(["ID"]), BLOCKPROPS: Object.freeze(["id"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  getlayout: Object.freeze({ CMD: "getlayout", KIND: "getter", MSGTYPE: "GETLAYOUT", MEMBERS: Object.freeze(["ID"]), BLOCKPROPS: Object.freeze(["id"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  sethtml: Object.freeze({ CMD: "sethtml", KIND: "setter", MSGTYPE: "SETHTML", MEMBERS: Object.freeze(["ID","VALUE"]), BLOCKPROPS: Object.freeze(["id","value"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze(["value"]) }),
  setposition: Object.freeze({ CMD: "setposition", KIND: "setter", MSGTYPE: "SETPOSITION", MEMBERS: Object.freeze(["ID","VALUE"]), BLOCKPROPS: Object.freeze(["id","value"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze(["value"]) }),
  setstyle: Object.freeze({ CMD: "setstyle", KIND: "setter", MSGTYPE: "SETSTYLE", MEMBERS: Object.freeze(["ID","VALUE"]), BLOCKPROPS: Object.freeze(["id","value"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze(["value"]) }),
  setvalue: Object.freeze({ CMD: "setvalue", KIND: "setter", MSGTYPE: "SETVALUE", MEMBERS: Object.freeze(["ID","VALUE"]), BLOCKPROPS: Object.freeze(["id","value"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze(["value"]) }),
  setlayout: Object.freeze({ CMD: "setlayout", KIND: "setter", MSGTYPE: "SETLAYOUT", MEMBERS: Object.freeze(["ID","VALUE"]), BLOCKPROPS: Object.freeze(["id","value"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze(["value"]) }),
  toggleclass: Object.freeze({ CMD: "toggleclass", KIND: "setter", MSGTYPE: "TOGGLECLASS", MEMBERS: Object.freeze(["ID","CLASSNAME","FORCE"]), BLOCKPROPS: Object.freeze(["id","classname","force"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze(["classname"]) }),
  property: Object.freeze({ CMD: "property", KIND: "message", MSGTYPE: "PROPERTY", MEMBERS: Object.freeze(["ID","NAME","ARGUMENTS"]), BLOCKPROPS: Object.freeze(["id","name","arguments"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  getviewport: Object.freeze({ CMD: "getviewport", KIND: "getter", MSGTYPE: "GETVIEWPORT", MEMBERS: Object.freeze([]), BLOCKPROPS: Object.freeze([]), IDEXEMPT: true, REQUIREDPROPS: Object.freeze([]) }),
  getscreen: Object.freeze({ CMD: "getscreen", KIND: "getter", MSGTYPE: "GETSCREEN", MEMBERS: Object.freeze([]), BLOCKPROPS: Object.freeze([]), IDEXEMPT: true, REQUIREDPROPS: Object.freeze([]) }),
  matchmedia: Object.freeze({ CMD: "matchmedia", KIND: "getter", MSGTYPE: "MATCHMEDIA", MEMBERS: Object.freeze(["QUERY"]), BLOCKPROPS: Object.freeze(["query"]), IDEXEMPT: true, REQUIREDPROPS: Object.freeze([]) }),
  getelements: Object.freeze({ CMD: "getelements", KIND: "getter", MSGTYPE: "GETELEMENTS", MEMBERS: Object.freeze(["ID","TAGNAME","LIMIT"]), BLOCKPROPS: Object.freeze(["id","tagname","limit"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  checkoverflow: Object.freeze({ CMD: "checkoverflow", KIND: "getter", MSGTYPE: "CHECKOVERFLOW", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  checkspacing: Object.freeze({ CMD: "checkspacing", KIND: "getter", MSGTYPE: "CHECKSPACING", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  checkoverlap: Object.freeze({ CMD: "checkoverlap", KIND: "getter", MSGTYPE: "CHECKOVERLAP", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  checkscrollability: Object.freeze({ CMD: "checkscrollability", KIND: "getter", MSGTYPE: "CHECKSCROLLABILITY", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  checkcontrolledoverlay: Object.freeze({ CMD: "checkcontrolledoverlay", KIND: "getter", MSGTYPE: "CHECKCONTROLLEDOVERLAY", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  correctoverflow: Object.freeze({ CMD: "correctoverflow", KIND: "setter", MSGTYPE: "CORRECTOVERFLOW", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  correctspacing: Object.freeze({ CMD: "correctspacing", KIND: "setter", MSGTYPE: "CORRECTSPACING", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  correctoverlap: Object.freeze({ CMD: "correctoverlap", KIND: "setter", MSGTYPE: "CORRECTOVERLAP", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  correctscrollability: Object.freeze({ CMD: "correctscrollability", KIND: "setter", MSGTYPE: "CORRECTSCROLLABILITY", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  correctcontrolledoverlay: Object.freeze({ CMD: "correctcontrolledoverlay", KIND: "setter", MSGTYPE: "CORRECTCONTROLLEDOVERLAY", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  rewritestyleattrs: Object.freeze({ CMD: "rewritestyleattrs", KIND: "setter", MSGTYPE: "REWRITESTYLEATTRS", MEMBERS: Object.freeze(["ID","RULES","AXES"]), BLOCKPROPS: Object.freeze(["id","rules","axes"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze(["rules"]) }),
  consolidatestyles: Object.freeze({ CMD: "consolidatestyles", KIND: "setter", MSGTYPE: "CONSOLIDATESTYLES", MEMBERS: Object.freeze(["ID","SAFEPROPS"]), BLOCKPROPS: Object.freeze(["id","safeprops"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  panelayout: Object.freeze({ CMD: "panelayout", KIND: "setter", MSGTYPE: "PANELAYOUT", MEMBERS: Object.freeze(["ID","SHAPE","VIEWPORT","HEIGHT","FORCE"]), BLOCKPROPS: Object.freeze(["id","shape","viewport","height","force"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  palettegenerate: Object.freeze({ CMD: "palettegenerate", KIND: "message", MSGTYPE: "PALETTEGENERATE", MEMBERS: Object.freeze(["ID","RULESET","OVERRIDES"]), BLOCKPROPS: Object.freeze(["id","ruleset","overrides"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  optimizecontrast: Object.freeze({ CMD: "optimizecontrast", KIND: "setter", MSGTYPE: "OPTIMIZECONTRAST", MEMBERS: Object.freeze(["ID","THEMESTYLES","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","themestyles","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  optimizeharmony: Object.freeze({ CMD: "optimizeharmony", KIND: "setter", MSGTYPE: "OPTIMIZEHARMONY", MEMBERS: Object.freeze(["ID","THEMESTYLES","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","themestyles","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  optimizetextvisibility: Object.freeze({ CMD: "optimizetextvisibility", KIND: "setter", MSGTYPE: "OPTIMIZETEXTVISIBILITY", MEMBERS: Object.freeze(["ID","THEMESTYLES","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","themestyles","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  optimizebuttonvisibility: Object.freeze({ CMD: "optimizebuttonvisibility", KIND: "setter", MSGTYPE: "OPTIMIZEBUTTONVISIBILITY", MEMBERS: Object.freeze(["ID","THEMESTYLES","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","themestyles","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  verifycontrast: Object.freeze({ CMD: "verifycontrast", KIND: "getter", MSGTYPE: "VERIFYCONTRAST", MEMBERS: Object.freeze(["ID","MINRATIO"]), BLOCKPROPS: Object.freeze(["id","minratio"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  verifytextvisibility: Object.freeze({ CMD: "verifytextvisibility", KIND: "getter", MSGTYPE: "VERIFYTEXTVISIBILITY", MEMBERS: Object.freeze(["ID"]), BLOCKPROPS: Object.freeze(["id"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  verifybuttonvisibility: Object.freeze({ CMD: "verifybuttonvisibility", KIND: "getter", MSGTYPE: "VERIFYBUTTONVISIBILITY", MEMBERS: Object.freeze(["ID"]), BLOCKPROPS: Object.freeze(["id"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  verifyharmony: Object.freeze({ CMD: "verifyharmony", KIND: "getter", MSGTYPE: "VERIFYHARMONY", MEMBERS: Object.freeze(["ID","OPTIONS"]), BLOCKPROPS: Object.freeze(["id","options"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  checkfocusvisibility: Object.freeze({ CMD: "checkfocusvisibility", KIND: "getter", MSGTYPE: "CHECKFOCUSVISIBILITY", MEMBERS: Object.freeze(["ID"]), BLOCKPROPS: Object.freeze(["id"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
  relayout: Object.freeze({ CMD: "relayout", KIND: "message", MSGTYPE: "RELAYOUT", MEMBERS: Object.freeze(["ID","OPTIONS","VIEWPORT"]), BLOCKPROPS: Object.freeze(["id","options","viewport"]), IDEXEMPT: false, REQUIREDPROPS: Object.freeze([]) }),
});

function DOMQUERYTABLEFROMCOMMANDS(FIELD) {
  var OUT = {};
  Object.keys(DOMQUERYCOMMANDS).forEach(function (C) { OUT[C] = DOMQUERYCOMMANDS[C][FIELD]; });
  return Object.freeze(OUT);
}

var DOMQUERYMESSAGEFIELDS = DOMQUERYTABLEFROMCOMMANDS('MEMBERS');

var DOMQUERYBLOCKPROPERTIES = DOMQUERYTABLEFROMCOMMANDS('BLOCKPROPS');

var DOMQUERYCOMMANDREGISTRY = Object.freeze((function () {
  var GETTERS = [];
  var SETTERS = [];
  var MESSAGES = [];
  var IDEXEMPT = [];
  var SETTERREQS = {};
  Object.keys(DOMQUERYCOMMANDS).forEach(function (C) {
    var R = DOMQUERYCOMMANDS[C];
    if (R.KIND === 'getter') GETTERS.push(C);
    if (R.KIND === 'setter') SETTERS.push(C);
    if (R.IDEXEMPT === true) IDEXEMPT.push(C);
    else MESSAGES.push(C);
    if (R.KIND === 'setter' && R.REQUIREDPROPS.length > 0) SETTERREQS[C] = R.REQUIREDPROPS;
  });
  return { getters: Object.freeze(GETTERS), setters: Object.freeze(SETTERS), messages: Object.freeze(MESSAGES), idexempt: Object.freeze(IDEXEMPT), setterreqs: Object.freeze(SETTERREQS) };
})());

function VALIDATEDOMQUERYCOMMAND(CMD, PROPS) {
  var ERRORS = [];
  if (!CMD || typeof CMD !== 'string') {
    ERRORS.push('requires command.COMMAND');
    return { valid: false, errors: ERRORS };
  }
  if (!Object.prototype.hasOwnProperty.call(DOMQUERYCOMMANDS, CMD)) {
    ERRORS.push('unknown COMMAND: ' + CMD);
    return { valid: false, errors: ERRORS };
  }
  var RECORD = DOMQUERYCOMMANDS[CMD];
  if (RECORD.IDEXEMPT !== true) {
    if (!PROPS || !PROPS.id || typeof PROPS.id !== 'string') {
      ERRORS.push('requires command.properties.id');
    }
  }
  if (RECORD.KIND === 'setter') {
    for (var r = 0; r < RECORD.REQUIREDPROPS.length; r++) {
      var REQNAME = RECORD.REQUIREDPROPS[r];
      if (!PROPS || typeof PROPS[REQNAME] !== 'string' || PROPS[REQNAME].length === 0) {
        ERRORS.push('requires command.properties.' + REQNAME);
      }
    }
  }
  return { valid: ERRORS.length === 0, errors: ERRORS };
}

function ENSURERENDERSLICE(ENV) {
  return ENSUREENVSLICE(ENV, 'render', function() {
    return {
      HTML: '',
      VIEWPORT: null,
      ACTORREGISTRY: null,
      GC: (typeof CREATEGARBAGECOLLECTOR === 'function' ? CREATEGARBAGECOLLECTOR() : {}),
      TRIGGEROBSERVERINSTALLED: false,
      TRIGGERGCSCHEDULED: false,
      TRIGGERS: (typeof CREATETRIGGERREGISTRY === 'function' ? CREATETRIGGERREGISTRY() : null),
      TRIGGEROBSERVERS: {},
      SCRIPTTAGS: []
    };
  });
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
