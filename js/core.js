function trampoline(fn) {
    return function () {
	var result = fn.apply(null, arguments);
	while (typeof result === 'function') {
	    result = result();
	}
	return result;
    };
}

function copykeys(src, dst) {
    Object.keys(src || {}).forEach(function (k) { dst[k] = src[k]; });
    return dst;
}

function iswhitespace(ch) {
    return ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' ||
	ch === '\v' || ch === '\f' || ch === '\ufeff';
}

function ishexdigit(ch) {
    return (ch >= '0' && ch <= '9') || (ch >= 'a' && ch <= 'f') || (ch >= 'A' && ch <= 'F');
}

function rangemap(count, fn) {
    return Array.apply(null, new Array(count)).map(function (unused, i) { return fn(i); });
}

function deepmerge(target, source) {
    if (!target || typeof target !== 'object' || Array.isArray(target)) return source;
    if (!source || typeof source !== 'object' || Array.isArray(source)) return source;
    var out = Object.keys(target).reduce(function (acc, k) {
	acc[k] = target[k];
	return acc;
    }, {});
    return Object.keys(source).reduce(function (acc, k) {
	acc[k] = (typeof source[k] === 'object' && source[k] !== null && !Array.isArray(source[k]) && k in target)
	    ? deepmerge(target[k], source[k])
	    : source[k];
	return acc;
    }, out);
}

function resolvepath(path, source) {
    if (!path || typeof path !== 'string') return source;
    var keys = path.split('.');
    function walk(index, current) {
	if (index >= keys.length) return current;
	if (current === null || current === undefined || typeof current !== 'object') return null;
	return walk(index + 1, current[keys[index]]);
    }
    return walk(0, source);
}

/* Bodies name this one (it is a registered framework block), so it never fails silently on a number. */
function escapehtml(value) {
    if (typeof value === 'string') return escaperun(value);
    if (value === null || value === undefined || value === true || value === false) return '';
    if (typeof value === 'number') return isFinite(value) ? String(value) : '';
    return escaperun(String(value));
}

function escaperun(str) {
    return str.split('').map(function (ch) {
	if (ch === '&') return '&amp;';
	if (ch === '<') return '&lt;';
	if (ch === '>') return '&gt;';
	if (ch === "'") return '&#39;';
	if (ch === '"') return '&quot;';
	return ch;
    }).join('');
}

var MESSAGETYPESBLOCK = {
    NAMES: Object.freeze({}),
    VALUES: Object.freeze({})
};

var MESSAGEENVELOPEKEYS = Object.freeze({
    TYPE: true,
    SENDER: true,
    TAG: true,
    RECIPIENT: true,
    WAITMODE: true,
    RESPONSESPEC: true,
    CONTEXT: true
});

var messagetypevalidkinds = Object.freeze({
    string: true,
    number: true,
    boolean: true,
    object: true,
    array: true,
    'function': true,
    any: true
});

function GETMESSAGETYPE(NAME) {
    if (typeof NAME !== 'string' || NAME.length === 0) return null;
    var VALUES = MESSAGETYPESBLOCK.VALUES;
    return Object.prototype.hasOwnProperty.call(VALUES, NAME) ? VALUES[NAME] : null;
}

function MESSAGETYPEEXISTS(TYPE) {
    if (typeof TYPE !== 'string' || TYPE.length === 0) return false;
    return MESSAGETYPESBLOCK.NAMES[TYPE] !== undefined;
}

function copiespec(spec) {
    var out = {
	kind: spec.kind,
	optional: spec.optional === true,
	defaultvalue: spec.defaultvalue
    };
    if (spec.replyonly === true) out.replyonly = true;
    if (spec.members !== undefined && spec.members !== null) out.members = spec.members;
    if (spec.items !== undefined && spec.items !== null) out.items = spec.items;
    if (spec.closed === true) out.closed = true;
    return out;
}

function kindmatches(value, kind, spec) {
    if (kind === 'any') return true;
    if (kind === 'array') {
	if (!Array.isArray(value)) return false;
	if (!spec || !spec.items) return true;
	return value.every(function (item) {
	    if (item === undefined || item === null) {
		return spec.items.optional === true || spec.items.defaultvalue !== undefined;
	    }
	    if (spec.items.replyonly === true) return false;
	    return kindmatches(item, spec.items.kind, spec.items);
	});
    }
    if (kind === 'object') {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
	if (!spec || !spec.members) return true;
	var members = spec.members;
	var membersok = Object.keys(members).every(function (mk) {
	    var ms = members[mk];
	    var mv = value[mk];
	    if (mv === undefined || mv === null) {
		return ms.optional === true || ms.defaultvalue !== undefined;
	    }
	    if (ms.replyonly === true) return false;
	    return kindmatches(mv, ms.kind, ms);
	});
	if (!membersok) return false;
	if (spec.closed !== true) return true;
	return Object.keys(value).every(function (vk) {
	    return value[vk] === undefined || Object.prototype.hasOwnProperty.call(members, vk);
	});
    }
    return typeof value === kind;
}

function stringtype()   { return { kind: 'string',   optional: false, defaultvalue: undefined }; }
function numbertype()   { return { kind: 'number',   optional: false, defaultvalue: undefined }; }
function booleantype()  { return { kind: 'boolean',  optional: false, defaultvalue: undefined }; }
function functiontype() { return { kind: 'function', optional: false, defaultvalue: undefined }; }
function anytype()      { return { kind: 'any',      optional: false, defaultvalue: undefined }; }

function objecttype(members) {
    if (members === undefined || members === null) {
	return { kind: 'object', optional: false, defaultvalue: undefined, members: null, closed: false, items: null };
    }
    if (typeof members !== 'object' || Array.isArray(members)) {
	throw new Error('[objecttype] members must be a non-null member map');
    }
    Object.keys(members).forEach(function (k) {
	var s = members[k];
	if (!s || typeof s !== 'object' || typeof s.kind !== 'string' || messagetypevalidkinds[s.kind] !== true) {
	    throw new Error('[objecttype] member ' + k + ' must be a spec object with a known kind');
	}
    });
    return { kind: 'object', optional: false, defaultvalue: undefined, members: members, closed: true, items: null };
}

function arraytype(itemspec) {
    if (itemspec === undefined || itemspec === null) {
	return { kind: 'array', optional: false, defaultvalue: undefined, members: null, closed: false, items: null };
    }
    if (!itemspec || typeof itemspec !== 'object' || typeof itemspec.kind !== 'string') {
	throw new Error('[arraytype] itemspec must be a spec object produced by a spec constructor');
    }
    if (messagetypevalidkinds[itemspec.kind] !== true) {
	throw new Error('[arraytype] unknown kind: ' + itemspec.kind);
    }
    return { kind: 'array', optional: false, defaultvalue: undefined, members: null, closed: false, items: itemspec };
}

function optionaltype(spec) {
    if (!spec || typeof spec !== 'object' || typeof spec.kind !== 'string') {
	throw new Error('[optionaltype] spec must be a spec object produced by a spec constructor');
    }
    if (messagetypevalidkinds[spec.kind] !== true) {
	throw new Error('[optionaltype] unknown kind: ' + spec.kind);
    }
    var out = copiespec(spec);
    out.optional = true;
    return out;
}

function replyonlytype(spec) {
    if (!spec || typeof spec !== 'object' || typeof spec.kind !== 'string') {
	throw new Error('[replyonlytype] spec must be a spec object produced by a spec constructor');
    }
    if (messagetypevalidkinds[spec.kind] !== true) {
	throw new Error('[replyonlytype] unknown kind: ' + spec.kind);
    }
    var out = copiespec(spec);
    out.optional = true;
    out.replyonly = true;
    return out;
}

function defaultedtype(spec, value) {
    if (!spec || typeof spec !== 'object' || typeof spec.kind !== 'string') {
	throw new Error('[defaultedtype] spec must be a spec object produced by a spec constructor');
    }
    if (messagetypevalidkinds[spec.kind] !== true) {
	throw new Error('[defaultedtype] unknown kind: ' + spec.kind);
    }
    var out = copiespec(spec);
    out.defaultvalue = value;
    return out;
}

function memberdescriptor(namekey, s) {
    var d = {
	name: namekey,
	kind: s.kind,
	required: s.optional !== true && s.replyonly !== true,
	optional: s.optional === true,
	replyonly: s.replyonly === true,
	'default': s.defaultvalue === undefined ? null : s.defaultvalue,
	members: null,
	items: null
    };
    if (s.kind === 'object' && s.members) {
	d.members = Object.keys(s.members).reduce(function (acc, k) {
	    acc[k] = memberdescriptor(k, s.members[k]);
	    return acc;
	}, {});
    }
    if (s.kind === 'array' && s.items) {
	d.items = memberdescriptor('item', s.items);
    }
    return d;
}

function messagetype(name, spec) {
    if (typeof name !== 'string' || name.length === 0) {
	throw new Error('[messagetype] name must be a non-empty string');
    }
    if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
	throw new Error('[messagetype] spec must be a non-null object');
    }
    var fieldkeys = Object.keys(spec);
    var iface = fieldkeys.reduce(function (acc, k) {
	var s = spec[k];
	if (!s || typeof s !== 'object' || typeof s.kind !== 'string') {
	    throw new Error('[messagetype] field ' + k + ' must be a spec object with a kind');
	}
	if (messagetypevalidkinds[s.kind] !== true) {
	    throw new Error('[messagetype] field ' + k + ' has unknown kind: ' + s.kind);
	}
	acc[k] = {
	    kind: s.kind,
	    optional: s.optional === true,
	    replyonly: s.replyonly === true,
	    defaultvalue: s.defaultvalue,
	    members: s.members === undefined ? null : s.members,
	    closed: s.closed === true,
	    items: s.items === undefined ? null : s.items
	};
	return acc;
    }, {});

    function typefn(message) {
	var r = typefn.validate(message);
	if (r.valid !== true) {
	    var e = new Error('[messagetype] ' + name + ' validation failed: ' + r.errors.join('; '));
	    e.diagnostic = { KIND: 'messagetypevalidationfailed', TYPENAME: name, ERRORS: r.errors };
	    throw e;
	}
	return message;
    }

    typefn.typename = name;
    typefn.iface = iface;

    typefn.structure = function () {
	var required = [];
	var optional = [];
	var replyonly = [];
	var members = {};
	fieldkeys.forEach(function (k) {
	    var s = iface[k];
	    members[k] = memberdescriptor(k, s);
	    if (s.replyonly === true) { replyonly.push(k); return; }
	    if (s.optional === true) optional.push(k);
	    else required.push(k);
	});
	return { name: name, required: required, optional: optional, replyonly: replyonly, members: members };
    };

    typefn.validate = function (message) {
	if (!message || typeof message !== 'object' || Array.isArray(message)) {
	    return { valid: false, errors: ['message must be a non-null object'] };
	}
	var errors = fieldkeys.reduce(function (acc, k) {
	    var s = iface[k];
	    var v = message[k];
	    if (v === undefined || v === null) {
		if (s.optional !== true && s.defaultvalue === undefined) acc.push('missing required field ' + k);
		return acc;
	    }
	    if (!kindmatches(v, s.kind, s)) {
		acc.push('field ' + k + ' expected ' + s.kind + ' got ' + (Array.isArray(v) ? 'array' : typeof v));
	    }
	    return acc;
	}, []);
	return { valid: errors.length === 0, errors: errors };
    };

    typefn.produce = function (partial) {
	var out = {};
	if (partial && typeof partial === 'object' && !Array.isArray(partial)) {
	    Object.keys(partial).forEach(function (k) {
		if (Object.prototype.hasOwnProperty.call(iface, k)) out[k] = partial[k];
	    });
	}
	fieldkeys.forEach(function (k) {
	    if (out[k] === undefined && iface[k].defaultvalue !== undefined) out[k] = iface[k].defaultvalue;
	});
	var r = typefn.validate(out);
	if (r.valid !== true) {
	    var e = new Error('[messagetype] ' + name + ' produce failed: ' + r.errors.join('; '));
	    e.diagnostic = { KIND: 'messagetypeproducefailed', TYPENAME: name, ERRORS: r.errors };
	    throw e;
	}
	return out;
    };

    typefn.project = function (message) {
	var out = {};
	if (!message || typeof message !== 'object') return out;
	fieldkeys.forEach(function (k) {
	    if (message[k] !== undefined) out[k] = message[k];
	});
	return out;
    };

    return typefn;
}

function REGISTERMESSAGETYPE(TYPEVALUE) {
    if (typeof TYPEVALUE !== 'function' || typeof TYPEVALUE.typename !== 'string' || TYPEVALUE.typename.length === 0) {
	throw new Error('[REGISTERMESSAGETYPE] argument must be a type value produced by messagetype');
    }
    var NAME = TYPEVALUE.typename;
    var VALUES = MESSAGETYPESBLOCK.VALUES;
    if (Object.prototype.hasOwnProperty.call(VALUES, NAME)) {
	if (VALUES[NAME] === TYPEVALUE) return NAME;
	throw new Error('[REGISTERMESSAGETYPE] conflicting re-registration for ' + NAME);
    }
    var NEXTVALUES = copykeys(VALUES, {});
    NEXTVALUES[NAME] = TYPEVALUE;
    MESSAGETYPESBLOCK.VALUES = Object.freeze(NEXTVALUES);

    var NAMES = MESSAGETYPESBLOCK.NAMES;
    if (NAMES[NAME] === undefined) {
	var NEXTNAMES = copykeys(NAMES, {});
	NEXTNAMES[NAME] = NAME;
	MESSAGETYPESBLOCK.NAMES = Object.freeze(NEXTNAMES);
    }
    return NAME;
}

function MAILPARSEFAIL(REASON, PATH, EXPECTED, RECEIVED) {
    return {
	ok: false,
	value: null,
	error: { reason: REASON, path: PATH, expected: EXPECTED, received: RECEIVED }
    };
}

function MAILPARSEARRAY(ARR, ITEMSPEC, PREFIX) {
    function STEP(AJ, ACC) {
	if (AJ >= ARR.length) return { ok: true, value: ACC, error: null };
	var ITEM = ARR[AJ];
	var IP = PREFIX + '[' + AJ + ']';
	if (ITEM === undefined || ITEM === null) {
	    if (ITEMSPEC.optional === true) return STEP(AJ + 1, ACC.concat([ITEM]));
	    return MAILPARSEFAIL('MISSING', IP, ITEMSPEC.kind, 'absent');
	}
	if (ITEMSPEC.kind === 'any') return STEP(AJ + 1, ACC.concat([ITEM]));
	if (!kindmatches(ITEM, ITEMSPEC.kind, ITEMSPEC)) {
	    return MAILPARSEFAIL('KIND', IP, ITEMSPEC.kind, Array.isArray(ITEM) ? 'array' : typeof ITEM);
	}
	if (ITEMSPEC.kind === 'object' && ITEMSPEC.members) {
	    var PARSEDITEM = MAILPARSEMEMBERMAP(ITEMSPEC.members, ITEM, IP, ITEMSPEC.closed === true);
	    if (PARSEDITEM.ok !== true) return PARSEDITEM;
	    return STEP(AJ + 1, ACC.concat([PARSEDITEM.value]));
	}
	return STEP(AJ + 1, ACC.concat([ITEM]));
    }
    return STEP(0, []);
}

function MAILPARSEMEMBERMAP(SPECMAP, SOURCE, PREFIX, CLOSED) {
    var KEYS = Object.keys(SPECMAP);
    var OUT = {};

    function STEPKEY(KI) {
	if (KI >= KEYS.length) return null;
	var K = KEYS[KI];
	var S = SPECMAP[K];
	var V = SOURCE[K];
	var P = PREFIX === null ? K : PREFIX + '.' + K;
	if (V === undefined || V === null) {
	    if (S.defaultvalue !== undefined) { OUT[K] = S.defaultvalue; return STEPKEY(KI + 1); }
	    if (S.optional === true) return STEPKEY(KI + 1);
	    return MAILPARSEFAIL('MISSING', P, S.kind, 'absent');
	}
	if (S.replyonly === true) return MAILPARSEFAIL('REPLYONLY', P, S.kind, typeof V);
	if (S.kind === 'any') { OUT[K] = V; return STEPKEY(KI + 1); }
	if (S.kind === 'object') {
	    if (typeof V !== 'object' || Array.isArray(V)) {
		return MAILPARSEFAIL('KIND', P, 'object', Array.isArray(V) ? 'array' : typeof V);
	    }
	    if (S.members) {
		var NESTED = MAILPARSEMEMBERMAP(S.members, V, P, S.closed === true);
		if (NESTED.ok !== true) return NESTED;
		OUT[K] = NESTED.value;
		return STEPKEY(KI + 1);
	    }
	    OUT[K] = V;
	    return STEPKEY(KI + 1);
	}
	if (S.kind === 'array') {
	    if (!Array.isArray(V)) return MAILPARSEFAIL('KIND', P, 'array', typeof V);
	    if (S.items) {
		var ARRRES = MAILPARSEARRAY(V, S.items, P);
		if (ARRRES.ok !== true) return ARRRES;
		OUT[K] = ARRRES.value;
		return STEPKEY(KI + 1);
	    }
	    OUT[K] = V;
	    return STEPKEY(KI + 1);
	}
	if (typeof V !== S.kind) return MAILPARSEFAIL('KIND', P, S.kind, typeof V);
	OUT[K] = V;
	return STEPKEY(KI + 1);
    }

    var ERR = STEPKEY(0);
    if (ERR !== null) return ERR;

    if (CLOSED === true) {
	var SKEYS = Object.keys(SOURCE);
	var UNDECLARED = SKEYS.reduce(function (BAD, SK) {
	    if (BAD !== null || SOURCE[SK] === undefined) return BAD;
	    if (Object.prototype.hasOwnProperty.call(SPECMAP, SK)) return BAD;
	    if (PREFIX === null && MESSAGEENVELOPEKEYS[SK] === true) return BAD;
	    return MAILPARSEFAIL('UNDECLARED', PREFIX === null ? SK : PREFIX + '.' + SK, 'none', typeof SOURCE[SK]);
	}, null);
	if (UNDECLARED !== null) return UNDECLARED;
    }

    return { ok: true, value: OUT, error: null };
}

function MAILPARSE(TYPEVALUE, SOURCE) {
    if (typeof TYPEVALUE !== 'function' || !TYPEVALUE.iface || typeof TYPEVALUE.iface !== 'object') {
	return MAILPARSEFAIL('UNKNOWNTYPE', null, 'message type value', TYPEVALUE === undefined ? 'undefined' : typeof TYPEVALUE);
    }
    if (!SOURCE || typeof SOURCE !== 'object' || Array.isArray(SOURCE)) {
	return MAILPARSEFAIL('NOTANOBJECT', null, 'object', SOURCE === null ? 'null' : typeof SOURCE);
    }
    return MAILPARSEMEMBERMAP(TYPEVALUE.iface, SOURCE, null, true);
}

function createverbosityconstants() {
    var levels = { none: 0, critical: 0, error: 1, warn: 2, info: 3, debug: 4, all: 4 };
    Object.keys(levels).forEach(function (name) {
	var upper = name.toUpperCase();
	if (upper !== name && levels[upper] === undefined) levels[upper] = levels[name];
    });
    return levels;
}

var verbosityconstantsblock = { current: Object.freeze(createverbosityconstants()) };

function resolvelevel(val) {
    var levels = verbosityconstantsblock.current;
    if (typeof val === 'number') {
	return Math.max(levels.none, Math.min(levels.debug, Math.floor(val)));
    }
    if (typeof val === 'string') {
	var upper = val.toUpperCase();
	if (levels[upper] !== undefined) return levels[upper];
	var parsed = parseInt(val, 10);
	if (!isNaN(parsed)) return Math.max(levels.none, Math.min(levels.debug, parsed));
    }
    return null;
}

function getverbosity(state) {
    var levels = verbosityconstantsblock.current;
    if (state === undefined || state === null) return levels.debug;
    var direct = resolvelevel(state);
    if (direct !== null) return direct;
    if (typeof state === 'object') {
	if (state.level !== undefined) {
	    var l = resolvelevel(state.level);
	    if (l !== null) return l;
	}
	if (state.verbosity !== undefined) {
	    var v = resolvelevel(state.verbosity);
	    if (v !== null) return v;
	}
	if (state.verbositylevel !== undefined) {
	    var vl = resolvelevel(state.verbositylevel);
	    if (vl !== null) return vl;
	}
	if (state.options) return getverbosity(state.options);
    }
    return levels.debug;
}

function emitlog(level, state, prefix, args) {
    var levels = verbosityconstantsblock.current;
    if (getverbosity(state) < level) return;
    var full = prefix ? [prefix].concat(args) : args;
    if (level === levels.error || level === levels.critical) console.error.apply(console, full);
    else if (level === levels.warn) console.warn.apply(console, full);
    else console.log.apply(console, full);
}

function makeloglevel(level) {
    return function (state, prefix) {
	emitlog(level, state, prefix, Array.prototype.slice.call(arguments, 2));
    };
}

var logerror = makeloglevel(verbosityconstantsblock.current.error);
var logwarn = makeloglevel(verbosityconstantsblock.current.warn);
var loginfo = makeloglevel(verbosityconstantsblock.current.info);
var logdebug = makeloglevel(verbosityconstantsblock.current.debug);

function logblockdebug(state, prefix, blockid, values) {
    if (getverbosity(state) < verbosityconstantsblock.current.debug) return;
    var serialized;
    if (values === null || values === undefined) serialized = String(values);
    else if (typeof values === 'object') {
	try { serialized = JSON.stringify(values); } catch (e) { serialized = String(values); }
    } else serialized = String(values);
    logdebug(state, prefix, blockid + ' ' + serialized);
}

function verbositylevel(options) {
    if (typeof options === 'number') return options;
    if (options && options.VERBOSITY !== undefined) return options.VERBOSITY;
    return options && options.VERBOSITYLEVEL;
}

function just(value) {
    return Object.freeze({ tag: 'just', value: value });
}

function nothing() {
    return Object.freeze({ tag: 'nothing' });
}

function maybemap(maybe, fn) {
    if (!maybe || maybe.tag !== 'just') return nothing();
    return just(fn(maybe.value));
}

function maybechain(maybe, fn) {
    if (!maybe || maybe.tag !== 'just') return nothing();
    return fn(maybe.value);
}

function getorelse(maybe, defaultvalue) {
    if (typeof defaultvalue === 'function') {
	throw new Error('[getorelse] expects a value, not a function; use getorelselazy');
    }
    if (maybe && maybe.tag === 'just') return maybe.value;
    return defaultvalue;
}

function getorelselazy(maybe, fn) {
    if (maybe && maybe.tag === 'just') return maybe.value;
    if (typeof fn !== 'function') throw new Error('[getorelselazy] second argument must be a function');
    return fn();
}

function evalstackidentity(value) { return value; }
function initialevalstack() { return []; }

function pushframe(state, fn, args, pipestate, cont, meta) {
    return state.concat([{
	fn: fn,
	args: args,
	pipestate: pipestate || null,
	cont: typeof cont === 'function' ? cont : evalstackidentity,
	meta: meta === undefined ? {} : meta,
	ts: Date.now()
    }]);
}

function popframe(state) {
    if (state.length === 0) return { state: state, frame: null };
    return { state: state.slice(0, -1), frame: state[state.length - 1] };
}

function snapshotstack(state) { return state.slice(); }

var callstackblock = { current: initialevalstack() };

