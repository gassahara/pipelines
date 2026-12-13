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

function relnode(TOKEN) {
  return {
    ID: TOKEN.ID,
    ROW: TOKEN.CELL.TOP,
    COL: TOKEN.CELL.LEFT,
    ENDCOL: TOKEN.CELL.RIGHT,
    WIDTH: TOKEN.CELL.RIGHT - TOKEN.CELL.LEFT + 1,
    CONTAINER: TOKEN.CONTAINER,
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
  return PLAN.TOKENS.map(relnode).sort(function (A, B) {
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
    h: Math.round(1 * 1000 / H) / 1000
  };
}

function relneighbours(NODES, NODE, RULES) {
  var SAMEBAND = NODES.filter(function (OTHER) {
    return OTHER.ROW === NODE.ROW && OTHER.ID !== NODE.ID;
  });
  var LEFT = null;
  var RIGHT = null;
  SAMEBAND.forEach(function (OTHER) {
    if (OTHER.ENDCOL < NODE.COL) {
      if (LEFT === null || OTHER.COL > LEFT.COL) LEFT = OTHER;
    }
    if (OTHER.COL > NODE.ENDCOL) {
      if (RIGHT === null || OTHER.COL < RIGHT.COL) RIGHT = OTHER;
    }
  });
  var ABOVE = null;
  var BELOW = null;
  NODES.forEach(function (OTHER) {
    if (OTHER.ID === NODE.ID) return;
    if (OTHER.CONTAINER !== NODE.CONTAINER) return;
    if (OTHER.ROW < NODE.ROW) {
      if (ABOVE === null || OTHER.ROW > ABOVE.ROW) ABOVE = OTHER;
    }
    if (OTHER.ROW > NODE.ROW) {
      if (BELOW === null || OTHER.ROW < BELOW.ROW) BELOW = OTHER;
    }
  });
  return {
    LEFT: LEFT, RIGHT: RIGHT, ABOVE: ABOVE, BELOW: BELOW,
    GAPLEFT: LEFT === null ? null : relgap(LEFT, NODE),
    GAPRIGHT: RIGHT === null ? null : relgap(NODE, RIGHT),
    GAPUP: ABOVE === null ? null : NODE.ROW - ABOVE.ROW - 1,
    GAPDOWN: BELOW === null ? null : BELOW.ROW - NODE.ROW - 1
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
      FRACTION: relfraction(NODE, CONTAINER),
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
