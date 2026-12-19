function CONTAINERRESOLVEPROPERTY(VALUE, ENV, SIG) {
  if (typeof VALUE !== 'string' || VALUE.length === 0) return VALUE;
  var INPUTS = (SIG && SIG.inputs) ? SIG.inputs : [];
  var ISPATH = (typeof containspathaccessorchars === 'function') && containspathaccessorchars(VALUE);
  if (ISPATH || INPUTS.indexOf(VALUE) !== -1) {
    return compilepathaccessor(VALUE)(ENV);
  }
  return VALUE;
}

function CONTAINEROUTBOUND(PROPS, ENV, SIG) {
  var OUT = {};
  Object.keys(PROPS || {}).forEach(function (KEY) {
    OUT[KEY] = CONTAINERRESOLVEPROPERTY(PROPS[KEY], ENV, SIG);
  });
  return OUT;
}

function CONTAINEROPTION(SOURCE, PROPNAME, PAYLOADNAME, PAYLOAD) {
  if (SOURCE[PROPNAME] === undefined) return;
  PAYLOAD[PAYLOADNAME] = SOURCE[PROPNAME];
}

function CONTAINERPAYLOAD(ID, PROPS, SIG, ENV) {
  var RESOLVED = CONTAINEROUTBOUND(PROPS, ENV, SIG);
  var PAYLOAD = { ID: ID };
  CONTAINEROPTION(RESOLVED, 'spec', 'SPEC', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'shape', 'SHAPE', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'height', 'HEIGHT', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'viewport', 'VIEWPORT', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'transformers', 'TRANSFORMERS', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'relayout', 'OPTIONS', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'panel', 'PANELID', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'sibling', 'SIBLINGID', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'expectfollowing', 'EXPECTFOLLOWING', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'open', 'OPEN', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'closeon', 'CLOSEON', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'focus', 'FOCUS', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'inert', 'INERT', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'backdrop', 'BACKDROP', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'parent', 'PARENT', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'columns', 'COLUMNS', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'span', 'SPAN', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'paneid', 'PANEID', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'distribute', 'DISTRIBUTE', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'gap', 'GAP', PAYLOAD);
  CONTAINEROPTION(RESOLVED, 'reserve', 'RESERVE', PAYLOAD);
  return PAYLOAD;
}