function safeshallowclone(obj) {
    if (obj === null || obj === undefined || typeof obj !== 'object') return obj;
    try { return JSON.parse(JSON.stringify(obj)); } catch (e) {
	return Object.keys(obj).reduce(function (clone, key) {
	    var val = obj[key];
	    if (typeof val === 'function') clone[key] = '[FUNCTION]';
	    else if (typeof HTMLElement !== 'undefined' && (val instanceof HTMLElement || val instanceof Node)) clone[key] = '[DOMNODE]';
	    else if (typeof val === 'object' && val !== null) {
		try { JSON.stringify(val); clone[key] = safeshallowclone(val); } catch (e2) { clone[key] = '[NONSERIALIZABLE]'; }
	    } else clone[key] = val;
	    return clone;
	}, {});
    }
}

function applyccc(fn, typecheck) {
    if (!typecheck) return fn;
    var argrules = typecheck.argrules;
    var resultrule = typecheck.resultrule;
    return function () {
	var args = Array.prototype.slice.call(arguments);
	if (argrules) {
	    argrules.forEach(function (rule, ri) {
		if (rule && !rule(args[ri])) {
		    var err = new Error('[CCC:TYPEVIOLATION] argument ' + ri + ' failed type check');
		    err.diagnostic = { TYPECHECK: 'arg', INDEX: ri, VALUE: args[ri], RULE: rule.name || 'custom' };
		    throw err;
		}
	    });
	}
	var result = fn.apply(null, args);
	if (!resultrule) return result;
	var check = function (v) {
	    if (!resultrule(v)) {
		var err2 = new Error('[CCC:TYPEVIOLATION] return value failed type check');
		err2.diagnostic = { TYPECHECK: 'result', VALUE: v, RULE: resultrule.name || 'custom' };
		throw err2;
	    }
	    return v;
	};
	return result && typeof result.then === 'function' ? result.then(check) : check(result);
    };
}

function callwithstack(initialstate, label, type, fn, args, options) {
    var opts = options || {};
    if (label && label.indexOf('fn:') === 0 && !opts.typecheck) {
	opts = copykeys(opts, {});
	opts.typecheck = { resultrule: function (v) { return v !== null && v !== undefined && typeof v === 'object' && !Array.isArray(v); } };
    }
    var thenfn = opts.thenfn;
    var catchfn = opts.catchfn;
    var errk = opts.errk;
    var context = opts.context;
    var capturecontinuation = opts.capturecontinuation !== undefined ? opts.capturecontinuation : true;
    var wrappedfn = applyccc(fn, opts.typecheck);
    var captured = null;
    if (capturecontinuation) {
	var capturedoptions = copykeys(opts, {});
	capturedoptions.capturecontinuation = false;
	captured = {
	    FN: wrappedfn,
	    ARGS: args,
	    LABEL: label,
	    TYPE: type,
	    OPTIONS: capturedoptions,
	    PIPESTATESNAPSHOT: safeshallowclone(context && context.pipestate),
	    ENVSNAPSHOT: safeshallowclone(context && context.env)
	};
    }
    var k;
    var promise = new Promise(function (resolve, reject) {
	k = resolve;
	var meta = { label: label };
	if (context && context.callerid) meta.callerid = context.callerid;
	callstackblock.current = pushframe(callstackblock.current, wrappedfn, args, context && context.pipestate, k, meta);

	function onsuccess(result) {
	    callstackblock.current = popframe(callstackblock.current).state;
	    if (thenfn) thenfn(result, context);
	    k(result);
	}
	function onfailure(err) {
	    if (!err.diagnostic) err.diagnostic = {};
	    if (!err.diagnostic.DEBUGTRACE) err.diagnostic.DEBUGTRACE = snapshotstack(callstackblock.current);
	    if (captured && !err.diagnostic.CONTINUATION) err.diagnostic.CONTINUATION = captured;
	    callstackblock.current = popframe(callstackblock.current).state;
	    if (!opts.suppressshow && typeof SENDINSTRUCTION === 'function') {
		var showtype = typeof DEBUGACTORSHOWTYPENAME === 'function' ? DEBUGACTORSHOWTYPENAME() : 'SHOW';
		var gentag = typeof GENERATETAG === 'function' ? GENERATETAG : function () { return 'TAG'; };
		try {
		    SENDINSTRUCTION('DEBUGACTOR', showtype, {
			ERROR: err,
			CONTINUATION: (err.diagnostic && err.diagnostic.CONTINUATION) || null
		    }, gentag(), 'callwithstack');
		} catch (notifyerr) { }
	    }
	    if (catchfn) catchfn(err, context);
	    if (typeof errk === 'function') {
		try {
		    var r = errk(err);
		    if (r && typeof r.then === 'function') { r.then(k); return; }
		    k(r);
		    return;
		} catch (e3) { }
	    }
	    reject(err);
	}

	try {
	    if (type === 'sync') { onsuccess(wrappedfn.apply(null, args)); return; }
	    var p = wrappedfn.apply(null, args);
	    if (!p || typeof p.then !== 'function') { onsuccess(p); return; }
	    p.then(onsuccess).catch(onfailure);
	} catch (err) { onfailure(err); }
    });
    promise.cont = k;
    return promise;
}

var WORLDMAPACTORNAME = 'WORLDMAPACTOR';
var WORLDMAPREGISTRATIONS = Object.freeze({ ACTOR: true, OBSERVERS: true });

var WORLDMAPBLOCK = { current: Object.freeze({}) };

var ACTORREGISTRYBLOCK = {
    CONSUMERS: {},
    AFTERHOOKS: Object.freeze({})
};

var DISPATCHBLOCK = {
    SCRIPTLOADTIMEOUT: 5000,
    POLLERRECIPIENTS: Object.freeze({ BLOCKCOMPILER: true }),
    BROADCASTRECIPIENTS: Object.freeze({ BROADCAST: true }),
    SUPPRESSIBLETYPES: Object.freeze({}),
    BATCHABLETYPES: Object.freeze({}),
    BATCHWINDOWS: Object.freeze({}),
    VERBOSITYTHRESHOLD: Object.freeze({ LOGLINE: 'DEBUG' }),
    RESPONSETYPES: Object.freeze({}),
    CCCHANDLERS: Object.freeze({}),
    BATCHBUFFERS: {},
    VERBOSITY: 3
};

function GETACTORCONSUMER(ACTORNAME) {
    return typeof ACTORREGISTRYBLOCK.CONSUMERS[ACTORNAME] === 'function'
	? ACTORREGISTRYBLOCK.CONSUMERS[ACTORNAME]
	: null;
}

function REGISTERDISPATCH(ACTORNAME, BEHAVIOR) {
    if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
	throw new Error('[REGISTERDISPATCH] ACTORNAME must be a non-empty string');
    }
    if (typeof BEHAVIOR !== 'function') {
	throw new Error('[REGISTERDISPATCH] BEHAVIOR must be a function');
    }
    var WRAPPED = function (ENV, MESSAGE) {
	return Promise.resolve().then(function () { return BEHAVIOR(ENV, MESSAGE); });
    };
    ACTORREGISTRYBLOCK.CONSUMERS[ACTORNAME] = WRAPPED;
    return WRAPPED;
}

function REGISTERACTORAFTERHOOK(ACTORNAME, FN) {
    if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
	throw new Error('[REGISTERACTORAFTERHOOK] ACTORNAME must be a non-empty string');
    }
    if (typeof FN !== 'function') {
	throw new Error('[REGISTERACTORAFTERHOOK] FN must be a function');
    }
    var CURRENT = ACTORREGISTRYBLOCK.AFTERHOOKS;
    var LIST = Object.prototype.hasOwnProperty.call(CURRENT, ACTORNAME) ? CURRENT[ACTORNAME] : [];
    var NEXT = copykeys(CURRENT, {});
    NEXT[ACTORNAME] = Object.freeze(LIST.concat([FN]));
    ACTORREGISTRYBLOCK.AFTERHOOKS = Object.freeze(NEXT);
    return FN;
}

function GETACTORAFTERHOOKS(ACTORNAME) {
    var CURRENT = ACTORREGISTRYBLOCK.AFTERHOOKS;
    return Object.prototype.hasOwnProperty.call(CURRENT, ACTORNAME) ? CURRENT[ACTORNAME] : [];
}

function DISPATCHAFTERHOOKS(ACTORNAME, ENV, MESSAGE, OUT) {
    return GETACTORAFTERHOOKS(ACTORNAME).reduce(function (ACC, HOOK) {
	try {
	    var NEXTENV = HOOK(ACC, MESSAGE, OUT);
	    return NEXTENV !== undefined ? NEXTENV : ACC;
	} catch (E) {
	    return ACC;
	}
    }, ENV);
}

function GETENVFROMWORLDMAP() { return WORLDMAPBLOCK.current; }

function UPDATEWORLDMAP(ENV) {
    var NEXT = Object.freeze(ENV && typeof ENV === 'object' ? ENV : {});
    WORLDMAPBLOCK.current = NEXT;
    (NEXT.OBSERVERS || []).forEach(function (OBSERVER) {
	try { OBSERVER(NEXT); } catch (ERR) { }
    });
    return NEXT;
}

function READWORLDMAP(PATH) {
    var NOW = WORLDMAPBLOCK.current;
    if (typeof PATH !== 'string' || PATH.length === 0) return NOW;
    return PATH.split('.').reduce(function (AT, KEY) {
	return (AT !== null && AT !== undefined && typeof AT === 'object') ? AT[KEY] : undefined;
    }, NOW);
}

function MERGEWORLDMAP(PATCH) {
    if (PATCH === null || typeof PATCH !== 'object') return WORLDMAPBLOCK.current;
    var NOW = WORLDMAPBLOCK.current;
    var NEXT = copykeys(NOW, {});
    Object.keys(PATCH).forEach(function (K) {
	if (WORLDMAPREGISTRATIONS[K] !== true) NEXT[K] = PATCH[K];
    });
    if (PATCH.ACTOR !== null && typeof PATCH.ACTOR === 'object') {
	var SLOTS = copykeys(NOW.ACTOR || {}, {});
	Object.keys(PATCH.ACTOR).forEach(function (K) { SLOTS[K] = PATCH.ACTOR[K]; });
	NEXT.ACTOR = SLOTS;
    }
    if (Array.isArray(PATCH.OBSERVERS)) {
	NEXT.OBSERVERS = PATCH.OBSERVERS.reduce(function (SEEN, OBS) {
	    return SEEN.indexOf(OBS) === -1 ? SEEN.concat([OBS]) : SEEN;
	}, NOW.OBSERVERS || []);
    }
    return UPDATEWORLDMAP(NEXT);
}

function WITHWORLDMAP(WORK) {
    var BEFORE = WORLDMAPBLOCK.current;
    var RESULT = WORK(BEFORE);
    var AFTER = (RESULT !== null && typeof RESULT === 'object' && RESULT.ENV !== undefined) ? RESULT.ENV : BEFORE;
    if (AFTER !== BEFORE) MERGEWORLDMAP(AFTER);
    return RESULT;
}

function REGISTERSLOT(ACTORNAME, SLOT) {
    if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
	throw new Error('[REGISTERSLOT] ACTORNAME must be a non-empty string');
    }
    if (SLOT === undefined) throw new Error('[REGISTERSLOT] SLOT must be a value');
    var NOW = WORLDMAPBLOCK.current;
    var SLOTS = copykeys(NOW.ACTOR || {}, {});
    SLOTS[ACTORNAME] = SLOT;
    var NEXT = copykeys(NOW, {});
    NEXT.ACTOR = SLOTS;
    return UPDATEWORLDMAP(NEXT);
}

function GETSLOT(ACTORNAME) {
    var SLOTS = READWORLDMAP('ACTOR');
    return (SLOTS !== null && typeof SLOTS === 'object') ? SLOTS[ACTORNAME] : undefined;
}

function REGISTERACTORSTATE(ACTORNAME, INITIAL) {
    if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
	throw new Error('[REGISTERACTORSTATE] ACTORNAME must be a non-empty string');
    }
    if (ACTORNAME === WORLDMAPACTORNAME) return UPDATEWORLDMAP(INITIAL);
    var EXISTING = GETSLOT(ACTORNAME);
    if (EXISTING !== undefined) return EXISTING;
    return REGISTERSLOT(ACTORNAME, INITIAL === undefined ? {} : INITIAL);
}

function GETACTORSTATE(ACTORNAME) {
    if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
	throw new Error('[GETACTORSTATE] ACTORNAME must be a non-empty string');
    }
    if (ACTORNAME === WORLDMAPACTORNAME) return WORLDMAPBLOCK.current;
    return GETSLOT(ACTORNAME);
}

function SETACTORSTATE(ACTORNAME, ENV) {
    if (typeof ACTORNAME !== 'string' || ACTORNAME.length === 0) {
	throw new Error('[SETACTORSTATE] ACTORNAME must be a non-empty string');
    }
    if (ACTORNAME === WORLDMAPACTORNAME) return UPDATEWORLDMAP(ENV);
    REGISTERSLOT(ACTORNAME, ENV === undefined ? {} : ENV);
    return ENV;
}

function SETDISPATCHVERBOSITY(LVL) {
    if (LVL !== undefined) DISPATCHBLOCK.VERBOSITY = LVL;
    return DISPATCHBLOCK.VERBOSITY;
}

function SETWORLDMAPVERBOSITY(LVL) {
    if (LVL === undefined) return WORLDMAPBLOCK.current;
    SETDISPATCHVERBOSITY(LVL);
    if (typeof SENDINSTRUCTION === 'function') {
	SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', { UPDATES: [{ PATH: 'VERBOSITY', VALUE: LVL }] });
	return WORLDMAPBLOCK.current;
    }
    var NEXT = copykeys(WORLDMAPBLOCK.current, {});
    NEXT.VERBOSITY = LVL;
    return UPDATEWORLDMAP(NEXT);
}

function ENSUREENVSLICE(ENV, SLICENAME, INITFN) {
    var E = ENV || {};
    if (E[SLICENAME] !== undefined && E[SLICENAME] !== null) return E;
    var NEXT = copykeys(E, {});
    NEXT[SLICENAME] = (typeof INITFN === 'function') ? INITFN() : {};
    return NEXT;
}

function DISPATCHPROJECT(VALUE, MESSAGE, ACTORNAME) {
    var OUT = { ENV: undefined, RESPONSE: undefined };
    if (VALUE === undefined || VALUE === true || VALUE === false || VALUE === null || typeof VALUE !== 'object') {
	return OUT;
    }
    if (Object.prototype.hasOwnProperty.call(VALUE, 'ENV') || Object.prototype.hasOwnProperty.call(VALUE, 'RESPONSE')) {
	if (Object.prototype.hasOwnProperty.call(VALUE, 'ENV')) OUT.ENV = VALUE.ENV;
	if (Object.prototype.hasOwnProperty.call(VALUE, 'RESPONSE')) OUT.RESPONSE = VALUE.RESPONSE;
	return OUT;
    }
    OUT.ENV = VALUE;
    return OUT;
}

function DISPATCHPUBLISH(ACTORNAME, ENV) {
    if (ENV === undefined || ENV === null) return;
    if (ACTORNAME === WORLDMAPACTORNAME) { UPDATEWORLDMAP(ENV); return; }
    SETACTORSTATE(ACTORNAME, ENV);
}

function ERRORCAUSECHAIN(E) {
    if (E === undefined || E === null) return [];
    if (typeof E === 'string') return [{ MESSAGE: E }];
    var HEAD = { MESSAGE: String(E.message === undefined ? (E.MESSAGE === undefined ? String(E) : E.MESSAGE) : E.message) };
    var D = (E.diagnostic !== null && typeof E.diagnostic === 'object') ? E.diagnostic
      : ((E.DIAGNOSTIC !== null && typeof E.DIAGNOSTIC === 'object') ? E.DIAGNOSTIC : null);
    if (D !== null) {
	HEAD.KIND = D.KIND;
	HEAD.PHASE = D.ORIGINPHASE !== undefined ? D.ORIGINPHASE : D.PHASE;
	HEAD.BLOCKID = D.BLOCKID;
	HEAD.PIPELINE = D.PIPELINE;
	HEAD.STAGEPATH = D.STAGEPATH;
	if (Array.isArray(D.CHAIN)) return D.CHAIN.concat([HEAD]);
    }
    return [HEAD];
}

function DISPATCHRESPOND(MESSAGE, RESPONSE, ACTORNAME) {
    if (MESSAGE && MESSAGE.WAITMODE === 'promise') return;
    if (RESPONSE !== undefined && MESSAGE.SENDER && MESSAGE.TAG) {
	var RESPONSESPEC = MESSAGE.RESPONSESPEC || MESSAGE.responseSpec;
	var RESPONSETYPE = (RESPONSESPEC && (RESPONSESPEC.responsetype || RESPONSESPEC.responseType)) || 'response';
	SENDRESPONSE(MESSAGE.SENDER, MESSAGE.TAG, RESPONSE, ACTORNAME, RESPONSETYPE);
    }
    if (MESSAGE && MESSAGE.CCCTOKEN !== undefined) {
	var CCCFAILED = RESPONSE !== null && typeof RESPONSE === 'object' && RESPONSE.ERROR !== undefined;
	CCCNOTIFY(MESSAGE.CCCTOKEN, {
	    TYPE: MESSAGE.TYPE,
	    TAG: MESSAGE.TAG,
	    SENDER: MESSAGE.SENDER,
	    RECIPIENT: ACTORNAME,
	    RESPONSE: RESPONSE,
	    FAILED: CCCFAILED,
	    CAUSE: CCCFAILED === true ? ERRORCAUSECHAIN(RESPONSE.ERROR) : []
	});
    }
}

function DISPATCHINSTALL(INSTALLER, MESSAGE) {
    if (MESSAGE && MESSAGE.WAITMODE === 'promise') return;
    if (typeof INSTALLER === 'function') INSTALLER(MESSAGE);
}

function DISPATCHTOACTOR(ACTORNAME, BEHAVIOR, MESSAGE, INSTALLER) {
    if (typeof BEHAVIOR !== 'function') {
	return Promise.reject(new Error('[DISPATCHTOACTOR] BEHAVIOR must be a function'));
    }
    var ENV = GETACTORSTATE(ACTORNAME);
    if (ENV === undefined) ENV = {};
    function PUBLISH(RESOLVED) {
	var OUT = DISPATCHPROJECT(RESOLVED, MESSAGE, ACTORNAME);
	DISPATCHPUBLISH(ACTORNAME, OUT.ENV);
	DISPATCHINSTALL(INSTALLER, MESSAGE);
	DISPATCHRESPOND(MESSAGE, OUT.RESPONSE, ACTORNAME);
	return RESOLVED;
    }
    var RESOLVED;
    try { RESOLVED = BEHAVIOR(ENV, MESSAGE); } catch (ERR) { return Promise.reject(ERR); }
    if (RESOLVED !== null && typeof RESOLVED === 'object' && typeof RESOLVED.then === 'function') {
	return RESOLVED.then(PUBLISH);
    }
    return Promise.resolve(PUBLISH(RESOLVED));
}

function DISPATCHIMMUTABLE(ACTORNAME, BEHAVIOR, MESSAGE) {
    if (typeof BEHAVIOR !== 'function') {
	return Promise.reject(new Error('[DISPATCHIMMUTABLE] BEHAVIOR must be a function'));
    }
    return Promise.resolve().then(function () {
	var ENV = GETACTORSTATE(ACTORNAME);
	return BEHAVIOR(ENV === undefined ? {} : ENV, MESSAGE);
    });
}

function CREATETRIGGERREGISTRY() { return { current: Object.freeze({}) }; }

function REGISTERTRIGGER(REGISTRY, KEY, VALUE) {
    if (!REGISTRY || typeof REGISTRY !== 'object' || !REGISTRY.current) {
	throw new Error('[REGISTERTRIGGER] REGISTRY must be a trigger-registry value');
    }
    if (typeof KEY !== 'string' || KEY.length === 0) {
	throw new Error('[REGISTERTRIGGER] KEY must be a non-empty string');
    }
    var NEXT = copykeys(REGISTRY.current, {});
    NEXT[KEY] = VALUE;
    REGISTRY.current = Object.freeze(NEXT);
    return VALUE;
}

function UNREGISTERTRIGGER(REGISTRY, KEY) {
    if (!REGISTRY || typeof REGISTRY !== 'object' || !REGISTRY.current) return false;
    if (typeof KEY !== 'string' || KEY.length === 0) return false;
    if (!Object.prototype.hasOwnProperty.call(REGISTRY.current, KEY)) return false;
    var NEXT = Object.keys(REGISTRY.current).reduce(function (ACC, K) {
	if (K !== KEY) ACC[K] = REGISTRY.current[K];
	return ACC;
    }, {});
    REGISTRY.current = Object.freeze(NEXT);
    return true;
}

function GETTRIGGERMAP(REGISTRY) {
    return (REGISTRY && typeof REGISTRY === 'object' && REGISTRY.current) ? REGISTRY.current : {};
}

function CREATEGARBAGECOLLECTOR() { return { OBJECTS: Object.freeze([]), NEXTID: 1 }; }

function REGISTEROBJECT(GC, OBJ) {
    if (!GC || typeof GC !== 'object' || !Array.isArray(GC.OBJECTS)) {
	throw new Error('[REGISTEROBJECT] GC must be a garbage-collector value');
    }
    if (!OBJ || typeof OBJ !== 'object') throw new Error('[REGISTEROBJECT] OBJ must be an object');
    var ID = (OBJ.ID !== undefined) ? OBJ.ID : ('GCO' + GC.NEXTID);
    var ENTRY = copykeys(OBJ, {});
    ENTRY.ID = ID;
    if (ENTRY.SENTCOUNT === undefined) ENTRY.SENTCOUNT = 0;
    if (ENTRY.RECEIVEDCOUNT === undefined) ENTRY.RECEIVEDCOUNT = 0;
    GC.OBJECTS = Object.freeze(GC.OBJECTS.concat([ENTRY]));
    if (OBJ.ID === undefined) GC.NEXTID = GC.NEXTID + 1;
    return ID;
}

function LISTOBJECTS(GC) {
    return (GC && Array.isArray(GC.OBJECTS)) ? GC.OBJECTS.slice() : [];
}

function GCFINDOBJECT(GC, ID) {
    if (!GC || !Array.isArray(GC.OBJECTS)) return null;
    var FOUND = null;
    GC.OBJECTS.some(function (O) {
	if (O && O.ID === ID) { FOUND = O; return true; }
	return false;
    });
    return FOUND;
}

function INCREMENTSENT(GC, ID, N) {
    var O = GCFINDOBJECT(GC, ID);
    if (!O) return 0;
    var DELTA = (typeof N === 'number' && N > 0) ? N : 1;
    var NEXT = copykeys(O, {});
    NEXT.SENTCOUNT = (O.SENTCOUNT || 0) + DELTA;
    GC.OBJECTS = Object.freeze(GC.OBJECTS.map(function (X) { return (X && X.ID === ID) ? NEXT : X; }));
    return NEXT.SENTCOUNT;
}

function COLLECTENDED(GC) {
    if (!GC || !Array.isArray(GC.OBJECTS)) return 0;
    var BEFORE = GC.OBJECTS.length;
    var NEXT = GC.OBJECTS.filter(function (O) {
	if (!O) return false;
	var TERMINAL = O.STATUS === 'EXECUTED' || O.STATUS === 'FAILED' ||
	    O.STATUS === 'CANCELLED' || O.STATUS === 'STOPPED' || O.STATUS === 'SETTLED';
	if (!TERMINAL) return true;
	return (O.RECEIVEDCOUNT || 0) < (O.SENTCOUNT || 0);
    });
    GC.OBJECTS = Object.freeze(NEXT);
    return BEFORE - NEXT.length;
}

