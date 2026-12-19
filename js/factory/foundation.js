// MAILBOX CONFIG — one value block, no window backchannel.
// The whole configuration is a single encapsulated block: callers pass values,
// bootloadermailboxconfig copies them in, mailboxresolve reads the current copy.

var MAILBOXCONFIG = Object.freeze({
  expectationtimeout: 20000,
  pollinterval: 100,
  mailboxwaittimeout: 25000,
  scriptwitnesstimeout: 5000,
  storewaittimeout: 20000
});

var MAILBOXCONFIGFIELDORDER = [
  'expectationtimeout',
  'pollinterval',
  'mailboxwaittimeout',
  'scriptwitnesstimeout',
  'storewaittimeout'
];

var MAILBOXCONFIGBLOCK = { current: MAILBOXCONFIG };

function mailboxconfigvalid(field, value) {
  return typeof field === 'string' &&
    MAILBOXCONFIGFIELDORDER.indexOf(field) !== -1 &&
    typeof value === 'number' && isFinite(value) && value > 0;
}

function mailboxconfigapply(cfg) {
  if (!cfg || typeof cfg !== 'object') return MAILBOXCONFIGBLOCK.current;
  var NEXT = {};
  Object.keys(MAILBOXCONFIGBLOCK.current).forEach(function (field) { NEXT[field] = MAILBOXCONFIGBLOCK.current[field]; });
  MAILBOXCONFIGFIELDORDER.forEach(function (field) {
    if (mailboxconfigvalid(field, cfg[field])) NEXT[field] = cfg[field];
  });
  MAILBOXCONFIGBLOCK.current = Object.freeze(NEXT);
  return MAILBOXCONFIGBLOCK.current;
}

function mailboxresolve(field) {
  if (typeof field !== 'string') throw new Error('[mailboxresolve] field name must be a string');
  var VALUE = MAILBOXCONFIGBLOCK.current[field];
  if (VALUE === undefined) throw new Error('[mailboxresolve] unknown field: ' + field);
  return VALUE;
}

function bootloadermailboxconfig(cfg) { return mailboxconfigapply(cfg); }

var fnmaxsourcechars = 50000;

function makecontract(assertions) {
  if (!Array.isArray(assertions)) {
    var err = new Error('[makecontract] assertions must be an array');
    err.diagnostic = { KIND: 'makecontract-invalid-args', RECEIVED: typeof assertions };
    throw err;
  }
  var frozen = assertions.map(function (entry) {
    if (!entry || typeof entry !== 'object') {
      var e1 = new Error('[makecontract] entry must be an object');
      e1.diagnostic = { KIND: 'makecontract-invalid-entry', RECEIVED: typeof entry };
      throw e1;
    }
    if (typeof entry.desc !== 'string' || entry.desc.length === 0) {
      var e2 = new Error('[makecontract] entry.desc must be a non-empty lowercase string');
      e2.diagnostic = { KIND: 'makecontract-invalid-desc', RECEIVED: typeof entry.desc };
      throw e2;
    }
    if (typeof entry.input !== 'string' || entry.input.length === 0) {
      var e3 = new Error('[makecontract] entry.input must be a non-empty path string');
      e3.diagnostic = { KIND: 'makecontract-invalid-input', RECEIVED: typeof entry.input };
      throw e3;
    }
    if (typeof entry.test !== 'function') {
      var e4 = new Error('[makecontract] entry.test must be a function');
      e4.diagnostic = { KIND: 'makecontract-invalid-test', RECEIVED: typeof entry.test };
      throw e4;
    }
    if (!Array.isArray(entry.fields)) {
      var e5 = new Error('[makecontract] entry.fields must be an array');
      e5.diagnostic = { KIND: 'makecontract-invalid-fields', RECEIVED: typeof entry.fields };
      throw e5;
    }
    return Object.freeze({
      desc: entry.desc,
      input: entry.input,
      test: entry.test,
      fields: Object.freeze(entry.fields.slice())
    });
  });
  return Object.freeze({
    element: 'CONTRACT',
    assertions: Object.freeze(frozen)
  });
}

function isvalidtheoryfunction(value) {
    return value !== null
        && typeof value === 'object'
        && typeof value.name === 'string'
        && value.name.length > 0
        && typeof value.fn === 'function';
}

function isvalidwitness(value) {
    return value !== null
        && typeof value === 'object'
        && typeof value.name === 'string'
        && value.name.length > 0
        && typeof value.weight === 'number'
        && isFinite(value.weight)
        && value.weight > 0
        && isvalidtheoryfunction(value.theoryfunction);
}

function isvalidtheory(value) {
    return value !== null
        && typeof value === 'object'
        && typeof value.theoryid === 'string'
        && value.theoryid.length > 0
        && Array.isArray(value.witnesses)
        && value.witnesses.length > 0
        && value.witnesses.every(isvalidwitness)
        && isvalidtheoryfunction(value.extractor);
}

function isvalidtheoryblock(value) {
    return value !== null
        && typeof value === 'object'
        && Array.isArray(value.functions)
        && Array.isArray(value.theories);
}

function failtheorycontract(kind, details) {
    var err = new Error('[theory] ' + kind);
    err.diagnostic = { KIND: kind, DETAILS: details === undefined ? null : details };
    throw err;
}

function maketheoryfunction(name, fn) {
    if (typeof name !== 'string' || name.length === 0) {
        failtheorycontract('invalid-theory-function',
            { FIELD: 'name', RECEIVED_TYPE: typeof name });
    }
    if (typeof fn !== 'function') {
        failtheorycontract('invalid-theory-function',
            { FIELD: 'fn', RECEIVED_TYPE: typeof fn });
    }
    return { name: name, fn: fn };
}

function makewitness(name, weight, theoryfunction) {
    if (typeof name !== 'string' || name.length === 0) {
        failtheorycontract('invalid-witness',
            { FIELD: 'name', RECEIVED_TYPE: typeof name });
    }
    if (typeof weight !== 'number' || !isFinite(weight) || weight <= 0) {
        failtheorycontract('invalid-witness',
            { FIELD: 'weight', RECEIVED_TYPE: typeof weight, RECEIVED_VALUE: weight });
    }
    if (!isvalidtheoryfunction(theoryfunction)) {
        failtheorycontract('invalid-witness',
            { FIELD: 'theoryfunction', RECEIVED_TYPE: typeof theoryfunction });
    }
    return { name: name, weight: weight, theoryfunction: theoryfunction };
}

function maketheory(theoryid, witnesses, extractor) {
    if (typeof theoryid !== 'string' || theoryid.length === 0) {
        failtheorycontract('invalid-theory',
            { FIELD: 'theoryid', RECEIVED_TYPE: typeof theoryid });
    }
    if (!Array.isArray(witnesses)) {
        failtheorycontract('invalid-theory',
            { FIELD: 'witnesses', RECEIVED_TYPE: typeof witnesses });
    }
    if (witnesses.length === 0) {
        failtheorycontract('invalid-theory',
            { FIELD: 'witnesses', LENGTH: 0 });
    }
    if (!witnesses.every(isvalidwitness)) {
        failtheorycontract('invalid-theory',
            { FIELD: 'witnesses', DETAIL: 'one or more entries are not witness values' });
    }
    if (!isvalidtheoryfunction(extractor)) {
        failtheorycontract('invalid-theory',
            { FIELD: 'extractor', RECEIVED_TYPE: typeof extractor });
    }
    return { theoryid: theoryid, witnesses: witnesses, extractor: extractor };
}

function maketheoryblock() {
    return { functions: [], theories: [] };
}

function addtheoryfunction(block, theoryfunction) {
    if (!isvalidtheoryblock(block)) {
        failtheorycontract('invalid-block',
            { FIELD: 'block', RECEIVED_TYPE: typeof block });
    }
    if (!isvalidtheoryfunction(theoryfunction)) {
        failtheorycontract('invalid-theory-function',
            { FIELD: 'theoryfunction', RECEIVED_TYPE: typeof theoryfunction });
    }
    return {
        functions: block.functions.concat([theoryfunction]),
        theories: block.theories
    };
}

