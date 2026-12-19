var GETHTMLTYPE = messagetype('GETHTML', {
  ID: stringtype()
});
var GETVALUETYPE = messagetype('GETVALUE', {
  ID: stringtype()
});
var GETSTYLETYPE = messagetype('GETSTYLE', {
  ID: stringtype()
});
var GETPOSITIONTYPE = messagetype('GETPOSITION', {
  ID: stringtype()
});
var GETLAYOUTTYPE = messagetype('GETLAYOUT', {
  ID: stringtype()
});
var GETVIEWPORTTYPE = messagetype('GETVIEWPORT', {});
var GETSCREENTYPE = messagetype('GETSCREEN', {});
var MATCHMEDIATYPE = messagetype('MATCHMEDIA', {
  QUERY: stringtype()
});
var GETBODYHTMLTYPE = messagetype('GETBODYHTML', {});
var GETELEMENTSTYPE = messagetype('GETELEMENTS', {
  ID: stringtype(),
  TAGNAME: optionaltype(stringtype()),
  LIMIT: optionaltype(numbertype())
});
// GETELEMENT returns the LIVE DOM OBJECT itself, so it can be passed as a VALUE
// to other blocks (STYLERACTOR/LAYOUTACTOR/...).
var GETELEMENTTYPE = messagetype('GETELEMENT', {
  ID: stringtype()
});


