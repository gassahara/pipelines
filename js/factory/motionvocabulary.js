var MOTIONKINDS = Object.freeze({
  ROLL: 'roll',
  SPIN: 'spin',
  TRANSLATE: 'translate',
  DASH: 'dash',
  PULSE: 'pulse',
  FADE: 'fade',
  COLOUR: 'colour',
  FRAMES: 'frames'
});

var MOTIONCMDS = Object.freeze({
  ROTATE: 'ROTATE',
  TRANSLATE: 'TRANSLATE',
  OPACITY: 'OPACITY',
  DASH: 'DASH',
  FILL: 'FILL',
  FRAMES: 'FRAMES'
});

var MOTIONCLOCKS = Object.freeze({
  ELAPSED: 'elapsed',
  TIME: 'time',
  DATE: 'date'
});

var MOTIONEASINGS = Object.freeze({
  LINEAR: 'linear',
  EASEOUT: 'ease-out',
  EASEINOUT: 'ease-in-out'
});

var MOTIONDEFAULTS = Object.freeze({
  DURATION: 1600,
  CADENCE: 16,
  DISTANCE: 96,
  OPACITY: '0.55',
  EASING: 'ease-out',
  LOOP: true,
  DWELL: 240
});

var MOTIONDESUGARED = Object.freeze({
  spin: true,
  roll: true,
  translate: true,
  dash: true,
  fade: true
});

var MOTIONNATIVE = Object.freeze({
  pulse: true,
  colour: true,
  frames: true
});

var MOTIONCOMMANDSPEC = Object.freeze({
  ROTATE: Object.freeze({ fields: Object.freeze(['degrees']), interpolable: true, accumulable: true, attribute: 'transform' }),
  TRANSLATE: Object.freeze({ fields: Object.freeze(['x', 'y']), interpolable: true, accumulable: true, attribute: 'transform' }),
  OPACITY: Object.freeze({ fields: Object.freeze(['value']), interpolable: true, accumulable: true, attribute: 'opacity' }),
  DASH: Object.freeze({ fields: Object.freeze(['offset']), interpolable: true, accumulable: true, attribute: 'stroke-dashoffset' }),
  FILL: Object.freeze({ fields: Object.freeze(['value']), interpolable: false, accumulable: false, attribute: 'fill' }),
  FRAMES: Object.freeze({ fields: Object.freeze(['svgs']), interpolable: false, accumulable: true, attribute: 'children' })
});

var MOTIONDAYMILLIS = 86400000;

var MOTIONKINDVALUES = Object.freeze((function () {
  var OUT = {};
  Object.keys(MOTIONKINDS).forEach(function (K) { OUT[MOTIONKINDS[K]] = MOTIONKINDS[K]; });
  return OUT;
})());

var MOTIONCMDVALUES = Object.freeze((function () {
  var OUT = {};
  Object.keys(MOTIONCMDS).forEach(function (K) { OUT[MOTIONCMDS[K]] = MOTIONCMDS[K]; });
  return OUT;
})());

var MOTIONCLOCKVALUES = Object.freeze((function () {
  var OUT = {};
  Object.keys(MOTIONCLOCKS).forEach(function (K) { OUT[MOTIONCLOCKS[K]] = MOTIONCLOCKS[K]; });
  return OUT;
})());

var MOTIONEASINGVALUES = Object.freeze((function () {
  var OUT = {};
  Object.keys(MOTIONEASINGS).forEach(function (K) { OUT[MOTIONEASINGS[K]] = MOTIONEASINGS[K]; });
  return OUT;
})());

var MOTIONUNITVALUES = Object.freeze((function () {
  var OUT = {};
  ['', 'px', 'em', 'rem', '%', 's', 'ms', 'deg', 'rad'].forEach(function (U) { OUT[U] = U; });
  return OUT;
})());

