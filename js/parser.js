function makelib(src, provides) {
  return { src: src, provides: provides };
}

function makeprogram(src, provides) {
  return { src: src, provides: provides };
}

function makestage(id, control, attrs) {
  var stage = { element: 'STAGE', id: id, control: control, elements: [], token: GENERATETAG() };
  var a = attrs || {};
  Object.keys(a).forEach(function(k) {
    if (k === 'element' || k === 'token' || k === 'elements') return;
    stage[k] = a[k];
  });
  return stage;
}

// REF registry: a STAGE or BLOCK instance saved in a file and referred to by name.
// Encapsulated in a block so no bare global is exposed.
var REFREGISTRYBLOCK = { current: Object.freeze({}) };

function registerref(NAME, VALUE) {
  if (typeof NAME !== 'string' || NAME.length === 0) {
    throw new Error('[registerref] NAME must be a non-empty string');
  }
  if (!VALUE || typeof VALUE !== 'object' || (VALUE.element !== 'STAGE' && VALUE.element !== 'BLOCK')) {
    throw new Error('[registerref] VALUE must be a STAGE or BLOCK value');
  }
  var NEXT = {};
  Object.keys(REFREGISTRYBLOCK.current).forEach(function(k) { NEXT[k] = REFREGISTRYBLOCK.current[k]; });
  NEXT[NAME] = VALUE;
  REFREGISTRYBLOCK.current = Object.freeze(NEXT);
  return VALUE;
}

function getref(NAME) {
  if (typeof NAME !== 'string' || NAME.length === 0) return null;
  var CURRENT = REFREGISTRYBLOCK.current;
  return Object.prototype.hasOwnProperty.call(CURRENT, NAME) ? CURRENT[NAME] : null;
}

function hasref(NAME) {
  return getref(NAME) !== null;
}

function makeblockref(id, refname, attrs) {
  var b = makeblock(id || refname, 'ref', null, attrs);
  b.ref = refname;
  return b;
}

function makestageref(id, refname, attrs) {
  var stage = makestage(id || refname, null, attrs);
  stage.ref = refname;
  return stage;
}

function makeblock(id, type, behaviour, attrs) {
  var a = attrs || {};
  var b = {};
  Object.keys(a).forEach(function(k) { b[k] = a[k]; });
  b.element = 'BLOCK';
  b.id = id;
  b.type = type;
  b.token = GENERATETAG();
  if (behaviour !== null && behaviour !== undefined) b.behaviour = behaviour;
  return b;
}

function makegenerator(type, wrapped, behaviour, attrs) {
  if (!wrapped || wrapped.element !== 'BLOCK') {
    throw new Error('[makegenerator] wrapped must be a block value');
  }
  if (typeof behaviour !== 'function') {
    throw new Error('[makegenerator] behaviour must be a function');
  }
  var a = attrs || {};
  var b = {};
  Object.keys(a).forEach(function(k) { b[k] = a[k]; });
  b.element = 'BLOCK';
  b.id = (wrapped.id || 'unknown') + type;
  b.type = type;
  b.token = GENERATETAG();
  b.behaviour = behaviour;
  b.wrapped = wrapped;

  b.outputs = wrapped.outputs;
  return b;
}

function makepipelineelement(id, childstate, attrs) {
  var a = attrs || {};
  var b = { element: 'PIPELINE', id: id, childstate: childstate };
  Object.keys(a).forEach(function(k) { b[k] = a[k]; });
  return b;
}

function pipeline(type, name, options) {
  var opts = options || {};
  var dnaconstants = creatednaserializerconstants();
  var compilerconstants = makecompilerconstants(opts);
  return {
    type: type,
    name: name,
    libs: [],
    programs: [],
    elements: [],
    env: opts.baseenv || {},
    compileonly: opts.compileonly === true,
    pending: null,
    compilerconstants: compilerconstants,
    dnaconstants: dnaconstants,
    compileroptions: opts
  };
}

// Shared immutable node helpers used by the stage/block builders.
function shallowclone(node) {
  return cloneobj(node || {});
}

function appendelement(node, child) {
  var next = shallowclone(node);
  next.elements = (node.elements || []).concat([child]);
  return next;
}

function pipelinewith(p, elements) {
  var next = shallowclone(p);
  next.elements = elements;
  return next;
}

function appendat(elements, level, i, child) {
  if (i >= level.length) return elements.concat([child]);
  var idx = level[i];
  var target = elements[idx];
  if (!target || !target.elements) {
    throw new Error('[append] path does not address a node with an elements array');
  }
  return elements.map(function(node, j) {
    if (j !== idx) return node;
    var extended = shallowclone(node);
    extended.elements = appendat(node.elements, level, i + 1, child);
    return extended;
  });
}

function nodeat(p, path) {
  return nodeatat(p, path, 0);
}

function nodeatat(node, path, index) {
  if (index >= path.length) return node;
  return nodeatat(node.elements[path[index]], path, index + 1);
}

function appendstage() {
  if (arguments.length === 2) {
    var stage = arguments[0];
    var child = arguments[1];
    if (!stage || stage.element !== 'STAGE') {
      throw new Error('[appendstage] first argument must be a stage value');
    }
    if (!child || child.element !== 'STAGE') {
      throw new Error('[appendstage] second argument must be a stage value');
    }
    return appendelement(stage, child);
  }
  if (arguments.length === 3) {
    return execappend(arguments[0], arguments[1], arguments[2]);
  }
  throw new Error('[appendstage] expects 2 or 3 arguments, received ' + arguments.length);
}

function execappend(p, parentref, stage) {
  if (!p || typeof p !== 'object' || !Array.isArray(p.elements)) {
    throw new Error('[execappend] first argument must be a pipeline value');
  }
  if (!stage || stage.element !== 'STAGE') {
    throw new Error('[execappend] third argument must be a stage value');
  }

  var attached;
  if (parentref === null || parentref === undefined) {
    attached = pipelinewith(p, (p.elements || []).concat([stage]));
  } else {
    if (!parentref.token) {
      throw new Error('[execappend] parentref must be a stage value carrying a token');
    }
    var rebuilt = insertchildbytoken(p, parentref.token, stage);
    if (rebuilt === p) {
      throw new Error('[execappend] parentref token not found in pipeline: ' + parentref.token);
    }
    attached = rebuilt;
  }

  return attached;
}

function insertchildbytoken(node, parenttoken, child) {
  if (!node || typeof node !== 'object') return node;
  if (node.element === 'STAGE' && node.token === parenttoken) {
    return appendelement(node, child);
  }
  var children = node.elements;
  if (!Array.isArray(children)) return node;
  var nextchildren = children.map(function(c) { return insertchildbytoken(c, parenttoken, child); });
  var haschange = nextchildren.some(function (c, idx) { return c !== children[idx]; });
  if (!haschange) return node;
  var nextnode = shallowclone(node);
  nextnode.elements = nextchildren;
  return nextnode;
}

function appendblock(stage, block) {
  if (!stage || stage.element !== 'STAGE') {
    throw new Error('[appendblock] first argument must be a stage value');
  }
  if (!block || block.element !== 'BLOCK') {
    throw new Error('[appendblock] second argument must be a block value');
  }
  return appendelement(stage, block);
}

function appendpipelineelement(p, level, child) {
  if (level.length === 0) {
    throw new Error('[appendpipelineelement] level must address a stage (not the pipeline root)');
  }
  if (child.element !== 'PIPELINE') {
    throw new Error('[appendpipelineelement] child must be a pipelineelement value');
  }
  return pipelinewith(p, appendat(p.elements, level, 0, child));
}

function appendlib(p, parent, child) {
  if (parent !== null) {
    throw new Error('[appendlib] libs attach only at pipeline level (parent must be null)');
  }
  var next = shallowclone(p);
  next.libs = p.libs.concat([child]);
  return next;
}

function appendprogram(p, parent, child) {
  if (parent !== null) {
    throw new Error('[appendprogram] programs attach only at pipeline level (parent must be null)');
  }
  var next = shallowclone(p);
  next.programs = p.programs.concat([child]);
  return next;
}

function cloneobject(obj) {
  return cloneobj(obj || {});
}

function stripquotes(str) {
  return str.split('').reduce(function(out, ch) {
    return ch !== '"' && ch !== "'" ? out + ch : out;
  }, '');
}

function splitpathsegments(pathstr) {
  function scan(i, current, parts) {
    if (i >= pathstr.length) {
      if (current) parts.push(current);
      return parts;
    }
    var ch = pathstr.charAt(i);
    if (ch === '[' || ch === ']' || ch === '.') {
      if (current) parts.push(current);
      return scan(i + 1, '', parts);
    }
    return scan(i + 1, current + ch, parts);
  }
  return scan(0, '', []);
}

function containspathaccessorchars(str) {
  return str.split('').reduce(function(found, c) {
    return found || c === '.' || c === '[' || c === ']';
  }, false);
}

function compilepathaccessor(pathstr) {
  if (typeof pathstr !== 'string') {
    return function() { return pathstr; };
  }
  var segments = pathstr.split('.').reduce(function(acc, dotpart) {
    return acc.concat(splitpathsegments(dotpart).map(function(seg) { return stripquotes(seg); }));
  }, []);
  return function(env) {
    return segments.reduce(function(curr, key) { return (curr != null ? curr[key] : undefined); }, env);
  };
}

