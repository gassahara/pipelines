var CHECKOVERFLOWTYPE;
var CORRECTOVERFLOWTYPE;
var CHECKSPACINGTYPE;
var CORRECTSPACINGTYPE;
var CHECKOVERLAPTYPE;
var CORRECTOVERLAPTYPE;
var CHECKSCROLLABILITYTYPE;
var CORRECTSCROLLABILITYTYPE;
var CHECKCONTROLLEDOVERLAYTYPE;
var CORRECTCONTROLLEDOVERLAYTYPE;
var BOARDLAYOUTTYPE;
var BOARDCHILDINTENTTYPE;
var BOARDQUERYTYPE;

var RENDERHANDLER_CHECKOVERFLOW;
var RENDERHANDLER_CORRECTOVERFLOW;
var RENDERHANDLER_CHECKSPACING;
var RENDERHANDLER_CORRECTSPACING;
var RENDERHANDLER_CHECKOVERLAP;
var RENDERHANDLER_CORRECTOVERLAP;
var RENDERHANDLER_CHECKSCROLLABILITY;
var RENDERHANDLER_CORRECTSCROLLABILITY;
var RENDERHANDLER_CHECKCONTROLLEDOVERLAY;
var RENDERHANDLER_CORRECTCONTROLLEDOVERLAY;

var BOARDLAYOUTMAXCASCADE = 6;

var BOARDLAYOUTSTATE = (function () {
  var BOARDS = {};
  return {
    set: function (BOARDID, ENTRY) { BOARDS[String(BOARDID)] = ENTRY; return ENTRY; },
    get: function (BOARDID) {
      var KEY = String(BOARDID);
      return Object.prototype.hasOwnProperty.call(BOARDS, KEY) ? BOARDS[KEY] : null;
    },
    childMode: function (BOARDID, CHILDID, MODE) {
      var KEY = String(BOARDID);
      var B = BOARDS[KEY] || (BOARDS[KEY] = { BOARDID: KEY, MODE: 'flow', SHAPE: 'stack', COLS: 1, GAP: 16, CHILDRULES: {} });
      if (!B.CHILDRULES) B.CHILDRULES = {};
      if (MODE !== undefined) {
        var PREV = B.CHILDRULES[String(CHILDID)] || {};
        B.CHILDRULES[String(CHILDID)] = {
          participation: MODE.participation || PREV.participation || 'flow',
          fitMode: MODE.fitMode || PREV.fitMode || 'autofit',
          axis: MODE.axis !== undefined ? MODE.axis : (PREV.axis || '')
        };
      }
      return B.CHILDRULES[String(CHILDID)] || { participation: 'flow', fitMode: 'autofit', axis: '' };
    },
    list: function () { return Object.keys(BOARDS).map(function (K) { return BOARDS[K]; }); },
    reset: function () { BOARDS = {}; }
  };
})();

var BOARDGEOMETRYSTATE = (function () {
  var BOARDS = {};
  var CHILDREN = {};
  return {
    setBoard: function (BOARDID, BOX) { BOARDS[String(BOARDID)] = BOX; return BOX; },
    getBoard: function (BOARDID) {
      var KEY = String(BOARDID);
      return Object.prototype.hasOwnProperty.call(BOARDS, KEY) ? BOARDS[KEY] : null;
    },
    setChild: function (CHILDID, GEOM) { CHILDREN[String(CHILDID)] = GEOM; return GEOM; },
    getChild: function (CHILDID) {
      var KEY = String(CHILDID);
      return Object.prototype.hasOwnProperty.call(CHILDREN, KEY) ? CHILDREN[KEY] : null;
    },
    dropChild: function (CHILDID) { delete CHILDREN[String(CHILDID)]; },
    forBoard: function (BOARDID) {
      var OUT = {};
      var KEY = String(BOARDID);
      Object.keys(CHILDREN).forEach(function (CID) {
        var C = CHILDREN[CID];
        if (C && C.boardId === KEY) OUT[CID] = C;
      });
      return OUT;
    },
    reset: function () { BOARDS = {}; CHILDREN = {}; }
  };
})();

function BOARDLAYOUTNUM(VALUE, FALLBACK) {
  var N = Number(VALUE);
  return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK;
}

function layoutmaxwidthpx(VALUE, VIEWPORTWIDTH) {
  if (typeof VALUE === 'number' && isFinite(VALUE)) return Math.round(VALUE);
  var N = Number(VALUE);
  return (typeof N === 'number' && isFinite(N)) ? Math.round(N) : VIEWPORTWIDTH;
}

function layoutboardrect(ARGS, VW, VH, ROLE, SC) {
  var MAXW = layoutmaxwidthpx(SC.computecardmaxwidth(VW, ROLE), VW);
  var HEIGHT = null;
  if (ARGS.HEIGHT === 'viewport') HEIGHT = VH;
  else if (typeof ARGS.HEIGHT === 'number' && ARGS.HEIGHT > 0) HEIGHT = Math.round(ARGS.HEIGHT);
  return {
    ID: String(ARGS.ID),
    LEFT: Math.round((VW - MAXW) / 2),
    TOP: 0,
    WIDTH: MAXW,
    HEIGHT: (HEIGHT === null) ? 0 : HEIGHT,
    Z: 0,
    WANTEDHEIGHT: HEIGHT
  };
}

function layoutdeclaredrect(ARGS, ID, VW, VH, ROLE, SC, GAP) {
  var BASE = layoutboardrect({ ID: ID }, VW, VH, ROLE, SC);
  function numberof(VALUE, FALLBACK) {
    var N = Number(VALUE);
    return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK;
  }
  var RECT = (ARGS && ARGS.RECT && typeof ARGS.RECT === 'object') ? ARGS.RECT : null;
  if (RECT !== null) {
    var RAWHEIGHT = (RECT.height !== undefined) ? RECT.height : RECT.HEIGHT;
    var HEIGHT = (RAWHEIGHT === 'viewport') ? Math.round((VH === null) ? 0 : VH) : numberof(RAWHEIGHT, 0);
    var WIDTH = Math.max(1, Math.round(numberof((RECT.width !== undefined) ? RECT.width : RECT.WIDTH, BASE.WIDTH)));
    return {
      ID: BASE.ID,
      LEFT: Math.round(numberof((RECT.x !== undefined) ? RECT.x : RECT.X, BASE.LEFT)),
      TOP: Math.round(numberof((RECT.y !== undefined) ? RECT.y : RECT.Y, BASE.TOP)),
      WIDTH: WIDTH,
      HEIGHT: (HEIGHT > 0) ? Math.round(HEIGHT) : 0,
      Z: numberof(RECT.z, BASE.Z),
      WANTEDHEIGHT: (HEIGHT > 0) ? Math.round(HEIGHT) : BASE.WANTEDHEIGHT
    };
  }
  if (!ARGS || typeof ARGS.AGAINST !== 'string' || ARGS.AGAINST.length === 0) return BASE;
  var OTHER = (typeof document !== 'undefined') ? document.getElementById(ARGS.AGAINST) : null;
  if (!OTHER) return BASE;
  var R = OTHER.getBoundingClientRect ? OTHER.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
  var LEFT = Math.round(R.left), TOP = Math.round(R.top);
  var OW = Math.round(R.width), OH = Math.round(R.height);
  var REL = String(ARGS.RELATION || 'below');
  var G = numberof(GAP, 0);
  if (REL === 'inside') return { ID: BASE.ID, LEFT: LEFT, TOP: TOP, WIDTH: Math.max(1, OW), HEIGHT: 0, Z: BASE.Z, WANTEDHEIGHT: BASE.WANTEDHEIGHT };
  if (REL === 'beside') return { ID: BASE.ID, LEFT: LEFT + OW + G, TOP: TOP, WIDTH: BASE.WIDTH, HEIGHT: 0, Z: BASE.Z, WANTEDHEIGHT: BASE.WANTEDHEIGHT };
  if (REL === 'over') return { ID: BASE.ID, LEFT: LEFT, TOP: TOP, WIDTH: Math.max(1, OW), HEIGHT: OH, Z: BASE.Z + 1, WANTEDHEIGHT: OH };
  return { ID: BASE.ID, LEFT: LEFT, TOP: TOP + OH + G, WIDTH: BASE.WIDTH, HEIGHT: 0, Z: BASE.Z, WANTEDHEIGHT: BASE.WANTEDHEIGHT };
}

function boardformatdim(VAL) {
  if (VAL === null || VAL === undefined) return '';
  if (typeof VAL === 'object') {
    var AMT = (VAL.AMOUNT !== undefined) ? VAL.AMOUNT : VAL.value;
    var UNIT = (VAL.UNIT !== undefined) ? VAL.UNIT : VAL.unit;
    if (typeof AMT === 'number' && isFinite(AMT)) {
      return String(Math.round(AMT * 1000) / 1000) + (typeof UNIT === 'string' && UNIT.length > 0 ? UNIT : 'px');
    }
    return '';
  }
  if (typeof VAL === 'number' && isFinite(VAL)) return String(Math.round(VAL)) + 'px';
  if (typeof VAL === 'string') return VAL;
  return '';
}

function boarddimispct(VAL) {
  if (typeof VAL === 'object' && VAL !== null) return (VAL.UNIT === '%' || VAL.unit === '%');
  if (typeof VAL === 'string') return VAL.length > 0 && VAL.charAt(VAL.length - 1) === '%';
  return false;
}

function BOARDCOMMITGEOMETRY(EL, BOARDEL, GEOM) {
  if (!EL || !EL.style || !GEOM) return false;
  EL.style.width = boardformatdim(GEOM.width);
  EL.style.height = boardformatdim(GEOM.height);
  if (GEOM.z !== null && GEOM.z !== undefined) EL.style.zIndex = String(GEOM.z);
  if (GEOM.mode === 'placed') {
    if (EL.style.position !== 'fixed' && EL.style.position !== 'absolute') {
      EL.style.position = 'relative';
    }
    EL.style.marginLeft = '';
    EL.style.marginRight = '';
    EL.style.left = '';
    EL.style.top = '';
    var FLOW = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : { left: 0, top: 0 };
    var ANCHOR = (BOARDEL && typeof BOARDEL.getBoundingClientRect === 'function')
      ? BOARDEL.getBoundingClientRect()
      : (EL.offsetParent && typeof EL.offsetParent.getBoundingClientRect === 'function' ? EL.offsetParent.getBoundingClientRect() : { left: 0, top: 0 });
    if (GEOM.x !== null && GEOM.x !== undefined) {
      if (boarddimispct(GEOM.x)) {
        EL.style.left = boardformatdim(GEOM.x);
      } else {
        var XN = (typeof GEOM.x === 'object') ? BOARDLAYOUTNUM(GEOM.x.AMOUNT !== undefined ? GEOM.x.AMOUNT : GEOM.x.value, 0) : BOARDLAYOUTNUM(GEOM.x, 0);
        EL.style.left = String(Math.round(XN + BOARDLAYOUTNUM(ANCHOR.left, 0) - BOARDLAYOUTNUM(FLOW.left, 0))) + 'px';
      }
    }
    if (GEOM.y !== null && GEOM.y !== undefined) {
      if (boarddimispct(GEOM.y)) {
        EL.style.top = boardformatdim(GEOM.y);
      } else {
        var YN = (typeof GEOM.y === 'object') ? BOARDLAYOUTNUM(GEOM.y.AMOUNT !== undefined ? GEOM.y.AMOUNT : GEOM.y.value, 0) : BOARDLAYOUTNUM(GEOM.y, 0);
        EL.style.top = String(Math.round(YN + BOARDLAYOUTNUM(ANCHOR.top, 0) - BOARDLAYOUTNUM(FLOW.top, 0))) + 'px';
      }
    }
  } else {
    EL.style.left = '';
    EL.style.top = '';
  }
  if (typeof LAYOUTTABLERECORD === 'function') {
    LAYOUTTABLERECORD(EL, {
      KIND: 'geometry',
      PROPS: {
        position: EL.style.position,
        left: EL.style.left,
        top: EL.style.top,
        width: EL.style.width,
        height: EL.style.height,
        zIndex: EL.style.zIndex
      }
    });
  }
  return true;
}

function BOARDMEASUREBOX(BOARDID) {
  var RECORDED = BOARDGEOMETRYSTATE.getBoard(BOARDID);
  var EL = (typeof document !== 'undefined' && typeof document.getElementById === 'function')
    ? document.getElementById(String(BOARDID))
    : null;
  var W = 0;
  var H = 0;
  if (EL) {
    var R = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : { width: 0, height: 0 };
    W = BOARDLAYOUTNUM(EL.clientWidth, 0) || BOARDLAYOUTNUM(R.width, 0);
    H = BOARDLAYOUTNUM(EL.clientHeight, 0) || BOARDLAYOUTNUM(R.height, 0);
  }
  if (RECORDED) {
    if (!(W > 0) && RECORDED.width > 0) W = RECORDED.width;
    if (!(H > 0) && RECORDED.height > 0) H = RECORDED.height;
  }
  return { id: String(BOARDID), el: EL, width: Math.round(W), height: Math.round(H) };
}

function BOARDPLACEMENTRULEFOR(POLICY, TAG) {
  var PL = POLICY && POLICY.placement && Array.isArray(POLICY.placement.rules) ? POLICY.placement.rules : [];
  var MATCH = null;
  for (var I = 0; I < PL.length; I += 1) {
    if (PL[I].tag === TAG) return PL[I];
    if (PL[I].tag === '*' && MATCH === null) MATCH = PL[I];
  }
  return MATCH;
}

function BOARDINTERSECTSLOCAL(A, B, GAP) {
  var G = BOARDLAYOUTNUM(GAP, 0);
  return A.x < B.x + B.width + G &&
    A.x + A.width + G > B.x &&
    A.y < B.y + B.height + G &&
    A.y + A.height + G > B.y;
}

