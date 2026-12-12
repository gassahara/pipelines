























function scannumberend(str, i) {
  if (i >= str.length) return i;
  var c = str.charAt(i);
  if ((c >= '0' && c <= '9') || c === '.') return scannumberend(str, i + 1);
  return i;
}

var stylizercore = {
  createstylizerconstants: function() {
    return Object.freeze({
      safeprops: Object.freeze([
        'color', 'font-family', 'font-size', 'font-weight', 'font-style',
        'line-height', 'text-align', 'cursor', 'letter-spacing', 'word-spacing',
        'text-transform', 'text-decoration', 'font-variant'
      ]),
      blockdisplayvalues: Object.freeze(['block', 'flex', 'grid']),
      blocktags: Object.freeze([
        'div', 'section', 'article', 'header', 'footer', 'nav', 'p',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li'
      ]),
      defaultmingap: 12,
      defaultminratio: 4.5
    });
  },

  cameltokebab: function(str) {
    if (typeof str !== 'string') return str;
    return str.split('').reduce(function(out, ch) {
      if (ch >= 'A' && ch <= 'Z') {
        return out + '-' + ch.toLowerCase();
      }
      return out + ch;
    }, '');
  },

  kebabcamel: function(str) {
    if (typeof str !== 'string') return str;
    function scan(i, out) {
      if (i >= str.length) return out;
      var ch = str.charAt(i);
      if (ch === '-' && i + 1 < str.length) {
        var next = str.charAt(i + 1);
        if (next >= 'a' && next <= 'z') {
          return scan(i + 2, out + next.toUpperCase());
        }
      }
      return scan(i + 1, out + ch);
    }
    return scan(0, '');
  },

  tokenizewhitespace: function(str) {
    var s = String(str);

    function scan(i, current, tokens) {
      if (i >= s.length) {
        if (current !== '') tokens.push(current);
        return tokens;
      }
      var ch = s.charAt(i);

      if (iswhitespace(ch)) {
        if (current !== '') {
          tokens.push(current);
          current = '';
        }
        return scan(i + 1, current, tokens);
      }
      return scan(i + 1, current + ch, tokens);
    }

    return scan(0, '', []);
  },

  parselength: function(value, referencepx, viewport) {
    if (referencepx === undefined) referencepx = 16;

    var keywordlengths = {
      auto: 1, medium: 1.3, large: 1.5, small: 0.7, tiny: 0.5
    };

    function vpwidth(vp) {
      if (typeof vp === 'number') return vp;
      if (vp && typeof vp.WIDTH === 'number') return vp.WIDTH;
      return 0;
    }
    function vpheight(vp) {
      if (vp && typeof vp.HEIGHT === 'number') return vp.HEIGHT;
      return vpwidth(vp);
    }

    var lengthfactors = {
      px: 1, '': 1,
      '%': function(n, ref) { return (n / 100) * ref; },
      em: function(n, ref) { return n * ref; },
      rem: function(n) { return n * 16; },
      pt: function(n) { return n * (96 / 72); },
      pc: function(n) { return n * 16; },
      in: function(n) { return n * 96; },
      cm: function(n) { return n * (96 / 2.54); },
      mm: function(n) { return n * (96 / 25.4); },
      q: function(n) { return n * (96 / 101.6); },
      vw: function(n, ref, vp) { return (n * vpwidth(vp)) / 100; },
      vh: function(n, ref, vp) { return (n * vpheight(vp)) / 100; },
      vmin: function(n, ref, vp) { return (n * Math.min(vpwidth(vp), vpheight(vp))) / 100; },
      vmax: function(n, ref, vp) { return (n * Math.max(vpwidth(vp), vpheight(vp))) / 100; }
    };

    if (typeof value === 'number') return value;
    if (!value) return 0;
    if (keywordlengths[value] !== undefined) {
      value = referencepx * keywordlengths[value];
    }

    var str = String(value).trim();
    var i = 0;
    if (str.charAt(i) === '+' || str.charAt(i) === '-') i += 1;

    var start = i;
    var end = scannumberend(str, i);

    var numstr = str.slice(start, end);
    var unit = str.slice(end).toLowerCase();
    var num = parseFloat(numstr);

    var factor = lengthfactors[unit];
    if (factor === undefined) {
      return NaN;
    }

    return typeof factor === 'function' ? factor(num, referencepx, viewport) : num * factor;
  },

  computebasespacing: function(viewportwidth, basefontsize) {
    if (basefontsize === undefined) basefontsize = 16;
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

  
  
  
  
  
  
  
  computepanemaxwidth: function(viewportwidth, panerole) {
    if (typeof viewportwidth !== 'number' || viewportwidth <= 0) viewportwidth = 1024;
    if (panerole === undefined) panerole = 'reading-column';

    var tablet = 960;
    if (viewportwidth < tablet) return '100%';

    var spacing = this.computebasespacing(viewportwidth);
    var gutter = 2 * spacing.pad;

    var fontsize = 16;
    var charstarget = 72;
    var charfactor = 0.5;
    var readingwidth = charstarget * fontsize * charfactor;

    var avail = viewportwidth - gutter;
    var result = (panerole === 'app-shell') ? avail : Math.min(avail, readingwidth);
    return Math.round(result) + 'px';
  },

  parseshorthandlengths: function(value, referencepx, stylizercore) {
    if (!value) return null;
    var tokens = stylizercore.tokenizewhitespace(String(value));
    if (!tokens.length) return null;

    var t = stylizercore.parselength(tokens[0], referencepx);
    var r = tokens[1] !== undefined ? stylizercore.parselength(tokens[1], referencepx) : t;
    var b = tokens[2] !== undefined ? stylizercore.parselength(tokens[2], referencepx) : t;
    var l = tokens[3] !== undefined ? stylizercore.parselength(tokens[3], referencepx) : r;

    if (!isFinite(t) || !isFinite(r) || !isFinite(b) || !isFinite(l)) return null;
    return { top: t, right: r, bottom: b, left: l };
  }
};


stylizercore.color = {
  core: colorcore,
  harmony: colorharmony,
  contrast: colorcontrast
};