function setblockcompilertools(tools) {
  if (!tools || typeof tools !== 'object') return;
  if (typeof tools.parsesource === 'function') blockcompilertools.parsesource = tools.parsesource;
}

function createpersistentelementwrapper(compiledelement, elementdef, stagepath, pipelinename, options) {
  var elementid = elementdef.id || compiledelement.id || 'elementunknown';
  function wrapper(env) {
    var path = stagepath;
    var execenv = env;
    var executor = function(executioncontext) {
      var effectiveenv = executioncontext.ENV || execenv;
      return compiledelement(effectiveenv);
    };
    var blockinputs = elementdef && elementdef.inputs ? elementdef.inputs : [];
    var blockoutputs = elementdef && elementdef.outputs ? elementdef.outputs : {};
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'submitting element:', elementid, 'pipeline:', pipelinename, 'stagepath:', JSON.stringify(stagepath));
    var tag = GENERATETAG();
    var descriptor = {
      PIPELINEID: pipelinename,
      PATH: path,
      ELEMENTID: elementid,
      ENV: execenv,
      SIGNATURE: { INPUTS: blockinputs, OUTPUTS: blockoutputs },
      EXECUTOR: executor,
      PROPERTIES: elementdef || {},
      ORIGIN: compiledelement.origin || null,
      TOKEN: elementdef.token || null
    };

    var waitduration = (elementdef && typeof elementdef.timeout === 'number' && elementdef.timeout > 0)
      ? elementdef.timeout
      : mailboxresolve('mailboxwaittimeout');
    var catchtimeout = (elementdef && elementdef.catchtimeout === true);

    var SUBMISSIONTYPES = EXECUTIONACTORSUBMISSIONTYPES();
    return exchange('EXECUTIONACTOR', SUBMISSIONTYPES.ELEMENT, descriptor, waitduration, SUBMISSIONTYPES.RESPONSE, tag)
      .then(function(mailboxmessage) {

        var isEnvelope = (mailboxmessage && typeof mailboxmessage === 'object' && mailboxmessage.PAYLOAD && typeof mailboxmessage.PAYLOAD === 'object');
        var carrier = isEnvelope ? mailboxmessage.PAYLOAD : (mailboxmessage || {});
        var outer = (carrier.RESULT !== undefined) ? carrier.RESULT : ((carrier.result !== undefined) ? carrier.result : carrier);
        var result = (outer && typeof outer === 'object' && outer.RESULT !== undefined) ? outer.RESULT : ((outer && typeof outer === 'object' && outer.result !== undefined) ? outer.result : outer);
        if (result && typeof result === 'object' && result.ERROR !== undefined) {
          var failurediagnostic = (result.ERROR && typeof result.ERROR === 'object' && result.ERROR.DIAGNOSTIC)
            ? result.ERROR.DIAGNOSTIC
            : {};
          var failuremessage = (result.ERROR && typeof result.ERROR === 'object' && typeof result.ERROR.MESSAGE === 'string')
            ? result.ERROR.MESSAGE
            : (typeof result.ERROR === 'string'
                ? result.ERROR
                : (result.ERROR && typeof result.ERROR.message === 'string'
                    ? result.ERROR.message
                    : String(result.ERROR)));
          var failureError = new Error(failuremessage);
          failureError.diagnostic = failureError.diagnostic || {};
          failureError.diagnostic.BLOCKID = elementid;
          failureError.diagnostic.PIPELINEID = pipelinename;
          failureError.diagnostic.TASKID = result.TASKID || null;
          ['RETRYTOKEN', 'CONTINUATION', 'KIND', 'PHASE', 'STATUS', 'CODE', 'MESSAGE', 'CONTEXT', 'CONTRACT_FAIL', 'values', 'table'].forEach(function (K) {
            if (failurediagnostic[K] !== undefined) failureError.diagnostic[K] = failurediagnostic[K];
          });
          throw failureError;
        }
        var outputkeys = Object.keys(blockoutputs || {});
        var iscarrier = (result !== null && typeof result === 'object' && !Array.isArray(result));
        var carrierkind = (result === null) ? 'null' : (Array.isArray(result) ? 'array' : typeof result);
        if (outputkeys.length > 0 && iscarrier !== true) {
          var carriererr = new Error('block "' + elementid + '" declared outputs [' +
            outputkeys.join(', ') + '] but returned ' + carrierkind);
          carriererr.diagnostic = {
            KIND: 'output-carrier-not-object',
            ELEMENTID: elementid,
            DECLARED: outputkeys.slice(),
            OBSERVED: carrierkind
          };
          throw carriererr;
        }
        var carriershape = (iscarrier === true && outputkeys.length === 1 &&
          result[outputkeys[0]] === undefined)
          ? wrapblockresult(result, { outputs: blockoutputs })
          : result;
        var demandkeys = outputkeys.filter(function(k) {
          return iscarrier === true && carriershape[k] !== undefined;
        });
        var mapped = mapoutputs(carriershape, demandkeys);
        Object.keys(mapped).forEach(function(k) { execenv[k] = mapped[k]; });
        logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'element completed:', elementid, 'pipeline:', pipelinename);
        return result;
      })
      .catch(function(err) {
        if (err && typeof err === 'object') {
          if (!err.diagnostic || typeof err.diagnostic !== 'object') {
            err.diagnostic = {};
          }
          if (err.diagnostic.PIPELINEID === undefined) err.diagnostic.PIPELINEID = pipelinename;
          if (err.diagnostic.STAGEPATH === undefined) err.diagnostic.STAGEPATH = stagepath;
          if (err.diagnostic.ELEMENTID === undefined) err.diagnostic.ELEMENTID = elementid;
        }

        var istimeout = catchtimeout
          && err
          && err.diagnostic
          && err.diagnostic.KIND === 'mailbox-wait-timeout';
        if (!istimeout) throw err;
        var timeoutenv = { ERROR: 'timeout', TAG: tag, KIND: 'mailbox-wait-timeout' };
        var outputkeys2 = Object.keys(blockoutputs || {});
        outputkeys2.forEach(function(k) { execenv[k] = timeoutenv; });
        logwarn(blockcompilerstate, '[BLOCKCOMPILER]', 'element timed out (caught):', elementid, 'pipeline:', pipelinename);
        return timeoutenv;
      });
  }
  wrapper.id = elementid;
  wrapper.kind = 'element';
  if (compiledelement.blockmeta) wrapper.blockmeta = compiledelement.blockmeta;
  return wrapper;
}
// TYPED BLOCK PARAMETER DECLARATIONS for the core block types.
var COREBLOCKPARAMS = {
  fn: blockparams('object', ['behaviour', 'inputs', 'outputs', 'deps'], { behaviour: 'function', inputs: 'array', outputs: 'object', deps: 'array' }),
  fnencapsulation: blockparams('object', ['name', 'behaviour', 'inputs', 'returns', 'deps'], { name: 'string', behaviour: 'function', inputs: 'array', returns: 'object', deps: 'array' }),
  api: blockparams('object', ['route', 'router', 'method', 'mapping', 'validate'], { route: 'string', router: 'string', method: 'string', mapping: 'object', validate: 'function' }),
  fetch: blockparams('object', ['endpoint', 'method', 'mapping', 'validate'], { endpoint: 'string', method: 'string', mapping: 'object', validate: 'function' }),
  writer: blockparams('object', ['behaviour', 'inputs', 'outputs', 'deps', 'transformers', 'targetlabel', 'replace'], { behaviour: 'function', inputs: 'array', outputs: 'object', deps: 'array', transformers: 'object', targetlabel: 'string', replace: 'boolean' }),
  canonical: blockparams('object', ['behaviour', 'rules', 'formats'], { behaviour: 'function', rules: 'object', formats: 'array' }),
  io: blockparams('object', ['behaviour', 'inputs', 'outputs'], { behaviour: 'function', inputs: 'array', outputs: 'object' }),
  domquery: blockparams('object', ['command'], { command: 'object' }),
  crypto: blockparams('object', ['bytes', 'outputs'], { bytes: 'number', outputs: 'object' }),
  wait: blockparams('object', ['ms', 'outputs'], { ms: 'number', outputs: 'object' }),
  executionquery: blockparams('object', ['command', 'args'], { command: 'object', args: 'object' }),
  loader: blockparams('object', ['behaviour', 'interval', 'timeout', 'markup', 'inputs'], { behaviour: 'function', interval: 'number', timeout: 'number', markup: 'string', inputs: 'array' }),
  captureerror: blockparams('object', ['policy'], { policy: 'function' }),
  theory: blockparams('object', ['theories'], { theories: 'array' }),
  assertion: blockparams('object', ['assertions', 'mode'], { assertions: 'object', mode: 'string' })
};