function boardClampCandidate(ID, BOARDID, POLICY, RAW) {
  var BOX = BOARDMEASUREBOX(BOARDID || ID);
  var EL = (typeof document !== 'undefined' && typeof document.getElementById === 'function')
    ? document.getElementById(String(ID))
    : null;
  var TAG = EL && EL.tagName ? String(EL.tagName).toLowerCase() : 'div';
  var PLACE = BOARDPLACEMENTRULEFOR(POLICY, TAG) || {};
  var BOUNDS = (POLICY && POLICY.bounds) ? POLICY.bounds : { growcap: 0, overflow: 'allow', overlap: 'allow' };
  var APPLIEDPOL = [];

  var W = (RAW.WIDTH !== undefined && RAW.WIDTH !== null) ? BOARDLAYOUTNUM(RAW.WIDTH, null) : null;
  var H = (RAW.HEIGHT !== undefined && RAW.HEIGHT !== null) ? BOARDLAYOUTNUM(RAW.HEIGHT, null) : null;
  var X = (RAW.X !== undefined && RAW.X !== null) ? BOARDLAYOUTNUM(RAW.X, 0) : 0;
  var Y = (RAW.Y !== undefined && RAW.Y !== null) ? BOARDLAYOUTNUM(RAW.Y, 0) : 0;
  var MODE = (RAW.MODE === 'placed' || RAW.MODE === 'flow') ? RAW.MODE : 'flow';

  var FLOORW = (typeof LAYOUTHARDINTERACTIVE === 'function' && EL && LAYOUTHARDINTERACTIVE(EL)) ? LAYOUTHARDRULES.TARGETPX : LAYOUTHARDRULES.MINPX;
  var FLOORH = FLOORW;

  if (W !== null) {
    if (typeof PLACE.span === 'number' && PLACE.span > 0 && PLACE.span < 100 && BOX.width > 0) {
      var SPANLIM = Math.round(BOX.width * PLACE.span / 100);
      if (W > SPANLIM) { W = SPANLIM; APPLIEDPOL.push('span-clamped'); }
    }
    if (typeof PLACE.cap === 'number' && PLACE.cap > 0 && W > PLACE.cap) {
      W = PLACE.cap; APPLIEDPOL.push('cap-clamped');
    }
    if (BOUNDS.growcap > 0 && BOX.width > 0 && BOUNDS.overflow === 'clamp') {
      var BLIMW = Math.round(BOX.width * BOUNDS.growcap);
      if (W > BLIMW) { W = BLIMW; APPLIEDPOL.push('bounds-width-clamped'); }
    }
    if (W < FLOORW) { W = FLOORW; APPLIEDPOL.push('hard-floor-w'); }
    W = Math.round(W);
  }

  if (H !== null) {
    if (BOUNDS.growcap > 0 && BOX.height > 0 && BOUNDS.overflow === 'clamp') {
      var BLIMH = Math.round(BOX.height * BOUNDS.growcap);
      if (H > BLIMH) { H = BLIMH; APPLIEDPOL.push('bounds-height-clamped'); }
    }
    if (H < FLOORH) { H = FLOORH; APPLIEDPOL.push('hard-floor-h'); }
    H = Math.round(H);
  }

  if (MODE === 'placed') {
    var MARGIN = (typeof PLACE.margin === 'number' && PLACE.margin > 0) ? PLACE.margin : 0;
    if (X < MARGIN) { X = MARGIN; APPLIEDPOL.push('margin-left'); }
    if (Y < MARGIN) { Y = MARGIN; APPLIEDPOL.push('margin-top'); }
    if (BOARDID && BOX.width > 0 && W !== null && X + W > BOX.width - MARGIN) {
      X = Math.max(MARGIN, Math.round(BOX.width - W - MARGIN));
      APPLIEDPOL.push('margin-right');
    }
    if (BOARDID && BOX.height > 0 && H !== null && Y + H > BOX.height - MARGIN) {
      Y = Math.max(MARGIN, Math.round(BOX.height - H - MARGIN));
      APPLIEDPOL.push('margin-bottom');
    }
  }

  return {
    CAND: {
      ID: String(ID),
      BOARDID: BOARDID,
      MODE: MODE,
      X: Math.round(X),
      Y: Math.round(Y),
      WIDTH: W,
      HEIGHT: H,
      Z: (RAW.Z !== undefined && RAW.Z !== null) ? BOARDLAYOUTNUM(RAW.Z, 0) : null
    },
    POLICIES: APPLIEDPOL,
    BOARD: BOX
  };
}

function boardMergePlanSteps(STEPS) {
  var BYID = {};
  var ORDER = [];
  (Array.isArray(STEPS) ? STEPS : []).forEach(function (S) {
    if (!S || !S.ID) return;
    var KEY = String(S.ID);
    if (BYID[KEY] === undefined) ORDER.push(KEY);
    BYID[KEY] = S;
  });
  return ORDER.map(function (K) { return BYID[K]; });
}

function boardAskRender(MSGTYPE, PAYLOAD) {
  if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('RENDERACTOR', MSGTYPE) === true
      && typeof sendandawait === 'function') {
    var TIMEOUT = (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000;
    return sendandawait('RENDERACTOR', MSGTYPE, PAYLOAD, TIMEOUT, 'DOMRESULT');
  }
  if (MSGTYPE === 'CHECKCOLLISION' && typeof RENDERHANDLER_CHECKCOLLISION === 'function') {
    return Promise.resolve(RENDERHANDLER_CHECKCOLLISION({}, PAYLOAD).RESPONSE);
  }
  if (MSGTYPE === 'MEASURECONTENT' && typeof RENDERHANDLER_MEASURECONTENT === 'function') {
    return Promise.resolve(RENDERHANDLER_MEASURECONTENT({}, PAYLOAD).RESPONSE);
  }
  if (MSGTYPE === 'COMMITPLAN' && typeof RENDERHANDLER_COMMITPLAN === 'function') {
    return Promise.resolve(RENDERHANDLER_COMMITPLAN({}, PAYLOAD).RESPONSE);
  }
  return Promise.resolve({ ERROR: 'RENDERACTOR.' + MSGTYPE + ' unavailable' });
}

function SOLVECASCADE(ARGS) {
  var ID = String(ARGS.ID);
  var ROUTE = (Array.isArray(ARGS.ROUTE) && ARGS.ROUTE.length > 0)
    ? ARGS.ROUTE.slice()
    : ((typeof BUILDROUTE === 'function') ? BUILDROUTE(ID) : [ID]);
  var DEPTH = BOARDLAYOUTNUM(ARGS.DEPTH, 0);
  var SEEN = Array.isArray(ARGS.SEEN) ? ARGS.SEEN.slice() : [];
  if (SEEN.indexOf(ID) !== -1) {
    return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'COLLISIONCYCLE', ID: ID, ROUTE: ROUTE });
  }
  if (DEPTH > BOARDLAYOUTMAXCASCADE) {
    return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'CASCADEDEPTHLIMIT', ID: ID, ROUTE: ROUTE });
  }

  var REC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(ID) : null;
  if (DEPTH > 0 && REC && REC.MOVABLE === false) {
    return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'ELEMENTNOTMOVABLE', ID: ID, ROUTE: ROUTE });
  }
  if (ARGS.INTENT === 'move' && REC && REC.MOVABLE === false) {
    return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'ELEMENTNOTMOVABLE', ID: ID, ROUTE: ROUTE });
  }

  var POLINFO = (typeof EXTRACTPOLICIES === 'function')
    ? EXTRACTPOLICIES(ROUTE)
    : { EFFECTIVE: ARGS.POLICIES || LAYOUTRULESmerge(ROUTE[1] || ID), OVERWRITES: [], CONTRADICTIONS: [] };
  if (POLINFO.CONTRADICTIONS && POLINFO.CONTRADICTIONS.length > 0) {
    return Promise.resolve({
      APPLIED: false, REFUSED: true, CODE: 'POLICYCONTRADICTION',
      ID: ID, ROUTE: ROUTE, CONTRADICTIONS: POLINFO.CONTRADICTIONS
    });
  }
  var POLICY = POLINFO.EFFECTIVE;
  if (ARGS.POLICIES && typeof ARGS.POLICIES === 'object') {
    POLICY = ARGS.POLICIES;
  }

  var BOARDID = (typeof ARGS.BOARDID === 'string' && ARGS.BOARDID.length > 0)
    ? ARGS.BOARDID
    : (ROUTE.length > 1 ? ROUTE[1] : null);

  var PRIOR = BOARDGEOMETRYSTATE.getChild(ID) || { mode: 'flow', x: 0, y: 0, width: null, height: null, z: 0 };
  var HASXY = (ARGS.X !== undefined && ARGS.X !== null) || (ARGS.Y !== undefined && ARGS.Y !== null);
  var MODE = (ARGS.MODE === 'placed' || ARGS.MODE === 'flow')
    ? ARGS.MODE
    : (HASXY ? 'placed' : PRIOR.mode);

  var CLAMPED = boardClampCandidate(ID, BOARDID, POLICY, {
    MODE: MODE,
    X: (ARGS.X !== undefined && ARGS.X !== null) ? ARGS.X : PRIOR.x,
    Y: (ARGS.Y !== undefined && ARGS.Y !== null) ? ARGS.Y : PRIOR.y,
    WIDTH: (ARGS.WIDTH !== undefined && ARGS.WIDTH !== null) ? ARGS.WIDTH : PRIOR.width,
    HEIGHT: (ARGS.HEIGHT !== undefined && ARGS.HEIGHT !== null) ? ARGS.HEIGHT : PRIOR.height,
    Z: (ARGS.Z !== undefined && ARGS.Z !== null) ? ARGS.Z : PRIOR.z
  });

  var STEP = CLAMPED.CAND;
  var NEXTSEEN = SEEN.concat([ID]);
  var BOUNDS = (POLICY && POLICY.bounds) ? POLICY.bounds : { overlap: 'allow', overflow: 'allow' };
  var GAP = (POLICY && POLICY.fit && typeof POLICY.fit.reflowgap === 'number')
    ? POLICY.fit.reflowgap
    : ((POLICY && POLICY.arrange && typeof POLICY.arrange.gap === 'number') ? POLICY.arrange.gap : 8);

  var SHOULDCHECK = (BOARDID !== null && BOUNDS.overlap === 'ban' && STEP.MODE === 'placed' &&
    STEP.WIDTH !== null && STEP.HEIGHT !== null);

  var collisionPromise = SHOULDCHECK
    ? boardAskRender('CHECKCOLLISION', {
        ID: ID,
        BOARDID: BOARDID,
        CANDIDATE: { x: STEP.X, y: STEP.Y, width: STEP.WIDTH, height: STEP.HEIGHT },
        GAP: GAP
      })
    : Promise.resolve({ COLLIDES: false, COLLISIONS: [] });

  return collisionPromise.then(function (COL) {
    var COLLISIONS = (COL && Array.isArray(COL.COLLISIONS)) ? COL.COLLISIONS : [];
    if (COLLISIONS.length === 0) {
      return { APPLIED: true, REFUSED: false, PLAN: [STEP], POLICIES: CLAMPED.POLICIES, ROUTE: ROUTE };
    }

    var DISPLACEMENTS = COLLISIONS.map(function (SIB) {
      if (NEXTSEEN.indexOf(SIB.id) !== -1) {
        return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'COLLISIONCYCLE', ID: SIB.id });
      }
      if (SIB.movable === false) {
        return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'COLLISIONBLOCKEDBYFIXED', ID: SIB.id });
      }
      var SIBROUTE = (typeof BUILDROUTE === 'function') ? BUILDROUTE(SIB.id) : [SIB.id, BOARDID];
      var BESIDE = (POLICY && POLICY.fit && POLICY.fit.beside) ? POLICY.fit.beside : 'adaptive';
      var PUSHX = (BESIDE === 'shrink') ? (STEP.X + STEP.WIDTH + GAP) : SIB.x;
      var PUSHY = (BESIDE === 'shrink') ? SIB.y : (STEP.Y + STEP.HEIGHT + GAP);
      return SOLVECASCADE({
        ID: SIB.id,
        BOARDID: BOARDID,
        ROUTE: SIBROUTE,
        INTENT: 'move',
        MODE: 'placed',
        X: PUSHX,
        Y: PUSHY,
        WIDTH: SIB.width,
        HEIGHT: SIB.height,
        SEEN: NEXTSEEN,
        DEPTH: DEPTH + 1
      });
    });

    return Promise.all(DISPLACEMENTS).then(function (RESULTS) {
      var REFUSED = RESULTS.filter(function (R) { return !R || R.APPLIED !== true; });
      if (REFUSED.length > 0) {
        return {
          APPLIED: false,
          REFUSED: true,
          CODE: 'COLLISIONREFUSED',
          ID: ID,
          ROUTE: ROUTE,
          BLOCKERS: REFUSED
        };
      }
      var MERGED = [STEP];
      RESULTS.forEach(function (R) {
        if (Array.isArray(R.PLAN)) MERGED = MERGED.concat(R.PLAN);
      });
      return {
        APPLIED: true,
        REFUSED: false,
        PLAN: boardMergePlanSteps(MERGED),
        POLICIES: CLAMPED.POLICIES,
        ROUTE: ROUTE
      };
    });
  }).then(function (OUT) {
    if (DEPTH > 0 || !OUT || OUT.APPLIED !== true) return OUT;
    return boardAskRender('COMMITPLAN', { PLAN: OUT.PLAN }).then(function (COMMITTED) {
      var EXPLICIT = (ARGS.INTENT === 'move' || ARGS.INTENT === 'resize');
      OUT.PLAN.forEach(function (P) {
        var BBOX = {
          MODE: P.MODE,
          X: P.MODE === 'placed' ? P.X : null,
          Y: P.MODE === 'placed' ? P.Y : null,
          WIDTH: P.WIDTH,
          HEIGHT: P.HEIGHT
        };
        BOARDGEOMETRYSTATE.setChild(P.ID, {
          boardId: P.BOARDID || BOARDID,
          mode: P.MODE,
          x: P.X,
          y: P.Y,
          width: P.WIDTH,
          height: P.HEIGHT,
          z: P.Z || 0
        });
        if (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE && typeof ELEMENTSTATE.setProps === 'function') {
          var PATCH = { GEOMETRY: BBOX };
          if (EXPLICIT && String(P.ID) === ID) PATCH.ORIGIN = BBOX;
          ELEMENTSTATE.setProps(P.ID, PATCH);
        }
      });
      return {
        APPLIED: true,
        REFUSED: false,
        ID: ID,
        BOARDID: BOARDID,
        ROUTE: ROUTE,
        GEOMETRY: OUT.PLAN[0],
        PLAN: OUT.PLAN,
        POLICIES: OUT.POLICIES,
        COMMITTED: COMMITTED
      };
    });
  });
}

