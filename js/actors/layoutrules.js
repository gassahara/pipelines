var LAYOUTRULESKINDS = Object.freeze(['read', 'reading', 'relation', 'ladder', 'budget', 'veto', 'guard', 'fit', 'arrange', 'weights', 'bounds', 'placement']);

var LAYOUTHARDRULES = Object.freeze({
  MINPX: 1,
  TARGETPX: 44,
  FONTMINPX: 12
});

var LAYOUTPLACEMENTFIELDS = Object.freeze(['tag', 'span', 'gap', 'cap', 'margin']);

function LAYOUTHARDINTERACTIVE(EL) {
  if (!EL || typeof EL !== 'object') return false;
  var TAG = String(EL.tagName || '').toLowerCase();
  if (TAG === 'button' || TAG === 'input' || TAG === 'select' || TAG === 'textarea') return true;
  return typeof EL.getAttribute === 'function' && EL.getAttribute('role') === 'button';
}

var LAYOUTRULESWEIGHTKEYS = Object.freeze(['move', 'resize', 'fit', 'draw', 'fixers', 'flowmove', 'proposals', 'arrange']);

var LAYOUTRULESLADDER = Object.freeze(['overflow', 'overlay', 'overlap', 'spacing', 'scrollability', 'legibility', 'focus']);
var LAYOUTRULESSHAPES = Object.freeze(['stack', 'split', 'grid-2', 'grid-3', 'sidebar']);
var LAYOUTRULESREADINGS = Object.freeze(['subject', 'own', 'side', 'frame', 'over']);

var LAYOUTRULESPEC = Object.freeze({
  read: Object.freeze({
    rectify: Object.freeze({ kind: 'enum', values: Object.freeze(['label', 'container']), dflt: 'label' }),
    mincellwidth: Object.freeze({ kind: 'number', min: 1, dflt: 8 }),
    mincellheight: Object.freeze({ kind: 'number', min: 1, dflt: 8 }),
    chainlimit: Object.freeze({ kind: 'number', min: 1, dflt: 8 }),
    maxcells: Object.freeze({ kind: 'number', min: 1, dflt: 262144 }),
    requireclosed: Object.freeze({ kind: 'boolean', dflt: false })
  }),
  reading: Object.freeze({
    prefer: Object.freeze({ kind: 'enumlist', values: LAYOUTRULESREADINGS, dflt: LAYOUTRULESREADINGS.slice() })
  }),
  relation: Object.freeze({
    adjacentgap: Object.freeze({ kind: 'number', min: 0, dflt: 2 }),
    tolwidth: Object.freeze({ kind: 'number', min: 0, dflt: 1 }),
    tolcenter: Object.freeze({ kind: 'number', min: 0, dflt: 1 }),
    minband: Object.freeze({ kind: 'number', min: 1, dflt: 2 }),
    topoverlap: Object.freeze({ kind: 'number', min: 0, dflt: 0.5 })
  }),
  ladder: Object.freeze({
    stages: Object.freeze({ kind: 'enumlist', values: LAYOUTRULESLADDER, dflt: LAYOUTRULESLADDER.slice() })
  }),
  budget: Object.freeze({
    slack: Object.freeze({ kind: 'number', min: 0, dflt: 24 }),
    mingap: Object.freeze({ kind: 'number', min: 0, dflt: 12 }),
    mingain: Object.freeze({ kind: 'number', min: 0, dflt: 200 }),
    minfill: Object.freeze({ kind: 'number', min: 0, max: 10000, dflt: 5000 }),
    passes: Object.freeze({ kind: 'number', min: 1, max: 4, dflt: 2 })
  }),
  veto: Object.freeze({
    drawn: Object.freeze({ kind: 'boolean', dflt: true }),
    fixed: Object.freeze({ kind: 'boolean', dflt: true }),
    control: Object.freeze({ kind: 'boolean', dflt: true })
  }),
  guard: Object.freeze({
    keep: Object.freeze({ kind: 'enum', values: Object.freeze(['gain-and-violations', 'violations-only']), dflt: 'gain-and-violations' })
  }),
  fit: Object.freeze({
    reflowgap: Object.freeze({ kind: 'number', min: 0, dflt: 8 }),
    clampviewport: Object.freeze({ kind: 'boolean', dflt: true }),
    beside: Object.freeze({ kind: 'enum', values: Object.freeze(['adaptive', 'reflow', 'shrink']), dflt: 'adaptive' }),
    push: Object.freeze({ kind: 'enum', values: Object.freeze(['siblings', 'flow']), dflt: 'siblings' })
  }),
  arrange: Object.freeze({
    order: Object.freeze({ kind: 'enumlist', values: LAYOUTRULESSHAPES, dflt: LAYOUTRULESSHAPES.slice() }),
    gap: Object.freeze({ kind: 'number', min: 0, dflt: 16 }),
    narrowcap: Object.freeze({ kind: 'number', min: 1, max: 80, dflt: 35 }),
    sticky: Object.freeze({ kind: 'number', min: 1, dflt: 2 }),
    widthedges: Object.freeze({ kind: 'numberlist', min: 2, dflt: Object.freeze([520, 880]) }),
    heightedges: Object.freeze({ kind: 'numberlist', min: 2, dflt: Object.freeze([480, 800]) }),
    bases: Object.freeze({ kind: 'shapeweights', dflt: null })
  }),
  weights: Object.freeze({
    move: Object.freeze({ kind: 'number', min: 0, dflt: 110 }),
    resize: Object.freeze({ kind: 'number', min: 0, dflt: 110 }),
    fit: Object.freeze({ kind: 'number', min: 0, dflt: 95 }),
    draw: Object.freeze({ kind: 'number', min: 0, dflt: 90 }),
    fixers: Object.freeze({ kind: 'number', min: 0, dflt: 80 }),
    flowmove: Object.freeze({ kind: 'number', min: 0, dflt: 70 }),
    proposals: Object.freeze({ kind: 'number', min: 0, dflt: 60 }),
    arrange: Object.freeze({ kind: 'number', min: 0, dflt: 50 })
  }),
  bounds: Object.freeze({
    growcap: Object.freeze({ kind: 'number', min: 0, dflt: 0 }),
    overflow: Object.freeze({ kind: 'enum', values: Object.freeze(['allow', 'clamp']), dflt: 'allow' }),
    overlap: Object.freeze({ kind: 'enum', values: Object.freeze(['allow', 'ban']), dflt: 'allow' })
  }),
  placement: Object.freeze({
    rules: Object.freeze({ kind: 'placementrules', dflt: [] })
  })
});

