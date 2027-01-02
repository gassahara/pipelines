var STYLETABLEBLOCK = { current: Object.freeze({}) };

var STYLEMETRICFORBIDDEN = Object.freeze({
  font: true, fontSize: true, fontStretch: true, lineHeight: true,
  letterSpacing: true, wordSpacing: true,
  border: true, borderWidth: true,
  borderTop: true, borderRight: true, borderBottom: true, borderLeft: true,
  borderTopWidth: true, borderRightWidth: true, borderBottomWidth: true, borderLeftWidth: true,
  outline: true, outlineWidth: true, outlineOffset: true,
  textDecorationThickness: true, textUnderlineOffset: true,
  strokeWidth: true, backgroundSize: true,
  whiteSpace: true, wordBreak: true, overflowWrap: true, hyphens: true,
  textAlign: true, listStylePosition: true,
  width: true, height: true, minWidth: true, maxWidth: true, minHeight: true, maxHeight: true,
  margin: true, marginTop: true, marginRight: true, marginBottom: true, marginLeft: true,
  padding: true, paddingTop: true, paddingRight: true, paddingBottom: true, paddingLeft: true,
  position: true, display: true, top: true, left: true, right: true, bottom: true, zIndex: true
});

function STYLENORMALIZEKEY(PROP) {
  var TEXT = String(PROP || '');
  if (TEXT.indexOf('--') === 0) return TEXT;
  function scan(INDEX, CAP, ACC) {
    if (INDEX >= TEXT.length) return ACC;
    var CH = TEXT.charAt(INDEX);
    if (CH === '-') return scan(INDEX + 1, true, ACC);
    var NEXT = (CAP === true && CH >= 'a' && CH <= 'z') ? CH.toUpperCase() : CH;
    return scan(INDEX + 1, false, ACC + NEXT);
  }
  return scan(0, false, '');
}

function STYLEPROPALLOWED(PROP) {
  var NORM = STYLENORMALIZEKEY(PROP);
  if (NORM.length === 0) return false;
  if (NORM.indexOf('--') === 0) return true;
  if (Object.prototype.hasOwnProperty.call(STYLEMETRICFORBIDDEN, NORM)) return false;
  if (typeof stylerisappearanceprop === 'function') return stylerisappearanceprop(NORM) === true;
  return true;
}

function STYLECHECKMETRICMAP(MAP, LABEL, BLOCKID) {
  if (!MAP || typeof MAP !== 'object' || Array.isArray(MAP)) return;
  Object.keys(MAP).forEach(function (PROP) {
    var NORM = STYLENORMALIZEKEY(PROP);
    if (Object.prototype.hasOwnProperty.call(STYLEMETRICFORBIDDEN, NORM)) {
      var MERR = new Error('[STYLER] block "' + String(BLOCKID || 'unknown') + '" ' + LABEL
        + ' forbids size/metric property "' + PROP + '": all size, spacing, border width, and wrapping factors belong to LAYOUTACTOR');
      MERR.diagnostic = { KIND: 'styler-metric-forbidden', BLOCKID: String(BLOCKID || 'unknown'), PROPERTY: PROP, CONTEXT: LABEL };
      throw MERR;
    }
  });
  if (typeof stylercheckstylemap === 'function') {
    stylercheckstylemap(MAP, LABEL, BLOCKID);
  }
}

function STYLETABLE() {
  return STYLETABLEBLOCK.current;
}

function STYLETABLEGET(ID) {
  var CURRENT = STYLETABLEBLOCK.current;
  return Object.prototype.hasOwnProperty.call(CURRENT, ID) ? CURRENT[ID] : null;
}

function styledcontextofl(EL) {
  if (!EL) return null;
  var PARENT = EL.parentNode || null;
  return Object.freeze({
    TAG: EL.tagName ? String(EL.tagName).toLowerCase() : null,
    ID: EL.id || null,
    CLASS: (typeof EL.className === 'string') ? EL.className : '',
    PARENTID: PARENT && PARENT.id ? PARENT.id : null,
    PARENTTAG: PARENT && PARENT.tagName ? String(PARENT.tagName).toLowerCase() : null,
    CONTENT: (typeof EL.textContent === 'string') ? EL.textContent.slice(0, 200) : ''
  });
}

function STYLETABLERECORD(EL, STYLE) {
  if (!EL || !EL.id || !STYLE) return false;
  var CURRENT = STYLETABLEBLOCK.current;
  var PREV = Object.prototype.hasOwnProperty.call(CURRENT, EL.id) ? CURRENT[EL.id] : null;
  var PROPS = {};
  if (PREV && PREV.PROPS) Object.keys(PREV.PROPS).forEach(function (K) { PROPS[K] = PREV.PROPS[K]; });
  Object.keys(STYLE).forEach(function (K) {
    if (STYLEPROPALLOWED(K)) PROPS[K] = STYLE[K];
  });
  var NEXT = {};
  Object.keys(CURRENT).forEach(function (K) { NEXT[K] = CURRENT[K]; });
  NEXT[EL.id] = Object.freeze({
    ID: EL.id,
    PROPS: Object.freeze(PROPS),
    CONTEXT: styledcontextofl(EL)
  });
  STYLETABLEBLOCK.current = Object.freeze(NEXT);
  return true;
}

function STYLETABLECLEAR() {
  STYLETABLEBLOCK.current = Object.freeze({});
  return true;
}

function ENSURESTYLESLICE(ENV) {
  return ENSUREENVSLICE(ENV, 'style', function () {
    return { TABLE: {}, RULES: [], COMPILED: {} };
  });
}

