/* Composition: detached element objects, insertion, boards and modals.
   Element blocks build values. Only insertion and container blocks touch the DOM.
   Shapes that can be judged without the environment are refused here, at compile time. */

var DETACHEDELEMENTS = {};
var ATTACHEDIDS = {};
var MODALSTATESBLOCK = { current: {} };

var COMPOSITIONERRORKIND = 'composition';

var COMPGROUNDTYPES = Object.freeze(['text', 'password', 'number', 'date', 'time', 'datetime-local', 'email', 'search']);

function COMPOSITIONERROR(DETAIL, KIND, EXTRA) {
  var FAILED = new Error('[COMPOSITION] ' + DETAIL);
  FAILED.diagnostic = { KIND: KIND || COMPOSITIONERRORKIND, DETAIL: DETAIL, EXTRA: EXTRA || null };
  return FAILED;
}

function COMPPROPS(MERGED) {
  return (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
}

function COMPOSITIONOPTION(VALUE, ENV, SIG) {
  if (typeof OPTIONVALUE === 'function') return OPTIONVALUE(VALUE, ENV, SIG);
  return VALUE;
}

function COMPISDYNAMIC(VALUE, SIG) {
  if (typeof VALUE !== 'string' || VALUE.length === 0) return false;
  var INPUTS = (SIG && SIG.inputs) ? SIG.inputs : [];
  if (INPUTS.indexOf(VALUE) !== -1) return true;
  return (typeof containspathaccessorchars === 'function') && containspathaccessorchars(VALUE);
}

function COMPSTATIC(VALUE, SIG) {
  return COMPISDYNAMIC(VALUE, SIG) ? null : VALUE;
}

function COMPNAME(PROPS, KIND, SIG, BLOCKID) {
  var NAME = (typeof PROPS.objectname === 'string' && PROPS.objectname.length > 0)
    ? PROPS.objectname : (KIND + 'object');
  if (!Object.prototype.hasOwnProperty.call(SIG.outputs || {}, NAME)) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" must declare ' + NAME
      + ' as an output: objectname has to be one of the block outputs so the built object reaches the chain',
      'composition-outputs', { BLOCKID: BLOCKID, NAME: NAME, FOUND: Object.keys(SIG.outputs || {}).join(', ') });
  }
  return NAME;
}

function COMPID(PROPS, ENV, SIG, BLOCKID, SUFFIX) {
  var GIVEN = COMPOSITIONOPTION(PROPS.id, ENV, SIG);
  if (typeof GIVEN === 'string' && GIVEN.length > 0) return GIVEN;
  return String(BLOCKID) + SUFFIX;
}

function COMPREQUIREDTEXT(PROPS, SIG, BLOCKID, NAME) {
  var GIVEN = COMPSTATIC(PROPS[NAME], SIG);
  if (GIVEN === null) return;
  if (typeof GIVEN !== 'string' || GIVEN.length === 0) {
    throw COMPOSITIONERROR('block "' + String(BLOCKID) + '" requires ' + NAME + ' as a non-empty string',
      'composition-argument', { BLOCKID: BLOCKID, ARGUMENT: NAME, RECEIVED: typeof GIVEN });
  }
}

function COMPCARDPLACE(PROPS) {
  var NUMBER = function (VALUE) { return (typeof VALUE === 'number' && isFinite(VALUE)) ? VALUE : null; };
  var SIZE = function (VALUE) {
    if (VALUE === undefined || VALUE === null) return null;
    if (typeof VALUE === 'string') return VALUE;
    return NUMBER(VALUE);
  };
  return {
    x: NUMBER(PROPS.x), y: NUMBER(PROPS.y),
    overlap: (Number(PROPS.overlap) === 1) ? 1 : 0,
    width: SIZE(PROPS.width), height: SIZE(PROPS.height)
  };
}

