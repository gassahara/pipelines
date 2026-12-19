// rootprogram fixture — builds and runs one pipeline, then probes the actor split.
window.testrootinit = function (opts) {
  var p = pipeline('test', 'testpipeline', opts);
  var stage = makestage('main', null);
  var block = makeblock('answer', 'fn', function (inputs, deps, properties) {
    return { answer: 42 };
  }, { inputs: [], outputs: { answer: 'number' } });
  var withblock = appendblock(stage, block);
  var withstage = appendstage(p, null, withblock);
  return run(withstage, { baseenv: opts.baseenv }).then(function (env) {
    // actor split probe: a style message must be routed to STYLERACTOR (not RENDERACTOR)
    // and recorded in the element -> style table.
    var fake = document.createElement('div');
    fake.id = 'probe';
    fake.textContent = 'hello';
    fake.parentNode = document.body;
    document.getElementById = function (id) { return id === 'probe' ? fake : null; };
    return sendandawait('STYLERACTOR', 'SETSTYLES', { ID: 'probe', STYLES: { color: 'red' } }, 5000, 'DOMRESULT')
      .then(function (resp) {
        var entry = STYLETABLEGET('probe');
        var styleok = !!(entry && entry.PROPS && entry.PROPS.color === 'red');
        var routed = ACTORFORTYPE('SETSTYLES') === 'STYLERACTOR' &&
                     ACTORFORTYPE('SETLAYOUT') === 'LAYOUTACTOR' &&
                     ACTORFORTYPE('REGISTEREVENTLISTENER') === 'EVENTACTOR' &&
                     ACTORFORTYPE('RENDER') === 'RENDERACTOR';
        return {
          ok: env.answer === 42 && resp === true && styleok && routed,
          answer: env.answer,
          styled: styleok,
          routed: routed
        };
      });
  });
};
window.testrootprobe = function () { return true; };
