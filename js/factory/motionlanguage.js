function MOTIONFAIL(PATH, DETAIL) {
  return { OK: false, PATH: PATH, DETAIL: DETAIL };
}

function MOTIONPASS(VALUE) {
  return { OK: true, VALUE: VALUE };
}

function MOTIONISDIGIT(CH) {
  return CH >= '0' && CH <= '9';
}

function MOTIONSCAN(TEXT, AT, MIN, MAX) {
  var INDEX = AT;
  var COUNT = 0;
  var VALUE = 0;
  while (INDEX < TEXT.length && MOTIONISDIGIT(TEXT.charAt(INDEX)) === true) {
    VALUE = VALUE * 10 + (TEXT.charCodeAt(INDEX) - 48);
    COUNT = COUNT + 1;
    INDEX = INDEX + 1;
  }
  if (COUNT < MIN || COUNT > MAX) return { OK: false, VALUE: 0, NEXT: AT };
  return { OK: true, VALUE: VALUE, NEXT: INDEX };
}

function MOTIONREADHMSAT(TEXT, AT) {
  var INDEX = AT;
  var TOTAL = 0;
  var HOURS = MOTIONSCAN(TEXT, INDEX, 1, 2);
  if (HOURS.OK === false || HOURS.VALUE > 23) return { OK: false, MS: 0, NEXT: AT };
  TOTAL = HOURS.VALUE * 3600000;
  INDEX = HOURS.NEXT;
  if (TEXT.charAt(INDEX) !== ':') return { OK: false, MS: 0, NEXT: AT };
  INDEX = INDEX + 1;
  var MINUTES = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (MINUTES.OK === false || MINUTES.VALUE > 59) return { OK: false, MS: 0, NEXT: AT };
  TOTAL = TOTAL + MINUTES.VALUE * 60000;
  INDEX = MINUTES.NEXT;
  if (TEXT.charAt(INDEX) === ':') {
    INDEX = INDEX + 1;
    var SECONDS = MOTIONSCAN(TEXT, INDEX, 2, 2);
    if (SECONDS.OK === false || SECONDS.VALUE > 59) return { OK: false, MS: 0, NEXT: AT };
    TOTAL = TOTAL + SECONDS.VALUE * 1000;
    INDEX = SECONDS.NEXT;
    if (TEXT.charAt(INDEX) === '.') {
      INDEX = INDEX + 1;
      var MILLIS = MOTIONSCAN(TEXT, INDEX, 1, 3);
      if (MILLIS.OK === false) return { OK: false, MS: 0, NEXT: AT };
      var DIGITS = MILLIS.NEXT - INDEX;
      var SCALE = DIGITS === 1 ? 100 : (DIGITS === 2 ? 10 : 1);
      TOTAL = TOTAL + MILLIS.VALUE * SCALE;
      INDEX = MILLIS.NEXT;
    }
  }
  return { OK: true, MS: TOTAL, NEXT: INDEX };
}

function MOTIONREADHMS(TEXT) {
  if (typeof TEXT !== 'string') return { OK: false, MS: 0, NEXT: 0 };
  var READ = MOTIONREADHMSAT(TEXT, 0);
  if (READ.OK === false || READ.NEXT !== TEXT.length) return { OK: false, MS: 0, NEXT: 0 };
  return READ;
}

function MOTIONREADOFFSET(TEXT, AT) {
  var INDEX = AT;
  var SIGN = 1;
  if (TEXT.charAt(INDEX) === 'Z') return { OK: true, MINUTES: 0, NEXT: INDEX + 1 };
  if (TEXT.charAt(INDEX) === '+') {
    SIGN = 1;
    INDEX = INDEX + 1;
  } else if (TEXT.charAt(INDEX) === '-') {
    SIGN = -1;
    INDEX = INDEX + 1;
  } else {
    return { OK: false, MINUTES: 0, NEXT: AT };
  }
  var HOURS = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (HOURS.OK === false || HOURS.VALUE > 23) return { OK: false, MINUTES: 0, NEXT: AT };
  INDEX = HOURS.NEXT;
  if (TEXT.charAt(INDEX) !== ':') return { OK: false, MINUTES: 0, NEXT: AT };
  INDEX = INDEX + 1;
  var MINUTES = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (MINUTES.OK === false || MINUTES.VALUE > 59) return { OK: false, MINUTES: 0, NEXT: AT };
  INDEX = MINUTES.NEXT;
  return { OK: true, MINUTES: SIGN * (HOURS.VALUE * 60 + MINUTES.VALUE), NEXT: INDEX };
}

