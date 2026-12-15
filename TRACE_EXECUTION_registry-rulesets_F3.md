# TRACE: EXECUTION registry-rulesets — F3 (RR5 motion value parser)

File: js/factory/motionvocabulary.js (309 → 429 lines).

Applied: MOTIONKINDVALUES / MOTIONCMDVALUES / MOTIONCLOCKVALUES / MOTIONEASINGVALUES own-property value maps;
MOTIONUNITVALUES; MOTIONTYPES (enum maps, UNITS, UNITVALUES, FIELDS); MOTIONEASERFUNCTIONS table;
MOTIONCOMMANDSPECFIELDSCHECK load-time check; MOTIONPARSEFAIL; PARSEMOTIONNUMBER; PARSEMOTIONVALUE; MOTIONKIND
rewritten to own-property lookup; MOTIONNUMBER implemented over PARSEMOTIONNUMBER with the old {VALUE, UNIT}|null
shape; ANIMATIONEASE table lookup.

Gates: G1 MOTIONTYPES kinds=8 cmds=6 clocks=3 easings=3 units=9 PASS; G2 PARSEMOTIONVALUE typed value PASS;
G3 failures kind→ENUM path kind, duration→KIND path duration, unit→ENUM path unit PASS; G4 MOTIONNUMBER shape
preserved, ANIMATIONLERP('0px','100px',0.5)='50px' PASS; G5 MOTIONKIND own-property ('toString'→null),
ANIMATIONEASE PASS; G6 MOTIONDESUGAR unchanged PASS; node --check PASS.

DATAFLOW AUDIT: in-file consumers of MOTIONNUMBER: ANIMATIONLERP (:159-160) — shape preserved; MOTIONFORMAT
unchanged; MOTIONKIND consumers MOTIONDESUGAR (:259) — null-for-unknown preserved; MOTIONEASINGS consumers
MOTIONDESUGAR ASTROUTE default; exported names list preserved (bootloader row :20-24 provisions unchanged).
motionlanguage.js (owed read) was not modified; PARSEMOTIONVALUE is additive.

CONTRACT VERIFICATION: PARSEMOTIONVALUE unknown kind → {ok:false, error:{reason:'ENUM', path:'kind'}}; MOTIONNUMBER
compat shape; no string === chains in MOTIONKIND/ANIMATIONEASE; no regex.
