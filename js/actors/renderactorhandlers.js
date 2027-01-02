var GETHTMLTYPE;
var GETVALUETYPE;
var GETPOSITIONTYPE;
var GETLAYOUTTYPE;
var GETVIEWPORTTYPE;
var GETSCREENTYPE;
var MATCHMEDIATYPE;
var GETBODYHTMLTYPE;
var GETELEMENTSTYPE;
var GETELEMENTTYPE;
var CHECKCOLLISIONTYPE;
var MEASURECONTENTTYPE;
var COMMITPLANTYPE;

function RENDERHANDLER_GETHTML(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  return { RESPONSE: { TAG: EL.tagName.toLowerCase(), INNERHTML: EL.innerHTML } };
}

function RENDERHANDLER_GETVALUE(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var TAG = EL.tagName ? EL.tagName.toLowerCase() : '';
  var KIND = (EL.getAttribute && EL.getAttribute('type')) || '';
  if (TAG === 'input' && (KIND === 'checkbox' || KIND === 'radio')) return { RESPONSE: EL.checked === true };
  return { RESPONSE: EL.value };
}

function RENDERHANDLER_GETSTYLE(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var COMPUTED = window.getComputedStyle(EL);
  var STYLEOBJ = Array.prototype.slice.call(COMPUTED).reduce(function (ACC, PROP) {
    ACC[PROP] = COMPUTED.getPropertyValue(PROP);
    return ACC;
  }, {});
  return { RESPONSE: STYLEOBJ };
}

function RENDERHANDLER_GETPOSITION(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var RECT = EL.getBoundingClientRect();
  return { RESPONSE: { X: RECT.x, Y: RECT.y, WIDTH: RECT.width, HEIGHT: RECT.height, TOP: RECT.top, RIGHT: RECT.right, BOTTOM: RECT.bottom, LEFT: RECT.left } };
}

function RENDERHANDLER_GETLAYOUT(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  return { RESPONSE: {
    OFFSETWIDTH: EL.offsetWidth, OFFSETHEIGHT: EL.offsetHeight,
    OFFSETLEFT: EL.offsetLeft, OFFSETTOP: EL.offsetTop,
    SCROLLWIDTH: EL.scrollWidth, SCROLLHEIGHT: EL.scrollHeight,
    CLIENTWIDTH: EL.clientWidth, CLIENTHEIGHT: EL.clientHeight
  } };
}

function RENDERHANDLER_GETVIEWPORT(ENV, ARGS) {
  var DOC = document.documentElement;
  return { RESPONSE: { VIEWPORTWIDTH: DOC.clientWidth, VIEWPORTHEIGHT: DOC.clientHeight } };
}

function RENDERHANDLER_GETSCREEN(ENV, ARGS) {
  var SCR = window.screen;
  return { RESPONSE: { SCREENWIDTH: SCR.width, SCREENHEIGHT: SCR.height, AVAILWIDTH: SCR.availWidth, AVAILHEIGHT: SCR.availHeight } };
}

function RENDERHANDLER_MATCHMEDIA(ENV, ARGS) {
  return { RESPONSE: { MATCHES: window.matchMedia(ARGS.QUERY).matches } };
}

function RENDERHANDLER_GETBODYHTML(ENV, ARGS) {
  return { RESPONSE: document.body ? document.body.innerHTML : '' };
}

function RENDERHANDLER_GETELEMENTS(ENV, ARGS) {
  var ROOT = requireelement(ARGS.ID, function () { return null; });
  if (!ROOT) return FAILEDELEMENT(ARGS.ID);
  var TAGFILTER = ARGS.TAGNAME ? String(ARGS.TAGNAME).toLowerCase() : null;
  var LIMIT = (typeof ARGS.LIMIT === 'number' && ARGS.LIMIT > 0) ? ARGS.LIMIT : Infinity;
  var DESCRIPTORS = [];
  function walk(EL) {
    if (DESCRIPTORS.length >= LIMIT) return;
    if (!EL || EL.nodeType !== 1) return;
    var TAG = EL.tagName.toLowerCase();
    if (!TAGFILTER || TAG === TAGFILTER) {
      DESCRIPTORS.push({ TAG: TAG, ID: EL.id || null, CLASS: (typeof EL.className === 'string' ? EL.className : null), SELECTED: EL.getAttribute ? EL.getAttribute('aria-selected') : null, INLINESTYLE: EL.getAttribute('style') || '', INDEX: DESCRIPTORS.length });
    }
    Array.prototype.slice.call(EL.children || []).some(function (CHILD) {
      if (DESCRIPTORS.length >= LIMIT) return true;
      walk(CHILD);
      return false;
    });
  }
  walk(ROOT);
  return { RESPONSE: { DESCRIPTORS: DESCRIPTORS } };
}

function renderIsFitBtn(EL) {
  if (!EL || EL.nodeType !== 1 || !EL.tagName || EL.tagName.toLowerCase() !== 'button') return false;
  if (typeof EL.getAttribute !== 'function') return false;
  var LABEL = String(EL.getAttribute('aria-label') || '');
  return LABEL.indexOf('Change fit') === 0;
}

function renderIsIgnoredChrome(EL) {
  if (!EL || EL.nodeType !== 1) return true;
  if (renderIsFitBtn(EL)) return true;
  if (typeof EL.getAttribute === 'function') {
    if (EL.tagName && EL.tagName.toLowerCase() === 'button' && EL.getAttribute('aria-label') === 'Close') return true;
    if (EL.getAttribute('aria-hidden') === 'true' && EL.style && EL.style.display === 'none') return true;
  }
  return false;
}

function renderIsHidden(EL) {
  if (!EL || EL.nodeType !== 1) return true;
  if (EL.style && EL.style.display === 'none') return true;
  if (typeof getComputedStyle === 'function') {
    try {
      var CS = getComputedStyle(EL);
      if (CS && CS.display === 'none') return true;
    } catch (E) { }
  }
  return false;
}

function renderBoxMetrics(EL) {
  var S = EL.style || {};
  var CS = (typeof getComputedStyle === 'function' && EL.nodeType === 1) ? getComputedStyle(EL) : S;
  var num = function (V) { var N = parseFloat(V); return isFinite(N) ? N : 0; };
  var pl = num((CS && CS.paddingLeft) || S.paddingLeft);
  var pr = num((CS && CS.paddingRight) || S.paddingRight);
  var pt = num((CS && CS.paddingTop) || S.paddingTop);
  var pb = num((CS && CS.paddingBottom) || S.paddingBottom);
  var bl = num((CS && CS.borderLeftWidth) || S.borderLeftWidth);
  var br = num((CS && CS.borderRightWidth) || S.borderRightWidth);
  var bt = num((CS && CS.borderTopWidth) || S.borderTopWidth);
  var bb = num((CS && CS.borderBottomWidth) || S.borderBottomWidth);
  var isBorderBox = !(CS && CS.boxSizing === 'content-box');
  return { pl: pl, pr: pr, pt: pt, pb: pb, bl: bl, br: br, bt: bt, bb: bb, isBorderBox: isBorderBox };
}

function renderNum(V, FALLBACK) {
  var N = parseFloat(V);
  return isFinite(N) ? N : FALLBACK;
}

function renderSplitSpaceRec(TEXT, INDEX, CUR, OUT) {
  if (INDEX >= TEXT.length) return CUR.length > 0 ? OUT.concat([CUR]) : OUT;
  var CH = TEXT.charAt(INDEX);
  var WS = CH === ' ' || CH === '\t' || CH === '\n' || CH === '\r' || CH === '\f' || CH === '\v';
  if (WS) return renderSplitSpaceRec(TEXT, INDEX + 1, '', CUR.length > 0 ? OUT.concat([CUR]) : OUT);
  return renderSplitSpaceRec(TEXT, INDEX + 1, CUR + CH, OUT);
}

var RENDERCANVASCTX = null;
function renderMeasureTextRun(TEXT, TYPO) {
  if (!TEXT || TEXT.length === 0) return 0;
  var BASE = 0;
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    try {
      if (!RENDERCANVASCTX) {
        var CVS = document.createElement('canvas');
        if (CVS && typeof CVS.getContext === 'function') RENDERCANVASCTX = CVS.getContext('2d');
      }
      if (RENDERCANVASCTX && typeof RENDERCANVASCTX.measureText === 'function') {
        RENDERCANVASCTX.font = String(TYPO.fontWeight || 400) + ' ' + String(TYPO.fontSize) + 'px ' + (TYPO.fontFamily || 'sans-serif');
        BASE = RENDERCANVASCTX.measureText(TEXT).width;
      }
    } catch (IGN) { BASE = 0; }
  }
  if (!(BASE > 0)) {
    BASE = TEXT.length * TYPO.fontSize * 0.58;
  }
  var LETTERS = Math.max(0, TEXT.length - 1) * TYPO.letterSpacing;
  var SPACES = 0;
  for (var I = 0; I < TEXT.length; I += 1) { if (TEXT.charAt(I) === ' ') SPACES += 1; }
  return BASE + LETTERS + SPACES * TYPO.wordSpacing;
}

function renderTypoOf(EL, PARENTTYPO) {
  var S = (EL && EL.style) ? EL.style : {};
  var CS = (typeof getComputedStyle === 'function' && EL && EL.nodeType === 1) ? getComputedStyle(EL) : S;
  var FSIZE = renderNum((CS && CS.fontSize) || S.fontSize, PARENTTYPO.fontSize);
  var RAWLH = (CS && CS.lineHeight) || S.lineHeight || '';
  var LH = PARENTTYPO.lineHeight;
  if (RAWLH && RAWLH !== 'normal') {
    var PARSEDLH = parseFloat(RAWLH);
    if (isFinite(PARSEDLH) && PARSEDLH > 0) {
      LH = (String(RAWLH).indexOf('px') === -1 && PARSEDLH < 5) ? (PARSEDLH * FSIZE) : PARSEDLH;
    }
  } else {
    LH = FSIZE * 1.25;
  }
  var RAWLS = (CS && CS.letterSpacing) || S.letterSpacing || '';
  var LS = (RAWLS && RAWLS !== 'normal') ? renderNum(RAWLS, 0) : PARENTTYPO.letterSpacing;
  var RAWWS = (CS && CS.wordSpacing) || S.wordSpacing || '';
  var WS = (RAWWS && RAWWS !== 'normal') ? renderNum(RAWWS, 0) : PARENTTYPO.wordSpacing;
  return {
    fontSize: FSIZE,
    lineHeight: LH,
    letterSpacing: LS,
    wordSpacing: WS,
    fontWeight: (CS && CS.fontWeight) || S.fontWeight || PARENTTYPO.fontWeight,
    fontFamily: (CS && CS.fontFamily) || S.fontFamily || PARENTTYPO.fontFamily,
    whiteSpace: (CS && CS.whiteSpace) || S.whiteSpace || PARENTTYPO.whiteSpace
  };
}

function renderFullBoxMetrics(EL) {
  var M = renderBoxMetrics(EL);
  var S = (EL && EL.style) ? EL.style : {};
  var CS = (typeof getComputedStyle === 'function' && EL && EL.nodeType === 1) ? getComputedStyle(EL) : S;
  M.ml = renderNum((CS && CS.marginLeft) || S.marginLeft, 0);
  M.mr = renderNum((CS && CS.marginRight) || S.marginRight, 0);
  M.mt = renderNum((CS && CS.marginTop) || S.marginTop, 0);
  M.mb = renderNum((CS && CS.marginBottom) || S.marginBottom, 0);
  M.display = String((CS && CS.display) || S.display || '');
  return M;
}

function renderWrapWordsRec(WORDS, INDEX, CURLINEW, LINES, MAXW, SPACEW, TYPO) {
  if (INDEX >= WORDS.length) return LINES + (CURLINEW > 0 ? 1 : 0);
  var W = renderMeasureTextRun(WORDS[INDEX], TYPO);
  if (CURLINEW === 0) return renderWrapWordsRec(WORDS, INDEX + 1, W, LINES, MAXW, SPACEW, TYPO);
  if (CURLINEW + SPACEW + W <= MAXW) {
    return renderWrapWordsRec(WORDS, INDEX + 1, CURLINEW + SPACEW + W, LINES, MAXW, SPACEW, TYPO);
  }
  return renderWrapWordsRec(WORDS, INDEX + 1, W, LINES + 1, MAXW, SPACEW, TYPO);
}

function renderMeasureTextNode(TEXT, TYPO, CONSTRAINW) {
  var LINES = String(TEXT || '').split('\n');
  var SPACEW = renderMeasureTextRun(' ', TYPO);
  function scanLines(I, ACC) {
    if (I >= LINES.length) return ACC;
    var RAW = LINES[I];
    var WORDS = renderSplitSpaceRec(RAW, 0, '', []);
    if (WORDS.length === 0) return scanLines(I + 1, ACC);
    var NORMALIZED = WORDS.join(' ');
    var FULLW = renderMeasureTextRun(NORMALIZED, TYPO);
    var MINW = WORDS.reduce(function (BEST, WORD) {
      var WW = renderMeasureTextRun(WORD, TYPO);
      return WW > BEST ? WW : BEST;
    }, 0);
    var WRAPPEDLINES = 1;
    if (CONSTRAINW > 0 && TYPO.whiteSpace !== 'nowrap' && TYPO.whiteSpace !== 'pre') {
      WRAPPEDLINES = Math.max(1, renderWrapWordsRec(WORDS, 0, 0, 0, CONSTRAINW, SPACEW, TYPO));
    }
    return scanLines(I + 1, {
      minWidth: Math.max(ACC.minWidth, MINW),
      width: Math.max(ACC.width, FULLW),
      height: ACC.height + WRAPPEDLINES * TYPO.lineHeight
    });
  }
  return scanLines(0, { minWidth: 0, width: 0, height: 0 });
}

var RENDERINLINETAGS = Object.freeze({
  span: true, strong: true, em: true, b: true, i: true, small: true,
  a: true, code: true, mark: true, label: true, button: true, input: true, select: true, svg: true, img: true
});

function renderIsInlineBox(NODE, DISPLAY) {
  if (!NODE) return false;
  if (NODE.nodeType === 3) return true;
  if (DISPLAY === 'inline' || DISPLAY === 'inline-block') return true;
  if (DISPLAY === 'block' || DISPLAY === 'grid' || DISPLAY === 'table') return false;
  var TAG = NODE.tagName ? String(NODE.tagName).toLowerCase() : '';
  return RENDERINLINETAGS[TAG] === true;
}

function renderIntrinsicReplaced(EL, M) {
  var TAG = EL.tagName ? String(EL.tagName).toLowerCase() : '';
  if (TAG === 'svg' || TAG === 'img' || TAG === 'canvas') {
    var AW = EL.getAttribute ? parseFloat(EL.getAttribute('width')) : NaN;
    var AH = EL.getAttribute ? parseFloat(EL.getAttribute('height')) : NaN;
    if (!(AW > 0) || !(AH > 0)) {
      var VB = EL.getAttribute ? EL.getAttribute('viewBox') : null;
      if (typeof VB === 'string' && VB.length > 0) {
        var PARTS = renderSplitSpaceRec(VB, 0, '', []);
        if (PARTS.length === 4) {
          if (!(AW > 0)) AW = parseFloat(PARTS[2]);
          if (!(AH > 0)) AH = parseFloat(PARTS[3]);
        }
      }
    }
    var ER = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : { width: 0, height: 0 };
    var RW = (AW > 0) ? AW : DRAWNUMBER(ER.width, 0);
    var RH = (AH > 0) ? AH : DRAWNUMBER(ER.height, 0);
    var EW = M.pl + M.pr + M.bl + M.br;
    var EH = M.pt + M.pb + M.bt + M.bb;
    return {
      minWidth: Math.ceil(RW + EW),
      width: Math.ceil(RW + EW),
      height: Math.ceil(RH + EH),
      mt: M.mt, mb: M.mb, ml: M.ml, mr: M.mr
    };
  }
  return null;
}

