var fs = require('fs');
var bridge = require('./asciibridge.js');
var boxdesigner = require('./boxdesigner.js');
var boxcomposer = require('./boxcomposer.js');

function trimtext(value) {
  var text = String(value === undefined || value === null ? '' : value);
  var start = 0;
  var end = text.length;
  while (start < end && (text.charAt(start) === ' ' || text.charAt(start) === '\t')) start = start + 1;
  while (end > start && (text.charAt(end - 1) === ' ' || text.charAt(end - 1) === '\t')) end = end - 1;
  return text.slice(start, end);
}

function drawbox(box) {
  var content = box.content === undefined || box.content === null ? '' : String(box.content);
  if (box.write) {
    var w = box.write;
    var line = ') ' + trimtext(w.name);
    if (Array.isArray(w.from) && w.from.length > 0) line += ' from ' + w.from.join(' ');
    content = content.length > 0 ? content + '\n' + line : line;
  }
  var opts = { id: box.id, pad: box.pad === undefined ? 1 : box.pad, vpad: box.vpad === undefined ? 0 : box.vpad };
  if (box.width) opts.width = box.width;
  if (box.height) opts.height = box.height;
  if (box.stamp) opts.stamp = box.stamp;
  if (box.portal) opts.portal = box.portal;
  if (box.fit) opts.fit = box.fit;
  if (box.axis) opts.axis = box.axis;
  if (box.float === true) opts.float = true;
  return boxdesigner.boxdesign(content, opts);
}

function arrangeboxes(boxes, position, gap) {
  var drawn = boxes.map(drawbox);
  if (drawn.length === 0) return '';
  var acc = drawn[0];
  var i = 1;
  while (i < drawn.length) {
    acc = boxcomposer.compose({ base: acc, add: drawn[i], position: position, gap: gap, frame: false });
    i = i + 1;
  }
  return acc;
}

function behaviorline(item) {
  var kind = item.kind;
  if (kind === 'fn') {
    var f = '$ ' + trimtext(item.name);
    if (Array.isArray(item.in) && item.in.length > 0) f += ' (in ' + item.in.join(' ') + ')';
    if (Array.isArray(item.out) && item.out.length > 0) f += ' (out ' + item.out.join(' ') + ')';
    return f;
  }
  if (kind === 'write') {
    var w = ') ' + trimtext(item.name);
    if (Array.isArray(item.from) && item.from.length > 0) w += ' from ' + item.from.join(' ');
    if (item.on) w += ' on ' + trimtext(item.on);
    return w;
  }
  if (kind === 'call') {
    var c = '( ' + trimtext(item.route);
    if (item.method) c += ' ' + trimtext(item.method);
    if (item.as) c += ' as ' + trimtext(item.as);
    return c;
  }
  if (kind === 'attach') {
    var a = '& ' + trimtext(item.name);
    if (item.on) a += ' on ' + trimtext(item.on);
    return a;
  }
  throw new Error('behavior kind "' + String(kind) + '" is unknown: fn, write, call, attach');
}

function collectportals(spec) {
  var names = [];
  function add(name) { if (name && names.indexOf(name) === -1) names.push(name); }
  (spec.boxes || []).forEach(function (box) {
    if (!box.portal) return;
    var list = Array.isArray(box.portal) ? box.portal : [box.portal];
    list.forEach(function (p) { add(typeof p === 'string' ? trimtext(p).split(' ')[0] : trimtext(p.name)); });
  });
  (spec.portals || []).forEach(function (p) { add(trimtext(p.name)); });
  return names;
}

