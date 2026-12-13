// ASCII DESIGN -- a character grid becomes regions, regions become placement.
// No regular expressions: every scan is charAt/slice, as in factory/tokenscanner.js.
// A LABEL is a delimited token ([#id], [id], or a bare id) and marks a POSITION.
// The box around it marks a CONTAINER; many labels legitimately share one container.
// Label cells are never walls: [#nav-logo] contains '#', which is otherwise a wall glyph.

var ASCIIWALLFAMILIES = Object.freeze({
  horizontal: Object.freeze(['-', '=', '_', '~', '\u2500', '\u2501', '\u2504', '\u2505', '\u2508', '\u254c', '\u2550']),
  vertical: Object.freeze(['|', '!', ':', '\u2502', '\u2503', '\u2506', '\u2507', '\u250a', '\u254e', '\u2551']),
  corner: Object.freeze(['+', '/', '\\', '.', ',', "'", '`', '\u250c', '\u250d', '\u2510', '\u2511', '\u2514', '\u2515',
    '\u2518', '\u2519', '\u2554', '\u2557', '\u255a', '\u255d', '\u256d', '\u256e', '\u256f', '\u2570']),
  junction: Object.freeze(['+', '*', '\u251c', '\u2524', '\u252c', '\u2534', '\u253c',
    '\u2560', '\u2563', '\u2566', '\u2569', '\u256c']),
  fill: Object.freeze(['#'])
});

var ASCIIWALLS = (function () {
  var OUT = '';
  Object.keys(ASCIIWALLFAMILIES).forEach(function (FAMILY) {
    ASCIIWALLFAMILIES[FAMILY].forEach(function (CH) {
      if (OUT.indexOf(CH) === -1) OUT = OUT + CH;
    });
  });
  return OUT;
})();

var ASCIIDEFAULTS = Object.freeze({
  mincellwidth: 8,
  mincellheight: 8,
  maxcells: 262144,
  chainlimit: 8,
  rectify: 'label',
  requireclosed: false
});

function asciicharat(GRID, ROW, COL) {
  if (ROW < 0 || COL < 0) return '';
  if (ROW >= GRID.HEIGHT) return '';
  var LINE = GRID.ROWS[ROW];
  if (COL >= LINE.length) return '';
  return LINE.charAt(COL);
}

function asciigrid(TEXT) {
  if (typeof TEXT !== 'string' || TEXT.length === 0) return { ROWS: [], WIDTH: 0, HEIGHT: 0 };
  var RAW = TEXT.split('\n');
  var ROWS = [];
  var WIDTH = 0;
  RAW.forEach(function (LINE) {
    var TRIMMED = LINE.charAt(LINE.length - 1) === '\r' ? LINE.slice(0, LINE.length - 1) : LINE;
    ROWS.push(TRIMMED);
    if (TRIMMED.length > WIDTH) WIDTH = TRIMMED.length;
  });
  ROWS = ROWS.map(function (LINE) {
    var OUT = LINE;
    while (OUT.length < WIDTH) OUT = OUT + ' ';
    return OUT;
  });
  return { ROWS: ROWS, WIDTH: WIDTH, HEIGHT: ROWS.length };
}

function asciiiswall(CH) {
  if (typeof CH !== 'string' || CH.length === 0) return false;
  return ASCIIWALLS.indexOf(CH) !== -1;
}

function asciiisword(CH) {
  if (typeof CH !== 'string' || CH.length === 0) return false;
  return (CH >= 'a' && CH <= 'z') || (CH >= 'A' && CH <= 'Z') ||
    (CH >= '0' && CH <= '9') || CH === '_' || CH === '-' || CH === '.';
}

function asciihasalnum(TEXT) {
  return TEXT.split('').some(function (CH) {
    return (CH >= 'a' && CH <= 'z') || (CH >= 'A' && CH <= 'Z') || (CH >= '0' && CH <= '9');
  });
}

