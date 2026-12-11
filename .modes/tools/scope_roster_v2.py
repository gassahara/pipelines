#!/usr/bin/env python3
"""scope_roster_v2.py - add the full roster with reasons and set the execution order.

The order is the one FORMAL §13 S1-S4 requires: every tool home precedes its users, each split
part follows its parent, and the file that owns the manifest table is last (SKILL.md:93).
"""
import subprocess
import sys

M = "/home/user/.hermes/skills/software-development/modes-governance/scripts/modes_state.py"
REASON = "in-scope: cleanup mandate (comments, 1k ceiling, consolidation by concern)"

ORDER = [
    "js/context.js", "js/debugformatter.js", "js/evalstack.js", "js/factory/callwithstack.js",
    "js/frameworkblocks.js", "js/messageregistry.js", "js/messagetypes.js", "js/typesystem.js",
    "js/utils.js", "js/verbosity.js",
    "js/actors/actorcore.js", "js/actors/apiactor.js", "js/actors/dbactor.js",
    "js/actors/debugactor.js", "js/actors/executionactor.js", "js/actors/hypervisoractor.js",
    "js/actors/mailactor.js", "js/actors/renderactorevents.js",
    "js/actors/renderactorhandlercanonical.js", "js/actors/renderactorhandlerio.js",
    "js/actors/renderactorhandlerlayout.js", "js/actors/renderactorhandlerqueries.js",
    "js/actors/renderactorhandlersetters.js", "js/actors/renderactorhandlertheme.js",
    "js/actors/renderactor.js", "js/actors/renderactormetrics.js",
    "js/actors/renderactorprimitives.js", "js/actors/renderactorstyle.js",
    "js/actors/renderactorcorrections.js", "js/actors/worldmapactor.js",
    "js/factory/blockcompiler.js", "js/factory/blockcompilers.js",
    "js/factory/blockcompilersblocks.js", "js/factory/blockcompilerstheory.js",
    "js/factory/closureconsolidator.js", "js/factory/colorutils.js", "js/factory/contract.js",
    "js/factory/domqueryconstants.js", "js/factory/fnblock.js", "js/factory/layoutdirectives.js",
    "js/factory/mailboxconfig.js", "js/factory/parser.js", "js/factory/pipelinecompiler.js",
    "js/factory/pipelinecompilers.js", "js/factory/pipelinediagnostics.js",
    "js/factory/pipelineorchestration.js", "js/factory/stylizerutilities.js",
    "js/factory/theory.js", "js/factory/tokenscanner.js", "js/factory/writertransformers.js",
    "js/nodes/txcanonical.js", "js/nodes/txconvert.js", "js/nodes/txdetect.js",
    "js/nodes/txentry.js", "js/nodes/txnode.js", "js/nodes/txprojection.js",
    "js/nodes/txtransformset.js", "js/nodes/txtypes.js",
    "js/blocks/txblocks.js", "js/blocks/ruleblocks.js",
    "js/functorial/maybe.js", "js/fundamental/domref.js", "js/factory/tuning/limits.js",
    "js/bootloader.js",
]


def run(args, quiet=True):
    p = subprocess.run([sys.executable, M] + args, capture_output=True, text=True)
    out = (p.stdout + p.stderr).strip()
    if not quiet or p.returncode != 0:
        print("%-40s %s" % (" ".join(args[:2]), out.split("\n")[0][:100]))
    return p.returncode


def main():
    added = 0
    for f in ORDER:
        if run(["scope", "add", f, "--tier", "S0", "--reason", REASON]) == 0:
            added += 1
    print("newly added:", added)
    run(["scope", "order"] + ORDER, quiet=False)
    run(["status", "--line"], quiet=False)
    return 0


if __name__ == "__main__":
    sys.exit(main())
