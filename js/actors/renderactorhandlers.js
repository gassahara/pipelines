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

var DRAWTYPE = messagetype('DRAW', {
  OBJECTS: arraytype(),
  ROOT: optionaltype(stringtype())
});

function DRAWNUMBER(VALUE, FALLBACK) {
  var N = Number(VALUE);
  return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK;
}

function DRAWENSURE(RECORD, ROOT) {
  var ID = String(RECORD.ID);
  var EL = document.getElementById(ID);
  if (!EL) {
    var TAG = (typeof RECORD.TAG === 'string' && RECORD.TAG.length > 0) ? RECORD.TAG : 'div';
    EL = document.createElement(TAG);
    EL.id = ID;
  }
  var PARENT = ROOT;
  if (typeof RECORD.PARENT === 'string' && RECORD.PARENT.length > 0) {
    PARENT = document.getElementById(RECORD.PARENT) || ROOT;
  }

  if (PARENT === EL || (typeof EL.contains === 'function' && EL.contains(PARENT))) {
    return EL;
  }
  if (EL.parentNode !== PARENT) PARENT.appendChild(EL);
  return EL;
}

function DRAWWRITE(EL, RECORD) {
  var X = DRAWNUMBER(RECORD.X, 0);
  var Y = DRAWNUMBER(RECORD.Y, 0);
  var WIDTH = (RECORD.WIDTH === undefined) ? null : DRAWNUMBER(RECORD.WIDTH, 0);
  var HEIGHT = (RECORD.HEIGHT === undefined) ? null : DRAWNUMBER(RECORD.HEIGHT, 0);
  var Z = DRAWNUMBER(RECORD.Z, 0);
  var WIT = [];
  var FLOOR = (typeof wcagtargetfloor === 'function') ? wcagtargetfloor(RECORD, EL) : 0;
  if (FLOOR > 0) {
    if (WIDTH !== null && WIDTH < FLOOR) { WIDTH = FLOOR; WIT.push('width:' + FLOOR); }
    if (HEIGHT !== null && HEIGHT < FLOOR) { HEIGHT = FLOOR; WIT.push('height:' + FLOOR); }
  }
  EL.style.position = (RECORD.FIXED === true) ? 'fixed' : 'absolute';
  EL.style.left = String(X) + 'px';
  EL.style.top = String(Y) + 'px';
  if (WIDTH !== null) EL.style.width = String(WIDTH) + 'px';
  if (HEIGHT !== null) EL.style.height = String(HEIGHT) + 'px';
  EL.style.zIndex = String(Z);
  if (Object.prototype.hasOwnProperty.call(RECORD, 'BACKGROUND')) {
    EL.style.background = (typeof RECORD.BACKGROUND === 'string') ? RECORD.BACKGROUND : '';
  }
  if (typeof RECORD.FONT === 'number') {
    var MINSIZE = (typeof wcagfacts === 'function') ? wcagfacts().TEXTMINPX : 12;
    var SIZE = RECORD.FONT < MINSIZE ? MINSIZE : RECORD.FONT;
    if (SIZE !== RECORD.FONT) WIT.push('font:' + SIZE);
    EL.style.fontSize = String(SIZE) + 'px';
  }
  if (typeof RECORD.BACKGROUND === 'string' && typeof RECORD.COLOR === 'string' &&
      RECORD.BACKGROUND.length > 0 && RECORD.COLOR.length > 0 &&
      typeof wcpairtheory === 'function') {
    var KIND = (typeof wcagtargetfloor === 'function' && wcagtargetfloor(RECORD, EL) > 0 && !RECORD.TEXT) ? 'non-text' : 'text';
    var RESOLVED = wcpairtheory(String(RECORD.ID), RECORD.COLOR, RECORD.BACKGROUND,
      wcagcontrastfloor(KIND, RECORD.FONT || wcagfacts().TEXTMINPX, RECORD.BOLD === true),
      colorcore, colorcontrast);
    if (RESOLVED.KEPT !== true) {
      EL.style.color = RESOLVED.FG;
      EL.style.background = RESOLVED.BG;
      WIT.push('pair:' + RESOLVED.RATIO.toFixed(1));
    }
  } else if (typeof RECORD.COLOR === 'string' && RECORD.COLOR.length > 0) {
    EL.style.color = RECORD.COLOR;
  }
  if (typeof RECORD.ROLE === 'string') EL.setAttribute('role', RECORD.ROLE);
  if (Object.prototype.hasOwnProperty.call(RECORD, 'HIDDEN')) {
    EL.style.display = (RECORD.HIDDEN === true) ? 'none' : '';
  }

  if (Object.prototype.hasOwnProperty.call(RECORD, 'CONTENT')) {
    EL.innerHTML = (typeof RECORD.CONTENT === 'string') ? RECORD.CONTENT : '';
  }
  var ENTRY = {
    ID: String(RECORD.ID), X: X, Y: Y,
    WIDTH: (WIDTH === null) ? 0 : WIDTH, HEIGHT: (HEIGHT === null) ? 0 : HEIGHT,
    Z: Z
  };
  if (WIT.length > 0) ENTRY.WCAG = WIT;
  return ENTRY;
}

function DRAWWALK(OBJECTS, INDEX, ROOT, DRAWN) {
  if (INDEX >= OBJECTS.length) return DRAWN;
  var RECORD = OBJECTS[INDEX];
  if (RECORD && typeof RECORD === 'object' && RECORD.ID !== undefined && RECORD.ID !== null) {
    DRAWN.push(DRAWWRITE(DRAWENSURE(RECORD, ROOT), RECORD));
  }
  return DRAWWALK(OBJECTS, INDEX + 1, ROOT, DRAWN);
}

function RENDERHANDLER_DRAW(ENV, ARGS) {
  if (typeof document === 'undefined' || !document.body) {
    return { RESPONSE: { ERROR: 'draw requires a document' } };
  }
  var ROOTID = (typeof ARGS.ROOT === 'string' && ARGS.ROOT.length > 0) ? ARGS.ROOT : 'body';
  var ROOT = (ROOTID === 'body') ? document.body : document.getElementById(ROOTID);
  if (!ROOT) return { RESPONSE: { ERROR: 'draw root absent: ' + ROOTID } };
  var OBJECTS = (ARGS.OBJECTS && typeof ARGS.OBJECTS.length === 'number') ? ARGS.OBJECTS : [];
  var DRAWN = DRAWWALK(OBJECTS, 0, ROOT, []);

  if (typeof DRAWREGISTER === 'function') DRAWREGISTER(OBJECTS, DRAWN, true);
  return { RESPONSE: { ROOT: ROOTID, DRAWN: DRAWN, COUNT: DRAWN.length } };
}

REGISTERACTORMESSAGE('RENDERACTOR', DRAWTYPE, RENDERHANDLER_DRAW);

var RENDERTYPE = messagetype('RENDER', {
  ID: stringtype(),
  RENDERER: functiontype(),
  DATA: anytype(),
  ENV: objecttype()
});
var CLEARTYPE = messagetype('CLEAR', {
  ID: stringtype()
});
var HTMLTYPE = messagetype('HTML', {
  ID: stringtype(),
  MARKUP: stringtype(),
  APPEND: booleantype(),
  TRANSFORMERS: optionaltype(objecttype()),
  PROOF: optionaltype(stringtype())
});
var REMOVETYPE = messagetype('REMOVE', {
  ID: stringtype()
});
var SETSTYLESTYPE = messagetype('SETSTYLES', {
  ID: stringtype(),
  STYLES: objecttype()
});
var SETATTRTYPE = messagetype('SETATTR', {
  ID: stringtype(),
  NAME: stringtype(),
  VALUE: stringtype()
});
var TOGGLECLASSTYPE = messagetype('TOGGLECLASS', {
  ID: stringtype(),
  CLASSNAME: stringtype(),
  FORCE: optionaltype(booleantype())
});
var SETHTMLTYPE = messagetype('SETHTML', {
  ID: stringtype(),
  VALUE: stringtype()
});
var SETPOSITIONTYPE = messagetype('SETPOSITION', {
  ID: stringtype(),
  VALUE: objecttype()
});
var SETSTYLETYPE = messagetype('SETSTYLE', {
  ID: stringtype(),
  VALUE: objecttype()
});
var SETVALUETYPE = messagetype('SETVALUE', {
  ID: stringtype(),
  VALUE: anytype()
});
var SETLAYOUTTYPE = messagetype('SETLAYOUT', {
  ID: stringtype(),
  VALUE: objecttype()
});
var RESTOREBODYHTMLTYPE = messagetype('RESTOREBODYHTML', {
  HTML: stringtype()
});

function RENDERHANDLER_RENDER(ENV, ARGS) {
  var TARGET = ARGS.ID ? document.getElementById(ARGS.ID) : null;
  if (typeof ARGS.RENDERER === 'function') {
    try { ARGS.RENDERER(TARGET, ARGS.DATA, ARGS.ENV || {}); } catch (ERR) { console.error('[RENDERACTOR] Renderer error:', ERR); throw ERR; }
  }
  return true;
}

function RENDERHANDLER_CLEAR(ENV, ARGS) {
  WITHELEMENT(ARGS.ID, null, function(EL) { EL.innerHTML = ''; });
  return true;
}

function RENDERHANDLER_REMOVE(ENV, ARGS) {
  WITHELEMENT(ARGS.ID, null, function(EL) { EL.remove(); });
  return true;
}

function DESCRIBEDOMELEMENT(EL) {
  if (!EL || typeof EL.tagName !== 'string') return { tag: '', id: null, classes: [] };
  var cls = (typeof EL.className === 'string' && EL.className.length > 0)
    ? EL.className.split(' ').filter(function (s) { return s.length > 0; })
    : [];
  return {
    tag: EL.tagName.toLowerCase(),
    id: EL.id || null,
    classes: cls
  };
}

function BUILDWRITERDOMCONTEXT(EL, APPEND) {
  function climbancestors(curr, acc) {
    if (!curr || curr.nodeType !== 1) return acc;
    return climbancestors(curr.parentElement, acc.concat([DESCRIBEDOMELEMENT(curr)]));
  }
  var existing = Array.prototype.slice.call(EL && EL.children ? EL.children : []).map(DESCRIBEDOMELEMENT);
  return {
    target: DESCRIBEDOMELEMENT(EL),
    ancestors: EL ? climbancestors(EL.parentElement, []) : [],
    append: !!APPEND,
    existingChildren: existing
  };
}

function PANELREDRAWANCESTORS(EL) {
  if (typeof PANELREDRAW !== 'function' || typeof PANELPLACEMENTS === 'undefined') return;
  var NODE = EL;
  while (NODE && NODE.nodeType === 1) {
    if (NODE.id && Object.prototype.hasOwnProperty.call(PANELPLACEMENTS, NODE.id)) {
      PANELREDRAW(NODE.id);
      return;
    }
    NODE = NODE.parentNode;
  }
}