var LAYOUTBASETABLE = Object.freeze({
  'stack': Object.freeze({ narrow: 8, medium: 6, wide: 4 }),
  'split': Object.freeze({ narrow: 0, medium: 6, wide: 8 }),
  'grid-2': Object.freeze({ narrow: 0, medium: 5, wide: 7 }),
  'grid-3': Object.freeze({ narrow: 0, medium: 0, wide: 6 }),
  'sidebar': Object.freeze({ narrow: 2, medium: 5, wide: 6 })
});

function layoutruleisnumber(VALUE) {
  return typeof VALUE === 'number' && isFinite(VALUE);
}

function layoutrulecheckparam(KIND, NAME, SPEC, VALUE) {
  if (SPEC.kind === 'number') {
    if (!layoutruleisnumber(VALUE)) return 'not a finite number';
    if (SPEC.min !== undefined && VALUE < SPEC.min) return 'below minimum ' + SPEC.min;
    if (SPEC.max !== undefined && VALUE > SPEC.max) return 'above maximum ' + SPEC.max;
    return null;
  }
  if (SPEC.kind === 'boolean') return (typeof VALUE === 'boolean') ? null : 'not a boolean';
  if (SPEC.kind === 'enum') return (SPEC.values.indexOf(VALUE) !== -1) ? null : 'not one of ' + SPEC.values.join(', ');
  if (SPEC.kind === 'enumlist') {
    if (Array.isArray(VALUE) !== true || VALUE.length === 0) return 'not a non-empty list';
    var STRANGER = VALUE.filter(function (V) { return SPEC.values.indexOf(V) === -1; });
    if (STRANGER.length > 0) return 'names outside ' + SPEC.values.join(', ') + ': ' + String(STRANGER[0]);
    var SEEND = {};
    var DUPE = VALUE.some(function (V) { if (SEEND[V] === true) return true; SEEND[V] = true; return false; });
    if (DUPE === true) return 'repeats a name';
    return null;
  }
  if (SPEC.kind === 'numberlist') {
    if (Array.isArray(VALUE) !== true || VALUE.length < SPEC.min) return 'not a list of at least ' + SPEC.min + ' numbers';
    var BAD = VALUE.filter(function (V) { return !layoutruleisnumber(V) || V < 0; });
    if (BAD.length > 0) return 'carries a non-number or negative';
    var ASCENDING = true;
    var P = 1;
    while (P < VALUE.length) { if (!(VALUE[P] > VALUE[P - 1])) ASCENDING = false; P = P + 1; }
    if (ASCENDING !== true) return 'must ascend';
    return null;
  }
  if (SPEC.kind === 'shapeweights') {
    if (VALUE === null || typeof VALUE !== 'object' || Array.isArray(VALUE)) return 'not an object of shape weights';
    var KNOWN = Object.keys(VALUE);
    var FOREIGN = KNOWN.filter(function (S) { return LAYOUTRULESSHAPES.indexOf(S) === -1; });
    if (FOREIGN.length > 0) return 'names no shape: ' + FOREIGN[0];
    var SHAPEBAD = KNOWN.some(function (S) {
      var ENTRY = VALUE[S];
      if (ENTRY === undefined) return false;
      if (typeof ENTRY !== 'object' || ENTRY === null) return true;
      return ['narrow', 'medium', 'wide'].some(function (C) {
        return ENTRY[C] !== undefined && (!layoutruleisnumber(ENTRY[C]) || Math.round(ENTRY[C]) !== ENTRY[C]);
      });
    });
    if (SHAPEBAD === true) return 'a shape entry must carry integer narrow/medium/wide points';
    return null;
  }
  if (SPEC.kind === 'placementrules') {
    if (Array.isArray(VALUE) !== true) return 'rules must be a list';
    var BADR = '';
    var SEENTAGS = {};
    VALUE.forEach(function (R) {
      if (BADR !== '') return;
      if (!R || typeof R !== 'object' || Array.isArray(R)) { BADR = 'a placement rule is not a record'; return; }
      var RK = Object.keys(R);
      for (var X = 0; X < RK.length; X += 1) {
        if (LAYOUTPLACEMENTFIELDS.indexOf(RK[X]) === -1) { BADR = 'unknown placement field ' + RK[X]; return; }
      }
      if (R.tag === undefined) { BADR = 'a placement rule needs a tag (name or *)'; return; }
      if (typeof R.tag !== 'string' || (R.tag !== '*' && !/^[a-z]+$/.test(R.tag))) { BADR = 'tag must be a lowercase name or *'; return; }
      if (SEENTAGS[R.tag] === true) { BADR = 'repeats placement rule for tag "' + R.tag + '"'; return; }
      SEENTAGS[R.tag] = true;
      if (R.span !== undefined && (!layoutruleisnumber(R.span) || R.span <= 0 || R.span > 100)) BADR = 'span must be a percentage 1..100';
      else if (R.gap !== undefined && (!layoutruleisnumber(R.gap) || R.gap < 0)) BADR = 'gap must be a non-negative number';
      else if (R.cap !== undefined && (!layoutruleisnumber(R.cap) || R.cap < 0)) BADR = 'cap must be a non-negative number';
      else if (R.margin !== undefined && (!layoutruleisnumber(R.margin) || R.margin < 0)) BADR = 'margin must be a non-negative number';
      else if (typeof R.cap === 'number' && R.cap > 0 && typeof R.margin === 'number' && R.margin * 2 >= R.cap) {
        BADR = 'margin*2 (' + String(R.margin * 2) + ') leaves no room inside cap (' + String(R.cap) + ')';
      }
    });
    if (BADR !== '') return BADR;
    return null;
  }
  return 'kind-unknown spec ' + SPEC.kind;
}

