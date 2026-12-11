#!/usr/bin/env python3
"""gen_corrections_v5.py - regenerate only the corrections group (P6)."""
import hashlib
import json
import sys

sys.path.insert(0, ".modes/tools")
from gen_increment_insts import FIXERS, LOOP  # noqa: E402

PATH = "js/actors/renderactorcorrections.js"
OUT = ".modes/INST_corrections_v5.json"


def main():
    text = open(PATH, encoding="utf-8").read()
    parts = text.split("\n")
    L = [l + "\n" for l in parts[:-1]] + [parts[-1]]
    ops = [{"id": "I001", "order": 1, "op": "INSERT_AFTER",
            "anchor": "var LCCORRECTIONMAXITER = 32;\n", "insert": "\n" + LOOP,
            "proposal_ref": "P6", "plan_ref": "PLAN-6/convergeloop",
            "post": [{"kind": "occurs", "text": "function convergeloop(ROOT, CHECK, KEYFN, FIXFN, LIMIT) {", "count": 1}]}]
    fix_order = sorted(FIXERS.items())
    for n, (start, (end, repl)) in enumerate(fix_order):
        ops.append({"id": "I%03d" % (len(ops) + 1), "order": len(ops) + 1, "op": "REPLACE",
                    "expected": "".join(L[start - 1:end]), "replacement": repl,
                    "proposal_ref": "P6", "plan_ref": "PLAN-6/convergeloop",
                    "post": [{"kind": "occurs", "text": "return convergeloop(ROOT,", "count": n + 1}]})
    group = {
        "file": PATH,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-6/convergeloop"],
        "structural": "none",
        "file_checks": [
            {"kind": "occurs", "text": "function convergeloop(ROOT, CHECK, KEYFN, FIXFN, LIMIT) {", "count": 1},
            {"kind": "occurs", "text": "return convergeloop(ROOT,", "count": 5},
            {"kind": "occurs", "text": "trampoline(STEP)(0)", "count": 1},
        ],
        "operations": ops,
    }
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %s (%d ops)" % (OUT, len(ops)))


if __name__ == "__main__":
    main()