function MOTIONREADISO(TEXT) {
  if (typeof TEXT !== 'string') return { OK: false, MS: 0 };
  var INDEX = 0;
  var YEARS = MOTIONSCAN(TEXT, INDEX, 4, 4);
  if (YEARS.OK === false || YEARS.VALUE < 1970) return { OK: false, MS: 0 };
  INDEX = YEARS.NEXT;
  if (TEXT.charAt(INDEX) !== '-') return { OK: false, MS: 0 };
  INDEX = INDEX + 1;
  var MONTHS = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (MONTHS.OK === false || MONTHS.VALUE < 1 || MONTHS.VALUE > 12) return { OK: false, MS: 0 };
  INDEX = MONTHS.NEXT;
  if (TEXT.charAt(INDEX) !== '-') return { OK: false, MS: 0 };
  INDEX = INDEX + 1;
  var DAYS = MOTIONSCAN(TEXT, INDEX, 2, 2);
  if (DAYS.OK === false || DAYS.VALUE < 1 || DAYS.VALUE > 31) return { OK: false, MS: 0 };
  INDEX = DAYS.NEXT;
  if (TEXT.charAt(INDEX) !== 'T') return { OK: false, MS: 0 };
  INDEX = INDEX + 1;
  var CLOCK = MOTIONREADHMSAT(TEXT, INDEX);
  if (CLOCK.OK === false) return { OK: false, MS: 0 };
  INDEX = CLOCK.NEXT;
  var OFFSET = MOTIONREADOFFSET(TEXT, INDEX);
  if (OFFSET.OK === false || OFFSET.NEXT !== TEXT.length) return { OK: false, MS: 0 };
  var HOURS = Math.floor(CLOCK.MS / 3600000);
  var MINUTES = Math.floor(CLOCK.MS / 60000) % 60;
  var SECONDS = Math.floor(CLOCK.MS / 1000) % 60;
  var MILLIS = CLOCK.MS % 1000;
  var BASE = Date.UTC(YEARS.VALUE, MONTHS.VALUE - 1, DAYS.VALUE, HOURS, MINUTES, SECONDS, MILLIS);
  return { OK: true, MS: BASE - OFFSET.MINUTES * 60000 };
}

function MOTIONREADSTAMP(CLOCK, VALUE) {
  if (CLOCK === MOTIONCLOCKS.TIME) {
    var HMS = MOTIONREADHMS(VALUE);
    if (HMS.OK === false) return MOTIONFAIL('stamp', 'motion.clock "time" requires stamps as \'HH:MM:SS\'');
    return MOTIONPASS({ MS: HMS.MS, FORM: 'hms' });
  }
  if (CLOCK === MOTIONCLOCKS.DATE) {
    if (VALUE === 'now') return MOTIONPASS({ MS: 0, FORM: 'now' });
    var ISO = MOTIONREADISO(VALUE);
    if (ISO.OK === false) return MOTIONFAIL('stamp', 'motion.clock "date" requires stamps as ISO date-time or \'now\'');
    return MOTIONPASS({ MS: ISO.MS, FORM: 'iso' });
  }
  if (typeof VALUE !== 'number' || isFinite(VALUE) === false || VALUE < 0) {
    return MOTIONFAIL('stamp', 'motion.states[<n>].at is not a valid <clock> stamp: <value>');
  }
  return MOTIONPASS({ MS: VALUE, FORM: 'ms' });
}

function MOTIONREADORIGIN(VALUE) {
  if (typeof VALUE !== 'string' || VALUE.length === 0) {
    return MOTIONFAIL('origin', 'motion command ROTATE requires origin as "x y" or an element id');
  }
  return MOTIONPASS(VALUE);
}

function MOTIONREADNUMERIC(FIELDS, NAME) {
  if (!FIELDS || typeof FIELDS !== 'object') return false;
  return typeof FIELDS[NAME] === 'number' && isFinite(FIELDS[NAME]) === true;
}