function HYGIENEREMOVALS() {
  return ['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta', 'base', 'form', 'title'];
}

function HYGIENEURLKEYS() {
  return ['href', 'src', 'xlink:href', 'action', 'formaction', 'data', 'poster', 'background'];
}

function HYGIENEISJSURL(VALUE) {
  var TEXT = String(VALUE === undefined || VALUE === null ? '' : VALUE).split('').reduce(function (ACC, CH) {
    return (CH === ' ' || CH === '\t' || CH === '\n' || CH === '\r') ? ACC : ACC + CH.toLowerCase();
  }, '');
  return TEXT.indexOf('javascript:') === 0 || TEXT.indexOf('data:text/html') === 0;
}

function HYGIENESTRIP(EL) {
  var NAMES = Array.prototype.slice.call(EL.attributes || []);
  NAMES.forEach(function (NAME) {
    var KEY = String(NAME.name || '').toLowerCase();
    if (KEY.indexOf('on') === 0) { EL.removeAttribute(NAME.name); return; }
    if (HYGIENEURLKEYS().indexOf(KEY) !== -1 && HYGIENEISJSURL(NAME.value)) { EL.removeAttribute(NAME.name); }
  });
}

function HYGIENEWALK(ROOT) {
  var REMOVE = HYGIENEREMOVALS();
  var CHILDREN = Array.prototype.slice.call(ROOT.children || []);
  CHILDREN.forEach(function (CHILD) {
    if (REMOVE.indexOf(String(CHILD.tagName || '').toLowerCase()) !== -1) {
      ROOT.removeChild(CHILD);
      return;
    }
    HYGIENESTRIP(CHILD);
    HYGIENEWALK(CHILD);
  });
  var ALL = Array.prototype.slice.call(ROOT.getElementsByTagName('*'));
  ALL.forEach(function (NODE) {
    if (REMOVE.indexOf(String(NODE.tagName || '').toLowerCase()) !== -1 && NODE.parentNode) {
      NODE.parentNode.removeChild(NODE);
      return;
    }
    HYGIENESTRIP(NODE);
  });
}

function WRITEHYGIENE(MARKUP) {
  if (typeof document === 'undefined' || !document.createElement) return String(MARKUP === undefined ? '' : MARKUP);
  var SCRATCH = document.createElement('div');
  SCRATCH.innerHTML = String(MARKUP === undefined ? '' : MARKUP);
  HYGIENEWALK(SCRATCH);
  return SCRATCH.innerHTML;
}

function WRITEPROOF(PROOF) {
  if (typeof document === 'undefined' || !document.createElement) return '';
  var TEXT = String(PROOF === undefined || PROOF === null ? '' : PROOF);
  if (TEXT.length === 0) return '';
  var SPAN = document.createElement('span');
  SPAN.setAttribute('style', 'display:none');
  SPAN.setAttribute('aria-hidden', 'true');
  SPAN.textContent = TEXT;
  return SPAN.outerHTML;
}

function WRITERENDERSOURCE(MARKUP, DOMCONTEXT, TRANSFORMERS) {
  var ACTIVESET = TRANSFORMERS ||
    (typeof getwritertransformerset === 'function' ? getwritertransformerset() : null);
  var TRANSFORMED = (ACTIVESET && typeof applywritertransformers === 'function')
    ? applywritertransformers(String(MARKUP || ''), DOMCONTEXT, ACTIVESET)
    : String(MARKUP || '');
  return WRITEHYGIENE(TRANSFORMED);
}

