#!/usr/bin/env python3
"""check_bands.py - verify O-B1/O-B2 against the tree before any execution."""
import subprocess
import sys


def decls(path):
    out = subprocess.run([sys.executable, ".modes/tools/jscheck.py", "decls", path],
                         capture_output=True, text=True).stdout
    rows = []
    for line in out.strip().split("\n"):
        parts = line.split()
        if len(parts) >= 3 and parts[-1].isdigit():
            rows.append((parts[0], int(parts[-1])))
    return rows


def band(rows, lo, hi):
    return [(n, l) for n, l in rows if lo <= l <= hi]


def report(label, rows, spans):
    print(label, "total decls:", len(rows))
    seen = {}
    total = 0
    for name, (lo, hi) in spans.items():
        part = band(rows, lo, hi)
        names = [n for n, _ in part]
        print("  %-14s %2d  %s" % (name, len(part), (names[0] + " ... " + names[-1]) if names else "-"))
        for n in names:
            seen[n] = seen.get(n, 0) + 1
        total += len(part)
    dupes = sorted(n for n, c in seen.items() if c > 1)
    missing = sorted(set(n for n, _ in rows) - set(seen))
    print("  partition total:", total, "| preserved:", total == len(rows),
          "| dupes:", dupes or "none", "| missing:", missing or "none")


bc = decls("js/factory/blockcompilers.js")
report("blockcompilers", bc, {"A 1-480": (1, 480), "B 481-801": (481, 801), "C 802-1428": (802, 1428)})

st = decls("js/actors/renderactorstyle.js")
report("renderactorstyle", st, {"keeps 1-828": (1, 828), "corrections 829-1020": (829, 1020)})
