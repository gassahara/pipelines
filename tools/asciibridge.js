var fs = require('fs');
var path = require('path');
var vm = require('vm');

var FRAMEWORKASCII = path.join(__dirname, '..', 'js', 'factory', 'ascii.js');
var CONTEXT = null;

function buildcontext() {
  var registry = {};
  var sandbox = {
    objectblock: function () { return function () { return null; }; },
    getref: function (name) { return Object.prototype.hasOwnProperty.call(registry, name) ? registry[name] : null; },
    makeblock: function (id, type, fn, attrs) { return { id: id, type: type, fn: fn, attrs: attrs || {} }; },
    makeblockref: function (id, ref, attrs) { return { id: id, ref: ref, attrs: attrs || {}, blockref: true }; },
    makestage: function (id, command) { return { element: 'STAGE', id: id, command: command, elements: [] }; },
    appendblock: function (stage, block) { stage.elements.push(block); return stage; },
    appendelement: function (stage, element) { stage.elements.push(element); return stage; },
    registerref: function (name, stage) { registry[name] = stage; return null; },
    compilepathaccessor: function () { return function () { return undefined; }; }
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(FRAMEWORKASCII, 'utf8'), sandbox, { filename: 'ascii.js' });
  return { sandbox: sandbox, registry: registry };
}

function context() {
  if (CONTEXT === null) CONTEXT = buildcontext();
  return CONTEXT;
}

function normalizetext(text) {
  var lines = String(text === undefined || text === null ? '' : text).split('\n');
  var last = lines.length;
  function droplast() {
    if (last > 0 && lines[last - 1].length === 0) { last = last - 1; droplast(); }
  }
  droplast();
  return lines.slice(0, last).map(function (line) {
    var out = line;
    if (out.length > 0 && out.charAt(out.length - 1) === '\r') out = out.slice(0, out.length - 1);
    return out;
  }).join('\n');
}

function widthcensus(lines) {
  var counts = {};
  lines.forEach(function (line) {
    var width = String(line.length);
    counts[width] = (counts[width] || 0) + 1;
  });
  return Object.keys(counts).map(Number).sort(function (a, b) { return a - b; });
}

function diagnosticfromerror(err) {
  var out = [];
  var diag = err && err.diagnostic ? err.diagnostic : null;
  if (diag && Array.isArray(diag.DIAGNOSTICS)) {
    diag.DIAGNOSTICS.forEach(function (item) {
      var row = (typeof item.ROW === 'number') ? item.ROW : null;
      var col = (typeof item.COL === 'number') ? item.COL : null;
      out.push({
        code: String(item.CODE || 'LANGUAGE_DEFECT'),
        message: String(item.MESSAGE || ''),
        line: row === null ? null : row + 1,
        character: col === null ? null : col + 1,
        id: (item.ID === undefined || item.ID === null || item.ID === '') ? null : String(item.ID)
      });
    });
    return out;
  }
  if (diag && typeof diag.CODE === 'string') {
    var drow = (typeof diag.ROW === 'number') ? diag.ROW : null;
    var dcol = (typeof diag.COL === 'number') ? diag.COL : null;
    out.push({
      code: diag.CODE,
      message: String(diag.DETAIL !== undefined ? diag.DETAIL : (err && err.message ? err.message : '')),
      line: drow === null ? null : drow + 1,
      character: dcol === null ? null : dcol + 1,
      id: (diag.ID === undefined || diag.ID === null) ? null : String(diag.ID)
    });
    return out;
  }
  out.push({
    code: diag && typeof diag.KIND === 'string' ? diag.KIND : 'ASCII_ERROR',
    message: err && err.message ? err.message : String(err),
    line: null,
    character: null,
    id: null
  });
  return out;
}

