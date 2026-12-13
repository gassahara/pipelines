var REFLECTIVEREVISION = 'r1';

var REFLECTIVEBUDGET = 5;

var REFLECTIVEGENERATIONS = 2;

var REFLECTIVEDEADLINEMS = 600;

var REFLECTIVEHISTORYCAP = 8;

var REFLECTIVECAPS = Object.freeze({
  panel: Object.freeze(['insert', 'remove', 'removeByTag', 'relayout', 'setOptions', 'getOptions', 'setLayout', 'reflect', 'settle', 'describe']),
  pane: Object.freeze(['insert', 'remove', 'removeByTag', 'relayout', 'setOptions', 'getOptions', 'setLayout', 'reflect', 'settle', 'describe']),
  modalpanel: Object.freeze(['insert', 'remove', 'removeByTag', 'relayout', 'setOptions', 'getOptions', 'setLayout', 'reflect', 'settle', 'describe', 'open', 'close']),
  modal: Object.freeze(['remove', 'removeByTag', 'relayout', 'reflect', 'settle', 'describe']),
  animation: Object.freeze(['remove', 'removeByTag', 'relayout', 'reflect', 'settle', 'describe'])
});

function REFLECTIVEHAS(KIND, VERB) {
  var LIST = REFLECTIVECAPS[KIND];
  if (!LIST) return false;
  var INDEX = 0;
  while (INDEX < LIST.length) {
    if (LIST[INDEX] === VERB) return true;
    INDEX = INDEX + 1;
  }
  return false;
}

function REFLECTIVENOW() {
  return (typeof Date !== 'undefined' && typeof Date.now === 'function') ? Date.now() : 0;
}

function REFLECTIVELAST(OBJECT, ACTION) {
  OBJECT.lastresult = {
    action: ACTION,
    at: REFLECTIVENOW(),
    pending: true,
    ok: null,
    phase: OBJECT.phase,
    revision: OBJECT.revision
  };
  return OBJECT.lastresult;
}

function REFLECTIVEFINISH(OBJECT, REPLY, ACTION) {
  var ANSWER = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  OBJECT.lastresult = {
    action: ACTION,
    at: REFLECTIVENOW(),
    pending: false,
    ok: (ANSWER.ERROR === undefined),
    phase: OBJECT.phase,
    revision: OBJECT.revision
  };
  if (ANSWER.ERROR !== undefined) OBJECT.lastresult.error = String(ANSWER.ERROR);
  if (ANSWER.DESTROYED !== undefined) OBJECT.lastresult.destroyed = ANSWER.DESTROYED;
  if (ANSWER.CHANGED !== undefined) OBJECT.lastresult.changed = ANSWER.CHANGED;
  return ANSWER;
}

function REFLECTIVEAPPLY(OBJECT, REPLY) {
  var R = (REPLY && typeof REPLY === 'object') ? REPLY : {};
  if (R.PHASE !== undefined) OBJECT.phase = R.PHASE;
  if (R.LAYOUT !== undefined && R.LAYOUT !== null) OBJECT.layout = R.LAYOUT;
  if (Array.isArray(R.OPTIONS)) OBJECT.options = R.OPTIONS;
  if (R.CONTENT !== undefined && R.CONTENT !== null) OBJECT.content = R.CONTENT;
  if (R.CONTEXT !== undefined && R.CONTEXT !== null) OBJECT.context = R.CONTEXT;
  if (R.SETTLE !== undefined && R.SETTLE !== null) OBJECT.settle = R.SETTLE;
  if (R.PARTS !== undefined && R.PARTS !== null) OBJECT.parts = R.PARTS;
  if (Array.isArray(R.CHILDREN)) OBJECT.parts.children = R.CHILDREN;
  if (R.REVISION !== undefined) OBJECT.revision = R.REVISION;
  else if (R.OK === true) OBJECT.revision = OBJECT.revision + 1;
  return OBJECT;
}

