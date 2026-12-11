# PLAN — revision 7 — P12 base parity

    FILE   js/bootloader.js
    REQ    the loader must request the URLs the site serves
    EVID   js/... = 200 · FRAMEWORK/js/... = 404 · no FRAMEWORK directory in the tree
    OP     one literal: "FRAMEWORK/js/" -> "js/"
    POST   occurs 'var pipelinesbase = "js/";' = 1 · absent 'FRAMEWORK/js/'