function CONTAINERSEND(TYPE, ARG, PROPS, SIG, ENV) {
  var PAYLOAD = ARG;
  if (typeof ARG === 'string') {
    PAYLOAD = CONTAINERPAYLOAD(ARG, PROPS || {}, SIG, ENV || {});
  }
  if (!ACTORTYPEBOUND('RENDERACTOR', TYPE) && !(typeof ACTORFORTYPE === 'function' && ACTORFORTYPE(TYPE) !== null)) {
    var UNKNOWN = new Error('[CONTAINER] message type not registered: ' + TYPE);
    UNKNOWN.diagnostic = { KIND: 'container-message', TYPE: TYPE };
    throw UNKNOWN;
  }
  var ACTOR = (typeof ACTORFORTYPE === 'function' && ACTORFORTYPE(TYPE)) || 'RENDERACTOR';
  return sendandawait(ACTOR, TYPE, PAYLOAD,
    mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
    .then(function (RESPONSE) {
      if (RESPONSE && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined) {
        var FAILED = new Error('[CONTAINER] ' + TYPE + ' failed for "' + String(PAYLOAD.ID) + '": ' + String(RESPONSE.ERROR));
        FAILED.diagnostic = { KIND: 'container-renderactor-failed', TYPE: TYPE, ID: PAYLOAD.ID, RESPONSE: RESPONSE };
        throw FAILED;
      }
      return RESPONSE;
    });
}

function CONTAINERLAYOUTOF(RESPONSE) {
  if (RESPONSE.REPORT !== null && RESPONSE.REPORT !== undefined) return RESPONSE.REPORT;
  return { TOKEN: (RESPONSE.TOKEN !== undefined) ? RESPONSE.TOKEN : null };
}

function CONTAINEROBJECTNAME(PROPS, SIG, ID, ENV) {
  var NAME = PROPS ? PROPS.objectname : null;
  if (typeof NAME !== 'string' || NAME.length === 0) {
    var MISSING = new Error('[PANEL] block "' + String(ID) + '" must declare objectname as a non-empty string');
    MISSING.diagnostic = { KIND: 'panel-objectname', BLOCKID: ID };
    throw MISSING;
  }
  var DECLARED = (SIG && SIG.outputs) ? Object.prototype.hasOwnProperty.call(SIG.outputs, NAME) : false;
  if (DECLARED === false) {
    var UNDECLARED = new Error('[PANEL] block "' + String(ID) + '" declares objectname "' + NAME + '" but its outputs do not');
    UNDECLARED.diagnostic = { KIND: 'panel-objectname-outputs', BLOCKID: ID, NAME: NAME };
    throw UNDECLARED;
  }
  if (ENV && ENV[NAME] !== undefined) {
    var TAKEN = new Error('[PANEL] objectname "' + NAME + '" already bound in this pipeline');
    TAKEN.diagnostic = { KIND: 'panel-objectname-bound', BLOCKID: ID, NAME: NAME };
    throw TAKEN;
  }
  return NAME;
}

function CONTAINERSENDER(ID, KIND) {
  return function (BODY) {
    var ACTION = (BODY && BODY.ACTION) ? BODY.ACTION : 'REFLECT';
    var MESSAGE = 'PANELEDIT';
    if (ACTION === 'MEASURE' || ACTION === 'GETLAYOUT') MESSAGE = 'PANELMEASURE';
    var PAYLOAD = { ID: ID, KIND: KIND, ACTION: ACTION };
    Object.keys(BODY || {}).forEach(function (KEY) {
      if (KEY === 'ACTION' || KEY === 'ID' || KEY === 'KIND') return;
      PAYLOAD[KEY] = BODY[KEY];
    });
    return CONTAINERSEND(MESSAGE, PAYLOAD);
  };
}

function CONTAINERSEED(REPLY) {
  var R = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  var PARTS = (R.PARTS && typeof R.PARTS === 'object') ? R.PARTS : null;
  return {
    parts: PARTS || {
      host: R.HOSTID !== undefined ? R.HOSTID : null,
      panel: R.PANELID !== undefined ? R.PANELID : null,
      children: Array.isArray(R.CHILDREN) ? R.CHILDREN : []
    },
    layout: R.LAYOUT !== undefined ? R.LAYOUT : null,
    options: Array.isArray(R.OPTIONS) ? R.OPTIONS : [],
    content: R.CONTENT !== undefined ? R.CONTENT : null,
    context: R.CONTEXT !== undefined ? R.CONTEXT : null,
    settle: R.SETTLE !== undefined ? R.SETTLE : null,
    phase: R.PHASE !== undefined ? R.PHASE : 'live',
    revision: R.REVISION !== undefined ? R.REVISION : 0
  };
}

function CONTAINEROBJECT(KIND, ID, REPLY, NAME) {
  return REFLECTIVEOBJECT(KIND, ID, CONTAINERSENDER(ID, KIND), CONTAINERSEED(REPLY));
}

function CONTAINEROUT(KIND, ID, OBJECT, NAME, REPLY) {
  var OUT = {};
  var R = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  OUT[NAME] = OBJECT;
  OUT[KIND + 'id'] = ID;
  OUT[KIND + 'element'] = (typeof R.PANEID === 'string') ? R.PANEID : ((R.PARTS && typeof R.PARTS.panel === 'string') ? R.PARTS.panel : ((typeof R.PANELID === 'string') ? R.PANELID : ((R.PARTS && typeof R.PARTS.host === 'string') ? R.PARTS.host : null)));
  OUT[KIND + 'object'] = OBJECT;
  OUT[KIND + 'layout'] = OBJECT.layout !== null ? OBJECT.layout : CONTAINERLAYOUTOF(R);
  if (KIND === 'pane') {
    OUT.panelid = OBJECT.parts.panel;
    OUT.panelayout = OUT[KIND + 'layout'];
    OUT.panecontext = OBJECT.context;
    OUT.panecontent = OBJECT.content;
  }
  if (KIND === 'modalpanel' || KIND === 'modalform') OUT.modalparts = OBJECT.parts;
  return OUT;
}

// Return the LIVE DOM OBJECT for the constructed container as a value usable by other
// blocks (passed through the GETELEMENT message of RENDERACTOR).
function CONTAINERLIVE(OUT, KIND, ELEMENTID) {
  if (typeof ELEMENTID !== 'string' || ELEMENTID.length === 0) {
    OUT[KIND + 'dom'] = null;
    return Promise.resolve(OUT);
  }
  return sendandawait('RENDERACTOR', 'GETELEMENT', { ID: ELEMENTID }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
    .then(function (DOM) {
      OUT[KIND + 'dom'] = (DOM && typeof DOM === 'object' && DOM.ERROR === undefined) ? DOM : null;
      return OUT;
    })
    .catch(function () {
      OUT[KIND + 'dom'] = null;
      return OUT;
    });
}

function CONTAINERBIND(KIND, TYPE, MERGED, ID, SIG) {
  var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
  return function (env) {
    var NAME = CONTAINEROBJECTNAME(PROPS, SIG, ID, env);
    var PAYLOAD = CONTAINERPAYLOAD(ID, PROPS, SIG, env);
    return CONTAINERSEND(TYPE, PAYLOAD).then(function (REPLY) {
      var OBJECT = CONTAINEROBJECT(KIND, ID, REPLY, NAME);
      if (typeof OBJECT.settleNow !== 'function') {
        var UNSETTLED = CONTAINEROUT(KIND, ID, OBJECT, NAME, REPLY);
        UNSETTLED[KIND + 'settle'] = null;
        return CONTAINERLIVE(UNSETTLED, KIND, UNSETTLED[KIND + 'element']).then(function (FINAL) {
          return wrapblockresult(FINAL, SIG);
        });
      }
      return OBJECT.settleNow().then(function (SETTLE) {
        var OUT = CONTAINEROUT(KIND, ID, OBJECT, NAME, REPLY);
        OUT[KIND + 'settle'] = SETTLE;
        if (OBJECT.layout !== null) OUT[KIND + 'layout'] = OBJECT.layout;
        return CONTAINERLIVE(OUT, KIND, OUT[KIND + 'element']).then(function (FINAL) {
          return wrapblockresult(FINAL, SIG);
        });
      });
    });
  };
}

function CONTAINERCOMPILER(TYPE, KIND) {
  return function (merged, id, sig, inheritedproperties) {
    var raw = CONTAINERBIND(KIND, TYPE, merged, id, sig);
    raw.kind = KIND;
    return raw;
  };
}

var compilepanelcontainerblock = CONTAINERCOMPILER('PANELBUILD', 'panel');
var compilepanecontainerblock = CONTAINERCOMPILER('PANEBUILD', 'pane');
var compilemodalpanelblock = CONTAINERCOMPILER('MODALPANEL', 'modalpanel');
var compilemodalformblock = CONTAINERCOMPILER('MODALFORM', 'modalform');

registerblockcompiler('panelcontainer', compilepanelcontainerblock);
registerblockcompiler('panecontainer', compilepanecontainerblock);
registerblockcompiler('modalpanel', compilemodalpanelblock);
registerblockcompiler('modalform', compilemodalformblock);