function asciiallidword(TEXT) {
  if (TEXT.length === 0) return false;
  return TEXT.split('').every(function (CH) { return asciiisword(CH); });
}

function asciistriphash(TEXT) {
  if (typeof TEXT !== 'string') return '';
  if (TEXT.charAt(0) === '#') return TEXT.slice(1);
  return TEXT;
}

function asciitokens(GRID) {
  var OUT = [];
  var COVERED = {};
  var ROWINDEX = 0;
  while (ROWINDEX < GRID.HEIGHT) {
    var LINE = GRID.ROWS[ROWINDEX];
    var COL = 0;
    while (COL < LINE.length) {
      if (LINE.charAt(COL) === '[') {
        var CLOSE = COL + 1;
        while (CLOSE < LINE.length && LINE.charAt(CLOSE) !== ']') CLOSE = CLOSE + 1;
        if (CLOSE < LINE.length) {
          var BODY = asciistriphash(LINE.slice(COL + 1, CLOSE));
          if (asciiallidword(BODY) && asciihasalnum(BODY)) {
            OUT.push({ TEXT: BODY, ROW: ROWINDEX, COL: COL, ENDCOL: CLOSE + 1, BRACKETED: true });
            var MARK = COL;
            while (MARK < CLOSE + 1) {
              COVERED[ROWINDEX + ':' + MARK] = true;
              MARK = MARK + 1;
            }
            COL = CLOSE + 1;
          } else {
            COL = COL + 1;
          }
        } else {
          COL = COL + 1;
        }
      } else {
        COL = COL + 1;
      }
    }
    ROWINDEX = ROWINDEX + 1;
  }
  ROWINDEX = 0;
  while (ROWINDEX < GRID.HEIGHT) {
    var BARELINE = GRID.ROWS[ROWINDEX];
    var RUN = 0;
    while (RUN < BARELINE.length) {
      if (!asciiisword(BARELINE.charAt(RUN)) || COVERED[ROWINDEX + ':' + RUN] === true) {
        RUN = RUN + 1;
      } else {
        var END = RUN;
        while (END < BARELINE.length && asciiisword(BARELINE.charAt(END)) &&
          COVERED[ROWINDEX + ':' + END] !== true) END = END + 1;
        var TEXT = BARELINE.slice(RUN, END);
        if (asciihasalnum(TEXT)) {
          OUT.push({ TEXT: asciistriphash(TEXT), ROW: ROWINDEX, COL: RUN, ENDCOL: END, BRACKETED: false });
        }
        RUN = END;
      }
    }
    ROWINDEX = ROWINDEX + 1;
  }
  return OUT;
}

function asciikindsof(GRID, TOKENS) {
  var KIND = {};
  TOKENS.forEach(function (TOKEN) {
    var COL = TOKEN.COL;
    while (COL < TOKEN.ENDCOL) {
      KIND[TOKEN.ROW + ':' + COL] = 'word';
      COL = COL + 1;
    }
  });
  return KIND;
}

function asciikindof(GRID, KINDS, ROW, COL) {
  if (ROW < 0 || COL < 0 || ROW >= GRID.HEIGHT || COL >= GRID.WIDTH) return 'outside';
  var ID = ROW + ':' + COL;
  if (KINDS[ID] !== undefined) return KINDS[ID];
  return asciiiswall(asciicharat(GRID, ROW, COL)) ? 'wall' : 'space';
}

function asciiwallisblocked(GRID, KINDS, ROW, COL) {
  return asciikindof(GRID, KINDS, ROW, COL) === 'wall';
}