function LAYOUTRULESvalidate(RULES) {
  var APPLIED = [];
  var REJECTED = [];
  var SEENKINDS = {};
  var LIST = Array.isArray(RULES) ? RULES : [];
  LIST.forEach(function (RULE, INDEX) {
    if (RULE === null || typeof RULE !== 'object' || Array.isArray(RULE)) {
      REJECTED.push({ AT: INDEX, KIND: '', REASON: 'a rule is {kind, params}' });
      return;
    }
    var KIND = (typeof RULE.KIND === 'string') ? RULE.KIND : ((typeof RULE.kind === 'string') ? RULE.kind : '');
    if (LAYOUTRULESKINDS.indexOf(KIND) === -1) {
      REJECTED.push({ AT: INDEX, KIND: KIND, REASON: 'unknown kind: the language knows ' + LAYOUTRULESKINDS.join(', ') });
      return;
    }
    if (SEENKINDS[KIND] === true) {
      REJECTED.push({ AT: INDEX, KIND: KIND, REASON: 'duplicate kind "' + KIND + '" in one rule list: combine into one record' });
      return;
    }
    var PARAMS = (RULE.PARAMS === undefined) ? (RULE.params === undefined ? {} : RULE.params) : RULE.PARAMS;
    if (PARAMS === null || typeof PARAMS !== 'object' || Array.isArray(PARAMS)) {
      REJECTED.push({ AT: INDEX, KIND: KIND, REASON: 'params must be an object or absent' });
      return;
    }
    var SPEC = LAYOUTRULESPEC[KIND];
    var CLEAN = {};
    var BAD = '';
    Object.keys(PARAMS).forEach(function (NAME) {
      if (BAD !== '') return;
      if (SPEC[NAME] === undefined) { BAD = 'names no param of ' + KIND + ': ' + NAME; return; }
      var FAULT = layoutrulecheckparam(KIND, NAME, SPEC[NAME], PARAMS[NAME]);
      if (FAULT !== null) BAD = NAME + ' ' + FAULT;
      else CLEAN[NAME] = PARAMS[NAME];
    });
    if (BAD !== '') { REJECTED.push({ AT: INDEX, KIND: KIND, REASON: BAD }); return; }
    SEENKINDS[KIND] = true;
    APPLIED.push({ KIND: KIND, PARAMS: CLEAN });
  });
  return { APPLIED: APPLIED, REJECTED: REJECTED };
}

var LAYOUTRULESTATE = (function () {
  var TABLE = {};
  var COMPILED = {};
  return {
    set: function (TARGET, MAP) { TABLE[TARGET] = MAP; return MAP; },
    own: function (TARGET) { return Object.prototype.hasOwnProperty.call(TABLE, TARGET) ? TABLE[TARGET] : null; },
    drop: function (TARGET) {
      var HAD = Object.prototype.hasOwnProperty.call(TABLE, TARGET);
      delete TABLE[TARGET];
      delete COMPILED[TARGET];
      return HAD;
    },
    setCompiled: function (TARGET, EFFECTIVE) { COMPILED[TARGET] = EFFECTIVE; return EFFECTIVE; },
    compiled: function (TARGET) { return Object.prototype.hasOwnProperty.call(COMPILED, TARGET) ? COMPILED[TARGET] : null; },
    targets: function () { return Object.keys(TABLE); },
    reset: function () { TABLE = {}; COMPILED = {}; }
  };
})();

function LAYOUTRULESdefaults(KIND) {
  var SPEC = LAYOUTRULESPEC[KIND];
  var OUT = {};
  if (!SPEC) return OUT;
  Object.keys(SPEC).forEach(function (NAME) {
    if (SPEC[NAME].kind === 'shapeweights') OUT[NAME] = (LAYOUTBASETABLE ? Object.keys(LAYOUTBASETABLE).reduce(function (ACC, S) {
      ACC[S] = { narrow: LAYOUTBASETABLE[S].narrow, medium: LAYOUTBASETABLE[S].medium, wide: LAYOUTBASETABLE[S].wide };
      return ACC;
    }, {}) : null);
    else if (SPEC[NAME].kind === 'placementrules') OUT[NAME] = [];
    else if (Array.isArray(SPEC[NAME].dflt)) OUT[NAME] = SPEC[NAME].dflt.slice();
    else OUT[NAME] = SPEC[NAME].dflt;
  });
  return OUT;
}

