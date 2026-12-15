#!/bin/bash
# INST registry-rulesets 01 — F1 RR3 single DOMQUERY command table (already applied; gates re-verified)
cd /mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines || exit 1
set -u
node --check js/actors/renderactorprimitives.js || { echo "G1 FAIL syntax renderactorprimitives"; exit 1; }
node --check js/factory/blockcompilersblocks.js || { echo "G1 FAIL syntax blockcompilersblocks"; exit 1; }
echo "G1 PASS node --check both files"
node /home/user/.hermes/cache/scratch/rr3_check.js || exit 1
if grep -Fq "case 'gethtml': return NAMES.GETHTML;" js/factory/blockcompilersblocks.js; then echo "G4 FAIL old DOMQUERYMSGTYPEFOR switch residue"; exit 1; fi
echo "G4 PASS old DOMQUERYMSGTYPEFOR switch removed"
if grep -q "var DOMQUERYCOMMANDS = Object.freeze({" js/actors/renderactorprimitives.js; then echo "G5 PASS DOMQUERYCOMMANDS table present"; else echo "G5 FAIL table missing"; exit 1; fi
grep -c "Object.freeze({ CMD:" js/actors/renderactorprimitives.js | awk '{ if ($1 != 40) { print "G5 FAIL records=" $1; exit 1 } else print "G5 PASS records=40" }'
wc -l js/actors/renderactorprimitives.js js/factory/blockcompilersblocks.js
sha256sum js/actors/renderactorprimitives.js js/factory/blockcompilersblocks.js
