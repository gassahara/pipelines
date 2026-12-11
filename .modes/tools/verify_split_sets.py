#!/usr/bin/env python3
"""verify_split_sets.py - O-B1 after the pass: parent + parts, no loss, no duplicate."""
import subprocess
import sys


def decls(path):
    out = subprocess.run([sys.executable, ".modes/tools/jscheck.py", "decls", path],
                         capture_output=True, text=True).stdout
    names = []
    for line in out.strip().split("\n"):
        parts = line.split()
        if len(parts) >= 3 and parts[-1].isdigit():
            names.append(parts[0])
    return names


def check(label, files, expected):
    names = []
    for f in files:
        d = decls(f)
        print("  %-45s %3d decls" % (f, len(d)))
        names += d
    dupes = sorted({n for n in names if names.count(n) > 1})
    print("  %s: total %d (expected %d) | duplicates: %s | match: %s"
          % (label, len(names), expected, dupes or "none", len(names) == expected and not dupes))
    return len(names) == expected and not dupes


ok = check("blockcompilers split",
           ["js/factory/blockcompilers.js",
            "js/factory/blockcompilersblocks.js",
            "js/factory/blockcompilerstheory.js"], 19)
ok &= check("style split",
            ["js/actors/renderactorstyle.js",
             "js/actors/renderactorcorrections.js"], 59)
print("O-B1:", "PASS" if ok else "FAIL")
sys.exit(0 if ok else 1)