function LAYOUTRULESallDefaults() {
  var OUT = {};
  LAYOUTRULESKINDS.forEach(function (KIND) { OUT[KIND] = LAYOUTRULESdefaults(KIND); });
  return OUT;
}

function layoutClonePlacementRules(RULES) {
  return (Array.isArray(RULES) ? RULES : []).map(function (R) {
    var COPY = {};
    Object.keys(R).forEach(function (K) { COPY[K] = R[K]; });
    return COPY;
  });
}

function layoutBoardChainFor(TARGETID) {
  if (typeof ELEMENTSTATE === 'undefined' || !ELEMENTSTATE || typeof ELEMENTSTATE.ownerBoardOf !== 'function') {
    return { ROOT: TARGETID, TREE: { ID: TARGETID, SUBBOARDS: [] } };
  }
  var CUR = String(TARGETID);
  var GUARD = 0;
  while (GUARD < 64) {
    GUARD += 1;
    var UP = ELEMENTSTATE.ownerBoardOf(CUR);
    if (!UP) break;
    CUR = UP;
  }
  var TREE = ELEMENTSTATE.boardTree(CUR);
  return { ROOT: CUR, TREE: TREE || { ID: CUR, SUBBOARDS: [] } };
}

function layoutValuesEqual(A, B) {
  if (A === B) return true;
  if (typeof A !== typeof B) return false;
  if (A && typeof A === 'object') {
    try { return JSON.stringify(A) === JSON.stringify(B); }
    catch (E) { return false; }
  }
  return false;
}

