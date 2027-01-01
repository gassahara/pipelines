var ELEMENTTYPES = Object.freeze({
  BOARD: 'BOARD',
  CARD: 'CARD',
  ELEMENT: 'ELEMENT'
});

var ELEMENTKINDS = Object.freeze({
  board: 'BOARD',
  modal: 'BOARD',
  card: 'CARD',
  text: 'ELEMENT',
  title: 'ELEMENT',
  button: 'ELEMENT',
  label: 'ELEMENT',
  input: 'ELEMENT',
  select: 'ELEMENT',
  animation: 'ELEMENT',
  writer: 'ELEMENT'
});

var ELEMENTCONTAINERTYPES = Object.freeze({
  BOARD: true,
  CARD: true
});

var ELEMENTFITMODES = Object.freeze(['fixed', 'autofit', 'refit']);
var ELEMENTFITAXES = Object.freeze(['horizontal', 'vertical', 'both']);

var ELEMENTCOMMANDRULES = Object.freeze({
  policy: Object.freeze({ types: Object.freeze(['BOARD']), route: 'policy' }),
  boardlayout: Object.freeze({ types: Object.freeze(['BOARD']), actor: 'LAYOUTACTOR', msgtype: 'BOARDLAYOUT' }),
  arrange: Object.freeze({ types: Object.freeze(['BOARD']), actor: 'LAYOUTACTOR', msgtype: 'BOARDLAYOUT' }),
  relayout: Object.freeze({ types: Object.freeze(['BOARD']), actor: 'LAYOUTACTOR', msgtype: 'RELAYOUT' }),
  asciilayout: Object.freeze({ types: Object.freeze(['BOARD']), route: 'asciilayout' }),

  setposition: Object.freeze({ types: Object.freeze(['CARD', 'ELEMENT', 'BOARD']), allowRoot: false, requiresMovable: true, actor: 'CARDACTOR', msgtype: 'CARDMOVE', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'SETPOSITION' }),
  move: Object.freeze({ types: Object.freeze(['CARD', 'ELEMENT', 'BOARD']), allowRoot: false, requiresMovable: true, actor: 'CARDACTOR', msgtype: 'CARDMOVE', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'SETPOSITION' }),
  resize: Object.freeze({ types: Object.freeze(['CARD', 'ELEMENT', 'BOARD']), allowRoot: false, requiresMovable: true, actor: 'CARDACTOR', msgtype: 'CARDRESIZE', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'LAYOUTRESIZE' }),
  fit: Object.freeze({ types: Object.freeze(['CARD', 'BOARD', 'ELEMENT']), allowRoot: true, actor: 'CARDACTOR', msgtype: 'CARDFIT', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'LAYOUTFIT' }),
  fitmonitor: Object.freeze({ types: Object.freeze(['CARD', 'BOARD', 'ELEMENT']), allowRoot: true, actor: 'CARDACTOR', msgtype: 'CARDFITMONITOR', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'FITMONITOR' }),

  hide: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), allowRoot: false, actor: 'LAYOUTACTOR', msgtype: 'LAYOUTHIDE' }),
  show: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), allowRoot: false, actor: 'LAYOUTACTOR', msgtype: 'LAYOUTSHOW' }),

  insertelement: Object.freeze({ types: Object.freeze(['BOARD', 'CARD']), actor: 'RENDERACTOR', msgtype: 'ELEMENTINSERT' }),

  setstyle: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'SETSTYLE' }),
  setstyles: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'SETSTYLES' }),
  rewritestyleattrs: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'REWRITESTYLEATTRS' }),
  consolidatestyles: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'CONSOLIDATESTYLES' }),
  optimizecontrast: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'OPTIMIZECONTRAST' }),
  optimizeharmony: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'OPTIMIZEHARMONY' }),
  optimizetextvisibility: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'OPTIMIZETEXTVISIBILITY' }),
  optimizebuttonvisibility: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'OPTIMIZEBUTTONVISIBILITY' }),
  verifycontrast: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'VERIFYCONTRAST' }),
  verifyharmony: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'VERIFYHARMONY' }),
  verifytextvisibility: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'VERIFYTEXTVISIBILITY' }),
  verifybuttonvisibility: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'VERIFYBUTTONVISIBILITY' }),
  checkfocusvisibility: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'CHECKFOCUSVISIBILITY' }),
  legibilityaudit: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'STYLERACTOR', msgtype: 'LEGIBILITYAUDIT' }),

  getposition: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'LAYOUTACTOR', msgtype: 'GETPOSITION' }),
  getlayout: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'LAYOUTACTOR', msgtype: 'GETLAYOUT' }),
  elementcensus: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'LAYOUTACTOR', msgtype: 'ELEMENTCENSUS' }),

  gethtml: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'RENDERACTOR', msgtype: 'GETHTML' }),
  getvalue: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'RENDERACTOR', msgtype: 'GETVALUE' }),
  getelements: Object.freeze({ types: Object.freeze(['BOARD', 'CARD']), actor: 'RENDERACTOR', msgtype: 'GETELEMENTS' }),
  getelement: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'RENDERACTOR', msgtype: 'GETELEMENT' }),
  sethtml: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'RENDERACTOR', msgtype: 'SETHTML' }),
  setvalue: Object.freeze({ types: Object.freeze(['ELEMENT']), actor: 'RENDERACTOR', msgtype: 'SETVALUE' }),
  toggleclass: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'RENDERACTOR', msgtype: 'TOGGLECLASS' }),
  property: Object.freeze({ types: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), actor: 'RENDERACTOR', msgtype: 'PROPERTY' }),
  organizationaudit: Object.freeze({ types: Object.freeze(['BOARD', 'CARD']), actor: 'RENDERACTOR', msgtype: 'ORGANIZATIONAUDIT' })
});

function ELEMENTDETERMINETYPE(SPEC) {
  if (typeof SPEC === 'string') {
    var UP = SPEC.toUpperCase();
    if (ELEMENTTYPES[UP] !== undefined) return ELEMENTTYPES[UP];
    var LOW = SPEC.toLowerCase();
    if (ELEMENTKINDS[LOW] !== undefined) return ELEMENTKINDS[LOW];
    return ELEMENTTYPES.ELEMENT;
  }
  if (!SPEC || typeof SPEC !== 'object') return ELEMENTTYPES.ELEMENT;
  if (typeof SPEC.TYPE === 'string' && ELEMENTTYPES[SPEC.TYPE.toUpperCase()] !== undefined) {
    return ELEMENTTYPES[SPEC.TYPE.toUpperCase()];
  }
  if (typeof SPEC.KIND === 'string' && ELEMENTKINDS[SPEC.KIND.toLowerCase()] !== undefined) {
    return ELEMENTKINDS[SPEC.KIND.toLowerCase()];
  }
  if (typeof SPEC.kind === 'string' && ELEMENTKINDS[SPEC.kind.toLowerCase()] !== undefined) {
    return ELEMENTKINDS[SPEC.kind.toLowerCase()];
  }
  if (typeof SPEC.TAG === 'string') {
    var TAGLOW = SPEC.TAG.toLowerCase();
    if (TAGLOW === 'section' || TAGLOW === 'main' || TAGLOW === 'dialog') return ELEMENTTYPES.BOARD;
  }
  return ELEMENTTYPES.ELEMENT;
}

