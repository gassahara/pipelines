// ── Unified Geometry + Layout Actor ──────────────────────────────────
// Replaces boardactor/cardactor/element registration split.
// Every entity (board / card / text) is an OBJECT with enforcer rules
// that flow through GEOMETRYHANDLER → LAYOUTHANDLER → RENDERACTOR.

var OBJECTKINDS = Object.freeze({
  board: 'BOARD', modal: 'BOARD', card: 'CARD', text: 'TEXT', title: 'TEXT', button: 'TEXT', label: 'TEXT', input: 'TEXT'
});
var OBJECTFITMODES = Object.freeze(['fixed', 'autofit', 'refit']);
var OBJECTFITAXES = Object.freeze(['horizontal', 'vertical', 'both']);

// --- Helpers (no mutation) ---

function objcopykeys(src, dst) {
  Object.keys(src || {}).forEach(function (k) { dst[k] = src[k]; });
  return dst;
}

function objfreeze(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  var out = {};
  Object.keys(obj).forEach(function (k) {
    var v = obj[k];
    out[k] = Array.isArray(v) ? Object.freeze(v.map(objfreeze)) :
      (v && typeof v === 'object' && !Array.isArray(v)) ? objfreeze(v) : v;
  });
  return Object.freeze(out);
}

function objnormalizebox(box) {
  if (!box || typeof box !== 'object') return null;
  var mode = box.MODE;
  if (mode !== 'placed' && mode !== 'flow') mode = ((box.X != null) || (box.Y != null)) ? 'placed' : 'flow';
  return Object.freeze({
    MODE: mode, X: box.X !== undefined ? box.X : null, Y: box.Y !== undefined ? box.Y : null,
    WIDTH: box.WIDTH !== undefined ? box.WIDTH : null, HEIGHT: box.HEIGHT !== undefined ? box.HEIGHT : null
  });
}

// --- Object Store (immutable snapshots via frozen copies) ---

var OBJSTORE = { records: Object.freeze({}), containerOf: Object.freeze({}) };

function storeRegister(spec) {
  var id = String(spec.ID);
  var prior = OBJSTORE.records[id] || null;
  var tag = (spec.TAG && String(spec.TAG).length > 0) ? spec.TAG.toLowerCase() : (prior ? prior.tag : 'div');
  var kindRaw = spec.KIND || '';
  var kind = OBJECTKINDS[kindRaw] || kindRaw.toLowerCase();
  var type = (kind === 'BOARD') ? 'BOARD' : (kind === 'CARD') ? 'CARD' : 'TEXT';

  var movableDef = (type === 'BOARD') ? false : true;
  var movable = (typeof spec.MOVABLE === 'boolean') ? spec.MOVABLE : movableDef;
  var fit = (spec.FIT && OBJECTFITMODES.indexOf(spec.FIT) !== -1) ? spec.FIT : (prior ? prior.fit : 'autofit');
  var fitAxis = (spec.FITAXIS && OBJECTFITAXES.indexOf(spec.FITAXIS) !== -1)
    ? spec.FITAXIS : (spec.AXIS && OBJECTFITAXES.indexOf(spec.AXIS) !== -1) ? spec.AXIS : (prior ? prior.fitaxis : 'both');
  var origin = (spec.ORIGIN) ? objnormalizeBox(spec.ORIGIN) : null;
  var geo = (spec.GEOMETRY) ? objnormalizeBox(spec.GEOMETRY) : origin;

  var childrenList = (type === 'BOARD' || type === 'CARD') ?
    (Array.isArray(spec.CHILDREN) ? spec.CHILDREN.map(String) : (prior ? prior.children.slice() : [])) : [];

  var rec = Object.freeze({
    ID: id, KIND: kind, TYPE: type, TAG: tag, MOVABLE: movable, POLICY: spec.POLICY ? objfreeze(spec.POLICY) : null,
    FIT: fit, FITAXIS: fitAxis, ORIGIN: origin, GEOMETRY: geo, CHILDREN: childrenList, REF: spec.REF || null, META: {}
  });

  // Build next containers mapping
  var nrecs = {};
  objcopyKeys(OBJSTORE.records, nrecs);
  nrecs[id] = rec;
  var ncont = OBJSTORE.containerOf;
  if (type === 'BOARD' || type === 'CARD') {
    childrenList.forEach(function (cid) {
      if (cid === id) return; // prevent self-loop
      var nc = {};
      objcopyKeys(ncont, nc);
      nc[cid] = id;
      ncont = nc;
    });
  }
  OBJSTORE = { records: Object.freeze(nrecs), containerOf: Object.freeze(ncont) };
  return rec;
}

