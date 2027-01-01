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
  rectify: 'container',
  requireclosed: false,
  prefer: Object.freeze(['subject', 'own', 'side', 'frame', 'over'])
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

function asciikeyofbox(BOX) {
  return BOX.TOP + ':' + BOX.LEFT + ':' + BOX.BOTTOM + ':' + BOX.RIGHT;
}

function asciirectof(CELL, FRAME, BOUNDS, RULES) {
  var SPANW = FRAME.RIGHT - FRAME.LEFT;
  var SPANH = FRAME.BOTTOM - FRAME.TOP;
  if (SPANW <= 0 || SPANH <= 0) throw asciifail('FRAME_DEGENERATE', 'the frame spans no cells');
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

function asciisolvechain(CHAIN, OWNED, FRAME, BOUNDS, RULES, CACHE) {
  var RESOLVED = { ABSENT: true };
  var IDX = CHAIN.length - 1;
  while (IDX >= 0) {
    var BOX = CHAIN[IDX];
    var BKEY = asciikeyofbox(BOX);
    if (CACHE[BKEY] !== undefined) {
      RESOLVED = CACHE[BKEY];
      IDX = IDX - 1;
      continue;
    }
    var RAW = asciirectof(BOX, FRAME, BOUNDS, RULES);
    var BASEW = (RESOLVED.ABSENT !== true) ? RESOLVED.WIDTH : (BOUNDS.RIGHT - BOUNDS.LEFT);
    var BASEH = (RESOLVED.ABSENT !== true) ? RESOLVED.HEIGHT : (BOUNDS.BOTTOM - BOUNDS.TOP);
    var STATED = asciimeasuresfor(OWNED, BOX);
    var RECT = asciiapplymeasure(RAW, STATED.WIDTH, BASEW, BASEH);
    RECT = asciiapplymeasure(RECT, STATED.HEIGHT, BASEW, BASEH);
    CACHE[BKEY] = RECT;
    RESOLVED = RECT;
    IDX = IDX - 1;
  }
  return RESOLVED;
}

function asciilocalrect(BOX, PARENTBOX, RESOLVED, PARENTRESOLVED) {
  if (!PARENTBOX || !PARENTRESOLVED || PARENTRESOLVED.ABSENT === true) {
    return { LEFT: RESOLVED.LEFT, TOP: RESOLVED.TOP, WIDTH: RESOLVED.WIDTH, HEIGHT: RESOLVED.HEIGHT };
  }
  var PSPANW = PARENTBOX.RIGHT - PARENTBOX.LEFT + 1;
  var PSPANH = PARENTBOX.BOTTOM - PARENTBOX.TOP + 1;
  var LX = (PSPANW > 0) ? Math.round((BOX.LEFT - PARENTBOX.LEFT) * PARENTRESOLVED.WIDTH / PSPANW) : 0;
  var LY = (PSPANH > 0) ? Math.round((BOX.TOP - PARENTBOX.TOP) * PARENTRESOLVED.HEIGHT / PSPANH) : 0;
  if (LX < 0) LX = 0;
  if (LY < 0) LY = 0;
  if (LX + RESOLVED.WIDTH > PARENTRESOLVED.WIDTH) LX = Math.max(0, PARENTRESOLVED.WIDTH - RESOLVED.WIDTH);
  if (LY + RESOLVED.HEIGHT > PARENTRESOLVED.HEIGHT) LY = Math.max(0, PARENTRESOLVED.HEIGHT - RESOLVED.HEIGHT);
  return { LEFT: LX, TOP: LY, WIDTH: RESOLVED.WIDTH, HEIGHT: RESOLVED.HEIGHT };
}

function asciidiags() {
  var FOUND = [];
  return {
    LIST: FOUND,
    ADD: function (CODE, MESSAGE, ROW, COL, ID) {
      FOUND.push({ CODE: CODE, MESSAGE: MESSAGE, ROW: ROW, COL: COL, ID: ID === undefined ? '' : String(ID) });
    },
    THROWIFANY: function () {
      if (FOUND.length === 0) return;
      var ERR = new Error('[ASCII] language defects: ' + FOUND.map(function (D) {
        return D.CODE + ' at line ' + (D.ROW + 1) + ' character ' + (D.COL + 1) + (D.ID === '' ? '' : ' [' + D.ID + ']') + ' - ' + D.MESSAGE;
      }).join(' ; '));
      ERR.diagnostic = { KIND: 'ascii-language', CODE: 'LANGUAGE_DEFECTS', DIAGNOSTICS: FOUND };
      throw ERR;
    }
  };
}

function asciiswallrow(LINE, FRAME) {
  var AT = LINE.charAt(FRAME.LEFT);
  return AT === '+' || AT === '=';
}

function asciiframecheck(GRID, KINDS, FRAME, DIAG) {
  var TOPBREAK = -1;
  var BOTTOMBREAK = -1;
  var C = FRAME.LEFT;
  while (C <= FRAME.RIGHT) {
    if (asciikindof(GRID, KINDS, FRAME.TOP, C) !== 'wall' && TOPBREAK === -1) TOPBREAK = C;
    if (asciikindof(GRID, KINDS, FRAME.BOTTOM, C) !== 'wall' && BOTTOMBREAK === -1) BOTTOMBREAK = C;
    C = C + 1;
  }
  if (TOPBREAK !== -1) DIAG.ADD('WALL_BROKEN', 'the top wall stops being continuous at character ' + (TOPBREAK + 1), FRAME.TOP, TOPBREAK);
  if (BOTTOMBREAK !== -1) DIAG.ADD('WALL_BROKEN', 'the bottom wall stops being continuous at character ' + (BOTTOMBREAK + 1), FRAME.BOTTOM, BOTTOMBREAK);
  var R = FRAME.TOP + 1;
  while (R < FRAME.BOTTOM) {
    if (asciiswallrow(GRID.ROWS[R], FRAME)) {
      var LINE = GRID.ROWS[R];
      var C2 = FRAME.LEFT;
      while (C2 <= FRAME.RIGHT) {
        if (LINE.charAt(C2) === ' ') { C2 = C2 + 1; continue; }
        var RUNSTART = C2;
        while (C2 <= FRAME.RIGHT && LINE.charAt(C2) !== ' ') { C2 = C2 + 1; }
        var RUN = LINE.slice(RUNSTART, C2);
        var DASHED = false;
        var q = 0;
        while (q < RUN.length) { if (RUN.charAt(q) === '-') { DASHED = true; } q = q + 1; }
        if (DASHED === true && (RUN.charAt(0) !== '+' || RUN.charAt(RUN.length - 1) !== '+')) {
          DIAG.ADD('WALL_INCOMPLETE', 'a wall run starting here does not close with a corner', R, RUNSTART);
        }
      }
    } else if (asciikindof(GRID, KINDS, R, FRAME.LEFT) !== 'wall' || asciikindof(GRID, KINDS, R, FRAME.RIGHT) !== 'wall') {
      DIAG.ADD('BOX_UNCLOSED_SIDE', 'line ' + (R + 1) + ' has no wall on both sides of the frame', R, asciikindof(GRID, KINDS, R, FRAME.LEFT) !== 'wall' ? FRAME.LEFT : FRAME.RIGHT);
    }
    R = R + 1;
  }
}

function asciifactsof(GRID, FRAME, MEASURES) {
  var WALLROWS = [];
  var R = FRAME.TOP;
  while (R <= FRAME.BOTTOM) {
    if (R === FRAME.TOP || R === FRAME.BOTTOM || asciiswallrow(GRID.ROWS[R], FRAME)) WALLROWS.push(R);
    R = R + 1;
  }
  var MIXED = {};
  WALLROWS.forEach(function (WR) {
    var widths = 0;
    MEASURES.forEach(function (M) { if (M.AXIS === 'width' && M.ROW === WR) widths = widths + 1; });
    MIXED[WR] = widths > 0;
  });
  return { WALLROWS: WALLROWS, MIXED: MIXED };
}

function asciionframewall(M, FRAME) {
  if (M.AXIS === 'width') {
    return (M.ROW === FRAME.TOP || M.ROW === FRAME.BOTTOM) && M.COL >= FRAME.LEFT && M.COL <= FRAME.RIGHT;
  }
  return (M.ROW === FRAME.TOP || M.ROW === FRAME.BOTTOM || M.COL === FRAME.LEFT || M.COL === FRAME.RIGHT)
    && M.ROW >= FRAME.TOP && M.ROW <= FRAME.BOTTOM;
}

function asciihangowners(M, REGIONS) {
  var OUT = [];
  REGIONS.forEach(function (REGION) {
    if (REGION.CLOSED !== true) return;
    var inx = M.COL >= REGION.LEFT - 1 && M.END <= REGION.RIGHT + 2;
    var iny = M.ROW >= REGION.TOP - 1 && M.ROW <= REGION.BOTTOM + 2;
    var span = M.AXIS === 'width' ? REGION.RIGHT - REGION.LEFT + 1 : REGION.BOTTOM - REGION.TOP + 1;
    var KIND = '';
    if (M.AXIS === 'width') {
      if (inx && (M.ROW === REGION.TOP || M.ROW === REGION.TOP - 1)) KIND = 'own';
      else if (iny && (M.COL === REGION.LEFT || M.COL === REGION.LEFT - 1)) KIND = 'side';
    } else {
      if (inx && M.ROW === REGION.TOP - 1) KIND = 'own';
      else if (inx && M.ROW === REGION.BOTTOM + 1) KIND = 'over';
      else if (iny && (M.COL === REGION.LEFT || M.COL === REGION.LEFT - 1)) KIND = 'side';
      else if (iny && (M.COL === REGION.RIGHT || M.COL === REGION.RIGHT + 1)) KIND = 'side';
    }
    if (KIND === '') return;
    OUT.push({
      KIND: KIND, OWNS: true, SPAN: span,
      TOP: REGION.TOP, BOTTOM: REGION.BOTTOM, LEFT: REGION.LEFT, RIGHT: REGION.RIGHT
    });
  });
  OUT.sort(function (A, B) {
    var RANK = { own: 0, side: 1, over: 2 };
    if (RANK[A.KIND] !== RANK[B.KIND]) return RANK[A.KIND] - RANK[B.KIND];
    return A.SPAN - B.SPAN;
  });
  return OUT;
}

function asciiproposals(MEASURES, FACTS, FRAME, REGIONS, PREFER) {
  var WEIGHTS = { subject: 1, own: 2, side: 3, frame: 5, over: 6, unbound: 9 };
  if (Array.isArray(PREFER) && PREFER.length > 0) {
    var KNOWN = ['subject', 'own', 'side', 'frame', 'over'].filter(function (N) { return PREFER.indexOf(N) !== -1; });
    var REST = ['subject', 'own', 'side', 'frame', 'over'].filter(function (N) { return PREFER.indexOf(N) === -1; });
    WEIGHTS = {};
    var RANK = 1;
    KNOWN.concat(REST).forEach(function (READING) { WEIGHTS[READING] = RANK; RANK = RANK + 1; });
    WEIGHTS.unbound = RANK;
  }
  var OUT = [];
  MEASURES.forEach(function (M, MI) {
    var mixed = FACTS.MIXED[M.ROW] === true;
    var onframe = asciionframewall(M, FRAME);
    var owners = asciihangowners(M, REGIONS);
    var subjectpossible = M.AXIS === 'width'
      ? (onframe && mixed === false)
      : ((M.ROW === FRAME.TOP || M.ROW === FRAME.BOTTOM) && mixed === false);
    if (subjectpossible) OUT.push({ MI: MI, M: M, READING: 'subject', FAMILY: WEIGHTS.subject });
    owners.forEach(function (OWNER) {
      if (OWNER.KIND === 'own') OUT.push({ MI: MI, M: M, READING: 'own', OWNER: OWNER, FAMILY: WEIGHTS.own });
    });
    owners.forEach(function (OWNER) {
      if (OWNER.KIND === 'side') OUT.push({ MI: MI, M: M, READING: 'side', OWNER: OWNER, FAMILY: WEIGHTS.side });
    });
    owners.forEach(function (OWNER) {
      if (OWNER.KIND === 'over') OUT.push({ MI: MI, M: M, READING: 'over', OWNER: OWNER, FAMILY: WEIGHTS.over });
    });
    if (onframe && mixed && (M.ROW === FRAME.TOP || M.ROW === FRAME.BOTTOM)) OUT.push({ MI: MI, M: M, READING: 'subject', FAMILY: WEIGHTS.frame });
    OUT.push({ MI: MI, M: M, READING: 'unbound', FAMILY: WEIGHTS.unbound });
  });
  OUT.sort(function (A, B) {
    if (A.FAMILY !== B.FAMILY) return A.FAMILY - B.FAMILY;
    if (B.M.VALUE !== A.M.VALUE) return B.M.VALUE - A.M.VALUE;
    if (A.MI !== B.MI) return A.MI - B.MI;
    return A.M.COL - B.M.COL;
  });
  OUT.forEach(function (C, I) { C.ID = 'p' + I; });
  return OUT;
}

function asciitheory(CANDIDATES) {
  asciivaluelist('candidate', CANDIDATES);
  var N = CANDIDATES.length;
  var WINNERS = {};
  if (N === 0) return { CHOSEN: [], SCORE: 0, METHOD: 'empty' };
  CANDIDATES.forEach(function (C, I) { C.W = N <= 52 ? Math.pow(2, N - 1 - I) : (N - I); });
  var groups = {};
  CANDIDATES.forEach(function (C) { groups[C.MI] = (groups[C.MI] || []).concat([C]); });
  if (typeof lpproblem === 'function' && typeof lpsolve === 'function') {
    var P = lpproblem('asciitheory');
    CANDIDATES.forEach(function (C) { P = lpvariable(P, C.ID, 0, 1); });
    Object.keys(groups).forEach(function (MI) {
      var oneterms = {};
      groups[MI].forEach(function (C) { oneterms[C.ID] = 1; });
      P = lprule(P, { name: 'one' + MI, terms: oneterms, sense: '=', rhs: 1, points: 1000, hard: true });
    });
    var subs = { width: [], height: [] };
    CANDIDATES.forEach(function (C) { if (C.READING === 'subject') subs[C.M.AXIS] = subs[C.M.AXIS].concat([C]); });
    Object.keys(subs).forEach(function (AX) {
      if (subs[AX].length < 2) return;
      var subterms = {};
      subs[AX].forEach(function (C) { subterms[C.ID] = 1; });
      P = lprule(P, { name: 'subject' + AX, terms: subterms, sense: '<=', rhs: 1, points: 500, hard: true });
    });
    var claims = {};
    CANDIDATES.forEach(function (C) {
      if (C.READING !== 'own' && C.READING !== 'side' && C.READING !== 'over') return;
      var KEY = C.M.AXIS + '|' + C.OWNER.TOP + ':' + C.OWNER.LEFT + ':' + C.OWNER.BOTTOM + ':' + C.OWNER.RIGHT;
      claims[KEY] = (claims[KEY] || []).concat([C]);
    });
    Object.keys(claims).forEach(function (KEY) {
      if (claims[KEY].length < 2) return;
      var claimterms = {};
      claims[KEY].forEach(function (C) { claimterms[C.ID] = 1; });
      P = lprule(P, { name: 'claim:' + KEY, terms: claimterms, sense: '<=', rhs: 1, points: 400, hard: true });
    });
    var goal = {};
    CANDIDATES.forEach(function (C) { goal[C.ID] = C.W; });
    P = lpgoal(P, goal);
    var SOL = lpsolve(P, 'simplex');
    if (SOL && SOL.feasible === true) {
      CANDIDATES.forEach(function (C) { if ((SOL.values[C.ID] || 0) > 0.5) WINNERS[C.MI] = C; });
    }
  }
  var taken = {};
  CANDIDATES.forEach(function (C) {
    if (WINNERS[C.MI] !== undefined) return;
    if (C.READING === 'subject') {
      if (taken[C.M.AXIS] === true) return;
      taken[C.M.AXIS] = true;
    }
    WINNERS[C.MI] = C;
  });
  var score = 0;
  Object.keys(WINNERS).forEach(function (MI) { score = score + WINNERS[MI].W; });
  var CHOSEN = CANDIDATES.filter(function (C) { return WINNERS[C.MI] === C; });
  return { CHOSEN: CHOSEN, SCORE: score, METHOD: typeof lpsolve === 'function' ? 'lp' : 'rank' };
}

function asciicommitreadings(THEORY, MEASURES) {
  if (asciitype('list', THEORY.CHOSEN) === false) throw asciifail('INTERFACE_SHAPE', 'theory.CHOSEN expects a list');
  var SUBJECTS = { width: [], height: [] };
  var OWNED = [];
  var SEEN = {};
  THEORY.CHOSEN.forEach(function (C) {
    asciivalidate('candidate', C);
    if (SEEN[C.MI] === true) throw asciifail('THEORY_DUPLICATE', 'measure ' + C.MI + ' committed twice');
    SEEN[C.MI] = true;
    if (C.READING === 'unbound') return;
    if (C.READING === 'subject') {
      if (SUBJECTS[C.M.AXIS].length === 0) SUBJECTS[C.M.AXIS].push(C.M);
      return;
    }
    if (C.READING === 'own' || C.READING === 'side' || C.READING === 'over') {
      asciivalidate('ownerbox', C.OWNER);
      OWNED.push({ MEASURE: C.M, OWNER: C.OWNER });
    }
  });
  MEASURES.forEach(function (M, MI) {
    if (SEEN[MI] !== true) throw asciifail('THEORY_INCOMPLETE', 'measure at line ' + (M.ROW + 1) + ' character ' + (M.COL + 1) + ' has no reading');
  });
  return { SUBJECTS: SUBJECTS, OWNED: OWNED };
}

var ASCIIREADINGS = Object.freeze(['subject', 'own', 'side', 'over', 'unbound']);
var ASCIIINTERFACES = Object.freeze({
  measure: Object.freeze({ ROW: 'number', COL: 'number', END: 'number', VALUE: 'number', UNIT: 'string', AXIS: 'string' }),
  ownerbox: Object.freeze({ OWNS: 'boolean', SPAN: 'number', TOP: 'number', BOTTOM: 'number', LEFT: 'number', RIGHT: 'number' }),
  candidate: Object.freeze({ ID: 'string', MI: 'number', M: 'measure', READING: 'reading', FAMILY: 'number' }),
  ownedread: Object.freeze({ MEASURE: 'measure', OWNER: 'ownerbox' }),
  wirebox: Object.freeze({ ID: 'string', PARENT: 'number', DEPTH: 'number', KIDS: 'list',
    WIDTH: 'measurebind', HEIGHT: 'measurebind', LINES: 'list' }),
  wirecall: Object.freeze({ KIND: 'string', GLYPH: 'string', ROW: 'number', COL: 'number',
    ROUTE: 'route', METHOD: 'method' }),
  wireportal: Object.freeze({ KIND: 'string', GLYPH: 'string', ROW: 'number', COL: 'number', NAME: 'id' }),
  wirereference: Object.freeze({ KIND: 'string', GLYPH: 'string', ROW: 'number', COL: 'number', NAME: 'id' })
});

function asciitype(NAME, VALUE) {
  if (NAME === 'number') return typeof VALUE === 'number' && isFinite(VALUE);
  if (NAME === 'string') return typeof VALUE === 'string' && VALUE.length > 0;
  if (NAME === 'boolean') return typeof VALUE === 'boolean';
  if (NAME === 'list') return Array.isArray(VALUE);
  if (NAME === 'record') return typeof VALUE === 'object' && VALUE !== null && Array.isArray(VALUE) === false;
  if (NAME === 'reading') return ASCIIREADINGS.indexOf(VALUE) !== -1;
  if (NAME === 'id') return typeof VALUE === 'string' && asciiwirevalidname(VALUE) === true;
  if (NAME === 'route') return typeof VALUE === 'string' && VALUE.length > 1 && VALUE.charAt(0) === '/';
  if (NAME === 'method') return typeof VALUE === 'string' && ASCIIWIREMETHODS.indexOf(VALUE.toLowerCase()) !== -1;
  if (NAME === 'event') return typeof VALUE === 'string' && ASCIIWIRETRIGGERS.indexOf(VALUE) !== -1;
  if (NAME === 'elementkind') return typeof VALUE === 'string' && ASCIIWIREELEMENTS.indexOf(VALUE) !== -1;
  if (NAME === 'measurebind') return (typeof VALUE === 'object' && VALUE !== null && VALUE.ABSENT === true) ||
    (typeof VALUE === 'object' && VALUE !== null && typeof VALUE.VALUE === 'number' &&
     (VALUE.UNIT === 'px' || VALUE.UNIT === 'percent'));
  if (NAME === 'gapbind') return (typeof VALUE === 'object' && VALUE !== null && VALUE.ABSENT === true) ||
    (typeof VALUE === 'object' && VALUE !== null && typeof VALUE.VALUE === 'number' && VALUE.VALUE > 0);
  if (ASCIIINTERFACES[NAME] !== undefined) return asciivalidate(NAME, VALUE);
  return false;
}

function asciivalidate(NAME, VALUE) {
  var SPEC = ASCIIINTERFACES[NAME];
  if (SPEC === undefined) throw asciifail('INTERFACE_UNKNOWN', NAME + ' is not a declared interface');
  if (typeof VALUE !== 'object' || VALUE === null || Array.isArray(VALUE) === true) {
    throw asciifail('INTERFACE_SHAPE', NAME + ' expects a record');
  }
  var KEYS = Object.keys(SPEC);
  var I = 0;
  var BAD = '';
  while (I < KEYS.length) {
    var K = KEYS[I];
    if (Object.prototype.hasOwnProperty.call(VALUE, K) === false) BAD = K + ' is absent';
    else if (asciitype(SPEC[K], VALUE[K]) === false) BAD = K + ' is not a valid ' + SPEC[K];
    if (BAD !== '') throw asciifail('INTERFACE_TYPE', NAME + ': ' + BAD);
    I = I + 1;
  }
  return true;
}

function asciivaluelist(NAME, LIST) {
  if (Array.isArray(LIST) === false) throw asciifail('INTERFACE_SHAPE', NAME + ' expects a list');
  LIST.forEach(function (V) { asciivalidate(NAME, V); });
  return LIST;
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
  if (Array.isArray(OUT.prefer) !== true || OUT.prefer.length === 0) {
    throw asciifail('RULES_INVALID', 'prefer must be a non-empty reading list');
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

function asciigeometryoverlaps(ASTART, AEND, BSTART, BEND) {
  return ASTART <= BEND && BSTART <= AEND;
}

function asciipushoverlapgroup(GROUPS, ITEM, AXIS, INDEX, ACC, MERGED) {
  if (INDEX >= GROUPS.length) {
    if (MERGED !== null) return ACC.concat([MERGED]);
    return ACC.concat([{
      START: AXIS === 'y' ? ITEM.TOP : ITEM.LEFT,
      END: AXIS === 'y' ? ITEM.BOTTOM : ITEM.RIGHT,
      ITEMS: [ITEM]
    }]);
  }
  var G = GROUPS[INDEX];
  var S = AXIS === 'y' ? ITEM.TOP : ITEM.LEFT;
  var E = AXIS === 'y' ? ITEM.BOTTOM : ITEM.RIGHT;
  if (asciigeometryoverlaps(G.START, G.END, S, E)) {
    var NEXT = MERGED === null
      ? {
          START: Math.min(G.START, S),
          END: Math.max(G.END, E),
          ITEMS: G.ITEMS.concat([ITEM])
        }
      : {
          START: Math.min(MERGED.START, G.START),
          END: Math.max(MERGED.END, G.END),
          ITEMS: MERGED.ITEMS.concat(G.ITEMS)
        };
    return asciipushoverlapgroup(GROUPS, ITEM, AXIS, INDEX + 1, ACC, NEXT);
  }
  return asciipushoverlapgroup(GROUPS, ITEM, AXIS, INDEX + 1, ACC.concat([G]), MERGED);
}

function asciigroupgeometries(ITEMS, AXIS) {
  return ITEMS.reduce(function (GROUPS, ITEM) {
    return asciipushoverlapgroup(GROUPS, ITEM, AXIS, 0, [], null);
  }, []);
}

function asciicheckpercentoverflow(TOKENS, DIAG) {
  var WITEMS = TOKENS.reduce(function (ACC, TOKEN) {
    var GEOM = {
      TOP: TOKEN.CELL.TOP,
      BOTTOM: TOKEN.CELL.BOTTOM,
      LEFT: TOKEN.CELL.LEFT,
      RIGHT: TOKEN.CELL.RIGHT,
      TOKEN: TOKEN
    };
    var HASWPCT = TOKEN.STATED.WIDTH.some(function (M) { return M.UNIT === 'percent'; });
    return HASWPCT ? ACC.concat([GEOM]) : ACC;
  }, []);
  asciigroupgeometries(WITEMS, 'y').forEach(function (GROUP) {
    GROUP.ITEMS.reduce(function (SUM, ITEM) {
      return ITEM.TOKEN.STATED.WIDTH.reduce(function (ACC, M) {
        if (M.UNIT !== 'percent') return ACC;
        var NEXT = ACC + M.VALUE;
        if (ACC <= 100 && NEXT > 100) {
          DIAG.ADD('MEASURE_OVERFLOW',
            'width measures sharing horizontal geometry sum to ' + NEXT + '% (>100%)',
            ITEM.TOKEN.CELL.TOP, ITEM.TOKEN.CELL.LEFT, ITEM.TOKEN.ID);
        }
        return NEXT;
      }, SUM);
    }, 0);
  });

  var HITEMS = TOKENS.reduce(function (ACC, TOKEN) {
    var GEOM = {
      TOP: TOKEN.CELL.TOP,
      BOTTOM: TOKEN.CELL.BOTTOM,
      LEFT: TOKEN.CELL.LEFT,
      RIGHT: TOKEN.CELL.RIGHT,
      TOKEN: TOKEN
    };
    var HASHPCT = TOKEN.STATED.HEIGHT.some(function (M) { return M.UNIT === 'percent'; });
    return HASHPCT ? ACC.concat([GEOM]) : ACC;
  }, []);
  asciigroupgeometries(HITEMS, 'x').forEach(function (GROUP) {
    GROUP.ITEMS.reduce(function (SUM, ITEM) {
      return ITEM.TOKEN.STATED.HEIGHT.reduce(function (ACC, M) {
        if (M.UNIT !== 'percent') return ACC;
        var NEXT = ACC + M.VALUE;
        if (ACC <= 100 && NEXT > 100) {
          DIAG.ADD('MEASURE_OVERFLOW',
            'height measures sharing vertical geometry sum to ' + NEXT + '% (>100%)',
            ITEM.TOKEN.CELL.TOP, ITEM.TOKEN.CELL.LEFT, ITEM.TOKEN.ID);
        }
        return NEXT;
      }, SUM);
    }, 0);
  });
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

  asciihealwalls(GRID, KINDS, MEASURES);
  var FRAME = asciiframe(GRID, KINDS);
  if (FRAME === null) throw asciifail('DESIGN_FRAMELESS', 'the design carries no wall character');
  var DIAG = asciidiags();
  asciiframecheck(GRID, KINDS, FRAME, DIAG);
  var PART = asciipartition(GRID, KINDS, RULES);
  var REGIONS = asciidepths(PART.REGIONS);

  var FACTS = asciifactsof(GRID, FRAME, MEASURES);
  var CANDIDATES = asciiproposals(MEASURES, FACTS, FRAME, REGIONS, RULES.prefer);
  var THEORY = asciitheory(CANDIDATES);
  var READ = asciicommitreadings(THEORY, MEASURES);
  THEORY.CHOSEN.forEach(function (C) {
    if (C.READING !== 'unbound') return;
    DIAG.ADD('MEASURE_ORPHAN', 'the measure ' + C.M.VALUE + (C.M.UNIT === 'px' ? 'px' : '%') + ' on the ' + C.M.AXIS + ' has no consistent reading (binds no wall, geometry or box)', C.M.ROW, C.M.COL);
  });
  var OWNED = READ.OWNED;
  var FRAMESTATED = { WIDTH: READ.SUBJECTS.width, HEIGHT: READ.SUBJECTS.height };

  if (FRAMESTATED.WIDTH.length > 0 || FRAMESTATED.HEIGHT.length > 0) {
    var VPW = (VIEWPORT && Number(VIEWPORT.WIDTH) > 0) ? Number(VIEWPORT.WIDTH) : (BOUNDS.RIGHT - BOUNDS.LEFT);
    var VPH = (VIEWPORT && Number(VIEWPORT.HEIGHT) > 0) ? Number(VIEWPORT.HEIGHT) : (BOUNDS.BOTTOM - BOUNDS.TOP);
    var FW = FRAMESTATED.WIDTH.length === 0 ? (BOUNDS.RIGHT - BOUNDS.LEFT)
      : (FRAMESTATED.WIDTH[0].UNIT === 'px' ? FRAMESTATED.WIDTH[0].VALUE : FRAMESTATED.WIDTH[0].VALUE * VPW / 100);
    var FH = FRAMESTATED.HEIGHT.length === 0 ? (BOUNDS.BOTTOM - BOUNDS.TOP)
      : (FRAMESTATED.HEIGHT[0].UNIT === 'px' ? FRAMESTATED.HEIGHT[0].VALUE : FRAMESTATED.HEIGHT[0].VALUE * VPH / 100);
    BOUNDS = { LEFT: BOUNDS.LEFT, TOP: BOUNDS.TOP, RIGHT: BOUNDS.LEFT + Math.round(FW), BOTTOM: BOUNDS.TOP + Math.round(FH) };
  }
  var BOXRECTCACHE = {};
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
      ? { ABSENT: true } : asciirectof(REGION, FRAME, BOUNDS, RULES);
    var CONTAINED = CONTAINERRECT.ABSENT !== true;
    if (CONTAINED === false && TOKEN.BRACKETED === true) {
      DIAG.ADD('BOX_UNCLOSED', 'the name is written but no walls close a box around it', TOKEN.ROW, TOKEN.COL, String(ID));
    }
    if (RULES.requireclosed === true && CONTAINED === false) {
      MISSING.push({ ID: String(ID), REASON: 'unclosed' });
      return;
    }
    if (REGION !== null && REGION.CLOSED === true) {
      REGION.LABELS.push(String(ID));
      REGION.EMPTY = false;
    }
    var CHAIN = asciichainof(GRID, KINDS, TOKEN.ROW, TOKEN.COL, RULES, RULES.chainlimit);
    var OBJECTBOX = (CHAIN.length > 0) ? CHAIN[0]
      : ((REGION !== null && REGION.CLOSED === true)
        ? { TOP: REGION.TOP, BOTTOM: REGION.BOTTOM, LEFT: REGION.LEFT, RIGHT: REGION.RIGHT }
        : { TOP: CELL.TOP, BOTTOM: CELL.BOTTOM, LEFT: CELL.LEFT, RIGHT: CELL.RIGHT });

    var STATED = (CHAIN.length === 0) ? { WIDTH: [], HEIGHT: [] } : asciimeasuresfor(OWNED, OBJECTBOX);
    var PARENTBOX = (CHAIN.length > 1) ? CHAIN[1] : null;
    var PARENTRECT = (PARENTBOX !== null)
      ? asciisolvechain(CHAIN.slice(1), OWNED, FRAME, BOUNDS, RULES, BOXRECTCACHE)
      : { ABSENT: true };
    var BASEW = (PARENTRECT.ABSENT !== true) ? PARENTRECT.WIDTH : (BOUNDS.RIGHT - BOUNDS.LEFT);
    var BASEH = (PARENTRECT.ABSENT !== true) ? PARENTRECT.HEIGHT : (BOUNDS.BOTTOM - BOUNDS.TOP);
    var CHOSEN = (RULES.rectify === 'container' && CONTAINED) ? CONTAINERRECT : LABELRECT;
    CHOSEN = asciiapplymeasure(CHOSEN, STATED.WIDTH, BASEW, BASEH);
    CHOSEN = asciiapplymeasure(CHOSEN, STATED.HEIGHT, BASEW, BASEH);
    if (CHAIN.length > 0) BOXRECTCACHE[asciikeyofbox(CHAIN[0])] = CHOSEN;
    var LOCALRECT = asciilocalrect(OBJECTBOX, PARENTBOX, CHOSEN, PARENTRECT);

    TOKENS.push({
      ID: String(ID),
      TEXT: TOKEN.TEXT,
      BRACKETED: TOKEN.BRACKETED,
      CELL: CELL,
      CONTAINER: CONTAINED ? REGION.INDEX : -1,
      CONTAINED: CONTAINED,
      DEPTH: (CHAIN.length === 0) ? 0 : CHAIN.length - 1,
      CHAIN: CHAIN,
      STATED: STATED,
      RECT: CHOSEN,
      GEOMETRY: Object.freeze({ X: CHOSEN.LEFT, Y: CHOSEN.TOP, WIDTH: CHOSEN.WIDTH, HEIGHT: CHOSEN.HEIGHT }),
      GLOBALRECT: CHOSEN,
      LOCALRECT: LOCALRECT,
      LABELRECT: LABELRECT,
      CONTAINERRECT: CONTAINERRECT,
      CELLS: (REGION === null) ? 1 : REGION.CELLS
    });
  });
  asciicheckpercentoverflow(TOKENS, DIAG);
  var BOXES = {};
  var BOXORDER = [];
  TOKENS.forEach(function (TOKEN) {
    TOKEN.CHAIN.forEach(function (BOX, LEVEL) {
      var BOXKEY = BOX.TOP + ':' + BOX.LEFT + ':' + BOX.BOTTOM + ':' + BOX.RIGHT;
      if (BOXES[BOXKEY] === undefined) {
        var BRECT = BOXRECTCACHE[BOXKEY] || asciirectof(BOX, FRAME, BOUNDS, RULES);
        BOXES[BOXKEY] = {
          INDEX: BOXORDER.length,
          DEPTH: TOKEN.CHAIN.length - 1 - LEVEL,
          CELLS: BOX.CELLS,
          CELL: { TOP: BOX.TOP, BOTTOM: BOX.BOTTOM, LEFT: BOX.LEFT, RIGHT: BOX.RIGHT },
          RECT: BRECT,
          GEOMETRY: Object.freeze({ X: BRECT.LEFT, Y: BRECT.TOP, WIDTH: BRECT.WIDTH, HEIGHT: BRECT.HEIGHT }),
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
    if (TOKEN.CHAIN.length === 0) { TOKEN.CONTAINER = -1; return; }
    var INNER = TOKEN.CHAIN[0];
    var INNERKEY = INNER.TOP + ':' + INNER.LEFT + ':' + INNER.BOTTOM + ':' + INNER.RIGHT;
    TOKEN.CONTAINER = (BOXES[INNERKEY] === undefined) ? -1 : BOXES[INNERKEY].INDEX;
  });
  var EMPTYBOXES = REGIONS.filter(function (REGION) { return REGION.CLOSED === true; })
    .filter(function (REGION) {
      var BOXKEY = REGION.TOP + ':' + REGION.LEFT + ':' + REGION.BOTTOM + ':' + REGION.RIGHT;
      return BOXES[BOXKEY] === undefined;
    })
    .map(function (REGION) {
      var ERECT = asciirectof(REGION, FRAME, BOUNDS, RULES);
      return {
        DEPTH: REGION.DEPTH,
        CELLS: REGION.CELLS,
        CELL: { TOP: REGION.TOP, BOTTOM: REGION.BOTTOM, LEFT: REGION.LEFT, RIGHT: REGION.RIGHT },
        RECT: ERECT,
        GEOMETRY: Object.freeze({ X: ERECT.LEFT, Y: ERECT.TOP, WIDTH: ERECT.WIDTH, HEIGHT: ERECT.HEIGHT })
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
  REGIONS.forEach(function (REGION) {
    if (REGION.CLOSED === true && REGION.LABELS.length > 1) {
      DIAG.ADD('LABEL_OVERLOAD', 'one box carries ' + REGION.LABELS.length + ' names (' + REGION.LABELS.join(', ') + '); a box is one object, give each name its own walls', REGION.TOP, REGION.LEFT, REGION.LABELS[0]);
    }
  });
  DUPLICATES.forEach(function (DUP) {
    DIAG.ADD('LABEL_AMBIGUOUS', 'the name ' + DUP.ID + ' is drawn ' + DUP.COUNT + ' times; a name must sit in exactly one box', 0, 0, DUP.ID);
  });
  DIAG.THROWIFANY();
  return {
    FRAME: FRAME,
    MEASURES: MEASURES,
    FRAMESTATED: FRAMESTATED,
    FRAMEMEASURE: FRAMESTATED,
    OWNED: OWNED,
    THEORY: { CANDIDATES: CANDIDATES.length, SCORE: THEORY.SCORE, METHOD: THEORY.METHOD,
      READINGS: CANDIDATES.filter(function (C) { return THEORY.CHOSEN.indexOf(C) !== -1; })
        .map(function (C) { return C.M.AXIS + ':' + C.M.ROW + ':' + C.M.COL + '=' + C.READING; }) },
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
    var R = (ITEM.LOCALRECT && ITEM.CHAIN && ITEM.CHAIN.length > 1) ? ITEM.LOCALRECT : ITEM.RECT;
    OUT.X = R.LEFT;
    OUT.Y = R.TOP;
    OUT.LEFT = R.LEFT;
    OUT.TOP = R.TOP;
    OUT.WIDTH = R.WIDTH;
    OUT.HEIGHT = R.HEIGHT;
    OUT.RIGHT = R.LEFT + R.WIDTH;
    OUT.BOTTOM = R.TOP + R.HEIGHT;
    OUT.GLOBALX = ITEM.RECT.LEFT;
    OUT.GLOBALY = ITEM.RECT.TOP;
    OUT.GEOMETRY = Object.freeze({ X: R.LEFT, Y: R.TOP, WIDTH: R.WIDTH, HEIGHT: R.HEIGHT });
    OUT.PLACED = true;
    OUT.CONTAINED = ITEM.CONTAINED;
    return OUT;
  });
}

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
    var HASCHILDREN = false;
    var ISBOARDWALL = false;
    if (PLAN && Array.isArray(PLAN.CONTAINERS) && TOKEN) {
      HASCHILDREN = PLAN.CONTAINERS.some(function (C) { return C && C.PARENT === TOKEN.INDEX; });
    }
    if (PLAN && PLAN.GRID && TOKEN && TOKEN.CELL) {
      ISBOARDWALL = asciiwireisboardwall(PLAN.GRID, { CELL: TOKEN.CELL });
    }
    var ORDER = {
      ID: String(ID),
      KIND: (PARENT === null || HASCHILDREN || ISBOARDWALL) ? 'board' : 'card',
      MODE: 'placed',
      X: OBJECT.X, Y: OBJECT.Y,
      WIDTH: OBJECT.WIDTH, HEIGHT: OBJECT.HEIGHT,
      Z: Z
    };
    if (TOKEN && TOKEN.RECT) {
      ORDER.DESIGN = Object.freeze({
        X: OBJECT.X,
        Y: OBJECT.Y,
        WIDTH: OBJECT.WIDTH,
        HEIGHT: OBJECT.HEIGHT
      });
    }
    if (PARENT !== null) ORDER.PARENT = PARENT;
    return ACC.concat([ORDER]);
  }, []);

  var STATED = (PLAN && PLAN.FRAMEMEASURE) ? PLAN.FRAMEMEASURE : { WIDTH: [], HEIGHT: [] };
  if (ROOTID !== null && ROOTID !== undefined &&
      (STATED.WIDTH.length > 0 || STATED.HEIGHT.length > 0)) {
    var B = PLAN.BOUNDS;
    ORDERS.unshift({
      ID: String(ROOTID), KIND: 'board', MODE: 'flow', X: B.LEFT, Y: B.TOP,
      WIDTH: B.RIGHT - B.LEFT, HEIGHT: B.BOTTOM - B.TOP,
      Z: 0, PARENT: null
    });
  }
  return ORDERS;
}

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

function asciihealwalls(GRID, KINDS, MEASURES) {
  MEASURES.forEach(function (M) {
    var alongwall = M.AXIS === 'width';
    if (M.AXIS === 'height') {
      var LINE = GRID.ROWS[M.ROW] || '';
      var AT = 0;
      while (AT < LINE.length && LINE.charAt(AT) === ' ') { AT = AT + 1; }
      var FIRST = LINE.charAt(AT);
      if (FIRST === '+' || FIRST === '=') alongwall = true;
      else {
        var WALLS = 0;
        var SCAN = 0;
        while (SCAN < LINE.length) { if (asciiiswall(LINE.charAt(SCAN))) WALLS = WALLS + 1; SCAN = SCAN + 1; }
        alongwall = LINE.length > 0 && WALLS > (LINE.length / 2);
      }
    }
    var C = M.COL;
    while (C < M.END) { KINDS[M.ROW + ':' + C] = 'wall'; C = C + 1; }
    if (alongwall === false) {
      var BACK = M.COL + 1;
      while (BACK < M.END) { KINDS[M.ROW + ':' + BACK] = 'space'; BACK = BACK + 1; }
    }
  });
  return KINDS;
}

function asciimeasuresfor(OWNED, BOX) {
  var W = [];
  var H = [];
  if (BOX === null) return { WIDTH: W, HEIGHT: H };
  OWNED.forEach(function (ENTRY) {
    var M = ENTRY.MEASURE;
    var O = ENTRY.OWNER;
    if (O.TOP !== BOX.TOP || O.BOTTOM !== BOX.BOTTOM || O.LEFT !== BOX.LEFT || O.RIGHT !== BOX.RIGHT) return;
    if (M.AXIS === 'width') W.push(M);
    if (M.AXIS === 'height') H.push(M);
  });
  return { WIDTH: W, HEIGHT: H };
}

function asciiapplymeasure(RECT, READINGS, BASEW, BASEH) {
  if (asciitype('list', READINGS) === false) throw asciifail('INTERFACE_SHAPE', 'applymeasure expects a readings list');
  if (READINGS.length === 0) return RECT;
  var MEASURE = READINGS[0];
  var PX = MEASURE.UNIT === 'px' ? Math.round(MEASURE.VALUE)
    : Math.round(MEASURE.VALUE * (MEASURE.AXIS === 'width' ? BASEW : BASEH) / 100);
  if (!(PX > 0)) return RECT;
  var OUT = { LEFT: RECT.LEFT, TOP: RECT.TOP, WIDTH: RECT.WIDTH, HEIGHT: RECT.HEIGHT };
  if (MEASURE.AXIS === 'width') OUT.WIDTH = Math.min(PX, BASEW);
  else OUT.HEIGHT = (MEASURE.UNIT === 'px') ? PX : Math.min(PX, BASEH);
  return OUT;
}

function asciiname(ID) {
  return (ID === undefined || ID === null) ? '' : String(ID);
}

function ascikey(ID, CONTEXT) {
  var out = asciiname(ID) + '(';
  var keys = Object.keys(CONTEXT || {}).sort();
  var i = 0;
  while (i < keys.length) {
    if (i > 0) { out = out + ','; }
    out = out + keys[i] + '(' + asciiname(CONTEXT[keys[i]]) + ')';
    i = i + 1;
  }
  return out + ')';
}

function asciidrawcells(PLACED) {
  return (Array.isArray(PLACED) ? PLACED : []).reduce(function (ACC, OBJECT) {
    if (!OBJECT || OBJECT.PLACED !== true) return ACC;
    return ACC.concat([{
      ID: asciiname(OBJECT.ID), X: OBJECT.X, Y: OBJECT.Y,
      WIDTH: OBJECT.WIDTH, HEIGHT: OBJECT.HEIGHT, Z: OBJECT.Z,
      DEPTH: OBJECT.DEPTH === undefined ? 0 : OBJECT.DEPTH
    }]);
  }, []);
}

var ASCIISTOREPREFIX = 'ascii:';

function asciistorekey(ID, CONTEXT) {
  return ASCIISTOREPREFIX + ascikey(ID, CONTEXT);
}

function asciistoresend(TYPE, PAYLOAD) {
  if (typeof sendandawait !== 'function') return Promise.resolve(null);
  return sendandawait('DBACTOR', TYPE, PAYLOAD, mailboxresolve('mailboxwaittimeout'), 'DBRESULT')
    .then(function (RESPONSE) { return RESPONSE || null; })
    .catch(function () { return null; });
}

function asciistore(ID, PARENTID, CONTEXT, RECORD) {
  return asciistoresend('STORE', { KEY: asciistorekey(ID, CONTEXT), VALUE: RECORD }).then(function (STORED) {
    return { STORED: STORED !== null, KEY: asciistorekey(ID, CONTEXT), PARENTID: PARENTID };
  });
}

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

var RELDEFAULTS = Object.freeze({
  adjacentgap: 2,
  tolwidth: 1,
  tolcenter: 1,
  mingeometry: 2,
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
  var CHAIN = Array.isArray(TOKEN.CHAIN) ? TOKEN.CHAIN : [];
  var FRAME = (PLAN && PLAN.FRAME) ? PLAN.FRAME : null;
  var OWNED = CHAIN.length > 0 && !relisframebox(CHAIN[0], FRAME);
  var EXTENT = OWNED ? CHAIN[0] : TOKEN.CELL;
  var WIDTH = EXTENT.RIGHT - EXTENT.LEFT + 1;
  var HEIGHT = EXTENT.BOTTOM - EXTENT.TOP + 1;
  return {
    ID: TOKEN.ID,
    ROW: EXTENT.TOP, ENDROW: EXTENT.BOTTOM,
    COL: EXTENT.LEFT, ENDCOL: EXTENT.RIGHT,
    WIDTH: WIDTH,
    HEIGHT: HEIGHT,
    GEOMETRY: Object.freeze({ X: EXTENT.LEFT, Y: EXTENT.TOP, WIDTH: WIDTH, HEIGHT: HEIGHT }),
    LABELROW: TOKEN.CELL.TOP,
    CONTAINER: TOKEN.CONTAINER,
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

function relgeometries(NODES, AXIS) {
  var SORTED = NODES.slice().sort(function (A, B) {
    if (AXIS === 'y') return (A.ROW !== B.ROW) ? (A.ROW - B.ROW) : (A.COL - B.COL);
    return (A.COL !== B.COL) ? (A.COL - B.COL) : (A.ROW - B.ROW);
  });
  return SORTED.reduce(function (GROUPS, NODE) {
    var S = AXIS === 'y' ? NODE.ROW : NODE.COL;
    var E = AXIS === 'y' ? NODE.ENDROW : NODE.ENDCOL;
    var HIT = GROUPS.reduce(function (ACC, G) {
      if (ACC.matched === true) return { matched: true, list: ACC.list.concat([G]) };
      if (asciigeometryoverlaps(G.START, G.END, S, E)) {
        return {
          matched: true,
          list: ACC.list.concat([{
            START: Math.min(G.START, S),
            END: Math.max(G.END, E),
            IDS: G.IDS.concat([NODE.ID])
          }])
        };
      }
      return { matched: false, list: ACC.list.concat([G]) };
    }, { matched: false, list: [] });
    if (HIT.matched === true) return HIT.list;
    return GROUPS.concat([{ START: S, END: E, IDS: [NODE.ID] }]);
  }, []);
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

function relgeometryfacts(NODES, GROUP, AXIS, RULES) {
  var MEMBERS = GROUP.IDS.map(function (ID) {
    return NODES.filter(function (NODE) { return NODE.ID === ID; })[0];
  }).sort(function (A, B) {
    return AXIS === 'y' ? (A.COL - B.COL) : (A.ROW - B.ROW);
  });
  var GAPS = MEMBERS.slice(1).map(function (CUR, IDX) {
    var PREV = MEMBERS[IDX];
    return AXIS === 'y' ? relgap(PREV, CUR) : (CUR.ROW - PREV.ENDROW - 1);
  });
  var EQUALSPACING = GAPS.length > 0 && GAPS.every(function (G) {
    return Math.abs(G - GAPS[0]) <= 1;
  });
  var SPANS = MEMBERS.map(AXIS === 'y' ? relwidth : relheight);
  var EQUALSPANS = SPANS.length > 1 && SPANS.every(function (V) {
    return Math.abs(V - SPANS[0]) <= RULES.tolwidth;
  });
  return {
    AXIS: AXIS,
    START: GROUP.START,
    END: GROUP.END,
    IDS: MEMBERS.map(function (M) { return M.ID; }),
    COUNT: MEMBERS.length,
    GAPS: GAPS,
    EQUALSPACING: EQUALSPACING,
    EQUALSPANS: EQUALSPANS,
    SPAN: MEMBERS.length === 0 ? null : (AXIS === 'y'
      ? { LEFT: MEMBERS[0].COL, RIGHT: MEMBERS[MEMBERS.length - 1].ENDCOL }
      : { TOP: MEMBERS[0].ROW, BOTTOM: MEMBERS[MEMBERS.length - 1].ENDROW })
  };
}

function relcontainers(NODES, PLAN, RULES) {
  return PLAN.CONTAINERS.map(function (CONTAINER) {
    var INNER = NODES.filter(function (NODE) { return NODE.CONTAINER === CONTAINER.INDEX; });
    var CENTRE = relcentre(CONTAINER.CELL.LEFT, CONTAINER.CELL.RIGHT);
    var HGROUPS = relgeometries(INNER, 'y').map(function (G) { return relgeometryfacts(NODES, G, 'y', RULES); });
    var VGROUPS = relgeometries(INNER, 'x').map(function (G) { return relgeometryfacts(NODES, G, 'x', RULES); });
    var WIDTHS = INNER.map(relwidth);
    var WIDEST = WIDTHS.length === 0 ? null : Math.max.apply(null, WIDTHS);
    var NARROWEST = WIDTHS.length === 0 ? null : Math.min.apply(null, WIDTHS);
    return {
      INDEX: CONTAINER.INDEX,
      DEPTH: CONTAINER.DEPTH,
      CELL: CONTAINER.CELL,
      RECT: CONTAINER.RECT,
      GEOMETRY: Object.freeze({
        X: CONTAINER.RECT.LEFT,
        Y: CONTAINER.RECT.TOP,
        WIDTH: CONTAINER.RECT.WIDTH,
        HEIGHT: CONTAINER.RECT.HEIGHT
      }),
      CELLS: CONTAINER.CELLS,
      WIDTHCELLS: CONTAINER.CELL.RIGHT - CONTAINER.CELL.LEFT + 1,
      HEIGHTCELLS: CONTAINER.CELL.BOTTOM - CONTAINER.CELL.TOP + 1,
      CHILDREN: INNER.map(function (NODE) { return NODE.ID; }),
      CHILDCOUNT: INNER.length,
      ROWS: HGROUPS.length,
      COLS: VGROUPS.length,
      GEOMETRIES: { HORIZONTAL: HGROUPS, VERTICAL: VGROUPS },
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
  var HGEOMS = relgeometries(NODES, 'y').map(function (G) { return relgeometryfacts(NODES, G, 'y', RULES); });
  var VGEOMS = relgeometries(NODES, 'x').map(function (G) { return relgeometryfacts(NODES, G, 'x', RULES); });
  NODES.forEach(function (NODE, INDEX) { NODE.ORDER = INDEX; });
  var EDGES = NODES.map(function (NODE) {
    var CONTAINER = relcontainerof(PLAN, NODE.CONTAINER);
    var NEAR = relneighbours(NODES, NODE, RULES);
    var HGROUP = HGEOMS.reduce(function (FOUND, G) {
      return (FOUND === null && G.IDS.indexOf(NODE.ID) !== -1) ? G : FOUND;
    }, null);
    var VGROUP = VGEOMS.reduce(function (FOUND, G) {
      return (FOUND === null && G.IDS.indexOf(NODE.ID) !== -1) ? G : FOUND;
    }, null);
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
      GEOMETRY: NODE.GEOMETRY,
      WIDTH: relwidth(NODE),
      HEIGHT: relheight(NODE),
      ROWY: NODE.ROW,
      HORIZONTALCOUNT: HGROUP === null ? 1 : HGROUP.COUNT,
      HORIZONTALEQUALSPACING: HGROUP === null ? false : HGROUP.EQUALSPACING,
      VERTICALCOUNT: VGROUP === null ? 1 : VGROUP.COUNT,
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
      DESIGNINTENT: {
        X: NODE.GEOMETRY.X,
        Y: NODE.GEOMETRY.Y,
        WIDTH: NODE.GEOMETRY.WIDTH,
        HEIGHT: NODE.GEOMETRY.HEIGHT,
        BESIDE: NEAR.RIGHT !== null || NEAR.LEFT !== null,
        BELOW: NEAR.ABOVE !== null || NEAR.BELOW !== null
      },
      CENTREDINCONTAINER: CONTAINER === null ? false :
        Math.abs(relcentre(NODE.COL, NODE.ENDCOL) - relcentre(CONTAINER.CELL.LEFT, CONTAINER.CELL.RIGHT)) <= RULES.tolcenter
    };
  });
  return {
    RULES: RULES,
    ORDER: NODES.map(function (NODE) { return NODE.ID; }),
    GEOMETRIES: { HORIZONTAL: HGEOMS, VERTICAL: VGEOMS },
    EDGES: EDGES,
    CONTAINERS: relcontainers(NODES, PLAN, RULES)
  };
}

var ASCIIWIREGLYPHS = Object.freeze(['"', '@', '?', '(', ')', '$', '&', '^', '%']);
var ASCIIWIREELEMENTS = Object.freeze(['button', 'field', 'label', 'title', 'text', 'select']);
var ASCIIWIRETRIGGERS = Object.freeze(['click', 'input', 'change', 'hover', 'mouseexit']);
var ASCIIWIREMETHODS = Object.freeze(['get', 'post', 'put', 'delete']);
var ASCIIWIREBLOCKS = Object.freeze({
  button: 'makebutton', field: 'makeinput', label: 'makelabel',
  title: 'maketitle', text: 'maketext', select: 'makeselect'
});
var ASCIIWIRESTAMPATTRS = Object.freeze({
  button: Object.freeze([]),
  field: Object.freeze(['type', 'name', 'value', 'placeholder', 'inputmode', 'step', 'autocomplete', 'required']),
  label: Object.freeze(['for']),
  title: Object.freeze(['level']),
  text: Object.freeze([]),
  select: Object.freeze(['options', 'name'])
});
var ASCIIWIRETEXTKINDS = Object.freeze(['button', 'label', 'title', 'text']);
var ASCIIWIREORDERS = Object.freeze(['fixed', 'autofit', 'refit']);
var ASCIIWIREAXES = Object.freeze(['horizontal', 'vertical', 'both']);

function asciiwirelower(TEXT) {
  return String(TEXT).split('').map(function (CH) {
    return (CH >= 'A' && CH <= 'Z') ? CH.toLowerCase() : CH;
  }).join('');
}

function asciiwiretrim(TEXT) {
  var HEAD = String(TEXT);
  function leadi() {
    var CH = HEAD.charAt(0);
    if (HEAD.length === 0) return HEAD;
    if (CH === ' ' || CH === '\t') { HEAD = HEAD.slice(1); return leadi(); }
    return HEAD;
  }
  var TRIMMED = leadi();
  function taili(CUR) {
    if (CUR.length === 0) return CUR;
    var CH = CUR.charAt(CUR.length - 1);
    if (CH === ' ' || CH === '\t') return taili(CUR.slice(0, CUR.length - 1));
    return CUR;
  }
  return taili(TRIMMED);
}

function asciiwirevalidname(TEXT) {
  if (typeof TEXT !== 'string' || TEXT.length === 0) return false;
  var FIRST = TEXT.charAt(0);
  if (!(FIRST >= 'a' && FIRST <= 'z')) return false;
  return TEXT.split('').every(function (CH) {
    return (CH >= 'a' && CH <= 'z') || (CH >= '0' && CH <= '9');
  });
}

function asciiwiretoken(TEXT, AT) {
  var FROM = AT || 0;
  function skip() {
    if (FROM >= TEXT.length) return FROM;
    var CH = TEXT.charAt(FROM);
    if (CH === ' ' || CH === '\t' || CH === ',') { FROM = FROM + 1; return skip(); }
    return FROM;
  }
  var START = skip();
  var END = START;
  function run() {
    if (END >= TEXT.length) return END;
    var CH = TEXT.charAt(END);
    if (CH === ' ' || CH === '\t' || CH === ',') return END;
    END = END + 1;
    return run();
  }
  var STOP = run();
  return { value: TEXT.slice(START, STOP), at: STOP };
}

function asciiwirewords(TEXT, AT) {
  var TOKEN = asciiwiretoken(TEXT, AT || 0);
  if (TOKEN.value.length === 0) return [];
  return [TOKEN.value].concat(asciiwirewords(TEXT, TOKEN.at));
}

function asciiwiregroup(TEXT, FROM, WORD, ROW, DIAG) {
  var OPEN = TEXT.indexOf('(', FROM);
  if (OPEN === -1) {
    DIAG.ADD('WIRE_GROUP', 'expected the (' + WORD + ' names) token group', ROW, FROM);
    return { ABSENT: true };
  }
  var CLOSE = TEXT.indexOf(')', OPEN);
  if (CLOSE === -1) {
    DIAG.ADD('WIRE_GROUP', 'the (' + WORD + ' token group is never closed', ROW, OPEN);
    return { ABSENT: true };
  }
  var INNER = asciiwiretrim(TEXT.slice(OPEN + 1, CLOSE));
  var HEAD = asciiwiretoken(INNER, 0);
  if (asciiwirelower(HEAD.value) !== WORD) {
    DIAG.ADD('WIRE_GROUP', 'expected (' + WORD + ' names), got "(' + INNER + '"', ROW, OPEN);
    return { ABSENT: true };
  }
  var NAMES = asciiwirewords(INNER, HEAD.at).map(asciiwirelower);
  var BAD = NAMES.filter(function (N) { return asciiwirevalidname(N) !== true; });
  if (BAD.length > 0) {
    DIAG.ADD('WIRE_GROUP', 'the ' + WORD + ' token "' + BAD[0] + '" must be a lowercase identifier', ROW, OPEN);
    return { ABSENT: true };
  }
  return { ABSENT: false, names: NAMES, at: CLOSE + 1 };
}

function asciiwireparseargs(GLYPH, ARGS, ROW, DIAG) {
  if (GLYPH === '"') {
    var MARK = ARGS.indexOf(':');
    if (MARK === -1) {
      DIAG.ADD('WIRE_STAMP', 'a stamp states TYPE:text, got "' + ARGS + '"', ROW, 0);
      return null;
    }
    var ELEMENT = asciiwirelower(asciiwiretrim(ARGS.slice(0, MARK)));
    if (ASCIIWIREELEMENTS.indexOf(ELEMENT) === -1) {
      DIAG.ADD('WIRE_STAMP', 'unknown stamped element "' + ELEMENT + '": the design draws '
        + ASCIIWIREELEMENTS.join(', '), ROW, 0);
      return null;
    }
    var TAIL = ARGS.slice(MARK + 1);
    var FACEEND = -1;
    var ATTRS = {};
    TAIL.split(' ').reduce(function (POS, WORD) {
      var STEP = POS + WORD.length + 1;
      if (WORD.length === 0) return STEP;
      var ISATTR = WORD.indexOf('=') !== -1 || asciiwirelower(WORD) === 'required';
      if (ISATTR && FACEEND === -1) FACEEND = POS;
      if (FACEEND === -1) return STEP;
      if (WORD.indexOf('=') === -1) {
        if (asciiwirelower(WORD) === 'required') {
          if (ASCIIWIRESTAMPATTRS[ELEMENT].indexOf('required') === -1) {
            DIAG.ADD('WIRE_STAMP', 'the "' + ELEMENT + '" face carries no required flag', ROW, POS);
          } else ATTRS.required = true;
        } else DIAG.ADD('WIRE_STAMP', 'the stamp attribute "' + WORD + '" must state key=value', ROW, POS);
        return STEP;
      }
      var EQ = WORD.indexOf('=');
      var KEY = asciiwirelower(WORD.slice(0, EQ));
      var VAL = WORD.slice(EQ + 1);
      if (ASCIIWIRESTAMPATTRS[ELEMENT].indexOf(KEY) === -1) {
        DIAG.ADD('WIRE_STAMP', '"' + ELEMENT + '" carries no attribute "' + KEY + '": allowed are '
          + ASCIIWIRESTAMPATTRS[ELEMENT].join(', '), ROW, POS);
      } else if (KEY === 'level') {
        if (asciisdigits(VAL) !== true || !(Number(VAL) >= 1) || !(Number(VAL) <= 3)) {
          DIAG.ADD('WIRE_STAMP', 'title level must be 1, 2 or 3, got "' + VAL + '"', ROW, POS);
        } else ATTRS.level = Number(VAL);
      } else if (KEY === 'required') {
        if (VAL !== 'true') DIAG.ADD('WIRE_STAMP', 'required takes no value (write it bare), got "' + VAL + '"', ROW, POS);
        else ATTRS.required = true;
      } else if (VAL.length === 0) {
        DIAG.ADD('WIRE_STAMP', 'the stamp attribute "' + KEY + '" has no value', ROW, POS);
      } else ATTRS[KEY] = VAL;
      return STEP;
    }, 0);
    var FACE = asciiwiretrim(FACEEND === -1 ? TAIL : TAIL.slice(0, FACEEND));
    return { KIND: 'stamp', GLYPH: GLYPH, ROW: ROW, ELEMENT: ELEMENT, TEXT: FACE, ATTRS: ATTRS };
  }
  if (GLYPH === '@') {
    var NAME = asciiwiretoken(ARGS, 0);
    var LOWER = asciiwirelower(NAME.value);
    if (asciiwirevalidname(LOWER) !== true) {
      DIAG.ADD('WIRE_PORTAL', 'a portal name must be a lowercase identifier, got "' + NAME.value + '"', ROW, 0);
      return null;
    }
    var NEXT = asciiwiretoken(ARGS, NAME.at);
    var NEXTLOW = asciiwirelower(NEXT.value);
    if (ASCIIWIRETRIGGERS.indexOf(NEXTLOW) !== -1) {
      var ETAIL = asciiwiretoken(ARGS, NEXT.at);
      if (ETAIL.value.length > 0) {
        DIAG.ADD('WIRE_PORTAL', 'an element portal states only a name and an event, extra "' + ETAIL.value + '"', ROW, 0);
        return null;
      }
      return { KIND: 'portal', GLYPH: GLYPH, ROW: ROW, FORM: 'element', NAME: LOWER, EVENT: NEXTLOW };
    }
    if (NEXT.value.length > 0 && asciiwirevalidname(NEXTLOW) === true) {
      var EVERY = asciiwiretoken(ARGS, NEXT.at);
      if (asciiwirelower(EVERY.value) !== 'every') {
        DIAG.ADD('WIRE_PORTAL', 'a portal states an event or "<variable> every <ms>", got "' + EVERY.value + '"', ROW, 0);
        return null;
      }
      var MS = asciiwiretoken(ARGS, EVERY.at);
      if (asciisdigits(MS.value) !== true || !(Number(MS.value) > 0)) {
        DIAG.ADD('WIRE_PORTAL', 'the portal interval must be a positive number of ms, got "' + MS.value + '"', ROW, 0);
        return null;
      }
      var VTAIL = asciiwiretoken(ARGS, MS.at);
      if (VTAIL.value.length > 0) {
        DIAG.ADD('WIRE_PORTAL', 'a variable portal states name, variable, every and ms only', ROW, 0);
        return null;
      }
      return { KIND: 'portal', GLYPH: GLYPH, ROW: ROW, FORM: 'variable', NAME: LOWER, VARIABLE: NEXTLOW, INTERVAL: Number(MS.value) };
    }
    DIAG.ADD('WIRE_PORTAL', 'a portal states "<name> <event>" or "<name> <variable> every <ms>", got "' + NEXT.value + '"', ROW, 0);
    return null;
  }
  if (GLYPH === '?') {
    var REFNAME = asciiwiretoken(ARGS, 0);
    var REFLOW = asciiwirelower(REFNAME.value);
    if (asciiwirevalidname(REFLOW) !== true) {
      DIAG.ADD('WIRE_PORTAL', 'a portal reference states one lowercase name, got "' + REFNAME.value + '"', ROW, 0);
      return null;
    }
    var RTAIL = asciiwiretoken(ARGS, REFNAME.at);
    if (RTAIL.value.length > 0) {
      DIAG.ADD('WIRE_PORTAL', 'a portal reference carries only the name, extra "' + RTAIL.value + '"', ROW, 0);
      return null;
    }
    return { KIND: 'reference', GLYPH: GLYPH, ROW: ROW, NAME: REFLOW };
  }
  if (GLYPH === '(') {
    var ROUTE = asciiwiretoken(ARGS, 0);
    if (ROUTE.value.charAt(0) !== '/') {
      DIAG.ADD('WIRE_CALL', 'a call wire states /route, got "' + ROUTE.value + '"', ROW, 0);
      return null;
    }
    var METHOD = 'POST';
    var RAT = ROUTE.at;
    var MT = asciiwiretoken(ARGS, RAT);
    var MLOW = asciiwirelower(MT.value);
    if (ASCIIWIREMETHODS.indexOf(MLOW) !== -1) { METHOD = MLOW.toUpperCase(); RAT = MT.at; }
    else if (MLOW !== 'as' && MLOW.length > 0) {
      DIAG.ADD('WIRE_CALL', 'the method must be one of ' + ASCIIWIREMETHODS.join(', ') + ', got "' + MT.value + '"', ROW, 0);
      return null;
    }
    var AS = '';
    var ATOK = asciiwiretoken(ARGS, RAT);
    if (ATOK.value.length > 0) {
      if (asciiwirelower(ATOK.value) !== 'as') {
        DIAG.ADD('WIRE_CALL', 'a call states /route [METHOD] [as name], got "' + ATOK.value + '"', ROW, 0);
        return null;
      }
      var ANAME = asciiwiretoken(ARGS, ATOK.at);
      AS = asciiwirelower(ANAME.value);
      if (asciiwirevalidname(AS) !== true) {
        DIAG.ADD('WIRE_CALL', 'the call name must be a lowercase identifier, got "' + ANAME.value + '"', ROW, 0);
        return null;
      }
      var ATAIL = asciiwiretoken(ARGS, ANAME.at);
      if (ATAIL.value.length > 0) {
        DIAG.ADD('WIRE_CALL', 'a call wire ends at its name, extra "' + ATAIL.value + '"', ROW, 0);
        return null;
      }
    }
    return { KIND: 'call', GLYPH: GLYPH, ROW: ROW, ROUTE: ROUTE.value, METHOD: METHOD, AS: AS };
  }
  if (GLYPH === ')') {
    var WNAME = asciiwiretoken(ARGS, 0);
    var WLOW = asciiwirelower(WNAME.value);
    if (asciiwirevalidname(WLOW) !== true) {
      DIAG.ADD('WIRE_WRITE', 'a write wire names an exported writer, got "' + WNAME.value + '"', ROW, 0);
      return null;
    }
    var WORDS = asciiwirewords(ARGS, WNAME.at).map(asciiwirelower);
    var FROMNAMES = [];
    var ONBOX = '';
    var WMODE = 'tail';
    var WWALK = function (I) {
      if (I >= WORDS.length) return '';
      var W = WORDS[I];
      if (WMODE === 'tail') {
        if (W === 'from') { WMODE = 'from'; return WWALK(I + 1); }
        if (W === 'on') { WMODE = 'on'; return WWALK(I + 1); }
        DIAG.ADD('WIRE_WRITE', 'the write wire takes "writer [from names] [on box]", stray "' + W + '"', ROW, 0);
        return 'bad';
      }
      if (WMODE === 'from') {
        if (W === 'on') { WMODE = 'on'; return WWALK(I + 1); }
        if (asciiwirevalidname(W) !== true) {
          DIAG.ADD('WIRE_WRITE', 'the from-source "' + W + '" must be a lowercase identifier', ROW, 0);
          return 'bad';
        }
        FROMNAMES.push(W);
        return WWALK(I + 1);
      }
      if (WMODE === 'on') {
        if (ONBOX.length > 0) {
          DIAG.ADD('WIRE_WRITE', 'a write wire places its product in one box only', ROW, 0);
          return 'bad';
        }
        if (asciiwirevalidname(W) !== true) {
          DIAG.ADD('WIRE_WRITE', 'the "on" target "' + W + '" must be a box id', ROW, 0);
          return 'bad';
        }
        ONBOX = W;
        WMODE = 'done';
        return WWALK(I + 1);
      }
      DIAG.ADD('WIRE_WRITE', 'the write wire ends at its target, stray "' + W + '"', ROW, 0);
      return 'bad';
    };
    if (WWALK(0) === 'bad') return null;
    return { KIND: 'write', GLYPH: GLYPH, ROW: ROW, NAME: WLOW, FOUND: WNAME.value, FROM: FROMNAMES, ON: ONBOX };
  }
  if (GLYPH === '$') {
    var FNAME = asciiwiretoken(ARGS, 0);
    var FLOW = asciiwirelower(FNAME.value);
    if (asciiwirevalidname(FLOW) !== true) {
      DIAG.ADD('WIRE_FN', 'a function wire names an exported fn block, got "' + FNAME.value + '"', ROW, 0);
      return null;
    }
    var ING = asciiwiregroup(ARGS, FNAME.at, 'in', ROW, DIAG);
    if (ING.ABSENT === true) return null;
    var OUTG = asciiwiregroup(ARGS, ING.at, 'out', ROW, DIAG);
    if (OUTG.ABSENT === true) return null;
    var FTAIL = asciiwiretoken(ARGS, OUTG.at);
    if (FTAIL.value.length > 0) {
      DIAG.ADD('WIRE_FN', 'the function wire ends after its (out names) group, extra "' + FTAIL.value + '"', ROW, 0);
      return null;
    }
    if (ING.names.length === 0) {
      DIAG.ADD('WIRE_FN', 'the (in names) group of "' + FLOW + '" names no token', ROW, 0);
      return null;
    }
    return { KIND: 'fn', GLYPH: GLYPH, ROW: ROW, NAME: FLOW, FOUND: FNAME.value, INPUTS: ING.names, OUTPUTS: OUTG.names };
  }
  if (GLYPH === '&') {
    var ANAME = asciiwiretoken(ARGS, 0);
    var ALow = asciiwirelower(ANAME.value);
    if (asciiwirevalidname(ALow) !== true) {
      DIAG.ADD('WIRE_ATTACH', 'an attach wire names an exported block, got "' + ANAME.value + '"', ROW, 0);
      return null;
    }
    var AWALK = asciiwirewords(ARGS, ANAME.at).map(asciiwirelower);
    var AON = '';
    var ABAD = AWALK.reduce(function (ISBAD, W) {
      if (ISBAD) return ISBAD;
      if (AON.length === 0 && W === 'on') { AON = 'wait'; return false; }
      if (AON === 'wait') {
        if (asciiwirevalidname(W) !== true) {
          DIAG.ADD('WIRE_ATTACH', 'the "on" target "' + W + '" must be a box id', ROW, 0);
          return true;
        }
        AON = W;
        return false;
      }
      DIAG.ADD('WIRE_ATTACH', 'the attach wire takes "block [on box]", stray "' + W + '"', ROW, 0);
      return true;
    }, false);
    if (ABAD === true) return null;
    return { KIND: 'attach', GLYPH: GLYPH, ROW: ROW, NAME: ALow, FOUND: ANAME.value, ON: AON === 'wait' ? '' : AON };
  }
  if (GLYPH === '^') {
    var LT = asciiwiretoken(ARGS, 0);
    if (LT.value.length === 0) return { KIND: 'layout', GLYPH: GLYPH, ROW: ROW, GAP: { ABSENT: true } };
    if (asciiwirelower(LT.value) === 'gap') {
      var GN = asciiwiretoken(ARGS, LT.at);
      if (asciisdigits(GN.value) !== true || !(Number(GN.value) > 0)) {
        DIAG.ADD('WIRE_LAYOUT', 'the arrangement gap must be a positive number of px, got "' + GN.value + '"', ROW, 0);
        return null;
      }
      var GTAIL = asciiwiretoken(ARGS, GN.at);
      if (GTAIL.value.length > 0) {
        DIAG.ADD('WIRE_LAYOUT', 'the layout pass states only an optional gap', ROW, 0);
        return null;
      }
      return { KIND: 'layout', GLYPH: GLYPH, ROW: ROW, GAP: { ABSENT: false, VALUE: Number(GN.value) } };
    }
    if (asciisdigits(LT.value) === true && Number(LT.value) > 0) {
      var DT = asciiwiretoken(ARGS, LT.at);
      if (DT.value.length > 0) {
        DIAG.ADD('WIRE_LAYOUT', 'the layout pass states only an optional gap', ROW, 0);
        return null;
      }
      return { KIND: 'layout', GLYPH: GLYPH, ROW: ROW, GAP: { ABSENT: false, VALUE: Number(LT.value) } };
    }
    DIAG.ADD('WIRE_LAYOUT', 'the layout pass takes an optional gap in px, got "' + LT.value + '"', ROW, 0);
    return null;
  }
  var THEME = asciiwiretoken(ARGS, 0);
  var THELOWER = asciiwirelower(THEME.value);
  if (asciiwirevalidname(THELOWER) !== true) {
    DIAG.ADD('WIRE_STYLE', 'the style pass names an exported ruleset, got "' + THEME.value + '"', ROW, 0);
    return null;
  }
  var THTAIL = asciiwiretoken(ARGS, THEME.at);
  if (THTAIL.value.length > 0) {
    DIAG.ADD('WIRE_STYLE', 'the style pass names one ruleset only', ROW, 0);
    return null;
  }
  return { KIND: 'style', GLYPH: GLYPH, ROW: ROW, THEME: THELOWER };
}

function asciiwireretired(TEXT) {
  var HITS = [];
  function probe(SEQ, MEANING) {
    if (TEXT.indexOf(SEQ) === -1) return;
    HITS.push('"' + SEQ + '" is not this language: ' + MEANING);
  }
  probe('-> ', 'writes route through a ) line naming an exported writer');
  probe('<- ', 'calls wire through a ( line stating /route');
  probe('#on ', 'behaviour opens from an @ portal and is bound by a ? reference');
  probe('~style', 'the style pass is % ruleset');
  probe('%layout', 'the layout pass is ^');
  probe('@state', 'a watched variable is a portal: @ name variable every ms');
  probe('+ button ', 'a button is its own [id] box stamped "button:Face');
  probe('+ field ', 'a field is its own [id] box stamped "field:Placeholder');
  probe('+ card ', 'a card is its own [id] box between walls');
  probe('+ board ', 'the board is the section box itself');
  probe('+ label ', 'a label is its own [id] box stamped "label:Text for=boxid');
  probe('+ title ', 'a title is its own [id] box stamped "title:Heading level=2');
  probe('+ text ', 'a text is its own [id] box stamped "text:Prose');
  return HITS;
}

function asciiwiresplit(GRID, DIAG) {
  var LINES = [];
  function postat(TEXT, FROM) {
    function always(CH) {
      return CH === '|' || (CH !== '!' && CH !== ':' && ASCIIWALLFAMILIES.vertical.indexOf(CH) !== -1);
    }
    function scan(I, SPACEBEFORE) {
      if (I >= TEXT.length) return I;
      var CH = TEXT.charAt(I);
      if (always(CH) === true) return I;
      if (SPACEBEFORE === true && ASCIIWALLFAMILIES.vertical.indexOf(CH) !== -1) return I;
      return scan(I + 1, CH === ' ' || CH === '\t');
    }
    var PREV = FROM > 0 ? TEXT.charAt(FROM - 1) : ' ';
    return scan(FROM, PREV === ' ' || PREV === '\t');
  }
  function blanks(N) {
    if (N <= 0) return '';
    return ' ' + blanks(N - 1);
  }
  function nextglyph(TEXT, AT) {
    function scan(I) {
      if (I >= TEXT.length) return -1;
      var MEAS = asciimeasureat(TEXT, I);
      if (MEAS !== null) return scan(I + MEAS.LENGTH);
      if (ASCIIWIREGLYPHS.indexOf(TEXT.charAt(I)) !== -1) return I;
      return scan(I + 1);
    }
    return scan(AT);
  }
  function rowscan(TEXT, R, OUT, AT) {
    var SPAN = nextglyph(TEXT, AT);
    if (SPAN === -1) return OUT + TEXT.slice(AT);
    var END = postat(TEXT, SPAN + 1);
    var GLYPH = TEXT.charAt(SPAN);
    var REC = asciiwireparseargs(GLYPH, asciiwiretrim(TEXT.slice(SPAN + 1, END)), R, DIAG);
    if (REC !== null) {
      REC.COL = SPAN;
      LINES.push(REC);
    }
    return rowscan(TEXT, R, OUT + TEXT.slice(AT, SPAN) + blanks(END - SPAN), END);
  }
  function walk(R) {
    if (R >= GRID.HEIGHT) return [];
    var TEXT = GRID.ROWS[R];
    var BEFORE = LINES.length;
    var CLEAN = rowscan(TEXT, R, '', 0);
    if (LINES.length === BEFORE) {
      asciiwireretired(TEXT).forEach(function (HIT) {
        DIAG.ADD('WIRE_VOCAB', 'line ' + (R + 1) + ': ' + HIT, R, 0);
      });
      return [TEXT].concat(walk(R + 1));
    }
    return [CLEAN].concat(walk(R + 1));
  }
  var ROWS = walk(0);
  var WIDTH = ROWS.reduce(function (BEST, LINE) { return LINE.length > BEST ? LINE.length : BEST; }, 0);
  var PADDED = ROWS.map(function (LINE) {
    var OUT = LINE;
    function fill() {
      if (OUT.length >= WIDTH) return OUT;
      OUT = OUT + ' ';
      return fill();
    }
    return fill();
  });
  return { GRID: { ROWS: PADDED, WIDTH: WIDTH, HEIGHT: PADDED.length }, LINES: LINES };
}

function asciiwirehulls(GRID) {
  var TOKENS = asciitokens(GRID);
  var KINDS = asciikindsof(GRID, TOKENS);
  var MEASURES = asciimeasures(GRID);
  asciihealwalls(GRID, KINDS, MEASURES);
  var RULES = asciirules({});
  var PART = asciipartition(GRID, KINDS, RULES);
  var REGIONS = asciidepths(PART.REGIONS);
  var CLOSED = REGIONS.filter(function (REGION) { return REGION.CLOSED === true; });
  var BOXES = CLOSED.map(function (REGION) {
    return {
      INDEX: REGION.INDEX,
      CELL: { TOP: REGION.TOP, BOTTOM: REGION.BOTTOM, LEFT: REGION.LEFT, RIGHT: REGION.RIGHT },
      DEPTH: REGION.DEPTH, LABELS: [], WORDS: [], PARENT: -1, CHILDREN: [],
      WIDTH: { ABSENT: true }, HEIGHT: { ABSENT: true }, LINES: []
    };
  });
  var BYINDEX = {};
  BOXES.forEach(function (B) { BYINDEX[B.INDEX] = B; });
  TOKENS.forEach(function (TOKEN) {
    var OWNER = BYINDEX[PART.REGIONOF[TOKEN.ROW + ':' + TOKEN.COL]];
    if (OWNER === undefined) return;
    if (TOKEN.BRACKETED === true) OWNER.LABELS.push(TOKEN);
    else OWNER.WORDS.push(TOKEN);
  });
  var FRAME = asciiframe(GRID, KINDS);
  var ORPHANS = [];
  var OWNED = [];
  if (FRAME !== null && MEASURES.length > 0) {
    var CHOSEN = asciitheory(asciiproposals(MEASURES, asciifactsof(GRID, FRAME, MEASURES), FRAME, CLOSED));
    OWNED = asciicommitreadings(CHOSEN, MEASURES).OWNED;
    ORPHANS = CHOSEN.CHOSEN.filter(function (C) { return C.READING === 'unbound'; })
      .map(function (C) { return C.M; });
  }
  OWNED.forEach(function (ENTRY) {
    var M = ENTRY.MEASURE;
    var O = ENTRY.OWNER;
    var HIT = BOXES.filter(function (B) {
      var C = B.CELL;
      return C.TOP === O.TOP && C.BOTTOM === O.BOTTOM && C.LEFT === O.LEFT && C.RIGHT === O.RIGHT;
    })[0];
    if (HIT === undefined) return;
    if (M.AXIS === 'width' && HIT.WIDTH.ABSENT === true) HIT.WIDTH = { ABSENT: false, VALUE: M.VALUE, UNIT: M.UNIT };
    if (M.AXIS === 'height' && HIT.HEIGHT.ABSENT === true) HIT.HEIGHT = { ABSENT: false, VALUE: M.VALUE, UNIT: M.UNIT };
  });
  function insideof(A, B) {
    return B.CELL.TOP > A.CELL.TOP && B.CELL.BOTTOM < A.CELL.BOTTOM &&
      B.CELL.LEFT > A.CELL.LEFT && B.CELL.RIGHT < A.CELL.RIGHT;
  }
  function areaof(B) {
    return (B.CELL.BOTTOM - B.CELL.TOP) * (B.CELL.RIGHT - B.CELL.LEFT);
  }
  BOXES.forEach(function (B) {
    var BEST = null;
    BOXES.forEach(function (A) {
      if (A === B || insideof(A, B) !== true) return;
      if (BEST === null || areaof(A) < areaof(BEST)) BEST = A;
    });
    B.PARENT = BEST === null ? -1 : BEST.INDEX;
  });
  BOXES.forEach(function (B) {
    if (B.PARENT !== -1) BYINDEX[B.PARENT].CHILDREN.push(B.INDEX);
  });
  BOXES.forEach(function (B) {
    B.CHILDREN = B.CHILDREN.map(function (I) { return BYINDEX[I]; }).sort(function (X, Y) {
      if (X.CELL.TOP !== Y.CELL.TOP) return X.CELL.TOP - Y.CELL.TOP;
      return X.CELL.LEFT - Y.CELL.LEFT;
    }).map(function (C) { return C.INDEX; });
  });
  function boxat(ROW, COL) { return BYINDEX[PART.REGIONOF[ROW + ':' + COL]]; }
  return { GRID: GRID, PART: PART, BOXES: BOXES, BYINDEX: BYINDEX, boxat: boxat,
    insideof: insideof, ORPHANS: ORPHANS };
}

function asciiwirefit(B, DIAG) {
  var ORDERS = B.WORDS.filter(function (T) {
    return ASCIIWIREORDERS.indexOf(asciiwirelower(asciiwiretrim(T.TEXT))) !== -1;
  });
  if (ORDERS.length === 0) return { ABSENT: true };
  if (ORDERS.length > 1) {
    DIAG.ADD('WIRE_FIT', 'the box "' + B.ID + '" states ' + ORDERS.length
      + ' dynamic orders: a box carries one of fixed, autofit or refit', ORDERS[1].ROW, ORDERS[1].COL);
    return { ABSENT: true };
  }
  var TOKEN = ORDERS[0];
  var ORDER = asciiwirelower(asciiwiretrim(TOKEN.TEXT));
  var AXIS = 'both';
  if (ORDER === 'autofit') {
    var AX = B.WORDS.filter(function (T) {
      return ASCIIWIREAXES.indexOf(asciiwirelower(asciiwiretrim(T.TEXT))) !== -1;
    });
    if (AX.length > 0) AXIS = asciiwirelower(asciiwiretrim(AX[0].TEXT));
  }
  return { ABSENT: false, ORDER: ORDER, AXIS: ORDER === 'autofit' ? AXIS : '', ROW: TOKEN.ROW, COL: TOKEN.COL };
}

function asciiwireisboardwall(GRID, B) {
  if (!GRID || !Array.isArray(GRID.ROWS) || !B || !B.CELL) return false;
  var TOPROW = B.CELL.TOP > 0 ? B.CELL.TOP - 1 : 0;
  var BOTROW = B.CELL.BOTTOM + 1 < GRID.HEIGHT ? B.CELL.BOTTOM + 1 : B.CELL.BOTTOM;
  var TOP = GRID.ROWS[TOPROW] || '';
  var BOT = GRID.ROWS[BOTROW] || '';
  function hasdouble(LINE) {
    var C = B.CELL.LEFT;
    while (C <= B.CELL.RIGHT) {
      var CH = LINE.charAt(C);
      if (CH === '=' || CH === '\u2550') return true;
      C = C + 1;
    }
    return false;
  }
  return hasdouble(TOP) || hasdouble(BOT);
}

var ASCIIWIREFLOATWORD = 'float';

function asciiwirefloat(B) {
  var HIT = B.WORDS.filter(function (T) {
    return asciiwirelower(asciiwiretrim(T.TEXT)) === ASCIIWIREFLOATWORD;
  });
  return HIT.length > 0 ? { ABSENT: false, ROW: HIT[0].ROW, COL: HIT[0].COL } : { ABSENT: true };
}

function asciiwireorigin(B, COMMIT) {
  if (!B.POS || B.POS.ABSENT === true) return null;
  if (B.PARENT === -1) return null;
  var PC = (COMMIT.BYINDEX[B.PARENT] || {}).CELL;
  if (!PC) return null;
  var SW = PC.RIGHT - PC.LEFT + 1;
  var SH = PC.BOTTOM - PC.TOP + 1;
  if (SW <= 0 || SH <= 0) return null;
  var X = Math.round((B.CELL.LEFT - PC.LEFT) * 1000 / SW) / 10;
  var Y = Math.round((B.CELL.TOP - PC.TOP) * 1000 / SH) / 10;
  return { X: (X > 0 ? X : null), Y: (Y > 0 ? Y : null) };
}

function asciiwiredesign(B, COMMIT) {
  if (B.PARENT === -1) {
    var SW = B.CELL.RIGHT - B.CELL.LEFT + 1;
    var SH = B.CELL.BOTTOM - B.CELL.TOP + 1;
    return Object.freeze({ X: 0, Y: 0, WIDTH: SW, HEIGHT: SH, ORDER: 0, BESIDE: false, BELOW: false });
  }
  var P = COMMIT.BYINDEX[B.PARENT];
  if (!P || !P.CELL) return null;
  var PW = P.CELL.RIGHT - P.CELL.LEFT + 1;
  var PH = P.CELL.BOTTOM - P.CELL.TOP + 1;
  if (PW <= 0 || PH <= 0) return null;
  var X = Math.round((B.CELL.LEFT - P.CELL.LEFT) * 1000 / PW) / 10;
  var Y = Math.round((B.CELL.TOP - P.CELL.TOP) * 1000 / PH) / 10;
  var W = Math.round((B.CELL.RIGHT - B.CELL.LEFT + 1) * 1000 / PW) / 10;
  var H = Math.round((B.CELL.BOTTOM - B.CELL.TOP + 1) * 1000 / PH) / 10;
  var SIBLINGS = (P.CHILDREN || []).map(function (CI) { return COMMIT.BYINDEX[CI]; });
  var HASBESIDE = SIBLINGS.some(function (S) {
    return S !== B && S.CELL.TOP <= B.CELL.BOTTOM && B.CELL.TOP <= S.CELL.BOTTOM;
  });
  var HASBELOW = SIBLINGS.some(function (S) {
    return S !== B && (S.CELL.TOP > B.CELL.BOTTOM || B.CELL.TOP > S.CELL.BOTTOM);
  });
  return Object.freeze({
    X: String(X) + '%',
    Y: String(Y) + '%',
    WIDTH: String(W) + '%',
    HEIGHT: String(H) + '%',
    ORDER: SIBLINGS.indexOf(B),
    BESIDE: HASBESIDE,
    BELOW: HASBELOW
  });
}

function asciiwirebind(SHEET, LINES, DIAG) {
  SHEET.ORPHANS.forEach(function (M) {
    DIAG.ADD('WIRE_MEASURE', 'the measure ' + M.VALUE + (M.UNIT === 'px' ? 'px' : '%') + ' on the ' + M.AXIS
      + ' has no consistent reading after the last line: it binds no wall, geometry or box', M.ROW, M.COL);
  });
  var BYID = {};
  SHEET.BOXES.forEach(function (B) {
    B.ID = '';
    B.STAMP = { ABSENT: true };
    if (B.LABELS.length !== 1) {
      DIAG.ADD('WIRE_ID', 'the box at line ' + (B.CELL.TOP + 1) + ' carries ' + B.LABELS.length
        + ' bracketed ids: every closed box is exactly one object named [id]', B.CELL.TOP, B.CELL.LEFT);
      return;
    }
    var ID = asciiwirelower(asciiwiretrim(B.LABELS[0].TEXT));
    if (asciiwirevalidname(ID) !== true) {
      DIAG.ADD('WIRE_ID', 'the id "' + B.LABELS[0].TEXT + '" must be lowercase letters and digits',
        B.LABELS[0].ROW, B.LABELS[0].COL);
      return;
    }
    if (BYID[ID] !== undefined) {
      DIAG.ADD('WIRE_DUP', 'the id "' + ID + '" names two boxes: a design draws an object once',
        B.LABELS[0].ROW, B.LABELS[0].COL);
      return;
    }
    BYID[ID] = B;
    B.ID = ID;
  });
  function rootof(B) {
    var WALK = B;
    function up() {
      if (WALK.PARENT === -1) return WALK;
      WALK = SHEET.BYINDEX[WALK.PARENT];
      return up();
    }
    return up();
  }
  SHEET.BOXES.forEach(function (B) {
    B.ROOT = rootof(B);
    B.KIDS = B.CHILDREN.map(function (I) { return SHEET.BYINDEX[I]; })
      .filter(function (C) { return C.ID.length > 0; })
      .map(function (C) { return C.ID; });
    B.LINES = B.LINES.slice().sort(function (X, Y) { return X.ROW - Y.ROW; });
    B.FIT = B.ID.length > 0 ? asciiwirefit(B, DIAG) : { ABSENT: true };
    B.POS = B.ID.length > 0 ? asciiwirefloat(B) : { ABSENT: true };
  });
  LINES.forEach(function (REC) {
    var HOST = SHEET.boxat(REC.ROW, REC.COL);
    if (HOST === undefined) {
      DIAG.ADD('WIRE_ORPHAN', 'the ' + REC.GLYPH + ' directive on line ' + (REC.ROW + 1)
        + ' sits inside no closed box: walls establish the level a directive belongs to', REC.ROW, REC.COL);
      return;
    }
    REC.HOST = HOST;
    HOST.LINES.push(REC);
  });
  var PORTALS = {};
  SHEET.BOXES.forEach(function (B) {
    if (B.PARENT === -1 && B.ID.length > 0) PORTALS[B.ID] = {};
  });
  SHEET.BOXES.forEach(function (B) {
    if (B.ID.length === 0) return;
    B.BOARDWALL = asciiwireisboardwall(SHEET.GRID, B);
    B.LINES.forEach(function (REC) {
      if (REC.KIND !== 'stamp') return;
      if (B.PARENT === -1) {
        DIAG.ADD('WIRE_STAMP', 'the section box "' + B.ID + '" is the board: stamps belong inside it', REC.ROW, REC.COL);
        return;
      }
      if (B.BOARDWALL === true) {
        DIAG.ADD('WIRE_STAMP', 'the sub-board "' + B.ID + '" uses board walls (= or \u2550) and cannot be stamped as a leaf element', REC.ROW, REC.COL);
        return;
      }
      if (B.STAMP.ABSENT !== true) {
        DIAG.ADD('WIRE_STAMP', 'the box "' + B.ID + '" is stamped twice', REC.ROW, REC.COL);
        return;
      }
      if (B.KIDS.length > 0) {
        DIAG.ADD('WIRE_STAMP', 'the box "' + B.ID + '" is stamped "' + REC.ELEMENT + '" yet holds boxes: a stamp makes a leaf, only cards hold objects', REC.ROW, REC.COL);
        return;
      }
      if (ASCIIWIRETEXTKINDS.indexOf(REC.ELEMENT) !== -1 && REC.TEXT.length === 0) {
        DIAG.ADD('WIRE_STAMP', 'the stamped "' + REC.ELEMENT + '" box "' + B.ID + '" states no face text', REC.ROW, REC.COL);
      }
      if (REC.ELEMENT === 'label' && REC.ATTRS.for === undefined) {
        DIAG.ADD('WIRE_STAMP', 'the stamped "label" box "' + B.ID + '" must state for=boxid', REC.ROW, REC.COL);
      }
      if (REC.ELEMENT === 'select' && REC.ATTRS.options === undefined) {
        DIAG.ADD('WIRE_STAMP', 'the stamped "select" box "' + B.ID + '" must state options=chainname', REC.ROW, REC.COL);
      }
      B.STAMP = REC;
    });
  });
  SHEET.BOXES.forEach(function (B) {
    if (B.ID.length === 0) return;
    B.LINES.forEach(function (REC) {
      if (REC.KIND === 'portal') {
        var MAP = PORTALS[B.ROOT.ID];
        if (MAP === undefined) return;
        if (MAP[REC.NAME] !== undefined) {
          DIAG.ADD('WIRE_PORTAL', 'the portal "' + REC.NAME + '" is established twice in section "' + B.ROOT.ID + '"', REC.ROW, REC.COL);
          return;
        }
        if (REC.FORM === 'element') {
          if (B.PARENT === -1) {
            DIAG.ADD('WIRE_PORTAL', 'the portal "' + REC.NAME + '" cannot open on the section box itself', REC.ROW, REC.COL);
            return;
          }
          if (B.STAMP.ABSENT === true) {
            DIAG.ADD('WIRE_PORTAL', 'the portal "' + REC.NAME + '" opens on events of the card "' + B.ID + '": events belong to stamped elements', REC.ROW, REC.COL);
          }
          if ((REC.EVENT === 'input' || REC.EVENT === 'change')
              && (B.STAMP.ABSENT === true || (B.STAMP.ELEMENT !== 'field' && B.STAMP.ELEMENT !== 'select'))) {
            DIAG.ADD('WIRE_PORTAL', 'the portal "' + REC.NAME + '" opens on "' + REC.EVENT + '" which only a field or select fires', REC.ROW, REC.COL);
          }
        }
        MAP[REC.NAME] = { BOXID: B.ID, REC: REC };
      }
    });
  });
  SHEET.BOXES.forEach(function (B) {
    if (B.ID.length === 0) return;
    B.LINES.forEach(function (REC) {
      if (REC.KIND === 'stamp' || REC.KIND === 'portal' || REC.KIND === 'reference') return;
      asciiwiretypecheck(REC, DIAG);
    });
  });
  SHEET.BOXES.forEach(function (B) {
    if (B.STAMP.ABSENT !== true && B.STAMP.ATTRS.for !== undefined) {
      var FORTARGET = BYID[asciiwirelower(B.STAMP.ATTRS.for)];
      if (FORTARGET === undefined) {
        DIAG.ADD('WIRE_STAMP', 'the label "' + B.ID + '" points for=' + B.STAMP.ATTRS.for + ' which no box names', B.STAMP.ROW, B.STAMP.COL);
      } else if (FORTARGET.STAMP.ABSENT === true || (FORTARGET.STAMP.ELEMENT !== 'field' && FORTARGET.STAMP.ELEMENT !== 'select')) {
        DIAG.ADD('WIRE_STAMP', 'the label "' + B.ID + '" must point for a field or select box', B.STAMP.ROW, B.STAMP.COL);
      } else if (FORTARGET.ROOT !== B.ROOT) {
        DIAG.ADD('WIRE_STAMP', 'the label "' + B.ID + '" points outside its section', B.STAMP.ROW, B.STAMP.COL);
      }
    }
  });
  var SECTIONS = SHEET.BOXES.filter(function (B) {
    return B.PARENT === -1;
  }).sort(function (X, Y) {
    if (X.CELL.TOP !== Y.CELL.TOP) return X.CELL.TOP - Y.CELL.TOP;
    return X.CELL.LEFT - Y.CELL.LEFT;
  });
  function subtree(B, ACC) {
    ACC.push(B);
    B.CHILDREN.forEach(function (CI) { subtree(SHEET.BYINDEX[CI], ACC); });
    return ACC;
  }
  SECTIONS.forEach(function (SECTION) {
    if (SECTION.ID.length === 0) return;
    var MAP = PORTALS[SECTION.ID];
    var GATE = 'boot';
    subtree(SECTION, [])
      .reduce(function (ACC, B) {
        return ACC.concat(B.LINES.filter(function (REC) {
          return REC.KIND !== 'stamp' && REC.KIND !== 'portal';
        }));
      }, [])
      .sort(function (X, Y) { return X.ROW - Y.ROW || X.COL - Y.COL; })
      .forEach(function (REC) {
        if (REC.KIND === 'reference') {
          if (MAP[REC.NAME] === undefined) {
            DIAG.ADD('WIRE_PORTAL', 'line ' + (REC.ROW + 1) + ' references the portal "' + REC.NAME
              + '" which no box in section "' + SECTION.ID + '" establishes', REC.ROW, REC.COL);
            return;
          }
          GATE = REC.NAME;
          return;
        }
        REC.GATE = GATE;
        if (REC.KIND === 'layout' || REC.KIND === 'style') {
          if (REC.HOST !== SECTION) {
            DIAG.ADD('WIRE_LEVEL', 'the ' + REC.KIND
              + ' pass belongs to the section box, not inside "' + REC.HOST.ID + '"', REC.ROW, REC.COL);
          }
          return;
        }
        if (REC.KIND === 'write' || REC.KIND === 'attach') {
          var TARGETID = REC.ON.length > 0 ? REC.ON : REC.HOST.ID;
          var TARGET = BYID[TARGETID];
          if (TARGET === undefined) {
            DIAG.ADD('WIRE_TARGET', 'the ' + REC.GLYPH + ' wire on line ' + (REC.ROW + 1) + ' places into "'
              + TARGETID + '" which no box names', REC.ROW, REC.COL);
          } else if (TARGET.ROOT !== SECTION) {
            DIAG.ADD('WIRE_TARGET', 'the wire on line ' + (REC.ROW + 1) + ' places into another section', REC.ROW, REC.COL);
          } else if (TARGET.PARENT !== -1 && TARGET.STAMP.ABSENT !== true) {
            DIAG.ADD('WIRE_TARGET', 'the wire on line ' + (REC.ROW + 1) + ' places into the stamped leaf "'
              + TARGET.ID + '": objects enter cards and the board, not faces', REC.ROW, REC.COL);
          }
        }
      });
  });
  SECTIONS.forEach(function (SECTION) {
    if (SECTION.ID.length === 0) return;
    var MAP = PORTALS[SECTION.ID];
    var USED = {};
    function marklines(B) {
      B.LINES.forEach(function (REC) { if (REC.KIND === 'reference') USED[REC.NAME] = true; });
      B.CHILDREN.forEach(function (CI) { marklines(SHEET.BYINDEX[CI]); });
    }
    marklines(SECTION);
    Object.keys(MAP).forEach(function (NAME) {
      if (USED[NAME] !== true) {
        DIAG.ADD('WIRE_PORTAL', 'the portal "' + NAME + '" is established and never referenced: behaviour needs its ? marker',
          MAP[NAME].REC.ROW, MAP[NAME].REC.COL);
      }
    });
  });
  var NAMED = SECTIONS.filter(function (B) { return B.ID.length > 0; });
  if (NAMED.length === 0) {
    DIAG.ADD('WIRE_DESIGN', 'the design closes no named section box: a wire design draws at least one [id] between walls', 0, 0);
  }
  SHEET.BOXES.filter(function (B) { return B.ID.length > 0; }).forEach(function (B) {
    var TYPED = { ID: B.ID, PARENT: B.PARENT, DEPTH: B.DEPTH, KIDS: B.KIDS,
      WIDTH: B.WIDTH, HEIGHT: B.HEIGHT, LINES: B.LINES };
    try {
      asciivalidate('wirebox', TYPED);
    } catch (E) {
      DIAG.ADD('WIRE_BOX', 'the box "' + B.ID + '" is not a well-typed section member: ' + E.message,
        B.CELL.TOP, B.CELL.LEFT);
    }
  });
  return { BYID: BYID, BYINDEX: SHEET.BYINDEX, BOXES: SHEET.BOXES,
    SECTIONS: NAMED.map(function (B) { return B.ID; }), PORTALS: PORTALS };
}

function asciiwireenvelope(NAME) {
  var OUT = {};
  OUT[NAME] = 'object';
  OUT[NAME + 'id'] = 'string';
  OUT[NAME + 'html'] = 'string';
  return OUT;
}

function asciiwireonly(NAME, TYPE) {
  var OUT = {};
  OUT[NAME] = TYPE;
  return OUT;
}

function asciiwirerefobjname(REFD) {
  var NAME = (REFD.command && REFD.command.properties && typeof REFD.command.properties.objectname === 'string')
    ? REFD.command.properties.objectname
    : (typeof REFD.objectname === 'string' ? REFD.objectname : '');
  return NAME;
}

function asciiwirematchref(REFD, REC) {
  var REFIN = (Array.isArray(REFD.inputs) ? REFD.inputs : []).map(asciiwirelower);
  var REFOUT = Object.keys(REFD.outputs || {}).map(asciiwirelower);
  var MISSINGIN = REC.INPUTS.filter(function (N) { return REFIN.indexOf(N) === -1; })
    .map(function (N) { return 'input ' + N; });
  var MISSINGOUT = REC.OUTPUTS.filter(function (N) { return REFOUT.indexOf(N) === -1; })
    .map(function (N) { return 'output ' + N; });
  return { MISSING: MISSINGIN.concat(MISSINGOUT), FOUNDIN: REFIN, FOUNDOUT: REFOUT };
}

function asciiwiretypecheck(REC, DIAG) {
  if (REC.KIND === 'call') {
    if (asciitype('route', REC.ROUTE) !== true) {
      DIAG.ADD('WIRE_TYPE', 'line ' + (REC.ROW + 1) + ' states a call to "' + REC.ROUTE
        + '": a route is /path, owned by the spec= input', REC.ROW, REC.COL);
    }
    if (asciitype('method', asciiwirelower(REC.METHOD)) !== true) {
      DIAG.ADD('WIRE_TYPE', 'line ' + (REC.ROW + 1) + ' calls with method "' + REC.METHOD
        + '": the language knows ' + ASCIIWIREMETHODS.join(', '), REC.ROW, REC.COL);
    }
    return;
  }
  if (REC.KIND === 'portal' && REC.FORM === 'element' && asciitype('event', REC.EVENT) !== true) {
    DIAG.ADD('WIRE_TYPE', 'the portal "' + REC.NAME + '" opens on "' + REC.EVENT
      + '": elements fire ' + ASCIIWIRETRIGGERS.join(', '), REC.ROW, REC.COL);
  }
  if (REC.KIND === 'stamp' && asciitype('elementkind', REC.ELEMENT) !== true) {
    DIAG.ADD('WIRE_TYPE', 'the box at line ' + (REC.ROW + 1) + ' stamps "' + REC.ELEMENT
      + '": the design draws ' + ASCIIWIREELEMENTS.join(', '), REC.ROW, REC.COL);
  }
  function refword(REC) {
    if (REC.FOUND === undefined || REC.FOUND === REC.NAME) return '"' + REC.NAME + '"';
    return '"' + REC.NAME + '" (the design writes "' + REC.FOUND + '" but exports are lowercase)';
  }
  if (REC.KIND === 'write') {
    var WREF = getref(REC.NAME);
    if (!WREF || WREF.element !== 'BLOCK') {
      DIAG.ADD('WIRE_REF', 'line ' + (REC.ROW + 1) + ' routes through ' + refword(REC)
        + ' but no block is exported under that name: registerref it before the wire block compiles',
        REC.ROW, REC.COL);
      return;
    }
    if (WREF.type !== 'writer') {
      DIAG.ADD('WIRE_REF', 'line ' + (REC.ROW + 1) + ' routes through ' + refword(REC)
        + ': ) needs a writer block, the export is a ' + String(WREF.type) + ' block', REC.ROW, REC.COL);
      return;
    }
    REC.OBJNAME = asciiwirerefobjname(WREF);
    if (REC.OBJNAME.length === 0) {
      DIAG.ADD('WIRE_REF', 'the writer "' + REC.NAME + '" publishes no objectname: wire places only objects '
        + 'a block declares as an output', REC.ROW, REC.COL);
    }
    return;
  }
  if (REC.KIND === 'fn') {
    var REFD = getref(REC.NAME);
    if (!REFD || REFD.element !== 'BLOCK') {
      DIAG.ADD('WIRE_REF', 'line ' + (REC.ROW + 1) + ' invokes ' + refword(REC)
        + ' but no block is exported under that name: registerref it before the wire block compiles',
        REC.ROW, REC.COL);
      return;
    }
    if (REFD.type !== 'fn') {
      DIAG.ADD('WIRE_REF', 'line ' + (REC.ROW + 1) + ' invokes ' + refword(REC)
        + ': $ needs an fn block, the export is a ' + String(REFD.type) + ' block', REC.ROW, REC.COL);
      return;
    }
    var CHECK = asciiwirematchref(REFD, REC);
    if (CHECK.MISSING.length > 0) {
      DIAG.ADD('WIRE_INTERFACE', 'line ' + (REC.ROW + 1) + ' tokens for "' + REC.NAME + '" miss the exported '
        + 'block: ' + CHECK.MISSING.join(', ') + ' (block inputs ' + (CHECK.FOUNDIN.join(', ') || 'none')
        + ', outputs ' + (CHECK.FOUNDOUT.join(', ') || 'none') + ')', REC.ROW, REC.COL);
    }
    return;
  }
  if (REC.KIND === 'attach') {
    var AREF = getref(REC.NAME);
    if (!AREF || AREF.element !== 'BLOCK') {
      DIAG.ADD('WIRE_REF', 'line ' + (REC.ROW + 1) + ' attaches ' + refword(REC)
        + ' but no block is exported under that name: registerref it before the wire block compiles',
        REC.ROW, REC.COL);
      return;
    }
    REC.OBJNAME = asciiwirerefobjname(AREF);
    if (REC.OBJNAME.length === 0) {
      DIAG.ADD('WIRE_REF', 'the ' + String(AREF.type) + ' block "' + REC.NAME
        + '" publishes no objectname: attach places only objects a block declares as an output',
        REC.ROW, REC.COL);
    }
  }
}

function asciiwireroutefields(SPEC, REC, SECTIONID) {
  var WHERE = 'section "' + SECTIONID + '" wires ' + REC.GLYPH + ' ' + REC.ROUTE + ' on line ' + (REC.ROW + 1);
  if (!SPEC || typeof SPEC !== 'object' || !SPEC.paths || typeof SPEC.paths !== 'object') {
    throw asciifail('WIRE_SPEC', WHERE + ': routes are typed by the api document and the wire block carries '
      + 'no spec= input (spec: the name of a chain value holding the openapi record)');
  }
  var PATHSPEC = SPEC.paths[REC.ROUTE];
  if (!PATHSPEC || typeof PATHSPEC !== 'object') {
    var KNOWN = Object.keys(SPEC.paths).slice(0, 8).join(', ');
    throw asciifail('WIRE_SPEC', WHERE + ': the spec declares no path "' + REC.ROUTE + '"; it knows '
      + KNOWN + (Object.keys(SPEC.paths).length > 8 ? ', ...' : ''));
  }
  var OPSPEC = PATHSPEC[asciiwirelower(REC.METHOD)];
  if (!OPSPEC || typeof OPSPEC !== 'object') {
    throw asciifail('WIRE_SPEC', WHERE + ': the path declares no ' + asciiwirelower(REC.METHOD)
      + ' operation; it offers ' + Object.keys(PATHSPEC).join(', '));
  }
  function props(NODE) {
    if (!NODE || typeof NODE !== 'object' || !NODE.schema || !NODE.schema.properties ||
        typeof NODE.schema.properties !== 'object') return [];
    return Object.keys(NODE.schema.properties).map(asciiwirelower).filter(function (F) {
      return asciiwirevalidname(F) === true;
    });
  }
  var REQUEST = [];
  var PARAMS = Array.isArray(OPSPEC.parameters) ? OPSPEC.parameters : [];
  PARAMS.forEach(function (P) {
    if (P && typeof P.name === 'string' &&
        (P.in === 'query' || P.in === 'path' || P.in === 'formData' || P.in === 'body')) {
      var FIELD = asciiwirelower(P.name);
      if (asciiwirevalidname(FIELD) === true && REQUEST.indexOf(FIELD) === -1) REQUEST.push(FIELD);
    }
  });
  if (OPSPEC.requestBody && OPSPEC.requestBody.content) {
    props(OPSPEC.requestBody.content['application/json']).forEach(function (F) {
      if (REQUEST.indexOf(F) === -1) REQUEST.push(F);
    });
  }
  var RESPONSES = OPSPEC.responses && typeof OPSPEC.responses === 'object' ? OPSPEC.responses : {};
  var KEY = RESPONSES['200'] !== undefined ? '200' : (RESPONSES.default !== undefined ? 'default' : '');
  var RESPONSE = KEY.length === 0 ? [] : props((RESPONSES[KEY] || {}).content
    ? RESPONSES[KEY].content['application/json'] : null);
  return { REQUEST: REQUEST, RESPONSE: RESPONSE };
}

function asciiwiregenerate(COMMIT, SECTIONID, SPEC) {
  var ROOT = COMMIT.BYID[SECTIONID];
  var BOARD = SECTIONID + 'board';
  var BLOCKS = [];
  function objname(ID) { return ID === SECTIONID ? BOARD : ID + 'object'; }
  function placevalues(B) {
    var PLACE = {};
    if (B.WIDTH.ABSENT !== true) PLACE.width = B.WIDTH.UNIT === 'percent' ? String(B.WIDTH.VALUE) + '%' : B.WIDTH.VALUE;
    if (B.HEIGHT.ABSENT !== true) PLACE.height = B.HEIGHT.UNIT === 'percent' ? String(B.HEIGHT.VALUE) + '%' : B.HEIGHT.VALUE;
    var ORIGIN = asciiwireorigin(B, COMMIT);
    if (ORIGIN && ORIGIN.X !== null) PLACE.x = ORIGIN.X === null ? null : String(ORIGIN.X) + '%';
    if (ORIGIN && ORIGIN.Y !== null) PLACE.y = ORIGIN.Y === null ? null : String(ORIGIN.Y) + '%';
    return PLACE;
  }
  function buildbox(B) {
    var PROPS = { objectname: objname(B.ID), id: B.ID };
    var INPUTS = [];
    var TYPE = 'makecard';
    if (B.PARENT === -1 || B.BOARDWALL === true || (B.STAMP.ABSENT === true && B.CHILDREN.length > 0)) TYPE = 'board';
    if (B.PARENT !== -1 && B.STAMP.ABSENT !== true) {
      var STAMP = B.STAMP;
      TYPE = ASCIIWIREBLOCKS[STAMP.ELEMENT];
      if (STAMP.TEXT.length > 0) PROPS.text = STAMP.TEXT;
      Object.keys(STAMP.ATTRS).forEach(function (KEY) {
        if (KEY === 'for') {
          PROPS.for = objname(asciiwirelower(STAMP.ATTRS.for));
          INPUTS.push(PROPS.for);
        } else if (KEY === 'options') {
          PROPS.options = STAMP.ATTRS.options;
          INPUTS.push(STAMP.ATTRS.options);
        } else PROPS[KEY] = STAMP.ATTRS[KEY];
      });
    }
    var PLACE = placevalues(B);
    if (Object.keys(PLACE).length > 0) PROPS.place = PLACE;
    var DESIGN = asciiwiredesign(B, COMMIT);
    if (DESIGN !== null) PROPS.design = DESIGN;
    if (TYPE === 'makecard') {
      PROPS.fit = (B.FIT && B.FIT.ABSENT !== true) ? B.FIT.ORDER
        : ((B.WIDTH.ABSENT !== true && B.HEIGHT.ABSENT !== true) ? 'fixed' : 'autofit');
      if (PROPS.fit === 'autofit' && B.FIT && B.FIT.ABSENT !== true && B.FIT.AXIS) PROPS.axis = B.FIT.AXIS;
    }
    BLOCKS.push(makeblock(B.ID + 'build', TYPE, null, {
      command: { properties: PROPS }, inputs: INPUTS, outputs: asciiwireenvelope(objname(B.ID))
    }));
    B.CHILDREN.forEach(function (CI) { buildbox(COMMIT.BYINDEX[CI]); });
  }
  function placebox(B) {
    B.CHILDREN.forEach(function (CI) { placebox(COMMIT.BYINDEX[CI]); });
    var NAMES = B.KIDS.map(function (ID) { return objname(ID); });
    if (NAMES.length === 0) return;
    var LISTOUT = B.ID + 'children';
    BLOCKS.push(makeblock(B.ID + 'gather', 'asciigather', null, {
      items: NAMES, objectname: LISTOUT, inputs: NAMES, outputs: asciiwireonly(LISTOUT, 'array')
    }));
    BLOCKS.push(makeblock(B.ID + 'attach', 'insertelement', null, {
      command: { properties: { objectname: B.ID + 'insert', target: objname(B.ID), elements: LISTOUT } },
      inputs: [objname(B.ID), LISTOUT], outputs: asciiwireonly(B.ID + 'insert', 'object')
    }));
  }
  buildbox(ROOT);
  placebox(ROOT);
  COMMIT.BOXES.forEach(function (B) {
    if (B.ID.length === 0 || !B.FIT || B.FIT.ABSENT === true) return;
    if (B.ROOT !== ROOT) return;
    var FITPROPS = { id: B.ID, order: B.FIT.ORDER };
    if (B.FIT.ORDER === 'autofit') FITPROPS.axis = B.FIT.AXIS;
    BLOCKS.push(makeblock(B.ID + 'fit', 'domquery', null, {
      command: { COMMAND: 'fitmonitor', properties: FITPROPS },
      inputs: [], outputs: asciiwireonly(B.ID + 'fit', 'object')
    }));
  });
  var LINESET = [];
  function collectlines(B) {
    B.LINES.forEach(function (REC) { LINESET.push(REC); });
    B.CHILDREN.forEach(function (CI) { collectlines(COMMIT.BYINDEX[CI]); });
  }
  collectlines(ROOT);
  LINESET = LINESET.filter(function (REC) { return REC.GATE !== undefined; })
    .sort(function (X, Y) { return X.ROW - Y.ROW; });
  function emitcall(REC, GROUP) {
    var FIELDS = asciiwireroutefields(SPEC, REC, SECTIONID);
    var RESP = FIELDS.RESPONSE;
    var MAPIN = {};
    FIELDS.REQUEST.forEach(function (F) { MAPIN[F] = { from: F }; });
    var MAPOUT = {};
    RESP.forEach(function (F) { MAPOUT[F] = { from: F }; });
    var OUTMAP = {};
    var WHERE = 'section "' + SECTIONID + '" calls ' + REC.ROUTE + ' on line ' + (REC.ROW + 1);
    if (REC.AS.length > 0) {
      if (RESP.length > 0) {
        throw asciifail('WIRE_SPEC', WHERE + ': the response already names ' + RESP.join(', ')
          + ' — "as" carries a fieldless response');
      }
      OUTMAP[REC.AS] = 'any';
    } else if (RESP.length === 0) {
      throw asciifail('WIRE_SPEC', WHERE + ': the response declares no fields — state "as <name>" to carry the whole result');
    } else {
      RESP.forEach(function (F) { OUTMAP[F] = 'any'; });
    }
    GROUP.push(makeblock((REC.AS.length > 0 ? REC.AS : RESP[0]) + 'call' + REC.ROW, 'api', null, {
      route: REC.ROUTE, method: REC.METHOD,
      mapping: { payload: MAPIN, response: MAPOUT },
      inputs: FIELDS.REQUEST.slice(), outputs: OUTMAP, allowundefinedinputs: true
    }));
    return { fields: REC.AS.length > 0 ? [REC.AS] : RESP };
  }
  function emitplace(REC, GROUP, WOBJ, VERB) {
    var TARGET = REC.ON.length > 0 ? COMMIT.BYID[REC.ON] : REC.HOST;
    var LISTOUT = REC.NAME + VERB + REC.ROW + 'list';
    GROUP.push(makeblock(REC.NAME + VERB + REC.ROW, 'asciigather', null, {
      items: [WOBJ], objectname: LISTOUT, inputs: [WOBJ], outputs: asciiwireonly(LISTOUT, 'array')
    }));
    GROUP.push(makeblock(REC.NAME + VERB + REC.ROW + 'put', 'insertelement', null, {
      command: { properties: { objectname: LISTOUT + 'inserted', target: objname(TARGET.ID), elements: LISTOUT } },
      inputs: [objname(TARGET.ID), LISTOUT], outputs: asciiwireonly(LISTOUT + 'inserted', 'object')
    }));
  }
  function emitwrite(REC, GROUP, STATE) {
    var SOURCE = REC.FROM.length > 0 ? REC.FROM : (STATE.last === null ? [] : STATE.last.fields);
    GROUP.push(makeblockref(REC.NAME + 'run' + REC.ROW, REC.NAME, { inputs: SOURCE, allowundefinedinputs: true }));
    emitplace(REC, GROUP, REC.OBJNAME, 'write');
  }
  function emitattach(REC, GROUP) {
    GROUP.push(makeblockref(REC.NAME + 'add' + REC.ROW, REC.NAME));
    emitplace(REC, GROUP, REC.OBJNAME, 'attach');
  }
  function emitfn(REC, GROUP) {
    GROUP.push(makeblockref(REC.NAME + 'use' + REC.ROW, REC.NAME));
  }
  function emitrec(REC, GROUP, STATE) {
    if (REC.KIND === 'call') { STATE.last = emitcall(REC, GROUP); return; }
    if (REC.KIND === 'write') { emitwrite(REC, GROUP, STATE); return; }
    if (REC.KIND === 'attach') { emitattach(REC, GROUP); return; }
    if (REC.KIND === 'fn') { emitfn(REC, GROUP); return; }
  }
  var STATE = { last: null };
  LINESET.filter(function (REC) { return REC.GATE === 'boot'; }).forEach(function (REC) {
    emitrec(REC, BLOCKS, STATE);
  });
  var POLISH = [];
  LINESET.filter(function (REC) { return REC.KIND === 'layout'; }).forEach(function (REC) {
    var PROPS = { id: SECTIONID, arrange: true };
    if (REC.GAP.ABSENT !== true) PROPS.gap = REC.GAP.VALUE;
    POLISH.push(makeblock(SECTIONID + 'order', 'domquery', null, {
      command: { COMMAND: 'boardlayout', properties: PROPS },
      inputs: [], outputs: asciiwireonly(SECTIONID + 'arranged', 'object')
    }));
  });
  LINESET.filter(function (REC) { return REC.KIND === 'style'; }).forEach(function (REC) {
    POLISH.push(makeblock(SECTIONID + 'palette', 'domquery', null, {
      command: { COMMAND: 'palettegenerate', properties: { id: SECTIONID, ruleset: REC.THEME } },
      inputs: [REC.THEME], outputs: asciiwireonly(SECTIONID + 'tuned', 'object')
    }));
  });
  var STAGE = makestage(SECTIONID, { command: 'BOOT' }, {});
  BLOCKS.forEach(function (BLK) { STAGE = appendblock(STAGE, BLK); });
  registerref(SECTIONID, STAGE);
  var POLISHID = SECTIONID + 'polish';
  if (POLISH.length > 0) {
    var PSTAGE = makestage(POLISHID, { command: 'BOOT' }, {});
    POLISH.forEach(function (BLK) { PSTAGE = appendblock(PSTAGE, BLK); });
    registerref(POLISHID, PSTAGE);
  }
  var PORTALMAP = COMMIT.PORTALS[SECTIONID] || {};
  var PORTALRUNS = Object.keys(PORTALMAP).filter(function (NAME) {
    return LINESET.some(function (REC) { return REC.GATE === NAME; });
  }).sort();
  PORTALRUNS.forEach(function (NAME) {
    var DEF = PORTALMAP[NAME];
    var CONTROL = DEF.REC.FORM === 'element'
      ? { command: 'EVENT', sourceid: DEF.BOXID, event: DEF.REC.EVENT }
      : { command: 'VARIABLE', variable: DEF.REC.VARIABLE, interval: DEF.REC.INTERVAL };
    var GROUP = [];
    var PSTATE = { last: null };
    LINESET.filter(function (REC) { return REC.GATE === NAME; }).forEach(function (REC) {
      emitrec(REC, GROUP, PSTATE);
    });
    var PSTAGE = makestage(SECTIONID + NAME + 'run', CONTROL, {});
    GROUP.forEach(function (BLK) { PSTAGE = appendblock(PSTAGE, BLK); });
    registerref(SECTIONID + NAME + 'run', PSTAGE);
  });
  return { section: SECTIONID, board: BOARD, polish: POLISHID, haspolish: POLISH.length > 0,
    portals: PORTALRUNS.map(function (N) { return SECTIONID + N + 'run'; }) };
}

function asciiwireplan(TEXT) {
  if (typeof TEXT !== 'string' || TEXT.length === 0) {
    throw asciifail('WIRE_DESIGN', 'a wire diagram is a literal design of lines');
  }
  var GRID = asciigrid(TEXT);
  var DIAG = asciidiags();
  var SPLIT = asciiwiresplit(GRID, DIAG);
  var SHEET;
  try {
    SHEET = asciiwirehulls(SPLIT.GRID);
  } catch (E) {
    DIAG.ADD('WIRE_READ', E && E.message ? E.message : String(E), 0, 0);
    DIAG.THROWIFANY();
    throw E;
  }
  var COMMIT = asciiwirebind(SHEET, SPLIT.LINES, DIAG);
  DIAG.THROWIFANY();
  return COMMIT;
}

function compileasciigatherblock(MERGED, ID, SIG) {
  var ITEMS = Array.isArray(MERGED.items) ? MERGED.items : [];
  var OUTNAME = typeof MERGED.objectname === 'string' && MERGED.objectname.length > 0
    ? MERGED.objectname : (String(ID) + 'list');
  if (ITEMS.length === 0) {
    throw asciifail('GATHER_EMPTY', 'gather block "' + String(ID) + '" must name items');
  }
  if (ITEMS.some(function (N) { return typeof N !== 'string' || N.length === 0; })) {
    throw asciifail('GATHER_ITEM', 'gather block "' + String(ID) + '" names every item as a chain value');
  }
  if (!Object.prototype.hasOwnProperty.call(SIG.outputs || {}, OUTNAME)) {
    throw asciifail('GATHER_OUTPUT', 'gather block "' + String(ID) + '" must declare ' + OUTNAME
      + ' as an output: the collected list has to reach the chain');
  }
  return function (env) {
    var LIST = ITEMS.map(function (ITEM) { return compilepathaccessor(ITEM)(env); })
      .filter(function (VALUE) { return VALUE !== undefined && VALUE !== null; });
    var OUT = {};
    OUT[OUTNAME] = LIST;
    return OUT;
  };
}

function compilewireblock(MERGED, ID, SIG) {
  var DIAGRAM = MERGED.diagram;
  if (typeof DIAGRAM !== 'string' || DIAGRAM.length === 0) {
    throw asciifail('WIRE_DESIGN', 'block "' + String(ID) + '" states diagram as a literal design, found '
      + typeof DIAGRAM);
  }
  if (MERGED.spec !== undefined && typeof MERGED.spec !== 'string') {
    throw asciifail('WIRE_SPEC', 'block "' + String(ID) + '" states spec as the name of a chain value');
  }
  var OUTNAME = typeof MERGED.objectname === 'string' && MERGED.objectname.length > 0
    ? MERGED.objectname : 'wire';
  if (!Object.prototype.hasOwnProperty.call(SIG.outputs || {}, OUTNAME)) {
    throw asciifail('WIRE_OUTPUTS', 'block "' + String(ID) + '" must declare ' + OUTNAME
      + ' as an output: the section roster has to reach the chain');
  }
  var COMMIT = asciiwireplan(DIAGRAM);
  return function (env) {
    var SPEC = null;
    if (typeof MERGED.spec === 'string' && MERGED.spec.length > 0) {
      SPEC = compilepathaccessor(MERGED.spec)(env);
    }
    var GENERATED = COMMIT.SECTIONS.map(function (SID) { return asciiwiregenerate(COMMIT, SID, SPEC); });
    var OUT = {};
    OUT[OUTNAME] = {
      regions: GENERATED.map(function (G) { return G.section; }),
      boards: GENERATED.map(function (G) { return G.board; }),
      polishes: GENERATED.filter(function (G) { return G.haspolish; }).map(function (G) { return G.polish; }),
      portals: GENERATED.reduce(function (ACC, G) { return ACC.concat(G.portals); }, [])
    };
    return Promise.resolve(OUT);
  };
}

function asciiregister() {
  objectblock('asciigather', ['items', 'objectname'], { items: 'array', objectname: 'string' },
    compileasciigatherblock);
  objectblock('wire', ['diagram', 'spec', 'objectname'],
    { diagram: 'string', spec: 'string', objectname: 'string' }, compilewireblock);
}
