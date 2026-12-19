var PANELREVISION = 'h3';

var PANELSPACINGDEFAULT = 16;

var PANELORDER = Object.freeze(['stack', 'split', 'grid-2', 'grid-3', 'sidebar']);

var PANELCOLUMNS = Object.freeze({ 'stack': 1, 'split': 2, 'grid-2': 2, 'grid-3': 3, 'sidebar': 2 });

var PANELBASES = Object.freeze({
  'stack': Object.freeze({ narrow: 8, medium: 6, wide: 4 }),
  'split': Object.freeze({ narrow: 0, medium: 6, wide: 8 }),
  'grid-2': Object.freeze({ narrow: 0, medium: 5, wide: 7 }),
  'grid-3': Object.freeze({ narrow: 0, medium: 0, wide: 6 }),
  'sidebar': Object.freeze({ narrow: 2, medium: 5, wide: 6 })
});

var PANELLABELS = Object.freeze({
  'stack': Object.freeze({ title: 'Stack', description: 'one column; a single reading path, best below the fold and in narrow panels' }),
  'split': Object.freeze({ title: 'Split', description: 'two equal columns; best for drawings and short lists at medium and wide widths' }),
  'grid-2': Object.freeze({ title: 'Grid 2', description: 'two equal columns, dense; best for tabular or mixed content above the fold' }),
  'grid-3': Object.freeze({ title: 'Grid 3', description: 'three columns; only for tabular content in a wide panel' }),
  'sidebar': Object.freeze({ title: 'Sidebar', description: 'a dominant pane beside a narrow side column; needs the dominant child at an edge' })
});

var PANELALIASES = Object.freeze({
  'stack': 'stack', 'split': 'split', 'grid-2': 'grid-2', 'grid-3': 'grid-3', 'sidebar': 'sidebar',
  'grid2': 'grid-2', 'grid3': 'grid-3', 'grid 2': 'grid-2', 'grid 3': 'grid-3',
  'two-column': 'split', 'three-column': 'grid-3', 'column': 'stack', 'single': 'stack'
});

function PANELCANONICAL(NAME) {
  if (typeof NAME !== 'string') return null;
  var KEY = NAME.toLowerCase().trim();
  if (Object.prototype.hasOwnProperty.call(PANELALIASES, KEY)) return PANELALIASES[KEY];
  return null;
}

function PANELRANKSORT(A, B) {
  if (A.AVAILABLE !== B.AVAILABLE) return A.AVAILABLE ? -1 : 1;
  if (A.AVAILABLE === true) {
    if (B.SCORE !== A.SCORE) return B.SCORE - A.SCORE;
    if (A.COLS !== B.COLS) return A.COLS - B.COLS;
  }
  return A.ORDER - B.ORDER;
}

function PANELRANKS(OPTIONS) {
  var LIST = Array.isArray(OPTIONS) ? OPTIONS.slice().sort(PANELRANKSORT) : [];
  var SEEN = 0;
  LIST.forEach(function (ENTRY) {
    if (ENTRY.AVAILABLE === true) {
      SEEN = SEEN + 1;
      ENTRY.RANK = SEEN;
    } else {
      ENTRY.RANK = null;
    }
  });
  return LIST;
}

function PANELBOUNDARYWIDTH(W) {
  if (W < 520) return 'narrow';
  if (W < 880) return 'medium';
  return 'wide';
}

function PANELBOUNDARYHEIGHT(H) {
  if (H < 480) return 'short';
  if (H < 800) return 'medium';
  return 'tall';
}

function PANELSPACING(SP) {
  return (typeof SP === 'number' && isFinite(SP) && SP > 0) ? Math.floor(SP) : PANELSPACINGDEFAULT;
}

function PANELINBAND(VALUE, BOUNDARY, SP) {
  if (typeof VALUE !== 'number' || isFinite(VALUE) === false) return false;
  if (typeof BOUNDARY !== 'number' || isFinite(BOUNDARY) === false) return false;
  return Math.abs(VALUE - BOUNDARY) < PANELSPACING(SP);
}

function PANELBANDEDWIDTH(W, MEMORY, SP) {
  var RAW = PANELBOUNDARYWIDTH(typeof W === 'number' ? W : 0);
  var PREVIOUS = (MEMORY && typeof MEMORY.CLASS === 'string') ? MEMORY.CLASS : null;
  if (PREVIOUS === null || PREVIOUS === RAW) return RAW;
  var BOUNDARY = null;
  if ((PREVIOUS === 'narrow' && RAW === 'medium') || (PREVIOUS === 'medium' && RAW === 'narrow')) BOUNDARY = 520;
  if ((PREVIOUS === 'medium' && RAW === 'wide') || (PREVIOUS === 'wide' && RAW === 'medium')) BOUNDARY = 880;
  if (BOUNDARY === null) return RAW;
  return PANELINBAND(W, BOUNDARY, SP) ? PREVIOUS : RAW;
}

function PANELBANDEDHEIGHT(H, MEMORY, SP) {
  var RAW = PANELBOUNDARYHEIGHT(typeof H === 'number' ? H : 0);
  var PREVIOUS = (MEMORY && typeof MEMORY.CLASS === 'string') ? MEMORY.CLASS : null;
  if (PREVIOUS === null || PREVIOUS === RAW) return RAW;
  var BOUNDARY = null;
  if ((PREVIOUS === 'short' && RAW === 'medium') || (PREVIOUS === 'medium' && RAW === 'short')) BOUNDARY = 480;
  if ((PREVIOUS === 'medium' && RAW === 'tall') || (PREVIOUS === 'tall' && RAW === 'medium')) BOUNDARY = 800;
  if (BOUNDARY === null) return RAW;
  return PANELINBAND(H, BOUNDARY, SP) ? PREVIOUS : RAW;
}

function PANELSTEPCLASS(RAW, MEMORY, SP) {
  var MEM = (MEMORY && typeof MEMORY === 'object') ? MEMORY : null;
  var PREVIOUS = (MEM && typeof MEM.CLASS === 'string') ? MEM.CLASS : null;
  var COUNT = (MEM && typeof MEM.COUNT === 'number' && isFinite(MEM.COUNT)) ? MEM.COUNT : 0;
  if (PREVIOUS === null) return { CLASS: RAW, COUNT: 0, CHANGED: true };
  if (RAW === PREVIOUS) return { CLASS: PREVIOUS, COUNT: 0, CHANGED: false };
  if (COUNT + 1 < 2) return { CLASS: PREVIOUS, COUNT: COUNT + 1, CHANGED: false };
  return { CLASS: RAW, COUNT: 0, CHANGED: true };
}

var PANELPOSWEIGHT = Object.freeze({
  'stack': Object.freeze({ abovefold: -1, straddling: 0, belowfold: 1, passed: 0, unknown: 0 }),
  'split': Object.freeze({ abovefold: 0, straddling: 0, belowfold: 1, passed: 0, unknown: 0 }),
  'grid-2': Object.freeze({ abovefold: 1, straddling: 0, belowfold: -1, passed: 0, unknown: 0 }),
  'grid-3': Object.freeze({ abovefold: 1, straddling: 0, belowfold: -1, passed: 0, unknown: 0 }),
  'sidebar': Object.freeze({ abovefold: -1, straddling: 0, belowfold: 0, passed: 0, unknown: 0 })
});

function PANELPOSOF(MEASURE, MEMORY) {
  var M = (MEASURE && typeof MEASURE === 'object') ? MEASURE : {};
  var SP = PANELSPACING(M.SP);
  var VH = (typeof M.VH === 'number' && isFinite(M.VH)) ? M.VH : 0;
  var H = (typeof M.H === 'number' && isFinite(M.H)) ? M.H : 0;
  var PT = (typeof M.PT === 'number' && isFinite(M.PT)) ? M.PT : 0;
  if (VH <= 0) return 'unknown';
  var PB = (typeof M.PB === 'number' && isFinite(M.PB) && M.PB !== 0) ? M.PB : (PT + H);
  var VISIBLE = (PB > 0 && PT < VH);
  var RAW = 'unknown';
  if (VISIBLE) RAW = (PT >= -(H / 2)) ? 'abovefold' : 'straddling';
  else RAW = (PB <= 0) ? 'passed' : 'belowfold';
  var MEM = (MEMORY && MEMORY.POSITION) ? MEMORY.POSITION : null;
  var PREVIOUS = (MEM && typeof MEM.CLASS === 'string') ? MEM.CLASS : null;
  if (PREVIOUS !== null && PREVIOUS !== RAW) {
    var BOUNDARY = VISIBLE ? -(H / 2) : VH;
    if (PANELINBAND(PT, BOUNDARY, SP)) RAW = PREVIOUS;
  }
  return RAW;
}

function PANELPOS(NAME, CLASSES) {
  var POSITION = (CLASSES && typeof CLASSES.POSITION === 'string') ? CLASSES.POSITION : 'unknown';
  var TABLE = PANELPOSWEIGHT[NAME];
  if (!TABLE) return 0;
  var VALUE = TABLE[POSITION];
  return (typeof VALUE === 'number') ? VALUE : 0;
}

function PANELCLASSIFY(MEASURE, MEMORY) {
  var M = (MEASURE && typeof MEASURE === 'object') ? MEASURE : {};
  var SP = PANELSPACING(M.SP);
  var WIDTHMEM = MEMORY && MEMORY.WIDTH ? MEMORY.WIDTH : null;
  var HEIGHTMEM = MEMORY && MEMORY.HEIGHT ? MEMORY.HEIGHT : null;
  var WIDTHRAW = PANELBANDEDWIDTH(typeof M.W === 'number' ? M.W : 0, WIDTHMEM, SP);
  var HEIGHTRAW = PANELBANDEDHEIGHT(typeof M.H === 'number' ? M.H : 0, HEIGHTMEM, SP);
  var WIDTH = PANELSTEPCLASS(WIDTHRAW, WIDTHMEM, SP);
  var HEIGHT = PANELSTEPCLASS(HEIGHTRAW, HEIGHTMEM, SP);
  var N = (typeof M.N === 'number' && isFinite(M.N)) ? M.N : 0;
  var POSITION = PANELPOSOF(M, MEMORY);
  return {
    WIDTH: WIDTH.CLASS,
    HEIGHT: HEIGHT.CLASS,
    WIDTHMEMORY: { CLASS: WIDTH.CLASS, COUNT: WIDTH.COUNT },
    HEIGHTMEMORY: { CLASS: HEIGHT.CLASS, COUNT: HEIGHT.COUNT },
    CHANGED: (WIDTH.CHANGED === true || HEIGHT.CHANGED === true),
    POSITION: POSITION,
    POSITIONMEMORY: { CLASS: POSITION, COUNT: 0 },
    SIBLINGS: N === 0 ? 'empty' : (N <= 3 ? 'few' : 'many'),
    SPACING: SP,
    SPACINGFALLBACK: !(typeof M.SP === 'number' && isFinite(M.SP) && M.SP > 0)
  };
}

function PANELAREA(PANE) {
  var P = (PANE && typeof PANE === 'object') ? PANE : {};
  var IW = (typeof P.INTRINSICW === 'number' && isFinite(P.INTRINSICW)) ? P.INTRINSICW : 0;
  var IH = (typeof P.INTRINSICH === 'number' && isFinite(P.INTRINSICH)) ? P.INTRINSICH : 0;
  var MW = (typeof P.MINWIDTH === 'number' && isFinite(P.MINWIDTH)) ? P.MINWIDTH : 0;
  if (IW > 0 && IH > 0) return IW * IH;
  if (MW > 0 && IH > 0) return MW * IH;
  return 0;
}

