// bootcheck.js — loads every manifest program in order inside a stubbed host and
// reports missing globals, registration gaps and manifest drift.
// Usage: node check/bootcheck.js [--quiet]
// This file is NOT part of the framework manifest; it is a session verification tool.

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.resolve(__dirname, '..');
var JSROOT = path.join(ROOT, 'js');
var QUIET = process.argv.indexOf('--quiet') !== -1;

// Minimal markup materialiser for the stub DOM: a descent walk over the tag
// string (no regex) so innerHTML writes become live children the container
// handlers can find with CONTAINERFINDBYID.
var STUBVOIDTAGS = { input: true, br: true, img: true, hr: true, meta: true, link: true };

function stubtextnode(parent, text) {
  if (!text) return;
  parent.childNodes.push({ nodeType: 3, textContent: text, parentNode: parent });
  parent.textContent += text;
}

function stubattrvalue(source, start) {
  var quote = source.charAt(start);
  if (quote === '"' || quote === "'") {
    var close = source.indexOf(quote, start + 1);
    if (close === -1) return { value: source.slice(start + 1), next: source.length };
    return { value: source.slice(start + 1, close), next: close + 1 };
  }
  var end = start;
  while (end < source.length && source.charAt(end) !== ' ' && source.charAt(end) !== '\t' && source.charAt(end) !== '\n') end += 1;
  return { value: source.slice(start, end), next: end };
}

function stubmaterialize(el, markup) {
  el.children.length = 0;
  el.childNodes.length = 0;
  el.textContent = '';
  var source = String(markup === undefined || markup === null ? '' : markup);
  var stack = [el];
  var pos = 0;
  while (pos < source.length) {
    var lt = source.indexOf('<', pos);
    if (lt === -1) break;
    if (lt > pos) stubtextnode(stack[stack.length - 1], source.slice(pos, lt));
    if (source.charAt(lt + 1) === '/') {
      var closegt = source.indexOf('>', lt);
      if (stack.length > 1) stack.pop();
      pos = closegt === -1 ? source.length : closegt + 1;
      continue;
    }
    var gt = source.indexOf('>', lt);
    if (gt === -1) break;
    var inner = source.slice(lt + 1, gt);
    var selfclose = false;
    if (inner.charAt(inner.length - 1) === '/') {
      selfclose = true;
      inner = inner.slice(0, inner.length - 1);
    }
    var cursor = 0;
    while (cursor < inner.length && inner.charAt(cursor) !== ' ' && inner.charAt(cursor) !== '\t' && inner.charAt(cursor) !== '\n') cursor += 1;
    var tag = inner.slice(0, cursor);
    var child = makeelement(tag || 'div');
    while (cursor < inner.length) {
      while (cursor < inner.length && (inner.charAt(cursor) === ' ' || inner.charAt(cursor) === '\t' || inner.charAt(cursor) === '\n')) cursor += 1;
      if (cursor >= inner.length) break;
      var keystart = cursor;
      while (cursor < inner.length && inner.charAt(cursor) !== '=' && inner.charAt(cursor) !== ' ' && inner.charAt(cursor) !== '\t' && inner.charAt(cursor) !== '\n') cursor += 1;
      var key = inner.slice(keystart, cursor);
      var value = '';
      if (inner.charAt(cursor) === '=') {
        var got = stubattrvalue(inner, cursor + 1);
        value = got.value;
        cursor = got.next;
      }
      if (key.length > 0) child.setAttribute(key, value);
    }
    var parent = stack[stack.length - 1];
    parent.children.push(child);
    parent.childNodes.push(child);
    child.parentNode = parent;
    if (!selfclose && !STUBVOIDTAGS[tag]) stack.push(child);
    pos = gt + 1;
  }
}

