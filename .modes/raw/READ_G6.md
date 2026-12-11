# READ_G6 — node / transducer group

Group: `js/nodes/` — `txcanonical.js txconvert.js txdetect.js txentry.js txnode.js txprojection.js txtransformset.js txtypes.js`

Read whole (7/7 files, 1693 lines total). No file truncated, nothing unread. No regex literals, no template literals, no `require`/`import`/`module.exports` in the group — browser globals only.

| file | lines |
|---|---|
| txcanonical.js | 359 |
| txconvert.js | 109 |
| txdetect.js | 116 |
| txentry.js | 589 |
| txnode.js | 95 |
| txprojection.js | 274 |
| txtransformset.js | 90 |
| txtypes.js | 61 |

---

## 1. js/nodes/txcanonical.js — 359 lines

**Concern.** Defines the canonical *family* (`isplaincanonical`/`isplainwhy` walk), the closed set of members (`tx-node@1`, `tx-tree@1`, `tx-fragment@1`, `pairs@1`, `names@1`, `record@1`, `name@1`), the five-kind node language + `iscanonicalnode`, the AST→tree projector `txproject`, and the read-side-AST bridge `txcanonicalisefragment`.
**SINGLE** (one concern: canonical membership), internally split:
- `L14–73` declarations + member table + accessors
- `L75–153` node language (`TXKINDS`, `iscanonicalnode`) + `txproject`
- `L155–202` family question (plainness walk)
- `L204–302` member predicates (element/text/tree/fragment/pairs/names/record/name)
- `L304–319` dispatcher `iscanonicalmember`
- `L321–359` bridge

**Top-level declarations**

| name | kind | params | lines | body |
|---|---|---|---|---|
| TXCANONICALVERSION | var | — | 14 | 1 |
| TXCANONICAL | var (frozen literal) | — | 16–64 | 49 |
| getcanonicaldefinition | fn | () | 66–68 | 3 |
| getmemberdef | fn | (member) | 70–73 | 4 |
| TXKINDS | var | — | 77 | 1 |
| iscanonicalnode | fn | (v) | 79–122 | 44 |
| txproject | fn | (n) | 124–153 | 30 |
| txjsonplainwhy | fn | (v, path, seen) | 157–191 | 35 |
| isplaincanonical | fn | (v) | 193–197 | 5 |
| iscanonical | fn | (v) | 200–202 | 3 |
| txelement | fn | (v) | 206–211 | 6 |
| txtnode | fn | (v) | 213–217 | 5 |
| txistree | fn | (v, path) | 219–223 | 5 |
| txistreewhy | fn | (v, path) | 225–235 | 11 |
| txcanonicalwhy | fn | (v, path) | 238–242 | 5 |
| txisfragment | fn | (v) | 246–255 | 10 |
| txispairs | fn | (v) | 257–266 | 10 |
| txisnames | fn | (v) | 268–274 | 7 |
| txisrecord | fn | (v, fields) | 278–294 | 17 |
| txisname | fn | (v, accept) | 297–302 | 6 |
| iscanonicalmember | fn | (v, member, param) | 305–319 | 15 |
| txcanonicalisefragment | fn | (nodes) | 325–359 | 35 |

19 top-level fns + 1 nested (`convert`, 333–345).

**Duplicate candidates**
- `iscanonicalnode` (79–122) vs `txisnode` in txentry.js (366–369): same question ("is this a node of the language"), different strictness — full structural + key-count validation vs a 4-condition shallow test. Difference: iscanonicalnode enumerates all kinds and asserts `Object.keys(v).length`; txisnode only tests `kind` string ∈ TXKINDS. Reachability: `txisnode` is live (txfromvalue:373); `iscanonicalnode` is called nowhere in G6 (exported only).
- `txelement` (206–211) vs `iselement` local in txprojection.js (211): txelement requires `{tag:string, attrs:object, children:array}`; `iselement` only `object && !Array`. Both reachable (txelement ← txistreewhy/txisfragment; iselement ← recordfromtree).
- `txproject` (124–153) vs `txcanonicalmap` in txentry.js (550–580): both emit `dl[dt,dd]`/`ul[li]` from the same value shapes, written twice. Both reachable (txproject ← txentry:588, txsettle:89; txcanonicalmap ← external only).
- `txtnode` (213–217) vs `txnodekind` in txnode.js (16–21): complementary, not duplicate (`tag === undefined` vs text-first), but the two encode the same text/element distinction in two places.

**Comment inventory.** 13 `//` runs, 30 lines, all line comments, no `/* */` anywhere.
Runs: L1–12 (12, header — **>3**), L19, L75 (section rule), L126 (inline), L155 (section), L199, L204 (section), L237, L244–245 (2), L276–277 (2), L296, L304, L321–324 (4, **>3**).
`//` or `/*` inside a string/template/regex: **none.** Error strings use the `[CANON]` prefix — no slash pairs. Comment text at L10/L19 does use backticks around `tx-tree@1`, which would mis-pair a scanner that reads backticks as template delimiters.