function renderMeasureNodeRec(NODE, PARENTTYPO, CONSTRAINW, DEPTH) {
  if (!NODE || DEPTH > 12) return { minWidth: 0, width: 0, height: 0, mt: 0, mb: 0, ml: 0, mr: 0, count: 0 };
  if (NODE.nodeType === 3) {
    var TM = renderMeasureTextNode(NODE.nodeValue, PARENTTYPO, CONSTRAINW);
    return { minWidth: TM.minWidth, width: TM.width, height: TM.height, mt: 0, mb: 0, ml: 0, mr: 0, count: TM.width > 0 ? 1 : 0 };
  }
  if (NODE.nodeType !== 1 || renderIsIgnoredChrome(NODE) || renderIsHidden(NODE)) {
    return { minWidth: 0, width: 0, height: 0, mt: 0, mb: 0, ml: 0, mr: 0, count: 0 };
  }
  var M = renderFullBoxMetrics(NODE);
  var TYPO = renderTypoOf(NODE, PARENTTYPO);
  var REPLACED = renderIntrinsicReplaced(NODE, M);
  if (REPLACED !== null) {
    REPLACED.count = 1;
    return REPLACED;
  }

  var PADW = M.pl + M.pr + M.bl + M.br;
  var PADH = M.pt + M.pb + M.bt + M.bb;
  var INNERCONSTRAIN = CONSTRAINW > 0 ? Math.max(1, CONSTRAINW - PADW) : 0;
  var KIDS = Array.prototype.slice.call(NODE.childNodes || []);

  var ACC = KIDS.reduce(function (STATE, KID) {
    var KM = renderMeasureNodeRec(KID, TYPO, INNERCONSTRAIN, DEPTH + 1);
    if (KM.count === 0 && KM.width === 0 && KM.height === 0) return STATE;
    var INLINE = renderIsInlineBox(KID, (KID.style && KID.style.display) || '');
    if (INLINE) {
      var NEXTRUNW = STATE.runW + KM.ml + KM.width + KM.mr;
      var NEXTRUNH = Math.max(STATE.runH, KM.mt + KM.height + KM.mb);
      var NEXTMIN = Math.max(STATE.minW, KM.ml + KM.minWidth + KM.mr);
      if (INNERCONSTRAIN > 0 && STATE.runW > 0 && NEXTRUNW > INNERCONSTRAIN) {
        return {
          minW: NEXTMIN,
          maxW: Math.max(STATE.maxW, STATE.runW, KM.ml + KM.width + KM.mr),
          blockH: STATE.blockH + STATE.runH,
          runW: KM.ml + KM.width + KM.mr,
          runH: KM.mt + KM.height + KM.mb,
          count: STATE.count + KM.count
        };
      }
      return {
        minW: NEXTMIN,
        maxW: Math.max(STATE.maxW, NEXTRUNW),
        blockH: STATE.blockH,
        runW: NEXTRUNW,
        runH: NEXTRUNH,
        count: STATE.count + KM.count
      };
    }
    var FLUSHH = STATE.blockH + STATE.runH + KM.mt + KM.height + KM.mb;
    return {
      minW: Math.max(STATE.minW, KM.ml + KM.minWidth + KM.mr),
      maxW: Math.max(STATE.maxW, STATE.runW, KM.ml + KM.width + KM.mr),
      blockH: FLUSHH,
      runW: 0,
      runH: 0,
      count: STATE.count + KM.count
    };
  }, { minW: 0, maxW: 0, blockH: 0, runW: 0, runH: 0, count: 0 });

  var CONTENTW = Math.max(ACC.maxW, ACC.runW);
  var CONTENTH = ACC.blockH + ACC.runH;
  var TAG = NODE.tagName ? String(NODE.tagName).toLowerCase() : '';
  var MINH = (TAG === 'button' || TAG === 'input' || TAG === 'select') ? 44 : 0;

  return {
    minWidth: Math.ceil(ACC.minW + PADW),
    width: Math.ceil(CONTENTW + PADW),
    height: Math.ceil(Math.max(CONTENTH + PADH, MINH)),
    mt: M.mt, mb: M.mb, ml: M.ml, mr: M.mr,
    count: ACC.count + 1
  };
}

function RENDERHANDLER_MEASURECONTENT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var EL = requireelement(ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ID);

  var HIDDEN = renderIsHidden(EL);
  var ER = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  var M = renderBoxMetrics(EL);

  var BOARDID = (typeof ARGS.BOARDID === 'string' && ARGS.BOARDID.length > 0)
    ? ARGS.BOARDID
    : ((typeof ELEMENTOWNERBOARD === 'function') ? ELEMENTOWNERBOARD(ID) : null);
  var BOARDEL = (BOARDID && typeof document !== 'undefined' && document.getElementById)
    ? document.getElementById(BOARDID)
    : (EL.parentElement || null);
  var BR = (BOARDEL && typeof BOARDEL.getBoundingClientRect === 'function')
    ? BOARDEL.getBoundingClientRect()
    : { left: 0, top: 0, width: 0, height: 0 };

  var CURRENT = {
    x: Math.round(DRAWNUMBER(ER.left, 0) - DRAWNUMBER(BR.left, 0)),
    y: Math.round(DRAWNUMBER(ER.top, 0) - DRAWNUMBER(BR.top, 0)),
    width: Math.round(DRAWNUMBER(ER.width, 0)),
    height: Math.round(DRAWNUMBER(ER.height, 0))
  };

  if (HIDDEN && ARGS.INCLUDEHIDDEN !== true) {
    return {
      RESPONSE: {
        ID: ID, BOARDID: BOARDID, HIDDEN: true,
        WIDTH: CURRENT.width, HEIGHT: CURRENT.height,
        MINWIDTH: CURRENT.width, CURRENT: CURRENT,
        BOARD: { width: Math.round(DRAWNUMBER(BR.width, 0)), height: Math.round(DRAWNUMBER(BR.height, 0)) }
      }
    };
  }

  var CONSTRAINW = (typeof ARGS.CONSTRAINWIDTH === 'number' && ARGS.CONSTRAINWIDTH > 0) ? ARGS.CONSTRAINWIDTH : 0;
  var BASETYPO = { fontSize: 16, lineHeight: 20, letterSpacing: 0, wordSpacing: 0, fontWeight: 400, fontFamily: 'sans-serif', whiteSpace: 'normal' };
  var WALKED = renderMeasureNodeRec(EL, BASETYPO, CONSTRAINW, 0);

  var minL = Infinity; var minT = Infinity; var maxR = -Infinity; var maxB = -Infinity; var rectCount = 0;
  function scanRects(NODE, DEPTH) {
    if (!NODE || !NODE.children || DEPTH > 6) return;
    Array.prototype.slice.call(NODE.children).forEach(function (K) {
      if (renderIsIgnoredChrome(K) || renderIsHidden(K)) return;
      if (typeof K.getBoundingClientRect === 'function') {
        var KR = K.getBoundingClientRect();
        if (DRAWNUMBER(KR.width, 0) > 0 || DRAWNUMBER(KR.height, 0) > 0) {
          if (KR.left < minL) minL = KR.left;
          if (KR.top < minT) minT = KR.top;
          if (KR.right > maxR) maxR = KR.right;
          if (KR.bottom > maxB) maxB = KR.bottom;
          rectCount += 1;
        }
      }
      var OV = (K.style && K.style.overflow) ? String(K.style.overflow) : '';
      if (OV !== 'hidden' && OV !== 'clip') scanRects(K, DEPTH + 1);
    });
  }
  scanRects(EL, 0);

  var padBorderW = M.pl + M.pr + (M.isBorderBox ? (M.bl + M.br) : 0);
  var padBorderH = M.pt + M.pb + (M.isBorderBox ? (M.bt + M.bb) : 0);
  var unionW = (rectCount > 0 && isFinite(maxR - minL)) ? Math.ceil(Math.max(0, maxR - minL) + padBorderW) : 0;
  var unionH = (rectCount > 0 && isFinite(maxB - minT)) ? Math.ceil(Math.max(0, maxB - minT) + padBorderH) : 0;

  var fitW = Math.max(WALKED.width, unionW);
  var fitH = Math.max(WALKED.height, unionH);
  var minW = Math.max(WALKED.minWidth, padBorderW);

  var directKids = Array.prototype.slice.call(EL.children || []);
  if (directKids.some(renderIsFitBtn)) {
    if (fitH < 48 + M.bt + M.bb) fitH = Math.ceil(48 + M.bt + M.bb);
    if (fitW < 48 + M.bl + M.br) fitW = Math.ceil(48 + M.bl + M.br);
  }

  return {
    RESPONSE: {
      ID: ID, BOARDID: BOARDID, HIDDEN: HIDDEN,
      CHILDCOUNT: WALKED.count,
      MINWIDTH: Math.max(1, minW),
      WIDTH: Math.max(1, fitW),
      HEIGHT: Math.max(1, fitH),
      CURRENT: CURRENT,
      WALKED: { width: WALKED.width, height: WALKED.height, minWidth: WALKED.minWidth },
      UNION: { width: unionW, height: unionH },
      BOARD: { width: Math.round(DRAWNUMBER(BR.width, 0)), height: Math.round(DRAWNUMBER(BR.height, 0)) },
      BORDERBOX: M.isBorderBox
    }
  };
}

function RENDERHANDLER_CHECKCOLLISION(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var CAND = ARGS.CANDIDATE || {};
  var GAP = DRAWNUMBER(ARGS.GAP, 0);
  var BOARDID = (typeof ARGS.BOARDID === 'string' && ARGS.BOARDID.length > 0)
    ? ARGS.BOARDID
    : ((typeof ELEMENTOWNERBOARD === 'function') ? ELEMENTOWNERBOARD(ID) : null);
  var BOARDEL = (BOARDID && typeof document !== 'undefined' && document.getElementById)
    ? document.getElementById(BOARDID)
    : null;
  if (!BOARDEL) {
    var SELF = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById(ID) : null;
    BOARDEL = SELF ? SELF.parentElement : null;
  }
  if (!BOARDEL) {
    return { RESPONSE: { ID: ID, BOARDID: BOARDID, COLLIDES: false, COLLISIONS: [], BOARD: { width: 0, height: 0 } } };
  }
  var BR = (typeof BOARDEL.getBoundingClientRect === 'function') ? BOARDEL.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
  var CX = DRAWNUMBER(CAND.x, 0);
  var CY = DRAWNUMBER(CAND.y, 0);
  var CW = DRAWNUMBER(CAND.width, 0);
  var CH = DRAWNUMBER(CAND.height, 0);
  var COLLISIONS = [];

  var KIDS = Array.prototype.slice.call(BOARDEL.children || []);
  for (var I = 0; I < KIDS.length; I += 1) {
    var K = KIDS[I];
    if (!K || K.nodeType !== 1 || !K.id || String(K.id) === ID) continue;
    if (renderIsIgnoredChrome(K) || renderIsHidden(K)) continue;
    var KR = (typeof K.getBoundingClientRect === 'function') ? K.getBoundingClientRect() : null;
    if (!KR) continue;
    var SX = Math.round(KR.left - BR.left);
    var SY = Math.round(KR.top - BR.top);
    var SW = Math.round(KR.width);
    var SH = Math.round(KR.height);
    if (SW <= 0 || SH <= 0) continue;

    var OVERLAPX = Math.min(CX + CW + GAP, SX + SW) - Math.max(CX - GAP, SX);
    var OVERLAPY = Math.min(CY + CH + GAP, SY + SH) - Math.max(CY - GAP, SY);
    if (OVERLAPX > 0 && OVERLAPY > 0) {
      var SREC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(String(K.id)) : null;
      var MOVABLE = SREC ? (SREC.MOVABLE === true) : true;
      COLLISIONS.push({
        id: String(K.id),
        x: SX,
        y: SY,
        width: SW,
        height: SH,
        movable: MOVABLE,
        overlapX: Math.round(OVERLAPX),
        overlapY: Math.round(OVERLAPY)
      });
    }
  }

  return {
    RESPONSE: {
      ID: ID,
      BOARDID: BOARDID,
      COLLIDES: COLLISIONS.length > 0,
      COLLISIONS: COLLISIONS,
      BOARD: { width: Math.round(DRAWNUMBER(BR.width, 0)), height: Math.round(DRAWNUMBER(BR.height, 0)) }
    }
  };
}

function RENDERHANDLER_COMMITPLAN(ENV, ARGS) {
  var PLAN = Array.isArray(ARGS.PLAN) ? ARGS.PLAN : [];
  var COMMITTED = [];
  PLAN.forEach(function (STEP) {
    if (!STEP || !STEP.ID) return;
    var ID = String(STEP.ID);
    var EL = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById(ID) : null;
    if (!EL || !EL.style) return;
    var BOARDID = (typeof STEP.BOARDID === 'string' && STEP.BOARDID.length > 0)
      ? STEP.BOARDID
      : ((typeof ELEMENTOWNERBOARD === 'function') ? ELEMENTOWNERBOARD(ID) : null);
    var BOARDEL = (BOARDID && typeof document !== 'undefined' && document.getElementById)
      ? document.getElementById(BOARDID)
      : (EL.parentElement || null);
    if (typeof BOARDCOMMITGEOMETRY === 'function') {
      BOARDCOMMITGEOMETRY(EL, BOARDEL, {
        mode: (STEP.MODE === 'placed') ? 'placed' : 'flow',
        x: STEP.X !== undefined ? STEP.X : null,
        y: STEP.Y !== undefined ? STEP.Y : null,
        width: STEP.WIDTH !== undefined ? STEP.WIDTH : null,
        height: STEP.HEIGHT !== undefined ? STEP.HEIGHT : null,
        z: STEP.Z !== undefined ? STEP.Z : null
      });
    } else {
      EL.style.width = renderformatdim(STEP.WIDTH);
      EL.style.height = renderformatdim(STEP.HEIGHT);
      if (STEP.MODE === 'placed') {
        if (EL.style.position !== 'fixed' && EL.style.position !== 'absolute') EL.style.position = 'relative';
        EL.style.marginLeft = '';
        EL.style.marginRight = '';
        EL.style.left = '';
        EL.style.top = '';
        var FLOW = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : { left: 0, top: 0 };
        var ANCHOR = (BOARDEL && typeof BOARDEL.getBoundingClientRect === 'function') ? BOARDEL.getBoundingClientRect() : { left: 0, top: 0 };
        if (STEP.X !== undefined && STEP.X !== null) {
          EL.style.left = (typeof STEP.X === 'object') ? renderformatdim(STEP.X) : (String(Math.round(STEP.X + ANCHOR.left - FLOW.left)) + 'px');
        }
        if (STEP.Y !== undefined && STEP.Y !== null) {
          EL.style.top = (typeof STEP.Y === 'object') ? renderformatdim(STEP.Y) : (String(Math.round(STEP.Y + ANCHOR.top - FLOW.top)) + 'px');
        }
      } else {
        EL.style.left = '';
        EL.style.top = '';
      }
    }
    COMMITTED.push({ ID: ID, MODE: STEP.MODE || 'flow', X: STEP.X, Y: STEP.Y, WIDTH: STEP.WIDTH, HEIGHT: STEP.HEIGHT });
  });
  return { RESPONSE: { APPLIED: COMMITTED.length, COMMITTED: COMMITTED } };
}

var BOARDRECORDS = {};

function BOARDOFOBJECT(EL, LABEL, REFFN) {
  if (LABEL !== undefined && LABEL !== null && String(LABEL).length > 0) {
    EL.setAttribute('aria-label', String(LABEL));
  }
  if (!EL.getAttribute('role')) EL.setAttribute('role', 'group');
  var ID = String(EL.id || '');
  BOARDRECORDS[ID] = true;
  if (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE && typeof ELEMENTSTATE.register === 'function' && ID.length > 0) {
    ELEMENTSTATE.register({
      ID: ID,
      KIND: 'board',
      TYPE: 'BOARD',
      TAG: EL.tagName ? String(EL.tagName).toLowerCase() : 'div',
      META: { adopted: true, label: LABEL || null }
    });
  }
  return {
    id: ID, kind: 'board', shape: 'container', element: REFFN(EL),
    html: String(EL.outerHTML || ''), adopted: true
  };
}

var BOARDOFTYPE;