function RENDERHANDLER_HTML(ENV, ARGS) {
  return WAITFORDOMREADY()
    .then(function() {
      return WITHELEMENTRETRY(ARGS.ID, null, function(EL) {
        var DOMCONTEXT = BUILDWRITERDOMCONTEXT(EL, ARGS.APPEND);
        var CLEAN = WRITERENDERSOURCE(ARGS.MARKUP, DOMCONTEXT, ARGS.TRANSFORMERS);
        var PROOF = WRITEPROOF(ARGS.PROOF);
        var FINALMARKUP = PROOF + CLEAN;
        if (ARGS.APPEND) EL.insertAdjacentHTML('beforeend', FINALMARKUP);
        else EL.innerHTML = FINALMARKUP;
        PANELREDRAWANCESTORS(EL);
      });
    })
    .then(function() { return { RESPONSE: true }; })
    .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

var WRITERDETACHTYPE = messagetype('WRITERDETACH', {
  ID: stringtype(),
  MARKUP: stringtype(),
  TRANSFORMERS: optionaltype(objecttype()),
  PROOF: optionaltype(stringtype())
});

function RENDERHANDLER_WRITERDETACH(ENV, ARGS) {
  return WAITFORDOMREADY().then(function() {
    if (typeof document === 'undefined' || !document.createElement) {
      return { RESPONSE: { ERROR: '[RENDERACTOR] detached writer needs a document' } };
    }
    var WANTED = String(ARGS.ID);
    var SCRATCH = document.createElement('div');
    SCRATCH.innerHTML = WRITEHYGIENE(ARGS.MARKUP);
    var ROOT = (SCRATCH.children.length === 1) ? SCRATCH.children[0] : null;
    var NODE = ROOT || document.createElement('div');
    var CONTENT = ROOT ? String(NODE.innerHTML) : String(SCRATCH.innerHTML);
    var RENDERED = WRITERENDERSOURCE(CONTENT, BUILDWRITERDOMCONTEXT(NODE, false),
      (typeof getwritertransformerset === 'function') ? getwritertransformerset() : null);
    var PROOF = WRITEPROOF(ARGS.PROOF);
    if (ROOT) { SCRATCH.removeChild(ROOT); }
    NODE.innerHTML = PROOF + RENDERED;
    if (String(PROOF).length > 0 && String(NODE.textContent || '').indexOf(String(ARGS.PROOF)) === -1) {
      return { RESPONSE: { ERROR: '[RENDERACTOR] detached write proof failed for ' + WANTED } };
    }
    NODE.id = WANTED;
    var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var REFFN = (typeof createdomref === 'function') ? createdomref : function(E) { return E; };
    return { RESPONSE: { ID: WANTED, REF: REFFN(NODE, REG) } };
  })
  .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

REGISTERACTORMESSAGE('RENDERACTOR', WRITERDETACHTYPE, RENDERHANDLER_WRITERDETACH);

function applystylemap(EL, MAP, TARGET) {
  var bag = TARGET === 'self' ? EL : EL.style;
  Object.keys(MAP || {}).forEach(function(PROP) { bag[PROP] = MAP[PROP]; });
  if (TARGET !== 'self' && typeof STYLETABLERECORD === 'function') STYLETABLERECORD(EL, MAP || {});
  if (TARGET === 'self' && typeof LAYOUTTABLERECORD === 'function') LAYOUTTABLERECORD(EL, { KIND: 'layout', PROPS: MAP || {} });
}

function RENDERHANDLER_SETSTYLES(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function(EL) {
    applystylemap(EL, ARGS.STYLES, 'style');
  }).then(function() { return { RESPONSE: true }; })
    .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETATTR(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function(EL) { EL.setAttribute(ARGS.NAME, ARGS.VALUE); })
    .then(function() { return { RESPONSE: true }; })
    .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_TOGGLECLASS(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function(EL) { EL.classList.toggle(ARGS.CLASSNAME, ARGS.FORCE); })
    .then(function() { return { RESPONSE: true }; })
    .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETHTML(ENV, ARGS) {
  return WAITFORDOMREADY()
    .then(function() { return WITHELEMENTRETRY(ARGS.ID, null, function(EL) { EL.innerHTML = ARGS.VALUE; }); })
    .then(function() { return { RESPONSE: true }; })
    .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETPOSITION(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function(EL) {
    applystylemap(EL, ARGS.VALUE, 'style');
  }).then(function() { return { RESPONSE: true }; })
    .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETSTYLE(ENV, ARGS) {
  return RENDERHANDLER_SETPOSITION(ENV, ARGS);
}

function RENDERHANDLER_SETVALUE(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function(EL) { EL.value = ARGS.VALUE; })
    .then(function() { return { RESPONSE: true }; })
    .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETLAYOUT(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function(EL) {
    applystylemap(EL, ARGS.VALUE, 'self');
  }).then(function() { return { RESPONSE: true }; })
    .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_RESTOREBODYHTML(ENV, ARGS) {
  return WAITFORDOMREADY()
    .then(function() {
      if (document.body) document.body.innerHTML = ARGS.HTML;
      return { RESPONSE: true };
    })
    .catch(function(ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

REGISTERACTORMESSAGE('RENDERACTOR', RENDERTYPE,
  RENDERHANDLER_RENDER);

REGISTERACTORMESSAGE('RENDERACTOR', CLEARTYPE,
  RENDERHANDLER_CLEAR);

REGISTERACTORMESSAGE('RENDERACTOR', REMOVETYPE,
  RENDERHANDLER_REMOVE);

REGISTERACTORMESSAGE('RENDERACTOR', HTMLTYPE,
  RENDERHANDLER_HTML);

REGISTERACTORMESSAGE('STYLERACTOR', SETSTYLESTYPE,
  RENDERHANDLER_SETSTYLES);

REGISTERACTORMESSAGE('RENDERACTOR', SETATTRTYPE,
  RENDERHANDLER_SETATTR);

REGISTERACTORMESSAGE('RENDERACTOR', TOGGLECLASSTYPE,
  RENDERHANDLER_TOGGLECLASS);

REGISTERACTORMESSAGE('RENDERACTOR', SETHTMLTYPE,
  RENDERHANDLER_SETHTML);

REGISTERACTORMESSAGE('LAYOUTACTOR', SETPOSITIONTYPE,
  RENDERHANDLER_SETPOSITION);

REGISTERACTORMESSAGE('STYLERACTOR', SETSTYLETYPE,
  RENDERHANDLER_SETSTYLE);

REGISTERACTORMESSAGE('RENDERACTOR', SETVALUETYPE,
  RENDERHANDLER_SETVALUE);

REGISTERACTORMESSAGE('LAYOUTACTOR', SETLAYOUTTYPE,
  RENDERHANDLER_SETLAYOUT);

REGISTERACTORMESSAGE('RENDERACTOR', RESTOREBODYHTMLTYPE,
		     RENDERHANDLER_RESTOREBODYHTML);
var PALETTEGENERATETYPE = messagetype('PALETTEGENERATE', {
  ID: optionaltype(stringtype()),
  RULESET: functiontype(),
  OVERRIDES: optionaltype(objecttype())
});
var SETACCENTTYPE = messagetype('SETACCENT', {
  SELECTOR: objecttype(),
  PROP: stringtype(),
  HEX: stringtype(),
  REF: optionaltype(anytype())
});
var OPTIMIZECONTRASTTYPE = messagetype('OPTIMIZECONTRAST', {
  ID: stringtype(),
  THEMESTYLES: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype())
});
var OPTIMIZEHARMONYTYPE = messagetype('OPTIMIZEHARMONY', {
  ID: stringtype(),
  THEMESTYLES: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype())
});
var OPTIMIZETEXTVISIBILITYTYPE = messagetype('OPTIMIZETEXTVISIBILITY', {
  ID: stringtype(),
  THEMESTYLES: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype())
});
var OPTIMIZEBUTTONVISIBILITYTYPE = messagetype('OPTIMIZEBUTTONVISIBILITY', {
  ID: stringtype(),
  THEMESTYLES: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype())
});
var VERIFYCONTRASTTYPE = messagetype('VERIFYCONTRAST', {
  ID: stringtype(),
  MINRATIO: optionaltype(numbertype())
});
var VERIFYTEXTVISIBILITYTYPE = messagetype('VERIFYTEXTVISIBILITY', {
  ID: stringtype()
});
var VERIFYBUTTONVISIBILITYTYPE = messagetype('VERIFYBUTTONVISIBILITY', {
  ID: stringtype()
});
var VERIFYHARMONYTYPE = messagetype('VERIFYHARMONY', {
  ID: stringtype(),
  OPTIONS: optionaltype(objecttype())
});
var CHECKFOCUSVISIBILITYTYPE = messagetype('CHECKFOCUSVISIBILITY', {
  ID: stringtype()
});

function RENDERHANDLER_PALETTEGENERATE(ENV, ARGS) {
  if (typeof ARGS.RULESET !== 'function') return { RESPONSE: { ERROR: 'PALETTEGENERATE requires RULESET as a function' } };
  return { RESPONSE: { PALETTE: ARGS.RULESET(ARGS.OVERRIDES || {}) } };
}

function RENDERHANDLER_SETACCENT(ENV, ARGS) {
  var SELECTOR = ARGS.SELECTOR;
  if (!SELECTOR || typeof SELECTOR !== 'object') return { RESPONSE: { ERROR: 'SETACCENT requires SELECTOR object' } };
  var HEX = ARGS.HEX;
  if (typeof HEX !== 'string' || HEX.charAt(0) !== '#') return { RESPONSE: { ERROR: 'SETACCENT requires HEX as a #RRGGBB string' } };
  var PROP = ARGS.PROP || 'color';
  var root = document.getElementById('approot') || document.body;
  if (!root) return { RESPONSE: { ERROR: 'SETACCENT root not found' } };
  var rule = { style: {} };
  if (SELECTOR.id) rule.id = SELECTOR.id;
  if (SELECTOR.tag) rule.tag = SELECTOR.tag;
  if (SELECTOR.class) rule.class = SELECTOR.class;
  if (!rule.id && !rule.tag && !rule.class) return { RESPONSE: { ERROR: 'SETACCENT selector must declare id, tag, or class' } };
  rule.style[PROP] = HEX;
  var SC = getstylizercore();
  var applied = SUREWRITESTYLEATTRS(root, [rule], SC);
  return { RESPONSE: { APPLIED: applied, REF: ARGS.REF || null, HEX: HEX, PROP: PROP } };
}

var RENDERHANDLER_OPTIMIZECONTRAST = OPTIMIZERHANDLERFOR('optimizecontrast');
var RENDERHANDLER_OPTIMIZEHARMONY = OPTIMIZERHANDLERFOR('optimizeharmony');
var RENDERHANDLER_OPTIMIZETEXTVISIBILITY = OPTIMIZERHANDLERFOR('optimizetextvisibility');
var RENDERHANDLER_OPTIMIZEBUTTONVISIBILITY = OPTIMIZERHANDLERFOR('optimizebuttonvisibility');
var RENDERHANDLER_VERIFYCONTRAST = OPTIMIZERHANDLERFOR('verifycontrast');
var RENDERHANDLER_VERIFYTEXTVISIBILITY = OPTIMIZERHANDLERFOR('verifytextvisibility');
var RENDERHANDLER_VERIFYBUTTONVISIBILITY = OPTIMIZERHANDLERFOR('verifybuttonvisibility');
var RENDERHANDLER_VERIFYHARMONY = OPTIMIZERHANDLERFOR('verifyharmony');
var RENDERHANDLER_CHECKFOCUSVISIBILITY = OPTIMIZERHANDLERFOR('checkfocusvisibility');

REGISTERACTORMESSAGE('STYLERACTOR', PALETTEGENERATETYPE, RENDERHANDLER_PALETTEGENERATE);
REGISTERACTORMESSAGE('STYLERACTOR', SETACCENTTYPE, RENDERHANDLER_SETACCENT);
REGISTERACTORMESSAGE('STYLERACTOR', OPTIMIZECONTRASTTYPE, RENDERHANDLER_OPTIMIZECONTRAST);
REGISTERACTORMESSAGE('STYLERACTOR', OPTIMIZEHARMONYTYPE, RENDERHANDLER_OPTIMIZEHARMONY);
REGISTERACTORMESSAGE('STYLERACTOR', OPTIMIZETEXTVISIBILITYTYPE, RENDERHANDLER_OPTIMIZETEXTVISIBILITY);
REGISTERACTORMESSAGE('STYLERACTOR', OPTIMIZEBUTTONVISIBILITYTYPE, RENDERHANDLER_OPTIMIZEBUTTONVISIBILITY);
REGISTERACTORMESSAGE('STYLERACTOR', VERIFYCONTRASTTYPE, RENDERHANDLER_VERIFYCONTRAST);
REGISTERACTORMESSAGE('STYLERACTOR', VERIFYTEXTVISIBILITYTYPE, RENDERHANDLER_VERIFYTEXTVISIBILITY);
REGISTERACTORMESSAGE('STYLERACTOR', VERIFYBUTTONVISIBILITYTYPE, RENDERHANDLER_VERIFYBUTTONVISIBILITY);
REGISTERACTORMESSAGE('STYLERACTOR', VERIFYHARMONYTYPE, RENDERHANDLER_VERIFYHARMONY);
REGISTERACTORMESSAGE('STYLERACTOR', CHECKFOCUSVISIBILITYTYPE, RENDERHANDLER_CHECKFOCUSVISIBILITY);
function requireelement(ID, ONMISSING) {
  var EL = document.getElementById(ID);
  if (!EL) return ONMISSING ? ONMISSING(ID) : null;
  return EL;
}

function getstylizercore() {
  return (typeof stylizercore !== 'undefined') ? stylizercore : null;
}

var CRYPTOTYPE = messagetype('CRYPTO', {
  BYTES: numbertype()
});
var PERSISTENCETYPE = messagetype('PERSISTENCE', {
  ACTION: stringtype(),
  KEY: optionaltype(stringtype()),
  VALUE: optionaltype(stringtype())
});
var CREATEELEMENTTYPE = messagetype('CREATEELEMENT', {
  TAG: stringtype(),
  PROPS: optionaltype(objecttype())
});
var CREATEDIVTYPE = messagetype('CREATEDIV', {});
var CREATEFROMHTMLTYPE = messagetype('CREATEFROMHTML', {
  HTML: stringtype()
});
var PROPERTYTYPE = messagetype('PROPERTY', {
  ID: stringtype(),
  NAME: stringtype(),
  ARGUMENTS: optionaltype(arraytype())
});
var GEOLOCATIONTYPE = messagetype('GEOLOCATION', {
  ENABLEHIGHACCURACY: booleantype(),
  TIMEOUT: numbertype()
});
var LOADSCRIPTTYPE = messagetype('LOADSCRIPT', {
  SRC: stringtype()
});
var LOADINGINDICATORTYPE = messagetype('LOADINGINDICATOR', {
  ACTION: stringtype(),
  MARKUP: optionaltype(stringtype()),
  ID: optionaltype(stringtype())
});

function RENDERHANDLER_PING(ENV, ARGS) { return true; }

function RENDERHANDLER_CRYPTO(ENV, ARGS) {
  var WIN = typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : null));
  var ARRAY = new Uint8Array(ARGS.BYTES);
  WIN.crypto.getRandomValues(ARRAY);
  return { RESPONSE: Array.prototype.slice.call(ARRAY) };
}