function addtheory(block, theory) {
    if (!isvalidtheoryblock(block)) {
        failtheorycontract('invalid-block',
            { FIELD: 'block', RECEIVED_TYPE: typeof block });
    }
    if (!isvalidtheory(theory)) {
        failtheorycontract('invalid-theory',
            { FIELD: 'theory', RECEIVED_TYPE: typeof theory });
    }
    return {
        functions: block.functions,
        theories: block.theories.concat([theory])
    };
}

function runtheories(block, leafast, deps) {
    if (!isvalidtheoryblock(block)) {
        failtheorycontract('invalid-block',
            { FIELD: 'block', RECEIVED_TYPE: typeof block });
    }
    if (block.theories.length === 0) {
        failtheorycontract('no-theories', { LENGTH: 0 });
    }

    function scoretheory(theory) {
        return theory.witnesses.reduce(function (acc, witness) {
            var fired = witness.theoryfunction.fn(leafast, deps);
            if (fired) {
                return acc + witness.weight;
            }
            return acc;
        }, 0);
    }

    function pickbetter(current, candidate) {
        if (current === null) return candidate;
        if (candidate.score > current.score) return candidate;
        return current;
    }

    var scored = block.theories.map(function (theory) {
        return { theory: theory, score: scoretheory(theory) };
    });
    var winner = scored.reduce(pickbetter, null);
    var names = winner.theory.extractor.fn(leafast, deps);
    return {
        theoryname: winner.theory.theoryid,
        score: winner.score,
        names: names
    };
}
function setaccent(selector, accentref, palette, prop) {
  if (!selector || typeof selector !== 'object') {
    throw new Error('[setaccent] selector required');
  }
  if (!selector.id && !selector.tag && !selector.class) {
    throw new Error('[setaccent] selector must declare id, tag, or class');
  }
  if (!palette || typeof palette !== 'object') {
    throw new Error('[setaccent] palette required');
  }

  var entry = null;

  if (typeof accentref === 'number') {
    if (palette.accents && palette.accents[accentref]) {
      entry = palette.accents[accentref];
    } else if (palette.warm && palette.warm[accentref]) {
      entry = palette.warm[accentref];
    }
  } else if (typeof accentref === 'string') {
    if (palette.accents) {
      for (var i = 0; i < palette.accents.length; i++) {
        if (palette.accents[i] && palette.accents[i].name === accentref) {
          entry = palette.accents[i];
          break;
        }
      }
    }
    if (!entry && palette.neutrals && palette.neutrals[accentref]) {
      entry = palette.neutrals[accentref];
    }
    if (!entry && palette[accentref] !== undefined) {
      entry = palette[accentref];
    }
    if (!entry && palette.warm) {
      for (var j = 0; j < palette.warm.length; j++) {
        if (palette.warm[j] && palette.warm[j].name === accentref) {
          entry = palette.warm[j];
          break;
        }
      }
    }
  } else {
    throw new Error('[setaccent] accentref must be a number or string');
  }

  if (!entry) {
    throw new Error('[setaccent] cannot resolve accent ' + String(accentref));
  }

  var hex = (typeof entry === 'string') ? entry : entry.hex;
  if (!hex || typeof hex !== 'string' || hex.charAt(0) !== '#') {
    throw new Error('[setaccent] accent ' + String(accentref) + ' has no hex');
  }

  var cssprop = prop || 'color';

  SENDINSTRUCTION('STYLERACTOR', 'SETACCENT', {
    SELECTOR: selector,
    PROP: cssprop,
    HEX: hex,
    REF: accentref
  }, GENERATETAG(), 'BLOCKCOMPILER');
}

function emitinitializationroster(p) {
  if (!p || !Array.isArray(p.elements)) return;
  if (typeof SENDINSTRUCTION !== 'function') return;

  function emitline(kind, id, blocktype) {
    SENDINSTRUCTION('DEBUGACTOR', 'LOGLINE', {
      LEVEL: 'info',
      MESSAGE: 'set',
      DATA: { kind: kind, blockid: id, blocktype: blocktype || null },
      TIMESTAMP: Date.now(),
      PREFIX: 'init'
    }, null, 'BLOCKCOMPILER');
  }

  function walk(elements) {
    if (!Array.isArray(elements)) return;
    elements.forEach(function(el, i) {
      if (!el || !el.element) return;
      if (el.element === 'BLOCK') {
        emitline('block', el.id || ('block' + i), el.type);
      } else if (el.element === 'STAGE') {
        emitline('stage', el.id || ('stage' + i), 'STAGE');
        walk(el.elements);
      } else if (el.element === 'PIPELINE') {
        emitline('pipeline', el.id || ('pipeline' + i), 'PIPELINE');
      }
    });
  }

  walk(p.elements);
}

var hasown = Object.prototype.hasOwnProperty;

function trampoline(fn) {
  return function() {
    var result = fn.apply(null, arguments);
    while (typeof result === 'function') {
      result = result();
    }
    return result;
  };
}

function cloneobj(obj) {
  return Object.keys(obj).reduce(function(out, k) {
    if (hasown.call(obj, k)) out[k] = obj[k];
    return out;
  }, {});
}

function has(obj, key) {
  return hasown.call(obj, key);
}

function contains(arr, item) {
  return arr.indexOf(item) !== -1;
}

function iswhitespace(ch) {
  return ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\v' || ch === '\f' || ch === '\ufeff';
}

function islineterminator(ch) {
  return ch === '\n' || ch === '\r' || ch === '\u2028' || ch === '\u2029';
}

function isdigit(ch) {
  return ch >= '0' && ch <= '9';
}

function isidentifierstart(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_' || ch === '$';
}

function isidentifierpart(ch) {
  return isidentifierstart(ch) || isdigit(ch);
}

var reserved = (function() {
  var words = [
    'function','if','return','let','const','var','switch','case','break','continue',
    'null','true','false','of','in','new','typeof','instanceof','else','do','while',
    'for','try','catch','finally','throw','this','super','class','extends','import',
    'export','default','void','delete','yield','await','async','static','get','set',
    'debugger','with','enum','implements','interface','package','private','protected','public'
  ];
  var map = words.reduce(function(acc, word) { acc[word] = true; return acc; }, {});
  return map;
})();

var builtins = (function() {
  var words = [
    'Math','Date','JSON','Object','Array','String','Number','Boolean','Promise','RegExp',
    'Error','TypeError','ReferenceError','console','document','window','globalThis','undefined',
    'NaN','Infinity','parseInt','parseFloat','isNaN','isFinite','encodeURIComponent',
    'decodeURIComponent','DOMParser','HTMLElement','Node','EventTarget','Set','Map',
    'WeakMap','WeakSet','Reflect','Proxy','Symbol','BigInt','arguments'
  ];
  var map = words.reduce(function(acc, word) { acc[word] = true; return acc; }, {});
  return map;
})();

function isreserved(word) { return has(reserved, word); }
function isbuiltin(word) { return has(builtins, word); }

var punctuators = [
  ['===','binary'], ['!==','binary'], ['>>>','binary'], ['**=','assignment'],
  ['==','binary'], ['!=','binary'], ['<=','binary'], ['>=','binary'],
  ['&&','binary'], ['||','binary'], ['??','binary'],
  ['++','prefixorpostfix'], ['--','prefixorpostfix'],
  ['+=','assignment'], ['-=','assignment'], ['*=','assignment'], ['/=','assignment'],
  ['%=','assignment'], ['&=','assignment'], ['|=','assignment'], ['^=','assignment'],
  ['<<=','assignment'], ['>>=','assignment'], ['>>>=','assignment'],
  ['<<','binary'], ['>>','binary'], ['**','binary'], ['=>','arrow'], ['...','spread'],
  ['{','open'], ['}','close'], ['(','open'], [')','close'], ['[','open'], [']','close'],
  ['.','dot'], [';','separator'], [',','separator'], [':','colon'],
  ['?.','optionalaccess'],
  ['?','conditional'],
  ['+','binaryorprefix'], ['-','binaryorprefix'], ['*','binary'], ['%','binary'],
  ['&','binary'], ['|','binary'], ['^','binary'], ['~','prefix'], ['!','prefix'],
  ['<','binary'], ['>','binary'], ['=','assignment']
];