function STYLESNAPSHOTREC(STYLE, INDEX, LEN, ACC) {
  if (INDEX >= LEN) return ACC;
  var P = STYLE[INDEX];
  if (typeof STYLE.getPropertyValue === 'function' && STYLEPROPALLOWED(P)) {
    ACC[P] = STYLE.getPropertyValue(P);
  }
  return STYLESNAPSHOTREC(STYLE, INDEX + 1, LEN, ACC);
}

function STYLESNAPSHOTOF(EL) {
  var OUT = {};
  if (!EL || !EL.style) return OUT;
  try {
    Object.keys(EL.style).forEach(function (K) {
      if (typeof EL.style[K] !== 'function' && STYLEPROPALLOWED(K)) {
        OUT[K] = EL.style[K];
      }
    });
    if (typeof EL.style.length === 'number') {
      STYLESNAPSHOTREC(EL.style, 0, EL.style.length, OUT);
    }
  } catch (E) { }
  return OUT;
}

var STYLERULEAXISOPS = Object.freeze(['self', 'parent', 'ancestor', 'child', 'descendant', 'nextsibling', 'previoussibling']);
var STYLERULETRANSFORMKINDS = Object.freeze(['style', 'stylefn', 'tag', 'attrs', 'wrap', 'unwrap', 'text', 'children', 'replace']);

function stylerulechecktransforms(TRANSFORMS, LABEL, BLOCKNOTE) {
  if (!Array.isArray(TRANSFORMS)) return LABEL + ' transforms must be an array';
  if (TRANSFORMS.length === 0) return LABEL + ' transforms must carry at least one transform';
  var FAULT = '';
  TRANSFORMS.some(function (T, TI) {
    var ATLABEL = LABEL + '.transforms[' + TI + ']';
    if (!T || typeof T !== 'object' || Array.isArray(T)) { FAULT = ATLABEL + ' is not an object'; return true; }
    if (STYLERULETRANSFORMKINDS.indexOf(T.kind) === -1) { FAULT = ATLABEL + ' kind "' + String(T.kind) + '" is not one of ' + STYLERULETRANSFORMKINDS.join(', '); return true; }
    if (T.kind === 'stylefn' && typeof T.stylefn !== 'function') { FAULT = ATLABEL + ' needs a stylefn function'; return true; }
    if (T.kind === 'style') {
      try { STYLECHECKMETRICMAP(T.style, ATLABEL + '.style', BLOCKNOTE); }
      catch (STERR) { FAULT = ATLABEL + ': ' + (STERR && STERR.message ? STERR.message : String(STERR)); return true; }
      if (!T.style || typeof T.style !== 'object' || Array.isArray(T.style)) FAULT = ATLABEL + ' needs a style map';
      return FAULT !== '';
    }
    if (T.kind === 'attrs') {
      if (T.set && typeof T.set === 'object' && Object.prototype.hasOwnProperty.call(T.set, 'style')) {
        FAULT = ATLABEL + ' sets raw "style" attribute: use style: {} with appearance properties only';
        return true;
      }
      if ((T.set === undefined || T.set === null || typeof T.set !== 'object') && !Array.isArray(T.remove)) FAULT = ATLABEL + ' needs set or remove';
      return FAULT !== '';
    }
    if (T.kind === 'tag' && typeof T.tag !== 'string') { FAULT = ATLABEL + ' needs a tag name'; return true; }
    if ((T.kind === 'wrap' || T.kind === 'replace') && typeof T.tag !== 'string') { FAULT = ATLABEL + ' needs a tag name'; return true; }
    if (T.kind === 'text' && T.value === undefined) { FAULT = ATLABEL + ' needs a value'; return true; }
    if (T.kind === 'children' && Array.isArray(T.nodes) !== true) { FAULT = ATLABEL + ' needs a nodes array'; return true; }
    return false;
  });
  return FAULT;
}

