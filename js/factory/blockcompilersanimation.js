function ANIMATIONDESCRIBE(RECORD) {
  var PARTS = (RECORD && RECORD.parts) ? RECORD.parts : {};
  return {
    id: RECORD.id,
    kind: 'animation',
    objectrevision: REFLECTIVEREVISION,
    revision: RECORD.revision,
    phase: RECORD.phase,
    parts: {
      host: PARTS.host,
      panel: PARTS.panel,
      pane: PARTS.pane,
      status: PARTS.status,
      graphic: PARTS.graphic,
      text: PARTS.text,
      backdrop: PARTS.backdrop
    },
    layout: null,
    options: [],
    content: null,
    context: null,
    settle: null,
    motion: RECORD.motionkind,
    runs: RECORD.runs,
    polls: RECORD.polls,
    termination: RECORD.termination,
    lastresult: RECORD.lastresult || null
  };
}

function ANIMATIONERROR(DETAIL, KIND, EXTRA) {
  var FAILED = new Error('[ANIMATION] ' + DETAIL);
  FAILED.diagnostic = { KIND: KIND, DETAIL: DETAIL, EXTRA: EXTRA || null };
  return FAILED;
}

function ANIMATIONRESOLVE(VALUE, ENV, SIG) {
  return CONTAINERRESOLVEPROPERTY(VALUE, ENV, SIG);
}

function ANIMATIONLINE(VALUE, WHICH) {
  if (!VALUE || typeof VALUE !== 'object') return null;
  if (typeof VALUE.html !== 'string') return null;
  return {
    html: VALUE.html,
    role: (typeof VALUE.role === 'string' && VALUE.role.length > 0) ? VALUE.role : 'status',
    live: (typeof VALUE.live === 'string' && VALUE.live.length > 0) ? VALUE.live : 'polite',
    atomic: VALUE.atomic !== false,
    which: WHICH
  };
}

function ANIMATIONCONDITION(VALUE) {
  if (!VALUE || typeof VALUE !== 'object') return null;
  if (typeof VALUE.fn !== 'function') return null;
  var INPUTS = Array.isArray(VALUE.inputs) ? VALUE.inputs.slice() : [];
  return { inputs: INPUTS, fn: VALUE.fn };
}

function ANIMATIONMOTION(PROPS) {
  if (!PROPS || typeof PROPS !== 'object') {
    throw ANIMATIONERROR('motion absent', 'animation-motion-absent', null);
  }
  var COMPILED = ANIMATIONCOMPILEMOTION(PROPS.motion, null);
  if (COMPILED.OK === false) {
    throw ANIMATIONERROR(COMPILED.DETAIL, 'animation-motion', { PATH: COMPILED.PATH });
  }
  var OUT = {};
  Object.keys(COMPILED.VALUE).forEach(function (K) { OUT[K] = COMPILED.VALUE[K]; });
  if (typeof PROPS.svg === "string") { OUT.svg = PROPS.svg; }
  else if (typeof PROPS.graphic === "string") { OUT.svg = PROPS.graphic; }
  OUT.ast = COMPILED.VALUE;
  return OUT;
}