function GETSCRIPTLOADTIMEOUT() { return DISPATCHBLOCK.SCRIPTLOADTIMEOUT; }

function SETSCRIPTLOADTIMEOUT(MS) {
    if (typeof MS !== 'number' || MS <= 0 || Math.floor(MS) !== MS) {
	throw new Error('[SETSCRIPTLOADTIMEOUT] MS must be a positive integer');
    }
    var MAILBOX = typeof mailboxresolve === 'function' ? mailboxresolve('expectationtimeout') : null;
    if (MAILBOX !== null && MS >= MAILBOX) {
	throw new Error('[SETSCRIPTLOADTIMEOUT] MS must be strictly smaller than expectationtimeout');
    }
    DISPATCHBLOCK.SCRIPTLOADTIMEOUT = MS;
    return MS;
}

function REGISTERINSET(FIELD, NAME, TAG) {
    if (typeof NAME !== 'string' || NAME.length === 0) {
	throw new Error('[' + TAG + '] NAME must be a non-empty string');
    }
    var CURRENT = DISPATCHBLOCK[FIELD];
    if (CURRENT[NAME] === true) return NAME;
    var NEXT = copykeys(CURRENT, {});
    NEXT[NAME] = true;
    DISPATCHBLOCK[FIELD] = Object.freeze(NEXT);
    return NAME;
}

function GETPOLLERRECIPIENTS() { return DISPATCHBLOCK.POLLERRECIPIENTS; }
function REGISTERPOLLERRECIPIENT(NAME) { return REGISTERINSET('POLLERRECIPIENTS', NAME, 'REGISTERPOLLERRECIPIENT'); }
function GETBROADCASTRECIPIENTS() { return DISPATCHBLOCK.BROADCASTRECIPIENTS; }
function REGISTERBROADCASTRECIPIENT(NAME) { return REGISTERINSET('BROADCASTRECIPIENTS', NAME, 'REGISTERBROADCASTRECIPIENT'); }
function GETSUPPRESSIBLETYPES() { return DISPATCHBLOCK.SUPPRESSIBLETYPES; }
function REGISTERSUPPRESSIBLETYPE(TYPE) { return REGISTERINSET('SUPPRESSIBLETYPES', TYPE, 'REGISTERSUPPRESSIBLETYPE'); }
function GETBATCHABLETYPES() { return DISPATCHBLOCK.BATCHABLETYPES; }
function REGISTERBATCHABLETYPE(TYPE) { return REGISTERINSET('BATCHABLETYPES', TYPE, 'REGISTERBATCHABLETYPE'); }
function GETRESPONSETYPES() { return DISPATCHBLOCK.RESPONSETYPES; }
function REGISTERRESPONSETYPE(TYPE) { return REGISTERINSET('RESPONSETYPES', TYPE, 'REGISTERRESPONSETYPE'); }
function GETBATCHWINDOWS() { return DISPATCHBLOCK.BATCHWINDOWS; }
function GETVERBOSITYTHRESHOLD() { return DISPATCHBLOCK.VERBOSITYTHRESHOLD; }

function SETBATCHWINDOW(TYPE, MS) {
    if (typeof TYPE !== 'string' || TYPE.length === 0) throw new Error('[SETBATCHWINDOW] TYPE must be a non-empty string');
    if (typeof MS !== 'number' || MS < 0 || Math.floor(MS) !== MS) throw new Error('[SETBATCHWINDOW] MS must be a non-negative integer');
    var NEXT = copykeys(DISPATCHBLOCK.BATCHWINDOWS, {});
    NEXT[TYPE] = MS;
    DISPATCHBLOCK.BATCHWINDOWS = Object.freeze(NEXT);
    return MS;
}

function SETVERBOSITYTHRESHOLD(TYPE, LEVEL) {
    if (typeof TYPE !== 'string' || TYPE.length === 0) throw new Error('[SETVERBOSITYTHRESHOLD] TYPE must be a non-empty string');
    var NEXT = copykeys(DISPATCHBLOCK.VERBOSITYTHRESHOLD, {});
    NEXT[TYPE] = LEVEL;
    DISPATCHBLOCK.VERBOSITYTHRESHOLD = Object.freeze(NEXT);
    return LEVEL;
}

function INFERDISPATCHSTRATEGY(RECIPIENT, TYPE, PAYLOAD, SENDER, TAG, RESPONSESPEC) {
    if (DISPATCHBLOCK.RESPONSETYPES[TYPE] === true) {
	return { route: 'mailbox', batch: false, suppress: false, reason: 'response-type' };
    }
    if (DISPATCHBLOCK.POLLERRECIPIENTS[RECIPIENT] === true) {
	return { route: 'mailbox', batch: false, suppress: false, reason: 'poller-recipient' };
    }
    if (DISPATCHBLOCK.BROADCASTRECIPIENTS[RECIPIENT] === true) {
	return { route: 'broadcast', batch: false, suppress: false, reason: 'broadcast-recipient' };
    }
    if (GETACTORCONSUMER(RECIPIENT) !== null) {
	if (DISPATCHBLOCK.BATCHABLETYPES[TYPE] === true) {
	    return { route: 'direct', batch: true, suppress: false, reason: 'batchable-to-actor' };
	}
	return { route: 'direct', batch: false, suppress: false, reason: 'known-actor' };
    }
    if (DISPATCHBLOCK.SUPPRESSIBLETYPES[TYPE] === true) {
	var LEVEL = DISPATCHBLOCK.VERBOSITYTHRESHOLD[TYPE];
	var CURRENT = getverbosity(DISPATCHBLOCK.VERBOSITY);
	var LEVELVAL = resolvelevel(LEVEL);
	if (CURRENT !== null && LEVELVAL !== null && CURRENT < LEVELVAL) {
	    return { route: 'mailbox', batch: false, suppress: true, reason: 'suppressed-below-threshold' };
	}
    }
    if (DISPATCHBLOCK.BATCHABLETYPES[TYPE] === true) {
	return { route: 'mailbox', batch: true, suppress: false, reason: 'batchable-to-mailbox' };
    }
    return { route: 'mailbox', batch: false, suppress: false, reason: 'fallback' };
}

function REGISTERCCCHANDLER(TOKEN, HANDLER) {
    if (typeof TOKEN !== 'string' || TOKEN.length === 0) throw new Error('[REGISTERCCCHANDLER] TOKEN must be a non-empty string');
    if (typeof HANDLER !== 'function') throw new Error('[REGISTERCCCHANDLER] HANDLER must be a function');
    var NEXT = copykeys(DISPATCHBLOCK.CCCHANDLERS, {});
    NEXT[TOKEN] = HANDLER;
    DISPATCHBLOCK.CCCHANDLERS = Object.freeze(NEXT);
    return HANDLER;
}

function UNREGISTERCCCHANDLER(TOKEN) {
    if (typeof TOKEN !== 'string' || TOKEN.length === 0) return false;
    if (!Object.prototype.hasOwnProperty.call(DISPATCHBLOCK.CCCHANDLERS, TOKEN)) return false;
    var NEXT = Object.keys(DISPATCHBLOCK.CCCHANDLERS).reduce(function (ACC, K) {
	if (K !== TOKEN) ACC[K] = DISPATCHBLOCK.CCCHANDLERS[K];
	return ACC;
    }, {});
    DISPATCHBLOCK.CCCHANDLERS = Object.freeze(NEXT);
    return true;
}

function CCCNOTIFY(TOKEN, SIGNAL) {
    if (typeof TOKEN !== 'string' || TOKEN.length === 0) return;
    var HANDLER = DISPATCHBLOCK.CCCHANDLERS[TOKEN];
    if (typeof HANDLER !== 'function') return;
    try { HANDLER(SIGNAL); } catch (E) { }
}

function BATCHKEY(RECIPIENT, TYPE) { return RECIPIENT + '\u0000' + TYPE; }

function ENQUEUEBATCH(RECIPIENT, TYPE, MESSAGE, TAG, SENDER, RESPONSESPEC) {
    var KEY = BATCHKEY(RECIPIENT, TYPE);
    if (!DISPATCHBLOCK.BATCHBUFFERS[KEY]) {
	DISPATCHBLOCK.BATCHBUFFERS[KEY] = { RECIPIENT: RECIPIENT, TYPE: TYPE, ITEMS: [], TIMER: null };
    }
    var BUF = DISPATCHBLOCK.BATCHBUFFERS[KEY];
    BUF.ITEMS.push({ MESSAGE: MESSAGE, TAG: TAG, SENDER: SENDER, RESPONSESPEC: RESPONSESPEC });
    if (BUF.TIMER === null) {
	var MS = typeof DISPATCHBLOCK.BATCHWINDOWS[TYPE] === 'number' ? DISPATCHBLOCK.BATCHWINDOWS[TYPE] : 0;
	BUF.TIMER = setTimeout(function () { FLUSHBATCH(KEY); }, MS);
    }
    return TAG;
}

function FLUSHBATCH(KEY) {
    var BUF = DISPATCHBLOCK.BATCHBUFFERS[KEY];
    if (!BUF) return;
    delete DISPATCHBLOCK.BATCHBUFFERS[KEY];
    if (BUF.ITEMS.length === 0) return;
    var FIRST = BUF.ITEMS[0];
    var FLAT = {
	TYPE: BUF.TYPE,
	SENDER: FIRST.SENDER || 'system',
	TAG: FIRST.TAG,
	ITEMS: BUF.ITEMS.map(function (IT) { return IT.MESSAGE; })
    };
    if (FIRST.RESPONSESPEC) FLAT.RESPONSESPEC = FIRST.RESPONSESPEC;
    var CONSUMER = GETACTORCONSUMER(BUF.RECIPIENT);
    if (typeof CONSUMER === 'function') DISPATCHTOACTOR(BUF.RECIPIENT, CONSUMER, FLAT);
    else if (typeof SENDINSTRUCTION === 'function') SENDINSTRUCTION(BUF.RECIPIENT, BUF.TYPE, FLAT, FLAT.TAG, FLAT.SENDER);
}

function makebehaviour(ACTORNAME) {
    return function (ENV, MESSAGE) {
	var OUT = INVOKEHANDLER(ACTORNAME, ENV, MESSAGE);
	return OUT.matched !== true ? ENV : OUT.result;
    };
}

var colorcore = {
    createcolorconstants: function () {
	return Object.freeze({
	    candidatehues: [180, 150, 210, 120, 240, 60, 300, 90, 270],
	    saturations: [100, 80, 60, 40],
	    maxforegroundadjustments: 20
	});
    },

    rgbtohsl: function (r, g, b) {
	var nr = r / 255, ng = g / 255, nb = b / 255;
	var max = Math.max(nr, ng, nb);
	var min = Math.min(nr, ng, nb);
	var d = max - min;
	var l = (max + min) / 2;
	var s = d === 0 ? 0 : l > 0.5 ? d / (2 - max - min) : d / (max + min);
	var h = d === 0 ? 0 : (max === nr ? (ng - nb) / d + (ng < nb ? 6 : 0) : max === ng ? (nb - nr) / d + 2 : (nr - ng) / d + 4) / 6;
	return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    },

    hsltorgb: function (h, s, l) {
	var hn = h / 360, sn = s / 100, ln = l / 100;
	if (sn === 0) {
	    var val = Math.round(ln * 255);
	    return { r: val, g: val, b: val };
	}
	function hue2rgb(p, q, t) {
	    var tn = t < 0 ? t + 1 : (t > 1 ? t - 1 : t);
	    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
	    if (tn < 1 / 2) return q;
	    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
	    return p;
	}
	var q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
	var p = 2 * ln - q;
	return {
	    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
	    g: Math.round(hue2rgb(p, q, hn) * 255),
	    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255)
	};
    },

    parsecomponent: function (comp) {
	if (typeof comp === 'number') {
	    return comp === Math.floor(comp) && comp >= 0 && comp <= 255 ? comp : null;
	}
	if (typeof comp !== 'string') return null;
	var s = comp.trim();
	if (s === '') return null;
	var ishex = s.charAt(0) === '0' && (s.charAt(1) === 'x' || s.charAt(1) === 'X');
	if (ishex) {
	    var hexpart = s.slice(2);
	    if (!hexpart.split('').every(ishexdigit)) return null;
	    var val = parseInt(hexpart, 16);
	    return isNaN(val) || val < 0 || val > 255 ? null : val;
	}
	if (!s.split('').every(function (c) { return c >= '0' && c <= '9'; })) return null;
	var dec = parseInt(s, 10);
	return isNaN(dec) || dec < 0 || dec > 255 ? null : dec;
    },

    linearchannel: function (c) {
	var v = c / 255;
	if (v <= 0.04045) return v / 12.92;
	return Math.pow((v + 0.055) / 1.055, 2.4);
    },

    linearrgbtooklab: function (r, g, b) {
	var l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
	var m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
	var s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
	var lc = Math.cbrt(l), mc = Math.cbrt(m), sc = Math.cbrt(s);
	return [
	    0.2104542553 * lc + 0.7936177850 * mc - 0.0040720468 * sc,
	    1.9779984951 * lc - 2.4285922050 * mc + 0.4505937099 * sc,
	    0.0259040371 * lc + 0.7827717662 * mc - 0.8086757660 * sc
	];
    },

    oklabtolinearrgb: function (lv, av, bv) {
	var lc = lv + 0.3963377774 * av + 0.2158037573 * bv;
	var mc = lv - 0.1055613458 * av - 0.0638541728 * bv;
	var sc = lv - 0.0894841775 * av - 1.2914855480 * bv;
	var l = lc * lc * lc, m = mc * mc * mc, s = sc * sc * sc;
	return [
	    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
	    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
	    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
	];
    },

    oklchtorgb: function (lv, chroma, h, chromasteps) {
	var cap = (typeof chromasteps === 'number' && chromasteps > 0) ? chromasteps : 60;
	var radians = h * Math.PI / 180;
	function clamprgb(lin) {
	    return [
		Math.round(Math.max(0, Math.min(1, lin[0])) * 255),
		Math.round(Math.max(0, Math.min(1, lin[1])) * 255),
		Math.round(Math.max(0, Math.min(1, lin[2])) * 255)
	    ];
	}
	function step(n, c, lastrgb, lastok) {
	    if (n >= cap) return { rgb: clamprgb(lastrgb), ingamut: lastok };
	    var lin = colorcore.oklabtolinearrgb(lv, c * Math.cos(radians), c * Math.sin(radians));
	    var ok = lin[0] >= -0.0001 && lin[0] <= 1.0001 &&
		lin[1] >= -0.0001 && lin[1] <= 1.0001 &&
		lin[2] >= -0.0001 && lin[2] <= 1.0001;
	    if (ok) return { rgb: clamprgb(lin), ingamut: true };
	    return function () { return step(n + 1, c * 0.97, lin, ok); };
	}
	return trampoline(step)(0, chroma, [0, 0, 0], false);
    },

    rgbtooklch: function (r, g, b) {
	var lab = colorcore.linearrgbtooklab(colorcore.linearchannel(r), colorcore.linearchannel(g), colorcore.linearchannel(b));
	var h = Math.atan2(lab[2], lab[1]) * 180 / Math.PI;
	return { L: lab[0], chroma: Math.sqrt(lab[1] * lab[1] + lab[2] * lab[2]), h: h < 0 ? h + 360 : h };
    },

    pad2: function (n) { return n < 16 ? '0' + n.toString(16) : n.toString(16); },

    hextorgb: function (input, core) {
	var c = core || colorcore;
	if (typeof input !== 'string') return [0, 0, 0];
	var trimmed = input.trim();
	if (trimmed.indexOf('rgb(') === 0) {
	    var close = trimmed.indexOf(')');
	    if (close === -1) return [0, 0, 0];
	    var parts = trimmed.slice(4, close).split(',').map(function (s) { return c.parsecomponent(s.trim()); });
	    return parts.length === 3 && parts.every(function (n) { return n !== null; }) ? parts : [0, 0, 0];
	}
	var hex = trimmed.charAt(0) === '#'
	    ? trimmed.slice(1)
	    : ((trimmed.charAt(0) === '0' && (trimmed.charAt(1) === 'x' || trimmed.charAt(1) === 'X')) ? trimmed.slice(2) : trimmed);
	if (hex.length !== 6 || !hex.split('').every(ishexdigit)) return [0, 0, 0];
	return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
    },

    rgbtohex: function (r, g, b, core) {
	var c = core || colorcore;
	var nums = [r, g, b].map(c.parsecomponent);
	if (nums.some(function (n) { return n === null; })) return '#000000';
	return '#' + nums.map(function (n) { return c.pad2(n); }).join('');
    },

    hsltohex: function (h, s, l, core) {
	var c = core || colorcore;
	var rgb = c.hsltorgb(h, s, l);
	return c.rgbtohex(rgb.r, rgb.g, rgb.b, c);
    },

    relativeluminance: function (rgb) {
	return 0.2126 * colorcore.linearchannel(rgb[0]) +
	    0.7152 * colorcore.linearchannel(rgb[1]) +
	    0.0722 * colorcore.linearchannel(rgb[2]);
    },

    extractinlinestyle: function (el, prop) { return el.style[prop] || ''; }
};

var colorharmony = {
    shifthues: function (hex, shifts, core) {
	var hsl = core.rgbtohsl.apply(null, core.hextorgb(hex, core));
	return shifts.map(function (shift) { return core.hsltohex((hsl.h + shift + 360) % 360, hsl.s, hsl.l, core); });
    },
    complementary: function (hex, harmony, core) { return harmony.shifthues(hex, [180], core); },
    analogous: function (hex, count, step, core) {
	var cnt = count === undefined ? 3 : count;
	var st = step === undefined ? 30 : step;
	var hsl = core.rgbtohsl.apply(null, core.hextorgb(hex, core));
	var starth = hsl.h - (st * (cnt - 1)) / 2;
	return rangemap(cnt, function (i) { return core.hsltohex(((starth + i * st) % 360 + 360) % 360, hsl.s, hsl.l, core); });
    },
    triadic: function (hex, harmony, core) { return [hex].concat(harmony.shifthues(hex, [120, 240], core)); },
    splitcomplementary: function (hex, harmony, core) { return [hex].concat(harmony.shifthues(hex, [150, 210], core)); },
    tetradic: function (hex, harmony, core) { return [hex].concat(harmony.shifthues(hex, [60, 180, 240], core)); },
    monochromatic: function (hex, count, lightnessrange, core) {
	var cnt = count === undefined ? 5 : count;
	var lr = lightnessrange === undefined ? 60 : lightnessrange;
	var hsl = core.rgbtohsl.apply(null, core.hextorgb(hex, core));
	var startl = Math.max(0, hsl.l - lr / 2);
	var endl = Math.min(100, hsl.l + lr / 2);
	return rangemap(cnt, function (i) {
	    return core.hsltohex(hsl.h, hsl.s, cnt === 1 ? hsl.l : startl + ((endl - startl) * i) / (cnt - 1), core);
	});
    },
    shades: function (hex, count, core) {
	var cnt = count === undefined ? 5 : count;
	var hsl = core.rgbtohsl.apply(null, core.hextorgb(hex, core));
	return rangemap(cnt, function (i) { return core.hsltohex(hsl.h, hsl.s, cnt === 1 ? hsl.l : hsl.l - (hsl.l * i) / (cnt - 1), core); });
    },
    tints: function (hex, count, core) {
	var cnt = count === undefined ? 5 : count;
	var hsl = core.rgbtohsl.apply(null, core.hextorgb(hex, core));
	return rangemap(cnt, function (i) { return core.hsltohex(hsl.h, hsl.s, cnt === 1 ? hsl.l : hsl.l + ((100 - hsl.l) * i) / (cnt - 1), core); });
    },
    pick: function (colors, index) { return colors[Math.max(0, Math.min(index, colors.length - 1))]; },
    colorharmonyscore: function (fghex, bghex, core) {
	var fghsl = core.rgbtohsl.apply(null, core.hextorgb(fghex, core));
	var bghsl = core.rgbtohsl.apply(null, core.hextorgb(bghex, core));
	var huedist = Math.abs(fghsl.h - bghsl.h);
	var norm = huedist > 180 ? 360 - huedist : huedist;
	if (norm < 30) return 1;
	if (norm < 60) return 0.9;
	if (norm > 150 && norm < 180) return 0.95;
	if (norm > 90 && norm < 120) return 0.4;
	return 0.7;
    },
    getharmoniouspalette: function (basehex, count, options, harmony, core) {
	var cnt = count === undefined ? 3 : count;
	var opts = options || {};
	var scheme = opts.scheme || 'analogous';
	if (scheme === 'complementary') return harmony.complementary(basehex, harmony, core).slice(0, cnt);
	if (scheme === 'triadic') return harmony.triadic(basehex, harmony, core).slice(0, cnt);
	if (scheme === 'split') return harmony.splitcomplementary(basehex, harmony, core).slice(0, cnt);
	if (scheme === 'tetradic') return harmony.tetradic(basehex, harmony, core).slice(0, cnt);
	return harmony.analogous(basehex, cnt, opts.step, core);
    },
    emphasize: function (color, bg, intensity, core) {
	var power = intensity === undefined ? 1 : intensity;
	var fghsl = core.rgbtohsl.apply(null, core.hextorgb(String(color), core));
	var bghsl = core.rgbtohsl.apply(null, core.hextorgb(String(bg), core));
	var h = Math.abs(fghsl.h - bghsl.h) < 30 ? (fghsl.h + 30) % 360 : fghsl.h;
	var s = Math.min(100, fghsl.s + 15 * power);
	var l = Math.abs(fghsl.l - bghsl.l) < 40
	    ? (fghsl.l > bghsl.l ? Math.min(100, fghsl.l + 20) : Math.max(0, fghsl.l - 20))
	    : fghsl.l;
	return core.hsltohex(h, s, l, core);
    }
};

