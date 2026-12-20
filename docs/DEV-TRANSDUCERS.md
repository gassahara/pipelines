# DEV-TRANSDUCERS — the eleven elements that carry a value into a tree

Audience: the developer who adds a transform verb, changes the canonical shape, or needs to know where a malformed document is refused. The layer has one job, done by eleven files: take a value an author handed in, decide what it is, decode it, rewrite the tree it becomes, and validate the result before anything downstream sees it.

This document covers the 11 elements registered at `js/bootloader.js:87` (`fundamental/domref.js`, four names) and `js/bootloader.js:272-281` (the ten remaining rows). One `###` section each; the coverage claim is the heading count: eleven headings, eleven manifest rows. Each section's Surface part is its row's `provides` list, name by name with the line of its definition:

```
nodes/txnode.js           :273  fifteen      nodes/txconvert.js     :279  five
nodes/txcanonical.js      :274  sixteen      nodes/txprojection.js  :280  seventeen
nodes/txdetect.js         :275  seven        blocks/ruleblocks.js   :281  seven
nodes/txentry.js          :276  twenty-four  fundamental/domref.js  :87   four
nodes/txtransformset.js   :277  five         frameworkblocks.js     :272  nine
blocks/txblocks.js        :278  twenty-six
```

## The order

The sections are ordered by DATA FLOW, not alphabetically. The flow, written out once:

```
value ──► txdetect ──► txentry ──► txblocks ──► txconvert ──► txprojection ──► txcanonical
          nodes/txdetect.js:83   nodes/txentry.js:557    blocks/txblocks.js:302
          nodes/txconvert.js:28  nodes/txprojection.js:185  nodes/txcanonical.js:110
```

`detect → entry → blocks → convert → projection → canonical`: `js/nodes/txdetect.js:83` names the format, `js/nodes/txentry.js:557` builds the node, `js/blocks/txblocks.js:302` holds the verbs, `js/nodes/txconvert.js:28` drives them to a fixpoint, `js/nodes/txprojection.js:185` lifts a tree into a declared record, and `js/nodes/txcanonical.js:110` projects a node back into a tree, with `js/nodes/txcanonical.js:280` validating it.

The document follows that flow, with two displacements stated once so no reader has to infer them. `js/nodes/txnode.js` and `js/nodes/txcanonical.js` open it because every stage below returns their shape — `txelem` and `txkids` are what the verbs rebuild (`js/blocks/txblocks.js:251`), and `txproject` is what turns a decoded node into a tree (`js/nodes/txconvert.js:71`). `js/blocks/ruleblocks.js`, `js/fundamental/domref.js` and `js/frameworkblocks.js` close it because no stage of the run calls them in sequence: `ruleblocks` publishes the stage names of a rule table and `yjrulestage` is read only inside its own file (`js/blocks/ruleblocks.js:30`, `:91`); `domref` is the render side's handle (`js/actors/renderactor.js:232`); `frameworkblocks` is the registry every registration writes into (`js/nodes/txnode.js:8`).

`js/nodes/txtransformset.js` sits between entry and blocks because the rule table it publishes (`js/nodes/txtransformset.js:2`) is what convert turns into commands (`js/factory/blockcompilersblocks.js:170`).

The block type that runs the chain is `canonical`, compiled at `js/factory/blockcompilersblocks.js:126`: the same file sends `RENDERACTOR` a `CANONICAL` message (`:143`), requires the reply to be a `tx-tree@1` (`:160`), builds commands (`:168-170`), calls `txconvert` (`:171`), refuses an unconverged result (`:179-183`) and asserts normal form on what it returns (`:185-186`). The render side of that round trip is `RENDERHANDLER_CANONICAL` (`js/actors/renderactorhandlercanonical.js:135`), where `txdetect` is read (`:147`).

Three numeric bounds exist in the layer; only the first is a pass bound:

```
TXCONVERTMAXPASSES = 8      js/nodes/txconvert.js:2      the pass ceiling of the fixpoint
guard < 64                  js/nodes/txentry.js:273      the segment ceiling of one classification walk
TXSTANDALONEMAXCHARS = 80   js/blocks/txblocks.js:567    the label length a retag will accept
```

---

### nodes/txnode.js

**In the flow:** the shape layer, read before every stage — the verbs rebuild nodes with `txelem` (`js/blocks/txblocks.js:251`) and the projection builds them at `js/nodes/txcanonical.js:113-128`.

**Surface**

```
TXSHAPEDESC :11   TXBLOCKS :1    txregister :6
txnodekind :16    txtext :23     txelem :27
txkids :35        txattrs :40    txtag :45
txtextof :49      txcopy :58     txfreeze :70
txmarked :80      txmark :85     txshapedescok :93
```

**Workings**

`txregister` (`:6-9`) refuses a name absent from the frozen 14-name `TXBLOCKS` (`:1-4`) and forwards to `registerframeworkblock` (`:8`). `txnodekind` (`:16-21`) tests `text` before `tag` (`:18` before `:19`), so a node carrying both is a text node; `txelem` (`:27-33`) copies attrs into a fresh object (`:30`) so later marking never mutates the caller's. `txtextof` (`:49-56`) recurses and concatenates; `txcopy` (`:58-68`) rebuilds a tree; `txfreeze` (`:70-78`) freezes children, attrs, then node. `txmarked`/`txmarkednode` (`:80-91`) are the mark pair: a `tx` value property on the node set to the verb name — no attribute is ever marked.

