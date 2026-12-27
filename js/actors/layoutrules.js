var LAYOUTRULESKINDS = Object.freeze(['read', 'reading', 'relation', 'ladder', 'budget', 'veto', 'guard', 'fit', 'arrange', 'cascade']);

var LAYOUTRULESORIGINS = Object.freeze(['draw', 'fit', 'fixers', 'proposals', 'arrange']);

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
  cascade: Object.freeze({
    order: Object.freeze({ kind: 'enumlist', values: LAYOUTRULESORIGINS, dflt: LAYOUTRULESORIGINS.slice() }),
    mode: Object.freeze({ kind: 'enum', values: Object.freeze(['observe', 'enforce']), dflt: 'observe' })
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
  return 'kind-unknown spec ' + SPEC.kind;
}

function LAYOUTRULESvalidate(RULES) {
  var APPLIED = [];
  var REJECTED = [];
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
    APPLIED.push({ KIND: KIND, PARAMS: CLEAN });
  });
  return { APPLIED: APPLIED, REJECTED: REJECTED };
}

var LAYOUTRULESTATE = (function () {
  var TABLE = {};
  return {
    set: function (TARGET, MAP) { TABLE[TARGET] = MAP; return MAP; },
    own: function (TARGET) { return Object.prototype.hasOwnProperty.call(TABLE, TARGET) ? TABLE[TARGET] : null; },
    drop: function (TARGET) { var HAD = Object.prototype.hasOwnProperty.call(TABLE, TARGET); delete TABLE[TARGET]; return HAD; },
    targets: function () { return Object.keys(TABLE); },
    reset: function () { TABLE = {}; }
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
    else OUT[NAME] = SPEC[NAME].dflt;
  });
  return OUT;
}

function LAYOUTRULESelement(TARGET) {
  if (TARGET && typeof TARGET === 'object' && typeof TARGET.nodeType === 'number') return TARGET;
  if (typeof TARGET !== 'string' || TARGET.length === 0) return null;
  if (TARGET === 'body' && typeof document !== 'undefined') return document.body || null;
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return null;
  return document.getElementById(TARGET);
}

