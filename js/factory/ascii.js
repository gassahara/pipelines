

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
  if (SPANW <= 0 || SPANH <= 0) throw asciifail('FRAME_DEGENERATE', 'the frame spans no cells');
  var AVAILW = BOUNDS.RIGHT - BOUNDS.LEFT;
  var AVAILH = BOUNDS.BOTTOM - BOUNDS.TOP;
  var ROWY = (RULES && RULES.ROWY) ? RULES.ROWY : null;
  var COLX = (RULES && RULES.COLX) ? RULES.COLX : null;
  var WIDTH;
  var HEIGHT;
  var LEFTPX;
  var TOPPX;
  if (ROWY !== null && ROWY[CELL.TOP] !== undefined && ROWY[CELL.BOTTOM + 1] !== undefined) {
    TOPPX = ROWY[CELL.TOP];
    HEIGHT = ROWY[CELL.BOTTOM + 1] - TOPPX;
  } else {
    HEIGHT = Math.round((CELL.BOTTOM - CELL.TOP + 1) * AVAILH / SPANH);
    TOPPX = BOUNDS.TOP + Math.round((CELL.TOP - FRAME.TOP) * AVAILH / SPANH);
  }
  if (COLX !== null && COLX[CELL.LEFT] !== undefined && COLX[CELL.RIGHT + 1] !== undefined) {
    LEFTPX = COLX[CELL.LEFT];
    WIDTH = COLX[CELL.RIGHT + 1] - LEFTPX;
  } else {
    WIDTH = Math.round((CELL.RIGHT - CELL.LEFT + 1) * AVAILW / SPANW);
    LEFTPX = BOUNDS.LEFT + Math.round((CELL.LEFT - FRAME.LEFT) * AVAILW / SPANW);
  }
  if (WIDTH < RULES.mincellwidth) WIDTH = RULES.mincellwidth;
  if (HEIGHT < RULES.mincellheight) HEIGHT = RULES.mincellheight;
  if (LEFTPX + WIDTH > BOUNDS.RIGHT) LEFTPX = BOUNDS.RIGHT - WIDTH;
  if (TOPPX + HEIGHT > BOUNDS.BOTTOM) TOPPX = BOUNDS.BOTTOM - HEIGHT;
  if (LEFTPX < BOUNDS.LEFT) LEFTPX = BOUNDS.LEFT;
  if (TOPPX < BOUNDS.TOP) TOPPX = BOUNDS.TOP;
  return { LEFT: LEFTPX, TOP: TOPPX, WIDTH: WIDTH, HEIGHT: HEIGHT };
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
        return D.CODE + ' at row ' + D.ROW + ' col ' + D.COL + (D.ID === '' ? '' : ' [' + D.ID + ']') + ' - ' + D.MESSAGE;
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
  if (TOPBREAK !== -1) DIAG.ADD('WALL_BROKEN', 'the top wall stops being continuous at column ' + TOPBREAK, FRAME.TOP, TOPBREAK);
  if (BOTTOMBREAK !== -1) DIAG.ADD('WALL_BROKEN', 'the bottom wall stops being continuous at column ' + BOTTOMBREAK, FRAME.BOTTOM, BOTTOMBREAK);
  var R = FRAME.TOP + 1;
  while (R < FRAME.BOTTOM) {
    if (asciiswallrow(GRID.ROWS[R], FRAME)) {
      var RC = FRAME.LEFT;
      while (RC <= FRAME.RIGHT) {
        if (asciikindof(GRID, KINDS, R, RC) !== 'wall') {
          DIAG.ADD('WALL_INCOMPLETE', 'an interior wall starting at this row breaks at column ' + RC, R, RC);
          break;
        }
        RC = RC + 1;
      }
    } else if (asciikindof(GRID, KINDS, R, FRAME.LEFT) !== 'wall' || asciikindof(GRID, KINDS, R, FRAME.RIGHT) !== 'wall') {
      DIAG.ADD('BOX_UNCLOSED_SIDE', 'row ' + R + ' has no wall on both sides of the frame', R, asciikindof(GRID, KINDS, R, FRAME.LEFT) !== 'wall' ? FRAME.LEFT : FRAME.RIGHT);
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
    var onaxis = M.AXIS === 'width'
      ? (M.COL >= REGION.LEFT - 1 && M.END <= REGION.RIGHT + 2)
      : (M.ROW >= REGION.TOP - 1 && M.ROW <= REGION.BOTTOM + 2);
    if (!onaxis) return;
    if (M.AXIS === 'height' && (M.ROW === REGION.TOP || M.ROW === REGION.TOP - 1)) return;
    var owns = M.AXIS === 'width'
      ? (M.ROW === REGION.TOP || M.ROW === REGION.TOP - 1)
      : (M.COL === REGION.LEFT || M.COL === REGION.LEFT - 1);
    var span = M.AXIS === 'width' ? REGION.RIGHT - REGION.LEFT + 1 : REGION.BOTTOM - REGION.TOP + 1;
    OUT.push({ OWNS: owns, SPAN: span, TOP: REGION.TOP, BOTTOM: REGION.BOTTOM, LEFT: REGION.LEFT, RIGHT: REGION.RIGHT });
  });
  OUT.sort(function (A, B) {
    if (A.OWNS !== B.OWNS) return A.OWNS === true ? -1 : 1;
    return A.SPAN - B.SPAN;
  });
  return OUT;
}