function elementSyncDOM(ID, REC) {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
  var EL = document.getElementById(String(ID));
  if (!EL) return;
  EL.__movable = REC.movable;
  EL.__policy = REC.policy;
  EL.__fit = REC.fit;
  EL.__fitaxis = REC.fitaxis;
  if (typeof EL.setAttribute === 'function') {
    EL.setAttribute('data-movable', REC.movable ? 'true' : 'false');
    if (REC.fit) EL.setAttribute('data-fit', REC.fit);
    if (REC.fitaxis) EL.setAttribute('data-fit-axis', REC.fitaxis);
  }
}

function elementClonePolicy(P) {
  if (!P || typeof P !== 'object' || Array.isArray(P)) return null;
  var OUT = {};
  Object.keys(P).forEach(function (K) {
    var V = P[K];
    if (V && typeof V === 'object' && !Array.isArray(V)) {
      OUT[K] = elementClonePolicy(V);
    } else if (Array.isArray(V)) {
      OUT[K] = V.slice();
    } else {
      OUT[K] = V;
    }
  });
  return OUT;
}

var ELEMENTSTATE = (function () {
  var RECORDS = {};
  var CONTAINEROF = {};

  function cloneRecord(R) {
    if (!R) return null;
    return {
      ID: R.ID,
      TYPE: R.TYPE,
      KIND: R.KIND,
      TAG: R.TAG,
      movable: R.movable,
      policy: elementClonePolicy(R.policy),
      fit: R.fit,
      fitaxis: R.fitaxis,
      CHILDREN: R.CHILDREN.slice(),
      REF: R.REF,
      META: R.META
    };
  }

  function wouldCycle(TARGETID, CHILDID) {
    if (TARGETID === CHILDID) return true;
    var CUR = TARGETID;
    var GUARD = 0;
    while (CUR && GUARD < 128) {
      GUARD += 1;
      CUR = Object.prototype.hasOwnProperty.call(CONTAINEROF, CUR) ? CONTAINEROF[CUR] : null;
      if (CUR === CHILDID) return true;
    }
    return false;
  }

  function ownerBoardOf(ID) {
    var KEY = String(ID);
    var CUR = Object.prototype.hasOwnProperty.call(CONTAINEROF, KEY) ? CONTAINEROF[KEY] : null;
    var GUARD = 0;
    while (CUR && GUARD < 128) {
      GUARD += 1;
      var REC = RECORDS[CUR];
      if (!REC) return null;
      if (REC.TYPE === ELEMENTTYPES.BOARD) return REC.ID;
      CUR = Object.prototype.hasOwnProperty.call(CONTAINEROF, CUR) ? CONTAINEROF[CUR] : null;
    }
    if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
      var EL = document.getElementById(KEY);
      var P = EL ? EL.parentNode : null;
      GUARD = 0;
      while (P && GUARD < 128) {
        GUARD += 1;
        if (P.id) {
          var PREC = RECORDS[String(P.id)];
          if (PREC && PREC.TYPE === ELEMENTTYPES.BOARD) return PREC.ID;
          if (typeof P.getAttribute === 'function' && P.getAttribute('data-kind') === 'board') return String(P.id);
        }
        P = P.parentNode;
      }
    }
    return null;
  }

  function rootBoards() {
    var OUT = [];
    Object.keys(RECORDS).forEach(function (ID) {
      var R = RECORDS[ID];
      if (R && R.TYPE === ELEMENTTYPES.BOARD && !Object.prototype.hasOwnProperty.call(CONTAINEROF, ID)) {
        OUT.push(ID);
      }
    });
    return OUT;
  }

  function boardTree(ROOTID) {
    var R = RECORDS[ROOTID];
    if (!R || R.TYPE !== ELEMENTTYPES.BOARD) return null;
    var SUBBOARDS = [];
    var CARDS = [];
    var ELEMENTS = [];
    R.CHILDREN.forEach(function (CID) {
      var CHILD = RECORDS[CID];
      if (!CHILD) return;
      if (CHILD.TYPE === ELEMENTTYPES.BOARD) SUBBOARDS.push(boardTree(CID));
      else if (CHILD.TYPE === ELEMENTTYPES.CARD) CARDS.push(CID);
      else ELEMENTS.push(CID);
    });
    return {
      ID: R.ID,
      KIND: R.KIND,
      movable: R.movable,
      policy: elementClonePolicy(R.policy),
      fit: R.fit,
      fitaxis: R.fitaxis,
      CHILDREN: R.CHILDREN.slice(),
      SUBBOARDS: SUBBOARDS,
      CARDS: CARDS,
      ELEMENTS: ELEMENTS
    };
  }

  return {
    register: function (SPEC) {
      var ID = String(SPEC.ID);
      var PRIOR = Object.prototype.hasOwnProperty.call(RECORDS, ID) ? RECORDS[ID] : null;
      var TYPE = ELEMENTDETERMINETYPE(SPEC);
      var KIND = (typeof SPEC.KIND === 'string' && SPEC.KIND.length > 0)
        ? SPEC.KIND
        : (PRIOR ? PRIOR.KIND : TYPE.toLowerCase());
      var TAG = (typeof SPEC.TAG === 'string' && SPEC.TAG.length > 0)
        ? SPEC.TAG.toLowerCase()
        : (PRIOR ? PRIOR.TAG : 'div');
      var CHILDREN = Array.isArray(SPEC.CHILDREN)
        ? SPEC.CHILDREN.map(String)
        : (PRIOR ? PRIOR.CHILDREN.slice() : []);
      var REF = (SPEC.REF !== undefined) ? SPEC.REF : (PRIOR ? PRIOR.REF : null);
      var META = (SPEC.META && typeof SPEC.META === 'object') ? SPEC.META : (PRIOR ? PRIOR.META : {});
      var HASOWNER = Object.prototype.hasOwnProperty.call(CONTAINEROF, ID);
      var DEFAULTMOVABLE = (TYPE === ELEMENTTYPES.BOARD && !HASOWNER) ? false : true;
      var MOVABLE = (typeof SPEC.movable === 'boolean') ? SPEC.movable
        : ((typeof SPEC.MOVABLE === 'boolean') ? SPEC.MOVABLE : (PRIOR ? PRIOR.movable : DEFAULTMOVABLE));
      var POLICY = (SPEC.policy !== undefined) ? elementClonePolicy(SPEC.policy)
        : ((SPEC.POLICY !== undefined) ? elementClonePolicy(SPEC.POLICY) : (PRIOR ? PRIOR.policy : null));
      var FIT = (typeof SPEC.fit === 'string' && ELEMENTFITMODES.indexOf(SPEC.fit) !== -1) ? SPEC.fit
        : ((typeof SPEC.FIT === 'string' && ELEMENTFITMODES.indexOf(SPEC.FIT) !== -1) ? SPEC.FIT : (PRIOR ? PRIOR.fit : 'autofit'));
      var FITAXIS = (typeof SPEC.fitaxis === 'string' && ELEMENTFITAXES.indexOf(SPEC.fitaxis) !== -1) ? SPEC.fitaxis
        : ((typeof SPEC.AXIS === 'string' && ELEMENTFITAXES.indexOf(SPEC.AXIS) !== -1) ? SPEC.AXIS : (PRIOR ? PRIOR.fitaxis : 'both'));

      var NEXT = {
        ID: ID,
        TYPE: TYPE,
        KIND: KIND,
        TAG: TAG,
        movable: MOVABLE,
        policy: POLICY,
        fit: FIT,
        fitaxis: FITAXIS,
        CHILDREN: ELEMENTCONTAINERTYPES[TYPE] === true ? CHILDREN : [],
        REF: REF,
        META: META
      };
      RECORDS[ID] = NEXT;
      if (Array.isArray(SPEC.CHILDREN) && ELEMENTCONTAINERTYPES[TYPE] === true) {
        SPEC.CHILDREN.forEach(function (CID) {
          var KEY = String(CID);
          if (!wouldCycle(ID, KEY)) CONTAINEROF[KEY] = ID;
        });
      }
      elementSyncDOM(ID, NEXT);
      return cloneRecord(NEXT);
    },
    attach: function (TARGETID, CHILDIDS) {
      var TARGET = RECORDS[TARGETID];
      if (!TARGET) return { ERROR: 'target element not registered: ' + TARGETID, CODE: 'ELEMENT_UNKNOWN' };
      if (ELEMENTCONTAINERTYPES[TARGET.TYPE] !== true) {
        return { ERROR: 'element "' + TARGETID + '" of type ' + TARGET.TYPE + ' cannot hold children', CODE: 'ELEMENT_TYPE' };
      }
      var ATTACHED = [];
      var REJECTED = [];
      (Array.isArray(CHILDIDS) ? CHILDIDS : []).forEach(function (RAW) {
        var CID = String(RAW);
        if (wouldCycle(TARGETID, CID)) {
          REJECTED.push({ ID: CID, REASON: 'cycle' });
          return;
        }
        var PREVOWNER = Object.prototype.hasOwnProperty.call(CONTAINEROF, CID) ? CONTAINEROF[CID] : null;
        if (PREVOWNER && PREVOWNER !== TARGETID && RECORDS[PREVOWNER]) {
          RECORDS[PREVOWNER].CHILDREN = RECORDS[PREVOWNER].CHILDREN.filter(function (X) { return X !== CID; });
        }
        CONTAINEROF[CID] = TARGETID;
        if (TARGET.CHILDREN.indexOf(CID) === -1) TARGET.CHILDREN.push(CID);
        if (RECORDS[CID] && RECORDS[CID].TYPE === ELEMENTTYPES.BOARD && RECORDS[CID].META && RECORDS[CID].META.explicitMovable !== true) {
          RECORDS[CID].movable = true;
          elementSyncDOM(CID, RECORDS[CID]);
        }
        ATTACHED.push(CID);
      });
      return { TARGETID: TARGETID, TYPE: TARGET.TYPE, ATTACHED: ATTACHED, REJECTED: REJECTED, CHILDREN: TARGET.CHILDREN.slice() };
    },
    detach: function (ID) {
      var KEY = String(ID);
      var OWNER = Object.prototype.hasOwnProperty.call(CONTAINEROF, KEY) ? CONTAINEROF[KEY] : null;
      if (OWNER && RECORDS[OWNER]) {
        RECORDS[OWNER].CHILDREN = RECORDS[OWNER].CHILDREN.filter(function (X) { return X !== KEY; });
      }
      delete CONTAINEROF[KEY];
      var HAD = Object.prototype.hasOwnProperty.call(RECORDS, KEY);
      if (HAD) {
        RECORDS[KEY].CHILDREN.forEach(function (CID) {
          if (CONTAINEROF[CID] === KEY) delete CONTAINEROF[CID];
        });
        delete RECORDS[KEY];
      }
      return { DETACHED: HAD, ID: KEY };
    },
    setProps: function (ID, PATCH) {
      var KEY = String(ID);
      var REC = RECORDS[KEY];
      if (!REC) return null;
      if (PATCH.movable !== undefined) {
        REC.movable = PATCH.movable === true;
        REC.META = REC.META || {};
        REC.META.explicitMovable = true;
      }
      if (PATCH.policy !== undefined) {
        REC.policy = elementClonePolicy(PATCH.policy);
      }
      if (typeof PATCH.fit === 'string' && ELEMENTFITMODES.indexOf(PATCH.fit) !== -1) {
        REC.fit = PATCH.fit;
      }
      if (typeof PATCH.fitaxis === 'string' && ELEMENTFITAXES.indexOf(PATCH.fitaxis) !== -1) {
        REC.fitaxis = PATCH.fitaxis;
      }
      elementSyncDOM(KEY, REC);
      return cloneRecord(REC);
    },
    get: function (ID) {
      var R = RECORDS[String(ID)];
      return R ? cloneRecord(R) : null;
    },
    rawGet: function (ID) {
      return RECORDS[String(ID)] || null;
    },
    containerOf: function (ID) {
      var KEY = String(ID);
      return Object.prototype.hasOwnProperty.call(CONTAINEROF, KEY) ? CONTAINEROF[KEY] : null;
    },
    ownerBoardOf: ownerBoardOf,
    hasContainer: function (ID) {
      return Object.prototype.hasOwnProperty.call(CONTAINEROF, String(ID));
    },
    rootBoards: rootBoards,
    boardTree: boardTree,
    list: function (FILTERTYPE, BOARDID) {
      var OUT = [];
      Object.keys(RECORDS).forEach(function (ID) {
        var R = RECORDS[ID];
        if (!R) return;
        if (FILTERTYPE && R.TYPE !== FILTERTYPE) return;
        if (BOARDID && ownerBoardOf(ID) !== BOARDID) return;
        OUT.push(cloneRecord(R));
      });
      return OUT;
    },
    reset: function () {
      RECORDS = {};
      CONTAINEROF = {};
    }
  };
})();

