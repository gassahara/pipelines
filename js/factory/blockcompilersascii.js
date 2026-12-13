function ASCIIRESOLVESUBJECT(PROPS, ENV, SIG) {
  if (!PROPS || typeof PROPS !== 'object') {
    return { FORM: 'absent', SUBJECT: null, ERROR: 'subject absent: declare one of objects: or id:' };
  }
  var HASOBJECTS = PROPS.objects !== undefined && PROPS.objects !== null;
  var HASID = PROPS.id !== undefined && PROPS.id !== null;
  if (HASOBJECTS && HASID) {
    return { FORM: 'over', SUBJECT: null, ERROR: 'subject over-specified: exactly one of objects: or id:' };
  }
  if (HASOBJECTS) {
    var LIST = CONTAINERRESOLVEPROPERTY(PROPS.objects, ENV, SIG);
    if (!Array.isArray(LIST)) return { FORM: 'listed', SUBJECT: null, ERROR: 'objects must resolve to an array' };
    return { FORM: 'listed', SUBJECT: LIST, ERROR: null };
  }
  if (HASID) {
    var IDVALUE = CONTAINERRESOLVEPROPERTY(PROPS.id, ENV, SIG);
    if (typeof IDVALUE !== 'string' || IDVALUE.length === 0) {
      return { FORM: 'element', SUBJECT: null, ERROR: 'id must resolve to a non-empty string' };
    }
    return { FORM: 'element', SUBJECT: IDVALUE, ERROR: null };
  }
  return { FORM: 'absent', SUBJECT: null, ERROR: 'subject absent: declare one of objects: or id:' };
}

function ASCIISEND(TYPE, PAYLOAD) {
  var RNAMES = RENDERACTORNAMES();
  return sendandawait('RENDERACTOR', RNAMES[TYPE], PAYLOAD,
    mailboxresolve('mailboxwaittimeout'), RNAMES.DOMRESULT)
    .then(function (RESPONSE) {
      if (RESPONSE && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined) {
        var FAILED = new Error('[ASCII] ' + TYPE + ' failed: ' + String(RESPONSE.ERROR));
        FAILED.diagnostic = { KIND: 'ascii-renderactor-failed', TYPE: TYPE, RESPONSE: RESPONSE };
        throw FAILED;
      }
      return RESPONSE;
    });
}

function ASCIICENSUSOF(SUBJECT) {
  var PAYLOAD = { SIBLINGS: false, ANCESTORS: 0, CHILDREN: true };
  if (SUBJECT.FORM === 'element') PAYLOAD.ID = SUBJECT.SUBJECT;
  else PAYLOAD.VALUE = { OBJECTS: true };
  return ASCIISEND('ELEMENTCENSUS', PAYLOAD);
}

function ASCIIOBJECTS(CENSUS, SUBJECT) {
  if (SUBJECT.FORM === 'listed') return SUBJECT.SUBJECT;
  var OUT = [];
  ((CENSUS && CENSUS.CHILDREN) || []).forEach(function (ENTRY) {
    if (!ENTRY || !ENTRY.RECORD) return;
    OUT.push(ENTRY.RECORD);
  });
  return OUT;
}

function ASCIILAYERS(OBJECTS) {
  var MAP = {};
  (Array.isArray(OBJECTS) ? OBJECTS : []).forEach(function (OBJECT) {
    if (!OBJECT || typeof OBJECT !== 'object') return;
    var ID = (OBJECT.ID !== undefined) ? OBJECT.ID : OBJECT.id;
    if (ID === undefined || ID === null) return;
    if (OBJECT.LAYER === undefined || OBJECT.LAYER === null) return;
    if (typeof OBJECT.LAYER !== 'number' || isFinite(OBJECT.LAYER) === false) return;
    MAP[String(ID)] = OBJECT.LAYER;
  });
  return MAP;
}

