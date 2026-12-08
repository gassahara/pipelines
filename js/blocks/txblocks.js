function txmdheading(line) {
    var i = 0;
    while (i < line.length && line.charAt(i) === '#') i++;
    if (i === 0 || i > 6) return null;
    if (i < line.length && line.charAt(i) !== ' ') return null;
    return { level: i, text: line.slice(i + 1) };
}

function txmdlines(text) {
    var lines = String(text === undefined || text === null ? '' : text).split('\n');
    var out = [];
    var fenced = false;
    lines.forEach(function (line) {
        var j = 0;
        while (j < line.length && line.charAt(j) === ' ') j++;
        var t = line.slice(j);
        if (t.slice(0, 3) === '```') { fenced = !fenced; out.push({ tag: '', text: line }); return; }
        if (fenced) { out.push({ tag: '', text: line }); return; }
        var h = txmdheading(t);
        if (h) { out.push({ tag: 'h' + String(h.level), text: h.text }); return; }
        out.push({ tag: '', text: line });
    });
    return out;
}

function txstructuredkey(text) {
    var s = String(text === undefined || text === null ? '' : text);
    var at = s.indexOf('[{');
    if (at === -1) at = s.indexOf('":[');
    if (at === -1) return { structured: false, label: s };
    var prefix = s.slice(0, at);
    var j = prefix.length;
    while (j > 0 && prefix.charAt(j - 1) === ' ') j--;
    return { structured: true, label: prefix.slice(0, j) };
}

function txkeynormal(text) {
    var s = String(text === undefined || text === null ? '' : text);
    var ks = txstructuredkey(s);
    if (!ks.structured) return s.trim();
    var lab = ks.label.trim();
    while (lab.length > 0) {
        var c = lab.charAt(lab.length - 1);
        if (c === '"' || c === ':' || c === ' ' || c === '[') lab = lab.slice(0, -1).trim();
        else break;
    }
    while (lab.length > 0 && lab.charAt(0) === '"') lab = lab.slice(1).trim();
    return lab.length > 0 ? lab : 'field';
}

function txispairtag(n) {
    var t = txtag(n);
    return t === 'dt' || t === 'dd';
}

function txallpairchildren(el) {
    var sig = txsignificantkids(txkids(el));
    if (sig.length === 0) return false;
    for (var i = 0; i < sig.length; i++) {
        if (txnodekind(sig[i]) !== 'element' || !txispairtag(sig[i])) return false;
    }
    return true;
}

function txiswhitespacetextnode(n) {
    if (txnodekind(n) !== 'text') return false;
    return String(txtextof(n)).trim().length === 0;
}

function txsignificantkids(children) {
    var out = [];
    var list = Array.isArray(children) ? children : [];
    for (var i = 0; i < list.length; i++) {
        if (!txiswhitespacetextnode(list[i])) out.push(list[i]);
    }
    return out;
}

function txsignificantnextindex(children, i) {
    var list = Array.isArray(children) ? children : [];
    for (var j = i + 1; j < list.length; j++) {
        if (!txiswhitespacetextnode(list[j])) return j;
    }
    return -1;
}

function txsignificantnext(children, i) {
    var at = txsignificantnextindex(children, i);
    return at === -1 ? null : children[at];
}

function txatomparts(part) {
    var level = 0;
    if (typeof part.tag === 'string' && part.tag.length > 1 && part.tag.charAt(0) === 'h') {
        level = Number(part.tag.slice(1));
        if (!(level > 0 && level < 7)) level = 0;
    }
    return { level: level, text: part.text };
}

function txemitrun(atoms, baseattrs) {
    var kids = [];
    var any = false;
    for (var i = 0; i < atoms.length; i++) {
        if (atoms[i].node !== undefined) { kids.push(atoms[i].node); any = true; continue; }
        if (String(atoms[i].text).length > 0) { kids.push(txtext(atoms[i].text)); any = true; }
    }
    if (!any) return null;
    return txelem('p', txmark(baseattrs, 'splitmd'), kids);
}

function txemitheading(atom, parenttag) {
    var h = txelem('h' + String(atom.level), txmark({}, 'splitmd'), [txtext(atom.text)]);
    if (parenttag === 'ul' || parenttag === 'ol') return txelem('li', txmark({}, 'splitmd'), [h]);
    return h;
}

