#!/usr/bin/env python3
"""gen_p6_insts.py - P6 tool declaration and adoption across the handler files."""
import hashlib
import json

SC_OLD = "  var SC = (typeof stylizercore !== 'undefined') ? stylizercore : null;\n"
SC_NEW = "  var SC = getstylizercore();\n"
EL_OLD = "  var EL = document.getElementById(ARGS.ID);\n"
EL_NEW = "  var EL = requireelement(ARGS.ID, function() { return null; });\n"
ROOT_OLD = "  var ROOT = document.getElementById(ARGS.ID);\n"
ROOT_NEW = "  var ROOT = requireelement(ARGS.ID, function() { return null; });\n"

TOOLS = """function requireelement(ID, ONMISSING) {
  var EL = document.getElementById(ID);
  if (!EL) return ONMISSING ? ONMISSING(ID) : null;
  return EL;
}

function getstylizercore() {
  return (typeof stylizercore !== 'undefined') ? stylizercore : null;
}

"""


OPSKEY = {
    "js/actors/renderactorhandlerio.js": "PLAN-6/io",
    "js/actors/renderactorhandlerlayout.js": "PLAN-6/layout",
    "js/actors/renderactorhandlerqueries.js": "PLAN-6/queries",
    "js/actors/renderactorhandlertheme.js": "PLAN-6/theme",
}


def write(path, out, ops, checks):
    text = open(path, encoding="utf-8").read()
    group = {
        "file": path,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": [OPSKEY[path]],
        "structural": "none",
        "file_checks": checks,
        "operations": ops,
    }
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %-42s %d ops" % (out, len(ops)))


def main():
    io = "js/actors/renderactorhandlerio.js"
    write(io, ".modes/INST_io_js.json",
          [
              {"id": "I001", "order": 1, "op": "PREPEND", "insert": TOOLS,
               "proposal_ref": "P6", "plan_ref": "PLAN-6/io",
               "post": [{"kind": "occurs", "text": "function requireelement(ID, ONMISSING) {", "count": 1},
                        {"kind": "occurs", "text": "function getstylizercore() {", "count": 1}]},
              {"id": "I002", "order": 2, "op": "SUBSTITUTE", "expected": EL_OLD, "replacement": EL_NEW,
               "expected_count": 1, "proposal_ref": "P6", "plan_ref": "PLAN-6/io",
               "post": [{"kind": "occurs", "text": "requireelement(ARGS.ID", "count": 1}]},
          ],
          [{"kind": "occurs", "text": "requireelement(ARGS.ID", "count": 1},
           {"kind": "absent", "text": "var EL = document.getElementById(ARGS.ID);"}])

    layout = "js/actors/renderactorhandlerlayout.js"
    write(layout, ".modes/INST_layout_js.json",
          [
              {"id": "I001", "order": 1, "op": "SUBSTITUTE", "expected": SC_OLD, "replacement": SC_NEW,
               "expected_count": 7, "proposal_ref": "P6", "plan_ref": "PLAN-6/layout",
               "post": [{"kind": "occurs", "text": "var SC = getstylizercore();", "count": 7}]},
              {"id": "I002", "order": 2, "op": "SUBSTITUTE", "expected": ROOT_OLD, "replacement": ROOT_NEW,
               "expected_count": 12, "proposal_ref": "P6", "plan_ref": "PLAN-6/layout",
               "post": [{"kind": "occurs", "text": "var ROOT = requireelement(ARGS.ID", "count": 12}]},
              {"id": "I003", "order": 3, "op": "SUBSTITUTE", "expected": EL_OLD, "replacement": EL_NEW,
               "expected_count": 1, "proposal_ref": "P6", "plan_ref": "PLAN-6/layout",
               "post": [{"kind": "occurs", "text": "var EL = requireelement(ARGS.ID", "count": 1}]},
          ],
          [{"kind": "absent", "text": "typeof stylizercore !== 'undefined'"},
           {"kind": "absent", "text": "= document.getElementById(ARGS.ID);"}])

    queries = "js/actors/renderactorhandlerqueries.js"
    write(queries, ".modes/INST_queries_js.json",
          [
              {"id": "I001", "order": 1, "op": "SUBSTITUTE", "expected": EL_OLD, "replacement": EL_NEW,
               "expected_count": 5, "proposal_ref": "P6", "plan_ref": "PLAN-6/queries",
               "post": [{"kind": "occurs", "text": "var EL = requireelement(ARGS.ID", "count": 5}]},
              {"id": "I002", "order": 2, "op": "SUBSTITUTE", "expected": ROOT_OLD, "replacement": ROOT_NEW,
               "expected_count": 1, "proposal_ref": "P6", "plan_ref": "PLAN-6/queries",
               "post": [{"kind": "occurs", "text": "var ROOT = requireelement(ARGS.ID", "count": 1}]},
          ],
          [{"kind": "absent", "text": "= document.getElementById(ARGS.ID);"}])

    theme = "js/actors/renderactorhandlertheme.js"
    write(theme, ".modes/INST_theme_js.json",
          [
              {"id": "I001", "order": 1, "op": "SUBSTITUTE", "expected": SC_OLD, "replacement": SC_NEW,
               "expected_count": 10, "proposal_ref": "P6", "plan_ref": "PLAN-6/theme",
               "post": [{"kind": "occurs", "text": "var SC = getstylizercore();", "count": 10}]},
              {"id": "I002", "order": 2, "op": "SUBSTITUTE", "expected": ROOT_OLD, "replacement": ROOT_NEW,
               "expected_count": 9, "proposal_ref": "P6", "plan_ref": "PLAN-6/theme",
               "post": [{"kind": "occurs", "text": "var ROOT = requireelement(ARGS.ID", "count": 9}]},
          ],
          [{"kind": "absent", "text": "typeof stylizercore !== 'undefined'"},
           {"kind": "absent", "text": "= document.getElementById(ARGS.ID);"}])


if __name__ == "__main__":
    main()
