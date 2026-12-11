#!/usr/bin/env python3
"""gen_apiactor_inst.py - P5: one enqueue tool, two wrappers that keep their contracts."""
import hashlib
import json
import sys

PATH = "js/actors/apiactor.js"
OUT = ".modes/INST_apiactor_js.json"

TOOL = """function makeenqueue(ACTION, PAYLOAD) {
  var TAG = GENERATETAG();
  SENDINSTRUCTION(ACTION.actor, ACTION.verb, PAYLOAD, TAG, 'system', ACTION.responsespec);
}

"""

ENQUEUEAPI = """function ENQUEUEAPI(ROUTE, METHOD, PAYLOAD, OPTIONS, RESPONSESPEC) {
  makeenqueue({
    actor: 'APIACTOR',
    verb: 'API',
    responsespec: RESPONSESPEC
  }, {
    ROUTE: ROUTE,
    ROUTER: (OPTIONS && OPTIONS.ROUTER) || '',
    METHOD: METHOD,
    PAYLOAD: PAYLOAD || {},
    TOKEN: (OPTIONS && OPTIONS.TOKEN) || ''
  });
}
"""

ENQUEUEFETCH = """function ENQUEUEFETCH(ENDPOINT, METHOD, PAYLOAD, OPTIONS, RESPONSESPEC) {
  makeenqueue({
    actor: 'APIACTOR',
    verb: 'FETCH',
    responsespec: RESPONSESPEC
  }, {
    ENDPOINT: ENDPOINT,
    METHOD: METHOD,
    PAYLOAD: PAYLOAD || {},
    TOKEN: (OPTIONS && OPTIONS.TOKEN) || ''
  });
}
"""


def main():
    with open(PATH, "r", encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    blk = lambda lo, hi: "".join(lines[lo - 1:hi])

    ops = [
        {"id": "I001", "order": 1, "op": "INSERT_BEFORE", "anchor": "function ENQUEUEAPI(",
         "insert": TOOL, "proposal_ref": "P5", "plan_ref": "PLAN-5/apiactor",
         "post": [{"kind": "occurs", "text": "function makeenqueue(ACTION, PAYLOAD) {", "count": 1}]},
        {"id": "I002", "order": 2, "op": "REPLACE", "expected": blk(162, 171),
         "replacement": ENQUEUEAPI, "proposal_ref": "P5", "plan_ref": "PLAN-5/apiactor",
         "post": [{"kind": "occurs", "text": "makeenqueue({\n    actor: 'APIACTOR',\n    verb: 'API',", "count": 1}]},
        {"id": "I003", "order": 3, "op": "REPLACE", "expected": blk(173, 181),
         "replacement": ENQUEUEFETCH, "proposal_ref": "P5", "plan_ref": "PLAN-5/apiactor",
         "post": [{"kind": "occurs", "text": "verb: 'FETCH',", "count": 1}]},
    ]
    print("I002 first line: %r" % blk(162, 171).split("\n")[0])
    print("I003 first line: %r" % blk(173, 181).split("\n")[0])
    group = {
        "file": PATH,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-5/apiactor"],
        "structural": "none",
        "file_checks": [
            {"kind": "occurs", "text": "function makeenqueue(ACTION, PAYLOAD) {", "count": 1},
            {"kind": "occurs", "text": "function ENQUEUEAPI(ROUTE, METHOD, PAYLOAD, OPTIONS, RESPONSESPEC) {", "count": 1},
            {"kind": "occurs", "text": "function ENQUEUEFETCH(ENDPOINT, METHOD, PAYLOAD, OPTIONS, RESPONSESPEC) {", "count": 1},
        ],
        "operations": ops,
    }
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
