var YJRULEEFFECTS = Object.freeze(['structure', 'classification', 'style', 'content']);

var YJRULEStages = Object.freeze({
    structure: 'convert',
    classification: 'classify',
    style: 'rule',
    content: 'overrides'
});

function yjrulestage(effect) {
    if (typeof effect !== 'string' || !Object.prototype.hasOwnProperty.call(YJRULEStages, effect)) {
        throw new Error('[RULE] unknown effect: ' + String(effect));
    }
    return YJRULEStages[effect];
}

function yjtruletagalias(tag) {
    var t = String(tag || '');
    if (t === 'dl' || t === 'dt' || t === 'dd') return 'pairs';
    if (t === 'td' || t === 'th' || t === 'tr' || t === 'table') return 'table';
    if (t === 'ul' || t === 'ol' || t === 'li') return 'list';
    if (t === 'h1' || t === 'h2' || t === 'h3' || t === 'h4' || t === 'h5' || t === 'h6') return 'heading';
    return '';
}

function yjtrulecheck(spec, index) {
    var at = '[RULE] rule ' + String(index);
    if (!spec || typeof spec !== 'object' || Array.isArray(spec)) throw new Error(at + ' is not an object');
    if (typeof spec.effect !== 'string') throw new Error(at + ' declares no effect');
    yjrulestage(spec.effect);
    if (spec.category && spec.when) throw new Error(at + ' declares both category and when');
    if (!spec.category && !spec.when) throw new Error(at + ' declares neither category nor when');
    if (typeof spec.tag === 'string' && spec.tag.length > 0 && yjtruletagalias(spec.tag) === '') {
        throw new Error(at + ' carries tag:' + spec.tag + ' which resolves to no kind');
    }
    if (spec.effect === 'structure' && (spec.style || spec.stylefn)) {
        throw new Error(at + ' is structure but carries a style effect');
    }
    if (spec.effect === 'style' && (spec.do || spec.transform)) {
        throw new Error(at + ' is style but carries a structural transform');
    }
    if (spec.when) yjtrulecheckwhen(spec.when, at);
    return true;
}

var YJPREDICATES = Object.freeze({
    hasrole: function (node) { return !!(node && node.attrs && typeof node.attrs['data-role'] === 'string' && node.attrs['data-role'].length > 0); },
    hasclass: function (node) { return !!(node && node.attrs && typeof node.attrs['class'] === 'string' && node.attrs['class'].length > 0); },
    isempty: function (node) { return !node || !Array.isArray(node.children) || node.children.length === 0; },
    istext: function (node) { return !!(node && typeof node.text === 'string'); },
    iselement: function (node) { return !!(node && typeof node.tag === 'string'); }
});

function yjtpredicatenames() {
    var out = [];
    var keys = Object.keys(YJPREDICATES);
    for (var i = 0; i < keys.length; i++) out.push(keys[i]);
    return out;
}

function yjtpredicate(name) {
    if (!Object.prototype.hasOwnProperty.call(YJPREDICATES, name)) {
        throw new Error('[RULE] unknown predicate: ' + String(name));
    }
    return YJPREDICATES[name];
}

function yjtrulecheckwhen(when, at) {
    if (!when || typeof when !== 'object' || Array.isArray(when)) throw new Error(at + ' when must be an object');
    var keys = Object.keys(when);
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var val = when[key];
        if (typeof val === 'function') throw new Error(at + ' when.' + key + ' is an anonymous predicate');
        if (key === 'pred') {
            if (typeof val !== 'string') throw new Error(at + ' when.pred must name a predicate');
            yjtpredicate(val);
        }
    }
    return true;
}

function yjtruletable(rules) {
    var list = Array.isArray(rules) ? rules : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
        yjtrulecheck(list[i], i);
        var src = list[i];
        out.push(Object.freeze({
            effect: src.effect,
            stage: yjrulestage(src.effect),
            category: src.category || null,
            when: src.when || null,
            tag: (typeof src.tag === 'string') ? src.tag : '',
            kind: (typeof src.tag === 'string' && src.tag.length > 0) ? yjtruletagalias(src.tag) : '',
            style: src.style || null,
            stylefn: src.stylefn || null,
            do: src.do || src.transform || null,
            state: src.state || null,
            note: (typeof src.note === 'string') ? src.note : ''
        }));
    }
    return Object.freeze(out);
}

function yjrulestagetable(rules, stage) {
    var list = Array.isArray(rules) ? rules : [];
    var out = [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].stage === stage) out.push(list[i]);
    return out;
}

registerframeworkblock('rule.validate', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification' },
    inputs: { rules: 'rule-table' },
    outputs: { rules: 'rule-table' },
    fn: function (input) { return { rules: yjtruletable(input.rules) }; }
});
