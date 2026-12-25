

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
    while (j < source.length) {
      var cc = source.charAt(j);
      if (cc === '{') { j = j + 1; depth = depth + 1; continue; }
      if (cc === '}') {
        depth = depth - 1;
        if (depth === 0) return { depth: 0, end: j };
        j = j + 1;
        continue;
      }
      j = j + 1;
    }
    return { depth: depth, end: j };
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
    while (i < source.length && isidentifierpart(source.charAt(i))) i = i + 1;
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
      while (i < tokens.length) {
        var t = tokens[i];
        if (t.type === 'punctuator') {
          if (t.value === '(') { i = i + 1; depth = depth + 1; continue; }
          if (t.value === ')') {
            depth = depth - 1;
            if (depth === 0) return tokens[i + 1] && tokens[i + 1].type === 'punctuator' && tokens[i + 1].value === '=>';
            i = i + 1;
            continue;
          }
        }
        if (t.type === 'eof') return false;
        i = i + 1;
      }
      return false;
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
      while (i < tokens.length) {
        var t = tokens[i];
        if (t.type === 'punctuator') {
          if (t.value === '(') { i = i + 1; depth = depth + 1; continue; }
          if (t.value === ')') {
            depth = depth - 1;
            if (depth === 0) return tokens[i + 1] && tokens[i + 1].type === 'punctuator' && tokens[i + 1].value === '=>';
            i = i + 1;
            continue;
          }
        }
        if (t.type === 'eof') return false;
        i = i + 1;
      }
      return false;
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

function objectblock(TYPE, ORDER, TYPES, COMPILE) {
  return blockinterface(TYPE, { params: blockparams('object', ORDER, TYPES), compile: COMPILE, sync: COMPILE.sync === true });
}

function bothblock(TYPE, ORDER, TYPES, COMPILE) {
  return blockinterface(TYPE, { params: blockparams('both', ORDER, TYPES), compile: COMPILE, sync: COMPILE.sync === true });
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

function creatednaserializerconstants() {
  return Object.freeze({
    defaultfnkeys: Object.freeze(['length', 'name', 'prototype'])
  });
}

function containsidentifier(src, target) {
  var len = src.length;
  var i = 0;
  while (i < len) {
    if (isidentifierstart(src[i])) {
      var start = i;
      i = i + 1;
      while (i < len && isidentifierpart(src[i])) i = i + 1;
      if (src.slice(start, i) === target) return true;
      continue;
    }
    i = i + 1;
  }
  return false;
}

function stripcomments(src) {
  var out = '';
  var i = 0;
  var len = src.length;
  var quote = null;
  while (i < len) {
    var c = src.charAt(i);
    if (quote !== null) {
      out += c;
      if (c === '\\' && i + 1 < len) { out += src.charAt(i + 1); i += 2; continue; }
      if (c === quote) quote = null;
      i += 1;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') { quote = c; out += c; i += 1; continue; }
    if (c === '/' && src.charAt(i + 1) === '/') {
      while (i < len && src.charAt(i) !== '\n') i += 1;
      continue;
    }
    if (c === '/' && src.charAt(i + 1) === '*') {
      i += 2;
      while (i + 1 < len && !(src.charAt(i) === '*' && src.charAt(i + 1) === '/')) i += 1;
      i += 2;
      continue;
    }
    out += c;
    i += 1;
  }
  return out;
}

function checkfnvalue(fn, label, defaultfnkeys) {
  var errors = [];
  var src = fn.toString();
  if (src.indexOf('[native code]') !== -1) {
    errors.push('[REVIVABILITY] ' + label + ' contains a native function');
  }
  if (fn.name === 'bound ') {
    errors.push('[REVIVABILITY] ' + label + ' contains a bound function');
  }
  if (containsidentifier(stripcomments(src), 'this')) {
    errors.push('[REVIVABILITY] ' + label + ' uses "this"');
  }
  var customkeys = Object.getOwnPropertyNames(fn).filter(function(k) {
    return defaultfnkeys.indexOf(k) === -1;
  });
  if (customkeys.length > 0) {
    errors.push('[REVIVABILITY] ' + label + ' has custom function properties: ' + customkeys.join(', '));
  }
  return errors;
}

function validaterevivablefunctionblock(block, blocktypes, constants) {
  if (block.type !== blocktypes.fn && block.type !== blocktypes.writer) return [];
  var fn = block.behaviour;
  if (typeof fn !== 'function') return [];

  var label = 'block "' + block.id + '"';
  return checkfnvalue(fn, label, constants.defaultfnkeys);
}

function containsstyleaccess(source) {
  if (typeof source !== 'string') return false;

  var len = source.length;
  var masked = new Array(len);

  function isidstart(c) {
    return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_' || c === '$';
  }
  function isidchar(c) {
    return isidstart(c) || (c >= '0' && c <= '9');
  }

  function scanline(i) {
    if (i >= len) return i;
    if (source.charAt(i) === '\n') return i;
    masked[i] = 1;
    return function() { return scanline(i + 1); };
  }
  function scanblock(i) {
    if (i + 1 >= len) return i;
    if (source.charAt(i) === '*' && source.charAt(i + 1) === '/') {
      masked[i] = 1;
      masked[i + 1] = 1;
      return i + 2;
    }
    masked[i] = 1;
    return function() { return scanblock(i + 1); };
  }
  function scanstring(i, quote) {
    if (i >= len) return i;
    var sc = source.charAt(i);
    if (sc === '\\') {
      masked[i] = 1;
      if (i + 1 < len) masked[i + 1] = 1;
      return function() { return scanstring(i + 2, quote); };
    }
    masked[i] = 1;
    if (sc === quote) return i + 1;
    return function() { return scanstring(i + 1, quote); };
  }
  function maskpass(i) {
    if (i >= len) return null;
    var c = source.charAt(i);
    if (c === '/' && i + 1 < len && source.charAt(i + 1) === '/') {
      masked[i] = 1;
      masked[i + 1] = 1;
      var lineend = trampoline(scanline)(i + 2);
      return function() { return maskpass(lineend); };
    }
    if (c === '/' && i + 1 < len && source.charAt(i + 1) === '*') {
      masked[i] = 1;
      masked[i + 1] = 1;
      var blockend = trampoline(scanblock)(i + 2);
      return function() { return maskpass(blockend); };
    }
    if (c === '"' || c === "'" || c === '`') {
      masked[i] = 1;
      var stringend = trampoline(scanstring)(i + 1, c);
      return function() { return maskpass(stringend); };
    }
    return function() { return maskpass(i + 1); };
  }
  trampoline(maskpass)(0);

  var localbindings = {};

  function skipspacesat(j) {
    if (j >= len) return j;
    var c = source.charAt(j);
    if (c === ' ' || c === '\t') return function() { return skipspacesat(j + 1); };
    return j;
  }
  function scanident(j) {
    if (j >= len) return j;
    if (isidchar(source.charAt(j))) return function() { return scanident(j + 1); };
    return j;
  }

  function pass2(i) {
    if (i >= len) return null;
    if (masked[i]) return function() { return pass2(i + 1); };
    if (i > 0 && isidchar(source.charAt(i - 1))) return function() { return pass2(i + 1); };
    var kind = 0;
    if (source.substr(i, 4) === 'var ') kind = 4;
    else if (source.substr(i, 4) === 'let ') kind = 4;
    else if (source.substr(i, 6) === 'const ') kind = 6;
    if (kind === 0) return function() { return pass2(i + 1); };
    var j = trampoline(skipspacesat)(i + kind);
    var namestart = j;
    if (j < len && isidstart(source.charAt(j))) {
      j = trampoline(scanident)(j + 1);
      var name = source.substring(namestart, j);
      var lowername = name.toLowerCase();
      if (lowername.length >= 5 && lowername.slice(-5) === 'style') {
        localbindings[name] = true;
      }
    }
    var nexti = j > i + kind ? j : i + kind;
    return function() { return pass2(nexti); };
  }
  trampoline(pass2)(0);

  function skipwhitespaceafterstyle(start) {
    if (start >= len) return start;
    if (masked[start]) return start;
    var wc = source.charAt(start);
    if (wc === ' ' || wc === '\t' || wc === '\n' || wc === '\r') {
      return function() { return skipwhitespaceafterstyle(start + 1); };
    }
    return start;
  }
  function findidstart(k) {
    if (k <= 0) return k;
    if (masked[k - 1]) return k;
    if (!isidchar(source.charAt(k - 1))) return k;
    return function() { return findidstart(k - 1); };
  }
  function pass3(i) {
    if (i + 5 > len) return false;
    if (masked[i]) return function() { return pass3(i + 1); };
    var ch = source.charAt(i);
    if ((ch === 's' || ch === 'S') && source.substr(i, 5).toLowerCase() === 'style') {
      var after = trampoline(skipwhitespaceafterstyle)(i + 5);
      if (after < len && !masked[after] && source.charAt(after) === '.') {
        var idstart = trampoline(findidstart)(i);
        var identifier = source.substring(idstart, i + 5);
        if (!localbindings[identifier]) return true;
        return function() { return pass3(after + 1); };
      }
    }
    return function() { return pass3(i + 1); };
  }
  return trampoline(pass3)(0);
}

function MATCHESTYPES(VALUE, SPEC) {
  if (typeof SPEC !== 'string' || SPEC.length === 0) return true;
  var OPTIONAL = SPEC.charAt(SPEC.length - 1) === '?';
  var EXPECTED = OPTIONAL ? SPEC.slice(0, -1) : SPEC;
  if (VALUE === undefined || VALUE === null) return OPTIONAL;
  if (EXPECTED === 'any') return true;
  if (EXPECTED === 'array') return Array.isArray(VALUE);
  if (EXPECTED === 'object') return typeof VALUE === 'object' && VALUE !== null && !Array.isArray(VALUE);
  return typeof VALUE === EXPECTED;
}

function DESCRIBEOBSERVED(VALUE) {
  if (VALUE === null) return 'null';
  if (VALUE === undefined) return 'undefined';
  if (Array.isArray(VALUE)) return 'array';
  return typeof VALUE;
}

function mapoutputs(rawresult, outputkeys, outputtypes) {
  if (rawresult === null || typeof rawresult !== 'object' || Array.isArray(rawresult)) {
    throw new Error('mapoutputs: rawresult must be an object');
  }
  if (!Array.isArray(outputkeys)) {
    throw new Error('mapoutputs: outputkeys must be an array');
  }
  var TYPES = (outputtypes && typeof outputtypes === 'object' && !Array.isArray(outputtypes))
    ? outputtypes
    : null;

  function scan(index, acc) {
    if (index >= outputkeys.length) return acc;
    var key = outputkeys[index];
    var DECLARED = (TYPES !== null && TYPES[key] !== undefined) ? TYPES[key] : null;
    if (rawresult[key] === undefined) {
      if (DECLARED !== null && MATCHESTYPES(rawresult[key], DECLARED) === true) {
        return scan(index + 1, acc);
      }
      throw new Error('missing required output "' + key + '" from block result');
    }
    if (DECLARED !== null) {
      var SPEC = DECLARED;
      if (!MATCHESTYPES(rawresult[key], SPEC)) {
        var shapeErr = new Error('[RESPONSE-SHAPE-VIOLATION] output "' + key +
          '" expected ' + SPEC + ', observed ' + DESCRIBEOBSERVED(rawresult[key]));
        shapeErr.diagnostic = {
          KIND: 'response-shape-violation',
          KEY: key,
          EXPECTED: SPEC,
          OBSERVED: DESCRIBEOBSERVED(rawresult[key]),
          VALUE: rawresult[key]
        };
        throw shapeErr;
      }
    }
    acc[key] = rawresult[key];
    return scan(index + 1, acc);
  }
  return scan(0, {});
}

function assertdefinedinputs(blockid, iokeys, env, accessor, allowundefined) {
  if (allowundefined === true) return;
  var keys = iokeys || [];
  function scan(i, acc) {
    if (i >= keys.length) return acc;
    var value = accessor(keys[i])(env);
    var nextacc = (typeof value === 'undefined') ? acc.concat([keys[i]]) : acc;
    return function() { return scan(i + 1, nextacc); };
  }
  var missing = trampoline(scan)(0, []);
  if (missing.length > 0) {
    var err = new Error('[BLOCK_INPUT_UNDEFINED] block "' + blockid +
      '" has undefined inputs: ' + missing.join(', '));
    err.diagnostic = {
      BLOCKID: blockid,
      KIND: 'block-input-undefined',
      MISSING: missing
    };
    throw err;
  }
}

function analyzecontainerusage(src, container, declared, opts) {
  if (opts === undefined) opts = {};
  var usealiases = opts.aliases === true;
  var declaredarr = Array.isArray(declared) ? declared : [];
  var declaredset = {};
  declaredarr.forEach(function(n) { declaredset[n] = true; });

  var tokens = tokenize(src);
  var aliases = { properties: true };
  var aliasroot = {};
  var used = {};
  var usedorder = [];

  function recordname(n) {
    if (!used[n]) { used[n] = true; usedorder.push(n); }
  }

  function isident(t, v) { return t && t.type === 'identifier' && t.value === v; }
  function isdot(t) { return t && t.type === 'punctuator' && t.value === '.'; }
  function iseq(t) { return t && t.type === 'punctuator' && t.value === '='; }

  function bindaliases(i) {
    if (i >= tokens.length) return;
    var t = tokens[i];
    if (t.type === 'keyword' && t.value === 'var' && tokens[i + 1] &&
        tokens[i + 1].type === 'identifier') {
      var localname = tokens[i + 1].value;
      if (tokens[i + 2] && iseq(tokens[i + 2])) {
        var rhs = tokens[i + 3];
        var aftercontainer = tokens[i + 6];
        var rhscontinues = aftercontainer && aftercontainer.type === 'punctuator' && aftercontainer.value === '.';
        if (rhs && rhs.type === 'identifier' && rhs.value === 'properties' &&
            isdot(tokens[i + 4]) && isident(tokens[i + 5], container) &&
            !rhscontinues) {
          aliases[localname] = true;
          aliasroot[localname] = container;
        } else if (usealiases && rhs && rhs.type === 'identifier' && aliasroot[rhs.value] === container) {
          aliases[localname] = true;
          aliasroot[localname] = container;
        }
      }
    }
    return bindaliases(i + 1);
  }
  bindaliases(0);

  function collectreads(i) {
    if (i >= tokens.length) return;
    var a = tokens[i];
    if (a && a.type === 'identifier' && aliases[a.value] &&
        isdot(tokens[i + 1]) &&
        tokens[i + 2] && tokens[i + 2].type === 'identifier') {
      if (a.value === 'properties') {
        if (isident(tokens[i + 2], container) &&
            isdot(tokens[i + 3]) &&
            tokens[i + 4] && tokens[i + 4].type === 'identifier') {
          recordname(tokens[i + 4].value);
          return collectreads(i + 5);
        }
      } else if (aliasroot[a.value] === container) {
        recordname(tokens[i + 2].value);
        return collectreads(i + 3);
      }
    }
    return collectreads(i + 1);
  }
  collectreads(0);

  var missingdecl = usedorder.filter(function(n) { return !declaredset[n]; });
  var missinguse = declaredarr.filter(function(n) { return !used[n]; });

  return {
    used: usedorder,
    declared: declaredarr.slice(),
    missingdecl: missingdecl,
    missinguse: missinguse
  };
}

function analyzeinputusage(src, declared) {
  return analyzecontainerusage(src, 'inputs', declared, { aliases: false });
}

function analyzedepusage(src, declared) {
  return analyzecontainerusage(src, 'deps', declared, { aliases: true });
}

function analyzefnblock(block, depsmap, env, parser) {
  if (parser === undefined) parser = parsesource;
  var fn = block.behaviour;
  if (typeof fn !== 'function') {
    return { valid: false, violations: ['behaviour is not a function'], free: [], declared: [] };
  }
  var src = fn.toString();
  if (src.indexOf('[native code]') !== -1) {
    return { valid: false, violations: ['native function not allowed'], free: [], declared: [] };
  }
  if (typeof src === 'string' && src.length > fnmaxsourcechars) {
    return {
      valid: false,
      violations: ['[FN_TOO_LARGE] block "' + (block.id || 'unknown') +
        '" has ' + src.length + ' chars, ceiling=' + fnmaxsourcechars],
      free: [], declared: [],
      diagnostics: {
        kind: 'fn-too-large',
        srclen: src.length,
        ceiling: fnmaxsourcechars
      }
    };
  }
  if (typeof parser !== 'function') {
    return {
      valid: false,
      violations: ['parser not supplied (typeof parser=' + (typeof parser) + ')'],
      free: [], declared: [],
      diagnostics: { kind: 'parser-absent', parser: typeof parser }
    };
  }
  var parsed = parser(src);
  if (!parsed) {
    return {
      valid: false,
      violations: ['parser returned no value (typeof return=' + (typeof parsed) + ')'],
      free: [], declared: [],
      diagnostics: { kind: 'parser-absent', returned: typeof parsed }
    };
  }
  if (parsed.ok !== true) {
    var errs = Array.isArray(parsed.errors) ? parsed.errors : [];
    var errstr = errs.length ? errs.join('; ') : 'no error message returned';
    var fingerprint = src.length > 120 ? src.slice(0, 120) + '\u2026' : src;
    var parsestack = (parsed.diagnostic && parsed.diagnostic.stack) ? String(parsed.diagnostic.stack) : null;
    try {
      console.warn('[FN_ANALYSIS_FAILED][parser-rejected] block="' +
        (block.id || 'unknown') + '" srclen=' + src.length +
        ' err="' + errstr + '" src="' + fingerprint + '"' +
        (parsestack ? ' stack="' + parsestack.slice(0, 500) + '"' : ''));
    } catch (_) {  }
    return {
      valid: false,
      violations: ['analysis could not complete (the parser rejected the source): ' + errstr],
      free: [], declared: [],
      diagnostics: {
        kind: 'parser-rejected',
        errors: errs,
        srclen: src.length,
        srcfingerprint: fingerprint,
        parserdiagnostic: parsed.diagnostic || null
      }
    };
  }
  var declared = {};
  Object.keys(depsmap || {}).forEach(function(k) { declared[k] = true; });
  (block.inputs || []).forEach(function(k) { declared[k] = true; });
  var builtinsarr = ['console','window','document','globalThis','Math','JSON','Object','Array','String','Number','Boolean','Promise','Date','RegExp','Error','parseInt','parseFloat','isNaN','isFinite','encodeURIComponent','decodeURIComponent'];
  builtinsarr.forEach(function(k) { declared[k] = true; });

  if (typeof frameworkblockids === 'function') {
    frameworkblockids().forEach(function(k) { declared[k] = true; });
  }
  var violations = parsed.identifiers.filter(function(id) { return !declared[id]; });

  if (violations.length === 0) {
    var inputusage = analyzeinputusage(src, block.inputs || []);
    if (inputusage.missingdecl.length > 0) {
      violations = violations.concat(inputusage.missingdecl.map(function(n) {
        return '[FN_INPUT_UNDECLARED] reads properties.inputs.' + n + ' but does not declare it in inputs';
      }));
    }
    if (block.strictinputs === true && inputusage.missinguse.length > 0) {
      violations = violations.concat(inputusage.missinguse.map(function(n) {
        return '[FN_INPUT_UNUSED] declares input "' + n + '" but never reads it';
      }));
    }
    var depusage = analyzedepusage(src, block.deps || []);
    if (depusage.missingdecl.length > 0) {
      violations = violations.concat(depusage.missingdecl.map(function(n) {
        return '[FN_DEP_UNDECLARED] reads properties.deps.' + n + ' but does not declare it in deps';
      }));
    }
  }

  return {
    valid: violations.length === 0,
    violations: violations,
    free: parsed.identifiers,
    declared: Object.keys(declared)
  };
}

function createblockanalyzers(blocktypes, dnaconstants) {
  var analyzers = {};
  analyzers[blocktypes.fn] = function(block) {
    var errors = [];
    if (typeof block.behaviour !== 'function') errors.push('fn block must have a behaviour function');
    if (typeof block.behaviour === 'function') {
      if (block.behaviour.toString().indexOf('document.') !== -1 || containsstyleaccess(block.behaviour.toString())) {
        errors.push('[KLEISLI VIOLATION] fn block accesses DOM directly');
      }
      errors = errors.concat(validaterevivablefunctionblock(block, blocktypes, dnaconstants));
    }
    return { valid: errors.length === 0, errors: errors, warnings: [], dependencies: [], outputs: block.outputs || {}, contracts: [] };
  };
  analyzers[blocktypes.writer] = analyzers[blocktypes.fn];
  analyzers[blocktypes.fnencapsulation] = analyzers[blocktypes.fn];
  return analyzers;
}

function compilefnblock(merged, id, sig, inheritedproperties, options, runtime) {
  if (inheritedproperties === undefined) inheritedproperties = {};
  var blockcompilerstate = runtime.blockcompilerstate;
  var logdebug = runtime.logdebug;
  var logblockdebug = runtime.logblockdebug;
  var compilepathaccessor = runtime.compilepathaccessor;
  var buildblockproperties = runtime.buildblockproperties;
  var createerrorcontext = runtime.createerrorcontext;

  logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'compiling FN block:', id);
  var blockfn = function(env) {
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'executing FN block:', id);
    var fn = merged.behaviour;
    if (typeof fn !== 'function') throw new Error('fn block must have a behaviour function: ' + id);
    var properties = buildblockproperties(merged, inheritedproperties, sig, env);
    var inputs = properties.inputs || {};
    var deps = properties.deps || {};
    return Promise.resolve(fn.apply(null, [inputs, deps, properties])).then(function(result) {
      var normalized = result || {};
      if (typeof logblockdebug === 'function') {
        logblockdebug(blockcompilerstate, '[BLOCKCOMPILER]', id, {
          inputs: inputs,
          deps: Object.keys(deps),
          result: normalized
        });
      }
      return normalized;
    });
  };
  blockfn.id = id;
  return blockfn;
}

