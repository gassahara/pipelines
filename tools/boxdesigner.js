var fs = require('fs');
var bridge = require('./asciibridge.js');

function trimtext(value) {
  var text = String(value);
  var start = 0;
  var end = text.length;
  while (start < end && (text.charAt(start) === ' ' || text.charAt(start) === '\t')) start = start + 1;
  while (end > start && (text.charAt(end - 1) === ' ' || text.charAt(end - 1) === '\t')) end = end - 1;
  return text.slice(start, end);
}

function alldigits(text) {
  if (text.length === 0) return false;
  var i = 0;
  while (i < text.length) {
    var ch = text.charAt(i);
    if (!(ch >= '0' && ch <= '9')) return false;
    i = i + 1;
  }
  return true;
}

function markerspec(value, open, close) {
  if (value === undefined || value === null) return '';
  var text = trimtext(value);
  if (text.length === 0) return '';
  if (text.charAt(0) === open && text.charAt(text.length - 1) === close) {
    text = trimtext(text.slice(1, text.length - 1));
  }
  var unit = '';
  var number = text;
  if (text.length > 1 && text.charAt(text.length - 1) === '%') {
    unit = '%';
    number = text.slice(0, text.length - 1);
  } else if (text.length > 2 && text.slice(text.length - 2) === 'px') {
    unit = 'px';
    number = text.slice(0, text.length - 2);
  } else {
    throw new Error('dimension must be NN% or NNpx, got: ' + String(value));
  }
  if (alldigits(number) !== true || Number(number) <= 0) {
    throw new Error('dimension must be a positive number with % or px, got: ' + String(value));
  }
  return open + number + unit + close;
}

function repeat(text, count) {
  var out = '';
  var i = 0;
  while (i < count) {
    out = out + text;
    i = i + 1;
  }
  return out;
}

function normalizelines(text) {
  var lines = String(text === undefined || text === null ? '' : text).split('\n');
  var last = lines.length;
  while (last > 0 && lines[last - 1].length === 0) last = last - 1;
  var out = [];
  var i = 0;
  while (i < last) {
    var line = lines[i];
    if (line.length > 0 && line.charAt(line.length - 1) === '\r') line = line.slice(0, line.length - 1);
    out.push(line);
    i = i + 1;
  }
  if (out.length === 0) out.push('');
  return out;
}

function stampline(stamp) {
  var K = bridge.constants();
  if (typeof stamp === 'string') return '"' + trimtext(stamp);
  var kind = trimtext(stamp.kind || '');
  if (K.ASCIIWIREELEMENTS.indexOf(kind) === -1) {
    throw new Error('stamp kind "' + kind + '" is not an element: the language draws ' + K.ASCIIWIREELEMENTS.join(', '));
  }
  var face = trimtext(stamp.text || '');
  if (K.ASCIIWIRETEXTKINDS.indexOf(kind) !== -1 && face.length === 0) {
    throw new Error('a stamped "' + kind + '" states face text');
  }
  var allowed = K.ASCIIWIRESTAMPATTRS[kind] || [];
  var attrs = stamp.attrs && typeof stamp.attrs === 'object' ? stamp.attrs : {};
  var parts = [];
  Object.keys(attrs).forEach(function (key) {
    if (allowed.indexOf(key) === -1) {
      throw new Error('stamp "' + kind + '" does not take attribute "' + key + '": it allows ' + (allowed.join(', ') || 'none'));
    }
    parts.push(key + '=' + trimtext(attrs[key]));
  });
  if (kind === 'label' && attrs.for === undefined) throw new Error('a stamped label states for=boxid');
  if (kind === 'select' && attrs.options === undefined) throw new Error('a stamped select states options=chainname');
  return '"' + kind + ':' + face + (parts.length > 0 ? ' ' + parts.join(' ') : '');
}

function portallines(portal) {
  var K = bridge.constants();
  var list = Array.isArray(portal) ? portal : [portal];
  return list.map(function (p) {
    if (typeof p === 'string') return '@ ' + trimtext(p);
    var name = trimtext(p.name || '');
    if (name.length === 0) throw new Error('a portal states a lowercase name');
    if (p.variable !== undefined) {
      var interval = Number(p.interval);
      if (!isFinite(interval) || interval <= 0) throw new Error('a variable portal states a positive interval in ms');
      return '@ ' + name + ' ' + trimtext(p.variable) + ' every ' + interval;
    }
    var event = trimtext(p.event || '');
    if (K.ASCIIWIRETRIGGERS.indexOf(event) === -1) {
      throw new Error('portal event "' + event + '" is unknown: elements fire ' + K.ASCIIWIRETRIGGERS.join(', '));
    }
    return '@ ' + name + ' ' + event;
  });
}

