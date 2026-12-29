function hellostyle(p) {
    var look = makestage('look', {
        command: 'EVENT', name: 'look',
        trigger: makeblock('triglook', 'triggervalue', null, { variable: 'lookboolean', interval: 150 })
    });
    look = appendblock(look, makeblock('lookviewport', 'domquery', null, {
        command: { COMMAND: 'getviewport', properties: {} },
        inputs: [], outputs: { lookview: 'object' }, allowundefinedinputs: true
    }));
    look = appendblock(look, makeblock('lookrules', 'fn', function (inputs) {
        var view = inputs.lookview && typeof inputs.lookview === 'object' ? inputs.lookview : {};
        var width = Number(view.VIEWPORTWIDTH || 0);
        var band = width > 0 && width < 620 ? 'narrow' : (width >= 620 && width < 980 ? 'medium' : 'roomy');
        var base = band === 'narrow' ? 15 : (band === 'medium' ? 16 : 17);
        var mid = base;
        var small = band === 'narrow' ? 13 : 14;
        var lead = 1.5;
        var pad = band === 'narrow' ? 14 : (band === 'medium' ? 20 : 28);
        var gap = band === 'narrow' ? 12 : 18;
        var ink = '#131a26';
        var muted = '#4b5a70';
        var canvas = '#f4f6fa';
        var surface = '#ffffff';
        var edge = '#ccd6e6';
        var accent = '#1d4ed8';
        var rules = [
            { id: 'approot', axis: 'self', style: { color: ink, backgroundColor: canvas, fontSize: String(mid) + 'px', lineHeight: String(lead), fontFamily: 'system-ui, -apple-system, sans-serif' } },
            { id: 'scaffold', axis: 'descendant', style: { color: ink } },
            { id: 'head', axis: 'descendant', style: { color: ink } },
            { id: 'card', axis: 'descendant', style: { color: ink, backgroundColor: surface, border: '1px solid ' + edge, borderRadius: '10px' } },
            { id: 'again', axis: 'descendant', style: { color: surface, backgroundColor: accent, border: '1px solid ' + accent, borderRadius: '8px', cursor: 'pointer' } },
            { tag: 'h1', axis: 'descendant', style: { color: ink, fontSize: String(base + 4) + 'px', lineHeight: String(lead) } },
            { tag: 'h2', axis: 'descendant', style: { color: ink, fontSize: String(base) + 'px', lineHeight: String(lead) } },
            { tag: 'p', axis: 'descendant', style: { color: ink } },
            { tag: 'dl', axis: 'descendant', style: { color: ink } },
            { tag: 'dt', axis: 'descendant', style: { color: muted, fontSize: String(small) + 'px', lineHeight: String(lead) } },
            { tag: 'dd', axis: 'descendant', style: { color: ink, fontSize: String(mid) + 'px', lineHeight: String(lead) } },
            { tag: 'small', axis: 'descendant', style: { color: muted, fontSize: String(small) + 'px', lineHeight: String(lead) } },
            { tag: 'label', axis: 'descendant', style: { color: muted, fontSize: String(small) + 'px' } },
            { tag: 'input', axis: 'descendant', style: { color: ink, backgroundColor: surface, border: '1px solid ' + edge, borderRadius: '8px', fontSize: String(mid) + 'px' } }
        ];
        var layoutrules = [
            { id: 'approot', props: { padding: String(pad) + 'px' } },
            { id: 'scaffold', props: { maxWidth: band === 'narrow' ? 'none' : '720px', margin: '0 auto' } },
            { id: 'head', props: { margin: '0 0 ' + String(gap) + 'px' } },
            { id: 'card', props: { padding: String(pad) + 'px' } },
            { id: 'again', props: { padding: '10px 16px', minHeight: '44px' } },
            { tag: 'h1', props: { margin: '0 0 4px' } },
            { tag: 'h2', props: { margin: '0 0 8px' } },
            { tag: 'p', props: { margin: '0 0 ' + String(gap) + 'px' } },
            { tag: 'dl', props: { margin: '0 0 8px' } },
            { tag: 'dd', props: { margin: '0 0 6px', marginLeft: '0' } },
            { tag: 'label', props: { marginRight: '8px' } },
            { tag: 'input', props: { padding: '10px 12px', minHeight: '44px' } }
        ];
        return { lookRules: rules, lookLayoutRules: layoutrules, lookBand: band, lookBase: mid };
    }, {
        inputs: ['lookview'],
        outputs: { lookRules: 'array', lookLayoutRules: 'array', lookBand: 'string', lookBase: 'number' },
        allowundefinedinputs: true
    }));
    look = appendblock(look, makeblock('looklayout', 'layout', null, {
        dom: ['approot'], rules: 'lookLayoutRules',
        inputs: ['lookLayoutRules'], outputs: { looklayout: 'object' }, allowundefinedinputs: true
    }));
    look = appendblock(look, makeblock('lookapply', 'styler', null, {
        dom: ['approot'], rules: 'lookRules',
        inputs: ['lookRules'], outputs: { lookapply: 'object' }, allowundefinedinputs: true
    }));
    look = appendblock(look, makeblock('lookcontrast', 'domquery', null, {
        command: { COMMAND: 'verifycontrast', properties: { id: 'approot' } },
        inputs: [], outputs: { lookcontrast: 'object' }, allowundefinedinputs: true
    }));
    look = appendblock(look, makeblock('lookfocus', 'domquery', null, {
        command: { COMMAND: 'checkfocusvisibility', properties: { id: 'approot' } },
        inputs: [], outputs: { lookfocus: 'object' }, allowundefinedinputs: true
    }));
    look = appendblock(look, makeblock('wlookstatus', 'writer', function (inputs) {
        var check = inputs.lookcontrast && typeof inputs.lookcontrast === 'object' ? inputs.lookcontrast : {};
        var focus = inputs.lookfocus && typeof inputs.lookfocus === 'object' ? inputs.lookfocus : {};
        var rows = Array.isArray(check.VIOLATIONS) ? check.VIOLATIONS : (Array.isArray(check) ? check : []);
        var hides = Array.isArray(focus.VIOLATIONS) ? focus.VIOLATIONS : (Array.isArray(focus) ? focus : []);
        var lowest = rows.reduce(function (acc, row) {
            var r = Number(row && row.ratio);
            return isFinite(r) && r < acc ? r : acc;
        }, Number.MAX_VALUE);
        var worst = lowest === Number.MAX_VALUE ? '—' : String(Math.round(lowest * 100) / 100);
        return {
            id: 'lookstatus',
            html: inputs.lookBand + ' · ' + String(inputs.lookBase || 0) + 'px · contrast violations '
                + String(rows.length) + ' · lowest ratio ' + worst + ' · focus audit rows ' + String(hides.length)
        };
    }, {
        inputs: ['lookcontrast', 'lookfocus', 'lookBand', 'lookBase'],
        outputs: {}, targetlabel: 'lookstatus', replace: true, allowundefinedinputs: true
    }));
    look = appendblock(look, makeblock('lookfit', 'domquery', null, {
        command: { COMMAND: 'relayout', properties: { id: 'approot' } },
        inputs: [], outputs: { lookfit: 'object' }, allowundefinedinputs: true
    }));
    p = appendstage(p, null, look);
    return p;
}
