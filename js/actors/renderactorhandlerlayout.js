var CHECKOVERFLOWTYPE = messagetype('CHECKOVERFLOW', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CORRECTOVERFLOWTYPE = messagetype('CORRECTOVERFLOW', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CHECKSPACINGTYPE = messagetype('CHECKSPACING', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CORRECTSPACINGTYPE = messagetype('CORRECTSPACING', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CHECKOVERLAPTYPE = messagetype('CHECKOVERLAP', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CORRECTOVERLAPTYPE = messagetype('CORRECTOVERLAP', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CHECKSCROLLABILITYTYPE = messagetype('CHECKSCROLLABILITY', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CORRECTSCROLLABILITYTYPE = messagetype('CORRECTSCROLLABILITY', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CHECKCONTROLLEDOVERLAYTYPE = messagetype('CHECKCONTROLLEDOVERLAY', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CORRECTCONTROLLEDOVERLAYTYPE = messagetype('CORRECTCONTROLLEDOVERLAY', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var REWRITESTYLEATTRSTYPE = messagetype('REWRITESTYLEATTRS', {
  ID: stringtype(),
  RULES: arraytype(),
  AXES: optionaltype(arraytype())
});
var CONSOLIDATESTYLESTYPE = messagetype('CONSOLIDATESTYLES', {
  ID: stringtype(),
  SAFEPROPS: optionaltype(arraytype())
});
var PANELAYOUTTYPE = messagetype('PANELAYOUT', {
  ID: stringtype(),
  SHAPE: stringtype(),
  VIEWPORT: objecttype(),
  HEIGHT: optionaltype(anytype()),
  FORCE: optionaltype(booleantype())
});

REGISTERMESSAGETYPE(CHECKOVERFLOWTYPE);
REGISTERMESSAGETYPE(CORRECTOVERFLOWTYPE);
REGISTERMESSAGETYPE(CHECKSPACINGTYPE);
REGISTERMESSAGETYPE(CORRECTSPACINGTYPE);
REGISTERMESSAGETYPE(CHECKOVERLAPTYPE);
REGISTERMESSAGETYPE(CORRECTOVERLAPTYPE);
REGISTERMESSAGETYPE(CHECKSCROLLABILITYTYPE);
REGISTERMESSAGETYPE(CORRECTSCROLLABILITYTYPE);
REGISTERMESSAGETYPE(CHECKCONTROLLEDOVERLAYTYPE);
REGISTERMESSAGETYPE(CORRECTCONTROLLEDOVERLAYTYPE);
REGISTERMESSAGETYPE(REWRITESTYLEATTRSTYPE);
REGISTERMESSAGETYPE(CONSOLIDATESTYLESTYPE);
REGISTERMESSAGETYPE(PANELAYOUTTYPE);












function RENDERHANDLER_CHECKOVERFLOW(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  var OPTS = ARGS.OPTIONS || {};
  var VW = (typeof OPTS.viewportwidth === 'number' && OPTS.viewportwidth > 0) ? OPTS.viewportwidth : SUDETECTVIEWPORTWIDTH();
  if (VW === null) return { RESPONSE: { SKIPPED: 'viewport-undetectable' } };
  var CW = OPTS.containerwidths || {};
  var SC = getstylizercore();
  if (!SC) return MISSINGCORE();
  return { RESPONSE: { VIOLATIONS: LCCHECKOVERFLOWDOC(ROOT, VW, CW, SC) } };
}

function RENDERHANDLER_CORRECTOVERFLOW(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  var OPTS = ARGS.OPTIONS || {};
  var VW = (typeof OPTS.viewportwidth === 'number' && OPTS.viewportwidth > 0) ? OPTS.viewportwidth : SUDETECTVIEWPORTWIDTH();
  if (VW === null) return { RESPONSE: { SKIPPED: 'viewport-undetectable' } };
  var CW = OPTS.containerwidths || {};
  var SC = getstylizercore();
  if (!SC) return MISSINGCORE();
  var RESULT = LCCORRECTOVERFLOWDOC(ROOT, VW, CW, SC);
  return CORRECTIONRESPONSE(RESULT);
}

function RENDERHANDLER_CHECKSPACING(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  var OPTS = ARGS.OPTIONS || {};
  var MINGAP = (typeof OPTS.mingap === 'number') ? OPTS.mingap : 12;
  var SC = getstylizercore();
  if (!SC) return MISSINGCORE();
  var V = LCCHECKSPACINGDOC(ROOT, MINGAP, SC);
  return { RESPONSE: { VIOLATIONS: V.map(function(x) { return { ELEMENTA: x.elementa.tagName + (x.elementa.id ? '#' + x.elementa.id : ''), ELEMENTB: x.elementb.tagName + (x.elementb.id ? '#' + x.elementb.id : ''), GAP: x.gap }; }) } };
}

function RENDERHANDLER_CORRECTSPACING(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  var OPTS = ARGS.OPTIONS || {};
  var MINGAP = (typeof OPTS.mingap === 'number') ? OPTS.mingap : 12;
  var SC = getstylizercore();
  if (!SC) return MISSINGCORE();
  var RESULT = LCCORRECTSPACINGDOC(ROOT, MINGAP, SC);
  return CORRECTIONRESPONSE(RESULT);
}

function RENDERHANDLER_CHECKOVERLAP(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  return { RESPONSE: { VIOLATIONS: LCCHECKOVERLAPDOC(ROOT) } };
}

function RENDERHANDLER_CORRECTOVERLAP(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  var RESULT = LCCORRECTOVERLAPDOC(ROOT);
  return CORRECTIONRESPONSE(RESULT);
}

function RENDERHANDLER_CHECKSCROLLABILITY(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  return { RESPONSE: { VIOLATIONS: LCCHECKSCROLLABILITYDOC(ROOT) } };
}

function RENDERHANDLER_CORRECTSCROLLABILITY(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  var RESULT = LCCORRECTSCROLLABILITYDOC(ROOT);
  return CORRECTIONRESPONSE(RESULT);
}

function RENDERHANDLER_CHECKCONTROLLEDOVERLAY(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  return { RESPONSE: { VIOLATIONS: LCCHECKCONTROLLEDOVERLAYDOC(ROOT) } };
}

function RENDERHANDLER_CORRECTCONTROLLEDOVERLAY(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  var RESULT = LCCORRECTCONTROLLEDOVERLAYDOC(ROOT);
  return CORRECTIONRESPONSE(RESULT);
}

function RENDERHANDLER_REWRITESTYLEATTRS(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  var SC = getstylizercore();
  return { RESPONSE: { APPLIED: SUREWRITESTYLEATTRS(ROOT, ARGS.RULES || [], SC, ARGS.AXES || []) } };
}

function RENDERHANDLER_CONSOLIDATESTYLES(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return SKIPPEDELEMENT(ARGS.ID);
  var SC = getstylizercore();
  var SAFEPROPS = ARGS.SAFEPROPS || (SC && SC.createstylizerconstants ? SC.createstylizerconstants().safeprops : null);
  return { RESPONSE: { APPLIED: SUCONSOLIDATESTYLES(ROOT, SAFEPROPS, SC) } };
}

function RENDERHANDLER_PANELAYOUT(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function() { return null; });
  if (!EL) return { RESPONSE: { APPLIED: false, SKIPPED: 'element not found: ' + ARGS.ID } };
  if (EL.getAttribute('data-panel-layout') !== null && ARGS.FORCE !== true) {
    return { RESPONSE: { APPLIED: false, SKIPPED: 'panel-managed:' + ARGS.ID } };
  }
  var SC = getstylizercore();
  if (!SC || typeof SC.computepanemaxwidth !== 'function') return { RESPONSE: { ERROR: 'stylizercore.computepanemaxwidth unavailable' } };
  var VIEWPORT = ARGS.VIEWPORT || {};
  var VW = (typeof VIEWPORT.VIEWPORTWIDTH === 'number' && VIEWPORT.VIEWPORTWIDTH > 0) ? VIEWPORT.VIEWPORTWIDTH : SUDETECTVIEWPORTWIDTH();
  if (VW === null) return { RESPONSE: { SKIPPED: 'viewport-undetectable' } };
  var SHAPE = ARGS.SHAPE === 'row' ? 'row' : 'column';
  var ROLE = SHAPE === 'row' ? 'app-shell' : 'reading-column';
  var SPACING = SC.computebasespacing(VW);
  var MAXW = SC.computepanemaxwidth(VW, ROLE);
  EL.style.maxWidth = MAXW;
  EL.style.margin = '0 auto';
  EL.style.display = 'flex';
  EL.style.flexDirection = SHAPE;
  EL.style.gap = SPACING.gap + 'px';
  var HEIGHTAPPLIED = null;
  if (ARGS.HEIGHT === 'viewport') {
    var VH = SUDETECTVIEWPORTHEIGHT();
    if (VH !== null) { EL.style.height = VH + 'px'; HEIGHTAPPLIED = VH; }
  } else if (typeof ARGS.HEIGHT === 'number' && ARGS.HEIGHT > 0) {
    EL.style.height = ARGS.HEIGHT + 'px';
    HEIGHTAPPLIED = ARGS.HEIGHT;
  }
  return { RESPONSE: { APPLIED: true, MAXWIDTH: MAXW, SHAPE: SHAPE, ROLE: ROLE, HEIGHT: HEIGHTAPPLIED } };
}

REGISTERACTORMESSAGE('RENDERACTOR', CHECKOVERFLOWTYPE,
  RENDERHANDLER_CHECKOVERFLOW);
REGISTERACTORMESSAGE('RENDERACTOR', CORRECTOVERFLOWTYPE,
  RENDERHANDLER_CORRECTOVERFLOW);
REGISTERACTORMESSAGE('RENDERACTOR', CHECKSPACINGTYPE,
  RENDERHANDLER_CHECKSPACING);
REGISTERACTORMESSAGE('RENDERACTOR', CORRECTSPACINGTYPE,
  RENDERHANDLER_CORRECTSPACING);
REGISTERACTORMESSAGE('RENDERACTOR', CHECKOVERLAPTYPE,
  RENDERHANDLER_CHECKOVERLAP);
REGISTERACTORMESSAGE('RENDERACTOR', CORRECTOVERLAPTYPE,
  RENDERHANDLER_CORRECTOVERLAP);
REGISTERACTORMESSAGE('RENDERACTOR', CHECKSCROLLABILITYTYPE,
  RENDERHANDLER_CHECKSCROLLABILITY);
REGISTERACTORMESSAGE('RENDERACTOR', CORRECTSCROLLABILITYTYPE,
  RENDERHANDLER_CORRECTSCROLLABILITY);
REGISTERACTORMESSAGE('RENDERACTOR', CHECKCONTROLLEDOVERLAYTYPE,
  RENDERHANDLER_CHECKCONTROLLEDOVERLAY);
REGISTERACTORMESSAGE('RENDERACTOR', CORRECTCONTROLLEDOVERLAYTYPE,
  RENDERHANDLER_CORRECTCONTROLLEDOVERLAY);
REGISTERACTORMESSAGE('RENDERACTOR', REWRITESTYLEATTRSTYPE,
  RENDERHANDLER_REWRITESTYLEATTRS);
REGISTERACTORMESSAGE('RENDERACTOR', CONSOLIDATESTYLESTYPE,
  RENDERHANDLER_CONSOLIDATESTYLES);
REGISTERACTORMESSAGE('RENDERACTOR', PANELAYOUTTYPE,
		     RENDERHANDLER_PANELAYOUT);

function CORRECTIONRESPONSE(RESULT) {
  return { RESPONSE: { APPLIED: RESULT.applied, CONVERGED: RESULT.converged } };
}

function MISSINGCORE() {
  return { RESPONSE: { ERROR: 'stylizercore unavailable' } };
}

var LAYOUTRECTIFYTYPE = messagetype('LAYOUTRECTIFY', {
  RULES: optionaltype(objecttype()),
  CENSUS: optionaltype(objecttype()),
  VALUE: optionaltype(objecttype()),
  PASS: optionaltype(numbertype())
});

REGISTERMESSAGETYPE(LAYOUTRECTIFYTYPE);

var LAYOUTRULEDEFAULTS = Object.freeze({
    minwidth: 0,
    minheight: 0,
    maxwidth: Infinity,
    maxheight: Infinity,
    bounds: Object.freeze({ left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity }),
    overlap: 'ban',
    overlapallow: Object.freeze([]),
    gap: 0,
    others: Object.freeze([]),
    obligations: Object.freeze([]),
    axis: 'x-first'
});

var LAYOUTRELATIONS = Object.freeze(['left-of', 'right-of', 'above', 'below', 'next-to', 'behind', 'front-of']);

var LAYOUTRECTKEYS = Object.freeze({
    left: Object.freeze(['LEFT', 'left', 'X', 'x']),
    top: Object.freeze(['TOP', 'top', 'Y', 'y']),
    width: Object.freeze(['WIDTH', 'width']),
    height: Object.freeze(['HEIGHT', 'height']),
    z: Object.freeze(['Z', 'z'])
});

function layoutrectfail(code, detail) {
    var err = new Error('[LAYOUT] ' + code + ': ' + detail);
    err.diagnostic = { KIND: 'layout-' + code.toLowerCase(), CODE: code, DETAIL: detail };
    return err;
}

function layoutisnumber(value) {
    return typeof value === 'number' && !isNaN(value);
}

function layoutclamp(value, low, high) {
    if (value < low) return low;
    if (value > high) return high;
    return value;
}

function layoutpick(source, label, field, required) {
    var keys = LAYOUTRECTKEYS[field];
    var present = keys.filter(function (key) {
        return Object.prototype.hasOwnProperty.call(source, key);
    });
    if (present.length === 0) {
        if (required === true) throw layoutrectfail('RECT_INVALID', label + ' carries none of ' + keys.join(', '));
        return null;
    }
    var first = source[present[0]];
    if (!layoutisnumber(first)) throw layoutrectfail('RECT_INVALID', label + '.' + present[0] + ' is not a number');
    present.forEach(function (key) {
        if (!layoutisnumber(source[key])) throw layoutrectfail('RECT_INVALID', label + '.' + key + ' is not a number');
        if (source[key] !== first) {
            throw layoutrectfail('RECT_INCONSISTENT', label + '.' + key + ' (' + source[key] + ') disagrees with ' + present[0] + ' (' + first + ')');
        }
    });
    return { keys: present, value: first };
}

function layoutderivedcheck(source, label, geometry) {
    var right = geometry.left + geometry.width;
    var bottom = geometry.top + geometry.height;
    function checkone(key, expected) {
        if (!Object.prototype.hasOwnProperty.call(source, key)) return;
        if (!layoutisnumber(source[key])) throw layoutrectfail('RECT_INVALID', label + '.' + key + ' is not a number');
        if (source[key] !== expected) {
            throw layoutrectfail('RECT_INCONSISTENT', label + '.' + key + ' (' + source[key] + ') is not ' + expected);
        }
    }
    checkone('RIGHT', right);
    checkone('right', right);
    checkone('BOTTOM', bottom);
    checkone('bottom', bottom);
}

function layoutrectread(source, label) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) {
        throw layoutrectfail('RECT_INVALID', label + ' is not an object');
    }
    var left = layoutpick(source, label, 'left', true);
    var top = layoutpick(source, label, 'top', true);
    var width = layoutpick(source, label, 'width', true);
    var height = layoutpick(source, label, 'height', true);
    var z = layoutpick(source, label, 'z', false);
    var geometry = {
        left: left.value,
        top: top.value,
        width: width.value,
        height: height.value,
        id: (source.ID !== undefined) ? source.ID : ((source.id !== undefined) ? source.id : null),
        z: (z === null) ? 0 : z.value,
        fields: {
            left: left.keys,
            top: top.keys,
            width: width.keys,
            height: height.keys,
            z: (z === null) ? [] : z.keys
        }
    };
    layoutderivedcheck(source, label, geometry);
    return geometry;
}

function layoutrectwrite(source, geometry) {
    var out = {};
    Object.keys(source).forEach(function (key) { out[key] = source[key]; });
    function writefield(field, value) {
        geometry.fields[field].forEach(function (key) { out[key] = value; });
    }
    writefield('left', geometry.left);
    writefield('top', geometry.top);
    writefield('width', geometry.width);
    writefield('height', geometry.height);
    writefield('z', geometry.z);
    if (Object.prototype.hasOwnProperty.call(source, 'RIGHT')) out.RIGHT = geometry.left + geometry.width;
    if (Object.prototype.hasOwnProperty.call(source, 'right')) out.right = geometry.left + geometry.width;
    if (Object.prototype.hasOwnProperty.call(source, 'BOTTOM')) out.BOTTOM = geometry.top + geometry.height;
    if (Object.prototype.hasOwnProperty.call(source, 'bottom')) out.bottom = geometry.top + geometry.height;
    return out;
}

function layoutobligation(obligation, index, others) {
    var label = 'obligations[' + index + ']';
    if (!obligation || typeof obligation !== 'object' || Array.isArray(obligation)) {
        throw layoutrectfail('OBLIGATION_INVALID', label + ' is not an object');
    }
    var relation = obligation.relation;
    if (LAYOUTRELATIONS.indexOf(relation) === -1) {
        throw layoutrectfail('OBLIGATION_INVALID', label + '.relation ' + String(relation) + ' is not one of ' + LAYOUTRELATIONS.join(', '));
    }
    if (relation === 'next-to') relation = 'right-of';
    var target = obligation.target;
    var rect = null;
    if (typeof target === 'string') {
        others.forEach(function (candidate) {
            if (rect === null && candidate.id === target) rect = candidate;
        });
        if (rect === null) throw layoutrectfail('TARGET_UNRESOLVED', label + '.target names no rect in others: ' + target);
    } else {
        rect = layoutrectread(target, label + '.target');
    }
    var gap = null;
    if (obligation.gap !== undefined) {
        if (!layoutisnumber(obligation.gap) || obligation.gap < 0) {
            throw layoutrectfail('OBLIGATION_INVALID', label + '.gap must be a non-negative number');
        }
        gap = obligation.gap;
    }
    return { relation: relation, target: rect, gap: gap };
}

function layoutrules(rules) {
    if (rules !== undefined && rules !== null) {
        if (typeof rules !== 'object' || Array.isArray(rules)) {
            throw layoutrectfail('RULES_INVALID', 'rules must be an object or absent');
        }
    }
    var given = rules || {};
    var out = {};
    Object.keys(LAYOUTRULEDEFAULTS).forEach(function (key) {
        out[key] = (given[key] !== undefined) ? given[key] : LAYOUTRULEDEFAULTS[key];
    });
    ['minwidth', 'minheight', 'maxwidth', 'maxheight', 'gap'].forEach(function (key) {
        if (!layoutisnumber(out[key]) || out[key] < 0) {
            throw layoutrectfail('RULES_INVALID', key + ' must be a non-negative number');
        }
    });
    if (out.minwidth > out.maxwidth) {
        throw layoutrectfail('RULES_CONTRADICT', 'minwidth ' + out.minwidth + ' exceeds maxwidth ' + out.maxwidth);
    }
    if (out.minheight > out.maxheight) {
        throw layoutrectfail('RULES_CONTRADICT', 'minheight ' + out.minheight + ' exceeds maxheight ' + out.maxheight);
    }
    if (out.overlap !== 'ban' && out.overlap !== 'allow') {
        throw layoutrectfail('RULES_INVALID', 'overlap must be "ban" or "allow"');
    }
    if (out.axis !== 'x-first' && out.axis !== 'y-first') {
        throw layoutrectfail('RULES_INVALID', 'axis must be "x-first" or "y-first"');
    }
    var bounds = out.bounds || {};
    ['left', 'top', 'right', 'bottom'].forEach(function (key) {
        if (bounds[key] !== undefined && !layoutisnumber(bounds[key])) {
            throw layoutrectfail('RULES_INVALID', 'bounds.' + key + ' is not a number');
        }
    });
    out.bounds = {
        left: (bounds.left !== undefined) ? bounds.left : LAYOUTRULEDEFAULTS.bounds.left,
        top: (bounds.top !== undefined) ? bounds.top : LAYOUTRULEDEFAULTS.bounds.top,
        right: (bounds.right !== undefined) ? bounds.right : LAYOUTRULEDEFAULTS.bounds.right,
        bottom: (bounds.bottom !== undefined) ? bounds.bottom : LAYOUTRULEDEFAULTS.bounds.bottom
    };
    if (out.bounds.right < out.bounds.left) throw layoutrectfail('RULES_CONTRADICT', 'bounds.right precedes bounds.left');
    if (out.bounds.bottom < out.bounds.top) throw layoutrectfail('RULES_CONTRADICT', 'bounds.bottom precedes bounds.top');
    if (!Array.isArray(out.others)) throw layoutrectfail('RULES_INVALID', 'others must be an array');
    out.others = out.others.map(function (rect, index) { return layoutrectread(rect, 'others[' + index + ']'); });
    if (!Array.isArray(out.overlapallow)) throw layoutrectfail('RULES_INVALID', 'overlapallow must be an array');
    if (!Array.isArray(out.obligations)) throw layoutrectfail('RULES_INVALID', 'obligations must be an array');
    out.obligations = out.obligations.map(function (obligation, index) {
        return layoutobligation(obligation, index, out.others);
    });
    return out;
}

function layoutintersects(a, b) {
    return a.left < b.left + b.width &&
        a.left + a.width > b.left &&
        a.top < b.top + b.height &&
        a.top + a.height > b.top;
}

function layoutrelationholds(geometry, obligation, rules) {
    var target = obligation.target;
    var gap = (obligation.gap !== null) ? obligation.gap : rules.gap;
    if (obligation.relation === 'right-of') return geometry.left >= target.left + target.width + gap;
    if (obligation.relation === 'left-of') return geometry.left + geometry.width <= target.left - gap;
    if (obligation.relation === 'below') return geometry.top >= target.top + target.height + gap;
    if (obligation.relation === 'above') return geometry.top + geometry.height <= target.top - gap;
    if (obligation.relation === 'behind') return geometry.z < target.z;
    return geometry.z > target.z;
}

function layoutviolationsof(source, rules) {
    var geometry = layoutrectread(source, 'object');
    var violations = [];
    if (geometry.width < rules.minwidth) violations.push({ rule: 'minwidth', detail: geometry.width + ' < ' + rules.minwidth });
    if (geometry.width > rules.maxwidth) violations.push({ rule: 'maxwidth', detail: geometry.width + ' > ' + rules.maxwidth });
    if (geometry.height < rules.minheight) violations.push({ rule: 'minheight', detail: geometry.height + ' < ' + rules.minheight });
    if (geometry.height > rules.maxheight) violations.push({ rule: 'maxheight', detail: geometry.height + ' > ' + rules.maxheight });
    if (geometry.left < rules.bounds.left) violations.push({ rule: 'bounds', detail: 'left ' + geometry.left + ' < ' + rules.bounds.left });
    if (geometry.top < rules.bounds.top) violations.push({ rule: 'bounds', detail: 'top ' + geometry.top + ' < ' + rules.bounds.top });
    if (geometry.left + geometry.width > rules.bounds.right) violations.push({ rule: 'bounds', detail: 'right exceeds ' + rules.bounds.right });
    if (geometry.top + geometry.height > rules.bounds.bottom) violations.push({ rule: 'bounds', detail: 'bottom exceeds ' + rules.bounds.bottom });
    if (rules.overlap === 'ban') {
        rules.others.forEach(function (other) {
            if (other.id !== null && other.id === geometry.id) return;
            if (rules.overlapallow.indexOf(other.id) !== -1) return;
            if (layoutintersects(geometry, other)) violations.push({ rule: 'overlap', detail: 'overlaps ' + String(other.id) });
        });
    }
    rules.obligations.forEach(function (obligation) {
        if (!layoutrelationholds(geometry, obligation, rules)) {
            violations.push({ rule: obligation.relation, detail: 'not ' + obligation.relation + ' ' + String(obligation.target.id) });
        }
    });
    return violations;
}

function layoutmoves(geometry, other, gap) {
    return [
        { left: other.left + other.width + gap, top: geometry.top, axis: 'x', distance: (other.left + other.width + gap) - geometry.left },
        { left: other.left - gap - geometry.width, top: geometry.top, axis: 'x', distance: geometry.left - (other.left - gap - geometry.width) },
        { left: geometry.left, top: other.top + other.height + gap, axis: 'y', distance: (other.top + other.height + gap) - geometry.top },
        { left: geometry.left, top: other.top - gap - geometry.height, axis: 'y', distance: geometry.top - (other.top - gap - geometry.height) }
    ];
}

function layoutbestmove(moves, axis, bounds, geometry) {
    var inside = moves.filter(function (move) {
        return move.left >= bounds.left && move.top >= bounds.top &&
            move.left + geometry.width <= bounds.right &&
            move.top + geometry.height <= bounds.bottom;
    });
    var pool = (inside.length > 0) ? inside : moves;
    var preferred = axis.charAt(0);
    var best = pool[0];
    pool.forEach(function (move) {
        if (move.distance < best.distance) { best = move; return; }
        if (move.distance === best.distance && move.axis === preferred && best.axis !== preferred) best = move;
    });
    return best;
}

function layoutpassonce(source, rules) {
    var geometry = layoutrectread(source, 'object');
    geometry.width = layoutclamp(geometry.width, rules.minwidth, rules.maxwidth);
    geometry.height = layoutclamp(geometry.height, rules.minheight, rules.maxheight);
    geometry.width = Math.min(geometry.width, rules.bounds.right - rules.bounds.left);
    geometry.height = Math.min(geometry.height, rules.bounds.bottom - rules.bounds.top);
    geometry.left = layoutclamp(geometry.left, rules.bounds.left, rules.bounds.right - geometry.width);
    geometry.top = layoutclamp(geometry.top, rules.bounds.top, rules.bounds.bottom - geometry.height);
    if (rules.overlap === 'ban') {
        rules.others.forEach(function (other) {
            if (other.id !== null && other.id === geometry.id) return;
            if (rules.overlapallow.indexOf(other.id) !== -1) return;
            if (!layoutintersects(geometry, other)) return;
            var move = layoutbestmove(layoutmoves(geometry, other, rules.gap), rules.axis, rules.bounds, geometry);
            geometry.left = move.left;
            geometry.top = move.top;
        });
    }
    rules.obligations.forEach(function (obligation) {
        var target = obligation.target;
        var gap = (obligation.gap !== null) ? obligation.gap : rules.gap;
        if (obligation.relation === 'right-of') geometry.left = target.left + target.width + gap;
        else if (obligation.relation === 'left-of') geometry.left = target.left - gap - geometry.width;
        else if (obligation.relation === 'below') geometry.top = target.top + target.height + gap;
        else if (obligation.relation === 'above') geometry.top = target.top - gap - geometry.height;
        else if (obligation.relation === 'behind') geometry.z = target.z - 1;
        else geometry.z = target.z + 1;
        if (obligation.relation === 'behind' || obligation.relation === 'front-of') {
            if (geometry.fields.z.length === 0) geometry.fields.z = ['Z'];
        }
    });
    geometry.left = layoutclamp(geometry.left, rules.bounds.left, rules.bounds.right - geometry.width);
    geometry.top = layoutclamp(geometry.top, rules.bounds.top, rules.bounds.bottom - geometry.height);
    return layoutrectwrite(source, geometry);
}

function layoutrectsame(a, b) {
    var left = layoutrectread(a, 'object');
    var right = layoutrectread(b, 'object');
    return left.left === right.left && left.top === right.top &&
        left.width === right.width && left.height === right.height &&
        left.z === right.z;
}

function LAYOUTRECORDSOFCENSUS(CENSUS) {
    var OUT = [];
    ((CENSUS && CENSUS.RELATIONS) || []).forEach(function (ENTRY) {
        if (!ENTRY || !ENTRY.RECORD) return;
        if (ENTRY.RECORD.ID === null || ENTRY.RECORD.ID === undefined) return;
        OUT.push(ENTRY.RECORD);
    });
    return OUT;
}

function LAYOUTRESOLVEIDS(VALUE, RESOLVED) {
    if (typeof VALUE !== 'string' || VALUE.length === 0) return VALUE;
    if (!Object.prototype.hasOwnProperty.call(RESOLVED, VALUE)) {
        throw layoutrectfail('TARGET_UNRESOLVED', 'census carries no element with the id ' + VALUE);
    }
    return RESOLVED[VALUE];
}

function LAYOUTRESOLVERULES(RULES, RESOLVED) {
    var OUT = {};
    Object.keys(RULES || {}).forEach(function (KEY) { OUT[KEY] = RULES[KEY]; });
    if (Array.isArray(OUT.others)) {
        OUT.others = OUT.others.map(function (ENTRY) { return LAYOUTRESOLVEIDS(ENTRY, RESOLVED); });
    }
    if (typeof OUT.bounds === 'string' && OUT.bounds.length > 0) {
        var BOX = LAYOUTRESOLVEIDS(OUT.bounds, RESOLVED);
        OUT.bounds = { left: BOX.LEFT, top: BOX.TOP, right: BOX.RIGHT, bottom: BOX.BOTTOM };
    }
    if (Array.isArray(OUT.obligations)) {
        OUT.obligations = OUT.obligations.map(function (OBLIGATION) {
            if (!OBLIGATION || typeof OBLIGATION !== 'object') return OBLIGATION;
            var COPY = {};
            Object.keys(OBLIGATION).forEach(function (KEY) { COPY[KEY] = OBLIGATION[KEY]; });
            if (typeof COPY.target === 'string') COPY.target = LAYOUTRESOLVEIDS(COPY.target, RESOLVED);
            return COPY;
        });
    }
    return OUT;
}

function RENDERHANDLER_LAYOUTRECTIFY(ENV, ARGS) {
    var RULES = (ARGS.RULES === undefined || ARGS.RULES === null) ? {} : ARGS.RULES;
    var SUBJECT = null;
    if (ARGS.VALUE !== undefined && ARGS.VALUE !== null && typeof ARGS.VALUE === 'object') {
        SUBJECT = ARGS.VALUE;
    } else if (ARGS.CENSUS && ARGS.CENSUS.CONTENT) {
        SUBJECT = ARGS.CENSUS.CONTENT;
    } else {
        return { RESPONSE: { ERROR: 'layoutrectify requires a CENSUS or a VALUE object' } };
    }
    var RESOLVED = {};
    LAYOUTRECORDSOFCENSUS(ARGS.CENSUS).forEach(function (RECORD) { RESOLVED[String(RECORD.ID)] = RECORD; });
    var NORMALISED = null;
    try {
        NORMALISED = layoutrules(LAYOUTRESOLVERULES(RULES, RESOLVED));
    } catch (RULEERROR) {
        return { RESPONSE: { ERROR: RULEERROR.message, DIAGNOSTIC: (RULEERROR.diagnostic === undefined ? null : RULEERROR.diagnostic) } };
    }
    var VIOLATIONS = layoutviolationsof(SUBJECT, NORMALISED);
    var OBJECT = SUBJECT;
    var APPLIED = 0;
    if (VIOLATIONS.length > 0) {
        OBJECT = layoutpassonce(SUBJECT, NORMALISED);
        APPLIED = layoutrectsame(SUBJECT, OBJECT) ? 0 : 1;
    }
    var REMAINING = layoutviolationsof(OBJECT, NORMALISED);
    return {
        RESPONSE: {
            RECTIFIEDID: (SUBJECT.ID === undefined ? null : SUBJECT.ID),
            OBJECT: OBJECT,
            VIOLATIONS: REMAINING,
            APPLIED: APPLIED,
            CONFORMING: REMAINING.length === 0,
            PASS: (typeof ARGS.PASS === 'number' ? ARGS.PASS : 0)
        }
    };
}

REGISTERACTORMESSAGE('RENDERACTOR', LAYOUTRECTIFYTYPE, RENDERHANDLER_LAYOUTRECTIFY);
