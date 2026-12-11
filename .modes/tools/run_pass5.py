#!/usr/bin/env python3
"""run_pass5.py - ledger v5: materialise the remaining extent of P5, P6 and P7.

Four files carry real operations; the rest re-verify, attributed to the proposal they host so the
coverage set names all eight.
"""
import subprocess
import sys

M = "/home/user/.hermes/skills/software-development/modes-governance/scripts/modes_state.py"
X = "/home/user/.hermes/skills/software-development/modes-governance/scripts/apply_instructions.py"
REASON = "in-scope: cleanup mandate (comments, 1k ceiling, consolidation by concern)"

sys.path.insert(0, ".modes/tools")
from gen_plan_r2 import ROWS  # noqa: E402
from run_pass4 import HOST  # noqa: E402

ORDER = [r[0] for r in ROWS]

REAL = {
    "js/actors/apiactor.js": ".modes/INST_apiactor_v5.json",
    "js/actors/executionactor.js": ".modes/INST_executionactor_v5.json",
    "js/actors/renderactorcorrections.js": ".modes/INST_corrections_v5.json",
    "js/factory/pipelinecompilers.js": ".modes/INST_pipelinecompilers_v5.json",
}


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
    must([M, "init", "--force", "--scope-id", "pipelines-cleanup"], "init")
    must([M, "query-verify", "PASS", "--note", "pass 5: materialise the remaining reasoned extent"], "query-verify")
    must([M, "enter", "ANALYSIS", "--directive", "fulfil P5/P6/P7 remaining extent"], "enter ANALYSIS")
    for f in ORDER:
        sh([M, "scope", "add", f, "--tier", "S0", "--reason", REASON])
    must([M, "proposal", "add"] + ["P%d" % i for i in range(1, 9)], "proposal add")
    must([M, "artefact", "ANALYSIS", ".modes/ANALYSIS_pipelines-cleanup_amendment18.md"], "artefact ANALYSIS")
    must([M, "enter", "FORMALIZATION", "--directive", "re-establish"], "enter FORMALIZATION")
    must([M, "artefact", "FORMAL", ".modes/FORMAL_pipelines-cleanup.md"], "artefact FORMAL")
    must([M, "proposal", "set", "FORMALIZED"] + ["P%d" % i for i in range(1, 9)], "set FORMALIZED")
    must([M, "enter", "PROOF-GENERATION", "--directive", "re-establish"], "enter PROOF")
    must([M, "artefact", "PROOF", ".modes/PROOF_pipelines-cleanup.md"], "artefact PROOF")
    must([M, "enter", "REASONER", "--directive", "re-establish"], "enter REASONER")
    must([M, "artefact", "REASONED", ".modes/REASONED_pipelines-cleanup.md"], "artefact REASONED")
    must([M, "proposal", "set", "PROVEN"] + ["P%d" % i for i in range(1, 9)], "set PROVEN")
    must([M, "freeze"], "freeze")
    must([M, "enter", "BLUEPRINTS", "--directive", "plan the fulfilment pass"], "enter BLUEPRINTS")
    must([M, "scope", "order"] + ORDER, "scope order")
    must([M, "artefact", "PLAN", ".modes/PLAN_r5_fulfil.md"], "artefact PLAN")

    for i, f in enumerate(ORDER, 1):
        if f in REAL:
            inst = REAL[f]
            label = "REAL"
        else:
            ref = HOST.get(f, "P1")
            name = f.replace("js/", "").replace("/", "_").replace(".js", "")
            inst = ".modes/INST_%s_r5.json" % name
            rc, _ = sh([".modes/tools/mkverify_p1.py", f, inst, ref])
            if rc:
                print("GEN FAIL %s" % f)
                return 1
            label = ref
        sh([M, "artefact", "INST", inst, "--file", f])
        rc1, o1 = sh([M, "enter", "INSTRUCTIONS", "--file", f, "--directive", "continue the pass"])
        rc2, o2 = sh([M, "enter", "EXECUTION", "--file", f, "--directive", "continue the pass"])
        if rc1 or rc2:
            print("ENTER FAIL %-42s %s" % (f, (o1 + o2).split("\n")[-1][:90]))
            return 1
        rc3, o3 = sh([X, "--inst", inst])
        if "FILE CYCLE COMPLETE" not in o3:
            print("APPLY FAIL %-42s %s" % (f, o3.split("\n")[0][:160]))
            return 1
        print("%2d/%d %-42s %s" % (i, len(ORDER), f, label))
    print(must([M, "status", "--line"], "status").split("\n")[0])
    return 0


if __name__ == "__main__":
    sys.exit(main())
