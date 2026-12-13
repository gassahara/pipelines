# REASONER — audit and corrections, the cleanup closed

Status: reasoning, iteration 4. Audits C1-C13, `FORMAL_NAMESPACE.md`, `PROOF_NAMESPACE.md`. Nine findings, six
corrections applied to the specification, three recorded as open with named owners.

---

## 1 WHAT THE READING CHANGED

**R-1 — C3's signature is wrong.** The body at `:743-761` reads `ARGS.ID` **and** `ARGS.RESERVE` (`:749`), and the
driver sends `RESERVE: true` on every measurement. `PANELMEASUREOF(PANELID)` therefore silently loses the reservation
flag, which is the flag that reserves the scrollbar gutter — the mechanism the whole two-round convergence rests on.
**Corrected to** `PANELMEASUREOF(ID, RESERVE)`.

**R-2 — the extracted body hardcodes the wrong action.** `:752` writes `ACTION: 'GETLAYOUT'` into the reply. Left as
is, `PANELMEASURE` would answer with an action name it does not own, and a reader tracing the object's verbs would
see a command that was deleted. **Corrected:** the body takes `ACTION` as a third argument, or writes `'MEASURE'`.

**R-3 — the proof asserted before it verified.** P3 says "verified by reading the function". That was written from
memory of having *written* the function two turns earlier; the read happened afterwards, and it is what produced R-1
and R-2. The status of P3 stands, but the order was wrong — a status declared before the evidence is a claim, not a
proof. Recorded because the same order error is how O8 was lost.

**R-4 — C9 named a change without writing it.** The guard is the load-bearing part of S1-S3, so it is spelled out
here, as the edit the execution cycle must apply to `RENDERHANDLER_PANELAYOUT` (`renderactorhandlerlayout.js:183`),
after the `requireelement` check and before any style write:

```js
if (EL.getAttribute('data-panel-layout') !== null && ARGS.FORCE !== true) {
  return { RESPONSE: { APPLIED: false, SKIPPED: 'panel-managed:' + ARGS.ID } };
}
```

**R-5 — N3 was never checked.** The census I ran covered `messagetype(` only. `REGISTERACTORMESSAGE` duplicates are
the *silent* class and remain unenumerated. **Open, owner: the execution cycle**, method: one read of every
`REGISTERACTORMESSAGE(` line (same 18 files), name-keyed by `(actor, message)`. Until then, T-N2 describes a hazard
that is unmeasured in this tree.

**R-6 — the remaining caller set is closed.** `RENDERHANDLER_GETLAYOUT` in containers has exactly two callers: the
`PANELMEASURE` handler (`:731`) and the `PANELEDIT` dispatch (`:792`). Both are rewritten by C4, so no call site is
left to be silently rebound to the queries handler once the local definition disappears. This mattered: a flat-global
namespace would have rebound it without a word.

**R-7 — `PANELFALLBACK` is consistent with the ownership law.** It writes `flexDirection`, `flexWrap`,
`data-panel-layout`, and clears child widths — all `PANELAPPLY` attributes. The fallback is a second *apply site* in
the same file, not a third writer: it must therefore also set `CONTAINERPANELS` (it does, `:778-779`) so S2's "one
writer" continues to mean "one writer per convergence" rather than "one function".

**R-8 — the docs delta was understated.** C12 corrects four pages but not `docs/ANIMATION-BLOCKS.md`, which tells a
reader to settle an animation against "a panel that has already settled". That sentence is true only once C1-C4 land.
Added to C12 as a fifth page, one annotation, no new claim.

**R-9 — E31-E36 are the right six, with one addition.** E31 (two commands, one id), E32 (`reflect()` sends MEASURE),
E33 (`PANELAYOUT` after apply, `FORCE`), E34 (`panel-managed` refusal), E35 (`MARKBOOT` both shapes), E36 (the
census). Missing: the aspect that cost the most here — **what a duplicate looks like before it throws**. Added as
**E37**: the two-line diff that would have caught it, shown as the census output with `GETLAYOUT` twice.
Count: **37**.

## 2 VERDICTS ON THE PROPOSALS

| proposal | verdict |
|---|---|
| C1, C2 | specified, proved (P1) |
| C3 | **corrected** (R-1, R-2), then proved |
| C4 | specified, proved (P3, R-6) |
| C5 | specified; acceptance is a string check, which is weak but exact |
| C6 | specified as *no change*, with the distinction documented — the correct answer for a command that was never wrong |
| C7 | specified, proved (P4), and only lossless if the handler changes in the same edit |
| C8 | specified, trivially proved, and worth doing: a phantom file participates in censuses as if it were source |
| C9 | **completed** (R-4), proved under A1 (P5, P6) |
| C10, C11 | specified as checks; proved decidable by reading (P8) |
| C12 | **extended** (R-8) |
| C13 | **extended** (R-9) |

## 3 THE THREE OPEN ITEMS

1. **A1 build ordering** (P6). A `panelayout` executed after a convergence but before the guard's attribute exists is
   undetectable by the command. Remedy: reserve the surface at build in `PANELREGISTER` and have `PANELAYOUT` consult
   it. That is a design change and belongs in its own analysis, not in a cleanup.
2. **N3 handler census** (R-5). One reading, not yet done.
3. **Nothing else.** No proposal is underspecified, and every proof either discharges or names its assumption.

## 4 WHAT I GOT WRONG IN THIS CYCLE, IN ORDER

1. I specified a function signature without reading the function (R-1).
2. I declared a proof status before the evidence that would support it (R-3).
3. I inherited a false obligation from the previous cycle — O8 "one apply path" — and only the writer census
   exposed it (PROOF §CORRECTION).
4. I wrote a doc delta that missed a fifth page the feature had already touched (R-8).
5. I named the guard as a proposal but did not write it (R-4).

Four of the five are the same error: **stating a conclusion at the moment the question becomes interesting, instead
of after the read that answers it.** The census caught the fifth, which is the only reason this cycle is not another
round of plausible prose.

## 5 THE CYCLE'S PRODUCT

- `ANALYSIS_CLEANUP_SPEC.md` — thirteen proposals, each with site, edit, and acceptance; corrected by R-1, R-2, R-4.
- `FORMAL_NAMESPACE.md` — the two gates, N1-N7, T-N1…T-N4, S1-S3, A1.
- `PROOF_NAMESPACE.md` — P1-P8, one withdrawn obligation, one open with a named remedy.
- Documentation: five pages, deltas written out, examples E31-E37.

**HALT-3-equivalent for this scope:** the proposals are specified, formalized and reasoned. What remains is execution
(C1-C13 in the order given, with the handler census R-5 as row zero) and one design question (A1) that this cleanup
deliberately refuses to answer by wording.
