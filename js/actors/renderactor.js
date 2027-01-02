var LAYOUTSTATE = (function () {
  var STATE = { PASS: 0, SCHEDULED: null, INPASS: false, WATCHED: false, LAST: null, LASTROOT: null };
  var RECORD = { ENTRIES: [] };
  var FIT = {};
  return {
    pass: function () { return STATE.PASS; },
    bump: function () { STATE.PASS += 1; return STATE.PASS; },
    scheduled: function (V) { if (arguments.length === 0) return STATE.SCHEDULED; STATE.SCHEDULED = V; return STATE.SCHEDULED; },
    inpass: function (V) { var OLD = STATE.INPASS; if (arguments.length > 0) STATE.INPASS = V; return OLD; },
    watched: function (V) { var OLD = STATE.WATCHED; if (arguments.length > 0) STATE.WATCHED = V; return OLD; },
    last: function (V) { if (arguments.length === 0) return STATE.LAST; STATE.LAST = V; return STATE.LAST; },
    lastroot: function (V) { if (arguments.length === 0) return STATE.LASTROOT; STATE.LASTROOT = V; return STATE.LASTROOT; },
    entries: function () { return RECORD.ENTRIES; },
    push: function (ENTRY) { RECORD.ENTRIES.push(ENTRY); if (RECORD.ENTRIES.length > 4000) RECORD.ENTRIES = RECORD.ENTRIES.slice(-2000); return RECORD.ENTRIES; },
    clear: function () { RECORD.ENTRIES = []; },
    fitset: function (ID, ENTRY) { FIT[ID] = ENTRY; return ENTRY; },
    fitget: function (ID) { return Object.prototype.hasOwnProperty.call(FIT, ID) ? FIT[ID] : null; },
    fitdrop: function (ID) { var HAD = Object.prototype.hasOwnProperty.call(FIT, ID); delete FIT[ID]; return HAD; },
    fitlist: function () { return Object.keys(FIT).map(function (K) { return FIT[K]; }); }
  };
})();

function RELAYOUTRECORDENTRIES() { return LAYOUTSTATE.entries(); }
function RELAYOUTRECORDPUSH(ENTRY) { return LAYOUTSTATE.push(ENTRY); }
function RELAYOUTRECORDCLEAR() { LAYOUTSTATE.clear(); if (typeof LAYOUTSIGNALFORGET === 'function') LAYOUTSIGNALFORGET(''); }

function RELAYOUTNOW() { return (typeof Date !== 'undefined' && typeof Date.now === 'function') ? Date.now() : 0; }
function RELAYOUTNUM(V, FALLBACK) { var N = Number(V); return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK; }
function RELAYOUTINLINE(EL, PROP) { return (EL && EL.style && typeof EL.style[PROP] === 'string') ? EL.style[PROP] : ''; }
function RELAYOUTSNAPSHOT(EL) { return (EL && EL.getAttribute && typeof EL.getAttribute('style') === 'string') ? EL.getAttribute('style') : ''; }
function RELAYOUTRESTORE(EL, SNAPSHOT) {
  if (!EL || !EL.setAttribute) return false;
  if (SNAPSHOT === '') { if (EL.removeAttribute) EL.removeAttribute('style'); return true; }
  EL.setAttribute('style', SNAPSHOT);
  return true;
}
function RELAYOUTTAGID(EL) {
  if (!EL || !EL.tagName) return '';
  var TAG = String(EL.tagName).toLowerCase();
  return EL.id ? TAG + '#' + EL.id : TAG;
}
function RELAYOUTKIDS(EL) { return (EL && EL.children) ? Array.prototype.slice.call(EL.children, 0) : []; }
function RELAYOUTROOT(ROOTORID) {
  if (ROOTORID && typeof ROOTORID === 'object' && typeof ROOTORID.nodeType === 'number') return ROOTORID;
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return null;
  var ID = (typeof ROOTORID === 'string' && ROOTORID.length > 0) ? ROOTORID : 'body';
  return ID === 'body' ? (document.body || null) : document.getElementById(ID);
}
function RELAYOUTRECORDED(ELEMENTID, PROPERTY) {
  var LIST = LAYOUTSTATE.entries();
  return LIST.reduce(function (FOUND, ENTRY) {
    return (ENTRY.ELEMENTID === ELEMENTID && ENTRY.PROPERTY === PROPERTY) ? ENTRY : FOUND;
  }, null);
}
function RELAYOUTRECORDWRITE(ELEMENTID, PROPERTY, WRITTEN) {
  if (!ELEMENTID) return null;
  RELAYOUTRECORDPUSH({ ELEMENTID: ELEMENTID, PROPERTY: PROPERTY, WRITTEN: WRITTEN, PASS: LAYOUTSTATE.pass() });
  return true;
}
function RELAYOUTVIEWPORT() {
  var DOC = (typeof document !== 'undefined') ? document.documentElement : null;
  return { VIEWPORTWIDTH: DOC ? RELAYOUTNUM(DOC.clientWidth, 0) : 0, VIEWPORTHEIGHT: DOC ? RELAYOUTNUM(DOC.clientHeight, 0) : 0 };
}

// ── Single read-only DOM snapshot (pure recursive, zero writes) ──────
function RENDERSNAPSHOTBOX(EL) {
  var S = (EL && EL.style) ? EL.style : {};
  var CS = (typeof getComputedStyle === 'function' && EL && EL.nodeType === 1) ? getComputedStyle(EL) : S;
  var NUM = function (V) { var N = parseFloat(V); return isFinite(N) ? N : 0; };
  return Object.freeze({
    PL: NUM((CS && CS.paddingLeft) || S.paddingLeft),
    PR: NUM((CS && CS.paddingRight) || S.paddingRight),
    PT: NUM((CS && CS.paddingTop) || S.paddingTop),
    PB: NUM((CS && CS.paddingBottom) || S.paddingBottom),
    BL: NUM((CS && CS.borderLeftWidth) || S.borderLeftWidth),
    BR: NUM((CS && CS.borderRightWidth) || S.borderRightWidth),
    BT: NUM((CS && CS.borderTopWidth) || S.borderTopWidth),
    BB: NUM((CS && CS.borderBottomWidth) || S.borderBottomWidth),
    ML: NUM((CS && CS.marginLeft) || S.marginLeft),
    MR: NUM((CS && CS.marginRight) || S.marginRight),
    MT: NUM((CS && CS.marginTop) || S.marginTop),
    MB: NUM((CS && CS.marginBottom) || S.marginBottom)
  });
}

