cat <<'EOF' > /mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines/js/actors/objectactor.js
var OBJECTTYPES = Object.freeze({ BOARD: 'BOARD', CARD: 'CARD', TEXT: 'TEXT' });
var OBJECTKINDS = Object.freeze({ board: 'BOARD', modal: 'BOARD', card: 'CARD', text: 'TEXT', title: 'TEXT', button: 'TEXT', label: 'TEXT', input: 'TEXT', select: 'TEXT', animation: 'TEXT', writer: 'TEXT' });
var OBJECTFITMODES = Object.freeze(['fixed', 'autofit', 'refit']);
var OBJECTFITAXES = Object.freeze(['horizontal', 'vertical', 'both']);
var OBJECTCONTAINERKINDS = Object.freeze({ board: true, modal: true, card: true });

function objectcopykeys(src, dst) { Object.keys(src || {}).forEach(function (k) { dst[k] = src[k]; }); return dst; }

function objectfreezevalue(val) {
  if (val === null || val === undefined || typeof val !== 'object') return val;
  if (Array.isArray(val)) return Object.freeze(val.map(objectfreezevalue));
  return Object.freeze(Object.keys(val).reduce(function (acc, key) { acc[key] = objectfreezevalue(val[key]); return acc; }, {}));
}

function objectnumber(value, fallback) {
  var n = Number(value);
  return (typeof n === 'number' && isFinite(n)) ? n : fallback;
}

function OBJECTTRIMTEXT(text) {
  function trimleft(s, i) {
    if (i >= s.length) return '';
    var c = s.charAt(i);
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') return trimleft(s, i + 1);
    return s.slice(i);
  }
  function trimright(s, i) {
    if (i <= 0) return '';
    var c = s.charAt(i - 1);
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') return trimright(s, i - 1);
    return s.slice(0, i);
  }
  var left = trimleft(String(text || ''), 0);
  return trimright(left, left.length);
}

function OBJECTSCANDIGITS(text, index, seenpoint, seendigit) {
  if (index >= text.length) return { END: index, VALID: seendigit };
  var ch = text.charAt(index);
  if (ch >= '0' && ch <= '9') return OBJECTSCANDIGITS(text, index + 1, seenpoint, true);
  if (ch === '.' && seenpoint === false) return OBJECTSCANDIGITS(text, index + 1, true, seendigit);
  return { END: index, VALID: seendigit };
}

function objectboxvalue(value) {
  var dim = objectdimension(value);
  if (dim === null) return null;
  return dim.UNIT === '%' ? String(dim.AMOUNT) + '%' : dim.AMOUNT;
}

function objectdimension(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'object') {
    var rawamt = (value.AMOUNT !== undefined) ? value.AMOUNT : value.value;
    var rawunit = (value.UNIT !== undefined) ? value.UNIT : value.unit;
    var amount = objectnumber(rawamt, null);
    if (amount === null) return null;
    var unit = (typeof rawunit === 'string' && rawunit.length > 0) ? rawunit : 'px';
    return Object.freeze({ AMOUNT: amount, UNIT: unit });
  }
  if (typeof value === 'number') return isFinite(value) ? Object.freeze({ AMOUNT: value, UNIT: 'px' }) : null;
  var text = OBJECTTRIMTEXT(String(value));
  if (text.length === 0) return null;
  var head = text.charAt(0);
  var start = (head === '+' || head === '-') ? 1 : 0;
  var scan = OBJECTSCANDIGITS(text, start, false, false);
  if (scan.VALID !== true) return null;
  var parsed = Number(text.slice(0, scan.END));
  if (!isFinite(parsed)) return null;
  var tailunit = OBJECTTRIMTEXT(text.slice(scan.END));
  return Object.freeze({ AMOUNT: parsed, UNIT: tailunit.length > 0 ? tailunit : 'px' });
}

function objectplainvalue(value) {
  var dim = objectdimension(value);
  if (dim === null) return null;
  return dim.UNIT === '%' ? dim.AMOUNT + '%' : dim.AMOUNT;
}

function objectplainbox(box) {
  if (!box || typeof box !== 'object') return null;
  return Object.freeze({
    MODE: box.MODE || 'flow',
    X: objectplainvalue(box.X), Y: objectplainvalue(box.Y),
    WIDTH: objectplainvalue(box.WIDTH), HEIGHT: objectplainvalue(box.HEIGHT)
  });
}

function objectresolvevalue(value, span) {
  var dim = objectdimension(value);
  if (dim === null) return null;
  if (dim.UNIT === '%') {
    var spannum = objectnumber(objectdimension(span) && objectdimension(span).UNIT === 'px' ? objectdimension(span).AMOUNT : span, 0);
    return spannum > 0 ? Math.round(dim.AMOUNT * spannum / 100) : null;
  }
  return dim.AMOUNT;
}

var OBJECTDEBUGSTATE = { level: 3 };

function objectdebuglevel() {
  var level = (typeof resolvelevel === 'function') ? resolvelevel(OBJECTDEBUGSTATE.level) : null;
  var best = (level === null) ? 3 : level;
  if (typeof GETACTORSTATE === 'function' && typeof resolvelevel === 'function') {
    var wm = GETACTORSTATE('WORLDMAPACTOR') || {};
    var wmlevel = resolvelevel(wm.VERBOSITY !== undefined ? wm.VERBOSITY : (wm.verbosity !== undefined ? wm.verbosity : wm.level));
    if (wmlevel !== null && wmlevel > best) best = wmlevel;
  }
  return best;
}

function objectdebugoverride(override) {
  if (!override || typeof logdebug !== 'function') return;
  if (objectdebuglevel() < 4) return;
  logdebug({ level: 4 }, '[OBJECTACTOR]', 'override ' + override.ID + ' ' + override.PROPERTY + ' requested=' + override.REQUESTED + ' applied=' + override.APPLIED + ' reason=' + override.REASON);
}

function objectclampreason(property, applied, enforcer, box, parentwidth, parentheight) {
  var e = enforcer || {};
  var place = objectplacementfor(e, (box && box.TAG) || 'div');
  if (property === 'WIDTH') {
    if (typeof place.span === 'number' && place.span > 0 && place.span < 100 && parentwidth > 0 && applied >= Math.round(parentwidth * place.span / 100)) return 'span-clamped';
    if (typeof place.cap === 'number' && place.cap > 0 && applied >= place.cap) return 'cap-clamped';
    if (e.GROWCAP > 0 && e.OVERFLOW === 'clamp' && parentwidth > 0 && applied >= Math.round(parentwidth * e.GROWCAP)) return 'growcap-clamped';
    return 'width-clamped';
  }
  if (property === 'HEIGHT') {
    if (e.GROWCAP > 0 && e.OVERFLOW === 'clamp' && parentheight > 0 && applied >= Math.round(parentheight * e.GROWCAP)) return 'growcap-clamped';
    return 'height-clamped';
  }
  if (property === 'X' || property === 'Y') {
    var margin = (typeof place.margin === 'number' && place.margin > 0) ? place.margin : 0;
    if (margin > 0 && applied <= margin) return 'margin-clamped';
    return 'bounds-clamped';
  }
  return 'clamped';
}

function objectboxoverrides(id, enforcer, requestedbox, resolvedbox, parentwidth, parentheight) {
  if (!resolvedbox) return [];
  var pairs = [['X', parentwidth], ['Y', parentheight], ['WIDTH', parentwidth], ['HEIGHT', parentheight]];
  return pairs.reduce(function (acc, pair) {
    var property = pair[0];
    var span = pair[1];
    var requested = objectresolvevalue(requestedbox && requestedbox[property], span);
    var applied = objectresolvevalue(resolvedbox[property], span);
    if (requested === null || applied === null || applied === undefined || requested === applied) return acc;
    var override = Object.freeze({
      ID: String(id), PROPERTY: property, REQUESTED: requested, APPLIED: applied,
      REASON: objectclampreason(property, applied, enforcer, requestedbox, parentwidth, parentheight)
    });
    objectdebugoverride(override);
    return acc.concat([override]);
  }, []);
}

function objectnormalizebox(box) {
  if (!box || typeof box !== 'object') return null;
  var x = (box.X !== undefined) ? box.X : box.x;
  var y = (box.Y !== undefined) ? box.Y : box.y;
  var w = (box.WIDTH !== undefined) ? box.WIDTH : box.width;
  var h = (box.HEIGHT !== undefined) ? box.HEIGHT : box.height;
  var mode = (box.MODE === 'placed' || box.MODE === 'flow') ? box.MODE : ((x != null || y != null) ? 'placed' : 'flow');
  return Object.freeze({
    MODE: mode,
    X: objectdimension(x),
    Y: objectdimension(y),
    WIDTH: objectdimension(w),
    HEIGHT: objectdimension(h)
  });
}

function objectenforcerof(policy) {
  var p = (policy && typeof policy === 'object') ? policy : {};
  var bounds = (p.bounds && typeof p.bounds === 'object') ? p.bounds : {};
  var fit = (p.fit && typeof p.fit === 'object') ? p.fit : {};
  var arrange = (p.arrange && typeof p.arrange === 'object') ? p.arrange : {};
  var place = (p.placement && Array.isArray(p.placement.rules)) ? p.placement.rules : [];
  return Object.freeze({
    OVERLAP: (bounds.overlap === 'ban') ? 'ban' : 'allow',
    OVERFLOW: (bounds.overflow === 'clamp') ? 'clamp' : 'allow',
    GROWCAP: (typeof bounds.growcap === 'number' && bounds.growcap > 0) ? bounds.growcap : 0,
    GAP: (typeof arrange.gap === 'number' && arrange.gap > 0) ? arrange.gap : 16,
    REFLOWGAP: (typeof fit.reflowgap === 'number' && fit.reflowgap >= 0) ? fit.reflowgap : 8,
    BESIDE: (fit.beside === 'reflow' || fit.beside === 'shrink') ? fit.beside : 'adaptive',
    PUSH: (fit.push === 'flow') ? 'flow' : 'siblings',
    ALLOWSHRINK: fit.allowShrink !== false,
    CLAMPVIEWPORT: fit.clampviewport !== false,
    RULES: Object.freeze(place.map(function (r) { return objectfreezevalue(r); }))
  });
}

function objectplacementfor(enforcer, tag) {
  var rules = (enforcer && enforcer.RULES) || [];
  var picked = rules.reduce(function (acc, r) {
    if (acc.EXACT !== null) return acc;
    if (r && r.tag === tag) return { EXACT: r, WILD: acc.WILD };
    if (r && r.tag === '*' && acc.WILD === null) return { EXACT: null, WILD: r };
    return acc;
  }, { EXACT: null, WILD: null });
  return picked.EXACT || picked.WILD || {};
}

// ── Immutable OBJECTSTORE + VERSIONMAP + MEMOMAP (convergence) ──────
var OBJECTSTORE = { records: Object.freeze({}), containerOf: Object.freeze({}) };
var OBJECTVERSIONMAP = Object.freeze({});
var OBJECTMEMOMAP = Object.freeze({});

function OBJECTENFORCERSIG(enforcer) {
  var e = enforcer || {};
  return String(e.OVERLAP || 'allow') + '|' + String(e.OVERFLOW || 'allow') + '|' +
    String(e.GROWCAP || 0) + '|' + String(e.GAP || 16) + '|' +
    String(e.REFLOWGAP || 8) + '|' + String(e.BESIDE || 'adaptive') + '|' +
    String(e.PUSH || 'siblings') + '|' + (e.ALLOWSHRINK === false ? '0' : '1') + '|' +
    (e.CLAMPVIEWPORT === false ? '0' : '1');
}

