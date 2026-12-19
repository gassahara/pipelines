// STYLERACTOR — style rule application and the element -> style table.
// Owns its table (encapsulated in a block) and speaks only via messages.
// Rule application is context- and content-aware: rules may inspect the element's
// ancestors/siblings (context) and its text (content) before deciding a style.

var STYLETABLEBLOCK = { current: Object.freeze({}) };

function STYLETABLE() {
  return STYLETABLEBLOCK.current;
}

function STYLETABLEGET(ID) {
  var CURRENT = STYLETABLEBLOCK.current;
  return Object.prototype.hasOwnProperty.call(CURRENT, ID) ? CURRENT[ID] : null;
}

// Describe the context around and the content of the styled element.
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

// Record which style properties belong to which element (copy-on-write).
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

var STYLEBEHAVIOR = makebehaviour('STYLERACTOR');
REGISTERDISPATCH('STYLERACTOR', STYLEBEHAVIOR);

// Rule application on the DOM: a JS function passed as a property (FN) and/or rules DSL
// (RULES) applied through the style engine. ARGS.OBJECT is a live DOM object, id, or array.
var APPLYSTYLETYPE = messagetype('APPLYSTYLE', {
  OBJECT: anytype(),
  ENV: optionaltype(anytype()),
  FN: optionaltype(anytype()),
  RULES: optionaltype(anytype()),
  AXES: optionaltype(anytype())
});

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

REGISTERACTORMESSAGE('STYLERACTOR', APPLYSTYLETYPE, STYLEHANDLER_APPLYSTYLE);

var STYLERACTORHANDLE = null;
function STYLERACTORHANDLEINSTANCE() {
  if (!STYLERACTORHANDLE) STYLERACTORHANDLE = CREATEACTORHANDLE('STYLERACTOR');
  return STYLERACTORHANDLE;
}
var STYLEFACADE = makeactorfacade('STYLERACTOR', STYLERACTORHANDLEINSTANCE);
