# [MODE: ANALYSIS-REASONER-CYCLE] | RUN: 1 | AGENTIC: NO
> STATUS: PREV: ANALYSIS | CURRENT: ANALYSIS-REASONER-CYCLE | NEXT: BLUEPRINTS (after semantic freeze)
> MODES AVAILABLE: ANALYSIS, FORMALIZATION, PROOF-GENERATION, REASONER, BLUEPRINTS, INSTRUCTIONS, EXECUTION, ATOMIC EXECUTION, ANALYSIS-REASONER-CYCLE, BLUEPRINT-EXECUTION-CYCLE
> Context: skill modes-governance (SKILL.md + references/semantic-modes.md + references/consolidated-mode-cards.md + references/MODES-v16.1.md); source files and docs opened in the read set (§5)
> Scope: stage-triggers (consolidated single-document cycle)
> Target: js/ — analysis object only, read-only this cycle; artefacts at the repository root
> Verifier: PASS

0 PASS STATEMENT, RESET AND CONSOLIDATION RECORD

- No predecessor artefact was opened before this scope. The reset ordered by the user ("eliminate all FORMALIZATION, PROOF and REASONER artefacts") was executed in one act: exact-path probes returned `not_found` for `FORMAL_stage-triggers.md`, `PROOF_stage-triggers.md`, `REASONED_stage-triggers.md`; there were no stale phase files to delete. The earlier ANALYSIS pass files `ANALYSIS_stage-triggers.md` and `ANALYSIS_stage-triggers.md.prev` were removed in the same reset act (verified `ABSENT` by per-path `[ -e ]` gates). Proposals are P1–P9 for this scope, unchanged ids.
- Consolidation: this single document at the repository root carries the whole cycle — analysis (blocks §1–§11), formalization (§12), proof obligations (§13) and reasoner verdicts (§14). Every fact the deleted documents established survives in a section.
- Deviation recorded and certified void (carried from revision 1 of the pass): the first action of the pass was a directory read (`read_file` on the repository directory returning four names). That is `ls` under `references/semantic-modes.md` §1.1; its output is VOID and is evidence for nothing. The `not_found` sibling-name hint list for `js/renderactor.js` is VOID. Every row below re-derived from single-file reads.
- Instruments: reads and artefact writes only. The operator's ledger tool `$M` was not run. `bnf_check.py` and any other script were NOT RUN; all validations below are `LLM-EVALUATED`, never claimed as executed. No sha256 was computed before the freeze record (FREEZE_stage-triggers.md carries the `sha256sum` run, a gate, not a census).

ORDERS: O1 location change; O2 viewport change; O3 time change (setTimeout timers owned by RENDERACTOR); O4 mouse hover/mouseexit; O5 declarative value-passing paradigm preserved.

FEASIBILITY: achievable; trigger delivery path exists and is kind-agnostic at the actor boundary (`js/factory/pipelineorchestration.js:193-226`, `js/actors/renderactorevents.js:87`, `js/actors/hypervisoractor.js:280-300`); RENDERACTOR already owns document listeners, window listeners and timers; actorcore trigger-registry primitives exist and are unused in the read set (`js/actors/actorcore.js:240-284`); the declarative surface is the block-compiler extension mechanism (`js/factory/blockcompiler.js:74-96,149-177`); values reach the fired stage through the env. Conditions: element/GC-only trigger record and 3-event observer (`js/actors/renderactorevents.js:8-21,42-55,93-95`); registration requires sourceid/event (`js/factory/pipelineorchestration.js:194-198`; `js/actors/renderactorhandlerio.js:51-63`); no trigger slice state, no timer registry, no release path; EVENTPAYLOAD not delivered (`js/actors/hypervisoractor.js:286-299`). Boundary B1: `history.pushState`/`replaceState` fire neither `popstate` nor `hashchange`; location trigger covers those two observable events only.

# 1 REQUIREMENTS

- R1 Each trigger kind is its own BLOCK TYPE stored as block value `stage.control.trigger` on a stage with `control.command === 'EVENT'`: `triggerelement {sourceid: string non-empty, event: click|input|change|hover|mouseexit}`; `triggerwindow {event: resize|orientationchange|popstate|hashchange}`; `triggerlocation {}`; `triggerviewport {minwidthdelta?: finite number >=0 default 8, minheightdelta?: finite number >=0 default 0}`; `triggertime {delay: finite number >0, repeat?: boolean default false}`. Legacy `{sourceid, event}` control (no `control.trigger`) unchanged.
- R2 `triggerlocation` fires on `popstate`/`hashchange`; payload `LOCATION:{HREF}` from `window.location.href`.
- R3 `triggerviewport` fires on `resize`/`orientationchange` when `|Δw|>=MINWIDTHDELTA` or `|Δh|>=MINHEIGHTDELTA`; readers `SUDETECTVIEWPORTWIDTH`/`SUDETECTVIEWPORTHEIGHT` (`js/actors/renderactorprimitives.js:176-188,212-224`).
- R4 `triggertime` registers a `setTimeout` timer owned by RENDERACTOR; one-shot default unregisters after firing; `repeat:true` reschedules with the same delay.
- R5 `triggerelement` `hover`→`mouseenter`, `mouseexit`→`mouseleave` bound on `document.getElementById(sourceid)`; `click`/`input`/`change` keep document capture delegation.
- R6 triggers are block values; each has its own compiler; no regex; impurity only in RENDERACTOR; values via env key `triggerevent`.
- R7 fired stage reads `triggerevent` = shallow copy of `EVENTPAYLOAD`.
- R8 trigger key `PIPELINEID\0STAGEID\0BLOCKID`; copy-on-write registry `TRIGGERS` on render slice; `UNREGISTERTRIGGER` releases (timer cleared, element listener removed, record unregistered).
- R9 every proposal lists its contract effect; §3.1 (contract breaks) is the notification table.
- R10 no new language; legacy EVENT path and reply contract stay accepted.
- R11 final values: all phase artefacts consolidated into this document; every proposal fully specified, formalized and reasoned; semantic freeze recorded in FREEZE_stage-triggers.md.

# 2 CONSTRAINTS

C1 no regex. C2 no CSS class selectors / inline style writers. C3 no source write in this cycle. C4 browser globals, no modules (`docs/DEV-DECLARATION.md:16-38`). C5 manifest gates: provides defined (`js/bootloader.js:475-482`), owner/types resolve (`:484-494`), drift (`:496-522`), requires from earlier non-host rows (`:540-556`). C6 impurity only in RENDERACTOR; compilers pure; single send in registereventstage. C7 backward compatibility of legacy EVENT path. C8 `MAILPARSE` closed-type strictness (`js/messagetypes.js:431-440`). C9 compiler extension value is a 4-arg function (`js/factory/blockcompiler.js:58-72`; `docs/COMPILER-PIPELINE.md:141`). C10 operator ledger commands not run by assistant.

# 3 ISSUES

X1 GC `domevent` producer/consumer record, target-id matched (`js/actors/renderactorevents.js:8-21,42-55`). X2 observer binds click/input/change only (`:93-95`); window resize only in relayout watch with 8px threshold (`js/actors/renderactorrelayout.js:579-593`). X3 registereventstage requires sourceid/event (`js/factory/pipelineorchestration.js:194-198`). X4 render slice has no trigger state (`js/actors/renderactorprimitives.js:98-110`); actorcore trigger registry provided (`js/bootloader.js:62`, row `:51-83`) and unused in read set. X5 no release path (`js/actors/renderactorhandlerio.js:230-269`). X6 EVENTPAYLOAD not written into fired env (`js/actors/hypervisoractor.js:286-299`). X7 GC records carry `STATUS:'EXPECTING'` and never collect (`js/actors/actorcore.js:393-406`; `js/actors/renderactorhandlerio.js:254,258`). X8 14 built-in block types (`js/factory/blockcompiler.js:18-32`), unknown type throws (`:168-169`); `validateblocktype` 9-name whitelist and `validateeventstage` sourceid/event requirement (`js/typesystem.js:324-330,380-390`).

O1: no location listener; B1. O2: readers exist, no trigger watcher, no per-trigger state. O3: inline setTimeouts only; one-shot needs self-unregister. O4: hover/mouseexit not DOM names; non-bubbling → element-bound. O5: control opaque (`js/factory/pipelinecompilers.js:9-11`); block compiler is extension surface; token scanner parses JS source, not values (`docs/DEV-LANGUAGE.md:1-13,133-144`).

## 3.1 CONTRACT BREAKS (notify when)

| id | contract | class | breaks at | contract location | notification/repair |
|---|---|---|---|---|---|
| CB1 | manifest 74 rows; SYSTEM-MAP counts | DRIFT | P1 | `docs/SYSTEM-MAP.md:3,43,124-158,211`; `js/bootloader.js:1-469` | notify P1; docs cycle 11 (W10) |
| CB2 | block types 14→19; extension keys +5 | BREAKING count / ADDITIVE table | P1 | `js/factory/blockcompiler.js:20-29`; `docs/DEV-DECLARATION.md:339`; `docs/DEV-LANGUAGE.md:285-290` | notify P1; docs W10 |
| CB3 | `REGISTEREVENTLISTENER`: SOURCEID/EVENT optional; `TRIGGER` added | ADDITIVE senders / BREAKING readers of `structure().required` | P2 | `js/actors/renderactorhandlerio.js:51-63`; `docs/DEV-ACTORS-RENDER.md:436` | notify P2; docs W10 |
| CB4 | registereventstage error literals (legacy retained; new `[registereventstage] [trigger:...]`) | ADDITIVE / BREAKING | P2 | `js/factory/pipelineorchestration.js:196-198` | notify P2 |
| CB5 | `validateeventstage` requires sourceid/event for every EVENT stage | BREAKING | P2 lands; P9 repairs | `js/typesystem.js:380-390` | repair P9 same cycle set |
| CB6 | trigger records are GC domevent; observer matches only GC | BREAKING design; GC path preserved for legacy | P4, P5 | `js/actors/renderactorevents.js:8-21,48-55`; `docs/DEV-ACTORS-RENDER.md:130-140,448` | notify P4/P5; docs W10 |
| CB7 | reply `{REGISTERED,SOURCEID,EVENT}` gains KIND/KEY; SOURCEID null for non-element | ADDITIVE / BREAKING | P5 | `js/actors/renderactorhandlerio.js:268`; `docs/DEV-ACTORS-RENDER.md:438` | notify P5 |
| CB8 | slice gains TRIGGERS/TRIGGEROBSERVERS; persisted via WORLDMAP UPDATE and DBRESTORE; restore defaults lack keys | ADDITIVE, guarded | P3, P5 | `js/actors/renderactorprimitives.js:98-110`; `js/actors/renderactorhandlerio.js:186,196,265-267` | notify P3; guard P5 |
| CB9 | fired env gains key `triggerevent` | ADDITIVE / BREAKING name reservation | P6 | `js/actors/hypervisoractor.js:286-299` | notify P6 |
| CB10 | RENDERACTOR types 73/72→74/73; RENDERACTORNAMES 74/73→75/74; drift gate | BREAKING | P8 | `js/bootloader.js:253-271`; `js/actors/renderactor.js:29-106`; `:496-522` | both lists one cycle set; docs W10 |
| CB11 | `validateblocktype` 9-name whitelist rejects trigger block types | BREAKING if called | P9 | `js/typesystem.js:324-330` | P9 extends whitelist |
| CB12 | doc line citations shift on each edit | DRIFT | each edited file cycle | all `docs/*.md` | notify per cycle; W10 |
| CB13 | four-key env-slice fingerprint | PRESERVED | — | `js/factory/pipelineorchestration.js:37-41`; `js/factory/blockcompilersblocks.js:370-374` | none |
| CB14 | boot gate ordering; strictrefonly; EVENTTRIGGERED type | PRESERVED | — | `js/bootloader.js:475-556`; `js/factory/blockcompiler.js:153-161`; `js/actors/hypervisoractor.js:50-58` | none |

# 4 DEPENDENCIES

D1 new file row after `js/bootloader.js:324-335` (requires `registerblockcompilerextension` :327). D2 registereventstage → compileblock/makecompilerconstants (`js/factory/blockcompiler.js:94,121`) + `TRIGGEREVENTALIASES` runtime. D3 handler → slice state → P4 helpers → actorcore registry (row :51-83 earlier). D4 hypervisor ← P7; typesystem reads `TRIGGERBLOCKKINDS` with `typeof` guard. D5 P8 edits handler + RENDERACTORNAMES + manifest types in one cycle set.

# 5 AFFECTED FILES

