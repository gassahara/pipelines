#!/usr/bin/env python3
"""gen_bootloader_v6.py - regenerate the manifest group with one blueprint op per row edit."""
import hashlib
import json
import sys

sys.path.insert(0, ".modes/tools")
from gen_p9_p10_insts import CLAIMS  # noqa: E402

BL = "js/bootloader.js"
OUT = ".modes/INST_bootloader_v6.json"


def main():
    text = open(BL, encoding="utf-8").read()
    ops = []
    for old, new, label in CLAIMS:
        if text.count(old) != 1:
            print("FATAL: anchor for %s occurs %d times" % (label, text.count(old)))
            return 1
        ops.append({"id": "I%03d" % (len(ops) + 1), "order": len(ops) + 1, "op": "SUBSTITUTE",
                    "expected": old, "replacement": new, "expected_count": 1,
                    "proposal_ref": "P10", "plan_ref": "PLAN-6/bootloader-" + label, "post": []})
    checks = [
        {"kind": "occurs", "text": "'makeactorfacade', 'makebehaviour'", "count": 1},
        {"kind": "occurs", "text": "'WORLDMAPFACADE'", "count": 1},
        {"kind": "occurs", "text": "'APIFACADE'", "count": 1},
        {"kind": "occurs", "text": "'DBFACADE'", "count": 1},
        {"kind": "occurs", "text": "'DEBUGFACADE'", "count": 1},
        {"kind": "occurs", "text": "'EXECUTIONFACADE'", "count": 1},
        {"kind": "occurs", "text": "'RENDERFACADE'", "count": 1},
        {"kind": "occurs", "text": "'HYPERVISORFACADE'", "count": 1},
    ]
    group = {"file": BL, "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
             "create": False,
             "blueprint_operations": ["PLAN-6/bootloader-" + c[2] for c in CLAIMS],
             "structural": "none", "file_checks": checks, "operations": ops}
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %s (%d ops, %d blueprint ops)" % (OUT, len(ops), len(group["blueprint_operations"])))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