var MOTIONTYPES = Object.freeze({
  KINDS: MOTIONKINDS,
  KINDVALUES: MOTIONKINDVALUES,
  CMDS: MOTIONCMDS,
  CMDVALUES: MOTIONCMDVALUES,
  CLOCKS: MOTIONCLOCKS,
  CLOCKVALUES: MOTIONCLOCKVALUES,
  EASINGS: MOTIONEASINGS,
  EASINGVALUES: MOTIONEASINGVALUES,
  UNITS: Object.freeze(['', 'px', 'em', 'rem', '%', 's', 'ms', 'deg', 'rad']),
  UNITVALUES: MOTIONUNITVALUES,
  FIELDS: Object.freeze(['kind', 'command', 'clock', 'easing', 'duration', 'cadence', 'distance', 'dwell', 'opacity'])
});

var MOTIONEASERFUNCTIONS = Object.freeze((function () {
  var OUT = {};
  OUT[MOTIONEASINGS.LINEAR] = function (PHASE) { return PHASE; };
  OUT[MOTIONEASINGS.EASEOUT] = function (PHASE) { return 1 - Math.pow(1 - PHASE, 3); };
  OUT[MOTIONEASINGS.EASEINOUT] = function (PHASE) {
    if (PHASE < 0.5) return 4 * PHASE * PHASE * PHASE;
    return 1 - Math.pow(-2 * PHASE + 2, 3) / 2;
  };
  return OUT;
})());

(function MOTIONCOMMANDSPECFIELDSCHECK() {
  var ALLOWED = ['degrees', 'x', 'y', 'value', 'offset', 'svgs'];
  Object.keys(MOTIONCOMMANDSPEC).forEach(function (CMD) {
    var SPEC = MOTIONCOMMANDSPEC[CMD];
    if (!SPEC || !Array.isArray(SPEC.fields)) throw new Error('[motion] command spec ' + CMD + ' has no fields list');
    SPEC.fields.forEach(function (F) {
      if (ALLOWED.indexOf(F) === -1) throw new Error('[motion] command spec ' + CMD + ' declares unknown field ' + F);
    });
  });
})();

function MOTIONPARSEFAIL(reason, path, expected, received) {
  return { ok: false, value: null, error: { reason: reason, path: path, expected: expected, received: received } };
}

function PARSEMOTIONNUMBER(SOURCE) {
  if (typeof SOURCE === 'number') {
    if (!isFinite(SOURCE)) return MOTIONPARSEFAIL('KIND', 'value', 'finite number', String(SOURCE));
    return { ok: true, value: { value: SOURCE, unit: '' }, error: null };
  }
  if (typeof SOURCE !== 'string' || SOURCE.length === 0) {
    return MOTIONPARSEFAIL('KIND', 'value', 'number or number+unit string', SOURCE === null ? 'null' : typeof SOURCE);
  }
  var INDEX = 0;
  var SIGN = 1;
  var DIGITS = 0;
  var DOTS = 0;
  var TEXT = '';
  if (SOURCE.charAt(0) === '-' || SOURCE.charAt(0) === '+') {
    if (SOURCE.charAt(0) === '-') SIGN = -1;
    INDEX = 1;
  }
  while (INDEX < SOURCE.length) {
    var CH = SOURCE.charAt(INDEX);
    if (CH >= '0' && CH <= '9') {
      TEXT = TEXT + CH;
      DIGITS = DIGITS + 1;
      INDEX = INDEX + 1;
    } else if (CH === '.' && DOTS === 0) {
      TEXT = TEXT + CH;
      DOTS = 1;
      INDEX = INDEX + 1;
    } else {
      break;
    }
  }
  if (DIGITS === 0) return MOTIONPARSEFAIL('KIND', 'value', 'number', SOURCE);
  var PARSED = parseFloat(TEXT);
  if (isNaN(PARSED) === true) return MOTIONPARSEFAIL('KIND', 'value', 'number', SOURCE);
  return { ok: true, value: { value: SIGN * PARSED, unit: SOURCE.slice(INDEX) }, error: null };
}

