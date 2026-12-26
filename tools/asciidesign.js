var fs = require('fs');
var path = require('path');
var vm = require('vm');

var FRAMEWORKASCII = path.join(__dirname, '..', 'js', 'factory', 'ascii.js');

function noop() { return null; }

function loadascii() {
  var sandbox = {
    objectblock: function () { return function () { return null; }; },
    getref: function () { return null; },
    makeblock: function () { return {}; },
    makeblockref: function () { return {}; },
    makestage: function () { return { element: 'STAGE', elements: [] }; },
    appendblock: function (stage) { return stage; },
    registerref: noop,
    compilepathaccessor: function () { return function () { return undefined; }; }
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(FRAMEWORKASCII, 'utf8'), sandbox, { filename: FRAMEWORKASCII });
  return {
    asciiplan: sandbox.asciiplan,
    asciigrid: sandbox.asciigrid,
    asciitokens: sandbox.asciitokens
  };
}

function normalizetext(text) {
  var lines = String(text).split('\n');
  var last = lines.length;
  while (last > 0 && lines[last - 1].length === 0) last = last - 1;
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

function verifytext(text, expectedids) {
  var clean = normalizetext(text);
  var api = loadascii();
  var lines = clean.length === 0 ? [] : clean.split('\n');
  var widths = widthcensus(lines);
  var errors = [];
  var grid = api.asciigrid(clean);
  var tokens = grid.HEIGHT > 0 ? api.asciitokens(grid) : [];
  var drawnids = [];
  tokens.forEach(function (token) {
    if (token.BRACKETED === true && drawnids.indexOf(token.TEXT) === -1) drawnids.push(token.TEXT);
  });
  var wanted = (Array.isArray(expectedids) && expectedids.length > 0) ? expectedids.slice() : drawnids.slice();
  var plan = null;
  try {
    plan = api.asciiplan(clean, wanted, { left: 0, top: 0, right: 1000, bottom: 600 }, { rectify: 'container' });
  } catch (err) {
    errors = errors.concat(diagnosticfromerror(err));
  }
  if (plan !== null) {
    plan.MISSING.forEach(function (item) {
      errors.push({ code: 'MISSING', message: 'required id "' + String(item.ID) + '" is ' + String(item.REASON || 'absent'), line: null, character: null, id: String(item.ID) });
    });
    plan.DUPLICATES.forEach(function (item) {
      errors.push({ code: 'DUPLICATES', message: 'id "' + String(item.ID) + '" is drawn ' + String(item.COUNT) + ' times', line: null, character: null, id: String(item.ID) });
    });
    plan.EMPTYBOXES.forEach(function (item) {
      errors.push({
        code: 'EMPTYBOX',
        message: 'a closed box holds no named object',
        line: (item.CELL && typeof item.CELL.TOP === 'number') ? item.CELL.TOP + 1 : null,
        character: (item.CELL && typeof item.CELL.LEFT === 'number') ? item.CELL.LEFT + 1 : null,
        id: null
      });
    });
    var labelled = [];
    (plan.CONTAINERS || []).forEach(function (container) {
      (container.LABELS || []).forEach(function (label) {
        if (labelled.indexOf(label) === -1) labelled.push(label);
      });
    });
    wanted.forEach(function (id) {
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
    widths: widths,
    uniform: widths.length === 1,
    drawnids: drawnids,
    wanted: wanted,
    placed: plan !== null ? plan.PLACED : 0,
    measures: plan !== null ? (plan.MEASURES || []).length : 0,
    errors: errors
  };
}

function verifyfile(file, expectedids) {
  var text = fs.readFileSync(file, 'utf8');
  var report = verifytext(text, expectedids);
  report.file = file;
  return report;
}

function parseargs(argv) {
  var out = { files: [], ids: null, json: false };
  var i = 0;
  while (i < argv.length) {
    var arg = argv[i];
    if (arg === '--json') {
      out.json = true;
    } else if (arg === '--ids') {
      i = i + 1;
      var spec = i < argv.length ? argv[i] : '';
      out.ids = spec === '' ? [] : spec.split(',').map(function (name) {
        var trimmed = name;
        var start = 0;
        var end = trimmed.length;
        while (start < end && (trimmed.charAt(start) === ' ' || trimmed.charAt(start) === '\t')) start = start + 1;
        while (end > start && (trimmed.charAt(end - 1) === ' ' || trimmed.charAt(end - 1) === '\t')) end = end - 1;
        return trimmed.slice(start, end);
      }).filter(function (name) { return name.length > 0; });
    } else if (arg.length > 2 && arg.slice(0, 2) === '--') {
      throw new Error('unknown option: ' + arg);
    } else {
      out.files.push(arg);
    }
    i = i + 1;
  }
  return out;
}

function formatplace(error) {
  var place = [];
  if (error.line !== null && error.line !== undefined) place.push('line ' + String(error.line));
  if (error.character !== null && error.character !== undefined) place.push('character ' + String(error.character));
  return place.length === 0 ? '' : '[' + place.join(', ') + '] ';
}

function main(argv) {
  var options = parseargs(argv);
  if (options.files.length === 0) {
    console.log('usage: node tools/asciidesign.js <design.txt> [--ids a,b,c] [--json]');
    return 1;
  }
  var allok = true;
  options.files.forEach(function (file) {
    var report = verifyfile(file, options.ids);
    if (report.ok !== true) allok = false;
    if (options.json === true) {
      console.log(JSON.stringify(report));
    } else if (report.ok === true) {
      console.log('PASS ' + file + ' widths ' + JSON.stringify(report.widths) + ' placed ' + String(report.placed) + '/' + String(report.wanted.length) + ' measures ' + String(report.measures));
    } else {
      console.log('FAIL ' + file + ' widths ' + JSON.stringify(report.widths) + ' placed ' + String(report.placed) + '/' + String(report.wanted.length) + ' measures ' + String(report.measures));
      report.errors.forEach(function (error) {
        console.log('  ' + formatplace(error) + error.code + ': ' + error.message);
      });
    }
  });
  return allok ? 0 : 1;
}

if (require.main === module) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (err) {
    console.error(String(err && err.message ? err.message : err));
    process.exit(1);
  }
}

module.exports = {
  loadascii: loadascii,
  normalizetext: normalizetext,
  widthcensus: widthcensus,
  diagnosticfromerror: diagnosticfromerror,
  verifytext: verifytext,
  verifyfile: verifyfile
};
