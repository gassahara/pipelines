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
  FOCUS: optionaltype(stringtype()),
  INERT: optionaltype(anytype()),
  BACKDROP: optionaltype(anytype()),
  TRANSFORMERS: optionaltype(arraytype()),
  VIEWPORT: optionaltype(objecttype())
});

var CONTAINERMODALS = {};

function CONTAINERNUM(VALUE, FALLBACK) {
  var N = Number(VALUE);
  return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK;
}

function CONTAINERSUFFIX(ID, SUFFIX) {
  return String(ID) + SUFFIX;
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
var CONTAINERROOTS = {};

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
  var LABELID = CONTAINERSUFFIX(FIELDID, '-label');
  var ROWID = CONTAINERSUFFIX(FIELDID, '-row');
  var LABEL = '<label id="' + LABELID + '" for="' + FIELDID + '">' + CONTAINERESCAPE(FIELD.label || FIELD.name || '') + '</label>';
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
  return '<div id="' + ROWID + '">' + LABEL + ' ' + CONTROL + '</div>';
}

function CONTAINERFIELDIDLIST(ID, SPEC) {
  var FIELDS = (SPEC && SPEC.fields && typeof SPEC.fields.length === 'number') ? SPEC.fields : [];
  return FIELDS.map(function (FIELD, INDEX) {
    return CONTAINERFIELDIDOF(ID, FIELD || {}, INDEX);
  });
}

function CONTAINERFINDBYID(ROOT, ID) {
  if (!ROOT || !ID) return null;
  if (ROOT.id === ID) return ROOT;
  var KIDS = ROOT.children || [];
  var INDEX = 0;
  while (INDEX < KIDS.length) {
    var FOUND = CONTAINERFINDBYID(KIDS[INDEX], ID);
    if (FOUND) return FOUND;
    INDEX = INDEX + 1;
  }
  return null;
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
  CONTAINERROOTS[String(ID)] = PANELID;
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
  CONTAINERROOTS[String(ID)] = PANEID;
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

var CONTAINERROOTFORMS = Object.freeze({
  panel: Object.freeze(['-panel']),
  pane: Object.freeze(['-pane', '-panel'])
});
function PANELROOT(ID, KIND) {
  var MAPPED = CONTAINERROOTS[String(ID)];
  if (typeof MAPPED === 'string' && document.getElementById(MAPPED) !== null) return MAPPED;
  var FORMS = CONTAINERROOTFORMS[String(KIND || '')] || CONTAINERROOTFORMS.panel;
  var INDEX = -1;
  while (INDEX < FORMS.length) {
    var CANDIDATE = (INDEX < 0) ? String(ID) : CONTAINERSUFFIX(ID, FORMS[INDEX]);
    if (document.getElementById(CANDIDATE) !== null) return CANDIDATE;
    INDEX = INDEX + 1;
  }
  return String(ID);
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
    return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID + ' (kind ' + String(ARGS.KIND || '') + ', forms ' + (CONTAINERROOTFORMS[String(ARGS.KIND || '')] || CONTAINERROOTFORMS.panel).join('/') + ')', PHASE: 'absent' } };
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
  var INERTEL = null;
  if (ARGS.INERT === true || (typeof ARGS.INERT === 'string' && ARGS.INERT.length > 0)) {
    var INERTTARGET = (typeof ARGS.INERT === 'string' && ARGS.INERT.length > 0)
      ? document.getElementById(ARGS.INERT) : document.getElementById('shellroot');
    if (INERTTARGET && typeof INERTTARGET.setAttribute === 'function') {
      INERTTARGET.setAttribute('inert', '');
      INERTEL = INERTTARGET;
    }
  }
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
  var FORM = document.createElement('div');
  FORM.id = FORMID;
  FORM.setAttribute('role', 'form');
  if (SPEC.title) FORM.setAttribute('aria-label', String(SPEC.title));
  var TITLEID = CONTAINERSUFFIX(FORMID, '-title');
  var HEADING = (SPEC.title ? '<h3 id="' + TITLEID + '">' + CONTAINERESCAPE(SPEC.title) + '</h3>' : '');
  var BODY = CONTAINERFIELDSMARKUP(ID, SPEC);
  var WRITTEN = CONTAINERAPPLYTRANSFORMERS(HEADING + BODY, ARGS.TRANSFORMERS,
    CONTAINERFIELDIDLIST(ID, SPEC));
  FORM.innerHTML = WRITTEN.MARKUP;
  HOST.appendChild(FORM);
  var STATUS = document.createElement('p');
  STATUS.id = STATUSID;
  STATUS.setAttribute('role', 'status');
  STATUS.setAttribute('aria-live', 'polite');
  HOST.appendChild(STATUS);
  var FIELDIDS = CONTAINERFIELDIDLIST(ID, SPEC);
  var ELEMENTS = {};
  var ELEMENTLIST = [];
  var ELEMENTIDS = [];
  function register(ELID, EL) {
    if (!ELID) return;
    ELEMENTS[ELID] = EL || null;
    ELEMENTIDS.push(ELID);
    if (EL) ELEMENTLIST.push(EL);
  }
  register(TITLEID, CONTAINERFINDBYID(FORM, TITLEID));
  var FIELDS = {};
  var LABELS = {};
  var ROWS = {};
  FIELDIDS.forEach(function (FID) {
    var EL = CONTAINERFINDBYID(FORM, FID) || document.getElementById(FID);
    var LABEL = CONTAINERFINDBYID(FORM, CONTAINERSUFFIX(FID, '-label'));
    var ROW = CONTAINERFINDBYID(FORM, CONTAINERSUFFIX(FID, '-row'));
    FIELDS[FID] = EL || null;
    LABELS[FID] = LABEL || null;
    ROWS[FID] = ROW || null;
    register(CONTAINERSUFFIX(FID, '-row'), ROW);
    register(CONTAINERSUFFIX(FID, '-label'), LABEL);
    register(FID, EL);
  });
  register(CLOSEID, CLOSE);
  register(STATUSID, STATUS);
  var RECORD = { HOSTID: HOSTID, BACKDROPID: WANTBACKDROP ? BACKDROPID : null,
    CLOSEID: CLOSEID, FORMID: FORMID, TITLEID: TITLEID, STATUSID: STATUSID, FOCUSED: FOCUSED,
    INERTEL: INERTEL, SPEC: SPEC, FIELDIDS: FIELDIDS, ELEMENTS: ELEMENTS,
    ELEMENTIDS: ELEMENTIDS, FIELDS: FIELDS, LABELS: LABELS, ROWS: ROWS,
    FORMELEMENT: FORM, HOSTELEMENT: HOST, CLOSEELEMENT: CLOSE, STATUSELEMENT: STATUS };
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
              elements: ELEMENTS },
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
    RULES: CONTAINERCLOSERULES(RECORD),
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
    return NEXTENV;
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
    if (LVL !== undefined) { var ENV = GETACTORSTATE('WORLDMAPACTOR'); if (ENV) ENV.VERBOSITY = LVL; }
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
