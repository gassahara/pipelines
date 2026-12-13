var MODALANIMATETYPE = messagetype('MODALANIMATE', {
  ACTION: stringtype(),
  ANIMATIONID: stringtype(),
  STATUS: optionaltype(objecttype()),
  COMPLETION: optionaltype(objecttype()),
  MOTION: optionaltype(objecttype()),
  PANEL: optionaltype(stringtype()),
  PARENT: optionaltype(stringtype()),
  SPAN: optionaltype(numbertype()),
  DWELL: optionaltype(numbertype()),
  RESTART: optionaltype(anytype())
});

var PANEANIMATETYPE = messagetype('PANEANIMATE', {
  ACTION: stringtype(),
  ANIMATIONID: stringtype(),
  STATUS: optionaltype(objecttype()),
  COMPLETION: optionaltype(objecttype()),
  MOTION: optionaltype(objecttype()),
  PANEL: optionaltype(stringtype()),
  PARENT: optionaltype(stringtype()),
  SPAN: optionaltype(numbertype()),
  DWELL: optionaltype(numbertype()),
  RESTART: optionaltype(anytype())
});

REGISTERMESSAGETYPE(MODALANIMATETYPE);
REGISTERMESSAGETYPE(PANEANIMATETYPE);

function ANIMATIONREGISTRY(ENV) {
  if (!ENV.ANIMATION) ENV.ANIMATION = { SURFACES: {} };
  if (!ENV.ANIMATION.SURFACES) ENV.ANIMATION.SURFACES = {};
  return ENV.ANIMATION.SURFACES;
}

function ANIMATIONSURFACE(ENV, ID) {
  var SURFACES = ANIMATIONREGISTRY(ENV);
  return SURFACES[String(ID)] || null;
}

function ANIMATIONNODE(ID) {
  return document.getElementById(ID);
}

function ANIMATIONMAKENODE(TAG, ID, PARENT, STYLE, ATTRS) {
  var NODE = document.createElement(TAG);
  NODE.setAttribute('id', ID);
  if (ATTRS) {
    Object.keys(ATTRS).forEach(function (KEY) {
      NODE.setAttribute(KEY, ATTRS[KEY]);
    });
  }
  if (STYLE) {
    Object.keys(STYLE).forEach(function (KEY) {
      NODE.style[KEY] = STYLE[KEY];
    });
  }
  if (PARENT) PARENT.appendChild(NODE);
  return NODE;
}

function ANIMATIONPARENT(NAME) {
  return document.getElementById(NAME) || document.body;
}

function ANIMATIONASSIGNIDS(ROOT, ID) {
  var ALL = ROOT.getElementsByTagName('*');
  var INDEX = 0;
  var COUNT = 0;
  while (INDEX < ALL.length) {
    var NODE = ALL[INDEX];
    if (!NODE.getAttribute('id')) {
      NODE.setAttribute('id', ID + '-motion-' + COUNT);
      COUNT = COUNT + 1;
    }
    INDEX = INDEX + 1;
  }
  return COUNT;
}

function ANIMATIONLINEINTO(NODE, LINE) {
  if (!NODE || !LINE) return false;
  NODE.innerHTML = LINE.html;
  NODE.setAttribute('role', LINE.role);
  NODE.setAttribute('aria-live', LINE.live);
  NODE.setAttribute('aria-atomic', LINE.atomic === true ? 'true' : 'false');
  return true;
}