function BOARDSOLVEFIT(ARGS) {
  var ID = String(ARGS.ID);
  var FIT = (typeof ARGS.FIT === 'string' && ARGS.FIT.length > 0)
    ? ARGS.FIT
    : ((typeof ARGS.MODE === 'string' && ARGS.MODE.length > 0) ? ARGS.MODE : 'autofit');
  var AXIS = (typeof ARGS.AXIS === 'string' && ARGS.AXIS.length > 0) ? ARGS.AXIS : 'both';
  var ROUTE = (Array.isArray(ARGS.ROUTE) && ARGS.ROUTE.length > 0)
    ? ARGS.ROUTE.slice()
    : ((typeof BUILDROUTE === 'function') ? BUILDROUTE(ID) : [ID]);
  var BOARDID = (typeof ARGS.BOARDID === 'string' && ARGS.BOARDID.length > 0)
    ? ARGS.BOARDID
    : (ROUTE.length > 1 ? ROUTE[1] : null);

  if (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE && typeof ELEMENTSTATE.setProps === 'function') {
    ELEMENTSTATE.setProps(ID, { FIT: FIT, FITAXIS: AXIS });
  }
  if (BOARDID) {
    BOARDLAYOUTSTATE.childMode(BOARDID, ID, { fitMode: FIT, axis: AXIS });
  }

  if (ARGS.MONITORONLY === true) {
    return Promise.resolve({ APPLIED: true, MONITORED: true, ID: ID, BOARDID: BOARDID, FIT: FIT, AXIS: AXIS, ROUTE: ROUTE });
  }

  var WANTNEGOTIATE = ARGS.RENEGOTIATE === true;

  function maybeRenegotiate(BASE) {
    if (!WANTNEGOTIATE) return Promise.resolve(BASE);
    var TARGETBOARD = BOARDID || ID;
    return RENEGOTIATEBOARD(TARGETBOARD, [ID], 0).then(function (REN) {
      var OUT = {};
      Object.keys(BASE).forEach(function (K) { OUT[K] = BASE[K]; });
      OUT.RENEGOTIATED = REN;
      return OUT;
    });
  }

  function layoutResolveOriginDim(VAL, SPAN) {
    if (VAL === null || VAL === undefined || VAL === '') return null;
    if (typeof VAL === 'object') {
      var AMT = (VAL.AMOUNT !== undefined) ? VAL.AMOUNT : VAL.value;
      var UNIT = (VAL.UNIT !== undefined) ? VAL.UNIT : VAL.unit;
      if (typeof AMT !== 'number' || !isFinite(AMT)) return null;
      if (UNIT === '%') return (SPAN > 0) ? Math.round(AMT * SPAN / 100) : null;
      return Math.round(AMT);
    }
    if (typeof VAL === 'number' && isFinite(VAL)) return Math.round(VAL);
    var S = String(VAL);
    if (S.charAt(S.length - 1) === '%') {
      var N = parseFloat(S.slice(0, S.length - 1));
      return (isFinite(N) && SPAN > 0) ? Math.round(N * SPAN / 100) : null;
    }
    var P = parseFloat(S);
    return isFinite(P) ? Math.round(P) : null;
  }

  if (FIT === 'fixed') {
    var FREC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(ID) : null;
    var ORIG = FREC ? FREC.ORIGIN : null;
    var BBOX = BOARDMEASUREBOX(BOARDID || ID);
    var RESTOREW = ORIG ? layoutResolveOriginDim(ORIG.WIDTH, BBOX.width) : null;
    var RESTOREH = ORIG ? layoutResolveOriginDim(ORIG.HEIGHT, BBOX.height) : null;
    var RESTOREX = ORIG ? layoutResolveOriginDim(ORIG.X, BBOX.width) : null;
    var RESTOREY = ORIG ? layoutResolveOriginDim(ORIG.Y, BBOX.height) : null;
    var HASRESTOREXY = !!(ORIG && (RESTOREX !== null || RESTOREY !== null));
    var HASRESTOREDIM = (RESTOREW !== null || RESTOREH !== null);
    if (ORIG && (HASRESTOREXY || HASRESTOREDIM)) {
      return SOLVECASCADE({
        ID: ID,
        BOARDID: BOARDID,
        ROUTE: ROUTE,
        INTENT: 'restore',
        MODE: ORIG.MODE || (HASRESTOREXY ? 'placed' : 'flow'),
        X: RESTOREX !== null ? RESTOREX : 0,
        Y: RESTOREY !== null ? RESTOREY : 0,
        WIDTH: RESTOREW,
        HEIGHT: RESTOREH,
        SEEN: [],
        DEPTH: 0
      }).then(function (RES) {
        RES.FIT = 'fixed';
        RES.AXIS = AXIS;
        RES.RESTORED = ORIG;
        return maybeRenegotiate(RES);
      });
    }
    return boardAskRender('MEASURECONTENT', { ID: ID, BOARDID: BOARDID }).then(function (MEAS) {
      if (MEAS && MEAS.CURRENT && typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) {
        var CURBOX = { MODE: 'flow', X: null, Y: null, WIDTH: MEAS.CURRENT.width, HEIGHT: MEAS.CURRENT.height };
        ELEMENTSTATE.setProps(ID, { ORIGIN: CURBOX, GEOMETRY: CURBOX });
      }
      return maybeRenegotiate({ APPLIED: true, ID: ID, BOARDID: BOARDID, FIT: 'fixed', AXIS: AXIS, ROUTE: ROUTE, COMMITTED: false, REASON: 'fixedlocked' });
    });
  }

  return boardAskRender('MEASURECONTENT', { ID: ID, BOARDID: BOARDID }).then(function (MEAS) {
    if (!MEAS || MEAS.ERROR !== undefined) {
      return { APPLIED: false, ID: ID, FIT: FIT, ERROR: (MEAS && MEAS.ERROR) || 'measurefailed' };
    }
    if (MEAS.HIDDEN === true) {
      return { APPLIED: false, ID: ID, FIT: FIT, AXIS: AXIS, REASON: 'elementhidden', MEASURED: MEAS };
    }

    var CUR = MEAS.CURRENT || { x: 0, y: 0, width: 0, height: 0 };
    var WANTW = (AXIS === 'horizontal' || AXIS === 'both') ? MEAS.WIDTH : CUR.width;
    var WANTH = (AXIS === 'vertical' || AXIS === 'both') ? MEAS.HEIGHT : CUR.height;

    if (FIT === 'refit') {
      var POL = (typeof EXTRACTPOLICIES === 'function') ? EXTRACTPOLICIES(ROUTE).EFFECTIVE : LAYOUTRULESmerge(BOARDID || ID);
      var ALLOWSHRINK = !(POL && POL.fit && POL.fit.allowShrink === false);
      if (!ALLOWSHRINK) {
        if (WANTW < CUR.width) WANTW = CUR.width;
        if (WANTH < CUR.height) WANTH = CUR.height;
      }
    }

    if (Math.abs(WANTW - CUR.width) <= 1 && Math.abs(WANTH - CUR.height) <= 1) {
      return maybeRenegotiate({ APPLIED: true, ID: ID, BOARDID: BOARDID, FIT: FIT, AXIS: AXIS, ROUTE: ROUTE, COMMITTED: false, REASON: 'alreadyfits', MEASURED: MEAS });
    }

    var PRIOR = BOARDGEOMETRYSTATE.getChild(ID);
    var MODE = PRIOR ? PRIOR.mode : 'flow';

    return SOLVECASCADE({
      ID: ID,
      BOARDID: BOARDID,
      ROUTE: ROUTE,
      INTENT: 'fitresize',
      MODE: MODE,
      X: PRIOR ? PRIOR.x : CUR.x,
      Y: PRIOR ? PRIOR.y : CUR.y,
      WIDTH: WANTW,
      HEIGHT: WANTH,
      SEEN: [],
      DEPTH: 0
    }).then(function (RES) {
      RES.FIT = FIT;
      RES.AXIS = AXIS;
      RES.MEASURED = MEAS;
      return maybeRenegotiate(RES);
    });
  });
}

function renegotiatekidsrec(KIDS, BOARDID, SKIPIDS, DEPTH, INDEX, ACC) {
  if (!Array.isArray(KIDS) || INDEX >= KIDS.length) return Promise.resolve(ACC);
  var CID = String(KIDS[INDEX]);
  if (SKIPIDS.indexOf(CID) !== -1) {
    return renegotiatekidsrec(KIDS, BOARDID, SKIPIDS, DEPTH, INDEX + 1, ACC);
  }
  var CREC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(CID) : null;
  if (!CREC || CREC.FIT === 'fixed') {
    return renegotiatekidsrec(KIDS, BOARDID, SKIPIDS, DEPTH, INDEX + 1, ACC.concat([{ ID: CID, SKIPPED: 'fixed' }]));
  }
  return BOARDSOLVEFIT({
    ID: CID,
    BOARDID: BOARDID,
    FIT: CREC.FIT,
    AXIS: CREC.FITAXIS || 'both',
    RENEGOTIATE: false,
    ROUTE: (typeof BUILDROUTE === 'function') ? BUILDROUTE(CID) : [CID, BOARDID]
  }).then(function (RES) {
    var NEXTACC = ACC.concat([{ ID: CID, APPLIED: RES.APPLIED === true, FIT: CREC.FIT }]);
    var SUB = (CREC.TYPE === 'BOARD' && DEPTH < 2)
      ? RENEGOTIATEBOARD(CID, SKIPIDS.concat([CID]), DEPTH + 1)
      : Promise.resolve([]);
    return SUB.then(function (SUBRES) {
      return renegotiatekidsrec(KIDS, BOARDID, SKIPIDS, DEPTH, INDEX + 1, NEXTACC.concat(SUBRES));
    });
  });
}

function RENEGOTIATEBOARD(BOARDID, SKIPIDS, DEPTH) {
  if (DEPTH > 2 || !BOARDID) return Promise.resolve([]);
  var BREC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(String(BOARDID)) : null;
  if (!BREC || !Array.isArray(BREC.CHILDREN)) return Promise.resolve([]);
  var SKIPS = Array.isArray(SKIPIDS) ? SKIPIDS : [];
  return renegotiatekidsrec(BREC.CHILDREN, String(BOARDID), SKIPS, DEPTH, 0, []).then(function (CHILDSTEPS) {
    if (BREC.FIT === 'fixed') return CHILDSTEPS;
    return BOARDSOLVEFIT({
      ID: String(BOARDID),
      FIT: BREC.FIT,
      AXIS: BREC.FITAXIS || 'both',
      RENEGOTIATE: false,
      ROUTE: (typeof BUILDROUTE === 'function') ? BUILDROUTE(String(BOARDID)) : [String(BOARDID)]
    }).then(function (SELF) {
      return CHILDSTEPS.concat([{ ID: String(BOARDID), APPLIED: SELF.APPLIED === true, FIT: BREC.FIT, SELFBOARD: true }]);
    });
  });
}

function BOARDSOLVEINTENT(ARGS) {
  var INTENT = String(ARGS.INTENT || 'move').toLowerCase();
  if (INTENT === 'fit' || INTENT === 'fitmonitor') {
    var FITARGS = {};
    Object.keys(ARGS).forEach(function (K) { FITARGS[K] = ARGS[K]; });
    FITARGS.MONITORONLY = (INTENT === 'fitmonitor');
    return BOARDSOLVEFIT(FITARGS);
  }
  return SOLVECASCADE(ARGS);
}

function BOARDSOLVECHILD(BOARDID, POLICY, INTENT) {
  var CLAMPED = boardClampCandidate(INTENT.ID, BOARDID, POLICY, INTENT);
  var SOLVED = {
    boardId: BOARDID,
    mode: CLAMPED.CAND.MODE,
    x: CLAMPED.CAND.X,
    y: CLAMPED.CAND.Y,
    width: CLAMPED.CAND.WIDTH,
    height: CLAMPED.CAND.HEIGHT,
    z: CLAMPED.CAND.Z || 0,
    policies: CLAMPED.POLICIES
  };
  BOARDGEOMETRYSTATE.setChild(String(INTENT.ID), SOLVED);
  var EL = (typeof document !== 'undefined' && typeof document.getElementById === 'function')
    ? document.getElementById(String(INTENT.ID))
    : null;
  var BOARDEL = (typeof document !== 'undefined' && typeof document.getElementById === 'function')
    ? document.getElementById(String(BOARDID))
    : null;
  if (EL) BOARDCOMMITGEOMETRY(EL, BOARDEL, SOLVED);
  return SOLVED;
}

function BOARDTRICKLEDOWN(BOARDID) {
  var TREE = (typeof ELEMENTBOARDTREE === 'function') ? ELEMENTBOARDTREE(BOARDID) : null;
  if (!TREE) return [];
  var APPLIED = [];
  var POLICY = LAYOUTRULESmerge(BOARDID);
  var BOX = BOARDMEASUREBOX(BOARDID);
  BOARDGEOMETRYSTATE.setBoard(BOARDID, { width: BOX.width, height: BOX.height });
  (TREE.CHILDREN || []).forEach(function (CID) {
    var GEOM = BOARDGEOMETRYSTATE.getChild(CID);
    if (GEOM && GEOM.boardId === BOARDID) {
      APPLIED.push({ ID: CID, BOARDID: BOARDID, GEOM: BOARDSOLVECHILD(BOARDID, POLICY, {
        ID: CID, MODE: GEOM.mode,
        X: GEOM.mode === 'placed' ? GEOM.x : null,
        Y: GEOM.mode === 'placed' ? GEOM.y : null,
        WIDTH: GEOM.width, HEIGHT: GEOM.height, Z: GEOM.z
      }) });
    }
  });
  (TREE.SUBBOARDS || []).forEach(function (SUB) { APPLIED = APPLIED.concat(BOARDTRICKLEDOWN(SUB.ID)); });
  return APPLIED;
}

function LAYOUTHANDLER_BOARDCHILDINTENT(ENV, ARGS) {
  return BOARDSOLVEINTENT(ARGS).then(function (RESULT) {
    return { RESPONSE: RESULT };
  });
}

function LAYOUTHANDLER_BOARDQUERY(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ROUTE = (typeof BUILDROUTE === 'function') ? BUILDROUTE(ID) : [ID];
  var POL = (typeof EXTRACTPOLICIES === 'function') ? EXTRACTPOLICIES(ROUTE) : { EFFECTIVE: LAYOUTRULESmerge(ID) };
  return {
    RESPONSE: {
      ID: ID,
      ROUTE: ROUTE,
      LAYOUT: BOARDLAYOUTSTATE.get(ID),
      GEOMETRY: {
        BOARD: BOARDGEOMETRYSTATE.getBoard(ID),
        CHILDREN: BOARDGEOMETRYSTATE.forBoard(ID)
      },
      POLICY: POL
    }
  };
}

