#!/usr/bin/env python3
"""gen_p9_p10_insts.py - materialise P9 (move) and P10 (claims). Expected text is sliced from disk."""
import hashlib
import json

AC = "js/actors/actorcore.js"
MA = "js/actors/mailactor.js"
BL = "js/bootloader.js"

MOVE = """function makebehaviour(ACTORNAME) {
  return function (ENV, MESSAGE) {
    var OUT = INVOKEHANDLER(ACTORNAME, ENV, MESSAGE);
    if (OUT.matched !== true) return ENV;
    return OUT.result;
  };
}
"""

CLAIMS = [
    ("'CCCNOTIFY'\n  ] },", "'CCCNOTIFY',\n    'makeactorfacade', 'makebehaviour'\n  ] },", "actorcore"),
    ("'GETACTIONRESULT'\n  ], owner: 'WORLDMAPACTOR'", "'GETACTIONRESULT', 'WORLDMAPFACADE'\n  ], owner: 'WORLDMAPACTOR'", "worldmap"),
    ("'APIACTORNAMES'\n  ], owner: 'APIACTOR'", "'APIACTORNAMES', 'APIFACADE'\n  ], owner: 'APIACTOR'", "api"),
    ("'DBLISTPREFIX'\n  ], exemptFromL1L2: true },", "'DBLISTPREFIX', 'DBFACADE'\n  ], exemptFromL1L2: true },", "db"),
    ("'GETACTIONRESULT'\n  ], owner: 'DEBUGACTOR'", "'GETACTIONRESULT', 'DEBUGFACADE'\n  ], owner: 'DEBUGACTOR'", "debug"),
    ("'GETACTIONRESULT'\n  ], owner: 'EXECUTIONACTOR'", "'GETACTIONRESULT', 'EXECUTIONFACADE'\n  ], owner: 'EXECUTIONACTOR'", "execution"),
    ("'RENDERACTORNAMES'\n  ], owner: 'RENDERACTOR'", "'RENDERACTORNAMES', 'RENDERFACADE'\n  ], owner: 'RENDERACTOR'", "render"),
    ("'GETACTIONRESULT'\n  ], owner: 'HYPERVISORACTOR'", "'GETACTIONRESULT', 'HYPERVISORFACADE'\n  ], owner: 'HYPERVISORACTOR'", "hypervisor"),
]


def emit(path, out, ops, checks, key):
    text = open(path, encoding="utf-8").read()
    group = {"file": path, "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
             "create": False, "blueprint_operations": [key], "structural": "none",
             "file_checks": checks, "operations": ops}
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %-40s %d ops" % (out, len(ops)))


def main():
    emit(AC, ".modes/INST_actorcore_v6.json",
         [{"id": "I001", "order": 1, "op": "APPEND", "insert": MOVE,
           "proposal_ref": "P9", "plan_ref": "PLAN-6/actorcore",
           "post": [{"kind": "occurs", "text": "function makebehaviour(ACTORNAME) {", "count": 1}]}],
         [{"kind": "occurs", "text": "function makeactorfacade(ACTORNAME, HANDLEINSTANCEFN) {", "count": 1},
          {"kind": "occurs", "text": "function makebehaviour(ACTORNAME) {", "count": 1}],
         "PLAN-6/actorcore")

    text = open(MA, encoding="utf-8").read()
    lo = text.index("function makebehaviour(ACTORNAME) {")
    block = text[lo:]
    if block.strip() != MOVE.strip():
        print("FATAL: mailactor block differs from the intended move")
        return 1
    emit(MA, ".modes/INST_mailactor_v6.json",
         [{"id": "I001", "order": 1, "op": "SUBSTITUTE", "expected": block, "replacement": "",
           "expected_count": 1, "proposal_ref": "P9", "plan_ref": "PLAN-6/mailactor",
           "post": [{"kind": "absent", "text": "function makebehaviour(ACTORNAME) {"}]}],
         [{"kind": "absent", "text": "function makebehaviour(ACTORNAME) {"},
          {"kind": "occurs", "text": "function MAILCONSUMERSCHEDULE() {", "count": 1}],
         "PLAN-6/mailactor")

    text = open(BL, encoding="utf-8").read()
    ops = []
    for old, new, label in CLAIMS:
        if text.count(old) != 1:
            print("FATAL: anchor for %s occurs %d times" % (label, text.count(old)))
            return 1
        ops.append({"id": "I%03d" % (len(ops) + 1), "order": len(ops) + 1, "op": "SUBSTITUTE",
                    "expected": old, "replacement": new, "expected_count": 1,
                    "proposal_ref": "P10", "plan_ref": "PLAN-6/bootloader-" + label, "post": []})
    checks = [{"kind": "occurs", "text": "'makeactorfacade', 'makebehaviour'", "count": 1},
              {"kind": "occurs", "text": "'WORLDMAPFACADE'", "count": 1},
              {"kind": "occurs", "text": "'APIFACADE'", "count": 1},
              {"kind": "occurs", "text": "'DBFACADE'", "count": 1},
              {"kind": "occurs", "text": "'DEBUGFACADE'", "count": 1},
              {"kind": "occurs", "text": "'EXECUTIONFACADE'", "count": 1},
              {"kind": "occurs", "text": "'RENDERFACADE'", "count": 1},
              {"kind": "occurs", "text": "'HYPERVISORFACADE'", "count": 1}]
    emit(BL, ".modes/INST_bootloader_v6.json", ops, checks, "PLAN-6/bootloader")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