function STYLERULESVALIDATE(RULES) {
  var APPLIED = [];
  var REJECTED = [];
  var LIST = Array.isArray(RULES) ? RULES : [];
  LIST.forEach(function (RULE, AT) {
    if (!RULE || typeof RULE !== 'object' || Array.isArray(RULE)) {
      REJECTED.push({ AT: AT, KIND: '', REASON: 'a style rule is {category, style|stylefn|transforms}, {name, path, transforms} or one of id/tag/class with style|stylefn' });
      return;
    }
    if (RULE.category !== undefined) {
      if (typeof RULE.category !== 'object' || RULE.category === null || Array.isArray(RULE.category)) {
        REJECTED.push({ AT: AT, KIND: 'category', REASON: 'category must be an object' });
        return;
      }
      var CATFAULT = (typeof sucategoryerror === 'function') ? sucategoryerror(RULE.category) : null;
      if (CATFAULT) { REJECTED.push({ AT: AT, KIND: 'category', REASON: CATFAULT }); return; }
      if (RULE.style === undefined && RULE.stylefn === undefined && RULE.transforms === undefined) {
        REJECTED.push({ AT: AT, KIND: 'category', REASON: 'a category rule carries no style, stylefn or transforms' });
        return;
      }
      if (RULE.style !== undefined) {
        try { STYLECHECKMETRICMAP(RULE.style, 'rules[' + AT + '].style', 'policy'); }
        catch (STERR) { REJECTED.push({ AT: AT, KIND: 'category', REASON: STERR && STERR.message ? STERR.message : String(STERR) }); return; }
      }
      if (RULE.stylefn !== undefined && typeof RULE.stylefn !== 'function') {
        REJECTED.push({ AT: AT, KIND: 'category', REASON: 'stylefn must be a function' });
        return;
      }
      if (RULE.transforms !== undefined) {
        var CTRANS = stylerulechecktransforms(RULE.transforms, 'rules[' + AT + ']', 'policy');
        if (CTRANS) { REJECTED.push({ AT: AT, KIND: 'category', REASON: CTRANS }); return; }
      }
      APPLIED.push({ KIND: 'category', RULE: RULE });
      return;
    }
    if (typeof isaxis === 'function' && isaxis(RULE)) {
      var STEPFAULT = '';
      RULE.path.some(function (STEP, SI) {
        var OP = (STEP && typeof STEP === 'object' && STEP.op !== undefined) ? STEP.op : 'child';
        if (STYLERULEAXISOPS.indexOf(OP) === -1) { STEPFAULT = 'path[' + SI + '] axis "' + String(OP) + '" is not one of ' + STYLERULEAXISOPS.join(', '); return true; }
        return false;
      });
      if (STEPFAULT) { REJECTED.push({ AT: AT, KIND: 'axis', REASON: STEPFAULT }); return; }
      var ATRANS = stylerulechecktransforms(RULE.transforms, 'rules[' + AT + ']', 'policy');
      if (ATRANS) { REJECTED.push({ AT: AT, KIND: 'axis', REASON: ATRANS }); return; }
      APPLIED.push({ KIND: 'axis', RULE: RULE });
      return;
    }
    var SELECTORS = (RULE.id !== undefined ? 1 : 0) + (RULE.tag !== undefined ? 1 : 0) + (RULE.class !== undefined ? 1 : 0);
    if (SELECTORS === 0) {
      REJECTED.push({ AT: AT, KIND: 'rule', REASON: 'a style rule names none of category, path or a selector' });
      return;
    }
    if (SELECTORS > 1) {
      REJECTED.push({ AT: AT, KIND: 'rule', REASON: 'a legacy rule names more than one selector' });
      return;
    }
    if (RULE.style === undefined && typeof RULE.stylefn !== 'function') {
      REJECTED.push({ AT: AT, KIND: 'rule', REASON: 'a legacy rule needs style or stylefn' });
      return;
    }
    if (RULE.axis !== undefined && STYLERULEAXISOPS.indexOf(RULE.axis) === -1) {
      REJECTED.push({ AT: AT, KIND: 'rule', REASON: 'axis "' + String(RULE.axis) + '" is not one of ' + STYLERULEAXISOPS.join(', ') });
      return;
    }
    if (RULE.style !== undefined) {
      try { STYLECHECKMETRICMAP(RULE.style, 'rules[' + AT + '].style', 'policy'); }
      catch (STERR2) { REJECTED.push({ AT: AT, KIND: 'rule', REASON: STERR2 && STERR2.message ? STERR2.message : String(STERR2) }); return; }
    }
    APPLIED.push({ KIND: 'rule', RULE: RULE });
  });
  return { APPLIED: APPLIED, REJECTED: REJECTED };
}

var STYLERULESTATE = (function () {
  var TABLE = {};
  var COMPILED = {};
  return {
    set: function (TARGET, ENTRIES) { TABLE[TARGET] = { RULES: ENTRIES, AT: Date.now() }; return TABLE[TARGET]; },
    own: function (TARGET) { return Object.prototype.hasOwnProperty.call(TABLE, TARGET) ? TABLE[TARGET] : null; },
    drop: function (TARGET) {
      var HAD = Object.prototype.hasOwnProperty.call(TABLE, TARGET);
      delete TABLE[TARGET];
      delete COMPILED[TARGET];
      return HAD;
    },
    setCompiled: function (TARGET, PLAN) { COMPILED[TARGET] = PLAN; return PLAN; },
    getCompiled: function (TARGET) { return Object.prototype.hasOwnProperty.call(COMPILED, TARGET) ? COMPILED[TARGET] : null; },
    targets: function () { return Object.keys(TABLE); },
    reset: function () { TABLE = {}; COMPILED = {}; }
  };
})();

function styleRuleSelectorKey(ENTRY) {
  var R = ENTRY.RULE;
  if (ENTRY.KIND === 'category') {
    var C = R.category || {};
    var PARTS = Object.keys(C).sort().map(function (K) {
      var V = C[K];
      return K + '=' + (typeof V === 'object' && V !== null ? JSON.stringify(V) : String(V));
    });
    return 'category:' + PARTS.join('&');
  }
  if (ENTRY.KIND === 'axis') {
    return 'axis:' + String(R.name || JSON.stringify(R.path));
  }
  if (R.id !== undefined) return 'id:' + String(R.id);
  if (R.tag !== undefined) return 'tag:' + String(R.tag).toLowerCase() + (R.axis ? '@' + R.axis : '');
  if (R.class !== undefined) return 'class:' + String(R.class) + (R.axis ? '@' + R.axis : '');
  return 'unknown';
}

function styleRuleStaticProps(ENTRY) {
  var R = ENTRY.RULE;
  var OUT = {};
  function mergeMap(M) {
    if (!M || typeof M !== 'object') return;
    Object.keys(M).forEach(function (K) {
      var NORM = STYLENORMALIZEKEY(K);
      if (STYLEPROPALLOWED(NORM)) OUT[NORM] = M[K];
    });
  }
  if (R.style) mergeMap(R.style);
  if (Array.isArray(R.transforms)) {
    R.transforms.forEach(function (T) {
      if (T && T.kind === 'style' && T.style) mergeMap(T.style);
    });
  }
  return OUT;
}