**Contract surface** (top-level, callable from other files): `getcanonicaldefinition` L66, `getmemberdef` L70, `iscanonicalnode` L79, `txproject` L124, `txjsonplainwhy` L157, `isplaincanonical` L193, `iscanonical` L200, `txelement` L206, `txtnode` L213, `txistree` L219, `txistreewhy` L225, `txcanonicalwhy` L238, `txisfragment` L246, `txispairs` L257, `txisnames` L268, `txisrecord` L278, `txisname` L297, `iscanonicalmember` L305, `txcanonicalisefragment` L325; data `TXCANONICALVERSION` L14, `TXCANONICAL` L16, `TXKINDS` L77.

**Globals / artefacts.** `TXCANONICALVERSION`, `TXCANONICAL`, `TXKINDS` + 19 function globals. No module wrapper, no exports — plain script globals. No top-level side effects.

**Anomalies.** `iscanonicalnode` (44 lines) is unreferenced inside the group — a second, stricter node validator sitting beside the one actually used. `txcanonicalwhy` (238–242) exists only as a legacy alias for `txistree`. `txjsonplainwhy` allocates a fresh object per failure deep in recursion; the `seen` stack is manually pushed/popped on every early return (five `seen.pop()` sites), which is correct but fragile. No function exceeds 80 lines (largest iscanonicalnode 44).

---

## 2. js/nodes/txconvert.js — 109 lines

**Concern.** The bounded recursive fixpoint: apply the command set deepest-first, repeat until the tree stops changing or `TXCONVERTMAXPASSES` is hit, and report `closed` so a non-convergent result can be refused.
**SINGLE.** Sub-ranges: `L13–21` bound + canonical-hash compare; `L25–39` one pass; `L41–81` the loop over an already-built tree; `L83–109` `txsettle` (value → tree → fixpoint).

**Top-level declarations**

| name | kind | params | lines | body |
|---|---|---|---|---|
| TXCONVERTMAXPASSES | var | — | 13 | 1 |
| txshapecanon | fn | (n) | 15–17 | 3 |
| txsamecanonical | fn | (a, b) | 19–21 | 3 |
| txconvertdeep | fn | (tree, env, commands) | 25–29 | 5 |
| txconvertpass | fn | (tree, env, commands) | 31–39 | 9 |
| txconvert | fn | (tree, env, commands) | 41–81 | 41 |
| txsettle | fn | (value, env, rules) | 85–109 | 25 |

**Duplicate candidates**
- `txconvert` (41–81) vs `txsettle` (97–105): the same `while (passes < TXCONVERTMAXPASSES)` loop, the same `applied` de-dup loop, the same `txsamecanonical` break — duplicated verbatim in two functions. Difference: txsettle builds the command list from rules and unwraps a fragment at the end. Both reachable (txsettle ← external; txconvert ← external).
- `txconvertdeep` (25–29) vs `txconvertpass` (31–39): txconvertdeep drops the `applied` accumulator; both call `txapplydeep` with the same inner `txruncommands(...).tree`. txconvertdeep is **unreachable** inside G6 (nothing calls it), txconvertpass is the live path (called at 61 and 98).
- `txshapecanon`/`txsamecanonical` duplicate the concept of structural equality using `JSON.stringify` — no other file re-implements it.

**Comment inventory.** 4 `//` runs, 18 lines, no block comments.
Runs: L1–11 (11, header — **>3**), L23–24 (2), L42–44 (3), L83–84 (2).
`//` or `/*` inside a literal: **none.** Note: comment L4 contains a backtick-quoted ``` `## ` ``` marker and L9–L10 quote ``` `closed` ``` — backticks inside comments, not literals, but they break a backtick-counting scanner.

**Contract surface.** `TXCONVERTMAXPASSES` L13, `txshapecanon` L15, `txsamecanonical` L19, `txconvertdeep` L25, `txconvertpass` L31, `txconvert` L41, `txsettle` L85.
External globals read: `txapplydeep`, `txruncommands`, `txinputkind`, `txnode`, `txelem`, `txproject`, `txnodekind`, `txtreetextlen`, `txtcommandsfromrules`, `TXDEFAULTRULES`.

**Globals / artefacts.** `TXCONVERTMAXPASSES` + 6 function globals. No module wrapper. No side effects.

**Anomalies.** `txconvertdeep` is dead (5 lines, no caller). `txshapecanon` = `JSON.stringify` is **key-order sensitive**: two structurally identical trees rebuilt with a different key insertion order compare unequal, so the fixpoint test can report `closed:false` and burn all 8 passes on a converged tree. Result-envelope asymmetry: the refusal path (46–53) returns `{ok:false, refusal, tree, passes, closed, bound}` with **no `applied` key**, while the success path (74–80) returns `applied` and **no `ok` key** — a caller testing `r.ok` gets `undefined` on success. `txsettle` silently substitutes `TXDEFAULTRULES` when `rules` is empty, so an intentional "no rules" request is indistinguishable from "no rules supplied".