function asciiproposals(MEASURES, FACTS, FRAME, REGIONS) {
  var OUT = [];
  MEASURES.forEach(function (M, MI) {
    var wallrow = M.AXIS === 'height' && FACTS.WALLROWS.indexOf(M.ROW) !== -1 && M.ROW < FRAME.BOTTOM;
    var mixed = FACTS.MIXED[M.ROW] === true;
    var onframe = asciionframewall(M, FRAME);
    var owners = asciihangowners(M, REGIONS);
    var hang = owners.length > 0 ? owners[0] : { ABSENT: true };
    var subjectpossible = M.AXIS === 'width'
      ? (onframe && mixed === false)
      : ((M.ROW === FRAME.TOP || M.ROW === FRAME.BOTTOM) && mixed === false);
    if (subjectpossible) OUT.push({ MI: MI, M: M, READING: 'subject', FAMILY: 1 });
    if (wallrow && M.ROW !== FRAME.TOP) OUT.push({ MI: MI, M: M, READING: 'band', FAMILY: 2 });
    if (wallrow && M.ROW === FRAME.TOP && mixed) OUT.push({ MI: MI, M: M, READING: 'band', FAMILY: 3 });
    if (hang.ABSENT !== true) OUT.push({ MI: MI, M: M, READING: 'hang', OWNER: hang, FAMILY: 4 });
    if (onframe && mixed && (M.ROW === FRAME.TOP || M.ROW === FRAME.BOTTOM)) OUT.push({ MI: MI, M: M, READING: 'subject', FAMILY: 5 });
    if (wallrow && M.ROW === FRAME.TOP && mixed === false) OUT.push({ MI: MI, M: M, READING: 'band', FAMILY: 6 });
    OUT.push({ MI: MI, M: M, READING: 'unbound', FAMILY: 9 });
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
    var bandterms = {};
    var bandcount = 0;
    CANDIDATES.forEach(function (C) {
      if (C.READING !== 'band' || C.M.UNIT !== 'percent') return;
      bandterms[C.ID] = C.M.VALUE;
      bandcount = bandcount + 1;
    });
    if (bandcount > 1) P = lprule(P, { name: 'bandsum', terms: bandterms, sense: '<=', rhs: 100, points: 200, hard: true });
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
  var BANDS = [];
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
    if (C.READING === 'band') {
      if (BANDS.some(function (B) { return B.ROW === C.M.ROW; }) === false) {
        BANDS.push({ ROW: C.M.ROW, MEASURE: C.M });
      }
      return;
    }
    if (C.READING === 'hang') {
      asciivalidate('ownerbox', C.OWNER);
      OWNED.push({ MEASURE: C.M, OWNER: C.OWNER });
    }
  });
  MEASURES.forEach(function (M, MI) {
    if (SEEN[MI] !== true) throw asciifail('THEORY_INCOMPLETE', 'measure at row ' + M.ROW + ' col ' + M.COL + ' has no reading');
  });
  return { SUBJECTS: SUBJECTS, BANDS: BANDS, OWNED: OWNED };
}

