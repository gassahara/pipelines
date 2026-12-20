# DOMQUERY-COMMANDS — every accepted command, contract, spec and cookbook

Two layers are separated throughout this document.

## [FRAMEWORK INTERNALS]

Registry: js/actors/renderactorprimitives.js:1-42 DOMQUERYCOMMANDS rows (KIND, MSGTYPE,
MEMBERS, BLOCKPROPS, IDEXEMPT, REQUIREDPROPS). Compiler: js/factory/blockcompilersblocks.js
341-532 resolves string properties from declared inputs or dotted/bracket path accessors
(403-453), projects outbound CANDIDATE by DOMQUERYMESSAGEFIELDS (460-489), calls sendandawait
to RENDERACTOR (491), and wraps replies with wrapblockresult (blockcompilers.js:130-139).
Mailactor validates the payload against the message type before the handler (refusal at
mailactor.js:642). Handlers live in js/actors/renderactorhandler*.js.

## [CONSUMER ACCESSORS]

Block spec: makeblock(id, 'domquery', null, {command: {COMMAND: '<name>', properties: {...}},
inputs: [...], outputs: {...}}). Keys: command COMMAND is a DOMQUERYCOMMANDS key; properties
keys must be lowercase BLOCKPROPS keys (subset check at compile, blockcompilersblocks.js:359-
371); required properties must be non-empty literal strings (VALIDATEDOMQUERYCOMMAND); string
property values resolve from declared inputs; resolved values must satisfy the message member
type (arrays where required); outputs map receives the handler reply: one output wraps the
whole reply under its key, many outputs expect a keyed reply object.

## COMMAND TABLE (40 commands)

| command | kind | msgtype | idexempt | blockprops | required | members | notes |
|---|---|---|---|---|---|---|---|
| gethtml | getter | GETHTML | false | id | none | ID | reply wrapped by outputs |
| getvalue | getter | GETVALUE | false | id | none | ID | reply string or undefined; declare string? |
| getstyle | getter | GETSTYLE | false | id | none | ID | - |
| getposition | getter | GETPOSITION | false | id | none | ID | - |
| getlayout | getter | GETLAYOUT | false | id | none | ID | - |
| sethtml | setter | SETHTML | false | id value | value | ID VALUE | value resolveable |
| setposition | setter | SETPOSITION | false | id value | value | ID VALUE | - |
| setstyle | setter | SETSTYLE | false | id value | value | ID VALUE | - |
| setvalue | setter | SETVALUE | false | id value | value | ID VALUE | - |
| setlayout | setter | SETLAYOUT | false | id value | value | ID VALUE | - |
| toggleclass | setter | TOGGLECLASS | false | id classname force | classname | ID CLASSNAME FORCE | - |
| property | message | PROPERTY | false | id name arguments | none | ID NAME ARGUMENTS | calls EL[NAME].apply(EL, ARGUMENTS) |
| getviewport | getter | GETVIEWPORT | TRUE | (none) | none | (none) | properties must be {}; id rejected at compile |
| getscreen | getter | GETSCREEN | TRUE | (none) | none | (none) | properties {} |
| matchmedia | getter | MATCHMEDIA | TRUE | query | none | QUERY | properties query |
| getelements | getter | GETELEMENTS | false | id tagname limit | none | ID TAGNAME LIMIT | - |
| checkoverflow | getter | CHECKOVERFLOW | false | id options | none | ID OPTIONS | - |
| checkspacing | getter | CHECKSPACING | false | id options | none | ID OPTIONS | - |
| checkoverlap | getter | CHECKOVERLAP | false | id options | none | ID OPTIONS | - |
| checkscrollability | getter | CHECKSCROLLABILITY | false | id options | none | ID OPTIONS | - |
| checkcontrolledoverlay | getter | CHECKCONTROLLEDOVERLAY | false | id options | none | ID OPTIONS | - |
| correctoverflow | setter | CORRECTOVERFLOW | false | id options | none | ID OPTIONS | - |
| correctspacing | setter | CORRECTSPACING | false | id options | none | ID OPTIONS | - |
| correctoverlap | setter | CORRECTOVERLAP | false | id options | none | ID OPTIONS | - |
| correctscrollability | setter | CORRECTSCROLLABILITY | false | id options | none | ID OPTIONS | - |
| correctcontrolledoverlay | setter | CORRECTCONTROLLEDOVERLAY | false | id options | none | ID OPTIONS | - |
| rewritestyleattrs | setter | REWRITESTYLEATTRS | false | id rules axes | rules | ID RULES AXES | RULES MUST resolve to array (empty allowed); AXES array; non-array rules fails mailactor before handler |
| consolidatestyles | setter | CONSOLIDATESTYLES | false | id safeprops | none | ID SAFEPROPS | - |
| panelayout | setter | PANELAYOUT | false | id stack rect against relation viewport force | none | ID STACK RECT AGAINST RELATION VIEWPORT FORCE | stack 'row' or 'column'; viewport from getviewport object; rect explicit geometry (`height: 'viewport'` fills the viewport); against + relation (`below` | `beside` | `inside` | `over`) |
| palettegenerate | message | PALETTEGENERATE | false | id ruleset overrides | none | ID RULESET OVERRIDES | ruleset MUST be function or non-empty resolveable string (compile 344-350, runtime 423-425); returns PALETTE wrapped |
| optimizecontrast | setter | OPTIMIZECONTRAST | false | id themestyles options | none | ID THEMESTYLES OPTIONS | optional members omitted |
| optimizeharmony | setter | OPTIMIZEHARMONY | false | id themestyles options | none | ID THEMESTYLES OPTIONS | - |
| optimizetextvisibility | setter | OPTIMIZETEXTVISIBILITY | false | id themestyles options | none | ID THEMESTYLES OPTIONS | - |
| optimizebuttonvisibility | setter | OPTIMIZEBUTTONVISIBILITY | false | id themestyles options | none | ID THEMESTYLES OPTIONS | - |
| verifycontrast | getter | VERIFYCONTRAST | false | id minratio | none | ID MINRATIO | minratio number e.g. 4.5 |
| verifytextvisibility | getter | VERIFYTEXTVISIBILITY | false | id | none | ID | - |
| verifybuttonvisibility | getter | VERIFYBUTTONVISIBILITY | false | id | none | ID | - |
| verifyharmony | getter | VERIFYHARMONY | false | id options | none | ID OPTIONS | - |
| checkfocusvisibility | getter | CHECKFOCUSVISIBILITY | false | id | none | ID | - |
| relayout | message | RELAYOUT | false | id options viewport | none | ID OPTIONS VIEWPORT | neither used as domquery in astro nor required |