function COMPGEOATTRS(PLACE) {
  var ATTRS = {};
  if (!PLACE) return ATTRS;
  if (PLACE.x !== null) ATTRS.left = String(PLACE.x) + 'px';
  if (PLACE.y !== null) ATTRS.top = String(PLACE.y) + 'px';
  if (PLACE.width !== null) ATTRS.width = (typeof PLACE.width === 'number') ? String(PLACE.width) + 'px' : String(PLACE.width);
  if (PLACE.height !== null) ATTRS.height = (typeof PLACE.height === 'number') ? String(PLACE.height) + 'px' : String(PLACE.height);
  return ATTRS;
}

function COMPELEMENT(KIND, TAG, ID, PROPS) {
  return {
    kind: KIND,
    tag: TAG,
    id: ID,
    attrs: {
      name: PROPS.name, value: PROPS.value, type: PROPS.type, inputmode: PROPS.inputmode,
      step: PROPS.step, placeholder: PROPS.placeholder, autocomplete: PROPS.autocomplete, for: PROPS.for
    },
    text: (typeof PROPS.text === 'string') ? PROPS.text : '',
    options: Array.isArray(PROPS.options) ? PROPS.options.slice() : null,
    level: (typeof PROPS.level === 'number') ? PROPS.level : null,
    place: COMPCARDPLACE(PROPS),
    children: [],
    attached: false
  };
}

function COMPELEMENTCOMPILER(KIND, TAG, SUFFIX, CHECK) {
  return function (MERGED, ID, SIG) {
    var PROPS = COMPPROPS(MERGED);
    var NAME = COMPNAME(PROPS, KIND, SIG, ID);
    if (CHECK) CHECK(PROPS, SIG, ID);
    return function (env) {
      var DESCRIPTOR = COMPELEMENT(KIND, TAG, COMPID(PROPS, env, SIG, ID, SUFFIX), PROPS);
      var LEVEL = COMPOSITIONOPTION(PROPS.level, env, SIG);
      if (KIND === 'title') {
        if (LEVEL !== 1 && LEVEL !== 2 && LEVEL !== 3) {
          throw COMPOSITIONERROR('block "' + String(ID) + '" level must be 1, 2 or 3', 'composition-argument',
            { BLOCKID: ID, ARGUMENT: 'level', RECEIVED: String(LEVEL) });
        }
        DESCRIPTOR.tag = 'h' + LEVEL;
        DESCRIPTOR.level = LEVEL;
      }
      if (KIND === 'button') DESCRIPTOR.attrs.type = 'button';
      var TYPE = COMPOSITIONOPTION(PROPS.type, env, SIG);
      if (KIND === 'input') DESCRIPTOR.attrs.type = (COMPGROUNDTYPES.indexOf(TYPE) === -1) ? 'text' : TYPE;
      if (KIND === 'input' && PROPS.required === true) DESCRIPTOR.attrs.required = '';
      var TEXT = COMPOSITIONOPTION(PROPS.text, env, SIG);
      if (typeof TEXT === 'string') DESCRIPTOR.text = TEXT;
      var OPTIONS = COMPOSITIONOPTION(PROPS.options, env, SIG);
      if (Array.isArray(OPTIONS)) DESCRIPTOR.options = OPTIONS.slice();
      var FORVALUE = COMPOSITIONOPTION(PROPS.for, env, SIG);
      if (FORVALUE && typeof FORVALUE === 'object') DESCRIPTOR.attrs.for = String(FORVALUE.id || '');
      DETACHEDELEMENTS[String(DESCRIPTOR.id)] = DESCRIPTOR;
      var OUT = {};
      OUT[NAME] = DESCRIPTOR;
      OUT[NAME + 'id'] = String(DESCRIPTOR.id);
      return Promise.resolve(OUT);
    };
  };
}

