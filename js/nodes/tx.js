var TXBLOCKS = Object.freeze([
    'tx.assertnormal', 'tx.classify', 'tx.drive', 'tx.envmap', 'tx.group', 'tx.keystrip', 'tx.kindof',
    'tx.lift', 'tx.pairwrap', 'tx.plan', 'tx.retag', 'tx.splitmd', 'tx.typecheck', 'tx.unwrap'
]);

function txregister(name, spec) {
    if (TXBLOCKS.indexOf(String(name)) === -1) throw new Error('[TX] undeclared block: ' + String(name));
    return registerframeworkblock(name, spec);
}

var TXSHAPEDESC = Object.freeze([
    'kind', 'arity', 'uniform', 'keycount', 'textlen', 'hasnext', 'nextkind',
    'parentkind', 'parentrole', 'depth', 'siblingindex', 'siblingcount', 'containerarity'
]);

function txnodekind(n) {
    if (!n || typeof n !== 'object') return 'invalid';
    if (typeof n.text === 'string') return 'text';
    if (typeof n.tag === 'string') return 'element';
    return 'invalid';
}

function txtext(s) {
    return { text: String(s === undefined || s === null ? '' : s) };
}

function txelem(tag, attrs, children) {
    var a = {};
    if (attrs && typeof attrs === 'object') {
        Object.keys(attrs).forEach(function (k) { a[k] = attrs[k]; });
    }
    return { tag: String(tag), attrs: a, children: children || [] };
}

function txkids(n) {
    if (!n || typeof n !== 'object') return [];
    return Array.isArray(n.children) ? n.children : [];
}

function txattrs(n) {
    if (!n || typeof n !== 'object') return {};
    return (n.attrs && typeof n.attrs === 'object') ? n.attrs : {};
}

function txtag(n) {
    return (n && typeof n.tag === 'string') ? n.tag : '';
}

function txtextof(n) {
    if (!n || typeof n !== 'object') return '';
    if (typeof n.text === 'string') return n.text;
    var acc = '';
    var kids = txkids(n);
    for (var i = 0; i < kids.length; i++) acc = acc + txtextof(kids[i]);
    return acc;
}

function txcopy(n) {
    if (!n || typeof n !== 'object') return n;
    if (typeof n.text === 'string') return { text: n.text };
    var a = {};
    var src = txattrs(n);
    Object.keys(src).forEach(function (k) { a[k] = src[k]; });
    var kids = [];
    var children = txkids(n);
    for (var i = 0; i < children.length; i++) kids.push(txcopy(children[i]));
    return { tag: String(n.tag), attrs: a, children: kids };
}

function txfreeze(n) {
    if (!n || typeof n !== 'object') return n;
    if (Array.isArray(n.children)) {
        for (var i = 0; i < n.children.length; i++) txfreeze(n.children[i]);
        Object.freeze(n.children);
    }
    if (n.attrs && typeof n.attrs === 'object') Object.freeze(n.attrs);
    return Object.freeze(n);
}

function txmarked(n) {
    var a = txattrs(n);
    return typeof a['data-tx'] === 'string' && a['data-tx'].length > 0;
}

function txmark(attrs, verb) {
    var a = {};
    var src = attrs || {};
    Object.keys(src).forEach(function (k) { a[k] = src[k]; });
    a['data-tx'] = String(verb);
    return a;
}

function txshapedescok(name) {
    return TXSHAPEDESC.indexOf(String(name)) !== -1;
}

var TXCANONICALVERSION = 'txc.6';

var TXCANONICAL = Object.freeze({
    version: TXCANONICALVERSION,
    family: 'any plain JS value derived from the AST by a canonizer',
    member: 'tx-tree@1',
    members: Object.freeze({
        'tx-node@1': Object.freeze({
            id: 'tx-node@1', version: 1, shape: 'node',
            doc: 'one node of the canonical language: map, entry, list, scalar or text; no tag field'
        }),
        'tx-doc@1': Object.freeze({
            id: 'tx-doc@1', version: 1, shape: 'node',
            doc: 'a map or a list — the shape a parsed document arrives in'
        }),
        'tx-tree@1': Object.freeze({
            id: 'tx-tree@1', version: 1, shape: 'tree',
            doc: 'the HTML projection of a tx-node@1, produced by txproject and consumed by the writer; not the canonical form itself'
        }),
        'tx-fragment@1': Object.freeze({
            id: 'tx-fragment@1', version: 1, shape: 'fragment',
            doc: 'a non-empty array of tree elements that survives being wrapped in a root'
        }),
        'pairs@1': Object.freeze({
            id: 'pairs@1', version: 1, shape: 'pairs',
            doc: 'an array of {label, value} records with non-empty labels'
        }),
        'names@1': Object.freeze({
            id: 'names@1', version: 1, shape: 'names',
            doc: 'an array of non-empty names'
        }),
        'record@1': Object.freeze({
            id: 'record@1', version: 1, shape: 'record',
            doc: 'an object whose fields are declared by the producing rule table'
        }),
        'name@1': Object.freeze({
            id: 'name@1', version: 1, shape: 'name',
            doc: 'a string the supplied name predicate accepts; the framework owns no name heuristic'
        })
    }),
    memberfields: Object.freeze(['tag', 'attrs', 'children', 'text']),
    invariants: Object.freeze([
        'an element carries a string tag, an object attrs and an array children',
        'a text node carries a string text and no tag',
        'no value carries a DOM node, a function, undefined, a symbol or a cycle',
        'a canonical is produced by a canonizer or the canonical block, never assembled by hand',
        'a fragment is an array of elements that can be wrapped in a root without change',
        'a record is validated against declared fields; an open object is not a record'
    ])
});

function getcanonicaldefinition() {
    return TXCANONICAL;
}

function getmemberdef(member) {
    var m = TXCANONICAL.members[String(member)];
    return m || null;
}


var TXKINDS = Object.freeze(['map', 'entry', 'list', 'scalar', 'text', 'block']);

function iscanonicalnode(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    var k = v.kind;
    if (k === 'map') {
        if (!Array.isArray(v.entries)) return false;
        for (var i = 0; i < v.entries.length; i++) if (!iscanonicalnode(v.entries[i])) return false;
        return Object.keys(v).length === 2;
    }
    if (k === 'entry') {
        if (typeof v.label !== 'string') return false;
        if (!iscanonicalnode(v.value)) return false;
        return Object.keys(v).length === 3;
    }
    if (k === 'list') {
        if (!Array.isArray(v.items)) return false;
        for (var j = 0; j < v.items.length; j++) if (!iscanonicalnode(v.items[j])) return false;
        return Object.keys(v).length === 2;
    }
    if (k === 'scalar') {
        var t = typeof v.value;
        if (t === 'string' || t === 'boolean') return Object.keys(v).length === 2;
        if (t === 'number') return isFinite(v.value) && Object.keys(v).length === 2;
        if (v.value === null) return Object.keys(v).length === 2;
        return false;
    }
    if (k === 'text') return typeof v.text === 'string' && Object.keys(v).length === 2;
    if (k === 'block') {
        var role = v.role;
        var keys = Object.keys(v);
        if (role === 'heading') {
            return typeof v.level === 'number' && v.level > 0 && v.level < 7 &&
                   iscanonicalnode(v.content) && keys.length === 4;
        }
        if (role === 'paragraph') return iscanonicalnode(v.content) && keys.length === 3;
        if (role === 'element') {
            if (typeof v.tag !== 'string' || v.tag.length === 0) return false;
            if (!v.attrs || typeof v.attrs !== 'object' || Array.isArray(v.attrs)) return false;
            if (!iscanonicalnode(v.content)) return false;
            return keys.length === 5;
        }
        return false;
    }
    return false;
}