function styleParseStaticColor(VAL) {
  if (typeof VAL !== 'string') return null;
  var T = VAL.trim();
  if (T.charAt(0) === '#' || T.indexOf('rgb(') === 0) return T;
  return null;
}

function styleSubBoardChainFor(TARGETID) {
  if (typeof ELEMENTSTATE === 'undefined' || !ELEMENTSTATE || typeof ELEMENTSTATE.ownerBoardOf !== 'function') {
    return { ROOT: TARGETID, TREE: { ID: TARGETID, SUBBOARDS: [] } };
  }
  function climb(CUR, GUARD) {
    if (GUARD <= 0) return CUR;
    var UP = ELEMENTSTATE.ownerBoardOf(CUR);
    if (!UP) return CUR;
    return climb(UP, GUARD - 1);
  }
  var ROOT = climb(String(TARGETID), 64);
  var TREE = ELEMENTSTATE.boardTree(ROOT);
  return { ROOT: ROOT, TREE: TREE || { ID: ROOT, SUBBOARDS: [] } };
}

function STYLERULESCOMPILE(TARGETID, CANDIDATEENTRIES) {
  var INFO = styleSubBoardChainFor(TARGETID);
  var OVERWRITES = [];
  var CONTRADICTIONS = [];
  var PLANS = {};

  function compileNode(NODE, PARENTBOARD, INHERITEDPROPS) {
    var BID = NODE.ID;
    var OWN = (BID === TARGETID && CANDIDATEENTRIES !== undefined)
      ? CANDIDATEENTRIES
      : ((STYLERULESTATE.own(BID) && STYLERULESTATE.own(BID).RULES) || []);
    var LOCALMAP = {};
    var EFFECTIVE = {};
    Object.keys(INHERITEDPROPS).forEach(function (SEL) {
      EFFECTIVE[SEL] = {};
      Object.keys(INHERITEDPROPS[SEL]).forEach(function (PROP) {
        EFFECTIVE[SEL][PROP] = INHERITEDPROPS[SEL][PROP];
      });
    });

    OWN.forEach(function (ENTRY, INDEX) {
      var SEL = styleRuleSelectorKey(ENTRY);
      var PROPS = styleRuleStaticProps(ENTRY);
      var LOCKED = ENTRY.RULE && ENTRY.RULE.lock === true;
      if (!LOCALMAP[SEL]) LOCALMAP[SEL] = {};
      if (!EFFECTIVE[SEL]) EFFECTIVE[SEL] = {};

      Object.keys(PROPS).forEach(function (PROP) {
        var VAL = PROPS[PROP];
        if (Object.prototype.hasOwnProperty.call(LOCALMAP[SEL], PROP) && LOCALMAP[SEL][PROP].VALUE !== VAL) {
          CONTRADICTIONS.push({
            CODE: 'STYLE_INTRA_CONTRADICTION',
            BOARD: BID,
            SELECTOR: SEL,
            PROPERTY: PROP,
            FIRST: LOCALMAP[SEL][PROP].VALUE,
            SECOND: VAL,
            AT: INDEX
          });
          return;
        }
        LOCALMAP[SEL][PROP] = { VALUE: VAL, LOCKED: LOCKED, BOARD: BID };

        var PREV = Object.prototype.hasOwnProperty.call(EFFECTIVE[SEL], PROP) ? EFFECTIVE[SEL][PROP] : null;
        if (PREV !== null && PREV.BOARD !== BID && PREV.VALUE !== VAL) {
          if (PREV.LOCKED === true) {
            CONTRADICTIONS.push({
              CODE: 'STYLE_LOCK_CONTRADICTION',
              BOARD: BID,
              PARENTBOARD: PREV.BOARD,
              SELECTOR: SEL,
              PROPERTY: PROP,
              LOCKEDVALUE: PREV.VALUE,
              ATTEMPTED: VAL
            });
            return;
          }
          OVERWRITES.push({
            BOARD: BID,
            PARENTBOARD: PREV.BOARD,
            SELECTOR: SEL,
            PROPERTY: PROP,
            OVERWRITTEN: PREV.VALUE,
            EFFECTIVE: VAL
          });
        }
        EFFECTIVE[SEL][PROP] = { VALUE: VAL, LOCKED: LOCKED || (PREV ? PREV.LOCKED : false), BOARD: BID };
      });

      var FG = styleParseStaticColor(PROPS.color || (EFFECTIVE[SEL].color && EFFECTIVE[SEL].color.VALUE));
      var BG = styleParseStaticColor(PROPS.backgroundColor || PROPS.background ||
        (EFFECTIVE[SEL].backgroundColor && EFFECTIVE[SEL].backgroundColor.VALUE) ||
        (EFFECTIVE[SEL].background && EFFECTIVE[SEL].background.VALUE));
      if (FG && BG && typeof colorcore !== 'undefined' && typeof colorcontrast !== 'undefined') {
        var FGHEX = colorcore.rgbtohex.apply(null, colorcore.hextorgb(FG, colorcore).concat([colorcore]));
        var BGHEX = colorcore.rgbtohex.apply(null, colorcore.hextorgb(BG, colorcore).concat([colorcore]));
        var RATIO = colorcontrast.contrastratio(FGHEX, BGHEX, colorcore);
        if (FGHEX === BGHEX || RATIO < 1.5) {
          CONTRADICTIONS.push({
            CODE: 'STYLE_ZERO_CONTRAST',
            BOARD: BID,
            SELECTOR: SEL,
            COLOR: FG,
            BACKGROUND: BG,
            RATIO: RATIO
          });
        }
      }
    });

    PLANS[BID] = {
      BOARD: BID,
      PARENTBOARD: PARENTBOARD,
      OWN: OWN,
      EFFECTIVE: EFFECTIVE
    };

    (NODE.SUBBOARDS || []).forEach(function (SUB) {
      compileNode(SUB, BID, EFFECTIVE);
    });
  }

  compileNode(INFO.TREE, null, {});
  return {
    ROOT: INFO.ROOT,
    PLANS: PLANS,
    OVERWRITES: OVERWRITES,
    CONTRADICTIONS: CONTRADICTIONS
  };
}