function OBJECTVERSIONOF(id) {
  var key = String(id);
  return Object.prototype.hasOwnProperty.call(OBJECTVERSIONMAP, key) ? OBJECTVERSIONMAP[key] : 0;
}

function OBJECTBUMPVERSIONREC(id, guard) {
  if (!id || guard <= 0) return;
  var key = String(id);
  var nextver = {};
  objectcopykeys(OBJECTVERSIONMAP, nextver);
  nextver[key] = OBJECTVERSIONOF(key) + 1;
  OBJECTVERSIONMAP = Object.freeze(nextver);
  var nextmemo = Object.keys(OBJECTMEMOMAP).reduce(function (acc, mkey) {
    if (mkey.indexOf(key + '|') !== 0) acc[mkey] = OBJECTMEMOMAP[mkey];
    return acc;
  }, {});
  OBJECTMEMOMAP = Object.freeze(nextmemo);
  var parent = OBJECTSTATE.containerOf(key);
  if (parent && parent !== key) OBJECTBUMPVERSIONREC(parent, guard - 1);
}

function OBJECTMEMOKEY(id, fit, axis, parentWidth, parentHeight, enforcer, version) {
  return String(id) + '|' + String(fit || 'fixed') + '|' + String(axis || 'both') + '|' +
    String(Math.round(parentWidth || 0)) + 'x' + String(Math.round(parentHeight || 0)) + '|' +
    OBJECTENFORCERSIG(enforcer) + '|v' + String(version || 0);
}

function OBJECTMEMOFETCH(key) {
  return Object.prototype.hasOwnProperty.call(OBJECTMEMOMAP, key) ? OBJECTMEMOMAP[key] : null;
}

function OBJECTMEMOSTORE(key, value) {
  var next = {};
  objectcopykeys(OBJECTMEMOMAP, next);
  next[key] = objectfreezevalue(value);
  OBJECTMEMOMAP = Object.freeze(next);
  return next[key];
}