function REFLECTIVESEND(OBJECT, ACTION, PAYLOAD) {
  REFLECTIVELAST(OBJECT, ACTION);
  var BODY = { ACTION: ACTION, ID: OBJECT.id, KIND: OBJECT.kind };
  if (PAYLOAD) {
    Object.keys(PAYLOAD).forEach(function (KEY) { BODY[KEY] = PAYLOAD[KEY]; });
  }
  return OBJECT.send(BODY).then(function (REPLY) {
    var ANSWER = REFLECTIVEFINISH(OBJECT, REPLY, ACTION);
    if (ANSWER.ERROR === undefined) REFLECTIVEAPPLY(OBJECT, ANSWER);
    return ANSWER;
  });
}

function REFLECTIVEHISTORY(OBJECT, ENTRY) {
  if (!Array.isArray(OBJECT.settle.history)) OBJECT.settle.history = [];
  OBJECT.settle.history.push(ENTRY);
  if (OBJECT.settle.history.length > REFLECTIVEHISTORYCAP) {
    OBJECT.settle.history = OBJECT.settle.history.slice(OBJECT.settle.history.length - REFLECTIVEHISTORYCAP);
  }
  return OBJECT.settle.history;
}

function REFLECTIVEKEY(DECISION) {
  var CLASSES = DECISION.CLASSES || {};
  var FEASIBLE = DECISION.FEASIBLE || [];
  var NAMES = FEASIBLE.map(function (ENTRY) { return ENTRY.NAME; });
  NAMES.sort();
  return [
    String(CLASSES.WIDTH), String(CLASSES.HEIGHT), String(CLASSES.SIBLINGS),
    NAMES.join('+'),
    DECISION.WINNER ? DECISION.WINNER.NAME : 'none'
  ].join('|');
}

function REFLECTIVESEEN(SEEN, KEY) {
  var INDEX = 0;
  while (INDEX < SEEN.length) {
    if (SEEN[INDEX] === KEY) return true;
    INDEX = INDEX + 1;
  }
  return false;
}

function REFLECTIVESTATE(OBJECT) {
  var SETTLE = {
    rounds: 0,
    generations: 1,
    converged: false,
    reason: null,
    signature: null,
    available: null,
    history: []
  };
  OBJECT.settle = SETTLE;
  if (!OBJECT.latch) OBJECT.latch = {};
  OBJECT.phase = 'settling';
  return SETTLE;
}

function REFLECTIVEDEADLINE() {
  var WAIT = 25000;
  if (typeof mailboxresolve === 'function') {
    try { WAIT = mailboxresolve('mailboxwaittimeout'); } catch (E) { WAIT = 25000; }
  }
  var LIMIT = REFLECTIVEDEADLINEMS;
  if ((WAIT - 250) < LIMIT) LIMIT = WAIT - 250;
  return LIMIT < 0 ? 0 : LIMIT;
}

function REFLECTIVEWINNER(REPLY) {
  var LAYOUT = (REPLY && REPLY.LAYOUT) ? REPLY.LAYOUT : null;
  if (!LAYOUT || typeof LAYOUT.name !== 'string') return null;
  return { NAME: LAYOUT.name, SCORE: LAYOUT.score, COLW: LAYOUT.columnwidth, FEASIBLE: true };
}

function REFLECTIVELATCH(OBJECT, REPLY, LATCH) {
  var STORE = (LATCH && typeof LATCH === 'object') ? LATCH : ((OBJECT && OBJECT.latch) ? OBJECT.latch : {});
  var LIST = (REPLY && Array.isArray(REPLY.OPTIONS)) ? REPLY.OPTIONS : [];
  LIST.forEach(function (ENTRY) {
    if (!Object.prototype.hasOwnProperty.call(STORE, ENTRY.NAME)) {
      STORE[ENTRY.NAME] = { FEASIBLE: ENTRY.FEASIBLE, REASON: ENTRY.REASON };
    }
  });
  if (OBJECT) OBJECT.latch = STORE;
  return STORE;
}

function REFLECTIVEPINNED(REPLY) {
  var LAYOUT = (REPLY && REPLY.LAYOUT) ? REPLY.LAYOUT : null;
  return !!(LAYOUT && LAYOUT.pinned === true);
}