function storeAttach(targetId, childIds) {
  var target = OBJSTORE.records[targetId];
  if (!target) return { ERROR: 'not found', CODE: 'OBJECTUNKNOWN' };
  if (target.type !== 'BOARD' && target.type !== 'CARD') {
    return { ERROR: 'cannot hold children', CODE: 'OBJECTTYPE' };
  }
  var ncont = OBJSTORE.containerOf;
  var nkids = target.children.slice();
  childIds.forEach(function (raw) {
    var cid = String(raw);
    if (ncont[cid] !== targetId) { /* detach from previous parent */ }
    var nc = {};
    objcopyKeys(ncont, nc);
    nc[cid] = targetId;
    ncont = nc;
    if (nkids.indexOf(cid) === -1) nkids.push(cid);
  });
  var nrecs = {};
  objcopyKeys(OBJSTORE.records, nrecs);
  var updatedTarget = Object.freeze(Object.assign({}, target, { children: nkids }));
  nrecs[targetId] = updatedTarget;
  OBJSTORE = { records: Object.freeze(nrecs), containerOf: Object.freeze(ncont) };
  return { APPLIED: true, TARGETID: targetId, ATTACHED: nkids };
}

function storeDetach(id) {
  var had = !!OBJSTORE.records[id];
  var nrecs = {};
  objcopyKeys(OBJSTORE.records, nrecs);
  delete nrecs[id];
  var prevOwner = OBJSTORE.containerOf[id];
  var ncont = {};
  objcopyKeys(OBJSTORE.containerOf, ncont);
  delete ncont[id];
  if (prevOwner && nrecs[prevOwner]) {
    var pRec = nrecs[prevOwner];
    nrecs[prevOwner] = Object.freeze(Object.assign({}, pRec, {
      children: pRec.children.filter(function (c) { return c !== id; })
    }));
  }
  OBJSTORE = { records: Object.freeze(nrecs), containerOf: Object.freeze(ncont) };
  return { DETACHED: had, ID: id };
}

function storeSetProps(id, patch) {
  var rec = OBJSTORE.records[id];
  if (!rec) return null;
  var up = {
    MOVEABLE: (patch.MOVABLE !== undefined) ? (patch.MOVABLE === true) : rec.movable,
    FIT: (patch.FIT && OBJECTFITMODES.indexOf(patch.FIT) !== -1) ? patch.FIT : rec.fit,
    FITAXIS: (patch.FITAXIS && OBJECTFITAXES.indexOf(patch.FITAXIS) !== -1) ? patch.FITAXIS : rec.fitaxis,
    POLICY: (patch.POLICY) ? objfreeze(patch.POLICY) : rec.policy,
    ORIGIN: (patch.ORIGIN) ? objnormalizeBox(patch.ORIGIN) : rec.origin,
    GEOMETRY: (patch.GEOMETRY) ? objnormalizeBox(patch.GEOMETRY) : rec.geometry,
    REF: patch.REF !== undefined ? patch.REF : rec.ref
  };
  var nrecs = {};
  objcopyKeys(OBJSTORE.records, nrecs);
  nrecs[id] = Object.freeze(Object.assign({}, rec, up));
  OBJSTORE = { records: Object.freeze(nrecs), containerOf: OBJSTORE.containerOf };
  return nrecs[id];
}

var OBJSTATE = Object.freeze({
  register: storeRegister, attach: storeAttach, detach: storeDetach, setProps: storeSetProps,
  list: function () { return Object.values(OBJSTORE.records); },
  reset: function () { OBJSTORE = { records: Object.freeze({}), containerOf: Object.freeze({}); } }
});

// ── Message Types ────────────────────────────────────────────────────

var OBECREATETYPE; var OBEUPDATETYPE; var OBEQUERYTYPE; var OBEDROPTYPE;
var OBEWALKTYPE;

// ── Handler Implementations ──────────────────────────────────────────

function OBEHANDLER_CREATE(env, args) {
  var rec = storeRegister(args);
  return { RESPONSE: { APPLIED: true, ID: rec.id, TYPE: rec.type, KINF: rec.kind, FIT: rec.fit, FITAXIS: rec.fitaxis } };
}