function LAYOUTRULEScompileTree(TARGETID, CANDIDATEMAP) {
  var INFO = layoutBoardChainFor(TARGETID);
  var OVERWRITES = [];
  var CONTRADICTIONS = [];
  var PLANS = {};

  function compileBoard(NODE, PARENTBOARD, PARENTPROVENANCE) {
    var BID = NODE.ID;
    var DECLARED = (BID === TARGETID && CANDIDATEMAP !== undefined)
      ? CANDIDATEMAP
      : (LAYOUTRULESTATE.own(BID) || {});
    var EFFECTIVE = {};
    var PROVENANCE = {};

    LAYOUTRULESKINDS.forEach(function (KIND) {
      if (KIND === 'placement') return;
      EFFECTIVE[KIND] = {};
      PROVENANCE[KIND] = {};
      var PARENTP = (PARENTPROVENANCE && PARENTPROVENANCE[KIND]) ? PARENTPROVENANCE[KIND] : {};
      var DFLTS = LAYOUTRULESdefaults(KIND);
      Object.keys(DFLTS).forEach(function (NAME) {
        if (PARENTP[NAME]) {
          EFFECTIVE[KIND][NAME] = PARENTP[NAME].VALUE;
          PROVENANCE[KIND][NAME] = PARENTP[NAME];
        } else {
          EFFECTIVE[KIND][NAME] = DFLTS[NAME];
          PROVENANCE[KIND][NAME] = { BOARD: null, VALUE: DFLTS[NAME], EXPLICIT: false };
        }
      });

      var OWNKIND = DECLARED[KIND];
      if (!OWNKIND || typeof OWNKIND !== 'object') return;
      Object.keys(OWNKIND).forEach(function (NAME) {
        var NEXTVAL = OWNKIND[NAME];
        var PREV = PROVENANCE[KIND][NAME];

        if (PREV && PREV.EXPLICIT === true && PREV.BOARD !== BID && !layoutValuesEqual(PREV.VALUE, NEXTVAL)) {
          if (KIND === 'bounds') {
            if (NAME === 'overlap' && PREV.VALUE === 'ban' && NEXTVAL === 'allow') {
              CONTRADICTIONS.push({
                CODE: 'POLICY_WEAKEN_OVERLAP', BOARD: BID, PARENTBOARD: PREV.BOARD,
                KIND: KIND, PARAM: NAME, PARENTVALUE: PREV.VALUE, ATTEMPTED: NEXTVAL
              });
              return;
            }
            if (NAME === 'overflow' && PREV.VALUE === 'clamp' && NEXTVAL === 'allow') {
              CONTRADICTIONS.push({
                CODE: 'POLICY_WEAKEN_OVERFLOW', BOARD: BID, PARENTBOARD: PREV.BOARD,
                KIND: KIND, PARAM: NAME, PARENTVALUE: PREV.VALUE, ATTEMPTED: NEXTVAL
              });
              return;
            }
            if (NAME === 'growcap' && PREV.VALUE > 0 && (NEXTVAL === 0 || NEXTVAL > PREV.VALUE)) {
              CONTRADICTIONS.push({
                CODE: 'POLICY_WEAKEN_GROWCAP', BOARD: BID, PARENTBOARD: PREV.BOARD,
                KIND: KIND, PARAM: NAME, PARENTVALUE: PREV.VALUE, ATTEMPTED: NEXTVAL
              });
              return;
            }
          }
          if (KIND === 'veto' && PREV.VALUE === true && NEXTVAL === false) {
            CONTRADICTIONS.push({
              CODE: 'POLICY_WEAKEN_VETO', BOARD: BID, PARENTBOARD: PREV.BOARD,
              KIND: KIND, PARAM: NAME, PARENTVALUE: PREV.VALUE, ATTEMPTED: NEXTVAL
            });
            return;
          }
          OVERWRITES.push({
            BOARD: BID,
            PARENTBOARD: PREV.BOARD,
            KIND: KIND,
            PARAM: NAME,
            OVERWRITTEN: PREV.VALUE,
            EFFECTIVE: NEXTVAL
          });
        }

        EFFECTIVE[KIND][NAME] = NEXTVAL;
        PROVENANCE[KIND][NAME] = { BOARD: BID, VALUE: NEXTVAL, EXPLICIT: true };
      });
    });

    var PARENTPLACE = (PARENTPROVENANCE && PARENTPROVENANCE.placement) ? PARENTPROVENANCE.placement : {};
    var PLACEMAP = {};
    Object.keys(PARENTPLACE).forEach(function (TAG) {
      PLACEMAP[TAG] = { RULE: layoutClonePlacementRules([PARENTPLACE[TAG].RULE])[0], BOARD: PARENTPLACE[TAG].BOARD };
    });
    var OWNPLACE = (DECLARED.placement && Array.isArray(DECLARED.placement.rules)) ? DECLARED.placement.rules : [];
    OWNPLACE.forEach(function (RULE) {
      var TAG = RULE.tag;
      var PREV = Object.prototype.hasOwnProperty.call(PLACEMAP, TAG) ? PLACEMAP[TAG] : null;
      if (PREV === null) {
        PLACEMAP[TAG] = { RULE: layoutClonePlacementRules([RULE])[0], BOARD: BID };
        return;
      }
      var PR = PREV.RULE;
      if (typeof PR.cap === 'number' && PR.cap > 0 && (RULE.cap === undefined || RULE.cap > PR.cap)) {
        CONTRADICTIONS.push({
          CODE: 'POLICY_WEAKEN_PLACEMENT_CAP', BOARD: BID, PARENTBOARD: PREV.BOARD,
          KIND: 'placement', TAG: TAG, PARAM: 'cap', PARENTVALUE: PR.cap, ATTEMPTED: RULE.cap === undefined ? 'none' : RULE.cap
        });
        return;
      }
      if (typeof PR.span === 'number' && (RULE.span === undefined || RULE.span > PR.span)) {
        CONTRADICTIONS.push({
          CODE: 'POLICY_WEAKEN_PLACEMENT_SPAN', BOARD: BID, PARENTBOARD: PREV.BOARD,
          KIND: 'placement', TAG: TAG, PARAM: 'span', PARENTVALUE: PR.span, ATTEMPTED: RULE.span === undefined ? 'none' : RULE.span
        });
        return;
      }
      if (typeof PR.margin === 'number' && PR.margin > 0 && (RULE.margin === undefined || RULE.margin < PR.margin)) {
        CONTRADICTIONS.push({
          CODE: 'POLICY_WEAKEN_PLACEMENT_MARGIN', BOARD: BID, PARENTBOARD: PREV.BOARD,
          KIND: 'placement', TAG: TAG, PARAM: 'margin', PARENTVALUE: PR.margin, ATTEMPTED: RULE.margin === undefined ? 0 : RULE.margin
        });
        return;
      }
      if (typeof PR.gap === 'number' && PR.gap > 0 && (RULE.gap === undefined || RULE.gap < PR.gap)) {
        CONTRADICTIONS.push({
          CODE: 'POLICY_WEAKEN_PLACEMENT_GAP', BOARD: BID, PARENTBOARD: PREV.BOARD,
          KIND: 'placement', TAG: TAG, PARAM: 'gap', PARENTVALUE: PR.gap, ATTEMPTED: RULE.gap === undefined ? 0 : RULE.gap
        });
        return;
      }
      if (!layoutValuesEqual(PR, RULE)) {
        OVERWRITES.push({
          BOARD: BID,
          PARENTBOARD: PREV.BOARD,
          KIND: 'placement',
          PARAM: 'rules[' + TAG + ']',
          OVERWRITTEN: PR,
          EFFECTIVE: RULE
        });
      }
      var MERGEDRULE = {};
      Object.keys(PR).forEach(function (K) { MERGEDRULE[K] = PR[K]; });
      Object.keys(RULE).forEach(function (K) { MERGEDRULE[K] = RULE[K]; });
      PLACEMAP[TAG] = { RULE: MERGEDRULE, BOARD: BID };
    });

    var MERGEDRULES = Object.keys(PLACEMAP).map(function (TAG) { return PLACEMAP[TAG].RULE; });
    EFFECTIVE.placement = { rules: MERGEDRULES };
    PROVENANCE.placement = PLACEMAP;

    if (EFFECTIVE.budget.mingap > EFFECTIVE.arrange.gap) {
      CONTRADICTIONS.push({
        CODE: 'POLICY_GAP_CONTRADICTION', BOARD: BID,
        KIND: 'budget/arrange', PARAM: 'mingap vs arrange.gap',
        MINGAP: EFFECTIVE.budget.mingap, ARRANGEGAP: EFFECTIVE.arrange.gap
      });
    }

    PLANS[BID] = EFFECTIVE;
    (NODE.SUBBOARDS || []).forEach(function (SUB) {
      compileBoard(SUB, BID, PROVENANCE);
    });
  }

  compileBoard(INFO.TREE, null, {});
  return {
    ROOT: INFO.ROOT,
    PLANS: PLANS,
    OVERWRITES: OVERWRITES,
    CONTRADICTIONS: CONTRADICTIONS
  };
}

function LAYOUTRULESelement(TARGET) {
  if (TARGET && typeof TARGET === 'object' && typeof TARGET.nodeType === 'number') return TARGET;
  if (typeof TARGET !== 'string' || TARGET.length === 0) return null;
  if (TARGET === 'body' && typeof document !== 'undefined') return document.body || null;
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return null;
  return document.getElementById(TARGET);
}

