#!/usr/bin/env python3
"""gen_bootloader_inst.py - P3/P8: the manifest's single cycle on the new ledger.

Deletes the four rows whose files no longer provide anything, and adds the three rows the two
splits create. Every expected string is sliced from disk.
"""
import hashlib
import json

PATH = "js/bootloader.js"
OUT = ".modes/INST_bootloader_v2.json"

BLOCKS_ROW = ("  { src: 'factory/blockcompilersblocks.js',\n"
              "    source: 'factory/blockcompiler.js',\n"
              "    provides: [\n"
              "      'buildtheoriesdebug_full', 'createblockcompilers'\n"
              "    ] },\n")

THEORY_ROW = ("  { src: 'factory/blockcompilerstheory.js',\n"
              "    source: 'factory/blockcompiler.js',\n"
              "    provides: [\n"
              "      'buildtheoriesdebug', 'removenodefromast', 'countnodes',\n"
              "      'runregionfixpoint', 'runnamefixpoint'\n"
              "    ] },\n")

CORRECTIONS_ROW = ("  { src: 'actors/renderactorcorrections.js',\n"
                   "    source: 'actors/renderactor.js',\n"
                   "    provides: [\n"
                   "      'LCCORRECTIONMAXITER', 'LCGETCANDIDATEELEMENTS',\n"
                   "      'LCCHECKSPACINGDOC', 'LCCORRECTSPACINGDOC',\n"
                   "      'LCCHECKOVERLAPDOC', 'LCCORRECTOVERLAPDOC',\n"
                   "      'LCCHECKSCROLLABILITYDOC', 'LCCORRECTSCROLLABILITYDOC',\n"
                   "      'LCCHECKCONTROLLEDOVERLAYDOC', 'LCCORRECTCONTROLLEDOVERLAYDOC',\n"
                   "      'LCCHECKOVERFLOWDOC', 'LCCORRECTOVERFLOWDOC'\n"
                   "    ] },\n")

DL = [
    ("I001", 39, 39, "factory/callwithstack.js"),
    ("I002", 140, 140, "context.js"),
    ("I003", 147, 149, "actors/renderactormetrics.js"),
    ("I004", 214, 214, "nodes/txtypes.js"),
]

ANCHOR_BLOCKCOMPILERS = ("  { src: 'factory/blockcompilers.js',\n"
                         "    source: 'factory/blockcompiler.js',\n"
                         "    provides: [\n"
                         "      'buildblockproperties', 'wrapblockresult'\n"
                         "    ] },\n")

ANCHOR_STYLE = ("  { src: 'actors/renderactorstyle.js',\n"
                "    source: 'actors/renderactor.js',\n"
                "    provides: ['sasplitwhitespace'] },\n")


def main():
    with open(PATH, encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]

    ops = []
    for oid, lo, hi, what in DL:
        expected = "".join(lines[lo - 1:hi])
        assert what in expected, (oid, expected[:80])
        ops.append({"id": oid, "order": len(ops) + 1, "op": "DELETE", "expected": expected,
                    "proposal_ref": "P3", "plan_ref": "PLAN-8/rows",
                    "post": [{"kind": "absent", "text": "{ src: '%s'" % what}]})

    for anchor, insert, oid, ref in ((ANCHOR_BLOCKCOMPILERS, BLOCKS_ROW + THEORY_ROW, "I005", "P2"),
                                     (ANCHOR_STYLE, CORRECTIONS_ROW, "I006", "P2")):
        assert anchor in text, anchor[:60]
        ops.append({"id": oid, "order": len(ops) + 1, "op": "INSERT_AFTER", "anchor": anchor,
                    "insert": insert, "proposal_ref": ref, "plan_ref": "PLAN-8/rows",
                    "post": []})

    group = {
        "file": PATH,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-8/rows"],
        "structural": "none",
        "file_checks": [
            {"kind": "absent", "text": "{ src: 'factory/callwithstack.js'"},
            {"kind": "absent", "text": "{ src: 'context.js'"},
            {"kind": "absent", "text": "{ src: 'actors/renderactormetrics.js'"},
            {"kind": "absent", "text": "{ src: 'nodes/txtypes.js'"},
            {"kind": "occurs", "text": "{ src: 'factory/blockcompilersblocks.js'", "count": 1},
            {"kind": "occurs", "text": "{ src: 'factory/blockcompilerstheory.js'", "count": 1},
            {"kind": "occurs", "text": "{ src: 'actors/renderactorcorrections.js'", "count": 1},
        ],
        "operations": ops,
    }
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %s (%d ops)" % (OUT, len(ops)))
    for oid, lo, hi, what in DL:
        print("  %s delete %d-%d %s" % (oid, lo, hi, what))


if __name__ == "__main__":
    main()