function makeelement(tag) {
  var el = {
    tagName: String(tag || 'div').toUpperCase(),
    id: '',
    style: {},
    children: [],
    childNodes: [],
    attributes: {},
    parentNode: null,
    dataset: {},
    textContent: '',
    value: '',
    classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } },
    appendChild: function (c) { this.children.push(c); this.childNodes.push(c); c.parentNode = this; return c; },
    removeChild: function (c) {
      var i = this.children.indexOf(c);
      if (i >= 0) this.children.splice(i, 1);
      var j = this.childNodes.indexOf(c);
      if (j >= 0) this.childNodes.splice(j, 1);
      c.parentNode = null;
      return c;
    },
    replaceChild: function (n, o) { this.appendChild(n); return o; },
    insertBefore: function (n) { this.appendChild(n); return n; },
    setAttribute: function (k, v) { this.attributes[k] = String(v); if (k === 'id') this.id = String(v); },
    getAttribute: function (k) { return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null; },
    removeAttribute: function (k) { delete this.attributes[k]; },
    addEventListener: function () {},
    removeEventListener: function () {},
    dispatchEvent: function () { return true; },
    querySelector: function () { return null; },
    querySelectorAll: function () { return []; },
    getBoundingClientRect: function () { return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 }; },
    contains: function () { return false; },
    focus: function () {},
    click: function () {},
    cloneNode: function () { return makeelement(tag); },
    firstChild: null
  };
  // input/button `type` reflects to the attribute, the way the DOM does it, so
  // `el.type = 'button'` is visible to getAttribute('type').
  var typevalue = '';
  Object.defineProperty(el, 'type', {
    get: function () { return typevalue; },
    set: function (value) { typevalue = String(value === undefined || value === null ? '' : value); this.attributes.type = typevalue; },
    enumerable: true,
    configurable: true
  });
  var markup = '';
  Object.defineProperty(el, 'innerHTML', {
    get: function () { return markup; },
    set: function (value) {
      markup = String(value === undefined || value === null ? '' : value);
      stubmaterialize(el, markup);
    },
    enumerable: true,
    configurable: true
  });
  return el;
}

// script loader: appendChild(<script src>) reads the file and runs it in the live context
function installscriptloader(sandbox) {
  var head = sandbox.document.head;
  var baseappend = head.appendChild;
  head.appendChild = function (el) {
    if (el && typeof el.src === 'string' && el.src.length > 0 && sandbox.__ctx) {
      setTimeout(function () {
        var file = el.src;
        try {
          if (!fs.existsSync(file)) throw new Error('no such script ' + file);
          vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox.__ctx, { filename: file });
          if (typeof el.onload === 'function') el.onload();
        } catch (err) {
          if (typeof el.onerror === 'function') el.onerror(err);
        }
      }, 0);
    }
    return baseappend.call(head, el);
  };
}

function makecontext() {
  var head = makeelement('head');
  var body = makeelement('body');
  var elements = {};
  var documentstub = {
    readyState: 'complete',
    head: head,
    body: body,
    documentElement: makeelement('html'),
    currentScript: null,
    fonts: { ready: { then: function (fn) { if (fn) fn(); return Promise.resolve(); } } },
    createElement: makeelement,
    createTextNode: function (t) { var n = makeelement('#text'); n.textContent = String(t); return n; },
    createDocumentFragment: function () { return makeelement('#fragment'); },
    createEvent: function () { return { initEvent: function () {} }; },
    getElementById: function (id) { return Object.prototype.hasOwnProperty.call(elements, id) ? elements[id] : null; },
    getElementsByClassName: function () { return []; },
    getElementsByTagName: function () { return []; },
    querySelector: function () { return null; },
    querySelectorAll: function () { return []; },
    addEventListener: function () {},
    removeEventListener: function () {},
    remove: function () {},
    bodycontains: function () { return false; }
  };
  documentstub.defaultView = null;
  var storage = {};
  var localstore = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
    setItem: function (k, v) { storage[k] = String(v); },
    removeItem: function (k) { delete storage[k]; },
    clear: function () { storage = {}; }
  };
  var sandbox = {
    console: console,
    document: documentstub,
    navigator: { userAgent: 'bootcheck', language: 'en', clipboard: {} },
    location: { href: 'http://localhost/', origin: 'http://localhost', pathname: '/', search: '', hash: '' },
    localStorage: localstore,
    sessionStorage: localstore,
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    setInterval: setInterval,
    clearInterval: clearInterval,
    requestAnimationFrame: function (fn) { return setTimeout(fn, 0); },
    cancelAnimationFrame: function (id) { clearTimeout(id); },
    Promise: Promise,
    Date: Date,
    Math: Math,
    JSON: JSON,
    Error: Error,
    TypeError: TypeError,
    Object: Object,
    Array: Array,
    String: String,
    Number: Number,
    Boolean: Boolean,
    isNaN: isNaN,
    isFinite: isFinite,
    parseInt: parseInt,
    parseFloat: parseFloat,
    encodeURIComponent: encodeURIComponent,
    decodeURIComponent: decodeURIComponent,
    performance: { now: function () { return Date.now(); } },
    CustomEvent: function CustomEvent(name, opts) { this.type = name; this.detail = opts && opts.detail; },
    MutationObserver: function () { this.observe = function () {}; this.disconnect = function () {}; },
    matchMedia: function () { return { matches: false, addListener: function () {}, addEventListener: function () {} }; },
    fetch: function () { return Promise.reject(new Error('no network in bootcheck')); },
    indexedDB: undefined
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  documentstub.defaultView = sandbox;
  sandbox.HTMLElement = function HTMLElement() {};
  sandbox.Element = function Element() {};
  sandbox.Node = function Node() {};
  sandbox.Event = function Event(type) { this.type = type; };
  return sandbox;
}

