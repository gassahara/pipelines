var PANELBUILDTYPE = messagetype('PANELBUILD', {
  ID: stringtype(),
  STACK: optionaltype(stringtype()),
  RECT: optionaltype(objecttype()),
  AGAINST: optionaltype(stringtype()),
  RELATION: optionaltype(stringtype()),
  TRANSFORMERS: optionaltype(arraytype()),
  VIEWPORT: optionaltype(objecttype()),
  PARENT: optionaltype(stringtype())
});

var PANEBUILDTYPE = messagetype('PANEBUILD', {
  ID: stringtype(),
  SPEC: optionaltype(objecttype()),
  PANELID: optionaltype(stringtype()),
  SIBLINGID: optionaltype(stringtype()),
  EXPECTFOLLOWING: optionaltype(booleantype()),
  STACK: optionaltype(stringtype()),
  TRANSFORMERS: optionaltype(arraytype()),
  VIEWPORT: optionaltype(objecttype()),
  PANEID: optionaltype(stringtype())
});

var MODALFORMTYPE = messagetype('MODALFORM', {
  ID: stringtype(),
  SPEC: optionaltype(objecttype()),
  OPEN: optionaltype(booleantype()),
  CLOSEON: optionaltype(arraytype()),
  FOCUS: optionaltype(stringtype()),
  INERT: optionaltype(anytype()),
  BACKDROP: optionaltype(anytype()),
  DIMENSION: optionaltype(anytype()),
  BG: optionaltype(anytype()),
  BACKGROUND: optionaltype(anytype()),
  TRANSFORMERS: optionaltype(arraytype()),
  VIEWPORT: optionaltype(objecttype()),
  PARENT: optionaltype(stringtype())
});

var MODALRECORDS = {};

function OBJNUM(VALUE, FALLBACK) {
  var N = Number(VALUE);
  return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK;
}

function OBJSUFFIX(ID, SUFFIX) {
  return String(ID) + SUFFIX;
}

function OBJCONTEXT(EL, PANELID) {
  var CTX = (typeof RELAYOUTCONTEXT === 'function') ? RELAYOUTCONTEXT(document.body || null) : {};
  var PANEL = (PANELID && typeof document !== 'undefined') ? document.getElementById(PANELID) : null;
  var BOX = (EL && typeof RELAYOUTPARENTBOX === 'function') ? RELAYOUTPARENTBOX(EL) : { W: 0, H: 0 };
  var MEAS = (PANEL && typeof RELAYOUTMEASURE === 'function') ? RELAYOUTMEASURE(PANEL, {}, null) : null;
  var ROWS = (MEAS && MEAS.ROWS) ? MEAS.ROWS : [];
  var SIBLINGS = ROWS.map(function (ROW) {
    return {
      ELEMENT: ROW.ELEMENT, WIDTH: ROW.WIDTH, HEIGHT: ROW.HEIGHT,
      MINWIDTH: ROW.MINWIDTH, MINHEIGHT: ROW.MINHEIGHT,
      HEADROOMX: ROW.HEADROOMX, HEADROOMY: ROW.HEADROOMY, FILL: ROW.FILL,
      GROWABLE: ROW.GROWABLE, SHARES: ROW.SHARES, SOLE: ROW.SOLE, SCROLLS: ROW.SCROLLS
    };
  });
  return {
    VIEWPORT: { WIDTH: OBJNUM(CTX.VIEWPORTWIDTH, 0), HEIGHT: OBJNUM(CTX.VIEWPORTHEIGHT, 0),
                DPR: OBJNUM(CTX.DPR, 1) },
    SCREEN: { WIDTH: OBJNUM(CTX.SCREENWIDTH, 0), HEIGHT: OBJNUM(CTX.SCREENHEIGHT, 0),
              AVAILWIDTH: OBJNUM(CTX.AVAILWIDTH, 0), AVAILHEIGHT: OBJNUM(CTX.AVAILHEIGHT, 0) },
    DOCUMENT: { WIDTH: OBJNUM(CTX.DOCUMENTWIDTH, 0), HEIGHT: OBJNUM(CTX.DOCUMENTHEIGHT, 0),
                SCROLLX: OBJNUM(CTX.SCROLLX, 0), SCROLLY: OBJNUM(CTX.SCROLLY, 0) },
    PARENT: { W: OBJNUM(BOX.W, 0), H: OBJNUM(BOX.H, 0) },
    PARENTROOTBOTTOM: OBJNUM(CTX.ROOTBOTTOM, 0),
    PANEL: PANEL ? { WIDTH: OBJNUM(PANEL.clientWidth, 0), HEIGHT: OBJNUM(PANEL.clientHeight, 0) }
                 : null,
    SIBLINGS: SIBLINGS,
    SIBLINGCOUNT: (PANEL && PANEL.children) ? PANEL.children.length : 0,
    SPACING: (CTX.SPACING && typeof CTX.SPACING === 'object') ? CTX.SPACING : null,
    PANEMAXWIDTH: OBJNUM(CTX.PANEMAXWIDTH, 0),
    TOTALS: (MEAS && MEAS.TOTALS) ? MEAS.TOTALS : null
  };
}

function OBJCONTENT(EL) {
  var INT = (typeof RELAYOUTINTRINSIC === 'function') ? RELAYOUTINTRINSIC(EL, null) : { W: 0, H: 0 };
  var CENSUS = (typeof RELAYOUTCENSUS === 'function') ? RELAYOUTCENSUS(EL)
    : { ELEMENTS: 0, POSITIONED: 0, BUTTONS: 0, TEXT: 0, SCROLLBOXES: 0, IMAGES: 0,
        DUPLICATEIDS: [], DUPLICATEIDSTOTAL: 0 };
  var CONTENT = {
    INTRINSIC: { W: OBJNUM(INT.W, 0), H: OBJNUM(INT.H, 0) },
    CENSUS: { ELEMENTS: CENSUS.ELEMENTS, BUTTONS: CENSUS.BUTTONS, TEXT: CENSUS.TEXT,
              IMAGES: CENSUS.IMAGES, SCROLLBOXES: CENSUS.SCROLLBOXES,
              DUPLICATEIDSTOTAL: CENSUS.DUPLICATEIDSTOTAL },
    SCROLLW: EL ? OBJNUM(EL.scrollWidth, 0) : 0,
    SCROLLH: EL ? OBJNUM(EL.scrollHeight, 0) : 0
  };
  CONTENT.KIND = OBJKINDOF(CONTENT.CENSUS);
  return CONTENT;
}

function OBJKINDOF(CENSUS) {
  if (OBJNUM(CENSUS.BUTTONS, 0) >= 1) return 'form';
  if (OBJNUM(CENSUS.IMAGES, 0) >= 1 && OBJNUM(CENSUS.TEXT, 0) < 40) return 'drawing';
  if (OBJNUM(CENSUS.TEXT, 0) > 200) return 'tabular';
  return 'prose';
}

function OBJCLEAR(ID) {
  var OLD = (typeof document !== 'undefined') ? document.getElementById(ID) : null;
  if (!OLD || !OLD.parentNode) return false;
  OLD.parentNode.removeChild(OLD);
  // an object that leaves the screen stops being a declared one
  DRAWRELEASE(ID);
  return true;
}

var PANELPLACEMENTS = {};
// Object id -> the element it built (panel-, pane- or modal root): one lookup,
// no naming guesswork, so a paneid that differs from its block id still settles.
var PANELROOTS = {};

// ---- the screen ------------------------------------------------------
// Geometry arrives as values and leaves as drawn records: an object keeps
// nothing between calls and no attribute carries state. The render actor is
// the only thing that touches the DOM.

function SCREENVIEWPORT(VIEWPORT) {
  var GIVEN = (VIEWPORT && typeof VIEWPORT === 'object') ? VIEWPORT : {};
  var WIDTH = (typeof GIVEN.VIEWPORTWIDTH === 'number' && GIVEN.VIEWPORTWIDTH > 0)
    ? GIVEN.VIEWPORTWIDTH
    : ((typeof SUDETECTVIEWPORTWIDTH === 'function') ? SUDETECTVIEWPORTWIDTH() : 0);
  var HEIGHT = (typeof GIVEN.VIEWPORTHEIGHT === 'number' && GIVEN.VIEWPORTHEIGHT > 0)
    ? GIVEN.VIEWPORTHEIGHT
    : ((typeof SUDETECTVIEWPORTHEIGHT === 'function') ? SUDETECTVIEWPORTHEIGHT() : 0);
  return { WIDTH: OBJNUM(WIDTH, 0), HEIGHT: OBJNUM(HEIGHT, 0) };
}

function OBJBOX(EL) {
  if (!EL) return { LEFT: 0, TOP: 0, WIDTH: 0, HEIGHT: 0, Z: 0 };
  return {
    LEFT: OBJNUM(EL.offsetLeft, 0),
    TOP: OBJNUM(EL.offsetTop, 0),
    WIDTH: OBJNUM(EL.offsetWidth, 0),
    HEIGHT: OBJNUM(EL.offsetHeight, 0),
    Z: OBJNUM(EL.style.zIndex, 0)
  };
}

function OBJCHILDREN(PANEL) {
  var OUT = [];
  if (!PANEL || !PANEL.children) return OUT;
  var INDEX = 0;
  while (INDEX < PANEL.children.length) {
    var CHILD = PANEL.children[INDEX];
    if (CHILD && CHILD.id) OUT.push(CHILD);
    INDEX += 1;
  }
  return OUT;
}

// What an object's own content asks for, read at the width it is about to
// occupy and written back by the draw that follows.
function OBJCONTENTHEIGHT(EL) {
  var PREVIOUS = EL.style.height;
  EL.style.height = '';
  var HEIGHT = OBJNUM(EL.scrollHeight, 0);
  if (HEIGHT <= 0) HEIGHT = OBJNUM(EL.offsetHeight, 0);
  EL.style.height = PREVIOUS;
  return HEIGHT;
}

function OBJINTRINSICWIDTH(EL) {
  var PREVIOUS = EL.style.width;
  EL.style.width = '';
  var WIDTH = OBJNUM(EL.scrollWidth, 0);
  if (WIDTH <= 0) WIDTH = OBJNUM(EL.offsetWidth, 0);
  EL.style.width = PREVIOUS;
  return WIDTH;
}

// The drawing primitive, used directly: values in, drawn records out.
function DRAWOBJECTS(RECORDS) {
  if (typeof document === 'undefined' || !document.body) return [];
  if (typeof DRAWWALK !== 'function') return [];
  // an arrangement records what it decided, not what the design stated
  return DRAWREGISTER(RECORDS, DRAWWALK(RECORDS, 0, document.body, []), false);
}

// Geometry the design drew. An object whose rect arrived from a drawing is
// declared, not incidental: the arrangement pass keeps its slot and the fit
// passes leave its extent alone. The record lives beside the placement data and
// never on the element, so nothing in the DOM carries state.
var DRAWNGEOMETRY = {};

function DRAWREGISTER(RECORDS, DRAWN, DECLARED) {
  var BYID = {};
  (Array.isArray(RECORDS) ? RECORDS : []).forEach(function (RECORD) {
    if (RECORD && RECORD.ID !== undefined && RECORD.ID !== null) BYID[String(RECORD.ID)] = RECORD;
  });
  var INDEX = 0;
  while (INDEX < DRAWN.length) {
    var ENTRY = DRAWN[INDEX];
    if (ENTRY && ENTRY.ID) {
      var KEY = String(ENTRY.ID);
      var GIVEN = BYID[KEY] || {};
      // An arrangement pass draws what it decided; a drawing draws what the design
      // stated. Only the stated one is author intent, and a later fit may not
      // relabel itself as one — otherwise the sheet loses its own argument.
      var PRIOR = Object.prototype.hasOwnProperty.call(DRAWNGEOMETRY, KEY) ? DRAWNGEOMETRY[KEY] : null;
      if (PRIOR !== null && PRIOR.DECLARED === true && DECLARED !== true) {
        INDEX += 1;
        continue;
      }
      DRAWNGEOMETRY[KEY] = {
        ID: KEY, X: ENTRY.X, Y: ENTRY.Y,
        WIDTH: ENTRY.WIDTH, HEIGHT: ENTRY.HEIGHT, Z: ENTRY.Z,
        PARENT: (typeof GIVEN.PARENT === 'string' && GIVEN.PARENT.length > 0) ? GIVEN.PARENT : null,
        DECLARED: DECLARED === true
      };
    }
    INDEX += 1;
  }
  return DRAWN;
}

