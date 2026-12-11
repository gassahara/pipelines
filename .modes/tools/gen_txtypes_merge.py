#!/usr/bin/env python3
"""gen_txtypes_merge.py - P3.4: txtypes' five declarations move into txtransformset."""
import hashlib
import json

SRC = "js/nodes/txtypes.js"
DST = "js/nodes/txtransformset.js"


def main():
    with open(SRC, encoding="utf-8") as fh:
        moved = fh.read()
    with open(DST, encoding="utf-8") as fh:
        dst = fh.read()

    target = {
        "file": DST,
        "source_sha256": hashlib.sha256(dst.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-3d/txtransformset"],
        "structural": "none",
        "file_checks": [{"kind": "occurs", "text": "function txtypecheck(", "count": 1}],
        "operations": [{
            "id": "I001", "order": 1, "op": "APPEND", "insert": "\n" + moved,
            "proposal_ref": "P3", "plan_ref": "PLAN-3d/txtransformset",
            "post": [{"kind": "occurs", "text": "function txtypevalidate(", "count": 1},
                     {"kind": "occurs", "text": "var TXTYPES = ", "count": 1}],
        }],
    }
    source = {
        "file": SRC,
        "source_sha256": hashlib.sha256(moved.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-3d/txtypes"],
        "structural": "none",
        "file_checks": [{"kind": "absent", "text": "function txtypecheck("}],
        "operations": [{
            "id": "I001", "order": 1, "op": "DELETE", "expected": moved,
            "proposal_ref": "P3", "plan_ref": "PLAN-3d/txtypes",
            "post": [{"kind": "absent", "text": "TXTYPES"}],
        }],
    }
    for path, group in ((".modes/INST_txtransformset_v2.json", target),
                        (".modes/INST_txtypes_v2.json", source)):
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(group, fh, indent=2)
            fh.write("\n")
        print("wrote", path)
    print("moved %d bytes, %d lines" % (len(moved), moved.count("\n")))


if __name__ == "__main__":
    main()
