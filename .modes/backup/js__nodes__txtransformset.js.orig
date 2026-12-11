// O-19 / O-22 / O-23 — the default rule set and the merge rule.
//
// D-49 fixes the default set and its order: splitmd, keystrip, pairwrap, retag, lift, group,
// unwrap — with group conditional on the text length the classifier measured.
// D-28 fixes the ownership: the defaults are a FROZEN value behind this accessor, and a block's
// rules are OVERRIDES merged replace-by-identity on `op`. A block never replaces the set, and a
// rule that is not overridden keeps its default position.
//
// No globals are read here and none are written: the frozen array is the value.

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

        // an override may switch a default off; a rule that was never there is not invented here
        if (rule.enabled === false) {
            if (found !== -1) out.splice(found, 1);
            continue;
        }

        if (found === -1) out.push(rule);
        else out[found] = rule;
    }

    return Object.freeze(out);
}

// The commands a rule set issues for a tree of this size. `mintextlen` is a lower bound that must
// be EXCEEDED, so group is skipped at exactly 240 and issued at 241 — the boundary is stated here
// once instead of being re-derived by every caller.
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
