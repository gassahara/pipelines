var PANELBUILDTYPE = messagetype('PANELBUILD', {
  ID: stringtype(),
  SHAPE: optionaltype(stringtype()),
  HEIGHT: optionaltype(anytype()),
  TRANSFORMERS: optionaltype(arraytype()),
  VIEWPORT: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype()),
  PARENT: optionaltype(stringtype()),
  COLUMNS: optionaltype(numbertype())
});

var PANEBUILDTYPE = messagetype('PANEBUILD', {
  ID: stringtype(),
  SPEC: optionaltype(objecttype()),
  PANELID: optionaltype(stringtype()),
  SIBLINGID: optionaltype(stringtype()),
  EXPECTFOLLOWING: optionaltype(booleantype()),
  SHAPE: optionaltype(stringtype()),
  HEIGHT: optionaltype(anytype()),
  TRANSFORMERS: optionaltype(arraytype()),
  VIEWPORT: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype()),
  SPAN: optionaltype(numbertype()),
  PANEID: optionaltype(stringtype()),
  DISTRIBUTE: optionaltype(booleantype())
});

var MODALFORMTYPE = messagetype('MODALFORM', {
  ID: stringtype(),
  SPEC: optionaltype(objecttype()),
  OPEN: optionaltype(booleantype()),
  CLOSEON: optionaltype(arraytype()),
  BACKDROP: optionaltype(anytype()),
  TRANSFORMERS: optionaltype(arraytype()),
  VIEWPORT: optionaltype(objecttype())
});

REGISTERMESSAGETYPE(PANELBUILDTYPE);
REGISTERMESSAGETYPE(PANEBUILDTYPE);
REGISTERMESSAGETYPE(MODALFORMTYPE);

var CONTAINERMODALS = {};

function CONTAINERNUM(VALUE, FALLBACK) {
  var N = Number(VALUE);
  return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK;
}

function CONTAINERSUFFIX(ID, SUFFIX) {
  return String(ID) + SUFFIX;
}

function CONTAINERVIEWPORT(ARGS) {
  var VP = (ARGS && ARGS.VIEWPORT && typeof ARGS.VIEWPORT === 'object') ? ARGS.VIEWPORT : null;
  if (VP) {
    return { W: CONTAINERNUM(VP.VIEWPORTWIDTH, 0), H: CONTAINERNUM(VP.VIEWPORTHEIGHT, 0) };
  }
  var DOC = (typeof document !== 'undefined') ? document.documentElement : null;
  return {
    W: DOC ? CONTAINERNUM(DOC.clientWidth, 0) : 0,
    H: DOC ? CONTAINERNUM(DOC.clientHeight, 0) : 0
  };
}

function CONTAINERCONTEXT(EL, PANELID) {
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
    VIEWPORT: { WIDTH: CONTAINERNUM(CTX.VIEWPORTWIDTH, 0), HEIGHT: CONTAINERNUM(CTX.VIEWPORTHEIGHT, 0),
                DPR: CONTAINERNUM(CTX.DPR, 1) },
    SCREEN: { WIDTH: CONTAINERNUM(CTX.SCREENWIDTH, 0), HEIGHT: CONTAINERNUM(CTX.SCREENHEIGHT, 0),
              AVAILWIDTH: CONTAINERNUM(CTX.AVAILWIDTH, 0), AVAILHEIGHT: CONTAINERNUM(CTX.AVAILHEIGHT, 0) },
    DOCUMENT: { WIDTH: CONTAINERNUM(CTX.DOCUMENTWIDTH, 0), HEIGHT: CONTAINERNUM(CTX.DOCUMENTHEIGHT, 0),
                SCROLLX: CONTAINERNUM(CTX.SCROLLX, 0), SCROLLY: CONTAINERNUM(CTX.SCROLLY, 0) },
    PARENT: { W: CONTAINERNUM(BOX.W, 0), H: CONTAINERNUM(BOX.H, 0) },
    PARENTROOTBOTTOM: CONTAINERNUM(CTX.ROOTBOTTOM, 0),
    PANEL: PANEL ? { WIDTH: CONTAINERNUM(PANEL.clientWidth, 0), HEIGHT: CONTAINERNUM(PANEL.clientHeight, 0) }
                 : null,
    SIBLINGS: SIBLINGS,
    SIBLINGCOUNT: (PANEL && PANEL.children) ? PANEL.children.length : 0,
    SPACING: (CTX.SPACING && typeof CTX.SPACING === 'object') ? CTX.SPACING : null,
    PANEMAXWIDTH: (typeof CTX.PANEMAXWIDTH === 'string' && CTX.PANEMAXWIDTH.length > 0) ? CTX.PANEMAXWIDTH : '',
    TOTALS: (MEAS && MEAS.TOTALS) ? MEAS.TOTALS : null
  };
}

function CONTAINERCONTENT(EL) {
  var INT = (typeof RELAYOUTINTRINSIC === 'function') ? RELAYOUTINTRINSIC(EL, null) : { W: 0, H: 0 };
  var CENSUS = (typeof RELAYOUTCENSUS === 'function') ? RELAYOUTCENSUS(EL)
    : { ELEMENTS: 0, POSITIONED: 0, BUTTONS: 0, TEXT: 0, SCROLLCONTAINERS: 0, IMAGES: 0,
        DUPLICATEIDS: [], DUPLICATEIDSTOTAL: 0 };
  var CONTENT = {
    INTRINSIC: { W: CONTAINERNUM(INT.W, 0), H: CONTAINERNUM(INT.H, 0) },
    CENSUS: { ELEMENTS: CENSUS.ELEMENTS, BUTTONS: CENSUS.BUTTONS, TEXT: CENSUS.TEXT,
              IMAGES: CENSUS.IMAGES, SCROLLCONTAINERS: CENSUS.SCROLLCONTAINERS,
              DUPLICATEIDSTOTAL: CENSUS.DUPLICATEIDSTOTAL },
    SCROLLW: EL ? CONTAINERNUM(EL.scrollWidth, 0) : 0,
    SCROLLH: EL ? CONTAINERNUM(EL.scrollHeight, 0) : 0
  };
  CONTENT.KIND = CONTAINERKINDOF(CONTENT.CENSUS);
  return CONTENT;
}

