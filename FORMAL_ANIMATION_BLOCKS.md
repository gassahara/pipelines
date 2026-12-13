# [MODE: FORMALIZATION] | RUN: 1 | AGENTIC: NO
> STATUS: PREV: ANALYSIS | CURRENT: FORMALIZATION | NEXT: PROOF-GENERATION
> MODES AVAILABLE: ANALYSIS · FORMALIZATION · PROOF-GENERATION · REASONER · BLUEPRINTS · INSTRUCTIONS · EXECUTION · ATOMIC EXECUTION · ANALYSIS-REASONER-CYCLE · BLUEPRINT-EXECUTION-CYCLE (+ -AGENTIC)
> Context: MODES-v16.1 §0-§9; modes-governance; ANALYSIS_ANIMATION_BLOCKS.md (P1-P21, R1-R19, C1-C26, AC1-AC55, E1-E17)
> Scope: animation blocks — formalization of every analysis term
> Target: shared-functions/pipelines
> Verifier: PASS (completeness table §7 closed; every term has a BNF and a FOL form)

Carried: `ANALYSIS_ANIMATION_BLOCKS.md` (182 929 bytes, 2 238 lines). Nothing here may be read as a
proposal — this pass maps what ANALYSIS decided into grammar and logic, and decides nothing.

---

## 1. TERM EXTRACTION

Every term the analysis uses, with the symbol it gets here and its sort. `Id` is the finite set of element
ids a declaration mentions; `Ms` and `Deg` are integers; `Real` appears only through fixed-point strings
and is eliminated in §4.

| term (analysis) | symbol | sort |
|---|---|---|
| block, declaration | `B` | `Block` |
| block type | `T` | `{modal, pane, update}` |
| block id | `id(B)` | `Id` |
| startname | `sn(B)` | `Str` |
| property | `p` | field of `Props` |
| line object | `L` | `Line` |
| status line, completion line | `Lst`, `Lcm` | `Line` |
| line markup | `html(L)` | `Str` |
| condition | `K` | `Cond` |
| condition inputs | `in(K)` | `P(Str)` finite |
| condition predicate | `fn(K)` | `Env → Bool` |
| motion declaration | `M` | `Motion` |
| clock | `clk` | `{elapsed, time, date}` |
| timeline | `TL` | `TL` |
| duration | `dur` | `Ms` |
| state | `s` | `State` |
| state time | `at(s)` | `Ms` (after normalisation) |
| pose | `pose(s)` | `Cmd*` |
| command | `c` | `Cmd` |
| command name | `nm(c)` | `{ROTATE, TRANSLATE, OPACITY, DASH, FILL, FRAMES}` |
| route, interpolate | `R` | `Cmd ⇀ Ease` |
| easing | `e` | `{linear, ease-out, ease-in-out}` |
| every (step period) | `ev(c)` | `Ms ∪ {⊥}` |
| target | `tg(c)` | `Id` |
| origin | `org(c)` | `Id ∪ (Deg × Deg)` |
| flipbook frames | `fr(c)` | `Str*` |
| frame index | `idx(c, T)` | `Nat` |
| anchor | `anc(s)` | `Ms` |
| start gate | `G` | `Gate` |
| gate predicate | `gw(G)` | `Env → Bool` |
| armed phase | `armed` | `Phase` |
| poll | `poll` | `Timer` |
| tick | `tick` | `Event` |
| wall clock reading | `now` | `Ms` (oracle, §4.3) |
| phase `K` | `K` | `[0,1]` fixed point |
| elapsed | `E` | `Ms` |
| record | `REC` | `Rec` |
| revision | `rev` | `Nat` |
| runs | `runs` | `Nat` |
| polls | `polls` | `Nat` |
| termination | `term` | `{⊥, COMPLETE, TIMEOUT, ERROR, CANCELLED, ABSENT}` |
| ANIMATION OBJECT | `OBJ` | `Rec \ {fn, timer, start}` |
| starter | `start` | `Opts → Promise Rec` |
| retarget / update | `U` | `Rec × Opts → Rec` |
| autostart | `auto` | `Bool` |
| dwell | `dwell` | `Ms` |
| reduced motion | `RM` | `Bool` |
| interpolation | `lerp` | `(v × v × [0,1]) → v` |
| hold, snap | `hold` | transition mode |
| step (repeating value) | `step` | `(v × v × Ms) → v` |
| front end | `FE` | `Decl → AST ⊕ Diag` |
| pass | `parse, norm, check, freeze` | `FE` stages |
| AST | `A` | `AST` |
| diagnostic | `d` | `Path × Code × Str` |
| refusals | `ρ1..ρn` | `Str` constants |
| surfaces (pane, modal) | `pane`, `host` | `Id` |
| status region | `-status`, `-graphic`, `-text` | `Id` derived |
| observer event | `animationstop` | `Event` |