function MOTIONREADCMD(ENTRY, PATH) {
  if (!ENTRY || typeof ENTRY !== 'object') return MOTIONFAIL(PATH, 'motion commands must be objects');
  var NAME = MOTIONCOMMAND(ENTRY.command);
  if (NAME === null) return MOTIONFAIL(PATH, 'unknown motion command: ' + String(ENTRY.command));
  var TARGET = (typeof ENTRY.target === 'string' && ENTRY.target.length > 0) ? ENTRY.target : null;
  var EVERY = null;
  if (ENTRY.every !== undefined && ENTRY.every !== null) {
    if (MOTIONACCUMULABLE(NAME) === false) return MOTIONFAIL(PATH, 'motion command ' + NAME + ' cannot carry every');
    if (typeof ENTRY.every !== 'number' || isFinite(ENTRY.every) === false || ENTRY.every <= 0) {
      return MOTIONFAIL(PATH, 'motion command ' + NAME + ' every requires a numeric delta');
    }
    EVERY = ENTRY.every;
  }
  if (NAME === MOTIONCMDS.ROTATE) {
    if (MOTIONREADNUMERIC(ENTRY, 'degrees') === false) return MOTIONFAIL(PATH, 'motion command ROTATE requires degrees');
    var ORIGIN = MOTIONREADORIGIN(ENTRY.origin);
    if (ORIGIN.OK === false) return ORIGIN;
    return MOTIONPASS(ASTCMD(NAME, ORIGIN.VALUE, { degrees: ENTRY.degrees, origin: ORIGIN.VALUE }, EVERY));
  }
  if (NAME === MOTIONCMDS.TRANSLATE) {
    if (MOTIONREADNUMERIC(ENTRY, 'x') === false || MOTIONREADNUMERIC(ENTRY, 'y') === false) {
      return MOTIONFAIL(PATH, 'motion command TRANSLATE requires x and y');
    }
    return MOTIONPASS(ASTCMD(NAME, TARGET, { x: ENTRY.x, y: ENTRY.y }, EVERY));
  }
  if (NAME === MOTIONCMDS.OPACITY) {
    if (MOTIONREADNUMERIC(ENTRY, 'value') === false) return MOTIONFAIL(PATH, 'motion command OPACITY requires value');
    if (ENTRY.value < 0 || ENTRY.value > 1) return MOTIONFAIL(PATH, 'motion command OPACITY requires a value within 0-1');
    return MOTIONPASS(ASTCMD(NAME, TARGET, { value: ENTRY.value }, EVERY));
  }
  if (NAME === MOTIONCMDS.DASH) {
    if (MOTIONREADNUMERIC(ENTRY, 'offset') === false) return MOTIONFAIL(PATH, 'motion command DASH requires offset');
    var DASHFIELDS = { offset: ENTRY.offset };
    if (MOTIONREADNUMERIC(ENTRY, 'dash') === true) DASHFIELDS.dash = ENTRY.dash;
    if (MOTIONREADNUMERIC(ENTRY, 'gap') === true) DASHFIELDS.gap = ENTRY.gap;
    return MOTIONPASS(ASTCMD(NAME, TARGET, DASHFIELDS, EVERY));
  }
  if (NAME === MOTIONCMDS.FILL) {
    if (typeof ENTRY.value !== 'string' || ENTRY.value.length === 0) return MOTIONFAIL(PATH, 'motion command FILL requires value as a colour string');
    var CELL = (typeof ENTRY.cell === 'string' && ENTRY.cell.length > 0) ? ENTRY.cell : null;
    return MOTIONPASS(ASTCMD(NAME, CELL, { value: ENTRY.value }, null));
  }
  if (Array.isArray(ENTRY.svgs) === false || ENTRY.svgs.length < 2) {
    return MOTIONFAIL(PATH, 'motion command FRAMES requires svgs as an array of at least two strings');
  }
  var FRAMEINDEX = 0;
  var BROKEN = false;
  ENTRY.svgs.forEach(function (SVG) {
    if (typeof SVG !== 'string' || SVG.length === 0) BROKEN = true;
    FRAMEINDEX = FRAMEINDEX + 1;
  });
  if (BROKEN === true) return MOTIONFAIL(PATH, 'motion command FRAMES requires svgs as an array of at least two strings');
  if (ENTRY.offset !== undefined && ENTRY.offset !== null) {
    if (typeof ENTRY.offset !== 'number' || isFinite(ENTRY.offset) === false
      || ENTRY.offset < 0 || ENTRY.offset >= ENTRY.svgs.length) {
      return MOTIONFAIL(PATH, 'motion command FRAMES offset must be a non-negative integer below svgs.length');
    }
  }
  var LOOPED = ENTRY.loop !== false;
  return MOTIONPASS(ASTCMD(NAME, TARGET, { svgs: ENTRY.svgs, offset: FRAMEINDEX * 0, loop: LOOPED }, EVERY));
}