function ELEMENTTYPEOF(ID) {
  var R = ELEMENTSTATE.get(String(ID));
  return R ? R.TYPE : null;
}

function ELEMENTOWNERBOARD(ID) {
  return ELEMENTSTATE.ownerBoardOf(String(ID));
}

function ELEMENTBOARDTREE(ROOTID) {
  return ELEMENTSTATE.boardTree(String(ROOTID));
}

function ELEMENTENSUREFROMDOM(ID) {
  var EXISTING = ELEMENTSTATE.get(ID);
  if (EXISTING) return EXISTING;
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return null;
  var EL = document.getElementById(ID);
  if (!EL) return null;
  var DATAKIND = (typeof EL.getAttribute === 'function') ? EL.getAttribute('data-kind') : null;
  var ROLE = (typeof EL.getAttribute === 'function') ? EL.getAttribute('role') : null;
  var KIND = DATAKIND || (ROLE === 'dialog' ? 'modal' : (ROLE === 'group' ? 'board' : null));
  var TAG = EL.tagName ? String(EL.tagName).toLowerCase() : 'div';
  if (!KIND) {
    if (TAG === 'button') KIND = 'button';
    else if (TAG === 'input') KIND = 'input';
    else if (TAG === 'select') KIND = 'select';
    else if (TAG === 'label') KIND = 'label';
    else if (TAG === 'h1' || TAG === 'h2' || TAG === 'h3') KIND = 'title';
    else if (TAG === 'p') KIND = 'text';
    else KIND = (ID === 'approot' || ID === 'shellroot') ? 'board' : 'element';
  }
  var FITATTR = (typeof EL.getAttribute === 'function') ? EL.getAttribute('data-fit') : null;
  var AXISATTR = (typeof EL.getAttribute === 'function') ? EL.getAttribute('data-fit-axis') : null;
  var MOVATTR = (typeof EL.getAttribute === 'function') ? EL.getAttribute('data-movable') : null;
  var SPEC = {
    ID: ID,
    KIND: KIND,
    TYPE: ELEMENTDETERMINETYPE({ KIND: KIND, TAG: TAG }),
    TAG: TAG,
    policy: (EL.__policy && typeof EL.__policy === 'object') ? EL.__policy : null,
    fit: (EL.__fit || FITATTR || 'autofit'),
    fitaxis: (EL.__fitaxis || AXISATTR || 'both'),
    META: { adopted: true }
  };
  if (typeof EL.__movable === 'boolean') SPEC.movable = EL.__movable;
  else if (MOVATTR === 'true' || MOVATTR === 'false') SPEC.movable = (MOVATTR === 'true');
  return ELEMENTSTATE.register(SPEC);
}

