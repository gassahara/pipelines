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