function PANELKINDOF(PANE) {
  var P = (PANE && typeof PANE === 'object') ? PANE : {};
  var BUTTONS = (typeof P.BUTTONS === 'number' && isFinite(P.BUTTONS)) ? P.BUTTONS : 0;
  var IMAGES = (typeof P.IMAGES === 'number' && isFinite(P.IMAGES)) ? P.IMAGES : 0;
  var TEXT = (typeof P.TEXT === 'number' && isFinite(P.TEXT)) ? P.TEXT : 0;
  if (BUTTONS >= 1) return 'form';
  if (IMAGES >= 1 && TEXT < 40) return 'drawing';
  if (TEXT > 200) return 'tabular';
  return 'prose';
}

function PANELDOMINANTID(PANES) {
  var LIST = Array.isArray(PANES) ? PANES : [];
  var BEST = null;
  var BESTAREA = -1;
  var INDEX = 0;
  while (INDEX < LIST.length) {
    var AREA = PANELAREA(LIST[INDEX]);
    if (AREA > BESTAREA) {
      BESTAREA = AREA;
      BEST = LIST[INDEX];
    }
    INDEX = INDEX + 1;
  }
  return BEST ? String(BEST.ID) : null;
}

function PANELEDGE(PANES, ID) {
  var LIST = Array.isArray(PANES) ? PANES : [];
  if (LIST.length === 0 || typeof ID !== 'string') return 'other';
  if (String(LIST[0].ID) === ID) return 'first';
  if (String(LIST[LIST.length - 1].ID) === ID) return 'last';
  return 'other';
}

function PANELCONTENT(PANES) {
  var LIST = Array.isArray(PANES) ? PANES : [];
  var TOTAL = 0;
  var AREAS = { form: 0, drawing: 0, tabular: 0, prose: 0 };
  var MINW = 0;
  var MAXW = 0;
  var SCROLL = 0;
  var SPANSUM = 0;
  var TEXT = 0;
  var BUTTONS = 0;
  var IMAGES = 0;
  var INDEX = 0;
  while (INDEX < LIST.length) {
    var PANE = LIST[INDEX] || {};
    var AREA = PANELAREA(PANE);
    TOTAL = TOTAL + AREA;
    AREAS[PANELKINDOF(PANE)] = AREAS[PANELKINDOF(PANE)] + AREA;
    var MW = (typeof PANE.MINWIDTH === 'number' && isFinite(PANE.MINWIDTH)) ? PANE.MINWIDTH : 0;
    var IW = (typeof PANE.INTRINSICW === 'number' && isFinite(PANE.INTRINSICW)) ? PANE.INTRINSICW : 0;
    if (MW > MINW) MINW = MW;
    if (IW > MAXW) MAXW = IW;
    SCROLL = SCROLL + ((typeof PANE.SCROLL === 'number' && isFinite(PANE.SCROLL)) ? PANE.SCROLL : 0);
    SPANSUM = SPANSUM + ((typeof PANE.SPAN === 'number' && isFinite(PANE.SPAN) && PANE.SPAN > 0) ? Math.floor(PANE.SPAN) : 1);
    TEXT = TEXT + ((typeof PANE.TEXT === 'number' && isFinite(PANE.TEXT)) ? PANE.TEXT : 0);
    BUTTONS = BUTTONS + ((typeof PANE.BUTTONS === 'number' && isFinite(PANE.BUTTONS)) ? PANE.BUTTONS : 0);
    IMAGES = IMAGES + ((typeof PANE.IMAGES === 'number' && isFinite(PANE.IMAGES)) ? PANE.IMAGES : 0);
    INDEX = INDEX + 1;
  }
  var KIND = 'mixed';
  var NAMES = ['form', 'drawing', 'tabular', 'prose'];
  var SHARES = {};
  var NAMEINDEX = 0;
  while (NAMEINDEX < NAMES.length) {
    var NAME = NAMES[NAMEINDEX];
    SHARES[NAME] = TOTAL > 0 ? AREAS[NAME] / TOTAL : 0;
    if (TOTAL > 0 && 2 * AREAS[NAME] >= TOTAL) KIND = NAME;
    NAMEINDEX = NAMEINDEX + 1;
  }
  var DOMINANT = PANELDOMINANTID(LIST);
  var DOMINANTAREA = 0;
  var SECOND = 0;
  var SCAN = 0;
  while (SCAN < LIST.length) {
    var CANDAREA = PANELAREA(LIST[SCAN]);
    if (String(LIST[SCAN].ID) === DOMINANT) DOMINANTAREA = CANDAREA;
    SCAN = SCAN + 1;
  }
  SCAN = 0;
  while (SCAN < LIST.length) {
    var OTHERSMIN = (typeof LIST[SCAN].MINWIDTH === 'number' && isFinite(LIST[SCAN].MINWIDTH)) ? LIST[SCAN].MINWIDTH : 0;
    if (String(LIST[SCAN].ID) !== DOMINANT && OTHERSMIN > SECOND) SECOND = OTHERSMIN;
    SCAN = SCAN + 1;
  }
  return {
    KIND: KIND,
    SHARES: SHARES,
    DOMINANCE: TOTAL > 0 ? DOMINANTAREA / TOTAL : 0,
    DOMINANT: DOMINANT,
    EDGE: PANELEDGE(LIST, DOMINANT),
    NONDOMMIN: SECOND,
    MINW: MINW,
    MAXW: MAXW,
    COUNT: LIST.length,
    SCROLL: SCROLL,
    SPANSUM: SPANSUM,
    TEXT: TEXT,
    BUTTONS: BUTTONS,
    IMAGES: IMAGES
  };
}

function PANELGEOM(NAME, W, G, CONTENT) {
  var WIDTH = (typeof W === 'number' && isFinite(W)) ? W : 0;
  var GAP = (typeof G === 'number' && isFinite(G)) ? G : 0;
  var COLUMNS = PANELCOLUMNS[NAME] || 1;
  if (NAME === 'sidebar') {
    var CAP = Math.floor(WIDTH * 35 / 100);
    var SIDEMIN = (CONTENT && typeof CONTENT.NONDOMMIN === 'number') ? CONTENT.NONDOMMIN : 0;
    var NARROW = Math.min(CAP, SIDEMIN);
    return { COLS: 2, COLW: WIDTH - NARROW - GAP, NARROW: NARROW };
  }
  if (COLUMNS <= 1) return { COLS: 1, COLW: WIDTH, NARROW: null };
  return { COLS: COLUMNS, COLW: Math.floor((WIDTH - GAP * (COLUMNS - 1)) / COLUMNS), NARROW: null };
}

function PANELHARD(NAME, GEOM, CONTENT, LATCH) {
  if (LATCH && Object.prototype.hasOwnProperty.call(LATCH, NAME)) return LATCH[NAME];
  var MINW = (CONTENT && typeof CONTENT.MINW === 'number') ? CONTENT.MINW : 0;
  if (NAME === 'sidebar') {
    if (CONTENT.COUNT < 2) return { FEASIBLE: false, REASON: 'sidebar<two-panes' };
    if (CONTENT.EDGE !== 'first' && CONTENT.EDGE !== 'last') return { FEASIBLE: false, REASON: 'sidebar<dominant-not-edge' };
    if (GEOM.NARROW < CONTENT.NONDOMMIN) return { FEASIBLE: false, REASON: 'sidebar<narrow-below-minimum' };
  }
  if (GEOM.COLW < MINW) return { FEASIBLE: false, REASON: 'column-below-minimum' };
  return { FEASIBLE: true, REASON: null };
}

function PANELPRE(NAME, CLASSES, CONTENT) {
  var BASE = PANELBASES[NAME];
  var WIDTHCLASS = (CLASSES && CLASSES.WIDTH) ? CLASSES.WIDTH : 'medium';
  var SCORE = BASE[WIDTHCLASS];
  var CONTRIB = [['base/' + WIDTHCLASS, SCORE]];
  function add(LABEL, POINTS) {
    SCORE = SCORE + POINTS;
    CONTRIB.push([LABEL, POINTS]);
  }
  if (NAME === 'stack') {
    if (CONTENT.KIND === 'prose') add('prose', 2);
    if (CONTENT.KIND === 'form') add('form', 2);
    if (CONTENT.KIND === 'mixed') add('mixed', 1);
    if (CONTENT.SCROLL === 1) add('inline-scroll', 1);
  }
  if (NAME === 'split') {
    if (CONTENT.KIND === 'drawing') add('drawing', 3);
    if (CONTENT.COUNT <= 4) add('few-children', 2);
    if (CONTENT.KIND === 'mixed') add('mixed', 1);
  }
  if (NAME === 'grid-2') {
    if (CONTENT.KIND === 'tabular') add('tabular', 3);
    if (CONTENT.KIND === 'mixed') add('mixed', 3);
    if (CLASSES.SIBLINGS === 'many') add('many', 2);
    if (CONTENT.SCROLL > 1) add('block-scroll', -2);
  }
  if (NAME === 'grid-3') {
    if (CONTENT.KIND === 'tabular') add('tabular', 4);
    if (CONTENT.KIND === 'mixed') add('mixed', 2);
    if (CLASSES.SIBLINGS === 'many') add('many', 2);
    if (CONTENT.SCROLL > 1) add('block-scroll', -3);
  }
  if (NAME === 'sidebar') {
    if (CONTENT.DOMINANCE >= 0.6) add('dominant', 3);
    if (CONTENT.KIND === 'drawing') add('drawing', 1);
    if (CONTENT.KIND === 'mixed') add('mixed', -1);
    if (CLASSES.SIBLINGS === 'many') add('many', -2);
  }
  var POSPOINTS = PANELPOS(NAME, CLASSES);
  if (POSPOINTS !== 0) add('position/' + ((CLASSES && CLASSES.POSITION) ? CLASSES.POSITION : 'unknown'), POSPOINTS);
  return { SCORE: SCORE, CONTRIB: CONTRIB };
}

function PANELPOST(NAME, GEOM, CONTENT) {
  var SCORE = 0;
  var CONTRIB = [];
  var MINW = CONTENT.MINW;
  var MAXW = CONTENT.MAXW;
  var COLW = GEOM.COLW;
  if (MAXW > 0 && COLW >= MAXW) {
    SCORE = SCORE + 1;
    CONTRIB.push(['fits', 1]);
  } else if (MINW > 0) {
    if (COLW * 2 >= MINW * 3) {
      SCORE = SCORE - 1;
      CONTRIB.push(['tight-loose', -1]);
    } else if (COLW * 100 >= MINW * 115) {
      SCORE = SCORE - 2;
      CONTRIB.push(['tight', -2]);
    } else {
      SCORE = SCORE - 3;
      CONTRIB.push(['tight-hard', -3]);
    }
  }
  if (NAME === 'grid-2' || NAME === 'grid-3') {
    if (PANELRAGGED(CONTENT.SPANSUM, GEOM.COLS) === true) {
      SCORE = SCORE - 1;
      CONTRIB.push(['ragged', -1]);
    }
  }
  return { SCORE: SCORE, CONTRIB: CONTRIB };
}