---

## 3. js/nodes/txdetect.js — 116 lines

**Concern.** Total, deterministic, regex-free format detection in fixed order (canonical → json → html → md → unknown), plus the member-of test used to decide whether a value counts as canonical.
**SINGLE.** Sub-ranges: `L8–29` whitespace scanners; `L31–79` the three string detectors (json/html/md); `L81–89` member-of; `L91–110` `txdetect` + member-text.

**Top-level declarations**

| name | kind | params | lines | body |
|---|---|---|---|---|
| TXFORMATS | var | — | 8 | 1 |
| txtrimleft | fn | (s) | 10–18 | 9 |
| txtrimboth | fn | (s) | 20–29 | 10 |
| txlooksjson | fn | (s) | 31–42 | 12 |
| txlookshtml | fn | (s) | 44–51 | 8 |
| txdigitsat | fn | (s, i) | 53–61 | 9 |
| txlooksmd | fn | (s) | 63–79 | 17 |
| txcanonicalmemberof | fn | (v) | 83–89 | 7 |
| txdetect | fn | (v) | 91–102 | 12 |
| txismembertext | fn | (s) | 106–110 | 5 |
| txismembernode | fn | (n) | 112–116 | 5 |

**Duplicate candidates**
- `txdetect` (91–102) vs `txinputkind` in txentry.js (330–341): **both classify the same input into a closed vocabulary**, and the vocabularies disagree — `canonical|json|html|md|unknown` here vs `value|json-text|markdown|html-text|plain-text` there. Both reachable (txdetect ← txismembertext:108; txinputkind ← txsettle:86). Two answers to one question with no mapping table between them.
- `txlooksmd` (63–79) vs `txismdline` (txentry.js 5–13) vs `txheadingat`/`txlistat`/`txparsedocument` line-marker tests: four independent markdown line classifiers; all reachable (txlooksmd ← txdetect:100, txismdline ← txinputkind:337, txheadingat ← txparsedocument:510).
- `txtrimboth` (20–29) vs `txlabelnormal` (txprojection.js 43–51) vs `txbare`'s `String(s).trim()` (txentry.js 106): three whitespace strategies for the same job — hand-rolled left/right scan here, hand-rolled scan there, native `.trim()` elsewhere.

**Comment inventory.** 3 `//` runs, 10 lines, no block comments.
Runs: L1–6 (6, header — **>3**), L81–82 (2), L104–105 (2).
`//` or `/*` inside a literal: **none** — but L5 contains the string-ish text `'{"a":"<p>"}'` *inside a comment*, the only brace/angle-bearing quoted sample in the group.

**Contract surface.** `TXFORMATS` L8, `txtrimleft` L10, `txtrimboth` L20, `txlooksjson` L31, `txlookshtml` L44, `txdigitsat` L53, `txlooksmd` L63, `txcanonicalmemberof` L83, `txdetect` L91, `txismembertext` L106, `txismembernode` L112.
Reads across files: `txistree`, `txisfragment`, `txispairs`, `txisnames`.

**Globals / artefacts.** `TXFORMATS` + 10 function globals. No module wrapper. No side effects.

**Anomalies.** `TXFORMATS` (L8) is **never read** — the string `'canonical'` is returned as a literal at 94 instead. `txismembertext` treats `md` and `json` as "member text" but not `html` (deliberate, documented at 104–105) yet `txinputkind` claims `html-text` as a kind — the two classifiers' vocabularies are not reconcilable by inspection. `txlookshtml` only accepts `<[A-Za-z/!]`, so `<?xml` is not html while `<!x` is.

---

## 4. js/nodes/txentry.js — 589 lines

**Concern.** The entry transducer and the JSON-document grammar: one input kind becomes a canonical node/tree here, and the map re-applies itself to what it produced (a string member that parses becomes a document again).
**MULTI** — by far the widest file in the group, four distinct concerns in one file:
- `L3–13` input-kind table + md line test
- `L15–177` the document grammar: entities (`TXENTITIES`, `txdecodetext`), number/quoted-run scanners, `txsplitparts`, key/bare/entry/list productions
- `L179–341` document assembly + classification: `txnodeof`, `txdocumentnode`, `txdocat`, `txlabelof/txvalueof`, `txwf`, `txdoc`, `txclassifyvalue`, `txinputkind`
- `L343–404` canonical constructors (`txentrynode`…`txlistnode`, `txisnode`, `txfromvalue`)
- `L406–531` the HTML/markdown productions (`txheadingat`, `txlistat`, `txjsonat`, `txattrsat`, `txhtmlat`, `txparsedocument`)
- `L533–589` the two entry points `txnode` and `txentry` + the parallel `txcanonicalmap`

**Top-level declarations**