function LAYOUTRULESmerge(TARGET) {
  var CHAIN = [];
  var EL = LAYOUTRULESelement(TARGET);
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

var LAYOUTRULESHIERARCHY = (function () {
  var CLAIMS = {};
  var CLASHES = [];
  var SEQ = 0;
  return {
    claimget: function (ID, PROP) { var E = CLAIMS[ID]; return (E && E[PROP] !== undefined) ? E[PROP] : null; },
    claimset: function (ID, PROP, ORIGIN) { if (!CLAIMS[ID]) CLAIMS[ID] = {}; CLAIMS[ID][PROP] = ORIGIN; },
    claimrelease: function (ID, ORIGIN) {
      var E = CLAIMS[ID];
      if (!E) return 0;
      var N = 0;
      Object.keys(E).forEach(function (P) { if (E[P] === ORIGIN) { delete E[P]; N += 1; } });
      return N;
    },
    claimclear: function () { CLAIMS = {}; },
    clashpush: function (ENTRY) { CLASHES.push(ENTRY); if (CLASHES.length > 400) CLASHES = CLASHES.slice(-200); },
    clashlist: function () { return CLASHES.slice(); },
    clashclear: function () { CLASHES = []; },
    nextseq: function () { SEQ += 1; return SEQ; }
  };
})();

function LAYOUTRULESHIERSELF(ID) {
  var ELX = LAYOUTRULESelement(ID);
  if (ELX && ELX.id) return String(ELX.id);
  if (typeof ID === 'string' && ID.length > 0) return ID;
  return '';
}

function LAYOUTRULESHIERSEED(ID) {
  var SELF = LAYOUTRULESHIERSELF(ID);
  if (SELF.length === 0) return;
  ['left', 'top', 'width', 'height', 'z'].forEach(function (P) { LAYOUTRULESHIERARCHY.claimset(SELF, P, 'draw'); });
}

function LAYOUTRULESHIERRESET() { LAYOUTRULESHIERARCHY.clashclear(); }
function LAYOUTRULESHIERCLASHES() { return LAYOUTRULESHIERARCHY.clashlist(); }
function LAYOUTRULESHIERCLAIMCLEAR() { LAYOUTRULESHIERARCHY.claimclear(); LAYOUTRULESHIERARCHY.clashclear(); }

function LAYOUTRULESHIERCLASH(ID, PROPS, ORIGIN) {
  var SELF = LAYOUTRULESHIERSELF(ID);
  var CASCADE = LAYOUTRULESfor(SELF.length > 0 ? SELF : ID, 'cascade');
  var ORDER = (Array.isArray(CASCADE.order) && CASCADE.order.length > 0) ? CASCADE.order : LAYOUTRULESORIGINS.slice();
  var MODE = (CASCADE.mode === 'enforce') ? 'enforce' : 'observe';
  function RANK(O) { var I = ORDER.indexOf(O); return I === -1 ? ORDER.length : I; }
  var ALLOWED = [];
  var DENIED = [];
  var CLASHED = [];
  (Array.isArray(PROPS) ? PROPS : []).forEach(function (PROP) {
    var HELD = SELF.length > 0 ? LAYOUTRULESHIERARCHY.claimget(SELF, PROP) : null;
    if (HELD === null) {
      if (SELF.length > 0) LAYOUTRULESHIERARCHY.claimset(SELF, PROP, ORIGIN);
      ALLOWED.push(PROP);
      return;
    }
    if (HELD === ORIGIN) { ALLOWED.push(PROP); return; }
    CLASHED.push({ PROPERTY: PROP, HELDBY: HELD, WANTS: ORIGIN });
    if (RANK(ORIGIN) <= RANK(HELD)) { LAYOUTRULESHIERARCHY.claimset(SELF, PROP, ORIGIN); ALLOWED.push(PROP); }
    else if (MODE === 'observe') ALLOWED.push(PROP);
    else DENIED.push(PROP);
  });
  if (CLASHED.length > 0) {
    LAYOUTRULESHIERARCHY.clashpush({ ELEMENT: SELF, ORIGIN: ORIGIN, MODE: MODE, PROPS: CLASHED,
      APPLIED: ALLOWED.slice(), DENIED: DENIED.slice(), SEQ: LAYOUTRULESHIERARCHY.nextseq() });
  }
  return { ALLOWED: ALLOWED, DENIED: DENIED, CLASHED: CLASHED, MODE: MODE };
}

function LAYOUTRULESHIERRELEASE(ID, ORIGIN) {
  return LAYOUTRULESHIERARCHY.claimrelease(LAYOUTRULESHIERSELF(ID), ORIGIN);
}

function LAYOUTRULESasciiview(EFFECTIVE) {
  var OUT = {};
  var READ = (EFFECTIVE && EFFECTIVE.read) ? EFFECTIVE.read : {};
  Object.keys(READ).forEach(function (K) { OUT[K] = READ[K]; });
  if (EFFECTIVE && EFFECTIVE.reading) OUT.prefer = EFFECTIVE.reading.prefer;
  return OUT;
}

var LAYOUTSETRULESTYPE = messagetype('LAYOUTSETRULES', {
  TARGET: stringtype(),
  RULES: arraytype()
});
var LAYOUTDROPRULESTYPE = messagetype('LAYOUTDROPRULES', {
  TARGET: stringtype()
});
var LAYOUTRULESQUERYTYPE = messagetype('LAYOUTRULESQUERY', {
  TARGET: stringtype()
});

function LAYOUTrulesHANDLERSET(ENV, ARGS) {
  var CHECK = LAYOUTRULESvalidate(ARGS.RULES);
  var MAP = {};
  var OWN = LAYOUTRULESTATE.own(ARGS.TARGET);
  if (OWN !== null) Object.keys(OWN).forEach(function (K) { MAP[K] = OWN[K]; });
  CHECK.APPLIED.forEach(function (RULE) { MAP[RULE.KIND] = RULE.PARAMS; });
  if (CHECK.APPLIED.length > 0 || OWN === null) LAYOUTRULESTATE.set(ARGS.TARGET, MAP);
  return { RESPONSE: { TARGET: ARGS.TARGET, APPLIED: CHECK.APPLIED.length, REJECTED: CHECK.REJECTED } };
}

function LAYOUTrulesHANDLERDROP(ENV, ARGS) {
  return { RESPONSE: { TARGET: ARGS.TARGET, APPLIED: LAYOUTRULESTATE.drop(ARGS.TARGET) } };
}

function LAYOUTrulesHANDLERQUERY(ENV, ARGS) {
  var OWN = LAYOUTRULESTATE.own(ARGS.TARGET);
  var DECLARED = {};
  if (OWN !== null) Object.keys(OWN).forEach(function (K) { DECLARED[K] = OWN[K]; });
  return { RESPONSE: { TARGET: ARGS.TARGET, DECLARED: DECLARED, EFFECTIVE: LAYOUTRULESmerge(ARGS.TARGET) } };
}

REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTSETRULESTYPE, LAYOUTrulesHANDLERSET);
REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTDROPRULESTYPE, LAYOUTrulesHANDLERDROP);
REGISTERACTORMESSAGE('LAYOUTACTOR', LAYOUTRULESQUERYTYPE, LAYOUTrulesHANDLERQUERY);
