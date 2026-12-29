var WIREDESIGN = [
    '+-------<420px>------------------------------------+',
    '|{260px}[loginform]                                |',
    "|  +----------------+                              |",
    "|  | [signin]       |                              |",
    "|  | \"button:Sign in |                             |",
    "|  | @ login click  |                              |",
    "|  +----------------+                              |",
    "|  ? login                                         |",
    "|  $ greet (in greetingobject) (out greeting ready)|",
    "|  +------------------------+                      |",
    "|  | [greeting]             |                      |",
    "|  | ) wstamp from greeting |                      |",
    "|  +------------------------+                      |",
    "|  +------------------------+                      |",
    "|  | [status]               |                      |",
    "|  | @ poll ready every 1200|                      |",
    "|  +------------------------+                      |",
    "|  ? poll                                          |",
    "|  ) wdone on status                               |",
    "|  ^ gap 14                                        |",
    "|  % night                                         |",
    "+--------------------------------------------------+"
].join('\n');

registerref('greet', makeblock('greet', 'fn', function (inputs) {
    return { greeting: 'composed by the login portal', ready: true };
}, {
    inputs: ['greetingobject'],
    outputs: { greeting: 'string', ready: 'boolean' }
}));

registerref('wstamp', makeblock('wstamp', 'writer', function (inputs) {
    return { id: 'stampwritten', html: '<p>' + String(inputs.greeting) + '</p>' };
}, {
    objectname: 'stampobject', detached: true,
    inputs: ['greeting'],
    outputs: { stampobject: 'object', stampobjectid: 'string' }
}));

registerref('wdone', makeblock('wdone', 'writer', function (inputs) {
    return { id: 'donewritten', html: '<p>ready observed by the poll portal</p>' };
}, {
    objectname: 'doneobject', detached: true,
    inputs: [],
    outputs: { doneobject: 'object', doneobjectid: 'string' }
}));

function wireprobe() {
    var wanted = ['wireprogram'];
    var missing = wanted.filter(function (name) { return typeof window[name] !== 'function'; });
    return { ok: missing.length === 0, missing: missing };
}

function wireprogram(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var baseenv = opts.baseenv && typeof opts.baseenv === 'object' ? opts.baseenv : {};
    var p = pipeline('wire', 'wire', { baseenv: baseenv });

    var rules = makestage('rules', { command: 'BOOT' });
    rules = appendblock(rules, makeblock('authornight', 'fn', function (inputs) {
        return { night: function (overrides) {
            return { surface: '#101418', ink: '#e8edf2', accent: '#5b8cff', overrides: overrides || {} };
        } };
    }, { inputs: [], outputs: { night: 'function' } }));
    p = appendstage(p, null, rules);

    var compile = makestage('compile', { command: 'BOOT' });
    compile = appendblock(compile, makeblock('wirebuild', 'wire', null, {
        diagram: WIREDESIGN, objectname: 'wires',
        inputs: [], outputs: { wires: 'object' }
    }));
    p = appendstage(p, null, compile);

    p = appendstage(p, null, makestageref('runloginform', 'loginform'));

    var mount = makestage('mount', { command: 'BOOT' });
    mount = appendblock(mount, makeblock('adoptroot', 'domquery', null, {
        command: { COMMAND: 'boardof', properties: { id: 'shellroot', label: 'wiring frame' } },
        inputs: [], outputs: { rootboard: 'object' }
    }));
    mount = appendblock(mount, makeblock('pageelement', 'domquery', null, {
        command: { COMMAND: 'getelement', properties: { id: 'shellroot' } },
        inputs: [], outputs: { pageroot: 'object' }
    }));
    mount = appendblock(mount, makeblock('groupboard', 'fn', function (inputs) {
        return { wireboards: [inputs.loginformboard] };
    }, { inputs: ['loginformboard'], outputs: { wireboards: 'array' } }));
    mount = appendblock(mount, makeblock('insertwireboard', 'insertelement', null, {
        command: { properties: { objectname: 'wireinsert', target: 'pageroot', elements: 'wireboards' } },
        inputs: ['pageroot', 'wireboards'], outputs: { wireinsert: 'object' }
    }));
    p = appendstage(p, null, mount);

    p = appendstage(p, null, makestageref('runloginpolish', 'loginformpolish'));
    p = appendstage(p, null, makestageref('runloginportal', 'loginformloginrun'));
    p = appendstage(p, null, makestageref('runpollportal', 'loginformpollrun'));
    if (opts.autorun === false || opts.compileonly === true) return p;
    return run(p, opts);
}
