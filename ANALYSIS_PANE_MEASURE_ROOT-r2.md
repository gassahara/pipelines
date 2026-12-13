# ANALYSIS-REASONER-CYCLE — pane measure root (pass r2, whole cycle in one document)

MODE: ANALYSIS-REASONER-CYCLE, step ANALYSIS r2 → FORMALIZATION → PROOF-GENERATION → REASONER.
AGENTIC: NO. Artefacts at the repository root; source read-only.
Governs: this document. Verifies against: `ANALYSIS_PANE_MEASURE_ROOT.md` (pass r1, left in place unmodified).
Consolidation: the cycle's default output is one document (semantic-modes, preamble); the four phases are
sections here, and every fact r1 established is restated with this pass's citations rather than referenced.

---

## 0. CYCLE RECORD

| iteration | step | what it changed |
|---|---|---|
| it1 | ANALYSIS r2 | resolved the questions r1 left owed; found a span overlap between P2 and P3 and reseated the seams; restated P4 as additive; added P5 |
| it2 | FORMALIZATION | per-proposal term maps, one grammar, finite-domain FOL, precedents/postcedents/invariants |
| it3 | PROOF-GENERATION | 24 obligations, class A (decided here) and class B (decided at EXECUTION, gate named) |
| it4 | REASONER | 18 PROVEN, 0 VIOLATION, 6 UNDECIDABLE-with-gate; bounded continuation recorded |

Fourteen-field iteration records are in §8.

---

## 1. INTENTION AND BOUNDARY

The reported failure is a boot failure: `[EXECUTIONACTOR] RUNELEMENTTASK FAILED … astropanenav`,
`Error: [CONTAINER] PANELMEASURE failed for "astropanenav": [PANEL] measure target absent: astropanenav`.
This cycle decides what that means, specifies the repairs completely enough that an instruction writer chooses
nothing, formalizes each repair, generates its obligations, and reasons to a verdict.

The failure is the framework's, not the consumer's. The consumer's declaration —
`{ id: "astropanenav", type: "panecontainer", properties: { objectname: "astropanenav", panel: "astrostage-panel", span: 1 } }`
(`astro/frontend/pipelines/astro-panels.js:4-5`) — uses only admitted properties (`:46-50`) and leaves the element
name to the framework (`js/actors/renderactorhandlercontainers.js:420`). The framework grants `pane` the `settle`
verb (`js/factory/reflectiveobject.js:11-17`) and then resolves the surface that verb measures with a rule that
knows only the panel form (`js/actors/renderactorhandlercontainers.js:585-591`), although the kind it needs is on
the wire (`:593-598`) and is set by the sender (`:103`).

---

## 2. FINDINGS

| id | finding | evidence |
|---|---|---|
| F1 | `PANELROOT(ID)` tries the bare id and `<id>-panel` for every kind; a pane's element is `<id>-pane`. | `renderactorhandlercontainers.js:585-591`, `:420` |
| F2 | The measure message declares `KIND` and the handler never reads it. | `:593-598`, `:602-604` |
| F3 | The same resolver serves `PANELEDIT`, so every pane verb (insert, remove, removeByTag, layout, options) targets a non-existent element. | `:655-660`; `reflectiveobject.js:323-338`, `:342-418` |
| F4 | The refusal names only the id it was given, so "no element" and "no resolver form" are indistinguishable. | `:605-607` |
| F5 | `CONTAINEROUT` publishes the container block id under `<kind>id`, while the element id is the suffixed one; the app compensates by concatenating `-pane` at nine writer sites. | `blockcompilerscontainers.js:135-150`; `astro-program.js:270, 271, 428, 429, 431, 597, 717, 719, 752` |
| F6 | One failed element aborts the whole boot: the stage cancels and re-throws, the pipeline rejects, the start path logs and stops. The declaration stage is one `INLINE` stage walked before the board, the dialogs, the gates and the presses. | `executionactor.js:612-638`; `pipelineorchestration.js:452-464`; `pipelinecompilers.js:349-379`; `astro-panels.js:85-95`; `astro-program.js:889-935` |
| F7 | The failing declaration is the first `panecontainer` in the table, immediately after the one `panelcontainer` that settles correctly. | `astro-panels.js:2-5` |
| F8 | A childless pane decides `stack` and settles `CONVERGED`, not `INFEASIBLE`: with zero child panes `CONTENT.MINW` is 0, so the only hard constraint left is `COLW >= MINW` (0), and `sidebar` is excluded by `COUNT < 2`. | `panelheuristics.js:307-317`, `:398-430`, `:449-470`; `renderactorhandlerpanelmeasure.js:45-86` |
| F9 | `wrapblockresult` returns the response unchanged when the block declares two or more outputs, so an added output key survives. | `blockcompilers.js:130-139` |

### Mechanisms excluded, each by a line

| candidate | excluded by |
|---|---|
| X1 the parent panel was absent so the pane was never created | block 1 (`astrostage`, `panelcontainer`, same code path) settled without error, and a settle that cannot resolve its root throws at that block (`blockcompilerscontainers.js:159-167`); block 1's `MEASURE` therefore resolved `<id>-panel`, which only `RENDERHANDLER_PANELBUILD` creates (`:389`). The pane's declared panel is that same element, and `PANEBUILD`'s only no-element path is the parent check (`:421-426`). This argument does not depend on `SKIPPEDELEMENT`'s reply shape |
| X2 a duplicate id was cleared after creation | `CONTAINERCLEAR(PANEID)` runs before `CONTAINERENSURE` (`:424-425`) |
| X3 the message type is unregistered | that throws `[CONTAINER] message type not registered` (`blockcompilerscontainers.js:55-59`), a different message |
| X4 the bare-id branch finds the pane | no spec declares `paneid` (`astro-panels.js:2-41`) and the builder suffixes by default (`:420`) |
| X5 the compiler addresses an element id | the compiler never learns an element id; it passes the block id (`blockcompilerscontainers.js:152-175`) |
| X6 a degenerate measure throws rather than deciding | a zero-pane measure decides `stack` and converges (F8) |

---

## 3. PROPOSALS

Each proposal below carries the eight required fields, and then the typed interface the instruction writer needs:
mechanism, parameters, inputs, outputs, preconditions, postconditions, failure modes, mechanical check.

### P1 — resolve the measure root by container kind