function LAYOUTRULESmerge(TARGET) {
  var TARGETID = (TARGET && typeof TARGET === 'object' && typeof TARGET.id === 'string') ? TARGET.id : (typeof TARGET === 'string' ? TARGET : '');
  if (TARGETID) {
    var OWNCOMPILED = LAYOUTRULESTATE.compiled(TARGETID);
    if (OWNCOMPILED !== null) return OWNCOMPILED;
    if (typeof ELEMENTOWNERBOARD === 'function') {
      var BOARDID = ELEMENTOWNERBOARD(TARGETID);
      if (BOARDID) {
        var BOARDCOMPILED = LAYOUTRULESTATE.compiled(BOARDID);
        if (BOARDCOMPILED !== null) return BOARDCOMPILED;
      }
    }
  }
  var CHAIN = [];
  var EL = LAYOUTRULESelement(TARGET);
  if (!EL && TARGETID.length > 0) {
    var OWN0 = LAYOUTRULESTATE.own(TARGETID);
    if (OWN0 !== null) CHAIN.push(OWN0);
  }
  var GUARD = 0;
  while (EL && GUARD < 64) {
    GUARD = GUARD + 1;
    if (EL.id) {
      var OWN = LAYOUTRULESTATE.own(String(EL.id));
      if (OWN !== null) CHAIN.push(OWN);
    }
    EL = EL.parentElement;
  }
  var OUT = {};
  LAYOUTRULESKINDS.forEach(function (KIND) {
    var MERGED = LAYOUTRULESdefaults(KIND);
    var I = CHAIN.length - 1;
    while (I >= 0) {
      if (CHAIN[I][KIND] !== undefined) {
        var DECLARED = CHAIN[I][KIND];
        Object.keys(DECLARED).forEach(function (NAME) { MERGED[NAME] = DECLARED[NAME]; });
      }
      I = I - 1;
    }
    OUT[KIND] = MERGED;
  });
  return OUT;
}

function LAYOUTRULESfor(TARGET, KIND) {
  if (LAYOUTRULESKINDS.indexOf(KIND) === -1) return {};
  var MERGED = LAYOUTRULESmerge(TARGET);
  return MERGED[KIND] || {};
}

function LAYOUTPLACEMENTFOR(EL) {
  if (!EL) return { ABSENT: true };
  var TAG = String(EL.tagName || '').toLowerCase();
  var ID = (typeof EL.id === 'string' && EL.id.length > 0) ? EL.id : '';
  if (ID && typeof ELEMENTOWNERBOARD === 'function') {
    var BOARDID = ELEMENTOWNERBOARD(ID);
    if (BOARDID) {
      var PL = LAYOUTRULESfor(BOARDID, 'placement');
      if (PL && Array.isArray(PL.rules)) {
        for (var I = 0; I < PL.rules.length; I += 1) {
          var RULE = PL.rules[I];
          if (RULE.tag === TAG || RULE.tag === '*') {
            return { ABSENT: false, RULE: RULE, BOARD: String(BOARDID) };
          }
        }
      }
      return { ABSENT: true };
    }
  }
  var CUR = EL.parentElement;
  var GUARD = 0;
  while (CUR && GUARD < 64) {
    GUARD = GUARD + 1;
    if (CUR.id) {
      var PLAN = LAYOUTRULESTATE.compiled(String(CUR.id)) || LAYOUTRULESTATE.own(String(CUR.id));
      var PL2 = PLAN && PLAN.placement ? PLAN.placement : null;
      if (PL2 && Array.isArray(PL2.rules)) {
        for (var J = 0; J < PL2.rules.length; J += 1) {
          var RULE2 = PL2.rules[J];
          if (RULE2.tag === TAG || RULE2.tag === '*') {
            return { ABSENT: false, RULE: RULE2, BOARD: String(CUR.id) };
          }
        }
      }
    }
    CUR = CUR.parentElement;
  }
  return { ABSENT: true };
}

var LAYOUTSIGNALSTATE = (function () {
  var TABLE = {};
  var LOG = [];
  var SEQ = 0;
  return {
    post: function (TARGET, PROP, ORIGIN, VALUE, NEED) {
      if (!TABLE[TARGET]) TABLE[TARGET] = {};
      var LIST = TABLE[TARGET][PROP] || (TABLE[TARGET][PROP] = []);
      for (var I = 0; I < LIST.length; I += 1) { if (LIST[I].ORIGIN === ORIGIN) { LIST.splice(I, 1); break; } }
      SEQ += 1;
      LIST.push({ ORIGIN: ORIGIN, VALUE: VALUE, NEED: NEED, STAMP: SEQ });
      return SEQ;
    },
    list: function (TARGET, PROP) {
      var T = TABLE[TARGET];
      return (T && T[PROP]) ? T[PROP] : [];
    },
    view: function (TARGET) { return TABLE[TARGET] || {}; },
    ids: function () { return Object.keys(TABLE); },
    forget: function (TARGET, PROP, ORIGIN) {
      if (TARGET === null || TARGET === undefined || TARGET === '') { TABLE = {}; return true; }
      var T = TABLE[TARGET];
      if (!T) return false;
      if (PROP === undefined || PROP === null) { delete TABLE[TARGET]; return true; }
      var LIST = T[PROP];
      if (!LIST) return false;
      if (ORIGIN === undefined || ORIGIN === null) { delete T[PROP]; return true; }
      var KEPT = LIST.filter(function (S) { return S.ORIGIN !== ORIGIN; });
      T[PROP] = KEPT;
      return KEPT.length !== LIST.length;
    },
    logpush: function (ENTRY) { LOG.push(ENTRY); if (LOG.length > 400) LOG = LOG.slice(-200); return true; },
    loglist: function () { return LOG.slice(); },
    logclear: function () { LOG = []; }
  };
})();