function DRAWHONOURS(ID, PANELID) {
  if (ID === undefined || ID === null) return null;
  if (!Object.prototype.hasOwnProperty.call(DRAWNGEOMETRY, String(ID))) return null;
  var RECORD = DRAWNGEOMETRY[String(ID)];
  if (PANELID !== undefined && PANELID !== null && RECORD.PARENT !== null && String(RECORD.PARENT) !== String(PANELID)) return null;
  return RECORD;
}

function DRAWRELEASE(ID) {
  if (ID === undefined || ID === null) return false;
  if (!Object.prototype.hasOwnProperty.call(DRAWNGEOMETRY, String(ID))) return false;
  delete DRAWNGEOMETRY[String(ID)];
  return true;
}

// ---- placement -------------------------------------------------------
// The optimizers own where objects go. A row divides the panel by what its
// objects ask for, a column stacks them, declared columns lay a grid — and
// layoutpassonce then enforces the bounds and the no-overlap rule against the
// objects already placed. Overlap is only ever lifted by an instruction: a
// modal, a backdrop or an animation carries its own z and never comes here.

function PANELSIZES(CHILDREN, SHAPE, COLUMNS, GAP, PANELWIDTH, POLICY) {
  var COUNT = CHILDREN.length;
  if (COUNT === 0) return [];
  var DECLARED = Math.max(1, Math.floor(OBJNUM(COLUMNS, 1)));
  var G = Math.max(0, OBJNUM(GAP, 0));
  var OUT = [];
  var INDEX = 0;
  var FREE = Math.max(COUNT, PANELWIDTH - G * (COUNT - 1));
  // a dominant/narrow arrangement: the named layout already decided who gets
  // the room, so the optimizer only has to fit that intent to the panel
  if (POLICY && typeof POLICY.WIDE === 'number' && typeof POLICY.NARROW === 'number') {
    var WIDE = Math.max(1, Math.floor(POLICY.WIDE));
    var OTHERS = COUNT - 1;
    if (OTHERS > 0) {
      var ROOM = Math.max(1, FREE - Math.max(1, Math.floor(POLICY.NARROW)) * OTHERS);
      WIDE = Math.min(WIDE, ROOM);
      var SHARE = Math.max(1, Math.floor((FREE - WIDE) / OTHERS));
      while (INDEX < COUNT) {
        OUT.push(String(CHILDREN[INDEX].id) === String(POLICY.DOMINANT) ? WIDE : SHARE);
        INDEX += 1;
      }
      return OUT;
    }
    return [FREE];
  }
  var EACH = Math.max(1, Math.floor((PANELWIDTH - G * (DECLARED - 1)) / DECLARED));
  if (DECLARED > 1 || SHAPE !== 'row') {
    while (INDEX < COUNT) { OUT.push(EACH); INDEX += 1; }
    return OUT;
  }
  var NEED = CHILDREN.map(function (EL) { return Math.max(1, OBJINTRINSICWIDTH(EL)); });
  var TOTAL = NEED.reduce(function (SUM, W) { return SUM + W; }, 0);
  if (TOTAL <= 0) {
    while (INDEX < COUNT) { OUT.push(Math.max(1, Math.floor(FREE / COUNT))); INDEX += 1; }
    return OUT;
  }
  var SCALE = FREE / TOTAL;
  return NEED.map(function (W) { return Math.max(1, Math.floor(W * SCALE)); });
}

function PANELPLACEALL(PANELID, SHAPE, GAP, COLUMNS, POLICY) {
  var PANEL = (typeof document !== 'undefined') ? document.getElementById(PANELID) : null;
  if (!PANEL) return [];
  var CHILDREN = OBJCHILDREN(PANEL);
  if (CHILDREN.length === 0) return [];
  var BOX = OBJBOX(PANEL);
  var VIEWPORT = SCREENVIEWPORT(null);
  // children are placed in the content box: padding belongs to the object's
  // own rendering, not to the screen geometry
  var PANELWIDTH = OBJNUM(PANEL.clientWidth, 0);
  if (PANELWIDTH <= 0) PANELWIDTH = BOX.WIDTH;
  if (PANELWIDTH <= 0) PANELWIDTH = VIEWPORT.WIDTH;
  if (PANELWIDTH <= 0) return [];
  var G = Math.max(0, OBJNUM(GAP, 0));
  var DRAWN = CHILDREN.map(function (EL) { return DRAWHONOURS(EL.id, PANELID); });
  // A child the design drew inside this panel is not the panel's to arrange: the
  // sheet already decided its slot. It keeps that rect and joins the set the rest
  // must avoid, so the two authorities can never fight over one object.
  var FREE = CHILDREN.filter(function (EL, INDEX) { return DRAWN[INDEX] === null; });
  var SIZES = PANELSIZES(FREE, SHAPE, COLUMNS, G, PANELWIDTH, POLICY);
  FREE.forEach(function (EL, INDEX) { EL.style.width = String(SIZES[INDEX]) + 'px'; });
  var HEIGHTS = FREE.map(OBJCONTENTHEIGHT);
  var DECLARED = Math.max(1, Math.floor(OBJNUM(COLUMNS, 1)));
  var COLS = (DECLARED > 1) ? DECLARED : ((SHAPE === 'row') ? FREE.length : 1);
  var ROWHEIGHTS = [];
  var ROWTOPS = [];
  var ACCUMULATED = 0;
  FREE.forEach(function (EL, INDEX) {
    var ROW = Math.floor(INDEX / COLS);
    ROWHEIGHTS[ROW] = Math.max(OBJNUM(ROWHEIGHTS[ROW], 0), HEIGHTS[INDEX]);
  });
  ROWHEIGHTS.forEach(function (HEIGHT, ROW) {
    ROWTOPS[ROW] = ACCUMULATED;
    ACCUMULATED += HEIGHT + G;
  });
  var PLACED = CHILDREN.reduce(function (ACC, EL, INDEX) {
    var RECORD = DRAWN[INDEX];
    if (RECORD === null) return ACC;
    return ACC.concat([{ ID: EL.id, LEFT: RECORD.X, TOP: RECORD.Y,
      WIDTH: RECORD.WIDTH, HEIGHT: RECORD.HEIGHT, Z: RECORD.Z }]);
  }, []);
  var RECORDS = PLACED.map(function (RECT) {
    return { ID: RECT.ID, PARENT: PANELID, X: RECT.LEFT, Y: RECT.TOP,
      WIDTH: RECT.WIDTH, HEIGHT: RECT.HEIGHT, Z: RECT.Z };
  });
  FREE.forEach(function (EL, INDEX) {
    var COLUMN = INDEX % COLS;
    var ROW = Math.floor(INDEX / COLS);
    var RULES = layoutrules({
      minwidth: 0, maxwidth: PANELWIDTH,
      minheight: 0, maxheight: Infinity,
      bounds: { left: 0, top: 0, right: PANELWIDTH, bottom: Infinity },
      overlap: 'ban', gap: G, others: PLACED, obligations: []
    });
    var RECT = layoutpassonce({
      ID: EL.id,
      LEFT: COLUMN * (SIZES[INDEX] + G),
      TOP: ROWTOPS[ROW],
      WIDTH: SIZES[INDEX],
      HEIGHT: HEIGHTS[INDEX],
      Z: 0
    }, RULES);
    PLACED.push(RECT);
    RECORDS.push({
      ID: RECT.ID, PARENT: PANELID, X: RECT.LEFT, Y: RECT.TOP,
      WIDTH: RECT.WIDTH, HEIGHT: RECT.HEIGHT, Z: RECT.Z
    });
  });
  return DRAWOBJECTS(RECORDS);
}

// Place everything drawn in a panel under the arrangement it was declared
// with. The arrangement is data the optimizer reads; the placement itself is
// always the same pass — slots, then bounds, then no overlap.
function PANELREDRAW(PANELID, DETAIL) {
  var REGISTER = PANELPLACEMENTS[String(PANELID)] || { COLUMNS: 1, GAP: 0, SHAPE: 'column' };
  var SHAPE = (REGISTER.SHAPE === 'row' || REGISTER.SHAPE === 'column') ? REGISTER.SHAPE : 'column';
  var PLACED = PANELPLACEALL(PANELID, SHAPE, REGISTER.GAP, REGISTER.COLUMNS, REGISTER.POLICY);
  if (PLACED.length === 0) return false;
  var PANEL = document.getElementById(PANELID);
  if (PANEL) {
    var EVENT = { id: String(PANELID), name: SHAPE, columns: REGISTER.COLUMNS };
    Object.keys(DETAIL || {}).forEach(function (KEY) { EVENT[KEY] = DETAIL[KEY]; });
    OBJEMIT(PANEL, 'panelayout', EVENT);
  }
  return true;
}

function OBJENSURE(ID, TAGNAME, PARENTID) {
  var EL = document.getElementById(ID);
  if (EL) return EL;
  var PARENT = null;
  if (typeof PARENTID === 'string' && PARENTID.length > 0) {
    PARENT = document.getElementById(PARENTID);
    if (!PARENT) return null;
  } else if (document.body) {
    PARENT = document.body;
  }
  if (!PARENT) return null;
  EL = document.createElement(TAGNAME || 'div');
  EL.id = ID;
  PARENT.appendChild(EL);
  return EL;
}

function OBJEMIT(EL, NAME, DETAIL) {
  if (!EL || typeof EL.dispatchEvent !== 'function') return false;
  var EVENT = null;
  try {
    EVENT = new CustomEvent(NAME, { bubbles: true, detail: DETAIL });
  } catch (E) {
    try {
      EVENT = document.createEvent('CustomEvent');
      EVENT.initCustomEvent(NAME, true, false, DETAIL);
    } catch (E2) {
      return false;
    }
  }
  EL.dispatchEvent(EVENT);
  return true;
}

function LISTHAS(LIST, NAME) {
  if (!LIST || typeof LIST.length !== 'number') return true;
  return LIST.reduce(function (HIT, ENTRY) {
    return HIT || String(ENTRY) === NAME;
  }, false);
}

function MARKUPESCAPE(TEXT) {
  return String(TEXT).split('&').join('&amp;').split('<').join('&lt;')
    .split('>').join('&gt;').split('"').join('&quot;').split("'").join('&#39;');
}

function OBJTRANSFORMERS(MARKUP, SET, REFERENCEIDS) {
  if (!SET || typeof SET !== 'object') return { MARKUP: MARKUP, REFUSED: false };
  if (typeof applywritertransformers !== 'function') return { MARKUP: MARKUP, REFUSED: false };
  var OUT = null;
  try {
    OUT = applywritertransformers(MARKUP, SET);
  } catch (E) {
    return { MARKUP: MARKUP, REFUSED: true };
  }
  if (typeof OUT !== 'string' || OUT.length === 0) return { MARKUP: MARKUP, REFUSED: true };
  var LOST = (REFERENCEIDS || []).reduce(function (MISSING, ID) {
    return MISSING || (ID && OUT.indexOf(String(ID)) === -1);
  }, false);
  if (LOST) return { MARKUP: MARKUP, REFUSED: true };
  return { MARKUP: OUT, REFUSED: false };
}

function OPTIONSMARKUP(OPTIONS) {
  return (OPTIONS || []).map(function (ENTRY) {
    var VALUE = (ENTRY && ENTRY.value !== undefined) ? ENTRY.value : ENTRY;
    var LABEL = (ENTRY && ENTRY.label !== undefined) ? ENTRY.label : ENTRY;
    return '<option value="' + MARKUPESCAPE(VALUE) + '">' + MARKUPESCAPE(LABEL) + '</option>';
  }).join('');
}

function FIELDIDOF(ID, FIELD, INDEX) {
  var DECLARED = (FIELD && typeof FIELD.id === 'string' && FIELD.id.length > 0) ? FIELD.id : '';
  return DECLARED !== '' ? DECLARED : OBJSUFFIX(ID, '-field-' + INDEX);
}