var colorcontrast = {
    contrastratio: function (color1, color2, core) {
	var l1 = core.relativeluminance(Array.isArray(color1) ? color1 : core.hextorgb(color1, core));
	var l2 = core.relativeluminance(Array.isArray(color2) ? color2 : core.hextorgb(color2, core));
	return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    },
    computeforeground: function (desired, bg, minratio, contrast, core) {
	var target = minratio === undefined ? 4.5 : minratio;
	if (contrast.contrastratio(desired, bg, core) >= target) return desired;
	var consts = core.createcolorconstants();
	var bghsl = core.rgbtohsl.apply(null, core.hextorgb(bg, core));
	var step = bghsl.l > 50 ? -5 : 5;
	function adjust(attempt, current) {
	    if (attempt === 0 || contrast.contrastratio(current, bg, core) >= target) return current;
	    var hsl = core.rgbtohsl.apply(null, core.hextorgb(current, core));
	    return adjust(attempt - 1, core.hsltohex(hsl.h, hsl.s, Math.max(0, Math.min(100, hsl.l + step)), core));
	}
	return adjust(consts.maxforegroundadjustments, desired);
    },
    contrastinglevel: function (colors, bg, level, contrast, core) {
	var lvl = level === undefined ? 50 : level;
	var sorted = colors.slice().sort(function (a, b) {
	    return contrast.contrastratio(a, bg, core) - contrast.contrastratio(b, bg, core);
	});
	return sorted[Math.round((lvl / 100) * (sorted.length - 1))];
    },
    emphaticlevel: function (color, bg, level, harmony, core) {
	return harmony.emphasize(color, bg, ((level === undefined ? 50 : level) / 100) * 2, core);
    },
    getcontrastingpalette: function (basehex, mincontrast, options, core, contrast) {
	var minc = mincontrast === undefined ? 4.5 : mincontrast;
	var opts = options || {};
	var consts = core.createcolorconstants();
	var bgrgb = core.hextorgb(basehex, core);
	var bghsl = core.rgbtohsl.apply(null, bgrgb);
	var direction = core.relativeluminance(bgrgb) > 0.4 ? 'lighter' : 'darker';
	var hues = consts.candidatehues.map(function (s) { return (bghsl.h + s) % 360; });
	function findbestlight(hue, sat, low, high, attempt) {
	    if (attempt >= 30) return null;
	    var mid = Math.round((low + high) / 2);
	    if (contrast.contrastratio(core.hsltohex(hue, sat, mid, core), basehex, core) >= minc) return mid;
	    return direction === 'lighter'
		? findbestlight(hue, sat, Math.min(100, low + 5), high, attempt + 1)
		: findbestlight(hue, sat, low, Math.max(0, high - 5), attempt + 1);
	}
	var results = hues.reduce(function (acc, hue) {
	    return consts.saturations.reduce(function (inner, sat) {
		var best = findbestlight(hue, sat, direction === 'lighter' ? 25 : 0, direction === 'lighter' ? 50 : 25, 0);
		if (best !== null) {
		    var fghex = core.hsltohex(hue, sat, best, core);
		    inner.push({ hex: fghex, ratio: contrast.contrastratio(fghex, basehex, core) });
		}
		return inner;
	    }, acc);
	}, []);
	var unique = results.reduce(function (acc, r) {
	    var lower = r.hex.toLowerCase();
	    if (acc.seen.indexOf(lower) === -1) { acc.seen.push(lower); acc.unique.push(r); }
	    return acc;
	}, { seen: [], unique: [] }).unique.sort(function (a, b) { return a.ratio - b.ratio; });
	var limited = opts.maxcolors !== undefined && opts.maxcolors !== null ? unique.slice(0, opts.maxcolors) : unique;
	return limited.map(function (c) { return c.hex; });
    },
    getoptimalforeground: function (bghex, minratio, options, harmony, contrast, core) {
	var target = minratio === undefined ? 4.5 : minratio;
	var opts = options || {};
	var palette = harmony.getharmoniouspalette(bghex, 5, { scheme: opts.scheme || 'complementary' }, harmony, core);
	if (palette.length < 5) palette = harmony.getharmoniouspalette(bghex, 5, { scheme: 'analogous' }, harmony, core);
	var candidates = palette.map(function (c) {
	    return {
		hex: c,
		ratio: contrast.contrastratio(c, bghex, core),
		harmony: harmony.colorharmonyscore(c, bghex, core)
	    };
	}).filter(function (c) { return c.ratio >= target; });
	if (candidates.length === 0) {
	    var light = contrast.getcontrastingpalette(bghex, target, {}, core, contrast);
	    return light.length ? light[0] : contrast.computeforeground('#ffffff', bghex, target, contrast, core);
	}
	var pref = opts.preference || 'balanced';
	candidates.sort(function (a, b) {
	    if (pref === 'contrast') return b.ratio - a.ratio;
	    if (pref === 'harmony') return b.harmony - a.harmony;
	    return (b.ratio * 0.5 + b.harmony * 0.5) - (a.ratio * 0.5 + a.harmony * 0.5);
	});
	return candidates[0].hex;
    }
};

var colorpalettes = {
    lcurve: function (anchors, h) {
	if (!anchors || anchors.length < 2) throw new Error('[colorpalettes.lcurve] anchors must be at least two pairs');
	var hn = ((h % 360) + 360) % 360;
	function scan(i) {
	    if (i >= anchors.length - 1) return anchors[anchors.length - 1][1];
	    var h0 = anchors[i][0], v0 = anchors[i][1], h1 = anchors[i + 1][0], v1 = anchors[i + 1][1];
	    if (hn >= h0 && hn <= h1) return h1 === h0 ? v1 : v0 + (v1 - v0) * (hn - h0) / (h1 - h0);
	    return scan(i + 1);
	}
	return scan(0);
    },
    clamp: function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); },
    solvel: function (h, chroma, bg, target, options) {
	var opts = options || {};
	var samples = (typeof opts.samples === 'number' && opts.samples > 1) ? opts.samples : 5;
	var steps = (typeof opts.steps === 'number' && opts.steps > 0) ? opts.steps : 50;
	var chromasteps = (typeof opts.chromasteps === 'number' && opts.chromasteps > 0) ? opts.chromasteps : 60;
	var bgrgb = typeof bg === 'string' ? colorcore.hextorgb(bg, colorcore) : bg;
	var grid = rangemap(samples, function (k) {
	    var lk = k / (samples - 1);
	    var rgb = colorcore.oklchtorgb(lk, chroma, h, chromasteps).rgb;
	    return { l: lk, cr: colorcontrast.contrastratio(rgb, bgrgb, colorcore) };
	});
	function findbracket(j) {
	    if (j >= samples - 1) return { kind: 'none' };
	    var sj = grid[j].cr - target;
	    var sj1 = grid[j + 1].cr - target;
	    if (sj === 0) return { kind: 'exact', l: grid[j].l };
	    if (sj1 === 0) return { kind: 'exact', l: grid[j + 1].l };
	    if ((sj < 0 && sj1 > 0) || (sj > 0 && sj1 < 0)) return { kind: 'bracket', idx: j };
	    return findbracket(j + 1);
	}
	var found = findbracket(0);
	if (found.kind === 'exact') return { L: found.l, approximate: false };
	if (found.kind === 'none') {
	    var best = grid.reduce(function (b, cur) {
		return Math.abs(cur.cr - target) < Math.abs(b.cr - target) ? cur : b;
	    }, grid[0]);
	    return { L: best.l, approximate: true };
	}
	function bisect(n, lo, hi, slo) {
	    var mid = (lo + hi) / 2;
	    if (n >= steps) return mid;
	    var midrgb = colorcore.oklchtorgb(mid, chroma, h, chromasteps).rgb;
	    var midcr = colorcontrast.contrastratio(midrgb, bgrgb, colorcore) - target;
	    if ((midcr < 0 && slo < 0) || (midcr > 0 && slo > 0)) {
		return function () { return bisect(n + 1, mid, hi, midcr); };
	    }
	    return function () { return bisect(n + 1, lo, mid, slo); };
	}
	var j = found.idx;
	return { L: trampoline(bisect)(0, grid[j].l, grid[j + 1].l, grid[j].cr - target), approximate: false };
    },
    generate: function (rulesetfn, overrides) {
	if (typeof rulesetfn !== 'function') throw new Error('[colorpalettes.generate] ruleset must be a function');
	return rulesetfn(overrides || {});
    }
};

function colorcoreof(sc) {
    return (sc && sc.color && sc.color.core) || colorcore;
}

function scannumberend(str, i) {
    if (i >= str.length) return i;
    var c = str.charAt(i);
    return ((c >= '0' && c <= '9') || c === '.') ? scannumberend(str, i + 1) : i;
}