function txsplitblock(children, baseattrs, parenttag) {
    var atoms = [];
    var i;
    for (i = 0; i < children.length; i++) {
        var c = children[i];
        if (txnodekind(c) === 'text') {
            var parts = txmdlines(c.text);
            for (var j = 0; j < parts.length; j++) atoms.push(txatomparts(parts[j]));
        } else {
            atoms.push({ level: 0, node: c });
        }
    }
    var blocks = [];
    var run = [];
    function flush() {
        var p = txemitrun(run, baseattrs);
        if (p !== null) blocks.push(p);
        run = [];
    }
    for (i = 0; i < atoms.length; i++) {
        if (atoms[i].level > 0) {
            flush();
            blocks.push(txemitheading(atoms[i], parenttag));
        } else {
            run.push(atoms[i]);
        }
    }
    flush();
    return blocks;
}

function txexandsplitmd(children, parenttag) {
    var out = [];
    var list = Array.isArray(children) ? children : [];
    for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (txmarked(c)) { out.push(c); continue; }
        if (txnodekind(c) === 'text') {
            var parts = txmdlines(c.text);
            var any = false;
            for (var j = 0; j < parts.length; j++) if (parts[j].tag) any = true;
            if (!any) { out.push(c); continue; }
            var blocks = txsplitblock([c], {}, parenttag);
            for (var k = 0; k < blocks.length; k++) out.push(blocks[k]);
            continue;
        }
        if (txtag(c) === 'p') {
            var inner = txkids(c);
            var holds = false;
            for (var m = 0; m < inner.length; m++) {
                if (txnodekind(inner[m]) !== 'text') continue;
                var ip = txmdlines(inner[m].text);
                for (var n = 0; n < ip.length; n++) if (ip[n].tag) holds = true;
            }
            if (holds) {
                var pblocks = txsplitblock(inner, c.attrs, parenttag);
                for (var q = 0; q < pblocks.length; q++) out.push(pblocks[q]);
                continue;
            }
        }
        out.push(c);
    }
    return out;
}

function txliftrun(children, parenttag) {
    var out = [];
    for (var i = 0; i < children.length; i++) {
        var c = children[i];
        var ni = txsignificantnextindex(children, i);
        var next = ni === -1 ? null : children[ni];
        var ctag = txtag(c);
        var ntag = next ? txtag(next) : '';
        if (!txmarked(c) && ctag === 'p' && next !== null && (ntag === 'ul' || ntag === 'ol')) {
            var label = txtextof(c).trim();
            if (label.length > 0 && label.length <= 120) {
                if (parenttag === 'ul' || parenttag === 'ol') {
                    out.push(txelem('li', txmark({}, 'lift'), [
                        txelem('div', txmark({ 'class': 'tx-section' }, 'lift'), [
                            txelem('p', txmark({ 'class': 'tx-label' }, 'lift'), [txtext(label)]),
                            next
                        ])
                    ]));
                } else {
                    out.push(txelem('div', txmark({ 'class': 'tx-section' }, 'lift'), [
                        txelem('p', txmark({ 'class': 'tx-label' }, 'lift'), [txtext(label)]),
                        next
                    ]));
                }
                i = ni;
                continue;
            }
        }
        out.push(c);
    }
    return out;
}

function txgrouprun(children) {
    var out = [];
    var i = 0;
    while (i < children.length) {
        var c = children[i];
        var ctag = txtag(c);
        var runnable = (ctag === 'dl' || ctag === 'div');
        if (!runnable || txmarked(c)) { out.push(c); i++; continue; }
        var run = [c];
        var j = i + 1;
        while (j < children.length) {
            if (txiswhitespacetextnode(children[j])) { j++; continue; }
            if (txtag(children[j]) === ctag && !txmarked(children[j])) { run.push(children[j]); j++; continue; }
            break;
        }
        if (run.length >= 2) {
            out.push(txelem('div', txmark({ 'class': 'tx-group' }, 'group'), run));
            i = j;
            continue;
        }
        out.push(c);
        i++;
    }
    return out;
}

function txwalkchildren(children) {
    var out = [];
    children.forEach(function (c) { out.push(txwalk(c)); });
    return out;
}

