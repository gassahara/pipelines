// I54 / P-56 — one entry. Every input kind becomes a canonical tree here, at the top, and the map reapplies
// itself to what it produced (a payload string is not a leaf: it is a value waiting to be parsed).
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

// I58 / P-79, P-80, P-81 — the grammar decides membership. A document is the tx language declared in
// txcanonical.js, closed by txjsonend and admitted by txwf. No foreign validity test is consulted here:
// a span is a document because of its structure, not because some other grammar accepts it.
var TXSTRUCT = Object.freeze(['{', '}', '[', ']', ',', '"']);

// I59 / P-86, P-88 — CONTRACT: txclassifyvalue classifies the characters it is given and does NOT decode. An
// entity is a representation, not a quoting mark; teaching the language one would make the same document classify
// differently depending on how it was written. The caller decodes, once, at the html -> text boundary.
var TXENTITIES = Object.freeze([
    ['&quot;', '"'], ['&#39;', "'"], ['&amp;', '&'], ['&lt;', '<'], ['&gt;', '>']
]);

// one scan with a position; the emitted text is never rescanned, so `&amp;quot;` becomes `&quot;` (one level) and
// never `"` (two). A chain of replacements cannot make that promise.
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

// a bare run: non-empty after trim, no structural character. A colon IS allowed here (D-7): inside a
// document the entry boundary was already decided by the entry's own colon.
function txbare(s) {
    var t = String(s).trim();
    if (t.length === 0) return null;
    var i;
    for (i = 0; i < t.length; i++) {
        if (TXSTRUCT.indexOf(t.charAt(i)) !== -1) return null;
    }
    return t;
}

// D-6: a key ends at the entry's first colon and may not contain structure or a colon of its own.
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

// a node from one run: quoted scalar, number, bare scalar, or a document that consumes the run whole.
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

// the first well-formed document in a string, scanning at top level only: an opener inside a quoted
// run is text, not a document.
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

// D-10, D-11: a span is well formed when the grammar admits it; a document is a BRACKETED well-formed
// node (a top-level scalar is a node, not a document — P-78's falsifier depends on it).
function txwf(s) {
    var t = String(s).trim();
    if (t.length === 0) return false;
    if (txjsonend(t, 0) !== t.length - 1) return false;
    return txdocumentnode(t) !== null;
}

function txdoc(s) {
    return txdocat(s) !== null;
}

// P-78: three outcomes and no fourth. C1 a document present (label before it, suffix classified
// again), C2 a plain run (one colon may separate), C3 neither — verbatim text, never split.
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

function txmdtoTree(text) {
    var lines = String(text).split('\n');
    var out = [];
    lines.forEach(function (line) {
        if (String(line).trim().length === 0) return;
        var raw = String(line);
        var j = 0;
        while (j < raw.length && raw.charAt(j) === ' ') j++;
        var h = (typeof txmdheading === 'function') ? txmdheading(raw.slice(j)) : null;
        if (h) { out.push(txelem('h' + String(h.level), {}, [txtext(h.text)])); return; }
        out.push(txelem('p', {}, [txtext(String(line).trim())]));
    });
    return txelem('div', {}, out);
}

// I56 / P-66, P-69 — the canonical layer: a value becomes a node of the five-kind language, and the language is
// applied to its own result (a string member that parses is a document, so it is entered again).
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

// ---- the productions (I56 / P-66) ------------------------------------------------------------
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

// The parser's entry: a JSON document descends through the value map; any other string is parsed by the productions
// and comes back as one node, or as several (a fragment).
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
    // an already-projected tree is canonical: the entry is the identity on it, or it would not be idempotent.
    if (v && typeof v === 'object' && !Array.isArray(v) &&
        (typeof v.tag === 'string' || typeof v.text === 'string')) return v;
    var node = txnode(v);
    if (Array.isArray(node)) return txelem('div', {}, node.map(txproject));
    return txproject(node);
}