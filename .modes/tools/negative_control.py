#!/usr/bin/env python3
"""negative_control.py - prove bootsim can go red: remove the moved tool from a scratch copy of
the tree and require the simulation to report both the aborts and the missing claim.

Both directions are run: the copy must fail, the real tree must pass. A gate that cannot fail is
not a gate.
"""
import os
import shutil
import subprocess
import sys

REAL = os.path.abspath("js")
ROOT = "/home/user/.hermes/cache/scratch/negative_tree"
SCRATCH = os.path.join(ROOT, "js")


def run(root):
    env = dict(os.environ, BOOTSIM_ROOT=root)
    p = subprocess.run(["node", ".modes/tools/bootsim.js"], capture_output=True, text=True, env=env)
    return p.returncode, (p.stdout + p.stderr).strip()


def main():
    if os.path.isdir(SCRATCH):
        shutil.rmtree(SCRATCH)
    shutil.copytree(REAL, SCRATCH)

    target = os.path.join(SCRATCH, "actors", "actorcore.js")
    text = open(target, encoding="utf-8").read()
    marker = "function makebehaviour(ACTORNAME) {"
    if text.count(marker) != 1:
        print("FATAL: marker occurs %d times in the copy" % text.count(marker))
        return 1
    cut = text.index(marker)
    open(target, "w", encoding="utf-8").write(text[:cut])
    print("copy: makebehaviour removed from %s (%d -> %d bytes)" % (target, len(text), cut))

    rc_bad, out_bad = run(ROOT)
    print("--- NEGATIVE (copy without the tool) rc=%d" % rc_bad)
    for line in out_bad.split("\n")[:8]:
        print("   " + line)

    rc_good, out_good = run(os.path.dirname(REAL))
    print("--- POSITIVE (real tree) rc=%d" % rc_good)
    for line in out_good.split("\n")[:4]:
        print("   " + line)

    red_ok = rc_bad != 0 and "makebehaviour" in out_bad and "makeactorfacade" not in out_bad
    green_ok = rc_good == 0
    print("negative_control=%s positive_control=%s" % ("PASS" if red_ok else "FAIL",
                                                       "PASS" if green_ok else "FAIL"))
    shutil.rmtree(SCRATCH)
    return 0 if (red_ok and green_ok) else 1


if __name__ == "__main__":
    sys.exit(main())
