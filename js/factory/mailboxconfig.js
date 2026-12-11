























var MAILBOXCONFIG = Object.freeze({
    expectationtimeout: 20000,
    pollinterval: 150,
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

function mailboxresolve(field) {
    if (typeof field !== 'string') {
        throw new Error('[mailboxresolve] field name must be a string');
    }
    if (MAILBOXCONFIG[field] === undefined) {
        throw new Error('[mailboxresolve] unknown field: ' + field);
    }
    var uppersuffix = field.toUpperCase();
    if (typeof window !== 'undefined') {
        var appinitkey = 'APPINIT' + uppersuffix;
        var bootloaderkey = 'BOOTLOADER' + uppersuffix;
        var av = window[appinitkey];
        if (typeof av === 'number' && isFinite(av) && av > 0) return av;
        var bv = window[bootloaderkey];
        if (typeof bv === 'number' && isFinite(bv) && bv > 0) return bv;
    }
    return MAILBOXCONFIG[field];
}

function bootloadermailboxconfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    if (typeof window === 'undefined') return;
    MAILBOXCONFIGFIELDORDER.forEach(function(field) {
        var v = cfg[field];
        if (typeof v === 'number' && isFinite(v) && v > 0) {
            window['BOOTLOADER' + field.toUpperCase()] = v;
        }
    });
}

function appinitmailboxconfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    if (typeof window === 'undefined') return;
    MAILBOXCONFIGFIELDORDER.forEach(function(field) {
        var v = cfg[field];
        if (typeof v === 'number' && isFinite(v) && v > 0) {
            window['APPINIT' + field.toUpperCase()] = v;
        }
    });
}


var fnmaxsourcechars = 50000;