function txproject(n) {
    if (!n || typeof n !== 'object') return txtext('');
    if (n.kind === 'entry') {
        return txelem('dl', {}, [txelem('dt', {}, [txtext(String(n.label))]),
                                 txelem('dd', {}, [txproject(n.value)])]);
    }
    if (n.kind === 'map') {
        var kids = [];
        for (var i = 0; i < n.entries.length; i++) {
            var e = n.entries[i];
            kids.push(txelem('dt', {}, [txtext(String(e.label))]));
            kids.push(txelem('dd', {}, [txproject(e.value)]));
        }
        return txelem('dl', {}, kids);
    }
    if (n.kind === 'list') {
        var items = [];
        for (var j = 0; j < n.items.length; j++) items.push(txelem('li', {}, [txproject(n.items[j])]));
        return txelem('ul', {}, items);
    }
    if (n.kind === 'scalar') return txtext(String(n.value));
    if (n.kind === 'text') return txtext(String(n.text));
    if (n.kind === 'block') {
        if (n.role === 'heading') return txelem('h' + String(n.level), {}, [txproject(n.content)]);
        if (n.role === 'paragraph') return txelem('p', {}, [txproject(n.content)]);
        if (n.role === 'element') return txelem(String(n.tag), n.attrs || {}, [txproject(n.content)]);
    }
    return txtext('');
}


function txjsonplainwhy(v, path, seen) {
    if (v === null) return null;
    var t = typeof v;
    if (t === 'string' || t === 'boolean') return null;
    if (t === 'number') {
        if (!isFinite(v)) return { path: path, reason: 'number-not-json' };
        return null;
    }
    if (t === 'function') return { path: path, reason: 'function' };
    if (t === 'undefined') return { path: path, reason: 'undefined' };
    if (t === 'symbol') return { path: path, reason: 'symbol' };
    if (t !== 'object') return { path: path, reason: 'not-plain' };
    if (typeof v.nodeType === 'number') return { path: path, reason: 'dom-node' };
    var i;
    for (i = 0; i < seen.length; i++) {
        if (seen[i] === v) return { path: path, reason: 'cycle' };
    }
    seen.push(v);
    var why;
    if (Array.isArray(v)) {
        for (i = 0; i < v.length; i++) {
            why = txjsonplainwhy(v[i], path + '[' + i + ']', seen);
            if (why) { seen.pop(); return why; }
        }
        seen.pop();
        return null;
    }
    var keys = Object.keys(v);
    for (i = 0; i < keys.length; i++) {
        why = txjsonplainwhy(v[keys[i]], path + '.' + keys[i], seen);
        if (why) { seen.pop(); return why; }
    }
    seen.pop();
    return null;
}

function isplaincanonical(v) {
    var why = txjsonplainwhy(v, '/', []);
    if (!why) return { ok: true, path: '', reason: '' };
    return { ok: false, path: why.path, reason: why.reason };
}

function iscanonical(v) {
    return isplaincanonical(v);
}


function txelement(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (typeof v.tag !== 'string') return false;
    if (!v.attrs || typeof v.attrs !== 'object' || Array.isArray(v.attrs)) return false;
    return Array.isArray(v.children);
}

function txtnode(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (typeof v.text !== 'string') return false;
    return typeof v.tag === 'undefined';
}

function txistree(v, path) {
    var plain = txjsonplainwhy(v, path || '/', []);
    if (plain) return { ok: false, path: plain.path, reason: plain.reason };
    return txistreewhy(v, path || '/');
}

function txistreewhy(v, path) {
    if (txtnode(v)) return { ok: true, path: '', reason: '' };
    if (!txelement(v)) return { ok: false, path: path, reason: 'not-a-member' };
    var kids = v.children;
    for (var i = 0; i < kids.length; i++) {
        var name = (kids[i] && typeof kids[i].tag === 'string') ? kids[i].tag : 'text';
        var why = txistreewhy(kids[i], path + '/' + name + '[' + i + ']');
        if (!why.ok) return why;
    }
    return { ok: true, path: '', reason: '' };
}

function txcanonicalwhy(v, path) {
    var r = txistree(v, path);
    if (r.ok) return null;
    return { path: r.path, reason: r.reason };
}

function txisfragment(v) {
    if (!Array.isArray(v)) return { ok: false, path: '/', reason: 'not-a-member' };
    if (v.length === 0) return { ok: false, path: '/', reason: 'not-a-member' };
    for (var i = 0; i < v.length; i++) {
        if (!txelement(v[i])) return { ok: false, path: '/' + i, reason: 'not-a-member' };
        var why = txistreewhy(v[i], '/' + i);
        if (!why.ok) return why;
    }
    return { ok: true, path: '', reason: '' };
}

function txispairs(v) {
    if (!Array.isArray(v)) return { ok: false, path: '/', reason: 'not-a-member' };
    for (var i = 0; i < v.length; i++) {
        var p = v[i];
        if (!p || typeof p !== 'object' || Array.isArray(p)) return { ok: false, path: '/' + i, reason: 'not-a-member' };
        if (typeof p.label !== 'string' || typeof p.value !== 'string') return { ok: false, path: '/' + i, reason: 'not-a-member' };
        if (p.label.length === 0) return { ok: false, path: '/' + i + '.label', reason: 'not-a-member' };
    }
    return { ok: true, path: '', reason: '' };
}

function txisnames(v) {
    if (!Array.isArray(v)) return { ok: false, path: '/', reason: 'not-a-member' };
    for (var i = 0; i < v.length; i++) {
        if (typeof v[i] !== 'string' || v[i].length === 0) return { ok: false, path: '/' + i, reason: 'not-a-member' };
    }
    return { ok: true, path: '', reason: '' };
}

function txisrecord(v, fields) {
    if (!fields || !Array.isArray(fields) || fields.length === 0) {
        return { ok: false, path: '/', reason: 'declared-fields-required' };
    }
    if (!v || typeof v !== 'object' || Array.isArray(v)) return { ok: false, path: '/', reason: 'not-a-member' };
    var i;
    for (i = 0; i < fields.length; i++) {
        if (!(String(fields[i]) in v)) return { ok: false, path: '/' + fields[i], reason: 'missing-field' };
    }
    var keys = Object.keys(v);
    for (i = 0; i < keys.length; i++) {
        if (fields.indexOf(keys[i]) !== -1) continue;
        var val = v[keys[i]];
        if (val !== null && typeof val !== 'undefined') return { ok: false, path: '/' + keys[i], reason: 'undeclared-field' };
    }
    return { ok: true, path: '', reason: '' };
}

