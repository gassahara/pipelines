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
function RELAYOUTRECORDCLEAR() { LAYOUTSTATE.clear(); LAYOUTSIGNALFORGET(''); }

function RELAYOUTSIBLINGS(EL) {
  var P = EL.parentElement;
  var OUT = [];
  if (!P || !P.children) return OUT;
  for (var I = 0; I < P.children.length; I += 1) {
    var S = P.children[I];
    if (S === EL || S.nodeType !== 1) continue;
    if ((S.style || {}).display === 'none') continue;
    if (typeof S.getBoundingClientRect !== 'function') continue;
    OUT.push(S.getBoundingClientRect());
  }
  return OUT;
}

function RELAYOUTCROSS(EL) {
  var SIBS = RELAYOUTSIBLINGS(EL);
  var A = EL.getBoundingClientRect();
  for (var I = 0; I < SIBS.length; I += 1) {
    if (A.left < SIBS[I].right - 1 && SIBS[I].left < A.right - 1 &&
        A.top < SIBS[I].bottom - 1 && SIBS[I].top < A.bottom - 1) return true;
  }
  return false;
}

function RELAYOUTAPPLY() {
  var MOVES = [];
  LAYOUTSIGNALIDS().forEach(function (ID) {
    var EL = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById(ID) : null;
    if (!EL || EL.nodeType !== 1) return;
    var DISP = (EL.style && EL.style.display) ? String(EL.style.display) : '';
    if (DISP === 'none') return;
    if (DISP === '' && typeof getComputedStyle === 'function') {
      try { if (String(getComputedStyle(EL).display) === 'none') return; } catch (IGN) { }
    }
    var BOUNDS = LAYOUTRULESfor(EL, 'bounds');
    var PLACE = LAYOUTPLACEMENTFOR(EL);
    var RULE = PLACE.ABSENT === true ? {} : PLACE.RULE;
    var PARENT = EL.parentElement;
    var PCW = PARENT ? RELAYOUTNUM(PARENT.clientWidth, 0) : 0;
    var PCH = PARENT ? RELAYOUTNUM(PARENT.clientHeight, 0) : 0;
    var VIEW = LAYOUTSIGNALVIEW(ID);
    Object.keys(VIEW).forEach(function (PROP) {
      var RES = LAYOUTSIGNALRESOLVE(ID, PROP);
      if (!RES.WINNER) return;
      var VALUE = RES.WINNER.VALUE;
      var WROTE = null;
      var POLICY = null;
      if (PROP === 'left' || PROP === 'top') {
        var WANT = RELAYOUTNUM(Number(VALUE), null);
        if (WANT === null) return;
        var CURP = RELAYOUTNUM(parseFloat(EL.style[PROP]), 0);
        if (Math.abs(WANT - CURP) < 0.5) return;
        if (typeof RULE.margin === 'number' && RULE.margin > 0) {
          var SELF = PROP === 'left'
            ? RELAYOUTNUM(parseFloat(EL.style.width), 0)
            : RELAYOUTNUM(parseFloat(EL.style.height), 0);
          var SPAN = PROP === 'left' ? PCW : PCH;
          if (WANT < RULE.margin) { WANT = RULE.margin; POLICY = 'margin-clamped'; }
          if (SPAN > 0 && SELF > 0 && WANT + SELF > SPAN - RULE.margin) {
            WANT = Math.max(RULE.margin, Math.round(SPAN - SELF - RULE.margin));
            POLICY = POLICY === null ? 'margin-clamped' : POLICY + '+margin-clamped';
          }
        }
        if (PROP === 'top' && typeof RULE.gap === 'number' && RULE.gap > 0) {
          var SELFH = RELAYOUTNUM(parseFloat(EL.style.height), 0);
          var SIBS = RELAYOUTSIBLINGS(EL);
          var ERECTNOW = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : null;
          var PRECTNOW = (PARENT && typeof PARENT.getBoundingClientRect === 'function') ? PARENT.getBoundingClientRect() : { top: 0 };
          if (ERECTNOW) {
            var ELRELTOP = RELAYOUTNUM(ERECTNOW.top, 0) - RELAYOUTNUM(PRECTNOW.top, 0);
            var GAPGUARD = 0;
            var GAPMOVED = true;
            while (GAPMOVED && GAPGUARD < SIBS.length + 1) {
              GAPGUARD += 1;
              GAPMOVED = false;
              for (var S = 0; S < SIBS.length; S += 1) {
                var SIB = SIBS[S];
                var XOVERLAP = SIB.left < ERECTNOW.right && ERECTNOW.left < SIB.right;
                if (!XOVERLAP) continue;
                var SIBSTYLEBOT = (RELAYOUTNUM(SIB.bottom, 0) - RELAYOUTNUM(PRECTNOW.top, 0)) - ELRELTOP + CURP;
                var SIBSTYLETOP = (RELAYOUTNUM(SIB.top, 0) - RELAYOUTNUM(PRECTNOW.top, 0)) - ELRELTOP + CURP;
                if (SIBSTYLETOP < WANT + SELFH && SIBSTYLEBOT > WANT - RULE.gap && SIBSTYLEBOT + RULE.gap > WANT) {
                  WANT = Math.round(SIBSTYLEBOT + RULE.gap);
                  POLICY = POLICY === null ? 'gap-held' : POLICY + '+gap-held';
                  GAPMOVED = true;
                }
              }
            }
          }
        }
        if (EL.style.position !== 'fixed' && EL.style.position !== 'absolute') EL.style.position = 'relative';
        EL.style.marginLeft = '';
        EL.style.marginRight = '';
        EL.style[PROP] = String(Math.round(WANT)) + 'px';
        if (BOUNDS.overlap === 'ban' && RELAYOUTCROSS(EL)) {
          EL.style[PROP] = String(CURP) + 'px';
          MOVES.push({ ELEMENT: ID, PROPERTY: PROP, ORIGIN: RES.WINNER.ORIGIN, VALUE: null, SCORE: RES.WINNER.SCORE, POLICY: 'overlap-denied' });
          return;
        }
        WROTE = Math.round(WANT);
      } else if (PROP === 'width' || PROP === 'height') {
        var DIM = RELAYOUTNUM(Number(VALUE), null);
        if (DIM === null) return;
        var RAWSTYLE = EL.style[PROP] ? String(EL.style[PROP]) : '';
        var RECTNOW = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : null;
        var CURD = (RAWSTYLE.indexOf('%') !== -1 && RECTNOW)
          ? RELAYOUTNUM(RECTNOW[PROP], 0)
          : RELAYOUTNUM(parseFloat(RAWSTYLE), 0);
        var BASEPARENT = PROP === 'width' ? PCW : PCH;
        if (PROP === 'width' && typeof RULE.span === 'number' && RULE.span > 0 && RULE.span < 100 && BASEPARENT > 0) {
          var SPANLIM = Math.round(BASEPARENT * RULE.span / 100);
          if (DIM > SPANLIM) { DIM = SPANLIM; POLICY = 'span-clamped'; }
        }
        if (typeof RULE.cap === 'number' && RULE.cap > 0 && DIM > RULE.cap) {
          DIM = RULE.cap;
          POLICY = POLICY === null ? 'cap-clamped' : POLICY + '+cap-clamped';
        }
        if (BOUNDS.growcap > 0 && BASEPARENT > 0) {
          var BLIM = Math.round(BASEPARENT * BOUNDS.growcap);
          if (DIM > BLIM && BOUNDS.overflow === 'clamp') {
            DIM = BLIM;
            POLICY = POLICY === null ? 'bounds-clamped' : POLICY + '+bounds-clamped';
          }
        }
        var FLOOR = LAYOUTHARDRULES.MINPX;
        if (LAYOUTHARDINTERACTIVE(EL) && FLOOR < LAYOUTHARDRULES.TARGETPX) FLOOR = LAYOUTHARDRULES.TARGETPX;
        if (DIM < FLOOR) { DIM = FLOOR; POLICY = POLICY === null ? 'hard-floor' : POLICY + '+hard-floor'; }
        DIM = Math.round(DIM);
        if (Math.abs(DIM - CURD) < 0.5) return;
        EL.style[PROP] = String(DIM) + 'px';
        WROTE = DIM;
      } else if (PROP === 'z') {
        var ZV = RELAYOUTNUM(Number(VALUE), 0);
        if (String(EL.style.zIndex || '') === String(ZV)) return;
        EL.style.zIndex = String(ZV);
        WROTE = ZV;
      } else {
        var STYLEPROP = PROP === 'grid-template-columns' ? 'gridTemplateColumns' : (PROP === 'gap' ? 'gap' : (PROP === 'display' ? 'display' : ''));
        if (STYLEPROP.length === 0 || String(EL.style[STYLEPROP]) === String(VALUE)) return;
        EL.style[STYLEPROP] = String(VALUE);
        WROTE = String(VALUE);
      }
      RELAYOUTRECORDPUSH({ ELEMENTID: ID, PROPERTY: PROP, WRITTEN: String(WROTE), PASS: LAYOUTSTATE.pass() });
      MOVES.push({ ELEMENT: ID, PROPERTY: PROP, ORIGIN: RES.WINNER.ORIGIN, VALUE: WROTE, SCORE: RES.WINNER.SCORE, POLICY: POLICY });
    });
  });
  return MOVES;
}

