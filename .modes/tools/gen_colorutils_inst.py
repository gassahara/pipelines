#!/usr/bin/env python3
"""gen_colorutils_inst.py - P7: one hex predicate, one sRGB transfer function."""
import hashlib
import json
import sys

PATH = "js/factory/colorutils.js"
OUT = ".modes/INST_colorutils_js.json"

DELEGATE = "    function tolinear(c) {\n      return colorcore.linearchannel(c);\n    }\n"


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
            "op": "DELETE",
            "expected": blk(241, 243),
            "proposal_ref": "P7",
            "plan_ref": "PLAN-Q/colorutils",
            "post": [{"kind": "occurs", "text": "function ishexdigit(", "count": 1}],
        },
        {
            "id": "I002",
            "order": 2,
            "op": "REPLACE",
            "expected": blk(272, 275),
            "replacement": DELEGATE,
            "proposal_ref": "P7",
            "plan_ref": "PLAN-Q/colorutils",
            "post": [{"kind": "occurs", "text": "return colorcore.linearchannel(c);", "count": 1}],
        },
    ]
    group = {
        "file": PATH,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-Q/colorutils"],
        "structural": "none",
        "file_checks": [
            {"kind": "occurs", "text": "function ishexdigit(", "count": 1},
            {"kind": "occurs", "text": "return colorcore.linearchannel(c);", "count": 1},
        ],
        "operations": ops,
    }
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %s (%d ops)" % (OUT, len(ops)))
    print("I001 expected first line: %r" % blk(241, 243).split("\n")[0])
    print("I002 expected first line: %r" % blk(272, 275).split("\n")[0])
    return 0


if __name__ == "__main__":
    sys.exit(main())