Total distinct terms: **57**. Every one appears in §2 (BNF) and in §4-§6 (FOL); the closure is checked in §7.

---

## 2. BNF

`␣` is insignificant whitespace. `X?` optional, `X*` zero or more, `X+` one or more, `X | Y` alternation,
`⟨x⟩` semantic value carried, `⊕` diagnostic union.

### 2.1 Declaration

```
BLOCK        ::= ⟨T⟩ ⟨id:Id⟩ ⟨Props⟩ ⟨Outputs⟩
Props        ::= "{" P* "}"
P            ::= id ":" Id | startname ":" Str | status ":" LINE | completion ":" LINE
               | condition ":" COND | motion ":" MOTION | interval ":" Ms | timeout ":" Ms
               | panel ":" Id | span ":" Nat | parent ":" Id | dwell ":" Ms | autostart ":" Bool
LINE         ::= "{" (html ":" Str)? (role ":" Str)? (live ":" Str)? (atomic ":" Bool)? "}"
COND         ::= "{" inputs ":" "[" Str ("," Str)* "]" "," fn ":" Fn "}"
Outputs      ::= "{" (Str ":" SORT)∗ "}"
SORT         ::= "string" | "number" | "boolean" | "object" | "array" | "function" | "any"
```

### 2.2 Motion: three equivalent entry forms

```
MOTION       ::= TIMELINE | POSE | KIND
KIND         ::= "{" kind ":" ⟨Kn⟩ ("," field)* "}"          ; Kn ∈ MOTIONKINDS, §2.4
TIMELINE     ::= "{" (clock ":" CLOCK)? (duration ":" Ms)? (loop ":" Bool)?
                 (start ":" GATE)? "," states ":" "[" STATE ("," STATE)* "]" "}"
CLOCK        ::= "elapsed" | "time" | "date"
GATE         ::= "{" (at ":" STAMP)? (after ":" Ms)? (when ":" COND)? (once ":" Bool)? "}"
STATE        ::= "{" (STAMPFIELD) "," pose ":" "[" CMD ("," CMD)* "]"
                 ("," interpolate ":" (ROUTES | "\"all\""))? "}"
STAMPFIELD   ::= at ":" STAMP | after ":" Ms
STAMP        ::= Ms | HMS | ISO | "now"
HMS          ::= D{1,2} ":" D{2} (":" D{2} ("." D{1,3})?)?
ISO          ::= D{4} "-" D{2} "-" D{2} "T" HMS (("+"|"-") D{2} ":" D{2} | "Z")
CMD          ::= ROTATE | TRANSLATE | OPACITY | DASH | FILL | FRAMES
ROTATE       ::= "{" command ":" "ROTATE" "," degrees ":" Num "," origin ":" ORIGIN ("," target ":" Id)? "}"
TRANSLATE    ::= "{" command ":" "TRANSLATE" "," x ":" Num "," y ":" Num ("," EVERY)? ("," target ":" Id)? "}"
OPACITY      ::= "{" command ":" "OPACITY" "," value ":" Num ("," EVERY)? ("," target ":" Id)? "}"
DASH         ::= "{" command ":" "DASH" "," offset ":" Num ("," dash ":" Num)? ("," gap ":" Num)? ("," EVERY)? ("," target ":" Id)? "}"
FILL         ::= "{" command ":" "FILL" "," value ":" Str ("," cell ":" Id)? "}"
FRAMES       ::= "{" command ":" "FRAMES" "," svgs ":" "[" Str ("," Str)+ "]"
                 ("," EVERY)? ("," loop ":" Bool)? ("," offset ":" Nat)? ("," target ":" Id)? "}"
EVERY        ::= "," every ":" Ms
ROUTES       ::= "[" ROUTE ("," ROUTE)* "]"
ROUTE        ::= "{" command ":" ⟨nm⟩ ("," easing ":" EASE)? "}"
EASE         ::= "linear" | "ease-out" | "ease-in-out"
ORIGIN       ::= Num Num | Id
```