`TXSHAPEDESC` (`:11-14`) names thirteen descriptor keys — exactly the keys `txenvfor` fills (`js/blocks/txblocks.js:716-727`) — but `txshapedescok` (`:93-95`) is a membership test and nothing in the file computes a descriptor. No pass bound here.

**Contract**

Precondition: none. Every accessor tolerates a missing or foreign value and returns a neutral result — `'invalid'` (`:17`), `[]` (`:36`), `{}` (`:41`), `''` (`:46`, `:50`), or the value itself (`:59`, `:71`). One throw, the whole file:

```
[TX] undeclared block: <name>                                            :7
```

Postcondition: `txnodekind` returns `'text'`, `'element'` or `'invalid'` (`:18`, `:19`, `:17`); `txmarkednode` returns a fresh element node carrying `tx` set to the verb name (`:89`), never mutating its attrs.

**Arguments**

The frozen list is the choice: a `tx.*` block must be declared at `:1-4` before it can register, and free registration under any name is the branch refused at `:7`. The list is the layer's inventory of verbs, and its fourteen names match the fourteen registration sites exactly — `js/blocks/txblocks.js:502`, `:509`, `:516`, `:523`, `:530`, `:537`, `:544`, `:551`, `:558`, `:639`, `:730`, `:771`, `:825`, plus `js/nodes/txtransformset.js:134`. Cost: adding a verb is a two-file edit.

---

### nodes/txcanonical.js

**In the flow:** the vocabulary the seam validates with — `iscanonicalmember` (`:280`) is called on the actor reply at `js/factory/blockcompilersblocks.js:160` and inside the render handler at `js/actors/renderactorhandlercanonical.js:154`; `txproject` (`:110`) is what `txsettle` calls to make a tree (`js/nodes/txconvert.js:71`).

**Surface**

```
TXCANONICALVERSION :2    TXCANONICAL :4        getcanonicaldefinition :53
getmemberdef :57         txjsonplainwhy :141   isplaincanonical :177
iscanonical :183         iscanonicalmember :280  txelement :188
txistree :201            txcanonicalwhy :219   txisfragment :225
txispairs :236           txisnames :247        txisrecord :255
txcanonicalisefragment :296
```

**Workings**

`TXCANONICAL` (`:4-51`) is the definition: version `txc.6` (`:2`), eight members (`:8-41`), four member field names (`:42`), six invariants (`:43-50`). `txjsonplainwhy` (`:141-175`) walks a value and returns the first reason it cannot cross: `number-not-json` (`:146`), `function` (`:149`), `undefined` (`:150`), `symbol` (`:151`), `not-plain` (`:152`), `dom-node` (`:153`), `cycle` (`:156`); `isplaincanonical` (`:177-181`) wraps that as `{ok, path, reason}`. `txistree` (`:201-205`) checks plainness, then `txistreewhy` (`:207-217`) accepts a text node or an element and recurses, reporting `not-a-member` (`:209`).

`txproject` (`:110-138`) maps kind to tag: `entry` → `dl[dt,dd]` (`:113-114`), `map` → `dl` (`:123`), `list` → `ul[li]` (`:127-128`), `scalar`/`text` → text node (`:130-131`), block `heading` → `h<level>` (`:133`), `paragraph` → `p` (`:134`), `element` → its own tag and attrs (`:135`). `iscanonicalmember` (`:280-294`) checks plainness, looks the member up, then dispatches on `def.shape`. `txcanonicalisefragment` (`:296-329`) is the boundary crossing: a read-side list becomes a `tx-fragment@1`. Present and unadvertised: `txproject` itself, `TXKINDS` (`:63`), `iscanonicalnode` (`:65`), `txtnode` (`:195`), `txistreewhy` (`:207`), `txisname` (`:273`).

**Contract**

Precondition of `iscanonicalmember`: the member must be one of the eight registered ids; an unknown one is a verdict, `unknown-member` (`:284`), not a throw. Every validator in `:141-278` returns `{ok, path, reason}` and none throws — that is the file's rule, with one exception, the crossing at `:296-329`:

```
[CANON] not-a-node: a string is not a read-side list                        :297
[CANON] already-canonical: this value is already across the boundary        :299
[CANON] not-a-node: expected a list of read-side nodes                      :301
[CANON] empty-fragment: absence is not a fragment                           :302
[CANON] not-a-node: entry is not a node                                     :305
[CANON] not-a-node: element without a tag                                   :307
[CANON] empty-fragment: only whitespace between elements                    :324
[CANON] not-a-node: the conversion did not produce a tx-fragment@1 (<why>)  :327
```

Postcondition: `txproject` is total — an unrecognised value becomes the empty text node (`:111`, `:137`), never `undefined`; and `txisfragment` refuses the empty array (`:227`), so "no nodes" and "one text node" are different answers.

**Arguments**

