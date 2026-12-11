#!/usr/bin/env python3
"""mk_tombstone_inst.py PATH [OUT] - close a 0-byte file cycle.

An empty file cannot carry a REPLACE (the executor refuses an empty `expected`), so the cycle
appends a single newline: the file stays a tombstone (no declarations, no comment) and the
executor has a real operation to verify.
"""
import hashlib
import json
import os
import sys


def main(argv):
    path = argv[1]
    out = argv[2] if len(argv) > 2 else ".modes/INST_" + os.path.basename(path).replace(".", "_") + ".json"
    with open(path, "rb") as fh:
        data = fh.read()
    if data.strip():
        print("REFUSED: %s is not empty (%d bytes); use the normal generator" % (path, len(data)))
        return 2
    group = {
        "file": path,
        "source_sha256": hashlib.sha256(data).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-verify/tombstone"],
        "structural": "none",
        "file_checks": [{"kind": "absent", "text": "function "}],
        "operations": [{
            "id": "I001",
            "order": 1,
            "op": "APPEND",
            "insert": "\n",
            "proposal_ref": "P3",
            "plan_ref": "PLAN-verify/tombstone",
            "post": [{"kind": "absent", "text": "function "}],
        }],
    }
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("tombstone INST: %s (%d bytes -> 1)" % (out, len(data)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
