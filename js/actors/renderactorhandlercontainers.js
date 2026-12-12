var PANELBUILDTYPE = messagetype('PANELBUILD', {
  ID: stringtype(),
  SHAPE: optionaltype(stringtype()),
  HEIGHT: optionaltype(anytype()),
  SPEC: optionaltype(objecttype()),
  TRANSFORMERS: optionaltype(arraytype()),
  VIEWPORT: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype())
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
  OPTIONS: optionaltype(objecttype())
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

function CONTAINERENSURE(ID, TAGNAME) {
  var EL = document.getElementById(ID);
  if (EL) return EL;
  EL = document.createElement(TAGNAME || 'div');
  EL.id = ID;
  if (document.body) document.body.appendChild(EL);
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

function CONTAINERFIELDMARKUP(FIELDID, FIELD) {
  var NAME = CONTAINERESCAPE(FIELD.name || FIELD.label || FIELDID);
  var LABEL = '<label for="' + FIELDID + '">' + CONTAINERESCAPE(FIELD.label || FIELD.name || '') + '</label>';
  var CONTROL;
  if (FIELD.options && typeof FIELD.options.length === 'number') {
    CONTROL = '<select id="' + FIELDID + '" name="' + NAME + '">' + CONTAINEROPTIONSMARKUP(FIELD.options) + '</select>';
  } else {
    var VALUE = (FIELD.value === undefined || FIELD.value === null) ? '' : FIELD.value;
    CONTROL = '<input id="' + FIELDID + '" type="' + CONTAINERESCAPE(FIELD.type || 'text') +
      '" name="' + NAME + '" value="' + CONTAINERESCAPE(VALUE) + '" />';
  }
  return '<p>' + LABEL + ' ' + CONTROL + '</p>';
}

function CONTAINERFIELDIDLIST(ID, SPEC) {
  var FIELDS = (SPEC && SPEC.fields && typeof SPEC.fields.length === 'number') ? SPEC.fields : [];
  return FIELDS.map(function (FIELD, INDEX) {
    return CONTAINERSUFFIX(ID, '-field-' + INDEX);
  });
}

function CONTAINERFIELDSMARKUP(ID, SPEC) {
  var FIELDS = (SPEC && SPEC.fields && typeof SPEC.fields.length === 'number') ? SPEC.fields : [];
  return FIELDS.map(function (FIELD, INDEX) {
    return CONTAINERFIELDMARKUP(CONTAINERSUFFIX(ID, '-field-' + INDEX), FIELD || {});
  }).join('');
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
  CONTAINERCLEAR(PANELID);
  var PANEL = CONTAINERENSURE(PANELID, 'div');
  var CONTEXT = CONTAINERCONTEXT(PANEL, null);
  var SHAPE = (ARGS.SHAPE === 'row' || ARGS.SHAPE === 'column') ? ARGS.SHAPE : 'column';
  var ROLE = (SHAPE === 'row') ? 'app-shell' : 'reading-column';
  var MAXWIDTH = CONTEXT.PANEMAXWIDTH;
  var GAP = (CONTEXT.SPACING && CONTEXT.SPACING.gap !== undefined) ? CONTEXT.SPACING.gap : 0;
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
    MAXWIDTH: MAXWIDTH, GAP: GAP, HEIGHT: APPLIED,
    REPORT: REPORT, TOKEN: TOKEN
  } };
}

function RENDERHANDLER_PANEBUILD(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANEID = CONTAINERSUFFIX(ID, '-pane');
  var PANELID = ARGS.PANELID ? String(ARGS.PANELID) : CONTAINERSUFFIX(ID, '-panel');
  var PANEL = document.getElementById(PANELID);
  if (!PANEL) return SKIPPEDELEMENT(PANELID);
  CONTAINERCLEAR(PANEID);
  var PANE = CONTAINERENSURE(PANEID, 'div');
  PANEL.appendChild(PANE);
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
  var GAP = (CONTEXT.SPACING && CONTEXT.SPACING.gap !== undefined) ? CONTEXT.SPACING.gap : 0;
  var APPLIED = CONTAINERAPPLYBOX(PANE, SHAPE, MAXWIDTH, GAP, HEIGHT, CONTEXT.VIEWPORT);
  PANE.style.flexGrow = GROW ? '1' : '';
  PANE.setAttribute('data-pane-kind', CONTENT.KIND);
  var OPTIONS = (ARGS.OPTIONS && typeof ARGS.OPTIONS === 'object') ? ARGS.OPTIONS : {};
  var PAIR = (ARGS.SIBLINGID !== undefined && ARGS.SIBLINGID !== null) || ARGS.EXPECTFOLLOWING === true;
  var KINDS = CONTAINERHOLDSCONTROLS(CONTENT.CENSUS)
    ? ['extend', 'stretch'] : ['extend', 'stretch', 'reorganise'];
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
    CONTEXT: CONTEXT, CONTENT: CONTENT,
    SIBLINGID: (ARGS.SIBLINGID !== undefined) ? ARGS.SIBLINGID : null,
    REPORT: REPORT, TOKEN: TOKEN,
    TRANSFORMERS: WRITTEN.REFUSED ? 'refused' : 'applied'
  } };
}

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
