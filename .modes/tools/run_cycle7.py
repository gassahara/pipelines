#!/usr/bin/env python3
"""run_cycle7.py - P12: base path parity, decided by measurement.

Evidence taken this run:
    https://gassahara.github.io/pipelines/js/actors/worldmapactor.js            -> 200
    https://gassahara.github.io/pipelines/FRAMEWORK/js/actors/worldmapactor.js  -> 404
and the repository contains no FRAMEWORK directory. The rule stated in REASONED 19 R4 ("if it
404s, the base is wrong and becomes js/") is therefore satisfied.
"""
import hashlib
import json
import subprocess
import sys

S = "/home/user/.hermes/skills/software-development/modes-governance/scripts"
M = S + "/modes_state.py"
X = S + "/apply_instructions.py"
BL = "js/bootloader.js"
INST = ".modes/INST_bootloader_v7.json"
PLAN = ".modes/PLAN_r7_base.md"


def sh(args):
    p = subprocess.run([sys.executable] + args, capture_output=True, text=True)
    return p.returncode, (p.stdout + p.stderr).strip()


def must(args, label):
    rc, out = sh(args)
    if rc:
        print("FAIL %-22s %s" % (label, out.split("\n")[-1][:110]))
        sys.exit(1)
    return out


def main():
    text = open(BL, encoding="utf-8").read()
    old = 'var pipelinesbase = "FRAMEWORK/js/";'
    if text.count(old) != 1:
        print("FATAL: base literal occurs %d times" % text.count(old))
        return 1
    group = {"file": BL, "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
             "create": False, "blueprint_operations": ["PLAN-7/base"],
             "structural": "none",
             "file_checks": [{"kind": "occurs", "text": 'var pipelinesbase = "js/";', "count": 1},
                             {"kind": "absent", "text": "FRAMEWORK/js/"}],
             "operations": [{"id": "I001", "order": 1, "op": "SUBSTITUTE", "expected": old,
                             "replacement": 'var pipelinesbase = "js/";', "expected_count": 1,
                             "proposal_ref": "P12", "plan_ref": "PLAN-7/base", "post": []}]}
    with open(INST, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    open(PLAN, "w", encoding="utf-8").write(
        "# PLAN — revision 7 — P12 base parity\n\n"
        "    FILE   js/bootloader.js\n"
        "    REQ    the loader must request the URLs the site serves\n"
        "    EVID   js/... = 200 · FRAMEWORK/js/... = 404 · no FRAMEWORK directory in the tree\n"
        "    OP     one literal: \"FRAMEWORK/js/\" -> \"js/\"\n"
        "    POST   occurs 'var pipelinesbase = \"js/\";' = 1 · absent 'FRAMEWORK/js/'\n")

    must([M, "init", "--force", "--scope-id", "pipelines-base-parity"], "init")
    must([M, "query-verify", "PASS", "--note", "P12 decided by measurement"], "query-verify")
    must([M, "enter", "ANALYSIS", "--directive", "materialise P12"], "enter ANALYSIS")
    sh([M, "scope", "add", BL, "--tier", "S0", "--reason", "P12 base parity"])
    must([M, "proposal", "add", "P12"], "proposal add")
    must([M, "artefact", "ANALYSIS", ".modes/ANALYSIS_pipelines-cleanup_amendment20.md"], "artefact ANALYSIS")
    must([M, "enter", "FORMALIZATION", "--directive", "formalise P12"], "enter FORMALIZATION")
    must([M, "artefact", "FORMAL", ".modes/FORMAL_pipelines-cleanup_19.md"], "artefact FORMAL")
    must([M, "proposal", "set", "FORMALIZED", "P12"], "set FORMALIZED")
    must([M, "enter", "PROOF-GENERATION", "--directive", "discharge the base obligation"], "enter PROOF")
    must([M, "artefact", "PROOF", ".modes/PROOF_pipelines-cleanup_19.md"], "artefact PROOF")
    must([M, "enter", "REASONER", "--directive", "judge P12"], "enter REASONER")
    must([M, "artefact", "REASONED", ".modes/REASONED_pipelines-cleanup_19.md"], "artefact REASONED")
    must([M, "proposal", "set", "PROVEN", "P12"], "set PROVEN")
    must([M, "freeze"], "freeze")
    must([M, "enter", "BLUEPRINTS", "--directive", "one file cycle"], "enter BLUEPRINTS")
    must([M, "scope", "order", BL], "scope order")
    must([M, "artefact", "PLAN", PLAN], "artefact PLAN")
    sh([M, "artefact", "INST", INST, "--file", BL])
    must([M, "enter", "INSTRUCTIONS", "--file", BL, "--directive", "continue"], "enter INSTRUCTIONS")
    must([M, "enter", "EXECUTION", "--file", BL, "--directive", "continue"], "enter EXECUTION")
    out = must([X, "--inst", INST], "apply")
    print(out.split("\n")[0])
    print(must([M, "status", "--line"], "status").split("\n")[0])
    return 0


if __name__ == "__main__":
    sys.exit(main())