function PARSEMOTIONVALUE(SOURCE) {
  if (typeof SOURCE === 'string' || typeof SOURCE === 'number') {
    var NUMBER = PARSEMOTIONNUMBER(SOURCE);
    if (NUMBER.ok !== true) return NUMBER;
    if (Object.prototype.hasOwnProperty.call(MOTIONUNITVALUES, NUMBER.value.unit) !== true) {
      return MOTIONPARSEFAIL('ENUM', 'unit', MOTIONTYPES.UNITS, NUMBER.value.unit);
    }
    return NUMBER;
  }
  if (!SOURCE || typeof SOURCE !== 'object' || Array.isArray(SOURCE)) {
    return MOTIONPARSEFAIL('KIND', 'value', 'motion value object', SOURCE === null ? 'null' : (Array.isArray(SOURCE) ? 'array' : typeof SOURCE));
  }
  var KEYS = Object.keys(SOURCE);
  var I;
  for (I = 0; I < KEYS.length; I += 1) {
    if (MOTIONTYPES.FIELDS.indexOf(KEYS[I]) === -1) {
      return MOTIONPARSEFAIL('UNDECLARED', KEYS[I], MOTIONTYPES.FIELDS, typeof SOURCE[KEYS[I]]);
    }
  }
  var OUT = {};
  if (SOURCE.kind !== undefined) {
    if (typeof SOURCE.kind !== 'string' || Object.prototype.hasOwnProperty.call(MOTIONKINDVALUES, SOURCE.kind) !== true) {
      return MOTIONPARSEFAIL('ENUM', 'kind', MOTIONTYPES.KINDS, String(SOURCE.kind));
    }
    OUT.kind = MOTIONKINDVALUES[SOURCE.kind];
  }
  if (SOURCE.command !== undefined) {
    if (typeof SOURCE.command !== 'string' || Object.prototype.hasOwnProperty.call(MOTIONCMDVALUES, SOURCE.command) !== true) {
      return MOTIONPARSEFAIL('ENUM', 'command', MOTIONTYPES.CMDS, String(SOURCE.command));
    }
    OUT.command = MOTIONCMDVALUES[SOURCE.command];
  }
  if (SOURCE.clock !== undefined) {
    if (typeof SOURCE.clock !== 'string' || Object.prototype.hasOwnProperty.call(MOTIONCLOCKVALUES, SOURCE.clock) !== true) {
      return MOTIONPARSEFAIL('ENUM', 'clock', MOTIONTYPES.CLOCKS, String(SOURCE.clock));
    }
    OUT.clock = MOTIONCLOCKVALUES[SOURCE.clock];
  }
  if (SOURCE.easing !== undefined) {
    if (typeof SOURCE.easing !== 'string' || Object.prototype.hasOwnProperty.call(MOTIONEASINGVALUES, SOURCE.easing) !== true) {
      return MOTIONPARSEFAIL('ENUM', 'easing', MOTIONTYPES.EASINGS, String(SOURCE.easing));
    }
    OUT.easing = MOTIONEASINGVALUES[SOURCE.easing];
  }
  var NUMFIELDS = ['duration', 'cadence', 'distance', 'dwell'];
  for (I = 0; I < NUMFIELDS.length; I += 1) {
    var FIELD = NUMFIELDS[I];
    if (SOURCE[FIELD] === undefined) continue;
    var NUM = PARSEMOTIONNUMBER(SOURCE[FIELD]);
    if (NUM.ok !== true) return MOTIONPARSEFAIL(NUM.error.reason, FIELD, 'non-negative number or number+unit', String(SOURCE[FIELD]));
    if (Object.prototype.hasOwnProperty.call(MOTIONUNITVALUES, NUM.value.unit) !== true) {
      return MOTIONPARSEFAIL('ENUM', FIELD, MOTIONTYPES.UNITS, String(NUM.value.unit));
    }
    if (NUM.value.value < 0) return MOTIONPARSEFAIL('RANGE', FIELD, '>= 0', String(NUM.value.value));
    OUT[FIELD] = (typeof SOURCE[FIELD] === 'number') ? NUM.value.value : NUM.value;
  }
  if (SOURCE.opacity !== undefined) {
    var OPACITY = PARSEMOTIONNUMBER(SOURCE.opacity);
    if (OPACITY.ok !== true) return MOTIONPARSEFAIL(OPACITY.error.reason, 'opacity', 'number in [0,1]', String(SOURCE.opacity));
    if (OPACITY.value.unit !== '') return MOTIONPARSEFAIL('ENUM', 'opacity', '', String(OPACITY.value.unit));
    if (OPACITY.value.value < 0 || OPACITY.value.value > 1) return MOTIONPARSEFAIL('RANGE', 'opacity', '0..1', String(OPACITY.value.value));
    OUT.opacity = OPACITY.value.value;
  }
  return { ok: true, value: OUT, error: null };
}

