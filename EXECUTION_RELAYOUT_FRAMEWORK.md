# EXECUTION — relayout framework capability (F1-F9)

Mode: EXECUTION, inside BLUEPRINT-EXECUTION-CYCLE. Nine file cycles, run in roster order, each one
closed by the four gates. Every source write went through
`apply_instructions.py --no-state --root . --dir .modes --inst <INST_...>.json`; no editor, no `sed`,
no heredoc touched a source file. The staged module was verified (`node --check`) before its cycle.

The `--no-state` form is deliberate: this scope has no ledger, and the tree's only ledger belongs to
`pipelines-cleanup-c35` in mode EXECUTION. Initialising one would edit a frozen run's state.

## 1 — File cycles

| # | file | ops | sha256 before → after | bytes | G1 | G2 | G3 | G4 |
|---|---|---|---|---|---|---|---|---|
| F1 | js/messageregistry.js | 1 | a965d6db… → 67e97ddd… | +24 | PASS | n/a (data) | PASS | PASS |
| F2 | js/actors/actorcore.js | 1 | 428c0c3c… → 6f74d644… | +1184 | PASS | PASS | PASS (+4) | PASS |
| F3 | js/actors/renderactorrelayout.js | 1 (create) | absent → 3ec6cb7a… | +24803 | PASS | PASS | n/a (new) | PASS |
| F4 | js/actors/renderactor.js | 2 | 0901c2dd… → 1213a737… | +110 | PASS | PASS | PASS | PASS |
| F5 | js/factory/domqueryconstants.js | 1 | 863829ee… → 50376058… | +12 | PASS | PASS | PASS | PASS |
| F6 | js/bootloader.js | 2 | 36579e85… → 0c6f571d… | +400 | PASS | PASS | PASS | PASS |
| F7 | js/actors/mailactor.js | 1 | 661a892b… → c867080d… | +147 | PASS | PASS | PASS | PASS |
| F8 | js/actors/renderactorprimitives.js | 1 | 654b13a2… → 480261a9… | +12 | PASS | PASS | PASS | PASS |
| F9 | js/factory/blockcompilersblocks.js | 1 | 67d02cc0… → a6d3fa91… | +75 | PASS | PASS | PASS | PASS |

Full digests:

```
67e97ddde115018dca61288368533d4b3e03db84b2879ce61c57928fece2bf92  js/messageregistry.js
6f74d6442773a88763bf22c2a2218f7002829b987658707f50cf38e09d9ea725  js/actors/actorcore.js
3ec6cb7a50eba67d9ec7967bd35cddb652639681295e3d768b4550d795f57c98  js/actors/renderactorrelayout.js
1213a7378974df9f757dc7172a2b985947fa67224309a863c3d8fac6482eaa1d  js/actors/renderactor.js
50376058164824f2da4c58b7e173d0054c32bff734e25b5c8d8b6939626f08d6  js/factory/domqueryconstants.js
0c6f571d6040c94bc68a31139ee9e805747a893a3ece94b3f0b9d3ee28d7e35b  js/bootloader.js
c867080da4a85e7c8219a8d7fb5d077411e23ec240218af198248032de3cd562  js/actors/mailactor.js
480261a93b138671b3590652fd80fac9e59860fc048cf7250416ef871faacdd3  js/actors/renderactorprimitives.js
a6d3fa91e99518a8a0580526fb1a19162297ee7d21342bb5fef24b43f5e78566  js/factory/blockcompilersblocks.js
```

Per-cycle traces: `.modes/TRACE_C0_<slug>.json` (nine files), each carrying the operation ids, the
sha256 pair, `all_instructions_applied`, `no_unauthorised_operation`, `file_checks`, and
`on_disk_readback`.

## 2 — Per-file requirements tables, as executed

**F1 messageregistry** — P4/R4.6. Added `RELAYOUT: 'RELAYOUT'` to the frozen `MESSAGETYPES` literal.
Invariant held: `MAILBOXFILTERTYPES` untouched, inventory unchanged. G4: name present once.

**F2 actorcore** — P2/R2.1. Added `ACTORAFTERHOOKSREF`, `REGISTERACTORAFTERHOOK`,
`GETACTORAFTERHOOKS`, `DISPATCHAFTERHOOKS` before `REGISTERACTORSTATE`. Inventory delta is exactly
those four names (G3); nothing removed; order preserved. G4: `DISPATCHAFTERHOOKS` present once and
`makebehaviour` untouched.

**F3 renderactorrelayout (new)** — P1, P3, P5, and the message of P4. 33-message trigger set, the
measure/census/context functions, the fit policy (stretch with the shared-row share rule, extend,
shrink), the guard ladder, the report, `RELAYOUTPASS`/`SCHEDULE`/`LAST`, the after-hook, the viewport
watch, `RELAYOUTTYPE` + `RENDERHANDLER_RELAYOUT` + both registrations. G4: all twelve `provides`
names F6 claims are declared here.

**F4 renderactor** — P2, P4. `RELAYOUT` added to `RENDERACTORNAMES`; the after-hook registered and
the watch installed beside `REGISTERDISPATCH`. G3: inventory unchanged.

**F5 domqueryconstants** — P4/R4.1. `relayout` joined `domquerymessages` only. G4 asserts its
absence from `domquerysetters` — the setter rule is what would refuse every well-formed call.

