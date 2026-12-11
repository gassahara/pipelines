#!/usr/bin/env python3
"""check_spans.py - confirm the line boundaries of the five correctors before rewriting them."""
import subprocess
import sys

path = "js/actors/renderactorcorrections.js"
out = subprocess.run([sys.executable, ".modes/tools/jscheck.py", "decls", path],
                     capture_output=True, text=True).stdout
starts = {}
for line in out.strip().split("\n"):
    p = line.split()
    if len(p) >= 3 and p[-1].isdigit() and p[0].startswith("LCCORRECT"):
        starts[p[0]] = int(p[-1])
print("starts:", starts)
lines = open(path, encoding="utf-8").read().split("\n")
for name, lo in starts.items():
    print("%-32s starts %3d: %r" % (name, lo, lines[lo - 1][:70]))
    for i in range(lo, min(lo + 40, len(lines))):
        if lines[i - 1].rstrip() == "}":
            print("%-32s ends   %3d: %r" % (name, i, lines[i - 1]))
            break
