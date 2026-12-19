// Style / layout / optimization / writer-application block types.
//
// PARAMETRIZATION: blocks are function application. A block gets its parameters either as
// a single OBJECT (named parametrization — properties are seen by name) or as an ARRAY of
// objects (ordered parametrization — parameter i is the i-th entry). Parameter values are
// values only (object / string / number), never references.

var PARAMORDERS = {
  styler: ['dom', 'env', 'fn', 'rules', 'axes', 'goals', 'options', 'mode'],
  layout: ['dom', 'env', 'fn', 'rules', 'goals', 'options', 'mode'],
  styleoptimize: ['dom', 'env', 'goals', 'options', 'mode'],
  layoutoptimize: ['dom', 'env', 'goals', 'options', 'mode'],
  writerapply: ['html', 'id', 'env', 'transforms', 'style', 'layout', 'mode'],
  optimizecontrast: ['dom', 'options', 'mode'],
  optimizeharmony: ['dom', 'options', 'mode'],
  optimizelayout: ['dom', 'options', 'mode']
};

function PARAMSTONAMED(BLOCKTYPE, PARAMS) {
  var ORDER = PARAMORDERS[BLOCKTYPE] || [];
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
  var ORDER = PARAMORDERS[BLOCKTYPE] || [];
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

function GOALPAYLOADSEND(CMD, DOM, GOAL, PARAMS, ENV) {
  var MSGTYPE = (typeof DOMQUERYMSGTYPEFOR === 'function') ? DOMQUERYMSGTYPEFOR(CMD) : null;
  if (!MSGTYPE) throw new Error('[OPTIMIZE] unknown goal command: ' + CMD);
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
  var ACTOR = (typeof DOMQUERYACTORFOR === 'function') ? DOMQUERYACTORFOR(MSGTYPE) : 'STYLERACTOR';
  return sendandawait(ACTOR, MSGTYPE, OUT, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
    .then(function (RESULT) { return { goal: CMD, result: RESULT }; });
}

function RUNGOALS(GOALS, DOM, PARAMS, ENV, MODE) {
  if (MODE === 'async') {
    GOALS.forEach(function (G) {
      var SPEC = GOALCOMMANDOF(G);
      var MSGTYPE = (typeof DOMQUERYMSGTYPEFOR === 'function') ? DOMQUERYMSGTYPEFOR(SPEC.cmd) : null;
      if (!MSGTYPE) return;
      var FIELDS = (typeof DOMQUERYMESSAGEFIELDS !== 'undefined' && DOMQUERYMESSAGEFIELDS[SPEC.cmd]) ? DOMQUERYMESSAGEFIELDS[SPEC.cmd] : [];
      var OUT = {};
      FIELDS.forEach(function (F) {
        if (F === 'ID') OUT.ID = DOMIDOF(DOM);
        else if (F === 'OPTIONS') OUT.OPTIONS = SPEC.options || PARAMS.options || {};
        else if (F === 'RULES') OUT.RULES = SPEC.rules || PARAMS.rules;
      });
      var ACTOR = (typeof DOMQUERYACTORFOR === 'function') ? DOMQUERYACTORFOR(MSGTYPE) : 'STYLERACTOR';
      SENDINSTRUCTION(ACTOR, MSGTYPE, OUT, GENERATETAG(), 'BLOCKCOMPILER', { responsetype: 'DOMRESULT' });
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

// --- primitive styler block: (dom, env, fn, rules) applied by STYLERACTOR ---
function STYLERBLOCKCOMPILER(MERGED, ID, SIG, INHERITED) {
  return function (env) {
    var PARAMS = BLOCKPARAMS(MERGED, 'styler');
    var DOM = PARAMRESOLVE(PARAMS.dom, env, SIG);
    var ENVV = (PARAMS.env && typeof PARAMS.env === 'object') ? PARAMS.env : env;
    var RULES = PARAMRESOLVE(PARAMS.rules, env, SIG);
    var AXES = PARAMRESOLVE(PARAMS.axes, env, SIG);
    var FN = (typeof PARAMS.fn === 'function') ? PARAMS.fn : null;
    if (FN === null && !Array.isArray(RULES)) {
      throw new Error('[STYLER] block "' + ID + '" requires fn or rules');
    }
    var MODE = PARAMSMODE(MERGED, PARAMS);
    var PAYLOAD = { OBJECT: DOM, ENV: ENVV, FN: FN, RULES: RULES, AXES: AXES };
    if (MODE === 'async') {
      SENDINSTRUCTION('STYLERACTOR', 'APPLYSTYLE', PAYLOAD, GENERATETAG(), 'BLOCKCOMPILER', { responsetype: 'DOMRESULT' });
      return Promise.resolve({ scheduled: true, applied: 0, rulesapplied: 0, entries: [] });
    }
    return sendandawait('STYLERACTOR', 'APPLYSTYLE', PAYLOAD, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
      .then(function (R) {
        var RESULT = (R && typeof R === 'object') ? R : {};
        return { applied: RESULT.APPLIED || 0, rulesapplied: RESULT.RULESAPPLIED || 0, entries: RESULT.ENTRIES || [] };
      });
  };
}

// --- primitive layout block: (dom, env, fn, rules) applied by LAYOUTACTOR ---
function LAYOUTBLOCKCOMPILER(MERGED, ID, SIG, INHERITED) {
  return function (env) {
    var PARAMS = BLOCKPARAMS(MERGED, 'layout');
    var DOM = PARAMRESOLVE(PARAMS.dom, env, SIG);
    var ENVV = (PARAMS.env && typeof PARAMS.env === 'object') ? PARAMS.env : env;
    var RULES = PARAMRESOLVE(PARAMS.rules, env, SIG);
    var FN = (typeof PARAMS.fn === 'function') ? PARAMS.fn : null;
    if (FN === null && !Array.isArray(RULES)) {
      throw new Error('[LAYOUT] block "' + ID + '" requires fn or rules');
    }
    var MODE = PARAMSMODE(MERGED, PARAMS);
    var PAYLOAD = { OBJECT: DOM, ENV: ENVV, FN: FN, RULES: RULES };
    if (MODE === 'async') {
      SENDINSTRUCTION('LAYOUTACTOR', 'APPLYLAYOUT', PAYLOAD, GENERATETAG(), 'BLOCKCOMPILER', { responsetype: 'DOMRESULT' });
      return Promise.resolve({ scheduled: true, applied: 0, rulesapplied: 0 });
    }
    return sendandawait('LAYOUTACTOR', 'APPLYLAYOUT', PAYLOAD, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
      .then(function (R) {
        var RESULT = (R && typeof R === 'object') ? R : {};
        return { applied: RESULT.APPLIED || 0, rulesapplied: RESULT.RULESAPPLIED || 0 };
      });
  };
}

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

registerblockcompiler('styler', STYLERBLOCKCOMPILER);
registerblockcompiler('layout', LAYOUTBLOCKCOMPILER);
registerblockcompiler('styleoptimize', compileStyleOptimizeBlock);
registerblockcompiler('layoutoptimize', compileLayoutOptimizeBlock);
registerblockcompiler('optimizecontrast', compileOptimizeContrastBlock);
registerblockcompiler('optimizeharmony', compileOptimizeHarmonyBlock);
registerblockcompiler('optimizelayout', compileOptimizeLayoutBlock);
registerblockcompiler('writerapply', WRITERAPPLYCOMPILER);
