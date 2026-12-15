var LEGIBILITYAUDITTYPE = messagetype('LEGIBILITYAUDIT', {
  ID: optionaltype(stringtype()),
  SUBJECT: optionaltype(objecttype()),
  VALUE: optionaltype(anytype()),
  OPTIONS: optionaltype(objecttype()),
  PASS: optionaltype(numbertype()),
  CORRECT: optionaltype(booleantype()),
  CENSUS: optionaltype(objecttype())
});

REGISTERMESSAGETYPE(LEGIBILITYAUDITTYPE);

function LEGIBILITYNUMBER(value, fallback) {
  var parsed = parseFloat(value);
  if (!isFinite(parsed)) return fallback;
  return parsed;
}

function LEGIBILITYPX(value, reference, sc) {
  if (typeof value !== 'string' || value.length === 0) return 0;
  if (sc && typeof sc.parselength === 'function') {
    var resolved = sc.parselength(value, reference === undefined ? 16 : reference);
    if (isFinite(resolved)) return resolved;
  }
  return LEGIBILITYNUMBER(value, 0);
}

function LEGIBILITYELEMENTS(root) {
  if (!root) return [];
  var all = [root];
  var descendants = Array.prototype.slice.call(root.getElementsByTagName ? root.getElementsByTagName('*') : []);
  return all.concat(descendants);
}

function LEGIBILITYHASTEXT(EL) {
  if (!EL || typeof EL.textContent !== 'string') return false;
  var text = EL.textContent;
  var seen = false;
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (ch !== ' ' && ch !== '\t' && ch !== '\n' && ch !== '\r' && ch !== '\v' && ch !== '\f') {
      seen = true;
      break;
    }
  }
  return seen;
}

function LEGIBILITYSTYLEOF(EL, prop) {
  if (!EL) return '';
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && EL.nodeType === 1) {
    try {
      var computed = window.getComputedStyle(EL);
      if (computed && computed[prop] !== undefined && computed[prop] !== '') return computed[prop];
    } catch (computederr) {
      return EL.style ? (EL.style[prop] || '') : '';
    }
  }
  return EL.style ? (EL.style[prop] || '') : '';
}

function LEGIBILITYPATH(root, EL) {
  var chain = [];
  var node = EL;
  while (node && node !== root) {
    var parent = node.parentNode;
    if (!parent) return null;
    var index = 0;
    var seen = false;
    for (var i = 0; i < parent.childNodes.length; i++) {
      var child = parent.childNodes[i];
      if (child.nodeType !== 1) continue;
      if (child === node) { seen = true; break; }
      index = index + 1;
    }
    if (!seen) return null;
    chain.unshift(index);
    node = parent;
  }
  return node === root ? chain : null;
}

function LEGIBILITYAT(root, path) {
  if (!path || !Array.isArray(path)) return null;
  var node = root;
  for (var i = 0; i < path.length; i++) {
    var wanted = path[i];
    var index = 0;
    var next = null;
    for (var j = 0; j < node.childNodes.length; j++) {
      var child = node.childNodes[j];
      if (child.nodeType !== 1) continue;
      if (index === wanted) { next = child; break; }
      index = index + 1;
    }
    if (!next) return null;
    node = next;
  }
  return node;
}

function LEGIBILITYELEMENTID(EL) {
  var tag = EL && EL.tagName ? EL.tagName.toLowerCase() : 'unknown';
  return EL && EL.id ? tag + '#' + EL.id : tag;
}

function LEGIBILITYTOKENHAS(EL, name, token) {
  if (!EL || typeof EL.getAttribute !== 'function') return false;
  var value = EL.getAttribute(name);
  if (typeof value !== 'string') return false;
  return (' ' + value + ' ').indexOf(' ' + token + ' ') !== -1;
}

function LEGIBILITYFONTSIZE(EL, sc) {
  return LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'fontSize'), 16, sc);
}

function LEGIBILITYFONTWEIGHT(EL) {
  return LEGIBILITYNUMBER(LEGIBILITYSTYLEOF(EL, 'fontWeight'), 400);
}

function LEGIBILITYISLARGE(EL, sc) {
  var size = LEGIBILITYFONTSIZE(EL, sc);
  var weight = LEGIBILITYFONTWEIGHT(EL);
  if (size >= 24) return true;
  return size >= 18.67 && weight >= 700;
}

function LEGIBILITYBACKGROUND(EL, sc) {
  return SUGETEFFECTIVEBACKGROUND(EL, sc);
}

function LEGIBILITYHEX(value, sc) {
  return SUGETRGBHEX(value, sc);
}

