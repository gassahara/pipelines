var fs = require('fs');
var path = require('path');
var composer = require('./boxcomposer.js');
var boxdesigner = require('./boxdesigner.js');

function repeat(ch, count) {
  var out = '';
  function fill(i) {
    if (i >= count) return out;
    out = out + ch;
    return fill(i + 1);
  }
  return fill(0);
}

function pct(value) {
  if (value === undefined || value === null || value === '') return '';
  var text = String(value);
  if (text.charAt(text.length - 1) === '%') text = text.slice(0, text.length - 1);
  var n = Number(text);
  if (!isFinite(n) || n < 0) throw new Error('dimension must be a non-negative percentage, got "' + String(value) + '"');
  return n;
}

function arrange(cards, position, gap) {
  var acc = cards[0];
  var i = 1;
  while (i < cards.length) {
    acc = composer.compose({ base: acc, add: cards[i], position: position, gap: gap, frame: false });
    i = i + 1;
  }
  return acc;
}

function board(options) {
  var cards = options.cards.map(function (text) { return composer.rowsOf(text).join('\n'); });
  var arrangement = cards.length === 1 ? cards[0] : arrange(cards, options.position || 'beside', options.gap);
  var opts = { id: options.id, pad: 1, vpad: 0 };
  if (options.width) opts.width = options.width;
  if (options.height) opts.height = options.height;
  return boxdesigner.boxdesign(arrangement, opts);
}

function subboardrows(width, height, id, wtoken, htoken, cardsText) {
  var wmark = wtoken ? '<' + wtoken + '%>' : '';
  var hmark = htoken ? '{' + htoken + '%}' : '';
  var head = hmark + (hmark && id ? '  ' : '') + (id ? '[' + id + ']' : '');
  var cardrows = cardsText ? composer.rowsOf(cardsText) : [];
  var longest = head.length;
  cardrows.forEach(function (r) { if (r.length > longest) longest = r.length; });
  var inner = Math.max(width - 2, longest);
  var w = inner + 2;
  var h = Math.max(height, cardrows.length + 3);
  var top = '+' + wmark + repeat('=', inner - wmark.length) + '+';
  var bottom = '+' + repeat('=', inner) + '+';
  var rows = [top];
  function line(content) {
    var grown = content;
    function fill() {
      if (grown.length >= inner) return grown;
      grown = grown + ' ';
      return fill();
    }
    rows.push('|' + fill() + '|');
  }
  line(head);
  cardrows.forEach(function (r) { line(r); });
  while (rows.length < h - 1) line('');
  rows.push(bottom);
  return rows;
}

function subboard(options) {
  var parser = composer.loadparser();
  var base = composer.rowsOf(options.base);
  var b = composer.bounds(base);
  if (b.TOP === -1) throw new Error('the base design carries no board frame');
  var innerLeft = b.LEFT + 1;
  var innerTop = b.TOP + 1;
  var innerW = b.RIGHT - b.LEFT - 1;
  var innerH = b.BOTTOM - b.TOP - 1;
  var x = pct(options.x) || 0;
  var y = pct(options.y) || 0;
  var wp = pct(options.width);
  var hp = pct(options.height);
  if (!wp || !hp) throw new Error('a sub-board states width and height percentages');
  var subW = Math.round(wp * innerW / 100);
  var subH = Math.round(hp * innerH / 100);
  var subLeft = innerLeft + Math.round(x * innerW / 100);
  var subTop = innerTop + Math.round(y * innerH / 100);
  var rows = subboardrows(subW, subH, options.id, wp, hp, options.cards);
  var collision = null;
  rows.forEach(function (line, r) {
    line.split('').forEach(function (ch, c) {
      if (ch === ' ') return;
      var target = base[subTop + r];
      var existing = target ? target.charAt(subLeft + c) : ' ';
      if (existing && existing !== ' ' && collision === null) {
        collision = 'line ' + (subTop + r + 1) + ' character ' + (subLeft + c + 1);
      }
    });
  });
  if (collision !== null) {
    throw new Error('the sub-board "' + options.id + '" rectangle overlaps existing content at ' + collision
      + '; place it in free space or enlarge the board');
  }
  var out = composer.overlay(base, rows, subTop, subLeft);
  return out.join('\n');
}

function parseargs(argv) {
  var out = { mode: 'board', cards: [], base: null, id: null, position: 'beside', gap: 1, width: null, height: null, x: null, y: null, out: null, wire: false, novalidate: false };
  var i = 0;
  function next() {
    i = i + 1;
    return i < argv.length ? argv[i] : '';
  }
  while (i < argv.length) {
    var arg = argv[i];
    if (arg === '--subboard') out.mode = 'subboard';
    else if (arg === '--cards') out.cards = next().split(',').filter(function (s) { return s.length > 0; });
    else if (arg === '--base') out.base = next();
    else if (arg === '--id') out.id = next();
    else if (arg === '--position') out.position = next();
    else if (arg === '--gap') out.gap = Number(next());
    else if (arg === '--width') out.width = next();
    else if (arg === '--height') out.height = next();
    else if (arg === '--x') out.x = next();
    else if (arg === '--y') out.y = next();
    else if (arg === '--out') out.out = next();
    else if (arg === '--wire') out.wire = true;
    else if (arg === '--novalidate') out.novalidate = true;
    else throw new Error('unknown option: ' + arg);
    i = i + 1;
  }
  return out;
}

function main(argv) {
  var options = parseargs(argv);
  var text;
  if (options.mode === 'subboard') {
    if (options.base === null || options.id === null) {
      console.log('usage: node tools/boarddesigner.js --subboard --base board.txt --id subid --x NN% --y NN% --width NN% --height NN% [--cards c.txt] [--out file]');
      return 1;
    }
    text = subboard({
      base: fs.readFileSync(options.base, 'utf8'),
      id: options.id, x: options.x, y: options.y, width: options.width, height: options.height,
      cards: options.cards.length > 0 ? fs.readFileSync(options.cards[0], 'utf8') : null
    });
  } else {
    if (options.cards.length === 0 || options.id === null) {
      console.log('usage: node tools/boarddesigner.js --cards a.txt,b.txt [--position beside|above|below] --id boardid [--width NN%] [--height NN%] [--gap N] [--out file]');
      return 1;
    }
    text = board({
      cards: options.cards.map(function (f) { return fs.readFileSync(f, 'utf8'); }),
      id: options.id, position: options.position, gap: options.gap, width: options.width, height: options.height
    });
  }
  var verdict = options.novalidate ? { ok: true, errors: [], placed: 0, wanted: 0, emptyboxes: 0 } : composer.validate(text, options.wire);
  if (options.out !== null) fs.writeFileSync(options.out, text + '\n');
  else console.log(text);
  if (verdict.ok === true) {
    var mode = verdict.mode === 'wire' ? 'wire' : 'layout';
    console.error('PASS board design accepted by the framework parser (' + mode + ')'
      + (mode === 'wire' ? ' sections ' + JSON.stringify(verdict.sections) : ' placed ' + verdict.placed + '/' + verdict.wanted));
    return 0;
  }
  console.error('FAIL board design rejected by the framework parser:');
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
  board: board,
  subboard: subboard,
  subboardrows: subboardrows,
  arrange: arrange
};
