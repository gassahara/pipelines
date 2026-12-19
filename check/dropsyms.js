// dropsyms.js — remove unreferenced top-level declarations listed as argv names.
// Also removes the matching `'NAME'` entries from the boot manifest provides/requires.
// Usage: node check/dropsyms.js [--apply] Name1 Name2 ...

var fs = require('fs');
var path = require('path');

var ROOT = path.resolve(__dirname, '..');
var JSROOT = path.join(ROOT, 'js');
var APPLY = process.argv.indexOf('--apply') !== -1;
var NAMES = process.argv.slice(2).filter(function (a) { return a !== '--apply'; });

function walk(d) {
  var out = [];
  fs.readdirSync(d).forEach(function (f) {
    var p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) out = out.concat(walk(p));
    else if (f.slice(-3) === '.js') out.push(p);
  });
  return out;
}

function cutfunction(src, name) {
  var head = 'function ' + name + '(';
  var vhead = 'var ' + name + ' = function';
  var i = -1;
  var p = src.indexOf(head);
  if (p !== -1 && (p === 0 || src[p - 1] === '\n')) i = p;
  if (i === -1) {
    var vp = src.indexOf(vhead);
    if (vp !== -1 && (vp === 0 || src[vp - 1] === '\n')) i = vp;
  }
  if (i === -1) return null;
  var open = src.indexOf('{', i);
  var depth = 0;
  var j = open;
  for (; j < src.length; j += 1) {
    if (src[j] === '{') depth += 1;
    else if (src[j] === '}') { depth -= 1; if (depth === 0) break; }
  }
  if (depth !== 0) return null;
  var end = j + 1;
  // swallow a trailing ';' for var-style declarations
  if (src[end] === ';') end += 1;
  while (end < src.length && src[end] === '\n') end += 1;
  return src.slice(0, i) + src.slice(end);
}

function cutvar(src, name) {
  var lines = src.split('\n');
  var pat = 'var ' + name + ' ';
  var out = [];
  var removed = 0;
  for (var i = 0; i < lines.length; i += 1) {
    var t = lines[i].trim();
    if (t.indexOf(pat) === 0) {
      // only single-line var declarations are handled automatically
      if (t.charAt(t.length - 1) === ';' || t.indexOf(';') !== -1) {
        removed += 1;
        continue;
      }
    }
    out.push(lines[i]);
  }
  return removed ? { src: out.join('\n'), removed: removed } : null;
}

var remaining = NAMES.slice();
var files = walk(JSROOT);
var edits = 0;
files.forEach(function (file) {
  var src = fs.readFileSync(file, 'utf8');
  var next = src;
  remaining = remaining.filter(function (name) {
    var after = cutfunction(next, name);
    if (after !== null && after !== next) { next = after; edits += 1; console.log((APPLY ? 'fn  ' : 'dry fn  ') + name + ' (' + path.relative(ROOT, file) + ')'); return false; }
    var v = cutvar(next, name);
    if (v !== null) { next = v.src; edits += 1; console.log((APPLY ? 'var ' : 'dry var ') + name + ' (' + path.relative(ROOT, file) + ')'); return false; }
    return true;
  });
  if (APPLY && next !== src) fs.writeFileSync(file, next);
});

// manifest cleanup
var bootfile = path.join(JSROOT, 'bootloader.js');
var boots = fs.readFileSync(bootfile, 'utf8');
var bootlines = boots.split('\n');
var cut = bootlines.findIndex(function (l) { return l.indexOf('function getroot') === 0; });
var limit = cut === -1 ? bootlines.length : cut;
var removedmanifest = 0;
var outboot = [];
for (var i = 0; i < bootlines.length; i += 1) {
  var line = bootlines[i];
  if (i < limit) {
    NAMES.forEach(function (n) {
      var after;
      var before;
      var q = "'" + n + "'";
      if (line.indexOf(q) === -1) return;
      // single-element array: ['X'] -> []
      before = line.split('[' + q + ']').length - 1;
      if (before > 0) { line = line.split('[' + q + ']').join('[]'); removedmanifest += before; }
      // 'X',   or   , 'X'
      before = line.split(q + ',').length - 1;
      if (before > 0) { line = line.split(q + ',').join(''); removedmanifest += before; }
      before = line.split(', ' + q).length - 1;
      if (before > 0) { line = line.split(', ' + q).join(''); removedmanifest += before; }
      // trailing: 'X'] -> ]
      before = line.split(q + ']').length - 1;
      if (before > 0) { line = line.split(q + ']').join(']'); removedmanifest += before; }
      // bare line entry: 'X'
      if (line.trim() === q) { line = ''; removedmanifest += 1; }
    });
    // a lone `'X', 'Y',` line with two tokens is handled above; drop lines that became empty
    if (line.trim() === '' && bootlines[i].trim() !== '') continue;
  }
  outboot.push(line);
}
if (APPLY) fs.writeFileSync(bootfile, outboot.join('\n'));

if (remaining.length) console.log('NOT FOUND: ' + remaining.join(', '));
console.log('edits: ' + edits + ', manifest entries removed: ' + removedmanifest + (APPLY ? '' : ' (dry run)'));
