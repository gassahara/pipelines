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
  policy: Object.freeze({ TYPES: Object.freeze(['BOARD']), ROUTE: 'policy' }),
  boardlayout: Object.freeze({ TYPES: Object.freeze(['BOARD']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'BOARDLAYOUT' }),
  arrange: Object.freeze({ TYPES: Object.freeze(['BOARD']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'BOARDLAYOUT' }),
  relayout: Object.freeze({ TYPES: Object.freeze(['BOARD']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'RELAYOUT' }),
  asciilayout: Object.freeze({ TYPES: Object.freeze(['BOARD']), ROUTE: 'asciilayout' }),

  setposition: Object.freeze({ TYPES: Object.freeze(['CARD', 'ELEMENT', 'BOARD']), ALLOWROOT: false, REQUIRESMOVABLE: true, ACTOR: 'OBJECTACTOR', MSGTYPE: 'OBESETPOSITION' }),
  move: Object.freeze({ TYPES: Object.freeze(['CARD', 'ELEMENT', 'BOARD']), ALLOWROOT: false, REQUIRESMOVABLE: true, ACTOR: 'OBJECTACTOR', MSGTYPE: 'OBESETPOSITION' }),
  resize: Object.freeze({ TYPES: Object.freeze(['CARD', 'ELEMENT', 'BOARD']), ALLOWROOT: false, REQUIRESMOVABLE: true, ACTOR: 'OBJECTACTOR', MSGTYPE: 'OBERESIZE' }),
  fit: Object.freeze({ TYPES: Object.freeze(['CARD', 'BOARD', 'ELEMENT']), ALLOWROOT: true, ACTOR: 'OBJECTACTOR', MSGTYPE: 'OBEFIT' }),
  fitmonitor: Object.freeze({ TYPES: Object.freeze(['CARD', 'BOARD', 'ELEMENT']), ALLOWROOT: true, ACTOR: 'OBJECTACTOR', MSGTYPE: 'OBEFIT' }),
  measurecontent: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'OBJECTACTOR', MSGTYPE: 'OBEMEASURE' }),

  hide: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ALLOWROOT: false, ACTOR: 'LAYOUTACTOR', MSGTYPE: 'LAYOUTHIDE' }),
  show: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ALLOWROOT: false, ACTOR: 'LAYOUTACTOR', MSGTYPE: 'LAYOUTSHOW' }),

  insertelement: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD']), ACTOR: 'RENDERACTOR', MSGTYPE: 'ELEMENTINSERT' }),
  insertinto: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD']), ACTOR: 'RENDERACTOR', MSGTYPE: 'ELEMENTINSERT' }),
  draw: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'RENDERACTOR', MSGTYPE: 'COMMITPLAN' }),

  // Appearance-only commands routed to STYLERACTOR
  setstyle: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'STYLERACTOR', MSGTYPE: 'SETSTYLE' }),
  setstyles: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'STYLERACTOR', MSGTYPE: 'SETSTYLES' }),
  rewritestyleattrs: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'STYLERACTOR', MSGTYPE: 'REWRITESTYLEATTRS' }),
  consolidatestyles: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'STYLERACTOR', MSGTYPE: 'CONSOLIDATESTYLES' }),
  optimizecontrast: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'STYLERACTOR', MSGTYPE: 'OPTIMIZECONTRAST' }),
  optimizeharmony: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'STYLERACTOR', MSGTYPE: 'OPTIMIZEHARMONY' }),
  verifycontrast: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'STYLERACTOR', MSGTYPE: 'VERIFYCONTRAST' }),
  verifyharmony: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'STYLERACTOR', MSGTYPE: 'VERIFYHARMONY' }),
  checkfocusvisibility: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'STYLERACTOR', MSGTYPE: 'CHECKFOCUSVISIBILITY' }),

  // Size / typography-metric / target-size / legibility audit commands routed to LAYOUTACTOR
  optimizetextvisibility: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'OPTIMIZETEXTVISIBILITY' }),
  optimizebuttonvisibility: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'OPTIMIZEBUTTONVISIBILITY' }),
  verifytextvisibility: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'VERIFYTEXTVISIBILITY' }),
  verifybuttonvisibility: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'VERIFYBUTTONVISIBILITY' }),
  legibilityaudit: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'LEGIBILITYAUDIT' }),

  getposition: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'GETPOSITION' }),
  getlayout: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'GETLAYOUT' }),
  elementcensus: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'LAYOUTACTOR', MSGTYPE: 'ELEMENTCENSUS' }),

  gethtml: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'RENDERACTOR', MSGTYPE: 'GETHTML' }),
  getvalue: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'RENDERACTOR', MSGTYPE: 'GETVALUE' }),
  getelements: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD']), ACTOR: 'RENDERACTOR', MSGTYPE: 'GETELEMENTS' }),
  getelement: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'RENDERACTOR', MSGTYPE: 'GETELEMENT' }),
  sethtml: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'RENDERACTOR', MSGTYPE: 'SETHTML' }),
  setvalue: Object.freeze({ TYPES: Object.freeze(['ELEMENT']), ACTOR: 'RENDERACTOR', MSGTYPE: 'SETVALUE' }),
  toggleclass: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'RENDERACTOR', MSGTYPE: 'TOGGLECLASS' }),
  property: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD', 'ELEMENT']), ACTOR: 'RENDERACTOR', MSGTYPE: 'PROPERTY' }),
  organizationaudit: Object.freeze({ TYPES: Object.freeze(['BOARD', 'CARD']), ACTOR: 'RENDERACTOR', MSGTYPE: 'ORGANIZATIONAUDIT' })
});

function elementfreezevalue(VAL) {
  if (VAL === null || VAL === undefined || typeof VAL !== 'object') return VAL;
  if (Array.isArray(VAL)) {
    return Object.freeze(VAL.map(elementfreezevalue));
  }
  return Object.freeze(Object.keys(VAL).reduce(function (ACC, KEY) {
    ACC[KEY] = elementfreezevalue(VAL[KEY]);
    return ACC;
  }, {}));
}

function elementcopykeys(SRC, KEYS, INDEX, ACC) {
  if (INDEX >= KEYS.length) return ACC;
  var KEY = KEYS[INDEX];
  ACC[KEY] = SRC[KEY];
  return elementcopykeys(SRC, KEYS, INDEX + 1, ACC);
}

function elementclonewithout(SRC, EXCLUDEKEY) {
  return Object.keys(SRC).reduce(function (ACC, KEY) {
    if (KEY !== EXCLUDEKEY) ACC[KEY] = SRC[KEY];
    return ACC;
  }, {});
}

function ELEMENTDETERMINETYPE(SPEC) {
  if (typeof SPEC === 'string') {
    var UP = SPEC.toUpperCase();
    if (Object.prototype.hasOwnProperty.call(ELEMENTTYPES, UP)) return ELEMENTTYPES[UP];
    var LOW = SPEC.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(ELEMENTKINDS, LOW)) return ELEMENTKINDS[LOW];
    return ELEMENTTYPES.ELEMENT;
  }
  if (!SPEC || typeof SPEC !== 'object') return ELEMENTTYPES.ELEMENT;
  if (typeof SPEC.TYPE === 'string' && Object.prototype.hasOwnProperty.call(ELEMENTTYPES, SPEC.TYPE.toUpperCase())) {
    return ELEMENTTYPES[SPEC.TYPE.toUpperCase()];
  }
  if (typeof SPEC.KIND === 'string' && Object.prototype.hasOwnProperty.call(ELEMENTKINDS, SPEC.KIND.toLowerCase())) {
    return ELEMENTKINDS[SPEC.KIND.toLowerCase()];
  }
  if (typeof SPEC.TAG === 'string') {
    var TAGLOW = SPEC.TAG.toLowerCase();
    if (TAGLOW === 'section' || TAGLOW === 'main' || TAGLOW === 'dialog') return ELEMENTTYPES.BOARD;
  }
  return ELEMENTTYPES.ELEMENT;
}

