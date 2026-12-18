var TRIGGERBLOCKKINDS = Object.freeze({
  triggerelement: Object.freeze({ KIND: 'element' }),
  triggerwindow: Object.freeze({ KIND: 'window' }),
  triggerlocation: Object.freeze({ KIND: 'location' }),
  triggerviewport: Object.freeze({ KIND: 'viewport' }),
  triggertime: Object.freeze({ KIND: 'time' })
});

var TRIGGERELEMENTEVENTS = Object.freeze(['click', 'input', 'change', 'hover', 'mouseexit']);
var TRIGGERWINDOWEVENTS = Object.freeze(['resize', 'orientationchange', 'popstate', 'hashchange']);
var TRIGGEREVENTALIASES = Object.freeze({ hover: 'mouseenter', mouseexit: 'mouseleave' });

function TRIGGERLISTCONTAINS(LIST, VALUE) {
  for (var I = 0; I < LIST.length; I += 1) { if (LIST[I] === VALUE) return true; }
  return false;
}

function TRIGGERFAIL(KIND, MESSAGE) {
  var E = new Error('[trigger:' + KIND + '] ' + MESSAGE);
  E.diagnostic = { KIND: 'trigger-invalid', TRIGGERKIND: KIND };
  return E;
}

function TRIGGERELEMENTCOMPILER(MERGED, ID, SIG, INHERITED) {
  var SOURCEID = MERGED.sourceid;
  if (typeof SOURCEID !== 'string' || SOURCEID.length === 0) {
    throw TRIGGERFAIL('element', 'sourceid must be a non-empty string');
  }
  var EVENT = MERGED.event;
  if (typeof EVENT !== 'string' || !TRIGGERLISTCONTAINS(TRIGGERELEMENTEVENTS, EVENT)) {
    throw TRIGGERFAIL('element', 'event must be one of ' + TRIGGERELEMENTEVENTS.join(', '));
  }
  var SPEC = Object.freeze({
    KIND: 'element', SOURCEID: SOURCEID, EVENT: EVENT,
    DOMEVENT: TRIGGEREVENTALIASES[EVENT] || EVENT
  });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERWINDOWCOMPILER(MERGED, ID, SIG, INHERITED) {
  var EVENT = MERGED.event;
  if (typeof EVENT !== 'string' || !TRIGGERLISTCONTAINS(TRIGGERWINDOWEVENTS, EVENT)) {
    throw TRIGGERFAIL('window', 'event must be one of ' + TRIGGERWINDOWEVENTS.join(', '));
  }
  var SPEC = Object.freeze({ KIND: 'window', EVENT: EVENT });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERLOCATIONCOMPILER(MERGED, ID, SIG, INHERITED) {
  var SPEC = Object.freeze({ KIND: 'location' });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERVIEWPORTCOMPILER(MERGED, ID, SIG, INHERITED) {
  if (MERGED.minwidthdelta !== undefined &&
      (typeof MERGED.minwidthdelta !== 'number' || !isFinite(MERGED.minwidthdelta) || MERGED.minwidthdelta < 0)) {
    throw TRIGGERFAIL('viewport', 'minwidthdelta must be a finite number >= 0');
  }
  if (MERGED.minheightdelta !== undefined &&
      (typeof MERGED.minheightdelta !== 'number' || !isFinite(MERGED.minheightdelta) || MERGED.minheightdelta < 0)) {
    throw TRIGGERFAIL('viewport', 'minheightdelta must be a finite number >= 0');
  }
  var SPEC = Object.freeze({
    KIND: 'viewport',
    MINWIDTHDELTA: (MERGED.minwidthdelta === undefined) ? 8 : MERGED.minwidthdelta,
    MINHEIGHTDELTA: (MERGED.minheightdelta === undefined) ? 0 : MERGED.minheightdelta
  });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERTIMECOMPILER(MERGED, ID, SIG, INHERITED) {
  if (typeof MERGED.delay !== 'number' || !isFinite(MERGED.delay) || MERGED.delay <= 0) {
    throw TRIGGERFAIL('time', 'delay must be a finite number > 0');
  }
  if (MERGED.repeat !== undefined && typeof MERGED.repeat !== 'boolean') {
    throw TRIGGERFAIL('time', 'repeat must be a boolean');
  }
  var SPEC = Object.freeze({ KIND: 'time', DELAY: MERGED.delay, REPEAT: MERGED.repeat === true });
  return function(env) { return { TRIGGER: SPEC }; };
}

TRIGGERELEMENTCOMPILER.sync = true;
TRIGGERWINDOWCOMPILER.sync = true;
TRIGGERLOCATIONCOMPILER.sync = true;
TRIGGERVIEWPORTCOMPILER.sync = true;
TRIGGERTIMECOMPILER.sync = true;
registerblockcompilerextension('blocktypes', 'triggerelement', 'triggerelement');
registerblockcompilerextension('blocktypes', 'triggerwindow', 'triggerwindow');
registerblockcompilerextension('blocktypes', 'triggerlocation', 'triggerlocation');
registerblockcompilerextension('blocktypes', 'triggerviewport', 'triggerviewport');
registerblockcompilerextension('blocktypes', 'triggertime', 'triggertime');
registerblockcompilerextension('compilers', 'triggerelement', TRIGGERELEMENTCOMPILER);
registerblockcompilerextension('compilers', 'triggerwindow', TRIGGERWINDOWCOMPILER);
registerblockcompilerextension('compilers', 'triggerlocation', TRIGGERLOCATIONCOMPILER);
registerblockcompilerextension('compilers', 'triggerviewport', TRIGGERVIEWPORTCOMPILER);
registerblockcompilerextension('compilers', 'triggertime', TRIGGERTIMECOMPILER);