function PANELRAGGED(SPANSUM, COLS) {
  if (typeof COLS !== 'number' || COLS <= 0) return false;
  if (typeof SPANSUM !== 'number' || SPANSUM <= 0) return false;
  return SPANSUM % COLS !== 0;
}

function PANELRANK(CONTENT, CLASSES, LATCH, W, G) {
  var OPTIONS = [];
  var INDEX = 0;
  while (INDEX < PANELORDER.length) {
    var NAME = PANELORDER[INDEX];
    var GEOM = PANELGEOM(NAME, W, G, CONTENT);
    var VERDICT = PANELHARD(NAME, GEOM, CONTENT, LATCH);
    var PRE = PANELPRE(NAME, CLASSES, CONTENT);
    var POST = PANELPOST(NAME, GEOM, CONTENT);
    var SCORE = PRE.SCORE + POST.SCORE;
    OPTIONS.push({
      NAME: NAME,
      SCORE: SCORE,
      COLS: GEOM.COLS,
      COLW: GEOM.COLW,
      NARROW: GEOM.NARROW,
      FEASIBLE: VERDICT.FEASIBLE,
      REASON: VERDICT.REASON,
      CONTRIB: PRE.CONTRIB.concat(POST.CONTRIB),
      ORDER: INDEX
    });
    INDEX = INDEX + 1;
  }
  var ANNOTATED = OPTIONS.map(function (ENTRY) {
    ENTRY.AVAILABLE = (ENTRY.FEASIBLE === true);
    ENTRY.TITLE = (PANELLABELS[ENTRY.NAME]) ? PANELLABELS[ENTRY.NAME].title : ENTRY.NAME;
    ENTRY.DESCRIPTION = (PANELLABELS[ENTRY.NAME]) ? PANELLABELS[ENTRY.NAME].description : '';
    return ENTRY;
  });
  var SORTED = PANELRANKS(ANNOTATED);
  var FEASIBLE = SORTED.filter(function (ENTRY) { return ENTRY.AVAILABLE === true; });
  return { OPTIONS: SORTED, FEASIBLE: FEASIBLE, AVAILABLE: FEASIBLE.length, WINNER: FEASIBLE.length > 0 ? FEASIBLE[0] : null };
}

function PANELPROJECTION(MEASURE) {
  var M = (MEASURE && typeof MEASURE === 'object') ? MEASURE : {};
  return {
    W: (typeof M.W === 'number') ? M.W : 0,
    H: (typeof M.H === 'number') ? M.H : 0,
    N: (typeof M.N === 'number') ? M.N : 0,
    SP: PANELSPACING(M.SP),
    MINW: (typeof M.MINW === 'number') ? M.MINW : 0,
    MAXW: (typeof M.MAXW === 'number') ? M.MAXW : 0
  };
}

function PANELSIGNATURE(MEASURE) {
  var P = PANELPROJECTION(MEASURE);
  return String(P.W) + '|' + String(P.H) + '|' + String(P.N) + '|' + String(P.SP) + '|' + String(P.MINW) + '|' + String(P.MAXW);
}

function PANELDECIDE(MEASURE, PANES, LATCH, MEMORY, W, G) {
  var CLASSES = PANELCLASSIFY(MEASURE, MEMORY);
  var CONTENT = PANELCONTENT(PANES);
  var WIDTH = (typeof W === 'number' && isFinite(W)) ? W : (typeof MEASURE.W === 'number' ? MEASURE.W : 0);
  var GAP = (typeof G === 'number' && isFinite(G)) ? G : CLASSES.SPACING;
  var RANKED = PANELRANK(CONTENT, CLASSES, LATCH, WIDTH, GAP);
  var MEASURED = !(MEASURE && MEASURE.MEASURED === false);
  return {
    REVISION: PANELREVISION,
    CLASSES: CLASSES,
    CONTENT: CONTENT,
    OPTIONS: RANKED.OPTIONS,
    FEASIBLE: RANKED.FEASIBLE,
    AVAILABLE: MEASURED ? RANKED.AVAILABLE : null,
    MEASURED: MEASURED,
    WINNER: RANKED.WINNER,
    SIGNATURE: PANELSIGNATURE(MEASURE),
    PROJECTION: PANELPROJECTION(MEASURE),
    WIDTH: WIDTH,
    GAP: GAP
  };
}
var REFLECTIVEREVISION = 'r1';

var REFLECTIVEBUDGET = 5;

var REFLECTIVEGENERATIONS = 2;

var REFLECTIVEDEADLINEMS = 600;

var REFLECTIVEHISTORYCAP = 8;

var REFLECTIVECAPS = Object.freeze({
  panel: Object.freeze(['insert', 'remove', 'removeByTag', 'relayout', 'setOptions', 'getOptions', 'setLayout', 'reflect', 'settle', 'describe']),
  pane: Object.freeze(['insert', 'remove', 'removeByTag', 'relayout', 'setOptions', 'getOptions', 'setLayout', 'reflect', 'settle', 'describe']),
  modalpanel: Object.freeze(['insert', 'remove', 'removeByTag', 'relayout', 'setOptions', 'getOptions', 'setLayout', 'reflect', 'settle', 'describe', 'open', 'close']),
  modal: Object.freeze(['remove', 'removeByTag', 'relayout', 'reflect', 'settle', 'describe']),
  animation: Object.freeze(['remove', 'removeByTag', 'relayout', 'reflect', 'settle', 'describe'])
});

function REFLECTIVEHAS(KIND, VERB) {
  var LIST = REFLECTIVECAPS[KIND];
  if (!LIST) return false;
  var INDEX = 0;
  while (INDEX < LIST.length) {
    if (LIST[INDEX] === VERB) return true;
    INDEX = INDEX + 1;
  }
  return false;
}

function REFLECTIVENOW() {
  return (typeof Date !== 'undefined' && typeof Date.now === 'function') ? Date.now() : 0;
}

function REFLECTIVELAST(OBJECT, ACTION) {
  OBJECT.lastresult = {
    action: ACTION,
    at: REFLECTIVENOW(),
    pending: true,
    ok: null,
    phase: OBJECT.phase,
    revision: OBJECT.revision
  };
  return OBJECT.lastresult;
}

function REFLECTIVEFINISH(OBJECT, REPLY, ACTION) {
  var ANSWER = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  OBJECT.lastresult = {
    action: ACTION,
    at: REFLECTIVENOW(),
    pending: false,
    ok: (ANSWER.ERROR === undefined),
    phase: OBJECT.phase,
    revision: OBJECT.revision
  };
  if (ANSWER.ERROR !== undefined) OBJECT.lastresult.error = String(ANSWER.ERROR);
  if (ANSWER.DESTROYED !== undefined) OBJECT.lastresult.destroyed = ANSWER.DESTROYED;
  if (ANSWER.CHANGED !== undefined) OBJECT.lastresult.changed = ANSWER.CHANGED;
  return ANSWER;
}

function REFLECTIVEAPPLY(OBJECT, REPLY) {
  var R = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  if (R.PHASE !== undefined) OBJECT.phase = R.PHASE;
  if (R.LAYOUT !== undefined && R.LAYOUT !== null) OBJECT.layout = R.LAYOUT;
  if (Array.isArray(R.OPTIONS)) OBJECT.options = R.OPTIONS;
  if (R.CONTENT !== undefined && R.CONTENT !== null) OBJECT.content = R.CONTENT;
  if (R.CONTEXT !== undefined && R.CONTEXT !== null) OBJECT.context = R.CONTEXT;
  if (R.SETTLE !== undefined && R.SETTLE !== null) OBJECT.settle = R.SETTLE;
  if (R.PARTS !== undefined && R.PARTS !== null) OBJECT.parts = R.PARTS;
  if (Array.isArray(R.CHILDREN)) OBJECT.parts.children = R.CHILDREN;
  if (R.REVISION !== undefined) OBJECT.revision = R.REVISION;
  else if (R.OK === true) OBJECT.revision = OBJECT.revision + 1;
  return OBJECT;
}

function REFLECTIVESEND(OBJECT, ACTION, PAYLOAD) {
  REFLECTIVELAST(OBJECT, ACTION);
  var BODY = { ACTION: ACTION, ID: OBJECT.id, KIND: OBJECT.kind };
  if (PAYLOAD) {
    Object.keys(PAYLOAD).forEach(function (KEY) { BODY[KEY] = PAYLOAD[KEY]; });
  }
  return OBJECT.send(BODY).then(function (REPLY) {
    var ANSWER = REFLECTIVEFINISH(OBJECT, REPLY, ACTION);
    if (ANSWER.ERROR === undefined) REFLECTIVEAPPLY(OBJECT, ANSWER);
    return ANSWER;
  });
}

function REFLECTIVEHISTORY(OBJECT, ENTRY) {
  if (!Array.isArray(OBJECT.settle.history)) OBJECT.settle.history = [];
  OBJECT.settle.history.push(ENTRY);
  if (OBJECT.settle.history.length > REFLECTIVEHISTORYCAP) {
    OBJECT.settle.history = OBJECT.settle.history.slice(OBJECT.settle.history.length - REFLECTIVEHISTORYCAP);
  }
  return OBJECT.settle.history;
}

function REFLECTIVEKEY(DECISION) {
  var CLASSES = DECISION.CLASSES || {};
  var FEASIBLE = DECISION.FEASIBLE || [];
  var NAMES = FEASIBLE.map(function (ENTRY) { return ENTRY.NAME; });
  NAMES.sort();
  return [
    String(CLASSES.WIDTH), String(CLASSES.HEIGHT), String(CLASSES.SIBLINGS),
    NAMES.join('+'),
    DECISION.WINNER ? DECISION.WINNER.NAME : 'none'
  ].join('|');
}

function REFLECTIVESEEN(SEEN, KEY) {
  var INDEX = 0;
  while (INDEX < SEEN.length) {
    if (SEEN[INDEX] === KEY) return true;
    INDEX = INDEX + 1;
  }
  return false;
}

function REFLECTIVESTATE(OBJECT) {
  var SETTLE = {
    rounds: 0,
    generations: 1,
    converged: false,
    reason: null,
    signature: null,
    available: null,
    history: []
  };
  OBJECT.settle = SETTLE;
  if (!OBJECT.latch) OBJECT.latch = {};
  OBJECT.phase = 'settling';
  return SETTLE;
}

function REFLECTIVEDEADLINE() {
  var WAIT = 25000;
  if (typeof mailboxresolve === 'function') {
    try { WAIT = mailboxresolve('mailboxwaittimeout'); } catch (E) { WAIT = 25000; }
  }
  var LIMIT = REFLECTIVEDEADLINEMS;
  if ((WAIT - 250) < LIMIT) LIMIT = WAIT - 250;
  return LIMIT < 0 ? 0 : LIMIT;
}

function REFLECTIVEWINNER(REPLY) {
  var LAYOUT = (REPLY && REPLY.LAYOUT) ? REPLY.LAYOUT : null;
  if (!LAYOUT || typeof LAYOUT.name !== 'string') return null;
  return { NAME: LAYOUT.name, SCORE: LAYOUT.score, COLW: LAYOUT.columnwidth, FEASIBLE: true };
}

