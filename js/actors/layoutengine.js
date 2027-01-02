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
var LAYOUTPROPOSETYPE;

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
    get: function (BOARDID) { var KEY = String(BOARDID); return Object.prototype.hasOwnProperty.call(BOARDS, KEY) ? BOARDS[KEY] : null; },
    childMode: function (BOARDID, CHILDID, MODE) {
      var KEY = String(BOARDID);
      var B = BOARDS[KEY] || (BOARDS[KEY] = { BOARDID: KEY, MODE: 'flow', SHAPE: 'stack', COLS: 1, GAP: 16, CHILDRULES: {} });
      if (!B.CHILDRULES) B.CHILDRULES = {};
      if (MODE !== undefined) {
        var PREV = B.CHILDRULES[String(CHILDID)] || {};
        B.CHILDRULES[String(CHILDID)] = {
          participation: MODE.participation || PREV.participation || 'flow',
          fitMode: MODE.fitMode || PREV.fitMode || 'fixed',
          axis: MODE.axis !== undefined ? MODE.axis : (PREV.axis || '')
        };
      }
      return B.CHILDRULES[String(CHILDID)] || { participation: 'flow', fitMode: 'fixed', axis: '' };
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
    getBoard: function (BOARDID) { var KEY = String(BOARDID); return Object.prototype.hasOwnProperty.call(BOARDS, KEY) ? BOARDS[KEY] : null; },
    setChild: function (CHILDID, GEOM) { CHILDREN[String(CHILDID)] = GEOM; return GEOM; },
    getChild: function (CHILDID) { var KEY = String(CHILDID); return Object.prototype.hasOwnProperty.call(CHILDREN, KEY) ? CHILDREN[KEY] : null; },
    dropChild: function (CHILDID) { delete CHILDREN[String(CHILDID)]; },
    forBoard: function (BOARDID) {
      var KEY = String(BOARDID);
      return Object.keys(CHILDREN).reduce(function (OUT, CID) {
        var C = CHILDREN[CID];
        if (C && C.boardId === KEY) OUT[CID] = C;
        return OUT;
      }, {});
    },
    reset: function () { BOARDS = {}; CHILDREN = {}; }
  };
})();

function BOARDLAYOUTNUM(VALUE, FALLBACK) { var N = Number(VALUE); return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK; }
function layoutmaxwidthpx(VALUE, VIEWPORTWIDTH) {
  if (typeof VALUE === 'number' && isFinite(VALUE)) return Math.round(VALUE);
  var N = Number(VALUE);
  return (typeof N === 'number' && isFinite(N)) ? Math.round(N) : VIEWPORTWIDTH;
}

function layoutboardrect(ARGS, VW, VH, ROLE, SC) {
  var MAXW = layoutmaxwidthpx(SC.computecardmaxwidth(VW, ROLE), VW);
  var HEIGHT = (ARGS.HEIGHT === 'viewport') ? VH : ((typeof ARGS.HEIGHT === 'number' && ARGS.HEIGHT > 0) ? Math.round(ARGS.HEIGHT) : null);
  return { ID: String(ARGS.ID), LEFT: Math.round((VW - MAXW) / 2), TOP: 0, WIDTH: MAXW, HEIGHT: (HEIGHT === null) ? 0 : HEIGHT, Z: 0, WANTEDHEIGHT: HEIGHT };
}

function layoutdeclaredrect(ARGS, ID, VW, VH, ROLE, SC, GAP) {
  var BASE = layoutboardrect({ ID: ID }, VW, VH, ROLE, SC);
  function numberof(VALUE, FALLBACK) { var N = Number(VALUE); return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK; }
  var RECT = (ARGS && ARGS.RECT && typeof ARGS.RECT === 'object') ? ARGS.RECT : null;
  if (RECT !== null) {
    var RAWHEIGHT = (RECT.height !== undefined) ? RECT.height : RECT.HEIGHT;
    var HEIGHT = (RAWHEIGHT === 'viewport') ? Math.round((VH === null) ? 0 : VH) : numberof(RAWHEIGHT, 0);
    var WIDTH = Math.max(1, Math.round(numberof((RECT.width !== undefined) ? RECT.width : RECT.WIDTH, BASE.WIDTH)));
    return { ID: BASE.ID, LEFT: Math.round(numberof((RECT.x !== undefined) ? RECT.x : RECT.X, BASE.LEFT)), TOP: Math.round(numberof((RECT.y !== undefined) ? RECT.y : RECT.Y, BASE.TOP)), WIDTH: WIDTH, HEIGHT: (HEIGHT > 0) ? Math.round(HEIGHT) : 0, Z: numberof(RECT.z, BASE.Z), WANTEDHEIGHT: (HEIGHT > 0) ? Math.round(HEIGHT) : BASE.WANTEDHEIGHT };
  }
  if (!ARGS || typeof ARGS.AGAINST !== 'string' || ARGS.AGAINST.length === 0) return BASE;
  var OTHER = (typeof document !== 'undefined') ? document.getElementById(ARGS.AGAINST) : null;
  if (!OTHER) return BASE;
  var R = OTHER.getBoundingClientRect ? OTHER.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
  var LEFT = Math.round(R.left), TOP = Math.round(R.top), OW = Math.round(R.width), OH = Math.round(R.height);
  var REL = String(ARGS.RELATION || 'below'), G = numberof(GAP, 0);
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
    if (EL.style.position !== 'fixed' && EL.style.position !== 'absolute') EL.style.position = 'relative';
    EL.style.marginLeft = ''; EL.style.marginRight = ''; EL.style.left = ''; EL.style.top = '';
    var FLOW = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : { left: 0, top: 0 };
    var ANCHOR = (BOARDEL && typeof BOARDEL.getBoundingClientRect === 'function')
      ? BOARDEL.getBoundingClientRect()
      : (EL.offsetParent && typeof EL.offsetParent.getBoundingClientRect === 'function' ? EL.offsetParent.getBoundingClientRect() : { left: 0, top: 0 });
    if (GEOM.x !== null && GEOM.x !== undefined) {
      if (boarddimispct(GEOM.x)) EL.style.left = boardformatdim(GEOM.x);
      else {
        var XN = (typeof GEOM.x === 'object') ? BOARDLAYOUTNUM(GEOM.x.AMOUNT !== undefined ? GEOM.x.AMOUNT : GEOM.x.value, 0) : BOARDLAYOUTNUM(GEOM.x, 0);
        EL.style.left = String(Math.round(XN + BOARDLAYOUTNUM(ANCHOR.left, 0) - BOARDLAYOUTNUM(FLOW.left, 0))) + 'px';
      }
    }
    if (GEOM.y !== null && GEOM.y !== undefined) {
      if (boarddimispct(GEOM.y)) EL.style.top = boardformatdim(GEOM.y);
      else {
        var YN = (typeof GEOM.y === 'object') ? BOARDLAYOUTNUM(GEOM.y.AMOUNT !== undefined ? GEOM.y.AMOUNT : GEOM.y.value, 0) : BOARDLAYOUTNUM(GEOM.y, 0);
        EL.style.top = String(Math.round(YN + BOARDLAYOUTNUM(ANCHOR.top, 0) - BOARDLAYOUTNUM(FLOW.top, 0))) + 'px';
      }
    }
  } else {
    EL.style.left = ''; EL.style.top = '';
  }
  if (typeof LAYOUTTABLERECORD === 'function') {
    LAYOUTTABLERECORD(EL, { KIND: 'geometry', PROPS: { position: EL.style.position, left: EL.style.left, top: EL.style.top, width: EL.style.width, height: EL.style.height, zIndex: EL.style.zIndex } });
  }
  return true;
}