function MOTIONKIND(NAME) {
  if (typeof NAME !== 'string') return null;
  return Object.prototype.hasOwnProperty.call(MOTIONKINDVALUES, NAME) ? MOTIONKINDVALUES[NAME] : null;
}

function MOTIONCOMMAND(NAME) {
  if (typeof NAME !== 'string') return null;
  return Object.prototype.hasOwnProperty.call(MOTIONCOMMANDSPEC, NAME) ? NAME : null;
}

function MOTIONROUTABLE(NAME) {
  var CMD = MOTIONCOMMAND(NAME);
  return CMD === null ? false : MOTIONCOMMANDSPEC[CMD].interpolable;
}

function MOTIONACCUMULABLE(NAME) {
  var CMD = MOTIONCOMMAND(NAME);
  return CMD === null ? false : MOTIONCOMMANDSPEC[CMD].accumulable;
}

function MOTIONMOD(VALUE, BASE) {
  if (typeof VALUE !== 'number' || typeof BASE !== 'number' || BASE === 0) return 0;
  var REST = VALUE % BASE;
  return REST < 0 ? REST + BASE : REST;
}

function MOTIONCLAMP(VALUE, LOW, HIGH) {
  if (VALUE < LOW) return LOW;
  if (VALUE > HIGH) return HIGH;
  return VALUE;
}

function MOTIONNUMBER(VALUE) {
  var PARSED = PARSEMOTIONNUMBER(VALUE);
  if (PARSED.ok !== true) return null;
  return { VALUE: PARSED.value.value, UNIT: PARSED.value.unit };
}

function MOTIONFORMAT(VALUE, UNIT) {
  var ROUNDED = Math.round(VALUE * 1000) / 1000;
  var TEXT = String(ROUNDED);
  if (typeof UNIT !== 'string' || UNIT.length === 0) return ROUNDED;
  return TEXT + UNIT;
}

function ANIMATIONEASE(NAME, K) {
  var PHASE = MOTIONCLAMP(typeof K === 'number' ? K : 0, 0, 1);
  if (Object.prototype.hasOwnProperty.call(MOTIONEASERFUNCTIONS, NAME) !== true) return null;
  return MOTIONEASERFUNCTIONS[NAME](PHASE);
}

function ANIMATIONLERP(FROM, TO, K) {
  var PHASE = MOTIONCLAMP(typeof K === 'number' ? K : 0, 0, 1);
  var LOW = MOTIONNUMBER(FROM);
  var HIGH = MOTIONNUMBER(TO);
  if (LOW === null || HIGH === null || LOW.UNIT !== HIGH.UNIT) {
    return PHASE >= 0.5 ? TO : FROM;
  }
  return MOTIONFORMAT(LOW.VALUE + (HIGH.VALUE - LOW.VALUE) * PHASE, HIGH.UNIT);
}

function ANIMATIONINTERPOLATE(FROM, TO, K) {
  var OUT = {};
  var SOURCE = (FROM && typeof FROM === 'object') ? FROM : {};
  var TARGET = (TO && typeof TO === 'object') ? TO : {};
  Object.keys(TARGET).forEach(function (KEY) {
    OUT[KEY] = Object.prototype.hasOwnProperty.call(SOURCE, KEY)
      ? ANIMATIONLERP(SOURCE[KEY], TARGET[KEY], K)
      : TARGET[KEY];
  });
  return OUT;
}