var stylizercore = {
    createstylizerconstants: function () {
	return Object.freeze({
	    safeprops: Object.freeze([
		'color', 'font-family', 'font-size', 'font-weight', 'font-style',
		'line-height', 'text-align', 'cursor', 'letter-spacing', 'word-spacing',
		'text-transform', 'text-decoration', 'font-variant'
	    ]),
	    blockdisplayvalues: Object.freeze(['block', 'grid']),
	    blocktags: Object.freeze(['div', 'section', 'article', 'header', 'footer', 'nav', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li']),
	    defaultmingap: 12,
	    defaultminratio: 4.5
	});
    },
    cameltokebab: function (str) {
	if (typeof str !== 'string') return str;
	return str.split('').reduce(function (out, ch) {
	    return (ch >= 'A' && ch <= 'Z') ? out + '-' + ch.toLowerCase() : out + ch;
	}, '');
    },
    kebabcamel: function (str) {
	if (typeof str !== 'string') return str;
	function scan(i, out) {
	    if (i >= str.length) return out;
	    var ch = str.charAt(i);
	    if (ch === '-' && i + 1 < str.length && str.charAt(i + 1) >= 'a' && str.charAt(i + 1) <= 'z') {
		return function () { return scan(i + 2, out + str.charAt(i + 1).toUpperCase()); };
	    }
	    return function () { return scan(i + 1, out + ch); };
	}
	return trampoline(scan)(0, '');
    },
    tokenizewhitespace: function (str) {
	var s = String(str);
	function scan(i, cur, tokens) {
	    if (i >= s.length) return cur !== '' ? tokens.concat([cur]) : tokens;
	    var ch = s.charAt(i);
	    if (iswhitespace(ch)) {
		return function () { return scan(i + 1, '', cur !== '' ? tokens.concat([cur]) : tokens); };
	    }
	    return function () { return scan(i + 1, cur + ch, tokens); };
	}
	return trampoline(scan)(0, '', []);
    },
    parselength: function (value, referencepx, viewport) {
	var ref = referencepx === undefined ? 16 : referencepx;
	var keywords = { auto: 1, medium: 1.3, large: 1.5, small: 0.7, tiny: 0.5 };
	function vpwidth(vp) {
	    if (typeof vp === 'number') return vp;
	    if (!vp || typeof vp !== 'object') return 0;
	    return typeof vp.WIDTH === 'number' ? vp.WIDTH : (typeof vp.width === 'number' ? vp.width : 0);
	}
	function vpheight(vp) {
	    if (vp && typeof vp === 'object') {
		if (typeof vp.HEIGHT === 'number') return vp.HEIGHT;
		if (typeof vp.height === 'number') return vp.height;
	    }
	    return vpwidth(vp);
	}
	var factors = {
	    px: 1, '': 1,
	    '%': function (n, r) { return (n / 100) * r; },
	    em: function (n, r) { return n * r; },
	    rem: function (n) { return n * 16; },
	    pt: function (n) { return n * (96 / 72); },
	    pc: function (n) { return n * 16; },
	    'in': function (n) { return n * 96; },
	    cm: function (n) { return n * (96 / 2.54); },
	    mm: function (n) { return n * (96 / 25.4); },
	    q: function (n) { return n * (96 / 101.6); },
	    vw: function (n, r, vp) { return (n * vpwidth(vp)) / 100; },
	    vh: function (n, r, vp) { return (n * vpheight(vp)) / 100; },
	    vmin: function (n, r, vp) { return (n * Math.min(vpwidth(vp), vpheight(vp))) / 100; },
	    vmax: function (n, r, vp) { return (n * Math.max(vpwidth(vp), vpheight(vp))) / 100; }
	};
	if (typeof value === 'number') return value;
	if (!value) return 0;
	var val = keywords[value] !== undefined ? ref * keywords[value] : value;
	var str = String(val).trim();
	var i = (str.charAt(0) === '+' || str.charAt(0) === '-') ? 1 : 0;
	var end = scannumberend(str, i);
	var num = parseFloat(str.slice(0, end));
	var factor = factors[str.slice(end).toLowerCase()];
	if (factor === undefined) return NaN;
	return typeof factor === 'function' ? factor(num, ref, viewport) : num * factor;
    },
    computebasespacing: function (viewportwidth) {
	var scale = Math.min(1, (viewportwidth || 960) / 960);
	function round(v) { return Math.round(v); }
	return {
	    pad: round(16 * scale),
	    margin: round(8 * scale),
	    listindent: round(24 * scale),
	    codepad: round(12 * scale),
	    cardpad: round(12 * scale),
	    btnpadv: round(8 * scale),
	    btnpadh: round(16 * scale),
	    gap: round(8 * scale),
	    scale: scale
	};
    },
    computepanemaxwidth: function (viewportwidth, panerole) {
	var vw = (typeof viewportwidth !== 'number' || viewportwidth <= 0) ? 1024 : viewportwidth;
	var role = panerole === undefined ? 'reading-column' : panerole;
	if (vw < 960) return Math.round(vw);
	var spacing = stylizercore.computebasespacing(vw);
	var avail = vw - 2 * spacing.pad;
	return Math.round(role === 'app-shell' ? avail : Math.min(avail, 72 * 16 * 0.5));
    },
    parseshorthandlengths: function (value, referencepx, sc) {
	if (!value) return null;
	var core = sc || stylizercore;
	var tokens = core.tokenizewhitespace(String(value));
	if (!tokens.length) return null;
	var t = core.parselength(tokens[0], referencepx);
	var r = tokens[1] !== undefined ? core.parselength(tokens[1], referencepx) : t;
	var b = tokens[2] !== undefined ? core.parselength(tokens[2], referencepx) : t;
	var l = tokens[3] !== undefined ? core.parselength(tokens[3], referencepx) : r;
	if (!isFinite(t) || !isFinite(r) || !isFinite(b) || !isFinite(l)) return null;
	return { top: t, right: r, bottom: b, left: l };
    },
    color: {
	core: colorcore,
	harmony: colorharmony,
	contrast: colorcontrast
    }
};

function formatdebugtrace(error, framelist) {
    var err = error || {};
    var message = (typeof err === 'string') ? err : (err.message || 'unknown error');
    var copy = (Array.isArray(framelist) ? framelist : []).slice().reverse();
    var items = copy.map(function (frame, idx) {
	var fnname = (frame.meta && frame.meta.label) || (frame.fn && frame.fn.name) || 'anonymous';
	var callerid = (frame.meta && frame.meta.callerid) || 'unknown';
	var argarray = Array.isArray(frame.args) ? frame.args : [frame.args];
	var safeargs = argarray.map(function (a) {
	    if (a === null) return 'null';
	    if (a === undefined) return 'undefined';
	    if (typeof a === 'object') {
		try {
		    var str = JSON.stringify(a, function (key, value) {
			if (key === 'container' || key === 'canvas' ||
			    (typeof HTMLElement !== 'undefined' && value instanceof HTMLElement)) return '[DOMNODE]';
			return value;
		    });
		    return str.length > 120 ? str.slice(0, 120) + '...' : str;
		} catch (e) { return '{...}'; }
	    }
	    return String(a).slice(0, 120);
	}).join(', ');
	var pipestatekeys = frame.pipestate ? Object.keys(frame.pipestate).join(', ') : 'none';
	return '<li style="margin-bottom:1.5rem;border-left:4px solid #333;padding-left:1rem;">' +
	    '<span style="color:#f0f;font-weight:bold;">#' + (copy.length - 1 - idx) + '</span>' +
	    '<span style="color:#0ff;font-weight:bold;margin-left:0.5rem;">' + escapehtml(fnname) + '</span>' +
	    '<span style="color:#aa0;font-size:0.8rem;margin-left:0.5rem;">[' + escapehtml(callerid) + ']</span>' +
	    '<div style="margin-top:0.3rem;color:#666;font-size:0.9em;">Args: <span style="color:#aaa;">(' + escapehtml(safeargs) + ')</span></div>' +
	    '<div style="color:#666;font-size:0.9em;">Pipe State: <span style="color:#888;">{' + escapehtml(pipestatekeys) + '}</span></div></li>';
    }).join('');
    return '<div class="debug-trace" style="font-family:monospace;background:#111;color:#eee;padding:2rem;overflow-y:auto;height:100vh;font-size:14px;line-height:1.6;">' +
	'<h3 style="color:#ff5555;border-bottom:2px solid #ff5555;padding-bottom:0.5rem;margin-top:0;">FATAL EXCEPTION :: SYSTEMHALT</h3>' +
	'<p style="font-size:1.2em;color:#fff;"><strong>Error:</strong> ' + escapehtml(message) + '</p>' +
	'<div style="margin-top:1.5rem;color:#888;text-transform:uppercase;font-size:0.8em;letter-spacing:1px;">Pervasive Continuation Trace</div>' +
	'<ul style="list-style:none;padding:0;margin-top:1rem;">' + items + '</ul></div>';
}

var apiconfigblock = {
    config: null,
    debug: { master: false, callsites: {}, endpoints: {} }
};

function setapiconfig(cfg) {
    if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) {
	apiconfigblock.config = null;
	return null;
    }
    apiconfigblock.config = Object.freeze({
	authurl: (typeof cfg.authurl === 'string' && cfg.authurl.length > 0) ? cfg.authurl : (typeof cfg.authUrl === 'string' ? cfg.authUrl : ''),
	routerurl: (typeof cfg.routerurl === 'string' && cfg.routerurl.length > 0) ? cfg.routerurl : (typeof cfg.routerUrl === 'string' ? cfg.routerUrl : ''),
	apibase: (typeof cfg.apibase === 'string' && cfg.apibase.length > 0) ? cfg.apibase : (typeof cfg.apiBase === 'string' ? cfg.apiBase : '')
    });
    return apiconfigblock.config;
}

function setapidebug(cfg) {
    var c = (cfg && typeof cfg === 'object') ? cfg : {};
    apiconfigblock.debug = Object.freeze({
	master: c.master === true,
	callsites: Object.freeze(copykeys(c.callsites || {}, {})),
	endpoints: Object.freeze(copykeys(c.endpoints || {}, {}))
    });
    return apiconfigblock.debug;
}

function apidebugenabled(callsiteid, endpoint) {
    var d = apiconfigblock.debug;
    if (Object.prototype.hasOwnProperty.call(d.callsites, callsiteid)) return d.callsites[callsiteid] === true;
    var ep = endpoint === undefined ? callsiteid : endpoint;
    if (Object.prototype.hasOwnProperty.call(d.endpoints, ep)) return d.endpoints[ep] === true;
    return d.master === true;
}

function createapiconstants() {
    var api = apiconfigblock.config || {};
    return Object.freeze({
	AUTHURL: typeof api.authurl === 'string' ? api.authurl : '',
	ROUTERURL: typeof api.routerurl === 'string' ? api.routerurl : '',
	APIBASE: typeof api.apibase === 'string' ? api.apibase : ''
    });
}

function legibilityrowsfrom(fields, rows) {
    return rows.map(function (a) {
	return fields.reduce(function (o, f, i) { o[f] = a[i]; return o; }, {});
    });
}

function legibilityfixnames() {
    return Object.freeze(['text-foreground', 'font-size', 'line-height', 'letter-spacing', 'word-spacing', 'paragraph-spacing', 'min-target', 'text-align', 'outline', 'component-boundary', 'underline', 'tabindex', 'accessible-name', 'presentation-table']);
}

function legibilityscopes() {
    return Object.freeze(['SELF', 'CONTEXT', 'CONTENT', 'STATE', 'PROCESS']);
}

var legibilityprofile = Object.freeze({
    version: 'wcag22+wcag30wd/6',
    defaults: Object.freeze({ profile: 'aa', maxpasses: 8, mingap: 12 }),
    profiles: Object.freeze({
	aa: Object.freeze({ levels: ['A', 'AA'] }),
	aaa: Object.freeze({ levels: ['A', 'AA', 'AAA'] }),
	compound: Object.freeze({ levels: ['A', 'AA', 'AAA'] })
    }),
    rows: Object.freeze(legibilityrowsfrom(['ROW', 'ORDER', 'CONCERN', 'DOC', 'SC', 'LEVEL', 'METRIC', 'SCOPE', 'THRESHOLD', 'UNIT', 'EXEMPT', 'FIX', 'ANNOTATE', 'STATUS', 'EVIDENCE'], [
	['L01', 1, 'colour', 'WCAG22', '1.4.3', 'AA', 'wcag2-ratio', 'CONTEXT', 4.5, 'ratio', ['incidental', 'logotype'], 'text-foreground', 'contrast', 'VERIFIED', 'D2:560-572'],
	['L02', 2, 'colour', 'WCAG22', '1.4.3', 'AA', 'wcag2-ratio', 'CONTEXT', 3, 'ratio', ['incidental', 'logotype'], 'text-foreground', 'contrast-large', 'VERIFIED', 'D2:562-564,2367-2369'],
	['L03', 3, 'colour', 'WCAG22', '1.4.6', 'AAA', 'wcag2-ratio', 'CONTEXT', 7, 'ratio', ['incidental', 'logotype'], 'text-foreground', 'contrast-enhanced', 'VERIFIED', 'D2:611-623'],
	['L04', 4, 'colour', 'WCAG22', '1.4.11', 'AA', 'wcag2-ratio-nontext', 'CONTEXT', 3, 'ratio', ['inactive', 'ua-determined'], 'component-boundary', 'nontext-contrast', 'VERIFIED', 'D2:715-721'],
	['L06', 5, 'colour', 'WCAG22', '1.4.1', 'A', 'semantics', 'CONTEXT', 1, 'boolean', [], 'underline', 'not-colour-only', 'VERIFIED', 'D2:534'],
	['L07', 6, 'size', 'HOUSE', null, 'HOUSE', 'spacing', 'CONTEXT', 12, 'px', [], 'font-size', 'text-size', 'HOUSE', 'renderactorstyle.js:784'],
	['L08', 7, 'size', 'WCAG22', '1.4.12', 'AA', 'spacing', 'CONTEXT', 1.5, 'ratio', ['script-exempt'], 'line-height', 'text-spacing', 'PROXY', 'D2:732'],
	['L09', 8, 'size', 'WCAG22', '1.4.12', 'AA', 'spacing', 'CONTEXT', 2, 'ratio', ['script-exempt'], 'paragraph-spacing', 'text-spacing', 'PROXY', 'D2:733'],
	['L10', 9, 'size', 'WCAG22', '1.4.12', 'AA', 'spacing', 'CONTEXT', 0.12, 'em', ['script-exempt'], 'letter-spacing', 'text-spacing', 'PROXY', 'D2:734'],
	['L11', 10, 'size', 'WCAG22', '1.4.12', 'AA', 'spacing', 'CONTEXT', 0.16, 'em', ['script-exempt'], 'word-spacing', 'text-spacing', 'PROXY', 'D2:735'],
	['L12', 11, 'size', 'WCAG22', '1.4.8', 'AAA', 'size', 'CONTEXT', 80, 'characters', [], null, 'line-length', 'VERIFIED', 'D2:660'],
	['L13', 12, 'size', 'WCAG22', '1.4.8', 'AAA', 'size', 'CONTEXT', 1, 'boolean', [], 'text-align', 'justification', 'VERIFIED', 'D2:661'],
	['L14', 13, 'layout', 'WCAG22', '1.4.10', 'AA', 'structure', 'CONTEXT', 320, 'px', ['two-dimensional'], null, 'reflow', 'VERIFIED', 'D2:693-706'],
	['L15', 14, 'layout', 'WCAG22', '1.4.10', 'AA', 'structure', 'CONTEXT', 1, 'boolean', ['two-dimensional'], null, 'clipping', 'PROXY', 'D2:693'],
	['L16', 15, 'layout', 'HOUSE', null, 'HOUSE', 'structure', 'CONTEXT', 12, 'px', [], null, 'block-gap', 'HOUSE', 'renderactorcorrections.js:32'],
	['L17', 16, 'layout', 'HOUSE', null, 'HOUSE', 'structure', 'CONTEXT', 1, 'boolean', [], null, 'overlap', 'HOUSE', 'renderactorcorrections.js:82-94'],
	['L18', 17, 'layout', 'HOUSE', null, 'HOUSE', 'structure', 'CONTEXT', 1, 'boolean', [], null, 'overlay-zindex', 'HOUSE', 'renderactorcorrections.js:117-122'],
	['L19', 18, 'target', 'WCAG22', '2.5.8', 'AA', 'target', 'CONTEXT', 24, 'px', ['spacing-circle', 'equivalent', 'inline', 'ua-determined', 'essential'], 'min-target', 'target-size', 'VERIFIED', 'D2:1299-1314'],
	['L20', 19, 'target', 'WCAG22', '2.5.5', 'AAA', 'target', 'CONTEXT', 44, 'px', ['equivalent', 'inline', 'ua-determined', 'essential'], 'min-target', 'target-size', 'VERIFIED', 'D2:1252-1264'],
	['L21', 20, 'focus', 'WCAG22', '2.4.7', 'AA', 'focus', 'STATE', 1, 'boolean', [], 'outline', 'focus-visible', 'PROXY', 'D2:1070'],
	['L22', 21, 'focus', 'WCAG22', '2.4.11', 'AA', 'focus', 'STATE', 1, 'boolean', ['user-revealable'], null, 'focus-obscured', 'VERIFIED', 'D2:1116-1124'],
	['L23', 22, 'organization', 'WCAG22', '1.3.1', 'A', 'structure', 'CONTENT', 1, 'sequence', [], null, 'heading-order', 'PROXY', 'D2:462'],
	['L24', 23, 'organization', 'WCAG22', '1.3.1', 'A', 'structure', 'CONTENT', 1, 'boolean', [], null, 'landmarks', 'PROXY', 'D2:462'],
	['L25', 24, 'organization', 'WCAG22', '1.3.1', 'A', 'structure', 'CONTENT', 1, 'boolean', [], null, 'list-structure', 'PROXY', 'D2:462'],
	['L26', 25, 'organization', 'WCAG22', '1.3.1', 'A', 'structure', 'CONTENT', 1, 'boolean', [], null, 'table-headers', 'PROXY', 'D2:462'],
	['L27', 26, 'organization', 'WCAG22', '3.1.1', 'A', 'language', 'CONTENT', 1, 'boolean', [], null, 'page-language', 'VERIFIED', 'D2:1342'],
	['L28', 27, 'organization', 'WCAG22', '2.4.2', 'A', 'structure', 'CONTENT', 1, 'boolean', [], null, 'page-title', 'VERIFIED', 'D2:1025'],
	['L29', 28, 'semantics', 'WCAG22', '1.3.1', 'A', 'semantics', 'CONTEXT', 1, 'string', [], null, 'derived-kind', 'PROXY', 'D2:462'],
	['L30', 29, 'semantics', 'WCAG22', '4.1.2', 'A', 'semantics', 'CONTENT', 1, 'boolean', ['spec-standard'], null, 'accessible-name', 'VERIFIED', 'D2:1642-1646'],
	['L31', 30, 'meta', 'HOUSE', null, 'HOUSE', 'semantics', 'SELF', 1, 'string', [], null, 'provenance', 'HOUSE', 'legibilityprofile.js'],
	['L32', 31, 'focus', 'WCAG22', '2.4.13', 'AAA', 'focus', 'STATE', 3, 'ratio', ['ua-determined', 'spec-standard'], null, 'focus-appearance', 'PROXY', 'D2:1146-1154'],
	['L33', 32, 'semantics', 'WCAG22', '1.1.1', 'A', 'content', 'CONTENT', 1, 'boolean', ['decorative-role'], null, 'alt', 'VERIFIED', 'D2:319-360'],
	['L34', 33, 'organization', 'WCAG22', '1.3.1', 'A', 'structure', 'CONTENT', 1, 'boolean', [], null, 'fieldset-legend', 'PROXY', 'D2:462'],
	['L35', 34, 'organization', 'WCAG22', '1.3.1', 'A', 'structure', 'CONTENT', 1, 'boolean', [], null, 'th-scope', 'PROXY', 'D2:462'],
	['L36', 35, 'layout', 'WCAG22', '1.3.2', 'A', 'structure', 'CONTEXT', 1, 'sequence', ['positioned-reordered'], null, 'dom-order', 'PROXY', 'D2:490-500'],
	['L37', 36, 'semantics', 'WCAG22', '1.3.5', 'AA', 'forms', 'CONTENT', 1, 'boolean', ['no-known-purpose'], null, 'autocomplete', 'VERIFIED', 'D2:560'],
	['L38', 37, 'semantics', 'WCAG22', '1.4.5', 'AA', 'content', 'CONTENT', 1, 'boolean', ['logotype'], null, 'image-of-text', 'PROXY', 'D2:592'],
	['L39', 38, 'layout', 'WCAG22', '1.4.13', 'AA', 'motion', 'STATE', 1, 'boolean', ['user-revealable'], null, 'hover-content', 'PROXY', 'D2:759'],
	['L40', 39, 'semantics', 'WCAG22', '2.1.1', 'A', 'forms', 'CONTENT', 1, 'boolean', ['native-control'], null, 'keyboard', 'PROXY', 'D2:900'],
	['L41', 40, 'layout', 'WCAG22', '2.2.2', 'A', 'motion', 'CONTEXT', 5, 'seconds', ['user-initiated'], null, 'animation', 'PROXY', 'D2:960'],
	['L42', 41, 'organization', 'WCAG22', '2.4.1', 'A', 'structure', 'CONTENT', 1, 'boolean', ['landmark-set'], null, 'bypass', 'VERIFIED', 'D2:1010'],
	['L43', 42, 'organization', 'WCAG22', '2.4.3', 'A', 'structure', 'CONTEXT', 1, 'sequence', [], 'tabindex', 'focus-order', 'VERIFIED', 'D2:1034'],
	['L44', 43, 'semantics', 'WCAG22', '2.4.4', 'A', 'content', 'CONTENT', 1, 'boolean', ['image-link-named'], null, 'link-purpose', 'VERIFIED', 'D2:1046'],
	['L45', 44, 'semantics', 'WCAG22', '2.4.6', 'AA', 'content', 'CONTENT', 1, 'boolean', [], null, 'heading-text', 'VERIFIED', 'D2:1058'],
	['L46', 45, 'organization', 'WCAG22', '2.4.10', 'AAA', 'structure', 'CONTENT', 1, 'boolean', ['single-section'], null, 'section-headings', 'PROXY', 'D2:1082'],
	['L47', 46, 'semantics', 'WCAG22', '2.5.3', 'A', 'forms', 'CONTENT', 1, 'boolean', ['no-visible-label'], 'accessible-name', 'label-in-name', 'VERIFIED', 'D2:1180'],
	['L48', 47, 'semantics', 'WCAG22', '3.1.2', 'AA', 'language', 'CONTENT', 1, 'boolean', ['proper-noun'], null, 'lang-parts', 'PROXY', 'D2:1354'],
	['L49', 48, 'semantics', 'WCAG22', '3.3.2', 'A', 'forms', 'CONTENT', 1, 'boolean', ['no-input'], null, 'label-association', 'VERIFIED', 'D2:1420'],
	['L50', 49, 'semantics', 'WCAG22', '4.1.2', 'A', 'semantics', 'CONTENT', 1, 'boolean', ['spec-standard'], null, 'state-attributes', 'VERIFIED', 'D2:1642-1646'],
	['L51', 50, 'semantics', 'WCAG22', '4.1.3', 'AA', 'content', 'CONTENT', 1, 'boolean', ['static-region'], null, 'live-region', 'PROXY', 'D2:1660'],
	['L52', 51, 'semantics', 'WCAG21TECH', '1.3.1', 'A', 'semantics', 'CONTEXT', 1, 'boolean', [], null, 'semantic-element', 'PROXY', 'T:G115'],
	['L53', 52, 'organization', 'WCAG21TECH', '1.3.1', 'A', 'structure', 'CONTENT', 1, 'boolean', ['layout-table'], null, 'table-caption', 'VERIFIED', 'T:H39'],
	['L54', 53, 'semantics', 'WCAG21TECH', '1.1.1', 'A', 'forms', 'CONTENT', 1, 'boolean', ['no-input'], null, 'label-for', 'VERIFIED', 'T:H44'],
	['L55', 54, 'organization', 'WCAG21TECH', '1.3.1', 'A', 'structure', 'CONTENT', 1, 'boolean', ['inline-list'], null, 'list-elements', 'VERIFIED', 'T:H48'],
	['L56', 55, 'organization', 'WCAG21TECH', '1.3.1', 'A', 'structure', 'CONTENT', 1, 'boolean', [], 'presentation-table', 'tabular-markup', 'VERIFIED', 'T:H51']
    ])),
    families: Object.freeze(legibilityrowsfrom(['FAMILY', 'DOC', 'LINE', 'CRITERIA', 'ROWS', 'STATE'], [
	['Hue not relied on', 'WCAG30WD', 148, [{ SC: '1.4.1', LEVEL: 'A', LINE: 534 }], ['L06'], 'BOUND'],
	['Graphical object contrast sufficient', 'WCAG30WD', 149, [{ SC: '1.4.11', LEVEL: 'AA', LINE: 720 }], ['L04'], 'BOUND'],
	['Visual depth not relied on', 'WCAG30WD', 150, [], [], 'UNBOUND'],
	['Blocks of text readable (minimum)', 'WCAG30WD', 158, [{ SC: '1.4.8', LEVEL: 'AAA', LINE: 660 }], ['L12', 'L13'], 'BOUND'],
	['Text style readable (minimum)', 'WCAG30WD', 159, [{ SC: '1.4.8', LEVEL: 'AAA', LINE: 660 }], ['L12', 'L13'], 'BOUND'],
	['Text contrast sufficient (minimum)', 'WCAG30WD', 160, [{ SC: '1.4.3', LEVEL: 'AA', LINE: 560 }], ['L01', 'L02'], 'BOUND'],
	['Blocks of text adjustable', 'WCAG30WD', 161, [{ SC: '1.4.12', LEVEL: 'AA', LINE: 730 }], ['L08', 'L09', 'L10', 'L11'], 'BOUND-MECHANISM'],
	['Text style adjustable', 'WCAG30WD', 162, [{ SC: '1.4.12', LEVEL: 'AA', LINE: 734 }], ['L10', 'L11'], 'BOUND-MECHANISM'],
	['Text size adjustable', 'WCAG30WD', 163, [{ SC: '1.4.4', LEVEL: 'AA', LINE: 581 }], ['L07'], 'BOUND-MECHANISM'],
	['Text color adjustable', 'WCAG30WD', 164, [{ SC: '1.4.8', LEVEL: 'AAA', LINE: 659 }], [], 'BOUND-MECHANISM'],
	['Blocks of text readable (enhanced)', 'WCAG30WD', 165, [{ SC: '1.4.6', LEVEL: 'AAA', LINE: 611 }], ['L03'], 'BOUND'],
	['Text style readable (enhanced)', 'WCAG30WD', 166, [{ SC: '1.4.6', LEVEL: 'AAA', LINE: 611 }], ['L03'], 'BOUND'],
	['Text contrast sufficient (enhanced)', 'WCAG30WD', 167, [{ SC: '1.4.6', LEVEL: 'AAA', LINE: 611 }], ['L03'], 'BOUND'],
	['Text customizations retained', 'WCAG30WD', 168, [{ SC: '1.4.12', LEVEL: 'AA', LINE: 730 }, { SC: '1.4.4', LEVEL: 'AA', LINE: 581 }], ['L08', 'L09', 'L10', 'L11'], 'BOUND-MECHANISM'],
	['Human language detectable', 'WCAG30WD', 171, [{ SC: '3.1.1', LEVEL: 'A', LINE: 1342 }], ['L27'], 'BOUND'],
	['Default focus indicator used', 'WCAG30WD', 185, [{ SC: '2.4.7', LEVEL: 'AA', LINE: 1070 }], ['L21'], 'BOUND'],
	['Focus indicator contrast sufficient', 'WCAG30WD', 186, [{ SC: '2.4.13', LEVEL: 'AAA', LINE: 1146 }], ['L21', 'L32'], 'BOUND'],
	['Focus indicator size sufficient', 'WCAG30WD', 187, [{ SC: '2.4.13', LEVEL: 'AAA', LINE: 1148 }], ['L32'], 'BOUND'],
	['Pointer contrast sufficient', 'WCAG30WD', 192, [{ SC: '1.4.11', LEVEL: 'AA', LINE: 717 }], ['L04'], 'BOUND'],
	['Pointer visible', 'WCAG30WD', 195, [{ SC: '2.4.7', LEVEL: 'AA', LINE: 1070 }], ['L21'], 'BOUND-MECHANISM'],
	['Focus order meaningful', 'WCAG30WD', 200, [{ SC: '2.4.3', LEVEL: 'A', LINE: 1034 }], ['L43'], 'BOUND-MECHANISM'],
	['Interactive element contrast sufficient', 'WCAG30WD', 206, [{ SC: '1.4.11', LEVEL: 'AA', LINE: 717 }], ['L04'], 'BOUND'],
	['Interactive element names available', 'WCAG30WD', 207, [{ SC: '4.1.2', LEVEL: 'A', LINE: 1642 }], ['L30', 'L50'], 'BOUND'],
	['Label included in programmatic name', 'WCAG30WD', 210, [{ SC: '4.1.2', LEVEL: 'A', LINE: 1642 }], ['L47', 'L54'], 'BOUND'],
	['Roles, values, states, properties available', 'WCAG30WD', 211, [{ SC: '4.1.2', LEVEL: 'A', LINE: 1642 }], ['L29', 'L30'], 'BOUND']
    ]))
});

var legibilityrowtype = Object.freeze({
    FIELDS: Object.freeze(['ROW', 'ORDER', 'CONCERN', 'DOC', 'SC', 'LEVEL', 'METRIC', 'SCOPE', 'THRESHOLD', 'UNIT', 'EXEMPT', 'FIX', 'ANNOTATE', 'STATUS', 'EVIDENCE']),
    METRICS: Object.freeze(['wcag2-ratio', 'wcag2-ratio-nontext', 'spacing', 'size', 'target', 'focus', 'structure', 'semantics', 'content', 'forms', 'language', 'motion']),
    UNITS: Object.freeze(['ratio', 'boolean', 'px', 'em', 'characters', 'sequence', 'string', 'seconds']),
    LEVELS: Object.freeze(['A', 'AA', 'AAA', 'HOUSE']),
    STATUSES: Object.freeze(['VERIFIED', 'PROXY', 'HOUSE']),
    FIXES: legibilityfixnames(),
    SCOPES: legibilityscopes(),
    EXEMPTTOKENS: Object.freeze([
	'incidental', 'logotype', 'inactive', 'ua-determined', 'script-exempt', 'two-dimensional',
	'spacing-circle', 'equivalent', 'inline', 'essential', 'user-revealable', 'spec-standard',
	'decorative-role', 'positioned-reordered', 'no-known-purpose', 'native-control', 'user-initiated',
	'landmark-set', 'image-link-named', 'single-section', 'no-visible-label', 'proper-noun',
	'no-input', 'static-region', 'layout-table', 'inline-list'
    ])
});

function legibilityparsefail(reason, path, expected, received) {
    return { ok: false, value: null, error: { reason: reason, path: path, expected: expected, received: received } };
}

function legibilityparserow(row, index) {
    var path = 'rows[' + index + ']';
    if (row === null || typeof row !== 'object' || Array.isArray(row)) {
	return legibilityparsefail('KIND', path, 'object', row === null ? 'null' : (Array.isArray(row) ? 'array' : typeof row));
    }
    var missing = legibilityrowtype.FIELDS.reduce(function (acc, key) {
	if (acc !== null) return acc;
	return !Object.prototype.hasOwnProperty.call(row, key) ? key : null;
    }, null);
    if (missing !== null) return legibilityparsefail('MISSING', path + '.' + missing, 'field', 'absent');
    if (typeof row.ROW !== 'string' || row.ROW.length === 0) return legibilityparsefail('KIND', path + '.ROW', 'non-empty string', typeof row.ROW);
    if (typeof row.ORDER !== 'number' || !isFinite(row.ORDER)) return legibilityparsefail('KIND', path + '.ORDER', 'finite number', typeof row.ORDER);
    if (typeof row.THRESHOLD !== 'number' || !isFinite(row.THRESHOLD)) return legibilityparsefail('KIND', path + '.THRESHOLD', 'finite number', typeof row.THRESHOLD);
    if (legibilityrowtype.METRICS.indexOf(row.METRIC) === -1) return legibilityparsefail('ENUM', path + '.METRIC', legibilityrowtype.METRICS, String(row.METRIC));
    if (legibilityrowtype.UNITS.indexOf(row.UNIT) === -1) return legibilityparsefail('ENUM', path + '.UNIT', legibilityrowtype.UNITS, String(row.UNIT));
    if (legibilityrowtype.SCOPES.indexOf(row.SCOPE) === -1) return legibilityparsefail('ENUM', path + '.SCOPE', legibilityrowtype.SCOPES, String(row.SCOPE));
    if (legibilityrowtype.LEVELS.indexOf(row.LEVEL) === -1) return legibilityparsefail('ENUM', path + '.LEVEL', legibilityrowtype.LEVELS, String(row.LEVEL));
    if (legibilityrowtype.STATUSES.indexOf(row.STATUS) === -1) return legibilityparsefail('ENUM', path + '.STATUS', legibilityrowtype.STATUSES, String(row.STATUS));
    if (row.FIX !== null && legibilityrowtype.FIXES.indexOf(row.FIX) === -1) return legibilityparsefail('ENUM', path + '.FIX', legibilityrowtype.FIXES, String(row.FIX));
    if (!Array.isArray(row.EXEMPT)) return legibilityparsefail('KIND', path + '.EXEMPT', 'array', typeof row.EXEMPT);
    var badexempt = row.EXEMPT.reduce(function (acc, tok, e) {
	if (acc !== null) return acc;
	return legibilityrowtype.EXEMPTTOKENS.indexOf(tok) === -1 ? { idx: e, tok: tok } : null;
    }, null);
    if (badexempt !== null) return legibilityparsefail('ENUM', path + '.EXEMPT[' + badexempt.idx + ']', legibilityrowtype.EXEMPTTOKENS, String(badexempt.tok));
    if (row.STATUS === 'VERIFIED' && (typeof row.EVIDENCE !== 'string' || row.EVIDENCE.length === 0)) {
	return legibilityparsefail('KIND', path + '.EVIDENCE', 'non-empty string for VERIFIED', 'absent');
    }
    return { ok: true, value: row, error: null };
}

function parselegibilityprofile(profile) {
    if (!profile || typeof profile !== 'object' || !Array.isArray(profile.rows)) {
	return legibilityparsefail('KIND', 'profile', 'object with rows array', profile === null ? 'null' : typeof profile);
    }
    function step(i) {
	if (i >= profile.rows.length) return { ok: true, value: profile.rows, error: null };
	var r = legibilityparserow(profile.rows[i], i);
	if (r.ok !== true) return r;
	return step(i + 1);
    }
    return step(0);
}

function legibilityrow(rowid) {
    return legibilityprofile.rows.reduce(function (found, row) {
	return found !== null ? found : (row.ROW === rowid ? row : null);
    }, null);
}

function legibilitylevels(profile) {
    var named = legibilityprofile.profiles[profile];
    return named === undefined ? null : named.levels;
}

function legibilityrows(profile) {
    var parsed = parselegibilityprofile(legibilityprofile);
    if (parsed.ok !== true) {
	var perr = new Error('[LEGIBILITY] profile row ' + parsed.error.path + ' failed parse: expected ' + String(parsed.error.expected) + ' got ' + String(parsed.error.received));
	perr.diagnostic = { KIND: 'legibilityprofileinvalid', PATH: parsed.error.path, REASON: parsed.error.reason, EXPECTED: parsed.error.expected, RECEIVED: parsed.error.received };
	throw perr;
    }
    var levels = legibilitylevels(profile);
    if (levels === null) return [];
    return legibilityprofile.rows.filter(function (row) {
	return row.LEVEL === 'HOUSE' || levels.indexOf(row.LEVEL) !== -1;
    });
}

function legibilityfamilystate(family, profile) {
    if (family.ROWS.length === 0) return 'UNCHECKED';
    var levels = legibilitylevels(profile);
    if (levels === null) return 'UNCHECKED';
    var inscope = family.ROWS.reduce(function (cnt, rowid) {
	var row = legibilityrow(rowid);
	return (row !== null && (row.LEVEL === 'HOUSE' || levels.indexOf(row.LEVEL) !== -1)) ? cnt + 1 : cnt;
    }, 0);
    return inscope === 0 ? 'UNCHECKED' : 'CHECKED';
}

var frameworkblockblock = { current: Object.freeze({}) };

function registerframeworkblock(id, spec) {
    if (typeof id !== 'string' || id.length === 0) throw new TypeError('[frameworkblock] id must be a non-empty string');
    if (!spec || typeof spec !== 'object') throw new TypeError('[frameworkblock] spec must be an object: ' + id);
    if (spec.type !== 'fn') throw new TypeError('[frameworkblock] type must be "fn": ' + id);
    if (!spec.inputs || typeof spec.inputs !== 'object') throw new TypeError('[frameworkblock] inputs must be an object: ' + id);
    if (!spec.outputs || typeof spec.outputs !== 'object') throw new TypeError('[frameworkblock] outputs must be an object: ' + id);
    if (spec.deps !== undefined) throw new TypeError('[frameworkblock] a primitive declares no deps: ' + id);
    if (spec.purity !== 'pure') throw new TypeError('[frameworkblock] purity must be "pure": ' + id);
    if (Object.prototype.hasOwnProperty.call(frameworkblockblock.current, id)) {
	throw new Error('[frameworkblock] duplicate id: ' + id);
    }
    var next = copykeys(frameworkblockblock.current, {});
    next[id] = Object.freeze({
	id: id,
	type: spec.type,
	inputs: spec.inputs,
	outputs: spec.outputs,
	purity: spec.purity,
	meta: (spec.meta && typeof spec.meta === 'object') ? spec.meta : {},
	fn: typeof spec.fn === 'function' ? spec.fn : null
    });
    frameworkblockblock.current = Object.freeze(next);
}

function frameworkblockfn(id) {
    return Object.prototype.hasOwnProperty.call(frameworkblockblock.current, id)
	? frameworkblockblock.current[id].fn
	: null;
}

function frameworkblockids() {
    return Object.keys(frameworkblockblock.current);
}

function yjnodekind(n) {
    if (!n || typeof n !== 'object') return 'unknown';
    if (typeof n.tag === 'string') return 'element';
    if (typeof n.text === 'string') return 'text';
    return 'unknown';
}

function yjtagof(n) { return yjnodekind(n) === 'element' ? n.tag : ''; }

function yjattrsof(n) {
    if (yjnodekind(n) !== 'element') return {};
    return (n.attrs && typeof n.attrs === 'object' && !Array.isArray(n.attrs)) ? n.attrs : {};
}

function yjtextof(n) {
    if (!n || typeof n !== 'object') return '';
    if (typeof n.text === 'string') return n.text;
    if (Array.isArray(n.children)) {
	return n.children.reduce(function (acc, c) { return acc + yjtextof(c); }, '');
    }
    return '';
}

function yjsubnodes(n) {
    return (yjnodekind(n) === 'element' && Array.isArray(n.children)) ? n.children : [];
}

/* Consumer bodies may name this: the analyzer whitelists frameworkblockids(), and text that enters
   markup is escaped through the framework's own name rather than a body-local helper. */
registerframeworkblock('escapehtml', { type: 'fn', inputs: { value: 'string' }, outputs: { escaped: 'string' }, purity: 'pure' });
registerframeworkblock('yjnodekind', { type: 'fn', inputs: { n: 'node' }, outputs: { kind: 'string' }, purity: 'pure' });
registerframeworkblock('yjtagof',    { type: 'fn', inputs: { n: 'node' }, outputs: { tag: 'string' }, purity: 'pure' });
registerframeworkblock('yjattrsof',  { type: 'fn', inputs: { n: 'node' }, outputs: { attrs: 'object' }, purity: 'pure' });
registerframeworkblock('yjtextof',   { type: 'fn', inputs: { n: 'node' }, outputs: { text: 'string' }, purity: 'pure' });
registerframeworkblock('yjsubnodes', { type: 'fn', inputs: { n: 'node' }, outputs: { nodes: 'array' }, purity: 'pure' });

var yjrulestages = Object.freeze({
    structure: 'convert',
    classification: 'classify',
    style: 'rule',
    content: 'overrides'
});

function yjrulestage(effect) {
    if (typeof effect !== 'string' || !Object.prototype.hasOwnProperty.call(yjrulestages, effect)) {
	throw new Error('[rule] unknown effect: ' + String(effect));
    }
    return yjrulestages[effect];
}

function yjtruletagalias(tag) {
    var t = String(tag || '');
    if (t === 'dl' || t === 'dt' || t === 'dd') return 'pairs';
    if (t === 'td' || t === 'th' || t === 'tr' || t === 'table') return 'table';
    if (t === 'ul' || t === 'ol' || t === 'li') return 'list';
    if (t === 'h1' || t === 'h2' || t === 'h3' || t === 'h4' || t === 'h5' || t === 'h6') return 'heading';
    return '';
}

var yjpredicates = Object.freeze({
    hasrole: function (node) { return !!(node && node.attrs && typeof node.attrs['class'] === 'string' && node.attrs['class'].length > 0); },
    hasclass: function (node) { return !!(node && node.attrs && typeof node.attrs['class'] === 'string' && node.attrs['class'].length > 0); },
    isempty: function (node) { return !node || !Array.isArray(node.children) || node.children.length === 0; },
    istext: function (node) { return !!(node && typeof node.text === 'string'); },
    iselement: function (node) { return !!(node && typeof node.tag === 'string'); }
});

function yjtpredicate(name) {
    if (!Object.prototype.hasOwnProperty.call(yjpredicates, name)) {
	throw new Error('[rule] unknown predicate: ' + String(name));
    }
    return yjpredicates[name];
}

function yjtrulecheckwhen(when, at) {
    if (!when || typeof when !== 'object' || Array.isArray(when)) throw new Error(at + ' when must be an object');
    Object.keys(when).forEach(function (key) {
	var val = when[key];
	if (typeof val === 'function') throw new Error(at + ' when.' + key + ' is an anonymous predicate');
	if (key === 'pred') {
	    if (typeof val !== 'string') throw new Error(at + ' when.pred must name a predicate');
	    yjtpredicate(val);
	}
    });
    return true;
}

function yjtrulecheck(spec, index) {
    var at = '[rule] rule ' + String(index);
    if (!spec || typeof spec !== 'object' || Array.isArray(spec)) throw new Error(at + ' is not an object');
    if (typeof spec.effect !== 'string') throw new Error(at + ' declares no effect');
    yjrulestage(spec.effect);
    if (spec.category && spec.when) throw new Error(at + ' declares both category and when');
    if (!spec.category && !spec.when) throw new Error(at + ' declares neither category nor when');
    if (typeof spec.tag === 'string' && spec.tag.length > 0 && yjtruletagalias(spec.tag) === '') {
	throw new Error(at + ' carries tag:' + spec.tag + ' which resolves to no kind');
    }
    if (spec.effect === 'structure' && (spec.style || spec.stylefn)) throw new Error(at + ' is structure but carries a style effect');
    if (spec.effect === 'style' && (spec.do || spec.transform)) throw new Error(at + ' is style but carries a structural transform');
    if (spec.when) yjtrulecheckwhen(spec.when, at);
    return true;
}

function yjtruletable(rules) {
    var list = Array.isArray(rules) ? rules : [];
    return Object.freeze(list.map(function (src, i) {
	yjtrulecheck(src, i);
	return Object.freeze({
	    effect: src.effect,
	    stage: yjrulestage(src.effect),
	    category: src.category || null,
	    when: src.when || null,
	    tag: typeof src.tag === 'string' ? src.tag : '',
	    kind: (typeof src.tag === 'string' && src.tag.length > 0) ? yjtruletagalias(src.tag) : '',
	    style: src.style || null,
	    stylefn: src.stylefn || null,
	    'do': src['do'] || src.transform || null,
	    state: src.state || null,
	    note: typeof src.note === 'string' ? src.note : ''
	});
    }));
}

registerframeworkblock('rule.validate', {
    type: 'fn',
    purity: 'pure',
    meta: { effect: 'classification' },
    inputs: { rules: 'rule-table' },
    outputs: { rules: 'rule-table' },
    fn: function (input) { return { rules: yjtruletable(input.rules) }; }
});

var wtvoidtags = Object.freeze({
    area: true, base: true, br: true, col: true, embed: true,
    hr: true, img: true, input: true, link: true, meta: true,
    param: true, source: true, track: true, wbr: true
});

var wtrawtexttags = Object.freeze({ style: true, script: true });
var wtnonvisualtags = Object.freeze({ style: true, script: true, link: true, meta: true });

function wtcloneattrs(attrs) {
    return copykeys(attrs && typeof attrs === 'object' ? attrs : {}, {});
}

function wtsplitclasses(str) {
    if (typeof str !== 'string' || str.length === 0) return [];
    return str.split(' ').filter(function (s) { return s.length > 0; });
}

function wtaddclasstoken(attrs, token) {
    if (typeof token !== 'string' || token.length === 0) return wtcloneattrs(attrs);
    var base = wtcloneattrs(attrs);
    var tokens = wtsplitclasses(base['class']);
    if (tokens.indexOf(token) !== -1) return base;
    base['class'] = tokens.length > 0 ? tokens.join(' ') + ' ' + token : token;
    return base;
}

function wtmakenode(tag, rawtag, attrs, children, selfclose) {
    var node = { tag: tag, attrs: attrs || {}, children: children || [] };
    if (rawtag && rawtag !== tag) node.rawtag = rawtag;
    if (selfclose === true) node.selfclose = true;
    return node;
}

function wttrim(s) {
    if (typeof s !== 'string') return '';
    var len = s.length;
    function findstart(i) {
	if (i >= len) return len;
	if (iswhitespace(s.charAt(i))) return function () { return findstart(i + 1); };
	return i;
    }
    function findend(i) {
	if (i <= 0) return 0;
	if (iswhitespace(s.charAt(i - 1))) return function () { return findend(i - 1); };
	return i;
    }
    var start = trampoline(findstart)(0);
    var end = trampoline(findend)(len);
    return start >= end ? '' : s.substring(start, end);
}

function wtfindtagend(s, i) {
    function step(pos, quote) {
	if (pos >= s.length) return -1;
	var ch = s.charAt(pos);
	if (quote !== null) {
	    if (ch === quote) return function () { return step(pos + 1, null); };
	    return function () { return step(pos + 1, quote); };
	}
	if (ch === '>') return pos;
	if (ch === '"' || ch === "'") return function () { return step(pos + 1, ch); };
	return function () { return step(pos + 1, null); };
    }
    return trampoline(step)(i, null);
}

function wtfindspace(body, i) {
    function step(pos) {
	if (pos >= body.length) return -1;
	if (iswhitespace(body.charAt(pos))) return pos;
	return function () { return step(pos + 1); };
    }
    return trampoline(step)(i);
}

function wtskipws(s, i) {
    function step(pos) {
	if (pos >= s.length) return pos;
	if (iswhitespace(s.charAt(pos))) return function () { return step(pos + 1); };
	return pos;
    }
    return trampoline(step)(i);
}

function wtreadattrkey(s, i) {
    function step(pos) {
	if (pos >= s.length) return pos;
	var c = s.charAt(pos);
	if (iswhitespace(c) || c === '=') return pos;
	return function () { return step(pos + 1); };
    }
    return trampoline(step)(i);
}

function wtreadunquotedval(s, i) {
    function step(pos) {
	if (pos >= s.length) return pos;
	if (iswhitespace(s.charAt(pos))) return pos;
	return function () { return step(pos + 1); };
    }
    return trampoline(step)(i);
}

function wtparseattrs(str) {
    var attrs = {};
    if (typeof str !== 'string' || str.length === 0) return attrs;
    function step(i) {
	var start = wtskipws(str, i);
	if (start >= str.length) return attrs;
	var keyend = wtreadattrkey(str, start);
	var key = str.substring(start, keyend);
	if (key.length === 0) return function () { return step(start + 1); };
	var afterkey = wtskipws(str, keyend);
	if (afterkey >= str.length || str.charAt(afterkey) !== '=') {
	    attrs[key] = null;
	    return function () { return step(afterkey); };
	}
	var vstart = wtskipws(str, afterkey + 1);
	if (vstart >= str.length) { attrs[key] = ''; return attrs; }
	var q = str.charAt(vstart);
	if (q === '"' || q === "'") {
	    var close = str.indexOf(q, vstart + 1);
	    if (close === -1) { attrs[key] = str.substring(vstart + 1); return attrs; }
	    attrs[key] = str.substring(vstart + 1, close);
	    return function () { return step(close + 1); };
	}
	var vend = wtreadunquotedval(str, vstart);
	attrs[key] = str.substring(vstart, vend);
	return function () { return step(vend); };
    }
    return trampoline(step)(0);
}

function wtfindrawtextclose(lowerhtml, tagname, from) {
    var needle = '</' + tagname;
    function step(pos) {
	var idx = lowerhtml.indexOf(needle, pos);
	if (idx === -1) return null;
	var after = idx + needle.length;
	if (after < lowerhtml.length) {
	    var ch = lowerhtml.charAt(after);
	    if (ch !== '>' && !iswhitespace(ch)) return function () { return step(after); };
	}
	var gt = lowerhtml.indexOf('>', after);
	return gt === -1 ? null : { contentend: idx, tagend: gt + 1 };
    }
    return trampoline(step)(from);
}

function wtparsetag(html, i) {
    if (html.charAt(i) !== '<') return null;
    if (html.substring(i, i + 4) === '<!--') {
	var cend = html.indexOf('-->', i + 4);
	var endpos = cend === -1 ? html.length : cend + 3;
	return { kind: 'raw', raw: html.substring(i, endpos), endpos: endpos };
    }
    var firstafter = html.charAt(i + 1);
    if (firstafter === '!' || firstafter === '?') {
	var declend = wtfindtagend(html, i + 2);
	var dendpos = declend === -1 ? html.length : declend + 1;
	return { kind: 'raw', raw: html.substring(i, dendpos), endpos: dendpos };
    }
    var end = wtfindtagend(html, i + 1);
    if (end === -1) return null;
    var inner = html.substring(i + 1, end);
    if (inner.length === 0) return null;
    var isclose = inner.charAt(0) === '/';
    var isselfclose = !isclose && inner.charAt(inner.length - 1) === '/';
    var body = wttrim(isclose ? inner.substring(1) : (isselfclose ? inner.substring(0, inner.length - 1) : inner));
    if (body.length === 0) return { kind: 'skip', endpos: end + 1 };
    var spaceidx = wtfindspace(body, 0);
    var rawtag = spaceidx === -1 ? body : body.substring(0, spaceidx);
    var tag = rawtag.toLowerCase();
    if (isclose) return { kind: 'close', tag: tag, endpos: end + 1 };
    var attrs = wtparseattrs(spaceidx === -1 ? '' : body.substring(spaceidx + 1));
    if (wtrawtexttags[tag] === true) return { kind: 'rawtext', tag: tag, rawtag: rawtag, attrs: attrs, endpos: end + 1 };
    if (isselfclose || wtvoidtags[tag] === true) return { kind: 'void', tag: tag, rawtag: rawtag, attrs: attrs, selfclose: isselfclose, endpos: end + 1 };
    return { kind: 'open', tag: tag, rawtag: rawtag, attrs: attrs, endpos: end + 1 };
}

function wtparsehtml(html) {
    if (typeof html !== 'string' || html.length === 0) return [];
    var lowerhtml = html.toLowerCase();
    var root = { tag: 'wtroot', children: [] };
    var stack = [root];
    function popmatching(tag) {
	function findidx(idx) {
	    if (idx <= 0) return -1;
	    if (stack[idx].tag === tag) return idx;
	    return function () { return findidx(idx - 1); };
	}
	var matchidx = trampoline(findidx)(stack.length - 1);
	if (matchidx > 0) stack.length = matchidx;
    }
    function scan(i) {
	if (i >= html.length) return null;
	var parent = stack[stack.length - 1];
	if (html.charAt(i) === '<') {
	    var info = wtparsetag(html, i);
	    if (!info) {
		var nextlt = html.indexOf('<', i + 1);
		var textend = nextlt === -1 ? html.length : nextlt;
		parent.children.push({ text: html.substring(i, textend) });
		return function () { return scan(textend); };
	    }
	    if (info.kind === 'skip') return function () { return scan(info.endpos); };
	    if (info.kind === 'raw') { parent.children.push({ raw: info.raw }); return function () { return scan(info.endpos); }; }
	    if (info.kind === 'rawtext') {
		var closed = wtfindrawtextclose(lowerhtml, info.tag, info.endpos);
		var rawcontent = html.substring(info.endpos, closed ? closed.contentend : html.length);
		parent.children.push(wtmakenode(info.tag, info.rawtag, info.attrs, rawcontent ? [{ text: rawcontent }] : [], false));
		return closed ? function () { return scan(closed.tagend); } : null;
	    }
	    if (info.kind === 'void') {
		parent.children.push(wtmakenode(info.tag, info.rawtag, info.attrs, [], info.selfclose));
		return function () { return scan(info.endpos); };
	    }
	    if (info.kind === 'open') {
		var elem = wtmakenode(info.tag, info.rawtag, info.attrs, [], false);
		parent.children.push(elem);
		stack.push(elem);
		return function () { return scan(info.endpos); };
	    }
	    if (info.kind === 'close') { popmatching(info.tag); return function () { return scan(info.endpos); }; }
	}
	var nexttag = html.indexOf('<', i);
	var endpos = nexttag === -1 ? html.length : nexttag;
	parent.children.push({ text: html.substring(i, endpos) });
	return function () { return scan(endpos); };
    }
    trampoline(scan)(0);
    return root.children;
}

function wtserializeattr(k, v) {
    if (v === null || v === undefined) return ' ' + k;
    var sv = String(v);
    if (sv.indexOf('"') !== -1 && sv.indexOf("'") === -1) return ' ' + k + "='" + sv + "'";
    return ' ' + k + '="' + sv + '"';
}

function wtserializesingle(node) {
    if (!node) return '';
    if (typeof node.raw === 'string') return node.raw;
    if (typeof node.text === 'string') return node.text;
    if (typeof node.tag !== 'string') return '';
    var tagname = node.rawtag || node.tag;
    var attrs = node.attrs || {};
    var attrstr = Object.keys(attrs).map(function (k) { return wtserializeattr(k, attrs[k]); }).join('');
    var kids = Array.isArray(node.children) ? node.children : [];
    if (wtvoidtags[node.tag] === true || (node.selfclose === true && kids.length === 0)) {
	return '<' + tagname + attrstr + ' />';
    }
    return '<' + tagname + attrstr + '>' + kids.map(wtserializesingle).join('') + '</' + tagname + '>';
}

function wtserializenode(nodeornodes) {
    return Array.isArray(nodeornodes) ? nodeornodes.map(wtserializesingle).join('') : wtserializesingle(nodeornodes);
}

function wtvalidaterule(entry) {
    if (!entry || typeof entry !== 'object') throw new Error('[writertransformers] rule entry must be an object');
    if (typeof entry.name !== 'string' || entry.name.length === 0) throw new Error('[writertransformers] rule.name must be a non-empty string');
    var scope = entry.scope === undefined ? 'tree' : entry.scope;
    if (scope !== 'root' && scope !== 'tree') throw new Error('[writertransformers] rule "' + entry.name + '" scope must be "root" or "tree"');
    if (typeof entry.match !== 'function') throw new Error('[writertransformers] rule "' + entry.name + '" must supply a match function');
    if (typeof entry.transform !== 'function') throw new Error('[writertransformers] rule "' + entry.name + '" must supply a transform function');
    return Object.freeze({
	name: entry.name,
	scope: scope,
	match: entry.match,
	transform: entry.transform,
	path: Array.isArray(entry.path) ? Object.freeze(entry.path.slice()) : undefined
    });
}

function wtbuildset(order, rulesmap) {
    var frozenorder = Object.freeze(order.slice());
    var frozenrules = frozenorder.reduce(function (acc, name) { acc[name] = rulesmap[name]; return acc; }, {});
    return Object.freeze({ element: 'writertransformerset', order: frozenorder, rules: Object.freeze(frozenrules) });
}

function iswritertransformerset(val) {
    return !!(val && typeof val === 'object' && val.element === 'writertransformerset' &&
	      Array.isArray(val.order) && val.rules && typeof val.rules === 'object');
}

function makewritertransformerset(ruleentries) {
    if (!Array.isArray(ruleentries)) throw new Error('[makewritertransformerset] ruleentries must be an array');
    var acc = ruleentries.reduce(function (state, raw) {
	var rule = wtvalidaterule(raw);
	if (Object.prototype.hasOwnProperty.call(state.rules, rule.name)) {
	    throw new Error('[makewritertransformerset] duplicate rule name: ' + rule.name);
	}
	state.order.push(rule.name);
	state.rules[rule.name] = rule;
	return state;
    }, { order: [], rules: {} });
    return wtbuildset(acc.order, acc.rules);
}

function replacewritertransformer(set, name, patch) {
    if (!iswritertransformerset(set)) throw new Error('[replacewritertransformer] first argument must be a writertransformerset');
    if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(set.rules, name)) {
	throw new Error('[replacewritertransformer] unknown rule: ' + String(name));
    }
    var prev = set.rules[name];
    var nextspec = typeof patch === 'function'
	? { name: name, scope: prev.scope, match: prev.match, transform: patch }
	: (patch && typeof patch === 'object'
           ? {
               name: name,
               scope: patch.scope !== undefined ? patch.scope : prev.scope,
               match: patch.match !== undefined ? patch.match : prev.match,
               transform: patch.transform !== undefined ? patch.transform : prev.transform
           }
           : null);
    if (!nextspec) throw new Error('[replacewritertransformer] patch must be a transform function or patch object');
    var nextrules = copykeys(set.rules, {});
    nextrules[name] = wtvalidaterule(nextspec);
    return wtbuildset(set.order, nextrules);
}

