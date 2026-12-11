#!/usr/bin/env python3
"""gen_actorcore_inst.py - build the actorcore instruction group from the file text.

Expected strings are sliced from the file itself (line ranges are 1-based, inclusive), so no
transcription can drift. Five boolean-set families collapse into one registry factory; the
actor-facade tool is appended at end of file.
"""
import hashlib
import json
import sys

PATH = "js/actors/actorcore.js"
OUT = ".modes/INST_actorcore_js.json"


def block(lines, lo, hi):
    return "".join(lines[lo - 1:hi])


def fam(ref, tool, register, unregister, tag, param):
    return (
        "var {tool} = makesetregistry({ref}, '{tag}');\n"
        "function {register}({param}) {{ return {tool}.REGISTER({param}); }}\n"
        "function {unregister}({param}) {{ return {tool}.UNREGISTER({param}); }}\n"
    ).format(tool=tool, ref=ref, tag=tag, register=register,
             unregister=unregister, param=param)


def main():
    with open(PATH, "r", encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    lines = [l + "\n" for l in lines[:-1]] + [lines[-1]]

    ops = []

    def add(op_id, lo, hi, replacement, ref, posts):
        expected = block(lines, lo, hi)
        ops.append({
            "id": op_id,
            "order": len(ops) + 1,
            "op": "REPLACE",
            "expected": expected,
            "replacement": replacement,
            "proposal_ref": ref,
            "plan_ref": "PLAN-O/actorcore",
            "post": posts,
        })

    add("I001", 484, 504,
        fam("POLLERRECIPIENTSREF", "POLLERRECIPIENTSET", "REGISTERPOLLERRECIPIENT",
            "UNREGISTERPOLLERRECIPIENT", "REGISTERPOLLERRECIPIENT", "NAME"), "P5",
        [{"kind": "absent", "text": "var CURRENT = POLLERRECIPIENTSREF.current;"},
         {"kind": "occurs", "text": "POLLERRECIPIENTSET.REGISTER(NAME)", "count": 1}])
    add("I002", 511, 531,
        fam("BROADCASTRECIPIENTSREF", "BROADCASTRECIPIENTSET", "REGISTERBROADCASTRECIPIENT",
            "UNREGISTERBROADCASTRECIPIENT", "REGISTERBROADCASTRECIPIENT", "NAME"), "P5",
        [{"kind": "absent", "text": "var CURRENT = BROADCASTRECIPIENTSREF.current;"},
         {"kind": "occurs", "text": "BROADCASTRECIPIENTSET.REGISTER(NAME)", "count": 1}])
    add("I003", 538, 558,
        fam("SUPPRESSIBLETYPESREF", "SUPPRESSIBLETYPESET", "REGISTERSUPPRESSIBLETYPE",
            "UNREGISTERSUPPRESSIBLETYPE", "REGISTERSUPPRESSIBLETYPE", "TYPE"), "P5",
        [{"kind": "absent", "text": "var CURRENT = SUPPRESSIBLETYPESREF.current;"},
         {"kind": "occurs", "text": "SUPPRESSIBLETYPESET.REGISTER(TYPE)", "count": 1}])
    add("I004", 565, 585,
        fam("BATCHABLETYPESREF", "BATCHABLETYPESET", "REGISTERBATCHABLETYPE",
            "UNREGISTERBATCHABLETYPE", "REGISTERBATCHABLETYPE", "TYPE"), "P5",
        [{"kind": "absent", "text": "var CURRENT = BATCHABLETYPESREF.current;"},
         {"kind": "occurs", "text": "BATCHABLETYPESET.REGISTER(TYPE)", "count": 1}])
    add("I005", 677, 698,
        fam("RESPONSETYPESREF", "RESPONSETYPESET", "REGISTERRESPONSETYPE",
            "UNREGISTERRESPONSETYPE", "REGISTERRESPONSETYPE", "TYPE"), "P5",
        [{"kind": "absent", "text": "var CURRENT = RESPONSETYPESREF.current;"},
         {"kind": "occurs", "text": "RESPONSETYPESET.REGISTER(TYPE)", "count": 1}])

    tools = (
        "\n\nfunction makesetregistry(ref, tag) {\n"
        "  function register(name) {\n"
        "    if (typeof name !== 'string' || name.length === 0) {\n"
        "      throw new Error('[' + tag + '] NAME must be a non-empty string');\n"
        "    }\n"
        "    var current = ref.current;\n"
        "    if (current[name] === true) return name;\n"
        "    var next = {};\n"
        "    Object.keys(current).forEach(function (k) { next[k] = current[k]; });\n"
        "    next[name] = true;\n"
        "    ref.current = Object.freeze(next);\n"
        "    return name;\n"
        "  }\n"
        "  function unregister(name) {\n"
        "    if (typeof name !== 'string' || name.length === 0) return false;\n"
        "    var current = ref.current;\n"
        "    if (current[name] !== true) return false;\n"
        "    var next = {};\n"
        "    Object.keys(current).forEach(function (k) { if (k !== name) next[k] = current[k]; });\n"
        "    ref.current = Object.freeze(next);\n"
        "    return true;\n"
        "  }\n"
        "  return { REGISTER: register, UNREGISTER: unregister };\n"
        "}\n"
        "\n"
        "function makeactorfacade(ACTORNAME, HANDLEINSTANCEFN) {\n"
        "  return {\n"
        "    SUBMIT: function (ACTION) { return HANDLEINSTANCEFN().SUBMIT(ACTION); },\n"
        "    EXPECT: function (ID, INTERVAL, TIMEOUT) { return HANDLEINSTANCEFN().EXPECT(ID, INTERVAL, TIMEOUT); },\n"
        "    GETACTIONRESULT: function (ID) { return HANDLEINSTANCEFN().GETACTIONRESULT(ID); }\n"
        "  };\n"
        "}\n"
    )
    ops.append({
        "id": "I006",
        "order": len(ops) + 1,
        "op": "APPEND",
        "insert": tools,
        "proposal_ref": "P4",
        "plan_ref": "PLAN-O/actorcore",
        "post": [{"kind": "occurs", "text": "function makeactorfacade(ACTORNAME, HANDLEINSTANCEFN) {", "count": 1}],
    })

    group = {
        "file": PATH,
        "source_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        "create": False,
        "blueprint_operations": ["PLAN-O/actorcore"],
        "structural": "none",
        "file_checks": [
            {"kind": "occurs", "text": "function makesetregistry(ref, tag) {", "count": 1},
            {"kind": "occurs", "text": "var RESPONSETYPESET = makesetregistry(", "count": 1},
            {"kind": "absent", "text": "var CURRENT = POLLERRECIPIENTSREF.current;"},
        ],
        "operations": ops,
    }
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(group, fh, indent=2)
        fh.write("\n")
    print("wrote %s with %d operations" % (OUT, len(ops)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