function MOTIONREADROUTE(ENTRY, PATH) {
  if (!ENTRY || typeof ENTRY !== 'object') return MOTIONFAIL(PATH, 'motion.states[<n>].interpolate requires objects');
  var NAME = MOTIONCOMMAND(ENTRY.command);
  if (NAME === null) return MOTIONFAIL(PATH, 'unknown motion command: ' + String(ENTRY.command));
  if (MOTIONROUTABLE(NAME) === false) return MOTIONFAIL(PATH, 'motion command ' + NAME + ' cannot be interpolated');
  var EASING = typeof ENTRY.easing === 'string' ? ENTRY.easing : MOTIONEASINGS.LINEAR;
  if (EASING !== MOTIONEASINGS.LINEAR && EASING !== MOTIONEASINGS.EASEOUT && EASING !== MOTIONEASINGS.EASEINOUT) {
    return MOTIONFAIL(PATH, 'unknown motion.easing: ' + String(ENTRY.easing));
  }
  return MOTIONPASS(ASTROUTE(NAME, EASING));
}

function MOTIONREADSTATE(ENTRY, PATH, CLOCK) {
  if (!ENTRY || typeof ENTRY !== 'object') return MOTIONFAIL(PATH, 'motion.states requires objects');
  var HASAT = ENTRY.at !== undefined && ENTRY.at !== null;
  var HASAFTER = ENTRY.after !== undefined && ENTRY.after !== null;
  if (HASAT === true && HASAFTER === true) return MOTIONFAIL(PATH, 'motion.states[<n>] declares both at and interval');
  if (HASAT === false && HASAFTER === false) return MOTIONFAIL(PATH, 'motion.states[<n>] declares neither at nor after');
  var STAMP = { MS: 0, FORM: 'ms' };
  if (HASAT === true) {
    var READ = MOTIONREADSTAMP(CLOCK, ENTRY.at);
    if (READ.OK === false) return READ;
    STAMP = READ.VALUE;
  }
  if (HASAFTER === true) {
    if (typeof ENTRY.after !== 'number' || isFinite(ENTRY.after) === false || ENTRY.after <= 0) {
      return MOTIONFAIL(PATH, 'motion.states[<n>].after must be a positive integer');
    }
  }
  if (Array.isArray(ENTRY.pose) === false) return MOTIONFAIL(PATH, 'motion.states[<n>].pose must be an array');
  var POSE = [];
  var INDEX = 0;
  while (INDEX < ENTRY.pose.length) {
    var CMD = MOTIONREADCMD(ENTRY.pose[INDEX], PATH + '.pose[' + INDEX + ']');
    if (CMD.OK === false) return CMD;
    POSE.push(CMD.VALUE);
    INDEX = INDEX + 1;
  }
  var ROUTES = [];
  if (ENTRY.interpolate !== undefined && ENTRY.interpolate !== null && ENTRY.interpolate !== 'all') {
    if (Array.isArray(ENTRY.interpolate) === false) return MOTIONFAIL(PATH, 'motion.states[<n>].interpolate must be an array or \'all\'');
    INDEX = 0;
    while (INDEX < ENTRY.interpolate.length) {
      var ROUTE = MOTIONREADROUTE(ENTRY.interpolate[INDEX], PATH + '.interpolate[' + INDEX + ']');
      if (ROUTE.OK === false) return ROUTE;
      ROUTES.push(ROUTE.VALUE);
      INDEX = INDEX + 1;
    }
  }
  return MOTIONPASS({
    AT: STAMP.MS,
    FORM: STAMP.FORM,
    AFTER: HASAFTER === true ? ENTRY.after : null,
    POSE: POSE,
    ROUTES: ROUTES,
    ALL: ENTRY.interpolate === 'all'
  });
}