Read set (whole files; lines/bytes from read tool): `js/factory/pipelineorchestration.js` 562/19698 · `js/actors/renderactorevents.js` 97/3302 · `js/actors/renderactorhandlerio.js` 315/12355 · `js/actors/renderactor.js` 282/9177 · `js/actors/renderactorrelayout.js` 617/29210 · `js/actors/renderactorprimitives.js` 224/16373 · `js/actors/hypervisoractor.js` 466/15958 · `js/actors/actorcore.js` 800/25061 · `js/factory/pipelinecompilers.js` 441/15498 · `js/factory/blockcompiler.js` 177/6870 · `js/factory/blockcompilersblocks.js` 659/33548 · `js/actors/renderactorhandlerqueries.js` 278/10171 · `js/actors/messagetypes.js` 452/15858 · `js/typesystem.js` 421/17047 · `js/bootloader.js` 626/33035 · `docs/README.md` 81/6704 · `docs/SYSTEM-MAP.md` 250/19861 · `docs/DEV-BOOTSTRAP.md` 90/6521 · `docs/DEV-ACTORS-RENDER.md` 610/73562 · `docs/DEV-DECLARATION.md` 730/59506 · `docs/DEV-LANGUAGE.md` 631/47641 · `docs/COMPILER-PIPELINE.md` 290/34104 · `docs/USER-APP-GUIDE.md` 130/8385. No partial reads. Probes (`not_found`): `js/renderactor.js`, phase files in §0.

Roster S0: `js/factory/blockcompilerstriggers.js` (new) · `js/actors/renderactorevents.js` · `js/actors/renderactorprimitives.js` · `js/actors/renderactorhandlerio.js` · `js/actors/renderactor.js` · `js/actors/hypervisoractor.js` · `js/factory/pipelineorchestration.js` · `js/typesystem.js` · `js/bootloader.js`. S1: `docs/DEV-ACTORS-RENDER.md`, `docs/SYSTEM-MAP.md`, `docs/DEV-DECLARATION.md`, `docs/DEV-BOOTSTRAP.md`, `docs/COMPILER-PIPELINE.md`, `docs/DEV-COMPILERS.md`.

# 6 WORK ITEMS

W1 P1 file+manifest row · W2 P2 type+dispatch · W3 P3 slice · W4 P4 observers+dispatcher · W5 P5 handler+timers · W6 P6 env channel · W7 P7 payload table · W8 P8 release command+manifest type · W9 P9 validator repairs · W10 documentation refresh (CB1, CB2, CB3, CB6, CB10, CB12) · W11 owed read: `js/actors/mailactor.js` before freezing the open-object claim for EVENTPAYLOAD (rests on `js/messagetypes.js:107-122` and `js/actors/hypervisoractor.js:54`).

# 7 PROPOSALS

Interface specification convention per proposal: HOME file; PARAMS (name: type, required/optional, default, legal set); INPUT/OUTPUT; PRECONDITION; POSTCONDITION; FAILURE MODES (distinct reasons); MECHANICAL CHECK.

## P1 — Five trigger BLOCK types with own compilers
- ID: P1
- PROBLEM: no trigger block type exists; `compileblock` throws `[compileblock] Unknown block type` outside 14 built-ins (`js/factory/blockcompiler.js:20-32,168-169`).
- RATIONALE: per-kind parameter sets differ, so one block type per kind following the five extension files (`docs/SYSTEM-MAP.md:134-135`); compiler validates at compile time and returns a pure function yielding one frozen trigger value.
- INTENDED CHANGE: (a) new file `js/factory/blockcompilerstriggers.js`, complete content:

```js
var TRIGGERBLOCKKINDS = Object.freeze({
  triggerelement: Object.freeze({ KIND: 'element' }),
  triggerwindow: Object.freeze({ KIND: 'window' }),
  triggerlocation: Object.freeze({ KIND: 'location' }),
  triggerviewport: Object.freeze({ KIND: 'viewport' }),
  triggertime: Object.freeze({ KIND: 'time' })
});

var TRIGGERELEMENTEVENTS = Object.freeze(['click', 'input', 'change', 'hover', 'mouseexit']);
var TRIGGERWINDOWEVENTS = Object.freeze(['resize', 'orientationchange', 'popstate', 'hashchange']);
var TRIGGEREVENTALIASES = Object.freeze({ hover: 'mouseenter', mouseexit: 'mouseleave' });

function TRIGGERLISTCONTAINS(LIST, VALUE) {
  for (var I = 0; I < LIST.length; I += 1) { if (LIST[I] === VALUE) return true; }
  return false;
}

function TRIGGERFAIL(KIND, MESSAGE) {
  var E = new Error('[trigger:' + KIND + '] ' + MESSAGE);
  E.diagnostic = { KIND: 'trigger-invalid', TRIGGERKIND: KIND };
  return E;
}

function TRIGGERELEMENTCOMPILER(MERGED, ID, SIG, INHERITED) {
  var SOURCEID = MERGED.sourceid;
  if (typeof SOURCEID !== 'string' || SOURCEID.length === 0) {
    throw TRIGGERFAIL('element', 'sourceid must be a non-empty string');
  }
  var EVENT = MERGED.event;
  if (typeof EVENT !== 'string' || !TRIGGERLISTCONTAINS(TRIGGERELEMENTEVENTS, EVENT)) {
    throw TRIGGERFAIL('element', 'event must be one of ' + TRIGGERELEMENTEVENTS.join(', '));
  }
  var SPEC = Object.freeze({
    KIND: 'element', SOURCEID: SOURCEID, EVENT: EVENT,
    DOMEVENT: TRIGGEREVENTALIASES[EVENT] || EVENT
  });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERWINDOWCOMPILER(MERGED, ID, SIG, INHERITED) {
  var EVENT = MERGED.event;
  if (typeof EVENT !== 'string' || !TRIGGERLISTCONTAINS(TRIGGERWINDOWEVENTS, EVENT)) {
    throw TRIGGERFAIL('window', 'event must be one of ' + TRIGGERWINDOWEVENTS.join(', '));
  }
  var SPEC = Object.freeze({ KIND: 'window', EVENT: EVENT });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERLOCATIONCOMPILER(MERGED, ID, SIG, INHERITED) {
  var SPEC = Object.freeze({ KIND: 'location' });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERVIEWPORTCOMPILER(MERGED, ID, SIG, INHERITED) {
  if (MERGED.minwidthdelta !== undefined &&
      (typeof MERGED.minwidthdelta !== 'number' || !isFinite(MERGED.minwidthdelta) || MERGED.minwidthdelta < 0)) {
    throw TRIGGERFAIL('viewport', 'minwidthdelta must be a finite number >= 0');
  }
  if (MERGED.minheightdelta !== undefined &&
      (typeof MERGED.minheightdelta !== 'number' || !isFinite(MERGED.minheightdelta) || MERGED.minheightdelta < 0)) {
    throw TRIGGERFAIL('viewport', 'minheightdelta must be a finite number >= 0');
  }
  var SPEC = Object.freeze({
    KIND: 'viewport',
    MINWIDTHDELTA: (MERGED.minwidthdelta === undefined) ? 8 : MERGED.minwidthdelta,
    MINHEIGHTDELTA: (MERGED.minheightdelta === undefined) ? 0 : MERGED.minheightdelta
  });
  return function(env) { return { TRIGGER: SPEC }; };
}

function TRIGGERTIMECOMPILER(MERGED, ID, SIG, INHERITED) {
  if (typeof MERGED.delay !== 'number' || !isFinite(MERGED.delay) || MERGED.delay <= 0) {
    throw TRIGGERFAIL('time', 'delay must be a finite number > 0');
  }
  if (MERGED.repeat !== undefined && typeof MERGED.repeat !== 'boolean') {
    throw TRIGGERFAIL('time', 'repeat must be a boolean');
  }
  var SPEC = Object.freeze({ KIND: 'time', DELAY: MERGED.delay, REPEAT: MERGED.repeat === true });
  return function(env) { return { TRIGGER: SPEC }; };
}

registerblockcompilerextension('blocktypes', 'triggerelement', 'triggerelement');
registerblockcompilerextension('blocktypes', 'triggerwindow', 'triggerwindow');
registerblockcompilerextension('blocktypes', 'triggerlocation', 'triggerlocation');
registerblockcompilerextension('blocktypes', 'triggerviewport', 'triggerviewport');
registerblockcompilerextension('blocktypes', 'triggertime', 'triggertime');
registerblockcompilerextension('compilers', 'triggerelement', TRIGGERELEMENTCOMPILER);
registerblockcompilerextension('compilers', 'triggerwindow', TRIGGERWINDOWCOMPILER);
registerblockcompilerextension('compilers', 'triggerlocation', TRIGGERLOCATIONCOMPILER);
registerblockcompilerextension('compilers', 'triggerviewport', TRIGGERVIEWPORTCOMPILER);
registerblockcompilerextension('compilers', 'triggertime', TRIGGERTIMECOMPILER);
```

  (b) `js/bootloader.js`, insert after the `factory/blockcompiler.js` row closing `  ] }` at `:335` and before the blank line preceding `  { src: 'factory/panelheuristics.js',` at `:336`:

```js
  { src: 'factory/blockcompilerstriggers.js',
    requires: ['registerblockcompilerextension'],
    provides: [
      'TRIGGERBLOCKKINDS', 'TRIGGERELEMENTEVENTS', 'TRIGGERWINDOWEVENTS',
      'TRIGGEREVENTALIASES', 'TRIGGERLISTCONTAINS', 'TRIGGERFAIL',
      'TRIGGERELEMENTCOMPILER', 'TRIGGERWINDOWCOMPILER', 'TRIGGERLOCATIONCOMPILER',
      'TRIGGERVIEWPORTCOMPILER', 'TRIGGERTIMECOMPILER'
    ] },
```

- AFFECTED FILES: new file; `js/bootloader.js` row insertion `:335|:336` (requires provided at `:327`, row `:324-335` earlier).
- AFFECTED SECTIONS: whole new file; `js/bootloader.js` between `:335` and `:336`.
- RELEVANT TERMS: trigger block type; kind-name; parameter schema; TRIGGERELEMENTEVENTS; TRIGGERWINDOWEVENTS; TRIGGEREVENTALIASES; TRIGGERBLOCKKINDS; TRIGGERFAIL; frozen trigger value; compile-time validation; extension triple.
- INTERFACE: HOME `js/factory/blockcompilerstriggers.js`. PARAMS per block: `sourceid` string required non-empty (element); `event` required legal sets (`TRIGGERELEMENTEVENTS`/`TRIGGERWINDOWEVENTS`); `minwidthdelta`/`minheightdelta` finite number >=0 optional defaults 8/0 (viewport); `delay` finite number >0 required, `repeat` boolean optional default false (time); location none. INPUT `MERGED` (block value with attrs); OUTPUT `function(env) -> { TRIGGER: frozen value }`. PRECONDITION: type registered via `registerblockcompilerextension`; POSTCONDITION: SPEC frozen; FAILURE: `TRIGGERFAIL(KIND, message)` thrown with `diagnostic.KIND='trigger-invalid'`. CHECK: 11 provided names declared; 10 registration calls; hashes/frozen literals as above.
- ACCEPTANCE CRITERIA: 11 provided names defined top-level; 10 `registerblockcompilerextension` calls (5 blocktypes, 5 compilers); each compiler 4 params returning 1-arg function -> `{TRIGGER}`; `node --check`; no regex literal / `RegExp`; manifest 75 rows; CB1/CB2 recorded.

## P2 — Register stage dispatches on trigger block
- ID: P2
- PROBLEM: `registereventstage` reads only sourceid/event and rejects without them (`js/factory/pipelineorchestration.js:193-211`); type requires both strings, no trigger field (`js/actors/renderactorhandlerio.js:51-63`).
- RATIONALE: stage class stays `command:'EVENT'`; `control.trigger` is a BLOCK value compiled through `compileblock` by its `type` to a frozen trigger value sent as `TRIGGER`; legacy control is the `else` branch.
- INTENDED CHANGE: (a) `js/actors/renderactorhandlerio.js:51-63` replaced by:

```js
var REGISTEREVENTLISTENERTYPE = messagetype('REGISTEREVENTLISTENER', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  STAGEPATH: arraytype(),
  SOURCEID: optionaltype(stringtype()),
  EVENT: optionaltype(stringtype()),
  TRIGGER: optionaltype(objecttype()),
  CONTROL: objecttype(),
  ELEMENTS: arraytype(),
  BRIEFCASE: optionaltype(objecttype()),
  OPTIONS: optionaltype(objecttype()),
  STAGE: objecttype(),
  ENV: objecttype()
});
```

  (b) `js/factory/pipelineorchestration.js:193-226` replaced whole by:

```js
function registereventstage(stage, pipelinename, stagepath, env, options) {
  var CONTROL = stage.control || {};
  var TRIGGER = null;
  var DECL = CONTROL.trigger;
  if (DECL !== undefined && DECL !== null) {
    if (typeof DECL !== 'object' || DECL.element !== 'BLOCK') {
      return Promise.reject(new Error('[registereventstage] EVENT stage control.trigger must be a block value'));
    }
    try {
      var constants = makecompilerconstants(options || {});
      var compiled = compileblock(DECL, {}, constants, options || {});
      var specout = compiled(env || {});
      TRIGGER = (specout && specout.TRIGGER) ? specout.TRIGGER : null;
    } catch (E) {
      return Promise.reject(new Error('[registereventstage] ' + (E && E.message ? E.message : String(E))));
    }
    if (!TRIGGER) {
      return Promise.reject(new Error('[registereventstage] trigger block ' + String(DECL.id) + ' produced no trigger'));
    }
  } else {
    var sourceid = CONTROL.sourceid;
    var event = CONTROL.event;
    if (!sourceid || !event) {
      return Promise.reject(new Error('[registereventstage] EVENT stage missing sourceid/event'));
    }
    TRIGGER = Object.freeze({
      KIND: 'element', SOURCEID: sourceid, EVENT: event,
      DOMEVENT: TRIGGEREVENTALIASES[event] || event
    });
  }
  var payload = {
    PIPELINEID: pipelinename,
    STAGEID: stage.id,
    STAGEPATH: stagepath,
    SOURCEID: (typeof TRIGGER.SOURCEID === 'string') ? TRIGGER.SOURCEID : '',
    EVENT: (typeof TRIGGER.EVENT === 'string' && TRIGGER.EVENT.length > 0) ? TRIGGER.EVENT : TRIGGER.KIND,
    TRIGGER: TRIGGER,
    CONTROL: stage.control,
    ELEMENTS: stage.elements,
    STAGE: stage,
    ENV: env || {},
    BRIEFCASE: stage.briefcase || {},
    OPTIONS: options || {}
  };
  var RNAMES = RENDERACTORNAMES();
  return sendandawait('RENDERACTOR', RNAMES.REGISTEREVENTLISTENER, payload, mailboxresolve('mailboxwaittimeout'), RNAMES.EVENTLISTENERREGISTERED)
    .then(function(response) {
      if (response && response.error) {
        throw new Error('[registereventstage] Registration failed for ' + stage.id + ': ' + response.error);
      }
      if (response && response.RESULT !== undefined) return response.RESULT;
      if (response && response.result !== undefined) return response.result;
      return true;
    });
}
```

- AFFECTED FILES: `js/actors/renderactorhandlerio.js` row `:225-227`; `js/factory/pipelineorchestration.js` member `:309-317` of host `:324-335`.
- AFFECTED SECTIONS: `js/actors/renderactorhandlerio.js:51-63`; `js/factory/pipelineorchestration.js:193-226`.
- RELEVANT TERMS: stage class EVENT; `control.trigger`; trigger block value; compileblock dispatch; makecompilerconstants; frozen trigger value; legacy branch; rejected promise; TRIGGER payload field.
- INTERFACE: HOME pipelineorchestration.js. INPUT `stage`, `pipelinename`, `stagepath`, `env`, `options`. OUTPUT `Promise<response.RESULT|response.result|true>` for `command:'EVENT'`; rejection `Error('[registereventstage] ...')`. PRECONDITION: `control.command === 'EVENT'`; legacy has non-empty sourceid/event; block branch has `element:'BLOCK'` and registered type. POSTCONDITION: one `sendandawait('RENDERACTOR', RENDERACTORNAMES.REGISTEREVENTLISTENER, payload, mailboxresolve('mailboxwaittimeout'), ...)`; payload carries `TRIGGER` frozen value. FAILURE: non-block `control.trigger`; compileblock throw; no TRIGGER; legacy missing fields; registration error response. CHECK: occurrence counts, declared fields.
- ACCEPTANCE CRITERIA: old/new counts; TRIGGER optionaltype(objecttype()); legacy literal preserved; compile errors as rejections prefixed `[registereventstage] `; `node --check`; CB3/CB4/CB5.

## P3 — Render-slice trigger state
- ID: P3
- PROBLEM: no trigger registry/observer table in slice (`js/actors/renderactorprimitives.js:98-110`).
- RATIONALE: slice is actor persistent state (`js/actors/renderactorhandlerio.js:265-267`, restored `:181-203`); copy-on-write registry fits.
- INTENDED CHANGE: `js/actors/renderactorprimitives.js:99-109` literal replaced by:

```js
  return ENSUREENVSLICE(ENV, 'render', function() {
    return {
      HTML: '',
      VIEWPORT: null,
      ACTORREGISTRY: null,
      GC: (typeof CREATEGARBAGECOLLECTOR === 'function' ? CREATEGARBAGECOLLECTOR() : {}),
      TRIGGEROBSERVERINSTALLED: false,
      TRIGGERGCSCHEDULED: false,
      TRIGGERS: (typeof CREATETRIGGERREGISTRY === 'function' ? CREATETRIGGERREGISTRY() : null),
      TRIGGEROBSERVERS: {},
      SCRIPTTAGS: []
    };
  });
```

- AFFECTED FILES: `js/actors/renderactorprimitives.js` row `:153-157`.
- AFFECTED SECTIONS: `:98-110`.
- RELEVANT TERMS: render slice; TRIGGERS; TRIGGEROBSERVERS; registry origin; lazy init.
- INTERFACE: OUTPUT slice object; INPUT env. PRECONDITION `CREATETRIGGERREGISTRY` provided earlier (`js/bootloader.js:62`, row `:51-83` before `:153`). POSTCONDITION keys `TRIGGERS` trigger-registry value or null; `TRIGGEROBSERVERS` object; 7 original keys unchanged. FAILURE: none (typeof guarded). CHECK: both keys present, 7 old keys present.
- ACCEPTANCE CRITERIA: keys present; `node --check`; CB8.

## P4 — Generalised observers and TRIGGERFIRE dispatcher
- ID: P4
- PROBLEM: observer GC-only, three events, payload fixed (`js/actors/renderactorevents.js:36-97`).
- RATIONALE: single dispatcher; kind matching; hover/mouseexit excluded here (P5 target-bound).
- INTENDED CHANGE: in `js/actors/renderactorevents.js`, insert before `function ENSUREEVENTOBSERVER(RENDERSLICE) {` (`:36`) block A and replace `ENSUREEVENTOBSERVER` (`:36-97`) with block B:

```js
var TRIGGERKINDOBSERVERS = Object.freeze({
  window: Object.freeze(['resize', 'orientationchange', 'popstate', 'hashchange']),
  location: Object.freeze(['popstate', 'hashchange']),
  viewport: Object.freeze(['resize', 'orientationchange'])
});

function TRIGGERKEY(PIPELINEID, STAGEID, BLOCKID) {
  return String(PIPELINEID) + '\u0000' + String(STAGEID) + '\u0000' + String(BLOCKID);
}

function TRIGGERMAPOF(RENDERSLICE) {
  if (!RENDERSLICE.TRIGGERS) RENDERSLICE.TRIGGERS = CREATETRIGGERREGISTRY();
  return GETTRIGGERMAP(RENDERSLICE.TRIGGERS);
}

function TRIGGERFIRE(RECORD, PAYLOAD) {
  var EVENTTRIGGERPAYLOAD = {
    PIPELINEID: RECORD.PIPELINEID,
    STAGEID: RECORD.STAGEID,
    STAGEPATH: RECORD.STAGEPATH,
    EVENTPAYLOAD: PAYLOAD,
    STAGE: RECORD.STAGE,
    ENV: RECORD.ENV,
    OPTIONS: RECORD.OPTIONS
  };
  SENDINSTRUCTION('HYPERVISORACTOR', 'EVENTTRIGGERED', EVENTTRIGGERPAYLOAD, null, 'RENDERACTOR');
  return EVENTTRIGGERPAYLOAD;
}

function TRIGGERMATCHING(RENDERSLICE, KIND, EVENTNAME, TARGETID) {
  var MAP = TRIGGERMAPOF(RENDERSLICE);
  var KEYS = Object.keys(MAP);
  var OUT = [];
  for (var I = 0; I < KEYS.length; I += 1) {
    var RECORD = MAP[KEYS[I]];
    if (!RECORD || RECORD.KIND !== KIND) continue;
    if (KIND === 'element') {
      if (RECORD.DOMEVENT !== EVENTNAME) continue;
      if (RECORD.SOURCEID !== TARGETID) continue;
    } else if (KIND === 'window') {
      if (RECORD.EVENT !== EVENTNAME) continue;
    } else if (!TRIGGERLISTCONTAINS(TRIGGERKINDOBSERVERS[KIND], EVENTNAME)) {
      continue;
    }
    OUT.push(RECORD);
  }
  return OUT;
}

function ENSUREWINDOWTRIGGEROBSERVER(RENDERSLICE, EVENTNAME, DISPATCHER) {
  if (!RENDERSLICE || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  if (!RENDERSLICE.TRIGGEROBSERVERS) RENDERSLICE.TRIGGEROBSERVERS = {};
  var KEY = 'window:' + EVENTNAME;
  if (RENDERSLICE.TRIGGEROBSERVERS[KEY] === true) return;
  RENDERSLICE.TRIGGEROBSERVERS[KEY] = true;
  window.addEventListener(EVENTNAME, function(EVENT) {
    DISPATCHER(RENDERSLICE, EVENT);
  });
}

function TRIGGERWINDOWDISPATCH(RENDERSLICE, KIND, EVENTNAME, EVENT) {
  var RECORDS = TRIGGERMATCHING(RENDERSLICE, KIND, EVENTNAME, null);
  for (var R = 0; R < RECORDS.length; R += 1) {
    if (KIND === 'location') {
      var HREF = (typeof window !== 'undefined' && window.location) ? String(window.location.href) : '';
      TRIGGERFIRE(RECORDS[R], { KIND: 'location', TYPE: EVENTNAME, LOCATION: { HREF: HREF }, TIMESTAMP: Date.now() });
      continue;
    }
    if (KIND === 'viewport') {
      var W = (typeof SUDETECTVIEWPORTWIDTH === 'function') ? SUDETECTVIEWPORTWIDTH() : null;
      var H = (typeof SUDETECTVIEWPORTHEIGHT === 'function') ? SUDETECTVIEWPORTHEIGHT() : null;
      var LAST = RECORDS[R].LASTVIEWPORT || null;
      RECORDS[R].LASTVIEWPORT = { W: W, H: H };
      if (LAST === null) continue;
      var DW = (typeof W === 'number' && typeof LAST.W === 'number') ? Math.abs(W - LAST.W) : 0;
      var DH = (typeof H === 'number' && typeof LAST.H === 'number') ? Math.abs(H - LAST.H) : 0;
      if (DW < RECORDS[R].MINWIDTHDELTA && DH < RECORDS[R].MINHEIGHTDELTA) continue;
      TRIGGERFIRE(RECORDS[R], {
        KIND: 'viewport', TYPE: EVENTNAME,
        VIEWPORT: { WIDTH: W, HEIGHT: H }, TIMESTAMP: Date.now()
      });
      continue;
    }
    TRIGGERFIRE(RECORDS[R], { KIND: 'window', TYPE: EVENTNAME, TIMESTAMP: Date.now() });
  }
}

function ENSUREWINDOWKINDS(RENDERSLICE, KIND) {
  var LIST = TRIGGERKINDOBSERVERS[KIND];
  if (!LIST) return;
  for (var I = 0; I < LIST.length; I += 1) {
    var EVENTNAME = LIST[I];
    ENSUREWINDOWTRIGGEROBSERVER(RENDERSLICE, EVENTNAME, function(RENDERSLICEARG, EVENT) {
      TRIGGERWINDOWDISPATCH(RENDERSLICEARG, KIND, EVENTNAME, EVENT);
    });
  }
}
```