// ── Compiled per-object DRAW & INSERTINTO factories (pure message dispatch, no this, no document.) ──
function OBJECTCOMPILEDRAW(id, kind) {
  var targetid = String(id);
  var targetkind = String(kind || 'element');
  return function drawobject(box, extra) {
    var payload = {
      ID: targetid,
      KIND: targetkind,
      BOX: box || null,
      EXTRA: extra || null
    };
    return sendandawait('RENDERACTOR', 'COMMITPLAN', {
      PLAN: [Object.freeze({
        ID: targetid,
        KIND: targetkind,
        MODE: (box && (box.mode || box.MODE)) || 'flow',
        X: box ? (box.x !== undefined ? box.x : box.X) : null,
        Y: box ? (box.y !== undefined ? box.y : box.Y) : null,
        WIDTH: box ? (box.width !== undefined ? box.width : box.WIDTH) : null,
        HEIGHT: box ? (box.height !== undefined ? box.height : box.HEIGHT) : null,
        Z: box ? (box.z !== undefined ? box.z : box.Z) : null,
        EXTRA: payload.EXTRA
      })]
    }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
  };
}

function OBJECTCOMPILEINSERTINTO(id, kind) {
  var targetid = String(id);
  var targetkind = String(kind || 'element');
  if (OBJECTCONTAINERKINDS[targetkind] !== true) return null;
  return function insertintoobject(children) {
    var list = Array.isArray(children) ? children : (children ? [children] : []);
    var entries = list.map(function (obj) {
      return {
        ELEMENT: obj && obj.element ? obj.element : null,
        ID: String((obj && obj.id) || ''),
        KIND: (obj && obj.kind) || 'element',
        PLACE: (obj && obj.place) ? objectfreezevalue(obj.place) : {},
        MOVABLE: !!(obj && obj.movable === true),
        POLICY: (obj && obj.policy) || null,
        ORIGIN: (obj && obj.origin) || null,
        GEOMETRY: (obj && obj.geometry) || null,
        FIT: (obj && obj.fit) || (obj && obj.kind === 'card' ? 'autofit' : 'fixed'),
        FITAXIS: (obj && obj.fitaxis) || 'both',
        OPEN: (obj && obj.kind === 'modal') ? obj.open : undefined,
        OVERLAP: (obj && obj.overlap === 1) ? 1 : 0,
        RUN: (obj && obj.kind === 'animation' && obj.motion && obj.autostart !== false)
          ? { motion: { ast: obj.motion.ast, kind: obj.motion.kind }, interval: obj.motion.interval, timeout: obj.motion.timeout, dwell: obj.motion.dwell }
          : null
      };
    });
    return sendandawait('RENDERACTOR', 'ELEMENTINSERT', {
      TARGET: targetid,
      TARGETID: targetid,
      TARGETKIND: targetkind,
      ELEMENTS: entries
    }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
  };
}

function objectcommitregister(spec) {
  var id = String(spec.ID);
  var prior = Object.prototype.hasOwnProperty.call(OBJECTSTORE.records, id) ? OBJECTSTORE.records[id] : null;
  var kindRaw = (typeof spec.KIND === 'string' && spec.KIND.length > 0) ? spec.KIND : (spec.TYPE || (prior ? prior.KIND : 'text'));
  var kind = Object.prototype.hasOwnProperty.call(OBJECTKINDS, kindRaw.toLowerCase()) ? kindRaw.toLowerCase() : kindRaw;
  var type = Object.prototype.hasOwnProperty.call(OBJECTKINDS, kind) ? OBJECTKINDS[kind] : OBJECTTYPES.TEXT;
  var tag = (typeof spec.TAG === 'string' && spec.TAG.length > 0) ? spec.TAG.toLowerCase() : (prior ? prior.TAG : 'div');
  var movableDef = (type === OBJECTTYPES.BOARD) ? false : true;
  var movable = (typeof spec.MOVABLE === 'boolean') ? spec.MOVABLE : (prior ? prior.MOVABLE : movableDef);
  var defaultFit = (type === OBJECTTYPES.CARD) ? 'autofit' : 'fixed';
  var fit = (typeof spec.FIT === 'string' && OBJECTFITMODES.indexOf(spec.FIT) !== -1) ? spec.FIT : (prior ? prior.FIT : defaultFit);
  var fitaxis = (typeof spec.FITAXIS === 'string' && OBJECTFITAXES.indexOf(spec.FITAXIS) !== -1) ? spec.FITAXIS
    : ((typeof spec.AXIS === 'string' && OBJECTFITAXES.indexOf(spec.AXIS) !== -1) ? spec.AXIS : (prior ? prior.FITAXIS : 'both'));
  var origin = (prior && prior.ORIGIN) ? prior.ORIGIN : (objectnormalizebox(spec.ORIGIN !== undefined ? spec.ORIGIN : spec.PLACE) || null);
  var geometry = objectnormalizebox(spec.GEOMETRY) || origin;
  var dimensions = Object.freeze({
    WIDTH: (spec.DIMENSIONS && spec.DIMENSIONS.WIDTH !== undefined) ? objectdimension(spec.DIMENSIONS.WIDTH) : (origin ? origin.WIDTH : null),
    HEIGHT: (spec.DIMENSIONS && spec.DIMENSIONS.HEIGHT !== undefined) ? objectdimension(spec.DIMENSIONS.HEIGHT) : (origin ? origin.HEIGHT : null)
  });
  var policy = (spec.POLICY !== undefined && spec.POLICY !== null) ? objectfreezevalue(spec.POLICY) : (prior ? prior.POLICY : null);
  var enforcer = objectenforcerof(policy);
  var overlap = (spec.OVERLAP !== undefined) ? ((spec.OVERLAP === 1 || spec.OVERLAP === true || spec.OVERLAP === '1') ? 1 : 0) : (prior ? prior.OVERLAP : 0);
  var children = (type === OBJECTTYPES.BOARD || type === OBJECTTYPES.CARD)
    ? (Array.isArray(spec.CHILDREN) ? spec.CHILDREN.map(String) : (prior ? prior.CHILDREN.slice() : []))
    : [];

  var rec = Object.freeze({
    ID: id, KIND: kind, TYPE: type, TAG: tag, MOVABLE: movable, OVERLAP: overlap,
    POLICY: policy, ENFORCER: enforcer, FIT: fit, FITAXIS: fitaxis,
    ORIGIN: origin, GEOMETRY: geometry, DIMENSIONS: dimensions,
    CHILDREN: Object.freeze(children),
    REF: (spec.REF !== undefined) ? spec.REF : (prior ? prior.REF : null),
    META: Object.freeze({})
  });

  var nextRecords = {};
  objectcopykeys(OBJECTSTORE.records, nextRecords);
  nextRecords[id] = rec;
  var nextContainer = OBJECTSTORE.containerOf;
  if (type === OBJECTTYPES.BOARD || type === OBJECTTYPES.CARD) {
    children.forEach(function (cid) {
      if (cid === id) return;
      var nc = {};
      objectcopykeys(nextContainer, nc);
      nc[cid] = id;
      nextContainer = nc;
    });
  }
  OBJECTSTORE = { records: Object.freeze(nextRecords), containerOf: Object.freeze(nextContainer) };
  OBJECTBUMPVERSIONREC(id, 32);
  return rec;
}

function objectcommitattach(targetId, childIds) {
  var target = Object.prototype.hasOwnProperty.call(OBJECTSTORE.records, String(targetId)) ? OBJECTSTORE.records[String(targetId)] : null;
  if (!target) return { ERROR: 'unknown object: ' + String(targetId), CODE: 'OBJECTUNKNOWN', APPLIED: false };
  if (target.TYPE !== OBJECTTYPES.BOARD && target.TYPE !== OBJECTTYPES.CARD) {
    return { ERROR: 'object "' + String(targetId) + '" cannot hold children', CODE: 'OBJECTTYPE', APPLIED: false };
  }
  var nextRecords = {};
  objectcopykeys(OBJECTSTORE.records, nextRecords);
  var nextContainer = OBJECTSTORE.containerOf;
  var kids = target.CHILDREN.slice();
  (Array.isArray(childIds) ? childIds : []).forEach(function (raw) {
    var cid = String(raw);
    var nc = {};
    objectcopykeys(nextContainer, nc);
    nc[cid] = String(targetId);
    nextContainer = nc;
    if (kids.indexOf(cid) === -1) kids.push(cid);
  });
  nextRecords[String(targetId)] = Object.freeze({
    ID: target.ID, KIND: target.KIND, TYPE: target.TYPE, TAG: target.TAG, MOVABLE: target.MOVABLE, OVERLAP: target.OVERLAP,
    POLICY: target.POLICY, ENFORCER: target.ENFORCER, FIT: target.FIT, FITAXIS: target.FITAXIS,
    ORIGIN: target.ORIGIN, GEOMETRY: target.GEOMETRY, DIMENSIONS: target.DIMENSIONS, CHILDREN: Object.freeze(kids),
    REF: target.REF, META: target.META
  });
  OBJECTSTORE = { records: Object.freeze(nextRecords), containerOf: Object.freeze(nextContainer) };
  OBJECTBUMPVERSIONREC(String(targetId), 32);
  return { APPLIED: true, TARGETID: String(targetId), CHILDREN: Object.freeze(kids.slice()) };
}

function objectcommitdetach(id) {
  var key = String(id);
  var had = Object.prototype.hasOwnProperty.call(OBJECTSTORE.records, key);
  var prevOwner = Object.prototype.hasOwnProperty.call(OBJECTSTORE.containerOf, key) ? OBJECTSTORE.containerOf[key] : null;
  var nextRecords = {};
  objectcopykeys(OBJECTSTORE.records, nextRecords);
  delete nextRecords[key];
  var nextContainer = {};
  objectcopykeys(OBJECTSTORE.containerOf, nextContainer);
  delete nextContainer[key];
  if (prevOwner && nextRecords[prevOwner]) {
    var p = nextRecords[prevOwner];
    nextRecords[prevOwner] = Object.freeze({
      ID: p.ID, KIND: p.KIND, TYPE: p.TYPE, TAG: p.TAG, MOVABLE: p.MOVABLE, OVERLAP: p.OVERLAP,
      POLICY: p.POLICY, ENFORCER: p.ENFORCER, FIT: p.FIT, FITAXIS: p.FITAXIS,
      ORIGIN: p.ORIGIN, GEOMETRY: p.GEOMETRY, DIMENSIONS: p.DIMENSIONS,
      CHILDREN: Object.freeze(p.CHILDREN.filter(function (c) { return c !== key; })),
      REF: p.REF, META: p.META
    });
  }
  OBJECTSTORE = { records: Object.freeze(nextRecords), containerOf: Object.freeze(nextContainer) };
  if (prevOwner) OBJECTBUMPVERSIONREC(prevOwner, 32);
  return { APPLIED: had, ID: key };
}

function objectcommitprops(id, patch) {
  var key = String(id);
  var rec = Object.prototype.hasOwnProperty.call(OBJECTSTORE.records, key) ? OBJECTSTORE.records[key] : null;
  if (!rec) return null;
  var next = Object.freeze({
    ID: rec.ID, KIND: rec.KIND, TYPE: rec.TYPE, TAG: rec.TAG,
    MOVABLE: (patch.MOVABLE !== undefined) ? (patch.MOVABLE === true) : rec.MOVABLE,
    OVERLAP: (patch.OVERLAP !== undefined) ? ((patch.OVERLAP === 1 || patch.OVERLAP === true || patch.OVERLAP === '1') ? 1 : 0) : rec.OVERLAP,
    POLICY: (patch.POLICY !== undefined && patch.POLICY !== null) ? objectfreezevalue(patch.POLICY) : rec.POLICY,
    ENFORCER: (patch.POLICY !== undefined && patch.POLICY !== null) ? objectenforcerof(patch.POLICY) : rec.ENFORCER,
    FIT: (typeof patch.FIT === 'string' && OBJECTFITMODES.indexOf(patch.FIT) !== -1) ? patch.FIT : rec.FIT,
    FITAXIS: (typeof patch.FITAXIS === 'string' && OBJECTFITAXES.indexOf(patch.FITAXIS) !== -1) ? patch.FITAXIS : rec.FITAXIS,
    ORIGIN: rec.ORIGIN,
    GEOMETRY: (patch.GEOMETRY !== undefined) ? objectnormalizebox(patch.GEOMETRY) : rec.GEOMETRY,
    DIMENSIONS: rec.DIMENSIONS,
    CHILDREN: rec.CHILDREN, REF: rec.REF, META: rec.META
  });
  var nextRecords = {};
  objectcopykeys(OBJECTSTORE.records, nextRecords);
  nextRecords[key] = next;
  OBJECTSTORE = { records: Object.freeze(nextRecords), containerOf: OBJECTSTORE.containerOf };
  return next;
}

var OBJECTSTATE = Object.freeze({
  register: objectcommitregister,
  attach: objectcommitattach,
  detach: objectcommitdetach,
  props: objectcommitprops,
  get: function (id) {
    var key = String(id);
    return Object.prototype.hasOwnProperty.call(OBJECTSTORE.records, key) ? OBJECTSTORE.records[key] : null;
  },
  containerOf: function (id) {
    var key = String(id);
    return Object.prototype.hasOwnProperty.call(OBJECTSTORE.containerOf, key) ? OBJECTSTORE.containerOf[key] : null;
  },
  list: function () { return Object.keys(OBJECTSTORE.records).map(function (k) { return OBJECTSTORE.records[k]; }); },
  reset: function () {
    OBJECTSTORE = { records: Object.freeze({}), containerOf: Object.freeze({}) };
    OBJECTVERSIONMAP = Object.freeze({});
    OBJECTMEMOMAP = Object.freeze({});
  }
});

var GEOMETRYMAP = Object.freeze({});

function geometrymapwrite(id, box) {
  var next = {};
  objectcopykeys(GEOMETRYMAP, next);
  next[String(id)] = box;
  GEOMETRYMAP = Object.freeze(next);
  if (OBJECTSTATE.get(String(id))) OBJECTSTATE.props(String(id), { GEOMETRY: box });
  return box;
}

function geometrymapread(id) {
  var key = String(id);
  return Object.prototype.hasOwnProperty.call(GEOMETRYMAP, key) ? GEOMETRYMAP[key] : null;
}

var LAYOUTMAP = Object.freeze({});

function layoutmapwrite(containerId, children, gap) {
  var next = {};
  objectcopykeys(LAYOUTMAP, next);
  next[String(containerId)] = Object.freeze({ CHILDREN: Object.freeze((children || []).map(String)), GAP: (typeof gap === 'number' && gap >= 0) ? gap : 16 });
  LAYOUTMAP = Object.freeze(next);
  return LAYOUTMAP[String(containerId)];
}

function layoutmapread(containerId) {
  var key = String(containerId);
  return Object.prototype.hasOwnProperty.call(LAYOUTMAP, key) ? LAYOUTMAP[key] : null;
}

var OBJECTTEXTCONTEXT = (function () {
  var ctx = null;
  return function () {
    if (ctx === null && typeof document !== 'undefined' && typeof document.createElement === 'function') {
      var canvas = document.createElement('canvas');
      ctx = (typeof canvas.getContext === 'function') ? canvas.getContext('2d') : null;
    }
    return ctx;
  };
})();

function objectfontsize(fontsize, fallback) {
  var n = objectnumber(objectboxvalue(fontsize), 0);
  if (n > 0) return n;
  return (typeof fallback === 'number' && fallback > 0) ? fallback : 16;
}

function objectmeasuretext(text, font, letterspacing, maxwidth, lineheight, fontsize) {
  var source = String(text === null || text === undefined ? '' : text);
  var size = objectfontsize(fontsize, 16);
  var lineh = objectnumber(lineheight, size * 1.2);
  if (lineh <= 0) lineh = size * 1.2;
  var spacing = objectnumber(letterspacing, 0);
  var maxw = objectnumber(maxwidth, 0);
  var ctx = OBJECTTEXTCONTEXT();
  var width = 0;
  var lines = 1;
  if (source.length === 0) return Object.freeze({ WIDTH: 0, HEIGHT: lineh, LINES: 1 });

  if (ctx && typeof ctx.measureText === 'function') {
    ctx.font = String(font || (size + 'px sans-serif'));
    var words = source.split(' ');
    var widths = words.map(function (word) {
      return ctx.measureText(word).width + (word.length > 1 ? spacing * (word.length - 1) : 0);
    });
    var spacew = ctx.measureText(' ').width + spacing;
    var acc = widths.reduce(function (state, w) {
      var add = state.line === 0 ? w : w + spacew;
      if (maxw > 0 && state.line !== 0 && state.line + add > maxw) {
        return { line: w, widest: Math.max(state.widest, state.line), lines: state.lines + 1 };
      }
      return { line: state.line + add, widest: state.widest, lines: state.lines };
    }, { line: 0, widest: 0, lines: 1 });
    width = Math.max(acc.widest, acc.line);
    lines = acc.lines;
  } else {
    var perchar = size * 0.6 + spacing;
    var chars = source.length;
    if (maxw > 0) {
      var perline = Math.max(1, Math.floor(maxw / perchar));
      lines = Math.max(1, Math.ceil(chars / perline));
      width = Math.min(chars, perline) * perchar;
    } else {
      width = chars * perchar;
    }
  }
  return Object.freeze({ WIDTH: Math.ceil(width), HEIGHT: Math.ceil(lines * lineh), LINES: lines });
}

function objectstyleof(el, prop, fallback) {
  if (!el) return fallback;
  if (typeof getComputedStyle === 'function' && el.nodeType === 1) {
    try {
      var cs = getComputedStyle(el);
      if (cs && cs[prop] !== undefined && cs[prop] !== '') return cs[prop];
    } catch (ignored) { }
  }
  return (el.style && el.style[prop]) ? el.style[prop] : fallback;
}

function objectstylepx(el, prop) {
  var dim = objectdimension(objectstyleof(el, prop, ''));
  return (dim && dim.UNIT === 'px') ? dim.AMOUNT : 0;
}

function OBJECTIGNOREDCHROME(el) {
  if (!el || el.nodeType !== 1) return true;
  if (el.tagName && String(el.tagName).toLowerCase() === 'button' && typeof el.getAttribute === 'function') {
    var label = String(el.getAttribute('aria-label') || '');
    if (label === 'Close' || label.indexOf('Change fit') === 0) return true;
  }
  if (el.style && el.style.display === 'none') return true;
  if (typeof getComputedStyle === 'function') {
    try {
      var cs = getComputedStyle(el);
      if (cs && cs.display === 'none') return true;
    } catch (ignored) { }
  }
  return false;
}

function OBJECTEXPLICITSTYLEPX(el, prop) {
  if (!el || !el.style) return 0;
  var dim = objectdimension(el.style[prop]);
  return (dim && dim.UNIT === 'px' && dim.AMOUNT > 0) ? dim.AMOUNT : 0;
}

function OBJECTMEASURECONTROL(el, tag, pw, ph, ml, mr, mt, mb) {
  var explicitw = OBJECTEXPLICITSTYLEPX(el, 'width');
  var explicith = OBJECTEXPLICITSTYLEPX(el, 'height');
  var rect = (typeof el.getBoundingClientRect === 'function') ? el.getBoundingClientRect() : null;
  var rw = rect ? objectnumber(rect.width, 0) : 0;
  var rh = rect ? objectnumber(rect.height, 0) : 0;
  var size = objectfontsize(objectstyleof(el, 'fontSize', 16), 16);
  var font = objectstyleof(el, 'fontFamily', 'sans-serif');
  var weight = objectstyleof(el, 'fontWeight', '400');
  var spacing = objectstylepx(el, 'letterSpacing');
  var lineh = objectstylepx(el, 'lineHeight') || Math.round(size * 1.25);
  var textw = 0;
  if (tag === 'select') {
    var opts = Array.prototype.slice.call(el.children || []);
    textw = opts.reduce(function (best, opt) {
      var t = (opt && typeof opt.textContent === 'string') ? opt.textContent : '';
      var m = objectmeasuretext(t, weight + ' ' + size + 'px ' + font, spacing, 0, lineh, size);
      return Math.max(best, m.WIDTH);
    }, 0) + 36;
  } else {
    var sample = String((el && el.value) || (el && el.getAttribute && el.getAttribute('placeholder')) || '');
    textw = sample.length > 0
      ? objectmeasuretext(sample, weight + ' ' + size + 'px ' + font, spacing, 0, lineh, size).WIDTH + 24
      : 160;
  }
  var w = explicitw > 0 ? explicitw : Math.max(rw, textw + pw, 44);
  var h = explicith > 0 ? explicith : Math.max(rh, lineh + ph, 44);
  return { WIDTH: Math.ceil(w + ml + mr), HEIGHT: Math.ceil(h + mt + mb), COUNT: 1 };
}

// Single authoritative measurecontent — accepts either a live DOM node OR a pure frozen snapshot node
function OBJECTMEASURESNAPSHOTREC(node, maxwidth, depth, acc) {
  var out = acc || { WIDTH: 0, HEIGHT: 0, COUNT: 0 };
  var guard = (typeof depth === 'number') ? depth : 0;
  if (!node || typeof node !== 'object' || guard > 12) return out;
  if (node.HIDDEN === true || node.CHROME === true) return out;
  if (node.KIND === 'text') {
    var trimmed = OBJECTTRIMTEXT(node.TEXT || '');
    if (trimmed.length === 0) return out;
    var size = objectnumber(node.FONTSIZE, 16);
    var lineh = objectnumber(node.LINEHEIGHT, Math.round(size * 1.25));
    var font = String(node.FONTWEIGHT || 400) + ' ' + String(size) + 'px ' + String(node.FONTFAMILY || 'sans-serif');
    var m = objectmeasuretext(trimmed, font, objectnumber(node.LETTERSPACING, 0), maxwidth, lineh, size);
    return { WIDTH: Math.max(out.WIDTH, m.WIDTH), HEIGHT: out.HEIGHT + m.HEIGHT, COUNT: out.COUNT + (m.WIDTH > 0 ? 1 : 0) };
  }
  var tag = String(node.TAG || '').toLowerCase();
  var box = node.BOX || {};
  var ml = objectnumber(box.ML, 0), mr = objectnumber(box.MR, 0), mt = objectnumber(box.MT, 0), mb = objectnumber(box.MB, 0);
  var pw = objectnumber(box.PL, 0) + objectnumber(box.PR, 0) + objectnumber(box.BL, 0) + objectnumber(box.BR, 0);
  var ph = objectnumber(box.PT, 0) + objectnumber(box.PB, 0) + objectnumber(box.BT, 0) + objectnumber(box.BB, 0);
  if (tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'svg' || tag === 'img' || tag === 'canvas') {
    var cw = Math.max(objectnumber(node.INTRINSICW, 0), objectnumber(node.RECTW, 0), 44);
    var ch = Math.max(objectnumber(node.INTRINSICH, 0), objectnumber(node.RECTH, 0), tag === 'svg' || tag === 'img' || tag === 'canvas' ? 0 : 44);
    return { WIDTH: Math.max(out.WIDTH, Math.ceil(cw + pw + ml + mr)), HEIGHT: out.HEIGHT + Math.ceil(ch + ph + mt + mb), COUNT: out.COUNT + 1 };
  }
  var innerconstrain = (typeof maxwidth === 'number' && maxwidth > 0) ? Math.max(1, maxwidth - pw) : 0;
  var kids = Array.isArray(node.CHILDREN) ? node.CHILDREN : [];
  var inner = kids.reduce(function (a, k) { return OBJECTMEASURESNAPSHOTREC(k, innerconstrain, guard + 1, a); }, { WIDTH: 0, HEIGHT: 0, COUNT: 0 });
  if (guard === 0 && inner.COUNT === 0) return out;
  var expw = guard > 0 ? objectnumber(node.EXPLICITW, 0) : 0;
  var exph = guard > 0 ? objectnumber(node.EXPLICITH, 0) : 0;
  var mincontrol = (tag === 'button') ? 44 : 0;
  var hasfitbtn = guard === 0 && node.HASFITBTN === true;
  var w = Math.max(inner.WIDTH + pw + ml + mr, expw, hasfitbtn ? 48 : 0);
  var h = Math.max(inner.HEIGHT + ph + mt + mb, exph, mincontrol, hasfitbtn ? 48 : 0);
  return { WIDTH: Math.max(out.WIDTH, Math.ceil(w)), HEIGHT: out.HEIGHT + Math.ceil(h), COUNT: out.COUNT + inner.COUNT };
}

function objectmeasurecontent(el, maxwidth, depth, acc) {
  if (el && typeof el === 'object' && el.SNAPSHOT === true) {
    return OBJECTMEASURESNAPSHOTREC(el, maxwidth, depth, acc);
  }
  var out = acc || { WIDTH: 0, HEIGHT: 0, COUNT: 0 };
  var guard = (typeof depth === 'number') ? depth : 0;
  if (!el || typeof el.nodeType !== 'number' || guard > 12) return out;

  if (el.nodeType === 3) {
    var trimmed = OBJECTTRIMTEXT(el.nodeValue);
    if (trimmed.length === 0) return out;
    var parent = el.parentNode;
    var size = objectfontsize(objectstyleof(parent, 'fontSize', 16), 16);
    var font = objectstyleof(parent, 'fontFamily', 'sans-serif');
    var weight = objectstyleof(parent, 'fontWeight', '400');
    var spacing = objectstylepx(parent, 'letterSpacing');
    var lineh = objectstylepx(parent, 'lineHeight') || Math.round(size * 1.25);
    var measured = objectmeasuretext(el.nodeValue, weight + ' ' + size + 'px ' + font, spacing, maxwidth, lineh, size);
    return {
      WIDTH: Math.max(out.WIDTH, measured.WIDTH),
      HEIGHT: out.HEIGHT + measured.HEIGHT,
      COUNT: out.COUNT + (measured.WIDTH > 0 ? 1 : 0)
    };
  }
  if (el.nodeType !== 1 || OBJECTIGNOREDCHROME(el)) return out;

  var tag = el.tagName ? String(el.tagName).toLowerCase() : '';
  var ml = objectstylepx(el, 'marginLeft');
  var mr = objectstylepx(el, 'marginRight');
  var mt = objectstylepx(el, 'marginTop');
  var mb = objectstylepx(el, 'marginBottom');
  var pw = objectstylepx(el, 'paddingLeft') + objectstylepx(el, 'paddingRight') +
    objectstylepx(el, 'borderLeftWidth') + objectstylepx(el, 'borderRightWidth');
  var ph = objectstylepx(el, 'paddingTop') + objectstylepx(el, 'paddingBottom') +
    objectstylepx(el, 'borderTopWidth') + objectstylepx(el, 'borderBottomWidth');

  if (tag === 'input' || tag === 'select' || tag === 'textarea') {
    var ctrl = OBJECTMEASURECONTROL(el, tag, pw, ph, ml, mr, mt, mb);
    return {
      WIDTH: Math.max(out.WIDTH, ctrl.WIDTH),
      HEIGHT: out.HEIGHT + ctrl.HEIGHT,
      COUNT: out.COUNT + ctrl.COUNT
    };
  }

  if (tag === 'svg' || tag === 'img' || tag === 'canvas') {
    var aw = el.getAttribute ? objectnumber(el.getAttribute('width'), 0) : 0;
    var ah = el.getAttribute ? objectnumber(el.getAttribute('height'), 0) : 0;
    var ew = aw > 0 ? aw : OBJECTEXPLICITSTYLEPX(el, 'width');
    var eh = ah > 0 ? ah : OBJECTEXPLICITSTYLEPX(el, 'height');
    if (!(ew > 0) && typeof el.getBoundingClientRect === 'function') {
      var r = el.getBoundingClientRect();
      ew = objectnumber(r.width, 0);
      eh = objectnumber(r.height, 0);
    }
    return {
      WIDTH: Math.max(out.WIDTH, Math.ceil(ew + pw + ml + mr)),
      HEIGHT: out.HEIGHT + Math.ceil(eh + ph + mt + mb),
      COUNT: out.COUNT + 1
    };
  }

  var innerconstrain = (typeof maxwidth === 'number' && maxwidth > 0) ? Math.max(1, maxwidth - pw) : 0;
  var children = Array.prototype.slice.call(el.childNodes || []);
  var inner = children.reduce(function (accinner, child) {
    return objectmeasurecontent(child, innerconstrain, guard + 1, accinner);
  }, { WIDTH: 0, HEIGHT: 0, COUNT: 0 });

  if (guard === 0 && inner.COUNT === 0) {
    return { WIDTH: out.WIDTH, HEIGHT: out.HEIGHT, COUNT: out.COUNT };
  }

  var explicitw = guard > 0 ? OBJECTEXPLICITSTYLEPX(el, 'width') : 0;
  var explicith = guard > 0 ? OBJECTEXPLICITSTYLEPX(el, 'height') : 0;
  var controlh = (tag === 'button') ? 44 : 0;
  var hasfitbtn = guard === 0 && Array.prototype.slice.call(el.children || []).some(function (k) {
    return k && k.tagName && String(k.tagName).toLowerCase() === 'button' &&
      typeof k.getAttribute === 'function' && String(k.getAttribute('aria-label') || '').indexOf('Change fit') === 0;
  });

  var width = Math.max(inner.WIDTH + pw + ml + mr, explicitw);
  var height = Math.max(inner.HEIGHT + ph + mt + mb, explicith, controlh, hasfitbtn ? 48 : 0);
  if (hasfitbtn) width = Math.max(width, 48);
  return {
    WIDTH: Math.max(out.WIDTH, Math.ceil(width)),
    HEIGHT: out.HEIGHT + Math.ceil(height),
    COUNT: out.COUNT + inner.COUNT + (explicitw > 0 || explicith > 0 || controlh > 0 ? 1 : 0)
  };
}

function OBJECTGEOMETRYRESOLVE(enforcer, box, parentWidth, parentHeight) {
  var e = enforcer || {};
  var x = (box && box.X != null) ? objectresolvevalue(box.X, parentWidth) : null;
  var y = (box && box.Y != null) ? objectresolvevalue(box.Y, parentHeight) : null;
  var w = (box && box.WIDTH != null) ? objectresolvevalue(box.WIDTH, parentWidth) : null;
  var h = (box && box.HEIGHT != null) ? objectresolvevalue(box.HEIGHT, parentHeight) : null;
  var place = objectplacementfor(e, (box && box.TAG) || 'div');
  var minpx = 1;

  if (w !== null) {
    if (typeof place.span === 'number' && place.span > 0 && place.span < 100 && parentWidth > 0) {
      var spanlim = Math.round(parentWidth * place.span / 100);
      if (w > spanlim) w = spanlim;
    }
    if (typeof place.cap === 'number' && place.cap > 0 && w > place.cap) w = place.cap;
    if (e.GROWCAP > 0 && parentWidth > 0 && e.OVERFLOW === 'clamp') {
      var growlim = Math.round(parentWidth * e.GROWCAP);
      if (w > growlim) w = growlim;
    }
    if (w < minpx) w = minpx;
    w = Math.round(w);
  }
  if (h !== null) {
    if (e.GROWCAP > 0 && parentHeight > 0 && e.OVERFLOW === 'clamp') {
      var growlimh = Math.round(parentHeight * e.GROWCAP);
      if (h > growlimh) h = growlimh;
    }
    if (h < minpx) h = minpx;
    h = Math.round(h);
  }
  if ((box && box.MODE) === 'placed' && (x !== null || y !== null)) {
    var margin = (typeof place.margin === 'number' && place.margin > 0) ? place.margin : 0;
    if (x !== null && x < margin) x = margin;
    if (y !== null && y < margin) y = margin;
    if (parentWidth > 0 && w !== null && x !== null && x + w > parentWidth - margin) {
      x = Math.max(margin, Math.round(parentWidth - w - margin));
    }
    if (parentHeight > 0 && h !== null && y !== null && y + h > parentHeight - margin) {
      y = Math.max(margin, Math.round(parentHeight - h - margin));
    }
  }
  return Object.freeze({ MODE: (box && box.MODE) || 'flow', X: x, Y: y, WIDTH: w, HEIGHT: h });
}

function OBJECTPARENTSIZE(parentId) {
  if (!parentId) return { WIDTH: 0, HEIGHT: 0 };
  var pgeo = geometrymapread(parentId);
  var prec = OBJECTSTATE.get(parentId);
  var pel = (typeof document !== 'undefined' && typeof document.getElementById === 'function')
    ? document.getElementById(String(parentId)) : null;
  var pw = objectresolvevalue(pgeo && pgeo.WIDTH, 0);
  if (!(pw > 0) && prec && prec.ORIGIN) pw = objectresolvevalue(prec.ORIGIN.WIDTH, 0);
  if (!(pw > 0) && pel) pw = objectnumber(pel.clientWidth, 0);
  var ph = objectresolvevalue(pgeo && pgeo.HEIGHT, 0);
  if (!(ph > 0) && prec && prec.ORIGIN) ph = objectresolvevalue(prec.ORIGIN.HEIGHT, 0);
  if (!(ph > 0) && pel) ph = objectnumber(pel.clientHeight, 0);
  return { WIDTH: pw || 0, HEIGHT: ph || 0 };
}

function OBJECTCOMPUTESPACE(box, parentWidth, parentHeight) {
  var b = box || {};
  var x = objectresolvevalue(b.X, parentWidth);
  var y = objectresolvevalue(b.Y, parentHeight);
  var w = objectresolvevalue(b.WIDTH, parentWidth);
  var h = objectresolvevalue(b.HEIGHT, parentHeight);
  var area = (typeof w === 'number' && typeof h === 'number') ? Math.round(w * h) : 0;
  return Object.freeze({ X: x, Y: y, WIDTH: w, HEIGHT: h, AREA: area });
}

function OBJECTPRESERVERESOLVED(enforcer, box, parentWidth, parentHeight) {
  var e = enforcer || {};
  var xdim = objectdimension(box && box.X);
  var ydim = objectdimension(box && box.Y);
  var wdim = objectdimension(box && box.WIDTH);
  var hdim = objectdimension(box && box.HEIGHT);
  var px = objectresolvevalue(xdim, parentWidth);
  var py = objectresolvevalue(ydim, parentHeight);
  var pw = objectresolvevalue(wdim, parentWidth);
  var ph = objectresolvevalue(hdim, parentHeight);
  var clamped = OBJECTGEOMETRYRESOLVE(e, {
    MODE: (box && box.MODE) || 'flow',
    X: px, Y: py, WIDTH: pw, HEIGHT: ph,
    TAG: (box && box.TAG) || 'div'
  }, parentWidth, parentHeight);
  function pickkept(dim, resolvedpx, clampedpx) {
    if (dim === null) return null;
    if (dim.UNIT === '%' && (resolvedpx === null || clampedpx === resolvedpx)) return dim;
    if (dim.UNIT !== '%' && dim.UNIT !== 'px') return dim;
    return clampedpx !== null ? clampedpx : dim;
  }
  return Object.freeze({
    MODE: clamped.MODE,
    X: pickkept(xdim, px, clamped.X),
    Y: pickkept(ydim, py, clamped.Y),
    WIDTH: pickkept(wdim, pw, clamped.WIDTH),
    HEIGHT: pickkept(hdim, ph, clamped.HEIGHT)
  });
}

function OBJECTLAYOUTNEGOTIATE(children, parentBox, gap) {
  var gapv = (typeof gap === 'number' && gap >= 0) ? gap : 16;
  var availW = objectresolvevalue(parentBox && parentBox.WIDTH, 0) || 0;
  var availH = objectresolvevalue(parentBox && parentBox.HEIGHT, 0) || 0;
  var originX = objectresolvevalue(parentBox && parentBox.X, availW) || 0;
  var originY = objectresolvevalue(parentBox && parentBox.Y, availH) || 0;
  var entries = (children || []).map(function (entry) {
    return {
      ID: entry && entry.ID,
      FIT: (entry && entry.FIT) || 'fixed',
      X: objectresolvevalue(entry && entry.X, availW),
      Y: objectresolvevalue(entry && entry.Y, availH),
      WIDTH: objectresolvevalue(entry && entry.WIDTH, availW),
      HEIGHT: objectresolvevalue(entry && entry.HEIGHT, availH)
    };
  });
  var placed = entries.filter(function (entry) { return entry.X !== null || entry.Y !== null; });
  var flowing = entries.filter(function (entry) { return entry.X === null && entry.Y === null; });
  var groups = placed.reduce(function (acc, entry) {
    var gy = entry.Y === null ? 0 : entry.Y;
    var hit = acc.filter(function (g) { return g.Y === gy; })[0];
    if (!hit) return acc.concat([{ Y: gy, HEIGHT: entry.HEIGHT || 0 }]);
    return acc.map(function (g) { return g.Y === gy ? { Y: gy, HEIGHT: Math.max(g.HEIGHT, entry.HEIGHT || 0) } : g; });
  }, []);
  function settledheight(entry) {
    var gy = entry.Y === null ? 0 : entry.Y;
    var group = groups.filter(function (g) { return g.Y === gy; })[0];
    var groupheight = group ? group.HEIGHT : 0;
    return (entry.FIT === 'fixed' && entry.HEIGHT !== null) ? entry.HEIGHT : (groupheight > 0 ? groupheight : entry.HEIGHT);
  }
  var settled = [];
  var planbyid = {};
  var ordered = placed.slice().sort(function (a, b) {
    var ay = a.Y === null ? 0 : a.Y;
    var by = b.Y === null ? 0 : b.Y;
    if (ay !== by) return ay - by;
    return (a.X || 0) - (b.X || 0);
  });
  ordered.forEach(function (entry) {
    var gx = entry.X === null ? originX : originX + entry.X;
    var gy = entry.Y === null ? originY : originY + entry.Y;
    var ew = entry.WIDTH || 0;
    var height = settledheight(entry);
    var eh = height || 0;
    function findclear(y, guard) {
      if (guard <= 0) return y;
      var hit = settled.filter(function (s) {
        return gx < s.X + s.WIDTH && gx + ew > s.X && y < s.Y + s.HEIGHT && y + eh > s.Y;
      })[0];
      if (!hit) return y;
      return findclear(hit.Y + hit.HEIGHT + gapv, guard - 1);
    }
    var y = findclear(gy, entries.length + 1);
    settled.push({ ID: entry.ID, X: gx, Y: y, WIDTH: ew, HEIGHT: eh });
    planbyid[entry.ID] = Object.freeze({ ID: entry.ID, X: Math.round(gx), Y: Math.round(y), WIDTH: entry.WIDTH, HEIGHT: height, REASON: 'placed-origin' });
  });
  var columns = settled.reduce(function (acc, s) {
    var hit = acc.filter(function (c) { return c.X === s.X; })[0];
    if (!hit) return acc.concat([{ X: s.X, WIDTH: s.WIDTH, BOTTOM: s.Y + s.HEIGHT }]);
    return acc.map(function (c) { return c.X === s.X ? { X: c.X, WIDTH: Math.max(c.WIDTH, s.WIDTH), BOTTOM: Math.max(c.BOTTOM, s.Y + s.HEIGHT) } : c; });
  }, []);
  flowing.forEach(function (entry) {
    var ew = entry.WIDTH || 0;
    var eh = entry.HEIGHT || 0;
    var candidates = columns.filter(function (c) { return availW <= 0 || c.X + ew <= originX + availW; });
    var column = (candidates.length > 0) ? candidates.reduce(function (best, c) { return best === null || c.BOTTOM < best.BOTTOM ? c : best; }, null) : null;
    var rightedge = columns.reduce(function (best, c) { return Math.max(best, c.X + c.WIDTH); }, originX);
    var newx = columns.length === 0 ? originX : rightedge + gapv;
    var cannew = availW <= 0 || newx + ew <= originX + availW;
    if (!column || (cannew && columns.length > 0 && originY < column.BOTTOM + gapv)) {
      if (!cannew && column) {
        column = column;
      } else {
        if (availW > 0 && columns.length > 0 && newx + ew > originX + availW) newx = originX;
        column = { X: newx, WIDTH: ew, BOTTOM: originY - gapv };
        columns.push(column);
      }
    }
    var fy = column.BOTTOM + gapv;
    planbyid[entry.ID] = Object.freeze({ ID: entry.ID, X: Math.round(column.X), Y: Math.round(fy), WIDTH: entry.WIDTH, HEIGHT: entry.HEIGHT, REASON: 'column-flow' });
    column.BOTTOM = fy + eh;
    column.WIDTH = Math.max(column.WIDTH, ew);
  });
  return Object.freeze(entries.map(function (entry) { return planbyid[entry.ID]; }));
}

function objectnegotiatewithoverrides(containerId) {
  var layout = layoutmapread(containerId);
  var container = OBJECTSTATE.get(containerId);
  var parentGeo = (container && container.GEOMETRY) || geometrymapread(containerId) || {};
  var parentEl = (typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(String(containerId)) : null;
  var parentWidth = objectresolvevalue(parentGeo.WIDTH, 0);
  if (!(parentWidth > 0) && parentEl) parentWidth = objectnumber(parentEl.clientWidth, 0);
  var parentHeight = objectresolvevalue(parentGeo.HEIGHT, 0);
  if (!(parentHeight > 0) && parentEl) parentHeight = objectnumber(parentEl.clientHeight, 0);
  var parentBox = { X: 0, Y: 0, WIDTH: parentWidth || 0, HEIGHT: parentHeight || 0 };
  var gap = (container && container.ENFORCER) ? container.ENFORCER.GAP : (layout ? layout.GAP : 16);
  var children = container ? container.CHILDREN.slice() : (layout ? layout.CHILDREN.slice() : []);
  var entries = children.map(function (cid) {
    var rec = OBJECTSTATE.get(cid);
    var geo = geometrymapread(cid) || {};
    var recgeo = (rec && rec.GEOMETRY) || {};
    var origin = (rec && rec.ORIGIN) || {};
    function pick(a, b, c) { return a != null ? a : (b != null ? b : c); }
    return {
      ID: cid,
      X: pick(recgeo.X, origin.X, geo.X),
      Y: pick(recgeo.Y, origin.Y, geo.Y),
      WIDTH: pick(recgeo.WIDTH, origin.WIDTH, geo.WIDTH),
      HEIGHT: pick(recgeo.HEIGHT, origin.HEIGHT, geo.HEIGHT),
      FIT: rec ? rec.FIT : 'fixed',
      REC: rec
    };
  });
  var plan = OBJECTLAYOUTNEGOTIATE(entries, parentBox, gap);
  var byid = {};
  entries.forEach(function (entry) { byid[entry.ID] = entry; });
  var overrides = plan.reduce(function (acc, planned) {
    var entry = byid[planned.ID];
    if (!entry) return acc;
    var pairs = [
      ['X', objectresolvevalue(entry.X, parentWidth), (planned.Y !== null && planned.Y !== undefined && entry.Y !== null && objectresolvevalue(entry.Y, parentHeight) !== null && planned.Y > objectresolvevalue(entry.Y, parentHeight)) ? 'wrapped-below' : 'placed-at-origin'],
      ['Y', objectresolvevalue(entry.Y, parentHeight), (planned.Y !== null && planned.Y !== undefined && entry.Y !== null && objectresolvevalue(entry.Y, parentHeight) !== null && planned.Y > objectresolvevalue(entry.Y, parentHeight)) ? 'wrapped-below' : 'placed-at-origin'],
      ['WIDTH', objectresolvevalue(entry.WIDTH, parentWidth), 'width-clamped'],
      ['HEIGHT', objectresolvevalue(entry.HEIGHT, parentHeight), 'height-normalised']
    ];
    return pairs.reduce(function (inner, pair) {
      var property = pair[0];
      var requested = (property === 'X') ? objectresolvevalue(entry.X, parentWidth) : pair[1];
      var applied = planned[property];
      if (requested === null || applied === null || applied === undefined || requested === applied) return inner;
      var override = Object.freeze({ ID: String(planned.ID), PROPERTY: property, REQUESTED: requested, APPLIED: applied, REASON: pair[2] });
      objectdebugoverride(override);
      return inner.concat([override]);
    }, acc);
  }, []);
  return Object.freeze({ PLAN: plan, OVERRIDES: Object.freeze(overrides) });
}

function objectnegotiatecontainer(containerId) {
  return objectnegotiatewithoverrides(containerId).PLAN;
}

function objectmirrorregister(rec) {
  if (typeof ELEMENTSTATE === 'undefined' || !ELEMENTSTATE || typeof ELEMENTSTATE.register !== 'function') return;
  if (rec.TYPE !== 'BOARD' && rec.TYPE !== 'CARD' && rec.TYPE !== 'TEXT') return;
  ELEMENTSTATE.register({
    ID: rec.ID,
    TYPE: (rec.TYPE === 'TEXT') ? 'ELEMENT' : rec.TYPE,
    KIND: rec.KIND,
    TAG: rec.TAG,
    MOVABLE: rec.MOVABLE,
    POLICY: rec.POLICY,
    FIT: rec.FIT,
    FITAXIS: rec.FITAXIS,
    ORIGIN: rec.ORIGIN,
    GEOMETRY: rec.GEOMETRY,
    CHILDREN: rec.CHILDREN.slice()
  });
}

function objectmirrorattach(targetId, childIds) {
  if (typeof ELEMENTSTATE === 'undefined' || !ELEMENTSTATE || typeof ELEMENTSTATE.attach !== 'function') return;
  var kids = (Array.isArray(childIds) ? childIds : []).map(String);
  ELEMENTSTATE.attach(String(targetId), kids);
}

function objectmirrordetach(id) {
  if (typeof ELEMENTSTATE === 'undefined' || !ELEMENTSTATE || typeof ELEMENTSTATE.detach !== 'function') return;
  ELEMENTSTATE.detach(String(id));
}

function objectmirrorprops(id, patch) {
  if (typeof ELEMENTSTATE === 'undefined' || !ELEMENTSTATE || typeof ELEMENTSTATE.setProps !== 'function') return;
  ELEMENTSTATE.setProps(String(id), patch);
}

function objectoverlapallowed(rec, args) {
  if (args && (args.OVERLAP === 1 || args.OVERLAP === true || args.OVERLAP === '1')) return true;
  return !!rec && rec.OVERLAP === 1;
}

function OBJECTHANDLERCREATE(env, args) {
  var rec = OBJECTSTATE.register(args);
  objectmirrorregister(rec);
  var parent = (typeof args.PARENT === 'string' && args.PARENT.length > 0) ? args.PARENT : null;
  var psize = OBJECTPARENTSIZE(parent);
  var requestedbox = {
    MODE: rec.ORIGIN ? rec.ORIGIN.MODE : 'flow',
    X: rec.ORIGIN ? rec.ORIGIN.X : null,
    Y: rec.ORIGIN ? rec.ORIGIN.Y : null,
    WIDTH: rec.ORIGIN ? rec.ORIGIN.WIDTH : null,
    HEIGHT: rec.ORIGIN ? rec.ORIGIN.HEIGHT : null,
    TAG: rec.TAG
  };
  var resolved = OBJECTPRESERVERESOLVED(rec.ENFORCER, requestedbox, psize.WIDTH, psize.HEIGHT);
  var space = OBJECTCOMPUTESPACE(rec.ORIGIN, psize.WIDTH, psize.HEIGHT);
  var dimensions = Object.freeze({
    WIDTH: rec.ORIGIN ? rec.ORIGIN.WIDTH : null,
    HEIGHT: rec.ORIGIN ? rec.ORIGIN.HEIGHT : null
  });
  var layout = Object.freeze({
    MODE: resolved.MODE,
    PARENT: parent,
    CHILDREN: rec.CHILDREN,
    GAP: rec.ENFORCER.GAP,
    FIT: rec.FIT,
    FITAXIS: rec.FITAXIS,
    SPACE: space
  });
  geometrymapwrite(rec.ID, resolved);
  var overrides = objectboxoverrides(rec.ID, rec.ENFORCER, requestedbox, resolved, psize.WIDTH, psize.HEIGHT);
  if (parent) layoutmapwrite(parent, (rec.CHILDREN || []), rec.ENFORCER.GAP);
  return {
    RESPONSE: Object.freeze({
      APPLIED: true, ID: rec.ID, TYPE: rec.TYPE, KIND: rec.KIND,
      FIT: rec.FIT, FITAXIS: rec.FITAXIS,
      DIMENSIONS: dimensions,
      ENFORCER: rec.ENFORCER,
      GEOMETRY: resolved,
      LAYOUT: layout,
      CONTENTVERSION: OBJECTVERSIONOF(rec.ID),
      OVERRIDES: Object.freeze(overrides)
    })
  };
}

function OBJECTHANDLERATTACH(env, args) {
  var targetId = String(args.TARGET);
  var result = OBJECTSTATE.attach(targetId, Array.isArray(args.CHILDREN) ? args.CHILDREN : []);
  if (result.APPLIED !== true) return { RESPONSE: Object.freeze(result) };
  var target = OBJECTSTATE.get(targetId);
  var layout = layoutmapwrite(targetId, result.CHILDREN, target.ENFORCER.GAP);
  objectmirrorattach(targetId, result.CHILDREN);
  var psize = OBJECTPARENTSIZE(targetId);
  var negotiation = objectnegotiatewithoverrides(targetId);
  var plan = negotiation.PLAN.map(function (p) {
    var crec = OBJECTSTATE.get(p.ID);
    var orig = crec && crec.ORIGIN;
    if (orig && orig.MODE === 'flow') {
      return Object.freeze({
        ID: p.ID, MODE: 'flow', X: null, Y: null,
        WIDTH: orig.WIDTH !== null ? orig.WIDTH : p.WIDTH,
        HEIGHT: orig.HEIGHT !== null ? orig.HEIGHT : p.HEIGHT,
        REASON: p.REASON
      });
    }
    return Object.freeze({
      ID: p.ID, MODE: 'placed',
      X: (orig && orig.X && orig.X.UNIT === '%') ? orig.X : p.X,
      Y: (orig && orig.Y && orig.Y.UNIT === '%') ? orig.Y : p.Y,
      WIDTH: (orig && orig.WIDTH && orig.WIDTH.UNIT === '%') ? orig.WIDTH : p.WIDTH,
      HEIGHT: (orig && orig.HEIGHT && orig.HEIGHT.UNIT === '%') ? orig.HEIGHT : p.HEIGHT,
      REASON: p.REASON
    });
  });
  plan.forEach(function (p) {
    geometrymapwrite(p.ID, Object.freeze({ MODE: p.MODE, X: p.X, Y: p.Y, WIDTH: p.WIDTH, HEIGHT: p.HEIGHT }));
  });
  return {
    RESPONSE: Object.freeze({
      APPLIED: true, TARGETID: targetId,
      CHILDREN: layout.CHILDREN,
      PLAN: Object.freeze(plan),
      OVERRIDES: negotiation.OVERRIDES,
      PARENTSIZE: psize,
      CONTENTVERSION: OBJECTVERSIONOF(targetId)
    })
  };
}

function OBJECTHANDLERUPDATE(env, args) {
  var rec = OBJECTSTATE.get(String(args.ID));
  if (!rec) return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown object: ' + String(args.ID), CODE: 'OBJECTUNKNOWN' }) };
  var updated = OBJECTSTATE.props(String(args.ID), { FIT: args.FIT, FITAXIS: args.FITAXIS !== undefined ? args.FITAXIS : args.FITAXIS });
  objectmirrorprops(String(args.ID), { FIT: updated.FIT, FITAXIS: updated.FITAXIS });
  return { RESPONSE: Object.freeze({ APPLIED: true, ID: updated.ID, FIT: updated.FIT, FITAXIS: updated.FITAXIS }) };
}

function OBJECTHANDLERQUERY(env, args) {
  var id = String(args.ID);
  var rec = OBJECTSTATE.get(id);
  if (!rec) return { RESPONSE: Object.freeze({ FOUND: false, ID: id }) };
  return {
    RESPONSE: Object.freeze({
      FOUND: true, RECORD: rec,
      GEOMETRY: geometrymapread(id),
      LAYOUT: layoutmapread(id),
      CONTENTVERSION: OBJECTVERSIONOF(id)
    })
  };
}

function OBJECTHANDLERDROP(env, args) {
  objectmirrordetach(String(args.ID));
  var result = OBJECTSTATE.detach(String(args.ID));
  return { RESPONSE: Object.freeze(result) };
}

function objectwalkrec(id, depth, acc) {
  var rec = OBJECTSTATE.get(id);
  if (!rec) return acc;
  var node = Object.freeze({ ID: rec.ID, TYPE: rec.TYPE, DEPTH: depth, CHILDREN: rec.CHILDREN.slice() });
  return rec.CHILDREN.reduce(function (inner, cid) { return objectwalkrec(cid, depth + 1, inner); }, acc.concat([node]));
}

function OBJECTHANDLERWALK(env, args) {
  var roots = Object.keys(OBJECTSTORE.records).filter(function (rid) { return !OBJECTSTORE.containerOf[rid]; });
  var nodes = roots.reduce(function (acc, rid) { return objectwalkrec(rid, 0, acc); }, []);
  return { RESPONSE: Object.freeze({ ROOTS: Object.freeze(roots.slice()), NODES: Object.freeze(nodes), COUNT: nodes.length }) };
}

function OBJECTHANDLERMEASURE(env, args) {
  var id = String(args.ID);
  var rec = OBJECTSTATE.get(id);
  var parent = rec ? OBJECTSTATE.containerOf(id) : null;
  var psize = OBJECTPARENTSIZE(parent);
  var constrainw = (typeof args.CONSTRAINWIDTH === 'number' && args.CONSTRAINWIDTH > 0) ? args.CONSTRAINWIDTH : 0;
  var ver = OBJECTVERSIONOF(id);
  var mkey = OBJECTMEMOKEY(id, rec ? rec.FIT : 'fixed', rec ? rec.FITAXIS : 'both', constrainw || psize.WIDTH, psize.HEIGHT, rec ? rec.ENFORCER : null, ver);
  var cached = (args.FRESH !== true) ? OBJECTMEMOFETCH(mkey) : null;
  if (cached !== null) {
    return { RESPONSE: Object.freeze({ ID: id, WIDTH: cached.WIDTH, HEIGHT: cached.HEIGHT, COUNT: cached.COUNT, MEMOHIT: true, KEY: mkey }) };
  }
  var source = (args.SNAPSHOT && typeof args.SNAPSHOT === 'object')
    ? args.SNAPSHOT
    : ((typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(id) : null);
  var measured = source ? objectmeasurecontent(source, constrainw, 0, null) : { WIDTH: 0, HEIGHT: 0, COUNT: 0 };
  var entry = OBJECTMEMOSTORE(mkey, { WIDTH: measured.WIDTH, HEIGHT: measured.HEIGHT, COUNT: measured.COUNT });
  return { RESPONSE: Object.freeze({ ID: id, WIDTH: entry.WIDTH, HEIGHT: entry.HEIGHT, COUNT: entry.COUNT, MEMOHIT: false, KEY: mkey }) };
}

function OBJECTHANDLERCONTENTBUMP(env, args) {
  var id = String(args.ID);
  OBJECTBUMPVERSIONREC(id, 32);
  return { RESPONSE: Object.freeze({ ID: id, CONTENTVERSION: OBJECTVERSIONOF(id) }) };
}

function OBJECTHANDLERSETPOSITION(env, args) {
  var id = String(args.ID);
  var rec = OBJECTSTATE.get(id);
  if (!rec) return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown object: ' + id, CODE: 'OBJECTUNKNOWN' }) };
  if (rec.MOVABLE === false) return { RESPONSE: Object.freeze({ APPLIED: false, REFUSED: true, CODE: 'OBJECTNOTMOVABLE', ID: id }) };
  var prior = geometrymapread(id) || rec.GEOMETRY || { X: 0, Y: 0, WIDTH: null, HEIGHT: null };
  var value = (args.VALUE && typeof args.VALUE === 'object') ? args.VALUE : {};
  var candidate = Object.freeze({
    MODE: 'placed',
    X: (value.left !== undefined && value.left !== null) ? value.left : ((value.x !== undefined && value.x !== null) ? value.x : prior.X),
    Y: (value.top !== undefined && value.top !== null) ? value.top : ((value.y !== undefined && value.y !== null) ? value.y : prior.Y),
    WIDTH: (value.width !== undefined && value.width !== null) ? value.width : prior.WIDTH,
    HEIGHT: (value.height !== undefined && value.height !== null) ? value.height : prior.HEIGHT,
    TAG: rec.TAG
  });
  var parent = OBJECTSTATE.containerOf(id);
  var psize = OBJECTPARENTSIZE(parent);
  var resolved = OBJECTPRESERVERESOLVED(rec.ENFORCER, candidate, psize.WIDTH, psize.HEIGHT);
  geometrymapwrite(id, resolved);
  objectmirrorprops(id, { GEOMETRY: resolved });
  var negotiation = (parent && !objectoverlapallowed(rec, args)) ? objectnegotiatewithoverrides(parent) : null;
  var plan = negotiation ? negotiation.PLAN : Object.freeze([resolved]);
  var overrides = objectboxoverrides(id, rec.ENFORCER, candidate, resolved, psize.WIDTH, psize.HEIGHT).concat(negotiation ? negotiation.OVERRIDES : []);
  return { RESPONSE: Object.freeze({ APPLIED: true, ID: id, GEOMETRY: resolved, PLAN: plan, OVERRIDES: Object.freeze(overrides) }) };
}

function OBJECTHANDLERRESIZE(env, args) {
  var id = String(args.ID);
  var rec = OBJECTSTATE.get(id);
  if (!rec) return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown object: ' + id, CODE: 'OBJECTUNKNOWN' }) };
  var prior = geometrymapread(id) || rec.GEOMETRY || { X: 0, Y: 0, WIDTH: null, HEIGHT: null };
  var parent = OBJECTSTATE.containerOf(id);
  var psize = OBJECTPARENTSIZE(parent);
  var candidate = Object.freeze({
    MODE: prior.MODE || 'flow',
    X: prior.X,
    Y: prior.Y,
    WIDTH: (args.WIDTH !== undefined && args.WIDTH !== null) ? args.WIDTH : prior.WIDTH,
    HEIGHT: (args.HEIGHT !== undefined && args.HEIGHT !== null) ? args.HEIGHT : prior.HEIGHT,
    TAG: rec.TAG
  });
  var resolved = OBJECTPRESERVERESOLVED(rec.ENFORCER, candidate, psize.WIDTH, psize.HEIGHT);
  geometrymapwrite(id, resolved);
  objectmirrorprops(id, { GEOMETRY: resolved });
  OBJECTBUMPVERSIONREC(id, 32);
  var negotiation = (parent && !objectoverlapallowed(rec, args)) ? objectnegotiatewithoverrides(parent) : null;
  var plan = negotiation ? negotiation.PLAN : Object.freeze([resolved]);
  var overrides = objectboxoverrides(id, rec.ENFORCER, candidate, resolved, psize.WIDTH, psize.HEIGHT).concat(negotiation ? negotiation.OVERRIDES : []);
  return { RESPONSE: Object.freeze({ APPLIED: true, ID: id, GEOMETRY: resolved, PLAN: plan, OVERRIDES: Object.freeze(overrides) }) };
}

function OBJECTHANDLERFIT(env, args) {
  var id = String(args.ID);
  var rec = OBJECTSTATE.get(id);
  if (!rec) return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown object: ' + id, CODE: 'OBJECTUNKNOWN' }) };
  var modeRaw = (typeof args.MODE === 'string' && args.MODE.length > 0) ? args.MODE : args.ORDER;
  var mode = (typeof modeRaw === 'string' && OBJECTFITMODES.indexOf(modeRaw) !== -1) ? modeRaw : rec.FIT;
  var axis = (typeof args.AXIS === 'string' && OBJECTFITAXES.indexOf(args.AXIS) !== -1) ? args.AXIS : rec.FITAXIS;
  var updated = OBJECTSTATE.props(id, { FIT: mode, FITAXIS: axis });
  objectmirrorprops(id, { FIT: mode, FITAXIS: axis });

  var parent = OBJECTSTATE.containerOf(id);
  var psize = OBJECTPARENTSIZE(parent);

  if (mode === 'fixed') {
    var origin = updated.ORIGIN || { MODE: 'flow', X: null, Y: null, WIDTH: null, HEIGHT: null };
    var targetX = (args.X !== null && args.X !== undefined) ? objectdimension(args.X) : origin.X;
    var targetY = (args.Y !== null && args.Y !== undefined) ? objectdimension(args.Y) : origin.Y;
    var targetW = (args.WIDTH !== null && args.WIDTH !== undefined) ? objectdimension(args.WIDTH) : origin.WIDTH;
    var targetH = (args.HEIGHT !== null && args.HEIGHT !== undefined) ? objectdimension(args.HEIGHT) : origin.HEIGHT;

    var resolvedFixed = OBJECTPRESERVERESOLVED(updated.ENFORCER, {
      MODE: origin.MODE || ((targetX !== null || targetY !== null) ? 'placed' : 'flow'),
      X: targetX, Y: targetY, WIDTH: targetW, HEIGHT: targetH, TAG: updated.TAG
    }, psize.WIDTH, psize.HEIGHT);

    geometrymapwrite(id, resolvedFixed);
    objectmirrorprops(id, { GEOMETRY: resolvedFixed });

    var fixedentry = Object.freeze({
      ID: id, MODE: resolvedFixed.MODE,
      X: resolvedFixed.X, Y: resolvedFixed.Y,
      WIDTH: resolvedFixed.WIDTH, HEIGHT: resolvedFixed.HEIGHT,
      REASON: 'fixed-origin'
    });
    var fixednegotiation = (parent && !objectoverlapallowed(updated, args)) ? objectnegotiatewithoverrides(parent) : null;
    var fixedplan = fixednegotiation
      ? Object.freeze(fixednegotiation.PLAN.map(function (p) { return p.ID === id ? fixedentry : p; }))
      : Object.freeze([fixedentry]);
    var fixedspace = OBJECTCOMPUTESPACE(resolvedFixed, psize.WIDTH, psize.HEIGHT);
    var fixedoverrides = objectboxoverrides(id, updated.ENFORCER, { MODE: resolvedFixed.MODE, X: targetX, Y: targetY, WIDTH: targetW, HEIGHT: targetH, TAG: updated.TAG }, resolvedFixed, psize.WIDTH, psize.HEIGHT)
      .concat(fixednegotiation ? fixednegotiation.OVERRIDES : []);

    return {
      RESPONSE: Object.freeze({
        APPLIED: true, ID: id, FIT: mode, AXIS: axis,
        GEOMETRY: resolvedFixed, ORIGINAL: updated.ORIGIN,
        SPACE: fixedspace, PLAN: fixedplan,
        REASON: 'fixed-anchor', OVERRIDES: Object.freeze(fixedoverrides)
      })
    };
  }

  var constrainw = (mode === 'refit' && psize.WIDTH > 0) ? psize.WIDTH : 0;
  var mkey = OBJECTMEMOKEY(id, mode, axis, constrainw || psize.WIDTH, psize.HEIGHT, updated.ENFORCER, OBJECTVERSIONOF(id));
  var cached = OBJECTMEMOFETCH(mkey);
  var content = cached;
  var memohit = cached !== null;
  if (content === null) {
    var source = (args.SNAPSHOT && typeof args.SNAPSHOT === 'object')
      ? args.SNAPSHOT
      : ((typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(id) : null);
    content = source ? objectmeasurecontent(source, constrainw, 0, null) : { WIDTH: 0, HEIGHT: 0, COUNT: 0 };
    OBJECTMEMOSTORE(mkey, { WIDTH: content.WIDTH, HEIGHT: content.HEIGHT, COUNT: content.COUNT });
  }

  var prior = geometrymapread(id) || updated.GEOMETRY || { MODE: 'flow', X: null, Y: null, WIDTH: null, HEIGHT: null };
  var wantW = (args.WIDTH !== null && args.WIDTH !== undefined)
    ? objectdimension(args.WIDTH)
    : (((axis === 'horizontal' || axis === 'both') && content.COUNT > 0 && content.WIDTH > 0) ? content.WIDTH : prior.WIDTH);
  var wantH = (args.HEIGHT !== null && args.HEIGHT !== undefined)
    ? objectdimension(args.HEIGHT)
    : (((axis === 'vertical' || axis === 'both') && content.COUNT > 0 && content.HEIGHT > 0) ? content.HEIGHT : prior.HEIGHT);

  if (mode === 'refit' && updated.ENFORCER.ALLOWSHRINK === false) {
    var pw = objectresolvevalue(prior.WIDTH, psize.WIDTH);
    var ph = objectresolvevalue(prior.HEIGHT, psize.HEIGHT);
    if (typeof wantW === 'number' && pw !== null && wantW < pw) wantW = pw;
    if (typeof wantH === 'number' && ph !== null && wantH < ph) wantH = ph;
  }

  var wantbox = { MODE: prior.MODE || 'flow', X: prior.X, Y: prior.Y, WIDTH: wantW, HEIGHT: wantH, TAG: updated.TAG };
  var resolved = OBJECTPRESERVERESOLVED(updated.ENFORCER, wantbox, psize.WIDTH, psize.HEIGHT);
  geometrymapwrite(id, resolved);
  objectmirrorprops(id, { GEOMETRY: resolved });

  var fitentry = Object.freeze({
    ID: id, MODE: resolved.MODE,
    X: resolved.X, Y: resolved.Y,
    WIDTH: resolved.WIDTH, HEIGHT: resolved.HEIGHT,
    REASON: mode === 'refit' ? 'refit-content' : 'autofit-content'
  });
  var negotiation = (mode === 'refit' && parent && !objectoverlapallowed(updated, args)) ? objectnegotiatewithoverrides(parent) : null;
  var plan = negotiation
    ? Object.freeze(negotiation.PLAN.map(function (p) { return p.ID === id ? fitentry : p; }))
    : Object.freeze([fitentry]);
  var space = OBJECTCOMPUTESPACE(resolved, psize.WIDTH, psize.HEIGHT);
  var overrides = objectboxoverrides(id, updated.ENFORCER, wantbox, resolved, psize.WIDTH, psize.HEIGHT)
    .concat(negotiation ? negotiation.OVERRIDES : []);

  return {
    RESPONSE: Object.freeze({
      APPLIED: true, ID: id, FIT: mode, AXIS: axis,
      CONTENT: content, MEMOHIT: memohit,
      GEOMETRY: resolved, ORIGINAL: updated.ORIGIN,
      SPACE: space, PLAN: plan, OVERRIDES: Object.freeze(overrides)
    })
  };
}

function OBJECTHANDLERBUILD(env, args) {
  var objects = (args.OBJECTS && Array.isArray(args.OBJECTS)) ? args.OBJECTS : [];
  var byid = {};
  objects.forEach(function (rec) { if (rec && rec.ID !== undefined && rec.ID !== null) byid[String(rec.ID)] = rec; });
  var drawn = (args.DRAWN && Array.isArray(args.DRAWN)) ? args.DRAWN : [];
  var applied = 0;
  drawn.forEach(function (entry) {
    if (!entry || !entry.ID) return;
    var key = String(entry.ID);
    var given = byid[key] || {};
    if (!OBJECTSTATE.get(key)) {
      var built = OBJECTSTATE.register({ ID: key, KIND: given.KIND || 'card', TAG: given.TAG || 'div', TYPE: given.TYPE, MOVABLE: given.MOVABLE, FIT: given.FIT, FITAXIS: given.FITAXIS, POLICY: given.POLICY, CHILDREN: given.CHILDREN, OVERLAP: given.OVERLAP });
      objectmirrorregister(built);
    }
    geometrymapwrite(key, Object.freeze({
      MODE: (entry.MODE === 'flow' || entry.MODE === 'placed') ? entry.MODE : ((entry.X !== undefined || entry.Y !== undefined) ? 'placed' : 'flow'),
      X: objectdimension(entry.X),
      Y: objectdimension(entry.Y),
      WIDTH: objectdimension(entry.WIDTH),
      HEIGHT: objectdimension(entry.HEIGHT),
      Z: (entry.Z !== undefined && entry.Z !== null) ? objectnumber(entry.Z, 0) : 0
    }));
    applied += 1;
  });
  return { RESPONSE: Object.freeze({ APPLIED: applied, COUNT: applied }) };
}

function OBJECTHANDLERLIST(env, args) {
  var board = (typeof args.BOARD === 'string' && args.BOARD.length > 0) ? args.BOARD : null;
  var cards = OBJECTSTATE.list().reduce(function (acc, rec) {
    var owner = OBJECTSTATE.containerOf(rec.ID);
    if (board && owner !== board) return acc;
    var geo = geometrymapread(rec.ID) || rec.GEOMETRY || { X: null, Y: null, WIDTH: null, HEIGHT: null };
    return acc.concat([Object.freeze({
      ID: rec.ID, KIND: rec.KIND, TYPE: rec.TYPE,
      X: geo.X, Y: geo.Y, WIDTH: geo.WIDTH, HEIGHT: geo.HEIGHT,
      FIT: rec.FIT || (rec.TYPE === OBJECTTYPES.CARD ? 'autofit' : 'fixed'),
      FITAXIS: rec.FITAXIS || 'both',
      ENFORCER: rec.ENFORCER || null,
      CONTENTVERSION: OBJECTVERSIONOF(rec.ID),
      Z: (geo.Z !== undefined && geo.Z !== null) ? geo.Z : 0,
      MODE: geo.MODE || 'flow'
    })]);
  }, []);
  return { RESPONSE: Object.freeze({ CARDS: Object.freeze(cards), COUNT: cards.length }) };
}

function OBJECTHANDLERDIMENSION(env, args) {
  return { RESPONSE: Object.freeze({
    RECAST: OBJECTSTATE.list().length,
    POSTED: 0,
    BOARDWIDTH: args.BOARDWIDTH,
    BOARDHEIGHT: args.BOARDHEIGHT,
    VIEWPORTWIDTH: args.VIEWPORTWIDTH,
    VIEWPORTHEIGHT: args.VIEWPORTHEIGHT
  }) };
}

var OBECREATETYPE;
var OBEATTACHTYPE;
var OBEUPDATETYPE;
var OBEQUERYTYPE;
var OBEDROPTYPE;
var OBEWALKTYPE;
var OBESETPOSITIONTYPE;
var OBERESIZETYPE;
var OBEFITTYPE;
var OBEBUILDTYPE;
var OBELISTTYPE;
var OBEDIMENSIONTYPE;
var OBEMEASURETYPE;
var OBECONTENTBUMPTYPE;

var OBJECTBEHAVIOR;

function objectactorregister() {
  OBECREATETYPE = messagetype('OBECREATE', {
    ID: stringtype(), MARKUP: optionaltype(stringtype()), TAG: optionaltype(stringtype()),
    KIND: optionaltype(stringtype()), TYPE: optionaltype(stringtype()), MOVABLE: optionaltype(booleantype()),
    FIT: optionaltype(stringtype()), FITAXIS: optionaltype(stringtype()), AXIS: optionaltype(stringtype()),
    POLICY: optionaltype(anytype()), OVERLAP: optionaltype(anytype()), PLACE: optionaltype(objecttype()), STYLE: optionaltype(objecttype()),
    PARENT: optionaltype(stringtype()), CHILDREN: optionaltype(arraytype()),
    ORIGIN: optionaltype(objecttype()), GEOMETRY: optionaltype(objecttype()), DIMENSIONS: optionaltype(objecttype()),
    REF: optionaltype(anytype()), META: optionaltype(objecttype())
  });
  OBEATTACHTYPE = messagetype('OBEATTACH', { TARGET: stringtype(), CHILDREN: arraytype() });
  OBEUPDATETYPE = messagetype('OBEUPDATE', { ID: stringtype(), FIT: optionaltype(stringtype()), FITAXIS: optionaltype(stringtype()) });
  OBEQUERYTYPE = messagetype('OBEQUERY', { ID: stringtype() });
  OBEDROPTYPE = messagetype('OBEDROP', { ID: stringtype() });
  OBEWALKTYPE = messagetype('OBEWALK', {});
  OBESETPOSITIONTYPE = messagetype('OBESETPOSITION', { ID: stringtype(), VALUE: optionaltype(objecttype()), OVERLAP: optionaltype(anytype()) });
  OBERESIZETYPE = messagetype('OBERESIZE', { ID: stringtype(), WIDTH: optionaltype(anytype()), HEIGHT: optionaltype(anytype()), OVERLAP: optionaltype(anytype()) });
  OBEFITTYPE = messagetype('OBEFIT', { ID: stringtype(), MODE: optionaltype(stringtype()), ORDER: optionaltype(stringtype()), AXIS: optionaltype(stringtype()), WIDTH: optionaltype(anytype()), HEIGHT: optionaltype(anytype()), X: optionaltype(anytype()), Y: optionaltype(anytype()), SNAPSHOT: optionaltype(objecttype()), RENEGOTIATE: optionaltype(booleantype()) });
  OBEBUILDTYPE = messagetype('OBEBUILD', { DRAWN: arraytype(), OBJECTS: optionaltype(arraytype()), DECLARED: optionaltype(booleantype()) });
  OBELISTTYPE = messagetype('OBELIST', { BOARD: optionaltype(stringtype()) });
  OBEDIMENSIONTYPE = messagetype('OBEDIMENSION', { BOARDWIDTH: optionaltype(numbertype()), BOARDHEIGHT: optionaltype(numbertype()), VIEWPORTWIDTH: optionaltype(numbertype()), VIEWPORTHEIGHT: optionaltype(numbertype()) });
  OBEMEASURETYPE = messagetype('OBEMEASURE', { ID: stringtype(), SNAPSHOT: optionaltype(objecttype()), CONSTRAINWIDTH: optionaltype(numbertype()), FRESH: optionaltype(booleantype()) });
  OBECONTENTBUMPTYPE = messagetype('OBECONTENTBUMP', { ID: stringtype() });

  REGISTERACTORMESSAGE('OBJECTACTOR', OBECREATETYPE, OBJECTHANDLERCREATE);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEATTACHTYPE, OBJECTHANDLERATTACH);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEUPDATETYPE, OBJECTHANDLERUPDATE);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEQUERYTYPE, OBJECTHANDLERQUERY);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEDROPTYPE, OBJECTHANDLERDROP);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEWALKTYPE, OBJECTHANDLERWALK);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBESETPOSITIONTYPE, OBJECTHANDLERSETPOSITION);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBERESIZETYPE, OBJECTHANDLERRESIZE);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEFITTYPE, OBJECTHANDLERFIT);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEBUILDTYPE, OBJECTHANDLERBUILD);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBELISTTYPE, OBJECTHANDLERLIST);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEDIMENSIONTYPE, OBJECTHANDLERDIMENSION);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBEMEASURETYPE, OBJECTHANDLERMEASURE);
  REGISTERACTORMESSAGE('OBJECTACTOR', OBECONTENTBUMPTYPE, OBJECTHANDLERCONTENTBUMP);

  OBJECTBEHAVIOR = makebehaviour('OBJECTACTOR');
  REGISTERDISPATCH('OBJECTACTOR', OBJECTBEHAVIOR);
  REGISTERACTORSTATE('OBJECTACTOR', {});
}

function STARTOBJECTACTOR(options) {
  if (options !== undefined) {
    var lvl = (typeof verbositylevel === 'function') ? verbositylevel(options) : undefined;
    if (lvl !== undefined && typeof SETWORLDMAPVERBOSITY === 'function') SETWORLDMAPVERBOSITY(lvl);
    var resolvedlevel = (typeof resolvelevel === 'function') ? resolvelevel(lvl) : null;
    if (resolvedlevel !== null) OBJECTDEBUGSTATE.level = resolvedlevel;
  }
  return {
    GETSTATE: function () { return OBJECTSTATE.list(); },
    DISPATCH: function (message) { return DISPATCHTOACTOR('OBJECTACTOR', OBJECTBEHAVIOR, message); }
  };
}