function MOTIONREADSTART(GATE, CLOCK) {
  if (GATE === undefined || GATE === null) return MOTIONPASS(null);
  if (typeof GATE !== 'object') return MOTIONFAIL('start', 'motion.start must be an object');
  var AT = null;
  var AFTER = null;
  var WHEN = null;
  if (GATE.at !== undefined && GATE.at !== null) {
    var READ = MOTIONREADSTAMP(CLOCK, GATE.at);
    if (READ.OK === false) return READ;
    AT = READ.VALUE.MS;
  }
  if (GATE.after !== undefined && GATE.after !== null) {
    if (typeof GATE.after !== 'number' || isFinite(GATE.after) === false || GATE.after <= 0) {
      return MOTIONFAIL('start', 'motion.start.after must be a positive integer');
    }
    AFTER = GATE.after;
  }
  if (GATE.when !== undefined && GATE.when !== null) {
    if (typeof GATE.when !== 'object' || typeof GATE.when.fn !== 'function') {
      return MOTIONFAIL('start', 'motion.start.when requires condition.fn as a function');
    }
    if (Array.isArray(GATE.when.inputs) === false) {
      return MOTIONFAIL('start', 'motion.start.when requires inputs as an array of strings');
    }
    var BADINPUT = false;
    GATE.when.inputs.forEach(function (NAME) {
      if (typeof NAME !== 'string' || NAME.length === 0) BADINPUT = true;
    });
    if (BADINPUT === true) return MOTIONFAIL('start', 'motion.start.when requires inputs as an array of strings');
    WHEN = { inputs: GATE.when.inputs.slice(), fn: GATE.when.fn };
  }
  return MOTIONPASS(ASTSTART(AT, AFTER, WHEN, GATE.once === true));
}

function MOTIONABSOLUTETIMES(STATES) {
  if (STATES.length < 2) return MOTIONFAIL('states', 'motion.states requires an array of at least two states');
  if (STATES.length > 512) return MOTIONFAIL('states', 'motion.states exceeds 512 entries');
  var TIMES = [];
  var PREVIOUS = null;
  var INDEX = 0;
  while (INDEX < STATES.length) {
    var STATE = STATES[INDEX];
    var AT = STATE.AFTER === null ? STATE.AT : (PREVIOUS === null ? STATE.AFTER : PREVIOUS + STATE.AFTER);
    if (PREVIOUS !== null && AT <= PREVIOUS) return MOTIONFAIL('states', 'motion.states[<n>].at must be strictly increasing');
    TIMES.push(AT);
    PREVIOUS = AT;
    INDEX = INDEX + 1;
  }
  var OUT = [];
  INDEX = 0;
  while (INDEX < STATES.length) {
    OUT.push({
      AT: TIMES[INDEX],
      POSE: STATES[INDEX].POSE,
      ROUTES: STATES[INDEX].ROUTES,
      ALL: STATES[INDEX].ALL
    });
    INDEX = INDEX + 1;
  }
  return MOTIONPASS(OUT);
}

function MOTIONEXPANDROUTES(STATES) {
  var OUT = [];
  var INDEX = 0;
  while (INDEX < STATES.length) {
    var STATE = STATES[INDEX];
    var ROUTES = STATE.ROUTES.slice();
    if (STATE.ALL === true) {
      var NEXT = STATES[INDEX + 1];
      var CANDIDATES = NEXT ? NEXT.POSE : [];
      CANDIDATES.forEach(function (CMD) {
        var PRESENT = false;
        STATE.POSE.forEach(function (OWN) { if (OWN.cmd === CMD.cmd) PRESENT = true; });
        if (PRESENT === true && MOTIONROUTABLE(CMD.cmd) === true) ROUTES.push(ASTROUTE(CMD.cmd, MOTIONEASINGS.LINEAR));
      });
    }
    OUT.push({ AT: STATE.AT, POSE: STATE.POSE, ROUTES: ROUTES, ALL: false });
    INDEX = INDEX + 1;
  }
  return OUT;
}

function MOTIONCHECKROUTES(STATES) {
  var INDEX = 0;
  while (INDEX < STATES.length - 1) {
    var STATE = STATES[INDEX];
    var NEXT = STATES[INDEX + 1];
    var BROKEN = null;
    STATE.ROUTES.forEach(function (ROUTE) {
      var HERE = null;
      var THERE = null;
      STATE.POSE.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) HERE = CMD; });
      NEXT.POSE.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) THERE = CMD; });
      if (HERE === null || THERE === null) {
        BROKEN = 'motion.states[' + INDEX + '].interpolate names ' + ROUTE.cmd + ' absent from both states';
      }
      if (HERE !== null && THERE !== null && HERE.target !== THERE.target) {
        BROKEN = 'motion.states[' + INDEX + '].interpolate requires identical target';
      }
      if (HERE !== null && THERE !== null && HERE.fields.origin !== THERE.fields.origin) {
        BROKEN = 'motion.states[' + INDEX + '].interpolate requires identical origin';
      }
    });
    if (BROKEN !== null) return MOTIONFAIL('states', BROKEN);
    INDEX = INDEX + 1;
  }
  return MOTIONPASS(STATES);
}