function RENDERSNAPSHOT(EL, DEPTH) {
  var D = (typeof DEPTH === 'number') ? DEPTH : 0;
  if (!EL || D > 12) return null;
  if (EL.nodeType === 3) {
    var P = EL.parentNode;
    var CS = (typeof getComputedStyle === 'function' && P && P.nodeType === 1) ? getComputedStyle(P) : ((P && P.style) || {});
    var FSIZE = RELAYOUTNUM(parseFloat((CS && CS.fontSize) || 16), 16);
    var RAWLH = (CS && CS.lineHeight) || '';
    var LH = (RAWLH && RAWLH !== 'normal') ? RELAYOUTNUM(parseFloat(RAWLH), FSIZE * 1.25) : FSIZE * 1.25;
    return Object.freeze({
      SNAPSHOT: true, KIND: 'text', TEXT: String(EL.nodeValue || ''),
      FONTSIZE: FSIZE, LINEHEIGHT: LH,
      FONTWEIGHT: (CS && CS.fontWeight) || '400',
      FONTFAMILY: (CS && CS.fontFamily) || 'sans-serif',
      LETTERSPACING: RELAYOUTNUM(parseFloat((CS && CS.letterSpacing) || 0), 0),
      HIDDEN: false, CHROME: false
    });
  }
  if (EL.nodeType !== 1) return null;
  var TAG = EL.tagName ? String(EL.tagName).toLowerCase() : '';
  var LABEL = (typeof EL.getAttribute === 'function') ? String(EL.getAttribute('aria-label') || '') : '';
  var CHROME = (TAG === 'button' && (LABEL === 'Close' || LABEL.indexOf('Change fit') === 0));
  var HIDDEN = !!(EL.style && EL.style.display === 'none');
  if (!HIDDEN && typeof getComputedStyle === 'function') {
    try { if (getComputedStyle(EL).display === 'none') HIDDEN = true; } catch (IGN) { }
  }
  var RECT = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
  var EXW = (EL.style && EL.style.width && EL.style.width.indexOf('px') !== -1) ? RELAYOUTNUM(parseFloat(EL.style.width), 0) : 0;
  var EXH = (EL.style && EL.style.height && EL.style.height.indexOf('px') !== -1) ? RELAYOUTNUM(parseFloat(EL.style.height), 0) : 0;
  var KIDS = (TAG === 'select' || TAG === 'input' || TAG === 'textarea' || CHROME || HIDDEN)
    ? []
    : Array.prototype.slice.call(EL.childNodes || []).map(function (K) { return RENDERSNAPSHOT(K, D + 1); }).filter(Boolean);
  var HASFITBTN = Array.prototype.slice.call(EL.children || []).some(function (K) {
    return K && K.tagName && String(K.tagName).toLowerCase() === 'button' &&
      typeof K.getAttribute === 'function' && String(K.getAttribute('aria-label') || '').indexOf('Change fit') === 0;
  });
  return Object.freeze({
    SNAPSHOT: true, KIND: 'element', ID: EL.id ? String(EL.id) : '', TAG: TAG,
    HIDDEN: HIDDEN, CHROME: CHROME, HASFITBTN: HASFITBTN,
    BOX: RENDERSNAPSHOTBOX(EL),
    RECTX: RELAYOUTNUM(RECT.left, 0), RECTY: RELAYOUTNUM(RECT.top, 0),
    RECTW: RELAYOUTNUM(RECT.width, 0), RECTH: RELAYOUTNUM(RECT.height, 0),
    EXPLICITW: EXW, EXPLICITH: EXH,
    INTRINSICW: (TAG === 'input' || TAG === 'select' || TAG === 'textarea') ? RELAYOUTNUM(RECT.width, 160) : 0,
    INTRINSICH: (TAG === 'input' || TAG === 'select' || TAG === 'textarea') ? Math.max(RELAYOUTNUM(RECT.height, 44), 44) : 0,
    CHILDREN: Object.freeze(KIDS)
  });
}