function BOARDLAYOUTPOSITIONOF(EL) {
  var INLINE = (EL.style && typeof EL.style.position === 'string') ? EL.style.position : '';
  if (INLINE !== '') return INLINE;
  if (typeof getComputedStyle === 'function') {
    try { return String(getComputedStyle(EL).position || ''); } catch (IGNORED) { }
  }
  return '';
}

function BOARDLAYOUTCARDSOF(PARENT, DRAWN) {
  var CARDS = [];
  var HIDDEN = 0;
  var KIDS = Array.prototype.slice.call(PARENT.children || []);
  KIDS.forEach(function (CHILD) {
    if (!CHILD || CHILD.nodeType !== 1 || !CHILD.id) return;
    var POS = BOARDLAYOUTPOSITIONOF(CHILD);
    if (POS === 'absolute' || POS === 'fixed') return;
    var GEOM = BOARDGEOMETRYSTATE.getChild(String(CHILD.id));
    if (GEOM && GEOM.mode === 'placed') return;
    if (DRAWN && DRAWN[String(CHILD.id)]) return;
    var INT = RELAYOUTINTRINSIC(CHILD, null);
    var CENSUS = RELAYOUTCENSUS(CHILD);
    var IW = BOARDLAYOUTNUM(INT.W, 0);
    var IH = BOARDLAYOUTNUM(INT.H, 0);
    if (IW <= 0 && IH <= 0) { HIDDEN = HIDDEN + 1; return; }
    var GUESS = (BOARDLAYOUTNUM(CENSUS.BUTTONS, 0) >= 1) ? 260 : IW;
    if (GUESS > 480) GUESS = 480;
    if (GUESS < 200) GUESS = 200;
    CARDS.push({
      ID: String(CHILD.id), INTRINSICW: IW, INTRINSICH: IH, MINWIDTH: GUESS,
      TEXT: BOARDLAYOUTNUM(CENSUS.TEXT, 0), BUTTONS: BOARDLAYOUTNUM(CENSUS.BUTTONS, 0),
      IMAGES: BOARDLAYOUTNUM(CENSUS.IMAGES, 0), SCROLL: BOARDLAYOUTNUM(CENSUS.SCROLLBOXES, 0)
    });
  });
  return { CARDS: CARDS, HIDDEN: HIDDEN };
}

function BOARDLAYOUTGRID(EL, WINNER, GAP, EDGE) {
  function MAYBE(PROP, VALUE, WRITE) {
    if (!EL.id || LAYOUTSIGNALCLAIM('arrange', EL.id, PROP, VALUE, 0).MINE === true) WRITE();
  }
  if (WINNER.NAME === 'stack') {
    MAYBE('display', 'grid', function () { EL.style.display = 'grid'; });
    MAYBE('gap', GAP, function () { EL.style.gap = String(GAP) + 'px'; });
    MAYBE('grid-template-columns', 'minmax(0, 1fr)', function () { EL.style.gridTemplateColumns = 'minmax(0, 1fr)'; });
  } else if (WINNER.NAME === 'sidebar') {
    var NARROW = String(Math.max(120, Math.round(BOARDLAYOUTNUM(WINNER.NARROW, 200)))) + 'px';
    var SIDETEMPLATE = (EDGE === 'last') ? NARROW + ' minmax(0, 1fr)' : 'minmax(0, 1fr) ' + NARROW;
    MAYBE('display', 'grid', function () { EL.style.display = 'grid'; });
    MAYBE('gap', GAP, function () { EL.style.gap = String(GAP) + 'px'; });
    MAYBE('grid-template-columns', SIDETEMPLATE, function () { EL.style.gridTemplateColumns = SIDETEMPLATE; });
  } else {
    var COLS = Math.max(1, Math.round(BOARDLAYOUTNUM(WINNER.COLS, 2)));
    var TRACKS = [];
    var INDEX = 0;
    while (INDEX < COLS) { TRACKS.push('minmax(0, 1fr)'); INDEX = INDEX + 1; }
    MAYBE('display', 'grid', function () { EL.style.display = 'grid'; });
    MAYBE('gap', GAP, function () { EL.style.gap = String(GAP) + 'px'; });
    MAYBE('grid-template-columns', TRACKS.join(' '), function () { EL.style.gridTemplateColumns = TRACKS.join(' '); });
  }
  if (EL.id) {
    BOARDLAYOUTSTATE.set(EL.id, {
      BOARDID: EL.id, MODE: 'grid', SHAPE: WINNER.NAME, COLS: WINNER.COLS || 1,
      GAP: GAP, NARROW: WINNER.NARROW || null, EDGE: EDGE || 'first',
      CHILDRULES: (BOARDLAYOUTSTATE.get(EL.id) || {}).CHILDRULES || {}
    });
  }
}

function RENDERHANDLER_BOARDLAYOUTARRANGE(ENV, ARGS, EL) {
  if (typeof RELAYOUTCONTEXT !== 'function' || typeof RELAYOUTINTRINSIC !== 'function'
      || typeof RELAYOUTCENSUS !== 'function') {
    return { RESPONSE: { ERROR: '[BOARDLAYOUT] measurement primitives unavailable: RELAYOUTCONTEXT/RELAYOUTINTRINSIC/RELAYOUTCENSUS' } };
  }
  return sendandawait('OBJECTACTOR', 'OBELIST', {}, 2000, 'RESPONSE').then(function (CARDREPLY) {
    var DRAWNSET = {};
    ((CARDREPLY && CARDREPLY.CARDS) || []).forEach(function (C) { if (C && C.ID) DRAWNSET[String(C.ID)] = C; });
    return RENDERHANDLER_BOARDLAYOUTARRACED(ARGS, EL, DRAWNSET);
  });
}

function RENDERHANDLER_BOARDLAYOUTARRACED(ARGS, EL, DRAWNSET) {
  var CTX = RELAYOUTCONTEXT(document.body || null);
  var ARRU = LAYOUTRULESfor(EL, 'arrange');
  var COLLECTED = BOARDLAYOUTCARDSOF(EL, DRAWNSET);
  var GAP = (typeof ARGS.GAP === 'number' && isFinite(ARGS.GAP) && ARGS.GAP >= 0)
    ? ARGS.GAP
    : ((CTX.SPACING && typeof CTX.SPACING.gap === 'number') ? CTX.SPACING.gap : ARRU.gap);
  if (COLLECTED.CARDS.length === 0) {
    return { RESPONSE: { APPLIED: false, SKIPPED: 'no flow children to arrange: ' + String(ARGS.ID), HIDDEN: COLLECTED.HIDDEN } };
  }
  var CLIENT = BOARDLAYOUTNUM(EL.clientWidth, 0);
  var RECT = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : null;
  var MINW = 0;
  var MAXW = 0;
  COLLECTED.CARDS.forEach(function (CARD) {
    if (CARD.MINWIDTH > MINW) MINW = CARD.MINWIDTH;
    if (CARD.INTRINSICW > MAXW) MAXW = CARD.INTRINSICW;
  });
  var MEASURE = {
    W: CLIENT, H: BOARDLAYOUTNUM(EL.clientHeight, 0),
    PT: RECT ? BOARDLAYOUTNUM(RECT.top, 0) : 0,
    PB: BOARDLAYOUTNUM((CTX.ROOTBOTTOM !== undefined) ? CTX.ROOTBOTTOM : (RECT ? RECT.bottom : 0), 0),
    VW: BOARDLAYOUTNUM((ARGS.VIEWPORT && ARGS.VIEWPORT.VIEWPORTWIDTH) || CTX.VIEWPORTWIDTH, 0),
    VH: BOARDLAYOUTNUM((ARGS.VIEWPORT && ARGS.VIEWPORT.VIEWPORTHEIGHT) || CTX.VIEWPORTHEIGHT, 0),
    N: COLLECTED.CARDS.length, MEASURED: true, SP: GAP, MINW: MINW, MAXW: MAXW
  };
  var DECISION = optimizerapply('boardorganizer', MEASURE, {
    cards: COLLECTED.CARDS, latch: ARGS.LATCH || {},
    memory: (ARGS.MEMORY === undefined || ARGS.MEMORY === null) ? null : ARGS.MEMORY,
    width: CLIENT, gap: GAP, rules: ARRU
  }, null);
  var WINNER = DECISION.WINNER;
  if (!WINNER) {
    return { RESPONSE: { APPLIED: false, SKIPPED: 'no feasible arrangement: ' + String(ARGS.ID),
                         SIGNATURE: DECISION.SIGNATURE,
                         MEMORY: { WIDTH: DECISION.CLASSES.WIDTHMEMORY, HEIGHT: DECISION.CLASSES.HEIGHTMEMORY, POSITION: DECISION.CLASSES.POSITIONMEMORY },
                         OPTIONS: DECISION.OPTIONS.map(function (ENTRY) { return { name: ENTRY.NAME, feasible: false, reason: ENTRY.REASON }; }) } };
  }
  BOARDLAYOUTGRID(EL, WINNER, DECISION.GAP, (DECISION.CONTENT && DECISION.CONTENT.EDGE) || 'first');
  BOARDTRICKLEDOWN(String(ARGS.ID));
  if (typeof LAYOUTTABLERECORD === 'function') {
    LAYOUTTABLERECORD(EL, { KIND: 'boardlayout', PROPS: { display: EL.style.display, gap: EL.style.gap, gridTemplateColumns: EL.style.gridTemplateColumns } });
  }
  return { RESPONSE: {
    APPLIED: true, ARRANGED: true, TARGETID: String(ARGS.ID),
    SHAPE: WINNER.NAME, COLUMNS: WINNER.COLS, COLW: WINNER.COLW, NARROW: WINNER.NARROW,
    GAP: DECISION.GAP, CARDS: COLLECTED.CARDS.length, HIDDEN: COLLECTED.HIDDEN,
    KIND: DECISION.CONTENT.KIND, REVISION: DECISION.REVISION, SIGNATURE: DECISION.SIGNATURE,
    MEMORY: { WIDTH: DECISION.CLASSES.WIDTHMEMORY, HEIGHT: DECISION.CLASSES.HEIGHTMEMORY, POSITION: DECISION.CLASSES.POSITIONMEMORY },
    OPTIONS: DECISION.OPTIONS.map(function (ENTRY) { return { name: ENTRY.NAME, score: ENTRY.SCORE, rank: ENTRY.RANK, feasible: ENTRY.FEASIBLE === true, reason: ENTRY.REASON }; })
  } };
}

function RENDERHANDLER_BOARDLAYOUT(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return { RESPONSE: { APPLIED: false, SKIPPED: 'element not found: ' + ARGS.ID } };
  if (ARGS.ARRANGE === true || ARGS.ARRANGE === 1 || ARGS.ARRANGE === 'true') {
    return RENDERHANDLER_BOARDLAYOUTARRANGE(ENV, ARGS, EL);
  }
  var SC = getstylizercore();
  if (!SC || typeof SC.computecardmaxwidth !== 'function') return { RESPONSE: { ERROR: 'stylizercore.computecardmaxwidth unavailable' } };
  var VIEWPORT = ARGS.VIEWPORT || {};
  var VW = (typeof VIEWPORT.VIEWPORTWIDTH === 'number' && VIEWPORT.VIEWPORTWIDTH > 0) ? VIEWPORT.VIEWPORTWIDTH : SUDETECTVIEWPORTWIDTH();
  if (VW === null) return { RESPONSE: { SKIPPED: 'viewport-undetectable' } };
  var VH = (typeof VIEWPORT.VIEWPORTHEIGHT === 'number' && VIEWPORT.VIEWPORTHEIGHT > 0) ? VIEWPORT.VIEWPORTHEIGHT : SUDETECTVIEWPORTHEIGHT();
  var STACK = ARGS.STACK === 'row' ? 'row' : 'column';
  var ROLE = STACK === 'row' ? 'app-shell' : 'reading-column';
  var SUBJECT = layoutdeclaredrect(ARGS, ARGS.ID, VW, VH, ROLE, SC, 0);
  var NORMALISED = layoutrules({
    minwidth: 0, maxwidth: VW,
    minheight: 0, maxheight: (VH === null) ? Infinity : Math.max(VH, SUBJECT.HEIGHT),
    bounds: { left: 0, top: 0, right: VW, bottom: (VH === null) ? Infinity : VH },
    overlap: 'allow', gap: 0, others: [], obligations: []
  });
  var PLACED = optimizerapply('layoutrectify', SUBJECT, { normalised: NORMALISED }, null);
  var HEIGHT = (SUBJECT.WANTEDHEIGHT === null) ? null : PLACED.HEIGHT;
  var OWNERID = (typeof ELEMENTOWNERBOARD === 'function') ? ELEMENTOWNERBOARD(String(ARGS.ID)) : null;
  var BOARDEL = OWNERID && typeof document !== 'undefined' ? document.getElementById(OWNERID) : (EL.parentElement || null);
  BOARDCOMMITGEOMETRY(EL, BOARDEL, { mode: 'placed', x: PLACED.LEFT, y: PLACED.TOP, width: PLACED.WIDTH, height: HEIGHT, z: PLACED.Z });
  BOARDGEOMETRYSTATE.setBoard(String(ARGS.ID), { width: PLACED.WIDTH, height: HEIGHT || 0 });
  BOARDTRICKLEDOWN(String(ARGS.ID));
  return { RESPONSE: { APPLIED: true, MAXWIDTH: PLACED.WIDTH, SHAPE: STACK, ROLE: ROLE,
                       HEIGHT: HEIGHT, RECT: { ID: PLACED.ID, X: PLACED.LEFT, Y: PLACED.TOP, WIDTH: PLACED.WIDTH, HEIGHT: (HEIGHT === null) ? 0 : HEIGHT, Z: PLACED.Z } } };
}

function REGISTERLAYOUTCHECK(TYPE, FN) { REGISTERACTORMESSAGE('LAYOUTACTOR', TYPE, FN); }

var LAYOUTRECTIFYTYPE;

var LAYOUTRULEDEFAULTS = Object.freeze({
  minwidth: 0, minheight: 0, maxwidth: Infinity, maxheight: Infinity,
  bounds: Object.freeze({ left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity }),
  overlap: 'ban', overlapallow: Object.freeze([]), gap: 0,
  others: Object.freeze([]), obligations: Object.freeze([]), axis: 'x-first'
});

