function buildproperties(merged, inherited) {
  if (inherited === undefined) inherited = {};
  return Object.keys(merged).reduce(function(result, key) {
    if (key !== 'fn' && key !== 'behaviour') result[key] = merged[key];
    return result;
  }, cloneobject(inherited));
}

function buildblockproperties(merged, inherited, io, env) {
  if (inherited === undefined) inherited = {};
  if (io === undefined) io = { inputs: [], outputs: {} };
  if (env === undefined) env = {};

  logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'buildblockproperties for block:', merged.id, 'type:', merged.type);

  var properties = buildproperties(merged, inherited);
  var inputsobj = {};

  assertdefinedinputs(
    merged.id || 'unknown',
    io.inputs || [],
    env,
    compilepathaccessor,
    merged.allowundefinedinputs === true
  );

  (io.inputs || []).forEach(function(name) {
    inputsobj[name] = compilepathaccessor(name)(env);
  });

  properties.inputs = inputsobj;
  properties.outputs = io.outputs || {};

  if (merged && merged.deps) {
    properties.deps = Array.isArray(merged.deps) ? RESOLVEDEPSLIST(merged.deps, merged.id) : merged.deps;
  }

  if (merged.type === 'fn' || merged.type === 'writer') {
    if (!Array.isArray(io.inputs)) {
      throw new Error('[FN_CONTRACT] block "' + (merged.id || 'unknown') + '" must declare "inputs" as an array of strings');
    }
    if (typeof io.outputs !== 'object' || io.outputs === null || Array.isArray(io.outputs)) {
      throw new Error('[FN_CONTRACT] block "' + (merged.id || 'unknown') + '" must declare "outputs" as an object');
    }
    if (merged.deps !== undefined && !Array.isArray(merged.deps)) {
      throw new Error('[FN_CONTRACT] block "' + (merged.id || 'unknown') + '" must declare "deps" as an array of strings');
    }
    var analysis = analyzefnblock(merged, properties.deps || {}, env, blockcompilertools.parsesource);
    if (!analysis.valid) {
      var analysisdiagkind = (analysis.diagnostics && analysis.diagnostics.kind) ? analysis.diagnostics.kind : null;
      var analysisblockid = merged.id || 'unknown';
      if (analysisdiagkind === 'parser-rejected' || analysisdiagkind === 'parser-absent') {
        throw new Error('[FN_ANALYSIS_FAILED] block "' + analysisblockid + '" analysis could not complete (' +
          analysisdiagkind + '): ' + analysis.violations.join(', '));
      }
      throw new Error('[FN_PURITY_VIOLATION] block "' + analysisblockid + '" has undeclared free identifiers: ' + analysis.violations.join(', '));
    }
  }

  return properties;
}

// Resolve a declared dependency list from the host scope (shared by fn analysis paths).
function RESOLVEDEPSLIST(names, id) {
  var scoped = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  var out = {};
  var missing = [];
  (names || []).forEach(function (name) {
    if (typeof scoped[name] !== 'undefined') out[name] = scoped[name];
    else missing.push(name);
  });
  if (missing.length > 0) {
    throw new Error('[buildblockproperties] Missing dependencies for block "' + id + '": ' + missing.join(', '));
  }
  return out;
}

function buildpayload(mappingobj, data) {
  return Object.keys(mappingobj).reduce(function(result, fieldkey) {
    var mappingdef = mappingobj[fieldkey];
    if (typeof mappingdef === 'function') result[fieldkey] = mappingdef(data);
    else if (typeof mappingdef === 'object' && mappingdef !== null && !Array.isArray(mappingdef)) {
      result[fieldkey] = mappingdef.from !== undefined ? data[mappingdef.from] : buildpayload(mappingdef, data);
    } else result[fieldkey] = mappingdef;
    return result;
  }, {});
}

function buildresponse(mappingobj, raw) {
  return Object.keys(mappingobj).reduce(function(result, fieldkey) {
    var mappingdef = mappingobj[fieldkey];
    if (typeof mappingdef === 'function') result[fieldkey] = mappingdef(raw);
    else if (typeof mappingdef === 'object' && mappingdef !== null && mappingdef.from !== undefined) result[fieldkey] = raw[mappingdef.from];
    else if (typeof mappingdef === 'object' && mappingdef !== null) result[fieldkey] = buildresponse(mappingdef, raw);
    else result[fieldkey] = raw[mappingdef];
    return result;
  }, {});
}

function createerrorcontext(id, stagetype) {
  return function(err) {
    err.diagnostic = err.diagnostic || {};
    err.diagnostic.BLOCKID = id;
    err.diagnostic.STAGETYPE = stagetype;
    if (err.contractfail && err.contractfail.element === 'CONTRACT_FAIL') {
      err.diagnostic.KIND = 'contract-fail';
      err.diagnostic.CONTEXT = err.contractfail.first ? err.contractfail.first.desc : null;
      err.diagnostic.CONTRACT_FAIL = err.diagnostic.CONTEXT;
      err.diagnostic.values = err.contractfail.first ? err.contractfail.first.values : null;
      err.diagnostic.table = err.contractfail.table;
    }
    throw err;
  };
}

function unwrap(response) {
  if (!response) return {};
  if (response.RESULT !== undefined) return response.RESULT;
  if (response.result !== undefined) return response.result;
  var inner = response.PAYLOAD;
  if (inner && typeof inner === 'object') {
    if (inner.RESULT !== undefined) return inner.RESULT;
    if (inner.result !== undefined) return inner.result;
  }
  return response;
}

function wrapblockresult(response, sig) {
  var outputkeys = Object.keys(sig.outputs || {});
  if (outputkeys.length === 0) return {};
  if (outputkeys.length === 1) {
    var wrapped = {};
    wrapped[outputkeys[0]] = response;
    return wrapped;
  }
  return response;
}

