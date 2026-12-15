#!/bin/bash
# INST registry-rulesets 04 — F4 RR2 typed block-compiler extension registration
cd /mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines || exit 1
set -u
node --check js/factory/blockcompiler.js || { echo "G1 FAIL syntax blockcompiler"; exit 1; }
echo "G1 PASS node --check blockcompiler"
node /home/user/.hermes/cache/scratch/rr2_check.js || exit 1
awk 'index($0,"function BLOCKCOMPILEREXTENSIONVALUEVALID") { a++ } index($0,"blockcompilerextensionreport") { b++ } index($0,"function getblockcompilerextensions") { c++ } END { if (a == 1 && b >= 2 && c == 1) print "G4 PASS validator + report + getblockcompilerextensions present"; else { print "G4 FAIL counts " a " " b " " c; exit 1 } }' js/factory/blockcompiler.js
wc -l js/factory/blockcompiler.js
sha256sum js/factory/blockcompiler.js
