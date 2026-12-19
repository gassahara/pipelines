function buildtheoriesdebug(block, leafast, deps) {
    if (!block || !Array.isArray(block.theories)) {
        return {
            schema: 'theoriesdebug.v1',
            error: 'invalid-theory-block',
            received_type: typeof block
        };
    }
    var leaf_count = Array.isArray(leafast) ? leafast.length : 0;

    function summarize_leaf() {
        if (!Array.isArray(leafast) || leafast.length === 0) {
            return { length: 0, first_node_kind: null, first_tag: null, first_text_preview: null };
        }
        var first = leafast[0];
        var kind = 'unknown';
        if (first && typeof first.tag === 'string') kind = 'element';
        else if (first && typeof first.text === 'string') kind = 'text';
        var tag = (kind === 'element') ? first.tag : null;
        var text = null;
        if (kind === 'text' && typeof first.text === 'string') {
            var t = first.text;
            text = t.length > 80 ? t.slice(0, 80) + '\u2026' : t;
        }
        return { length: leaf_count, first_node_kind: kind, first_tag: tag, first_text_preview: text };
    }

    function evalwitness(w, idx) {
        var entry = {
            index: idx,
            name: (w && typeof w.name === 'string') ? w.name : 'unknown',
            weight: (w && typeof w.weight === 'number') ? w.weight : 0,
            fired: false, threw: false, error_message: null
        };
        if (!w || !w.theoryfunction || typeof w.theoryfunction.fn !== 'function') {
            entry.threw = true;
            entry.error_message = 'witness fn not callable';
            return entry;
        }
        try {
            entry.fired = !!w.theoryfunction.fn(leafast, deps);
        } catch (e) {
            entry.threw = true;
            entry.error_message = (e && e.message) ? e.message : String(e);
        }
        return entry;
    }

    function evaltheory(t, idx) {
        var wits = (t && Array.isArray(t.witnesses)) ? t.witnesses : [];
        var wentries = wits.map(evalwitness);
        var score = wentries.reduce(function (acc, w) {
            return acc + (w.fired ? w.weight : 0);
        }, 0);
        return {
            index: idx,
            theoryid: (t && typeof t.theoryid === 'string') ? t.theoryid : 'unknown',
            score: score,
            is_winner: false,
            witness_count: wentries.length,
            witnesses: wentries,
            extractor_ran: false,
            extractor_result_type: 'undefined',
            extractor_result_length: null,
            extractor_result_sample: null,
            extractor_error_message: null
        };
    }

    var tentries = block.theories.map(evaltheory);

    var winner_idx = null;
    tentries.forEach(function (te, i) {
        if (winner_idx === null) { winner_idx = i; return; }
        if (te.score > tentries[winner_idx].score) { winner_idx = i; }
    });

    var winner_names = [];
    var winner_summary = null;

    if (winner_idx !== null) {
        tentries[winner_idx].is_winner = true;
        var wt = block.theories[winner_idx];
        if (wt && wt.extractor && typeof wt.extractor.fn === 'function') {
            try {
                var names = wt.extractor.fn(leafast, deps);
                tentries[winner_idx].extractor_ran = true;
                tentries[winner_idx].extractor_result_type = Array.isArray(names) ? 'array' : typeof names;
                if (Array.isArray(names)) {
                    tentries[winner_idx].extractor_result_length = names.length;
                    tentries[winner_idx].extractor_result_sample = names.slice(0, 3);
                    winner_names = names;
                }
            } catch (e) {
                tentries[winner_idx].extractor_ran = true;
                tentries[winner_idx].extractor_error_message =
                    (e && e.message) ? e.message : String(e);
            }
        }
        winner_summary = {
            theoryid: tentries[winner_idx].theoryid,
            score: tentries[winner_idx].score,
            names_count: (tentries[winner_idx].extractor_result_length !== null)
                ? tentries[winner_idx].extractor_result_length
                : 0
        };
    }

    var totals = tentries.reduce(function (acc, te) {
        return {
            theories_evaluated: acc.theories_evaluated + 1,
            witnesses_evaluated: acc.witnesses_evaluated + te.witnesses.length,
            witnesses_fired: acc.witnesses_fired + te.witnesses.filter(function (w) { return w.fired; }).length
        };
    }, { theories_evaluated: 0, witnesses_evaluated: 0, witnesses_fired: 0 });

    return {
        schema: 'theoriesdebug.v1',
        leafinput_count: leaf_count,
        leafinput_summary: summarize_leaf(),
        theories: tentries,
        winner: winner_summary,
        winner_names_verbatim: winner_names,
        totals: totals
    };
}

function removenodefromast(ast, node) {
    if (!Array.isArray(ast)) return ast;
    if (!node || typeof node !== 'object') return ast;
    var out = [];
    function step(i) {
        if (i >= ast.length) return out;
        var n = ast[i];
        if (n === node) return step(i + 1);
        if (n && typeof n.tag === 'string' && Array.isArray(n.children)) {
            var newchildren = removenodefromast(n.children, node);
            var changed = newchildren.length !== n.children.length;
            if (!changed) {
                var j = 0;
                function cmp() {
                    if (changed || j >= newchildren.length) return;
                    if (newchildren[j] !== n.children[j]) { changed = true; return; }
                    j = j + 1;
                    cmp();
                }
                cmp();
            }
            if (changed) {
                out.push({ tag: n.tag, children: newchildren });
            } else {
                out.push(n);
            }
        } else {
            out.push(n);
        }
        return step(i + 1);
    }
    return step(0);
}

function countnodes(ast) {
    if (!Array.isArray(ast)) return 0;
    function step(i, count) {
        if (i >= ast.length) return count;
        var n = ast[i];
        var next = count + 1;
        if (n && typeof n.tag === 'string' && Array.isArray(n.children)) {
            next = next + countnodes(n.children);
        }
        return step(i + 1, next);
    }
    return step(0, 0);
}