function txisname(v, accept) {
    if (typeof accept !== 'function') return { ok: false, path: '/', reason: 'declared-predicate-required' };
    if (typeof v !== 'string') return { ok: false, path: '/', reason: 'not-a-member' };
    if (v.length === 0) return { ok: false, path: '/', reason: 'not-a-member' };
    return accept(v) === true ? { ok: true, path: '', reason: '' } : { ok: false, path: '/', reason: 'not-a-member' };
}

function iscanonicalmember(v, member, param) {
    var plain = isplaincanonical(v);
    if (!plain.ok) return { ok: false, path: plain.path, reason: plain.reason, member: member };
    var def = getmemberdef(member);
    if (!def) return { ok: false, path: '/', reason: 'unknown-member', member: String(member) };
    var shape;
    if (def.shape === 'tree') shape = txistree(v, '/');
    else if (def.shape === 'fragment') shape = txisfragment(v);
    else if (def.shape === 'pairs') shape = txispairs(v);
    else if (def.shape === 'names') shape = txisnames(v);
    else if (def.shape === 'record') shape = txisrecord(v, param);
    else if (def.shape === 'name') shape = txisname(v, param);
    else shape = { ok: false, path: '/', reason: 'unknown-member' };
    return { ok: shape.ok, path: shape.path, reason: shape.reason, member: def.id };
}

function txcanonicalisefragment(nodes) {
    if (typeof nodes === 'string') throw new Error('[CANON] not-a-node: a string is not a read-side list');
    if (iscanonicalmember(nodes, 'tx-fragment@1').ok === true || iscanonicalmember(nodes, 'tx-tree@1').ok === true) {
        throw new Error('[CANON] already-canonical: this value is already across the boundary');
    }
    if (!Array.isArray(nodes)) throw new Error('[CANON] not-a-node: expected a list of read-side nodes');
    if (nodes.length === 0) throw new Error('[CANON] empty-fragment: absence is not a fragment');

    function convert(n) {
        if (!n || typeof n !== 'object') throw new Error('[CANON] not-a-node: entry is not a node');
        if (typeof n.text === 'string') return { text: n.text };
        if (typeof n.tag !== 'string' || n.tag.length === 0) throw new Error('[CANON] not-a-node: element without a tag');
        var a = {};
        if (n.attrs && typeof n.attrs === 'object') {
            Object.keys(n.attrs).forEach(function (k) { a[k] = n.attrs[k]; });
        }
        var kids = Array.isArray(n.children) ? n.children : [];
        var built = [];
        for (var i = 0; i < kids.length; i++) built.push(convert(kids[i]));
        return { tag: n.tag, attrs: a, children: built };
    }

    var out = [];
    for (var j = 0; j < nodes.length; j++) {
        var n = nodes[j];
        if (n && typeof n === 'object' && typeof n.text === 'string' && n.text.trim().length === 0) continue;
        out.push(convert(n));
    }
    if (out.length === 0) throw new Error('[CANON] empty-fragment: only whitespace between elements');
    var verdict = iscanonicalmember(out, 'tx-fragment@1');
    if (verdict.ok !== true) {
        throw new Error('[CANON] not-a-node: the conversion did not produce a tx-fragment@1 (' + verdict.reason + ')');
    }
    return out;
}
var TXFORMATS = Object.freeze(['canonical', 'json', 'html', 'md', 'unknown']);

function txtrimleft(s) {
    var i = 0;
    while (i < s.length) {
        var c = s.charAt(i);
        if (c !== ' ' && c !== '\t' && c !== '\r' && c !== '\n') break;
        i++;
    }
    return s.slice(i);
}

function txtrimboth(s) {
    var t = txtrimleft(s);
    var end = t.length;
    while (end > 0) {
        var c = t.charAt(end - 1);
        if (c !== ' ' && c !== '\t' && c !== '\r' && c !== '\n') break;
        end--;
    }
    return t.slice(0, end);
}

function txlooksjson(s) {
    var t = txtrimboth(s);
    if (t.length < 2) return false;
    var first = t.charAt(0);
    if (first !== '{' && first !== '[') return false;
    try {
        JSON.parse(t);
        return true;
    } catch (e) {
        return false;
    }
}

function txlookshtml(s) {
    for (var i = 0; i < s.length - 1; i++) {
        if (s.charAt(i) !== '<') continue;
        var c = s.charAt(i + 1);
        if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '/' || c === '!') return true;
    }
    return false;
}

function txdigitsat(s, i) {
    var n = 0;
    while (i + n < s.length) {
        var c = s.charAt(i + n);
        if (c < '0' || c > '9') break;
        n++;
    }
    return n;
}

function txlooksmd(s) {
    var lines = s.split('\n');
    for (var i = 0; i < lines.length; i++) {
        var t = txtrimleft(lines[i]);
        if (t.length === 0) continue;
        var c = t.charAt(0);
        if (c === '#' || c === '>' || c === '|') return true;
        if (c === '`') {
            if (t.length >= 3 && t.charAt(1) === '`' && t.charAt(2) === '`') return true;
            continue;
        }
        if ((c === '-' || c === '*' || c === '+') && t.length > 1 && t.charAt(1) === ' ') return true;
        var d = txdigitsat(t, 0);
        if (d > 0 && t.length > d + 1 && t.charAt(d) === '.' && t.charAt(d + 1) === ' ') return true;
    }
    return false;
}

function txcanonicalmemberof(v) {
    if (txistree(v, '/').ok) return 'tx-tree@1';
    if (txisfragment(v).ok) return 'tx-fragment@1';
    if (txispairs(v).ok) return 'pairs@1';
    if (txisnames(v).ok) return 'names@1';
    return '';
}

function txdetect(v) {
    if (v === null || v === undefined) return 'unknown';
    if (typeof v === 'object') {
        return txcanonicalmemberof(v) !== '' ? 'canonical' : 'unknown';
    }
    if (typeof v !== 'string') return 'unknown';
    if (v.length === 0) return 'unknown';
    if (txlooksjson(v)) return 'json';
    if (txlookshtml(v)) return 'html';
    if (txlooksmd(v)) return 'md';
    return 'unknown';
}

function txismembertext(s) {
    if (typeof s !== 'string') return false;
    var f = txdetect(s);
    return f === 'md' || f === 'json';
}

function txismembernode(n) {
    if (!n || typeof n !== 'object') return false;
    if (typeof n.text !== 'string') return false;
    return txismembertext(n.text);
}
var TXINPUTKINDS = Object.freeze(['value', 'json-text', 'markdown', 'html-text', 'plain-text']);

function txismdline(line) {
    var t = String(line);
    var i = 0;
    while (i < t.length && t.charAt(i) === ' ') i++;
    var s = t.slice(i);
    if (typeof txmdheading === 'function' && txmdheading(s)) return true;
    var c = s.charAt(0);
    return (c === '-' || c === '*' || c === '+') && s.charAt(1) === ' ' && s.length > 2;
}