function constants() {
  var sb = context().sandbox;
  return {
    ASCIIWALLFAMILIES: sb.ASCIIWALLFAMILIES,
    ASCIIWIREGLYPHS: sb.ASCIIWIREGLYPHS,
    ASCIIWIREELEMENTS: sb.ASCIIWIREELEMENTS,
    ASCIIWIRETRIGGERS: sb.ASCIIWIRETRIGGERS,
    ASCIIWIREMETHODS: sb.ASCIIWIREMETHODS,
    ASCIIWIRESTAMPATTRS: sb.ASCIIWIRESTAMPATTRS,
    ASCIIWIREORDERS: sb.ASCIIWIREORDERS,
    ASCIIWIREAXES: sb.ASCIIWIREAXES,
    ASCIIWIREBLOCKS: sb.ASCIIWIREBLOCKS,
    ASCIIWIRETEXTKINDS: sb.ASCIIWIRETEXTKINDS
  };
}

function asciigrid(text) { return context().sandbox.asciigrid(text); }
function asciitokens(grid) { return context().sandbox.asciitokens(grid); }
function asciiplan(text, ids, bounds, rules, viewport) {
  return context().sandbox.asciiplan(text, ids, bounds, rules, viewport);
}
function asciiwireplan(text) { return context().sandbox.asciiwireplan(text); }

function layoutbounds() { return { left: 0, top: 0, right: 8192, bottom: 8192 }; }

function drawnids(text) {
  var grid = asciigrid(normalizetext(text));
  var tokens = grid.HEIGHT > 0 ? asciitokens(grid) : [];
  var ids = [];
  tokens.forEach(function (token) {
    if (token.BRACKETED === true && ids.indexOf(token.TEXT) === -1) ids.push(token.TEXT);
  });
  return ids;
}

function verifylayout(text, expectedids) {
  var clean = normalizetext(text);
  var lines = clean.length === 0 ? [] : clean.split('\n');
  var ids = (Array.isArray(expectedids) && expectedids.length > 0) ? expectedids.slice() : drawnids(clean);
  var errors = [];
  var plan = null;
  try {
    plan = asciiplan(clean, ids, layoutbounds(), { rectify: 'container' });
  } catch (err) {
    errors = errors.concat(diagnosticfromerror(err));
  }
  if (plan !== null) {
    (plan.MISSING || []).forEach(function (item) {
      errors.push({ code: 'MISSING', message: 'id "' + String(item.ID) + '" is ' + String(item.REASON || 'absent'), line: null, character: null, id: String(item.ID) });
    });
    (plan.DUPLICATES || []).forEach(function (item) {
      errors.push({ code: 'DUPLICATES', message: 'id "' + String(item.ID) + '" is drawn ' + String(item.COUNT) + ' times', line: null, character: null, id: String(item.ID) });
    });
    var labelled = [];
    (plan.CONTAINERS || []).forEach(function (container) {
      (container.LABELS || []).forEach(function (label) {
        if (labelled.indexOf(label) === -1) labelled.push(label);
      });
    });
    ids.forEach(function (id) {
      if (labelled.indexOf(id) === -1) {
        errors.push({ code: 'UNLABELLED_ID', message: 'id "' + id + '" is not held by a closed box', line: null, character: null, id: id });
      }
    });
    (plan.UNLABELLED || []).forEach(function (token) {
      var ismeasure = (plan.MEASURES || []).some(function (measure) {
        return String(measure.ROW) === String(token.ROW) && String(measure.VALUE) === String(token.TEXT);
      });
      if (ismeasure !== true) {
        errors.push({
          code: 'UNLABELLED',
          message: 'bare word "' + String(token.TEXT) + '" is not a bracketed id or a measure',
          line: typeof token.ROW === 'number' ? token.ROW + 1 : null,
          character: typeof token.COL === 'number' ? token.COL + 1 : null,
          id: null
        });
      }
    });
  }
  return {
    ok: errors.length === 0,
    mode: 'layout',
    widths: widthcensus(lines),
    uniform: widthcensus(lines).length === 1,
    drawnids: drawnids(clean),
    wanted: ids,
    placed: plan !== null ? plan.PLACED : 0,
    measures: plan !== null ? (plan.MEASURES || []).length : 0,
    emptyboxes: plan !== null ? (plan.EMPTYBOXES || []).length : 0,
    errors: errors
  };
}