function asciiframe(GRID, KINDS) {
  var TOP = null;
  var BOTTOM = null;
  var LEFT = null;
  var RIGHT = null;
  var R = 0;
  while (R < GRID.HEIGHT) {
    var C = 0;
    while (C < GRID.WIDTH) {
      if (asciikindof(GRID, KINDS, R, C) === 'wall') {
        if (TOP === null) TOP = R;
        BOTTOM = R;
        if (LEFT === null || C < LEFT) LEFT = C;
        if (RIGHT === null || C > RIGHT) RIGHT = C;
      }
      C = C + 1;
    }
    R = R + 1;
  }
  if (TOP === null) return null;
  return { TOP: TOP, BOTTOM: BOTTOM, LEFT: LEFT, RIGHT: RIGHT };
}

function asciiregion(GRID, KINDS, STARTROW, STARTCOL, RULES, PASSABLE) {
  var SEEN = {};
  var QUEUE = [{ ROW: STARTROW, COL: STARTCOL }];
  var MINROW = STARTROW;
  var MAXROW = STARTROW;
  var MINCOL = STARTCOL;
  var MAXCOL = STARTCOL;
  var COUNT = 0;
  var LEAKED = false;
  var INDEX = 0;
  while (INDEX < QUEUE.length) {
    var R = QUEUE[INDEX].ROW;
    var C = QUEUE[INDEX].COL;
    INDEX = INDEX + 1;
    if (R < 0 || C < 0 || R >= GRID.HEIGHT || C >= GRID.WIDTH) { LEAKED = true; continue; }
    var KEY = R + ':' + C;
    var OPENED = (PASSABLE !== null && Object.prototype.hasOwnProperty.call(PASSABLE, KEY));
    if (OPENED === false && asciiwallisblocked(GRID, KINDS, R, C)) continue;
    if (SEEN[KEY] === true) continue;
    SEEN[KEY] = true;
    COUNT = COUNT + 1;
    if (COUNT > RULES.maxcells) throw asciifail('REGION_TOO_LARGE', 'a region exceeded ' + RULES.maxcells + ' cells');
    if (R < MINROW) MINROW = R;
    if (R > MAXROW) MAXROW = R;
    if (C < MINCOL) MINCOL = C;
    if (C > MAXCOL) MAXCOL = C;
    QUEUE.push({ ROW: R - 1, COL: C });
    QUEUE.push({ ROW: R + 1, COL: C });
    QUEUE.push({ ROW: R, COL: C - 1 });
    QUEUE.push({ ROW: R, COL: C + 1 });
  }
  return { TOP: MINROW, BOTTOM: MAXROW, LEFT: MINCOL, RIGHT: MAXCOL, CELLS: COUNT, CLOSED: !LEAKED, SEEN: SEEN };
}

function asciipartition(GRID, KINDS, RULES) {
  var REGIONOF = {};
  var REGIONS = [];
  var R = 0;
  while (R < GRID.HEIGHT) {
    var C = 0;
    while (C < GRID.WIDTH) {
      var KEY = R + ':' + C;
      if (REGIONOF[KEY] === undefined && !asciiwallisblocked(GRID, KINDS, R, C)) {
        var FILL = asciiregion(GRID, KINDS, R, C, RULES, null);
        var INDEX = REGIONS.length;
        Object.keys(FILL.SEEN).forEach(function (CELLKEY) { REGIONOF[CELLKEY] = INDEX; });
        REGIONS.push({
          INDEX: INDEX,
          TOP: FILL.TOP, BOTTOM: FILL.BOTTOM, LEFT: FILL.LEFT, RIGHT: FILL.RIGHT,
          CELLS: FILL.CELLS, CLOSED: FILL.CLOSED,
          DEPTH: 0, LABELS: [], EMPTY: true
        });
      }
      C = C + 1;
    }
    R = R + 1;
  }
  return { REGIONS: REGIONS, REGIONOF: REGIONOF };
}

function asciicontainsbox(OUTER, INNER) {
  return INNER.TOP >= OUTER.TOP && INNER.BOTTOM <= OUTER.BOTTOM &&
    INNER.LEFT >= OUTER.LEFT && INNER.RIGHT <= OUTER.RIGHT && INNER.CELLS < OUTER.CELLS;
}