function fitline(fit, axis) {
  var K = bridge.constants();
  var order = trimtext(fit);
  if (K.ASCIIWIREORDERS.indexOf(order) === -1) {
    throw new Error('fit order "' + order + '" is unknown: the language knows ' + K.ASCIIWIREORDERS.join(', '));
  }
  if (axis === undefined || axis === null || trimtext(axis).length === 0) return order;
  var ax = trimtext(axis);
  if (K.ASCIIWIREAXES.indexOf(ax) === -1) {
    throw new Error('fit axis "' + ax + '" is unknown: the language knows ' + K.ASCIIWIREAXES.join(', '));
  }
  if (order !== 'autofit') throw new Error('only autofit states an axis');
  return order + ' ' + ax;
}

function boxdesign(text, options) {
  var opts = options && typeof options === 'object' ? options : {};
  var id = opts.id === undefined || opts.id === null ? '' : trimtext(opts.id);
  if (id.indexOf('[') !== -1 || id.indexOf(']') !== -1) {
    throw new Error('id must not contain brackets');
  }
  var width = markerspec(opts.width, '<', '>');
  var height = markerspec(opts.height, '{', '}');
  var pad = (typeof opts.pad === 'number' && isFinite(opts.pad) && opts.pad >= 0) ? Math.floor(opts.pad) : 2;
  var vpad = (typeof opts.vpad === 'number' && isFinite(opts.vpad) && opts.vpad >= 0) ? Math.floor(opts.vpad) : 1;
  var content = normalizelines(text);
  if (text === undefined || text === null || String(text).length === 0) content = [];
  if (opts.stamp) content.push(stampline(opts.stamp));
  if (opts.portal) portallines(opts.portal).forEach(function (line) { content.push(line); });
  if (opts.float === true) content.push('float');
  if (opts.fit) content.push(fitline(opts.fit, opts.axis));
  if (content.length === 0) content.push('');
  var wall = opts.board === true ? '=' : '-';
  var header = '';
  if (id.length > 0 || height.length > 0) {
    header = (height.length > 0 ? height + '  ' : '') + (id.length > 0 ? '[' + id + ']' : '');
  }
  var longest = 0;
  content.forEach(function (line) {
    if (line.length > longest) longest = line.length;
  });
  var innerwidth = longest + pad + pad;
  if (header.length > innerwidth) innerwidth = header.length;
  var inner = repeat(' ', innerwidth);
  var rows = [];
  var topwidth = innerwidth - width.length;
  rows.push('+' + width + repeat(wall, topwidth) + '+');
  if (header.length > 0) {
    rows.push('|' + header + inner.slice(header.length) + '|');
  }
  var v = 0;
  while (v < vpad) {
    rows.push('|' + inner + '|');
    v = v + 1;
  }
  content.forEach(function (line) {
    var right = innerwidth - pad - line.length;
    rows.push('|' + repeat(' ', pad) + line + repeat(' ', right) + '|');
  });
  v = 0;
  while (v < vpad) {
    rows.push('|' + inner + '|');
    v = v + 1;
  }
  rows.push('+' + repeat(wall, innerwidth) + '+');
  return rows.join('\n');
}

function portalnames(text) {
  var names = [];
  normalizelines(text).forEach(function (line) {
    var chars = line.split('');
    chars.forEach(function (ch, i) {
      if (ch !== '@') return;
      var rest = trimtext(line.slice(i + 1));
      var name = rest.split(' ')[0];
      if (name.length > 0 && names.indexOf(name) === -1) names.push(name);
    });
  });
  return names;
}

function enclosingboard(inner, boardid, refs) {
  var content = inner + (refs.length > 0 ? '\n' + refs.map(function (n) { return '? ' + n; }).join('\n') : '');
  return boxdesign(content, { id: boardid, board: true, pad: 1, vpad: 0 });
}

