var UPDATETYPE = messagetype('UPDATE', {
    UPDATES: arraytype()
});
var UPDATEFNTYPE = messagetype('UPDATEFN', {
    FN: functiontype()
});
var OBSERVETYPE = messagetype('OBSERVE', {
    OBSERVER: functiontype()
});
var UNOBSERVETYPE = messagetype('UNOBSERVE', {
    OBSERVER: functiontype()
});
var GETWORLDMAPTYPE = messagetype('GETWORLDMAP', {});
var GETENVTYPE = messagetype('GETENV', {
    PIPELINEID: stringtype()
});

var WORLDMAPSTATE = { level: createverbosityconstants().DEBUG };

var FRAMEWORKKEYS = {
    DEBUG: true, EXECUTION: true, MAIL: true, HYPERVISOR: true, RENDER: true,
    db: true, VERBOSITY: true, OBSERVERS: true, pipestate: true,
    PIPELINEUSEDKEYS: true, DISPATCHERS: true
};

var PERSISTENTSLICES = { HYPERVISOR: true, db: true };

var PERSISTDEBOUNCE = 500;
var PERSISTMAXDEFER = 2000;
var PERSISTTIMER = null;
var PERSISTMAXTIMER = null;
var PERSISTPENDING = false;

function ISSETTLEDTASK(TASK) { return ISSETTLED(TASK); }

function ISUNUSEDKEY(KEY, ENV) {
    if (FRAMEWORKKEYS[KEY] === true) return false;
    var USEDMAP = ENV && ENV.PIPELINEUSEDKEYS;
    if (USEDMAP) {
	var FOUND = false;
	Object.keys(USEDMAP).forEach(function(PID) { if (FOUND) return; if (USEDMAP[PID] && USEDMAP[PID][KEY] === true) FOUND = true; });
	if (FOUND) return false;
    }
    return true;
}

function CONSOLIDATEENV(ENV) {
    if (!ENV || typeof ENV !== 'object') return ENV;
    var OUT = {};
    Object.keys(ENV).forEach(function(K) { if (!ISUNUSEDKEY(K, ENV)) OUT[K] = ENV[K]; });
    return OUT;
}

function SELECTPERSISTENTSLICES(ENV) {
    if (!ENV || typeof ENV !== 'object') return {};
    var OUT = {};
    Object.keys(ENV).forEach(function(K) { if (PERSISTENTSLICES[K] === true) OUT[K] = ENV[K]; });
    return OUT;
}

function SETINPATH(OBJ, PATH, VALUE) {
    var KEYS = PATH.split('.');
    if (KEYS.length === 0) return VALUE;
    var KEY = KEYS[0];
    var REST = KEYS.slice(1).join('.');
    var NEXTOBJ = OBJ && typeof OBJ === 'object' ? OBJ : {};
    var UPDATEDCHILD = REST ? SETINPATH(NEXTOBJ[KEY], REST, VALUE) : VALUE;
    var NEWOBJ = Array.isArray(NEXTOBJ) ? NEXTOBJ.slice() : Object.keys(NEXTOBJ).reduce(function(ACC, K) { ACC[K] = NEXTOBJ[K]; return ACC; }, {});
    NEWOBJ[KEY] = UPDATEDCHILD;
    return NEWOBJ;
}

function APPLYVALUESET(ENV, UPDATES) {
    return UPDATES.reduce(function(ACC, UPDATE) { return SETINPATH(ACC, UPDATE.PATH, UPDATE.VALUE); }, ENV);
}

function PERSISTENV(ENV) {
    PERSISTPENDING = true;
    if (PERSISTTIMER) { clearTimeout(PERSISTTIMER); PERSISTTIMER = null; }
    PERSISTTIMER = setTimeout(function() {
	PERSISTTIMER = null;
	if (PERSISTMAXTIMER) { clearTimeout(PERSISTMAXTIMER); PERSISTMAXTIMER = null; }
	DOPERSIST(ENV);
    }, PERSISTDEBOUNCE);
    if (!PERSISTMAXTIMER) {
	PERSISTMAXTIMER = setTimeout(function() {
	    PERSISTMAXTIMER = null;
	    if (PERSISTPENDING) { if (PERSISTTIMER) { clearTimeout(PERSISTTIMER); PERSISTTIMER = null; } DOPERSIST(ENV); }
	}, PERSISTMAXDEFER);
    }
}

function DOPERSIST(ENV) {
    if (!PERSISTPENDING) return;
    PERSISTPENDING = false;
    var PAYLOAD = SELECTPERSISTENTSLICES(ENV);
    var STOREFN = (typeof DBSTORE === 'function') ? DBSTORE : (typeof DB_STORE === 'function' ? DB_STORE : function() { return Promise.resolve(true); });
    var RUNCALL = function() {
	STOREFN('actor:state:env', PAYLOAD).then(function(SUCCESS) {
	    if (SUCCESS === false) logwarn(ENV, '[WORLDMAPACTOR]', 'STATE PERSIST FAILED');
	}).catch(function(E) { logwarn(ENV, '[WORLDMAPACTOR]', 'STATE PERSIST FAILED:', E); });
    };
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
	try { window.requestIdleCallback(RUNCALL, { timeout: 500 }); return; } catch (e) {  }
    }
    setTimeout(RUNCALL, 0);
}

function RECOVERENV() {
    logdebug({}, '[WORLDMAPACTOR]', 'RECOVERENV START');
    var RESTOREFN = (typeof DBRESTORE === 'function') ? DBRESTORE : (typeof DB_RESTORE === 'function' ? DB_RESTORE : function() { return Promise.resolve(null); });
    return RESTOREFN('actor:state:env').then(function(SAVED) {
	if (SAVED !== null && SAVED !== undefined) { loginfo(SAVED, '[WORLDMAPACTOR]', 'RECOVERENV RESTORED ENV'); return CONSOLIDATEENV(SAVED); }
	loginfo({}, '[WORLDMAPACTOR]', 'RECOVERENV NO SAVED ENV, USING EMPTY CONTAINER');
	return {};
    });
}

function WORLDMAPBEHAVIORUPDATE(ENV, ARGS) {
    if (!ARGS.UPDATES || !Array.isArray(ARGS.UPDATES)) {
	logwarn(ENV, '[WORLDMAPACTOR]', 'UPDATE MISSING UPDATES ARRAY');
	return ENV;
    }
    var MERGED = APPLYVALUESET(ENV, ARGS.UPDATES);
    var NEWENV = CONSOLIDATEENV(MERGED);
    (NEWENV.OBSERVERS || []).forEach(function(OBSERVER) {
	try { OBSERVER(NEWENV); } catch (ERR) { logwarn(NEWENV, '[WORLDMAPACTOR]', 'OBSERVER NOTIFICATION FAILED:', ERR); }
    });
    PERSISTENV(NEWENV);
    return NEWENV;
}

function WORLDMAPBEHAVIORUPDATEFN(ENV, ARGS) {
    var RESULT = ARGS.FN(ENV);
    if (RESULT === undefined) RESULT = ENV;
    var NEXTENV = CONSOLIDATEENV(RESULT);
    (NEXTENV.OBSERVERS || []).forEach(function(OBSERVER) {
	try { OBSERVER(NEXTENV); } catch (ERR) { logwarn(NEXTENV, '[WORLDMAPACTOR]', 'OBSERVER NOTIFICATION FAILED:', ERR); }
    });
    PERSISTENV(NEXTENV);
    return NEXTENV;
}

function WORLDMAPBEHAVIOROBSERVE(ENV, ARGS) {
    var NEWOBSERVERS = (ENV.OBSERVERS || []).concat([ARGS.OBSERVER]);
    return SETINPATH(ENV, 'OBSERVERS', NEWOBSERVERS);
}

function WORLDMAPBEHAVIORUNOBSERVE(ENV, ARGS) {
    var FILTERED = (ENV.OBSERVERS || []).filter(function(OBS) { return OBS !== ARGS.OBSERVER; });
    return SETINPATH(ENV, 'OBSERVERS', FILTERED);
}

function WORLDMAPBEHAVIORGETENV(ENV, ARGS) {
    return { ENV: ENV, RESPONSE: ENV };
}

REGISTERACTORMESSAGE('WORLDMAPACTOR', UPDATETYPE,
		     WORLDMAPBEHAVIORUPDATE);

REGISTERACTORMESSAGE('WORLDMAPACTOR', UPDATEFNTYPE,
		     WORLDMAPBEHAVIORUPDATEFN);

REGISTERACTORMESSAGE('WORLDMAPACTOR', OBSERVETYPE,
		     WORLDMAPBEHAVIOROBSERVE);

REGISTERACTORMESSAGE('WORLDMAPACTOR', UNOBSERVETYPE,
		     WORLDMAPBEHAVIORUNOBSERVE);

REGISTERACTORMESSAGE('WORLDMAPACTOR', GETWORLDMAPTYPE,
		     WORLDMAPBEHAVIORGETENV);

REGISTERACTORMESSAGE('WORLDMAPACTOR', GETENVTYPE,
		     WORLDMAPBEHAVIORGETENV);

var WORLDMAPBEHAVIOR = makebehaviour('WORLDMAPACTOR');

REGISTERDISPATCH('WORLDMAPACTOR', WORLDMAPBEHAVIOR);

REGISTERACTORSTATE('WORLDMAPACTOR', {});

