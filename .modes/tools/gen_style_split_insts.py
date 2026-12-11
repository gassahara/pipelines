#!/usr/bin/env python3
"""gen_style_split_insts.py - P2b: move style 829-1020 into renderactorcorrections.js."""
import hashlib
import json

SRC = "js/actors/renderactorstyle.js"
OUT_SRC = ".modes/INST_style_v2.json"
OUT_NEW = ".modes/INST_corrections.json"
LO, HI = 829, 1020


def main():
    with open(SRC, encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    moved = "".join(lines[LO - 1:HI])
    first = moved.split("\n")[0]

    src_group = {
        "file": SRC,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-2b/style"],
        "structural": "none",
        "file_checks": [{"kind": "absent", "text": "LCCORRECTIONMAXITER"}],
        "operations": [{
            "id": "I001", "order": 1, "op": "DELETE", "expected": moved,
            "proposal_ref": "P2", "plan_ref": "PLAN-2b/style",
            "post": [{"kind": "absent", "text": "LCCORRECTIONMAXITER"},
                     {"kind": "occurs", "text": "SUCHECKFOCUSVISIBILITY", "count": 1}],
        }],
    }
    with open(OUT_SRC, "w", encoding="utf-8") as fh:
        json.dump(src_group, fh, indent=2)
        fh.write("\n")

    new_group = {
        "file": "js/actors/renderactorcorrections.js",
        "create": True,
        "blueprint_operations": ["PLAN-2b/corrections"],
        "structural": "none",
        "file_checks": [{"kind": "occurs", "text": "LCCORRECTIONMAXITER", "count": 1}],
        "operations": [{
            "id": "I001", "order": 1, "op": "APPEND", "insert": moved,
            "proposal_ref": "P2", "plan_ref": "PLAN-2b/corrections",
            "post": [{"kind": "occurs", "text": "LCCORRECTOVERFLOWDOC", "count": 1}],
        }],
    }
    with open(OUT_NEW, "w", encoding="utf-8") as fh:
        json.dump(new_group, fh, indent=2)
        fh.write("\n")

    print("style   %d lines kept, %d moved (first: %r)" % (LO - 1, HI - LO + 1, first))
    print("wrote %s + %s" % (OUT_SRC, OUT_NEW))


if __name__ == "__main__":
    main()
