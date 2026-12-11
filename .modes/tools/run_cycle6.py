#!/usr/bin/env python3
"""run_cycle6.py - ledger v6: materialise P9 (move) and P10 (claims), three file cycles."""
import subprocess
import sys

S = "/home/user/.hermes/skills/software-development/modes-governance/scripts"
M = S + "/modes_state.py"
X = S + "/apply_instructions.py"

ORDER = ["js/actors/actorcore.js", "js/actors/mailactor.js", "js/bootloader.js"]
INST = {
    "js/actors/actorcore.js": ".modes/INST_actorcore_v6.json",
    "js/actors/mailactor.js": ".modes/INST_mailactor_v6.json",
    "js/bootloader.js": ".modes/INST_bootloader_v6.json",
}


def sh(args):
    p = subprocess.run([sys.executable] + args, capture_output=True, text=True)
    return p.returncode, (p.stdout + p.stderr).strip()


def must(args, label):
    rc, out = sh(args)
    if rc:
        print("FAIL %-24s %s" % (label, out.split("\n")[-1][:120]))
        sys.exit(1)
    return out


def main():
    must([M, "init", "--force", "--scope-id", "pipelines-cleanup-v6"], "init")
    must([M, "query-verify", "PASS", "--note", "P9/P10 materialisation"], "query-verify")
    must([M, "enter", "ANALYSIS", "--directive", "materialise P9 and P10"], "enter ANALYSIS")
    for f in ORDER:
        sh([M, "scope", "add", f, "--tier", "S0", "--reason", "in-scope: P9/P10 from REASONED 19"])
    must([M, "proposal", "add", "P9", "P10"], "proposal add")
    must([M, "artefact", "ANALYSIS", ".modes/ANALYSIS_pipelines-cleanup_amendment20.md"], "artefact ANALYSIS")
    must([M, "enter", "FORMALIZATION", "--directive", "formalise P9/P10"], "enter FORMALIZATION")
    must([M, "artefact", "FORMAL", ".modes/FORMAL_pipelines-cleanup_19.md"], "artefact FORMAL")
    must([M, "proposal", "set", "FORMALIZED", "P9", "P10"], "set FORMALIZED")
    must([M, "enter", "PROOF-GENERATION", "--directive", "discharge O1-O7"], "enter PROOF")
    must([M, "artefact", "PROOF", ".modes/PROOF_pipelines-cleanup_19.md"], "artefact PROOF")
    must([M, "enter", "REASONER", "--directive", "judge P9/P10"], "enter REASONER")
    must([M, "artefact", "REASONED", ".modes/REASONED_pipelines-cleanup_19.md"], "artefact REASONED")
    must([M, "proposal", "set", "PROVEN", "P9", "P10"], "set PROVEN")
    must([M, "freeze"], "freeze")
    must([M, "enter", "BLUEPRINTS", "--directive", "plan the three cycles"], "enter BLUEPRINTS")
    must([M, "scope", "order"] + ORDER, "scope order")
    must([M, "artefact", "PLAN", ".modes/PLAN_r6_p9_p10.md"], "artefact PLAN")

    for i, f in enumerate(ORDER, 1):
        inst = INST[f]
        sh([M, "artefact", "INST", inst, "--file", f])
        rc1, o1 = sh([M, "enter", "INSTRUCTIONS", "--file", f, "--directive", "continue"])
        rc2, o2 = sh([M, "enter", "EXECUTION", "--file", f, "--directive", "continue"])
        if rc1 or rc2:
            print("ENTER FAIL %-30s %s" % (f, (o1 + o2).split("\n")[-1][:120]))
            return 1
        rc3, o3 = sh([X, "--inst", inst])
        if "FILE CYCLE COMPLETE" not in o3:
            print("APPLY FAIL %-30s %s" % (f, o3.split("\n")[0][:180]))
            return 1
        print("%d/%d %-30s applied" % (i, len(ORDER), f))
    print(must([M, "status", "--line"], "status").split("\n")[0])
    return 0


if __name__ == "__main__":
    sys.exit(main())