// ── Pure layout proposal handler for RENDERACTOR negotiator (transporting ENFORCER, POLICY, DIMENSIONS) ──
function LAYOUTHANDLER_PROPOSE(ENV, ARGS) {
  var ID = String(ARGS.ID || '');
  var REC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(ID) : null;
  var MEAS = ARGS.MEASURED || {};
  var ENFORCER = ARGS.ENFORCER || (REC && REC.ENFORCER) || null;
  var DIMS = ARGS.DIMENSIONS || (REC && REC.DIMENSIONS) || null;
  var PLAN = [];
  if (REC && REC.TYPE === 'CARD' && REC.FIT !== 'fixed' && MEAS.COUNT > 0) {
    var AXIS = REC.FITAXIS || 'both';
    var CUR = REC.GEOMETRY || {};
    var W = (AXIS === 'horizontal' || AXIS === 'both') ? (MEAS.WIDTH > 0 ? MEAS.WIDTH : CUR.WIDTH) : CUR.WIDTH;
    var H = (AXIS === 'vertical' || AXIS === 'both') ? (MEAS.HEIGHT > 0 ? MEAS.HEIGHT : CUR.HEIGHT) : CUR.HEIGHT;
    if (ENFORCER && ENFORCER.ALLOWSHRINK === false && REC.FIT === 'refit') {
      if (typeof CUR.WIDTH === 'number' && W < CUR.WIDTH) W = CUR.WIDTH;
      if (typeof CUR.HEIGHT === 'number' && H < CUR.HEIGHT) H = CUR.HEIGHT;
    }
    PLAN.push(Object.freeze({
      ID: ID,
      MODE: CUR.MODE || 'flow',
      X: CUR.X || null,
      Y: CUR.Y || null,
      WIDTH: W,
      HEIGHT: H,
      REASON: 'layoutpropose-' + REC.FIT
    }));
  } else if (REC && REC.TYPE === 'CARD' && REC.FIT === 'fixed') {
    var ORIG = REC.ORIGIN || {};
    PLAN.push(Object.freeze({
      ID: ID,
      MODE: ORIG.MODE || 'flow',
      X: ORIG.X !== undefined ? ORIG.X : null,
      Y: ORIG.Y !== undefined ? ORIG.Y : null,
      WIDTH: (DIMS && DIMS.WIDTH !== null && DIMS.WIDTH !== undefined) ? DIMS.WIDTH : (ORIG.WIDTH !== undefined ? ORIG.WIDTH : null),
      HEIGHT: (DIMS && DIMS.HEIGHT !== null && DIMS.HEIGHT !== undefined) ? DIMS.HEIGHT : (ORIG.HEIGHT !== undefined ? ORIG.HEIGHT : null),
      REASON: 'layoutpropose-fixed'
    }));
  }
  return { RESPONSE: Object.freeze({ ID: ID, PLAN: Object.freeze(PLAN), LAYOUTONLY: true, ENFORCER: ENFORCER }) };
}
function BOARDMEASUREBOX(BOARDID) {
  var RECORDED = BOARDGEOMETRYSTATE.getBoard(BOARDID);
  var EL = (typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(String(BOARDID)) : null;
  var W = 0, H = 0;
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
  var PICK = PL.reduce(function (ACC, R) {
    if (ACC.EXACT !== null) return ACC;
    if (R.tag === TAG) return { EXACT: R, WILD: ACC.WILD };
    if (R.tag === '*' && ACC.WILD === null) return { EXACT: null, WILD: R };
    return ACC;
  }, { EXACT: null, WILD: null });
  return PICK.EXACT || PICK.WILD;
}

function BOARDINTERSECTSLOCAL(A, B, GAP) {
  var G = BOARDLAYOUTNUM(GAP, 0);
  return A.x < B.x + B.width + G && A.x + A.width + G > B.x && A.y < B.y + B.height + G && A.y + A.height + G > B.y;
}

function boardClampCandidate(ID, BOARDID, POLICY, RAW) {
  var BOX = BOARDMEASUREBOX(BOARDID || ID);
  var EL = (typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(String(ID)) : null;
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
  if (W !== null) {
    if (typeof PLACE.span === 'number' && PLACE.span > 0 && PLACE.span < 100 && BOX.width > 0 && W > Math.round(BOX.width * PLACE.span / 100)) { W = Math.round(BOX.width * PLACE.span / 100); APPLIEDPOL.push('span-clamped'); }
    if (typeof PLACE.cap === 'number' && PLACE.cap > 0 && W > PLACE.cap) { W = PLACE.cap; APPLIEDPOL.push('cap-clamped'); }
    if (BOUNDS.growcap > 0 && BOX.width > 0 && BOUNDS.overflow === 'clamp' && W > Math.round(BOX.width * BOUNDS.growcap)) { W = Math.round(BOX.width * BOUNDS.growcap); APPLIEDPOL.push('bounds-width-clamped'); }
    if (W < FLOORW) { W = FLOORW; APPLIEDPOL.push('hard-floor-w'); }
    W = Math.round(W);
  }
  if (H !== null) {
    if (BOUNDS.growcap > 0 && BOX.height > 0 && BOUNDS.overflow === 'clamp' && H > Math.round(BOX.height * BOUNDS.growcap)) { H = Math.round(BOX.height * BOUNDS.growcap); APPLIEDPOL.push('bounds-height-clamped'); }
    if (H < FLOORW) { H = FLOORW; APPLIEDPOL.push('hard-floor-h'); }
    H = Math.round(H);
  }
  if (MODE === 'placed') {
    var MARGIN = (typeof PLACE.margin === 'number' && PLACE.margin > 0) ? PLACE.margin : 0;
    if (X < MARGIN) { X = MARGIN; APPLIEDPOL.push('margin-left'); }
    if (Y < MARGIN) { Y = MARGIN; APPLIEDPOL.push('margin-top'); }
    if (BOARDID && BOX.width > 0 && W !== null && X + W > BOX.width - MARGIN) { X = Math.max(MARGIN, Math.round(BOX.width - W - MARGIN)); APPLIEDPOL.push('margin-right'); }
    if (BOARDID && BOX.height > 0 && H !== null && Y + H > BOX.height - MARGIN) { Y = Math.max(MARGIN, Math.round(BOX.height - H - MARGIN)); APPLIEDPOL.push('margin-bottom'); }
  }
  return { CAND: { ID: String(ID), BOARDID: BOARDID, MODE: MODE, X: Math.round(X), Y: Math.round(Y), WIDTH: W, HEIGHT: H, Z: (RAW.Z !== undefined && RAW.Z !== null) ? BOARDLAYOUTNUM(RAW.Z, 0) : null }, POLICIES: APPLIEDPOL, BOARD: BOX };
}

function boardMergePlanSteps(STEPS) {
  var BYID = {}, ORDER = [];
  (Array.isArray(STEPS) ? STEPS : []).forEach(function (S) {
    if (!S || !S.ID) return;
    var KEY = String(S.ID);
    if (BYID[KEY] === undefined) ORDER.push(KEY);
    BYID[KEY] = S;
  });
  return ORDER.map(function (K) { return BYID[K]; });
}

function boardAskRender(MSGTYPE, PAYLOAD) {
  if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('RENDERACTOR', MSGTYPE) === true && typeof sendandawait === 'function') {
    return sendandawait('RENDERACTOR', MSGTYPE, PAYLOAD, (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000, 'DOMRESULT');
  }
  if (MSGTYPE === 'CHECKCOLLISION' && typeof RENDERHANDLER_CHECKCOLLISION === 'function') return Promise.resolve(RENDERHANDLER_CHECKCOLLISION({}, PAYLOAD).RESPONSE);
  if (MSGTYPE === 'MEASURECONTENT' && typeof RENDERHANDLER_MEASURECONTENT === 'function') return Promise.resolve(RENDERHANDLER_MEASURECONTENT({}, PAYLOAD).RESPONSE);
  if (MSGTYPE === 'COMMITPLAN' && typeof RENDERHANDLER_COMMITPLAN === 'function') return Promise.resolve(RENDERHANDLER_COMMITPLAN({}, PAYLOAD).RESPONSE);
  return Promise.resolve({ ERROR: 'RENDERACTOR.' + MSGTYPE + ' unavailable' });
}

function SOLVECASCADE(ARGS) {
  var ID = String(ARGS.ID);
  var ROUTE = (Array.isArray(ARGS.ROUTE) && ARGS.ROUTE.length > 0) ? ARGS.ROUTE.slice() : ((typeof BUILDROUTE === 'function') ? BUILDROUTE(ID) : [ID]);
  var DEPTH = BOARDLAYOUTNUM(ARGS.DEPTH, 0);
  var SEEN = Array.isArray(ARGS.SEEN) ? ARGS.SEEN.slice() : [];
  if (SEEN.indexOf(ID) !== -1) return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'COLLISIONCYCLE', ID: ID, ROUTE: ROUTE });
  if (DEPTH > BOARDLAYOUTMAXCASCADE) return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'CASCADEDEPTHLIMIT', ID: ID, ROUTE: ROUTE });
  var REC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(ID) : null;
  if ((DEPTH > 0 || ARGS.INTENT === 'move') && REC && REC.MOVABLE === false) return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'ELEMENTNOTMOVABLE', ID: ID, ROUTE: ROUTE });
  var POLINFO = (typeof EXTRACTPOLICIES === 'function') ? EXTRACTPOLICIES(ROUTE) : { EFFECTIVE: ARGS.POLICIES || LAYOUTRULESmerge(ROUTE[1] || ID), OVERWRITES: [], CONTRADICTIONS: [] };
  if (POLINFO.CONTRADICTIONS && POLINFO.CONTRADICTIONS.length > 0) return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'POLICYCONTRADICTION', ID: ID, ROUTE: ROUTE, CONTRADICTIONS: POLINFO.CONTRADICTIONS });
  var POLICY = (ARGS.POLICIES && typeof ARGS.POLICIES === 'object') ? ARGS.POLICIES : POLINFO.EFFECTIVE;
  var BOARDID = (typeof ARGS.BOARDID === 'string' && ARGS.BOARDID.length > 0) ? ARGS.BOARDID : (ROUTE.length > 1 ? ROUTE[1] : null);
  var PRIOR = BOARDGEOMETRYSTATE.getChild(ID) || { mode: 'flow', x: 0, y: 0, width: null, height: null, z: 0 };
  var HASXY = (ARGS.X !== undefined && ARGS.X !== null) || (ARGS.Y !== undefined && ARGS.Y !== null);
  var MODE = (ARGS.MODE === 'placed' || ARGS.MODE === 'flow') ? ARGS.MODE : (HASXY ? 'placed' : PRIOR.mode);
  var CLAMPED = boardClampCandidate(ID, BOARDID, POLICY, { MODE: MODE, X: (ARGS.X !== undefined && ARGS.X !== null) ? ARGS.X : PRIOR.x, Y: (ARGS.Y !== undefined && ARGS.Y !== null) ? ARGS.Y : PRIOR.y, WIDTH: (ARGS.WIDTH !== undefined && ARGS.WIDTH !== null) ? ARGS.WIDTH : PRIOR.width, HEIGHT: (ARGS.HEIGHT !== undefined && ARGS.HEIGHT !== null) ? ARGS.HEIGHT : PRIOR.height, Z: (ARGS.Z !== undefined && ARGS.Z !== null) ? ARGS.Z : PRIOR.z });
  var STEP = CLAMPED.CAND, NEXTSEEN = SEEN.concat([ID]);
  var BOUNDS = (POLICY && POLICY.bounds) ? POLICY.bounds : { overlap: 'allow', overflow: 'allow' };
  var GAP = (POLICY && POLICY.fit && typeof POLICY.fit.reflowgap === 'number') ? POLICY.fit.reflowgap : ((POLICY && POLICY.arrange && typeof POLICY.arrange.gap === 'number') ? POLICY.arrange.gap : 8);
  var SHOULDCHECK = (BOARDID !== null && BOUNDS.overlap === 'ban' && STEP.MODE === 'placed' && STEP.WIDTH !== null && STEP.HEIGHT !== null);
  var collisionPromise = SHOULDCHECK ? boardAskRender('CHECKCOLLISION', { ID: ID, BOARDID: BOARDID, CANDIDATE: { x: STEP.X, y: STEP.Y, width: STEP.WIDTH, height: STEP.HEIGHT }, GAP: GAP }) : Promise.resolve({ COLLIDES: false, COLLISIONS: [] });
  return collisionPromise.then(function (COL) {
    var COLLISIONS = (COL && Array.isArray(COL.COLLISIONS)) ? COL.COLLISIONS : [];
    if (COLLISIONS.length === 0) return { APPLIED: true, REFUSED: false, PLAN: [STEP], POLICIES: CLAMPED.POLICIES, ROUTE: ROUTE };
    return Promise.all(COLLISIONS.map(function (SIB) {
      if (NEXTSEEN.indexOf(SIB.id) !== -1) return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'COLLISIONCYCLE', ID: SIB.id });
      if (SIB.movable === false) return Promise.resolve({ APPLIED: false, REFUSED: true, CODE: 'COLLISIONBLOCKEDBYFIXED', ID: SIB.id });
      var BESIDE = (POLICY && POLICY.fit && POLICY.fit.beside) ? POLICY.fit.beside : 'adaptive';
      return SOLVECASCADE({ ID: SIB.id, BOARDID: BOARDID, ROUTE: (typeof BUILDROUTE === 'function') ? BUILDROUTE(SIB.id) : [SIB.id, BOARDID], INTENT: 'move', MODE: 'placed', X: (BESIDE === 'shrink') ? (STEP.X + STEP.WIDTH + GAP) : SIB.x, Y: (BESIDE === 'shrink') ? SIB.y : (STEP.Y + STEP.HEIGHT + GAP), WIDTH: SIB.width, HEIGHT: SIB.height, SEEN: NEXTSEEN, DEPTH: DEPTH + 1 });
    })).then(function (RESULTS) {
      var REFUSED = RESULTS.filter(function (R) { return !R || R.APPLIED !== true; });
      if (REFUSED.length > 0) return { APPLIED: false, REFUSED: true, CODE: 'COLLISIONREFUSED', ID: ID, ROUTE: ROUTE, BLOCKERS: REFUSED };
      var MERGED = RESULTS.reduce(function (ACC, R) { return Array.isArray(R.PLAN) ? ACC.concat(R.PLAN) : ACC; }, [STEP]);
      return { APPLIED: true, REFUSED: false, PLAN: boardMergePlanSteps(MERGED), POLICIES: CLAMPED.POLICIES, ROUTE: ROUTE };
    });
  }).then(function (OUT) {
    if (DEPTH > 0 || !OUT || OUT.APPLIED !== true) return OUT;
    return boardAskRender('COMMITPLAN', { PLAN: OUT.PLAN }).then(function (COMMITTED) {
      var EXPLICIT = (ARGS.INTENT === 'move' || ARGS.INTENT === 'resize');
      OUT.PLAN.forEach(function (P) {
        var BBOX = { MODE: P.MODE, X: P.MODE === 'placed' ? P.X : null, Y: P.MODE === 'placed' ? P.Y : null, WIDTH: P.WIDTH, HEIGHT: P.HEIGHT };
        BOARDGEOMETRYSTATE.setChild(P.ID, { boardId: P.BOARDID || BOARDID, mode: P.MODE, x: P.X, y: P.Y, width: P.WIDTH, height: P.HEIGHT, z: P.Z || 0 });
        if (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE && typeof ELEMENTSTATE.setProps === 'function') {
          var PATCH = { GEOMETRY: BBOX };
          if (EXPLICIT && String(P.ID) === ID) PATCH.ORIGIN = BBOX;
          ELEMENTSTATE.setProps(P.ID, PATCH);
        }
      });
      return { APPLIED: true, REFUSED: false, ID: ID, BOARDID: BOARDID, ROUTE: ROUTE, GEOMETRY: OUT.PLAN[0], PLAN: OUT.PLAN, POLICIES: OUT.POLICIES, COMMITTED: COMMITTED };
    });
  });
}