| name | kind | params | lines | body |
|---|---|---|---|---|
| TXINPUTKINDS | var | — | 3 | 1 |
| txismdline | fn | (line) | 5–13 | 9 |
| TXSTRUCT | var | — | 18 | 1 |
| TXENTITIES | var | — | 23–25 | 3 |
| txdecodetext | fn | (s) | 29–44 | 16 |
| txisnumbertext | fn | (t) | 46–68 | 23 |
| txquotedend | fn | (s) | 70–80 | 11 |
| txsplitparts | fn | (s) | 82–101 | 20 |
| txbare | fn | (s) | 105–113 | 9 |
| txkeyof | fn | (k) | 116–131 | 16 |
| txlistparts | fn | (inner) | 133–142 | 10 |
| txentrypartat | fn | (s) | 144–166 | 23 |
| txentryparts | fn | (inner) | 168–177 | 10 |
| txnodeof | fn | (s) | 180–196 | 17 |
| txdocumentnode | fn | (t) | 198–211 | 14 |
| txdocat | fn | (s) | 215–237 | 23 |
| txplainrun | fn | (t) | 239–245 | 7 |
| txhasalnum | fn | (t) | 247–255 | 9 |
| txlabelof | fn | (t) | 257–265 | 9 |
| txvalueof | fn | (t) | 267–272 | 6 |
| txwf | fn | (s) | 276–281 | 6 |
| txdoc | fn | (s) | 283–285 | 3 |
| txclassifyvalue | fn | (s) | 289–328 | 40 |
| txinputkind | fn | (v) | 330–341 | 12 |
| txmdtoTree | fn | (text) | 343–356 | 14 |
| txentrynode | fn | (label, value) | 360 | 1 |
| txtextnode | fn | (t) | 361 | 1 |
| txscalarnode | fn | (v) | 362 | 1 |
| txmapnode | fn | (entries) | 363 | 1 |
| txlistnode | fn | (items) | 364 | 1 |
| txisnode | fn | (v) | 366–369 | 4 |
| txfromvalue | fn | (v) | 371–404 | 34 |
| txblockheading | fn | (level, text) | 407 | 1 |
| txblockparagraph | fn | (text) | 408 | 1 |
| txblockelement | fn | (tag, attrs, content) | 409 | 1 |
| txlinestart | fn | (s, i) | 411 | 1 |
| txnamechar | fn | (c) | 412–415 | 4 |
| txvoidtag | fn | (t) | 416–418 | 3 |
| txheadingat | fn | (s, i) | 420–429 | 10 |
| txlistat | fn | (s, i) | 431–448 | 18 |
| txjsonat | fn | (s, i) | 450–459 | 10 |
| txattrsat | fn | (open, from, to) | 461–482 | 22 |
| txhtmlat | fn | (s, i) | 484–504 | 21 |
| txparsedocument | fn | (s) | 506–531 | 26 |
| txnode | fn | (v) | 535–548 | 14 |
| txcanonicalmap | fn | (v) | 550–580 | 31 |
| txentry | fn | (v) | 582–589 | 8 |

44 top-level fns + 2 loop-local callbacks (`txmdtoTree`'s `forEach` at 346, `txfromvalue`'s key loop).

**Duplicate candidates** (inside this file)
- `txsplitparts` (82–101), `txentrypartat` (144–166), `txdocat` (215–237): **the same character state machine three times** — identical `instr`/`esc`/`depth` tracking, identical `c === '{' || c === '['` depth bump, identical `c === '\\'` escape handling. Difference is only the action taken at the boundary (split on comma / capture key:value / locate a document). All three reachable (txsplitparts ← txlistparts:135 and txentryparts:170; txentrypartat ← txentryparts:172; txdocat ← txdoc:284, txclassifyvalue:295).
- `txquotedend` (70–80) is a fourth, reduced copy of the string-scanning half of that machine.
- `txlistparts` (133–142) vs `txentryparts` (168–177): same skeleton, differ only in which single-part function is applied (`txnodeof` vs `txentrypartat`).
- `txbare` (105–113) vs `txplainrun` (239–245): both answer "does this run contain a structural character"; txbare also returns the trimmed text. Both reachable (txbare ← txkeyof neighbour, txnodeof:192, txvalueof:268; txplainrun ← txclassifyvalue:300/312).
- `txwf` (276–281) vs `txnodeof` (180–196): txwf re-runs `txjsonend` + `txdocumentnode` — the same two calls txnodeof makes at 189–190.
- `txmdtoTree` (343–356) vs `txparsedocument` (506–531): two markdown→tree producers. `txmdtoTree` is **unreachable** in G6 (no caller anywhere in the group); txparsedocument is the live one.
- `txcanonicalmap` (550–580) vs `txproject` in txcanonical.js (124–153): same dl/ul/dt/dd emission, written twice. txcanonicalmap unreachable in G6.

