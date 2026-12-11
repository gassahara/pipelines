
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