var TXBLOCKS = Object.freeze([
    'tx.assertnormal', 'tx.classify', 'tx.drive', 'tx.envmap', 'tx.group', 'tx.keystrip', 'tx.kindof',
    'tx.lift', 'tx.pairwrap', 'tx.plan', 'tx.retag', 'tx.splitmd', 'tx.typecheck', 'tx.unwrap'
]);

function txregister(name, spec) {
    if (TXBLOCKS.indexOf(String(name)) === -1) throw new Error('[TX] undeclared block: ' + String(name));
    return registerframeworkblock(name, spec);
}

var TXSHAPEDESC = Object.freeze([
    'kind', 'arity', 'uniform', 'keycount', 'textlen', 'hasnext', 'nextkind',
    'parentkind', 'parentrole', 'depth', 'siblingindex', 'siblingcount', 'containerarity'
]);

function txnodekind(n) {
    if (!n || typeof n !== 'object') return 'invalid';
    if (typeof n.text === 'string') return 'text';
    if (typeof n.tag === 'string') return 'element';
    return 'invalid';
}

function txtext(s) {
    return { text: String(s === undefined || s === null ? '' : s) };
}

function txelem(tag, attrs, children) {
    var a = {};
    if (attrs && typeof attrs === 'object') {
        Object.keys(attrs).forEach(function (k) { a[k] = attrs[k]; });
    }
    return { tag: String(tag), attrs: a, children: children || [] };
}

function txkids(n) {
    if (!n || typeof n !== 'object') return [];
    return Array.isArray(n.children) ? n.children : [];
}

function txattrs(n) {
    if (!n || typeof n !== 'object') return {};
    return (n.attrs && typeof n.attrs === 'object') ? n.attrs : {};
}

function txtag(n) {
    return (n && typeof n.tag === 'string') ? n.tag : '';
}

function txtextof(n) {
    if (!n || typeof n !== 'object') return '';
    if (typeof n.text === 'string') return n.text;
    var acc = '';
    var kids = txkids(n);
    for (var i = 0; i < kids.length; i++) acc = acc + txtextof(kids[i]);
    return acc;
}

function txcopy(n) {
    if (!n || typeof n !== 'object') return n;
    if (typeof n.text === 'string') return { text: n.text };
    var a = {};
    var src = txattrs(n);
    Object.keys(src).forEach(function (k) { a[k] = src[k]; });
    var kids = [];
    var children = txkids(n);
    for (var i = 0; i < children.length; i++) kids.push(txcopy(children[i]));
    return { tag: String(n.tag), attrs: a, children: kids };
}

function txfreeze(n) {
    if (!n || typeof n !== 'object') return n;
    if (Array.isArray(n.children)) {
        for (var i = 0; i < n.children.length; i++) txfreeze(n.children[i]);
        Object.freeze(n.children);
    }
    if (n.attrs && typeof n.attrs === 'object') Object.freeze(n.attrs);
    return Object.freeze(n);
}

function txmarked(n) {
    return !!(n && typeof n === 'object' && typeof n.tx === 'string' && n.tx.length > 0);
}

function txmarkednode(tag, attrs, children, verb) {
    var n = txelem(tag, attrs, children);
    n.tx = String(verb);
    return n;
}

function txshapedescok(name) {
    return TXSHAPEDESC.indexOf(String(name)) !== -1;
}

var TXCANONICALVERSION = 'txc.6';

var TXCANONICAL = Object.freeze({
    version: TXCANONICALVERSION,
    family: 'any plain JS value derived from the AST by a canonizer',
    member: 'tx-tree@1',
    members: Object.freeze({
        'tx-node@1': Object.freeze({
            id: 'tx-node@1', version: 1, shape: 'node',
            doc: 'one node of the canonical language: map, entry, list, scalar or text; no tag field'
        }),
        'tx-doc@1': Object.freeze({
            id: 'tx-doc@1', version: 1, shape: 'node',
            doc: 'a map or a list — the shape a parsed document arrives in'
        }),
        'tx-tree@1': Object.freeze({
            id: 'tx-tree@1', version: 1, shape: 'tree',
            doc: 'the HTML projection of a tx-node@1, produced by txproject and consumed by the writer; not the canonical form itself'
        }),
        'tx-fragment@1': Object.freeze({
            id: 'tx-fragment@1', version: 1, shape: 'fragment',
            doc: 'a non-empty array of tree elements that survives being wrapped in a root'
        }),
        'pairs@1': Object.freeze({
            id: 'pairs@1', version: 1, shape: 'pairs',
            doc: 'an array of {label, value} records with non-empty labels'
        }),
        'names@1': Object.freeze({
            id: 'names@1', version: 1, shape: 'names',
            doc: 'an array of non-empty names'
        }),
        'record@1': Object.freeze({
            id: 'record@1', version: 1, shape: 'record',
            doc: 'an object whose fields are declared by the producing rule table'
        }),
        'name@1': Object.freeze({
            id: 'name@1', version: 1, shape: 'name',
            doc: 'a string the supplied name predicate accepts; the framework owns no name heuristic'
        })
    }),
    memberfields: Object.freeze(['tag', 'attrs', 'children', 'text']),
    invariants: Object.freeze([
        'an element carries a string tag, an object attrs and an array children',
        'a text node carries a string text and no tag',
        'no value carries a DOM node, a function, undefined, a symbol or a cycle',
        'a canonical is produced by a canonizer or the canonical block, never assembled by hand',
        'a fragment is an array of elements that can be wrapped in a root without change',
        'a record is validated against declared fields; an open object is not a record'
    ])
});

function getmemberdef(member) {
    var m = TXCANONICAL.members[String(member)];
    return m || null;
}

var TXKINDS = Object.freeze(['map', 'entry', 'list', 'scalar', 'text', 'block']);

function iscanonicalnode(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    var k = v.kind;
    if (k === 'map') {
        if (!Array.isArray(v.entries)) return false;
        for (var i = 0; i < v.entries.length; i++) if (!iscanonicalnode(v.entries[i])) return false;
        return Object.keys(v).length === 2;
    }
    if (k === 'entry') {
        if (typeof v.label !== 'string') return false;
        if (!iscanonicalnode(v.value)) return false;
        return Object.keys(v).length === 3;
    }
    if (k === 'list') {
        if (!Array.isArray(v.items)) return false;
        for (var j = 0; j < v.items.length; j++) if (!iscanonicalnode(v.items[j])) return false;
        return Object.keys(v).length === 2;
    }
    if (k === 'scalar') {
        var t = typeof v.value;
        if (t === 'string' || t === 'boolean') return Object.keys(v).length === 2;
        if (t === 'number') return isFinite(v.value) && Object.keys(v).length === 2;
        if (v.value === null) return Object.keys(v).length === 2;
        return false;
    }
    if (k === 'text') return typeof v.text === 'string' && Object.keys(v).length === 2;
    if (k === 'block') {
        var role = v.role;
        var keys = Object.keys(v);
        if (role === 'heading') {
            return typeof v.level === 'number' && v.level > 0 && v.level < 7 &&
                   iscanonicalnode(v.content) && keys.length === 4;
        }
        if (role === 'paragraph') return iscanonicalnode(v.content) && keys.length === 3;
        if (role === 'element') {
            if (typeof v.tag !== 'string' || v.tag.length === 0) return false;
            if (!v.attrs || typeof v.attrs !== 'object' || Array.isArray(v.attrs)) return false;
            if (!iscanonicalnode(v.content)) return false;
            return keys.length === 5;
        }
        return false;
    }
    return false;
}

function txproject(n) {
    if (!n || typeof n !== 'object') return txtext('');
    if (n.kind === 'entry') {
        return txelem('dl', {}, [txelem('dt', {}, [txtext(String(n.label))]),
                                 txelem('dd', {}, [txproject(n.value)])]);
    }
    if (n.kind === 'map') {
        var kids = [];
        for (var i = 0; i < n.entries.length; i++) {
            var e = n.entries[i];
            kids.push(txelem('dt', {}, [txtext(String(e.label))]));
            kids.push(txelem('dd', {}, [txproject(e.value)]));
        }
        return txelem('dl', {}, kids);
    }
    if (n.kind === 'list') {
        var items = [];
        for (var j = 0; j < n.items.length; j++) items.push(txelem('li', {}, [txproject(n.items[j])]));
        return txelem('ul', {}, items);
    }
    if (n.kind === 'scalar') return txtext(String(n.value));
    if (n.kind === 'text') return txtext(String(n.text));
    if (n.kind === 'block') {
        if (n.role === 'heading') return txelem('h' + String(n.level), {}, [txproject(n.content)]);
        if (n.role === 'paragraph') return txelem('p', {}, [txproject(n.content)]);
        if (n.role === 'element') return txelem(String(n.tag), n.attrs || {}, [txproject(n.content)]);
    }
    return txtext('');
}

function txjsonplainwhy(v, path, seen) {
    if (v === null) return null;
    var t = typeof v;
    if (t === 'string' || t === 'boolean') return null;
    if (t === 'number') {
        if (!isFinite(v)) return { path: path, reason: 'number-not-json' };
        return null;
    }
    if (t === 'function') return { path: path, reason: 'function' };
    if (t === 'undefined') return { path: path, reason: 'undefined' };
    if (t === 'symbol') return { path: path, reason: 'symbol' };
    if (t !== 'object') return { path: path, reason: 'not-plain' };
    if (typeof v.nodeType === 'number') return { path: path, reason: 'dom-node' };
    var i;
    for (i = 0; i < seen.length; i++) {
        if (seen[i] === v) return { path: path, reason: 'cycle' };
    }
    seen.push(v);
    var why;
    if (Array.isArray(v)) {
        for (i = 0; i < v.length; i++) {
            why = txjsonplainwhy(v[i], path + '[' + i + ']', seen);
            if (why) { seen.pop(); return why; }
        }
        seen.pop();
        return null;
    }
    var keys = Object.keys(v);
    for (i = 0; i < keys.length; i++) {
        why = txjsonplainwhy(v[keys[i]], path + '.' + keys[i], seen);
        if (why) { seen.pop(); return why; }
    }
    seen.pop();
    return null;
}

function isplaincanonical(v) {
    var why = txjsonplainwhy(v, '/', []);
    if (!why) return { ok: true, path: '', reason: '' };
    return { ok: false, path: why.path, reason: why.reason };
}

function txelement(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (typeof v.tag !== 'string') return false;
    if (!v.attrs || typeof v.attrs !== 'object' || Array.isArray(v.attrs)) return false;
    return Array.isArray(v.children);
}

function txtnode(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (typeof v.text !== 'string') return false;
    return typeof v.tag === 'undefined';
}

function txistree(v, path) {
    var plain = txjsonplainwhy(v, path || '/', []);
    if (plain) return { ok: false, path: plain.path, reason: plain.reason };
    return txistreewhy(v, path || '/');
}

function txistreewhy(v, path) {
    if (txtnode(v)) return { ok: true, path: '', reason: '' };
    if (!txelement(v)) return { ok: false, path: path, reason: 'not-a-member' };
    var kids = v.children;
    for (var i = 0; i < kids.length; i++) {
        var name = (kids[i] && typeof kids[i].tag === 'string') ? kids[i].tag : 'text';
        var why = txistreewhy(kids[i], path + '/' + name + '[' + i + ']');
        if (!why.ok) return why;
    }
    return { ok: true, path: '', reason: '' };
}

function txisfragment(v) {
    if (!Array.isArray(v)) return { ok: false, path: '/', reason: 'not-a-member' };
    if (v.length === 0) return { ok: false, path: '/', reason: 'not-a-member' };
    for (var i = 0; i < v.length; i++) {
        if (!txelement(v[i])) return { ok: false, path: '/' + i, reason: 'not-a-member' };
        var why = txistreewhy(v[i], '/' + i);
        if (!why.ok) return why;
    }
    return { ok: true, path: '', reason: '' };
}

function txispairs(v) {
    if (!Array.isArray(v)) return { ok: false, path: '/', reason: 'not-a-member' };
    for (var i = 0; i < v.length; i++) {
        var p = v[i];
        if (!p || typeof p !== 'object' || Array.isArray(p)) return { ok: false, path: '/' + i, reason: 'not-a-member' };
        if (typeof p.label !== 'string' || typeof p.value !== 'string') return { ok: false, path: '/' + i, reason: 'not-a-member' };
        if (p.label.length === 0) return { ok: false, path: '/' + i + '.label', reason: 'not-a-member' };
    }
    return { ok: true, path: '', reason: '' };
}

function txisnames(v) {
    if (!Array.isArray(v)) return { ok: false, path: '/', reason: 'not-a-member' };
    for (var i = 0; i < v.length; i++) {
        if (typeof v[i] !== 'string' || v[i].length === 0) return { ok: false, path: '/' + i, reason: 'not-a-member' };
    }
    return { ok: true, path: '', reason: '' };
}

function txisrecord(v, fields) {
    if (!fields || !Array.isArray(fields) || fields.length === 0) {
        return { ok: false, path: '/', reason: 'declared-fields-required' };
    }
    if (!v || typeof v !== 'object' || Array.isArray(v)) return { ok: false, path: '/', reason: 'not-a-member' };
    var i;
    for (i = 0; i < fields.length; i++) {
        if (!(String(fields[i]) in v)) return { ok: false, path: '/' + fields[i], reason: 'missing-field' };
    }
    var keys = Object.keys(v);
    for (i = 0; i < keys.length; i++) {
        if (fields.indexOf(keys[i]) !== -1) continue;
        var val = v[keys[i]];
        if (val !== null && typeof val !== 'undefined') return { ok: false, path: '/' + keys[i], reason: 'undeclared-field' };
    }
    return { ok: true, path: '', reason: '' };
}

function txisname(v, accept) {
    if (typeof accept !== 'function') return { ok: false, path: '/', reason: 'declared-predicate-required' };
    if (typeof v !== 'string') return { ok: false, path: '/', reason: 'not-a-member' };
    if (v.length === 0) return { ok: false, path: '/', reason: 'not-a-member' };
    return accept(v) === true ? { ok: true, path: '', reason: '' } : { ok: false, path: '/', reason: 'not-a-member' };
}

function iscanonicalmember(v, member, param) {
    var plain = isplaincanonical(v);
    if (!plain.ok) return { ok: false, path: plain.path, reason: plain.reason, member: member };
    var def = getmemberdef(member);
    if (!def) return { ok: false, path: '/', reason: 'unknown-member', member: String(member) };
    var shape;
    if (def.shape === 'tree') shape = txistree(v, '/');
    else if (def.shape === 'fragment') shape = txisfragment(v);
    else if (def.shape === 'pairs') shape = txispairs(v);
    else if (def.shape === 'names') shape = txisnames(v);
    else if (def.shape === 'record') shape = txisrecord(v, param);
    else if (def.shape === 'name') shape = txisname(v, param);
    else shape = { ok: false, path: '/', reason: 'unknown-member' };
    return { ok: shape.ok, path: shape.path, reason: shape.reason, member: def.id };
}

function txtrimleft(s) {
    var i = 0;
    while (i < s.length) {
        var c = s.charAt(i);
        if (c !== ' ' && c !== '\t' && c !== '\r' && c !== '\n') break;
        i++;
    }
    return s.slice(i);
}

function txtrimboth(s) {
    var t = txtrimleft(s);
    var end = t.length;
    while (end > 0) {
        var c = t.charAt(end - 1);
        if (c !== ' ' && c !== '\t' && c !== '\r' && c !== '\n') break;
        end--;
    }
    return t.slice(0, end);
}

function txlooksjson(s) {
    var t = txtrimboth(s);
    if (t.length < 2) return false;
    var first = t.charAt(0);
    if (first !== '{' && first !== '[') return false;
    try {
        JSON.parse(t);
        return true;
    } catch (e) {
        return false;
    }
}