function FIELDATTRS(FIELDID, FIELD) {
  var ATTRS = ' id="' + FIELDID + '"';
  if (FIELD.disabled === true) ATTRS += ' disabled=""';
  if (FIELD.required === true) ATTRS += ' required=""';
  return ATTRS;
}

function FIELDMARKUP(FIELDID, FIELD) {
  var NAME = MARKUPESCAPE(FIELD.name || FIELD.label || FIELDID);
  var LABELID = OBJSUFFIX(FIELDID, '-label');
  var ROWID = OBJSUFFIX(FIELDID, '-row');
  var LABEL = '<label id="' + LABELID + '" for="' + FIELDID + '">' + MARKUPESCAPE(FIELD.label || FIELD.name || '') + '</label>';
  var ATTRS = FIELDATTRS(FIELDID, FIELD);
  var CONTROL;
  if (FIELD.control === 'button') {
    CONTROL = '<button' + ATTRS + ' type="button">' +
      MARKUPESCAPE((FIELD.value === undefined || FIELD.value === null) ? (FIELD.label || '') : FIELD.value) + '</button>';
  } else if (FIELD.control === 'select' || (FIELD.options && typeof FIELD.options.length === 'number')) {
    CONTROL = '<select' + ATTRS + ' name="' + NAME + '">' + OPTIONSMARKUP(FIELD.options) + '</select>';
  } else {
    var VALUE = (FIELD.value === undefined || FIELD.value === null) ? '' : FIELD.value;
    var EXTRA = '';
    if (typeof FIELD.inputmode === 'string' && FIELD.inputmode.length > 0) EXTRA += ' inputmode="' + MARKUPESCAPE(FIELD.inputmode) + '"';
    if (FIELD.size !== undefined && FIELD.size !== null) EXTRA += ' size="' + MARKUPESCAPE(FIELD.size) + '"';
    CONTROL = '<input' + ATTRS + ' type="' + MARKUPESCAPE(FIELD.type || 'text') +
      '" name="' + NAME + '" value="' + MARKUPESCAPE(VALUE) + '"' + EXTRA + ' />';
  }
  return '<div id="' + ROWID + '">' + LABEL + ' ' + CONTROL + '</div>';
}

function FIELDIDLIST(ID, SPEC) {
  var FIELDS = (SPEC && SPEC.fields && typeof SPEC.fields.length === 'number') ? SPEC.fields : [];
  return FIELDS.map(function (FIELD, INDEX) {
    return FIELDIDOF(ID, FIELD || {}, INDEX);
  });
}

function DOMFINDBYID(ROOT, ID) {
  if (!ROOT || !ID) return null;
  if (ROOT.id === ID) return ROOT;
  var KIDS = ROOT.children || [];
  var INDEX = 0;
  while (INDEX < KIDS.length) {
    var FOUND = DOMFINDBYID(KIDS[INDEX], ID);
    if (FOUND) return FOUND;
    INDEX = INDEX + 1;
  }
  return null;
}

function FIELDSMARKUP(ID, SPEC) {
  var FIELDS = (SPEC && SPEC.fields && typeof SPEC.fields.length === 'number') ? SPEC.fields : [];
  var OUT = [];
  var GROUP = null;
  FIELDS.forEach(function (FIELD, INDEX) {
    var ENTRY = FIELD || {};
    if (typeof ENTRY.group === 'string' && ENTRY.group.length > 0 && ENTRY.group !== GROUP) {
      GROUP = ENTRY.group;
      OUT.push('<h4>' + MARKUPESCAPE(GROUP) + '</h4>');
    }
    OUT.push(FIELDMARKUP(FIELDIDOF(ID, ENTRY, INDEX), ENTRY));
  });
  return OUT.join('');
}

function MODALCLOSERULES(RECORD) {
  var RULES = [{ selector: '#' + RECORD.HOSTID, style: { display: 'none' } }];
  if (RECORD.BACKDROPID) RULES.push({ selector: '#' + RECORD.BACKDROPID, style: { display: 'none' } });
  return RULES;
}

function MODALCLOSE(ID) {
  var RECORD = MODALRECORDS[String(ID)];
  if (!RECORD) return null;
  var HOST = document.getElementById(RECORD.HOSTID);
  var DIM = RECORD.BACKDROPID ? document.getElementById(RECORD.BACKDROPID) : null;
  if (HOST) {
    HOST.style.display = 'none';
    HOST.setAttribute('aria-hidden', 'true');
  }
  if (DIM) DIM.style.display = 'none';
  if (RECORD.INERTEL && typeof RECORD.INERTEL.removeAttribute === 'function') {
    try { RECORD.INERTEL.removeAttribute('inert'); } catch (E) { }
  }
  var SHELL = document.getElementById('shellroot');
  if (SHELL && RECORD.INERTEL !== SHELL && typeof SHELL.removeAttribute === 'function') {
    try { SHELL.removeAttribute('inert'); } catch (E2) { }
  }
  var TARGET = RECORD.FOCUSED || document.getElementById('nav-auth');
  if (TARGET && typeof TARGET.focus === 'function') {
    try { TARGET.focus(); } catch (E3) { }
  }
  RECORD.FOCUSED = null;
  RECORD.INERTEL = null;
  var RULES = MODALCLOSERULES(RECORD);
  OBJEMIT(HOST, 'modalclose', { id: String(ID), formid: RECORD.FORMID });
  return RULES;
}

function MODALPRUNE(ID) {
  var RECORD = MODALRECORDS[String(ID)];
  if (!RECORD) return false;
  RECORD.FOCUSED = null;
  delete MODALRECORDS[String(ID)];
  return true;
}

// A panel is one object on the screen — declared, sized by the layout
// optimizer against the viewport and drawn. Nothing is nested by concept:
// its children are objects that name it as their PARENT.
function RENDERHANDLER_PANELBUILD(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANELID = OBJSUFFIX(ID, '-panel');
  var STACK = (ARGS.STACK === 'row' || ARGS.STACK === 'column') ? ARGS.STACK : 'column';
  var ROLE = (STACK === 'row') ? 'app-shell' : 'reading-column';
  var INSIDE = (typeof ARGS.AGAINST === 'string' && ARGS.AGAINST.length > 0 && ARGS.RELATION === 'inside');
  var PARENTID = (typeof ARGS.PARENT === 'string' && ARGS.PARENT.length > 0) ? ARGS.PARENT
    : ((INSIDE) ? ARGS.AGAINST : null);
  if (PARENTID !== null && document.getElementById(PARENTID) === null) return SKIPPEDELEMENT(PARENTID);
  OBJCLEAR(PANELID);
  var PANEL = OBJENSURE(PANELID, 'div', PARENTID);
  if (!PANEL) return SKIPPEDELEMENT(PARENTID || 'body');
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : null;
  var VIEWPORT = SCREENVIEWPORT(ARGS.VIEWPORT);
  var SPACING = (SC && typeof SC.computebasespacing === 'function')
    ? SC.computebasespacing(VIEWPORT.WIDTH) : null;
  var GAP = (SPACING && typeof SPACING.gap === 'number') ? SPACING.gap : 0;
  var RECT = (SC && typeof layoutdeclaredrect === 'function')
    ? layoutdeclaredrect(ARGS, PANELID, VIEWPORT.WIDTH, VIEWPORT.HEIGHT, ROLE, SC, GAP)
    : { ID: PANELID, LEFT: 0, TOP: 0, WIDTH: VIEWPORT.WIDTH, HEIGHT: 0, Z: 0, WANTEDHEIGHT: null };
  var WANTEDHEIGHT = (RECT.WANTEDHEIGHT === undefined) ? null : RECT.WANTEDHEIGHT;
  var DRAWN = DRAWOBJECTS([{
    ID: PANELID, PARENT: PARENTID, X: RECT.LEFT, Y: RECT.TOP,
    WIDTH: RECT.WIDTH, HEIGHT: (WANTEDHEIGHT === null) ? 0 : WANTEDHEIGHT, Z: RECT.Z, TAG: 'div'
  }]);
  PANELPLACEMENTS[String(PANELID)] = { COLUMNS: 1, GAP: GAP, SHAPE: STACK };
  PANELROOTS[String(ID)] = PANELID;
  return { RESPONSE: {
    APPLIED: true, PANELID: PANELID, SHAPE: STACK, ROLE: ROLE,
    MAXWIDTH: RECT.WIDTH, GAP: GAP, HEIGHT: WANTEDHEIGHT, COLUMNS: 1, PARENTID: PARENTID,
    REPORT: null, TOKEN: null, RECT: (DRAWN && DRAWN[0]) ? DRAWN[0] : null
  } };
}

// A pane is an object drawn inside a panel: it arrives with its content, then
// the optimizer gives it the next free slot — beside its siblings in a row,
// beneath them in a column — so it can never land on top of one.
function RENDERHANDLER_PANEBUILD(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANEID = (typeof ARGS.PANEID === 'string' && ARGS.PANEID.length > 0) ? String(ARGS.PANEID) : OBJSUFFIX(ID, '-pane');
  var PANELID = (typeof ARGS.PANELID === 'string' && ARGS.PANELID.length > 0) ? String(ARGS.PANELID) : OBJSUFFIX(ID, '-panel');
  var PANEL = document.getElementById(PANELID);
  if (!PANEL) return SKIPPEDELEMENT(PANELID);
  var REGISTER = PANELPLACEMENTS[String(PANELID)];
  if (!REGISTER) {
    var STYLIZER = (typeof getstylizercore === 'function') ? getstylizercore() : null;
    var VIEWPORTNOW = SCREENVIEWPORT(ARGS.VIEWPORT);
    var SPACINGNOW = (STYLIZER && typeof STYLIZER.computebasespacing === 'function')
      ? STYLIZER.computebasespacing(VIEWPORTNOW.WIDTH) : null;
    REGISTER = {
      COLUMNS: 1,
      GAP: (SPACINGNOW && typeof SPACINGNOW.gap === 'number') ? SPACINGNOW.gap : 0,
      SHAPE: ((ARGS.STACK === 'row' || ARGS.STACK === 'column') ? ARGS.STACK : 'column')
    };
    PANELPLACEMENTS[String(PANELID)] = REGISTER;
  }
  var SHAPE = (ARGS.STACK === 'row' || ARGS.STACK === 'column') ? ARGS.STACK
    : ((REGISTER.SHAPE === 'row' || REGISTER.SHAPE === 'column') ? REGISTER.SHAPE : 'column');
  var COLUMNS = Math.max(1, Math.min(6, Math.floor(OBJNUM(REGISTER.COLUMNS, 1))));
  var GAP = Math.max(0, OBJNUM(REGISTER.GAP, 0));
  OBJCLEAR(PANEID);
  var PANE = OBJENSURE(PANEID, 'div', PANELID);
  if (!PANE) return SKIPPEDELEMENT(PANELID);
  PANELROOTS[String(ID)] = PANEID;
  var SPEC = (ARGS.SPEC && typeof ARGS.SPEC === 'object') ? ARGS.SPEC : {};
  var SOURCE = (typeof SPEC.content === 'string') ? SPEC.content : '';
  var WRITTEN = OBJTRANSFORMERS(SOURCE, ARGS.TRANSFORMERS, []);
  DRAWOBJECTS([{
    ID: PANEID, PARENT: PANELID, X: 0, Y: 0, WIDTH: 0, HEIGHT: 0, Z: 0,
    TAG: 'div', CONTENT: WRITTEN.MARKUP
  }]);
  var CONTEXT = OBJCONTEXT(PANE, PANELID);
  var PLACED = PANELPLACEALL(PANELID, SHAPE, GAP, COLUMNS, REGISTER.POLICY);
  var CONTENT = OBJCONTENT(PANE);
  var RECT = null;
  PLACED.forEach(function (RECORD) { if (RECORD.ID === PANEID) RECT = RECORD; });
  return { RESPONSE: {
    APPLIED: true, PANEID: PANEID, PANELID: PANELID, SHAPE: SHAPE,
    ROLE: (SHAPE === 'row') ? 'app-shell' : 'reading-column',
    MAXWIDTH: (RECT === null) ? 0 : RECT.WIDTH, GAP: GAP,
    HEIGHT: (RECT === null) ? 0 : RECT.HEIGHT, KIND: CONTENT.KIND,
    DISTRIBUTED: null,
    CONTEXT: CONTEXT, CONTENT: CONTENT,
    SIBLINGID: (ARGS.SIBLINGID !== undefined) ? ARGS.SIBLINGID : null,
    REPORT: null, TOKEN: null, PLACED: PLACED,
    TRANSFORMERS: WRITTEN.REFUSED ? 'refused' : 'applied'
  } };
}