function startswithat(source, str, index) {
  return source.slice(index, index + str.length) === str;
}

function matchpunctuator(source, i) {
  var found = null;
  punctuators.some(function(p) {
    if (startswithat(source, p[0], i)) {
      found = { value: p[0], kind: p[1], length: p[0].length };
      return true;
    }
    return false;
  });
  return found;
}

function skiplinecomment(source, i) {
  function loop(j) {
    if (j < source.length && source.charAt(j) !== '\n') {
      return function() { return loop(j + 1); };
    }
    return j;
  }
  return trampoline(loop)(i);
}

function skipblockcomment(source, i) {
  function loop(j) {
    if (j >= source.length) return j;
    if (source.charAt(j) === '*' && source.charAt(j + 1) === '/') return j + 2;
    return function() { return loop(j + 1); };
  }
  return trampoline(loop)(i);
}

function scanregexp(source, start) {
  if (source.charAt(start) !== '/') return null;

  function loop(i, body, escaped, inclass) {
    if (i >= source.length) return null;
    var c = source.charAt(i);
    if (escaped) {
      return function() { return loop(i + 1, body + '\\' + c, false, inclass); };
    }
    if (c === '\\') {
      return function() { return loop(i + 1, body + c, true, inclass); };
    }
    if (c === '[') {
      return function() { return loop(i + 1, body + c, false, true); };
    }
    if (c === ']') {
      return function() { return loop(i + 1, body + c, false, false); };
    }
    if (c === '/' && !inclass) {
      function scanflags(j, flags) {
        if (j < source.length && isidentifierpart(source.charAt(j))) {
          return scanflags(j + 1, flags + source.charAt(j));
        }
        return { body: body, flags: flags, end: j };
      }
      return scanflags(i + 1, '');
    }
    if (islineterminator(c)) return null;
    return function() { return loop(i + 1, body + c, false, inclass); };
  }

  return trampoline(loop)(start + 1, '', false, false);
}

function scanstring(source, start, quote) {
  function loop(i, value) {
    if (i >= source.length) return null;
    var c = source.charAt(i);
    if (c === '\\') {
      return function() { return loop(i + 2, value + c + (source.charAt(i + 1) || '')); };
    }
    if (c === quote) {
      return { value: value, end: i + 1 };
    }
    if (islineterminator(c)) return null;
    return function() { return loop(i + 1, value + c); };
  }
  return trampoline(loop)(start + 1, '');
}

function scantemplate(source, start) {
  function scanexpr(j, depth) {
    if (j >= source.length) return { depth: depth, end: j };
    var cc = source.charAt(j);
    if (cc === '{') return scanexpr(j + 1, depth + 1);
    if (cc === '}') {
      var d = depth - 1;
      if (d === 0) return { depth: 0, end: j };
      return scanexpr(j + 1, d);
    }
    return scanexpr(j + 1, depth);
  }

  function loop(i, value, expressions) {
    if (i >= source.length) return { value: value, expressions: expressions, end: i };
    var c = source.charAt(i);
    if (c === '\\') {
      return function() { return loop(i + 2, value + c + (source.charAt(i + 1) || ''), expressions); };
    }
    if (c === '`') {
      return { value: value, expressions: expressions, end: i + 1 };
    }
    if (c === '$' && source.charAt(i + 1) === '{') {
      var exprresult = scanexpr(i + 2, 1);
      if (exprresult.depth === 0) {
        var expr = source.slice(i + 2, exprresult.end);
        return function() {
          return loop(exprresult.end + 1, value, expressions.concat([{ raw: expr }]));
        };
      }
    }
    return function() { return loop(i + 1, value + c, expressions); };
  }

  return trampoline(loop)(start + 1, '', []);
}

function scannumber(source, start) {
  function loop(i, value) {
    if (i >= source.length) return { value: value, end: i };
    var c = source.charAt(i);
    if (isdigit(c) || c === '.' || c === '_') {
      return function() { return loop(i + 1, value + c); };
    }
    return { value: value, end: i };
  }
  var result = trampoline(loop)(start, '');
  if (result.value.length === 0) return null;
  return result;
}

function maketoken(type, value, kind, extra) {
  var token = { type: type, value: value };
  if (kind !== undefined) token.kind = kind;
  if (extra !== undefined) token.extra = extra;
  return token;
}

function tokenize(source) {
  var tokens = [];

  function pushtoken(token, exprallowed) {
    tokens.push(token);
    var type = token.type;
    if (type === 'regexpliteral' || type === 'stringliteral' ||
        type === 'numericliteral' || type === 'identifier' ||
        type === 'templateliteral' || type === 'closeparen' ||
        type === 'closebracket' || type === 'closebrace') {
      return false;
    } else if (type === 'punctuator') {
      var kind = token.kind;
      if (kind === 'open' || kind === 'separator' ||
          kind === 'prefix' || kind === 'binary' ||
          kind === 'assignment' || kind === 'conditional' ||
          kind === 'colon' || kind === 'arrow' ||
          kind === 'spread' || kind === 'prefixorpostfix') {
        return true;
      } else if (kind === 'close' || kind === 'dot' || kind === 'optionalaccess') {
        return false;
      } else {
        return false;
      }
    } else if (type === 'keyword') {
      return contains(['return','throw','case','new','typeof','void','delete','yield','await','else','in','instanceof'], token.value);
    } else {
      return false;
    }
  }

  function skipidentifier(i) {
    if (i < source.length && isidentifierpart(source.charAt(i))) return skipidentifier(i + 1);
    return i;
  }

  function loop(i, exprallowed) {
    if (i >= source.length) return exprallowed;
    var ch = source.charAt(i);

    if (iswhitespace(ch) || islineterminator(ch)) {
      return function() { return loop(i + 1, exprallowed); };
    }

    if (ch === '/' && source.charAt(i + 1) === '/') {
      return function() { return loop(skiplinecomment(source, i + 2), exprallowed); };
    }
    if (ch === '/' && source.charAt(i + 1) === '*') {
      return function() { return loop(skipblockcomment(source, i + 2), exprallowed); };
    }

    if (ch === '/') {
      var regex = exprallowed ? scanregexp(source, i) : null;
      if (regex) {
        pushtoken(maketoken('regexpliteral', regex.body, undefined, { flags: regex.flags }), exprallowed);
        return function() { return loop(regex.end, false); };
      }
      pushtoken(maketoken('punctuator', '/', 'binary'), exprallowed);
      return function() { return loop(i + 1, true); };
    }

    if (ch === '"' || ch === "'") {
      var str = scanstring(source, i, ch);
      if (str) {
        pushtoken(maketoken('stringliteral', str.value), exprallowed);
        return function() { return loop(str.end, false); };
      }
      throw new Error('[freevarparser] unterminated string literal at ' + i);
    }

    if (ch === '`') {
      var tpl = scantemplate(source, i);
      if (tpl) {
        pushtoken(maketoken('templateliteral', tpl.value, undefined, { expressions: tpl.expressions }), exprallowed);
        return function() { return loop(tpl.end, false); };
      }
      throw new Error('[freevarparser] unterminated template literal at ' + i);
    }

    if (isdigit(ch) || (ch === '.' && isdigit(source.charAt(i + 1)))) {
      var num = scannumber(source, i);
      if (num) {
        pushtoken(maketoken('numericliteral', num.value), exprallowed);
        return function() { return loop(num.end, false); };
      }
    }

    if (isidentifierstart(ch)) {
      var start = i;
      var wordend = skipidentifier(i + 1);
      var word = source.slice(start, wordend);
      if (isreserved(word)) {
        pushtoken(maketoken('keyword', word), exprallowed);
      } else {
        pushtoken(maketoken('identifier', word), exprallowed);
      }
      return function() { return loop(wordend, false); };
    }

    var punct = matchpunctuator(source, i);
    if (punct) {
      var nextexpr = pushtoken(maketoken('punctuator', punct.value, punct.kind), exprallowed);
      return function() { return loop(i + punct.length, nextexpr); };
    }

    return function() { return loop(i + 1, exprallowed); };
  }

  trampoline(loop)(0, true);

  tokens.push(maketoken('eof', null));
  return tokens;
}

