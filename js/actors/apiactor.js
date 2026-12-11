var APITYPE = messagetype('API', {
  ROUTE: stringtype(),
  ROUTER: optionaltype(stringtype()),
  METHOD: stringtype(),
  PAYLOAD: optionaltype(objecttype()),
  TOKEN: optionaltype(stringtype()),
  BLOCKID: optionaltype(stringtype())
});
var FETCHTYPE = messagetype('FETCH', {
  ENDPOINT: stringtype(),
  METHOD: stringtype(),
  PAYLOAD: optionaltype(objecttype()),
  TOKEN: optionaltype(stringtype()),
  BLOCKID: optionaltype(stringtype())
});
var APIRESULTTYPE = messagetype('APIRESULT', {});
var FETCHRESULTTYPE = messagetype('FETCHRESULT', {});

REGISTERMESSAGETYPE(APITYPE);
REGISTERMESSAGETYPE(FETCHTYPE);
REGISTERMESSAGETYPE(APIRESULTTYPE);
REGISTERMESSAGETYPE(FETCHRESULTTYPE);

REGISTERRESPONSETYPE('APIRESULT');
REGISTERRESPONSETYPE('FETCHRESULT');





function APIACTORNAMES() {
  return Object.freeze({
    API: 'API',
    FETCH: 'FETCH',
    APIRESULT: 'APIRESULT',
    FETCHRESULT: 'FETCHRESULT'
  });
}



var APIDEBUGSITEREF = { current: [] };
function REGISTERAPIDEBUGSITE(id, endpoint) {
  APIDEBUGSITEREF.current.push(Object.freeze({ ID: String(id), ENDPOINT: String(endpoint) }));
}
function APIDEBUGSITES() {
  return Object.freeze(APIDEBUGSITEREF.current.slice());
}
function apidebugsites() { return APIDEBUGSITES(); }

function EMITAPIDEBUG(ENV, ARGS, PHASE, STATUS, BYTES) {
  if (typeof SENDINSTRUCTION !== 'function' || typeof DEBUGACTORNAMES !== 'function') return;
  try {
    var DNAMES = DEBUGACTORNAMES();
    var SITE = String(ARGS.ROUTE || ARGS.ENDPOINT || '');
    SENDINSTRUCTION('DEBUGACTOR', DNAMES.LOGLINE, {
      LEVEL: 'debug',
      MESSAGE: 'api-call',
      PREFIX: 'APIACTOR',
      DATA: {
        callsite: String(ARGS.BLOCKID || ''),
        endpoint: SITE,
        phase: String(PHASE),
        status: (typeof STATUS === 'number') ? STATUS : null,
        bytes: (typeof BYTES === 'number') ? BYTES : null
      },
      TIMESTAMP: Date.now()
    }, null, 'APIACTOR');
  } catch (notifyerr) {  }
}