function STYLEHANDLER_PROPOSE(ENV, ARGS) {
  var TARGET = String(ARGS.TARGET || ARGS.ID || '');
  var PLAN = STYLERULESTATE.getCompiled(TARGET);
  var PROPOSALS = [];
  if (PLAN && PLAN.EFFECTIVE) {
    Object.keys(PLAN.EFFECTIVE).forEach(function (SEL) {
      var PROPS = Object.keys(PLAN.EFFECTIVE[SEL]).reduce(function (ACC, P) {
        if (STYLEPROPALLOWED(P)) ACC[P] = PLAN.EFFECTIVE[SEL][P].VALUE;
        return ACC;
      }, {});
      if (Object.keys(PROPS).length > 0) {
        PROPOSALS.push(Object.freeze({ TARGET: TARGET, SELECTOR: SEL, STYLE: Object.freeze(PROPS), DOMAIN: 'appearance' }));
      }
    });
  }
  return { RESPONSE: Object.freeze({ TARGET: TARGET, PROPOSALS: Object.freeze(PROPOSALS), APPEARANCEONLY: true }) };
}

function STYLEHANDLER_APPLYSTYLE(ENV, ARGS) {
  var LIST = (typeof DOMWALKELEMENTS === 'function') ? DOMWALKELEMENTS(ARGS.OBJECT) : [];
  var APPLIED = 0;
  var RULESAPPLIED = 0;
  var FN = (typeof ARGS.FN === 'function') ? ARGS.FN : null;
  var CONTEXTENV = (ARGS.ENV && typeof ARGS.ENV === 'object') ? ARGS.ENV : (ENV || {});
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : (typeof stylizercore !== 'undefined' ? stylizercore : null);
  var RULES = Array.isArray(ARGS.RULES) ? ARGS.RULES : [];
  LIST.forEach(function (EL) {
    if (FN) {
      FN(EL, CONTEXTENV);
      var AFTER = STYLESNAPSHOTOF(EL);
      STYLECHECKMETRICMAP(AFTER, 'applystyle.fn', EL.id || 'unknown');
      STYLETABLERECORD(EL, AFTER);
      APPLIED += 1;
    }
    if (RULES.length > 0 && typeof SUREWRITESTYLEATTRS === 'function') {
      RULESAPPLIED += SUREWRITESTYLEATTRS(EL, RULES, SC, ARGS.AXES || []);
      STYLETABLERECORD(EL, STYLESNAPSHOTOF(EL));
    }
  });
  var ENTRIES = LIST.reduce(function (ACC, EL) {
    if (EL && EL.id && STYLETABLEGET(EL.id)) return ACC.concat([STYLETABLEGET(EL.id)]);
    return ACC;
  }, []);
  return { RESPONSE: { APPLIED: APPLIED, RULESAPPLIED: RULESAPPLIED, ENTRIES: ENTRIES } };
}

function STYLEHANDLER_SETRULES(ENV, ARGS) {
  var CHECK = STYLERULESVALIDATE(ARGS.RULES);
  if (CHECK.REJECTED.length > 0) {
    return {
      RESPONSE: {
        TARGET: ARGS.TARGET,
        APPLIED: 0,
        REJECTED: CHECK.REJECTED,
        OVERWRITES: [],
        CONTRADICTIONS: []
      }
    };
  }
  var COMPILED = STYLERULESCOMPILE(ARGS.TARGET, CHECK.APPLIED);
  if (COMPILED.CONTRADICTIONS.length > 0) {
    return {
      RESPONSE: {
        TARGET: ARGS.TARGET,
        APPLIED: 0,
        REJECTED: CHECK.REJECTED,
        OVERWRITES: COMPILED.OVERWRITES,
        CONTRADICTIONS: COMPILED.CONTRADICTIONS,
        ERROR: '[STYLERACTOR] style policy contradictions detected for "' + String(ARGS.TARGET) + '"'
      }
    };
  }
  STYLERULESTATE.set(ARGS.TARGET, CHECK.APPLIED);
  Object.keys(COMPILED.PLANS).forEach(function (BID) {
    STYLERULESTATE.setCompiled(BID, COMPILED.PLANS[BID]);
  });
  var REAPPLY = STYLERULESREAPPLYTOPDOWN(COMPILED.ROOT);
  return {
    RESPONSE: {
      TARGET: ARGS.TARGET,
      APPLIED: CHECK.APPLIED.length,
      REJECTED: CHECK.REJECTED,
      OVERWRITES: COMPILED.OVERWRITES,
      CONTRADICTIONS: [],
      REAPPLIED: REAPPLY
    }
  };
}