One vocabulary, validated by verdict rather than exception. The choice is stated in the invariants: a canonical "is produced by a canonizer or the canonical block, never assembled by hand" (`:47`), and `tx-node@1` deliberately excludes the tag field (`:11`) because the projection is "the HTML projection of a tx-node@1 ... not the canonical form itself" (`:19`). The refused alternative is a second, hand-built tree: anything crossing the seam must be a member, and `txproject` is the only translator. The same stance appears at the name member — the framework "owns no name heuristic" (`:39`), and `txisname` returns `declared-predicate-required` when no predicate is supplied (`:274`).

---

### nodes/txdetect.js

**In the flow:** first stage. Its result is a format name, read at `js/actors/renderactorhandlercanonical.js:147` and passed straight to `yjcanonicalmember` (`js/actors/renderactorhandlercanonical.js:148`).

**Surface**

```
TXFORMATS :2         txdetect :83        txcanonicalmemberof :75
txismembertext :96   txismembernode :102
txlooksjson :25      txlookshtml :38     txlooksmd :57
```

Also present and unadvertised: `txtrimleft` (`:4`), `txtrimboth` (`:14`), `txdigitsat` (`:47`).

**Workings**

`txdetect` (`:83-94`) answers in a fixed order: `null`/`undefined` → `unknown` (`:84`); an object → `canonical` if `txcanonicalmemberof` names a member, else `unknown` (`:86`); a non-string → `unknown` (`:88`); the empty string → `unknown` (`:89`); then `json` (`:90`), `html` (`:91`), `md` (`:92`), `unknown` (`:93`). `txlooksjson` (`:25-36`) trims, requires a leading `{` or `[`, and parses inside a `try` (`:30-35`). `txlookshtml` (`:38-45`) scans for `<` followed by a letter, `/` or `!`. `txlooksmd` (`:57-73`) inspects each non-blank line for `#`, `>`, `|` (`:63`), a triple backtick (`:65`), a bullet with a following space (`:68`), or `N. ` (`:70`). `txcanonicalmemberof` (`:75-81`) tries `tx-tree@1`, `tx-fragment@1`, `pairs@1`, `names@1` in that order and returns `''` when none match. `txismembertext` (`:96-100`) is true for `md` and `json` only.

**Contract**

Precondition: none; every input type has an answer. The file contains no `throw` at all — its one risky call, `JSON.parse`, sits inside the `try` at `:30-35`, and a malformed payload returns `false` (`:34`). Postcondition: the return is always one of the five `TXFORMATS` names (`:2`), and `unknown` is a real answer rather than an error (`:84`, `:86`, `:88`, `:89`, `:93`). `txismembernode` (`:102-106`) is false for anything but a text node whose text detects as `md` or `json`.

**Arguments**

Detection reports and never converts: `:90-93` return a name and stop, so a value that is not JSON, not HTML and not markdown comes back `unknown` and the caller decides. The alternative — a best-effort parse when the evidence is thin — has no branch in this file. Cost: `txlookshtml` only asks for `<` plus a letter (`:42`), so prose containing `https://example.com` is reported `html`, and `RENDERHANDLER_CANONICAL` acts on that answer (`js/actors/renderactorhandlercanonical.js:147-148`).

---

### nodes/txentry.js

**In the flow:** second stage — it turns whatever detect saw into a node. `txentry` (`:557`) is read by the `payloadline` verb at `js/blocks/txblocks.js:410` and `:419`; `txinputkind` (`:310`) and `txnode` (`:510`) are read by `txsettle` at `js/nodes/txconvert.js:68-69`.

**Surface**

```
TXINPUTKINDS :1      TXSTRUCT :13        TXENTITIES :15
txdecodetext :19     txinputkind :310    txisnumbertext :36
txquotedend :60      txsplitparts :72    txbare :93
txkeyof :103         txnodeof :166       txlistparts :120
txentryparts :155    txentrypartat :131  txdocumentnode :184
txdocat :199         txplainrun :223     txlabelof :241
txvalueof :251       txwf :258           txdoc :265
txclassifyvalue :269 txcanonicalmap :525 txentry :557
```

Also present and unadvertised: `txismdline` (`:3`), `txhasalnum` (`:231`), the node constructors (`:338-342`), `txmdtoTree` (`:323`, no caller), `txisnode` (`:344`), `txfromvalue` (`:349`), the block constructors (`:384-386`), and the hand-written reader behind them — `txhtmlat` (`:461`) with `txheadingat` (`:397`), `txlistat` (`:408`), `txattrsat` (`:438`), `txvoidtag` (`:393`), `txparsedocument` (`:483`), `txnode` (`:510`).

**Workings**

`txinputkind` (`:310-321`) sorts an input into the five kinds of `:1`: null, object, number and boolean are `value` (`:312`); a string containing a document is `json-text` (`:314`); a string with a markdown line is `markdown` (`:315-318`); a string starting with `<` is `html-text` (`:319`); the rest `plain-text` (`:320`). The decoder is a scanner: `txsplitparts` (`:72-91`) splits at depth-0 commas outside quotes; `txquotedend` (`:60-70`) honours backslash escapes (`:65`); `txbare` (`:93-101`) rejects a scalar holding any structural character (`:98`); `txkeyof` (`:103-118`) accepts a quoted key only if the quote closes at the end (`:108`); `txnodeof` (`:166-182`) chooses text/document/scalar and converts a numeric literal through `txisnumbertext` (`:36-58`); `txdocumentnode` (`:184-197`), `txentryparts` (`:155-164`) and `txlistparts` (`:120-129`) return `null` on the first bad part.