**F6 bootloader** — P4, P2. New manifest entry for the module with twelve `provides`, inserted before
the `renderactor.js` row; `RELAYOUT` appended to the renderactor `types` array. G4 checks the row
order and that every claimed name resolves in the module.

**F7 mailactor** — P2/R2.1, the one call site. Inside `INVOKEHANDLER`, the handler's result is now
bound to `OUT`, the hook is invoked in a `try` that cannot change the message's response, and `OUT`
is returned. G4 checks the hook sits between `function INVOKEHANDLER(` and `var EXPECTATIONS = {};`
and that the result binding is intact — a hook that could overwrite `result` would let a layout pass
change a `GETPOSITION` answer.

**F8 renderactorprimitives** — P4/R4.4. **The landing site moved during BLUEPRINTS**: `typesystem.js`
does not carry the domquery command list; `validatedomqueryblock` delegates to
`VALIDATEDOMQUERYCOMMAND` (`typesystem.js:338-351`), which is provided by this file (manifest:147).
The instruction therefore adds `relayout` to `DOMQUERYCOMMANDREGISTRY.messages` only — not to
`setters`, and not to `idexempt`, so the id requirement stands.

**F9 blockcompilersblocks** — P4/R4.5. One dispatch case, `case 'relayout': msgtype = RNAMES.RELAYOUT;`
beside the other domquery cases. `OPTIONS` was already forwarded generically (`OPTIONS:
resolvedoptions`), so no payload change was needed.

## 3 — Gates

- **G1 correctness** — nine cycles, all `all_instructions_applied=True`,
  `no_unauthorised_operation=True`, `file_checks=PASS`, `on_disk_readback=PASS`, exit 0.
- **G2 syntax** — `node --check` on all eight `.js` files that changed plus the new module: PASS, exit
  0 each. (`messageregistry.js` is data inside a `.js` file and was also checked: PASS.)
- **G3 dataflow** — `.modes/AUDIT_relayout.json`: for the eight pre-existing files, `removed: []` and
  `order_preserved: true`; the only additions are F2's four declarations. No declaration moved, so no
  reference outside a moved range exists to leak.
- **G4 contract** — every named row true: manifest row present, row order (new entry before
  `renderactor.js`, after `messagetypes.js` and `mailactor.js`), all twelve `provides` declared,
  `RELAYOUT` in both name tables and in the manifest `types`, `relayout` a message and not a setter in
  both command lists, registration and hook present once.
- **Behaviour** — `.modes/SMOKE_relayout.txt`: `SMOKE: PASS (26 checks)`, exit 0. It loads the real
  files in manifest order into a Node context (no DOM), then asserts: the six globals exist;
  `RESOLVEHANDLER('RENDERACTOR','RELAYOUT')` returns the handler (so the dispatch key works); the
  validator accepts `{id}` and refuses `{}`; both command lists agree; a pass returns a
  `root-absent` report rather than throwing; the report survives JSON and carries no element
  reference; a read schedules nothing while `SETHTML` schedules exactly one token and a second
  schedule coalesces onto it; `RELAYOUT` is absent from the trigger set.

## 4 — Deviations and their resolution

None at execution. One generation-time failure, recorded because it is the kind of thing that
becomes a deviation if guessed: the F6 anchor
`"    'LOADSCRIPT', 'LOADINGINDICATOR'\n  ] }\n"` matched zero times — the manifest's last element
ends without that exact tail. It was re-sliced to the unique substring
`'LOADSCRIPT', 'LOADINGINDICATOR'` and re-issued in the same turn; the executor never wrote a file
against a guessed span.

## 5 — What this cycle establishes that the freeze could not

`PROOF_RELAYOUT_FRAMEWORK.md` §5 carried **O4.5** as UNDECIDABLE: "the compiler's accepted set equals
`domquerymessages`". The compiler case now exists (`blockcompilersblocks.js`, F9) and the lists agree,
so the row is established by the materialised code. Per the freeze rule, the REASONED artefact is
**not** edited to say so — a correction is recorded beside the frozen artefact, here, and the next
semantic cycle may fold it in if it chooses. The freeze's hashes remain as recorded; this note adds a
settled fact, it does not rewrite one.

## 6 — State of the tree

- Framework files: nine changed, one created. Nothing deleted, nothing renamed.
- Artefacts: `ANALYSIS_RELAYOUT_FRAMEWORK.md`, `FORMAL_RELAYOUT_FRAMEWORK_P1..P5.md`, `terms_P1..P5.txt`,
  `PROOF_RELAYOUT_FRAMEWORK.md`, `REASONED_RELAYOUT_FRAMEWORK.md`, `BLUEPRINT_RELAYOUT_FRAMEWORK.md`,
  this file, and under `.modes/`: nine `TRACE_C0_*.json`, nine `INST_relayout_*.json`, four generator
  scripts, `audit_relayout.py`, `smoke_relayout.js`, `AUDIT_relayout.json`, `SMOKE_relayout.txt`,
  `staging/renderactorrelayout.js`, and `backup/*.orig`.
- The module is loaded by the manifest, registered with the actor registry, validated by the
  command registry, dispatchable from a `domquery` block, and wired to run after every write and on
  viewport change. The only thing not yet exercised is a real browser pass: `RELAYOUTPASS` has been
  proven to return a well-formed report and to refuse re-entry, but no DOM has been measured by it in
  this session, and that observation belongs to whoever opens the page.