// ── Strictly acyclic 1-pass negotiator (transporting ENFORCER, POLICY, and ROSTER explicitly) ──
function RENDERNEGOTIATE(TARGETID, OPTS, SEEN, DEPTH) {
  var ID = String(TARGETID || '');
  var D = (typeof DEPTH === 'number') ? DEPTH : 0;
  var VISITED = SEEN || {};
  if (!ID || D > 8 || VISITED[ID] === true) return Promise.resolve({ ID: ID, SKIPPED: true, CONVERGED: true });
  var NEXTSEEN = Object.keys(VISITED).reduce(function (ACC, K) { ACC[K] = true; return ACC; }, {});
  NEXTSEEN[ID] = true;

  var EL = RELAYOUTROOT(ID);
  if (!EL) return Promise.resolve({ ID: ID, SKIPPED: true, REASON: 'element-absent' });
  var SNAP = RENDERSNAPSHOT(EL, 0);
  if (!SNAP) return Promise.resolve({ ID: ID, SKIPPED: true, REASON: 'snapshot-empty' });

  var TIMEOUT = (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000;

  // 1. Fetch object roster record so ENFORCER, POLICY, DIMENSIONS are transported as values
  var ROSTERP = (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('OBJECTACTOR', 'OBEQUERY') === true)
    ? sendandawait('OBJECTACTOR', 'OBEQUERY', { ID: ID }, TIMEOUT, 'RESPONSE')
    : Promise.resolve({ FOUND: false, ID: ID });

  return ROSTERP.then(function (ROSTERREPLY) {
    var REC = (ROSTERREPLY && ROSTERREPLY.RECORD) ? ROSTERREPLY.RECORD : null;
    var ENFORCER = (REC && REC.ENFORCER) ? REC.ENFORCER : null;
    var POLICY = (REC && REC.POLICY) ? REC.POLICY : null;
    var DIMENSIONS = (REC && REC.DIMENSIONS) ? REC.DIMENSIONS : null;

    // 2. Measure content via OBJECTACTOR (memoized by CONTENTVERSION)
    var HASOBJ = typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('OBJECTACTOR', 'OBEMEASURE') === true;
    var MEASUREP = HASOBJ
      ? sendandawait('OBJECTACTOR', 'OBEMEASURE', { ID: ID, SNAPSHOT: SNAP }, TIMEOUT, 'RESPONSE')
      : Promise.resolve({ ID: ID, WIDTH: SNAP.RECTW, HEIGHT: SNAP.RECTH, COUNT: SNAP.CHILDREN.length, MEMOHIT: false });

    return MEASUREP.then(function (MEASURED) {
      if (MEASURED && MEASURED.MEMOHIT === true && !(OPTS && OPTS.force === true)) {
        return { ID: ID, CONVERGED: true, MEMOHIT: true, MEASURED: MEASURED, APPLIED: 0 };
      }

      // 3. Solicit layout proposals from LAYOUTACTOR, transporting ENFORCER and POLICY
      var HASLAY = typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('LAYOUTACTOR', 'LAYOUTPROPOSE') === true;
      var LAYP = HASLAY
        ? sendandawait('LAYOUTACTOR', 'LAYOUTPROPOSE', {
            ID: ID,
            SNAPSHOT: SNAP,
            MEASURED: MEASURED,
            ENFORCER: ENFORCER,
            POLICY: POLICY,
            DIMENSIONS: DIMENSIONS
          }, TIMEOUT, 'RESPONSE')
        : Promise.resolve({ ID: ID, PLAN: [] });

      // 4. Solicit appearance proposals from STYLERACTOR, transporting POLICY
      var HASSTY = typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('STYLERACTOR', 'STYLEPROPOSE') === true;
      var STYP = HASSTY
        ? sendandawait('STYLERACTOR', 'STYLEPROPOSE', {
            TARGET: ID,
            SNAPSHOT: SNAP,
            POLICY: POLICY
          }, TIMEOUT, 'RESPONSE')
        : Promise.resolve({ TARGET: ID, PROPOSALS: [] });

      return Promise.all([LAYP, STYP]).then(function (PAIR) {
        var LAYRES = PAIR[0] || {};
        var STYRES = PAIR[1] || {};
        var PLAN = Array.isArray(LAYRES.PLAN) ? LAYRES.PLAN : [];
        var COMMITTED = 0;

        // 5. Apply layout plan
        if (PLAN.length > 0 && typeof renderapplyplan === 'function') {
          COMMITTED = renderapplyplan({ ID: ID, PLAN: PLAN });
        }

        // 6. Apply appearance-only style proposals
        var STYLEPROPS = Array.isArray(STYRES.PROPOSALS) ? STYRES.PROPOSALS : [];
        STYLEPROPS.forEach(function (ENTRY) {
          if (!ENTRY || !ENTRY.STYLE) return;
          Object.keys(ENTRY.STYLE).forEach(function (P) {
            if (typeof STYLEPROPALLOWED !== 'function' || STYLEPROPALLOWED(P) === true) {
              if (EL.style[P] !== ENTRY.STYLE[P]) {
                EL.style[P] = ENTRY.STYLE[P];
                RELAYOUTRECORDPUSH({ ELEMENTID: ID, PROPERTY: P, WRITTEN: String(ENTRY.STYLE[P]), PASS: LAYOUTSTATE.pass() });
                COMMITTED += 1;
              }
            }
          });
        });

        // 7. Bubble to parent only if box changed AND parent is not fixed
        var PARENT = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE && typeof ELEMENTSTATE.containerOf === 'function')
          ? ELEMENTSTATE.containerOf(ID)
          : null;
        var PREC = (PARENT && typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(PARENT) : null;
        var BOXCHANGED = COMMITTED > 0 && (Math.abs(RELAYOUTNUM(MEASURED.WIDTH, SNAP.RECTW) - SNAP.RECTW) > 1 ||
          Math.abs(RELAYOUTNUM(MEASURED.HEIGHT, SNAP.RECTH) - SNAP.RECTH) > 1);
        if (PARENT && PREC && PREC.FIT !== 'fixed' && BOXCHANGED) {
          return RENDERNEGOTIATE(PARENT, OPTS, NEXTSEEN, D + 1).then(function (UP) {
            return { ID: ID, CONVERGED: true, APPLIED: COMMITTED, MEASURED: MEASURED, PARENT: UP };
          });
        }
        return { ID: ID, CONVERGED: true, APPLIED: COMMITTED, MEASURED: MEASURED, STYLEAPPLIED: STYLEPROPS.length };
      });
    });
  });
}

// Only structural mutations trigger relayout
var RELAYOUTTRIGGERTYPES = Object.freeze({
  ELEMENTINSERT: 1, REMOVE: 1, CLEAR: 1, DRAW: 1, BOARDLAYOUT: 1,
  HTML: 1, SETHTML: 1, SETPOSITION: 1, LAYOUTRESIZE: 1,
  LAYOUTHIDE: 1, LAYOUTSHOW: 1, WRITERDETACH: 1, RESTOREBODYHTML: 1
});

function RELAYOUTSIBLINGS(EL) {
  var P = EL && EL.parentElement;
  if (!P || !P.children) return [];
  return Array.prototype.slice.call(P.children, 0).reduce(function (OUT, S) {
    if (S === EL || S.nodeType !== 1 || (S.style || {}).display === 'none' || typeof S.getBoundingClientRect !== 'function') return OUT;
    return OUT.concat([S.getBoundingClientRect()]);
  }, []);
}

function RELAYOUTCROSS(EL) {
  var A = EL.getBoundingClientRect();
  return RELAYOUTSIBLINGS(EL).some(function (B) {
    return A.left < B.right - 1 && B.left < A.right - 1 && A.top < B.bottom - 1 && B.top < A.bottom - 1;
  });
}

function RELAYOUTAPPLY() { return []; }
function RELAYOUTCONTEXT(ROOT) {
  var VP = RELAYOUTVIEWPORT();
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : null;
  var RECT = (ROOT && typeof ROOT.getBoundingClientRect === 'function') ? ROOT.getBoundingClientRect() : { width: 0, height: 0, top: 0, bottom: 0 };
  return {
    VIEWPORTWIDTH: VP.VIEWPORTWIDTH, VIEWPORTHEIGHT: VP.VIEWPORTHEIGHT,
    ROOTWIDTH: RELAYOUTNUM(RECT.width, 0), ROOTHEIGHT: RELAYOUTNUM(RECT.height, 0),
    ROOTBOTTOM: RELAYOUTNUM(RECT.bottom, 0),
    SPACING: (SC && typeof SC.computebasespacing === 'function') ? SC.computebasespacing(VP.VIEWPORTWIDTH) : null,
    CARDMAXWIDTH: (SC && typeof SC.computecardmaxwidth === 'function') ? SC.computecardmaxwidth(VP.VIEWPORTWIDTH, 'app-shell') : null
  };
}

function RELAYOUTCENSUS(ROOT) {
  if (!ROOT) return { ELEMENTS: 0, POSITIONED: 0, BUTTONS: 0, TEXT: 0, SCROLLBOXES: 0, IMAGES: 0, DUPLICATEIDS: [], DUPLICATEIDSTOTAL: 0 };
  var SNAP = RENDERSNAPSHOT(ROOT, 0);
  function count(N, ACC) {
    if (!N || N.KIND !== 'element') return ACC;
    var NEXT = {
      ELEMENTS: ACC.ELEMENTS + 1, POSITIONED: ACC.POSITIONED,
      BUTTONS: ACC.BUTTONS + (N.TAG === 'button' ? 1 : 0),
      TEXT: ACC.TEXT + (N.CHILDREN.some(function (C) { return C.KIND === 'text'; }) ? 1 : 0),
      SCROLLBOXES: ACC.SCROLLBOXES,
      IMAGES: ACC.IMAGES + ((N.TAG === 'img' || N.TAG === 'svg') ? 1 : 0),
      DUPLICATEIDS: ACC.DUPLICATEIDS, DUPLICATEIDSTOTAL: ACC.DUPLICATEIDSTOTAL
    };
    return N.CHILDREN.reduce(function (A, C) { return count(C, A); }, NEXT);
  }
  return count(SNAP, { ELEMENTS: 0, POSITIONED: 0, BUTTONS: 0, TEXT: 0, SCROLLBOXES: 0, IMAGES: 0, DUPLICATEIDS: [], DUPLICATEIDSTOTAL: 0 });
}

function RELAYOUTPARENTBOX(EL) {
  var P = EL ? EL.parentElement : null;
  if (!P) return { W: 0, H: 0 };
  return { W: Math.max(0, RELAYOUTNUM(P.clientWidth, 0)), H: Math.max(0, RELAYOUTNUM(P.clientHeight, 0)) };
}
function RELAYOUTINTRINSIC(EL) {
  if (!EL) return { W: 0, H: 0 };
  var M = (typeof objectmeasurecontent === 'function') ? objectmeasurecontent(EL, 0, 0, null) : null;
  if (M) return { W: M.WIDTH, H: M.HEIGHT };
  var R = EL.getBoundingClientRect ? EL.getBoundingClientRect() : { width: 0, height: 0 };
  return { W: RELAYOUTNUM(R.width, 0), H: RELAYOUTNUM(R.height, 0) };
}
function RELAYOUTFIXED(EL) { return !!(EL && (RELAYOUTINLINE(EL, 'width') !== '' || RELAYOUTINLINE(EL, 'height') !== '')); }
function RELAYOUTWRAPPER(EL) { return !!(EL && EL.children && EL.children.length === 1 && !EL.id); }
function RELAYOUTSOLE(EL) { return !(EL && EL.parentElement && EL.parentElement.children && EL.parentElement.children.length > 1); }
function RELAYOUTCONTROL(EL) {
  var TAG = (EL && EL.tagName) ? EL.tagName.toLowerCase() : '';
  return TAG === 'button' || TAG === 'a' || TAG === 'input' || TAG === 'select' || TAG === 'textarea' || TAG === 'label';
}
function RELAYOUTMEASURE(ROOT) {
  var VP = RELAYOUTVIEWPORT();
  var M = RELAYOUTINTRINSIC(ROOT);
  return { ROWS: [], TOTALS: { VIEWPORTAREA: VP.VIEWPORTWIDTH * VP.VIEWPORTHEIGHT, USEDAREA: M.W * M.H, UTILISATION: 0, DEADSPACE: 0, BOTTOMGAP: 0, EMPTYCOLUMNS: 0 } };
}
function RELAYOUTLADDER() { return []; }
function RELAYOUTAPPLYROW(NAME) { return { NAME: NAME, APPLIED: 0, CONVERGED: true, ITERATIONS: 1 }; }
function RELAYOUTVIOLATIONCOUNT() { return 0; }
function RELAYOUTISBOARD(EL) { return !!(EL && EL.id && typeof ELEMENTTYPEOF === 'function' && ELEMENTTYPEOF(EL.id) === 'BOARD'); }
function RELAYOUTPROPOSALS() { return []; }
function RELAYOUTAPPLYFIT() { return { KEPT: false, REASON: 'negotiated' }; }

var FITAXES = Object.freeze(['horizontal', 'vertical', 'both']);
var FITMODES = Object.freeze(['fixed', 'autofit', 'refit']);

function FITREGISTER(ID, ORDER, AXIS) {
  if (typeof ID !== 'string' || ID.length === 0) return { APPLIED: false, REASON: 'id-absent' };
  if (FITMODES.indexOf(ORDER) === -1) return { APPLIED: false, REASON: 'order-unknown' };
  var AX = (typeof AXIS === 'string' && AXIS.length > 0) ? AXIS : 'both';
  var ENTRY = LAYOUTSTATE.fitset(ID, { ID: ID, ORDER: ORDER, AXIS: ORDER === 'autofit' ? AX : '' });
  return { APPLIED: true, ID: ENTRY.ID, ORDER: ENTRY.ORDER, AXIS: ENTRY.AXIS };
}
function FITUNREGISTER(ID) { return LAYOUTSTATE.fitdrop(String(ID)); }

function FITCONTENT(EL) {
  var R = (EL && typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : { width: 0, height: 0, left: 0, top: 0, right: 0, bottom: 0 };
  var INTRINSIC = (typeof objectmeasurecontent === 'function') ? objectmeasurecontent(EL, 0, 0, null) : null;
  if (INTRINSIC !== null && INTRINSIC.COUNT === 0) {
    return { W: 0, H: 0, EMPTY: true, LEFT: RELAYOUTNUM(R.left, 0), TOP: RELAYOUTNUM(R.top, 0), RIGHT: RELAYOUTNUM(R.right, 0), BOTTOM: RELAYOUTNUM(R.bottom, 0), CURW: RELAYOUTNUM(R.width, 0), CURH: RELAYOUTNUM(R.height, 0) };
  }
  return {
    W: Math.ceil(INTRINSIC ? INTRINSIC.WIDTH : RELAYOUTNUM(R.width, 0)),
    H: Math.ceil(INTRINSIC ? INTRINSIC.HEIGHT : RELAYOUTNUM(R.height, 0)),
    EMPTY: false,
    LEFT: RELAYOUTNUM(R.left, 0), TOP: RELAYOUTNUM(R.top, 0), RIGHT: RELAYOUTNUM(R.right, 0), BOTTOM: RELAYOUTNUM(R.bottom, 0),
    CURW: RELAYOUTNUM(R.width, 0), CURH: RELAYOUTNUM(R.height, 0)
  };
}
function FITAUTOFIT(EL, AXIS) { return { ORDER: 'autofit', ELEMENT: EL && EL.id, AXIS: AXIS, KEPT: false, REASON: 'delegated-to-objectactor' }; }
function FITSIBLINGS(EL) { return RELAYOUTSIBLINGS(EL); }
function FITREFIT(EL) { return { ORDER: 'refit', ELEMENT: EL && EL.id, KEPT: false, REASON: 'delegated-to-objectactor', ACTIONS: [] }; }
function RELAYOUTCARDREFLOW() { return []; }
function RELAYOUTFITPASS(CTX, FITLIST) {
  return (Array.isArray(FITLIST) ? FITLIST : []).map(function (ENTRY) {
    if (ENTRY.ORDER === 'fixed' && typeof LAYOUTSIGNALFORGET === 'function') {
      LAYOUTSIGNALFORGET(ENTRY.ID, null, 'fit');
      LAYOUTSIGNALFORGET(ENTRY.ID, null, 'flowmove');
    }
    return { ORDER: ENTRY.ORDER, ELEMENT: ENTRY.ID, KEPT: false, REASON: ENTRY.ORDER === 'fixed' ? 'fixed-anchor' : 'delegated-to-negotiator' };
  });
}

var FITMONITORTYPE;
var LAYOUTFITTYPE;
var FITLISTTYPE;

function RENDERHANDLER_FITMONITOR(ENV, ARGS) {
  if (typeof ACTORTYPEBOUND !== 'function' || ACTORTYPEBOUND('OBJECTACTOR', 'OBEUPDATE') !== true || typeof sendandawait !== 'function') {
    return { RESPONSE: { APPLIED: false, REASON: 'objectactor-unavailable' } };
  }
  return sendandawait('OBJECTACTOR', 'OBEUPDATE', { ID: String(ARGS.ID), FIT: ARGS.ORDER, FITAXIS: ARGS.AXIS }, mailboxresolve('mailboxwaittimeout'), 'RESPONSE')
    .then(function (REPLY) { return { RESPONSE: REPLY }; });
}

function RENDERHANDLER_LAYOUTFIT(ENV, ARGS) {
  return sendandawait('RENDERACTOR', 'OBJECTFIT', {
    ID: String(ARGS.ID), MODE: ARGS.MODE, AXIS: ARGS.AXIS,
    WIDTH: ARGS.WIDTH, HEIGHT: ARGS.HEIGHT, X: ARGS.X, Y: ARGS.Y
  }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
    .then(function (REPLY) { return { RESPONSE: REPLY }; });
}

function RENDERHANDLER_FITLIST() {
  if (typeof ACTORTYPEBOUND !== 'function' || ACTORTYPEBOUND('OBJECTACTOR', 'OBELIST') !== true || typeof sendandawait !== 'function') {
    return { RESPONSE: { CARDS: [], COUNT: 0 } };
  }
  return sendandawait('OBJECTACTOR', 'OBELIST', {}, 2000, 'RESPONSE')
    .then(function (REPLY) {
      var CARDS = ((REPLY && REPLY.CARDS) || []).filter(function (C) {
        return C && (C.KIND === 'card' || C.TYPE === 'CARD') && FITMODES.indexOf(C.FIT) !== -1;
      }).map(function (C) { return { ID: String(C.ID), ORDER: C.FIT, AXIS: C.FITAXIS || '', ENFORCER: C.ENFORCER || null }; });
      return { RESPONSE: { CARDS: CARDS, COUNT: CARDS.length } };
    })
    .catch(function () { return { RESPONSE: { CARDS: [], COUNT: 0 } }; });
}

function RELAYOUTEMPTYREPORT(ROOTLABEL, TRIGGER) {
  return {
    PASS: LAYOUTSTATE.pass(), ROOT: ROOTLABEL, TRIGGER: TRIGGER, DURATIONMS: 0,
    CONTEXT: { UTILISATIONBEFORE: 0, UTILISATIONAFTER: 0 },
    CENSUS: { ELEMENTS: 0, POSITIONED: 0, BUTTONS: 0, TEXT: 0, SCROLLBOXES: 0, IMAGES: 0, DUPLICATEIDS: [], DUPLICATEIDSTOTAL: 0 },
    MONITORFIT: [], POLICY: [], FIT: [], FITKEPT: 0, FITROLLEDBACK: 0, FITWITHDRAWN: 0,
    STAGES: [], APPLIED: { overflow: 0, overlay: 0, overlap: 0, spacing: 0, scrollability: 0, legibility: 0, focus: 0 },
    APPLIEDTOTAL: 0, CONVERGED: true, ITERATIONS: 1,
    WRITTEN: [], WRITTENTOTAL: 0, COLLISIONS: [], MOVEMENTS: [], NEGOTIATIONROUNDS: 1,
    REMAINING: [], REMAININGTOTAL: 0, WARNINGS: []
  };
}

function RELAYOUTCONTEXTFROMPIN(PIN, ROOT) {
  var W = RELAYOUTNUM(PIN && PIN.WIDTH, 0);
  var H = RELAYOUTNUM(PIN && PIN.HEIGHT, W);
  var RECT = (ROOT && ROOT.getBoundingClientRect) ? ROOT.getBoundingClientRect() : { width: 0, height: 0 };
  return { VIEWPORTWIDTH: W, VIEWPORTHEIGHT: H, ROOTWIDTH: RELAYOUTNUM(RECT.width, 0), ROOTHEIGHT: RELAYOUTNUM(RECT.height, 0), PINNED: true };
}

function RELAYOUTRUN(ROOTORID, OPTS, CTXPIN, DRAWN, START, FITLISTIN) {
  var ROOT = RELAYOUTROOT(ROOTORID);
  var LABEL = (typeof ROOTORID === 'string') ? ROOTORID : (ROOT && ROOT.id ? ROOT.id : 'body');
  var REPORT = RELAYOUTEMPTYREPORT(LABEL, String((OPTS && OPTS.trigger) || 'direct'));
  REPORT.PASS = LAYOUTSTATE.pass();
  if (!ROOT) {
    REPORT.CONVERGED = false;
    REPORT.REMAINING = [{ KIND: 'root-absent', ELEMENT: LABEL, DETAIL: 'no element' }];
    REPORT.REMAININGTOTAL = 1;
    REPORT.DURATIONMS = RELAYOUTNOW() - START;
    LAYOUTSTATE.last(REPORT);
    return Promise.resolve(REPORT);
  }
  LAYOUTSTATE.lastroot(ROOT);
  REPORT.CONTEXT = CTXPIN || RELAYOUTCONTEXT(ROOT);
  REPORT.MONITORFIT = RELAYOUTFITPASS(REPORT.CONTEXT, FITLISTIN);
  return RENDERNEGOTIATE(ROOT.id || LABEL, OPTS, {}, 0).then(function (NEG) {
    REPORT.APPLIEDTOTAL = RELAYOUTNUM(NEG && NEG.APPLIED, 0);
    REPORT.CONVERGED = !(NEG && NEG.CONVERGED === false);
    REPORT.DURATIONMS = RELAYOUTNOW() - START;
    LAYOUTSTATE.last(REPORT);
    return REPORT;
  });
}

function RELAYOUTPASS(ROOTORID, OPTIONS, CTXPIN) {
  var OPTS = OPTIONS || {};
  var START = RELAYOUTNOW();
  if (LAYOUTSTATE.inpass() === true) {
    var R0 = RELAYOUTEMPTYREPORT(String(ROOTORID || ''), String(OPTS.trigger || 'direct'));
    R0.CONVERGED = false;
    R0.WARNINGS = ['reentry refused'];
    return Promise.resolve(R0);
  }
  LAYOUTSTATE.inpass(true);
  LAYOUTSTATE.bump();
  return sendandawait('OBJECTACTOR', 'OBELIST', {}, 2000, 'RESPONSE')
    .then(function (REPLY) {
      var DRAWN = {};
      var FITLISTIN = [];
      ((REPLY && REPLY.CARDS) || []).forEach(function (C) {
        if (!C || !C.ID) return;
        DRAWN[String(C.ID)] = C;
        if ((C.KIND === 'card' || C.TYPE === 'CARD') && FITMODES.indexOf(C.FIT) !== -1) {
          FITLISTIN.push({ ID: String(C.ID), ORDER: C.FIT, AXIS: C.FITAXIS || '', ENFORCER: C.ENFORCER || null });
        }
      });
      return RELAYOUTRUN(ROOTORID, OPTS, CTXPIN, DRAWN, START, FITLISTIN);
    })
    .then(function (REPORT) { LAYOUTSTATE.inpass(false); return REPORT; },
          function (ERR) { LAYOUTSTATE.inpass(false); throw ERR; });
}

function RELAYOUTSCHEDULE(ROOTORID, OPTIONS) {
  var OPTS = OPTIONS || {};
  if (LAYOUTSTATE.scheduled() !== null) return LAYOUTSTATE.scheduled();
  var TOKEN = 'relayout-' + LAYOUTSTATE.pass() + '-' + RELAYOUTNOW();
  LAYOUTSTATE.scheduled(TOKEN);
  var TARGET = ROOTORID;
  var FAIL = function (E) { LAYOUTSTATE.last({ PASS: LAYOUTSTATE.pass(), ROOT: String(TARGET), ERROR: String(E && E.message ? E.message : E) }); };
  var RUN = function () {
    if (LAYOUTSTATE.scheduled() !== TOKEN) return;
    LAYOUTSTATE.scheduled(null);
    try { Promise.resolve(RELAYOUTPASS(TARGET, OPTS)).catch(FAIL); }
    catch (E) { FAIL(E); }
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(RUN);
  else setTimeout(RUN, 0);
  return TOKEN;
}

function RENDERRELAYOUTAFTER(ENV, MESSAGE) {
  if (!MESSAGE || typeof MESSAGE !== 'object') return ENV;
  var TYPE = String(MESSAGE.TYPE || '');
  if (RELAYOUTTRIGGERTYPES[TYPE] !== 1) return ENV;
  if (MESSAGE.RELAYOUT === 'off') return ENV;
  if (TYPE === 'SETHTML' || TYPE === 'RESTOREBODYHTML' || TYPE === 'CLEAR' || TYPE === 'REMOVE') RELAYOUTRECORDCLEAR();
  if (typeof document !== 'undefined' && document && document.readyState === 'loading') return ENV;
  var TARGETID = MESSAGE.ID || MESSAGE.TARGETID || '';
  if (!TARGETID) return ENV;
  if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('OBJECTACTOR', 'OBECONTENTBUMP') === true && typeof SENDINSTRUCTION === 'function') {
    if (TYPE === 'HTML' || TYPE === 'SETHTML' || TYPE === 'ELEMENTINSERT' || TYPE === 'REMOVE' || TYPE === 'CLEAR') {
      SENDINSTRUCTION('OBJECTACTOR', 'OBECONTENTBUMP', { ID: String(TARGETID) }, GENERATETAG(), 'RENDERACTOR');
    }
  }
  RELAYOUTSCHEDULE(TARGETID, { trigger: TYPE });
  return ENV;
}

function RENDERRELAYOUTWATCH() {
  if (LAYOUTSTATE.watched() === true) return true;
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return false;
  LAYOUTSTATE.watched(true);
  var LASTW = RELAYOUTVIEWPORT().VIEWPORTWIDTH;
  window.addEventListener('resize', function () {
    var NOWW = RELAYOUTVIEWPORT().VIEWPORTWIDTH;
    if (Math.abs(NOWW - LASTW) < 8) return;
    LASTW = NOWW;
    RELAYOUTSCHEDULE(LAYOUTSTATE.lastroot() || 'body', { trigger: 'viewport', force: true });
  });
  window.addEventListener('orientationchange', function () {
    RELAYOUTSCHEDULE(LAYOUTSTATE.lastroot() || 'body', { trigger: 'viewport', force: true });
  });
  return true;
}

var RELAYOUTTYPE;
function RENDERHANDLER_RELAYOUT(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function () { return null; });
  if (!ROOT) return { RESPONSE: { APPLIED: false, SKIPPED: 'element not found: ' + ARGS.ID } };
  var OPTS = ARGS.OPTIONS || {};
  OPTS.trigger = 'RELAYOUT';
  var PINNED = (ARGS.VIEWPORT && typeof ARGS.VIEWPORT === 'object') ? RELAYOUTCONTEXTFROMPIN(ARGS.VIEWPORT, ROOT) : null;
  return RELAYOUTPASS(ROOT, OPTS, PINNED).then(function (R) {
    return { RESPONSE: {
      APPLIED: R.APPLIEDTOTAL, CONVERGED: R.CONVERGED, ITERATIONS: R.ITERATIONS,
      CONTEXT: R.CONTEXT, CENSUS: R.CENSUS, STAGES: R.STAGES, POLICY: R.POLICY, FIT: R.FIT, MONITORFIT: R.MONITORFIT,
      REMAINING: R.REMAINING, REMAININGTOTAL: R.REMAININGTOTAL, WRITTENTOTAL: R.WRITTENTOTAL, WARNINGS: R.WARNINGS
    } };
  });
}

var DOMRESULTTYPE;
var SCRIPTLOADEDTYPE;
var RENDERBEHAVIOR;

function CREATEENQUEUER(TYPE, IDREQUIRED, EXTRAPAYLOADFN) {
  return function () {
    var ARGS = Array.prototype.slice.call(arguments);
    var ID = IDREQUIRED ? ARGS[0] : undefined;
    var REST = IDREQUIRED ? ARGS.slice(1) : ARGS;
    var PAYLOAD = IDREQUIRED ? { ID: ID } : {};
    if (EXTRAPAYLOADFN) {
      var EXTRA = EXTRAPAYLOADFN(REST);
      Object.keys(EXTRA).forEach(function (KEY) { PAYLOAD[KEY] = EXTRA[KEY]; });
    }
    var LASTARG = arguments.length > 0 ? arguments[arguments.length - 1] : null;
    var RESPONSESPEC = (LASTARG && typeof LASTARG === 'object' && (LASTARG.responsetype || LASTARG.responseType)) ? LASTARG : undefined;
    SENDINSTRUCTION('RENDERACTOR', TYPE, PAYLOAD, GENERATETAG(), 'system', RESPONSESPEC);
  };
}

var ENQUEUERENDER = CREATEENQUEUER('RENDER', true, function (REST) { return { RENDERER: REST[0], DATA: REST[1], ENV: REST[2] }; });
var ENQUEUECLEAR = CREATEENQUEUER('CLEAR', true);
var ENQUEUEHTML = CREATEENQUEUER('HTML', true, function (REST) { return { MARKUP: REST[0], APPEND: REST[1] }; });
var ENQUEUEREMOVE = CREATEENQUEUER('REMOVE', true);
var ENQUEUESTYLES = CREATEENQUEUER('SETSTYLES', true, function (REST) { return { STYLES: REST[0] }; });
var ENQUEUESETATTR = CREATEENQUEUER('SETATTR', true, function (REST) { return { NAME: REST[0], VALUE: REST[1] }; });
var ENQUEUETOGGLECLASS = CREATEENQUEUER('TOGGLECLASS', true, function (REST) { return { CLASSNAME: REST[0], FORCE: REST[1] }; });
var ENQUEUECREATEELEMENT = CREATEENQUEUER('CREATEELEMENT', false, function (REST) { return { TAG: REST[0], PROPS: REST[1] }; });
var ENQUEUECREATEDIV = CREATEENQUEUER('CREATEDIV', false);
var ENQUEUECREATEFROMHTML = CREATEENQUEUER('CREATEFROMHTML', false, function (REST) { return { HTML: REST[0] }; });
var ENQUEUEGETHTML = CREATEENQUEUER('GETHTML', true);
var ENQUEUEGETVALUE = CREATEENQUEUER('GETVALUE', true);
var ENQUEUEGETSTYLE = CREATEENQUEUER('GETSTYLE', true);
var ENQUEUEGETPOSITION = CREATEENQUEUER('GETPOSITION', true);
var ENQUEUEGETLAYOUT = CREATEENQUEUER('GETLAYOUT', true);
var ENQUEUESETHTML = CREATEENQUEUER('SETHTML', true, function (REST) { return { VALUE: REST[0] }; });
var ENQUEUESETPOSITION = CREATEENQUEUER('SETPOSITION', true, function (REST) { return { VALUE: REST[0] }; });
var ENQUEUESETSTYLE = CREATEENQUEUER('SETSTYLE', true, function (REST) { return { VALUE: REST[0] }; });
var ENQUEUESETVALUE = CREATEENQUEUER('SETVALUE', true, function (REST) { return { VALUE: REST[0] }; });
var ENQUEUEPROPERTY = CREATEENQUEUER('PROPERTY', true, function (REST) { return { NAME: REST[0], ARGUMENTS: REST[1] }; });
var ENQUEUESETLAYOUT = CREATEENQUEUER('SETLAYOUT', true, function (REST) { return { VALUE: REST[0] }; });
var ENQUEUEGETVIEWPORT = CREATEENQUEUER('GETVIEWPORT', false);
var ENQUEUEGETSCREEN = CREATEENQUEUER('GETSCREEN', false);
var ENQUEUEMATCHMEDIA = CREATEENQUEUER('MATCHMEDIA', false, function (REST) { return { QUERY: REST[0] }; });

var STARTRENDERACTOR = function (OPTIONS) {
  if (OPTIONS !== undefined) {
    var LVL = typeof OPTIONS === 'number' ? OPTIONS : (OPTIONS && OPTIONS.VERBOSITY !== undefined ? OPTIONS.VERBOSITY : (OPTIONS && OPTIONS.VERBOSITYLEVEL));
    if (LVL !== undefined) SETWORLDMAPVERBOSITY(LVL);
  }
  return {
    GETSTATE: function () { return GETACTORSTATE('WORLDMAPACTOR'); },
    DISPATCH: function (MESSAGE) { return DISPATCHTOACTOR('RENDERACTOR', RENDERBEHAVIOR, MESSAGE); }
  };
};

var EXPECTELEMENT = function (ID, TIMEOUT, INTERVAL) {
  if (TIMEOUT === undefined) TIMEOUT = 30000;
  if (INTERVAL === undefined) INTERVAL = 500;
  return new Promise(function (RESOLVE, REJECT) {
    var DOMREFFN = (typeof createdomref === 'function') ? createdomref : function (E) { return E; };
    var EXISTING = document.getElementById(ID);
    if (EXISTING) {
      var ENV = GETACTORSTATE('WORLDMAPACTOR');
      RESOLVE(DOMREFFN(EXISTING, ENV && ENV.RENDER && ENV.RENDER.ACTORREGISTRY));
      return;
    }
    var SAMPLES = 0;
    var INTERVALID = null;
    var TIMEOUTID = null;
    function clearhandles() {
      if (INTERVALID !== null) { clearInterval(INTERVALID); INTERVALID = null; }
      if (TIMEOUTID !== null) { clearTimeout(TIMEOUTID); TIMEOUTID = null; }
    }
    INTERVALID = setInterval(function () {
      SAMPLES = SAMPLES + 1;
      var EL = document.getElementById(ID);
      if (EL) {
        clearhandles();
        var ENVNOW = GETACTORSTATE('WORLDMAPACTOR');
        RESOLVE(DOMREFFN(EL, ENVNOW && ENVNOW.RENDER && ENVNOW.RENDER.ACTORREGISTRY));
      }
    }, INTERVAL);
    TIMEOUTID = setTimeout(function () {
      clearhandles();
      var ERR = new Error('[EXPECTELEMENT] ELEMENT NOT FOUND: ' + ID);
      ERR.diagnostic = { KIND: 'expectelement-timeout', ID: ID, TIMEOUT: TIMEOUT, INTERVAL: INTERVAL, SAMPLES: SAMPLES };
      REJECT(ERR);
    }, TIMEOUT);
  });
};

function renderactorregister() {
  FITMONITORTYPE = messagetype('FITMONITOR', { ID: stringtype(), ORDER: stringtype(), AXIS: optionaltype(stringtype()) });
  LAYOUTFITTYPE = messagetype('LAYOUTFIT', { ID: stringtype(), MODE: stringtype(), AXIS: optionaltype(stringtype()), WIDTH: optionaltype(anytype()), HEIGHT: optionaltype(anytype()), X: optionaltype(anytype()), Y: optionaltype(anytype()) });
  FITLISTTYPE = messagetype('FITLIST', {});
  REGISTERACTORMESSAGE('LAYOUTACTOR', FITMONITORTYPE, RENDERHANDLER_FITMONITOR);
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTFITTYPE, RENDERHANDLER_LAYOUTFIT);
  REGISTERACTORMESSAGE('LAYOUTACTOR', FITLISTTYPE, RENDERHANDLER_FITLIST);
  RELAYOUTTYPE = messagetype('RELAYOUT', { ID: stringtype(), OPTIONS: optionaltype(objecttype()), VIEWPORT: optionaltype(objecttype()) });
  REGISTERACTORMESSAGE('LAYOUTACTOR', RELAYOUTTYPE, RENDERHANDLER_RELAYOUT);
  DOMRESULTTYPE = messagetype('DOMRESULT', {});
  SCRIPTLOADEDTYPE = messagetype('SCRIPTLOADED', {});
  REGISTERMESSAGETYPE(DOMRESULTTYPE);
  REGISTERRESPONSETYPE('DOMRESULT');
  REGISTERMESSAGETYPE(SCRIPTLOADEDTYPE);
  REGISTERRESPONSETYPE('SCRIPTLOADED');
  RENDERBEHAVIOR = makebehaviour('RENDERACTOR');
  REGISTERDISPATCH('RENDERACTOR', RENDERBEHAVIOR);
  REGISTERACTORAFTERHOOK('RENDERACTOR', RENDERRELAYOUTAFTER);
  RENDERRELAYOUTWATCH();
}