function STARTWORLDMAPACTOR(OPTIONS) {
    if (OPTIONS !== undefined) {
	var LVL = verbositylevel(OPTIONS);
	if (LVL !== undefined) {
	    WORLDMAPSTATE = { level: LVL };
	    var ENVFORVERBOSITY = GETACTORSTATE('WORLDMAPACTOR');
	    if (ENVFORVERBOSITY) SETACTORSTATE('WORLDMAPACTOR', SETINPATH(ENVFORVERBOSITY, 'VERBOSITY', LVL));
	}
    }
    var CURRENTENV = GETACTORSTATE('WORLDMAPACTOR') || {};
    return RECOVERENV().then(function(SAVED) {
	SETACTORSTATE('WORLDMAPACTOR', SAVED);
	return SAVED;
    }).catch(function(ERR) {
	logwarn(CURRENTENV, '[WORLDMAPACTOR]', 'STATE RESTORE FAILED:', ERR);
	return CURRENTENV;
    });
}

function SENDWORLDMAPPATCH(PATCH, RESPONSESPEC) {
    if (PATCH && PATCH.UPDATES) {
	var TAG = GENERATETAG();
	SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: PATCH.UPDATES }, TAG, 'system', RESPONSESPEC);
    }
}

function UPDATEWORLDMAPFN(FN, RESPONSESPEC) {
    var TAG = GENERATETAG();
    SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATEFN', { FN: FN }, TAG, 'system', RESPONSESPEC);
}

function GETWORLDMAP(RESPONSESPEC) {
    var TAG = GENERATETAG();
    SENDINSTRUCTION('WORLDMAPACTOR', 'GETWORLDMAP', {}, TAG, 'system', RESPONSESPEC);
}