function elementnormalizebox(BOX) {
  if (!BOX || typeof BOX !== 'object') return null;
  return Object.freeze({
    MODE: (BOX.MODE === 'placed' || BOX.MODE === 'flow') ? BOX.MODE : ((BOX.X !== null && BOX.X !== undefined) || (BOX.Y !== null && BOX.Y !== undefined) ? 'placed' : 'flow'),
    X: BOX.X !== undefined ? BOX.X : null,
    Y: BOX.Y !== undefined ? BOX.Y : null,
    WIDTH: BOX.WIDTH !== undefined ? BOX.WIDTH : null,
    HEIGHT: BOX.HEIGHT !== undefined ? BOX.HEIGHT : null
  });
}

function elementrecordvalue(REC) {
  if (!REC) return null;
  return Object.freeze({
    ID: REC.ID,
    TYPE: REC.TYPE,
    KIND: REC.KIND,
    TAG: REC.TAG,
    MOVABLE: REC.MOVABLE,
    POLICY: elementfreezevalue(REC.POLICY),
    FIT: REC.FIT,
    FITAXIS: REC.FITAXIS,
    ORIGIN: elementnormalizebox(REC.ORIGIN),
    GEOMETRY: elementnormalizebox(REC.GEOMETRY),
    CHILDREN: Object.freeze(REC.CHILDREN.slice()),
    REF: REC.REF,
    META: elementfreezevalue(REC.META)
  });
}

var ELEMENTSTORE = {
  RECORDS: Object.freeze({}),
  CONTAINEROF: Object.freeze({})
};

function elementwouldcyclerec(CONTAINEROF, CUR, CHILDID, LIMIT) {
  if (!CUR || LIMIT <= 0) return false;
  if (CUR === CHILDID) return true;
  var NEXT = Object.prototype.hasOwnProperty.call(CONTAINEROF, CUR) ? CONTAINEROF[CUR] : null;
  return elementwouldcyclerec(CONTAINEROF, NEXT, CHILDID, LIMIT - 1);
}

function elementownerboardrec(RECORDS, CONTAINEROF, CUR, LIMIT) {
  if (!CUR || LIMIT <= 0) return null;
  var REC = Object.prototype.hasOwnProperty.call(RECORDS, CUR) ? RECORDS[CUR] : null;
  if (!REC) return null;
  if (REC.TYPE === ELEMENTTYPES.BOARD) return REC.ID;
  var NEXT = Object.prototype.hasOwnProperty.call(CONTAINEROF, CUR) ? CONTAINEROF[CUR] : null;
  return elementownerboardrec(RECORDS, CONTAINEROF, NEXT, LIMIT - 1);
}

function elementbuildrouterec(RECORDS, CONTAINEROF, CUR, SEEN, ACC, LIMIT) {
  if (!CUR || LIMIT <= 0 || SEEN[CUR] === true) return ACC;
  var NEXTSEEN = elementcopykeys(SEEN, Object.keys(SEEN), 0, {});
  NEXTSEEN[CUR] = true;
  var NEXTACC = ACC.concat([CUR]);
  var NEXT = Object.prototype.hasOwnProperty.call(CONTAINEROF, CUR) ? CONTAINEROF[CUR] : null;
  return elementbuildrouterec(RECORDS, CONTAINEROF, NEXT, NEXTSEEN, NEXTACC, LIMIT - 1);
}

function elementboardtreerec(RECORDS, ROOTID) {
  var R = Object.prototype.hasOwnProperty.call(RECORDS, ROOTID) ? RECORDS[ROOTID] : null;
  if (!R || R.TYPE !== ELEMENTTYPES.BOARD) return null;
  var GROUPED = R.CHILDREN.reduce(function (ACC, CID) {
    var CHILD = Object.prototype.hasOwnProperty.call(RECORDS, CID) ? RECORDS[CID] : null;
    if (!CHILD) return ACC;
    if (CHILD.TYPE === ELEMENTTYPES.BOARD) {
      var SUB = elementboardtreerec(RECORDS, CID);
      return { SUBBOARDS: SUB ? ACC.SUBBOARDS.concat([SUB]) : ACC.SUBBOARDS, CARDS: ACC.CARDS, ELEMENTS: ACC.ELEMENTS };
    }
    if (CHILD.TYPE === ELEMENTTYPES.CARD) {
      return { SUBBOARDS: ACC.SUBBOARDS, CARDS: ACC.CARDS.concat([CID]), ELEMENTS: ACC.ELEMENTS };
    }
    return { SUBBOARDS: ACC.SUBBOARDS, CARDS: ACC.CARDS, ELEMENTS: ACC.ELEMENTS.concat([CID]) };
  }, { SUBBOARDS: [], CARDS: [], ELEMENTS: [] });
  return Object.freeze({
    ID: R.ID,
    KIND: R.KIND,
    MOVABLE: R.MOVABLE,
    POLICY: elementfreezevalue(R.POLICY),
    FIT: R.FIT,
    FITAXIS: R.FITAXIS,
    ORIGIN: R.ORIGIN,
    GEOMETRY: R.GEOMETRY,
    CHILDREN: Object.freeze(R.CHILDREN.slice()),
    SUBBOARDS: Object.freeze(GROUPED.SUBBOARDS),
    CARDS: Object.freeze(GROUPED.CARDS),
    ELEMENTS: Object.freeze(GROUPED.ELEMENTS)
  });
}

function elementcommitregister(SPEC) {
  var ID = String(SPEC.ID);
  var PRIOR = Object.prototype.hasOwnProperty.call(ELEMENTSTORE.RECORDS, ID) ? ELEMENTSTORE.RECORDS[ID] : null;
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
  var HASOWNER = Object.prototype.hasOwnProperty.call(ELEMENTSTORE.CONTAINEROF, ID);
  var DEFAULTMOVABLE = (TYPE === ELEMENTTYPES.BOARD && !HASOWNER) ? false : true;
  var MOVABLE = (typeof SPEC.MOVABLE === 'boolean') ? SPEC.MOVABLE : (PRIOR ? PRIOR.MOVABLE : DEFAULTMOVABLE);
  var POLICY = (SPEC.POLICY !== undefined) ? elementfreezevalue(SPEC.POLICY) : (PRIOR ? PRIOR.POLICY : null);
  var DEFAULTFIT = (TYPE === ELEMENTTYPES.CARD) ? 'autofit' : 'fixed';
  var FIT = (typeof SPEC.FIT === 'string' && ELEMENTFITMODES.indexOf(SPEC.FIT) !== -1)
    ? SPEC.FIT
    : (PRIOR ? PRIOR.FIT : DEFAULTFIT);
  var FITAXIS = (typeof SPEC.FITAXIS === 'string' && ELEMENTFITAXES.indexOf(SPEC.FITAXIS) !== -1)
    ? SPEC.FITAXIS
    : ((typeof SPEC.AXIS === 'string' && ELEMENTFITAXES.indexOf(SPEC.AXIS) !== -1) ? SPEC.AXIS : (PRIOR ? PRIOR.FITAXIS : 'both'));
  var ORIGIN = (SPEC.ORIGIN !== undefined) ? elementnormalizebox(SPEC.ORIGIN) : (PRIOR ? PRIOR.ORIGIN : null);
  var GEOMETRY = (SPEC.GEOMETRY !== undefined) ? elementnormalizebox(SPEC.GEOMETRY) : (PRIOR ? PRIOR.GEOMETRY : ORIGIN);

  var NEXTREC = elementrecordvalue({
    ID: ID, TYPE: TYPE, KIND: KIND, TAG: TAG,
    MOVABLE: MOVABLE, POLICY: POLICY, FIT: FIT, FITAXIS: FITAXIS,
    ORIGIN: ORIGIN, GEOMETRY: GEOMETRY,
    CHILDREN: ELEMENTCONTAINERTYPES[TYPE] === true ? CHILDREN : [],
    REF: REF, META: META
  });
  var NEXTRECORDS = elementcopykeys(ELEMENTSTORE.RECORDS, Object.keys(ELEMENTSTORE.RECORDS), 0, {});
  NEXTRECORDS[ID] = NEXTREC;
  var NEXTCONTAINER = ELEMENTSTORE.CONTAINEROF;
  if (Array.isArray(SPEC.CHILDREN) && ELEMENTCONTAINERTYPES[TYPE] === true) {
    NEXTCONTAINER = SPEC.CHILDREN.reduce(function (ACC, RAW) {
      var CID = String(RAW);
      if (CID === ID || elementwouldcyclerec(ACC, ID, CID, 128)) return ACC;
      var OUT = elementcopykeys(ACC, Object.keys(ACC), 0, {});
      OUT[CID] = ID;
      return OUT;
    }, ELEMENTSTORE.CONTAINEROF);
  }
  ELEMENTSTORE = Object.freeze({ RECORDS: Object.freeze(NEXTRECORDS), CONTAINEROF: Object.freeze(NEXTCONTAINER) });
  return NEXTREC;
}

