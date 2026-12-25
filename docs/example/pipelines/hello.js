function helloprobe() {
    var wanted = ['helloprogram', 'hellostyle'];
    var missing = wanted.filter(function (name) { return typeof window[name] !== 'function'; });
    return { ok: missing.length === 0, missing: missing, stages: 5 };
}

function helloprogram(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var baseenv = opts.baseenv && typeof opts.baseenv === 'object' ? opts.baseenv : {};
    var gate = helloprobe();
    if (gate.ok !== true) return Promise.reject('example thunks missing: ' + gate.missing.join(','));

    var p = pipeline('hello', 'hello', { baseenv: baseenv });

    var content = makestage('content', {
        command: 'EVENT', name: 'content',
        trigger: makeblock('trigcontent', 'triggervalue', null, { variable: 'contentboolean', interval: 150 })
    });
    content = appendblock(content, makeblock('wcard', 'writer', function (inputs) {
        var led = inputs.ledger && typeof inputs.ledger === 'object' ? inputs.ledger : {};
        var esc = function (v) {
            return String(v === undefined || v === null ? '' : v).split('').map(function (c) {
                return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;'
                    : c === '"' ? '&quot;' : c === "'" ? '&#39;' : c;
            }).join('');
        };
        var name = String(led.name || '');
        var shown = name === '' ? 'nobody yet' : name;
        var count = isFinite(Number(led.count)) ? Number(led.count) : 0;
        return {
            id: 'card',
            html: '<h2>hello, ' + esc(shown) + '</h2>'
                + '<dl><dt>count</dt><dd>' + String(count) + '</dd>'
                + '<dt>seen by</dt><dd>' + esc(shown) + '</dd></dl>'
                + '<p><small>written by the content stage from the ledger</small></p>'
        };
    }, {
        inputs: ['ledger'], outputs: {}, targetlabel: 'card', replace: true, allowundefinedinputs: true
    }));
    content = appendblock(content, makeblock('cuecard', 'fn', function () {
        return { lookboolean: true };
    }, { inputs: [], outputs: { lookboolean: 'boolean' } }));
    p = appendstage(p, null, content);

    var typed = makestage('typed', {
        command: 'EVENT', name: 'typed',
        trigger: makeblock('trigtyped', 'triggerelement', null, { sourceid: 'namefield', event: 'input' })
    });
    typed = appendblock(typed, makeblock('typedget', 'domquery', null, {
        command: { COMMAND: 'getvalue', properties: { id: 'namefield' } },
        inputs: [], outputs: { typedname: 'string' }, allowundefinedinputs: true
    }));
    typed = appendblock(typed, makeblock('typedreport', 'fn', function (inputs) {
        var led = inputs.ledger && typeof inputs.ledger === 'object' ? JSON.parse(JSON.stringify(inputs.ledger)) : {};
        led.name = String(inputs.typedname || '');
        led.at = new Date().toISOString();
        return { ledger: led };
    }, { inputs: ['ledger', 'typedname'], outputs: { ledger: 'object' }, allowundefinedinputs: true }));
    typed = appendblock(typed, makeblock('cuetyped', 'fn', function () {
        return { contentboolean: true };
    }, { inputs: [], outputs: { contentboolean: 'boolean' } }));
    p = appendstage(p, null, typed);

    var clicked = makestage('clicked', {
        command: 'EVENT', name: 'clicked',
        trigger: makeblock('trigclicked', 'triggerelement', null, { sourceid: 'again', event: 'click' })
    });
    clicked = appendblock(clicked, makeblock('countreport', 'fn', function (inputs) {
        var led = inputs.ledger && typeof inputs.ledger === 'object' ? JSON.parse(JSON.stringify(inputs.ledger)) : {};
        var before = isFinite(Number(led.count)) ? Number(led.count) : 0;
        led.count = before + 1;
        led.at = new Date().toISOString();
        return { ledger: led };
    }, { inputs: ['ledger'], outputs: { ledger: 'object' }, allowundefinedinputs: true }));
    clicked = appendblock(clicked, makeblock('cuecount', 'fn', function () {
        return { contentboolean: true };
    }, { inputs: [], outputs: { contentboolean: 'boolean' } }));
    p = appendstage(p, null, clicked);

    var boot = makestage('boot', { command: 'BOOT' });
    boot = appendblock(boot, makeblock('bootnow', 'io', function () {
        return Date.now();
    }, { inputs: [], outputs: { bootnowms: 'number' } }));
    boot = appendblock(boot, makeblock('bootstate', 'fn', function (inputs) {
        var now = Number(inputs.bootnowms || 0);
        return {
            ledger: {
                name: '',
                count: 0,
                at: isFinite(now) && now > 0 ? new Date(now).toISOString() : ''
            }
        };
    }, { inputs: ['bootnowms'], outputs: { ledger: 'object' }, allowundefinedinputs: true }));
    p = appendstage(p, null, boot);

    var shell = makestage('shell', { command: 'BOOT' });
    shell = appendblock(shell, makeblock('wshell', 'writer', function () {
        return {
            id: 'approot',
            html: '<div id="scaffold">'
                + '<header id="head"><h1>FRAMEWORK example</h1>'
                + '<p><small id="lookstatus">appearance not measured yet</small></p></header>'
                + '<section id="card"><h2>hello</h2></section>'
                + '<p><label for="namefield">name</label>'
                + '<input id="namefield" type="text" autocomplete="off" spellcheck="false"></p>'
                + '<p><button id="again">count again</button></p>'
                + '</div>'
        };
    }, {
        inputs: [], outputs: {}, targetlabel: 'approot', replace: true, allowundefinedinputs: true
    }));
    shell = appendblock(shell, makeblock('bootcue', 'fn', function () {
        return { contentboolean: true, lookboolean: true };
    }, { inputs: [], outputs: { contentboolean: 'boolean', lookboolean: 'boolean' } }));
    p = appendstage(p, null, shell);

    p = hellostyle(p);

    if (opts.autorun === false || opts.compileonly === true) return p;
    return run(p, opts);
}