function ANIMATIONPHASE(ELAPSED, DURATION, LOOP) {
  if (typeof ELAPSED !== 'number' || isFinite(ELAPSED) === false) return 0;
  if (typeof DURATION !== 'number' || DURATION <= 0) return 1;
  var RAW = ELAPSED / DURATION;
  if (LOOP === true) return MOTIONMOD(RAW, 1);
  return MOTIONCLAMP(RAW, 0, 1);
}

function MOTIONSTEP(BASE, DELTA, ELAPSED, EVERY) {
  if (typeof EVERY !== 'number' || EVERY <= 0) return BASE;
  var STEPS = Math.floor(ELAPSED / EVERY);
  return BASE + DELTA * STEPS;
}

function MOTIONFRAMEINDEX(OFFSET, ELAPSED, EVERY, COUNT, LOOP) {
  if (typeof COUNT !== 'number' || COUNT < 1) return 0;
  var START = (typeof OFFSET === 'number' && OFFSET >= 0) ? Math.floor(OFFSET) % COUNT : 0;
  if (typeof ELAPSED !== 'number' || ELAPSED <= 0) return START;
  if (typeof EVERY !== 'number' || EVERY <= 0) return START;
  var STEPS = Math.floor(ELAPSED / EVERY);
  var INDEX = START + STEPS;
  if (LOOP === true) return MOTIONMOD(INDEX, COUNT);
  return MOTIONCLAMP(INDEX, 0, COUNT - 1);
}

function MOTIONCLOCKREAD(CLOCK, NOW, STARTEDAT) {
  if (typeof NOW !== 'number' || isFinite(NOW) === false) return 0;
  if (CLOCK === MOTIONCLOCKS.TIME) return MOTIONMOD(NOW, MOTIONDAYMILLIS);
  if (CLOCK === MOTIONCLOCKS.DATE) return NOW;
  var START = (typeof STARTEDAT === 'number') ? STARTEDAT : NOW;
  return NOW - START;
}

function ASTROUTE(CMD, EASING) {
  var NAME = (typeof EASING === 'string' && EASING.length > 0) ? EASING : MOTIONEASINGS.LINEAR;
  return Object.freeze({ cmd: CMD, easing: NAME });
}

function ASTCMD(CMD, TARGET, FIELDS, EVERY) {
  var NORMAL = {};
  var SOURCE = (FIELDS && typeof FIELDS === 'object') ? FIELDS : {};
  Object.keys(SOURCE).forEach(function (KEY) { NORMAL[KEY] = SOURCE[KEY]; });
  return Object.freeze({
    cmd: CMD,
    target: TARGET,
    fields: Object.freeze(NORMAL),
    every: (typeof EVERY === 'number' && EVERY > 0) ? EVERY : null
  });
}

function ASTSTATE(AT, POSE, ROUTES) {
  return Object.freeze({
    at: AT,
    pose: Object.freeze(Array.isArray(POSE) ? POSE.slice() : []),
    routes: Object.freeze(Array.isArray(ROUTES) ? ROUTES.slice() : [])
  });
}

function ASTSTART(AT, AFTER, WHEN, ONCE) {
  return Object.freeze({
    at: (typeof AT === 'number') ? AT : null,
    after: (typeof AFTER === 'number') ? AFTER : null,
    when: (WHEN && typeof WHEN === 'object') ? WHEN : null,
    once: ONCE === true
  });
}

function ASTTIMELINE(CLOCK, DURATION, LOOP, START, STATES) {
  var NAME = (typeof CLOCK === 'string' && CLOCK.length > 0) ? CLOCK : MOTIONCLOCKS.ELAPSED;
  return Object.freeze({
    clock: NAME,
    duration: (typeof DURATION === 'number' && DURATION > 0) ? DURATION : MOTIONDEFAULTS.DURATION,
    loop: LOOP !== false,
    start: START || null,
    states: Object.freeze(Array.isArray(STATES) ? STATES.slice() : []),
    source: 'motion'
  });
}