var COMPILERMAKETEXT = COMPELEMENTCOMPILER('text', 'p', '-text', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
});
var COMPILERMAKETITLE = COMPELEMENTCOMPILER('title', 'h1', '-title', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
  var LEVEL = COMPSTATIC(PROPS.level, SIG);
  if (LEVEL === null) return;
  if (LEVEL !== 1 && LEVEL !== 2 && LEVEL !== 3) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" level must be 1, 2 or 3', 'composition-argument',
      { BLOCKID: ID, ARGUMENT: 'level', RECEIVED: String(LEVEL) });
  }
});
var COMPILERMAKEBUTTON = COMPELEMENTCOMPILER('button', 'button', '-button', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
});
var COMPILERMAKELABEL = COMPELEMENTCOMPILER('label', 'label', '-label', function (PROPS, SIG, ID) {
  COMPREQUIREDTEXT(PROPS, SIG, ID, 'text');
  if (PROPS.for === undefined || PROPS.for === null) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires for: a label names the object it belongs to',
      'composition-argument', { BLOCKID: ID, ARGUMENT: 'for' });
  }
});
var COMPILERMAKEINPUT = COMPELEMENTCOMPILER('input', 'input', '-input', function (PROPS, SIG, ID) {
  var TYPE = COMPSTATIC(PROPS.type, SIG);
  if (TYPE === undefined || TYPE === null || TYPE === '') return;
  if (COMPGROUNDTYPES.indexOf(TYPE) === -1) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" type must be one of ' + COMPGROUNDTYPES.join(', '),
      'composition-argument', { BLOCKID: ID, ARGUMENT: 'type', RECEIVED: String(TYPE) });
  }
});
var COMPILERMAKESELECT = COMPELEMENTCOMPILER('select', 'select', '-select', function (PROPS, SIG, ID) {
  var OPTIONS = COMPSTATIC(PROPS.options, SIG);
  if (OPTIONS === null) return;
  if (!Array.isArray(OPTIONS) || OPTIONS.length === 0) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" options must be a non-empty array',
      'composition-argument', { BLOCKID: ID, ARGUMENT: 'options' });
  }
});
var COMPILERMAKECARD = COMPELEMENTCOMPILER('card', 'div', '-card');

function COMPNODE(DESCRIPTOR) {
  var NODE = document.createElement(DESCRIPTOR.tag || 'div');
  NODE.id = String(DESCRIPTOR.id);
  Object.keys(DESCRIPTOR.attrs || {}).forEach(function (KEY) {
    var VALUE = DESCRIPTOR.attrs[KEY];
    if (VALUE === undefined || VALUE === null || KEY === 'value') return;
    NODE.setAttribute(KEY, String(VALUE));
  });
  if (typeof DESCRIPTOR.attrs.for === 'string' && DESCRIPTOR.attrs.for.length > 0) {
    NODE.htmlFor = DESCRIPTOR.attrs.for;
  }
  if (DESCRIPTOR.kind === 'card') NODE.setAttribute('role', 'group');
  var GEO = COMPGEOATTRS(DESCRIPTOR.place);
  Object.keys(GEO).forEach(function (KEY) { NODE.style[KEY] = GEO[KEY]; });
  if (DESCRIPTOR.kind === 'card') return NODE;
  if (DESCRIPTOR.kind === 'select') {
    (DESCRIPTOR.options || []).forEach(function (ENTRY) {
      var OPTION = document.createElement('option');
      var VALUE = (ENTRY && typeof ENTRY === 'object' && ENTRY.value !== undefined) ? ENTRY.value : ENTRY;
      var LABEL = (ENTRY && typeof ENTRY === 'object' && ENTRY.label !== undefined) ? ENTRY.label : ENTRY;
      OPTION.setAttribute('value', String(VALUE));
      OPTION.textContent = String(LABEL);
      NODE.appendChild(OPTION);
    });
    if (DESCRIPTOR.attrs.value !== undefined) NODE.value = String(DESCRIPTOR.attrs.value);
    return NODE;
  }
  if (DESCRIPTOR.kind === 'input') {
    if (DESCRIPTOR.attrs.value !== undefined) NODE.value = String(DESCRIPTOR.attrs.value);
    return NODE;
  }
  NODE.textContent = DESCRIPTOR.text || '';
  return NODE;
}