function wrapwritertransformer(set, name, wrapperfn) {
    if (!iswritertransformerset(set)) throw new Error('[wrapwritertransformer] first argument must be a writertransformerset');
    if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(set.rules, name)) {
	throw new Error('[wrapwritertransformer] unknown rule: ' + String(name));
    }
    if (typeof wrapperfn !== 'function') throw new Error('[wrapwritertransformer] wrapperfn must be a function');
    var nexttransform = wrapperfn(set.rules[name].transform);
    if (typeof nexttransform !== 'function') throw new Error('[wrapwritertransformer] wrapperfn must return a transform function');
    return replacewritertransformer(set, name, { transform: nexttransform });
}

function addwritertransformer(set, ruleentry, position) {
    if (!iswritertransformerset(set)) throw new Error('[addwritertransformer] first argument must be a writertransformerset');
    var rule = wtvalidaterule(ruleentry);
    if (Object.prototype.hasOwnProperty.call(set.rules, rule.name)) {
	throw new Error('[addwritertransformer] rule already exists: ' + rule.name);
    }
    var nextorder = set.order.slice();
    if (position && typeof position === 'object' && typeof position.before === 'string') {
	var bidx = nextorder.indexOf(position.before);
	if (bidx === -1) throw new Error('[addwritertransformer] position.before not found: ' + position.before);
	nextorder.splice(bidx, 0, rule.name);
    } else if (position && typeof position === 'object' && typeof position.after === 'string') {
	var aidx = nextorder.indexOf(position.after);
	if (aidx === -1) throw new Error('[addwritertransformer] position.after not found: ' + position.after);
	nextorder.splice(aidx + 1, 0, rule.name);
    } else {
	nextorder.push(rule.name);
    }
    var nextrules = copykeys(set.rules, {});
    nextrules[rule.name] = rule;
    return wtbuildset(nextorder, nextrules);
}

function removewritertransformer(set, name) {
    if (!iswritertransformerset(set)) throw new Error('[removewritertransformer] first argument must be a writertransformerset');
    if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(set.rules, name)) return set;
    var nextorder = set.order.filter(function (k) { return k !== name; });
    var nextrules = nextorder.reduce(function (acc, k) { acc[k] = set.rules[k]; return acc; }, {});
    return wtbuildset(nextorder, nextrules);
}

function mergewritertransformers(baseset, overridearg) {
    if (!iswritertransformerset(baseset)) throw new Error('[mergewritertransformers] baseset must be a writertransformerset');
    if (overridearg === undefined || overridearg === null) return baseset;
    if (iswritertransformerset(overridearg)) return overridearg;
    if (typeof overridearg === 'function') {
	var built = overridearg(baseset);
	if (!iswritertransformerset(built)) throw new Error('[mergewritertransformers] override function must return a writertransformerset');
	return built;
    }
    if (typeof overridearg !== 'object' || Array.isArray(overridearg)) {
	throw new Error('[mergewritertransformers] overridearg must be a writertransformerset, function, or patch map');
    }
    return Object.keys(overridearg).reduce(function (acc, key) {
	var val = overridearg[key];
	if (val === null) return removewritertransformer(acc, key);
	if (Object.prototype.hasOwnProperty.call(acc.rules, key)) return replacewritertransformer(acc, key, val);
	if (val && typeof val === 'object') {
	    return addwritertransformer(acc, { name: key, scope: val.scope, match: val.match, transform: val.transform }, val.position);
	}
	throw new Error('[mergewritertransformers] new rule "' + key + '" must specify { match, transform }');
    }, baseset);
}

function wtcomputechildstats(node) {
    var children = (node && Array.isArray(node.children)) ? node.children : [];
    return children.reduce(function (acc, child) {
	if (child && typeof child.tag === 'string') {
	    acc.elementcount += 1;
	    if (child.tag === 'div') acc.divcount += 1;
	    else acc.nondivelementcount += 1;
	} else if (child && typeof child.text === 'string' && wttrim(child.text).length > 0) {
	    acc.hastextchildren = true;
	}
	return acc;
    }, { elementcount: 0, divcount: 0, nondivelementcount: 0, hastextchildren: false });
}

function wtcountlisttags(list) {
    return (list || []).reduce(function (acc, item) {
	var t = typeof item === 'string' ? item : (item && item.tag);
	return (t === 'ul' || t === 'ol') ? acc + 1 : acc;
    }, 0);
}

function wtdomlistancestors(ctx) {
    var domlist = [];
    if (ctx && ctx.target) domlist.push(ctx.target);
    if (ctx && Array.isArray(ctx.ancestors)) domlist = domlist.concat(ctx.ancestors);
    return wtcountlisttags(domlist);
}

function wthasdirectchildlist(node) {
    var children = (node && Array.isArray(node.children)) ? node.children : [];
    return children.some(function (c) { return c && (c.tag === 'ul' || c.tag === 'ol'); });
}

function wtislistcontext(ctx) {
    if (!ctx) return false;
    if (ctx.parenttag === 'ul' || ctx.parenttag === 'ol' || ctx.parenttag === 'li') return true;
    if (ctx.target && (ctx.target.tag === 'ul' || ctx.target.tag === 'ol' || ctx.target.tag === 'li')) return true;
    return wtdomlistancestors(ctx) > 0 || wtcountlisttags(ctx.ancestortags) > 0;
}