var createinitialworldmap = function(envoverrides) {
    envoverrides = envoverrides !== undefined ? envoverrides : {};
    var baseenv = {
	locale: (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en',
	theme: 'dark',
	dpr: (typeof window !== 'undefined' && window.devicePixelRatio) || 1,
	breakpoint: 'desktop'
    };
    var env = Object.keys(envoverrides).reduce(function(acc, k) {
	acc[k] = envoverrides[k];
	return acc;
    }, baseenv);
    return {
	env: env,
	entropy: { seed: null, bits: 0, iscomplete: false },
	transit: { inputs: {}, outputs: {} },
	data: {},
	layout: { currenttemplate: 'default', isloading: false, error: null, activestage: null, progress: 0, messages: [] }
    };
};

var updateworldmap = function(update) {
    if (typeof update === 'function') {
	return UPDATEWORLDMAPFN(update);
    }
    return SENDWORLDMAPPATCH(update);
};

var select = function(selectorfn) { return function(state) { return selectorfn(state); }; };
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

REGISTERMESSAGETYPE(APIRESULTTYPE);
REGISTERMESSAGETYPE(FETCHRESULTTYPE);

REGISTERRESPONSETYPE('APIRESULT');
REGISTERRESPONSETYPE('FETCHRESULT');

var APIDEBUGSITEREF = { current: [] };
function REGISTERAPIDEBUGSITE(id, endpoint) {
    APIDEBUGSITEREF.current.push(Object.freeze({ ID: String(id), ENDPOINT: String(endpoint) }));
}
function EMITAPIDEBUG(ENV, ARGS, PHASE, STATUS, BYTES) {
    if (typeof SENDINSTRUCTION !== 'function' || !ACTORTYPEBOUND('DEBUGACTOR', 'LOGLINE')) return;
    try {
	var SITE = String(ARGS.ROUTE || ARGS.ENDPOINT || '');
	SENDINSTRUCTION('DEBUGACTOR', 'LOGLINE', {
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
	if (typeof ARGS.ROUTE !== 'string' || ARGS.ROUTE === '') throw new Error('ROUTE_ABSENT');
	var ISDIRECT = ARGS.ROUTE.charAt(0) === '/';
	if (ISDIRECT) {
	    var TRIMMED = AUTHURL.charAt(AUTHURL.length - 1) === '/'
		? AUTHURL.slice(0, AUTHURL.length - 1)
		: AUTHURL;
	    URL = TRIMMED + ARGS.ROUTE;
	    SENDPAYLOAD = {};
	    Object.keys(ARGS.PAYLOAD || {}).forEach(function(K) { SENDPAYLOAD[K] = ARGS.PAYLOAD[K]; });
	} else {
	    URL = AUTHURL;
	    var ROUTERURL = APICONSTANTS.ROUTERURL || '';
	    var ROUTER = (typeof ARGS.ROUTER === 'string' && ARGS.ROUTER !== '') ? ARGS.ROUTER : ROUTERURL;
	    if (ROUTER === '') throw new Error('ROUTER_URL_ABSENT');
	    SENDPAYLOAD = {};
	    Object.keys(ARGS.PAYLOAD || {}).forEach(function(K) { SENDPAYLOAD[K] = ARGS.PAYLOAD[K]; });
	    SENDPAYLOAD.router = ROUTER;
	    SENDPAYLOAD.route = ARGS.ROUTE;
	}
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

var INITOVERLAYTYPE = messagetype('INITOVERLAY', {});
var SHOWTYPE = messagetype('SHOW', {
    ERROR: objecttype(),
    CONTINUATION: optionaltype(objecttype())
});
var HIDETYPE = messagetype('HIDE', {});
var LOGLINETYPE = messagetype('LOGLINE', {
    LEVEL: stringtype(),
    MESSAGE: stringtype(),
    DATA: optionaltype(objecttype()),
    TIMESTAMP: numbertype(),
    PREFIX: optionaltype(stringtype()),
    ITEMS: optionaltype(arraytype())
});
var RECOVERTYPE = messagetype('RECOVER', {});
var GETLOGSTYPE = messagetype('GETLOGS', {});

function DEBUGACTORSHOWTYPENAME() { return 'SHOW'; }

SETBATCHWINDOW('LOGLINE', 250);

var DEBUGLOGSMAX = 200;

var DEBUGLOGSMIRROR = [];
var DEBUGLOGDATAMAX = 2048;
var DEBUGSLICEUPDATEDEBOUNCE = 500;
var DEBUGSLICEUPDATETIMER = null;
var DEBUGSLICEUPDATEENV = null;

function TRUNCATELOGDATA(DATA) {
    if (DATA === null || DATA === undefined) return DATA;
    if (typeof DATA !== 'object') {
	if (typeof DATA === 'string' && DATA.length > DEBUGLOGDATAMAX) return DATA.slice(0, DEBUGLOGDATAMAX) + '…[truncated]';
	return DATA;
    }
    var SERIALIZED;
    try { SERIALIZED = JSON.stringify(DATA); } catch (e) { return '[UNSERIALIZABLE]'; }
    if (SERIALIZED.length <= DEBUGLOGDATAMAX) return DATA;
    return { TRUNCATED: true, ORIGINALLENGTH: SERIALIZED.length, PREVIEW: SERIALIZED.slice(0, 512) + '…' };
}

function SCHEDULEDEBUGSLICEUPDATE(ENV) {
    DEBUGSLICEUPDATEENV = ENV;
    if (DEBUGSLICEUPDATETIMER) return;
    DEBUGSLICEUPDATETIMER = setTimeout(function() {
	DEBUGSLICEUPDATETIMER = null;
	var TARGETENV = DEBUGSLICEUPDATEENV;
	DEBUGSLICEUPDATEENV = null;
	if (!TARGETENV) return;
	var SLICE = TARGETENV.DEBUG;
	if (!SLICE) return;
	SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
	    UPDATES: [{ PATH: 'DEBUG', VALUE: SLICE }]
	}, GENERATETAG(), 'DEBUGACTOR');
    }, DEBUGSLICEUPDATEDEBOUNCE);
}

function GETCTX(ERROR, CONT) {
    var ENV = (CONT && CONT.ENVSNAPSHOT) ||
	(CONT && CONT.OPTIONS && CONT.OPTIONS.CONTEXT && CONT.OPTIONS.CONTEXT.ENV) || {};
    return {
	PIPELINEID: ENV.PIPELINEID || ENV.AGENTID ||
	    (ERROR && ERROR.DIAGNOSTIC && ERROR.DIAGNOSTIC.PIPELINEID) || 'UNKNOWNPIPELINE',
	PATH: [
	    (ERROR && ERROR.DIAGNOSTIC && ERROR.DIAGNOSTIC.PIPELINESTAGE) || 'UNKNOWNSTAGE',
	    (ERROR && ERROR.DIAGNOSTIC && ERROR.DIAGNOSTIC.BLOCKID) ||
		(ERROR && ERROR.DIAGNOSTIC && ERROR.DIAGNOSTIC.ELEMENTID) || 'UNKNOWNELEMENT'
	],
	ELEMENTID: (ERROR && ERROR.DIAGNOSTIC && ERROR.DIAGNOSTIC.BLOCKID) ||
	    (ERROR && ERROR.DIAGNOSTIC && ERROR.DIAGNOSTIC.ELEMENTID) || 'UNKNOWNELEMENT'
    };
}

function BTN(TEXT, STYLE, ONCLICK) {
    var B = document.createElement('button');
    B.textContent = TEXT;
    B.style.cssText = 'border:none; padding:10px 20px; cursor:pointer; font-weight:bold; margin-left:20px; ' + STYLE;
    B.onclick = ONCLICK;
    return B;
}

function ENSUREOVERLAY(DEBUGSLICE) {
    if (!DEBUGSLICE.OVERLAY) {
	var OVERLAY = document.getElementById('debugoverlay');
	if (!OVERLAY) {
	    OVERLAY = document.createElement('div');
	    OVERLAY.id = 'debugoverlay';
	    OVERLAY.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.95);z-index:10000;display:none;overflow:hidden;';
	    document.body.appendChild(OVERLAY);
	}
	DEBUGSLICE.OVERLAY = OVERLAY;
    }
    return DEBUGSLICE.OVERLAY;
}

function ENSUREDEBUGSLICE(ENV) {
    return ENSUREENVSLICE(ENV, 'debug', function() {
	return {
	    OVERLAY: null,
	    CURRENTCONTINUATION: null,
	    OVERLAYVISIBLE: false,
	    CCCSTATE: { CURRENTCONTINUATION: null },
	    GLOBALLISTENERSINSTALLED: false,
	    LOGS: [],
	    LOGFILTER: 'all',
	    LOGSMAX: DEBUGLOGSMAX,
	    LOGVIEWERAUTO: true
	};
    });
}

function BUILDLOGVIEWERHTML(LOGS, FILTER, AUTO) {
    var FILTERED = LOGS;
    if (FILTER !== 'all') FILTERED = LOGS.filter(function(ENTRY) { return ENTRY.LEVEL === FILTER; });
    var DISPLAY = FILTERED.slice(-200);
    var HTML = '';
    HTML += '<div style="position:absolute;top:0;left:0;right:0;z-index:1;padding:8px 16px;background:#1a1a2e;border-bottom:1px solid #444;">';
    HTML += '<span style="color:#ccc;font-size:13px;">Logs</span>';
    HTML += '<select id="debuglogfilter" style="background:#2d2d44;color:#eee;border:1px solid #555;border-radius:4px;padding:4px 8px;font-size:12px;cursor:pointer;">';
    HTML += '<option value="all"' + (FILTER === 'all' ? ' selected' : '') + '>All</option>';
    HTML += '<option value="error"' + (FILTER === 'error' ? ' selected' : '') + '>Errors</option>';
    HTML += '<option value="warn"' + (FILTER === 'warn' ? ' selected' : '') + '>Warnings</option>';
    HTML += '<option value="info"' + (FILTER === 'info' ? ' selected' : '') + '>Info</option>';
    HTML += '<option value="debug"' + (FILTER === 'debug' ? ' selected' : '') + '>Debug</option>';
    HTML += '</select>';
    HTML += '<label style="color:#aaa;font-size:12px;cursor:pointer;">';
    HTML += '<input type="checkbox" id="debuglogautoscroll"' + (AUTO ? ' checked' : '') + '> Auto-scroll';
    HTML += '</label>';
    HTML += '<button id="debuglogclear" style="background:#d32f2f;color:#fff;border:none;border-radius:4px;padding:4px 12px;cursor:pointer;font-size:12px;">Clear</button>';
    HTML += '<span style="color:#888;font-size:11px;">' + LOGS.length + ' entries</span>';
    HTML += '</div>';
    HTML += '<div id="debugloglist" style="position:absolute;left:0;right:0;bottom:0;top:0;overflow-y:auto;padding:8px 16px;font-family:\'Courier New\',monospace;font-size:12px;line-height:1.5;background:#0a0a12;">';
    if (DISPLAY.length === 0) {
	HTML += '<div style="color:#666;padding:20px;text-align:center;">No logs to display.</div>';
    } else {
	DISPLAY.forEach(function(ENTRY) {
	    var LEVELCLASS = ENTRY.LEVEL || 'info';
	    var COLOR = '#aaa';
	    if (LEVELCLASS === 'error') COLOR = '#ff5555';
	    else if (LEVELCLASS === 'warn') COLOR = '#ffaa33';
	    else if (LEVELCLASS === 'info') COLOR = '#88ccff';
	    else if (LEVELCLASS === 'debug') COLOR = '#888';
	    var TIME = new Date(ENTRY.TIMESTAMP).toLocaleTimeString();
	    var MSG = ENTRY.MESSAGE || '';
	    var PREFIX = ENTRY.PREFIX || '';
	    HTML += '<div style="color:' + COLOR + ';padding:2px 0;border-bottom:1px solid #1a1a2e;word-break:break-all;white-space:pre-wrap;">';
	    HTML += '<span style="color:#666;margin-right:8px;">[' + TIME + ']</span>';
	    if (PREFIX) HTML += '<span style="color:#88aaff;margin-right:8px;">' + PREFIX + '</span>';
	    HTML += '<span>' + MSG + '</span>';
	    if (ENTRY.DATA && typeof ENTRY.DATA === 'object') HTML += ' <span style="color:#666;font-size:10px;margin-left:8px;">' + JSON.stringify(ENTRY.DATA) + '</span>';
	    HTML += '</div>';
	});
    }
    HTML += '</div>';
    return HTML;
}

// the log viewer is a stack, not a flex box: the toolbar sits at the top of the
// panel and the list is drawn underneath it, measured after the markup lands
function POSITIONLOGVIEWER(PANEL) {
    var TOOLBAR = PANEL ? PANEL.firstElementChild : null;
    var LIST = (typeof document !== 'undefined') ? document.getElementById('debugloglist') : null;
    if (TOOLBAR && LIST) LIST.style.top = String(TOOLBAR.offsetHeight) + 'px';
}

function DEBUGBEHAVIORPING(ENV, ARGS) {
    logdebug(ENV, '[DEBUGACTOR]', 'ACTION PING');
    return { ENV: ENV, RESPONSE: true };
}

function DEBUGBEHAVIORINITOVERLAY(ENV, ARGS) {
    logdebug(ENV, '[DEBUGACTOR]', 'ACTION INITOVERLAY');
    var NEXTENV = ENSUREDEBUGSLICE(ENV);
    var DEBUGSLICE = NEXTENV.debug;
    ENSUREOVERLAY(DEBUGSLICE);

    if (!DEBUGSLICE.GLOBALLISTENERSINSTALLED) {
	DEBUGSLICE.GLOBALLISTENERSINSTALLED = true;
	window.addEventListener('error', function(E) {
	    E.preventDefault();
	    logwarn(ENV, '[DEBUGACTOR]', 'GLOBAL WINDOW ERROR CAPTURED:', E.error || E);
	    SENDINSTRUCTION('DEBUGACTOR', 'SHOW', { ERROR: E.error || E, CONTINUATION: null }, null, 'window');
	});
	window.addEventListener('unhandledrejection', function(E) {
	    if (E.reason && E.reason.diagnostic) {
		E.preventDefault();
		logwarn(ENV, '[DEBUGACTOR]', 'GLOBAL UNHANDLED REJECTION CAPTURED:', E.reason);
		SENDINSTRUCTION('DEBUGACTOR', 'SHOW', { ERROR: E.reason, CONTINUATION: E.reason.diagnostic.CONTINUATION || null }, null, 'window');
	    }
	});
    }

    DEBUGSLICE.OVERLAYVISIBLE = false;
    PUBLISHDEBUGSLICE(DEBUGSLICE);

    return { ENV: NEXTENV, RESPONSE: true };
}

function DEBUGBEHAVIORHIDE(ENV, ARGS) {
    logdebug(ENV, '[DEBUGACTOR]', 'ACTION HIDE');
    var NEXTENV = ENSUREDEBUGSLICE(ENV);
    var DEBUGSLICE = NEXTENV.debug;
    if (DEBUGSLICE.OVERLAY) {
	DEBUGSLICE.OVERLAY.style.display = 'none';
	DEBUGSLICE.OVERLAY.innerHTML = '';
    }
    DEBUGSLICE.OVERLAYVISIBLE = false;
    DEBUGSLICE.CCCSTATE.CURRENTCONTINUATION = null;
    DEBUGSLICE.CURRENTCONTINUATION = null;

    PUBLISHDEBUGSLICE(DEBUGSLICE);

    return { ENV: NEXTENV, RESPONSE: NEXTENV };
}

function DEBUGBEHAVIORSHOW(ENV, ARGS) {
    loginfo(ENV, '[DEBUGACTOR]', 'ACTION SHOW DEBUG OVERLAY');
    logdebug(ENV, '[DEBUGACTOR]', 'ACTION SHOW ERROR:', ARGS.ERROR, 'CONTINUATION:', ARGS.CONTINUATION);
    var NEXTENV = ENSUREDEBUGSLICE(ENV);
    var DEBUGSLICE = NEXTENV.debug;
    var OVERLAY = ENSUREOVERLAY(DEBUGSLICE);
    OVERLAY.style.paddingBottom = '40vh';

    OVERLAY.innerHTML = formatdebugtrace(
	ARGS.ERROR,
	(ARGS.ERROR && ARGS.ERROR.DIAGNOSTIC && ARGS.ERROR.DIAGNOSTIC.DEBUGTRACE) || []
    );

    if (ARGS.ERROR && ARGS.ERROR.diagnostic && Array.isArray(ARGS.ERROR.diagnostic.table)) {
	var ASSERTTABLEHTML = '<div class="assertion-table" style="margin-top:20px;font-family:monospace;font-size:13px;">'
	    + '<h4 style="color:#ff5555;margin:0 0 8px;">Assertion table</h4>'
	    + '<table style="width:100%;border-collapse:collapse;">'
	    + '<thead><tr><th style="text-align:left;padding:4px;border-bottom:1px solid #444;">desc</th>'
	    + '<th style="text-align:left;padding:4px;border-bottom:1px solid #444;">ok</th>'
	    + '<th style="text-align:left;padding:4px;border-bottom:1px solid #444;">values</th></tr></thead>'
	    + '<tbody>'
	    + ARGS.ERROR.diagnostic.table.map(function(ROW) {
		return '<tr>'
		    + '<td style="padding:4px;border-bottom:1px solid #222;">' + (ROW.desc || '') + '</td>'
		    + '<td style="padding:4px;border-bottom:1px solid #222;color:' + (ROW.ok ? '#33cc33' : '#ff5555') + ';">' + (ROW.ok ? 'OK' : 'FAIL') + '</td>'
		    + '<td style="padding:4px;border-bottom:1px solid #222;">' + JSON.stringify(ROW.values || {}) + '</td>'
		    + '</tr>';
            }).join('')
	    + '</tbody></table></div>';
	OVERLAY.insertAdjacentHTML('beforeend', ASSERTTABLEHTML);
    }

    var LOGVIEWERHTML = BUILDLOGVIEWERHTML(DEBUGSLICE.LOGS || [], DEBUGSLICE.LOGFILTER || 'all', DEBUGSLICE.LOGVIEWERAUTO !== false);
    var LOGPANEL = document.createElement('div');
    LOGPANEL.id = 'debuglogpanel';
    LOGPANEL.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:40vh;border-top:1px solid #444;background:rgba(0,0,0,0.8);font-family:\'Courier New\',monospace;font-size:12px;color:#eee;overflow:hidden;';
    LOGPANEL.innerHTML = LOGVIEWERHTML;
    OVERLAY.appendChild(LOGPANEL);
    POSITIONLOGVIEWER(LOGPANEL);

    var ACTIONS = document.createElement('div');
    ACTIONS.style.cssText = 'position:fixed;bottom:40px;right:40px;';

    if (ARGS.CONTINUATION) {
	var CTX = GETCTX(ARGS.ERROR, ARGS.CONTINUATION);
	ACTIONS.appendChild(BTN('RETRY STAGE', 'background:#00ff00;color:#000;', function() {
	    logdebug(ENV, '[DEBUGACTOR]', 'RETRYING STAGE:', CTX);
	    OVERLAY.style.display = 'none';
	    OVERLAY.innerHTML = '';
	    SENDINSTRUCTION('EXECUTIONACTOR', 'CCCRETRY', { PIPELINEID: CTX.PIPELINEID, PATH: CTX.PATH, ELEMENTID: CTX.ELEMENTID, CONTINUATION: ARGS.CONTINUATION }, null, 'DEBUGACTOR');
	}));
	ACTIONS.appendChild(BTN('CONTINUE', 'background:#4488ff;color:#fff;', function() {
	    logdebug(ENV, '[DEBUGACTOR]', 'CONTINUING STAGE:', CTX);
	    OVERLAY.style.display = 'none';
	    OVERLAY.innerHTML = '';
	    SENDINSTRUCTION('EXECUTIONACTOR', 'CCCCONTINUE', { PIPELINEID: CTX.PIPELINEID, PATH: CTX.PATH, ELEMENTID: CTX.ELEMENTID, CONTINUATION: ARGS.CONTINUATION }, null, 'DEBUGACTOR');
	}));
    }

    ACTIONS.appendChild(BTN('ABORT', 'background:#ff5555;color:#fff;', function() {
	var ABORTCTX = ARGS.CONTINUATION ? GETCTX(null, ARGS.CONTINUATION) : { PIPELINEID: 'unknownpipeline', PATH: ['unknownstage', 'unknownelement'], ELEMENTID: 'unknownelement' };
	logdebug(ENV, '[DEBUGACTOR]', 'ABORTING STAGE:', ABORTCTX);
	OVERLAY.style.display = 'none';
	OVERLAY.innerHTML = '';
	SENDINSTRUCTION('EXECUTIONACTOR', 'CCCABORT', { PIPELINEID: ABORTCTX.PIPELINEID, PATH: ABORTCTX.PATH, ELEMENTID: ABORTCTX.ELEMENTID, CONTINUATION: ARGS.CONTINUATION }, null, 'DEBUGACTOR');
    }));

    OVERLAY.appendChild(ACTIONS);
    OVERLAY.style.display = 'block';

    DEBUGSLICE.OVERLAYVISIBLE = true;
    DEBUGSLICE.CCCSTATE.CURRENTCONTINUATION = ARGS.CONTINUATION || null;
    DEBUGSLICE.CURRENTCONTINUATION = ARGS.CONTINUATION || null;

    PUBLISHDEBUGSLICE(DEBUGSLICE);

    setTimeout(function() {
	var FILTERSELECT = document.getElementById('debuglogfilter');
	var CLEARBTN = document.getElementById('debuglogclear');
	var AUTOCHECK = document.getElementById('debuglogautoscroll');
	if (FILTERSELECT) {
	    FILTERSELECT.addEventListener('change', function() {
		DEBUGSLICE.LOGFILTER = FILTERSELECT.value;
		var PANEL = document.getElementById('debuglogpanel');
		if (PANEL) { PANEL.innerHTML = BUILDLOGVIEWERHTML(DEBUGSLICE.LOGS || [], DEBUGSLICE.LOGFILTER, DEBUGSLICE.LOGVIEWERAUTO !== false); POSITIONLOGVIEWER(PANEL); }
		SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'DEBUG', VALUE: DEBUGSLICE }] }, GENERATETAG(), 'DEBUGACTOR');
	    });
	}
	if (CLEARBTN) {
	    CLEARBTN.addEventListener('click', function() {
		DEBUGSLICE.LOGS = [];
		var PANEL = document.getElementById('debuglogpanel');
		if (PANEL) { PANEL.innerHTML = BUILDLOGVIEWERHTML([], DEBUGSLICE.LOGFILTER || 'all', DEBUGSLICE.LOGVIEWERAUTO !== false); POSITIONLOGVIEWER(PANEL); }
		SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'DEBUG', VALUE: DEBUGSLICE }] }, GENERATETAG(), 'DEBUGACTOR');
	    });
	}
	if (AUTOCHECK) {
	    AUTOCHECK.addEventListener('change', function() {
		DEBUGSLICE.LOGVIEWERAUTO = AUTOCHECK.checked;
		if (DEBUGSLICE.LOGVIEWERAUTO) {
		    var LIST = document.getElementById('debugloglist');
		    if (LIST) LIST.scrollTop = LIST.scrollHeight;
		}
		SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'DEBUG', VALUE: DEBUGSLICE }] }, GENERATETAG(), 'DEBUGACTOR');
	    });
	}
    }, 100);

    return { ENV: NEXTENV, RESPONSE: NEXTENV };
}