function LAYOUTSIGNALTARGET(TARGET) {
  if (TARGET && typeof TARGET === 'object' && typeof TARGET.nodeType === 'number') return String(TARGET.id || '');
  if (typeof TARGET === 'string') return TARGET;
  return '';
}

function LAYOUTSIGNALRESOLVE(TARGET, PROP) {
  var CANDS = LAYOUTSIGNALSTATE.list(TARGET, PROP);
  var WEIGHTS = LAYOUTRULESfor(TARGET, 'weights');
  var SCORED = CANDS.map(function (S) {
    var W = (WEIGHTS[S.ORIGIN] !== undefined) ? WEIGHTS[S.ORIGIN] : 50;
    var NEED = (typeof S.NEED === 'number' && S.NEED > 0) ? S.NEED : 0;
    return { ORIGIN: S.ORIGIN, VALUE: S.VALUE, NEED: NEED, SCORE: W + NEED, STAMP: S.STAMP };
  });
  var WINNER = null;
  SCORED.forEach(function (C) {
    if (WINNER === null || C.SCORE > WINNER.SCORE || (C.SCORE === WINNER.SCORE && C.STAMP > WINNER.STAMP)) WINNER = C;
  });
  return { CANDIDATES: SCORED, WINNER: WINNER };
}

function LAYOUTSIGNALCLAIM(ORIGIN, TARGET, PROP, VALUE, NEED) {
  var T = LAYOUTSIGNALTARGET(TARGET);
  LAYOUTSIGNALSTATE.post(T, PROP, ORIGIN, VALUE, (typeof NEED === 'number' && NEED > 0) ? NEED : 0);
  var RES = LAYOUTSIGNALRESOLVE(T, PROP);
  var MINE = RES.WINNER !== null && RES.WINNER.ORIGIN === ORIGIN;
  if (RES.CANDIDATES.length > 1) {
    LAYOUTSIGNALSTATE.logpush({
      ELEMENT: T, PROPERTY: PROP, WINNER: RES.WINNER === null ? null : RES.WINNER.ORIGIN, MINE: MINE,
      SCORES: RES.CANDIDATES.map(function (C) { return { ORIGIN: C.ORIGIN, NEED: C.NEED, SCORE: C.SCORE }; })
    });
  }
  return { MINE: MINE, WINNER: RES.WINNER, CANDIDATES: RES.CANDIDATES };
}

function LAYOUTSIGNALPOST(ORIGIN, TARGET, PROP, VALUE, NEED) {
  var T = LAYOUTSIGNALTARGET(TARGET);
  if (T.length === 0) return false;
  LAYOUTSIGNALSTATE.post(T, PROP, ORIGIN, VALUE, (typeof NEED === 'number' && NEED > 0) ? NEED : 0);
  return true;
}

function LAYOUTSIGNALFORGET(TARGET, PROP, ORIGIN) {
  return LAYOUTSIGNALSTATE.forget(LAYOUTSIGNALTARGET(TARGET), PROP, ORIGIN);
}

function LAYOUTSIGNALVIEW(TARGET) { return LAYOUTSIGNALSTATE.view(LAYOUTSIGNALTARGET(TARGET)); }
function LAYOUTSIGNALIDS() { return LAYOUTSIGNALSTATE.ids(); }
function LAYOUTSIGNALREPORT() { return LAYOUTSIGNALSTATE.loglist(); }
function LAYOUTSIGNALRESET() { LAYOUTSIGNALSTATE.logclear(); }

var LAYOUTSIGNALTYPE;
var LAYOUTSIGNALSTYPE;
var LAYOUTFORGETTYPE;

function LAYOUTSIGNALHANDLERPOST(ENV, ARGS) {
  var RES = LAYOUTSIGNALCLAIM(ARGS.ORIGIN, ARGS.TARGET, ARGS.PROPERTY, ARGS.VALUE, ARGS.NEED);
  return { RESPONSE: {
    POSTED: true, TARGET: ARGS.TARGET, PROPERTY: ARGS.PROPERTY, MINE: RES.MINE,
    WINNER: RES.WINNER === null ? null : RES.WINNER.ORIGIN,
    SCORES: RES.CANDIDATES.map(function (C) { return { ORIGIN: C.ORIGIN, NEED: C.NEED, SCORE: C.SCORE }; })
  } };
}

function LAYOUTSIGNALHANDLERVIEW(ENV, ARGS) {
  var VIEW = LAYOUTSIGNALVIEW(ARGS.TARGET);
  var OUT = {};
  Object.keys(VIEW).forEach(function (PROP) {
    var RES = LAYOUTSIGNALRESOLVE(ARGS.TARGET, PROP);
    OUT[PROP] = {
      WINNER: RES.WINNER === null ? null : RES.WINNER.ORIGIN,
      VALUE: RES.WINNER === null ? null : RES.WINNER.VALUE,
      SCORES: RES.CANDIDATES.map(function (C) { return { ORIGIN: C.ORIGIN, NEED: C.NEED, SCORE: C.SCORE }; })
    };
  });
  return { RESPONSE: { TARGET: ARGS.TARGET, SIGNALS: OUT } };
}

