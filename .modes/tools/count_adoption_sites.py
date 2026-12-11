#!/usr/bin/env python3
"""count_adoption_sites.py - exact occurrence counts for the P6 adoptions."""
FILES = [
    "js/actors/renderactorhandlerio.js",
    "js/actors/renderactorhandlerlayout.js",
    "js/actors/renderactorhandlerqueries.js",
    "js/actors/renderactorhandlertheme.js",
]

SC = "  var SC = (typeof stylizercore !== 'undefined') ? stylizercore : null;\n"
GUARD_EL = "  var EL = document.getElementById(ARGS.ID);\n"
GUARD_ROOT = "  var ROOT = document.getElementById(ARGS.ID);\n"

for f in FILES:
    text = open(f, encoding="utf-8").read()
    print("%-45s SC=%d  EL=%d  ROOT=%d" % (f, text.count(SC), text.count(GUARD_EL), text.count(GUARD_ROOT)))
