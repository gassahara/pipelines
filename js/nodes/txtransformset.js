
var TXDEFAULTRULES = Object.freeze([
    Object.freeze({ op: 'splitmd', order: 10,
        consumes: 'a text child containing a line break with a markdown heading or list line',
        emits: 'h1-h6, p, or li[h] marked splitmd' }),
    Object.freeze({ op: 'payloadline', order: 15,
        consumes: 'a text child holding a payload at index 0 or after a label',
        emits: 'the entry tree in place, or dl[dt(label),dd(entry)] marked payloadline' }),
    Object.freeze({ op: 'keystrip', order: 20,
        consumes: 'a dt inside dl or div whose text matches the structured-key predicate',
        emits: 'the same dt marked keystrip, holding the normalised label only' }),
    Object.freeze({ op: 'pairwrap', order: 30,
        consumes: 'an unmarked container whose significant children are all dt/dd, or all containers of dt/dd',
        emits: 'dl marked pairwrap' }),
    Object.freeze({ op: 'retag', order: 40,
        consumes: 'a p that is a standalone line beside a non-list element, holding no heading',
        emits: 'h3 marked retag' }),
    Object.freeze({ op: 'lift', order: 50,
        consumes: 'a p whose next significant sibling is a list and whose text is at most 120 characters',
        emits: 'div.tx-section with p.tx-label and the list, or li[div.tx-section]' }),
    Object.freeze({ op: 'group', order: 60, mintextlen: 240,
        consumes: 'two or more consecutive unmarked pair containers above the text threshold',
        emits: 'div.tx-group marked group' }),
    Object.freeze({ op: 'unwrap', order: 70,
        consumes: 'a div with no attributes and exactly one element child that is not a key or a value',
        emits: 'that child' })
]);

function gettxtransformset() {
    return TXDEFAULTRULES;
}

function txtrulekey(rule) {
    if (!rule || typeof rule !== 'object') return '';
    if (typeof rule.op !== 'string') return '';
    return rule.op;
}

function txtmergerules(overrides) {
    if (!Array.isArray(overrides) || overrides.length === 0) return TXDEFAULTRULES;

    var out = [];
    var i, j;
    for (i = 0; i < TXDEFAULTRULES.length; i++) out.push(TXDEFAULTRULES[i]);

    for (i = 0; i < overrides.length; i++) {
        var rule = overrides[i];
        var key = txtrulekey(rule);
        if (key === '') continue;

        var found = -1;
        for (j = 0; j < out.length; j++) {
            if (txtrulekey(out[j]) === key) { found = j; break; }
        }

        if (rule.enabled === false) {
            if (found !== -1) out.splice(found, 1);
            continue;
        }

        if (found === -1) out.push(rule);
        else out[found] = rule;
    }

    return Object.freeze(out);
}

function txtcommandsfromrules(rules, textlen) {
    var set = Array.isArray(rules) ? rules : TXDEFAULTRULES;
    var out = [];
    for (var i = 0; i < set.length; i++) {
        var rule = set[i];
        if (typeof rule.mintextlen === 'number' && !(textlen > rule.mintextlen)) continue;
        out.push({ op: rule.op, args: (rule.args && typeof rule.args === 'object') ? rule.args : {} });
    }
    return out;
}

var TXTYPES = Object.freeze(['tx-canonical-tree', 'tx-env', 'tx-commands', 'rule-table']);

function txtypeschema(name) {
    if (TXTYPES.indexOf(String(name)) === -1) throw new Error('[TXTYPE] unknown type: ' + String(name));
    if (name === 'tx-canonical-tree') return { kind: 'object', carries: 'txnode', optional: false };
    if (name === 'tx-env') return { kind: 'object', fields: ['context', 'content'], optional: false };
    if (name === 'tx-commands') return { kind: 'array', items: 'op', optional: false };
    return { kind: 'array', items: 'effect', optional: false };
}

function txtypewhy(name, value) {
    if (name === 'tx-canonical-tree') {
        if (txnodekind(value) !== 'element') return 'not a canonical root';
        return '';
    }
    if (name === 'tx-env') {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return 'not an object';
        if (!value.context || typeof value.context !== 'object') return 'no context';
        if (!value.content || typeof value.content !== 'object') return 'no content';
        return '';
    }
    if (name === 'tx-commands') {
        if (!Array.isArray(value)) return 'not an array';
        for (var i = 0; i < value.length; i++) {
            var cmd = value[i];
            if (!cmd || typeof cmd !== 'object') return 'command ' + String(i) + ' is not an object';
            if (typeof cmd.op !== 'string' || cmd.op.length === 0) return 'command ' + String(i) + ' names no op';
        }
        return '';
    }
    if (!Array.isArray(value)) return 'not an array';
    for (var j = 0; j < value.length; j++) {
        var rule = value[j];
        if (!rule || typeof rule !== 'object') return 'rule ' + String(j) + ' is not an object';
        if (typeof rule.effect !== 'string') return 'rule ' + String(j) + ' declares no effect';
    }
    return '';
}

function txtypevalidate(name, value) {
    var why = txtypewhy(name, value);
    if (why.length > 0) throw new Error('[TXTYPE] ' + String(name) + ': ' + why);
    return true;
}

function txtypecheck(value, schema) {
    var name = (schema && typeof schema.carries === 'string') ? 'tx-canonical-tree'
        : (schema && Array.isArray(schema.fields)) ? 'tx-env'
        : (schema && schema.items === 'op') ? 'tx-commands'
        : (schema && schema.items === 'effect') ? 'rule-table'
        : '';
    if (name.length === 0) return false;
    return txtypewhy(name, value).length === 0;
}

txregister('tx.typecheck', {
    type: 'fn', purity: 'pure', meta: { effect: 'classification' },
    inputs: { value: 'tx-any', schema: 'tx-type-schema' },
    outputs: { ok: 'tx-boolean' },
    fn: function (input) { return { ok: txtypecheck(input.value, input.schema) }; }
});