`txclassifyvalue` (`:269-308`) walks a prose string segment by segment under a `guard < 64` counter (`:273`), turning `label: <document>` into an entry (`:297`), a key with no value into an empty entry (`:298`), and anything else into text (`:299`, `:301`). `txfromvalue` (`:349-382`) is the value axis (object → map `:358-365`, array → list `:352-355`, string → classification `:369-380`). `txnode` (`:510-523`) prefers the document reader for text starting with `<` (`:513-517`). `txentry` (`:557-563`) is the public seam: a node already a tree is returned untouched (`:558-559`), a fragment is wrapped in a `div` (`:561`), anything else is projected (`:562`). `txdecodetext` (`:19-34`) applies five entity literals (`:15-17`) left to right.

**Contract**

Precondition: none. The file has no `throw` — every failure in the decoder core is a `null` (`:95`, `:98`, `:105`, `:108`, `:115`, `:125`, `:146`, `:148`, `:152`, `:160`, `:168`, `:171`, `:175`, `:179`, `:186`, `:196`, `:220`) and every caller has a fallback. Postcondition: `txentry` always returns an element or a text node — a fragment is wrapped (`:561`), an unclassifiable value becomes the empty text node (`:377`, `:515`) — and `txclassifyvalue` always returns an array, possibly empty (`:307`), never `null`.

**Arguments**

No `JSON.parse` on this path, and that is the choice: the decoder is hand-written so a document embedded in prose can be found (`txdocat` `:199-221`) and so a part that cannot be read degrades instead of aborting the whole string. The refused alternative is visible at `:253` — when `txbare` rejects a value (`:98`), `txvalueof` returns a text node rather than raising, so a malformed tail keeps its characters. Cost: nothing on this path can say *why* a segment was not a document, so the layer's diagnostics come from the seam, not from here.

---

### nodes/txtransformset.js

**In the flow:** fourth position — the rule table between entry and blocks. `txtcommandsfromrules` (`:68`) is read at `js/factory/blockcompilersblocks.js:170` and again at `js/nodes/txconvert.js:74`; `txtmergerules` (`:39`) at `js/factory/blockcompilersblocks.js:168`.

**Surface**

```
TXDEFAULTRULES :2   gettxtransformset :29   txtrulekey :33   txtmergerules :39   txtcommandsfromrules :68
```

Also present and unadvertised: `TXTYPES` (`:79`), `txtypeschema` (`:81`), `txtypewhy` (`:89`), `txtypevalidate` (`:118`), `txtypecheck` (`:124`). This file also owns the layer's only registration outside `blocks/txblocks.js`: `tx.typecheck` (`:134-139`).

**Workings**

`TXDEFAULTRULES` (`:2-27`) is eight frozen rules, each an `op`, an `order` and two sentences: `splitmd` 10 (`:3-5`), `payloadline` 15 (`:6-8`), `keystrip` 20 (`:9-11`), `pairwrap` 30 (`:12-14`), `retag` 40 (`:15-17`), `lift` 50 (`:18-20`), `group` 60 with `mintextlen: 240` (`:21-23`), `unwrap` 70 (`:24-26`). `txtmergerules` (`:39-66`) copies the defaults, then for each override matches by `op`: `enabled: false` removes (`:56-59`), an unseen key appends (`:61`), a seen key replaces (`:62`). `txtcommandsfromrules` (`:68-77`) converts the table into commands, dropping any rule whose `mintextlen` the document does not exceed (`:73`) and copying `args` when present (`:74`).

**Contract**

Precondition: none — `txtrulekey` returns `''` for anything that is not an object with a string `op` (`:34-36`), and `txtmergerules` returns the frozen default table unchanged when given no overrides (`:40`).

```
[TXTYPE] unknown type: <name>                                            :82
[TXTYPE] <name>: <why>                                                   :120
```

Postcondition: a command list is always an array (`:70`) whose entries name an op (`:74`); `txtmergerules` returns a frozen array (`:65`).

**Arguments**

The declared `order` on every rule (`:3`, `:6`, `:9`, `:12`, `:15`, `:18`, `:21`, `:24`) is never read: `txtcommandsfromrules` iterates the array and pushes (`:71-76`), so the numbers are inert and array position is the sequence. Nothing in the file argues for that arrangement and there is no sort to point at — no choice recorded in this file.

---

### blocks/txblocks.js

**In the flow:** fifth position, the verbs. `TXVERBS` (`:302`) is read by `txruncommand` (`:472`), which `txruncommands` (`:480`) calls in sequence, and `txruncommands` is what `txconvertpass` applies per node (`js/nodes/txconvert.js:21`).

**Surface**