var wtruleenclosingdiv = {
    name: 'enclosingdiv',
    scope: 'root',
    match: function (node, ctx) {
	return !!(node && typeof node.tag === 'string' && wtnonvisualtags[node.tag] !== true && ctx && ctx.target && ctx.target.tag === 'div');
    },
    transform: function (node, ctx) {
	var nextattrs = wtaddclasstoken(node.attrs, 'wt-in-div');
	var isbarediv = node.tag === 'div' && !(node.attrs && node.attrs.id) && !(node.attrs && node.attrs['class']);
	if (ctx.append === true && isbarediv && Array.isArray(ctx.existingchildren) && ctx.existingchildren.length > 0) {
	    nextattrs = wtaddclasstoken(nextattrs, 'wt-div-segment');
	}
	return wtmakenode(node.tag, node.rawtag, nextattrs, node.children, node.selfclose);
    }
};

var wtrulenestedlist = {
    name: 'nestedlist',
    scope: 'tree',
    match: function (node, ctx) {
	return !!(node && (node.tag === 'ul' || node.tag === 'ol') && (wtislistcontext(ctx) || wthasdirectchildlist(node)));
    },
    transform: function (node, ctx) {
	var fixedchildren = (Array.isArray(node.children) ? node.children : []).map(function (c) {
	    return (c && (c.tag === 'ul' || c.tag === 'ol')) ? wtmakenode('li', 'li', { 'class': 'wt-nested-list-item' }, [c], false) : c;
	});
	var enclosing = wtdomlistancestors(ctx) + wtcountlisttags(ctx.ancestortags);
	var nextattrs = wtcloneattrs(node.attrs);
	if (enclosing >= 1) {
	    nextattrs = wtaddclasstoken(wtaddclasstoken(nextattrs, 'wt-nested-list'), 'wt-list-depth-' + (enclosing + 1));
	}
	var rebuilt = wtmakenode(node.tag, node.rawtag, nextattrs, fixedchildren, node.selfclose);
	if (ctx.depth === 0 && ctx.target && (ctx.target.tag === 'ul' || ctx.target.tag === 'ol')) {
	    return wtmakenode('li', 'li', { 'class': 'wt-nested-list-item' }, [rebuilt], false);
	}
	return rebuilt;
    }
};

var wtruleinnerdivs = {
    name: 'innerdivs',
    scope: 'tree',
    match: function (node, ctx) {
	return !!(node && node.tag === 'div' && ctx && ctx.childstats && ctx.childstats.divcount > 0);
    },
    transform: function (node, ctx) {
	var nextattrs = wtcloneattrs(node.attrs);
	var stats = (ctx && ctx.childstats) ? ctx.childstats : wtcomputechildstats(node);
	if (stats.divcount > 0) {
	    nextattrs = wtaddclasstoken(wtaddclasstoken(nextattrs, 'wt-div-container'), 'wt-div-children-' + stats.divcount);
	    if (stats.divcount >= 2) nextattrs = wtaddclasstoken(nextattrs, 'wt-div-group');
	}
	if (ctx && ctx.parenttag === 'div') {
	    nextattrs = wtaddclasstoken(nextattrs, stats.elementcount === 0 ? 'wt-div-leaf' : 'wt-div-branch');
	}
	return wtmakenode(node.tag, node.rawtag, nextattrs, node.children, node.selfclose);
    }
};

var writertransformerblock = {
    current: makewritertransformerset([wtruleenclosingdiv, wtrulenestedlist, wtruleinnerdivs])
};

function getwritertransformerset() { return writertransformerblock.current; }

function setwritertransformerset(setorfn) {
    var next = typeof setorfn === 'function' ? setorfn(writertransformerblock.current) : setorfn;
    if (!iswritertransformerset(next)) throw new Error('[setwritertransformerset] value must be a writertransformerset');
    writertransformerblock.current = next;
    return next;
}

function updatewritertransformerset(updaterfn) {
    if (typeof updaterfn !== 'function') throw new Error('[updatewritertransformerset] updaterfn must be a function');
    return setwritertransformerset(updaterfn);
}

function wtflattenresults(arr) {
    return (arr || []).reduce(function (acc, item) {
	if (item === null || item === undefined) return acc;
	return Array.isArray(item) ? acc.concat(wtflattenresults(item)) : acc.concat([item]);
    }, []);
}

function wtrunruleonnodes(nodes, rule, domctx) {
    var targettag = (domctx && domctx.target && domctx.target.tag) ? domctx.target.tag : null;
    function applynode(node, parenttag, ancestortags, depth, idx, sibcount) {
	if (!node || typeof node !== 'object' || typeof node.tag !== 'string') return node;
	var ctx = {
	    target: domctx ? domctx.target : null,
	    ancestors: domctx && Array.isArray(domctx.ancestors) ? domctx.ancestors : [],
	    append: !!(domctx && domctx.append),
	    existingchildren: domctx && Array.isArray(domctx.existingChildren || domctx.existingchildren) ? (domctx.existingChildren || domctx.existingchildren) : [],
	    parenttag: parenttag,
	    ancestortags: ancestortags,
	    depth: depth,
	    indexinparent: idx,
	    siblingcount: sibcount,
	    childstats: wtcomputechildstats(node)
	};
	var transformed = rule.match(node, ctx) ? rule.transform(node, ctx) : node;
	if (transformed === null || transformed === undefined) return null;
	if (Array.isArray(transformed)) {
	    if (rule.scope === 'root') return transformed;
	    return transformed.map(function (t) {
		if (!t || typeof t.tag !== 'string' || wtrawtexttags[t.tag] === true) return t;
		var tkids = Array.isArray(t.children) ? t.children : [];
		var nextanc = ancestortags.concat([t.tag]);
		var mappedkids = wtflattenresults(tkids.map(function (c, ci) { return applynode(c, t.tag, nextanc, depth + 1, ci, tkids.length); }));
		return wtmakenode(t.tag, t.rawtag, t.attrs, mappedkids, t.selfclose);
	    });
	}
	if (rule.scope === 'root' || wtrawtexttags[transformed.tag] === true) return transformed;
	var kids = Array.isArray(transformed.children) ? transformed.children : [];
	var nextancestors = ancestortags.concat([transformed.tag]);
	var walkedkids = wtflattenresults(kids.map(function (child, ci) { return applynode(child, transformed.tag, nextancestors, depth + 1, ci, kids.length); }));
	return wtmakenode(transformed.tag, transformed.rawtag, transformed.attrs, walkedkids, transformed.selfclose);
    }
    return wtflattenresults(nodes.map(function (n, i) { return applynode(n, targettag, [], 0, i, nodes.length); }));
}

function wtstepnodes(list, step) {
    var op = step.op || 'child';
    var out = [];
    function kidsofelement(n) {
	return (n && Array.isArray(n.children)) ? n.children.filter(function (c) { return c && typeof c.tag === 'string'; }) : [];
    }
    function descendants(ns) {
	return ns.reduce(function (acc, c) { return acc.concat([c], descendants(kidsofelement(c))); }, []);
    }
    list.forEach(function (n) {
	if (!n || typeof n.tag !== 'string') return;
	var cand = op === 'self' ? [n] : (op === 'child' ? kidsofelement(n) : (op === 'descendant' ? descendants(kidsofelement(n)) : []));
	if (step.tag) cand = cand.filter(function (c) { return c.tag === step.tag; });
	if (step.index !== undefined) cand = cand.length > step.index ? [cand[step.index]] : [];
	cand.forEach(function (c) { if (out.indexOf(c) === -1) out.push(c); });
    });
    return out;
}

function applywritertransformers(html, domcontext, transformerset) {
    if (typeof html !== 'string') return '';
    var activeset = iswritertransformerset(transformerset) ? transformerset : getwritertransformerset();
    if (!activeset || !Array.isArray(activeset.order) || activeset.order.length === 0) return html;
    var ast = wtparsehtml(html);
    var domctx = (domcontext && typeof domcontext === 'object') ? domcontext : {};
    var finalast = activeset.order.reduce(function (currentnodes, rulename) {
	var rule = activeset.rules[rulename];
	if (!rule) return currentnodes;
	if (Array.isArray(rule.path)) {
	    var selected = rule.path.reduce(function (cur, step) { return wtstepnodes(cur, step); }, currentnodes);
	    var wrapped = {
		name: rule.name,
		scope: rule.scope,
		match: function (n) { return selected.indexOf(n) !== -1; },
		transform: rule.transform
	    };
	    return wtrunruleonnodes(currentnodes, wrapped, domctx);
	}
	return wtrunruleonnodes(currentnodes, rule, domctx);
    }, ast);
    return wtserializenode(finalast);
}

function SETRENDERACTOR(REGISTRY, ACTOR) {
  if (!REGISTRY || typeof REGISTRY !== 'object') {
    throw new Error('[SETRENDERACTOR] REGISTRY must be an object');
  }
  var CURRENT = REGISTRY.current || Object.freeze({});
  var NEXT = {};
  copykeys(CURRENT, NEXT);
  NEXT.RENDERACTOR = ACTOR;
  REGISTRY.current = Object.freeze(NEXT);
  return REGISTRY;
}

function GETRENDERACTOR(REGISTRY) {
  if (!REGISTRY || typeof REGISTRY !== 'object' || !REGISTRY.current) return null;
  return REGISTRY.current.RENDERACTOR || null;
}
var rawmap = [];
var domrefidcounter = 0;
function generatedomrefid() {
  domrefidcounter += 1;
  return 'domref' + Date.now() + domrefidcounter;
}
function setrawelement(ref, element) {
  rawmap.push({ ref: ref, element: element });
}
function getrawelement(ref) {
  var found = rawmap.filter(function(entry) { return entry.ref === ref; });
  return found.length > 0 ? found[0].element : null;
}
function removerawelementref(ref) {
  rawmap = rawmap.filter(function(entry) { return entry.ref !== ref; });
}
function createdomref(rawelement, actorregistry) {
  /* Any DOM node is referencable: an <svg> root is as real as a <div>, and composition builds both. */
  var ISNODE = (typeof Node !== 'undefined')
    ? (rawelement instanceof Node)
    : !!(rawelement && typeof rawelement.nodeType === 'number');
  if (!rawelement || ISNODE === false) {
    if (typeof HTMLElement !== 'undefined') {
      throw new Error('[createdomref] invalid element');
    }
  }
  var getrenderactorfn = (typeof GETRENDERACTOR === 'function') ? GETRENDERACTOR : function() { return { send: function() {} }; };
  var ref = {
    project: function(renderer, data, env) {
      var actor = getrenderactorfn(actorregistry);
      actor.send({
        type: 'render',
        id: generatedomrefid(),
        renderer: renderer,
        data: data,
        env: env || {}
      });
    },
    appendchild: function(childref) {
      var actor = getrenderactorfn(actorregistry);
      actor.send({
        type: 'render',
        id: generatedomrefid(),
        renderer: function() {
          var parent = getrawelement(ref);
          var child = getrawelement(childref);
          if (parent && child) parent.appendChild(child);
        },
        data: {}
      });
    },
    remove: function() {
      var actor = getrenderactorfn(actorregistry);
      actor.send({
        type: 'render',
        id: generatedomrefid(),
        renderer: function() {
          var el = getrawelement(ref);
          if (el && el.parentNode) el.parentNode.removeChild(el);
        },
        data: {}
      });
      removerawelementref(ref);
    }
  };

  setrawelement(ref, rawelement);
  return ref;
}

function removeref(ref) {
  removerawelementref(ref);
}

function isvaliddomref(ref) {
  return ref && typeof ref === 'object' && typeof ref.project === 'function';
}
var typeschema = {
  agent: { dna: { type: 'object', required: true }, pipeline: { type: 'function', required: true } },
  oracledna: { identity: { type: 'object', required: true }, pipeline: { type: 'object', required: true }, presentation: { type: 'object', required: false } },
  layoutcomponent: { key: { type: 'string', required: true }, parent: { type: 'string' }, id: { type: 'string' }, datapath: { type: 'string' } },
  pipeline: { stages: { type: 'array', required: true }, briefcase: { type: 'object', required: false } },
  stage: { id: { type: 'string', required: true }, type: { type: 'string', required: true }, intent: { type: 'string' }, blocks: { type: 'array' }, async: { type: 'boolean' }, briefcase: { type: 'object', required: false } },
  block: { id: { type: 'string', required: true }, type: { type: 'string', required: true }, ref: { type: 'string' }, intent: { type: 'string' }, args: { type: 'array' }, output: { type: 'string' }, target: { type: 'string' }, datapath: { type: 'string' }, mappings: { type: 'object' }, inputs: { type: 'array' }, outputs: { type: 'object' } },
  rewriterspec: { rewriter: { type: 'function', required: true }, label: { type: 'string', required: true } },
  responseadapter: { functionname: { type: 'string', required: true }, registerkey: { type: 'string', required: true }, pipelinesource: { type: 'string', required: true }, targetapiref: { type: 'string', required: true }, validatedfields: { type: 'array' } },
  paramadapter: { functionname: { type: 'string', required: true }, registerkey: { type: 'string', required: true }, pipelinesource: { type: 'string', required: true }, targetapiref: { type: 'string', required: true }, readkeys: { type: 'array', required: true } },
  blockcontract: { id: { type: 'string', required: true }, type: { type: 'string', required: true }, reads: { type: 'array' }, ref: { type: 'string' }, schemaref: { type: 'string' }, responseadapterref: { type: 'string' }, paramsfrom: { type: 'string' }, resultto: { type: 'string' }, datalabel: { type: 'string' }, targetlabel: { type: 'string' }, stylizer: { type: 'function' }, output: { type: 'string' } }
};

function validatefields(value, fieldspecs) {
  if (value == null) return ['VALUE IS NULL OR UNDEFINED'];
  var keys = Object.keys(fieldspecs || {});
  return keys.reduce(function(errors, key) {
    var rules = fieldspecs[key];
    var propvalue = value[key];
    if (rules.required && propvalue == null) {
      errors.push('REQUIRED PROPERTY "' + key + '" IS MISSING');
    } else if (propvalue != null && rules.type) {
      var actual = Array.isArray(propvalue) ? 'array' : typeof propvalue;
      if (actual !== rules.type) {
        errors.push('PROPERTY "' + key + '" MUST BE OF TYPE ' + rules.type + ' (GOT ' + actual + ')');
      }
    }
    return errors;
  }, []);
}

var validate = function(value, schemaname) {
  var schema = typeschema[schemaname];
  if (!schema) return { tag: 'success' };
  var errors = validatefields(value, schema);
  return errors.length
    ? { tag: 'failure', message: 'VALIDATION FAILED FOR SCHEMA "' + schemaname + '": ' + errors.join('; ') }
    : { tag: 'success' };
};


var theoryfnregistry = { current: Object.freeze({}) };

function copymap(SOURCE) {
  var NEXT = {};
  if (!SOURCE) return NEXT;
  Object.keys(SOURCE).forEach(function (KEY) { NEXT[KEY] = SOURCE[KEY]; });
  return NEXT;
}

function theoryfn(NAME, FN, UNIT) {
  if (typeof NAME !== 'string' || NAME.length === 0) throw new Error('[theoryfn] NAME must be a non-empty string');
  if (typeof FN !== 'function') throw new Error('[theoryfn] ' + NAME + ' must be a function');
  var CURRENT = theoryfnregistry.current;
  if (Object.prototype.hasOwnProperty.call(CURRENT, NAME)) throw new Error('[theoryfn] duplicate theory function: ' + NAME);
  var NEXT = copymap(CURRENT);
  NEXT[NAME] = Object.freeze({ NAME: NAME, FN: FN, UNIT: UNIT || 'points' });
  theoryfnregistry.current = Object.freeze(NEXT);
  return NEXT[NAME];
}

function theoryfns() { return Object.freeze(Object.keys(theoryfnregistry.current)); }

function theorycall(NAME, SUBJECT, PARAMS) {
  var CURRENT = theoryfnregistry.current;
  if (!Object.prototype.hasOwnProperty.call(CURRENT, NAME)) return 0;
  var VALUE = CURRENT[NAME].FN(SUBJECT, PARAMS || {});
  return (typeof VALUE === 'number' && isFinite(VALUE)) ? VALUE : 0;
}

function lpproblem(NAME) {
  return Object.freeze({ NAME: NAME || 'problem', variables: Object.freeze([]), rules: Object.freeze([]), goal: Object.freeze({}) });
}

function lpvariable(P, NAME, LOW, HIGH) {
  var lo = (typeof LOW === 'number' && isFinite(LOW)) ? LOW : 0;
  var hi = (typeof HIGH === 'number' && isFinite(HIGH) && HIGH >= lo) ? HIGH : 1;
  return Object.freeze({
    NAME: P.NAME,
    variables: Object.freeze(P.variables.concat([Object.freeze({ NAME: NAME, low: lo, high: hi })])),
    rules: P.rules,
    goal: P.goal
  });
}

function lprule(P, SPEC) {
  var GIVEN = SPEC || {};
  return Object.freeze({
    NAME: P.NAME,
    variables: P.variables,
    rules: Object.freeze(P.rules.concat([Object.freeze({
      NAME: GIVEN.name || ('rule' + P.rules.length),
      points: (typeof GIVEN.points === 'number' && isFinite(GIVEN.points)) ? GIVEN.points : 1,
      hard: GIVEN.hard === true,
      sense: GIVEN.sense || '<=',
      rhs: (typeof GIVEN.rhs === 'number' && isFinite(GIVEN.rhs)) ? GIVEN.rhs : 0,
      terms: Object.freeze(copymap(GIVEN.terms))
    })])),
    goal: P.goal
  });
}

function lpgoal(P, TERMS) {
  return Object.freeze({
    NAME: P.NAME,
    variables: P.variables,
    rules: P.rules,
    goal: Object.freeze(copymap(TERMS))
  });
}

function lptableau(P) {
  var names = P.variables.map(function (V) { return V.NAME; });
  var offset = {};
  P.variables.forEach(function (V) { offset[V.NAME] = V.low; });
  var rows = [];
  P.rules.forEach(function (R) {
    var rhs = R.rhs;
    var coefficients = {};
    names.forEach(function (NAME) {
      var coefficient = R.terms[NAME] || 0;
      coefficients[NAME] = coefficient;
      rhs = rhs - coefficient * offset[NAME];
    });
    rows.push({ name: R.NAME, hard: R.hard, sense: R.sense, coefficients: coefficients, rhs: rhs });
  });
  names.forEach(function (NAME, INDEX) {
    var V = P.variables[INDEX];
    if (isFinite(V.high)) {
      var capped = {};
      capped[NAME] = 1;
      rows.push({ name: 'bound:' + NAME, hard: true, sense: '<=', coefficients: capped, rhs: V.high - V.low });
    }
  });
  var objective = {};
  names.forEach(function (NAME) { objective[NAME] = P.goal[NAME] || 0; });
  return { names: names, rows: rows, objective: objective };
}

function lpcolumns(TAB) {
  var columns = TAB.names.slice();
  TAB.rows.forEach(function (R) {
    if (R.sense === '<=') columns.push('slack:' + R.name);
    else if (R.sense === '>=') { columns.push('surplus:' + R.name); columns.push('artificial:' + R.name); }
    else columns.push('artificial:' + R.name);
  });
  return columns;
}

function lpmatrix(TAB, COLUMNS) {
  var index = {};
  COLUMNS.forEach(function (NAME, POSITION) { index[NAME] = POSITION; });
  var width = COLUMNS.length;
  var rows = TAB.rows.map(function (R) {
    var cells = [];
    var c = 0;
    while (c < width) { cells.push(0); c = c + 1; }
    TAB.names.forEach(function (NAME) {
      var coefficient = R.coefficients[NAME] || 0;
      cells[index[NAME]] = coefficient;
    });
    var rhs = R.rhs;
    var flip = rhs < 0;
    if (flip) {
      c = 0;
      while (c < width) { cells[c] = -cells[c]; c = c + 1; }
      rhs = -rhs;
    }
    if (R.sense === '<=') cells[index['slack:' + R.name]] = flip ? -1 : 1;
    if (R.sense === '>=') {
      cells[index['surplus:' + R.name]] = flip ? 1 : -1;
      cells[index['artificial:' + R.name]] = 1;
    }
    if (R.sense === '=') cells[index['artificial:' + R.name]] = 1;
    var needsartificial = R.sense !== '<=' || flip === true;
    return { cells: cells, rhs: rhs, name: R.name, needsartificial: needsartificial };
  });
  var basis = rows.map(function (R, POSITION) {
    if (R.needsartificial) return index['artificial:' + R.name];
    return index['slack:' + R.name];
  });
  return { index: index, width: width, rows: rows, basis: basis };
}

lpsystem = {};

lpsystem.cost = function (SYSTEM, GOAL, PHASE) {
  var cost = [];
  var c = 0;
  while (c < SYSTEM.width) { cost.push(0); c = c + 1; }
  if (PHASE === 1) {
    Object.keys(SYSTEM.index).forEach(function (NAME) {
      if (NAME.indexOf('artificial:') === 0) cost[SYSTEM.index[NAME]] = -1;
    });
    return cost;
  }
  Object.keys(GOAL).forEach(function (NAME) {
    if (SYSTEM.index[NAME] !== undefined) cost[SYSTEM.index[NAME]] = GOAL[NAME];
  });
  return cost;
};

lpsystem.reduced = function (MODEL, COST, BASIS) {
  var reduced = COST.slice();
  var row = 0;
  while (row < MODEL.rows.length) {
    var price = reduced[BASIS[row]];
    if (price !== 0) {
      var q = 0;
      while (q < reduced.length) { reduced[q] = reduced[q] - price * MODEL.rows[row].cells[q]; q = q + 1; }
    }
    row = row + 1;
  }
  return reduced;
};

lpsystem.pivot = function (MODEL, BASIS, ROW, COLUMN) {
  var divisor = MODEL.rows[ROW].cells[COLUMN];
  var q = 0;
  while (q < MODEL.width) { MODEL.rows[ROW].cells[q] = MODEL.rows[ROW].cells[q] / divisor; q = q + 1; }
  MODEL.rows[ROW].rhs = MODEL.rows[ROW].rhs / divisor;
  var other = 0;
  while (other < MODEL.rows.length) {
    if (other !== ROW) {
      var factor = MODEL.rows[other].cells[COLUMN];
      if (factor !== 0) {
        var p = 0;
        while (p < MODEL.width) { MODEL.rows[other].cells[p] = MODEL.rows[other].cells[p] - factor * MODEL.rows[ROW].cells[p]; p = p + 1; }
        MODEL.rows[other].rhs = MODEL.rows[other].rhs - factor * MODEL.rows[ROW].rhs;
      }
    }
    other = other + 1;
  }
  BASIS[ROW] = COLUMN;
  return MODEL;
};

lpsystem.run = function (MODEL, BASIS, COST, LIMIT) {
  var step = 0;
  while (step < LIMIT) {
    var reduced = lpsystem.reduced(MODEL, COST, BASIS);
    var entering = -1;
    var c = 0;
    while (c < MODEL.width) {
      if (reduced[c] > 1e-9) { entering = c; break; }
      c = c + 1;
    }
    if (entering < 0) return { basis: BASIS, steps: step, unbounded: false };
    var best = Infinity;
    var leaving = -1;
    var row = 0;
    while (row < MODEL.rows.length) {
      var coefficient = MODEL.rows[row].cells[entering];
      if (coefficient > 1e-9) {
        var ratio = MODEL.rows[row].rhs / coefficient;
        if (ratio < best - 1e-12) { best = ratio; leaving = row; }
      }
      row = row + 1;
    }
    if (leaving < 0) return { basis: BASIS, steps: step, unbounded: true };
    lpsystem.pivot(MODEL, BASIS, leaving, entering);
    step = step + 1;
  }
  return { basis: BASIS, steps: step, unbounded: false };
};

lpsystem.value = function (MODEL, BASIS, COST) {
  var total = 0;
  var row = 0;
  while (row < MODEL.rows.length) {
    total = total + COST[BASIS[row]] * MODEL.rows[row].rhs;
    row = row + 1;
  }
  return total;
};