function makecompilerconstants(options) {
  var constants = createblockcompilerconstants();
  var dnaconstants = creatednaserializerconstants();
  var coreCompilers = createblockcompilers(constants.blocktypes, constants.inheritedkeys);
  var coreAnalyzers = createblockanalyzers(constants.blocktypes, dnaconstants);
  var registered = getblockinterfaces();
  var interfaces = {};
  Object.keys(constants.blocktypes).forEach(function (TYPE) {
    interfaces[TYPE] = makeblockinterface(TYPE, {
      params: COREBLOCKPARAMS[TYPE] || blockparams('object', [], {}),
      analyze: coreAnalyzers[TYPE] || null,
      compile: coreCompilers[TYPE]
    });
  });
  Object.keys(registered).forEach(function (TYPE) { interfaces[TYPE] = registered[TYPE]; });
  return {
    blocktypes: constants.blocktypes,
    inheritedkeys: constants.inheritedkeys,
    interfaces: Object.freeze(interfaces)
  };
}

// Resolve  against the encapsulated REFREGISTRYBLOCK: a saved BLOCK value
// in another file is merged with the referencing block's overrides (id/inputs/outputs/attrs).
function resolveblockref(block) {
  if (!block || typeof block.ref !== 'string' || block.ref.length === 0) return block;
  var REFD = (typeof getref === 'function') ? getref(block.ref) : null;
  if (!REFD || REFD.element !== 'BLOCK') return block;
  var MERGED = {};
  Object.keys(REFD).forEach(function(k) {
    if (k !== 'element' && k !== 'token') MERGED[k] = REFD[k];
  });
  Object.keys(block).forEach(function(k) {
    if (k === 'element' || k === 'token' || k === 'ref') return;
    if (block[k] !== undefined) MERGED[k] = block[k];
  });
  MERGED.element = 'BLOCK';
  MERGED.token = block.token || REFD.token;
  MERGED.ref = block.ref;
  MERGED.id = block.id || REFD.id;
  MERGED.type = (block.type && block.type !== 'ref') ? block.type : REFD.type;
  MERGED.behaviour = (typeof block.behaviour === 'function') ? block.behaviour : REFD.behaviour;
  MERGED.inputs = (block.inputs !== undefined) ? block.inputs : REFD.inputs;
  MERGED.outputs = (block.outputs !== undefined) ? block.outputs : REFD.outputs;
  return MERGED;
}

function compileblock(block, inherited, constants, options) {
  if (inherited === undefined) inherited = {};
  if (options && options.tools) setblockcompilertools(options.tools);
  block = resolveblockref(block);

  if (typeof block.behaviour !== 'function' && options && options.strictrefonly === true) {
    var haslegacyfn = typeof block.fn === 'function';
    if (haslegacyfn) {
      throw new Error('[compileblock] P5 violation: block "' + (block.id || 'unknown') +
        '" uses inline fn:; the target program model requires behaviour: <exposed function>');
    }
  }

  if (block.ref && typeof block.ref === 'string' && typeof block.behaviour !== 'function') {
    var refTarget = (typeof window !== 'undefined') ? window[block.ref] : (typeof globalThis !== 'undefined' ? globalThis[block.ref] : undefined);
    if (typeof refTarget === 'function') block.behaviour = refTarget;
  }

  var iface = constants.interfaces[block.type];
  if (!iface) throw new Error('[compileblock] Unknown block type: ' + block.type);
  validateblockparams(iface, block);
  if (iface.analyze) {
    var check = iface.analyze(block);
    if (!check.valid) throw new Error('[compileblock] Analysis failed: ' + check.errors.join(', '));
  }
  var blockio = { inputs: block.inputs || [], outputs: block.outputs || {} };
  var compiled = iface.compile(block, block.id, blockio, inherited, options);
  if (iface.sync === true) return compiled;
  if (typeof compiled !== 'function') {
    throw new Error('[compileblock] compiler "' + block.type + '" returned no compiled function for block "' + (block.id || 'unknown') + '"');
  }
  var kind = (typeof compiled.kind === 'string' && compiled.kind.length > 0) ? compiled.kind : block.type;
  return wrapcompiledfn(compiled, kind, block.id);
}

function txmdheading(line) {
    var i = 0;
    while (i < line.length && line.charAt(i) === '#') i++;
    if (i === 0 || i > 6) return null;
    if (i < line.length && line.charAt(i) !== ' ') return null;
    return { level: i, text: line.slice(i + 1) };
}

function txmdlines(text) {
    var lines = String(text === undefined || text === null ? '' : text).split('\n');
    var out = [];
    var fenced = false;
    lines.forEach(function (line) {
        var j = 0;
        while (j < line.length && line.charAt(j) === ' ') j++;
        var t = line.slice(j);
        if (t.slice(0, 3) === '```') { fenced = !fenced; out.push({ tag: '', text: line }); return; }
        if (fenced) { out.push({ tag: '', text: line }); return; }
        var h = txmdheading(t);
        if (h) { out.push({ tag: 'h' + String(h.level), text: h.text }); return; }
        out.push({ tag: '', text: line });
    });
    return out;
}

function txstructuredkey(text) {
    var s = String(text === undefined || text === null ? '' : text);
    var at = s.indexOf('[{');
    if (at === -1) at = s.indexOf('":[');
    if (at === -1) return { structured: false, label: s };
    var prefix = s.slice(0, at);
    var j = prefix.length;
    while (j > 0 && prefix.charAt(j - 1) === ' ') j--;
    return { structured: true, label: prefix.slice(0, j) };
}

function txkeynormal(text) {
    var s = String(text === undefined || text === null ? '' : text);
    var ks = txstructuredkey(s);
    if (!ks.structured) return s.trim();
    var lab = ks.label.trim();
    while (lab.length > 0) {
        var c = lab.charAt(lab.length - 1);
        if (c === '"' || c === ':' || c === ' ' || c === '[') lab = lab.slice(0, -1).trim();
        else break;
    }
    while (lab.length > 0 && lab.charAt(0) === '"') lab = lab.slice(1).trim();
    return lab.length > 0 ? lab : 'field';
}

function txispairtag(n) {
    var t = txtag(n);
    return t === 'dt' || t === 'dd';
}

function txallpairchildren(el) {
    var sig = txsignificantkids(txkids(el));
    if (sig.length === 0) return false;
    for (var i = 0; i < sig.length; i++) {
        if (txnodekind(sig[i]) !== 'element' || !txispairtag(sig[i])) return false;
    }
    return true;
}

function txiswhitespacetextnode(n) {
    if (txnodekind(n) !== 'text') return false;
    return String(txtextof(n)).trim().length === 0;
}

function txsignificantkids(children) {
    var out = [];
    var list = Array.isArray(children) ? children : [];
    for (var i = 0; i < list.length; i++) {
        if (!txiswhitespacetextnode(list[i])) out.push(list[i]);
    }
    return out;
}

function txsignificantnextindex(children, i) {
    var list = Array.isArray(children) ? children : [];
    for (var j = i + 1; j < list.length; j++) {
        if (!txiswhitespacetextnode(list[j])) return j;
    }
    return -1;
}

function txsignificantnext(children, i) {
    var at = txsignificantnextindex(children, i);
    return at === -1 ? null : children[at];
}

function txatomparts(part) {
    var level = 0;
    if (typeof part.tag === 'string' && part.tag.length > 1 && part.tag.charAt(0) === 'h') {
        level = Number(part.tag.slice(1));
        if (!(level > 0 && level < 7)) level = 0;
    }
    return { level: level, text: part.text };
}

function txemitrun(atoms, baseattrs) {
    var kids = [];
    var any = false;
    for (var i = 0; i < atoms.length; i++) {
        if (atoms[i].node !== undefined) { kids.push(atoms[i].node); any = true; continue; }
        if (String(atoms[i].text).length > 0) { kids.push(txtext(atoms[i].text)); any = true; }
    }
    if (!any) return null;
    return txelem('p', txmark(baseattrs, 'splitmd'), kids);
}

function txemitheading(atom, parenttag) {
    var h = txelem('h' + String(atom.level), txmark({}, 'splitmd'), [txtext(atom.text)]);
    if (parenttag === 'ul' || parenttag === 'ol') return txelem('li', txmark({}, 'splitmd'), [h]);
    return h;
}

function txsplitblock(children, baseattrs, parenttag) {
    var atoms = [];
    var i;
    for (i = 0; i < children.length; i++) {
        var c = children[i];
        if (txnodekind(c) === 'text') {
            var parts = txmdlines(c.text);
            for (var j = 0; j < parts.length; j++) atoms.push(txatomparts(parts[j]));
        } else {
            atoms.push({ level: 0, node: c });
        }
    }
    var blocks = [];
    var run = [];
    function flush() {
        var p = txemitrun(run, baseattrs);
        if (p !== null) blocks.push(p);
        run = [];
    }
    for (i = 0; i < atoms.length; i++) {
        if (atoms[i].level > 0) {
            flush();
            blocks.push(txemitheading(atoms[i], parenttag));
        } else {
            run.push(atoms[i]);
        }
    }
    flush();
    return blocks;
}

