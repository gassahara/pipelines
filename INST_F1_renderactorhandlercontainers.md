# INSTRUCTIONS — FILE 1 `js/actors/renderactorhandlercontainers.js`

Pre-image: 991 lines, 39755 bytes. Result: 999 lines.
Proposals: P5, P2.2, P3, P2.1, P1 (r2 §3). Obligations: O1-O6, O9, O10, O15-O17 (r2 §5.5).
Apply in the order I1 → I5. Line numbers are pre-image; each later operation keeps its own numbers because all are applied `patch`-wise by unique text, not by offset.

## I1 — P5, file tail (line 991)

Requirement row: the file's last line is the third `REGISTERACTORMESSAGE`; the new declaration follows it, so the tail keeps the registrations together and the state table's "tail" section has one owner.

expected

```
REGISTERACTORMESSAGE('RENDERACTOR', MODALFORMTYPE, RENDERHANDLER_MODALFORM);
```

replacement

```
REGISTERACTORMESSAGE('RENDERACTOR', MODALFORMTYPE, RENDERHANDLER_MODALFORM);
var CONTAINERROOTKINDS = Object.freeze(Object.keys(CONTAINERROOTFORMS));
```

Delta +1. `CONTAINERROOTFORMS` is authored by I5, which lands after this write; the file parses between operations because a `var` assignment of an undefined name at parse time is legal ES5, and the gate runs on the complete file.

## I2 — P2.2, `RENDERHANDLER_PANELEDIT` head (655-659)

Requirement row: the edit handler's resolver call gains the kind; the MEASURE forward line is carried into the replacement so it cannot be lost.

expected

```
function RENDERHANDLER_PANELEDIT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ACTION = String(ARGS.ACTION);
  if (ACTION === 'MEASURE') return RENDERHANDLER_PANELMEASURE(ENV, ARGS);
  var PANELID = PANELROOT(ID);
```

replacement

```
function RENDERHANDLER_PANELEDIT(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var ACTION = String(ARGS.ACTION);
  if (ACTION === 'MEASURE') return RENDERHANDLER_PANELMEASURE(ENV, ARGS);
  var PANELID = PANELROOT(ID, ARGS.KIND);
```

Delta 0.

## I3 — P3, the absent branch (605-607)

Requirement row: the guard is carried into the replacement; only the message string changes; the statement stays on one line so the branch remains three lines.

expected

```
  if (document.getElementById(PANELID) === null) {
    return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID, PHASE: 'absent' } };
  }
```

replacement

```
  if (document.getElementById(PANELID) === null) {
    return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID + ' (kind ' + String(ARGS.KIND || '') + ', forms ' + (CONTAINERROOTFORMS[String(ARGS.KIND || '')] || CONTAINERROOTFORMS.panel).join('/') + ')', PHASE: 'absent' } };
  }
```

Delta 0.

## I4 — P2.1, `RENDERHANDLER_PANELMEASURE` head (602-604)

Requirement row: the measure handler's resolver call gains the kind. This span stops at line 604, one line above I3's span, which is the reseat that keeps the two operations disjoint.

expected

```
function RENDERHANDLER_PANELMEASURE(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANELID = PANELROOT(ID);
```

replacement

```
function RENDERHANDLER_PANELMEASURE(ENV, ARGS) {
  var ID = String(ARGS.ID);
  var PANELID = PANELROOT(ID, ARGS.KIND);
```

Delta 0.

## I5 — P1, the resolver (585-591)

Requirement row: the whole function is replaced, so no part of the old body survives; the replacing text declares the form table above the resolver in the same statement group; the loop's first turn is the bare id, preserving the pre-image's order for every kind whose forms are `['-panel']`.

expected

```
function PANELROOT(ID) {
  var DIRECT = document.getElementById(String(ID));
  if (DIRECT) return String(ID);
  var PANELID = CONTAINERSUFFIX(ID, '-panel');
  if (document.getElementById(PANELID) !== null) return PANELID;
  return String(ID);
}
```

replacement

```
var CONTAINERROOTFORMS = Object.freeze({
  panel: Object.freeze(['-panel']),
  pane: Object.freeze(['-pane', '-panel'])
});
function PANELROOT(ID, KIND) {
  var FORMS = CONTAINERROOTFORMS[String(KIND || '')] || CONTAINERROOTFORMS.panel;
  var INDEX = -1;
  while (INDEX < FORMS.length) {
    var CANDIDATE = (INDEX < 0) ? String(ID) : CONTAINERSUFFIX(ID, FORMS[INDEX]);
    if (document.getElementById(CANDIDATE) !== null) return CANDIDATE;
    INDEX = INDEX + 1;
  }
  return String(ID);
}
```

Delta +7. 991 + 1 + 7 = 999.

## Gates for this file

1 correctness — each span quoted above was read from the file as it stands in this pass.
2 syntax — `node --check` on the complete file.
3 dataflow — declaration inventory delta: +`CONTAINERROOTFORMS`, +`CONTAINERROOTKINDS`, no deletions; both are consumed inside this file only (I3 and I1 respectively).
4 contract — `PANELROOT` arity 1 → 2; its callers are I2's and I4's sites; a hypothetical third caller passing one argument falls to the `panel` row, which is the pre-image behaviour, so the arity change is backward-compatible.
