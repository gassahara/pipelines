#!/usr/bin/env python3
"""gen_merge_inst.py - build the instruction groups for one merge (P3).

usage: gen_merge_inst.py SOURCE TARGET OUTFILE_SRC OUTFILE_TGT

SOURCE   file whose declarations move (its content is appended to TARGET and emptied)
TARGET   file that receives the declarations (APPEND at end of file)
writes two INST groups with pinned sha256 and a postcondition that the moved text arrived.
"""
import hashlib
import json
import sys


def sha(path):
    with open(path, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def load(path):
    with open(path, "r", encoding="utf-8") as fh:
        return fh.read()


def main(argv):
    src, tgt, out_src, out_tgt = argv[1:5]
    src_text = load(src)
    moved = src_text.rstrip("\n")
    tgt_sha = sha(tgt)
    src_sha = sha(src)

    tgt_group = {
        "file": tgt,
        "source_sha256": tgt_sha,
        "create": False,
        "blueprint_operations": ["PLAN-B/append"],
        "structural": "none",
        "file_checks": [{"kind": "occurs", "text": moved.split("\n")[0], "count": 1}],
        "operations": [{
            "id": "I001",
            "order": 1,
            "op": "APPEND",
            "insert": "\n\n" + moved + "\n",
            "proposal_ref": "P3",
            "plan_ref": "PLAN-B/append",
            "post": [{"kind": "occurs", "text": moved.split("\n")[0], "count": 1}],
        }],
    }

    src_group = {
        "file": src,
        "source_sha256": src_sha,
        "create": False,
        "blueprint_operations": ["PLAN-B/empty"],
        "structural": "none",
        "file_checks": [{"kind": "absent", "text": moved.split("\n")[0]}],
        "operations": [{
            "id": "I001",
            "order": 1,
            "op": "REPLACE",
            "expected": src_text,
            "replacement": "",
            "proposal_ref": "P3",
            "plan_ref": "PLAN-B/empty",
            "post": [{"kind": "absent", "text": moved.split("\n")[0]}],
        }],
    }

    for path, group in ((out_tgt, tgt_group), (out_src, src_group)):
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(group, fh, indent=2)
            fh.write("\n")
        print("wrote %s for %s" % (path, group["file"]))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
