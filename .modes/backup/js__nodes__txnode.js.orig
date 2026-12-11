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
