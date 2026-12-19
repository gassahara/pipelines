var deepmerge = function(target, source) {
  if (!target || typeof target !== 'object' || Array.isArray(target)) return source;
  if (!source || typeof source !== 'object' || Array.isArray(source)) return source;
  var out = Object.keys(target).reduce(function(acc, k) {
    acc[k] = target[k];
    return acc;
  }, {});
  return Object.keys(source).reduce(function(acc, k) {
    acc[k] = (typeof source[k] === 'object' && !Array.isArray(source[k]) && k in target)
      ? deepmerge(target[k], source[k])
      : source[k];
    return acc;
  }, out);
};



function apidebugenabled(callsiteid, endpoint) {
  var master = (typeof window !== 'undefined' && window.__FRAMEWORK_DEBUG__ === true);
  var sites = (typeof window !== 'undefined' && window.__FRAMEWORK_DEBUG_CALLSITES__) || null;
  if (sites !== null && typeof sites === 'object' && Object.prototype.hasOwnProperty.call(sites, callsiteid)) {
    return sites[callsiteid] === true;
  }
  var map = (typeof window !== 'undefined' && window.__FRAMEWORK_DEBUG_ENDPOINTS__) || null;
  var epkey = (endpoint === undefined) ? callsiteid : endpoint;
  if (map !== null && typeof map === 'object' && Object.prototype.hasOwnProperty.call(map, epkey)) {
    return map[epkey] === true;
  }
  return master;
}





var TRANSDUCEKINDS = Object.freeze({
  recipe: function (value, target, deps) { return deps.yjexprendercontainer(target, value, deps); },
  step: function (value, target, deps) { return deps.yjexprendercontainer(target, value, deps); },
  scenario: function (value, target, deps) { return deps.yjexprendercontainer(target, value, deps); },
  html: function (value) { return String(value === undefined || value === null ? '' : value); }
});

function createapiconstants() {
  var api = (typeof window !== 'undefined' && window.__API_CONFIG__ && typeof window.__API_CONFIG__ === 'object')
    ? window.__API_CONFIG__
    : {};
  function pick(key) {
    var value = (typeof api[key] === 'string' && api[key] !== '') ? api[key] : '';
    if (value !== '') return value;
    return '';
  }
  var AUTHURL = pick('authUrl');
  var ROUTERURL = pick('routerUrl');
  var APIBASE = pick('apiBase');
  return Object.freeze({
    AUTHURL: AUTHURL,
    ROUTERURL: ROUTERURL,
    APIBASE: APIBASE
  });
}




function escapehtml(str) {
  if (typeof str !== 'string') return '';
  return str.split('').map(function(ch) {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === "'") return '&#39;';
    if (ch === '"') return '&quot;';
    return ch;
  }).join('');
}

function formatinlinetext(text) {
  if (!text) return '';
  function replacepairs(input, delim, opentag, closetag) {
    var parts = input.split(delim);
    if (parts.length < 3) return input;
    return parts.reduce(function(acc, part, idx) {
      if (idx === 0) return part;
      return acc + (idx % 2 === 1 ? opentag : closetag) + part;
    }, '');
  }
  var res = replacepairs(text, '***', '<strong><em>', '</em></strong>');
  res = replacepairs(res, '**', '<strong>', '</strong>');
  res = replacepairs(res, '*', '<em>', '</em>');
  return res;
}

function parseline(line) {
  var trimmed = line.trim();
  if (trimmed.indexOf('### ') === 0) {
    return '<h4>' + trimmed.slice(4) + '</h4>';
  }
  if (trimmed.indexOf('## ') === 0) {
    return '<h3>' + trimmed.slice(3) + '</h3>';
  }
  if (trimmed.indexOf('# ') === 0) {
    return '<h2>' + trimmed.slice(2) + '</h2>';
  }
  if (trimmed.indexOf('- ') === 0 || trimmed.indexOf('* ') === 0 || trimmed.indexOf('+ ') === 0) {
    return '<li>' + trimmed.slice(2) + '</li>';
  }
  return trimmed;
}

function resolvepath(path, source) {
  if (!path || typeof path !== 'string') return source;
  var keys = path.split('.');
  function walk(index, current) {
    if (index >= keys.length) return current;
    if (current == null || typeof current !== 'object') return null;
    return walk(index + 1, current[keys[index]]);
  }
  return walk(0, source);
}

function createnodefromtemplate(templateobj, doc) {
  if (!templateobj) return (typeof nothing === 'function') ? nothing() : { tag: 'NOTHING' };

  var documentref = doc || (typeof document !== 'undefined' ? document : null);
  if (!documentref || typeof documentref.createElement !== 'function') {
    throw new Error('[createnodefromtemplate] Document object not available; provide a valid DOM document.');
  }

  var html = templateobj.html;
  var tagname = templateobj.tagname || 'div';
  var attributes = templateobj.attributes || {};

  var container = documentref.createElement(tagname);

  Object.keys(attributes).forEach(function(k) {
    var v = attributes[k];
    if (k === 'class') {
      container.className = v;
    } else {
      container.setAttribute(k, v);
    }
  });

  if (html) container.innerHTML = html;
  return (typeof just === 'function') ? just(container) : { tag: 'JUST', value: container };
}