function asciidepths(REGIONS) {
  REGIONS.forEach(function (REGION) {
    var DEPTH = 0;
    REGIONS.forEach(function (OTHER) {
      if (OTHER.INDEX !== REGION.INDEX && OTHER.CLOSED === true && asciicontainsbox(OTHER, REGION)) {
        DEPTH = DEPTH + 1;
      }
    });
    REGION.DEPTH = DEPTH;
  });
  return REGIONS;
}

function asciiringof(GRID, KINDS, FILL) {
  var OUT = {};
  Object.keys(FILL.SEEN).forEach(function (KEY) {
    var PARTS = KEY.split(':');
    var R = parseInt(PARTS[0], 10);
    var C = parseInt(PARTS[1], 10);
    var NEAR = [[R - 1, C], [R + 1, C], [R, C - 1], [R, C + 1]];
    NEAR.forEach(function (PAIR) {
      var KEY2 = PAIR[0] + ':' + PAIR[1];
      if (FILL.SEEN[KEY2] === true) return;
      if (OUT[KEY2] === true) return;
      OUT[KEY2] = true;
    });
  });
  return OUT;
}

function asciichainof(GRID, KINDS, STARTROW, STARTCOL, RULES, LIMIT) {
  var CHAIN = [];
  var PASSABLE = {};
  var STEP = 0;
  var DONE = false;
  while (STEP < LIMIT && DONE === false) {
    var FILL = asciiregion(GRID, KINDS, STARTROW, STARTCOL, RULES, PASSABLE);
    if (FILL.CLOSED !== true) {
      DONE = true;
    } else {
      CHAIN.push({
        TOP: FILL.TOP, BOTTOM: FILL.BOTTOM, LEFT: FILL.LEFT, RIGHT: FILL.RIGHT,
        CELLS: FILL.CELLS
      });
      var RING = asciiringof(GRID, KINDS, FILL);
      Object.keys(RING).forEach(function (KEY) { PASSABLE[KEY] = true; });
      STEP = STEP + 1;
    }
  }
  return CHAIN;
}

function asciirectof(CELL, FRAME, BOUNDS, RULES) {
  var SPANW = FRAME.RIGHT - FRAME.LEFT;
  var SPANH = FRAME.BOTTOM - FRAME.TOP;
  if (SPANW <= 0 || SPANH <= 0) return null;
  var AVAILW = BOUNDS.RIGHT - BOUNDS.LEFT;
  var AVAILH = BOUNDS.BOTTOM - BOUNDS.TOP;
  var WIDTH = Math.round((CELL.RIGHT - CELL.LEFT + 1) * AVAILW / SPANW);
  var HEIGHT = Math.round((CELL.BOTTOM - CELL.TOP + 1) * AVAILH / SPANH);
  var LEFTPX = BOUNDS.LEFT + Math.round((CELL.LEFT - FRAME.LEFT) * AVAILW / SPANW);
  var TOPPX = BOUNDS.TOP + Math.round((CELL.TOP - FRAME.TOP) * AVAILH / SPANH);
  if (WIDTH < RULES.mincellwidth) WIDTH = RULES.mincellwidth;
  if (HEIGHT < RULES.mincellheight) HEIGHT = RULES.mincellheight;
  if (LEFTPX + WIDTH > BOUNDS.RIGHT) LEFTPX = BOUNDS.RIGHT - WIDTH;
  if (TOPPX + HEIGHT > BOUNDS.BOTTOM) TOPPX = BOUNDS.BOTTOM - HEIGHT;
  if (LEFTPX < BOUNDS.LEFT) LEFTPX = BOUNDS.LEFT;
  if (TOPPX < BOUNDS.TOP) TOPPX = BOUNDS.TOP;
  return { LEFT: LEFTPX, TOP: TOPPX, WIDTH: WIDTH, HEIGHT: HEIGHT };
}