function COMPATTACH_TO(PARENTNODE, DESCRIPTOR) {
  var NODE = COMPNODE(DESCRIPTOR);
  PARENTNODE.appendChild(NODE);
  (DESCRIPTOR.children || []).forEach(function (CHILDID) {
    var CHILD = DETACHEDELEMENTS[String(CHILDID)];
    if (CHILD) COMPATTACH_TO(NODE, CHILD);
  });
  DESCRIPTOR.attached = true;
  return String(DESCRIPTOR.id);
}

function COMPATTACH(PARENTNODE, DESCRIPTOR) {
  var ID = COMPATTACH_TO(PARENTNODE, DESCRIPTOR);
  ATTACHEDIDS[ID] = String(PARENTNODE.id);
  return ID;
}

function COMPNEST(PARENTDESCRIPTOR, CHILDDESCRIPTOR) {
  PARENTDESCRIPTOR.children = (PARENTDESCRIPTOR.children || []).concat([String(CHILDDESCRIPTOR.id)]);
  ATTACHEDIDS[String(CHILDDESCRIPTOR.id)] = String(PARENTDESCRIPTOR.id);
  CHILDDESCRIPTOR.attached = true;
  return String(CHILDDESCRIPTOR.id);
}

var ELEMENTINSERTTYPE = messagetype('ELEMENTINSERT', {
  TARGET: stringtype(),
  ELEMENTS: arraytype()
});

var BOARDBUILDTYPE = messagetype('BOARDBUILD', {
  ID: stringtype(),
  PARENT: optionaltype(stringtype()),
  LABEL: optionaltype(stringtype()),
  GEO: optionaltype(objecttype())
});

var MODALBUILDTYPE = messagetype('MODALBUILD', {
  ID: stringtype(),
  PARENT: optionaltype(stringtype()),
  OPEN: anytype(),
  LABEL: optionaltype(stringtype()),
  GEO: optionaltype(objecttype())
});

function RENDERHANDLER_ELEMENTINSERT(ENV, ARGS) {
  var TARGET = document.getElementById(String(ARGS.TARGET));
  if (!TARGET && !DETACHEDELEMENTS[String(ARGS.TARGET)]) {
    return { RESPONSE: { ERROR: '[COMPOSITION] insert target absent: ' + String(ARGS.TARGET) } };
  }
  var INSERTED = [];
  var REFUSED = [];
  var PARENTDESCRIPTOR = DETACHEDELEMENTS[String(ARGS.TARGET)];
  var NESTED = !!PARENTDESCRIPTOR && !document.getElementById(String(ARGS.TARGET));
  var RAWFN = (typeof getrawelement === 'function') ? getrawelement : null;
  (Array.isArray(ARGS.ELEMENTS) ? ARGS.ELEMENTS : []).forEach(function (ITEM, INDEX) {
    var ENTRY = (ITEM && typeof ITEM === 'object') ? ITEM : { id: String(ITEM) };
    if (ENTRY.ref) {
      var NODE = RAWFN ? RAWFN(ENTRY.ref) : null;
      var WID = String(ENTRY.id || (NODE && NODE.id) || '');
      if (!NODE) {
        REFUSED.push({ index: INDEX, id: WID, reason: 'the written object is gone' });
        return;
      }
      if (WID.length === 0) {
        REFUSED.push({ index: INDEX, id: '', reason: 'a written object without an id' });
        return;
      }
      var PRIOR = document.getElementById(WID);
      if (PRIOR && PRIOR.parentNode && PRIOR !== NODE) PRIOR.parentNode.removeChild(PRIOR);
      if (NODE.parentNode) NODE.parentNode.removeChild(NODE);
      TARGET.appendChild(NODE);
      ATTACHEDIDS[WID] = String(TARGET.id);
      INSERTED.push(WID);
      return;
    }
    var ELEMENTID = String(ENTRY.id || '');
    var DESCRIPTOR = DETACHEDELEMENTS[ELEMENTID];
    if (!DESCRIPTOR) {
      REFUSED.push({
        index: INDEX, id: ELEMENTID, reason: ATTACHEDIDS[ELEMENTID]
          ? 'already attached to ' + String(ATTACHEDIDS[ELEMENTID])
          : 'no built object with that id'
      });
      return;
    }
    if (ATTACHEDIDS[String(DESCRIPTOR.id)]) {
      REFUSED.push({ index: INDEX, id: String(DESCRIPTOR.id), reason: 'already attached to '
        + String(ATTACHEDIDS[String(DESCRIPTOR.id)]) });
      return;
    }
    INSERTED.push(NESTED ? COMPNEST(PARENTDESCRIPTOR, DESCRIPTOR) : COMPATTACH(TARGET, DESCRIPTOR));
  });
  return { RESPONSE: {
    APPLIED: INSERTED.length, TARGETID: String(ARGS.TARGET), INSERTED: INSERTED,
    REFUSED: REFUSED, STARTED: []
  } };
}