**Comment inventory.** 13 `//` runs, 25 lines, no block comments.
Runs: L1–2 (2), L15–17 (3), L20–22 (3), L27–28 (2), L103–104 (2), L115 (1), L179 (1), L213–214 (2), L274–275 (2), L287–288 (2), L358–359 (2), L406 (section rule), L533–534 (2). **No run longer than 3 lines** in this file.
`//` or `/*` inside a literal: **none of `//` or `/*`.** The nearest miss is a genuine, deliberate `<` + `/` pair **inside a string literal**: `L497  var mark = '</' + tag + '>';` — `'</'` is a close-tag fragment, not a comment; a scanner keyed on `<` + `/` (or one inlining this file into a `<script>` and looking for `</script`) trips here. Also `L18 TXSTRUCT` contains a literal `'"'` quote character and `L24` maps `['&quot;', '"']`, so any scanner that infers string state from a bare quote will mis-pair lines 18–25.

**Contract surface.** `TXINPUTKINDS` L3, `txismdline` L5, `TXSTRUCT` L18, `TXENTITIES` L23, `txdecodetext` L29, `txisnumbertext` L46, `txquotedend` L70, `txsplitparts` L82, `txbare` L105, `txkeyof` L116, `txlistparts` L133, `txentrypartat` L144, `txentryparts` L168, `txnodeof` L180, `txdocumentnode` L198, `txdocat` L215, `txplainrun` L239, `txhasalnum` L247, `txlabelof` L257, `txvalueof` L267, `txwf` L276, `txdoc` L283, `txclassifyvalue` L289, `txinputkind` L330, `txmdtoTree` L343, `txentrynode` L360, `txtextnode` L361, `txscalarnode` L362, `txmapnode` L363, `txlistnode` L364, `txisnode` L366, `txfromvalue` L371, `txblockheading` L407, `txblockparagraph` L408, `txblockelement` L409, `txlinestart` L411, `txnamechar` L412, `txvoidtag` L416, `txheadingat` L420, `txlistat` L431, `txjsonat` L450, `txattrsat` L461, `txhtmlat` L484, `txparsedocument` L506, `txnode` L535, `txcanonicalmap` L550, `txentry` L582.
Soft cross-file reads (all `typeof`-guarded, so load order is tolerated): `txmdheading` (10, 351), `txjsonspan` (453), `txkeynormal` (384, 564), `TXKINDS` (368). Hard reads: `txjsonend` (189, 228, 279), `txproject`/`txelem`/`txtext`/`txnodekind` (projection + settle path).

**Globals / artefacts.** `TXINPUTKINDS`, `TXSTRUCT`, `TXENTITIES` + 44 function globals — the densest global footprint in the group. No module wrapper, no exports, no side effects at load.

**Anomalies.**
- `txnode` (535–548) — the parser entry point — lives **here**, not in `txnode.js`. A file named `txnode.js` exists in the same directory and does not define `txnode`. Filename/global mismatch and a flat-namespace collision hazard.
- Three copies of the same scanner (~60 lines total) instead of one parameterised walk.
- `txclassifyvalue` (289–328) carries a hard `guard < 64` bound: past 64 documents the loop exits and the remainder is flattened to a single text node (310–326) with **no signal to the caller** — silent truncation of a long document stream.
- `txmdtoTree` and `txcanonicalmap` are unreachable inside G6 (~45 lines) and duplicate live code.
- `txattrsat` (461–482): two `continue` paths (471, 475) rely on `k` having already advanced; correct today, but the invariant is unstated and one edit away from an infinite loop.
- Longest function is `txclassifyvalue` at 40 lines — nothing over 80.

---

## 5. js/nodes/txnode.js — 95 lines

**Concern.** The tree primitives (`txtext`, `txelem`) and read accessors (`txkids`, `txattrs`, `txtag`, `txtextof`, `txcopy`, `txfreeze`, `txmarked`, `txmark`), plus the framework block-registry gate `txregister` and the block-name / shape-descriptor tables. **Contains no transducer logic at all — despite the filename.**
**SINGLE** (primitives + registry gate).

**Top-level declarations**

| name | kind | params | lines | body |
|---|---|---|---|---|
| TXBLOCKS | var | — | 1–4 | 4 |
| txregister | fn | (name, spec) | 6–9 | 4 |
| TXSHAPEDESC | var | — | 11–14 | 4 |
| txnodekind | fn | (n) | 16–21 | 6 |
| txtext | fn | (s) | 23–25 | 3 |
| txelem | fn | (tag, attrs, children) | 27–33 | 7 |
| txkids | fn | (n) | 35–38 | 4 |
| txattrs | fn | (n) | 40–43 | 4 |
| txtag | fn | (n) | 45–47 | 3 |
| txtextof | fn | (n) | 49–56 | 8 |
| txcopy | fn | (n) | 58–68 | 11 |
| txfreeze | fn | (n) | 70–78 | 9 |
| txmarked | fn | (n) | 80–83 | 4 |
| txmark | fn | (attrs, verb) | 85–91 | 7 |
| txshapedescok | fn | (name) | 93–95 | 3 |

