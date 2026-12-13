# PLAN — pane measure root

Frozen input: `ANALYSIS_PANE_MEASURE_ROOT-r2.md` (18 PROVEN / 0 VIOLATION / 6 UNDECIDABLE; the six are boot-time and are not this cycle's gates).
Proposal ids cite r2 §3; obligation ids cite r2 §5.5 / §7.

## T1 — `js/actors/renderactorhandlercontainers.js` (991 → 999 lines)

Subtasks, descending by the highest line each touches:

| subtask | instruction | proposal | section | range | invariants | gates |
|---|---|---|---|---|---|---|
| T1.1 | I1 | P5 | file tail | 991 | `CONTAINERROOTKINDS` is the last line; the three registrations above it are untouched | 1-4 |
| T1.2 | I2 | P2.2 | `RENDERHANDLER_PANELEDIT` head | 655-659 | the MEASURE forward line stays byte-identical; the resolver gains its second argument | 1-4 |
| T1.3 | I3 | P3 | `RENDERHANDLER_PANELMEASURE`, absent branch | 605-607 | the guard is unchanged; only the message string grows; still one statement | 1-4 |
| T1.4 | I4 | P2.1 | `RENDERHANDLER_PANELMEASURE` head | 602-604 | same as T1.2 | 1-4 |
| T1.5 | I5 | P1 | resolver | 585-591 | `CONTAINERROOTFORMS` declared above the resolver; the loop's first turn is the bare id; no suffix literal in the body; `panel` behaviour identical to the pre-image | 1-4 |

Execution order is T1.1 → T1.5 (descending), which means the last operation applied is the highest-numbered span first and the lowest last, so no span shifts under a pending one.
Budget: 991 + 7 (P1) + 1 (P5) = **999** ≤ 1 000. Two lines of headroom remain at close.

## T2 — `js/factory/blockcompilerscontainers.js` (190 → 191 lines)

| subtask | instruction | proposal | section | range | invariants | gates |
|---|---|---|---|---|---|---|
| T2.1 | I6 | P4.1 | `CONTAINEROUT` | 139 | `OUT[KIND + 'id']` keeps its value; the new key is the last of the identity lines; `R` bound at 137 | 1-4 |

## T3 — `astro/frontend/pipelines/astro-panels.js` (155 → 156 lines)

| subtask | instruction | proposal | section | range | invariants | gates |
|---|---|---|---|---|---|---|
| T3.1 | I7 | P4.2 | `astropaneloutputs` | 58 | the output map gains one key; no spec entry changes | 1-4 |

## Order and blocking

T1 → T2 → T3. T2 and T3 declare a key that T1's file does not consume, and T1's resolver consumes nothing from them, so the three files are independent at the source level; they are still run in roster order so each close carries its own gates.

## Deviations anticipated

One, found at the correctness gate before any write: P5's anchor in r2 reads "line 190, the last line of the file", which is `blockcompilerscontainers.js`'s line 190 text, not a line of the named file (991 lines). Path BLUEPRINT: the anchor is amended to the named file's last line, and the frozen text is corrected in place as a record correction.

## Whole-file verification at close

Each file: parse, declaration inventory, contract census, and the complete resulting string read back. A file is `applied` when its own gates are green; it becomes `complete` only if the consumer-side gate that its outputs feed is also green, and for file 1 that gate is the boot, which is the operator's.