function DEBUGBEHAVIORLOGLINE(ENV, ARGS) {
    logdebug(ENV, '[DEBUGACTOR]', 'ACTION LOGLINE:', ARGS.MESSAGE || ('batch[' + (ARGS.ITEMS ? ARGS.ITEMS.length : 1) + ']'));
    var NEXTENV = ENSUREDEBUGSLICE(ENV);
    var DEBUGSLICE = NEXTENV.debug;

    var INCOMING = [];
    if (Array.isArray(ARGS.ITEMS)) {
	ARGS.ITEMS.forEach(function(IT) {
	    var SAFEIT = IT || {};
	    INCOMING.push({
		LEVEL: SAFEIT.LEVEL || 'info',
		MESSAGE: SAFEIT.MESSAGE || '',
		DATA: TRUNCATELOGDATA(SAFEIT.DATA || null),
		TIMESTAMP: SAFEIT.TIMESTAMP || Date.now(),
		PREFIX: SAFEIT.PREFIX || ''
	    });
	});
    } else {
	INCOMING.push({
	    LEVEL: ARGS.LEVEL || 'info',
	    MESSAGE: ARGS.MESSAGE || '',
	    DATA: TRUNCATELOGDATA(ARGS.DATA || null),
	    TIMESTAMP: ARGS.TIMESTAMP || Date.now(),
	    PREFIX: ARGS.PREFIX || ''
	});
    }

    if (!DEBUGSLICE.LOGS) DEBUGSLICE.LOGS = [];
    INCOMING.forEach(function(ENTRY) { DEBUGSLICE.LOGS.push(ENTRY); });
    INCOMING.forEach(function(ENTRY) { DEBUGLOGSMIRROR.push(ENTRY); });
    if (DEBUGLOGSMIRROR.length > DEBUGLOGSMAX) {
	DEBUGLOGSMIRROR = DEBUGLOGSMIRROR.slice(-DEBUGLOGSMAX);
    }

    var CAP = DEBUGSLICE.LOGSMAX || DEBUGLOGSMAX;
    if (DEBUGSLICE.LOGS.length > CAP) {
	DEBUGSLICE.LOGS = DEBUGSLICE.LOGS.slice(-CAP);
    }

    if (DEBUGSLICE.OVERLAYVISIBLE && DEBUGSLICE.OVERLAY) {
	var LOGPANEL = document.getElementById('debuglogpanel');
	if (LOGPANEL) {
	    var CURRENTFILTER = DEBUGSLICE.LOGFILTER || 'all';
	    var AUTO = DEBUGSLICE.LOGVIEWERAUTO !== false;
	    LOGPANEL.innerHTML = BUILDLOGVIEWERHTML(DEBUGSLICE.LOGS, CURRENTFILTER, AUTO);
	    POSITIONLOGVIEWER(LOGPANEL);
	    if (AUTO) {
		var LIST = document.getElementById('debugloglist');
		if (LIST) LIST.scrollTop = LIST.scrollHeight;
	    }
	}
    }
    SCHEDULEDEBUGSLICEUPDATE(NEXTENV);

    return { ENV: NEXTENV, RESPONSE: { stored: true } };
}

function DEBUGBEHAVIORRECOVER(ENV, ARGS) {
    logdebug(ENV, '[DEBUGACTOR]', 'ACTION RECOVER DEBUG STATE');
    return DBRESTORE('actor:state:debug').then(function(SAVED) {
	var NEWDEBUG = (SAVED !== null && SAVED !== undefined) ? SAVED : {
	    OVERLAY: null,
	    CURRENTCONTINUATION: null,
	    OVERLAYVISIBLE: false,
	    CCCSTATE: { CURRENTCONTINUATION: null },
	    GLOBALLISTENERSINSTALLED: false,
	    LOGS: [],
	    LOGFILTER: 'all',
	    LOGSMAX: DEBUGLOGSMAX,
	    LOGVIEWERAUTO: true
	};
	var NEXTENV = {};
	Object.keys(ENV).forEach(function(K) { NEXTENV[K] = ENV[K]; });
	NEXTENV.DEBUG = NEWDEBUG;
	SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
	    UPDATES: [{ PATH: 'DEBUG', VALUE: NEWDEBUG }]
	}, GENERATETAG(), 'DEBUGACTOR');
	return NEXTENV;
    }).catch(function(E) {
	logwarn(ENV, '[DEBUGACTOR]', 'STATE RESTORE FAILED:', E);
	return ENV;
    });
}

