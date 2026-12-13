var LEGIBILITYMAXPASSES = 8;

function LEGIBILITYRESOLVESUBJECT(PROPS, ENV, SIG) {
  if (!PROPS || typeof PROPS !== 'object') {
    return { FORM: 'absent', SUBJECT: null, ERROR: 'subject absent: declare fn:, value: or id:' };
  }
  var present = 0;
  var hasfn = typeof PROPS.fn === 'function';
  var hasvalue = PROPS.value !== undefined && PROPS.value !== null;
  var hasid = PROPS.id !== undefined && PROPS.id !== null;
  if (hasfn) present = present + 1;
  if (hasvalue) present = present + 1;
  if (hasid) present = present + 1;
  if (present === 0) {
    return { FORM: 'absent', SUBJECT: null, ERROR: 'subject absent: declare fn:, value: or id:' };
  }
  if (present > 1) {
    return { FORM: 'over', SUBJECT: null, ERROR: 'subject over-specified: exactly one of fn:, value: or id:' };
  }
  if (hasfn) {
    return { FORM: 'declared', SUBJECT: PROPS.fn, ERROR: null };
  }
  if (hasvalue) {
    var resolved = CONTAINERRESOLVEPROPERTY(PROPS.value, ENV, SIG);
    if (resolved === null || typeof resolved !== 'object' || Array.isArray(resolved)) {
      return { FORM: 'valued', SUBJECT: null, ERROR: 'value must resolve to an object' };
    }
    return { FORM: 'valued', SUBJECT: resolved, ERROR: null };
  }
  var idvalue = CONTAINERRESOLVEPROPERTY(PROPS.id, ENV, SIG);
  if (typeof idvalue !== 'string' || idvalue.length === 0) {
    return { FORM: 'element', SUBJECT: null, ERROR: 'id must resolve to a non-empty string' };
  }
  return { FORM: 'element', SUBJECT: idvalue, ERROR: null };
}

function LEGIBILITYAUDITBIND(RESPONSE) {
  var reply = (RESPONSE && typeof RESPONSE === 'object') ? RESPONSE : {};
  var audit = reply.AUDIT;
  if (!audit || typeof audit !== 'object') {
    audit = {
      conforms: false, pass: 0, applied: 0,
      violations: [], blockers: [], families: [],
      profile: null, version: null
    };
  }
  return {
    auditid: (reply.AUDITID === undefined ? null : reply.AUDITID),
    auditobject: (reply.OBJECT === undefined ? null : reply.OBJECT),
    auditreport: {
      conforms: audit.conforms === true,
      converged: false,
      stalled: false,
      scope: (audit.scope === undefined ? null : audit.scope),
      passes: audit.pass === undefined ? 0 : audit.pass,
      applied: audit.applied === undefined ? 0 : audit.applied,
      violations: audit.violations || [],
      blockers: audit.blockers || [],
      families: audit.families || [],
      profile: audit.profile === undefined ? null : audit.profile,
      version: audit.version === undefined ? null : audit.version
    }
  };
}

function LEGIBILITYSEND(SUBJECT, PROPS, PASS, CENSUS) {
  var RNAMES = RENDERACTORNAMES();
  var payload = {
    OPTIONS: (PROPS.options === undefined ? {} : PROPS.options),
    PASS: PASS,
    CORRECT: (PROPS.correct === undefined ? true : PROPS.correct === true),
    CENSUS: CENSUS
  };
  if (SUBJECT.FORM === 'element') payload.ID = SUBJECT.SUBJECT;
  else payload.VALUE = SUBJECT.SUBJECT;
  return sendandawait('RENDERACTOR', RNAMES.LEGIBILITYAUDIT, payload, mailboxresolve('mailboxwaittimeout'), RNAMES.DOMRESULT);
}

function LEGIBILITYCENSUSOF(SUBJECT) {
  var PAYLOAD = { ANCESTORS: 3, SIBLINGS: false };
  if (SUBJECT.FORM === 'element') PAYLOAD.ID = SUBJECT.SUBJECT;
  else PAYLOAD.VALUE = SUBJECT.SUBJECT;
  return sendandawait('RENDERACTOR', RENDERACTORNAMES().ELEMENTCENSUS, PAYLOAD,
    mailboxresolve('mailboxwaittimeout'), RENDERACTORNAMES().DOMRESULT)
    .then(function (RESPONSE) {
      if (RESPONSE && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined) {
        var FAILED = new Error('[LEGIBILITY] ELEMENTCENSUS failed: ' + String(RESPONSE.ERROR));
        FAILED.diagnostic = { KIND: 'legibility-census-failed', RESPONSE: RESPONSE };
        throw FAILED;
      }
      return RESPONSE;
    });
}

function LEGIBILITYSTEP(SUBJECT, PROPS, STATE) {
  if (STATE.PASS >= LEGIBILITYMAXPASSES) {
    var exhausted = LEGIBILITYAUDITBIND(STATE.RESPONSE);
    exhausted.auditreport.converged = false;
    exhausted.auditreport.termination = 'EXHAUSTED';
    return Promise.resolve(exhausted);
  }
  var censuspending = STATE.CENSUS ? Promise.resolve(STATE.CENSUS) : LEGIBILITYCENSUSOF(SUBJECT);
  return censuspending.then(function(CENSUS) {
    return LEGIBILITYSEND(SUBJECT, PROPS, STATE.PASS, CENSUS).then(function(RESPONSE) {
      var bound = LEGIBILITYAUDITBIND(RESPONSE);
      var nextcensus = (bound.auditreport.applied > 0) ? null : CENSUS;
      if (bound.auditreport.conforms === true) {
        bound.auditreport.converged = true;
        bound.auditreport.passes = STATE.PASS;
        bound.auditreport.termination = 'CONVERGED';
        return bound;
      }
      if (PROPS.correct === false) {
        bound.auditreport.converged = false;
        bound.auditreport.passes = STATE.PASS;
        bound.auditreport.termination = 'UNRECTIFIED';
        return bound;
      }
      if (bound.auditreport.applied === 0) {
        bound.auditreport.converged = false;
        bound.auditreport.stalled = true;
        bound.auditreport.passes = STATE.PASS;
        bound.auditreport.termination = 'STALLED';
        return bound;
      }
      return LEGIBILITYSTEP(SUBJECT, PROPS, { PASS: STATE.PASS + 1, RESPONSE: RESPONSE, CENSUS: nextcensus });
    });
  });
}

function compilelegibilityauditblock(MERGED, ID, SIG, INHERITEDPROPERTIES) {
  if (INHERITEDPROPERTIES === undefined) INHERITEDPROPERTIES = {};
  var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
  var innerfn = function(env) {
    var subject = LEGIBILITYRESOLVESUBJECT(PROPS, env, SIG);
    if (subject.ERROR !== null) {
      var subjecterror = new Error('[LEGIBILITY] ' + subject.ERROR);
      subjecterror.diagnostic = { KIND: 'legibility-subject', BLOCKID: ID, FORM: subject.FORM };
      throw subjecterror;
    }
    return LEGIBILITYSTEP(subject, PROPS, { PASS: 0, RESPONSE: null, CENSUS: null }).then(function(RESULT) {
      return wrapblockresult(RESULT, SIG);
    });
  };
  return wrapcompiledfn(innerfn, 'legibilityaudit', ID);
}

registerblockcompilerextension('blocktypes', 'legibilityaudit', 'legibilityaudit');
registerblockcompilerextension('compilers', 'legibilityaudit', compilelegibilityauditblock);