function LEGIBILITYRATIO(fg, bg, sc) {
  var core = colorcoreof(sc);
  var contrast = (sc && sc.color && sc.color.contrast) || (typeof colorcontrast !== 'undefined' ? colorcontrast : null);
  if (!core || !contrast) return null;
  if (!fg || !bg) return null;
  return contrast.contrastratio(LEGIBILITYHEX(fg, sc), LEGIBILITYHEX(bg, sc), core);
}

function LEGIBILITYEXEMPT(EL, row) {
  if (!row || !row.EXEMPT || row.EXEMPT.length === 0) return false;
  var TOKENS = LEGIBILITYROWTYPE.EXEMPTTOKENS;
  for (var I = 0; I < row.EXEMPT.length; I += 1) {
    var T = row.EXEMPT[I];
    if (TOKENS.indexOf(T) === -1) continue;
    if (T === 'incidental') {
      var opacity = LEGIBILITYSTYLEOF(EL, 'opacity');
      var visibility = LEGIBILITYSTYLEOF(EL, 'visibility');
      if (opacity === '0' || visibility === 'hidden') return true;
    } else if (T === 'logotype') {
      if (LEGIBILITYTOKENHAS(EL, 'data-role', 'logo')) return true;
    } else if (T === 'ua-determined') {
      if (LEGIBILITYTOKENHAS(EL, 'role', 'none')) return true;
    } else if (T === 'initial') {
      return true;
    } else if (T === 'essential') {
      if (LEGIBILITYTOKENHAS(EL, 'data-role', 'essential')) return true;
    }
  }
  return false;
}

function LEGIBILITYFINDING(row, EL, measured) {
  return {
    ROW: row.ROW,
    SC: row.SC,
    STATUS: row.STATUS,
    SCOPE: row.SCOPE,
    ELEMENT: LEGIBILITYELEMENTID(EL),
    PATH: null,
    REF: EL,
    MEASURED: measured,
    THRESHOLD: row.THRESHOLD,
    FIX: row.FIX,
    EXEMPTED: false
  };
}

function LEGIBILITYBINDREPORT(root, findings) {
  var violations = [];
  var unmeasured = [];
  findings.forEach(function(finding) {
    finding.PATH = LEGIBILITYPATH(root, finding.REF);
    var kind = 'VIOLATION';
    if (finding.STATUS === 'PROXY' || finding.MEASURED === null) kind = 'UNMEASURABLE';
    else if (finding.FIX === null) kind = 'BLOCKER';
    finding.KIND = kind;
    delete finding.REF;
    if (kind === 'VIOLATION') violations.push(finding);
    else if (kind === 'BLOCKER') violations.push(finding);
    else unmeasured.push(finding);
  });
  return { VIOLATIONS: violations, UNMEASURED: unmeasured };
}

function SUCHECKTEXTCONTRAST(root, rows, sc) {
  var found = [];
  var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function(row) {
    if (row.METRIC !== 'wcag2-ratio') return;
    var localthreshold = row.THRESHOLD;
    elements.forEach(function(EL) {
      if (!LEGIBILITYHASTEXT(EL)) return;
      if (LEGIBILITYEXEMPT(EL, row)) return;
      var large = LEGIBILITYISLARGE(EL, sc);
      if (row.ROW === 'L01' && large) return;
      if (row.ROW === 'L02' && !large) return;
      if (row.ROW === 'L03') localthreshold = large ? 4.5 : 7.0;
      var ratio = LEGIBILITYRATIO(LEGIBILITYSTYLEOF(EL, 'color'), LEGIBILITYBACKGROUND(EL, sc), sc);
      if (ratio === null) return;
      if (ratio < localthreshold) found.push(LEGIBILITYFINDING(row, EL, ratio));
    });
  });
  return found;
}

function SUCHECKNONTEXTCONTRAST(root, rows, sc) {
  var found = [];
  var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function(row) {
    if (row.METRIC !== 'wcag2-ratio-nontext') return;
    elements.forEach(function(EL) {
      if (!EL.tagName) return;
      var tag = EL.tagName.toLowerCase();
      var iscontrol = tag === 'button' || tag === 'input' || tag === 'select' || tag === 'textarea' ||
        tag === 'a' || LEGIBILITYTOKENHAS(EL, 'role', 'button');
      if (!iscontrol) return;
      if (LEGIBILITYEXEMPT(EL, row)) return;
      var border = LEGIBILITYSTYLEOF(EL, 'borderTopColor');
      if (!border) return;
      var ratio = LEGIBILITYRATIO(border, LEGIBILITYBACKGROUND(EL, sc), sc);
      if (ratio === null) return;
      if (ratio < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, ratio));
    });
  });
  return found;
}