function elementcommitattach(TARGETID, CHILDIDS) {
  var TARGET = Object.prototype.hasOwnProperty.call(ELEMENTSTORE.RECORDS, TARGETID) ? ELEMENTSTORE.RECORDS[TARGETID] : null;
  if (!TARGET) return Object.freeze({ ERROR: 'target element not registered: ' + TARGETID, CODE: 'ELEMENTUNKNOWN' });
  if (ELEMENTCONTAINERTYPES[TARGET.TYPE] !== true) {
    return Object.freeze({ ERROR: 'element "' + TARGETID + '" of type ' + TARGET.TYPE + ' cannot hold children', CODE: 'ELEMENTTYPE' });
  }
  var STATE = (Array.isArray(CHILDIDS) ? CHILDIDS : []).reduce(function (ACC, RAW) {
    var CID = String(RAW);
    if (CID === TARGETID || elementwouldcyclerec(ACC.CONTAINEROF, TARGETID, CID, 128)) {
      return { RECORDS: ACC.RECORDS, CONTAINEROF: ACC.CONTAINEROF, ATTACHED: ACC.ATTACHED, REJECTED: ACC.REJECTED.concat([Object.freeze({ ID: CID, REASON: 'cycle' })]) };
    }
    var NEXTRECORDS = elementcopykeys(ACC.RECORDS, Object.keys(ACC.RECORDS), 0, {});
    var PREVOWNER = Object.prototype.hasOwnProperty.call(ACC.CONTAINEROF, CID) ? ACC.CONTAINEROF[CID] : null;
    if (PREVOWNER && PREVOWNER !== TARGETID && NEXTRECORDS[PREVOWNER]) {
      var PREVREC = NEXTRECORDS[PREVOWNER];
      NEXTRECORDS[PREVOWNER] = elementrecordvalue({
        ID: PREVREC.ID, TYPE: PREVREC.TYPE, KIND: PREVREC.KIND, TAG: PREVREC.TAG,
        MOVABLE: PREVREC.MOVABLE, POLICY: PREVREC.POLICY, FIT: PREVREC.FIT, FITAXIS: PREVREC.FITAXIS,
        ORIGIN: PREVREC.ORIGIN, GEOMETRY: PREVREC.GEOMETRY,
        CHILDREN: PREVREC.CHILDREN.filter(function (X) { return X !== CID; }),
        REF: PREVREC.REF, META: PREVREC.META
      });
    }
    var CURTARGET = NEXTRECORDS[TARGETID];
    var NEXTKIDS = CURTARGET.CHILDREN.indexOf(CID) === -1 ? CURTARGET.CHILDREN.concat([CID]) : CURTARGET.CHILDREN.slice();
    NEXTRECORDS[TARGETID] = elementrecordvalue({
      ID: CURTARGET.ID, TYPE: CURTARGET.TYPE, KIND: CURTARGET.KIND, TAG: CURTARGET.TAG,
      MOVABLE: CURTARGET.MOVABLE, POLICY: CURTARGET.POLICY, FIT: CURTARGET.FIT, FITAXIS: CURTARGET.FITAXIS,
      ORIGIN: CURTARGET.ORIGIN, GEOMETRY: CURTARGET.GEOMETRY,
      CHILDREN: NEXTKIDS, REF: CURTARGET.REF, META: CURTARGET.META
    });
    if (NEXTRECORDS[CID] && NEXTRECORDS[CID].TYPE === ELEMENTTYPES.BOARD && (!NEXTRECORDS[CID].META || NEXTRECORDS[CID].META.EXPLICITMOVABLE !== true)) {
      var SUB = NEXTRECORDS[CID];
      NEXTRECORDS[CID] = elementrecordvalue({
        ID: SUB.ID, TYPE: SUB.TYPE, KIND: SUB.KIND, TAG: SUB.TAG,
        MOVABLE: true, POLICY: SUB.POLICY, FIT: SUB.FIT, FITAXIS: SUB.FITAXIS,
        ORIGIN: SUB.ORIGIN, GEOMETRY: SUB.GEOMETRY,
        CHILDREN: SUB.CHILDREN.slice(), REF: SUB.REF, META: SUB.META
      });
    }
    var NEXTCONT = elementcopykeys(ACC.CONTAINEROF, Object.keys(ACC.CONTAINEROF), 0, {});
    NEXTCONT[CID] = TARGETID;
    return { RECORDS: NEXTRECORDS, CONTAINEROF: NEXTCONT, ATTACHED: ACC.ATTACHED.concat([CID]), REJECTED: ACC.REJECTED };
  }, { RECORDS: ELEMENTSTORE.RECORDS, CONTAINEROF: ELEMENTSTORE.CONTAINEROF, ATTACHED: [], REJECTED: [] });

  ELEMENTSTORE = Object.freeze({ RECORDS: Object.freeze(STATE.RECORDS), CONTAINEROF: Object.freeze(STATE.CONTAINEROF) });
  return Object.freeze({
    TARGETID: TARGETID,
    TYPE: STATE.RECORDS[TARGETID].TYPE,
    ATTACHED: Object.freeze(STATE.ATTACHED),
    REJECTED: Object.freeze(STATE.REJECTED),
    CHILDREN: STATE.RECORDS[TARGETID].CHILDREN
  });
}

function elementcommitdetach(ID) {
  var KEY = String(ID);
  var HAD = Object.prototype.hasOwnProperty.call(ELEMENTSTORE.RECORDS, KEY);
  var NEXTRECORDS = elementclonewithout(ELEMENTSTORE.RECORDS, KEY);
  var NEXTCONT = elementclonewithout(ELEMENTSTORE.CONTAINEROF, KEY);
  var OWNER = Object.prototype.hasOwnProperty.call(ELEMENTSTORE.CONTAINEROF, KEY) ? ELEMENTSTORE.CONTAINEROF[KEY] : null;
  if (OWNER && NEXTRECORDS[OWNER]) {
    var OREC = NEXTRECORDS[OWNER];
    NEXTRECORDS[OWNER] = elementrecordvalue({
      ID: OREC.ID, TYPE: OREC.TYPE, KIND: OREC.KIND, TAG: OREC.TAG,
      MOVABLE: OREC.MOVABLE, POLICY: OREC.POLICY, FIT: OREC.FIT, FITAXIS: OREC.FITAXIS,
      ORIGIN: OREC.ORIGIN, GEOMETRY: OREC.GEOMETRY,
      CHILDREN: OREC.CHILDREN.filter(function (X) { return X !== KEY; }),
      REF: OREC.REF, META: OREC.META
    });
  }
  if (HAD) {
    ELEMENTSTORE.RECORDS[KEY].CHILDREN.forEach(function (CID) {
      if (NEXTCONT[CID] === KEY) delete NEXTCONT[CID];
    });
  }
  ELEMENTSTORE = Object.freeze({ RECORDS: Object.freeze(NEXTRECORDS), CONTAINEROF: Object.freeze(NEXTCONT) });
  return Object.freeze({ DETACHED: HAD, ID: KEY });
}

