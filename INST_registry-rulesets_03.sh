#!/bin/bash
# INST registry-rulesets 03 — F3 RR5 motion value parser
cd /mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines || exit 1
set -u
node --check js/factory/motionvocabulary.js || { echo "G1 FAIL syntax motionvocabulary"; exit 1; }
echo "G1 PASS node --check motionvocabulary"
node /home/user/.hermes/cache/scratch/rr5_check.js || exit 1
awk 'index($0,"MOTIONTYPES = Object.freeze") { a++ } index($0,"PARSEMOTIONVALUE(SOURCE)") { b++ } index($0,"PARSEMOTIONNUMBER(SOURCE)") { c++ } END { if (a == 1 && b >= 1 && c >= 2) print "G7 PASS MOTIONTYPES, PARSEMOTIONVALUE, shared PARSEMOTIONNUMBER present"; else { print "G7 FAIL counts " a " " b " " c; exit 1 } }' js/factory/motionvocabulary.js
wc -l js/factory/motionvocabulary.js
sha256sum js/factory/motionvocabulary.js