function createstate(tokens) {
  return {
    tokens: tokens,
    index: 0,
    scopes: [{}],
    freevars: {},
    contextstack: ['program'],
    expectexpression: true,
    tentativestack: []
  };
}

function peek(state) {
  if (!state || !state.tokens || !Array.isArray(state.tokens)) {
    var peekdiag = {
      kind: 'peek-invalid-state',
      typeofState: typeof state,
      hasTokens: !!(state && state.tokens),
      tokensIsArray: !!(state && state.tokens && Array.isArray(state.tokens)),
      stateIndex: (state && typeof state.index === 'number') ? state.index : null,
      tokensLength: (state && state.tokens && Array.isArray(state.tokens)) ? state.tokens.length : null,
      stack: (function() { try { return (new Error()).stack || null; } catch (_) { return null; } })()
    };
    var peekerr = new Error('[freevarparser] peek called with invalid state');
    peekerr.diagnostic = peekdiag;
    throw peekerr;
  }
  if (state.index >= state.tokens.length) return { type: 'eof', value: null, kind: 'eof' };
  return state.tokens[state.index];
}

function assertparserstate(value, production, hintindex) {
  if (value && typeof value === 'object' && value.tokens && Array.isArray(value.tokens)) {
    return value;
  }
  var assertdiag = {
    kind: 'parser-return-undefined',
    production: production,
    index: (hintindex !== undefined && hintindex !== null) ? hintindex : null,
    typeofReturn: typeof value,
    stack: (function() { try { return (new Error()).stack || null; } catch (_) { return null; } })()
  };
  var asserterr = new Error('[PARSER_RETURN_UNDEFINED] production=' + production +
    ' index=' + (assertdiag.index === null ? '?' : assertdiag.index) +
    ' typeofReturn=' + assertdiag.typeofReturn);
  asserterr.diagnostic = assertdiag;
  throw asserterr;
}

function nextis(state, kind, value) {
  var t = peek(state);
  return t.type === kind && (value === undefined || t.value === value);
}

function iteratestates(start, done, step, label, hintindex) {
  function loop(s) {
    if (done(s)) return s;
    return function() { return loop(step(s)); };
  }
  return assertparserstate(trampoline(loop)(start), label, hintindex);
}

function advance(state) {
  var next = cloneobj(state);
  next.index = state.index + 1;
  return next;
}

function clonefreevars(freevars) { return cloneobj(freevars); }

function addfreevar(state, id) {
  if (isdeclared(state.scopes, id) || isbuiltin(id) || isreserved(id)) return state;
  var nextfreevars = clonefreevars(state.freevars);
  nextfreevars[id] = true;
  var next = cloneobj(state);
  next.freevars = nextfreevars;
  return next;
}

function pushscope(state) {
  var next = cloneobj(state);
  next.scopes = state.scopes.concat([{}]);
  return next;
}

function popscope(state) {
  if (state.scopes.length <= 1) return state;
  var next = cloneobj(state);
  next.scopes = state.scopes.slice(0, -1);
  return next;
}

function declare(state, id) {
  var scopes = state.scopes.slice();
  var current = scopes[scopes.length - 1];
  var newcurrent = cloneobj(current);
  newcurrent[id] = true;
  scopes[scopes.length - 1] = newcurrent;
  var next = cloneobj(state);
  next.scopes = scopes;
  var newfree = cloneobj(state.freevars);
  delete newfree[id];
  next.freevars = newfree;
  return next;
}

function isdeclared(scopes, id) {
  function scan(i) {
    if (i < 0) return false;
    if (has(scopes[i], id)) return true;
    return scan(i - 1);
  }
  return scan(scopes.length - 1);
}

function declareifidentifier(state) {
  var t = peek(state);
  if (t.type !== 'identifier') return state;
  return advance(declare(state, t.value));
}

function pushcontext(state, ctx) {
  var next = cloneobj(state);
  next.contextstack = state.contextstack.concat([ctx]);
  return next;
}

function popcontext(state) {
  var next = cloneobj(state);
  next.contextstack = state.contextstack.slice(0, -1);
  return next;
}

function isarrowfunctionstart(state) {
  var idx = state.index;
  var tokens = state.tokens;

  if (tokens[idx].type === 'identifier') {
    return tokens[idx + 1] && tokens[idx + 1].type === 'punctuator' && tokens[idx + 1].value === '=>';
  }

  if (tokens[idx].type === 'punctuator' && tokens[idx].value === '(') {
    function scanparen(i, depth) {
      if (i >= tokens.length) return false;
      var t = tokens[i];
      if (t.type === 'punctuator') {
        if (t.value === '(') return scanparen(i + 1, depth + 1);
        if (t.value === ')') {
          var d = depth - 1;
          if (d === 0) {
            return tokens[i + 1] && tokens[i + 1].type === 'punctuator' && tokens[i + 1].value === '=>';
          }
          return scanparen(i + 1, d);
        }
      }
      if (t.type === 'eof') return false;
      return scanparen(i + 1, depth);
    }
    return scanparen(idx, 0);
  }

  return false;
}

function isasyncarrowstart(state) {
  var tokens = state.tokens;
  var idx = state.index;
  if (tokens[idx].type !== 'keyword' || tokens[idx].value !== 'async') return false;
  var nxt = tokens[idx + 1];
  if (!nxt) return false;
  if (nxt.type === 'identifier') {
    return tokens[idx + 2] && tokens[idx + 2].type === 'punctuator' && tokens[idx + 2].value === '=>';
  }
  if (nxt.type === 'punctuator' && nxt.value === '(') {
    function scanparen(i, depth) {
      if (i >= tokens.length) return false;
      var t = tokens[i];
      if (t.type === 'punctuator') {
        if (t.value === '(') return scanparen(i + 1, depth + 1);
        if (t.value === ')') {
          var d = depth - 1;
          if (d === 0) return tokens[i + 1] && tokens[i + 1].type === 'punctuator' && tokens[i + 1].value === '=>';
          return scanparen(i + 1, d);
        }
      }
      if (t.type === 'eof') return false;
      return scanparen(i + 1, depth);
    }
    return scanparen(idx + 1, 0);
  }
  return false;
}

function parseprogram(state) {
  function done(s) { return nextis(s, 'eof'); }
  function step(s) {
    return assertparserstate(parsestatement(s), 'parseprogram.parsestatement', s && s.index);
  }
  var finalstate = iteratestates(state, done, step, 'parseprogram', state && state.index);
  return Object.keys(finalstate.freevars).filter(function(k) {
    return has(finalstate.freevars, k);
  });
}

