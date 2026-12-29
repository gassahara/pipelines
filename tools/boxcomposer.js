var fs = require('fs');
var path = require('path');
var vm = require('vm');
var design = require('./asciidesign.js');

var FRAMEWORKASCII = path.join(__dirname, '..', 'js', 'factory', 'ascii.js');

function loadparser() {
  var sandbox = {
    objectblock: function () { return function () { return null; }; },
    getref: function () { return null; },
    makeblock: function () { return {}; },
    makeblockref: function () { return {}; },
    makestage: function () { return { element: 'STAGE', elements: [] }; },
    appendblock: function (stage) { return stage; },
    registerref: function () { return null; },
    compilepathaccessor: function () { return function () { return undefined; }; }
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(FRAMEWORKASCII, 'utf8'), sandbox, { filename: 'ascii.js' });
  return {
    asciigrid: sandbox.asciigrid,
    asciitokens: sandbox.asciitokens,
    asciiplan: sandbox.asciiplan,
    asciiwireplan: sandbox.asciiwireplan,
    wallfamilies: sandbox.ASCIIWALLFAMILIES
  };
}

function isvertical(families, ch) {
  return families.vertical.indexOf(ch) !== -1 || families.junction.indexOf(ch) !== -1 || families.corner.indexOf(ch) !== -1;
}

function ishorizontal(families, ch) {
  return families.horizontal.indexOf(ch) !== -1 || families.junction.indexOf(ch) !== -1 || families.corner.indexOf(ch) !== -1;
}

function rowsOf(text) {
  var clean = design.normalizetext(text);
  var lines = clean.length === 0 ? [] : clean.split('\n');
  var width = lines.reduce(function (best, line) { return line.length > best ? line.length : best; }, 0);
  return lines.map(function (line) {
    var out = line;
    function fill() {
      if (out.length >= width) return out;
      out = out + ' ';
      return fill();
    }
    return fill();
  });
}

function blankrow(width) {
  var out = '';
  function fill(i) {
    if (i >= width) return out;
    out = out + ' ';
    return fill(i + 1);
  }
  return fill(0);
}

function insertcols(rows, at, count, families) {
  return rows.map(function (line) {
    var col = at < 0 ? 0 : (at > line.length ? line.length : at);
    var leftCh = col > 0 ? line.charAt(col - 1) : ' ';
    var rightCh = line.charAt(col);
    var fillCh = ' ';
    if (ishorizontal(families, leftCh) && ishorizontal(families, rightCh)) {
      fillCh = families.horizontal.indexOf(leftCh) !== -1 ? leftCh
        : (families.horizontal.indexOf(rightCh) !== -1 ? rightCh : leftCh);
    }
    var pad = '';
    function fill(i) {
      if (i >= count) return;
      pad = pad + fillCh;
      fill(i + 1);
    }
    fill(0);
    return line.slice(0, col) + pad + line.slice(col);
  });
}

function insertrows(rows, at, count, families) {
  var width = rows.reduce(function (best, line) { return line.length > best ? line.length : best; }, 0);
  var index = at < 0 ? 0 : (at > rows.length ? rows.length : at);
  var above = index > 0 ? rows[index - 1] : '';
  var below = index < rows.length ? rows[index] : '';
  function makerow() {
    var row = '';
    function col(c) {
      if (c >= width) return;
      var a = above.charAt(c);
      var b = below.charAt(c);
      var ch = ' ';
      if (isvertical(families, a) && isvertical(families, b)) {
        ch = families.vertical.indexOf(a) !== -1 ? a : (families.vertical.indexOf(b) !== -1 ? b : a);
      }
      row = row + ch;
      col(c + 1);
    }
    col(0);
    return row;
  }
  var added = [];
  function fill(i) {
    if (i >= count) return;
    added.push(makerow());
    fill(i + 1);
  }
  fill(0);
  return rows.slice(0, index).concat(added).concat(rows.slice(index));
}

