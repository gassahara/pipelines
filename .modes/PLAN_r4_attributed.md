# PLAN — pass 4 (attributed re-record)

    SCOPE ID   pipelines-cleanup
    PURPOSE    attribute each file's re-check to the proposal whose work that file hosts, so the
               coverage set names all eight proposals instead of one
    ORDER      identical to PLAN revision 2 (tool homes before users, split parts after their
               parent, bootloader last)
    OPERATIONS 64 verification-only groups; one identity REPLACE (SUBSTITUTE for newline-only
               files, APPEND for the empty one), each carrying the file's host proposal:

                   P8  bootloader.js                     (manifest rows)
                   P2  parser, blockcompilers + 2 parts, style, corrections   (splits)
                   P3  evalstack, worldmapactor, primitives, mailboxconfig,
                       txtransformset, pipelinecompiler                        (merges)
                   P4  apiactor, dbactor, debugactor, mailactor                (facades)
                   P5  actorcore, verbosity, executionactor, hypervisoractor  (factories)
                   P6  handlerio, layout, queries, setters, theme             (handler tools)
                   P7  colorutils, writertransformers, stylizerutilities,
                       tokenscanner                                          (primitives)
                   P1  every other file                                      (comments)

    GATES      comments 0 · node --check clean · no file over 1000 · manifest 56 rows · drift 0 ·
               coverage P1..P8 · cross-verify monotone