function txexandsplitmd(children, parenttag) {
    var out = [];
    var list = Array.isArray(children) ? children : [];
    for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (txmarked(c)) { out.push(c); continue; }
        if (txnodekind(c) === 'text') {
            var parts = txmdlines(c.text);
            var any = false;
            for (var j = 0; j < parts.length; j++) if (parts[j].tag) any = true;
            if (!any) { out.push(c); continue; }
            var blocks = txsplitblock([c], {}, parenttag);
            for (var k = 0; k < blocks.length; k++) out.push(blocks[k]);
            continue;
        }
        if (txtag(c) === 'p') {
            var inner = txkids(c);
            var holds = false;
            for (var m = 0; m < inner.length; m++) {
                if (txnodekind(inner[m]) !== 'text') continue;
                var ip = txmdlines(inner[m].text);
                for (var n = 0; n < ip.length; n++) if (ip[n].tag) holds = true;
            }
            if (holds) {
                var pblocks = txsplitblock(inner, c.attrs, parenttag);
                for (var q = 0; q < pblocks.length; q++) out.push(pblocks[q]);
                continue;
            }
        }
        out.push(c);
    }
    return out;
}

function txliftrun(children, parenttag) {
    var out = [];
    for (var i = 0; i < children.length; i++) {
        var c = children[i];
        var ni = txsignificantnextindex(children, i);
        var next = ni === -1 ? null : children[ni];
        var ctag = txtag(c);
        var ntag = next ? txtag(next) : '';
        if (!txmarked(c) && ctag === 'p' && next !== null && (ntag === 'ul' || ntag === 'ol')) {
            var label = txtextof(c).trim();
            if (label.length > 0 && label.length <= 120) {
                if (parenttag === 'ul' || parenttag === 'ol') {
                    out.push(txelem('li', txmark({}, 'lift'), [
                        txelem('div', txmark({ 'class': 'tx-section' }, 'lift'), [
                            txelem('p', txmark({ 'class': 'tx-label' }, 'lift'), [txtext(label)]),
                            next
                        ])
                    ]));
                } else {
                    out.push(txelem('div', txmark({ 'class': 'tx-section' }, 'lift'), [
                        txelem('p', txmark({ 'class': 'tx-label' }, 'lift'), [txtext(label)]),
                        next
                    ]));
                }
                i = ni;
                continue;
            }
        }
        out.push(c);
    }
    return out;
}

function txgrouprun(children) {
    var out = [];
    var i = 0;
    while (i < children.length) {
        var c = children[i];
        var ctag = txtag(c);
        var runnable = (ctag === 'dl' || ctag === 'div');
        if (!runnable || txmarked(c)) { out.push(c); i++; continue; }
        var run = [c];
        var j = i + 1;
        while (j < children.length) {
            if (txiswhitespacetextnode(children[j])) { j++; continue; }
            if (txtag(children[j]) === ctag && !txmarked(children[j])) { run.push(children[j]); j++; continue; }
            break;
        }
        if (run.length >= 2) {
            out.push(txelem('div', txmark({ 'class': 'tx-group' }, 'group'), run));
            i = j;
            continue;
        }
        out.push(c);
        i++;
    }
    return out;
}

function txwalkchildren(children) {
    var out = [];
    children.forEach(function (c) { out.push(txwalk(c)); });
    return out;
}

function txwalk(n) {
    if (txnodekind(n) === 'text') return n;
    if (txmarked(n)) return n;
    var el = txelem(n.tag, n.attrs, txwalkchildren(txkids(n)));
    return el;
}

function txapplydeep(n, fn, parenttag) {
    if (txnodekind(n) !== 'element') return n;
    var kids = [];
    txkids(n).forEach(function (c) {
        kids.push(txnodekind(c) === 'element' ? txapplydeep(c, fn, txtag(n)) : c);
    });
    return fn(txelem(n.tag, n.attrs, kids), parenttag);
}

function txstandaloneline(n, siblings, i) {
    var text = txtextof(n).trim();
    if (text.length === 0) return false;
    if (text.length > TXSTANDALONEMAXCHARS) return false;
    if (txstructuredkey(text).structured) return false;
    var next = txsignificantnext(siblings, i);
    if (next === null) return false;
    if (txnodekind(next) !== 'element') return false;
    var t = txtag(next);
    return t !== 'ul' && t !== 'ol';
}

function txretagrun(children) {
    var out = [];
    var list = Array.isArray(children) ? children : [];
    for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (!txmarked(c) && txtag(c) === 'p' && txstandaloneline(c, list, i)) {
            var inner = txkids(c);
            var carriesheading = false;
            for (var j = 0; j < inner.length; j++) {
                if (txnodekind(inner[j]) === 'element' && txisheadingtag(txtag(inner[j]))) {
                    carriesheading = true;
                    break;
                }
            }
            if (carriesheading) {
                out.push(c);
                continue;
            }
            out.push(txelem('h3', txmark(txattrs(c), 'retag'), txkids(c)));
            continue;
        }
        out.push(c);
    }
    return out;
}

var TXVERBS = Object.freeze({

    splitmd: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (txmarked(el)) return el;
            if (parent === 'dd') return el;
            return txelem(el.tag, el.attrs, txexandsplitmd(el.children, el.tag));
        });
    },

    pairwrap: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (parent === 'dl') return el;
            if (!txmarked(el) && el.tag === 'div' && txallpairchildren(el)) {
                return txelem('dl', txmark(el.attrs, 'pairwrap'), txsignificantkids(el.children));
            }
            return el;
        });
    },

    keystrip: function (tree) {
        return txapplydeep(tree, function (el) {
            if (txmarked(el)) return el;
            if (el.tag !== 'dl' && el.tag !== 'div') return el;
            var kids = el.children;
            var kept = [];
            for (var i = 0; i < kids.length; i++) {
                var k = kids[i];
                if (txnodekind(k) === 'element' && txtag(k) === 'dt') {
                    var ks = txstructuredkey(txtextof(k));
                    if (ks.structured) {
                        kept.push(txelem('dt', txmark(k.attrs, 'keystrip'), [txtext(txkeynormal(txtextof(k)))]));
                        continue;
                    }
                }
                kept.push(k);
            }
            return txelem(el.tag, el.attrs, kept);
        });
    },

    retag: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (txmarked(el)) return el;
            if (parent === 'dd' || parent === 'dl') return el;
            if (txisheadingtag(el.tag)) return el;
            var rekids = txsignificantkids(el.children);
            for (var ri = 0; ri < rekids.length; ri++) {
                if (txnodekind(rekids[ri]) === 'element' && txisheadingtag(txtag(rekids[ri]))) return el;
            }
            return txelem(el.tag, el.attrs, txretagrun(el.children));
        });
    },

    unwrap: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (parent === 'dd' || parent === 'dl') return el;
            if (!txmarked(el) && el.tag === 'div') {
                var names = Object.keys(txattrs(el));
                if (names.length === 0 && el.children.length === 1 && txnodekind(el.children[0]) === 'element' &&
                    !txispairtag(el.children[0])) {
                    return el.children[0];
                }
            }
            return el;
        });
    },

    lift: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (txmarked(el)) return el;
            if (parent === 'dd' || parent === 'dl') return el;
            if (txisheadingtag(el.tag)) return el;
            var sig = txsignificantkids(el.children);
            if (sig.length === 1 && txnodekind(sig[0]) === 'element' && txisheadingtag(txtag(sig[0]))) {
                return sig[0];
            }
            return txelem(el.tag, el.attrs, txliftrun(el.children, el.tag));
        });
    },

    group: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (txmarked(el)) return el;
            if (parent === 'dd') return el;
            return txelem(el.tag, el.attrs, txgrouprun(el.children));
        });
    },

    payloadline: function (tree) {
        return txapplydeep(tree, function (el) {
            if (txmarked(el)) return el;
            return txelem(el.tag, el.attrs, txpayloadchildren(el.children));
        });
    }
});

function txpayloadchildren(children) {
    var out = [];
    var list = Array.isArray(children) ? children : [];
    for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (txnodekind(c) !== 'text') { out.push(c); continue; }
        var text = String(c.text);
        if (text.trim().length === 0) { out.push(c); continue; }
        var at = txpayloadstart(text);
        if (at === 0) {
            var end0 = txjsonend(text, 0);
            out.push(txentry(text.slice(0, end0 + 1)));
            if (text.slice(end0 + 1).trim().length > 0) out.push(txtext(text.slice(end0 + 1).trim()));
            continue;
        }
        if (at > 0) {
            var label = txkeynormal(text.slice(0, at));
            var end = txjsonend(text, at);
            out.push(txelem('dl', txmark({}, 'payloadline'), [
                txelem('dt', {}, [txtext(label)]),
                txelem('dd', {}, [txentry(text.slice(at, end + 1))])
            ]));
            if (text.slice(end + 1).trim().length > 0) out.push(txtext(text.slice(end + 1).trim()));
            continue;
        }
        out.push(c);
    }
    return out;
}

function txjsonend(s, p) {
    var str = String(s);
    var depth = 0, instr = false, esc = false;
    for (var i = p; i < str.length; i++) {
        var c = str.charAt(i);
        if (instr) {
            if (esc) { esc = false; continue; }
            if (c === '\\') { esc = true; continue; }
            if (c === '"') instr = false;
            continue;
        }
        if (c === '"') { instr = true; continue; }
        if (c === '{' || c === '[') { depth = depth + 1; continue; }
        if (c === '}' || c === ']') {
            depth = depth - 1;
            if (depth === 0) return i;
            if (depth < 0) return -1;
        }
    }
    return -1;
}