var PANELEDITTYPE = messagetype('PANELEDIT', {
  ID: stringtype(),
  KIND: optionaltype(stringtype()),
  ACTION: stringtype(),
  ENTRY: optionaltype(anytype()),
  TARGET: optionaltype(anytype()),
  TAG: optionaltype(stringtype()),
  NAME: optionaltype(stringtype()),
  FORCE: optionaltype(booleantype()),
  REPLACE: optionaltype(booleantype()),
  GENERATION: optionaltype(numbertype()),
  POSITION: optionaltype(anytype()),
  SIBLINGID: optionaltype(stringtype()),
  RESERVE: optionaltype(booleantype()),
  PINNED: replyonlytype(booleantype()),
  FALLBACK: replyonlytype(booleantype()),
  APPLIEDFEASIBLE: replyonlytype(booleantype()),
  REASON: replyonlytype(stringtype())
});

var MODALPANELTYPE = messagetype('MODALPANEL', {
  ID: stringtype(),
  ACTION: optionaltype(stringtype()),
  SPEC: optionaltype(objecttype()),
  OPEN: optionaltype(booleantype()),
  CLOSEON: optionaltype(arraytype()),
  BACKDROP: optionaltype(anytype()),
  PARENT: optionaltype(stringtype()),
  TRANSFORMERS: optionaltype(arraytype()),
  VIEWPORT: optionaltype(objecttype()),
  RESERVE: optionaltype(booleantype())
});

var PANELSURFACES = {};

function PANELREGISTER(KIND, ID, PARTS) {
  PANELSURFACES[String(ID)] = { KIND: KIND, PARTS: PARTS, AT: Date.now() };
  return PANELSURFACES[String(ID)];
}

function PANELUNREGISTER(ID) {
  delete PANELSURFACES[String(ID)];
  return true;
}

function PANELHOLDER(TARGET) {
  var WANTED = String(TARGET);
  var KEYS = Object.keys(PANELSURFACES);
  var INDEX = 0;
  while (INDEX < KEYS.length) {
    var ENTRY = PANELSURFACES[KEYS[INDEX]];
    var PARTS = ENTRY.PARTS || {};
    if (String(PARTS.host) === WANTED || String(PARTS.panel) === WANTED) return KEYS[INDEX];
    if (Array.isArray(PARTS.children)) {
      var CHILD = 0;
      while (CHILD < PARTS.children.length) {
        if (String(PARTS.children[CHILD]) === WANTED) return KEYS[INDEX];
        CHILD = CHILD + 1;
      }
    }
    INDEX = INDEX + 1;
  }
  return null;
}

function PANELCHILDOF(PANELID) {
  var PANEL = document.getElementById(PANELID);
  var OUT = [];
  if (!PANEL || !PANEL.children) return OUT;
  var INDEX = 0;
  while (INDEX < PANEL.children.length) {
    if (PANEL.children[INDEX].id) OUT.push(PANEL.children[INDEX].id);
    INDEX = INDEX + 1;
  }
  return OUT;
}

function PANELRESPONSEOF(PANELID, DECISION) {
  var LAYOUT = DECISION.WINNER ? PANELLAYOUTOF(DECISION) : null;
  var PANEL = document.getElementById(PANELID);
  return {
    PANELID: String(PANELID),
    PHASE: 'live',
    LAYOUT: LAYOUT,
    OPTIONS: DECISION.OPTIONS,
    CONTENT: DECISION.CONTENT,
    CONTEXT: DECISION.CLASSES,
    SETTLE: null,
    CHILDREN: PANELCHILDOF(PANELID),
    PARTS: {
      host: PANEL && PANEL.parentNode && PANEL.parentNode.id ? PANEL.parentNode.id : null,
      panel: String(PANELID),
      children: PANELCHILDOF(PANELID)
    },
    SIGNATURE: DECISION.SIGNATURE,
    HOSTID: PANEL && PANEL.parentNode && PANEL.parentNode.id ? PANEL.parentNode.id : null
  };
}

function PANELGUARD(TARGET, FORCE) {
  var HOLDER = PANELHOLDER(TARGET);
  if (HOLDER === null || FORCE === true) return { OK: true, HOLDER: HOLDER };
  return {
    OK: false,
    HOLDER: HOLDER,
    ERROR: '[PANEL] remove refused: subtree holds live surface "' + String(HOLDER) + '"'
  };
}

var ROOTFORMS = Object.freeze({
  panel: Object.freeze(['-panel']),
  pane: Object.freeze(['-pane', '-panel'])
});
function PANELROOT(ID, KIND) {
  var KEY = String(ID);
  if (typeof PANELROOTS[KEY] === 'string' && document.getElementById(PANELROOTS[KEY]) !== null) return PANELROOTS[KEY];
  var SURFACE = PANELSURFACES[KEY];
  if (SURFACE && SURFACE.PARTS && typeof SURFACE.PARTS.panel === 'string' && document.getElementById(SURFACE.PARTS.panel) !== null) {
    return SURFACE.PARTS.panel;
  }
  var FORMS = ROOTFORMS[String(KIND || '')] || ROOTFORMS.panel;
  var INDEX = -1;
  while (INDEX < FORMS.length) {
    var CANDIDATE = (INDEX < 0) ? KEY : OBJSUFFIX(KEY, FORMS[INDEX]);
    if (document.getElementById(CANDIDATE) !== null) return CANDIDATE;
    INDEX = INDEX + 1;
  }
  return KEY;
}

var PANELMEASURETYPE = messagetype('PANELMEASURE', {
  ID: stringtype(),
  KIND: optionaltype(stringtype()),
  ACTION: optionaltype(stringtype()),
  RESERVE: optionaltype(booleantype())
});

function RENDERHANDLER_PANELMEASURE(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANELID = PANELROOT(ID, ARGS.KIND);
  if (document.getElementById(PANELID) === null) {
    return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID + ' (kind ' + String(ARGS.KIND || '') + ', forms ' + (ROOTFORMS[String(ARGS.KIND || '')] || ROOTFORMS.panel).join('/') + ')', PHASE: 'absent' } };
  }
  var DECISION = PANELDECISIONOF(PANELID, { RESERVE: ARGS.RESERVE === true });
  var OUT = PANELRESPONSEOF(PANELID, DECISION);
  var MEASURE = DECISION.MEASURE;
  OUT.RESPONSE = {
    OK: true, ACTION: 'MEASURE', APPLIED: false, ID: ID, PHASE: 'live',
    W: MEASURE.W, H: MEASURE.H, N: MEASURE.N,
    SP: MEASURE.SP, MINW: MEASURE.MINW, MAXW: MEASURE.MAXW,
    GAP: MEASURE.GAP, PANES: MEASURE.PANES,
    PT: MEASURE.PT, PB: MEASURE.PB, VH: MEASURE.VH,
    HIDDEN: MEASURE.HIDDEN, MEASURED: MEASURE.MEASURED, AVAILABLE: DECISION.AVAILABLE,
    CHILDREN: OUT.CHILDREN, PARTS: OUT.PARTS,
    LAYOUT: OUT.LAYOUT, OPTIONS: OUT.OPTIONS, CONTENT: OUT.CONTENT, CONTEXT: OUT.CONTEXT,
    SIGNATURE: OUT.SIGNATURE, PANELID: OUT.PANELID,
    CHANGED: [], DESTROYED: []
  };
  return { RESPONSE: OUT.RESPONSE };
}

REGISTERACTORMESSAGE('LAYOUTACTOR', PANELMEASURETYPE,
  RENDERHANDLER_PANELMEASURE);

// A panel that cannot take its intended arrangement falls back to the slot the
// optimizer gives it: one column, every object stacked, nothing overlapping.
function PANELFALLBACK(PANELID) {
  var REGISTER = PANELPLACEMENTS[String(PANELID)] || { COLUMNS: 1, GAP: 0 };
  PANELPLACEMENTS[String(PANELID)] = { COLUMNS: 1, GAP: REGISTER.GAP, SHAPE: 'column' };
  return PANELREDRAW(PANELID, { name: 'stack', columns: 1, reason: 'INFEASIBLE' });
}