function parsestatement(state) {
  var t = peek(state);

  if (t.type === 'punctuator') {
    if (nextis(state, 'punctuator', '{')) return parseblock(state);
    if (nextis(state, 'punctuator', ';')) return advance(state);
  }

  if (t.type === 'keyword') {
    switch (t.value) {
      case 'const': case 'let': case 'var':
        return parsevariabledeclaration(state);
      case 'function':
        return parsefunctiondeclaration(state);
      case 'if':
        return parseifstatement(state);
      case 'for':
        return parseforstatement(state);
      case 'while':
        return parsewhilestatement(state);
      case 'do':
        return parsedostatement(state);
      case 'try':
        return parsetrystatement(state);
      case 'switch':
        return parseswitchstatement(state);
      case 'return':
        state = advance(state);
        if (!nextis(state, 'punctuator', ';') &&
            !nextis(state, 'punctuator', '}') &&
            !nextis(state, 'eof')) {
          state = assertparserstate(parseexpression(state, [';', '}']), 'parsestatement.return.parseexpression', state && state.index);
        }
        return consumesemicolon(state);
      case 'throw':
        state = advance(state);
        state = assertparserstate(parseexpression(state, [';']), 'parsestatement.throw.parseexpression', state && state.index);
        return consumesemicolon(state);
      case 'break':
      case 'continue':
        state = advance(state);
        return consumesemicolon(state);
      case 'class':
        return parseclassdeclaration(state);
      case 'debugger':
        state = advance(state);
        return consumesemicolon(state);
    }
  }

  state = assertparserstate(parseexpression(state, [';']), 'parsestatement.default.parseexpression', state && state.index);
  return consumesemicolon(state);
}

function parseblock(state) {
  state = expectpunctuator(state, '{');
  state = pushscope(state);
  function done(s) { return nextis(s, 'punctuator', '}') || nextis(s, 'eof'); }
  function step(s) {
    return assertparserstate(parsestatement(s), 'parseblock.parsestatement', s && s.index);
  }
  state = iteratestates(state, done, step, 'parseblock', state && state.index);
  state = expectpunctuator(state, '}');
  return popscope(state);
}

function parsevariabledeclaration(state) {
  state = advance(state);
  function done(s) {
    var t = peek(s);
    if (t.type === 'identifier') return false;
    if (t.type === 'punctuator' && (t.value === '{' || t.value === '[')) return false;
    return true;
  }
  function step(s) {
    var t = peek(s);
    var nextstate;
    if (t.type === 'identifier') {
      nextstate = declare(s, t.value);
      nextstate = advance(nextstate);
    } else {
      nextstate = assertparserstate(parsebindingpattern(s), 'parsevariabledeclaration.parsebindingpattern', s && s.index);
    }
    if (nextis(nextstate, 'punctuator', '=')) {
      nextstate = advance(nextstate);
      nextstate = assertparserstate(parseexpression(nextstate, [',', ';']), 'parsevariabledeclaration.parseexpression', nextstate && nextstate.index);
    }
    if (nextis(nextstate, 'punctuator', ',')) {
      return advance(nextstate);
    }
    return nextstate;
  }
  state = iteratestates(state, done, step, 'parsevariabledeclaration', state && state.index);
  return consumesemicolon(state);
}

function parsebindingpattern(state) {
  function loop(s, depth) {
    var t = peek(s);
    if (t.type === 'punctuator' && (t.value === '{' || t.value === '[')) {
      return function() { return loop(advance(s), depth + 1); };
    }
    if (t.type === 'punctuator' && (t.value === '}' || t.value === ']')) {
      var d = depth - 1;
      if (d === 0) return advance(s);
      return function() { return loop(advance(s), d); };
    }
    if (t.type === 'identifier') {
      return function() { return loop(advance(declare(s, t.value)), depth); };
    }
    return function() { return loop(advance(s), depth); };
  }
  return assertparserstate(trampoline(loop)(state, 0), 'parsebindingpattern', state && state.index);
}

function parsefunctiondeclaration(state) {
  state = advance(state);
  state = declareifidentifier(state);
  return assertparserstate(parsefunctionbody(state), 'parsefunctiondeclaration.parsefunctionbody', state && state.index);
}

function parsefunctionbody(state) {
  state = pushscope(state);
  if (nextis(state, 'punctuator', '(')) {
    state = advance(state);
    function done(s) { return nextis(s, 'punctuator', ')') || nextis(s, 'eof'); }
    function step(s) {
      var p = peek(s);
      var nextstate;
      if (p.type === 'identifier') {
        nextstate = declare(s, p.value);
        nextstate = advance(nextstate);
      } else if (p.type === 'punctuator' && (p.value === '{' || p.value === '[')) {
        nextstate = assertparserstate(parsebindingpattern(s), 'parsefunctionbody.loopparams.parsebindingpattern', s && s.index);
      } else {
        nextstate = advance(s);
      }
      if (nextis(nextstate, 'punctuator', ',')) nextstate = advance(nextstate);
      return nextstate;
    }
    state = iteratestates(state, done, step, 'parsefunctionbody.loopparams', state && state.index);
    state = expectpunctuator(state, ')');
  }

  if (nextis(state, 'punctuator', '{')) {
    state = assertparserstate(parseblock(state), 'parsefunctionbody.parseblock', state && state.index);
  } else {
    state = assertparserstate(parseexpression(state, [';']), 'parsefunctionbody.parseexpression', state && state.index);
  }

  return popscope(state);
}

function parseifstatement(state) {
  state = advance(state);
  if (nextis(state, 'punctuator', '(')) {
    state = advance(state);
    state = assertparserstate(parseexpression(state, [')']), 'parseifstatement.parseexpression', state && state.index);
    state = expectpunctuator(state, ')');
  }
  state = assertparserstate(parsestatement(state), 'parseifstatement.parsestatement', state && state.index);
  if (nextis(state, 'keyword', 'else')) {
    state = advance(state);
    state = assertparserstate(parsestatement(state), 'parseifstatement.else.parsestatement', state && state.index);
  }
  return state;
}

function parseforstatement(state) {
  state = advance(state);
  state = pushscope(state);

  if (nextis(state, 'keyword', 'await')) state = advance(state);
  if (nextis(state, 'punctuator', '(')) state = advance(state);

  if (nextis(state, 'keyword', 'var') || nextis(state, 'keyword', 'let') || nextis(state, 'keyword', 'const')) {
    state = parsevariabledeclaration(state);
  } else {
    if (!nextis(state, 'punctuator', ';')) state = assertparserstate(parseexpression(state, [';']), 'parseforstatement.init.parseexpression', state && state.index);
    if (nextis(state, 'keyword', 'in') || nextis(state, 'keyword', 'of')) {
      state = advance(state);
      state = assertparserstate(parseexpression(state, [')']), 'parseforstatement.inof.parseexpression', state && state.index);
      state = expectpunctuator(state, ')');
      state = assertparserstate(parsestatement(state), 'parseforstatement.inof.parsestatement', state && state.index);
      return popscope(state);
    }
    state = expectpunctuator(state, ';');
  }

  if (nextis(state, 'keyword', 'in') || nextis(state, 'keyword', 'of')) {
    state = advance(state);
    state = assertparserstate(parseexpression(state, [')']), 'parseforstatement.inof2.parseexpression', state && state.index);
    state = expectpunctuator(state, ')');
    state = assertparserstate(parsestatement(state), 'parseforstatement.inof2.parsestatement', state && state.index);
    return popscope(state);
  }

  if (!nextis(state, 'punctuator', ';')) state = assertparserstate(parseexpression(state, [';']), 'parseforstatement.test.parseexpression', state && state.index);
  state = expectpunctuator(state, ';');

  if (!nextis(state, 'punctuator', ')')) state = assertparserstate(parseexpression(state, [')']), 'parseforstatement.update.parseexpression', state && state.index);
  if (nextis(state, 'punctuator', ')')) state = advance(state);

  state = assertparserstate(parsestatement(state), 'parseforstatement.body.parsestatement', state && state.index);
  return popscope(state);
}

function parsewhilestatement(state) {
  state = advance(state);
  if (nextis(state, 'punctuator', '(')) {
    state = advance(state);
    state = assertparserstate(parseexpression(state, [')']), 'parsewhilestatement.parseexpression', state && state.index);
    state = expectpunctuator(state, ')');
  }
  return assertparserstate(parsestatement(state), 'parsewhilestatement.parsestatement', state && state.index);
}