function loadmanifest() {
  var src = fs.readFileSync(path.join(JSROOT, 'bootloader.js'), 'utf8');
  var sandbox = makecontext();
  var extracted = null;
  var probe = {
    get pipelinesmanifest() { return extracted; },
    set pipelinesmanifest(v) { extracted = v; }
  };
  var ctx = vm.createContext(sandbox);
  // evaluate only the manifest literal: cut everything from "function getroot" onward
  var cut = src.indexOf('\nfunction getroot');
  var head = cut === -1 ? src : src.slice(0, cut);
  vm.runInContext(head + '\n;__capture(pipelinesmanifest);', vm.createContext(Object.assign({}, sandbox, {
    __capture: function (m) { extracted = m; }
  })), { filename: 'bootloader-manifest.js' });
  return { manifest: extracted, sandbox: sandbox, ctx: ctx };
}

function run() {
  var loadedits = loadmanifest();
  var manifest = loadedits.manifest;
  if (!manifest) { console.error('FATAL: could not read pipelinesmanifest'); process.exit(2); }
  var sandbox = loadedits.sandbox;
  var ctx = loadedits.ctx;
  var failures = [];
  var loaded = 0;
  var provided = {};
  var start = Date.now();

  manifest.forEach(function (entry) {
    var file = path.join(JSROOT, entry.src);
    if (!fs.existsSync(file)) { failures.push({ src: entry.src, kind: 'missing-file' }); return; }
    var code = fs.readFileSync(file, 'utf8');
    try {
      vm.runInContext(code, ctx, { filename: entry.src, timeout: 15000 });
      loaded += 1;
    } catch (err) {
      failures.push({ src: entry.src, kind: 'load-error', detail: String(err && err.message ? err.message : err) });
      return;
    }
    (entry.provides || []).forEach(function (name) {
      var v;
      try { v = vm.runInContext('typeof ' + name + ' !== "undefined" ? ' + name + ' : undefined', ctx); } catch (e) { v = undefined; }
      if (v === undefined) failures.push({ src: entry.src, kind: 'missing-provide', detail: name });
      else provided[name] = true;
    });
    (entry.requires || []).forEach(function (name) {
      if (provided[name] !== true) failures.push({ src: entry.src, kind: 'missing-require', detail: name });
    });
  });

  // registration drift: manifest owner/types versus the live vocabulary.
  // W2 gate: drift is a FAILURE, not a note — the manifest must be the single source
  // of truth for who owns which message type.
  var drift = [];
  try {
    var check = vm.runInContext(
      'typeof checkmanifesttypes === "function" ? JSON.stringify(checkmanifesttypes(pipelinesmanifest)) : "[]"',
      ctx
    );
    drift = JSON.parse(check || '[]');
  } catch (e) { drift = [{ OWNER: 'bootcheck', TYPE: String(e.message), KIND: 'drift-check-failed' }]; }

  // duplicate owner:type declarations inside the manifest itself
  var seen = {};
  manifest.forEach(function (entry) {
    if (!entry.owner) return;
    (entry.types || []).forEach(function (type) {
      var key = entry.owner + ':' + type;
      if (seen[key]) drift.push({ OWNER: entry.owner, TYPE: type, KIND: 'duplicate-manifest-row', extra: seen[key] });
      else seen[key] = entry.src;
    });
  });

  var ms = Date.now() - start;
  var rows = failures.map(function (f) {
    return '  [' + f.kind + '] ' + f.src + (f.detail ? ' :: ' + f.detail : '');
  });
  drift.forEach(function (d) { rows.push('  [drift] ' + d.OWNER + ':' + d.TYPE + ' (' + d.KIND + ')'); });

  if (!QUIET) {
    console.log('manifest rows   : ' + manifest.length);
    console.log('programs loaded : ' + loaded);
    console.log('checks failed   : ' + failures.length);
    console.log('manifest drift  : ' + drift.length);
    console.log('elapsed ms      : ' + ms);
  }
  if (rows.length) console.log(rows.join('\n'));
  process.exit(failures.length || drift.length ? 1 : 0);
}