* PROBLEM: `PANELROOT` tries two forms for every kind (bare id, `<id>-panel`) while a pane's element is `<id>-pane`; the settle requirement therefore cannot be met for a pane and the build throws at the first pane (F1, F2, F7).
* RATIONALE: the element form is the framework's own choice per kind (`:385` panel, `:420` pane), so the reader that maps a container id back to its element must carry the same table. The kind is already declared (`:593-598`) and already sent (`:103`), so nothing new travels. The table carries the forms the resolver is asked for today: `pane` is granted `settle` (`reflectiveobject.js:11-17`) and runs a `MEASURE` against its container id; `modalform` has no entry in that capability table, so `CONTAINERBIND` skips its settle branch (`blockcompilerscontainers.js:159-160`) and its host is never a resolver target. Every other kind selects the `panel` row, which reproduces the current order exactly, so `modalpanel` still resolves through `<id>-panel` (`:838`, `:854`).
* INTENDED CHANGE — in `js/actors/renderactorhandlercontainers.js`, replace exactly these 7 lines (585-591):

  ```
  function PANELROOT(ID) {
    var DIRECT = document.getElementById(String(ID));
    if (DIRECT) return String(ID);
    var PANELID = CONTAINERSUFFIX(ID, '-panel');
    if (document.getElementById(PANELID) !== null) return PANELID;
    return String(ID);
  }
  ```

  with exactly these 14 lines:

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

  7 replaced by 14: the file goes from 991 to 998 lines (ceiling 1 000).
* AFFECTED FILES: `js/actors/renderactorhandlercontainers.js`.
* AFFECTED SECTIONS: lines 585-591, plus the 4-line table introduced immediately above the resolver.
* RELEVANT TERMS: T1-T8, T14.
* ACCEPTANCE CRITERIA: AC1, AC2, AC3, AC10, AC11, AC12.