function txwalk(n) {
    if (txnodekind(n) === 'text') return n;
    if (txmarked(n)) return n;
    var el = txelem(n.tag, n.attrs, txwalkchildren(txkids(n)));
    return el;
}

function txapplydeep(n, fn, parenttag) {
    if (txnodekind(n) !== 'element') return n;
    var kids = [];
    txkids(n).forEach(function (c) {
        kids.push(txnodekind(c) === 'element' ? txapplydeep(c, fn, txtag(n)) : c);
    });
    return fn(txelem(n.tag, n.attrs, kids), parenttag);
}

function txstandaloneline(n, siblings, i) {
    var text = txtextof(n).trim();
    if (text.length === 0) return false;
    if (text.length > TXSTANDALONEMAXCHARS) return false;
    if (txstructuredkey(text).structured) return false;
    var next = txsignificantnext(siblings, i);
    if (next === null) return false;
    if (txnodekind(next) !== 'element') return false;
    var t = txtag(next);
    return t !== 'ul' && t !== 'ol';
}

function txretagrun(children) {
    var out = [];
    var list = Array.isArray(children) ? children : [];
    for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (!txmarked(c) && txtag(c) === 'p' && txstandaloneline(c, list, i)) {
            // P-21 / N2 — a paragraph that already carries a decided heading is not a candidate
            // for retagging: re-wrapping it here is what produced h3[h2[…]]. It is left alone for
            // `lift` to unwrap.
            var inner = txkids(c);
            var carriesheading = false;
            for (var j = 0; j < inner.length; j++) {
                if (txnodekind(inner[j]) === 'element' && txisheadingtag(txtag(inner[j]))) {
                    carriesheading = true;
                    break;
                }
            }
            if (carriesheading) {
                out.push(c);
                continue;
            }
            out.push(txelem('h3', txmark(txattrs(c), 'retag'), txkids(c)));
            continue;
        }
        out.push(c);
    }
    return out;
}

var TXVERBS = Object.freeze({

    splitmd: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (txmarked(el)) return el;
            if (parent === 'dd') return el;
            return txelem(el.tag, el.attrs, txexandsplitmd(el.children, el.tag));
        });
    },

    pairwrap: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (parent === 'dl') return el;
            if (!txmarked(el) && el.tag === 'div' && txallpairchildren(el)) {
                return txelem('dl', txmark(el.attrs, 'pairwrap'), txsignificantkids(el.children));
            }
            return el;
        });
    },

    keystrip: function (tree) {
        // P-16′ — a shape defect is repaired where it is, never delegated downstream. A structured
        // `dt` label ("molecules[{"name"") is repaired IN PLACE: the pair stays a dt/dd pair, and
        // pairwrap later puts it in a dl. The old form rebuilt the pair as div[p,div] and destroyed
        // it — which is exactly the damage ISSUE-24 measured on the card.
        return txapplydeep(tree, function (el) {
            if (txmarked(el)) return el;
            if (el.tag !== 'dl' && el.tag !== 'div') return el;
            var kids = el.children;
            var kept = [];
            for (var i = 0; i < kids.length; i++) {
                var k = kids[i];
                if (txnodekind(k) === 'element' && txtag(k) === 'dt') {
                    var ks = txstructuredkey(txtextof(k));
                    if (ks.structured) {
                        kept.push(txelem('dt', txmark(k.attrs, 'keystrip'), [txtext(txkeynormal(txtextof(k)))]));
                        continue;
                    }
                }
                kept.push(k);
            }
            return txelem(el.tag, el.attrs, kept);
        });
    },

    retag: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (txmarked(el)) return el;
            if (parent === 'dd' || parent === 'dl') return el;
            // P-21 — an element that is already a heading has been decided. Retagging it again
            // manufactures h3[h2[…]]: a heading inside a heading, which N2 forbids.
            if (txisheadingtag(el.tag)) return el;
            // a wrapper holding a decided heading is not retagged either: retagging it would bury
            // the heading one level deeper (p[h2] → h3[h2]), which N2 forbids. `lift` removes it.
            var rekids = txsignificantkids(el.children);
            for (var ri = 0; ri < rekids.length; ri++) {
                if (txnodekind(rekids[ri]) === 'element' && txisheadingtag(txtag(rekids[ri]))) return el;
            }
            return txelem(el.tag, el.attrs, txretagrun(el.children));
        });
    },

    unwrap: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (parent === 'dd' || parent === 'dl') return el;
            if (!txmarked(el) && el.tag === 'div') {
                var names = Object.keys(txattrs(el));
                if (names.length === 0 && el.children.length === 1 && txnodekind(el.children[0]) === 'element' &&
                    !txispairtag(el.children[0])) {
                    return el.children[0];
                }
            }
            return el;
        });
    },

    lift: function (tree) {
        // P-21 — a wrapper whose only significant child is a decided heading is nothing but a
        // nesting defect: the heading is lifted out of it. This is what `lift` is named for, and
        // what it must do for N2 to hold after splitmd.
        return txapplydeep(tree, function (el, parent) {
            if (txmarked(el)) return el;
            if (parent === 'dd' || parent === 'dl') return el;
            if (txisheadingtag(el.tag)) return el;
            var sig = txsignificantkids(el.children);
            if (sig.length === 1 && txnodekind(sig[0]) === 'element' && txisheadingtag(txtag(sig[0]))) {
                return sig[0];
            }
            return txelem(el.tag, el.attrs, txliftrun(el.children, el.tag));
        });
    },

    group: function (tree) {
        return txapplydeep(tree, function (el, parent) {
            if (txmarked(el)) return el;
            if (parent === 'dd') return el;
            return txelem(el.tag, el.attrs, txgrouprun(el.children));
        });
    },

    // R-8 — the tree-level counterpart of the entry: a payload that survived entry (a markdown line, a sliced
    // record value) is materialised here, whole, by the same entry. Scope: any element's children.
    payloadline: function (tree) {
        return txapplydeep(tree, function (el) {
            if (txmarked(el)) return el;
            return txelem(el.tag, el.attrs, txpayloadchildren(el.children));
        });
    }
});