var LAYOUTRELATIONS = Object.freeze(['left-of', 'right-of', 'above', 'below', 'next-to', 'behind', 'front-of']);

var LAYOUTRECTKEYS = Object.freeze({
  left: Object.freeze(['LEFT', 'left', 'X', 'x']),
  top: Object.freeze(['TOP', 'top', 'Y', 'y']),
  width: Object.freeze(['WIDTH', 'width']),
  height: Object.freeze(['HEIGHT', 'height']),
  z: Object.freeze(['Z', 'z'])
});

function layoutrectfail(code, detail) {
  var err = new Error('[LAYOUT] ' + code + ': ' + detail);
  err.diagnostic = { KIND: 'layout-' + code.toLowerCase(), CODE: code, DETAIL: detail };
  return err;
}

function layoutisnumber(value) { return typeof value === 'number' && !isNaN(value); }
function layoutclamp(value, low, high) { return value < low ? low : (value > high ? high : value); }

function layoutpick(source, label, field, required) {
  var keys = LAYOUTRECTKEYS[field];
  var present = keys.filter(function (key) { return Object.prototype.hasOwnProperty.call(source, key); });
  if (present.length === 0) {
    if (required === true) throw layoutrectfail('RECT_INVALID', label + ' carries none of ' + keys.join(', '));
    return null;
  }
  var first = source[present[0]];
  if (!layoutisnumber(first)) throw layoutrectfail('RECT_INVALID', label + '.' + present[0] + ' is not a number');
  present.forEach(function (key) {
    if (!layoutisnumber(source[key])) throw layoutrectfail('RECT_INVALID', label + '.' + key + ' is not a number');
    if (source[key] !== first) throw layoutrectfail('RECT_INCONSISTENT', label + '.' + key + ' (' + source[key] + ') disagrees with ' + present[0] + ' (' + first + ')');
  });
  return { keys: present, value: first };
}

function layoutderivedcheck(source, label, geometry) {
  var right = geometry.left + geometry.width;
  var bottom = geometry.top + geometry.height;
  function checkone(key, expected) {
    if (!Object.prototype.hasOwnProperty.call(source, key)) return;
    if (!layoutisnumber(source[key])) throw layoutrectfail('RECT_INVALID', label + '.' + key + ' is not a number');
    if (source[key] !== expected) throw layoutrectfail('RECT_INCONSISTENT', label + '.' + key + ' (' + source[key] + ') is not ' + expected);
  }
  checkone('RIGHT', right); checkone('right', right);
  checkone('BOTTOM', bottom); checkone('bottom', bottom);
}

function layoutrectread(source, label) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) throw layoutrectfail('RECT_INVALID', label + ' is not an object');
  var left = layoutpick(source, label, 'left', true);
  var top = layoutpick(source, label, 'top', true);
  var width = layoutpick(source, label, 'width', true);
  var height = layoutpick(source, label, 'height', true);
  var z = layoutpick(source, label, 'z', false);
  var geometry = {
    left: left.value, top: top.value, width: width.value, height: height.value,
    id: (source.ID !== undefined) ? source.ID : ((source.id !== undefined) ? source.id : null),
    z: (z === null) ? 0 : z.value,
    fields: { left: left.keys, top: top.keys, width: width.keys, height: height.keys, z: (z === null) ? [] : z.keys }
  };
  layoutderivedcheck(source, label, geometry);
  return geometry;
}

function layoutrectwrite(source, geometry) {
  var out = {};
  Object.keys(source).forEach(function (key) { out[key] = source[key]; });
  function writefield(field, value) { geometry.fields[field].forEach(function (key) { out[key] = value; }); }
  writefield('left', geometry.left); writefield('top', geometry.top);
  writefield('width', geometry.width); writefield('height', geometry.height); writefield('z', geometry.z);
  if (Object.prototype.hasOwnProperty.call(source, 'RIGHT')) out.RIGHT = geometry.left + geometry.width;
  if (Object.prototype.hasOwnProperty.call(source, 'right')) out.right = geometry.left + geometry.width;
  if (Object.prototype.hasOwnProperty.call(source, 'BOTTOM')) out.BOTTOM = geometry.top + geometry.height;
  if (Object.prototype.hasOwnProperty.call(source, 'bottom')) out.bottom = geometry.top + geometry.height;
  return out;
}

function layoutobligation(obligation, index, others) {
  var label = 'obligations[' + index + ']';
  if (!obligation || typeof obligation !== 'object' || Array.isArray(obligation)) throw layoutrectfail('OBLIGATION_INVALID', label + ' is not an object');
  var relation = obligation.relation;
  if (LAYOUTRELATIONS.indexOf(relation) === -1) throw layoutrectfail('OBLIGATION_INVALID', label + '.relation ' + String(relation) + ' is not one of ' + LAYOUTRELATIONS.join(', '));
  if (relation === 'next-to') relation = 'right-of';
  var target = obligation.target;
  var rect = null;
  if (typeof target === 'string') {
    others.forEach(function (candidate) { if (rect === null && candidate.id === target) rect = candidate; });
    if (rect === null) throw layoutrectfail('TARGET_UNRESOLVED', label + '.target names no rect in others: ' + target);
  } else { rect = layoutrectread(target, label + '.target'); }
  var gap = null;
  if (obligation.gap !== undefined) {
    if (!layoutisnumber(obligation.gap) || obligation.gap < 0) throw layoutrectfail('OBLIGATION_INVALID', label + '.gap must be a non-negative number');
    gap = obligation.gap;
  }
  return { relation: relation, target: rect, gap: gap };
}

function layoutrules(rules) {
  if (rules !== undefined && rules !== null && (typeof rules !== 'object' || Array.isArray(rules))) throw layoutrectfail('RULES_INVALID', 'rules must be an object or absent');
  var given = rules || {};
  var out = {};
  Object.keys(LAYOUTRULEDEFAULTS).forEach(function (key) { out[key] = (given[key] !== undefined) ? given[key] : LAYOUTRULEDEFAULTS[key]; });
  ['minwidth', 'minheight', 'maxwidth', 'maxheight', 'gap'].forEach(function (key) {
    if (!layoutisnumber(out[key]) || out[key] < 0) throw layoutrectfail('RULES_INVALID', key + ' must be a non-negative number');
  });
  if (out.minwidth > out.maxwidth) throw layoutrectfail('RULES_CONTRADICT', 'minwidth ' + out.minwidth + ' exceeds maxwidth ' + out.maxwidth);
  if (out.minheight > out.maxheight) throw layoutrectfail('RULES_CONTRADICT', 'minheight ' + out.minheight + ' exceeds maxheight ' + out.maxheight);
  if (out.overlap !== 'ban' && out.overlap !== 'allow') throw layoutrectfail('RULES_INVALID', 'overlap must be "ban" or "allow"');
  if (out.axis !== 'x-first' && out.axis !== 'y-first') throw layoutrectfail('RULES_INVALID', 'axis must be "x-first" or "y-first"');
  var bounds = out.bounds || {};
  ['left', 'top', 'right', 'bottom'].forEach(function (key) {
    if (bounds[key] !== undefined && !layoutisnumber(bounds[key])) throw layoutrectfail('RULES_INVALID', 'bounds.' + key + ' is not a number');
  });
  out.bounds = {
    left: (bounds.left !== undefined) ? bounds.left : LAYOUTRULEDEFAULTS.bounds.left,
    top: (bounds.top !== undefined) ? bounds.top : LAYOUTRULEDEFAULTS.bounds.top,
    right: (bounds.right !== undefined) ? bounds.right : LAYOUTRULEDEFAULTS.bounds.right,
    bottom: (bounds.bottom !== undefined) ? bounds.bottom : LAYOUTRULEDEFAULTS.bounds.bottom
  };
  if (out.bounds.right < out.bounds.left) throw layoutrectfail('RULES_CONTRADICT', 'bounds.right precedes bounds.left');
  if (out.bounds.bottom < out.bounds.top) throw layoutrectfail('RULES_CONTRADICT', 'bounds.bottom precedes bounds.top');
  if (!Array.isArray(out.others)) throw layoutrectfail('RULES_INVALID', 'others must be an array');
  out.others = out.others.map(function (rect, index) { return layoutrectread(rect, 'others[' + index + ']'); });
  if (!Array.isArray(out.overlapallow)) throw layoutrectfail('RULES_INVALID', 'overlapallow must be an array');
  if (!Array.isArray(out.obligations)) throw layoutrectfail('RULES_INVALID', 'obligations must be an array');
  out.obligations = out.obligations.map(function (obligation, index) { return layoutobligation(obligation, index, out.others); });
  return out;
}

function layoutintersects(a, b) {
  return a.left < b.left + b.width && a.left + a.width > b.left && a.top < b.top + b.height && a.top + a.height > b.top;
}

function layoutrelationholds(geometry, obligation, rules) {
  var target = obligation.target;
  var gap = (obligation.gap !== null) ? obligation.gap : rules.gap;
  if (obligation.relation === 'right-of') return geometry.left >= target.left + target.width + gap;
  if (obligation.relation === 'left-of') return geometry.left + geometry.width <= target.left - gap;
  if (obligation.relation === 'below') return geometry.top >= target.top + target.height + gap;
  if (obligation.relation === 'above') return geometry.top + geometry.height <= target.top - gap;
  if (obligation.relation === 'behind') return geometry.z < target.z;
  return geometry.z > target.z;
}

function layoutviolationsof(source, rules) {
  var geometry = layoutrectread(source, 'object');
  var violations = [];
  if (geometry.width < rules.minwidth) violations.push({ rule: 'minwidth', detail: geometry.width + ' < ' + rules.minwidth });
  if (geometry.width > rules.maxwidth) violations.push({ rule: 'maxwidth', detail: geometry.width + ' > ' + rules.maxwidth });
  if (geometry.height < rules.minheight) violations.push({ rule: 'minheight', detail: geometry.height + ' < ' + rules.minheight });
  if (geometry.height > rules.maxheight) violations.push({ rule: 'maxheight', detail: geometry.height + ' > ' + rules.maxheight });
  if (geometry.left < rules.bounds.left) violations.push({ rule: 'bounds', detail: 'left ' + geometry.left + ' < ' + rules.bounds.left });
  if (geometry.top < rules.bounds.top) violations.push({ rule: 'bounds', detail: 'top ' + geometry.top + ' < ' + rules.bounds.top });
  if (geometry.left + geometry.width > rules.bounds.right) violations.push({ rule: 'bounds', detail: 'right exceeds ' + rules.bounds.right });
  if (geometry.top + geometry.height > rules.bounds.bottom) violations.push({ rule: 'bounds', detail: 'bottom exceeds ' + rules.bounds.bottom });
  if (rules.overlap === 'ban') {
    rules.others.forEach(function (other) {
      if (other.id !== null && other.id === geometry.id) return;
      if (rules.overlapallow.indexOf(other.id) !== -1) return;
      if (layoutintersects(geometry, other)) violations.push({ rule: 'overlap', detail: 'overlaps ' + String(other.id) });
    });
  }
  rules.obligations.forEach(function (obligation) {
    if (!layoutrelationholds(geometry, obligation, rules)) violations.push({ rule: obligation.relation, detail: 'not ' + obligation.relation + ' ' + String(obligation.target.id) });
  });
  return violations;
}

function layoutmoves(geometry, other, gap) {
  return [
    { left: other.left + other.width + gap, top: geometry.top, axis: 'x', distance: (other.left + other.width + gap) - geometry.left },
    { left: other.left - gap - geometry.width, top: geometry.top, axis: 'x', distance: geometry.left - (other.left - gap - geometry.width) },
    { left: geometry.left, top: other.top + other.height + gap, axis: 'y', distance: (other.top + other.height + gap) - geometry.top },
    { left: geometry.left, top: other.top - gap - geometry.height, axis: 'y', distance: geometry.top - (other.top - gap - geometry.height) }
  ];
}

function layoutbestmove(moves, axis, bounds, geometry) {
  var inside = moves.filter(function (move) {
    return move.left >= bounds.left && move.top >= bounds.top &&
      move.left + geometry.width <= bounds.right && move.top + geometry.height <= bounds.bottom;
  });
  var pool = (inside.length > 0) ? inside : moves;
  var preferred = axis.charAt(0);
  var best = pool[0];
  pool.forEach(function (move) {
    if (move.distance < best.distance) { best = move; return; }
    if (move.distance === best.distance && move.axis === preferred && best.axis !== preferred) best = move;
  });
  return best;
}

function layoutpassonce(source, rules) {
  var geometry = layoutrectread(source, 'object');
  geometry.width = layoutclamp(geometry.width, rules.minwidth, rules.maxwidth);
  geometry.height = layoutclamp(geometry.height, rules.minheight, rules.maxheight);
  geometry.width = Math.min(geometry.width, rules.bounds.right - rules.bounds.left);
  geometry.height = Math.min(geometry.height, rules.bounds.bottom - rules.bounds.top);
  geometry.left = layoutclamp(geometry.left, rules.bounds.left, rules.bounds.right - geometry.width);
  geometry.top = layoutclamp(geometry.top, rules.bounds.top, rules.bounds.bottom - geometry.height);
  if (rules.overlap === 'ban') {
    rules.others.forEach(function (other) {
      if (other.id !== null && other.id === geometry.id) return;
      if (rules.overlapallow.indexOf(other.id) !== -1) return;
      if (!layoutintersects(geometry, other)) return;
      var move = layoutbestmove(layoutmoves(geometry, other, rules.gap), rules.axis, rules.bounds, geometry);
      geometry.left = move.left;
      geometry.top = move.top;
    });
  }
  rules.obligations.forEach(function (obligation) {
    var target = obligation.target;
    var gap = (obligation.gap !== null) ? obligation.gap : rules.gap;
    if (obligation.relation === 'right-of') geometry.left = target.left + target.width + gap;
    else if (obligation.relation === 'left-of') geometry.left = target.left - gap - geometry.width;
    else if (obligation.relation === 'below') geometry.top = target.top + target.height + gap;
    else if (obligation.relation === 'above') geometry.top = target.top - gap - geometry.height;
    else if (obligation.relation === 'behind') geometry.z = target.z - 1;
    else geometry.z = target.z + 1;
    if (obligation.relation === 'behind' || obligation.relation === 'front-of') {
      if (geometry.fields.z.length === 0) geometry.fields.z = ['Z'];
    }
  });
  geometry.left = layoutclamp(geometry.left, rules.bounds.left, rules.bounds.right - geometry.width);
  geometry.top = layoutclamp(geometry.top, rules.bounds.top, rules.bounds.bottom - geometry.height);
  return layoutrectwrite(source, geometry);
}