var RELAYOUTTRIGGERTYPES = Object.freeze({
  RENDER: 1, CLEAR: 1, HTML: 1, REMOVE: 1, SETSTYLES: 1, SETATTR: 1, TOGGLECLASS: 1,
  CREATEELEMENT: 1, CREATEDIV: 1, CREATEFROMHTML: 1, SETHTML: 1, SETPOSITION: 1,
  SETSTYLE: 1, SETVALUE: 1, SETLAYOUT: 1, LAYOUTRESIZE: 1, LAYOUTHIDE: 1, LAYOUTSHOW: 1, REWRITESTYLEATTRS: 1, CONSOLIDATESTYLES: 1,
  BOARDLAYOUT: 1, SETACCENT: 1, PALETTEGENERATE: 1,
  ELEMENTBUILD: 1, ELEMENTINSERT: 1, WRITERDETACH: 1, BOARDOF: 1, DRAW: 1,
  CORRECTOVERFLOW: 1, CORRECTSPACING: 1, CORRECTOVERLAP: 1, CORRECTSCROLLABILITY: 1,
  CORRECTCONTROLLEDOVERLAY: 1,
  OPTIMIZECONTRAST: 1, OPTIMIZEHARMONY: 1, OPTIMIZETEXTVISIBILITY: 1, OPTIMIZEBUTTONVISIBILITY: 1,
  RESTOREBODYHTML: 1, LOADSCRIPT: 1, LOADINGINDICATOR: 1, OBJECTFIT: 1
});

function RELAYOUTNOW() { return (typeof Date !== 'undefined' && typeof Date.now === 'function') ? Date.now() : 0; }

function RELAYOUTROOT(ROOTORID) {
  if (ROOTORID && typeof ROOTORID === 'object' && typeof ROOTORID.nodeType === 'number') return ROOTORID;
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return null;
  var id = (typeof ROOTORID === 'string' && ROOTORID.length > 0) ? ROOTORID : 'body';
  if (id === 'body') return document.body || null;
  return document.getElementById(id);
}

function RELAYOUTTAGID(EL) {
  if (!EL || !EL.tagName) return '';
  var tag = String(EL.tagName).toLowerCase();
  return (EL.id ? tag + '#' + EL.id : tag);
}

function RELAYOUTKIDS(EL) {
  var out = [];
  if (!EL || !EL.children) return out;
  for (var i = 0; i < EL.children.length; i += 1) out.push(EL.children[i]);
  return out;
}

function RELAYOUTNUM(V, FALLBACK) {
  var N = Number(V);
  return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK;
}

function RELAYOUTINLINE(EL, PROP) {
  if (!EL || !EL.style) return '';
  var V = EL.style[PROP];
  return (typeof V === 'string') ? V : '';
}

function RELAYOUTSNAPSHOT(EL) {
  if (!EL || !EL.getAttribute) return '';
  var S = EL.getAttribute('style');
  return (typeof S === 'string') ? S : '';
}

function RELAYOUTRESTORE(EL, SNAPSHOT) {
  if (!EL || !EL.setAttribute) return false;
  if (SNAPSHOT === '') {
    if (EL.removeAttribute) EL.removeAttribute('style');
    return true;
  }
  EL.setAttribute('style', SNAPSHOT);
  return true;
}

function RELAYOUTRECORDED(ELEMENTID, PROPERTY) {
  var LIST = LAYOUTSTATE.entries();
  for (var i = LIST.length - 1; i >= 0; i -= 1) {
    if (LIST[i].ELEMENTID === ELEMENTID && LIST[i].PROPERTY === PROPERTY) return LIST[i];
  }
  return null;
}

function RELAYOUTRECORDWRITE(ELEMENTID, PROPERTY, WRITTEN) {
  if (!ELEMENTID) return null;
  RELAYOUTRECORDPUSH({ ELEMENTID: ELEMENTID, PROPERTY: PROPERTY, WRITTEN: WRITTEN, PASS: LAYOUTSTATE.pass() });
  return true;
}

function RELAYOUTVIEWPORT() {
  var DOC = (typeof document !== 'undefined') ? document.documentElement : null;
  var W = DOC ? RELAYOUTNUM(DOC.clientWidth, 0) : 0;
  var H = DOC ? RELAYOUTNUM(DOC.clientHeight, 0) : 0;
  return { VIEWPORTWIDTH: W, VIEWPORTHEIGHT: H };
}