function verifybox(text, options) {
  var opts = options && typeof options === 'object' ? options : {};
  var clean = bridge.normalizetext(text);
  var names = portalnames(clean);
  var isboard = opts.board === true;
  var wrapped = isboard ? clean : enclosingboard(clean, opts.checkid || 'check', names);
  var verdict = bridge.verifywire(wrapped);
  var guidance = [];
  if (!isboard && names.length > 0) {
    guidance.push('the card opens portal(s) ' + names.join(', ') + ': the enclosing section must reference each with "? ' + names.join('", "? ') + '" (the wiring composer places these at board scope)');
  }
  var tokens = bridge.asciitokens(bridge.asciigrid(clean));
  var hasfixed = tokens.some(function (t) { return t.TEXT === 'fixed'; });
  if (hasfixed === true && clean.indexOf('<') === -1) {
    guidance.push('fit is fixed, so the card must declare width and height (--width/--height): a fixed card is an anchor with specified dimensions');
  }
  if (verdict.ok !== true) {
    verdict.errors.forEach(function (e) { guidance.push(e.code + ': ' + e.message); });
  }
  return { ok: verdict.ok, verdict: verdict, references: names, guidance: guidance, wrapped: wrapped };
}

function parseargs(argv) {
  var out = { text: null, file: null, id: null, width: null, height: null, pad: null, vpad: null, out: null,
    board: false, stamp: null, portal: null, float: false, fit: null, axis: null, novalidate: false };
  var i = 0;
  function next() { i = i + 1; return i < argv.length ? argv[i] : ''; }
  while (i < argv.length) {
    var arg = argv[i];
    if (arg === '--text') out.text = next();
    else if (arg === '--file') out.file = next();
    else if (arg === '--id') out.id = next();
    else if (arg === '--width') out.width = next();
    else if (arg === '--height') out.height = next();
    else if (arg === '--pad') out.pad = Number(next());
    else if (arg === '--vpad') out.vpad = Number(next());
    else if (arg === '--board') out.board = true;
    else if (arg === '--stamp') out.stamp = next();
    else if (arg === '--portal') out.portal = next();
    else if (arg === '--float') out.float = true;
    else if (arg === '--fit') out.fit = next();
    else if (arg === '--axis') out.axis = next();
    else if (arg === '--out') out.out = next();
    else if (arg === '--novalidate') out.novalidate = true;
    else throw new Error('unknown option: ' + arg);
    i = i + 1;
  }
  return out;
}

function main(argv) {
  var args = parseargs(argv);
  var text = '';
  if (args.file !== null) text = fs.readFileSync(args.file, 'utf8');
  else if (args.text !== null) text = args.text;
  else if (!args.stamp && !args.portal && !args.float && !args.fit) text = fs.readFileSync(0, 'utf8');
  var opts = {};
  if (args.id !== null) opts.id = args.id;
  if (args.width !== null) opts.width = args.width;
  if (args.height !== null) opts.height = args.height;
  if (args.pad !== null) opts.pad = args.pad;
  if (args.vpad !== null) opts.vpad = args.vpad;
  if (args.board === true) opts.board = true;
  if (args.stamp !== null) opts.stamp = args.stamp;
  if (args.portal !== null) opts.portal = args.portal;
  if (args.float === true) opts.float = true;
  if (args.fit !== null) opts.fit = args.fit;
  if (args.axis !== null) opts.axis = args.axis;
  var result = boxdesign(text, opts);
  if (args.out !== null) fs.writeFileSync(args.out, result + '\n');
  else console.log(result);
  if (args.novalidate === true) return 0;
  var haswire = !!(args.stamp || args.portal || args.float || args.fit);
  if (haswire || args.board === true) {
    var check = verifybox(result, { board: args.board === true });
    check.guidance.forEach(function (g) { console.error('GUIDE ' + g); });
    if (check.ok === true) {
      console.error('PASS card accepted by the framework parser (wire' + (check.references.length > 0 ? ', section references ' + check.references.join(', ') : '') + ')');
      return 0;
    }
    console.error('FAIL card rejected by the framework parser');
    return 1;
  }
  var layout = bridge.verifylayout(result);
  if (layout.ok === true) {
    console.error('PASS box accepted by the framework parser (layout) placed ' + layout.placed + '/' + layout.wanted.length);
    return 0;
  }
  console.error('FAIL box rejected by the framework parser:');
  layout.errors.forEach(function (e) { console.error('  ' + e.code + ': ' + e.message); });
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
  boxdesign: boxdesign,
  markerspec: markerspec,
  normalizelines: normalizelines,
  stampline: stampline,
  portallines: portallines,
  fitline: fitline,
  portalnames: portalnames,
  verifybox: verifybox
};