# [MODE: BLUEPRINTS] | RUN: 1 | AGENTIC: NO
> STATUS: PREV: REASONER | CURRENT: BLUEPRINTS | NEXT: INSTRUCTIONS (file 1)
> MODES AVAILABLE: ANALYSIS · FORMALIZATION · PROOF-GENERATION · REASONER · BLUEPRINTS · INSTRUCTIONS · EXECUTION · ATOMIC EXECUTION · ANALYSIS-REASONER-CYCLE · BLUEPRINT-EXECUTION-CYCLE (+ -AGENTIC)
> Context: REASONED_ANIMATION_BLOCKS.md (frozen P1-P21); FORMAL_ANIMATION_BLOCKS.md §2-§6; PROOF_ANIMATION_BLOCKS.md O1-O28
> Scope: animation blocks — implementation roster for the whole frozen proposal set
> Target: shared-functions/pipelines
> Verifier: PASS (roster covers P1-P21; every subtask carries its three audits)

This plan only orders frozen proposals. It decides no meaning: where the proposal text and this roster
disagree about *what*, the proposal wins and the row is wrong.

---

## 1. ROSTER — consumer-last, one cycle per file

| # | file | delta budget | subtasks (descending by first line touched) | proposals |
|---|---|---|---|---|
| 1 | `js/factory/motionvocabulary.js` **(new)** | ≤ 700 lines | S1.1 frozen tables (kinds, commands, clocks, easings, defaults) · S1.2 pure math (`ANIMATIONEASE`, `ANIMATIONLERP`, `ANIMATIONINTERPOLATE`, phase, step, frame index) · S1.3 AST constructors (5, frozen) · S1.4 desugaring (5 kinds) · S1.5 command spec table and the two predicates (`ROUTABLE`, `ACCUMULABLE`) | P14, P17, P18, P19, P20 |
| 2 | `js/factory/motionlanguage.js` **(new)** | ≤ 900 lines | S2.1 stamp descent (HMS, ISO, CLOCKSTAMP) · S2.2 value descent (MOTION/STATE/CMD/ROUTE/START) · S2.3 normalise N1-N15 · S2.4 check WF1-WF14 · S2.5 freeze + diagnostic union | P21, P2, P3, P19, P20 |
| 3 | `js/factory/blockcompilersanimation.js` **(new)** | ≤ 700 lines | S3.1 registration + property gates (P1(b) table) · S3.2 `ANIMATIONSTART` (draw, record, starter, autostart) · S3.3 poll (`ANIMATIONTICK`) · S3.4 `ANIMATIONSTOP` · S3.5 `animationupdate` compiler + `ANIMATIONAPPLY` · S3.6 code→string refusal map | P1, P2, P3, P4, P5, P8, P15, P16 |
| 4 | `js/actors/renderactorhandleranimation.js` **(new)** | ≤ 600 lines | S4.1 iface + three actions · S4.2 build (host/backdrop/status/graphic/text, id walk) · S4.3 frame writer (`ANIMATIONFRAME`, per-command write, flipbook cache) · S4.4 stop/exit + dwell · S4.5 update branch | P6, P7, P12, P13, P14, P17, P18, P19, P20 |
| 5 | `js/messageregistry.js` | +2 rows | S5.1 register `MODALANIMATE`, `PANEANIMATE` | P6, P9 |
| 6 | `js/actors/renderactor.js` | +3 rows | S6.1 `RNAMES` entries · S6.2 iface table rows | P6, P9 |
| 7 | `js/actors/renderactorrelayout.js` | +1 row | S7.1 `PANEANIMATE` into `RELAYOUTTRIGGERTYPES` (and the reason row for `MODALANIMATE` staying out) | P9, C16 |
| 8 | `js/bootloader.js` | +6 rows | S8.1 manifest rows for the four files, with `provides` and `requires` | P9 |
| 9 | `docs/ANIMATION-BLOCKS.md` **(new)** | new, ≤ 1 000 lines | S9.1-§11 per P10 · S9.12 the grammar and passes (P21) · S9.13 E1-E17 | P10, P10-A, P11 |
| 10 | `docs/PIPELINE-AUTHORING.md` | +3 rows | S10.1 the three types | P11 |
| 11 | `docs/DOMQUERY-COMMANDS.md` | +2 rows + one section | S11.1 §11 message table · S11.2 parameter lists | P11 |
| 12 | `docs/BLOCK-DISCIPLINE.md` | +4 rows | S12.1 effect position · S12.2 compile-before-consume · S12.3 budgets and comments · S12.4 one impure op | P11, C24, C26 |
| 13 | `docs/framework-dev-ref.md` | +6 rows | S13.1 F-3 union · S13.2 manifest rows · S13.3 block flow | P11 |
| 14 | `docs/README.md` | +1 row | S14.1 the index row | P11 |

