# FORMAL — the message namespace and the panel surface

Status: formalization, iteration 2 of the cycle. Model for C1-C13; no code.

---

## 1 DOMAINS

```
Name        ::= uppercase identifier appearing in messagetype('NAME', SPEC)
TypeValue   ::= (Name, Spec)          distinct object per messagetype() call
Handler     ::= (ActorName, Name) → fn
Decl        ::= (File, Line, Name, TypeValue)
RegT        ::= (File, Line, TypeValue)
RegH        ::= (File, Line, ActorName, TypeValue, Handler)
Tree        ::= (Decl*, RegT*, RegH*)
```

A tree **loads** by executing files in manifest order; a load either completes or throws at the first failing call.

## 2 THE TWO GATES

```
REGISTERMESSAGETYPE(T):
  if name(T) ∈ dom(V) ∧ V[name(T)] ≠ T   → throw
  if name(T) ∈ dom(V) ∧ V[name(T)] = T   → ok, idempotent
  else V[name(T)] := T                   → ok

REGISTERACTORMESSAGE(A, T, H):
  V'[A][name(T)] := (T, H)               → always ok, overwrites
```

Two gates, two policies: **identity-strict** and **last-write-wins**. The asymmetry is asymmetric in the unsafe
direction — the unguarded gate is the one that decides what a message *does*.

## 3 INVARIANTS

| # | statement |
|---|---|
| **N1** | for every `Name`, at most one `TypeValue` is registered: `|{T : V[Name] = T}| ≤ 1` |
| **N2** | for every `Name`, declarations across the tree number exactly one: `|{D ∈ Decl : name(D) = Name}| = 1` |
| **N3** | for every `(ActorName, Name)`, exactly one `RegH`: `|{R ∈ RegH : (actor,name)(R)}| = 1` |
| **N4** | a name is not reused across semantic families: the *meaning* of `Name` is a function of the name, not of the caller |
| **N5** | the type used to send equals the type used to dispatch: `send(A, N, m)` projects through `V[A][N].type` |
| **N6** | a declaration is not shadowed inside one file: no file assigns the same type variable twice |
| **N7** | the manifest covers every file that declares or registers, exactly once |

N1-N3 are the *live* laws; N4 is the *design* law whose violation produced the crash; N6 forbids the `MARKBOOT`
pattern independently of N1 (a shadowed declaration is invisible to N1 because only the surviving object is ever
registered).

## 4 THEOREMS

**T-N1 (boot safety).** If N1 ∧ N2 ∧ N6 hold for a tree, no `REGISTERMESSAGETYPE` call throws.
*Argument.* The throw condition is `V[name]` defined and not equal to the argument. By N2 exactly one object per
name exists in the tree; by N1 the registry holds at most that object; by N6 no earlier call registered a different
object under the same name. Hence either the name is absent, or it holds the identical object (idempotent branch). ∎

**T-N2 (hijack).** If N3 fails — two `RegH` for one `(actor, name)` — the load still succeeds and the *last* handler
serves every message of that name, for every sender.
*Argument.* `REGISTERACTORMESSAGE` (mailactor.js:100) writes unconditionally; `RESOLVEHANDLER` (:105) returns the
stored entry. Manifest order determines which write is last. ∎
*Consequence.* N3's violation is strictly worse than N1's: N1 fails loudly at load and costs the file; N3 fails
silently at dispatch and costs every caller of that command.

**T-N3 (projection coupling).** If a type is replaced under a name that existing senders use, those senders are
projected through the new spec (`EXTRACTPAYLOAD` → `ENTRY[TYPE].type.project`), so their fields are dropped or
defaulted, and the handler receives an object it was not written for.
*Argument.* `EXTRACTPAYLOAD` (mailactor.js:115-126) projects through the *registered* type. ∎
*Consequence.* In the `GETLAYOUT` case, `{ID}` would survive and `OFFSETWIDTH` would come back `undefined` — the
layout engine downstream would read "zero width" and every spacing decision would be computed against a zero.

**T-N4 (the crash was protective).** Because `GETLAYOUT` was declared twice with distinct objects, T-N1 fires and the
containers file aborts at `:510`, before its `RegH` at `:998` could execute. A build in which only the handler had
been duplicated would have loaded cleanly and hijacked the query.
*Argument.* Load order within one file is textual; the `RegT` precedes the `RegH`. ∎

## 5 THE PANEL SURFACE

```
Attr        ::= maxWidth | margin | display | flexDirection | flexWrap | gap | height | childWidth | dataPanelLayout
Owner(Attr) ::= PANELAYOUT   for maxWidth, margin, display, height, and initial flexDirection
             |  PANELAPPLY   for flexDirection, flexWrap, gap, childWidth, dataPanelLayout
             |  CONTAINERDISTRIBUTE for childWidth when PANEBUILD.DISTRIBUTE = true
```

**Invariant S1 (disjoint ownership).** No two live writers own the same attribute of the same surface.
**Invariant S2 (one convergence).** `PANELAPPLY` is the only writer invoked inside a convergence.
**Invariant S3 (guarded legacy).** `PANELAYOUT` refuses on a surface carrying `dataPanelLayout` unless `FORCE`.

**T-S1 (S1 requires the guard).** Without S3, `PANELAYOUT` after a convergence rewrites `flexDirection`, so S1 is
violated by construction — the two writers overlap on exactly one attribute, and only the refusal separates them. ∎

## 6 ASSUMPTION A1 (build order)

Panels are built before any legacy layout command touches their surface. This is not enforced by any command; it is
a property of pipeline text and of the block order in which `PANELBUILD` precedes any `getlayout`/`panelayout` stage.
**If A1 fails**, S3's attribute check passes (the attribute does not yet exist), `PANELAYOUT` writes the direction,
and the later `PANELAPPLY` silently overwrites it — a layout that looks applied and is not. The guard cannot see
the future; only ordering can.

## 7 THE MODEL'S LIMIT

The model treats load as atomic per file. It says nothing about the case where a throw is caught and load continues —
no `try` exists in this framework's manifest runner, so a throw ends the boot. If one is ever added, T-N1's "boot
safety" becomes "file safety" and the argument no longer holds.