function STYLEHANDLER_DROPRULES(ENV, ARGS) {
  var HAD = STYLERULESTATE.drop(ARGS.TARGET);
  var COMPILED = STYLERULESCOMPILE(ARGS.TARGET, undefined);
  Object.keys(COMPILED.PLANS).forEach(function (BID) {
    STYLERULESTATE.setCompiled(BID, COMPILED.PLANS[BID]);
  });
  return { RESPONSE: { TARGET: ARGS.TARGET, APPLIED: HAD, OVERWRITES: COMPILED.OVERWRITES } };
}

function STYLEHANDLER_QUERYRULES(ENV, ARGS) {
  var OWN = STYLERULESTATE.own(ARGS.TARGET);
  var PLAN = STYLERULESTATE.getCompiled(ARGS.TARGET);
  return {
    RESPONSE: {
      TARGET: ARGS.TARGET,
      DECLARED: OWN === null ? null : OWN.RULES.map(function (E) { return { KIND: E.KIND, RULE: E.RULE }; }),
      COMPILED: PLAN,
      EFFECTIVE: OWN === null ? null : STYLERULESREAPPLYTARGET(ARGS.TARGET)
    }
  };
}

function STYLERULESREAPPLYTARGET(TARGET) {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return { TARGET: TARGET, APPLIED: 0, ABSENT: true };
  var EL = document.getElementById(TARGET);
  var OWN = STYLERULESTATE.own(TARGET);
  if (!EL) return { TARGET: TARGET, APPLIED: 0, ABSENT: true };
  if (OWN === null || OWN.RULES.length === 0) return { TARGET: TARGET, APPLIED: 0, EMPTY: true };
  var RULES = [];
  var AXES = [];
  OWN.RULES.forEach(function (E) { if (E.KIND === 'axis') AXES.push(E.RULE); else RULES.push(E.RULE); });
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : (typeof stylizercore !== 'undefined' ? stylizercore : null);
  var APPLIED = 0;
  try { APPLIED = SUREWRITESTYLEATTRS(EL, RULES, SC, AXES); }
  catch (WERR) { return { TARGET: TARGET, APPLIED: 0, ERROR: WERR && WERR.message ? WERR.message : String(WERR) }; }
  STYLETABLERECORD(EL, STYLESNAPSHOTOF(EL));
  return { TARGET: TARGET, APPLIED: APPLIED };
}

function STYLERULESREAPPLYTOPDOWN(ROOTID) {
  var INFO = styleSubBoardChainFor(ROOTID);
  var OUT = [];
  function visit(NODE) {
    if (!NODE) return;
    if (STYLERULESTATE.own(NODE.ID) !== null) {
      OUT.push(STYLERULESREAPPLYTARGET(NODE.ID));
    }
    (NODE.SUBBOARDS || []).forEach(visit);
  }
  visit(INFO.TREE);
  return OUT;
}

function STYLERULESREAPPLY() {
  return STYLERULESTATE.targets().reduce(function (OUT, TARGET) {
    var OWN = STYLERULESTATE.own(TARGET);
    if (OWN === null || OWN.RULES.length === 0) return OUT;
    var REPLY = STYLERULESREAPPLYTARGET(TARGET);
    if (REPLY.APPLIED > 0 || REPLY.ERROR !== undefined) return OUT.concat([REPLY]);
    return OUT;
  }, []);
}

function STYLEHANDLER_GETSTYLE(ENV, ARGS) {
  var EL = requireelement(ARGS.ID, function () { return null; });
  if (!EL) return FAILEDELEMENT(ARGS.ID);
  var COMPUTED = window.getComputedStyle(EL);
  var STYLEOBJ = Array.prototype.slice.call(COMPUTED).reduce(function (ACC, PROP) {
    ACC[PROP] = COMPUTED.getPropertyValue(PROP);
    return ACC;
  }, {});
  return { RESPONSE: STYLEOBJ };
}