function runregionfixpoint(theories, initial_ast, deps) {
    if (!Array.isArray(initial_ast)) {
        return { regions: [], iterations: 0, iteration_trace: [] };
    }
    var max_iterations = countnodes(initial_ast) + 1;
    var accumulator = [];
    var iteration_trace = [];
    var current = initial_ast;
    var iteration = 0;
    function loop() {
        if (iteration >= max_iterations) return;
        var rr = runtheories(theories, current, deps);
        if (!rr || rr.score === 0) {
            iteration_trace.push({ iteration: iteration, theoryid: null, score: 0, region_count: 0 });
            iteration = iteration + 1;
            return;
        }
        if (!Array.isArray(rr.names) || rr.names.length === 0) {
            iteration_trace.push({ iteration: iteration, theoryid: rr.theoryname, score: rr.score, region_count: 0 });
            iteration = iteration + 1;
            return;
        }
        var region = rr.names[0];
        if (!region || typeof region !== 'object' ||
            (typeof region.tag !== 'string' && typeof region.text !== 'string')) {
            iteration_trace.push({ iteration: iteration, theoryid: rr.theoryname, score: rr.score, region_count: 0, invalid_region: true });
            iteration = iteration + 1;
            return;
        }
        accumulator.push(region);
        iteration_trace.push({ iteration: iteration, theoryid: rr.theoryname, score: rr.score, region_count: 1 });
        current = removenodefromast(current, region);
        if (countnodes(current) === 0) { iteration = iteration + 1; return; }
        iteration = iteration + 1;
        loop();
    }
    loop();
    return { regions: accumulator, iterations: iteration, iteration_trace: iteration_trace };
}

function runnamefixpoint(theories, leaf_value, deps) {
    var regions = [];
    if (Array.isArray(leaf_value)) {
        if (leaf_value.length === 0) { regions = []; }
        else if (Array.isArray(leaf_value[0])) { regions = leaf_value; }
        else { regions = [leaf_value]; }
    }
    var all_names = [];
    var all_seen = {};
    var total_iterations = 0;
    var iteration_trace = [];
    function process_region(region, region_idx) {
        var max_iterations = countnodes(region) + 1;
        var current = region;
        var iteration = 0;
        function loop() {
            if (iteration >= max_iterations) return;
            if (typeof THEORYCONSUMECHANNEL !== 'undefined' && THEORYCONSUMECHANNEL) {
                THEORYCONSUMECHANNEL.active = true;
                THEORYCONSUMECHANNEL.consumed = null;
            }
            var rr = runtheories(theories, current, deps);
            if (typeof THEORYCONSUMECHANNEL !== 'undefined' && THEORYCONSUMECHANNEL) {
                THEORYCONSUMECHANNEL.active = false;
            }
            if (!rr || rr.score === 0) {
                iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: null, score: 0, names_count: 0, consumed_count: 0 });
                iteration = iteration + 1;
                return;
            }
            if (!Array.isArray(rr.names) || rr.names.length === 0) {
                iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: rr.theoryname, score: rr.score, names_count: 0, consumed_count: 0 });
                iteration = iteration + 1;
                return;
            }
            var valid_names = rr.names.filter(function (n) { return typeof n === 'string'; });
            if (valid_names.length === 0) {
                iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: rr.theoryname, score: rr.score, names_count: 0, consumed_count: 0 });
                iteration = iteration + 1;
                return;
            }
            var consumed = null;
            if (typeof THEORYCONSUMECHANNEL !== 'undefined' && THEORYCONSUMECHANNEL && Array.isArray(THEORYCONSUMECHANNEL.consumed)) {
                consumed = THEORYCONSUMECHANNEL.consumed;
            }
            if (!consumed || consumed.length === 0) {
                iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: rr.theoryname, score: rr.score, names_count: valid_names.length, consumed_count: 0 });
                iteration = iteration + 1;
                return;
            }
            valid_names.forEach(function (name) {
                if (all_seen[name] !== true) {
                    all_seen[name] = true;
                    all_names.push(name);
                }
            });
            iteration_trace.push({ region: region_idx, iteration: iteration, theoryid: rr.theoryname, score: rr.score, names_count: valid_names.length, consumed_count: consumed.length });
            var next_current = current;
            consumed.forEach(function (node) { next_current = removenodefromast(next_current, node); });
            current = next_current;
            if (countnodes(current) === 0) { iteration = iteration + 1; return; }
            iteration = iteration + 1;
            loop();
        }
        loop();
        total_iterations = total_iterations + iteration;
    }
    function step(i) {
        if (i >= regions.length) return;
        process_region(regions[i], i);
        return step(i + 1);
    }
    step(0);
    return { names: all_names, iterations: total_iterations, iteration_trace: iteration_trace };
}

var TRIGGERELEMENTEVENTS = Object.freeze(['click', 'input', 'change', 'hover', 'mouseexit']);
var TRIGGERWINDOWEVENTS = Object.freeze(['resize', 'orientationchange', 'popstate', 'hashchange']);
var TRIGGEREVENTALIASES = Object.freeze({ hover: 'mouseenter', mouseexit: 'mouseleave' });

function TRIGGERLISTCONTAINS(LIST, VALUE) {
  if (typeof DOMEVENTALLOWED === 'function' && typeof VALUE === 'string' && DOMEVENTALLOWED(VALUE)) return true;
  for (var I = 0; I < LIST.length; I += 1) { if (LIST[I] === VALUE) return true; }
  return false;
}

function TRIGGERFAIL(KIND, MESSAGE) {
  var E = new Error('[trigger:' + KIND + '] ' + MESSAGE);
  E.diagnostic = { KIND: 'trigger-invalid', TRIGGERKIND: KIND };
  return E;
}