function RENDERHANDLER_PANELEDIT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ACTION = String(ARGS.ACTION);
  if (ACTION === 'MEASURE') return RENDERHANDLER_PANELMEASURE(ENV, ARGS);
  var PANELID = PANELROOT(ID, ARGS.KIND);
  if (ACTION === 'INSERT') {
    var ENTRY = (ARGS.ENTRY && typeof ARGS.ENTRY === 'object') ? String(ARGS.ENTRY.id) : String(ARGS.ENTRY);
    var TARGET = document.getElementById(ENTRY);
    if (!TARGET) return { RESPONSE: { ERROR: '[PANEL] insert requires an id, an element or an object' } };
    var DESTROYED = [];
    if (ARGS.REPLACE === true) {
      var EXISTING = PANELCHILDOF(PANELID);
      EXISTING.forEach(function (CHILDID) {
        if (CHILDID === ENTRY) return;
        var GUARD = PANELGUARD(CHILDID, false);
        if (GUARD.OK === true) {
          var OLD = document.getElementById(CHILDID);
          if (OLD && OLD.parentNode) OLD.parentNode.removeChild(OLD);
          DESTROYED.push(CHILDID);
        }
      });
    }
    var PANEL = document.getElementById(PANELID);
    if (!PANEL) return { RESPONSE: { ERROR: '[PANEL] update target absent: ' + PANELID } };
    if (ARGS.SIBLINGID) {
      var SIBLING = document.getElementById(String(ARGS.SIBLINGID));
      if (SIBLING && SIBLING.parentNode === PANEL) PANEL.insertBefore(TARGET, SIBLING);
      else PANEL.appendChild(TARGET);
    } else {
      PANEL.appendChild(TARGET);
    }
    PANELREDRAW(PANELID);
    var INSERTED = PANELRESPONSEOF(PANELID, PANELDECISIONOF(PANELID, {}));
    INSERTED.ACTION = 'INSERT';
    INSERTED.CHANGED = [ENTRY];
    INSERTED.DESTROYED = DESTROYED;
    INSERTED.OK = true;
    return { RESPONSE: INSERTED };
  }
  if (ACTION === 'REMOVE') {
    var WANTED = (ARGS.TARGET === undefined) ? ID : String(ARGS.TARGET);
    var REMOVEGUARD = PANELGUARD(WANTED, ARGS.FORCE === true);
    if (REMOVEGUARD.OK === false) return { RESPONSE: { ERROR: REMOVEGUARD.ERROR, HOLDER: REMOVEGUARD.HOLDER } };
    var NODE = document.getElementById(WANTED);
    if (!NODE || !NODE.parentNode) return { RESPONSE: { ERROR: '[PANEL] update target absent: ' + WANTED } };
    NODE.parentNode.removeChild(NODE);
    PANELREDRAW(PANELID);
    var REMOVED = PANELRESPONSEOF(PANELID, PANELDECISIONOF(PANELID, {}));
    REMOVED.ACTION = 'REMOVE';
    REMOVED.CHANGED = [];
    REMOVED.DESTROYED = [WANTED];
    REMOVED.OK = true;
    return { RESPONSE: REMOVED };
  }
  if (ACTION === 'REMOVETAG') {
    var TAG = String(ARGS.TAG || '').toLowerCase();
    if (TAG.length === 0) return { RESPONSE: { ERROR: '[PANEL] unknown ACTION: REMOVETAG' } };
    var PANEL2 = document.getElementById(PANELID);
    if (!PANEL2) return { RESPONSE: { ERROR: '[PANEL] update target absent: ' + PANELID } };
    var FOUND = PANEL2.getElementsByTagName(TAG);
    var LIST = [];
    var INDEX = 0;
    while (INDEX < FOUND.length) {
      var NODE2 = FOUND[INDEX];
      if (NODE2.id) LIST.push(NODE2.id);
      INDEX = INDEX + 1;
    }
    var BLOCKED = [];
    LIST.forEach(function (CANDIDATE) {
      var GUARD2 = PANELGUARD(CANDIDATE, ARGS.FORCE === true);
      if (GUARD2.OK === false) BLOCKED.push(GUARD2.HOLDER);
    });
    if (BLOCKED.length > 0 && ARGS.FORCE !== true) {
      return { RESPONSE: {
        ERROR: '[PANEL] remove refused: subtree holds live surface "' + String(BLOCKED[0]) + '"',
        ENTRIES: BLOCKED.slice(0, 3), MATCHED: LIST.length
      } };
    }
    var GONE = [];
    LIST.forEach(function (CANDIDATE) {
      var NODE3 = document.getElementById(CANDIDATE);
      if (NODE3 && NODE3.parentNode) {
        NODE3.parentNode.removeChild(NODE3);
        GONE.push(CANDIDATE);
        PANELUNREGISTER(CANDIDATE);
      }
    });
    PANELREDRAW(PANELID);
    var TAGRESPONSE = PANELRESPONSEOF(PANELID, PANELDECISIONOF(PANELID, {}));
    TAGRESPONSE.ACTION = 'REMOVETAG';
    TAGRESPONSE.CHANGED = [];
    TAGRESPONSE.DESTROYED = GONE;
    TAGRESPONSE.MATCHED = LIST.length;
    TAGRESPONSE.OK = true;
    return { RESPONSE: TAGRESPONSE };
  }
  if (ACTION === 'LAYOUT' || ACTION === 'OPTIONS') {
    var DECISION = PANELDECISIONOF(PANELID, {});
    var REQUESTED = (ARGS.NAME === undefined) ? null : PANELCANONICAL(String(ARGS.NAME));
    if (ARGS.NAME !== undefined && REQUESTED === null) {
      var UNKNOWN = PANELRESPONSEOF(PANELID, DECISION);
      UNKNOWN.RESPONSE.ACTION = ACTION;
      UNKNOWN.RESPONSE.APPLIED = false;
      UNKNOWN.RESPONSE.APPLIEDFEASIBLE = false;
      UNKNOWN.RESPONSE.PINNED = false;
      UNKNOWN.RESPONSE.CHANGED = [];
      UNKNOWN.RESPONSE.DESTROYED = [];
      UNKNOWN.RESPONSE.OK = true;
      UNKNOWN.RESPONSE.REASON = 'UNPINNED:unknown "' + String(ARGS.NAME) + '"; expected ' + PANELORDER.join(', ');
      return { RESPONSE: UNKNOWN.RESPONSE };
    }
    var TARGET = DECISION.WINNER;
    if (REQUESTED !== null) {
      var NAMED = null;
      DECISION.OPTIONS.forEach(function (ENTRY) {
        if (ENTRY.NAME === REQUESTED) NAMED = ENTRY;
      });
      if (NAMED !== null && NAMED.FEASIBLE !== true && ARGS.FORCE !== true) {
        var HELD = PANELRESPONSEOF(PANELID, DECISION);
        HELD.RESPONSE.ACTION = ACTION;
        HELD.RESPONSE.APPLIED = false;
        HELD.RESPONSE.APPLIEDFEASIBLE = false;
        HELD.RESPONSE.PINNED = false;
        HELD.RESPONSE.CHANGED = [];
        HELD.RESPONSE.DESTROYED = [];
        HELD.RESPONSE.OK = true;
        HELD.RESPONSE.REASON = 'UNPINNED:' + REQUESTED + ' ' + String(NAMED.REASON);
        return { RESPONSE: HELD.RESPONSE };
      }
      TARGET = NAMED;
    }
    var APPLIED = false;
    var WRITTEN = DECISION;
    if (ACTION === 'LAYOUT') {
      if (TARGET) APPLIED = PANELAPPLYNAMED(PANELID, DECISION, TARGET, ARGS.FORCE === true);
      else APPLIED = PANELFALLBACK(PANELID);
      WRITTEN = PANELDECISIONOF(PANELID, {});
    }
    var LAYRESPONSE = PANELRESPONSEOF(PANELID, WRITTEN);
    LAYRESPONSE.ACTION = ACTION;
    LAYRESPONSE.APPLIED = APPLIED;
    LAYRESPONSE.APPLIEDFEASIBLE = (TARGET !== null && TARGET.FEASIBLE === true);
    LAYRESPONSE.FALLBACK = (TARGET === null);
    LAYRESPONSE.CHANGED = [];
    LAYRESPONSE.DESTROYED = [];
    LAYRESPONSE.OK = true;
    if (TARGET !== null) {
      LAYRESPONSE.PINNED = (REQUESTED !== null);
      LAYRESPONSE.LAYOUT = PANELLAYOUTNAMED(TARGET, DECISION, (REQUESTED !== null) ? 'user' : 'default',
        (ARGS.FORCE === true && TARGET.FEASIBLE !== true));
    }
    return { RESPONSE: LAYRESPONSE };
  }
  return { RESPONSE: { ERROR: '[PANEL] unknown ACTION: ' + ACTION } };
}

// Modal objects never enter the placement pass: they carry their own z and
// stack over whatever the page drew. Backdrop behind, host over it, the modal
// object over that — overlap here is the instruction, not a violation.
function MODALLAYERRECORDS(BACKDROPID, HOSTID, VIEWPORT, OPEN, BACKDROPZ, HOSTZ, LEVEL) {
  var RECORDS = [{
    ID: HOSTID, X: 0, Y: 0, WIDTH: VIEWPORT.WIDTH, HEIGHT: VIEWPORT.HEIGHT,
    Z: HOSTZ, FIXED: true, HIDDEN: OPEN !== true
  }];
  if (BACKDROPID !== null) {
    var BACKDROP = {
      ID: BACKDROPID, X: 0, Y: 0, WIDTH: VIEWPORT.WIDTH, HEIGHT: VIEWPORT.HEIGHT,
      Z: BACKDROPZ, FIXED: true, TAG: 'div', HIDDEN: OPEN !== true
    };
    if (LEVEL !== null) BACKDROP.BACKGROUND = 'rgba(0, 0, 0, ' + String(LEVEL) + ')';
    RECORDS.unshift(BACKDROP);
  }
  return RECORDS;
}

// A modal's own object sits centred inside the full-screen host it was drawn
// into — geometry, not a flex box.
function MODALCENTRE(HOSTID, PANELID) {
  var HOST = document.getElementById(HOSTID);
  var PANEL = document.getElementById(PANELID);
  if (!HOST || !PANEL) return null;
  var HOSTBOX = OBJBOX(HOST);
  var VIEWPORT = SCREENVIEWPORT(null);
  var WIDTH = (HOSTBOX.WIDTH > 0) ? HOSTBOX.WIDTH : VIEWPORT.WIDTH;
  var HEIGHT = (HOSTBOX.HEIGHT > 0) ? HOSTBOX.HEIGHT : VIEWPORT.HEIGHT;
  var PANELWIDTH = OBJBOX(PANEL).WIDTH;
  if (PANELWIDTH <= 0 || PANELWIDTH > WIDTH) PANELWIDTH = WIDTH;
  var CONTENTHEIGHT = OBJCONTENTHEIGHT(PANEL);
  var DRAWN = DRAWOBJECTS([{
    ID: PANELID, PARENT: HOSTID,
    X: Math.max(0, Math.round((WIDTH - PANELWIDTH) / 2)),
    Y: Math.max(0, Math.round((HEIGHT - CONTENTHEIGHT) / 2)),
    WIDTH: PANELWIDTH, HEIGHT: CONTENTHEIGHT, Z: 0
  }]);
  return (DRAWN && DRAWN[0]) ? DRAWN[0] : null;
}

function MODALBACKDROPLEVEL(BACKDROP) {
  return (BACKDROP && typeof BACKDROP === 'object' && typeof BACKDROP.dim === 'number')
    ? BACKDROP.dim : 0.5;
}

function RENDERHANDLER_MODALPANEL(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ACTION = (typeof ARGS.ACTION === 'string' && ARGS.ACTION.length > 0) ? ARGS.ACTION : 'BUILD';
  var HOSTID = OBJSUFFIX(ID, '-host');
  var BACKDROPID = OBJSUFFIX(ID, '-backdrop');
  var PANELID = OBJSUFFIX(ID, '-panel');
  var VIEWPORT = SCREENVIEWPORT(ARGS.VIEWPORT);
  if (ACTION === 'OPEN' || ACTION === 'CLOSE') {
    var HOST = document.getElementById(HOSTID);
    if (!HOST) return { RESPONSE: { ERROR: '[PANEL] update target absent: ' + ID, PHASE: 'absent' } };
    var OPEN = ACTION === 'OPEN';
    var HASBACKDROP = document.getElementById(BACKDROPID) !== null;
    if (OPEN) MODALCENTRE(HOSTID, PANELID);
    DRAWOBJECTS(MODALLAYERRECORDS(HASBACKDROP ? BACKDROPID : null, HOSTID, VIEWPORT, OPEN, 39, 40, null));
    HOST.setAttribute('aria-hidden', OPEN ? 'false' : 'true');
    if (OPEN) {
      try { HOST.focus(); } catch (E) { }
    } else {
      OBJEMIT(HOST, 'modalclose', { id: ID });
    }
    return { RESPONSE: { OK: true, ACTION: ACTION, ID: ID, PHASE: OPEN ? 'live' : 'stopped', HOSTID: HOSTID, PANELID: PANELID } };
  }
  var BUILT = RENDERHANDLER_PANELBUILD(ENV, ARGS);
  if (!BUILT || !BUILT.RESPONSE || BUILT.RESPONSE.APPLIED !== true) return BUILT;
  var BUILTPANEL = BUILT.RESPONSE.PANELID;
  var PANEL = document.getElementById(BUILTPANEL);
  var WANTHOST = OBJENSURE(HOSTID, 'div');
  if (!WANTHOST || !PANEL) return { RESPONSE: { ERROR: '[PANEL] modal host absent: ' + HOSTID, PHASE: 'absent' } };
  if (PANEL.parentNode !== WANTHOST) WANTHOST.appendChild(PANEL);
  WANTHOST.setAttribute('role', 'dialog');
  WANTHOST.setAttribute('aria-modal', 'true');
  WANTHOST.setAttribute('tabindex', '-1');
  var WANTBACKDROP = !(ARGS.BACKDROP === false);
  var LEVEL = MODALBACKDROPLEVEL(ARGS.BACKDROP);
  if (!WANTBACKDROP) OBJCLEAR(BACKDROPID);
  DRAWOBJECTS(MODALLAYERRECORDS(WANTBACKDROP ? BACKDROPID : null, HOSTID, VIEWPORT,
    ARGS.OPEN !== false, 39, 40, LEVEL));
  var PANELRECT = MODALCENTRE(HOSTID, BUILTPANEL);
  PANELREGISTER('modalpanel', ID, {
    host: HOSTID, panel: BUILTPANEL, children: PANELCHILDOF(BUILTPANEL)
  });
  var MODALDEC = PANELDECISIONOF(BUILTPANEL, {});
  var MODALRESPONSE = PANELRESPONSEOF(BUILTPANEL, MODALDEC);
  MODALRESPONSE.HOSTID = HOSTID;
  MODALRESPONSE.BACKDROPID = WANTBACKDROP ? BACKDROPID : null;
  MODALRESPONSE.RECT = PANELRECT;
  MODALRESPONSE.OK = true;
  MODALRESPONSE.ACTION = 'BUILD';
  return { RESPONSE: MODALRESPONSE };
}

REGISTERACTORMESSAGE('RENDERACTOR', PANELEDITTYPE,
  RENDERHANDLER_PANELEDIT);

REGISTERACTORMESSAGE('RENDERACTOR', MODALPANELTYPE,
  RENDERHANDLER_MODALPANEL);