function RENDERHANDLER_BOARDOF(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
  var REFFN = (typeof createdomref === 'function')
    ? function (E) { return createdomref(E, REG); }
    : function (E) { return E; };
  return { RESPONSE: BOARDOFOBJECT(EL, ARGS.LABEL, REFFN) };
}

function RENDERHANDLER_GETELEMENT(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
  var EID = String(EL.id || '');
  var ISBOARD = BOARDRECORDS[EID] === true || (typeof ELEMENTTYPEOF === 'function' && ELEMENTTYPEOF(EID) === 'BOARD');
  if (ISBOARD) {
    var REFFN = (typeof createdomref === 'function')
      ? function (E) { return createdomref(E, REG); }
      : function (E) { return E; };
    return { RESPONSE: {
      id: EID, kind: 'board', shape: 'container', element: REFFN(EL),
      html: String(EL.outerHTML || ''), adopted: false
    } };
  }
  return { RESPONSE: EL };
}

var ELEMENTCENSUSTYPE;

function SUCENSUSRECORD(EL) {
  if (!EL || typeof EL.getBoundingClientRect !== 'function') return null;
  var RECT = EL.getBoundingClientRect();
  var Z = 0;
  var DISPLAY = '';
  var POSITION = '';
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    var COMPUTED = window.getComputedStyle(EL);
    if (COMPUTED) {
      var ZVALUE = parseFloat(COMPUTED.zIndex);
      if (isFinite(ZVALUE)) Z = ZVALUE;
      DISPLAY = String(COMPUTED.display || '');
      POSITION = String(COMPUTED.position || '');
    }
  }
  return {
    ID: EL.id ? String(EL.id) : null,
    X: RECT.x, Y: RECT.y,
    WIDTH: RECT.width, HEIGHT: RECT.height,
    TOP: RECT.top, RIGHT: RECT.right, BOTTOM: RECT.bottom, LEFT: RECT.left,
    Z: Z, DISPLAY: DISPLAY, POSITION: POSITION,
    OFFSETWIDTH: EL.offsetWidth, OFFSETHEIGHT: EL.offsetHeight,
    CLIENTWIDTH: EL.clientWidth, CLIENTHEIGHT: EL.clientHeight,
    SCROLLWIDTH: EL.scrollWidth, SCROLLHEIGHT: EL.scrollHeight
  };
}

function SUCENSUSOFFSETPARENT(EL) {
  var PARENT = (EL && EL.offsetParent) ? EL.offsetParent : null;
  if (!PARENT) return null;
  var RECORD = SUCENSUSRECORD(PARENT);
  if (RECORD === null) return null;
  return { DEPTH: 0, KIND: 'offset-parent', RECORD: RECORD };
}

function SUCENSUSANCESTORS(EL, LEVELS, DEPTH, ACC) {
  if (!EL || DEPTH > LEVELS) return ACC;
  var PARENT = EL.parentElement;
  if (!PARENT) return ACC;
  var RECORD = SUCENSUSRECORD(PARENT);
  if (RECORD === null) return ACC;
  return SUCENSUSANCESTORS(PARENT, LEVELS, DEPTH + 1, ACC.concat([{ DEPTH: DEPTH, KIND: 'ancestor', RECORD: RECORD }]));
}

function SUCENSUSSIBLINGS(EL) {
  if (!EL || !EL.parentElement) return [];
  var CHILDREN = Array.prototype.slice.call(EL.parentElement.children || []);
  return CHILDREN.reduce(function (ACC, CHILD) {
    var RECORD = SUCENSUSRECORD(CHILD);
    if (RECORD === null) return ACC;
    return ACC.concat([{ ORDER: ACC.length, KIND: 'sibling', RECORD: RECORD }]);
  }, []);
}

function SUCENSUSCHILDREN(EL) {
  if (!EL) return [];
  var CHILDREN = Array.prototype.slice.call(EL.children || []);
  return CHILDREN.reduce(function (ACC, CHILD) {
    var RECORD = SUCENSUSRECORD(CHILD);
    if (RECORD === null) return ACC;
    return ACC.concat([{ ORDER: ACC.length, KIND: 'child', RECORD: RECORD }]);
  }, []);
}

function SUCENSUSRESOLVE(IDS) {
  return (Array.isArray(IDS) ? IDS : []).reduce(function (ACC, ID) {
    if (typeof ID !== 'string' || ID.length === 0) return ACC;
    var EL = requireelement(ID, function () { return null; });
    var RECORD = EL ? SUCENSUSRECORD(EL) : null;
    if (RECORD === null) return ACC;
    return ACC.concat([{ ORDER: null, KIND: 'resolved', RECORD: RECORD }]);
  }, []);
}

function RENDERHANDLER_ELEMENTCENSUS(ENV, ARGS) {
  var ELEMENT = null;
  var SUBJECT = null;
  if (ARGS.VALUE !== undefined && ARGS.VALUE !== null && typeof ARGS.VALUE === 'object') {
    SUBJECT = ARGS.VALUE;
  } else if (typeof ARGS.ID === 'string' && ARGS.ID.length > 0) {
    ELEMENT = requireelement(ARGS.ID, function () { return null; });
    if (!ELEMENT) return FAILEDELEMENT(ARGS.ID);
    SUBJECT = SUCENSUSRECORD(ELEMENT);
    if (SUBJECT === null) return FAILEDELEMENT(ARGS.ID);
  } else {
    return { RESPONSE: { ERROR: 'element census requires a VALUE object or an ID' } };
  }
  var LEVELS = (typeof ARGS.ANCESTORS === 'number' && ARGS.ANCESTORS >= 0) ? ARGS.ANCESTORS : 3;
  var CONTEXT = [];
  if (ELEMENT !== null) {
    var OFFSETPARENT = SUCENSUSOFFSETPARENT(ELEMENT);
    if (OFFSETPARENT !== null) CONTEXT = CONTEXT.concat([OFFSETPARENT]);
    CONTEXT = CONTEXT.concat(SUCENSUSANCESTORS(ELEMENT, LEVELS, 1, []));
  }
  var RELATIONS = [];
  if (ELEMENT !== null && ARGS.SIBLINGS === true) RELATIONS = RELATIONS.concat(SUCENSUSSIBLINGS(ELEMENT));
  RELATIONS = RELATIONS.concat(SUCENSUSRESOLVE(ARGS.IDS));
  var CHILDREN = [];
  if (ELEMENT !== null && ARGS.CHILDREN === true) CHILDREN = SUCENSUSCHILDREN(ELEMENT);
  var DOC = document.documentElement;
  return {
    RESPONSE: {
      MEASURED: ELEMENT !== null,
      SUBJECTID: (SUBJECT.ID === undefined ? null : SUBJECT.ID),
      CONTENT: SUBJECT,
      CONTEXT: CONTEXT,
      RELATIONS: RELATIONS,
      CHILDREN: CHILDREN,
      VIEWPORT: { WIDTH: DOC.clientWidth, HEIGHT: DOC.clientHeight }
    }
  };
}

var DRAWTYPE;

function DRAWNUMBER(VALUE, FALLBACK) {
  var N = Number(VALUE);
  return (typeof N === 'number' && isFinite(N)) ? N : FALLBACK;
}

function DRAWENSURE(RECORD, ROOT) {
  var ID = String(RECORD.ID);
  var EL = document.getElementById(ID);
  if (!EL) {
    var TAG = (typeof RECORD.TAG === 'string' && RECORD.TAG.length > 0) ? RECORD.TAG : 'div';
    EL = document.createElement(TAG);
    EL.id = ID;
  }
  var PARENT = ROOT;
  if (typeof RECORD.PARENT === 'string' && RECORD.PARENT.length > 0) {
    PARENT = document.getElementById(RECORD.PARENT) || ROOT;
  }
  if (PARENT === EL || (typeof EL.contains === 'function' && EL.contains(PARENT))) {
    return EL;
  }
  if (EL.parentNode !== PARENT) PARENT.appendChild(EL);
  if (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE && typeof ELEMENTSTATE.register === 'function') {
    var PRIOR = ELEMENTSTATE.get(ID);
    var KIND = (typeof RECORD.KIND === 'string' && RECORD.KIND.length > 0)
      ? RECORD.KIND
      : (PRIOR ? PRIOR.KIND : 'card');
    var DRAWBOX = {
      MODE: (RECORD.MODE === 'flow') ? 'flow' : ((RECORD.X !== undefined || RECORD.Y !== undefined) ? 'placed' : 'flow'),
      X: RECORD.X !== undefined ? RECORD.X : null,
      Y: RECORD.Y !== undefined ? RECORD.Y : null,
      WIDTH: RECORD.WIDTH !== undefined ? RECORD.WIDTH : null,
      HEIGHT: RECORD.HEIGHT !== undefined ? RECORD.HEIGHT : null
    };
    ELEMENTSTATE.register({
      ID: ID,
      KIND: KIND,
      TAG: EL.tagName ? String(EL.tagName).toLowerCase() : 'div',
      ORIGIN: (PRIOR && PRIOR.ORIGIN) ? PRIOR.ORIGIN : DRAWBOX,
      GEOMETRY: DRAWBOX
    });
    if (PARENT && PARENT.id && PARENT !== EL) {
      if (!ELEMENTSTATE.get(String(PARENT.id))) {
        ELEMENTSTATE.register({ ID: String(PARENT.id), KIND: 'board', TYPE: 'BOARD', TAG: PARENT.tagName ? String(PARENT.tagName).toLowerCase() : 'div' });
      }
      ELEMENTSTATE.attach(String(PARENT.id), [ID]);
    }
  }
  return EL;
}

function DRAWWRITE(EL, RECORD) {
  var X = DRAWNUMBER(RECORD.X, 0);
  var Y = DRAWNUMBER(RECORD.Y, 0);
  var WIDTH = (RECORD.WIDTH === undefined) ? null : DRAWNUMBER(RECORD.WIDTH, 0);
  var HEIGHT = (RECORD.HEIGHT === undefined) ? null : DRAWNUMBER(RECORD.HEIGHT, 0);
  var Z = DRAWNUMBER(RECORD.Z, 0);
  var WIT = [];
  var FLOOR = (typeof wcagtargetfloor === 'function') ? wcagtargetfloor(RECORD, EL) : 0;
  if (FLOOR > 0) {
    if (WIDTH !== null && WIDTH < FLOOR) { WIDTH = FLOOR; WIT.push('width:' + FLOOR); }
    if (HEIGHT !== null && HEIGHT < FLOOR) { HEIGHT = FLOOR; WIT.push('height:' + FLOOR); }
  }

  var BOARDID = (EL.id && typeof ELEMENTOWNERBOARD === 'function') ? ELEMENTOWNERBOARD(EL.id) : null;
  var BOARDEL = (BOARDID && typeof document !== 'undefined' && document.getElementById)
    ? document.getElementById(BOARDID)
    : (EL.parentElement || null);

  if (typeof BOARDCOMMITGEOMETRY === 'function') {
    BOARDCOMMITGEOMETRY(EL, BOARDEL, {
      mode: (RECORD.MODE === 'flow') ? 'flow' : 'placed',
      x: X,
      y: Y,
      width: WIDTH,
      height: HEIGHT,
      z: Z
    });
  } else {
    EL.style.position = 'relative';
    EL.style.marginLeft = '';
    EL.style.marginRight = '';
    EL.style.left = '';
    EL.style.top = '';
    if (WIDTH !== null) EL.style.width = String(WIDTH) + 'px';
    if (HEIGHT !== null) EL.style.height = String(HEIGHT) + 'px';
    EL.style.zIndex = String(Z);
    var FLOW = (typeof EL.getBoundingClientRect === 'function') ? EL.getBoundingClientRect() : { left: 0, top: 0 };
    var ANCHOR = (BOARDEL && typeof BOARDEL.getBoundingClientRect === 'function')
      ? BOARDEL.getBoundingClientRect()
      : (EL.offsetParent ? EL.offsetParent.getBoundingClientRect() : { left: 0, top: 0 });
    var OFFX = Math.round(X + DRAWNUMBER(ANCHOR.left, 0) - DRAWNUMBER(FLOW.left, 0));
    var OFFY = Math.round(Y + DRAWNUMBER(ANCHOR.top, 0) - DRAWNUMBER(FLOW.top, 0));
    EL.style.left = String(OFFX) + 'px';
    EL.style.top = String(OFFY) + 'px';
    if (OFFX !== 0 || OFFY !== 0) WIT.push('offset:' + OFFX + ',' + OFFY);
  }

  if (Object.prototype.hasOwnProperty.call(RECORD, 'BACKGROUND')) {
    EL.style.background = (typeof RECORD.BACKGROUND === 'string') ? RECORD.BACKGROUND : '';
  }
  if (typeof RECORD.FONT === 'number') {
    var MINSIZE = (typeof wcagfacts === 'function') ? wcagfacts().TEXTMINPX : 12;
    var SIZE = RECORD.FONT < MINSIZE ? MINSIZE : RECORD.FONT;
    if (SIZE !== RECORD.FONT) WIT.push('font:' + SIZE);
    EL.style.fontSize = String(SIZE) + 'px';
  }
  if (typeof RECORD.BACKGROUND === 'string' && typeof RECORD.COLOR === 'string' &&
      RECORD.BACKGROUND.length > 0 && RECORD.COLOR.length > 0 &&
      typeof wcpairtheory === 'function') {
    var KIND = (typeof wcagtargetfloor === 'function' && wcagtargetfloor(RECORD, EL) > 0 && !RECORD.TEXT) ? 'non-text' : 'text';
    var RESOLVED = wcpairtheory(String(RECORD.ID), RECORD.COLOR, RECORD.BACKGROUND,
      wcagcontrastfloor(KIND, RECORD.FONT || wcagfacts().TEXTMINPX, RECORD.BOLD === true),
      colorcore, colorcontrast);
    if (RESOLVED.KEPT !== true) {
      EL.style.color = RESOLVED.FG;
      EL.style.background = RESOLVED.BG;
      WIT.push('pair:' + RESOLVED.RATIO.toFixed(1));
    }
  } else if (typeof RECORD.COLOR === 'string' && RECORD.COLOR.length > 0) {
    EL.style.color = RECORD.COLOR;
  }

  var EXISTINGTYPE = (EL.id && typeof ELEMENTTYPEOF === 'function') ? ELEMENTTYPEOF(String(EL.id)) : null;
  if (RECORD.KIND === 'board' && EXISTINGTYPE !== 'CARD') {
    if (!RECORD.ROLE && !EL.getAttribute('role')) EL.setAttribute('role', 'group');
    EL.style.boxSizing = 'border-box';
  }
  if (typeof RECORD.ROLE === 'string') EL.setAttribute('role', RECORD.ROLE);
  if (Object.prototype.hasOwnProperty.call(RECORD, 'HIDDEN')) {
    EL.style.display = (RECORD.HIDDEN === true) ? 'none' : '';
  }
  if (Object.prototype.hasOwnProperty.call(RECORD, 'CONTENT')) {
    EL.innerHTML = (typeof RECORD.CONTENT === 'string') ? RECORD.CONTENT : '';
  }
  var ENTRY = {
    ID: String(RECORD.ID), X: X, Y: Y,
    WIDTH: (WIDTH === null) ? 0 : WIDTH, HEIGHT: (HEIGHT === null) ? 0 : HEIGHT,
    Z: Z
  };
  if (WIT.length > 0) ENTRY.WCAG = WIT;
  return ENTRY;
}

function DRAWWALK(OBJECTS, INDEX, ROOT, DRAWN) {
  if (INDEX >= OBJECTS.length) return DRAWN;
  var RECORD = OBJECTS[INDEX];
  if (RECORD && typeof RECORD === 'object' && RECORD.ID !== undefined && RECORD.ID !== null) {
    DRAWN.push(DRAWWRITE(DRAWENSURE(RECORD, ROOT), RECORD));
  }
  return DRAWWALK(OBJECTS, INDEX + 1, ROOT, DRAWN);
}

