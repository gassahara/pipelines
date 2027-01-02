


















var OBJECTTYPES = Object.freeze({ BOARD: 'BOARD', CARD: 'CARD', TEXT: 'TEXT' });
var OBJECTKINDS = Object.freeze({ board: 'BOARD', modal: 'BOARD', card: 'CARD', text: 'TEXT', title: 'TEXT', button: 'TEXT', label: 'TEXT', input: 'TEXT', select: 'TEXT', animation: 'TEXT', writer: 'TEXT' });
var OBJECTFITMODES = Object.freeze(['fixed', 'autofit', 'refit']);
var OBJECTFITAXES = Object.freeze(['horizontal', 'vertical', 'both']);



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

function objectboxvalue(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return isFinite(value) ? value : null;
  var text = String(value);
  if (text.length > 0 && text.charAt(text.length - 1) === '%') return isFinite(parseFloat(text)) ? text : null;
  var num = parseFloat(text);
  return isFinite(num) ? num : null;
}

function objectresolvevalue(value, span) {
  var boxvalue = objectboxvalue(value);
  if (boxvalue === null) return null;
  if (typeof boxvalue === 'number') return boxvalue;
  var pct = parseFloat(boxvalue);
  var spannum = objectnumber(span, 0);
  return (isFinite(pct) && spannum > 0) ? Math.round(pct * spannum / 100) : null;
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
    var applied = resolvedbox[property];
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
    X: objectboxvalue(x),
    Y: objectboxvalue(y),
    WIDTH: objectboxvalue(w),
    HEIGHT: objectboxvalue(h)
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
  var wildcard = null;
  for (var i = 0; i < rules.length; i += 1) {
    var r = rules[i];
    if (r && r.tag === tag) return r;
    if (r && r.tag === '*' && wildcard === null) wildcard = r;
  }
  return wildcard || {};
}



var OBJECTSTORE = { records: Object.freeze({}), containerOf: Object.freeze({}) };

function objectcommitregister(spec) {
  var id = String(spec.ID);
  var prior = Object.prototype.hasOwnProperty.call(OBJECTSTORE.records, id) ? OBJECTSTORE.records[id] : null;
  var kindRaw = (typeof spec.KIND === 'string' && spec.KIND.length > 0) ? spec.KIND : (spec.TYPE || (prior ? prior.KIND : 'text'));
  var kind = Object.prototype.hasOwnProperty.call(OBJECTKINDS, kindRaw.toLowerCase()) ? kindRaw.toLowerCase() : kindRaw;
  var type = Object.prototype.hasOwnProperty.call(OBJECTKINDS, kind) ? OBJECTKINDS[kind] : OBJECTTYPES.TEXT;
  var tag = (typeof spec.TAG === 'string' && spec.TAG.length > 0) ? spec.TAG.toLowerCase() : (prior ? prior.TAG : 'div');
  var movableDef = (type === OBJECTTYPES.BOARD) ? false : true;
  var movable = (typeof spec.MOVABLE === 'boolean') ? spec.MOVABLE : (prior ? prior.MOVABLE : movableDef);
  var fit = (typeof spec.FIT === 'string' && OBJECTFITMODES.indexOf(spec.FIT) !== -1) ? spec.FIT : (prior ? prior.FIT : 'autofit');
  var fitaxis = (typeof spec.FITAXIS === 'string' && OBJECTFITAXES.indexOf(spec.FITAXIS) !== -1) ? spec.FITAXIS
    : ((typeof spec.AXIS === 'string' && OBJECTFITAXES.indexOf(spec.AXIS) !== -1) ? spec.AXIS : (prior ? prior.FITAXIS : 'both'));
  var origin = objectnormalizebox(spec.ORIGIN !== undefined ? spec.ORIGIN : spec.PLACE) || (prior ? prior.ORIGIN : null);
  var geometry = objectnormalizebox(spec.GEOMETRY) || origin;
  var policy = (spec.POLICY !== undefined && spec.POLICY !== null) ? objectfreezevalue(spec.POLICY) : (prior ? prior.POLICY : null);
  var enforcer = objectenforcerof(policy);
  var overlap = (spec.OVERLAP !== undefined) ? ((spec.OVERLAP === 1 || spec.OVERLAP === true || spec.OVERLAP === '1') ? 1 : 0) : (prior ? prior.OVERLAP : 0);
  var children = (type === OBJECTTYPES.BOARD || type === OBJECTTYPES.CARD)
    ? (Array.isArray(spec.CHILDREN) ? spec.CHILDREN.map(String) : (prior ? prior.CHILDREN.slice() : []))
    : [];

  var rec = Object.freeze({
    ID: id, KIND: kind, TYPE: type, TAG: tag, MOVABLE: movable, OVERLAP: overlap,
    POLICY: policy, ENFORCER: enforcer, FIT: fit, FITAXIS: fitaxis,
    ORIGIN: origin, GEOMETRY: geometry, CHILDREN: Object.freeze(children),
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
    ORIGIN: target.ORIGIN, GEOMETRY: target.GEOMETRY, CHILDREN: Object.freeze(kids),
    REF: target.REF, META: target.META
  });
  OBJECTSTORE = { records: Object.freeze(nextRecords), containerOf: Object.freeze(nextContainer) };
  return { APPLIED: true, TARGETID: String(targetId), CHILDREN: Object.freeze(kids.slice()) };
}