REGISTERACTORMESSAGE('DEBUGACTOR', PINGTYPE,
		     DEBUGBEHAVIORPING);

REGISTERACTORMESSAGE('DEBUGACTOR', INITOVERLAYTYPE,
		     DEBUGBEHAVIORINITOVERLAY);

REGISTERACTORMESSAGE('DEBUGACTOR', HIDETYPE,
		     DEBUGBEHAVIORHIDE);

REGISTERACTORMESSAGE('DEBUGACTOR', SHOWTYPE,
		     DEBUGBEHAVIORSHOW);

REGISTERACTORMESSAGE('DEBUGACTOR', LOGLINETYPE,
		     DEBUGBEHAVIORLOGLINE);

REGISTERACTORMESSAGE('DEBUGACTOR', RECOVERTYPE,
		     DEBUGBEHAVIORRECOVER);

REGISTERACTORMESSAGE('DEBUGACTOR', GETLOGSTYPE,
		     DEBUGBEHAVIORGETLOGS);

function DEBUGBEHAVIORGETLOGS(ENV, ARGS) {
    var NEXTENV = ENSUREDEBUGSLICE(ENV);
    var DEBUGSLICE = NEXTENV.debug;
    return { ENV: NEXTENV, RESPONSE: { ENTRIES: (DEBUGSLICE.LOGS || []).slice() } };
}

function DEBUGBEHAVIOR(ENV, MESSAGE) {
    var OUT = INVOKEHANDLER('DEBUGACTOR', ENV, MESSAGE);
    if (OUT.matched !== true) return ENV;
    return OUT.result;
}

REGISTERDISPATCH('DEBUGACTOR', DEBUGBEHAVIOR);

function ENQUEUEDEBUGPING(RESPONSESPEC) {
    var TAG = GENERATETAG();
    SENDINSTRUCTION('DEBUGACTOR', 'PING', {}, TAG, 'system', RESPONSESPEC);
}

function ENQUEUEDEBUGRECOVER(RESPONSESPEC) {
    var TAG = GENERATETAG();
    SENDINSTRUCTION('DEBUGACTOR', 'RECOVER', {}, TAG, 'system', RESPONSESPEC);
}

function PUBLISHDEBUGSLICE(SLICE) {
    SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'DEBUG', VALUE: SLICE }] }, GENERATETAG(), 'DEBUGACTOR');
}
var PIPELINELOADEDTYPE = messagetype('PIPELINELOADED', {
    PIPELINEID: stringtype(),
    ENV: optionaltype(objecttype())
});
var ENVUPDATEDTYPE = messagetype('ENVUPDATED', {
    PIPELINEID: stringtype(),
    ENV: objecttype()
});
var GETSTATUSTYPE = messagetype('GETSTATUS', {
    PIPELINEID: optionaltype(stringtype())
});
var EXECUTEELEMENTTYPE = messagetype('EXECUTEELEMENT', {
    PIPELINEID: stringtype(),
    PATH: arraytype(),
    ELEMENTID: stringtype(),
    ENV: objecttype(),
    SIGNATURE: objecttype(),
    EXECUTOR: functiontype(),
    PROPERTIES: optionaltype(objecttype()),
    ASYNC: optionaltype(booleantype()),
    SERIALIZED: optionaltype(objecttype()),
    PROGRAMREF: optionaltype(stringtype()),
    ORIGIN: optionaltype(objecttype()),
    TOKEN: optionaltype(stringtype())
});
var AWAITTASKTYPE = messagetype('AWAITTASK', {
    TASKID: stringtype()
});
var GETTASKSTYPE = messagetype('GETTASKS', {
    PIPELINEID: optionaltype(stringtype()),
    STAGEID: optionaltype(stringtype()),
    ELEMENTID: optionaltype(stringtype()),
    KIND: optionaltype(stringtype())
});
var GETTASKSTATUSTYPE = messagetype('GETTASKSTATUS', {
    TASKID: stringtype()
});
var CANCELTASKTYPE = messagetype('CANCELTASK', {
    TASKID: stringtype()
});
var STOPTASKTYPE = messagetype('STOPTASK', {
    TASKID: stringtype()
});
var CCCABORTTYPE = messagetype('CCCABORT', {
    PIPELINEID: stringtype(),
    PATH: arraytype(),
    ELEMENTID: stringtype(),
    CONTINUATION: optionaltype(objecttype())
});
var CCCCONTINUETYPE = messagetype('CCCCONTINUE', {
    PIPELINEID: stringtype(),
    PATH: arraytype(),
    ELEMENTID: stringtype(),
    CONTINUATION: optionaltype(objecttype())
});
var CCCRETRYTYPE = messagetype('CCCRETRY', {
    PIPELINEID: stringtype(),
    PATH: arraytype(),
    ELEMENTID: stringtype(),
    CONTINUATION: optionaltype(objecttype())
});
var TASKSETTLEDTYPE = messagetype('TASKSETTLED', {
    TASKID: stringtype(),
    STATUS: stringtype(),
    RESULT: anytype(),
    ERROR: optionaltype(objecttype())
});
var REGISTERPIPELINETYPE = messagetype('REGISTERPIPELINE', {
    PIPELINEID: stringtype(),
    DNA: optionaltype(objecttype()),
    ENV: optionaltype(objecttype())
});
var TASKRESULTTYPE = messagetype('TASKRESULT', {});

function EXECUTIONACTORSUBMISSIONTYPES() {
    return { ELEMENT: 'EXECUTEELEMENT', RESPONSE: 'TASKRESULT' };
}

REGISTERMESSAGETYPE(TASKRESULTTYPE);

REGISTERRESPONSETYPE('TASKRESULT');

var TASKHISTORYMAX = 200;

function SANITIZEFORSTATE(VALUE, SEEN) {
    if (VALUE === null || VALUE === undefined) return VALUE;
    if (typeof VALUE === 'function') return '[Function]';
    if (typeof HTMLElement !== 'undefined' && VALUE instanceof HTMLElement) return '[DOMNODE]';
    if (typeof Node !== 'undefined' && VALUE instanceof Node) return '[DOMNODE]';
    if (typeof EventTarget !== 'undefined' && VALUE instanceof EventTarget) return '[EventTarget]';
    if (typeof VALUE !== 'object') return VALUE;
    if (SEEN === undefined) SEEN = [];
    if (SEEN.indexOf(VALUE) !== -1) return '[Circular]';
    SEEN.push(VALUE);
    if (Array.isArray(VALUE)) { var ARR = VALUE.map(function(ITEM) { return SANITIZEFORSTATE(ITEM, SEEN); }); SEEN.pop(); return ARR; }
    var OUT = {};
    Object.keys(VALUE).forEach(function(KEY) { OUT[KEY] = SANITIZEFORSTATE(VALUE[KEY], SEEN); });
    SEEN.pop();
    return OUT;
}

function ENSUREEXECUTIONSLICE(ENV) {
    return ENSUREENVSLICE(ENV, 'execution', function() {
	return { PIPELINES: {}, TASKS: {}, TASKORDER: [], TASKINDEX: {}, TASKCOUNTER: 0, HTMLSNAPSHOT: null };
    });
}

function NEXTTASKID(EXECSLICE) {
    EXECSLICE.TASKCOUNTER = (EXECSLICE.TASKCOUNTER || 0) + 1;
    return 'TASK' + Date.now() + EXECSLICE.TASKCOUNTER + Math.random().toString(36).slice(2, 8);
}

function ISSETTLED(TASK) {
    if (!TASK) return false;
    var S = TASK.STATUS;
    if (S !== 'EXECUTED' && S !== 'FAILED' && S !== 'CANCELLED' && S !== 'STOPPED') return false;
    return (TASK.CONSUMERS || []).length === 0;
}

function SWEEPSETTLEDTASKS(EXECSLICE) {
    if (!EXECSLICE || !EXECSLICE.TASKS) return;
    var KEEP = {};
    var KEEPTASKORDER = [];
    Object.keys(EXECSLICE.TASKS).forEach(function(TID) {
	var T = EXECSLICE.TASKS[TID];
	if (ISSETTLED(T)) {
	    EXECSLICE.TASKINDEX[TID] = { TASKID: T.TASKID, KIND: T.KIND, PIPELINEID: T.PIPELINEID, ELEMENTID: T.ELEMENTID, PARENTTASKID: T.PARENTTASKID, STATUS: T.STATUS, ORIGIN: T.ORIGIN, PROGRAMREF: T.PROGRAMREF };
	} else {
	    KEEP[TID] = T;
	    KEEPTASKORDER.push(TID);
	}
    });
    EXECSLICE.TASKS = KEEP;
    EXECSLICE.TASKORDER = KEEPTASKORDER;
}

function REMOVETASKFROMHISTORY(EXECSLICE, TASKID) {
    var T = EXECSLICE.TASKS[TASKID];
    if (T) {
	EXECSLICE.TASKINDEX[TASKID] = { TASKID: T.TASKID, KIND: T.KIND, PIPELINEID: T.PIPELINEID, ELEMENTID: T.ELEMENTID, PARENTTASKID: T.PARENTTASKID, STATUS: T.STATUS, ORIGIN: T.ORIGIN, PROGRAMREF: T.PROGRAMREF };
	delete EXECSLICE.TASKS[TASKID];
    }
    EXECSLICE.TASKORDER = (EXECSLICE.TASKORDER || []).filter(function(ID) { return ID !== TASKID; });
}

function TRIMTASKORDER(EXECSLICE) {
    function STEP() {
	if (EXECSLICE.TASKORDER.length <= TASKHISTORYMAX) return null;
	var OLDEST = EXECSLICE.TASKORDER.shift();
	if (EXECSLICE.TASKS[OLDEST]) REMOVETASKFROMHISTORY(EXECSLICE, OLDEST);
	return STEP;
    }
    return trampoline(STEP)();
}

