#!/bin/bash
# INST registry-rulesets 06 — F6 documentation update verification (R8)
cd /mnt/ntfs_nvme0n1p3/gassa/comp/shared-functions/pipelines || exit 1
set -u
awk 'index($0,"MAILPARSE(TYPEVALUE, SOURCE)") { a++ } index($0,"LEGIBILITYROWTYPE") { b++ } index($0,"PARSEMOTIONVALUE") { c++ } index($0,"DOMQUERYCOMMANDS") { d++ } END { if (a >= 2 && b >= 1 && c >= 3 && d >= 1) print "G1 PASS DEV-DOMAINS updated (" a " " b " " c " " d ")"; else { print "G1 FAIL " a " " b " " c " " d; exit 1 } }' docs/DEV-DOMAINS.md
awk 'index($0,"MAILPARSE(TYPEVALUE, SOURCE)") { a++ } index($0,"MAILACTORVALIDATE") { b++ } index($0,"MAILACTORTYPEDECLARATION") { c++ } END { if (a >= 1 && b >= 2 && c >= 1) print "G2 PASS DEV-COMMUNICATION updated"; else { print "G2 FAIL " a " " b " " c; exit 1 } }' docs/DEV-COMMUNICATION.md
awk 'index($0,"BLOCKCOMPILEREXTENSIONVALUEVALID") { a++ } index($0,"DOMQUERYCOMMANDS") { b++ } index($0,"domquery-command-unknown") { c++ } END { if (a >= 1 && b >= 1 && c >= 1) print "G3 PASS COMPILER-PIPELINE updated"; else { print "G3 FAIL " a " " b " " c; exit 1 } }' docs/COMPILER-PIPELINE.md
awk 'index($0,"five gates") { a++ } index($0,"checkmanifesttypes") { b++ } index($0,"manifestdrift") { c++ } END { if (a == 1 && b >= 1 && c >= 1) print "G4 PASS DEV-BOOTSTRAP updated"; else { print "G4 FAIL " a " " b " " c; exit 1 } }' docs/DEV-BOOTSTRAP.md
awk 'index($0,"DOMQUERY command declarations") { a++ } index($0,"Corrected member rows") { b++ } END { if (a >= 1 && b == 1) print "G5 PASS DEV-ACTORS-RENDER updated"; else { print "G5 FAIL " a " " b; exit 1 } }' docs/DEV-ACTORS-RENDER.md
awk 'index($0,"nineteen choices") { a++ } index($0,"Declarations are the documentation") { b++ } END { if (a == 1 && b == 1) print "G6 PASS DECISIONS updated"; else { print "G6 FAIL " a " " b; exit 1 } }' docs/DECISIONS.md
wc -c docs/DEV-DOMAINS.md docs/DEV-COMMUNICATION.md docs/COMPILER-PIPELINE.md docs/DEV-BOOTSTRAP.md docs/DEV-ACTORS-RENDER.md docs/DECISIONS.md