var TXSTRUCT = Object.freeze(['{', '}', '[', ']', ',', '"']);

var TXENTITIES = Object.freeze([
    ['&quot;', '"'], ['&#39;', "'"], ['&amp;', '&'], ['&lt;', '<'], ['&gt;', '>']
]);

function txdecodetext(s) {
    var t = String(s === undefined || s === null ? '' : s);
    var out = '', i = 0, k, lit, hit;
    while (i < t.length) {
        if (t.charAt(i) !== '&') { out = out + t.charAt(i); i = i + 1; continue; }
        hit = null;
        for (k = 0; k < TXENTITIES.length; k++) {
            lit = TXENTITIES[k][0];
            if (t.substr(i, lit.length) === lit) { hit = TXENTITIES[k]; break; }
        }
        if (hit === null) { out = out + '&'; i = i + 1; continue; }
        out = out + hit[1];
        i = i + hit[0].length;
    }
    return out;
}

function txisnumbertext(t) {
    var s = String(t);
    var i = 0;
    if (s.charAt(0) === '-') i = 1;
    if (i >= s.length) return false;
    var digits = 0;
    while (i < s.length && s.charAt(i) >= '0' && s.charAt(i) <= '9') { i = i + 1; digits = digits + 1; }
    if (digits === 0) return false;
    if (s.charAt(i) === '.') {
        i = i + 1;
        var frac = 0;
        while (i < s.length && s.charAt(i) >= '0' && s.charAt(i) <= '9') { i = i + 1; frac = frac + 1; }
        if (frac === 0) return false;
    }
    if (s.charAt(i) === 'e' || s.charAt(i) === 'E') {
        i = i + 1;
        if (s.charAt(i) === '+' || s.charAt(i) === '-') i = i + 1;
        var exp = 0;
        while (i < s.length && s.charAt(i) >= '0' && s.charAt(i) <= '9') { i = i + 1; exp = exp + 1; }
        if (exp === 0) return false;
    }
    return i === s.length;
}

function txquotedend(s) {
    if (s.charAt(0) !== '"') return -1;
    var i = 1;
    while (i < s.length) {
        var c = s.charAt(i);
        if (c === '\\') { i = i + 2; continue; }
        if (c === '"') return i + 1;
        i = i + 1;
    }
    return -1;
}

function txsplitparts(s) {
    var out = [], buf = '', depth = 0, instr = false, esc = false, i, c;
    for (i = 0; i < s.length; i++) {
        c = s.charAt(i);
        if (instr) {
            buf = buf + c;
            if (esc) { esc = false; continue; }
            if (c === '\\') { esc = true; continue; }
            if (c === '"') instr = false;
            continue;
        }
        if (c === '"') { instr = true; buf = buf + c; continue; }
        if (c === '{' || c === '[') { depth = depth + 1; buf = buf + c; continue; }
        if (c === '}' || c === ']') { depth = depth - 1; buf = buf + c; continue; }
        if (c === ',' && depth === 0) { out.push(buf); buf = ''; continue; }
        buf = buf + c;
    }
    out.push(buf);
    return out;
}

function txbare(s) {
    var t = String(s).trim();
    if (t.length === 0) return null;
    var i;
    for (i = 0; i < t.length; i++) {
        if (TXSTRUCT.indexOf(t.charAt(i)) !== -1) return null;
    }
    return t;
}

function txkeyof(k) {
    var t = String(k).trim();
    if (t.length === 0) return null;
    if (t.charAt(0) === '"') {
        var e = txquotedend(t);
        if (e !== t.length) return null;
        var inner = t.slice(1, e - 1);
        return inner.length > 0 ? inner : null;
    }
    var i;
    for (i = 0; i < t.length; i++) {
        var c = t.charAt(i);
        if (TXSTRUCT.indexOf(c) !== -1 || c === ':') return null;
    }
    return t;
}

function txlistparts(inner) {
    if (String(inner).trim().length === 0) return [];
    var parts = txsplitparts(inner), out = [], i;
    for (i = 0; i < parts.length; i++) {
        var n = txnodeof(parts[i]);
        if (n === null) return null;
        out.push(n);
    }
    return out;
}

function txentrypartat(s) {
    var i, depth = 0, instr = false, esc = false, c;
    for (i = 0; i < s.length; i++) {
        c = s.charAt(i);
        if (instr) {
            if (esc) { esc = false; continue; }
            if (c === '\\') { esc = true; continue; }
            if (c === '"') instr = false;
            continue;
        }
        if (c === '"') { instr = true; continue; }
        if (c === '{' || c === '[') { depth = depth + 1; continue; }
        if (c === '}' || c === ']') { depth = depth - 1; continue; }
        if (c === ':' && depth === 0) {
            var key = txkeyof(s.slice(0, i));
            if (key === null) return null;
            var val = txnodeof(s.slice(i + 1));
            if (val === null) return null;
            return txentrynode(key, val);
        }
    }
    return null;
}

function txentryparts(inner) {
    if (String(inner).trim().length === 0) return [];
    var parts = txsplitparts(inner), out = [], i;
    for (i = 0; i < parts.length; i++) {
        var e = txentrypartat(parts[i]);
        if (e === null) return null;
        out.push(e);
    }
    return out;
}

function txnodeof(s) {
    var t = String(s).trim();
    if (t.length === 0) return null;
    if (t.charAt(0) === '"') {
        var e = txquotedend(t);
        if (e !== t.length) return null;
        return txscalarnode(t.slice(1, e - 1));
    }
    if (t.charAt(0) === '{' || t.charAt(0) === '[') {
        if (txjsonend(t, 0) !== t.length - 1) return null;
        return txdocumentnode(t);
    }
    var b = txbare(t);
    if (b === null) return null;
    if (txisnumbertext(b)) return txscalarnode(Number(b));
    return txscalarnode(b);
}

function txdocumentnode(t) {
    var s = String(t).trim();
    if (s.length < 2) return null;
    var last = s.charAt(s.length - 1);
    if (s.charAt(0) === '[' && last === ']') {
        var items = txlistparts(s.slice(1, s.length - 1));
        return items === null ? null : txlistnode(items);
    }
    if (s.charAt(0) === '{' && last === '}') {
        var entries = txentryparts(s.slice(1, s.length - 1));
        return entries === null ? null : txmapnode(entries);
    }
    return null;
}

function txdocat(s) {
    var text = String(s), i = 0, instr = false, esc = false, c, e, node;
    while (i < text.length) {
        c = text.charAt(i);
        if (instr) {
            if (esc) { esc = false; i = i + 1; continue; }
            if (c === '\\') { esc = true; i = i + 1; continue; }
            if (c === '"') instr = false;
            i = i + 1;
            continue;
        }
        if (c === '"') { instr = true; i = i + 1; continue; }
        if (c === '{' || c === '[') {
            e = txjsonend(text, i);
            if (e !== -1) {
                node = txdocumentnode(text.slice(i, e + 1));
                if (node !== null) return { node: node, at: i, end: e };
            }
        }
        i = i + 1;
    }
    return null;
}