function REFLECTIVELATCH(OBJECT, REPLY, LATCH) {
  var STORE = (LATCH && typeof LATCH === 'object') ? LATCH : ((OBJECT && OBJECT.latch) ? OBJECT.latch : {});
  var LIST = (REPLY && Array.isArray(REPLY.OPTIONS)) ? REPLY.OPTIONS : [];
  LIST.forEach(function (ENTRY) {
    if (!Object.prototype.hasOwnProperty.call(STORE, ENTRY.NAME)) {
      STORE[ENTRY.NAME] = { FEASIBLE: ENTRY.FEASIBLE, REASON: ENTRY.REASON };
    }
  });
  if (OBJECT) OBJECT.latch = STORE;
  return STORE;
}

function REFLECTIVEPINNED(REPLY) {
  var LAYOUT = (REPLY && REPLY.LAYOUT) ? REPLY.LAYOUT : null;
  return !!(LAYOUT && LAYOUT.pinned === true);
}

function REFLECTIVECONVERGE(OBJECT, OPTIONS) {
  var OPT = (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {};
  var SETTLE = REFLECTIVESTATE(OBJECT);
  var BUDGET = (typeof OPT.BUDGET === 'number' && OPT.BUDGET > 0) ? OPT.BUDGET : REFLECTIVEBUDGET;
  var GENERATIONS = (typeof OPT.GENERATIONS === 'number' && OPT.GENERATIONS > 0) ? OPT.GENERATIONS : REFLECTIVEGENERATIONS;
  var DEADLINE = (typeof OPT.DEADLINE === 'number' && OPT.DEADLINE > 0) ? OPT.DEADLINE : REFLECTIVEDEADLINE();
  var STARTED = REFLECTIVENOW();
  var LATCH = {};
  var SEEN = [];
  var ROUNDS = 0;
  var PREVIOUS = null;
  var PREVIOUSNAME = null;
  var APPLIEDNAME = null;
  var PINNEDNAME = null;
  var AVAILABLE = null;

  function record(NAME, COLW, SCORE, REASON) {
    REFLECTIVEHISTORY(OBJECT, {
      round: ROUNDS,
      generation: SETTLE.generations,
      name: NAME,
      column: COLW,
      score: SCORE,
      reason: REASON
    });
  }

  function stop(REASON) {
    SETTLE.converged = (REASON === 'CONVERGED' || REASON === 'UNPINNED');
    SETTLE.reason = REASON;
    SETTLE.available = AVAILABLE;
    OBJECT.phase = (OBJECT.phase === 'gone') ? 'gone' : 'live';
    OBJECT.settle = SETTLE;
    return SETTLE;
  }

  function expired() {
    return (REFLECTIVENOW() - STARTED) > DEADLINE;
  }

  function judge(MEASURED, WINNER, NAME) {
    var SIGNATURE = MEASURED.SIGNATURE;
    if (MEASURED.ERROR !== undefined) return 'ERROR';
    if (!WINNER) return 'INFEASIBLE';
    if (PINNEDNAME !== null && WINNER.NAME !== PINNEDNAME) return 'UNPINNED';
    if (MEASURED.APPLIEDFEASIBLE === false && LATCH[WINNER.NAME] && LATCH[WINNER.NAME].FEASIBLE === true) return 'GUARDHELD';
    if (REFLECTIVESEEN(SEEN, NAME)) return 'CYCLE';
    if (expired()) return 'EXHAUSTED:deadline';
    if (ROUNDS >= BUDGET) return 'EXHAUSTED:round-budget';
    if (PREVIOUS !== null && SIGNATURE === PREVIOUS && WINNER.NAME === PREVIOUSNAME) return 'CONVERGED';
    return null;
  }

  function apply(NAME, FALLBACK) {
    var BODY = { NAME: NAME };
    if (FALLBACK === true) BODY.FORCE = true;
    return REFLECTIVESEND(OBJECT, 'LAYOUT', BODY);
  }

  function advance(MEASURED) {
    var WINNER = REFLECTIVEWINNER(MEASURED);
    ROUNDS = ROUNDS + 1;
    SETTLE.rounds = ROUNDS;
    if (MEASURED.SIGNATURE !== undefined) SETTLE.signature = MEASURED.SIGNATURE;
    if (MEASURED.AVAILABLE !== undefined) AVAILABLE = MEASURED.AVAILABLE;
    REFLECTIVELATCH(OBJECT, MEASURED, LATCH);
    if (!WINNER) {
      record('stack', 0, 0, 'INFEASIBLE');
      return apply('stack', true).then(function () { return stop('INFEASIBLE'); });
    }
    record(WINNER.NAME, WINNER.COLW, WINNER.SCORE, (WINNER.NAME === APPLIEDNAME && MEASURED.APPLIED === false) ? 'confirmed' : 'ranked');
    var KEY = REFLECTIVEKEY({ CLASSES: MEASURED.CONTEXT || {}, FEASIBLE: (MEASURED.OPTIONS || []).filter(function (E) { return E.FEASIBLE === true; }), WINNER: WINNER });
    var VERDICT = judge(MEASURED, WINNER, KEY);
    if (VERDICT !== null) {
      if (VERDICT === 'GUARDHELD' && SETTLE.generations < GENERATIONS) {
        SETTLE.generations = SETTLE.generations + 1;
        LATCH = {};
        SEEN = [];
        ROUNDS = 0;
        PREVIOUS = null;
        PREVIOUSNAME = null;
        return step();
      }
      return Promise.resolve(stop(VERDICT));
    }
    SEEN.push(KEY);
    PREVIOUS = MEASURED.SIGNATURE;
    PREVIOUSNAME = WINNER.NAME;
    if (APPLIEDNAME !== WINNER.NAME) {
      return apply(WINNER.NAME, false).then(function (APPLIED) {
        if (APPLIED.ERROR !== undefined) return stop('ERROR');
        APPLIEDNAME = WINNER.NAME;
        return step();
      });
    }
    return REFLECTIVESEND(OBJECT, 'MEASURE', { RESERVE: true }).then(function (CONFIRMED) {
      if (CONFIRMED.ERROR !== undefined) return stop('ERROR');
      return advance(CONFIRMED);
    });
  }

  function step() {
    if (OBJECT.phase === 'gone') return Promise.resolve(stop('GONE'));
    if (expired()) return Promise.resolve(stop('EXHAUSTED:deadline'));
    return REFLECTIVESEND(OBJECT, 'MEASURE', { RESERVE: true }).then(function (MEASURED) {
      if (MEASURED.ERROR !== undefined) return stop('ERROR');
      var WINNER = REFLECTIVEWINNER(MEASURED);
      if (MEASURED.AVAILABLE !== undefined) AVAILABLE = MEASURED.AVAILABLE;
      REFLECTIVELATCH(OBJECT, MEASURED, LATCH);
      if (!WINNER) {
        ROUNDS = ROUNDS + 1;
        SETTLE.rounds = ROUNDS;
        record('stack', 0, 0, 'INFEASIBLE');
        return apply('stack', true).then(function () { return stop('INFEASIBLE'); });
      }
      if (PINNEDNAME === null && REFLECTIVEPINNED(MEASURED)) PINNEDNAME = WINNER.NAME;
      APPLIEDNAME = WINNER.NAME;
      return apply(WINNER.NAME, false).then(function (APPLIED) {
        if (APPLIED.ERROR !== undefined) return stop('ERROR');
        return advance(APPLIED);
      });
    });
  }

  return step();
}

function REFLECTIVEDESCRIBE(OBJECT) {
  var LAYOUT = OBJECT.layout || null;
  var CONTENT = OBJECT.content || null;
  var CONTEXT = OBJECT.context || null;
  var SETTLE = OBJECT.settle || null;
  return {
    id: OBJECT.id,
    kind: OBJECT.kind,
    objectrevision: REFLECTIVEREVISION,
    revision: OBJECT.revision,
    phase: OBJECT.phase,
    parts: OBJECT.parts ? {
      host: OBJECT.parts.host,
      panel: OBJECT.parts.panel,
      children: Array.isArray(OBJECT.parts.children) ? OBJECT.parts.children.slice() : []
    } : null,
    layout: LAYOUT,
    options: Array.isArray(OBJECT.options) ? OBJECT.options.slice() : [],
    content: CONTENT,
    context: CONTEXT,
    settle: SETTLE,
    latch: OBJECT.latch || {},
    lastresult: OBJECT.lastresult || null,
    heuristicrevision: (LAYOUT && LAYOUT.heuristicrevision) ? LAYOUT.heuristicrevision : null
  };
}

function REFLECTIVEOBJECT(KIND, ID, SEND, SEED) {
  var OBJECT = {
    id: String(ID),
    kind: KIND,
    parts: { host: null, panel: null, children: [] },
    layout: null,
    options: [],
    content: null,
    context: null,
    settle: null,
    latch: {},
    phase: 'idle',
    revision: 0,
    lastresult: null,
    send: SEND
  };
  if (SEED && typeof SEED === 'object') {
    Object.keys(SEED).forEach(function (KEY) { OBJECT[KEY] = SEED[KEY]; });
  }
  if (REFLECTIVEHAS(KIND, 'insert')) {
    OBJECT.insert = function (ENTRY, OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var BODY = { ENTRY: (ENTRY && typeof ENTRY === 'object' && ENTRY.id) ? ENTRY.id : ENTRY };
      if (KIND === 'pane' || (OPTIONS && OPTIONS.replace === true)) BODY.REPLACE = true;
      if (OPTIONS && OPTIONS.position !== undefined) BODY.POSITION = OPTIONS.position;
      if (OPTIONS && OPTIONS.sibling !== undefined) BODY.SIBLINGID = OPTIONS.sibling;
      if (OPTIONS && OPTIONS.span !== undefined) BODY.SPAN = OPTIONS.span;
      return REFLECTIVESEND(OBJECT, 'INSERT', BODY);
    };
  }
  if (REFLECTIVEHAS(KIND, 'remove')) {
    OBJECT.remove = function (TARGET) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var WANTED = (TARGET && typeof TARGET === 'object' && TARGET.id) ? TARGET.id : TARGET;
      return REFLECTIVESEND(OBJECT, 'REMOVE', { TARGET: (WANTED === undefined ? OBJECT.id : WANTED) });
    };
  }
  if (REFLECTIVEHAS(KIND, 'removeByTag')) {
    OBJECT.removeByTag = function (TAG, OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      return REFLECTIVESEND(OBJECT, 'REMOVETAG', {
        TAG: String(TAG),
        FORCE: (OPTIONS && OPTIONS.force === true)
      });
    };
  }
  if (REFLECTIVEHAS(KIND, 'relayout')) {
    OBJECT.relayout = function (OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var OPT = (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {};
      return REFLECTIVECONVERGE(OBJECT, OPT);
    };
  }
  if (REFLECTIVEHAS(KIND, 'setLayout')) {
    OBJECT.setLayout = function (NAME, OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var BODY = { NAME: String(NAME) };
      if (OPTIONS && OPTIONS.force === true) BODY.FORCE = true;
      return REFLECTIVESEND(OBJECT, 'LAYOUT', BODY);
    };
  }
  if (REFLECTIVEHAS(KIND, 'setOptions')) {
    OBJECT.setOptions = function (PATCH) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var BODY = {};
      if (PATCH && typeof PATCH === 'object') {
        Object.keys(PATCH).forEach(function (KEY) { BODY[KEY] = PATCH[KEY]; });
      }
      return REFLECTIVESEND(OBJECT, 'OPTIONS', BODY);
    };
  }
  if (REFLECTIVEHAS(KIND, 'getOptions')) {
    OBJECT.getOptions = function (FLAGS) {
      if (FLAGS && FLAGS.refresh === true) {
        return REFLECTIVESEND(OBJECT, 'MEASURE', { RESERVE: true }).then(function (MEASURED) {
          if (MEASURED.ERROR !== undefined) return [];
          if (Array.isArray(MEASURED.OPTIONS)) OBJECT.options = MEASURED.OPTIONS;
          return OBJECT.options;
        });
      }
      return OBJECT.options;
    };
  }
  if (REFLECTIVEHAS(KIND, 'reflect')) {
    OBJECT.reflect = function (FLAGS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      return REFLECTIVESEND(OBJECT, 'MEASURE', { RESERVE: (FLAGS && FLAGS.reserve === false) ? false : true }).then(function (REPLY) {
        if (OBJECT.layout && REPLY && REPLY.AVAILABLE !== undefined) OBJECT.layout.available = REPLY.AVAILABLE;
        return REPLY;
      });
    };
  }
  if (REFLECTIVEHAS(KIND, 'settle')) {
    OBJECT.settle = null;
    OBJECT.settleNow = function (OPTIONS) { return REFLECTIVECONVERGE(OBJECT, OPTIONS); };
  }
  if (REFLECTIVEHAS(KIND, 'open')) {
    OBJECT.open = function (OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      return REFLECTIVESEND(OBJECT, 'OPEN', (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {});
    };
    OBJECT.close = function (OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      return REFLECTIVESEND(OBJECT, 'CLOSE', (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {});
    };
  }
  if (REFLECTIVEHAS(KIND, 'describe')) {
    OBJECT.describe = function () { return REFLECTIVEDESCRIBE(OBJECT); };
  }
  return OBJECT;
}
var MOTIONKINDS = Object.freeze({
  ROLL: 'roll',
  SPIN: 'spin',
  TRANSLATE: 'translate',
  DASH: 'dash',
  PULSE: 'pulse',
  FADE: 'fade',
  COLOUR: 'colour',
  FRAMES: 'frames'
});

var MOTIONCMDS = Object.freeze({
  ROTATE: 'ROTATE',
  TRANSLATE: 'TRANSLATE',
  OPACITY: 'OPACITY',
  DASH: 'DASH',
  FILL: 'FILL',
  FRAMES: 'FRAMES'
});

var MOTIONCLOCKS = Object.freeze({
  ELAPSED: 'elapsed',
  TIME: 'time',
  DATE: 'date'
});

var MOTIONEASINGS = Object.freeze({
  LINEAR: 'linear',
  EASEOUT: 'ease-out',
  EASEINOUT: 'ease-in-out'
});

var MOTIONDEFAULTS = Object.freeze({
  DURATION: 1600,
  CADENCE: 16,
  DISTANCE: 96,
  OPACITY: '0.55',
  EASING: 'ease-out',
  LOOP: true,
  DWELL: 240
});

var MOTIONNATIVE = Object.freeze({
  pulse: true,
  colour: true,
  frames: true
});

var MOTIONCOMMANDSPEC = Object.freeze({
  ROTATE: Object.freeze({ fields: Object.freeze(['degrees']), interpolable: true, accumulable: true, attribute: 'transform' }),
  TRANSLATE: Object.freeze({ fields: Object.freeze(['x', 'y']), interpolable: true, accumulable: true, attribute: 'transform' }),
  OPACITY: Object.freeze({ fields: Object.freeze(['value']), interpolable: true, accumulable: true, attribute: 'opacity' }),
  DASH: Object.freeze({ fields: Object.freeze(['offset']), interpolable: true, accumulable: true, attribute: 'stroke-dashoffset' }),
  FILL: Object.freeze({ fields: Object.freeze(['value']), interpolable: false, accumulable: false, attribute: 'fill' }),
  FRAMES: Object.freeze({ fields: Object.freeze(['svgs']), interpolable: false, accumulable: true, attribute: 'children' })
});

var MOTIONDAYMILLIS = 86400000;

var MOTIONKINDVALUES = Object.freeze((function () {
  var OUT = {};
  Object.keys(MOTIONKINDS).forEach(function (K) { OUT[MOTIONKINDS[K]] = MOTIONKINDS[K]; });
  return OUT;
})());

var MOTIONCMDVALUES = Object.freeze((function () {
  var OUT = {};
  Object.keys(MOTIONCMDS).forEach(function (K) { OUT[MOTIONCMDS[K]] = MOTIONCMDS[K]; });
  return OUT;
})());

var MOTIONCLOCKVALUES = Object.freeze((function () {
  var OUT = {};
  Object.keys(MOTIONCLOCKS).forEach(function (K) { OUT[MOTIONCLOCKS[K]] = MOTIONCLOCKS[K]; });
  return OUT;
})());

var MOTIONEASINGVALUES = Object.freeze((function () {
  var OUT = {};
  Object.keys(MOTIONEASINGS).forEach(function (K) { OUT[MOTIONEASINGS[K]] = MOTIONEASINGS[K]; });
  return OUT;
})());

var MOTIONUNITVALUES = Object.freeze((function () {
  var OUT = {};
  ['', 'px', 'em', 'rem', '%', 's', 'ms', 'deg', 'rad'].forEach(function (U) { OUT[U] = U; });
  return OUT;
})());


var MOTIONEASERFUNCTIONS = Object.freeze((function () {
  var OUT = {};
  OUT[MOTIONEASINGS.LINEAR] = function (PHASE) { return PHASE; };
  OUT[MOTIONEASINGS.EASEOUT] = function (PHASE) { return 1 - Math.pow(1 - PHASE, 3); };
  OUT[MOTIONEASINGS.EASEINOUT] = function (PHASE) {
    if (PHASE < 0.5) return 4 * PHASE * PHASE * PHASE;
    return 1 - Math.pow(-2 * PHASE + 2, 3) / 2;
  };
  return OUT;
})());

(function MOTIONCOMMANDSPECFIELDSCHECK() {
  var ALLOWED = ['degrees', 'x', 'y', 'value', 'offset', 'svgs'];
  Object.keys(MOTIONCOMMANDSPEC).forEach(function (CMD) {
    var SPEC = MOTIONCOMMANDSPEC[CMD];
    if (!SPEC || !Array.isArray(SPEC.fields)) throw new Error('[motion] command spec ' + CMD + ' has no fields list');
    SPEC.fields.forEach(function (F) {
      if (ALLOWED.indexOf(F) === -1) throw new Error('[motion] command spec ' + CMD + ' declares unknown field ' + F);
    });
  });
})();

function MOTIONPARSEFAIL(reason, path, expected, received) {
  return { ok: false, value: null, error: { reason: reason, path: path, expected: expected, received: received } };
}

function PARSEMOTIONNUMBER(SOURCE) {
  if (typeof SOURCE === 'number') {
    if (!isFinite(SOURCE)) return MOTIONPARSEFAIL('KIND', 'value', 'finite number', String(SOURCE));
    return { ok: true, value: { value: SOURCE, unit: '' }, error: null };
  }
  if (typeof SOURCE !== 'string' || SOURCE.length === 0) {
    return MOTIONPARSEFAIL('KIND', 'value', 'number or number+unit string', SOURCE === null ? 'null' : typeof SOURCE);
  }
  var INDEX = 0;
  var SIGN = 1;
  var DIGITS = 0;
  var DOTS = 0;
  var TEXT = '';
  if (SOURCE.charAt(0) === '-' || SOURCE.charAt(0) === '+') {
    if (SOURCE.charAt(0) === '-') SIGN = -1;
    INDEX = 1;
  }
  while (INDEX < SOURCE.length) {
    var CH = SOURCE.charAt(INDEX);
    if (CH >= '0' && CH <= '9') {
      TEXT = TEXT + CH;
      DIGITS = DIGITS + 1;
      INDEX = INDEX + 1;
    } else if (CH === '.' && DOTS === 0) {
      TEXT = TEXT + CH;
      DOTS = 1;
      INDEX = INDEX + 1;
    } else {
      break;
    }
  }
  if (DIGITS === 0) return MOTIONPARSEFAIL('KIND', 'value', 'number', SOURCE);
  var PARSED = parseFloat(TEXT);
  if (isNaN(PARSED) === true) return MOTIONPARSEFAIL('KIND', 'value', 'number', SOURCE);
  return { ok: true, value: { value: SIGN * PARSED, unit: SOURCE.slice(INDEX) }, error: null };
}

function MOTIONKIND(NAME) {
  if (typeof NAME !== 'string') return null;
  return Object.prototype.hasOwnProperty.call(MOTIONKINDVALUES, NAME) ? MOTIONKINDVALUES[NAME] : null;
}

function MOTIONCOMMAND(NAME) {
  if (typeof NAME !== 'string') return null;
  return Object.prototype.hasOwnProperty.call(MOTIONCOMMANDSPEC, NAME) ? NAME : null;
}

function MOTIONROUTABLE(NAME) {
  var CMD = MOTIONCOMMAND(NAME);
  return CMD === null ? false : MOTIONCOMMANDSPEC[CMD].interpolable;
}

function MOTIONACCUMULABLE(NAME) {
  var CMD = MOTIONCOMMAND(NAME);
  return CMD === null ? false : MOTIONCOMMANDSPEC[CMD].accumulable;
}

function MOTIONMOD(VALUE, BASE) {
  if (typeof VALUE !== 'number' || typeof BASE !== 'number' || BASE === 0) return 0;
  var REST = VALUE % BASE;
  return REST < 0 ? REST + BASE : REST;
}

function MOTIONCLAMP(VALUE, LOW, HIGH) {
  if (VALUE < LOW) return LOW;
  if (VALUE > HIGH) return HIGH;
  return VALUE;
}

function MOTIONNUMBER(VALUE) {
  var PARSED = PARSEMOTIONNUMBER(VALUE);
  if (PARSED.ok !== true) return null;
  return { VALUE: PARSED.value.value, UNIT: PARSED.value.unit };
}

function MOTIONFORMAT(VALUE, UNIT) {
  var ROUNDED = Math.round(VALUE * 1000) / 1000;
  var TEXT = String(ROUNDED);
  if (typeof UNIT !== 'string' || UNIT.length === 0) return ROUNDED;
  return TEXT + UNIT;
}

function ANIMATIONEASE(NAME, K) {
  var PHASE = MOTIONCLAMP(typeof K === 'number' ? K : 0, 0, 1);
  if (Object.prototype.hasOwnProperty.call(MOTIONEASERFUNCTIONS, NAME) !== true) return null;
  return MOTIONEASERFUNCTIONS[NAME](PHASE);
}

function ANIMATIONLERP(FROM, TO, K) {
  var PHASE = MOTIONCLAMP(typeof K === 'number' ? K : 0, 0, 1);
  var LOW = MOTIONNUMBER(FROM);
  var HIGH = MOTIONNUMBER(TO);
  if (LOW === null || HIGH === null || LOW.UNIT !== HIGH.UNIT) {
    return PHASE >= 0.5 ? TO : FROM;
  }
  return MOTIONFORMAT(LOW.VALUE + (HIGH.VALUE - LOW.VALUE) * PHASE, HIGH.UNIT);
}

function ANIMATIONPHASE(ELAPSED, DURATION, LOOP) {
  if (typeof ELAPSED !== 'number' || isFinite(ELAPSED) === false) return 0;
  if (typeof DURATION !== 'number' || DURATION <= 0) return 1;
  var RAW = ELAPSED / DURATION;
  if (LOOP === true) return MOTIONMOD(RAW, 1);
  return MOTIONCLAMP(RAW, 0, 1);
}

function MOTIONSTEP(BASE, DELTA, ELAPSED, EVERY) {
  if (typeof EVERY !== 'number' || EVERY <= 0) return BASE;
  var STEPS = Math.floor(ELAPSED / EVERY);
  return BASE + DELTA * STEPS;
}

function MOTIONFRAMEINDEX(OFFSET, ELAPSED, EVERY, COUNT, LOOP) {
  if (typeof COUNT !== 'number' || COUNT < 1) return 0;
  var START = (typeof OFFSET === 'number' && OFFSET >= 0) ? Math.floor(OFFSET) % COUNT : 0;
  if (typeof ELAPSED !== 'number' || ELAPSED <= 0) return START;
  if (typeof EVERY !== 'number' || EVERY <= 0) return START;
  var STEPS = Math.floor(ELAPSED / EVERY);
  var INDEX = START + STEPS;
  if (LOOP === true) return MOTIONMOD(INDEX, COUNT);
  return MOTIONCLAMP(INDEX, 0, COUNT - 1);
}

function MOTIONCLOCKREAD(CLOCK, NOW, STARTEDAT) {
  if (typeof NOW !== 'number' || isFinite(NOW) === false) return 0;
  if (CLOCK === MOTIONCLOCKS.TIME) return MOTIONMOD(NOW, MOTIONDAYMILLIS);
  if (CLOCK === MOTIONCLOCKS.DATE) return NOW;
  var START = (typeof STARTEDAT === 'number') ? STARTEDAT : NOW;
  return NOW - START;
}

function ASTROUTE(CMD, EASING) {
  var NAME = (typeof EASING === 'string' && EASING.length > 0) ? EASING : MOTIONEASINGS.LINEAR;
  return Object.freeze({ cmd: CMD, easing: NAME });
}

function ASTCMD(CMD, TARGET, FIELDS, EVERY) {
  var NORMAL = {};
  var SOURCE = (FIELDS && typeof FIELDS === 'object') ? FIELDS : {};
  Object.keys(SOURCE).forEach(function (KEY) { NORMAL[KEY] = SOURCE[KEY]; });
  return Object.freeze({
    cmd: CMD,
    target: TARGET,
    fields: Object.freeze(NORMAL),
    every: (typeof EVERY === 'number' && EVERY > 0) ? EVERY : null
  });
}

function ASTSTATE(AT, POSE, ROUTES) {
  return Object.freeze({
    at: AT,
    pose: Object.freeze(Array.isArray(POSE) ? POSE.slice() : []),
    routes: Object.freeze(Array.isArray(ROUTES) ? ROUTES.slice() : [])
  });
}

function ASTSTART(AT, AFTER, WHEN, ONCE) {
  return Object.freeze({
    at: (typeof AT === 'number') ? AT : null,
    after: (typeof AFTER === 'number') ? AFTER : null,
    when: (WHEN && typeof WHEN === 'object') ? WHEN : null,
    once: ONCE === true
  });
}

function ASTTIMELINE(CLOCK, DURATION, LOOP, START, STATES) {
  var NAME = (typeof CLOCK === 'string' && CLOCK.length > 0) ? CLOCK : MOTIONCLOCKS.ELAPSED;
  return Object.freeze({
    clock: NAME,
    duration: (typeof DURATION === 'number' && DURATION > 0) ? DURATION : MOTIONDEFAULTS.DURATION,
    loop: LOOP !== false,
    start: START || null,
    states: Object.freeze(Array.isArray(STATES) ? STATES.slice() : []),
    source: 'motion'
  });
}

function MOTIONDESUGAR(KINDNAME, PROPS) {
  var NAME = MOTIONKIND(KINDNAME);
  if (NAME === null) return null;
  if (MOTIONNATIVE[NAME] === true) return null;
  var SOURCE = (PROPS && typeof PROPS === 'object') ? PROPS : {};
  var DURATION = (typeof SOURCE.duration === 'number' && SOURCE.duration > 0)
    ? SOURCE.duration : MOTIONDEFAULTS.DURATION;
  var LOOP = SOURCE.loop !== false;
  var ORIGIN = (typeof SOURCE.origin === 'string' && SOURCE.origin.length > 0) ? SOURCE.origin : '50 50';
  var DISTANCE = (typeof SOURCE.distance === 'number') ? SOURCE.distance : MOTIONDEFAULTS.DISTANCE;
  var RADIUS = (typeof SOURCE.radius === 'number' && SOURCE.radius > 0) ? SOURCE.radius : null;
  var FIRST = [];
  var LAST = [];
  if (NAME === MOTIONKINDS.SPIN) {
    FIRST.push(ASTCMD(MOTIONCMDS.ROTATE, ORIGIN, { degrees: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.ROTATE, ORIGIN, { degrees: 360 }, null));
  }
  if (NAME === MOTIONKINDS.TRANSLATE) {
    FIRST.push(ASTCMD(MOTIONCMDS.TRANSLATE, ORIGIN, { x: 0, y: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.TRANSLATE, ORIGIN, { x: DISTANCE, y: 0 }, null));
  }
  if (NAME === MOTIONKINDS.ROLL) {
    var CIRCUMFERENCE = (RADIUS === null) ? 0 : 2 * Math.PI * RADIUS;
    var DEGREES = CIRCUMFERENCE > 0 ? 360 * DISTANCE / CIRCUMFERENCE : 360;
    FIRST.push(ASTCMD(MOTIONCMDS.TRANSLATE, ORIGIN, { x: 0, y: 0 }, null));
    FIRST.push(ASTCMD(MOTIONCMDS.ROTATE, ORIGIN, { degrees: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.TRANSLATE, ORIGIN, { x: DISTANCE, y: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.ROTATE, ORIGIN, { degrees: DEGREES }, null));
  }
  if (NAME === MOTIONKINDS.DASH) {
    var LENGTH = (RADIUS === null) ? 0 : 2 * Math.PI * RADIUS;
    FIRST.push(ASTCMD(MOTIONCMDS.DASH, ORIGIN, { offset: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.DASH, ORIGIN, { offset: -LENGTH }, null));
  }
  if (NAME === MOTIONKINDS.FADE) {
    FIRST.push(ASTCMD(MOTIONCMDS.OPACITY, ORIGIN, { value: 1 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.OPACITY, ORIGIN, { value: 0 }, null));
  }
  var ROUTES = [];
  var ROUTABLE = Object.keys(MOTIONCMDS).filter(function (KEY) { return MOTIONROUTABLE(MOTIONCMDS[KEY]); });
  ROUTABLE.forEach(function (KEY) {
    var PRESENT = false;
    LAST.forEach(function (CMD) { if (CMD.cmd === MOTIONCMDS[KEY]) PRESENT = true; });
    if (PRESENT === true) ROUTES.push(ASTROUTE(MOTIONCMDS[KEY], MOTIONEASINGS.LINEAR));
  });
  var STATES = [
    ASTSTATE(0, FIRST, ROUTES),
    ASTSTATE(DURATION, LAST, [])
  ];
  var LOOPED = (NAME === MOTIONKINDS.FADE) ? false : LOOP;
  return ASTTIMELINE(MOTIONCLOCKS.ELAPSED, DURATION, LOOPED, null, STATES);
}
function MOTIONFAIL(PATH, DETAIL) {
  return { OK: false, PATH: PATH, DETAIL: DETAIL };
}

function MOTIONPASS(VALUE) {
  return { OK: true, VALUE: VALUE };
}

function MOTIONISDIGIT(CH) {
  return CH >= '0' && CH <= '9';
}

function MOTIONSCAN(TEXT, AT, MIN, MAX) {
  var INDEX = AT;
  var COUNT = 0;
  var VALUE = 0;
  while (INDEX < TEXT.length && MOTIONISDIGIT(TEXT.charAt(INDEX)) === true) {
    VALUE = VALUE * 10 + (TEXT.charCodeAt(INDEX) - 48);
    COUNT = COUNT + 1;
    INDEX = INDEX + 1;
  }
  if (COUNT < MIN || COUNT > MAX) return { OK: false, VALUE: 0, NEXT: AT };
  return { OK: true, VALUE: VALUE, NEXT: INDEX };
}

function MOTIONREADHMSAT(TEXT, AT) {
  var INDEX = AT;
  var TOTAL = 0;
  var HOURS = MOTIONSCAN(TEXT, INDEX, 1, 2);
  if (HOURS.OK === false || HOURS.VALUE > 23) return { OK: false, MS: 0, NEXT: AT };
  TOTAL = HOURS.VALUE * 3600000;
  INDEX = HOURS.NEXT;
  if (TEXT.charAt(INDEX) !== ':') return { OK: false, MS: 0, NEXT: AT };
  INDEX = INDEX + 1;
  var MINUTES = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (MINUTES.OK === false || MINUTES.VALUE > 59) return { OK: false, MS: 0, NEXT: AT };
  TOTAL = TOTAL + MINUTES.VALUE * 60000;
  INDEX = MINUTES.NEXT;
  if (TEXT.charAt(INDEX) === ':') {
    INDEX = INDEX + 1;
    var SECONDS = MOTIONSCAN(TEXT, INDEX, 2, 2);
    if (SECONDS.OK === false || SECONDS.VALUE > 59) return { OK: false, MS: 0, NEXT: AT };
    TOTAL = TOTAL + SECONDS.VALUE * 1000;
    INDEX = SECONDS.NEXT;
    if (TEXT.charAt(INDEX) === '.') {
      INDEX = INDEX + 1;
      var MILLIS = MOTIONSCAN(TEXT, INDEX, 1, 3);
      if (MILLIS.OK === false) return { OK: false, MS: 0, NEXT: AT };
      var DIGITS = MILLIS.NEXT - INDEX;
      var SCALE = DIGITS === 1 ? 100 : (DIGITS === 2 ? 10 : 1);
      TOTAL = TOTAL + MILLIS.VALUE * SCALE;
      INDEX = MILLIS.NEXT;
    }
  }
  return { OK: true, MS: TOTAL, NEXT: INDEX };
}

function MOTIONREADHMS(TEXT) {
  if (typeof TEXT !== 'string') return { OK: false, MS: 0, NEXT: 0 };
  var READ = MOTIONREADHMSAT(TEXT, 0);
  if (READ.OK === false || READ.NEXT !== TEXT.length) return { OK: false, MS: 0, NEXT: 0 };
  return READ;
}

function MOTIONREADOFFSET(TEXT, AT) {
  var INDEX = AT;
  var SIGN = 1;
  if (TEXT.charAt(INDEX) === 'Z') return { OK: true, MINUTES: 0, NEXT: INDEX + 1 };
  if (TEXT.charAt(INDEX) === '+') {
    SIGN = 1;
    INDEX = INDEX + 1;
  } else if (TEXT.charAt(INDEX) === '-') {
    SIGN = -1;
    INDEX = INDEX + 1;
  } else {
    return { OK: false, MINUTES: 0, NEXT: AT };
  }
  var HOURS = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (HOURS.OK === false || HOURS.VALUE > 23) return { OK: false, MINUTES: 0, NEXT: AT };
  INDEX = HOURS.NEXT;
  if (TEXT.charAt(INDEX) !== ':') return { OK: false, MINUTES: 0, NEXT: AT };
  INDEX = INDEX + 1;
  var MINUTES = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (MINUTES.OK === false || MINUTES.VALUE > 59) return { OK: false, MINUTES: 0, NEXT: AT };
  INDEX = MINUTES.NEXT;
  return { OK: true, MINUTES: SIGN * (HOURS.VALUE * 60 + MINUTES.VALUE), NEXT: INDEX };
}

function MOTIONREADISO(TEXT) {
  if (typeof TEXT !== 'string') return { OK: false, MS: 0 };
  var INDEX = 0;
  var YEARS = MOTIONSCAN(TEXT, INDEX, 4, 4);
  if (YEARS.OK === false || YEARS.VALUE < 1970) return { OK: false, MS: 0 };
  INDEX = YEARS.NEXT;
  if (TEXT.charAt(INDEX) !== '-') return { OK: false, MS: 0 };
  INDEX = INDEX + 1;
  var MONTHS = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (MONTHS.OK === false || MONTHS.VALUE < 1 || MONTHS.VALUE > 12) return { OK: false, MS: 0 };
  INDEX = MONTHS.NEXT;
  if (TEXT.charAt(INDEX) !== '-') return { OK: false, MS: 0 };
  INDEX = INDEX + 1;
  var DAYS = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (DAYS.OK === false || DAYS.VALUE < 1 || DAYS.VALUE > 31) return { OK: false, MS: 0 };
  INDEX = DAYS.NEXT;
  if (TEXT.charAt(INDEX) !== 'T') return { OK: false, MS: 0 };
  INDEX = INDEX + 1;
  var CLOCK = MOTIONREADHMSAT(TEXT, INDEX);
  if (CLOCK.OK === false) return { OK: false, MS: 0 };
  INDEX = CLOCK.NEXT;
  var OFFSET = MOTIONREADOFFSET(TEXT, INDEX);
  if (OFFSET.OK === false || OFFSET.NEXT !== TEXT.length) return { OK: false, MS: 0 };
  var HOURS = Math.floor(CLOCK.MS / 3600000);
  var MINUTES = Math.floor(CLOCK.MS / 60000) % 60;
  var SECONDS = Math.floor(CLOCK.MS / 1000) % 60;
  var MILLIS = CLOCK.MS % 1000;
  var BASE = Date.UTC(YEARS.VALUE, MONTHS.VALUE - 1, DAYS.VALUE, HOURS, MINUTES, SECONDS, MILLIS);
  return { OK: true, MS: BASE - OFFSET.MINUTES * 60000 };
}

function MOTIONREADSTAMP(CLOCK, VALUE) {
  if (CLOCK === MOTIONCLOCKS.TIME) {
    var HMS = MOTIONREADHMS(VALUE);
    if (HMS.OK === false) return MOTIONFAIL('stamp', 'motion.clock "time" requires stamps as \'HH:MM:SS\'');
    return MOTIONPASS({ MS: HMS.MS, FORM: 'hms' });
  }
  if (CLOCK === MOTIONCLOCKS.DATE) {
    if (VALUE === 'now') return MOTIONPASS({ MS: 0, FORM: 'now' });
    var ISO = MOTIONREADISO(VALUE);
    if (ISO.OK === false) return MOTIONFAIL('stamp', 'motion.clock "date" requires stamps as ISO date-time or \'now\'');
    return MOTIONPASS({ MS: ISO.MS, FORM: 'iso' });
  }
  if (typeof VALUE !== 'number' || isFinite(VALUE) === false || VALUE < 0) {
    return MOTIONFAIL('stamp', 'motion.states[<n>].at is not a valid <clock> stamp: <value>');
  }
  return MOTIONPASS({ MS: VALUE, FORM: 'ms' });
}

function MOTIONREADORIGIN(VALUE) {
  if (typeof VALUE !== 'string' || VALUE.length === 0) {
    return MOTIONFAIL('origin', 'motion command ROTATE requires origin as "x y" or an element id');
  }
  return MOTIONPASS(VALUE);
}

function MOTIONREADNUMERIC(FIELDS, NAME) {
  if (!FIELDS || typeof FIELDS !== 'object') return false;
  return typeof FIELDS[NAME] === 'number' && isFinite(FIELDS[NAME]) === true;
}

function MOTIONREADCMD(ENTRY, PATH) {
  if (!ENTRY || typeof ENTRY !== 'object') return MOTIONFAIL(PATH, 'motion commands must be objects');
  var NAME = MOTIONCOMMAND(ENTRY.command);
  if (NAME === null) return MOTIONFAIL(PATH, 'unknown motion command: ' + String(ENTRY.command));
  var TARGET = (typeof ENTRY.target === 'string' && ENTRY.target.length > 0) ? ENTRY.target : null;
  var EVERY = null;
  if (ENTRY.every !== undefined && ENTRY.every !== null) {
    if (MOTIONACCUMULABLE(NAME) === false) return MOTIONFAIL(PATH, 'motion command ' + NAME + ' cannot carry every');
    if (typeof ENTRY.every !== 'number' || isFinite(ENTRY.every) === false || ENTRY.every <= 0) {
      return MOTIONFAIL(PATH, 'motion command ' + NAME + ' every requires a numeric delta');
    }
    EVERY = ENTRY.every;
  }
  if (NAME === MOTIONCMDS.ROTATE) {
    if (MOTIONREADNUMERIC(ENTRY, 'degrees') === false) return MOTIONFAIL(PATH, 'motion command ROTATE requires degrees');
    var ORIGIN = MOTIONREADORIGIN(ENTRY.origin);
    if (ORIGIN.OK === false) return ORIGIN;
    return MOTIONPASS(ASTCMD(NAME, ORIGIN.VALUE, { degrees: ENTRY.degrees, origin: ORIGIN.VALUE }, EVERY));
  }
  if (NAME === MOTIONCMDS.TRANSLATE) {
    if (MOTIONREADNUMERIC(ENTRY, 'x') === false || MOTIONREADNUMERIC(ENTRY, 'y') === false) {
      return MOTIONFAIL(PATH, 'motion command TRANSLATE requires x and y');
    }
    return MOTIONPASS(ASTCMD(NAME, TARGET, { x: ENTRY.x, y: ENTRY.y }, EVERY));
  }
  if (NAME === MOTIONCMDS.OPACITY) {
    if (MOTIONREADNUMERIC(ENTRY, 'value') === false) return MOTIONFAIL(PATH, 'motion command OPACITY requires value');
    if (ENTRY.value < 0 || ENTRY.value > 1) return MOTIONFAIL(PATH, 'motion command OPACITY requires a value within 0-1');
    return MOTIONPASS(ASTCMD(NAME, TARGET, { value: ENTRY.value }, EVERY));
  }
  if (NAME === MOTIONCMDS.DASH) {
    if (MOTIONREADNUMERIC(ENTRY, 'offset') === false) return MOTIONFAIL(PATH, 'motion command DASH requires offset');
    var DASHFIELDS = { offset: ENTRY.offset };
    if (MOTIONREADNUMERIC(ENTRY, 'dash') === true) DASHFIELDS.dash = ENTRY.dash;
    if (MOTIONREADNUMERIC(ENTRY, 'gap') === true) DASHFIELDS.gap = ENTRY.gap;
    return MOTIONPASS(ASTCMD(NAME, TARGET, DASHFIELDS, EVERY));
  }
  if (NAME === MOTIONCMDS.FILL) {
    if (typeof ENTRY.value !== 'string' || ENTRY.value.length === 0) return MOTIONFAIL(PATH, 'motion command FILL requires value as a colour string');
    var CELL = (typeof ENTRY.cell === 'string' && ENTRY.cell.length > 0) ? ENTRY.cell : null;
    return MOTIONPASS(ASTCMD(NAME, CELL, { value: ENTRY.value }, null));
  }
  if (Array.isArray(ENTRY.svgs) === false || ENTRY.svgs.length < 2) {
    return MOTIONFAIL(PATH, 'motion command FRAMES requires svgs as an array of at least two strings');
  }
  var FRAMEINDEX = 0;
  var BROKEN = false;
  ENTRY.svgs.forEach(function (SVG) {
    if (typeof SVG !== 'string' || SVG.length === 0) BROKEN = true;
    FRAMEINDEX = FRAMEINDEX + 1;
  });
  if (BROKEN === true) return MOTIONFAIL(PATH, 'motion command FRAMES requires svgs as an array of at least two strings');
  if (ENTRY.offset !== undefined && ENTRY.offset !== null) {
    if (typeof ENTRY.offset !== 'number' || isFinite(ENTRY.offset) === false
      || ENTRY.offset < 0 || ENTRY.offset >= ENTRY.svgs.length) {
      return MOTIONFAIL(PATH, 'motion command FRAMES offset must be a non-negative integer below svgs.length');
    }
  }
  var LOOPED = ENTRY.loop !== false;
  return MOTIONPASS(ASTCMD(NAME, TARGET, { svgs: ENTRY.svgs, offset: FRAMEINDEX * 0, loop: LOOPED }, EVERY));
}

function MOTIONREADROUTE(ENTRY, PATH) {
  if (!ENTRY || typeof ENTRY !== 'object') return MOTIONFAIL(PATH, 'motion.states[<n>].interpolate requires objects');
  var NAME = MOTIONCOMMAND(ENTRY.command);
  if (NAME === null) return MOTIONFAIL(PATH, 'unknown motion command: ' + String(ENTRY.command));
  if (MOTIONROUTABLE(NAME) === false) return MOTIONFAIL(PATH, 'motion command ' + NAME + ' cannot be interpolated');
  var EASING = typeof ENTRY.easing === 'string' ? ENTRY.easing : MOTIONEASINGS.LINEAR;
  if (EASING !== MOTIONEASINGS.LINEAR && EASING !== MOTIONEASINGS.EASEOUT && EASING !== MOTIONEASINGS.EASEINOUT) {
    return MOTIONFAIL(PATH, 'unknown motion.easing: ' + String(ENTRY.easing));
  }
  return MOTIONPASS(ASTROUTE(NAME, EASING));
}

function MOTIONREADSTATE(ENTRY, PATH, CLOCK) {
  if (!ENTRY || typeof ENTRY !== 'object') return MOTIONFAIL(PATH, 'motion.states requires objects');
  var HASAT = ENTRY.at !== undefined && ENTRY.at !== null;
  var HASAFTER = ENTRY.after !== undefined && ENTRY.after !== null;
  if (HASAT === true && HASAFTER === true) return MOTIONFAIL(PATH, 'motion.states[<n>] declares both at and interval');
  if (HASAT === false && HASAFTER === false) return MOTIONFAIL(PATH, 'motion.states[<n>] declares neither at nor after');
  var STAMP = { MS: 0, FORM: 'ms' };
  if (HASAT === true) {
    var READ = MOTIONREADSTAMP(CLOCK, ENTRY.at);
    if (READ.OK === false) return READ;
    STAMP = READ.VALUE;
  }
  if (HASAFTER === true) {
    if (typeof ENTRY.after !== 'number' || isFinite(ENTRY.after) === false || ENTRY.after <= 0) {
      return MOTIONFAIL(PATH, 'motion.states[<n>].after must be a positive integer');
    }
  }
  if (Array.isArray(ENTRY.pose) === false) return MOTIONFAIL(PATH, 'motion.states[<n>].pose must be an array');
  var POSE = [];
  var INDEX = 0;
  while (INDEX < ENTRY.pose.length) {
    var CMD = MOTIONREADCMD(ENTRY.pose[INDEX], PATH + '.pose[' + INDEX + ']');
    if (CMD.OK === false) return CMD;
    POSE.push(CMD.VALUE);
    INDEX = INDEX + 1;
  }
  var ROUTES = [];
  if (ENTRY.interpolate !== undefined && ENTRY.interpolate !== null && ENTRY.interpolate !== 'all') {
    if (Array.isArray(ENTRY.interpolate) === false) return MOTIONFAIL(PATH, 'motion.states[<n>].interpolate must be an array or \'all\'');
    INDEX = 0;
    while (INDEX < ENTRY.interpolate.length) {
      var ROUTE = MOTIONREADROUTE(ENTRY.interpolate[INDEX], PATH + '.interpolate[' + INDEX + ']');
      if (ROUTE.OK === false) return ROUTE;
      ROUTES.push(ROUTE.VALUE);
      INDEX = INDEX + 1;
    }
  }
  return MOTIONPASS({
    AT: STAMP.MS,
    FORM: STAMP.FORM,
    AFTER: HASAFTER === true ? ENTRY.after : null,
    POSE: POSE,
    ROUTES: ROUTES,
    ALL: ENTRY.interpolate === 'all'
  });
}

function MOTIONREADSTART(GATE, CLOCK) {
  if (GATE === undefined || GATE === null) return MOTIONPASS(null);
  if (typeof GATE !== 'object') return MOTIONFAIL('start', 'motion.start must be an object');
  var AT = null;
  var AFTER = null;
  var WHEN = null;
  if (GATE.at !== undefined && GATE.at !== null) {
    var READ = MOTIONREADSTAMP(CLOCK, GATE.at);
    if (READ.OK === false) return READ;
    AT = READ.VALUE.MS;
  }
  if (GATE.after !== undefined && GATE.after !== null) {
    if (typeof GATE.after !== 'number' || isFinite(GATE.after) === false || GATE.after <= 0) {
      return MOTIONFAIL('start', 'motion.start.after must be a positive integer');
    }
    AFTER = GATE.after;
  }
  if (GATE.when !== undefined && GATE.when !== null) {
    if (typeof GATE.when !== 'object' || typeof GATE.when.fn !== 'function') {
      return MOTIONFAIL('start', 'motion.start.when requires condition.fn as a function');
    }
    if (Array.isArray(GATE.when.inputs) === false) {
      return MOTIONFAIL('start', 'motion.start.when requires inputs as an array of strings');
    }
    var BADINPUT = false;
    GATE.when.inputs.forEach(function (NAME) {
      if (typeof NAME !== 'string' || NAME.length === 0) BADINPUT = true;
    });
    if (BADINPUT === true) return MOTIONFAIL('start', 'motion.start.when requires inputs as an array of strings');
    WHEN = { inputs: GATE.when.inputs.slice(), fn: GATE.when.fn };
  }
  return MOTIONPASS(ASTSTART(AT, AFTER, WHEN, GATE.once === true));
}

function MOTIONABSOLUTETIMES(STATES) {
  if (STATES.length < 2) return MOTIONFAIL('states', 'motion.states requires an array of at least two states');
  if (STATES.length > 512) return MOTIONFAIL('states', 'motion.states exceeds 512 entries');
  var TIMES = [];
  var PREVIOUS = null;
  var INDEX = 0;
  while (INDEX < STATES.length) {
    var STATE = STATES[INDEX];
    var AT = STATE.AFTER === null ? STATE.AT : (PREVIOUS === null ? STATE.AFTER : PREVIOUS + STATE.AFTER);
    if (PREVIOUS !== null && AT <= PREVIOUS) return MOTIONFAIL('states', 'motion.states[<n>].at must be strictly increasing');
    TIMES.push(AT);
    PREVIOUS = AT;
    INDEX = INDEX + 1;
  }
  var OUT = [];
  INDEX = 0;
  while (INDEX < STATES.length) {
    OUT.push({
      AT: TIMES[INDEX],
      POSE: STATES[INDEX].POSE,
      ROUTES: STATES[INDEX].ROUTES,
      ALL: STATES[INDEX].ALL
    });
    INDEX = INDEX + 1;
  }
  return MOTIONPASS(OUT);
}

function MOTIONEXPANDROUTES(STATES) {
  var OUT = [];
  var INDEX = 0;
  while (INDEX < STATES.length) {
    var STATE = STATES[INDEX];
    var ROUTES = STATE.ROUTES.slice();
    if (STATE.ALL === true) {
      var NEXT = STATES[INDEX + 1];
      var CANDIDATES = NEXT ? NEXT.POSE : [];
      CANDIDATES.forEach(function (CMD) {
        var PRESENT = false;
        STATE.POSE.forEach(function (OWN) { if (OWN.cmd === CMD.cmd) PRESENT = true; });
        if (PRESENT === true && MOTIONROUTABLE(CMD.cmd) === true) ROUTES.push(ASTROUTE(CMD.cmd, MOTIONEASINGS.LINEAR));
      });
    }
    OUT.push({ AT: STATE.AT, POSE: STATE.POSE, ROUTES: ROUTES, ALL: false });
    INDEX = INDEX + 1;
  }
  return OUT;
}

function MOTIONCHECKROUTES(STATES) {
  var INDEX = 0;
  while (INDEX < STATES.length - 1) {
    var STATE = STATES[INDEX];
    var NEXT = STATES[INDEX + 1];
    var BROKEN = null;
    STATE.ROUTES.forEach(function (ROUTE) {
      var HERE = null;
      var THERE = null;
      STATE.POSE.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) HERE = CMD; });
      NEXT.POSE.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) THERE = CMD; });
      if (HERE === null || THERE === null) {
        BROKEN = 'motion.states[' + INDEX + '].interpolate names ' + ROUTE.cmd + ' absent from both states';
      }
      if (HERE !== null && THERE !== null && HERE.target !== THERE.target) {
        BROKEN = 'motion.states[' + INDEX + '].interpolate requires identical target';
      }
      if (HERE !== null && THERE !== null && HERE.fields.origin !== THERE.fields.origin) {
        BROKEN = 'motion.states[' + INDEX + '].interpolate requires identical origin';
      }
    });
    if (BROKEN !== null) return MOTIONFAIL('states', BROKEN);
    INDEX = INDEX + 1;
  }
  return MOTIONPASS(STATES);
}

function MOTIONCHECKTARGETS(STATES, IDS) {
  if (Array.isArray(IDS) === false) return MOTIONPASS(STATES);
  var LIST = IDS;
  var BROKEN = null;
  STATES.forEach(function (STATE) {
    STATE.POSE.forEach(function (CMD) {
      if (CMD.target === null || CMD.target === undefined) return;
      var FOUND = false;
      LIST.forEach(function (ID) { if (String(ID) === String(CMD.target)) FOUND = true; });
      if (FOUND === false) BROKEN = 'command target absent: ' + String(CMD.target);
    });
  });
  if (BROKEN !== null) return MOTIONFAIL('target', BROKEN);
  return MOTIONPASS(STATES);
}

function MOTIONFREEZEMOTION(SPEC) {
  var STATES = [];
  SPEC.STATES.forEach(function (STATE) {
    STATES.push(ASTSTATE(STATE.AT, STATE.POSE, STATE.ROUTES));
  });
  return ASTTIMELINE(SPEC.CLOCK, SPEC.DURATION, SPEC.LOOP, SPEC.START, STATES);
}

function ASTNATIVEMOTION(KIND, PROPS, CLOCK, DURATION, LOOP) {
  var COPY = {};
  Object.keys(PROPS).forEach(function (KEY) { COPY[KEY] = PROPS[KEY]; });
  return Object.freeze({
    clock: CLOCK,
    duration: DURATION,
    loop: LOOP !== false,
    native: KIND,
    states: Object.freeze([]),
    source: 'motion',
    props: Object.freeze(COPY)
  });
}

function ANIMATIONCOMPILEMOTION(MOTION, SVGIDS) {
  if (!MOTION || typeof MOTION !== 'object') return MOTIONFAIL('motion', 'motion must be an object');
  var CLOCK = (typeof MOTION.clock === 'string' && MOTION.clock.length > 0) ? MOTION.clock : MOTIONCLOCKS.ELAPSED;
  if (CLOCK !== MOTIONCLOCKS.ELAPSED && CLOCK !== MOTIONCLOCKS.TIME && CLOCK !== MOTIONCLOCKS.DATE) {
    return MOTIONFAIL('motion', 'unknown motion.clock: ' + String(MOTION.clock));
  }
  var DURATION = (typeof MOTION.duration === 'number' && MOTION.duration > 0) ? MOTION.duration : null;
  var LOOPED = MOTION.loop !== false;
  if (MOTION.kind !== undefined && MOTION.kind !== null) {
    var KIND = MOTIONKIND(MOTION.kind);
    if (KIND === null) return MOTIONFAIL('motion', 'unknown motion.kind: ' + String(MOTION.kind));
    if (MOTIONNATIVE[KIND] === true) {
      return MOTIONPASS(ASTNATIVEMOTION(KIND, MOTION, CLOCK, DURATION === null ? MOTIONDEFAULTS.DURATION : DURATION, LOOPED));
    }
    var DESUGARED = MOTIONDESUGAR(KIND, MOTION);
    if (DESUGARED === null) return MOTIONFAIL('motion', 'unknown motion.kind: ' + String(MOTION.kind));
    return MOTIONPASS(DESUGARED);
  }
  if (Array.isArray(MOTION.states) === false) return MOTIONFAIL('motion', 'motion must declare states or kind');
  var START = MOTIONREADSTART(MOTION.start, CLOCK);
  if (START.OK === false) return START;
  var STATES = [];
  var INDEX = 0;
  while (INDEX < MOTION.states.length) {
    var STATE = MOTIONREADSTATE(MOTION.states[INDEX], 'motion.states[' + INDEX + ']', CLOCK);
    if (STATE.OK === false) return STATE;
    STATES.push(STATE.VALUE);
    INDEX = INDEX + 1;
  }
  var TIMED = MOTIONABSOLUTETIMES(STATES);
  if (TIMED.OK === false) return TIMED;
  var EXPANDED = MOTIONEXPANDROUTES(TIMED.VALUE);
  var CHECKED = MOTIONCHECKROUTES(EXPANDED);
  if (CHECKED.OK === false) return CHECKED;
  var TARGETED = MOTIONCHECKTARGETS(EXPANDED, SVGIDS);
  if (TARGETED.OK === false) return TARGETED;
  var LAST = EXPANDED[EXPANDED.length - 1].AT;
  if (DURATION === null) DURATION = LAST;
  if (DURATION < LAST) DURATION = LAST;
  return MOTIONPASS(MOTIONFREEZEMOTION({
    CLOCK: CLOCK,
    DURATION: DURATION,
    LOOP: LOOPED,
    START: START.VALUE,
    STATES: EXPANDED
  }));
}