function CONTAINERKINDOF(CENSUS) {
  if (CONTAINERNUM(CENSUS.BUTTONS, 0) >= 1) return 'form';
  if (CONTAINERNUM(CENSUS.IMAGES, 0) >= 1 && CONTAINERNUM(CENSUS.TEXT, 0) < 40) return 'drawing';
  if (CONTAINERNUM(CENSUS.TEXT, 0) > 200) return 'tabular';
  return 'prose';
}

function CONTAINERHOLDSCONTROLS(CENSUS) {
  return CONTAINERNUM(CENSUS.BUTTONS, 0) >= 1;
}

function CONTAINERSHAPEOF(REQUESTED, CONTEXT, CONTENT) {
  if (REQUESTED === 'row' || REQUESTED === 'column') return REQUESTED;
  if (CONTENT.KIND === 'drawing' && CONTAINERNUM(CONTEXT.PARENT.W, 0) >= 640) return 'row';
  return 'column';
}

function CONTAINERHEIGHTOF(REQUESTED, CONTEXT, CONTENT) {
  if (typeof REQUESTED === 'number' && REQUESTED > 0) return REQUESTED;
  if (REQUESTED === 'viewport') return 'viewport';
  if (REQUESTED === 'auto') return 'auto';
  var VH = CONTAINERNUM(CONTEXT.VIEWPORT.HEIGHT, 0);
  if (CONTENT.KIND === 'form') return 'viewport';
  if (CONTENT.KIND === 'drawing' || CONTENT.KIND === 'tabular') {
    if (VH <= 0) return 'auto';
    var HI = Math.floor(VH * 0.8);
    var LO = Math.min(240, HI);
    return Math.max(LO, Math.min(HI, CONTAINERNUM(CONTENT.INTRINSIC.H, LO)));
  }
  return 'auto';
}

function CONTAINERGROWOF(CONTEXT, CONTENT) {
  if (CONTAINERNUM(CONTEXT.SIBLINGCOUNT, 0) !== 0) return false;
  if (CONTAINERNUM(CONTENT.CENSUS.SCROLLCONTAINERS, 0) !== 0) return false;
  return CONTAINERNUM(CONTENT.INTRINSIC.H, 0) <= CONTAINERNUM(CONTEXT.PARENT.H, 0);
}

function CONTAINERCLEARSTEP(ID, DEPTH) {
  if (DEPTH <= 0) return false;
  var OLD = document.getElementById(ID);
  if (!OLD) return true;
  if (!OLD.parentNode) return false;
  OLD.parentNode.removeChild(OLD);
  return CONTAINERCLEARSTEP(ID, DEPTH - 1);
}

function CONTAINERCLEAR(ID) {
  return CONTAINERCLEARSTEP(ID, 4);
}

var CONTAINERPANELS = {};

function CONTAINERDISTRIBUTE(PANELID, COLUMNS, GAP) {
  var PANEL = (typeof document !== 'undefined') ? document.getElementById(PANELID) : null;
  if (!PANEL) return { APPLIED: false, COLUMNS: 0, COLW: 0, ROWS: 0, WIDTHS: [], REASON: 'panel-absent' };
  var C = Math.max(1, Math.min(6, Math.floor(CONTAINERNUM(COLUMNS, 1))));
  var G = Math.max(0, CONTAINERNUM(GAP, 0));
  var CHILDREN = [];
  var I;
  for (I = 0; I < PANEL.children.length; I += 1) CHILDREN.push(PANEL.children[I]);
  if (C === 1) {
    for (I = 0; I < CHILDREN.length; I += 1) {
      CHILDREN[I].style.width = '';
      CHILDREN[I].style.flexGrow = '';
      CHILDREN[I].style.flexBasis = '';
    }
    PANEL.setAttribute('data-panel-columns', '1');
    return { APPLIED: false, COLUMNS: 1, COLW: 0, ROWS: CHILDREN.length, WIDTHS: [], REASON: 'single-column' };
  }
  var W = CONTAINERNUM(PANEL.clientWidth, 0);
  if (W <= 0) return { APPLIED: false, COLUMNS: C, COLW: 0, ROWS: 0, WIDTHS: [], REASON: 'unmeasured' };
  var COLW = Math.floor((W - G * (C - 1)) / C);
  if (COLW <= 0) return { APPLIED: false, COLUMNS: C, COLW: 0, ROWS: 0, WIDTHS: [], REASON: 'columns-do-not-fit' };
  PANEL.style.flexWrap = 'wrap';
  PANEL.setAttribute('data-panel-columns', String(C));
  var WIDTHS = [];
  var USED = 0;
  var ROWS = 1;
  for (I = 0; I < CHILDREN.length; I += 1) {
    var SPAND = Math.max(1, Math.min(C, Math.floor(CONTAINERNUM(CHILDREN[I].getAttribute('data-pane-span'), 1))));
    var WIDTH = SPAND * COLW + (SPAND - 1) * G;
    CHILDREN[I].style.width = String(WIDTH) + 'px';
    CHILDREN[I].style.flexGrow = '';
    CHILDREN[I].style.flexBasis = 'auto';
    WIDTHS.push(WIDTH);
    USED += SPAND;
    if (USED > C) { ROWS += 1; USED = SPAND; }
  }
  return { APPLIED: true, COLUMNS: C, COLW: COLW, ROWS: ROWS, WIDTHS: WIDTHS };
}

