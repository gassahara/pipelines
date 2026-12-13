# Reflective objects — the contract every producing block returns

A block that owns a surface returns an **object**, not a snapshot and not a bundle of ids. The object is a
reflective surface over a live surface: it answers questions, and it carries the verbs that ask render actor to
change what it reflects. DOM nodes are never edited by the pipeline.

## 1 Why objects, not handles

A snapshot — `{ id, shape, maxwidth }` — records a decision already taken and cannot be asked anything. An object
can be asked: which layouts are available, what is inside, what changed, why this layout won. Splitting the data
from a separate "handle" was tried and rejected: the pipeline then holds two things that must stay in step. There
is one thing, it has methods, and the methods are thin.

## 2 The member contract — same shape, not the same membership

Every producing block exposes the same **shape**: the member names below, with the same meanings, the same phase
ladder, the same absence rule. It does not expose the same **membership**: a verb that does not apply to a kind is
absent, so `typeof x.insert === 'function'` is a truthful test.

| member | panel | pane | modalpanel | animation |
|---|---|---|---|---|
| `id`, `kind`, `parts` | ✓ | ✓ | ✓ | ✓ |
| `layout`, `options`, `content`, `context`, `settle`, `latch` | ✓ | ✓ | ✓ | `settle` only |
| `phase`, `revision`, `lastresult` | ✓ | ✓ | ✓ | ✓ |
| `describe()` | ✓ | ✓ | ✓ | ✓ |
| `insert` | ✓ | ✓ (single slot) | ✓ | — |
| `remove`, `removeByTag` | ✓ | ✓ | ✓ | ✓ |
| `relayout`, `reflect`, `settleNow` | ✓ | ✓ | ✓ | `relayout` (retarget) |
| `setOptions`, `getOptions`, `setLayout` | ✓ | ✓ | ✓ | — |
| `open`, `close` | — | — | ✓ | — |

## 3 Verbs are one message

Each verb resolves the declared properties, sends **exactly one** message to render actor, and writes the reply's
fields onto the object. Nothing else happens in the verb body: no measurement, no arithmetic, no DOM. Block
compilers contain no `document.` at all — they construct the object and send the build message; the handler
measures and decides.

## 4 `describe()`

`describe()` composes the reflective fields into one plain record: ids, layout, options, content, context, settle,
`latch`, `lastresult`, `objectrevision` and `layout.heuristicrevision`. It contains no function and no DOM node, so it
can be logged, passed to a `fn`, or written by a `writer` without a single lookup.

`latch` is the record of first-sight verdicts for the current convergence: one entry per candidate, `{FEASIBLE, REASON}`,
cleared when a generation restarts. It is what makes a `GUARDHELD` restart answerable — the reason alone says a guard
held, the latch says which candidate and why it was believed feasible when it stopped being so.

## 5 `lastresult`

Every verb writes it synchronously before sending and replaces it on reply:

```js
{ action: 'INSERT', at: 1730000000000, pending: true, ok: null, phase: 'settling', revision: 3 }
```

so a pipeline can branch on `board.lastresult.pending` between awaits without awaiting.

## 6 Phases

`idle → building → settling → live → stopped → gone`. `live → settling` happens when a change re-opens a
convergence. Every verb on a `gone` object resolves `{ phase: 'gone', sent: false }` and sends nothing.

## 7 What a snapshot loses

`SANITIZEFORSTATE` keeps a snapshot serialisable, which means it stringifies functions: a snapshotted object loses
its verbs by design. The live object is authoritative; a pipeline restored from a snapshot re-asks its block. This
is a documented consequence, not a defect, and it is exactly why verbs live on the object rather than in a
serialisable side table.

## 8 Authoring a new producing block

1. Decide what it owns: a host, a panel, panes, a status line, a graphic.
2. Give it `objectname` as a required property bound in its `outputs`, refusing duplicates.
3. Build its surface through the container protocol (`PANELBUILD`/`PANEBUILD`), never with its own builder.
4. Register the surface so the removal guard can see it.
5. Return the object; put the verbs on it; keep every verb to one message.
6. Document it here, in the table of §2, before you document it anywhere else.