function parsedostatement(state) {
  state = advance(state);
  state = assertparserstate(parsestatement(state), 'parsedostatement.body.parsestatement', state && state.index);
  state = expectkeyword(state, 'while');
  if (nextis(state, 'punctuator', '(')) {
    state = advance(state);
    state = assertparserstate(parseexpression(state, [')']), 'parsedostatement.test.parseexpression', state && state.index);
    state = expectpunctuator(state, ')');
  }
  return consumesemicolon(state);
}

function parsetrystatement(state) {
  state = advance(state);
  if (nextis(state, 'punctuator', '{')) state = assertparserstate(parseblock(state), 'parsetrystatement.try.parseblock', state && state.index);

  if (nextis(state, 'keyword', 'catch')) {
    state = advance(state);
    state = pushscope(state);
    if (nextis(state, 'punctuator', '(')) {
      state = advance(state);
      var p = peek(state);
      if (p.type === 'identifier') { state = declare(state, p.value); state = advance(state); }
      else if (p.type === 'punctuator' && (p.value === '{' || p.value === '[')) state = parsebindingpattern(state);
      state = expectpunctuator(state, ')');
    }
    if (nextis(state, 'punctuator', '{')) state = assertparserstate(parseblock(state), 'parsetrystatement.catch.parseblock', state && state.index);
    state = popscope(state);
  }

  if (nextis(state, 'keyword', 'finally')) {
    state = advance(state);
    if (nextis(state, 'punctuator', '{')) state = assertparserstate(parseblock(state), 'parsetrystatement.finally.parseblock', state && state.index);
  }
  return state;
}

function parseswitchstatement(state) {
  state = advance(state);
  if (nextis(state, 'punctuator', '(')) {
    state = advance(state);
    state = assertparserstate(parseexpression(state, [')']), 'parseswitchstatement.disc.parseexpression', state && state.index);
    state = expectpunctuator(state, ')');
  }
  if (nextis(state, 'punctuator', '{')) {
    state = advance(state);
    function done(s) { return nextis(s, 'punctuator', '}') || nextis(s, 'eof'); }
    function step(s) {
      var t = peek(s);
      if (t.type === 'keyword' && t.value === 'case') {
        var nextstate = advance(s);
        nextstate = assertparserstate(parseexpression(nextstate, [':']), 'parseswitchstatement.case.parseexpression', nextstate && nextstate.index);
        return expectpunctuator(nextstate, ':');
      }
      if (t.type === 'keyword' && t.value === 'default') {
        return expectpunctuator(advance(s), ':');
      }
      return assertparserstate(parsestatement(s), 'parseswitchstatement.parsestatement', s && s.index);
    }
    state = iteratestates(state, done, step, 'parseswitchstatement', state && state.index);
    state = expectpunctuator(state, '}');
  }
  return state;
}

function parseclassdeclaration(state) {
  state = advance(state);
  state = declareifidentifier(state);
  if (nextis(state, 'keyword', 'extends')) {
    state = advance(state);
    state = assertparserstate(parseexpression(state, ['{']), 'parseclassdeclaration.extends.parseexpression', state && state.index);
  }
  if (nextis(state, 'punctuator', '{')) {
    state = pushscope(state);
    state = advance(state);

    function done(s) { return nextis(s, 'punctuator', '}') || nextis(s, 'eof'); }
    function step(s) {
      var nextstate = s;
      if (peek(nextstate).type === 'identifier' || peek(nextstate).type === 'keyword') {
        nextstate = advance(nextstate);
      }
      if (nextis(nextstate, 'punctuator', '(')) {
        nextstate = pushscope(nextstate);
        nextstate = advance(nextstate);

        function pdone(s2) { return nextis(s2, 'punctuator', ')'); }
        function pstep(s2) {
          var p = peek(s2);
          if (p.type === 'identifier') return advance(declare(s2, p.value));
          return advance(s2);
        }
        nextstate = iteratestates(nextstate, pdone, pstep, 'parseclassdeclaration.method.loopparams', nextstate && nextstate.index);

        nextstate = expectpunctuator(nextstate, ')');
        if (nextis(nextstate, 'punctuator', '{')) {
          nextstate = assertparserstate(parseblock(nextstate), 'parseclassdeclaration.method.parseblock', nextstate && nextstate.index);
        }
        nextstate = popscope(nextstate);
      } else {
        nextstate = advance(nextstate);
      }
      return nextstate;
    }
    state = iteratestates(state, done, step, 'parseclassdeclaration', state && state.index);
    state = expectpunctuator(state, '}');
    state = popscope(state);
  }
  return state;
}

function parseexpression(state, stoptokens) {
  state = pushcontext(state, 'expression');
  state = assertparserstate(parseassignmentexpression(state, stoptokens), 'parseexpression.parseassignmentexpression', state && state.index);
  return popcontext(state);
}

function parseassignmentexpression(state, stoptokens) {
  state = assertparserstate(state, 'parseassignmentexpression.entry', state && state.index);
  state = assertparserstate(parseconditionalexpression(state, stoptokens), 'parseassignmentexpression.parseconditionalexpression', state && state.index);
  var t = peek(state);
  if (t.type === 'punctuator' && contains(['=', '+=', '-=', '*=', '/=', '%=', '**=', '<<=', '>>=', '>>>=', '&=', '|=', '^='], t.value)) {
    state = advance(state);
    state = assertparserstate(parseassignmentexpression(state, stoptokens), 'parseassignmentexpression.recursive', state && state.index);
  }
  return state;
}

function parseconditionalexpression(state, stoptokens) {
  state = assertparserstate(state, 'parseconditionalexpression.entry', state && state.index);
  state = assertparserstate(parsebinaryexpression(state, stoptokens), 'parseconditionalexpression.parsebinaryexpression', state && state.index);
  var t = peek(state);
  if (nextis(state, 'punctuator', '?')) {
    state = advance(state);
    state = assertparserstate(parseexpression(state, [':']), 'parseconditionalexpression.consequent', state && state.index);
    state = expectpunctuator(state, ':');
    state = assertparserstate(parseexpression(state, stoptokens), 'parseconditionalexpression.alternate', state && state.index);
  }
  return state;
}

function parsebinaryexpression(state, stoptokens) {
  state = assertparserstate(state, 'parsebinaryexpression.entry', state && state.index);
  state = assertparserstate(parseunaryexpression(state), 'parsebinaryexpression.initial', state && state.index);
  function done(s) {
    var t = peek(s);
    if (t.type === 'eof') return true;
    if (t.type !== 'punctuator') return true;
    if (contains(stoptokens, t.value)) return true;
    if (t.kind !== 'binary' && t.kind !== 'assignment' && t.kind !== 'conditional' &&
        t.kind !== 'colon' && t.kind !== 'binaryorprefix') return true;
    return false;
  }
  function step(s) {
    var nextstate = advance(s);
    return assertparserstate(parseunaryexpression(nextstate), 'parsebinaryexpression.loop.parseunaryexpression', nextstate && nextstate.index);
  }
  return iteratestates(state, done, step, 'parsebinaryexpression', state && state.index);
}

function parseunaryexpression(state) {
  state = assertparserstate(state, 'parseunaryexpression.entry', state && state.index);
  var t = peek(state);
  if (t.type === 'punctuator' && contains(['!', '~', '+', '-', '++', '--'], t.value)) {
    state = advance(state);
    return assertparserstate(parseunaryexpression(state), 'parseunaryexpression.prefix', state && state.index);
  }
  if (t.type === 'keyword' && contains(['typeof', 'void', 'delete', 'await', 'yield'], t.value)) {
    state = advance(state);
    return assertparserstate(parseunaryexpression(state), 'parseunaryexpression.keyword', state && state.index);
  }
  return assertparserstate(parsepostfixexpression(state), 'parseunaryexpression.postfix', state && state.index);
}

function parsepostfixexpression(state) {
  state = assertparserstate(parseprimaryandmemberandcall(state), 'parsepostfixexpression.initial', state && state.index);
  var t = peek(state);
  if (t.type === 'punctuator' && (t.value === '++' || t.value === '--')) state = advance(state);
  return state;
}

