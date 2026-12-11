var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = process.env.BOOTSIM_ROOT ? path.resolve(process.env.BOOTSIM_ROOT) : path.resolve(__dirname, '../../');
var JSDIR = path.join(ROOT, 'js');

function element() {
  var el = {
    style: {}, dataset: {}, children: [], childNodes: [],
    classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } },
    appendChild: function (c) { el.children.push(c); return c; },
    insertBefore: function (c) { el.children.push(c); return c; },
    removeChild: function () {}, setAttribute: function () {}, getAttribute: function () { return null; },
    removeAttribute: function () {}, addEventListener: function () {}, removeEventListener: function () {},
    querySelector: function () { return null; }, querySelectorAll: function () { return []; },
    getBoundingClientRect: function () { return { top: 0, left: 0, width: 0, height: 0, bottom: 0, right: 0 }; },
    focus: function () {}, click: function () {}, cloneNode: function () { return element(); },
    innerHTML: '', textContent: '', outerHTML: '', offsetWidth: 0, offsetHeight: 0
  };
  return el;
}

function makecontext() {
  var doc = {
    createElement: function () { return element(); },
    createTextNode: function () { return element(); },
    createDocumentFragment: function () { return element(); },
    querySelector: function () { return null; },
    querySelectorAll: function () { return []; },
    getElementById: function () { return null; },
    addEventListener: function () {},
    body: element(), head: element(), documentElement: element()
  };
  var ctx = {
    console: console,
    setTimeout: function (fn) { return 0; },
    clearTimeout: function () {},
    setInterval: function () { return 0; },
    clearInterval: function () {},
    requestAnimationFrame: function () { return 0; },
    fetch: function () { return Promise.resolve({ ok: false, json: function () { return Promise.resolve({}); } }); },
    localStorage: { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} },
    sessionStorage: { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} },
    location: { href: 'https://example.test/pipelines/', origin: 'https://example.test', pathname: '/pipelines/' },
    navigator: { userAgent: 'node-bootsim', languages: ['en'] },
    document: doc,
    performance: { now: function () { return Date.now(); } },
    URL: URL,
    Promise: Promise,
    WeakMap: WeakMap,
    WeakSet: WeakSet,
    Map: Map,
    Set: Set,
    TextEncoder: TextEncoder,
    TextDecoder: TextDecoder
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  return vm.createContext(ctx);
}

function main() {
  var ctx = makecontext();
  var bootsrc = fs.readFileSync(path.join(JSDIR, 'bootloader.js'), 'utf8');
  vm.runInContext(bootsrc, ctx, { filename: 'bootloader.js' });
  var manifest = ctx.pipelinesmanifest;
  if (!manifest || !manifest.length) {
    console.log('FATAL: manifest not readable from the sandbox');
    process.exit(1);
  }
  console.log('rows=' + manifest.length);

  var aborted = [];
  var order = [];
  for (var i = 0; i < manifest.length; i++) {
    var entry = manifest[i];
    var file = path.join(JSDIR, entry.src);
    if (!fs.existsSync(file)) { aborted.push({ row: i + 1, src: entry.src, error: 'missing file' }); continue; }
    var code = fs.readFileSync(file, 'utf8');
    order.push((i + 1) + ':' + entry.src);
    try {
      vm.runInContext(code, ctx, { filename: entry.src });
    } catch (e) {
      aborted.push({ row: i + 1, src: entry.src, error: (e && e.name) + ': ' + (e && e.message) });
    }
  }

  console.log('loaded=' + order.length + ' aborted=' + aborted.length);
  if (aborted.length) {
    aborted.forEach(function (a) { console.log('  ABORT row ' + a.row + ' ' + a.src + ' -> ' + a.error); });
  }

  var missing = [];
  for (var j = 0; j < manifest.length; j++) {
    var e = manifest[j];
    if (!e.provides) continue;
    e.provides.forEach(function (name) {
      if (typeof ctx[name] === 'undefined') missing.push(e.src + ' -> ' + name);
    });
  }
  console.log('missing_globals=' + missing.length);
  missing.forEach(function (m) { console.log('  MISSING ' + m); });
  process.exit(aborted.length || missing.length ? 1 : 0);
}

main();
