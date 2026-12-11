#!/usr/bin/env python3
"""gen_dbactor_inst.py - dbactor: one db-verb tool (P5) and the facade trio (P4)."""
import hashlib
import json
import sys

PATH = "js/actors/dbactor.js"
OUT = ".modes/INST_dbactor_js.json"

FAMILY = """function makedbverb(verb, buildpayload, fallback) {
  return function(KEY, VALUE) {
    return SENDDBINSTRUCTION(verb, buildpayload(KEY, VALUE), { responsetype: 'DBRESULT' })
      .then(function(RESPONSE) { return RESPONSE && RESPONSE.RESULT !== undefined ? RESPONSE.RESULT : fallback; });
  };
}

var DBSTORESEND = makedbverb('STORE', function(KEY, VALUE) { return { KEY: KEY, VALUE: VALUE }; }, undefined);
var DBRESTORESEND = makedbverb('RESTORE', function(KEY) { return { KEY: KEY }; }, undefined);
var DBLISTSEND = makedbverb('LIST', function() { return {}; }, undefined);
var DBLISTPREFIXSEND = makedbverb('LIST', function(PREFIX) { return { PREFIX: PREFIX }; }, []);
var DBDELETESEND = makedbverb('DELETE', function(KEY) { return { KEY: KEY }; }, undefined);

function DBSTORE(KEY, VALUE) { return DBSTORESEND(KEY, VALUE); }
function DBRESTORE(KEY) { return DBRESTORESEND(KEY); }
function DBLIST() { return DBLISTSEND(); }
function DBLISTPREFIX(PREFIX) { return DBLISTPREFIXSEND(PREFIX); }
function DBDELETE(KEY) { return DBDELETESEND(KEY); }
"""

FACADE = """var DBFACADE = makeactorfacade('DBACTOR', DBACTORHANDLEINSTANCE);

function SUBMIT(ACTION) { return DBFACADE.SUBMIT(ACTION); }
function EXPECT(ID, INTERVAL, TIMEOUT) { return DBFACADE.EXPECT(ID, INTERVAL, TIMEOUT); }
function GETACTIONRESULT(ID) { return DBFACADE.GETACTIONRESULT(ID); }
"""


def main():
    with open(PATH, "r", encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    blk = lambda lo, hi: "".join(lines[lo - 1:hi])

    ops = [
        {
            "id": "I001",
            "order": 1,
            "op": "REPLACE",
            "expected": blk(393, 419),
            "replacement": FAMILY,
            "proposal_ref": "P5",
            "plan_ref": "PLAN-O/dbactor",
            "post": [{"kind": "occurs", "text": "function makedbverb(verb, buildpayload, fallback) {", "count": 1},
                     {"kind": "absent", "text": "function DBLIST() {\n  return SENDDBINSTRUCTION"}],
        },
        {
            "id": "I002",
            "order": 2,
            "op": "REPLACE",
            "expected": blk(432, 434),
            "replacement": FACADE,
            "proposal_ref": "P4",
            "plan_ref": "PLAN-N/dbactor",
            "post": [{"kind": "occurs", "text": "DBFACADE.SUBMIT(ACTION)", "count": 1}],
        },
    ]

    group = {
        "file": PATH,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-O/dbactor", "PLAN-N/dbactor"],
        "structural": "none",
        "file_checks": [
            {"kind": "occurs", "text": "function DBSTORE(KEY, VALUE) { return DBSTORESEND(KEY, VALUE); }", "count": 1},
            {"kind": "occurs", "text": "var DBFACADE = makeactorfacade('DBACTOR', DBACTORHANDLEINSTANCE);", "count": 1},
        ],
        "operations": ops,
    }
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %s (%d ops)" % (OUT, len(ops)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