function makecaptureerror(wrapped, policy) {
  if (!wrapped || wrapped.element !== 'BLOCK') {
    var ERRTHROWN = new Error('[makecaptureerror] wrapped must be a block value');
    ERRTHROWN.diagnostic = { KIND: 'invalid-argument', ARG: 'wrapped', RECEIVED: typeof wrapped };
    throw ERRTHROWN;
  }
  var innertoken = wrapped.token;
  var resolvedpolicy = (typeof policy === 'function') ? policy : defaultpolicy;

  function defaultpolicy(context) { return 'default'; }

  function contextfor(msg, env, attempt) {
    return {
      ERROR: msg.ERROR,
      DIAGNOSTIC: msg.DIAGNOSTIC,
      ENV: env,
      ATTEMPT: attempt,
      TARGETID: wrapped.id
    };
  }

  function errorfromcontext(msg) {
    var failureerror = new Error((msg && msg.ERROR) ? msg.ERROR : 'captureerror abort');
    failureerror.diagnostic = (msg && msg.DIAGNOSTIC) ? msg.DIAGNOSTIC : {};
    return failureerror;
  }

  function onfailed(msg, env, attempt) {
    return resolvedpolicy(contextfor(msg, env, attempt));
  }

  function onexecuted(msg) {
    return msg.RESULT || {};
  }

  function behaviour(env) {
    var attempt = 0;
    var subfailed = null;
    var subexecuted = null;
    var settled = false;
    var resolvepromise = null;
    var rejectpromise = null;

    function cleanup() {
      if (subfailed !== null) UNSUBSCRIBEBROADCAST(subfailed);
      if (subexecuted !== null) UNSUBSCRIBEBROADCAST(subexecuted);
      if (typeof UNREGISTERCCCHANDLER === 'function') {
        UNREGISTERCCCHANDLER(innertoken);
      }
      subfailed = null;
      subexecuted = null;
    }

    function settle(fn, value) {
      if (settled === true) return;
      settled = true;
      cleanup();
      fn(value);
    }

    function attemptsubmit(submissionenv) {
      try {
        var p = submitwrapped(wrapped, submissionenv);
        if (p && typeof p.catch === 'function') {
          p.catch(function (ignored) {  });
        }
      } catch (sync) {
        settle(rejectpromise, sync);
      }
    }

    function handlefailure(msg) {
      attempt = attempt + 1;
      env[wrapped.id + 'refusal'] = msg.DIAGNOSTIC;
      var decision = onfailed(msg, env, attempt);
      if (decision === 'retry') { attemptsubmit(env); return; }
      if (decision === 'continue') { settle(resolvepromise, {}); return; }
      settle(rejectpromise, errorfromcontext(msg));
    }

    function handlesuccess(msg) {
      settle(resolvepromise, onexecuted(msg));
    }

    return new Promise(function (resolve, reject) {
      resolvepromise = resolve;
      rejectpromise = reject;

      subfailed = SUBSCRIBEBROADCAST(
        { TYPE: 'BLOCKFAILED', TOKEN: innertoken },
        handlefailure
      );
      subexecuted = SUBSCRIBEBROADCAST(
        { TYPE: 'BLOCKEXECUTED', TOKEN: innertoken },
        handlesuccess
      );

      if (typeof REGISTERCCCHANDLER === 'function') {
        REGISTERCCCHANDLER(innertoken, function (signal) {
          if (!signal) return;
          if (signal.TYPE === 'BLOCKEXECUTED') { handlesuccess(signal); return; }
          if (signal.TYPE === 'BLOCKFAILED') { handlefailure(signal); return; }
        });
      }

      attemptsubmit(env);
    });
  }

  return makegenerator('captureerror', wrapped, behaviour, {
    policy: resolvedpolicy,
    onfailed: onfailed,
    onexecuted: onexecuted
  });
}

function submitwrapped(block, env) {
  var submissionenv = {};
  Object.keys(env || {}).forEach(function (k) { submissionenv[k] = env[k]; });
  submissionenv.suppressshow = true;
  var compilerconstants = makecompilerconstants({});
  var compiled = compileblock(block, {}, compilerconstants, {});
  var wrapper = createpersistentelementwrapper(
    compiled, block, [], (env && env.pipelinename) || 'unknownpipeline', {}
  );
  return wrapper(submissionenv);
}

function compilehttpblock(merged, id, sig, istextual, options) {
  var debugsite = istextual ? merged.endpoint : (merged.route || merged.endpoint);
  if (typeof REGISTERAPIDEBUGSITE === 'function') REGISTERAPIDEBUGSITE(id, debugsite);
  var innerfn = function(env) {
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'executing http block:', id, 'type:', istextual ? 'fetch' : 'api',
      istextual ? 'endpoint:' : 'route:', istextual ? merged.endpoint : merged.route);
    var inputaccessors = (sig.inputs || []).map(compilepathaccessor);
    var inputdata = {};
    (sig.inputs || []).forEach(function(inp, idx) { inputdata[inp] = inputaccessors[idx](env); });

    function resolvefield(value) {
      if (value === undefined || value === null) return value;
      if (typeof value === 'string' && containspathaccessorchars(value)) {
        return compilepathaccessor(value)(env);
      }
      return value;
    }

    var endpoint = resolvefield(merged.endpoint);
    if (endpoint === undefined) endpoint = merged.endpoint;
    var route = resolvefield(merged.route);
    if (route === undefined) route = merged.route;
    var router = resolvefield(merged.router);
    if (router === undefined) router = merged.router;

    var payload = buildpayload(merged.mapping && merged.mapping.payload ? merged.mapping.payload : {}, inputdata);
    Object.keys(sig.outputs || {}).forEach(function(field) {
      if (payload[field] === undefined && inputdata[field] !== undefined) payload[field] = inputdata[field];
    });

    var timeout = merged.timeout || mailboxresolve('mailboxwaittimeout');

    var message;
    if (istextual) {
      message = {
        ENDPOINT: endpoint,
        BLOCKID: id,
        METHOD: merged.method,
        PAYLOAD: payload,
        TOKEN: env.authsessionaccesstoken || ''
      };
    } else {
      if (typeof route !== 'string' || route === '') throw new Error('ROUTE_ABSENT');
      message = {
        ROUTE: route,
        BLOCKID: id,
        METHOD: merged.method,
        PAYLOAD: payload,
        TOKEN: env.authsessionaccesstoken || ''
      };
      if (typeof router === 'string' && router !== '') message.ROUTER = router;
    }

    return sendandawait('APIACTOR', istextual ? 'FETCH' : 'API', message,
      timeout, istextual ? 'FETCHRESULT' : 'APIRESULT')
      .then(function(result) {
        if (result && result.error) throw new Error(result.error);
        var finalresult = result && result.data !== undefined ? result.data : result;
        if (merged.mapping && merged.mapping.response && result && typeof result === 'object') {
          finalresult = buildresponse(merged.mapping.response, result);
        }
        if (typeof merged.validate === 'function' && merged.validate(finalresult) === false) {
          var status = (result && typeof result.STATUS === 'number' && isFinite(result.STATUS)) ? result.STATUS : 0;
          var refusals = (result && result.DATA && typeof result.DATA === 'object' && result.DATA.error && typeof result.DATA.error === 'object') ? result.DATA.error : null;
          var code = (refusals && typeof refusals.code === 'string' && refusals.code.length > 0) ? refusals.code : '';
          if (refusals && refusals.details && typeof refusals.details.code === 'string' && refusals.details.code.length > 0) code = refusals.details.code;
          var refusalmessage = (refusals && typeof refusals.message === 'string') ? refusals.message : '';
          var phase = status >= 400 ? 'api' : 'contract';
          var envelopeerror = new Error('[ENVELOPE_INVALID]');
          envelopeerror.diagnostic = {
            KIND: phase === 'api' ? 'api-refusal' : 'envelope-invalid',
            PHASE: phase,
            STATUS: status,
            CODE: code,
            MESSAGE: refusalmessage
          };
          throw envelopeerror;
        }
        return wrapblockresult(finalresult, sig);
      });
  };

  return innerfn;
}

function loaderexpressionsignature(merged, id) {
  if (typeof merged.behaviour !== 'function') {
    throw new Error('[LOADER] Block "' + id + '" must declare a behaviour function (the expression)');
  }
  if (merged.interval !== undefined) {
    if (typeof merged.interval !== 'number' || merged.interval <= 0 || Math.floor(merged.interval) !== merged.interval) {
      throw new Error('[LOADER] Block "' + id + '" interval must be a positive integer');
    }
  }
  if (merged.timeout !== undefined) {
    if (typeof merged.timeout !== 'number' || merged.timeout <= 0 || Math.floor(merged.timeout) !== merged.timeout) {
      throw new Error('[LOADER] Block "' + id + '" timeout must be a positive integer');
    }
  }
  if (merged.interval !== undefined && merged.timeout !== undefined && merged.timeout < merged.interval) {
    throw new Error('[LOADER] Block "' + id + '" timeout must be >= interval');
  }
  return true;
}