function txjsonspan(text, p) {
    var s = String(text === undefined || text === null ? '' : text);
    var end = txjsonend(s, p);
    if (end === -1) return -1;
    return txwf(s.slice(p, end + 1)) ? end : -1;
}

function txpayloadstart(text) {
    var s = String(text === undefined || text === null ? '' : text);
    for (var p = 0; p < s.length; p++) {
        var c = s.charAt(p);
        if (c !== '[' && c !== '{') continue;
        if (txjsonspan(s, p) !== -1) return p;
    }
    return -1;
}

function txruncommand(tree, env, op) {
    if (!Object.prototype.hasOwnProperty.call(TXVERBS, op)) {
        throw new Error('[TXBLOCK] unknown command: ' + String(op));
    }
    var out = TXVERBS[op](tree, env);
    return { tree: out, applied: !txsamecanonicalout(tree, out) };
}

function txsamecanonicalout(a, b) {
    try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; }
}

function txruncommands(tree, env, commands) {
    var out = tree;
    var applied = [];
    var list = Array.isArray(commands) ? commands : [];
    for (var i = 0; i < list.length; i++) {
        var cmd = list[i];
        var op = (cmd && typeof cmd.op === 'string') ? cmd.op : '';
        var r = txruncommand(out, env, op);
        if (r.applied) applied.push(op);
        out = r.tree;
    }
    return { tree: out, applied: applied };
}

function txplanfor(env) {
    var textlen = (env && env.content && typeof env.content.textlen === 'number') ? env.content.textlen : 0;
    var cmds = [{ op: 'splitmd' }, { op: 'keystrip' }, { op: 'pairwrap' }, { op: 'retag' }, { op: 'lift' }];
    if (textlen > 240) cmds.push({ op: 'group' });
    cmds.push({ op: 'unwrap' });
    return cmds;
}

txregister('tx.splitmd', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'splitmd' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.splitmd(input.tree, input.env) }; }
});

txregister('tx.keystrip', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'keystrip' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.keystrip(input.tree, input.env) }; }
});

txregister('tx.pairwrap', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'pairwrap' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.pairwrap(input.tree, input.env) }; }
});

txregister('tx.retag', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'retag' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.retag(input.tree, input.env) }; }
});

txregister('tx.unwrap', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'unwrap' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.unwrap(input.tree, input.env) }; }
});

txregister('tx.lift', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'lift' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.lift(input.tree, input.env) }; }
});

txregister('tx.group', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'group' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.group(input.tree, input.env) }; }
});

txregister('tx.drive', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'drive' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env', commands: 'tx-commands' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: txruncommands(input.tree, input.env, input.commands).tree }; }
});

txregister('tx.plan', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'plan' },
    inputs: { env: 'tx-env' },
    outputs: { commands: 'tx-commands' },
    fn: function (input) { return { commands: txplanfor(input.env) }; }
});

var TXNORMAL = Object.freeze(['N1', 'N3', 'N4', 'N5', 'N6']);

var TXSTANDALONEMAXCHARS = 80;

function txnpath(path, tag, index) {
    return path + '/' + String(tag) + '[' + String(index) + ']';
}

function txstartsheading(text) {
    var lines = String(text).split('\n');
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var j = 0;
        while (j < line.length && line.charAt(j) === ' ') j++;
        var k = j;
        while (k < line.length && line.charAt(k) === '#') k++;
        if (k > j && (k - j) <= 6 && k < line.length && line.charAt(k) === ' ') return true;
    }
    return false;
}

function txisheadingtag(tag) {
    if (typeof tag !== 'string') return false;
    if (tag.length !== 2) return false;
    if (tag.charAt(0) !== 'h') return false;
    var c = tag.charAt(1);
    return c >= '1' && c <= '6';
}

function txassertnormalnode(n, parenttag, path) {
    var kind = txnodekind(n);
    if (kind === 'invalid') throw new Error('[NORMAL] N1: ' + path);
    if (kind === 'text') {
        if (txstartsheading(n.text)) throw new Error('[NORMAL] N5: ' + path);
        return;
    }
    var tag = txtag(n);
    if ((tag === 'dt' || tag === 'dd') && parenttag !== 'dl') throw new Error('[NORMAL] N3: ' + path);
    if (txisheadingtag(tag) && (parenttag === 'p' || parenttag === 'blockquote' || txisheadingtag(parenttag))) {
        throw new Error('[NORMAL] N2: ' + path);
    }
    if (tag === 'dt') {
        var label = txtextof(n);
        if (label.indexOf('[{') !== -1 || label.indexOf('":[') !== -1) throw new Error('[NORMAL] N4: ' + path);
    }
    var kids = txkids(n);
    if (tag === 'ul' || tag === 'ol') {
        for (var i = 0; i < kids.length; i++) {
            if (txnodekind(kids[i]) === 'element' && txtag(kids[i]) !== 'li') throw new Error('[NORMAL] N6: ' + txnpath(path, tag, i));
        }
    }
    if (tag === 'dl') {
        var awaiting = false;
        for (var m = 0; m < kids.length; m++) {
            if (txnodekind(kids[m]) !== 'element') continue;
            var ktag = txtag(kids[m]);
            if (ktag === 'dt') { awaiting = true; continue; }
            if (ktag === 'dd') {
                if (!awaiting) throw new Error('[NORMAL] N7: ' + txnpath(path, ktag, m));
                awaiting = false;
                continue;
            }
            throw new Error('[NORMAL] N7: ' + txnpath(path, ktag, m));
        }
    }
    for (var j = 0; j < kids.length; j++) txassertnormalnode(kids[j], tag, txnpath(path, txtag(kids[j]), j));
}

function txassertnormal(tree) {
    if (txnodekind(tree) !== 'element') throw new Error('[NORMAL] N1: /');
    txassertnormalnode(tree, '', '/' + txtag(tree));
    return true;
}

txregister('tx.assertnormal', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'assertnormal' },
    inputs: { tree: 'tx-canonical-tree' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { txassertnormal(input.tree); return { tree: input.tree }; }
});

function txhasdt(n) {
    if (txnodekind(n) !== 'element') return false;
    if (txtag(n) === 'dt') return true;
    var kids = txkids(n);
    for (var i = 0; i < kids.length; i++) if (txhasdt(kids[i])) return true;
    return false;
}

function txclassify(n) {
    if (txnodekind(n) === 'text') return (txtextof(n).trim().length === 0) ? 'blank' : 'prose_paragraph';
    if (txnodekind(n) !== 'element') return 'other';
    var tag = txtag(n);
    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') return 'heading';
    if (tag === 'ul' || tag === 'ol') {
        var kids = txkids(n);
        var total = 0;
        var labelled = 0;
        for (var i = 0; i < kids.length; i++) {
            if (txnodekind(kids[i]) === 'element' && txtag(kids[i]) === 'li') {
                total++;
                if (txhasdt(kids[i])) labelled++;
            }
        }
        if (total >= 2 && labelled === total) return 'label_list';
        if (labelled > 0) return 'mixed_list';
        return 'plain_list';
    }
    if (tag === 'dl') return 'key_value_paragraph';
    if (tag === 'div' && txallpairchildren(n)) return 'key_value_paragraph';
    if (tag === 'p') return 'prose_paragraph';
    return 'other';
}

function txclassifychildren(tree) {
    var kinds = [];
    var kids = txkids(tree);
    for (var i = 0; i < kids.length; i++) kinds.push(txclassify(kids[i]));
    return kinds;
}

function txtreetextlen(n) {
    if (txnodekind(n) === 'text') return String(txtextof(n)).length;
    var kids = txkids(n);
    var total = 0;
    for (var i = 0; i < kids.length; i++) total = total + txtreetextlen(kids[i]);
    return total;
}

function txenvfor(tree) {
    var kinds = txclassifychildren(tree);
    var kind = '';
    var i;
    for (i = 0; i < kinds.length; i++) {
        if (kinds[i] === 'other' || kinds[i] === 'blank') continue;
        if (kind === '') kind = kinds[i];
    }
    var kids = txkids(tree);
    var elcount = 0;
    var tag0 = '';
    var uniform = true;
    var keycount = 0;
    for (i = 0; i < kids.length; i++) {
        if (txnodekind(kids[i]) !== 'element') continue;
        elcount = elcount + 1;
        var t = txtag(kids[i]);
        if (elcount === 1) tag0 = t;
        else if (t !== tag0) uniform = false;
        if (t === 'dt') keycount = keycount + 1;
    }
    if (elcount < 2) uniform = true;
    return {
        context: { parentkind: '', parentrole: '', depth: 0, siblingindex: 0, siblingcount: kids.length, containerarity: kids.length },
        content: {
            kind: kind,
            arity: kids.length,
            uniform: uniform,
            keycount: keycount,
            textlen: txtreetextlen(tree),
            hasnext: kids.length > 1,
            nextkind: (kinds.length > 1 ? kinds[1] : '')
        }
    };
}

txregister('tx.classify', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'classify' },
    inputs: { tree: 'tx-canonical-tree' },
    outputs: { kinds: 'tx-commands', env: 'tx-env' },
    fn: function (input) {
        var kinds = txclassifychildren(input.tree);
        return { kinds: kinds, env: txenvfor(input.tree) };
    }
});