function SUCHECKTEXTSPACING(root, rows, sc) {
  var found = [];
  var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function(row) {
    if (row.METRIC !== 'spacing') return;
    elements.forEach(function(EL) {
      if (!LEGIBILITYHASTEXT(EL)) return;
      if (LEGIBILITYEXEMPT(EL, row)) return;
      var size = LEGIBILITYFONTSIZE(EL, sc);
      if (size <= 0) return;
      if (row.ROW === 'L07') {
        if (size < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, size));
        return;
      }
      if (row.ROW === 'L08' || row.ROW === 'L09') {
        var ratio = row.ROW === 'L08'
          ? LEGIBILITYNUMBER(LEGIBILITYSTYLEOF(EL, 'lineHeight'), 0) / size
          : LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'marginBottom'), size, sc) / size;
        if (ratio > 0 && ratio < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, ratio));
        return;
      }
      if (row.ROW === 'L10' || row.ROW === 'L11') {
        var prop = row.ROW === 'L10' ? 'letterSpacing' : 'wordSpacing';
        var raw = LEGIBILITYSTYLEOF(EL, prop);
        if (!raw || raw === 'normal') return;
        var em = LEGIBILITYPX(raw, size, sc) / size;
        if (em > 0 && em < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, em));
        return;
      }
      if (row.ROW === 'L12') {
        var text = EL.textContent || '';
        var longest = 0;
        text.split('\n').forEach(function(line) {
          if (line.length > longest) longest = line.length;
        });
        if (longest > row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, longest));
        return;
      }
      if (row.ROW === 'L13') {
        if (LEGIBILITYSTYLEOF(EL, 'textAlign') === 'justify') found.push(LEGIBILITYFINDING(row, EL, 1));
      }
    });
  });
  return found;
}

function LEGIBILITYEFFECTIVESIZE(EL, sc) {
  var width = Math.max(LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'width'), 16, sc), LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'minWidth'), 16, sc));
  var height = Math.max(LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'height'), 16, sc), LEGIBILITYPX(LEGIBILITYSTYLEOF(EL, 'minHeight'), 16, sc));
  return { width: width, height: height };
}

function LEGIBILITYINLINE(EL) {
  var parent = EL && EL.parentNode;
  if (!parent || !parent.tagName) return false;
  var tag = parent.tagName.toLowerCase();
  return tag === 'p' || tag === 'li' || tag === 'span' || tag === 'td' || tag === 'label';
}

function SUCHECKTARGETSIZE(root, rows, sc) {
  var found = [];
  var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function(row) {
    if (row.METRIC !== 'target') return;
    elements.forEach(function(EL) {
      if (!EL.tagName) return;
      var tag = EL.tagName.toLowerCase();
      var iscontrol = tag === 'button' || tag === 'select' || tag === 'textarea' ||
        (tag === 'a' && typeof EL.getAttribute === 'function' && EL.getAttribute('href') !== null) ||
        (tag === 'input') || LEGIBILITYTOKENHAS(EL, 'role', 'button');
      if (!iscontrol) return;
      if (LEGIBILITYEXEMPT(EL, row)) return;
      if (LEGIBILITYINLINE(EL) && row.EXEMPT.indexOf('inline') !== -1) return;
      var size = LEGIBILITYEFFECTIVESIZE(EL, sc);
      if (size.width >= row.THRESHOLD && size.height >= row.THRESHOLD) return;
      found.push(LEGIBILITYFINDING(row, EL, Math.min(size.width, size.height)));
    });
  });
  return found;
}

function SUCHECKFOCUS(root, rows, sc) {
  var found = [];
  var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function(row) {
    if (row.METRIC !== 'focus') return;
    elements.forEach(function(EL) {
      if (!EL.tagName) return;
      var tag = EL.tagName.toLowerCase();
      var isfocusable = tag === 'button' || tag === 'input' || tag === 'select' || tag === 'textarea' ||
        (tag === 'a' && typeof EL.getAttribute === 'function' && EL.getAttribute('href') !== null) ||
        (typeof EL.getAttribute === 'function' && EL.getAttribute('tabindex') !== null);
      if (!isfocusable) return;
      if (LEGIBILITYEXEMPT(EL, row)) return;
      var outline = LEGIBILITYSTYLEOF(EL, 'outline');
      if (row.ROW === 'L21' && (!outline || outline === 'none' || outline === '0px')) {
        found.push(LEGIBILITYFINDING(row, EL, 0));
        return;
      }
      if (row.ROW === 'L32') {
        var ratio = LEGIBILITYRATIO(LEGIBILITYSTYLEOF(EL, 'outlineColor'), LEGIBILITYBACKGROUND(EL, sc), sc);
        if (ratio === null) return;
        if (ratio < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, EL, ratio));
      }
    });
  });
  return found;
}

