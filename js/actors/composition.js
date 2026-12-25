/* Composition: element blocks and containers.
   An element block describes an element; the actor builds it detached; insertion mounts it.
   Nothing in this file renders markup for a consumer, and nothing stores objects by id. */

var COMPSHAPES = Object.freeze({ container: 'container', element: 'element', written: 'written' });
var COMPCONTAINERS = Object.freeze(['card', 'board', 'modal']);
var COMPINSERTABLE = Object.freeze(['card', 'text', 'title', 'button', 'label', 'input', 'select',
                                   'animation', 'writer']);
var COMPGROUNDTYPES = Object.freeze(['text', 'password', 'number', 'date', 'time', 'datetime-local', 'email', 'search']);
var MODALSTATES = {};

function COMPISTYPEABLE(KIND, LIST) {
  return LIST.reduce(function (HIT, ENTRY) { return HIT || ENTRY === KIND; }, false);
}

function COMPOSITIONERROR(DETAIL, KIND, EXTRA) {
  var FAILED = new Error('[COMPOSITION] ' + DETAIL);
  FAILED.diagnostic = { KIND: KIND || 'composition', DETAIL: DETAIL, EXTRA: EXTRA || null };
  return FAILED;
}

function COMPPROPS(MERGED) {
  return (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
}

function COMPOSITIONOPTION(VALUE, ENV, SIG) {
  return (typeof OPTIONVALUE === 'function') ? OPTIONVALUE(VALUE, ENV, SIG) : VALUE;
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

function COMPSPEC(KIND, TAG, PROPS) {
  var NUMBER = function (VALUE) { return (typeof VALUE === 'number' && isFinite(VALUE)) ? VALUE : null; };
  var SIZE = function (VALUE) {
    if (VALUE === undefined || VALUE === null) return null;
    if (typeof VALUE === 'string') return VALUE;
    return NUMBER(VALUE);
  };
  var px = function (VALUE) { return (typeof VALUE === 'number') ? String(VALUE) + 'px' : String(VALUE); };
  return {
    kind: KIND,
    tag: TAG,
    attrs: {
      name: PROPS.name, value: PROPS.value, type: PROPS.type, inputmode: PROPS.inputmode,
      step: PROPS.step, placeholder: PROPS.placeholder, autocomplete: PROPS.autocomplete, for: PROPS.for,
      label: PROPS.label
    },
    text: (typeof PROPS.text === 'string') ? PROPS.text : '',
    options: Array.isArray(PROPS.options) ? PROPS.options.slice() : null,
    level: (typeof PROPS.level === 'number') ? PROPS.level : null,
    place: {
      x: NUMBER(PROPS.x), y: NUMBER(PROPS.y),
      overlap: (Number(PROPS.overlap) === 1) ? 1 : 0,
      width: SIZE(PROPS.width), height: SIZE(PROPS.height),
      px: px
    }
  };
}

/* Escaping is this file's job, never a consumer body's: a value becomes text or an attribute here. */
function COMTESCAPE(VALUE) {
  return String(VALUE === undefined || VALUE === null ? '' : VALUE)
    .split('').reduce(function (ACC, CH) {
      return ACC + ((CH === '&') ? '&amp;' : (CH === '<') ? '&lt;' : (CH === '>') ? '&gt;'
        : (CH === '"') ? '&quot;' : (CH === "'") ? '&#39;' : CH);
    }, '');
}

function COMPATTRSTRING(ATTRS) {
  return Object.keys(ATTRS || {}).reduce(function (ACC, KEY) {
    var VALUE = ATTRS[KEY];
    if (VALUE === undefined || VALUE === null || VALUE === false || KEY === 'label') return ACC;
    if (VALUE === true) return ACC + ' ' + KEY + '="' + KEY + '"';
    return ACC + ' ' + KEY + '="' + COMTESCAPE(VALUE) + '"';
  }, '');
}

function COMPMARKUP(SPEC) {
  var OPEN = '<' + SPEC.tag + COMPATTRSTRING(SPEC.attrs);
  if (SPEC.kind === 'input') { return OPEN + ' />'; }
  if (SPEC.kind === 'select') {
    var OPTIONS = (SPEC.options || []).reduce(function (ACC, ENTRY) {
      var VALUE = (ENTRY && typeof ENTRY === 'object' && ENTRY.value !== undefined) ? ENTRY.value : ENTRY;
      var LABEL = (ENTRY && typeof ENTRY === 'object' && ENTRY.label !== undefined) ? ENTRY.label : ENTRY;
      return ACC + '<option value="' + COMTESCAPE(VALUE) + '">' + COMTESCAPE(LABEL) + '</option>';
    }, '');
    return OPEN + '>' + OPTIONS + '</' + SPEC.tag + '>';
  }
  if (SPEC.kind === 'card') { return OPEN + '></' + SPEC.tag + '>'; }
  return OPEN + '>' + COMTESCAPE(SPEC.text) + '</' + SPEC.tag + '>';
}

function COMPELEMENTCOMPILER(KIND, TAG, SUFFIX, CHECK) {
  return function (MERGED, ID, SIG) {
    var PROPS = COMPPROPS(MERGED);
    var NAME = COMPNAME(PROPS, KIND, SIG, ID);
    if (CHECK) CHECK(PROPS, SIG, ID);
    return function (env) {
      var SPEC = COMPSPEC(KIND, TAG, PROPS);
      var FORVALUE = COMPOSITIONOPTION(PROPS.for, env, SIG);
      if (FORVALUE && typeof FORVALUE === 'object') SPEC.attrs.for = String(FORVALUE.id || '');
      var LEVEL = COMPOSITIONOPTION(PROPS.level, env, SIG);
      if (KIND === 'title') {
        if (LEVEL !== 1 && LEVEL !== 2 && LEVEL !== 3) {
          throw COMPOSITIONERROR('block "' + String(ID) + '" level must be 1, 2 or 3', 'composition-argument',
            { BLOCKID: ID, ARGUMENT: 'level', RECEIVED: String(LEVEL) });
        }
        SPEC.tag = 'h' + LEVEL;
        SPEC.level = LEVEL;
      }
      if (KIND === 'button') SPEC.attrs.type = 'button';
      if (KIND === 'input') {
        var TYPE = COMPOSITIONOPTION(PROPS.type, env, SIG);
        SPEC.attrs.type = (COMPGROUNDTYPES.indexOf(TYPE) === -1) ? 'text' : TYPE;
        if (PROPS.required === true) SPEC.attrs.required = '';
      }
      var TEXT = COMPOSITIONOPTION(PROPS.text, env, SIG);
      if (typeof TEXT === 'string') SPEC.text = TEXT;
      var OPTIONS = COMPOSITIONOPTION(PROPS.options, env, SIG);
      if (Array.isArray(OPTIONS)) SPEC.options = OPTIONS.slice();
      var PLACE = COMPOSITIONOPTION(PROPS.place, env, SIG);
      if (PLACE && typeof PLACE === 'object') SPEC.place = PLACE;
      var MARKUP = COMPMARKUP(SPEC);
      var ELEMENTID = COMPID(PROPS, env, SIG, ID, SUFFIX);
      if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', 'ELEMENTBUILD')) {
        throw COMPOSITIONERROR('message type not registered: ELEMENTBUILD', 'composition-message', null);
      }
      return sendandawait('RENDERACTOR', 'ELEMENTBUILD', {
        ID: ELEMENTID, MARKUP: MARKUP, KIND: KIND
      }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT').then(function (BUILT) {
        if (!BUILT || typeof BUILT !== 'object' || BUILT.ERROR !== undefined) {
          throw COMPOSITIONERROR('element build failed for "' + ELEMENTID + '": '
            + String((BUILT && BUILT.ERROR) || 'no object returned'), 'composition-build',
            { BLOCKID: ID, KIND: KIND });
        }
        var OBJECT = {
          id: String(BUILT.ID), html: MARKUP, element: BUILT.REF, kind: KIND,
          shape: 'element', place: SPEC.place
        };
        var OUT = {};
        OUT[NAME] = OBJECT;
        OUT[NAME + 'id'] = OBJECT.id;
        OUT[NAME + 'html'] = MARKUP;
        return OUT;
      });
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

var ELEMENTBUILDTYPE = messagetype('ELEMENTBUILD', {
  ID: stringtype(),
  MARKUP: stringtype(),
  KIND: stringtype()
});
var ELEMENTINSERTTYPE = messagetype('ELEMENTINSERT', {
  TARGET: anytype(),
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

function COMPNODEFROM(MARKUP, ID) {
  var SCRATCH = document.createElement('div');
  SCRATCH.innerHTML = String(MARKUP);
  var NODE = (SCRATCH.children.length === 1) ? SCRATCH.children[0] : null;
  if (NODE === null) {
    NODE = document.createElement('div');
    NODE.innerHTML = String(MARKUP);
  }
  NODE.id = String(ID);
  return NODE;
}

function COMPRETRY(ENV, ARGS) {
  var REG = ENV.RENDER && ENV.RENDER.ACTORREGISTRY;
  var REFFN = (typeof createdomref === 'function') ? createdomref : function (E) { return E; };
  return { RESPONSE: { ID: String(ARGS.ID), REF: REFFN(COMPNODEFROM(ARGS.MARKUP, ARGS.ID), REG) } };
}

function RENDERHANDLER_ELEMENTBUILD(ENV, ARGS) {
  return WAITFORDOMREADY()
    .then(function () {
      if (typeof document === 'undefined' || !document.createElement) {
        return { RESPONSE: { ERROR: '[COMPOSITION] element build needs a document' } };
      }
      return COMPRETRY(ENV, ARGS);
    })
    .catch(function (ERR) { return { RESPONSE: { ERROR: ERR.message || String(ERR) } }; });
}

function COMPRETURN(VALUE, RAWFN) {
  if (VALUE && typeof VALUE.nodeType === 'number') return VALUE;
  if (typeof VALUE === 'string') return document.getElementById(VALUE);
  return RAWFN ? RAWFN(VALUE) : null;
}

function RENDERHANDLER_ELEMENTINSERT(ENV, ARGS) {
  var RAWLOOKUP = (typeof getrawelement === 'function') ? getrawelement : null;
  var TARGET = COMPRETURN(ARGS.TARGET, RAWLOOKUP);
  if (!TARGET) {
    return { RESPONSE: { ERROR: '[COMPOSITION] insert target absent: '
      + (typeof ARGS.TARGET === 'string' ? ARGS.TARGET : 'the given object') } };
  }
  var TARGETID = String(TARGET.id || ARGS.TARGET);
  var RAWFN = (typeof getrawelement === 'function') ? getrawelement : null;
  var INSERTED = [];
  var REFUSED = [];
  (Array.isArray(ARGS.ELEMENTS) ? ARGS.ELEMENTS : []).forEach(function (ITEM, INDEX) {
    var ENTRY = (ITEM && typeof ITEM === 'object') ? ITEM : null;
    if (ENTRY === null) {
      REFUSED.push({ index: INDEX, id: '', reason: 'an insertable is an object, never a bare id' });
      return;
    }
    var ID = String(ENTRY.id || '');
    if (!COMPISTYPEABLE(ENTRY.kind, COMPINSERTABLE)) {
      REFUSED.push({ index: INDEX, id: ID, reason: (ENTRY.kind ? String(ENTRY.kind) : 'untyped') + ' is not insertable' });
      return;
    }
    var NODE = (ENTRY.element && typeof ENTRY.element.nodeType === 'number')
      ? ENTRY.element : (RAWFN ? RAWFN(ENTRY.element) : null);
    if (!NODE) {
      REFUSED.push({ index: INDEX, id: ID, reason: 'the object carries no built node' });
      return;
    }
    if (ID.length === 0 && NODE.id) { ID = String(NODE.id); }
    if (ID.length === 0) {
      REFUSED.push({ index: INDEX, id: '', reason: 'the object carries no id' });
      return;
    }
    var PRIOR = document.getElementById(ID);
    if (PRIOR && PRIOR !== NODE && PRIOR.parentNode) { PRIOR.parentNode.removeChild(PRIOR); }
    if (NODE.parentNode) { NODE.parentNode.removeChild(NODE); }
    TARGET.appendChild(NODE);
    INSERTED.push(ID);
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

function COMPSHOWN(MODALID) {
  return MODALSTATES[String(MODALID)] === true;
}

function COMPHIDE(MODALID, HIDE) {
  MODALSTATES[String(MODALID)] = !HIDE;
  var HOSTID = String(MODALID) + '-host';
  var BACKDROPID = String(MODALID) + '-backdrop';
  var HOST = document.getElementById(HOSTID);
  var BACKDROP = document.getElementById(BACKDROPID);
  if (HOST) {
    HOST.style.display = HIDE ? 'none' : 'block';
    HOST.setAttribute('aria-hidden', HIDE ? 'true' : 'false');
    if (!HIDE) { try { HOST.focus(); } catch (IGNORE) { } }
  }
  if (BACKDROP) BACKDROP.style.display = HIDE ? 'none' : 'block';
  var OPEN = 0;
  Object.keys(MODALSTATES).forEach(function (KEY) { if (MODALSTATES[KEY] === true) { OPEN += 1; } });
  var BACKGROUNDID = COMPBODYID();
  var BACKGROUND = BACKGROUNDID ? document.getElementById(BACKGROUNDID) : null;
  var INERTED = null;
  if (BACKGROUND && OPEN > 0) { BACKGROUND.setAttribute('inert', ''); INERTED = BACKGROUNDID; }
  else if (BACKGROUND) { BACKGROUND.removeAttribute('inert'); }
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
    if (EVENT && (EVENT.key === 'Escape' || EVENT.keyCode === 27)) { CLOSEFN(); }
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
    var TYPE = (KIND === 'modal') ? 'MODALBUILD' : 'BOARDBUILD';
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
    if (KIND === 'modal' && PROPS.open === undefined) {
      throw COMPOSITIONERROR('block "' + String(ID) + '" must declare open: a modal says whether it starts open',
        'composition-argument', { BLOCKID: ID, ARGUMENT: 'open' });
    }
    return function (env) {
      if (env[NAME] !== undefined) {
        throw COMPOSITIONERROR('objectname "' + NAME + '" is already bound in this pipeline',
          'composition-bound', { BLOCKID: ID, NAME: NAME });
      }
      var SURFACEID = COMPID(PROPS, env, SIG, ID, SUFFIX);
      var PARENT = COMPOSITIONOPTION(PROPS.parent, env, SIG);
      var LABEL = COMPOSITIONOPTION(PROPS.label, env, SIG);
      if (typeof LABEL !== 'string' && typeof PROPS.title === 'string') { LABEL = PROPS.title; }
      var PLACE = COMPSPEC('place', 'div', PROPS).place;
      var GEO = {};
      if (PLACE.width !== null) { GEO.width = PLACE.width; }
      if (PLACE.height !== null) { GEO.height = PLACE.height; }
      var PAYLOAD = {
        ID: SURFACEID,
        PARENT: (typeof PARENT === 'string' && PARENT.length > 0) ? PARENT : null,
        LABEL: (typeof LABEL === 'string' && LABEL.length > 0) ? LABEL : null,
        GEO: GEO
      };
      if (KIND === 'modal') { PAYLOAD.OPEN = COMPOSITIONOPTION(PROPS.open, env, SIG); }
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
            id: SURFACEID, kind: KIND, shape: 'container', parts: REPLY.PARTS || {}, element: SURFACE,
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
    if (!TARGET || typeof TARGET !== 'object') {
      throw COMPOSITIONERROR('block "' + String(ID) + '" target must be a container object from the chain',
        'composition-kind', { BLOCKID: ID, RECEIVED: (TARGET === undefined ? 'undefined' : typeof TARGET) });
    }
    if (!COMPISTYPEABLE(TARGET.kind, COMPCONTAINERS)) {
      throw COMPOSITIONERROR('block "' + String(ID) + '" target is a ' + String(TARGET.kind)
        + ': only card, board and modal objects take children', 'composition-kind',
        { BLOCKID: ID, KIND: String(TARGET.kind), EXPECTED: COMPCONTAINERS.join(', ') });
    }
    var MOUNT = TARGET.element || TARGET.id;
    if (MOUNT === undefined || MOUNT === null || MOUNT === '') {
      throw COMPOSITIONERROR('block "' + String(ID) + '" target carries no mount point',
        'composition-argument', { BLOCKID: ID });
    }
    var TARGETID = (typeof MOUNT === 'string') ? MOUNT : String(TARGET.id || '');
    var GIVEN = COMPOSITIONOPTION(PROPS.elements, env, SIG);
    if (!Array.isArray(GIVEN)) {
      throw COMPOSITIONERROR('block "' + String(ID) + '" elements must be an array of built objects',
        'composition-argument', { BLOCKID: ID, ARGUMENT: 'elements' });
    }
    var ELEMENTS = GIVEN.reduce(function (ACC, ENTRY, INDEX) {
      if (!ENTRY || typeof ENTRY !== 'object') {
        throw COMPOSITIONERROR('block "' + String(ID) + '" elements[' + INDEX
          + '] is not a built object: objects travel as values, never as ids', 'composition-kind',
          { BLOCKID: ID, INDEX: INDEX });
      }
      var KIND = String(ENTRY.kind || '');
      if (!COMPISTYPEABLE(KIND, COMPINSERTABLE)) {
        throw COMPOSITIONERROR('block "' + String(ID) + '" elements[' + INDEX + '] is a '
          + (KIND.length > 0 ? KIND : 'object of unknown kind') + ': insertable kinds are '
          + COMPINSERTABLE.join(', '), 'composition-kind', { BLOCKID: ID, INDEX: INDEX, KIND: KIND });
      }
      return ACC.concat([{ id: String(ENTRY.id || ''), kind: KIND, element: ENTRY.element }]);
    }, []);
    if (typeof ACTORTYPEBOUND === 'function' && !ACTORTYPEBOUND('RENDERACTOR', 'ELEMENTINSERT')) {
      throw COMPOSITIONERROR('message type not registered: ELEMENTINSERT', 'composition-message', null);
    }
    return sendandawait('RENDERACTOR', 'ELEMENTINSERT', { TARGET: MOUNT, ELEMENTS: ELEMENTS },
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

REGISTERACTORMESSAGE('RENDERACTOR', ELEMENTBUILDTYPE, RENDERHANDLER_ELEMENTBUILD);
REGISTERACTORMESSAGE('RENDERACTOR', ELEMENTINSERTTYPE, RENDERHANDLER_ELEMENTINSERT);
REGISTERACTORMESSAGE('RENDERACTOR', BOARDBUILDTYPE, RENDERHANDLER_BOARDBUILD);
REGISTERACTORMESSAGE('RENDERACTOR', MODALBUILDTYPE, RENDERHANDLER_MODALBUILD);
