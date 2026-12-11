#!/usr/bin/env python3
"""mkverify_p1.py PATH OUT [REF] - verification-only group attributed to one proposal.

The tree is already clean; this group re-states on one file that it is unchanged and comment-free.
A file holding only newlines gets a SUBSTITUTE identity, an empty file an APPEND.
"""
import hashlib
import json
import sys


def main(argv):
    path, out = argv[1], argv[2]
    ref = argv[3] if len(argv) > 3 else "P1"
    plan = "PLAN-r4/" + ref
    with open(path, "rb") as fh:
        data = fh.read()
    text = data.decode("utf-8", "replace")
    ops = []
    checks = []
    if text == "":
        ops.append({"id": "I001", "order": 1, "op": "APPEND", "insert": "\n",
                    "proposal_ref": ref, "plan_ref": plan, "post": []})
        checks.append({"kind": "absent", "text": "function "})
    elif text.strip() == "":
        ops.append({"id": "I001", "order": 1, "op": "SUBSTITUTE", "expected": "\n",
                    "replacement": "\n", "expected_count": max(1, text.count("\n")),
                    "proposal_ref": ref, "plan_ref": plan, "post": []})
        checks.append({"kind": "absent", "text": "function "})
    else:
        anchor = ""
        for line in text.split("\n"):
            if line.strip() and text.count(line) == 1 and len(line.strip()) > 8:
                anchor = line
                break
        if not anchor:
            print("NO ANCHOR %s" % path)
            return 1
        ops.append({"id": "I001", "order": 1, "op": "REPLACE", "expected": anchor + "\n",
                    "replacement": anchor + "\n", "proposal_ref": ref, "plan_ref": plan,
                    "post": [{"kind": "occurs", "text": anchor, "count": 1}]})
        checks.append({"kind": "occurs", "text": anchor, "count": 1})
        checks.append({"kind": "absent", "text": "  // "})
    group = {
        "file": path,
        "source_sha256": hashlib.sha256(data).hexdigest(),
        "create": False,
        "blueprint_operations": [plan],
        "structural": "none",
        "file_checks": checks,
        "operations": ops,
    }
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
