












var FRAMEWORKBLOCKREGISTRY = {};

function registerframeworkblock(id, spec) {
    if (typeof id !== 'string' || id.length === 0) {
        throw new TypeError('[FRAMEWORKBLOCK] id must be a non-empty string');
    }
    if (!spec || typeof spec !== 'object') {
        throw new TypeError('[FRAMEWORKBLOCK] spec must be an object: ' + id);
    }
    if (spec.type !== 'fn') {
        throw new TypeError('[FRAMEWORKBLOCK] type must be "fn": ' + id);
    }
    if (!spec.inputs || typeof spec.inputs !== 'object') {
        throw new TypeError('[FRAMEWORKBLOCK] inputs must be an object: ' + id);
    }
    if (!spec.outputs || typeof spec.outputs !== 'object') {
        throw new TypeError('[FRAMEWORKBLOCK] outputs must be an object: ' + id);
    }
    if (spec.deps !== undefined) {
        throw new TypeError('[FRAMEWORKBLOCK] a primitive declares no deps: ' + id);
    }
    if (spec.purity !== 'pure') {
        throw new TypeError('[FRAMEWORKBLOCK] purity must be "pure": ' + id);
    }
    if (Object.prototype.hasOwnProperty.call(FRAMEWORKBLOCKREGISTRY, id)) {
        throw new Error('[FRAMEWORKBLOCK] duplicate id: ' + id);
    }
    FRAMEWORKBLOCKREGISTRY[id] = {
        id: id,
        type: spec.type,
        inputs: spec.inputs,
        outputs: spec.outputs,
        purity: spec.purity,
        meta: (spec.meta && typeof spec.meta === 'object') ? spec.meta : {},
        fn: (typeof spec.fn === 'function') ? spec.fn : null
    };
}

function frameworkblockfn(id) {
    if (!Object.prototype.hasOwnProperty.call(FRAMEWORKBLOCKREGISTRY, id)) return null;
    return FRAMEWORKBLOCKREGISTRY[id].fn;
}

function frameworkblock(id) {
    if (!Object.prototype.hasOwnProperty.call(FRAMEWORKBLOCKREGISTRY, id)) return null;
    return FRAMEWORKBLOCKREGISTRY[id];
}

function frameworkblockids() {
    var out = [];
    var keys = Object.keys(FRAMEWORKBLOCKREGISTRY);
    for (var i = 0; i < keys.length; i++) out.push(keys[i]);
    return out;
}






function yjnodekind(n) {
    if (!n || typeof n !== 'object') return 'unknown';
    if (typeof n.tag === 'string') return 'element';
    if (typeof n.text === 'string') return 'text';
    return 'unknown';
}


function yjtagof(n) {
    if (yjnodekind(n) === 'element') return n.tag;
    return '';
}


function yjattrsof(n) {
    if (yjnodekind(n) !== 'element') return {};
    if (n.attrs && typeof n.attrs === 'object' && !Array.isArray(n.attrs)) return n.attrs;
    return {};
}



function yjtextof(n) {
    if (!n || typeof n !== 'object') return '';
    if (typeof n.text === 'string') return n.text;
    if (Array.isArray(n.children)) {
        return n.children.reduce(function (acc, c) {
            return acc + yjtextof(c);
        }, '');
    }
    return '';
}


function yjsubnodes(n) {
    if (yjnodekind(n) !== 'element') return [];
    if (Array.isArray(n.children)) return n.children;
    return [];
}





registerframeworkblock('yjnodekind', {
    type: 'fn', inputs: { n: 'node' }, outputs: { kind: 'string' }, purity: 'pure' });

registerframeworkblock('yjtagof', {
    type: 'fn', inputs: { n: 'node' }, outputs: { tag: 'string' }, purity: 'pure' });

registerframeworkblock('yjattrsof', {
    type: 'fn', inputs: { n: 'node' }, outputs: { attrs: 'object' }, purity: 'pure' });

registerframeworkblock('yjtextof', {
    type: 'fn', inputs: { n: 'node' }, outputs: { text: 'string' }, purity: 'pure' });

registerframeworkblock('yjsubnodes', {
    type: 'fn', inputs: { n: 'node' }, outputs: { nodes: 'array' }, purity: 'pure' });
