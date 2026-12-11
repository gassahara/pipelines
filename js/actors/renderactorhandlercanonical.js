var CANONICALTYPE = messagetype('CANONICAL', {
    VALUES: arraytype(),
    FORMAT: optionaltype(stringtype())
});

function yjcanonicaljsonnode(v) {
    if (v === null || v === undefined) return txtext('');
    if (Array.isArray(v)) {
        var items = [];
        for (var i = 0; i < v.length; i++) items.push(txelem('li', {}, [yjcanonicaljsonnode(v[i])]));
        return txelem('ul', {}, items);
    }
    if (typeof v === 'object') {
        var kids = [];
        var keys = Object.keys(v);
        for (var k = 0; k < keys.length; k++) {
            kids.push(txelem('dt', {}, [txtext(keys[k])]));
            kids.push(txelem('dd', {}, [yjcanonicaljsonnode(v[keys[k]])]));
        }
        return txelem('dl', {}, kids);
    }
    if (typeof v === 'string' && typeof txclassifyvalue === 'function') {
        var cls = txclassifyvalue(v);
        if (cls.length === 0) return txtext('');
        if (cls.length === 1) return txproject(cls[0]);
        return txelem('div', {}, cls.map(txproject));
    }
    return txtext(String(v));
}

function yjcanonicalmdheading(t) {
    var n = 0;
    while (n < 6 && n < t.length && t.charAt(n) === '#') n++;
    if (n === 0) return null;
    if (t.length > n && t.charAt(n) === ' ') return { level: n, text: t.slice(n + 1) };
    return null;
}

function yjcanonicalmdlist(t) {
    var c = t.charAt(0);
    if ((c === '-' || c === '*' || c === '+') && t.length > 1 && t.charAt(1) === ' ') return true;
    return false;
}

function yjcanonicalfrommd(text) {
    var lines = String(text).split('\n');
    var out = [];
    var i = 0;
    while (i < lines.length) {
        var t = txtrimleft(lines[i]);
        if (t.length === 0) { i++; continue; }

        var h = yjcanonicalmdheading(t);
        if (h !== null) {
            out.push(txelem('h' + h.level, {}, [txtext(h.text)]));
            i++;
            continue;
        }

        if (yjcanonicalmdlist(t)) {
            var items = [];
            while (i < lines.length) {
                var lt = txtrimleft(lines[i]);
                if (!yjcanonicalmdlist(lt)) break;
                items.push(txelem('li', {}, [txtext(lt.slice(2))]));
                i++;
            }
            out.push(txelem('ul', {}, items));
            continue;
        }

        if (t.charAt(0) === '>') {
            out.push(txelem('blockquote', {}, [txtext(txtrimleft(t.slice(1)))]));
            i++;
            continue;
        }

        if (t.length >= 3 && t.charAt(0) === '`' && t.charAt(1) === '`' && t.charAt(2) === '`') {
            i++;
            var code = [];
            while (i < lines.length) {
                var ct = txtrimleft(lines[i]);
                if (ct.length >= 3 && ct.charAt(0) === '`' && ct.charAt(1) === '`' && ct.charAt(2) === '`') { i++; break; }
                code.push(lines[i]);
                i++;
            }
            out.push(txelem('pre', {}, [txtext(code.join('\n'))]));
            continue;
        }

        var para = [t];
        i++;
        while (i < lines.length) {
            var pt = txtrimleft(lines[i]);
            if (pt.length === 0) break;
            if (yjcanonicalmdheading(pt) !== null) break;
            if (yjcanonicalmdlist(pt)) break;
            if (pt.charAt(0) === '>') break;
            para.push(pt);
            i++;
        }
        out.push(txelem('p', {}, [txtext(para.join('\n'))]));
    }
    return out;
}

function yjcanonicalmember(value, format) {
    if (format === 'canonical') {
        var c = iscanonicalmember(value, 'tx-tree@1');
        if (!c.ok) return { ok: false, refusal: { convertererror: { message: 'not-member', path: c.path } } };
        return { ok: true, nodes: [value] };
    }
    if (format === 'json') {
        var parsed;
        try {
            parsed = JSON.parse(String(value));
        } catch (e) {
            return { ok: false, refusal: { convertererror: { message: 'json-parse', path: '/values' } } };
        }
        return { ok: true, nodes: [yjcanonicaljsonnode(parsed)] };
    }
    if (format === 'html') {
        var nodes = wtparsehtml(String(value));
        if (!Array.isArray(nodes)) {
            return { ok: false, refusal: { convertererror: { message: 'html-parse', path: '/values' } } };
        }
        return { ok: true, nodes: nodes };
    }
    if (format === 'md') {
        return { ok: true, nodes: yjcanonicalfrommd(String(value)) };
    }
    return { ok: false, refusal: { unrepresentable: String(format) } };
}

function RENDERHANDLER_CANONICAL(ENV, ARGS) {
    var values = null;
    if (ARGS && Array.isArray(ARGS.VALUES)) values = ARGS.VALUES;
    else if (ARGS && ARGS.VALUE !== undefined) values = [ARGS.VALUE];
    if (values === null) {
        return { RESPONSE: { convertererror: { message: 'no-values', path: '/values' } } };
    }

    var nodes = [];
    for (var i = 0; i < values.length; i++) {
        var format = (ARGS && typeof ARGS.FORMAT === 'string' && ARGS.FORMAT.length > 0)
            ? ARGS.FORMAT
            : txdetect(values[i]);
        var res = yjcanonicalmember(values[i], format);
        if (res.ok !== true) return { RESPONSE: res.refusal };
        for (var j = 0; j < res.nodes.length; j++) nodes.push(res.nodes[j]);
    }

    var tree = txelem('div', {}, nodes);
    var verdict = iscanonicalmember(tree, 'tx-tree@1');
    if (!verdict.ok) {
        return { RESPONSE: { convertererror: { message: 'canonical-validation', path: verdict.path } } };
    }
    return { RESPONSE: tree };
}

REGISTERACTORMESSAGE('RENDERACTOR', CANONICALTYPE, RENDERHANDLER_CANONICAL);