function runboot() {
  var sandbox = makecontext();
  installscriptloader(sandbox);
  var ctx = vm.createContext(sandbox);
  sandbox.__ctx = ctx;
  var start = Date.now();
  try {
    vm.runInContext(fs.readFileSync(path.join(JSROOT, 'bootloader.js'), 'utf8'), ctx, { filename: 'bootloader.js' });
  } catch (err) {
    console.error('FATAL bootloader load: ' + err.message);
    process.exit(2);
  }
  var config = {
    rootpipelinefile: 'rootprogram.js',
    rootpipelineinitname: 'testrootinit',
    rootpipelineprobename: 'testrootprobe',
    frontmodules: [{ src: 'frontmodule.js', testname: 'testfrontmodule' }],
    frontendbase: path.join(ROOT, 'check', 'fixtures') + path.sep,
    frameworkbase: JSROOT + path.sep,
    label: 'bootcheck',
    autorun: true
  };
  var promise;
  try {
    promise = vm.runInContext('boot(' + JSON.stringify(config) + ')', ctx);
  } catch (err) {
    console.error('FATAL boot threw: ' + (err && err.stack ? err.stack : err));
    process.exit(2);
  }
  Promise.resolve(promise).then(function (result) {
    var ms = Date.now() - start;
    if (!QUIET) {
      console.log('boot ok         : ' + result.ok);
      console.log('boot phase      : ' + result.phase);
      console.log('programs loaded : ' + result.loaded);
      console.log('failures        : ' + (result.failures ? result.failures.length : 0));
      console.log('manifest drift  : ' + (result.manifestdrift ? result.manifestdrift.length : 0));
      console.log('appresult       : ' + JSON.stringify(result.appresult));
      console.log('elapsed ms      : ' + ms);
    }
    var rows = [];
    (result.failures || []).forEach(function (f) {
      rows.push('  [failure] ' + JSON.stringify(f).slice(0, 300));
    });
    (result.manifestdrift || []).forEach(function (d) {
      rows.push('  [drift] ' + d.OWNER + ':' + d.TYPE + ' (' + d.KIND + ')');
    });
    if (result.error) rows.push('  [error] ' + result.error);
    if (rows.length) console.log(rows.join('\n'));
    var appok = result.appresult && result.appresult.ok === true && result.appresult.answer === 42;
    if (!appok) rows.push('  [assert] root program did not report {ok:true, answer:42}');
    var nodrift = !result.manifestdrift || result.manifestdrift.length === 0;
    if (!nodrift) rows.push('  [assert] manifest/registry drift must be zero under W2');
    if ((!appok || !nodrift) && rows.length) console.log(rows.join('\n'));
    process.exit(result.ok && appok && nodrift ? 0 : 1);
  }).catch(function (err) {
    console.error('FATAL boot rejected: ' + (err && err.stack ? err.stack : err));
    process.exit(2);
  });
}

function runparse() {
  var loaded = loadmanifest();
  var manifest = loaded.manifest;
  var sandbox = loaded.sandbox;
  var ctx = loaded.ctx;
  var failures = [];
  manifest.forEach(function (entry) {
    var file = path.join(JSROOT, entry.src);
    if (!fs.existsSync(file)) return;
    try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: entry.src }); }
    catch (err) { failures.push(entry.src + ': ' + err.message); }
  });
  if (failures.length) { console.log('load failures: ' + failures.join('; ')); process.exit(2); }
  var source = process.argv[process.argv.indexOf('--parse') + 1];
  try {
    var t0 = Date.now();
    var out = vm.runInContext('JSON.stringify(parsesource(' + JSON.stringify(source) + '))', ctx, { filename: 'probe.js', timeout: 5000 });
    console.log('parsesource ok in ' + (Date.now() - t0) + 'ms -> ' + out);
    process.exit(0);
  } catch (err) {
    console.log('parsesource FAILED: ' + (err && err.message ? err.message : err));
    process.exit(1);
  }
}

function runeval() {
  var loaded = loadmanifest();
  var manifest = loaded.manifest;
  var sandbox = loaded.sandbox;
  var ctx = loaded.ctx;
  manifest.forEach(function (entry) {
    var file = path.join(JSROOT, entry.src);
    if (!fs.existsSync(file)) return;
    vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: entry.src });
  });
  var code = process.argv[process.argv.indexOf('--eval') + 1];
  var t0 = Date.now();
  try {
    var out = vm.runInContext(code, ctx, { filename: 'probe.js', timeout: 5000 });
    console.log('eval ok in ' + (Date.now() - t0) + 'ms -> ' + String(out));
    process.exit(0);
  } catch (err) {
    console.log('eval FAILED after ' + (Date.now() - t0) + 'ms: ' + (err && err.stack ? err.stack : err));
    process.exit(1);
  }
}

if (process.argv.indexOf('--eval') !== -1) runeval();
else if (process.argv.indexOf('--parse') !== -1) runparse();
else if (process.argv.indexOf('--boot') !== -1) runboot();
else run();