function RELAYOUTCONTEXT(ROOT) {
  var VP = RELAYOUTVIEWPORT();
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : null;
  var SCR = (typeof window !== 'undefined' && window.screen) ? window.screen : {};
  var SPACING = null;
  var CARDMAXWIDTH = null;
  if (SC && typeof SC.computebasespacing === 'function') { try { SPACING = SC.computebasespacing(VP.VIEWPORTWIDTH); } catch (E) { SPACING = null; } }
  if (SC && typeof SC.computecardmaxwidth === 'function') { try { CARDMAXWIDTH = SC.computecardmaxwidth(VP.VIEWPORTWIDTH, 'app-shell'); } catch (E) { CARDMAXWIDTH = null; } }
  var DOCEL = (typeof document !== 'undefined') ? document.documentElement : null;
  var RECT = (ROOT && typeof ROOT.getBoundingClientRect === 'function') ? ROOT.getBoundingClientRect() : { width: 0, height: 0, top: 0, bottom: 0 };
  return {
    VIEWPORTWIDTH: VP.VIEWPORTWIDTH, VIEWPORTHEIGHT: VP.VIEWPORTHEIGHT,
    SCREENWIDTH: RELAYOUTNUM(SCR.width, 0), SCREENHEIGHT: RELAYOUTNUM(SCR.height, 0),
    AVAILWIDTH: RELAYOUTNUM(SCR.availWidth, 0), AVAILHEIGHT: RELAYOUTNUM(SCR.availHeight, 0),
    DPR: RELAYOUTNUM((typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1, 1),
    SCROLLX: RELAYOUTNUM((typeof window !== 'undefined' && window.pageXOffset) ? window.pageXOffset : 0, 0),
    SCROLLY: RELAYOUTNUM((typeof window !== 'undefined' && window.pageYOffset) ? window.pageYOffset : 0, 0),
    DOCUMENTWIDTH: DOCEL ? RELAYOUTNUM(DOCEL.scrollWidth, VP.VIEWPORTWIDTH) : VP.VIEWPORTWIDTH,
    DOCUMENTHEIGHT: DOCEL ? RELAYOUTNUM(DOCEL.scrollHeight, VP.VIEWPORTHEIGHT) : VP.VIEWPORTHEIGHT,
    ROOTWIDTH: RELAYOUTNUM(RECT.width, 0), ROOTHEIGHT: RELAYOUTNUM(RECT.height, 0),
    ROOTBOTTOM: RELAYOUTNUM(RECT.bottom, 0),
    SPACING: SPACING, CARDMAXWIDTH: CARDMAXWIDTH
  };
}

function RELAYOUTCENSUS(ROOT) {
  var OUT = { ELEMENTS: 0, POSITIONED: 0, BUTTONS: 0, TEXT: 0, SCROLLBOXES: 0, IMAGES: 0, DUPLICATEIDS: [], DUPLICATEIDSTOTAL: 0 };
  if (!ROOT) return OUT;
  var STACK = [ROOT];
  var IDS = {};
  while (STACK.length > 0) {
    var EL = STACK.pop();
    if (!EL || EL.nodeType !== 1) continue;
    OUT.ELEMENTS += 1;
    var TAG = String(EL.tagName || '').toLowerCase();
    var S = EL.style || {};
    if (S.position === 'absolute' || S.position === 'fixed') OUT.POSITIONED += 1;
    if (TAG === 'button' || EL.getAttribute('role') === 'button' ||
        (TAG === 'input' && (EL.getAttribute('type') === 'submit' || EL.getAttribute('type') === 'button'))) OUT.BUTTONS += 1;
    if (TAG === 'img' || TAG === 'svg') OUT.IMAGES += 1;
    if (S.overflow === 'auto' || S.overflow === 'scroll') OUT.SCROLLBOXES += 1;
    if (EL.children && EL.children.length === 0 && typeof EL.textContent === 'string' && EL.textContent.length > 0) OUT.TEXT += 1;
    if (EL.id) {
      if (IDS[EL.id] === undefined) IDS[EL.id] = 1;
      else { IDS[EL.id] += 1; if (OUT.DUPLICATEIDS.length < 20 && IDS[EL.id] === 2) OUT.DUPLICATEIDS.push(EL.id); }
    }
    var KIDS = RELAYOUTKIDS(EL);
    for (var i = 0; i < KIDS.length; i += 1) STACK.push(KIDS[i]);
  }
  var KEYS = Object.keys(IDS);
  for (var k = 0; k < KEYS.length; k += 1) { if (IDS[KEYS[k]] > 1) OUT.DUPLICATEIDSTOTAL += 1; }
  return OUT;
}

function RELAYOUTPARENTBOX(EL) {
  var P = EL ? EL.parentElement : null;
  if (!P) return { W: 0, H: 0 };
  var CW = RELAYOUTNUM(P.clientWidth, 0);
  var CH = RELAYOUTNUM(P.clientHeight, 0);
  var S = P.style || {};
  var PL = RELAYOUTNUM(parseFloat(S.paddingLeft), 0), PR = RELAYOUTNUM(parseFloat(S.paddingRight), 0);
  var PT = RELAYOUTNUM(parseFloat(S.paddingTop), 0), PB = RELAYOUTNUM(parseFloat(S.paddingBottom), 0);
  return { W: Math.max(0, CW - PL - PR), H: Math.max(0, CH - PT - PB) };
}

function RELAYOUTINTRINSIC(EL, SC) {
  if (!EL || !EL.getBoundingClientRect) return { W: 0, H: 0 };
  var R = EL.getBoundingClientRect();
  var SW = RELAYOUTNUM(EL.scrollWidth, R.width), SH = RELAYOUTNUM(EL.scrollHeight, R.height);
  return { W: Math.max(RELAYOUTNUM(R.width, 0), SW), H: Math.max(RELAYOUTNUM(R.height, 0), SH) };
}

function RELAYOUTFIXED(EL) {
  if (!EL) return false;
  var W = RELAYOUTINLINE(EL, 'width');
  var H = RELAYOUTINLINE(EL, 'height');
  if (W === '' && H === '') return false;
  if (RELAYOUTRECORDED(EL.id, 'width') !== null) return false;
  if (RELAYOUTRECORDED(EL.id, 'height') !== null) return false;
  return true;
}

function RELAYOUTWRAPPER(EL) {
  if (!EL || !EL.children || EL.children.length !== 1) return false;
  if (EL.id) return false;
  var KID = EL.children[0];
  return KID && KID.nodeType === 1;
}

function RELAYOUTSOLE(EL) {
  var P = EL ? EL.parentElement : null;
  if (!P) return true;
  var KIDS = RELAYOUTKIDS(P);
  var COUNT = 0;
  for (var i = 0; i < KIDS.length; i += 1) {
    var S = KIDS[i].style || {};
    if (S.display === 'none' || S.position === 'absolute' || S.position === 'fixed') continue;
    if (RELAYOUTWRAPPER(KIDS[i])) continue;
    COUNT += 1;
  }
  return COUNT <= 1;
}

function RELAYOUTCONTROL(EL) {
  var TAG = (EL && EL.tagName) ? EL.tagName.toLowerCase() : '';
  return TAG === 'button' || TAG === 'a' || TAG === 'input' || TAG === 'select' ||
    TAG === 'textarea' || TAG === 'label' || TAG === 'span' || TAG === 'img' || TAG === 'svg';
}

function RELAYOUTMEASURE(ROOT, OPTIONS, CTXPIN) {
  var OPTS = OPTIONS || {};
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : null;
  var CTX = CTXPIN || RELAYOUTCONTEXT(ROOT);
  var VW = CTX.VIEWPORTWIDTH, VH = CTX.VIEWPORTHEIGHT;
  var ROWS = [];
  var USED = 0;
  var LASTBOTTOM = 0;
  var TOP = RELAYOUTKIDS(ROOT);
  var ORDER = 0;
  var STACK = [];
  for (var i = TOP.length - 1; i >= 0; i -= 1) STACK.push({ EL: TOP[i], DEPTH: 0 });
  while (STACK.length > 0) {
    var ITEM = STACK.pop();
    var EL = ITEM.EL;
    if (!EL || EL.nodeType !== 1) continue;
    var S = EL.style || {};
    if (S.display === 'none') continue;
    var R = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : null;
    if (!R) continue;
    var W = RELAYOUTNUM(R.width, 0), H = RELAYOUTNUM(R.height, 0);
    if (W <= 0 || H <= 0) continue;
    ORDER += 1;
    var BOX = RELAYOUTPARENTBOX(EL);
    var INT = RELAYOUTINTRINSIC(EL, SC);
    var CLIENTH = RELAYOUTNUM(EL.clientHeight, H);
    var FILL = (CLIENTH > 0) ? Math.round(10000 * Math.min(1, INT.H / CLIENTH)) : 10000;
    var ROW = {
      ORDER: ORDER, ELEMENT: RELAYOUTTAGID(EL), EL: EL,
      WIDTH: Math.round(W), HEIGHT: Math.round(H),
      MINWIDTH: Math.round(INT.W), MINHEIGHT: Math.round(INT.H),
      PARENTWIDTH: Math.round(BOX.W), PARENTHEIGHT: Math.round(BOX.H),
      HEADROOMX: Math.max(0, Math.round(BOX.W - W)),
      HEADROOMY: Math.max(0, Math.round(BOX.H - H)),
      FILL: FILL,
      GROWABLE: (S.width === '') ? true : false,
      STRETCHABLE: !RELAYOUTCONTROL(EL),
      FIXED: RELAYOUTFIXED(EL),
      SOLE: RELAYOUTSOLE(EL),
      SCROLLS: (S.overflow === 'auto' || S.overflow === 'scroll')
    };
    ROWS.push(ROW);
    if (ITEM.DEPTH === 0) {
      var CLIPW = Math.max(0, Math.min(Math.round(W), VW - Math.max(0, Math.round(R.left))));
      var CLIPH = Math.max(0, Math.min(Math.round(H), VH - Math.max(0, Math.round(R.top))));
      USED += CLIPW * CLIPH;
    }
    if (R.bottom > LASTBOTTOM) LASTBOTTOM = Math.round(R.bottom);
    if (ITEM.DEPTH < 6) {
      var KIDS = RELAYOUTKIDS(EL);
      for (var k = KIDS.length - 1; k >= 0; k -= 1) STACK.push({ EL: KIDS[k], DEPTH: ITEM.DEPTH + 1 });
    }
  }
  var VA = VW * VH;
  var BOTTOMGAP = Math.max(0, VH - LASTBOTTOM) * VW;
  var EMPTY = 0;
  for (var r = 0; r < ROWS.length; r += 1) { if (ROWS[r].FILL < RELAYOUTNUM(OPTS.minfill, 5000)) EMPTY += 1; }
  return {
    ROWS: ROWS,
    TOTALS: {
      VIEWPORTAREA: VA, USEDAREA: USED,
      UTILISATION: (VA > 0) ? Math.round(10000 * Math.min(1, USED / VA)) : 0,
      DEADSPACE: Math.max(0, VA - USED), BOTTOMGAP: BOTTOMGAP, EMPTYCOLUMNS: EMPTY
    }
  };
}

function RELAYOUTLADDER(STAGES) {
  var CORRECTS = {
    overflow: (typeof LCCORRECTOVERFLOWDOC === 'function') ? LCCORRECTOVERFLOWDOC : null,
    overlay: (typeof LCCORRECTCONTROLLEDOVERLAYDOC === 'function') ? LCCORRECTCONTROLLEDOVERLAYDOC : null,
    overlap: (typeof LCCORRECTOVERLAPDOC === 'function') ? LCCORRECTOVERLAPDOC : null,
    spacing: (typeof LCCORRECTSPACINGDOC === 'function') ? LCCORRECTSPACINGDOC : null,
    scrollability: (typeof LCCORRECTSCROLLABILITYDOC === 'function') ? LCCORRECTSCROLLABILITYDOC : null,
    legibility: null,
    focus: null
  };
  var ROSTER = (Array.isArray(STAGES) && STAGES.length > 0) ? STAGES : LAYOUTRULESLADDER.slice();
  var ROWS = [];
  for (var i = 0; i < ROSTER.length; i += 1) {
    var NAME = String(ROSTER[i]);
    if (!Object.prototype.hasOwnProperty.call(CORRECTS, NAME)) continue;
    ROWS.push({ NAME: NAME, CORRECT: CORRECTS[NAME] });
  }
  return ROWS;
}

function RELAYOUTAPPLYROW(NAME, ROOT, CTX, OPTS, SC, DRAWN, FITTED) {
  var VP = { WIDTH: CTX.VIEWPORTWIDTH, HEIGHT: CTX.VIEWPORTHEIGHT };
  if (NAME === 'overflow') {
    if (!CTX.SPACING) return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'spacing-model-unavailable' };
    var OF;
    try { OF = LCCORRECTOVERFLOWDOC(ROOT, VP, {}, SC, FITTED); }
    catch (E) { return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'stage-error:' + (E && E.message ? E.message : String(E)) }; }
    return { NAME: NAME, APPLIED: RELAYOUTNUM(OF && OF.applied, 0), CONVERGED: !!(OF && OF.converged), ITERATIONS: 1 };
  }
  if (NAME === 'spacing') {
    var SP;
    try { SP = LCCORRECTSPACINGDOC(ROOT, RELAYOUTNUM(OPTS.mingap, 12), SC, VP, DRAWN); }
    catch (E) { return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'stage-error:' + (E && E.message ? E.message : String(E)) }; }
    return { NAME: NAME, APPLIED: RELAYOUTNUM(SP && SP.applied, 0), CONVERGED: !!(SP && SP.converged), ITERATIONS: 1 };
  }
  if (NAME === 'overlap') {
    var OV;
    try { OV = LCCORRECTOVERLAPDOC(ROOT, VP, DRAWN); }
    catch (E) { return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'stage-error:' + (E && E.message ? E.message : String(E)) }; }
    return { NAME: NAME, APPLIED: RELAYOUTNUM(OV && OV.applied, 0), CONVERGED: !!(OV && OV.converged), ITERATIONS: 1 };
  }
  if (NAME === 'overlay') {
    var OL;
    try { OL = LCCORRECTCONTROLLEDOVERLAYDOC(ROOT, VP); }
    catch (E) { return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'stage-error:' + (E && E.message ? E.message : String(E)) }; }
    return { NAME: NAME, APPLIED: RELAYOUTNUM(OL && OL.applied, 0), CONVERGED: !!(OL && OL.converged), ITERATIONS: 1 };
  }
  if (NAME === 'scrollability') {
    var SM;
    try { SM = LCCORRECTSCROLLABILITYDOC(ROOT, VP); }
    catch (E) { return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'stage-error:' + (E && E.message ? E.message : String(E)) }; }
    return { NAME: NAME, APPLIED: RELAYOUTNUM(SM && SM.applied, 0), CONVERGED: !!(SM && SM.converged), ITERATIONS: 1 };
  }
  if (NAME === 'legibility') {
    if (typeof SUOPTIMIZECONTRAST !== 'function') return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'legibility-helpers-unavailable' };
    if (OPTS.correctlegibility !== true) return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'report-only' };
    var LCOPTS = typeof OPTS.minratio === 'number' ? { minratio: RELAYOUTNUM(OPTS.minratio, 0) } : {};
    var LC = SUOPTIMIZECONTRAST(ROOT, {}, LCOPTS, SC);
    return { NAME: NAME, APPLIED: RELAYOUTNUM(LC, 0), CONVERGED: true, ITERATIONS: 1 };
  }
  if (NAME === 'focus') {
    if (typeof SUCHECKFOCUSVISIBILITY !== 'function') return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'focus-helper-unavailable' };
    var V = SUCHECKFOCUSVISIBILITY(ROOT, SC);
    return { NAME: NAME, APPLIED: 0, CONVERGED: true, ITERATIONS: 1, FOCUSVIOLATIONS: (V && typeof V.length === 'number') ? V.length : 0 };
  }
  return { NAME: NAME, APPLIED: 0, CONVERGED: false, ITERATIONS: 0, SKIPPED: 'unknown-stage' };
}