// Walks parentNode (DOM) and container links (ELEMENTSTATE) UP from ID to root:
// returns [objectId, parentId, grandparentId, ..., rootId]
function BUILDROUTE(ID) {
  var START = String(ID);
  var ROUTE = [];
  var SEEN = {};
  var CUR = START;
  var GUARD = 0;

  while (CUR && !SEEN[CUR] && GUARD < 128) {
    GUARD += 1;
    SEEN[CUR] = true;
    if (!ELEMENTSTATE.get(CUR)) ELEMENTENSUREFROMDOM(CUR);
    ROUTE.push(CUR);

    var NEXT = ELEMENTSTATE.containerOf(CUR);
    if (!NEXT && typeof document !== 'undefined' && typeof document.getElementById === 'function') {
      var EL = document.getElementById(CUR);
      var P = EL ? EL.parentNode : null;
      while (P && P.nodeType === 1) {
        if (P.id) { NEXT = String(P.id); break; }
        P = P.parentNode;
      }
    }
    CUR = NEXT;
  }
  return ROUTE;
}

// Extracts and compiles policy properties directly FROM the objects along ROUTE (root -> leaf)
function EXTRACTPOLICIES(ROUTE) {
  var LIST = Array.isArray(ROUTE) ? ROUTE : [];
  var OVERWRITES = [];
  var CONTRADICTIONS = [];
  var SOURCES = [];
  var EFFECTIVE = {
    bounds: { growcap: 0, overflow: 'allow', overlap: 'allow' },
    placement: { rules: [] },
    arrange: { gap: 16 },
    fit: { reflowgap: 8, clampviewport: true, beside: 'adaptive', push: 'siblings', allowShrink: true },
    veto: { drawn: false, fixed: true, control: true },
    budget: { slack: 24, mingap: 12, mingain: 200, minfill: 5000, passes: 2 }
  };
  var PROV = {};
  var PLACEMAP = {};

  function getObjPolicy(OID) {
    var REC = ELEMENTSTATE.get(OID);
    if (REC && REC.policy && typeof REC.policy === 'object') return REC.policy;
    if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
      var EL = document.getElementById(OID);
      if (EL && EL.__policy && typeof EL.__policy === 'object') return EL.__policy;
    }
    if (typeof LAYOUTRULESTATE !== 'undefined' && LAYOUTRULESTATE && typeof LAYOUTRULESTATE.own === 'function') {
      return LAYOUTRULESTATE.own(OID);
    }
    return null;
  }

  function mergeSection(BID, KIND, OBJ) {
    if (!OBJ || typeof OBJ !== 'object') return;
    if (!EFFECTIVE[KIND]) EFFECTIVE[KIND] = {};
    if (!PROV[KIND]) PROV[KIND] = {};
    Object.keys(OBJ).forEach(function (KEY) {
      var VAL = OBJ[KEY];
      var PREV = PROV[KIND][KEY] || null;
      if (PREV && PREV.BOARD !== BID && PREV.VALUE !== VAL) {
        if (KIND === 'bounds') {
          if (KEY === 'overlap' && PREV.VALUE === 'ban' && VAL === 'allow') {
            CONTRADICTIONS.push({ CODE: 'POLICY_WEAKEN_OVERLAP', BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, PARENTVALUE: PREV.VALUE, ATTEMPTED: VAL });
            return;
          }
          if (KEY === 'overflow' && PREV.VALUE === 'clamp' && VAL === 'allow') {
            CONTRADICTIONS.push({ CODE: 'POLICY_WEAKEN_OVERFLOW', BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, PARENTVALUE: PREV.VALUE, ATTEMPTED: VAL });
            return;
          }
          if (KEY === 'growcap' && PREV.VALUE > 0 && (VAL === 0 || VAL > PREV.VALUE)) {
            CONTRADICTIONS.push({ CODE: 'POLICY_WEAKEN_GROWCAP', BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, PARENTVALUE: PREV.VALUE, ATTEMPTED: VAL });
            return;
          }
        }
        if (KIND === 'veto' && PREV.VALUE === true && VAL === false) {
          CONTRADICTIONS.push({ CODE: 'POLICY_WEAKEN_VETO', BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, PARENTVALUE: PREV.VALUE, ATTEMPTED: VAL });
          return;
        }
        OVERWRITES.push({ BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, OVERWRITTEN: PREV.VALUE, EFFECTIVE: VAL });
      }
      EFFECTIVE[KIND][KEY] = VAL;
      PROV[KIND][KEY] = { BOARD: BID, VALUE: VAL };
    });
  }

  for (var I = LIST.length - 1; I >= 0; I -= 1) {
    var OID = String(LIST[I]);
    var POL = getObjPolicy(OID);
    if (!POL) continue;
    SOURCES.push(OID);
    Object.keys(POL).forEach(function (KIND) {
      if (KIND === 'placement' && POL.placement && Array.isArray(POL.placement.rules)) {
        POL.placement.rules.forEach(function (R) {
          if (!R || typeof R !== 'object' || !R.tag) return;
          var PR = PLACEMAP[R.tag] || null;
          if (PR) {
            if (typeof PR.RULE.cap === 'number' && PR.RULE.cap > 0 && (R.cap === undefined || R.cap > PR.RULE.cap)) {
              CONTRADICTIONS.push({ CODE: 'POLICY_WEAKEN_PLACEMENT_CAP', BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', TAG: R.tag, PARAM: 'cap', PARENTVALUE: PR.RULE.cap, ATTEMPTED: R.cap });
              return;
            }
            if (typeof PR.RULE.span === 'number' && (R.span === undefined || R.span > PR.RULE.span)) {
              CONTRADICTIONS.push({ CODE: 'POLICY_WEAKEN_PLACEMENT_SPAN', BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', TAG: R.tag, PARAM: 'span', PARENTVALUE: PR.RULE.span, ATTEMPTED: R.span });
              return;
            }
            if (typeof PR.RULE.margin === 'number' && PR.RULE.margin > 0 && (R.margin === undefined || R.margin < PR.RULE.margin)) {
              CONTRADICTIONS.push({ CODE: 'POLICY_WEAKEN_PLACEMENT_MARGIN', BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', TAG: R.tag, PARAM: 'margin', PARENTVALUE: PR.RULE.margin, ATTEMPTED: R.margin });
              return;
            }
            if (typeof PR.RULE.gap === 'number' && PR.RULE.gap > 0 && (R.gap === undefined || R.gap < PR.RULE.gap)) {
              CONTRADICTIONS.push({ CODE: 'POLICY_WEAKEN_PLACEMENT_GAP', BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', TAG: R.tag, PARAM: 'gap', PARENTVALUE: PR.RULE.gap, ATTEMPTED: R.gap });
              return;
            }
            OVERWRITES.push({ BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', PARAM: 'rules[' + R.tag + ']', OVERWRITTEN: PR.RULE, EFFECTIVE: R });
          }
          var MERGED = {};
          if (PR) Object.keys(PR.RULE).forEach(function (K) { MERGED[K] = PR.RULE[K]; });
          Object.keys(R).forEach(function (K) { MERGED[K] = R[K]; });
          PLACEMAP[R.tag] = { BOARD: OID, RULE: MERGED };
        });
        return;
      }
      if (KIND === 'overlap' || KIND === 'overflow' || KIND === 'growcap') {
        var BPART = {};
        BPART[KIND] = POL[KIND];
        mergeSection(OID, 'bounds', BPART);
        return;
      }
      if (POL[KIND] && typeof POL[KIND] === 'object' && !Array.isArray(POL[KIND])) {
        mergeSection(OID, KIND, POL[KIND]);
      }
    });
  }

  EFFECTIVE.placement = { rules: Object.keys(PLACEMAP).map(function (T) { return PLACEMAP[T].RULE; }) };
  if (EFFECTIVE.budget && EFFECTIVE.arrange && EFFECTIVE.budget.mingap > EFFECTIVE.arrange.gap) {
    CONTRADICTIONS.push({
      CODE: 'POLICY_GAP_CONTRADICTION',
      BOARD: LIST[0] || null,
      KIND: 'budget/arrange',
      PARAM: 'mingap vs arrange.gap',
      MINGAP: EFFECTIVE.budget.mingap,
      ARRANGEGAP: EFFECTIVE.arrange.gap
    });
  }

  return {
    ROUTE: LIST.slice(),
    SOURCES: SOURCES,
    EFFECTIVE: EFFECTIVE,
    OVERWRITES: OVERWRITES,
    CONTRADICTIONS: CONTRADICTIONS
  };
}

// Root-down walker examining every child object's own movable/policy/fit properties
function WALKFROMROOT(ROOTID, VISITOR) {
  var OUT = [];
  function visit(OID, DEPTH, ROUTE) {
    var REC = ELEMENTSTATE.get(OID) || ELEMENTENSUREFROMDOM(OID);
    if (!REC) return;
    var NEXTROUTE = [OID].concat(ROUTE);
    var POL = EXTRACTPOLICIES(NEXTROUTE);
    if (typeof VISITOR === 'function') VISITOR(REC, DEPTH, NEXTROUTE, POL);
    OUT.push({
      ID: REC.ID,
      TYPE: REC.TYPE,
      KIND: REC.KIND,
      DEPTH: DEPTH,
      ROUTE: NEXTROUTE,
      movable: REC.movable,
      fit: REC.fit,
      fitaxis: REC.fitaxis,
      hasPolicy: REC.policy !== null,
      children: REC.CHILDREN.slice()
    });
    REC.CHILDREN.forEach(function (CID) { visit(CID, DEPTH + 1, NEXTROUTE); });
  }
  visit(String(ROOTID), 0, []);
  return OUT;
}

function ELEMENTHANDLER_REGISTER(ENV, ARGS) {
  var RECORD = ELEMENTSTATE.register(ARGS);
  return {
    RESPONSE: {
      REGISTERED: true,
      ID: RECORD.ID,
      TYPE: RECORD.TYPE,
      KIND: RECORD.KIND,
      TAG: RECORD.TAG,
      movable: RECORD.movable,
      fit: RECORD.fit,
      fitaxis: RECORD.fitaxis,
      policy: RECORD.policy,
      CHILDREN: RECORD.CHILDREN
    }
  };
}

function ELEMENTHANDLER_ADOPT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var EL = (typeof document !== 'undefined' && typeof document.getElementById === 'function')
    ? document.getElementById(ID)
    : null;
  if (!EL && !ELEMENTSTATE.get(ID)) {
    return { RESPONSE: { ERROR: '[ELEMENTACTOR] element not found to adopt: ' + ID } };
  }
  if (EL && ARGS.LABEL !== undefined && ARGS.LABEL !== null && String(ARGS.LABEL).length > 0) {
    EL.setAttribute('aria-label', String(ARGS.LABEL));
  }
  if (EL && !EL.getAttribute('role') && (ARGS.TYPE === 'BOARD' || !ARGS.TYPE)) {
    EL.setAttribute('role', 'group');
  }
  var KIND = (ARGS.TYPE === 'CARD') ? 'card' : ((ARGS.TYPE === 'ELEMENT') ? 'element' : 'board');
  var TAG = (EL && EL.tagName) ? String(EL.tagName).toLowerCase() : 'div';
  var RECORD = ELEMENTSTATE.register({
    ID: ID,
    KIND: KIND,
    TYPE: ELEMENTDETERMINETYPE({ TYPE: ARGS.TYPE, KIND: KIND, TAG: TAG }),
    TAG: TAG,
    policy: ARGS.POLICY !== undefined ? ARGS.POLICY : undefined,
    META: { adopted: true, label: ARGS.LABEL || null }
  });
  return {
    RESPONSE: { ID: RECORD.ID, TYPE: RECORD.TYPE, KIND: RECORD.KIND, movable: RECORD.movable, fit: RECORD.fit, ADOPTED: true }
  };
}

function ELEMENTHANDLER_ATTACH(ENV, ARGS) {
  var TARGETID = String(ARGS.TARGET);
  if (!ELEMENTSTATE.get(TARGETID)) ELEMENTENSUREFROMDOM(TARGETID);
  var CHILDIDS = (Array.isArray(ARGS.CHILDREN) ? ARGS.CHILDREN : []).map(function (C) {
    var CID = (C && typeof C === 'object') ? String(C.ID || C.id || '') : String(C);
    if (CID.length > 0 && !ELEMENTSTATE.get(CID)) {
      if (C && typeof C === 'object' && (C.KIND || C.kind || C.TYPE || C.type)) {
        ELEMENTSTATE.register({
          ID: CID,
          KIND: C.KIND || C.kind,
          TYPE: C.TYPE || C.type,
          TAG: C.TAG || C.tag || 'div',
          REF: C.REF || C.element || null,
          fit: C.fit || C.FIT,
          fitaxis: C.fitaxis || C.AXIS,
          movable: C.movable !== undefined ? C.movable : C.MOVABLE,
          policy: C.policy !== undefined ? C.policy : C.POLICY
        });
      } else {
        ELEMENTENSUREFROMDOM(CID);
      }
    }
    return CID;
  }).filter(function (CID) { return CID.length > 0; });
  var RESULT = ELEMENTSTATE.attach(TARGETID, CHILDIDS);
  if (RESULT.ERROR !== undefined) return { RESPONSE: { ERROR: RESULT.ERROR, CODE: RESULT.CODE } };
  return { RESPONSE: RESULT };
}

function ELEMENTHANDLER_DETACH(ENV, ARGS) {
  return { RESPONSE: ELEMENTSTATE.detach(String(ARGS.ID)) };
}

function ELEMENTHANDLER_ASK(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID) || ELEMENTENSUREFROMDOM(ID);
  if (!REC) return { RESPONSE: { FOUND: false, ID: ID } };
  var ROUTE = BUILDROUTE(ID);
  return {
    RESPONSE: {
      FOUND: true,
      ID: REC.ID,
      TYPE: REC.TYPE,
      KIND: REC.KIND,
      TAG: REC.TAG,
      movable: REC.movable,
      fit: REC.fit,
      fitaxis: REC.fitaxis,
      policy: REC.policy,
      CHILDREN: REC.CHILDREN,
      ROUTE: ROUTE,
      BOARDID: ELEMENTSTATE.ownerBoardOf(ID),
      META: REC.META
    }
  };
}

function ELEMENTHANDLER_CHILDREN(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID) || ELEMENTENSUREFROMDOM(ID);
  if (!REC) return { RESPONSE: { ERROR: '[ELEMENTACTOR] unknown element: ' + ID } };
  var SUBBOARDS = REC.CHILDREN.filter(function (CID) {
    var C = ELEMENTSTATE.get(CID);
    return C && C.TYPE === ELEMENTTYPES.BOARD;
  });
  return {
    RESPONSE: {
      ID: REC.ID,
      TYPE: REC.TYPE,
      CHILDREN: REC.CHILDREN,
      SUBBOARDS: SUBBOARDS
    }
  };
}

function ELEMENTHANDLER_LIST(ENV, ARGS) {
  var FILTER = (typeof ARGS.TYPE === 'string' && ARGS.TYPE.length > 0) ? ARGS.TYPE.toUpperCase() : null;
  var BOARD = (typeof ARGS.BOARD === 'string' && ARGS.BOARD.length > 0) ? ARGS.BOARD : null;
  var ITEMS = ELEMENTSTATE.list(FILTER, BOARD);
  return { RESPONSE: { ELEMENTS: ITEMS, COUNT: ITEMS.length, ROOTS: ELEMENTSTATE.rootBoards() } };
}

function ELEMENTHANDLER_ROUTE(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ROUTE = BUILDROUTE(ID);
  var POL = EXTRACTPOLICIES(ROUTE);
  return { RESPONSE: { ID: ID, ROUTE: ROUTE, POLICIES: POL } };
}

function ELEMENTHANDLER_SETPOLICY(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID) || ELEMENTENSUREFROMDOM(ID);
  if (!REC) return { RESPONSE: { ERROR: '[ELEMENTACTOR] unknown element: ' + ID, CODE: 'ELEMENT_UNKNOWN' } };
  var PRIORPOL = REC.policy;
  ELEMENTSTATE.setProps(ID, { policy: ARGS.POLICY });
  var ROUTE = BUILDROUTE(ID);
  var COMPILED = EXTRACTPOLICIES(ROUTE);
  if (COMPILED.CONTRADICTIONS.length > 0) {
    ELEMENTSTATE.setProps(ID, { policy: PRIORPOL });
    return {
      RESPONSE: {
        APPLIED: false,
        ID: ID,
        ROUTE: ROUTE,
        CONTRADICTIONS: COMPILED.CONTRADICTIONS,
        OVERWRITES: COMPILED.OVERWRITES,
        ERROR: '[ELEMENTACTOR] policy contradictions detected on "' + ID + '"'
      }
    };
  }
  return {
    RESPONSE: {
      APPLIED: true,
      ID: ID,
      ROUTE: ROUTE,
      OVERWRITES: COMPILED.OVERWRITES,
      CONTRADICTIONS: [],
      EFFECTIVE: COMPILED.EFFECTIVE
    }
  };
}

function ELEMENTHANDLER_SETFIT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID) || ELEMENTENSUREFROMDOM(ID);
  if (!REC) return { RESPONSE: { ERROR: '[ELEMENTACTOR] unknown element: ' + ID, CODE: 'ELEMENT_UNKNOWN' } };
  var UPDATED = ELEMENTSTATE.setProps(ID, { fit: ARGS.FIT, fitaxis: ARGS.AXIS });
  return { RESPONSE: { APPLIED: true, ID: ID, fit: UPDATED.fit, fitaxis: UPDATED.fitaxis } };
}

function ELEMENTHANDLER_SETMOVABLE(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID) || ELEMENTENSUREFROMDOM(ID);
  if (!REC) return { RESPONSE: { ERROR: '[ELEMENTACTOR] unknown element: ' + ID, CODE: 'ELEMENT_UNKNOWN' } };
  var UPDATED = ELEMENTSTATE.setProps(ID, { movable: ARGS.MOVABLE === true });
  return { RESPONSE: { APPLIED: true, ID: ID, movable: UPDATED.movable } };
}

function ELEMENTHANDLER_WALK(ENV, ARGS) {
  var ROOTID = String(ARGS.ROOT || ELEMENTSTATE.rootBoards()[0] || 'workbench');
  var NODES = WALKFROMROOT(ROOTID, null);
  return { RESPONSE: { ROOT: ROOTID, NODES: NODES, COUNT: NODES.length } };
}

function ELEMENTRESOLVEROUTE(RULE, PAYLOAD) {
  if (RULE.route === 'policy') {
    var KIND = (PAYLOAD && (PAYLOAD.KIND || PAYLOAD.kind)) === 'style' ? 'style' : 'layout';
    var MODE = (PAYLOAD && (PAYLOAD.MODE || PAYLOAD.mode)) || 'install';
    if (KIND === 'style') {
      return {
        actor: 'STYLERACTOR',
        msgtype: MODE === 'drop' ? 'STYLEDROPRULES' : (MODE === 'query' ? 'STYLERULESQUERY' : 'STYLESETRULES')
      };
    }
    return {
      actor: 'LAYOUTACTOR',
      msgtype: MODE === 'drop' ? 'LAYOUTDROPRULES' : (MODE === 'query' ? 'LAYOUTRULESQUERY' : 'LAYOUTSETRULES')
    };
  }
  if (RULE.route === 'asciilayout') {
    return { actor: 'LAYOUTACTOR', msgtype: 'BOARDLAYOUT' };
  }
  var ACTOR = RULE.actor;
  var MSGTYPE = RULE.msgtype;
  if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND(ACTOR, MSGTYPE) !== true) {
    if (RULE.fallbackActor && RULE.fallbackMsg && ACTORTYPEBOUND(RULE.fallbackActor, RULE.fallbackMsg) === true) {
      ACTOR = RULE.fallbackActor;
      MSGTYPE = RULE.fallbackMsg;
    }
  }
  return { actor: ACTOR, msgtype: MSGTYPE };
}

function ELEMENTHANDLER_DISPATCH(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var CMD = String(ARGS.COMMAND || '').toLowerCase();
  var RULE = Object.prototype.hasOwnProperty.call(ELEMENTCOMMANDRULES, CMD) ? ELEMENTCOMMANDRULES[CMD] : null;
  if (!RULE) {
    return { RESPONSE: { ERROR: '[ELEMENTACTOR] unknown element command: ' + CMD, CODE: 'ELEMENT_COMMAND_UNKNOWN' } };
  }
  var REC = ELEMENTSTATE.get(ID) || ELEMENTENSUREFROMDOM(ID);
  if (!REC) {
    return { RESPONSE: { ERROR: '[ELEMENTACTOR] unknown element: ' + ID, CODE: 'ELEMENT_UNKNOWN', COMMAND: CMD } };
  }
  if (RULE.types.indexOf(REC.TYPE) === -1) {
    return {
      RESPONSE: {
        ERROR: '[ELEMENTACTOR] command "' + CMD + '" requires ' + RULE.types.join(' or ') + ', got ' + REC.TYPE + ' ("' + ID + '")',
        CODE: 'ELEMENT_TYPE_MISMATCH',
        ID: ID,
        ELEMENTTYPE: REC.TYPE,
        EXPECTED: RULE.types,
        COMMAND: CMD
      }
    };
  }
  var ROUTEPATH = BUILDROUTE(ID);
  var BOARDID = ROUTEPATH.length > 1 ? ELEMENTSTATE.ownerBoardOf(ID) : null;
  if (RULE.allowRoot === false && REC.TYPE === ELEMENTTYPES.BOARD && BOARDID === null) {
    return {
      RESPONSE: {
        ERROR: '[ELEMENTACTOR] command "' + CMD + '" cannot move/resize root board "' + ID + '" as a child',
        CODE: 'ELEMENT_ROOT_BOARD',
        ID: ID,
        COMMAND: CMD
      }
    };
  }
  if (RULE.requiresMovable === true && REC.movable === false) {
    return {
      RESPONSE: {
        APPLIED: false,
        REFUSED: true,
        ERROR: '[ELEMENTACTOR] object "' + ID + '" is not movable (movable: false)',
        CODE: 'ELEMENT_NOT_MOVABLE',
        ID: ID,
        COMMAND: CMD
      }
    };
  }

  var PAYLOAD = (ARGS.PAYLOAD && typeof ARGS.PAYLOAD === 'object') ? ARGS.PAYLOAD : {};
  var ROUTE = ELEMENTRESOLVEROUTE(RULE, PAYLOAD);
  if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND(ROUTE.actor, ROUTE.msgtype) !== true) {
    return {
      RESPONSE: {
        ERROR: '[ELEMENTACTOR] target handler not bound: ' + ROUTE.actor + '.' + ROUTE.msgtype,
        CODE: 'ELEMENT_ROUTE_UNBOUND',
        ACTOR: ROUTE.actor,
        MSGTYPE: ROUTE.msgtype
      }
    };
  }

  var POLINFO = null;
  if (CMD === 'setposition' || CMD === 'move' || CMD === 'resize' || CMD === 'fit' || CMD === 'fitmonitor') {
    POLINFO = EXTRACTPOLICIES(ROUTEPATH);
    if (POLINFO.CONTRADICTIONS.length > 0) {
      return {
        RESPONSE: {
          APPLIED: false,
          REFUSED: true,
          ERROR: '[ELEMENTACTOR] policy contradiction along route for "' + ID + '"',
          CODE: 'POLICY_CONTRADICTION',
          ROUTE: ROUTEPATH,
          CONTRADICTIONS: POLINFO.CONTRADICTIONS
        }
      };
    }
  }

  var OUTBOUND = {};
  if (RULE.route === 'policy') {
    var PMODE = (PAYLOAD.MODE || PAYLOAD.mode) || 'install';
    OUTBOUND.TARGET = String(PAYLOAD.TARGET || PAYLOAD.target || ID);
    if (PMODE === 'install' && PAYLOAD.RULES !== undefined) OUTBOUND.RULES = PAYLOAD.RULES;
  } else {
    Object.keys(PAYLOAD).forEach(function (K) { OUTBOUND[K] = PAYLOAD[K]; });
    if (OUTBOUND.ID === undefined && OUTBOUND.TARGET === undefined) OUTBOUND.ID = ID;
  }

  if (ROUTE.actor === 'CARDACTOR') {
    if (OUTBOUND.BOARDID === undefined && BOARDID !== null) OUTBOUND.BOARDID = BOARDID;
    OUTBOUND.ROUTE = ROUTEPATH;
    if (POLINFO) OUTBOUND.POLICIES = POLINFO.EFFECTIVE;
    if (CMD === 'fitmonitor' && OUTBOUND.ORDER === undefined && OUTBOUND.MODE !== undefined) {
      OUTBOUND.ORDER = OUTBOUND.MODE;
    }
    if (CMD === 'fit' && OUTBOUND.MODE === undefined && OUTBOUND.ORDER !== undefined) {
      OUTBOUND.MODE = OUTBOUND.ORDER;
    }
  } else if (ROUTE.msgtype === 'FITMONITOR' && OUTBOUND.ORDER === undefined && OUTBOUND.MODE !== undefined) {
    OUTBOUND.ORDER = OUTBOUND.MODE;
    delete OUTBOUND.MODE;
  }

  var RESPONSETYPE = (ROUTE.actor === 'LAYOUTACTOR' && (ROUTE.msgtype === 'LAYOUTSETRULES' || ROUTE.msgtype === 'LAYOUTDROPRULES' || ROUTE.msgtype === 'LAYOUTRULESQUERY'))
    ? 'RESPONSE'
    : ((ROUTE.actor === 'STYLERACTOR' && (ROUTE.msgtype === 'STYLESETRULES' || ROUTE.msgtype === 'STYLEDROPRULES' || ROUTE.msgtype === 'STYLERULESQUERY'))
      ? 'RESPONSE'
      : 'DOMRESULT');
  if (typeof sendandawait !== 'function') {
    return { RESPONSE: { ERROR: '[ELEMENTACTOR] sendandawait unavailable' } };
  }
  var TIMEOUT = (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000;
  return sendandawait(ROUTE.actor, ROUTE.msgtype, OUTBOUND, TIMEOUT, RESPONSETYPE, {
    ORIGIN: 'ELEMENTACTOR',
    ID: ID,
    ELEMENTTYPE: REC.TYPE,
    BOARDID: BOARDID,
    ROUTE: ROUTEPATH,
    CMD: CMD
  }).then(function (REPLY) {
    return { RESPONSE: REPLY };
  });
}

var ELEMENTREGISTERTYPE;
var ELEMENTADOPTTYPE;
var ELEMENTATTACHTYPE;
var ELEMENTDETACHTYPE;
var ELEMENTASKTYPE;
var ELEMENTCHILDRENTYPE;
var ELEMENTLISTTYPE;
var ELEMENTDISPATCHTYPE;
var ELEMENTROUTETYPE;
var ELEMENTSETPOLICYTYPE;
var ELEMENTSETFITTYPE;
var ELEMENTSETMOVABLETYPE;
var ELEMENTWALKTYPE;
var ELEMENTBEHAVIOR;

function STARTELEMENTACTOR(OPTIONS) {
  if (OPTIONS !== undefined) {
    var LVL = (typeof verbositylevel === 'function') ? verbositylevel(OPTIONS) : undefined;
    if (LVL !== undefined && typeof SETWORLDMAPVERBOSITY === 'function') SETWORLDMAPVERBOSITY(LVL);
  }
  return {
    GETSTATE: function () { return ELEMENTSTATE.list(null, null); },
    DISPATCH: function (MESSAGE) { return DISPATCHTOACTOR('ELEMENTACTOR', ELEMENTBEHAVIOR, MESSAGE); }
  };
}

function elementactorregister() {
  ELEMENTREGISTERTYPE = messagetype('ELEMENTREGISTER', {
    ID: stringtype(),
    KIND: optionaltype(stringtype()),
    TYPE: optionaltype(stringtype()),
    TAG: optionaltype(stringtype()),
    movable: optionaltype(booleantype()),
    MOVABLE: optionaltype(booleantype()),
    policy: optionaltype(objecttype()),
    POLICY: optionaltype(objecttype()),
    fit: optionaltype(stringtype()),
    FIT: optionaltype(stringtype()),
    fitaxis: optionaltype(stringtype()),
    AXIS: optionaltype(stringtype()),
    CHILDREN: optionaltype(arraytype()),
    REF: optionaltype(anytype()),
    META: optionaltype(objecttype())
  });
  ELEMENTADOPTTYPE = messagetype('ELEMENTADOPT', {
    ID: stringtype(),
    LABEL: optionaltype(stringtype()),
    TYPE: optionaltype(stringtype()),
    POLICY: optionaltype(objecttype())
  });
  ELEMENTATTACHTYPE = messagetype('ELEMENTATTACH', {
    TARGET: stringtype(),
    CHILDREN: arraytype()
  });
  ELEMENTDETACHTYPE = messagetype('ELEMENTDETACH', {
    ID: stringtype()
  });
  ELEMENTASKTYPE = messagetype('ELEMENTASK', {
    ID: stringtype()
  });
  ELEMENTCHILDRENTYPE = messagetype('ELEMENTCHILDREN', {
    ID: stringtype()
  });
  ELEMENTLISTTYPE = messagetype('ELEMENTLIST', {
    TYPE: optionaltype(stringtype()),
    BOARD: optionaltype(stringtype())
  });
  ELEMENTDISPATCHTYPE = messagetype('ELEMENTDISPATCH', {
    ID: stringtype(),
    COMMAND: stringtype(),
    PAYLOAD: optionaltype(objecttype()),
    SENDER: optionaltype(stringtype())
  });
  ELEMENTROUTETYPE = messagetype('ELEMENTROUTE', {
    ID: stringtype()
  });
  ELEMENTSETPOLICYTYPE = messagetype('ELEMENTSETPOLICY', {
    ID: stringtype(),
    POLICY: optionaltype(objecttype())
  });
  ELEMENTSETFITTYPE = messagetype('ELEMENTSETFIT', {
    ID: stringtype(),
    FIT: stringtype(),
    AXIS: optionaltype(stringtype())
  });
  ELEMENTSETMOVABLETYPE = messagetype('ELEMENTSETMOVABLE', {
    ID: stringtype(),
    MOVABLE: booleantype()
  });
  ELEMENTWALKTYPE = messagetype('ELEMENTWALK', {
    ROOT: optionaltype(stringtype())
  });

  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTREGISTERTYPE, ELEMENTHANDLER_REGISTER);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTADOPTTYPE, ELEMENTHANDLER_ADOPT);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTATTACHTYPE, ELEMENTHANDLER_ATTACH);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTDETACHTYPE, ELEMENTHANDLER_DETACH);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTASKTYPE, ELEMENTHANDLER_ASK);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTCHILDRENTYPE, ELEMENTHANDLER_CHILDREN);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTLISTTYPE, ELEMENTHANDLER_LIST);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTDISPATCHTYPE, ELEMENTHANDLER_DISPATCH);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTROUTETYPE, ELEMENTHANDLER_ROUTE);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTSETPOLICYTYPE, ELEMENTHANDLER_SETPOLICY);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTSETFITTYPE, ELEMENTHANDLER_SETFIT);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTSETMOVABLETYPE, ELEMENTHANDLER_SETMOVABLE);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTWALKTYPE, ELEMENTHANDLER_WALK);

  ELEMENTBEHAVIOR = makebehaviour('ELEMENTACTOR');
  REGISTERDISPATCH('ELEMENTACTOR', ELEMENTBEHAVIOR);
  REGISTERACTORSTATE('ELEMENTACTOR', {});
}