function APIREQUESTCORE(ENV, ARGS, ISTEXTUAL) {
  var SITE = String(ARGS.ROUTE || ARGS.ENDPOINT || '');
  var DEBUGON = (typeof apidebugenabled === 'function') ? apidebugenabled(ARGS.BLOCKID, SITE) : false;
  if (DEBUGON) logdebug(ENV, '[APIACTOR]', 'ACTION:', ISTEXTUAL ? 'FETCH' : 'API', 'METHOD:', ARGS.METHOD, 'ENDPOINT:', SITE);
  if (DEBUGON) EMITAPIDEBUG(ENV, ARGS, 'request', null, null);

  var APISLICE = ENV.API || {};
  var UPDATEDAPI = {
    LASTREQUEST: {
      TYPE: ISTEXTUAL ? 'FETCH' : 'API',
      ENDPOINT: SITE,
      METHOD: ARGS.METHOD,
      PAYLOAD: ARGS.PAYLOAD || {},
      TOKEN: ARGS.TOKEN || '',
      TIMESTAMP: Date.now()
    },
    REQUESTCOUNT: (APISLICE.REQUESTCOUNT || 0) + 1
  };

  function BUILDNEXTENV() {
    var NEXTENV = {};
    Object.keys(ENV).forEach(function(K) { NEXTENV[K] = ENV[K]; });
    NEXTENV.API = UPDATEDAPI;
    return NEXTENV;
  }

  var APICONSTANTS = (typeof createapiconstants === 'function')
    ? createapiconstants()
    : { AUTHURL: '', ROUTERURL: '', APIBASE: '', AITIMEOUT: 0 };
  var METHOD = String(ARGS.METHOD || 'GET').toUpperCase();
  var HEADERS = {
    'Authorization': 'Bearer ' + (ARGS.TOKEN || '')
  };
  if (METHOD === 'POST') {
    HEADERS['Content-Type'] = 'application/json';
  }
  if (ISTEXTUAL) {
    HEADERS['Accept'] = 'text/plain, */*';
  }

  var URL;
  var SENDPAYLOAD = ARGS.PAYLOAD || {};
  if (ISTEXTUAL) {
    var APIBASE = APICONSTANTS.APIBASE || '';
    if (APIBASE === '') throw new Error('API_BASE_ABSENT');
    URL = APIBASE + '/' + ARGS.ENDPOINT;
  } else {
    var AUTHURL = APICONSTANTS.AUTHURL || '';
    if (AUTHURL === '') throw new Error('AUTH_URL_ABSENT');
    URL = AUTHURL;
    var ROUTERURL = APICONSTANTS.ROUTERURL || '';
    var ROUTER = (typeof ARGS.ROUTER === 'string' && ARGS.ROUTER !== '') ? ARGS.ROUTER : ROUTERURL;
    if (ROUTER === '') throw new Error('ROUTER_URL_ABSENT');
    if (typeof ARGS.ROUTE !== 'string' || ARGS.ROUTE === '') throw new Error('ROUTE_ABSENT');
    SENDPAYLOAD = {};
    Object.keys(ARGS.PAYLOAD || {}).forEach(function(K) { SENDPAYLOAD[K] = ARGS.PAYLOAD[K]; });
    SENDPAYLOAD.router = ROUTER;
    SENDPAYLOAD.route = ARGS.ROUTE;
  }
  var BODY = METHOD === 'POST' ? JSON.stringify(SENDPAYLOAD || {}) : undefined;

  return fetch(URL, { method: METHOD, headers: HEADERS, body: BODY }).then(function(RESPONSE) {
    var STATUS = RESPONSE.status;
    if (DEBUGON) logdebug(ENV, '[APIACTOR]', 'ACTION RESPONSE STATUS:', STATUS, 'FOR:', SITE);
    var PARSED = ISTEXTUAL ? RESPONSE.text() : RESPONSE.json();
    return PARSED.then(function(DATA) {
      if (DEBUGON) EMITAPIDEBUG(ENV, ARGS, 'response', STATUS, (typeof DATA === 'string') ? DATA.length : null);
      return { ENV: BUILDNEXTENV(), RESPONSE: { STATUS: STATUS, DATA: DATA } };
    });
  }).catch(function(ERR) {
    logerror(ENV, '[APIACTOR]', 'ACTION REQUEST ERROR FOR:', SITE, ERR);
    if (DEBUGON) EMITAPIDEBUG(ENV, ARGS, 'error', null, null);
    return { ENV: BUILDNEXTENV(), RESPONSE: { ERROR: ERR.message || String(ERR) } };
  });
}

function APIHANDLER_API(ENV, ARGS)   { return APIREQUESTCORE(ENV, ARGS, false); }
function APIHANDLER_FETCH(ENV, ARGS) { return APIREQUESTCORE(ENV, ARGS, true); }

REGISTERACTORMESSAGE('APIACTOR', APITYPE, APIHANDLER_API);
REGISTERACTORMESSAGE('APIACTOR', FETCHTYPE, APIHANDLER_FETCH);

function APIBEHAVIOR(ENV, MESSAGE) {
  var OUT = INVOKEHANDLER('APIACTOR', ENV, MESSAGE);
  if (OUT.matched !== true) return ENV;
  return OUT.result;
}

REGISTERDISPATCH('APIACTOR', APIBEHAVIOR);

function makeenqueue(ACTOR, VERB, PAYLOAD, SOURCE, RESPONSESPEC) {
  var TAG = GENERATETAG();
  SENDINSTRUCTION(ACTOR, VERB, PAYLOAD, TAG, SOURCE, RESPONSESPEC);
}

function ENQUEUEAPI(ROUTE, METHOD, PAYLOAD, OPTIONS, RESPONSESPEC) {
  makeenqueue('APIACTOR', 'API', {
    ROUTE: ROUTE,
    ROUTER: (OPTIONS && OPTIONS.ROUTER) || '',
    METHOD: METHOD,
    PAYLOAD: PAYLOAD || {},
    TOKEN: (OPTIONS && OPTIONS.TOKEN) || ''
  }, 'system', RESPONSESPEC);
}

function ENQUEUEFETCH(ENDPOINT, METHOD, PAYLOAD, OPTIONS, RESPONSESPEC) {
  makeenqueue('APIACTOR', 'FETCH', {
    ENDPOINT: ENDPOINT,
    METHOD: METHOD,
    PAYLOAD: PAYLOAD || {},
    TOKEN: (OPTIONS && OPTIONS.TOKEN) || ''
  }, 'system', RESPONSESPEC);
}

var APIHANDLE = null;

function APIHANDLEINSTANCE() {
  if (!APIHANDLE) {
    APIHANDLE = CREATEACTORHANDLE('APIACTOR');
  }
  return APIHANDLE;
}

var APIFACADE = makeactorfacade('APIACTOR', APIHANDLEINSTANCE);

function SUBMIT(ACTION) { return APIFACADE.SUBMIT(ACTION); }
function EXPECT(ID, INTERVAL, TIMEOUT) { return APIFACADE.EXPECT(ID, INTERVAL, TIMEOUT); }
function GETACTIONRESULT(ID) { return APIFACADE.GETACTIONRESULT(ID); }
