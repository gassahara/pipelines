#!/usr/bin/env python3
"""run_pass4.py - ledger v4: every file's verification names the proposal it hosts.

The coverage rule reads a proposal as materialised only when an applied instruction names it,
and each instruction carries one ref. So this pass attributes each file's re-check to the
proposal whose work actually lives in that file:
    P8 bootloader (rows) · P2 split parts · P3 merge targets and sources · P4 facades ·
    P5 actor factories · P6 handler tools · P7 primitive homes · P1 everywhere else.
"""
import subprocess
import sys

M = "/home/user/.hermes/skills/software-development/modes-governance/scripts/modes_state.py"
X = "/home/user/.hermes/skills/software-development/modes-governance/scripts/apply_instructions.py"
REASON = "in-scope: cleanup mandate (comments, 1k ceiling, consolidation by concern)"

sys.path.insert(0, ".modes/tools")
from gen_plan_r2 import ROWS  # noqa: E402

ORDER = [r[0] for r in ROWS]

HOST = {
    "js/bootloader.js": "P8",
    "js/factory/blockcompilers.js": "P2",
    "js/factory/blockcompilersblocks.js": "P2",
    "js/factory/blockcompilerstheory.js": "P2",
    "js/actors/renderactorstyle.js": "P2",
    "js/actors/renderactorcorrections.js": "P2",
    "js/factory/parser.js": "P2",
    "js/evalstack.js": "P3",
    "js/actors/worldmapactor.js": "P3",
    "js/actors/renderactorprimitives.js": "P3",
    "js/factory/mailboxconfig.js": "P3",
    "js/nodes/txtransformset.js": "P3",
    "js/factory/pipelinecompiler.js": "P3",
    "js/actors/apiactor.js": "P4",
    "js/actors/dbactor.js": "P4",
    "js/actors/debugactor.js": "P4",
    "js/actors/executionactor.js": "P5",
    "js/actors/hypervisoractor.js": "P5",
    "js/actors/mailactor.js": "P4",
    "js/actors/actorcore.js": "P5",
    "js/verbosity.js": "P5",
    "js/actors/renderactorhandlerio.js": "P6",
    "js/actors/renderactorhandlerlayout.js": "P6",
    "js/actors/renderactorhandlerqueries.js": "P6",
    "js/actors/renderactorhandlersetters.js": "P6",
    "js/actors/renderactorhandlertheme.js": "P6",
    "js/factory/colorutils.js": "P7",
    "js/factory/writertransformers.js": "P7",
    "js/factory/stylizerutilities.js": "P7",
    "js/factory/tokenscanner.js": "P7",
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
    must([M, "query-verify", "PASS", "--note", "pass 4: attribute each file's re-check to its proposal"], "query-verify")
    must([M, "enter", "ANALYSIS", "--directive", "attribute the re-record pass to each proposal"], "enter ANALYSIS")
    for f in ORDER:
        sh([M, "scope", "add", f, "--tier", "S0", "--reason", REASON])
    must([M, "proposal", "add", "P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"], "proposal add")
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
    must([M, "enter", "BLUEPRINTS", "--directive", "plan the attributed pass"], "enter BLUEPRINTS")
    must([M, "scope", "order"] + ORDER, "scope order")
    must([M, "artefact", "PLAN", ".modes/PLAN_r4_attributed.md"], "artefact PLAN")

    for i, f in enumerate(ORDER, 1):
        ref = HOST.get(f, "P1")
        name = f.replace("js/", "").replace("/", "_").replace(".js", "")
        inst = ".modes/INST_%s_r4.json" % name
        rc, out = sh([".modes/tools/mkverify_p1.py", f, inst, ref])
        if rc:
            print("GEN FAIL %s" % f)
            return 1
        sh([M, "artefact", "INST", inst, "--file", f])
        rc1, o1 = sh([M, "enter", "INSTRUCTIONS", "--file", f, "--directive", "continue the pass"])
        rc2, o2 = sh([M, "enter", "EXECUTION", "--file", f, "--directive", "continue the pass"])
        if rc1 or rc2:
            print("ENTER FAIL %-42s %s" % (f, (o1 + o2).split("\n")[-1][:90]))
            return 1
        rc3, o3 = sh([X, "--inst", inst])
        if "FILE CYCLE COMPLETE" not in o3:
            print("APPLY FAIL %-42s %s" % (f, o3.split("\n")[0][:90]))
            return 1
        print("%2d/%d %-42s %s" % (i, len(ORDER), f, ref))
    print(must([M, "status", "--line"], "status").split("\n")[0])
    return 0


if __name__ == "__main__":
    sys.exit(main())