function asciirules(GIVEN) {
  var OUT = {};
  Object.keys(ASCIIDEFAULTS).forEach(function (KEY) {
    OUT[KEY] = (GIVEN && GIVEN[KEY] !== undefined) ? GIVEN[KEY] : ASCIIDEFAULTS[KEY];
  });
  if (!(OUT.maxcells > 0)) throw asciifail('RULES_INVALID', 'maxcells must be positive');
  if (!(OUT.mincellwidth > 0) || !(OUT.mincellheight > 0)) throw asciifail('RULES_INVALID', 'mincell sizes must be positive');
  if (OUT.rectify !== 'label' && OUT.rectify !== 'container') {
    throw asciifail('RULES_INVALID', 'rectify must be "label" or "container"');
  }
  return OUT;
}

function asciifail(CODE, DETAIL) {
  var ERR = new Error('[ASCII] ' + CODE + ': ' + DETAIL);
  ERR.diagnostic = { KIND: 'ascii-' + CODE.toLowerCase(), CODE: CODE, DETAIL: DETAIL };
  return ERR;
}

function asciibounds(GIVEN) {
  var SRC = GIVEN || {};
  var OUT = {
    LEFT: (SRC.left !== undefined) ? SRC.left : 0,
    TOP: (SRC.top !== undefined) ? SRC.top : 0,
    RIGHT: (SRC.right !== undefined) ? SRC.right : 0,
    BOTTOM: (SRC.bottom !== undefined) ? SRC.bottom : 0
  };
  if (OUT.RIGHT === 0 && OUT.BOTTOM === 0) {
    OUT.LEFT = 0; OUT.TOP = 0; OUT.RIGHT = 1024; OUT.BOTTOM = 768;
  }
  if (OUT.RIGHT <= OUT.LEFT || OUT.BOTTOM <= OUT.TOP) throw asciifail('BOUNDS_INVALID', 'right/bottom must exceed left/top');
  return OUT;
}

function asciinamematch(ID, TOKEN) {
  return asciistriphash(String(ID)) === asciistriphash(TOKEN.TEXT);
}