```
TXVERBS :302             TXNORMAL :565           txapplydeep :255
txclassify :654          txclassifychildren :679 txenvfor :694
txenvwalk :778           txenvmap :818           txkindof :752
txislist :740            txstartsmarkerx :746    txmdheading :1
txmdlines :9             txstructuredkey :26     txruncommand :468
txruncommands :480       txplanfor :494          txispairtag :51
txallpairchildren :56    txassertnormal :633     txassertnormalnode :594
txstartsheading :573     txisheadingtag :586     txnpath :569
txwalk :248              txwalkchildren :242
```

Also present and unadvertised: `txkeynormal` (`:37`), `txsignificantkids` (`:70`), `txsignificantnext` (`:87`), `txatomparts` (`:92`), `txemitrun` (`:101`), `txemitheading` (`:112`), `txsplitblock` (`:118`), `txexandsplitmd` (`:149`), `txliftrun` (`:183`), `txgrouprun` (`:216`), `txretagrun` (`:276`), `txpayloadchildren` (`:399`), `txpayloadstart` (`:458`), `txjsonspan` (`:451`), `txhasdt` (`:646`), `TXSTANDALONEMAXCHARS` (`:567`).

**Workings**

The eight verbs of `TXVERBS` (`:302-397`): `splitmd` (`:304`), `pairwrap` (`:312`), `keystrip` (`:322`), `retag` (`:343`), `unwrap` (`:356`), `lift` (`:370`), `group` (`:383`), `payloadline` (`:391`). Each is a `txapplydeep` callback and so runs bottom-up: `txapplydeep` (`:255-262`) recurses into element children first (`:258-260`) and applies the verb to the rebuilt node after (`:261`). `txruncommand` (`:468-474`) refuses an unknown op (`:470`) and decides `applied` by comparing the JSON of input and output (`:473`); `txruncommands` (`:480-492`) folds the list and collects the ops that changed something (`:488`).

`txplanfor` (`:494-500`) builds the plan convert normally runs — `splitmd`, `keystrip`, `pairwrap`, `retag`, `lift` (`:496`), `group` only when `textlen > 240` (`:497`), `unwrap` last (`:498`) — six or seven commands, and notably not `payloadline`, which the rule table does declare (`js/nodes/txtransformset.js:6-8`). `txclassify` (`:654-677`) names a node `heading` (`:658`), `label_list` (`:669`), `mixed_list` (`:670`), `plain_list` (`:671`), `key_value_paragraph` (`:673`, `:674`), `prose_paragraph` (`:675`) or `other` (`:676`), and a text node `blank`/`prose_paragraph` (`:655`). `txenvfor` (`:694-728`) fills the thirteen descriptor keys as `context` and `content` (`:716-727`). `txassertnormalnode` (`:594-631`) throws by code; `txassertnormal` (`:633-637`) checks the root is an element (`:634`). Thirteen registrations: `:502`, `:509`, `:516`, `:523`, `:530`, `:537`, `:544`, `:551`, `:558`, `:639`, `:730`, `:771`, `:825`.

**Contract**

Precondition of every verb: a tree whose root is an element — `txapplydeep` returns a non-element unchanged (`:256`), so a text root passes through silently rather than being refused. Postcondition: each verb returns a fresh tree, and a marked node is never revisited (`:250`, plus the guard opening each verb at `:306`, `:314`, `:324`, `:345`, `:358`, `:372`, `:385`, `:393`). `txruncommand` reports `applied: false` for a no-op (`:473`).

```
[TXBLOCK] unknown command: <op>                                          :470
[NORMAL] N1: <path>                                                      :596, :634
[NORMAL] N2: <path>                                                      :604
[NORMAL] N3: <path>                                                      :602
[NORMAL] N4: <path>                                                      :608
[NORMAL] N5: <path>                                                      :598
[NORMAL] N6: <path>                                                      :613
[NORMAL] N7: <path>                                                      :623, :627
```

`TXNORMAL` (`:565`) lists five codes — `N1`, `N3`, `N4`, `N5`, `N6` — and the file throws two more, `N2` and `N7` (`:604`, `:623`, `:627`). The list is a summary, not the set.

**Arguments**

The mark is the design choice. A verb that rewrites a node stamps the node value `tx` with its own name (`js/nodes/txnode.js:89`) and every verb begins by returning a marked node untouched (`:306`, `:314`, `:324`, `:345`, `:358`, `:372`, `:385`, `:393`), as does `txwalk` (`:250`). The refused alternative — rewrite whatever matches, every pass — cannot survive the caller: `txconvert` applies the plan until two successive trees are canonically equal (`js/nodes/txconvert.js:51`), and an unmarked `splitmd` would re-split its own headings for all eight passes. Cost: a marked node is invisible to every later rule, including one added afterwards.

---

### nodes/txconvert.js

**In the flow:** sixth position, the driver. `txconvert` (`:28`) is read at `js/factory/blockcompilersblocks.js:171`, and four of its result fields are read immediately after: `ok` and `refusal` at `js/factory/blockcompilersblocks.js:172-177`, `closed` and `bound` at `js/factory/blockcompilersblocks.js:179-183`.

**Surface**

```
TXCONVERTMAXPASSES :2   txshapecanon :4   txsamecanonical :8   txconvertdeep :12   txconvert :28
```

