# TRACE: EXECUTION registry-rulesets — F4 (RR2 typed block-compiler extension registration)

File: js/factory/blockcompiler.js (149 → 189 lines).

Applied: BLOCKCOMPILEREXTENSIONKINDS; blockcompilerextensionreport {rows}; BLOCKCOMPILEREXTENSIONVALUEVALID
(blocktypes non-empty string; compilers function of 4 declared parameters; analyzers function of 1 declared
parameter); registerblockcompilerextension returns {valid, errors}, records invalid values in report mode and
stores (boot unaffected), valid returns {valid:true, errors:[]}; getblockcompilerextensions restored unchanged.

Gates: G1 valid triple stored copy-on-write, returns {valid:true, errors:[]} PASS; G2 invalid values refused
{valid:false, errors}: analyzer 42, empty blocktype, 2-arg compiler (message '4 parameters'); report rows=3 PASS;
G3 unregister unchanged PASS; node --check PASS.

DATAFLOW AUDIT: registerblockcompilerextension call sites in js/ (search): blockcompilersascii.js:142-143,
blockcompilersanimation.js:370-375, blockcompilerslayout.js:141-142, blockcompilerslegibility.js:148-149,
blockcompilerscontainers.js:188-195 — all 'blocktypes' string values and 'compilers' function values; return value
is not used at call sites (statements). No 'analyzers' extension registration in tree. getblockcompilerextensions
consumer makecompilerconstants unchanged. Validator runs in report mode: a shorter-arity shipped compiler is
recorded, not blocked.

CONTRACT VERIFICATION: invalid analyzer refused {valid:false, errors:[...]}; report mode records {KIND, KEY,
ERRORS}; unregister contract unchanged.
