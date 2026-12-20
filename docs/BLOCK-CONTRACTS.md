# BLOCK-CONTRACTS — block contracts and type-spec reference

Searchable reference for block outputs/returns type specs and enforcement. Keyword index:
type spec, nullable, '?', any, string, number, boolean, object, array, function, callable,
response shape violation, missing output, mapoutputs, capsule, fnencapsulation, outputs,
returns, enforcement matrix, block type index, pipeline declaration index.

## READ THIS FIRST

Two separate things are documented here. Part A is what the framework runtime actually does.
Part B is what it enforces and where. Part C is the authoring standard for astro pipelines.
When Part A and Part C differ (boolean, function), Part A is truth and Part C is the rule.

## PART A — RUNTIME PARSER (MATCHESTYPES, js/factory/fnblock.js:265-274)

Grammar: a type spec is a string `name` with an optional trailing `?`.
Tests in source order:
- line 267: `var OPTIONAL = SPEC.charAt(SPEC.length - 1) === '?';`
- line 269: `if (VALUE === undefined || VALUE === null) return OPTIONAL;`
- line 270: `if (EXPECTED === 'any') return true;`
- line 271: `if (EXPECTED === 'array') return Array.isArray(VALUE);`
- line 272: `if (EXPECTED === 'object') return typeof VALUE === 'object' && VALUE !== null && !Array.isArray(VALUE);`
- line 273: `return typeof VALUE === EXPECTED;`

| name | test | non-null accepted | null / undefined | notes |
|---|---|---|---|---|
| any | line 270 | every non-null, non-undefined value | only as any? | not a substitute for a known shape |
| string | line 273 typeof | strings | only as string? | no coercion |
| number | line 273 typeof | numbers incl. NaN and Infinity | only as number? | no range check; integer is a typesystem.js schema keyword, not a type spec |
| boolean | line 273 typeof | true, false | only as boolean? | parser supports it; astro authoring uses number 0/1 |
| object | line 272 | non-null non-array objects | only as object? | excludes arrays, functions, null |
| array | line 271 | arrays | only as array? | - |
| function | line 273 typeof | functions | only as function? | never authored as an output type word; see callable |
| other word | line 273 | typeof equality match only | never with ? | unsanctioned; do not use |

Nullability rule: `?` is the ONLY nullable marker. `any` is non-optional: null and undefined are
rejected before the kind test (line 269 runs before line 270). `object?` accepts null and
plain objects; `any?` accepts every value including null; always choose the narrowest name.

Observed vocabulary (DESCRIBEOBSERVED, fnblock.js:276-281): null, undefined, array, typeof.
Messages (mapoutputs fnblock.js:283-323):
- `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed <observed>` (lines 307-316)
- `missing required output "<key>" from block result` (line 302)
- diagnostic fields: KIND response-shape-violation, KEY, EXPECTED, OBSERVED, VALUE.

Worked parse traces:
- expected any, observed null -> FAIL (line 269 returns false; line 270 never reached).
- expected object?, observed null -> PASS (line 269 returns true).
- expected object, observed array -> FAIL (line 272 excludes arrays).
- expected string, observed number -> FAIL (line 273 typeof mismatch).
- missing key, spec object? -> PASS (line 299 MATCHESTYPES(undefined, 'object?') true).
- expected any?, observed null -> PASS.

## PART B — ENFORCEMENT MATRIX

