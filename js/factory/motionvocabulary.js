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

function MOTIONKIND(NAME) {
  if (typeof NAME !== 'string') return null;
  var KEYS = Object.keys(MOTIONKINDS);
  var FOUND = null;
  KEYS.forEach(function (KEY) {
    if (MOTIONKINDS[KEY] === NAME) FOUND = MOTIONKINDS[KEY];
  });
  return FOUND;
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
  if (typeof VALUE === 'number') {
    return isFinite(VALUE) ? { VALUE: VALUE, UNIT: '' } : null;
  }
  if (typeof VALUE !== 'string' || VALUE.length === 0) return null;
  var INDEX = 0;
  var SIGN = 1;
  var DIGITS = 0;
  var DOTS = 0;
  var TEXT = '';
  if (VALUE.charAt(0) === '-' || VALUE.charAt(0) === '+') {
    if (VALUE.charAt(0) === '-') SIGN = -1;
    INDEX = 1;
  }
  while (INDEX < VALUE.length) {
    var CH = VALUE.charAt(INDEX);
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
  if (DIGITS === 0) return null;
  var PARSED = parseFloat(TEXT);
  if (isNaN(PARSED) === true) return null;
  return { VALUE: SIGN * PARSED, UNIT: VALUE.slice(INDEX) };
}

function MOTIONFORMAT(VALUE, UNIT) {
  var ROUNDED = Math.round(VALUE * 1000) / 1000;
  var TEXT = String(ROUNDED);
  if (typeof UNIT !== 'string' || UNIT.length === 0) return ROUNDED;
  return TEXT + UNIT;
}

function ANIMATIONEASE(NAME, K) {
  var PHASE = MOTIONCLAMP(typeof K === 'number' ? K : 0, 0, 1);
  if (NAME === MOTIONEASINGS.LINEAR) return PHASE;
  if (NAME === MOTIONEASINGS.EASEOUT) return 1 - Math.pow(1 - PHASE, 3);
  if (NAME === MOTIONEASINGS.EASEINOUT) {
    if (PHASE < 0.5) return 4 * PHASE * PHASE * PHASE;
    return 1 - Math.pow(-2 * PHASE + 2, 3) / 2;
  }
  return null;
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