function STYLEHANDLER_SETSTYLEMAP(ARGS, MAP, LABEL) {
  if (MAP && typeof MAP === 'object') {
    STYLECHECKMETRICMAP(MAP, LABEL, ARGS.ID || 'unknown');
  }
  return WITHELEMENTRETRY(ARGS.ID, null, function (EL) {
    Object.keys(MAP || {}).forEach(function (PROP) { EL.style[PROP] = MAP[PROP]; });
    STYLETABLERECORD(EL, MAP || {});
  }).then(function () { return { RESPONSE: true }; })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function STYLEHANDLER_SETSTYLES(ENV, ARGS) {
  return STYLEHANDLER_SETSTYLEMAP(ARGS, ARGS.STYLES, 'setstyles.styles');
}

function STYLEHANDLER_SETSTYLE(ENV, ARGS) {
  return STYLEHANDLER_SETSTYLEMAP(ARGS, ARGS.VALUE, 'setstyle.value');
}

function STYLEHANDLER_PALETTEGENERATE(ENV, ARGS) {
  if (typeof ARGS.RULESET !== 'function') return { RESPONSE: { ERROR: 'PALETTEGENERATE requires RULESET as a function' } };
  return { RESPONSE: { PALETTE: ARGS.RULESET(ARGS.OVERRIDES || {}) } };
}

function STYLEHANDLER_SETACCENT(ENV, ARGS) {
  var SELECTOR = ARGS.SELECTOR;
  if (!SELECTOR || typeof SELECTOR !== 'object') return { RESPONSE: { ERROR: 'SETACCENT requires SELECTOR object' } };
  var HEX = ARGS.HEX;
  if (typeof HEX !== 'string' || HEX.charAt(0) !== '#') return { RESPONSE: { ERROR: 'SETACCENT requires HEX as a #RRGGBB string' } };
  var PROP = ARGS.PROP || 'color';
  if (STYLEPROPALLOWED(PROP) !== true) {
    return { RESPONSE: { ERROR: 'SETACCENT property "' + PROP + '" is not an allowed appearance property' } };
  }
  var root = document.getElementById('approot') || document.body;
  if (!root) return { RESPONSE: { ERROR: 'SETACCENT root not found' } };
  var rule = { style: {} };
  if (SELECTOR.id) rule.id = SELECTOR.id;
  if (SELECTOR.tag) rule.tag = SELECTOR.tag;
  if (SELECTOR.class) rule.class = SELECTOR.class;
  if (!rule.id && !rule.tag && !rule.class) return { RESPONSE: { ERROR: 'SETACCENT selector must declare id, tag, or class' } };
  rule.style[PROP] = HEX;
  var SC = (typeof getstylizercore === 'function') ? getstylizercore() : null;
  var applied = SUREWRITESTYLEATTRS(root, [rule], SC);
  return { RESPONSE: { APPLIED: applied, REF: ARGS.REF || null, HEX: HEX, PROP: PROP } };
}

var STYLEBEHAVIOR;
var APPLYSTYLETYPE;
var STYLESETRULESTYPE;
var STYLEDROPRULESTYPE;
var STYLERULESQUERYTYPE;
var STYLEPROPOSETYPE;
var GETSTYLETYPE;
var SETSTYLESTYPE;
var SETSTYLETYPE;
var PALETTEGENERATETYPE;
var SETACCENTTYPE;
var REWRITESTYLEATTRSTYPE;
var CONSOLIDATESTYLESTYPE;
var OPTIMIZECONTRASTTYPE;
var OPTIMIZEHARMONYTYPE;
var OPTIMIZETEXTVISIBILITYTYPE;
var OPTIMIZEBUTTONVISIBILITYTYPE;
var VERIFYCONTRASTTYPE;
var VERIFYTEXTVISIBILITYTYPE;
var VERIFYBUTTONVISIBILITYTYPE;
var VERIFYHARMONYTYPE;
var CHECKFOCUSVISIBILITYTYPE;
var LEGIBILITYAUDITTYPE;

function STARTSTYLEACTOR(OPTIONS) {
  if (OPTIONS !== undefined) {
    var LVL = (typeof verbositylevel === 'function') ? verbositylevel(OPTIONS) : undefined;
    if (LVL !== undefined && typeof SETWORLDMAPVERBOSITY === 'function') SETWORLDMAPVERBOSITY(LVL);
  }
  return {
    GETSTATE: function () { return STYLETABLE(); },
    DISPATCH: function (MESSAGE) { return DISPATCHTOACTOR('STYLERACTOR', STYLEBEHAVIOR, MESSAGE); }
  };
}

function styleactorregister() {
  APPLYSTYLETYPE = messagetype('APPLYSTYLE', {
    OBJECT: anytype(),
    ENV: optionaltype(anytype()),
    FN: optionaltype(anytype()),
    RULES: optionaltype(anytype()),
    AXES: optionaltype(anytype())
  });
  STYLESETRULESTYPE = messagetype('STYLESETRULES', {
    TARGET: stringtype(),
    RULES: arraytype()
  });
  STYLEDROPRULESTYPE = messagetype('STYLEDROPRULES', {
    TARGET: stringtype()
  });
  STYLERULESQUERYTYPE = messagetype('STYLERULESQUERY', {
    TARGET: stringtype()
  });
  STYLEPROPOSETYPE = messagetype('STYLEPROPOSE', {
    TARGET: stringtype(),
    SNAPSHOT: optionaltype(objecttype())
  });
  GETSTYLETYPE = messagetype('GETSTYLE', {
    ID: stringtype()
  });
  SETSTYLESTYPE = messagetype('SETSTYLES', {
    ID: stringtype(),
    STYLES: objecttype()
  });
  SETSTYLETYPE = messagetype('SETSTYLE', {
    ID: stringtype(),
    VALUE: objecttype()
  });
  PALETTEGENERATETYPE = messagetype('PALETTEGENERATE', {
    ID: optionaltype(stringtype()),
    RULESET: functiontype(),
    OVERRIDES: optionaltype(objecttype())
  });
  SETACCENTTYPE = messagetype('SETACCENT', {
    SELECTOR: objecttype(),
    PROP: stringtype(),
    HEX: stringtype(),
    REF: optionaltype(anytype())
  });
  REWRITESTYLEATTRSTYPE = messagetype('REWRITESTYLEATTRS', {
    ID: stringtype(),
    RULES: arraytype(),
    AXES: optionaltype(arraytype())
  });
  CONSOLIDATESTYLESTYPE = messagetype('CONSOLIDATESTYLES', {
    ID: stringtype(),
    SAFEPROPS: optionaltype(arraytype())
  });
  OPTIMIZECONTRASTTYPE = messagetype('OPTIMIZECONTRAST', {
    ID: stringtype(),
    THEMESTYLES: optionaltype(objecttype()),
    OPTIONS: optionaltype(objecttype())
  });
  OPTIMIZEHARMONYTYPE = messagetype('OPTIMIZEHARMONY', {
    ID: stringtype(),
    THEMESTYLES: optionaltype(objecttype()),
    OPTIONS: optionaltype(objecttype())
  });
  OPTIMIZETEXTVISIBILITYTYPE = messagetype('OPTIMIZETEXTVISIBILITY', {
    ID: stringtype(),
    THEMESTYLES: optionaltype(objecttype()),
    OPTIONS: optionaltype(objecttype())
  });
  OPTIMIZEBUTTONVISIBILITYTYPE = messagetype('OPTIMIZEBUTTONVISIBILITY', {
    ID: stringtype(),
    THEMESTYLES: optionaltype(objecttype()),
    OPTIONS: optionaltype(objecttype())
  });
  VERIFYCONTRASTTYPE = messagetype('VERIFYCONTRAST', {
    ID: stringtype(),
    MINRATIO: optionaltype(numbertype())
  });
  VERIFYTEXTVISIBILITYTYPE = messagetype('VERIFYTEXTVISIBILITY', {
    ID: stringtype()
  });
  VERIFYBUTTONVISIBILITYTYPE = messagetype('VERIFYBUTTONVISIBILITY', {
    ID: stringtype()
  });
  VERIFYHARMONYTYPE = messagetype('VERIFYHARMONY', {
    ID: stringtype(),
    OPTIONS: optionaltype(objecttype())
  });
  CHECKFOCUSVISIBILITYTYPE = messagetype('CHECKFOCUSVISIBILITY', {
    ID: stringtype()
  });
  LEGIBILITYAUDITTYPE = messagetype('LEGIBILITYAUDIT', {
    ID: optionaltype(stringtype()),
    SUBJECT: optionaltype(objecttype()),
    VALUE: optionaltype(anytype()),
    OPTIONS: optionaltype(objecttype()),
    PASS: optionaltype(numbertype()),
    CORRECT: optionaltype(booleantype()),
    CENSUS: optionaltype(objecttype())
  });

  // Appearance-only handlers stay on STYLERACTOR
  REGISTERACTORMESSAGE('STYLERACTOR', APPLYSTYLETYPE, STYLEHANDLER_APPLYSTYLE);
  REGISTERACTORMESSAGE('STYLERACTOR', STYLESETRULESTYPE, STYLEHANDLER_SETRULES);
  REGISTERACTORMESSAGE('STYLERACTOR', STYLEDROPRULESTYPE, STYLEHANDLER_DROPRULES);
  REGISTERACTORMESSAGE('STYLERACTOR', STYLERULESQUERYTYPE, STYLEHANDLER_QUERYRULES);
  REGISTERACTORMESSAGE('STYLERACTOR', STYLEPROPOSETYPE, STYLEHANDLER_PROPOSE);
  REGISTERACTORMESSAGE('STYLERACTOR', GETSTYLETYPE, STYLEHANDLER_GETSTYLE);
  REGISTERACTORMESSAGE('STYLERACTOR', SETSTYLESTYPE, STYLEHANDLER_SETSTYLES);
  REGISTERACTORMESSAGE('STYLERACTOR', SETSTYLETYPE, STYLEHANDLER_SETSTYLE);
  REGISTERACTORMESSAGE('STYLERACTOR', PALETTEGENERATETYPE, STYLEHANDLER_PALETTEGENERATE);
  REGISTERACTORMESSAGE('STYLERACTOR', SETACCENTTYPE, STYLEHANDLER_SETACCENT);
  REGISTERACTORMESSAGE('STYLERACTOR', REWRITESTYLEATTRSTYPE, OPTIMIZERHANDLERFOR('rewritestyleattrs'));
  REGISTERACTORMESSAGE('STYLERACTOR', CONSOLIDATESTYLESTYPE, OPTIMIZERHANDLERFOR('consolidatestyles'));
  REGISTERACTORMESSAGE('STYLERACTOR', OPTIMIZECONTRASTTYPE, OPTIMIZERHANDLERFOR('optimizecontrast'));
  REGISTERACTORMESSAGE('STYLERACTOR', OPTIMIZEHARMONYTYPE, OPTIMIZERHANDLERFOR('optimizeharmony'));
  REGISTERACTORMESSAGE('STYLERACTOR', VERIFYCONTRASTTYPE, OPTIMIZERHANDLERFOR('verifycontrast'));
  REGISTERACTORMESSAGE('STYLERACTOR', VERIFYHARMONYTYPE, OPTIMIZERHANDLERFOR('verifyharmony'));
  REGISTERACTORMESSAGE('STYLERACTOR', CHECKFOCUSVISIBILITYTYPE, OPTIMIZERHANDLERFOR('checkfocusvisibility'));

  // Size / typography-metric / target-size handlers belong exclusively to LAYOUTACTOR
  REGISTERACTORMESSAGE('LAYOUTACTOR', OPTIMIZETEXTVISIBILITYTYPE, OPTIMIZERHANDLERFOR('optimizetextvisibility'));
  REGISTERACTORMESSAGE('LAYOUTACTOR', OPTIMIZEBUTTONVISIBILITYTYPE, OPTIMIZERHANDLERFOR('optimizebuttonvisibility'));
  REGISTERACTORMESSAGE('LAYOUTACTOR', VERIFYTEXTVISIBILITYTYPE, OPTIMIZERHANDLERFOR('verifytextvisibility'));
  REGISTERACTORMESSAGE('LAYOUTACTOR', VERIFYBUTTONVISIBILITYTYPE, OPTIMIZERHANDLERFOR('verifybuttonvisibility'));
  REGISTERACTORMESSAGE('LAYOUTACTOR', LEGIBILITYAUDITTYPE, RENDERHANDLER_LEGIBILITYAUDIT);

  STYLEBEHAVIOR = makebehaviour('STYLERACTOR');
  REGISTERDISPATCH('STYLERACTOR', STYLEBEHAVIOR);
  REGISTERACTORSTATE('STYLERACTOR', {});
}
