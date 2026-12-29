var fs = require('fs');
var bridge = require('./asciibridge.js');

function loadascii() {
  return {
    asciiplan: bridge.asciiplan,
    asciigrid: bridge.asciigrid,
    asciitokens: bridge.asciitokens,
    asciiwireplan: bridge.asciiwireplan
  };
}

function normalizetext(text) { return bridge.normalizetext(text); }
function widthcensus(lines) { return bridge.widthcensus(lines); }
function diagnosticfromerror(err) { return bridge.diagnosticfromerror(err); }

function verifytext(text, expectedids) { return bridge.verifylayout(text, expectedids); }
function verifywire(text, exports) { return bridge.verifywire(text, exports); }

function verifyfile(file, expectedids, wire, exports) {
  var text = fs.readFileSync(file, 'utf8');
  var report;
  if (wire === true) report = verifywire(text, exports);
  else if (bridge.haswirevocab(text) === true) report = verifywire(text, exports);
  else report = verifytext(text, expectedids);
  report.file = file;
  return report;
}

function parseargs(argv) {
  var out = { files: [], ids: null, json: false, wire: false, exports: null };
  var i = 0;
  function next() { i = i + 1; return i < argv.length ? argv[i] : ''; }
  while (i < argv.length) {
    var arg = argv[i];
    if (arg === '--json') out.json = true;
    else if (arg === '--wire') out.wire = true;
    else if (arg === '--exports') out.exports = next();
    else if (arg === '--ids') {
      var spec = next();
      out.ids = spec === '' ? [] : spec.split(',').map(function (name) { return name.trim(); }).filter(function (name) { return name.length > 0; });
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

function printreport(report, json) {
  if (json === true) { console.log(JSON.stringify(report)); return; }
  if (report.mode === 'wire') {
    if (report.ok === true) {
      console.log('PASS ' + report.file + ' (wire) sections ' + JSON.stringify(report.sections) + ' boxes ' + report.boxes);
    } else {
      console.log('FAIL ' + report.file + ' (wire)');
      report.errors.forEach(function (error) { console.log('  ' + formatplace(error) + error.code + ': ' + error.message); });
    }
    return;
  }
  if (report.ok === true) {
    console.log('PASS ' + report.file + ' widths ' + JSON.stringify(report.widths) + ' placed ' + report.placed + '/' + report.wanted.length + ' measures ' + report.measures + ' frame-interior empty boxes ' + report.emptyboxes);
  } else {
    console.log('FAIL ' + report.file + ' widths ' + JSON.stringify(report.widths) + ' placed ' + report.placed + '/' + report.wanted.length + ' measures ' + report.measures);
    report.errors.forEach(function (error) { console.log('  ' + formatplace(error) + error.code + ': ' + error.message); });
  }
}

function main(argv) {
  var options = parseargs(argv);
  if (options.files.length === 0) {
    console.log('usage: node tools/asciidesign.js <design.txt> [--ids a,b,c] [--wire] [--exports exports.json] [--json]');
    return 1;
  }
  var exports = null;
  if (options.exports !== null) exports = JSON.parse(fs.readFileSync(options.exports, 'utf8'));
  var allok = true;
  options.files.forEach(function (file) {
    var report = verifyfile(file, options.ids, options.wire, exports);
    if (report.ok !== true) allok = false;
    printreport(report, options.json);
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
  verifywire: verifywire,
  verifyfile: verifyfile
};