function TRIGGERELEMENTCOMPILER(MERGED, ID, SIG, INHERITED) {
  var SOURCEID = MERGED.sourceid;
  if (typeof SOURCEID !== 'string' || SOURCEID.length === 0) {
    throw TRIGGERFAIL('element', 'sourceid must be a non-empty string');
  }
  var EVENT = MERGED.event;
  if (typeof EVENT !== 'string' || !TRIGGERLISTCONTAINS(TRIGGERELEMENTEVENTS, EVENT)) {
    throw TRIGGERFAIL('element', 'event must be one of ' + TRIGGERELEMENTEVENTS.join(', '));
  }
  var SPEC = Object.freeze({
    KIND: 'element', SOURCEID: SOURCEID, EVENT: EVENT,
    DOMEVENT: TRIGGEREVENTALIASES[EVENT] || EVENT
  });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERWINDOWCOMPILER(MERGED, ID, SIG, INHERITED) {
  var EVENT = MERGED.event;
  if (typeof EVENT !== 'string' || !TRIGGERLISTCONTAINS(TRIGGERWINDOWEVENTS, EVENT)) {
    throw TRIGGERFAIL('window', 'event must be one of ' + TRIGGERWINDOWEVENTS.join(', '));
  }
  var SPEC = Object.freeze({ KIND: 'window', EVENT: EVENT });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERLOCATIONCOMPILER(MERGED, ID, SIG, INHERITED) {
  var SPEC = Object.freeze({ KIND: 'location' });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERVIEWPORTCOMPILER(MERGED, ID, SIG, INHERITED) {
  if (MERGED.minwidthdelta !== undefined &&
      (typeof MERGED.minwidthdelta !== 'number' || !isFinite(MERGED.minwidthdelta) || MERGED.minwidthdelta < 0)) {
    throw TRIGGERFAIL('viewport', 'minwidthdelta must be a finite number >= 0');
  }
  if (MERGED.minheightdelta !== undefined &&
      (typeof MERGED.minheightdelta !== 'number' || !isFinite(MERGED.minheightdelta) || MERGED.minheightdelta < 0)) {
    throw TRIGGERFAIL('viewport', 'minheightdelta must be a finite number >= 0');
  }
  var SPEC = Object.freeze({
    KIND: 'viewport',
    MINWIDTHDELTA: (MERGED.minwidthdelta === undefined) ? 8 : MERGED.minwidthdelta,
    MINHEIGHTDELTA: (MERGED.minheightdelta === undefined) ? 0 : MERGED.minheightdelta
  });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERTIMECOMPILER(MERGED, ID, SIG, INHERITED) {
  if (typeof MERGED.delay !== 'number' || !isFinite(MERGED.delay) || MERGED.delay <= 0) {
    throw TRIGGERFAIL('time', 'delay must be a finite number > 0');
  }
  if (MERGED.repeat !== undefined && typeof MERGED.repeat !== 'boolean') {
    throw TRIGGERFAIL('time', 'repeat must be a boolean');
  }
  var SPEC = Object.freeze({ KIND: 'time', DELAY: MERGED.delay, REPEAT: MERGED.repeat === true });
  return function(env) { return { TRIGGER: SPEC }; };
}

TRIGGERELEMENTCOMPILER.sync = true;
TRIGGERWINDOWCOMPILER.sync = true;
TRIGGERLOCATIONCOMPILER.sync = true;
TRIGGERVIEWPORTCOMPILER.sync = true;
TRIGGERTIMECOMPILER.sync = true;

// VARIABLE MONITORING trigger: stage runs when a variable meets a condition expression.
function TRIGGERVARIABLECOMPILER(MERGED, ID, SIG, INHERITED) {
  var VARIABLE = MERGED.variable;
  if (typeof VARIABLE !== 'string' || VARIABLE.length === 0) {
    throw TRIGGERFAIL('variable', 'variable must be a non-empty string');
  }
  var CONDITION = MERGED.condition;
  if (CONDITION !== undefined && typeof CONDITION !== 'function') {
    throw TRIGGERFAIL('variable', 'condition must be a function (value, env) => boolean');
  }
  if (MERGED.delay !== undefined && (typeof MERGED.delay !== 'number' || !isFinite(MERGED.delay) || MERGED.delay <= 0)) {
    throw TRIGGERFAIL('variable', 'delay must be a finite number > 0');
  }
  var SPEC = Object.freeze({
    KIND: 'variable', VARIABLE: VARIABLE,
    CONDITION: CONDITION || null,
    DELAY: (MERGED.delay === undefined) ? null : MERGED.delay
  });
  return function(env) { return { TRIGGER: SPEC }; };
}
TRIGGERVARIABLECOMPILER.sync = true;

blockinterface('triggerelement', { params: blockparams('object', ['sourceid','event'], { sourceid: 'string', event: 'string' }), compile: TRIGGERELEMENTCOMPILER, sync: true });
blockinterface('triggerwindow', { params: blockparams('object', ['event'], { event: 'string' }), compile: TRIGGERWINDOWCOMPILER, sync: true });
blockinterface('triggerlocation', { params: blockparams('object', [], {}), compile: TRIGGERLOCATIONCOMPILER, sync: true });
blockinterface('triggerviewport', { params: blockparams('object', ['minwidthdelta','minheightdelta'], { minwidthdelta: 'number', minheightdelta: 'number' }), compile: TRIGGERVIEWPORTCOMPILER, sync: true });
blockinterface('triggertime', { params: blockparams('object', ['delay','repeat'], { delay: 'number', repeat: 'boolean' }), compile: TRIGGERTIMECOMPILER, sync: true });
blockinterface('triggervariable', { params: blockparams('object', ['variable','condition','delay'], { variable: 'string', condition: 'function', delay: 'number' }), compile: TRIGGERVARIABLECOMPILER, sync: true });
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

blockinterface('panelcontainer', { params: blockparams('object', ['command'], { command: 'object' }), compile: compilepanelcontainerblock });
blockinterface('panecontainer', { params: blockparams('object', ['command'], { command: 'object' }), compile: compilepanecontainerblock });
blockinterface('modalpanel', { params: blockparams('object', ['command'], { command: 'object' }), compile: compilemodalpanelblock });
blockinterface('modalform', { params: blockparams('object', ['command'], { command: 'object' }), compile: compilemodalformblock });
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
  if (!ACTORTYPEBOUND('RENDERACTOR', TYPE)) {
    throw ANIMATIONERROR('message type not registered: ' + TYPE, 'animation-message', { TYPE: TYPE });
  }
  return sendandawait('RENDERACTOR', TYPE, PAYLOAD,
    mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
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
    innerfn.kind = 'animation';
    return innerfn;
  };
}

var compilemodalanimationblock = compileanimationblock('modalanimation');
var compilepaneanimationblock = compileanimationblock('paneanimation');
var compileanimationupdateblock = compileanimationblock('animationupdate');

blockinterface('modalanimation', { params: blockparams('object', [], {}), compile: compilemodalanimationblock });
blockinterface('paneanimation', { params: blockparams('object', [], {}), compile: compilepaneanimationblock });
blockinterface('animationupdate', { params: blockparams('object', [], {}), compile: compileanimationupdateblock });
var LEGIBILITYMAXPASSES = 8;

// Shared subject resolver for the domain blocks (legibility/layout/ascii). CFG:
// { key, keykind: 'object' | 'array', form, allowfn: bool, label }.
function DOMAINRESOLVESUBJECT(PROPS, ENV, SIG, CFG) {
  var ABSENT = 'subject absent: declare ' + CFG.label;
  var OVER = 'subject over-specified: exactly one of ' + CFG.label;
  if (!PROPS || typeof PROPS !== 'object') return { FORM: 'absent', SUBJECT: null, ERROR: ABSENT };
  var HASFN = CFG.allowfn === true && typeof PROPS.fn === 'function';
  var HASKEY = PROPS[CFG.key] !== undefined && PROPS[CFG.key] !== null;
  var HASID = PROPS.id !== undefined && PROPS.id !== null;
  var PRESENT = (HASFN ? 1 : 0) + (HASKEY ? 1 : 0) + (HASID ? 1 : 0);
  if (PRESENT === 0) return { FORM: 'absent', SUBJECT: null, ERROR: ABSENT };
  if (PRESENT > 1) return { FORM: 'over', SUBJECT: null, ERROR: OVER };
  if (HASFN) return { FORM: 'declared', SUBJECT: PROPS.fn, ERROR: null };
  if (HASKEY) {
    var V = CONTAINERRESOLVEPROPERTY(PROPS[CFG.key], ENV, SIG);
    if (CFG.keykind === 'array') {
      if (!Array.isArray(V)) return { FORM: CFG.form, SUBJECT: null, ERROR: CFG.key + ' must resolve to an array' };
      return { FORM: CFG.form, SUBJECT: V, ERROR: null };
    }
    if (V === null || typeof V !== 'object' || Array.isArray(V)) {
      return { FORM: CFG.form, SUBJECT: null, ERROR: CFG.key + ' must resolve to an object' };
    }
    return { FORM: CFG.form, SUBJECT: V, ERROR: null };
  }
  var IDV = CONTAINERRESOLVEPROPERTY(PROPS.id, ENV, SIG);
  if (typeof IDV !== 'string' || IDV.length === 0) {
    return { FORM: 'element', SUBJECT: null, ERROR: 'id must resolve to a non-empty string' };
  }
  return { FORM: 'element', SUBJECT: IDV, ERROR: null };
}

function LEGIBILITYRESOLVESUBJECT(PROPS, ENV, SIG) {
  return DOMAINRESOLVESUBJECT(PROPS, ENV, SIG, { key: 'value', keykind: 'object', form: 'valued', allowfn: true, label: 'fn:, value: or id:' });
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
  var payload = {
    OPTIONS: (PROPS.options === undefined ? {} : PROPS.options),
    PASS: PASS,
    CORRECT: (PROPS.correct === undefined ? true : PROPS.correct === true),
    CENSUS: CENSUS
  };
  if (SUBJECT.FORM === 'element') payload.ID = SUBJECT.SUBJECT;
  else payload.VALUE = SUBJECT.SUBJECT;
  return sendandawait('STYLERACTOR', 'LEGIBILITYAUDIT', payload, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT');
}

function LEGIBILITYCENSUSOF(SUBJECT) {
  var PAYLOAD = { ANCESTORS: 3, SIBLINGS: false };
  if (SUBJECT.FORM === 'element') PAYLOAD.ID = SUBJECT.SUBJECT;
  else PAYLOAD.VALUE = SUBJECT.SUBJECT;
  return sendandawait('LAYOUTACTOR', 'ELEMENTCENSUS', PAYLOAD,
    mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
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
  return innerfn;
}

blockinterface('legibilityaudit', { params: blockparams('object', ['id','value','fn','correct','options'], { id: 'string', fn: 'function', options: 'object' }), compile: compilelegibilityauditblock });
var LAYOUTMAXPASSES = 32;

function LAYOUTRESOLVESUBJECT(PROPS, ENV, SIG) {
  return DOMAINRESOLVESUBJECT(PROPS, ENV, SIG, { key: 'value', keykind: 'object', form: 'valued', allowfn: false, label: 'one of id: or value:' });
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

// Shared send/await for the domain blocks: routes to the actor owning the type (from the
// vocabulary) and normalises error responses.
function DOMAINSEND(TYPE, PAYLOAD, LABEL, KIND, KEEPDIAG) {
  var ACTOR = (typeof ACTORFORTYPE === 'function' && ACTORFORTYPE(TYPE)) || 'RENDERACTOR';
  return sendandawait(ACTOR, TYPE, PAYLOAD, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
    .then(function (RESPONSE) {
      if (RESPONSE && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined) {
        var FAILED = new Error('[' + LABEL + '] ' + TYPE + ' failed: ' + String(RESPONSE.ERROR));
        FAILED.diagnostic = { KIND: KIND, TYPE: TYPE, RESPONSE: RESPONSE };
        if (KEEPDIAG === true) {
          FAILED.diagnostic.DIAGNOSTIC = (RESPONSE.DIAGNOSTIC === undefined ? null : RESPONSE.DIAGNOSTIC);
        }
        throw FAILED;
      }
      return RESPONSE;
    });
}

function LAYOUTSEND(TYPE, PAYLOAD) {
  return DOMAINSEND(TYPE, PAYLOAD, 'LAYOUT', 'layout-renderactor-failed', true);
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
  return innerfn;
}

blockinterface('layoutrectify', { params: blockparams('object', ['rules','census','pass'], { rules: 'object', census: 'object', pass: 'number' }), compile: compilelayoutrectifyblock });
// Style / layout / optimization / writer-application block types.
//
// PARAMETRIZATION: blocks are function application. A block gets its parameters either as
// a single OBJECT (named parametrization — properties are seen by name) or as an ARRAY of
// objects (ordered parametrization — parameter i is the i-th entry). Parameter values are
// values only (object / string / number), never references.

function BLOCKPARAMORDER(BLOCKTYPE) {
  var IFACE = (typeof getblockinterface === 'function') ? getblockinterface(BLOCKTYPE) : null;
  return (IFACE && IFACE.params && Array.isArray(IFACE.params.order)) ? IFACE.params.order : [];
}

function PARAMSTONAMED(BLOCKTYPE, PARAMS) {
  var ORDER = BLOCKPARAMORDER(BLOCKTYPE);
  if (Array.isArray(PARAMS)) {
    var OUT = {};
    for (var I = 0; I < PARAMS.length; I += 1) {
      var ENTRY = PARAMS[I];
      if (ENTRY === null || typeof ENTRY !== 'object') {
        throw new Error('[BLOCKPARAMS] block type ' + BLOCKTYPE + ' ordered parameter ' + I + ' must be an object');
      }
      // an entry that carries known parameter names is merged by name
      var NAMED = false;
      for (var K = 0; K < ORDER.length; K += 1) {
        if (Object.prototype.hasOwnProperty.call(ENTRY, ORDER[K])) NAMED = true;
      }
      if (NAMED) {
        Object.keys(ENTRY).forEach(function (KEY) { OUT[KEY] = ENTRY[KEY]; });
      } else if (I < ORDER.length) {
        // otherwise it is the ordered (positional) value for slot I; {} skips the slot
        if (Object.keys(ENTRY).length > 0) OUT[ORDER[I]] = ENTRY;
      } else {
        Object.keys(ENTRY).forEach(function (KEY) { OUT[KEY] = ENTRY[KEY]; });
      }
    }
    return OUT;
  }
  if (PARAMS === null || typeof PARAMS !== 'object') {
    throw new Error('[BLOCKPARAMS] block type ' + BLOCKTYPE + ' parameters must be an object or an array of objects');
  }
  return PARAMS;
}

function BLOCKPARAMS(BLOCK, BLOCKTYPE) {
  if (BLOCK.params !== undefined && BLOCK.params !== null) {
    return PARAMSTONAMED(BLOCKTYPE, BLOCK.params);
  }
  var RAW = {};
  var ORDER = BLOCKPARAMORDER(BLOCKTYPE);
  ORDER.forEach(function (K) { if (BLOCK[K] !== undefined) RAW[K] = BLOCK[K]; });
  return RAW;
}

function PARAMRESOLVE(VALUE, ENV, SIG) {
  if (typeof VALUE !== 'string' || VALUE.length === 0) return VALUE;
  var INPUTS = (SIG && SIG.inputs) ? SIG.inputs : [];
  var ISPATH = (typeof containspathaccessorchars === 'function') && containspathaccessorchars(VALUE);
  if (ISPATH || INPUTS.indexOf(VALUE) !== -1) return compilepathaccessor(VALUE)(ENV);
  return VALUE;
}

function DOMIDOF(DOM, FALLBACK) {
  if (typeof DOM === 'string' && DOM.length > 0) return DOM;
  if (DOM && typeof DOM === 'object' && typeof DOM.id === 'string' && DOM.id.length > 0) return DOM.id;
  return FALLBACK || null;
}

function PARAMSMODE(MERGED, PARAMS) {
  if (PARAMS && PARAMS.mode === 'async') return 'async';
  if (MERGED && MERGED.run === 'async') return 'async';
  if (MERGED && MERGED.mode === 'async') return 'async';
  return 'sync';
}

// One goal of an optimization DSL: a DOMQUERY command name or { goal, options, ... }.
function GOALCOMMANDOF(GOAL) {
  if (typeof GOAL === 'string') return { cmd: GOAL, goal: GOAL };
  if (GOAL && typeof GOAL === 'object' && typeof GOAL.goal === 'string') {
    var OUT = {};
    Object.keys(GOAL).forEach(function (K) { OUT[K] = GOAL[K]; });
    OUT.cmd = GOAL.goal;
    return OUT;
  }
  throw new Error('[OPTIMIZE] goal must be a command string or an object with a goal property');
}

function GOALPAYLOAD(CMD, DOM, GOAL, PARAMS) {
  var FIELDS = (typeof DOMQUERYMESSAGEFIELDS !== 'undefined' && DOMQUERYMESSAGEFIELDS[CMD]) ? DOMQUERYMESSAGEFIELDS[CMD] : [];
  var OPTIONS = (GOAL && GOAL.options) ? GOAL.options : (PARAMS.options || {});
  var OUT = {};
  FIELDS.forEach(function (F) {
    if (F === 'ID') OUT.ID = DOMIDOF(DOM);
    else if (F === 'OPTIONS') OUT.OPTIONS = OPTIONS;
    else if (F === 'RULES') OUT.RULES = (GOAL && GOAL.rules) || PARAMS.rules;
    else if (F === 'AXES') OUT.AXES = (GOAL && GOAL.axes) || PARAMS.axes;
    else if (F === 'VALUE') OUT.VALUE = (GOAL && GOAL.value !== undefined) ? GOAL.value : PARAMS.value;
    else if (F === 'THEMESTYLES') OUT.THEMESTYLES = (GOAL && GOAL.themestyles) || PARAMS.themestyles;
    else if (F === 'RULESET') OUT.RULESET = (GOAL && GOAL.ruleset) || PARAMS.ruleset;
    else if (F === 'OVERRIDES') OUT.OVERRIDES = (GOAL && GOAL.overrides) || PARAMS.overrides;
    else if (F === 'SAFEPROPS') OUT.SAFEPROPS = (GOAL && GOAL.safeprops) || PARAMS.safeprops;
    else if (F === 'MINRATIO') OUT.MINRATIO = (GOAL && GOAL.minratio !== undefined) ? GOAL.minratio : PARAMS.minratio;
    else if (F === 'FORCE') OUT.FORCE = (GOAL && GOAL.force !== undefined) ? GOAL.force : PARAMS.force;
  });
  return OUT;
}

function GOALPAYLOADSEND(CMD, DOM, GOAL, PARAMS, ENV) {
  var MSGTYPE = (typeof DOMQUERYMSGTYPEFOR === 'function') ? DOMQUERYMSGTYPEFOR(CMD) : null;
  if (!MSGTYPE) throw new Error('[OPTIMIZE] unknown goal command: ' + CMD);
  var ACTOR = (typeof DOMQUERYACTORFOR === 'function') ? DOMQUERYACTORFOR(MSGTYPE) : 'STYLERACTOR';
  return sendandawait(ACTOR, MSGTYPE, GOALPAYLOAD(CMD, DOM, GOAL, PARAMS), mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
    .then(function (RESULT) { return { goal: CMD, result: RESULT }; });
}

function RUNGOALS(GOALS, DOM, PARAMS, ENV, MODE) {
  if (MODE === 'async') {
    GOALS.forEach(function (G) {
      var SPEC = GOALCOMMANDOF(G);
      var MSGTYPE = (typeof DOMQUERYMSGTYPEFOR === 'function') ? DOMQUERYMSGTYPEFOR(SPEC.cmd) : null;
      if (!MSGTYPE) return;
      var ACTOR = (typeof DOMQUERYACTORFOR === 'function') ? DOMQUERYACTORFOR(MSGTYPE) : 'STYLERACTOR';
      SENDINSTRUCTION(ACTOR, MSGTYPE, GOALPAYLOAD(SPEC.cmd, DOM, SPEC, PARAMS), GENERATETAG(), 'BLOCKCOMPILER', { responsetype: 'DOMRESULT' });
    });
    return Promise.resolve({ scheduled: true, goals: GOALS, results: [] });
  }
  var RESULTS = [];
  return GOALS.reduce(function (CHAIN, G) {
    return CHAIN.then(function () {
      var SPEC = GOALCOMMANDOF(G);
      return GOALPAYLOADSEND(SPEC.cmd, DOM, SPEC, PARAMS, ENV).then(function (ROW) { RESULTS.push(ROW); });
    });
  }, Promise.resolve()).then(function () {
    return { scheduled: false, goals: GOALS, results: RESULTS, count: RESULTS.length };
  });
}

// --- primitive styler / layout blocks: (dom, env, fn, rules) applied by the actor ---
function APPLYBLOCKCOMPILER(ACTOR, MSGTYPE, BLOCKTYPE) {
  return function (MERGED, ID, SIG, INHERITED) {
    return function (env) {
      var PARAMS = BLOCKPARAMS(MERGED, BLOCKTYPE);
      var DOM = PARAMRESOLVE(PARAMS.dom, env, SIG);
      var ENVV = (PARAMS.env && typeof PARAMS.env === 'object') ? PARAMS.env : env;
      var RULES = PARAMRESOLVE(PARAMS.rules, env, SIG);
      var FN = (typeof PARAMS.fn === 'function') ? PARAMS.fn : null;
      if (FN === null && !Array.isArray(RULES)) {
        throw new Error('[' + BLOCKTYPE.toUpperCase() + '] block "' + ID + '" requires fn or rules');
      }
      var PAYLOAD = { OBJECT: DOM, ENV: ENVV, FN: FN, RULES: RULES };
      if (MSGTYPE === 'APPLYSTYLE') PAYLOAD.AXES = PARAMRESOLVE(PARAMS.axes, env, SIG);
      var MODE = PARAMSMODE(MERGED, PARAMS);
      if (MODE === 'async') {
        SENDINSTRUCTION(ACTOR, MSGTYPE, PAYLOAD, GENERATETAG(), 'BLOCKCOMPILER', { responsetype: 'DOMRESULT' });
        return Promise.resolve({ scheduled: true, applied: 0, rulesapplied: 0, entries: [] });
      }
      return sendandawait(ACTOR, MSGTYPE, PAYLOAD, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
        .then(function (R) {
          var RESULT = (R && typeof R === 'object') ? R : {};
          return { applied: RESULT.APPLIED || 0, rulesapplied: RESULT.RULESAPPLIED || 0, entries: RESULT.ENTRIES || [] };
        });
    };
  };
}
var STYLERBLOCKCOMPILER = APPLYBLOCKCOMPILER('STYLERACTOR', 'APPLYSTYLE', 'styler');
var LAYOUTBLOCKCOMPILER = APPLYBLOCKCOMPILER('LAYOUTACTOR', 'APPLYLAYOUT', 'layout');

// --- optimization blocks: goals DSL over a DOM object ---
var STYLEOPTIMIZEGOALS = ['optimizecontrast', 'optimizeharmony', 'optimizetextvisibility', 'optimizebuttonvisibility'];
var LAYOUTOPTIMIZEGOALS = ['correctoverflow', 'correctspacing', 'correctoverlap', 'correctscrollability', 'correctcontrolledoverlay'];

function OPTIMIZEBLOCKCOMPILER(BLOCKTYPE, DEFAULTGOALS) {
  return function (MERGED, ID, SIG, INHERITED) {
    return function (env) {
      var PARAMS = BLOCKPARAMS(MERGED, BLOCKTYPE);
      var DOM = PARAMRESOLVE(PARAMS.dom, env, SIG);
      if (DOM === null || DOM === undefined) throw new Error('[' + BLOCKTYPE + '] block "' + ID + '" requires a dom value');
      var GOALS = (Array.isArray(PARAMS.goals) && PARAMS.goals.length > 0) ? PARAMS.goals : DEFAULTGOALS;
      var MODE = PARAMSMODE(MERGED, PARAMS);
      return RUNGOALS(GOALS, DOM, PARAMS, env, MODE);
    };
  };
}

var compileStyleOptimizeBlock = OPTIMIZEBLOCKCOMPILER('styleoptimize', STYLEOPTIMIZEGOALS);
var compileLayoutOptimizeBlock = OPTIMIZEBLOCKCOMPILER('layoutoptimize', LAYOUTOPTIMIZEGOALS);
var compileOptimizeContrastBlock = OPTIMIZEBLOCKCOMPILER('optimizecontrast', ['optimizecontrast']);
var compileOptimizeHarmonyBlock = OPTIMIZEBLOCKCOMPILER('optimizeharmony', ['optimizeharmony']);
var compileOptimizeLayoutBlock = OPTIMIZEBLOCKCOMPILER('optimizelayout', LAYOUTOPTIMIZEGOALS);

// --- writer chain: write markup, apply styler/layout + transformations, return DOM object ---
function WRITERAPPLYCOMPILER(MERGED, ID, SIG, INHERITED) {
  return function (env) {
    var PARAMS = BLOCKPARAMS(MERGED, 'writerapply');
    var HTML = PARAMRESOLVE(PARAMS.html, env, SIG);
    var TARGET = PARAMRESOLVE(PARAMS.id, env, SIG);
    if (HTML && typeof HTML === 'object' && HTML.html !== undefined) {
      TARGET = TARGET || HTML.id;
      HTML = HTML.html;
    }
    if (typeof HTML !== 'string') throw new Error('[WRITERAPPLY] block "' + ID + '" requires html markup');
    TARGET = TARGET || env.approot || MERGED.targetlabel;
    if (!TARGET) throw new Error('[WRITERAPPLY] block "' + ID + '" missing target id');
    var MATERIAL = { ID: TARGET, MARKUP: HTML, APPEND: !MERGED.replace, TRANSFORMERS: PARAMRESOLVE(PARAMS.transforms, env, SIG) };
    return sendandawait('RENDERACTOR', 'HTML', MATERIAL, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
      .then(function (RESPONSE) {
        if (RESPONSE && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined) {
          throw new Error('[WRITERAPPLY] HTML action failed for "' + TARGET + '": ' + String(RESPONSE.ERROR));
        }
        var STYLE = (PARAMS.style && typeof PARAMS.style === 'object') ? PARAMS.style : null;
        var LAYOUT = (PARAMS.layout && typeof PARAMS.layout === 'object') ? PARAMS.layout : null;
        var STYLESENT = STYLE
          ? sendandawait('STYLERACTOR', 'APPLYSTYLE', { OBJECT: TARGET, ENV: env, RULES: STYLE.rules || null, FN: STYLE.fn || null }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
          : Promise.resolve(null);
        return STYLESENT.then(function (STYLERESULT) {
          var LAYOUTSENT = LAYOUT
            ? sendandawait('LAYOUTACTOR', 'APPLYLAYOUT', { OBJECT: TARGET, ENV: env, RULES: LAYOUT.rules || null, FN: LAYOUT.fn || null }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
            : Promise.resolve(null);
          return LAYOUTSENT.then(function (LAYOUTRESULT) {
            return sendandawait('RENDERACTOR', 'GETELEMENT', { ID: TARGET }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
              .then(function (DOM) {
                var LIVE = (DOM && typeof DOM === 'object' && DOM.ERROR === undefined) ? DOM : null;
                return {
                  dom: LIVE, targetid: TARGET, written: true,
                  style: STYLERESULT, layout: LAYOUTRESULT
                };
              })
              .catch(function () {
                return { dom: null, targetid: TARGET, written: true, style: STYLERESULT, layout: LAYOUTRESULT };
              });
          });
        });
      });
  };
}

blockinterface('styler', { params: blockparams('both', ['dom','env','fn','rules','axes','goals','options','mode'], { dom: 'any', env: 'object', fn: 'function', rules: 'array', axes: 'array', goals: 'array', options: 'object', mode: 'string' }), compile: STYLERBLOCKCOMPILER });
blockinterface('layout', { params: blockparams('both', ['dom','env','fn','rules','goals','options','mode'], { dom: 'any', env: 'object', fn: 'function', rules: 'array', axes: 'array', goals: 'array', options: 'object', mode: 'string' }), compile: LAYOUTBLOCKCOMPILER });
blockinterface('styleoptimize', { params: blockparams('both', ['dom','env','goals','options','mode'], { dom: 'any', env: 'object', goals: 'array', options: 'object', mode: 'string' }), compile: compileStyleOptimizeBlock });
blockinterface('layoutoptimize', { params: blockparams('both', ['dom','env','goals','options','mode'], { dom: 'any', env: 'object', goals: 'array', options: 'object', mode: 'string' }), compile: compileLayoutOptimizeBlock });
blockinterface('optimizecontrast', { params: blockparams('both', ['dom','options','mode'], { dom: 'any', options: 'object', mode: 'string' }), compile: compileOptimizeContrastBlock });
blockinterface('optimizeharmony', { params: blockparams('both', ['dom','options','mode'], { dom: 'any', options: 'object', mode: 'string' }), compile: compileOptimizeHarmonyBlock });
blockinterface('optimizelayout', { params: blockparams('both', ['dom','options','mode'], { dom: 'any', options: 'object', mode: 'string' }), compile: compileOptimizeLayoutBlock });
blockinterface('writerapply', { params: blockparams('both', ['html','id','env','transforms','style','layout','mode'], { html: 'any', id: 'string', env: 'object', transforms: 'object', style: 'object', layout: 'object', mode: 'string' }), compile: WRITERAPPLYCOMPILER });
function ASCIIRESOLVESUBJECT(PROPS, ENV, SIG) {
  return DOMAINRESOLVESUBJECT(PROPS, ENV, SIG, { key: 'objects', keykind: 'array', form: 'listed', allowfn: false, label: 'one of objects: or id:' });
}

function ASCIISEND(TYPE, PAYLOAD) {
  return DOMAINSEND(TYPE, PAYLOAD, 'ASCII', 'ascii-renderactor-failed', false);
}

function ASCIICENSUSOF(SUBJECT) {
  var PAYLOAD = { SIBLINGS: false, ANCESTORS: 0, CHILDREN: true };
  if (SUBJECT.FORM === 'element') PAYLOAD.ID = SUBJECT.SUBJECT;
  else PAYLOAD.VALUE = { OBJECTS: true };
  return ASCIISEND('ELEMENTCENSUS', PAYLOAD);
}

function ASCIIOBJECTS(CENSUS, SUBJECT) {
  if (SUBJECT.FORM === 'listed') return SUBJECT.SUBJECT;
  var OUT = [];
  ((CENSUS && CENSUS.CHILDREN) || []).forEach(function (ENTRY) {
    if (!ENTRY || !ENTRY.RECORD) return;
    OUT.push(ENTRY.RECORD);
  });
  return OUT;
}

function ASCIILAYERS(OBJECTS) {
  var MAP = {};
  (Array.isArray(OBJECTS) ? OBJECTS : []).forEach(function (OBJECT) {
    if (!OBJECT || typeof OBJECT !== 'object') return;
    var ID = (OBJECT.ID !== undefined) ? OBJECT.ID : OBJECT.id;
    if (ID === undefined || ID === null) return;
    if (OBJECT.LAYER === undefined || OBJECT.LAYER === null) return;
    if (typeof OBJECT.LAYER !== 'number' || isFinite(OBJECT.LAYER) === false) return;
    MAP[String(ID)] = OBJECT.LAYER;
  });
  return MAP;
}

function ASCIILAID(RELATIONS, LAYERS) {
  if (!RELATIONS || !Array.isArray(RELATIONS.EDGES)) return RELATIONS;
  var OUT = {};
  Object.keys(RELATIONS).forEach(function (KEY) { OUT[KEY] = RELATIONS[KEY]; });
  OUT.EDGES = RELATIONS.EDGES.map(function (EDGE) {
    var COPY = {};
    Object.keys(EDGE).forEach(function (KEY) { COPY[KEY] = EDGE[KEY]; });
    if (Object.prototype.hasOwnProperty.call(LAYERS, EDGE.ID)) COPY.LAYER = LAYERS[EDGE.ID];
    return COPY;
  });
  return OUT;
}

function ASCIIBIND(PLAN, OBJECTS, RELATIONS, CENSUS) {
  var TERMINATION = 'EMPTY';
  if (PLAN.PLACED > 0) {
    TERMINATION = (PLAN.PLACED === PLAN.WANTED && PLAN.MISSING.length === 0 && PLAN.DUPLICATES.length === 0)
      ? 'PLACED' : 'PARTIAL';
  }
  return {
    asciifield: {
      placed: PLAN.PLACED,
      wanted: PLAN.WANTED,
      missing: PLAN.MISSING,
      duplicates: PLAN.DUPLICATES,
      unlabelled: PLAN.UNLABELLED,
      containers: PLAN.CONTAINERS.length,
      emptyboxes: PLAN.EMPTYBOXES.length,
      frame: PLAN.FRAME,
      gridwidth: PLAN.GRIDWIDTH,
      gridheight: PLAN.GRIDHEIGHT,
      termination: TERMINATION
    },
    asciiobjects: OBJECTS,
    asciitokens: PLAN.TOKENS,
    asciicontainers: PLAN.CONTAINERS,
    asciirelations: RELATIONS,
    asciimeasured: (CENSUS && CENSUS.MEASURED === true)
  };
}

function compileasciilayoutblock(MERGED, ID, SIG, INHERITEDPROPERTIES) {
  if (INHERITEDPROPERTIES === undefined) INHERITEDPROPERTIES = {};
  var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
  var innerfn = function (env) {
    var subject = ASCIIRESOLVESUBJECT(PROPS, env, SIG);
    if (subject.ERROR !== null) {
      var subjecterror = new Error('[ASCII] ' + subject.ERROR);
      subjecterror.diagnostic = { KIND: 'ascii-subject', BLOCKID: ID, FORM: subject.FORM };
      throw subjecterror;
    }
    var design = CONTAINERRESOLVEPROPERTY(PROPS.design === undefined ? '' : PROPS.design, env, SIG);
    if (typeof design !== 'string' || design.length === 0) {
      var designerror = new Error('[ASCII] design absent for block "' + ID + '"');
      designerror.diagnostic = { KIND: 'ascii-design-absent', BLOCKID: ID };
      throw designerror;
    }
    var givenbounds = CONTAINERRESOLVEPROPERTY(PROPS.bounds === undefined ? null : PROPS.bounds, env, SIG);
    var givenrules = CONTAINERRESOLVEPROPERTY(PROPS.cells === undefined ? null : PROPS.cells, env, SIG);
    var givenrelrules = CONTAINERRESOLVEPROPERTY(PROPS.relations === undefined ? null : PROPS.relations, env, SIG);
    return ASCIICENSUSOF(subject).then(function (CENSUS) {
      var objects = ASCIIOBJECTS(CENSUS, subject);
      var ids = asciiids(objects);
      var plan = asciiplan(design, ids, givenbounds, givenrules);
      var placed = asciiplace(objects, plan);
      var relations = relrelate(plan, givenrelrules);
      var layered = ASCIILAID(relations, ASCIILAYERS(objects));
      return wrapblockresult(ASCIIBIND(plan, placed, layered, CENSUS), SIG);
    });
  };
  return innerfn;
}

blockinterface('asciilayout', { params: blockparams('object', ['objects','id','design','bounds','cells','relations'], { objects: 'array', id: 'string', design: 'object' }), compile: compileasciilayoutblock });