function asciiplan(TEXT, IDS, GIVENBOUNDS, GIVENRULES) {
  var RULES = asciirules(GIVENRULES);
  var BOUNDS = asciibounds(GIVENBOUNDS);
  var GRID = asciigrid(TEXT);
  if (GRID.HEIGHT === 0) throw asciifail('DESIGN_EMPTY', 'the design is empty');
  if (GRID.WIDTH * GRID.HEIGHT > RULES.maxcells) {
    throw asciifail('DESIGN_TOO_LARGE', GRID.WIDTH + 'x' + GRID.HEIGHT + ' exceeds ' + RULES.maxcells + ' cells');
  }
  var WANT = (Array.isArray(IDS) ? IDS : []).filter(function (ID) {
    return ID !== undefined && ID !== null && String(ID).length > 0;
  });
  var FOUNDTOKENS = asciitokens(GRID);
  var KINDS = asciikindsof(GRID, FOUNDTOKENS);
  var FRAME = asciiframe(GRID, KINDS);
  if (FRAME === null) throw asciifail('DESIGN_FRAMELESS', 'the design carries no wall character');
  var PART = asciipartition(GRID, KINDS, RULES);
  var REGIONS = asciidepths(PART.REGIONS);
  var TOKENS = [];
  var MISSING = [];
  var DUPLICATES = [];
  WANT.forEach(function (ID) {
    var HIT = FOUNDTOKENS.filter(function (TOKEN) { return asciinamematch(ID, TOKEN); });
    if (HIT.length === 0) { MISSING.push({ ID: String(ID), REASON: 'not-drawn' }); return; }
    var TOKEN = HIT[0];
    if (HIT.length > 1) DUPLICATES.push({ ID: String(ID), COUNT: HIT.length });
    var REGIONINDEX = PART.REGIONOF[TOKEN.ROW + ':' + TOKEN.COL];
    var REGION = (REGIONINDEX === undefined) ? null : REGIONS[REGIONINDEX];
    var CELL = { TOP: TOKEN.ROW, BOTTOM: TOKEN.ROW, LEFT: TOKEN.COL, RIGHT: TOKEN.ENDCOL - 1 };
    var LABELRECT = asciirectof(CELL, FRAME, BOUNDS, RULES);
    var CONTAINERRECT = (REGION === null || REGION.CLOSED !== true)
      ? null : asciirectof(REGION, FRAME, BOUNDS, RULES);
    var CONTAINED = CONTAINERRECT !== null;
    if (RULES.requireclosed === true && CONTAINED === false) {
      MISSING.push({ ID: String(ID), REASON: 'unclosed' });
      return;
    }
    if (REGION !== null && REGION.CLOSED === true) {
      REGION.LABELS.push(String(ID));
      REGION.EMPTY = false;
    }
    var CHAIN = asciichainof(GRID, KINDS, TOKEN.ROW, TOKEN.COL, RULES, RULES.chainlimit);
    TOKENS.push({
      ID: String(ID),
      TEXT: TOKEN.TEXT,
      BRACKETED: TOKEN.BRACKETED,
      CELL: CELL,
      CONTAINER: (REGION === null || REGION.CLOSED !== true) ? null : REGION.INDEX,
      CONTAINED: CONTAINED,
      DEPTH: (CHAIN.length === 0) ? 0 : CHAIN.length - 1,
      CHAIN: CHAIN,
      RECT: (RULES.rectify === 'container' && CONTAINERRECT !== null) ? CONTAINERRECT : LABELRECT,
      LABELRECT: LABELRECT,
      CONTAINERRECT: CONTAINERRECT,
      CELLS: (REGION === null) ? 1 : REGION.CELLS
    });
  });
  var BOXES = {};
  var BOXORDER = [];
  TOKENS.forEach(function (TOKEN) {
    TOKEN.CHAIN.forEach(function (BOX, LEVEL) {
      var BOXKEY = BOX.TOP + ':' + BOX.LEFT + ':' + BOX.BOTTOM + ':' + BOX.RIGHT;
      if (BOXES[BOXKEY] === undefined) {
        BOXES[BOXKEY] = {
          INDEX: BOXORDER.length,
          DEPTH: TOKEN.CHAIN.length - 1 - LEVEL,
          CELLS: BOX.CELLS,
          CELL: { TOP: BOX.TOP, BOTTOM: BOX.BOTTOM, LEFT: BOX.LEFT, RIGHT: BOX.RIGHT },
          RECT: asciirectof(BOX, FRAME, BOUNDS, RULES),
          LABELS: []
        };
        BOXORDER.push(BOXKEY);
      }
      if (BOXES[BOXKEY].LABELS.indexOf(TOKEN.ID) === -1) BOXES[BOXKEY].LABELS.push(TOKEN.ID);
      var CANDIDATE = TOKEN.CHAIN.length - 1 - LEVEL;
      if (CANDIDATE > BOXES[BOXKEY].DEPTH) BOXES[BOXKEY].DEPTH = CANDIDATE;
    });
  });
  var CONTAINERS = BOXORDER.map(function (BOXKEY) { return BOXES[BOXKEY]; });
  TOKENS.forEach(function (TOKEN) {
    if (TOKEN.CHAIN.length === 0) { TOKEN.CONTAINER = null; return; }
    var INNER = TOKEN.CHAIN[0];
    var INNERKEY = INNER.TOP + ':' + INNER.LEFT + ':' + INNER.BOTTOM + ':' + INNER.RIGHT;
    TOKEN.CONTAINER = (BOXES[INNERKEY] === undefined) ? null : BOXES[INNERKEY].INDEX;
  });
  var EMPTYBOXES = REGIONS.filter(function (REGION) { return REGION.CLOSED === true; })
    .filter(function (REGION) {
      var BOXKEY = REGION.TOP + ':' + REGION.LEFT + ':' + REGION.BOTTOM + ':' + REGION.RIGHT;
      return BOXES[BOXKEY] === undefined;
    })
    .map(function (REGION) {
      return {
        DEPTH: REGION.DEPTH,
        CELLS: REGION.CELLS,
        CELL: { TOP: REGION.TOP, BOTTOM: REGION.BOTTOM, LEFT: REGION.LEFT, RIGHT: REGION.RIGHT },
        RECT: asciirectof(REGION, FRAME, BOUNDS, RULES)
      };
    });
  var UNLABELLED = FOUNDTOKENS.filter(function (TOKEN) {
    return WANT.some(function (ID) { return asciinamematch(ID, TOKEN); }) === false;
  }).map(function (TOKEN) {
    var REGIONINDEX = PART.REGIONOF[TOKEN.ROW + ':' + TOKEN.COL];
    return {
      TEXT: TOKEN.TEXT,
      ROW: TOKEN.ROW,
      COL: TOKEN.COL,
      CONTAINER: (REGIONINDEX === undefined) ? null : REGIONINDEX
    };
  });
  return {
    FRAME: FRAME,
    GRIDWIDTH: GRID.WIDTH,
    GRIDHEIGHT: GRID.HEIGHT,
    BOUNDS: BOUNDS,
    RULES: RULES,
    TOKENS: TOKENS,
    CONTAINERS: CONTAINERS,
    EMPTYBOXES: EMPTYBOXES,
    UNLABELLED: UNLABELLED,
    MISSING: MISSING,
    DUPLICATES: DUPLICATES,
    PLACED: TOKENS.length,
    WANTED: WANT.length
  };
}