function RENDERHANDLER_PERSISTENCE(ENV, ARGS) {
  var WIN = typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : null));
  var STORAGE = WIN.localStorage;
  if (!STORAGE) return { RESPONSE: { ERROR: 'localStorage unavailable' } };
  try {
    if (ARGS.ACTION === 'getItem') return { RESPONSE: { VALUE: STORAGE.getItem(ARGS.KEY) } };
    else if (ARGS.ACTION === 'setItem') { STORAGE.setItem(ARGS.KEY, ARGS.VALUE); return { RESPONSE: { SUCCESS: true } }; }
    else if (ARGS.ACTION === 'removeItem') { STORAGE.removeItem(ARGS.KEY); return { RESPONSE: { SUCCESS: true } }; }
    else if (ARGS.ACTION === 'clear') { STORAGE.clear(); return { RESPONSE: { SUCCESS: true } }; }
    else return { RESPONSE: { ERROR: 'unknown persistence action: ' + ARGS.ACTION } };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_CREATEELEMENT(ENV, ARGS) {
  try {
    var EL = document.createElement(ARGS.TAG);
    if (ARGS.PROPS) Object.keys(ARGS.PROPS).forEach(function(PROP) { EL[PROP] = ARGS.PROPS[PROP]; });
    var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var DOMREFFN = (typeof createdomref === 'function') ? createdomref : function(E) { return E; };
    return { RESPONSE: DOMREFFN(EL, REG) };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_CREATEDIV(ENV, ARGS) {
  try {
    var REG2 = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var DOMREFFN2 = (typeof createdomref === 'function') ? createdomref : function(E) { return E; };
    return { RESPONSE: DOMREFFN2(document.createElement('div'), REG2) };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_CREATEFROMHTML(ENV, ARGS) {
  try {
    var WRAPPER = document.createElement('div');
    WRAPPER.innerHTML = ARGS.HTML;
    var CHILD = WRAPPER.firstElementChild || WRAPPER;
    var REG3 = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var DOMREFFN3 = (typeof createdomref === 'function') ? createdomref : function(E) { return E; };
    return { RESPONSE: DOMREFFN3(CHILD, REG3) };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_PROPERTY(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function() { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var FN = EL[ARGS.NAME];
  if (typeof FN !== 'function') return { RESPONSE: { ERROR: 'property "' + ARGS.NAME + '" is not a function' } };
  try { return { RESPONSE: FN.apply(EL, ARGS.ARGUMENTS || []) }; } catch (E) { return { RESPONSE: { ERROR: E.message } }; }
}

function RENDERHANDLER_GEOLOCATION(ENV, ARGS) {
  return new Promise(function(RESOLVE) {
    var WIN = typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : null));
    var GEO = WIN.navigator && WIN.navigator.geolocation;
    if (!GEO) { RESOLVE({ RESPONSE: { ERROR: 'geolocation API unavailable' } }); return; }
    GEO.getCurrentPosition(
      function(POS) { RESOLVE({ RESPONSE: { LATITUDE: POS.coords.latitude, LONGITUDE: POS.coords.longitude, ACCURACY: POS.coords.accuracy } }); },
      function(ERR) { RESOLVE({ RESPONSE: { ERROR: 'geolocation failed: ' + ERR.message } }); },
      { enableHighAccuracy: ARGS.ENABLEHIGHACCURACY || false, timeout: ARGS.TIMEOUT || 5000 }
    );
  });
}

function RENDERHANDLER_LOADSCRIPT(ENV, ARGS) {
  return new Promise(function(RESOLVE) {
    if (!ARGS.SRC || typeof ARGS.SRC !== 'string') {
      RESOLVE({ RESPONSE: { LOADED: false, ERROR: 'LOADSCRIPT requires SRC as a non-empty string' } });
      return;
    }
    if (typeof document === 'undefined' || !document.head) {
      RESOLVE({ RESPONSE: { LOADED: false, ERROR: 'document.head unavailable' } });
      return;
    }
    var SETTLED = false;
    var TIMER = null;
    function settle(PAYLOAD) {
      if (SETTLED) return;
      SETTLED = true;
      if (TIMER !== null) clearTimeout(TIMER);
      RESOLVE({ RESPONSE: PAYLOAD });
    }
    var S = document.createElement('script');
    S.src = ARGS.SRC;
    S.addEventListener('load', function() { settle({ LOADED: true }); }, { once: true });
    S.addEventListener('error', function() { settle({ LOADED: false, ERROR: 'failed to load ' + ARGS.SRC }); }, { once: true });
    TIMER = setTimeout(function() {
      settle({ LOADED: false, ERROR: 'load-timeout: ' + ARGS.SRC });
    }, GETSCRIPTLOADTIMEOUT());
    document.head.appendChild(S);
  });
}

function RENDERHANDLER_RECOVER(ENV, ARGS) {
  return WAITFORDOMREADY().then(function() {
    return DBRESTORE('actor:state:render').then(function(SAVED) {
      var NEXTENV = {};
      Object.keys(ENV).forEach(function(K) { NEXTENV[K] = ENV[K]; });
      NEXTENV.RENDER = (SAVED !== null && SAVED !== undefined) ? SAVED : { HTML: '', VIEWPORT: null, ACTORREGISTRY: null, SCRIPTTAGS: [] };
      SCHEDULEGCCYCLE(NEXTENV.RENDER);
      REINJECTSCRIPTTAGS(NEXTENV.RENDER.SCRIPTTAGS || NEXTENV.RENDER.scriptTags || []);
      SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
        UPDATES: [{ PATH: 'RENDER', VALUE: NEXTENV.RENDER }]
      }, GENERATETAG(), 'RENDERACTOR');
      return NEXTENV;
    }).catch(function(E) {
      var NEXTENV = {};
      Object.keys(ENV).forEach(function(K) { NEXTENV[K] = ENV[K]; });
      NEXTENV.RENDER = { HTML: '', VIEWPORT: null, ACTORREGISTRY: null, SCRIPTTAGS: [] };
      SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
        UPDATES: [{ PATH: 'RENDER', VALUE: NEXTENV.RENDER }]
      }, GENERATETAG(), 'RENDERACTOR');
      return NEXTENV;
    });
  });
}

function RENDERHANDLER_LOADINGINDICATOR(ENV, ARGS) {
  var action = ARGS.ACTION;
  var id = (typeof ARGS.ID === 'string' && ARGS.ID.length > 0) ? ARGS.ID : 'loadingindicator';
  if (action === 'SHOW') {
    var defaultmarkup = '<span role="status" aria-live="polite"></span>';
    var markup = (typeof ARGS.MARKUP === 'string' && ARGS.MARKUP.length > 0) ? ARGS.MARKUP : defaultmarkup;
    var existing = document.getElementById(id);
    if (!existing) {
      var wrapper = document.createElement('div');
      wrapper.id = id;
      wrapper.innerHTML = markup;
      document.body.appendChild(wrapper);
      return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'SHOW', CREATED: true } };
    }
    existing.innerHTML = markup;
    return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'SHOW', CREATED: false } };
  }
  if (action === 'HIDE') {
    var el = document.getElementById(id);
    if (el && el.parentNode) { el.parentNode.removeChild(el); return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'HIDE', REMOVED: true } }; }
    return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'HIDE', REMOVED: false } };
  }
  return { RESPONSE: { ERROR: 'LOADINGINDICATOR requires ACTION SHOW|HIDE' } };
}

REGISTERACTORMESSAGE('RENDERACTOR', PINGTYPE,
  RENDERHANDLER_PING);

REGISTERACTORMESSAGE('RENDERACTOR', CRYPTOTYPE,
  RENDERHANDLER_CRYPTO);

REGISTERACTORMESSAGE('RENDERACTOR', PERSISTENCETYPE,
  RENDERHANDLER_PERSISTENCE);

REGISTERACTORMESSAGE('RENDERACTOR', CREATEELEMENTTYPE,
  RENDERHANDLER_CREATEELEMENT);

REGISTERACTORMESSAGE('RENDERACTOR', CREATEDIVTYPE,
  RENDERHANDLER_CREATEDIV);

REGISTERACTORMESSAGE('RENDERACTOR', CREATEFROMHTMLTYPE,
  RENDERHANDLER_CREATEFROMHTML);

REGISTERACTORMESSAGE('RENDERACTOR', PROPERTYTYPE,
  RENDERHANDLER_PROPERTY);

REGISTERACTORMESSAGE('RENDERACTOR', GEOLOCATIONTYPE,
  RENDERHANDLER_GEOLOCATION);

REGISTERACTORMESSAGE('RENDERACTOR', LOADSCRIPTTYPE,
  RENDERHANDLER_LOADSCRIPT);

REGISTERACTORMESSAGE('RENDERACTOR', RECOVERTYPE,
  RENDERHANDLER_RECOVER);

REGISTERACTORMESSAGE('RENDERACTOR', LOADINGINDICATORTYPE,
  RENDERHANDLER_LOADINGINDICATOR);

function FAILEDELEMENT(ID) {
  return { RESPONSE: { ERROR: 'element not found: ' + ID } };
}

function SKIPPEDELEMENT(ID) {
  return { RESPONSE: { APPLIED: false, SKIPPED: 'element not found: ' + ID } };
}
var CANONICALTYPE = messagetype('CANONICAL', {
    VALUES: arraytype(),
    FORMAT: optionaltype(stringtype())
});

function yjcanonicaljsonnode(v) {
    if (v === null || v === undefined) return txtext('');
    if (Array.isArray(v)) {
        var items = [];
        for (var i = 0; i < v.length; i++) items.push(txelem('li', {}, [yjcanonicaljsonnode(v[i])]));
        return txelem('ul', {}, items);
    }
    if (typeof v === 'object') {
        var kids = [];
        var keys = Object.keys(v);
        for (var k = 0; k < keys.length; k++) {
            kids.push(txelem('dt', {}, [txtext(keys[k])]));
            kids.push(txelem('dd', {}, [yjcanonicaljsonnode(v[keys[k]])]));
        }
        return txelem('dl', {}, kids);
    }
    if (typeof v === 'string' && typeof txclassifyvalue === 'function') {
        var cls = txclassifyvalue(v);
        if (cls.length === 0) return txtext('');
        if (cls.length === 1) return txproject(cls[0]);
        return txelem('div', {}, cls.map(txproject));
    }
    return txtext(String(v));
}

function yjcanonicalmdheading(t) {
    var n = 0;
    while (n < 6 && n < t.length && t.charAt(n) === '#') n++;
    if (n === 0) return null;
    if (t.length > n && t.charAt(n) === ' ') return { level: n, text: t.slice(n + 1) };
    return null;
}

function yjcanonicalmdlist(t) {
    var c = t.charAt(0);
    if ((c === '-' || c === '*' || c === '+') && t.length > 1 && t.charAt(1) === ' ') return true;
    return false;
}

function yjcanonicalfrommd(text) {
    var lines = String(text).split('\n');
    var out = [];
    var i = 0;
    while (i < lines.length) {
        var t = txtrimleft(lines[i]);
        if (t.length === 0) { i++; continue; }

        var h = yjcanonicalmdheading(t);
        if (h !== null) {
            out.push(txelem('h' + h.level, {}, [txtext(h.text)]));
            i++;
            continue;
        }

        if (yjcanonicalmdlist(t)) {
            var items = [];
            while (i < lines.length) {
                var lt = txtrimleft(lines[i]);
                if (!yjcanonicalmdlist(lt)) break;
                items.push(txelem('li', {}, [txtext(lt.slice(2))]));
                i++;
            }
            out.push(txelem('ul', {}, items));
            continue;
        }

        if (t.charAt(0) === '>') {
            out.push(txelem('blockquote', {}, [txtext(txtrimleft(t.slice(1)))]));
            i++;
            continue;
        }

        if (t.length >= 3 && t.charAt(0) === '`' && t.charAt(1) === '`' && t.charAt(2) === '`') {
            i++;
            var code = [];
            while (i < lines.length) {
                var ct = txtrimleft(lines[i]);
                if (ct.length >= 3 && ct.charAt(0) === '`' && ct.charAt(1) === '`' && ct.charAt(2) === '`') { i++; break; }
                code.push(lines[i]);
                i++;
            }
            out.push(txelem('pre', {}, [txtext(code.join('\n'))]));
            continue;
        }

        var para = [t];
        i++;
        while (i < lines.length) {
            var pt = txtrimleft(lines[i]);
            if (pt.length === 0) break;
            if (yjcanonicalmdheading(pt) !== null) break;
            if (yjcanonicalmdlist(pt)) break;
            if (pt.charAt(0) === '>') break;
            para.push(pt);
            i++;
        }
        out.push(txelem('p', {}, [txtext(para.join('\n'))]));
    }
    return out;
}

function yjcanonicalmember(value, format) {
    if (format === 'canonical') {
        var c = iscanonicalmember(value, 'tx-tree@1');
        if (!c.ok) return { ok: false, refusal: { convertererror: { message: 'not-member', path: c.path } } };
        return { ok: true, nodes: [value] };
    }
    if (format === 'json') {
        var parsed;
        try {
            parsed = JSON.parse(String(value));
        } catch (e) {
            return { ok: false, refusal: { convertererror: { message: 'json-parse', path: '/values' } } };
        }
        return { ok: true, nodes: [yjcanonicaljsonnode(parsed)] };
    }
    if (format === 'html') {
        var nodes = wtparsehtml(String(value));
        if (!Array.isArray(nodes)) {
            return { ok: false, refusal: { convertererror: { message: 'html-parse', path: '/values' } } };
        }
        return { ok: true, nodes: nodes };
    }
    if (format === 'md') {
        return { ok: true, nodes: yjcanonicalfrommd(String(value)) };
    }
    return { ok: false, refusal: { unrepresentable: String(format) } };
}