// What size the modal form asks for: a number is a width, a name is a preset,
// an object names each axis in numbers or 'full'. The viewport still bounds it.
function MODALFORMDIMENSION(DIMENSION, VIEWPORT) {
  var MAXW = Math.max(240, VIEWPORT.WIDTH - 48);
  var MAXH = Math.max(160, VIEWPORT.HEIGHT - 48);
  var WIDTH = Math.min(440, MAXW);
  var HEIGHT = null;
  var NAME = (typeof DIMENSION === 'string') ? DIMENSION : '';
  if (NAME === 'narrow') WIDTH = 320;
  else if (NAME === 'normal') WIDTH = 440;
  else if (NAME === 'wide') WIDTH = 640;
  else if (NAME === 'full') WIDTH = MAXW;
  else {
    var GIVEN = (DIMENSION && typeof DIMENSION === 'object') ? DIMENSION : null;
    if (typeof DIMENSION === 'number' && isFinite(DIMENSION) && DIMENSION > 0) WIDTH = DIMENSION;
    if (GIVEN !== null) {
      var W = (GIVEN.width !== undefined) ? GIVEN.width : GIVEN.WIDTH;
      var H = (GIVEN.height !== undefined) ? GIVEN.height : GIVEN.HEIGHT;
      if (W === 'full' || W === 'viewport' || W === true) WIDTH = MAXW;
      else if (typeof W === 'number' && isFinite(W) && W > 0) WIDTH = W;
      if (H === 'full' || H === 'viewport' || H === true) HEIGHT = MAXH;
      else if (typeof H === 'number' && isFinite(H) && H > 0) HEIGHT = H;
    }
  }
  return {
    WIDTH: Math.max(1, Math.min(Math.round(WIDTH), MAXW)),
    HEIGHT: (HEIGHT === null) ? null : Math.max(1, Math.min(Math.round(HEIGHT), MAXH))
  };
}

function RENDERHANDLER_MODALFORM(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var HOSTID = OBJSUFFIX(ID, '-host');
  var BACKDROPID = OBJSUFFIX(ID, '-backdrop');
  var CLOSEID = OBJSUFFIX(ID, '-close');
  var FORMID = OBJSUFFIX(ID, '-form');
  var STATUSID = OBJSUFFIX(ID, '-status');
  var WANTBACKDROP = !(ARGS.BACKDROP === false);
  var LEVEL = MODALBACKDROPLEVEL(ARGS.BACKDROP);
  var SPEC = (ARGS.SPEC && typeof ARGS.SPEC === 'object') ? ARGS.SPEC : {};
  var CLOSEON = ARGS.CLOSEON;
  MODALPRUNE(ID);
  OBJCLEAR(FORMID);
  OBJCLEAR(CLOSEID);
  OBJCLEAR(STATUSID);
  OBJCLEAR(HOSTID);
  OBJCLEAR(BACKDROPID);
  var FOCUSED = document.activeElement;
  var INERTEL = null;
  if (ARGS.INERT === true || (typeof ARGS.INERT === 'string' && ARGS.INERT.length > 0)) {
    var INERTTARGET = (typeof ARGS.INERT === 'string' && ARGS.INERT.length > 0)
      ? document.getElementById(ARGS.INERT) : document.getElementById('shellroot');
    if (INERTTARGET && typeof INERTTARGET.setAttribute === 'function') {
      INERTTARGET.setAttribute('inert', '');
      INERTEL = INERTTARGET;
    }
  }
  // The modal is a small stack of objects drawn over the page: backdrop
  // behind, host over it, the form over that, a close and a status beside it.
  // None of them negotiates with anything on the page — they carry their own
  // z, which is exactly what "overlap is allowed here" means.
  var HOST = OBJENSURE(HOSTID, 'div');
  if (!HOST) return { RESPONSE: { ERROR: '[PANEL] modal host absent: ' + HOSTID } };
  HOST.setAttribute('role', 'dialog');
  HOST.setAttribute('aria-modal', 'true');
  HOST.setAttribute('tabindex', '-1');
  var TITLEID = OBJSUFFIX(FORMID, '-title');
  var HEADING = (SPEC.title ? '<h3 id="' + TITLEID + '">' + MARKUPESCAPE(SPEC.title) + '</h3>' : '');
  var BODY = FIELDSMARKUP(ID, SPEC);
  var WRITTEN = OBJTRANSFORMERS(HEADING + BODY, ARGS.TRANSFORMERS,
    FIELDIDLIST(ID, SPEC));
  var VIEWPORT = SCREENVIEWPORT(ARGS.VIEWPORT);
  var OPEN = ARGS.OPEN !== false;
  var DIMS = MODALFORMDIMENSION(ARGS.DIMENSION, VIEWPORT);
  var FORMWIDTH = DIMS.WIDTH;
  var FORMEXPLICITHEIGHT = DIMS.HEIGHT;
  var BACKDROPBG = (typeof ARGS.BG === 'string' && ARGS.BG.length > 0)
    ? ARGS.BG : ('rgba(0, 0, 0, ' + String(LEVEL) + ')');
  var FORMBG = (typeof ARGS.BACKGROUND === 'string') ? ARGS.BACKGROUND : null;
  // the stack is drawn once at its member widths so the form's content can be
  // measured where it will sit, then drawn again with the measured geometry
  var LAYER = [
    { ID: HOSTID, X: 0, Y: 0, WIDTH: VIEWPORT.WIDTH, HEIGHT: VIEWPORT.HEIGHT, Z: 41, FIXED: true },
    { ID: FORMID, PARENT: HOSTID, X: 0, Y: 0, WIDTH: FORMWIDTH, HEIGHT: 0, Z: 42,
      TAG: 'div', CONTENT: WRITTEN.MARKUP },
    { ID: CLOSEID, PARENT: HOSTID, X: 0, Y: 0, WIDTH: 32, HEIGHT: 32, Z: 43, TAG: 'button' },
    { ID: STATUSID, PARENT: HOSTID, X: 0, Y: 0, WIDTH: FORMWIDTH, Z: 44, TAG: 'p' }
  ];
  if (FORMEXPLICITHEIGHT !== null) LAYER[1].HEIGHT = FORMEXPLICITHEIGHT;
  if (WANTBACKDROP) {
    LAYER.unshift({
      ID: BACKDROPID, X: 0, Y: 0, WIDTH: VIEWPORT.WIDTH, HEIGHT: VIEWPORT.HEIGHT,
      Z: 40, FIXED: true, TAG: 'div', BACKGROUND: BACKDROPBG
    });
  }
  DRAWOBJECTS(LAYER);
  var FORM = document.getElementById(FORMID);
  var CLOSE = document.getElementById(CLOSEID);
  var STATUS = document.getElementById(STATUSID);
  var DIM = WANTBACKDROP ? document.getElementById(BACKDROPID) : null;
  if (!FORM || !CLOSE || !STATUS) return { RESPONSE: { ERROR: '[PANEL] modal objects absent: ' + ID } };
  FORM.setAttribute('role', 'form');
  if (SPEC.title) FORM.setAttribute('aria-label', String(SPEC.title));
  CLOSE.type = 'button';
  CLOSE.setAttribute('aria-label', 'Close');
  CLOSE.textContent = '\u00d7';
  STATUS.setAttribute('role', 'status');
  STATUS.setAttribute('aria-live', 'polite');
  if (DIM) DIM.setAttribute('aria-hidden', 'true');
  var FORMHEIGHT = (FORMEXPLICITHEIGHT !== null) ? FORMEXPLICITHEIGHT : OBJCONTENTHEIGHT(FORM);
  var FORMX = Math.max(0, Math.round((VIEWPORT.WIDTH - FORMWIDTH) / 2));
  var FORMY = Math.max(16, Math.round((VIEWPORT.HEIGHT - FORMHEIGHT) / 2));
  var FORMRECORD = { ID: FORMID, PARENT: HOSTID, X: FORMX, Y: FORMY, WIDTH: FORMWIDTH, HEIGHT: FORMHEIGHT, Z: 42, HIDDEN: !OPEN };
  if (FORMBG !== null) FORMRECORD.BACKGROUND = FORMBG;
  var RECORDS = [
    { ID: HOSTID, X: 0, Y: 0, WIDTH: VIEWPORT.WIDTH, HEIGHT: VIEWPORT.HEIGHT, Z: 41, FIXED: true, HIDDEN: !OPEN },
    FORMRECORD,
    { ID: CLOSEID, PARENT: HOSTID, X: FORMX + FORMWIDTH - 36, Y: Math.max(8, FORMY - 44),
      WIDTH: 32, HEIGHT: 32, Z: 43, HIDDEN: !OPEN },
    { ID: STATUSID, PARENT: HOSTID, X: FORMX, Y: FORMY + FORMHEIGHT + 12, WIDTH: FORMWIDTH, Z: 44, HIDDEN: !OPEN }
  ];
  if (WANTBACKDROP) {
    RECORDS.unshift({
      ID: BACKDROPID, X: 0, Y: 0, WIDTH: VIEWPORT.WIDTH, HEIGHT: VIEWPORT.HEIGHT,
      Z: 40, FIXED: true, TAG: 'div', HIDDEN: !OPEN,
      BACKGROUND: BACKDROPBG
    });
  }
  DRAWOBJECTS(RECORDS);
  var FIELDIDS = FIELDIDLIST(ID, SPEC);
  var ELEMENTS = {};
  var ELEMENTLIST = [];
  var ELEMENTIDS = [];
  function register(ELID, EL) {
    if (!ELID) return;
    ELEMENTS[ELID] = EL || null;
    ELEMENTIDS.push(ELID);
    if (EL) ELEMENTLIST.push(EL);
  }
  register(TITLEID, DOMFINDBYID(FORM, TITLEID));
  var FIELDS = {};
  var LABELS = {};
  var ROWS = {};
  FIELDIDS.forEach(function (FID) {
    var EL = DOMFINDBYID(FORM, FID) || document.getElementById(FID);
    var LABEL = DOMFINDBYID(FORM, OBJSUFFIX(FID, '-label'));
    var ROW = DOMFINDBYID(FORM, OBJSUFFIX(FID, '-row'));
    FIELDS[FID] = EL || null;
    LABELS[FID] = LABEL || null;
    ROWS[FID] = ROW || null;
    register(OBJSUFFIX(FID, '-row'), ROW);
    register(OBJSUFFIX(FID, '-label'), LABEL);
    register(FID, EL);
  });
  register(CLOSEID, CLOSE);
  register(STATUSID, STATUS);
  var RECORD = { HOSTID: HOSTID, BACKDROPID: WANTBACKDROP ? BACKDROPID : null,
    CLOSEID: CLOSEID, FORMID: FORMID, TITLEID: TITLEID, STATUSID: STATUSID, FOCUSED: FOCUSED,
    INERTEL: INERTEL, SPEC: SPEC, FIELDIDS: FIELDIDS, ELEMENTS: ELEMENTS,
    ELEMENTIDS: ELEMENTIDS, FIELDS: FIELDS, LABELS: LABELS, ROWS: ROWS,
    FORMELEMENT: FORM, HOSTELEMENT: HOST, CLOSEELEMENT: CLOSE, STATUSELEMENT: STATUS };
  MODALRECORDS[ID] = RECORD;
  var CLOSEFN = function () { MODALCLOSE(ID); };
  if (LISTHAS(CLOSEON, 'close')) CLOSE.addEventListener('click', CLOSEFN);
  if (DIM && LISTHAS(CLOSEON, 'backdrop')) DIM.addEventListener('click', CLOSEFN);
  if (LISTHAS(CLOSEON, 'escape')) {
    HOST.addEventListener('keydown', function (EVENT) {
      if (EVENT && (EVENT.key === 'Escape' || EVENT.keyCode === 27)) MODALCLOSE(ID);
    });
  }
  HOST.setAttribute('aria-hidden', (ARGS.OPEN === false) ? 'true' : 'false');
  if (ARGS.OPEN === false) MODALCLOSE(ID);
  var FIRST = (ARGS.FOCUS === 'first')
    ? (FORM.querySelector('input,select,textarea,button:not([disabled])') || CLOSE)
    : CLOSE;
  if (ARGS.OPEN !== false) {
    HOST.addEventListener('keydown', function (EVENT) {
      if (!EVENT || EVENT.key !== 'Tab') return;
      var ITEMS = HOST.querySelectorAll('input,select,textarea,button:not([disabled]),a[href]');
      if (!ITEMS || ITEMS.length === 0) return;
      var FIRSTITEM = ITEMS[0];
      var LASTITEM = ITEMS[ITEMS.length - 1];
      if (EVENT.shiftKey && (document.activeElement === FIRSTITEM || document.activeElement === HOST)) {
        EVENT.preventDefault();
        LASTITEM.focus();
      } else if (!EVENT.shiftKey && document.activeElement === LASTITEM) {
        EVENT.preventDefault();
        FIRSTITEM.focus();
      }
    });
    var FOCUSFN = function () {
      var FOCUSTARGET = (ARGS.FOCUS === 'first')
        ? (FORM.querySelector('input,select,textarea,button:not([disabled])') || CLOSE)
        : CLOSE;
      if (FOCUSTARGET && typeof FOCUSTARGET.focus === 'function') {
        try { FOCUSTARGET.focus(); } catch (E1) { }
      }
    };
    if (typeof setTimeout === 'function') { setTimeout(FOCUSFN, 0); } else { FOCUSFN(); }
  }
  return { RESPONSE: {
    APPLIED: true,
    MODALID: HOSTID,
    BACKDROPID: WANTBACKDROP ? BACKDROPID : null,
    CLOSEID: CLOSEID,
    FORMID: FORMID,
    STATUSID: STATUSID,
    PARTS: { host: HOSTID, backdrop: WANTBACKDROP ? BACKDROPID : null, close: CLOSEID,
             form: FORMID, status: STATUSID },
    OBJECT: { id: ID, host: HOSTID, form: FORMID, close: CLOSEID, status: STATUSID,
              title: (SPEC.title || ''), titleid: TITLEID, fieldids: FIELDIDS.slice(),
              elementids: ELEMENTIDS.slice(),
              fields: (SPEC.fields && typeof SPEC.fields.length === 'number') ? SPEC.fields.length : 0,
              elements: ELEMENTS,
              dimension: { width: FORMWIDTH, height: FORMHEIGHT },
              bg: WANTBACKDROP ? BACKDROPBG : null,
              background: FORMBG },
    DIMENSION: { WIDTH: FORMWIDTH, HEIGHT: FORMHEIGHT },
    BG: WANTBACKDROP ? BACKDROPBG : null,
    BACKGROUND: FORMBG,
    FIELDIDS: FIELDIDS.slice(),
    ELEMENTIDS: ELEMENTIDS.slice(),
    ELEMENTS: ELEMENTS,
    FIELDS: FIELDS,
    LABELS: LABELS,
    ROWS: ROWS,
    ELEMENTLIST: ELEMENTLIST,
    FORMELEMENT: FORM,
    HOSTELEMENT: HOST,
    BACKDROPELEMENT: DIM,
    CLOSEELEMENT: CLOSE,
    STATUSELEMENT: STATUS,
    RULES: MODALCLOSERULES(RECORD),
    TRANSFORMERS: WRITTEN.REFUSED ? 'refused' : 'applied'
  } };
}