function ASCIILAID(RELATIONS, LAYERS) {
  if (!RELATIONS || !Array.isArray(RELATIONS.EDGES)) return RELATIONS;
  var OUT = {};
  Object.keys(RELATIONS).forEach(function (KEY) { OUT[KEY] = RELATIONS[KEY]; });
  OUT.EDGES = RELATIONS.EDGES.map(function (EDGE) {
    var COPY = {};
    Object.keys(EDGE).forEach(function (KEY) { COPY[KEY] = EDGE[KEY]; });
    if (Object.prototype.hasOwnProperty.call(LAYERS, EDGE.ID)) COPY.LAYER = LAYERS[EDGE.ID];
    return COPY;
  });
  return OUT;
}

function ASCIIBIND(PLAN, OBJECTS, RELATIONS, CENSUS) {
  var TERMINATION = 'EMPTY';
  if (PLAN.PLACED > 0) {
    TERMINATION = (PLAN.PLACED === PLAN.WANTED && PLAN.MISSING.length === 0 && PLAN.DUPLICATES.length === 0)
      ? 'PLACED' : 'PARTIAL';
  }
  return {
    asciifield: {
      placed: PLAN.PLACED,
      wanted: PLAN.WANTED,
      missing: PLAN.MISSING,
      duplicates: PLAN.DUPLICATES,
      unlabelled: PLAN.UNLABELLED,
      containers: PLAN.CONTAINERS.length,
      emptyboxes: PLAN.EMPTYBOXES.length,
      frame: PLAN.FRAME,
      gridwidth: PLAN.GRIDWIDTH,
      gridheight: PLAN.GRIDHEIGHT,
      termination: TERMINATION
    },
    asciiobjects: OBJECTS,
    asciitokens: PLAN.TOKENS,
    asciicontainers: PLAN.CONTAINERS,
    asciirelations: RELATIONS,
    asciimeasured: (CENSUS && CENSUS.MEASURED === true)
  };
}

function compileasciilayoutblock(MERGED, ID, SIG, INHERITEDPROPERTIES) {
  if (INHERITEDPROPERTIES === undefined) INHERITEDPROPERTIES = {};
  var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
  var innerfn = function (env) {
    var subject = ASCIIRESOLVESUBJECT(PROPS, env, SIG);
    if (subject.ERROR !== null) {
      var subjecterror = new Error('[ASCII] ' + subject.ERROR);
      subjecterror.diagnostic = { KIND: 'ascii-subject', BLOCKID: ID, FORM: subject.FORM };
      throw subjecterror;
    }
    var design = CONTAINERRESOLVEPROPERTY(PROPS.design === undefined ? '' : PROPS.design, env, SIG);
    if (typeof design !== 'string' || design.length === 0) {
      var designerror = new Error('[ASCII] design absent for block "' + ID + '"');
      designerror.diagnostic = { KIND: 'ascii-design-absent', BLOCKID: ID };
      throw designerror;
    }
    var givenbounds = CONTAINERRESOLVEPROPERTY(PROPS.bounds === undefined ? null : PROPS.bounds, env, SIG);
    var givenrules = CONTAINERRESOLVEPROPERTY(PROPS.cells === undefined ? null : PROPS.cells, env, SIG);
    var givenrelrules = CONTAINERRESOLVEPROPERTY(PROPS.relations === undefined ? null : PROPS.relations, env, SIG);
    return ASCIICENSUSOF(subject).then(function (CENSUS) {
      var objects = ASCIIOBJECTS(CENSUS, subject);
      var ids = asciiids(objects);
      var plan = asciiplan(design, ids, givenbounds, givenrules);
      var placed = asciiplace(objects, plan);
      var relations = relrelate(plan, givenrelrules);
      var layered = ASCIILAID(relations, ASCIILAYERS(objects));
      return wrapblockresult(ASCIIBIND(plan, placed, layered, CENSUS), SIG);
    });
  };
  return wrapcompiledfn(innerfn, 'asciilayout', ID);
}

registerblockcompilerextension('blocktypes', 'asciilayout', 'asciilayout');
registerblockcompilerextension('compilers', 'asciilayout', compileasciilayoutblock);