function txpayloadchildren(children) {
    var out = [];
    var list = Array.isArray(children) ? children : [];
    for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (txnodekind(c) !== 'text') { out.push(c); continue; }
        var text = String(c.text);
        if (text.trim().length === 0) { out.push(c); continue; }
        var at = txpayloadstart(text);
        if (at === 0) {
            var end0 = txjsonend(text, 0);
            out.push(txentry(text.slice(0, end0 + 1)));
            if (text.slice(end0 + 1).trim().length > 0) out.push(txtext(text.slice(end0 + 1).trim()));
            continue;
        }
        if (at > 0) {
            var label = txkeynormal(text.slice(0, at));
            var end = txjsonend(text, at);
            out.push(txelem('dl', txmark({}, 'payloadline'), [
                txelem('dt', {}, [txtext(label)]),
                txelem('dd', {}, [txentry(text.slice(at, end + 1))])
            ]));
            if (text.slice(end + 1).trim().length > 0) out.push(txtext(text.slice(end + 1).trim()));
            continue;
        }
        out.push(c);
    }
    return out;
}

// I56 / P-63 — the matching close of a document opened at p: depth, string state, escapes. -1 when it never closes.
function txjsonend(s, p) {
    var str = String(s);
    var depth = 0, instr = false, esc = false;
    for (var i = p; i < str.length; i++) {
        var c = str.charAt(i);
        if (instr) {
            if (esc) { esc = false; continue; }
            if (c === '\\') { esc = true; continue; }
            if (c === '"') instr = false;
            continue;
        }
        if (c === '"') { instr = true; continue; }
        if (c === '{' || c === '[') { depth = depth + 1; continue; }
        if (c === '}' || c === ']') {
            depth = depth - 1;
            if (depth === 0) return i;
            if (depth < 0) return -1;
        }
    }
    return -1;
}

function txjsonspan(text, p) {
    var s = String(text === undefined || text === null ? '' : text);
    var end = txjsonend(s, p);
    if (end === -1) return -1;
    return txwf(s.slice(p, end + 1)) ? end : -1;
}

function txpayloadstart(text) {
    var s = String(text === undefined || text === null ? '' : text);
    for (var p = 0; p < s.length; p++) {
        var c = s.charAt(p);
        if (c !== '[' && c !== '{') continue;
        if (txjsonspan(s, p) !== -1) return p;
    }
    return -1;
}