function ANIMATIONSURFACEBUILD(ENV, ARGS, KIND) {
  var ID = ARGS.ANIMATIONID;
  var PANELID = ARGS.PANEL || (ID + '-panel');
  var HOSTID = ID + '-host';
  var PANEID = ID + '-pane';
  var STATUSID = ID + '-status';
  var GRAPHICID = ID + '-graphic';
  var BACKDROPID = ID + '-backdrop';
  var TEXTID = ID + '-text';
  var EXISTING = ANIMATIONNODE(HOSTID);
  if (EXISTING) {
    var PRIOR = ANIMATIONSURFACE(ENV, ID);
    if (PRIOR) {
      if (PRIOR.TIMER) clearTimeout(PRIOR.TIMER);
      PRIOR.TIMER = null;
    }
    EXISTING.parentNode.removeChild(EXISTING);
  }
  var PARENT = ANIMATIONPARENT(ARGS.PARENT || 'body');
  var HOSTSTYLE = (KIND === 'modal')
    ? { position: 'fixed', top: '0', left: '0', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '900' }
    : { position: 'relative', display: 'block', width: '100%' };
  var HOST = ANIMATIONMAKENODE('div', HOSTID, PARENT, HOSTSTYLE, { 'data-animation': KIND });
  var BACKDROP = null;
  if (KIND === 'modal') {
    BACKDROP = ANIMATIONMAKENODE('div', BACKDROPID, HOST, { position: 'absolute', top: '0', left: '0', width: '100%', height: '100%', background: 'rgba(0,0,0,0.55)' }, { 'aria-hidden': 'true' });
  }
  var PANEL = ANIMATIONNODE(PANELID);
  if (!PANEL) {
    PANEL = ANIMATIONMAKENODE('div', PANELID, HOST, (KIND === 'modal')
      ? { position: 'relative', maxWidth: '32rem', width: '90%', padding: '1rem', borderRadius: '0.5rem' }
      : { position: 'relative', width: '100%', padding: '0.5rem' },
    (KIND === 'modal') ? { role: 'dialog', 'aria-modal': 'true' } : { role: 'region' });
  } else if (PANEL.parentNode !== HOST) {
    HOST.appendChild(PANEL);
  }
  if (typeof CONTAINERPANELS !== 'undefined' && !CONTAINERPANELS[String(PANELID)]) {
    CONTAINERPANELS[String(PANELID)] = { COLUMNS: 1, GAP: 0 };
  }
  var BUILT = null;
  if (typeof RENDERHANDLER_PANEBUILD === 'function') {
    BUILT = RENDERHANDLER_PANEBUILD(ENV, {
      ID: ID,
      PANEID: PANEID,
      PANELID: PANELID,
      SPAN: (typeof ARGS.SPAN === 'number' && ARGS.SPAN > 0) ? ARGS.SPAN : 1,
      SPEC: {},
      DISTRIBUTE: false
    });
  }
  var PANE = ANIMATIONNODE(PANEID);
  if (!PANE) {
    PANE = ANIMATIONMAKENODE('div', PANEID, PANEL, { display: 'block' }, { 'data-animation-pane': KIND });
  }
  var GRAPHIC = ANIMATIONMAKENODE('div', GRAPHICID, PANE, { display: 'block', pointerEvents: 'none' }, { 'aria-hidden': 'true' });
  var STATUS = ANIMATIONMAKENODE('div', STATUSID, PANE, { display: 'block' }, { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
  var TEXT = ANIMATIONMAKENODE('div', TEXTID, PANE, { display: 'block' }, { 'aria-hidden': 'true' });
  ANIMATIONLINEINTO(STATUS, ARGS.STATUS);
  var MOTION = ARGS.MOTION || null;
  var MOTIONROOT = null;
  var MOTIONKIND = null;
  if (MOTION && typeof MOTION.svg === 'string') {
    GRAPHIC.innerHTML = MOTION.svg;
    MOTIONROOT = GRAPHIC.firstElementChild;
    ANIMATIONASSIGNIDS(GRAPHIC, ID);
    MOTIONKIND = (typeof MOTION.kind === 'string') ? MOTION.kind : null;
  }
  var SURFACE = {
    id: ID,
    kind: KIND,
    host: HOSTID,
    panel: PANELID,
    pane: PANEID,
    status: STATUSID,
    graphic: GRAPHICID,
    backdrop: KIND === 'modal' ? BACKDROPID : null,
    text: TEXTID,
    ast: (MOTION && MOTION.ast) ? MOTION.ast : null,
    motionkind: MOTIONKIND,
    statusline: ARGS.STATUS || null,
    completionline: ARGS.COMPLETION || null,
    span: (typeof ARGS.SPAN === 'number' && ARGS.SPAN > 0) ? ARGS.SPAN : 1,
    dwell: (typeof ARGS.DWELL === 'number' && ARGS.DWELL >= 0) ? ARGS.DWELL : 240,
    startedat: Date.now(),
    phase: 'run',
    timer: null,
    poses: {},
    frame: 0,
    gone: false
  };
  ANIMATIONREGISTRY(ENV)[String(ID)] = SURFACE;
  if (typeof PANELREGISTER === 'function') {
    PANELREGISTER('animation', ID, { host: HOSTID, panel: PANELID, children: [PANEID] });
  }
  return SURFACE;
}

function ANIMATIONCMDVALUE(CMD, FROM, TO, K) {
  var A = (FROM && FROM.fields) ? FROM.fields : {};
  var B = (TO && TO.fields) ? TO.fields : {};
  if (CMD.cmd === MOTIONCMDS.ROTATE) return { degrees: parseFloat(ANIMATIONLERP(String(A.degrees) + 'deg', String(B.degrees) + 'deg', K)) };
  if (CMD.cmd === MOTIONCMDS.TRANSLATE) {
    return {
      x: parseFloat(ANIMATIONLERP(String(A.x) + 'px', String(B.x) + 'px', K)),
      y: parseFloat(ANIMATIONLERP(String(A.y) + 'px', String(B.y) + 'px', K))
    };
  }
  if (CMD.cmd === MOTIONCMDS.OPACITY) return { value: parseFloat(ANIMATIONLERP(String(A.value), String(B.value), K)) };
  if (CMD.cmd === MOTIONCMDS.DASH) return { offset: parseFloat(ANIMATIONLERP(String(A.offset) + 'px', String(B.offset) + 'px', K)) };
  if (CMD.cmd === MOTIONCMDS.FILL) return { value: K >= 0.5 ? B.value : A.value };
  return {};
}

function ANIMATIONSTEPS(POSE, ELAPSED) {
  var OUT = [];
  var INDEX = 0;
  while (INDEX < POSE.length) {
    var CMD = POSE[INDEX];
    if (CMD.every !== null && CMD.every !== undefined) {
      if (CMD.cmd === MOTIONCMDS.ROTATE) OUT.push({ cmd: CMD.cmd, target: CMD.target, fields: { degrees: MOTIONSTEP(CMD.fields.degrees, 1, ELAPSED, CMD.every), origin: CMD.fields.origin } });
      if (CMD.cmd === MOTIONCMDS.TRANSLATE) OUT.push({ cmd: CMD.cmd, target: CMD.target, fields: { x: MOTIONSTEP(CMD.fields.x, 1, ELAPSED, CMD.every), y: MOTIONSTEP(CMD.fields.y, 1, ELAPSED, CMD.every) } });
      if (CMD.cmd === MOTIONCMDS.OPACITY) OUT.push({ cmd: CMD.cmd, target: CMD.target, fields: { value: MOTIONSTEP(CMD.fields.value, 0.05, ELAPSED, CMD.every) } });
    } else {
      OUT.push(CMD);
    }
    INDEX = INDEX + 1;
  }
  return OUT;
}

function ANIMATIONPOSEWRITE(SURFACE, POSE) {
  var INDEX = 0;
  var SEEN = {};
  while (INDEX < POSE.length) {
    var CMD = POSE[INDEX];
    var ID = CMD.target;
    if (typeof ID === 'string' && ID.length > 0 && ID.indexOf(' ') < 0) {
      var NODE = ANIMATIONNODE(ID);
      if (NODE) {
        if (!SEEN[ID]) {
          SEEN[ID] = { x: 0, y: 0, deg: 0 };
          var BUCKET = SURFACE.poses[ID] || SEEN[ID];
          SEEN[ID].x = BUCKET.x || 0;
          SEEN[ID].y = BUCKET.y || 0;
          SEEN[ID].deg = BUCKET.deg || 0;
        }
        if (CMD.cmd === MOTIONCMDS.TRANSLATE) {
          SEEN[ID].x = CMD.fields.x;
          SEEN[ID].y = CMD.fields.y;
        }
        if (CMD.cmd === MOTIONCMDS.ROTATE) SEEN[ID].deg = CMD.fields.degrees;
        if (CMD.cmd === MOTIONCMDS.OPACITY) NODE.style.opacity = String(CMD.fields.value);
        if (CMD.cmd === MOTIONCMDS.DASH) {
          NODE.style.strokeDashoffset = String(CMD.fields.offset);
          if (CMD.fields.dash !== undefined) NODE.style.strokeDasharray = String(CMD.fields.dash) + (CMD.fields.gap !== undefined ? ' ' + String(CMD.fields.gap) : '');
        }
        if (CMD.cmd === MOTIONCMDS.FILL) NODE.style.fill = String(CMD.fields.value);
        SURFACE.poses[ID] = SEEN[ID];
      }
    }
    INDEX = INDEX + 1;
  }
  Object.keys(SEEN).forEach(function (KEY) {
    var NODE = ANIMATIONNODE(KEY);
    if (!NODE) return;
    NODE.style.transform = 'translate(' + String(SEEN[KEY].x) + 'px,' + String(SEEN[KEY].y) + 'px) rotate(' + String(SEEN[KEY].deg) + 'deg)';
  });
}

function ANIMATIONFRAMESWRITE(SURFACE, CMD, ELAPSED) {
  if (!CMD.fields || Array.isArray(CMD.fields.svgs) === false) return;
  var INDEX = MOTIONFRAMEINDEX(CMD.fields.offset, ELAPSED, CMD.every === null ? 100 : CMD.every, CMD.fields.svgs.length, CMD.fields.loop !== false);
  if (SURFACE.frame === INDEX && SURFACE.written === true) return;
  var NODE = CMD.target ? ANIMATIONNODE(CMD.target) : ANIMATIONNODE(SURFACE.graphic);
  if (!NODE) return;
  NODE.innerHTML = CMD.fields.svgs[INDEX];
  SURFACE.frame = INDEX;
  SURFACE.written = true;
}

function ANIMATIONFRAME(SURFACE) {
  if (!SURFACE.ast || SURFACE.gone === true) return;
  var NOW = Date.now();
  var ELAPSED = MOTIONCLOCKREAD(SURFACE.ast.clock, NOW, SURFACE.startedat);
  var STATES = SURFACE.ast.states;
  if (!STATES || STATES.length === 0) return;
  var DURATION = SURFACE.ast.duration;
  var PHASE = ANIMATIONPHASE(ELAPSED, DURATION, SURFACE.ast.loop === true);
  var SPAN = (SURFACE.ast.loop === true && ELAPSED >= DURATION) ? (MOTIONCLOCKREAD(SURFACE.ast.clock, NOW, SURFACE.startedat) % DURATION) : Math.min(ELAPSED, DURATION);
  var LEFT = STATES[0];
  var RIGHT = STATES[STATES.length - 1];
  var INDEX = 0;
  while (INDEX < STATES.length) {
    if (STATES[INDEX].at <= SPAN) LEFT = STATES[INDEX];
    if (STATES[INDEX].at > SPAN) {
      RIGHT = STATES[INDEX];
      break;
    }
    INDEX = INDEX + 1;
  }
  var K = 0;
  if (RIGHT.at > LEFT.at) K = (SPAN - LEFT.at) / (RIGHT.at - LEFT.at);
  var POSE = ANIMATIONSTEPS(LEFT.pose, ELAPSED);
  var ROUTES = LEFT.routes || [];
  ROUTES.forEach(function (ROUTE) {
    var FROM = null;
    var TO = null;
    LEFT.pose.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) FROM = CMD; });
    RIGHT.pose.forEach(function (CMD) { if (CMD.cmd === ROUTE.cmd) TO = CMD; });
    if (!FROM || !TO) return;
    var EASED = ANIMATIONEASE(ROUTE.easing, K);
    var VALUE = ANIMATIONCMDVALUE(FROM, FROM, TO, EASED === null ? K : EASED);
    POSE.push({ cmd: FROM.cmd, target: FROM.target, fields: {
      degrees: VALUE.degrees !== undefined ? VALUE.degrees : FROM.fields.degrees,
      x: VALUE.x !== undefined ? VALUE.x : FROM.fields.x,
      y: VALUE.y !== undefined ? VALUE.y : FROM.fields.y,
      value: VALUE.value !== undefined ? VALUE.value : FROM.fields.value,
      offset: VALUE.offset !== undefined ? VALUE.offset : FROM.fields.offset,
      dash: FROM.fields.dash,
      gap: FROM.fields.gap
    }, every: null });
  });
  ANIMATIONPOSEWRITE(SURFACE, POSE);
  POSE.forEach(function (CMD) {
    if (CMD.cmd === MOTIONCMDS.FRAMES) ANIMATIONFRAMESWRITE(SURFACE, CMD, ELAPSED);
  });
  SURFACE.lastphase = PHASE;
}