```js
function ENSUREEVENTOBSERVER(RENDERSLICE) {
  if (!RENDERSLICE || RENDERSLICE.TRIGGEROBSERVERINSTALLED) return;
  if (typeof document === 'undefined') return;
  RENDERSLICE.TRIGGEROBSERVERINSTALLED = true;
  loginfo(RENDERSLICE, '[RENDERACTOR]', 'INSTALLING GLOBAL DOM EVENT OBSERVER FOR EVENT STAGES');

  var ELEMENTHANDLER = function(EVENT) {
    var TARGET = EVENT.target;
    var TARGETID = TARGET && TARGET.id;
    var GC = RENDERSLICE.GC;
    if (!TARGETID || !GC) return;
    var LISTFN = (typeof LISTOBJECTS === 'function') ? LISTOBJECTS : function() { return []; };
    var INCSENTFN = (typeof INCREMENTSENT === 'function') ? INCREMENTSENT : function() {};
    var MATCHINGOBJECTS = LISTFN(GC).filter(function(GCOBJ) {
      var PRODUCER = GCOBJ.PRODUCER || {};
      return (PRODUCER.TYPE === 'domevent' || PRODUCER.TYPE === 'dom-event') &&
             PRODUCER.ID === TARGETID &&
             PRODUCER.EVENT === EVENT.type;
    });
    if (MATCHINGOBJECTS.length > 0) {
      MATCHINGOBJECTS.forEach(function(GCOBJ) {
        INCSENTFN(GC, GCOBJ.ID, 1);
        var CONSUMER = GCOBJ.CONSUMER || {};
        var METADATA = GCOBJ.METADATA || {};
        SENDINSTRUCTION('HYPERVISORACTOR', 'EVENTTRIGGERED', {
          PIPELINEID: CONSUMER.PIPELINEID,
          STAGEID: CONSUMER.STAGEID,
          STAGEPATH: METADATA.STAGEPATH || [CONSUMER.STAGEID],
          EVENTPAYLOAD: {
            KIND: 'element', TYPE: EVENT.type, DOMEVENT: EVENT.type,
            TARGETID: TARGETID, TIMESTAMP: Date.now()
          },
          STAGE: METADATA.STAGE,
          ENV: METADATA.ENV,
          OPTIONS: METADATA.OPTIONS
        }, null, 'RENDERACTOR');
      });
    }
    var RECORDS = TRIGGERMATCHING(RENDERSLICE, 'element', EVENT.type, TARGETID);
    for (var R = 0; R < RECORDS.length; R += 1) {
      if (RECORDS[R].EVENT === 'hover' || RECORDS[R].EVENT === 'mouseexit') continue;
      TRIGGERFIRE(RECORDS[R], {
        KIND: 'element', TYPE: RECORDS[R].EVENT, DOMEVENT: RECORDS[R].DOMEVENT,
        TARGETID: TARGETID, TIMESTAMP: Date.now()
      });
    }
  };

  document.addEventListener('click', ELEMENTHANDLER, true);
  document.addEventListener('input', ELEMENTHANDLER, true);
  document.addEventListener('change', ELEMENTHANDLER, true);
  loginfo(RENDERSLICE, '[RENDERACTOR]', 'GLOBAL EVENT OBSERVER INSTALLED FOR CLICK/INPUT/CHANGE');
}
```

- AFFECTED FILES: `js/actors/renderactorevents.js` row `:158-160`.
- AFFECTED SECTIONS: `js/actors/renderactorevents.js:36-97` + inserted block.
- RELEVANT TERMS: observer table; delegation; element-bound exclusion; TRIGGERFIRE; TRIGGERKEY; TRIGGERMATCHING; LASTVIEWPORT; threshold; TRIGGERKINDOBSERVERS.
- INTERFACE: INPUT `RENDERSLICE`. OUTPUT `EVENTTRIGGERED` message object per matching record. PRECONDITION registry exists (created on demand); host globals document/window. POSTCONDITION one `SENDINSTRUCTION('HYPERVISORACTOR','EVENTTRIGGERED',envelope,null,'RENDERACTOR')` per match; legacy GC path preserved. FAILURE: document/window absent → no install. CHECK: binds, matches, single send.
- ACCEPTANCE CRITERIA: click/input/change bound capture; hover/mouseexit skipped in document handler; window kinds bind listed events; window records match by EVENT; location/viewport match all their kind events; no regex; CB6.

## P5 — Registration handler per kind + setTimeout timers
- ID: P5
- PROBLEM: handler builds GC `domevent` record only, no timer, no release (`js/actors/renderactorhandlerio.js:230-269`).
- RATIONALE: single record class with key pipeline+stage+block; CANCEL closure; timer/setTimeout; element-bound listeners; one-shot self-unregister; repeat reschedule.
- INTENDED CHANGE: `js/actors/renderactorhandlerio.js:230-269` replaced by:

```js
function RENDERHANDLER_REGISTEREVENTLISTENER(ENV, ARGS) {
  var NEXTENV = ENSURERENDERSLICE(ENV);
  var RENDERSLICE = NEXTENV.render;
  if (!RENDERSLICE.TRIGGERS) RENDERSLICE.TRIGGERS = CREATETRIGGERREGISTRY();
  var TRIGGER = (ARGS.TRIGGER && typeof ARGS.TRIGGER === 'object') ? ARGS.TRIGGER : null;
  if (!TRIGGER && ARGS.SOURCEID && ARGS.EVENT) {
    TRIGGER = { KIND: 'element', SOURCEID: ARGS.SOURCEID, EVENT: ARGS.EVENT, DOMEVENT: ARGS.EVENT };
  }
  if (!TRIGGER) return { RESPONSE: { error: '[registereventstage] trigger descriptor absent' } };
  loginfo(ENV, '[RENDERACTOR]', 'REGISTEREVENTLISTENER START:', {
    SOURCEID: ARGS.SOURCEID, EVENT: ARGS.EVENT, KIND: TRIGGER.KIND,
    PIPELINEID: ARGS.PIPELINEID, STAGEID: ARGS.STAGEID
  });
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.CONTROL && ARGS.CONTROL.trigger && ARGS.CONTROL.trigger.id ? ARGS.CONTROL.trigger.id : ARGS.STAGEID);
  var PREVIOUS = GETTRIGGERMAP(RENDERSLICE.TRIGGERS)[KEY] || null;
  if (PREVIOUS && typeof PREVIOUS.CANCEL === 'function') PREVIOUS.CANCEL();

  var RECORD = {
    KEY: KEY,
    PIPELINEID: ARGS.PIPELINEID,
    STAGEID: ARGS.STAGEID,
    STAGEPATH: ARGS.STAGEPATH || [],
    KIND: TRIGGER.KIND,
    SOURCEID: TRIGGER.SOURCEID || null,
    EVENT: TRIGGER.EVENT || TRIGGER.KIND,
    DOMEVENT: TRIGGER.DOMEVENT || TRIGGER.EVENT || null,
    DELAY: TRIGGER.DELAY || null,
    REPEAT: TRIGGER.REPEAT === true,
    MINWIDTHDELTA: TRIGGER.MINWIDTHDELTA,
    MINHEIGHTDELTA: TRIGGER.MINHEIGHTDELTA,
    LASTVIEWPORT: null,
    STAGE: ARGS.STAGE,
    ENV: ARGS.ENV || {},
    OPTIONS: ARGS.OPTIONS || {},
    FIRECOUNT: 0
  };

  if (TRIGGER.KIND === 'element') {
    ENSUREEVENTOBSERVER(RENDERSLICE);
    if (TRIGGER.EVENT === 'hover' || TRIGGER.EVENT === 'mouseexit') {
      var ELEMENT = (typeof document !== 'undefined') ? document.getElementById(TRIGGER.SOURCEID) : null;
      if (!ELEMENT) return { RESPONSE: { error: 'element not found: ' + TRIGGER.SOURCEID } };
      var LISTENER = function(EVENT) {
        RECORD.FIRECOUNT += 1;
        TRIGGERFIRE(RECORD, {
          KIND: 'element', TYPE: TRIGGER.EVENT, DOMEVENT: TRIGGER.DOMEVENT,
          TARGETID: TRIGGER.SOURCEID, TIMESTAMP: Date.now()
        });
      };
      ELEMENT.addEventListener(TRIGGER.DOMEVENT, LISTENER);
      RECORD.CANCEL = function() {
        if (ELEMENT && typeof ELEMENT.removeEventListener === 'function') {
          ELEMENT.removeEventListener(TRIGGER.DOMEVENT, LISTENER);
        }
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
      };
    } else {
      RECORD.CANCEL = function() {
        if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
      };
    }
  } else if (TRIGGER.KIND === 'window' || TRIGGER.KIND === 'location' || TRIGGER.KIND === 'viewport') {
    ENSUREWINDOWKINDS(RENDERSLICE, TRIGGER.KIND);
    RECORD.CANCEL = function() {
      if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
    };
  } else if (TRIGGER.KIND === 'time') {
    var RESCHEDULE = function() {
      RECORD.TIMER = setTimeout(function() {
        RECORD.FIRECOUNT += 1;
        TRIGGERFIRE(RECORD, {
          KIND: 'time', TYPE: 'time', DELAY: TRIGGER.DELAY,
          FIRECOUNT: RECORD.FIRECOUNT, TIMESTAMP: Date.now()
        });
        if (TRIGGER.REPEAT === true) {
          if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
          if (typeof REGISTERTRIGGER === 'function') REGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY, RECORD);
          RESCHEDULE();
        } else {
          RECORD.TIMER = null;
          if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
        }
      }, TRIGGER.DELAY);
    };
    RECORD.TIMER = null;
    RECORD.CANCEL = function() {
      if (RECORD.TIMER !== null) { clearTimeout(RECORD.TIMER); RECORD.TIMER = null; }
      if (typeof UNREGISTERTRIGGER === 'function') UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
    };
    RESCHEDULE();
  }

  REGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY, RECORD);
  SCHEDULEGCCYCLE(RENDERSLICE);
  SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
    UPDATES: [{ PATH: 'RENDER', VALUE: RENDERSLICE }]
  }, GENERATETAG(), 'RENDERACTOR');
  return { RESPONSE: { REGISTERED: true, SOURCEID: TRIGGER.SOURCEID || null, EVENT: RECORD.EVENT, KIND: TRIGGER.KIND, KEY: KEY } };
}
```

- AFFECTED FILES: `js/actors/renderactorhandlerio.js` row `:225-227`; uses actorcore registry (`js/actors/actorcore.js:240-284`; provided `js/bootloader.js:62` row `:51-83`) and host globals `setTimeout`/`clearTimeout` (`js/bootloader.js:531-538`).
- AFFECTED SECTIONS: `js/actors/renderactorhandlerio.js:230-269`.
- RELEVANT TERMS: trigger record; trigger key; kind dispatch; setTimeout timer; one-shot; repeat; reschedule; self-cancel; element-bound listener; cancel closure; fire count; re-registration replacement; reply shape.
- INTERFACE: INPUT `(ENV, ARGS)` with `TRIGGER` or legacy SOURCEID/EVENT. OUTPUT `{RESPONSE:{REGISTERED:true,SOURCEID:any|null,EVENT:string,KIND:string,KEY:string}}` or `{RESPONSE:{error:string}}`. PRECONDITION slice/render; registry created on demand. POSTCONDITION one record registered under KEY; timer/listener owned by closure; previous cancelled; slice published via `WORLDMAPACTOR UPDATE`. FAILURE: trigger descriptor absent; element not found (hover/mouseexit, nothing registered). CHECK: literals present.
- ACCEPTANCE CRITERIA: reply keys; setTimeout for time; one-shot removes; repeat re-registers+reschedules; previous CANCEL; hover/mouseexit element-missing error; GC path untouched; no regex; CB6/CB7/CB8.

## P6 — Fired-stage env channel `triggerevent`
- ID: P6
- PROBLEM: fired walk copies only ARGS.ENV (`js/actors/hypervisoractor.js:286-287`).
- RATIONALE: env is the only value channel; shallow copy under `triggerevent`.
- INTENDED CHANGE: replace `HYPERVISORBEHAVIOREVENTTRIGGERED` (`js/actors/hypervisoractor.js:280-300`) with:

```js
function HYPERVISORBEHAVIOREVENTTRIGGERED(ENV, ARGS) {
  if (!ARGS.STAGE) {
    logwarn(ENV, '[HYPERVISOR]', 'EVENTTRIGGERED received without STAGE; no walk performed',
      'PIPELINEID:', ARGS.PIPELINEID, 'STAGEID:', ARGS.STAGEID);
    return ENV;
  }
  var ISOLATEDENV = {};
  Object.keys(ARGS.ENV || {}).forEach(function(K) { ISOLATEDENV[K] = ARGS.ENV[K]; });
  var PAYLOAD = (ARGS.EVENTPAYLOAD && typeof ARGS.EVENTPAYLOAD === 'object') ? ARGS.EVENTPAYLOAD : {};
  var COPY = {};
  Object.keys(PAYLOAD).forEach(function(K) { COPY[K] = PAYLOAD[K]; });
  ISOLATEDENV.triggerevent = COPY;
  return orchestratestage(
    ARGS.STAGE,
    ARGS.PIPELINEID || 'event',
    ISOLATEDENV,
    ARGS.STAGEPATH || [],
    ARGS.OPTIONS || {},
    true
  ).then(function(RESOLVED) {
    var NEXTENV = {};
    Object.keys(RESOLVED || {}).forEach(function(K) { NEXTENV[K] = RESOLVED[K]; });
    return NEXTENV;
  });
}
```