function txplainrun(t) {
    var i;
    for (i = 0; i < t.length; i++) {
        if (TXSTRUCT.indexOf(t.charAt(i)) !== -1) return false;
    }
    return true;
}

function txhasalnum(t) {
    var i, c, k;
    for (i = 0; i < t.length; i++) {
        c = t.charAt(i);
        k = c.charCodeAt(0);
        if ((k >= 65 && k <= 90) || (k >= 97 && k <= 122) || (k >= 48 && k <= 57)) return true;
    }
    return false;
}

function txlabelof(t) {
    var s = String(t).trim();
    while (s.length > 0) {
        var c = s.charAt(s.length - 1);
        if (c === ':' || c === '[' || c === ' ') { s = s.slice(0, s.length - 1).trim(); continue; }
        break;
    }
    return s;
}

function txvalueof(t) {
    var b = txbare(t);
    if (b === null) return txtextnode(String(t));
    if (txisnumbertext(b)) return txscalarnode(Number(b));
    return txscalarnode(b);
}

function txwf(s) {
    var t = String(s).trim();
    if (t.length === 0) return false;
    if (txjsonend(t, 0) !== t.length - 1) return false;
    return txdocumentnode(t) !== null;
}

function txdoc(s) {
    return txdocat(s) !== null;
}

function txclassifyvalue(s) {
    var rest = String(s === undefined || s === null ? '' : s);
    var out = [];
    var guard = 0;
    while (rest.length > 0 && guard < 64) {
        guard = guard + 1;
        var d = txdocat(rest);
        if (d === null) break;
        var head = rest.slice(0, d.at).trim();
        if (head.length === 0) {
            out.push(d.node);
        } else if (txplainrun(head)) {
            var label = txlabelof(head);
            if (label.length > 0 && txhasalnum(label)) out.push(txentrynode(label, d.node));
            else out.push(txtextnode(head));
        } else {
            out.push(txtextnode(head));
            out.push(d.node);
        }
        rest = rest.slice(d.end + 1);
    }
    var tail = rest.trim();
    if (tail.length > 0) {
        if (txplainrun(tail)) {
            var at = tail.indexOf(':');
            if (at > 0) {
                var k = txkeyof(tail.slice(0, at));
                var v = tail.slice(at + 1).trim();
                if (k !== null && v.length > 0) out.push(txentrynode(k, txvalueof(v)));
                else if (k !== null) out.push(txentrynode(k, txtextnode('')));
                else out.push(txtextnode(tail));
            } else {
                out.push(txtextnode(tail));
            }
        } else {
            out.push(txtextnode(tail));
        }
    }
    return out;
}

function txinputkind(v) {
    var t = typeof v;
    if (v === null || t === 'object' || t === 'number' || t === 'boolean') return 'value';
    if (t !== 'string') return 'plain-text';
    if (txdoc(v)) return 'json-text';
    if (v.indexOf('\n') !== -1) {
        var lines = v.split('\n');
        for (var i = 0; i < lines.length; i++) if (txismdline(lines[i])) return 'markdown';
    }
    if (v.trim().charAt(0) === '<') return 'html-text';
    return 'plain-text';
}

function txentrynode(label, value) { return { kind: 'entry', label: String(label), value: value }; }
function txtextnode(t) { return { kind: 'text', text: String(t) }; }
function txscalarnode(v) { return { kind: 'scalar', value: v }; }
function txmapnode(entries) { return { kind: 'map', entries: entries }; }
function txlistnode(items) { return { kind: 'list', items: items }; }

function txisnode(v) {
    return v && typeof v === 'object' && !Array.isArray(v) && typeof v.kind === 'string' &&
           (typeof TXKINDS === 'undefined' || TXKINDS.indexOf(v.kind) !== -1);
}

function txfromvalue(v) {
    if (v === null || v === undefined) return txscalarnode(null);
    if (txisnode(v)) return v;
    if (Array.isArray(v)) {
        var items = [];
        for (var i = 0; i < v.length; i++) items.push(txfromvalue(v[i]));
        return txlistnode(items);
    }
    var t = typeof v;
    if (t === 'object') {
        var es = [];
        var keys = Object.keys(v);
        for (var k = 0; k < keys.length; k++) {
            var label = (typeof txkeynormal === 'function') ? txkeynormal(keys[k]) : String(keys[k]).trim();
            es.push(txentrynode(label, txfromvalue(v[keys[k]])));
        }
        return txmapnode(es);
    }
    if (t === 'number') return isFinite(v) ? txscalarnode(v) : txtextnode(String(v));
    if (t === 'boolean') return txscalarnode(v);
    if (t === 'string') {
        if (String(v).trim().charAt(0) === '<') {
            var parsed = txparsedocument(String(v).trim());
            if (parsed.length === 1) return parsed[0];
            if (parsed.length > 1) return txlistnode(parsed);
            return txtextnode(v);
        }
        var classified = txclassifyvalue(v);
        if (classified.length === 0) return txtextnode('');
        if (classified.length === 1) return classified[0];
        return txlistnode(classified);
    }
    return txtextnode(String(v));
}

function txblockheading(level, text) { return { kind: 'block', role: 'heading', level: level, content: txtextnode(text) }; }
function txblockparagraph(text) { return { kind: 'block', role: 'paragraph', content: txtextnode(text) }; }
function txblockelement(tag, attrs, content) { return { kind: 'block', role: 'element', tag: tag, attrs: attrs, content: content }; }

function txlinestart(s, i) { return i === 0 || s.charAt(i - 1) === '\n'; }
function txnamechar(c) {
    var k = c.charCodeAt(0);
    return (k >= 65 && k <= 90) || (k >= 97 && k <= 122) || (k >= 48 && k <= 57) || c === '-' || c === '_';
}
function txvoidtag(t) {
    return ['br', 'hr', 'img', 'input', 'meta', 'link'].indexOf(t) !== -1;
}

function txheadingat(s, i) {
    if (!txlinestart(s, i)) return null;
    var j = i, n = 0;
    while (j < s.length && s.charAt(j) === '#') { n = n + 1; j = j + 1; }
    if (n < 1 || n > 6) return null;
    if (s.charAt(j) !== ' ') return null;
    var e = s.indexOf('\n', j);
    if (e === -1) e = s.length;
    return { level: n, text: s.slice(j + 1, e), next: e + 1 };
}

function txlistat(s, i) {
    if (!txlinestart(s, i)) return null;
    var c = s.charAt(i);
    if (c !== '-' && c !== '*' && c !== '+') return null;
    if (s.charAt(i + 1) !== ' ') return null;
    var j = i, items = [];
    while (j < s.length) {
        if (!txlinestart(s, j)) break;
        var cc = s.charAt(j);
        if (cc !== '-' && cc !== '*' && cc !== '+') break;
        if (s.charAt(j + 1) !== ' ') break;
        var e = s.indexOf('\n', j);
        if (e === -1) e = s.length;
        items.push(txblockparagraph(s.slice(j + 2, e).trim()));
        j = e + 1;
    }
    return { nodes: [txlistnode(items)], next: j };
}