function MOTIONDESUGAR(KINDNAME, PROPS) {
  var NAME = MOTIONKIND(KINDNAME);
  if (NAME === null) return null;
  if (MOTIONNATIVE[NAME] === true) return null;
  var SOURCE = (PROPS && typeof PROPS === 'object') ? PROPS : {};
  var DURATION = (typeof SOURCE.duration === 'number' && SOURCE.duration > 0)
    ? SOURCE.duration : MOTIONDEFAULTS.DURATION;
  var LOOP = SOURCE.loop !== false;
  var ORIGIN = (typeof SOURCE.origin === 'string' && SOURCE.origin.length > 0) ? SOURCE.origin : '50 50';
  var DISTANCE = (typeof SOURCE.distance === 'number') ? SOURCE.distance : MOTIONDEFAULTS.DISTANCE;
  var RADIUS = (typeof SOURCE.radius === 'number' && SOURCE.radius > 0) ? SOURCE.radius : null;
  var FIRST = [];
  var LAST = [];
  if (NAME === MOTIONKINDS.SPIN) {
    FIRST.push(ASTCMD(MOTIONCMDS.ROTATE, ORIGIN, { degrees: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.ROTATE, ORIGIN, { degrees: 360 }, null));
  }
  if (NAME === MOTIONKINDS.TRANSLATE) {
    FIRST.push(ASTCMD(MOTIONCMDS.TRANSLATE, ORIGIN, { x: 0, y: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.TRANSLATE, ORIGIN, { x: DISTANCE, y: 0 }, null));
  }
  if (NAME === MOTIONKINDS.ROLL) {
    var CIRCUMFERENCE = (RADIUS === null) ? 0 : 2 * Math.PI * RADIUS;
    var DEGREES = CIRCUMFERENCE > 0 ? 360 * DISTANCE / CIRCUMFERENCE : 360;
    FIRST.push(ASTCMD(MOTIONCMDS.TRANSLATE, ORIGIN, { x: 0, y: 0 }, null));
    FIRST.push(ASTCMD(MOTIONCMDS.ROTATE, ORIGIN, { degrees: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.TRANSLATE, ORIGIN, { x: DISTANCE, y: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.ROTATE, ORIGIN, { degrees: DEGREES }, null));
  }
  if (NAME === MOTIONKINDS.DASH) {
    var LENGTH = (RADIUS === null) ? 0 : 2 * Math.PI * RADIUS;
    FIRST.push(ASTCMD(MOTIONCMDS.DASH, ORIGIN, { offset: 0 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.DASH, ORIGIN, { offset: -LENGTH }, null));
  }
  if (NAME === MOTIONKINDS.FADE) {
    FIRST.push(ASTCMD(MOTIONCMDS.OPACITY, ORIGIN, { value: 1 }, null));
    LAST.push(ASTCMD(MOTIONCMDS.OPACITY, ORIGIN, { value: 0 }, null));
  }
  var ROUTES = [];
  var ROUTABLE = Object.keys(MOTIONCMDS).filter(function (KEY) { return MOTIONROUTABLE(MOTIONCMDS[KEY]); });
  ROUTABLE.forEach(function (KEY) {
    var PRESENT = false;
    LAST.forEach(function (CMD) { if (CMD.cmd === MOTIONCMDS[KEY]) PRESENT = true; });
    if (PRESENT === true) ROUTES.push(ASTROUTE(MOTIONCMDS[KEY], MOTIONEASINGS.LINEAR));
  });
  var STATES = [
    ASTSTATE(0, FIRST, ROUTES),
    ASTSTATE(DURATION, LAST, [])
  ];
  var LOOPED = (NAME === MOTIONKINDS.FADE) ? false : LOOP;
  return ASTTIMELINE(MOTIONCLOCKS.ELAPSED, DURATION, LOOPED, null, STATES);
}