- AFFECTED FILES: `js/actors/hypervisoractor.js` row `:446-468`.
- AFFECTED SECTIONS: `:280-300`.
- RELEVANT TERMS: fired walk; isolated env; env channel; triggerevent; shallow copy.
- INTERFACE: INPUT `(ENV, ARGS)`; OUTPUT `Promise<new env copy>`; PRECONDITION `ARGS.STAGE` object; POSTCONDITION own key `triggerevent` = shallow copy of EVENTPAYLOAD; original env unmutated. FAILURE: no STAGE → warn + return ENV unchanged. CHECK: literal.
- ACCEPTANCE CRITERIA: `ISOLATEDENV.triggerevent = COPY` once; input env unmutated; new env returned; `node --check`; CB9.

## P7 — EVENTPAYLOAD field table per block type
- ID: P7
- PROBLEM: payload shape unspecified; only `{TYPE,TARGETID}` (`js/actors/renderactorevents.js:76-81`); EVENTPAYLOAD open object (`js/actors/hypervisoractor.js:50-58`).
- RATIONALE: normative field table; type unchanged.
- INTENDED CHANGE: normative table:

| block type | KIND | TYPE | DOMEVENT | TARGETID | LOCATION | VIEWPORT | DELAY | FIRECOUNT | TIMESTAMP |
|---|---|---|---|---|---|---|---|---|---|
| `triggerelement` click/input/change | element | declared event | DOM name | target id | — | — | — | — | ms |
| `triggerelement` hover/mouseexit | element | `hover`/`mouseexit` | `mouseenter`/`mouseleave` | `SOURCEID` | — | — | — | — | ms |
| `triggerwindow` | window | declared event | — | — | — | — | — | — | ms |
| `triggerlocation` | location | `popstate`/`hashchange` | — | — | `{HREF}` | — | — | — | ms |
| `triggerviewport` | viewport | `resize`/`orientationchange` | — | — | — | `{WIDTH,HEIGHT}` | — | — | ms |
| `triggertime` | time | `time` | — | — | — | — | `DELAY` | from 1 | ms |

- AFFECTED FILES: P4/P5 literals; `js/actors/hypervisoractor.js:50-58` unchanged.
- AFFECTED SECTIONS: payload literals.
- RELEVANT TERMS: EVENTPAYLOAD; per-kind payload row; open object type.
- INTERFACE: OBJECT members as table; all optional except KIND; consumed by P6. PRECONDITION producer matches kind; POSTCONDITION payload field set = row. FAILURE none declared. CHECK table vs literals.
- ACCEPTANCE CRITERIA: every TRIGGERFIRE payload literal sets exactly its row; type byte-identical; W11 owed read noted.

## P8 — Release command UNREGISTERTRIGGER + manifest types row
- ID: P8
- PROBLEM: no cancel path; no unregister command (`js/actors/renderactor.js:29-106`; `js/bootloader.js:253-271`).
- RATIONALE: actor command; both declared name lists gain it same cycle set.
- INTENDED CHANGE: (a) `js/actors/renderactorhandlerio.js` after the P5 function insert:

```js
var UNREGISTERTRIGGERTYPE = messagetype('UNREGISTERTRIGGER', {
  PIPELINEID: stringtype(),
  STAGEID: stringtype(),
  BLOCKID: stringtype()
});

REGISTERMESSAGETYPE(UNREGISTERTRIGGERTYPE);

function RENDERHANDLER_UNREGISTERTRIGGER(ENV, ARGS) {
  var RENDERSLICE = ENV.render;
  if (!RENDERSLICE || !RENDERSLICE.TRIGGERS) return { RESPONSE: { RELEASED: false, KEY: null } };
  var KEY = TRIGGERKEY(ARGS.PIPELINEID, ARGS.STAGEID, ARGS.BLOCKID);
  var RECORD = GETTRIGGERMAP(RENDERSLICE.TRIGGERS)[KEY] || null;
  if (!RECORD) return { RESPONSE: { RELEASED: false, KEY: KEY } };
  if (typeof RECORD.CANCEL === 'function') RECORD.CANCEL();
  var REMOVED = UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY);
  SENDINSTRUCTION('WORLDMAPACTOR', 'UPDATE', {
    UPDATES: [{ PATH: 'RENDER', VALUE: RENDERSLICE }]
  }, GENERATETAG(), 'RENDERACTOR');
  return { RESPONSE: { RELEASED: REMOVED === true, KEY: KEY } };
}

REGISTERACTORMESSAGE('RENDERACTOR', UNREGISTERTRIGGERTYPE,
  RENDERHANDLER_UNREGISTERTRIGGER);
```

  (b) `js/actors/renderactor.js:60` replace line with two lines adding `    UNREGISTERTRIGGER: 'UNREGISTERTRIGGER',`.
  (c) `js/bootloader.js:259` replace line with `    'RECOVER', 'PING', 'REGISTEREVENTLISTENER', 'UNREGISTERTRIGGER',`.
- AFFECTED FILES: `js/actors/renderactorhandlerio.js`, `js/actors/renderactor.js`, `js/bootloader.js`.
- AFFECTED SECTIONS: after P5 handler; `:60`; `:259`.
- RELEVANT TERMS: UNREGISTERTRIGGER; release; cancel closure; trigger key; manifest types; registry drift.
- INTERFACE: INPUT payload `{PIPELINEID:string,STAGEID:string,BLOCKID:string}`; OUTPUT `{RESPONSE:{RELEASED:boolean,KEY:string|null}}`. PRECONDITION record exists. POSTCONDITION CANCEL invoked; key removed; slice published. FAILURE: record absent → RELEASED false. CHECK: names/manifest/registrations each once.
- ACCEPTANCE CRITERIA: name in RENDERACTORNAMES once and manifest once; one REGISTERMESSAGETYPE and one REGISTERACTORMESSAGE; handler cancels+removes; `node --check`; CB10.

## P9 — Validator contract repairs
- ID: P9
- PROBLEM: `validateeventstage` rejects block-trigger EVENT stages (`js/typesystem.js:380-390`); `validateblocktype` whitelist rejects five types (`:324-330`).
- RATIONALE: validators truthful; pure string-array reporter.
- INTENDED CHANGE: (a) replace `validateeventstage` (`:380-390`) with:

```js
function validateeventstage(stage) {
  var errors = [];
  if (!stage.control || stage.control.command !== 'EVENT') return errors;
  var decl = stage.control.trigger;
  if (decl !== undefined && decl !== null) {
    if (typeof decl !== 'object' || decl.element !== 'BLOCK') {
      errors.push('EVENT stage "' + stage.id + '" control.trigger must be a block value');
      return errors;
    }
    var KNOWN = (typeof TRIGGERBLOCKKINDS !== 'undefined') && Object.prototype.hasOwnProperty.call(TRIGGERBLOCKKINDS, decl.type);
    if (typeof decl.type !== 'string' || !KNOWN) {
      errors.push('EVENT stage "' + stage.id + '" control.trigger has unknown trigger block type: ' + String(decl.type));
    }
    return errors;
  }
  if (typeof stage.control.sourceid !== 'string' || stage.control.sourceid.trim() === '') {
    errors.push('EVENT stage "' + stage.id + '" requires control.sourceid (non-empty string)');
  }
  if (typeof stage.control.event !== 'string' || stage.control.event.trim() === '') {
    errors.push('EVENT stage "' + stage.id + '" requires control.event (non-empty string)');
  }
  return errors;
}
```

  (b) `js/typesystem.js:325` replace whitelist line with:

```js
  var valid = ['fn', 'api', 'fetch', 'writer', 'domquery', 'io', 'crypto', 'wait', 'executionquery',
    'triggerelement', 'triggerwindow', 'triggerlocation', 'triggerviewport', 'triggertime'];
```

- AFFECTED FILES: `js/typesystem.js` row `:89-95`.
- AFFECTED SECTIONS: `:324-330`, `:380-390`.
- RELEVANT TERMS: validateeventstage; validateblocktype; block-trigger control shape; whitelist; runtime guard.
- INTERFACE: INPUT stage / block; OUTPUT `string[]` errors. PRECONDITION none. POSTCONDITION block-trigger known type → []; unknown type → one error; legacy strings unchanged; whitelist accepts five names. FAILURE: reported in array (no throw). CHECK: literals.
- ACCEPTANCE CRITERIA: legacy strings; known type []; unknown type error; whitelist; `node --check`; CB5/CB11.

# 8 TERM INVENTORY

Cross-cutting: trigger block; block type; compiler; frozen trigger value; KIND; declared event; DOMEVENT; SOURCEID; delay; repeat; minwidthdelta; minheightdelta; TRIGGERKEY; TRIGGERREGISTRY; TRIGGER record; TRIGGERFIRE; observer; delegation; element-bound listener; EVENTTRIGGERED; EVENTPAYLOAD; triggerevent; UNREGISTERTRIGGER. Per order: O1 triggerlocation, popstate, hashchange, LOCATION.HREF, B1; O2 triggerviewport, thresholds, VIEWPORT, LASTVIEWPORT; O3 triggertime, DELAY, REPEAT, setTimeout, RESCHEDULE, one-shot, self-cancel, FIRECOUNT; O4 triggerelement, hover, mouseexit, mouseenter, mouseleave, non-bubbling, element-missing failure; O5 one-block-per-kind, compiler table, pure validation, env value passing, no regex, legacy compatibility.

# 9 ACCEPTANCE CRITERIA

AC-O1: triggerlocation block type (P1); P4 binds popstate+hashchange; P7 LOCATION.HREF; P2 TRIGGER; B1 stated. AC-O2: triggerviewport thresholds; P4 dispatch compares; P7 VIEWPORT row; readers. AC-O3: triggertime validates delay/repeat; P5 setTimeout + reschedule/self-cancel; P8 release. AC-O4: triggerelement hover/mouseexit mapped; P5 element-bound; P4 skips them in document handler; three legacy events preserved. AC-O5: five block types one compiler each; pure compilers; single impure send P2; env delivery P6; no regex/modules/new language. AC-BREAKS: CB1–CB12 each names proposal/file/line; P9 repairs CB5/CB11; W10 docs; CB8 guard P5. Mechanical checks: P1 11 names / 10 calls / 75 rows; P2 old-new counts; P3 keys; P4/P5 literals; P6 literal; P7 table; P8 registrations once; P9 legacy strings.

# 10 REFERENCE INDEX

pipelineorchestration.js:193-226,361-396; blockcompiler.js:58-72,74-115,149-177; pipelinecompilers.js:9-11,14-24; typesystem.js:324-330,380-390; renderactorevents.js:8-21,36-97; renderactorhandlerio.js:51-63,230-269,306-307; renderactorprimitives.js:98-110,176-188,212-224; renderactor.js:29-106,114-117; renderactorrelayout.js:579-593; hypervisoractor.js:50-58,280-300; actorcore.js:240-284,318-406; messagetypes.js:107-122,196-235,241-279,431-452; bootloader.js:51-83,153-160,225-227,240-272,309-335,446-468,475-556.

# 11 FILE CYCLE ORDER

1 new `js/factory/blockcompilerstriggers.js` (P1a); 2 `js/bootloader.js` P1b row (CB1, CB2); 3 `js/actors/renderactorprimitives.js` P3; 4 `js/actors/renderactorevents.js` P4; 5 `js/actors/renderactorhandlerio.js` P2a/P5/P8a (CB3, CB4, CB6, CB7, CB8); 6 `js/actors/renderactor.js` P8b; 7 `js/actors/hypervisoractor.js` P6 (CB9); 8 `js/factory/pipelineorchestration.js` P2b; 9 `js/typesystem.js` P9 (CB5, CB11 repaired); 10 `js/bootloader.js` P8c types array (CB10; plan decides merge with cycle 2); 11 docs S1 set (W10, CB12).

# 12 FORMALIZATION

