function composeprobe() {
    var wanted = ['composeprogram'];
    var missing = wanted.filter(function (name) { return typeof window[name] !== 'function'; });
    return { ok: missing.length === 0, missing: missing };
}

function composeprogram(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var baseenv = opts.baseenv && typeof opts.baseenv === 'object' ? opts.baseenv : {};
    var p = pipeline('compose', 'compose', { baseenv: baseenv });

    var build = makestage('build', { command: 'BOOT' });
    build = appendblock(build, makeblock('mainboard', 'board', null, {
        command: { properties: { objectname: 'board1', id: 'workbench', parent: 'approot' } },
        inputs: [],
        outputs: {
            board1: 'object', board1id: 'string', board1element: 'string',
            board1host: 'string', board1parts: 'object'
        }
    }));
    build = appendblock(build, makeblock('firstcard', 'makecard', null, {
        command: { properties: { objectname: 'card1', id: 'placecard', x: 24, y: 24, width: 340, overlap: 0 } },
        inputs: [], outputs: { card1: 'object', card1id: 'string' }
    }));
    build = appendblock(build, makeblock('cardgroup', 'fn', function (inputs) {
        return { cardgroup: [inputs.card1] };
    }, { inputs: ['card1'], outputs: { cardgroup: 'array' } }));
    build = appendblock(build, makeblock('boardcards', 'insertelement', null, {
        command: { properties: { target: 'board1', elements: 'cardgroup' } },
        inputs: ['board1', 'cardgroup'],
        outputs: { boardinsert: 'object' }
    }));
    build = appendblock(build, makeblock('cardhead', 'maketitle', null, {
        command: { properties: { objectname: 'title1', id: 'card-title', level: 2, text: 'composition' } },
        inputs: [], outputs: { title1: 'object', title1id: 'string' }
    }));
    build = appendblock(build, makeblock('cardnote', 'maketext', null, {
        command: { properties: { objectname: 'note1', id: 'card-note', text: 'built detached, attached by insertion' } },
        inputs: [], outputs: { note1: 'object', note1id: 'string' }
    }));
    build = appendblock(build, makeblock('cardfieldlabel', 'makelabel', null, {
        command: { properties: { objectname: 'fieldlabel', id: 'lat-label', text: 'latitude', for: 'latfield' } },
        inputs: [], outputs: { fieldlabel: 'object', fieldlabelid: 'string' }
    }));
    build = appendblock(build, makeblock('cardfield', 'makeinput', null, {
        command: { properties: { objectname: 'latinput', id: 'latfield', type: 'number', name: 'latitude', value: '51.5' } },
        inputs: [], outputs: { latinput: 'object', latinputid: 'string' }
    }));
    build = appendblock(build, makeblock('cardchoices', 'makeselect', null, {
        command: {
            properties: {
                objectname: 'systemselect', id: 'systemfield', name: 'system',
                options: [{ value: 'placidus', label: 'placidus' }, { value: 'whole_sign', label: 'whole sign' }]
            }
        },
        inputs: [], outputs: { systemselect: 'object', systemselectid: 'string' }
    }));
    build = appendblock(build, makeblock('cardaction', 'makebutton', null, {
        command: { properties: { objectname: 'gobutton', id: 'go-button', text: 'place' } },
        inputs: [], outputs: { gobutton: 'object', gobuttonid: 'string' }
    }));
    build = appendblock(build, makeblock('anonbutton', 'makebutton', null, {
        command: { properties: { objectname: 'anonbtn', text: 'no id was given' } },
        inputs: [], outputs: { anonbtn: 'object', anonbtnid: 'string', anonbtnhtml: 'string' }
    }));
    build = appendblock(build, makeblock('cardcontents', 'fn', function (inputs) {
        return {
            cardcontents: [inputs.title1, inputs.note1, inputs.fieldlabel,
                inputs.latinput, inputs.systemselect, inputs.gobutton, inputs.anonbtn]
        };
    }, {
        inputs: ['title1', 'note1', 'fieldlabel', 'latinput', 'systemselect', 'gobutton', 'anonbtn'],
        outputs: { cardcontents: 'array' }
    }));
    build = appendblock(build, makeblock('fillcard', 'insertelement', null, {
        command: { properties: { target: 'card1', elements: 'cardcontents' } },
        inputs: ['card1', 'cardcontents'],
        outputs: { cardinsert: 'object' }
    }));
    build = appendblock(build, makeblock('firstmodal', 'modal', null, {
        command: { properties: { objectname: 'modal1', id: 'panel1', open: false, label: 'panel' } },
        inputs: [],
        outputs: {
            modal1: 'object', modal1id: 'string', modal1element: 'string', modal1host: 'string',
            modal1parts: 'object', modal1open: 'callable', modal1close: 'callable'
        }
    }));
    build = appendblock(build, makeblock('modalhead', 'maketitle', null, {
        command: { properties: { objectname: 'modaltitle', id: 'panel-title', level: 3, text: 'the same objects' } },
        inputs: [], outputs: { modaltitle: 'object', modaltitleid: 'string' }
    }));
    build = appendblock(build, makeblock('modalcontents', 'fn', function (inputs) {
        return { modalcontents: [inputs.modaltitle] };
    }, { inputs: ['modaltitle'], outputs: { modalcontents: 'array' } }));
    build = appendblock(build, makeblock('fillmodal', 'insertelement', null, {
        command: { properties: { target: 'modal1', elements: 'modalcontents' } },
        inputs: ['modal1', 'modalcontents'],
        outputs: { modalinsert: 'object' }
    }));
    build = appendblock(build, makecaptureerror(makeblock('retryinsert', 'insertelement', null, {
        command: { properties: { target: 'card1', elements: 'cardcontents' } },
        inputs: ['card1', 'cardcontents'], outputs: { retryinsert: 'object' },
        allowundefinedinputs: true, validate: function () { return true; }
    }), function () { return 'continue'; }));
    build = appendblock(build, makeblock('reportstate', 'fn', function (inputs) {
        var one = function (report) {
            var r = report && typeof report === 'object' ? report : {};
            return {
                target: String(r.targetid || ''), applied: Number(r.applied || 0),
                ids: Array.isArray(r.inserted) ? r.inserted : [],
                refused: Array.isArray(r.refused) ? r.refused : []
            };
        };
        var board = one(inputs.boardinsert);
        var card = one(inputs.cardinsert);
        var modal = one(inputs.modalinsert);
        return {
            composition: {
                board: board, card: card, modal: modal,
                ids: board.ids.concat(card.ids, modal.ids)
            }
        };
    }, {
        inputs: ['boardinsert', 'cardinsert', 'modalinsert'],
        outputs: { composition: 'object' }, allowundefinedinputs: true
    }));
    build = appendblock(build, makeblock('wchart', 'writer', function (inputs) {
        return {
            id: 'skychart',
            html: '<figure aria-label="wheel"><svg viewBox="0 0 40 40" width="40" height="40" fill="none" '
                + 'stroke="currentColor"><circle cx="20" cy="20" r="17"></circle><path d="M20 3v34"></path>'
                + '</svg><figcaption>written, not mounted</figcaption></figure>'
        };
    }, {
        objectname: 'chartobject',
        detached: true,
        inputs: [],
        outputs: { chartobject: 'object', chartobjectid: 'string' }
    }));
    build = appendblock(build, makeblock('chartlist', 'fn', function (inputs) {
        return { chartlist: [inputs.chartobject] };
    }, { inputs: ['chartobject'], outputs: { chartlist: 'array' } }));
    build = appendblock(build, makeblock('attachchart', 'insertelement', null, {
        command: { properties: { target: 'card1', elements: 'chartlist' } },
        inputs: ['card1', 'chartlist'], outputs: { chartattach: 'object' }
    }));
    p = appendstage(p, null, build);

    var reveal = makestage('reveal', { command: 'BOOT' });
    reveal = appendblock(reveal, makeblock('revealopen', 'io', function (inputs) {
        inputs.modal1open();
        return 1;
    }, { inputs: ['modal1open'], outputs: { revealed: 'number' }, allowundefinedinputs: true }));
    p = appendstage(p, null, reveal);

    var hide = makestage('hide', { command: 'BOOT' });
    hide = appendblock(hide, makeblock('hideclose', 'io', function (inputs) {
        inputs.modal1close();
        return 1;
    }, { inputs: ['modal1close'], outputs: { hidden: 'number' }, allowundefinedinputs: true }));
    hide = appendblock(hide, makeblock('reopen', 'io', function (inputs) {
        inputs.modal1open();
        return 1;
    }, { inputs: ['modal1open'], outputs: { reopened: 'number' }, allowundefinedinputs: true }));
    p = appendstage(p, null, hide);

    if (opts.autorun === false || opts.compileonly === true) return p;
    return run(p, opts);
}
