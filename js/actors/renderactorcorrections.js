var LCCORRECTIONMAXITER = 32;

function convergeloop(ROOT, CHECK, KEYFN, FIXFN, LIMIT) {
    var REGISTER = new WeakSet();
    var APPLIED = 0;
    var CONVERGED = false;
    function STEP(ITER) {
        if (ITER >= (LIMIT || LCCORRECTIONMAXITER)) return null;
        var VIOLATIONS = CHECK(ROOT);
        var UNCORRECTED = VIOLATIONS.filter(function(V) { var K = KEYFN(V); return !!K && !REGISTER.has(K); });
        if (UNCORRECTED.length === 0) { CONVERGED = true; return null; }
        UNCORRECTED.forEach(function(V) { var K = KEYFN(V); REGISTER.add(K); if (FIXFN(V, K) !== false) APPLIED += 1; });
        return function() { return STEP(ITER + 1); };
    }
    trampoline(STEP)(0);
    return { applied: APPLIED, converged: CONVERGED };
}


function LCGETCANDIDATEELEMENTS(root, stylizercore) {
    var sc = stylizercore || (typeof stylizercore !== 'undefined' ? stylizercore : null);
    var applyfn = (sc && sc.applystep) ? sc.applystep : SUAPPLYSTEP;
    return applyfn([root], { axis: 'descendant' }, null, sc).filter(function(EL) {
        var tag = EL.tagName.toLowerCase();
        if (tag === 'table' || tag === 'pre' || tag === 'img') return true;
        if (tag === 'div' && EL.style && (EL.style.width || EL.style.maxWidth)) return true;
        return false;
    });
}

function LCCHECKSPACINGDOC(root, mingap, stylizercore) {
    if (mingap === undefined) mingap = 12;
    var blocktags = ['div','section','article','header','footer','nav','p','h1','h2','h3','h4','h5','h6','li'];
    function contains(arr, item) { return arr.indexOf(item) !== -1; }
    function iseligiblecontainer(EL) { var s = EL.style || {}; var d = s.display || ''; return d !== 'flex' && d !== 'grid'; }
    function iseligiblechild(EL) {
        if (!EL || EL.nodeType !== 1) return false;
        var s = EL.style || {};
        if (s.display === 'none' || s.position === 'absolute' || s.position === 'fixed') return false;
        if (contains(blocktags, EL.tagName.toLowerCase())) return true;
        var d = s.display || '';
        return d === 'block' || d === 'flex' || d === 'grid';
    }
    function filtereligiblechildren(children, index, acc) {
        if (index >= children.length) return acc;
        var child = children[index];
        if (iseligiblechild(child)) acc.push(child);
        return filtereligiblechildren(children, index + 1, acc);
    }
    function comparechildren(children, index, violations) {
        if (index >= children.length - 1) return violations;
        var a = children[index]; var b = children[index + 1];
        var gap = (parseFloat(a.style.marginBottom) || 0) + (parseFloat(b.style.marginTop) || 0);
        if (gap < mingap) violations.push({ elementa: a, elementb: b, gap: gap });
        return comparechildren(children, index + 1, violations);
    }
    function walkparentchildren(parent, childindex, violations) {
        var rawchildren = Array.prototype.slice.call(parent.children);
        if (childindex >= rawchildren.length) return violations;
        walk(rawchildren[childindex], violations);
        return walkparentchildren(parent, childindex + 1, violations);
    }
    function walk(NODE, violations) {
        if (!NODE || NODE.nodeType !== 1) return violations;
        if (!iseligiblecontainer(NODE)) return violations;
        var rawchildren = Array.prototype.slice.call(NODE.children);
        var eligible = filtereligiblechildren(rawchildren, 0, []);
        violations = comparechildren(eligible, 0, violations);
        return walkparentchildren(NODE, 0, violations);
    }
    return walk(root, []);
}

function LCCORRECTSPACINGDOC(ROOT, MINGAP, STYLIZERCORE, VIEWPORT) {
    if (MINGAP === undefined) MINGAP = 12;
    return convergeloop(ROOT,
        function(R) { return LCCHECKSPACINGDOC(R, MINGAP, STYLIZERCORE); },
        function(V) { return V.elementa; },
        function(V) { if (!V.elementa) return false; V.elementa.style.marginBottom = MINGAP + 'px'; return true; });
}

