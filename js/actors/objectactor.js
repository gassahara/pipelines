// ── Unified Geometry + Layout Actor ───────────────────────────────
// Replaces BOARD / CARD / ELEMENT split with single OBJECT record model.
// Every entity carries an ENFORCER property extracted from its POLICY;
// messages pass the full object to GEOMETRYHANDLER → LAYOUTHANDLER →
// RENDERACTOR for atomic commit.  No data-* attributes, no DOM refs
// as state channels — only messages carrying opaque values.

var OBECTYPES = Object.freeze({ BOARD: 'BOARD', CARD: 'CARD', TEXT: 'TEXT' });
var OBEKINDSOFS = Object.freeze({ board: 'BOARD', modal: 'BOARD', card: 'CARD', text: 'TEXT', title: 'TEXT', button: 'TEXT', label: 'TEXT', input: 'TEXT' });
var OBJFITMODES = Object.freeze(['fixed', 'autofit', 'refit']);
var OBJFITAXES = Object.freeze(['horizontal', 'vertical', 'both']);

/* Pure helpers — no mutation */

function objcopyKeys(src, dst) { Object.keys(src || {}).forEach(function (k) { dst[k] = src[k]; }); return dst; }

function objfreezeRec(val) { if (!val || typeof val !== 'object') return val; var out = {}; Object.keys(val).forEach(function (k) { out[k] = Array.isArray(val[k]) ? Object.freeze(val[k].map(objFreezeRec)) : (val[k] && typeof val[k] === 'object' && !Array.isArray(val[k])) ? objFreezeRec(val[k]) : val[k]; }); return Object.freeze(out); }

function objnormalizeBox(box) { if (!box || typeof box !== 'object') return null; return Object.freeze({ MODE: (box.MODE === 'placed' || box.MODE === 'flow') ? box.MODE : ((box.X != null || box.Y != null) ? 'placed' : 'flow'), X: box.X !== undefined ? box.X : null, Y: box.Y !== undefined ? box.Y : null, WIDTH: box.WIDTH !== undefined ? box.WIDTH : null, HEIGHT: box.HEIGHT !== undefined ? box.HEIGHT : null }); }

/* Immutable store snapshots via frozen copies */

var _objStore = { records: Object.freeze({}), containerOf: Object.freeze({}) };

function objCommitRegister(spec) {
  var id = String(spec.ID);
  var prior = _objStore.records[id] || null;
  var kindRaw = spec.KIND || '';
  var kind = OBEKINDSOFS[kindRaw] || kindRaw.toLowerCase();
  var tag = (spec.TAG && String(spec.TAG).length > 0) ? spec.TAG.toLowerCase() : (prior ? prior.tag : 'div');
  var typeVal = OBEKINDSOFS[kind] || OBECTYPES.TEXT;

  var movableDef = (typeVal === OBECTYPES.BOARD) ? false : true;
  var movFlag = (typeof spec.MOVABLE === 'boolean') ? spec.MOVABLE : (prior ? prior.movable : movableDef);
  var fitVal = (spec.FIT && OBJFITMODES.indexOf(spec.FIT) !== -1) ? spec.FIT : (prior ? prior.fit : 'autofit');
  var fitAx = (spec.FITAXIS && OBJFITAXES.indexOf(spec.FITAXIS) !== -1) ? spec.FITAXIS : (prior ? prior.fitaxis : 'both');
  var originVal = (spec.ORIGIN) ? objnormalizeBox(spec.ORIGIN) : null;
  var geoVal = (spec.GEOMETRY) ? objnormalizeBox(spec.GEOMETRY) : originVal;
  var childList = (typeVal === OBECTYPES.BOARD || typeVal === OBECTYPES.CARD) ?
    (Array.isArray(spec.CHILDREN) ? spec.CHILDREN.map(String) : (prior ? prior.children.slice() : [])) : [];

  var rec = Object.freeze({ ID: id, KIND: kind, TYPE: typeVal, TAG: tag, MOVABLE: movFlag, POLICY: spec.POLICY ? objfreezeRec(spec.POLICY) : null, FIT: fitVal, FITAXIS: fitAx, ORIGIN: originVal, GEOMETRY: geoVal, CHILDREN: childList, REF: spec.REF || null, META: {} });

  var nrecs = {};
  objcopyKeys(_objStore.records, nrecs);
  nrecs[id] = rec;
  var ncont = _objStore.containerOf;
  if (typeVal === OBECTYPES.BOARD || typeVal === OBECTYPES.CARD) {
    childList.forEach(function (cid) {
      if (cid === id) return;
      var nc = {};
      objcopyKeys(ncont, nc);
      nc[cid] = id;
      ncont = nc;
    });
  }
  _objStore = { records: Object.freeze(nrecs), containerOf: Object.freeze(ncont) };
  return rec;
}

