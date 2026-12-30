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
    build = appendblock(build, makeblock('adoptroot', 'domquery', null, {
        command: { COMMAND: 'boardof', properties: { id: 'shellroot', label: 'composition frame' } },
        inputs: [], outputs: { rootboard: 'object' }
    }));
    build = appendblock(build, makeblock('pageregistered', 'fn', function (inputs) {
        return { pageregistered: inputs.rootboard.kind === 'board' && inputs.rootboard.shape === 'container' };
    }, { inputs: ['rootboard'], outputs: { pageregistered: 'boolean' } }));
    build = appendblock(build, makeblock('pageelement', 'domquery', null, {
        command: { COMMAND: 'getelement', properties: { id: 'shellroot' } },
        inputs: [], outputs: { pageroot: 'object' }
    }));
    build = appendblock(build, makeblock('mainboard', 'board', null, {
        command: { properties: { objectname: 'board1', id: 'workbench', label: 'workbench', width: 420, height: 320 } },
        inputs: [],
        outputs: { board1: 'object', board1id: 'string', board1html: 'string' }
    }));
    build = appendblock(build, makeblock('boardgroup', 'fn', function (inputs) {
        return { boardgroup: [inputs.board1] };
    }, { inputs: ['board1'], outputs: { boardgroup: 'array' } }));
    build = appendblock(build, makeblock('insertboard', 'insertelement', null, {
        command: { properties: { objectname: 'pageinsert', target: 'pageroot', elements: 'boardgroup' } },
        inputs: ['pageroot', 'boardgroup'],
        outputs: { pageinsert: 'object' }
    }));
    build = appendblock(build, makeblock('firstcard', 'makecard', null, {
        command: { properties: { objectname: 'card1', id: 'placecard', x: 24, y: 24, width: 340, fit: 'autofit', overlap: 0 } },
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
        command: { properties: { objectname: 'modal1', id: 'board1', open: false, label: 'board' } },
        inputs: [],
        outputs: {
            modal1: 'object', modal1id: 'string', modal1html: 'string',
            modal1open: 'callable', modal1close: 'callable', modal1shown: 'callable', modal1isshown: 'boolean'
        }
    }));
    build = appendblock(build, makeblock('modalhead', 'maketitle', null, {
        command: { properties: { objectname: 'modaltitle', id: 'board-title', level: 3, text: 'the same objects' } },
        inputs: [], outputs: { modaltitle: 'object', modaltitleid: 'string' }
    }));
    build = appendblock(build, makeblock('modalcontents', 'fn', function (inputs) {
        return { modalcontents: [inputs.modaltitle] };
    }, { inputs: ['modaltitle'], outputs: { modalcontents: 'array' } }));
    build = appendblock(build, makeblock('fillmodal', 'insertelement', null, {
        command: { properties: { objectname: 'modalinsert', target: 'modal1', elements: 'modalcontents' } },
        inputs: ['modal1', 'modalcontents'],
        outputs: { modalinsert: 'object' }
    }));
    build = appendblock(build, makeblock('modalgroup', 'fn', function (inputs) {
        return { modalgroup: [inputs.modal1] };
    }, { inputs: ['modal1'], outputs: { modalgroup: 'array' } }));
    build = appendblock(build, makeblock('insertmodal', 'insertelement', null, {
        command: { properties: { objectname: 'modalinsertion', target: 'pageroot', elements: 'modalgroup' } },
        inputs: ['pageroot', 'modalgroup'],
        outputs: { modalinsertion: 'object' }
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
                + '</svg><figcaption>written, not placed</figcaption></figure>'
        };
    }, {
        objectname: 'chartobject',
        detached: true,
        inputs: [],
        outputs: { chartobject: 'object', chartobjectid: 'string' }
    }));
    build = appendblock(build, makeblock('loadglyph', 'makeanimation', null, {
        command: {
            properties: {
                objectname: 'glyph', id: 'skyglyph',
                graphic: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor">'
                    + '<circle cx="12" cy="12" r="9" stroke-width="2" stroke-dasharray="14 42"></circle></svg>',
                motion: { kind: 'spin', duration: 1800, loop: true }, interval: 16
            }
        },
        inputs: [],
        outputs: {
            glyph: 'object', glyphid: 'string', glyphhtml: 'string',
            glyphstart: 'callable', glyphupdate: 'callable', glyphmotionids: 'array'
        }
    }));
    build = appendblock(build, makeblock('orbitglyph', 'makeanimation', null, {
        command: {
            properties: {
                objectname: 'orbit', id: 'orbitglyph',
                graphic: '<svg viewBox="0 0 40 40" width="40" height="40"><circle id="orbit-dot" cx="20" cy="6" r="3" '
                    + 'fill="currentColor"></circle><circle cx="20" cy="20" r="14" fill="none" stroke="currentColor"></circle></svg>',
                motion: {
                    duration: 1200, loop: false, states: [
                        { at: 0, pose: [{ command: 'OPACITY', target: 'orbit-dot', value: 0 }] },
                        { at: 1200, pose: [{ command: 'OPACITY', target: 'orbit-dot', value: 1 }], interpolate: 'all' }
                    ]
                },
                autostart: false, dwell: 120
            }
        },
        inputs: [],
        outputs: {
            orbit: 'object', orbitid: 'string', orbithtml: 'string',
            orbitstart: 'callable', orbitupdate: 'callable', orbitmotionids: 'array'
        }
    }));
    build = appendblock(build, makeblock('gatedglyph', 'makeanimation', null, {
        command: {
            properties: {
                objectname: 'gated', id: 'gatedglyph',
                graphic: '<svg viewBox="0 0 20 20" width="20" height="20"><rect x="4" y="4" width="12" height="12"></rect></svg>',
                motion: { kind: 'pulse', duration: 900, loop: true },
                condition: { inputs: [], fn: function () { return false; } }
            }
        },
        inputs: [],
        outputs: {
            gated: 'object', gatedid: 'string', gatedhtml: 'string',
            gatedstart: 'callable', gatedupdate: 'callable', gatedmotionids: 'array'
        }
    }));
    build = appendblock(build, makeblock('pulseglyph', 'makeanimation', null, {
        command: {
            properties: {
                objectname: 'pulse', id: 'pulseglyph',
                graphic: '<svg viewBox="0 0 20 20" width="20" height="20"><rect x="4" y="4" width="12" height="12" '
                    + 'fill="currentColor"></rect></svg>',
                motion: { kind: 'pulse', duration: 900, loop: true }
            }
        },
        inputs: [],
        outputs: {
            pulse: 'object', pulseid: 'string', pulsehtml: 'string',
            pulsestart: 'callable', pulseupdate: 'callable', pulsemotionids: 'array'
        }
    }));
    build = appendblock(build, makeblock('hostile', 'fn', function (inputs) {
        return { hostile: '<i>dust</i> & "salt" <script>no</script>' };
    }, { inputs: [], outputs: { hostile: 'string' } }));
    build = appendblock(build, makeblock('wescape', 'writer', function (inputs) {
        return {
            id: 'escapetest',
            html: '<p aria-label="raw datum">' + inputs.hostile
                + '<a href="javascript:history.go(0)" onclick="steal()" onerror="steal()">link</a>'
                + '<script src="gone.js"></script><style>p{color:red}</style><iframe src="gone"></iframe>'
                + '<b>kept</b></p>'
        };
    }, {
        objectname: 'escapeobject',
        detached: true,
        inputs: ['hostile'],
        outputs: { escapeobject: 'object', escapeobjectid: 'string', escapeobjecthtml: 'string' }
    }));
    build = appendblock(build, makeblock('esclist', 'fn', function (inputs) {
        return { esclist: [inputs.escapeobject] };
    }, { inputs: ['escapeobject'], outputs: { esclist: 'array' } }));
    build = appendblock(build, makeblock('escapeinsert', 'insertelement', null, {
        command: { properties: { objectname: 'escapeattach', target: 'card1', elements: 'esclist' } },
        inputs: ['card1', 'esclist'], outputs: { escapeattach: 'object' }
    }));
    build = appendblock(build, makeblock('chartlist', 'fn', function (inputs) {
        return { chartlist: [inputs.chartobject, inputs.glyph, inputs.orbit, inputs.gated, inputs.pulse] };
    }, {
        inputs: ['chartobject', 'glyph', 'orbit', 'gated', 'pulse'], outputs: { chartlist: 'array' }
    }));
    build = appendblock(build, makeblock('attachchart', 'insertelement', null, {
        command: { properties: { target: 'card1', elements: 'chartlist' } },
        inputs: ['card1', 'chartlist'], outputs: { chartattach: 'object' }
    }));
    build = appendblock(build, makeblock('bareids', 'fn', function (inputs) {
        return { bareids: ['placecard'] };
    }, { inputs: [], outputs: { bareids: 'array' } }));
    build = appendblock(build, makeblock('rawnode', 'domquery', null, {
        command: { COMMAND: 'getelement', properties: { id: 'board-title' } },
        inputs: [], outputs: { rawnode: 'object' }
    }));
    build = appendblock(build, makeblock('modalinlist', 'fn', function (inputs) {
        return { modalinlist: [inputs.rawnode] };
    }, { inputs: ['rawnode'], outputs: { modalinlist: 'array' } }));
    build = appendblock(build, makeblock('mixedcard', 'fn', function (inputs) {
        return { mixedcard: [inputs.card1] };
    }, { inputs: ['card1'], outputs: { mixedcard: 'array' } }));
    build = appendblock(build, makeblock('unbuiltlist', 'fn', function (inputs) {
        return { unbuilt: [{ id: 'never-built', kind: 'text', shape: 'element' }] };
    }, { inputs: [], outputs: { unbuilt: 'array' } }));
    build = appendblock(build, makeblock('unshapedlist', 'fn', function (inputs) {
        return { unshaped: [{ id: 'no-shape', kind: 'card' }] };
    }, { inputs: [], outputs: { unshaped: 'array' } }));
    build = appendblock(build, makeblock('deadlist', 'fn', function (inputs) {
        return { deadanim: [{ id: 'motionless', kind: 'animation', shape: 'element',
            element: inputs.pulse.element, motion: null }] };
    }, { inputs: ['pulse'], outputs: { deadanim: 'array' } }));
    build = appendblock(build, makeblock('makeworkcell1', 'makecard', null, {
        command: { properties: { objectname: 'cell1', id: 'workcellone', fit: 'autofit' } },
        inputs: [], outputs: { cell1: 'object', cell1id: 'string' }
    }));
    build = appendblock(build, makeblock('makeworkcell2', 'makecard', null, {
        command: { properties: { objectname: 'cell2', id: 'workcelltwo', fit: 'autofit' } },
        inputs: [], outputs: { cell2: 'object', cell2id: 'string' }
    }));
    build = appendblock(build, makeblock('celltext1', 'maketext', null, {
        command: { properties: { objectname: 'cellprose1', id: 'workcellonetext',
            text: 'arrangement proof content: prose in the first work cell, long enough to be measured as text by the census' } },
        inputs: [], outputs: { cellprose1: 'object', cellprose1id: 'string' }
    }));
    build = appendblock(build, makeblock('celltext2', 'maketext', null, {
        command: { properties: { objectname: 'cellprose2', id: 'workcelltwotext',
            text: 'arrangement proof content: prose in the second work cell, measured by the same census pass the engine ranks from' } },
        inputs: [], outputs: { cellprose2: 'object', cellprose2id: 'string' }
    }));
    build = appendblock(build, makeblock('celltextlist1', 'fn', function (inputs) {
        return { celltexts1: [inputs.cellprose1] };
    }, { inputs: ['cellprose1'], outputs: { celltexts1: 'array' } }));
    build = appendblock(build, makeblock('celltextlist2', 'fn', function (inputs) {
        return { celltexts2: [inputs.cellprose2] };
    }, { inputs: ['cellprose2'], outputs: { celltexts2: 'array' } }));
    build = appendblock(build, makeblock('fillcell1', 'insertelement', null, {
        command: { properties: { objectname: 'cellfill1', target: 'cell1', elements: 'celltexts1' } },
        inputs: ['cell1', 'celltexts1'], outputs: { cellfill1: 'object' }
    }));
    build = appendblock(build, makeblock('fillcell2', 'insertelement', null, {
        command: { properties: { objectname: 'cellfill2', target: 'cell2', elements: 'celltexts2' } },
        inputs: ['cell2', 'celltexts2'], outputs: { cellfill2: 'object' }
    }));
    build = appendblock(build, makeblock('celllist', 'fn', function (inputs) {
        return { cells: [inputs.cell1, inputs.cell2] };
    }, { inputs: ['cell1', 'cell2'], outputs: { cells: 'array' } }));
    build = appendblock(build, makeblock('insertcells', 'insertelement', null, {
        command: { properties: { objectname: 'cellsinserted', target: 'board1', elements: 'cells' } },
        inputs: ['board1', 'cells'], outputs: { cellsinserted: 'object' }
    }));
    build = appendblock(build, makeblock('arrangeworkbench', 'domquery', null, {
        command: { COMMAND: 'boardlayout', properties: { id: 'workbench', arrange: true, gap: 16 } },
        inputs: [], outputs: { arrangement: 'object' }
    }));
    p = appendstage(p, null, build);

    var reveal = makestage('reveal', { command: 'BOOT' });
    reveal = appendblock(reveal, makeblock('revealopen', 'io', function (inputs) {
        inputs.modal1open();
        return 1;
    }, { inputs: ['modal1open'], outputs: { revealed: 'number' }, allowundefinedinputs: true }));
    reveal = appendblock(reveal, makeblock('startorbit', 'io', function (inputs) {
        return inputs.orbitstart();
    }, { inputs: ['orbitstart'], outputs: { orbitrun: 'object' }, allowundefinedinputs: true }));
    reveal = appendblock(reveal, makeblock('speedglyph', 'io', function (inputs) {
        return inputs.glyphupdate({ interval: 40 });
    }, { inputs: ['glyphupdate'], outputs: { glyphspeed: 'object' }, allowundefinedinputs: true }));
    reveal = appendblock(reveal, makeblock('gatedstart', 'io', function (inputs) {
        return inputs.gatedstart();
    }, { inputs: ['gatedstart'], outputs: { gatedrun: 'object' }, allowundefinedinputs: true }));
    reveal = appendblock(reveal, makecaptureerror(makeblock('patchline', 'io', function (inputs) {
        return inputs.orbitupdate({ status: { html: 'no line to write' } });
    }, {
        inputs: ['orbitupdate'], outputs: { patchlineout: 'object' },
        allowundefinedinputs: true, validate: function () { return true; }
    }), function () { return 'continue'; }));
    reveal = appendblock(reveal, makeblock('patchreport', 'fn', function (inputs) {
        var d = inputs.patchlinerefusal && typeof inputs.patchlinerefusal === 'object' ? inputs.patchlinerefusal : {};
        return { patches: { KIND: String(d.KIND || ''), DETAIL: String(d.DETAIL || '') } };
    }, { inputs: ['patchlinerefusal'], outputs: { patches: 'object' }, allowundefinedinputs: true }));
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

    var refuse = makestage('refuse', { command: 'BOOT' });
    refuse = appendblock(refuse, makecaptureerror(makeblock('boguskinds', 'makeanimation', null, {
        command: { properties: { objectname: 'bogus', graphic: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"></circle></svg>',
            motion: { kind: 'orbit' } } },
        inputs: [], outputs: { bogus: 'object', bogusid: 'string', bogushtml: 'string', bogusstart: 'callable', bogusupdate: 'callable', bogusmotionids: 'array' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('nocolours', 'makeanimation', null, {
        command: { properties: { objectname: 'nocol', graphic: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"></circle></svg>',
            motion: { kind: 'colour', duration: 600 } } },
        inputs: [], outputs: { nocol: 'object', nocolid: 'string', nocolhtml: 'string', nocolstart: 'callable', nocolupdate: 'callable', nocolmotionids: 'array' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('fastinterval', 'makeanimation', null, {
        command: { properties: { objectname: 'fast', graphic: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"></circle></svg>',
            motion: { kind: 'spin' }, interval: 4 } },
        inputs: [], outputs: { fast: 'object', fastid: 'string', fasthtml: 'string', faststart: 'callable', fastupdate: 'callable', fastmotionids: 'array' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('identries', 'insertelement', null, {
        command: { properties: { objectname: 'idrefused', target: 'card1', elements: 'bareids' } },
        inputs: ['card1', 'bareids'], outputs: { idrefused: 'object' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('rawentrycase', 'insertelement', null, {
        command: { properties: { objectname: 'rawentryout', target: 'card1', elements: 'modalinlist' } },
        inputs: ['card1', 'modalinlist'], outputs: { rawentryout: 'object' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('writertarget', 'insertelement', null, {
        command: { properties: { objectname: 'writerrefused', target: 'chartobject', elements: 'mixedcard' } },
        inputs: ['chartobject', 'mixedcard'], outputs: { writerrefused: 'object' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('unbuiltentry', 'insertelement', null, {
        command: { properties: { objectname: 'unbuiltrefused', target: 'card1', elements: 'unbuilt' } },
        inputs: ['card1', 'unbuilt'], outputs: { unbuiltrefused: 'object' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('unshapedentry', 'insertelement', null, {
        command: { properties: { objectname: 'unshapedrefused', target: 'card1', elements: 'unshaped' } },
        inputs: ['card1', 'unshaped'], outputs: { unshapedrefused: 'object' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('timelineless', 'insertelement', null, {
        command: { properties: { objectname: 'deadrefused', target: 'card1', elements: 'deadanim' } },
        inputs: ['card1', 'deadanim'], outputs: { deadrefused: 'object' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('texttarget', 'insertelement', null, {
        command: { properties: { objectname: 'textrefused', target: 'title1', elements: 'mixedcard' } },
        inputs: ['title1', 'mixedcard'], outputs: { textrefused: 'object' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('foreigner', 'makeanimation', null, {
        command: { properties: { objectname: 'foreign',
            graphic: '<svg viewBox="0 0 10 10"><circle id="own-dot" cx="5" cy="5" r="4"></circle></svg>',
            motion: { duration: 600, loop: false, states: [
                { at: 0, pose: [{ command: 'OPACITY', target: 'card-title', value: 1 }] },
                { at: 600, pose: [{ command: 'OPACITY', target: 'card-title', value: 0 }] }] } } },
        inputs: [],
        outputs: { foreign: 'object', foreignid: 'string', foreignhtml: 'string', foreignstart: 'callable',
            foreignupdate: 'callable', foreignmotionids: 'array' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makeblock('rawnodelist', 'fn', function (inputs) {
        return { rawnodelist: [inputs.rawnode] };
    }, { inputs: ['rawnode'], outputs: { rawnodelist: 'array' } }));
    refuse = appendblock(refuse, makecaptureerror(makeblock('rootaselement', 'insertelement', null, {
        command: { properties: { objectname: 'rootaselementout', target: 'board1', elements: 'rawnodelist' } },
        inputs: ['board1', 'rawnodelist'], outputs: { rootaselementout: 'object' }
    }), function () { return 'continue'; }));
    refuse = appendblock(refuse, makeblock('refusalkinds', 'fn', function (inputs) {
        var pick = function (value) {
            var d = value && typeof value === 'object' ? value : {};
            return { KIND: String(d.KIND || ''), DETAIL: String(d.DETAIL || '').slice(0, 96) };
        };
        return { refusals2: {
                boguskind: pick(inputs.boguskindsrefusal),
                colours: pick(inputs.nocoloursrefusal),
                interval: pick(inputs.fastintervalrefusal),
                bareids: pick(inputs.identriesrefusal),
                rawentry: pick(inputs.rawentrycaserefusal),
                writertarget: pick(inputs.writertargetrefusal),
                unbuilt: pick(inputs.unbuiltentryrefusal),
                unshaped: pick(inputs.unshapedentryrefusal),
                timelineless: pick(inputs.timelinelessrefusal),
                texttarget: pick(inputs.texttargetrefusal),
                foreignid: pick(inputs.foreignerrefusal)
            } };
    }, { inputs: ['boguskindsrefusal', 'nocoloursrefusal', 'fastintervalrefusal', 'identriesrefusal', 'rawentrycaserefusal', 'writertargetrefusal', 'unbuiltentryrefusal', 'unshapedentryrefusal', 'timelinelessrefusal', 'texttargetrefusal', 'foreignerrefusal'], outputs: { refusals2: 'object' }, allowundefinedinputs: true }));
    p = appendstage(p, null, refuse);

    var again = makestage('again', { command: 'BOOT' });
    again = appendblock(again, makeblock('reload', 'fn', function (inputs) {
        return { reload: [inputs.glyph] };
    }, { inputs: ['glyph'], outputs: { reload: 'array' } }));
    again = appendblock(again, makeblock('reattach', 'insertelement', null, {
        command: { properties: { objectname: 'reattachreport', target: 'card1', elements: 'reload' } },
        inputs: ['card1', 'reload'], outputs: { reattachreport: 'object' }
    }));
    again = appendblock(again, makeblock('wchart2', 'writer', function (inputs) {
        return {
            id: 'skychart',
            html: '<figure aria-label="wheel, rewritten"><svg viewBox="0 0 40 40" width="40" height="40" '
                + 'fill="none" stroke="currentColor"><circle cx="20" cy="20" r="15"></circle></svg>'
                + '<figcaption>the same id, a new node</figcaption></figure>'
        };
    }, {
        objectname: 'chart2',
        detached: true,
        inputs: [],
        outputs: { chart2: 'object', chart2id: 'string', chart2html: 'string' }
    }));
    again = appendblock(again, makeblock('chart2list', 'fn', function (inputs) {
        return { chart2list: [inputs.chart2] };
    }, { inputs: ['chart2'], outputs: { chart2list: 'array' } }));
    again = appendblock(again, makeblock('chart2attach', 'insertelement', null, {
        command: { properties: { objectname: 'chart2report', target: 'card1', elements: 'chart2list' } },
        inputs: ['card1', 'chart2list'], outputs: { chart2report: 'object' }
    }));
    p = appendstage(p, null, again);

    if (opts.autorun === false || opts.compileonly === true) return p;
    return run(p, opts);
}
