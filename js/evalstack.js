function evalstackidentity(value) {
    return value;
}

function initialevalstack() {
    return [];
}

function pushframe(state, fn, args, pipestate, cont, meta) {
    var m = meta === undefined ? {} : meta;
    var k = typeof cont === 'function' ? cont : evalstackidentity;
    var frame = {
        fn: fn,
        args: args,
        pipestate: pipestate || null,
        cont: k,
        meta: m,
        ts: Date.now()
    };
    return state.concat([frame]);
}

function popframe(state) {
    if (state.length === 0) {
        return { state: state, frame: null };
    }
    var frame = state[state.length - 1];
    var next = state.slice(0, -1);
    return { state: next, frame: frame };
}

function peekframe(state) {
    return state.length ? state[state.length - 1] : null;
}

function snapshotstack(state) {
    return state.slice();
}

function restorestack(state, saved) {
    return saved.slice();
}

function currentcontinuation(state) {
    return state.length
        ? (state[state.length - 1].cont || evalstackidentity)
        : evalstackidentity;
}

function chaincontinuations(state) {
    if (state.length === 0) return evalstackidentity;
    return state.slice().reverse().reduce(function(inner, f) {
        return function(v) {
            return (f.cont || evalstackidentity)(inner(v));
        };
    }, evalstackidentity);
}

function getcurrentcallerid(state) {
    var top = peekframe(state);
    return (top && top.meta && top.meta.callerid) || 'system';
}

var evalstackstate = initialevalstack();


var callstackstate = initialevalstack();

function safeshallowclone(obj) {
    if (obj == null || typeof obj !== 'object') return obj;
    try { return JSON.parse(JSON.stringify(obj)); }
    catch (e) {
        var clone = {};
        var keys = Object.keys(obj);
        keys.forEach(function(key) {
            var val = obj[key];
            if (typeof val === 'function') clone[key] = '[FUNCTION]';
            else if (typeof HTMLElement !== 'undefined' && (val instanceof HTMLElement || val instanceof Node)) clone[key] = '[DOMNODE]';
            else if (typeof val === 'object' && val !== null) {
                try { JSON.stringify(val); clone[key] = safeshallowclone(val); }
                catch (e2) { clone[key] = '[NONSERIALIZABLE]'; }
            } else clone[key] = val;
        });
        return clone;
    }
}

function applyccc(fn, typecheck) {
    if (!typecheck) return fn;
    var argrules = typecheck.argrules;
    var resultrule = typecheck.resultrule;
    return function() {
        var args = Array.prototype.slice.call(arguments);
        if (argrules) {
            argrules.forEach(function(rule, ri) {
                if (rule && !rule(args[ri])) {
                    var err = new Error('[CCC:TYPEVIOLATION] argument ' + ri + ' failed type check');
                    err.diagnostic = { TYPECHECK: 'arg', INDEX: ri, VALUE: args[ri], RULE: rule.name || 'custom' };
                    throw err;
                }
            });
        }
        var result = fn.apply(null, args);
        if (!resultrule) return result;
        var check = function(v) {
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
    if (options === undefined) options = {};
    if (label && label.indexOf('fn:') === 0 && !options.typecheck) {
        var merged = {};
        var optkeys = Object.keys(options);
        optkeys.forEach(function(k) { merged[k] = options[k]; });
        merged.typecheck = { resultrule: function(v) { return v != null && typeof v === 'object' && !Array.isArray(v); } };
        options = merged;
    }
    var thenfn = options.thenfn;
    var catchfn = options.catchfn;
    var errk = options.errk;
    var context = options.context;
    var capturecontinuation = options.capturecontinuation !== undefined ? options.capturecontinuation : true;
    var attachcontinuation = (options.attachcontinuation !== undefined ? options.attachcontinuation : options.attachContinuation) !== false;
    var typecheck = options.typecheck;
    var wrappedfn = applyccc(fn, typecheck);
    var captured = null;
    if (capturecontinuation) {
        var capturedoptions = {};
        var ckeys = Object.keys(options);
        ckeys.forEach(function(k) { capturedoptions[k] = options[k]; });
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
    var promise = new Promise(function(resolve, reject) {
        k = resolve;
        var meta = { label: label };
        if (context && context.callerid) meta.callerid = context.callerid;
        callstackstate = pushframe(callstackstate, wrappedfn, args, context && context.pipestate, k, meta);

        
        
        
        
        var onsuccess = function(result) {
            var popped = popframe(callstackstate);
            callstackstate = popped.state;
            if (thenfn) thenfn(result, context);
            k(result);
        };
        var onfailure = function(err) {
            if (!err.diagnostic) err.diagnostic = {};
            if (!err.diagnostic.DEBUGTRACE) err.diagnostic.DEBUGTRACE = snapshotstack(callstackstate);
            if (captured && !err.diagnostic.CONTINUATION) err.diagnostic.CONTINUATION = captured;
            var popped = popframe(callstackstate);
            callstackstate = popped.state;

            
            
            
            
            
            
            
            
            
            
            
            
            
            if (!options.suppressshow) {
                var sendinstfn = (typeof SENDINSTRUCTION === 'function') ? SENDINSTRUCTION : null;
                var gentagfn = (typeof GENERATETAG === 'function') ? GENERATETAG : function() { return 'tag'; };
                if (sendinstfn) {
                    try {
                        sendinstfn('DEBUGACTOR', DEBUGACTORSHOWTYPENAME(), {
                            ERROR: err,
                            CONTINUATION: (err.diagnostic && err.diagnostic.CONTINUATION) || null
                        }, gentagfn(), 'callwithstack');
                    } catch (notifyerr) {}
                }
            }

            if (catchfn) catchfn(err, context);
            if (typeof errk === 'function') {
                try {
                    var r = errk(err);
                    if (r && typeof r.then === 'function') { r.then(k); return; }
                    k(r); return;
                } catch (e3) {}
            }
            reject(err);
        };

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
