#!/bin/bash
# INST registry-rulesets 05 — F5 RR1 registry declarations + manifest drift check
cd /mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines || exit 1
set -u
node --check js/actors/mailactor.js || { echo "G1 FAIL syntax mailactor"; exit 1; }
node --check js/bootloader.js || { echo "G1 FAIL syntax bootloader"; exit 1; }
echo "G1 PASS node --check both files"
node /home/user/.hermes/cache/scratch/rr1_check.js || exit 1
awk 'index($0,"function MAILACTORTYPEDECLARATION") { a++ } END { if (a == 1) print "G5 PASS MAILACTORTYPEDECLARATION present"; else { print "G5 FAIL count=" a; exit 1 } }' js/actors/mailactor.js
awk 'index($0,"function checkmanifesttypes") { a++ } index($0,"manifestdrift") { b++ } END { if (a == 1 && b >= 2) print "G5 PASS checkmanifesttypes + manifestdrift report present"; else { print "G5 FAIL counts " a " " b; exit 1 } }' js/bootloader.js
wc -l js/actors/mailactor.js js/bootloader.js
sha256sum js/actors/mailactor.js js/bootloader.js
