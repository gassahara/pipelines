#!/usr/bin/env python3
"""gen_plan_r2.py - write PLAN revision 2 and set the order it describes (BLUEPRINTS only).

Order rules (SKILL.md:93-95):
  H1 every tool home precedes every user of that tool
  H2 a split target follows its parent in the same pass
  H3 the manifest's owner (bootloader.js) is LAST and carries all of its row edits at once
"""
import subprocess
import sys

M = "/home/user/.hermes/skills/software-development/modes-governance/scripts/modes_state.py"
OUT = ".modes/PLAN_pipelines-cleanup_r2.md"

# (file, code, proposals, requirement)
ROWS = [
    ("js/context.js", "V", "P3", "tombstone: 0 bytes, row removed; verify it stays empty"),
    ("js/debugformatter.js", "V", "-", "no comment, no duplicate; verify only"),
    ("js/evalstack.js", "V", "P3a", "holds callwithstack's declaration; verify it stays"),
    ("js/factory/callwithstack.js", "V", "P3a", "tombstone: 0 bytes, row removed"),
    ("js/frameworkblocks.js", "V", "-", "verify only"),
    ("js/messageregistry.js", "V", "-", "verify only"),
    ("js/messagetypes.js", "V", "-", "verify only"),
    ("js/typesystem.js", "V", "P4", "holders already collapsed; verify only"),
    ("js/utils.js", "V", "P1", "comment removed; verify only"),
    ("js/verbosity.js", "V", "P5", "log levels collapsed; verify only"),
    ("js/actors/actorcore.js", "V", "P5", "five registries collapsed; verify only"),
    ("js/actors/apiactor.js", "T+U", "P5", "declare makeenqueue(ACTION,PAYLOAD); ENQUEUEAPI and ENQUEUEFETCH call it"),
    ("js/actors/dbactor.js", "V", "P5", "five verbs collapsed; verify only"),
    ("js/actors/debugactor.js", "V", "-", "verify only"),
    ("js/actors/executionactor.js", "V", "-", "verify only"),
    ("js/actors/hypervisoractor.js", "V", "-", "verify only"),
    ("js/actors/mailactor.js", "V", "P4", "holds makeactorfacade/makebehaviour/makeloglevel; verify only"),
    ("js/actors/renderactorevents.js", "V", "-", "verify only"),
    ("js/actors/renderactorhandlercanonical.js", "V", "P1", "comments removed; verify only"),
    ("js/actors/renderactorhandlerio.js", "T+U", "P6", "declare requireelement/getstylizercore; the 15 stylizercore probes call the helper"),
    ("js/actors/renderactorhandlerlayout.js", "U", "P6", "guard prologue -> requireelement"),
    ("js/actors/renderactorhandlerqueries.js", "U", "P6", "guard prologue -> requireelement"),
    ("js/actors/renderactorhandlersetters.js", "V", "P6", "applystylemap materialised; verify only"),
    ("js/actors/renderactorhandlertheme.js", "U", "P6", "guard prologue -> requireelement"),
    ("js/actors/renderactor.js", "V", "P4", "facade + behaviour materialised; verify only"),
    ("js/actors/renderactormetrics.js", "V", "P3c", "tombstone: 0 bytes, declarations live in primitives"),
    ("js/actors/renderactorprimitives.js", "V", "P3c", "holds metrics' declarations; verify only"),
    ("js/actors/renderactorstyle.js", "S+U", "P2b,P6", "cut 829-1020 into the corrections file; probes -> getstylizercore"),
    ("js/actors/renderactorcorrections.js", "C", "P2b,P6", "create from style 829-1020; declare convergeloop"),
    ("js/actors/worldmapactor.js", "F", "P4", "facade trio -> makeactorfacade; behaviour -> makebehaviour"),
    ("js/factory/blockcompiler.js", "V", "-", "verify only"),
    ("js/factory/blockcompilers.js", "S", "P2a", "cut 481-801 and 802-1428 into the two parts"),
    ("js/factory/blockcompilersblocks.js", "C", "P2a", "create from blockcompilers 802-1428 (the compilers registry)"),
    ("js/factory/blockcompilerstheory.js", "C", "P2a", "create from blockcompilers 481-801 (theories + fixpoints)"),
    ("js/factory/closureconsolidator.js", "V", "-", "verify only"),
    ("js/factory/colorutils.js", "V", "P7", "ishexdigit/linearchannel unified; verify only"),
    ("js/factory/tokenscanner.js", "V", "P7", "home of trampoline/cloneobj/iswhitespace; verify only"),
    ("js/factory/contract.js", "V", "-", "verify only"),
    ("js/factory/domqueryconstants.js", "V", "-", "verify only"),
    ("js/factory/fnblock.js", "V", "-", "verify only"),
    ("js/factory/layoutdirectives.js", "V", "-", "verify only"),
    ("js/factory/mailboxconfig.js", "V", "P3e", "holds fnmaxsourcechars; verify only"),
    ("js/factory/parser.js", "V", "P2c", "tentative layer removed, 909 lines; verify only"),
    ("js/factory/pipelinecompiler.js", "V", "P3f", "tombstone: 0 bytes, no row"),
    ("js/factory/pipelinecompilers.js", "U", "P7", "cloneobject -> cloneobj"),
    ("js/factory/pipelinediagnostics.js", "V", "-", "verify only"),
    ("js/factory/pipelineorchestration.js", "V", "-", "verify only"),
    ("js/factory/stylizerutilities.js", "U", "P7", "inline whitespace test -> iswhitespace"),
    ("js/factory/theory.js", "V", "-", "verify only"),
    ("js/factory/writertransformers.js", "V", "P1,P7", "delegations materialised; verify only"),
    ("js/nodes/txcanonical.js", "V", "P1", "comments removed; verify only"),
    ("js/nodes/txconvert.js", "V", "P1", "comments removed; verify only"),
    ("js/nodes/txdetect.js", "V", "P1", "comments removed; verify only"),
    ("js/nodes/txentry.js", "V", "P1", "comments removed; verify only"),
    ("js/nodes/txnode.js", "V", "-", "verify only"),
    ("js/nodes/txprojection.js", "V", "P1", "comments removed; verify only"),
    ("js/nodes/txtransformset.js", "A", "P3d", "append txtypes' five declarations"),
    ("js/nodes/txtypes.js", "M", "P3d", "emptied after the append; row deleted"),
    ("js/blocks/txblocks.js", "V", "P1", "comments removed; verify only"),
    ("js/blocks/ruleblocks.js", "V", "-", "verify only"),
    ("js/functorial/maybe.js", "V", "-", "verify only"),
    ("js/fundamental/domref.js", "V", "-", "verify only"),
    ("js/factory/tuning/limits.js", "V", "P3e", "tombstone: 0 bytes, row removed"),
    ("js/bootloader.js", "R", "P3,P8", "manifest: delete 4 rows, insert 3, total 56"),
]

