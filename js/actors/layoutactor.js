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

var LAYOUTACTORHANDLE = null;
function LAYOUTACTORHANDLEINSTANCE() {
  if (!LAYOUTACTORHANDLE) LAYOUTACTORHANDLE = CREATEACTORHANDLE('LAYOUTACTOR');
  return LAYOUTACTORHANDLE;
}
var LAYOUTFACADE = makeactorfacade('LAYOUTACTOR', LAYOUTACTORHANDLEINSTANCE);