function ANIMATIONPROPERTIES(PROPS, SIG, TYPE) {
  if (!PROPS || typeof PROPS !== 'object') {
    throw ANIMATIONERROR('block properties absent', 'animation-props-absent', null);
  }
  var ID = ANIMATIONRESOLVE(PROPS.id, {}, SIG);
  if (typeof ID !== 'string' || ID.length === 0) {
    throw ANIMATIONERROR('block "<id>" must declare id as a non-empty string', 'animation-id', null);
  }
  var STARTNAME = PROPS.startname;
  if (typeof STARTNAME !== 'string' || STARTNAME.length === 0) {
    throw ANIMATIONERROR('block "' + ID + '" must declare startname as a non-empty string', 'animation-startname', { BLOCKID: ID });
  }
  var DECLARED = (SIG && SIG.outputs) ? Object.prototype.hasOwnProperty.call(SIG.outputs, STARTNAME) : false;
  if (DECLARED === false) {
    throw ANIMATIONERROR('block "' + ID + '" declares startname "' + STARTNAME + '" but its outputs do not', 'animation-startname-outputs', { BLOCKID: ID });
  }
  var STATUS = ANIMATIONLINE(PROPS.status, 'status');
  if (STATUS === null) {
    throw ANIMATIONERROR('block "' + ID + '" requires status.html', 'animation-status', { BLOCKID: ID });
  }
  var COMPLETION = ANIMATIONLINE(PROPS.completion, 'completion');
  if (TYPE !== 'animationupdate' && COMPLETION === null) {
    throw ANIMATIONERROR('block "' + ID + '" requires completion.html', 'animation-completion', { BLOCKID: ID });
  }
  var CONDITION = ANIMATIONCONDITION(PROPS.condition);
  if (TYPE !== 'animationupdate' && CONDITION === null) {
    throw ANIMATIONERROR('block "' + ID + '" requires condition.fn', 'animation-condition', { BLOCKID: ID });
  }
  var INTERVAL = (typeof PROPS.interval === 'number' && PROPS.interval > 0) ? PROPS.interval : 150;
  var TIMEOUT = (typeof PROPS.timeout === 'number' && PROPS.timeout > 0) ? PROPS.timeout : null;
  var DWELL = (typeof PROPS.dwell === 'number' && PROPS.dwell >= 0) ? PROPS.dwell : MOTIONDEFAULTS.DWELL;
  return {
    id: ID,
    startname: STARTNAME,
    status: STATUS,
    completion: COMPLETION,
    condition: CONDITION,
    motion: (PROPS.motion === undefined) ? null : ANIMATIONMOTION(PROPS),
    interval: INTERVAL,
    timeout: TIMEOUT,
    dwell: DWELL,
    panel: (typeof PROPS.panel === 'string') ? PROPS.panel : (ID + '-panel'),
    parent: (typeof PROPS.parent === 'string') ? PROPS.parent : 'body',
    span: (typeof PROPS.span === 'number' && PROPS.span > 0) ? PROPS.span : 1,
    autostart: PROPS.autostart !== false,
    type: TYPE
  };
}

function ANIMATIONSEND(TYPE, PAYLOAD) {
  var RNAMES = RENDERACTORNAMES();
  if (!RNAMES || RNAMES[TYPE] === undefined) {
    throw ANIMATIONERROR('message type not registered: ' + TYPE, 'animation-message', { TYPE: TYPE });
  }
  return sendandawait('RENDERACTOR', RNAMES[TYPE], PAYLOAD,
    mailboxresolve('mailboxwaittimeout'), RNAMES.DOMRESULT)
    .then(function (RESPONSE) {
      if (RESPONSE && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined) {
        throw ANIMATIONERROR(TYPE + ' failed: ' + String(RESPONSE.ERROR), 'animation-renderactor-failed', { TYPE: TYPE, RESPONSE: RESPONSE });
      }
      return RESPONSE;
    });
}

function ANIMATIONWRITERECORD(ENV, ID, RECORD) {
  ENV[String(ID) + 'animation'] = RECORD;
  return RECORD;
}