function COMPCREATE(ID, TAG, PARENTID, ATTRS, STYLE) {
  var EXISTING = document.getElementById(ID);
  if (EXISTING) return EXISTING;
  var PARENT = (PARENTID && document.getElementById(PARENTID)) || document.body;
  if (!PARENT) return null;
  var NODE = document.createElement(TAG || 'div');
  NODE.id = ID;
  Object.keys(ATTRS || {}).forEach(function (KEY) { NODE.setAttribute(KEY, ATTRS[KEY]); });
  Object.keys(STYLE || {}).forEach(function (KEY) { NODE.style[KEY] = STYLE[KEY]; });
  PARENT.appendChild(NODE);
  return NODE;
}

function COMPBODYID() {
  var SHELL = document.getElementById('shellroot');
  return SHELL ? 'shellroot' : (document.body ? 'approot' : null);
}

var MODALSTATES = {};

function COMPSHOWN(MODALID) {
  return MODALSTATES[String(MODALID)] === true;
}

function COMPHIDE(MODALID, HIDE) {
  var HOSTID = String(MODALID) + '-host';
  var BACKDROPID = String(MODALID) + '-backdrop';
  var HOST = document.getElementById(HOSTID);
  var BACKDROP = document.getElementById(BACKDROPID);
  MODALSTATES[String(MODALID)] = !HIDE;
  if (HOST) {
    HOST.style.display = HIDE ? 'none' : 'block';
    HOST.setAttribute('aria-hidden', HIDE ? 'true' : 'false');
    if (!HIDE) { try { HOST.focus(); } catch (IGNORE) { } }
  }
  if (BACKDROP) BACKDROP.style.display = HIDE ? 'none' : 'block';
  var OPEN = 0;
  Object.keys(MODALSTATES).forEach(function (KEY) { if (MODALSTATES[KEY] === true) OPEN += 1; });
  var BACKGROUNDID = COMPBODYID();
  var BACKGROUND = BACKGROUNDID ? document.getElementById(BACKGROUNDID) : null;
  var INERTED = null;
  if (BACKGROUND && OPEN > 0) {
    BACKGROUND.setAttribute('inert', '');
    INERTED = BACKGROUNDID;
  } else if (BACKGROUND) {
    BACKGROUND.removeAttribute('inert');
  }
  return { host: HOSTID, backdrop: BACKDROPID, open: OPEN, inert: INERTED };
}

function RENDERHANDLER_BOARDBUILD(ENV, ARGS) {
  var NODE = COMPCREATE(String(ARGS.ID), 'div', ARGS.PARENT, null, ARGS.GEO || null);
  if (!NODE) return { RESPONSE: { ERROR: '[COMPOSITION] board parent absent: ' + String(ARGS.PARENT) } };
  if (ARGS.LABEL) NODE.setAttribute('aria-label', String(ARGS.LABEL));
  return { RESPONSE: {
    APPLIED: true, ID: String(ARGS.ID), ELEMENTID: String(ARGS.ID),
    PARTS: { container: String(ARGS.ID) }
  } };
}