function RENDERHANDLER_CANONICAL(ENV, ARGS) {
    var values = null;
    if (ARGS && Array.isArray(ARGS.VALUES)) values = ARGS.VALUES;
    else if (ARGS && ARGS.VALUE !== undefined) values = [ARGS.VALUE];
    if (values === null) {
        return { RESPONSE: { convertererror: { message: 'no-values', path: '/values' } } };
    }

    var nodes = [];
    for (var i = 0; i < values.length; i++) {
        var format = (ARGS && typeof ARGS.FORMAT === 'string' && ARGS.FORMAT.length > 0)
            ? ARGS.FORMAT
            : txdetect(values[i]);
        var res = yjcanonicalmember(values[i], format);
        if (res.ok !== true) return { RESPONSE: res.refusal };
        for (var j = 0; j < res.nodes.length; j++) nodes.push(res.nodes[j]);
    }

    var tree = txelem('div', {}, nodes);
    var verdict = iscanonicalmember(tree, 'tx-tree@1');
    if (!verdict.ok) {
        return { RESPONSE: { convertererror: { message: 'canonical-validation', path: verdict.path } } };
    }
    return { RESPONSE: tree };
}

REGISTERACTORMESSAGE('RENDERACTOR', CANONICALTYPE, RENDERHANDLER_CANONICAL);

function PANELPANEENTRY(PANEID) {
  var PANE = document.getElementById(PANEID);
  if (!PANE) return null;
  var CONTENT = OBJCONTENT(PANE);
  var INTRINSICW = OBJNUM(CONTENT.INTRINSIC.W, 0);
  var INTRINSICH = OBJNUM(CONTENT.INTRINSIC.H, 0);
  if (INTRINSICW <= 0 && INTRINSICH <= 0) return { HIDDEN: true, ID: PANEID };
  var MINWIDTH = 0;
  {
    var GUESS = (OBJNUM(CONTENT.CENSUS.BUTTONS, 0) >= 1) ? 260 : INTRINSICW;
    if (GUESS > 480) GUESS = 480;
    if (GUESS < 200) GUESS = 200;
    MINWIDTH = GUESS;
  }
  return {
    ID: PANEID,
    INTRINSICW: INTRINSICW,
    INTRINSICH: INTRINSICH,
    MINWIDTH: MINWIDTH,
    TEXT: OBJNUM(CONTENT.CENSUS.TEXT, 0),
    BUTTONS: OBJNUM(CONTENT.CENSUS.BUTTONS, 0),
    IMAGES: OBJNUM(CONTENT.CENSUS.IMAGES, 0),
    SCROLL: OBJNUM(CONTENT.CENSUS.SCROLLBOXES, 0)
  };
}

function PANELPANESOF(PANELID) {
  var PANES = [];
  var HIDDEN = 0;
  PANELCHILDOF(PANELID).forEach(function (CHILDID) {
    var ENTRY = PANELPANEENTRY(CHILDID);
    if (ENTRY === null) return;
    if (ENTRY.HIDDEN === true) {
      HIDDEN = HIDDEN + 1;
      return;
    }
    PANES.push(ENTRY);
  });
  return { PANES: PANES, HIDDEN: HIDDEN };
}

function PANELMEASUREOF(PANELID, RESERVE) {
  var PANEL = document.getElementById(PANELID);
  var CTX = (typeof RELAYOUTCONTEXT === 'function') ? RELAYOUTCONTEXT(document.body || null) : {};
  var BOX = (typeof RELAYOUTPARENTBOX === 'function' && PANEL) ? RELAYOUTPARENTBOX(PANEL) : { W: 0, H: 0 };
  var GAP = 0;
  var REGISTER = PANELPLACEMENTS[String(PANELID)];
  if (REGISTER && typeof REGISTER.GAP === 'number') GAP = REGISTER.GAP;
  else if (CTX.SPACING && typeof CTX.SPACING.gap === 'number') GAP = CTX.SPACING.gap;
  var COLLECTED = PANELPANESOF(PANELID);
  var PANES = COLLECTED.PANES;
  var MINW = 0;
  var MAXW = 0;
  PANES.forEach(function (PANE) {
    if (PANE.MINWIDTH > MINW) MINW = PANE.MINWIDTH;
    if (PANE.INTRINSICW > MAXW) MAXW = PANE.INTRINSICW;
  });
  var CLIENT = PANEL ? OBJNUM(PANEL.clientWidth, 0) : 0;
  var RECT = (PANEL && typeof PANEL.getBoundingClientRect === 'function') ? PANEL.getBoundingClientRect() : null;
  var PT = RECT ? OBJNUM(RECT.top, 0) : 0;
  var RESERVED = CLIENT;
  if (RESERVE === true && MAXW > CLIENT && CLIENT > 0) RESERVED = Math.max(0, CLIENT - 15);
  return {
    W: RESERVED,
    H: PANEL ? OBJNUM(PANEL.clientHeight, 0) : 0,
    PT: PT,
    PB: OBJNUM(CTX.ROOTBOTTOM, 0),
    VW: OBJNUM(CTX.VIEWPORTWIDTH, 0),
    VH: OBJNUM(CTX.VIEWPORTHEIGHT, 0),
    N: PANES.length,
    HIDDEN: COLLECTED.HIDDEN,
    MEASURED: !(PANES.length === 0 && COLLECTED.HIDDEN > 0),
    SP: GAP,
    GAP: GAP,
    MINW: MINW,
    MAXW: MAXW,
    PANES: PANES,
    CHILDREN: PANELCHILDOF(PANELID),
    PARENT: { W: OBJNUM(BOX.W, 0), H: OBJNUM(BOX.H, 0) },
    RESERVED: (RESERVED !== CLIENT),
    PANELID: String(PANELID)
  };
}

function PANELLAYOUTNAMED(ENTRY, DECISION, SOURCE, FORCED) {
  var REASON = (ENTRY.REASON === null || ENTRY.REASON === undefined) ? 'ranked' : String(ENTRY.REASON);
  return {
    name: ENTRY.NAME,
    columns: ENTRY.COLS,
    gap: DECISION.GAP,
    height: 'auto',
    spans: DECISION.CONTENT.SPANSUM,
    pinned: SOURCE === 'user',
    source: SOURCE,
    reason: FORCED ? ('forced:' + REASON) : REASON,
    heuristicrevision: DECISION.REVISION,
    available: (DECISION.AVAILABLE === undefined) ? null : DECISION.AVAILABLE,
    score: ENTRY.SCORE,
    columnwidth: ENTRY.COLW
  };
}

function PANELLAYOUTOF(DECISION) {
  return PANELLAYOUTNAMED(DECISION.WINNER, DECISION, 'default', false);
}