function BOARDSOLVEFIT(ARGS) {
  var ID = String(ARGS.ID);
  var FIT = (typeof ARGS.FIT === 'string' && ARGS.FIT.length > 0) ? ARGS.FIT : ((typeof ARGS.MODE === 'string' && ARGS.MODE.length > 0) ? ARGS.MODE : 'autofit');
  var AXIS = (typeof ARGS.AXIS === 'string' && ARGS.AXIS.length > 0) ? ARGS.AXIS : 'both';
  var ROUTE = (Array.isArray(ARGS.ROUTE) && ARGS.ROUTE.length > 0) ? ARGS.ROUTE.slice() : ((typeof BUILDROUTE === 'function') ? BUILDROUTE(ID) : [ID]);
  var BOARDID = (typeof ARGS.BOARDID === 'string' && ARGS.BOARDID.length > 0) ? ARGS.BOARDID : (ROUTE.length > 1 ? ROUTE[1] : null);
  if (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ELEMENTSTATE.setProps(ID, { FIT: FIT, FITAXIS: AXIS });
  if (BOARDID) BOARDLAYOUTSTATE.childMode(BOARDID, ID, { fitMode: FIT, axis: AXIS });
  if (ARGS.MONITORONLY === true) return Promise.resolve({ APPLIED: true, MONITORED: true, ID: ID, BOARDID: BOARDID, FIT: FIT, AXIS: AXIS, ROUTE: ROUTE });
  var WANTNEGOTIATE = ARGS.RENEGOTIATE === true;
  function maybeRenegotiate(BASE) {
    if (!WANTNEGOTIATE) return Promise.resolve(BASE);
    return RENEGOTIATEBOARD(BOARDID || ID, [ID], 0).then(function (REN) {
      var OUT = {}; Object.keys(BASE).forEach(function (K) { OUT[K] = BASE[K]; }); OUT.RENEGOTIATED = REN; return OUT;
    });
  }
  function layoutResolveOriginDim(VAL, SPAN) {
    if (VAL === null || VAL === undefined || VAL === '') return null;
    if (typeof VAL === 'object') {
      var AMT = (VAL.AMOUNT !== undefined) ? VAL.AMOUNT : VAL.value;
      var UNIT = (VAL.UNIT !== undefined) ? VAL.UNIT : VAL.unit;
      if (typeof AMT !== 'number' || !isFinite(AMT)) return null;
      return (UNIT === '%') ? (SPAN > 0 ? Math.round(AMT * SPAN / 100) : null) : Math.round(AMT);
    }
    if (typeof VAL === 'number' && isFinite(VAL)) return Math.round(VAL);
    var S = String(VAL);
    if (S.charAt(S.length - 1) === '%') { var N = parseFloat(S.slice(0, S.length - 1)); return (isFinite(N) && SPAN > 0) ? Math.round(N * SPAN / 100) : null; }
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
    if (ORIG && (HASRESTOREXY || RESTOREW !== null || RESTOREH !== null)) {
      return SOLVECASCADE({ ID: ID, BOARDID: BOARDID, ROUTE: ROUTE, INTENT: 'restore', MODE: ORIG.MODE || (HASRESTOREXY ? 'placed' : 'flow'), X: RESTOREX !== null ? RESTOREX : 0, Y: RESTOREY !== null ? RESTOREY : 0, WIDTH: RESTOREW, HEIGHT: RESTOREH, SEEN: [], DEPTH: 0 }).then(function (RES) { RES.FIT = 'fixed'; RES.AXIS = AXIS; RES.RESTORED = ORIG; return maybeRenegotiate(RES); });
    }
    return maybeRenegotiate({ APPLIED: true, ID: ID, BOARDID: BOARDID, FIT: 'fixed', AXIS: AXIS, ROUTE: ROUTE, COMMITTED: false, REASON: 'fixedlocked' });
  }
  return boardAskRender('MEASURECONTENT', { ID: ID, BOARDID: BOARDID }).then(function (MEAS) {
    if (!MEAS || MEAS.ERROR !== undefined) return { APPLIED: false, ID: ID, FIT: FIT, ERROR: (MEAS && MEAS.ERROR) || 'measurefailed' };
    if (MEAS.HIDDEN === true) return { APPLIED: false, ID: ID, FIT: FIT, AXIS: AXIS, REASON: 'elementhidden', MEASURED: MEAS };
    var CUR = MEAS.CURRENT || { x: 0, y: 0, width: 0, height: 0 };
    var WANTW = (AXIS === 'horizontal' || AXIS === 'both') ? MEAS.WIDTH : CUR.width;
    var WANTH = (AXIS === 'vertical' || AXIS === 'both') ? MEAS.HEIGHT : CUR.height;
    if (FIT === 'refit') {
      var POL = (typeof EXTRACTPOLICIES === 'function') ? EXTRACTPOLICIES(ROUTE).EFFECTIVE : LAYOUTRULESmerge(BOARDID || ID);
      if (POL && POL.fit && POL.fit.allowShrink === false) { if (WANTW < CUR.width) WANTW = CUR.width; if (WANTH < CUR.height) WANTH = CUR.height; }
    }
    if (Math.abs(WANTW - CUR.width) <= 1 && Math.abs(WANTH - CUR.height) <= 1) return maybeRenegotiate({ APPLIED: true, ID: ID, BOARDID: BOARDID, FIT: FIT, AXIS: AXIS, ROUTE: ROUTE, COMMITTED: false, REASON: 'alreadyfits', MEASURED: MEAS });
    var PRIOR = BOARDGEOMETRYSTATE.getChild(ID);
    return SOLVECASCADE({ ID: ID, BOARDID: BOARDID, ROUTE: ROUTE, INTENT: 'fitresize', MODE: PRIOR ? PRIOR.mode : 'flow', X: PRIOR ? PRIOR.x : CUR.x, Y: PRIOR ? PRIOR.y : CUR.y, WIDTH: WANTW, HEIGHT: WANTH, SEEN: [], DEPTH: 0 }).then(function (RES) { RES.FIT = FIT; RES.AXIS = AXIS; RES.MEASURED = MEAS; return maybeRenegotiate(RES); });
  });
}

function renegotiatekidsrec(KIDS, BOARDID, SKIPIDS, DEPTH, INDEX, ACC) {
  if (!Array.isArray(KIDS) || INDEX >= KIDS.length) return Promise.resolve(ACC);
  var CID = String(KIDS[INDEX]);
  if (SKIPIDS.indexOf(CID) !== -1) return renegotiatekidsrec(KIDS, BOARDID, SKIPIDS, DEPTH, INDEX + 1, ACC);
  var CREC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(CID) : null;
  if (!CREC || CREC.FIT === 'fixed') return renegotiatekidsrec(KIDS, BOARDID, SKIPIDS, DEPTH, INDEX + 1, ACC.concat([{ ID: CID, SKIPPED: 'fixed' }]));
  return BOARDSOLVEFIT({ ID: CID, BOARDID: BOARDID, FIT: CREC.FIT, AXIS: CREC.FITAXIS || 'both', RENEGOTIATE: false, ROUTE: (typeof BUILDROUTE === 'function') ? BUILDROUTE(CID) : [CID, BOARDID] }).then(function (RES) {
    var NEXTACC = ACC.concat([{ ID: CID, APPLIED: RES.APPLIED === true, FIT: CREC.FIT }]);
    var SUB = (CREC.TYPE === 'BOARD' && DEPTH < 2) ? RENEGOTIATEBOARD(CID, SKIPIDS.concat([CID]), DEPTH + 1) : Promise.resolve([]);
    return SUB.then(function (SUBRES) { return renegotiatekidsrec(KIDS, BOARDID, SKIPIDS, DEPTH, INDEX + 1, NEXTACC.concat(SUBRES)); });
  });
}

function RENEGOTIATEBOARD(BOARDID, SKIPIDS, DEPTH) {
  if (DEPTH > 2 || !BOARDID) return Promise.resolve([]);
  var BREC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(String(BOARDID)) : null;
  if (!BREC || !Array.isArray(BREC.CHILDREN)) return Promise.resolve([]);
  return renegotiatekidsrec(BREC.CHILDREN, String(BOARDID), Array.isArray(SKIPIDS) ? SKIPIDS : [], DEPTH, 0, []).then(function (CHILDSTEPS) {
    if (BREC.FIT === 'fixed') return CHILDSTEPS;
    return BOARDSOLVEFIT({ ID: String(BOARDID), FIT: BREC.FIT, AXIS: BREC.FITAXIS || 'both', RENEGOTIATE: false, ROUTE: (typeof BUILDROUTE === 'function') ? BUILDROUTE(String(BOARDID)) : [String(BOARDID)] }).then(function (SELF) {
      return CHILDSTEPS.concat([{ ID: String(BOARDID), APPLIED: SELF.APPLIED === true, FIT: BREC.FIT, SELFBOARD: true }]);
    });
  });
}

function BOARDSOLVEINTENT(ARGS) {
  var INTENT = String(ARGS.INTENT || 'move').toLowerCase();
  if (INTENT === 'fit' || INTENT === 'fitmonitor') {
    var FITARGS = {}; Object.keys(ARGS).forEach(function (K) { FITARGS[K] = ARGS[K]; }); FITARGS.MONITORONLY = (INTENT === 'fitmonitor'); return BOARDSOLVEFIT(FITARGS);
  }
  return SOLVECASCADE(ARGS);
}

function BOARDSOLVECHILD(BOARDID, POLICY, INTENT) {
  var CLAMPED = boardClampCandidate(INTENT.ID, BOARDID, POLICY, INTENT);
  var SOLVED = { boardId: BOARDID, mode: CLAMPED.CAND.MODE, x: CLAMPED.CAND.X, y: CLAMPED.CAND.Y, width: CLAMPED.CAND.WIDTH, height: CLAMPED.CAND.HEIGHT, z: CLAMPED.CAND.Z || 0, policies: CLAMPED.POLICIES };
  BOARDGEOMETRYSTATE.setChild(String(INTENT.ID), SOLVED);
  var EL = (typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(String(INTENT.ID)) : null;
  var BOARDEL = (typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(String(BOARDID)) : null;
  if (EL) BOARDCOMMITGEOMETRY(EL, BOARDEL, SOLVED);
  return SOLVED;
}

function BOARDTRICKLEDOWN(BOARDID) {
  var TREE = (typeof ELEMENTBOARDTREE === 'function') ? ELEMENTBOARDTREE(BOARDID) : null;
  if (!TREE) return [];
  var APPLIED = [], POLICY = LAYOUTRULESmerge(BOARDID), BOX = BOARDMEASUREBOX(BOARDID);
  BOARDGEOMETRYSTATE.setBoard(BOARDID, { width: BOX.width, height: BOX.height });
  (TREE.CHILDREN || []).forEach(function (CID) {
    var GEOM = BOARDGEOMETRYSTATE.getChild(CID);
    if (GEOM && GEOM.boardId === BOARDID) APPLIED.push({ ID: CID, BOARDID: BOARDID, GEOM: BOARDSOLVECHILD(BOARDID, POLICY, { ID: CID, MODE: GEOM.mode, X: GEOM.mode === 'placed' ? GEOM.x : null, Y: GEOM.mode === 'placed' ? GEOM.y : null, WIDTH: GEOM.width, HEIGHT: GEOM.height, Z: GEOM.z }) });
  });
  (TREE.SUBBOARDS || []).forEach(function (SUB) { APPLIED = APPLIED.concat(BOARDTRICKLEDOWN(SUB.ID)); });
  return APPLIED;
}

function LAYOUTHANDLER_BOARDCHILDINTENT(ENV, ARGS) { return BOARDSOLVEINTENT(ARGS).then(function (RESULT) { return { RESPONSE: RESULT }; }); }
function LAYOUTHANDLER_BOARDQUERY(ENV, ARGS) {
  var ID = String(ARGS.ID), ROUTE = (typeof BUILDROUTE === 'function') ? BUILDROUTE(ID) : [ID];
  return { RESPONSE: { ID: ID, ROUTE: ROUTE, LAYOUT: BOARDLAYOUTSTATE.get(ID), GEOMETRY: { BOARD: BOARDGEOMETRYSTATE.getBoard(ID), CHILDREN: BOARDGEOMETRYSTATE.forBoard(ID) }, POLICY: (typeof EXTRACTPOLICIES === 'function') ? EXTRACTPOLICIES(ROUTE) : { EFFECTIVE: LAYOUTRULESmerge(ID) } } };
}
function BOARDLAYOUTPOSITIONOF(EL) {
  var INLINE = (EL.style && typeof EL.style.position === 'string') ? EL.style.position : '';
  if (INLINE !== '') return INLINE;
  if (typeof getComputedStyle === 'function') { try { return String(getComputedStyle(EL).position || ''); } catch (IGNORED) { } }
  return '';
}
function BOARDLAYOUTCARDSOF(PARENT, DRAWN) {
  var CARDS = [], HIDDEN = 0;
  Array.prototype.slice.call(PARENT.children || []).forEach(function (CHILD) {
    if (!CHILD || CHILD.nodeType !== 1 || !CHILD.id) return;
    var POS = BOARDLAYOUTPOSITIONOF(CHILD);
    if (POS === 'absolute' || POS === 'fixed') return;
    var GEOM = BOARDGEOMETRYSTATE.getChild(String(CHILD.id));
    if (GEOM && GEOM.mode === 'placed') return;
    if (DRAWN && DRAWN[String(CHILD.id)]) return;
    var INT = RELAYOUTINTRINSIC(CHILD, null), CENSUS = RELAYOUTCENSUS(CHILD);
    var IW = BOARDLAYOUTNUM(INT.W, 0), IH = BOARDLAYOUTNUM(INT.H, 0);
    if (IW <= 0 && IH <= 0) { HIDDEN += 1; return; }
    var GUESS = Math.max(200, Math.min(480, (BOARDLAYOUTNUM(CENSUS.BUTTONS, 0) >= 1) ? 260 : IW));
    CARDS.push({ ID: String(CHILD.id), INTRINSICW: IW, INTRINSICH: IH, MINWIDTH: GUESS, TEXT: BOARDLAYOUTNUM(CENSUS.TEXT, 0), BUTTONS: BOARDLAYOUTNUM(CENSUS.BUTTONS, 0), IMAGES: BOARDLAYOUTNUM(CENSUS.IMAGES, 0), SCROLL: BOARDLAYOUTNUM(CENSUS.SCROLLBOXES, 0) });
  });
  return { CARDS: CARDS, HIDDEN: HIDDEN };
}
function BOARDLAYOUTGRID(EL, WINNER, GAP, EDGE) {
  function MAYBE(PROP, VALUE, WRITE) { if (!EL.id || LAYOUTSIGNALCLAIM('arrange', EL.id, PROP, VALUE, 0).MINE === true) WRITE(); }
  var COLS = (WINNER.NAME === 'stack') ? 1 : Math.max(1, Math.round(BOARDLAYOUTNUM(WINNER.COLS, 2)));
  var TEMPLATE = (WINNER.NAME === 'stack') ? 'minmax(0, 1fr)'
    : (WINNER.NAME === 'sidebar'
      ? ((EDGE === 'last') ? String(Math.max(120, Math.round(BOARDLAYOUTNUM(WINNER.NARROW, 200)))) + 'px minmax(0, 1fr)' : 'minmax(0, 1fr) ' + String(Math.max(120, Math.round(BOARDLAYOUTNUM(WINNER.NARROW, 200)))) + 'px')
      : Array.apply(null, new Array(COLS)).map(function () { return 'minmax(0, 1fr)'; }).join(' '));
  MAYBE('display', 'grid', function () { EL.style.display = 'grid'; });
  MAYBE('gap', GAP, function () { EL.style.gap = String(GAP) + 'px'; });
  MAYBE('grid-template-columns', TEMPLATE, function () { EL.style.gridTemplateColumns = TEMPLATE; });
  if (EL.id) BOARDLAYOUTSTATE.set(EL.id, { BOARDID: EL.id, MODE: 'grid', SHAPE: WINNER.NAME, COLS: COLS, GAP: GAP, NARROW: WINNER.NARROW || null, EDGE: EDGE || 'first', CHILDRULES: (BOARDLAYOUTSTATE.get(EL.id) || {}).CHILDRULES || {} });
}
function RENDERHANDLER_BOARDLAYOUTARRANGE(ENV, ARGS, EL) {
  return sendandawait('OBJECTACTOR', 'OBELIST', {}, 2000, 'RESPONSE').then(function (CARDREPLY) {
    var DRAWNSET = {}; ((CARDREPLY && CARDREPLY.CARDS) || []).forEach(function (C) { if (C && C.ID) DRAWNSET[String(C.ID)] = C; });
    return RENDERHANDLER_BOARDLAYOUTARRACED(ARGS, EL, DRAWNSET);
  });
}
function RENDERHANDLER_BOARDLAYOUTARRACED(ARGS, EL, DRAWNSET) {
  var CTX = RELAYOUTCONTEXT(document.body || null), ARRU = LAYOUTRULESfor(EL, 'arrange'), COLLECTED = BOARDLAYOUTCARDSOF(EL, DRAWNSET);
  var GAP = (typeof ARGS.GAP === 'number' && isFinite(ARGS.GAP) && ARGS.GAP >= 0) ? ARGS.GAP : ((CTX.SPACING && typeof CTX.SPACING.gap === 'number') ? CTX.SPACING.gap : ARRU.gap);
  if (COLLECTED.CARDS.length === 0) return { RESPONSE: { APPLIED: false, SKIPPED: 'no flow children to arrange: ' + String(ARGS.ID), HIDDEN: COLLECTED.HIDDEN } };
  var CLIENT = BOARDLAYOUTNUM(EL.clientWidth, 0), RECT = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : null;
  var MINW = COLLECTED.CARDS.reduce(function (B, C) { return Math.max(B, C.MINWIDTH); }, 0);
  var MAXW = COLLECTED.CARDS.reduce(function (B, C) { return Math.max(B, C.INTRINSICW); }, 0);
  var MEASURE = { W: CLIENT, H: BOARDLAYOUTNUM(EL.clientHeight, 0), PT: RECT ? BOARDLAYOUTNUM(RECT.top, 0) : 0, PB: BOARDLAYOUTNUM((CTX.ROOTBOTTOM !== undefined) ? CTX.ROOTBOTTOM : (RECT ? RECT.bottom : 0), 0), VW: BOARDLAYOUTNUM((ARGS.VIEWPORT && ARGS.VIEWPORT.VIEWPORTWIDTH) || CTX.VIEWPORTWIDTH, 0), VH: BOARDLAYOUTNUM((ARGS.VIEWPORT && ARGS.VIEWPORT.VIEWPORTHEIGHT) || CTX.VIEWPORTHEIGHT, 0), N: COLLECTED.CARDS.length, MEASURED: true, SP: GAP, MINW: MINW, MAXW: MAXW };
  var DECISION = optimizerapply('boardorganizer', MEASURE, { cards: COLLECTED.CARDS, latch: ARGS.LATCH || {}, memory: ARGS.MEMORY || null, width: CLIENT, gap: GAP, rules: ARRU }, null);
  if (!DECISION.WINNER) return { RESPONSE: { APPLIED: false, SKIPPED: 'no feasible arrangement: ' + String(ARGS.ID), SIGNATURE: DECISION.SIGNATURE, MEMORY: { WIDTH: DECISION.CLASSES.WIDTHMEMORY, HEIGHT: DECISION.CLASSES.HEIGHTMEMORY, POSITION: DECISION.CLASSES.POSITIONMEMORY }, OPTIONS: DECISION.OPTIONS.map(function (E) { return { name: E.NAME, feasible: false, reason: E.REASON }; }) } };
  BOARDLAYOUTGRID(EL, DECISION.WINNER, DECISION.GAP, (DECISION.CONTENT && DECISION.CONTENT.EDGE) || 'first');
  BOARDTRICKLEDOWN(String(ARGS.ID));
  if (typeof LAYOUTTABLERECORD === 'function') LAYOUTTABLERECORD(EL, { KIND: 'boardlayout', PROPS: { display: EL.style.display, gap: EL.style.gap, gridTemplateColumns: EL.style.gridTemplateColumns } });
  return { RESPONSE: { APPLIED: true, ARRANGED: true, TARGETID: String(ARGS.ID), SHAPE: DECISION.WINNER.NAME, COLUMNS: DECISION.WINNER.COLS, COLW: DECISION.WINNER.COLW, NARROW: DECISION.WINNER.NARROW, GAP: DECISION.GAP, CARDS: COLLECTED.CARDS.length, HIDDEN: COLLECTED.HIDDEN, KIND: DECISION.CONTENT.KIND, REVISION: DECISION.REVISION, SIGNATURE: DECISION.SIGNATURE, MEMORY: { WIDTH: DECISION.CLASSES.WIDTHMEMORY, HEIGHT: DECISION.CLASSES.HEIGHTMEMORY, POSITION: DECISION.CLASSES.POSITIONMEMORY }, OPTIONS: DECISION.OPTIONS.map(function (E) { return { name: E.NAME, score: E.SCORE, rank: E.RANK, feasible: E.FEASIBLE === true, reason: E.REASON }; }) } };
}
function RENDERHANDLER_BOARDLAYOUT(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return { RESPONSE: { APPLIED: false, SKIPPED: 'element not found: ' + ARGS.ID } };
  if (ARGS.ARRANGE === true || ARGS.ARRANGE === 1 || ARGS.ARRANGE === 'true') return RENDERHANDLER_BOARDLAYOUTARRANGE(ENV, ARGS, EL);
  var SC = getstylizercore();
  if (!SC || typeof SC.computecardmaxwidth !== 'function') return { RESPONSE: { ERROR: 'stylizercore.computecardmaxwidth unavailable' } };
  var VIEWPORT = ARGS.VIEWPORT || {};
  var VW = (typeof VIEWPORT.VIEWPORTWIDTH === 'number' && VIEWPORT.VIEWPORTWIDTH > 0) ? VIEWPORT.VIEWPORTWIDTH : SUDETECTVIEWPORTWIDTH();
  if (VW === null) return { RESPONSE: { SKIPPED: 'viewport-undetectable' } };
  var VH = (typeof VIEWPORT.VIEWPORTHEIGHT === 'number' && VIEWPORT.VIEWPORTHEIGHT > 0) ? VIEWPORT.VIEWPORTHEIGHT : SUDETECTVIEWPORTHEIGHT();
  var STACK = ARGS.STACK === 'row' ? 'row' : 'column', ROLE = STACK === 'row' ? 'app-shell' : 'reading-column';
  var SUBJECT = layoutdeclaredrect(ARGS, ARGS.ID, VW, VH, ROLE, SC, 0);
  var NORMALISED = layoutrules({ minwidth: 0, maxwidth: VW, minheight: 0, maxheight: (VH === null) ? Infinity : Math.max(VH, SUBJECT.HEIGHT), bounds: { left: 0, top: 0, right: VW, bottom: (VH === null) ? Infinity : VH }, overlap: 'allow', gap: 0, others: [], obligations: [] });
  var PLACED = optimizerapply('layoutrectify', SUBJECT, { normalised: NORMALISED }, null);
  var HEIGHT = (SUBJECT.WANTEDHEIGHT === null) ? null : PLACED.HEIGHT;
  var OWNERID = (typeof ELEMENTOWNERBOARD === 'function') ? ELEMENTOWNERBOARD(String(ARGS.ID)) : null;
  var BOARDEL = OWNERID && typeof document !== 'undefined' ? document.getElementById(OWNERID) : (EL.parentElement || null);
  BOARDCOMMITGEOMETRY(EL, BOARDEL, { mode: 'placed', x: PLACED.LEFT, y: PLACED.TOP, width: PLACED.WIDTH, height: HEIGHT, z: PLACED.Z });
  BOARDGEOMETRYSTATE.setBoard(String(ARGS.ID), { width: PLACED.WIDTH, height: HEIGHT || 0 });
  BOARDTRICKLEDOWN(String(ARGS.ID));
  return { RESPONSE: { APPLIED: true, MAXWIDTH: PLACED.WIDTH, SHAPE: STACK, ROLE: ROLE, HEIGHT: HEIGHT, RECT: { ID: PLACED.ID, X: PLACED.LEFT, Y: PLACED.TOP, WIDTH: PLACED.WIDTH, HEIGHT: (HEIGHT === null) ? 0 : HEIGHT, Z: PLACED.Z } } };
}
function REGISTERLAYOUTCHECK(TYPE, FN) { REGISTERACTORMESSAGE('LAYOUTACTOR', TYPE, FN); }

var LAYOUTRECTIFYTYPE;
var LAYOUTRULEDEFAULTS = Object.freeze({ minwidth: 0, minheight: 0, maxwidth: Infinity, maxheight: Infinity, bounds: Object.freeze({ left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity }), overlap: 'ban', overlapallow: Object.freeze([]), gap: 0, others: Object.freeze([]), obligations: Object.freeze([]), axis: 'x-first' });
var LAYOUTRELATIONS = Object.freeze(['left-of', 'right-of', 'above', 'below', 'next-to', 'behind', 'front-of']);
var LAYOUTRECTKEYS = Object.freeze({ left: Object.freeze(['LEFT', 'left', 'X', 'x']), top: Object.freeze(['TOP', 'top', 'Y', 'y']), width: Object.freeze(['WIDTH', 'width']), height: Object.freeze(['HEIGHT', 'height']), z: Object.freeze(['Z', 'z']) });
function layoutrectfail(code, detail) { var err = new Error('[LAYOUT] ' + code + ': ' + detail); err.diagnostic = { KIND: 'layout-' + code.toLowerCase(), CODE: code, DETAIL: detail }; return err; }
function layoutisnumber(value) { return typeof value === 'number' && !isNaN(value); }
function layoutclamp(value, low, high) { return value < low ? low : (value > high ? high : value); }
function layoutpick(source, label, field, required) {
  var keys = LAYOUTRECTKEYS[field], present = keys.filter(function (k) { return Object.prototype.hasOwnProperty.call(source, k); });
  if (present.length === 0) { if (required === true) throw layoutrectfail('RECT_INVALID', label + ' carries none of ' + keys.join(', ')); return null; }
  var first = source[present[0]];
  if (!layoutisnumber(first)) throw layoutrectfail('RECT_INVALID', label + '.' + present[0] + ' is not a number');
  present.forEach(function (k) { if (!layoutisnumber(source[k])) throw layoutrectfail('RECT_INVALID', label + '.' + k + ' is not a number'); if (source[k] !== first) throw layoutrectfail('RECT_INCONSISTENT', label + '.' + k + ' disagrees with ' + present[0]); });
  return { keys: present, value: first };
}
function layoutderivedcheck(source, label, g) {
  [['RIGHT', g.left + g.width], ['right', g.left + g.width], ['BOTTOM', g.top + g.height], ['bottom', g.top + g.height]].forEach(function (p) {
    if (!Object.prototype.hasOwnProperty.call(source, p[0])) return;
    if (!layoutisnumber(source[p[0]])) throw layoutrectfail('RECT_INVALID', label + '.' + p[0] + ' is not a number');
    if (source[p[0]] !== p[1]) throw layoutrectfail('RECT_INCONSISTENT', label + '.' + p[0] + ' is not ' + p[1]);
  });
}
function layoutrectread(source, label) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) throw layoutrectfail('RECT_INVALID', label + ' is not an object');
  var l = layoutpick(source, label, 'left', true), t = layoutpick(source, label, 'top', true), w = layoutpick(source, label, 'width', true), h = layoutpick(source, label, 'height', true), z = layoutpick(source, label, 'z', false);
  var g = { left: l.value, top: t.value, width: w.value, height: h.value, id: source.ID !== undefined ? source.ID : (source.id !== undefined ? source.id : null), z: z === null ? 0 : z.value, fields: { left: l.keys, top: t.keys, width: w.keys, height: h.keys, z: z === null ? [] : z.keys } };
  layoutderivedcheck(source, label, g); return g;
}
function layoutrectwrite(source, g) {
  var out = {}; Object.keys(source).forEach(function (k) { out[k] = source[k]; });
  ['left', 'top', 'width', 'height', 'z'].forEach(function (f) { g.fields[f].forEach(function (k) { out[k] = g[f]; }); });
  if (Object.prototype.hasOwnProperty.call(source, 'RIGHT')) out.RIGHT = g.left + g.width;
  if (Object.prototype.hasOwnProperty.call(source, 'right')) out.right = g.left + g.width;
  if (Object.prototype.hasOwnProperty.call(source, 'BOTTOM')) out.BOTTOM = g.top + g.height;
  if (Object.prototype.hasOwnProperty.call(source, 'bottom')) out.bottom = g.top + g.height;
  return out;
}
function layoutobligation(ob, index, others) {
  var label = 'obligations[' + index + ']';
  if (!ob || typeof ob !== 'object' || Array.isArray(ob)) throw layoutrectfail('OBLIGATION_INVALID', label + ' is not an object');
  var rel = ob.relation;
  if (LAYOUTRELATIONS.indexOf(rel) === -1) throw layoutrectfail('OBLIGATION_INVALID', label + '.relation invalid');
  if (rel === 'next-to') rel = 'right-of';
  var rect = (typeof ob.target === 'string') ? (others.filter(function (c) { return c.id === ob.target; })[0] || null) : layoutrectread(ob.target, label + '.target');
  if (rect === null) throw layoutrectfail('TARGET_UNRESOLVED', label + '.target unresolved');
  return { relation: rel, target: rect, gap: ob.gap !== undefined ? ob.gap : null };
}
function layoutrules(rules) {
  var given = rules || {}, out = {};
  Object.keys(LAYOUTRULEDEFAULTS).forEach(function (k) { out[k] = given[k] !== undefined ? given[k] : LAYOUTRULEDEFAULTS[k]; });
  var b = out.bounds || {};
  out.bounds = { left: b.left !== undefined ? b.left : -Infinity, top: b.top !== undefined ? b.top : -Infinity, right: b.right !== undefined ? b.right : Infinity, bottom: b.bottom !== undefined ? b.bottom : Infinity };
  out.others = (Array.isArray(out.others) ? out.others : []).map(function (r, i) { return layoutrectread(r, 'others[' + i + ']'); });
  out.overlapallow = Array.isArray(out.overlapallow) ? out.overlapallow : [];
  out.obligations = (Array.isArray(out.obligations) ? out.obligations : []).map(function (o, i) { return layoutobligation(o, i, out.others); });
  return out;
}
function layoutintersects(a, b) { return a.left < b.left + b.width && a.left + a.width > b.left && a.top < b.top + b.height && a.top + a.height > b.top; }
function layoutrelationholds(g, o, rules) {
  var t = o.target, gap = o.gap !== null ? o.gap : rules.gap;
  if (o.relation === 'right-of') return g.left >= t.left + t.width + gap;
  if (o.relation === 'left-of') return g.left + g.width <= t.left - gap;
  if (o.relation === 'below') return g.top >= t.top + t.height + gap;
  if (o.relation === 'above') return g.top + g.height <= t.top - gap;
  return o.relation === 'behind' ? g.z < t.z : g.z > t.z;
}
function layoutviolationsof(source, rules) {
  var g = layoutrectread(source, 'object'), v = [];
  if (g.width < rules.minwidth) v.push({ rule: 'minwidth', detail: g.width + ' < ' + rules.minwidth });
  if (g.width > rules.maxwidth) v.push({ rule: 'maxwidth', detail: g.width + ' > ' + rules.maxwidth });
  if (g.height < rules.minheight) v.push({ rule: 'minheight', detail: g.height + ' < ' + rules.minheight });
  if (g.height > rules.maxheight) v.push({ rule: 'maxheight', detail: g.height + ' > ' + rules.maxheight });
  if (g.left < rules.bounds.left) v.push({ rule: 'bounds', detail: 'left' });
  if (g.top < rules.bounds.top) v.push({ rule: 'bounds', detail: 'top' });
  if (g.left + g.width > rules.bounds.right) v.push({ rule: 'bounds', detail: 'right' });
  if (g.top + g.height > rules.bounds.bottom) v.push({ rule: 'bounds', detail: 'bottom' });
  if (rules.overlap === 'ban') rules.others.forEach(function (o) { if (o.id !== g.id && rules.overlapallow.indexOf(o.id) === -1 && layoutintersects(g, o)) v.push({ rule: 'overlap', detail: String(o.id) }); });
  rules.obligations.forEach(function (o) { if (!layoutrelationholds(g, o, rules)) v.push({ rule: o.relation, detail: String(o.target.id) }); });
  return v;
}
function layoutmoves(g, o, gap) {
  return [{ left: o.left + o.width + gap, top: g.top, axis: 'x', distance: (o.left + o.width + gap) - g.left }, { left: o.left - gap - g.width, top: g.top, axis: 'x', distance: g.left - (o.left - gap - g.width) }, { left: g.left, top: o.top + o.height + gap, axis: 'y', distance: (o.top + o.height + gap) - g.top }, { left: g.left, top: o.top - gap - g.height, axis: 'y', distance: g.top - (o.top - gap - g.height) }];
}
function layoutbestmove(moves, axis, bounds, g) {
  var inside = moves.filter(function (m) { return m.left >= bounds.left && m.top >= bounds.top && m.left + g.width <= bounds.right && m.top + g.height <= bounds.bottom; });
  var pool = inside.length > 0 ? inside : moves, pref = axis.charAt(0);
  return pool.reduce(function (best, m) { return (m.distance < best.distance || (m.distance === best.distance && m.axis === pref && best.axis !== pref)) ? m : best; }, pool[0]);
}
function layoutpassonce(source, rules) {
  var g = layoutrectread(source, 'object');
  g.width = Math.min(layoutclamp(g.width, rules.minwidth, rules.maxwidth), rules.bounds.right - rules.bounds.left);
  g.height = Math.min(layoutclamp(g.height, rules.minheight, rules.maxheight), rules.bounds.bottom - rules.bounds.top);
  g.left = layoutclamp(g.left, rules.bounds.left, rules.bounds.right - g.width);
  g.top = layoutclamp(g.top, rules.bounds.top, rules.bounds.bottom - g.height);
  if (rules.overlap === 'ban') rules.others.forEach(function (o) { if (o.id !== g.id && rules.overlapallow.indexOf(o.id) === -1 && layoutintersects(g, o)) { var m = layoutbestmove(layoutmoves(g, o, rules.gap), rules.axis, rules.bounds, g); g.left = m.left; g.top = m.top; } });
  rules.obligations.forEach(function (o) {
    var t = o.target, gap = o.gap !== null ? o.gap : rules.gap;
    if (o.relation === 'right-of') g.left = t.left + t.width + gap;
    else if (o.relation === 'left-of') g.left = t.left - gap - g.width;
    else if (o.relation === 'below') g.top = t.top + t.height + gap;
    else if (o.relation === 'above') g.top = t.top - gap - g.height;
    else if (o.relation === 'behind') { g.z = t.z - 1; if (g.fields.z.length === 0) g.fields.z = ['Z']; }
    else { g.z = t.z + 1; if (g.fields.z.length === 0) g.fields.z = ['Z']; }
  });
  g.left = layoutclamp(g.left, rules.bounds.left, rules.bounds.right - g.width);
  g.top = layoutclamp(g.top, rules.bounds.top, rules.bounds.bottom - g.height);
  return layoutrectwrite(source, g);
}
function layoutrectsame(a, b) { var l = layoutrectread(a, 'object'), r = layoutrectread(b, 'object'); return l.left === r.left && l.top === r.top && l.width === r.width && l.height === r.height && l.z === r.z; }
function LAYOUTRECORDSOFCENSUS(CENSUS) { return ((CENSUS && CENSUS.RELATIONS) || []).reduce(function (OUT, E) { return (E && E.RECORD && E.RECORD.ID != null) ? OUT.concat([E.RECORD]) : OUT; }, []); }
function LAYOUTRESOLVEIDS(V, R) { if (typeof V !== 'string' || V.length === 0) return V; if (!Object.prototype.hasOwnProperty.call(R, V)) throw layoutrectfail('TARGET_UNRESOLVED', V); return R[V]; }
function LAYOUTRESOLVERULES(RULES, R) {
  var OUT = {}; Object.keys(RULES || {}).forEach(function (K) { OUT[K] = RULES[K]; });
  if (Array.isArray(OUT.others)) OUT.others = OUT.others.map(function (E) { return LAYOUTRESOLVEIDS(E, R); });
  if (typeof OUT.bounds === 'string' && OUT.bounds.length > 0) { var B = LAYOUTRESOLVEIDS(OUT.bounds, R); OUT.bounds = { left: B.LEFT, top: B.TOP, right: B.RIGHT, bottom: B.BOTTOM }; }
  if (Array.isArray(OUT.obligations)) OUT.obligations = OUT.obligations.map(function (O) { var C = {}; Object.keys(O || {}).forEach(function (K) { C[K] = O[K]; }); if (typeof C.target === 'string') C.target = LAYOUTRESOLVEIDS(C.target, R); return C; });
  return OUT;
}
function RENDERHANDLER_LAYOUTRECTIFY(ENV, ARGS) {
  var RULES = ARGS.RULES || {}, SUBJECT = (ARGS.VALUE && typeof ARGS.VALUE === 'object') ? ARGS.VALUE : (ARGS.CENSUS && ARGS.CENSUS.CONTENT);
  if (!SUBJECT) return { RESPONSE: { ERROR: 'layoutrectify requires a CENSUS or a VALUE object' } };
  var RESOLVED = {}; LAYOUTRECORDSOFCENSUS(ARGS.CENSUS).forEach(function (REC) { RESOLVED[String(REC.ID)] = REC; });
  var NORM = null; try { NORM = layoutrules(LAYOUTRESOLVERULES(RULES, RESOLVED)); } catch (ERR) { return { RESPONSE: { ERROR: ERR.message, DIAGNOSTIC: ERR.diagnostic || null } }; }
  var V = optimizercheck('layoutrectify', SUBJECT, { normalised: NORM }, null), OBJ = SUBJECT, APPLIED = 0;
  if (V.length > 0) { OBJ = optimizerapply('layoutrectify', SUBJECT, { normalised: NORM }, null); APPLIED = layoutrectsame(SUBJECT, OBJ) ? 0 : 1; }
  var REM = optimizercheck('layoutrectify', OBJ, { normalised: NORM }, null);
  return { RESPONSE: { RECTIFIEDID: SUBJECT.ID !== undefined ? SUBJECT.ID : null, OBJECT: OBJ, VIOLATIONS: REM, APPLIED: APPLIED, CONFORMING: REM.length === 0, PASS: typeof ARGS.PASS === 'number' ? ARGS.PASS : 0 } };
}

function LEGIBILITYNUMBER(value, fallback) { var parsed = parseFloat(value); return isFinite(parsed) ? parsed : fallback; }
function LEGIBILITYPX(value, reference, sc) { if (typeof value !== 'string' || value.length === 0) return 0; if (sc && typeof sc.parselength === 'function') { var r = sc.parselength(value, reference === undefined ? 16 : reference); if (isFinite(r)) return r; } return LEGIBILITYNUMBER(value, 0); }
function LEGIBILITYELEMENTS(root) { return root ? [root].concat(Array.prototype.slice.call(root.getElementsByTagName ? root.getElementsByTagName('*') : [])) : []; }
function LEGIBILITYHASTEXT(EL) { return !!(EL && typeof EL.textContent === 'string' && EL.textContent.trim().length > 0); }
function LEGIBILITYSTYLEOF(EL, prop) { if (!EL) return ''; if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && EL.nodeType === 1) { try { var c = window.getComputedStyle(EL); if (c && c[prop]) return c[prop]; } catch (e) { } } return EL.style ? (EL.style[prop] || '') : ''; }
function LEGIBILITYPATH(root, EL) {
  function climb(node, acc) {
    if (node === root) return acc;
    if (!node || !node.parentNode) return null;
    var elems = Array.prototype.slice.call(node.parentNode.childNodes || []).filter(function (c) { return c.nodeType === 1; });
    var idx = elems.indexOf(node);
    return idx === -1 ? null : climb(node.parentNode, [idx].concat(acc));
  }
  return climb(EL, []);
}
function LEGIBILITYAT(root, path) {
  if (!Array.isArray(path)) return null;
  return path.reduce(function (node, wanted) {
    if (!node) return null;
    var elems = Array.prototype.slice.call(node.childNodes || []).filter(function (c) { return c.nodeType === 1; });
    return elems[wanted] || null;
  }, root);
}
function LEGIBILITYELEMENTID(EL) { var t = EL && EL.tagName ? EL.tagName.toLowerCase() : 'unknown'; return EL && EL.id ? t + '#' + EL.id : t; }
function LEGIBILITYTOKENHAS(EL, name, token) { var v = EL && typeof EL.getAttribute === 'function' ? EL.getAttribute(name) : null; return typeof v === 'string' && (' ' + v + ' ').indexOf(' ' + token + ' ') !== -1; }
function LEGIBILITYFONTSIZE(EL, sc) { return LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'fontSize'), 16, sc); }
function LEGIBILITYFONTWEIGHT(EL) { return LEGIBILITYNUMBER(LEGIBILITYSTYLEOF(EL, 'fontWeight'), 400); }
function LEGIBILITYISLARGE(EL, sc) { var s = LEGIBILITYFONTSIZE(EL, sc), w = LEGIBILITYFONTWEIGHT(EL); return s >= 24 || (s >= 18.67 && w >= 700); }
function LEGIBILITYBACKGROUND(EL, sc) { return SUGETEFFECTIVEBACKGROUND(EL, sc); }
function LEGIBILITYHEX(value, sc) { return SUGETRGBHEX(value, sc); }
function LEGIBILITYRATIO(fg, bg, sc) { var core = colorcoreof(sc), contrast = (sc && sc.color && sc.color.contrast) || (typeof colorcontrast !== 'undefined' ? colorcontrast : null); return (!core || !contrast || !fg || !bg) ? null : contrast.contrastratio(LEGIBILITYHEX(fg, sc), LEGIBILITYHEX(bg, sc), core); }
function LEGIBILITYEXEMPT(EL, row) { return !!(row && row.EXEMPT && row.EXEMPT.some(function (T) { return (T === 'incidental' && (LEGIBILITYSTYLEOF(EL, 'opacity') === '0' || LEGIBILITYSTYLEOF(EL, 'visibility') === 'hidden')) || (T === 'logotype' && LEGIBILITYTOKENHAS(EL, 'class', 'logo')) || (T === 'ua-determined' && LEGIBILITYTOKENHAS(EL, 'role', 'none')) || T === 'initial' || (T === 'essential' && LEGIBILITYTOKENHAS(EL, 'class', 'essential')); })); }
function LEGIBILITYFINDING(row, EL, measured) { return { ROW: row.ROW, SC: row.SC, STATUS: row.STATUS, SCOPE: row.SCOPE, ELEMENT: LEGIBILITYELEMENTID(EL), PATH: null, REF: EL, MEASURED: measured, THRESHOLD: row.THRESHOLD, FIX: row.FIX, EXEMPTED: false }; }
function LEGIBILITYBINDREPORT(root, findings) {
  return findings.reduce(function (ACC, f) {
    f.PATH = LEGIBILITYPATH(root, f.REF);
    var kind = (f.STATUS === 'PROXY' || f.MEASURED === null) ? 'UNMEASURABLE' : (f.FIX === null ? 'BLOCKER' : 'VIOLATION');
    f.KIND = kind; delete f.REF;
    if (kind === 'VIOLATION' || kind === 'BLOCKER') ACC.VIOLATIONS.push(f); else ACC.UNMEASURED.push(f);
    return ACC;
  }, { VIOLATIONS: [], UNMEASURED: [] });
}
function SUCHECKTEXTCONTRAST(root, rows, sc) {
  var out = [], els = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) { if (row.METRIC !== 'wcag2-ratio') return; els.forEach(function (EL) { if (!LEGIBILITYHASTEXT(EL) || LEGIBILITYEXEMPT(EL, row)) return; var lg = LEGIBILITYISLARGE(EL, sc); if ((row.ROW === 'L01' && lg) || (row.ROW === 'L02' && !lg)) return; var th = row.ROW === 'L03' ? (lg ? 4.5 : 7.0) : row.THRESHOLD; var r = LEGIBILITYRATIO(LEGIBILITYSTYLEOF(EL, 'color'), LEGIBILITYBACKGROUND(EL, sc), sc); if (r !== null && r < th) out.push(LEGIBILITYFINDING(row, EL, r)); }); });
  return out;
}
function SUCHECKNONTEXTCONTRAST(root, rows, sc) {
  var out = [], els = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) { if (row.METRIC !== 'wcag2-ratio-nontext') return; els.forEach(function (EL) { if (!EL.tagName || LEGIBILITYEXEMPT(EL, row)) return; var t = EL.tagName.toLowerCase(); if (['button', 'input', 'select', 'textarea', 'a'].indexOf(t) === -1 && !LEGIBILITYTOKENHAS(EL, 'role', 'button')) return; var b = LEGIBILITYSTYLEOF(EL, 'borderTopColor'); if (!b) return; var r = LEGIBILITYRATIO(b, LEGIBILITYBACKGROUND(EL, sc), sc); if (r !== null && r < row.THRESHOLD) out.push(LEGIBILITYFINDING(row, EL, r)); }); });
  return out;
}
function LCPARAGRAPHGAP(EL) { var n = EL ? EL.nextElementSibling : null; return (!n || (n.style && n.style.display === 'none') || !LCLAYERSAME(EL, n)) ? 0 : Math.max(0, LCGAPPIX(EL, n)); }
function SUCHECKTEXTSPACING(root, rows, sc) {
  var out = [], els = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) { if (row.METRIC !== 'spacing') return; els.forEach(function (EL) { if (!LEGIBILITYHASTEXT(EL) || LEGIBILITYEXEMPT(EL, row)) return; var size = LEGIBILITYFONTSIZE(EL, sc); if (size <= 0) return; if (row.ROW === 'L07' && size < row.THRESHOLD) out.push(LEGIBILITYFINDING(row, EL, size)); else if ((row.ROW === 'L08' || row.ROW === 'L09')) { var ratio = row.ROW === 'L08' ? LEGIBILITYNUMBER(LEGIBILITYSTYLEOF(EL, 'lineHeight'), 0) / size : LCPARAGRAPHGAP(EL) / size; if (ratio > 0 && ratio < row.THRESHOLD) out.push(LEGIBILITYFINDING(row, EL, ratio)); } else if (row.ROW === 'L10' || row.ROW === 'L11') { var raw = LEGIBILITYSTYLEOF(EL, row.ROW === 'L10' ? 'letterSpacing' : 'wordSpacing'); if (raw && raw !== 'normal') { var em = LEGIBILITYPX(raw, size, sc) / size; if (em > 0 && em < row.THRESHOLD) out.push(LEGIBILITYFINDING(row, EL, em)); } } else if (row.ROW === 'L12') { var longest = (EL.textContent || '').split('\n').reduce(function (b, l) { return Math.max(b, l.length); }, 0); if (longest > row.THRESHOLD) out.push(LEGIBILITYFINDING(row, EL, longest)); } else if (row.ROW === 'L13' && LEGIBILITYSTYLEOF(EL, 'textAlign') === 'justify') out.push(LEGIBILITYFINDING(row, EL, 1)); }); });
  return out;
}
function LEGIBILITYEFFECTIVESIZE(EL, sc) { return { width: Math.max(LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'width'), 16, sc), LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'minWidth'), 16, sc)), height: Math.max(LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'height'), 16, sc), LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'minHeight'), 16, sc)) }; }
function LEGIBILITYINLINE(EL) { var pt = EL && EL.parentNode && EL.parentNode.tagName ? EL.parentNode.tagName.toLowerCase() : ''; return ['p', 'li', 'span', 'td', 'label'].indexOf(pt) !== -1; }
function SUCHECKTARGETSIZE(root, rows, sc) {
  var out = [], els = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) { if (row.METRIC !== 'target') return; els.forEach(function (EL) { if (!EL.tagName || LEGIBILITYEXEMPT(EL, row)) return; var t = EL.tagName.toLowerCase(); if (['button', 'select', 'textarea', 'input'].indexOf(t) === -1 && !(t === 'a' && EL.getAttribute && EL.getAttribute('href') !== null) && !LEGIBILITYTOKENHAS(EL, 'role', 'button')) return; if (LEGIBILITYINLINE(EL) && row.EXEMPT.indexOf('inline') !== -1) return; var sz = LEGIBILITYEFFECTIVESIZE(EL, sc); if (sz.width < row.THRESHOLD || sz.height < row.THRESHOLD) out.push(LEGIBILITYFINDING(row, EL, Math.min(sz.width, sz.height))); }); });
  return out;
}
function SUCHECKFOCUS(root, rows, sc) {
  var out = [], els = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) { if (row.METRIC !== 'focus') return; els.forEach(function (EL) { if (!EL.tagName || LEGIBILITYEXEMPT(EL, row)) return; var t = EL.tagName.toLowerCase(); if (['button', 'input', 'select', 'textarea'].indexOf(t) === -1 && !(t === 'a' && EL.getAttribute && EL.getAttribute('href') !== null) && !(EL.getAttribute && EL.getAttribute('tabindex') !== null)) return; var o = LEGIBILITYSTYLEOF(EL, 'outline'); if (row.ROW === 'L21' && (!o || o === 'none' || o === '0px')) out.push(LEGIBILITYFINDING(row, EL, 0)); else if (row.ROW === 'L32') { var r = LEGIBILITYRATIO(LEGIBILITYSTYLEOF(EL, 'outlineColor'), LEGIBILITYBACKGROUND(EL, sc), sc); if (r !== null && r < row.THRESHOLD) out.push(LEGIBILITYFINDING(row, EL, r)); } }); });
  return out;
}
function SUCHECKSTRUCTURE(root, rows, sc) {
  var out = [], doc = (typeof document !== 'undefined') ? document : null;
  rows.forEach(function (row) {
    if (row.METRIC !== 'structure') return;
    if (row.ROW === 'L16') LCCHECKSPACINGDOC(root, row.THRESHOLD, sc).forEach(function (v) { out.push(LEGIBILITYFINDING(row, v.elementa || root, v.gap)); });
    else if (row.ROW === 'L17') LCCHECKOVERLAPDOC(root).forEach(function (v) { out.push(LEGIBILITYFINDING(row, v.elementbref || root, 1)); });
    else if (row.ROW === 'L18') LCCHECKCONTROLLEDOVERLAYDOC(root).forEach(function (v) { out.push(LEGIBILITYFINDING(row, v.elementref || root, 1)); });
    else if (row.ROW === 'L15') LCCHECKOVERFLOWDOC(root, null, null, sc).forEach(function (v) { out.push(LEGIBILITYFINDING(row, (v && v.elementref) || v, 1)); });
    else if (row.ROW === 'L14') { var w = (doc && doc.documentElement) ? doc.documentElement.clientWidth : 0; if (w > 0 && w < row.THRESHOLD) out.push(LEGIBILITYFINDING(row, root, w)); }
    else if (row.ROW === 'L06') LEGIBILITYELEMENTS(root).forEach(function (EL) { if (EL.tagName && EL.tagName.toLowerCase() === 'a') { var d = LEGIBILITYSTYLEOF(EL, 'textDecoration'); if (!d || d === 'none') out.push(LEGIBILITYFINDING(row, EL, 0)); } });
    else if (row.ROW === 'L27' && !(doc && doc.documentElement && doc.documentElement.getAttribute && doc.documentElement.getAttribute('lang'))) out.push(LEGIBILITYFINDING(row, root, 0));
    else if (row.ROW === 'L28' && !(doc && doc.title ? doc.title : '').length) out.push(LEGIBILITYFINDING(row, root, 0));
  });
  return out;
}
function LEGIBILITYACCESSIBLENAME(EL) { if (!EL || typeof EL.getAttribute !== 'function') return ''; var l = EL.getAttribute('aria-label'); if (l) return l; var lb = EL.getAttribute('aria-labelledby'); if (lb && typeof document !== 'undefined') { var t = document.getElementById(lb); if (t && t.textContent) return t.textContent; } return EL.textContent || EL.getAttribute('value') || ''; }
function SUCHECKSEMANTICS(root, rows) {
  var out = [], els = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) { if (row.METRIC !== 'semantics') return; if (row.ROW === 'L30') els.forEach(function (EL) { if (EL.tagName && ['button', 'input', 'select', 'textarea', 'a'].indexOf(EL.tagName.toLowerCase()) !== -1 && LEGIBILITYACCESSIBLENAME(EL).length === 0) out.push(LEGIBILITYFINDING(row, EL, 0)); }); });
  return out;
}
function LEGIBILITYTEXTOF(EL) { return (!EL || typeof EL.textContent !== 'string') ? '' : EL.textContent.trim(); }
function SUCHECKCONTENT(root, rows) {
  var out = [], els = LEGIBILITYELEMENTS(root);
  rows.forEach(function (row) { els.forEach(function (EL) { if (!EL || !EL.tagName || LEGIBILITYEXEMPT(EL, row)) return; var tag = EL.tagName.toLowerCase(); if (row.ROW === 'L33' && (tag === 'img' || tag === 'svg' || tag === 'canvas') && (!EL.getAttribute || (!EL.getAttribute('alt') && !EL.getAttribute('aria-label')))) out.push(LEGIBILITYFINDING(row, EL, 0)); else if (row.ROW === 'L37' && (tag === 'input' || tag === 'select' || tag === 'textarea') && !(EL.getAttribute && EL.getAttribute('autocomplete'))) out.push(LEGIBILITYFINDING(row, EL, 0)); else if (row.ROW === 'L49' || row.ROW === 'L54') { if ((tag === 'input' || tag === 'select' || tag === 'textarea') && !(EL.labels && EL.labels.length > 0) && !(EL.getAttribute && (EL.getAttribute('aria-label') || EL.getAttribute('aria-labelledby')))) out.push(LEGIBILITYFINDING(row, EL, 0)); } }); });
  return out;
}
function LEGIBILITYCHECKDISPATCH(metric) {
  if (typeof legibilityrowtype === 'undefined' || legibilityrowtype.METRICS.indexOf(metric) === -1) return null;
  var CHECKERS = { 'wcag2-ratio': SUCHECKTEXTCONTRAST, 'wcag2-ratio-nontext': SUCHECKNONTEXTCONTRAST, 'spacing': SUCHECKTEXTSPACING, 'size': SUCHECKTEXTSPACING, 'target': SUCHECKTARGETSIZE, 'focus': SUCHECKFOCUS, 'structure': SUCHECKSTRUCTURE, 'semantics': SUCHECKSEMANTICS, 'content': SUCHECKCONTENT, 'forms': SUCHECKCONTENT, 'language': SUCHECKCONTENT, 'motion': SUCHECKCONTENT };
  return Object.prototype.hasOwnProperty.call(CHECKERS, metric) ? CHECKERS[metric] : null;
}
function SULEGIBILITYCHECK(root, rows, profile, sc) {
  var metrics = rows.reduce(function (acc, row) { return (row.SCOPE !== 'PROCESS' && acc.indexOf(row.METRIC) === -1) ? acc.concat([row.METRIC]) : acc; }, []);
  return metrics.reduce(function (findings, metric) {
    var checker = LEGIBILITYCHECKDISPATCH(metric);
    return checker === null ? findings : findings.concat(checker(root, rows.filter(function (r) { return r.METRIC === metric && r.SCOPE !== 'PROCESS'; }), sc));
  }, []);
}
function LEGIBILITYSOLVEFOREGROUND(bghex, threshold, sc) { var core = colorcoreof(sc), h = (sc && sc.color && sc.color.harmony) || (typeof colorharmony !== 'undefined' ? colorharmony : null), c = (sc && sc.color && sc.color.contrast) || (typeof colorcontrast !== 'undefined' ? colorcontrast : null); return (!core || !h || !c || typeof h.getoptimalforeground !== 'function') ? null : h.getoptimalforeground(bghex, threshold, { scheme: 'complementary' }, h, c, core); }
function LEGIBILITYAPPLY(EL, key, value) { if (!EL || !EL.style || EL.style[key] === value) return false; EL.style[key] = value; return true; }
function SULEGIBILITYCORRECT(root, violations, profile, sc) {
  var applied = 0;
  violations.forEach(function (finding) {
    var EL = LEGIBILITYAT(root, finding.PATH); if (!EL || finding.FIX === null) return;
    var row = legibilityrow(finding.ROW); if (row === null) return;
    if (finding.FIX === 'text-foreground') { var bg = LEGIBILITYBACKGROUND(EL, sc); if (!bg) return; var solved = LEGIBILITYSOLVEFOREGROUND(LEGIBILITYHEX(bg, sc), finding.THRESHOLD, sc); if (solved && LEGIBILITYAPPLY(EL, 'color', solved)) applied += 1; }
    else if (finding.FIX === 'font-size') { if (LEGIBILITYAPPLY(EL, 'fontSize', String(row.THRESHOLD) + 'px')) applied += 1; }
    else if (finding.FIX === 'line-height') { if (LEGIBILITYAPPLY(EL, 'lineHeight', String(row.THRESHOLD))) applied += 1; }
    else if (finding.FIX === 'letter-spacing' || finding.FIX === 'word-spacing') { if (LEGIBILITYAPPLY(EL, finding.FIX === 'letter-spacing' ? 'letterSpacing' : 'wordSpacing', String(row.THRESHOLD) + 'em')) applied += 1; }
    else if (finding.FIX === 'min-target') { if (LEGIBILITYAPPLY(EL, 'minWidth', String(row.THRESHOLD) + 'px') || LEGIBILITYAPPLY(EL, 'minHeight', String(row.THRESHOLD) + 'px')) applied += 1; }
    else if (finding.FIX === 'text-align') { if (LEGIBILITYAPPLY(EL, 'textAlign', 'left')) applied += 1; }
    else if (finding.FIX === 'outline') { if (LEGIBILITYAPPLY(EL, 'outline', '2px solid')) applied += 1; }
    else if (finding.FIX === 'component-boundary') { var bg2 = LEGIBILITYBACKGROUND(EL, sc); if (!bg2) return; var solved2 = LEGIBILITYSOLVEFOREGROUND(LEGIBILITYHEX(bg2, sc), finding.THRESHOLD, sc); if (solved2 && LEGIBILITYAPPLY(EL, 'borderColor', solved2)) applied += 1; }
    else if (finding.FIX === 'underline') { if (LEGIBILITYAPPLY(EL, 'textDecoration', 'underline')) applied += 1; }
  });
  return { applied: applied, stalled: applied === 0 && violations.length > 0 };
}
function LEGIBILITYDERIVEKIND(EL) { return sukindof(EL); }
function LEGIBILITYPATHEQUAL(a, b) { return !!(a && b && a.length === b.length && a.every(function (v, i) { return v === b[i]; })); }
function SULEGIBILITYSEMANTICS(root, violations) {
  return LEGIBILITYELEMENTS(root).map(function (EL) {
    var path = LEGIBILITYPATH(root, EL), rows = violations.filter(function (f) { return f.PATH && LEGIBILITYPATHEQUAL(f.PATH, path); }).map(function (f) { return f.ROW; }), name = LEGIBILITYACCESSIBLENAME(EL);
    return { KIND: LEGIBILITYDERIVEKIND(EL), ROLE: (EL && typeof EL.getAttribute === 'function') ? EL.getAttribute('role') : null, NAME: name.length === 0 ? null : name, LANG: (EL && typeof EL.getAttribute === 'function') ? EL.getAttribute('lang') : null, PATH: path, VIOLATIONS: rows };
  });
}
function LEGIBILITYFAMILYVERDICTS(report, profile) {
  return legibilityprofile.families.map(function (family) {
    var state = legibilityfamilystate(family, profile);
    var verdict = state === 'CHECKED' ? (family.ROWS.some(function (rid) { return report.violations.some(function (f) { return f.ROW === rid; }); }) ? 'VIOLATION' : 'PASS') : state;
    return { FAMILY: family.FAMILY, STATE: state, BINDING: family.STATE, verdict: verdict, rows: family.ROWS };
  });
}
function LEGIBILITYOBJECTROOT(value) { if (typeof document === 'undefined' || !document.body) return null; return (value.host !== undefined && typeof document.getElementById === 'function' && document.getElementById(String(value.host))) || document.body; }
function LEGIBILITYOBJECTEXPORT(value, report, semantics) {
  var out = {}; Object.keys(value).forEach(function (k) { out[k] = value[k]; });
  out.semantics = semantics;
  out.meta = { profile: report.profile, version: report.version, pass: report.pass, conforms: report.conforms, violations: report.violations.map(function (f) { return f.ROW; }), unmeasured: report.unmeasured.map(function (f) { return f.ROW; }), score: (report.violations.length === 0 && report.unmeasured.length === 0) ? 1 : 0 };
  return out;
}
function RENDERHANDLER_LEGIBILITYAUDIT(ENV, ARGS) {
  var OPTIONS = ARGS.OPTIONS || {}, profile = OPTIONS.profile === undefined ? legibilityprofile.defaults.profile : String(OPTIONS.profile), rows = legibilityrows(profile);
  if (rows.length === 0) return { RESPONSE: { ERROR: 'unknown legibility profile: ' + profile } };
  var SC = getstylizercore(), CENSUS = (ARGS.CENSUS && typeof ARGS.CENSUS === 'object') ? ARGS.CENSUS : null;
  var ROOT = (CENSUS && typeof CENSUS.SUBJECTID === 'string' && CENSUS.SUBJECTID.length > 0) ? requireelement(CENSUS.SUBJECTID, function () { return null; }) : ((ARGS.VALUE && typeof ARGS.VALUE === 'object') ? LEGIBILITYOBJECTROOT(ARGS.VALUE) : (typeof ARGS.ID === 'string' && ARGS.ID.length > 0 ? requireelement(ARGS.ID, function () { return null; }) : null));
  if (!ROOT) return { RESPONSE: { ERROR: 'legibility audit root absent' } };
  var pass = typeof ARGS.PASS === 'number' ? ARGS.PASS : 0, CHECKED = optimizercheck('legibility', ROOT, { profile: profile, rows: rows }, SC), bound = CHECKED.bound, violations = bound.VIOLATIONS, unmeasured = bound.UNMEASURED, applied = 0;
  if (ARGS.CORRECT === true) { var correction = optimizerapply('legibility', ROOT, { violations: violations, profile: profile }, SC); applied = correction.applied; if (applied > 0) { bound = optimizercheck('legibility', ROOT, { profile: profile, rows: rows }, SC).bound; violations = bound.VIOLATIONS; unmeasured = bound.UNMEASURED; } }
  var report = { conforms: violations.length === 0 && unmeasured.length === 0, pass: pass, applied: applied, violations: violations, unmeasured: unmeasured, blockers: violations.filter(function (f) { return f.KIND === 'BLOCKER'; }), families: [], profile: profile, version: legibilityprofile.version, measured: rows.length - unmeasured.length, termination: null };
  report.families = LEGIBILITYFAMILYVERDICTS(report, profile);
  report.scope = { root: ROOT.id ? String(ROOT.id) : 'anonymous-root', elements: LEGIBILITYELEMENTS(ROOT).length, census: CENSUS === null ? null : { subjectid: CENSUS.SUBJECTID, relations: CENSUS.RELATIONS } };
  return { RESPONSE: { AUDITID: OPTIONS.auditid !== undefined ? OPTIONS.auditid : null, OBJECT: ARGS.VALUE !== undefined ? LEGIBILITYOBJECTEXPORT(ARGS.VALUE, report, SULEGIBILITYSEMANTICS(ROOT, violations)) : undefined, AUDIT: report } };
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
  BOARDLAYOUTTYPE = messagetype('BOARDLAYOUT', { ID: stringtype(), STACK: optionaltype(stringtype()), RECT: optionaltype(objecttype()), AGAINST: optionaltype(stringtype()), RELATION: optionaltype(stringtype()), VIEWPORT: optionaltype(objecttype()), FORCE: optionaltype(booleantype()), ARRANGE: optionaltype(anytype()), GAP: optionaltype(anytype()), LATCH: optionaltype(objecttype()), MEMORY: optionaltype(anytype()) });
  BOARDCHILDINTENTTYPE = messagetype('BOARDCHILDINTENT', { ID: stringtype(), BOARDID: optionaltype(stringtype()), ROUTE: optionaltype(arraytype()), POLICIES: optionaltype(objecttype()), INTENT: optionaltype(stringtype()), MODE: optionaltype(stringtype()), X: optionaltype(numbertype()), Y: optionaltype(numbertype()), WIDTH: optionaltype(numbertype()), HEIGHT: optionaltype(numbertype()), Z: optionaltype(numbertype()), FIT: optionaltype(stringtype()), AXIS: optionaltype(stringtype()), SEEN: optionaltype(arraytype()), DEPTH: optionaltype(numbertype()), RENEGOTIATE: optionaltype(booleantype()) });
  BOARDQUERYTYPE = messagetype('BOARDQUERY', { ID: stringtype() });
  LAYOUTPROPOSETYPE = messagetype('LAYOUTPROPOSE', { ID: stringtype(), SNAPSHOT: optionaltype(objecttype()), MEASURED: optionaltype(objecttype()) });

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
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTPROPOSETYPE, LAYOUTHANDLER_PROPOSE);

  LAYOUTRECTIFYTYPE = messagetype('LAYOUTRECTIFY', { RULES: optionaltype(objecttype()), CENSUS: optionaltype(objecttype()), VALUE: optionaltype(objecttype()), PASS: optionaltype(numbertype()) });
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTRECTIFYTYPE, RENDERHANDLER_LAYOUTRECTIFY);
}