| declaration site | checker | when | failure |
|---|---|---|---|
| fnencapsulation returns | mapoutputs fnblock.js:283-323 | every capsule call (blockcompilersblocks.js:78) | RESPONSE-SHAPE-VIOLATION / missing output |
| fn outputs carrier | CCC default resultrule on label fn:<id> (evalstack.js:119-125) | every fn block return | CCC:TYPEVIOLATION return value failed type check (evalstack.js:107) |
| block outputs carrier | pipelinecompilers.js:389-413 | after element settles | block "<id>" declared outputs [...] but returned <kind>; single missing key wraps object; only defined keys copied |
| fn outputs types | none (compilefnblock fnblock.js:590-621) | - | specs declarative; shape enforced by carrier |
| io outputs | none (wrapblockresult blockcompilers.js:130-139) | - | declarative only |
| writer outputs | none (writer requires result.id and result.html) | - | declarative |
| domquery outputs | command reply contract | reply mapping | domquery errors |
| domquery message members | DOMQUERYCOMMANDS MEMBERS + message type structure (mailactor.js:642) | every sendandawait in domquery (blockcompilersblocks.js:491) | [MAILACTOR] Message validation failed for RENDERACTOR: KIND at <member> (type <TYPE>, expected <kind>) |
| animation outputs | key presence only for startname (blockcompilersanimation.js:88; env write :319) | compile / props | `block "<id>" declares startname "<name>" but its outputs do not` |
| container outputs | CONTAINEROUT keys (blockcompilerscontainers.js:137-153) | runtime | engine / panel errors |
| ascilayout / layoutrectify / legibilityaudit | own compilers | runtime | own refusal strings |
| typesystem validateexplicitblockcontract (typesystem.js:406-433) | inputs/deps/outputs object shape only | validation | EXPLICIT CONTRACT errors |

## PART C — AUTHORING STANDARD

- Use only string, number, object, array, plus `?` exactly when the value can be null or undefined.
- Narrowest name: `object?` for record-or-null (e.g. session), `string?` for storage reads,
  `number?` for coordinates; never `any` for a known shape.
- Flags are number 0/1 (do not author boolean specs). Framework-owned contracts (e.g.
  ascilayout `asciimeasured` declared boolean by blockcompilersascii.js) keep their names.
- Never author `function` as an output type word. Encapsulated functions travel as the
  fnencapsulation capsule object (declared `object`). Animation startname outputs use the
  presence-only marker `callable`: the compiler checks only that the output key exists
  (blockcompilersanimation.js:88) and writes a function into env (:319).
- fn blocks return an object carrier: a keyed object {key: value} for every declared output
  (primitives MUST be keyed); a single object-valued output may be the object itself (wrapped
  by pipelinecompilers.js:403-406). Arrays and primitives are not carriers; CCC rejects them.
- rewritestyleattrs rules must resolve to a styler rule array (empty array allowed) and axes to an axis rule array; never pass the layout rules object as rules (mailactor validates RULES array before the handler).
- Checklist: for each key ask null? undefined? array? object? number? string?; write the spec;
  check every return branch; fn returns object carrier; match fnencapsulation returns keys;
  include animation startname.

## PART D — BLOCK CONTRACT INDEX

