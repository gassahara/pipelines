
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

function txsettle(value, env, rules) {
    var kind = txinputkind(value);
    var node = txnode(value);
    var shape = Array.isArray(node) ? 'fragment' : 'tree';
    var root = Array.isArray(node) ? txelem('div', {}, node.map(txproject)) : txproject(node);
    if (txnodekind(root) !== 'element') root = txelem('div', {}, [root]);
    var textlen = txtreetextlen(root);
    var cmds = txtcommandsfromrules((Array.isArray(rules) && rules.length > 0) ? rules : TXDEFAULTRULES, textlen);
    var passes = 0;
    var closed = false;
    var applied = [];
    var current = root;
    while (passes < TXCONVERTMAXPASSES) {
        var pass = txconvertpass(current, env, cmds);
        passes++;
        for (var i = 0; i < pass.applied.length; i++) {
            if (applied.indexOf(pass.applied[i]) === -1) applied.push(pass.applied[i]);
        }
        if (txsamecanonical(pass.tree, current)) { closed = true; break; }
        current = pass.tree;
    }
    var out = (shape === 'fragment' && Array.isArray(current.children)) ? current.children : current;
    return { tree: out, passes: passes, closed: closed, bound: TXCONVERTMAXPASSES, applied: applied, kind: kind,
             shape: shape, member: (shape === 'fragment') ? 'tx-fragment@1' : 'tx-tree@1' };
}