function RENDERHANDLER_DRAW(ENV, ARGS) {
  if (typeof document === 'undefined' || !document.body) {
    return { RESPONSE: { ERROR: 'draw requires a document' } };
  }
  var ROOTID = (typeof ARGS.ROOT === 'string' && ARGS.ROOT.length > 0) ? ARGS.ROOT : 'body';
  var ROOT = (ROOTID === 'body') ? document.body : document.getElementById(ROOTID);
  if (!ROOT) return { RESPONSE: { ERROR: 'draw root absent: ' + ROOTID } };
  var OBJECTS = (ARGS.OBJECTS && typeof ARGS.OBJECTS.length === 'number') ? ARGS.OBJECTS : [];
  var DRAWN = DRAWWALK(OBJECTS, 0, ROOT, []);
  SENDINSTRUCTION('OBJECTACTOR', 'OBEBUILD', { DRAWN: DRAWN, OBJECTS: OBJECTS, DECLARED: true }, GENERATETAG(), 'RENDERACTOR');
  return { RESPONSE: { ROOT: ROOTID, DRAWN: DRAWN, COUNT: DRAWN.length } };
}

var RENDERTYPE;
var CLEARTYPE;
var HTMLTYPE;
var REMOVETYPE;
var SETATTRTYPE;
var TOGGLECLASSTYPE;
var SETHTMLTYPE;
var SETPOSITIONTYPE;
var SETVALUETYPE;
var SETLAYOUTTYPE;
var LAYOUTRESIZETYPE;
var LAYOUTHIDETYPE;
var LAYOUTSHOWTYPE;
var ORGANIZATIONAUDITTYPE;
var RESTOREBODYHTMLTYPE;

function RENDERHANDLER_RENDER(ENV, ARGS) {
  var TARGET = ARGS.ID ? document.getElementById(ARGS.ID) : null;
  if (typeof ARGS.RENDERER === 'function') {
    try { ARGS.RENDERER(TARGET, ARGS.DATA, ARGS.ENV || {}); } catch (ERR) { console.error('[RENDERACTOR] Renderer error:', ERR); throw ERR; }
  }
  return true;
}

function RENDERHANDLER_CLEAR(ENV, ARGS) {
  WITHELEMENT(ARGS.ID, null, function (EL) { EL.innerHTML = ''; });
  return true;
}

function RENDERHANDLER_REMOVE(ENV, ARGS) {
  WITHELEMENT(ARGS.ID, null, function (EL) { EL.remove(); });
  if (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE && typeof ELEMENTSTATE.detach === 'function' && ARGS.ID) {
    ELEMENTSTATE.detach(String(ARGS.ID));
  }
  return true;
}

function DESCRIBEDOMELEMENT(EL) {
  if (!EL || typeof EL.tagName !== 'string') return { tag: '', id: null, classes: [] };
  var cls = (typeof EL.className === 'string' && EL.className.length > 0)
    ? EL.className.split(' ').filter(function (s) { return s.length > 0; })
    : [];
  return { tag: EL.tagName.toLowerCase(), id: EL.id || null, classes: cls };
}

function BUILDWRITERDOMCONTEXT(EL, APPEND) {
  function climbancestors(curr, acc) {
    if (!curr || curr.nodeType !== 1) return acc;
    return climbancestors(curr.parentElement, acc.concat([DESCRIBEDOMELEMENT(curr)]));
  }
  var existing = Array.prototype.slice.call(EL && EL.children ? EL.children : []).map(DESCRIBEDOMELEMENT);
  return {
    target: DESCRIBEDOMELEMENT(EL),
    ancestors: EL ? climbancestors(EL.parentElement, []) : [],
    append: !!APPEND,
    existingChildren: existing
  };
}

function HYGIENEREMOVALS() {
  return ['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta', 'base', 'form', 'title'];
}

function HYGIENEURLKEYS() {
  return ['href', 'src', 'xlink:href', 'action', 'formaction', 'data', 'poster', 'background'];
}

function HYGIENEISJSURL(VALUE) {
  var TEXT = String(VALUE === undefined || VALUE === null ? '' : VALUE).split('').reduce(function (ACC, CH) {
    return (CH === ' ' || CH === '\t' || CH === '\n' || CH === '\r') ? ACC : ACC + CH.toLowerCase();
  }, '');
  return TEXT.indexOf('javascript:') === 0 || TEXT.indexOf('data:text/html') === 0;
}

function HYGIENESTRIP(EL) {
  var NAMES = Array.prototype.slice.call(EL.attributes || []);
  NAMES.forEach(function (NAME) {
    var KEY = String(NAME.name || '').toLowerCase();
    if (KEY.indexOf('on') === 0) { EL.removeAttribute(NAME.name); return; }
    if (HYGIENEURLKEYS().indexOf(KEY) !== -1 && HYGIENEISJSURL(NAME.value)) { EL.removeAttribute(NAME.name); }
  });
}

function HYGIENEWALK(ROOT) {
  var REMOVE = HYGIENEREMOVALS();
  var CHILDREN = Array.prototype.slice.call(ROOT.children || []);
  CHILDREN.forEach(function (CHILD) {
    if (REMOVE.indexOf(String(CHILD.tagName || '').toLowerCase()) !== -1) {
      ROOT.removeChild(CHILD);
      return;
    }
    HYGIENESTRIP(CHILD);
    HYGIENEWALK(CHILD);
  });
  var ALL = Array.prototype.slice.call(ROOT.getElementsByTagName('*'));
  ALL.forEach(function (NODE) {
    if (REMOVE.indexOf(String(NODE.tagName || '').toLowerCase()) !== -1 && NODE.parentNode) {
      NODE.parentNode.removeChild(NODE);
      return;
    }
    HYGIENESTRIP(NODE);
  });
}

function WRITEHYGIENE(MARKUP) {
  if (typeof document === 'undefined' || !document.createElement) return String(MARKUP === undefined ? '' : MARKUP);
  var SCRATCH = document.createElement('div');
  SCRATCH.innerHTML = String(MARKUP === undefined ? '' : MARKUP);
  HYGIENEWALK(SCRATCH);
  return SCRATCH.innerHTML;
}

function WRITEPROOF(PROOF) {
  if (typeof document === 'undefined' || !document.createElement) return '';
  var TEXT = String(PROOF === undefined || PROOF === null ? '' : PROOF);
  if (TEXT.length === 0) return '';
  var SPAN = document.createElement('span');
  SPAN.setAttribute('style', 'display:none');
  SPAN.setAttribute('aria-hidden', 'true');
  SPAN.textContent = TEXT;
  return SPAN.outerHTML;
}

function WRITERENDERSOURCE(MARKUP, DOMCONTEXT, TRANSFORMERS) {
  var ACTIVESET = TRANSFORMERS ||
    (typeof getwritertransformerset === 'function' ? getwritertransformerset() : null);
  var TRANSFORMED = (ACTIVESET && typeof applywritertransformers === 'function')
    ? applywritertransformers(String(MARKUP || ''), DOMCONTEXT, ACTIVESET)
    : String(MARKUP || '');
  return WRITEHYGIENE(TRANSFORMED);
}

