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
    // A bracketed mark is always a name. A bare run of word characters is a name
    // too — unless it sits between wall characters, in which case it is written
    // INTO the border (a measure such as 400px or 50%) and must not open a hole in
    // the wall it belongs to.
    if (TOKEN.BRACKETED !== true) {
      var LINE = GRID.ROWS[TOKEN.ROW] || '';
      var BEFORE = TOKEN.COL > 0 ? LINE.charAt(TOKEN.COL - 1) : '';
      var AFTER = TOKEN.ENDCOL < LINE.length ? LINE.charAt(TOKEN.ENDCOL) : '';
      if (asciiiswall(BEFORE) || asciiiswall(AFTER)) return;
    }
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

function asciiplan(TEXT, IDS, GIVENBOUNDS, GIVENRULES, VIEWPORT) {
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
  var MEASURES = asciimeasures(GRID);
  // a measure belongs to the border it is written in: a width runs along a
  // horizontal wall and replaces those cells, a height sits on a vertical wall and
  // only its anchor cell is the border — the rest is annotation inside the object
  MEASURES.forEach(function (M) {
    // Every cell a token occupies is wall, or the border it is written into would be
    // broken by its own characters and the region inside would leak.
    var alongwall = M.AXIS === 'width';
    if (M.AXIS === 'height') {
      var WALLS = 0;
      var SCAN = 0;
      var LINE = GRID.ROWS[M.ROW] || '';
      while (SCAN < LINE.length) { if (asciiiswall(LINE.charAt(SCAN))) WALLS = WALLS + 1; SCAN = SCAN + 1; }
      alongwall = LINE.length > 0 && WALLS > (LINE.length / 2);
    }
    var C = M.COL;
    while (C < M.END) { KINDS[M.ROW + ':' + C] = 'wall'; C = C + 1; }
    if (alongwall === false) {
      // inside an object, a vertical token is annotation: only its anchor is border
      var BACK = M.COL + 1;
      while (BACK < M.END) { KINDS[M.ROW + ':' + BACK] = 'space'; BACK = BACK + 1; }
    }
  });
  var FRAME = asciiframe(GRID, KINDS);
  if (FRAME === null) throw asciifail('DESIGN_FRAMELESS', 'the design carries no wall character');
  var PART = asciipartition(GRID, KINDS, RULES);
  var REGIONS = asciidepths(PART.REGIONS);
  // who owns each stated dimension: the narrowest wall it is written in
  var OWNED = asciimeasureowners(MEASURES.filter(function (M) {
    return M.AXIS === 'width' || M.AXIS === 'height';
  }), REGIONS, FRAME);
  var FRAMESTATED = asciiframeworkmeasures(OWNED, FRAME);
  // When the outermost wall states an extent, that becomes the object's box: the
  // walls describe the object being relayed out, and everything drawn inside it is
  // relative to what the frame now says — never to the box it happened to have.
  if (FRAMESTATED.WIDTH !== null || FRAMESTATED.HEIGHT !== null) {
    var VPW = (VIEWPORT && Number(VIEWPORT.WIDTH) > 0) ? Number(VIEWPORT.WIDTH) : (BOUNDS.RIGHT - BOUNDS.LEFT);
    var VPH = (VIEWPORT && Number(VIEWPORT.HEIGHT) > 0) ? Number(VIEWPORT.HEIGHT) : (BOUNDS.BOTTOM - BOUNDS.TOP);
    var FW = FRAMESTATED.WIDTH === null ? (BOUNDS.RIGHT - BOUNDS.LEFT)
      : (FRAMESTATED.WIDTH.UNIT === 'px' ? FRAMESTATED.WIDTH.VALUE : FRAMESTATED.WIDTH.VALUE * VPW / 100);
    var FH = FRAMESTATED.HEIGHT === null ? (BOUNDS.BOTTOM - BOUNDS.TOP)
      : (FRAMESTATED.HEIGHT.UNIT === 'px' ? FRAMESTATED.HEIGHT.VALUE : FRAMESTATED.HEIGHT.VALUE * VPH / 100);
    BOUNDS = { LEFT: BOUNDS.LEFT, TOP: BOUNDS.TOP, RIGHT: BOUNDS.LEFT + Math.round(FW), BOTTOM: BOUNDS.TOP + Math.round(FH) };
  }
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
    // the box the label names, and what its walls state about it
    var OBJECTBOX = (CHAIN.length > 0) ? CHAIN[0]
      : ((REGION !== null && REGION.CLOSED === true)
        ? { TOP: REGION.TOP, BOTTOM: REGION.BOTTOM, LEFT: REGION.LEFT, RIGHT: REGION.RIGHT }
        : { TOP: CELL.TOP, BOTTOM: CELL.BOTTOM, LEFT: CELL.LEFT, RIGHT: CELL.RIGHT });
    // A dimension states the extent of a DRAWN object, so it binds to a box: a bare
    // label has no walls of its own and never inherits the frame's measure.
    var STATED = (CHAIN.length === 0) ? { WIDTH: null, HEIGHT: null } : asciimeasuresfor(OWNED, OBJECTBOX);
    var PARENTBOX = (CHAIN.length > 1) ? CHAIN[1] : null;
    var PARENTRECT = (PARENTBOX === null) ? null : asciirectof(PARENTBOX, FRAME, BOUNDS, RULES);
    var BASEW = (PARENTRECT !== null) ? PARENTRECT.WIDTH : (BOUNDS.RIGHT - BOUNDS.LEFT);
    var BASEH = (PARENTRECT !== null) ? PARENTRECT.HEIGHT : (BOUNDS.BOTTOM - BOUNDS.TOP);
    var CHOSEN = (RULES.rectify === 'container' && CONTAINERRECT !== null) ? CONTAINERRECT : LABELRECT;
    CHOSEN = asciiapplymeasure(CHOSEN, STATED.WIDTH, BASEW, BASEH);
    CHOSEN = asciiapplymeasure(CHOSEN, STATED.HEIGHT, BASEW, BASEH);
    TOKENS.push({
      ID: String(ID),
      TEXT: TOKEN.TEXT,
      BRACKETED: TOKEN.BRACKETED,
      CELL: CELL,
      CONTAINER: (REGION === null || REGION.CLOSED !== true) ? null : REGION.INDEX,
      CONTAINED: CONTAINED,
      DEPTH: (CHAIN.length === 0) ? 0 : CHAIN.length - 1,
      CHAIN: CHAIN,
      STATED: STATED,
      RECT: CHOSEN,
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
    MEASURES: MEASURES,
    FRAMESTATED: FRAMESTATED,
    FRAMEMEASURE: FRAMESTATED,
    OWNED: OWNED,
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

// The parsed drawing becomes drawing orders: a placed object carries the rect
// the design gave it (relative to the frame, in pixels of the subject's own
// box), and an order is what the single drawing primitive consumes — id, parent,
// x, y, width, height, z. Nothing here writes style properties: the language
// ends at geometry, and the render actor decides how geometry reaches the screen.
function asciiorders(PLACED, PLAN, ROOTID, VIEWPORT) {
  var MAP = asciibyid(PLAN);
  var ORDERS = (Array.isArray(PLACED) ? PLACED : []).reduce(function (ACC, OBJECT) {
    if (!OBJECT || OBJECT.PLACED !== true) return ACC;
    var ID = (OBJECT.ID !== undefined) ? OBJECT.ID : OBJECT.id;
    if (ID === undefined || ID === null || String(ID).length === 0) return ACC;
    var TOKEN = MAP[String(ID)] || MAP[asciistriphash(String(ID))] || null;
    var DEPTH = (TOKEN === null) ? 0 : (typeof TOKEN.DEPTH === 'number' ? TOKEN.DEPTH : 0);
    var Z = (typeof OBJECT.Z === 'number' && isFinite(OBJECT.Z)) ? OBJECT.Z : DEPTH;
    var PARENT = (typeof OBJECT.PARENT === 'string' && OBJECT.PARENT.length > 0)
      ? OBJECT.PARENT : (typeof ROOTID === 'string' && ROOTID.length > 0 ? ROOTID : null);
    var ORDER = {
      ID: String(ID),
      X: OBJECT.X, Y: OBJECT.Y,
      WIDTH: OBJECT.WIDTH, HEIGHT: OBJECT.HEIGHT,
      Z: Z
    };
    if (PARENT !== null) ORDER.PARENT = PARENT;
    return ACC.concat([ORDER]);
  }, []);
  // the outermost object is not resized — unless its own wall says so, and then a
  // percentage of the frame is a percentage of the viewport, not of itself
  var STATED = (PLAN && PLAN.FRAMEMEASURE) ? PLAN.FRAMEMEASURE : null;
  if (ROOTID !== null && ROOTID !== undefined && STATED !== null &&
      (STATED.WIDTH !== null || STATED.HEIGHT !== null)) {
    // the parse already rebased the bounds to what the frame states
    var B = PLAN.BOUNDS;
    ORDERS.unshift({
      ID: String(ROOTID), X: B.LEFT, Y: B.TOP,
      WIDTH: B.RIGHT - B.LEFT, HEIGHT: B.BOTTOM - B.TOP,
      Z: 0, PARENT: null
    });
  }
  return ORDERS;
}

// A measure written into a wall states the extent of the object that wall bounds:
// "|---400px-----|" is four hundred pixels wide, "|----50%------|" is half of the
// box that contains it — half of the viewport when it is the outermost frame. The
// characters of a measure are wall, not content: the border keeps running through
// them, so enclosure still reads. Without a measure, a wall's cell count against
// the outer frame's cell count is the proportion, and the outer frame itself is
// one hundred percent of the object that was passed.
// Dimensions are stated with a token of their own, and the token says which axis it
// measures, so nothing has to be guessed from the neighbours:
//   <400px>  <50%>   a horizontal dimension, the width of the object whose wall it
//                     is written in — it replaces cells of that wall
//   {400px}  {50%}   a vertical dimension, the height of that object — it sits at the
//                     wall and reads down the side it belongs to
// Pixels are pixels. A percentage is of the containing box, or of the viewport when
// it is written on the outermost frame.
function asciisdigits(TEXT) {
  if (TEXT.length === 0) return false;
  var I = 0;
  while (I < TEXT.length) {
    if (!(TEXT.charAt(I) >= '0' && TEXT.charAt(I) <= '9')) return false;
    I = I + 1;
  }
  return true;
}

function asciimeasureat(LINE, COL) {
  var OPEN = LINE.charAt(COL);
  var CLOSE = OPEN === '<' ? '>' : (OPEN === '{' ? '}' : '');
  if (CLOSE === '') return null;
  var AT = COL + 1;
  while (AT < LINE.length && LINE.charAt(AT) !== CLOSE) AT = AT + 1;
  if (AT >= LINE.length) return null;
  var BODY = LINE.slice(COL + 1, AT);
  if (BODY.length < 2 || BODY.length > 7) return null;
  var UNIT = null;
  var DIGITS = BODY;
  if (BODY.charAt(BODY.length - 1) === '%') {
    UNIT = 'percent';
    DIGITS = BODY.slice(0, BODY.length - 1);
  } else if (BODY.charAt(BODY.length - 1) === 'x' && BODY.charAt(BODY.length - 2) === 'p') {
    UNIT = 'px';
    DIGITS = BODY.slice(0, BODY.length - 2);
  }
  if (UNIT === null || !asciisdigits(DIGITS)) return null;
  var VALUE = Number(DIGITS);
  if (!(VALUE > 0)) return null;
  return {
    LENGTH: AT - COL + 1, VALUE: VALUE, UNIT: UNIT,
    AXIS: OPEN === '<' ? 'width' : 'height'
  };
}

function asciimeasures(GRID) {
  var OUT = [];
  var ROW = 0;
  while (ROW < GRID.HEIGHT) {
    var LINE = GRID.ROWS[ROW];
    var COL = 0;
    while (COL < LINE.length) {
      var READ = asciimeasureat(LINE, COL);
      if (READ === null) { COL = COL + 1; continue; }
      OUT.push({ ROW: ROW, COL: COL, END: COL + READ.LENGTH, VALUE: READ.VALUE, UNIT: READ.UNIT, AXIS: READ.AXIS });
      COL = COL + READ.LENGTH;
    }
    ROW = ROW + 1;
  }
  return OUT;
}

// The measure that belongs to an object: the horizontal token is written in its top
// or bottom wall, the vertical token along its left or right side. A region is the
// interior of a box, so its wall is the ring just outside; a box named by its walls
// (the frame) matches on its own rows and columns.
function ascimeasurefor(MEASURES, BOX) {
  var W = null;
  var H = null;
  if (BOX === null) return { WIDTH: null, HEIGHT: null };
  MEASURES.forEach(function (M) {
    var ONTOP = M.ROW === BOX.TOP || M.ROW === BOX.BOTTOM ||
      M.ROW === BOX.TOP - 1 || M.ROW === BOX.BOTTOM + 1;
    var INX = M.COL >= BOX.LEFT - 1 && M.END <= BOX.RIGHT + 2;
    if (M.AXIS === 'width' && ONTOP && INX && W === null) W = M;
    var ONSIDE = M.COL === BOX.LEFT || M.COL === BOX.RIGHT ||
      M.COL === BOX.LEFT - 1 || M.COL === BOX.RIGHT + 1;
    var INY = M.ROW >= BOX.TOP - 1 && M.ROW <= BOX.BOTTOM + 1;
    if (M.AXIS === 'height' && INY && H === null &&
        (ONSIDE || (M.ROW === BOX.TOP - 1 || M.ROW === BOX.BOTTOM + 1))) H = M;
  });
  return { WIDTH: W, HEIGHT: H };
}

// A wall run can belong to several objects at once: the top wall of the topmost
// boxes IS the frame. A dimension therefore belongs to the narrowest wall that
// contains it, and no wider one — otherwise a sheet that states a pane's width
// silently restates the whole board's.
function asciimeasureowners(MEASURES, REGIONS, FRAME) {
  var OWNED = [];
  MEASURES.forEach(function (M) {
    var BEST = null;
    var BESTSPAN = Infinity;
    // a height written on a band's wall belongs to every box hanging from that wall
    var SHARED = [];
    REGIONS.forEach(function (REGION) {
      if (REGION.CLOSED !== true) return;
      var span = M.AXIS === 'width' ? REGION.RIGHT - REGION.LEFT + 1 : REGION.BOTTOM - REGION.TOP + 1;
      // A wall a dimension is written into measures the object that hangs BELOW it
      // (for a width) or to its RIGHT (for a height). A divider between two bands
      // belongs to the band underneath, never to the one it closes.
      var owns = M.AXIS === 'width'
        ? (M.ROW === REGION.TOP || M.ROW === REGION.TOP - 1)
        : (M.COL === REGION.LEFT || M.COL === REGION.LEFT - 1);
      // A height written into a band's top wall measures the whole band: every box that
      // starts at that row receives it, so the design states a row's height once instead
      // of repeating a mark inside each cell of the band.
      var onwall = M.AXIS === 'height' && (M.ROW === REGION.TOP || M.ROW === REGION.TOP - 1);
      if (onwall) owns = true;
      var onaxis = M.AXIS === 'width'
        ? (M.COL >= REGION.LEFT - 1 && M.END <= REGION.RIGHT + 2)
        : (onwall ? true : (M.ROW >= REGION.TOP - 1 && M.ROW <= REGION.BOTTOM + 2));
      if (!onaxis) return;
      if (onwall) {
        SHARED.push({ KIND: 'box', OWNS: true, TOP: REGION.TOP, BOTTOM: REGION.BOTTOM, LEFT: REGION.LEFT, RIGHT: REGION.RIGHT });
        return;
      }
      if (owns === false && (BEST !== null && (BEST.OWNS === true || span >= BESTSPAN))) return;
      if (owns === true && BEST !== null && BEST.OWNS === true && span >= BESTSPAN) return;
      BEST = { KIND: 'box', OWNS: owns, TOP: REGION.TOP, BOTTOM: REGION.BOTTOM, LEFT: REGION.LEFT, RIGHT: REGION.RIGHT };
      BESTSPAN = span;
    });
    var framespan = M.AXIS === 'width' ? FRAME.RIGHT - FRAME.LEFT + 1 : FRAME.BOTTOM - FRAME.TOP + 1;
    var onframe = M.AXIS === 'width'
      ? (M.ROW === FRAME.TOP || M.ROW === FRAME.BOTTOM) && M.COL >= FRAME.LEFT && M.END <= FRAME.RIGHT + 1
      : (M.COL === FRAME.LEFT || M.COL === FRAME.RIGHT) && M.ROW >= FRAME.TOP && M.ROW <= FRAME.BOTTOM;
    if (onframe && BEST === null) BEST = { KIND: 'frame', OWNS: true, TOP: FRAME.TOP, BOTTOM: FRAME.BOTTOM, LEFT: FRAME.LEFT, RIGHT: FRAME.RIGHT };
    if (SHARED.length > 0) {
      SHARED.forEach(function (BOX) { OWNED.push({ MEASURE: M, OWNER: BOX }); });
      return;
    }
    OWNED.push({ MEASURE: M, OWNER: BEST });
  });
  return OWNED;
}

function asciimeasuresfor(OWNED, BOX) {
  var W = null;
  var H = null;
  if (BOX === null) return { WIDTH: null, HEIGHT: null };
  OWNED.forEach(function (ENTRY) {
    var M = ENTRY.MEASURE;
    var O = ENTRY.OWNER;
    if (O === null) return;
    if (O.TOP !== BOX.TOP || O.BOTTOM !== BOX.BOTTOM || O.LEFT !== BOX.LEFT || O.RIGHT !== BOX.RIGHT) return;
    if (M.AXIS === 'width' && W === null) W = M;
    if (M.AXIS === 'height' && H === null) H = M;
  });
  return { WIDTH: W, HEIGHT: H };
}

// The dimensions written on the frame itself, and only those: a token that also
// lies inside a narrower box belongs to that box, not to the object being drawn.
function asciiframeworkmeasures(OWNED, FRAME) {
  var W = null;
  var H = null;
  OWNED.forEach(function (ENTRY) {
    var O = ENTRY.OWNER;
    if (O === null || O.KIND !== 'frame') return;
    if (ENTRY.MEASURE.AXIS === 'width' && W === null) W = ENTRY.MEASURE;
    if (ENTRY.MEASURE.AXIS === 'height' && H === null) H = ENTRY.MEASURE;
  });
  return { WIDTH: W, HEIGHT: H };
}

function asciiapplymeasure(RECT, MEASURE, BASEW, BASEH) {
  if (RECT === null || MEASURE === null) return RECT;
  var PX = MEASURE.UNIT === 'px' ? Math.round(MEASURE.VALUE)
    : Math.round(MEASURE.VALUE * (MEASURE.AXIS === 'width' ? BASEW : BASEH) / 100);
  if (!(PX > 0)) return RECT;
  var OUT = { LEFT: RECT.LEFT, TOP: RECT.TOP, WIDTH: RECT.WIDTH, HEIGHT: RECT.HEIGHT };
  if (MEASURE.AXIS === 'width') OUT.WIDTH = Math.min(PX, BASEW);
  else OUT.HEIGHT = Math.min(PX, BASEH);
  return OUT;
}

// Which drawn objects are smaller than what they hold. The engine does not invent
// placement here: a band that cannot hold its content is a defect of the DRAWING, so
// it is reported on the field for the design to fix, and the object keeps the rect the
// sheet stated (with overflow, which is what a band that is too short must do).
function asciicropreport(PLACED, OBJECTS) {
  var FLOORS = {};
  (Array.isArray(OBJECTS) ? OBJECTS : []).forEach(function (OBJECT) {
    if (!OBJECT) return;
    var ID = (OBJECT.ID !== undefined) ? OBJECT.ID : OBJECT.id;
    if (ID === undefined || ID === null) return;
    var SCROLLH = Number(OBJECT.SCROLLHEIGHT) || 0;
    var SCROLLW = Number(OBJECT.SCROLLWIDTH) || 0;
    FLOORS[String(ID)] = { H: SCROLLH, W: SCROLLW };
  });
  return (Array.isArray(PLACED) ? PLACED : []).reduce(function (ACC, OBJECT) {
    if (!OBJECT || OBJECT.PLACED !== true) return ACC;
    var FLOOR = FLOORS[String(OBJECT.ID)] || { H: 0, W: 0 };
    var SHORT = FLOOR.H > OBJECT.HEIGHT + 1 ? FLOOR.H - OBJECT.HEIGHT : 0;
    var NARROW = FLOOR.W > OBJECT.WIDTH + 1 ? FLOOR.W - OBJECT.WIDTH : 0;
    if (SHORT === 0 && NARROW === 0) return ACC;
    return ACC.concat([{ ID: String(OBJECT.ID), NEEDSHEIGHT: SHORT, NEEDSWIDTH: NARROW }]);
  }, []);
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
// RELATIONS -- what the drawing says about how objects sit relative to each other.
// Positions are a by-product; the deliverable is the relation graph.
// No regular expressions. ES5.

var RELDEFAULTS = Object.freeze({
  adjacentgap: 2,
  tolwidth: 1,
  tolcenter: 1,
  minband: 2,
  topoverlap: 0.5
});

function relrules(GIVEN) {
  var OUT = {};
  Object.keys(RELDEFAULTS).forEach(function (KEY) {
    OUT[KEY] = (GIVEN && GIVEN[KEY] !== undefined) ? GIVEN[KEY] : RELDEFAULTS[KEY];
  });
  return OUT;
}

function relparentbox(CHAIN, PLAN) {
  var FRAME = (PLAN && PLAN.FRAME) ? PLAN.FRAME : null;
  var INDEX = 1;
  while (INDEX < CHAIN.length && relisframebox(CHAIN[INDEX], FRAME)) INDEX = INDEX + 1;
  if (INDEX >= CHAIN.length) return -1;
  var HIT = relboxindex(PLAN, CHAIN[INDEX]);
  return HIT === null ? -1 : HIT;
}

function relisframebox(BOX, FRAME) {
  if (!BOX || !FRAME) return false;
  return BOX.TOP <= FRAME.TOP + 1 && BOX.BOTTOM >= FRAME.BOTTOM - 1 &&
    BOX.LEFT <= FRAME.LEFT + 1 && BOX.RIGHT >= FRAME.RIGHT - 1;
}

function relnode(TOKEN, PLAN) {
  // A label inside a closed box NAMES that box: the walls are the object, so its
  // extent is the box and not the single line of text drawn inside it. A bare
  // label keeps its own cells. The parent is the next box out, which is what
  // makes two sibling objects relatable at all.
  var CHAIN = Array.isArray(TOKEN.CHAIN) ? TOKEN.CHAIN : [];
  var FRAME = (PLAN && PLAN.FRAME) ? PLAN.FRAME : null;
  // A label inside a closed box NAMES that box: the walls are the object, so its
  // extent is the box and not the line of text drawn inside it. A bare label, or one
  // whose only enclosing wall is the frame, keeps its own cells.
  var OWNED = CHAIN.length > 0 && !relisframebox(CHAIN[0], FRAME);
  var EXTENT = OWNED ? CHAIN[0] : TOKEN.CELL;
  return {
    ID: TOKEN.ID,
    ROW: EXTENT.TOP, ENDROW: EXTENT.BOTTOM,
    COL: EXTENT.LEFT, ENDCOL: EXTENT.RIGHT,
    WIDTH: EXTENT.RIGHT - EXTENT.LEFT + 1,
    LABELROW: TOKEN.CELL.TOP,
    CONTAINER: TOKEN.CONTAINER,
    // Siblings are objects inside the same enclosing wall. The frame's interior is
    // the frame, so an object whose only enclosing wall is the frame groups with the
    // other top-level objects instead of standing apart.
    PARENTBOX: relparentbox(CHAIN, PLAN),
    DEPTH: TOKEN.DEPTH,
    CHAIN: TOKEN.CHAIN
  };
}

function relboxindex(PLAN, BOX) {
  var HIT = PLAN.CONTAINERS.filter(function (C) {
    return C.CELL.TOP === BOX.TOP && C.CELL.BOTTOM === BOX.BOTTOM &&
      C.CELL.LEFT === BOX.LEFT && C.CELL.RIGHT === BOX.RIGHT;
  });
  return HIT.length === 0 ? null : HIT[0].INDEX;
}

function relparent(NODE, PLAN) {
  if (!NODE.CHAIN || NODE.CHAIN.length < 2) return { INDEX: null, FRACTION: null, CELL: null };
  var OUTER = NODE.CHAIN[1];
  var INDEX = relboxindex(PLAN, OUTER);
  var BOX = (INDEX === null) ? null : relcontainerof(PLAN, INDEX);
  return {
    INDEX: INDEX,
    CELL: OUTER,
    FRACTION: BOX === null ? null : relfraction(NODE, BOX)
  };
}

function relordered(PLAN) {
  return PLAN.TOKENS.map(function (TOKEN) { return relnode(TOKEN, PLAN); }).sort(function (A, B) {
    if (A.ROW !== B.ROW) return A.ROW - B.ROW;
    return A.COL - B.COL;
  });
}

function relbands(NODES) {
  var BANDS = [];
  var CURRENTROW = null;
  NODES.forEach(function (NODE) {
    if (CURRENTROW === null || NODE.ROW !== CURRENTROW) {
      BANDS.push({ ROW: NODE.ROW, IDS: [] });
      CURRENTROW = NODE.ROW;
    }
    BANDS[BANDS.length - 1].IDS.push(NODE.ID);
  });
  return BANDS;
}

function relgap(A, B) {
  if (B.COL > A.ENDCOL) return B.COL - A.ENDCOL - 1;
  if (A.COL > B.ENDCOL) return A.COL - B.ENDCOL - 1;
  return -1;
}

function relwidth(NODE) {
  return NODE.ENDCOL - NODE.COL + 1;
}

function relsamewidth(A, B, RULES) {
  return Math.abs(relwidth(A) - relwidth(B)) <= RULES.tolwidth;
}

function relcontainerof(PLAN, INDEX) {
  var HIT = PLAN.CONTAINERS.filter(function (C) { return C.INDEX === INDEX; });
  return HIT.length === 0 ? null : HIT[0];
}

function relcentre(LEFT, RIGHT) {
  return (LEFT + RIGHT) / 2;
}

function relfraction(NODE, CONTAINER) {
  if (!CONTAINER) return null;
  var W = CONTAINER.CELL.RIGHT - CONTAINER.CELL.LEFT + 1;
  var H = CONTAINER.CELL.BOTTOM - CONTAINER.CELL.TOP + 1;
  if (W <= 0 || H <= 0) return null;
  // the object's share of its container on both axes: the drawing states size
  // as a proportion of the surrounding walls, never in pixels
  return {
    x: Math.round((NODE.COL - CONTAINER.CELL.LEFT) * 1000 / W) / 1000,
    y: Math.round((NODE.ROW - CONTAINER.CELL.TOP) * 1000 / H) / 1000,
    w: Math.round(relwidth(NODE) * 1000 / W) / 1000,
    h: Math.round(relheight(NODE) * 1000 / H) / 1000
  };
}

function relheight(NODE) {
  return (NODE.ENDROW === undefined ? NODE.ROW : NODE.ENDROW) - NODE.ROW + 1;
}

function relbottom(NODE) {
  return NODE.ENDROW === undefined ? NODE.ROW : NODE.ENDROW;
}

// The spatial awareness of the language: two objects are beside one another when
// their boxes overlap on one axis and are separated on the other, and the counted
// cells between the walls are the gap. Being inside the same enclosing wall is
// what makes them comparable at all.
function relsharesrows(A, B) {
  return A.ROW <= B.ENDROW && B.ROW <= A.ENDROW;
}

function relsharescols(A, B) {
  return A.COL <= B.ENDCOL && B.COL <= A.ENDCOL;
}

function relsiblings(NODES, NODE) {
  return NODES.filter(function (OTHER) {
    return OTHER.ID !== NODE.ID && OTHER.PARENTBOX === NODE.PARENTBOX;
  });
}

function relneighbours(NODES, NODE, RULES) {
  var SIBLINGS = relsiblings(NODES, NODE);
  var LEFT = null;
  var RIGHT = null;
  SIBLINGS.filter(function (OTHER) {
    return relsharesrows(OTHER, NODE);
  }).forEach(function (OTHER) {
    if (OTHER.ENDCOL < NODE.COL) {
      if (LEFT === null || OTHER.COL > LEFT.COL) LEFT = OTHER;
    }
    if (OTHER.COL > NODE.ENDCOL) {
      if (RIGHT === null || OTHER.COL < RIGHT.COL) RIGHT = OTHER;
    }
  });
  var ABOVE = null;
  var BELOW = null;
  SIBLINGS.filter(function (OTHER) {
    return relsharescols(OTHER, NODE);
  }).forEach(function (OTHER) {
    if (OTHER.ENDROW < NODE.ROW) {
      if (ABOVE === null || OTHER.ENDROW > ABOVE.ENDROW) ABOVE = OTHER;
    }
    if (OTHER.ROW > NODE.ENDROW) {
      if (BELOW === null || OTHER.ROW < BELOW.ROW) BELOW = OTHER;
    }
  });
  return {
    LEFT: LEFT, RIGHT: RIGHT, ABOVE: ABOVE, BELOW: BELOW,
    GAPLEFT: LEFT === null ? null : relgap(LEFT, NODE),
    GAPRIGHT: RIGHT === null ? null : relgap(NODE, RIGHT),
    GAPUP: ABOVE === null ? null : NODE.ROW - relbottom(ABOVE) - 1,
    GAPDOWN: BELOW === null ? null : BELOW.ROW - relbottom(NODE) - 1
  };
}

function relbandfacts(NODES, BAND, RULES) {
  var MEMBERS = BAND.IDS.map(function (ID) {
    return NODES.filter(function (NODE) { return NODE.ID === ID; })[0];
  }).sort(function (A, B) { return A.COL - B.COL; });
  var GAPS = [];
  var I = 1;
  while (I < MEMBERS.length) {
    GAPS.push(relgap(MEMBERS[I - 1], MEMBERS[I]));
    I = I + 1;
  }
  var EQUALSPACING = GAPS.length > 0 && GAPS.every(function (G) {
    return Math.abs(G - GAPS[0]) <= 1;
  });
  var WIDTHS = MEMBERS.map(relwidth);
  var EQUALWIDTHS = WIDTHS.length > 1 && WIDTHS.every(function (W) {
    return Math.abs(W - WIDTHS[0]) <= RULES.tolwidth;
  });
  return {
    ROW: BAND.ROW,
    IDS: BAND.IDS,
    COUNT: MEMBERS.length,
    GAPS: GAPS,
    EQUALSPACING: EQUALSPACING,
    EQUALWIDTHS: EQUALWIDTHS,
    SPAN: MEMBERS.length === 0 ? null : {
      LEFT: MEMBERS[0].COL,
      RIGHT: MEMBERS[MEMBERS.length - 1].ENDCOL
    }
  };
}

function relcontainers(NODES, PLAN, RULES) {
  return PLAN.CONTAINERS.map(function (CONTAINER) {
    var INNER = NODES.filter(function (NODE) { return NODE.CONTAINER === CONTAINER.INDEX; });
    var ROWS = [];
    INNER.sort(function (A, B) { return A.ROW - B.ROW || A.COL - B.COL; }).forEach(function (NODE) {
      if (ROWS.length === 0 || ROWS[ROWS.length - 1] !== NODE.ROW) ROWS.push(NODE.ROW);
    });
    var CENTRE = relcentre(CONTAINER.CELL.LEFT, CONTAINER.CELL.RIGHT);
    var BANDS = relbands(INNER).map(function (BAND) { return relbandfacts(NODES, BAND, RULES); });
    var WIDTHS = INNER.map(relwidth);
    var WIDEST = WIDTHS.length === 0 ? null : Math.max.apply(null, WIDTHS);
    var NARROWEST = WIDTHS.length === 0 ? null : Math.min.apply(null, WIDTHS);
    return {
      INDEX: CONTAINER.INDEX,
      DEPTH: CONTAINER.DEPTH,
      CELL: CONTAINER.CELL,
      RECT: CONTAINER.RECT,
      CELLS: CONTAINER.CELLS,
      WIDTHCELLS: CONTAINER.CELL.RIGHT - CONTAINER.CELL.LEFT + 1,
      HEIGHTCELLS: CONTAINER.CELL.BOTTOM - CONTAINER.CELL.TOP + 1,
      CHILDREN: INNER.map(function (NODE) { return NODE.ID; }),
      CHILDCOUNT: INNER.length,
      ROWS: ROWS.length,
      BANDS: BANDS,
      WIDEST: WIDEST,
      NARROWEST: NARROWEST,
      CENTRE: CENTRE,
      CENTREDLABELS: INNER.filter(function (NODE) {
        return Math.abs(relcentre(NODE.COL, NODE.ENDCOL) - CENTRE) <= RULES.tolcenter;
      }).map(function (NODE) { return NODE.ID; })
    };
  });
}

function relrelate(PLAN, GIVENRULES) {
  var RULES = relrules(GIVENRULES);
  var NODES = relordered(PLAN);
  var BANDS = relbands(NODES).map(function (BAND) { return relbandfacts(NODES, BAND, RULES); });
  var BYID = {};
  NODES.forEach(function (NODE, INDEX) { NODE.ORDER = INDEX; BYID[NODE.ID] = NODE; });
  var EDGES = NODES.map(function (NODE) {
    var CONTAINER = relcontainerof(PLAN, NODE.CONTAINER);
    var NEAR = relneighbours(NODES, NODE, RULES);
    var BAND = null;
    BANDS.forEach(function (CANDIDATE) {
      if (CANDIDATE.IDS.indexOf(NODE.ID) !== -1) BAND = CANDIDATE;
    });
    var SIBLINGS = NODES.filter(function (OTHER) {
      return OTHER.CONTAINER === NODE.CONTAINER && OTHER.ID !== NODE.ID;
    });
    var PARENT = relparent(NODE, PLAN);
    var PEERSLEFT = SIBLINGS.filter(function (OTHER) {
      return OTHER.COL === NODE.COL && OTHER.ROW !== NODE.ROW;
    }).map(function (OTHER) { return OTHER.ID; });
    var PEERSRIGHT = SIBLINGS.filter(function (OTHER) {
      return OTHER.ENDCOL === NODE.ENDCOL && OTHER.ROW !== NODE.ROW;
    }).map(function (OTHER) { return OTHER.ID; });
    var PEERSWIDTH = SIBLINGS.filter(function (OTHER) {
      return relsamewidth(OTHER, NODE, RULES);
    }).map(function (OTHER) { return OTHER.ID; });
    return {
      ID: NODE.ID,
      ORDER: NODE.ORDER,
      CONTAINER: NODE.CONTAINER,
      DEPTH: NODE.DEPTH,
      WIDTH: relwidth(NODE),
      BANDROW: NODE.ROW,
      BANDCOUNT: BAND === null ? 1 : BAND.COUNT,
      BANDEQUALSPACING: BAND === null ? false : BAND.EQUALSPACING,
      NEXT: NEAR.RIGHT === null ? null : NEAR.RIGHT.ID,
      PREV: NEAR.LEFT === null ? null : NEAR.LEFT.ID,
      NEXTGAP: NEAR.GAPRIGHT,
      PREVGAP: NEAR.GAPLEFT,
      ADJACENTRIGHT: NEAR.GAPRIGHT !== null && NEAR.GAPRIGHT <= RULES.adjacentgap,
      ADJACENTLEFT: NEAR.GAPLEFT !== null && NEAR.GAPLEFT <= RULES.adjacentgap,
      ABOVE: NEAR.ABOVE === null ? null : NEAR.ABOVE.ID,
      BELOW: NEAR.BELOW === null ? null : NEAR.BELOW.ID,
      ROWGAPUP: NEAR.GAPUP,
      ROWGAPDOWN: NEAR.GAPDOWN,
      ALIGNLEFTWITH: PEERSLEFT,
      ALIGNRIGHTWITH: PEERSRIGHT,
      SAMEWIDTHAS: PEERSWIDTH,
      SIBLINGS: SIBLINGS.length,
      PARENTBOX: PARENT.INDEX,
      PARENTFRACTION: PARENT.FRACTION,
      FRACTION: relfraction(NODE, { CELL: PLAN.FRAME }),
      CENTREDINCONTAINER: CONTAINER === null ? false :
        Math.abs(relcentre(NODE.COL, NODE.ENDCOL) - relcentre(CONTAINER.CELL.LEFT, CONTAINER.CELL.RIGHT)) <= RULES.tolcenter
    };
  });
  return {
    RULES: RULES,
    ORDER: NODES.map(function (NODE) { return NODE.ID; }),
    BANDS: BANDS,
    EDGES: EDGES,
    CONTAINERS: relcontainers(NODES, PLAN, RULES)
  };
}