function MAKETASK(EXECSLICE, DESCRIPTOR) {
    var TASKID = NEXTTASKID(EXECSLICE);
    var TASK = {
	TASKID: TASKID,
	KIND: 'element',
	PIPELINEID: DESCRIPTOR.PIPELINEID || null,
	ELEMENTID: DESCRIPTOR.ELEMENTID || null,
	PARENTTASKID: null,
	CHILDTASKIDS: [],
	STATUS: 'WAITING',
	SERIALIZED: DESCRIPTOR.SERIALIZED || null,
	PROGRAMREF: DESCRIPTOR.PROGRAMREF || null,
	ORIGIN: DESCRIPTOR.ORIGIN || null,
	TOKEN: DESCRIPTOR.TOKEN || null,
	STAGEPATH: DESCRIPTOR.STAGEPATH || null,
	CONSUMERS: [],
	RESULT: null,
	ERROR: null,
	SETTLE_SIGNAL: { PROMISE: null, RESOLVE: null }
    };
    TASK.SETTLE_SIGNAL.PROMISE = new Promise(function(RESOLVE) {
	TASK.SETTLE_SIGNAL.RESOLVE = RESOLVE;
    });
    EXECSLICE.TASKS[TASKID] = TASK;
    if (!EXECSLICE.TASKORDER) EXECSLICE.TASKORDER = [];
    EXECSLICE.TASKORDER.push(TASKID);
    TRIMTASKORDER(EXECSLICE);
    logdebug(EXECSLICE, '[EXECUTIONACTOR]', 'MAKETASK CREATED ELEMENT TASK:', TASKID, 'PIPELINEID:', TASK.PIPELINEID, 'ELEMENTID:', TASK.ELEMENTID);
    return TASK;
}

function CANCELTASK(EXECSLICE, TASKID) {
    var TASK = EXECSLICE.TASKS[TASKID];
    if (!TASK) return;
    logdebug(EXECSLICE, '[EXECUTIONACTOR]', 'CANCELTASK CANCELLING TASK:', TASKID);
    TASK.STATUS = 'CANCELLED';
    (TASK.CHILDTASKIDS || []).forEach(function(CHILDID) { CANCELTASK(EXECSLICE, CHILDID); });
    var ERR = { ERROR: 'Task cancelled: ' + TASKID };
    (TASK.CONSUMERS || []).forEach(function(CONSUMER) { SENDRESPONSE(CONSUMER.SENDER, CONSUMER.TAG, ERR, 'EXECUTIONACTOR'); });
    TASK.CONSUMERS = [];
    TASK.RESULT = null;
    TASK.ERROR = null;
    if (TASK.SETTLE_SIGNAL && TASK.SETTLE_SIGNAL.RESOLVE) {
	TASK.SETTLE_SIGNAL.RESOLVE({ STATUS: 'CANCELLED', RESULT: null, ERROR: { message: 'Task cancelled: ' + TASKID } });
	TASK.SETTLE_SIGNAL.RESOLVE = null;
    }
}

function STOPTASK(EXECSLICE, TASKID) {
    var TASK = EXECSLICE.TASKS[TASKID];
    if (!TASK) return;
    logdebug(EXECSLICE, '[EXECUTIONACTOR]', 'STOPTASK STOPPING TASK:', TASKID);
    TASK.STATUS = 'STOPPED';
    var ERR = { ERROR: 'Task stopped: ' + TASKID };
    (TASK.CONSUMERS || []).forEach(function(CONSUMER) { SENDRESPONSE(CONSUMER.SENDER, CONSUMER.TAG, ERR, 'EXECUTIONACTOR'); });
    TASK.CONSUMERS = [];
    TASK.RESULT = null;
    TASK.ERROR = null;
    if (TASK.SETTLE_SIGNAL && TASK.SETTLE_SIGNAL.RESOLVE) {
	TASK.SETTLE_SIGNAL.RESOLVE({ STATUS: 'STOPPED', RESULT: null, ERROR: { message: 'Task stopped: ' + TASKID } });
	TASK.SETTLE_SIGNAL.RESOLVE = null;
    }
}

function ENSUREPIPELINE(EXECSLICE, PIPELINEID) {
    if (!EXECSLICE.PIPELINES[PIPELINEID]) {
	EXECSLICE.PIPELINES[PIPELINEID] = { STATUS: 'running', ENV: {}, DNA: null, USESELEMENTSNAPSHOTS: false };
    }
    return EXECSLICE.PIPELINES[PIPELINEID];
}

function SENDEXECUTIONUPDATE(EXECSLICE) {
    SWEEPSETTLEDTASKS(EXECSLICE);
    SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
	UPDATES: [{ PATH: 'EXECUTION', VALUE: EXECSLICE }]
    }, GENERATETAG(), 'EXECUTIONACTOR');
}

function EXECUTIONBEHAVIORPIPELINELOADED(ENV, ARGS) {
    loginfo(ENV, '[EXECUTIONACTOR]', 'ACTION PIPELINELOADED:', ARGS.PIPELINEID);
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    var PIPELINE = ENSUREPIPELINE(EXECSLICE, ARGS.PIPELINEID);
    if (ARGS.ENV && Object.keys(ARGS.ENV).length > 0) PIPELINE.ENV = ARGS.ENV;
    PIPELINE.STATUS = 'running';
    SENDEXECUTIONUPDATE(EXECSLICE);
    return NEXTENV;
}

function EXECUTIONBEHAVIORENVUPDATED(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    var P3 = ENSUREPIPELINE(EXECSLICE, ARGS.PIPELINEID);
    P3.ENV = SANITIZEFORSTATE(ARGS.ENV || {});
    SENDEXECUTIONUPDATE(EXECSLICE);
    return NEXTENV;
}

function EXECUTIONBEHAVIORGETSTATUS(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    var STATUS = ARGS.PIPELINEID ? (EXECSLICE.PIPELINES[ARGS.PIPELINEID] || null) : EXECSLICE.PIPELINES;
    return { ENV: NEXTENV, RESPONSE: STATUS };
}

function EXECUTIONBEHAVIOREXECUTEELEMENT(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    logdebug(ENV, '[EXECUTIONACTOR]', 'ACTION EXECUTEELEMENT ELEMENT:', ARGS.ELEMENTID, 'PIPELINE:', ARGS.PIPELINEID, 'PATH:', ARGS.PATH);
    var TASK = MAKETASK(EXECSLICE, {
	KIND: 'element',
	PIPELINEID: ARGS.PIPELINEID,
	ELEMENTID: ARGS.ELEMENTID,
	SERIALIZED: ARGS.SERIALIZED || null,
	PROGRAMREF: ARGS.PROGRAMREF || null,
	ORIGIN: ARGS.ORIGIN || null,
	TOKEN: ARGS.TOKEN || null,
	STAGEPATH: ARGS.PATH || null
    });
    SENDEXECUTIONUPDATE(EXECSLICE);
    return RUNELEMENTTASK(TASK.TASKID, ARGS, NEXTENV);
}

function EXECUTIONBEHAVIORAWAITTASK(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    logdebug(ENV, '[EXECUTIONACTOR]', 'ACTION AWAITTASK TASK:', ARGS.TASKID);
    var TASK = EXECSLICE.TASKS[ARGS.TASKID];
    if (!TASK) {
	var INDEXED = EXECSLICE.TASKINDEX ? EXECSLICE.TASKINDEX[ARGS.TASKID] : null;
	if (INDEXED) {
	    var RECHECK = (INDEXED.STATUS === 'FAILED' || INDEXED.STATUS === 'CANCELLED' || INDEXED.STATUS === 'STOPPED')
		? { TASKID: INDEXED.TASKID, PIPELINEID: INDEXED.PIPELINEID, ELEMENTID: INDEXED.ELEMENTID, ERROR: 'Task settled: ' + INDEXED.STATUS }
		: { TASKID: INDEXED.TASKID, PIPELINEID: INDEXED.PIPELINEID, ELEMENTID: INDEXED.ELEMENTID, RESULT: null };
	    return { ENV: NEXTENV, RESPONSE: RECHECK };
	}
	return { ENV: NEXTENV, RESPONSE: { ERROR: '[EXECUTIONACTOR] UNKNOWN TASK: ' + ARGS.TASKID } };
    }
    if (TASK.STATUS === 'EXECUTED') {
	return { ENV: NEXTENV, RESPONSE: TASK.RESULT || {} };
    }
    if (TASK.STATUS === 'FAILED') {
	return { ENV: NEXTENV, RESPONSE: { ERROR: TASK.ERROR ? TASK.ERROR.message : 'TASK FAILED' } };
    }
    if (TASK.STATUS === 'CANCELLED') {
	return { ENV: NEXTENV, RESPONSE: { ERROR: TASK.ERROR ? TASK.ERROR.message : 'TASK CANCELLED' } };
    }
    if (TASK.STATUS === 'STOPPED') {
	return { ENV: NEXTENV, RESPONSE: { ERROR: 'TASK STOPPED' } };
    }

    var CAPTURED_ENV = NEXTENV;
    return TASK.SETTLE_SIGNAL.PROMISE.then(function(SETTLEMENT) {
	if (SETTLEMENT.STATUS === 'EXECUTED') return { ENV: CAPTURED_ENV, RESPONSE: SETTLEMENT.RESULT || {} };
	return { ENV: CAPTURED_ENV, RESPONSE: { ERROR: SETTLEMENT.ERROR && SETTLEMENT.ERROR.message ? SETTLEMENT.ERROR.message : ('TASK ' + SETTLEMENT.STATUS) } };
    });
}