function asciirowoffsets(BANDS, FACTS, FRAME, BOUNDS) {
  asciivaluelist('bandread', BANDS);
  var MARKS = FACTS.WALLROWS.slice();
  if (MARKS.length === 0 || MARKS[MARKS.length - 1] !== FRAME.BOTTOM + 1) MARKS.push(FRAME.BOTTOM + 1);
  var AVAIL = BOUNDS.BOTTOM - BOUNDS.TOP;
  var SEGMENTS = [];
  var m = 0;
  while (m < MARKS.length - 1) {
    var TOPROW = MARKS[m];
    var ENDROW = MARKS[m + 1];
    var DECLS = BANDS.filter(function (B) { return B.ROW === TOPROW; });
    var PX = 0;
    var DECLARED = false;
    if (DECLS.length > 0) {
      var DECL = DECLS[0].MEASURE;
      PX = DECL.UNIT === 'px' ? Math.round(DECL.VALUE) : Math.round(DECL.VALUE * AVAIL / 100);
      if (!(PX > 0)) PX = 0;
      DECLARED = PX > 0;
    }
    SEGMENTS.push({ TOP: TOPROW, END: ENDROW, CELLS: ENDROW - TOPROW - 1, PX: DECLARED ? PX : 0, DECLARED: DECLARED });
    m = m + 1;
  }
  var used = 0;
  var freecells = 0;
  SEGMENTS.forEach(function (S) {
    if (S.DECLARED) used = used + S.PX;
    else freecells = freecells + S.CELLS;
  });
  if (used > AVAIL && used > 0) {
    SEGMENTS.forEach(function (S) { if (S.DECLARED) S.PX = Math.max(1, Math.round(S.PX * AVAIL / used)); });
    used = SEGMENTS.reduce(function (A, S) { return S.DECLARED ? A + S.PX : A; }, 0);
  }
  var rest = AVAIL - used;
  if (rest < 0) rest = 0;
  var OUT = [];
  var cursor = BOUNDS.TOP;
  SEGMENTS.forEach(function (S) {
    var px = S.DECLARED ? S.PX : (freecells > 0 ? Math.round(S.CELLS * rest / freecells) : 0);
    OUT[S.TOP] = Math.round(cursor);
    var r = 1;
    while (r < S.CELLS + 1) { OUT[S.TOP + r] = Math.round(cursor); r = r + 1; }
    cursor = cursor + px;
    OUT[S.END] = Math.round(cursor);
  });
  if (MARKS.length > 0) OUT[MARKS[MARKS.length - 1]] = BOUNDS.BOTTOM;
  var V = FACTS.WALLROWS.length > 0 ? FACTS.WALLROWS[0] : FRAME.TOP;
  while (V <= FRAME.BOTTOM + 1) {
    if (typeof OUT[V] !== 'number' || isFinite(OUT[V]) === false) {
      throw asciifail('ROWY_HOLES', 'grid row ' + V + ' has no pixel offset');
    }
    V = V + 1;
  }
  return OUT;
}

var ASCIIREADINGS = Object.freeze(['subject', 'band', 'hang', 'unbound']);
var ASCIIINTERFACES = Object.freeze({
  measure: Object.freeze({ ROW: 'number', COL: 'number', END: 'number', VALUE: 'number', UNIT: 'string', AXIS: 'string' }),
  ownerbox: Object.freeze({ OWNS: 'boolean', SPAN: 'number', TOP: 'number', BOTTOM: 'number', LEFT: 'number', RIGHT: 'number' }),
  candidate: Object.freeze({ ID: 'string', MI: 'number', M: 'measure', READING: 'reading', FAMILY: 'number' }),
  bandread: Object.freeze({ ROW: 'number', MEASURE: 'measure' }),
  ownedread: Object.freeze({ MEASURE: 'measure', OWNER: 'ownerbox' })
});