function RENDERHANDLER_HTML(ENV, ARGS) {
  return WAITFORDOMREADY()
    .then(function () {
      return WITHELEMENTRETRY(ARGS.ID, null, function (EL) {
        var DOMCONTEXT = BUILDWRITERDOMCONTEXT(EL, ARGS.APPEND);
        var CLEAN = WRITERENDERSOURCE(ARGS.MARKUP, DOMCONTEXT, ARGS.TRANSFORMERS);
        var PROOF = WRITEPROOF(ARGS.PROOF);
        var FINALMARKUP = PROOF + CLEAN;
        if (ARGS.APPEND) EL.insertAdjacentHTML('beforeend', FINALMARKUP);
        else EL.innerHTML = FINALMARKUP;
      });
    })
    .then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

var WRITERDETACHTYPE;

function RENDERHANDLER_WRITERDETACH(ENV, ARGS) {
  return WAITFORDOMREADY().then(function () {
    if (typeof document === 'undefined' || !document.createElement) {
      return { RESPONSE: { ERROR: '[RENDERACTOR] detached writer needs a document' } };
    }
    var WANTED = String(ARGS.ID);
    var SCRATCH = document.createElement('div');
    SCRATCH.innerHTML = WRITEHYGIENE(ARGS.MARKUP);
    var ROOT = (SCRATCH.children.length === 1) ? SCRATCH.children[0] : null;
    var NODE = ROOT || document.createElement('div');
    var CONTENT = ROOT ? String(NODE.innerHTML) : String(SCRATCH.innerHTML);
    var RENDERED = WRITERENDERSOURCE(CONTENT, BUILDWRITERDOMCONTEXT(NODE, false),
      (typeof getwritertransformerset === 'function') ? getwritertransformerset() : null);
    var PROOF = WRITEPROOF(ARGS.PROOF);
    if (ROOT) { SCRATCH.removeChild(ROOT); }
    NODE.innerHTML = PROOF + RENDERED;
    if (String(PROOF).length > 0 && String(NODE.textContent || '').indexOf(String(ARGS.PROOF)) === -1) {
      return { RESPONSE: { ERROR: '[RENDERACTOR] detached write proof failed for ' + WANTED } };
    }
    NODE.id = WANTED;
    var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var REFFN = (typeof createdomref === 'function') ? createdomref : function (E) { return E; };
    return { RESPONSE: { ID: WANTED, REF: REFFN(NODE, REG) } };
  })
  .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function applystylemap(EL, MAP, TARGET) {
  var bag = TARGET === 'self' ? EL : EL.style;
  Object.keys(MAP || {}).forEach(function (PROP) { bag[PROP] = MAP[PROP]; });
  if (TARGET !== 'self' && typeof STYLETABLERECORD === 'function') STYLETABLERECORD(EL, MAP || {});
  if (TARGET === 'self' && typeof LAYOUTTABLERECORD === 'function') LAYOUTTABLERECORD(EL, { KIND: 'layout', PROPS: MAP || {} });
}

function RENDERHANDLER_SETSTYLES(ENV, ARGS) {
  if (typeof stylercheckstylemap === 'function' && ARGS && ARGS.STYLES && typeof ARGS.STYLES === 'object') {
    stylercheckstylemap(ARGS.STYLES, 'setstyles.styles', ARGS.ID || 'unknown');
  }
  return WITHELEMENTRETRY(ARGS.ID, null, function (EL) {
    applystylemap(EL, ARGS.STYLES, 'style');
  }).then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETATTR(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function (EL) { EL.setAttribute(ARGS.NAME, ARGS.VALUE); })
    .then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_TOGGLECLASS(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function (EL) { EL.classList.toggle(ARGS.CLASSNAME, ARGS.FORCE); })
    .then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETHTML(ENV, ARGS) {
  return WAITFORDOMREADY()
    .then(function () { return WITHELEMENTRETRY(ARGS.ID, null, function (EL) { EL.innerHTML = ARGS.VALUE; }); })
    .then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

var OBJECTFITTYPE;

function renderformatdim(VAL) {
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

function renderapplygeometry(ID, GEOMETRY) {
  if (!ID || !GEOMETRY) return false;
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return false;
  var EL = document.getElementById(String(ID));
  if (!EL || !EL.style) return false;
  var OWNERID = (typeof ELEMENTOWNERBOARD === 'function') ? ELEMENTOWNERBOARD(String(ID)) : null;
  var BOARDEL = OWNERID ? document.getElementById(String(OWNERID)) : EL.parentElement;
  var BOX = {
    mode: GEOMETRY.MODE || ((GEOMETRY.X != null || GEOMETRY.Y != null) ? 'placed' : 'flow'),
    x: GEOMETRY.X, y: GEOMETRY.Y, width: GEOMETRY.WIDTH, height: GEOMETRY.HEIGHT, z: GEOMETRY.Z
  };
  if (typeof BOARDCOMMITGEOMETRY === 'function') return BOARDCOMMITGEOMETRY(EL, BOARDEL, BOX) === true;
  if (BOX.mode === 'placed') {
    if (EL.style.position !== 'fixed' && EL.style.position !== 'absolute') EL.style.position = 'relative';
    EL.style.marginLeft = '';
    EL.style.marginRight = '';
    if (BOX.x != null && typeof BOX.x === 'object') EL.style.left = renderformatdim(BOX.x);
    else if (BOX.x != null) EL.style.left = String(Math.round(Number(BOX.x))) + 'px';
    else EL.style.left = '';
    if (BOX.y != null && typeof BOX.y === 'object') EL.style.top = renderformatdim(BOX.y);
    else if (BOX.y != null) EL.style.top = String(Math.round(Number(BOX.y))) + 'px';
    else EL.style.top = '';
  } else {
    EL.style.left = '';
    EL.style.top = '';
  }
  EL.style.width = renderformatdim(BOX.width);
  EL.style.height = renderformatdim(BOX.height);
  return true;
}

function renderapplyplan(REPLY) {
  if (!REPLY || typeof REPLY !== 'object') return 0;
  var APPLIED = 0;
  var TARGETID = REPLY.ID ? String(REPLY.ID) : '';
  if (REPLY.GEOMETRY && TARGETID && renderapplygeometry(TARGETID, REPLY.GEOMETRY)) APPLIED += 1;
  if (Array.isArray(REPLY.PLAN)) {
    REPLY.PLAN.forEach(function (ENTRY) {
      if (!ENTRY || !ENTRY.ID) return;
      if (TARGETID && String(ENTRY.ID) === TARGETID && REPLY.GEOMETRY) return;
      if (renderapplygeometry(ENTRY.ID, ENTRY)) APPLIED += 1;
    });
  }
  return APPLIED;
}

function RENDERHANDLER_OBJECTFIT(ENV, ARGS) {
  if (!ARGS || !ARGS.ID) return { RESPONSE: { APPLIED: false, ERROR: '[OBJECTFIT] requires an id' } };
  if (typeof ACTORTYPEBOUND !== 'function' || ACTORTYPEBOUND('OBJECTACTOR', 'OBEFIT') !== true || typeof sendandawait !== 'function') {
    return { RESPONSE: { APPLIED: false, ERROR: '[OBJECTFIT] OBJECTACTOR.OBEFIT is unavailable' } };
  }
  return sendandawait('OBJECTACTOR', 'OBEFIT', {
    ID: String(ARGS.ID), MODE: ARGS.MODE, ORDER: ARGS.ORDER, AXIS: ARGS.AXIS,
    WIDTH: ARGS.WIDTH, HEIGHT: ARGS.HEIGHT, X: ARGS.X, Y: ARGS.Y
  }, (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000, 'DOMRESULT')
    .then(function (REPLY) {
      var COMMITTED = renderapplyplan(REPLY);
      if (typeof RELAYOUTSCHEDULE === 'function') {
        var OWNERID = (typeof ELEMENTOWNERBOARD === 'function') ? ELEMENTOWNERBOARD(String(ARGS.ID)) : null;
        var FITEL = (typeof document !== 'undefined' && typeof document.getElementById === 'function') ? document.getElementById(String(ARGS.ID)) : null;
        var RELAYROOT = OWNERID || (FITEL && FITEL.parentElement && FITEL.parentElement.id) || String(ARGS.ID);
        RELAYOUTSCHEDULE(RELAYROOT, { trigger: 'OBJECTFIT' });
      }
      var OUT = {};
      Object.keys(REPLY || {}).forEach(function (KEY) { OUT[KEY] = REPLY[KEY]; });
      OUT.COMMITTED = COMMITTED;
      OUT.APPLIED = COMMITTED > 0 || (REPLY && REPLY.APPLIED === true);
      return { RESPONSE: OUT };
    })
    .catch(function (ERR) { return { RESPONSE: { APPLIED: false, ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETPOSITION(ENV, ARGS) {
  var V = (ARGS.VALUE && typeof ARGS.VALUE === 'object') ? ARGS.VALUE : {};
  var ROUTE = (ARGS.ID && typeof BUILDROUTE === 'function') ? BUILDROUTE(String(ARGS.ID)) : [String(ARGS.ID || '')];
  var OWNER = (typeof ELEMENTOWNERBOARD === 'function' && ARGS.ID) ? ELEMENTOWNERBOARD(String(ARGS.ID)) : null;
  if (OWNER && typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('OBJECTACTOR', 'OBESETPOSITION') === true
      && typeof sendandawait === 'function' && (V.left !== undefined || V.top !== undefined || V.x !== undefined || V.y !== undefined)) {
    return sendandawait('OBJECTACTOR', 'OBESETPOSITION', {
      ID: String(ARGS.ID),
      VALUE: V,
      OVERLAP: ARGS.OVERLAP
    }, (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000, 'DOMRESULT')
      .then(function (REPLY) { renderapplyplan(REPLY); return { RESPONSE: REPLY }; });
  }
  return WITHELEMENTRETRY(ARGS.ID, null, function (EL) {
    if (V.left !== undefined || V.top !== undefined) {
      EL.style.marginLeft = '';
      EL.style.marginRight = '';
    }
    applystylemap(EL, V, 'style');
  }).then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETSTYLE(ENV, ARGS) {
  if (typeof stylercheckstylemap === 'function' && ARGS && ARGS.VALUE && typeof ARGS.VALUE === 'object') {
    stylercheckstylemap(ARGS.VALUE, 'setstyle.value', ARGS.ID || 'unknown');
  }
  return WITHELEMENTRETRY(ARGS.ID, null, function (EL) {
    applystylemap(EL, ARGS.VALUE, 'style');
  }).then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETVALUE(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function (EL) { EL.value = ARGS.VALUE; })
    .then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_SETLAYOUT(ENV, ARGS) {
  return WITHELEMENTRETRY(ARGS.ID, null, function (EL) {
    applystylemap(EL, ARGS.VALUE, 'self');
  }).then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function layoutdimvalue(V) {
  if (typeof V === 'number' && isFinite(V)) return String(V) + 'px';
  if (typeof V === 'string' && V.length > 0) return V;
  return null;
}

function OVERLAPALLOWED(EL, ARGS) {
  if (ARGS && ARGS.OVERLAP !== undefined && ARGS.OVERLAP !== null) return Number(ARGS.OVERLAP) === 1;
  if (EL && EL.id && typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) {
    var REC = ELEMENTSTATE.get(String(EL.id));
    if (REC && REC.POLICY && REC.POLICY.bounds && REC.POLICY.bounds.overlap === 'allow') return true;
  }
  return false;
}

function LAYOUTHANDLER_RESIZE(ENV, ARGS) {
  var PROPS = {};
  var MAP = [
    ['WIDTH', 'width'],
    ['HEIGHT', 'height'],
    ['MINWIDTH', 'minWidth'],
    ['MAXWIDTH', 'maxWidth'],
    ['MINHEIGHT', 'minHeight'],
    ['MAXHEIGHT', 'maxHeight']
  ];
  MAP.forEach(function (PAIR) {
    var VAL = layoutdimvalue(ARGS[PAIR[0]]);
    if (VAL !== null) PROPS[PAIR[1]] = VAL;
  });
  if (Object.keys(PROPS).length === 0) {
    return { RESPONSE: { ERROR: '[LAYOUT] RESIZE requires at least one dimension (width, height, minwidth, maxwidth, minheight, maxheight)' } };
  }
  var ROUTE = (ARGS.ID && typeof BUILDROUTE === 'function') ? BUILDROUTE(String(ARGS.ID)) : [String(ARGS.ID || '')];
  var OWNER = (typeof ELEMENTOWNERBOARD === 'function' && ARGS.ID) ? ELEMENTOWNERBOARD(String(ARGS.ID)) : null;
  if (OWNER && typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('OBJECTACTOR', 'OBERESIZE') === true
      && typeof sendandawait === 'function' && (ARGS.WIDTH !== undefined || ARGS.HEIGHT !== undefined)) {
    return sendandawait('OBJECTACTOR', 'OBERESIZE', {
      ID: String(ARGS.ID),
      WIDTH: ARGS.WIDTH,
      HEIGHT: ARGS.HEIGHT,
      MINWIDTH: ARGS.MINWIDTH,
      MAXWIDTH: ARGS.MAXWIDTH,
      MINHEIGHT: ARGS.MINHEIGHT,
      MAXHEIGHT: ARGS.MAXHEIGHT,
      OVERLAP: ARGS.OVERLAP
    }, (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000, 'DOMRESULT')
      .then(function (REPLY) { renderapplyplan(REPLY); return { RESPONSE: REPLY }; });
  }
  return WITHELEMENTRETRY(ARGS.ID, null, function (EL) {
    Object.keys(PROPS).forEach(function (K) { EL.style[K] = PROPS[K]; });
    if (typeof LAYOUTTABLERECORD === 'function') LAYOUTTABLERECORD(EL, { KIND: 'resize', PROPS: PROPS });
  }).then(function () { return { RESPONSE: { APPLIED: true, ID: ARGS.ID, PROPS: PROPS } }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

var RENDERHIDDENSTATE = {};

function LAYOUTHANDLER_HIDE(ENV, ARGS) {
  var MODE = ARGS.MODE === 'visibility' ? 'visibility' : 'display';
  var ID = String(ARGS.ID);
  return WITHELEMENTRETRY(ID, null, function (EL) {
    if (MODE === 'visibility') {
      EL.style.visibility = 'hidden';
      RENDERHIDDENSTATE[ID] = Object.freeze({ MODE: 'visibility', PREV: '' });
    } else {
      var PREV = (EL.style.display && EL.style.display !== 'none') ? EL.style.display : '';
      EL.style.display = 'none';
      RENDERHIDDENSTATE[ID] = Object.freeze({ MODE: 'display', PREV: PREV });
    }
    EL.setAttribute('aria-hidden', 'true');
    if (typeof LAYOUTTABLERECORD === 'function') LAYOUTTABLERECORD(EL, { KIND: 'hide', MODE: MODE });
  }).then(function () { return { RESPONSE: { APPLIED: true, ID: ID, HIDDEN: true, MODE: MODE } }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function LAYOUTHANDLER_SHOW(ENV, ARGS) {
  var ID = String(ARGS.ID);
  return WITHELEMENTRETRY(ID, null, function (EL) {
    var MEM = Object.prototype.hasOwnProperty.call(RENDERHIDDENSTATE, ID) ? RENDERHIDDENSTATE[ID] : null;
    if (MEM && MEM.MODE === 'visibility') {
      EL.style.visibility = '';
    } else {
      var PREV = MEM ? MEM.PREV : '';
      if (typeof ARGS.DISPLAY === 'string' && ARGS.DISPLAY.length > 0) EL.style.display = ARGS.DISPLAY;
      else if (PREV && PREV.length > 0) EL.style.display = PREV;
      else if (EL.style.display === 'none') EL.style.display = '';
    }
    delete RENDERHIDDENSTATE[ID];
    EL.setAttribute('aria-hidden', 'false');
    if (typeof LAYOUTTABLERECORD === 'function') LAYOUTTABLERECORD(EL, { KIND: 'show', DISPLAY: EL.style.display || '' });
    return EL;
  }).then(function () {
    var REC = (typeof ELEMENTSTATE !== 'undefined' && ELEMENTSTATE) ? ELEMENTSTATE.get(ID) : null;
    var FITMODE = REC ? REC.FIT : '';
    var FITAXIS = REC ? REC.FITAXIS : 'both';
    if (FITMODE && FITMODE !== 'fixed'
        && typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND('ELEMENTACTOR', 'ELEMENTDISPATCH') === true
        && typeof sendandawait === 'function') {
      return sendandawait('ELEMENTACTOR', 'ELEMENTDISPATCH', {
        ID: ID,
        COMMAND: 'fit',
        PAYLOAD: { ID: ID, MODE: FITMODE, AXIS: FITAXIS, RENEGOTIATE: true }
      }, (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000, 'DOMRESULT')
        .then(function (FITREPLY) {
          return { RESPONSE: { APPLIED: true, ID: ID, SHOWN: true, FIT: FITREPLY } };
        })
        .catch(function () {
          return { RESPONSE: { APPLIED: true, ID: ID, SHOWN: true } };
        });
    }
    return { RESPONSE: { APPLIED: true, ID: ID, SHOWN: true } };
  }).catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function RENDERHANDLER_RESTOREBODYHTML(ENV, ARGS) {
  return WAITFORDOMREADY()
    .then(function () {
      if (document.body) document.body.innerHTML = ARGS.HTML;
      return { RESPONSE: true };
    })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function auditelementrect(EL) {
  if (!EL || typeof EL.getBoundingClientRect !== 'function') return null;
  var R = EL.getBoundingClientRect();
  if (!R) return null;
  return { left: Number(R.left || 0), top: Number(R.top || 0), width: Number(R.width || 0), height: Number(R.height || 0), right: Number(R.right || 0), bottom: Number(R.bottom || 0) };
}

function RENDERHANDLER_ORGANIZATIONAUDIT(ENV, ARGS) {
  if (typeof document === 'undefined' || !document.body) {
    return { RESPONSE: { ERROR: 'organizationaudit requires a document' } };
  }
  var ROOTID = (typeof ARGS.ID === 'string' && ARGS.ID.length > 0) ? ARGS.ID : 'body';
  var ROOT = (ROOTID === 'body') ? document.body : document.getElementById(ROOTID);
  if (!ROOT) {
    return { RESPONSE: { ERROR: 'organizationaudit root absent: ' + ROOTID } };
  }
  var OPTS = (ARGS.OPTIONS && typeof ARGS.OPTIONS === 'object') ? ARGS.OPTIONS : {};
  var TOL = (typeof OPTS.tolerance === 'number' && isFinite(OPTS.tolerance)) ? OPTS.tolerance : 4;
  var MINGAP = (typeof OPTS.mingap === 'number' && isFinite(OPTS.mingap)) ? OPTS.mingap : 4;
  var ROOTRECT = auditelementrect(ROOT) || { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };

  var CELLS = Array.isArray(ARGS.CELLS) ? ARGS.CELLS : [];
  var POSITIONDRIFT = [];
  CELLS.forEach(function (CELL) {
    if (!CELL || !CELL.ID) return;
    var EL = document.getElementById(String(CELL.ID));
    if (!EL) {
      POSITIONDRIFT.push({ id: String(CELL.ID), reason: 'missing-element', expected: CELL, actual: null });
      return;
    }
    var ER = auditelementrect(EL);
    var PR = auditelementrect(EL.parentElement) || ROOTRECT;
    if (!ER) return;
    var AX = Math.round(ER.left - PR.left);
    var AY = Math.round(ER.top - PR.top);
    var AW = Math.round(ER.width);
    var AH = Math.round(ER.height);
    var EX = Math.round(Number(CELL.X || 0));
    var EY = Math.round(Number(CELL.Y || 0));
    var EW = Math.round(Number(CELL.WIDTH || 0));
    var EH = Math.round(Number(CELL.HEIGHT || 0));
    var DX = Math.abs(AX - EX);
    var DY = Math.abs(AY - EY);
    var DW = Math.abs(AW - EW);
    var DH = Math.abs(AH - EH);
    if (DX > TOL || DY > TOL || DW > TOL || DH > TOL) {
      POSITIONDRIFT.push({
        id: String(CELL.ID),
        reason: 'drift',
        expected: { x: EX, y: EY, width: EW, height: EH },
        actual: { x: AX, y: AY, width: AW, height: AH },
        delta: { dx: DX, dy: DY, dw: DW, dh: DH }
      });
    }
  });

  var RELATIONS = (ARGS.RELATIONS && typeof ARGS.RELATIONS === 'object') ? ARGS.RELATIONS : {};
  var EDGES = Array.isArray(RELATIONS.EDGES) ? RELATIONS.EDGES : [];
  var RELATIONVIOLATIONS = [];
  EDGES.forEach(function (EDGE) {
    if (!EDGE || !EDGE.ID) return;
    var EL = document.getElementById(String(EDGE.ID));
    var R1 = auditelementrect(EL);
    if (!R1) return;
    if (EDGE.NEXT) {
      var R2 = auditelementrect(document.getElementById(String(EDGE.NEXT)));
      if (R2 && R1.right > R2.left + TOL) {
        RELATIONVIOLATIONS.push({ id: String(EDGE.ID), relation: 'next', target: String(EDGE.NEXT), expected: 'left-of', actualRight: R1.right, targetLeft: R2.left });
      }
    }
    if (EDGE.BELOW) {
      var RB = auditelementrect(document.getElementById(String(EDGE.BELOW)));
      if (RB && R1.bottom > RB.top + TOL) {
        RELATIONVIOLATIONS.push({ id: String(EDGE.ID), relation: 'above', target: String(EDGE.BELOW), expected: 'above', actualBottom: R1.bottom, targetTop: RB.top });
      }
    }
  });

  var OVERLAP = (typeof LCCHECKOVERLAPDOC === 'function') ? LCCHECKOVERLAPDOC(ROOT).map(function (V) {
    return { elementa: V.elementa, elementb: V.elementb };
  }) : [];
  var KIDS = Array.prototype.slice.call(ROOT.children || []).filter(function (C) {
    return C && C.nodeType === 1 && (!C.style || C.style.display !== 'none');
  });
  for (var I = 0; I < KIDS.length; I += 1) {
    var RA = auditelementrect(KIDS[I]);
    if (!RA || RA.width <= 0 || RA.height <= 0) continue;
    for (var J = I + 1; J < KIDS.length; J += 1) {
      var RB2 = auditelementrect(KIDS[J]);
      if (!RB2 || RB2.width <= 0 || RB2.height <= 0) continue;
      if (RA.left < RB2.right - TOL && RA.right > RB2.left + TOL && RA.top < RB2.bottom - TOL && RA.bottom > RB2.top + TOL) {
        OVERLAP.push({
          elementa: KIDS[I].tagName + (KIDS[I].id ? '#' + KIDS[I].id : ''),
          elementb: KIDS[J].tagName + (KIDS[J].id ? '#' + KIDS[J].id : '')
        });
      }
    }
  }

  var VIEWPORT = {
    width: (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : (ROOTRECT.width || 1280),
    height: (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : (ROOTRECT.height || 800)
  };
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : (typeof stylizercore !== 'undefined' ? stylizercore : null);
  var OVERFLOW = (typeof LCCHECKOVERFLOWDOC === 'function') ? LCCHECKOVERFLOWDOC(ROOT, VIEWPORT, undefined, SC).map(function (EL) {
    return EL.tagName + (EL.id ? '#' + EL.id : '');
  }) : [];
  if (ROOTRECT.width > 0 && ROOTRECT.height > 0) {
    KIDS.forEach(function (K) {
      var KR = auditelementrect(K);
      if (!KR) return;
      if (KR.right > ROOTRECT.right + TOL || KR.bottom > ROOTRECT.bottom + TOL || KR.left < ROOTRECT.left - TOL || KR.top < ROOTRECT.top - TOL) {
        OVERFLOW.push(K.tagName + (K.id ? '#' + K.id : ''));
      }
    });
  }

  var SPACING = (typeof LCCHECKSPACINGDOC === 'function') ? LCCHECKSPACINGDOC(ROOT, MINGAP, SC) : [];
  var SCROLLABILITY = (typeof LCCHECKSCROLLABILITYDOC === 'function') ? LCCHECKSCROLLABILITYDOC(ROOT).map(function (V) { return V.element; }) : [];
  var CONTROLLEDOVERLAY = (typeof LCCHECKCONTROLLEDOVERLAYDOC === 'function') ? LCCHECKCONTROLLEDOVERLAYDOC(ROOT).map(function (V) { return V.element; }) : [];
  var LAYOUTRECORDED = (typeof LAYOUTTABLE === 'function') ? LAYOUTTABLE() : {};

  var STYLERVIOLATIONS = [];
  if (typeof STYLETABLE === 'function' && typeof stylerisappearanceprop === 'function') {
    var ST = STYLETABLE();
    Object.keys(ST).forEach(function (EID) {
      var ENTRY = ST[EID];
      if (!ENTRY || typeof ENTRY !== 'object') return;
      Object.keys(ENTRY).forEach(function (PROP) {
        if (stylerisappearanceprop(PROP) !== true) {
          STYLERVIOLATIONS.push({ id: EID, property: PROP, value: ENTRY[PROP] });
        }
      });
    });
  }

  var ORGCONFORMS = POSITIONDRIFT.length === 0 && RELATIONVIOLATIONS.length === 0 && OVERLAP.length === 0 && OVERFLOW.length === 0;
  var LAYOUTCONFORMS = SPACING.length === 0 && SCROLLABILITY.length === 0 && CONTROLLEDOVERLAY.length === 0;
  var STYLERCONFORMS = STYLERVIOLATIONS.length === 0;

  return {
    RESPONSE: {
      ROOT: ROOTID,
      CONFORMS: ORGCONFORMS && LAYOUTCONFORMS && STYLERCONFORMS,
      ORGANIZATION: { CONFORMS: ORGCONFORMS, POSITIONDRIFT: POSITIONDRIFT, RELATIONVIOLATIONS: RELATIONVIOLATIONS, OVERLAP: OVERLAP, OVERFLOW: OVERFLOW },
      LAYOUT: { CONFORMS: LAYOUTCONFORMS, SPACING: SPACING, SCROLLABILITY: SCROLLABILITY, CONTROLLEDOVERLAY: CONTROLLEDOVERLAY, RECORDED: LAYOUTRECORDED },
      STYLER: { CONFORMS: STYLERCONFORMS, VIOLATIONS: STYLERVIOLATIONS }
    }
  };
}

function RENDERHANDLER_PALETTEGENERATE(ENV, ARGS) {
  if (typeof ARGS.RULESET !== 'function') return { RESPONSE: { ERROR: 'PALETTEGENERATE requires RULESET as a function' } };
  return { RESPONSE: { PALETTE: ARGS.RULESET(ARGS.OVERRIDES || {}) } };
}

function RENDERHANDLER_SETACCENT(ENV, ARGS) {
  var SELECTOR = ARGS.SELECTOR;
  if (!SELECTOR || typeof SELECTOR !== 'object') return { RESPONSE: { ERROR: 'SETACCENT requires SELECTOR object' } };
  var HEX = ARGS.HEX;
  if (typeof HEX !== 'string' || HEX.charAt(0) !== '#') return { RESPONSE: { ERROR: 'SETACCENT requires HEX as a #RRGGBB string' } };
  var PROP = ARGS.PROP || 'color';
  var root = document.getElementById('approot') || document.body;
  if (!root) return { RESPONSE: { ERROR: 'SETACCENT root not found' } };
  var rule = { style: {} };
  if (SELECTOR.id) rule.id = SELECTOR.id;
  if (SELECTOR.tag) rule.tag = SELECTOR.tag;
  if (SELECTOR.class) rule.class = SELECTOR.class;
  if (!rule.id && !rule.tag && !rule.class) return { RESPONSE: { ERROR: 'SETACCENT selector must declare id, tag, or class' } };
  rule.style[PROP] = HEX;
  var SC = getstylizercore();
  var applied = SUREWRITESTYLEATTRS(root, [rule], SC);
  return { RESPONSE: { APPLIED: applied, REF: ARGS.REF || null, HEX: HEX, PROP: PROP } };
}

var RENDERHANDLER_OPTIMIZECONTRAST;
var RENDERHANDLER_OPTIMIZEHARMONY;
var RENDERHANDLER_OPTIMIZETEXTVISIBILITY;
var RENDERHANDLER_OPTIMIZEBUTTONVISIBILITY;
var RENDERHANDLER_VERIFYCONTRAST;
var RENDERHANDLER_VERIFYTEXTVISIBILITY;
var RENDERHANDLER_VERIFYBUTTONVISIBILITY;
var RENDERHANDLER_VERIFYHARMONY;
var RENDERHANDLER_CHECKFOCUSVISIBILITY;

function requireelement(ID, ONMISSING) {
  var EL = document.getElementById(ID);
  if (!EL) return ONMISSING ? ONMISSING(ID) : null;
  return EL;
}

function getstylizercore() {
  return (typeof stylizercore !== 'undefined') ? stylizercore : null;
}

var CRYPTOTYPE;
var PERSISTENCETYPE;
var CREATEELEMENTTYPE;
var CREATEDIVTYPE;
var CREATEFROMHTMLTYPE;
var PROPERTYTYPE;
var GEOLOCATIONTYPE;
var LOADSCRIPTTYPE;
var LOADINGINDICATORTYPE;

function RENDERHANDLER_PING(ENV, ARGS) { return true; }

function RENDERHANDLER_CRYPTO(ENV, ARGS) {
  var WIN = typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : null));
  var ARRAY = new Uint8Array(ARGS.BYTES);
  WIN.crypto.getRandomValues(ARRAY);
  return { RESPONSE: Array.prototype.slice.call(ARRAY) };
}

function RENDERHANDLER_PERSISTENCE(ENV, ARGS) {
  var WIN = typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : null));
  var STORAGE = WIN.localStorage;
  if (!STORAGE) return { RESPONSE: { ERROR: 'localStorage unavailable' } };
  try {
    if (ARGS.ACTION === 'getItem') return { RESPONSE: { VALUE: STORAGE.getItem(ARGS.KEY) } };
    else if (ARGS.ACTION === 'setItem') { STORAGE.setItem(ARGS.KEY, ARGS.VALUE); return { RESPONSE: { SUCCESS: true } }; }
    else if (ARGS.ACTION === 'removeItem') { STORAGE.removeItem(ARGS.KEY); return { RESPONSE: { SUCCESS: true } }; }
    else if (ARGS.ACTION === 'clear') { STORAGE.clear(); return { RESPONSE: { SUCCESS: true } }; }
    else return { RESPONSE: { ERROR: 'unknown persistence action: ' + ARGS.ACTION } };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_CREATEELEMENT(ENV, ARGS) {
  try {
    var EL = document.createElement(ARGS.TAG);
    if (ARGS.PROPS) Object.keys(ARGS.PROPS).forEach(function (PROP) { EL[PROP] = ARGS.PROPS[PROP]; });
    var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var DOMREFFN = (typeof createdomref === 'function') ? createdomref : function (E) { return E; };
    return { RESPONSE: DOMREFFN(EL, REG) };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_CREATEDIV(ENV, ARGS) {
  try {
    var REG2 = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var DOMREFFN2 = (typeof createdomref === 'function') ? createdomref : function (E) { return E; };
    return { RESPONSE: DOMREFFN2(document.createElement('div'), REG2) };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_CREATEFROMHTML(ENV, ARGS) {
  try {
    var WRAPPER = document.createElement('div');
    WRAPPER.innerHTML = ARGS.HTML;
    var CHILD = WRAPPER.firstElementChild || WRAPPER;
    var REG3 = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
    var DOMREFFN3 = (typeof createdomref === 'function') ? createdomref : function (E) { return E; };
    return { RESPONSE: DOMREFFN3(CHILD, REG3) };
  } catch (ERR) { return { RESPONSE: { ERROR: ERR.message } }; }
}

function RENDERHANDLER_PROPERTY(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var FN = EL[ARGS.NAME];
  if (typeof FN !== 'function') return { RESPONSE: { ERROR: 'property "' + ARGS.NAME + '" is not a function' } };
  try { return { RESPONSE: FN.apply(EL, ARGS.ARGUMENTS || []) }; } catch (E) { return { RESPONSE: { ERROR: E.message } }; }
}

function RENDERHANDLER_GEOLOCATION(ENV, ARGS) {
  return new Promise(function (RESOLVE) {
    var WIN = typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : null));
    var GEO = WIN.navigator && WIN.navigator.geolocation;
    if (!GEO) { RESOLVE({ RESPONSE: { ERROR: 'geolocation API unavailable' } }); return; }
    GEO.getCurrentPosition(
      function (POS) { RESOLVE({ RESPONSE: { LATITUDE: POS.coords.latitude, LONGITUDE: POS.coords.longitude, ACCURACY: POS.coords.accuracy } }); },
      function (ERR) { RESOLVE({ RESPONSE: { ERROR: 'geolocation failed: ' + ERR.message } }); },
      { enableHighAccuracy: ARGS.ENABLEHIGHACCURACY || false, timeout: ARGS.TIMEOUT || 5000 }
    );
  });
}

function RENDERHANDLER_LOADSCRIPT(ENV, ARGS) {
  return new Promise(function (RESOLVE) {
    if (!ARGS.SRC || typeof ARGS.SRC !== 'string') {
      RESOLVE({ RESPONSE: { LOADED: false, ERROR: 'LOADSCRIPT requires SRC as a non-empty string' } });
      return;
    }
    if (typeof document === 'undefined' || !document.head) {
      RESOLVE({ RESPONSE: { LOADED: false, ERROR: 'document.head unavailable' } });
      return;
    }
    var SETTLED = false;
    var TIMER = null;
    function settle(PAYLOAD) {
      if (SETTLED) return;
      SETTLED = true;
      if (TIMER !== null) clearTimeout(TIMER);
      RESOLVE({ RESPONSE: PAYLOAD });
    }
    var S = document.createElement('script');
    S.src = ARGS.SRC;
    S.addEventListener('load', function () { settle({ LOADED: true }); }, { once: true });
    S.addEventListener('error', function () { settle({ LOADED: false, ERROR: 'failed to load ' + ARGS.SRC }); }, { once: true });
    TIMER = setTimeout(function () {
      settle({ LOADED: false, ERROR: 'load-timeout: ' + ARGS.SRC });
    }, GETSCRIPTLOADTIMEOUT());
    document.head.appendChild(S);
  });
}

function RENDERHANDLER_RECOVER(ENV, ARGS) {
  return WAITFORDOMREADY().then(function () {
    return DBRESTORE('actor:state:render').then(function (SAVED) {
      var NEXTENV = {};
      Object.keys(ENV).forEach(function (K) { NEXTENV[K] = ENV[K]; });
      NEXTENV.RENDER = (SAVED !== null && SAVED !== undefined) ? SAVED : { HTML: '', VIEWPORT: null, ACTORREGISTRY: null, SCRIPTTAGS: [] };
      SCHEDULEGCCYCLE(NEXTENV.RENDER);
      REINJECTSCRIPTTAGS(NEXTENV.RENDER.SCRIPTTAGS || NEXTENV.RENDER.scriptTags || []);
      SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
        UPDATES: [{ PATH: 'RENDER', VALUE: NEXTENV.RENDER }]
      }, GENERATETAG(), 'RENDERACTOR');
      return NEXTENV;
    }).catch(function (E) {
      var NEXTENV = {};
      Object.keys(ENV).forEach(function (K) { NEXTENV[K] = ENV[K]; });
      NEXTENV.RENDER = { HTML: '', VIEWPORT: null, ACTORREGISTRY: null, SCRIPTTAGS: [] };
      SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
        UPDATES: [{ PATH: 'RENDER', VALUE: NEXTENV.RENDER }]
      }, GENERATETAG(), 'RENDERACTOR');
      return NEXTENV;
    });
  });
}

function RENDERHANDLER_LOADINGINDICATOR(ENV, ARGS) {
  var action = ARGS.ACTION;
  var id = (typeof ARGS.ID === 'string' && ARGS.ID.length > 0) ? ARGS.ID : 'loadingindicator';
  if (action === 'SHOW') {
    var defaultmarkup = '<span role="status" aria-live="polite"></span>';
    var markup = (typeof ARGS.MARKUP === 'string' && ARGS.MARKUP.length > 0) ? ARGS.MARKUP : defaultmarkup;
    var existing = document.getElementById(id);
    if (!existing) {
      var wrapper = document.createElement('div');
      wrapper.id = id;
      wrapper.innerHTML = markup;
      document.body.appendChild(wrapper);
      return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'SHOW', CREATED: true } };
    }
    existing.innerHTML = markup;
    return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'SHOW', CREATED: false } };
  }
  if (action === 'HIDE') {
    var el = document.getElementById(id);
    if (el && el.parentNode) { el.parentNode.removeChild(el); return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'HIDE', REMOVED: true } }; }
    return { RESPONSE: { APPLIED: true, ID: id, ACTION: 'HIDE', REMOVED: false } };
  }
  return { RESPONSE: { ERROR: 'LOADINGINDICATOR requires ACTION SHOW|HIDE' } };
}

function FAILEDELEMENT(ID) {
  return { RESPONSE: { ERROR: 'element not found: ' + ID } };
}

function ANIMATIONNODE(ID) {
  return document.getElementById(ID);
}

function ANIMATIONMOTIONIDS(ROOT, ID) {
  var ALL = ROOT.getElementsByTagName('*');
  var IDS = [];
  var INDEX = 0;
  while (INDEX < ALL.length) {
    var NODE = ALL[INDEX];
    if (!NODE.getAttribute('id')) {
      var MINTED = ID + '-motion-' + String(IDS.length);
      NODE.setAttribute('id', MINTED);
      IDS.push(MINTED);
    } else {
      IDS.push(String(NODE.getAttribute('id')));
    }
    INDEX = INDEX + 1;
  }
  return IDS;
}

function ANIMATIONASSIGNIDS(ROOT, ID) {
  return ANIMATIONMOTIONIDS(ROOT, ID).length;
}

function ANIMATIONCMDVALUE(CMD, FROM, TO, K) {
  var A = (FROM && FROM.fields) ? FROM.fields : {};
  var B = (TO && TO.fields) ? TO.fields : {};
  if (CMD.cmd === MOTIONCMDS.ROTATE) return { degrees: parseFloat(ANIMATIONLERP(String(A.degrees) + 'deg', String(B.degrees) + 'deg', K)) };
  if (CMD.cmd === MOTIONCMDS.TRANSLATE) {
    return {
      x: parseFloat(ANIMATIONLERP(String(A.x) + 'px', String(B.x) + 'px', K)),
      y: parseFloat(ANIMATIONLERP(String(A.y) + 'px', String(B.y) + 'px', K))
    };
  }
  if (CMD.cmd === MOTIONCMDS.OPACITY) return { value: parseFloat(ANIMATIONLERP(String(A.value), String(B.value), K)) };
  if (CMD.cmd === MOTIONCMDS.DASH) return { offset: parseFloat(ANIMATIONLERP(String(A.offset) + 'px', String(B.offset) + 'px', K)) };
  if (CMD.cmd === MOTIONCMDS.FILL) return { value: K >= 0.5 ? B.value : A.value };
  return {};
}

function ANIMATIONSTEPS(POSE, ELAPSED) {
  var OUT = [];
  var INDEX = 0;
  while (INDEX < POSE.length) {
    var CMD = POSE[INDEX];
    if (CMD.every !== null && CMD.every !== undefined) {
      if (CMD.cmd === MOTIONCMDS.ROTATE) OUT.push({ cmd: CMD.cmd, target: CMD.target, fields: { degrees: MOTIONSTEP(CMD.fields.degrees, 1, ELAPSED, CMD.every), origin: CMD.fields.origin } });
      if (CMD.cmd === MOTIONCMDS.TRANSLATE) OUT.push({ cmd: CMD.cmd, target: CMD.target, fields: { x: MOTIONSTEP(CMD.fields.x, 1, ELAPSED, CMD.every), y: MOTIONSTEP(CMD.fields.y, 1, ELAPSED, CMD.every) } });
      if (CMD.cmd === MOTIONCMDS.OPACITY) OUT.push({ cmd: CMD.cmd, target: CMD.target, fields: { value: MOTIONSTEP(CMD.fields.value, 0.05, ELAPSED, CMD.every) } });
    } else {
      OUT.push(CMD);
    }
    INDEX = INDEX + 1;
  }
  return OUT;
}

function ANIMATIONPOSEWRITE(SURFACE, POSE) {
  var INDEX = 0;
  var SEEN = {};
  while (INDEX < POSE.length) {
    var CMD = POSE[INDEX];
    var ID = CMD.target;
    if (typeof ID === 'string' && ID.length > 0 && ID.indexOf(' ') < 0) {
      var NODE = ANIMATIONNODE(ID);
      if (NODE) {
        if (!SEEN[ID]) {
          SEEN[ID] = { x: 0, y: 0, deg: 0 };
          var BUCKET = SURFACE.poses[ID] || SEEN[ID];
          SEEN[ID].x = BUCKET.x || 0;
          SEEN[ID].y = BUCKET.y || 0;
          SEEN[ID].deg = BUCKET.deg || 0;
          SEEN[ID].origin = BUCKET.origin || null;
        }
        if (CMD.cmd === MOTIONCMDS.TRANSLATE) {
          SEEN[ID].x = CMD.fields.x;
          SEEN[ID].y = CMD.fields.y;
        }
        if (CMD.cmd === MOTIONCMDS.ROTATE) {
          SEEN[ID].deg = CMD.fields.degrees;
          if (typeof CMD.fields.origin === 'string' && CMD.fields.origin.length > 0) SEEN[ID].origin = CMD.fields.origin;
        }
        if (CMD.cmd === MOTIONCMDS.OPACITY) NODE.style.opacity = String(CMD.fields.value);
        if (CMD.cmd === MOTIONCMDS.DASH) {
          NODE.style.strokeDashoffset = String(CMD.fields.offset);
          if (CMD.fields.dash !== undefined) NODE.style.strokeDasharray = String(CMD.fields.dash) + (CMD.fields.gap !== undefined ? ' ' + String(CMD.fields.gap) : '');
        }
        if (CMD.cmd === MOTIONCMDS.FILL) NODE.style.fill = String(CMD.fields.value);
        SURFACE.poses[ID] = SEEN[ID];
      }
    }
    INDEX = INDEX + 1;
  }
  Object.keys(SEEN).forEach(function (KEY) {
    var NODE = ANIMATIONNODE(KEY);
    if (!NODE) return;
    var PIVOT = SEEN[KEY].origin;
    if (typeof PIVOT === 'string' && PIVOT.length > 0) {
      if (PIVOT.indexOf(' ') > 0) {
        var PAIR = PIVOT.split(' ').filter(function (X) { return X.length > 0; });
        if (PAIR.length === 2) {
          NODE.style.transformBox = 'view-box';
          NODE.style.transformOrigin = PAIR[0] + 'px ' + PAIR[1] + 'px';
        }
      } else {
        var PIVOTNODE = ANIMATIONNODE(PIVOT);
        if (PIVOTNODE && typeof PIVOTNODE.getBBox === 'function') {
          var BOX = PIVOTNODE.getBBox();
          NODE.style.transformBox = 'view-box';
          NODE.style.transformOrigin = String(BOX.x + BOX.width / 2) + 'px ' + String(BOX.y + BOX.height / 2) + 'px';
        }
      }
    }
    NODE.style.transform = 'translate(' + String(SEEN[KEY].x) + 'px,' + String(SEEN[KEY].y) + 'px) rotate(' + String(SEEN[KEY].deg) + 'deg)';
  });
}

function ANIMATIONFRAMESWRITE(SURFACE, CMD, ELAPSED) {
  if (!CMD.fields || Array.isArray(CMD.fields.svgs) === false) return;
  var INDEX = MOTIONFRAMEINDEX(CMD.fields.offset, ELAPSED, CMD.every === null ? 100 : CMD.every, CMD.fields.svgs.length, CMD.fields.loop !== false);
  if (SURFACE.frame === INDEX && SURFACE.written === true) return;
  var NODE = CMD.target ? ANIMATIONNODE(CMD.target) : ANIMATIONNODE(SURFACE.graphic);
  if (!NODE) return;
  NODE.innerHTML = CMD.fields.svgs[INDEX];
  SURFACE.frame = INDEX;
  SURFACE.written = true;
}

function ANIMATIONFRAME(SURFACE) {
  if (!SURFACE.ast || SURFACE.gone === true) return;
  var NOW = Date.now();
  var ELAPSED = MOTIONCLOCKREAD(SURFACE.ast.clock, NOW, SURFACE.startedat);
  var STATES = SURFACE.ast.states;
  if (!STATES || STATES.length === 0) return;
  var DURATION = SURFACE.ast.duration;
  var PHASE = ANIMATIONPHASE(ELAPSED, DURATION, SURFACE.ast.loop === true);
  var SPAN = (SURFACE.ast.loop === true && ELAPSED >= DURATION) ? (MOTIONCLOCKREAD(SURFACE.ast.clock, NOW, SURFACE.startedat) % DURATION) : Math.min(ELAPSED, DURATION);
  var LEFT = STATES[0];
  var RIGHT = STATES[STATES.length - 1];
  var INDEX = 0;
  while (INDEX < STATES.length) {
    if (STATES[INDEX].at <= SPAN) LEFT = STATES[INDEX];
    if (STATES[INDEX].at > SPAN) {
      RIGHT = STATES[INDEX];
      break;
    }
    INDEX = INDEX + 1;
  }
  var K = 0;
  if (RIGHT.at > LEFT.at) K = (SPAN - LEFT.at) / (RIGHT.at - LEFT.at);
  var POSE = ANIMATIONSTEPS(LEFT.pose, ELAPSED);
  var ROUTES = LEFT.routes || [];
  ROUTES.forEach(function (ROUTE) {
    var FROM = null;
    var TO = null;
    LEFT.pose.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) FROM = CMD; });
    RIGHT.pose.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) TO = CMD; });
    if (!FROM || !TO) return;
    var EASED = ANIMATIONEASE(ROUTE.easing, K);
    var VALUE = ANIMATIONCMDVALUE(FROM, FROM, TO, EASED === null ? K : EASED);
    POSE.push({ cmd: FROM.cmd, target: FROM.target, fields: {
      degrees: VALUE.degrees !== undefined ? VALUE.degrees : FROM.fields.degrees,
      x: VALUE.x !== undefined ? VALUE.x : FROM.fields.x,
      y: VALUE.y !== undefined ? VALUE.y : FROM.fields.y,
      value: VALUE.value !== undefined ? VALUE.value : FROM.fields.value,
      offset: VALUE.offset !== undefined ? VALUE.offset : FROM.fields.offset,
      dash: FROM.fields.dash,
      gap: FROM.fields.gap,
      origin: FROM.fields.origin
    }, every: null });
  });
  ANIMATIONPOSEWRITE(SURFACE, POSE);
  POSE.forEach(function (CMD) {
    if (CMD.cmd === MOTIONCMDS.FRAMES) ANIMATIONFRAMESWRITE(SURFACE, CMD, ELAPSED);
  });
  SURFACE.lastphase = PHASE;
}

var GRAPHICRUNS = {};

function GRAPHICNODE(ID) {
  return document.getElementById(String(ID));
}

function GRAPHICNUMBER(VALUE, Fallback) {
  return (typeof VALUE === 'number' && isFinite(VALUE) && VALUE > 0) ? VALUE : Fallback;
}

function GRAPHICRUNBUILD(ARGS) {
  var ID = String(ARGS.ANIMATIONID);
  var NODE = GRAPHICNODE(ID);
  if (!NODE) return null;
  var MOTION = (ARGS.MOTION && typeof ARGS.MOTION === 'object') ? ARGS.MOTION : {};
  var PRIOR = GRAPHICRUNS[ID];
  if (PRIOR && PRIOR.timer) clearTimeout(PRIOR.timer);
  var RUN = {
    id: ID,
    graphic: ID,
    ast: MOTION.ast || null,
    motionkind: (typeof MOTION.kind === 'string') ? MOTION.kind : null,
    interval: GRAPHICNUMBER(ARGS.INTERVAL, MOTIONDEFAULTS.CADENCE),
    timeout: (typeof ARGS.TIMEOUT === 'number' && isFinite(ARGS.TIMEOUT) && ARGS.TIMEOUT > 0) ? ARGS.TIMEOUT : null,
    dwell: GRAPHICNUMBER(ARGS.DWELL, MOTIONDEFAULTS.DWELL),
    motionids: ANIMATIONMOTIONIDS(NODE, ID),
    startedat: Date.now(),
    phase: 'run',
    poses: {},
    frame: 0,
    ticks: 0,
    timer: null,
    gone: false
  };
  GRAPHICRUNS[ID] = RUN;
  return RUN;
}

function GRAPHICRESPONSE(RUN) {
  return {
    RESPONSE: {
      ANIMATIONID: RUN.id,
      PHASE: RUN.phase,
      MOTIONKIND: RUN.motionkind,
      MOTIONIDS: RUN.motionids,
      TICKS: RUN.ticks,
      INTERVAL: RUN.interval,
      TIMEOUT: RUN.timeout,
      DWELL: RUN.dwell
    }
  };
}

function GRAPHICRETIRE(RUN) {
  RUN.gone = true;
  RUN.phase = 'retired';
  RUN.timer = null;
}

function GRAPHICFINISH(RUN, PHASE) {
  if (RUN.timer) clearTimeout(RUN.timer);
  RUN.timer = null;
  RUN.phase = PHASE;
  RUN.timer = setTimeout(function () { GRAPHICRETIRE(RUN); }, RUN.dwell);
  return RUN;
}

function GRAPHICNATIVE(RUN, ELAPSED) {
  var AST = RUN.ast;
  var PROPS = (AST.props && typeof AST.props === 'object') ? AST.props : {};
  var KIND = String(AST.native);
  var NODE = GRAPHICNODE(RUN.graphic);
  if (!NODE || typeof AST.duration !== 'number' || AST.duration <= 0) return;
  var AT = AST.loop === true
    ? MOTIONMOD(ELAPSED / AST.duration, 1)
    : MOTIONCLAMP(ELAPSED / AST.duration, 0, 1);
  if (KIND === MOTIONKINDS.PULSE) {
    ANIMATIONPOSEWRITE(RUN, [{ cmd: MOTIONCMDS.OPACITY, target: RUN.graphic,
      fields: { value: 0.55 + 0.45 * Math.abs(Math.cos(AT * Math.PI)) }, every: null }]);
    return;
  }
  var LIST = (KIND === MOTIONKINDS.COLOUR) ? PROPS.colors : PROPS.svgs;
  if (Array.isArray(LIST) === false || LIST.length < 2) return;
  if (KIND === MOTIONKINDS.COLOUR) {
    ANIMATIONPOSEWRITE(RUN, [{ cmd: MOTIONCMDS.FILL, target: RUN.graphic,
      fields: { value: LIST[Math.min(LIST.length - 1, Math.floor(AT * LIST.length))] }, every: null }]);
    return;
  }
  ANIMATIONFRAMESWRITE(RUN, { cmd: MOTIONCMDS.FRAMES, target: null,
    fields: { svgs: LIST, offset: 0, loop: AST.loop === true },
    every: (typeof PROPS.every === 'number' && PROPS.every > 0) ? PROPS.every : 200 }, ELAPSED);
}

function GRAPHICPOSE(RUN) {
  var ELAPSED = Date.now() - RUN.startedat;
  if (RUN.ast && typeof RUN.ast.native === 'string') { GRAPHICNATIVE(RUN, ELAPSED); return; }
  ANIMATIONFRAME(RUN);
}

function GRAPHICLOOP(RUN) {
  if (RUN.gone === true || RUN.phase !== 'run') return;
  if (!GRAPHICNODE(RUN.id)) {
    RUN.phase = 'detached';
    RUN.gone = true;
    return;
  }
  GRAPHICPOSE(RUN);
  RUN.ticks = RUN.ticks + 1;
  var ELAPSED = Date.now() - RUN.startedat;
  if (RUN.timeout !== null && ELAPSED >= RUN.timeout) { GRAPHICFINISH(RUN, 'timeout'); return; }
  var DURATION = (RUN.ast && typeof RUN.ast.duration === 'number') ? RUN.ast.duration : 0;
  var LOOPING = !!(RUN.ast && RUN.ast.loop === true);
  if (!LOOPING && DURATION > 0 && ELAPSED >= DURATION) {
    GRAPHICPOSE(RUN);
    GRAPHICFINISH(RUN, 'complete');
    return;
  }
  RUN.timer = setTimeout(function () { GRAPHICLOOP(RUN); }, RUN.interval);
}

function GRAPICHOLD(ID) {
  Object.keys(GRAPHICRUNS).forEach(function (KEY) {
    var OTHER = GRAPHICRUNS[KEY];
    if (KEY === ID || !OTHER || !OTHER.ast) return;
    if (COMPMOTIONTARGETS ? COMPMOTIONTARGETS(OTHER.ast).indexOf(ID) !== -1 : false) {
      GRAPHICDISPATCH(null, { ACTION: 'END', ANIMATIONID: KEY });
    }
  });
}

function GRAPHICDISPATCH(ENV, ARGS) {
  var ID = String(ARGS.ANIMATIONID);
  var RUN = GRAPHICRUNS[ID] || null;
  if (ARGS.ACTION === 'START') {
    var BUILT = GRAPHICRUNBUILD(ARGS);
    if (!BUILT) {
      return { RESPONSE: { ERROR: '[ANIMATION] graphic run needs the object in the document: ' + ID,
        PHASE: 'absent', ANIMATIONID: ID } };
    }
    GRAPHICLOOP(BUILT);
    return GRAPHICRESPONSE(BUILT);
  }
  if (ARGS.ACTION === 'DETACH') {
    if (RUN) {
      if (RUN.timer) clearTimeout(RUN.timer);
      RUN.timer = null;
      RUN.phase = 'detached';
      RUN.gone = true;
    }
    GRAPICHOLD(ID);
    return { RESPONSE: { ANIMATIONID: ID, PHASE: RUN ? 'detached' : 'absent', DETACHED: RUN ? 1 : 0 } };
  }
  if (!RUN || RUN.gone === true) {
    return { RESPONSE: { ERROR: '[ANIMATION] graphic run absent: ' + ID, PHASE: 'absent', ANIMATIONID: ID } };
  }
  if (ARGS.ACTION === 'END') {
    if (RUN.timer) clearTimeout(RUN.timer);
    RUN.timer = null;
    RUN.lastphase = RUN.phase;
    RUN.phase = 'ended';
    RUN.timer = setTimeout(function () { GRAPHICRETIRE(RUN); }, RUN.dwell);
    return GRAPHICRESPONSE(RUN);
  }
  if (ARGS.ACTION !== 'UPDATE') {
    return { RESPONSE: { ERROR: '[ANIMATION] unknown graphic ACTION: ' + String(ARGS.ACTION),
      PHASE: RUN.phase, ANIMATIONID: ID } };
  }
  if (ARGS.MOTION && typeof ARGS.MOTION === 'object') {
    if (typeof ARGS.MOTION.svg === 'string') {
      return { RESPONSE: { ERROR: '[ANIMATION] a graphic run does not rewrite its graphic: build a new object',
        PHASE: RUN.phase, ANIMATIONID: ID } };
    }
    if (ARGS.MOTION.ast) RUN.ast = ARGS.MOTION.ast;
    if (typeof ARGS.MOTION.kind === 'string') RUN.motionkind = ARGS.MOTION.kind;
    RUN.poses = {};
    RUN.frame = 0;
    RUN.startedat = Date.now();
  }
  if (typeof ARGS.INTERVAL === 'number' && isFinite(ARGS.INTERVAL) && ARGS.INTERVAL > 0) RUN.interval = ARGS.INTERVAL;
  if (typeof ARGS.TIMEOUT === 'number' && isFinite(ARGS.TIMEOUT) && ARGS.TIMEOUT > 0) RUN.timeout = ARGS.TIMEOUT;
  if (typeof ARGS.DWELL === 'number' && isFinite(ARGS.DWELL) && ARGS.DWELL >= 0) RUN.dwell = ARGS.DWELL;
  var RESTART = ARGS.RESTART === true || ARGS.RESTART === 'true' || RUN.phase !== 'run';
  RUN.motionids = ANIMATIONMOTIONIDS(GRAPHICNODE(RUN.id) || document.createElement('div'), RUN.id);
  if (RESTART) {
    RUN.startedat = Date.now();
    RUN.ticks = 0;
    RUN.gone = false;
    RUN.phase = 'run';
    if (RUN.timer) clearTimeout(RUN.timer);
    GRAPHICLOOP(RUN);
  }
  return GRAPHICRESPONSE(RUN);
}

function RENDERHANDLER_GRAPHICANIMATE(ENV, ARGS) {
  return GRAPHICDISPATCH(ENV, ARGS);
}

var GRAPHICDETACHTYPE;
var GRAPHICANIMATETYPE;

function RENDERHANDLER_GRAPHICDETACH(ENV, ARGS) {
  return GRAPHICDISPATCH(ENV, { ACTION: 'DETACH', ANIMATIONID: ARGS.ANIMATIONID });
}

function GRAPHICSTART(ANIMATIONID, SPEC) {
  return GRAPHICDISPATCH(null, {
    ACTION: 'START', ANIMATIONID: ANIMATIONID, MOTION: SPEC && SPEC.motion ? SPEC.motion : null,
    INTERVAL: SPEC && SPEC.interval, TIMEOUT: SPEC && SPEC.timeout, DWELL: SPEC && SPEC.dwell
  }).RESPONSE;
}

function GRAPHICUPDATE(ANIMATIONID, PATCH) {
  var ARGS = { ACTION: 'UPDATE', ANIMATIONID: ANIMATIONID };
  if (PATCH && PATCH.motion) ARGS.MOTION = PATCH.motion;
  if (PATCH && PATCH.interval !== undefined) ARGS.INTERVAL = PATCH.interval;
  if (PATCH && PATCH.timeout !== undefined) ARGS.TIMEOUT = PATCH.timeout;
  if (PATCH && PATCH.dwell !== undefined) ARGS.DWELL = PATCH.dwell;
  if (PATCH && PATCH.restart === true) ARGS.RESTART = true;
  return GRAPHICDISPATCH(null, ARGS).RESPONSE;
}

function renderactorhandlersregister() {
  GETHTMLTYPE = messagetype('GETHTML', { ID: stringtype() });
  GETVALUETYPE = messagetype('GETVALUE', { ID: stringtype() });
  GETPOSITIONTYPE = messagetype('GETPOSITION', { ID: stringtype() });
  GETLAYOUTTYPE = messagetype('GETLAYOUT', { ID: stringtype() });
  GETVIEWPORTTYPE = messagetype('GETVIEWPORT', {});
  GETSCREENTYPE = messagetype('GETSCREEN', {});
  MATCHMEDIATYPE = messagetype('MATCHMEDIA', { QUERY: stringtype() });
  GETBODYHTMLTYPE = messagetype('GETBODYHTML', {});
  GETELEMENTSTYPE = messagetype('GETELEMENTS', {
    ID: stringtype(),
    TAGNAME: optionaltype(stringtype()),
    LIMIT: optionaltype(numbertype())
  });
  GETELEMENTTYPE = messagetype('GETELEMENT', { ID: stringtype() });
  CHECKCOLLISIONTYPE = messagetype('CHECKCOLLISION', {
    ID: stringtype(),
    BOARDID: optionaltype(stringtype()),
    CANDIDATE: objecttype(),
    GAP: optionaltype(numbertype())
  });
  MEASURECONTENTTYPE = messagetype('MEASURECONTENT', {
    ID: stringtype(),
    BOARDID: optionaltype(stringtype()),
    INCLUDEHIDDEN: optionaltype(booleantype()),
    CONSTRAINWIDTH: optionaltype(numbertype())
  });
  COMMITPLANTYPE = messagetype('COMMITPLAN', {
    PLAN: arraytype()
  });

  REGISTERACTORMESSAGE('RENDERACTOR', GETHTMLTYPE, RENDERHANDLER_GETHTML);
  REGISTERACTORMESSAGE('RENDERACTOR', GETVALUETYPE, RENDERHANDLER_GETVALUE);
  REGISTERACTORMESSAGE('RENDERACTOR', CHECKCOLLISIONTYPE, RENDERHANDLER_CHECKCOLLISION);
  REGISTERACTORMESSAGE('RENDERACTOR', MEASURECONTENTTYPE, RENDERHANDLER_MEASURECONTENT);
  REGISTERACTORMESSAGE('RENDERACTOR', COMMITPLANTYPE, RENDERHANDLER_COMMITPLAN);
  REGISTERACTORMESSAGE('LAYOUTACTOR', GETPOSITIONTYPE, RENDERHANDLER_GETPOSITION);
  REGISTERACTORMESSAGE('LAYOUTACTOR', GETLAYOUTTYPE, RENDERHANDLER_GETLAYOUT);
  REGISTERACTORMESSAGE('RENDERACTOR', GETVIEWPORTTYPE, RENDERHANDLER_GETVIEWPORT);
  REGISTERACTORMESSAGE('RENDERACTOR', GETSCREENTYPE, RENDERHANDLER_GETSCREEN);
  REGISTERACTORMESSAGE('RENDERACTOR', MATCHMEDIATYPE, RENDERHANDLER_MATCHMEDIA);
  REGISTERACTORMESSAGE('RENDERACTOR', GETBODYHTMLTYPE, RENDERHANDLER_GETBODYHTML);

  BOARDOFTYPE = messagetype('BOARDOF', {
    ID: stringtype(),
    LABEL: optionaltype(stringtype())
  });
  REGISTERACTORMESSAGE('RENDERACTOR', BOARDOFTYPE, RENDERHANDLER_BOARDOF);
  REGISTERACTORMESSAGE('RENDERACTOR', GETELEMENTSTYPE, RENDERHANDLER_GETELEMENTS);
  REGISTERACTORMESSAGE('RENDERACTOR', GETELEMENTTYPE, RENDERHANDLER_GETELEMENT);

  ELEMENTCENSUSTYPE = messagetype('ELEMENTCENSUS', {
    ID: optionaltype(stringtype()),
    VALUE: optionaltype(objecttype()),
    IDS: optionaltype(arraytype()),
    ANCESTORS: optionaltype(numbertype()),
    SIBLINGS: optionaltype(booleantype()),
    CHILDREN: optionaltype(booleantype())
  });
  REGISTERACTORMESSAGE('LAYOUTACTOR', ELEMENTCENSUSTYPE, RENDERHANDLER_ELEMENTCENSUS);

  DRAWTYPE = messagetype('DRAW', {
    OBJECTS: arraytype(),
    ROOT: optionaltype(stringtype())
  });
  REGISTERACTORMESSAGE('RENDERACTOR', DRAWTYPE, RENDERHANDLER_DRAW);

  RENDERTYPE = messagetype('RENDER', {
    ID: stringtype(),
    RENDERER: functiontype(),
    DATA: anytype(),
    ENV: objecttype()
  });
  CLEARTYPE = messagetype('CLEAR', { ID: stringtype() });
  HTMLTYPE = messagetype('HTML', {
    ID: stringtype(),
    MARKUP: stringtype(),
    APPEND: booleantype(),
    TRANSFORMERS: optionaltype(objecttype()),
    PROOF: optionaltype(stringtype())
  });
  REMOVETYPE = messagetype('REMOVE', { ID: stringtype() });
  SETATTRTYPE = messagetype('SETATTR', {
    ID: stringtype(),
    NAME: stringtype(),
    VALUE: stringtype()
  });
  TOGGLECLASSTYPE = messagetype('TOGGLECLASS', {
    ID: stringtype(),
    CLASSNAME: stringtype(),
    FORCE: optionaltype(booleantype())
  });
  SETHTMLTYPE = messagetype('SETHTML', {
    ID: stringtype(),
    VALUE: stringtype()
  });
  SETPOSITIONTYPE = messagetype('SETPOSITION', {
    ID: stringtype(),
    VALUE: objecttype(),
    OVERLAP: optionaltype(anytype())
  });
  SETVALUETYPE = messagetype('SETVALUE', {
    ID: stringtype(),
    VALUE: anytype()
  });
  SETLAYOUTTYPE = messagetype('SETLAYOUT', {
    ID: stringtype(),
    VALUE: objecttype()
  });
  LAYOUTRESIZETYPE = messagetype('LAYOUTRESIZE', {
    ID: stringtype(),
    WIDTH: optionaltype(anytype()),
    HEIGHT: optionaltype(anytype()),
    MINWIDTH: optionaltype(anytype()),
    MAXWIDTH: optionaltype(anytype()),
    MINHEIGHT: optionaltype(anytype()),
    MAXHEIGHT: optionaltype(anytype()),
    OVERLAP: optionaltype(anytype())
  });
  OBJECTFITTYPE = messagetype('OBJECTFIT', {
    ID: stringtype(),
    MODE: optionaltype(stringtype()),
    ORDER: optionaltype(stringtype()),
    AXIS: optionaltype(stringtype()),
    WIDTH: optionaltype(anytype()),
    HEIGHT: optionaltype(anytype()),
    X: optionaltype(anytype()),
    Y: optionaltype(anytype())
  });
  LAYOUTHIDETYPE = messagetype('LAYOUTHIDE', {
    ID: stringtype(),
    MODE: optionaltype(stringtype())
  });
  LAYOUTSHOWTYPE = messagetype('LAYOUTSHOW', {
    ID: stringtype(),
    DISPLAY: optionaltype(stringtype())
  });
  ORGANIZATIONAUDITTYPE = messagetype('ORGANIZATIONAUDIT', {
    ID: optionaltype(stringtype()),
    CELLS: optionaltype(arraytype()),
    RELATIONS: optionaltype(objecttype()),
    OPTIONS: optionaltype(objecttype())
  });
  RESTOREBODYHTMLTYPE = messagetype('RESTOREBODYHTML', { HTML: stringtype() });
  WRITERDETACHTYPE = messagetype('WRITERDETACH', {
    ID: stringtype(),
    MARKUP: stringtype(),
    TRANSFORMERS: optionaltype(objecttype()),
    PROOF: optionaltype(stringtype())
  });

  REGISTERACTORMESSAGE('RENDERACTOR', WRITERDETACHTYPE, RENDERHANDLER_WRITERDETACH);
  REGISTERACTORMESSAGE('RENDERACTOR', RENDERTYPE, RENDERHANDLER_RENDER);
  REGISTERACTORMESSAGE('RENDERACTOR', CLEARTYPE, RENDERHANDLER_CLEAR);
  REGISTERACTORMESSAGE('RENDERACTOR', REMOVETYPE, RENDERHANDLER_REMOVE);
  REGISTERACTORMESSAGE('RENDERACTOR', HTMLTYPE, RENDERHANDLER_HTML);
  REGISTERACTORMESSAGE('RENDERACTOR', SETATTRTYPE, RENDERHANDLER_SETATTR);
  REGISTERACTORMESSAGE('RENDERACTOR', TOGGLECLASSTYPE, RENDERHANDLER_TOGGLECLASS);
  REGISTERACTORMESSAGE('RENDERACTOR', SETHTMLTYPE, RENDERHANDLER_SETHTML);
  REGISTERACTORMESSAGE('LAYOUTACTOR', SETPOSITIONTYPE, RENDERHANDLER_SETPOSITION);
  REGISTERACTORMESSAGE('RENDERACTOR', SETVALUETYPE, RENDERHANDLER_SETVALUE);
  REGISTERACTORMESSAGE('LAYOUTACTOR', SETLAYOUTTYPE, RENDERHANDLER_SETLAYOUT);
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTRESIZETYPE, LAYOUTHANDLER_RESIZE);
  REGISTERACTORMESSAGE('RENDERACTOR', OBJECTFITTYPE, RENDERHANDLER_OBJECTFIT);
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTHIDETYPE, LAYOUTHANDLER_HIDE);
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTSHOWTYPE, LAYOUTHANDLER_SHOW);
  REGISTERACTORMESSAGE('RENDERACTOR', ORGANIZATIONAUDITTYPE, RENDERHANDLER_ORGANIZATIONAUDIT);
  REGISTERACTORMESSAGE('RENDERACTOR', RESTOREBODYHTMLTYPE, RENDERHANDLER_RESTOREBODYHTML);

  RENDERHANDLER_OPTIMIZECONTRAST = OPTIMIZERHANDLERFOR('optimizecontrast');
  RENDERHANDLER_OPTIMIZEHARMONY = OPTIMIZERHANDLERFOR('optimizeharmony');
  RENDERHANDLER_OPTIMIZETEXTVISIBILITY = OPTIMIZERHANDLERFOR('optimizetextvisibility');
  RENDERHANDLER_OPTIMIZEBUTTONVISIBILITY = OPTIMIZERHANDLERFOR('optimizebuttonvisibility');
  RENDERHANDLER_VERIFYCONTRAST = OPTIMIZERHANDLERFOR('verifycontrast');
  RENDERHANDLER_VERIFYTEXTVISIBILITY = OPTIMIZERHANDLERFOR('verifytextvisibility');
  RENDERHANDLER_VERIFYBUTTONVISIBILITY = OPTIMIZERHANDLERFOR('verifybuttonvisibility');
  RENDERHANDLER_VERIFYHARMONY = OPTIMIZERHANDLERFOR('verifyharmony');
  RENDERHANDLER_CHECKFOCUSVISIBILITY = OPTIMIZERHANDLERFOR('checkfocusvisibility');

  CRYPTOTYPE = messagetype('CRYPTO', { BYTES: numbertype() });
  PERSISTENCETYPE = messagetype('PERSISTENCE', {
    ACTION: stringtype(),
    KEY: optionaltype(stringtype()),
    VALUE: optionaltype(stringtype())
  });
  CREATEELEMENTTYPE = messagetype('CREATEELEMENT', {
    TAG: stringtype(),
    PROPS: optionaltype(objecttype())
  });
  CREATEDIVTYPE = messagetype('CREATEDIV', {});
  CREATEFROMHTMLTYPE = messagetype('CREATEFROMHTML', { HTML: stringtype() });
  PROPERTYTYPE = messagetype('PROPERTY', {
    ID: stringtype(),
    NAME: stringtype(),
    ARGUMENTS: optionaltype(arraytype())
  });
  GEOLOCATIONTYPE = messagetype('GEOLOCATION', {
    ENABLEHIGHACCURACY: booleantype(),
    TIMEOUT: numbertype()
  });
  LOADSCRIPTTYPE = messagetype('LOADSCRIPT', { SRC: stringtype() });
  LOADINGINDICATORTYPE = messagetype('LOADINGINDICATOR', {
    ACTION: stringtype(),
    MARKUP: optionaltype(stringtype()),
    ID: optionaltype(stringtype())
  });

  REGISTERACTORMESSAGE('RENDERACTOR', PINGTYPE, RENDERHANDLER_PING);
  REGISTERACTORMESSAGE('RENDERACTOR', CRYPTOTYPE, RENDERHANDLER_CRYPTO);
  REGISTERACTORMESSAGE('RENDERACTOR', PERSISTENCETYPE, RENDERHANDLER_PERSISTENCE);
  REGISTERACTORMESSAGE('RENDERACTOR', CREATEELEMENTTYPE, RENDERHANDLER_CREATEELEMENT);
  REGISTERACTORMESSAGE('RENDERACTOR', CREATEDIVTYPE, RENDERHANDLER_CREATEDIV);
  REGISTERACTORMESSAGE('RENDERACTOR', CREATEFROMHTMLTYPE, RENDERHANDLER_CREATEFROMHTML);
  REGISTERACTORMESSAGE('RENDERACTOR', PROPERTYTYPE, RENDERHANDLER_PROPERTY);
  REGISTERACTORMESSAGE('RENDERACTOR', GEOLOCATIONTYPE, RENDERHANDLER_GEOLOCATION);
  REGISTERACTORMESSAGE('RENDERACTOR', LOADSCRIPTTYPE, RENDERHANDLER_LOADSCRIPT);
  REGISTERACTORMESSAGE('RENDERACTOR', RECOVERTYPE, RENDERHANDLER_RECOVER);
  REGISTERACTORMESSAGE('RENDERACTOR', LOADINGINDICATORTYPE, RENDERHANDLER_LOADINGINDICATOR);

  GRAPHICDETACHTYPE = messagetype('GRAPHICDETACH', { ANIMATIONID: stringtype() });
  GRAPHICANIMATETYPE = messagetype('GRAPHICANIMATE', {
    ACTION: stringtype(),
    ANIMATIONID: stringtype(),
    MOTION: optionaltype(objecttype()),
    INTERVAL: optionaltype(numbertype()),
    TIMEOUT: optionaltype(numbertype()),
    DWELL: optionaltype(numbertype()),
    RESTART: optionaltype(anytype())
  });
  REGISTERACTORMESSAGE('RENDERACTOR', GRAPHICANIMATETYPE, RENDERHANDLER_GRAPHICANIMATE);
  REGISTERACTORMESSAGE('RENDERACTOR', GRAPHICDETACHTYPE, RENDERHANDLER_GRAPHICDETACH);
}
