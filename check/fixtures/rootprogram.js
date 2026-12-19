// rootprogram fixture — builds and runs one pipeline, then probes:
//  - actor split (STYLERACTOR/LAYOUTACTOR/EVENTACTOR routing + style table)
//  - stage model: REF for stages/blocks, BOOT stage, ASYNC run type, variable trigger
//  - RENDERACTOR live DOM object (GETELEMENT + domquery getelement)
//  - new block types: styler, layout (object + ordered array parametrisation),
//    styleoptimize/layoutoptimize, writerapply
window.testrootinit = function (opts) {
  function runone(name, stage, baseenv) {
    var p = pipeline('test', name, { baseenv: baseenv || {} });
    return run(appendstage(p, null, stage), { baseenv: baseenv || {} });
  }

  var p = pipeline('test', 'testpipeline', opts);
  var stage = makestage('main', null);
  var block = makeblock('answer', 'fn', function (inputs, deps, properties) {
    return { answer: 42 };
  }, { inputs: [], outputs: { answer: 'number' } });
  var withstage = appendstage(p, null, appendblock(stage, block));

  var FAKE = null;
  function installprobe() {
    FAKE = document.createElement('div');
    FAKE.id = 'probe';
    FAKE.textContent = 'hello';
    FAKE.parentNode = document.body;
    document.getElementById = function (id) { return id === 'probe' ? FAKE : null; };
    if (typeof window.getComputedStyle !== 'function') {
      window.getComputedStyle = function (el) {
        return { getPropertyValue: function (p) { return (el && el.style && el.style[p]) || ''; }, length: 0 };
      };
    }
  }

  return run(withstage, { baseenv: opts.baseenv }).then(function (env0) {
    installprobe();
    var probes = {};
    return sendandawait('STYLERACTOR', 'SETSTYLES', { ID: 'probe', STYLES: { color: 'red' } }, 5000, 'DOMRESULT')
      .then(function (resp) {
        var entry = STYLETABLEGET('probe');
        probes.styled = !!(entry && entry.PROPS && entry.PROPS.color === 'red') && resp === true;
        probes.routed = ACTORFORTYPE('SETSTYLES') === 'STYLERACTOR' &&
          ACTORFORTYPE('SETLAYOUT') === 'LAYOUTACTOR' &&
          ACTORFORTYPE('REGISTEREVENTLISTENER') === 'EVENTACTOR' &&
          ACTORFORTYPE('RENDER') === 'RENDERACTOR';
        // --- REF for blocks and stages ---
        var refblock = makeblock('refanswer', 'fn', function (inputs) {
          return { refvalue: 7 };
        }, { inputs: [], outputs: { refvalue: 'number' } });
        registerref('answerblock', refblock);
        var refstage = appendblock(makestage('refbase', {}), makeblockref('useref', 'answerblock', {
          inputs: [], outputs: { refvalue: 'number' }
        }));
        registerref('refstage', refstage);
        var refcopy = makestageref('refcopy', 'refstage');
        return runone('refpipeline', refcopy, {});
      })
      .then(function (envref) {
        probes.blockref = envref.refvalue === 7;
        probes.stageref = envref.refvalue === 7;
        // --- BOOT stage ---
        var bootblock = makeblock('bootblock', 'fn', function (inputs) {
          return { booted: true };
        }, { inputs: [], outputs: { booted: 'boolean' } });
        var bootstage = appendblock(makestage('boot', { command: 'BOOT' }), bootblock);
        return runone('bootpipeline', bootstage, {});
      })
      .then(function (envboot) {
        probes.bootstage = envboot.booted === true;
        // --- ASYNC run type ---
        var asasync = makestage('released', {}, { run: 'async' });
        probes.asyncruntype = stageruntype(asasync) === 'async' && stageruntype(makestage('s', {})) === 'sync';
        var lateblock = makeblock('late', 'fn', function (inputs) {
          return { lateflag: true };
        }, { inputs: [], outputs: { lateflag: 'boolean' } });
        var asynstage = appendblock(asasync, lateblock);
        return runone('asyncpipeline', asynstage, {});
      })
      .then(function ( ) {
        return new Promise(function (resolve) { setTimeout(resolve, 60); });
      })
      .then(function () {
        // --- variable monitoring trigger ---
        var varmonitor = { counter: 0 };
        var trgvar = makeblock('trgvar', 'triggervariable', null, {
          variable: 'counter',
          condition: function (value) { return value >= 3; }
        });
        var cconst = makecompilerconstants({});
        var cblock = compileblock(trgvar, {}, cconst, {});
        var cspec = cblock({});
        probes.triggervariablecompile = !!(cspec && cspec.TRIGGER && cspec.TRIGGER.KIND === 'variable');
        return sendandawait('EVENTACTOR', 'REGISTERVARIABLEMONITOR', {
          PIPELINEID: 'varpipeline', STAGEID: 'vars', STAGEPATH: [],
          TRIGGER: { KIND: 'variable', VARIABLE: 'counter', CONDITION: function (value) { return value >= 3; } },
          VARIABLE: 'counter',
          CONDITION: function (value) { return value >= 3; },
          DELAY: 20,
          READ: function () { return varmonitor; }
        }, 5000, 'EVENTLISTENERREGISTERED').then(function (reg) {
          probes.varmonitorregistered = !!(reg && reg.REGISTERED === true && reg.KIND === 'variable');
          varmonitor.counter = 5;
          return new Promise(function (resolve) { setTimeout(resolve, 90); });
        }).then(function () {
          var MON = EVENTMONITOR();
          probes.varmonitorfired = MON.some(function (e) { return e.KIND === 'variable' && e.TYPE === 'variable'; });
          return trgvar;
        });
      })
      .then(function () {
        // --- live DOM object via domquery getelement ---
        var getel = makeblock('getel', 'domquery', null, {
          inputs: [], outputs: { el: 'any' },
          command: { COMMAND: 'getelement', properties: { id: 'probe' } }
        });
        return runone('getelpipeline', appendblock(makestage('getst', {}), getel), {});
      })
      .then(function (envget) {
        probes.livedom = envget.el === FAKE;
        // --- styler block (named object parametrisation) ---
        var styler1 = makeblock('styler1', 'styler', null, {
          inputs: [], outputs: { applied: 'number' },
          params: { dom: 'probe', fn: function (el, env) { el.style.color = 'blue'; } }
        });
        return runone('stylerpipeline', appendblock(makestage('stst', {}), styler1), {});
      })
      .then(function (envstyle) {
        var entry = STYLETABLEGET('probe');
        probes.styler = envstyle.applied === 1 && FAKE.style.color === 'blue' &&
          !!(entry && entry.PROPS && entry.PROPS.color === 'blue');
        // --- layout block (ordered array parametrisation) ---
        var layout1 = makeblock('layout1', 'layout', null, {
          inputs: [], outputs: { applied: 'number', rulesapplied: 'number' },
          params: [{ dom: 'probe' }, { rules: [{ id: 'probe', props: { margin: '4px' } }] }]
        });
        return runone('layoutpipeline', appendblock(makestage('lyst', {}), layout1), {});
      })
      .then(function (envlayout) {
        var entry = LAYOUTTABLEGET('probe');
        probes.layout = envlayout.rulesapplied === 1 && FAKE.style.margin === '4px' &&
          !!(entry && entry.PROPS && entry.PROPS.margin === '4px');
        // --- styleoptimize block (goals DSL) ---
        FAKE.style.color = 'rgb(1, 1, 1)';
        FAKE.style.backgroundColor = 'rgb(1, 1, 1)';
        var opt = makeblock('optstyle', 'styleoptimize', null, {
          inputs: [], outputs: { results: 'array' },
          params: { dom: 'probe', goals: [{ goal: 'getstyle' }] }
        });
        return runone('optpipeline', appendblock(makestage('optst', {}), opt), {});
      })
      .then(function (envopt) {
        probes.styleoptimize = Array.isArray(envopt.results) && envopt.results.length === 1 &&
          envopt.results[0].goal === 'getstyle';
        // --- writerapply block ---
        var writer = makeblock('wapply', 'writerapply', null, {
          inputs: [], outputs: { dom: 'any', targetid: 'string', written: 'boolean' },
          replace: true,
          params: { html: '<span>hi</span>', id: 'probe' }
        });
        return runone('writerpipeline', appendblock(makestage('wrst', {}), writer), {});
      })
      .then(function (envwr) {
        probes.writerapply = envwr.written === true && envwr.targetid === 'probe';
        var typedreject = false;
        try { compileblock(makeblock('badstyler', 'styler', null, { params: { fn: 'not-a-function' } }), {}, makecompilerconstants({}), {}); }
        catch (terr) { typedreject = String(terr && terr.message ? terr.message : terr).indexOf('BLOCKPARAMS') !== -1; }
        probes.typedinterface = typedreject;
        var opta = optimizerforcommand('optimizecontrast');
        var optb = optimizerforcommand('checkoverflow');
        probes.optimizergrammar = !!(opta && opta.optimizer && opta.optimizer.NAME === 'contrast' && opta.op === 'apply' && optb && optb.optimizer && optb.optimizer.NAME === 'layoutoverflow' && optb.op === 'check' && optimizerlist().indexOf('legibility') !== -1 && optimizerlist().indexOf('panelorganizer') !== -1 && optimizerlist().indexOf('layoutrectify') !== -1);
        var allprobes = probes.styled && probes.routed && probes.blockref && probes.stageref &&
          probes.bootstage && probes.asyncruntype && probes.triggervariablecompile &&
          probes.varmonitorregistered && probes.varmonitorfired &&
          probes.livedom && probes.styler && probes.layout && probes.styleoptimize && probes.writerapply && probes.typedinterface && probes.optimizergrammar;
        return {
          ok: env0.answer === 42 && allprobes === true,
          answer: env0.answer,
          styled: probes.styled,
          routed: probes.routed,
          probes: probes
        };
      });
  });
};
window.testrootprobe = function () { return true; };