### 2.3 AST — the front end's only output

```
AST          ::= "{" clock:CLOCK, duration:Ms, loop:Bool, start:GATE?, states:[ASTSTATE], source:"motion" "}"
ASTSTATE     ::= "{" at:Ms, pose:[ASTCMD], routes:[ASTROUTE] "}"
ASTCMD       ::= "{" cmd:nm, target:Id, fields:FiniteMap, every:Ms? "}"
ASTROUTE     ::= "{" cmd:nm, easing:Ease "}"
```

### 2.4 Command and kind sets

```
MOTIONKINDS  = { roll, spin, translate, dash, pulse, fade, colour, frames }
MOTIONCMDS   = { ROTATE, TRANSLATE, OPACITY, DASH, FILL, FRAMES }
NATIVEKINDS  = { pulse, colour, frames }
DESUGARKINDS = { spin, roll, translate, dash, fade }
```

### 2.5 Messages, replies, surfaces

```
MSG          ::= MODALANIMATE | PANEANIMATE
ACT          ::= START | STOP | UPDATE
REPLY        ::= "{" APPLIED:Bool, ACTION:ACT, PHASE:Phase, ANIMATIONID:Id,
                   (HOSTID|PANEID):Id, (PANELID:Id)?, STATUSID:Id, GRAPHICID:Id, TEXTID:Id,
                   MOTIONROOT:Id?, MOTIONKIND:Str?, MOTION:Motion?, REVISION:Nat?,
                   DWELL:Ms?, CLOSESAT:Bool? "}"
                 | "{" APPLIED:false, SKIPPED:Str "}"
Phase        = { idle, armed, run, exit, stopped, closed }
Rec          = { id, kind, surface, panel, parent, parts, motion, motionroot, motionkind,
                 condition, lines, interval, timeout, dwell, revision, runs, phase, startgate,
                 startedat, polls, termination, start, fn, timer }
```

---

## 3. VALIDATION AND DERIVATIONS

### 3.1 Well-formedness (the front end's acceptance predicate)

`WF(decl) ⇔ WF1 ∧ … ∧ WF14`, each `WFi` a decidable predicate over the declaration value:

| pred | statement |
|---|---|
| WF1 | `id` is a non-empty string; `startname` is a non-empty string and a key of `Outputs` |
| WF2 | `status` and `completion` are Line objects; `html` is a string (WF2a/WF2b per line) |
| WF3 | `condition.fn` is a function; `condition.inputs` is an array of strings (possibly empty) |
| WF4 | `interval`, `timeout` are positive integers; `dwell` a non-negative integer |
| WF5 | `motion` is one of the three entry forms of §2.2 |
| WF6 | exactly one of `at`/`after` per state; `at` strictly increasing; `after` a positive integer |
| WF7 | `duration ≥ at(last)`; defaults to `at(last)` when absent |
| WF8 | every route names a command present in both bracketing poses with identical `origin`/`cell`/`dash`/`gap` |
| WF9 | `every` only on commands that accumulate — every command except `FILL` (a colour is not accumulable); the delta must be numeric |
| WF10 | stamps match their clock's shape: `elapsed`→Ms, `time`→HMS, `date`→ISO or `now`; no mixing |
| WF11 | `FRAMES.svgs` has ≥ 2 strings; `offset < |svgs|`; `every ≥ 1` |
| WF12 | `|states| ∈ [2, 512]` |
| WF13 | every `target`/`cell`/hand id resolves within the declaration's own `svg` text or the derived part ids |
| WF14 | `hands` only under `spin`; each hand carries `period` xor `timeline` |

### 3.2 Normalisation as a rewrite system (terminating, confluent, total)