## 9 Examples

**E3 — moving an animation into a panel.** `board.insert(loadergate.animation)`: the node is moved, not cloned, so
ids, subtree and the frame clock survive; the reply's `CHANGED` names the id and the animation's record is
untouched.

**E9 — printing an object.** `writer { html: board.describe() }` — the record is data, so it prints; no selector,
no walk of the document.

**E20 — absence is honest.** On a `paneanimation`, `typeof anim.insert === 'undefined'`; a pipeline that branches
on the capability gets the truth rather than a no-op that silently does nothing.

**E21 — before and after a snapshot.** `board.describe()` before a state snapshot and after a restore are
different: the restored copy has the fields but not the verbs, because sanitisation stringified them. The fix is
`env.board = <re-ask the block>`, not a workaround.

## 10 The one rule that keeps this honest

If a verb needs a measurement to answer, the measurement is a message, not a computation. If a decision needs
arithmetic, the arithmetic lives in the handler where the measurement lives. If a block compiler starts to compute
anything about the surface, it has found a missing reply field — not a reason to read the DOM.

## 11 What a panel object carries

Two fields in this contract are easy to overlook and hard to reconstruct from a log:

- `settle.available` — how many candidates passed the hard filter. `3` means the width cleared `2·minw + gap`; `0`
  means nothing fitted and `stack` was applied; `null` means nothing measurable was on the surface, so the number
  would have been a lie either way.
- `layout.heuristicrevision` — `h3`. Quote it with any layout complaint: the score tables, the position weights and
  the tie-break (`score ↓, columns ↑, order ↑`) all moved between revisions, so a number without a revision is not a
  fact about anything.

`reflect()` is a `MEASURE`. It sends `PANELMEASURE`, never `GETLAYOUT`: that command returns element metrics and
belongs to blocks that are not panels. A refreshed `reflect()` updates `layout.available` and leaves `settle` alone —
the settle is the record of a convergence, and a read is not a convergence.

## 12 Requests and replies

The mailbox treats the two directions differently, and the difference is deliberate:

| direction | validated | projected | who writes it |
|---|---|---|---|
| request | yes — an unknown key throws, a reply-only key throws | yes, to the declared fields | the caller |
| reply | no | no | the handler |

So a request is a narrow, checked instruction and a reply is a report. Because replies are not checked, every field a
handler may emit is declared in the type as **reply-only**, which makes the report's vocabulary visible in one place and
keeps the strict side strict about the right names:

```js
var PANELEDITTYPE = messagetype('PANELEDIT', {
  ID: stringtype(), KIND: optionaltype(stringtype()), ACTION: stringtype(),
  NAME: optionaltype(stringtype()), FORCE: optionaltype(booleantype()),
  PINNED: replyonlytype(booleantype()), FALLBACK: replyonlytype(booleantype()),
  APPLIEDFEASIBLE: replyonlytype(booleantype()), REASON: replyonlytype(stringtype())
});
```

`structure()` reports the three sides of a type — `required`, `optional`, `replyonly` — so a page can print the contract
without reading the source. Sending a reply-only name is refused before the handler runs:

```
[MAILACTOR] Message validation failed for RENDERACTOR: reply-only fields: PINNED
[MAILACTOR] Message validation failed for RENDERACTOR: undeclared fields: BOGUS
```

**E22 — request and reply are different objects.** `board.setLayout('split')` sends `{ ID, KIND, ACTION: 'LAYOUT', NAME:
'split' }` and gets back a record carrying `APPLIED`, `PINNED`, `LAYOUT` and `OPTIONS`. Sending that same record back as
a request throws on `PINNED`.
**E23 — `structure()` is the contract.** `GETTYPESTRUCTURE('PANELEDIT')` returns
`{ name: 'PANELEDIT', required: ['ID', 'ACTION'], optional: [...], replyonly: ['PINNED','FALLBACK','APPLIEDFEASIBLE','REASON'] }`.

## 13 Where to look next

`PANEL-BLOCKS.md` §20 owns the layout contract and its examples; this page owns the object and its two directions.
Neither page may name a field the other refuses.