function ANIMATIONLOOP(SURFACE) {
  if (SURFACE.gone === true || SURFACE.phase !== 'run') return;
  ANIMATIONFRAME(SURFACE);
  SURFACE.timer = setTimeout(function () { ANIMATIONLOOP(SURFACE); }, MOTIONDEFAULTS.CADENCE);
}

function ANIMATIONSTARTLOOP(SURFACE) {
  SURFACE.startedat = Date.now();
  SURFACE.phase = 'run';
  SURFACE.poses = {};
  if (SURFACE.timer) clearTimeout(SURFACE.timer);
  ANIMATIONLOOP(SURFACE);
}

function ANIMATIONSTOPSURFACE(SURFACE) {
  if (SURFACE.timer) {
    clearTimeout(SURFACE.timer);
    SURFACE.timer = null;
  }
  SURFACE.phase = 'stopped';
  return SURFACE;
}

function ANIMATIONCOMPLETE(SURFACE, REMOVE) {
  var STATUS = ANIMATIONNODE(SURFACE.status);
  if (STATUS && SURFACE.completionline) ANIMATIONLINEINTO(STATUS, SURFACE.completionline);
  SURFACE.phase = 'complete';
  if (REMOVE === true) {
    var HOST = ANIMATIONNODE(SURFACE.host);
    var DWELL = SURFACE.dwell;
    setTimeout(function () {
      if (HOST && HOST.parentNode) HOST.parentNode.removeChild(HOST);
      SURFACE.gone = true;
    }, DWELL);
  }
  return SURFACE;
}