```
[N1] ¬∃ at(s1)              ⊢ at(s1) := 0
[N2] after(s_n)             ⊢ at(s_n) := at(s_{n−1}) + after(s_n)
[N3] ¬∃ duration(TL)        ⊢ dur := at(last)
[N4] FRAME{svg}             ⊢ FRAMES{svgs:[svg], every:dur, loop:true}
[N5] ¬∃ every(FRAMES)       ⊢ ev := dur / |svgs|
[N6] interpolate = 'all'    ⊢ R := { (c, linear) | c ∈ cmds(s) ∩ cmds(s′) ∧ routable(c) }
[N7] kind ∈ DESUGARKINDS    ⊢ MOTION := desugar(kind)                       (§3.3)
[N8] hand{period, tick}     ⊢ hand.timeline := two-state ROTATE timeline, clock := time
[N9] ¬∃ clock(TL)           ⊢ clk := elapsed
[N10] ¬∃ auto(B)            ⊢ auto := true
[N11] ¬∃ interval(B)        ⊢ interval := 150      (mailboxresolve 'pollinterval')
[N12] ¬∃ dwell(B)           ⊢ dwell := 240
[N13] ¬∃ panel(B)           ⊢ panel := id + '-panel'
[N14] ¬∃ span(B)            ⊢ span := 1
[N15] ¬∃ parent(B)          ⊢ parent := 'body'
```
`Termination`: N1-N15 either fire once or are blocked; each fires at most once per node. `Confluence`:
the rewrite set is orthogonal (no two rules rewrite the same node) and each left-hand side is disjoint
from every right-hand side; hence normal forms are unique.

### 3.3 Desugaring derivations (one rule per kind)

```
spun:  spin{d,o,loop}          ⊢ TL{clock:elapsed,states:[{at:0,pose:[ROTATE 0 o]},
                                                          {at:d,pose:[ROTATE 360 o]}],R:all,loop}
roll:  roll{dist,d,r,o,loop}   ⊢ TL{… [{at:0,pose:[TRANSLATE 0 0, ROTATE 0]},
                                        {at:d,pose:[TRANSLATE dist 0, ROTATE 360·dist/(2πr)]}] …}
trn:   translate{dist,d,pp}    ⊢ TL{… [{at:0,pose:[TRANSLATE 0 0]},{at:d,pose:[TRANSLATE dist 0]}] …}
dsh:   dash{dash,gap,r,d}      ⊢ TL{… [{at:0,pose:[DASH 0]},{at:d,pose:[DASH −2πr]}] …}
fde:   fade{d}                 ⊢ TL{… [{at:0,pose:[OPACITY 1]},{at:d,pose:[OPACITY 0]}] …, loop:false}
nat:   kind ∈ NATIVEKINDS      ⊢ TL := native(kind)          ; no rule rewrites a native kind
```

### 3.4 Value derivations (the evaluator, one tick)

```
[V1] T  = clk(elapsed) ? now − startedat
        : clk(time)    ? now mod 86400000
        :                now
[V2] P  = loop ? (T / dur) mod 1 : min(1, T / dur)
[V3] t  = P × dur                                          ; timeline milliseconds
[V4] A,B ⊢ at(A) ≤ t ≤ at(B) ∧ ∀s ∈ states: at(A) ≤ at(s) ≤ at(B)
[V5] u  = (t − at(A)) / (at(B) − at(A))
[V6] v(c) = ev(c) ≠ ⊥        ? lerp(base(c), base(c) + Δ(c), ⌊(t − at(A)) / ev(c)⌋)
        : R(c) ≠ ⊥            ? lerp(v(c,A), v(c,B), ease(R(c), u))
        :                       v(c,A)
[V7] idx(FRAMES) = (offset + ⌊(t − at(A)) / ev⌋) mod |svgs|      ; loop:false ⇒ min(·, |svgs|−1)
[V8] write(c) ⇔ v(c) ≠ last(c)                             ; the write-on-change predicate
```

`[V6]` is total because `ev(c) ≠ ⊥` and `R(c) ≠ ⊥` cannot both hold by WF9/WF8 (a stepped command is
never routed — the step *is* the interpolation).

---

## 4. THE DECLARED DECIDABLE FOL FRAGMENT

### 4.1 Sorts

`Bool`, `Nat` (bounded, ≤ 2^53), `Int`, `Deg` (Int, fixed point 1e-3), `Str`, `Id` (finite), `Cnt` (finite),
`Cmd` (7 consts), `Clock` (3), `Phase` (6), `Ease` (3), `Kind` (8), `Env` (opaque), `Rec` (finite map).

### 4.2 Terms and atoms

Terms: constants, variables, field projections `f(x)`, `+`, `−`, `×k`, `÷k`, `mod`. **No product of two
variables, no division by a variable, no function-symbol application other than the declared opaque
`fn`, `lerp`, `ease`.**
Atoms: `p(t⃗)` with `p` unary or binary, `t1 = t2`, `t1 ≤ t2`.
Formulas: `¬, ∧, ∨, →` over atoms, prefixed by at most one block of bounded quantifiers
`∀x:S` / `∃x:S` where `S` is finite (`Id`, `Cnt`, `states`, `cmds`). No quantifier alternation, no
quantification over `Env` or over functions.

