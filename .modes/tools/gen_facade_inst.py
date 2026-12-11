#!/usr/bin/env python3
"""gen_facade_inst.py - rewrite one actor's SUBMIT/EXPECT/GETACTIONRESULT trio over
makeactorfacade, keeping every name, parameter list and arity (P4).

usage: gen_facade_inst.py FILE START END FACADEVAR ACTORNAME HANDLEFN OUT
"""
import hashlib
import json
import sys


def main(argv):
    path, start, end, facade, actor, handlefn, out = argv[1:8]
    start, end = int(start), int(end)
    with open(path, "r", encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    expected = "".join(lines[start - 1:end])
    replacement = (
        "var {f} = makeactorfacade('{a}', {h});\n"
        "\n"
        "function SUBMIT(ACTION) {{ return {f}.SUBMIT(ACTION); }}\n"
        "function EXPECT(ID, INTERVAL, TIMEOUT) {{ return {f}.EXPECT(ID, INTERVAL, TIMEOUT); }}\n"
        "function GETACTIONRESULT(ID) {{ return {f}.GETACTIONRESULT(ID); }}\n"
    ).format(f=facade, a=actor, h=handlefn)
    group = {
        "file": path,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-N/" + path.split("/")[-1].replace(".js", "")],
        "structural": "none",
        "file_checks": [
            {"kind": "occurs", "text": "var %s = makeactorfacade('%s'" % (facade, actor), "count": 1},
            {"kind": "occurs", "text": "function SUBMIT(ACTION) { return %s.SUBMIT(ACTION); }" % facade, "count": 1},
        ],
        "operations": [{
            "id": "I001",
            "order": 1,
            "op": "REPLACE",
            "expected": expected,
            "replacement": replacement,
            "proposal_ref": "P4",
            "plan_ref": "PLAN-N/" + path.split("/")[-1].replace(".js", ""),
            "post": [{"kind": "occurs", "text": "%s.SUBMIT(ACTION)" % facade, "count": 1}],
        }],
    }
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %s for %s (%d-%d)" % (out, path, start, end))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