Also present and unadvertised: `txconvertpass` (`:18`, the single pass), `txsettle` (`:67`, the one-shot entry).

**Workings**

The pass bound is the first code line in the file:

```
var TXCONVERTMAXPASSES = 8;                                              :2
```

`txconvert` (`:28-65`) refuses a non-element root before the loop (`:29-38`), then runs `while (passes < TXCONVERTMAXPASSES)` (`:44`): one `txconvertpass` (`:18-26`) applies the whole command list to every node (`:20-24`), `passes` increments (`:47`), applied ops accumulate without duplicates (`:48-50`), and the loop ends when two successive trees are canonically equal (`:51-54`), setting `closed`. `txshapecanon` (`:4-6`) is `JSON.stringify` and `txsamecanonical` (`:8-10`) compares two of those strings — the convergence test, chosen because a tree carries no identity. `txconvertdeep` (`:12-16`) is the same walk without the loop and has no caller.

`txsettle` (`:67-91`) is the higher-level entry: classify (`:68`), project (`:71`), wrap a fragment in a `div` (`:71-72`), measure text (`:73`), build commands from the supplied rules or the defaults (`:74`), run the same bounded loop (`:79-87`), and return the fragment's children again when the input was a fragment (`:88`).

**Contract**

Precondition: the first argument must be an element; `env` and `commands` are unvalidated here and passed straight to the verbs (`:20-24`). A root that is not an object, or is an array:

```
{ ok: false, refusal: { unrepresentable: { field: '', reason: 'not-an-element' } },
  tree: <unchanged>, passes: 0, closed: false, bound: TXCONVERTMAXPASSES }        :29-38
```

Postcondition: always an object with `tree`, `passes`, `closed` and `bound` (`:58-64`); `passes` never exceeds 8 (`:44`); `closed` is `true` only if a pass changed nothing (`:52`). The file never throws — non-convergence is reported, and the caller refuses (`js/factory/blockcompilersblocks.js:179-183`).

**Arguments**

A hard ceiling plus an honest flag, against a loop that trusts convergence. The loop condition is the constant (`:44`) and the exit test sets a flag rather than returning (`:51-54`), so a tree that would still change after pass eight comes back with `closed: false`. The refused alternative is `while (true)` until equality — nothing retries, extends the bound, or escalates. Cost: a document needing a ninth pass fails at the seam with `canonical-not-converged`, a diagnostic carrying `PASSES` and `BOUND` (`js/factory/blockcompilersblocks.js:180-183`), and no author can raise the ceiling without editing `:2`.

---

### nodes/txprojection.js

**In the flow:** seventh position, the record axis. Nothing in the tree reads its output: `recordfromtree` (`:185`) has no caller, and `txfieldwhy` (`:18`) is called only from inside it (`:204`). It is a declared-field extractor wired to no compiler yet.

**Surface**

```
TXFIELDVOCAB :2        gettxfieldvocab :7   txinlist :11
txfieldwhy :18         txlabelnormal :27    txsignificant :37
txfirstwhere :54       txisheading :63      txpairvalue :70
txlistitems :92        txlistfromtree :100  txheadingvalue :126
txlisttexts :134       txclonefield :145    mergeyjrules :152
txpicktext :179        recordfromtree :185
```

**Workings**

`TXFIELDVOCAB` (`:2-5`) is the whole vocabulary: `from` is one of `pair`, `list`, `heading`; `pick` is one of `text`, `number`, `text[]`. `txfieldwhy` (`:18-25`) refuses a field rule for five reasons in order: not an object, no `id`, no `key`, unknown `from`, unknown `pick`. `txlabelnormal` (`:27-35`) is the matching normal form — left-strips spaces and `*` (`:32`), right-strips spaces and `:` (`:33`), lowercases (`:34`). `txpairvalue` (`:70-90`) finds the `dt` whose normalised text matches, then the first `dd` after it in the same parent (`:86-88`). `txlistfromtree` (`:100-124`) tries a heading first (its next significant sibling, `:105-120`), then a pair (`:121-122`). `txpicktext` (`:179-183`) trims and returns `null` for the empty string. `mergeyjrules` (`:152-176`) overlays override rules on a table's `fields` by `id`, with `enabled: false` removing (`:163-166`).

`recordfromtree` (`:185-244`) is the entry: shape (`:187-195`), table (`:196-198`), member (`:199-201`), field vocabulary (`:203-206`), one extraction per declared field dispatched on `from` (`:213-223`), numeric conversion through the supplied predicate (`:224-232`), required-field check (`:233-235`), then an undeclared-key sweep (`:238-243`). `txwalkall` (`:43`), the walker both searches use, is present and unadvertised.

**Contract**

Precondition: an element or a non-empty list of elements (`:187-195`), a table declaring `fields` (`:196`), whose member is `record@1` (`:199`). Every refusal is the same shape, `{ ok: false, refusal: { unrepresentable: { field, reason } } }`:

```
not-a-fragment :190    no-tree :194    no-table :197    wrong-member :200
not-a-field / missing-id / missing-key / unknown-from / unknown-pick      :19-24
declared-predicate-required :226    not-numeric :229    missing :234    undeclared-field :241
```

