#!/usr/bin/env python3
"""run_resume.py - continue a pass that failed mid-way, skipping COMPLETE files."""
import subprocess
import sys

M = "/home/user/.hermes/skills/software-development/modes-governance/scripts/modes_state.py"
X = "/home/user/.hermes/skills/software-development/modes-governance/scripts/apply_instructions.py"

sys.path.insert(0, ".modes/tools")
from gen_plan_r2 import ROWS  # noqa: E402
from run_pass4 import HOST  # noqa: E402
from run_pass5 import REAL  # noqa: E402

ORDER = [r[0] for r in ROWS]


def sh(args):
    p = subprocess.run([sys.executable] + args, capture_output=True, text=True)
    return p.returncode, (p.stdout + p.stderr).strip()


def complete():
    import json
    s = json.load(open(".modes/state.json", encoding="utf-8"))
    return {f for f, r in s["files"].items() if r.get("status") == "COMPLETE"}


def main():
    done = complete()
    for i, f in enumerate(ORDER, 1):
        if f in done:
            continue
        if f in REAL:
            inst, label = REAL[f], "REAL"
            rc, _ = sh([".modes/tools/gen_corrections_v5.py"])
        else:
            ref = HOST.get(f, "P1")
            name = f.replace("js/", "").replace("/", "_").replace(".js", "")
            inst = ".modes/INST_%s_r5.json" % name
            rc, _ = sh([".modes/tools/mkverify_p1.py", f, inst, ref])
            label = ref
        if rc:
            print("GEN FAIL %s" % f)
            return 1
        sh([M, "artefact", "INST", inst, "--file", f])
        rc1, o1 = sh([M, "enter", "INSTRUCTIONS", "--file", f, "--directive", "continue the pass"])
        rc2, o2 = sh([M, "enter", "EXECUTION", "--file", f, "--directive", "continue the pass"])
        if rc1 or rc2:
            print("ENTER FAIL %-42s %s" % (f, (o1 + o2).split("\n")[-1][:100]))
            return 1
        rc3, o3 = sh([X, "--inst", inst])
        if "FILE CYCLE COMPLETE" not in o3:
            print("APPLY FAIL %-42s %s" % (f, o3.split("\n")[0][:160]))
            return 1
        print("%2d/%d %-42s %s" % (i, len(ORDER), f, label))
    p = subprocess.run([sys.executable, M, "status", "--line"], capture_output=True, text=True)
    print((p.stdout + p.stderr).strip().split("\n")[0])
    return 0


if __name__ == "__main__":
    sys.exit(main())