function CONTAINERENSURE(ID, TAGNAME, PARENTID) {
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

function CONTAINERAPPLYBOX(EL, SHAPE, MAXWIDTH, GAP, HEIGHT, VIEWPORT) {
  var APPLIED = null;
  EL.style.display = 'flex';
  EL.style.flexDirection = SHAPE;
  EL.style.margin = '0 auto';
  if (MAXWIDTH) EL.style.maxWidth = MAXWIDTH;
  if (GAP > 0) EL.style.gap = String(GAP) + 'px';
  if (HEIGHT === 'viewport') {
    var VH = CONTAINERNUM(VIEWPORT.H, 0);
    if (VH > 0) { EL.style.height = String(VH) + 'px'; APPLIED = VH; }
  } else if (typeof HEIGHT === 'number' && HEIGHT > 0) {
    EL.style.height = String(HEIGHT) + 'px';
    APPLIED = HEIGHT;
  }
  return APPLIED;
}

function CONTAINEREMIT(EL, NAME, DETAIL) {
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

function CONTAINERHAS(LIST, NAME) {
  if (!LIST || typeof LIST.length !== 'number') return true;
  return LIST.reduce(function (HIT, ENTRY) {
    return HIT || String(ENTRY) === NAME;
  }, false);
}

function CONTAINERESCAPE(TEXT) {
  return String(TEXT).split('&').join('&amp;').split('<').join('&lt;')
    .split('>').join('&gt;').split('"').join('&quot;').split("'").join('&#39;');
}

function CONTAINERAPPLYTRANSFORMERS(MARKUP, SET, REFERENCEIDS) {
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

function CONTAINEROPTIONSMARKUP(OPTIONS) {
  return (OPTIONS || []).map(function (ENTRY) {
    var VALUE = (ENTRY && ENTRY.value !== undefined) ? ENTRY.value : ENTRY;
    var LABEL = (ENTRY && ENTRY.label !== undefined) ? ENTRY.label : ENTRY;
    return '<option value="' + CONTAINERESCAPE(VALUE) + '">' + CONTAINERESCAPE(LABEL) + '</option>';
  }).join('');
}

function CONTAINERFIELDIDOF(ID, FIELD, INDEX) {
  var DECLARED = (FIELD && typeof FIELD.id === 'string' && FIELD.id.length > 0) ? FIELD.id : '';
  return DECLARED !== '' ? DECLARED : CONTAINERSUFFIX(ID, '-field-' + INDEX);
}

function CONTAINERFIELDATTRS(FIELDID, FIELD) {
  var ATTRS = ' id="' + FIELDID + '"';
  if (FIELD.disabled === true) ATTRS += ' disabled=""';
  if (FIELD.required === true) ATTRS += ' required=""';
  return ATTRS;
}

function CONTAINERFIELDMARKUP(FIELDID, FIELD) {
  var NAME = CONTAINERESCAPE(FIELD.name || FIELD.label || FIELDID);
  var LABEL = '<label for="' + FIELDID + '">' + CONTAINERESCAPE(FIELD.label || FIELD.name || '') + '</label>';
  var ATTRS = CONTAINERFIELDATTRS(FIELDID, FIELD);
  var CONTROL;
  if (FIELD.control === 'button') {
    CONTROL = '<button' + ATTRS + ' type="button">' +
      CONTAINERESCAPE((FIELD.value === undefined || FIELD.value === null) ? (FIELD.label || '') : FIELD.value) + '</button>';
  } else if (FIELD.control === 'select' || (FIELD.options && typeof FIELD.options.length === 'number')) {
    CONTROL = '<select' + ATTRS + ' name="' + NAME + '">' + CONTAINEROPTIONSMARKUP(FIELD.options) + '</select>';
  } else {
    var VALUE = (FIELD.value === undefined || FIELD.value === null) ? '' : FIELD.value;
    var EXTRA = '';
    if (typeof FIELD.inputmode === 'string' && FIELD.inputmode.length > 0) EXTRA += ' inputmode="' + CONTAINERESCAPE(FIELD.inputmode) + '"';
    if (FIELD.size !== undefined && FIELD.size !== null) EXTRA += ' size="' + CONTAINERESCAPE(FIELD.size) + '"';
    CONTROL = '<input' + ATTRS + ' type="' + CONTAINERESCAPE(FIELD.type || 'text') +
      '" name="' + NAME + '" value="' + CONTAINERESCAPE(VALUE) + '"' + EXTRA + ' />';
  }
  return '<p>' + LABEL + ' ' + CONTROL + '</p>';
}

function CONTAINERFIELDIDLIST(ID, SPEC) {
  var FIELDS = (SPEC && SPEC.fields && typeof SPEC.fields.length === 'number') ? SPEC.fields : [];
  return FIELDS.map(function (FIELD, INDEX) {
    return CONTAINERFIELDIDOF(ID, FIELD || {}, INDEX);
  });
}

function CONTAINERFIELDSMARKUP(ID, SPEC) {
  var FIELDS = (SPEC && SPEC.fields && typeof SPEC.fields.length === 'number') ? SPEC.fields : [];
  var OUT = [];
  var GROUP = null;
  FIELDS.forEach(function (FIELD, INDEX) {
    var ENTRY = FIELD || {};
    if (typeof ENTRY.group === 'string' && ENTRY.group.length > 0 && ENTRY.group !== GROUP) {
      GROUP = ENTRY.group;
      OUT.push('<h4>' + CONTAINERESCAPE(GROUP) + '</h4>');
    }
    OUT.push(CONTAINERFIELDMARKUP(CONTAINERFIELDIDOF(ID, ENTRY, INDEX), ENTRY));
  });
  return OUT.join('');
}

function CONTAINERCLOSERULES(RECORD) {
  var RULES = [{ selector: '#' + RECORD.HOSTID, style: { display: 'none' } }];
  if (RECORD.BACKDROPID) RULES.push({ selector: '#' + RECORD.BACKDROPID, style: { display: 'none' } });
  return RULES;
}

function CONTAINERCLOSEMODAL(ID) {
  var RECORD = CONTAINERMODALS[String(ID)];
  if (!RECORD) return null;
  var HOST = document.getElementById(RECORD.HOSTID);
  var DIM = RECORD.BACKDROPID ? document.getElementById(RECORD.BACKDROPID) : null;
  if (HOST) {
    HOST.style.display = 'none';
    HOST.setAttribute('aria-hidden', 'true');
  }
  if (DIM) DIM.style.display = 'none';
  if (RECORD.FOCUSED && typeof RECORD.FOCUSED.focus === 'function') {
    try { RECORD.FOCUSED.focus(); } catch (E) { }
  }
  RECORD.FOCUSED = null;
  var RULES = CONTAINERCLOSERULES(RECORD);
  CONTAINEREMIT(HOST, 'modalclose', { id: String(ID), formid: RECORD.FORMID });
  return RULES;
}

function CONTAINERPRUNEMODAL(ID) {
  var RECORD = CONTAINERMODALS[String(ID)];
  if (!RECORD) return false;
  RECORD.FOCUSED = null;
  delete CONTAINERMODALS[String(ID)];
  return true;
}

function RENDERHANDLER_PANELBUILD(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANELID = CONTAINERSUFFIX(ID, '-panel');
  var PARENTID = (typeof ARGS.PARENT === 'string' && ARGS.PARENT.length > 0) ? ARGS.PARENT : null;
  if (PARENTID !== null && document.getElementById(PARENTID) === null) return SKIPPEDELEMENT(PARENTID);
  CONTAINERCLEAR(PANELID);
  var PANEL = CONTAINERENSURE(PANELID, 'div', PARENTID);
  if (!PANEL) return SKIPPEDELEMENT(PARENTID || 'body');
  var CONTEXT = CONTAINERCONTEXT(PANEL, null);
  var SHAPE = (ARGS.SHAPE === 'row' || ARGS.SHAPE === 'column') ? ARGS.SHAPE : 'column';
  var ROLE = (SHAPE === 'row') ? 'app-shell' : 'reading-column';
  var MAXWIDTH = CONTEXT.PANEMAXWIDTH;
  var GAP = (CONTEXT.SPACING && CONTEXT.SPACING.gap !== undefined) ? CONTEXT.SPACING.gap : 0;
  var COLUMNS = Math.max(1, Math.min(6, Math.floor(CONTAINERNUM(ARGS.COLUMNS, 1))));
  PANEL.setAttribute('data-panel-columns', String(COLUMNS));
  CONTAINERPANELS[String(PANELID)] = { COLUMNS: COLUMNS, GAP: GAP };
  var APPLIED = CONTAINERAPPLYBOX(PANEL, SHAPE, MAXWIDTH, GAP, ARGS.HEIGHT, CONTEXT.VIEWPORT);
  PANEL.setAttribute('data-container-role', ROLE);
  PANEL.setAttribute('data-container-shape', SHAPE);
  var OPTIONS = (ARGS.OPTIONS && typeof ARGS.OPTIONS === 'object') ? ARGS.OPTIONS : {};
  var REPORT = null;
  var TOKEN = null;
  if (OPTIONS.immediate === true) {
    REPORT = RELAYOUTPASS(PANELID, OPTIONS);
  } else {
    TOKEN = RELAYOUTSCHEDULE(PANELID, { trigger: 'PANELBUILD', kinds: OPTIONS.kinds,
      mingain: OPTIONS.mingain, passes: OPTIONS.passes, correct: OPTIONS.correct });
  }
  return { RESPONSE: {
    APPLIED: true, PANELID: PANELID, SHAPE: SHAPE, ROLE: ROLE,
    MAXWIDTH: MAXWIDTH, GAP: GAP, HEIGHT: APPLIED, COLUMNS: COLUMNS, PARENTID: PARENTID,
    REPORT: REPORT, TOKEN: TOKEN
  } };
}

function RENDERHANDLER_PANEBUILD(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANEID = (typeof ARGS.PANEID === 'string' && ARGS.PANEID.length > 0) ? String(ARGS.PANEID) : CONTAINERSUFFIX(ID, '-pane');
  var PANELID = ARGS.PANELID ? String(ARGS.PANELID) : CONTAINERSUFFIX(ID, '-panel');
  var PANEL = document.getElementById(PANELID);
  if (!PANEL) return SKIPPEDELEMENT(PANELID);
  CONTAINERCLEAR(PANEID);
  var PANE = CONTAINERENSURE(PANEID, 'div', PANELID);
  if (!PANE) return SKIPPEDELEMENT(PANELID);
  PANEL.appendChild(PANE);
  var REGISTER = CONTAINERPANELS[String(PANELID)] || { COLUMNS: 1, GAP: 0 };
  var COLUMNS = Math.max(1, Math.min(6, Math.floor(CONTAINERNUM(REGISTER.COLUMNS, 1))));
  var SPANV = Math.max(1, Math.min(COLUMNS, Math.floor(CONTAINERNUM(ARGS.SPAN, 1))));
  PANE.setAttribute('data-pane-span', String(SPANV));
  var SPEC = (ARGS.SPEC && typeof ARGS.SPEC === 'object') ? ARGS.SPEC : {};
  var SOURCE = (typeof SPEC.content === 'string') ? SPEC.content : '';
  var WRITTEN = CONTAINERAPPLYTRANSFORMERS(SOURCE, ARGS.TRANSFORMERS, []);
  if (WRITTEN.MARKUP.length > 0) PANE.innerHTML = WRITTEN.MARKUP;
  var CONTEXT = CONTAINERCONTEXT(PANE, PANELID);
  var CONTENT = CONTAINERCONTENT(PANE);
  var SHAPE = CONTAINERSHAPEOF(ARGS.SHAPE, CONTEXT, CONTENT);
  var HEIGHT = CONTAINERHEIGHTOF(ARGS.HEIGHT, CONTEXT, CONTENT);
  var GROW = CONTAINERGROWOF(CONTEXT, CONTENT);
  var MAXWIDTH = CONTEXT.PANEMAXWIDTH;
  var GAP = (CONTEXT.SPACING && CONTEXT.SPACING.gap !== undefined) ? CONTEXT.SPACING.gap : CONTAINERNUM(REGISTER.GAP, 0);
  var APPLIED = CONTAINERAPPLYBOX(PANE, SHAPE, MAXWIDTH, GAP, HEIGHT, CONTEXT.VIEWPORT);
  PANE.style.flexGrow = (GROW === true && COLUMNS === 1) ? '1' : '';
  PANE.setAttribute('data-pane-kind', CONTENT.KIND);
  var OPTIONS = (ARGS.OPTIONS && typeof ARGS.OPTIONS === 'object') ? ARGS.OPTIONS : {};
  var PAIR = (ARGS.SIBLINGID !== undefined && ARGS.SIBLINGID !== null) || ARGS.EXPECTFOLLOWING === true;
  var KINDS = CONTAINERHOLDSCONTROLS(CONTENT.CENSUS)
    ? ['extend', 'stretch'] : ['extend', 'stretch', 'reorganise'];
  var DISTRIBUTED = null;
  if (ARGS.DISTRIBUTE === true) DISTRIBUTED = CONTAINERDISTRIBUTE(PANELID, COLUMNS, GAP);
  var REPORT = null;
  var TOKEN = null;
  if (PAIR) {
    TOKEN = RELAYOUTSCHEDULE(PANELID, { trigger: 'PANEBUILD', kinds: KINDS,
      mingain: OPTIONS.mingain, passes: OPTIONS.passes, correct: OPTIONS.correct });
  } else if (OPTIONS.immediate === true) {
    REPORT = RELAYOUTPASS(PANELID, OPTIONS);
  }
  return { RESPONSE: {
    APPLIED: true, PANEID: PANEID, PANELID: PANELID, SHAPE: SHAPE,
    ROLE: (SHAPE === 'row') ? 'app-shell' : 'reading-column',
    MAXWIDTH: MAXWIDTH, GAP: GAP, HEIGHT: APPLIED, GROW: GROW, KIND: CONTENT.KIND,
    SPAN: SPANV, DISTRIBUTED: DISTRIBUTED,
    CONTEXT: CONTEXT, CONTENT: CONTENT,
    SIBLINGID: (ARGS.SIBLINGID !== undefined) ? ARGS.SIBLINGID : null,
    REPORT: REPORT, TOKEN: TOKEN,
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
  SPAN: optionaltype(numbertype()),
  POSITION: optionaltype(anytype()),
  SIBLINGID: optionaltype(stringtype()),
  RESERVE: optionaltype(booleantype())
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

REGISTERMESSAGETYPE(PANELEDITTYPE);
REGISTERMESSAGETYPE(MODALPANELTYPE);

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

function PANELPANEENTRY(PANEID) {
  var PANE = document.getElementById(PANEID);
  if (!PANE) return null;
  var CONTENT = CONTAINERCONTENT(PANE);
  var INTRINSICW = CONTAINERNUM(CONTENT.INTRINSIC.W, 0);
  var INTRINSICH = CONTAINERNUM(CONTENT.INTRINSIC.H, 0);
  if (INTRINSICW <= 0 && INTRINSICH <= 0) return { HIDDEN: true, ID: PANEID };
  var DECLARED = CONTAINERNUM(PANE.getAttribute('data-pane-minwidth'), 0);
  var MINWIDTH = DECLARED;
  if (MINWIDTH <= 0) {
    var GUESS = (CONTAINERNUM(CONTENT.CENSUS.BUTTONS, 0) >= 1) ? 260 : INTRINSICW;
    if (GUESS > 480) GUESS = 480;
    if (GUESS < 200) GUESS = 200;
    MINWIDTH = GUESS;
  }
  var SPAN = Math.max(1, Math.floor(CONTAINERNUM(PANE.getAttribute('data-pane-span'), 1)));
  return {
    ID: PANEID,
    INTRINSICW: INTRINSICW,
    INTRINSICH: INTRINSICH,
    MINWIDTH: MINWIDTH,
    TEXT: CONTAINERNUM(CONTENT.CENSUS.TEXT, 0),
    BUTTONS: CONTAINERNUM(CONTENT.CENSUS.BUTTONS, 0),
    IMAGES: CONTAINERNUM(CONTENT.CENSUS.IMAGES, 0),
    SCROLL: CONTAINERNUM(CONTENT.CENSUS.SCROLLCONTAINERS, 0),
    SPAN: SPAN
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
  var PARENT = PANEL && PANEL.parentNode ? PANEL.parentNode : null;
  var CTX = (typeof RELAYOUTCONTEXT === 'function') ? RELAYOUTCONTEXT(document.body || null) : {};
  var BOX = (typeof RELAYOUTPARENTBOX === 'function' && PANEL) ? RELAYOUTPARENTBOX(PANEL) : { W: 0, H: 0 };
  var GAP = 0;
  var REGISTER = CONTAINERPANELS[String(PANELID)];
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
  var CLIENT = PANEL ? CONTAINERNUM(PANEL.clientWidth, 0) : 0;
  var RECT = (PANEL && typeof PANEL.getBoundingClientRect === 'function') ? PANEL.getBoundingClientRect() : null;
  var PT = RECT ? CONTAINERNUM(RECT.top, 0) : 0;
  var RESERVED = CLIENT;
  if (RESERVE === true && MAXW > CLIENT && CLIENT > 0) RESERVED = Math.max(0, CLIENT - 15);
  return {
    W: RESERVED,
    H: PANEL ? CONTAINERNUM(PANEL.clientHeight, 0) : 0,
    PT: PT,
    PB: CONTAINERNUM(CTX.ROOTBOTTOM, 0),
    VW: CONTAINERNUM(CTX.VIEWPORTWIDTH, 0),
    VH: CONTAINERNUM(CTX.VIEWPORTHEIGHT, 0),
    N: PANES.length,
    HIDDEN: COLLECTED.HIDDEN,
    MEASURED: !(PANES.length === 0 && COLLECTED.HIDDEN > 0),
    SP: GAP,
    GAP: GAP,
    MINW: MINW,
    MAXW: MAXW,
    PANES: PANES,
    CHILDREN: PANELCHILDOF(PANELID),
    PARENT: { W: CONTAINERNUM(BOX.W, 0), H: CONTAINERNUM(BOX.H, 0) },
    RESERVED: (RESERVED !== CLIENT),
    PANELID: String(PANELID)
  };
}

function PANELLAYOUTOF(DECISION) {
  var WINNER = DECISION.WINNER;
  return {
    name: WINNER.NAME,
    columns: WINNER.COLS,
    gap: DECISION.GAP,
    height: 'auto',
    spans: DECISION.CONTENT.SPANSUM,
    pinned: false,
    reason: WINNER.REASON === null ? 'ranked' : WINNER.REASON,
    heuristicrevision: DECISION.REVISION,
    available: (DECISION.AVAILABLE === undefined) ? null : DECISION.AVAILABLE,
    score: WINNER.SCORE,
    columnwidth: WINNER.COLW
  };
}

function PANELDECISIONOF(PANELID, OPTIONS) {
  var OPT = (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {};
  var MEASURE = PANELMEASUREOF(PANELID, OPT.RESERVE === true);
  var DECISION = PANELDECIDE(MEASURE, MEASURE.PANES, OPT.LATCH || {}, OPT.MEMORY || null, MEASURE.W, MEASURE.GAP);
  DECISION.MEASURE = MEASURE;
  return DECISION;
}

function PANELAPPLY(PANELID, DECISION) {
  var PANEL = document.getElementById(PANELID);
  if (!PANEL) return false;
  var WINNER = DECISION.WINNER;
  var CHILDREN = PANELCHILDOF(PANELID);
  PANEL.style.display = 'flex';
  PANEL.style.flexDirection = WINNER.NAME === 'stack' ? 'column' : 'row';
  PANEL.style.flexWrap = 'wrap';
  PANEL.style.gap = String(DECISION.GAP) + 'px';
  PANEL.setAttribute('data-panel-columns', String(WINNER.COLS));
  PANEL.setAttribute('data-panel-layout', WINNER.NAME);
  CHILDREN.forEach(function (CHILDID) {
    var PANE = document.getElementById(CHILDID);
    if (!PANE) return;
    var SPAN = Math.max(1, Math.floor(CONTAINERNUM(PANE.getAttribute('data-pane-span'), 1)));
    if (WINNER.NAME === 'sidebar') {
      var FIRST = CHILDID === String(DECISION.CONTENT.DOMINANT);
      PANE.style.width = FIRST ? String(WINNER.COLW) + 'px' : String(WINNER.NARROW) + 'px';
      PANE.style.flexGrow = FIRST ? '1' : '';
    } else if (WINNER.COLS <= 1) {
      PANE.style.width = '';
      PANE.style.flexGrow = '';
    } else {
      var WIDTH = SPAN * WINNER.COLW + (SPAN - 1) * DECISION.GAP;
      PANE.style.width = String(WIDTH) + 'px';
      PANE.style.flexGrow = '';
    }
  });
  CONTAINERPANELS[String(PANELID)] = { COLUMNS: WINNER.COLS, GAP: DECISION.GAP };
  CONTAINEREMIT(PANEL, 'panelayout', {
    id: String(PANELID),
    name: WINNER.NAME,
    columns: WINNER.COLS,
    reason: WINNER.REASON
  });
  return true;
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

function PANELROOT(ID) {
  var DIRECT = document.getElementById(String(ID));
  if (DIRECT) return String(ID);
  var PANELID = CONTAINERSUFFIX(ID, '-panel');
  if (document.getElementById(PANELID) !== null) return PANELID;
  return String(ID);
}

var PANELMEASURETYPE = messagetype('PANELMEASURE', {
  ID: stringtype(),
  KIND: optionaltype(stringtype()),
  ACTION: optionaltype(stringtype()),
  RESERVE: optionaltype(booleantype())
});

REGISTERMESSAGETYPE(PANELMEASURETYPE);

function RENDERHANDLER_PANELMEASURE(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANELID = PANELROOT(ID);
  if (document.getElementById(PANELID) === null) {
    return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID, PHASE: 'absent' } };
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

REGISTERACTORMESSAGE('RENDERACTOR', PANELMEASURETYPE,
  RENDERHANDLER_PANELMEASURE);

function PANELFALLBACK(PANELID) {
  var PANEL = document.getElementById(PANELID);
  if (!PANEL) return false;
  PANEL.style.display = 'flex';
  PANEL.style.flexDirection = 'column';
  PANEL.style.flexWrap = 'wrap';
  PANEL.setAttribute('data-panel-columns', '1');
  PANEL.setAttribute('data-panel-layout', 'stack');
  var CHILDREN = PANELCHILDOF(PANELID);
  CHILDREN.forEach(function (CHILDID) {
    var PANE = document.getElementById(CHILDID);
    if (!PANE) return;
    PANE.style.width = '';
    PANE.style.flexGrow = '';
  });
  var REGISTER = CONTAINERPANELS[String(PANELID)] || { COLUMNS: 1, GAP: 0 };
  CONTAINERPANELS[String(PANELID)] = { COLUMNS: 1, GAP: REGISTER.GAP };
  CONTAINEREMIT(PANEL, 'panelayout', {
    id: String(PANELID),
    name: 'stack',
    columns: 1,
    reason: 'INFEASIBLE'
  });
  return true;
}

function RENDERHANDLER_PANELEDIT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ACTION = String(ARGS.ACTION);
  if (ACTION === 'MEASURE') return RENDERHANDLER_PANELMEASURE(ENV, ARGS);
  var PANELID = PANELROOT(ID);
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
    if (ARGS.SPAN !== undefined) TARGET.setAttribute('data-pane-span', String(Math.max(1, Math.floor(CONTAINERNUM(ARGS.SPAN, 1)))));
    var INSERTDEC = PANELDECISIONOF(PANELID, {});
    PANELAPPLY(PANELID, INSERTDEC);
    var INSERTED = PANELRESPONSEOF(PANELID, INSERTDEC);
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
    var REMOVEDEC = PANELDECISIONOF(PANELID, {});
    PANELAPPLY(PANELID, REMOVEDEC);
    var REMOVED = PANELRESPONSEOF(PANELID, REMOVEDEC);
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
    var TAGDEC = PANELDECISIONOF(PANELID, {});
    PANELAPPLY(PANELID, TAGDEC);
    var TAGRESPONSE = PANELRESPONSEOF(PANELID, TAGDEC);
    TAGRESPONSE.ACTION = 'REMOVETAG';
    TAGRESPONSE.CHANGED = [];
    TAGRESPONSE.DESTROYED = GONE;
    TAGRESPONSE.MATCHED = LIST.length;
    TAGRESPONSE.OK = true;
    return { RESPONSE: TAGRESPONSE };
  }
  if (ACTION === 'LAYOUT' || ACTION === 'OPTIONS') {
    var DECISION = PANELDECISIONOF(PANELID, {});
    var APPLIED = false;
    var WRITTEN = DECISION;
    if (ACTION === 'LAYOUT') {
      if (DECISION.WINNER) APPLIED = PANELAPPLY(PANELID, DECISION);
      else APPLIED = PANELFALLBACK(PANELID);
      WRITTEN = PANELDECISIONOF(PANELID, {});
    }
    var LAYRESPONSE = PANELRESPONSEOF(PANELID, WRITTEN);
    LAYRESPONSE.ACTION = ACTION;
    LAYRESPONSE.APPLIED = APPLIED;
    LAYRESPONSE.FALLBACK = (DECISION.WINNER === null);
    LAYRESPONSE.CHANGED = [];
    LAYRESPONSE.DESTROYED = [];
    LAYRESPONSE.OK = true;
    if (ARGS.NAME !== undefined && WRITTEN.WINNER && String(ARGS.NAME) !== WRITTEN.WINNER.NAME) {
      LAYRESPONSE.PINNED = false;
      LAYRESPONSE.REASON = 'UNPINNED: pinned "' + String(ARGS.NAME) + '" infeasible at ' + String(WRITTEN.WINNER.COLW) + 'px';
      LAYRESPONSE.LAYOUT = PANELLAYOUTOF(WRITTEN);
      LAYRESPONSE.LAYOUT.pinned = false;
      LAYRESPONSE.LAYOUT.reason = LAYRESPONSE.REASON;
    } else if (ARGS.NAME !== undefined && WRITTEN.WINNER) {
      LAYRESPONSE.PINNED = true;
      LAYRESPONSE.LAYOUT = PANELLAYOUTOF(WRITTEN);
      LAYRESPONSE.LAYOUT.pinned = true;
    }
    return { RESPONSE: LAYRESPONSE };
  }
  return { RESPONSE: { ERROR: '[PANEL] unknown ACTION: ' + ACTION } };
}

function RENDERHANDLER_MODALPANEL(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ACTION = (typeof ARGS.ACTION === 'string' && ARGS.ACTION.length > 0) ? ARGS.ACTION : 'BUILD';
  var HOSTID = CONTAINERSUFFIX(ID, '-host');
  var BACKDROPID = CONTAINERSUFFIX(ID, '-backdrop');
  var PANELID = CONTAINERSUFFIX(ID, '-panel');
  if (ACTION === 'OPEN' || ACTION === 'CLOSE') {
    var HOST = document.getElementById(HOSTID);
    if (!HOST) return { RESPONSE: { ERROR: '[PANEL] update target absent: ' + ID, PHASE: 'absent' } };
    var DIM = document.getElementById(BACKDROPID);
    var OPEN = ACTION === 'OPEN';
    HOST.style.display = OPEN ? 'flex' : 'none';
    HOST.setAttribute('aria-hidden', OPEN ? 'false' : 'true');
    if (DIM) DIM.style.display = OPEN ? 'block' : 'none';
    if (OPEN) {
      try { HOST.focus(); } catch (E) { }
    } else {
      CONTAINEREMIT(HOST, 'modalclose', { id: ID });
    }
    return { RESPONSE: { OK: true, ACTION: ACTION, ID: ID, PHASE: OPEN ? 'live' : 'stopped', HOSTID: HOSTID, PANELID: PANELID } };
  }
  var BUILT = RENDERHANDLER_PANELBUILD(ENV, ARGS);
  if (!BUILT || !BUILT.RESPONSE || BUILT.RESPONSE.APPLIED !== true) return BUILT;
  var BUILTPANEL = BUILT.RESPONSE.PANELID;
  var WANTHOST = document.getElementById(HOSTID);
  if (!WANTHOST) {
    WANTHOST = CONTAINERENSURE(HOSTID, 'div');
    if (WANTHOST) {
      WANTHOST.style.position = 'fixed';
      WANTHOST.style.top = '0';
      WANTHOST.style.left = '0';
      WANTHOST.style.width = '100%';
      WANTHOST.style.height = '100%';
      WANTHOST.style.display = 'flex';
      WANTHOST.style.alignItems = 'center';
      WANTHOST.style.justifyContent = 'center';
      WANTHOST.setAttribute('role', 'dialog');
      WANTHOST.setAttribute('aria-modal', 'true');
      WANTHOST.setAttribute('tabindex', '-1');
      WANTHOST.appendChild(document.getElementById(BUILTPANEL));
    }
  }
  var MODALDEC = PANELDECISIONOF(BUILTPANEL, {});
  if (MODALDEC.WINNER) PANELAPPLY(BUILTPANEL, MODALDEC);
  else PANELFALLBACK(BUILTPANEL);
  var WANTBACKDROP = !(ARGS.BACKDROP === false);
  var DIMID = null;
  if (WANTBACKDROP) {
    var LEVEL = (ARGS.BACKDROP && typeof ARGS.BACKDROP === 'object' && typeof ARGS.BACKDROP.dim === 'number')
      ? ARGS.BACKDROP.dim : 0.5;
    var DIM = CONTAINERENSURE(BACKDROPID, 'div');
    if (DIM) {
      DIM.style.position = 'fixed';
      DIM.style.top = '0';
      DIM.style.left = '0';
      DIM.style.right = '0';
      DIM.style.bottom = '0';
      DIM.style.zIndex = '39';
      DIM.style.background = 'rgba(0, 0, 0, ' + String(LEVEL) + ')';
      DIM.setAttribute('aria-hidden', 'true');
      DIMID = BACKDROPID;
    }
  }
  PANELREGISTER('modalpanel', ID, {
    host: HOSTID, panel: BUILTPANEL, children: PANELCHILDOF(BUILTPANEL)
  });
  var MODALRESPONSE = PANELRESPONSEOF(BUILTPANEL, MODALDEC);
  MODALRESPONSE.HOSTID = HOSTID;
  MODALRESPONSE.BACKDROPID = DIMID;
  MODALRESPONSE.OK = true;
  MODALRESPONSE.ACTION = 'BUILD';
  return { RESPONSE: MODALRESPONSE };
}

REGISTERACTORMESSAGE('RENDERACTOR', PANELEDITTYPE,
  RENDERHANDLER_PANELEDIT);

REGISTERACTORMESSAGE('RENDERACTOR', MODALPANELTYPE,
  RENDERHANDLER_MODALPANEL);

function RENDERHANDLER_MODALFORM(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var HOSTID = CONTAINERSUFFIX(ID, '-host');
  var BACKDROPID = CONTAINERSUFFIX(ID, '-backdrop');
  var CLOSEID = CONTAINERSUFFIX(ID, '-close');
  var FORMID = CONTAINERSUFFIX(ID, '-form');
  var STATUSID = CONTAINERSUFFIX(ID, '-status');
  var WANTBACKDROP = !(ARGS.BACKDROP === false);
  var SPEC = (ARGS.SPEC && typeof ARGS.SPEC === 'object') ? ARGS.SPEC : {};
  var CLOSEON = ARGS.CLOSEON;
  CONTAINERPRUNEMODAL(ID);
  CONTAINERCLEAR(FORMID);
  CONTAINERCLEAR(CLOSEID);
  CONTAINERCLEAR(STATUSID);
  CONTAINERCLEAR(HOSTID);
  CONTAINERCLEAR(BACKDROPID);
  var FOCUSED = document.activeElement;
  var DIM = null;
  if (WANTBACKDROP) {
    DIM = CONTAINERENSURE(BACKDROPID, 'div');
    DIM.style.position = 'fixed';
    DIM.style.top = '0';
    DIM.style.left = '0';
    DIM.style.right = '0';
    DIM.style.bottom = '0';
    DIM.style.zIndex = '40';
    var LEVEL = (ARGS.BACKDROP && typeof ARGS.BACKDROP === 'object' && typeof ARGS.BACKDROP.dim === 'number')
      ? ARGS.BACKDROP.dim : 0.5;
    DIM.style.background = 'rgba(0, 0, 0, ' + String(LEVEL) + ')';
  }
  var HOST = CONTAINERENSURE(HOSTID, 'div');
  HOST.setAttribute('role', 'dialog');
  HOST.setAttribute('aria-modal', 'true');
  HOST.style.position = 'fixed';
  HOST.style.top = '0';
  HOST.style.left = '0';
  HOST.style.right = '0';
  HOST.style.bottom = '0';
  HOST.style.zIndex = '41';
  HOST.style.display = 'flex';
  HOST.style.alignItems = 'center';
  HOST.style.justifyContent = 'center';
  var CLOSE = document.createElement('button');
  CLOSE.id = CLOSEID;
  CLOSE.type = 'button';
  CLOSE.setAttribute('aria-label', 'Close');
  CLOSE.appendChild(document.createTextNode('\u00d7'));
  HOST.appendChild(CLOSE);
  var FORM = document.createElement('form');
  FORM.id = FORMID;
  var HEADING = (SPEC.title ? '<h3>' + CONTAINERESCAPE(SPEC.title) + '</h3>' : '');
  var BODY = CONTAINERFIELDSMARKUP(ID, SPEC);
  var SUBMIT = '<button type="submit">' + CONTAINERESCAPE((SPEC.submit || 'Submit')) + '</button>';
  var WRITTEN = CONTAINERAPPLYTRANSFORMERS(HEADING + BODY + SUBMIT, ARGS.TRANSFORMERS,
    CONTAINERFIELDIDLIST(ID, SPEC));
  FORM.innerHTML = WRITTEN.MARKUP;
  HOST.appendChild(FORM);
  var STATUS = document.createElement('p');
  STATUS.id = STATUSID;
  STATUS.setAttribute('role', 'status');
  STATUS.setAttribute('aria-live', 'polite');
  HOST.appendChild(STATUS);
  var RECORD = { HOSTID: HOSTID, BACKDROPID: WANTBACKDROP ? BACKDROPID : null,
    CLOSEID: CLOSEID, FORMID: FORMID, STATUSID: STATUSID, FOCUSED: FOCUSED, SPEC: SPEC };
  CONTAINERMODALS[ID] = RECORD;
  var CLOSEFN = function () { CONTAINERCLOSEMODAL(ID); };
  if (CONTAINERHAS(CLOSEON, 'close')) CLOSE.addEventListener('click', CLOSEFN);
  if (DIM && CONTAINERHAS(CLOSEON, 'backdrop')) DIM.addEventListener('click', CLOSEFN);
  if (CONTAINERHAS(CLOSEON, 'escape')) {
    HOST.addEventListener('keydown', function (EVENT) {
      if (EVENT && (EVENT.key === 'Escape' || EVENT.keyCode === 27)) CONTAINERCLOSEMODAL(ID);
    });
  }
  HOST.setAttribute('aria-hidden', (ARGS.OPEN === false) ? 'true' : 'false');
  if (ARGS.OPEN === false) CONTAINERCLOSEMODAL(ID);
  if (typeof CLOSE.focus === 'function' && ARGS.OPEN !== false) {
    try { CLOSE.focus(); } catch (E) { }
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
    OBJECT: { id: ID, host: HOSTID, form: FORMID, title: (SPEC.title || ''),
              fields: (SPEC.fields && typeof SPEC.fields.length === 'number') ? SPEC.fields.length : 0 },
    RULES: CONTAINERCLOSERULES(RECORD),
    TRANSFORMERS: WRITTEN.REFUSED ? 'refused' : 'applied'
  } };
}

REGISTERACTORMESSAGE('RENDERACTOR', PANELBUILDTYPE, RENDERHANDLER_PANELBUILD);
REGISTERACTORMESSAGE('RENDERACTOR', PANEBUILDTYPE, RENDERHANDLER_PANEBUILD);
REGISTERACTORMESSAGE('RENDERACTOR', MODALFORMTYPE, RENDERHANDLER_MODALFORM);
