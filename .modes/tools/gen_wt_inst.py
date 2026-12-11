#!/usr/bin/env python3
"""gen_wt_inst.py - writertransformers: delegate to the shared primitives, drop the note."""
import hashlib
import json
import sys

PATH = "js/factory/writertransformers.js"
OUT = ".modes/INST_writertransformers_js.json"


def main():
    with open(PATH, "r", encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    blk = lambda lo, hi: "".join(lines[lo - 1:hi])

    ops = [
        {
            "id": "I001",
            "order": 1,
            "op": "REPLACE",
            "expected": blk(16, 27),
            "replacement": "function wttrampoline(fn) {\n  return trampoline(fn);\n}\n",
            "proposal_ref": "P7",
            "plan_ref": "PLAN-Q/writertransformers",
            "post": [{"kind": "occurs", "text": "function wttrampoline(fn) {\n  return trampoline(fn);\n}", "count": 1},
                     {"kind": "absent", "text": "wttrampolinestep"}],
        },
        {
            "id": "I002",
            "order": 2,
            "op": "REPLACE",
            "expected": blk(91, 94),
            "replacement": "function wtisws(ch) {\n  return iswhitespace(ch);\n}\n",
            "proposal_ref": "P7",
            "plan_ref": "PLAN-Q/writertransformers",
            "post": [{"kind": "occurs", "text": "return iswhitespace(ch);", "count": 1}],
        },
        {
            "id": "I003",
            "order": 3,
            "op": "DELETE",
            "expected": blk(664, 666),
            "proposal_ref": "P1",
            "plan_ref": "PLAN-G/writertransformers",
            "post": [{"kind": "absent", "text": "a div is an inner div because of what it CONTAINS"}],
        },
    ]
    missing = [op["id"] for op in ops if not op["expected"].strip()]
    if missing:
        print("EMPTY EXPECTED for %s - aborting" % missing)
        return 1
    print("I001 first line: %r" % blk(16, 27).split("\n")[0])
    print("I002 first line: %r" % blk(91, 94).split("\n")[0])
    print("I003 first line: %r" % blk(664, 666).split("\n")[0])
    group = {
        "file": PATH,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-Q/writertransformers", "PLAN-G/writertransformers"],
        "structural": "none",
        "file_checks": [
            {"kind": "occurs", "text": "return trampoline(fn);", "count": 1},
            {"kind": "occurs", "text": "return iswhitespace(ch);", "count": 1},
            {"kind": "absent", "text": "a div is an inner div because of what it CONTAINS"},
        ],
        "operations": ops,
    }
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %s" % OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