function objCommitDetach(id) {
  var had = !!_objStore.records[id];
  var nrecs = {};
  objcopyKeys(_objStore.records, nrecs);
  delete nrecs[id];
  var prevOwner = _objStore.containerOf[id];
  var ncont = {};
  objcopyKeys(_objStore.containerOf, ncont);
  delete ncont[id];
  if (prevOwner && nrecs[prevOwner]) {
    var pRec = nrecs[prevOwner];
    nrecs[prevOwner] = Object.freeze(Object.assign({}, pRec, { children: pRec.children.filter(function (c) { return c !== id; }) }));
  }
  _objStore = { records: Object.freeze(nrecs), containerOf: Object.freeze(ncont) };
  return { DETACHED: had, ID: id };
}

var OBJSTATE = Object.freeze({ register: objCommitRegister, detach: objCommitDetach, list: function () { return Object.values(_objStore.records); }, reset: function () { _objStore = { records: Object.freeze({}), containerOf: Object.freeze({}); } } });

/* ── Message Types ─────────────────────────────────────────────── */

var OBECREATETYPE; var OBEUPDATETYPE; var OBEQUERYTYPE; var OBEDROPTYPE; var OBEWALKTYPE;

/* ── GEOMETRYHANDLER ───────────────────────────────────────────── */
/* Resolves dimensions against enforcer constraints                  */
/* span/clamp/growcap bounds.  Pure function — no side effects.     */

function GEOMETRYHANDLER(enforcer, currentBox, parentWidth, parentHeight) {
  if (!enforcer) enforcer = {};
  var clMinW = enforcer.CLAMP_MIN_WIDTH || 1;
  var clMaxW = enforcer.CLAMP_MAX_WIDTH || Infinity;
  var clGrcap = enforcer.GROWCAP || 0;
  var x = (currentBox.x != null) ? Number(currentBox.x) : null;
  var y = (currentBox.y != null) ? Number(currentBox.y) : null;
  var w = (currentBox.width != null) ? Number(currentBox.width) : null;
  var h = (currentBox.height != null) ? Number(currentBox.height) : null;

  // Width clamping pipeline
  if (w !== null) {
    var spanPct = enforcer.SPAN_PCT;
    if (typeof spanPct === 'number' && spanPct > 0 && spanPct < 100 && parentWidth > 0) {
      var sLimit = Math.round(parentWidth * spanPct / 100);
      if (w > sLimit) w = sLimit;
    }
    var capV = enforcer.CAP;
    if (typeof capV === 'number' && capV > 0 && w > capV) w = capV;
    if (clGrcap > 0 && parentWidth > 0 && w > Math.round(parentWidth * clGrcap)) w = Math.round(parentWidth * clGrcap);
    if (w < clMinW) w = clMinW;
    w = Math.round(w);
  }
  // Height clamping
  if (h !== null) {
    if (clGrcap > 0 && parentHeight > 0 && h > Math.round(parentHeight * clGrcap)) h = Math.round(parentHeight * clGrcap);
    if (h < clMinW) h = clMinW;
    h = Math.round(h);
  }
  return Object.freeze({ MODE: currentBox.mode || 'flow', X: x, Y: y, WIDTH: w, HEIGHT: h });
}

/* ── LAYOUTHANDLER ─────────────────────────────────────────────── */
/* Sibling negotiation: checks intersection, decides push direction */

function LAYOUTHANDLER(siblings, options) {
  var plan = [];
  var gap = (options && typeof options.gap === 'number') ? options.gap : 8;
  siblings.forEach(function (sib) {
    if (!sib || !sib.id) return;
    var sx = Number(sib.x || 0);
    var sy = Number(sib.y || 0);
    var sw = Number(sib.w || 0);
    var sh = Number(sib.h || 0);
    if (sx + sw + gap <= 0) return;

    var selfFit = options.selfFit || 'autofit';
    var selfX = Number(options.selfX || 0);
    var selfY = Number(options.selfY || 0);
    var selfW = Number(options.selfW || 0);
    var selfH = Number(options.selfH || 0);

    // Overlap check
    var overlapX = Math.min(sx + sw + gap, selfX + selfW + gap) - Math.max(sx, selfX);
    var overlapY = Math.min(sy + sh + gap, selfY + selfH + gap) - Math.max(sy, selfY);
    if (overlapX <= 0 || overlapY <= 0) return; // no intersection

    // Both fixed → conflict
    if (sib.fit === 'fixed' && selfFit === 'fixed') {
      plan.push({ ID: self.id, REASON: 'both-fixed-conflict' });
      return;
    }
    // Left autofit, right fixed → wrap below
    if (selfFit === 'autofit' && sib.fit === 'fixed') {
      plan.push({ ID: self.id, Y: sy + sh + gap, REASON: 'wrap-below-fixed-sib' });
      return;
    }
    // Left fixed, right adapts → anchor stays
    if (selfFit === 'fixed' && sib.fit === 'autofit') {
      if (sx < selfX + selfW + gap) {
        plan.push({ ID: sib.id, Y: selfY + selfH + gap, REASON: 'fix-anchor-stays' });
      }
      return;
    }
    // Both autofit → height alignment + possible wrap
    if (selfFit === 'autofit' && sib.fit === 'autofit') {
      var tallerH = Math.max(selfH, sh);
      if (selfH < tallerH) plan.push({ ID: self.id, HEIGHT: tallerH, REASON: 'height-align-autofit-sib' });
      if (sh < tallerH) plan.push({ ID: sib.id, HEIGHT: tallerH, REASON: 'height-align-autofit-self' });
      var combinedW = selfW + sw;
      if (combinedW > (options.parentWidth || 800) - 16 && selfH <= sh) {
        plan.push({ ID: self.id, Y: sy + sh + gap, REASON: 'overflow-wrap-below' });
      } else if (combinedW > (options.parentWidth || 800) - 16 && selfH > sh) {
        plan.push({ ID: sib.id, Y: selfY + selfH + gap, REASON: 'overflow-wrap-below' });
      }
    }
  });
  return plan;
}

