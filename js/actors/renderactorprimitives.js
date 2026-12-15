var DOMQUERYCOMMANDREGISTRY = {
  getters: [
    'gethtml', 'getvalue', 'getstyle', 'getposition', 'getlayout',
    'getviewport', 'getscreen', 'matchmedia', 'getelements',
    'checkoverflow', 'checkspacing', 'checkoverlap',
    'checkscrollability', 'checkcontrolledoverlay',
    'verifycontrast', 'verifytextvisibility', 'verifybuttonvisibility',
    'verifyharmony', 'checkfocusvisibility'
  ],
  setters: [
    'sethtml', 'setposition', 'setstyle', 'setvalue', 'setlayout',
    'toggleclass',
    'correctoverflow', 'correctspacing', 'correctoverlap',
    'correctscrollability', 'correctcontrolledoverlay',
    'rewritestyleattrs', 'consolidatestyles',
    'panelayout',
    'optimizecontrast', 'optimizeharmony',
    'optimizetextvisibility', 'optimizebuttonvisibility'
  ],
  messages: [
    'gethtml', 'getvalue', 'getstyle', 'getposition', 'getlayout',
    'sethtml', 'setposition', 'setstyle', 'setvalue', 'setlayout',
    'toggleclass', 'property', 'getelements',
    'checkoverflow', 'checkspacing', 'checkoverlap',
    'checkscrollability', 'checkcontrolledoverlay',
    'correctoverflow', 'correctspacing', 'correctoverlap',
    'correctscrollability', 'correctcontrolledoverlay',
    'rewritestyleattrs', 'consolidatestyles',
    'panelayout',
    'optimizecontrast', 'optimizeharmony',
    'optimizetextvisibility', 'optimizebuttonvisibility',
    'verifycontrast', 'verifytextvisibility', 'verifybuttonvisibility',
    'verifyharmony', 'checkfocusvisibility',
    'canonical', 'palettegenerate', 'relayout'
  ],
  idexempt: ['getviewport', 'getscreen', 'matchmedia'],
  setterreqs: {
    sethtml: ['value'],
    setposition: ['value'],
    setstyle: ['value'],
    setvalue: ['value'],
    setlayout: ['value'],
    toggleclass: ['classname'],
    rewritestyleattrs: ['rules']
  }
};

var DOMQUERYMESSAGEFIELDS = Object.freeze({
  gethtml: Object.freeze(['ID']),
  getvalue: Object.freeze(['ID']),
  getstyle: Object.freeze(['ID']),
  getposition: Object.freeze(['ID']),
  getlayout: Object.freeze(['ID']),
  sethtml: Object.freeze(['ID', 'VALUE']),
  setposition: Object.freeze(['ID', 'VALUE']),
  setstyle: Object.freeze(['ID', 'VALUE']),
  setvalue: Object.freeze(['ID', 'VALUE']),
  setlayout: Object.freeze(['ID', 'VALUE']),
  toggleclass: Object.freeze(['ID', 'CLASSNAME', 'FORCE']),
  property: Object.freeze(['ID', 'NAME', 'ARGUMENTS']),
  getviewport: Object.freeze([]),
  getscreen: Object.freeze([]),
  matchmedia: Object.freeze(['QUERY']),
  getelements: Object.freeze(['ID', 'TAGNAME', 'LIMIT']),
  checkoverflow: Object.freeze(['ID', 'OPTIONS']),
  checkspacing: Object.freeze(['ID', 'OPTIONS']),
  checkoverlap: Object.freeze(['ID', 'OPTIONS']),
  checkscrollability: Object.freeze(['ID', 'OPTIONS']),
  checkcontrolledoverlay: Object.freeze(['ID', 'OPTIONS']),
  correctoverflow: Object.freeze(['ID', 'OPTIONS']),
  correctspacing: Object.freeze(['ID', 'OPTIONS']),
  correctoverlap: Object.freeze(['ID', 'OPTIONS']),
  correctscrollability: Object.freeze(['ID', 'OPTIONS']),
  correctcontrolledoverlay: Object.freeze(['ID', 'OPTIONS']),
  rewritestyleattrs: Object.freeze(['ID', 'RULES', 'AXES']),
  consolidatestyles: Object.freeze(['ID', 'SAFEPROPS']),
  panelayout: Object.freeze(['ID', 'SHAPE', 'VIEWPORT', 'HEIGHT', 'FORCE']),
  palettegenerate: Object.freeze(['ID', 'RULESET', 'OVERRIDES']),
  optimizecontrast: Object.freeze(['ID', 'OPTIONS']),
  optimizeharmony: Object.freeze(['ID', 'OPTIONS']),
  optimizetextvisibility: Object.freeze(['ID', 'OPTIONS']),
  optimizebuttonvisibility: Object.freeze(['ID', 'OPTIONS']),
  verifycontrast: Object.freeze(['ID', 'OPTIONS']),
  verifytextvisibility: Object.freeze(['ID', 'OPTIONS']),
  verifybuttonvisibility: Object.freeze(['ID', 'OPTIONS']),
  verifyharmony: Object.freeze(['ID', 'OPTIONS']),
  checkfocusvisibility: Object.freeze(['ID', 'OPTIONS']),
  relayout: Object.freeze(['ID', 'OPTIONS', 'VIEWPORT'])
});