function LAYOUTSIGNALHANDLERFORGET(ENV, ARGS) {
  return { RESPONSE: { TARGET: ARGS.TARGET, APPLIED: LAYOUTSIGNALFORGET(ARGS.TARGET, ARGS.PROPERTY, ARGS.ORIGIN) } };
}

function LAYOUTRULESasciiview(EFFECTIVE) {
  var OUT = {};
  var READ = (EFFECTIVE && EFFECTIVE.read) ? EFFECTIVE.read : {};
  Object.keys(READ).forEach(function (K) { OUT[K] = READ[K]; });
  if (EFFECTIVE && EFFECTIVE.reading) OUT.prefer = EFFECTIVE.reading.prefer;
  return OUT;
}

var LAYOUTSETRULESTYPE;
var LAYOUTDROPRULESTYPE;
var LAYOUTRULESQUERYTYPE;

function LAYOUTrulesHANDLERSET(ENV, ARGS) {
  var CHECK = LAYOUTRULESvalidate(ARGS.RULES);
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
  var MAP = {};
  var OWN = LAYOUTRULESTATE.own(ARGS.TARGET);
  if (OWN !== null) Object.keys(OWN).forEach(function (K) { MAP[K] = OWN[K]; });
  CHECK.APPLIED.forEach(function (RULE) { MAP[RULE.KIND] = RULE.PARAMS; });
  var COMPILED = LAYOUTRULEScompileTree(ARGS.TARGET, MAP);
  if (COMPILED.CONTRADICTIONS.length > 0) {
    return {
      RESPONSE: {
        TARGET: ARGS.TARGET,
        APPLIED: 0,
        REJECTED: CHECK.REJECTED,
        OVERWRITES: COMPILED.OVERWRITES,
        CONTRADICTIONS: COMPILED.CONTRADICTIONS,
        ERROR: '[LAYOUTACTOR] policy contradictions detected for "' + String(ARGS.TARGET) + '"'
      }
    };
  }
  if (CHECK.APPLIED.length > 0 || OWN === null) LAYOUTRULESTATE.set(ARGS.TARGET, MAP);
  Object.keys(COMPILED.PLANS).forEach(function (BID) {
    LAYOUTRULESTATE.setCompiled(BID, COMPILED.PLANS[BID]);
  });
  return {
    RESPONSE: {
      TARGET: ARGS.TARGET,
      APPLIED: CHECK.APPLIED.length,
      REJECTED: CHECK.REJECTED,
      OVERWRITES: COMPILED.OVERWRITES,
      CONTRADICTIONS: [],
      COMPILED: true
    }
  };
}

function LAYOUTrulesHANDLERDROP(ENV, ARGS) {
  var HAD = LAYOUTRULESTATE.drop(ARGS.TARGET);
  var COMPILED = LAYOUTRULEScompileTree(ARGS.TARGET, undefined);
  Object.keys(COMPILED.PLANS).forEach(function (BID) {
    LAYOUTRULESTATE.setCompiled(BID, COMPILED.PLANS[BID]);
  });
  return { RESPONSE: { TARGET: ARGS.TARGET, APPLIED: HAD, OVERWRITES: COMPILED.OVERWRITES } };
}

function LAYOUTrulesHANDLERQUERY(ENV, ARGS) {
  var OWN = LAYOUTRULESTATE.own(ARGS.TARGET);
  var DECLARED = {};
  if (OWN !== null) Object.keys(OWN).forEach(function (K) { DECLARED[K] = OWN[K]; });
  var EFFECTIVE = LAYOUTRULESmerge(ARGS.TARGET);
  return {
    RESPONSE: {
      TARGET: ARGS.TARGET,
      DECLARED: DECLARED,
      EFFECTIVE: EFFECTIVE,
      COMPILED: LAYOUTRULESTATE.compiled(ARGS.TARGET) !== null
    }
  };
}

function layoutrulesregister() {
  LAYOUTSIGNALTYPE = messagetype('LAYOUTSIGNAL', {
    ORIGIN: stringtype(),
    TARGET: stringtype(),
    PROPERTY: stringtype(),
    VALUE: anytype(),
    NEED: optionaltype(numbertype())
  });
  LAYOUTSIGNALSTYPE = messagetype('LAYOUTSIGNALS', {
    TARGET: stringtype()
  });
  LAYOUTFORGETTYPE = messagetype('LAYOUTFORGET', {
    TARGET: stringtype(),
    PROPERTY: optionaltype(stringtype()),
    ORIGIN: optionaltype(stringtype())
  });
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTSIGNALTYPE, LAYOUTSIGNALHANDLERPOST);
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTSIGNALSTYPE, LAYOUTSIGNALHANDLERVIEW);
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTFORGETTYPE, LAYOUTSIGNALHANDLERFORGET);
  LAYOUTSETRULESTYPE = messagetype('LAYOUTSETRULES', {
    TARGET: stringtype(),
    RULES: arraytype()
  });
  LAYOUTDROPRULESTYPE = messagetype('LAYOUTDROPRULES', {
    TARGET: stringtype()
  });
  LAYOUTRULESQUERYTYPE = messagetype('LAYOUTRULESQUERY', {
    TARGET: stringtype()
  });
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTSETRULESTYPE, LAYOUTrulesHANDLERSET);
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTDROPRULESTYPE, LAYOUTrulesHANDLERDROP);
  REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTRULESQUERYTYPE, LAYOUTrulesHANDLERQUERY);
}
