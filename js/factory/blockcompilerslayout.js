var LAYOUTMAXPASSES = 32;

function LAYOUTRESOLVESUBJECT(PROPS, ENV, SIG) {
  if (!PROPS || typeof PROPS !== 'object') {
    return { FORM: 'absent', SUBJECT: null, ERROR: 'subject absent: declare one of id: or value:' };
  }
  var HASVALUE = PROPS.value !== undefined && PROPS.value !== null;
  var HASID = PROPS.id !== undefined && PROPS.id !== null;
  if (HASVALUE && HASID) {
    return { FORM: 'over', SUBJECT: null, ERROR: 'subject over-specified: exactly one of id: or value:' };
  }
  if (HASVALUE) {
    var RESOLVED = CONTAINERRESOLVEPROPERTY(PROPS.value, ENV, SIG);
    if (RESOLVED === null || typeof RESOLVED !== 'object' || Array.isArray(RESOLVED)) {
      return { FORM: 'valued', SUBJECT: null, ERROR: 'value must resolve to an object' };
    }
    return { FORM: 'valued', SUBJECT: RESOLVED, ERROR: null };
  }
  if (HASID) {
    var IDVALUE = CONTAINERRESOLVEPROPERTY(PROPS.id, ENV, SIG);
    if (typeof IDVALUE !== 'string' || IDVALUE.length === 0) {
      return { FORM: 'element', SUBJECT: null, ERROR: 'id must resolve to a non-empty string' };
    }
    return { FORM: 'element', SUBJECT: IDVALUE, ERROR: null };
  }
  return { FORM: 'absent', SUBJECT: null, ERROR: 'subject absent: declare one of id: or value:' };
}

function LAYOUTRULEIDS(RULES) {
  var IDS = [];
  function add(VALUE) {
    if (typeof VALUE !== 'string' || VALUE.length === 0) return;
    if (IDS.indexOf(VALUE) !== -1) return;
    IDS.push(VALUE);
  }
  var OTHERS = (RULES && Array.isArray(RULES.others)) ? RULES.others : [];
  OTHERS.forEach(function (ENTRY) { add(ENTRY); });
  if (RULES && typeof RULES.bounds === 'string') add(RULES.bounds);
  var OBLIGATIONS = (RULES && Array.isArray(RULES.obligations)) ? RULES.obligations : [];
  OBLIGATIONS.forEach(function (OBLIGATION) {
    if (OBLIGATION && typeof OBLIGATION === 'object') add(OBLIGATION.target);
  });
  return IDS;
}

function LAYOUTSEND(TYPE, PAYLOAD) {
  var RNAMES = RENDERACTORNAMES();
  return sendandawait('RENDERACTOR', RNAMES[TYPE], PAYLOAD,
    mailboxresolve('mailboxwaittimeout'), RNAMES.DOMRESULT)
    .then(function (RESPONSE) {
      if (RESPONSE && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined) {
        var FAILED = new Error('[LAYOUT] ' + TYPE + ' failed: ' + String(RESPONSE.ERROR));
        FAILED.diagnostic = {
          KIND: 'layout-renderactor-failed',
          TYPE: TYPE,
          RESPONSE: RESPONSE,
          DIAGNOSTIC: (RESPONSE.DIAGNOSTIC === undefined ? null : RESPONSE.DIAGNOSTIC)
        };
        throw FAILED;
      }
      return RESPONSE;
    });
}

function LAYOUTCENSUSOF(SUBJECT, RULES) {
  var PAYLOAD = { IDS: LAYOUTRULEIDS(RULES), ANCESTORS: 3, SIBLINGS: true };
  if (SUBJECT.FORM === 'element') PAYLOAD.ID = SUBJECT.SUBJECT;
  else PAYLOAD.VALUE = SUBJECT.SUBJECT;
  return LAYOUTSEND('ELEMENTCENSUS', PAYLOAD);
}