function compileloaderblock(merged, id, sig) {
  loaderexpressionsignature(merged, id);

  var expression = merged.behaviour;
  var interval = (merged.interval !== undefined) ? merged.interval : null;
  var timeout = (merged.timeout !== undefined) ? merged.timeout : null;
  var markup = (typeof merged.markup === 'string' && merged.markup !== '') ? merged.markup : null;
  var overlayid = id;
  var inputnames = Array.isArray(merged.inputs) ? merged.inputs : [];
  var allowundefined = merged.allowundefinedinputs === true;
  var properties = merged;

  var innerfn = function(env) {
    var effinterval = (interval !== null) ? interval : mailboxresolve('pollinterval');
    var efftimeout = (timeout !== null) ? timeout : mailboxresolve('expectationtimeout');
    var starttime = Date.now();

    function resolvestate() {
      var state = {};
      inputnames.forEach(function(name) {
        state[name] = compilepathaccessor(name)(env);
      });
      return state;
    }

    function assertinputs(state) {
      if (allowundefined) return;
      var missing = inputnames.filter(function(k) { return state[k] === undefined; });
      if (missing.length > 0) {
        throw new Error('[LOADER] Block "' + id + '" has undefined inputs: ' + missing.join(', '));
      }
    }

    function sendloading(action) {
      var tag = GENERATETAG();
      var payload = { ACTION: action, ID: overlayid };
      if (action === 'SHOW' && markup !== null) payload.MARKUP = markup;
      if (typeof SENDINSTRUCTION === 'function') {
        SENDINSTRUCTION('RENDERACTOR', 'LOADINGINDICATOR', payload, tag, 'BLOCKCOMPILER');
      }
      return Promise.resolve();
    }

    function release() {
      return sendloading('HIDE');
    }

    function pollstep() {
      if (Date.now() - starttime >= efftimeout) {
        return release();
      }
      var state;
      try {
        state = resolvestate();
        assertinputs(state);
      } catch (stateerr) {
        return release().then(function() { throw stateerr; });
      }
      var presult;
      try {
        presult = expression(properties, state);
      } catch (sync) {
        return release().then(function() { throw sync; });
      }
      return Promise.resolve(presult).then(function(value) {
        if (!value) {
          return release();
        }
        return new Promise(function(resolve) {
          setTimeout(function() {
            resolve(pollstep());
          }, effinterval);
        });
      });
    }

    function launchbackgroundpoll() {
      Promise.resolve().then(pollstep).catch(function(err) {
        logwarn(blockcompilerstate, '[BLOCKCOMPILER]', 'loader background poll error:', id, err);
      });
    }

    return sendloading('SHOW').then(function() {
      launchbackgroundpoll();
      return {};
    });
  };

  return innerfn;
}

function buildtheoriesdebug_full(theories_block, original_input, deps, mode, fixpoint_result) {
    var snapshot_input = original_input;
    if (mode === 'name' && Array.isArray(original_input) && original_input.length > 0 && Array.isArray(original_input[0])) {
        snapshot_input = original_input[0];
    }
    var snapshot = buildtheoriesdebug(theories_block, snapshot_input, deps);
    if (!snapshot || typeof snapshot !== 'object') return snapshot;
    snapshot.mode = mode;
    snapshot.iterations = (fixpoint_result && typeof fixpoint_result.iterations === 'number') ? fixpoint_result.iterations : 0;
    snapshot.iteration_trace = (fixpoint_result && Array.isArray(fixpoint_result.iteration_trace)) ? fixpoint_result.iteration_trace : [];
    return snapshot;
}

// A DOMQUERY command resolves to a message type; the type must actually be bound in the
// single vocabulary, and its owning actor is derived from the vocabulary (no name tables).
function DOMQUERYMSGTYPEFOR(cmd) {
  if (typeof cmd !== 'string' || cmd.length === 0) return null;
  if (typeof DOMQUERYCOMMANDS === 'undefined' || !Object.prototype.hasOwnProperty.call(DOMQUERYCOMMANDS, cmd)) return null;
  var MSGTYPE = DOMQUERYCOMMANDS[cmd].MSGTYPE;
  if (typeof ACTORFORTYPE === 'function' && ACTORFORTYPE(MSGTYPE) === null) return null;
  return MSGTYPE;
}

function DOMQUERYACTORFOR(MSGTYPE) {
  if (typeof ACTORFORTYPE === 'function') {
    var ACTOR = ACTORFORTYPE(MSGTYPE);
    if (ACTOR !== null) return ACTOR;
  }
  return 'RENDERACTOR';
}