function objectcommitdetach(id) {
  var key = String(id);
  var had = Object.prototype.hasOwnProperty.call(OBJECTSTORE.records, key);
  var nextRecords = {};
  objectcopykeys(OBJECTSTORE.records, nextRecords);
  delete nextRecords[key];
  var prevOwner = Object.prototype.hasOwnProperty.call(OBJECTSTORE.containerOf, key) ? OBJECTSTORE.containerOf[key] : null;
  var nextContainer = {};
  objectcopykeys(OBJECTSTORE.containerOf, nextContainer);
  delete nextContainer[key];
  if (prevOwner && nextRecords[prevOwner]) {
    var p = nextRecords[prevOwner];
    nextRecords[prevOwner] = Object.freeze({
      ID: p.ID, KIND: p.KIND, TYPE: p.TYPE, TAG: p.TAG, MOVABLE: p.MOVABLE, OVERLAP: p.OVERLAP,
      POLICY: p.POLICY, ENFORCER: p.ENFORCER, FIT: p.FIT, FITAXIS: p.FITAXIS,
      ORIGIN: p.ORIGIN, GEOMETRY: p.GEOMETRY,
      CHILDREN: Object.freeze(p.CHILDREN.filter(function (c) { return c !== key; })),
      REF: p.REF, META: p.META
    });
  }
  OBJECTSTORE = { records: Object.freeze(nextRecords), containerOf: Object.freeze(nextContainer) };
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
    ORIGIN: (patch.ORIGIN !== undefined) ? objectnormalizebox(patch.ORIGIN) : rec.ORIGIN,
    GEOMETRY: (patch.GEOMETRY !== undefined) ? objectnormalizebox(patch.GEOMETRY) : rec.GEOMETRY,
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
  reset: function () { OBJECTSTORE = { records: Object.freeze({}), containerOf: Object.freeze({}) }; }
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
  var n = objectnumber(fontsize, 0);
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
      var w = ctx.measureText(word).width + (word.length > 1 ? spacing * (word.length - 1) : 0);
      return w;
    });
    var spacew = ctx.measureText(' ').width + spacing;
    var line = 0;
    var widest = 0;
    for (var i = 0; i < widths.length; i += 1) {
      var add = line === 0 ? widths[i] : widths[i] + spacew;
      if (maxw > 0 && line !== 0 && line + add > maxw) {
        if (line > widest) widest = line;
        line = widths[i];
        lines += 1;
      } else {
        line += add;
      }
    }
    if (line > widest) widest = line;
    width = widest;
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
    } catch (ignored) {   }
  }
  return (el.style && el.style[prop]) ? el.style[prop] : fallback;
}