function txjsonat(s, i) {
    var c = s.charAt(i);
    if (c !== '{' && c !== '[') return null;
    if (typeof txjsonspan !== 'function') return null;
    var end = txjsonspan(s, i);
    if (end === -1) return null;
    var node = txdocumentnode(s.slice(i, end + 1));
    if (node === null) return null;
    return { node: node, next: end + 1 };
}

function txattrsat(open, from, to) {
    var attrs = {};
    var k = from;
    while (k < to) {
        while (k < to && open.charAt(k) === ' ') k = k + 1;
        var start = k;
        while (k < to && txnamechar(open.charAt(k))) k = k + 1;
        if (k === start) break;
        var name = open.slice(start, k);
        while (k < to && open.charAt(k) === ' ') k = k + 1;
        if (open.charAt(k) !== '=') continue;
        k = k + 1;
        while (k < to && open.charAt(k) === ' ') k = k + 1;
        var q = open.charAt(k);
        if (q !== '"' && q !== "'") continue;
        var close = open.indexOf(q, k + 1);
        if (close === -1) break;
        attrs[name] = open.slice(k + 1, close);
        k = close + 1;
    }
    return attrs;
}

function txhtmlat(s, i) {
    if (s.charAt(i) !== '<') return null;
    var j = i + 1;
    var start = j;
    while (j < s.length && txnamechar(s.charAt(j))) j = j + 1;
    if (j === start) return null;
    var tag = s.slice(start, j).toLowerCase();
    var nextc = s.charAt(j);
    if (nextc !== '>' && nextc !== '/' && nextc !== ' ') return null;
    var open = s.indexOf('>', j);
    if (open === -1) return null;
    var attrs = txattrsat(s, j, open);
    if (txvoidtag(tag)) return { node: txblockelement(tag, attrs, txtextnode('')), next: open + 1 };
    var mark = '</' + tag + '>';
    var close = s.toLowerCase().indexOf(mark, open + 1);
    if (close === -1) return null;
    var inner = s.slice(open + 1, close);
    var kids = (inner.trim().length === 0) ? [] : txparsedocument(inner);
    var content = kids.length === 0 ? txtextnode('') : (kids.length === 1 ? kids[0] : txlistnode(kids));
    return { node: txblockelement(tag, attrs, content), next: close + mark.length };
}

function txparsedocument(s) {
    var nodes = [];
    var i = 0;
    while (i < s.length) {
        var h = txheadingat(s, i);
        if (h) { nodes.push(txblockheading(h.level, h.text)); i = h.next; continue; }
        var l = txlistat(s, i);
        if (l) { for (var a = 0; a < l.nodes.length; a++) nodes.push(l.nodes[a]); i = l.next; continue; }
        var x = txhtmlat(s, i);
        if (x) { nodes.push(x.node); i = x.next; continue; }
        var jn = txjsonat(s, i);
        if (jn) { nodes.push(jn.node); i = jn.next; continue; }
        var j = i;
        while (j < s.length) {
            var c = s.charAt(j);
            if (c === '{' || c === '[' || c === '<') break;
            if ((c === '#' || c === '-' || c === '*' || c === '+') && txlinestart(s, j)) break;
            j = j + 1;
        }
        if (j === i) { nodes.push(txtextnode(s.charAt(i))); i = i + 1; continue; }
        var run = s.slice(i, j);
        if (run.trim().length > 0) nodes.push(txtextnode(run.trim()));
        i = j;
    }
    return nodes;
}

function txnode(v) {
    if (typeof v === 'string') {
        var trimmed = String(v).trim();
        if (trimmed.charAt(0) === '<') {
            var items = txparsedocument(v);
            if (items.length === 0) return txtextnode('');
            return items.length === 1 ? items[0] : items;
        }
        var classified = txclassifyvalue(v);
        if (classified.length === 0) return txtextnode('');
        return classified.length === 1 ? classified[0] : classified;
    }
    return txfromvalue(v);
}

function txcanonicalmap(v) {
    if (v === null || v === undefined) return txtext('');
    if (typeof v === 'object' && typeof v.tag === 'string') return v;
    if (typeof v === 'object' && typeof v.text === 'string') return txtext(v.text);
    if (Array.isArray(v)) {
        var items = [];
        for (var i = 0; i < v.length; i++) items.push(txelem('li', {}, [txcanonicalmap(v[i])]));
        return txelem('ul', {}, items);
    }
    var t = typeof v;
    if (t === 'object') {
        var kids = [];
        var keys = Object.keys(v);
        for (var k = 0; k < keys.length; k++) {
            var label = (typeof txkeynormal === 'function') ? txkeynormal(keys[k]) : String(keys[k]).trim();
            kids.push(txelem('dt', {}, [txtext(label)]));
            kids.push(txelem('dd', {}, [txcanonicalmap(v[keys[k]])]));
        }
        return txelem('dl', {}, kids);
    }
    if (t === 'number' || t === 'boolean') return txtext(String(v));
    if (t === 'string') {
        var classified = txclassifyvalue(v);
        if (classified.length === 0) return txtext('');
        if (classified.length === 1) return txproject(classified[0]);
        var kids = [];
        for (var q = 0; q < classified.length; q++) kids.push(txproject(classified[q]));
        return txelem('div', {}, kids);
    }
    return txtext(String(v));
}

function txentry(v) {
    if (v && typeof v === 'object' && !Array.isArray(v) &&
        (typeof v.tag === 'string' || typeof v.text === 'string')) return v;
    var node = txnode(v);
    if (Array.isArray(node)) return txelem('div', {}, node.map(txproject));
    return txproject(node);
}
var TXDEFAULTRULES = Object.freeze([
    Object.freeze({ op: 'splitmd', order: 10,
        consumes: 'a text child containing a line break with a markdown heading or list line',
        emits: 'h1-h6, p, or li[h] marked splitmd' }),
    Object.freeze({ op: 'payloadline', order: 15,
        consumes: 'a text child holding a payload at index 0 or after a label',
        emits: 'the entry tree in place, or dl[dt(label),dd(entry)] marked payloadline' }),
    Object.freeze({ op: 'keystrip', order: 20,
        consumes: 'a dt inside dl or div whose text matches the structured-key predicate',
        emits: 'the same dt marked keystrip, holding the normalised label only' }),
    Object.freeze({ op: 'pairwrap', order: 30,
        consumes: 'an unmarked container whose significant children are all dt/dd, or all containers of dt/dd',
        emits: 'dl marked pairwrap' }),
    Object.freeze({ op: 'retag', order: 40,
        consumes: 'a p that is a standalone line beside a non-list element, holding no heading',
        emits: 'h3 marked retag' }),
    Object.freeze({ op: 'lift', order: 50,
        consumes: 'a p whose next significant sibling is a list and whose text is at most 120 characters',
        emits: 'div.tx-section with p.tx-label and the list, or li[div.tx-section]' }),
    Object.freeze({ op: 'group', order: 60, mintextlen: 240,
        consumes: 'two or more consecutive unmarked pair containers above the text threshold',
        emits: 'div.tx-group marked group' }),
    Object.freeze({ op: 'unwrap', order: 70,
        consumes: 'a div with no attributes and exactly one element child that is not a key or a value',
        emits: 'that child' })
]);

