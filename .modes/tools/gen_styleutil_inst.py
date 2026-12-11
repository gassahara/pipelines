#!/usr/bin/env python3
"""gen_styleutil_inst.py - P7: the inline whitespace test becomes iswhitespace()."""
import hashlib
import json

PATH = "js/factory/stylizerutilities.js"
OUT = ".modes/INST_styleutil_js.json"
LO, HI = 86, 87


def main():
    with open(PATH, encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    expected = "".join(lines[LO - 1:HI])
    replacement = "      if (iswhitespace(ch)) {\n"
    print("expected:", repr(expected))
    group = {
        "file": PATH,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-7/stylizerutilities"],
        "structural": "none",
        "file_checks": [{"kind": "occurs", "text": "if (iswhitespace(ch)) {", "count": 1}],
        "operations": [{
            "id": "I001", "order": 1, "op": "REPLACE", "expected": expected,
            "replacement": replacement, "proposal_ref": "P7",
            "plan_ref": "PLAN-7/stylizerutilities",
            "post": [{"kind": "occurs", "text": "if (iswhitespace(ch)) {", "count": 1},
                     {"kind": "absent", "text": "ch === '\\v'"}],
        }],
    }
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote", OUT)


if __name__ == "__main__":
    main()