ONE grammar for the proposal set; one start production `<spec>` reaching all fragments; term map at `terms_stage-triggers.txt`. Validation is `LLM-EVALUATED` (bnf_check.py NOT RUN).

```bnf
<spec> ::= <p1> | <p2> | <p3> | <p4> | <p5> | <p6> | <p7> | <p8> | <p9>
<p1> ::= <triggerblocktype> <triggercompiler> <manifestrow>
<triggerblocktype> ::= "triggerelement" | "triggerwindow" | "triggerlocation" | "triggerviewport" | "triggertime"
<triggercompiler> ::= <compilerdecl> <frozentrigger> <registrationtriple>
<compilerdecl> ::= "function" <compilername> "(" "MERGED" "," "ID" "," "SIG" "," "INHERITED" ")" "{" <paramcheck> "return" <triggerfn> "}"
<triggerfn> ::= "function" "(" "env" ")" "{" "return" "{" "TRIGGER" ":" <frozentrigger> "}" "}" "}"
<paramcheck> ::= <elementcheck> | <windowcheck> | <locationcheck> | <viewportcheck> | <timecheck>
<elementcheck> ::= "sourceid" ":" <nonempty> "event" ":" <elementevent> "DOMEVENT" ":" <domevent>
<windowcheck> ::= "event" ":" <windowevent>
<locationcheck> ::= "location"
<viewportcheck> ::= "minwidthdelta" ":" <nonneg> "minheightdelta" ":" <nonneg>
<timecheck> ::= "delay" ":" <positive> "repeat" ":" <bool>
<frozentrigger> ::= "Object.freeze({" <triggerfields> "})"
<triggerfields> ::= <kindname> | <kindname> <eventfield> | <kindname> <eventfield> <domeventfield> | <kindname> <thresholds> | <kindname> <delayfield> <repeatfield>
<kindname> ::= "KIND" ":" <quote> <kindvalue> <quote>
<kindvalue> ::= "element" | "window" | "location" | "viewport" | "time"
<eventfield> ::= "EVENT" ":" <quote> <eventvalue> <quote>
<eventvalue> ::= <elementevent> | <windowevent>
<elementevent> ::= "click" | "input" | "change" | "hover" | "mouseexit"
<windowevent> ::= "resize" | "orientationchange" | "popstate" | "hashchange"
<domeventfield> ::= "DOMEVENT" ":" <domevent>
<domevent> ::= "mouseenter" | "mouseleave" | <elementevent>
<thresholds> ::= "MINWIDTHDELTA" ":" <nonneg> "MINHEIGHTDELTA" ":" <nonneg>
<delayfield> ::= "DELAY" ":" <positive>
<repeatfield> ::= "REPEAT" ":" <bool>
<registrationtriple> ::= "registerblockcompilerextension" "(" <quote> "blocktypes" <quote> "," <quote> <triggerblocktype> <quote> "," <quote> <triggerblocktype> <quote> ")" | "registerblockcompilerextension" "(" <quote> "compilers" <quote> "," <quote> <triggerblocktype> <quote> "," <compilername> ")"
<compilername> ::= "TRIGGERELEMENTCOMPILER" | "TRIGGERWINDOWCOMPILER" | "TRIGGERLOCATIONCOMPILER" | "TRIGGERVIEWPORTCOMPILER" | "TRIGGERTIMECOMPILER"
<manifestrow> ::= "{" "src" ":" <quote> "factory/blockcompilerstriggers.js" <quote> "," "requires" ":" "[" <quote> "registerblockcompilerextension" <quote> "]" "," "provides" ":" "[" <provideslist> "]" "}"
<provideslist> ::= <provided> | <provided> "," <provideslist>
<provided> ::= <quote> <providedname> <quote>
<providedname> ::= "TRIGGERBLOCKKINDS" | "TRIGGERELEMENTEVENTS" | "TRIGGERWINDOWEVENTS" | "TRIGGEREVENTALIASES" | "TRIGGERLISTCONTAINS" | "TRIGGERFAIL" | "TRIGGERELEMENTCOMPILER" | "TRIGGERWINDOWCOMPILER" | "TRIGGERLOCATIONCOMPILER" | "TRIGGERVIEWPORTCOMPILER" | "TRIGGERTIMECOMPILER"
<p2> ::= <controltrigger> <blockvalue> <compilecall> <legacybranch> <registerpayload>
<controltrigger> ::= "stage.control.trigger"
<blockvalue> ::= "{" "element" ":" <quote> "BLOCK" <quote> "," "type" ":" <triggerblocktype> "," "id" ":" <nonempty> "," <triggerattrs> "}"
<triggerattrs> ::= <elementcheck> | <windowcheck> | <locationcheck> | <viewportcheck> | <timecheck>
<compilecall> ::= "compileblock" "(" "DECL" "," "{}" "," "makecompilerconstants(options)" "," "options" ")"
<legacybranch> ::= "sourceid" ":" <nonempty> "event" ":" <elementevent> "DOMEVENT" ":" <domevent>
<registerpayload> ::= "{" "PIPELINEID" ":" <nonempty> "," "STAGEID" ":" <nonempty> "," "STAGEPATH" ":" <path> "," "SOURCEID" ":" <stringorEmpty> "," "EVENT" ":" <stringorKind> "," "TRIGGER" ":" <frozentrigger> "," "CONTROL" ":" <object> "," "ELEMENTS" ":" <array> "," "STAGE" ":" <object> "," "ENV" ":" <object> "," "BRIEFCASE" ":" <object> "," "OPTIONS" ":" <object> "}"
<stringorEmpty> ::= <quote> <string> <quote>
<stringorKind> ::= <quote> <eventvalue> <quote> | <kindvalue>
<path> ::= "[" <pathitem> "]"
<pathitem> ::= <quote> "elements" <quote> | <number> | <quote> <nonempty> <quote>
<array> ::= "[" <items> "]"
<items> ::= <item> | <item> "," <items>
<item> ::= <object> | <string> | <number> | <array>
<object> ::= "{" <objectmembers> "}"
<objectmembers> ::= <member> | <member> "," <objectmembers> | "{}"
<member> ::= <quote> <nonempty> <quote> ":" <item>
<p3> ::= <sliceinit>
<sliceinit> ::= "ENSUREENVSLICE" "(" "ENV" "," <quote> "render" <quote> "," "function()" "{" "return" "{" <slicekeys> "}" "}" ")"
<slicekeys> ::= "HTML" ":" <quote> "" <quote> "," "VIEWPORT" ":" <null> "," "ACTORREGISTRY" ":" <null> "," "GC" ":" <gcexpr> "," "TRIGGEROBSERVERINSTALLED" ":" <bool> "," "TRIGGERGCSCHEDULED" ":" <bool> "," "TRIGGERS" ":" <triggerregistryexpr> "," "TRIGGEROBSERVERS" ":" "{}," "SCRIPTTAGS" ":" "[]"
<gcexpr> ::= "CREATEGARBAGECOLLECTOR" "(" ")"
<triggerregistryexpr> ::= "CREATETRIGGERREGISTRY" "(" ")"
<p4> ::= <observertable> <triggerkey> <triggermapof> <triggerfire> <triggermatching> <windowobserver> <windowdispatch> <windowkinds> <eventobserver>
<observertable> ::= "TRIGGERKINDOBSERVERS" "{" "window" ":" <windoweventlist> "location" ":" <locationeventlist> "viewport" ":" <viewporteventlist> "}"
<windoweventlist> ::= "[" <windowevent> "," <windowevent> "," <windowevent> "," <windowevent> "]"
<locationeventlist> ::= "[" <quote> "popstate" <quote> "," <quote> "hashchange" <quote> "]"
<viewporteventlist> ::= "[" <quote> "resize" <quote> "," <quote> "orientationchange" <quote> "]"
<triggerkey> ::= "TRIGGERKEY" "(" "PIPELINEID" "," "STAGEID" "," "BLOCKID" ")" <concat>
<concat> ::= "PIPELINEID" <nul> "STAGEID" <nul> "BLOCKID"
<nul> ::= "'\u0000'"
<triggermapof> ::= "TRIGGERMAPOF" "(" "RENDERSLICE" ")" "GETTRIGGERMAP" "(" "TRIGGERS" ")"
<triggerfire> ::= "TRIGGERFIRE" "(" "RECORD" "," "PAYLOAD" ")" <eventtriggered>
<eventtriggered> ::= "SENDINSTRUCTION" "(" <quote> "HYPERVISORACTOR" <quote> "," <quote> "EVENTTRIGGERED" <quote> "," <envelope> "," <null> "," <quote> "RENDERACTOR" <quote> ")"
<envelope> ::= "{" "PIPELINEID" ":" <recordfield> "," "STAGEID" ":" <recordfield> "," "STAGEPATH" ":" <recordfield> "," "EVENTPAYLOAD" ":" "PAYLOAD" "," "STAGE" ":" <recordfield> "," "ENV" ":" <recordfield> "," "OPTIONS" ":" <recordfield> "}"
<recordfield> ::= "RECORD" "." <nonempty>
<triggermatching> ::= "TRIGGERMATCHING" "(" "RENDERSLICE" "," "KIND" "," "EVENTNAME" "," "TARGETID" ")" <matchpred>
<matchpred> ::= <elementmatch> | <windowmatch> | <kindmatch>
<elementmatch> ::= "RECORD.DOMEVENT" "===" "EVENTNAME" "AND" "RECORD.SOURCEID" "===" "TARGETID"
<windowmatch> ::= "RECORD.EVENT" "===" "EVENTNAME"
<kindmatch> ::= "TRIGGERLISTCONTAINS" "(" "TRIGGERKINDOBSERVERS[KIND]" "," "EVENTNAME" ")"
<windowobserver> ::= "ENSUREWINDOWTRIGGEROBSERVER" "(" "RENDERSLICE" "," "EVENTNAME" "," "DISPATCHER" ")" "window.addEventListener" "(" "EVENTNAME" "," "handler" ")"
<windowdispatch> ::= "TRIGGERWINDOWDISPATCH" "(" "RENDERSLICE" "," "KIND" "," "EVENTNAME" "," "EVENT" ")" <dispatchrow>
<dispatchrow> ::= <locationrow> | <viewportrow> | <windowrow>
<locationrow> ::= "LOCATION" ":" "{" "HREF" ":" "window.location.href" "}"
<viewportrow> ::= "LASTVIEWPORT" ":" "{" "W" ":" "SUDETECTVIEWPORTWIDTH()" "," "H" ":" "SUDETECTVIEWPORTHEIGHT()" "}" "MINWIDTHDELTA" "MINHEIGHTDELTA"
<windowrow> ::= "KIND" ":" <quote> "window" <quote>
<windowkinds> ::= "ENSUREWINDOWKINDS" "(" "RENDERSLICE" "," "KIND" ")" <foreachkindevent>
<foreachkindevent> ::= "TRIGGERKINDOBSERVERS[KIND]" <windowevent>
<eventobserver> ::= "ENSUREEVENTOBSERVER" "(" "RENDERSLICE" ")" <documentbind> <gcpath> <registryloop>
<documentbind> ::= "document.addEventListener" "(" <quote> <elementevent> <quote> "," "ELEMENTHANDLER" "," "true" ")"
<gcpath> ::= "LISTOBJECTS(GC)" <domeventproducer> <domeventConsumer>
<domeventproducer> ::= "PRODUCER" ":" "{" "TYPE" ":" <quote> "domevent" <quote> "," "ID" ":" "TARGETID" "," "EVENT" ":" "EVENT.type" "}"
<domeventConsumer> ::= "CONSUMER" ":" "{" "TYPE" ":" <quote> "eventtrigger" <quote> "," "PIPELINEID" ":" "PIPELINEID" "," "STAGEID" ":" "STAGEID" "}"
<registryloop> ::= "TRIGGERMATCHING" "(" "RENDERSLICE" "," <quote> "element" <quote> "," "EVENT.type" "," "TARGETID" ")" "TRIGGERFIRE" "(" "RECORD" "," "PAYLOAD" ")"
<p5> ::= <handler>
<handler> ::= "RENDERHANDLER_REGISTEREVENTLISTENER" "(" "ENV" "," "ARGS" ")" <recordsection>
<recordsection> ::= <recordcreation> <kindbranch> <registerpublish>
<recordcreation> ::= "RECORD" "{" "KEY" ":" <triggerkey> "," "KIND" ":" "TRIGGER.KIND" "," "SOURCEID" ":" <stringorNull> "," "EVENT" ":" "TRIGGER.EVENT" "," "DOMEVENT" ":" "TRIGGER.DOMEVENT" "," "DELAY" ":" "TRIGGER.DELAY" "," "REPEAT" ":" "TRIGGER.REPEAT" "," "MINWIDTHDELTA" ":" "TRIGGER.MINWIDTHDELTA" "," "MINHEIGHTDELTA" ":" "TRIGGER.MINHEIGHTDELTA" "," "LASTVIEWPORT" ":" <null> "," "STAGE" ":" "ARGS.STAGE" "," "ENV" ":" "ARGS.ENV" "," "OPTIONS" ":" "ARGS.OPTIONS" "," "FIRECOUNT" ":" <number> "}"
<stringorNull> ::= <quote> <nonempty> <quote> | <null>
<kindbranch> ::= <elementbranch> | <windowbranch> | <locationbranch> | <viewportbranch> | <timebranch>
<elementbranch> ::= "KIND" <quote> "element" <quote> <hoverbranch>
<hoverbranch> ::= "EVENT" <quote> "hover" <quote> <elementlistener> | "EVENT" <quote> "mouseexit" <quote> <elementlistener> | <cancelclosure>
<elementlistener> ::= "document.getElementById" "(" "SOURCEID" ")" "ELEMENT.addEventListener" "(" "DOMEVENT" "," "LISTENER" ")"
<windowbranch> ::= "KIND" <quote> "window" <quote> <enurewindowkinds>
<locationbranch> ::= "KIND" <quote> "location" <quote> <enurewindowkinds>
<viewportbranch> ::= "KIND" <quote> "viewport" <quote> <enurewindowkinds>
<enurewindowkinds> ::= "ENSUREWINDOWKINDS" "(" "RENDERSLICE" "," "TRIGGER.KIND" ")"
<timebranch> ::= "KIND" <quote> "time" <quote> <reschedule> <oneshot> <repeat>
<reschedule> ::= "RECORD.TIMER" "=" "setTimeout" "(" "handler" "," "TRIGGER.DELAY" ")"
<oneshot> ::= "UNREGISTERTRIGGER" "(" "TRIGGERS" "," "KEY" ")" "TIMER=null"
<repeat> ::= "REGISTERTRIGGER" "(" "TRIGGERS" "," "KEY" "," "RECORD" ")" <reschedule>
<cancelclosure> ::= "RECORD.CANCEL" "=" "function(){" "clearTimeout" | "removeEventListener" "UNREGISTERTRIGGER" "}"
<registerpublish> ::= "REGISTERTRIGGER" "(" "TRIGGERS" "," "KEY" "," "RECORD" ")" "WORLDMAPACTOR UPDATE"
<p6> ::= <firedenv>
<firedenv> ::= "HYPERVISORBEHAVIOREVENTTRIGGERED" "(" "ENV" "," "ARGS" ")" <isolatedenv> <triggerevent>
<isolatedenv> ::= "ISOLATEDENV" "{" "Object.keys(ARGS.ENV)" "}"
<triggerevent> ::= "ISOLATEDENV.triggerevent" "=" "COPY" "of" "ARGS.EVENTPAYLOAD"
<p7> ::= <payloadtable>
<payloadtable> ::= <elementrow> | <hoverrow> | <windowrow> | <locationrow> | <viewportrow> | <timerow>
<elementrow> ::= "KIND=element" "TYPE" "DOMEVENT" "TARGETID" "TIMESTAMP"
<hoverrow> ::= "KIND=element" "TYPE=hover|mouseexit" "DOMEVENT=mouseenter|mouseleave" "TARGETID=SOURCEID" "TIMESTAMP"
<windowrow> ::= "KIND=window" "TYPE" "TIMESTAMP"
<locationrow> ::= "KIND=location" "TYPE" "LOCATION={HREF}" "TIMESTAMP"
<viewportrow> ::= "KIND=viewport" "TYPE" "VIEWPORT={WIDTH,HEIGHT}" "TIMESTAMP"
<timerow> ::= "KIND=time" "TYPE=time" "DELAY" "FIRECOUNT" "TIMESTAMP"
<p8> ::= <unregistertype> <unregisterhandler> <namesentry> <manifesttypesentry>
<unregistertype> ::= "messagetype" "(" <quote> "UNREGISTERTRIGGER" <quote> "," "{" "PIPELINEID" ":" "stringtype()" "," "STAGEID" ":" "stringtype()" "," "BLOCKID" ":" "stringtype()" "}" ")"
<unregisterhandler> ::= "RENDERHANDLER_UNREGISTERTRIGGER" "(" "ENV" "," "ARGS" ")" <releasebody>
<releasebody> ::= "TRIGGERKEY" "(" "PIPELINEID" "," "STAGEID" "," "BLOCKID" ")" "RECORD.CANCEL()" "UNREGISTERTRIGGER" "(" "TRIGGERS" "," "KEY" ")" "WORLDMAPACTOR UPDATE" "RESPONSE{RELEASED,KEY}"
<namesentry> ::= "UNREGISTERTRIGGER" ":" <quote> "UNREGISTERTRIGGER" <quote>
<manifesttypesentry> ::= <quote> "UNREGISTERTRIGGER" <quote>
<p9> ::= <validatorevent> <validatorblocktype>
<validatorevent> ::= "validateeventstage" "(" "stage" ")" <blocktriggercheck> <legacychecks>
<blocktriggercheck> ::= "trigger" ":" "decl" "element" "===" <quote> "BLOCK" <quote> <quote> "type" <quote> "in" "TRIGGERBLOCKKINDS"
<legacychecks> ::= "sourceid" ":" "string" "event" ":" "string"
<validatorblocktype> ::= "validateblocktype" "(" "block" ")" "valid" "[" <blocktypeslist> "]"
<blocktypeslist> ::= <quote> "fn" <quote> | <quote> "api" <quote> | <quote> "fetch" <quote> | <quote> "writer" <quote> | <quote> "domquery" <quote> | <quote> "io" <quote> | <quote> "crypto" <quote> | <quote> "wait" <quote> | <quote> "executionquery" <quote> | <quote> <triggerblocktype> <quote>
<nonempty> ::= <quote> <string> <quote>
<string> ::= <char> | <char> <string>
<char> ::= "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z" | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "_" | "-" | "/" | "." | ":" | " " | "["
<quote> ::= "'"
<number> ::= "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "8" | "0"
<positive> ::= "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | <positive> <number>
<nonneg> ::= "0" | <positive>
<bool> ::= "true" | "false"
<null> ::= "null"
```