REGISTERACTORMESSAGE('RENDERACTOR', PANELBUILDTYPE, RENDERHANDLER_PANELBUILD);
REGISTERACTORMESSAGE('RENDERACTOR', PANEBUILDTYPE, RENDERHANDLER_PANEBUILD);
REGISTERACTORMESSAGE('RENDERACTOR', MODALFORMTYPE, RENDERHANDLER_MODALFORM);
var LOADTYPE = messagetype('LOAD', {});
var SAVETYPE = messagetype('SAVE', {});
var SETENVTYPE = messagetype('SETENV', {
  PIPELINEID: stringtype(),
  ENV: objecttype(),
  STAGEID: optionaltype(stringtype()),
  ELEMENTID: optionaltype(stringtype())
});
var GETLATESTENVTYPE = messagetype('GETLATESTENV', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  ELEMENTID: stringtype()
});
var GETRENDERHTMLTYPE = messagetype('GETRENDERHTML', {});
var SETRENDERHTMLTYPE = messagetype('SETRENDERHTML', {
  HTML: stringtype()
});
var GETEXECUTIONSTACKTYPE = messagetype('GETEXECUTIONSTACK', {});
var SETEXECUTIONSTACKTYPE = messagetype('SETEXECUTIONSTACK', {
  STACK: arraytype()
});
var GETROUTETYPE = messagetype('GETROUTE', {
  KEY: stringtype()
});
var SETROUTETYPE = messagetype('SETROUTE', {
  KEY: stringtype(),
  ROUTE: optionaltype(objecttype())
});
var GETACTIVEPIPELINESTYPE = messagetype('GETACTIVEPIPELINES', {});
var UNREGISTERPIPELINETYPE = messagetype('UNREGISTERPIPELINE', {
  PIPELINEID: stringtype()
});
var SETPROGRAMTYPE = messagetype('SETPROGRAM', {
  PROGRAMKEY: stringtype(),
  PROGRAMSOURCE: stringtype()
});
var GETPROGRAMTYPE = messagetype('GETPROGRAM', {
  PROGRAMKEY: stringtype()
});
var MARKBOOTTYPE = messagetype('MARKBOOT', {
  BOOT: optionaltype(booleantype()),
  BOOLEAN: optionaltype(booleantype())
});

var EVENTTRIGGEREDTYPE = messagetype('EVENTTRIGGERED', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  STAGEPATH: arraytype(),
  EVENTPAYLOAD: objecttype(),
  STAGE: objecttype(),
  ENV: objecttype(),
  OPTIONS: objecttype()
});
var ACTIVATEACTORSTYPE = messagetype('ACTIVATEACTORS', {});

function ENSUREHYPERVISORSLICE(ENV) {
  return ENSUREENVSLICE(ENV, 'hypervisor', function() {
    return {
      BOOT: true,
      ENVBYPIPELINE: {},
      RENDERHTML: '',
      EXECUTIONSTACK: [],
      ROUTES: {},
      ACTIVEPIPELINES: [],
      PROGRAMS: {}
    };
  });
}

function REGISTERHYPERVISORPIPELINE(HYPERSLICE, PIPELINEID) {
  if (!HYPERSLICE.ACTIVEPIPELINES) HYPERSLICE.ACTIVEPIPELINES = HYPERSLICE.ACTIVEPIPELINES || [];
  if (HYPERSLICE.ACTIVEPIPELINES.indexOf(PIPELINEID) === -1) {
    HYPERSLICE.ACTIVEPIPELINES.push(PIPELINEID);
    PUBLISHHYPERSLICE(HYPERSLICE);
  }
}

function HYPERVISORBEHAVIORLOAD(ENV, ARGS) {
  return ENV;
}

function HYPERVISORBEHAVIORSAVE(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  PUBLISHHYPERSLICE(HYPERSLICE);
  return NEXTENV;
}

function HYPERVISORBEHAVIORGETENV(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  var PIPELINEID = ARGS.PIPELINEID;
  var ENVMAP = HYPERSLICE.ENVBYPIPELINE;
  var P = ENVMAP && ENVMAP[PIPELINEID];
  var RESULT = P ? P.ENV : null;
  return { ENV: NEXTENV, RESPONSE: RESULT };
}

function HYPERVISORBEHAVIORSETENV(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  var PIPELINEID = ARGS.PIPELINEID;
  if (!HYPERSLICE.ENVBYPIPELINE) HYPERSLICE.ENVBYPIPELINE = HYPERSLICE.ENVBYPIPELINE || {};
  if (!HYPERSLICE.ENVBYPIPELINE[PIPELINEID]) HYPERSLICE.ENVBYPIPELINE[PIPELINEID] = {};
  HYPERSLICE.ENVBYPIPELINE[PIPELINEID].ENV = ARGS.ENV || {};
  HYPERSLICE.ENVBYPIPELINE[PIPELINEID].UPDATEDAT = Date.now();
  PUBLISHHYPERSLICE(HYPERSLICE);
  return NEXTENV;
}

function HYPERVISORBEHAVIORGETLATESTENV(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  var PIPELINEID = ARGS.PIPELINEID;
  var ENVMAP2 = HYPERSLICE.ENVBYPIPELINE;
  var PSTATE = ENVMAP2 && ENVMAP2[PIPELINEID];
  var LATEST = PSTATE ? PSTATE.ENV : null;
  return { ENV: NEXTENV, RESPONSE: LATEST };
}

function HYPERVISORBEHAVIORGETRENDERHTML(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  return { ENV: NEXTENV, RESPONSE: HYPERSLICE.RENDERHTML || '' };
}

function HYPERVISORBEHAVIORSETRENDERHTML(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  HYPERSLICE.RENDERHTML = ARGS.HTML || '';
  PUBLISHHYPERSLICE(HYPERSLICE);
  return NEXTENV;
}

function HYPERVISORBEHAVIORGETEXECUTIONSTACK(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  return { ENV: NEXTENV, RESPONSE: HYPERSLICE.EXECUTIONSTACK || [] };
}

function HYPERVISORBEHAVIORSETEXECUTIONSTACK(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  HYPERSLICE.EXECUTIONSTACK = ARGS.STACK || [];
  PUBLISHHYPERSLICE(HYPERSLICE);
  return NEXTENV;
}

function HYPERVISORBEHAVIORGETROUTE(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  var RESULT = (HYPERSLICE.ROUTES && ARGS.KEY) ? (HYPERSLICE.ROUTES[ARGS.KEY] || null) : null;
  return { ENV: NEXTENV, RESPONSE: RESULT };
}

function HYPERVISORBEHAVIORSETROUTE(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  if (!HYPERSLICE.ROUTES) HYPERSLICE.ROUTES = {};
  HYPERSLICE.ROUTES[ARGS.KEY] = ARGS.ROUTE || null;
  PUBLISHHYPERSLICE(HYPERSLICE);
  return NEXTENV;
}

function HYPERVISORBEHAVIORGETACTIVEPIPELINES(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  return { ENV: NEXTENV, RESPONSE: (HYPERSLICE.ACTIVEPIPELINES || []).slice() };
}

function HYPERVISORBEHAVIORREGISTERPIPELINE(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  REGISTERHYPERVISORPIPELINE(HYPERSLICE, ARGS.PIPELINEID);
  return NEXTENV;
}

function HYPERVISORBEHAVIORUNREGISTERPIPELINE(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  var PIPELINEID = ARGS.PIPELINEID;
  if (!HYPERSLICE.ACTIVEPIPELINES) HYPERSLICE.ACTIVEPIPELINES = HYPERSLICE.ACTIVEPIPELINES || [];
  HYPERSLICE.ACTIVEPIPELINES = HYPERSLICE.ACTIVEPIPELINES.filter(function(ID) { return ID !== PIPELINEID; });
  PUBLISHHYPERSLICE(HYPERSLICE);
  return NEXTENV;
}

function HYPERVISORBEHAVIORSETPROGRAM(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  var PROGKEY = ARGS.PROGRAMKEY;
  var PROGSOURCE = ARGS.PROGRAMSOURCE;
  if (!HYPERSLICE.PROGRAMS) HYPERSLICE.PROGRAMS = {};
  HYPERSLICE.PROGRAMS[PROGKEY] = PROGSOURCE;
  PUBLISHHYPERSLICE(HYPERSLICE);
  return NEXTENV;
}

function HYPERVISORBEHAVIORGETPROGRAM(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  var PKEY = ARGS.PROGRAMKEY;
  var RESULT = (HYPERSLICE.PROGRAMS && PKEY) ? (HYPERSLICE.PROGRAMS[PKEY] || null) : null;
  return { ENV: NEXTENV, RESPONSE: RESULT };
}

function HYPERVISORBEHAVIORMARKBOOT(ENV, ARGS) {
  var NEXTENV = ENSUREHYPERVISORSLICE(ENV);
  var HYPERSLICE = NEXTENV.hypervisor;
  HYPERSLICE.BOOT = (ARGS.BOOT === false || ARGS.BOOLEAN === false) ? false : true;
  PUBLISHHYPERSLICE(HYPERSLICE);
  return NEXTENV;
}

