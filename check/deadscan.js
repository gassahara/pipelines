// deadscan.js — list top-level function/var declarations that are never referenced
// outside their own file (manifest `provides` references do not count as use).
// Usage: node check/deadscan.js

var fs = require('fs');
var path = require('path');

var ROOT = path.resolve(__dirname, '..');
var JSROOT = path.join(ROOT, 'js');

function walk(d) {
  var out = [];
  fs.readdirSync(d).forEach(function (f) {
    var p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) out = out.concat(walk(p));
    else if (f.slice(-3) === '.js') out.push(p);
  });
  return out;
}

var files = walk(JSROOT);
var sources = {};
files.forEach(function (f) { sources[f] = fs.readFileSync(f, 'utf8'); });

var decls = [];
files.forEach(function (f) {
  var lines = sources[f].split('\n');
  lines.forEach(function (line, idx) {
    var t = line.trim();
    var name = null;
    if (t.indexOf('function ') === 0) {
      var i = t.indexOf('(');
      if (i !== -1) name = t.slice('function '.length, i).trim();
    } else if (t.indexOf('var ') === 0) {
      var eq = t.indexOf('=');
      if (eq !== -1) name = t.slice(4, eq).trim();
    }
    if (name && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) {
      decls.push({ name: name, file: f, line: idx + 1, kind: t.indexOf('function ') === 0 ? 'fn' : 'var' });
    }
  });
});

function countRefs(name, self) {
  var count = 0;
  files.forEach(function (f) {
    var src = sources[f];
    var idx = 0;
    for (;;) {
      var i = src.indexOf(name, idx);
      if (i === -1) break;
      var before = i === 0 ? '' : src[i - 1];
      var after = i + name.length >= src.length ? '' : src[i + name.length];
      var okb = !/[A-Za-z0-9_$]/.test(before);
      var oka = !/[A-Za-z0-9_$]/.test(after);
      if (okb && oka) {
        if (f === self) {
          // ignore the declaration itself (line number known) — approximate by counting
          count += 1;
        } else {
          // ignore manifest provides/requires string lists
          var lineStart = src.lastIndexOf('\n', i) + 1;
          var lineEnd = src.indexOf('\n', i);
          var line = src.slice(lineStart, lineEnd === -1 ? src.length : lineEnd);
          if (f.indexOf('bootloader.js') !== -1 && line.indexOf("'") !== -1 && line.indexOf('.') === -1) {
            // likely a manifest name list entry
          } else {
            count += 1;
          }
        }
      }
      idx = i + name.length;
    }
  });
  return count;
}

var dead = [];
decls.forEach(function (d) {
  // skip exports assigned to globals meant for external host pages
  var refs = countRefs(d.name, d.file);
  if (refs <= 1) dead.push({ name: d.name, file: path.relative(ROOT, d.file), line: d.line, kind: d.kind, refs: refs });
});

dead.sort(function (a, b) { return a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line; });
console.log('declarations with no external references: ' + dead.length);
dead.forEach(function (d) {
  console.log('  ' + (d.kind === 'fn' ? 'fn ' : 'var') + ' ' + d.name + '  (' + d.file + ':' + d.line + ')');
});