Postcondition: on success a frozen record (`:244`) whose keys are exactly the declared `id`s (`:238-243`); on failure `ok: false` and no partial record.

**Arguments**

No inference, stated twice. A field must declare `from` and `pick` from closed lists (`:22-23`) — a missing or unknown value is refused, not defaulted — and a `number` field requires a predicate from the caller (`:225-227`), because this file will not decide what "numeric" means for the document in front of it. The refused alternative is coercion: `:228` converts only after the predicate returns true. Cost: a rule table must ship a predicate before it can declare a numeric field.

---

### blocks/ruleblocks.js

**In the flow:** ninth position — the stage vocabulary of a rule table. No stage of the run calls it: `yjrulestage` (`:10`) is read at `:30` and `:91` only, and its one runnable block, `rule.validate` (`:113`), is a registration rather than a step of the canonical path.

**Surface**

```
YJRULEEFFECTS :1   YJRULEStages :3   yjrulestage :10   yjtruletagalias :17
yjtrulecheck :26   yjtruletable :83  yjrulestagetable :106
```

Also present and unadvertised: `YJPREDICATES` (`:46`, five predicates), `yjtpredicatenames` (`:54`), `yjtpredicate` (`:61`), `yjtrulecheckwhen` (`:68`).

**Workings**

`YJRULEEFFECTS` (`:1`) is four effect names, and `YJRULEStages` (`:3-8`) maps each to a stage: `structure` → `convert`, `classification` → `classify`, `style` → `rule`, `content` → `overrides`. `yjrulestage` (`:10-15`) is that lookup with a refusal (`:12`). `yjtruletagalias` (`:17-24`) collapses tags into four kinds — `pairs` (`:19`), `table` (`:20`), `list` (`:21`), `heading` (`:22`) — and `''` for anything else (`:23`). `yjtrulecheck` (`:26-44`) validates one spec. `yjtruletable` (`:83-104`) validates every rule and returns a frozen table of frozen rows (`:89`, `:103`), each row carrying the derived `stage` (`:91`) and `kind` (`:95`). `yjrulestagetable` (`:106-111`) filters by stage.

**Contract**

Precondition: a rule declares exactly one of `category` and `when` (`:31-32`), a `tag` that aliases to a kind (`:33-35`), and no effect from another class (`:36-41`).

```
[RULE] unknown effect: <effect>                                          :12
[RULE] rule <i> is not an object                                         :28
[RULE] rule <i> declares no effect                                       :29
[RULE] rule <i> declares both category and when                           :31
[RULE] rule <i> declares neither category nor when                        :32
[RULE] rule <i> carries tag:<tag> which resolves to no kind               :34
[RULE] rule <i> is structure but carries a style effect                   :37
[RULE] rule <i> is style but carries a structural transform               :40
[RULE] unknown predicate: <name>                                         :63
[RULE] rule <i> when must be an object                                   :69
[RULE] rule <i> when.<key> is an anonymous predicate                      :74
[RULE] rule <i> when.pred must name a predicate                           :76
```

Postcondition: a row has a fixed field set whatever the spec carried (`:89-101`); absence becomes `null` or `''` (`:92`, `:94`, `:96-100`), never a missing key.

**Arguments**

The effect is the key and the stage is derived from it: `yjtruletable` computes `stage: yjrulestage(src.effect)` (`:91`) and never reads a `stage` field from the spec (`:89-101`). The refused alternative — a rule naming its own stage, so one effect could run in two places — is the branch at `:12`, where an effect outside the four throws instead of passing through. Cost: the four names are a closed set, and a fifth kind of rule needs an edit at `:3-8` before it can be declared at all.

---

### fundamental/domref.js

**In the flow:** outside the run — the render side's handle. `createdomref` (`:17`) is read at `js/actors/renderactor.js:232` and at `js/actors/renderactorhandlerio.js:105`, `:113`, `:124`, each through a `typeof` guard so the file degrades to an identity when absent.

**Surface**

```
getrawelement :10   createdomref :17   removeref :67   isvaliddomref :71
```

Also present and unadvertised: `rawmap` (`:1`), `domrefidcounter` (`:2`), `generatedomrefid` (`:3`), `setrawelement` (`:7`), `removerawelementref` (`:14`).

**Workings**

The element never leaves the file: `rawmap` (`:1`) is a module-level array of `{ref, element}` pairs, written by `setrawelement` (`:7-9`) and read by `getrawelement` (`:10-13`), which returns the first match or `null`. `createdomref` (`:17-65`) builds a three-method façade — `project` (`:25`), `appendchild` (`:35`), `remove` (`:48`) — and every method sends one render message to the actor (`:27-33`, `:37-46`, `:50-58`) with a fresh id from `generatedomrefid` (`:3-6`, called at `:29`, `:39`, `:52`); the element is registered against the ref last (`:63`). `remove` sends the DOM removal (`:55`) and then drops the map entry (`:59`); `removeref` (`:67-69`) drops only the entry. `isvaliddomref` (`:71-73`) is a duck-typed test on `project`.

**Contract**

