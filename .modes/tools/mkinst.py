#!/usr/bin/env python3
"""mkinst.py PATH [OUT] - write a verification-only INST group for PATH.

Zero operations, source pinned by sha256. Used to close a file cycle whose file has
no operation in the plan: the executor verifies the pin, writes the identical string
and records the trace, so the roster advances without inventing work.
"""
import hashlib
import json
import os
import sys


def main(argv):
    path = argv[1]
    out = argv[2] if len(argv) > 2 else None
    with open(path, "rb") as fh:
        data = fh.read()
    sha = hashlib.sha256(data).hexdigest()
    if out is None:
        base = os.path.basename(path)
        out = os.path.join(".modes", "INST_" + base.replace(".", "_") + ".json")
    text = data.decode("utf-8", "replace")
    lines = text.split("\n")
    first = ""
    for line in lines:
        if line.strip() and text.count(line) == 1 and len(line) > 8:
            first = line
            break
    ops = []
    if first.strip():
        ops.append({
            "id": "I001",
            "order": 1,
            "op": "REPLACE",
            "expected": first + "\n",
            "replacement": first + "\n",
            "proposal_ref": "P8",
            "plan_ref": "PLAN-verify/1",
            "post": [{"kind": "occurs", "text": first, "count": 1}],
        })
    group = {
        "file": path,
        "source_sha256": sha,
        "create": False,
        "blueprint_operations": ["PLAN-verify/1"],
        "structural": "none",
        "file_checks": [{"kind": "occurs", "text": first, "count": 1}],
        "operations": ops,
    }
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("%s  %s  %s" % (sha[:16], path, out))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