function exportstub(exp) {
  var name = String(exp.name || '');
  var objectname = typeof exp.objectname === 'string' ? exp.objectname : '';
  return {
    element: 'BLOCK', id: name, type: String(exp.type || 'fn'),
    inputs: Array.isArray(exp.inputs) ? exp.inputs.slice() : [],
    outputs: exp.outputs && typeof exp.outputs === 'object' ? exp.outputs : {},
    objectname: objectname,
    command: { properties: { objectname: objectname } }
  };
}

function setupregistry(exports) {
  var ctx = context();
  Object.keys(ctx.registry).forEach(function (name) { delete ctx.registry[name]; });
  (Array.isArray(exports) ? exports : []).forEach(function (exp) {
    if (exp && typeof exp.name === 'string' && exp.name.length > 0) {
      ctx.registry[exp.name] = exportstub(exp);
    }
  });
  return ctx;
}

function verifywire(text, exports) {
  var clean = normalizetext(text);
  setupregistry(exports);
  try {
    var commit = asciiwireplan(clean);
    return {
      ok: true, mode: 'wire', errors: [],
      sections: commit.SECTIONS.slice(),
      boxes: commit.BOXES.length,
      placed: commit.BOXES.length,
      wanted: commit.BOXES.length,
      emptyboxes: 0
    };
  } catch (err) {
    return { ok: false, mode: 'wire', errors: diagnosticfromerror(err), sections: [], placed: 0, wanted: 0, emptyboxes: 0 };
  }
}

function verify(text, wire, exports) { return wire === true ? verifywire(text, exports) : verifylayout(text); }

function haswirevocab(text) {
  var clean = normalizetext(text);
  var grid = asciigrid(clean);
  var tokens = grid.HEIGHT > 0 ? asciitokens(grid) : [];
  var fitword = tokens.some(function (t) { return t.TEXT === 'autofit' || t.TEXT === 'refit'; });
  if (fitword === true) return true;
  var glyphs = ['"', '@', '?', '$', '&', '^', '(', ')'];
  return clean.split('').some(function (ch) { return glyphs.indexOf(ch) !== -1; });
}

function verifyauto(text, exports) {
  return haswirevocab(text) === true ? verifywire(text, exports) : verifylayout(text);
}

function generate(text, spec, exports) {
  var ctx = setupregistry(exports);
  var commit = asciiwireplan(normalizetext(text));
  var sections = commit.SECTIONS.map(function (sid) {
    var gen = ctx.sandbox.asciiwiregenerate(commit, sid, spec === undefined ? null : spec);
    var stages = {};
    stages[sid] = ctx.registry[sid] || null;
    if (gen.haspolish) stages[gen.polish] = ctx.registry[gen.polish] || null;
    gen.portals.forEach(function (ref) { stages[ref] = ctx.registry[ref] || null; });
    return {
      section: gen.section, board: gen.board, polish: gen.polish, haspolish: gen.haspolish,
      portals: gen.portals.slice(), stages: stages
    };
  });
  return { commit: commit, sections: sections };
}

module.exports = {
  asciigrid: asciigrid,
  asciitokens: asciitokens,
  asciiplan: asciiplan,
  asciiwireplan: asciiwireplan,
  constants: constants,
  wallfamilies: function () { return constants().ASCIIWALLFAMILIES; },
  normalizetext: normalizetext,
  widthcensus: widthcensus,
  diagnosticfromerror: diagnosticfromerror,
  drawnids: drawnids,
  layoutbounds: layoutbounds,
  verifylayout: verifylayout,
  verifywire: verifywire,
  verify: verify,
  verifyauto: verifyauto,
  haswirevocab: haswirevocab,
  generate: generate,
  exportstub: exportstub,
  setupregistry: setupregistry
};