Member value types beyond REWRITESTYLEATTRS.RULES are specified by the message type schema
(`per schema`); this document states names and fails observed so far.

## REFUSAL CATALOGUE

- `[DOMQUERY] block "<id>" unknown COMMAND: <cmd>` — blockcompilersblocks.js:355.
- `[DOMQUERY] block "<id>" command "<cmd>" rejects property "<prop>"; accepted: <list>` — 366.
- `DOMQUERY: block "<id>" requires command.properties` / `requires command.properties.id` /
  `requires command.properties.<required>` — typesystem.js:339-378 + VALIDATEDOMQUERYCOMMAND.
- `[DOMQUERY] palettegenerate block "<id>" requires command.properties.ruleset as a function or
  a non-empty resolveable string` — blockcompilersblocks.js:348-350 (compile) and 423-425
  (runtime RULESET must resolve to a function).
- `[MAILACTOR] Message validation failed for RENDERACTOR: KIND at RULES (type
  REWRITESTYLEATTRS, expected array)` — mailactor.js:642 (non-array resolved rules; handler
  never reached).
- `[DOMQUERY] unknown COMMAND: <cmd>` — blockcompilersblocks.js:458 (runtime no message type).
- `[DOMQUERY] <cmd> failed for id "<id>": ...` / response-shape corruption — 509-513, 498-507.

## REPLY WRAPPING

One declared output: wrapblockresult wraps the reply value under that key. Many outputs: the
reply must be an object carrying each key. palettegenerate: the PALETTE reply field is wrapped
(blockcompilersblocks.js:525-527).

## COOKBOOK — [CONSUMER ACCESSORS]