function PANELDECISIONOF(PANELID, OPTIONS) {
  var OPT = (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {};
  var MEASURE = PANELMEASUREOF(PANELID, OPT.RESERVE === true);
  var DECISION = optimizerapply('panelorganizer', MEASURE, { panes: MEASURE.PANES, latch: OPT.LATCH || {}, memory: OPT.MEMORY || null, width: MEASURE.W, gap: MEASURE.GAP }, null);
  DECISION.MEASURE = MEASURE;
  return DECISION;
}

function PANELAPPLYNAMED(PANELID, DECISION, ENTRY, FORCED) {
  var PANEL = document.getElementById(PANELID);
  if (!PANEL || !ENTRY) return false;
  var SHAPE = (ENTRY.NAME === 'stack') ? 'column' : 'row';
  var COLUMNS = Math.max(1, Math.floor(OBJNUM(ENTRY.COLS, 1)));
  var GAP = Math.max(0, OBJNUM(DECISION.GAP, 0));
  var POLICY = null;
  if (ENTRY.NAME === 'sidebar') {
    POLICY = {
      DOMINANT: (DECISION.CONTENT && DECISION.CONTENT.DOMINANT !== undefined)
        ? String(DECISION.CONTENT.DOMINANT) : null,
      WIDE: OBJNUM(ENTRY.COLW, 0),
      NARROW: OBJNUM(ENTRY.NARROW, 0)
    };
  }
  PANELPLACEMENTS[String(PANELID)] = { COLUMNS: COLUMNS, GAP: GAP, SHAPE: SHAPE, POLICY: POLICY };
  return PANELREDRAW(PANELID, {
    name: ENTRY.NAME, columns: COLUMNS, gap: GAP,
    forced: FORCED === true, reason: ENTRY.REASON
  });
}
var MODALANIMATETYPE = messagetype('MODALANIMATE', {
  ACTION: stringtype(),
  ANIMATIONID: stringtype(),
  STATUS: optionaltype(objecttype()),
  COMPLETION: optionaltype(objecttype()),
  MOTION: optionaltype(objecttype()),
  PANEL: optionaltype(stringtype()),
  PARENT: optionaltype(stringtype()),
  SPAN: optionaltype(numbertype()),
  DWELL: optionaltype(numbertype()),
  RESTART: optionaltype(anytype())
});

var PANEANIMATETYPE = messagetype('PANEANIMATE', {
  ACTION: stringtype(),
  ANIMATIONID: stringtype(),
  STATUS: optionaltype(objecttype()),
  COMPLETION: optionaltype(objecttype()),
  MOTION: optionaltype(objecttype()),
  PANEL: optionaltype(stringtype()),
  PARENT: optionaltype(stringtype()),
  SPAN: optionaltype(numbertype()),
  DWELL: optionaltype(numbertype()),
  RESTART: optionaltype(anytype())
});

var ANIMATIONSURFACES = {};

var GRAPHICDETACHTYPE = messagetype('GRAPHICDETACH', {
  ANIMATIONID: stringtype()
});

var GRAPHICANIMATETYPE = messagetype('GRAPHICANIMATE', {
  ACTION: stringtype(),
  ANIMATIONID: stringtype(),
  MOTION: optionaltype(objecttype()),
  INTERVAL: optionaltype(numbertype()),
  TIMEOUT: optionaltype(numbertype()),
  DWELL: optionaltype(numbertype()),
  RESTART: optionaltype(anytype())
});

function ANIMATIONREGISTRY(ENV) {
  return ANIMATIONSURFACES;
}

function ANIMATIONSURFACE(ENV, ID) {
  var SURFACES = ANIMATIONREGISTRY(ENV);
  return SURFACES[String(ID)] || null;
}

function ANIMATIONNODE(ID) {
  return document.getElementById(ID);
}

function ANIMATIONMAKENODE(TAG, ID, PARENT, STYLE, ATTRS) {
  var NODE = document.createElement(TAG);
  NODE.setAttribute('id', ID);
  if (ATTRS) {
    Object.keys(ATTRS).forEach(function (KEY) {
      NODE.setAttribute(KEY, ATTRS[KEY]);
    });
  }
  if (STYLE) {
    Object.keys(STYLE).forEach(function (KEY) {
      NODE.style[KEY] = STYLE[KEY];
    });
  }
  if (PARENT) PARENT.appendChild(NODE);
  return NODE;
}

function ANIMATIONPARENT(NAME) {
  return document.getElementById(NAME) || document.body;
}

function ANIMATIONMOTIONIDS(ROOT, ID) {
  var ALL = ROOT.getElementsByTagName('*');
  var IDS = [];
  var INDEX = 0;
  while (INDEX < ALL.length) {
    var NODE = ALL[INDEX];
    if (!NODE.getAttribute('id')) {
      var MINTED = ID + '-motion-' + String(IDS.length);
      NODE.setAttribute('id', MINTED);
      IDS.push(MINTED);
    } else {
      IDS.push(String(NODE.getAttribute('id')));
    }
    INDEX = INDEX + 1;
  }
  return IDS;
}

function ANIMATIONASSIGNIDS(ROOT, ID) {
  return ANIMATIONMOTIONIDS(ROOT, ID).length;
}

function ANIMATIONLINEINTO(NODE, LINE) {
  if (!NODE || !LINE) return false;
  NODE.innerHTML = LINE.html;
  NODE.setAttribute('role', LINE.role);
  NODE.setAttribute('aria-live', LINE.live);
  NODE.setAttribute('aria-atomic', LINE.atomic === true ? 'true' : 'false');
  return true;
}

function ANIMATIONSURFACEBUILD(ENV, ARGS, KIND) {
  var ID = ARGS.ANIMATIONID;
  var PANELID = ARGS.PANEL || (ID + '-panel');
  var HOSTID = ID + '-host';
  var PANEID = ID + '-pane';
  var STATUSID = ID + '-status';
  var GRAPHICID = ID + '-graphic';
  var BACKDROPID = ID + '-backdrop';
  var TEXTID = ID + '-text';
  var EXISTING = ANIMATIONNODE(HOSTID);
  if (EXISTING) {
    var PRIOR = ANIMATIONSURFACE(ENV, ID);
    if (PRIOR) {
      if (PRIOR.TIMER) clearTimeout(PRIOR.TIMER);
      PRIOR.TIMER = null;
    }
    EXISTING.parentNode.removeChild(EXISTING);
  }
  var PARENT = ANIMATIONPARENT(ARGS.PARENT || 'body');

  var HOSTSTYLE = (KIND === 'modal')
    ? { position: 'fixed', top: '0', left: '0', width: '100%', height: '100%', zIndex: '900' }
    : { position: 'relative', display: 'block', width: '100%' };
  var HOST = ANIMATIONMAKENODE('div', HOSTID, PARENT, HOSTSTYLE, null);
  var BACKDROP = null;
  if (KIND === 'modal') {
    BACKDROP = ANIMATIONMAKENODE('div', BACKDROPID, HOST, null, { 'aria-hidden': 'true' });
  }
  var PANEL = ANIMATIONNODE(PANELID);
  if (!PANEL) {
    PANEL = ANIMATIONMAKENODE('div', PANELID, HOST, (KIND === 'modal')
      ? null
      : { position: 'relative', width: '100%', padding: '0.5rem' },
    (KIND === 'modal') ? { role: 'dialog', 'aria-modal': 'true' } : { role: 'region' });
  } else if (PANEL.parentNode !== HOST) {
    HOST.appendChild(PANEL);
  }
  if (typeof PANELPLACEMENTS !== 'undefined' && !PANELPLACEMENTS[String(PANELID)]) {
    PANELPLACEMENTS[String(PANELID)] = { COLUMNS: 1, GAP: 0, SHAPE: 'column' };
  }
  var BUILT = null;
  if (typeof RENDERHANDLER_PANEBUILD === 'function') {
    BUILT = RENDERHANDLER_PANEBUILD(ENV, {
      ID: ID,
      PANEID: PANEID,
      PANELID: PANELID,
      SPAN: (typeof ARGS.SPAN === 'number' && ARGS.SPAN > 0) ? ARGS.SPAN : 1,
      SPEC: {},
      DISTRIBUTE: false
    });
  }
  var PANE = ANIMATIONNODE(PANEID);
  if (!PANE) {
    PANE = ANIMATIONMAKENODE('div', PANEID, PANEL, { display: 'block' }, null);
  }
  var GRAPHIC = ANIMATIONMAKENODE('div', GRAPHICID, PANE, { display: 'block', pointerEvents: 'none' }, { 'aria-hidden': 'true' });
  var STATUS = ANIMATIONMAKENODE('div', STATUSID, PANE, { display: 'block' }, { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
  var TEXT = ANIMATIONMAKENODE('div', TEXTID, PANE, { display: 'block' }, { 'aria-hidden': 'true' });
  ANIMATIONLINEINTO(STATUS, ARGS.STATUS);
  var MOTION = ARGS.MOTION || null;
  var MOTIONROOT = null;
  var MOTIONKIND = null;
  if (MOTION && typeof MOTION.svg === 'string') {
    GRAPHIC.innerHTML = MOTION.svg;
    MOTIONROOT = GRAPHIC.firstElementChild;
    ANIMATIONASSIGNIDS(GRAPHIC, ID);
    MOTIONKIND = (typeof MOTION.kind === 'string') ? MOTION.kind : null;
  }
  var SURFACE = {
    id: ID,
    kind: KIND,
    host: HOSTID,
    panel: PANELID,
    pane: PANEID,
    status: STATUSID,
    graphic: GRAPHICID,
    backdrop: KIND === 'modal' ? BACKDROPID : null,
    text: TEXTID,
    ast: (MOTION && MOTION.ast) ? MOTION.ast : null,
    motionkind: MOTIONKIND,
    statusline: ARGS.STATUS || null,
    completionline: ARGS.COMPLETION || null,
    span: (typeof ARGS.SPAN === 'number' && ARGS.SPAN > 0) ? ARGS.SPAN : 1,
    dwell: (typeof ARGS.DWELL === 'number' && ARGS.DWELL >= 0) ? ARGS.DWELL : 240,
    startedat: Date.now(),
    phase: 'run',
    timer: null,
    poses: {},
    frame: 0,
    gone: false
  };
  ANIMATIONREGISTRY(ENV)[String(ID)] = SURFACE;
  if (typeof PANELREGISTER === 'function') {
    PANELREGISTER('animation', ID, { host: HOSTID, panel: PANELID, children: [PANEID] });
  }
  if (KIND === 'modal' && typeof DRAWOBJECTS === 'function') {
    var VIEWPORT = (typeof SCREENVIEWPORT === 'function') ? SCREENVIEWPORT(null) : { WIDTH: 0, HEIGHT: 0 };
    var PANELWIDTH = Math.min(512, Math.max(240, Math.round(VIEWPORT.WIDTH * 0.9)));
    DRAWOBJECTS([
      { ID: HOSTID, X: 0, Y: 0, WIDTH: VIEWPORT.WIDTH, HEIGHT: VIEWPORT.HEIGHT, Z: 900, FIXED: true },
      { ID: BACKDROPID, PARENT: HOSTID, X: 0, Y: 0, WIDTH: VIEWPORT.WIDTH, HEIGHT: VIEWPORT.HEIGHT,
        Z: 1, TAG: 'div', BACKGROUND: 'rgba(0,0,0,0.55)' },
      { ID: PANELID, PARENT: HOSTID, X: 0, Y: 0, WIDTH: PANELWIDTH, HEIGHT: 0, Z: 2 }
    ]);
    if (typeof PANELPLACEALL === 'function') PANELPLACEALL(PANELID, 'column', 0, 1);
    var PANELHEIGHT = OBJNUM(PANE.offsetHeight, 0);
    DRAWOBJECTS([{
      ID: PANELID, PARENT: HOSTID,
      X: Math.max(0, Math.round((VIEWPORT.WIDTH - PANELWIDTH) / 2)),
      Y: Math.max(0, Math.round((VIEWPORT.HEIGHT - PANELHEIGHT) / 2)),
      WIDTH: PANELWIDTH, HEIGHT: PANELHEIGHT, Z: 2
    }]);
  }
  return SURFACE;
}

function ANIMATIONCMDVALUE(CMD, FROM, TO, K) {
  var A = (FROM && FROM.fields) ? FROM.fields : {};
  var B = (TO && TO.fields) ? TO.fields : {};
  if (CMD.cmd === MOTIONCMDS.ROTATE) return { degrees: parseFloat(ANIMATIONLERP(String(A.degrees) + 'deg', String(B.degrees) + 'deg', K)) };
  if (CMD.cmd === MOTIONCMDS.TRANSLATE) {
    return {
      x: parseFloat(ANIMATIONLERP(String(A.x) + 'px', String(B.x) + 'px', K)),
      y: parseFloat(ANIMATIONLERP(String(A.y) + 'px', String(B.y) + 'px', K))
    };
  }
  if (CMD.cmd === MOTIONCMDS.OPACITY) return { value: parseFloat(ANIMATIONLERP(String(A.value), String(B.value), K)) };
  if (CMD.cmd === MOTIONCMDS.DASH) return { offset: parseFloat(ANIMATIONLERP(String(A.offset) + 'px', String(B.offset) + 'px', K)) };
  if (CMD.cmd === MOTIONCMDS.FILL) return { value: K >= 0.5 ? B.value : A.value };
  return {};
}

function ANIMATIONSTEPS(POSE, ELAPSED) {
  var OUT = [];
  var INDEX = 0;
  while (INDEX < POSE.length) {
    var CMD = POSE[INDEX];
    if (CMD.every !== null && CMD.every !== undefined) {
      if (CMD.cmd === MOTIONCMDS.ROTATE) OUT.push({ cmd: CMD.cmd, target: CMD.target, fields: { degrees: MOTIONSTEP(CMD.fields.degrees, 1, ELAPSED, CMD.every), origin: CMD.fields.origin } });
      if (CMD.cmd === MOTIONCMDS.TRANSLATE) OUT.push({ cmd: CMD.cmd, target: CMD.target, fields: { x: MOTIONSTEP(CMD.fields.x, 1, ELAPSED, CMD.every), y: MOTIONSTEP(CMD.fields.y, 1, ELAPSED, CMD.every) } });
      if (CMD.cmd === MOTIONCMDS.OPACITY) OUT.push({ cmd: CMD.cmd, target: CMD.target, fields: { value: MOTIONSTEP(CMD.fields.value, 0.05, ELAPSED, CMD.every) } });
    } else {
      OUT.push(CMD);
    }
    INDEX = INDEX + 1;
  }
  return OUT;
}

function ANIMATIONPOSEWRITE(SURFACE, POSE) {
  var INDEX = 0;
  var SEEN = {};
  while (INDEX < POSE.length) {
    var CMD = POSE[INDEX];
    var ID = CMD.target;
    if (typeof ID === 'string' && ID.length > 0 && ID.indexOf(' ') < 0) {
      var NODE = ANIMATIONNODE(ID);
      if (NODE) {
        if (!SEEN[ID]) {
          SEEN[ID] = { x: 0, y: 0, deg: 0 };
          var BUCKET = SURFACE.poses[ID] || SEEN[ID];
          SEEN[ID].x = BUCKET.x || 0;
          SEEN[ID].y = BUCKET.y || 0;
          SEEN[ID].deg = BUCKET.deg || 0;
        }
        if (CMD.cmd === MOTIONCMDS.TRANSLATE) {
          SEEN[ID].x = CMD.fields.x;
          SEEN[ID].y = CMD.fields.y;
        }
        if (CMD.cmd === MOTIONCMDS.ROTATE) SEEN[ID].deg = CMD.fields.degrees;
        if (CMD.cmd === MOTIONCMDS.OPACITY) NODE.style.opacity = String(CMD.fields.value);
        if (CMD.cmd === MOTIONCMDS.DASH) {
          NODE.style.strokeDashoffset = String(CMD.fields.offset);
          if (CMD.fields.dash !== undefined) NODE.style.strokeDasharray = String(CMD.fields.dash) + (CMD.fields.gap !== undefined ? ' ' + String(CMD.fields.gap) : '');
        }
        if (CMD.cmd === MOTIONCMDS.FILL) NODE.style.fill = String(CMD.fields.value);
        SURFACE.poses[ID] = SEEN[ID];
      }
    }
    INDEX = INDEX + 1;
  }
  Object.keys(SEEN).forEach(function (KEY) {
    var NODE = ANIMATIONNODE(KEY);
    if (!NODE) return;
    NODE.style.transform = 'translate(' + String(SEEN[KEY].x) + 'px,' + String(SEEN[KEY].y) + 'px) rotate(' + String(SEEN[KEY].deg) + 'deg)';
  });
}

function ANIMATIONFRAMESWRITE(SURFACE, CMD, ELAPSED) {
  if (!CMD.fields || Array.isArray(CMD.fields.svgs) === false) return;
  var INDEX = MOTIONFRAMEINDEX(CMD.fields.offset, ELAPSED, CMD.every === null ? 100 : CMD.every, CMD.fields.svgs.length, CMD.fields.loop !== false);
  if (SURFACE.frame === INDEX && SURFACE.written === true) return;
  var NODE = CMD.target ? ANIMATIONNODE(CMD.target) : ANIMATIONNODE(SURFACE.graphic);
  if (!NODE) return;
  NODE.innerHTML = CMD.fields.svgs[INDEX];
  SURFACE.frame = INDEX;
  SURFACE.written = true;
}

function ANIMATIONFRAME(SURFACE) {
  if (!SURFACE.ast || SURFACE.gone === true) return;
  var NOW = Date.now();
  var ELAPSED = MOTIONCLOCKREAD(SURFACE.ast.clock, NOW, SURFACE.startedat);
  var STATES = SURFACE.ast.states;
  if (!STATES || STATES.length === 0) return;
  var DURATION = SURFACE.ast.duration;
  var PHASE = ANIMATIONPHASE(ELAPSED, DURATION, SURFACE.ast.loop === true);
  var SPAN = (SURFACE.ast.loop === true && ELAPSED >= DURATION) ? (MOTIONCLOCKREAD(SURFACE.ast.clock, NOW, SURFACE.startedat) % DURATION) : Math.min(ELAPSED, DURATION);
  var LEFT = STATES[0];
  var RIGHT = STATES[STATES.length - 1];
  var INDEX = 0;
  while (INDEX < STATES.length) {
    if (STATES[INDEX].at <= SPAN) LEFT = STATES[INDEX];
    if (STATES[INDEX].at > SPAN) {
      RIGHT = STATES[INDEX];
      break;
    }
    INDEX = INDEX + 1;
  }
  var K = 0;
  if (RIGHT.at > LEFT.at) K = (SPAN - LEFT.at) / (RIGHT.at - LEFT.at);
  var POSE = ANIMATIONSTEPS(LEFT.pose, ELAPSED);
  var ROUTES = LEFT.routes || [];
  ROUTES.forEach(function (ROUTE) {
    var FROM = null;
    var TO = null;
    LEFT.pose.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) FROM = CMD; });
    RIGHT.pose.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) TO = CMD; });
    if (!FROM || !TO) return;
    var EASED = ANIMATIONEASE(ROUTE.easing, K);
    var VALUE = ANIMATIONCMDVALUE(FROM, FROM, TO, EASED === null ? K : EASED);
    POSE.push({ cmd: FROM.cmd, target: FROM.target, fields: {
      degrees: VALUE.degrees !== undefined ? VALUE.degrees : FROM.fields.degrees,
      x: VALUE.x !== undefined ? VALUE.x : FROM.fields.x,
      y: VALUE.y !== undefined ? VALUE.y : FROM.fields.y,
      value: VALUE.value !== undefined ? VALUE.value : FROM.fields.value,
      offset: VALUE.offset !== undefined ? VALUE.offset : FROM.fields.offset,
      dash: FROM.fields.dash,
      gap: FROM.fields.gap
    }, every: null });
  });
  ANIMATIONPOSEWRITE(SURFACE, POSE);
  POSE.forEach(function (CMD) {
    if (CMD.cmd === MOTIONCMDS.FRAMES) ANIMATIONFRAMESWRITE(SURFACE, CMD, ELAPSED);
  });
  SURFACE.lastphase = PHASE;
}