Precondition: `rawelement` must be an element — but the test is conditional on the host: `:18` checks `instanceof HTMLElement` only when `HTMLElement` is defined (`:19-22`), so a host without a DOM skips it and a ref around a missing element is returned.

```
[createdomref] invalid element                                           :20
```

Postcondition: every method returns `undefined` and acts by message (`:25-60`); nothing reads back from the actor, so a failed `project` is not observable here. `isvaliddomref` checks one method of three (`:72`).

**Arguments**

The element stays behind a façade: the caller receives an object whose three methods send messages (`:25`, `:35`, `:48`), and the DOM node is reachable only through this module's map (`:1`, `:10`). The refused alternative — hand the `HTMLElement` back and let the caller touch it — is refused by the shape of the return value and by the fallback at `:23`, where `GETRENDERACTOR` is replaced by a stub whose `send` does nothing: the ref is built to be usable when no actor exists, which a raw element could not be. Cost: every append is a second registration (`:42`, `:63`), and a ref dropped from the map (`:59`, `:68`) still pins its element until the actor's message is delivered.

---

### frameworkblocks.js

**In the flow:** the registry, written by every registration and read by two consumers — `frameworkblockfn` (`:52`) at `js/factory/blockcompilersblocks.js:185`, `frameworkblockids` (`:62`) at `js/factory/fnblock.js:513-514`. `registerframeworkblock` (`:16`) is called from `txregister` (`js/nodes/txnode.js:8`), from `js/blocks/ruleblocks.js:113`, from `js/blocks/txblocks.js:825`, and five times here (`:118`, `:121`, `:124`, `:127`, `:130`).

**Surface**

```
registerframeworkblock :16   frameworkblock :57   frameworkblockids :62   frameworkblockfn :52
yjnodekind :74   yjtagof :82   yjattrsof :88   yjtextof :96   yjsubnodes :108
```

The five registered blocks here carry `fn: null` — they are signatures, not runnable blocks. The registry stores `fn: (typeof spec.fn === 'function') ? spec.fn : null` (`:48`), and each of the five registrations at `:118-131` passes only `type`, `inputs`, `outputs` and `purity` — no `fn` key:

```
registerframeworkblock('yjnodekind', { type: 'fn', inputs: { n: 'node' }, outputs: { kind: 'string' }, purity: 'pure' });   :118-119
```

So `frameworkblockfn('yjnodekind')` returns `null` (`:53-54`) even though a function of that name is defined at `:74`. The consequence is concrete: `frameworkblockfn('tx.assertnormal')` at `js/factory/blockcompilersblocks.js:185` works because that registration supplies `fn` (`js/blocks/txblocks.js:643`), while the same call for any `yj*` name returns `null` and would throw on invocation.

**Workings**

`registerframeworkblock` (`:16-50`) runs eight checks and stores a record of `id`, `type`, `inputs`, `outputs`, `purity`, `meta` and `fn` (`:41-49`) — `meta` defaulting to `{}` (`:47`), `fn` to `null` (`:48`). `frameworkblockfn` (`:52-55`) returns the stored `fn` or `null`; `frameworkblock` (`:57-60`) the whole record or `null`; `frameworkblockids` (`:62-67`) a copy of the keys. The five `yj*` accessors (`:74-112`) are the plain functions behind the five signatures: `yjnodekind` (`:74-79`) tests `tag` before `text` (`:76` before `:77`) — the reverse of `txnodekind` at `js/nodes/txnode.js:18-19` — and the rest are thin readers over `tag`, `attrs`, `text` and `children` (`:82-112`).

**Contract**

Precondition: an id string, a spec object, `type: 'fn'`, object `inputs` and `outputs`, no `deps`, `purity: 'pure'`, and an id not already registered.

```
[FRAMEWORKBLOCK] id must be a non-empty string                            :18
[FRAMEWORKBLOCK] spec must be an object: <id>                             :21
[FRAMEWORKBLOCK] type must be "fn": <id>                                  :24
[FRAMEWORKBLOCK] inputs must be an object: <id>                           :27
[FRAMEWORKBLOCK] outputs must be an object: <id>                          :30
[FRAMEWORKBLOCK] a primitive declares no deps: <id>                       :33
[FRAMEWORKBLOCK] purity must be "pure": <id>                              :36
[FRAMEWORKBLOCK] duplicate id: <id>                                       :39
```

The first seven are `TypeError`, the last `Error`. Postcondition: the stored record is **not** frozen (`:41-49`), so `inputs` and `outputs` are the caller's objects by reference; and both readers refuse by returning `null` (`:53`, `:58`), so "no such block" and "a block with no `fn`" are indistinguishable at the call site.

**Arguments**

Signature first, behaviour later — or never. The registry accepts a spec with no `fn` and records `null` (`:48`), which lets the five `yj*` blocks publish their types while their code lives beside them as plain functions (`:74-112`). The alternative — a registration that must carry a function — is the branch refused at `:48`, and its cost is visible at `:53`: `frameworkblockfn` can return `null` for a name the type system already counts as declared (`js/factory/fnblock.js:513-514`), so every caller must check, and `js/factory/blockcompilersblocks.js:185` does not.