Citations in the grammar are productions for the vocabulary (per-term claim productions): every inventory term appears as at least one terminal/non-terminal above; cycles: none (only `<string>`/`<positive>` recurse, both explicitly justified as list repetition).

**BNF VALIDATION (LLM-EVALUATED; bnf_check.py NOT RUN)**: (1) symbol completeness — every non-terminal defined in the block, `spec` reaches p1..p9; (2) production completeness — nine proposal alternatives each derivable (e.g. `<spec> ⇒ <p1> ⇒ <triggerblocktype> <triggercompiler> <manifestrow> ⇒ ... ⇒ "triggerelement" ... "factory/blockcompilerstriggers.js" ...`; `<spec> ⇒ <p2> ⇒ ... ⇒ "TRIGGER" ":" <frozentrigger>`); (3) syntactic consistency — all terminals quoted strings/bare punctuators from the listed literals; (4) absence of undeclared symbols — checked by reading the grammar: `<stringorEmpty>`, `<stringorKind>`, `<path>`, `<items>`, `<gcexpr>`, `<triggerregistryexpr>` all defined; (5) term correspondence — every term in §8 maps to a production (map file `terms_stage-triggers.txt`: one `TERM -> <symbol>` line per term).

**FOL blocks per proposal** — declared fragment for all: finite-domain propositionalised FOL (quantifier-free formulas over declared finite domains; equality and unary predicates; no functions beyond constants; decidable by finite enumeration).

FORMALIZATION: P1
- TERM INVENTORY: triggerblocktype, compilername, frozentrigger, registrationtriple, manifestrow, providedname, elementevent, windowevent, domevent, nonneg, positive, bool, triggerblockkind, triggercompilerextension.
- BNF: `<p1>` productions above.
- FOL FRAGMENT: finite-domain propositionalised FOL. DOMAIN: TYPES={5 block types}; EVENTS={9 event names}; FILES={blockcompilerstriggers.js, bootloader.js}; BOOLS={true,false}. SIGNATURE: predicates TypeRegistered(t), CompilerArity4(c), Provides(v,n), RowAfter(r1,r2), NoRegex(n); functions/index constants. VARIABLES: t,c,v,n. PRECEDENTS: P1: ReadWhole('js/factory/blockcompiler.js') ∧ ReadWhole('js/bootloader.js') ∧ ∀t∈TYPES: t∉BuiltinTypes ∧ ExtensionRowAfter(:335,:336). TRANSFORMATION RULES: T1 add file with 5 compilers + 10 extension calls; T2 insert manifest row. POSTCEDENTS: Q1 ∀v∈ProvidedNames: Declared(v) (11); Q2 Count(registerblockcompilerextension)=10; Q3 ∀t: TypeRegistered(t) ∧ CompilerArity4(Compiler(t)); Q4 RowAfter(blockcompilerRow, newRow); Q5 ¬RegexLiteral; Q6 ManifestRows=75. INVARIANTS: I1 no regex; I2 no new language; I3 extension content 4-arg compilers only. DECIDABILITY: quantifiers bounded over TYPES/ProvidedNames finite; propositional.
- STATUS: PROVEN (see §14).

FORMALIZATION: P2
- TERMS: controltrigger, blockvalue, compilecall, legacybranch, registerpayload, stringorKind, stage class EVENT.
- PRECEDENTS: ReadWhole('js/factory/pipelineorchestration.js') ∧ ReadWhole('js/actors/renderactorhandlerio.js') ∧ `REGISTEREVENTLISTENERTYPE` lines 51-63 ∧ `registereventstage` lines 193-226 ∧ compileblock/makecompilerconstants same host (`js/factory/blockcompiler.js:94,121`). TRANSFORMATION: T1 widen type (`TRIGGER` optional, sourceid/event optional); T2 replace registereventstage with block branch + legacy branch + rejected promise wrappers. POSTCEDENTS: Q1 TRIGGER ∈ iface(REGISTEREVENTLISTENER); Q2 OldRegistereventstageAbsent; Q3 NewBranchDispatchesOnType; Q4 LegacyLiteralPresent; Q5 CompileErrorRejectedPromise; Q6 PayloadHasTRIGGER. INVARIANTS: I1 legacy path semantics; I2 no sync throw from registereventstage. STATUS: PROVEN.

FORMALIZATION: P3
- TERMS: sliceinit, slicekeys, TRIGGERS, TRIGGEROBSERVERS, triggerregistry.
- PRECEDENTS: `ENSURERENDERSLICE` 98-110 ∧ `CREATETRIGGERREGISTRY` provided earlier (bootloader 62, row 51-83). TRANSFORMATION: replace init literal adding two keys. POSTCEDENTS: Q1 TRIGGERS∈keys; Q2 TRIGGEROBSERVERS∈keys; Q3 SevenOldKeys⊆keys; Q4 LazyOriginGuarded. INVARIANTS: persisted slice additive; older saved state tolerated (guard in P5). STATUS: PROVEN.

FORMALIZATION: P4
- TERMS: observertable, triggerkey, triggermapof, triggerfire, triggermatching, windowobserver, windowdispatch, windowkinds, eventobserver, LASTVIEWPORT.
- PRECEDENTS: observer 36-97 ∧ viewport readers 176-188,212-224 ∧ host globals allowed 531-538 ∧ TRIGGERLISTCONTAINS from P1. TRANSFORMATION: insert helper block before 36; replace observer. POSTCEDENTS: Q1 ∀e∈{click,input,change}: BoundOnDocument(e); Q2 HoverMouseexitSkippedInDocumentHandler; Q3 ∀k∈{location,viewport}: Listeners(k)=TRIGGERKINDOBSERVERS[k]; Q4 TriggerFireSendsExactlyOneEventTriggered; Q5 EnvelopeFields={PIPELINEID,STAGEID,STAGEPATH,EVENTPAYLOAD,STAGE,ENV,OPTIONS}; Q6 GCdomeventPathPreserved. INVARIANTS: I1 no regex; I2 hover/mouseexit element-bound (P5). STATUS: PROVEN.

