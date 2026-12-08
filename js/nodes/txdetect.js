// O-25 / D-29, D-50 — format detection and the member predicate.
//
// Total, deterministic and regex-free: every test is a typeof, a character comparison or a
// JSON.parse attempt. The order is fixed and is the specification: canonical, json, html, md,
// unknown. JSON wins over HTML on purpose: '{"a":"<p>"}' is a JSON document that happens to
// carry markup, not markup that happens to carry braces.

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

// D-50 / INV-2: a value is "canonical" for detection only when it is one of the DECLARED members.
// Plainness alone is not enough — a plain object that is no member is unknown, not canonical.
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

// D-50: a member is text, never markup. HTML text inside HTML is nesting, not a format
// boundary; treating it as one would make the conversion recursion non-terminating.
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