function overlay(rows, add, top, left) {
  var height = rows.length;
  var width = rows.reduce(function (best, line) { return line.length > best ? line.length : best; }, 0);
  var neededH = top + add.length;
  var neededW = left + (add.reduce(function (best, line) { return line.length > best ? line.length : best; }, 0));
  var out = rows.slice();
  function growH(i) {
    if (i >= neededH) return;
    out.push(blankrow(width));
    growH(i + 1);
  }
  growH(height);
  out = out.map(function (line) {
    var grown = line;
    function fill() {
      if (grown.length >= neededW) return grown;
      grown = grown + ' ';
      return fill();
    }
    return fill();
  });
  add.forEach(function (line, r) {
    var target = out[top + r];
    var chars = target.split('');
    line.split('').forEach(function (ch, c) {
      if (ch !== ' ') chars[left + c] = ch;
    });
    out[top + r] = chars.join('');
  });
  return out;
}

function locate(parser, text, id, wire) {
  var cell;
  if (wire === true) {
    var commit = parser.asciiwireplan(text);
    var box = commit.BYID[id];
    if (box === undefined) throw new Error('id "' + id + '" names no box in the wiring diagram');
    cell = box.CELL;
  } else {
    var plan = parser.asciiplan(text, [id], { left: 0, top: 0, right: 8192, bottom: 8192 }, { rectify: 'container' });
    var hit = (plan.CONTAINERS || []).filter(function (container) {
      return (container.LABELS || []).indexOf(id) !== -1;
    })[0];
    if (hit === undefined) throw new Error('id "' + id + '" is not held by a closed box');
    cell = hit.CELL;
  }
  return { TOP: cell.TOP - 1, BOTTOM: cell.BOTTOM + 1, LEFT: cell.LEFT - 1, RIGHT: cell.RIGHT + 1 };
}

function bounds(rows) {
  var top = -1;
  var bottom = -1;
  var left = -1;
  var right = -1;
  rows.forEach(function (line, r) {
    line.split('').forEach(function (ch, c) {
      if (ch === ' ') return;
      if (top === -1) top = r;
      bottom = r;
      if (left === -1 || c < left) left = c;
      if (c > right) right = c;
    });
  });
  return { TOP: top, BOTTOM: bottom, LEFT: left, RIGHT: right };
}

function wrapframe(rows) {
  var b = bounds(rows);
  if (b.TOP === -1) return rows.join('\n');
  var inner = rows.slice(b.TOP, b.BOTTOM + 1).map(function (line) {
    return line.slice(b.LEFT, b.RIGHT + 1);
  });
  var width = inner.reduce(function (best, line) { return line.length > best ? line.length : best; }, 0);
  var bar = '+' + blankrow(width + 2).split('').map(function () { return '-'; }).join('') + '+';
  var out = [bar];
  inner.forEach(function (line) {
    var grown = line;
    function fill() {
      if (grown.length >= width) return grown;
      grown = grown + ' ';
      return fill();
    }
    out.push('| ' + fill() + ' |');
  });
  out.push(bar);
  return out.join('\n');
}

function compose(options) {
  var parser = loadparser();
  var base = rowsOf(options.base);
  var add = rowsOf(options.add);
  var gap = typeof options.gap === 'number' && options.gap >= 0 ? Math.floor(options.gap) : 1;
  var position = options.position || 'beside';
  var addH = add.length;
  var addW = add.reduce(function (best, line) { return line.length > best ? line.length : best; }, 0);
  var anchor;
  if (options.id) {
    anchor = locate(parser, options.base, options.id, options.wire === true);
  } else {
    var b = bounds(base);
    anchor = { TOP: b.TOP, BOTTOM: b.BOTTOM, LEFT: b.LEFT, RIGHT: b.RIGHT };
  }
  var rows = base;
  var top = 0;
  var left = 0;
  var families = parser.wallfamilies;
  if (position === 'beside' || position === 'next' || position === 'nextto') {
    var atcol = anchor.RIGHT + 1;
    rows = insertcols(rows, atcol, gap + addW, families);
    top = anchor.TOP;
    left = atcol + gap;
  } else if (position === 'below') {
    var atrow = anchor.BOTTOM + 1;
    rows = insertrows(rows, atrow, gap + addH, families);
    top = atrow + gap;
    left = anchor.LEFT;
  } else if (position === 'above') {
    var atrow2 = anchor.TOP;
    rows = insertrows(rows, atrow2, gap + addH, families);
    top = atrow2;
    left = anchor.LEFT;
  } else {
    throw new Error('position must be above, beside or below, got "' + position + '"');
  }
  rows = overlay(rows, add, top, left);
  var wrap = options.id ? false : (options.frame !== false);
  return wrap ? wrapframe(rows) : rows.join('\n');
}