function RENDERHANDLER_MODALBUILD(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var HOSTID = ID + '-host';
  var BACKDROPID = ID + '-backdrop';
  var CONTENTID = ID + '-content';
  var CLOSEID = ID + '-close';
  var WANTED = ARGS.OPEN !== false && ARGS.OPEN !== 'false';
  var HOST = COMPCREATE(HOSTID, 'div', ARGS.PARENT, { role: 'dialog', 'aria-modal': 'true', tabindex: '-1' },
    ARGS.PARENT ? { position: 'relative', display: 'block', width: '100%' }
                : { position: 'fixed', inset: '0', display: 'block', zIndex: '900' });
  if (!HOST) return { RESPONSE: { ERROR: '[COMPOSITION] modal host absent: ' + ID } };
  var BACKDROP = COMPCREATE(BACKDROPID, 'div', HOSTID, { 'aria-hidden': 'true' },
    { position: 'fixed', inset: '0', background: 'rgba(0, 0, 0, 0.62)', zIndex: '1' });
  var CONTENTSTYLE = { position: 'relative', zIndex: '2', boxSizing: 'border-box' };
  Object.keys(ARGS.GEO || {}).forEach(function (KEY) {
    CONTENTSTYLE[KEY] = (typeof ARGS.GEO[KEY] === 'number') ? String(ARGS.GEO[KEY]) + 'px' : String(ARGS.GEO[KEY]);
  });
  var CONTENT = COMPCREATE(CONTENTID, 'div', HOSTID, {}, CONTENTSTYLE);
  var CLOSE = COMPCREATE(CLOSEID, 'button', HOSTID, { type: 'button', 'aria-label': 'Close' },
    { position: 'absolute', top: '8px', right: '8px', zIndex: '3' });
  var CLOSEFN = function () { COMPHIDE(ID, true); };
  if (CLOSE) {
    CLOSE.textContent = '\u00d7';
    CLOSE.addEventListener('click', CLOSEFN);
    CONTENT.style.paddingTop = '44px';
  }
  if (BACKDROP) BACKDROP.addEventListener('click', CLOSEFN);
  HOST.addEventListener('keydown', function (EVENT) {
    if (EVENT && (EVENT.key === 'Escape' || EVENT.keyCode === 27)) CLOSEFN();
  });
  if (ARGS.LABEL) HOST.setAttribute('aria-label', String(ARGS.LABEL));
  COMPHIDE(ID, !WANTED);
  return { RESPONSE: {
    APPLIED: true, ID: ID, ELEMENTID: HOSTID,
    PARTS: { host: HOSTID, backdrop: BACKDROPID, content: CONTENTID, close: CLOSEID },
    OPENFN: function () { return Promise.resolve(COMPHIDE(ID, false)); },
    CLOSEFN: function () { return Promise.resolve(COMPHIDE(ID, true)); },
    SHOWNFN: function () { return COMPSHOWN(ID); },
    SHOWN: COMPSHOWN(ID)
  } };
}

function COMPSENDER(ID, KIND) {
  return function (BODY) {
    var ACTION = (BODY && BODY.ACTION) ? String(BODY.ACTION) : 'REFLECT';
    var TYPE = (ACTION === 'INSERT') ? 'ELEMENTINSERT' : (KIND === 'modal' ? 'MODALBUILD' : 'BOARDBUILD');
    if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', TYPE)) {
      throw COMPOSITIONERROR('message type not registered: ' + TYPE, 'composition-message', { TYPE: TYPE });
    }
    return sendandawait('RENDERACTOR', TYPE, { ID: ID, ACTION: ACTION },
      mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
  };
}