function txlookshtml(s) {
    for (var i = 0; i < s.length - 1; i++) {
        if (s.charAt(i) !== '<') continue;
        var c = s.charAt(i + 1);
        if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '/' || c === '!') return true;
    }
    return false;
}

function txdigitsat(s, i) {
    var n = 0;
    while (i + n < s.length) {
        var c = s.charAt(i + n);
        if (c < '0' || c > '9') break;
        n++;
    }
    return n;
}

function txlooksmd(s) {
    var lines = s.split('\n');
    for (var i = 0; i < lines.length; i++) {
        var t = txtrimleft(lines[i]);
        if (t.length === 0) continue;
        var c = t.charAt(0);
        if (c === '#' || c === '>' || c === '|') return true;
        if (c === '`') {
            if (t.length >= 3 && t.charAt(1) === '`' && t.charAt(2) === '`') return true;
            continue;
        }
        if ((c === '-' || c === '*' || c === '+') && t.length > 1 && t.charAt(1) === ' ') return true;
        var d = txdigitsat(t, 0);
        if (d > 0 && t.length > d + 1 && t.charAt(d) === '.' && t.charAt(d + 1) === ' ') return true;
    }
    return false;
}

function txcanonicalmemberof(v) {
    if (txistree(v, '/').ok) return 'tx-tree@1';
    if (txisfragment(v).ok) return 'tx-fragment@1';
    if (txispairs(v).ok) return 'pairs@1';
    if (txisnames(v).ok) return 'names@1';
    return '';
}

function txdetect(v) {
    if (v === null || v === undefined) return 'unknown';
    if (typeof v === 'object') {
        return txcanonicalmemberof(v) !== '' ? 'canonical' : 'unknown';
    }
    if (typeof v !== 'string') return 'unknown';
    if (v.length === 0) return 'unknown';
    if (txlooksjson(v)) return 'json';
    if (txlookshtml(v)) return 'html';
    if (txlooksmd(v)) return 'md';
    return 'unknown';
}

var TXSTRUCT = Object.freeze(['{', '}', '[', ']', ',', '"']);

function txisnumbertext(t) {
    var s = String(t);
    var i = 0;
    if (s.charAt(0) === '-') i = 1;
    if (i >= s.length) return false;
    var digits = 0;
    while (i < s.length && s.charAt(i) >= '0' && s.charAt(i) <= '9') { i = i + 1; digits = digits + 1; }
    if (digits === 0) return false;
    if (s.charAt(i) === '.') {
        i = i + 1;
        var frac = 0;
        while (i < s.length && s.charAt(i) >= '0' && s.charAt(i) <= '9') { i = i + 1; frac = frac + 1; }
        if (frac === 0) return false;
    }
    if (s.charAt(i) === 'e' || s.charAt(i) === 'E') {
        i = i + 1;
        if (s.charAt(i) === '+' || s.charAt(i) === '-') i = i + 1;
        var exp = 0;
        while (i < s.length && s.charAt(i) >= '0' && s.charAt(i) <= '9') { i = i + 1; exp = exp + 1; }
        if (exp === 0) return false;
    }
    return i === s.length;
}

function txquotedend(s) {
    if (s.charAt(0) !== '"') return -1;
    var i = 1;
    while (i < s.length) {
        var c = s.charAt(i);
        if (c === '\\') { i = i + 2; continue; }
        if (c === '"') return i + 1;
        i = i + 1;
    }
    return -1;
}

function txsplitparts(s) {
    var out = [], buf = '', depth = 0, instr = false, esc = false, i, c;
    for (i = 0; i < s.length; i++) {
        c = s.charAt(i);
        if (instr) {
            buf = buf + c;
            if (esc) { esc = false; continue; }
            if (c === '\\') { esc = true; continue; }
            if (c === '"') instr = false;
            continue;
        }
        if (c === '"') { instr = true; buf = buf + c; continue; }
        if (c === '{' || c === '[') { depth = depth + 1; buf = buf + c; continue; }
        if (c === '}' || c === ']') { depth = depth - 1; buf = buf + c; continue; }
        if (c === ',' && depth === 0) { out.push(buf); buf = ''; continue; }
        buf = buf + c;
    }
    out.push(buf);
    return out;
}

function txbare(s) {
    var t = String(s).trim();
    if (t.length === 0) return null;
    var i;
    for (i = 0; i < t.length; i++) {
        if (TXSTRUCT.indexOf(t.charAt(i)) !== -1) return null;
    }
    return t;
}

function txkeyof(k) {
    var t = String(k).trim();
    if (t.length === 0) return null;
    if (t.charAt(0) === '"') {
        var e = txquotedend(t);
        if (e !== t.length) return null;
        var inner = t.slice(1, e - 1);
        return inner.length > 0 ? inner : null;
    }
    var i;
    for (i = 0; i < t.length; i++) {
        var c = t.charAt(i);
        if (TXSTRUCT.indexOf(c) !== -1 || c === ':') return null;
    }
    return t;
}

function txlistparts(inner) {
    if (String(inner).trim().length === 0) return [];
    var parts = txsplitparts(inner), out = [], i;
    for (i = 0; i < parts.length; i++) {
        var n = txnodeof(parts[i]);
        if (n === null) return null;
        out.push(n);
    }
    return out;
}

function txentrypartat(s) {
    var i, depth = 0, instr = false, esc = false, c;
    for (i = 0; i < s.length; i++) {
        c = s.charAt(i);
        if (instr) {
            if (esc) { esc = false; continue; }
            if (c === '\\') { esc = true; continue; }
            if (c === '"') instr = false;
            continue;
        }
        if (c === '"') { instr = true; continue; }
        if (c === '{' || c === '[') { depth = depth + 1; continue; }
        if (c === '}' || c === ']') { depth = depth - 1; continue; }
        if (c === ':' && depth === 0) {
            var key = txkeyof(s.slice(0, i));
            if (key === null) return null;
            var val = txnodeof(s.slice(i + 1));
            if (val === null) return null;
            return txentrynode(key, val);
        }
    }
    return null;
}

function txentryparts(inner) {
    if (String(inner).trim().length === 0) return [];
    var parts = txsplitparts(inner), out = [], i;
    for (i = 0; i < parts.length; i++) {
        var e = txentrypartat(parts[i]);
        if (e === null) return null;
        out.push(e);
    }
    return out;
}

function txnodeof(s) {
    var t = String(s).trim();
    if (t.length === 0) return null;
    if (t.charAt(0) === '"') {
        var e = txquotedend(t);
        if (e !== t.length) return null;
        return txscalarnode(t.slice(1, e - 1));
    }
    if (t.charAt(0) === '{' || t.charAt(0) === '[') {
        if (txjsonend(t, 0) !== t.length - 1) return null;
        return txdocumentnode(t);
    }
    var b = txbare(t);
    if (b === null) return null;
    if (txisnumbertext(b)) return txscalarnode(Number(b));
    return txscalarnode(b);
}

function txdocumentnode(t) {
    var s = String(t).trim();
    if (s.length < 2) return null;
    var last = s.charAt(s.length - 1);
    if (s.charAt(0) === '[' && last === ']') {
        var items = txlistparts(s.slice(1, s.length - 1));
        return items === null ? null : txlistnode(items);
    }
    if (s.charAt(0) === '{' && last === '}') {
        var entries = txentryparts(s.slice(1, s.length - 1));
        return entries === null ? null : txmapnode(entries);
    }
    return null;
}

function txdocat(s) {
    var text = String(s), i = 0, instr = false, esc = false, c, e, node;
    while (i < text.length) {
        c = text.charAt(i);
        if (instr) {
            if (esc) { esc = false; i = i + 1; continue; }
            if (c === '\\') { esc = true; i = i + 1; continue; }
            if (c === '"') instr = false;
            i = i + 1;
            continue;
        }
        if (c === '"') { instr = true; i = i + 1; continue; }
        if (c === '{' || c === '[') {
            e = txjsonend(text, i);
            if (e !== -1) {
                node = txdocumentnode(text.slice(i, e + 1));
                if (node !== null) return { node: node, at: i, end: e };
            }
        }
        i = i + 1;
    }
    return null;
}

function txplainrun(t) {
    var i;
    for (i = 0; i < t.length; i++) {
        if (TXSTRUCT.indexOf(t.charAt(i)) !== -1) return false;
    }
    return true;
}

function txhasalnum(t) {
    var i, c, k;
    for (i = 0; i < t.length; i++) {
        c = t.charAt(i);
        k = c.charCodeAt(0);
        if ((k >= 65 && k <= 90) || (k >= 97 && k <= 122) || (k >= 48 && k <= 57)) return true;
    }
    return false;
}

function txlabelof(t) {
    var s = String(t).trim();
    while (s.length > 0) {
        var c = s.charAt(s.length - 1);
        if (c === ':' || c === '[' || c === ' ') { s = s.slice(0, s.length - 1).trim(); continue; }
        break;
    }
    return s;
}

function txvalueof(t) {
    var b = txbare(t);
    if (b === null) return txtextnode(String(t));
    if (txisnumbertext(b)) return txscalarnode(Number(b));
    return txscalarnode(b);
}

function txwf(s) {
    var t = String(s).trim();
    if (t.length === 0) return false;
    if (txjsonend(t, 0) !== t.length - 1) return false;
    return txdocumentnode(t) !== null;
}

function txclassifyvalue(s) {
    var rest = String(s === undefined || s === null ? '' : s);
    var out = [];
    var guard = 0;
    while (rest.length > 0 && guard < 64) {
        guard = guard + 1;
        var d = txdocat(rest);
        if (d === null) break;
        var head = rest.slice(0, d.at).trim();
        if (head.length === 0) {
            out.push(d.node);
        } else if (txplainrun(head)) {
            var label = txlabelof(head);
            if (label.length > 0 && txhasalnum(label)) out.push(txentrynode(label, d.node));
            else out.push(txtextnode(head));
        } else {
            out.push(txtextnode(head));
            out.push(d.node);
        }
        rest = rest.slice(d.end + 1);
    }
    var tail = rest.trim();
    if (tail.length > 0) {
        if (txplainrun(tail)) {
            var at = tail.indexOf(':');
            if (at > 0) {
                var k = txkeyof(tail.slice(0, at));
                var v = tail.slice(at + 1).trim();
                if (k !== null && v.length > 0) out.push(txentrynode(k, txvalueof(v)));
                else if (k !== null) out.push(txentrynode(k, txtextnode('')));
                else out.push(txtextnode(tail));
            } else {
                out.push(txtextnode(tail));
            }
        } else {
            out.push(txtextnode(tail));
        }
    }
    return out;
}

function txentrynode(label, value) { return { kind: 'entry', label: String(label), value: value }; }
function txtextnode(t) { return { kind: 'text', text: String(t) }; }
function txscalarnode(v) { return { kind: 'scalar', value: v }; }
function txmapnode(entries) { return { kind: 'map', entries: entries }; }
function txlistnode(items) { return { kind: 'list', items: items }; }

function txisnode(v) {
    return v && typeof v === 'object' && !Array.isArray(v) && typeof v.kind === 'string' &&
           (typeof TXKINDS === 'undefined' || TXKINDS.indexOf(v.kind) !== -1);
}

function txfromvalue(v) {
    if (v === null || v === undefined) return txscalarnode(null);
    if (txisnode(v)) return v;
    if (Array.isArray(v)) {
        var items = [];
        for (var i = 0; i < v.length; i++) items.push(txfromvalue(v[i]));
        return txlistnode(items);
    }
    var t = typeof v;
    if (t === 'object') {
        var es = [];
        var keys = Object.keys(v);
        for (var k = 0; k < keys.length; k++) {
            var label = (typeof txkeynormal === 'function') ? txkeynormal(keys[k]) : String(keys[k]).trim();
            es.push(txentrynode(label, txfromvalue(v[keys[k]])));
        }
        return txmapnode(es);
    }
    if (t === 'number') return isFinite(v) ? txscalarnode(v) : txtextnode(String(v));
    if (t === 'boolean') return txscalarnode(v);
    if (t === 'string') {
        if (String(v).trim().charAt(0) === '<') {
            var parsed = txparsedocument(String(v).trim());
            if (parsed.length === 1) return parsed[0];
            if (parsed.length > 1) return txlistnode(parsed);
            return txtextnode(v);
        }
        var classified = txclassifyvalue(v);
        if (classified.length === 0) return txtextnode('');
        if (classified.length === 1) return classified[0];
        return txlistnode(classified);
    }
    return txtextnode(String(v));
}

function txblockheading(level, text) { return { kind: 'block', role: 'heading', level: level, content: txtextnode(text) }; }
function txblockparagraph(text) { return { kind: 'block', role: 'paragraph', content: txtextnode(text) }; }
function txblockelement(tag, attrs, content) { return { kind: 'block', role: 'element', tag: tag, attrs: attrs, content: content }; }

function txlinestart(s, i) { return i === 0 || s.charAt(i - 1) === '\n'; }
function txnamechar(c) {
    var k = c.charCodeAt(0);
    return (k >= 65 && k <= 90) || (k >= 97 && k <= 122) || (k >= 48 && k <= 57) || c === '-' || c === '_';
}
function txvoidtag(t) {
    return ['br', 'hr', 'img', 'input', 'meta', 'link'].indexOf(t) !== -1;
}

function txheadingat(s, i) {
    if (!txlinestart(s, i)) return null;
    var j = i, n = 0;
    while (j < s.length && s.charAt(j) === '#') { n = n + 1; j = j + 1; }
    if (n < 1 || n > 6) return null;
    if (s.charAt(j) !== ' ') return null;
    var e = s.indexOf('\n', j);
    if (e === -1) e = s.length;
    return { level: n, text: s.slice(j + 1, e), next: e + 1 };
}

function txlistat(s, i) {
    if (!txlinestart(s, i)) return null;
    var c = s.charAt(i);
    if (c !== '-' && c !== '*' && c !== '+') return null;
    if (s.charAt(i + 1) !== ' ') return null;
    var j = i, items = [];
    while (j < s.length) {
        if (!txlinestart(s, j)) break;
        var cc = s.charAt(j);
        if (cc !== '-' && cc !== '*' && cc !== '+') break;
        if (s.charAt(j + 1) !== ' ') break;
        var e = s.indexOf('\n', j);
        if (e === -1) e = s.length;
        items.push(txblockparagraph(s.slice(j + 2, e).trim()));
        j = e + 1;
    }
    return { nodes: [txlistnode(items)], next: j };
}

function txjsonat(s, i) {
    var c = s.charAt(i);
    if (c !== '{' && c !== '[') return null;
    if (typeof txjsonspan !== 'function') return null;
    var end = txjsonspan(s, i);
    if (end === -1) return null;
    var node = txdocumentnode(s.slice(i, end + 1));
    if (node === null) return null;
    return { node: node, next: end + 1 };
}

function txattrsat(open, from, to) {
    var attrs = {};
    var k = from;
    while (k < to) {
        while (k < to && open.charAt(k) === ' ') k = k + 1;
        var start = k;
        while (k < to && txnamechar(open.charAt(k))) k = k + 1;
        if (k === start) break;
        var name = open.slice(start, k);
        while (k < to && open.charAt(k) === ' ') k = k + 1;
        if (open.charAt(k) !== '=') continue;
        k = k + 1;
        while (k < to && open.charAt(k) === ' ') k = k + 1;
        var q = open.charAt(k);
        if (q !== '"' && q !== "'") continue;
        var close = open.indexOf(q, k + 1);
        if (close === -1) break;
        attrs[name] = open.slice(k + 1, close);
        k = close + 1;
    }
    return attrs;
}

function txhtmlat(s, i) {
    if (s.charAt(i) !== '<') return null;
    var j = i + 1;
    var start = j;
    while (j < s.length && txnamechar(s.charAt(j))) j = j + 1;
    if (j === start) return null;
    var tag = s.slice(start, j).toLowerCase();
    var nextc = s.charAt(j);
    if (nextc !== '>' && nextc !== '/' && nextc !== ' ') return null;
    var open = s.indexOf('>', j);
    if (open === -1) return null;
    var attrs = txattrsat(s, j, open);
    if (txvoidtag(tag)) return { node: txblockelement(tag, attrs, txtextnode('')), next: open + 1 };
    var mark = '</' + tag + '>';
    var close = s.toLowerCase().indexOf(mark, open + 1);
    if (close === -1) return null;
    var inner = s.slice(open + 1, close);
    var kids = (inner.trim().length === 0) ? [] : txparsedocument(inner);
    var content = kids.length === 0 ? txtextnode('') : (kids.length === 1 ? kids[0] : txlistnode(kids));
    return { node: txblockelement(tag, attrs, content), next: close + mark.length };
}

function txparsedocument(s) {
    var nodes = [];
    var i = 0;
    while (i < s.length) {
        var h = txheadingat(s, i);
        if (h) { nodes.push(txblockheading(h.level, h.text)); i = h.next; continue; }
        var l = txlistat(s, i);
        if (l) { for (var a = 0; a < l.nodes.length; a++) nodes.push(l.nodes[a]); i = l.next; continue; }
        var x = txhtmlat(s, i);
        if (x) { nodes.push(x.node); i = x.next; continue; }
        var jn = txjsonat(s, i);
        if (jn) { nodes.push(jn.node); i = jn.next; continue; }
        var j = i;
        while (j < s.length) {
            var c = s.charAt(j);
            if (c === '{' || c === '[' || c === '<') break;
            if ((c === '#' || c === '-' || c === '*' || c === '+') && txlinestart(s, j)) break;
            j = j + 1;
        }
        if (j === i) { nodes.push(txtextnode(s.charAt(i))); i = i + 1; continue; }
        var run = s.slice(i, j);
        if (run.trim().length > 0) nodes.push(txtextnode(run.trim()));
        i = j;
    }
    return nodes;
}

function txnode(v) {
    if (typeof v === 'string') {
        var trimmed = String(v).trim();
        if (trimmed.charAt(0) === '<') {
            var items = txparsedocument(v);
            if (items.length === 0) return txtextnode('');
            return items.length === 1 ? items[0] : items;
        }
        var classified = txclassifyvalue(v);
        if (classified.length === 0) return txtextnode('');
        return classified.length === 1 ? classified[0] : classified;
    }
    return txfromvalue(v);
}

