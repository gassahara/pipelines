// MAILBOX CONFIG — one value block, no window backchannel.
// The whole configuration is a single encapsulated block: callers pass values,
// bootloadermailboxconfig copies them in, mailboxresolve reads the current copy.

var MAILBOXCONFIG = Object.freeze({
  expectationtimeout: 20000,
  pollinterval: 100,
  mailboxwaittimeout: 25000,
  scriptwitnesstimeout: 5000,
  storewaittimeout: 20000
});

var MAILBOXCONFIGFIELDORDER = [
  'expectationtimeout',
  'pollinterval',
  'mailboxwaittimeout',
  'scriptwitnesstimeout',
  'storewaittimeout'
];

var MAILBOXCONFIGBLOCK = { current: MAILBOXCONFIG };

function mailboxconfigvalid(field, value) {
  return typeof field === 'string' &&
    MAILBOXCONFIGFIELDORDER.indexOf(field) !== -1 &&
    typeof value === 'number' && isFinite(value) && value > 0;
}

function mailboxconfigapply(cfg) {
  if (!cfg || typeof cfg !== 'object') return MAILBOXCONFIGBLOCK.current;
  var NEXT = {};
  Object.keys(MAILBOXCONFIGBLOCK.current).forEach(function (field) { NEXT[field] = MAILBOXCONFIGBLOCK.current[field]; });
  MAILBOXCONFIGFIELDORDER.forEach(function (field) {
    if (mailboxconfigvalid(field, cfg[field])) NEXT[field] = cfg[field];
  });
  MAILBOXCONFIGBLOCK.current = Object.freeze(NEXT);
  return MAILBOXCONFIGBLOCK.current;
}

function mailboxresolve(field) {
  if (typeof field !== 'string') throw new Error('[mailboxresolve] field name must be a string');
  var VALUE = MAILBOXCONFIGBLOCK.current[field];
  if (VALUE === undefined) throw new Error('[mailboxresolve] unknown field: ' + field);
  return VALUE;
}

function bootloadermailboxconfig(cfg) { return mailboxconfigapply(cfg); }

var fnmaxsourcechars = 50000;