HEAD = """# PLAN — pipelines-cleanup — revision 2 (new ledger, run 5)

    SCOPE ID   pipelines-cleanup
    AUTHORITY  ANALYSIS amendment18 (3dce276a352b) · FORMAL (167b8f0c5e0a, §12-§13) ·
               PROOF (6f4da109c085, §6-§7) · REASONED (955a9285ef53, §5-§6)
    PROPOSALS  P1-P8 FROZEN, semantic CLEAN

## 1. Order rules this roster obeys

    H1  every tool home precedes every user of that tool
    H2  a split target follows its parent in the same pass
    H3  the manifest's owner is last and carries all of its row edits at once (SKILL.md:93)

    consequence: tokenscanner (home of trampoline/cloneobj/iswhitespace) is scheduled before
    pipelinecompilers and stylizerutilities, so amendment 17's withdrawal of those two
    delegations is UN-WITHDRAWN — P7 is restored to its full extent. P3.4 (txtypes) is restored
    too: both files are PENDING on this ledger, so the merge is materialisable.

## 2. Stop rules

    The pass continues file by file until all 64 are COMPLETE. A file cycle stops only on an
    error (precondition, postcondition, syntax). No stop for capacity, no stop between batches,
    no "next:" announcements. Gates are evaluated at the end of the pass, not after each file.

## 3. Per-file requirements (the table every cycle is worked against)

    code  V verify-only (register the group, sha unchanged, node --check)
          T tool declared   U uses the tool   F facade   S split source   C created file
          A merge target    M merge source (emptied)   R manifest rows

"""

TAIL = """
## 4. Gates for this pass

    G1  comments      jscheck comments over the tree: 0 runs, 0 lines, 0 files
    G2  syntax        node --check on every file, exit 0 each
    G3  ceiling       no file over 1000 lines; expected max 828 (style) and 627 (blocks)
    G4  floor         no new file under 100 lines; smallest new file 192 (corrections)
    G5  manifest      56 rows, missing_src=0, drift_rows=0
    G6  declarations  parent = parts (check_bands.py, re-run after the splits)
    G7  order         cross-verify PASS: monotone seqs in roster order
"""


def main():
    rows = "\n".join("    %02d  %-42s %-4s %-8s %s" % (i + 1, f, c, p, r)
                     for i, (f, c, p, r) in enumerate(ROWS))
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(HEAD + rows + "\n" + TAIL)
    print("wrote %s (%d rows)" % (OUT, len(ROWS)))

    order = [r[0] for r in ROWS]
    p = subprocess.run([sys.executable, M, "scope", "order"] + order, capture_output=True, text=True)
    print((p.stdout + p.stderr).strip().split("\n")[0][:160])
    p = subprocess.run([sys.executable, M, "artefact", "PLAN", OUT], capture_output=True, text=True)
    print((p.stdout + p.stderr).strip()[:200])
    return 0


if __name__ == "__main__":
    sys.exit(main())