function elementcommitprops(ID, PATCH) {
  var KEY = String(ID);
  var REC = Object.prototype.hasOwnProperty.call(ELEMENTSTORE.RECORDS, KEY) ? ELEMENTSTORE.RECORDS[KEY] : null;
  if (!REC) return null;
  var NEXTMETA = elementcopykeys(REC.META || {}, Object.keys(REC.META || {}), 0, {});
  if (PATCH.MOVABLE !== undefined) NEXTMETA.EXPLICITMOVABLE = true;
  var UPDATED = elementrecordvalue({
    ID: REC.ID, TYPE: REC.TYPE, KIND: REC.KIND, TAG: REC.TAG,
    MOVABLE: PATCH.MOVABLE !== undefined ? (PATCH.MOVABLE === true) : REC.MOVABLE,
    POLICY: PATCH.POLICY !== undefined ? elementfreezevalue(PATCH.POLICY) : REC.POLICY,
    FIT: (typeof PATCH.FIT === 'string' && ELEMENTFITMODES.indexOf(PATCH.FIT) !== -1) ? PATCH.FIT : REC.FIT,
    FITAXIS: (typeof PATCH.FITAXIS === 'string' && ELEMENTFITAXES.indexOf(PATCH.FITAXIS) !== -1) ? PATCH.FITAXIS : REC.FITAXIS,
    ORIGIN: PATCH.ORIGIN !== undefined ? elementnormalizebox(PATCH.ORIGIN) : REC.ORIGIN,
    GEOMETRY: PATCH.GEOMETRY !== undefined ? elementnormalizebox(PATCH.GEOMETRY) : REC.GEOMETRY,
    CHILDREN: REC.CHILDREN.slice(),
    REF: REC.REF,
    META: NEXTMETA
  });
  var NEXTRECORDS = elementcopykeys(ELEMENTSTORE.RECORDS, Object.keys(ELEMENTSTORE.RECORDS), 0, {});
  NEXTRECORDS[KEY] = UPDATED;
  ELEMENTSTORE = Object.freeze({ RECORDS: Object.freeze(NEXTRECORDS), CONTAINEROF: ELEMENTSTORE.CONTAINEROF });
  return UPDATED;
}

var ELEMENTSTATE = Object.freeze({
  register: elementcommitregister,
  attach: elementcommitattach,
  detach: elementcommitdetach,
  setProps: elementcommitprops,
  get: function (ID) {
    var KEY = String(ID);
    return Object.prototype.hasOwnProperty.call(ELEMENTSTORE.RECORDS, KEY) ? ELEMENTSTORE.RECORDS[KEY] : null;
  },
  containerOf: function (ID) {
    var KEY = String(ID);
    return Object.prototype.hasOwnProperty.call(ELEMENTSTORE.CONTAINEROF, KEY) ? ELEMENTSTORE.CONTAINEROF[KEY] : null;
  },
  ownerBoardOf: function (ID) {
    var KEY = String(ID);
    var START = Object.prototype.hasOwnProperty.call(ELEMENTSTORE.CONTAINEROF, KEY) ? ELEMENTSTORE.CONTAINEROF[KEY] : null;
    return elementownerboardrec(ELEMENTSTORE.RECORDS, ELEMENTSTORE.CONTAINEROF, START, 128);
  },
  hasContainer: function (ID) {
    return Object.prototype.hasOwnProperty.call(ELEMENTSTORE.CONTAINEROF, String(ID));
  },
  rootBoards: function () {
    return Object.keys(ELEMENTSTORE.RECORDS).filter(function (ID) {
      return ELEMENTSTORE.RECORDS[ID].TYPE === ELEMENTTYPES.BOARD && !Object.prototype.hasOwnProperty.call(ELEMENTSTORE.CONTAINEROF, ID);
    });
  },
  boardTree: function (ROOTID) {
    return elementboardtreerec(ELEMENTSTORE.RECORDS, String(ROOTID));
  },
  list: function (FILTERTYPE, BOARDID) {
    return Object.keys(ELEMENTSTORE.RECORDS).reduce(function (ACC, ID) {
      var R = ELEMENTSTORE.RECORDS[ID];
      if (FILTERTYPE && R.TYPE !== FILTERTYPE) return ACC;
      if (BOARDID) {
        var START = Object.prototype.hasOwnProperty.call(ELEMENTSTORE.CONTAINEROF, ID) ? ELEMENTSTORE.CONTAINEROF[ID] : null;
        if (elementownerboardrec(ELEMENTSTORE.RECORDS, ELEMENTSTORE.CONTAINEROF, START, 128) !== BOARDID) return ACC;
      }
      return ACC.concat([R]);
    }, []);
  },
  reset: function () {
    ELEMENTSTORE = Object.freeze({ RECORDS: Object.freeze({}), CONTAINEROF: Object.freeze({}) });
  }
});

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

function BUILDROUTE(ID) {
  var START = String(ID);
  return Object.freeze(elementbuildrouterec(ELEMENTSTORE.RECORDS, ELEMENTSTORE.CONTAINEROF, START, {}, [], 128));
}

function elementmergepolicysection(BID, KIND, OBJ, STATE) {
  if (!OBJ || typeof OBJ !== 'object') return STATE;
  var KEYS = Object.keys(OBJ);
  return KEYS.reduce(function (ACC, KEY) {
    var VAL = OBJ[KEY];
    var EFFKIND = ACC.EFFECTIVE[KIND] ? elementcopykeys(ACC.EFFECTIVE[KIND], Object.keys(ACC.EFFECTIVE[KIND]), 0, {}) : {};
    var PROVKIND = ACC.PROV[KIND] ? elementcopykeys(ACC.PROV[KIND], Object.keys(ACC.PROV[KIND]), 0, {}) : {};
    var PREV = Object.prototype.hasOwnProperty.call(PROVKIND, KEY) ? PROVKIND[KEY] : null;
    var OVERWRITES = ACC.OVERWRITES;
    var CONTRADICTIONS = ACC.CONTRADICTIONS;

    if (PREV && PREV.BOARD !== BID && PREV.VALUE !== VAL) {
      if (KIND === 'bounds') {
        if (KEY === 'overlap' && PREV.VALUE === 'ban' && VAL === 'allow') {
          return {
            EFFECTIVE: ACC.EFFECTIVE, PROV: ACC.PROV, OVERWRITES: OVERWRITES,
            CONTRADICTIONS: CONTRADICTIONS.concat([Object.freeze({ CODE: 'POLICYWEAKENOVERLAP', BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, PARENTVALUE: PREV.VALUE, ATTEMPTED: VAL })])
          };
        }
        if (KEY === 'overflow' && PREV.VALUE === 'clamp' && VAL === 'allow') {
          return {
            EFFECTIVE: ACC.EFFECTIVE, PROV: ACC.PROV, OVERWRITES: OVERWRITES,
            CONTRADICTIONS: CONTRADICTIONS.concat([Object.freeze({ CODE: 'POLICYWEAKENOVERFLOW', BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, PARENTVALUE: PREV.VALUE, ATTEMPTED: VAL })])
          };
        }
        if (KEY === 'growcap' && PREV.VALUE > 0 && (VAL === 0 || VAL > PREV.VALUE)) {
          return {
            EFFECTIVE: ACC.EFFECTIVE, PROV: ACC.PROV, OVERWRITES: OVERWRITES,
            CONTRADICTIONS: CONTRADICTIONS.concat([Object.freeze({ CODE: 'POLICYWEAKENGROWCAP', BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, PARENTVALUE: PREV.VALUE, ATTEMPTED: VAL })])
          };
        }
      }
      if (KIND === 'veto' && PREV.VALUE === true && VAL === false) {
        return {
          EFFECTIVE: ACC.EFFECTIVE, PROV: ACC.PROV, OVERWRITES: OVERWRITES,
          CONTRADICTIONS: CONTRADICTIONS.concat([Object.freeze({ CODE: 'POLICYWEAKENVETO', BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, PARENTVALUE: PREV.VALUE, ATTEMPTED: VAL })])
        };
      }
      OVERWRITES = OVERWRITES.concat([Object.freeze({ BOARD: BID, PARENTBOARD: PREV.BOARD, KIND: KIND, PARAM: KEY, OVERWRITTEN: PREV.VALUE, EFFECTIVE: VAL })]);
    }
    EFFKIND[KEY] = VAL;
    PROVKIND[KEY] = Object.freeze({ BOARD: BID, VALUE: VAL });
    var NEXTEFF = elementcopykeys(ACC.EFFECTIVE, Object.keys(ACC.EFFECTIVE), 0, {});
    NEXTEFF[KIND] = EFFKIND;
    var NEXTPROV = elementcopykeys(ACC.PROV, Object.keys(ACC.PROV), 0, {});
    NEXTPROV[KIND] = PROVKIND;
    return { EFFECTIVE: NEXTEFF, PROV: NEXTPROV, OVERWRITES: OVERWRITES, CONTRADICTIONS: CONTRADICTIONS };
  }, STATE);
}

