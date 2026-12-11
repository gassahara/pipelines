#!/usr/bin/env python3
"""gen_p1_ranges.py - delete comment line-ranges exactly, as P1 requires.

usage: gen_p1_ranges.py FILE "1-12,121-122,168-168" OUT

Expected strings are sliced from the file, so nothing is transcribed. Each range is removed by
a DELETE operation; the final file_checks assert the first comment line of each range is gone.
"""
import hashlib
import json
import sys


def parse(text):
    out = []
    for part in text.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            lo, hi = part.split("-", 1)
            out.append((int(lo), int(hi)))
        else:
            n = int(part)
            out.append((n, n))
    return out


def main(argv):
    path, ranges_text, out = argv[1:4]
    ref = argv[4] if len(argv) > 4 else "P1"
    with open(path, "r", encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    ops = []
    checks = []
    for lo, hi in parse(ranges_text):
        expected = "".join(lines[lo - 1:hi])
        marker = expected.split("\n")[0].strip()
        if len(marker) < 6:
            marker = expected.strip().split("\n")[0]
        ops.append({
            "id": "I%03d" % (len(ops) + 1),
            "order": len(ops) + 1,
            "op": "DELETE",
            "expected": expected,
            "proposal_ref": ref,
            "plan_ref": "PLAN-G/" + path.split("/")[-1].replace(".js", ""),
            "post": [{"kind": "absent", "text": marker}],
        })
        checks.append({"kind": "absent", "text": marker})
    group = {
        "file": path,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-G/" + path.split("/")[-1].replace(".js", "")],
        "structural": "none",
        "file_checks": checks,
        "operations": ops,
    }
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %s (%d DELETE ops)" % (out, len(ops)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
