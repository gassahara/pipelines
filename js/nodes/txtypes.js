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