| type | compiler | inputs | properties | outputs | enforcement |
|---|---|---|---|---|---|
| fn | blockcompilersblocks.js | declared inputs | none | object carrier; keyed {key:value} for primitives; single object output may be the object (wrapped) | CCC object rule + carrier check; type specs declarative |
| io | blockcompilersblocks.js | declared inputs | none | bare one output / keyed many | declarative |
| writer | blockcompilersblocks.js | declared inputs | targetlabel replace | result id and html | result shape checked |
| canonical | blockcompilersblocks.js | declared inputs | none | values array | canonical converter |
| domquery | blockcompilersblocks.js | declared inputs | command COMMAND properties | command output key | command contract + mailactor message-type validation of resolved members (RULES array, AXES array); see docs/DOMQUERY-COMMANDS.md |
| fnencapsulation | blockcompilersblocks.js | name inputs returns outputs | deps optional | one capsule object | mapoutputs on returns at call |
| panelcontainer | blockcompilerscontainers.js | declared inputs | objectname rect against relation stack parent viewport transformers | objectname panelid panelement panelobject panellayout panelsettle | CONTAINEROUT keys |
| panecontainer | blockcompilerscontainers.js | declared inputs | objectname panel stack spec viewport transformers sibling expectfollowing paneid reserve | objectname paneid panelement paneobject panecontext panecontent panelid panelayout | CONTAINEROUT keys |
| modalpanel | blockcompilerscontainers.js | declared inputs | objectname spec open closeon focus inert backdrop transformers viewport parent | objectname modalpanelid modalpanelelement modalpanelobject modalpanellayout modalpanelsettle modalparts | CONTAINEROUT keys |
| modalform | blockcompilerscontainers.js | declared inputs | objectname spec open closeon focus inert backdrop dimension bg background transformers viewport parent | objectname modalformid modalformelement modalformobject modalformlayout modalformsettle modalparts | CONTAINEROUT keys |
| paneanimation | blockcompilersanimation.js | declared inputs | id startname status completion condition motion interval timeout dwell panel parent span autostart graphic | paneanimationid paneanimationobject paneanimationreport startname | startname key presence |
| modalanimation | blockcompilersanimation.js | declared inputs | same as paneanimation | modalanimationid modalanimationobject modalanimationreport startname | startname key presence |
| animationupdate | blockcompilersanimation.js | declared inputs | id plus patch keys | animationupdateid animationupdateobject animationupdatereport | update target record |
| ascilayout | blockcompilersascii.js | design etc | id or objects design bounds cells relations | asciifield asciiobjects asciitokens asciicontainers asciirelations asciimeasured | own compiler (asciimeasured boolean framework) |
| layoutrectify | blockcompilerslayout.js | rules etc | id rules | rectifiedid rectifiedobject rectifiedcontext rectifiedrelations rectifiedreport | own compiler |
| legibilityaudit | blockcompilerslegibility.js | verify outputs | id correct | auditid auditobject auditreport | own compiler |
| api | blockcompilers.js compilehttpblock | declared inputs | route method mapping payload timeout router | declared outputs | APIACTOR contract |
| fetch | blockcompilers.js compilehttpblock | declared inputs | route method mapping payload timeout router | declared outputs | APIACTOR contract |
| triggerelement | blockcompilerstriggers.js | none | sourceid event | trigger object | trigger config |
| triggerwindow | blockcompilerstriggers.js | none | event | trigger object | trigger config |
| triggerlocation | blockcompilerstriggers.js | none | event | trigger object | trigger config |
| triggerviewport | blockcompilerstriggers.js | none | minwidthdelta minheightdelta | trigger object | trigger config |
| triggertime | blockcompilerstriggers.js | none | delay repeat | trigger object | trigger config |

## PART E — ASTRO PIPELINE DECLARATION INDEX (post K1)