function txruncommand(tree, env, op) {
    if (!Object.prototype.hasOwnProperty.call(TXVERBS, op)) {
        throw new Error('[TXBLOCK] unknown command: ' + String(op));
    }
    var out = TXVERBS[op](tree, env);
    return { tree: out, applied: !txsamecanonicalout(tree, out) };
}

function txsamecanonicalout(a, b) {
    try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; }
}

function txruncommands(tree, env, commands) {
    var out = tree;
    var applied = [];
    var list = Array.isArray(commands) ? commands : [];
    for (var i = 0; i < list.length; i++) {
        var cmd = list[i];
        var op = (cmd && typeof cmd.op === 'string') ? cmd.op : '';
        var r = txruncommand(out, env, op);
        if (r.applied) applied.push(op);
        out = r.tree;
    }
    return { tree: out, applied: applied };
}

function txplanfor(env) {
    var textlen = (env && env.content && typeof env.content.textlen === 'number') ? env.content.textlen : 0;
    var cmds = [{ op: 'splitmd' }, { op: 'keystrip' }, { op: 'pairwrap' }, { op: 'retag' }, { op: 'lift' }];
    if (textlen > 240) cmds.push({ op: 'group' });
    cmds.push({ op: 'unwrap' });
    return cmds;
}

txregister('tx.splitmd', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'splitmd' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.splitmd(input.tree, input.env) }; }
});

txregister('tx.keystrip', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'keystrip' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.keystrip(input.tree, input.env) }; }
});

txregister('tx.pairwrap', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'pairwrap' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.pairwrap(input.tree, input.env) }; }
});

txregister('tx.retag', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'retag' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.retag(input.tree, input.env) }; }
});

txregister('tx.unwrap', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'unwrap' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.unwrap(input.tree, input.env) }; }
});

txregister('tx.lift', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'lift' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.lift(input.tree, input.env) }; }
});

txregister('tx.group', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'group' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: TXVERBS.group(input.tree, input.env) }; }
});

txregister('tx.drive', {
    type: 'fn', purity: 'pure', meta: { effect: 'structure', verb: 'drive' },
    inputs: { tree: 'tx-canonical-tree', env: 'tx-env', commands: 'tx-commands' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { return { tree: txruncommands(input.tree, input.env, input.commands).tree }; }
});

txregister('tx.plan', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'plan' },
    inputs: { env: 'tx-env' },
    outputs: { commands: 'tx-commands' },
    fn: function (input) { return { commands: txplanfor(input.env) }; }
});

var TXNORMAL = Object.freeze(['N1', 'N3', 'N4', 'N5', 'N6']);

// P-14: the standalone-line bound is this module's own. yjclassifierconfig.HEADER_MAX_CHARS
// (pipelines/yjblocks-transducerbase.js:61) carries the same value today and is a different
// owner: the tx stage cannot read it, so a change to either must be made in both, deliberately.
var TXSTANDALONEMAXCHARS = 80;

function txnpath(path, tag, index) {
    return path + '/' + String(tag) + '[' + String(index) + ']';
}

function txstartsheading(text) {
    var lines = String(text).split('\n');
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var j = 0;
        while (j < line.length && line.charAt(j) === ' ') j++;
        var k = j;
        while (k < line.length && line.charAt(k) === '#') k++;
        if (k > j && (k - j) <= 6 && k < line.length && line.charAt(k) === ' ') return true;
    }
    return false;
}

function txisheadingtag(tag) {
    if (typeof tag !== 'string') return false;
    if (tag.length !== 2) return false;
    if (tag.charAt(0) !== 'h') return false;
    var c = tag.charAt(1);
    return c >= '1' && c <= '6';
}