function txislist(n) {
    if (txnodekind(n) !== 'element') return false;
    var t = txtag(n);
    return t === 'ul' || t === 'ol';
}

function txstartsmarkerx(text) {
    if (typeof text !== 'string' || text.length === 0) return false;
    var m = text.charAt(0);
    return m === '◆' || m === '■' || m === '●' || m === '★' || m === '→' || m === '›';
}

function txkindof(n, opts) {
    var o = opts || {};
    var base = txclassify(n);
    if (base !== 'prose_paragraph') return base;
    var text = txtextof(n).trim();
    var ks = txstructuredkey(text);
    var next = o.next || null;
    var maxheader = (typeof o.maxheader === 'number') ? o.maxheader : 120;
    var minchars = (typeof o.minchars === 'number') ? o.minchars : 0;
    var maxkey = (typeof o.maxkey === 'number') ? o.maxkey : 120;
    var long = text.length > minchars;
    var nextlist = !!(next && txislist(next));
    if (txstartsmarkerx(text)) return 'reasoning_text';
    if (long && !ks.structured && !nextlist) return 'reasoning_text';
    if (nextlist && text.length <= maxheader) return 'header_paragraph';
    if (ks.structured && ks.label.length <= maxkey) return 'key_value_paragraph';
    return 'prose_paragraph';
}

txregister('tx.kindof', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'kindof' },
    inputs: { node: 'tx-any', options: 'tx-any' },
    outputs: { kind: 'tx-any' },
    fn: function (input) { return { kind: txkindof(input.node, input.options) }; }
});

function txenvwalk(tree, parent) {
    var base = parent || { kind: '', role: '', depth: -1, index: 0 };
    var kids = txkids(tree);
    var kinds = txclassifychildren(tree);
    var out = [];
    for (var i = 0; i < kids.length; i++) {
        var kid = kids[i];
        var env = {
            context: {
                parentkind: base.kind,
                parentrole: base.role,
                depth: base.depth + 1,
                siblingindex: i,
                siblingcount: kids.length,
                containerarity: kids.length
            },
            content: {
                kind: kinds[i],
                arity: (txnodekind(kid) === 'element') ? txkids(kid).length : 0,
                uniform: true,
                keycount: 0,
                textlen: txtextof(kid).length,
                hasnext: (i + 1 < kids.length),
                nextkind: (i + 1 < kinds.length ? kinds[i + 1] : '')
            }
        };
        out.push({ node: kid, env: env });
        if (txnodekind(kid) === 'element') {
            var deeper = txenvwalk(kid, {
                kind: kinds[i],
                role: (txattrs(kid)['data-role'] || ''),
                depth: base.depth + 1,
                index: i
            });
            for (var j = 0; j < deeper.length; j++) out.push(deeper[j]);
        }
    }
    return out;
}

function txenvmap(tree) {
    var pairs = txenvwalk(tree, null);
    var envs = [];
    for (var i = 0; i < pairs.length; i++) envs.push(pairs[i].env);
    return envs;
}

registerframeworkblock('tx.envmap', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'envmap' },
    inputs: { tree: 'tx-canonical-tree' },
    outputs: { envs: 'tx-commands' },
    fn: function (input) {
        return { envs: txenvmap(input.tree) };
    }
});
function exchange(recipient, type, payload, timeout, responsetype, tag, context) {
  if (tag === undefined) tag = GENERATETAG();
  var CONTEXTARG = (context === undefined) ? null : context;
  var ISRESPONSE = (typeof GETRESPONSETYPES === 'function')
    && GETRESPONSETYPES()[responsetype] === true;
  if (ISRESPONSE) {
    var P = SENDINSTRUCTION(
      recipient, type, payload, tag, 'BLOCKCOMPILER',
      { responsetype: responsetype }, CONTEXTARG, 'promise'
    );
    return P.then(function (RESOLVED) {
      if (RESOLVED && typeof RESOLVED === 'object' && RESOLVED.RESPONSE !== undefined) {
        return RESOLVED.RESPONSE;
      }
      return RESOLVED;
    });
  }
  SENDINSTRUCTION(
    recipient, type, payload, tag, 'BLOCKCOMPILER',
    { responsetype: responsetype }, CONTEXTARG, 'mailbox'
  );
  return WAITFORMAILBOX({ TAG: tag, SENDER: recipient, TYPE: responsetype }, timeout);
}

function sendandawait(recipient, type, payload, timeout, responsetype, context) {
  return exchange(recipient, type, payload, timeout, responsetype, undefined, context).then(function (V) {
    if (V === undefined) {
      var undefErr = new Error('[RESPONSE-SHAPE-VIOLATION] undefined response for responsetype ' + responsetype);
      undefErr.diagnostic = {
        KIND: 'response-shape-violation',
        RESPONSETYPE: responsetype,
        RECIPIENT: recipient,
        TYPE: type
      };
      throw undefErr;
    }
    if (V !== null && typeof V === 'object' && !Array.isArray(V) &&
        Object.prototype.hasOwnProperty.call(V, 'HTML') &&
        Object.prototype.hasOwnProperty.call(V, 'VIEWPORT') &&
        Object.prototype.hasOwnProperty.call(V, 'ACTORREGISTRY') &&
        Object.prototype.hasOwnProperty.call(V, 'SCRIPTTAGS')) {
      var sliceErr = new Error('[RESPONSE-SHAPE-VIOLATION] response for responsetype ' + responsetype +
        ' is the RENDERACTOR env slice (the response chain has been corrupted)');
      sliceErr.diagnostic = {
        KIND: 'response-shape-violation',
        RESPONSETYPE: responsetype,
        RECIPIENT: recipient,
        TYPE: type,
        RECEIVED_KEYS: Object.keys(V)
      };
      throw sliceErr;
    }
    return unwrap(V);
  });
}

function loadscriptwithwitness(entry, basepath, timeout) {

  return sendandawait('RENDERACTOR', 'LOADSCRIPT',
                      { SRC: basepath + entry.src },
                      mailboxresolve('mailboxwaittimeout'),
                      'SCRIPTLOADED')
    .then(function(response) {
      if (response && response.ERROR) throw new Error(response.ERROR);
      if (entry.provides && entry.provides.length > 0) {
        return waitforwitness(entry, timeout);
      }
    });
}

function loadscripts(entries, basepath, timeout, label) {
  if (typeof timeout === 'undefined') timeout = mailboxresolve('scriptwitnesstimeout');
  var normalized = normalizeentries(entries);
  loginfo(blockcompilerstate, '[BLOCKCOMPILER]', label, normalized.length);
  return loadscriptssequentially(normalized, basepath, timeout);
}

function wrapcompiledfn(innerfn, kind, id, blockkind) {
  var blockfn = function(env) {
    return callwithstack(null, kind + ':' + id, 'async-await',
      function() { return innerfn(env); }, [env], {
        context: { env: env, pipestate: env.pipestate },
        capturecontinuation: true,
        suppressshow: env.suppressshow === true,
        errk: createerrorcontext(id, kind)
      });
  };
  blockfn.id = id;
  if (blockkind !== undefined) blockfn.kind = blockkind;
  return blockfn;
}

function tagfn(fn, meta) {
  if (meta.blockmeta !== undefined) fn.blockmeta = meta.blockmeta;
  if (meta.originalfn !== undefined) fn.originalfn = meta.originalfn;
  if (meta.kind !== undefined) fn.kind = meta.kind;
  return fn;
}

function resolvenextelement(stage, index) {
  if (!stage || !stage.elements || index >= stage.elements.length) return null;
  return stage.elements[index];
}

function processelement(el, pipelinename, stagepath, inherited, constants, dnaconstants, options) {
  var fn = compileblock(el, inherited, constants, options);
  tagfn(fn, {
    blockmeta: { id: el.id, type: el.type, replace: el.replace, sync: el.sync || 'awaited' },
    originalfn: (typeof el.behaviour === 'function') ? el.behaviour : null,
    kind: 'element'
  });
  return createpersistentelementwrapper(fn, el, stagepath, pipelinename, options);
}

function loadpipelinedependencies(pipelineslice, options) {
  var libs = (pipelineslice && pipelineslice.libs) || [];
  var deps = (pipelineslice && pipelineslice.programs) || [];
  var frameworkbase = (typeof getframeworkbase === 'function') ? getframeworkbase() : '';
  var frontbase = options && options.frontendbase ? options.frontendbase : (typeof frontendbase !== 'undefined' ? frontendbase : '');
  var witnesstimeout = options && options.witnesstimeout ? options.witnesstimeout : mailboxresolve('scriptwitnesstimeout');

  return loadframeworklibs(libs, frameworkbase, witnesstimeout)
    .then(function() {
      return loadfrontendprograms(deps, frontbase, witnesstimeout);
    });
}