| block id | stage | kind | map | declarations |
|---|---|---|---|---|
| blread | bootledger | io | outputs | rawledger string? |
| blnormalize | bootledger | fn | outputs | ledger object, drawstate object, appearance object, sessionstate object |
| sc_read | scaffold | io | outputs | user key exp ver raw string? |
| sc_now | scaffold | io | outputs | nowms number, nowiso string |
| sessiondef | scaffold | fnencapsulation | returns | state string, reason string, session object? |
| sc_sessioncall | scaffold | fn | outputs | sessstate string, sessreason string, sesssession object? |
| sc_normalize | scaffold | fn | outputs | ledger, drawstate, appearance, sessionstate objects |
| sc_write | scaffold | io | outputs | wrote number (1/0) |
| sc_specs | scaffold | fn | outputs | modalspec object, modalopen object |
| sc_mould | scaffold | fn | outputs | ledger object, drawstate object |
| scpanel | scaffold | panelcontainer | outputs | boardmainpanel, panelid, panelement, panelobject, panellayout, panelsettle |
| lay_tables | layout | fn | outputs | drawings array, ornamentrules array |
| lay_design | layout | fn | outputs | designsheet string |
| lay_vp | layout | domquery | outputs | currentviewport object |
| drawdef | layout | fnencapsulation | returns | drawing object |
| resolvedef | layout | fnencapsulation | returns | stylerules array, styleruleaxes array, layoutrules object, paletterules array, drawing object |
| lay_derive | layout | fn | outputs | boardrules object, boardaxes array |
| lay_gap | layout | fn | outputs | layoutgap number |
| layrect | layout | layoutrectify | outputs | rectifiedid string, rectifiedobject object, rectifiedcontext array, rectifiedrelations array, rectifiedreport object |
| laylegibility | layout | legibilityaudit | outputs | auditid string, auditobject object, auditreport object |
| layascii | layout | ascilayout | outputs | asciifield object, asciiobjects array, asciitokens array, asciicontainers array, asciirelations object, asciimeasured boolean (framework) |
| lay_verdict | layout | fn | outputs | layoutverdict object |
| verdictdef | layout | fnencapsulation | returns | layoutverdict object |
| th_get | theme stages | domquery | outputs | changevalue string? |
| th_persist | theme stages | io | outputs | wrote number (1/0) |
| rl_guard | relayout | fn | outputs | relayoutok number (1/0), currentviewport object |
| rl_persist | relayout | io | outputs | wrote number (1/0) |
| cl_fields | statusclock | fn | outputs | statusrow object |
| clockdef | statusclock | fnencapsulation | returns | clockhtml string |
| au_health | auth | io | outputs | health object |
| au_verdict | auth | fn | outputs | doorverdict object |
| au_persist | auth | io | outputs | wrote number (1/0) |
| si_spec | site | fn | outputs | sitespec object, modalopen object |
| ev_geolocate_io | ev_geolocate | io | outputs | geolat number?, geolon number?, geoerror string |
| ev_geolocate_persist | ev_geolocate | io | outputs | wrote number (1/0) |
| astroanim* | animations | paneanimation | outputs | id string, object object, report object, startname callable |
| astroanimmodal | animations | modalanimation | outputs | id string, object object, report object, startmodal callable |

## PART F — MESSAGE AND REFUSAL CATALOGUE

- `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed <observed>` — fnblock.js:307-316.
- `missing required output "<key>" from block result` — fnblock.js:302.
- `mapoutputs: rawresult must be an object` — fnblock.js:284-286.
- `[CCC:TYPEVIOLATION] return value failed type check` — evalstack.js:107 (default fn: label rule, evalstack.js:119-125).
- `block "<id>" declared outputs [...] but returned <kind>` — pipelinecompilers.js:393-401.
- `[fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>` — blockcompilersblocks.js:90-92.
- `block "<id>" declares startname "<name>" but its outputs do not` — blockcompilersanimation.js:89-90.
- `[DOMQUERY] block "<id>" unknown COMMAND: <cmd>` — blockcompilersblocks.js:355.
- `[DOMQUERY] block "<id>" command "<cmd>" rejects property "<prop>"; accepted: <list>` — blockcompilersblocks.js:366.
- [MAILACTOR] Message validation failed for RENDERACTOR: KIND at RULES (type REWRITESTYLEATTRS, expected array) — mailactor.js:642 (non-array resolved rules; handler never reached).
- `[PANEL] block "<id>" must declare objectname as a non-empty string` — blockcompilerscontainers.js:82.
- `[ASCII] ...` refusals — blockcompilersascii.js.
- `[LAYOUT] ...` refusals — blockcompilerslayout.js.
- `[trigger:<kind>] <reason>` — blockcompilerstriggers.js.

## PART G — CROSS-REFERENCES

docs/DEV-LANGUAGE.md (type spec grammar), docs/COMPILER-PIPELINE.md (enforcement),
docs/BLOCK-DISCIPLINE.md (arms and commands), docs/ASCII-LAYOUT.md (ascii outputs),
docs/ANIMATION-BLOCKS.md (startname marker), docs/PIPELINE-AUTHORING.md (authoring checklist),
docs/STYLE-WALKER.md, docs/TRANSFORMATIONS.md and docs/DOMQUERY-COMMANDS.md (all 40 domquery commands, contracts, cookbook).
