#!/usr/bin/env python3
"""gen_bc_split_insts.py - P2a: split blockcompilers.js into three files by concern.

keeps  1-480   properties/payload/response plumbing + the http and loader compilers
new    802-1428 the compilers registry (buildtheoriesdebug_full, createblockcompilers)
new    481-801  theories debug and the region/name fixpoints
"""
import hashlib
import json

SRC = "js/factory/blockcompilers.js"


def main():
    with open(SRC, encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    blk = lambda lo, hi: "".join(lines[lo - 1:hi])
    tail = blk(481, 1428)
    blocks = blk(802, 1428)
    theory = blk(481, 801)
    assert blocks and theory and blocks in tail

    parent = {
        "file": SRC,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-2a/blockcompilers"],
        "structural": "none",
        "file_checks": [{"kind": "absent", "text": "function createblockcompilers("},
                        {"kind": "occurs", "text": "function compileloaderblock(", "count": 1}],
        "operations": [{
            "id": "I001", "order": 1, "op": "DELETE", "expected": tail,
            "proposal_ref": "P2", "plan_ref": "PLAN-2a/blockcompilers",
            "post": [{"kind": "absent", "text": "function createblockcompilers("},
                     {"kind": "absent", "text": "function runnamefixpoint("}],
        }],
    }
    new_blocks = {
        "file": "js/factory/blockcompilersblocks.js",
        "create": True,
        "blueprint_operations": ["PLAN-2a/blocks"],
        "structural": "none",
        "file_checks": [{"kind": "occurs", "text": "function createblockcompilers(", "count": 1}],
        "operations": [{
            "id": "I001", "order": 1, "op": "APPEND", "insert": blocks,
            "proposal_ref": "P2", "plan_ref": "PLAN-2a/blocks",
            "post": [{"kind": "occurs", "text": "function buildtheoriesdebug_full(", "count": 1}],
        }],
    }
    new_theory = {
        "file": "js/factory/blockcompilerstheory.js",
        "create": True,
        "blueprint_operations": ["PLAN-2a/theory"],
        "structural": "none",
        "file_checks": [{"kind": "occurs", "text": "function runnamefixpoint(", "count": 1}],
        "operations": [{
            "id": "I001", "order": 1, "op": "APPEND", "insert": theory,
            "proposal_ref": "P2", "plan_ref": "PLAN-2a/theory",
            "post": [{"kind": "occurs", "text": "function buildtheoriesdebug(", "count": 1}],
        }],
    }
    for path, group in ((".modes/INST_bc_parent.json", parent),
                        (".modes/INST_bc_blocks.json", new_blocks),
                        (".modes/INST_bc_theory.json", new_theory)):
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(group, fh, indent=2)
            fh.write("\n")
        print("wrote", path)
    print("parent keeps %d lines | blocks %d | theory %d"
          % (480, blocks.count("\n"), theory.count("\n")))


if __name__ == "__main__":
    main()