function ANIMATIONRESPONSE(SURFACE) {
  return {
    RESPONSE: {
      PHASE: SURFACE.phase,
      ANIMATIONID: SURFACE.id,
      HOSTID: SURFACE.host,
      PANEID: SURFACE.pane,
      STATUSID: SURFACE.status,
      GRAPHICID: SURFACE.graphic,
      BACKDROPID: SURFACE.backdrop,
      TEXTID: SURFACE.text,
      MOTIONKIND: SURFACE.motionkind,
      MOTIONROOT: SURFACE.ast ? 'graphic' : null,
      FRAME: SURFACE.frame
    }
  };
}

function ANIMATIONDISPATCH(ENV, ARGS, KIND) {
  var ID = ARGS.ANIMATIONID;
  var SURFACE = ANIMATIONSURFACE(ENV, ID);
  if (ARGS.ACTION === 'START') {
    SURFACE = ANIMATIONSURFACEBUILD(ENV, ARGS, KIND);
    ANIMATIONSTARTLOOP(SURFACE);
    return ANIMATIONRESPONSE(SURFACE);
  }
  if (!SURFACE) return { RESPONSE: { ERROR: '[ANIMATION] update target absent: ' + String(ID), PHASE: 'absent' } };
  if (ARGS.ACTION === 'UPDATE') {
    if (ARGS.STATUS) {
      SURFACE.statusline = ARGS.STATUS;
      ANIMATIONLINEINTO(ANIMATIONNODE(SURFACE.status), ARGS.STATUS);
    }
    if (ARGS.COMPLETION) SURFACE.completionline = ARGS.COMPLETION;
    if (ARGS.MOTION) {
      if (typeof ARGS.MOTION.svg === 'string') {
        var GRAPHIC = ANIMATIONNODE(SURFACE.graphic);
        if (GRAPHIC) {
          GRAPHIC.innerHTML = ARGS.MOTION.svg;
          ANIMATIONASSIGNIDS(GRAPHIC, ID);
        }
      }
      if (ARGS.MOTION.ast) SURFACE.ast = ARGS.MOTION.ast;
      if (typeof ARGS.MOTION.kind === 'string') SURFACE.motionkind = ARGS.MOTION.kind;
      SURFACE.poses = {};
      SURFACE.written = false;
      SURFACE.frame = 0;
      SURFACE.startedat = Date.now();
    }
    if (ARGS.RESTART === true) ANIMATIONSTARTLOOP(SURFACE);
    if (SURFACE.phase === 'stopped' || SURFACE.phase === 'complete') ANIMATIONSTARTLOOP(SURFACE);
    return ANIMATIONRESPONSE(SURFACE);
  }
  if (ARGS.ACTION === 'STOP') {
    if (ARGS.COMPLETION) SURFACE.completionline = ARGS.COMPLETION;
    ANIMATIONSTOPSURFACE(SURFACE);
    ANIMATIONCOMPLETE(SURFACE, KIND === 'modal');
    return ANIMATIONRESPONSE(SURFACE);
  }
  return { RESPONSE: { ERROR: '[ANIMATION] unknown ACTION: ' + String(ARGS.ACTION) } };
}

function RENDERHANDLER_MODALANIMATE(ENV, ARGS) {
  return ANIMATIONDISPATCH(ENV, ARGS, 'modal');
}

function RENDERHANDLER_PANEANIMATE(ENV, ARGS) {
  return ANIMATIONDISPATCH(ENV, ARGS, 'pane');
}

REGISTERACTORMESSAGE('RENDERACTOR', MODALANIMATETYPE,
  RENDERHANDLER_MODALANIMATE);

REGISTERACTORMESSAGE('RENDERACTOR', PANEANIMATETYPE,
  RENDERHANDLER_PANEANIMATE);