function EXECUTIONBEHAVIORGETTASKS(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    var RESULT = [];
    Object.keys(EXECSLICE.TASKS).forEach(function(TID) {
	var T = EXECSLICE.TASKS[TID];
	if (ARGS.PIPELINEID && T.PIPELINEID !== ARGS.PIPELINEID) return;
	if (ARGS.ELEMENTID && T.ELEMENTID !== ARGS.ELEMENTID) return;
	if (ARGS.KIND && T.KIND !== ARGS.KIND) return;
	RESULT.push({ TASKID: T.TASKID, KIND: T.KIND, PIPELINEID: T.PIPELINEID, ELEMENTID: T.ELEMENTID, PARENTTASKID: T.PARENTTASKID, STATUS: T.STATUS, ORIGIN: T.ORIGIN, PROGRAMREF: T.PROGRAMREF, SERIALIZED: T.SERIALIZED, CONSUMERCOUNT: (T.CONSUMERS || []).length });
    });
    if (EXECSLICE.TASKINDEX) {
	Object.keys(EXECSLICE.TASKINDEX).forEach(function(TID) {
	    var T = EXECSLICE.TASKINDEX[TID];
	    if (ARGS.PIPELINEID && T.PIPELINEID !== ARGS.PIPELINEID) return;
	    if (ARGS.ELEMENTID && T.ELEMENTID !== ARGS.ELEMENTID) return;
	    if (ARGS.KIND && T.KIND !== ARGS.KIND) return;
	    RESULT.push({ TASKID: T.TASKID, KIND: T.KIND, PIPELINEID: T.PIPELINEID, ELEMENTID: T.ELEMENTID, PARENTTASKID: T.PARENTTASKID, STATUS: T.STATUS, ORIGIN: T.ORIGIN, PROGRAMREF: T.PROGRAMREF, SERIALIZED: null, CONSUMERCOUNT: 0 });
	});
    }
    return { ENV: NEXTENV, RESPONSE: RESULT };
}

function EXECUTIONBEHAVIORGETTASKSTATUS(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    var T2 = EXECSLICE.TASKS[ARGS.TASKID];
    if (!T2 && EXECSLICE.TASKINDEX) T2 = EXECSLICE.TASKINDEX[ARGS.TASKID];
    var STATUSRESULT = T2 ? { TASKID: T2.TASKID, KIND: T2.KIND, PIPELINEID: T2.PIPELINEID, ELEMENTID: T2.ELEMENTID, PARENTTASKID: T2.PARENTTASKID, STATUS: T2.STATUS, ORIGIN: T2.ORIGIN, PROGRAMREF: T2.PROGRAMREF, SERIALIZED: T2.SERIALIZED || null, CONSUMERCOUNT: (T2.CONSUMERS || []).length } : null;
    return { ENV: NEXTENV, RESPONSE: STATUSRESULT };
}

function EXECUTIONBEHAVIORCANCELTASK(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    CANCELTASK(EXECSLICE, ARGS.TASKID);
    SENDEXECUTIONUPDATE(EXECSLICE);
    return NEXTENV;
}

function EXECUTIONBEHAVIORSTOPTASK(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    STOPTASK(EXECSLICE, ARGS.TASKID);
    SENDEXECUTIONUPDATE(EXECSLICE);
    return NEXTENV;
}

function EXECUTIONBEHAVIORCCCCONTINUE(ENV, ARGS) {
    logdebug(ENV, '[EXECUTIONACTOR]', 'ACTION CCCCONTINUE PIPELINE:', ARGS.PIPELINEID, 'ELEMENT:', ARGS.ELEMENTID);
    return { ENV: ENV, RESPONSE: {} };
}

function EXECUTIONBEHAVIORCCCRETRY(ENV, ARGS) {
    logdebug(ENV, '[EXECUTIONACTOR]', 'ACTION CCCRETRY PIPELINE:', ARGS.PIPELINEID, 'ELEMENT:', ARGS.ELEMENTID);
    var RETRYCONTINUATION = ARGS.CONTINUATION;
    if (!RETRYCONTINUATION || typeof RETRYCONTINUATION.FN !== 'function') {
	return { ENV: ENV, RESPONSE: { ERROR: 'cccretry: no continuation' } };
    }
    var RETRYRESULT;
    try {
	RETRYRESULT = RETRYCONTINUATION.FN.apply(null, RETRYCONTINUATION.ARGS || []);
    } catch (SYNCERR) {
	return { ENV: ENV, RESPONSE: { ERROR: SYNCERR && SYNCERR.message ? SYNCERR.message : String(SYNCERR) } };
    }
    return Promise.resolve(RETRYRESULT).then(function(SETTLED) {
	return { ENV: ENV, RESPONSE: SETTLED || {} };
    }).catch(function(RETRYERR) {
	return { ENV: ENV, RESPONSE: { ERROR: RETRYERR && RETRYERR.message ? RETRYERR.message : String(RETRYERR) } };
    });
}

function EXECUTIONBEHAVIORCCCABORT(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    logdebug(ENV, '[EXECUTIONACTOR]', 'ACTION CCCABORT PIPELINE:', ARGS.PIPELINEID, 'ELEMENT:', ARGS.ELEMENTID);
    if (ARGS.PIPELINEID && EXECSLICE.PIPELINES && EXECSLICE.PIPELINES[ARGS.PIPELINEID]) {
	EXECSLICE.PIPELINES[ARGS.PIPELINEID].STATUS = 'aborted';
	SENDEXECUTIONUPDATE(EXECSLICE);
    }
    return { ENV: NEXTENV, RESPONSE: { ERROR: 'pipeline aborted' } };
}

function EXECUTIONBEHAVIORTASKSETTLED(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    logdebug(ENV, '[EXECUTIONACTOR]', 'ACTION TASKSETTLED TASK:', ARGS.TASKID, 'STATUS:', ARGS.STATUS);
    var TASK4 = EXECSLICE.TASKS[ARGS.TASKID];
    if (TASK4) {
	TASK4.STATUS = ARGS.STATUS;
	TASK4.RESULT = ARGS.RESULT || null;
	TASK4.ERROR = ARGS.ERROR || null;
	if (TASK4.SETTLE_SIGNAL && TASK4.SETTLE_SIGNAL.RESOLVE) {
	    TASK4.SETTLE_SIGNAL.RESOLVE({ STATUS: ARGS.STATUS, RESULT: ARGS.RESULT || null, ERROR: ARGS.ERROR || null });
	    TASK4.SETTLE_SIGNAL.RESOLVE = null;
	}
	TASK4.CONSUMERS = [];
	SENDEXECUTIONUPDATE(EXECSLICE);
    }
    return NEXTENV;
}

function EXECUTIONBEHAVIORRECOVER(ENV, ARGS) {
    return DBRESTORE('actor:state:execution').then(function(SAVED) {
	var NEXTENV = {};
	Object.keys(ENV).forEach(function(K) { NEXTENV[K] = ENV[K]; });
	NEXTENV.EXECUTION = (SAVED !== null && SAVED !== undefined) ? SAVED : { PIPELINES: {}, TASKS: {}, TASKORDER: [], TASKINDEX: {}, TASKCOUNTER: 0, HTMLSNAPSHOT: null };
	SENDEXECUTIONUPDATE(NEXTENV.EXECUTION);
	return { ENV: NEXTENV, RESPONSE: NEXTENV };
    }).catch(function(E) {
	return ENV;
    });
}

function EXECUTIONBEHAVIORREGISTERPIPELINE(ENV, ARGS) {
    var NEXTENV = ENSUREEXECUTIONSLICE(ENV);
    var EXECSLICE = NEXTENV.execution;
    logdebug(ENV, '[EXECUTIONACTOR]', 'ACTION REGISTERPIPELINE:', ARGS.PIPELINEID);
    var P10 = ENSUREPIPELINE(EXECSLICE, ARGS.PIPELINEID);
    P10.USESELEMENTSNAPSHOTS = true;
    if (ARGS.ENV) P10.ENV = SANITIZEFORSTATE(ARGS.ENV);
    SENDEXECUTIONUPDATE(EXECSLICE);
    return NEXTENV;
}

function EXECUTIONBEHAVIORPING(ENV, ARGS) {
    return { ENV: ENV, RESPONSE: true };
}

REGISTERACTORMESSAGE('EXECUTIONACTOR', PIPELINELOADEDTYPE,
		     EXECUTIONBEHAVIORPIPELINELOADED);

REGISTERACTORMESSAGE('EXECUTIONACTOR', ENVUPDATEDTYPE,
		     EXECUTIONBEHAVIORENVUPDATED);

REGISTERACTORMESSAGE('EXECUTIONACTOR', GETSTATUSTYPE,
		     EXECUTIONBEHAVIORGETSTATUS);

REGISTERACTORMESSAGE('EXECUTIONACTOR', EXECUTEELEMENTTYPE,
		     EXECUTIONBEHAVIOREXECUTEELEMENT);

REGISTERACTORMESSAGE('EXECUTIONACTOR', AWAITTASKTYPE,
		     EXECUTIONBEHAVIORAWAITTASK);

REGISTERACTORMESSAGE('EXECUTIONACTOR', GETTASKSTYPE,
		     EXECUTIONBEHAVIORGETTASKS);

REGISTERACTORMESSAGE('EXECUTIONACTOR', GETTASKSTATUSTYPE,
		     EXECUTIONBEHAVIORGETTASKSTATUS);

REGISTERACTORMESSAGE('EXECUTIONACTOR', CANCELTASKTYPE,
		     EXECUTIONBEHAVIORCANCELTASK);

REGISTERACTORMESSAGE('EXECUTIONACTOR', STOPTASKTYPE,
		     EXECUTIONBEHAVIORSTOPTASK);

REGISTERACTORMESSAGE('EXECUTIONACTOR', CCCCONTINUETYPE,
		     EXECUTIONBEHAVIORCCCCONTINUE);