function ANIMATIONAPPLY(TYPE, ID, PATCH, ENV, SIG) {
  var RECORD = ENV[String(ID) + 'animation'];
  if (!RECORD || typeof RECORD !== 'object') {
    throw ANIMATIONERROR('update target absent: ' + String(ID), 'animation-update-absent', { BLOCKID: ID });
  }
  var KEYS = [];
  ['condition', 'status', 'completion', 'motion', 'interval', 'timeout', 'dwell', 'restart'].forEach(function (KEY) {
    if (PATCH && PATCH[KEY] !== undefined) KEYS.push(KEY);
  });
  if (KEYS.length === 0) {
    throw ANIMATIONERROR('update requires at least one of condition, status, completion, motion, interval, timeout, dwell', 'animation-update-empty', { BLOCKID: ID });
  }
  var PAYLOAD = { ACTION: 'UPDATE', ANIMATIONID: ID };
  if (PATCH.status !== undefined) PAYLOAD.STATUS = ANIMATIONLINE(PATCH.status, 'status');
  if (PATCH.completion !== undefined) PAYLOAD.COMPLETION = ANIMATIONLINE(PATCH.completion, 'completion');
  if (PATCH.motion !== undefined) PAYLOAD.MOTION = ANIMATIONMOTION({ motion: PATCH.motion });
  if (PATCH.restart === true) PAYLOAD.RESTART = true;
  return ANIMATIONSEND(TYPE, PAYLOAD).then(function (RESPONSE) {
    if (PATCH.condition !== undefined) RECORD.condition = ANIMATIONCONDITION(PATCH.condition) || RECORD.condition;
    if (PATCH.status !== undefined) RECORD.lines.status = PAYLOAD.STATUS;
    if (PATCH.completion !== undefined) RECORD.lines.completion = PAYLOAD.COMPLETION;
    if (PATCH.motion !== undefined) RECORD.motion = PAYLOAD.MOTION;
    if (PATCH.interval !== undefined) RECORD.interval = PATCH.interval;
    if (PATCH.timeout !== undefined) RECORD.timeout = PATCH.timeout;
    if (PATCH.dwell !== undefined) RECORD.dwell = PATCH.dwell;
    RECORD.revision = (typeof RECORD.revision === 'number' ? RECORD.revision : 0) + 1;
    RECORD.updatedat = Date.now();
    if (PATCH.restart === true || PATCH.motion !== undefined) {
      RECORD.startedat = Date.now();
      RECORD.polls = 0;
    }
    RECORD.phase = (RESPONSE && RESPONSE.PHASE) ? RESPONSE.PHASE : 'run';
    ANIMATIONWRITERECORD(ENV, ID, RECORD);
    return RECORD;
  });
}

function ANIMATIONSTARTER(PROPERTIES, ENV, SIG) {
  return function (OPTIONS) {
    var PATCH = null;
    if (typeof OPTIONS === 'function') {
      PATCH = { condition: { inputs: PROPERTIES.condition ? PROPERTIES.condition.inputs : [], fn: OPTIONS } };
    } else if (OPTIONS && typeof OPTIONS === 'object') {
      PATCH = OPTIONS;
    }
    var RECORD = ENV[String(PROPERTIES.id) + 'animation'];
    if (!RECORD || RECORD.phase === 'absent') {
      return Promise.resolve({
        id: PROPERTIES.id,
        phase: 'absent',
        termination: 'ABSENT',
        revision: RECORD ? RECORD.revision : 0
      });
    }
    var CALL = null;
    if (PATCH === null) {
      CALL = { restart: true };
    } else {
      CALL = PATCH;
    }
    return ANIMATIONAPPLY(PROPERTIES.type === 'modalanimation' ? 'MODALANIMATE' : 'PANEANIMATE',
      PROPERTIES.id, CALL, ENV, SIG).then(function (UPDATED) {
        UPDATED.runs = (typeof UPDATED.runs === 'number' ? UPDATED.runs : 0) + 1;
        UPDATED.phase = 'run';
        ANIMATIONWRITERECORD(ENV, PROPERTIES.id, UPDATED);
        return UPDATED;
      });
  };
}