function processpipelineelement(el, pipelinename, stagepath, inherited, options) {
  var elementid = el.id || 'pipelineunknown';

  if (typeof el.childstate !== 'function') {
    var thunkerr = new Error('[processpipelineelement] PIPELINE element "' + elementid + '" must declare "childstate" as a zero-argument function');
    thunkerr.diagnostic = { KIND: 'childstate-thunk-required', ELEMENTID: elementid, RECEIVED: typeof el.childstate };
    throw thunkerr;
  }

  var innerfn = function(env) {
    var parentenv = env;

    return Promise.resolve(el.childstate()).then(function(childstate) {
      if (!childstate || typeof childstate !== 'object') {
        var stateerr = new Error('[processpipelineelement] PIPELINE element "' + elementid + '" childstate() returned invalid state');
        stateerr.diagnostic = { KIND: 'state-invalid', ELEMENTID: elementid, RECEIVED: typeof childstate };
        throw stateerr;
      }

      if (!childstate.env) childstate.env = {};
      Object.keys(parentenv).forEach(function(k) {
        if (childstate.env[k] === undefined) {
          childstate.env[k] = parentenv[k];
        }
      });

      var derivedname = el.nameoverride || childstate.name || ('pipeline' + elementid);
      if (childstate.env.pipelinename === undefined) {
        childstate.env.pipelinename = derivedname;
      }
      if (el.container && childstate.env.containerid === undefined) {
        childstate.env.containerid = el.container;
      }

      var childoptions = el.options || {};
      if (childoptions.autorun === undefined) childoptions.autorun = true;
      if (childoptions.strictrefonly === undefined && options && options.strictrefonly !== undefined) {
        childoptions.strictrefonly = options.strictrefonly;
      }

      return run(childstate, childoptions).then(function(result) {
        var wrapped = wrapblockresult(result, { outputs: el.outputs || {} });
        var mapped = mapoutputs(wrapped, Object.keys(el.outputs || {}), el.outputs);
        Object.keys(mapped).forEach(function(k) { parentenv[k] = mapped[k]; });
        return wrapped;
      });
    });
  };

  return wrapcompiledfn(innerfn, 'pipeline', elementid, 'pipeline');
}

// Resolve `ref: '<name>'` against the REFREGISTRYBLOCK: a saved STAGE value in another
// file is merged with the referencing stage's overrides (id/control/elements/attrs).
function resolvestageelement(stage) {
  if (!stage || typeof stage !== 'object') return stage;
  if (typeof stage.ref !== 'string' || stage.ref.length === 0) return stage;
  var REFD = (typeof getref === 'function') ? getref(stage.ref) : null;
  if (!REFD || REFD.element !== 'STAGE') return stage;
  var MERGED = {};
  Object.keys(REFD).forEach(function(k) {
    if (k !== 'element' && k !== 'token') MERGED[k] = REFD[k];
  });
  Object.keys(stage).forEach(function(k) {
    if (k === 'element' || k === 'token' || k === 'ref') return;
    if (stage[k] !== undefined) MERGED[k] = stage[k];
  });
  MERGED.element = 'STAGE';
  MERGED.token = stage.token || REFD.token;
  MERGED.ref = stage.ref;
  MERGED.id = stage.id || REFD.id;
  if (stage.control === null || stage.control === undefined) MERGED.control = REFD.control;
  if (!Array.isArray(stage.elements) || stage.elements.length === 0) MERGED.elements = REFD.elements || [];
  return MERGED;
}

// Two RUN TYPES: SYNC (default; the stage blocks until its blocks finish) and ASYNC
// (the stage starts and does not block the pipeline).
function stageruntype(stage) {
  if (!stage) return 'sync';
  if (stage.run === 'async' || stage.async === true) return 'async';
  if (stage.control && stage.control.run === 'async') return 'async';
  return 'sync';
}

function registereventstage(stage, pipelinename, stagepath, env, options) {
  var CONTROL = stage.control || {};
  var TRIGGER = null;
  var DECL = (CONTROL.trigger !== undefined && CONTROL.trigger !== null) ? CONTROL.trigger : stage.trigger;
  if (DECL !== undefined && DECL !== null) {
    if (typeof DECL !== 'object' || DECL.element !== 'BLOCK') {
      return Promise.reject(new Error('[registereventstage] EVENT stage trigger must be a block value'));
    }
    try {
      var constants = makecompilerconstants(options || {});
      var compiled = compileblock(DECL, {}, constants, options || {});
      var specout = compiled(env || {});
      TRIGGER = (specout && specout.TRIGGER) ? specout.TRIGGER : null;
    } catch (E) {
      return Promise.reject(new Error('[registereventstage] ' + (E && E.message ? E.message : String(E))));
    }
    if (!TRIGGER) {
      return Promise.reject(new Error('[registereventstage] trigger block ' + String(DECL.id) + ' produced no trigger'));
    }
  } else if (CONTROL.variable !== undefined && CONTROL.variable !== null) {
    TRIGGER = Object.freeze({
      KIND: 'variable', VARIABLE: String(CONTROL.variable),
      CONDITION: CONTROL.condition || null, DELAY: CONTROL.delay || null
    });
  } else {
    var sourceid = CONTROL.sourceid;
    var event = CONTROL.event;
    if (!sourceid || !event) {
      return Promise.reject(new Error('[registereventstage] EVENT stage missing sourceid/event'));
    }
    TRIGGER = Object.freeze({
      KIND: 'element', SOURCEID: sourceid, EVENT: event,
      DOMEVENT: (typeof TRIGGEREVENTALIASES !== 'undefined' && TRIGGEREVENTALIASES[event]) ? TRIGGEREVENTALIASES[event] : event
    });
  }
  var payload = {
    PIPELINEID: pipelinename,
    STAGEID: stage.id,
    STAGEPATH: stagepath,
    SOURCEID: (typeof TRIGGER.SOURCEID === 'string') ? TRIGGER.SOURCEID : '',
    EVENT: (typeof TRIGGER.EVENT === 'string' && TRIGGER.EVENT.length > 0) ? TRIGGER.EVENT : TRIGGER.KIND,
    TRIGGER: TRIGGER,
    CONTROL: stage.control,
    ELEMENTS: stage.elements,
    STAGE: stage,
    ENV: env || {},
    BRIEFCASE: stage.briefcase || {},
    OPTIONS: options || {}
  };
  // Variable monitoring: EVENTACTOR polls READ() for the live env and evaluates the
  // condition function passed with the trigger; no backchannel is used.
  var MESSAGE = (TRIGGER.KIND === 'variable') ? 'REGISTERVARIABLEMONITOR' : 'REGISTEREVENTLISTENER';
  if (TRIGGER.KIND === 'variable') {
    payload.READ = function() { return env || {}; };
    payload.VARIABLE = TRIGGER.VARIABLE;
    payload.CONDITION = TRIGGER.CONDITION;
    payload.DELAY = TRIGGER.DELAY;
  }
  return sendandawait('EVENTACTOR', MESSAGE, payload, mailboxresolve('mailboxwaittimeout'), 'EVENTLISTENERREGISTERED')
    .then(function(response) {
      if (response && response.error) {
        throw new Error('[registereventstage] Registration failed for ' + stage.id + ': ' + response.error);
      }
      if (response && response.RESULT !== undefined) return response.RESULT;
      if (response && response.result !== undefined) return response.result;
      return true;
    });
}

function processnestedstage(childstage, pipelinename, stagepath, constants, dnaconstants, options, runblocks) {
  return function(env) {
    return runstage(childstage, pipelinename, stagepath, env, options, runblocks);
  };
}

function buildrecoveryerrorstate(err, elementid, pipelinename, stagepath) {
  var diag = (err && err.diagnostic) || {};
  return {
    BLOCKID: diag.BLOCKID || elementid || null,
    ELEMENTID: diag.ELEMENTID || elementid || null,
    PIPELINEID: diag.PIPELINEID || pipelinename || null,
    STAGEPATH: diag.STAGEPATH || stagepath || [],
    KIND: diag.KIND || null,
    MESSAGE: (err && err.message) ? err.message : String(err)
  };
}

function dispatchcccrecovery(type, pipelinename, stagepath, elementid, continuation) {

  if (typeof SENDINSTRUCTION !== 'function') return;
  SENDINSTRUCTION('EXECUTIONACTOR', type, {
    PIPELINEID: pipelinename || 'UNKNOWNPIPELINE',
    PATH: (stagepath || []).concat([elementid]),
    ELEMENTID: elementid || 'UNKNOWNELEMENT',
    CONTINUATION: continuation || null
  }, null, 'BLOCKCOMPILER');
}

