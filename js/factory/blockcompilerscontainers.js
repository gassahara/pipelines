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

function CONTAINERSEND(TYPE, ID, PROPS, SIG, ENV) {
  var RNAMES = RENDERACTORNAMES();
  var PAYLOAD = { ID: ID };
  var RESOLVED = CONTAINEROUTBOUND(PROPS, ENV, SIG);
  if (RESOLVED.spec !== undefined) PAYLOAD.SPEC = RESOLVED.spec;
  if (RESOLVED.shape !== undefined) PAYLOAD.SHAPE = RESOLVED.shape;
  if (RESOLVED.height !== undefined) PAYLOAD.HEIGHT = RESOLVED.height;
  if (RESOLVED.viewport !== undefined) PAYLOAD.VIEWPORT = RESOLVED.viewport;
  if (RESOLVED.transformers !== undefined) PAYLOAD.TRANSFORMERS = RESOLVED.transformers;
  if (RESOLVED.relayout !== undefined) PAYLOAD.OPTIONS = RESOLVED.relayout;
  if (RESOLVED.panel !== undefined) PAYLOAD.PANELID = RESOLVED.panel;
  if (RESOLVED.sibling !== undefined) PAYLOAD.SIBLINGID = RESOLVED.sibling;
  if (RESOLVED.expectfollowing !== undefined) PAYLOAD.EXPECTFOLLOWING = RESOLVED.expectfollowing;
  if (RESOLVED.open !== undefined) PAYLOAD.OPEN = RESOLVED.open;
  if (RESOLVED.closeon !== undefined) PAYLOAD.CLOSEON = RESOLVED.closeon;
  if (RESOLVED.backdrop !== undefined) PAYLOAD.BACKDROP = RESOLVED.backdrop;
  if (RESOLVED.parent !== undefined) PAYLOAD.PARENT = RESOLVED.parent;
  if (RESOLVED.columns !== undefined) PAYLOAD.COLUMNS = RESOLVED.columns;
  if (RESOLVED.span !== undefined) PAYLOAD.SPAN = RESOLVED.span;
  if (RESOLVED.paneid !== undefined) PAYLOAD.PANEID = RESOLVED.paneid;
  if (RESOLVED.distribute !== undefined) PAYLOAD.DISTRIBUTE = RESOLVED.distribute;
  return sendandawait('RENDERACTOR', RNAMES[TYPE], PAYLOAD,
    mailboxresolve('mailboxwaittimeout'), RNAMES.DOMRESULT)
    .then(function (RESPONSE) {
      if (RESPONSE && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined) {
        var FAILED = new Error('[CONTAINER] ' + TYPE + ' failed for "' + ID + '": ' + String(RESPONSE.ERROR));
        FAILED.diagnostic = { KIND: 'container-renderactor-failed', TYPE: TYPE, ID: ID, RESPONSE: RESPONSE };
        throw FAILED;
      }
      return RESPONSE;
    });
}

function CONTAINERLAYOUTOF(RESPONSE) {
  if (RESPONSE.REPORT !== null && RESPONSE.REPORT !== undefined) return RESPONSE.REPORT;
  return { TOKEN: (RESPONSE.TOKEN !== undefined) ? RESPONSE.TOKEN : null };
}

function CONTAINERPANELBIND(RESPONSE) {
  return {
    panelid: RESPONSE.PANELID,
    panelobject: {
      id: RESPONSE.PANELID, shape: RESPONSE.SHAPE, role: RESPONSE.ROLE,
      maxwidth: RESPONSE.MAXWIDTH, gap: RESPONSE.GAP, height: RESPONSE.HEIGHT
    },
    panellayout: CONTAINERLAYOUTOF(RESPONSE)
  };
}

function CONTAINERPANEBIND(RESPONSE) {
  return {
    paneid: RESPONSE.PANEID,
    paneobject: {
      id: RESPONSE.PANEID, panelid: RESPONSE.PANELID, shape: RESPONSE.SHAPE, role: RESPONSE.ROLE,
      maxwidth: RESPONSE.MAXWIDTH, gap: RESPONSE.GAP, height: RESPONSE.HEIGHT, grow: RESPONSE.GROW
    },
    panecontext: RESPONSE.CONTEXT,
    panecontent: RESPONSE.CONTENT,
    panelayout: CONTAINERLAYOUTOF(RESPONSE)
  };
}

function CONTAINERMODALBIND(RESPONSE) {
  return {
    formid: RESPONSE.FORMID,
    formobject: RESPONSE.OBJECT,
    modalparts: RESPONSE.PARTS
  };
}

function CONTAINERCOMPILER(TYPE, NAME, BIND) {
  return function (merged, id, sig, inheritedproperties) {
    var PROPS = (merged && merged.command && merged.command.properties) ? merged.command.properties : {};
    var innerfn = function (env) {
      return CONTAINERSEND(TYPE, id, PROPS, sig, env).then(function (RESPONSE) {
        return wrapblockresult(BIND(RESPONSE), sig);
      });
    };
    return wrapcompiledfn(innerfn, NAME, id);
  };
}

var compilepanelcontainerblock = CONTAINERCOMPILER('PANELBUILD', 'panelcontainer', CONTAINERPANELBIND);
var compilepanecontainerblock = CONTAINERCOMPILER('PANEBUILD', 'panecontainer', CONTAINERPANEBIND);
var compilemodalformblock = CONTAINERCOMPILER('MODALFORM', 'modalform', CONTAINERMODALBIND);

registerblockcompilerextension('blocktypes', 'panelcontainer', 'panelcontainer');
registerblockcompilerextension('compilers', 'panelcontainer', compilepanelcontainerblock);
registerblockcompilerextension('blocktypes', 'panecontainer', 'panecontainer');
registerblockcompilerextension('compilers', 'panecontainer', compilepanecontainerblock);
registerblockcompilerextension('blocktypes', 'modalform', 'modalform');
registerblockcompilerextension('compilers', 'modalform', compilemodalformblock);