function gettxtransformset() {
    return TXDEFAULTRULES;
}

function txtrulekey(rule) {
    if (!rule || typeof rule !== 'object') return '';
    if (typeof rule.op !== 'string') return '';
    return rule.op;
}

function txtmergerules(overrides) {
    if (!Array.isArray(overrides) || overrides.length === 0) return TXDEFAULTRULES;

    var out = [];
    var i, j;
    for (i = 0; i < TXDEFAULTRULES.length; i++) out.push(TXDEFAULTRULES[i]);

    for (i = 0; i < overrides.length; i++) {
        var rule = overrides[i];
        var key = txtrulekey(rule);
        if (key === '') continue;

        var found = -1;
        for (j = 0; j < out.length; j++) {
            if (txtrulekey(out[j]) === key) { found = j; break; }
        }

        if (rule.enabled === false) {
            if (found !== -1) out.splice(found, 1);
            continue;
        }

        if (found === -1) out.push(rule);
        else out[found] = rule;
    }

    return Object.freeze(out);
}

function txtcommandsfromrules(rules, textlen) {
    var set = Array.isArray(rules) ? rules : TXDEFAULTRULES;
    var out = [];
    for (var i = 0; i < set.length; i++) {
        var rule = set[i];
        if (typeof rule.mintextlen === 'number' && !(textlen > rule.mintextlen)) continue;
        out.push({ op: rule.op, args: (rule.args && typeof rule.args === 'object') ? rule.args : {} });
    }
    return out;
}


function txtypewhy(name, value) {
    if (name === 'tx-canonical-tree') {
        if (txnodekind(value) !== 'element') return 'not a canonical root';
        return '';
    }
    if (name === 'tx-env') {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return 'not an object';
        if (!value.context || typeof value.context !== 'object') return 'no context';
        if (!value.content || typeof value.content !== 'object') return 'no content';
        return '';
    }
    if (name === 'tx-commands') {
        if (!Array.isArray(value)) return 'not an array';
        for (var i = 0; i < value.length; i++) {
            var cmd = value[i];
            if (!cmd || typeof cmd !== 'object') return 'command ' + String(i) + ' is not an object';
            if (typeof cmd.op !== 'string' || cmd.op.length === 0) return 'command ' + String(i) + ' names no op';
        }
        return '';
    }
    if (!Array.isArray(value)) return 'not an array';
    for (var j = 0; j < value.length; j++) {
        var rule = value[j];
        if (!rule || typeof rule !== 'object') return 'rule ' + String(j) + ' is not an object';
        if (typeof rule.effect !== 'string') return 'rule ' + String(j) + ' declares no effect';
    }
    return '';
}

function txtypecheck(value, schema) {
    var name = (schema && typeof schema.carries === 'string') ? 'tx-canonical-tree'
        : (schema && Array.isArray(schema.fields)) ? 'tx-env'
        : (schema && schema.items === 'op') ? 'tx-commands'
        : (schema && schema.items === 'effect') ? 'rule-table'
        : '';
    if (name.length === 0) return false;
    return txtypewhy(name, value).length === 0;
}

txregister('tx.typecheck', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification' },
    inputs: { value: 'tx-any', schema: 'tx-type-schema' },
    outputs: { ok: 'tx-boolean' },
    fn: function (input) { return { ok: txtypecheck(input.value, input.schema) }; }
});

var TXCONVERTMAXPASSES = 8;

function txshapecanon(n) {
    return JSON.stringify(n);
}

function txsamecanonical(a, b) {
    return txshapecanon(a) === txshapecanon(b);
}

function txconvertdeep(tree, env, commands) {
    return txapplydeep(tree, function (node) {
        return txruncommands(node, env, commands).tree;
    }, '');
}

function txconvertpass(tree, env, commands) {
    var applied = [];
    var out = txapplydeep(tree, function (node) {
        var r = txruncommands(node, env, commands);
        for (var i = 0; i < r.applied.length; i++) if (applied.indexOf(r.applied[i]) === -1) applied.push(r.applied[i]);
        return r.tree;
    }, '');
    return { tree: out, applied: applied };
}

function txconvert(tree, env, commands) {
    if (!tree || typeof tree !== 'object' || Array.isArray(tree)) {
        return {
            ok: false,
            refusal: { unrepresentable: { field: '', reason: 'not-an-element' } },
            tree: tree,
            passes: 0,
            closed: false,
            bound: TXCONVERTMAXPASSES
        };
    }
    var current = tree;
    var passes = 0;
    var closed = false;

    var all = [];
    while (passes < TXCONVERTMAXPASSES) {
        var pass = txconvertpass(current, env, commands);
        var next = pass.tree;
        passes++;
        for (var a = 0; a < pass.applied.length; a++) {
            if (all.indexOf(pass.applied[a]) === -1) all.push(pass.applied[a]);
        }
        if (txsamecanonical(next, current)) {
            closed = true;
            break;
        }
        current = next;
    }

    return {
        tree: current,
        passes: passes,
        closed: closed,
        bound: TXCONVERTMAXPASSES,
        applied: all
    };
}


var TXFIELDVOCAB = Object.freeze({
    from: Object.freeze(['pair', 'list', 'heading']),
    pick: Object.freeze(['text', 'number', 'text[]'])
});

function gettxfieldvocab() {
    return TXFIELDVOCAB;
}

function txinlist(list, value) {
    for (var i = 0; i < list.length; i++) {
        if (list[i] === value) return true;
    }
    return false;
}

function txfieldwhy(rule) {
    if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return 'not-a-field';
    if (typeof rule.id !== 'string' || rule.id.length === 0) return 'missing-id';
    if (typeof rule.key !== 'string' || rule.key.length === 0) return 'missing-key';
    if (!txinlist(TXFIELDVOCAB.from, rule.from)) return 'unknown-from';
    if (!txinlist(TXFIELDVOCAB.pick, rule.pick)) return 'unknown-pick';
    return '';
}

function txlabelnormal(s) {
    var t = String(s === null || s === undefined ? '' : s);
    var start = 0;
    var end = t.length;
    function spaceish(c) { return c === ' ' || c === '\t' || c === '\n' || c === '\r'; }
    while (start < end && (spaceish(t.charAt(start)) || t.charAt(start) === '*')) start = start + 1;
    while (end > start && (spaceish(t.charAt(end - 1)) || t.charAt(end - 1) === ':')) end = end - 1;
    return t.substring(start, end).toLowerCase();
}

function txsignificant(n) {
    if (!n) return false;
    if (typeof n.text === 'string') return n.text.trim().length > 0;
    return true;
}