function OBEHANDLER_UPDATE(env, args) {
  var existing = OBJSTATE.get(String(args.id));
  if (!existing) return { RESPONSE: { APPLIED: false, ERROR: 'not found' } };
  if (args.FIT) existing.fit = args.FIT;
  if (args.FITAXIS) existing.fitaxis = args.fitAxis;
  return { RESPONSE: { APPLIED: true, UPDATED: true } };
}

function OBEHANDLER_QUERY(env, args) {
  var id = String(args.ID);
  var rec = OBJSTORE.records[id] || null;
  if (!rec) return { RESPONSE: { FOUND: false, ID: id } };
  return { RESPONSE: { FOUND: true, RECORD: rec } };
}

function OBEHANDLER_DROP(env, args) {
  var result = storeDetach(String(args.ID));
  return { RESPONSE: { APPLIED: result.detached, ID: result.id } };
}

function OBEHANDLER_WALK(env, args) {
  var roots = [];
  Object.keys(OBJSTORE.records).forEach(function (id) {
    var r = OBJSTORE.records[id];
    if (!r.parent && !OBJSTORE.containerOf[r.id]) roots.push(r.id);
  });
  function walkNode(rid, depth, acc) {
    var r = OBJSTORE.records[rid];
    if (!r) return acc;
    var node = { ID: r.id, TYPE: r.type, DEPTH: depth, CHILDREN: r.children.slice() };
    var childrenNodes = r.children.reduce(function (cacc, cid) { return walkNode(cid, depth + 1, cacc); }, []);
    return acc.concat([node]).concat(childrenNodes);
  }
  var nodes = roots.reduce(function (acc, rid) { return walkNode(rid, 0, acc); }, []);
  return { RESPONSE: { ROOTS: roots, NODES: nodes, COUNT: nodes.length } };
}

// ── Registration & Bootstrap ─────────────────────────────────────────

var OBEBEHAVIOR;

function OBE_ACTOR_REGISTER() {
  OBECREATETYPE = messagetype('OBECREATE', {
    ID: stringtype(), KIND: optionaltype(stringtype()), TAG: optionaltype(stringtype()),
    POLICY: optionaltype(anytype()), MOVABLE: optionaltype(booleantype()),
    FIT: optionaltype(stringtype()), FITAXIS: optionaltype(stringtype()), AXIS: optionaltype(stringtype()),
    PARENT: optionaltype(stringtype()), PLACE: optionaltype(objecttype()),
    STYLE: optionaltype(objecttype()), REF: optionaltype(anytype()), META: optionaltype(objecttype())
  });

  OBEUPDATETYPE = messagetype('OBEUPDATE', {
    ID: stringtype(), FIT: optionaltype(stringtype()), FITAXIS: optionaltype(stringtype())
  });

  OBEQUERYTYPE = messagetype('OBEQUERY', { ID: stringtype() });
  OBEDROPTYPE = messagetype('OBEDROP', { ID: stringtype() });
  OBEWALKTYPE = messagetype('OBEWALK', {});

  REGISTERACTORMESSAGE('OBJECTBEHAVIOR', OBECREATETYPE, OBEHANDLER_CREATE);
  REGISTERACTORMESSAGE('OBJECTBEHAVIOR', OBEUPDATETYPE, OBEHANDLER_UPDATE);
  REGISTERACTORMESSAGE('OBJECTBEHAVIOR', OBEQUERYTYPE, OBEHANDLER_QUERY);
  REGISTERACTORMESSAGE('OBJECTBEHAVIOR', OBEDROPTYPE, OBEHANDLER_DROP);
  REGISTERACTORMESSAGE('OBJECTBEHAVIOR', OBEWALKTYPE, OBEHANDLER_WALK);

  OBEBEHAVIOR = makebehaviour('OBJECTBEHAVIOR');
  REGISTERDISPATCH('OBJECTBEHAVIOR', OBEBEHAVIOR);
  REGISTERACTORSTATE('OBJECTBEHAVIOR', {});
}

function START_OBJECT_BEHAVIOR(options) {
  OBE_ACTOR_REGISTER();
  return { GETSTATE: function () { return OBJSTATE.list(); }, DISPATCH: function (msg) { return dispatchToActor('OBJECTBEHAVIOR', OBEBEHAVIOR, msg); } };
}