function parseprimaryandmemberandcall(state) {
  var t = peek(state);

  if (t.type === 'keyword' && t.value === 'async') {
    if (isasyncarrowstart(state)) return assertparserstate(parsearrowfunctionfromtokens(state), 'parseprimaryandmemberandcall.async.arrow', state && state.index);
    state = advance(state);
  } else if (t.type === 'identifier') {
    if (isarrowfunctionstart(state)) return assertparserstate(parsearrowfunctionfromtokens(state), 'parseprimaryandmemberandcall.identifier.arrow', state && state.index);
    state = addfreevar(state, t.value);
    state = advance(state);
  } else if (t.type === 'stringliteral' || t.type === 'numericliteral' || t.type === 'regexpliteral') {
    state = advance(state);
  } else if (t.type === 'templateliteral') {
    state = parsetemplatetoken(state);
    return state;
  } else if (t.type === 'keyword' && t.value === 'function') {
    state = advance(state);
    state = assertparserstate(parsefunctionbody(state), 'parseprimaryandmemberandcall.function', state && state.index);
  } else if (t.type === 'keyword' && t.value === 'new') {
    state = advance(state);
    state = assertparserstate(parseprimaryandmemberandcall(state), 'parseprimaryandmemberandcall.new', state && state.index);
  } else if (t.type === 'keyword' && t.value === 'this') {
    state = advance(state);
  } else if (t.type === 'punctuator' && t.value === '(') {
    if (isarrowfunctionstart(state)) return assertparserstate(parsearrowfunctionfromtokens(state), 'parseprimaryandmemberandcall.paren.arrow', state && state.index);
    state = advance(state);
    state = assertparserstate(parseexpression(state, [')']), 'parseprimaryandmemberandcall.paren', state && state.index);
    state = expectpunctuator(state, ')');
  } else if (t.type === 'punctuator' && t.value === '[') {
    state = assertparserstate(parsearrayliteral(state), 'parseprimaryandmemberandcall.arrayliteral', state && state.index);
  } else if (t.type === 'punctuator' && t.value === '{') {
    state = assertparserstate(parseobjectliteral(state), 'parseprimaryandmemberandcall.objectliteral', state && state.index);
  } else {
    state = advance(state);
  }

  function done(s) {
    var ct = peek(s);
    if (ct.type !== 'punctuator') return true;
    return !(ct.value === '.' || ct.value === '?.' || ct.value === '[' || ct.value === '(');
  }
  function step(s) {
    var ct = peek(s);
    if (ct.value === '.' || ct.value === '?.') {
      var nextstate = advance(s);
      var prop = peek(nextstate);
      if (prop.type === 'identifier' || prop.type === 'keyword') return advance(nextstate);
      if (prop.type === 'punctuator' && prop.value === '(') {
        nextstate = advance(nextstate);
        return assertparserstate(parsearguments(nextstate), 'parseprimaryandmemberandcall.loopmember.prop', nextstate && nextstate.index);
      }
      return advance(nextstate);
    }
    if (ct.value === '[') {
      var nextstate2 = advance(s);
      nextstate2 = assertparserstate(parseexpression(nextstate2, [']']), 'parseprimaryandmemberandcall.loopmember.bracket', nextstate2 && nextstate2.index);
      return expectpunctuator(nextstate2, ']');
    }

    var nextstate3 = advance(s);
    return assertparserstate(parsearguments(nextstate3), 'parseprimaryandmemberandcall.loopmember.call', nextstate3 && nextstate3.index);
  }
  return iteratestates(state, done, step, 'parseprimaryandmemberandcall', state && state.index);
}

function parsetemplatetoken(state) {
  var token = peek(state);
  state = advance(state);
  if (token.extra && token.extra.expressions) {
    token.extra.expressions.forEach(function(expr) {
      var subtokens = tokenize(expr.raw);
      var substate = createstate(subtokens);
      substate.scopes = state.scopes;
      substate.freevars = state.freevars;
      substate = parseexpression(substate, [';', ',', ')', ']', '}']);
      var next = cloneobj(state);
      next.freevars = substate.freevars;
      state = next;
    });
  }
  return state;
}

function parseobjectliteral(state) {
  state = expectpunctuator(state, '{');
  function done(s) { return nextis(s, 'punctuator', '}') || nextis(s, 'eof'); }
  function step(s) {
    var t = peek(s);
    var nextstate = s;
    if (t.type === 'identifier' || t.type === 'stringliteral' || t.type === 'numericliteral') {
      var lookahead = s.tokens[s.index + 1];
      if (lookahead && lookahead.type === 'punctuator' && lookahead.value === ':') {
        nextstate = advance(s);
        nextstate = expectpunctuator(nextstate, ':');
        nextstate = assertparserstate(parseexpression(nextstate, [',', '}']), 'parseobjectliteral.value', nextstate && nextstate.index);
      } else {
        nextstate = assertparserstate(parseprimaryandmemberandcall(s), 'parseobjectliteral.shorthand', s && s.index);
      }
    } else if (t.type === 'punctuator' && t.value === '[') {
      nextstate = advance(s);
      nextstate = assertparserstate(parseexpression(nextstate, [']']), 'parseobjectliteral.computedkey', nextstate && nextstate.index);
      nextstate = expectpunctuator(nextstate, ']');
      if (nextis(nextstate, 'punctuator', ':')) {
        nextstate = advance(nextstate);
        nextstate = assertparserstate(parseexpression(nextstate, [',', '}']), 'parseobjectliteral.computedvalue', nextstate && nextstate.index);
      }
    } else if (nextis(s, 'punctuator', ',')) {
      nextstate = advance(s);
    } else {
      nextstate = advance(s);
    }
    if (nextis(nextstate, 'punctuator', ',')) nextstate = advance(nextstate);
    return nextstate;
  }
  state = iteratestates(state, done, step, 'parseobjectliteral', state && state.index);
  return expectpunctuator(state, '}');
}

function parsearrayliteral(state) {
  state = expectpunctuator(state, '[');
  function done(s) { return nextis(s, 'punctuator', ']') || nextis(s, 'eof'); }
  function step(s) {
    if (nextis(s, 'punctuator', ',')) return advance(s);
    var nextstate = assertparserstate(parseexpression(s, [',', ']']), 'parsearrayliteral.element', s && s.index);
    if (nextis(nextstate, 'punctuator', ',')) return advance(nextstate);
    return nextstate;
  }
  state = iteratestates(state, done, step, 'parsearrayliteral', state && state.index);
  return expectpunctuator(state, ']');
}

function parsearguments(state) {
  function done(s) { return nextis(s, 'punctuator', ')') || nextis(s, 'eof'); }
  function step(s) {
    if (nextis(s, 'punctuator', ',')) return advance(s);
    var nextstate = assertparserstate(parseexpression(s, [',', ')']), 'parsearguments.argument', s && s.index);
    if (nextis(nextstate, 'punctuator', ',')) return advance(nextstate);
    return nextstate;
  }
  state = iteratestates(state, done, step, 'parsearguments', state && state.index);
  return expectpunctuator(state, ')');
}

function parsearrowfunctionfromtokens(state) {
  state = pushscope(state);
  var t = peek(state);
  if (t.type === 'keyword' && t.value === 'async') state = advance(state);

  t = peek(state);
  if (t.type === 'identifier') {
    state = declare(state, t.value);
    state = advance(state);
  } else if (t.type === 'punctuator' && t.value === '(') {
    state = advance(state);
    function done(s) { return nextis(s, 'punctuator', ')') || nextis(s, 'eof'); }
    function step(s) {
      var p = peek(s);
      var nextstate;
      if (p.type === 'identifier') { nextstate = declare(s, p.value); nextstate = advance(nextstate); }
      else if (p.type === 'punctuator' && (p.value === '{' || p.value === '[')) {
        nextstate = assertparserstate(parsebindingpattern(s), 'parsearrowfunctionfromtokens.loopparams', s && s.index);
      }
      else nextstate = advance(s);
      if (nextis(nextstate, 'punctuator', ',')) nextstate = advance(nextstate);
      return nextstate;
    }
    state = iteratestates(state, done, step, 'parsearrowfunctionfromtokens.loopparams', state && state.index);
    state = expectpunctuator(state, ')');
  }

  state = expectpunctuator(state, '=>');

  if (nextis(state, 'punctuator', '{')) {
    state = assertparserstate(parseblock(state), 'parsearrowfunctionfromtokens.block', state && state.index);
  } else {
    state = assertparserstate(parseexpression(state, [';', ',', ')', ']', '}']), 'parsearrowfunctionfromtokens.expression', state && state.index);
  }

  return popscope(state);
}

