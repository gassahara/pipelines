#!/usr/bin/env python3
"""gen_increment_insts.py - P5 breadth, P6 convergeloop, P7 cloneobject.

All expected strings are sliced from disk; the only transformations applied to a line are literal
substitutions whose source forms were measured this run.
"""
import hashlib
import json

APIA = "js/actors/apiactor.js"
EXEC = "js/actors/executionactor.js"
CORR = "js/actors/renderactorcorrections.js"
PC = "js/factory/pipelinecompilers.js"

TOOL = """function makeenqueue(ACTOR, VERB, PAYLOAD, SOURCE, RESPONSESPEC) {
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
"""

LOOP = """function convergeloop(ROOT, CHECK, KEYFN, FIXFN, LIMIT) {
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

"""

FIXERS = {
    57: (72, """function LCCORRECTSPACINGDOC(ROOT, MINGAP, STYLIZERCORE) {
    if (MINGAP === undefined) MINGAP = 12;
    return convergeloop(ROOT,
        function(R) { return LCCHECKSPACINGDOC(R, MINGAP, STYLIZERCORE); },
        function(V) { return V.elementa; },
        function(V) { if (!V.elementa) return false; V.elementa.style.marginBottom = MINGAP + 'px'; return true; });
}
"""),
    88: (102, """function LCCORRECTOVERLAPDOC(ROOT) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKOVERLAPDOC(R); },
        function(V) { return V.elementbref; },
        function(V) { var EL = V.elementbref; if (!EL) return false; EL.style.position = 'relative'; return true; });
}
"""),
    111: (125, """function LCCORRECTSCROLLABILITYDOC(ROOT) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKSCROLLABILITYDOC(R); },
        function(V) { return V.elementref; },
        function(V) { var EL = V.elementref; if (!EL) return false; EL.style.touchAction = 'pan-y'; return true; });
}
"""),
    134: (148, """function LCCORRECTCONTROLLEDOVERLAYDOC(ROOT) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKCONTROLLEDOVERLAYDOC(R); },
        function(V) { return V.elementref; },
        function(V) { var EL = V.elementref; if (!EL) return false; EL.style.zIndex = '10'; return true; });
}
"""),
    169: (192, """function LCCORRECTOVERFLOWDOC(ROOT, VIEWPORTWIDTH, CONTAINERWIDTHS, STYLIZERCORE) {
    return convergeloop(ROOT,
        function(R) { return LCCHECKOVERFLOWDOC(R, VIEWPORTWIDTH, CONTAINERWIDTHS, STYLIZERCORE); },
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
"""),
}


def lines_of(path):
    text = open(path, encoding="utf-8").read()
    parts = text.split("\n")
    parts = [l + "\n" for l in parts[:-1]] + [parts[-1]]
    return text, parts


def write_group(path, out, ops, checks, key):
    text, _ = lines_of(path)
    group = {"file": path, "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
             "create": False, "blueprint_operations": [key], "structural": "none",
             "file_checks": checks, "operations": ops}
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %-38s %d ops" % (out, len(ops)))


def main():
    text, L = lines_of(APIA)
    lo = text.index("function makeenqueue(")
    hi = text.index("var APIHANDLE = null;")
    write_group(APIA, ".modes/INST_apiactor_v5.json",
                [{"id": "I001", "order": 1, "op": "REPLACE", "expected": text[lo:hi],
                  "replacement": TOOL + "\n", "proposal_ref": "P5",
                  "plan_ref": "PLAN-5/apiactor",
                  "post": [{"kind": "occurs", "text": "makeenqueue(ACTOR, VERB, PAYLOAD, SOURCE, RESPONSESPEC)", "count": 1},
                           {"kind": "occurs", "text": "makeenqueue('APIACTOR', 'API'", "count": 1},
                           {"kind": "occurs", "text": "makeenqueue('APIACTOR', 'FETCH'", "count": 1}]}],
                [{"kind": "occurs", "text": "function ENQUEUEFETCH(ENDPOINT, METHOD, PAYLOAD, OPTIONS, RESPONSESPEC) {", "count": 1}],
                "PLAN-5/apiactor")

    text, L = lines_of(EXEC)
    ops = []
    for i, line in enumerate(L, 1):
        if line.startswith("function ENQUEUE") and "var TAG = GENERATETAG(); SENDINSTRUCTION(" in line:
            new = line.replace("var TAG = GENERATETAG(); SENDINSTRUCTION(", "makeenqueue(").replace(", TAG, ", ", ")
            ops.append({"id": "I%03d" % (len(ops) + 1), "order": len(ops) + 1, "op": "REPLACE",
                        "expected": line, "replacement": new, "proposal_ref": "P5",
                        "plan_ref": "PLAN-5/executionactor", "post": []})
    write_group(EXEC, ".modes/INST_executionactor_v5.json", ops,
                [{"kind": "absent", "text": "var TAG = GENERATETAG(); SENDINSTRUCTION("},
                 {"kind": "occurs", "text": "makeenqueue('EXECUTIONACTOR'", "count": len(ops)}],
                "PLAN-5/executionactor")
    print("  executionactor: %d one-line enqueuers rewritten" % len(ops))

    text, L = lines_of(CORR)
    ops = [{"id": "I001", "order": 1, "op": "INSERT_AFTER", "anchor": "var LCCORRECTIONMAXITER = 32;\n",
            "insert": "\n" + LOOP, "proposal_ref": "P6", "plan_ref": "PLAN-6/convergeloop",
            "post": [{"kind": "occurs", "text": "function convergeloop(ROOT, CHECK, KEYFN, FIXFN, LIMIT) {", "count": 1}]}]
    fix_order = sorted(FIXERS.items())
    for n, (start, (end, repl)) in enumerate(fix_order):
        post = [{"kind": "occurs", "text": "return convergeloop(ROOT,", "count": n + 1}]
        if n == len(fix_order) - 1:
            post = [{"kind": "occurs", "text": "return convergeloop(ROOT,", "count": len(fix_order)}]
        ops.append({"id": "I%03d" % (len(ops) + 1), "order": len(ops) + 1, "op": "REPLACE",
                    "expected": "".join(L[start - 1:end]), "replacement": repl,
                    "proposal_ref": "P6", "plan_ref": "PLAN-6/convergeloop",
                    "post": post})
    write_group(CORR, ".modes/INST_corrections_v5.json", ops,
                [{"kind": "occurs", "text": "function convergeloop(ROOT, CHECK, KEYFN, FIXFN, LIMIT) {", "count": 1},
                 {"kind": "absent", "text": "trampoline(STEP)(0)"}],
                "PLAN-6/convergeloop")

    text, L = lines_of(PC)
    old = ("function cloneobject(obj) {\n"
           "  return walkentries(obj || {}, {}, function(acc, k, v) { acc[k] = v; return acc; });\n"
           "}\n")
    new = "function cloneobject(obj) {\n  return cloneobj(obj || {});\n}\n"
    assert old in text
    write_group(PC, ".modes/INST_pipelinecompilers_v5.json",
                [{"id": "I001", "order": 1, "op": "REPLACE", "expected": old, "replacement": new,
                  "proposal_ref": "P7", "plan_ref": "PLAN-7/cloneobject",
                  "post": [{"kind": "occurs", "text": "return cloneobj(obj || {});", "count": 1}]}],
                [{"kind": "occurs", "text": "return cloneobj(obj || {});", "count": 1}],
                "PLAN-7/cloneobject")


if __name__ == "__main__":
    main()