function RENDERHANDLER_GETHTML(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function() { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  return { RESPONSE: { TAG: EL.tagName.toLowerCase(), INNERHTML: EL.innerHTML } };
}

function RENDERHANDLER_GETVALUE(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function() { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var TAG = EL.tagName ? EL.tagName.toLowerCase() : '';
  var KIND = (EL.getAttribute && EL.getAttribute('type')) || '';
  if (TAG === 'input' && (KIND === 'checkbox' || KIND === 'radio')) return { RESPONSE: EL.checked === true };
  return { RESPONSE: EL.value };
}

function RENDERHANDLER_GETSTYLE(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function() { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var COMPUTED = window.getComputedStyle(EL);
  var STYLEOBJ = Array.prototype.slice.call(COMPUTED).reduce(function(ACC, PROP) {
    ACC[PROP] = COMPUTED.getPropertyValue(PROP);
    return ACC;
  }, {});
  return { RESPONSE: STYLEOBJ };
}

function RENDERHANDLER_GETPOSITION(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function() { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var RECT = EL.getBoundingClientRect();
  return { RESPONSE: { X: RECT.x, Y: RECT.y, WIDTH: RECT.width, HEIGHT: RECT.height, TOP: RECT.top, RIGHT: RECT.right, BOTTOM: RECT.bottom, LEFT: RECT.left } };
}

function RENDERHANDLER_GETLAYOUT(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function() { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  return { RESPONSE: {
    OFFSETWIDTH: EL.offsetWidth, OFFSETHEIGHT: EL.offsetHeight,
    OFFSETLEFT: EL.offsetLeft, OFFSETTOP: EL.offsetTop,
    SCROLLWIDTH: EL.scrollWidth, SCROLLHEIGHT: EL.scrollHeight,
    CLIENTWIDTH: EL.clientWidth, CLIENTHEIGHT: EL.clientHeight
  } };
}

function RENDERHANDLER_GETVIEWPORT(ENV, ARGS) {
  var DOC = document.documentElement;
  return { RESPONSE: { VIEWPORTWIDTH: DOC.clientWidth, VIEWPORTHEIGHT: DOC.clientHeight } };
}

function RENDERHANDLER_GETSCREEN(ENV, ARGS) {
  var SCR = window.screen;
  return { RESPONSE: { SCREENWIDTH: SCR.width, SCREENHEIGHT: SCR.height, AVAILWIDTH: SCR.availWidth, AVAILHEIGHT: SCR.availHeight } };
}

function RENDERHANDLER_MATCHMEDIA(ENV, ARGS) {
  return { RESPONSE: { MATCHES: window.matchMedia(ARGS.QUERY).matches } };
}

function RENDERHANDLER_GETBODYHTML(ENV, ARGS) {
  return { RESPONSE: document.body ? document.body.innerHTML : '' };
}

function RENDERHANDLER_GETELEMENTS(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function() { return null; });
  if (!ROOT) return FAILEDELEMENT(ARGS.ID);
  var TAGFILTER = ARGS.TAGNAME ? String(ARGS.TAGNAME).toLowerCase() : null;
  var LIMIT = (typeof ARGS.LIMIT === 'number' && ARGS.LIMIT > 0) ? ARGS.LIMIT : Infinity;
  var DESCRIPTORS = [];
  function walk(EL) {
    if (DESCRIPTORS.length >= LIMIT) return;
    if (!EL || EL.nodeType !== 1) return;
    var TAG = EL.tagName.toLowerCase();
    if (!TAGFILTER || TAG === TAGFILTER) {
      DESCRIPTORS.push({ TAG: TAG, ID: EL.id || null, CLASS: (typeof EL.className === 'string' ? EL.className : null), SELECTED: EL.getAttribute ? EL.getAttribute('aria-selected') : null, INLINESTYLE: EL.getAttribute('style') || '', INDEX: DESCRIPTORS.length });
    }
    Array.prototype.slice.call(EL.children || []).some(function (CHILD) {
      if (DESCRIPTORS.length >= LIMIT) return true;
      walk(CHILD);
      return false;
    });
  }
  walk(ROOT);
  return { RESPONSE: { DESCRIPTORS: DESCRIPTORS } };
}

REGISTERACTORMESSAGE('RENDERACTOR', GETHTMLTYPE,
  RENDERHANDLER_GETHTML);

REGISTERACTORMESSAGE('RENDERACTOR', GETVALUETYPE,
  RENDERHANDLER_GETVALUE);

REGISTERACTORMESSAGE('STYLERACTOR', GETSTYLETYPE,
  RENDERHANDLER_GETSTYLE);

REGISTERACTORMESSAGE('LAYOUTACTOR', GETPOSITIONTYPE,
  RENDERHANDLER_GETPOSITION);

REGISTERACTORMESSAGE('LAYOUTACTOR', GETLAYOUTTYPE,
  RENDERHANDLER_GETLAYOUT);

REGISTERACTORMESSAGE('RENDERACTOR', GETVIEWPORTTYPE,
  RENDERHANDLER_GETVIEWPORT);

REGISTERACTORMESSAGE('RENDERACTOR', GETSCREENTYPE,
  RENDERHANDLER_GETSCREEN);

REGISTERACTORMESSAGE('RENDERACTOR', MATCHMEDIATYPE,
  RENDERHANDLER_MATCHMEDIA);

REGISTERACTORMESSAGE('RENDERACTOR', GETBODYHTMLTYPE,
  RENDERHANDLER_GETBODYHTML);

function RENDERHANDLER_GETELEMENT(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function() { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  return { RESPONSE: EL };
}

REGISTERACTORMESSAGE('RENDERACTOR', GETELEMENTSTYPE,
		     RENDERHANDLER_GETELEMENTS);

REGISTERACTORMESSAGE('RENDERACTOR', GETELEMENTTYPE,
		     RENDERHANDLER_GETELEMENT);

var ELEMENTCENSUSTYPE = messagetype('ELEMENTCENSUS', {
  ID: optionaltype(stringtype()),
  VALUE: optionaltype(objecttype()),
  IDS: optionaltype(arraytype()),
  ANCESTORS: optionaltype(numbertype()),
  SIBLINGS: optionaltype(booleantype()),
  CHILDREN: optionaltype(booleantype())
});


function SUCENSUSRECORD(EL) {
  if (!EL || typeof EL.getBoundingClientRect !== 'function') return null;
  var RECT = EL.getBoundingClientRect();
  var Z = 0;
  var DISPLAY = '';
  var POSITION = '';
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    var COMPUTED = window.getComputedStyle(EL);
    if (COMPUTED) {
      var ZVALUE = parseFloat(COMPUTED.zIndex);
      if (isFinite(ZVALUE)) Z = ZVALUE;
      DISPLAY = String(COMPUTED.display || '');
      POSITION = String(COMPUTED.position || '');
    }
  }
  return {
    ID: EL.id ? String(EL.id) : null,
    X: RECT.x, Y: RECT.y,
    WIDTH: RECT.width, HEIGHT: RECT.height,
    TOP: RECT.top, RIGHT: RECT.right, BOTTOM: RECT.bottom, LEFT: RECT.left,
    Z: Z, DISPLAY: DISPLAY, POSITION: POSITION,
    OFFSETWIDTH: EL.offsetWidth, OFFSETHEIGHT: EL.offsetHeight,
    CLIENTWIDTH: EL.clientWidth, CLIENTHEIGHT: EL.clientHeight,
    SCROLLWIDTH: EL.scrollWidth, SCROLLHEIGHT: EL.scrollHeight
  };
}

function SUCENSUSOFFSETPARENT(EL) {
  var PARENT = (EL && EL.offsetParent) ? EL.offsetParent : null;
  if (!PARENT) return null;
  var RECORD = SUCENSUSRECORD(PARENT);
  if (RECORD === null) return null;
  return { DEPTH: 0, KIND: 'offset-parent', RECORD: RECORD };
}

function SUCENSUSANCESTORS(EL, LEVELS, DEPTH, ACC) {
  if (!EL || DEPTH > LEVELS) return ACC;
  var PARENT = EL.parentElement;
  if (!PARENT) return ACC;
  var RECORD = SUCENSUSRECORD(PARENT);
  if (RECORD === null) return ACC;
  return SUCENSUSANCESTORS(PARENT, LEVELS, DEPTH + 1, ACC.concat([{ DEPTH: DEPTH, KIND: 'ancestor', RECORD: RECORD }]));
}

function SUCENSUSSIBLINGS(EL) {
  if (!EL || !EL.parentElement) return [];
  var CHILDREN = Array.prototype.slice.call(EL.parentElement.children || []);
  return CHILDREN.reduce(function (ACC, CHILD) {
    var RECORD = SUCENSUSRECORD(CHILD);
    if (RECORD === null) return ACC;
    return ACC.concat([{ ORDER: ACC.length, KIND: 'sibling', RECORD: RECORD }]);
  }, []);
}

function SUCENSUSCHILDREN(EL) {
  if (!EL) return [];
  var CHILDREN = Array.prototype.slice.call(EL.children || []);
  return CHILDREN.reduce(function (ACC, CHILD) {
    var RECORD = SUCENSUSRECORD(CHILD);
    if (RECORD === null) return ACC;
    return ACC.concat([{ ORDER: ACC.length, KIND: 'child', RECORD: RECORD }]);
  }, []);
}

function SUCENSUSRESOLVE(IDS) {
  return (Array.isArray(IDS) ? IDS : []).reduce(function (ACC, ID) {
    if (typeof ID !== 'string' || ID.length === 0) return ACC;
    var EL = requireelement(ID, function () { return null; });
    var RECORD = EL ? SUCENSUSRECORD(EL) : null;
    if (RECORD === null) return ACC;
    return ACC.concat([{ ORDER: null, KIND: 'resolved', RECORD: RECORD }]);
  }, []);
}

function RENDERHANDLER_ELEMENTCENSUS(ENV, ARGS) {
  var ELEMENT = null;
  var SUBJECT = null;
  if (ARGS.VALUE !== undefined && ARGS.VALUE !== null && typeof ARGS.VALUE === 'object') {
    SUBJECT = ARGS.VALUE;
  } else if (typeof ARGS.ID === 'string' && ARGS.ID.length > 0) {
    ELEMENT = requireelement(ARGS.ID, function () { return null; });
    if (!ELEMENT) return FAILEDELEMENT(ARGS.ID);
    SUBJECT = SUCENSUSRECORD(ELEMENT);
    if (SUBJECT === null) return FAILEDELEMENT(ARGS.ID);
  } else {
    return { RESPONSE: { ERROR: 'element census requires a VALUE object or an ID' } };
  }
  var LEVELS = (typeof ARGS.ANCESTORS === 'number' && ARGS.ANCESTORS >= 0) ? ARGS.ANCESTORS : 3;
  var CONTEXT = [];
  if (ELEMENT !== null) {
    var OFFSETPARENT = SUCENSUSOFFSETPARENT(ELEMENT);
    if (OFFSETPARENT !== null) CONTEXT = CONTEXT.concat([OFFSETPARENT]);
    CONTEXT = CONTEXT.concat(SUCENSUSANCESTORS(ELEMENT, LEVELS, 1, []));
  }
  var RELATIONS = [];
  if (ELEMENT !== null && ARGS.SIBLINGS === true) RELATIONS = RELATIONS.concat(SUCENSUSSIBLINGS(ELEMENT));
  RELATIONS = RELATIONS.concat(SUCENSUSRESOLVE(ARGS.IDS));
  var CHILDREN = [];
  if (ELEMENT !== null && ARGS.CHILDREN === true) CHILDREN = SUCENSUSCHILDREN(ELEMENT);
  var DOC = document.documentElement;
  return {
    RESPONSE: {
      MEASURED: ELEMENT !== null,
      SUBJECTID: (SUBJECT.ID === undefined ? null : SUBJECT.ID),
      CONTENT: SUBJECT,
      CONTEXT: CONTEXT,
      RELATIONS: RELATIONS,
      CHILDREN: CHILDREN,
      VIEWPORT: { WIDTH: DOC.clientWidth, HEIGHT: DOC.clientHeight }
    }
  };
}

REGISTERACTORMESSAGE('LAYOUTACTOR', ELEMENTCENSUSTYPE, RENDERHANDLER_ELEMENTCENSUS);