function RELAYOUTVIOLATIONCOUNT(ROOT, SC, OPTS, CTXPIN) {
  var N = 0;
  if (typeof LCCHECKOVERFLOWDOC === 'function') { try { N += LCCHECKOVERFLOWDOC(ROOT, (CTXPIN ? CTXPIN.VIEWPORTWIDTH : RELAYOUTVIEWPORT().VIEWPORTWIDTH), {}, SC).length; } catch (E) { } }
  if (typeof LCCHECKOVERLAPDOC === 'function') { try { N += LCCHECKOVERLAPDOC(ROOT).length; } catch (E) { } }
  if (typeof LCCHECKSPACINGDOC === 'function') { try { N += LCCHECKSPACINGDOC(ROOT, RELAYOUTNUM(OPTS.mingap, 12), SC).length; } catch (E) { } }
  return N;
}

function RELAYOUTISBOARD(EL) {
  if (!EL || !EL.id) return false;
  return (typeof ELEMENTTYPEOF === 'function' && ELEMENTTYPEOF(EL.id) === 'BOARD');
}

function RELAYOUTPROPOSALS(MEASURED, OPTS, FITTED) {
  var OUT = [];
  var ROWS = MEASURED.ROWS;
  for (var i = 0; i < ROWS.length; i += 1) {
    var R = ROWS[i];
    if (!R.EL || !R.EL.id) { continue; }
    if (FITTED && FITTED[R.EL.id]) continue;
    if (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) {
      var EREC = ELEMENTSTATE.get(String(R.EL.id));
      if (EREC && (EREC.FIT === 'fixed' || EREC.FIT === 'autofit' || EREC.FIT === 'refit')) continue;
    }
    if (RELAYOUTISBOARD(R.EL)) continue;
    var ROWVETO = LAYOUTRULESfor(R.EL, 'veto');
    if (R.FIXED && ROWVETO.fixed !== false) continue;
    if (R.STRETCHABLE === false && ROWVETO.control !== false) continue;
    if (R.HEADROOMX > 0 && R.HEADROOMY > 0) { OUT.push({ KIND: 'extend', ROW: R, FROM: R.HEIGHT, TO: Math.min(R.PARENTHEIGHT, R.MINHEIGHT + RELAYOUTNUM(OPTS.slack, 24)) }); }
    if (R.HEADROOMX > 0) { OUT.push({ KIND: 'stretch', ROW: R, FROM: R.WIDTH, TO: R.PARENTWIDTH }); }
  }
  var ENTRIES = LAYOUTSTATE.entries();
  for (var j = ENTRIES.length - 1; j >= 0; j -= 1) {
    var E = ENTRIES[j];
    if (!E.ELEMENTID) continue;
    var EL = RELAYOUTROOT(E.ELEMENTID);
    if (!EL || EL.nodeType !== 1) continue;
    if (RELAYOUTISBOARD(EL)) continue;
    var BOX = RELAYOUTPARENTBOX(EL);
    var CUR = RELAYOUTNUM((EL.getBoundingClientRect ? EL.getBoundingClientRect().width : 0), 0);
    if (E.PROPERTY === 'width' && BOX.W > 0 && CUR > BOX.W) {
      var SHRINKROW = { ELEMENT: RELAYOUTTAGID(EL), EL: EL, WIDTH: Math.round(CUR), PARENTWIDTH: Math.round(BOX.W), MINWIDTH: 0 };
      OUT.push({ KIND: 'shrink', ROW: SHRINKROW, FROM: Math.round(CUR), TO: Math.round(BOX.W) });
      OUT.push({ KIND: 'reflow', ROW: SHRINKROW, FROM: Math.round(CUR), TO: Math.round(BOX.W) });
    }
  }
  return OUT;
}

function RELAYOUTAPPLYFIT(PROP, OPTS, SC, ROOT, CTX, DRAWN) {
  var R = PROP.ROW;
  var EL = R.EL;
  if (!EL || !EL.style) return { KIND: PROP.KIND, ELEMENT: R.ELEMENT, FROM: PROP.FROM, TO: PROP.TO, GAIN: 0, KEPT: false, REASON: 'element-absent' };
  var SNAPSHOT = RELAYOUTSNAPSHOT(EL);
  var BEFORE = RELAYOUTMEASURE(ROOT, OPTS, CTX).TOTALS.UTILISATION;
  var VIOLBEFORE = RELAYOUTVIOLATIONCOUNT(ROOT, SC, OPTS, CTX);
  var PROPERTY = 'width';
  if (PROP.KIND === 'extend') { PROPERTY = 'height'; }
  if (PROP.KIND === 'shrink') { PROPERTY = 'width'; }
  if (PROP.KIND === 'reflow') { PROPERTY = 'width'; }

  var PROPVETO = LAYOUTRULESfor(EL, 'veto');
  if (DRAWN && DRAWN[EL.id] && PROPVETO.drawn !== false) {
    return { KIND: PROP.KIND, ELEMENT: R.ELEMENT, FROM: PROP.FROM, TO: PROP.FROM, GAIN: 0, KEPT: false, REASON: 'drawn-geometry' };
  }

  var PROPOSAL = LAYOUTSIGNALCLAIM('proposals', EL.id, PROPERTY, PROP.TO, Math.abs(RELAYOUTNUM(PROP.TO, 0) - RELAYOUTNUM(PROP.FROM, 0)));
  if (PROPOSAL.MINE !== true) {
    return { KIND: PROP.KIND, ELEMENT: R.ELEMENT, FROM: PROP.FROM, TO: PROP.FROM, GAIN: 0, KEPT: false, REASON: 'negotiated:' + (PROPOSAL.WINNER ? PROPOSAL.WINNER.ORIGIN : 'none') };
  }

  if (PROP.KIND === 'stretch') {
    EL.style.width = (PROP.TO > 0) ? PROP.TO + 'px' : '100%';
  } else if (PROP.KIND === 'extend') {
    EL.style.height = (PROP.TO > 0) ? PROP.TO + 'px' : 'auto';
  } else if (PROP.KIND === 'shrink' || PROP.KIND === 'reflow') {
    EL.style.width = (PROP.TO > 0) ? PROP.TO + 'px' : 'auto';
  }
  var AFTER = RELAYOUTMEASURE(ROOT, OPTS, CTX).TOTALS.UTILISATION;
  var GAIN = AFTER - BEFORE;
  var VIOLAFTER = RELAYOUTVIOLATIONCOUNT(ROOT, SC, OPTS, CTX);
  var GUARD = LAYOUTRULESfor(EL, 'guard');
  var KEEP = (GUARD.keep === 'violations-only')
    ? (VIOLAFTER <= VIOLBEFORE)
    : (GAIN >= RELAYOUTNUM(OPTS.mingain, 200)) && (VIOLAFTER <= VIOLBEFORE);
  if (PROP.KIND === 'shrink') KEEP = (VIOLAFTER <= VIOLBEFORE);
  if (!KEEP) {
    RELAYOUTRESTORE(EL, SNAPSHOT);
    LAYOUTSIGNALFORGET(EL.id, PROPERTY, 'proposals');
    return { KIND: PROP.KIND, ELEMENT: R.ELEMENT, FROM: PROP.FROM, TO: PROP.TO, GAIN: GAIN, KEPT: false, REASON: (GAIN < RELAYOUTNUM(OPTS.mingain, 200)) ? 'below-mingain' : 'new-violation' };
  }
  RELAYOUTRECORDWRITE(EL.id, PROPERTY, RELAYOUTSNAPSHOT(EL));
  return { KIND: PROP.KIND, ELEMENT: R.ELEMENT, FROM: PROP.FROM, TO: PROP.TO, GAIN: GAIN, KEPT: true, ORDER: null };
}