**Duplicate candidates**
- `txelem` (27–33) vs the inline attr-copy block in `txcanonicalisefragment`'s nested `convert` (txcanonical.js 337–344) and `txcopy` (58–68): three "clone attrs into a fresh object" blocks.
- `txnodekind` (16–21) vs `txtnode` (txcanonical.js 213–217) vs `txelement` (txcanonical.js 206–211): three predicates over the same `{tag|text, attrs, children}` shape at three strictness levels; all reachable.
- `txmarked` (80–83) reads `data-tx`; `txmark` (85–91) writes it — a single-field protocol split across two functions and duplicated in the rule descriptions in txtransformset.js L14–35 (`marked splitmd`, `marked pairwrap`, …).

**Comment inventory.** **Zero comments** — no runs, no block comments, nothing inside a literal.

**Contract surface.** `TXBLOCKS` L1, `txregister` L6, `TXSHAPEDESC` L11, `txnodekind` L16, `txtext` L23, `txelem` L27, `txkids` L35, `txattrs` L40, `txtag` L45, `txtextof` L49, `txcopy` L58, `txfreeze` L70, `txmarked` L80, `txmark` L85, `txshapedescok` L93.

**Globals / artefacts.** `TXBLOCKS`, `TXSHAPEDESC` + 13 function globals. **Hard external dependency:** `txregister` calls `registerframeworkblock` (line 8) — undefined at load unless the framework registry loaded first. This is the group's only registry bridge and, because `txtypes.js` calls `txregister` at top level, this file must execute first.

**Anomalies.** Undocumented file: 95 lines, no header comment explaining why `txnode.js` holds the primitives while `txnode()` lives in `txentry.js`. `TXBLOCKS` (L1–4) is a hard-coded 14-name allowlist that must be edited whenever a block is added — a silent drift point against the blocks directory. No function over 80 lines.

---

## 6. js/nodes/txprojection.js — 274 lines

**Concern.** The field-rule vocabulary and its validator, the three navigations (`pair`/`list`/`heading`) over a projected tree, the rule-table merge, and the projector `recordfromtree` that turns a tree + table into a frozen `record@1` or a named refusal.
**MULTI** — three concerns:
- `L15–39` field-rule vocabulary + `txfieldwhy`
- `L41–162` normalisation and navigation (`txlabelnormal`, `txsignificant`, `txwalkall`, `txfirstwhere`, `txisheading`, `txpairvalue`, `txlistitems`, `txlistfromtree`, `txheadingvalue`, `txlisttexts`)
- `L164–198` merge (`txclonefield`, `mergeyjrules`)
- `L200–274` projector (`txpicktext`, `recordfromtree`)

**Top-level declarations**

| name | kind | params | lines | body |
|---|---|---|---|---|
| TXFIELDVOCAB | var | — | 15–18 | 4 |
| gettxfieldvocab | fn | () | 20–22 | 3 |
| txinlist | fn | (list, value) | 24–29 | 6 |
| txfieldwhy | fn | (rule) | 32–39 | 8 |
| txlabelnormal | fn | (s) | 43–51 | 9 |
| txsignificant | fn | (n) | 53–57 | 5 |
| txwalkall | fn | (n, visit) | 59–70 | 12 |
| txfirstwhere | fn | (tree, test) | 72–79 | 8 |
| txisheading | fn | (n) | 81–85 | 5 |
| txpairvalue | fn | (tree, key) | 89–110 | 22 |
| txlistitems | fn | (node) | 112–118 | 7 |
| txlistfromtree | fn | (tree, key) | 120–144 | 25 |
| txheadingvalue | fn | (tree, key) | 146–152 | 7 |
| txlisttexts | fn | (list) | 154–162 | 9 |
| txclonefield | fn | (rule) | 166–171 | 6 |
| mergeyjrules | fn | (table, overrides) | 174–198 | 25 |
| txpicktext | fn | (node) | 202–206 | 5 |
| recordfromtree | fn | (tree, table, numeric) | 208–274 | 67 |

**Duplicate candidates**
- `mergeyjrules` (174–198) vs `txtmergerules` (txtransformset.js 48–76): **the same merge algorithm in two files** — copy the base, scan overrides, find index by identity, `splice` on `enabled === false`, append if absent, replace in place if present. Exact differences: identity key (`id` here vs `op` there); return shape (a frozen `{id, version, member, fields}` object vs a frozen bare array); cloning (`txclonefield` freezes each rule here, raw reference push there). **Neither is called inside G6** — both are exported for the blocks layer, so both are reachable externally and neither is dead.
- `txinlist` (24–29) vs `Array.prototype.indexOf` used directly at 105, 269, and in txtransformset.js 62 — a hand-rolled `indexOf` used inconsistently beside the native one.
- `txpairvalue` (89–110) and `txlistfromtree` (127–137) both contain the "walk until a node's `children` contains my target, then look at its siblings" scan — the same sibling-lookup done twice (only txpairvalue caches it in `parentkids`).
- `txheadingvalue` (146–152) vs the heading lookup inside `txlistfromtree` (121–124): identical `txfirstwhere(tree, txisheading && labelnormal(text)===want)` expression, duplicated.
- `txlabelnormal` (43–51) vs `txtrimboth` (txdetect.js 20–29): overlapping trim scans; and `recordfromtree`'s local `iselement` (211) vs `txelement` (txcanonical.js 206).