function validate(text, wire) {
  var parser = loadparser();
  if (wire === true) {
    try {
      parser.asciiwireplan(text);
      return { ok: true, errors: [], placed: 0, wanted: 0, emptyboxes: 0 };
    } catch (err) {
      return { ok: false, errors: design.diagnosticfromerror(err), placed: 0, wanted: 0, emptyboxes: 0 };
    }
  }
  var grid = parser.asciigrid(text);
  var tokens = grid.HEIGHT > 0 ? parser.asciitokens(grid) : [];
  var ids = [];
  tokens.forEach(function (token) {
    if (token.BRACKETED === true && ids.indexOf(token.TEXT) === -1) ids.push(token.TEXT);
  });
  try {
    var plan = parser.asciiplan(text, ids, { left: 0, top: 0, right: 8192, bottom: 8192 }, { rectify: 'container' });
    var errors = [];
    (plan.MISSING || []).forEach(function (item) {
      errors.push({ code: 'MISSING', message: 'id "' + String(item.ID) + '" is ' + String(item.REASON || 'absent') });
    });
    return { ok: errors.length === 0, errors: errors, placed: plan.PLACED, wanted: plan.WANTED, emptyboxes: (plan.EMPTYBOXES || []).length };
  } catch (err) {
    return { ok: false, errors: design.diagnosticfromerror(err), placed: 0, wanted: ids.length, emptyboxes: 0 };
  }
}

function parseargs(argv) {
  var out = { base: null, add: null, id: null, position: 'beside', gap: 1, wire: false, out: null, novalidate: false };
  var i = 0;
  function next() {
    i = i + 1;
    return i < argv.length ? argv[i] : '';
  }
  while (i < argv.length) {
    var arg = argv[i];
    if (arg === '--base') out.base = next();
    else if (arg === '--add') out.add = next();
    else if (arg === '--id') out.id = next();
    else if (arg === '--position') out.position = next();
    else if (arg === '--gap') out.gap = Number(next());
    else if (arg === '--wire') out.wire = true;
    else if (arg === '--out') out.out = next();
    else if (arg === '--novalidate') out.novalidate = true;
    else throw new Error('unknown option: ' + arg);
    i = i + 1;
  }
  return out;
}

function main(argv) {
  var options = parseargs(argv);
  if (options.base === null || options.add === null) {
    console.log('usage: node tools/boxcomposer.js --base a.txt --add b.txt [--position above|beside|below] [--id boxid] [--gap N] [--wire] [--out file]');
    return 1;
  }
  var baseText = fs.readFileSync(options.base, 'utf8');
  var addText = fs.readFileSync(options.add, 'utf8');
  var text = compose({ base: baseText, add: addText, id: options.id, position: options.position, gap: options.gap, wire: options.wire });
  var verdict = options.novalidate ? { ok: true, errors: [] } : validate(text, options.wire);
  if (options.out !== null) fs.writeFileSync(options.out, text + '\n');
  else console.log(text);
  if (verdict.ok === true) {
    console.error('PASS composed sheet accepted by the framework parser' + (options.wire ? ' (wire)' : ' (layout)')
      + (options.wire ? '' : ' placed ' + verdict.placed + '/' + verdict.wanted + ' frame-interior empty boxes ' + verdict.emptyboxes));
    return 0;
  }
  console.error('FAIL composed sheet rejected by the framework parser:');
  verdict.errors.forEach(function (error) {
    console.error('  ' + error.code + ': ' + error.message);
  });
  return 1;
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
  loadparser: loadparser,
  rowsOf: rowsOf,
  insertcols: insertcols,
  insertrows: insertrows,
  overlay: overlay,
  locate: locate,
  bounds: bounds,
  wrapframe: wrapframe,
  compose: compose,
  validate: validate
};