REGISTERACTORMESSAGE('EXECUTIONACTOR', CCCRETRYTYPE,
		     EXECUTIONBEHAVIORCCCRETRY);

REGISTERACTORMESSAGE('EXECUTIONACTOR', CCCABORTTYPE,
		     EXECUTIONBEHAVIORCCCABORT);

REGISTERACTORMESSAGE('EXECUTIONACTOR', TASKSETTLEDTYPE,
		     EXECUTIONBEHAVIORTASKSETTLED);

REGISTERACTORMESSAGE('EXECUTIONACTOR', RECOVERTYPE,
		     EXECUTIONBEHAVIORRECOVER);

REGISTERACTORMESSAGE('EXECUTIONACTOR', REGISTERPIPELINETYPE,
		     EXECUTIONBEHAVIORREGISTERPIPELINE);

REGISTERACTORMESSAGE('EXECUTIONACTOR', PINGTYPE,
		     EXECUTIONBEHAVIORPING);

function EXECUTIONBEHAVIOR(ENV, MESSAGE) {
    var OUT = INVOKEHANDLER('EXECUTIONACTOR', ENV, MESSAGE);
    if (OUT.matched !== true) return ENV;
    return OUT.result;
}

REGISTERDISPATCH('EXECUTIONACTOR', EXECUTIONBEHAVIOR);

function SETTLETASK(TASKID, STATUS, RESULT, ERROR, ENV) {
    logdebug(ENV, '[EXECUTIONACTOR]', 'SETTLETASK TASK:', TASKID, 'STATUS:', STATUS);
    var NEXTENV = {};
    Object.keys(ENV || {}).forEach(function(K) { NEXTENV[K] = ENV[K]; });
    var EXECSLICE = NEXTENV.execution;
    if (!EXECSLICE) {
	NEXTENV = ENSUREEXECUTIONSLICE(NEXTENV);
	EXECSLICE = NEXTENV.execution;
    }
    var TASK = EXECSLICE.TASKS[TASKID];
    if (!TASK) return { ENV: NEXTENV, RESPONSE: undefined };

    TASK.STATUS = STATUS;
    TASK.RESULT = RESULT || null;
    TASK.ERROR = ERROR || null;

    var RESPONSEPAYLOAD = null;
    if (STATUS === 'EXECUTED') {
	RESPONSEPAYLOAD = { TASKID: TASKID, PIPELINEID: TASK.PIPELINEID, ELEMENTID: TASK.ELEMENTID, RESULT: RESULT || {} };
	SENDINSTRUCTION('BROADCAST', 'BLOCKEXECUTED', {
	    PIPELINEID: TASK.PIPELINEID || null, STAGEPATH: TASK.STAGEPATH || null,
	    ELEMENTID: TASK.ELEMENTID || null, TOKEN: TASK.TOKEN || null, RESULT: RESULT || {}
	}, GENERATETAG(), 'EXECUTIONACTOR');
    } else if (STATUS === 'FAILED') {
	RESPONSEPAYLOAD = {
	    TASKID: TASKID, PIPELINEID: TASK.PIPELINEID, ELEMENTID: TASK.ELEMENTID,
	    ERROR: { MESSAGE: ERROR ? ERROR.message : 'TASK FAILED', DIAGNOSTIC: (ERROR && ERROR.diagnostic) ? ERROR.diagnostic : {} }
	};
	SENDINSTRUCTION('BROADCAST', 'BLOCKFAILED', {
	    PIPELINEID: TASK.PIPELINEID || null, STAGEPATH: TASK.STAGEPATH || null,
	    ELEMENTID: TASK.ELEMENTID || null, TOKEN: TASK.TOKEN || null,
	    ERROR: ERROR ? ERROR.message : 'TASK FAILED', DIAGNOSTIC: (ERROR && ERROR.diagnostic) ? ERROR.diagnostic : {}
	}, GENERATETAG(), 'EXECUTIONACTOR');
    }

    TASK.CONSUMERS = [];
    if (TASK.SETTLE_SIGNAL && TASK.SETTLE_SIGNAL.RESOLVE) {
	TASK.SETTLE_SIGNAL.RESOLVE({ STATUS: STATUS, RESULT: TASK.RESULT, ERROR: TASK.ERROR });
	TASK.SETTLE_SIGNAL.RESOLVE = null;
    }
    SENDEXECUTIONUPDATE(EXECSLICE);
    logdebug(ENV, '[EXECUTIONACTOR]', 'SETTLETASK COMPLETED:', TASKID);

    return { ENV: NEXTENV, RESPONSE: RESPONSEPAYLOAD };
}

function RUNELEMENTTASK(TASKID, DESCRIPTOR, ENV) {
    var EXECUTIONCONTEXT = {
	ENV: DESCRIPTOR.ENV || {},
	INPUTS: (DESCRIPTOR.SIGNATURE && (DESCRIPTOR.SIGNATURE.inputs || DESCRIPTOR.SIGNATURE.INPUTS)) || [],
	OUTPUTS: (DESCRIPTOR.SIGNATURE && (DESCRIPTOR.SIGNATURE.outputs || DESCRIPTOR.SIGNATURE.OUTPUTS)) || {},
	PROPERTIES: DESCRIPTOR.PROPERTIES || {}
    };
    logdebug(ENV, '[EXECUTIONACTOR]', 'RUNELEMENTTASK START:', TASKID, DESCRIPTOR.ELEMENTID, 'PIPELINE:', DESCRIPTOR.PIPELINEID);
    var EXECUTOR = DESCRIPTOR.EXECUTOR;
    if (typeof EXECUTOR !== 'function') {
	var FAILUREERROR = new Error('[EXECUTIONACTOR] DESCRIPTOR.EXECUTOR is not a function');
	return Promise.resolve(SETTLETASK(TASKID, 'FAILED', null, FAILUREERROR, ENV));
    }
    var EXECUTIONPROMISE;
    try {
	EXECUTIONPROMISE = Promise.resolve(EXECUTOR(EXECUTIONCONTEXT));
    } catch (SYNCERR) {
	EXECUTIONPROMISE = Promise.reject(SYNCERR);
    }
    return EXECUTIONPROMISE.then(function(RESULT) {
	logdebug(ENV, '[EXECUTIONACTOR]', 'RUNELEMENTTASK COMPLETED:', TASKID, DESCRIPTOR.ELEMENTID);
	return SETTLETASK(TASKID, 'EXECUTED', RESULT || {}, null, ENV);
    }).catch(function(ERR) {
	logerror(ENV, '[EXECUTIONACTOR]', 'RUNELEMENTTASK FAILED:', TASKID, DESCRIPTOR.ELEMENTID, ERR);
	return SETTLETASK(TASKID, 'FAILED', null, ERR, ENV);
    });
}

function ENQUEUEEXECUTIONPIPELINELOADED(PIPELINEID, ENV, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'PIPELINELOADED', { PIPELINEID: PIPELINEID, ENV: ENV }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONSUBMIT(DESCRIPTOR, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'EXECUTEELEMENT', DESCRIPTOR, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONAWAITTASK(TASKID, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'AWAITTASK', { TASKID: TASKID }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONGETTASKS(FILTERS, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'GETTASKS', FILTERS || {}, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONGETTASKSTATUS(TASKID, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'GETTASKSTATUS', { TASKID: TASKID }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONCANCELTASK(TASKID, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'CANCELTASK', { TASKID: TASKID }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONSTOPTASK(TASKID, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'STOPTASK', { TASKID: TASKID }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONGETSTATUS(PIPELINEID, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'GETSTATUS', { PIPELINEID: PIPELINEID }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONENVUPDATED(PIPELINEID, ENV, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'ENVUPDATED', { PIPELINEID: PIPELINEID, ENV: ENV }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONCCCABORT(PIPELINEID, PATH, ELEMENTID, CONTINUATION, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'CCCABORT', { PIPELINEID: PIPELINEID, PATH: PATH, ELEMENTID: ELEMENTID, CONTINUATION: CONTINUATION }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONCCCCONTINUE(PIPELINEID, PATH, ELEMENTID, CONTINUATION, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'CCCCONTINUE', { PIPELINEID: PIPELINEID, PATH: PATH, ELEMENTID: ELEMENTID, CONTINUATION: CONTINUATION }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONCCCRETRY(PIPELINEID, PATH, ELEMENTID, CONTINUATION, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'CCCRETRY', { PIPELINEID: PIPELINEID, PATH: PATH, ELEMENTID: ELEMENTID, CONTINUATION: CONTINUATION }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONREGISTERPIPELINE(PIPELINEID, DNA, ENV, RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'REGISTERPIPELINE', { PIPELINEID: PIPELINEID, DNA: DNA, ENV: ENV }, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONRECOVER(RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'RECOVER', {}, 'BLOCKCOMPILER', RESPONSESPEC); }
function ENQUEUEEXECUTIONPING(RESPONSESPEC) { makeenqueue('EXECUTIONACTOR', 'PING', {}, 'BLOCKCOMPILER', RESPONSESPEC); }

function STARTEXECUTIONACTOR(OPTIONS) {
    if (OPTIONS !== undefined) {
	var LVL = verbositylevel(OPTIONS);
	if (LVL !== undefined) { var ENV = GETACTORSTATE('WORLDMAPACTOR'); if (ENV) ENV.VERBOSITY = LVL; }
    }
    return {
	GETSTATE: function() { return GETACTORSTATE('WORLDMAPACTOR'); },
	DISPATCH: function(MESSAGE) { return DISPATCHTOACTOR('EXECUTIONACTOR', EXECUTIONBEHAVIOR, MESSAGE); },
	SUBMIT: SUBMIT, EXPECT: EXPECT, GETACTIONRESULT: GETACTIONRESULT
    };
}