**Comment inventory.** 10 `//` runs, 27 lines, no block comments.
Runs: L1–13 (13, header — **>3**), L31 (1), L41–42 (2), L60–61 (2), L87 (1, section), L96 (1), L173 (1), L209–210 (2), L240–242 (3), L266 (1).
`//` or `/*` inside a literal: **none.** The header (L5–12) uses `→` and backtick-free prose; L5/L9/L11 contain `tx-tree@1`/`record@1` inside comments only.

**Contract surface.** `TXFIELDVOCAB` L15, `gettxfieldvocab` L20, `txinlist` L24, `txfieldwhy` L32, `txlabelnormal` L43, `txsignificant` L53, `txwalkall` L59, `txfirstwhere` L72, `txisheading` L81, `txpairvalue` L89, `txlistitems` L112, `txlistfromtree` L120, `txheadingvalue` L146, `txlisttexts` L154, `txclonefield` L166, `mergeyjrules` L174, `txpicktext` L202, `recordfromtree` L208.
Reads: `txtextof` (txnode.js:49) throughout.

**Globals / artefacts.** `TXFIELDVOCAB` + 17 function globals. No module wrapper, no side effects. **This file defines no `txproject`** — the name belongs to txcanonical.js, so `txprojection.js` is named after a function it does not contain.

**Anomalies.** `recordfromtree` is the group's largest function at 67 lines — still under 80, but it packs validation, three navigation branches, numeric coercion and undeclared-field rejection into one body with 8 separate `return {ok:false, refusal:{...}}` sites. `mergeyjrules` and `txtmergerules` are two implementations of one documented merge rule (§"D-28 ownership"); divergent bug fixes are inevitable. Every refusal builds a fresh nested `{unrepresentable:{field,reason}}` literal — 8 copies of the same skeleton.

---

## 7. js/nodes/txtransformset.js — 90 lines

**Concern.** The frozen default rule set (`TXDEFAULTRULES`, D-49 order) behind an accessor, the replace-by-identity merge for block overrides (D-28), and the rule→command projection with the `mintextlen` threshold.
**SINGLE.**

**Top-level declarations**

| name | kind | params | lines | body |
|---|---|---|---|---|
| TXDEFAULTRULES | var (frozen 8-rule table) | — | 11–36 | 26 |
| gettxtransformset | fn | () | 38–40 | 3 |
| txtrulekey | fn | (rule) | 42–46 | 5 |
| txtmergerules | fn | (overrides) | 48–76 | 29 |
| txtcommandsfromrules | fn | (rules, textlen) | 81–90 | 10 |

**Duplicate candidates**
- `txtmergerules` (48–76) vs `mergeyjrules` (txprojection.js 174–198) — see §6; this is the cross-file duplicate that matters most, both exported and both implementing "replace by identity, splice on `enabled:false`, append if unknown".
- `txtrulekey` (42–46) vs `txfieldwhy`'s inline `rule.id` check (txprojection.js 34): same "identity must be a non-empty string" test, different field name.
- The 8 `consumes`/`emits` prose strings (12–35) restate the semantics of the eight block implementations in `blocks/` — unverifiable duplication by construction.

**Comment inventory.** 3 `//` runs, 13 lines, no block comments.
Runs: L1–9 (9, header — **>3**), L65 (1), L78–80 (3).
`//` or `/*` inside a literal: **none.**

**Contract surface.** `TXDEFAULTRULES` L11, `gettxtransformset` L38, `txtrulekey` L42, `txtmergerules` L48, `txtcommandsfromrules` L81.

**Globals / artefacts.** `TXDEFAULTRULES` + 4 function globals. Header claims "No globals are read here and none are written" (L9) — but L49/L53/L82 read the file's own `TXDEFAULTRULES` global; the claim means *no foreign* globals, which holds. No module wrapper, no side effects.

**Anomalies.** `txtcommandsfromrules` (81–90) drops every rule property except `op` and `args` — so a rule carrying `mintextlen` passes the filter but the emitted command cannot see it. The `>` boundary is documented twice (L78–80 and the `!(textlen > rule.mintextlen)` at 86) — consistent here, but a classic off-by-one site. `TXDEFAULTRULES` contains `payloadline` (order 15) which is absent from the D-49 order listed in the header comment (L3–4 lists splitmd, keystrip, pairwrap, retag, lift, group, unwrap — 7 names for 8 rules): **header and table disagree**.

---

## 8. js/nodes/txtypes.js — 61 lines

**Concern.** Four declared types (`tx-canonical-tree`, `tx-env`, `tx-commands`, `rule-table`), their schemas, per-name validators, a schema→name discriminator, and the `tx.typecheck` block registration.
**SINGLE.**

**Top-level declarations**

