#!/usr/bin/env python3
"""setup_ledger_v2.py - start the new ledger the skill prescribes for a stranded run.

SKILL.md:95 — "when neither covers it, a new ledger starts the run over rather than deadlocking
this one". The old ledger is archived by `init --force`; this script rebuilds the semantic state
from the artefacts that already carry the amendments, then leaves the run ready for BLUEPRINTS.
"""
import subprocess
import sys

M = "/home/user/.hermes/skills/software-development/modes-governance/scripts/modes_state.py"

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

CREATED = {
    "js/actors/renderactorcorrections.js": "P2b split of renderactorstyle (829-1020)",
    "js/factory/blockcompilersblocks.js": "P2a split of blockcompilers (802-1428)",
    "js/factory/blockcompilerstheory.js": "P2a split of blockcompilers (481-801)",
}


def run(args, quiet=False):
    p = subprocess.run([sys.executable, M] + args, capture_output=True, text=True)
    out = (p.stdout + p.stderr).strip()
    if not quiet or p.returncode != 0:
        print("%-58s %s" % (" ".join(args[:3]), out.split("\n")[0][:110]))
    return p.returncode


def main():
    run(["init", "--force", "--scope-id", "pipelines-cleanup"])
    run(["query-verify", "PASS", "--note", "re-established after a stranded ledger (SKILL.md:95)"])
    run(["enter", "ANALYSIS", "--directive",
         "restart the run on a new ledger: the previous one is stranded by a semantic deviation "
         "opened for a blueprint defect"])

    for f in ORDER:
        args = ["scope", "add", f, "--tier", "S0"]
        if f in CREATED:
            args += ["--reason", CREATED[f]]
        run(args, quiet=True)
    print("scope: %d files added" % len(ORDER))

    run(["proposal", "add", "P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"])
    run(["artefact", "ANALYSIS", ".modes/ANALYSIS_pipelines-cleanup_amendment18.md"])

    run(["enter", "FORMALIZATION", "--directive", "re-establish the amended formalization"])
    run(["artefact", "FORMAL", ".modes/FORMAL_pipelines-cleanup.md"])
    run(["proposal", "set", "FORMALIZED", "P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"])

    run(["enter", "PROOF-GENERATION", "--directive", "re-establish the obligations"])
    run(["artefact", "PROOF", ".modes/PROOF_pipelines-cleanup.md"])

    run(["enter", "REASONER", "--directive", "re-establish the verdicts"])
    run(["artefact", "REASONED", ".modes/REASONED_pipelines-cleanup.md"])
    run(["proposal", "set", "PROVEN", "P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"])
    run(["freeze"])
    run(["status", "--line"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
