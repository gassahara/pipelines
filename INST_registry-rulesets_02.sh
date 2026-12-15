#!/bin/bash
# INST registry-rulesets 02 — F2 RR4 legibility row type + profile parser
cd /mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines || exit 1
set -u
node --check js/factory/legibilityprofile.js || { echo "G1 FAIL syntax legibilityprofile"; exit 1; }
node --check js/actors/renderactorlegibility.js || { echo "G1 FAIL syntax renderactorlegibility"; exit 1; }
echo "G1 PASS node --check both files"
node /home/user/.hermes/cache/scratch/rr4_check.js || exit 1
awk 'index($0,"LEGIBILITYROWTYPE = Object.freeze") { n++ } END { if (n == 1) print "G6 PASS LEGIBILITYROWTYPE declared once"; else { print "G6 FAIL rows=" n; exit 1 } }' js/factory/legibilityprofile.js
awk 'index($0,"PARSELEGIBILITYPROFILE(PROFILE)") { n++ } END { if (n == 1) print "G7 PASS PARSELEGIBILITYPROFILE present"; else { print "G7 FAIL count=" n; exit 1 } }' js/factory/legibilityprofile.js
wc -l js/factory/legibilityprofile.js js/actors/renderactorlegibility.js
sha256sum js/factory/legibilityprofile.js js/actors/renderactorlegibility.js
