// rootprogram fixture — builds and runs one pipeline, then reports the env.
window.testrootinit = function (opts) {
  var p = pipeline('test', 'testpipeline', opts);
  var stage = makestage('main', null);
  var block = makeblock('answer', 'fn', function (inputs, deps, properties) {
    return { answer: 42 };
  }, { inputs: [], outputs: { answer: 'number' } });
  var withblock = appendblock(stage, block);
  var withstage = appendstage(p, null, withblock);
  return run(withstage, { baseenv: opts.baseenv }).then(function (env) {
    return { ok: env.answer === 42, answer: env.answer };
  });
};
window.testrootprobe = function () { return true; };