function txcanonicalmap(v) {
    if (v === null || v === undefined) return txtext('');
    if (typeof v === 'object' && typeof v.tag === 'string') return v;
    if (typeof v === 'object' && typeof v.text === 'string') return txtext(v.text);
    if (Array.isArray(v)) {
        var items = [];
        for (var i = 0; i < v.length; i++) items.push(txelem('li', {}, [txcanonicalmap(v[i])]));
        return txelem('ul', {}, items);
    }
    var t = typeof v;
    if (t === 'object') {
        var kids = [];
        var keys = Object.keys(v);
        for (var k = 0; k < keys.length; k++) {
            var label = (typeof txkeynormal === 'function') ? txkeynormal(keys[k]) : String(keys[k]).trim();
            kids.push(txelem('dt', {}, [txtext(label)]));
            kids.push(txelem('dd', {}, [txcanonicalmap(v[keys[k]])]));
        }
        return txelem('dl', {}, kids);
    }
    if (t === 'number' || t === 'boolean') return txtext(String(v));
    if (t === 'string') {
        var classified = txclassifyvalue(v);
        if (classified.length === 0) return txtext('');
        if (classified.length === 1) return txproject(classified[0]);
        var kids = [];
        for (var q = 0; q < classified.length; q++) kids.push(txproject(classified[q]));
        return txelem('div', {}, kids);
    }
    return txtext(String(v));
}

function txentry(v) {
    if (v && typeof v === 'object' && !Array.isArray(v) &&
        (typeof v.tag === 'string' || typeof v.text === 'string')) return v;
    var node = txnode(v);
    if (Array.isArray(node)) return txelem('div', {}, node.map(txproject));
    return txproject(node);
}
var TXDEFAULTRULES = Object.freeze([
    Object.freeze({ op: 'splitmd', order: 10,
        consumes: 'a text child containing a line break with a markdown heading or list line',
        emits: 'h1-h6, p, or li[h] marked splitmd' }),
    Object.freeze({ op: 'payloadline', order: 15,
        consumes: 'a text child holding a payload at index 0 or after a label',
        emits: 'the entry tree in place, or dl[dt(label),dd(entry)] marked payloadline' }),
    Object.freeze({ op: 'keystrip', order: 20,
        consumes: 'a dt inside dl or div whose text matches the structured-key predicate',
        emits: 'the same dt marked keystrip, holding the normalised label only' }),
    Object.freeze({ op: 'pairwrap', order: 30,
        consumes: 'an unmarked container whose significant children are all dt/dd, or all containers of dt/dd',
        emits: 'dl marked pairwrap' }),
    Object.freeze({ op: 'retag', order: 40,
        consumes: 'a p that is a standalone line beside a non-list element, holding no heading',
        emits: 'h3 marked retag' }),
    Object.freeze({ op: 'lift', order: 50,
        consumes: 'a p whose next significant sibling is a list and whose text is at most 120 characters',
        emits: 'div.tx-section with p.tx-label and the list, or li[div.tx-section]' }),
    Object.freeze({ op: 'group', order: 60, mintextlen: 240,
        consumes: 'two or more consecutive unmarked pair containers above the text threshold',
        emits: 'div.tx-group marked group' }),
    Object.freeze({ op: 'unwrap', order: 70,
        consumes: 'a div with no attributes and exactly one element child that is not a key or a value',
        emits: 'that child' })
]);

function txtrulekey(rule) {
    if (!rule || typeof rule !== 'object') return '';
    if (typeof rule.op !== 'string') return '';
    return rule.op;
}

function txtmergerules(overrides) {
    if (!Array.isArray(overrides) || overrides.length === 0) return TXDEFAULTRULES;

    var out = [];
    var i, j;
    for (i = 0; i < TXDEFAULTRULES.length; i++) out.push(TXDEFAULTRULES[i]);

    for (i = 0; i < overrides.length; i++) {
        var rule = overrides[i];
        var key = txtrulekey(rule);
        if (key === '') continue;

        var found = -1;
        for (j = 0; j < out.length; j++) {
            if (txtrulekey(out[j]) === key) { found = j; break; }
        }

        if (rule.enabled === false) {
            if (found !== -1) out.splice(found, 1);
            continue;
        }

        if (found === -1) out.push(rule);
        else out[found] = rule;
    }

    return Object.freeze(out);
}

function txtcommandsfromrules(rules, textlen) {
    var set = Array.isArray(rules) ? rules : TXDEFAULTRULES;
    var out = [];
    for (var i = 0; i < set.length; i++) {
        var rule = set[i];
        if (typeof rule.mintextlen === 'number' && !(textlen > rule.mintextlen)) continue;
        out.push({ op: rule.op, args: (rule.args && typeof rule.args === 'object') ? rule.args : {} });
    }
    return out;
}

function txtypewhy(name, value) {
    if (name === 'tx-canonical-tree') {
        if (txnodekind(value) !== 'element') return 'not a canonical root';
        return '';
    }
    if (name === 'tx-env') {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return 'not an object';
        if (!value.context || typeof value.context !== 'object') return 'no context';
        if (!value.content || typeof value.content !== 'object') return 'no content';
        return '';
    }
    if (name === 'tx-commands') {
        if (!Array.isArray(value)) return 'not an array';
        for (var i = 0; i < value.length; i++) {
            var cmd = value[i];
            if (!cmd || typeof cmd !== 'object') return 'command ' + String(i) + ' is not an object';
            if (typeof cmd.op !== 'string' || cmd.op.length === 0) return 'command ' + String(i) + ' names no op';
        }
        return '';
    }
    if (!Array.isArray(value)) return 'not an array';
    for (var j = 0; j < value.length; j++) {
        var rule = value[j];
        if (!rule || typeof rule !== 'object') return 'rule ' + String(j) + ' is not an object';
        if (typeof rule.effect !== 'string') return 'rule ' + String(j) + ' declares no effect';
    }
    return '';
}

function txtypecheck(value, schema) {
    var name = (schema && typeof schema.carries === 'string') ? 'tx-canonical-tree'
        : (schema && Array.isArray(schema.fields)) ? 'tx-env'
        : (schema && schema.items === 'op') ? 'tx-commands'
        : (schema && schema.items === 'effect') ? 'rule-table'
        : '';
    if (name.length === 0) return false;
    return txtypewhy(name, value).length === 0;
}

txregister('tx.typecheck', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification' },
    inputs: { value: 'tx-any', schema: 'tx-type-schema' },
    outputs: { ok: 'tx-boolean' },
    fn: function (input) { return { ok: txtypecheck(input.value, input.schema) }; }
});

var TXCONVERTMAXPASSES = 8;

function txshapecanon(n) {
    return JSON.stringify(n);
}

function txsamecanonical(a, b) {
    return txshapecanon(a) === txshapecanon(b);
}

function txconvertpass(tree, env, commands) {
    var applied = [];
    var out = txapplydeep(tree, function (node) {
        var r = txruncommands(node, env, commands);
        for (var i = 0; i < r.applied.length; i++) if (applied.indexOf(r.applied[i]) === -1) applied.push(r.applied[i]);
        return r.tree;
    }, '');
    return { tree: out, applied: applied };
}

function txconvert(tree, env, commands) {
    if (!tree || typeof tree !== 'object' || Array.isArray(tree)) {
        return {
            ok: false,
            refusal: { unrepresentable: { field: '', reason: 'not-an-element' } },
            tree: tree,
            passes: 0,
            closed: false,
            bound: TXCONVERTMAXPASSES
        };
    }
    var current = tree;
    var passes = 0;
    var closed = false;

    var all = [];
    while (passes < TXCONVERTMAXPASSES) {
        var pass = txconvertpass(current, env, commands);
        var next = pass.tree;
        passes++;
        for (var a = 0; a < pass.applied.length; a++) {
            if (all.indexOf(pass.applied[a]) === -1) all.push(pass.applied[a]);
        }
        if (txsamecanonical(next, current)) {
            closed = true;
            break;
        }
        current = next;
    }

    return {
        tree: current,
        passes: passes,
        closed: closed,
        bound: TXCONVERTMAXPASSES,
        applied: all
    };
}

var TXFIELDVOCAB = Object.freeze({
    from: Object.freeze(['pair', 'list', 'heading']),
    pick: Object.freeze(['text', 'number', 'text[]'])
});

function txinlist(list, value) {
    for (var i = 0; i < list.length; i++) {
        if (list[i] === value) return true;
    }
    return false;
}

function txlabelnormal(s) {
    var t = String(s === null || s === undefined ? '' : s);
    var start = 0;
    var end = t.length;
    function spaceish(c) { return c === ' ' || c === '\t' || c === '\n' || c === '\r'; }
    while (start < end && (spaceish(t.charAt(start)) || t.charAt(start) === '*')) start = start + 1;
    while (end > start && (spaceish(t.charAt(end - 1)) || t.charAt(end - 1) === ':')) end = end - 1;
    return t.substring(start, end).toLowerCase();
}

function txsignificant(n) {
    if (!n) return false;
    if (typeof n.text === 'string') return n.text.trim().length > 0;
    return true;
}

function txwalkall(n, visit) {
    if (Array.isArray(n)) {
        for (var a = 0; a < n.length; a++) txwalkall(n[a], visit);
        return;
    }
    if (!n || typeof n !== 'object') return;
    visit(n);
    var kids = Array.isArray(n.children) ? n.children : [];
    for (var i = 0; i < kids.length; i++) txwalkall(kids[i], visit);
}

function txfirstwhere(tree, test) {
    var found = null;
    txwalkall(tree, function (n) {
        if (found !== null) return;
        if (test(n)) found = n;
    });
    return found;
}

function txisheading(n) {
    if (!n || typeof n.tag !== 'string') return false;
    var t = n.tag;
    return t.length === 2 && t.charAt(0) === 'h' && t.charAt(1) >= '1' && t.charAt(1) <= '6';
}

function txpairvalue(tree, key) {
    var want = txlabelnormal(key);
    var dt = txfirstwhere(tree, function (n) {
        return !!n && n.tag === 'dt' && txlabelnormal(txtextof(n)) === want;
    });
    if (!dt) return null;
    var parentkids = null;
    txwalkall(tree, function (n) {
        if (parentkids !== null) return;
        var kids = Array.isArray(n.children) ? n.children : [];
        for (var i = 0; i < kids.length; i++) {
            if (kids[i] === dt) { parentkids = kids; return; }
        }
    });
    if (!parentkids) return null;
    var at = parentkids.indexOf(dt);
    for (var j = at + 1; j < parentkids.length; j++) {
        if (parentkids[j] && parentkids[j].tag === 'dd') return parentkids[j];
    }
    return null;
}

function txlistitems(node) {
    if (!node) return null;
    if (node.tag === 'ul' || node.tag === 'ol') return node;
    return txfirstwhere(node, function (n) {
        return !!n && (n.tag === 'ul' || n.tag === 'ol');
    });
}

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

function blockdeferror(BLOCK, PROBLEM, EXPECTED, GIVEN) {
  var ERR = new Error('[BLOCKDEF] block "' + String(BLOCK.id) + '" of type "' + String(BLOCK.type) + '": ' + PROBLEM +
    (EXPECTED === undefined ? '' : ' — expected ' + EXPECTED) +
    (GIVEN === undefined ? '' : ' — found ' + GIVEN));
  ERR.diagnostic = {
    KIND: 'block-definition',
    PHASE: 'define',
    BLOCKID: String(BLOCK.id),
    BLOCKTYPE: String(BLOCK.type),
    PROBLEM: PROBLEM
  };
  throw ERR;
}

function blockdefchain(ERR, PHASE, BLOCK) {
  if (ERR && typeof ERR === 'object') {
    if (typeof ERR.diagnostic !== 'object' || ERR.diagnostic === null) ERR.diagnostic = {};
    if (ERR.diagnostic.ORIGINPHASE === undefined) {
      ERR.diagnostic.ORIGINPHASE = PHASE;
      ERR.diagnostic.BLOCKID = String(BLOCK.id);
      ERR.diagnostic.BLOCKTYPE = String(BLOCK.type);
    }
    if (ERR.diagnostic.CHAIN === undefined) {
      ERR.diagnostic.CHAIN = [{ PHASE: PHASE, BLOCKID: String(BLOCK.id), BLOCKTYPE: String(BLOCK.type), MESSAGE: String(ERR.message || ERR) }];
    }
  }
  throw ERR;
}

function blockinterfacetyped(TYPE) {
  var REGISTERED = getblockinterfaces();
  if (REGISTERED[TYPE] !== undefined && REGISTERED[TYPE].params !== undefined) return REGISTERED[TYPE].params;
  if (COREBLOCKPARAMS[TYPE] !== undefined) return COREBLOCKPARAMS[TYPE];
  return null;
}