function runrecovery(stage, pipelinename, stagepath, env, options, runblocks) {
  var control = stage.control || {};
  var inputnames = control.inputs || [];
  var predicate = control.fn;

  var compilerconstants = makecompilerconstants(options);

  function buildstate(errorState) {
    var state = {};
    inputnames.forEach(function(k) {
      if (k === 'error') {
        state.error = errorState || null;
      } else {
        state[k] = env[k];
      }
    });
    if (inputnames.indexOf('error') === -1) {
      state.error = errorState || null;
    }
    return state;
  }

  function runchilddef(childdef, index, done, fail) {
    if (index >= (stage.elements || []).length) {
      done();
      return;
    }
    if (!childdef) { runchilddef(resolvenextelement(stage, index + 1), index + 1, done, fail); return; }

    if (childdef.element === 'BLOCK' && runblocks !== true) {
      runchilddef(resolvenextelement(stage, index + 1), index + 1, done, fail);
      return;
    }

    var elementfn;
    try {
      if (childdef.element === 'BLOCK') {
        elementfn = processelement(childdef, pipelinename, stagepath.concat([childdef.id]), {}, compilerconstants, {}, options);
      } else if (childdef.element === 'PIPELINE') {
        elementfn = processpipelineelement(childdef, pipelinename, stagepath.concat([childdef.id]), {}, options);
      } else if (childdef.element === 'STAGE') {
        elementfn = processnestedstage(childdef, pipelinename, stagepath.concat([childdef.id]), compilerconstants, {}, options, runblocks);
      } else {
        throw new Error('[runrecovery] unexpected element type: ' + childdef.element);
      }
    } catch (thrown) {
      fail(thrown, childdef);
      return;
    }

    Promise.resolve(elementfn).then(function(fn) {
      return fn(env);
    }).then(function() {
      runchilddef(resolvenextelement(stage, index + 1), index + 1, done, fail);
    }).catch(function(err) {
      fail(err, childdef);
    });
  }

  function evaluate(outcomeenv, errorstate, fromcapture, elementid, continuation) {
    var state = buildstate(errorstate);
    var outcome;
    try {
      outcome = predicate(control, state);
    } catch (e) {
      outcome = 'abort';
    }
    if (outcome === 'retry') {
      if (fromcapture) {
        dispatchcccrecovery('CCCRETRY', pipelinename, stagepath, elementid, continuation);
      }
      return Promise.resolve().then(function() {
        return runrecovery(stage, pipelinename, stagepath, outcomeenv, options, runblocks);
      });
    }
    if (outcome === 'continue') {
      if (fromcapture) {
        dispatchcccrecovery('CCCCONTINUE', pipelinename, stagepath, elementid, continuation);
      }
      return Promise.resolve(outcomeenv);
    }
    if (fromcapture) {
      dispatchcccrecovery('CCCABORT', pipelinename, stagepath, elementid, continuation);
    }
    var abortmessage = errorstate && errorstate.MESSAGE ? errorstate.MESSAGE : 'recovery abort';
    return Promise.reject(new Error(abortmessage));
  }

  return new Promise(function(resolve, reject) {
    runchilddef(resolvenextelement(stage, 0), 0, function() {
      evaluate(env, null, false, null, null).then(resolve).catch(reject);
    }, function(err, childdef) {
      var failingid = (childdef && childdef.id) ? childdef.id : 'elementunknown';
      env[failingid + 'retrycount'] = (env[failingid + 'retrycount'] || 0) + 1;
      var errorstate = buildrecoveryerrorstate(err, failingid, pipelinename, stagepath);
      var continuation = (err && err.diagnostic) ? err.diagnostic.CONTINUATION : null;
      evaluate(env, errorstate, true, failingid, continuation).then(resolve).catch(reject);
    });
  });
}

function runstage(stage, pipelinename, stagepath, env, options, runblocks) {
  if (!stage) return Promise.resolve(env);
  stage = resolvestageelement(stage);
  var kind = (stage.control && stage.control.command) || null;

  if (kind === 'EVENT' || kind === 'DOM' || kind === 'VARIABLE') {
    return registereventstage(stage, pipelinename, stagepath, env, options)
      .then(function() { return env; });
  }

  if (kind === 'BOOT' || stage.boot === true) {
    // BOOT stages run sequentially at initialization (sync run).
    return orchestratestage(stage, pipelinename, env, stagepath, options, runblocks);
  }

  if (kind === 'LOOP') {
    return runloop(stage, pipelinename, stagepath, env, options, 0, runblocks);
  }

  if (kind === 'RECOVERY') {
    return runrecovery(stage, pipelinename, stagepath, env, options, runblocks);
  }

  if (stageruntype(stage) === 'async') {
    return callwithstack(
      null,
      'nested-stage:' + stage.id,
      'async-await',
      function() {
        orchestratestage(stage, pipelinename, env, stagepath, options || {}, runblocks)
          .catch(function(err) {
            logwarn(blockcompilerstate, '[BLOCKCOMPILER]', 'async nested stage failed:', err);
          });
        return undefined;
      },
      [env],
      { context: { env: env }, capturecontinuation: true, attachcontinuation: false }
    );
  }

  return orchestratestage(stage, pipelinename, env, stagepath, options, runblocks);
}

function runloop(stage, pipelinename, stagepath, env, options, loopcount, runblocks) {
  var inputs = (stage.control && stage.control.inputs) || [];
  var state = {};
  inputs.forEach(function(k) { state[k] = env[k]; });

  var proceed = stage.control.fn(stage.control, state);
  if (!proceed) return Promise.resolve(env);

  return orchestratestage(stage, pipelinename, env, stagepath, options, runblocks)
    .then(function() {
      return runloop(stage, pipelinename, stagepath, env, options, loopcount + 1, runblocks);
    });
}

function orchestratestage(stage, pipelinename, env, stagepath, options, runblocks) {
  var compilerconstants = makecompilerconstants(options);
  var execute = runblocks === true;

  var index = 0;
  var stagetoken = { CANCELLED: false };

  function runnext() {
    if (index >= (stage.elements || []).length) {
      return Promise.resolve(env);
    }

    var elementdef = resolvenextelement(stage, index);
    if (!elementdef) {
      index++;
      return runnext();
    }

    if (elementdef.element === 'BLOCK' && !execute) {
      index++;
      return runnext();
    }

    var elementfn;
    if (elementdef.element === 'BLOCK') {
      elementfn = processelement(elementdef, pipelinename, stagepath.concat([elementdef.id]), {}, compilerconstants, {}, options);
    } else if (elementdef.element === 'PIPELINE') {
      elementfn = processpipelineelement(elementdef, pipelinename, stagepath.concat([elementdef.id]), {}, options);
    } else if (elementdef.element === 'STAGE') {
      elementfn = processnestedstage(elementdef, pipelinename, stagepath.concat([elementdef.id]), compilerconstants, {}, options, execute);
    } else {
      throw new Error('[orchestratestage] unexpected element type: ' + elementdef.element);
    }

    return Promise.resolve(elementfn).then(function(fn) {
      return fn(env);
    }).then(function() {
      index++;
      return runnext();
    }).catch(function(err) {
      stagetoken.CANCELLED = true;
      logerror(blockcompilerstate, '[BLOCKCOMPILER]', 'Element failed:', elementdef.id, err);
      throw err;
    });
  }

  return runnext();
}

function waitforwitness(entry, timeout) {
  return new Promise(function(resolve, reject) {
    var start = Date.now();
    function check() {
      if (!entry.provides || entry.provides.length === 0) return resolve();
      var alldefined = entry.provides.every(function(name) {
        return typeof window[name] !== 'undefined' || typeof globalThis[name] !== 'undefined';
      });
      if (alldefined) return resolve();
      if (Date.now() - start > timeout) return reject(new Error('timeout waiting for witness from ' + entry.src));
      setTimeout(check, 10);
    }
    check();
  });
}

function loadscriptssequentially(entries, basepath, timeout) {
  if (!entries || entries.length === 0) return Promise.resolve();
  var index = 0;
  function loadnext() {
    if (index >= entries.length) return Promise.resolve();
    var entry = entries[index];
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'loading script:', entry.src);
    return loadscriptwithwitness(entry, basepath, timeout).then(function() {
      logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'script loaded:', entry.src);
      index++;
      return loadnext();
    });
  }
  return loadnext();
}

function normalizeentries(entries) {
  return (entries || []).map(function(entry) {
    if (typeof entry === 'string') return { src: entry, provides: null };
    return entry;
  });
}

function loadframeworklibs(libs, basepath, timeout) {
  return loadscripts(libs, basepath, timeout, 'loading framework libs:');
}

function loadfrontendprograms(programs, basepath, timeout) {
  return loadscripts(programs, basepath, timeout, 'loading frontend programs:');
}

function orchestratepipeline(p, stageindex, env, options, runblocks) {
  if (stageindex >= p.elements.length) return Promise.resolve(env);
  var stage = p.elements[stageindex];
  if (!stage || stage.element !== 'STAGE') {
    return orchestratepipeline(p, stageindex + 1, env, options, runblocks);
  }
  var stagepath = ['elements', stageindex];
  return runstage(stage, p.name, stagepath, env, options, runblocks)
    .then(function() {
      return orchestratepipeline(p, stageindex + 1, env, options, runblocks);
    });
}

function loadpipelineresources(p, options) {
  return loadpipelinedependencies(p, options);
}

function run(p, options) {
  if (options === undefined) options = {};
  loginfo(blockcompilerstate, '[BLOCKCOMPILER]', 'run pipeline:', p.name, 'type:', p.type);

  return loadpipelineresources(p, options).then(function() {
    if (options && options.roster === true) emitinitializationroster(p);
    var cenv = p.env || options.baseenv || {};
    return orchestratepipeline(p, 0, cenv, options, true).then(function(finalenv) {
      p.env = finalenv;
      loginfo(blockcompilerstate, '[BLOCKCOMPILER]', 'run pipeline complete:', p.name);
      return finalenv;
    });
  });
}

function compile(p, options) {
  if (options === undefined) options = {};
  loginfo(blockcompilerstate, '[BLOCKCOMPILER]', 'compile pipeline:', p.name, 'type:', p.type);
  return loadpipelineresources(p, options).then(function() {
    if (options && options.roster === true) emitinitializationroster(p);
    return p;
  });
}