function lpsimplexsolve(P) {
  if (!P || !Array.isArray(P.variables) || P.variables.length === 0) {
    return { feasible: false, reason: 'no-variables', values: {}, score: 0, violated: [] };
  }
  var TAB = lptableau(P);
  var COLUMNS = lpcolumns(TAB);
  var MODEL = lpmatrix(TAB, COLUMNS);
  var BASIS = MODEL.basis.slice();
  var anyartificial = BASIS.some(function (COLUMN) { return COLUMNS[COLUMN].indexOf('artificial:') === 0; });
  if (anyartificial) {
    var PHASE1COST = lpsystem.cost(MODEL, {}, 1);
    var FIRST = lpsystem.run(MODEL, BASIS, PHASE1COST, 4096);
    BASIS = FIRST.basis;
    var left = 0;
    var i = 0;
    while (i < BASIS.length) {
      if (COLUMNS[BASIS[i]].indexOf('artificial:') === 0) left = left + MODEL.rows[i].rhs;
      i = i + 1;
    }
    if (left > 1e-7) return { feasible: false, reason: 'infeasible', values: {}, score: 0, violated: [] };
    var k = 0;
    while (k < BASIS.length) {
      if (COLUMNS[BASIS[k]].indexOf('artificial:') === 0) {
        var candidate = -1;
        var c = 0;
        while (c < MODEL.width) {
          if (COLUMNS[c].indexOf('artificial:') !== 0 && Math.abs(MODEL.rows[k].cells[c]) > 1e-9) { candidate = c; break; }
          c = c + 1;
        }
        if (candidate >= 0) lpsystem.pivot(MODEL, BASIS, k, candidate);
      }
      k = k + 1;
    }
  }
  var PHASE2COST = lpsystem.cost(MODEL, TAB.objective, 2);
  var SECOND = lpsystem.run(MODEL, BASIS, PHASE2COST, 4096);
  if (SECOND.unbounded) return { feasible: false, reason: 'unbounded', values: {}, score: 0, violated: [] };
  var shifted = {};
  TAB.names.forEach(function (NAME) { shifted[NAME] = 0; });
  var row = 0;
  while (row < SECOND.basis.length) {
    var name = COLUMNS[SECOND.basis[row]];
    if (shifted[name] !== undefined) shifted[name] = MODEL.rows[row].rhs;
    row = row + 1;
  }
  var values = {};
  var score = 0;
  P.variables.forEach(function (V) {
    values[V.NAME] = V.low + (shifted[V.NAME] || 0);
    score = score + (P.goal[V.NAME] || 0) * (shifted[V.NAME] || 0);
  });
  var violated = [];
  P.rules.forEach(function (R) {
    var total = 0;
    P.variables.forEach(function (V) { total = total + (R.terms[V.NAME] || 0) * values[V.NAME]; });
    var holds = R.sense === '<=' ? total <= R.rhs + 1e-6 : (R.sense === '>=' ? total >= R.rhs - 1e-6 : Math.abs(total - R.rhs) <= 1e-6);
    if (!holds) violated.push({ name: R.NAME, points: R.points, hard: R.hard, left: total, right: R.rhs, sense: R.sense });
  });
  return {
    feasible: violated.filter(function (V) { return V.hard === true; }).length === 0,
    values: values,
    score: score,
    violated: violated,
    steps: SECOND.steps,
    method: 'tableau-simplex'
  };
}

function ltableau(NAME) {
  return Object.freeze({
    NAME: NAME || 'theory',
    objects: Object.freeze([]),
    candidates: Object.freeze([]),
    clauses: Object.freeze([])
  });
}

function ltobject(T, ID, SUBJECT) {
  return Object.freeze({
    NAME: T.NAME,
    objects: Object.freeze(T.objects.concat([Object.freeze({ ID: ID, SUBJECT: SUBJECT })])),
    candidates: T.candidates,
    clauses: T.clauses
  });
}

function ltcandidate(T, OWNER, NAME, EVIDENCE) {
  return Object.freeze({
    NAME: T.NAME,
    objects: T.objects,
    candidates: Object.freeze(T.candidates.concat([Object.freeze({
      OWNER: OWNER, NAME: NAME, EVIDENCE: Object.freeze(copymap(EVIDENCE))
    })])),
    clauses: T.clauses
  });
}

function ltclause(T, SPEC) {
  var GIVEN = SPEC || {};
  return Object.freeze({
    NAME: T.NAME,
    objects: T.objects,
    candidates: T.candidates,
    clauses: Object.freeze(T.clauses.concat([Object.freeze({
      NAME: GIVEN.name || ('clause' + T.clauses.length),
      OWNER: GIVEN.owner || null,
      KIND: GIVEN.kind === 'prefer' ? 'prefer' : 'filter',
      POINTS: (typeof GIVEN.points === 'number' && isFinite(GIVEN.points)) ? GIVEN.points : 1,
      ARGUMENT: typeof GIVEN.argument === 'function' ? GIVEN.argument : function () { return true; }
    })]))
  });
}

function ltall(T, OWNER, ARGUMENT) {
  return ltclause(T, { name: 'all:' + OWNER, owner: OWNER, kind: 'filter', argument: ARGUMENT });
}

function ltprefer(T, OWNER, NAME, POINTS, ARGUMENT) {
  return ltclause(T, { name: NAME + ':' + OWNER, owner: OWNER, kind: 'prefer', points: POINTS, argument: ARGUMENT });
}

function ltdegree(CANDIDATE, CLAUSE, SUBJECT) {
  if (CANDIDATE.EVIDENCE[CLAUSE.NAME] !== undefined) return CANDIDATE.EVIDENCE[CLAUSE.NAME];
  var VALUE = CANDIDATE.EVIDENCE[CLAUSE.NAME.replace(/^[a-z]+:/, '')];
  if (VALUE !== undefined) return VALUE;
  var TRUTH = CLAUSE.ARGUMENT(CANDIDATE, SUBJECT);
  return (typeof TRUTH === 'number' && isFinite(TRUTH)) ? TRUTH : (TRUTH ? 1 : 0);
}

function ltnumber(T) {
  var P = lpproblem(T.NAME);
  T.candidates.forEach(function (CANDIDATE) {
    P = lpvariable(P, CANDIDATE.OWNER + '/' + CANDIDATE.NAME, 0, 1);
  });
  var byowner = {};
  T.candidates.forEach(function (CANDIDATE) {
    if (!byowner[CANDIDATE.OWNER]) byowner[CANDIDATE.OWNER] = [];
    byowner[CANDIDATE.OWNER].push(CANDIDATE);
  });
  Object.keys(byowner).forEach(function (OWNER) {
    var terms = {};
    byowner[OWNER].forEach(function (CANDIDATE) { terms[CANDIDATE.OWNER + '/' + CANDIDATE.NAME] = 1; });
    P = lprule(P, { name: 'choose:' + OWNER, terms: terms, sense: '=', rhs: 1, points: 0, hard: true });
  });
  var subjects = {};
  T.objects.forEach(function (OBJECT) { subjects[OBJECT.ID] = OBJECT.SUBJECT; });
  var weights = {};
  T.clauses.forEach(function (CLAUSE) {
    var scope = CLAUSE.OWNER === null ? T.candidates : T.candidates.filter(function (C) { return C.OWNER === CLAUSE.OWNER; });
    scope.forEach(function (CANDIDATE) {
      var DEGREE = ltdegree(CANDIDATE, CLAUSE, subjects[CANDIDATE.OWNER]);
      var KEY = CANDIDATE.OWNER + '/' + CANDIDATE.NAME;
      if (CLAUSE.KIND === 'filter') {
        var terms = {};
        terms[KEY] = 1;
        if (DEGREE < 1) {
          P = lprule(P, { name: CLAUSE.NAME + '/' + KEY, terms: terms, sense: '<=', rhs: Math.max(0, DEGREE), points: 0, hard: true });
        }
        return;
      }
      weights[KEY] = (weights[KEY] || 0) + CLAUSE.POINTS * DEGREE;
    });
  });
  return { problem: lpgoal(P, weights), weights: Object.freeze(copymap(weights)), degrees: Object.freeze({}) };
}

function ltsolve(T) {
  var NUMBERED = ltnumber(T);
  var SOLVED = lpsolve(NUMBERED.problem);
  var picks = {};
  Object.keys(SOLVED.values).forEach(function (KEY) {
    if (SOLVED.values[KEY] > 0.5) picks[KEY.split('/')[0]] = KEY.split('/')[1];
  });
  return {
    feasible: SOLVED.feasible,
    reason: SOLVED.reason,
    picks: picks,
    values: SOLVED.values,
    score: SOLVED.score,
    weights: NUMBERED.weights,
    violated: SOLVED.violated,
    steps: SOLVED.steps
  };
}

function lpterms(TARGET, EXTRA) {
  var NEXT = copymap(TARGET);
  Object.keys(EXTRA || {}).forEach(function (KEY) { NEXT[KEY] = EXTRA[KEY]; });
  return NEXT;
}

function lpsystemrows(P) {
  var TAB = lptableau(P);
  var names = TAB.names;
  var columns = names.slice();
  TAB.rows.forEach(function (R) {
    if (R.sense === '<=') columns.push('slack:' + R.name);
    if (R.sense === '>=') columns.push('surplus:' + R.name);
  });
  var index = {};
  columns.forEach(function (NAME, POSITION) { index[NAME] = POSITION; });
  var rows = TAB.rows.map(function (R) {
    var cells = columns.map(function () { return 0; });
    names.forEach(function (NAME) { cells[index[NAME]] = R.coefficients[NAME] || 0; });
    var rhs = R.rhs;
    if (R.sense === '<=') cells[index['slack:' + R.name]] = 1;
    if (R.sense === '>=') cells[index['surplus:' + R.name]] = -1;
    if (rhs < 0) {
      cells = cells.map(function (C) { return -C; });
      rhs = -rhs;
    }
    var norm = 0;
    cells.forEach(function (C) { norm = norm + C * C; });
    return { name: R.name, cells: cells, rhs: rhs, norm: norm, hard: R.hard };
  });
  return { names: names, columns: columns, index: index, rows: rows, goal: TAB.objective };
}

function lpfromvector(P, SYSTEM, X) {
  var values = {};
  var score = 0;
  P.variables.forEach(function (V) {
    var part = X[SYSTEM.index[V.NAME]] || 0;
    values[V.NAME] = V.low + part;
    score = score + (P.goal[V.NAME] || 0) * part;
  });
  var violated = [];
  P.rules.forEach(function (R) {
    var total = 0;
    P.variables.forEach(function (V) { total = total + (R.terms[V.NAME] || 0) * values[V.NAME]; });
    var holds = R.sense === '<=' ? total <= R.rhs + 1e-4 : (R.sense === '>=' ? total >= R.rhs - 1e-4 : Math.abs(total - R.rhs) <= 1e-4);
    if (!holds) violated.push({ name: R.NAME, points: R.points, hard: R.hard, left: total, right: R.rhs, sense: R.sense });
  });
  return { feasible: violated.filter(function (V) { return V.hard === true; }).length === 0, values: values, score: score, violated: violated };
}

function lpprojection(SYSTEM, ITERATIONS, RELAX) {
  var width = SYSTEM.columns.length;
  var X = [];
  var i = 0;
  while (i < width) { X.push(0); i = i + 1; }
  var order = SYSTEM.rows.map(function (R, INDEX) { return INDEX; });
  var omega = (typeof RELAX === 'number' && RELAX > 0 && RELAX <= 2) ? RELAX : 1.8;
  var rounds = 0;
  var last = Infinity;
  var stalled = 0;
  while (rounds < ITERATIONS) {
    var k = 0;
    while (k < order.length) {
      var ROW = SYSTEM.rows[order[k]];
      if (ROW.norm > 1e-12) {
        var total = 0;
        var c = 0;
        while (c < width) { total = total + ROW.cells[c] * X[c]; c = c + 1; }
        var error = ROW.rhs - total;
        if (Math.abs(error) > 1e-6) {
          var scale = omega * error / ROW.norm;
          c = 0;
          while (c < width) {
            X[c] = X[c] + scale * ROW.cells[c];
            if (X[c] < 0) X[c] = 0;
            c = c + 1;
          }
        }
      }
      k = k + 1;
    }
    var residual = 0;
    var r = 0;
    while (r < SYSTEM.rows.length) {
      var ROW2 = SYSTEM.rows[r];
      if (ROW2.hard !== true) { r = r + 1; continue; }
      var sum = 0;
      var c3 = 0;
      while (c3 < width) { sum = sum + ROW2.cells[c3] * X[c3]; c3 = c3 + 1; }
      var gap = Math.abs(ROW2.rhs - sum);
      if (gap > residual) residual = gap;
      r = r + 1;
    }
    if (residual < 1e-4) return { values: X, residual: residual, rounds: rounds, converged: true };
    if (Math.abs(last - residual) < 1e-9) stalled = stalled + 1;
    else stalled = 0;
    last = residual;
    if (stalled > 240) return { values: X, residual: residual, rounds: rounds, converged: false };
    order = order.slice(1).concat([order[0]]);
    rounds = rounds + 1;
  }
  return { values: X, residual: last, rounds: rounds, converged: false };
}

function lpbounds(P) {
  var low = 0;
  var high = 0;
  Object.keys(P.goal).forEach(function (NAME) {
    var coefficient = P.goal[NAME] || 0;
    if (coefficient === 0) return;
    var room = 1;
    P.variables.forEach(function (V) { if (V.NAME === NAME && isFinite(V.high)) room = V.high - V.low; });
    low = low + Math.min(0, coefficient * room);
    high = high + Math.max(0, coefficient * room);
  });
  return { low: low, high: high === 0 ? 1 : high };
}

function lpsolvekaczmarz(P, OPTIONS) {
  var GIVEN = OPTIONS || {};
  var ITERATIONS = GIVEN.iterations || 20000;
  var RANGE = lpbounds(P);
  var best = null;
  var step = 0;
  var rounds = GIVEN.bisections || 30;
  while (step < rounds && RANGE.high - RANGE.low > 1e-2) {
    var target = (RANGE.low + RANGE.high) / 2;
    var SYSTEM = lpsystemrows(lprule(P, { name: 'objective', terms: P.goal, sense: '>=', rhs: target, points: 0, hard: true }));
    var RUN = lpprojection(SYSTEM, ITERATIONS, GIVEN.relax);
    var RESOLVED = lpfromvector(P, SYSTEM, RUN.values);
    if (RUN.converged && RESOLVED.feasible && RESOLVED.violated.length === 0 && RESOLVED.score >= target - 1e-2) {
      best = RESOLVED;
      RANGE.low = target;
    } else {
      RANGE.high = target;
    }
    step = step + 1;
  }
  if (best === null) {
    var BASE = lpsystemrows(P);
    var FALLBACK = lpprojection(BASE, ITERATIONS, GIVEN.relax);
    var LESSER = lpfromvector(P, BASE, FALLBACK.values);
    return lpterms(LESSER, { method: 'kaczmarz', converged: FALLBACK.converged, residual: FALLBACK.residual, cuts: step, besteffort: true });
  }
  return lpterms(best, { method: 'kaczmarz', converged: true, cuts: step });
}

function lpsignature(P) {
  var variables = P.variables.map(function (V) { return V.NAME + ':' + V.low + ':' + V.high; }).sort();
  var rules = P.rules.map(function (R) {
    var terms = Object.keys(R.terms).sort().map(function (K) { return K + '*' + R.terms[K]; }).join('+');
    return R.sense + '|' + terms + '|' + R.rhs + '|' + R.points + '|' + (R.hard ? 'h' : 's');
  }).sort();
  var goal = Object.keys(P.goal).sort().map(function (K) { return K + '*' + P.goal[K]; }).join('+');
  return variables.join(';') + '#' + rules.join(';') + '#' + goal;
}

var lpmemocache = { current: Object.freeze({}) };

function lpmemorize(KEY, VALUE) {
  var NEXT = copymap(lpmemocache.current);
  NEXT[KEY] = Object.freeze(VALUE);
  lpmemocache.current = Object.freeze(NEXT);
  return VALUE;
}

function lpmemofetch(KEY) {
  var CURRENT = lpmemocache.current;
  return Object.prototype.hasOwnProperty.call(CURRENT, KEY) ? CURRENT[KEY] : null;
}

function lpmemoclear() {
  lpmemocache.current = Object.freeze({});
  return { cleared: true };
}

var WCINTERACTIVES = Object.freeze(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A']);

var WCAGFACTS = Object.freeze({
  CONTRASTNORMAL: 4.5,
  CONTRASTLARGE: 3,
  NONTEXTCONTRAST: 3,
  LARGEFONTPX: 24,
  BOLDLARGEFONTPX: 18.66,
  TEXTMINPX: 12,
  TARGETMIN: 44,
  TARGETMINAA: 24,
  SPACINGLINE: 1.5,
  SPACINGPARAGRAPH: 2,
  REFLOWWIDTH: 320,
  FOCUSOUTLINE: 2
});

function wcagfacts() { return WCAGFACTS; }

function wcagcontrastfloor(KIND, FONTPX, BOLD) {
  var F = wcagfacts();
  if (KIND === 'non-text') return F.NONTEXTCONTRAST;
  if (FONTPX >= F.LARGEFONTPX || (BOLD === true && FONTPX >= F.BOLDLARGEFONTPX)) return F.CONTRASTLARGE;
  return F.CONTRASTNORMAL;
}

function wcagtargetfloor(RECORD, EL) {
  if (RECORD && RECORD.INTERACTIVE === true) return wcagfacts().TARGETMIN;
  if (RECORD && (RECORD.ROLE === 'button' || RECORD.ROLE === 'link' || RECORD.ROLE === 'checkbox')) return wcagfacts().TARGETMIN;
  if (EL && EL.tagName && WCINTERACTIVES.indexOf(EL.tagName) !== -1) return wcagfacts().TARGETMIN;
  return 0;
}

function wcshiftlight(HEX, DELTA, CORE) {
  var HSL = CORE.rgbtohsl.apply(null, CORE.hextorgb(HEX, CORE));
  var L = HSL.l + DELTA;
  if (L < 0) L = 0;
  if (L > 100) L = 100;
  return CORE.hsltohex(HSL.h, HSL.s, L, CORE);
}

function wcpairtheory(ID, FG, BG, FLOOR, CORE, CONTRAST) {
  var SHIFTS = [0, 6, -6, 12, -12, 18, -18, 24, -24, 30, -30];
  var CANDS = [];
  SHIFTS.forEach(function (S) {
    var CAND = { NAME: 'f' + (S >= 0 ? 'p' + S : 'n' + (-S)), FG: S === 0 ? FG : wcshiftlight(FG, S, CORE), BG: BG,
      CHANGE: Math.abs(S) / 30, ORIGINAL: S === 0 ? 1 : 0, FGKEPT: S === 0 ? 1 : 0 };
    CAND.RATIO = CONTRAST.contrastratio(CAND.FG, CAND.BG, CORE);
    CANDS.push(CAND);
  });
  SHIFTS.forEach(function (S) {
    if (S === 0) return;
    var CAND = { NAME: 'b' + (S >= 0 ? 'p' + S : 'n' + (-S)), FG: FG, BG: wcshiftlight(BG, S, CORE),
      CHANGE: Math.abs(S) / 30, ORIGINAL: 0, FGKEPT: 1 };
    CAND.RATIO = CONTRAST.contrastratio(CAND.FG, CAND.BG, CORE);
    CANDS.push(CAND);
  });
  var T = ltableau('wcagpair-' + String(ID));
  T = ltobject(T, 'pair', { FLOOR: FLOOR });
  var BYNAME = {};
  CANDS.forEach(function (C) {
    BYNAME[C.NAME] = C;
    T = ltcandidate(T, 'pair', C.NAME, { contrast: C.RATIO, change: C.CHANGE, original: C.ORIGINAL, fgkept: C.FGKEPT });
  });
  T = ltall(T, 'pair', function (CANDIDATE, SUBJECT) { return CANDIDATE.EVIDENCE.contrast >= SUBJECT.FLOOR ? 1 : 0; });
  T = ltprefer(T, 'pair', 'keep-original', 8, function (CANDIDATE) { return CANDIDATE.EVIDENCE.original; });
  T = ltprefer(T, 'pair', 'minimum-change', 10, function (CANDIDATE) { return 1 - CANDIDATE.EVIDENCE.change; });
  T = ltprefer(T, 'pair', 'preserve-foreground', 2, function (CANDIDATE) { return CANDIDATE.EVIDENCE.fgkept; });
  var NUM = ltnumber(T);
  var SOL = lpsolve(NUM.problem, 'simplex');
  var BEST = '';
  Object.keys(BYNAME).forEach(function (NAME) {
    var V = (SOL && SOL.values) ? (SOL.values['pair/' + NAME] || 0) : 0;
    if (V > 0.5) BEST = NAME;
  });
  var WIN = BYNAME[BEST];
  if (WIN === undefined) {
    WIN = CANDS.reduce(function (A, B) { return B.RATIO > A.RATIO ? B : A; });
  }
  return { ID: String(ID), FG: WIN.FG, BG: WIN.BG, RATIO: WIN.RATIO, FLOOR: FLOOR,
    KEPT: WIN.ORIGINAL === 1, SATISFIED: WIN.RATIO >= FLOOR };
}

function wcagpairs(PAIRS, CORE, CONTRAST) {
  var F = wcagfacts();
  var OUT = { PAIRS: [], CHANGED: 0, UNSATISFIED: 0 };
  PAIRS.forEach(function (P) {
    var KIND = P.KIND || 'text';
    var FLOOR = P.FLOOR || wcagcontrastfloor(KIND, P.FONT || F.TEXTMINPX, P.BOLD === true);
    var RES = wcpairtheory(P.ROLE || 'pair', P.FG, P.BG, FLOOR, CORE, CONTRAST);
    if (RES.KEPT !== true) OUT.CHANGED = OUT.CHANGED + 1;
    if (RES.SATISFIED !== true) OUT.UNSATISFIED = OUT.UNSATISFIED + 1;
    OUT.PAIRS.push(RES);
  });
  return OUT;
}

theoryfn('wcag-facts', function () { return wcagfacts(); }, 'wcag');
theoryfn('wcag-floor', function (SUBJECT) {
  return wcagcontrastfloor(SUBJECT.KIND || 'text', SUBJECT.FONT || WCAGFACTS.TEXTMINPX, SUBJECT.BOLD === true);
}, 'wcag');
theoryfn('wcag-target', function (SUBJECT) { return wcagtargetfloor(SUBJECT.RECORD, SUBJECT.EL); }, 'wcag');
theoryfn('wcag-pair', function (SUBJECT, PARAMS) {
  return wcpairtheory(SUBJECT.ROLE || 'pair', SUBJECT.FG, SUBJECT.BG, SUBJECT.FLOOR,
    PARAMS.CORE, PARAMS.CONTRAST);
}, 'wcag');

function lpsolve(P, METHOD) {
  if (!P || !Array.isArray(P.variables) || P.variables.length === 0) {
    return { feasible: false, reason: 'no-variables', values: {}, score: 0, violated: [] };
  }
  var SIGNATURE = lpsignature(P) + '#' + (METHOD || 'simplex');
  var CACHED = lpmemofetch(SIGNATURE);
  if (CACHED !== null) return lpterms(CACHED, { cached: true });
  var ANSWER = METHOD === 'kaczmarz' ? lpsolvekaczmarz(P, {}) : lpsimplexsolve(P);
  lpmemorize(SIGNATURE, ANSWER);
  return ANSWER;
}