function layoutrectsame(a, b) {
  var left = layoutrectread(a, 'object');
  var right = layoutrectread(b, 'object');
  return left.left === right.left && left.top === right.top &&
    left.width === right.width && left.height === right.height && left.z === right.z;
}

function LAYOUTRECORDSOFCENSUS(CENSUS) {
  var OUT = [];
  ((CENSUS && CENSUS.RELATIONS) || []).forEach(function (ENTRY) {
    if (!ENTRY || !ENTRY.RECORD || ENTRY.RECORD.ID === null || ENTRY.RECORD.ID === undefined) return;
    OUT.push(ENTRY.RECORD);
  });
  return OUT;
}

function LAYOUTRESOLVEIDS(VALUE, RESOLVED) {
  if (typeof VALUE !== 'string' || VALUE.length === 0) return VALUE;
  if (!Object.prototype.hasOwnProperty.call(RESOLVED, VALUE)) throw layoutrectfail('TARGET_UNRESOLVED', 'census carries no element with the id ' + VALUE);
  return RESOLVED[VALUE];
}

function LAYOUTRESOLVERULES(RULES, RESOLVED) {
  var OUT = {};
  Object.keys(RULES || {}).forEach(function (KEY) { OUT[KEY] = RULES[KEY]; });
  if (Array.isArray(OUT.others)) OUT.others = OUT.others.map(function (ENTRY) { return LAYOUTRESOLVEIDS(ENTRY, RESOLVED); });
  if (typeof OUT.bounds === 'string' && OUT.bounds.length > 0) {
    var BOX = LAYOUTRESOLVEIDS(OUT.bounds, RESOLVED);
    OUT.bounds = { left: BOX.LEFT, top: BOX.TOP, right: BOX.RIGHT, bottom: BOX.BOTTOM };
  }
  if (Array.isArray(OUT.obligations)) {
    OUT.obligations = OUT.obligations.map(function (OBLIGATION) {
      if (!OBLIGATION || typeof OBLIGATION !== 'object') return OBLIGATION;
      var COPY = {};
      Object.keys(OBLIGATION).forEach(function (KEY) { COPY[KEY] = OBLIGATION[KEY]; });
      if (typeof COPY.target === 'string') COPY.target = LAYOUTRESOLVEIDS(COPY.target, RESOLVED);
      return COPY;
    });
  }
  return OUT;
}

function RENDERHANDLER_LAYOUTRECTIFY(ENV, ARGS) {
  var RULES = (ARGS.RULES === undefined || ARGS.RULES === null) ? {} : ARGS.RULES;
  var SUBJECT = null;
  if (ARGS.VALUE !== undefined && ARGS.VALUE !== null && typeof ARGS.VALUE === 'object') SUBJECT = ARGS.VALUE;
  else if (ARGS.CENSUS && ARGS.CENSUS.CONTENT) SUBJECT = ARGS.CENSUS.CONTENT;
  else return { RESPONSE: { ERROR: 'layoutrectify requires a CENSUS or a VALUE object' } };
  var RESOLVED = {};
  LAYOUTRECORDSOFCENSUS(ARGS.CENSUS).forEach(function (RECORD) { RESOLVED[String(RECORD.ID)] = RECORD; });
  var NORMALISED = null;
  try { NORMALISED = layoutrules(LAYOUTRESOLVERULES(RULES, RESOLVED)); }
  catch (RULEERROR) { return { RESPONSE: { ERROR: RULEERROR.message, DIAGNOSTIC: (RULEERROR.diagnostic === undefined ? null : RULEERROR.diagnostic) } }; }
  var VIOLATIONS = optimizercheck('layoutrectify', SUBJECT, { normalised: NORMALISED }, null);
  var OBJECT = SUBJECT;
  var APPLIED = 0;
  if (VIOLATIONS.length > 0) {
    OBJECT = optimizerapply('layoutrectify', SUBJECT, { normalised: NORMALISED }, null);
    APPLIED = layoutrectsame(SUBJECT, OBJECT) ? 0 : 1;
  }
  var REMAINING = optimizercheck('layoutrectify', OBJECT, { normalised: NORMALISED }, null);
  return {
    RESPONSE: {
      RECTIFIEDID: (SUBJECT.ID === undefined ? null : SUBJECT.ID),
      OBJECT: OBJECT, VIOLATIONS: REMAINING, APPLIED: APPLIED,
      CONFORMING: REMAINING.length === 0, PASS: (typeof ARGS.PASS === 'number' ? ARGS.PASS : 0)
    }
  };
}

