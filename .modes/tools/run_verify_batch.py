#!/usr/bin/env python3
"""run_verify_batch.py - close verification-only file cycles in roster order.

usage: run_verify_batch.py FILE [FILE ...]

Each file gets a zero-operation instruction group (mkinst.py), is registered, entered in
INSTRUCTIONS then EXECUTION, and applied. The cycle proves the file is unchanged (sha before =
after) and that it parses. One line per file; a non-zero exit stops the batch.
"""
import subprocess
import sys

M = "/home/user/.hermes/skills/software-development/modes-governance/scripts/modes_state.py"
X = "/home/user/.hermes/skills/software-development/modes-governance/scripts/apply_instructions.py"


def sh(args):
    p = subprocess.run([sys.executable] + args, capture_output=True, text=True)
    return p.returncode, (p.stdout + p.stderr).strip()


def main(files):
    for f in files:
        name = f.replace("js/", "").replace("/", "_").replace(".js", "")
        inst = ".modes/INST_%s_v2.json" % name
        rc, out = sh([".modes/tools/mkinst.py", f, inst])
        if rc:
            print("GEN FAIL %-45s %s" % (f, out.split("\n")[-1][:80]))
            return 1
        sh([M, "artefact", "INST", inst, "--file", f])
        rc1, out1 = sh([M, "enter", "INSTRUCTIONS", "--file", f, "--directive", "continue the pass"])
        if rc1:
            print("ENTER-INST FAIL %-38s %s" % (f, out1.split("\n")[-1][:80]))
            return 1
        rc2, out2 = sh([M, "enter", "EXECUTION", "--file", f, "--directive", "continue the pass"])
        if rc2:
            print("ENTER-EXEC FAIL %-38s %s" % (f, out2.split("\n")[-1][:80]))
            return 1
        rc3, out3 = sh([X, "--inst", inst])
        ok = "FILE CYCLE COMPLETE" in out3
        syn = subprocess.run(["node", "--check", f], capture_output=True).returncode
        print("%-3s %-45s %s" % ("OK" if ok and syn == 0 else "BAD", f,
                                 out3.split("\n")[0][:70] + " | node=%d" % syn))
        if not ok or syn:
            print(out3[:400])
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