function elementmergeplacementlist(OID, RULES, PLACEMAP, OVERWRITES, CONTRADICTIONS, INDEX) {
  if (INDEX >= RULES.length) return { PLACEMAP: PLACEMAP, OVERWRITES: OVERWRITES, CONTRADICTIONS: CONTRADICTIONS };
  var R = RULES[INDEX];
  if (!R || typeof R !== 'object' || !R.tag) {
    return elementmergeplacementlist(OID, RULES, PLACEMAP, OVERWRITES, CONTRADICTIONS, INDEX + 1);
  }
  var PR = Object.prototype.hasOwnProperty.call(PLACEMAP, R.tag) ? PLACEMAP[R.tag] : null;
  if (PR) {
    if (typeof PR.RULE.cap === 'number' && PR.RULE.cap > 0 && (R.cap === undefined || R.cap > PR.RULE.cap)) {
      return elementmergeplacementlist(OID, RULES, PLACEMAP, OVERWRITES, CONTRADICTIONS.concat([Object.freeze({ CODE: 'POLICYWEAKENPLACEMENTCAP', BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', TAG: R.tag, PARAM: 'cap', PARENTVALUE: PR.RULE.cap, ATTEMPTED: R.cap })]), INDEX + 1);
    }
    if (typeof PR.RULE.span === 'number' && (R.span === undefined || R.span > PR.RULE.span)) {
      return elementmergeplacementlist(OID, RULES, PLACEMAP, OVERWRITES, CONTRADICTIONS.concat([Object.freeze({ CODE: 'POLICYWEAKENPLACEMENTSPAN', BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', TAG: R.tag, PARAM: 'span', PARENTVALUE: PR.RULE.span, ATTEMPTED: R.span })]), INDEX + 1);
    }
    if (typeof PR.RULE.margin === 'number' && PR.RULE.margin > 0 && (R.margin === undefined || R.margin < PR.RULE.margin)) {
      return elementmergeplacementlist(OID, RULES, PLACEMAP, OVERWRITES, CONTRADICTIONS.concat([Object.freeze({ CODE: 'POLICYWEAKENPLACEMENTMARGIN', BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', TAG: R.tag, PARAM: 'margin', PARENTVALUE: PR.RULE.margin, ATTEMPTED: R.margin })]), INDEX + 1);
    }
    if (typeof PR.RULE.gap === 'number' && PR.RULE.gap > 0 && (R.gap === undefined || R.gap < PR.RULE.gap)) {
      return elementmergeplacementlist(OID, RULES, PLACEMAP, OVERWRITES, CONTRADICTIONS.concat([Object.freeze({ CODE: 'POLICYWEAKENPLACEMENTGAP', BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', TAG: R.tag, PARAM: 'gap', PARENTVALUE: PR.RULE.gap, ATTEMPTED: R.gap })]), INDEX + 1);
    }
    OVERWRITES = OVERWRITES.concat([Object.freeze({ BOARD: OID, PARENTBOARD: PR.BOARD, KIND: 'placement', PARAM: R.tag, OVERWRITTEN: PR.RULE, EFFECTIVE: R })]);
  }
  var MERGED = PR ? elementcopykeys(PR.RULE, Object.keys(PR.RULE), 0, {}) : {};
  MERGED = elementcopykeys(R, Object.keys(R), 0, MERGED);
  var NEXTMAP = elementcopykeys(PLACEMAP, Object.keys(PLACEMAP), 0, {});
  NEXTMAP[R.tag] = Object.freeze({ BOARD: OID, RULE: elementfreezevalue(MERGED) });
  return elementmergeplacementlist(OID, RULES, NEXTMAP, OVERWRITES, CONTRADICTIONS, INDEX + 1);
}

function elementextractrec(LIST, INDEX, STATE) {
  if (INDEX < 0) return STATE;
  var OID = String(LIST[INDEX]);
  var REC = ELEMENTSTATE.get(OID);
  var POL = (REC && REC.POLICY && typeof REC.POLICY === 'object') ? REC.POLICY : null;
  if (!POL) return elementextractrec(LIST, INDEX - 1, STATE);

  var NEXTSTATE = Object.keys(POL).reduce(function (ACC, KIND) {
    if (KIND === 'placement' && POL.placement && Array.isArray(POL.placement.rules)) {
      var PR = elementmergeplacementlist(OID, POL.placement.rules, ACC.PLACEMAP, ACC.OVERWRITES, ACC.CONTRADICTIONS, 0);
      return { EFFECTIVE: ACC.EFFECTIVE, PROV: ACC.PROV, PLACEMAP: PR.PLACEMAP, SOURCES: ACC.SOURCES, OVERWRITES: PR.OVERWRITES, CONTRADICTIONS: PR.CONTRADICTIONS };
    }
    if (KIND === 'overlap' || KIND === 'overflow' || KIND === 'growcap') {
      var BP = {};
      BP[KIND] = POL[KIND];
      var BR = elementmergepolicysection(OID, 'bounds', BP, ACC);
      return { EFFECTIVE: BR.EFFECTIVE, PROV: BR.PROV, PLACEMAP: ACC.PLACEMAP, SOURCES: ACC.SOURCES, OVERWRITES: BR.OVERWRITES, CONTRADICTIONS: BR.CONTRADICTIONS };
    }
    if (POL[KIND] && typeof POL[KIND] === 'object' && !Array.isArray(POL[KIND])) {
      var SR = elementmergepolicysection(OID, KIND, POL[KIND], ACC);
      return { EFFECTIVE: SR.EFFECTIVE, PROV: SR.PROV, PLACEMAP: ACC.PLACEMAP, SOURCES: ACC.SOURCES, OVERWRITES: SR.OVERWRITES, CONTRADICTIONS: SR.CONTRADICTIONS };
    }
    return ACC;
  }, {
    EFFECTIVE: STATE.EFFECTIVE,
    PROV: STATE.PROV,
    PLACEMAP: STATE.PLACEMAP,
    SOURCES: STATE.SOURCES.concat([OID]),
    OVERWRITES: STATE.OVERWRITES,
    CONTRADICTIONS: STATE.CONTRADICTIONS
  });
  return elementextractrec(LIST, INDEX - 1, NEXTSTATE);
}

function EXTRACTPOLICIES(ROUTE) {
  var LIST = Array.isArray(ROUTE) ? ROUTE : [];
  var INITIAL = {
    EFFECTIVE: {
      bounds: { growcap: 0, overflow: 'allow', overlap: 'allow' },
      placement: { rules: [] },
      arrange: { gap: 16 },
      fit: { reflowgap: 8, clampviewport: true, beside: 'adaptive', push: 'siblings', allowShrink: true },
      veto: { drawn: false, fixed: true, control: true },
      budget: { slack: 24, mingap: 12, mingain: 200, minfill: 5000, passes: 2 }
    },
    PROV: {},
    PLACEMAP: {},
    SOURCES: [],
    OVERWRITES: [],
    CONTRADICTIONS: []
  };
  var FINAL = elementextractrec(LIST, LIST.length - 1, INITIAL);
  var NEXTEFF = elementcopykeys(FINAL.EFFECTIVE, Object.keys(FINAL.EFFECTIVE), 0, {});
  NEXTEFF.placement = { rules: Object.keys(FINAL.PLACEMAP).map(function (T) { return FINAL.PLACEMAP[T].RULE; }) };
  var CONTRA = (NEXTEFF.budget && NEXTEFF.arrange && NEXTEFF.budget.mingap > NEXTEFF.arrange.gap)
    ? FINAL.CONTRADICTIONS.concat([Object.freeze({ CODE: 'POLICYGAPCONTRADICTION', BOARD: LIST[0] || null, KIND: 'budgetarrange', PARAM: 'mingap', MINGAP: NEXTEFF.budget.mingap, ARRANGEGAP: NEXTEFF.arrange.gap })])
    : FINAL.CONTRADICTIONS;

  return Object.freeze({
    ROUTE: Object.freeze(LIST.slice()),
    SOURCES: Object.freeze(FINAL.SOURCES),
    EFFECTIVE: elementfreezevalue(NEXTEFF),
    OVERWRITES: Object.freeze(FINAL.OVERWRITES),
    CONTRADICTIONS: Object.freeze(CONTRA)
  });
}

function elementwalkrec(OID, DEPTH, ROUTE, VISITOR, ACC) {
  var REC = ELEMENTSTATE.get(OID);
  if (!REC) return ACC;
  var NEXTROUTE = [OID].concat(ROUTE);
  var POL = EXTRACTPOLICIES(NEXTROUTE);
  if (typeof VISITOR === 'function') VISITOR(REC, DEPTH, NEXTROUTE, POL);
  var NODEVAL = Object.freeze({
    ID: REC.ID, TYPE: REC.TYPE, KIND: REC.KIND, DEPTH: DEPTH,
    ROUTE: Object.freeze(NEXTROUTE), MOVABLE: REC.MOVABLE,
    FIT: REC.FIT, FITAXIS: REC.FITAXIS,
    HASPOLICY: REC.POLICY !== null, CHILDREN: REC.CHILDREN
  });
  return REC.CHILDREN.reduce(function (CUR, CID) {
    return elementwalkrec(CID, DEPTH + 1, NEXTROUTE, VISITOR, CUR);
  }, ACC.concat([NODEVAL]));
}

function WALKFROMROOT(ROOTID, VISITOR) {
  return Object.freeze(elementwalkrec(String(ROOTID), 0, [], VISITOR, []));
}

function ELEMENTHANDLER_REGISTER(ENV, ARGS) {
  var RECORD = ELEMENTSTATE.register(ARGS);
  return {
    RESPONSE: Object.freeze({
      REGISTERED: true,
      ID: RECORD.ID, TYPE: RECORD.TYPE, KIND: RECORD.KIND, TAG: RECORD.TAG,
      MOVABLE: RECORD.MOVABLE, FIT: RECORD.FIT, FITAXIS: RECORD.FITAXIS,
      ORIGIN: RECORD.ORIGIN, GEOMETRY: RECORD.GEOMETRY,
      POLICY: RECORD.POLICY, CHILDREN: RECORD.CHILDREN
    })
  };
}

function ELEMENTHANDLER_ADOPT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var KIND = (ARGS.TYPE === 'CARD') ? 'card' : ((ARGS.TYPE === 'ELEMENT') ? 'element' : 'board');
  var RECORD = ELEMENTSTATE.register({
    ID: ID, KIND: KIND,
    TYPE: ELEMENTDETERMINETYPE({ TYPE: ARGS.TYPE, KIND: KIND, TAG: ARGS.TAG || 'div' }),
    TAG: ARGS.TAG || 'div',
    POLICY: ARGS.POLICY !== undefined ? ARGS.POLICY : undefined,
    META: { ADOPTED: true, LABEL: ARGS.LABEL || null }
  });
  return {
    RESPONSE: Object.freeze({ ID: RECORD.ID, TYPE: RECORD.TYPE, KIND: RECORD.KIND, MOVABLE: RECORD.MOVABLE, FIT: RECORD.FIT, ADOPTED: true })
  };
}

function ELEMENTHANDLER_ATTACH(ENV, ARGS) {
  var TARGETID = String(ARGS.TARGET);
  var CHILDIDS = (Array.isArray(ARGS.CHILDREN) ? ARGS.CHILDREN : []).map(function (C) {
    var CID = (C && typeof C === 'object') ? String(C.ID || '') : String(C);
    if (CID.length > 0 && !ELEMENTSTATE.get(CID) && C && typeof C === 'object') {
      ELEMENTSTATE.register({
        ID: CID, KIND: C.KIND, TYPE: C.TYPE, TAG: C.TAG || 'div',
        REF: C.REF || null, FIT: C.FIT, FITAXIS: C.FITAXIS || C.AXIS,
        MOVABLE: C.MOVABLE, POLICY: C.POLICY, ORIGIN: C.ORIGIN, GEOMETRY: C.GEOMETRY
      });
    }
    return CID;
  }).filter(function (CID) { return CID.length > 0; });
  var RESULT = ELEMENTSTATE.attach(TARGETID, CHILDIDS);
  return { RESPONSE: RESULT };
}

function ELEMENTHANDLER_DETACH(ENV, ARGS) {
  return { RESPONSE: ELEMENTSTATE.detach(String(ARGS.ID)) };
}

function ELEMENTHANDLER_ASK(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID);
  if (!REC) return { RESPONSE: Object.freeze({ FOUND: false, ID: ID }) };
  return {
    RESPONSE: Object.freeze({
      FOUND: true,
      ID: REC.ID, TYPE: REC.TYPE, KIND: REC.KIND, TAG: REC.TAG,
      MOVABLE: REC.MOVABLE, FIT: REC.FIT, FITAXIS: REC.FITAXIS,
      ORIGIN: REC.ORIGIN, GEOMETRY: REC.GEOMETRY,
      POLICY: REC.POLICY, CHILDREN: REC.CHILDREN,
      ROUTE: BUILDROUTE(ID), BOARDID: ELEMENTSTATE.ownerBoardOf(ID), META: REC.META
    })
  };
}

function ELEMENTHANDLER_CHILDREN(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID);
  if (!REC) return { RESPONSE: Object.freeze({ ERROR: 'unknown element: ' + ID, CODE: 'ELEMENTUNKNOWN' }) };
  var SUBBOARDS = REC.CHILDREN.filter(function (CID) {
    var C = ELEMENTSTATE.get(CID);
    return C && C.TYPE === ELEMENTTYPES.BOARD;
  });
  return { RESPONSE: Object.freeze({ ID: REC.ID, TYPE: REC.TYPE, CHILDREN: REC.CHILDREN, SUBBOARDS: Object.freeze(SUBBOARDS) }) };
}

function ELEMENTHANDLER_LIST(ENV, ARGS) {
  var FILTER = (typeof ARGS.TYPE === 'string' && ARGS.TYPE.length > 0) ? ARGS.TYPE.toUpperCase() : null;
  var BOARD = (typeof ARGS.BOARD === 'string' && ARGS.BOARD.length > 0) ? ARGS.BOARD : null;
  var ITEMS = ELEMENTSTATE.list(FILTER, BOARD);
  return { RESPONSE: Object.freeze({ ELEMENTS: Object.freeze(ITEMS), COUNT: ITEMS.length, ROOTS: Object.freeze(ELEMENTSTATE.rootBoards()) }) };
}

function ELEMENTHANDLER_ROUTE(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ROUTE = BUILDROUTE(ID);
  return { RESPONSE: Object.freeze({ ID: ID, ROUTE: ROUTE, POLICIES: EXTRACTPOLICIES(ROUTE) }) };
}

function ELEMENTHANDLER_SETPOLICY(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID);
  if (!REC) return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown element: ' + ID, CODE: 'ELEMENTUNKNOWN' }) };
  var PRIORPOL = REC.POLICY;
  ELEMENTSTATE.setProps(ID, { POLICY: ARGS.POLICY });
  var ROUTE = BUILDROUTE(ID);
  var COMPILED = EXTRACTPOLICIES(ROUTE);
  if (COMPILED.CONTRADICTIONS.length > 0) {
    ELEMENTSTATE.setProps(ID, { POLICY: PRIORPOL });
    return {
      RESPONSE: Object.freeze({
        APPLIED: false, ID: ID, ROUTE: ROUTE,
        CONTRADICTIONS: COMPILED.CONTRADICTIONS, OVERWRITES: COMPILED.OVERWRITES,
        ERROR: 'policy contradictions detected on "' + ID + '"', CODE: 'POLICYCONTRADICTION'
      })
    };
  }
  return {
    RESPONSE: Object.freeze({
      APPLIED: true, ID: ID, ROUTE: ROUTE,
      OVERWRITES: COMPILED.OVERWRITES, CONTRADICTIONS: Object.freeze([]), EFFECTIVE: COMPILED.EFFECTIVE
    })
  };
}

function ELEMENTHANDLER_SETFIT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID);
  if (!REC) return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown element: ' + ID, CODE: 'ELEMENTUNKNOWN' }) };
  var UPDATED = ELEMENTSTATE.setProps(ID, { FIT: ARGS.FIT, FITAXIS: ARGS.AXIS });
  return { RESPONSE: Object.freeze({ APPLIED: true, ID: ID, FIT: UPDATED.FIT, FITAXIS: UPDATED.FITAXIS }) };
}

function ELEMENTHANDLER_SETMOVABLE(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID);
  if (!REC) return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown element: ' + ID, CODE: 'ELEMENTUNKNOWN' }) };
  var UPDATED = ELEMENTSTATE.setProps(ID, { MOVABLE: ARGS.MOVABLE === true });
  return { RESPONSE: Object.freeze({ APPLIED: true, ID: ID, MOVABLE: UPDATED.MOVABLE }) };
}

function ELEMENTHANDLER_SETGEOMETRY(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var REC = ELEMENTSTATE.get(ID);
  if (!REC) return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown element: ' + ID, CODE: 'ELEMENTUNKNOWN' }) };
  var UPDATED = ELEMENTSTATE.setProps(ID, { ORIGIN: ARGS.ORIGIN, GEOMETRY: ARGS.GEOMETRY });
  return { RESPONSE: Object.freeze({ APPLIED: true, ID: ID, ORIGIN: UPDATED.ORIGIN, GEOMETRY: UPDATED.GEOMETRY }) };
}

function ELEMENTHANDLER_WALK(ENV, ARGS) {
  var ROOTS = ELEMENTSTATE.rootBoards();
  var ROOTID = String(ARGS.ROOT || ROOTS[0] || 'workbench');
  var NODES = WALKFROMROOT(ROOTID, null);
  return { RESPONSE: Object.freeze({ ROOT: ROOTID, NODES: NODES, COUNT: NODES.length }) };
}

function ELEMENTRESOLVEROUTE(RULE, PAYLOAD) {
  if (RULE.ROUTE === 'policy') {
    var KIND = (PAYLOAD && (PAYLOAD.KIND || PAYLOAD.kind)) === 'style' ? 'style' : 'layout';
    var MODE = (PAYLOAD && (PAYLOAD.MODE || PAYLOAD.mode)) || 'install';
    if (KIND === 'style') {
      return Object.freeze({
        ACTOR: 'STYLERACTOR',
        MSGTYPE: MODE === 'drop' ? 'STYLEDROPRULES' : (MODE === 'query' ? 'STYLERULESQUERY' : 'STYLESETRULES')
      });
    }
    return Object.freeze({
      ACTOR: 'LAYOUTACTOR',
      MSGTYPE: MODE === 'drop' ? 'LAYOUTDROPRULES' : (MODE === 'query' ? 'LAYOUTRULESQUERY' : 'LAYOUTSETRULES')
    });
  }
  if (RULE.ROUTE === 'asciilayout') return Object.freeze({ ACTOR: 'LAYOUTACTOR', MSGTYPE: 'BOARDLAYOUT' });
  return Object.freeze({ ACTOR: RULE.ACTOR, MSGTYPE: RULE.MSGTYPE });
}

function ELEMENTHANDLER_DISPATCH(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var CMD = String(ARGS.COMMAND || '').toLowerCase();
  var RULE = Object.prototype.hasOwnProperty.call(ELEMENTCOMMANDRULES, CMD) ? ELEMENTCOMMANDRULES[CMD] : null;
  if (!RULE) {
    return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown element command: ' + CMD, CODE: 'ELEMENTCOMMANDUNKNOWN' }) };
  }
  var REC = ELEMENTSTATE.get(ID);
  if (!REC) {
    return { RESPONSE: Object.freeze({ APPLIED: false, ERROR: 'unknown element: ' + ID, CODE: 'ELEMENTUNKNOWN', COMMAND: CMD }) };
  }
  if (RULE.TYPES.indexOf(REC.TYPE) === -1) {
    return {
      RESPONSE: Object.freeze({
        APPLIED: false,
        ERROR: 'command "' + CMD + '" requires ' + RULE.TYPES.join(' or ') + ', got ' + REC.TYPE + ' ("' + ID + '")',
        CODE: 'ELEMENTTYPEMISMATCH', ID: ID, ELEMENTTYPE: REC.TYPE, EXPECTED: RULE.TYPES, COMMAND: CMD
      })
    };
  }
  var ROUTEPATH = BUILDROUTE(ID);
  var BOARDID = ROUTEPATH.length > 1 ? ELEMENTSTATE.ownerBoardOf(ID) : null;
  if (RULE.ALLOWROOT === false && REC.TYPE === ELEMENTTYPES.BOARD && BOARDID === null) {
    return {
      RESPONSE: Object.freeze({
        APPLIED: false, REFUSED: true,
        ERROR: 'command "' + CMD + '" cannot move or resize root board "' + ID + '"',
        CODE: 'ELEMENTROOTBOARD', ID: ID, COMMAND: CMD
      })
    };
  }
  if (RULE.REQUIRESMOVABLE === true && REC.MOVABLE === false) {
    return {
      RESPONSE: Object.freeze({
        APPLIED: false, REFUSED: true,
        ERROR: 'object "' + ID + '" is not movable',
        CODE: 'ELEMENTNOTMOVABLE', ID: ID, COMMAND: CMD
      })
    };
  }

  var PAYLOAD = (ARGS.PAYLOAD && typeof ARGS.PAYLOAD === 'object') ? ARGS.PAYLOAD : {};
  var TARGETROUTE = ELEMENTRESOLVEROUTE(RULE, PAYLOAD);
  if (typeof ACTORTYPEBOUND === 'function' && ACTORTYPEBOUND(TARGETROUTE.ACTOR, TARGETROUTE.MSGTYPE) !== true) {
    return {
      RESPONSE: Object.freeze({
        APPLIED: false,
        ERROR: 'target handler not bound: ' + TARGETROUTE.ACTOR + '.' + TARGETROUTE.MSGTYPE,
        CODE: 'ELEMENTROUTEUNBOUND', ACTOR: TARGETROUTE.ACTOR, MSGTYPE: TARGETROUTE.MSGTYPE
      })
    };
  }

  var POLINFO = null;
  if (CMD === 'setposition' || CMD === 'move' || CMD === 'resize' || CMD === 'fit' || CMD === 'fitmonitor') {
    POLINFO = EXTRACTPOLICIES(ROUTEPATH);
    if (POLINFO.CONTRADICTIONS.length > 0) {
      return {
        RESPONSE: Object.freeze({
          APPLIED: false, REFUSED: true,
          ERROR: 'policy contradiction along route for "' + ID + '"',
          CODE: 'POLICYCONTRADICTION', ROUTE: ROUTEPATH, CONTRADICTIONS: POLINFO.CONTRADICTIONS
        })
      };
    }
  }

  var OUTBOUND = {};
  if (RULE.ROUTE === 'policy') {
    var PMODE = (PAYLOAD.MODE || PAYLOAD.mode) || 'install';
    OUTBOUND.TARGET = String(PAYLOAD.TARGET || PAYLOAD.target || ID);
    if (PMODE === 'install' && PAYLOAD.RULES !== undefined) OUTBOUND.RULES = PAYLOAD.RULES;
  } else {
    OUTBOUND = elementcopykeys(PAYLOAD, Object.keys(PAYLOAD), 0, {});
    if (OUTBOUND.ID === undefined && OUTBOUND.TARGET === undefined) OUTBOUND.ID = ID;
  }

  if (TARGETROUTE.ACTOR === 'OBJECTACTOR') {
    if (OUTBOUND.ID === undefined && OUTBOUND.TARGET === undefined) OUTBOUND.ID = ID;
    if (OUTBOUND.ROUTE === undefined) OUTBOUND.ROUTE = ROUTEPATH;
    if (POLINFO && OUTBOUND.POLICIES === undefined) OUTBOUND.POLICIES = POLINFO.EFFECTIVE;
    if (CMD === 'fitmonitor' && OUTBOUND.ORDER === undefined && OUTBOUND.MODE !== undefined) OUTBOUND.ORDER = OUTBOUND.MODE;
    if (CMD === 'fit' && OUTBOUND.MODE === undefined && OUTBOUND.ORDER !== undefined) OUTBOUND.MODE = OUTBOUND.ORDER;
  }

  var RESPONSETYPE = (TARGETROUTE.MSGTYPE === 'LAYOUTSETRULES' || TARGETROUTE.MSGTYPE === 'LAYOUTDROPRULES' || TARGETROUTE.MSGTYPE === 'LAYOUTRULESQUERY' ||
    TARGETROUTE.MSGTYPE === 'STYLESETRULES' || TARGETROUTE.MSGTYPE === 'STYLEDROPRULES' || TARGETROUTE.MSGTYPE === 'STYLERULESQUERY')
    ? 'RESPONSE'
    : 'DOMRESULT';

  var TIMEOUT = (typeof mailboxresolve === 'function') ? mailboxresolve('mailboxwaittimeout') : 25000;
  return sendandawait(TARGETROUTE.ACTOR, TARGETROUTE.MSGTYPE, OUTBOUND, TIMEOUT, RESPONSETYPE, {
    ORIGIN: 'ELEMENTACTOR', ID: ID, ELEMENTTYPE: REC.TYPE, BOARDID: BOARDID, ROUTE: ROUTEPATH, CMD: CMD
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
var ELEMENTSETGEOMETRYTYPE;
var ELEMENTWALKTYPE;
var ELEMENTBEHAVIOR;

function STARTELEMENTACTOR(OPTIONS) {
  if (OPTIONS !== undefined) {
    var LVL = (typeof verbositylevel === 'function') ? verbositylevel(OPTIONS) : undefined;
    if (LVL !== undefined && typeof SETWORLDMAPVERBOSITY === 'function') SETWORLDMAPVERBOSITY(LVL);
  }
  return Object.freeze({
    GETSTATE: function () { return ELEMENTSTATE.list(null, null); },
    DISPATCH: function (MESSAGE) { return DISPATCHTOACTOR('ELEMENTACTOR', ELEMENTBEHAVIOR, MESSAGE); }
  });
}

function elementactorregister() {
  ELEMENTREGISTERTYPE = messagetype('ELEMENTREGISTER', {
    ID: stringtype(), KIND: optionaltype(stringtype()), TYPE: optionaltype(stringtype()),
    TAG: optionaltype(stringtype()), MOVABLE: optionaltype(booleantype()),
    POLICY: optionaltype(objecttype()), FIT: optionaltype(stringtype()),
    FITAXIS: optionaltype(stringtype()), AXIS: optionaltype(stringtype()),
    ORIGIN: optionaltype(objecttype()), GEOMETRY: optionaltype(objecttype()),
    CHILDREN: optionaltype(arraytype()), REF: optionaltype(anytype()), META: optionaltype(objecttype())
  });
  ELEMENTADOPTTYPE = messagetype('ELEMENTADOPT', {
    ID: stringtype(), LABEL: optionaltype(stringtype()), TYPE: optionaltype(stringtype()),
    TAG: optionaltype(stringtype()), POLICY: optionaltype(objecttype())
  });
  ELEMENTATTACHTYPE = messagetype('ELEMENTATTACH', { TARGET: stringtype(), CHILDREN: arraytype() });
  ELEMENTDETACHTYPE = messagetype('ELEMENTDETACH', { ID: stringtype() });
  ELEMENTASKTYPE = messagetype('ELEMENTASK', { ID: stringtype() });
  ELEMENTCHILDRENTYPE = messagetype('ELEMENTCHILDREN', { ID: stringtype() });
  ELEMENTLISTTYPE = messagetype('ELEMENTLIST', { TYPE: optionaltype(stringtype()), BOARD: optionaltype(stringtype()) });
  ELEMENTDISPATCHTYPE = messagetype('ELEMENTDISPATCH', {
    ID: stringtype(), COMMAND: stringtype(), PAYLOAD: optionaltype(objecttype()), SENDER: optionaltype(stringtype())
  });
  ELEMENTROUTETYPE = messagetype('ELEMENTROUTE', { ID: stringtype() });
  ELEMENTSETPOLICYTYPE = messagetype('ELEMENTSETPOLICY', { ID: stringtype(), POLICY: optionaltype(objecttype()) });
  ELEMENTSETFITTYPE = messagetype('ELEMENTSETFIT', { ID: stringtype(), FIT: stringtype(), AXIS: optionaltype(stringtype()) });
  ELEMENTSETMOVABLETYPE = messagetype('ELEMENTSETMOVABLE', { ID: stringtype(), MOVABLE: booleantype() });
  ELEMENTSETGEOMETRYTYPE = messagetype('ELEMENTSETGEOMETRY', {
    ID: stringtype(),
    ORIGIN: optionaltype(objecttype()),
    GEOMETRY: optionaltype(objecttype())
  });
  ELEMENTWALKTYPE = messagetype('ELEMENTWALK', { ROOT: optionaltype(stringtype()) });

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
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTSETGEOMETRYTYPE, ELEMENTHANDLER_SETGEOMETRY);
  REGISTERACTORMESSAGE('ELEMENTACTOR', ELEMENTWALKTYPE, ELEMENTHANDLER_WALK);

  ELEMENTBEHAVIOR = makebehaviour('ELEMENTACTOR');
  REGISTERDISPATCH('ELEMENTACTOR', ELEMENTBEHAVIOR);
  REGISTERACTORSTATE('ELEMENTACTOR', {});
}