var FITAXES = Object.freeze(['horizontal', 'vertical', 'both']);
var FITMODES = Object.freeze(['fixed', 'autofit', 'refit']);

function FITREGISTER(ID, ORDER, AXIS) {
  if (typeof ID !== 'string' || ID.length === 0) return { APPLIED: false, REASON: 'id-absent' };
  if (FITMODES.indexOf(ORDER) === -1) return { APPLIED: false, REASON: 'order-unknown' };
  var AX = (typeof AXIS === 'string' && AXIS.length > 0) ? AXIS : 'both';
  if (ORDER === 'autofit' && FITAXES.indexOf(AX) === -1) return { APPLIED: false, REASON: 'axis-unknown' };
  var ENTRY = LAYOUTSTATE.fitset(ID, { ID: ID, ORDER: ORDER, AXIS: ORDER === 'autofit' ? AX : '' });
  return { APPLIED: true, ID: ENTRY.ID, ORDER: ENTRY.ORDER, AXIS: ENTRY.AXIS };
}

function FITUNREGISTER(ID) {
  return LAYOUTSTATE.fitdrop(String(ID));
}

function FITCONTENT(EL) {
  var R = (EL.getBoundingClientRect && typeof EL.getBoundingClientRect === 'function')
    ? EL.getBoundingClientRect() : { width: 0, height: 0, left: 0, top: 0, right: 0, bottom: 0 };
  var intrinsic = (typeof objectmeasurecontent === 'function') ? objectmeasurecontent(EL, 0, 0, null) : null;
  if (intrinsic !== null && intrinsic.COUNT === 0) {
    return {
      W: 0, H: 0, EMPTY: true,
      LEFT: RELAYOUTNUM(R.left, 0), TOP: RELAYOUTNUM(R.top, 0),
      RIGHT: RELAYOUTNUM(R.right, 0), BOTTOM: RELAYOUTNUM(R.bottom, 0),
      CURW: RELAYOUTNUM(R.width, 0), CURH: RELAYOUTNUM(R.height, 0)
    };
  }
  var SW = intrinsic && intrinsic.WIDTH > 0 ? intrinsic.WIDTH : RELAYOUTNUM(EL.scrollWidth, R.width);
  var SH = intrinsic && intrinsic.HEIGHT > 0 ? intrinsic.HEIGHT : RELAYOUTNUM(EL.scrollHeight, R.height);
  return {
    W: Math.ceil(SW),
    H: Math.ceil(SH),
    EMPTY: false,
    LEFT: RELAYOUTNUM(R.left, 0), TOP: RELAYOUTNUM(R.top, 0),
    RIGHT: RELAYOUTNUM(R.right, 0), BOTTOM: RELAYOUTNUM(R.bottom, 0),
    CURW: RELAYOUTNUM(R.width, 0), CURH: RELAYOUTNUM(R.height, 0)
  };
}

function FITAUTOFIT(EL, AXIS, CTX, FITRULES) {
  var C = FITCONTENT(EL);
  if (C.CURW <= 0 && C.CURH <= 0) return { ORDER: 'autofit', ELEMENT: EL.id, AXIS: AXIS, KEPT: false, REASON: 'element-hidden' };
  if (C.EMPTY === true || C.W <= 0 || C.H <= 0) return { ORDER: 'autofit', ELEMENT: EL.id, AXIS: AXIS, KEPT: false, REASON: 'empty-content' };
  var VW = RELAYOUTNUM(CTX.VIEWPORTWIDTH, 0);
  var availW = Math.max(0, VW - Math.max(0, C.LEFT));
  if (EL.parentElement && typeof EL.parentElement.getBoundingClientRect === 'function') {
    var PR = EL.parentElement.getBoundingClientRect();
    var PW = RELAYOUTNUM(PR && PR.width, 0);
    if (PW > 0) {
      var parentAvailW = Math.max(0, RELAYOUTNUM(PR.right, RELAYOUTNUM(PR.left, 0) + PW) - Math.max(0, C.LEFT));
      availW = availW > 0 ? Math.min(availW, parentAvailW) : parentAvailW;
    }
  }
  var CLAMP = !FITRULES || FITRULES.clampviewport !== false;
  var RAWW = EL.style.width ? String(EL.style.width) : '';
  var RAWH = EL.style.height ? String(EL.style.height) : '';
  var CURW = (RAWW.indexOf('%') !== -1) ? C.CURW : RELAYOUTNUM(parseFloat(RAWW), C.CURW);
  var CURH = (RAWH.indexOf('%') !== -1) ? C.CURH : RELAYOUTNUM(parseFloat(RAWH), C.CURH);
  var WANT = [];
  if (AXIS === 'horizontal' || AXIS === 'both') {
    var W = Math.round(Math.max(1, (CLAMP && availW > 0) ? Math.min(C.W, availW) : C.W));
    if (Math.abs(W - CURW) > 1) {
      if (LAYOUTSIGNALPOST('fit', EL.id, 'width', W, Math.abs(Math.round(C.W - C.CURW)))) WANT.push('want-width:' + W);
    }
  }
  if (AXIS === 'vertical' || AXIS === 'both') {
    var H = Math.round(Math.max(1, C.H));
    if (Math.abs(H - CURH) > 1) {
      if (LAYOUTSIGNALPOST('fit', EL.id, 'height', H, Math.abs(Math.round(C.H - C.CURH)))) WANT.push('want-height:' + H);
    }
  }
  return { ORDER: 'autofit', ELEMENT: EL.id, AXIS: AXIS, CONTENTW: C.W, CONTENTH: C.H, WANT: WANT, KEPT: WANT.length > 0 };
}

function FITSIBLINGS(EL) {
  var P = EL.parentElement;
  if (!P) return [];
  var KIDS = RELAYOUTKIDS(P);
  var OUT = [];
  for (var i = 0; i < KIDS.length; i += 1) {
    var K = KIDS[i];
    if (K === EL || !K.id || !K.style || K.style.display === 'none') continue;
    if (typeof K.getBoundingClientRect !== 'function') continue;
    OUT.push({ EL: K, R: K.getBoundingClientRect() });
  }
  return OUT;
}

function FITREFIT(EL, CTX, FITSNAP, FITRULES) {
  var C = FITCONTENT(EL);
  if (C.CURW <= 0 && C.CURH <= 0) return { ORDER: 'refit', ELEMENT: EL.id, KEPT: false, REASON: 'element-hidden', ACTIONS: [] };
  if (C.EMPTY === true || C.W <= 0 || C.H <= 0) return { ORDER: 'refit', ELEMENT: EL.id, KEPT: false, REASON: 'empty-content', ACTIONS: [] };
  var BESIDE = (FITRULES && FITRULES.beside) ? FITRULES.beside : 'adaptive';
  var REFLOWGAP = (FITRULES && typeof FITRULES.reflowgap === 'number') ? FITRULES.reflowgap : 8;
  var PUSH = (FITRULES && FITRULES.push === 'flow') ? 'flow' : 'siblings';
  var growH = Math.round(C.H - C.CURH);
  var growW = Math.round(C.W - C.CURW);
  var ALLOWSHRINK = !(FITRULES && FITRULES.allowShrink === false);
  var ACTIONS = [];
  var needH = ALLOWSHRINK ? (Math.abs(growH) > 1) : (growH > 0);
  var needW = ALLOWSHRINK ? (Math.abs(growW) > 1) : (growW > 0);
  if (!needH && !needW) return { ORDER: 'refit', ELEMENT: EL.id, KEPT: false, REASON: 'content-fits', ACTIONS: ACTIONS };
  if (needH && LAYOUTSIGNALPOST('fit', EL.id, 'height', C.H, Math.abs(growH))) ACTIONS.push('want-height:' + C.H);
  if (needW && LAYOUTSIGNALPOST('fit', EL.id, 'width', C.W, Math.abs(growW))) ACTIONS.push('want-width:' + C.W);
  if (PUSH === 'flow') return { ORDER: 'refit', ELEMENT: EL.id, KEPT: ACTIONS.length > 0, GROWH: growH, GROWW: growW, ACTIONS: ACTIONS, SIBLINGS: 'flow' };
  var newBottom = C.TOP + C.H;
  var newRight = C.LEFT + C.W;
  var PR = (EL.parentElement && typeof EL.parentElement.getBoundingClientRect === 'function')
    ? EL.parentElement.getBoundingClientRect() : null;
  var containerRight = RELAYOUTNUM(CTX.VIEWPORTWIDTH, 0);
  if (PR && RELAYOUTNUM(PR.width, 0) > 0) {
    var pRight = RELAYOUTNUM(PR.right, RELAYOUTNUM(PR.left, 0) + RELAYOUTNUM(PR.width, 0));
    containerRight = containerRight > 0 ? Math.min(containerRight, pRight) : pRight;
  }
  var SIBS = FITSIBLINGS(EL);
  for (var i = 0; i < SIBS.length; i += 1) {
    var SEL = SIBS[i].EL;
    var SR = SIBS[i].R;
    var below = SR.top >= C.BOTTOM - 1;
    var beside = SR.top < C.BOTTOM - 1 && SR.left >= C.RIGHT - 1;
    var horizOverlap = SR.left < newRight && (SR.left + SR.width) > C.LEFT;
    var rawTop = SEL.style.top ? String(SEL.style.top) : '';
    var rawLeft = SEL.style.left ? String(SEL.style.left) : '';
    var CURT = rawTop.indexOf('%') !== -1 && PR
      ? RELAYOUTNUM(SR.top - RELAYOUTNUM(PR.top, 0), 0)
      : RELAYOUTNUM(parseFloat(rawTop), 0);
    var CURL = rawLeft.indexOf('%') !== -1 && PR
      ? RELAYOUTNUM(SR.left - RELAYOUTNUM(PR.left, 0), 0)
      : RELAYOUTNUM(parseFloat(rawLeft), 0);
    if (below && horizOverlap && growH > 0) {
      if (LAYOUTSIGNALPOST('flowmove', SEL.id, 'top', Math.round(CURT + growH), growH)) ACTIONS.push('push-down:' + SEL.id + ':' + Math.round(CURT + growH));
      continue;
    }
    if (beside && growW > 0) {
      var bothRefit = FITSNAP && FITSNAP[SEL.id] && FITSNAP[SEL.id].ORDER === 'refit';
      var nextLeft = Math.max(SR.left, newRight + REFLOWGAP);
      var availW = Math.max(0, containerRight - nextLeft);
      var REFLOW = (BESIDE === 'reflow') || (BESIDE === 'shrink' ? false : (bothRefit === true || availW < 1));
      if (REFLOW === true) {
        var NEWT = Math.round(CURT + (newBottom + REFLOWGAP - SR.top));
        var NEWL = Math.round(CURL + (C.LEFT - SR.left));
        if (LAYOUTSIGNALPOST('flowmove', SEL.id, 'top', NEWT, Math.max(0, Math.round(newBottom + REFLOWGAP - SR.top)))) ACTIONS.push('reflow-top:' + SEL.id + ':' + NEWT);
        if (LAYOUTSIGNALPOST('flowmove', SEL.id, 'left', NEWL, Math.abs(Math.round(C.LEFT - SR.left)))) ACTIONS.push('reflow-left:' + SEL.id + ':' + NEWL);
      } else {
        var shiftX = Math.round(nextLeft - SR.left);
        if (shiftX > 0 && LAYOUTSIGNALPOST('flowmove', SEL.id, 'left', Math.round(CURL + shiftX), shiftX)) {
          ACTIONS.push('shift-beside:' + SEL.id + ':' + Math.round(CURL + shiftX));
        }
        var RESIW = Math.max(1, Math.round(availW));
        var CURW = RELAYOUTNUM(parseFloat(SEL.style.width), Math.round(SR.width));
        if (LAYOUTSIGNALPOST('flowmove', SEL.id, 'width', RESIW, Math.abs(Math.round(CURW - RESIW)))) ACTIONS.push('resize-beside:' + SEL.id + ':' + RESIW);
      }
    }
  }
  return { ORDER: 'refit', ELEMENT: EL.id, KEPT: ACTIONS.length > 0, GROWH: growH, GROWW: growW, ACTIONS: ACTIONS };
}