function txwalkall(n, visit) {
    if (Array.isArray(n)) {
        for (var a = 0; a < n.length; a++) txwalkall(n[a], visit);
        return;
    }
    if (!n || typeof n !== 'object') return;
    visit(n);
    var kids = Array.isArray(n.children) ? n.children : [];
    for (var i = 0; i < kids.length; i++) txwalkall(kids[i], visit);
}

function txfirstwhere(tree, test) {
    var found = null;
    txwalkall(tree, function (n) {
        if (found !== null) return;
        if (test(n)) found = n;
    });
    return found;
}

function txisheading(n) {
    if (!n || typeof n.tag !== 'string') return false;
    var t = n.tag;
    return t.length === 2 && t.charAt(0) === 'h' && t.charAt(1) >= '1' && t.charAt(1) <= '6';
}


function txpairvalue(tree, key) {
    var want = txlabelnormal(key);
    var dt = txfirstwhere(tree, function (n) {
        return !!n && n.tag === 'dt' && txlabelnormal(txtextof(n)) === want;
    });
    if (!dt) return null;
    var parentkids = null;
    txwalkall(tree, function (n) {
        if (parentkids !== null) return;
        var kids = Array.isArray(n.children) ? n.children : [];
        for (var i = 0; i < kids.length; i++) {
            if (kids[i] === dt) { parentkids = kids; return; }
        }
    });
    if (!parentkids) return null;
    var at = parentkids.indexOf(dt);
    for (var j = at + 1; j < parentkids.length; j++) {
        if (parentkids[j] && parentkids[j].tag === 'dd') return parentkids[j];
    }
    return null;
}

function txlistitems(node) {
    if (!node) return null;
    if (node.tag === 'ul' || node.tag === 'ol') return node;
    return txfirstwhere(node, function (n) {
        return !!n && (n.tag === 'ul' || n.tag === 'ol');
    });
}

function txlistfromtree(tree, key) {
    var want = txlabelnormal(key);
    var heading = txfirstwhere(tree, function (n) {
        return txisheading(n) && txlabelnormal(txtextof(n)) === want;
    });
    if (heading) {
        var search = null;
        txwalkall(tree, function (n) {
            if (search !== null) return;
            var kids = Array.isArray(n.children) ? n.children : [];
            for (var i = 0; i < kids.length; i++) {
                if (kids[i] === heading) {
                    for (var j = i + 1; j < kids.length; j++) {
                        if (txsignificant(kids[j])) { search = kids[j]; return; }
                    }
                }
            }
        });
        var list = txlistitems(search);
        if (list) return list;
    }
    var dd = txpairvalue(tree, key);
    if (dd) return txlistitems(dd);
    return null;
}

function txheadingvalue(tree, key) {
    var want = txlabelnormal(key);
    var h = txfirstwhere(tree, function (n) {
        return txisheading(n) && txlabelnormal(txtextof(n)) === want;
    });
    return h ? h : null;
}

function txlisttexts(list) {
    var out = [];
    if (!list) return out;
    var kids = Array.isArray(list.children) ? list.children : [];
    for (var i = 0; i < kids.length; i++) {
        if (kids[i] && kids[i].tag === 'li') out.push(txtextof(kids[i]).trim());
    }
    return out;
}


function txclonefield(rule) {
    var out = {};
    var keys = Object.keys(rule);
    for (var i = 0; i < keys.length; i++) out[keys[i]] = rule[keys[i]];
    return Object.freeze(out);
}

function mergeyjrules(table, overrides) {
    var base = (table && Array.isArray(table.fields)) ? table.fields : [];
    var out = [];
    var i, j, seen;
    for (i = 0; i < base.length; i++) out.push(txclonefield(base[i]));
    var list = Array.isArray(overrides) ? overrides : [];
    for (i = 0; i < list.length; i++) {
        var o = list[i];
        if (!o || typeof o.id !== 'string') continue;
        seen = -1;
        for (j = 0; j < out.length; j++) if (out[j].id === o.id) seen = j;
        if (o.enabled === false) {
            if (seen !== -1) out.splice(seen, 1);
            continue;
        }
        if (seen === -1) { out.push(txclonefield(o)); continue; }
        out[seen] = txclonefield(o);
    }
    return Object.freeze({
        id: table && table.id ? table.id : '',
        version: table && table.version ? table.version : '',
        member: table && table.member ? table.member : 'record@1',
        fields: Object.freeze(out)
    });
}


function txpicktext(node) {
    if (!node) return null;
    var t = txtextof(node).trim();
    return t.length === 0 ? null : t;
}

function recordfromtree(tree, table, numeric) {
    var iselement = function (x) { return !!x && typeof x === 'object' && !Array.isArray(x); };
    if (Array.isArray(tree)) {
        for (var e = 0; e < tree.length; e++) {
            if (!iselement(tree[e])) {
                return { ok: false, refusal: { unrepresentable: { field: '', reason: 'not-a-fragment' } } };
            }
        }
    } else if (!iselement(tree)) {
        return { ok: false, refusal: { unrepresentable: { field: '', reason: 'no-tree' } } };
    }
    if (!table || !Array.isArray(table.fields)) {
        return { ok: false, refusal: { unrepresentable: { field: '', reason: 'no-table' } } };
    }
    if (table.member && table.member !== 'record@1') {
        return { ok: false, refusal: { unrepresentable: { field: '', reason: 'wrong-member' } } };
    }
    var i;
    for (i = 0; i < table.fields.length; i++) {
        var why = txfieldwhy(table.fields[i]);
        if (why !== '') return { ok: false, refusal: { unrepresentable: { field: table.fields[i].id || '', reason: why } } };
    }
    var record = {};
    var declared = [];
    for (i = 0; i < table.fields.length; i++) {
        var f = table.fields[i];
        declared.push(f.id);
        var value = null;
        if (f.from === 'pair') {
            var dd = txpairvalue(tree, f.key);
            if (f.pick === 'text[]') value = txlisttexts(txlistitems(dd));
            else value = txpicktext(dd);
        } else if (f.from === 'list') {
            var list = txlistfromtree(tree, f.key);
            if (f.pick === 'text[]') value = txlisttexts(list);
            else value = txpicktext(list);
        } else {
            value = txpicktext(txheadingvalue(tree, f.key));
        }
        if (f.pick === 'number' && value !== null) {
            if (typeof numeric !== 'function') {
                return { ok: false, refusal: { unrepresentable: { field: f.id, reason: 'declared-predicate-required' } } };
            }
            if (numeric(value) !== true) {
                return { ok: false, refusal: { unrepresentable: { field: f.id, reason: 'not-numeric' } } };
            }
            value = Number(value);
        }
        if (value === null && f.required === true) {
            return { ok: false, refusal: { unrepresentable: { field: f.id, reason: 'missing' } } };
        }
        record[f.id] = value;
    }
    var keys = Object.keys(record);
    for (i = 0; i < keys.length; i++) {
        if (declared.indexOf(keys[i]) === -1) {
            return { ok: false, refusal: { unrepresentable: { field: keys[i], reason: 'undeclared-field' } } };
        }
    }
    return { ok: true, record: Object.freeze(record) };
}