/* ── Handler Implementations ───────────────────────────────────── */

function obeHandlerCreate(env, args) {
  var rec = OBJSTATE.register(args);
  var resolvedGeo = GEOMETRYHANDLER(rec.policy, {
    mode: (rec.origin && rec.origin.x != null) ? 'placed' : 'flow',
    x: rec.origin && rec.origin.x,
    y: rec.origin && rec.origin.y,
    width: rec.origin && rec.origin.width,
    height: rec.origin && rec.origin.height
  });
  return { RESPONSE: { APPLIED: true, ID: rec.id, TYPE: rec.type, KINF: rec.kind, FIT: rec.fit, FITAXIS: rec.fitaxis, GEOMETRY: resolvedGeo } };
}

function obeHandlerQuery(env, args) {
  var id = String(args.ID);
  var rec = OBJSTORE.records[id] || null;
  if (!rec) return { RESPONSE: { FOUND: false, ID: id } };
  return { RESPONSE: { FOUND: true, RECORD: rec } };
}

function obeHandlerDrop(env, args) {
  var res = objCommitDetach(String(args.ID));
  return { RESPONSE: { APPLIED: res.detached, ID: res.id } };
}

function obeHandlerWalk(env, args) {
  var roots = Object.keys(OBJSTORE.records).filter(function (rid) { return !_objStore.containerOf[rid]; });
  function walkNode(rid, depth, acc) {
    var r = _objStore.records[rid];
    if (!r) return acc;
    var node = { ID: r.id, TYPE: r.type, DEPTH: depth, CHILDREN: r.children.slice() };
    var cNodes = r.children.reduce(function (cacc, cid) { return walkNode(cid, depth + 1, cacc); }, []);
    return acc.concat([node]).concat(cNodes);
  }
  var nodes = roots.reduce(function (acc, rid) { return walkNode(rid, 0, acc); }, []);
  return { RESPONSE: { ROOTS: roots, NODES: nodes, COUNT: nodes.length } };
}

/* ── Registration & Bootstrap ───────────────────────────────────── */

var OBEBEHAVIOR;

function OBJ_ACTOR_REGISTER() {
  OBECREATETYPE = messagetype('OBECREATE', {
    ID: stringtype(), MARKUP: optionalType(stringtype()), TAG: optionalType(stringtype()),
    KIND: optionalType(stringtype()), POLICY: optionalType(anyType()), MOVABLE: optionalType(booltype()),
    FIT: optionalType(stringtype()), FITAXIS: optionalType(stringtype()), AXIS: optionalType(stringtype()),
    PARENT: optionalType(stringtype()), PLACE: optionalType(objecttype()), STYLE: optionalType(objecttype()),
    REF: optionalType(anyType()), META: optionalType(objecttype())
  });

  OBEUPDATETYPE = messagetype('OBEUPDATE', { ID: stringtype(), FIT: optionalType(stringtype()), FITAXIS: optionalType(stringtype()) });
  OBEQUERYTYPE = messagetype('OBEQUERY', { ID: stringtype() });
  OBEDROPTYPE = messagetype('OBEDROP', { ID: stringtype() });
  OBEWALKTYPE = messagetype('OBEWALK', {});

  REGISTERACTORMESSAGE('OBJECTACTOR', OBECREATETYPE, obeHandlerCreate);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEUPDATETYPE, function (env, args) { return { RESPONSE: { APPLIED: true } }; });
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEQUERYTYPE, obeHandlerQuery);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEDROPTYPE, obeHandlerDrop);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEWALKTYPE, obeHandlerWalk);

  OBEBEHAVIOR = makeBehaviour('OBJECTACTOR');
  REGISTERDISPATCH('OBJECTACTOR', OBEBEHAVIOR);
  REGISTERACTORSTATE('OBJECTACTOR', {});
}

function startObjectActor(options) {
  OBJ_ACTOR_REGISTER();
  return { GETSTATE: function () { return OBJSTATE.list(); }, DISPATCH: function (msg) { return dispatchToActor('OBJECTACTOR', OBEBEHAVIOR, msg); } };
}
