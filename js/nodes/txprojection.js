// nodes/txprojection.js — C4 / P-04: field rules, their merge, and the projector.
//
// Two vocabularies exist in this tree and they are never concatenated (D-60):
//   tree verbs      {op, args?, mintextlen?}   executed by TXVERBS over a tx-tree@1   (blocks/txblocks.js)
//   field rules     {id, from, key, pick, required?} executed here over a tx-tree@1 → record@1
// Each executor refuses the other's unit BY NAME, never silently.
//
// A field rule reads a labelled value out of the tree's normal form (N3/N6/N7):
//   from:'pair'    the dt whose label matches, value = the next significant dd sibling
//   from:'list'    the li children of the list under the matching heading, or of the dd of the matching pair
//   from:'heading' the text of the matching h1..h6
//
// No regular expressions: every test is a character or typeof check.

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

// a field rule is well formed when its identity and its two closed vocabularies are satisfied
function txfieldwhy(rule) {
    if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return 'not-a-field';
    if (typeof rule.id !== 'string' || rule.id.length === 0) return 'missing-id';
    if (typeof rule.key !== 'string' || rule.key.length === 0) return 'missing-key';
    if (!txinlist(TXFIELDVOCAB.from, rule.from)) return 'unknown-from';
    if (!txinlist(TXFIELDVOCAB.pick, rule.pick)) return 'unknown-pick';
    return '';
}

// ---- label normalisation (D-70) -----------------------------------------
// trim, strip leading '*', strip a trailing ':', lowercase — the card's labels arrive in all of these.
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
    // I41 / D-101: a tx-fragment@1 is a LIST of elements; an element is a node with children. Both shapes are
    // canonical, so the walker descends both. The list itself is not a node and is not visited.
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

// ---- the three navigations ---------------------------------------------

function txpairvalue(tree, key) {
    var want = txlabelnormal(key);
    var dt = txfirstwhere(tree, function (n) {
        return !!n && n.tag === 'dt' && txlabelnormal(txtextof(n)) === want;
    });
    if (!dt) return null;
    var parentkids = null;
    // find the dt's siblings: its parent's children (N7 guarantees the pair sits in a dl)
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

// ---- merge (O-38) -------------------------------------------------------

function txclonefield(rule) {
    var out = {};
    var keys = Object.keys(rule);
    for (var i = 0; i < keys.length; i++) out[keys[i]] = rule[keys[i]];
    return Object.freeze(out);
}

// identity is id; a replaced rule keeps its position; enabled:false removes; an unknown id appends.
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

// ---- the projector (O-45) ----------------------------------------------

function txpicktext(node) {
    if (!node) return null;
    var t = txtextof(node).trim();
    return t.length === 0 ? null : t;
}

function recordfromtree(tree, table, numeric) {
    // I41 / Df-14: a projection accepts a tree (one element) or a fragment (a list of them) — and says so when
    // neither is what it was handed. `missing` may only ever mean the label is absent from the walked elements.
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
            // TR-1: a `text[]` reads items. A pair whose `dd` holds a `ul`/`ol` is a legitimate list source —
            // `txlistitems` finds it — while a `dd` of scalar text yields no items, in which case the field's
            // source is the heading list for the same key (ANALYSIS_OVERHAUL_I42 §15).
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
    // a record is only a record against declared fields — nothing else may ride along
    var keys = Object.keys(record);
    for (i = 0; i < keys.length; i++) {
        if (declared.indexOf(keys[i]) === -1) {
            return { ok: false, refusal: { unrepresentable: { field: keys[i], reason: 'undeclared-field' } } };
        }
    }
    return { ok: true, record: Object.freeze(record) };
}