1 getviewport (no properties; IDEXEMPT):
```
makeblock('lay_vp', 'domquery', null, {
  command: { COMMAND: 'getviewport', properties: {} },
  outputs: { currentviewport: 'object' }
})
```
2 getvalue from a select emitted by the shell:
```
makeblock('th_get', 'domquery', null, {
  command: { COMMAND: 'getvalue', properties: { id: 'palette' } },
  outputs: { changevalue: 'string?' }
})
```
3 rewritestyleattrs GOOD (array rules + array axes):
```
makeblock('lay_apply_board', 'domquery', null, {
  command: { COMMAND: 'rewritestyleattrs', properties: { id: 'scpanel-panel', rules: 'stylerules', axes: 'boardaxes' } },
  inputs: ['stylerules', 'boardaxes'],
  outputs: {}
})
```
4 rewritestyleattrs axes-only (empty array rules from a fn producer):
```
blocks.push(makeblock('rl_empty', 'fn', function (inputs) { return { emptyrules: [] }; },
  { inputs: [], outputs: { emptyrules: 'array' } }));
blocks.push(makeblock('rl_apply', 'domquery', null, {
  command: { COMMAND: 'rewritestyleattrs', properties: { id: 'scpanel-panel', rules: 'emptyrules', axes: 'boardaxes' } },
  inputs: ['emptyrules', 'boardaxes'],
  outputs: {}
}));
```
5 rewritestyleattrs BAD (layout rules object passed as rules): fails before handler:
```
// property rules resolves to an object such as boardrules => MAILACTOR refusal
// [MAILACTOR] Message validation failed for RENDERACTOR: KIND at RULES
// (type REWRITESTYLEATTRS, expected array)
```
6 setvalue with resolved input:
```
makeblock('set_name', 'domquery', null, {
  command: { COMMAND: 'setvalue', properties: { id: 'username', value: 'changevalue' } },
  inputs: ['changevalue'], outputs: {}
})
```
7 toggleclass:
```
makeblock('mark_ready', 'domquery', null, {
  command: { COMMAND: 'toggleclass', properties: { id: 'nav', classname: 'ready', force: 'true' } },
  outputs: {}
})
```
8 panelayout (input-resolved viewport, rect at viewport height):
```
makeblock('laypanel', 'domquery', null, {
  command: { COMMAND: 'panelayout', properties: { id: 'scpanel-panel', stack: 'column', viewport: 'currentviewport', rect: { height: 'viewport' } } },
  inputs: ['currentviewport'], outputs: { panelayoutreport: 'object' }
})
```
9 consolidatestyles:
```
makeblock('lay_consolidate', 'domquery', null, {
  command: { COMMAND: 'consolidatestyles', properties: { id: 'approot' } },
  inputs: [], outputs: {}
})
```
10 verifycontrast:
```
makeblock('verify_contrast', 'domquery', null, {
  command: { COMMAND: 'verifycontrast', properties: { id: 'approot', minratio: 4.5 } },
  inputs: [], outputs: { verifycontrast: 'object' }
})
```
11 palettegenerate with ruleset function:
```
makeblock('lay_palette', 'domquery', null, {
  command: { COMMAND: 'palettegenerate', properties: { id: 'approot', overrides: 'paletteoverrides',
    ruleset: function (overrides) { return { name: 'dark', rules: [] }; } } },
  inputs: ['paletteoverrides'], outputs: { paletteapplied: 'object' }
})
```
12 getviewport with id must NOT be written:
```
// makeblock(..., { properties: { id: 'approot' } }) -> rejects property "id"; accepted:
// (IDEXEMPT true; properties must be {})
```
13 sethtml resolved value:
```
makeblock('lay_board', 'domquery', null, {
  command: { COMMAND: 'sethtml', properties: { id: 'board', value: 'htmlvalue' } },
  inputs: ['htmlvalue'], outputs: {}
})
```
14 property message command:
```
makeblock('focus_board', 'domquery', null, {
  command: { COMMAND: 'property', properties: { id: 'board', name: 'focus', arguments: [] } },
  inputs: [], outputs: {}
})
```
15 relayout message (if ever used):
```
makeblock('relayout_cmd', 'domquery', null, {
  command: { COMMAND: 'relayout', properties: { id: 'scpanel-panel' } },
  outputs: {}
})
```