function RELAYOUTCARDREFLOW(EL) {
  var ACTIONS = [];
  if (!EL || !EL.id || typeof FITCONTENT !== 'function') return ACTIONS;
  var C = FITCONTENT(EL);
  if (C.CURW <= 0 && C.CURH <= 0) return ACTIONS;
  var GAP = 8;
  var SIBS = FITSIBLINGS(EL);
  for (var i = 0; i < SIBS.length; i += 1) {
    var SEL = SIBS[i].EL;
    var SR = SIBS[i].R;
    var HORIZ = SR.left < C.RIGHT && (SR.left + SR.width) > C.LEFT;
    var VERT = SR.top < C.BOTTOM && (SR.top + SR.height) > C.TOP;
    if (!(HORIZ && VERT)) continue;
    var WASBELOW = SR.top >= C.TOP;
    var CURT = RELAYOUTNUM(parseFloat(SEL.style.top ? String(SEL.style.top) : ''), 0);
    var CURL = RELAYOUTNUM(parseFloat(SEL.style.left ? String(SEL.style.left) : ''), 0);
    if (WASBELOW) {
      var DELT = Math.round(C.BOTTOM + GAP - SR.top);
      if (DELT > 0 && LAYOUTSIGNALPOST('flowmove', SEL.id, 'top', Math.round(CURT + DELT), DELT)) ACTIONS.push('push-down:' + SEL.id);
    } else {
      var DELL = Math.round(C.RIGHT + GAP - SR.left);
      if (DELL > 0 && LAYOUTSIGNALPOST('flowmove', SEL.id, 'left', Math.round(CURL + DELL), DELL)) ACTIONS.push('shift-beside:' + SEL.id);
    }
  }
  return ACTIONS;
}

function RELAYOUTFITPASS(CTX, FITLIST) {
  var ENTRIES = Array.isArray(FITLIST) ? FITLIST : [];
  var FITSNAP = ENTRIES.reduce(function (ACC, F) {
    if (F && F.ID) ACC[String(F.ID)] = F;
    return ACC;
  }, {});
  return ENTRIES.map(function (ENTRY) {
    var EL = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById(ENTRY.ID) : null;
    if (!EL || EL.nodeType !== 1) return { ORDER: ENTRY.ORDER, ELEMENT: ENTRY.ID, KEPT: false, REASON: 'element-absent' };
    var FRULES = ENTRY.ENFORCER ? {
      clampviewport: ENTRY.ENFORCER.CLAMPVIEWPORT,
      beside: ENTRY.ENFORCER.BESIDE,
      reflowgap: ENTRY.ENFORCER.REFLOWGAP,
      push: ENTRY.ENFORCER.PUSH,
      allowShrink: ENTRY.ENFORCER.ALLOWSHRINK
    } : LAYOUTRULESfor(EL, 'fit');
    if (ENTRY.ORDER === 'fixed') {
      LAYOUTSIGNALFORGET(EL.id, null, 'fit');
      LAYOUTSIGNALFORGET(EL.id, null, 'flowmove');
      return { ORDER: 'fixed', ELEMENT: EL.id, KEPT: false, REASON: 'fixed-anchor' };
    }
    if (ENTRY.ORDER === 'autofit') return FITAUTOFIT(EL, ENTRY.AXIS, CTX, FRULES);
    return FITREFIT(EL, CTX, FITSNAP, FRULES);
  });
}

var FITMONITORTYPE;