function asciibyid(PLAN) {
  var MAP = {};
  PLAN.TOKENS.forEach(function (TOKEN) { MAP[TOKEN.ID] = TOKEN; });
  return MAP;
}

function asciiplace(OBJECTS, PLAN) {
  var MAP = asciibyid(PLAN);
  return (Array.isArray(OBJECTS) ? OBJECTS : []).map(function (OBJECT) {
    var ID = (OBJECT && OBJECT.ID !== undefined) ? OBJECT.ID : ((OBJECT && OBJECT.id !== undefined) ? OBJECT.id : null);
    var ITEM = (ID === null) ? null : (MAP[String(ID)] || MAP[asciistriphash(String(ID))] || null);
    var OUT = {};
    Object.keys(OBJECT || {}).forEach(function (KEY) { OUT[KEY] = OBJECT[KEY]; });
    if (!ITEM) {
      OUT.PLACED = false;
      return OUT;
    }
    OUT.X = ITEM.RECT.LEFT;
    OUT.Y = ITEM.RECT.TOP;
    OUT.LEFT = ITEM.RECT.LEFT;
    OUT.TOP = ITEM.RECT.TOP;
    OUT.WIDTH = ITEM.RECT.WIDTH;
    OUT.HEIGHT = ITEM.RECT.HEIGHT;
    OUT.RIGHT = ITEM.RECT.LEFT + ITEM.RECT.WIDTH;
    OUT.BOTTOM = ITEM.RECT.TOP + ITEM.RECT.HEIGHT;
    OUT.PLACED = true;
    OUT.CONTAINED = ITEM.CONTAINED;
    return OUT;
  });
}

function asciiids(OBJECTS) {
  return (Array.isArray(OBJECTS) ? OBJECTS : []).reduce(function (ACC, OBJECT) {
    if (!OBJECT || typeof OBJECT !== 'object') return ACC;
    var ID = (OBJECT.ID !== undefined) ? OBJECT.ID : OBJECT.id;
    if (ID === undefined || ID === null) return ACC;
    var TEXT = String(ID);
    if (ACC.indexOf(TEXT) !== -1) return ACC;
    return ACC.concat([TEXT]);
  }, []);
}
