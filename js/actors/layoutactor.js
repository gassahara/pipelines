// LAYOUTACTOR — layout rule application and the element -> layout table.
// Owns its table (encapsulated in a block) and speaks only via messages.
// Like STYLERACTOR it can inspect the context around and the content of the element
// whose layout is being applied.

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

// Record which layout rule/properties belong to which element (copy-on-write).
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

var LAYOUTBEHAVIOR = makebehaviour('LAYOUTACTOR');
REGISTERDISPATCH('LAYOUTACTOR', LAYOUTBEHAVIOR);

// Layout rule application: a JS function passed as property FN and/or rules DSL (RULES)
// over a DOM object / id / array. Rules see the element's context and content.
var APPLYLAYOUTTYPE = messagetype('APPLYLAYOUT', {
  OBJECT: anytype(),
  ENV: optionaltype(anytype()),
  FN: optionaltype(anytype()),
  RULES: optionaltype(anytype())
});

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

REGISTERACTORMESSAGE('LAYOUTACTOR', APPLYLAYOUTTYPE, LAYOUTHANDLER_APPLYLAYOUT);

var LAYOUTACTORHANDLE = null;
function LAYOUTACTORHANDLEINSTANCE() {
  if (!LAYOUTACTORHANDLE) LAYOUTACTORHANDLE = CREATEACTORHANDLE('LAYOUTACTOR');
  return LAYOUTACTORHANDLE;
}
var LAYOUTFACADE = makeactorfacade('LAYOUTACTOR', LAYOUTACTORHANDLEINSTANCE);