function COMPCONTAINER(KIND, TYPE, SUFFIX) {
  return function (MERGED, ID, SIG) {
    var PROPS = COMPPROPS(MERGED);
    var NAME = COMPNAME(PROPS, KIND, SIG, ID);
    if (KIND === 'modal') {
      if (PROPS.open === undefined) {
        throw COMPOSITIONERROR('block "' + String(ID) + '" must declare open: a modal says whether it starts open',
          'composition-argument', { BLOCKID: ID, ARGUMENT: 'open' });
      }
    }
    return function (env) {
      if (env[NAME] !== undefined) {
        throw COMPOSITIONERROR('objectname "' + NAME + '" is already bound in this pipeline',
          'composition-bound', { BLOCKID: ID, NAME: NAME });
      }
      var SURFACEID = COMPID(PROPS, env, SIG, ID, SUFFIX);
      var PARENT = COMPOSITIONOPTION(PROPS.parent, env, SIG);
      var LABEL = COMPOSITIONOPTION(PROPS.label, env, SIG);
      if (typeof LABEL !== 'string' && typeof PROPS.title === 'string') LABEL = PROPS.title;
      var PLACE = COMPGEOATTRS(COMPCARDPLACE(COMPOSITIONOPTION ? PROPS : PROPS));
      var PAYLOAD = {
        ID: SURFACEID,
        PARENT: (typeof PARENT === 'string' && PARENT.length > 0) ? PARENT : null,
        LABEL: (typeof LABEL === 'string' && LABEL.length > 0) ? LABEL : null,
        GEO: PLACE
      };
      if (KIND === 'modal') PAYLOAD.OPEN = COMPOSITIONOPTION(PROPS.open, env, SIG);
      if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', TYPE)) {
        throw COMPOSITIONERROR('message type not registered: ' + TYPE, 'composition-message', { TYPE: TYPE });
      }
      return sendandawait('RENDERACTOR', TYPE, PAYLOAD, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
        .then(function (REPLY) {
          if (REPLY && REPLY.ERROR !== undefined) {
            throw COMPOSITIONERROR(String(REPLY.ERROR), 'composition-failed', { ID: SURFACEID, RESPONSE: REPLY });
          }
          var SURFACE = (KIND === 'modal')
            ? ((REPLY.PARTS && REPLY.PARTS.content) || REPLY.ELEMENTID) : REPLY.ELEMENTID;
          var OBJECT = {
            id: SURFACEID, kind: KIND, parts: REPLY.PARTS || {}, element: SURFACE,
            send: COMPSENDER(SURFACEID, KIND), phase: 'live'
          };
          var OUT = {};
          OUT[NAME] = OBJECT;
          OUT[NAME + 'id'] = SURFACEID;
          OUT[NAME + 'element'] = SURFACE;
          OUT[NAME + 'host'] = REPLY.ELEMENTID;
          OUT[NAME + 'parts'] = REPLY.PARTS || {};
          if (KIND === 'modal') {
            OUT[NAME + 'open'] = REPLY.OPENFN || null;
            OUT[NAME + 'close'] = REPLY.CLOSEFN || null;
            OUT[NAME + 'shown'] = REPLY.SHOWNFN || null;
            OUT[NAME + 'isshown'] = REPLY.SHOWN === true;
          }
          return wrapblockresult(OUT, SIG);
        });
    };
  };
}

var COMPILERBOARD = COMPCONTAINER('board', 'BOARDBUILD', '-board');
var COMPILERMODAL = COMPCONTAINER('modal', 'MODALBUILD', '-modal');