function asciitype(NAME, VALUE) {
  if (NAME === 'number') return typeof VALUE === 'number' && isFinite(VALUE);
  if (NAME === 'string') return typeof VALUE === 'string' && VALUE.length > 0;
  if (NAME === 'boolean') return typeof VALUE === 'boolean';
  if (NAME === 'list') return Array.isArray(VALUE);
  if (NAME === 'record') return typeof VALUE === 'object' && VALUE !== null && Array.isArray(VALUE) === false;
  if (NAME === 'reading') return ASCIIREADINGS.indexOf(VALUE) !== -1;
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
  var FRAME = asciiframe(GRID, KINDS);
  if (FRAME === null) throw asciifail('DESIGN_FRAMELESS', 'the design carries no wall character');
  var DIAG = asciidiags();
  asciiframecheck(GRID, KINDS, FRAME, DIAG);
  var PART = asciipartition(GRID, KINDS, RULES);
  var REGIONS = asciidepths(PART.REGIONS);

  var FACTS = asciifactsof(GRID, FRAME, MEASURES);
  var CANDIDATES = asciiproposals(MEASURES, FACTS, FRAME, REGIONS);
  var THEORY = asciitheory(CANDIDATES);
  var READ = asciicommitreadings(THEORY, MEASURES);
  THEORY.CHOSEN.forEach(function (C) {
    if (C.READING !== 'unbound') return;
    DIAG.ADD('MEASURE_ORPHAN', 'the measure ' + C.M.VALUE + (C.M.UNIT === 'px' ? 'px' : '%') + ' on the ' + C.M.AXIS + ' has no consistent reading (binds no wall, band or box)', C.M.ROW, C.M.COL);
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
  RULES.ROWY = asciirowoffsets(READ.BANDS, FACTS, FRAME, BOUNDS);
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
    var PARENTBOXES = (CHAIN.length > 1) ? [CHAIN[1]] : [];
    var PARENTRECT = (PARENTBOXES.length > 0) ? asciirectof(PARENTBOXES[0], FRAME, BOUNDS, RULES) : { ABSENT: true };
    var BASEW = (PARENTRECT.ABSENT !== true) ? PARENTRECT.WIDTH : (BOUNDS.RIGHT - BOUNDS.LEFT);
    var BASEH = (PARENTRECT.ABSENT !== true) ? PARENTRECT.HEIGHT : (BOUNDS.BOTTOM - BOUNDS.TOP);
    var CHOSEN = (RULES.rectify === 'container' && CONTAINED) ? CONTAINERRECT : LABELRECT;
    CHOSEN = asciiapplymeasure(CHOSEN, STATED.WIDTH, BASEW, BASEH);
    CHOSEN = asciiapplymeasure(CHOSEN, STATED.HEIGHT, BASEW, BASEH);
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
    BANDS: READ.BANDS,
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

  var STATED = (PLAN && PLAN.FRAMEMEASURE) ? PLAN.FRAMEMEASURE : { WIDTH: [], HEIGHT: [] };
  if (ROOTID !== null && ROOTID !== undefined &&
      (STATED.WIDTH.length > 0 || STATED.HEIGHT.length > 0)) {

    var B = PLAN.BOUNDS;
    ORDERS.unshift({
      ID: String(ROOTID), X: B.LEFT, Y: B.TOP,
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
  else OUT.HEIGHT = Math.min(PX, BASEH);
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

  var CHAIN = Array.isArray(TOKEN.CHAIN) ? TOKEN.CHAIN : [];
  var FRAME = (PLAN && PLAN.FRAME) ? PLAN.FRAME : null;

  var OWNED = CHAIN.length > 0 && !relisframebox(CHAIN[0], FRAME);
  var EXTENT = OWNED ? CHAIN[0] : TOKEN.CELL;
  return {
    ID: TOKEN.ID,
    ROW: EXTENT.TOP, ENDROW: EXTENT.BOTTOM,
    COL: EXTENT.LEFT, ENDCOL: EXTENT.RIGHT,
    WIDTH: EXTENT.RIGHT - EXTENT.LEFT + 1,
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