function ANIMATIONTICK(PROPERTIES, ENV, SIG) {
  var ID = PROPERTIES.id;
  return function () {
    var RECORD = ENV[String(ID) + 'animation'];
    if (!RECORD || RECORD.phase !== 'run') return;
    RECORD.polls = (typeof RECORD.polls === 'number' ? RECORD.polls : 0) + 1;
    RECORD.timer = null;
    var CONDITION = RECORD.condition;
    var VERDICT = false;
    if (CONDITION && typeof CONDITION.fn === 'function') {
      VERDICT = CONDITION.fn({}, ENV) === true;
    }
    if (VERDICT === false) {
      ANIMATIONSTOP(PROPERTIES, ENV, 'COMPLETE');
      return;
    }
    if (PROPERTIES.timeout !== null && RECORD.startedat !== null
      && (Date.now() - RECORD.startedat) >= PROPERTIES.timeout) {
      ANIMATIONSTOP(PROPERTIES, ENV, 'TIMEOUT');
      return;
    }
    RECORD.timer = setTimeout(ANIMATIONTICK(PROPERTIES, ENV, SIG), PROPERTIES.interval);
    ANIMATIONWRITERECORD(ENV, ID, RECORD);
  };
}

function ANIMATIONSTOP(PROPERTIES, ENV, TERMINATION) {
  var ID = PROPERTIES.id;
  var RECORD = ENV[String(ID) + 'animation'];
  if (RECORD && RECORD.timer) {
    clearTimeout(RECORD.timer);
    if (RECORD.timer !== null) RECORD.timer = null;
  }
  var TYPE = PROPERTIES.type === 'modalanimation' ? 'MODALANIMATE' : 'PANEANIMATE';
  var PAYLOAD = { ACTION: 'STOP', ANIMATIONID: ID, COMPLETION: (PROPERTIES.completion || null) };
  return ANIMATIONSEND(TYPE, PAYLOAD).then(function (RESPONSE) {
    if (RECORD) {
      RECORD.phase = (RESPONSE && RESPONSE.PHASE) ? RESPONSE.PHASE : 'stopped';
      RECORD.termination = TERMINATION || 'CANCELLED';
      RECORD.stoppedat = Date.now();
      ANIMATIONWRITERECORD(ENV, ID, RECORD);
    }
    return RESPONSE;
  });
}

function ANIMATIONSTART(PROPERTIES, SIG, ENV) {
  var TYPE = PROPERTIES.type === 'modalanimation' ? 'MODALANIMATE' : 'PANEANIMATE';
  var EXISTING = ENV[String(PROPERTIES.startname)];
  if (EXISTING !== undefined) {
    throw ANIMATIONERROR('startname "' + PROPERTIES.startname + '" already bound in this pipeline', 'animation-startname-bound', { BLOCKID: PROPERTIES.id });
  }
  var PAYLOAD = {
    ACTION: 'START',
    ANIMATIONID: PROPERTIES.id,
    STATUS: PROPERTIES.status,
    COMPLETION: PROPERTIES.completion,
    MOTION: PROPERTIES.motion,
    PANEL: PROPERTIES.panel,
    PARENT: PROPERTIES.parent,
    SPAN: PROPERTIES.span,
    DWELL: PROPERTIES.dwell
  };
  return ANIMATIONSEND(TYPE, PAYLOAD).then(function (RESPONSE) {
    var NOW = Date.now();
    var RECORD = {
      id: PROPERTIES.id,
      kind: (TYPE === 'MODALANIMATE') ? 'modal' : 'pane',
      surface: (RESPONSE && (RESPONSE.PANEID || RESPONSE.HOSTID)) ? (RESPONSE.PANEID || RESPONSE.HOSTID) : null,
      panel: PROPERTIES.panel,
      parent: PROPERTIES.parent,
      parts: {
        status: (RESPONSE && RESPONSE.STATUSID) ? RESPONSE.STATUSID : null,
        graphic: (RESPONSE && RESPONSE.GRAPHICID) ? RESPONSE.GRAPHICID : null,
        text: (RESPONSE && RESPONSE.TEXTID) ? RESPONSE.TEXTID : null,
        backdrop: (RESPONSE && RESPONSE.BACKDROPID) ? RESPONSE.BACKDROPID : null,
        pane: (RESPONSE && RESPONSE.PANEID) ? RESPONSE.PANEID : null
      },
      motion: (RESPONSE && RESPONSE.MOTION) ? RESPONSE.MOTION : PROPERTIES.motion,
      motionroot: (RESPONSE && RESPONSE.MOTIONROOT) ? RESPONSE.MOTIONROOT : null,
      motionkind: (RESPONSE && RESPONSE.MOTIONKIND) ? RESPONSE.MOTIONKIND : null,
      condition: PROPERTIES.condition,
      lines: { status: PROPERTIES.status, completion: PROPERTIES.completion },
      interval: PROPERTIES.interval,
      timeout: PROPERTIES.timeout,
      dwell: PROPERTIES.dwell,
      revision: 0,
      runs: 0,
      phase: 'idle',
      startgate: null,
      startedat: null,
      polls: 0,
      termination: null,
      timer: null,
      start: null
    };
    RECORD.start = ANIMATIONSTARTER(PROPERTIES, ENV, SIG);
    RECORD.describe = function () { return ANIMATIONDESCRIBE(RECORD); };
    RECORD.remove = function () { return ANIMATIONSTOP(PROPERTIES, ENV, 'CANCELLED'); };
    var OUT = {};
    var PREFIX = (TYPE === 'MODALANIMATE') ? 'modalanimation' : 'paneanimation';
    OUT[PREFIX + 'id'] = PROPERTIES.id;
    OUT[PREFIX + 'object'] = RECORD;
    OUT[PREFIX + 'report'] = RECORD;
    OUT[PROPERTIES.startname] = RECORD.start;
    ANIMATIONWRITERECORD(ENV, PROPERTIES.id, RECORD);
    if (PROPERTIES.autostart !== true) {
      RECORD.phase = 'armed';
      RECORD.startgate = 'at';
      return OUT;
    }
    RECORD.phase = 'run';
    RECORD.runs = 1;
    RECORD.polls = 0;
    RECORD.startedat = NOW;
    RECORD.timer = setTimeout(ANIMATIONTICK(PROPERTIES, ENV, SIG), PROPERTIES.interval);
    ANIMATIONWRITERECORD(ENV, PROPERTIES.id, RECORD);
    return OUT;
  });
}