function SUCHECKSTRUCTURE(root, rows, sc) {
  var found = [];
  var doc = (typeof document !== 'undefined') ? document : null;
  rows.forEach(function(row) {
    if (row.METRIC !== 'structure') return;
    if (row.ROW === 'L16') {
      LCCHECKSPACINGDOC(root, row.THRESHOLD, sc).forEach(function(violation) {
        found.push(LEGIBILITYFINDING(row, violation.elementa || root, violation.gap));
      });
      return;
    }
    if (row.ROW === 'L17') {
      LCCHECKOVERLAPDOC(root).forEach(function(violation) {
        found.push(LEGIBILITYFINDING(row, violation.elementbref || root, 1));
      });
      return;
    }
    if (row.ROW === 'L18') {
      LCCHECKCONTROLLEDOVERLAYDOC(root).forEach(function(violation) {
        found.push(LEGIBILITYFINDING(row, violation.elementref || root, 1));
      });
      return;
    }
    if (row.ROW === 'L15') {
      LCCHECKOVERFLOWDOC(root, null, null, sc).forEach(function(violation) {
        found.push(LEGIBILITYFINDING(row, (violation && violation.elementref) || violation, 1));
      });
      return;
    }
    if (row.ROW === 'L14') {
      var width = (typeof document !== 'undefined' && document.documentElement) ? document.documentElement.clientWidth : 0;
      if (width > 0 && width < row.THRESHOLD) found.push(LEGIBILITYFINDING(row, root, width));
      return;
    }
    if (row.ROW === 'L06') {
      LEGIBILITYELEMENTS(root).forEach(function(EL) {
        if (!EL.tagName) return;
        var tag = EL.tagName.toLowerCase();
        if (tag !== 'a') return;
        var decoration = LEGIBILITYSTYLEOF(EL, 'textDecoration');
        if (!decoration || decoration === 'none') found.push(LEGIBILITYFINDING(row, EL, 0));
      });
      return;
    }
    if (row.ROW === 'L23') {
      var previous = 0;
      LEGIBILITYELEMENTS(root).forEach(function(EL) {
        if (!EL.tagName) return;
        var tag = EL.tagName.toLowerCase();
        if (tag.length !== 2 || tag.charAt(0) !== 'h') return;
        var level = LEGIBILITYNUMBER(tag.charAt(1), 0);
        if (previous !== 0 && level > previous + 1) found.push(LEGIBILITYFINDING(row, EL, level));
        previous = level;
      });
      return;
    }
    if (row.ROW === 'L24') {
      var landmarks = root.getElementsByTagName ? root.getElementsByTagName('nav').length + root.getElementsByTagName('main').length : 0;
      if (landmarks === 0) found.push(LEGIBILITYFINDING(row, root, 0));
      return;
    }
    if (row.ROW === 'L25') {
      LEGIBILITYELEMENTS(root).forEach(function(EL) {
        if (!EL.tagName || EL.tagName.toLowerCase() !== 'li') return;
        var parent = EL.parentNode;
        var parenttag = parent && parent.tagName ? parent.tagName.toLowerCase() : '';
        if (parenttag !== 'ul' && parenttag !== 'ol' && parenttag !== 'menu') found.push(LEGIBILITYFINDING(row, EL, 0));
      });
      return;
    }
    if (row.ROW === 'L26') {
      LEGIBILITYELEMENTS(root).forEach(function(EL) {
        if (!EL.tagName || EL.tagName.toLowerCase() !== 'table') return;
        if (EL.getElementsByTagName('th').length === 0) found.push(LEGIBILITYFINDING(row, EL, 0));
      });
      return;
    }
    if (row.ROW === 'L27') {
      var lang = doc && doc.documentElement && doc.documentElement.getAttribute ? doc.documentElement.getAttribute('lang') : null;
      if (!lang) found.push(LEGIBILITYFINDING(row, root, 0));
      return;
    }
    if (row.ROW === 'L28') {
      var title = doc && doc.title ? doc.title : '';
      if (title.length === 0) found.push(LEGIBILITYFINDING(row, root, 0));
    }
  });
  return found;
}

function LEGIBILITYACCESSIBLENAME(EL) {
  if (!EL || typeof EL.getAttribute !== 'function') return '';
  var label = EL.getAttribute('aria-label');
  if (label) return label;
  var labelledby = EL.getAttribute('aria-labelledby');
  if (labelledby && typeof document !== 'undefined') {
    var target = document.getElementById(labelledby);
    if (target && target.textContent) return target.textContent;
  }
  if (EL.textContent) return EL.textContent;
  var value = EL.getAttribute('value');
  return value || '';
}