function COMPILERINSERTELEMENT(MERGED, ID, SIG) {
  var PROPS = COMPPROPS(MERGED);
  var DECLARED = Object.keys(SIG.outputs || {});
  var OUTNAME = (typeof PROPS.objectname === 'string' && PROPS.objectname.length > 0)
    ? PROPS.objectname : (DECLARED.length === 1 ? DECLARED[0] : 'insertion');
  if (!Object.prototype.hasOwnProperty.call(SIG.outputs || {}, OUTNAME)) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" must declare ' + OUTNAME
      + ' as an output: an insertion is effectful, so its status has to reach the chain',
      'composition-outputs', { BLOCKID: ID, NAME: OUTNAME });
  }
  if (PROPS.target === undefined) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires target', 'composition-argument',
      { BLOCKID: ID, ARGUMENT: 'target' });
  }
  if (PROPS.elements === undefined) {
    throw COMPOSITIONERROR('block "' + String(ID) + '" requires elements', 'composition-argument',
      { BLOCKID: ID, ARGUMENT: 'elements' });
  }
  return function (env) {
    var TARGET = COMPOSITIONOPTION(PROPS.target, env, SIG);
    var TARGETID = (TARGET && typeof TARGET === 'object')
      ? String(TARGET.element || TARGET.id || '') : String(TARGET || '');
    if (TARGETID === '') {
      throw COMPOSITIONERROR('block "' + String(ID) + '" target must be a bound object or a non-empty id',
        'composition-argument', { BLOCKID: ID, ARGUMENT: 'target' });
    }
    var GIVEN = COMPOSITIONOPTION(PROPS.elements, env, SIG);
    if (!Array.isArray(GIVEN)) {
      throw COMPOSITIONERROR('block "' + String(ID) + '" elements must be an array of built objects or ids',
        'composition-argument', { BLOCKID: ID, ARGUMENT: 'elements' });
    }
    var ELEMENTS = GIVEN.reduce(function (ACC, ENTRY) {
      if (ENTRY && typeof ENTRY === 'object' && ENTRY.element) {
        return ACC.concat([{ id: String(ENTRY.id || ''), ref: ENTRY.element }]);
      }
      return ACC.concat([{ id: String((ENTRY && typeof ENTRY === 'object') ? ENTRY.id : ENTRY) }]);
    }, []);
    if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', 'ELEMENTINSERT')) {
      throw COMPOSITIONERROR('message type not registered: ELEMENTINSERT', 'composition-message', null);
    }
    return sendandawait('RENDERACTOR', 'ELEMENTINSERT', { TARGET: TARGETID, ELEMENTS: ELEMENTS },
      mailboxresolve('mailboxwaittimeout'), 'DOMRESULT').then(function (REPLY) {
        if (REPLY && REPLY.ERROR !== undefined) {
          throw COMPOSITIONERROR(String(REPLY.ERROR), 'composition-failed', { ID: ID, RESPONSE: REPLY });
        }
        var OUT = {};
        OUT[OUTNAME] = {
          applied: Number(REPLY.APPLIED || 0),
          targetid: String(REPLY.TARGETID || TARGETID),
          inserted: Array.isArray(REPLY.INSERTED) ? REPLY.INSERTED : [],
          refused: Array.isArray(REPLY.REFUSED) ? REPLY.REFUSED : [],
          started: Array.isArray(REPLY.STARTED) ? REPLY.STARTED : []
        };
        return wrapblockresult(OUT, SIG);
      });
  };
}

objectblock('maketext', [], {}, COMPILERMAKETEXT);
objectblock('maketitle', [], {}, COMPILERMAKETITLE);
objectblock('makebutton', [], {}, COMPILERMAKEBUTTON);
objectblock('makelabel', [], {}, COMPILERMAKELABEL);
objectblock('makeinput', [], {}, COMPILERMAKEINPUT);
objectblock('makeselect', [], {}, COMPILERMAKESELECT);
objectblock('makecard', [], {}, COMPILERMAKECARD);
objectblock('board', [], {}, COMPILERBOARD);
objectblock('modal', [], {}, COMPILERMODAL);
objectblock('insertelement', [], {}, COMPILERINSERTELEMENT);

REGISTERACTORMESSAGE('RENDERACTOR', ELEMENTINSERTTYPE, RENDERHANDLER_ELEMENTINSERT);
REGISTERACTORMESSAGE('RENDERACTOR', BOARDBUILDTYPE, RENDERHANDLER_BOARDBUILD);
REGISTERACTORMESSAGE('RENDERACTOR', MODALBUILDTYPE, RENDERHANDLER_MODALBUILD);