function sectionlines(spec) {
  var lines = [];
  var arrangement = arrangeboxes(spec.boxes || [], spec.position || 'below', spec.gap === undefined ? 1 : spec.gap);
  if (arrangement.length > 0) lines.push(arrangement);
  (spec.portals || []).forEach(function (p) {
    lines.push('@ ' + trimtext(p.name) + ' ' + trimtext(p.variable) + ' every ' + Number(p.interval));
  });
  var behavior = spec.behavior || [];
  var gates = collectportals(spec);
  behavior.filter(function (b) { return (b.gate || 'boot') === 'boot'; }).forEach(function (b) {
    lines.push(behaviorline(b));
  });
  gates.forEach(function (name) {
    lines.push('? ' + name);
    behavior.filter(function (b) { return (b.gate || 'boot') === name; }).forEach(function (b) {
      lines.push(behaviorline(b));
    });
  });
  if (spec.polish) {
    if (spec.polish.gap !== undefined) lines.push('^ gap ' + Number(spec.polish.gap));
    if (spec.polish.theme) lines.push('% ' + trimtext(spec.polish.theme));
  }
  return lines.join('\n');
}

function composewire(spec) {
  if (!spec || typeof spec !== 'object') throw new Error('composewire states a section spec');
  var id = trimtext(spec.id);
  if (id.length === 0) throw new Error('the section states a board id');
  var interior = sectionlines(spec);
  var opts = { id: id, board: true, pad: 1, vpad: 0 };
  if (spec.width) opts.width = spec.width;
  if (spec.height) opts.height = spec.height;
  var design = boxdesigner.boxdesign(interior, opts);
  var exports = Array.isArray(spec.exports) ? spec.exports : [];
  var verdict = bridge.verifywire(design, exports);
  var guidance = [];
  var preview = null;
  var refs = null;
  if (verdict.ok === true) {
    try {
      preview = bridge.generate(design, spec.spec || null, exports);
      refs = preview.sections.map(function (s) {
        return { section: s.section, board: s.board, polish: s.haspolish ? s.polish : null, portals: s.portals };
      });
    } catch (err) {
      guidance.push('the design binds but generation needs more: ' + String(err && err.message ? err.message : err));
    }
  } else {
    verdict.errors.forEach(function (e) { guidance.push(e.code + ': ' + e.message); });
    var missing = verdict.errors.filter(function (e) { return e.code === 'WIRE_REF'; });
    if (missing.length > 0) {
      guidance.push('declare the exported writers/fns in spec.exports ({name, type, inputs, outputs, objectname}) so the real parser can bind the routing');
    }
  }
  return { design: design, ok: verdict.ok, verdict: verdict, preview: preview, refs: refs, guidance: guidance };
}

function main(argv) {
  var specfile = null;
  var out = null;
  var i = 0;
  function next() { i = i + 1; return i < argv.length ? argv[i] : ''; }
  while (i < argv.length) {
    var arg = argv[i];
    if (arg === '--spec') specfile = next();
    else if (arg === '--out') out = next();
    else throw new Error('unknown option: ' + arg);
    i = i + 1;
  }
  if (specfile === null) {
    console.log('usage: node tools/wirecomposer.js --spec section.json [--out design.txt]');
    return 1;
  }
  var spec = JSON.parse(fs.readFileSync(specfile, 'utf8'));
  var result = composewire(spec);
  if (out !== null) fs.writeFileSync(out, result.design + '\n');
  else console.log(result.design);
  result.guidance.forEach(function (g) { console.error('GUIDE ' + g); });
  if (result.ok !== true) {
    console.error('FAIL wiring design rejected by the framework parser');
    return 1;
  }
  console.error('PASS wiring design accepted by the framework parser (wire)');
  (result.refs || []).forEach(function (r) {
    console.error('SECTION ' + r.section + ' board=' + r.board + (r.polish ? ' polish=' + r.polish : '') + (r.portals.length > 0 ? ' portals=' + r.portals.join(', ') : ''));
    console.error('  run stages: makestageref(\'run' + r.section + '\', \'' + r.section + '\')'
      + (r.polish ? ', makestageref(\'runpolish\', \'' + r.polish + '\')' : '')
      + r.portals.map(function (p) { return ', makestageref(\'runportal\', \'' + p + '\')'; }).join(''));
  });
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
  composewire: composewire,
  drawbox: drawbox,
  arrangeboxes: arrangeboxes,
  behaviorline: behaviorline,
  collectportals: collectportals,
  sectionlines: sectionlines
};