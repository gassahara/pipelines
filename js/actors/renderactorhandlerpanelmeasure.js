function PANELPANEENTRY(PANEID) {
  var PANE = document.getElementById(PANEID);
  if (!PANE) return null;
  var CONTENT = CONTAINERCONTENT(PANE);
  var INTRINSICW = CONTAINERNUM(CONTENT.INTRINSIC.W, 0);
  var INTRINSICH = CONTAINERNUM(CONTENT.INTRINSIC.H, 0);
  if (INTRINSICW <= 0 && INTRINSICH <= 0) return { HIDDEN: true, ID: PANEID };
  var DECLARED = CONTAINERNUM(PANE.getAttribute('data-pane-minwidth'), 0);
  var MINWIDTH = DECLARED;
  if (MINWIDTH <= 0) {
    var GUESS = (CONTAINERNUM(CONTENT.CENSUS.BUTTONS, 0) >= 1) ? 260 : INTRINSICW;
    if (GUESS > 480) GUESS = 480;
    if (GUESS < 200) GUESS = 200;
    MINWIDTH = GUESS;
  }
  var SPAN = Math.max(1, Math.floor(CONTAINERNUM(PANE.getAttribute('data-pane-span'), 1)));
  return {
    ID: PANEID,
    INTRINSICW: INTRINSICW,
    INTRINSICH: INTRINSICH,
    MINWIDTH: MINWIDTH,
    TEXT: CONTAINERNUM(CONTENT.CENSUS.TEXT, 0),
    BUTTONS: CONTAINERNUM(CONTENT.CENSUS.BUTTONS, 0),
    IMAGES: CONTAINERNUM(CONTENT.CENSUS.IMAGES, 0),
    SCROLL: CONTAINERNUM(CONTENT.CENSUS.SCROLLCONTAINERS, 0),
    SPAN: SPAN
  };
}

function PANELPANESOF(PANELID) {
  var PANES = [];
  var HIDDEN = 0;
  PANELCHILDOF(PANELID).forEach(function (CHILDID) {
    var ENTRY = PANELPANEENTRY(CHILDID);
    if (ENTRY === null) return;
    if (ENTRY.HIDDEN === true) {
      HIDDEN = HIDDEN + 1;
      return;
    }
    PANES.push(ENTRY);
  });
  return { PANES: PANES, HIDDEN: HIDDEN };
}

function PANELMEASUREOF(PANELID, RESERVE) {
  var PANEL = document.getElementById(PANELID);
  var CTX = (typeof RELAYOUTCONTEXT === 'function') ? RELAYOUTCONTEXT(document.body || null) : {};
  var BOX = (typeof RELAYOUTPARENTBOX === 'function' && PANEL) ? RELAYOUTPARENTBOX(PANEL) : { W: 0, H: 0 };
  var GAP = 0;
  var REGISTER = CONTAINERPANELS[String(PANELID)];
  if (REGISTER && typeof REGISTER.GAP === 'number') GAP = REGISTER.GAP;
  else if (CTX.SPACING && typeof CTX.SPACING.gap === 'number') GAP = CTX.SPACING.gap;
  var COLLECTED = PANELPANESOF(PANELID);
  var PANES = COLLECTED.PANES;
  var MINW = 0;
  var MAXW = 0;
  PANES.forEach(function (PANE) {
    if (PANE.MINWIDTH > MINW) MINW = PANE.MINWIDTH;
    if (PANE.INTRINSICW > MAXW) MAXW = PANE.INTRINSICW;
  });
  var CLIENT = PANEL ? CONTAINERNUM(PANEL.clientWidth, 0) : 0;
  var RECT = (PANEL && typeof PANEL.getBoundingClientRect === 'function') ? PANEL.getBoundingClientRect() : null;
  var PT = RECT ? CONTAINERNUM(RECT.top, 0) : 0;
  var RESERVED = CLIENT;
  if (RESERVE === true && MAXW > CLIENT && CLIENT > 0) RESERVED = Math.max(0, CLIENT - 15);
  return {
    W: RESERVED,
    H: PANEL ? CONTAINERNUM(PANEL.clientHeight, 0) : 0,
    PT: PT,
    PB: CONTAINERNUM(CTX.ROOTBOTTOM, 0),
    VW: CONTAINERNUM(CTX.VIEWPORTWIDTH, 0),
    VH: CONTAINERNUM(CTX.VIEWPORTHEIGHT, 0),
    N: PANES.length,
    HIDDEN: COLLECTED.HIDDEN,
    MEASURED: !(PANES.length === 0 && COLLECTED.HIDDEN > 0),
    SP: GAP,
    GAP: GAP,
    MINW: MINW,
    MAXW: MAXW,
    PANES: PANES,
    CHILDREN: PANELCHILDOF(PANELID),
    PARENT: { W: CONTAINERNUM(BOX.W, 0), H: CONTAINERNUM(BOX.H, 0) },
    RESERVED: (RESERVED !== CLIENT),
    PANELID: String(PANELID)
  };
}