function definecheckblock(B) {
  if (B.behaviour !== undefined && typeof B.behaviour !== 'function') {
    blockdeferror(B, 'behaviour must be a function', 'a function', typeof B.behaviour);
  }
  if (B.inputs !== undefined) {
    if (!Array.isArray(B.inputs)) blockdeferror(B, 'inputs must be a list', 'an array of names', typeof B.inputs);
    var seenin = {};
    B.inputs.forEach(function (NAME, AT) {
      if (typeof NAME !== 'string' || NAME.length === 0) blockdeferror(B, 'inputs entry ' + String(AT) + ' must be a non-empty string', 'a name', String(NAME));
      if (seenin[NAME] === true) blockdeferror(B, 'inputs repeats "' + NAME + '"', 'distinct names', 'duplicate');
      seenin[NAME] = true;
    });
  }
  if (B.outputs !== undefined) {
    if (typeof B.outputs !== 'object' || B.outputs === null || Array.isArray(B.outputs)) {
      blockdeferror(B, 'outputs must be a typed record', 'an object mapping names to type names', typeof B.outputs);
    }
    Object.keys(B.outputs).forEach(function (KEY) {
      var DECL = B.outputs[KEY];
      if (typeof DECL !== 'string' || DECL.length === 0) {
        blockdeferror(B, 'output "' + KEY + '" must declare a type name', 'one of string/number/boolean/array/object/any/function (suffix ? = nullable)', String(DECL));
      }
    });
  }
  if (B.command !== undefined && B.command !== null) {
    if (typeof B.command !== 'object' || Array.isArray(B.command)) blockdeferror(B, 'command must be a record', 'an object', typeof B.command);
    if (B.type === 'domquery') {
      var CMD = B.command.COMMAND;
      if (typeof CMD !== 'string' || CMD.length === 0) blockdeferror(B, 'domquery requires command.COMMAND', 'a domquery command name', String(CMD));
      if (typeof DOMQUERYCOMMANDS !== 'undefined' && !Object.prototype.hasOwnProperty.call(DOMQUERYCOMMANDS, CMD)) {
        blockdeferror(B, 'unknown domquery command "' + String(CMD) + '"', Object.keys(DOMQUERYCOMMANDS).sort().join(', '), CMD);
      }
    }
    var PROPS = B.command.properties;
    if (PROPS !== undefined && typeof PROPS === 'object' && PROPS !== null && typeof PROPS.objectname === 'string') {
      var ONAME = PROPS.objectname;
      var OUTS = B.outputs || {};
      if (!Object.prototype.hasOwnProperty.call(OUTS, ONAME)) {
        blockdeferror(B, 'objectname "' + ONAME + '" must appear as an output key', '"' + ONAME + '" among outputs', Object.keys(OUTS).sort().join(', '));
      }
    }
  }
  var SPECS = blockinterfacetyped(B.type);
  if (SPECS !== null && SPECS.types !== undefined) {
    Object.keys(SPECS.types).forEach(function (KEY) {
      var V = B[KEY];
      if (V === undefined) return;
      if (V === null) blockdeferror(B, 'attribute "' + KEY + '" is null', 'a value or absent', 'null');
      var DECL = SPECS.types[KEY];
      if ((DECL === 'array' || DECL === 'object' || DECL === 'function') && typeof V === 'string' && V.length > 0) return;
      if (blockparamallowed(DECL, V) === false) {
        blockdeferror(B, 'attribute "' + KEY + '" must be ' + DECL, DECL, typeof V);
      }
    });
  }
  return B;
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
  return definecheckblock(b);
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
          ['RETRYTOKEN', 'CONTINUATION', 'KIND', 'PHASE', 'STATUS', 'CODE', 'MESSAGE', 'CONTEXT', 'CONTRACT_FAIL', 'values', 'table', 'CHAIN', 'ORIGINPHASE', 'BLOCKTYPE', 'PIPELINE', 'STAGEPATH', 'ELEMENTID'].forEach(function (K) {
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
        var MONSTACK = MONITOREDREGISTRY[pipelinename] || {};
        var MKEYS = Object.keys(mapped);
        var WI = 0;
        while (WI < MKEYS.length) {
          var WNAME = MKEYS[WI];
          if (MONSTACK[WNAME] === true && typeof exchange === 'function') {
            var WXWANT = mapped[WNAME] === true;
            var WXPATH = 'WATCH.' + pipelinename + '.' + WNAME;
            execenv[WNAME] = false;
            (function(PATH, WANT, RETRY) {
              var ASSERT = function() {
                Promise.resolve(exchange('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: PATH, VALUE: WANT }] }, 2000, 'RESPONSE'))
                  .then(function() {
                    return exchange('WORLDMAPACTOR', 'GETWORLDMAP', {}, 2000, 'RESPONSE');
                  })
                  .then(function(CONFIRMED) {
                    var CUR = undefined;
                    try {
                      var PNAME = PATH.split('.')[1];
                      var VNAME = PATH.split('.')[2];
                      CUR = (CONFIRMED && CONFIRMED.WATCH && CONFIRMED.WATCH[PNAME]) ? CONFIRMED.WATCH[PNAME][VNAME] : undefined;
                    } catch (e) { CUR = undefined; }
                    if (CUR !== WANT && RETRY > 0) { ASSERT(); return; }
                  })
                  .catch(function() { });
              };
              ASSERT();
            })(WXPATH, WXWANT, 4);
          }
          WI = WI + 1;
        }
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

var COREBLOCKPARAMS = {
  fn: blockparams('object', ['behaviour', 'inputs', 'outputs', 'deps'], { behaviour: 'function', inputs: 'array', outputs: 'object', deps: 'array' }),
  fnencapsulation: blockparams('object', ['name', 'behaviour', 'inputs', 'returns', 'deps'], { name: 'string', behaviour: 'function', inputs: 'array', returns: 'object', deps: 'array' }),
  api: blockparams('object', ['route', 'router', 'method', 'mapping', 'validate'], { route: 'string', router: 'string', method: 'string', mapping: 'object', validate: 'function' }),
  fetch: blockparams('object', ['endpoint', 'method', 'mapping', 'validate'], { endpoint: 'string', method: 'string', mapping: 'object', validate: 'function' }),
  writer: blockparams('object', ['behaviour', 'inputs', 'outputs', 'deps', 'transformers', 'targetlabel', 'replace', 'detached'], { behaviour: 'function', inputs: 'array', outputs: 'object', deps: 'array', transformers: 'object', targetlabel: 'string', replace: 'boolean', detached: 'boolean' }),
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
  if (!iface) {
    var KNOWN = Object.keys(constants.interfaces).sort();
    var UNK = new Error('[compileblock] unknown block type "' + block.type + '" in block "' + String(block.id) + '" — known types: ' + KNOWN.join(', '));
    UNK.diagnostic = { KIND: 'block-compile', PHASE: 'interface', BLOCKID: String(block.id), BLOCKTYPE: String(block.type), KNOWN: KNOWN };
    throw UNK;
  }
  try { validateblockparams(iface, block); }
  catch (PARAMERR) { blockdefchain(PARAMERR, 'params', block); }
  if (iface.analyze) {
    var check;
    try { check = iface.analyze(block); }
    catch (ANALYZEERR) { blockdefchain(ANALYZEERR, 'analyze', block); }
    if (!check.valid) {
      var ANERR = new Error('[compileblock] analysis failed for block "' + String(block.id) + '" of type "' + block.type + '": ' + check.errors.join('; '));
      ANERR.diagnostic = { KIND: 'block-compile', PHASE: 'analyze', BLOCKID: String(block.id), BLOCKTYPE: block.type, ERRORS: check.errors };
      throw ANERR;
    }
  }
  var blockio = { inputs: block.inputs || [], outputs: block.outputs || {} };
  var compiled;
  try { compiled = iface.compile(block, block.id, blockio, inherited, options); }
  catch (COMPILEERR) { blockdefchain(COMPILEERR, 'compile', block); }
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
    return txmarkednode('p', baseattrs, kids, 'splitmd');
}

function txemitheading(atom, parenttag) {
    var h = txmarkednode('h' + String(atom.level), {}, [txtext(atom.text)], 'splitmd');
    if (parenttag === 'ul' || parenttag === 'ol') return txmarkednode('li', {}, [h], 'splitmd');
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
                    out.push(txmarkednode('li', {}, [
                        txmarkednode('div', { 'class': 'tx-section' }, [
                            txmarkednode('p', { 'class': 'tx-label' }, [txtext(label)], 'lift'),
                            next
                        ], 'lift')
                    ], 'lift'));
                } else {
                    out.push(txmarkednode('div', { 'class': 'tx-section' }, [
                        txmarkednode('p', { 'class': 'tx-label' }, [txtext(label)], 'lift'),
                        next
                    ], 'lift'));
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
            out.push(txmarkednode('div', { 'class': 'tx-group' }, run, 'group'));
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
            out.push(txmarkednode('h3', txattrs(c), txkids(c), 'retag'));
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
                return txmarkednode('dl', el.attrs, txsignificantkids(el.children), 'pairwrap');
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
                        kept.push(txmarkednode('dt', k.attrs, [txtext(txkeynormal(txtextof(k)))], 'keystrip'));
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
            out.push(txmarkednode('dl', {}, [
                txelem('dt', {}, [txtext(label)]),
                txelem('dd', {}, [txentry(text.slice(at, end + 1))])
            ], 'payloadline'));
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
                role: (txattrs(kid)['class'] || ''),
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

function stageruntype(stage) {
  if (!stage) return 'sync';
  if (stage.run === 'async' || stage.async === true) return 'async';
  if (stage.control && stage.control.run === 'async') return 'async';
  return 'sync';
}

var MONITOREDREGISTRY = {};

function registermonitoredvariable(pipelinename, variable) {
  if (!MONITOREDREGISTRY[pipelinename]) MONITOREDREGISTRY[pipelinename] = {};
  MONITOREDREGISTRY[pipelinename][variable] = true;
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
      INTERVAL: (typeof CONTROL.interval === 'number' && CONTROL.interval > 0) ? CONTROL.interval : null,
      TIMEOUT: null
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

  var MESSAGE = (TRIGGER.KIND === 'variable') ? 'WATCHVARIABLE' : 'REGISTEREVENTLISTENER';
  if (TRIGGER.KIND === 'variable') {
    registermonitoredvariable(String(pipelinename), String(TRIGGER.VARIABLE));
    if (typeof SENDINSTRUCTION === 'function') {
      var SLOTFN = (function (PNAME, VNAME) {
        return function (WORLD) {
          var EXIST = (WORLD && WORLD.WATCH && WORLD.WATCH[PNAME]) ? WORLD.WATCH[PNAME][VNAME] : undefined;
          if (EXIST !== undefined) return WORLD;
          return (typeof SETINPATH === 'function') ? SETINPATH(WORLD, 'WATCH.' + PNAME + '.' + VNAME, false) : WORLD;
        };
      })(String(pipelinename), String(TRIGGER.VARIABLE));
      SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATEFN', { FN: SLOTFN }, GENERATETAG(), 'BLOCKCOMPILER');
    }
    payload.VARIABLE = TRIGGER.VARIABLE;
    payload.INTERVAL = TRIGGER.INTERVAL;
    payload.TIMEOUT = TRIGGER.TIMEOUT;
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
      if (err && typeof err === 'object') {
        if (typeof err.diagnostic !== 'object' || err.diagnostic === null) err.diagnostic = {};
        err.diagnostic.PIPELINE = pipelinename;
        err.diagnostic.STAGEPATH = stagepath.join('/');
        err.diagnostic.ELEMENTID = elementdef.id;
        if (Array.isArray(err.diagnostic.CHAIN)) {
          err.diagnostic.CHAIN.push({ PHASE: 'execute', PIPELINE: pipelinename, STAGEPATH: stagepath.join('/'), BLOCKID: elementdef.id, MESSAGE: String(err.message || err) });
        }
      }
      logerror(blockcompilerstate, '[BLOCKCOMPILER]', 'Element failed:', pipelinename, stagepath.join('/'), elementdef.id, err);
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
    var KEY = outputkeys[0];
    var wrapped = {};
    if (response !== null && typeof response === 'object' && !Array.isArray(response) &&
        Object.prototype.hasOwnProperty.call(response, KEY)) {
      wrapped[KEY] = response[KEY];
      return wrapped;
    }
    wrapped[KEY] = response;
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
          if (refusals === null && result && result.DATA && typeof result.DATA === 'object' && result.DATA.DATA && typeof result.DATA.DATA === 'object' && result.DATA.DATA.error && typeof result.DATA.DATA.error === 'object') {
            refusals = result.DATA.DATA.error;
          }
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

function WRITEROBJECTNAME(MERGED, SIG, BLOCKID) {
  var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
  var NAME = (typeof MERGED.objectname === 'string' && MERGED.objectname.length > 0)
    ? MERGED.objectname
    : ((typeof PROPS.objectname === 'string' && PROPS.objectname.length > 0) ? PROPS.objectname : 'writerobject');
  if (!Object.prototype.hasOwnProperty.call(SIG.outputs || {}, NAME)) {
    throw new Error('[WRITER] Block "' + String(BLOCKID) + '" must declare ' + NAME
      + ' as an output: a detached writer publishes the object it produced');
  }
  return NAME;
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
      var DETACHED = merged.detached === true;
      return Promise.resolve(fn(inputs, deps, properties)).then(function(result) {
        if (!result || typeof result !== 'object' || result.html === undefined || result.id === undefined) {
          throw new Error('[WRITER] Block "' + id + '" returned invalid result');
        }
        /* A detached writer states which object it makes, never where it goes. The actor builds the DOM so
           renderers still run, stamps the id into it, and returns the object under the same output names an
           element block publishes. A container attaches it later, so nothing here resolves a target, reads
           targetlabel or reaches for approot. */
        if (DETACHED) {
          var DNAME = WRITEROBJECTNAME(merged, sig, id);
          return sendandawait('RENDERACTOR', 'WRITERDETACH', {
            ID: String(result.id),
            MARKUP: String(result.html),
            SENTINEL: '<span style="display:none" aria-hidden="true">'
              + escapehtml('writerproof:' + String(id)) + '</span>'
          }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT').then(function (BUILT) {
            if (!BUILT || typeof BUILT !== 'object' || BUILT.ERROR !== undefined) {
              var DERR = new Error('[WRITER] detached write failed for "' + String(result.id) + '": '
                + String((BUILT && BUILT.ERROR) || 'no object returned'));
              DERR.diagnostic = { KIND: 'writer-detached-failed', BLOCKID: id, RESPONSE: BUILT };
              throw DERR;
            }
            var CARRIER = {};
            CARRIER[DNAME] = { id: String(BUILT.ID), element: BUILT.REF, kind: 'writer' };
            CARRIER[DNAME + 'id'] = String(BUILT.ID);
            return CARRIER;
          });
        }
        var target = result.id || merged.targetlabel || env.approot;
        if (!target) throw new Error('[WRITER] missing targetlabel/approot');

        var SENTINELTEXT = 'writerproof:' + String(id);
        var sentinelMarkup = '<span style="display:none" aria-hidden="true">' + escapehtml(SENTINELTEXT) + '</span>';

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
            var sentinelFound = targetNode && String(targetNode.textContent || '').indexOf(SENTINELTEXT) !== -1;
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

      var resolvedid = props.id;
      if (typeof resolvedid === 'string' && (containspathaccessorchars(resolvedid) || (sig.inputs || []).indexOf(resolvedid) !== -1 || Object.prototype.hasOwnProperty.call(env, resolvedid))) {
        var IDVALUE = compilepathaccessor(resolvedid)(env);
        if (IDVALUE && typeof IDVALUE === 'object' && typeof IDVALUE.id === 'string') resolvedid = IDVALUE.id;
        else if (typeof IDVALUE === 'string') resolvedid = IDVALUE;
      }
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
        ID: resolvedid,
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
        STACK: props.stack,
        RECT: props.rect,
        AGAINST: props.against,
        RELATION: props.relation,
        VIEWPORT: resolvedviewport,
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
var blockcompilerstate = { level: createverbosityconstants().INFO };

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
  var RAW = (MERGED.source !== undefined && MERGED.source !== null) ? MERGED.source : MERGED.sourceid;
  if (typeof RAW !== 'string') {
    if (!(RAW && typeof RAW === 'object')) throw TRIGGERFAIL('element', 'sourceid must be a non-empty string');
  } else if (RAW.length === 0) {
    throw TRIGGERFAIL('element', 'sourceid must be a non-empty string');
  }
  var EVENT = MERGED.event;
  if (typeof EVENT !== 'string' || !TRIGGERLISTCONTAINS(TRIGGERELEMENTEVENTS, EVENT)) {
    throw TRIGGERFAIL('element', 'event must be one of ' + TRIGGERELEMENTEVENTS.join(', '));
  }
  var DOMEVENT = TRIGGEREVENTALIASES[EVENT] || EVENT;
  function ELEMENTOF(VALUE) {
    if (!VALUE || typeof VALUE !== 'object') return null;
    if (typeof VALUE.getAttribute === 'function' || typeof VALUE.addEventListener === 'function') return VALUE;
    return null;
  }
  function RESOLVE(ENV) {
    var VALUE = RAW;
    if (typeof RAW === 'string' && ENV && typeof ENV === 'object') {
      var PATHLIKE = typeof containspathaccessorchars === 'function' && containspathaccessorchars(RAW);
      var HASEY = PATHLIKE || Object.prototype.hasOwnProperty.call(ENV, RAW);
      if (HASEY) {
        try {
          var RESOLVED = compilepathaccessor(RAW)(ENV);
          if (RESOLVED !== undefined && RESOLVED !== null) VALUE = RESOLVED;
        } catch (IGNORE) { }
      }
    }
    var ELEMENT = ELEMENTOF(VALUE);
    if (ELEMENT) {
      var IDS = (typeof ELEMENT.id === 'string' && ELEMENT.id.length > 0) ? ELEMENT.id : '';
      return { KIND: 'element', SOURCEID: IDS, EVENT: EVENT, DOMEVENT: DOMEVENT, ELEMENT: ELEMENT };
    }
    if (typeof VALUE === 'object' && VALUE && typeof VALUE.id === 'string' && VALUE.id.length > 0) {
      return { KIND: 'element', SOURCEID: VALUE.id, EVENT: EVENT, DOMEVENT: DOMEVENT };
    }
    if (typeof VALUE === 'string' && VALUE.length > 0) {
      return { KIND: 'element', SOURCEID: VALUE, EVENT: EVENT, DOMEVENT: DOMEVENT };
    }
    return null;
  }
  return function(env) {
    var SPEC = RESOLVE(env || {});
    if (!SPEC) SPEC = { KIND: 'element', SOURCEID: typeof RAW === 'string' ? RAW : '', EVENT: EVENT, DOMEVENT: DOMEVENT };
    return { TRIGGER: SPEC };
  };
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

function TRIGGERVALUECOMPILER(MERGED, ID, SIG, INHERITED) {
  var VARIABLE = MERGED.variable;
  if (typeof VARIABLE !== 'string' || VARIABLE.length === 0) {
    throw TRIGGERFAIL('value', 'variable must be a non-empty string');
  }
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(VARIABLE)) {
    throw TRIGGERFAIL('value', 'variable must be a plain identifier naming a watched boolean, got: ' + VARIABLE);
  }
  if (MERGED.condition !== undefined && MERGED.condition !== null) {
    throw TRIGGERFAIL('value', 'a value trigger tests only the watched boolean; compute expressions in fn blocks that output it under the variable name');
  }
  if (typeof MERGED.interval !== 'number' || !isFinite(MERGED.interval) || MERGED.interval <= 0) {
    throw TRIGGERFAIL('value', 'interval is required and must be a finite number > 0');
  }
  if (MERGED.timeout !== undefined && (typeof MERGED.timeout !== 'number' || !isFinite(MERGED.timeout) || MERGED.timeout <= 0)) {
    throw TRIGGERFAIL('value', 'timeout must be a finite number > 0');
  }
  var SPEC = Object.freeze({
    KIND: 'variable', VARIABLE: VARIABLE,
    INTERVAL: MERGED.interval,
    TIMEOUT: (MERGED.timeout === undefined) ? null : MERGED.timeout
  });
  return function(env) { return { TRIGGER: SPEC }; };
}
TRIGGERVALUECOMPILER.sync = true;

objectblock('triggerelement', ['sourceid','event','source'], { sourceid: 'string', event: 'string', source: 'any' }, TRIGGERELEMENTCOMPILER);
objectblock('triggerwindow', ['event'], { event: 'string' }, TRIGGERWINDOWCOMPILER);
objectblock('triggerlocation', [], {}, TRIGGERLOCATIONCOMPILER);
objectblock('triggerviewport', ['minwidthdelta','minheightdelta'], { minwidthdelta: 'number', minheightdelta: 'number' }, TRIGGERVIEWPORTCOMPILER);
objectblock('triggertime', ['delay','repeat'], { delay: 'number', repeat: 'boolean' }, TRIGGERTIMECOMPILER);
objectblock('triggervalue', ['variable','interval','timeout'], { variable: 'string', interval: 'number', timeout: 'number' }, TRIGGERVALUECOMPILER);

function PATHLIKE(VALUE) {
  var ALLOWED = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-[]'\"";
  return VALUE.length > 0 && VALUE.split('').every(function (CH) { return ALLOWED.indexOf(CH) !== -1; });
}

function OPTIONVALUE(VALUE, ENV, SIG) {
  if (typeof VALUE !== 'string' || VALUE.length === 0) return VALUE;
  var INPUTS = (SIG && SIG.inputs) ? SIG.inputs : [];
  var ISPATH = (typeof containspathaccessorchars === 'function') && containspathaccessorchars(VALUE)
    && PATHLIKE(VALUE);
  if (ISPATH || INPUTS.indexOf(VALUE) !== -1) {
    var RESOLVED = compilepathaccessor(VALUE)(ENV);
    if (RESOLVED !== undefined) return RESOLVED;
    return VALUE;
  }
  return VALUE;
}

function RESOLVEDPROPS(PROPS, ENV, SIG) {
  var OUT = {};
  Object.keys(PROPS || {}).forEach(function (KEY) {
    OUT[KEY] = OPTIONVALUE(PROPS[KEY], ENV, SIG);
  });
  return OUT;
}

function OPTIONINTO(SOURCE, PROPNAME, PAYLOADNAME, PAYLOAD) {
  if (SOURCE[PROPNAME] === undefined) return;
  PAYLOAD[PAYLOADNAME] = SOURCE[PROPNAME];
}

function OBJPAYLOAD(ID, PROPS, SIG, ENV) {
  var RESOLVED = RESOLVEDPROPS(PROPS, ENV, SIG);
  var PAYLOAD = { ID: ID };
  OPTIONINTO(RESOLVED, 'spec', 'SPEC', PAYLOAD);
  OPTIONINTO(RESOLVED, 'rect', 'RECT', PAYLOAD);
  OPTIONINTO(RESOLVED, 'against', 'AGAINST', PAYLOAD);
  OPTIONINTO(RESOLVED, 'relation', 'RELATION', PAYLOAD);
  OPTIONINTO(RESOLVED, 'stack', 'STACK', PAYLOAD);
  OPTIONINTO(RESOLVED, 'viewport', 'VIEWPORT', PAYLOAD);
  OPTIONINTO(RESOLVED, 'transformers', 'TRANSFORMERS', PAYLOAD);
  OPTIONINTO(RESOLVED, 'panel', 'PANELID', PAYLOAD);
  OPTIONINTO(RESOLVED, 'sibling', 'SIBLINGID', PAYLOAD);
  OPTIONINTO(RESOLVED, 'expectfollowing', 'EXPECTFOLLOWING', PAYLOAD);
  OPTIONINTO(RESOLVED, 'open', 'OPEN', PAYLOAD);
  OPTIONINTO(RESOLVED, 'closeon', 'CLOSEON', PAYLOAD);
  OPTIONINTO(RESOLVED, 'focus', 'FOCUS', PAYLOAD);
  OPTIONINTO(RESOLVED, 'inert', 'INERT', PAYLOAD);
  OPTIONINTO(RESOLVED, 'backdrop', 'BACKDROP', PAYLOAD);
  OPTIONINTO(RESOLVED, 'dimension', 'DIMENSION', PAYLOAD);
  OPTIONINTO(RESOLVED, 'bg', 'BG', PAYLOAD);
  OPTIONINTO(RESOLVED, 'BG', 'BG', PAYLOAD);
  OPTIONINTO(RESOLVED, 'background', 'BACKGROUND', PAYLOAD);
  OPTIONINTO(RESOLVED, 'parent', 'PARENT', PAYLOAD);
  OPTIONINTO(RESOLVED, 'paneid', 'PANEID', PAYLOAD);
  OPTIONINTO(RESOLVED, 'reserve', 'RESERVE', PAYLOAD);
  return PAYLOAD;
}

function OBJSEND(TYPE, ARG, PROPS, SIG, ENV) {
  var PAYLOAD = ARG;
  if (typeof ARG === 'string') {
    PAYLOAD = OBJPAYLOAD(ARG, PROPS || {}, SIG, ENV || {});
  }
  if (!ACTORTYPEBOUND('RENDERACTOR', TYPE) && !(typeof ACTORFORTYPE === 'function' && ACTORFORTYPE(TYPE) !== null)) {
    var UNKNOWN = new Error('[OBJECT] message type not registered: ' + TYPE);
    UNKNOWN.diagnostic = { KIND: 'object-message', TYPE: TYPE };
    throw UNKNOWN;
  }
  var ACTOR = (typeof ACTORFORTYPE === 'function' && ACTORFORTYPE(TYPE)) || 'RENDERACTOR';
  return sendandawait(ACTOR, TYPE, PAYLOAD,
    mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
    .then(function (RESPONSE) {
      if (RESPONSE && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined) {
        var FAILED = new Error('[OBJECT] ' + TYPE + ' failed for "' + String(PAYLOAD.ID) + '": ' + String(RESPONSE.ERROR));
        FAILED.diagnostic = { KIND: 'object-renderactor-failed', TYPE: TYPE, ID: PAYLOAD.ID, RESPONSE: RESPONSE };
        throw FAILED;
      }
      return RESPONSE;
    });
}

function OBJLAYOUTOF(RESPONSE) {
  if (RESPONSE.REPORT !== null && RESPONSE.REPORT !== undefined) return RESPONSE.REPORT;
  return { TOKEN: (RESPONSE.TOKEN !== undefined) ? RESPONSE.TOKEN : null };
}

function OBJNAME(PROPS, SIG, ID, ENV) {
  var NAME = PROPS ? PROPS.objectname : null;
  if (typeof NAME !== 'string' || NAME.length === 0) {
    var MISSING = new Error('[PANEL] block "' + String(ID) + '" must declare objectname as a non-empty string');
    MISSING.diagnostic = { KIND: 'panel-objectname', BLOCKID: ID };
    throw MISSING;
  }
  var DECLARED = (SIG && SIG.outputs) ? Object.prototype.hasOwnProperty.call(SIG.outputs, NAME) : false;
  if (DECLARED === false) {
    var GIVENKEYS = (SIG && SIG.outputs) ? Object.keys(SIG.outputs).sort().join(', ') : '(none)';
    var UNDECLARED = new Error('[PANEL] block "' + String(ID) + '" declares objectname "' + NAME + '" but its outputs do not carry it: objectname must be one of the block outputs so the bound object lands in the pipeline env — found outputs: ' + GIVENKEYS);
    UNDECLARED.diagnostic = { KIND: 'panel-objectname-outputs', BLOCKID: ID, NAME: NAME, FOUND: GIVENKEYS };
    throw UNDECLARED;
  }
  if (ENV && ENV[NAME] !== undefined) {
    var TAKEN = new Error('[PANEL] objectname "' + NAME + '" already bound in this pipeline: one block binds an object for the program lifetime; refresh it with ledger-driven blocks (writers, styles, sheets) instead of a second binding');
    TAKEN.diagnostic = { KIND: 'panel-objectname-bound', BLOCKID: ID, NAME: NAME };
    throw TAKEN;
  }
  return NAME;
}

function OBJSENDER(ID, KIND) {
  return function (BODY) {
    var ACTION = (BODY && BODY.ACTION) ? BODY.ACTION : 'REFLECT';
    var MESSAGE = 'PANELEDIT';
    if (ACTION === 'MEASURE' || ACTION === 'GETLAYOUT') MESSAGE = 'PANELMEASURE';
    var PAYLOAD = { ID: ID, KIND: KIND, ACTION: ACTION };
    Object.keys(BODY || {}).forEach(function (KEY) {
      if (KEY === 'ACTION' || KEY === 'ID' || KEY === 'KIND') return;
      PAYLOAD[KEY] = BODY[KEY];
    });
    return OBJSEND(MESSAGE, PAYLOAD);
  };
}

function OBJSEED(REPLY) {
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

function OBJHANDLE(KIND, ID, REPLY, NAME) {
  var OBJECT = REFLECTIVEOBJECT(KIND, ID, OBJSENDER(ID, KIND), OBJSEED(REPLY));
  if (KIND === 'modalform' && REPLY && typeof REPLY === 'object') {
    OBJECT.parts = REPLY.PARTS || OBJECT.parts;
    OBJECT.fieldids = Array.isArray(REPLY.FIELDIDS) ? REPLY.FIELDIDS.slice() : [];
    OBJECT.elementids = Array.isArray(REPLY.ELEMENTIDS) ? REPLY.ELEMENTIDS.slice() : [];
    OBJECT.elements = REPLY.ELEMENTS || {};
    OBJECT.fields = REPLY.FIELDS || {};
    OBJECT.labels = REPLY.LABELS || {};
    OBJECT.rows = REPLY.ROWS || {};
    OBJECT.formelement = REPLY.FORMELEMENT || null;
    OBJECT.hostelement = REPLY.HOSTELEMENT || null;
    OBJECT.backdropelement = REPLY.BACKDROPELEMENT || null;
    OBJECT.closeelement = REPLY.CLOSEELEMENT || null;
    OBJECT.statuselement = REPLY.STATUSELEMENT || null;
    OBJECT.formid = REPLY.FORMID || null;
    OBJECT.titleid = (REPLY.OBJECT && typeof REPLY.OBJECT.titleid === 'string')
      ? REPLY.OBJECT.titleid : null;
  }
  return OBJECT;
}

function OBJOUT(KIND, ID, OBJECT, NAME, REPLY) {
  var OUT = {};
  var R = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  OUT[NAME] = OBJECT;
  OUT[KIND + 'id'] = ID;
  OUT[KIND + 'element'] = (typeof R.PANEID === 'string') ? R.PANEID : ((R.PARTS && typeof R.PARTS.panel === 'string') ? R.PARTS.panel : ((typeof R.PANELID === 'string') ? R.PANELID : ((R.PARTS && typeof R.PARTS.host === 'string') ? R.PARTS.host : null)));
  OUT[KIND + 'object'] = OBJECT;
  OUT[KIND + 'layout'] = OBJECT.layout !== null ? OBJECT.layout : OBJLAYOUTOF(R);
  if (KIND === 'pane') {
    OUT.panelid = OBJECT.parts.panel;
    OUT.panelayout = OUT[KIND + 'layout'];
    OUT.panecontext = OBJECT.context;
    OUT.panecontent = OBJECT.content;
    OUT[NAME + 'element'] = OUT[KIND + 'element'];
  }
  if (KIND === 'modalpanel' || KIND === 'modalform') OUT.modalparts = OBJECT.parts;
  if (KIND === 'modalform') {
    OUT.modalformformid = typeof R.FORMID === 'string' ? R.FORMID : null;
    OUT.modalformtitleid = typeof R.OBJECT === 'object' && R.OBJECT && typeof R.OBJECT.titleid === 'string' ? R.OBJECT.titleid : null;
    OUT.modalformelementids = Array.isArray(R.ELEMENTIDS) ? R.ELEMENTIDS.slice() : [];
    OUT.modalformelements = Array.isArray(R.ELEMENTLIST) ? R.ELEMENTLIST.slice() : [];
    OUT.modalformfields = R.FIELDS || {};
    OUT.modalformlabels = R.LABELS || {};
    OUT.modalformrows = R.ROWS || {};
    OUT.modalformall = R.ELEMENTS || {};
    OUT.modalformformelement = R.FORMELEMENT || null;
    OUT.modalformhostelement = R.HOSTELEMENT || null;
    OUT.modalformbackdropelement = R.BACKDROPELEMENT || null;
    OUT.modalformcloseelement = R.CLOSEELEMENT || null;
    OUT.modalformstatuselement = R.STATUSELEMENT || null;
    if (typeof NAME === 'string' && NAME.length > 0) {
      OUT[NAME + 'id'] = ID;
      OUT[NAME + 'formid'] = OUT.modalformformid;
      OUT[NAME + 'titleid'] = OUT.modalformtitleid;
      OUT[NAME + 'elementids'] = OUT.modalformelementids;
      OUT[NAME + 'elements'] = OUT.modalformelements;
      OUT[NAME + 'fields'] = OUT.modalformfields;
      OUT[NAME + 'labels'] = OUT.modalformlabels;
      OUT[NAME + 'rows'] = OUT.modalformrows;
      OUT[NAME + 'all'] = OUT.modalformall;
      OUT[NAME + 'formelement'] = OUT.modalformformelement;
      OUT[NAME + 'hostelement'] = OUT.modalformhostelement;
      OUT[NAME + 'backdropelement'] = OUT.modalformbackdropelement;
      OUT[NAME + 'closeelement'] = OUT.modalformcloseelement;
      OUT[NAME + 'statuselement'] = OUT.modalformstatuselement;
    }
  }
  return OUT;
}

function OBJLIVE(OUT, KIND, ELEMENTID, NAME) {
  if (typeof ELEMENTID !== 'string' || ELEMENTID.length === 0) {
    OUT[KIND + 'dom'] = null;
    if (typeof NAME === 'string' && NAME.length > 0) OUT[NAME + 'dom'] = null;
    return Promise.resolve(OUT);
  }
  return sendandawait('RENDERACTOR', 'GETELEMENT', { ID: ELEMENTID }, mailboxresolve('mailboxwaittimeout'), 'DOMRESULT')
    .then(function (DOM) {
      var LIVE = (DOM && typeof DOM === 'object' && DOM.ERROR === undefined) ? DOM : null;
      OUT[KIND + 'dom'] = LIVE;
      if (typeof NAME === 'string' && NAME.length > 0) OUT[NAME + 'dom'] = LIVE;
      return OUT;
    })
    .catch(function () {
      OUT[KIND + 'dom'] = null;
      if (typeof NAME === 'string' && NAME.length > 0) OUT[NAME + 'dom'] = null;
      return OUT;
    });
}

function OBJBIND(KIND, TYPE, MERGED, ID, SIG) {
  var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
  return function (env) {
    var NAME = OBJNAME(PROPS, SIG, ID, env);
    var PAYLOAD = OBJPAYLOAD(ID, PROPS, SIG, env);
    return OBJSEND(TYPE, PAYLOAD).then(function (REPLY) {
      var OBJECT = OBJHANDLE(KIND, ID, REPLY, NAME);
      if (typeof OBJECT.settleNow !== 'function') {
        var UNSETTLED = OBJOUT(KIND, ID, OBJECT, NAME, REPLY);
        UNSETTLED[KIND + 'settle'] = null;
        return OBJLIVE(UNSETTLED, KIND, UNSETTLED[KIND + 'element'], NAME).then(function (FINAL) {
          return wrapblockresult(FINAL, SIG);
        });
      }
      return OBJECT.settleNow().then(function (SETTLE) {
        var OUT = OBJOUT(KIND, ID, OBJECT, NAME, REPLY);
        OUT[KIND + 'settle'] = SETTLE;
        if (OBJECT.layout !== null) OUT[KIND + 'layout'] = OBJECT.layout;
        return OBJLIVE(OUT, KIND, OUT[KIND + 'element'], NAME).then(function (FINAL) {
          return wrapblockresult(FINAL, SIG);
        });
      });
    });
  };
}

function OBJCOMPILER(TYPE, KIND) {
  return function (merged, id, sig, inheritedproperties) {
    var raw = OBJBIND(KIND, TYPE, merged, id, sig);
    raw.kind = KIND;
    return raw;
  };
}

var compilepanelblock = OBJCOMPILER('PANELBUILD', 'panel');
var compilepaneblock = OBJCOMPILER('PANEBUILD', 'pane');
var compilemodalpanelblock = OBJCOMPILER('MODALPANEL', 'modalpanel');
var compilemodalformblock = OBJCOMPILER('MODALFORM', 'modalform');

objectblock('panel', ['command'], { command: 'object' }, compilepanelblock);
objectblock('pane', ['command'], { command: 'object' }, compilepaneblock);
objectblock('modalpanel', ['command'], { command: 'object' }, compilemodalpanelblock);
objectblock('modalform', ['command'], { command: 'object' }, compilemodalformblock);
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
  return OPTIONVALUE(VALUE, ENV, SIG);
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

objectblock('modalanimation', [], {}, compilemodalanimationblock);
objectblock('paneanimation', [], {}, compilepaneanimationblock);
objectblock('animationupdate', [], {}, compileanimationupdateblock);
var LEGIBILITYMAXPASSES = 8;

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
    var V = OPTIONVALUE(PROPS[CFG.key], ENV, SIG);
    if (CFG.keykind === 'array') {
      if (!Array.isArray(V)) return { FORM: CFG.form, SUBJECT: null, ERROR: CFG.key + ' must resolve to an array' };
      return { FORM: CFG.form, SUBJECT: V, ERROR: null };
    }
    if (V === null || typeof V !== 'object' || Array.isArray(V)) {
      return { FORM: CFG.form, SUBJECT: null, ERROR: CFG.key + ' must resolve to an object' };
    }
    return { FORM: CFG.form, SUBJECT: V, ERROR: null };
  }
  var IDV = OPTIONVALUE(PROPS.id, ENV, SIG);
  if (IDV && typeof IDV === 'object' && typeof IDV.id === 'string') IDV = IDV.id;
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

objectblock('legibilityaudit', ['id','value','fn','correct','options'], { id: 'string', fn: 'function', options: 'object' }, compilelegibilityauditblock);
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
    var rules = OPTIONVALUE(PROPS.rules === undefined ? {} : PROPS.rules, env, SIG);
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

objectblock('layoutrectify', ['rules','census','pass'], { rules: 'object', census: 'object', pass: 'number' }, compilelayoutrectifyblock);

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

      var NAMED = false;
      for (var K = 0; K < ORDER.length; K += 1) {
        if (Object.prototype.hasOwnProperty.call(ENTRY, ORDER[K])) NAMED = true;
      }
      if (NAMED) {
        Object.keys(ENTRY).forEach(function (KEY) { OUT[KEY] = ENTRY[KEY]; });
      } else if (I < ORDER.length) {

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

var OPTIMIZERGOALTYPES = { dom: 'any', env: 'object', goals: 'array', options: 'object', mode: 'string' };
var OPTIMIZERSINGLETYPES = { dom: 'any', options: 'object', mode: 'string' };

function optimizerblock(TYPE, ORDER, TYPES, DEFAULTGOALS) {
  return bothblock(TYPE, ORDER, TYPES, OPTIMIZEBLOCKCOMPILER(TYPE, DEFAULTGOALS));
}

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
      if (Array.isArray(DOM)) {
        if (MODE === 'async') {
          DOM.forEach(function (ONE) { if (ONE !== null && ONE !== undefined) RUNGOALS(GOALS, ONE, PARAMS, env, 'async'); });
          return Promise.resolve({ scheduled: true, goals: GOALS, results: [], count: 0 });
        }
        var ALL = [];
        return DOM.reduce(function (CHAIN, ONE) {
          return CHAIN.then(function () {
            if (ONE === null || ONE === undefined) return;
            return RUNGOALS(GOALS, ONE, PARAMS, env, 'sync').then(function (R) {
              if (R && Array.isArray(R.results)) R.results.forEach(function (ROW) { ALL.push(ROW); });
            });
          });
        }, Promise.resolve()).then(function () {
          return { scheduled: false, goals: GOALS, results: ALL, count: ALL.length };
        });
      }
      return RUNGOALS(GOALS, DOM, PARAMS, env, MODE);
    };
  };
}

var compileStyleOptimizeBlock = OPTIMIZEBLOCKCOMPILER('styleoptimize', STYLEOPTIMIZEGOALS);
var compileLayoutOptimizeBlock = OPTIMIZEBLOCKCOMPILER('layoutoptimize', LAYOUTOPTIMIZEGOALS);
var compileOptimizeContrastBlock = OPTIMIZEBLOCKCOMPILER('optimizecontrast', ['optimizecontrast']);
var compileOptimizeHarmonyBlock = OPTIMIZEBLOCKCOMPILER('optimizeharmony', ['optimizeharmony']);
var compileOptimizeLayoutBlock = OPTIMIZEBLOCKCOMPILER('optimizelayout', LAYOUTOPTIMIZEGOALS);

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

bothblock('styler', ['dom','env','fn','rules','axes','goals','options','mode'], { dom: 'any', env: 'object', fn: 'function', rules: 'array', axes: 'array', goals: 'array', options: 'object', mode: 'string' }, STYLERBLOCKCOMPILER);
bothblock('layout', ['dom','env','fn','rules','goals','options','mode'], { dom: 'any', env: 'object', fn: 'function', rules: 'array', axes: 'array', goals: 'array', options: 'object', mode: 'string' }, LAYOUTBLOCKCOMPILER);
optimizerblock('styleoptimize', ['dom','env','goals','options','mode'], OPTIMIZERGOALTYPES, STYLEOPTIMIZEGOALS);
optimizerblock('layoutoptimize', ['dom','env','goals','options','mode'], OPTIMIZERGOALTYPES, LAYOUTOPTIMIZEGOALS);
optimizerblock('optimizecontrast', ['dom','options','mode'], OPTIMIZERSINGLETYPES, ['optimizecontrast']);
optimizerblock('optimizeharmony', ['dom','options','mode'], OPTIMIZERSINGLETYPES, ['optimizeharmony']);
optimizerblock('optimizelayout', ['dom','options','mode'], OPTIMIZERSINGLETYPES, LAYOUTOPTIMIZEGOALS);
bothblock('writerapply', ['html','id','env','transforms','style','layout','mode'], { html: 'any', id: 'string', env: 'object', transforms: 'object', style: 'object', layout: 'object', mode: 'string' }, WRITERAPPLYCOMPILER);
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

function ASCIIBIND(PLAN, OBJECTS, RELATIONS, CENSUS, DRAWN, CROPPED, STORED) {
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
      cropped: Array.isArray(CROPPED) ? CROPPED : [],
      termination: TERMINATION
    },
    asciiobjects: OBJECTS,
    asciitokens: PLAN.TOKENS,
    asciicontainers: PLAN.CONTAINERS,
    asciirelations: RELATIONS,
    asciimeasured: (CENSUS && CENSUS.MEASURED === true),
    asciistored: (STORED === undefined || STORED === null) ? null : STORED,
    asciidrawn: (DRAWN === undefined || DRAWN === null) ? null : DRAWN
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
    var design = OPTIONVALUE(PROPS.design === undefined ? '' : PROPS.design, env, SIG);
    if (typeof design !== 'string' || design.length === 0) {
      var designerror = new Error('[ASCII] design absent for block "' + ID + '"');
      designerror.diagnostic = { KIND: 'ascii-design-absent', BLOCKID: ID };
      throw designerror;
    }
    var givenbounds = OPTIONVALUE(PROPS.bounds === undefined ? null : PROPS.bounds, env, SIG);
    var givenrules = OPTIONVALUE(PROPS.cells === undefined ? null : PROPS.cells, env, SIG);
    var givenrelrules = OPTIONVALUE(PROPS.relations === undefined ? null : PROPS.relations, env, SIG);
    return ASCIICENSUSOF(subject).then(function (CENSUS) {
      var objects = ASCIIOBJECTS(CENSUS, subject);
      var ids = asciiids(objects);

      var framebounds = givenbounds;
      if (framebounds === null || framebounds === undefined) {
        var MEASURED = (CENSUS && CENSUS.CONTENT) ? CENSUS.CONTENT : null;
        var BOXW = MEASURED ? Number(MEASURED.CLIENTWIDTH || MEASURED.WIDTH || 0) : 0;
        var BOXH = MEASURED ? Number(MEASURED.CLIENTHEIGHT || MEASURED.HEIGHT || 0) : 0;
        if (BOXW > 0 && BOXH > 0) {
          framebounds = { left: 0, top: 0, right: Math.round(BOXW), bottom: Math.round(BOXH) };
        }
      }
      var plan = asciiplan(design, ids, framebounds, givenrules, (CENSUS && CENSUS.VIEWPORT) || null);

      var measured = framebounds !== null && framebounds !== undefined;
      var placed = asciiplace(objects, plan);
      var cropped = asciicropreport(placed, objects);
      var relations = relrelate(plan, givenrelrules);
      var layered = ASCIILAID(relations, ASCIILAYERS(objects));
      var statectx = OPTIONVALUE(PROPS.context === undefined ? {} : PROPS.context, env, SIG);
      var storeid = (subject.FORM === 'element') ? String(subject.SUBJECT) : ID;
      var ctxrec = (CENSUS && CENSUS.CONTEXT && CENSUS.CONTEXT[0] && CENSUS.CONTEXT[0].RECORD) ? CENSUS.CONTEXT[0].RECORD : null;
      var storeparent = (ctxrec && ctxrec.ID) ? String(ctxrec.ID) : null;
      var wantdraw = OPTIONVALUE(PROPS.draw === undefined ? false : PROPS.draw, env, SIG) === true;
      var rootid = (subject.FORM === 'element') ? String(subject.SUBJECT) : null;
      var stored = asciistore(storeid, storeparent, statectx, {
        ID: storeid,
        PARENTID: storeparent,
        CONTEXT: statectx,
        SHEET: design,
        CELLS: asciidrawcells(placed),
        FRAME: framebounds || null,
        VIEWPORT: (CENSUS && CENSUS.VIEWPORT) || null,
        CROPPED: cropped,
        DRAWN: wantdraw
      });
      return stored.then(function (SAVED) {
        if (!wantdraw) {
          return wrapblockresult(ASCIIBIND(plan, placed, layered, CENSUS, null, cropped, SAVED), SIG);
        }
        if (!measured) {
          return wrapblockresult(ASCIIBIND(plan, placed, layered, CENSUS, { COUNT: 0, ORDERS: [], SKIPPED: 'unmeasured' }, cropped, SAVED), SIG);
        }
        var orders = asciiorders(placed, plan, rootid, (CENSUS && CENSUS.VIEWPORT) || null);
        if (orders.length === 0) {
          return wrapblockresult(ASCIIBIND(plan, placed, layered, CENSUS, { COUNT: 0, ORDERS: [] }, cropped, SAVED), SIG);
        }
        return ASCIISEND('DRAW', { OBJECTS: orders, ROOT: rootid === null ? 'body' : rootid })
          .then(function (REPLY) {
            return wrapblockresult(ASCIIBIND(plan, placed, layered, CENSUS, {
              COUNT: (REPLY && typeof REPLY.COUNT === 'number') ? REPLY.COUNT : orders.length,
              ORDERS: orders
            }, cropped, SAVED), SIG);
          });
      });
    });
  };
  return innerfn;
}

objectblock('asciilayout', ['objects','id','design','bounds','cells','relations','draw','context'], { objects: 'array', id: 'string', design: 'object' }, compileasciilayoutblock);

function asciistoreload() {
  return asciistoresend('LIST', { PREFIX: ASCIISTOREPREFIX }).then(function (REPLY) {
    var keys = (REPLY && Array.isArray(REPLY.RESULT)) ? REPLY.RESULT : [];
    return Promise.all(keys.map(function (K) {
      return asciistoresend('RESTORE', { KEY: K }).then(function (R) {
        var VALUE = (R && R.RESULT !== undefined) ? R.RESULT : null;
        return (VALUE && VALUE.ID !== undefined && VALUE.ID !== null) ? VALUE : null;
      });
    })).then(function (records) {
      return records.filter(function (REC) { return REC !== null; });
    });
  });
}

function asciistreeroot(RECORDS, ROOTID) {
  var byid = {};
  RECORDS.forEach(function (REC) {
    var key = asciiname(REC.ID);
    if (!byid[key]) byid[key] = REC;
  });
  var order = Object.keys(byid);
  var i = 0;
  while (i < order.length) {
    var node = byid[order[i]];
    node.CHILDREN = [];
    i = i + 1;
  }
  var roots = [];
  i = 0;
  while (i < order.length) {
    var cand = byid[order[i]];
    var parent = cand.PARENTID ? byid[asciiname(cand.PARENTID)] : null;
    if (parent !== null && parent !== cand) parent.CHILDREN.push(cand);
    else roots.push(cand);
    i = i + 1;
  }
  var j = 0;
  while (j < roots.length) {
    if (asciiname(roots[j].ID) === String(ROOTID)) return roots[j];
    j = j + 1;
  }
  var k = 0;
  while (k < order.length) {
    if (asciiname(order[k]) === String(ROOTID)) return byid[order[k]];
    k = k + 1;
  }
  return null;
}

function relayoutplan(RECORDS, ROOTID, CENSUSOF) {
  var root = asciistreeroot(RECORDS, ROOTID);
  if (root === null) return Promise.resolve({ NODES: [], ORDERS: [], ROOT: ROOTID, MISSING: 'no-stored-layout' });
  var nodes = [];
  function visit(NODE, DEPTH) {
    nodes.push({ NODE: NODE, DEPTH: DEPTH });
    var kids = Array.isArray(NODE.CHILDREN) ? NODE.CHILDREN : [];
    var i = 0;
    while (i < kids.length) { visit(kids[i], DEPTH + 1); i = i + 1; }
    return null;
  }
  visit(root, 0);
  function step(i, acc) {
    if (i >= nodes.length) {
      var kept = acc.reduce(function (SUM, E) { return SUM + (E.CANDIDATE === 'sheet' ? 2 : (E.CANDIDATE === 'scaled' ? 1 : 0)); }, 0);
      return { NODES: acc, ORDERS: acc.reduce(function (OUT, E) { return OUT.concat(E.ORDERS); }, []), ROOT: ROOTID, RESPECTED: kept };
    }
    var entry = nodes[i];
    return CENSUSOF(entry.NODE.ID).then(function (BOX) {
      var FRAME = (BOX && BOX.WIDTH > 0 && BOX.HEIGHT > 0)
        ? { left: 0, top: 0, right: Math.round(BOX.WIDTH), bottom: Math.round(BOX.HEIGHT) }
        : (entry.NODE.FRAME || null);
      var orders = [];
      var candidate = 'skipped';
      if (FRAME !== null && typeof entry.NODE.SHEET === 'string' && entry.NODE.SHEET.length > 0) {
        try {
          var plan = asciiplan(entry.NODE.SHEET, (entry.NODE.CELLS || []).map(function (c) { return c.ID; }), FRAME, { rectify: 'container' }, BOX && BOX.VIEWPORT ? BOX.VIEWPORT : null);
          orders = asciiorders(asciiplace((entry.NODE.CELLS || []).map(function (c) { return { ID: c.ID, Z: c.Z }; }), plan), plan, entry.NODE.ID, null);
          candidate = plan.TOKENS.length >= (entry.NODE.CELLS || []).length ? 'sheet' : 'scaled';
        } catch (E) {
          var oldcells = entry.NODE.CELLS || [];
          if (entry.NODE.FRAME && entry.NODE.FRAME.right > 0) {
            var SX = (FRAME.right - FRAME.left) / (entry.NODE.FRAME.right - entry.NODE.FRAME.left);
            var SY = (FRAME.bottom - FRAME.top) / (entry.NODE.FRAME.bottom - entry.NODE.FRAME.top);
            orders = oldcells.map(function (c) {
              return { ID: c.ID, PARENT: entry.NODE.ID, X: Math.round(FRAME.left + (c.X - entry.NODE.FRAME.left) * SX),
                Y: Math.round(FRAME.top + (c.Y - entry.NODE.FRAME.top) * SY),
                WIDTH: Math.round(c.WIDTH * SX), HEIGHT: Math.round(c.HEIGHT * SY), Z: c.Z || 0 };
            });
            candidate = 'scaled';
          }
        }
      }
      return step(i + 1, acc.concat([{ ID: entry.NODE.ID, DEPTH: entry.NODE.DEPTH, CANDIDATE: candidate, FRAME: FRAME, ORDERS: orders }]));
    });
  }
  return step(0, []);
}

function relayoutchoice(RECORD, MEASURED, FITTED, CROPSFIT, CROPSOWN) {
  var T = ltableau('relayout:' + asciiname(RECORD.ID));
  T = ltobject(T, asciiname(RECORD.ID), {
    measured: { WIDTH: MEASURED.BOX ? MEASURED.BOX.WIDTH : 0, HEIGHT: MEASURED.BOX ? MEASURED.BOX.HEIGHT : 0 },
    cropsfit: CROPSFIT,
    cropsown: CROPSOWN
  });
  ['fitted', 'own'].forEach(function (MODE) {
    T = ltcandidate(T, asciiname(RECORD.ID), MODE, {
      honoursparent: MODE === 'fitted' ? 1 : 0,
      honoursself: 1,
      nocrop: MODE === 'fitted' ? (CROPSFIT === 0 ? 1 : 0) : (CROPSOWN === 0 ? 1 : 0)
    });
  });
  T = ltall(T, asciiname(RECORD.ID), function (CANDIDATE, SUBJECT) {
    if (CANDIDATE.NAME !== 'fitted') return true;
    return SUBJECT.measured.WIDTH > 0 && SUBJECT.measured.HEIGHT > 0;
  });
  T = ltprefer(T, asciiname(RECORD.ID), 'honours-parent', 4, function (CANDIDATE) { return CANDIDATE.NAME === 'fitted' ? 1 : 0; });
  T = ltprefer(T, asciiname(RECORD.ID), 'honours-self', 2, function () { return 1; });
  T = ltprefer(T, asciiname(RECORD.ID), 'nocrop', 3, function (CANDIDATE, SUBJECT) {
    var crops = CANDIDATE.NAME === 'fitted' ? SUBJECT.cropsfit : SUBJECT.cropsown;
    return crops === 0 ? 1 : 0;
  });
  var SOLVED = ltsolve(T);
  return SOLVED.picks[asciiname(RECORD.ID)] || 'own';
}

function relayoutreconcile(RECORD, ASSIGNED, CENSUSOF, DEPTH, OUT, STATS) {
  var assignedbox = (ASSIGNED && ASSIGNED.WIDTH > 0 && ASSIGNED.HEIGHT > 0) ? ASSIGNED : null;
  return relayoutentryat(RECORD, assignedbox, CENSUSOF).then(function (ENTRY) {
    ENTRY.DEPTH = DEPTH;
    var chosen = { ENTRY: ENTRY, ORDERS: ENTRY.ORDERS, MODE: assignedbox === null ? 'measured' : 'fitted' };
    if (assignedbox !== null) {
      var ownentry = relayoutentry(RECORD, ENTRY.BOX);
      var fitcrop = asciicropreport(ownentry.PLACED, (RECORD.CELLS || []).map(function (C) {
        return { ID: asciiname(C.ID), SCROLLHEIGHT: C.HEIGHT, HEIGHT: C.HEIGHT };
      }));
      var fittedcrop = asciicropreport(ENTRY.PLACED, (RECORD.CELLS || []).map(function (C) {
        return { ID: asciiname(C.ID), SCROLLHEIGHT: C.HEIGHT, HEIGHT: C.HEIGHT };
      }));
      STATS.LAYOUTS = STATS.LAYOUTS + 1;
      var decision = relayoutchoice(RECORD, ENTRY, ownentry, fittedcrop.length, fitcrop.length);
      if (decision === 'own') {
        chosen = { ENTRY: ownentry, ORDERS: ownentry.ORDERS, MODE: 'own' };
        STATS.OVERRULED = STATS.OVERRULED + 1;
      } else {
        chosen = { ENTRY: ENTRY, ORDERS: ENTRY.ORDERS, MODE: 'fitted' };
        STATS.HONOURED = STATS.HONOURED + 1;
      }
      STATS.CROPS = STATS.CROPS + (chosen.MODE === 'own' ? fitcrop.length : fittedcrop.length);
    } else {
      STATS.LAYOUTS = STATS.LAYOUTS + 1;
      STATS.CROPS = STATS.CROPS + asciicropreport(ENTRY.PLACED, (RECORD.CELLS || []).map(function (C) {
        return { ID: asciiname(C.ID), SCROLLHEIGHT: C.HEIGHT, HEIGHT: C.HEIGHT };
      })).length;
    }
    OUT.push(chosen);
    var slots = {};
    (chosen.ORDERS || []).forEach(function (ORDER) {
      slots[asciiname(ORDER.ID)] = { WIDTH: ORDER.WIDTH, HEIGHT: ORDER.HEIGHT, X: ORDER.X, Y: ORDER.Y };
    });
    var kids = Array.isArray(RECORD.CHILDREN) ? RECORD.CHILDREN : [];
    var i = 0;
    function walk(ACC) {
      if (i >= kids.length) return Promise.resolve(ACC);
      var kid = kids[i];
      i = i + 1;
      return relayoutreconcile(kid, slots[asciiname(kid.ID)] || null, CENSUSOF, DEPTH + 1, ACC, STATS).then(function () {
        return walk(ACC);
      });
    }
    return walk(OUT).then(function () { return OUT; });
  });
}

function relayoutstream(RECORDS, ROOTID, CENSUSOF) {
  var root = asciistreeroot(RECORDS, ROOTID);
  if (root === null) {
    return Promise.resolve({ NODES: [], ORDERS: [], ROOT: ROOTID, STATS: { layouts: 0, honoured: 0, overruled: 0, crops: 0 }, MISSING: 'no-stored-layout' });
  }
  var OUT = [];
  var STATS = { layouts: 0, honoured: 0, overruled: 0, crops: 0 };
  return relayoutreconcile(root, null, CENSUSOF, 0, OUT, STATS).then(function (NODES) {
    var stream = [];
    NODES.forEach(function (CHOSEN) {
      (CHOSEN.ORDERS || []).forEach(function (ORDER) { stream.push(ORDER); });
    });
    return {
      NODES: NODES.map(function (CHOSEN) {
        return { ID: asciiname(CHOSEN.ENTRY.RECORD.ID), DEPTH: CHOSEN.ENTRY.DEPTH, MODE: CHOSEN.MODE, CELLS: (CHOSEN.ORDERS || []).length };
      }),
      ORDERS: stream,
      ROOT: ROOTID,
      STATS: STATS
    };
  });
}

function compilerelayoutblock(MERGED, ID, SIG, INHERITEDPROPERTIES) {
  if (INHERITEDPROPERTIES === undefined) INHERITEDPROPERTIES = {};
  var PROPS = (MERGED && MERGED.command && MERGED.command.properties) ? MERGED.command.properties : {};
  var innerfn = function (env) {
    var target = OPTIONVALUE(PROPS.id === undefined ? 'approot' : PROPS.id, env, SIG);
    var rootid = (target && typeof target === 'object' && target.id) ? String(target.id) : String(target || 'approot');
    var censusof = function (OID) {
      return ASCIICENSUSOF({ FORM: 'element', SUBJECT: OID, ERROR: null }).then(function (CENSUS) {
        var rec = (CENSUS && CENSUS.CONTENT) ? CENSUS.CONTENT : null;
        return rec ? { WIDTH: Number(rec.CLIENTWIDTH || rec.WIDTH || 0), HEIGHT: Number(rec.CLIENTHEIGHT || rec.HEIGHT || 0), VIEWPORT: (CENSUS && CENSUS.VIEWPORT) || null } : { WIDTH: 0, HEIGHT: 0, VIEWPORT: null };
      }).catch(function () { return { WIDTH: 0, HEIGHT: 0, VIEWPORT: null }; });
    };
    var wantsreset = OPTIONVALUE(PROPS.reset === undefined ? false : PROPS.reset, env, SIG) === true;
    var start = wantsreset === true ? asciistoreclear().then(function () { return []; }) : asciistoreload();
    return start.then(function (records) {
      return relayoutstream(records, rootid, censusof);
    }).then(function (PLANNED) {
      if (PLANNED.ORDERS.length === 0) {
        return wrapblockresult({ relayoutroot: PLANNED.ROOT, relayouthistory: PLANNED.NODES, relayoutorders: [], relayoutreport: { stats: PLANNED.STATS, nodes: PLANNED.NODES.length, missing: PLANNED.MISSING || null } }, SIG);
      }
      return ASCIISEND('DRAW', { OBJECTS: PLANNED.ORDERS, ROOT: 'body' }).then(function (REPLY) {
        return wrapblockresult({
          relayoutroot: PLANNED.ROOT,
          relayouthistory: PLANNED.NODES,
          relayoutorders: PLANNED.ORDERS,
          relayoutreport: {
            stats: PLANNED.STATS,
            nodes: PLANNED.NODES.length,
            orders: PLANNED.ORDERS.length,
            drawn: (REPLY && typeof REPLY.COUNT === 'number') ? REPLY.COUNT : PLANNED.ORDERS.length
          }
        }, SIG);
      });
    });
  };
  return innerfn;
}

function asciistoreclear() {
  return asciistoresend('LIST', { PREFIX: ASCIISTOREPREFIX }).then(function (REPLY) {
    var keys = (REPLY && Array.isArray(REPLY.RESULT)) ? REPLY.RESULT : [];
    return Promise.all(keys.map(function (K) { return asciistoresend('DELETE', { KEY: K }); })).then(function () {
      return { REMOVED: keys.length };
    });
  });
}

objectblock('relayout', ['id','viewport','reset'], { id: 'string' }, compilerelayoutblock);

var OPTIMIZERBLOCK = { current: Object.freeze({}) };

function relayoutmeasure(CENSUSOF, ID) {
  return CENSUSOF(ID).then(function (BOX) {
    return BOX || { WIDTH: 0, HEIGHT: 0, VIEWPORT: null };
  });
}

function relayoutentry(RECORD, BOX) {
  var ids = (Array.isArray(RECORD.CELLS) ? RECORD.CELLS : []).map(function (C) { return asciiname(C.ID); });
  var frame = (BOX.WIDTH > 0 && BOX.HEIGHT > 0)
    ? { left: 0, top: 0, right: Math.round(BOX.WIDTH), bottom: Math.round(BOX.HEIGHT) }
    : (RECORD.FRAME || null);
  if (frame === null || ids.length === 0 || typeof RECORD.SHEET !== 'string' || RECORD.SHEET.length === 0) {
    return { RECORD: RECORD, IDS: ids, BOX: BOX, PLAN: null, PLACED: [], ORDERS: [] };
  }
  var plan = null;
  var placed = null;
  try {
    plan = asciiplan(RECORD.SHEET, ids, frame, { rectify: 'container' }, BOX.VIEWPORT || null);
    placed = asciiplace(RECORD.CELLS.map(function (C) { return { ID: asciiname(C.ID), Z: C.Z, WIDTH: C.WIDTH, HEIGHT: C.HEIGHT }; }), plan);
  } catch (E) {
    return { RECORD: RECORD, IDS: ids, BOX: BOX, PLAN: null, PLACED: [], ORDERS: [], ERROR: E.message || String(E) };
  }
  return {
    RECORD: RECORD, IDS: ids, BOX: BOX, PLAN: plan, PLACED: placed,
    ORDERS: asciiorders(placed, plan, asciiname(RECORD.ID), BOX.VIEWPORT || null)
  };
}

function relayoutframeof(ENTRY, ASSIGNED) {
  if (ASSIGNED === null || ASSIGNED === undefined) return ENTRY.BOX;
  return { WIDTH: Math.round(ASSIGNED.WIDTH), HEIGHT: Math.round(ASSIGNED.HEIGHT), VIEWPORT: ENTRY.BOX.VIEWPORT || null };
}

function relayoutentryat(RECORD, ASSIGNED, CENSUSOF) {
  if (ASSIGNED !== null && ASSIGNED !== undefined && ASSIGNED.WIDTH > 0 && ASSIGNED.HEIGHT > 0) {
    return Promise.resolve(optimizerapply('relayoutfit', RECORD, { width: ASSIGNED.WIDTH, height: ASSIGNED.HEIGHT, viewport: null }, null));
  }
  return relayoutmeasure(CENSUSOF, RECORD.ID).then(function (BOX) { return relayoutentry(RECORD, BOX); });
}

function relayouttranslate(ROOT, CENSUSOF, ASSIGNED, DEPTH) {
  var record = ROOT;
  return relayoutentryat(record, ASSIGNED, CENSUSOF).then(function (ENTRY) {
    ENTRY.DEPTH = DEPTH;
    var kids = Array.isArray(record.CHILDREN) ? record.CHILDREN : [];
    var assigned = {};
    (ENTRY.ORDERS || []).forEach(function (ORDER) {
      assigned[asciiname(ORDER.ID)] = { WIDTH: ORDER.WIDTH, HEIGHT: ORDER.HEIGHT, X: ORDER.X, Y: ORDER.Y };
    });
    var i = 0;
    var walk = Promise.resolve([]);
    function next(ACC) {
      if (i >= kids.length) return Promise.resolve(ACC);
      var kid = kids[i];
      i = i + 1;
      return relayouttranslate(kid, CENSUSOF, assigned[asciiname(kid.ID)] || null, DEPTH + 1).then(function (DEEPER) {
        return next(ACC.concat(DEEPER));
      });
    }
    return walk.then(function () { return next([ENTRY]); });
  });
}

function relayoutfit(ENTRY, WIDTH, HEIGHT) {
  if (ENTRY.PLAN === null || WIDTH <= 0 || HEIGHT <= 0) return [];
  var ids = ENTRY.IDS;
  var plan = asciiplan(ENTRY.RECORD.SHEET, ids, { left: 0, top: 0, right: Math.round(WIDTH), bottom: Math.round(HEIGHT) }, { rectify: 'container' }, ENTRY.BOX.VIEWPORT || null);
  var placed = asciiplace((ENTRY.RECORD.CELLS || []).map(function (C) { return { ID: asciiname(C.ID), Z: C.Z, WIDTH: C.WIDTH, HEIGHT: C.HEIGHT }; }), plan);
  return { PLAN: plan, ORDERS: asciiorders(placed, plan, asciiname(ENTRY.RECORD.ID), ENTRY.BOX.VIEWPORT || null) };
}

function optimizertype(NAME, SPEC) {
  if (typeof NAME !== 'string' || NAME.length === 0) throw new Error('[optimizertype] NAME must be a non-empty string');
  if (!SPEC || typeof SPEC !== 'object') throw new Error('[optimizertype] SPEC for ' + NAME + ' must be an object');
  if (typeof SPEC.check !== 'function' && typeof SPEC.apply !== 'function') {
    throw new Error('[optimizertype] ' + NAME + ' must declare check and/or apply');
  }
  var CURRENT = OPTIMIZERBLOCK.current;
  if (Object.prototype.hasOwnProperty.call(CURRENT, NAME)) throw new Error('[optimizertype] duplicate optimizer: ' + NAME);
  var COMMANDS = {};
  Object.keys(SPEC.commands || {}).forEach(function (K) { COMMANDS[K] = SPEC.commands[K]; });
  var IFACE = Object.freeze({
    NAME: NAME,
    domain: typeof SPEC.domain === 'string' ? SPEC.domain : 'style',
    actor: typeof SPEC.actor === 'string' ? SPEC.actor : 'STYLERACTOR',
    commands: Object.freeze(COMMANDS),
    params: SPEC.params || blockparams('object', [], {}),
    check: typeof SPEC.check === 'function' ? SPEC.check : null,
    apply: typeof SPEC.apply === 'function' ? SPEC.apply : null
  });
  var NEXT = {};
  Object.keys(CURRENT).forEach(function (K) { NEXT[K] = CURRENT[K]; });
  NEXT[NAME] = IFACE;
  OPTIMIZERBLOCK.current = Object.freeze(NEXT);
  return IFACE;
}

function getoptimizer(NAME) {
  var CURRENT = OPTIMIZERBLOCK.current;
  return Object.prototype.hasOwnProperty.call(CURRENT, NAME) ? CURRENT[NAME] : null;
}

function optimizerlist() { return Object.freeze(Object.keys(OPTIMIZERBLOCK.current)); }

function optimizercheck(NAME, ROOT, ARGS, SC) {
  var O = getoptimizer(NAME);
  if (!O || !O.check) throw new Error('[optimizer] ' + NAME + ' has no check operation');
  return O.check(ROOT, ARGS || {}, SC);
}

function optimizerapply(NAME, ROOT, ARGS, SC) {
  var O = getoptimizer(NAME);
  if (!O || !O.apply) throw new Error('[optimizer] ' + NAME + ' has no apply operation');
  return O.apply(ROOT, ARGS || {}, SC);
}

function optimizerforcommand(COMMAND) {
  var CURRENT = OPTIMIZERBLOCK.current;
  var KEYS = Object.keys(CURRENT);
  for (var J = 0; J < KEYS.length; J += 1) {
    var O = CURRENT[KEYS[J]];
    if (O.commands.check === COMMAND) return { optimizer: O, op: 'check' };
    if (O.commands.apply === COMMAND) return { optimizer: O, op: 'apply' };
  }
  return null;
}

function OPTIMIZERARGS(ARGS) {
  return {
    themestyles: ARGS.THEMESTYLES || {},
    options: ARGS.OPTIONS || {},
    minratio: ARGS.MINRATIO,
    rules: ARGS.RULES,
    axes: ARGS.AXES,
    safeprops: ARGS.SAFEPROPS,
    value: ARGS.VALUE,
    census: ARGS.CENSUS,
    pass: ARGS.PASS,
    profile: (ARGS.OPTIONS && ARGS.OPTIONS.profile) || (legibilityprofile ? legibilityprofile.defaults.profile : 'aa')
  };
}

function OPTIMIZERCOMMANDHANDLER(COMMAND) {
  return function (ENV, ARGS) {
    var LOOKUP = optimizerforcommand(COMMAND);
    if (!LOOKUP) return { RESPONSE: { ERROR: 'unknown optimizer command: ' + COMMAND } };
    var ROOT = requireelement(ARGS.ID, function () { return null; });
    if (!ROOT) return FAILEDELEMENT(ARGS.ID);
    var SC = (typeof getstylizercore === 'function') ? getstylizercore() : null;
    var OARGS = OPTIMIZERARGS(ARGS);
    var OUT = LOOKUP.op === 'check' ? LOOKUP.optimizer.check(ROOT, OARGS, SC) : LOOKUP.optimizer.apply(ROOT, OARGS, SC);
    if (LOOKUP.op === 'check') {
      if (Array.isArray(OUT)) return { RESPONSE: { VIOLATIONS: OUT } };
      return { RESPONSE: OUT };
    }
    if (OUT && typeof OUT === 'object') return { RESPONSE: OUT };
    return { RESPONSE: { APPLIED: OUT } };
  };
}

var OPTIMIZERHANDLERCACHE = {};
function OPTIMIZERHANDLERFOR(COMMAND) {
  if (!OPTIMIZERHANDLERCACHE[COMMAND]) OPTIMIZERHANDLERCACHE[COMMAND] = OPTIMIZERCOMMANDHANDLER(COMMAND);
  return OPTIMIZERHANDLERCACHE[COMMAND];
}

optimizertype('contrast', {
  domain: 'style', actor: 'STYLERACTOR', commands: { apply: 'optimizecontrast', check: 'verifycontrast' },
  params: blockparams('object', ['id', 'themestyles', 'options', 'minratio'], { id: 'string', themestyles: 'object', options: 'object', minratio: 'number' }),
  apply: function (root, args, sc) { return SUOPTIMIZECONTRAST(root, args.themestyles || {}, args.options || {}, sc); },
  check: function (root, args, sc) { return SUVERIFYCONTRAST(root, args.minratio, sc); }
});

optimizertype('harmony', {
  domain: 'style', actor: 'STYLERACTOR', commands: { apply: 'optimizeharmony', check: 'verifyharmony' },
  params: blockparams('object', ['id', 'themestyles', 'options'], { id: 'string', themestyles: 'object', options: 'object' }),
  apply: function (root, args, sc) { return SUOPTIMIZEHARMONY(root, args.themestyles || {}, args.options || {}, sc); },
  check: function (root, args, sc) { return SUVERIFYHARMONY(root, args.options || {}, sc); }
});

optimizertype('textvisibility', {
  domain: 'style', actor: 'STYLERACTOR', commands: { apply: 'optimizetextvisibility', check: 'verifytextvisibility' },
  params: blockparams('object', ['id', 'themestyles', 'options'], { id: 'string', themestyles: 'object', options: 'object' }),
  apply: function (root, args, sc) { return SUOPTIMIZETEXTVISIBILITY(root, args.themestyles || {}, args.options || {}, sc); },
  check: function (root, args, sc) { return SUVERIFYTEXTVISIBILITY(root, sc); }
});

optimizertype('buttonvisibility', {
  domain: 'style', actor: 'STYLERACTOR', commands: { apply: 'optimizebuttonvisibility', check: 'verifybuttonvisibility' },
  params: blockparams('object', ['id'], { id: 'string' }),
  apply: function (root, args, sc) { return SUOPTIMIZEBUTTONVISIBILITY(root, sc); },
  check: function (root, args, sc) { return SUVERIFYBUTTONVISIBILITY(root, sc); }
});

optimizertype('focusvisibility', {
  domain: 'style', actor: 'STYLERACTOR', commands: { check: 'checkfocusvisibility' },
  params: blockparams('object', ['id'], { id: 'string' }),
  check: function (root, args, sc) { return SUCHECKFOCUSVISIBILITY(root, sc); }
});

optimizertype('stylerules', {
  domain: 'style', actor: 'STYLERACTOR', commands: { apply: 'rewritestyleattrs' },
  params: blockparams('object', ['id', 'rules', 'axes'], { id: 'string', rules: 'array', axes: 'array' }),
  apply: function (root, args, sc) { return SUREWRITESTYLEATTRS(root, args.rules || [], sc, args.axes || []); }
});

optimizertype('styleconsolidate', {
  domain: 'style', actor: 'STYLERACTOR', commands: { apply: 'consolidatestyles' },
  params: blockparams('object', ['id', 'safeprops'], { id: 'string', safeprops: 'array' }),
  apply: function (root, args, sc) {
    var SAFE = args.safeprops || (sc && sc.createstylizerconstants ? sc.createstylizerconstants().safeprops : null);
    return SUCONSOLIDATESTYLES(root, SAFE, sc);
  }
});

function LAYOUTOPTIONSVIEWPORT(opts) {
  var VW = (typeof opts.viewportwidth === 'number' && opts.viewportwidth > 0) ? opts.viewportwidth : SUDETECTVIEWPORTWIDTH();
  if (VW === null) return null;
  return { VW: VW, CW: opts.containerwidths || {} };
}

function LAYOUTOPTIONSMINGAP(opts) {
  return (typeof opts.mingap === 'number') ? opts.mingap : 12;
}

function LAYOUTCORRECTIONRESULT(RESULT) {
  return { APPLIED: RESULT.applied, CONVERGED: RESULT.converged };
}

optimizertype('layoutoverflow', {
  domain: 'layout', actor: 'LAYOUTACTOR', commands: { check: 'checkoverflow', apply: 'correctoverflow' },
  params: blockparams('object', ['id', 'options'], { id: 'string', options: 'object' }),
  check: function (root, args, sc) {
    if (!sc) return { ERROR: 'stylizercore unavailable' };
    var VP = LAYOUTOPTIONSVIEWPORT(args.options || {});
    if (!VP) return { SKIPPED: 'viewport-undetectable' };
    return LCCHECKOVERFLOWDOC(root, VP.VW, VP.CW, sc);
  },
  apply: function (root, args, sc) {
    if (!sc) return { ERROR: 'stylizercore unavailable' };
    var VP = LAYOUTOPTIONSVIEWPORT(args.options || {});
    if (!VP) return { SKIPPED: 'viewport-undetectable' };
    return LAYOUTCORRECTIONRESULT(LCCORRECTOVERFLOWDOC(root, VP.VW, VP.CW, sc));
  }
});

optimizertype('layoutspacing', {
  domain: 'layout', actor: 'LAYOUTACTOR', commands: { check: 'checkspacing', apply: 'correctspacing' },
  params: blockparams('object', ['id', 'options'], { id: 'string', options: 'object' }),
  check: function (root, args, sc) {
    if (!sc) return { ERROR: 'stylizercore unavailable' };
    var V = LCCHECKSPACINGDOC(root, LAYOUTOPTIONSMINGAP(args.options || {}), sc);
    return V.map(function (x) {
      return { ELEMENTA: x.elementa.tagName + (x.elementa.id ? '#' + x.elementa.id : ''), ELEMENTB: x.elementb.tagName + (x.elementb.id ? '#' + x.elementb.id : ''), GAP: x.gap };
    });
  },
  apply: function (root, args, sc) {
    if (!sc) return { ERROR: 'stylizercore unavailable' };
    return LAYOUTCORRECTIONRESULT(LCCORRECTSPACINGDOC(root, LAYOUTOPTIONSMINGAP(args.options || {}), sc));
  }
});

optimizertype('layoutoverlap', {
  domain: 'layout', actor: 'LAYOUTACTOR', commands: { check: 'checkoverlap', apply: 'correctoverlap' },
  params: blockparams('object', ['id', 'options'], { id: 'string', options: 'object' }),
  check: function (root, args, sc) { return LCCHECKOVERLAPDOC(root); },
  apply: function (root, args, sc) { return LAYOUTCORRECTIONRESULT(LCCORRECTOVERLAPDOC(root)); }
});

optimizertype('layoutscrollability', {
  domain: 'layout', actor: 'LAYOUTACTOR', commands: { check: 'checkscrollability', apply: 'correctscrollability' },
  params: blockparams('object', ['id', 'options'], { id: 'string', options: 'object' }),
  check: function (root, args, sc) { return LCCHECKSCROLLABILITYDOC(root); },
  apply: function (root, args, sc) { return LAYOUTCORRECTIONRESULT(LCCORRECTSCROLLABILITYDOC(root)); }
});

optimizertype('layoutcontrolledoverlay', {
  domain: 'layout', actor: 'LAYOUTACTOR', commands: { check: 'checkcontrolledoverlay', apply: 'correctcontrolledoverlay' },
  params: blockparams('object', ['id', 'options'], { id: 'string', options: 'object' }),
  check: function (root, args, sc) { return LCCHECKCONTROLLEDOVERLAYDOC(root); },
  apply: function (root, args, sc) { return LAYOUTCORRECTIONRESULT(LCCORRECTCONTROLLEDOVERLAYDOC(root)); }
});

optimizertype('layoutrectify', {
  domain: 'layout', actor: 'LAYOUTACTOR', commands: { check: 'layoutrectify', apply: 'layoutrectify' },
  params: blockparams('object', ['rules', 'census', 'value', 'pass'], { rules: 'object', census: 'object', value: 'object', pass: 'number' }),
  check: function (SUBJECT, args, sc) {
    var NORMALISED = args.normalised || {};
    return layoutviolationsof(SUBJECT, NORMALISED);
  },
  apply: function (SUBJECT, args, sc) {
    var NORMALISED = args.normalised || {};
    return layoutpassonce(SUBJECT, NORMALISED);
  }
});

optimizertype('relayoutfit', {
  domain: 'layout', actor: 'LAYOUTACTOR', commands: { apply: 'relayout' },
  params: blockparams('object', ['width', 'height', 'viewport'], { width: 'number', height: 'number', viewport: 'object' }),
  apply: function (RECORD, args) {
    var entry = relayoutentry(RECORD, { WIDTH: args.width, HEIGHT: args.height, VIEWPORT: args.viewport || null });
    return Object.assign({}, entry, { FITTO: { WIDTH: args.width, HEIGHT: args.height } });
  }
});

optimizertype('panelorganizer', {
  domain: 'organizer', actor: 'LAYOUTACTOR', commands: { apply: 'panelayout' },
  params: blockparams('object', ['panes', 'latch', 'memory', 'width', 'gap'], { panes: 'array', latch: 'object', memory: 'object', width: 'number', gap: 'number' }),
  apply: function (measure, args) {
    return PANELDECIDE(measure, args.panes, args.latch || {}, args.memory || null, args.width, args.gap);
  }
});

optimizertype('legibility', {
  domain: 'legibility', actor: 'STYLERACTOR', commands: { check: 'legibilityaudit', apply: 'legibilityaudit' },
  params: blockparams('object', ['id', 'value', 'options', 'census', 'pass', 'correct'], { id: 'string', value: 'any', options: 'object', census: 'object', pass: 'number', correct: 'boolean' }),
  check: function (root, args, sc) {
    var profile = args.profile || legibilityprofile.defaults.profile;
    var rows = legibilityrows(profile);
    return { profile: profile, rows: rows, bound: LEGIBILITYBINDREPORT(root, SULEGIBILITYCHECK(root, rows, profile, sc)) };
  },
  apply: function (root, args, sc) {
    return SULEGIBILITYCORRECT(root, args.violations || [], args.profile, sc);
  }
});