function compileanimationblock(TYPE) {
  return function (MERGED, ID, SIG) {
    var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
    var innerfn = function (env) {
      var PROPERTIES = ANIMATIONPROPERTIES(PROPS, SIG, TYPE);
      if (TYPE === 'animationupdate') {
        return ANIMATIONAPPLY('PANEANIMATE', PROPERTIES.id, PROPS, env, SIG).then(function (RECORD) {
          return wrapblockresult({
            animationupdateid: PROPERTIES.id,
            animationupdateobject: RECORD,
            animationupdatereport: {
              id: PROPERTIES.id,
              revision: RECORD.revision,
              changed: Object.keys(PROPS).filter(function (KEY) {
                return ['condition', 'status', 'completion', 'motion', 'interval', 'timeout', 'dwell'].indexOf(KEY) >= 0;
              }),
              phase: RECORD.phase,
              at: Date.now()
            }
          }, SIG);
        });
      }
      return ANIMATIONSTART(PROPERTIES, SIG, env).then(function (OUT) {
        return wrapblockresult(OUT, SIG);
      });
    };
    return wrapcompiledfn(innerfn, 'animation', ID);
  };
}

var compilemodalanimationblock = compileanimationblock('modalanimation');
var compilepaneanimationblock = compileanimationblock('paneanimation');
var compileanimationupdateblock = compileanimationblock('animationupdate');

registerblockcompilerextension('blocktypes', 'modalanimation', 'modalanimation');
registerblockcompilerextension('compilers', 'modalanimation', compilemodalanimationblock);
registerblockcompilerextension('blocktypes', 'paneanimation', 'paneanimation');
registerblockcompilerextension('compilers', 'paneanimation', compilepaneanimationblock);
registerblockcompilerextension('blocktypes', 'animationupdate', 'animationupdate');
registerblockcompilerextension('compilers', 'animationupdate', compileanimationupdateblock);