function MOTIONCHECKTARGETS(STATES, IDS) {
  if (Array.isArray(IDS) === false) return MOTIONPASS(STATES);
  var LIST = IDS;
  var BROKEN = null;
  STATES.forEach(function (STATE) {
    STATE.POSE.forEach(function (CMD) {
      if (CMD.target === null || CMD.target === undefined) return;
      var FOUND = false;
      LIST.forEach(function (ID) { if (String(ID) === String(CMD.target)) FOUND = true; });
      if (FOUND === false) BROKEN = 'command target absent: ' + String(CMD.target);
    });
  });
  if (BROKEN !== null) return MOTIONFAIL('target', BROKEN);
  return MOTIONPASS(STATES);
}

function MOTIONFREEZEMOTION(SPEC) {
  var STATES = [];
  SPEC.STATES.forEach(function (STATE) {
    STATES.push(ASTSTATE(STATE.AT, STATE.POSE, STATE.ROUTES));
  });
  return ASTTIMELINE(SPEC.CLOCK, SPEC.DURATION, SPEC.LOOP, SPEC.START, STATES);
}

function ASTNATIVEMOTION(KIND, PROPS, CLOCK, DURATION, LOOP) {
  var COPY = {};
  Object.keys(PROPS).forEach(function (KEY) { COPY[KEY] = PROPS[KEY]; });
  return Object.freeze({
    clock: CLOCK,
    duration: DURATION,
    loop: LOOP !== false,
    native: KIND,
    states: Object.freeze([]),
    source: 'motion',
    props: Object.freeze(COPY)
  });
}

function ANIMATIONCOMPILEMOTION(MOTION, SVGIDS) {
  if (!MOTION || typeof MOTION !== 'object') return MOTIONFAIL('motion', 'motion must be an object');
  var CLOCK = (typeof MOTION.clock === 'string' && MOTION.clock.length > 0) ? MOTION.clock : MOTIONCLOCKS.ELAPSED;
  if (CLOCK !== MOTIONCLOCKS.ELAPSED && CLOCK !== MOTIONCLOCKS.TIME && CLOCK !== MOTIONCLOCKS.DATE) {
    return MOTIONFAIL('motion', 'unknown motion.clock: ' + String(MOTION.clock));
  }
  var DURATION = (typeof MOTION.duration === 'number' && MOTION.duration > 0) ? MOTION.duration : null;
  var LOOPED = MOTION.loop !== false;
  if (MOTION.kind !== undefined && MOTION.kind !== null) {
    var KIND = MOTIONKIND(MOTION.kind);
    if (KIND === null) return MOTIONFAIL('motion', 'unknown motion.kind: ' + String(MOTION.kind));
    if (MOTIONNATIVE[KIND] === true) {
      return MOTIONPASS(ASTNATIVEMOTION(KIND, MOTION, CLOCK, DURATION === null ? MOTIONDEFAULTS.DURATION : DURATION, LOOPED));
    }
    var DESUGARED = MOTIONDESUGAR(KIND, MOTION);
    if (DESUGARED === null) return MOTIONFAIL('motion', 'unknown motion.kind: ' + String(MOTION.kind));
    return MOTIONPASS(DESUGARED);
  }
  if (Array.isArray(MOTION.states) === false) return MOTIONFAIL('motion', 'motion must declare states or kind');
  var START = MOTIONREADSTART(MOTION.start, CLOCK);
  if (START.OK === false) return START;
  var STATES = [];
  var INDEX = 0;
  while (INDEX < MOTION.states.length) {
    var STATE = MOTIONREADSTATE(MOTION.states[INDEX], 'motion.states[' + INDEX + ']', CLOCK);
    if (STATE.OK === false) return STATE;
    STATES.push(STATE.VALUE);
    INDEX = INDEX + 1;
  }
  var TIMED = MOTIONABSOLUTETIMES(STATES);
  if (TIMED.OK === false) return TIMED;
  var EXPANDED = MOTIONEXPANDROUTES(TIMED.VALUE);
  var CHECKED = MOTIONCHECKROUTES(EXPANDED);
  if (CHECKED.OK === false) return CHECKED;
  var TARGETED = MOTIONCHECKTARGETS(EXPANDED, SVGIDS);
  if (TARGETED.OK === false) return TARGETED;
  var LAST = EXPANDED[EXPANDED.length - 1].AT;
  if (DURATION === null) DURATION = LAST;
  if (DURATION < LAST) DURATION = LAST;
  return MOTIONPASS(MOTIONFREEZEMOTION({
    CLOCK: CLOCK,
    DURATION: DURATION,
    LOOP: LOOPED,
    START: START.VALUE,
    STATES: EXPANDED
  }));
}