function HYPERVISORBEHAVIOREVENTTRIGGERED(ENV, ARGS) {
  if (!ARGS.STAGE) {
    logwarn(ENV, '[HYPERVISOR]', 'EVENTTRIGGERED received without STAGE; no walk performed',
      'PIPELINEID:', ARGS.PIPELINEID, 'STAGEID:', ARGS.STAGEID);
    return ENV;
  }
  var ISOLATEDENV = {};
  Object.keys(ARGS.ENV || {}).forEach(function(K) { ISOLATEDENV[K] = ARGS.ENV[K]; });
  var PAYLOAD = (ARGS.EVENTPAYLOAD && typeof ARGS.EVENTPAYLOAD === 'object') ? ARGS.EVENTPAYLOAD : {};
  var COPY = {};
  Object.keys(PAYLOAD).forEach(function(K) { COPY[K] = PAYLOAD[K]; });
  ISOLATEDENV.triggerevent = COPY;
  return orchestratestage(
    ARGS.STAGE,
    ARGS.PIPELINEID || 'event',
    ISOLATEDENV,
    ARGS.STAGEPATH || [],
    ARGS.OPTIONS || {},
    true
  ).then(function(RESOLVED) {
    var NEXTENV = {};
    Object.keys(RESOLVED || {}).forEach(function(K) { NEXTENV[K] = RESOLVED[K]; });
    // [Actor] The walk acted on the pipeline's env; write it back to the pipeline
    // slot so the next task — and every monitor — sees the writes. The world outside
    // the slot is untouched.
    if (ARGS.PIPELINEID) {
      SENDWORLDMAPPATCH({ UPDATES: [{ PATH: 'PIPELINES.' + String(ARGS.PIPELINEID), VALUE: NEXTENV }] });
    }
    return { ENV: ENV, RESPONSE: NEXTENV };
  });
}

function HYPERVISORBEHAVIORPING(ENV, ARGS) {
  return { ENV: ENV, RESPONSE: true };
}

function HYPERVISORBEHAVIORRECOVER(ENV, ARGS) {
  return DBRESTORE('actor:state:hypervisor').then(function(SAVED) {
    var NEXTENV = {};
    Object.keys(ENV).forEach(function(K) { NEXTENV[K] = ENV[K]; });
    NEXTENV.HYPERVISOR = (SAVED && typeof SAVED === 'object') ? SAVED : {
      BOOT: true, ENVBYPIPELINE: {}, RENDERHTML: '', EXECUTIONSTACK: [],
      ROUTES: {}, ACTIVEPIPELINES: [], PROGRAMS: {}
    };
    SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
      UPDATES: [{ PATH: 'HYPERVISOR', VALUE: NEXTENV.HYPERVISOR }]
    }, GENERATETAG(), 'HYPERVISORACTOR');
    return { ENV: NEXTENV, RESPONSE: NEXTENV };
  }).catch(function(E) {
    return ENV;
  });
}

function HYPERVISORBEHAVIORACTIVATEACTORS(ENV, ARGS) {
  return ENV;
}

REGISTERACTORMESSAGE('HYPERVISORACTOR', LOADTYPE,
  HYPERVISORBEHAVIORLOAD);

REGISTERACTORMESSAGE('HYPERVISORACTOR', SAVETYPE,
  HYPERVISORBEHAVIORSAVE);

REGISTERACTORMESSAGE('HYPERVISORACTOR', GETENVTYPE,
  HYPERVISORBEHAVIORGETENV);

REGISTERACTORMESSAGE('HYPERVISORACTOR', SETENVTYPE,
  HYPERVISORBEHAVIORSETENV);

REGISTERACTORMESSAGE('HYPERVISORACTOR', GETLATESTENVTYPE,
  HYPERVISORBEHAVIORGETLATESTENV);

REGISTERACTORMESSAGE('HYPERVISORACTOR', GETRENDERHTMLTYPE,
  HYPERVISORBEHAVIORGETRENDERHTML);

REGISTERACTORMESSAGE('HYPERVISORACTOR', SETRENDERHTMLTYPE,
  HYPERVISORBEHAVIORSETRENDERHTML);

REGISTERACTORMESSAGE('HYPERVISORACTOR', GETEXECUTIONSTACKTYPE,
  HYPERVISORBEHAVIORGETEXECUTIONSTACK);

REGISTERACTORMESSAGE('HYPERVISORACTOR', SETEXECUTIONSTACKTYPE,
  HYPERVISORBEHAVIORSETEXECUTIONSTACK);

REGISTERACTORMESSAGE('HYPERVISORACTOR', GETROUTETYPE,
  HYPERVISORBEHAVIORGETROUTE);

REGISTERACTORMESSAGE('HYPERVISORACTOR', SETROUTETYPE,
  HYPERVISORBEHAVIORSETROUTE);

REGISTERACTORMESSAGE('HYPERVISORACTOR', GETACTIVEPIPELINESTYPE,
  HYPERVISORBEHAVIORGETACTIVEPIPELINES);

REGISTERACTORMESSAGE('HYPERVISORACTOR', REGISTERPIPELINETYPE,
  HYPERVISORBEHAVIORREGISTERPIPELINE);

REGISTERACTORMESSAGE('HYPERVISORACTOR', UNREGISTERPIPELINETYPE,
  HYPERVISORBEHAVIORUNREGISTERPIPELINE);

REGISTERACTORMESSAGE('HYPERVISORACTOR', SETPROGRAMTYPE,
  HYPERVISORBEHAVIORSETPROGRAM);

REGISTERACTORMESSAGE('HYPERVISORACTOR', GETPROGRAMTYPE,
  HYPERVISORBEHAVIORGETPROGRAM);

REGISTERACTORMESSAGE('HYPERVISORACTOR', MARKBOOTTYPE,
  HYPERVISORBEHAVIORMARKBOOT);

REGISTERACTORMESSAGE('HYPERVISORACTOR', EVENTTRIGGEREDTYPE,
  HYPERVISORBEHAVIOREVENTTRIGGERED);

REGISTERACTORMESSAGE('HYPERVISORACTOR', PINGTYPE,
  HYPERVISORBEHAVIORPING);

REGISTERACTORMESSAGE('HYPERVISORACTOR', RECOVERTYPE,
  HYPERVISORBEHAVIORRECOVER);

REGISTERACTORMESSAGE('HYPERVISORACTOR', ACTIVATEACTORSTYPE,
  HYPERVISORBEHAVIORACTIVATEACTORS);

function HYPERVISORBEHAVIOR(ENV, MESSAGE) {
  var OUT = INVOKEHANDLER('HYPERVISORACTOR', ENV, MESSAGE);
  if (OUT.matched !== true) return ENV;
  return OUT.result;
}

REGISTERDISPATCH('HYPERVISORACTOR', HYPERVISORBEHAVIOR);

function ENQUEUEHYPERVISOR(TYPE, PAYLOAD, RESPONSESPEC) {
  var TAG = GENERATETAG();
  SENDINSTRUCTION('HYPERVISORACTOR', TYPE, PAYLOAD || {}, TAG, 'system', RESPONSESPEC);
}

function ENQUEUEHYPERVISORLOAD(RESPONSESPEC) { return ENQUEUEHYPERVISOR('LOAD', {}, RESPONSESPEC); }
function ENQUEUEHYPERVISORSAVE(RESPONSESPEC) { return ENQUEUEHYPERVISOR('SAVE', {}, RESPONSESPEC); }
function ENQUEUEHYPERVISORGETENV(PIPELINEID, RESPONSESPEC) { return ENQUEUEHYPERVISOR('GETENV', { PIPELINEID: PIPELINEID }, RESPONSESPEC); }
function ENQUEUEHYPERVISORSETENV(PIPELINEID, ENV, STAGEID, ELEMENTID, RESPONSESPEC) { return ENQUEUEHYPERVISOR('SETENV', { PIPELINEID: PIPELINEID, ENV: ENV, STAGEID: STAGEID, ELEMENTID: ELEMENTID }, RESPONSESPEC); }
function ENQUEUEHYPERVISORGETLATESTENV(PIPELINEID, STAGEID, ELEMENTID, RESPONSESPEC) { return ENQUEUEHYPERVISOR('GETLATESTENV', { PIPELINEID: PIPELINEID, STAGEID: STAGEID, ELEMENTID: ELEMENTID }, RESPONSESPEC); }
function ENQUEUEHYPERVISORGETRENDERHTML(RESPONSESPEC) { return ENQUEUEHYPERVISOR('GETRENDERHTML', {}, RESPONSESPEC); }
function ENQUEUEHYPERVISORSETRENDERHTML(HTML, RESPONSESPEC) { return ENQUEUEHYPERVISOR('SETRENDERHTML', { HTML: HTML }, RESPONSESPEC); }
function ENQUEUEHYPERVISORGETEXECUTIONSTACK(RESPONSESPEC) { return ENQUEUEHYPERVISOR('GETEXECUTIONSTACK', {}, RESPONSESPEC); }
function ENQUEUEHYPERVISORSETEXECUTIONSTACK(STACK, RESPONSESPEC) { return ENQUEUEHYPERVISOR('SETEXECUTIONSTACK', { STACK: STACK }, RESPONSESPEC); }
function ENQUEUEHYPERVISORGETROUTE(KEY, RESPONSESPEC) { return ENQUEUEHYPERVISOR('GETROUTE', { KEY: KEY }, RESPONSESPEC); }
function ENQUEUEHYPERVISORSETROUTE(KEY, ROUTE, RESPONSESPEC) { return ENQUEUEHYPERVISOR('SETROUTE', { KEY: KEY, ROUTE: ROUTE }, RESPONSESPEC); }
function ENQUEUEHYPERVISORGETACTIVEPIPELINES(RESPONSESPEC) { return ENQUEUEHYPERVISOR('GETACTIVEPIPELINES', {}, RESPONSESPEC); }
function ENQUEUEHYPERVISORREGISTERPIPELINE(PIPELINEID, RESPONSESPEC) { return ENQUEUEHYPERVISOR('REGISTERPIPELINE', { PIPELINEID: PIPELINEID }, RESPONSESPEC); }
function ENQUEUEHYPERVISORUNREGISTERPIPELINE(PIPELINEID, RESPONSESPEC) { return ENQUEUEHYPERVISOR('UNREGISTERPIPELINE', { PIPELINEID: PIPELINEID }, RESPONSESPEC); }
function ENQUEUEHYPERVISORSETPROGRAM(PROGRAMKEY, PROGRAMSOURCE, RESPONSESPEC) { return ENQUEUEHYPERVISOR('SETPROGRAM', { PROGRAMKEY: PROGRAMKEY, PROGRAMSOURCE: PROGRAMSOURCE }, RESPONSESPEC); }
function ENQUEUEHYPERVISORGETPROGRAM(PROGRAMKEY, RESPONSESPEC) { return ENQUEUEHYPERVISOR('GETPROGRAM', { PROGRAMKEY: PROGRAMKEY }, RESPONSESPEC); }
function ENQUEUEHYPERVISORMARKBOOT(BOOT, RESPONSESPEC) { return ENQUEUEHYPERVISOR('MARKBOOT', { BOOT: BOOT }, RESPONSESPEC); }
function ENQUEUEHYPERVISORPING(RESPONSESPEC) { return ENQUEUEHYPERVISOR('PING', {}, RESPONSESPEC); }
function ENQUEUEHYPERVISORACTIVATEACTORS(RESPONSESPEC) { return ENQUEUEHYPERVISOR('ACTIVATEACTORS', {}, RESPONSESPEC); }

function STARTHYPERVISORACTOR(OPTIONS) {
  if (OPTIONS !== undefined) {
    var LVL = verbositylevel(OPTIONS);
    if (LVL !== undefined) { SETWORLDMAPVERBOSITY(LVL); }
  }
  return {
    GETSTATE: function() { return GETACTORSTATE('WORLDMAPACTOR'); },
    DISPATCH: function(MESSAGE) { return DISPATCHTOACTOR('HYPERVISORACTOR', HYPERVISORBEHAVIOR, MESSAGE); },
    SUBMIT: SUBMIT, EXPECT: EXPECT, GETACTIONRESULT: GETACTIONRESULT
  };
}

function PUBLISHHYPERSLICE(SLICE) {
  SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'HYPERVISOR', VALUE: SLICE }] }, GENERATETAG(), 'HYPERVISORACTOR');
}