function SUCHECKSEMANTICS(root, rows, sc) {
  var found = [];
  var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function(row) {
    if (row.METRIC !== 'semantics') return;
    if (row.ROW === 'L30') {
      elements.forEach(function(EL) {
        if (!EL.tagName) return;
        var tag = EL.tagName.toLowerCase();
        var iscontrol = tag === 'button' || tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'a';
        if (!iscontrol) return;
        if (LEGIBILITYACCESSIBLENAME(EL).length === 0) found.push(LEGIBILITYFINDING(row, EL, 0));
      });
      return;
    }
    if (row.ROW === 'L29') {
      elements.forEach(function(EL) {
        if (!EL.tagName) return;
        var declared = EL.getAttribute ? EL.getAttribute('data-role') : null;
        if (!declared) found.push(LEGIBILITYFINDING(row, EL, 0));
      });
      return;
    }
    if (row.ROW === 'L31') return;
  });
  return found;
}

function LEGIBILITYTEXTOF(EL) {
  if (!EL || typeof EL.textContent !== 'string') return '';
  return EL.textContent.trim();
}

function SUCHECKCONTENT(root, rows, sc) {
  var found = [];
  var elements = LEGIBILITYELEMENTS(root);
  rows.forEach(function(row) {
    elements.forEach(function(EL) {
      if (!EL || !EL.tagName) return;
      var tag = EL.tagName.toLowerCase();
      if (LEGIBILITYEXEMPT(EL, row)) return;
      if (row.ROW === 'L33') {
        if (tag !== 'img' && tag !== 'svg' && tag !== 'canvas') return;
        var alt = EL.getAttribute ? EL.getAttribute('alt') : null;
        var aria = EL.getAttribute ? EL.getAttribute('aria-label') : null;
        if ((alt === null || alt === '') && !aria) found.push(LEGIBILITYFINDING(row, EL, 0));
        return;
      }
      if (row.ROW === 'L37') {
        if (tag !== 'input' && tag !== 'select' && tag !== 'textarea') return;
        var auto = EL.getAttribute ? EL.getAttribute('autocomplete') : null;
        if (!auto) found.push(LEGIBILITYFINDING(row, EL, 0));
        return;
      }
      if (row.ROW === 'L38' || row.ROW === 'L39' || row.ROW === 'L41' || row.ROW === 'L48' || row.ROW === 'L51') {
        if (tag !== 'img' && tag !== 'div' && tag !== 'span') return;
        found.push({ ROW: row.ROW, SC: row.SC, STATUS: row.STATUS, SCOPE: row.SCOPE, ELEMENT: LEGIBILITYELEMENTID(EL), PATH: null, REF: EL, MEASURED: null, THRESHOLD: row.THRESHOLD, FIX: row.FIX, EXEMPTED: false });
        return;
      }
      if (row.ROW === 'L40') {
        var role = EL.getAttribute ? EL.getAttribute('role') : null;
        if (role !== 'button') return;
        if (EL.getAttribute('tabindex') === null && tag !== 'button') found.push(LEGIBILITYFINDING(row, EL, 0));
        return;
      }
      if (row.ROW === 'L44') {
        if (tag !== 'a') return;
        var href = EL.getAttribute ? EL.getAttribute('href') : null;
        if (href === null) return;
        var name = LEGIBILITYACCESSIBLENAME(EL);
        if (name.length === 0) found.push(LEGIBILITYFINDING(row, EL, 0));
        return;
      }
      if (row.ROW === 'L45') {
        var isheading = tag.length === 2 && tag.charAt(0) === 'h';
        if (!isheading && tag !== 'label') return;
        if (LEGIBILITYTEXTOF(EL).length === 0 && LEGIBILITYACCESSIBLENAME(EL).length === 0) found.push(LEGIBILITYFINDING(row, EL, 0));
        return;
      }
      if (row.ROW === 'L47') {
        var iscontrol = tag === 'input' || tag === 'button' || tag === 'select' || tag === 'textarea';
        if (!iscontrol) return;
        var visible = '';
        if (EL.labels && EL.labels.length > 0) visible = LEGIBILITYTEXTOF(EL.labels[0]);
        else if (EL.getAttribute && EL.getAttribute('placeholder')) visible = EL.getAttribute('placeholder');
        if (visible.length === 0) return;
        var accname = LEGIBILITYACCESSIBLENAME(EL);
        if (accname.length === 0 || (' ' + accname + ' ').indexOf(' ' + visible + ' ') === -1) found.push(LEGIBILITYFINDING(row, EL, 0));
        return;
      }
      if (row.ROW === 'L49' || row.ROW === 'L54') {
        if (tag !== 'input' && tag !== 'select' && tag !== 'textarea') return;
        var labelled = (EL.labels && EL.labels.length > 0);
        var aria2 = EL.getAttribute ? (EL.getAttribute('aria-label') || EL.getAttribute('aria-labelledby')) : null;
        if (!labelled && !aria2) found.push(LEGIBILITYFINDING(row, EL, 0));
      }
    });
  });
  return found;
}