function LAYOUTBIND(RESPONSE, CENSUS) {
  var REPLY = (RESPONSE && typeof RESPONSE === 'object') ? RESPONSE : {};
  var CEN = (CENSUS && typeof CENSUS === 'object') ? CENSUS : {};
  return {
    rectifiedid: (REPLY.RECTIFIEDID === undefined ? null : REPLY.RECTIFIEDID),
    rectifiedobject: (REPLY.OBJECT === undefined ? null : REPLY.OBJECT),
    rectifiedcontext: (CEN.CONTEXT === undefined ? [] : CEN.CONTEXT),
    rectifiedrelations: (CEN.RELATIONS === undefined ? [] : CEN.RELATIONS),
    rectifiedreport: {
      conforms: REPLY.CONFORMING === true,
      passes: (REPLY.PASS === undefined ? 0 : REPLY.PASS),
      applied: (REPLY.APPLIED === undefined ? 0 : REPLY.APPLIED),
      violations: (REPLY.VIOLATIONS === undefined ? [] : REPLY.VIOLATIONS),
      termination: null
    }
  };
}

function LAYOUTSTEP(SUBJECT, RULES, CENSUS, STATE) {
  if (STATE.PASS >= LAYOUTMAXPASSES) {
    var EXHAUSTED = LAYOUTBIND(STATE.RESPONSE, CENSUS);
    EXHAUSTED.rectifiedreport.passes = STATE.PASS;
    EXHAUSTED.rectifiedreport.termination = 'EXHAUSTED';
    return Promise.resolve(EXHAUSTED);
  }
  var PAYLOAD = { RULES: RULES, CENSUS: CENSUS, PASS: STATE.PASS };
  if (SUBJECT.FORM === 'valued') PAYLOAD.VALUE = SUBJECT.SUBJECT;
  return LAYOUTSEND('LAYOUTRECTIFY', PAYLOAD).then(function (RESPONSE) {
    var BOUND = LAYOUTBIND(RESPONSE, CENSUS);
    if (BOUND.rectifiedreport.conforms === true) {
      BOUND.rectifiedreport.passes = STATE.PASS;
      BOUND.rectifiedreport.termination = 'CONVERGED';
      return BOUND;
    }
    if (BOUND.rectifiedreport.applied === 0) {
      BOUND.rectifiedreport.passes = STATE.PASS;
      BOUND.rectifiedreport.termination = 'STALLED';
      return BOUND;
    }
    return LAYOUTSTEP({ FORM: 'valued', SUBJECT: BOUND.rectifiedobject, ERROR: null }, RULES, CENSUS,
      { PASS: STATE.PASS + 1, RESPONSE: RESPONSE });
  });
}

function compilelayoutrectifyblock(MERGED, ID, SIG, INHERITEDPROPERTIES) {
  if (INHERITEDPROPERTIES === undefined) INHERITEDPROPERTIES = {};
  var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
  var innerfn = function (env) {
    var subject = LAYOUTRESOLVESUBJECT(PROPS, env, SIG);
    if (subject.ERROR !== null) {
      var subjecterror = new Error('[LAYOUT] ' + subject.ERROR);
      subjecterror.diagnostic = { KIND: 'layout-subject', BLOCKID: ID, FORM: subject.FORM };
      throw subjecterror;
    }
    var rules = CONTAINERRESOLVEPROPERTY(PROPS.rules === undefined ? {} : PROPS.rules, env, SIG);
    return LAYOUTCENSUSOF(subject, rules).then(function (CENSUS) {
      if (!CENSUS || !CENSUS.CONTENT) {
        var censuserror = new Error('[LAYOUT] census returned no CONTENT for block "' + ID + '"');
        censuserror.diagnostic = { KIND: 'layout-census-empty', BLOCKID: ID, CENSUS: CENSUS };
        throw censuserror;
      }
      return LAYOUTSTEP(subject, rules, CENSUS, { PASS: 0, RESPONSE: null });
    }).then(function (RESULT) {
      return wrapblockresult(RESULT, SIG);
    });
  };
  return wrapcompiledfn(innerfn, 'layoutrectify', ID);
}

registerblockcompilerextension('blocktypes', 'layoutrectify', 'layoutrectify');
registerblockcompilerextension('compilers', 'layoutrectify', compilelayoutrectifyblock);