function LEGIBILITYNUMBER(value, fallback) { var parsed = parseFloat(value); return isFinite(parsed) ? parsed : fallback; }
function LEGIBILITYPX(value, reference, sc) {
  if (typeof value !== 'string' || value.length === 0) return 0;
  if (sc && typeof sc.parselength === 'function') {
    var resolved = sc.parselength(value, reference === undefined ? 16 : reference);
    if (isFinite(resolved)) return resolved;
  }
  return LEGIBILITYNUMBER(value, 0);
}
function LEGIBILITYELEMENTS(root) {
  if (!root) return [];
  var all = [root];
  var descendants = Array.prototype.slice.call(root.getElementsByTagName ? root.getElementsByTagName('*') : []);
  return all.concat(descendants);
}
function LEGIBILITYHASTEXT(EL) {
  if (!EL || typeof EL.textContent !== 'string') return false;
  var text = EL.textContent;
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (ch !== ' ' && ch !== '\t' && ch !== '\n' && ch !== '\r' && ch !== '\v' && ch !== '\f') return true;
  }
  return false;
}
function LEGIBILITYSTYLEOF(EL, prop) {
  if (!EL) return '';
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && EL.nodeType === 1) {
    try {
      var computed = window.getComputedStyle(EL);
      if (computed && computed[prop] !== undefined && computed[prop] !== '') return computed[prop];
    } catch (computederr) { return EL.style ? (EL.style[prop] || '') : ''; }
  }
  return EL.style ? (EL.style[prop] || '') : '';
}
function LEGIBILITYPATH(root, EL) {
  var chain = [];
  var node = EL;
  while (node && node !== root) {
    var parent = node.parentNode;
    if (!parent) return null;
    var index = 0; var seen = false;
    for (var i = 0; i < parent.childNodes.length; i++) {
      var child = parent.childNodes[i];
      if (child.nodeType !== 1) continue;
      if (child === node) { seen = true; break; }
      index = index + 1;
    }
    if (!seen) return null;
    chain.unshift(index); node = parent;
  }
  return node === root ? chain : null;
}
function LEGIBILITYAT(root, path) {
  if (!path || !Array.isArray(path)) return null;
  var node = root;
  for (var i = 0; i < path.length; i++) {
    var wanted = path[i]; var index = 0; var next = null;
    for (var j = 0; j < node.childNodes.length; j++) {
      var child = node.childNodes[j];
      if (child.nodeType !== 1) continue;
      if (index === wanted) { next = child; break; }
      index = index + 1;
    }
    if (!next) return null; node = next;
  }
  return node;
}
function LEGIBILITYELEMENTID(EL) { var tag = EL && EL.tagName ? EL.tagName.toLowerCase() : 'unknown'; return EL && EL.id ? tag + '#' + EL.id : tag; }
function LEGIBILITYTOKENHAS(EL, name, token) {
  if (!EL || typeof EL.getAttribute !== 'function') return false;
  var value = EL.getAttribute(name);
  return typeof value === 'string' && (' ' + value + ' ').indexOf(' ' + token + ' ') !== -1;
}
function LEGIBILITYFONTSIZE(EL, sc) { return LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'fontSize'), 16, sc); }
function LEGIBILITYFONTWEIGHT(EL) { return LEGIBILITYNUMBER(LEGIBILITYSTYLEOF(EL, 'fontWeight'), 400); }
function LEGIBILITYISLARGE(EL, sc) { var size = LEGIBILITYFONTSIZE(EL, sc); var weight = LEGIBILITYFONTWEIGHT(EL); return size >= 24 || (size >= 18.67 && weight >= 700); }
function LEGIBILITYBACKGROUND(EL, sc) { return SUGETEFFECTIVEBACKGROUND(EL, sc); }
function LEGIBILITYHEX(value, sc) { return SUGETRGBHEX(value, sc); }
function LEGIBILITYRATIO(fg, bg, sc) {
  var core = colorcoreof(sc);
  var contrast = (sc && sc.color && sc.color.contrast) || (typeof colorcontrast !== 'undefined' ? colorcontrast : null);
  if (!core || !contrast || !fg || !bg) return null;
  return contrast.contrastratio(LEGIBILITYHEX(fg, sc), LEGIBILITYHEX(bg, sc), core);
}
function LEGIBILITYEXEMPT(EL, row) {
  if (!row || !row.EXEMPT || row.EXEMPT.length === 0) return false;
  var TOKENS = legibilityrowtype.EXEMPTTOKENS;
  for (var I = 0; I < row.EXEMPT.length; I += 1) {
    var T = row.EXEMPT[I];
    if (TOKENS.indexOf(T) === -1) continue;
    if (T === 'incidental' && (LEGIBILITYSTYLEOF(EL, 'opacity') === '0' || LEGIBILITYSTYLEOF(EL, 'visibility') === 'hidden')) return true;
    else if (T === 'logotype' && LEGIBILITYTOKENHAS(EL, 'class', 'logo')) return true;
    else if (T === 'ua-determined' && LEGIBILITYTOKENHAS(EL, 'role', 'none')) return true;
    else if (T === 'initial') return true;
    else if (T === 'essential' && LEGIBILITYTOKENHAS(EL, 'class', 'essential')) return true;
  }
  return false;
}
function LEGIBILITYFINDING(row, EL, measured) {
  return { ROW: row.ROW, SC: row.SC, STATUS: row.STATUS, SCOPE: row.SCOPE, ELEMENT: LEGIBILITYELEMENTID(EL), PATH: null, REF: EL, MEASURED: measured, THRESHOLD: row.THRESHOLD, FIX: row.FIX, EXEMPTED: false };
}
function LEGIBILITYBINDREPORT(root, findings) {
  var violations = []; var unmeasured = [];
  findings.forEach(function (finding) {
    finding.PATH = LEGIBILITYPATH(root, finding.REF);
    var kind = (finding.STATUS === 'PROXY' || finding.MEASURED === null) ? 'UNMEASURABLE' : (finding.FIX === null ? 'BLOCKER' : 'VIOLATION');
    finding.KIND = kind; delete finding.REF;
    if (kind === 'VIOLATION' || kind === 'BLOCKER') violations.push(finding); else unmeasured.push(finding);
  });
  return { VIOLATIONS: violations, UNMEASURED: unmeasured };
}
function SUCHECKTEXTCONTRAST(root, rows, sc) {
  var found = []; var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) {
    if (row.METRIC !== 'wcag2-ratio') return;
    var localthreshold = row.THRESHOLD;
    elements.forEach(function (EL) {
      if (!LEGIBILITYHASTEXT(EL) || LEGIBILITYEXEMPT(EL, row)) return;
      var large = LEGIBILITYISLARGE(EL, sc);
      if (row.ROW === 'L01' && large) return;
      if (row.ROW === 'L02' && !large) return;
      if (row.ROW === 'L03') localthreshold = large ? 4.5 : 7.0;
      var ratio = LEGIBILITYRATIO(LEGIBILITYSTYLEOF(EL, 'color'), LEGIBILITYBACKGROUND(EL, sc), sc);
      if (ratio !== null && ratio < localthreshold) found.push(LEGIBILITYFINDING(row, EL, ratio));
    });
  });
  return found;
}
function SUCHECKNONTEXTCONTRAST(root, rows, sc) {
  var found = []; var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) {
    if (row.METRIC !== 'wcag2-ratio-nontext') return;
    elements.forEach(function (EL) {
      if (!EL.tagName) return;
      var tag = EL.tagName.toLowerCase();
      if (!(tag === 'button' || tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'a' || LEGIBILITYTOKENHAS(EL, 'role', 'button'))) return;
      if (LEGIBILITYEXEMPT(EL, row)) return;
      var border = LEGIBILITYSTYLEOF(EL, 'borderTopColor');
      if (!border) return;
      var ratio = LEGIBILITYRATIO(border, LEGIBILITYBACKGROUND(EL, sc), sc);
      if (ratio !== null && ratio < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, ratio));
    });
  });
  return found;
}
function LCPARAGRAPHGAP(EL) {
  var next = EL ? EL.nextElementSibling : null;
  if (!next || (next.style && next.style.display === 'none') || !LCLAYERSAME(EL, next)) return 0;
  var gap = LCGAPPIX(EL, next); return gap > 0 ? gap : 0;
}
function SUCHECKTEXTSPACING(root, rows, sc) {
  var found = []; var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) {
    if (row.METRIC !== 'spacing') return;
    elements.forEach(function (EL) {
      if (!LEGIBILITYHASTEXT(EL) || LEGIBILITYEXEMPT(EL, row)) return;
      var size = LEGIBILITYFONTSIZE(EL, sc); if (size <= 0) return;
      if (row.ROW === 'L07') { if (size < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, size)); return; }
      if (row.ROW === 'L08' || row.ROW === 'L09') {
        var ratio = row.ROW === 'L08' ? LEGIBILITYNUMBER(LEGIBILITYSTYLEOF(EL, 'lineHeight'), 0) / size : LCPARAGRAPHGAP(EL) / size;
        if (ratio > 0 && ratio < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, ratio)); return;
      }
      if (row.ROW === 'L10' || row.ROW === 'L11') {
        var raw = LEGIBILITYSTYLEOF(EL, row.ROW === 'L10' ? 'letterSpacing' : 'wordSpacing');
        if (!raw || raw === 'normal') return;
        var em = LEGIBILITYPX(raw, size, sc) / size;
        if (em > 0 && em < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, em)); return;
      }
      if (row.ROW === 'L12') {
        var longest = 0; (EL.textContent || '').split('\n').forEach(function (line) { if (line.length > longest) longest = line.length; });
        if (longest > row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, longest)); return;
      }
      if (row.ROW === 'L13' && LEGIBILITYSTYLEOF(EL, 'textAlign') === 'justify') found.push(LEGIBILITYFINDING(row, EL, 1));
    });
  });
  return found;
}
function LEGIBILITYEFFECTIVESIZE(EL, sc) {
  return {
    width: Math.max(LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'width'), 16, sc), LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'minWidth'), 16, sc)),
    height: Math.max(LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'height'), 16, sc), LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'minHeight'), 16, sc))
  };
}
function LEGIBILITYINLINE(EL) {
  var parent = EL && EL.parentNode;
  if (!parent || !parent.tagName) return false;
  var tag = parent.tagName.toLowerCase();
  return tag === 'p' || tag === 'li' || tag === 'span' || tag === 'td' || tag === 'label';
}
function SUCHECKTARGETSIZE(root, rows, sc) {
  var found = []; var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) {
    if (row.METRIC !== 'target') return;
    elements.forEach(function (EL) {
      if (!EL.tagName) return;
      var tag = EL.tagName.toLowerCase();
      var iscontrol = tag === 'button' || tag === 'select' || tag === 'textarea' ||
        (tag === 'a' && typeof EL.getAttribute === 'function' && EL.getAttribute('href') !== null) ||
        tag === 'input' || LEGIBILITYTOKENHAS(EL, 'role', 'button');
      if (!iscontrol || LEGIBILITYEXEMPT(EL, row) || (LEGIBILITYINLINE(EL) && row.EXEMPT.indexOf('inline') !== -1)) return;
      var size = LEGIBILITYEFFECTIVESIZE(EL, sc);
      if (size.width >= row.THRESHOLD && size.height >= row.THRESHOLD) return;
      found.push(LEGIBILITYFINDING(row, EL, Math.min(size.width, size.height)));
    });
  });
  return found;
}
function SUCHECKFOCUS(root, rows, sc) {
  var found = []; var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) {
    if (row.METRIC !== 'focus') return;
    elements.forEach(function (EL) {
      if (!EL.tagName) return;
      var tag = EL.tagName.toLowerCase();
      var isfocusable = tag === 'button' || tag === 'input' || tag === 'select' || tag === 'textarea' ||
        (tag === 'a' && typeof EL.getAttribute === 'function' && EL.getAttribute('href') !== null) ||
        (typeof EL.getAttribute === 'function' && EL.getAttribute('tabindex') !== null);
      if (!isfocusable || LEGIBILITYEXEMPT(EL, row)) return;
      var outline = LEGIBILITYSTYLEOF(EL, 'outline');
      if (row.ROW === 'L21' && (!outline || outline === 'none' || outline === '0px')) { found.push(LEGIBILITYFINDING(row, EL, 0)); return; }
      if (row.ROW === 'L32') {
        var ratio = LEGIBILITYRATIO(LEGIBILITYSTYLEOF(EL, 'outlineColor'), LEGIBILITYBACKGROUND(EL, sc), sc);
        if (ratio !== null && ratio < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, ratio));
      }
    });
  });
  return found;
}
function SUCHECKSTRUCTURE(root, rows, sc) {
  var found = []; var doc = (typeof document !== 'undefined') ? document : null;
  rows.forEach(function (row) {
    if (row.METRIC !== 'structure') return;
    if (row.ROW === 'L16') { LCCHECKSPACINGDOC(root, row.THRESHOLD, sc).forEach(function (v) { found.push(LEGIBILITYFINDING(row, v.elementa || root, v.gap)); }); return; }
    if (row.ROW === 'L17') { LCCHECKOVERLAPDOC(root).forEach(function (v) { found.push(LEGIBILITYFINDING(row, v.elementbref || root, 1)); }); return; }
    if (row.ROW === 'L18') { LCCHECKCONTROLLEDOVERLAYDOC(root).forEach(function (v) { found.push(LEGIBILITYFINDING(row, v.elementref || root, 1)); }); return; }
    if (row.ROW === 'L15') { LCCHECKOVERFLOWDOC(root, null, null, sc).forEach(function (v) { found.push(LEGIBILITYFINDING(row, (v && v.elementref) || v, 1)); }); return; }
    if (row.ROW === 'L14') { var w = (doc && doc.documentElement) ? doc.documentElement.clientWidth : 0; if (w > 0 && w < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, root, w)); return; }
    if (row.ROW === 'L06') { LEGIBILITYELEMENTS(root).forEach(function (EL) { if (EL.tagName && EL.tagName.toLowerCase() === 'a') { var d = LEGIBILITYSTYLEOF(EL, 'textDecoration'); if (!d || d === 'none') found.push(LEGIBILITYFINDING(row, EL, 0)); } }); return; }
    if (row.ROW === 'L23') { var prev = 0; LEGIBILITYELEMENTS(root).forEach(function (EL) { if (!EL.tagName) return; var t = EL.tagName.toLowerCase(); if (t.length !== 2 || t.charAt(0) !== 'h') return; var lv = LEGIBILITYNUMBER(t.charAt(1), 0); if (prev !== 0 && lv > prev + 1) found.push(LEGIBILITYFINDING(row, EL, lv)); prev = lv; }); return; }
    if (row.ROW === 'L24') { var lm = root.getElementsByTagName ? root.getElementsByTagName('nav').length + root.getElementsByTagName('main').length : 0; if (lm === 0) found.push(LEGIBILITYFINDING(row, root, 0)); return; }
    if (row.ROW === 'L25') { LEGIBILITYELEMENTS(root).forEach(function (EL) { if (!EL.tagName || EL.tagName.toLowerCase() !== 'li') return; var pt = EL.parentNode && EL.parentNode.tagName ? EL.parentNode.tagName.toLowerCase() : ''; if (pt !== 'ul' && pt !== 'ol' && pt !== 'menu') found.push(LEGIBILITYFINDING(row, EL, 0)); }); return; }
    if (row.ROW === 'L26') { LEGIBILITYELEMENTS(root).forEach(function (EL) { if (EL.tagName && EL.tagName.toLowerCase() === 'table' && EL.getElementsByTagName('th').length === 0) found.push(LEGIBILITYFINDING(row, EL, 0)); }); return; }
    if (row.ROW === 'L27') { var lang = doc && doc.documentElement && doc.documentElement.getAttribute ? doc.documentElement.getAttribute('lang') : null; if (!lang) found.push(LEGIBILITYFINDING(row, root, 0)); return; }
    if (row.ROW === 'L28') { if (!(doc && doc.title ? doc.title : '').length) found.push(LEGIBILITYFINDING(row, root, 0)); }
  });
  return found;
}
function LEGIBILITYACCESSIBLENAME(EL) {
  if (!EL || typeof EL.getAttribute !== 'function') return '';
  var label = EL.getAttribute('aria-label'); if (label) return label;
  var lb = EL.getAttribute('aria-labelledby');
  if (lb && typeof document !== 'undefined') { var t = document.getElementById(lb); if (t && t.textContent) return t.textContent; }
  if (EL.textContent) return EL.textContent;
  return EL.getAttribute('value') || '';
}
function SUCHECKSEMANTICS(root, rows, sc) {
  var found = []; var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) {
    if (row.METRIC !== 'semantics') return;
    if (row.ROW === 'L30') {
      elements.forEach(function (EL) {
        if (!EL.tagName) return; var t = EL.tagName.toLowerCase();
        if (['button', 'input', 'select', 'textarea', 'a'].indexOf(t) === -1) return;
        if (LEGIBILITYACCESSIBLENAME(EL).length === 0) found.push(LEGIBILITYFINDING(row, EL, 0));
      });
    } else if (row.ROW === 'L29') {
      elements.forEach(function (EL) { if (EL.tagName && !(EL.getAttribute ? EL.getAttribute('class') : null)) found.push(LEGIBILITYFINDING(row, EL, 0)); });
    }
  });
  return found;
}
function LEGIBILITYTEXTOF(EL) { return (!EL || typeof EL.textContent !== 'string') ? '' : EL.textContent.trim(); }
function SUCHECKCONTENT(root, rows, sc) {
  var found = []; var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) {
    elements.forEach(function (EL) {
      if (!EL || !EL.tagName || LEGIBILITYEXEMPT(EL, row)) return;
      var tag = EL.tagName.toLowerCase();
      if (row.ROW === 'L33') { if ((tag === 'img' || tag === 'svg' || tag === 'canvas') && (!EL.getAttribute || (!EL.getAttribute('alt') && !EL.getAttribute('aria-label')))) found.push(LEGIBILITYFINDING(row, EL, 0)); return; }
      if (row.ROW === 'L37') { if ((tag === 'input' || tag === 'select' || tag === 'textarea') && !(EL.getAttribute && EL.getAttribute('autocomplete'))) found.push(LEGIBILITYFINDING(row, EL, 0)); return; }
      if (row.ROW === 'L38' || row.ROW === 'L39' || row.ROW === 'L41' || row.ROW === 'L48' || row.ROW === 'L51') { if (tag === 'img' || tag === 'div' || tag === 'span') found.push({ ROW: row.ROW, SC: row.SC, STATUS: row.STATUS, SCOPE: row.SCOPE, ELEMENT: LEGIBILITYELEMENTID(EL), PATH: null, REF: EL, MEASURED: null, THRESHOLD: row.THRESHOLD, FIX: row.FIX, EXEMPTED: false }); return; }
      if (row.ROW === 'L40') { if (EL.getAttribute && EL.getAttribute('role') === 'button' && EL.getAttribute('tabindex') === null && tag !== 'button') found.push(LEGIBILITYFINDING(row, EL, 0)); return; }
      if (row.ROW === 'L44') { if (tag === 'a' && EL.getAttribute && EL.getAttribute('href') !== null && LEGIBILITYACCESSIBLENAME(EL).length === 0) found.push(LEGIBILITYFINDING(row, EL, 0)); return; }
      if (row.ROW === 'L45') { if (((tag.length === 2 && tag.charAt(0) === 'h') || tag === 'label') && LEGIBILITYTEXTOF(EL).length === 0 && LEGIBILITYACCESSIBLENAME(EL).length === 0) found.push(LEGIBILITYFINDING(row, EL, 0)); return; }
      if (row.ROW === 'L47') {
        if (['input', 'button', 'select', 'textarea'].indexOf(tag) === -1) return;
        var vis = (EL.labels && EL.labels.length > 0) ? LEGIBILITYTEXTOF(EL.labels[0]) : ((EL.getAttribute && EL.getAttribute('placeholder')) || '');
        if (!vis.length) return;
        var acc = LEGIBILITYACCESSIBLENAME(EL);
        if (!acc.length || (' ' + acc + ' ').indexOf(' ' + vis + ' ') === -1) found.push(LEGIBILITYFINDING(row, EL, 0));
        return;
      }
      if (row.ROW === 'L49' || row.ROW === 'L54') {
        if ((tag === 'input' || tag === 'select' || tag === 'textarea') && !(EL.labels && EL.labels.length > 0) && !(EL.getAttribute && (EL.getAttribute('aria-label') || EL.getAttribute('aria-labelledby')))) found.push(LEGIBILITYFINDING(row, EL, 0));
      }
    });
  });
  return found;
}
function LEGIBILITYCHECKDISPATCH(metric) {
  if (typeof legibilityrowtype === 'undefined' || legibilityrowtype.METRICS.indexOf(metric) === -1) return null;
  var CHECKERS = { 'wcag2-ratio': SUCHECKTEXTCONTRAST, 'wcag2-ratio-nontext': SUCHECKNONTEXTCONTRAST, 'spacing': SUCHECKTEXTSPACING, 'size': SUCHECKTEXTSPACING, 'target': SUCHECKTARGETSIZE, 'focus': SUCHECKFOCUS, 'structure': SUCHECKSTRUCTURE, 'semantics': SUCHECKSEMANTICS, 'content': SUCHECKCONTENT, 'forms': SUCHECKCONTENT, 'language': SUCHECKCONTENT, 'motion': SUCHECKCONTENT };
  return Object.prototype.hasOwnProperty.call(CHECKERS, metric) ? CHECKERS[metric] : null;
}
function SULEGIBILITYCHECK(root, rows, profile, sc) {
  if (typeof parselegibilityprofile === 'function') {
    var PARSED = parselegibilityprofile(legibilityprofile);
    if (PARSED.ok !== true) { var PERR = new Error('[LEGIBILITY] profile invalid'); PERR.diagnostic = { KIND: 'legibility-profile-invalid', PATH: PARSED.error.path }; throw PERR; }
  }
  var findings = []; var metrics = [];
  rows.forEach(function (row) { if (row.SCOPE !== 'PROCESS' && metrics.indexOf(row.METRIC) === -1) metrics.push(row.METRIC); });
  metrics.forEach(function (metric) {
    var subset = rows.filter(function (row) { return row.METRIC === metric && row.SCOPE !== 'PROCESS'; });
    var checker = LEGIBILITYCHECKDISPATCH(metric);
    if (checker === null) { var MERR = new Error('[LEGIBILITY] unknown METRIC "' + String(metric) + '"'); throw MERR; }
    findings = findings.concat(checker(root, subset, sc));
  });
  return findings;
}
function LEGIBILITYSOLVEFOREGROUND(bghex, threshold, sc) {
  var core = colorcoreof(sc); var harmony = (sc && sc.color && sc.color.harmony) || (typeof colorharmony !== 'undefined' ? colorharmony : null); var contrast = (sc && sc.color && sc.color.contrast) || (typeof colorcontrast !== 'undefined' ? colorcontrast : null);
  return (!core || !harmony || !contrast || typeof harmony.getoptimalforeground !== 'function') ? null : harmony.getoptimalforeground(bghex, threshold, { scheme: 'complementary' }, harmony, contrast, core);
}
function LEGIBILITYAPPLY(EL, key, value) { if (!EL || !EL.style || EL.style[key] === value) return false; EL.style[key] = value; return true; }
function SULEGIBILITYCORRECT(root, violations, profile, sc) {
  var applied = 0;
  violations.forEach(function (finding) {
    var EL = LEGIBILITYAT(root, finding.PATH); if (!EL || finding.FIX === null) return;
    var row = legibilityrow(finding.ROW); if (row === null) return;
    if (finding.FIX === 'text-foreground') { var bg = LEGIBILITYBACKGROUND(EL, sc); if (!bg) return; var solved = LEGIBILITYSOLVEFOREGROUND(LEGIBILITYHEX(bg, sc), finding.THRESHOLD, sc); if (solved && LEGIBILITYAPPLY(EL, 'color', solved)) applied += 1; return; }
    if (finding.FIX === 'font-size') { if (LEGIBILITYAPPLY(EL, 'fontSize', String(row.THRESHOLD) + 'px')) applied += 1; return; }
    if (finding.FIX === 'line-height') { if (LEGIBILITYAPPLY(EL, 'lineHeight', String(row.THRESHOLD))) applied += 1; return; }
    if (finding.FIX === 'letter-spacing' || finding.FIX === 'word-spacing') { if (LEGIBILITYAPPLY(EL, finding.FIX === 'letter-spacing' ? 'letterSpacing' : 'wordSpacing', String(row.THRESHOLD) + 'em')) applied += 1; return; }
    if (finding.FIX === 'paragraph-spacing') { var size = LEGIBILITYFONTSIZE(EL, sc); var need = Math.round(row.THRESHOLD * size); var next = EL.nextElementSibling; if (!next || !next.style || next.style.display === 'none' || !LCLAYERSAME(EL, next)) return; var pos = String(next.style.position || ''); if (pos !== 'absolute' && pos !== 'fixed') return; var gap = LCGAPPIX(EL, next); if (!(gap < need)) return; var top = parseFloat(next.style.top); if (!isFinite(top)) top = next.offsetTop; next.style.top = Math.round(top + (need - gap)) + 'px'; applied += 1; return; }
    if (finding.FIX === 'min-target') { if (LEGIBILITYAPPLY(EL, 'minWidth', String(row.THRESHOLD) + 'px') || LEGIBILITYAPPLY(EL, 'minHeight', String(row.THRESHOLD) + 'px')) applied += 1; return; }
    if (finding.FIX === 'text-align') { if (LEGIBILITYAPPLY(EL, 'textAlign', 'left')) applied += 1; return; }
    if (finding.FIX === 'outline') { if (LEGIBILITYAPPLY(EL, 'outline', '2px solid')) applied += 1; return; }
    if (finding.FIX === 'component-boundary') { var bg2 = LEGIBILITYBACKGROUND(EL, sc); if (!bg2) return; var solved2 = LEGIBILITYSOLVEFOREGROUND(LEGIBILITYHEX(bg2, sc), finding.THRESHOLD, sc); if (solved2 && LEGIBILITYAPPLY(EL, 'borderColor', solved2)) applied += 1; return; }
    if (finding.FIX === 'underline') { if (LEGIBILITYAPPLY(EL, 'textDecoration', 'underline')) applied += 1; return; }
    if (finding.FIX === 'tabindex') { if (typeof EL.removeAttribute === 'function' && EL.getAttribute && EL.getAttribute('tabindex') !== null) { EL.removeAttribute('tabindex'); applied += 1; } return; }
    if (finding.FIX === 'accessible-name') { var vis = (EL.labels && EL.labels.length > 0) ? LEGIBILITYTEXTOF(EL.labels[0]) : ((EL.getAttribute && EL.getAttribute('placeholder')) || ''); if (vis.length > 0 && typeof EL.setAttribute === 'function') { EL.setAttribute('aria-label', vis); applied += 1; } return; }
    if (finding.FIX === 'presentation-table') { if (typeof EL.setAttribute === 'function' && EL.getElementsByTagName('th').length === 0 && EL.getElementsByTagName('caption').length === 0) { EL.setAttribute('role', 'none'); applied += 1; } }
  });
  return { applied: applied, stalled: applied === 0 && violations.length > 0 };
}
function LEGIBILITYDERIVEKIND(EL) { return sukindof(EL); }
function LEGIBILITYPATHEQUAL(a, b) { if (!a || !b || a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
function SULEGIBILITYSEMANTICS(root, violations) {
  return LEGIBILITYELEMENTS(root).map(function (EL) {
    var path = LEGIBILITYPATH(root, EL); var rows = [];
    violations.forEach(function (f) { if (f.PATH && LEGIBILITYPATHEQUAL(f.PATH, path)) rows.push(f.ROW); });
    var name = LEGIBILITYACCESSIBLENAME(EL);
    return { KIND: LEGIBILITYDERIVEKIND(EL), ROLE: (EL && typeof EL.getAttribute === 'function') ? EL.getAttribute('role') : null, NAME: (name.length === 0 ? null : name), LANG: (EL && typeof EL.getAttribute === 'function') ? EL.getAttribute('lang') : null, PATH: path, VIOLATIONS: rows };
  });
}
function LEGIBILITYFAMILYVERDICTS(report, profile) {
  return legibilityprofile.families.map(function (family) {
    var state = legibilityfamilystate(family, profile); var verdict = state;
    if (state === 'CHECKED') { verdict = 'PASS'; family.ROWS.forEach(function (rowid) { report.violations.forEach(function (f) { if (f.ROW === rowid) verdict = 'VIOLATION'; }); }); }
    return { FAMILY: family.FAMILY, STATE: state, BINDING: family.STATE, verdict: verdict, rows: family.ROWS };
  });
}
function LEGIBILITYOBJECTROOT(value, sc) {
  if (typeof document === 'undefined' || !document.body) return null;
  if (value.host !== undefined && typeof document.getElementById === 'function') { var host = document.getElementById(String(value.host)); if (host) return host; }
  return document.body;
}
function LEGIBILITYOBJECTEXPORT(value, report, semantics) {
  var out = {}; Object.keys(value).forEach(function (key) { out[key] = value[key]; });
  out.semantics = semantics;
  out.meta = { profile: report.profile, version: report.version, pass: report.pass, conforms: report.conforms, violations: report.violations.map(function (f) { return f.ROW; }), unmeasured: report.unmeasured.map(function (f) { return f.ROW; }), score: (report.violations.length === 0 && report.unmeasured.length === 0) ? 1 : 0 };
  return out;
}
function RENDERHANDLER_LEGIBILITYAUDIT(ENV, ARGS) {
  var OPTIONS = ARGS.OPTIONS || {};
  var profile = OPTIONS.profile === undefined ? legibilityprofile.defaults.profile : String(OPTIONS.profile);
  var rows = legibilityrows(profile);
  if (rows.length === 0) return { RESPONSE: { ERROR: 'unknown legibility profile: ' + profile } };
  var SC = getstylizercore();
  var CENSUS = (ARGS.CENSUS && typeof ARGS.CENSUS === 'object') ? ARGS.CENSUS : null;
  var ROOT = (CENSUS !== null && typeof CENSUS.SUBJECTID === 'string' && CENSUS.SUBJECTID.length > 0)
    ? requireelement(CENSUS.SUBJECTID, function () { return null; })
    : ((ARGS.VALUE !== undefined && ARGS.VALUE !== null && typeof ARGS.VALUE === 'object') ? LEGIBILITYOBJECTROOT(ARGS.VALUE, SC) : (typeof ARGS.ID === 'string' && ARGS.ID.length > 0 ? requireelement(ARGS.ID, function () { return null; }) : null));
  if (!ROOT) return { RESPONSE: { ERROR: 'legibility audit root absent' } };
  var pass = typeof ARGS.PASS === 'number' ? ARGS.PASS : 0;
  var CHECKED = optimizercheck('legibility', ROOT, { profile: profile, rows: rows }, SC);
  var bound = CHECKED.bound; var violations = bound.VIOLATIONS; var unmeasured = bound.UNMEASURED; var applied = 0;
  if (ARGS.CORRECT === true) {
    var correction = optimizerapply('legibility', ROOT, { violations: violations, profile: profile }, SC);
    applied = correction.applied;
    if (applied > 0) { var RECHECK = optimizercheck('legibility', ROOT, { profile: profile, rows: rows }, SC); bound = RECHECK.bound; violations = bound.VIOLATIONS; unmeasured = bound.UNMEASURED; }
  }
  var report = { conforms: violations.length === 0 && unmeasured.length === 0, pass: pass, applied: applied, violations: violations, unmeasured: unmeasured, blockers: violations.filter(function (f) { return f.KIND === 'BLOCKER'; }), families: [], profile: profile, version: legibilityprofile.version, measured: rows.length - unmeasured.length, termination: null };
  report.families = LEGIBILITYFAMILYVERDICTS(report, profile);
  report.scope = { root: (ROOT.id ? String(ROOT.id) : 'anonymous-root'), elements: LEGIBILITYELEMENTS(ROOT).length, census: (CENSUS === null ? null : { subjectid: CENSUS.SUBJECTID, relations: CENSUS.RELATIONS }) };
  return { RESPONSE: { AUDITID: (OPTIONS.auditid === undefined ? null : OPTIONS.auditid), OBJECT: (ARGS.VALUE === undefined ? undefined : LEGIBILITYOBJECTEXPORT(ARGS.VALUE, report, SULEGIBILITYSEMANTICS(ROOT, violations))), AUDIT: report } };
}

function layoutengineregister() {
  CHECKOVERFLOWTYPE = messagetype('CHECKOVERFLOW', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  CORRECTOVERFLOWTYPE = messagetype('CORRECTOVERFLOW', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  CHECKSPACINGTYPE = messagetype('CHECKSPACING', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  CORRECTSPACINGTYPE = messagetype('CORRECTSPACING', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  CHECKOVERLAPTYPE = messagetype('CHECKOVERLAP', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  CORRECTOVERLAPTYPE = messagetype('CORRECTOVERLAP', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  CHECKSCROLLABILITYTYPE = messagetype('CHECKSCROLLABILITY', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  CORRECTSCROLLABILITYTYPE = messagetype('CORRECTSCROLLABILITY', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  CHECKCONTROLLEDOVERLAYTYPE = messagetype('CHECKCONTROLLEDOVERLAY', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  CORRECTCONTROLLEDOVERLAYTYPE = messagetype('CORRECTCONTROLLEDOVERLAY', { ID: stringtype(), OPTIONS: optionaltype(objecttype()) });
  BOARDLAYOUTTYPE = messagetype('BOARDLAYOUT', {
    ID: stringtype(), STACK: optionaltype(stringtype()), RECT: optionaltype(objecttype()),
    AGAINST: optionaltype(stringtype()), RELATION: optionaltype(stringtype()),
    VIEWPORT: optionaltype(objecttype()), FORCE: optionaltype(booleantype()),
    ARRANGE: optionaltype(anytype()), GAP: optionaltype(anytype()),
    LATCH: optionaltype(objecttype()), MEMORY: optionaltype(anytype())
  });
  BOARDCHILDINTENTTYPE = messagetype('BOARDCHILDINTENT', {
    ID: stringtype(),
    BOARDID: optionaltype(stringtype()),
    ROUTE: optionaltype(arraytype()),
    POLICIES: optionaltype(objecttype()),
    INTENT: optionaltype(stringtype()),
    MODE: optionaltype(stringtype()),
    X: optionaltype(numbertype()),
    Y: optionaltype(numbertype()),
    WIDTH: optionaltype(numbertype()),
    HEIGHT: optionaltype(numbertype()),
    Z: optionaltype(numbertype()),
    FIT: optionaltype(stringtype()),
    AXIS: optionaltype(stringtype()),
    SEEN: optionaltype(arraytype()),
    DEPTH: optionaltype(numbertype()),
    RENEGOTIATE: optionaltype(booleantype())
  });
  BOARDQUERYTYPE = messagetype('BOARDQUERY', { ID: stringtype() });

  RENDERHANDLER_CHECKOVERFLOW = OPTIMIZERHANDLERFOR('checkoverflow');
  RENDERHANDLER_CORRECTOVERFLOW = OPTIMIZERHANDLERFOR('correctoverflow');
  RENDERHANDLER_CHECKSPACING = OPTIMIZERHANDLERFOR('checkspacing');
  RENDERHANDLER_CORRECTSPACING = OPTIMIZERHANDLERFOR('correctspacing');
  RENDERHANDLER_CHECKOVERLAP = OPTIMIZERHANDLERFOR('checkoverlap');
  RENDERHANDLER_CORRECTOVERLAP = OPTIMIZERHANDLERFOR('correctoverlap');
  RENDERHANDLER_CHECKSCROLLABILITY = OPTIMIZERHANDLERFOR('checkscrollability');
  RENDERHANDLER_CORRECTSCROLLABILITY = OPTIMIZERHANDLERFOR('correctscrollability');
  RENDERHANDLER_CHECKCONTROLLEDOVERLAY = OPTIMIZERHANDLERFOR('checkcontrolledoverlay');
  RENDERHANDLER_CORRECTCONTROLLEDOVERLAY = OPTIMIZERHANDLERFOR('correctcontrolledoverlay');

  REGISTERLAYOUTCHECK(CHECKOVERFLOWTYPE, RENDERHANDLER_CHECKOVERFLOW);
  REGISTERLAYOUTCHECK(CORRECTOVERFLOWTYPE, RENDERHANDLER_CORRECTOVERFLOW);
  REGISTERLAYOUTCHECK(CHECKSPACINGTYPE, RENDERHANDLER_CHECKSPACING);
  REGISTERLAYOUTCHECK(CORRECTSPACINGTYPE, RENDERHANDLER_CORRECTSPACING);
  REGISTERLAYOUTCHECK(CHECKOVERLAPTYPE, RENDERHANDLER_CHECKOVERLAP);
  REGISTERLAYOUTCHECK(CORRECTOVERLAPTYPE, RENDERHANDLER_CORRECTOVERLAP);
  REGISTERLAYOUTCHECK(CHECKSCROLLABILITYTYPE, RENDERHANDLER_CHECKSCROLLABILITY);
  REGISTERLAYOUTCHECK(CORRECTSCROLLABILITYTYPE, RENDERHANDLER_CORRECTSCROLLABILITY);
  REGISTERLAYOUTCHECK(CHECKCONTROLLEDOVERLAYTYPE, RENDERHANDLER_CHECKCONTROLLEDOVERLAY);
  REGISTERLAYOUTCHECK(CORRECTCONTROLLEDOVERLAYTYPE, RENDERHANDLER_CORRECTCONTROLLEDOVERLAY);
  REGISTERACTORMESSAGE('LAYOUTACTOR', BOARDLAYOUTTYPE, RENDERHANDLER_BOARDLAYOUT);
  REGISTERACTORMESSAGE('LAYOUTACTOR', BOARDCHILDINTENTTYPE, LAYOUTHANDLER_BOARDCHILDINTENT);
  REGISTERACTORMESSAGE('LAYOUTACTOR', BOARDQUERYTYPE, LAYOUTHANDLER_BOARDQUERY);

  LAYOUTRECTIFYTYPE = messagetype('LAYOUTRECTIFY', {
    RULES: optionaltype(objecttype()), CENSUS: optionaltype(objecttype()),
    VALUE: optionaltype(objecttype()), PASS: optionaltype(numbertype())
  });
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTRECTIFYTYPE, RENDERHANDLER_LAYOUTRECTIFY);
}
