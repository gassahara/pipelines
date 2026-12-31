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

var ELEMENTCOMMANDRULES = Object.freeze({
  policy: Object.freeze({ types: Object.freeze(['BOARD']), route: 'policy' }),
  boardlayout: Object.freeze({ types: Object.freeze(['BOARD']), actor: 'LAYOUTACTOR', msgtype: 'BOARDLAYOUT' }),
  arrange: Object.freeze({ types: Object.freeze(['BOARD']), actor: 'LAYOUTACTOR', msgtype: 'BOARDLAYOUT' }),
  relayout: Object.freeze({ types: Object.freeze(['BOARD']), actor: 'LAYOUTACTOR', msgtype: 'RELAYOUT' }),
  asciilayout: Object.freeze({ types: Object.freeze(['BOARD']), route: 'asciilayout' }),

  setposition: Object.freeze({ types: Object.freeze(['CARD', 'ELEMENT', 'BOARD']), allowRoot: false, actor: 'CARDACTOR', msgtype: 'CARDMOVE', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'SETPOSITION' }),
  move: Object.freeze({ types: Object.freeze(['CARD', 'ELEMENT', 'BOARD']), allowRoot: false, actor: 'CARDACTOR', msgtype: 'CARDMOVE', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'SETPOSITION' }),
  resize: Object.freeze({ types: Object.freeze(['CARD', 'ELEMENT', 'BOARD']), allowRoot: false, actor: 'CARDACTOR', msgtype: 'CARDRESIZE', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'LAYOUTRESIZE' }),
  fit: Object.freeze({ types: Object.freeze(['CARD', 'BOARD']), allowRoot: true, actor: 'CARDACTOR', msgtype: 'CARDFIT', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'LAYOUTFIT' }),
  fitmonitor: Object.freeze({ types: Object.freeze(['CARD', 'BOARD']), allowRoot: true, actor: 'CARDACTOR', msgtype: 'CARDFIT', fallbackActor: 'LAYOUTACTOR', fallbackMsg: 'FITMONITOR' }),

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
    var CUR = Object.prototype.hasOwnProperty.call(CONTAINEROF, ID) ? CONTAINEROF[ID] : null;
    var GUARD = 0;
    while (CUR && GUARD < 128) {
      GUARD += 1;
      var REC = RECORDS[CUR];
      if (!REC) return null;
      if (REC.TYPE === ELEMENTTYPES.BOARD) return REC.ID;
      CUR = Object.prototype.hasOwnProperty.call(CONTAINEROF, CUR) ? CONTAINEROF[CUR] : null;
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
      if (CHILD.TYPE === ELEMENTTYPES.BOARD) {
        SUBBOARDS.push(boardTree(CID));
      } else if (CHILD.TYPE === ELEMENTTYPES.CARD) {
        CARDS.push(CID);
      } else {
        ELEMENTS.push(CID);
      }
    });
    return {
      ID: R.ID,
      KIND: R.KIND,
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
      var NEXT = {
        ID: ID,
        TYPE: TYPE,
        KIND: KIND,
        TAG: TAG,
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
    get: function (ID) {
      var R = RECORDS[String(ID)];
      return R ? cloneRecord(R) : null;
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
  return ELEMENTSTATE.register({
    ID: ID,
    KIND: KIND,
    TYPE: ELEMENTDETERMINETYPE({ KIND: KIND, TAG: TAG }),
    TAG: TAG,
    META: { adopted: true }
  });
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
    META: { adopted: true, label: ARGS.LABEL || null }
  });
  return {
    RESPONSE: {
      ID: RECORD.ID,
      TYPE: RECORD.TYPE,
      KIND: RECORD.KIND,
      ADOPTED: true
    }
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
          REF: C.REF || C.element || null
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
  return {
    RESPONSE: {
      FOUND: true,
      ID: REC.ID,
      TYPE: REC.TYPE,
      KIND: REC.KIND,
      TAG: REC.TAG,
      CHILDREN: REC.CHILDREN,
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
  var BOARDID = ELEMENTSTATE.ownerBoardOf(ID);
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
  var OUTBOUND = {};
  if (RULE.route === 'policy') {
    var PMODE = (PAYLOAD.MODE || PAYLOAD.mode) || 'install';
    OUTBOUND.TARGET = String(PAYLOAD.TARGET || PAYLOAD.target || ID);
    if (PMODE === 'install' && PAYLOAD.RULES !== undefined) OUTBOUND.RULES = PAYLOAD.RULES;
  } else {
    Object.keys(PAYLOAD).forEach(function (K) { OUTBOUND[K] = PAYLOAD[K]; });
    if (OUTBOUND.ID === undefined && OUTBOUND.TARGET === undefined) OUTBOUND.ID = ID;
  }
  if (ROUTE.actor === 'CARDACTOR' && OUTBOUND.BOARDID === undefined && BOARDID !== null) {
    OUTBOUND.BOARDID = BOARDID;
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
    CHILDREN: optionaltype(arraytype()),
    REF: optionaltype(anytype()),
    META: optionaltype(objecttype())
  });
  ELEMENTADOPTTYPE = messagetype('ELEMENTADOPT', {
    ID: stringtype(),
    LABEL: optionaltype(stringtype()),
    TYPE: optionaltype(stringtype())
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
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTREGISTERTYPE, ELEMENTHANDLER_REGISTER);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTADOPTTYPE, ELEMENTHANDLER_ADOPT);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTATTACHTYPE, ELEMENTHANDLER_ATTACH);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTDETACHTYPE, ELEMENTHANDLER_DETACH);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTASKTYPE, ELEMENTHANDLER_ASK);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTCHILDRENTYPE, ELEMENTHANDLER_CHILDREN);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTLISTTYPE, ELEMENTHANDLER_LIST);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTDISPATCHTYPE, ELEMENTHANDLER_DISPATCH);
  ELEMENTBEHAVIOR = makebehaviour('ELEMENTACTOR');
  REGISTERDISPATCH('ELEMENTACTOR', ELEMENTBEHAVIOR);
  REGISTERACTORSTATE('ELEMENTACTOR', {});
}