Docs are scheduled after their declarations (gate 5's fifth check compares a restating table to the
declaration, so the declaration must exist first). Within the code, `motionvocabulary.js` is first
because everything consumes its tables and it consumes nothing; `bootloader.js` is last because it names
every global the other seven provide.

**No deletions are scheduled.** The roster adds two files and edits existing ones; the cross-file census
has nothing to remove, so no deletion row and no red-at-close prediction applies.

**Sizes to be measured at each file's open.** The four new files carry the budgets above (C24's 1 000-line
ceiling with headroom). For rows 5-8 and 10-14 the size is read with `read_file`'s `total_lines` at the
file's open; if an addition would cross 1 000 lines the row becomes a split request — never an instruction
that overflows the ceiling.

---

## 2. COVERAGE — every frozen proposal lands somewhere

| proposal | subtask(s) |
|---|---|
| P1 types, properties, outputs, ANIMATION OBJECT | S3.1, S3.2, S4.1 |
| P2 line object + its two gates | S2.4 (WF2), S3.1 |
| P3 condition + poll semantics | S2.4 (WF3), S3.3 |
| P4 START returns; poll detached | S3.2, S3.3 |
| P5 record in env | S3.2, S3.3, S3.4 |
| P6 messages, handlers, names | S4.1, S5.1, S6.1, S6.2 |
| P7 JS clock, cadence, three records | S4.3 |
| P8 two observation channels | S3.4, S4.4 |
| P9 manifest and relayout rows | S5-S8 |
| P10 / P10-A / P11 documentation | S9, S10-S14 |
| P12 stop path | S4.4, S3.4 |
| P13 modal build | S4.2 |
| P14 closed vocabulary | S1.1, S1.5, S4.3 |
| P15 retarget | S3.5, S4.5 |
| P16 starter | S3.2, S4.1 |
| P17 clocks, hands | S1.1, S1.2, S4.3 |
| P18 timeline, commands, routes | S1.2-S1.5, S2.2, S4.3 |
| P19 three clocks, gate, `every` | S1.2, S2.1, S2.4, S3.3, S4.3 |
| P20 `FRAMES` | S1.2, S2.4, S4.3 |
| P21 front end | S2.1-S2.5 |

---

## 3. THE THREE AUDITS, PER FILE — mandatory, in this order

Every file cycle runs these three, then syntax, then the suite. They are named exactly as the request
names them, and each row records what it compared against what.

**A. CORRECTNESS VERIFICATION.** The span as it stands, `cmp`'d byte-for-byte before any write; after the
write, the complete resulting string is read back and compared against the intended complete file. For a
new file the baseline is absent and the check is "the written bytes equal the authored bytes"
(`read_file`'s `file_size` and the content hash of the write). For an edited file the baseline is the
whole file read at the open; the edit is applied as a span and the result re-read whole.

**B. DATAFLOW AUDIT.** The top-level declaration inventory of the file, in order, against the inventory
captured at the open: every function and `var` declared at top level, in source order, with its `provides`
name. An addition may append; a change of order or a silent disappearance is a finding. For a new file the
baseline is empty and the audit records the declared set, which becomes the baseline for every later gate
in the roster that consumes it.

**C. CONTRACT VERIFICATION.** The call census with terminated tokens: for each name the file provides, the
call sites (file, line, the exact token), and for each global the file consumes, the definition site.
Terminated means the token is compared as `NAME(` / `NAME.` / `NAME[` — a prefix match is not a call. For a
new file the census records "provides N names, consumes M, no callers yet"; the row that adds the first
caller (the bootloader manifest, then the compiler) re-runs the census and must show the delta it
predicted.

Then, as the governance orders them: syntax (`node --check`), and the suite after the file closes.

---

## 4. WHAT EACH FILE'S REQUIREMENTS ROW CARRIES

```
FILE        <path>            PROPOSALS  P<n>…            BUDGET   <lines>
SUBTASK     <id>              SPAN       <lines/stanza>   INVARIANTS  <I-n, C-n>
AUDITS      correctness | dataflow | contract              GATES  syntax, suite
```

No row is authored from this plan alone: each instruction re-reads its file whole in the pass, per §4 of
the file cycle.

---

## 5. ORDER OF THE FIRST FOUR CYCLES, AND WHY IT CANNOT BE ANY OTHER

`motionvocabulary.js` has no dependencies, so nothing can precede it. `motionlanguage.js` consumes its
tables, so it follows. `blockcompilersanimation.js` consumes both and provides the block types, so it is
third. `renderactorhandleranimation.js` consumes the vocabulary and the AST shape and answers the messages
the compiler sends, so it is fourth — before the registry rows that name it, because a registry row that
names an undefined global is the one error gate 4 cannot see from inside its own file and gate 5 sees only
at a close.

---

## 6. DEFERRED, AND SAID SO

Nothing in P1-P21 is deferred. Four obligations (O25-O28) are execution-gated and each is discharged by a
row of §3: O25/O27 by the contract census, O26 by the dataflow audit plus `node --check`, O28 by the
line-budget comparison and a comment scan at each close.
