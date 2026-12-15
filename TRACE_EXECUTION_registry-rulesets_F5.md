# TRACE: EXECUTION registry-rulesets — F5 (RR1 registry declarations + manifest drift check)

Files: js/actors/mailactor.js (834 → 844 lines), js/bootloader.js (597 → 626 lines).

Applied: MAILACTORTYPEDECLARATION(TYPEVALUE) → frozen {NAME, IFACE, STRUCTURE} or null; checkregistration
resolves each manifest type via MAILACTORRESOLVETYPE(owner, type) requiring iface + handler function, keeps
{src, missingtypes} failure shape; checkmanifesttypes(list) → drift rows {OWNER, TYPE, KIND} with KIND
manifest-only (listed not registered) or registry-only (registered not listed); runpipelineboot report carries
manifestdrift in both ok and failure branches (report mode, drift does not fail the boot).

Gates: G1 MAILACTORTYPEDECLARATION {NAME, IFACE, STRUCTURE}, null for non-type PASS; G2 checkregistration resolver
+ handler, failure shape unchanged PASS; G3 checkmanifesttypes drift = Reg Δ Man (manifest-only LISTEDONLY,
registry-only EXTRA) PASS; G4 manifestdrift carried in boot report PASS; node --check both files PASS.

DATAFLOW AUDIT: MAILACTORTYPEDECLARATION additive (no caller yet; documented for consumers); MAILACTORRESOLVETYPE
consumer set unchanged (new bootloader caller string-only); MAILACTORVOCABULARY read by checkmanifesttypes;
runpipelineboot report consumers: bootpipeline callers receive extra key manifestdrift (additive field; existing
readers of ok/failures/loaded unaffected). Manifest row `provides` lists unchanged by this feature.

CONTRACT VERIFICATION: drift rows {OWNER, TYPE, KIND}; report mode no boot failure; registration failure record
{src, missingtypes} unchanged; no regex.
