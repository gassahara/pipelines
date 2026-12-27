var fs = require('fs');
var path = require('path');
var ROOT = path.join(__dirname, '..');

function loadjsdom() {
  var candidates = ['jsdom', path.join('/tmp/opencode/fit-test/node_modules', 'jsdom')];
  for (var i = 0; i < candidates.length; i += 1) {
    try { return require(candidates[i]).JSDOM; } catch (e) { }
  }
  console.log('FAIL fitcheck needs jsdom: npm install jsdom (or --prefix /tmp/opencode/fit-test)');
  process.exit(1);
}
var JSDOM = loadjsdom();

var FILES = ['core.js', 'parser.js', 'actors/mailactor.js', 'actors/runtimeactors.js', 'actors/renderactors.js', 'actors/renderactorhandlers.js', 'actors/layoutengine.js', 'actors/renderactor.js', 'factory/design.js', 'factory/ascii.js', 'actors/drawing.js', 'actors/composition.js'];

var PASS = 0;
var FAIL = 0;
function check(name, ok, detail) {
  if (ok) { PASS += 1; console.log('PASS ' + name); }
  else { FAIL += 1; console.log('FAIL ' + name + (detail ? ' :: ' + detail : '')); }
}

function load() {
  var dom = new JSDOM('<!doctype html><html><body><div id="approot"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true });
  var win = dom.window;
  FILES.forEach(function (name) {
    var full = path.join(ROOT, 'js', name);
    win.eval(fs.readFileSync(full, 'utf8'));
  });
  return win;
}

function rect(win, el, box) {
  el.getBoundingClientRect = function () {
    return { width: box.w, height: box.h, left: box.x, top: box.y, right: box.x + box.w, bottom: box.y + box.h, x: box.x, y: box.y };
  };
  Object.defineProperty(el, 'scrollWidth', { configurable: true, get: function () { return box.sw === undefined ? box.w : box.sw; } });
  Object.defineProperty(el, 'scrollHeight', { configurable: true, get: function () { return box.sh === undefined ? box.h : box.sh; } });
}

function sheet() {
  return [
    '+----------------------------------------------+',
    '| [board]                                      |',
    '|  +----------------+  +----------------+      |',
    '|  | [alpha]        |  | [beta]         |      |',
    '|  | autofit vertical|  | refit          |      |',
    '|  +----------------+  +----------------+      |',
    '|  +----------------+                          |',
    '|  | [gamma]        |                          |',
    '|  | autofit        |                          |',
    '|  +----------------+                          |',
    '+----------------------------------------------+'
  ].join('\n');
}

function main() {
  var win = load();
  check('framework loaded', typeof win.asciiwireplan === 'function' && typeof win.FITREGISTER === 'function' && typeof win.RELAYOUTPASS === 'function');

  var plan = win.asciiwireplan(sheet());
  check('grammar autofit axis', plan.BYID.alpha && plan.BYID.alpha.FIT.ABSENT === false && plan.BYID.alpha.FIT.ORDER === 'autofit' && plan.BYID.alpha.FIT.AXIS === 'vertical', JSON.stringify(plan.BYID.alpha && plan.BYID.alpha.FIT));
  check('grammar refit', plan.BYID.beta && plan.BYID.beta.FIT.ORDER === 'refit' && plan.BYID.beta.FIT.AXIS === '');
  check('grammar autofit default both', plan.BYID.gamma && plan.BYID.gamma.FIT.ORDER === 'autofit' && plan.BYID.gamma.FIT.AXIS === 'both');

  var threw = false;
  try {
    win.asciiwireplan([
      '+------------------+',
      '| [board]          |',
      '|  +------------+  |',
      '|  | [bad]      |  |',
      '|  | autofit    |  |',
      '|  | refit      |  |',
      '|  +------------+  |',
      '+------------------+'
    ].join('\n'));
  } catch (e) { threw = String(e.message).indexOf('WIRE_FIT') !== -1 || String(e.message).indexOf('dynamic orders') !== -1; }
  check('grammar refuses two orders', threw);

  var constants = win.makecompilerconstants({});
  var wireblock = win.makeblock('wiresheet', 'wire', null, { diagram: sheet(), objectname: 'wireout', outputs: { wireout: 'object' } });
  var compiled = win.compileblock(wireblock, {}, constants, {});
  check('wire block compiles', typeof compiled === 'function');
  var generated = compiled({});
  check('wire block runs', generated && typeof generated.then === 'function');

  var stage = win.getref('board');
  var fitblocks = stage && Array.isArray(stage.elements) ? stage.elements.filter(function (b) {
    return b.element === 'BLOCK' && b.type === 'domquery' && b.command && b.command.COMMAND === 'fitmonitor';
  }) : [];
  check('generator emits one fitmonitor per labelled box', fitblocks.length === 3, 'count ' + fitblocks.length);
  var alphafitblock = fitblocks.filter(function (b) { return b.command.properties.id === 'alpha'; })[0];
  check('fitmonitor carries order and axis', !!alphafitblock && alphafitblock.command.properties.order === 'autofit' && alphafitblock.command.properties.axis === 'vertical');

  var plain = win.asciiwireplan([
    '+------------------+',
    '| [plain]          |',
    '|  +------------+  |',
    '|  | [leaf]      |  |',
    '|  +------------+  |',
    '+------------------+'
  ].join('\n'));
  var plainfit = plain.BOXES.filter(function (b) { return b.FIT && b.FIT.ABSENT === false; });
  check('order-free sheet has no fit orders', plainfit.length === 0);

  var domq = win.makeblock('alphafit', 'domquery', null, { command: { COMMAND: 'fitmonitor', properties: { id: 'alpha', order: 'autofit', axis: 'vertical' } }, inputs: [], outputs: { alphafit: 'object' } });
  var domqok = true;
  try { win.compileblock(domq, {}, constants, {}); } catch (e) { domqok = false; }
  check('fitmonitor domquery compiles', domqok);

  var badprop = win.makeblock('badfit', 'domquery', null, { command: { COMMAND: 'fitmonitor', properties: { id: 'alpha', order: 'autofit', bogus: 1 } }, inputs: [], outputs: { badfit: 'object' } });
  var refused = false;
  try { win.compileblock(badprop, {}, constants, {}); } catch (e) { refused = String(e.message).indexOf('bogus') !== -1; }
  check('fitmonitor rejects unknown property', refused);

  var reg = win.RENDERHANDLER_FITMONITOR({}, { ID: 'alpha', ORDER: 'autofit', AXIS: 'vertical' });
  check('register handler applied', reg.RESPONSE.APPLIED === true && win.FITMONITOR.alpha && win.FITMONITOR.alpha.AXIS === 'vertical');
  var badreg = win.RENDERHANDLER_FITMONITOR({}, { ID: 'x', ORDER: 'nope', AXIS: '' });
  check('register refuses unknown order', badreg.RESPONSE.APPLIED === false);

  var CTX = { VIEWPORTWIDTH: 1000, VIEWPORTHEIGHT: 800 };
  var doc = win.document;
  var host = doc.getElementById('approot');

  var af = doc.createElement('div');
  af.id = 'af';
  host.appendChild(af);
  rect(win, af, { x: 0, y: 0, w: 100, h: 80, sw: 300, sh: 500 });
  win.FITREGISTER('af', 'autofit', 'both');
  var afres = win.FITAUTOFIT(af, 'both', CTX);
  check('autofit both sets content px', af.style.width === '300px' && af.style.height === '500px', af.style.width + '/' + af.style.height);

  var ah = doc.createElement('div');
  ah.id = 'ah';
  host.appendChild(ah);
  rect(win, ah, { x: 900, y: 0, w: 100, h: 80, sw: 400, sh: 200 });
  var ahres = win.FITAUTOFIT(ah, 'horizontal', CTX);
  check('autofit horizontal clamps to viewport', ah.style.width === '100px', ah.style.width);

  var av = doc.createElement('div');
  av.id = 'av';
  host.appendChild(av);
  rect(win, av, { x: 0, y: 0, w: 100, h: 80, sw: 100, sh: 600 });
  win.FITAUTOFIT(av, 'vertical', CTX);
  check('autofit vertical grows to content', av.style.height === '600px', av.style.height);

  var parent = doc.createElement('div');
  parent.id = 'refitparent';
  host.appendChild(parent);
  var box = doc.createElement('div');
  box.id = 'rbox';
  box.style.position = 'absolute';
  parent.appendChild(box);
  rect(win, box, { x: 0, y: 0, w: 200, h: 200, sw: 200, sh: 400 });
  var below = doc.createElement('div');
  below.id = 'rbelow';
  below.style.position = 'absolute';
  below.style.top = '200px';
  parent.appendChild(below);
  rect(win, below, { x: 0, y: 200, w: 200, h: 100 });
  win.FITREGISTER('rbox', 'refit', '');
  var rres = win.FITREFIT(box, CTX);
  check('refit grows to content height', box.style.height === '400px', box.style.height);
  check('refit pushes below sibling down', below.style.top === '400px', below.style.top);
  check('refit reports actions', rres.KEPT === true && rres.ACTIONS.join(',').indexOf('push-down:rbelow') !== -1, JSON.stringify(rres.ACTIONS));

  var parent2 = doc.createElement('div');
  parent2.id = 'refitparent2';
  host.appendChild(parent2);
  var box2 = doc.createElement('div');
  box2.id = 'rbox2';
  box2.style.position = 'absolute';
  parent2.appendChild(box2);
  rect(win, box2, { x: 0, y: 0, w: 200, h: 200, sw: 500, sh: 200 });
  var beside = doc.createElement('div');
  beside.id = 'rbeside';
  beside.style.position = 'absolute';
  parent2.appendChild(beside);
  rect(win, beside, { x: 200, y: 0, w: 200, h: 200 });
  win.FITREGISTER('rbox2', 'refit', '');
  win.FITREGISTER('rbeside', 'refit', '');
  var rres2 = win.FITREFIT(box2, CTX);
  check('refit reflows beside sibling below when both refit', rres2.ACTIONS.join(',').indexOf('reflow-below:rbeside') !== -1, JSON.stringify(rres2.ACTIONS));

  win.FITREGISTER('af', 'autofit', 'both');
  var report = win.RELAYOUTPASS('approot', { correct: false }, CTX);
  var found = (report.MONITORFIT || []).filter(function (m) { return m.ELEMENT === 'af'; })[0];
  check('relayout pass runs monitor fit', !!found && found.KEPT === true, JSON.stringify(report.MONITORFIT));

  console.log('RESULT fitcheck pass ' + PASS + ' fail ' + FAIL);
  return FAIL === 0 ? 0 : 1;
}

process.exit(main());
