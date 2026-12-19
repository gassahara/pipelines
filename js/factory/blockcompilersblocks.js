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

function createblockcompilers(blocktypes, inheritedkeys, options) {
  var compilers = {};
  function fncopyarray(list, i, out) {
    if (i >= list.length) return out;
    out.push(list[i]);
    return fncopyarray(list, i + 1, out);
  }
  function fncopyobject(obj, keys, i, out) {
    if (i >= keys.length) return out;
    out[keys[i]] = obj[keys[i]];
    return fncopyobject(obj, keys, i + 1, out);
  }
  function fncheckinputarray(list) {
    if (!Array.isArray(list)) return false;
    function step(i) {
      if (i >= list.length) return true;
      if (typeof list[i] !== 'string' || list[i].length === 0) return false;
      return step(i + 1);
    }
    return step(0);
  }
  function fncheckreturns(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    var keys = Object.keys(obj);
    if (keys.length === 0) return false;
    function step(i) {
      if (i >= keys.length) return true;
      if (keys[i].length === 0 || typeof obj[keys[i]] !== 'string') return false;
      return step(i + 1);
    }
    return step(0);
  }
  function fnerror(kind, id, message) {
    var err = new Error(message);
    err.diagnostic = { KIND: kind, BLOCKID: id };
    return err;
  }
  function fnresolvedeps(names, id, depsmap, i) {
    if (i >= names.length) return depsmap;
    var key = names[i];
    var scoped = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
    var value = scoped[key];
    if (value === undefined) {
      throw new Error('[buildblockproperties] Missing dependencies for block "' + id + '": ' + names.slice(i).join(', '));
    }
    depsmap[key] = value;
    return fnresolvedeps(names, id, depsmap, i + 1);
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
    function buildinputs(names, values, i) {
      if (i >= names.length) return {};
      var out = buildinputs(names, values, i + 1);
      out[names[i]] = values[i];
      return out;
    }
    function callable(values) {
      var vals = Array.prototype.slice.call(arguments);
      if (vals.length !== contract.inputs.length) {
        throw fnerror('fnencapsulation-arity', merged.id,
          '[fnencapsulation] function "' + name + '" expects ' + contract.inputs.length +
          ' arguments (' + contract.inputs.join(', ') + '), received ' + vals.length);
      }
      var inputsmap = buildinputs(contract.inputs, vals, 0);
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
    var depsmap = fnresolvedeps(depnames, id, {}, 0);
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
      inputs: Object.freeze(fncopyarray(merged.inputs, 0, [])),
      outputs: Object.freeze(fncopyobject(merged.returns, Object.keys(merged.returns), 0, {})),
      deps: Object.freeze(fncopyarray(depnames, 0, []))
    });
    var callable = makefncapsulecallable(merged, name, sig, inheritedproperties, depsmap, contract);
    var capsule = Object.freeze({ contract: contract, call: callable });
    return function(env) {
      var out = {};
      out[Object.keys(sig.outputs)[0]] = capsule;
      return out;
    };
  }

  compilers[blocktypes.fn] = function(merged, id, sig, inheritedproperties) {
    var runtime = {
      blockcompilerstate: blockcompilerstate,
      logdebug: logdebug,
      logblockdebug: logblockdebug,
      compilepathaccessor: compilepathaccessor,
      buildblockproperties: buildblockproperties,
      createerrorcontext: createerrorcontext
    };
    return compilefnblock(merged, id, sig, inheritedproperties, options, runtime);
  };
  compilers[blocktypes.fnencapsulation] = function(merged, id, sig, inheritedproperties) { return compilefnencapsulationblock(merged, id, sig, inheritedproperties); };

  compilers[blocktypes.api] = function(merged, id, sig) { return compilehttpblock(merged, id, sig, false, options); };
  compilers[blocktypes.fetch] = function(merged, id, sig) { return compilehttpblock(merged, id, sig, true, options); };

  compilers[blocktypes.writer] = function(merged, id, sig, inheritedproperties) {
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
        if (options && options.writertransformers !== undefined && options.writertransformers !== null) {
          if (baseTransformers && typeof mergewritertransformers === 'function') {
            baseTransformers = mergewritertransformers(baseTransformers, options.writertransformers);
          } else if (typeof options.writertransformers === 'object') {
            baseTransformers = options.writertransformers;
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