var DOMQUERYBLOCKPROPERTIES = Object.freeze({
  gethtml: Object.freeze(['id']),
  getvalue: Object.freeze(['id']),
  getstyle: Object.freeze(['id']),
  getposition: Object.freeze(['id']),
  getlayout: Object.freeze(['id']),
  sethtml: Object.freeze(['id', 'value']),
  setposition: Object.freeze(['id', 'value']),
  setstyle: Object.freeze(['id', 'value']),
  setvalue: Object.freeze(['id', 'value']),
  setlayout: Object.freeze(['id', 'value']),
  toggleclass: Object.freeze(['id', 'classname', 'force']),
  property: Object.freeze(['id', 'name', 'arguments']),
  getviewport: Object.freeze([]),
  getscreen: Object.freeze([]),
  matchmedia: Object.freeze(['query']),
  getelements: Object.freeze(['id', 'tagname', 'limit']),
  checkoverflow: Object.freeze(['id', 'options']),
  checkspacing: Object.freeze(['id', 'options']),
  checkoverlap: Object.freeze(['id', 'options']),
  checkscrollability: Object.freeze(['id', 'options']),
  checkcontrolledoverlay: Object.freeze(['id', 'options']),
  correctoverflow: Object.freeze(['id', 'options']),
  correctspacing: Object.freeze(['id', 'options']),
  correctoverlap: Object.freeze(['id', 'options']),
  correctscrollability: Object.freeze(['id', 'options']),
  correctcontrolledoverlay: Object.freeze(['id', 'options']),
  rewritestyleattrs: Object.freeze(['id', 'rules', 'axes']),
  consolidatestyles: Object.freeze(['id', 'safeprops']),
  panelayout: Object.freeze(['id', 'shape', 'viewport', 'height', 'force']),
  palettegenerate: Object.freeze(['id', 'ruleset', 'overrides']),
  optimizecontrast: Object.freeze(['id', 'options']),
  optimizeharmony: Object.freeze(['id', 'options']),
  optimizetextvisibility: Object.freeze(['id', 'options']),
  optimizebuttonvisibility: Object.freeze(['id', 'options']),
  verifycontrast: Object.freeze(['id', 'options']),
  verifytextvisibility: Object.freeze(['id', 'options']),
  verifybuttonvisibility: Object.freeze(['id', 'options']),
  verifyharmony: Object.freeze(['id', 'options']),
  checkfocusvisibility: Object.freeze(['id', 'options']),
  relayout: Object.freeze(['id', 'options', 'viewport'])
});

function VALIDATEDOMQUERYCOMMAND(CMD, PROPS) {
  var ERRORS = [];
  if (!CMD || typeof CMD !== 'string') {
    ERRORS.push('requires command.COMMAND');
    return { valid: false, errors: ERRORS };
  }
  var ACCEPTED = DOMQUERYCOMMANDREGISTRY.messages
    .concat(DOMQUERYCOMMANDREGISTRY.getters)
    .concat(DOMQUERYCOMMANDREGISTRY.setters);
  if (ACCEPTED.indexOf(CMD) === -1) {
    ERRORS.push('unknown COMMAND: ' + CMD);
    return { valid: false, errors: ERRORS };
  }
  if (DOMQUERYCOMMANDREGISTRY.idexempt.indexOf(CMD) === -1) {
    if (!PROPS || !PROPS.id || typeof PROPS.id !== 'string') {
      ERRORS.push('requires command.properties.id');
    }
  }
  if (DOMQUERYCOMMANDREGISTRY.setters.indexOf(CMD) !== -1) {
    var REQS = DOMQUERYCOMMANDREGISTRY.setterreqs[CMD];
    if (Array.isArray(REQS)) {
      for (var r = 0; r < REQS.length; r++) {
        var REQNAME = REQS[r];
        if (!PROPS || typeof PROPS[REQNAME] !== 'string' || PROPS[REQNAME].length === 0) {
          ERRORS.push('requires command.properties.' + REQNAME);
        }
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