function txassertnormalnode(n, parenttag, path) {
    var kind = txnodekind(n);
    if (kind === 'invalid') throw new Error('[NORMAL] N1: ' + path);
    if (kind === 'text') {
        if (txstartsheading(n.text)) throw new Error('[NORMAL] N5: ' + path);
        return;
    }
    var tag = txtag(n);
    if ((tag === 'dt' || tag === 'dd') && parenttag !== 'dl') throw new Error('[NORMAL] N3: ' + path);
    // N2 — a heading is never inside a paragraph, a quote or another heading. Without this the
    // chain could report success while nesting h2 inside p, which is the damage O-27 measured.
    if (txisheadingtag(tag) && (parenttag === 'p' || parenttag === 'blockquote' || txisheadingtag(parenttag))) {
        throw new Error('[NORMAL] N2: ' + path);
    }
    if (tag === 'dt') {
        var label = txtextof(n);
        if (label.indexOf('[{') !== -1 || label.indexOf('":[') !== -1) throw new Error('[NORMAL] N4: ' + path);
    }
    var kids = txkids(n);
    if (tag === 'ul' || tag === 'ol') {
        for (var i = 0; i < kids.length; i++) {
            if (txnodekind(kids[i]) === 'element' && txtag(kids[i]) !== 'li') throw new Error('[NORMAL] N6: ' + txnpath(path, tag, i));
        }
    }
    // N7 — a pair is not destroyed: a dl holds dt/dd and nothing else, and a dd is always
    // answering a dt.
    if (tag === 'dl') {
        var awaiting = false;
        for (var m = 0; m < kids.length; m++) {
            if (txnodekind(kids[m]) !== 'element') continue;
            var ktag = txtag(kids[m]);
            if (ktag === 'dt') { awaiting = true; continue; }
            if (ktag === 'dd') {
                if (!awaiting) throw new Error('[NORMAL] N7: ' + txnpath(path, ktag, m));
                awaiting = false;
                continue;
            }
            throw new Error('[NORMAL] N7: ' + txnpath(path, ktag, m));
        }
    }
    for (var j = 0; j < kids.length; j++) txassertnormalnode(kids[j], tag, txnpath(path, txtag(kids[j]), j));
}

function txassertnormal(tree) {
    if (txnodekind(tree) !== 'element') throw new Error('[NORMAL] N1: /');
    txassertnormalnode(tree, '', '/' + txtag(tree));
    return true;
}

txregister('tx.assertnormal', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'assertnormal' },
    inputs: { tree: 'tx-canonical-tree' },
    outputs: { tree: 'tx-canonical-tree' },
    fn: function (input) { txassertnormal(input.tree); return { tree: input.tree }; }
});

function txhasdt(n) {
    if (txnodekind(n) !== 'element') return false;
    if (txtag(n) === 'dt') return true;
    var kids = txkids(n);
    for (var i = 0; i < kids.length; i++) if (txhasdt(kids[i])) return true;
    return false;
}

function txclassify(n) {
    if (txnodekind(n) === 'text') return (txtextof(n).trim().length === 0) ? 'blank' : 'prose_paragraph';
    if (txnodekind(n) !== 'element') return 'other';
    var tag = txtag(n);
    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') return 'heading';
    if (tag === 'ul' || tag === 'ol') {
        var kids = txkids(n);
        var total = 0;
        var labelled = 0;
        for (var i = 0; i < kids.length; i++) {
            if (txnodekind(kids[i]) === 'element' && txtag(kids[i]) === 'li') {
                total++;
                if (txhasdt(kids[i])) labelled++;
            }
        }
        if (total >= 2 && labelled === total) return 'label_list';
        if (labelled > 0) return 'mixed_list';
        return 'plain_list';
    }
    if (tag === 'dl') return 'key_value_paragraph';
    if (tag === 'div' && txallpairchildren(n)) return 'key_value_paragraph';
    if (tag === 'p') return 'prose_paragraph';
    return 'other';
}

function txclassifychildren(tree) {
    var kinds = [];
    var kids = txkids(tree);
    for (var i = 0; i < kids.length; i++) kinds.push(txclassify(kids[i]));
    return kinds;
}

function txtreetextlen(n) {
    if (txnodekind(n) === 'text') return String(txtextof(n)).length;
    var kids = txkids(n);
    var total = 0;
    for (var i = 0; i < kids.length; i++) total = total + txtreetextlen(kids[i]);
    return total;
}