function ANIMATIONLOOP(SURFACE) {
  if (SURFACE.gone === true || SURFACE.phase !== 'run') return;
  ANIMATIONFRAME(SURFACE);
  SURFACE.timer = setTimeout(function () { ANIMATIONLOOP(SURFACE); }, MOTIONDEFAULTS.CADENCE);
}

function ANIMATIONSTARTLOOP(SURFACE) {
  SURFACE.startedat = Date.now();
  SURFACE.phase = 'run';
  SURFACE.poses = {};
  if (SURFACE.timer) clearTimeout(SURFACE.timer);
  ANIMATIONLOOP(SURFACE);
}

function ANIMATIONSTOPSURFACE(SURFACE) {
  if (SURFACE.timer) {
    clearTimeout(SURFACE.timer);
    SURFACE.timer = null;
  }
  SURFACE.phase = 'stopped';
  return SURFACE;
}

function ANIMATIONCOMPLETE(SURFACE, REMOVE) {
  var STATUS = ANIMATIONNODE(SURFACE.status);
  if (STATUS && SURFACE.completionline) ANIMATIONLINEINTO(STATUS, SURFACE.completionline);
  SURFACE.phase = 'complete';
  if (REMOVE === true) {
    var HOST = ANIMATIONNODE(SURFACE.host);
    var DWELL = SURFACE.dwell;
    setTimeout(function () {
      if (HOST && HOST.parentNode) HOST.parentNode.removeChild(HOST);
      SURFACE.gone = true;
    }, DWELL);
  }
  return SURFACE;
}

var GRAPHICRUNS = {};

function GRAPHICNODE(ID) {
  return document.getElementById(String(ID));
}

function GRAPHICNUMBER(VALUE, Fallback) {
  return (typeof VALUE === 'number' && isFinite(VALUE) && VALUE > 0) ? VALUE : Fallback;
}

function GRAPHICRUNBUILD(ARGS) {
  var ID = String(ARGS.ANIMATIONID);
  var NODE = GRAPHICNODE(ID);
  if (!NODE) return null;
  var MOTION = (ARGS.MOTION && typeof ARGS.MOTION === 'object') ? ARGS.MOTION : {};
  var PRIOR = GRAPHICRUNS[ID];
  if (PRIOR && PRIOR.timer) clearTimeout(PRIOR.timer);
  var RUN = {
    id: ID,
    graphic: ID,
    ast: MOTION.ast || null,
    motionkind: (typeof MOTION.kind === 'string') ? MOTION.kind : null,
    interval: GRAPHICNUMBER(ARGS.INTERVAL, MOTIONDEFAULTS.CADENCE),
    timeout: (typeof ARGS.TIMEOUT === 'number' && isFinite(ARGS.TIMEOUT) && ARGS.TIMEOUT > 0) ? ARGS.TIMEOUT : null,
    dwell: GRAPHICNUMBER(ARGS.DWELL, MOTIONDEFAULTS.DWELL),
    motionids: ANIMATIONMOTIONIDS(NODE, ID),
    startedat: Date.now(),
    phase: 'run',
    poses: {},
    frame: 0,
    ticks: 0,
    timer: null,
    gone: false
  };
  GRAPHICRUNS[ID] = RUN;
  return RUN;
}

function GRAPHICRESPONSE(RUN) {
  return {
    RESPONSE: {
      ANIMATIONID: RUN.id,
      PHASE: RUN.phase,
      MOTIONKIND: RUN.motionkind,
      MOTIONIDS: RUN.motionids,
      TICKS: RUN.ticks,
      INTERVAL: RUN.interval,
      TIMEOUT: RUN.timeout,
      DWELL: RUN.dwell
    }
  };
}

function GRAPHICRETIRE(RUN) {
  RUN.gone = true;
  RUN.phase = 'retired';
  RUN.timer = null;
}

function GRAPHICFINISH(RUN, PHASE) {
  if (RUN.timer) clearTimeout(RUN.timer);
  RUN.timer = null;
  RUN.phase = PHASE;
  RUN.timer = setTimeout(function () { GRAPHICRETIRE(RUN); }, RUN.dwell);
  return RUN;
}

function GRAPHICNATIVE(RUN, ELAPSED) {
  var AST = RUN.ast;
  var PROPS = (AST.props && typeof AST.props === 'object') ? AST.props : {};
  var KIND = String(AST.native);
  var NODE = GRAPHICNODE(RUN.graphic);
  if (!NODE || typeof AST.duration !== 'number' || AST.duration <= 0) return;
  var AT = AST.loop === true
    ? MOTIONMOD(ELAPSED / AST.duration, 1)
    : MOTIONCLAMP(ELAPSED / AST.duration, 0, 1);
  if (KIND === MOTIONKINDS.PULSE) {
    ANIMATIONPOSEWRITE(RUN, [{ cmd: MOTIONCMDS.OPACITY, target: RUN.graphic,
      fields: { value: 0.55 + 0.45 * Math.abs(Math.cos(AT * Math.PI)) }, every: null }]);
    return;
  }
  var LIST = (KIND === MOTIONKINDS.COLOUR) ? PROPS.colors : PROPS.svgs;
  if (Array.isArray(LIST) === false || LIST.length < 2) return;
  if (KIND === MOTIONKINDS.COLOUR) {
    ANIMATIONPOSEWRITE(RUN, [{ cmd: MOTIONCMDS.FILL, target: RUN.graphic,
      fields: { value: LIST[Math.min(LIST.length - 1, Math.floor(AT * LIST.length))] }, every: null }]);
    return;
  }
  ANIMATIONFRAMESWRITE(RUN, { cmd: MOTIONCMDS.FRAMES, target: null,
    fields: { svgs: LIST, offset: 0, loop: AST.loop === true },
    every: (typeof PROPS.every === 'number' && PROPS.every > 0) ? PROPS.every : 200 }, ELAPSED);
}