function RENDERHANDLER_FITMONITOR(ENV, ARGS) {
  if (typeof ACTORTYPEBOUND !== 'function' || ACTORTYPEBOUND('OBJECTACTOR', 'OBEUPDATE') !== true || typeof sendandawait !== 'function') {
    return { RESPONSE: { APPLIED: false, REASON: 'objectactor-unavailable' } };
  }
  return sendandawait('OBJECTACTOR', 'OBEUPDATE', {
    ID: String(ARGS.ID), FIT: ARGS.ORDER, FITAXIS: ARGS.AXIS
  }, (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000, 'RESPONSE')
    .then(function (REPLY) { return { RESPONSE: REPLY }; })
    .catch(function (ERR) { return { RESPONSE: { APPLIED: false, ERROR: ERR.message || String(ERR) } }; });
}

var LAYOUTFITTYPE;

function RENDERHANDLER_LAYOUTFIT(ENV, ARGS) {
  if (typeof ACTORTYPEBOUND !== 'function' || ACTORTYPEBOUND('RENDERACTOR', 'OBJECTFIT') !== true || typeof sendandawait !== 'function') {
    return { RESPONSE: { APPLIED: false, REASON: 'objectfit-unavailable' } };
  }
  return sendandawait('RENDERACTOR', 'OBJECTFIT', {
    ID: String(ARGS.ID), MODE: ARGS.MODE, AXIS: ARGS.AXIS,
    WIDTH: ARGS.WIDTH, HEIGHT: ARGS.HEIGHT, X: ARGS.X, Y: ARGS.Y
  }, (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000, 'DOMRESULT')
    .then(function (REPLY) { return { RESPONSE: REPLY }; })
    .catch(function (ERR) { return { RESPONSE: { APPLIED: false, ERROR: ERR.message || String(ERR) } }; });
}

var FITLISTTYPE;

function RENDERHANDLER_FITLIST(ENV, ARGS) {
  if (typeof ACTORTYPEBOUND !== 'function' || ACTORTYPEBOUND('OBJECTACTOR', 'OBELIST') !== true || typeof sendandawait !== 'function') {
    return { RESPONSE: { CARDS: [], COUNT: 0 } };
  }
  return sendandawait('OBJECTACTOR', 'OBELIST', {}, 2000, 'RESPONSE')
    .then(function (REPLY) {
      var CARDS = ((REPLY && REPLY.CARDS) || []).filter(function (C) {
        return C && (C.KIND === 'card' || C.TYPE === 'CARD') && FITMODES.indexOf(C.FIT) !== -1;
      }).map(function (C) {
        return { ID: String(C.ID), ORDER: C.FIT, AXIS: C.FITAXIS || '', ENFORCER: C.ENFORCER || null };
      });
      return { RESPONSE: { CARDS: CARDS, COUNT: CARDS.length } };
    })
    .catch(function () { return { RESPONSE: { CARDS: [], COUNT: 0 } }; });
}

function RELAYOUTEMPTYREPORT(ROOTLABEL, TRIGGER) {
  return {
    PASS: LAYOUTSTATE.pass(), ROOT: ROOTLABEL, TRIGGER: TRIGGER, DURATIONMS: 0,
    CONTEXT: { UTILISATIONBEFORE: 0, UTILISATIONAFTER: 0 },
    CENSUS: { ELEMENTS: 0, POSITIONED: 0, BUTTONS: 0, TEXT: 0, SCROLLBOXES: 0, IMAGES: 0, DUPLICATEIDS: [], DUPLICATEIDSTOTAL: 0 },
    MONITORFIT: [],
    POLICY: [],
    FIT: [], FITKEPT: 0, FITROLLEDBACK: 0, FITWITHDRAWN: 0,
    STAGES: [], APPLIED: { overflow: 0, overlay: 0, overlap: 0, spacing: 0, scrollability: 0, legibility: 0, focus: 0 },
    APPLIEDTOTAL: 0, CONVERGED: false, ITERATIONS: 0,
    WRITTEN: [], WRITTENTOTAL: 0, COLLISIONS: [], MOVEMENTS: [], NEGOTIATIONROUNDS: 0,
    REMAINING: [], REMAININGTOTAL: 0, WARNINGS: []
  };
}

function RELAYOUTCONTEXTFROMPIN(PIN, ROOT) {
  var W = RELAYOUTNUM(PIN && PIN.WIDTH, 0);
  var H = RELAYOUTNUM(PIN && PIN.HEIGHT, W);
  var RECT = (ROOT && ROOT.getBoundingClientRect) ? ROOT.getBoundingClientRect() : { width: 0, height: 0 };
  return {
    VIEWPORTWIDTH: W, VIEWPORTHEIGHT: H,
    SCREENWIDTH: W, SCREENHEIGHT: H, AVAILWIDTH: W, AVAILHEIGHT: H,
    DPR: 1, SCROLLX: 0, SCROLLY: 0,
    DOCUMENTWIDTH: W, DOCUMENTHEIGHT: H,
    ROOTWIDTH: RELAYOUTNUM(RECT.width, 0), ROOTHEIGHT: RELAYOUTNUM(RECT.height, 0),
    ROOTBOTTOM: RELAYOUTNUM(RECT.bottom, 0),
    SPACING: null, CARDMAXWIDTH: null, PINNED: true
  };
}

function RELAYOUTRUN(ROOTORID, OPTS, CTXPIN, DRAWN, START, FITLISTIN) {
  var ROOT = RELAYOUTROOT(ROOTORID);
  var REPORT = RELAYOUTEMPTYREPORT((typeof ROOTORID === 'string') ? ROOTORID : 'body', String(OPTS.trigger || 'direct'));
  REPORT.PASS = LAYOUTSTATE.pass();
  if (!ROOT) {
    REPORT.REMAINING = [{ KIND: 'root-absent', ELEMENT: String(ROOTORID || ''), DETAIL: 'no element' }];
    REPORT.REMAININGTOTAL = 1;
    REPORT.DURATIONMS = RELAYOUTNOW() - START;
    LAYOUTSTATE.last(REPORT);
    return REPORT;
  }
  LAYOUTSTATE.lastroot(ROOT);
  var RULES = LAYOUTRULESmerge(ROOT);
  LAYOUTSIGNALRESET();
  var BUDGET = RULES.budget;
  var PASSOPTS = {};
  Object.keys(OPTS).forEach(function (K) { PASSOPTS[K] = OPTS[K]; });
  ['slack', 'mingap', 'mingain', 'minfill', 'passes'].forEach(function (K) {
    if (PASSOPTS[K] === undefined) PASSOPTS[K] = BUDGET[K];
  });
  OPTS = PASSOPTS;
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : null;
  var CTX = CTXPIN || RELAYOUTCONTEXT(ROOT);
  var RECAST = {
    BOARDWIDTH: RELAYOUTNUM(CTX.ROOTWIDTH, 0),
    BOARDHEIGHT: RELAYOUTNUM(CTX.ROOTHEIGHT, 0),
    VIEWPORTWIDTH: RELAYOUTNUM(CTX.VIEWPORTWIDTH, 0),
    VIEWPORTHEIGHT: RELAYOUTNUM(CTX.VIEWPORTHEIGHT, 0)
  };
  return (typeof sendandawait === 'function'
    ? sendandawait('OBJECTACTOR', 'OBEDIMENSION', RECAST, 2000, 'RESPONSE')
    : Promise.resolve(null)
  ).then(function (ANSWER) {
    REPORT.RECAST = (ANSWER && typeof ANSWER === 'object') ? ANSWER : { RECAST: 0 };
    if (ROOT.id && typeof BOARDTRICKLEDOWN === 'function' && typeof ELEMENTTYPEOF === 'function' && ELEMENTTYPEOF(ROOT.id) === 'BOARD') {
      BOARDTRICKLEDOWN(ROOT.id);
    }
    var FITLIST = (Array.isArray(FITLISTIN) ? FITLISTIN : []).filter(function (F) { return F && F.ID && FITMODES.indexOf(F.ORDER) !== -1; });
    var FITTED = {};
    FITLIST.forEach(function (F) { FITTED[String(F.ID)] = F; });
    var CENSUS = RELAYOUTCENSUS(ROOT);
    var MEASURED = RELAYOUTMEASURE(ROOT, OPTS);
    var UB = MEASURED.TOTALS.UTILISATION;
    REPORT.CONTEXT = CTX;
    REPORT.CONTEXT.UTILISATIONBEFORE = UB;
    REPORT.CONTEXT.UTILISATIONAFTER = UB;
    REPORT.CENSUS = CENSUS;
    for (var u = 0; u < MEASURED.ROWS.length; u += 1) {
      if (!MEASURED.ROWS[u].EL || !MEASURED.ROWS[u].EL.id) REPORT.WARNINGS.push('unaddressable:' + MEASURED.ROWS[u].ELEMENT);
    }
    REPORT.CONTEXT.VIEWPORTAREA = MEASURED.TOTALS.VIEWPORTAREA;
    REPORT.CONTEXT.USEDAREA = MEASURED.TOTALS.USEDAREA;
    REPORT.CONTEXT.DEADSPACE = MEASURED.TOTALS.DEADSPACE;
    REPORT.CONTEXT.BOTTOMGAP = MEASURED.TOTALS.BOTTOMGAP;
    REPORT.CONTEXT.EMPTYCOLUMNS = MEASURED.TOTALS.EMPTYCOLUMNS;
    if (!CTX.SPACING) REPORT.WARNINGS.push('spacing-model-unavailable');
    REPORT.POLICY = (typeof STYLERULESREAPPLY === 'function') ? STYLERULESREAPPLY() : [];
    var KINDS = (Object.prototype.toString.call(OPTS.kinds) === '[object Array]') ? OPTS.kinds : null;
    if (OPTS.correct !== false) {
      var PROPOSALS = RELAYOUTPROPOSALS(MEASURED, OPTS, FITTED);
      for (var p = 0; p < PROPOSALS.length; p += 1) {
        if (KINDS !== null && KINDS.indexOf(PROPOSALS[p].KIND) === -1) continue;
        var RESULT = RELAYOUTAPPLYFIT(PROPOSALS[p], OPTS, SC, ROOT, CTX, DRAWN);
        REPORT.FIT.push(RESULT);
        if (RESULT.KEPT) REPORT.FITKEPT += 1; else REPORT.FITROLLEDBACK += 1;
      }
    }
    var LADDER = RELAYOUTLADDER(RULES.ladder.stages);
    var PASSES = Math.max(1, Math.min(4, RELAYOUTNUM(OPTS.passes, 2)));
    var ROUND = 0;
    while (ROUND < PASSES) {
      var ANYAPPLIED = 0;
      for (var l = 0; l < LADDER.length; l += 1) {
        var ROW = LADDER[l];
        if (KINDS !== null && KINDS.indexOf(ROW.NAME) === -1) continue;
        if (ROW.CORRECT === null) { REPORT.STAGES.push(RELAYOUTAPPLYROW(ROW.NAME, ROOT, CTX, OPTS, SC, DRAWN, FITTED)); continue; }
        var STAGE = RELAYOUTAPPLYROW(ROW.NAME, ROOT, CTX, OPTS, SC, DRAWN, FITTED);
        REPORT.STAGES.push(STAGE);
        ANYAPPLIED += STAGE.APPLIED;
      }
      ROUND += 1;
      if (ANYAPPLIED === 0) break;
    }
    REPORT.ITERATIONS = ROUND;
    var APPLIED = { overflow: 0, overlay: 0, overlap: 0, spacing: 0, scrollability: 0, legibility: 0, focus: 0 };
    var TOTAL = 0;
    for (var s = 0; s < REPORT.STAGES.length; s += 1) {
      var ST = REPORT.STAGES[s];
      if (APPLIED[ST.NAME] === undefined) APPLIED[ST.NAME] = 0;
      APPLIED[ST.NAME] += RELAYOUTNUM(ST.APPLIED, 0);
      TOTAL += RELAYOUTNUM(ST.APPLIED, 0);
      if (ST.SKIPPED) REPORT.WARNINGS.push(ST.NAME + ':' + ST.SKIPPED);
    }
    REPORT.APPLIED = APPLIED;
    REPORT.APPLIEDTOTAL = TOTAL;
    REPORT.MONITORFIT = RELAYOUTFITPASS(CTX, FITLIST);
    REPORT.MOVEMENTS = RELAYOUTAPPLY();
    REPORT.NEGOTIATIONROUNDS = 1;
    while (REPORT.NEGOTIATIONROUNDS < 4 &&
           REPORT.MOVEMENTS.some(function (M) { return M.VALUE !== null; })) {
      REPORT.MONITORFIT = RELAYOUTFITPASS(CTX, FITLIST);
      REPORT.MOVEMENTS = RELAYOUTAPPLY();
      REPORT.NEGOTIATIONROUNDS += 1;
    }
    var REMEASURED = RELAYOUTMEASURE(ROOT, OPTS);
    REPORT.CONTEXT.UTILISATIONAFTER = REMEASURED.TOTALS.UTILISATION;
    REPORT.CONVERGED = (RELAYOUTVIOLATIONCOUNT(ROOT, SC, OPTS) === 0);
    var WCOUNT = 0;
    for (var w = 0; w < RELAYOUTRECORDENTRIES().length; w += 1) {
      var REC = RELAYOUTRECORDENTRIES()[w];
      if (REC.PASS !== LAYOUTSTATE.pass()) continue;
      if (REPORT.WRITTEN.length < 200) REPORT.WRITTEN.push({ ELEMENT: REC.ELEMENTID, PROPERTY: REC.PROPERTY, VALUE: REC.WRITTEN });
      WCOUNT += 1;
    }
    REPORT.WRITTENTOTAL = WCOUNT;
    REPORT.COLLISIONS = LAYOUTSIGNALREPORT();
    if (!REPORT.CONVERGED) {
      REPORT.REMAINING = [{ KIND: 'violations', ELEMENT: REPORT.ROOT, DETAIL: 'guard reports violations after the pass' }];
      REPORT.REMAININGTOTAL = 1;
    }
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
    R0.REMAINING = [{ KIND: 'reentry', ELEMENT: String(ROOTORID || ''), DETAIL: 'reentry refused' }];
    R0.REMAININGTOTAL = 1;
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

function RENDERRELAYOUTAFTER(ENV, MESSAGE, OUT) {
  if (!MESSAGE || typeof MESSAGE !== 'object') return ENV;
  var TYPE = String(MESSAGE.TYPE || '');
  if (RELAYOUTTRIGGERTYPES[TYPE] !== 1) return ENV;
  if (MESSAGE.RELAYOUT === 'off') return ENV;
  var REPLACESROOT = { SETHTML: 1, RESTOREBODYHTML: 1, CLEAR: 1, REMOVE: 1 };
  if (REPLACESROOT[TYPE] === 1 || (TYPE === 'HTML' && MESSAGE.APPEND !== true)) RELAYOUTRECORDCLEAR();
  if (typeof document !== 'undefined' && document && document.readyState === 'loading') return ENV;
  var OPTS = { trigger: TYPE };
  if (MESSAGE.RELAYOUTOPTIONS && typeof MESSAGE.RELAYOUTOPTIONS === 'object') OPTS = MESSAGE.RELAYOUTOPTIONS;
  OPTS.trigger = TYPE;
  RELAYOUTSCHEDULE(MESSAGE.ID || 'body', OPTS);
  if (OUT && OUT.result && typeof OUT.result.then === 'function') {
    OUT.result.then(function () { RELAYOUTSCHEDULE(MESSAGE.ID || 'body', OPTS); },
      function () { RELAYOUTSCHEDULE(MESSAGE.ID || 'body', OPTS); });
  }
  return ENV;
}

function RENDERRELAYOUTWATCH() {
  if (LAYOUTSTATE.watched() === true) return true;
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return false;
  LAYOUTSTATE.watched(true);
  var LASTW = RELAYOUTVIEWPORT().VIEWPORTWIDTH;
  var ONCHANGE = function () {
    var NOWW = RELAYOUTVIEWPORT().VIEWPORTWIDTH;
    if (Math.abs(NOWW - LASTW) < 8) return;
    LASTW = NOWW;
    RELAYOUTSCHEDULE(LAYOUTSTATE.lastroot() || 'body', { trigger: 'viewport' });
  };
  window.addEventListener('resize', ONCHANGE);
  window.addEventListener('orientationchange', ONCHANGE);
  return true;
}

var RELAYOUTTYPE;

function RENDERHANDLER_RELAYOUT(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function () { return null; });
  if (!ROOT) return { RESPONSE: { APPLIED: false, SKIPPED: 'element not found: ' + ARGS.ID } };
  var OPTS = ARGS.OPTIONS || {};
  OPTS.trigger = 'RELAYOUT';
  var PINNED = (ARGS.VIEWPORT && typeof ARGS.VIEWPORT === 'object') ? RELAYOUTCONTEXTFROMPIN(ARGS.VIEWPORT, ROOT) : null;
  return RELAYOUTPASS(ROOT, OPTS, PINNED).then(function (R) { return { RESPONSE: {
    APPLIED: R.APPLIEDTOTAL, CONVERGED: R.CONVERGED, ITERATIONS: R.ITERATIONS,
    CONTEXT: R.CONTEXT, CENSUS: R.CENSUS, STAGES: R.STAGES, POLICY: R.POLICY, FIT: R.FIT, MONITORFIT: R.MONITORFIT,
    REMAINING: R.REMAINING, REMAININGTOTAL: R.REMAININGTOTAL,
    WRITTENTOTAL: R.WRITTENTOTAL, WARNINGS: R.WARNINGS
  } }; });
}

var DOMRESULTTYPE;
var SCRIPTLOADEDTYPE;

var RENDERBEHAVIOR;

function CREATEENQUEUER(TYPE, IDREQUIRED, EXTRAPAYLOADFN) {
  return function () {
    var ARGS = Array.prototype.slice.call(arguments);
    var ID, REST;
    if (IDREQUIRED) { ID = ARGS[0]; REST = ARGS.slice(1); } else { ID = undefined; REST = ARGS; }
    var TAG = GENERATETAG();
    var PAYLOAD = IDREQUIRED ? { ID: ID } : {};
    if (EXTRAPAYLOADFN) {
      var EXTRA = EXTRAPAYLOADFN(REST);
      Object.keys(EXTRA).forEach(function (KEY) { PAYLOAD[KEY] = EXTRA[KEY]; });
    }
    var RESPONSESPEC = undefined;
    if (arguments.length > 0) {
      var LASTARG = arguments[arguments.length - 1];
      if (LASTARG && typeof LASTARG === 'object' && (LASTARG.responsetype || LASTARG.responseType)) RESPONSESPEC = LASTARG;
    }
    SENDINSTRUCTION('RENDERACTOR', TYPE, PAYLOAD, TAG, 'system', RESPONSESPEC);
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
      var REG = ENV && ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
      RESOLVE(DOMREFFN(EXISTING, REG));
      return;
    }
    var SAMPLES = 0;
    var INTERVALID = null;
    var TIMEOUTID = null;
    function clearhandles() {
      if (INTERVALID !== null) { clearInterval(INTERVALID); INTERVALID = null; }
      if (TIMEOUTID !== null) { clearTimeout(TIMEOUTID); TIMEOUTID = null; }
    }
    function tick() {
      SAMPLES = SAMPLES + 1;
      var EL = document.getElementById(ID);
      if (EL) {
        clearhandles();
        var ENVNOW = GETACTORSTATE('WORLDMAPACTOR');
        var REGNOW = ENVNOW && ENVNOW.RENDER && ENVNOW.RENDER.ACTORREGISTRY;
        RESOLVE(DOMREFFN(EL, REGNOW));
      }
    }
    function onTimeout() {
      clearhandles();
      var ERR = new Error('[EXPECTELEMENT] ELEMENT NOT FOUND: ' + ID);
      ERR.diagnostic = {
        KIND: 'expectelement-timeout',
        ID: ID,
        TIMEOUT: TIMEOUT,
        INTERVAL: INTERVAL,
        SAMPLES: SAMPLES,
        LASTHIT: false,
        MATCHCOUNT: document.querySelectorAll('[id="' + ID + '"]').length,
        DOCREADYSTATE: document.readyState,
        BODYCHILDCOUNT: document.body ? document.body.childElementCount : null
      };
      REJECT(ERR);
    }
    INTERVALID = setInterval(tick, INTERVAL);
    TIMEOUTID = setTimeout(onTimeout, TIMEOUT);
  });
};

function renderactorregister() {
  FITMONITORTYPE = messagetype('FITMONITOR', {
    ID: stringtype(),
    ORDER: stringtype(),
    AXIS: optionaltype(stringtype())
  });
  LAYOUTFITTYPE = messagetype('LAYOUTFIT', {
    ID: stringtype(),
    MODE: stringtype(),
    AXIS: optionaltype(stringtype()),
    WIDTH: optionaltype(anytype()),
    HEIGHT: optionaltype(anytype()),
    X: optionaltype(anytype()),
    Y: optionaltype(anytype())
  });
  FITLISTTYPE = messagetype('FITLIST', {});
  REGISTERACTORMESSAGE('LAYOUTACTOR', FITMONITORTYPE, RENDERHANDLER_FITMONITOR);
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTFITTYPE, RENDERHANDLER_LAYOUTFIT);
  REGISTERACTORMESSAGE('LAYOUTACTOR', FITLISTTYPE, RENDERHANDLER_FITLIST);
  RELAYOUTTYPE = messagetype('RELAYOUT', {
    ID: stringtype(),
    OPTIONS: optionaltype(objecttype()),
    VIEWPORT: optionaltype(objecttype())
  });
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