| name | kind | params | lines | body |
|---|---|---|---|---|
| TXTYPES | var | — | 1 | 1 |
| txtypeschema | fn | (name) | 3–9 | 7 |
| txtypewhy | fn | (name, value) | 11–38 | 28 |
| txtypevalidate | fn | (name, value) | 40–44 | 5 |
| txtypecheck | fn | (value, schema) | 46–54 | 9 |
| (call) txregister | side effect | — | 56–61 | 6 |

4 fns + 1 top-level registration call.

**Duplicate candidates**
- `txtypewhy` (11–38) vs `txtypecheck` (46–54): txtypecheck re-derives the type name from the schema shape (47–51) and then calls `txtypewhy` — i.e. the type identity is encoded **twice**, once as the `txtypeschema` if-chain (4–8) and once as the `txtypecheck` ternary chain (47–51), keyed on different properties (`kind`/`fields`/`items` in one, `carries`/`fields`/`items` in the other). Both reachable.
- `txtypewhy`'s `tx-env` branch (16–21) vs `recordfromtree`'s tree/fragment guard (txprojection.js 211–220): same "not an object / is an array" refusal shape, no shared helper.
- `txtypevalidate` (40–44) vs `txregister` (txnode.js 6–9): both throw `'[TAG] message'`-style errors on an unknown name — two allowlist gates with two error prefixes (`[TXTYPE]`, `[TX]`).

**Comment inventory.** **Zero comments** — no runs, no block comments, nothing inside a literal.

**Contract surface.** `TXTYPES` L1, `txtypeschema` L3, `txtypewhy` L11, `txtypevalidate` L40, `txtypecheck` L46. The registered block name `tx.typecheck` (L56) is itself a contract surface for the blocks layer.

**Globals / artefacts.** `TXTYPES` + 4 function globals. **Top-level side effect:** `txregister('tx.typecheck', {...})` executes at load (56–61), so this file throws at parse/load time if `txnode.js` has not run (needs `txregister` → `TXBLOCKS` → `registerframeworkblock`) or if `'tx.typecheck'` is ever removed from `TXBLOCKS`. This is the only eager registration in the group.

**Anomalies.** Load-order dependency hidden in a top-level call (56). `TXTYPES` includes `rule-table`, whose validator (31–37) requires `rule.effect` — but `TXDEFAULTRULES` in txtransformset.js has `op`/`order`/`consumes`/`emits` and **no `effect` field**, so a `rule-table` validation of the actual default rule set fails. `txtypeschema` returns a schema whose `carries`/`items` words are read by nothing in the group except `txtypecheck`'s discriminator.

---

## Group-level findings

**Cross-file duplicates**
1. `mergeyjrules` (txprojection.js 174–198) ≡ `txtmergerules` (txtransformset.js 48–76) — one merge rule, two implementations, two identity keys (`id`/`op`).
2. `txdetect` (txdetect.js 91–102) vs `txinputkind` (txentry.js 330–341) — two classifiers, two disjoint vocabularies, for the same input.
3. `iscanonicalnode` (txcanonical.js 79–122) vs `txisnode` (txentry.js 366–369) — strict vs shallow node predicate.
4. `txproject` (txcanonical.js 124–153) vs `txcanonicalmap` (txentry.js 550–580) — the dl/ul/dt/dd emission duplicated.
5. Markdown line detection in four places (`txlooksmd`, `txismdline`, `txheadingat`, `txparsedocument`'s inline break test at 522); list-marker table `['-','*','+']` appears at txdetect.js 74, txentry.js 12, 434, 440, 522.
6. `txtrimboth`/`txtrimleft` vs `txlabelnormal` vs native `.trim()` — three whitespace strategies.

**Filename/global mismatches.** `txnode.js` defines no `txnode` (it lives in txentry.js:535). `txprojection.js` defines no `txproject` (it lives in txcanonical.js:124). In a flat global namespace both are collision traps.

**Load-order dependencies.** `txtypes.js:56` calls `txregister` at top level → requires `txnode.js` first. `txentry.js` hard-reads `txjsonend` and softly guards `txmdheading`/`txjsonspan`/`txkeynormal`/`TXKINDS` — a mixed hard/soft dependency policy in one file.

**Dead / unreachable inside the group.** `txconvertdeep` (5), `iscanonicalnode` (44), `txcanonicalwhy` (5), `txmdtoTree` (14), `txcanonicalmap` (31), `TXFORMATS` (1) — ~100 lines with no in-group caller.

**Comment hygiene.** 43 runs, 0 block comments, 0 `//` or `/*` inside any string, template or regex literal (there are no regex literals and no template literals in these files at all). Two scanner hazards are *not* comments but look like them to a char-level tool: `'</' + tag + '>'` at txentry.js:497, and the backticks used for code spans inside comments (e.g. txconvert.js:4,9–10; txcanonical.js:10).

**Size.** No function exceeds 80 lines; the largest are `recordfromtree` 67, `iscanonicalnode` 44, `txconvert` 41, `txclassifyvalue` 40. The files, not the functions, are over-large: txentry.js carries four unrelated concerns and 44 globals in 589 lines.