function PANELLAYOUTNAMED(ENTRY, DECISION, SOURCE, FORCED) {
  var REASON = (ENTRY.REASON === null || ENTRY.REASON === undefined) ? 'ranked' : String(ENTRY.REASON);
  return {
    name: ENTRY.NAME,
    columns: ENTRY.COLS,
    gap: DECISION.GAP,
    height: 'auto',
    spans: DECISION.CONTENT.SPANSUM,
    pinned: SOURCE === 'user',
    source: SOURCE,
    reason: FORCED ? ('forced:' + REASON) : REASON,
    heuristicrevision: DECISION.REVISION,
    available: (DECISION.AVAILABLE === undefined) ? null : DECISION.AVAILABLE,
    score: ENTRY.SCORE,
    columnwidth: ENTRY.COLW
  };
}

function PANELLAYOUTOF(DECISION) {
  return PANELLAYOUTNAMED(DECISION.WINNER, DECISION, 'default', false);
}

function PANELDECISIONOF(PANELID, OPTIONS) {
  var OPT = (OPTIONS && typeof OPTIONS === 'object') ? OPTIONS : {};
  var MEASURE = PANELMEASUREOF(PANELID, OPT.RESERVE === true);
  var DECISION = PANELDECIDE(MEASURE, MEASURE.PANES, OPT.LATCH || {}, OPT.MEMORY || null, MEASURE.W, MEASURE.GAP);
  DECISION.MEASURE = MEASURE;
  return DECISION;
}

function PANELAPPLYNAMED(PANELID, DECISION, ENTRY, FORCED) {
  var PANEL = document.getElementById(PANELID);
  if (!PANEL || !ENTRY) return false;
  var CHILDREN = PANELCHILDOF(PANELID);
  PANEL.style.display = 'flex';
  PANEL.style.flexDirection = ENTRY.NAME === 'stack' ? 'column' : 'row';
  PANEL.style.flexWrap = 'wrap';
  PANEL.style.gap = String(DECISION.GAP) + 'px';
  PANEL.setAttribute('data-panel-columns', String(ENTRY.COLS));
  PANEL.setAttribute('data-panel-layout', ENTRY.NAME);
  CHILDREN.forEach(function (CHILDID) {
    var PANE = document.getElementById(CHILDID);
    if (!PANE) return;
    var SPAN = Math.max(1, Math.floor(CONTAINERNUM(PANE.getAttribute('data-pane-span'), 1)));
    if (ENTRY.NAME === 'sidebar') {
      var FIRST = CHILDID === String(DECISION.CONTENT.DOMINANT);
      PANE.style.width = FIRST ? String(ENTRY.COLW) + 'px' : String(ENTRY.NARROW) + 'px';
      PANE.style.flexGrow = FIRST ? '1' : '';
    } else if (ENTRY.COLS <= 1) {
      PANE.style.width = '';
      PANE.style.flexGrow = '';
    } else {
      var WIDTH = SPAN * ENTRY.COLW + (SPAN - 1) * DECISION.GAP;
      PANE.style.width = String(WIDTH) + 'px';
      PANE.style.flexGrow = '';
    }
  });
  CONTAINERPANELS[String(PANELID)] = { COLUMNS: ENTRY.COLS, GAP: DECISION.GAP };
  CONTAINEREMIT(PANEL, 'panelayout', {
    id: String(PANELID),
    name: ENTRY.NAME,
    columns: ENTRY.COLS,
    forced: FORCED === true,
    reason: ENTRY.REASON
  });
  return true;
}

function PANELAPPLY(PANELID, DECISION) {
  return PANELAPPLYNAMED(PANELID, DECISION, DECISION.WINNER, false);
}
