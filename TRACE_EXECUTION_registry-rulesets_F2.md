# TRACE: EXECUTION registry-rulesets — F2 (RR4 legibility row type + parser)

Files: js/factory/legibilityprofile.js (230 → 306 lines), js/actors/renderactorlegibility.js (843 → 877 lines).

Applied: LEGIBILITYROWTYPE (15 fields; METRICS 12, UNITS 8, SCOPES 5, LEVELS 4, STATUSES 3, FIXES 14,
EXEMPTTOKENS 26); LEGIBILITYPARSEFAIL / LEGIBILITYPARSEROW / PARSELEGIBILITYPROFILE returning
{ok, value, error:{reason, path, expected, received}} (first failure); legibilityrows parses the profile first and
throws legibility-profile-invalid with the failing path; legibilityisrow is a wrapper over the enums returning
{valid, errors}; LEGIBILITYCHECKDISPATCH reads MOTION... no, reads LEGIBILITYROWTYPE.METRICS and a checker map;
SULEGIBILITYCHECK parses the profile at entry and raises legibility-profile-invalid / legibility-metric-unknown
instead of emitting PROXY findings for an unknown metric; LEGIBILITYEXEMPT enumerates LEGIBILITYROWTYPE.EXEMPTTOKENS
with the five implemented token checks and the rest declarative no-ops.

Gates: G1 55 shipped rows parse PASS; G2 fields=15 metrics=12 tokens=26 PASS; G3 unknown METRIC → ENUM at
rows[0].METRIC PASS; G4 row field names intact, legibilityrows('aa')=49 PASS; G5 legibilityisrow wrapper ok=true,
bad row valid=false PASS; node --check both files PASS.

DATAFLOW AUDIT: legibilityprofile.js consumers: renderactorlegibility.js (legibilityrows at :757, legibilityrow,
legibilitythreshold, legibilityfamilies, legibilityfamilystate, legibilityisrow); exports in bootloader provides
row :46 unchanged. LEGIBILITYCHECKDISPATCH called once (SULEGIBILITYCHECK); LEGIBILITYEXEMPT called at the six
checkers inside renderactorlegibility.js. No consumer reads row fields under other names (row objects are the same
frozen literals; parse returns the original rows).

CONTRACT VERIFICATION: unknown metric path rows[i].METRIC reason ENUM; shipped profile parses; legibilityisrow
{valid, errors} shape preserved; no regex.