function txenvfor(tree) {
    var kinds = txclassifychildren(tree);
    var kind = '';
    var i;
    for (i = 0; i < kinds.length; i++) {
        if (kinds[i] === 'other' || kinds[i] === 'blank') continue;
        if (kind === '') kind = kinds[i];
    }
    var kids = txkids(tree);
    var elcount = 0;
    var tag0 = '';
    var uniform = true;
    var keycount = 0;
    for (i = 0; i < kids.length; i++) {
        if (txnodekind(kids[i]) !== 'element') continue;
        elcount = elcount + 1;
        var t = txtag(kids[i]);
        if (elcount === 1) tag0 = t;
        else if (t !== tag0) uniform = false;
        if (t === 'dt') keycount = keycount + 1;
    }
    if (elcount < 2) uniform = true;
    return {
        context: { parentkind: '', parentrole: '', depth: 0, siblingindex: 0, siblingcount: kids.length, containerarity: kids.length },
        content: {
            kind: kind,
            arity: kids.length,
            uniform: uniform,
            keycount: keycount,
            textlen: txtreetextlen(tree),
            hasnext: kids.length > 1,
            nextkind: (kinds.length > 1 ? kinds[1] : '')
        }
    };
}

txregister('tx.classify', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'classify' },
    inputs: { tree: 'tx-canonical-tree' },
    outputs: { kinds: 'tx-commands', env: 'tx-env' },
    fn: function (input) {
        var kinds = txclassifychildren(input.tree);
        return { kinds: kinds, env: txenvfor(input.tree) };
    }
});

function txislist(n) {
    if (txnodekind(n) !== 'element') return false;
    var t = txtag(n);
    return t === 'ul' || t === 'ol';
}

function txstartsmarkerx(text) {
    if (typeof text !== 'string' || text.length === 0) return false;
    var m = text.charAt(0);
    return m === '◆' || m === '■' || m === '●' || m === '★' || m === '→' || m === '›';
}

function txkindof(n, opts) {
    var o = opts || {};
    var base = txclassify(n);
    if (base !== 'prose_paragraph') return base;
    var text = txtextof(n).trim();
    var ks = txstructuredkey(text);
    var next = o.next || null;
    var maxheader = (typeof o.maxheader === 'number') ? o.maxheader : 120;
    var minchars = (typeof o.minchars === 'number') ? o.minchars : 0;
    var maxkey = (typeof o.maxkey === 'number') ? o.maxkey : 120;
    var long = text.length > minchars;
    var nextlist = !!(next && txislist(next));
    if (txstartsmarkerx(text)) return 'reasoning_text';
    if (long && !ks.structured && !nextlist) return 'reasoning_text';
    if (nextlist && text.length <= maxheader) return 'header_paragraph';
    if (ks.structured && ks.label.length <= maxkey) return 'key_value_paragraph';
    return 'prose_paragraph';
}

txregister('tx.kindof', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'kindof' },
    inputs: { node: 'tx-any', options: 'tx-any' },
    outputs: { kind: 'tx-any' },
    fn: function (input) { return { kind: txkindof(input.node, input.options) }; }
});

function txenvwalk(tree, parent) {
    var base = parent || { kind: '', role: '', depth: -1, index: 0 };
    var kids = txkids(tree);
    var kinds = txclassifychildren(tree);
    var out = [];
    for (var i = 0; i < kids.length; i++) {
        var kid = kids[i];
        var env = {
            context: {
                parentkind: base.kind,
                parentrole: base.role,
                depth: base.depth + 1,
                siblingindex: i,
                siblingcount: kids.length,
                containerarity: kids.length
            },
            content: {
                kind: kinds[i],
                arity: (txnodekind(kid) === 'element') ? txkids(kid).length : 0,
                uniform: true,
                keycount: 0,
                textlen: txtextof(kid).length,
                hasnext: (i + 1 < kids.length),
                nextkind: (i + 1 < kinds.length ? kinds[i + 1] : '')
            }
        };
        out.push({ node: kid, env: env });
        if (txnodekind(kid) === 'element') {
            var deeper = txenvwalk(kid, {
                kind: kinds[i],
                role: (txattrs(kid)['data-role'] || ''),
                depth: base.depth + 1,
                index: i
            });
            for (var j = 0; j < deeper.length; j++) out.push(deeper[j]);
        }
    }
    return out;
}

function txenvmap(tree) {
    var pairs = txenvwalk(tree, null);
    var envs = [];
    for (var i = 0; i < pairs.length; i++) envs.push(pairs[i].env);
    return envs;
}

registerframeworkblock('tx.envmap', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification', verb: 'envmap' },
    inputs: { tree: 'tx-canonical-tree' },
    outputs: { envs: 'tx-commands' },
    fn: function (input) {
        return { envs: txenvmap(input.tree) };
    }
});