function REFLECTIVECONVERGE(OBJECT, OPTIONS) {
  var OPT = (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {};
  var SETTLE = REFLECTIVESTATE(OBJECT);
  var BUDGET = (typeof OPT.BUDGET === 'number' && OPT.BUDGET > 0) ? OPT.BUDGET : REFLECTIVEBUDGET;
  var GENERATIONS = (typeof OPT.GENERATIONS === 'number' && OPT.GENERATIONS > 0) ? OPT.GENERATIONS : REFLECTIVEGENERATIONS;
  var DEADLINE = (typeof OPT.DEADLINE === 'number' && OPT.DEADLINE > 0) ? OPT.DEADLINE : REFLECTIVEDEADLINE();
  var STARTED = REFLECTIVENOW();
  var LATCH = {};
  var SEEN = [];
  var ROUNDS = 0;
  var PREVIOUS = null;
  var PREVIOUSNAME = null;
  var APPLIEDNAME = null;
  var PINNEDNAME = null;
  var AVAILABLE = null;

  function record(NAME, COLW, SCORE, REASON) {
    REFLECTIVEHISTORY(OBJECT, {
      round: ROUNDS,
      generation: SETTLE.generations,
      name: NAME,
      column: COLW,
      score: SCORE,
      reason: REASON
    });
  }

  function stop(REASON) {
    SETTLE.converged = (REASON === 'CONVERGED' || REASON === 'UNPINNED');
    SETTLE.reason = REASON;
    SETTLE.available = AVAILABLE;
    OBJECT.phase = (OBJECT.phase === 'gone') ? 'gone' : 'live';
    OBJECT.settle = SETTLE;
    return SETTLE;
  }

  function expired() {
    return (REFLECTIVENOW() - STARTED) > DEADLINE;
  }

  function judge(MEASURED, WINNER, NAME) {
    var SIGNATURE = MEASURED.SIGNATURE;
    if (MEASURED.ERROR !== undefined) return 'ERROR';
    if (!WINNER) return 'INFEASIBLE';
    if (PINNEDNAME !== null && WINNER.NAME !== PINNEDNAME) return 'UNPINNED';
    if (MEASURED.APPLIEDFEASIBLE === false && LATCH[WINNER.NAME] && LATCH[WINNER.NAME].FEASIBLE === true) return 'GUARDHELD';
    if (REFLECTIVESEEN(SEEN, NAME)) return 'CYCLE';
    if (expired()) return 'EXHAUSTED:deadline';
    if (ROUNDS >= BUDGET) return 'EXHAUSTED:round-budget';
    if (PREVIOUS !== null && SIGNATURE === PREVIOUS && WINNER.NAME === PREVIOUSNAME) return 'CONVERGED';
    return null;
  }

  function apply(NAME, FALLBACK) {
    var BODY = { NAME: NAME };
    if (FALLBACK === true) BODY.FORCE = true;
    return REFLECTIVESEND(OBJECT, 'LAYOUT', BODY);
  }

  function advance(MEASURED) {
    var WINNER = REFLECTIVEWINNER(MEASURED);
    ROUNDS = ROUNDS + 1;
    SETTLE.rounds = ROUNDS;
    if (MEASURED.SIGNATURE !== undefined) SETTLE.signature = MEASURED.SIGNATURE;
    if (MEASURED.AVAILABLE !== undefined) AVAILABLE = MEASURED.AVAILABLE;
    REFLECTIVELATCH(OBJECT, MEASURED, LATCH);
    if (!WINNER) {
      record('stack', 0, 0, 'INFEASIBLE');
      return apply('stack', true).then(function () { return stop('INFEASIBLE'); });
    }
    record(WINNER.NAME, WINNER.COLW, WINNER.SCORE, (WINNER.NAME === APPLIEDNAME && MEASURED.APPLIED === false) ? 'confirmed' : 'ranked');
    var KEY = REFLECTIVEKEY({ CLASSES: MEASURED.CONTEXT || {}, FEASIBLE: (MEASURED.OPTIONS || []).filter(function (E) { return E.FEASIBLE === true; }), WINNER: WINNER });
    var VERDICT = judge(MEASURED, WINNER, KEY);
    if (VERDICT !== null) {
      if (VERDICT === 'GUARDHELD' && SETTLE.generations < GENERATIONS) {
        SETTLE.generations = SETTLE.generations + 1;
        LATCH = {};
        SEEN = [];
        ROUNDS = 0;
        PREVIOUS = null;
        PREVIOUSNAME = null;
        return step();
      }
      return Promise.resolve(stop(VERDICT));
    }
    SEEN.push(KEY);
    PREVIOUS = MEASURED.SIGNATURE;
    PREVIOUSNAME = WINNER.NAME;
    if (APPLIEDNAME !== WINNER.NAME) {
      return apply(WINNER.NAME, false).then(function (APPLIED) {
        if (APPLIED.ERROR !== undefined) return stop('ERROR');
        APPLIEDNAME = WINNER.NAME;
        return step();
      });
    }
    return REFLECTIVESEND(OBJECT, 'MEASURE', { RESERVE: true }).then(function (CONFIRMED) {
      if (CONFIRMED.ERROR !== undefined) return stop('ERROR');
      return advance(CONFIRMED);
    });
  }

  function step() {
    if (OBJECT.phase === 'gone') return Promise.resolve(stop('GONE'));
    if (expired()) return Promise.resolve(stop('EXHAUSTED:deadline'));
    return REFLECTIVESEND(OBJECT, 'MEASURE', { RESERVE: true }).then(function (MEASURED) {
      if (MEASURED.ERROR !== undefined) return stop('ERROR');
      var WINNER = REFLECTIVEWINNER(MEASURED);
      if (MEASURED.AVAILABLE !== undefined) AVAILABLE = MEASURED.AVAILABLE;
      REFLECTIVELATCH(OBJECT, MEASURED, LATCH);
      if (!WINNER) {
        ROUNDS = ROUNDS + 1;
        SETTLE.rounds = ROUNDS;
        record('stack', 0, 0, 'INFEASIBLE');
        return apply('stack', true).then(function () { return stop('INFEASIBLE'); });
      }
      if (PINNEDNAME === null && REFLECTIVEPINNED(MEASURED)) PINNEDNAME = WINNER.NAME;
      APPLIEDNAME = WINNER.NAME;
      return apply(WINNER.NAME, false).then(function (APPLIED) {
        if (APPLIED.ERROR !== undefined) return stop('ERROR');
        return advance(APPLIED);
      });
    });
  }

  return step();
}

function REFLECTIVEDESCRIBE(OBJECT) {
  var LAYOUT = OBJECT.layout || null;
  var CONTENT = OBJECT.content || null;
  var CONTEXT = OBJECT.context || null;
  var SETTLE = OBJECT.settle || null;
  return {
    id: OBJECT.id,
    kind: OBJECT.kind,
    objectrevision: REFLECTIVEREVISION,
    revision: OBJECT.revision,
    phase: OBJECT.phase,
    parts: OBJECT.parts ? {
      host: OBJECT.parts.host,
      panel: OBJECT.parts.panel,
      children: Array.isArray(OBJECT.parts.children) ? OBJECT.parts.children.slice() : []
    } : null,
    layout: LAYOUT,
    options: Array.isArray(OBJECT.options) ? OBJECT.options.slice() : [],
    content: CONTENT,
    context: CONTEXT,
    settle: SETTLE,
    latch: OBJECT.latch || {},
    lastresult: OBJECT.lastresult || null,
    heuristicrevision: (LAYOUT && LAYOUT.heuristicrevision) ? LAYOUT.heuristicrevision : null
  };
}

function REFLECTIVEOBJECT(KIND, ID, SEND, SEED) {
  var OBJECT = {
    id: String(ID),
    kind: KIND,
    parts: { host: null, panel: null, children: [] },
    layout: null,
    options: [],
    content: null,
    context: null,
    settle: null,
    latch: {},
    phase: 'idle',
    revision: 0,
    lastresult: null,
    send: SEND
  };
  if (SEED && typeof SEED === 'object') {
    Object.keys(SEED).forEach(function (KEY) { OBJECT[KEY] = SEED[KEY]; });
  }
  if (REFLECTIVEHAS(KIND, 'insert')) {
    OBJECT.insert = function (ENTRY, OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var BODY = { ENTRY: (ENTRY && typeof ENTRY === 'object' && ENTRY.id) ? ENTRY.id : ENTRY };
      if (KIND === 'pane' || (OPTIONS && OPTIONS.replace === true)) BODY.REPLACE = true;
      if (OPTIONS && OPTIONS.position !== undefined) BODY.POSITION = OPTIONS.position;
      if (OPTIONS && OPTIONS.sibling !== undefined) BODY.SIBLINGID = OPTIONS.sibling;
      if (OPTIONS && OPTIONS.span !== undefined) BODY.SPAN = OPTIONS.span;
      return REFLECTIVESEND(OBJECT, 'INSERT', BODY);
    };
  }
  if (REFLECTIVEHAS(KIND, 'remove')) {
    OBJECT.remove = function (TARGET) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var WANTED = (TARGET && typeof TARGET === 'object' && TARGET.id) ? TARGET.id : TARGET;
      return REFLECTIVESEND(OBJECT, 'REMOVE', { TARGET: (WANTED === undefined ? OBJECT.id : WANTED) });
    };
  }
  if (REFLECTIVEHAS(KIND, 'removeByTag')) {
    OBJECT.removeByTag = function (TAG, OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      return REFLECTIVESEND(OBJECT, 'REMOVETAG', {
        TAG: String(TAG),
        FORCE: (OPTIONS && OPTIONS.force === true)
      });
    };
  }
  if (REFLECTIVEHAS(KIND, 'relayout')) {
    OBJECT.relayout = function (OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var OPT = (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {};
      return REFLECTIVECONVERGE(OBJECT, OPT);
    };
  }
  if (REFLECTIVEHAS(KIND, 'setLayout')) {
    OBJECT.setLayout = function (NAME, OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var BODY = { NAME: String(NAME) };
      if (OPTIONS && OPTIONS.force === true) BODY.FORCE = true;
      return REFLECTIVESEND(OBJECT, 'LAYOUT', BODY);
    };
  }
  if (REFLECTIVEHAS(KIND, 'setOptions')) {
    OBJECT.setOptions = function (PATCH) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      var BODY = {};
      if (PATCH && typeof PATCH === 'object') {
        Object.keys(PATCH).forEach(function (KEY) { BODY[KEY] = PATCH[KEY]; });
      }
      return REFLECTIVESEND(OBJECT, 'OPTIONS', BODY);
    };
  }
  if (REFLECTIVEHAS(KIND, 'getOptions')) {
    OBJECT.getOptions = function (FLAGS) {
      if (FLAGS && FLAGS.refresh === true) {
        return REFLECTIVESEND(OBJECT, 'MEASURE', { RESERVE: true }).then(function (MEASURED) {
          if (MEASURED.ERROR !== undefined) return [];
          if (Array.isArray(MEASURED.OPTIONS)) OBJECT.options = MEASURED.OPTIONS;
          return OBJECT.options;
        });
      }
      return OBJECT.options;
    };
  }
  if (REFLECTIVEHAS(KIND, 'reflect')) {
    OBJECT.reflect = function (FLAGS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      return REFLECTIVESEND(OBJECT, 'MEASURE', { RESERVE: (FLAGS && FLAGS.reserve === false) ? false : true }).then(function (REPLY) {
        if (OBJECT.layout && REPLY && REPLY.AVAILABLE !== undefined) OBJECT.layout.available = REPLY.AVAILABLE;
        return REPLY;
      });
    };
  }
  if (REFLECTIVEHAS(KIND, 'settle')) {
    OBJECT.settle = null;
    OBJECT.settleNow = function (OPTIONS) { return REFLECTIVECONVERGE(OBJECT, OPTIONS); };
  }
  if (REFLECTIVEHAS(KIND, 'open')) {
    OBJECT.open = function (OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      return REFLECTIVESEND(OBJECT, 'OPEN', (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {});
    };
    OBJECT.close = function (OPTIONS) {
      if (OBJECT.phase === 'gone') return Promise.resolve({ phase: 'gone', sent: false });
      return REFLECTIVESEND(OBJECT, 'CLOSE', (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {});
    };
  }
  if (REFLECTIVEHAS(KIND, 'describe')) {
    OBJECT.describe = function () { return REFLECTIVEDESCRIBE(OBJECT); };
  }
  return OBJECT;
}