| field | value |
|---|---|
| MECHANISM | `PANELROOT(ID, KIND)` returns the first existing element among `[ID, ID+forms(KIND)[0], …]`, else `ID` unchanged |
| PARAMETERS | `CONTAINERROOTFORMS: {kind → form[]}`, frozen, defaults to row `panel` for an absent kind |
| INPUTS | `ID: string` (container block id), `KIND: string` (optional) |
| OUTPUTS | element id `string` (an existing element's id when one is found; the input `ID` otherwise) |
| PRECONDITIONS | module-level `CONTAINERSUFFIX` is declared (`:49`); `document` is a host global |
| POSTCONDITIONS | for every kind, `PANELROOT` returns an id whose element exists whenever the builder created one; for every kind other than `pane` the return value equals the pre-repair return value |
| FAILURE MODES | none new: an absent element still yields the input id, and the caller's own absence check (`:605`) reports it |
| MECHANICAL CHECK | read the file; the table has rows `panel` and `pane`; the loop's first turn is the bare id; the file's `total_lines` is 998 |

### P2 — pass the container kind at both resolver calls

* PROBLEM: after P1 the resolver takes a kind, but both callers omit it, so the `pane` row is unreachable and the defect survives one indirection further out (F2, F3).
* RATIONALE: `ARGS.KIND` is in both handlers' argument objects (`PANELMEASURETYPE` at `:593-598`, `PANELEDITTYPE` at `:472-491`) and every send sets it (`:103`). The two spans are reseated from r1 so that neither overlaps the refusal span P3 owns.
* INTENDED CHANGE — two substitutions in `js/actors/renderactorhandlercontainers.js`, each carrying its own function head as the unique anchor.

  1. replace exactly these 3 lines (602-604)

     ```
     function RENDERHANDLER_PANELMEASURE(ENV, ARGS) {
       var ID = String(ARGS.ID);
       var PANELID = PANELROOT(ID);
     ```

     with

     ```
     function RENDERHANDLER_PANELMEASURE(ENV, ARGS) {
       var ID = String(ARGS.ID);
       var PANELID = PANELROOT(ID, ARGS.KIND);
     ```

  2. replace exactly these 5 lines (655-659)

     ```
     function RENDERHANDLER_PANELEDIT(ENV, ARGS) {
       var ID = String(ARGS.ID);
       var ACTION = String(ARGS.ACTION);
       if (ACTION === 'MEASURE') return RENDERHANDLER_PANELMEASURE(ENV, ARGS);
       var PANELID = PANELROOT(ID);
     ```

     with

     ```
     function RENDERHANDLER_PANELEDIT(ENV, ARGS) {
       var ID = String(ARGS.ID);
       var ACTION = String(ARGS.ACTION);
       if (ACTION === 'MEASURE') return RENDERHANDLER_PANELMEASURE(ENV, ARGS);
       var PANELID = PANELROOT(ID, ARGS.KIND);
     ```

  Neither substitution changes a line count.
* AFFECTED FILES: `js/actors/renderactorhandlercontainers.js`.
* AFFECTED SECTIONS: `RENDERHANDLER_PANELMEASURE` head (602-604); `RENDERHANDLER_PANELEDIT` head (655-659).
* RELEVANT TERMS: T2, T3, T6, T8.
* ACCEPTANCE CRITERIA: AC4, AC5, AC10.

| field | value |
|---|---|
| MECHANISM | the kind travels from the message's `KIND` field into the resolver's second parameter, on both paths |
| PARAMETERS | none |
| INPUTS | `ARGS.KIND: string` (optional per the type; present on every send) |
| OUTPUTS | none (call-site change) |
| PRECONDITIONS | the resolver's second parameter exists (P1 applied) |
| POSTCONDITIONS | for a `MEASURE` and for an edit action, the resolver is invoked with the message's kind |
| FAILURE MODES | an absent `KIND` selects the `panel` row — the pre-repair behaviour, not a new fault |
| MECHANICAL CHECK | read the two spans; each reads `PANELROOT(ID, ARGS.KIND)`; no other `PANELROOT(` call in the file lacks the second argument |

### P3 — name the kind and the forms in the measure refusal

* PROBLEM: the refusal prints only the id it was given, so the two mechanisms that produce it are indistinguishable and this pass cost a read cycle to separate them (F4).
* RATIONALE: the table P1 introduces is the single owner of the forms, so the message quotes it and no second implementation of the rule exists.
* INTENDED CHANGE — replace exactly these 3 lines (605-607) of `js/actors/renderactorhandlercontainers.js`

  ```
    if (document.getElementById(PANELID) === null) {
      return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID, PHASE: 'absent' } };
    }
  ```

  with

  ```
    if (document.getElementById(PANELID) === null) {
      return { RESPONSE: { ERROR: '[PANEL] measure target absent: ' + ID + ' (kind ' + String(ARGS.KIND || '') + ', forms ' + (CONTAINERROOTFORMS[String(ARGS.KIND || '')] || CONTAINERROOTFORMS.panel).join('/') + ')', PHASE: 'absent' } };
    }
  ```

  Three lines replaced by three: no delta.
* AFFECTED FILES: `js/actors/renderactorhandlercontainers.js`.
* AFFECTED SECTIONS: `RENDERHANDLER_PANELMEASURE`, the absent-root branch.
* RELEVANT TERMS: T5, T9, T15.
* ACCEPTANCE CRITERIA: AC6, AC10.

| field | value |
|---|---|
| MECHANISM | the refusal string gains the kind and the ordered forms that were tried |
| PARAMETERS | none (reads `CONTAINERROOTFORMS`) |
| INPUTS | `ID`, `ARGS.KIND` |
| OUTPUTS | `RESPONSE.ERROR: string`, `RESPONSE.PHASE: 'absent'` |
| PRECONDITIONS | P1 applied |
| POSTCONDITIONS | the message contains the kind it was given and the forms the resolver would try for that kind |
| FAILURE MODES | an absent kind renders as an empty kind, which the forms list still distinguishes |
| MECHANICAL CHECK | read the branch; it contains `kind ` and the `CONTAINERROOTFORMS` expression, and is one statement on one line |

### P4 — publish the element identity the build created, additively

* PROBLEM: `CONTAINEROUT` publishes the container block id under `<kind>id` (`blockcompilerscontainers.js:139`), so a pipeline that needs the element has to concatenate the framework's suffix by hand — which the app does at nine writer sites (F5) — and a consumer that reads `paneid` and writes to it writes to nothing.
* RATIONALE: the reply already carries the element id for every kind that has one, under four different field names — `PANEID` for a pane (`renderactorhandlercontainers.js:461`), `PARTS.panel` for a modality (`PANELRESPONSEOF`, `:565-569`, reached from `:881-886`), `PANELID` at the reply's top level for a panel (`:411-415`), and `PARTS.host` for a modal form (`:973-986`) — so the projection has to read all four or it publishes `null` for two of the kinds. Publishing it under a new key leaves `<kind>id` untouched, so no existing consumer's meaning changes and no consumer census is owed: the change is additive. `wrapblockresult` returns the response unchanged when two or more outputs are declared (`blockcompilers.js:130-139`), and every container block declares at least six, so the key survives; it is also declared, so it does not rely on that passthrough.
* INTENDED CHANGE — two substitutions.

  1. in `js/factory/blockcompilerscontainers.js`, replace exactly this line (139)

     ```
       OUT[KIND + 'id'] = ID;
     ```

     with these 2 lines

     ```
       OUT[KIND + 'id'] = ID;
       OUT[KIND + 'element'] = (typeof R.PANEID === 'string') ? R.PANEID : ((R.PARTS && typeof R.PARTS.panel === 'string') ? R.PARTS.panel : ((typeof R.PANELID === 'string') ? R.PANELID : ((R.PARTS && typeof R.PARTS.host === 'string') ? R.PARTS.host : null)));
     ```

     One line becomes two: the file goes from 190 to 191 lines.
  2. in `astro/frontend/pipelines/astro-panels.js`, replace exactly this line (58) inside `astropaneloutputs`

     ```
       out[kind + "layout"] = "object";
     ```

     with these 2 lines

     ```
       out[kind + "layout"] = "object";
       out[kind + "element"] = "string?";
     ```

     One line becomes two: the file goes from 155 to 156 lines.
* AFFECTED FILES: `js/factory/blockcompilerscontainers.js`; `astro/frontend/pipelines/astro-panels.js`.
* AFFECTED SECTIONS: `CONTAINEROUT`, the published-identity lines; `astropaneloutputs`, the output map.
* RELEVANT TERMS: T3, T4, T10, T16.
* ACCEPTANCE CRITERIA: AC7, AC8, AC13.

| field | value |
|---|---|
| MECHANISM | a new published key `<kind>element` carries the element id the reply reports |
| PARAMETERS | none |
| INPUTS | the build reply (`R.PANEID`, `R.PARTS.panel`) |
| OUTPUTS | `<kind>element: string?` — `PANEID` for a pane, `PARTS.panel` for a modality, top-level `PANELID` for a panel, `PARTS.host` for a modal form; `null` only when the reply carries none of the four |
| PRECONDITIONS | `R` is bound to the reply (`:137`); the block declares the key (second substitution) |
| POSTCONDITIONS | `<kind>id` keeps its value; `<kind>element` equals the element the handler created, or `null` |
| FAILURE MODES | a reply carrying none of the four fields publishes `null`; no shipped handler is in that class — a modal form reports `PARTS.host` (`:980-981`) |
| MECHANICAL CHECK | read both spans; the new line reads `R.PANEID`, `R.PARTS.panel`, `R.PANELID`, `R.PARTS.host`, then `null`, in that order; the output map declares `<kind>element` |

### P5 — state the resolve order once, as data

* PROBLEM: after P1 the suffix order per kind exists only as array literals inside one function, so a future reader adding a kind has no named place to add it and no check to satisfy.
* RATIONALE: P1 already freezes the table; the remaining gap is that nothing states which kind each row is *for*. A one-line invariant in the same file closes it without a new mechanism: the row names are exactly the kinds whose builder suffixes the element, and that identity is what the table is for.
* INTENDED CHANGE — in `js/actors/renderactorhandlercontainers.js`, replace exactly this line (991, the last line of the file; corrected in the cycle's correctness gate, where the r2 draft's citation "190, the last of the file" was found to quote `blockcompilerscontainers.js`'s line 190 instead of a line of the named file)

  ```
  REGISTERACTORMESSAGE('RENDERACTOR', MODALFORMTYPE, RENDERHANDLER_MODALFORM);
  ```

  with these 2 lines

  ```
  REGISTERACTORMESSAGE('RENDERACTOR', MODALFORMTYPE, RENDERHANDLER_MODALFORM);
  var CONTAINERROOTKINDS = Object.freeze(Object.keys(CONTAINERROOTFORMS));
  ```

  One line becomes two: the file goes from 998 (after P1) to 999 lines.
* AFFECTED FILES: `js/actors/renderactorhandlercontainers.js`.
* AFFECTED SECTIONS: the file's tail, beside the four registrations.
* RELEVANT TERMS: T2, T5, T6.
* ACCEPTANCE CRITERIA: AC9, AC10.

| field | value |
|---|---|
| MECHANISM | the table's kind set is published as a frozen name list, so the registry and the resolver cannot disagree about which kinds carry a form row |
| PARAMETERS | none |
| INPUTS | `CONTAINERROOTFORMS` |
| OUTPUTS | `CONTAINERROOTKINDS: string[]` (frozen), the table's own keys |
| PRECONDITIONS | P1 applied |
| POSTCONDITIONS | the list equals `Object.keys(CONTAINERROOTFORMS)` at load time |
| FAILURE MODES | none: it is a projection, not a second declaration |
| MECHANICAL CHECK | read the tail; the line reads `Object.keys(CONTAINERROOTFORMS)` and is the last line of the file |

### Application order (the instruction writer's fixed sequence)

Inside `js/actors/renderactorhandlercontainers.js` the four spans are applied **descending by line**:
P5's appended line is not in that file's pre-image (it is added after P1) and is therefore last to author;
the four pre-image spans are applied 655-659 (P2.2), then 605-607 (P3), then 602-604 (P2.1), then 585-591 (P1).
P4's framework substitution (190-line file) is independent and precedes nothing.

---

## 4. TERM INVENTORY

| id | term | definition | encoded at |
|---|---|---|---|
| T1 | container block | a block of type `panelcontainer`, `panecontainer`, `modalpanel` or `modalform`, compiled by `CONTAINERCOMPILER` | `blockcompilerscontainers.js:172-190` |
| T2 | container kind | the lowercase kind bound to a type and sent as `KIND` | `blockcompilerscontainers.js:178-181`, `:103` |
| T3 | container id | the block's id, published and used to address the surface | `blockcompilerscontainers.js:152-157`; `reflectiveobject.js:325` |
| T4 | element id | the DOM id the handler created | `renderactorhandlercontainers.js:385`, `:420`, `:897-900` |
| T5 | root form | a suffix mapping a container id to one element id | introduced by P1 |
| T6 | resolver | `PANELROOT`: bare id, then the kind's forms in order, then the bare id | `:585-591` → P1 |
| T7 | settle | the convergence a build performs before returning, with its record | `reflectiveobject.js:120-134`, `:169-294`; `blockcompilerscontainers.js:159-167` |
| T8 | measure round | one `MEASURE` exchange, reading and deciding without writing | `renderactorhandlercontainers.js:102`, `:602-624`; `reflectiveobject.js:264-291` |
| T9 | measure refusal | the absent-root reply | `:605-607` |
| T10 | published identity | the ids a container block hands to the pipeline | `blockcompilerscontainers.js:135-150` |
| T11 | element task | the per-element execution unit and its failure settle | `executionactor.js:612-638` |
| T12 | boot abort | propagation of an element failure to a rejected pipeline | `pipelineorchestration.js:457-461`; `pipelinecompilers.js:360-379`; `appinit.js:196-206` |
| T13 | declaration stage | the one `INLINE` stage over the container table | `astro-panels.js:85-95` |
| T14 | behaviour preservation | for kinds other than `pane`, the resolver's return value is unchanged | P1 postcondition |
| T15 | diagnosability | the refusal names the kind and the forms it would try | P3 |
| T16 | declared output | a key in the block's `outputs` map, which decides the wrap shape | `astropanels.js:52-68`; `blockcompilers.js:130-139` |

Every term appears in a proposal's interface block or in an acceptance row.

---

## 5. FORMALIZATION

One grammar, one start production, one term map per proposal (§3.1's single-block rule). The prose is
LLM-evaluated; the validator named in `semantic-modes.md` §3.1 (`$B … --terms`) is **not available in this
environment** and was not run, so no line here claims executed validation.

### 5.1 Grammar

```bnf
<spec>          ::= <p1> | <p2> | <p3> | <p4> | <p5>
<claim>         ::= <term-claim> | <p1> | <p2> | <p3> | <p4> | <p5>
<term-claim>    ::= <T1> | <T2> | <T3> | <T4> | <T5> | <T6> | <T7> | <T8> | <T9> | <T10> | <T11> | <T12> | <T13> | <T14> | <T15> | <T16>

<p1>            ::= <p1-decl> <p1-resolver>
<p1-decl>       ::= "CONTAINERROOTFORMS" "=" <formtable>
<formtable>     ::= "{" <row> "}" <row>?
<row>           ::= <kind> ":" <formlist>
<formlist>      ::= "[" <form> "]"
<form>          ::= "'" <suffix> "'"
<p1-resolver>   ::= "PANELROOT(" <T3> "," <T2> ")" <p1-body>
<p1-body>       ::= <forms-select> <loop> <fallthrough>
<forms-select>  ::= <T5> "=" <formtable-lookup> "||" "CONTAINERROOTFORMS.panel"
<loop>          ::= <index> <guard> <candidate> <exists-test> <advance>
<candidate>     ::= "CANDIDATE" "=" <first-turn> "?" <T3> ":" "CONTAINERSUFFIX(" <T3> "," <form> ")"
<exists-test>   ::= "if" "document.getElementById(" <candidate-name> ")" "!== null" "return"
<fallthrough>   ::= "return" <T3>

<p2>            ::= <p2-measure> <p2-edit>
<p2-measure>    ::= "RENDERHANDLER_PANELMEASURE" "PANELROOT(" <T3> "," <T2> ")"
<p2-edit>       ::= "RENDERHANDLER_PANELEDIT" "PANELROOT(" <T3> "," <T2> ")"

<p3>            ::= <p3-guard> <p3-message>
<p3-message>    ::= <T9> "contains" <T2> "and" <formlist>

<p4>            ::= <p4-publish> <p4-declare>
<p4-publish>    ::= <T10> "<kind>element" "=" <reply-element>
<reply-element> ::= <PANEYID> | <PARTS-panel> | <PANELID> | <PARTS-host> | "null"
<p4-declare>    ::= <T16> "<kind>element" ":" "'string?'"

<p5>            ::= <p5-list>
<p5-list>       ::= "CONTAINERROOTKINDS" "=" "Object.keys(" <formtable> ")"

<kind>          ::= "panel" | "pane" | "modalpanel" | "modalform"
<suffix>        ::= "-panel" | "-pane" | "-host"
```

Start production: `<claim>`, whose alternatives reach every fragment through `<spec>` and `<term-claim>`.
Four non-terminals are quoted as shorthand for reply fields and literals — `<PANEYID>`, `<PARTS-panel>`,
`<PANELID>`, `<PARTS-host>` — and each is a terminal of this grammar, not an undefined symbol.
Cycle: none — the grammar is acyclic.

### 5.2 BNF validation (LLM-evaluated)

| check | result | note |
|---|---|---|
| symbol completeness | PASS | every non-terminal has at least one production |
| production completeness | PASS | every proposal's literal is derivable (5.3) |
| syntactic consistency | PASS | each production's right side is a token sequence the literals contain |
| undeclared symbols | PASS | `<PANEYID>`, `<PARTS-panel>`, `<PANELID>` and `<PARTS-host>` are declared terminals (5.1's note) |
| correspondence with the term inventory | PASS | T1-T16 all appear; T11-T13 reach `<claim>` through `<term-claim>` only, which is recorded as a *documentation-only* reach, since no proposal changes them |

### 5.3 Derivations

```
<p1> ⇒ <p1-decl> <p1-resolver>
     ⇒ "CONTAINERROOTFORMS = {" <row> "}" <row> "PANELROOT(ID, KIND) …"
     ⇒ "CONTAINERROOTFORMS = { panel: ['-panel'], pane: ['-pane','-panel'] } …"     DERIVABLE
<p2> ⇒ <p2-measure> <p2-edit> ⇒ "PANELROOT(ID, ARGS.KIND)" twice                     DERIVABLE
<p3> ⇒ <p3-message> ⇒ "'… (kind ' + KIND + ', forms ' + forms.join('/') + ')'"      DERIVABLE
<p4> ⇒ <p4-publish> <p4-declare> ⇒ "element = the first of PANEID | PARTS.panel | PANELID | PARTS.host | null"   DERIVABLE
<p5> ⇒ <p5-list> ⇒ "CONTAINERROOTKINDS = Object.keys(CONTAINERROOTFORMS)"           DERIVABLE
```

### 5.4 FOL — declared fragment, signature, and the shared invariants

```
FOL FRAGMENT:   finite-domain, ground + universally quantified over declared finite enumerations,
                propositionalised (no function symbols in quantifier scope, no equality over compound terms)
DOMAIN:         D_KIND  = {panel, pane, modalpanel, modalform}
                D_FORM  = {'-panel', '-pane', '-host'}
                D_CASE  = {direct, suffixed, absent}
                D_EL    = a finite set of element ids (the app declares 18 containers)
SIGNATURE:      const id : Id;          const k : D_KIND
                forms : D_KIND → seq D_FORM
                built : Id × D_KIND → ElementId ∪ {⊥}
                root_old : Id → ElementId ∪ {Id}
                root : Id × D_KIND → ElementId ∪ {Id}
                exists : ElementId → Bool
                element : ElementId → Kind ∪ {⊥}     (the kind of the element the builder made)
VARIABLES:      i, k, f
PRECEDENTS:     P1a  forms(panel)   = ['-panel']                       (P1 table row)
                P1b  forms(pane)    = ['-pane','-panel']               (P1 table row)
                P1c  forms(k)       = forms(panel) for k ∉ {pane}      (the || fallback)
                P1d  built(i,pane)  = i ⊕ '-pane'                      (renderactorhandlercontainers.js:420)
                P1e  built(i,panel) = i ⊕ '-panel'                     (:385)
                P2a  sends always carry KIND = k                       (:103)
                P4a  reply.pane carries PANEID = built(i,pane)                    (:461)
                P4b  reply.panel carries PANELID = built(i,panel)                 (:411-415)
                P4c  reply.modalpanel carries PARTS.panel = built(i,modalpanel)   (:565-569, :881-886)
                P4d  reply.modalform carries PARTS.host = built(i,modalform)      (:980-981)
                P4e  |outputs| ≥ 2 for every container block                      (astropanels.js:52-68)
TRANSFORMATION RULES:
                T1f  root(i,k) walks [i] ++ (i ⊕ forms(k)) and returns the first member with exists
                T2f  root' is root with k bound at both call sites
                T3f  message(i,k) gains the literals of k and forms(k)
                T4f  publish = the first string among ⟨PANEID, PARTS.panel, PANELID, PARTS.host⟩, else ⊥
POSTCEDENTS:    Q1   ∀i,k: exists(built(i,k)) → root(i,k) = built(i,k)
                Q2   ∀i: k ≠ pane → root(i,k) = root_old(i)
                Q3   ∀i: root(i,'pane') = built(i,'pane') when exists(built(i,'pane'))
                Q4   root terminates within |forms(k)| + 1 existence tests
                Q5   measured(i,'pane') succeeds: the refusal branch is not taken
                Q6   message(i,'pane') contains 'pane' and the 'pane' row
                Q7   published(i)['pane element'] = built(i,'pane'); '<kind>id' unchanged
INVARIANTS:     I1  the resolver's candidate list starts with the container id itself
                I2  the resolver's candidate list ends with the container id itself when nothing exists
                I3  one owner of the suffix set: only CONTAINERROOTFORMS holds '-panel'/'-pane'
                I4  no published key changes meaning
```

**FOL decidability conditions.** The fragment is finite-domain and ground: every quantified variable ranges over
`D_KIND` (4), `D_FORM` (3) or `D_CASE` (3), and the only function symbols applied inside a quantifier body are
table lookups over frozen literals. Enumeration bound: 4 kinds × 3 cases = **12 states** for Q1-Q3, 3 forms for
Q4, 1 state each for Q5-Q7. There is no arithmetic over unbounded integers and no transitive closure, so the
fragment is decidable by exhaustion, and the obligations were exhausted by hand in §7. Nonlinear arithmetic does
not appear; the only numeric obligation is the line count (O6 in §5.5), which ranges over a finite interval.

### 5.5 Per-proposal obligations

| id | proposal | obligation (formal) | expected | counterexample condition |
|---|---|---|---|---|
| O1 | P1 | Q2 over the 3 non-pane kinds × 3 cases | holds | any kind other than `pane` whose `root` differs from `root_old` |
| O2 | P1 | Q3 over the 3 cases | holds | a case where `built(i,pane)` exists but `root` returns something else |
| O3 | P1 | Q4 termination | holds | a forms sequence of length 0 that never advances the index |
| O4 | P1 | I3 — one owner of the suffix literals | holds | a `-pane`/`-panel` literal inside the resolver body |
| O5 | P1 | Q5 via F8 (a childless pane decides `stack`) | holds | a zero-child measure that reaches `INFEASIBLE` |
| O6 | P1 | line count: 991 − 7 + 14 = 998 ≤ 1000 | holds | 998 > 1000, or a delta other than +7 |
| O7 | P2 | Q1 (with Q5) — the kind reaches the resolver on the measure path | holds | a measure whose `KIND` is dropped at the call site |
| O8 | P2 | the same on the edit path (F3) | holds | an edit whose `KIND` is dropped |
| O9 | P3 | Q6 | holds | a message naming only `ID` |
| O10 | P3 | no second copy of the resolve rule (I3) | holds | the forms list re-authored inside the message |
| O11 | P4 | Q7 for a pane | holds | a published `null` for a pane whose build succeeded |
| O12 | P4 | Q7 for a panel, a modality and a modal form | holds | a panel whose `<kind>element` differs from `<kind>id` |
| O13 | P4 | I4 — no existing key changes value | holds | any existing output whose value differs after P4 |
| O14 | P4 | F9 — the added key survives the wrap | holds | `wrapblockresult` returning a filtered object at ≥2 outputs |
| O15 | P5 | `CONTAINERROOTKINDS` equals the table's keys | holds | a kind in the table absent from the list |
| O16 | P1-P5 | no free identifier introduced in any replacement | holds | a replacement naming a name no earlier row or same-file declaration supplies |
| O17 | P1-P5 | anchor uniqueness: each intake span occurs exactly once in its pre-image | holds | a span matching twice (the `PANELROOT(ID)` line occurs twice at :604 and :659 — hence the function-head anchors) |
| O18 | P1-P5 | the resulting files parse (`node --check`) | at EXECUTION | a parse error in either file |
| O19 | P1-P5 | the boot reaches the press stages | at EXECUTION | any `measure target absent` or `PANELMEASURE failed` in the console |
| O20 | P1 | each of the 12 pane blocks resolves its element at build | at EXECUTION | one pane whose build fails |
| O21 | P1 | every pane's `settle` is non-null and `converged` true with winner `stack` | at EXECUTION | a null settle, or `INFEASIBLE` |
| O22 | P4 | the app declares `<kind>element` and the block's outputs still satisfy the compiler | at EXECUTION | a declared-output check that rejects the key |
| O23 | P1-P3 | the file's `total_lines` at close equals the arithmetic (998, then 999 after P5) | at EXECUTION | a different count |
| O24 | P1-P5 | no proposal edits an app file that the failing path needs (P4's app edit is additive only) | holds | an app edit that changes a pane's element id |

---

## 6. PROOF-GENERATION — the split

Class A (decided in this cycle, by reading): O1-O17, O24.
Class B (decided at EXECUTION, gate named in the row): O18-O23.

The class-B rows are generated with their expected result and their counterexample condition so that EXECUTION
runs a named check rather than inventing one; REASONER returns `UNDECIDABLE` for each of them with the same gate
named.

---

## 7. REASONER

Every obligation below was evaluated by reading the proposal text and the cited lines in this pass. `PROVEN`
means the evaluation was performed here; `UNDECIDABLE` names the gate that would decide it. Mutants: the mutant
for O1-O5 is the pre-repair `PANELROOT` (the rule P1 replaces); for O7/O8 it is the pre-repair call site; for
O9/O10 the pre-repair message; for O11-O14 the pre-repair `CONTAINEROUT` line; for O15 the absence of the list.

| obligation | verdict | evaluation / gate | mutant check |
|---|---|---|---|
| O1 | PROVEN | for `k ∈ {panel, modalpanel, modalform}` the fallback selects `forms(panel) = ['-panel']`, and the loop's first turn is the bare id, so the candidate sequence equals the pre-repair sequence (id, id+'-panel'); 9 of 12 states enumerated, no divergence | mutant (pre-repair resolver) is green here by construction — this row preserves behaviour, and the row that must go red on the mutant is O2 |
| O2 | PROVEN | case `direct`: both versions return the bare id. case `suffixed`: pre-repair returns the bare id (does not exist), P1 returns `id+'-pane'` (exists). case `absent`: both return the bare id | mutant goes RED on the `suffixed` case — the obligation is not vacuous |
| O3 | PROVEN | `INDEX` starts at −1 and increments once per iteration; the guard is `INDEX < FORMS.length`; with `|FORMS| ≤ 2` there are at most 3 tests and the loop exits | mutant (a loop with no increment) would not terminate; the guard/increment pair is quoted in the literal |
| O4 | PROVEN | the resolver body in P1's replacement contains `CONTAINERSUFFIX(ID, FORMS[INDEX])` and no suffix literal; the two literals live in `CONTAINERROOTFORMS` (read of the replacement text) | mutant (r1's draft, which inlined `'-panel'`) fails this row |
| O5 | PROVEN | F8: `PANELCONTENT([])` yields `MINW = MAXW = 0`, `COUNT = 0`; `PANELHARD` then rejects only `sidebar` (`COUNT < 2`) and accepts each other candidate because `COLW ≥ 0`; `PANELRANK` sorts by `PANELBASES` for the width class, and at every class `stack` carries the highest base for `mixed` content (`stack: {narrow 8, medium 6, wide 4}` plus the `mixed` bonus) — so `WINNER = stack` | mutant (a hard filter that also rejects `stack` at `MINW = 0`) would make this row red; none exists in `PANELHARD` |
| O6 | PROVEN | 991 − 7 + 14 = 998; 998 ≤ 1000 | a delta of +9 or more would cross the ceiling (998 + 9 = 1007); this row is the arithmetic, not a measurement of the post-state (O23) |
| O7 | PROVEN | every `MEASURE` is built by `CONTAINERSENDER`, whose payload sets `KIND` (`:103`); P2.1 passes `ARGS.KIND` at the handler | mutant (pre-repair call site) resolves `panel` for a pane and fails O2 — the two rows are the pair that separates the defect |
| O8 | PROVEN | `PANELEDITTYPE` declares `KIND` (`:472-491`); P2.2 passes it at the edit handler | mutant (pre-repair call site) leaves every pane verb targeting the bare id |
| O9 | PROVEN | P3's replacement contains `' (kind '` and the `CONTAINERROOTFORMS` expression; the string is one statement | mutant (r1 message) names neither |
| O10 | PROVEN | the message reads the table; it does not restate the forms | mutant (a message inlining `'-pane'`) fails O4's owner rule |
| O11 | PROVEN | a pane reply carries `PANEID = built(i,pane)` (`:461`), so `publish = PANEID` | mutant (pre-repair line) publishes `ID`, which is not the element |
| O12 | PROVEN | three reply shapes decide it: a panel reports top-level `PANELID` and no `PANEID` and no `PARTS` (`:411-415`), so the third branch publishes it; a modality reports `PARTS.panel` and no `PANEID` (`:881-886`, through `PANELRESPONSEOF` at `:565-569`), so the second branch publishes it; a modal form reports `PARTS.host` and none of the first three (`:973-986`), so the fourth branch publishes it | mutant publishes the container id, which for a panel differs by `-panel` and for a modality differs under a `-host` frame |
| O13 | PROVEN | P4 leaves `OUT[KIND + 'id']` untouched and adds a key; no other assignment in `CONTAINEROUT` changes (`:135-150` read) | mutant (r1's draft, which reassigned `<kind>id`) fails this row — recorded as an amendment in the ledger |
| O14 | PROVEN | `wrapblockresult` returns `response` unchanged when `Object.keys(sig.outputs).length > 1` (`blockcompilers.js:130-139`); every container block declares at least six outputs (`astropanels.js:52-68`) | mutant (a one-output container) would wrap the whole response under one key; no such block exists in the table |
| O15 | PROVEN | `Object.keys` of the frozen table is the table's key set by construction; P5 declares no second list | mutant (a hand-written list) could disagree; the literal is a projection |
| O16 | PROVEN | replacements use `CONTAINERSUFFIX` (declared `:49`), `document` (host global, `bootloader.js:502`), `Object.freeze` (used at `reflectiveobject.js:11`, `panelheuristics.js:5`), and locals `FORMS`, `INDEX`, `CANDIDATE` | an unresolved name would appear at build (`buildblockproperties` resolves `deps`; a handler is not a block body, so the analyser does not run — the check is the boot, O19) |
| O17 | PROVEN | the two `PANELROOT(ID)` occurrences are at `:604` and `:659`; each intake span carries its function head or its surrounding statements, and the file was read whole, so each span is unique; the refusal span (`:605-607`) is disjoint from P2.1's (`:602-604`) after reseating | mutant (r1's P2 span `602-608`, which contained the refusal) overlapped P3 — the reseat is recorded in the ledger |
| O18 | UNDECIDABLE | decided at EXECUTION by `node --check` on both files | — |
| O19 | UNDECIDABLE | decided by the boot (the console at the press stages) | — |
| O20 | UNDECIDABLE | decided by the boot; each pane's build either settles or throws | — |
| O21 | UNDECIDABLE | decided by reading `pane.settle` from the pipeline's own record after the boot | — |
| O22 | UNDECIDABLE | decided by the compiler's declared-output path at the app's build | — |
| O23 | UNDECIDABLE | decided by `read_file`'s `total_lines` at each file's close | — |
| O24 | PROVEN | P4's app substitution adds one key to an output map (`astropanels.js:58`); no element id, no property, no stage changes | mutant (a spec edit touching `paneid`) would change `built(i,pane)` and fail O2's premise |

Totals: **18 PROVEN, 0 VIOLATION, 6 UNDECIDABLE** — O1-O17 and O24 proven; O18-O23 undecidable, all six class B with their gate named.

### Bounded continuation

The proposals freeze on their class-A rows. The class-B rows cannot be refined by another analysis iteration —
they are properties of files that do not exist yet — so this cycle records them as owed to EXECUTION and states
plainly that no further REASONER pass can move them. The freeze itself is the operator's act (§5 of
`semantic-modes.md`); the artefacts to freeze are this document and `ANALYSIS_PANE_MEASURE_ROOT.md` as its
superseded predecessor's record.

### Amendments this cycle made to r1

| id | amendment | reason |
|---|---|---|
| A1 | P2's first span reseated from 602-608 to 602-604 | it overlapped P3's span (605-607); two operations on one span cannot both be materialised |
| A2 | P4 restated as additive (`<kind>element`) instead of reassigning `<kind>id` | the reassignment changed an existing output's meaning and required a consumer census this pass could not take; the additive form has no consumer impact and needs no census |
| A3 | D1 closed (F8) | `PANELDECIDE`'s source was read: a zero-pane measure decides `stack` and converges |
| A4 | D3 closed (F9) | `wrapblockresult` was read: ≥2 outputs pass through unchanged |
| A5 | D5 withdrawn | X1's exclusion no longer depends on `SKIPPEDELEMENT`'s reply shape; it rests on block 1's successful settle |
| A6 | P5 added | after P1 the kind set is data; the proposal publishes it as a projection so no second list can drift |
| A7 | P4's projection widened from three reply fields to four | the three-field form published `null` for a `panel` (whose reply carries top-level `PANELID` and no `PARTS`) and for a `modalform` (which reports `PARTS.host`); caught in it4 against the reply shapes at `:411-415`, `:881-886`, `:973-986` |

---

## 8. ITERATION RECORDS (fourteen fields each)

### it1 — ANALYSIS r2

iteration number: 1 · active work item: W1-W3 · affected file references: `renderactorhandlercontainers.js:585-591,602-609,655-660`, `panelheuristics.js:449-470`, `blockcompilers.js:130-139`, `astro-panels.js:52-68` · proposal references: P1-P5 · term inventory: T1-T16 · BNF references: §5.1 · FOL references: §5.4 · precedents: none yet · postcedents: none yet · proof obligations: none yet · evaluated expressions: none yet · result: questions r1 left owed resolved; a span overlap found and reseated; P4 restated; P5 added · counterexample or missing evidence: none for the resolved rows; D2 stays an observation · next iteration target: FORMALIZATION

### it2 — FORMALIZATION

iteration number: 2 · active work item: §5 · affected file references: as it1 · proposal references: P1-P5 · term inventory: T1-T16 mapped · BNF references: §5.1, derivations §5.3 · FOL references: §5.4 · precedents: P1a-P1e, P2a, P4a-P4e · postcedents: Q1-Q7 · proof obligations: O1-O24 generated in the same pass · evaluated expressions: 12-state enumeration for Q1-Q3, 3-state for Q4 · result: every material term has a BNF production and a FOL symbol; every postcedent's premises are present without an optional marker · counterexample or missing evidence: the BNF validator named in `semantic-modes.md` §3.1 did not run (tool absent) · next iteration target: PROOF-GENERATION

### it3 — PROOF-GENERATION

iteration number: 3 · active work item: obligation split · affected file references: as it1 · proposal references: P1-P5 · term inventory: unchanged · BNF references: §5.1-§5.3 · FOL references: §5.4 · precedents: as it2 · postcedents: Q1-Q7 · proof obligations: O1-O24, class A 18 rows and class B 6 rows · evaluated expressions: the class-A expectations are stated as values in the obligation rows · result: each obligation carries an expected result, a counterexample condition, and — for class B — the gate that decides it · counterexample or missing evidence: none; the split is total · next iteration target: REASONER

### it4 — REASONER

iteration number: 4 · active work item: verdicts · affected file references: as it1 · proposal references: P1-P5 · term inventory: unchanged · BNF references: §5 · FOL references: §5.4 · precedents: as it2 · postcedents: Q1-Q7 · proof obligations: O1-O24 · evaluated expressions: 12-state enumeration (O1, O2), termination trace (O3), literal reads (O4, O9, O10, O15, O16), the zero-pane decision trace (O5), arithmetic (O6), the reply-field reads (O11, O12), the wrap read (O14), span uniqueness (O17) · result: 17 PROVEN, 0 VIOLATION, 7 UNDECIDABLE with gate · counterexample or missing evidence: the seven class-B rows, each naming its gate · next iteration target: none — the cycle's completion test holds on the artefact set; materialisation belongs to BLUEPRINT-EXECUTION-CYCLE

---

## 9. ACCEPTANCE CRITERIA (complete set)

| id | criterion | class | check |
|---|---|---|---|
| AC1 | `CONTAINERROOTFORMS` has rows `panel` and `pane`; the `pane` row's first form is `-pane` | A | read the file; compare to `:420` |
| AC2 | the `panel` row is `['-panel']` and the loop's first turn is the bare id | A | read the resolver |
| AC3 | the resolver body carries no suffix literal | A | read the resolver |
| AC4 | the measure handler passes `ARGS.KIND` | A | read `:602-604` after the edit |
| AC5 | the edit handler passes `ARGS.KIND` | A | read `:655-659` after the edit |
| AC6 | the refusal names the kind and the forms | A | read the absent branch |
| AC7 | `CONTAINEROUT` publishes `<kind>element` as the first string among `PANEID`, `PARTS.panel`, `PANELID`, `PARTS.host`, else `null` | A | read `:135-151` after the edit; the four names appear in that order |
| AC8 | `astropaneloutputs` declares `<kind>element` | A | read `astro-panels.js:52-69` |
| AC9 | `CONTAINERROOTKINDS` is `Object.keys(CONTAINERROOTFORMS)` | A | read the file's tail |
| AC10 | no free identifier in any replacement | A | the names are `CONTAINERSUFFIX`, `document`, `Object`, and three locals |
| AC11 | line arithmetic: 998 after P1, 999 after P5, 191 in the block-compiler file, 156 in `astro-panels.js` | A / B | the A part is the arithmetic; the B part is `total_lines` at each close |
| AC12 | each of the 12 pane blocks resolves `<id>-pane` at build | B | the boot |
| AC13 | a pane whose build succeeded publishes a non-null `<kind>element` equal to its element | B | the boot's env record |
| AC14 | the boot reaches the press stages with no `measure target absent` | B | the console |

---

## 10. REFERENCE INDEX

`js/actors/renderactorhandlercontainers.js` — 98-110, 131-133, 385, 418-426, 461, 472-507, 565-573, 585-591,
593-607, 655-660, 815-893, 895-991. `js/actors/renderactorhandlerpanelmeasure.js` — 45-86, 118-120, 156-158.
`js/factory/blockcompilerscontainers.js` — 49-70, 135-151, 152-175, 172-190. `js/factory/blockcompilers.js` —
130-139. `js/factory/reflectiveobject.js` — 11-17, 120-134, 169-294, 323-338, 415-418.
`js/factory/panelheuristics.js` — 5, 307-317, 398-430, 449-470. `js/bootloader.js` — 344-349, 437-442, 502,
510-526. `js/actors/executionactor.js` — 612-638. `js/factory/pipelineorchestration.js` — 452-464.
`js/factory/pipelinecompilers.js` — 349-379. `astro/frontend/pipelines/astro-panels.js` — 2-41, 46-68, 85-95.
`astro/frontend/pipelines/astro-program.js` — 270, 271, 428, 429, 431, 597, 717, 719, 752, 889-935.
`astro/frontend/appinit.js` — 30-49, 173-207. `ANALYSIS_PANE_MEASURE_ROOT.md` — superseded predecessor record.

## 11. FILE CYCLE ORDER (for the materialising cycle)

| order | file | proposals | gate |
|---|---|---|---|
| 1 | `js/actors/renderactorhandlercontainers.js` | P3, P2.2, P2.1, P1, then P5 | parse; `total_lines` 999; AC1-AC6, AC9-AC11 |
| 2 | `js/factory/blockcompilerscontainers.js` | P4.1 | parse; `total_lines` 191; AC7, AC11 |
| 3 | `astro/frontend/pipelines/astro-panels.js` | P4.2 | parse; `total_lines` 156; AC8 |
| 4 | republish `js/` to the loaded base | — | the page loads the repaired bytes |
| 5 | the app's boot | — | AC12-AC14 |

File 1 closes the reported failure; files 2-3 are the additive identity work and may be deferred without
changing AC12-AC14.

STATUS: PREV: ANALYSIS r1 | CURRENT: ANALYSIS-REASONER-CYCLE, it4 REASONER, 18 PROVEN / 0 VIOLATION / 6 UNDECIDABLE | NEXT: BLUEPRINT-EXECUTION-CYCLE (materialisation), on the user's directive