function LCCHECKOVERLAPDOC(root) {
    var positioned = Array.prototype.slice.call(root.getElementsByTagName('*')).filter(function(EL) { return EL.style && (EL.style.position === 'absolute' || EL.style.position === 'fixed'); });
    return positioned.reduce(function(acc, a, i) {
        return positioned.slice(i + 1).reduce(function(inneracc, b) {
            var atop = parseFloat(a.style.top) || 0, aleft = parseFloat(a.style.left) || 0, aw = parseFloat(a.style.width) || 0, ah = parseFloat(a.style.height) || 0;
            var btop = parseFloat(b.style.top) || 0, bleft = parseFloat(b.style.left) || 0, bw = parseFloat(b.style.width) || 0, bh = parseFloat(b.style.height) || 0;
            if (aw && ah && bw && bh && aleft < bleft + bw && aleft + aw > bleft && atop < btop + bh && atop + ah > btop) {
                return inneracc.concat([{ elementa: a.tagName + (a.id ? '#' + a.id : ''), elementb: b.tagName + (b.id ? '#' + b.id : ''), elementaref: a, elementbref: b }]);
            }
            return inneracc;
        }, acc);
    }, []);
}

function LCCORRECTOVERLAPDOC(ROOT, VIEWPORT) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKOVERLAPDOC(R); },
        function(V) { return V.elementbref; },
        function(V) { var EL = V.elementbref; if (!EL) return false; EL.style.position = 'relative'; return true; });
}

function LCCHECKSCROLLABILITYDOC(root) {
    return Array.prototype.slice.call(root.getElementsByTagName('*')).filter(function(EL) {
        var s = EL.style;
        return s && (s.overflow === 'auto' || s.overflow === 'scroll') && !s.touchAction;
    }).map(function(EL) { return { element: EL.tagName + (EL.id ? '#' + EL.id : ''), elementref: EL }; });
}

function LCCORRECTSCROLLABILITYDOC(ROOT, VIEWPORT) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKSCROLLABILITYDOC(R); },
        function(V) { return V.elementref; },
        function(V) { var EL = V.elementref; if (!EL) return false; EL.style.touchAction = 'pan-y'; return true; });
}

function LCCHECKCONTROLLEDOVERLAYDOC(root) {
    return Array.prototype.slice.call(root.getElementsByTagName('*')).filter(function(EL) {
        var s = EL.style;
        return s && (s.position === 'absolute' || s.position === 'fixed') && !s.zIndex;
    }).map(function(EL) { return { element: EL.tagName + (EL.id ? '#' + EL.id : ''), elementref: EL }; });
}

function LCCORRECTCONTROLLEDOVERLAYDOC(ROOT, VIEWPORT) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKCONTROLLEDOVERLAYDOC(R); },
        function(V) { return V.elementref; },
        function(V) { var EL = V.elementref; if (!EL) return false; EL.style.zIndex = '10'; return true; });
}

function LCCHECKOVERFLOWDOC(root, viewport, containerwidths, stylizercore) {
    function isinsidescrollwrapper(EL) {
        function climb(parent) { if (!parent) return false; var s = parent.style || {}; if (parent.tagName.toLowerCase() === 'div' && (s.width || s.maxWidth) && s.overflow === 'scroll') return true; return climb(parent.parentElement); }
        return climb(EL.parentElement);
    }
    var buildmapfn = (stylizercore && stylizercore.buildlayoutpropertymap) ? stylizercore.buildlayoutpropertymap : SUBUILDLAYOUTPROPERTYMAP;
    var getpropsfn = (stylizercore && stylizercore.getpropsfrommap) ? stylizercore.getpropsfrommap : SUGETPROPSFROMMAP;
    var computefn = (stylizercore && stylizercore.computeintrinsicsize) ? stylizercore.computeintrinsicsize : SUCOMPUTEINTRINSICSIZE;
    var propertymap;
    try { propertymap = buildmapfn(root, viewport, undefined, stylizercore); }
    catch (err) { if (stylizercore && stylizercore.warn) { stylizercore.warn('[checkoverflowdoc] Failed to build the property map:', err); } return []; }
    return LCGETCANDIDATEELEMENTS(root, stylizercore)
        .filter(function(EL) { return !isinsidescrollwrapper(EL); })
        .filter(function(EL) {
            var props = getpropsfn(propertymap, EL, stylizercore);
            if (!props) return false;
            try { var size = computefn(EL, propertymap, props, stylizercore); return size.width > props.availablewidth; }
            catch (err) { if (stylizercore && stylizercore.warn) { stylizercore.warn('[checkoverflowdoc] Failed to compute intrinsic size:', EL.tagName, err); } return false; }
        });
}

function LCCORRECTOVERFLOWDOC(ROOT, VIEWPORT, CONTAINERWIDTHS, STYLIZERCORE) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKOVERFLOWDOC(R, VIEWPORT, CONTAINERWIDTHS, STYLIZERCORE); },
        function(EL) { return EL; },
        function(EL) {
            if (LCISINTENTIONALCLIP(EL)) return false;
            var wrapper = document.createElement('div');
            wrapper.style.width = '80%';
            wrapper.style.overflow = 'scroll';
            EL.parentNode.insertBefore(wrapper, EL);
            wrapper.appendChild(EL);
            return true;
        });
}