function LEGIBILITYCHECKDISPATCH(metric) {
  if (typeof LEGIBILITYROWTYPE === 'undefined' || LEGIBILITYROWTYPE.METRICS.indexOf(metric) === -1) return null;
  var CHECKERS = {
    'wcag2-ratio': SUCHECKTEXTCONTRAST,
    'wcag2-ratio-nontext': SUCHECKNONTEXTCONTRAST,
    'spacing': SUCHECKTEXTSPACING,
    'size': SUCHECKTEXTSPACING,
    'target': SUCHECKTARGETSIZE,
    'focus': SUCHECKFOCUS,
    'structure': SUCHECKSTRUCTURE,
    'semantics': SUCHECKSEMANTICS,
    'content': SUCHECKCONTENT,
    'forms': SUCHECKCONTENT,
    'language': SUCHECKCONTENT,
    'motion': SUCHECKCONTENT
  };
  if (!Object.prototype.hasOwnProperty.call(CHECKERS, metric)) return null;
  return CHECKERS[metric];
}

function SULEGIBILITYCHECK(root, rows, profile, sc) {
  if (typeof PARSELEGIBILITYPROFILE === 'function') {
    var PARSED = PARSELEGIBILITYPROFILE(LEGIBILITYPROFILE);
    if (PARSED.ok !== true) {
      var PERR = new Error('[LEGIBILITY] profile row ' + PARSED.error.path + ' failed parse: expected ' + String(PARSED.error.expected) + ' got ' + String(PARSED.error.received));
      PERR.diagnostic = { KIND: 'legibility-profile-invalid', PATH: PARSED.error.path, REASON: PARSED.error.reason, EXPECTED: PARSED.error.expected, RECEIVED: PARSED.error.received };
      throw PERR;
    }
  }
  var findings = [];
  var metrics = [];
  rows.forEach(function(row) {
    if (row.SCOPE === 'PROCESS') return;
    if (metrics.indexOf(row.METRIC) === -1) metrics.push(row.METRIC);
  });
  metrics.forEach(function(metric) {
    var subset = rows.filter(function(row) { return row.METRIC === metric && row.SCOPE !== 'PROCESS'; });
    var checker = LEGIBILITYCHECKDISPATCH(metric);
    if (checker === null) {
      var MERR = new Error('[LEGIBILITY] unknown METRIC "' + String(metric) + '"');
      MERR.diagnostic = { KIND: 'legibility-metric-unknown', PATH: 'rows.METRIC', RECEIVED: String(metric) };
      throw MERR;
    }
    findings = findings.concat(checker(root, subset, sc));
  });
  return findings;
}

function SULEGIBILITYSCORE(report, EL) {
  var id = LEGIBILITYELEMENTID(EL);
  var violated = 0;
  report.violations.forEach(function(finding) {
    if (finding.ELEMENT === id) violated = violated + 1;
  });
  var measured = report.measured || 0;
  if (measured === 0) return 0;
  return (measured - violated) / measured;
}

function LEGIBILITYSOLVEFOREGROUND(bghex, threshold, sc) {
  var core = colorcoreof(sc);
  var harmony = (sc && sc.color && sc.color.harmony) || (typeof colorharmony !== 'undefined' ? colorharmony : null);
  var contrast = (sc && sc.color && sc.color.contrast) || (typeof colorcontrast !== 'undefined' ? colorcontrast : null);
  if (!core || !harmony || !contrast) return null;
  if (typeof harmony.getoptimalforeground !== 'function') return null;
  return harmony.getoptimalforeground(bghex, threshold, { scheme: 'complementary' }, harmony, contrast, core);
}

function LEGIBILITYAPPLY(EL, key, value) {
  if (!EL || !EL.style) return false;
  if (EL.style[key] === value) return false;
  EL.style[key] = value;
  return true;
}