function consumesemicolon(state) {
  if (nextis(state, 'punctuator', ';')) return advance(state);
  return state;
}

function expect(state, kind, value) {
  var t = peek(state);
  if (t.type !== kind || t.value !== value) {
    throw new Error('expected ' + kind + ' ' + value + ' but got ' + t.type + ' ' + t.value);
  }
  return advance(state);
}

function expectpunctuator(state, value) { return expect(state, 'punctuator', value); }
function expectkeyword(state, value) { return expect(state, 'keyword', value); }

function detectfreeidentifiers(source) {
  var tokens = tokenize(source);
  var state = createstate(tokens);
  return parseprogram(state);
}

function parsesource(source) {
  try {
    var identifiers = detectfreeidentifiers(source);
    return { ok: true, identifiers: identifiers, errors: [], diagnostic: null };
  } catch (err) {
    return {
      ok: false,
      identifiers: [],
      errors: [err && err.message ? err.message : String(err)],
      diagnostic: (err && err.diagnostic) ? err.diagnostic : null
    };
  }
}

// TYPED BLOCK INTERFACES — blocks are described by typed interface values, not by
// registration side effects. Each interface declares its parametrization (named OBJECT or
// ordered ARRAY of value objects: object/string/number/boolean/function when declared),
// optional analyzer, and the translation function (compile). The parser (compileblock)
// looks the interface up, validates the parameters against the declaration, then translates.

var BLOCKINTERFACESBLOCK = { current: Object.freeze({}) };

function blockparams(MODE, ORDER, TYPES) {
  if (MODE !== 'object' && MODE !== 'array' && MODE !== 'both') {
    throw new Error('[blockparams] MODE must be object, array or both');
  }
  if (ORDER !== undefined && ORDER !== null && !Array.isArray(ORDER)) {
    throw new Error('[blockparams] ORDER must be an array of parameter names');
  }
  if (TYPES !== undefined && TYPES !== null && (typeof TYPES !== 'object' || Array.isArray(TYPES))) {
    throw new Error('[blockparams] TYPES must be a name -> type map');
  }
  return Object.freeze({
    mode: MODE,
    order: Object.freeze((ORDER || []).slice()),
    types: Object.freeze(Object.keys(TYPES || {}).reduce(function (acc, K) { acc[K] = TYPES[K]; return acc; }, {}))
  });
}

function blockparamallowed(TYPE, VALUE) {
  if (TYPE === 'any' || TYPE === undefined || TYPE === null) return true;
  if (TYPE === 'object') return VALUE !== null && typeof VALUE === 'object' && !Array.isArray(VALUE);
  if (TYPE === 'array') return Array.isArray(VALUE);
  if (TYPE === 'string') return typeof VALUE === 'string';
  if (TYPE === 'number') return typeof VALUE === 'number';
  if (TYPE === 'boolean') return typeof VALUE === 'boolean';
  if (TYPE === 'function') return typeof VALUE === 'function';
  return false;
}

function makeblockinterface(TYPE, SPEC) {
  if (typeof TYPE !== 'string' || TYPE.length === 0) {
    throw new Error('[makeblockinterface] TYPE must be a non-empty string');
  }
  if (!SPEC || typeof SPEC !== 'object') {
    throw new Error('[makeblockinterface] SPEC for ' + TYPE + ' must be an object');
  }
  if (typeof SPEC.compile !== 'function') {
    throw new Error('[makeblockinterface] SPEC for ' + TYPE + ' must declare compile as a function');
  }
  if (SPEC.analyze !== undefined && SPEC.analyze !== null && typeof SPEC.analyze !== 'function') {
    throw new Error('[makeblockinterface] SPEC for ' + TYPE + ' analyze must be a function');
  }
  var PARAMS = SPEC.params || blockparams('both', [], {});
  if (!PARAMS || typeof PARAMS !== 'object' || typeof PARAMS.mode !== 'string') {
    throw new Error('[makeblockinterface] SPEC for ' + TYPE + ' params must come from blockparams');
  }
  return Object.freeze({
    TYPE: TYPE,
    params: PARAMS,
    analyze: (typeof SPEC.analyze === 'function') ? SPEC.analyze : null,
    compile: SPEC.compile,
    sync: SPEC.sync === true || SPEC.compile.sync === true
  });
}

function blockinterface(TYPE, SPEC) {
  var IFACE = makeblockinterface(TYPE, SPEC);
  var CURRENT = BLOCKINTERFACESBLOCK.current;
  if (Object.prototype.hasOwnProperty.call(CURRENT, TYPE)) {
    throw new Error('[blockinterface] duplicate block type: ' + TYPE);
  }
  var NEXT = {};
  Object.keys(CURRENT).forEach(function (K) { NEXT[K] = CURRENT[K]; });
  NEXT[TYPE] = IFACE;
  BLOCKINTERFACESBLOCK.current = Object.freeze(NEXT);
  return IFACE;
}

function getblockinterface(TYPE) {
  var CURRENT = BLOCKINTERFACESBLOCK.current;
  return Object.prototype.hasOwnProperty.call(CURRENT, TYPE) ? CURRENT[TYPE] : null;
}

function getblockinterfaces() {
  return BLOCKINTERFACESBLOCK.current;
}

function blockinterfacetypes() {
  return Object.freeze(Object.keys(BLOCKINTERFACESBLOCK.current));
}

function validateblockparams(IFACE, BLOCK) {
  if (!IFACE || !BLOCK) return true;
  var P = IFACE.params;
  var RAW = BLOCK.params;
  if (RAW === undefined || RAW === null) return true;
  if (Array.isArray(RAW)) {
    if (P.mode === 'object') {
      throw new Error('[BLOCKPARAMS] block type "' + IFACE.TYPE + '" is named-object only (object parametrization)');
    }
    for (var I = 0; I < RAW.length; I += 1) {
      var ENTRY = RAW[I];
      if (ENTRY === null || (typeof ENTRY !== 'object' && typeof ENTRY !== 'string' && typeof ENTRY !== 'number' && typeof ENTRY !== 'boolean')) {
        throw new Error('[BLOCKPARAMS] block type "' + IFACE.TYPE + '" ordered parameter ' + I + ' must be an object, string or number');
      }
      if (typeof ENTRY === 'object' && !Array.isArray(ENTRY)) {
        Object.keys(ENTRY).forEach(function (K) {
          var DECL = P.types[K];
          if (DECL && !blockparamallowed(DECL, ENTRY[K])) {
            throw new Error('[BLOCKPARAMS] block type "' + IFACE.TYPE + '" parameter "' + K + '" must be ' + DECL);
          }
        });
      }
    }
    return true;
  }
  if (typeof RAW !== 'object') {
    throw new Error('[BLOCKPARAMS] block type "' + IFACE.TYPE + '" parameters must be an object or an array of objects');
  }
  if (P.mode === 'array') {
    throw new Error('[BLOCKPARAMS] block type "' + IFACE.TYPE + '" is ordered-array only (array parametrization)');
  }
  Object.keys(RAW).forEach(function (K) {
    var DECL = P.types[K];
    if (DECL && !blockparamallowed(DECL, RAW[K])) {
      throw new Error('[BLOCKPARAMS] block type "' + IFACE.TYPE + '" parameter "' + K + '" must be ' + DECL);
    }
  });
  return true;
}
