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





var blockcompilerextensionsref = {
  current: Object.freeze({
    blocktypes: Object.freeze({}),
    compilers: Object.freeze({}),
    analyzers: Object.freeze({})
  })
};

function getblockcompilerextensions() {
  return blockcompilerextensionsref.current;
}

var blockcompilerextensionreport = { rows: [] };

// SINGLE BLOCK REGISTRATION PATH: one call registers a block type, its compiler (4-arg
// function) and optionally its analyzer (1-arg function). Replaces the old separate
// blocktypes / compilers / analyzers registrations.
function registerblockcompiler(TYPE, COMPILER, ANALYZER) {
  if (typeof TYPE !== 'string' || TYPE.length === 0) {
    throw new Error('[registerblockcompiler] TYPE must be a non-empty string');
  }
  if (typeof COMPILER !== 'function') {
    throw new Error('[registerblockcompiler] COMPILER for ' + TYPE + ' must be a function');
  }
  if (ANALYZER !== undefined && typeof ANALYZER !== 'function') {
    throw new Error('[registerblockcompiler] ANALYZER for ' + TYPE + ' must be a function');
  }
  var CURRENT = blockcompilerextensionsref.current;
  var NEXTBT = {};
  Object.keys(CURRENT.blocktypes).forEach(function (K) { NEXTBT[K] = CURRENT.blocktypes[K]; });
  NEXTBT[TYPE] = TYPE;
  var NEXTCP = {};
  Object.keys(CURRENT.compilers).forEach(function (K) { NEXTCP[K] = CURRENT.compilers[K]; });
  NEXTCP[TYPE] = COMPILER;
  var NEXTAN = CURRENT.analyzers;
  if (ANALYZER !== undefined) {
    var AN = {};
    Object.keys(CURRENT.analyzers).forEach(function (K) { AN[K] = CURRENT.analyzers[K]; });
    AN[TYPE] = ANALYZER;
    NEXTAN = Object.freeze(AN);
  }
  blockcompilerextensionsref.current = Object.freeze({
    blocktypes: Object.freeze(NEXTBT),
    compilers: Object.freeze(NEXTCP),
    analyzers: NEXTAN
  });
  return true;
}

function makecompilerconstants(options) {
  var constants = createblockcompilerconstants();
  var dnaconstants = creatednaserializerconstants();
  var extensions = getblockcompilerextensions();

  var blocktypes = {};
  Object.keys(constants.blocktypes).forEach(function (K) { blocktypes[K] = constants.blocktypes[K]; });
  Object.keys(extensions.blocktypes).forEach(function (K) { blocktypes[K] = extensions.blocktypes[K]; });

  var analyzers = createblockanalyzers(blocktypes, dnaconstants);
  Object.keys(extensions.analyzers).forEach(function (K) { analyzers[K] = extensions.analyzers[K]; });

  var compilers = createblockcompilers(blocktypes, constants.inheritedkeys, options || {});
  Object.keys(extensions.compilers).forEach(function (K) { compilers[K] = extensions.compilers[K]; });

  return {
    blocktypes: blocktypes,
    inheritedkeys: constants.inheritedkeys,
    analyzers: analyzers,
    compilers: compilers
  };
}





function compileblock(block, inherited, constants, options) {
  if (inherited === undefined) inherited = {};
  if (options && options.tools) setblockcompilertools(options.tools);

  if (typeof block.behaviour !== 'function' && options && options.strictrefonly === true) {
    var hasbehaviour = typeof block.behaviour === 'function';
    var haslegacyfn = typeof block.fn === 'function';
    var hasref = block.ref && typeof block.ref === 'string';
    if (!hasbehaviour && (haslegacyfn || hasref)) {
      throw new Error('[compileblock] P5 violation: block "' + (block.id || 'unknown') +
        '" uses inline fn: or ref:; the target program model requires behaviour: <exposed function>');
    }
  }

  if (block.ref && typeof block.ref === 'string' && typeof block.behaviour !== 'function') {
    var refTarget = (typeof window !== 'undefined') ? window[block.ref] : (typeof globalThis !== 'undefined' ? globalThis[block.ref] : undefined);
    if (typeof refTarget === 'function') block.behaviour = refTarget;
  }

  var compiler = constants.compilers[block.type];
  if (!compiler) throw new Error('[compileblock] Unknown block type: ' + block.type);
  var analyzer = constants.analyzers[block.type];
  if (analyzer) {
    var check = analyzer(block);
    if (!check.valid) throw new Error('[compileblock] Analysis failed: ' + check.errors.join(', '));
  }
  var blockio = { inputs: block.inputs || [], outputs: block.outputs || {} };
  var compiled = compiler(block, block.id, blockio, inherited);
  if (compiler.sync === true) return compiled;
  if (typeof compiled !== 'function') {
    throw new Error('[compileblock] compiler "' + block.type + '" returned no compiled function for block "' + (block.id || 'unknown') + '"');
  }
  var kind = (typeof compiled.kind === 'string' && compiled.kind.length > 0) ? compiled.kind : block.type;
  return wrapcompiledfn(compiled, kind, block.id);
}
