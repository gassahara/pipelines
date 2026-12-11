# PLAN — pass 3 (verification re-record)

    SCOPE ID   pipelines-cleanup
    PURPOSE    attach P1 to every file's verification instruction so the coverage set names the
               proposal whose postcedent (no comment run, file unchanged) each cycle re-checks
    ORDER      identical to PLAN revision 2: tool homes before users, split parts after their
               parent, bootloader last
    OPERATIONS 64 verification-only groups: one identity REPLACE on a unique line per file
               (SUBSTITUTE identity for the five newline-only tombstones)
    GATES      unchanged: comments 0, node --check clean, no file over 1000, manifest 56 rows,
               drift 0, cross-verify monotone

Nothing in the tree changes in this pass. It exists because the previous ledger's verification
groups carried P8 only, and the coverage rule reads a proposal as materialised only when an
applied instruction names it.