function objectmeasurecontent(el, maxwidth, depth, acc) {
  var out = acc || { WIDTH: 0, HEIGHT: 0 };
  if (!el || typeof el.nodeType !== 'number' || depth > 12) return out;
  var guard = (typeof depth === 'number') ? depth : 0;

  if (el.nodeType === 3) {
    var parent = el.parentNode;
    var size = objectfontsize(objectstyleof(parent, 'fontSize', 16), 16);
    var font = objectstyleof(parent, 'fontFamily', 'sans-serif');
    var weight = objectstyleof(parent, 'fontWeight', '400');
    var spacing = objectnumber(objectstyleof(parent, 'letterSpacing', '0'), 0);
    var lineh = objectnumber(objectstyleof(parent, 'lineHeight', 'normal'), size * 1.2);
    var measured = objectmeasuretext(el.nodeValue, weight + ' ' + size + 'px ' + font, spacing, maxwidth, lineh, size);
    return { WIDTH: Math.max(out.WIDTH, measured.WIDTH), HEIGHT: out.HEIGHT + measured.HEIGHT };
  }
  if (el.nodeType !== 1) return out;

  var display = objectstyleof(el, 'display', 'block');
  var selfw = 0;
  var selfh = 0;
  if (display !== 'none') {
    var children = el.childNodes;
    var inner = { WIDTH: 0, HEIGHT: 0 };
    for (var i = 0; i < children.length; i += 1) {
      inner = objectmeasurecontent(children[i], maxwidth, guard + 1, inner);
    }
    selfw = inner.WIDTH;
    selfh = inner.HEIGHT;
  }
  var ml = objectnumber(objectstyleof(el, 'marginLeft', '0'), 0);
  var mr = objectnumber(objectstyleof(el, 'marginRight', '0'), 0);
  var mt = objectnumber(objectstyleof(el, 'marginTop', '0'), 0);
  var mb = objectnumber(objectstyleof(el, 'marginBottom', '0'), 0);
  var pw = objectnumber(objectstyleof(el, 'paddingLeft', '0'), 0) + objectnumber(objectstyleof(el, 'paddingRight', '0'), 0);
  var ph = objectnumber(objectstyleof(el, 'paddingTop', '0'), 0) + objectnumber(objectstyleof(el, 'paddingBottom', '0'), 0);
  var fixedw = objectstyleof(el, 'width', '');
  var fixedh = objectstyleof(el, 'height', '');
  var width = (fixedw && objectnumber(fixedw, null) !== null) ? objectnumber(fixedw, 0) : (selfw + pw + ml + mr);
  var height = (fixedh && objectnumber(fixedh, null) !== null) ? objectnumber(fixedh, 0) : (selfh + ph + mt + mb);
  return { WIDTH: Math.max(out.WIDTH, width), HEIGHT: out.HEIGHT + height };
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









function OBJECTLAYOUTNEGOTIATE(children, parentBox, gap) {
  var gapv = (typeof gap === 'number' && gap >= 0) ? gap : 16;
  var availW = objectresolvevalue(parentBox && parentBox.WIDTH, 0) || 0;
  var availH = objectresolvevalue(parentBox && parentBox.HEIGHT, 0) || 0;
  var originX = objectresolvevalue(parentBox && parentBox.X, availW) || 0;
  var originY = objectresolvevalue(parentBox && parentBox.Y, availH) || 0;
  var entries = (children || []).map(function (entry) {
    return {
      ID: entry && entry.ID,
      FIT: (entry && entry.FIT) || 'autofit',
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
    var y = gy;
    var guard = 0;
    while (guard < entries.length + 1) {
      guard += 1;
      var hit = settled.filter(function (s) {
        return gx < s.X + s.WIDTH && gx + ew > s.X && y < s.Y + s.HEIGHT && y + eh > s.Y;
      })[0];
      if (!hit) break;
      y = hit.Y + hit.HEIGHT + gapv;
    }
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
      FIT: rec ? rec.FIT : 'autofit',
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
  var requestedbox = { MODE: rec.GEOMETRY ? rec.GEOMETRY.MODE : 'flow', X: rec.GEOMETRY ? rec.GEOMETRY.X : null, Y: rec.GEOMETRY ? rec.GEOMETRY.Y : null, WIDTH: rec.GEOMETRY ? rec.GEOMETRY.WIDTH : null, HEIGHT: rec.GEOMETRY ? rec.GEOMETRY.HEIGHT : null, TAG: rec.TAG };
  var resolved = OBJECTGEOMETRYRESOLVE(rec.ENFORCER, requestedbox, 0, 0);
  geometrymapwrite(rec.ID, resolved);
  var overrides = objectboxoverrides(rec.ID, rec.ENFORCER, requestedbox, resolved, 0, 0);
  if (parent) layoutmapwrite(parent, (rec.CHILDREN || []), rec.ENFORCER.GAP);
  return { RESPONSE: Object.freeze({ APPLIED: true, ID: rec.ID, TYPE: rec.TYPE, KIND: rec.KIND, FIT: rec.FIT, FITAXIS: rec.FITAXIS, ENFORCER: rec.ENFORCER, GEOMETRY: resolved, OVERRIDES: Object.freeze(overrides) }) };
}

function OBJECTHANDLERATTACH(env, args) {
  var targetId = String(args.TARGET);
  var result = OBJECTSTATE.attach(targetId, Array.isArray(args.CHILDREN) ? args.CHILDREN : []);
  if (result.APPLIED !== true) return { RESPONSE: Object.freeze(result) };
  var target = OBJECTSTATE.get(targetId);
  var layout = layoutmapwrite(targetId, result.CHILDREN, target.ENFORCER.GAP);
  objectmirrorattach(targetId, result.CHILDREN);
  var negotiation = objectnegotiatewithoverrides(targetId);
  var plan = negotiation.PLAN;
  plan.forEach(function (p) { geometrymapwrite(p.ID, Object.freeze({ MODE: 'placed', X: p.X, Y: p.Y, WIDTH: p.WIDTH, HEIGHT: p.HEIGHT })); });
  return { RESPONSE: Object.freeze({ APPLIED: true, TARGETID: targetId, CHILDREN: layout.CHILDREN, PLAN: plan, OVERRIDES: negotiation.OVERRIDES }) };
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
  return { RESPONSE: Object.freeze({ FOUND: true, RECORD: rec, GEOMETRY: geometrymapread(id), LAYOUT: layoutmapread(id) }) };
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
  var withChildren = rec.CHILDREN.reduce(function (inner, cid) { return objectwalkrec(cid, depth + 1, inner); }, acc.concat([node]));
  return withChildren;
}

function OBJECTHANDLERWALK(env, args) {
  var roots = Object.keys(OBJECTSTORE.records).filter(function (rid) { return !OBJECTSTORE.containerOf[rid]; });
  var nodes = roots.reduce(function (acc, rid) { return objectwalkrec(rid, 0, acc); }, []);
  return { RESPONSE: Object.freeze({ ROOTS: Object.freeze(roots.slice()), NODES: Object.freeze(nodes), COUNT: nodes.length }) };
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
  var parentGeo = parent ? geometrymapread(parent) : null;
  var parentWidth = parentGeo ? parentGeo.WIDTH : 0;
  var parentHeight = parentGeo ? parentGeo.HEIGHT : 0;
  var resolved = OBJECTGEOMETRYRESOLVE(rec.ENFORCER, candidate, parentWidth, parentHeight);
  geometrymapwrite(id, resolved);
  objectmirrorprops(id, { GEOMETRY: resolved });
  var negotiation = (parent && !objectoverlapallowed(rec, args)) ? objectnegotiatewithoverrides(parent) : null;
  var plan = negotiation ? negotiation.PLAN : Object.freeze([resolved]);
  var overrides = objectboxoverrides(id, rec.ENFORCER, candidate, resolved, parentWidth, parentHeight).concat(negotiation ? negotiation.OVERRIDES : []);
  return { RESPONSE: Object.freeze({ APPLIED: true, ID: id, GEOMETRY: resolved, PLAN: plan, OVERRIDES: Object.freeze(overrides) }) };
}

function OBJECTHANDLERRESIZE(env, args) {
  var id = String(args.ID);
  var rec = OBJECTSTATE.get(id);
  if (!rec) return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown object: ' + id, CODE: 'OBJECTUNKNOWN' }) };
  var prior = geometrymapread(id) || rec.GEOMETRY || { X: 0, Y: 0, WIDTH: null, HEIGHT: null };
  var parent = OBJECTSTATE.containerOf(id);
  var parentGeo = parent ? geometrymapread(parent) : null;
  var candidate = Object.freeze({
    MODE: prior.MODE || 'flow',
    X: prior.X,
    Y: prior.Y,
    WIDTH: (args.WIDTH !== undefined && args.WIDTH !== null) ? args.WIDTH : prior.WIDTH,
    HEIGHT: (args.HEIGHT !== undefined && args.HEIGHT !== null) ? args.HEIGHT : prior.HEIGHT,
    TAG: rec.TAG
  });
  var parentWidth = parentGeo ? parentGeo.WIDTH : 0;
  var parentHeight = parentGeo ? parentGeo.HEIGHT : 0;
  var resolved = OBJECTGEOMETRYRESOLVE(rec.ENFORCER, candidate, parentWidth, parentHeight);
  geometrymapwrite(id, resolved);
  objectmirrorprops(id, { GEOMETRY: resolved });
  var negotiation = (parent && !objectoverlapallowed(rec, args)) ? objectnegotiatewithoverrides(parent) : null;
  var plan = negotiation ? negotiation.PLAN : Object.freeze([resolved]);
  var overrides = objectboxoverrides(id, rec.ENFORCER, candidate, resolved, parentWidth, parentHeight).concat(negotiation ? negotiation.OVERRIDES : []);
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

  if (mode === 'fixed') {
    var origin = updated.ORIGIN;
    var priorfixed = geometrymapread(id) || updated.GEOMETRY || {};
    var fixedel = (typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(id) : null;
    var fixedrect = (fixedel && typeof fixedel.getBoundingClientRect === 'function') ? fixedel.getBoundingClientRect() : null;
    var fixedparent = OBJECTSTATE.containerOf(id);
    var fixedparentgeo = fixedparent ? geometrymapread(fixedparent) : null;
    var fixedparentel = (fixedparent && typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(String(fixedparent)) : null;
    var fixedparentwidth = objectresolvevalue(fixedparentgeo && fixedparentgeo.WIDTH, 0);
    if (!(fixedparentwidth > 0) && fixedparentel) fixedparentwidth = objectnumber(fixedparentel.clientWidth, 0);
    var fixedparentheight = objectresolvevalue(fixedparentgeo && fixedparentgeo.HEIGHT, 0);
    if (!(fixedparentheight > 0) && fixedparentel) fixedparentheight = objectnumber(fixedparentel.clientHeight, 0);
    var fixedcontent = fixedel ? objectmeasurecontent(fixedel, 0, 0, null) : { WIDTH: 0, HEIGHT: 0 };
    var originwidth = objectresolvevalue(origin && origin.WIDTH, fixedparentwidth || 0);
    var originheight = objectresolvevalue(origin && origin.HEIGHT, fixedparentheight || 0);
    var originx = objectresolvevalue(origin && origin.X, fixedparentwidth || 0);
    var originy = objectresolvevalue(origin && origin.Y, fixedparentheight || 0);
    function pickdim(argval, originval, priorval, rectval, contentval) {
      if (argval !== null && argval !== undefined) return argval;
      if (originval !== null && originval !== undefined) return originval;
      var priorresolved = objectresolvevalue(priorval, 0);
      if (priorresolved !== null && priorresolved > 0) return priorresolved;
      if (rectval !== null && rectval !== undefined && rectval > 0) return rectval;
      return contentval > 0 ? contentval : null;
    }
    var fixedbox = {
      MODE: (origin && origin.MODE) || priorfixed.MODE || 'flow',
      X: (args.X !== null && args.X !== undefined) ? args.X : (originx !== null ? originx : priorfixed.X),
      Y: (args.Y !== null && args.Y !== undefined) ? args.Y : (originy !== null ? originy : priorfixed.Y),
      WIDTH: pickdim(args.WIDTH, originwidth, priorfixed.WIDTH, fixedrect && fixedrect.width, fixedcontent.WIDTH),
      HEIGHT: pickdim(args.HEIGHT, originheight, priorfixed.HEIGHT, fixedrect && fixedrect.height, fixedcontent.HEIGHT),
      TAG: updated.TAG
    };
    var resolvedFixed = OBJECTGEOMETRYRESOLVE(updated.ENFORCER, fixedbox, fixedparentwidth || 0, fixedparentheight || 0);
    geometrymapwrite(id, resolvedFixed);
    objectmirrorprops(id, { GEOMETRY: resolvedFixed });
    var fixednegotiation = (fixedparent && !objectoverlapallowed(updated, args)) ? objectnegotiatewithoverrides(fixedparent) : null;
    var fixedplan = fixednegotiation ? fixednegotiation.PLAN : Object.freeze([resolvedFixed]);
    var fixedoverrides = objectboxoverrides(id, updated.ENFORCER, fixedbox, resolvedFixed, fixedparentwidth || 0, fixedparentheight || 0).concat(fixednegotiation ? fixednegotiation.OVERRIDES : []);
    return { RESPONSE: Object.freeze({ APPLIED: true, ID: id, FIT: mode, AXIS: axis, GEOMETRY: resolvedFixed, PLAN: fixedplan, REASON: 'fixed-anchor', OVERRIDES: Object.freeze(fixedoverrides) }) };
  }

  var el = (typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(id) : null;
  var prior = geometrymapread(id) || updated.GEOMETRY || { X: 0, Y: 0, WIDTH: null, HEIGHT: null };
  var content = el ? objectmeasurecontent(el, 0, 0, null) : { WIDTH: 0, HEIGHT: 0 };
  var wantW = (args.WIDTH !== null && args.WIDTH !== undefined) ? args.WIDTH : (((axis === 'horizontal' || axis === 'both') && content.WIDTH > 0) ? content.WIDTH : prior.WIDTH);
  var wantH = (args.HEIGHT !== null && args.HEIGHT !== undefined) ? args.HEIGHT : (((axis === 'vertical' || axis === 'both') && content.HEIGHT > 0) ? content.HEIGHT : prior.HEIGHT);
  if (mode === 'refit' && updated.ENFORCER.ALLOWSHRINK === false) {
    if (wantW < objectnumber(prior.WIDTH, 0)) wantW = objectnumber(prior.WIDTH, 0);
    if (wantH < objectnumber(prior.HEIGHT, 0)) wantH = objectnumber(prior.HEIGHT, 0);
  }
  var parent = OBJECTSTATE.containerOf(id);
  var parentGeo = parent ? geometrymapread(parent) : null;
  var parentWidth = parentGeo ? parentGeo.WIDTH : 0;
  var parentHeight = parentGeo ? parentGeo.HEIGHT : 0;
  var wantbox = { MODE: prior.MODE || 'flow', X: prior.X, Y: prior.Y, WIDTH: wantW, HEIGHT: wantH, TAG: updated.TAG };
  var resolved = OBJECTGEOMETRYRESOLVE(updated.ENFORCER, wantbox, parentWidth, parentHeight);
  geometrymapwrite(id, resolved);
  objectmirrorprops(id, { GEOMETRY: resolved });
  var negotiation = (parent && !objectoverlapallowed(updated, args)) ? objectnegotiatewithoverrides(parent) : null;
  var plan = negotiation ? negotiation.PLAN : Object.freeze([resolved]);
  var overrides = objectboxoverrides(id, updated.ENFORCER, wantbox, resolved, parentWidth, parentHeight).concat(negotiation ? negotiation.OVERRIDES : []);
  return { RESPONSE: Object.freeze({ APPLIED: true, ID: id, FIT: mode, AXIS: axis, CONTENT: content, GEOMETRY: resolved, PLAN: plan, OVERRIDES: Object.freeze(overrides) }) };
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
      X: (entry.X !== undefined && entry.X !== null) ? objectnumber(entry.X, null) : null,
      Y: (entry.Y !== undefined && entry.Y !== null) ? objectnumber(entry.Y, null) : null,
      WIDTH: (entry.WIDTH !== undefined && entry.WIDTH !== null) ? objectnumber(entry.WIDTH, null) : null,
      HEIGHT: (entry.HEIGHT !== undefined && entry.HEIGHT !== null) ? objectnumber(entry.HEIGHT, null) : null,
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
      ID: rec.ID, X: geo.X, Y: geo.Y, WIDTH: geo.WIDTH, HEIGHT: geo.HEIGHT,
      FIT: rec.FIT || 'autofit', FITAXIS: rec.FITAXIS || 'both', ENFORCER: rec.ENFORCER || null,
      Z: (geo.Z !== undefined && geo.Z !== null) ? geo.Z : 0, MODE: geo.MODE || 'flow'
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

var OBJECTBEHAVIOR;

function objectactorregister() {
  OBECREATETYPE = messagetype('OBECREATE', {
    ID: stringtype(), MARKUP: optionaltype(stringtype()), TAG: optionaltype(stringtype()),
    KIND: optionaltype(stringtype()), TYPE: optionaltype(stringtype()), MOVABLE: optionaltype(booleantype()),
    FIT: optionaltype(stringtype()), FITAXIS: optionaltype(stringtype()), AXIS: optionaltype(stringtype()),
    POLICY: optionaltype(anytype()), OVERLAP: optionaltype(anytype()), PLACE: optionaltype(objecttype()), STYLE: optionaltype(objecttype()),
    PARENT: optionaltype(stringtype()), CHILDREN: optionaltype(arraytype()),
    ORIGIN: optionaltype(objecttype()), GEOMETRY: optionaltype(objecttype()),
    REF: optionaltype(anytype()), META: optionaltype(objecttype())
  });
  OBEATTACHTYPE = messagetype('OBEATTACH', { TARGET: stringtype(), CHILDREN: arraytype() });
  OBEUPDATETYPE = messagetype('OBEUPDATE', { ID: stringtype(), FIT: optionaltype(stringtype()), FITAXIS: optionaltype(stringtype()) });
  OBEQUERYTYPE = messagetype('OBEQUERY', { ID: stringtype() });
  OBEDROPTYPE = messagetype('OBEDROP', { ID: stringtype() });
  OBEWALKTYPE = messagetype('OBEWALK', {});
  OBESETPOSITIONTYPE = messagetype('OBESETPOSITION', { ID: stringtype(), VALUE: optionaltype(objecttype()), OVERLAP: optionaltype(anytype()) });
  OBERESIZETYPE = messagetype('OBERESIZE', { ID: stringtype(), WIDTH: optionaltype(anytype()), HEIGHT: optionaltype(anytype()), OVERLAP: optionaltype(anytype()) });
  OBEFITTYPE = messagetype('OBEFIT', { ID: stringtype(), MODE: optionaltype(stringtype()), ORDER: optionaltype(stringtype()), AXIS: optionaltype(stringtype()), WIDTH: optionaltype(anytype()), HEIGHT: optionaltype(anytype()), X: optionaltype(anytype()), Y: optionaltype(anytype()), RENEGOTIATE: optionaltype(booleantype()) });
  OBEBUILDTYPE = messagetype('OBEBUILD', { DRAWN: arraytype(), OBJECTS: optionaltype(arraytype()), DECLARED: optionaltype(booleantype()) });
  OBELISTTYPE = messagetype('OBELIST', { BOARD: optionaltype(stringtype()) });
  OBEDIMENSIONTYPE = messagetype('OBEDIMENSION', { BOARDWIDTH: optionaltype(numbertype()), BOARDHEIGHT: optionaltype(numbertype()), VIEWPORTWIDTH: optionaltype(numbertype()), VIEWPORTHEIGHT: optionaltype(numbertype()) });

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