function GRAPHICPOSE(RUN) {
  var ELAPSED = Date.now() - RUN.startedat;
  if (RUN.ast && typeof RUN.ast.native === 'string') { GRAPHICNATIVE(RUN, ELAPSED); return; }
  ANIMATIONFRAME(RUN);
}

function GRAPHICLOOP(RUN) {
  if (RUN.gone === true || RUN.phase !== 'run') return;
  if (!GRAPHICNODE(RUN.id)) {
    RUN.phase = 'detached';
    RUN.gone = true;
    return;
  }
  GRAPHICPOSE(RUN);
  RUN.ticks = RUN.ticks + 1;
  var ELAPSED = Date.now() - RUN.startedat;
  if (RUN.timeout !== null && ELAPSED >= RUN.timeout) { GRAPHICFINISH(RUN, 'timeout'); return; }
  var DURATION = (RUN.ast && typeof RUN.ast.duration === 'number') ? RUN.ast.duration : 0;
  var LOOPING = !!(RUN.ast && RUN.ast.loop === true);
  if (!LOOPING && DURATION > 0 && ELAPSED >= DURATION) {
    GRAPHICPOSE(RUN);
    GRAPHICFINISH(RUN, 'complete');
    return;
  }
  RUN.timer = setTimeout(function () { GRAPHICLOOP(RUN); }, RUN.interval);
}

function GRAPICHOLD(ID) {
  Object.keys(GRAPHICRUNS).forEach(function (KEY) {
    var OTHER = GRAPHICRUNS[KEY];
    if (KEY === ID || !OTHER || !OTHER.ast) return;
    if (COMPMOTIONTARGETS ? COMPMOTIONTARGETS(OTHER.ast).indexOf(ID) !== -1 : false) {
      GRAPHICDISPATCH(null, { ACTION: 'END', ANIMATIONID: KEY });
    }
  });
}

function GRAPHICDISPATCH(ENV, ARGS) {
  var ID = String(ARGS.ANIMATIONID);
  var RUN = GRAPHICRUNS[ID] || null;
  if (ARGS.ACTION === 'START') {
    var BUILT = GRAPHICRUNBUILD(ARGS);
    if (!BUILT) {
      return { RESPONSE: { ERROR: '[ANIMATION] graphic run needs the object in the document: ' + ID,
        PHASE: 'absent', ANIMATIONID: ID } };
    }
    GRAPHICLOOP(BUILT);
    return GRAPHICRESPONSE(BUILT);
  }
  if (ARGS.ACTION === 'DETACH') {
    if (RUN) {
      if (RUN.timer) clearTimeout(RUN.timer);
      RUN.timer = null;
      RUN.phase = 'detached';
      RUN.gone = true;
    }
    GRAPICHOLD(ID);
    return { RESPONSE: { ANIMATIONID: ID, PHASE: RUN ? 'detached' : 'absent', DETACHED: RUN ? 1 : 0 } };
  }
  if (!RUN || RUN.gone === true) {
    return { RESPONSE: { ERROR: '[ANIMATION] graphic run absent: ' + ID, PHASE: 'absent', ANIMATIONID: ID } };
  }
  if (ARGS.ACTION === 'END') {
    if (RUN.timer) clearTimeout(RUN.timer);
    RUN.timer = null;
    RUN.lastphase = RUN.phase;
    RUN.phase = 'ended';
    RUN.timer = setTimeout(function () { GRAPHICRETIRE(RUN); }, RUN.dwell);
    return GRAPHICRESPONSE(RUN);
  }
  if (ARGS.ACTION !== 'UPDATE') {
    return { RESPONSE: { ERROR: '[ANIMATION] unknown graphic ACTION: ' + String(ARGS.ACTION),
      PHASE: RUN.phase, ANIMATIONID: ID } };
  }
  if (ARGS.MOTION && typeof ARGS.MOTION === 'object') {
    if (typeof ARGS.MOTION.svg === 'string') {
      return { RESPONSE: { ERROR: '[ANIMATION] a graphic run does not rewrite its graphic: build a new object',
        PHASE: RUN.phase, ANIMATIONID: ID } };
    }
    if (ARGS.MOTION.ast) RUN.ast = ARGS.MOTION.ast;
    if (typeof ARGS.MOTION.kind === 'string') RUN.motionkind = ARGS.MOTION.kind;
    RUN.poses = {};
    RUN.frame = 0;
    RUN.startedat = Date.now();
  }
  if (typeof ARGS.INTERVAL === 'number' && isFinite(ARGS.INTERVAL) && ARGS.INTERVAL > 0) RUN.interval = ARGS.INTERVAL;
  if (typeof ARGS.TIMEOUT === 'number' && isFinite(ARGS.TIMEOUT) && ARGS.TIMEOUT > 0) RUN.timeout = ARGS.TIMEOUT;
  if (typeof ARGS.DWELL === 'number' && isFinite(ARGS.DWELL) && ARGS.DWELL >= 0) RUN.dwell = ARGS.DWELL;
  var RESTART = ARGS.RESTART === true || ARGS.RESTART === 'true' || RUN.phase !== 'run';
  RUN.motionids = ANIMATIONMOTIONIDS(GRAPHICNODE(RUN.id) || document.createElement('div'), RUN.id);
  if (RESTART) {
    RUN.startedat = Date.now();
    RUN.ticks = 0;
    RUN.gone = false;
    RUN.phase = 'run';
    if (RUN.timer) clearTimeout(RUN.timer);
    GRAPHICLOOP(RUN);
  }
  return GRAPHICRESPONSE(RUN);
}

function RENDERHANDLER_GRAPHICANIMATE(ENV, ARGS) {
  return GRAPHICDISPATCH(ENV, ARGS);
}

REGISTERACTORMESSAGE('RENDERACTOR', GRAPHICANIMATETYPE, RENDERHANDLER_GRAPHICANIMATE);

function RENDERHANDLER_GRAPHICDETACH(ENV, ARGS) {
  return GRAPHICDISPATCH(ENV, { ACTION: 'DETACH', ANIMATIONID: ARGS.ANIMATIONID });
}

REGISTERACTORMESSAGE('RENDERACTOR', GRAPHICDETACHTYPE, RENDERHANDLER_GRAPHICDETACH);

function GRAPHICSTART(ANIMATIONID, SPEC) {
  return GRAPHICDISPATCH(null, {
    ACTION: 'START', ANIMATIONID: ANIMATIONID, MOTION: SPEC && SPEC.motion ? SPEC.motion : null,
    INTERVAL: SPEC && SPEC.interval, TIMEOUT: SPEC && SPEC.timeout, DWELL: SPEC && SPEC.dwell
  }).RESPONSE;
}

function GRAPHICUPDATE(ANIMATIONID, PATCH) {
  var ARGS = { ACTION: 'UPDATE', ANIMATIONID: ANIMATIONID };
  if (PATCH && PATCH.motion) ARGS.MOTION = PATCH.motion;
  if (PATCH && PATCH.interval !== undefined) ARGS.INTERVAL = PATCH.interval;
  if (PATCH && PATCH.timeout !== undefined) ARGS.TIMEOUT = PATCH.timeout;
  if (PATCH && PATCH.dwell !== undefined) ARGS.DWELL = PATCH.dwell;
  if (PATCH && PATCH.restart === true) ARGS.RESTART = true;
  return GRAPHICDISPATCH(null, ARGS).RESPONSE;
}

function ANIMATIONRESPONSE(SURFACE) {
  return {
    RESPONSE: {
      PHASE: SURFACE.phase,
      ANIMATIONID: SURFACE.id,
      HOSTID: SURFACE.host,
      PANEID: SURFACE.pane,
      STATUSID: SURFACE.status,
      GRAPHICID: SURFACE.graphic,
      BACKDROPID: SURFACE.backdrop,
      TEXTID: SURFACE.text,
      MOTIONKIND: SURFACE.motionkind,
      MOTIONROOT: SURFACE.ast ? 'graphic' : null,
      FRAME: SURFACE.frame
    }
  };
}

function ANIMATIONDISPATCH(ENV, ARGS, KIND) {
  var ID = ARGS.ANIMATIONID;
  var SURFACE = ANIMATIONSURFACE(ENV, ID);
  if (ARGS.ACTION === 'START') {
    SURFACE = ANIMATIONSURFACEBUILD(ENV, ARGS, KIND);
    ANIMATIONSTARTLOOP(SURFACE);
    return ANIMATIONRESPONSE(SURFACE);
  }
  if (!SURFACE) return { RESPONSE: { ERROR: '[ANIMATION] update target absent: ' + String(ID), PHASE: 'absent' } };
  if (ARGS.ACTION === 'UPDATE') {
    if (ARGS.STATUS) {
      SURFACE.statusline = ARGS.STATUS;
      ANIMATIONLINEINTO(ANIMATIONNODE(SURFACE.status), ARGS.STATUS);
    }
    if (ARGS.COMPLETION) SURFACE.completionline = ARGS.COMPLETION;
    if (ARGS.MOTION) {
      if (typeof ARGS.MOTION.svg === 'string') {
        var GRAPHIC = ANIMATIONNODE(SURFACE.graphic);
        if (GRAPHIC) {
          GRAPHIC.innerHTML = ARGS.MOTION.svg;
          ANIMATIONASSIGNIDS(GRAPHIC, ID);
        }
      }
      if (ARGS.MOTION.ast) SURFACE.ast = ARGS.MOTION.ast;
      if (typeof ARGS.MOTION.kind === 'string') SURFACE.motionkind = ARGS.MOTION.kind;
      SURFACE.poses = {};
      SURFACE.written = false;
      SURFACE.frame = 0;
      SURFACE.startedat = Date.now();
    }
    if (ARGS.RESTART === true) ANIMATIONSTARTLOOP(SURFACE);
    if (SURFACE.phase === 'stopped' || SURFACE.phase === 'complete') ANIMATIONSTARTLOOP(SURFACE);
    return ANIMATIONRESPONSE(SURFACE);
  }
  if (ARGS.ACTION === 'STOP') {
    if (ARGS.COMPLETION) SURFACE.completionline = ARGS.COMPLETION;
    ANIMATIONSTOPSURFACE(SURFACE);
    ANIMATIONCOMPLETE(SURFACE, KIND === 'modal');
    return ANIMATIONRESPONSE(SURFACE);
  }
  return { RESPONSE: { ERROR: '[ANIMATION] unknown ACTION: ' + String(ARGS.ACTION) } };
}

function RENDERHANDLER_MODALANIMATE(ENV, ARGS) {
  return ANIMATIONDISPATCH(ENV, ARGS, 'modal');
}

function RENDERHANDLER_PANEANIMATE(ENV, ARGS) {
  return ANIMATIONDISPATCH(ENV, ARGS, 'pane');
}

REGISTERACTORMESSAGE('RENDERACTOR', MODALANIMATETYPE,
  RENDERHANDLER_MODALANIMATE);

REGISTERACTORMESSAGE('RENDERACTOR', PANEANIMATETYPE,
  RENDERHANDLER_PANEANIMATE);