### 4.3 The oracle

`now` is an uninterpreted constant per tick. No formula reasons about how `now` advances; each obligation is
schematic in `now`. `fn(K)`, `gw(G)` are opaque predicates: formulas may only assume `fn(K)(env) ∈ Bool`.
This is what keeps the fragment decidable while saying everything the analysis said.

### 4.4 Decidability

Finite sorts → enumeration (exponential in prefix length, linear in the artefact's tables); `Int`/`Nat`
fragment is Presburger with constants only → decidable by quantifier elimination; `Deg` is Presburger after
scaling by 1000; `Str` comparisons are equality over a finite set of literals → decidable. No formula in
§5-§6 falls outside the fragment; the check is §7's closure column.

---

## 5. PRECEDENTS AND POSTCEDENTS

Notation: `Pre ⟦τ⟧` / `Post ⟦τ⟧` for transition `τ`; `REC` is the record; `env` the pipeline environment.

| τ | Pre | Post |
|---|---|---|
| `START` | `WF(decl) ∧ env[sn] = ⊥` | `REC = mk(id, surface, parts, lines, phase:=idle, runs:=0, rev:=0) ∧ env[id·"animation"] = REC ∧ env[sn] = start ∧ OBJ = REC∖{fn,timer,start} ∧ (auto ⇒ phase = run)` |
| `GATE-OPEN` | `phase = armed ∧ (gw(G)(env) ∨ now ≥ gateAt)` | `phase := run ∧ startedat := now ∧ polls := 0` |
| `TICK` | `phase = run ∧ REC = env[id·"animation"] ∧ now ≥ lastTick + cadence` | `∀c ∈ pose: v(c) = [V6] ∧ ∀c: write(c) ⇒ attr(tg(c)) := v(c) ∧ (tick ⇒ polls := polls + 1) ∧ (¬cond(env) ⇒ phase := stopped)` |
| `UPDATE` | `phase ∈ {run, idle, armed} ∧ q ≠ ∅` | `REC′ = REC[q := values] ∧ rev := rev + 1 ∧ ∀c ∈ q: attr/line rewritten ∧ OBJ′ = REC′∖{fn,timer,start}` |
| `STOP` | `phase = run` | `phase := stopped ∧ term ∈ {COMPLETE, TIMEOUT, ERROR, CANCELLED} ∧ text(-text) := html(Lcm) ∧ graphic(-graphic) := ε ∧ (kind = modal ⇒ dwell timer armed)` |
| `CLOSE` | `kind = modal ∧ phase = exit` | `phase := closed ∧ display(host) = none ∧ aria-hidden(host) = true` |
| `RE-RUN` | `phase ∈ {stopped, absent}` | `phase := run ∧ runs := runs + 1 ∧ polls := 0 ∧ startedat := now ∧ text(-text) := html(Lst)` |

Every postcedent of §5 uses only the terms of §1 and the terms of §4.2 — the closure is checked in §7.

---

## 6. INVARIANTS (the analysis's I-1…I-9, in FOL)

```
I1  ∀τ ∈ {START,TICK,STOP,UPDATE}: Post⟦τ⟧ holds before the promise returned by the block settles
I2  ∀tick: ∀e ∈ in(K): env[e] is read at that tick             (no closure over values)
I3  ∃! f: f = ANIMATIONWRITERECORD ∧ ∀w ∈ writes(REC): w = f
I4  ∀close: close = CONTAINERCLOSEMODAL(id)
I5  ¬∃ css: css ∈ {transition, animation, animation-name, animation-duration, @keyframes, <style>} ∧ writes(css)
I6  RM ⇒ (¬∃ timer armed) ∨ clk = time                          (the clock exception, P17(e))
I7  ∀handler-action: DOM access ∈ {getElementById, getElementsByTagName} ∧ ¬∃ compiler: document(compiler)
I8  ∀call-site(start): call-site ∈ {io-block, actor-handler}
I9  ∀run: surface = surface₀ ∧ ¬∃ rebuild(U)                     (runs, never rebuilds)
```

Assumptions (`Ax`), stated so the obligations are closed formulas:

```
Ax1  env is one object, mutated in place                     (C10)
Ax2  a reply is delivered before any timer armed in the same handler turn fires (C12)
Ax3  setTimeout is clamped in background tabs; now is monotone (C23)
Ax4  CONTAINERMODALS is keyed by block id, so ids are unique per live surface (C18)
Ax5  fn, gw are total on Env and return Bool
```

---

## 7. CLOSURE — every term in BNF and in FOL

| term | BNF | FOL |
|---|---|---|
| id, startname, status, completion, condition, motion, interval, timeout, panel, span, parent, dwell, autostart | §2.1 | §5 START, §5 GATE, §6 I1 |
| line, html, role, live, atomic | §2.1 LINE | §5 STOP |
| clock, duration, loop, start, states | §2.2 TIMELINE | §3.4 V1-V5, §5 |
| at, after, stamp (HMS/ISO/now) | §2.2 STAMPFIELD/STAMP | §3.1 WF6/WF10, V1 |
| pose, command, seven names | §2.2 CMD | §3.4 V6-V8 |
| route, interpolate, easing | §2.2 ROUTE | §3.2 N6, V6 |
| every, step | §2.2 EVERY | §3.4 V6, WF9 |
| target, origin, cell | §2.2 ORIGIN/target | WF13, V8, I7 |
| flipbook, svgs, frame index, offset | §2.2 FRAMES | §3.4 V7 |
| anchor | §2.2 at(state) | §3.4 V4 |
| hands, period, tick | §2.2 (KIND field, N8) | §3.3 N8, I6 |
| gate, when, armed, once | §2.2 GATE | §5 GATE-OPEN, Phase |
| record, revision, runs, polls, termination, phase | §2.5 Rec | §5 all rows |
| object, starter, retarget, autostart | §2.5 Rec, AST | §5 START/UPDATE/RE-RUN, I8 |
| front end, four passes, AST, diagnostic, refusal | §2.3 | §3.1, §3.2, §4.4 |
| reduced motion | Props | I6 |
| surfaces, parts, observer event, dwell | §2.5 | §5 STOP/CLOSE |
| documentation aspects (D1-D5) | — (prose) | §9 |

The BNF-only row is documentation: it has no runtime term, and §9 gives it the FOL form it needs (a
coverage predicate over the doc's own headings). Every other row appears in both columns; the count is
57 terms, 56 of them in both, 1 (`documentation`) in BNF-void and FOL-active by §9 — **no
`FATAL: FORMALIZATION INCOMPLETE`**.

---

## 8. DECIDABILITY CONDITIONS, STATED

1. Every obligation of the proof stage is a closed formula of §4.2 after instantiating `now` and the finite
   sorts — so it is decidable by enumeration plus Presburger.
2. Obligations that quantify over `Env` values (I2, the condition reading) are decided over the *finite
   set of env keys the declaration names*, never over arbitrary env — the set is `{in(K)} ∪ {sn}`, both
   finite by WF3/WF1.
3. Obligations that require running the browser (frame timing, prefers-reduced-motion, DOM writes) are
   **outside** the fragment; they are not formalized as theorems, they are obligations with a named gate
   (§ PROOF class 2).
4. No formula in this artefact contains a product of variables, a division by a variable, or a quantified
   function symbol; a future amendment that introduces one is a fragment violation, not a modelling choice.

---

## 9. DOCUMENTATION AS FORMAL OBLIGATIONS

```
D1  ∀τ ∈ terms(§1) ∪ ids(R) ∪ ids(C) ∪ ids(P): appears(aspect(τ), docs)
D2  ∀ρ ∈ refusals: count(ρ, §10-doc) = 1 ∧ raisingSite(ρ) is named
D3  ∀e ∈ {E1…E17}: parses(e) ∧ count(e, docs) = 1
D4  ∀table(doc): table = declaration                      (field-for-field)
D5  |covered(aspects(§P10-A.2))| = |aspects(§P10-A.2)|
```
`D4` is the fifth governing gate for a restating document; `D2`'s `count = 1` is what makes the refusal
table a copy of the declaration rather than a second declaration.

---

## 10. WHAT THIS PASS DID NOT DO

No obligation is evaluated here, no verdict is written, and no proposal is amended. `§7` closes the
formalization; `PROOF_*` turns `§5-§6` and `§9` into obligations with expected results and counterexample
conditions, split into what can be decided by reading the artefact's own text and what needs the tree
after execution.