function SULEGIBILITYCORRECT(root, violations, profile, sc) {
  var applied = 0;
  violations.forEach(function(finding) {
    var EL = LEGIBILITYAT(root, finding.PATH);
    if (!EL) return;
    if (finding.FIX === null) return;
    var row = legibilityrow(finding.ROW);
    if (row === null) return;
    if (finding.FIX === 'text-foreground') {
      var bg = LEGIBILITYBACKGROUND(EL, sc);
      if (!bg) return;
      var solved = LEGIBILITYSOLVEFOREGROUND(LEGIBILITYHEX(bg, sc), finding.THRESHOLD, sc);
      if (solved && LEGIBILITYAPPLY(EL, 'color', solved)) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'font-size') {
      if (LEGIBILITYAPPLY(EL, 'fontSize', String(row.THRESHOLD) + 'px')) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'line-height') {
      if (LEGIBILITYAPPLY(EL, 'lineHeight', String(row.THRESHOLD))) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'letter-spacing' || finding.FIX === 'word-spacing') {
      var key = finding.FIX === 'letter-spacing' ? 'letterSpacing' : 'wordSpacing';
      if (LEGIBILITYAPPLY(EL, key, String(row.THRESHOLD) + 'em')) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'paragraph-spacing') {
      var size = LEGIBILITYFONTSIZE(EL, sc);
      if (LEGIBILITYAPPLY(EL, 'marginBottom', String(Math.round(row.THRESHOLD * size)) + 'px')) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'min-target') {
      var changedw = LEGIBILITYAPPLY(EL, 'minWidth', String(row.THRESHOLD) + 'px');
      var changedh = LEGIBILITYAPPLY(EL, 'minHeight', String(row.THRESHOLD) + 'px');
      if (changedw || changedh) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'text-align') {
      if (LEGIBILITYAPPLY(EL, 'textAlign', 'left')) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'outline') {
      if (LEGIBILITYAPPLY(EL, 'outline', '2px solid')) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'component-boundary') {
      var bg2 = LEGIBILITYBACKGROUND(EL, sc);
      if (!bg2) return;
      var solved2 = LEGIBILITYSOLVEFOREGROUND(LEGIBILITYHEX(bg2, sc), finding.THRESHOLD, sc);
      if (solved2 && LEGIBILITYAPPLY(EL, 'borderColor', solved2)) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'underline') {
      if (LEGIBILITYAPPLY(EL, 'textDecoration', 'underline')) applied = applied + 1;
      return;
    }
    if (finding.FIX === 'tabindex') {
      if (typeof EL.removeAttribute === 'function' && EL.getAttribute && EL.getAttribute('tabindex') !== null) {
        EL.removeAttribute('tabindex');
        applied = applied + 1;
      }
      return;
    }
    if (finding.FIX === 'accessible-name') {
      var visible = '';
      if (EL.labels && EL.labels.length > 0) visible = LEGIBILITYTEXTOF(EL.labels[0]);
      else if (EL.getAttribute && EL.getAttribute('placeholder')) visible = EL.getAttribute('placeholder');
      if (visible.length > 0 && typeof EL.setAttribute === 'function') {
        EL.setAttribute('aria-label', visible);
        applied = applied + 1;
      }
      return;
    }
    if (finding.FIX === 'presentation-table') {
      if (typeof EL.setAttribute === 'function' && EL.getElementsByTagName('th').length === 0 &&
          EL.getElementsByTagName('caption').length === 0) {
        EL.setAttribute('role', 'none');
        applied = applied + 1;
      }
    }
  });
  return { applied: applied, stalled: applied === 0 && violations.length > 0 };
}

function LEGIBILITYELEMENTBYID(root, elementid) {
  if (!elementid) return null;
  var elements = LEGIBILITYELEMENTS(root);
  var found = null;
  elements.forEach(function(EL) {
    if (found !== null) return;
    if (LEGIBILITYELEMENTID(EL) === elementid) found = EL;
  });
  return found;
}

function LEGIBILITYDERIVEKIND(EL) {
  return sukindof(EL);
}

