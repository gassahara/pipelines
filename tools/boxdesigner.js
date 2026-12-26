var fs = require('fs');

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
  rows.push('+' + width + repeat('-', topwidth) + '+');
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
  rows.push('+' + repeat('-', innerwidth) + '+');
  return rows.join('\n');
}

function parseargs(argv) {
  var out = { text: null, file: null, id: null, width: null, height: null, pad: null, vpad: null, out: null };
  var i = 0;
  while (i < argv.length) {
    var arg = argv[i];
    if (arg === '--text') {
      i = i + 1;
      out.text = i < argv.length ? argv[i] : '';
    } else if (arg === '--file') {
      i = i + 1;
      out.file = i < argv.length ? argv[i] : null;
    } else if (arg === '--id') {
      i = i + 1;
      out.id = i < argv.length ? argv[i] : '';
    } else if (arg === '--width') {
      i = i + 1;
      out.width = i < argv.length ? argv[i] : '';
    } else if (arg === '--height') {
      i = i + 1;
      out.height = i < argv.length ? argv[i] : '';
    } else if (arg === '--pad') {
      i = i + 1;
      out.pad = i < argv.length ? Number(argv[i]) : null;
    } else if (arg === '--vpad') {
      i = i + 1;
      out.vpad = i < argv.length ? Number(argv[i]) : null;
    } else if (arg === '--out') {
      i = i + 1;
      out.out = i < argv.length ? argv[i] : null;
    } else {
      throw new Error('unknown option: ' + arg);
    }
    i = i + 1;
  }
  return out;
}

function main(argv) {
  var args = parseargs(argv);
  var text = null;
  if (args.file !== null) text = fs.readFileSync(args.file, 'utf8');
  else if (args.text !== null) text = args.text;
  else text = fs.readFileSync(0, 'utf8');
  var opts = {};
  if (args.id !== null) opts.id = args.id;
  if (args.width !== null) opts.width = args.width;
  if (args.height !== null) opts.height = args.height;
  if (args.pad !== null) opts.pad = args.pad;
  if (args.vpad !== null) opts.vpad = args.vpad;
  var result = boxdesign(text, opts);
  if (args.out !== null) {
    fs.writeFileSync(args.out, result + '\n', 'utf8');
  } else {
    console.log(result);
  }
  return 0;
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
  normalizelines: normalizelines
};