function createblockcompilers(blocktypes, inheritedkeys) {
  var compilers = {};
  function fncheckinputarray(list) {
    return Array.isArray(list) && list.every(function (x) { return typeof x === 'string' && x.length > 0; });
  }
  function fncheckreturns(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    var keys = Object.keys(obj);
    return keys.length > 0 && keys.every(function (k) { return k.length > 0 && typeof obj[k] === 'string'; });
  }
  function fnerror(kind, id, message) {
    var err = new Error(message);
    err.diagnostic = { KIND: kind, BLOCKID: id };
    return err;
  }
  function makefncapsulecallable(merged, name, sig, inheritedproperties, depsmap, contract) {
    function innerfn(packed) {
      var properties = buildproperties(merged, inheritedproperties || {});
      properties.inputs = packed.inputs;
      properties.outputs = merged.returns;
      properties.deps = depsmap;
      return Promise.resolve(merged.behaviour.apply(null, [packed.inputs, depsmap, properties]))
        .then(function(result) { return result || {}; })
        .then(function(result) { return mapoutputs(result, Object.keys(merged.returns), merged.returns); });
    }
    var wrapped = wrapcompiledfn(innerfn, 'fn', name);
    function buildinputs(names, values) {
      return names.reduce(function (out, n, i) { out[n] = values[i]; return out; }, {});
    }
    function callable(values) {
      var vals = Array.prototype.slice.call(arguments);
      if (vals.length !== contract.inputs.length) {
        throw fnerror('fnencapsulation-arity', merged.id,
          '[fnencapsulation] function "' + name + '" expects ' + contract.inputs.length +
          ' arguments (' + contract.inputs.join(', ') + '), received ' + vals.length);
      }
      var inputsmap = buildinputs(contract.inputs, vals);
      return wrapped({ inputs: inputsmap, properties: null });
    }
    return callable;
  }
  function compilefnencapsulationblock(merged, id, sig, inheritedproperties) {
    if (typeof merged.name !== 'string' || merged.name.length === 0) {
      throw fnerror('fnencapsulation-name', id, '[fnencapsulation] block "' + id + '" must declare name as a non-empty string');
    }
    if (typeof merged.behaviour !== 'function') {
      throw fnerror('fnencapsulation-behaviour', id, '[fnencapsulation] block "' + id + '" must have a behaviour function');
    }
    if (!fncheckinputarray(merged.inputs)) {
      throw fnerror('fnencapsulation-inputs', id, '[fnencapsulation] block "' + id + '" must declare "inputs" as an array of non-empty strings');
    }
    if (!fncheckreturns(merged.returns)) {
      throw fnerror('fnencapsulation-returns', id, '[fnencapsulation] block "' + id + '" must declare "returns" as an object');
    }
    if (!merged.outputs || typeof merged.outputs !== 'object' || Array.isArray(merged.outputs)) {
      throw fnerror('fnencapsulation-outputs', id, '[fnencapsulation] block "' + id + '" must declare "outputs" as an object');
    }
    if (Object.keys(merged.outputs).length !== 1) {
      throw fnerror('fnencapsulation-output-count', id, '[fnencapsulation] block "' + id + '" must declare exactly one output');
    }
    if (merged.deps !== undefined && !fncheckinputarray(merged.deps)) {
      throw fnerror('fnencapsulation-deps', id, '[fnencapsulation] block "' + id + '" must declare "deps" as an array of non-empty strings');
    }
    var depnames = merged.deps === undefined ? [] : merged.deps;
    var depsmap = RESOLVEDEPSLIST(depnames, id);
    var analysis = analyzefnblock(merged, depsmap, {}, blockcompilertools.parsesource);
    if (analysis.valid !== true) {
      var violations = analysis.violations || [];
      var diagkind = analysis.diagnostics && analysis.diagnostics.kind;
      if (diagkind === 'parser-rejected' || diagkind === 'parser-absent') {
        throw new Error('[FN_ANALYSIS_FAILED] block "' + id + '" analysis could not complete (' + diagkind + '): ' + violations.join('; '));
      }
      throw new Error('[FN_PURITY_VIOLATION] block "' + id + '" has undeclared free identifiers: ' + violations.join('; '));
    }
    var name = merged.name;
    var contract = Object.freeze({
      name: name,
      id: id,
      type: 'fn',
      inputs: Object.freeze(merged.inputs.slice()),
      outputs: Object.freeze(Object.keys(merged.returns).reduce(function (o, k) { o[k] = merged.returns[k]; return o; }, {})),
      deps: Object.freeze(depnames.slice())
    });
    var callable = makefncapsulecallable(merged, name, sig, inheritedproperties, depsmap, contract);
    var capsule = Object.freeze({ contract: contract, call: callable });
    return function(env) {
      var out = {};
      out[Object.keys(sig.outputs)[0]] = capsule;
      return out;
    };
  }

  compilers[blocktypes.fn] = function(merged, id, sig, inheritedproperties, opts) {
    var runtime = {
      blockcompilerstate: blockcompilerstate,
      logdebug: logdebug,
      logblockdebug: logblockdebug,
      compilepathaccessor: compilepathaccessor,
      buildblockproperties: buildblockproperties,
      createerrorcontext: createerrorcontext
    };
    return compilefnblock(merged, id, sig, inheritedproperties, opts, runtime);
  };
  compilers[blocktypes.fnencapsulation] = function(merged, id, sig, inheritedproperties) { return compilefnencapsulationblock(merged, id, sig, inheritedproperties); };

  compilers[blocktypes.api] = function(merged, id, sig, inherited, opts) { return compilehttpblock(merged, id, sig, false, opts); };
  compilers[blocktypes.fetch] = function(merged, id, sig, inherited, opts) { return compilehttpblock(merged, id, sig, true, opts); };

  compilers[blocktypes.writer] = function(merged, id, sig, inheritedproperties, opts) {
    if (inheritedproperties === undefined) inheritedproperties = {};
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'compiling WRITER block:', id);
    var innerfn = function(env) {
      logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'executing WRITER block:', id);
      var fn = merged.behaviour;
      if (typeof fn !== 'function') throw new Error('[WRITER] Block "' + id + '" failed validation');
      var properties = buildblockproperties(merged, inheritedproperties, sig, env);
      var inputs = properties.inputs || {};
      var deps   = properties.deps   || {};
      return Promise.resolve(fn(inputs, deps, properties)).then(function(result) {
        if (!result || typeof result !== 'object' || result.html === undefined || result.id === undefined) {
          throw new Error('[WRITER] Block "' + id + '" returned invalid result');
        }
        var target = result.id || merged.targetlabel || env.approot;
        if (!target) throw new Error('[WRITER] missing targetlabel/approot');

        var SENTINELATTR = 'data-writer-proof-id';
        var sentinelMarkup = '<span ' + SENTINELATTR + '="' + id +
          '" style="display:none" aria-hidden="true"></span>';

        var defaultTransformers = (typeof getwritertransformerset === 'function')
          ? getwritertransformerset()
          : null;
        var baseTransformers = defaultTransformers;
        if (opts && opts.writertransformers !== undefined && opts.writertransformers !== null) {
          if (baseTransformers && typeof mergewritertransformers === 'function') {
            baseTransformers = mergewritertransformers(baseTransformers, opts.writertransformers);
          } else if (typeof opts.writertransformers === 'object') {
            baseTransformers = opts.writertransformers;
          }
        }
        var activeTransformers = baseTransformers;
        if (merged && merged.transformers !== undefined && merged.transformers !== null) {
          if (activeTransformers && typeof mergewritertransformers === 'function') {
            activeTransformers = mergewritertransformers(activeTransformers, merged.transformers);
          } else if (typeof merged.transformers === 'object') {
            activeTransformers = merged.transformers;
          }
        }

        var htmlPayload = {
          ID: target,
          MARKUP: String(result.html),
          APPEND: !merged.replace,
          SENTINEL: sentinelMarkup
        };
        if (activeTransformers) {
          htmlPayload.TRANSFORMERS = activeTransformers;
        }

        return sendandawait('RENDERACTOR', 'HTML', htmlPayload, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
          .then(function(response) {
            if (response && typeof response === 'object' && response.ERROR !== undefined) {
              var htmlErr = new Error('[WRITER] HTML action failed for "' + target + '": ' +
                (typeof response.ERROR === 'string' ? response.ERROR : JSON.stringify(response.ERROR)));
              htmlErr.diagnostic = { KIND: 'writer-html-failed', TARGET: target, RESPONSE: response };
              throw htmlErr;
            }
            logdebug(blockcompilerstate, '[BLOCKCOMPILER]',
              'writer HTML response for', target, ':',
              (response && response.ERROR ? 'error' : 'ok'));

            var targetNode = document.getElementById(target);
            var sentinelFound = targetNode && targetNode.querySelector('[' + SENTINELATTR + '="' + id + '"]');
            if (!sentinelFound) {
              var proofErr = new Error('[WRITER-WRITE-PROOF-FAILED] writer "' + id +
                '" reported success but the sentinel was not found in #' + target);
              proofErr.diagnostic = {
                KIND: 'writer-write-proof-failed',
                BLOCKID: id,
                TARGET: target,
                SENTINEL: id
              };
              throw proofErr;
            }

            if (target && Object.keys(sig.outputs || {}).length > 0) {
              return EXPECTELEMENT(target, 5000, 500).then(function(domref) {
                env[Object.keys(sig.outputs)[0]] = result;
                env[target] = domref;
                return result;
              });
            }
            return result;
          });
      });
    };
    return innerfn;
  };

  compilers[blocktypes.canonical] = function(merged, id, sig, inheritedproperties) {
    if (inheritedproperties === undefined) inheritedproperties = {};
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'compiling CANONICAL block:', id);
    var innerfn = function(env) {
      var fn = merged.behaviour;
      if (typeof fn !== 'function') throw new Error('[CANONICAL] Block "' + id + '" failed validation');
      var properties = buildblockproperties(merged, inheritedproperties, sig, env);
      var inputs = properties.inputs || {};
      var deps = properties.deps || {};
      return Promise.resolve(fn(inputs, deps, properties)).then(function(result) {
        if (!result || typeof result !== 'object' || !Array.isArray(result.values)) {
          throw new Error('[CANONICAL] Block "' + id + '" returned no values array');
        }
        var payload = { VALUES: result.values };
        if (typeof result.format === 'string' && result.format.length > 0) payload.FORMAT = result.format;

        return sendandawait('RENDERACTOR', 'CANONICAL', payload,
          mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
          .then(function(response) {
            var reply = (response && response.RESPONSE !== undefined) ? response.RESPONSE : response;

            if (reply && reply.unrepresentable !== undefined) {
              var unrep = new Error('[CANONICAL] unrepresentable member: ' + reply.unrepresentable);
              unrep.diagnostic = { KIND: 'canonical-unrepresentable', BLOCKID: id, MEMBERKIND: reply.unrepresentable };
              throw unrep;
            }
            if (reply && reply.convertererror !== undefined) {
              var cerr = new Error('[CANONICAL] conversion failed: ' + reply.convertererror.message +
                ' at ' + reply.convertererror.path);
              cerr.diagnostic = { KIND: 'canonical-converter-error', BLOCKID: id, ERROR: reply.convertererror };
              throw cerr;
            }

            var shaped = iscanonicalmember(reply, 'tx-tree@1');
            if (!shaped.ok) {
              var shapeErr = new Error('[CANONICAL] the reply is not a tx-tree@1 at ' + shaped.path +
                ': ' + shaped.reason);
              shapeErr.diagnostic = { KIND: 'canonical-reply-invalid', BLOCKID: id, PATH: shaped.path, REASON: shaped.reason };
              throw shapeErr;
            }

            var rules = txtmergerules(result.rules);
            var textlen = (env && env.content && typeof env.content.textlen === 'number') ? env.content.textlen : 0;
            var commands = txtcommandsfromrules(rules, textlen);
            var converged = txconvert(reply, env, commands);
            if (converged.ok === false) {
              var refuseErr = new Error('[CANONICAL] the conversion refused the document: ' +
                converged.refusal.unrepresentable.reason);
              refuseErr.diagnostic = { KIND: 'canonical-not-an-element', BLOCKID: id,
                                       REASON: converged.refusal.unrepresentable.reason };
              throw refuseErr;
            }
            if (converged.closed !== true) {
              var convErr = new Error('[CANONICAL] the conversion did not converge within ' +
                converged.bound + ' passes');
              convErr.diagnostic = { KIND: 'canonical-not-converged', BLOCKID: id, PASSES: converged.passes, BOUND: converged.bound };
              throw convErr;
            }
            frameworkblockfn('tx.assertnormal')({ tree: converged.tree });
            return converged.tree;
          });
      });
    };
    return innerfn;
  };

  compilers[blocktypes.io] = function(merged, id, sig) {
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'compiling IO block:', id);
    var innerfn = function(env) {
      logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'executing IO block:', id);
      var io = merged.behaviour;
      if (typeof io !== 'function') throw new Error('io block "' + id + '" must declare a behaviour');
      var ioname = id;
      var inputdata = {};
      (sig.inputs || []).forEach(function(inp) { inputdata[inp] = compilepathaccessor(inp)(env); });
      return Promise.resolve(io(inputdata, env))
        .then(function(r) { return wrapblockresult(r, sig); });
    };
    return innerfn;
  };

  compilers[blocktypes.domquery] = function(merged, id, sig) {
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'compiling DOMQUERY block:', id, 'command:', merged.command && merged.command.COMMAND);
    var gatecmd = merged.command && merged.command.COMMAND;
    if (gatecmd === 'palettegenerate') {
      var gateprops = merged.command.properties || {};
      var gaters = gateprops.ruleset;
      var gatevalid = typeof gaters === 'function' || (typeof gaters === 'string' && gaters.length > 0);
      if (!gatevalid) {
        throw new Error('[DOMQUERY] palettegenerate block "' + id + '" requires command.properties.ruleset as a function or a non-empty resolveable string, got ' + (gaters === undefined ? 'undefined' : (Array.isArray(gaters) ? 'array' : typeof gaters)));
      }
    }
    var CHECKMSGTYPE = DOMQUERYMSGTYPEFOR(gatecmd);
    if (typeof gatecmd === 'string' && gatecmd.length > 0 && !CHECKMSGTYPE) {
      var UNKNOWNCMD = new Error('[DOMQUERY] block "' + id + '" unknown COMMAND: ' + gatecmd);
      UNKNOWNCMD.diagnostic = { KIND: 'domquery-command-unknown', BLOCKID: id, CMD: gatecmd };
      throw UNKNOWNCMD;
    }
    if (CHECKMSGTYPE) {
      var CHECKPROPS = (merged.command && merged.command.properties) || {};
      var BLOCKPROPS = DOMQUERYBLOCKPROPERTIES[gatecmd] || null;
      if (BLOCKPROPS) {
        var CHECKKEYS = Object.keys(CHECKPROPS);
        for (var CKI = 0; CKI < CHECKKEYS.length; CKI += 1) {
          if (BLOCKPROPS.indexOf(CHECKKEYS[CKI]) === -1) {
            var BPFAIL = new Error('[DOMQUERY] block "' + id + '" command "' + gatecmd + '" rejects property "' + CHECKKEYS[CKI] + '"; accepted: ' + BLOCKPROPS.join(', '));
            BPFAIL.diagnostic = { KIND: 'domquery-block-property', BLOCKID: id, CMD: gatecmd, PROPERTY: CHECKKEYS[CKI], ACCEPTED: BLOCKPROPS };
            throw BPFAIL;
          }
        }
      }
      var CHECKFIELDS = DOMQUERYMESSAGEFIELDS[gatecmd] || [];
      var CHECKTYPE = (typeof GETMESSAGETYPE === 'function') ? GETMESSAGETYPE(CHECKMSGTYPE) : null;
      if (typeof GETMESSAGETYPE === 'function' && !CHECKTYPE) {
        var NOTYPE = new Error('[DOMQUERY] block "' + id + '" command "' + gatecmd + '" names unregistered message type "' + CHECKMSGTYPE + '"');
        NOTYPE.diagnostic = { KIND: 'domquery-message-contract', CMD: gatecmd, TYPE: CHECKMSGTYPE, REQUIRED: [], MISSING: [], UNDECLARED: [] };
        throw NOTYPE;
      }
      if (CHECKTYPE) {
        var CHECKSTRUCT = CHECKTYPE.structure();
        var CHECKIFACE = CHECKTYPE.iface || {};
        var CHECKUNDEC = [];
        for (var CFI = 0; CFI < CHECKFIELDS.length; CFI += 1) {
          if (!Object.prototype.hasOwnProperty.call(CHECKIFACE, CHECKFIELDS[CFI])) CHECKUNDEC.push(CHECKFIELDS[CFI]);
        }
        var CHECKMISS = [];
        for (var CRI = 0; CRI < CHECKSTRUCT.required.length; CRI += 1) {
          var REQKEY = CHECKSTRUCT.required[CRI];
          if (CHECKFIELDS.indexOf(REQKEY) === -1 && MESSAGEENVELOPEKEYS[REQKEY] !== true) CHECKMISS.push(REQKEY);
        }
        if (CHECKUNDEC.length > 0 || CHECKMISS.length > 0) {
          var CFAIL = new Error('[DOMQUERY] block "' + id + '" command "' + gatecmd + '" message type "' + CHECKMSGTYPE + '" contract mismatch; required: ' + CHECKSTRUCT.required.join(', ') + '; missing: ' + CHECKMISS.join(', ') + '; undeclared: ' + CHECKUNDEC.join(', '));
          CFAIL.diagnostic = { KIND: 'domquery-message-contract', CMD: gatecmd, TYPE: CHECKMSGTYPE, REQUIRED: CHECKSTRUCT.required, MISSING: CHECKMISS, UNDECLARED: CHECKUNDEC };
          throw CFAIL;
        }
      }
    }
    var innerfn = function(env) {
      var cmd = merged.command && merged.command.COMMAND;
      if (!cmd) throw new Error('[DOMQUERY] requires COMMAND');
      var props = merged.command.properties || {};

      var resolvedvalue = props.value;
      if (typeof props.value === 'string' && (containspathaccessorchars(props.value) || (sig.inputs || []).indexOf(props.value) !== -1)) {
        resolvedvalue = compilepathaccessor(props.value)(env);
      }
      var resolvedclassname = props.classname;
      if (typeof props.classname === 'string' && (containspathaccessorchars(props.classname) || (sig.inputs || []).indexOf(props.classname) !== -1)) {
        resolvedclassname = compilepathaccessor(props.classname)(env);
      }
      var resolvedrules = props.rules;
      if (typeof props.rules === 'string' && (containspathaccessorchars(props.rules) || (sig.inputs || []).indexOf(props.rules) !== -1)) {
        resolvedrules = compilepathaccessor(props.rules)(env);
      }
      var resolvedruleset = props.ruleset;
      if (typeof props.ruleset === 'string' && (containspathaccessorchars(props.ruleset) || (sig.inputs || []).indexOf(props.ruleset) !== -1)) {
        resolvedruleset = compilepathaccessor(props.ruleset)(env);
      }
      var resolvedoverrides = props.overrides;
      if (typeof props.overrides === 'string' && (containspathaccessorchars(props.overrides) || (sig.inputs || []).indexOf(props.overrides) !== -1)) {
        resolvedoverrides = compilepathaccessor(props.overrides)(env);
      }
      if (cmd === 'palettegenerate' && typeof resolvedruleset !== 'function') {
        throw new Error('[DOMQUERY] palettegenerate block "' + id + '" RULESET must resolve to a function, got ' + (resolvedruleset === undefined ? 'undefined' : (Array.isArray(resolvedruleset) ? 'array' : typeof resolvedruleset)));
      }
      var resolvedaxes = props.axes;
      if (typeof props.axes === 'string' && (containspathaccessorchars(props.axes) || (sig.inputs || []).indexOf(props.axes) !== -1)) {
        resolvedaxes = compilepathaccessor(props.axes)(env);
      }
      var resolvedsources = props.sources;
      if (typeof props.sources === 'string' && (containspathaccessorchars(props.sources) || (sig.inputs || []).indexOf(props.sources) !== -1)) {
        resolvedsources = compilepathaccessor(props.sources)(env);
      }
      var resolvedtransducers = props.transducers;
      if (typeof props.transducers === 'string' && (containspathaccessorchars(props.transducers) || (sig.inputs || []).indexOf(props.transducers) !== -1)) {
        resolvedtransducers = compilepathaccessor(props.transducers)(env);
      }
      var resolvedsafeprops = props.safeprops;
      if (typeof props.safeprops === 'string' && (containspathaccessorchars(props.safeprops) || (sig.inputs || []).indexOf(props.safeprops) !== -1)) {
        resolvedsafeprops = compilepathaccessor(props.safeprops)(env);
      }
      var resolvedthemestyles = props.themestyles;
      if (typeof props.themestyles === 'string' && (containspathaccessorchars(props.themestyles) || (sig.inputs || []).indexOf(props.themestyles) !== -1)) {
        resolvedthemestyles = compilepathaccessor(props.themestyles)(env);
      }
      var resolvedoptions = props.options;
      if (typeof props.options === 'string' && (containspathaccessorchars(props.options) || (sig.inputs || []).indexOf(props.options) !== -1)) {
        resolvedoptions = compilepathaccessor(props.options)(env);
      }
      var resolvedviewport = props.viewport;
      if (typeof props.viewport === 'string' && (containspathaccessorchars(props.viewport) || (sig.inputs || []).indexOf(props.viewport) !== -1)) {
        resolvedviewport = compilepathaccessor(props.viewport)(env);
      }

      var msgtype = DOMQUERYMSGTYPEFOR(cmd);
      if (!msgtype) throw new Error('[DOMQUERY] unknown COMMAND: ' + cmd);

      var FIELDROW = DOMQUERYMESSAGEFIELDS[cmd] || [];
      var CANDIDATE = {
        ID: props.id,
        VALUE: resolvedvalue,
        CLASSNAME: resolvedclassname,
        RULES: resolvedrules,
        AXES: resolvedaxes,
        SOURCES: resolvedsources,
        TRANSDUCERS: resolvedtransducers,
        MODE: props.mode,
        SAFEPROPS: resolvedsafeprops,
        THEMESTYLES: resolvedthemestyles,
        MINRATIO: props.minratio,
        FORCE: props.force,
        QUERY: props.query,
        ARGUMENTS: props.arguments,
        NAME: props.name,
        TAGNAME: props.tagname,
        LIMIT: props.limit,
        OPTIONS: resolvedoptions,
        SHAPE: props.shape,
        VIEWPORT: resolvedviewport,
        HEIGHT: props.height,
        RULESET: resolvedruleset,
        OVERRIDES: resolvedoverrides
      };
      var outbound = {};
      FIELDROW.forEach(function (FK) {
        if (Object.prototype.hasOwnProperty.call(CANDIDATE, FK)) outbound[FK] = CANDIDATE[FK];
      });

      return sendandawait(DOMQUERYACTORFOR(msgtype), msgtype, outbound, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT', { BLOCKID: id, CMD: cmd, ORIGIN: 'domquery' })
        .then(function(r) {
          if (r && typeof r === 'object' && !Array.isArray(r) &&
              Object.prototype.hasOwnProperty.call(r, 'HTML') &&
              Object.prototype.hasOwnProperty.call(r, 'VIEWPORT') &&
              Object.prototype.hasOwnProperty.call(r, 'ACTORREGISTRY') &&
              Object.prototype.hasOwnProperty.call(r, 'SCRIPTTAGS')) {
            var shapeErr = new Error('[RESPONSE-SHAPE-VIOLATION] DOMQUERY ' + cmd +
              ' received the RENDERACTOR env slice for id "' + props.id +
              '" — the response chain has been corrupted');
            shapeErr.diagnostic = {
              KIND: 'response-shape-violation',
              CMD: cmd,
              ID: props.id,
              RECEIVED_KEYS: Object.keys(r)
            };
            throw shapeErr;
          }
          if (r && typeof r === 'object' && r.ERROR !== undefined) {
            var domqErr = new Error('[DOMQUERY] ' + cmd + ' failed for id "' + props.id + '": ' +
              (typeof r.ERROR === 'string' ? r.ERROR : JSON.stringify(r.ERROR)));
            domqErr.diagnostic = { KIND: 'domquery-renderactor-failed', CMD: cmd, ID: props.id, RESPONSE: r };
            throw domqErr;
          }
          var appliedinfo = '';
          if (r && typeof r === 'object' && r.APPLIED !== undefined) {
            appliedinfo = ' APPLIED=' + r.APPLIED;
            if (r.BYTES !== undefined) {
              appliedinfo = appliedinfo + ' BYTES=' + r.BYTES;
            }
          }
          logdebug(blockcompilerstate, '[BLOCKCOMPILER]',
            'domquery', cmd, 'for', props.id, ':',
            (r && typeof r === 'object' && r.ERROR ? 'error' : 'ok') + appliedinfo);
          if (cmd === 'palettegenerate' && r && typeof r === 'object' && r.PALETTE !== undefined) {
            return wrapblockresult(r.PALETTE, sig);
          }
          return wrapblockresult(r, sig);
        });
    };
    return innerfn;
  };

  compilers[blocktypes.crypto] = function(merged, id, sig) {
    var innerfn = function(env) {
      var outputkey = Object.keys(sig.outputs || {})[0];
      if (!outputkey) throw new Error('[crypto] requires outputs');
      var bytes = merged.bytes === undefined ? 512 : merged.bytes;
      if (typeof bytes !== 'number' || bytes <= 0) throw new Error('[crypto] bytes must be a positive number');

      return sendandawait('RENDERACTOR', 'CRYPTO', { BYTES: bytes }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
        .then(function(r) { return wrapblockresult(r, sig); });
    };
    return innerfn;
  };

  compilers[blocktypes.wait] = function(merged, id, sig) {
    var innerfn = function(env) {
      var ms = typeof merged.ms === 'number' ? merged.ms : compilepathaccessor(merged.ms)(env);
      if (typeof ms !== 'number' || ms < 0) throw new Error('[wait] invalid ms');
      return new Promise(function(r) { setTimeout(r, ms); })
        .then(function() { return wrapblockresult({}, sig); });
    };
    return innerfn;
  };

  compilers[blocktypes.executionquery] = function(merged, id, sig) {
    var innerfn = function(env) {
      var command = merged.command || {};
      var cmd = command.COMMAND;
      var args = command.args || {};

      var responsetype = 'TASKRESULT';
      var msgtype;
      switch (cmd) {
        case 'get': msgtype = 'GETSTATUS'; break;
        case 'tasks': msgtype = 'GETTASKS'; break;
        case 'taskstatus': msgtype = 'GETTASKSTATUS'; break;
        case 'awaittask': msgtype = 'AWAITTASK'; break;
        case 'canceltask': msgtype = 'CANCELTASK'; break;
        case 'stoptask': msgtype = 'STOPTASK'; break;
        default: throw new Error('[executionquery] unknown command: ' + cmd);
      }
      return sendandawait('EXECUTIONACTOR', msgtype, args, mailboxresolve('mailboxwaittimeout'), responsetype)
        .then(function(r) { return wrapblockresult(r, sig); });
    };
    return innerfn;
  };

  compilers[blocktypes.loader] = function(merged, id, sig) {
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'compiling LOADER block:', id);
    return compileloaderblock(merged, id, sig);
  };

  compilers[blocktypes.captureerror] = function(merged, id, sig) {
    return merged.behaviour;
  };

  compilers[blocktypes.theory] = function(merged, id, sig) {
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'compiling THEORY block:', id, 'command:', merged.command && merged.command.COMMAND);
    var innerfn = function(env) {
      var props = (merged.command && merged.command.properties) || {};
      var cmd = merged.command && merged.command.COMMAND;
      var inheritedproperties = {};
      var blockprops = buildblockproperties(merged, inheritedproperties, sig, env);
      var inputs = blockprops.inputs || {};
      var deps = blockprops.deps || {};
      var inputnames = sig.inputs || [];
      var outputnames = Object.keys(sig.outputs || {});

      if (cmd === 'inittheory') {
        if (inputnames.length !== 0 || outputnames.length !== 1) {
          var e1 = new Error('[theory] invalid-inittheory-shape');
          e1.diagnostic = { KIND: 'invalid-inittheory-shape', INPUTS: inputnames, OUTPUTS: outputnames };
          throw e1;
        }
        var statekey0 = outputnames[0];
        var out0 = {};
        out0[statekey0] = maketheoryblock();
        return out0;
      }

      if (cmd === 'addtheoryfunction' || cmd === 'addtheory') {
        if (inputnames.length !== 1 ||
            outputnames.length !== 1 ||
            outputnames[0] !== inputnames[0]) {
          var e2 = new Error('[theory] invalid-accumulator-shape');
          e2.diagnostic = { KIND: 'invalid-accumulator-shape', INPUTS: inputnames, OUTPUTS: outputnames };
          throw e2;
        }
        var statekey1 = inputnames[0];
        var state1 = inputs[statekey1];

        if (cmd === 'addtheoryfunction') {
          var fnval = deps[props.fnname];
          var tf1 = maketheoryfunction(props.name, fnval);
          var newstate1 = addtheoryfunction(state1, tf1);
          var out1 = {};
          out1[statekey1] = newstate1;
          return out1;
        }

        var witnessvalues = (props.witnesses || []).map(function (w) {
          var wtf = maketheoryfunction(w.name, deps[w.fnname]);
          return makewitness(w.name, w.weight, wtf);
        });
        var extractor = maketheoryfunction(props.extractorname, deps[props.extractorfnname]);
        var theory = maketheory(props.theoryid, witnessvalues, extractor);
        var newstate2 = addtheory(state1, theory);
        var out2 = {};
        out2[statekey1] = newstate2;
        return out2;
      }

      if (cmd === 'runtheories') {
        if (inputnames.length < 2) {
          var e3 = new Error('[theory] invalid-runtheories-shape');
          e3.diagnostic = { KIND: 'invalid-runtheories-shape', REASON: 'too-few-inputs', INPUTS: inputnames };
          throw e3;
        }
        if (inputnames.indexOf(props.leafinput) === -1) {
          var e4 = new Error('[theory] invalid-runtheories-shape');
          e4.diagnostic = { KIND: 'invalid-runtheories-shape', REASON: 'leafinput-not-in-inputs', LEAFINPUT: props.leafinput, INPUTS: inputnames };
          throw e4;
        }
        var statekey2 = inputnames[0];
        if (statekey2 === props.leafinput) {
          var e5 = new Error('[theory] invalid-runtheories-shape');
          e5.diagnostic = { KIND: 'invalid-runtheories-shape', REASON: 'statekey-equals-leafinput', STATEKEY: statekey2, LEAFINPUT: props.leafinput };
          throw e5;
        }
        var mode;
        if (props.mode === 'region') { mode = 'region'; }
        else if (props.mode === 'name' || props.mode === undefined) { mode = 'name'; }
        else {
          var e6m = new Error('[theory] unknown-mode');
          e6m.diagnostic = { KIND: 'unknown-mode', MODE: props.mode };
          throw e6m;
        }
        var required_keys = (mode === 'region')
            ? ['ingredientregions', 'regions_count']
            : ['ingredientnames', 'ingredientcount'];
        var required_ok = required_keys.every(function (k) { return outputnames.indexOf(k) !== -1; });
        if (!required_ok) {
            var e6 = new Error('[theory] invalid-runtheories-shape');
            e6.diagnostic = { KIND: 'invalid-runtheories-shape', REASON: 'missing-required-output', MODE: mode, OUTPUTS: outputnames, REQUIRED: required_keys };
            throw e6;
        }
        var allowed = required_keys.concat(['theoriesdebug']);
        var all_ok = outputnames.every(function (k) { return allowed.indexOf(k) !== -1; });
        if (!all_ok) {
            var e6b = new Error('[theory] invalid-runtheories-shape');
            e6b.diagnostic = { KIND: 'invalid-runtheories-shape', REASON: 'unexpected-output-keys', MODE: mode, OUTPUTS: outputnames };
            throw e6b;
        }
        var has_debug_output = outputnames.indexOf('theoriesdebug') !== -1;
        if (has_debug_output && props.debug !== true) {
            var e6c = new Error('[theory] invalid-runtheories-shape');
            e6c.diagnostic = { KIND: 'invalid-runtheories-shape', REASON: 'theoriesdebug-output-requires-debug-true', DEBUG: props.debug, OUTPUTS: outputnames };
            throw e6c;
        }
        var theories_accumulator = inputs[statekey2];
        var leaf_value = inputs[props.leafinput];
        var fixpoint_result;
        var out;
        if (mode === 'region') {
            fixpoint_result = runregionfixpoint(theories_accumulator, leaf_value, deps);
            out = { ingredientregions: fixpoint_result.regions, regions_count: fixpoint_result.regions.length };
        } else {
            fixpoint_result = runnamefixpoint(theories_accumulator, leaf_value, deps);
            out = { ingredientnames: fixpoint_result.names, ingredientcount: fixpoint_result.names.length };
        }
        if (props.debug === true) {
            var report = buildtheoriesdebug_full(theories_accumulator, leaf_value, deps, mode, fixpoint_result);
            if (has_debug_output) {
                out.theoriesdebug = report;
            }
            if (typeof SENDINSTRUCTION === 'function' && ACTORTYPEBOUND('DEBUGACTOR', 'LOGLINE')) {
                try {
                    SENDINSTRUCTION('DEBUGACTOR', 'LOGLINE', {
                        LEVEL: 'info',
                        MESSAGE: 'theory-debug',
                        DATA: { blockid: id, mode: mode, report: report },
                        TIMESTAMP: Date.now(),
                        PREFIX: 'theory'
                    }, null, 'THEORY-DEBUG');
                } catch (notifyerr) {  }
            }
            if (typeof logblockdebug === 'function' && typeof blockcompilerstate === 'object') {
                try {
                    logblockdebug(blockcompilerstate, '[THEORY-DEBUG]', id, report);
                } catch (logerr) {  }
            }
        }
        return out;
      }

      var e7 = new Error('[theory] invalid-command: ' + String(cmd));
      e7.diagnostic = { KIND: 'invalid-command', CMD: cmd };
      throw e7;
    };
    return innerfn;
  };

  compilers[blocktypes.assertion] = function(merged, id, sig, inheritedproperties) {
    if (inheritedproperties === undefined) inheritedproperties = {};
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'compiling ASSERTION block:', id);
    var innerfn = function(env) {
      var properties = buildblockproperties(merged, inheritedproperties, sig, env);
      var contract = merged.assertions;
      if (!contract || contract.element !== 'CONTRACT' || !Array.isArray(contract.assertions)) {
        throw new Error('[ASSERTION] block "' + id + '" must declare assertions from makecontract(...)');
      }
      var table = contract.assertions.map(function(entry) {
        var value = compilepathaccessor(entry.input)(env);
        var values = {};
        entry.fields.forEach(function(f) {
          if (f === 'receivedtype') values.receivedtype = typeof value;
          else if (f === 'isnull') values.isnull = (value === null);
          else if (f === 'isundef') values.isundef = (value === undefined);
          else if (f === 'isarray') values.isarray = Array.isArray(value);
          else if (f === 'length') values.length = (value && typeof value.length === 'number') ? value.length : null;
          else if (f === 'value') values.value = value;
          else if (f === 'path') values.path = entry.input;
        });
        try {
          var result = entry.test(value);
          return { desc: entry.desc, ok: result === true, fields: entry.fields, values: values };
        } catch (e) {
          return { desc: entry.desc, ok: false, fields: entry.fields, values: values, threw: true, error: e && e.message ? e.message : String(e) };
        }
      });
      var assert_ok = table.every(function(e) { return e.ok === true; });
      if (merged.mode !== 'data' && !assert_ok) {
        var first = null;
        table.some(function(e) { if (!e.ok) { first = e; return true; } return false; });
        var failureerror = new Error('[CONTRACT_FAIL:' + (first ? first.desc : 'unknown') + ']');
        failureerror.contractfail = { element: 'CONTRACT_FAIL', table: table, first: first };
        throw failureerror;
      }
      return { assert_ok: assert_ok, assert_table: table };
    };
    return innerfn;
  };

  return compilers;
}
var blockcompilerstate = { level: createverbosityconstants().DEBUG };

var frontendbase = (typeof window !== 'undefined') ? window.location.origin + '/' : '';

var blockcompilertools = {
  parsesource: (typeof parsesource === 'function') ? parsesource :
    (typeof detectfreeidentifiers === 'function') ? function(src) {
      try {
        return { ok: true, identifiers: detectfreeidentifiers(src), errors: [] };
      } catch (e) {
        return { ok: false, identifiers: [], errors: [e && e.message ? e.message : String(e)] };
      }
    } : function() {
      return { ok: false, identifiers: [], errors: ['no free variable parser available'] };
    }
};

function createblockcompilerconstants() {
  return {
    blocktypes: {
      fn: 'fn', api: 'api', fetch: 'fetch', writer: 'writer',
      io: 'io', domquery: 'domquery', crypto: 'crypto',
      canonical: 'canonical',
      wait: 'wait', executionquery: 'executionquery',
      loader: 'loader',
      captureerror: 'captureerror',
      theory: 'theory',
      assertion: 'assertion',
      fnencapsulation: 'fnencapsulation'
    },
    inheritedkeys: ['authsessionaccesstoken', 'currenttheme', 'themetokens', 'cssprefix', 'agents']
  };
}