function LEGIBILITYPATHEQUAL(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  for (var i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function SULEGIBILITYSEMANTICS(root, violations) {
  var elements = LEGIBILITYELEMENTS(root);
  return elements.map(function(EL) {
    var path = LEGIBILITYPATH(root, EL);
    var rows = [];
    violations.forEach(function(finding) {
      if (finding.PATH && LEGIBILITYPATHEQUAL(finding.PATH, path)) rows.push(finding.ROW);
    });
    var role = (EL && typeof EL.getAttribute === 'function') ? EL.getAttribute('role') : null;
    var lang = (EL && typeof EL.getAttribute === 'function') ? EL.getAttribute('lang') : null;
    var name = LEGIBILITYACCESSIBLENAME(EL);
    return { KIND: LEGIBILITYDERIVEKIND(EL), ROLE: role, NAME: (name.length === 0 ? null : name), LANG: lang, PATH: path, VIOLATIONS: rows };
  });
}

function LEGIBILITYFAMILYVERDICTS(report, profile) {
  var verdicts = [];
  LEGIBILITYPROFILE.families.forEach(function(family) {
    var state = legibilityfamilystate(family, profile);
    var verdict = state;
    if (state === 'CHECKED') {
      verdict = 'PASS';
      family.ROWS.forEach(function(rowid) {
        report.violations.forEach(function(finding) {
          if (finding.ROW === rowid) verdict = 'VIOLATION';
        });
      });
    }
    verdicts.push({ FAMILY: family.FAMILY, STATE: state, BINDING: family.STATE, verdict: verdict, rows: family.ROWS });
  });
  return verdicts;
}

function RENDERHANDLER_LEGIBILITYAUDIT(ENV, ARGS) {
  var OPTIONS = ARGS.OPTIONS || {};
  var profile = OPTIONS.profile === undefined ? LEGIBILITYPROFILE.defaults.profile : String(OPTIONS.profile);
  var rows = legibilityrows(profile);
  if (rows.length === 0) {
    return { RESPONSE: { ERROR: 'unknown legibility profile: ' + profile } };
  }
  var SC = getstylizercore();
  var CENSUS = (ARGS.CENSUS && typeof ARGS.CENSUS === 'object') ? ARGS.CENSUS : null;
  var ROOT = null;
  if (CENSUS !== null && typeof CENSUS.SUBJECTID === 'string' && CENSUS.SUBJECTID.length > 0) {
    ROOT = requireelement(CENSUS.SUBJECTID, function() { return null; });
    if (!ROOT) return FAILEDELEMENT(CENSUS.SUBJECTID);
  } else if (ARGS.VALUE !== undefined && ARGS.VALUE !== null && typeof ARGS.VALUE === 'object') {
    ROOT = LEGIBILITYOBJECTROOT(ARGS.VALUE, SC);
  } else if (typeof ARGS.ID === 'string' && ARGS.ID.length > 0) {
    ROOT = requireelement(ARGS.ID, function() { return null; });
    if (!ROOT) return FAILEDELEMENT(ARGS.ID);
  } else {
    return { RESPONSE: { ERROR: 'legibility audit requires a VALUE object or an ID' } };
  }
  var pass = typeof ARGS.PASS === 'number' ? ARGS.PASS : 0;
  var bound = LEGIBILITYBINDREPORT(ROOT, SULEGIBILITYCHECK(ROOT, rows, profile, SC));
  var violations = bound.VIOLATIONS;
  var unmeasured = bound.UNMEASURED;
  var applied = 0;
  if (ARGS.CORRECT === true) {
    var correction = SULEGIBILITYCORRECT(ROOT, violations, profile, SC);
    applied = correction.applied;
    if (applied > 0) {
      bound = LEGIBILITYBINDREPORT(ROOT, SULEGIBILITYCHECK(ROOT, rows, profile, SC));
      violations = bound.VIOLATIONS;
      unmeasured = bound.UNMEASURED;
    }
  }
  var report = {
    conforms: violations.length === 0 && unmeasured.length === 0,
    pass: pass,
    applied: applied,
    violations: violations,
    unmeasured: unmeasured,
    blockers: violations.filter(function(finding) { return finding.KIND === 'BLOCKER'; }),
    families: [],
    profile: profile,
    version: LEGIBILITYPROFILE.version,
    measured: rows.length - unmeasured.length,
    termination: null
  };
  report.families = LEGIBILITYFAMILYVERDICTS(report, profile);
  report.scope = {
    root: (ROOT.id ? String(ROOT.id) : 'anonymous-root'),
    elements: LEGIBILITYELEMENTS(ROOT).length,
    census: (CENSUS === null ? null : { subjectid: CENSUS.SUBJECTID, relations: CENSUS.RELATIONS })
  };
  var semantics = SULEGIBILITYSEMANTICS(ROOT, violations);
  return {
    RESPONSE: {
      AUDITID: (OPTIONS.auditid === undefined ? null : OPTIONS.auditid),
      OBJECT: (ARGS.VALUE === undefined ? undefined : LEGIBILITYOBJECTEXPORT(ARGS.VALUE, report, semantics)),
      AUDIT: report
    }
  };
}

function LEGIBILITYOBJECTROOT(value, sc) {
  if (typeof document === 'undefined' || !document.body) return null;
  if (value.host !== undefined && typeof document.getElementById === 'function') {
    var host = document.getElementById(String(value.host));
    if (host) return host;
  }
  return document.body;
}

function LEGIBILITYOBJECTEXPORT(value, report, semantics) {
  var out = {};
  Object.keys(value).forEach(function(key) { out[key] = value[key]; });
  out.semantics = semantics;
  out.meta = {
    profile: report.profile,
    version: report.version,
    pass: report.pass,
    conforms: report.conforms,
    violations: report.violations.map(function(finding) { return finding.ROW; }),
    unmeasured: report.unmeasured.map(function(finding) { return finding.ROW; }),
    score: (report.violations.length === 0 && report.unmeasured.length === 0) ? 1 : 0
  };
  return out;
}

REGISTERACTORMESSAGE('RENDERACTOR', LEGIBILITYAUDITTYPE, RENDERHANDLER_LEGIBILITYAUDIT);