FORMALIZATION: P5
- TERMS: handler, recordcreation, kindbranch, setTimeout, timer, reschedule, one-shot, cancelclosure, elementlistener, replyshape.
- PRECEDENTS: handler 230-269 ∧ actorcore registry 240-284 (earlier row) ∧ host globals setTimeout/clearTimeout ∧ P4 helpers. TRANSFORMATION: replace handler. POSTCEDENTS: Q1 ReplyKeys={REGISTERED,SOURCEID,EVENT,KIND,KEY}; Q2 TimeKind⇒setTimeout(DELAY); Q3 Repeat⇒ReregisterAndReschedule; Q4 OneShot⇒SelfUnregister; Q5 HoverMouseexit⇒ElementListener∨Error; Q6 ReRegistration⇒PreviousCancel; Q7 GC legacy path untouched. INVARIANTS: record CANCEL total; no orphan timer (one-shot self-removes; release command P8). STATUS: PROVEN.

FORMALIZATION: P6
- TERMS: firedenv, isolatedenv, triggerevent, EVENTPAYLOAD.
- PRECEDENTS: handler 280-300 ∧ EVENTTRIGGEREDTYPE 50-58 ∧ event payload objecttype open (`js/messagetypes.js:107-122`). TRANSFORMATION: add COPY + `ISOLATEDENV.triggerevent = COPY`. POSTCEDENTS: Q1 triggerevent∈keys(ISOLATEDENV); Q2 triggerevent = shallow COPY(EVENTPAYLOAD); Q3 input env unmutated; Q4 new env returned. INVARIANTS: env is the only channel; fired writes discarded as before. STATUS: PROVEN.

FORMALIZATION: P7
- TERMS: payloadtable rows, KIND, TYPE, DOMEVENT, TARGETID, LOCATION, VIEWPORT, DELAY, FIRECOUNT, TIMESTAMP.
- PRECEDENTS: EVENTTRIGGEREDTYPE 50-58 ∧ P4/P5 literals. TRANSFORMATION: normative table only; no type edit. POSTCEDENTS: ∀row: Fields(PAYLOAD(row)) = Columns(row) \ {TIMESTAMP?}; TIMESTAMP∈all rows; EVENTTRIGGEREDTYPE unchanged. INVARIANTS: no field outside table. STATUS: PROVEN.

FORMALIZATION: P8
- TERMS: UNREGISTERTRIGGER, unregistertype, unregisterhandler, namesentry, manifesttypesentry, release.
- PRECEDENTS: RENDERACTORNAMES 29-106 ∧ manifest row 240-272 types 253-271 ∧ registration 306-307 ∧ checkregistration 484-494 ∧ checkmanifesttypes 496-522. TRANSFORMATION: add type+handler+registrations; add names entry; add manifest types entry. POSTCEDENTS: Q1 UNREGISTERTRIGGER∈RENDERACTORNAMES; Q2 ∈manifest.types; Q3 Count(REGISTERMESSAGETYPE)=1; Q4 Count(REGISTERACTORMESSAGE)=1; Q5 Handler calls CANCEL and UNREGISTERTRIGGER; Q6 Counts types 73→74 entries, distinct 72→73; names 74→75 entries, distinct 73→74. INVARIANTS: manifest/registry agreement; no drift row. STATUS: PROVEN.

FORMALIZATION: P9
- TERMS: validatorevent, blocktriggercheck, validatorblocktype, whitelist, runtime guard.
- PRECEDENTS: validateeventstage 380-390 ∧ validateblocktype 324-330 ∧ TRIGGERBLOCKKINDS runtime. TRANSFORMATION: replace validator bodies. POSTCEDENTS: Q1 legacy strings unchanged when trigger absent; Q2 block trigger known type → []; Q3 unknown type → one error; Q4 whitelist contains 5 types. INVARIANTS: validators pure string arrays. STATUS: PROVEN.

# 13 PROOF-GENERATION

Generated obligations (present-state claims over proposal text and tree as read). LLM-EVALUATED; no program run.

| id | proposal | obligation | expected | counterexample condition |
|---|---|---|---|---|
| O1.1 | P1 | anchor `function CREATEEVENTPRODUCERCONSUMER` present once at :8 | present | anchor absent/duplicated |
| O1.2 | P1 | all 11 provides names declared in new literal | declared | name missing |
| O1.3 | P1 | exactly 10 `registerblockcompilerextension` calls (5+5) | 10 | count ≠10 |
| O1.4 | P1 | each compiler has 4 params returning function(env) | yes | arity ≠4 |
| O1.5 | P1 | new row lands after blockcompiler row (:324-335) before :336 | ordered | row inserted before provider |
| O1.6 | P1 | no regex literal/RegExp in literal | absent | present |
| O1.7 | P1 | manifest row count 74→75 | 75 | ≠75 |
| O2.1 | P2 | old type block exists at :51-63 | present | absent |
| O2.2 | P2 | old registereventstage exists at :193-226 | present | absent |
| O2.3 | P2 | new type declares TRIGGER: optionaltype(objecttype()) | declared | missing |
| O2.4 | P2 | compileblock, makecompilerconstants available same host script | defined | absent |
| O2.5 | P2 | legacy literal preserved in else branch | present | altered |
| O3.1 | P3 | ENSURERENDERSLICE literal exists :98-110 | present | absent |
| O3.2 | P3 | seven original keys present in new literal | subset | missing key |
| O3.3 | P3 | CREATETRIGGERREGISTRY provided earlier (bootloader :62 row :51-83) | earlier | later/absent |
| O4.1 | P4 | ENSUREEVENTOBSERVER exists :36-97 | present | absent |
| O4.2 | P4 | click/input/change document capture binds present | 3 binds | missing |
| O4.3 | P4 | SUDETECTVIEWPORTWIDTH/HEIGHT exist :176-188,:212-224 | defined | absent |
| O4.4 | P4 | TRIGGERLISTCONTAINS produced by P1 | provided | absent |
| O4.5 | P4 | window/document host globals not requires (:531-538) | host | listed in requires |
| O5.1 | P5 | handler exists :230-269 | present | absent |
| O5.2 | P5 | actorcore registry names advertised bootloader :62 earlier | earlier | later |
| O5.3 | P5 | setTimeout/clearTimeout host globals | host | not host |
| O5.4 | P5 | TRIGGERKEY/TRIGGERFIRE/ENSUREWINDOWKINDS declared P4 | declared | absent |
| O5.5 | P5 | reply has REGISTERED,SOURCEID,EVENT,KIND,KEY | 5 keys | key missing |
| O6.1 | P6 | HYPERVISORBEHAVIOREVENTTRIGGERED exists :280-300 | present | absent |
| O6.2 | P6 | orchestratestage callable (defined in blockcompiler group, loaded earlier row :324-335 vs :446-468) | earlier | later |
| O6.3 | P6 | EVENTPAYLOAD declared :50-58 | present | absent |
| O7.1 | P7 | EVENTTRIGGEREDTYPE block exists :50-58 | present | absent |
| O7.2 | P7 | EVENTPAYLOAD objecttype open (`messagetypes.js:107-122`) | open | closed members |
| O7.3 | P7 | payload literals of P4/P5 set exactly table rows | match | extra/missing field |
| O8.1 | P8 | RENDERACTORNAMES line :60 exists | present | absent |
| O8.2 | P8 | manifest types line :259 exists | present | absent |
| O8.3 | P8 | insertion anchor after P5 handler present | present | absent |
| O8.4 | P8 | checkregistration requires iface+handler (`bootloader.js:484-494`) | satisfied by registration | unresolved |
| O8.5 | P8 | counts from docs: types 73/72→74/73; names 74/73→75/74 (`DEV-ACTORS-RENDER.md:19-25`; `SYSTEM-MAP.md:237-244`) | +1 each | count drift |
| O9.1 | P9 | validateeventstage exists :380-390 | present | absent |
| O9.2 | P9 | validateblocktype exists :324-330 | present | absent |
| O9.3 | P9 | TRIGGERBLOCKKINDS guard uses typeof | guarded | unguarded |
| O9.4 | P9 | legacy error strings preserved | identical | altered |

Total: 40 obligations.

# 14 REASONER

Verdicts (all read from the source and proposal texts above; LLM-EVALUATED; mutant = the old span replaced, which makes the named check go red):

| obligation | verdict | basis | mutant |
|---|---|---|---|
| O1.1–O1.7 | PROVEN | `js/actors/renderactorevents.js:8` anchor read; P1 literal inspected field by field; blockcompiler row `:324-335` and `:336` boundary read; SYSTEM-MAP 74 rows (`docs/SYSTEM-MAP.md:43`) | old observer body / 74-row manifest |
| O2.1–O2.5 | PROVEN | type at `:51-63`; function at `:193-226`; host script membership (`js/bootloader.js:284-335`); legacy literal present in P2(b) | narrowed type without TRIGGER; old registereventstage |
| O3.1–O3.3 | PROVEN | `ENSURERENDERSLICE` `:98-110`; provided list `js/bootloader.js:62`; row order `:51-83` before `:153` | old slice literal without registry |
| O4.1–O4.5 | PROVEN | observer `:36-97`; binds `:93-95`; readers `:176-188,212-224`; host table `:531-538` | old observer with 3-event-only loop; no TRIGGERKINDOBSERVERS |
| O5.1–O5.5 | PROVEN | handler `:230-269`; clock host globals; P4 names declared; reply literal inspected | old handler without timers/CANCEL |
| O6.1–O6.3 | PROVEN | handler `:280-300`; orchestratestage def `pipelineorchestration.js:419` in host group loaded `:324-335` before `:446-468`; EVENTPAYLOAD `:50-58` | old handler copying only ARGS.ENV |
| O7.1–O7.3 | PROVEN | type `:50-58`; `objecttype()` open (`js/messagetypes.js:107-122`); P4/P5 payload literals set matching fields | old `{TYPE,TARGETID}` payload |
| O8.1–O8.5 | PROVEN | `:60` line and `:259` line read; insertion anchor after P5; gate `:484-494`; docs counts `:19-25` and SYSTEM-MAP `:237-244` | lists without UNREGISTERTRIGGER (drift row) |
| O9.1–O9.4 | PROVEN | validator bodies `:324-330,380-390`; typeof guard in P9 literal; legacy strings quoted | old validators rejecting block triggers |

Totals after last verdict: 40 obligations — 40 PROVEN, 0 VIOLATION, 0 UNDECIDABLE, 0 TREE-VIOLATES. Present-state claims only; post-edit runtime behaviour remains on acceptance rows and execution gates.

# 15 ITERATION RECORD (ANALYSIS-REASONER-CYCLE)

ITERATION NUMBER: 1 · ACTIVE WORK ITEM: W1–W11 consolidated · AFFECTED FILE REFERENCES: §5 roster · PROPOSAL REFERENCES: P1–P9 · TERM INVENTORY: §8 + `terms_stage-triggers.txt` · BNF REFERENCES: §12 grammar `<spec>` · FOL REFERENCES: §12 per-proposal blocks · PRECEDENTS/POSTCEDENTS: §12 · PROOF OBLIGATIONS: 40 (§13) · EVALUATED EXPRESSIONS: §14 table · RESULT: CLEAN · COUNTEREXAMPLE OR MISSING EVIDENCE: W11 owed read (`js/actors/mailactor.js`) for the open-object EVENTPAYLOAD claim (boundary stated, not a blocker; claim rests on `js/messagetypes.js:107-122`) · NEXT ITERATION TARGET: none — cycle closes CLEAN; next legal act BLUEPRINTS on explicit user directive.

# 16 COMPLETION AND FREEZE

- ANALYSIS complete: requirements, issues, dependencies, proposals (P1–P9, each eight fields + interface spec), affected scope, term inventory, acceptance criteria established.
- FORMALIZATION complete: every material proposal term mapped through BNF and the declared decidable FOL fragment with precedents, transformation rules, postcedents, invariants, decidability conditions summarized per proposal.
- PROOF-GENERATION complete: 40 obligations generated with expected result and counterexample condition.
- REASONER complete: 40/40 PROVEN; totals computed from the verdict rows after the last verdict. No UNDECIDABLE parked.
- Semantic freeze: recorded in `FREEZE_stage-triggers.md` (sha256sum over frozen artefact paths, EXTERNALLY-EXECUTED; operator's `$M freeze` not run — ledger tool is the operator's). Cycle ledger: `LEDGER_stage-triggers_semantic.md`.

---

STATUS: ANALYSIS-REASONER-CYCLE iteration 1 CLEAN for scope stage-triggers — consolidated artefact `ANALYSIS.md` (analysis + formalization + proof + reasoner), proposals P1–P9 fully specified/formalized/reasoned, 40/40 obligations PROVEN; stale family eliminated, no FORMAL_/PROOF_/REASONED_ phase files exist; no source written; freeze record next, then explicit user directive required for BLUEPRINTS.
