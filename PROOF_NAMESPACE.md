# PROOF — obligations for the cleanup

Status: proof generation, iteration 3. Pairs with `FORMAL_NAMESPACE.md` and `ANALYSIS_CLEANUP_SPEC.md`.

---

**P1 — after C1-C4 the containers file loads (discharges T-N1 for this tree).**
*Sketch.* C1 removes the only `messagetype('GETLAYOUT'` in the file; C2 removes its `RegT`; C3 removes the second
`RegH` for `GETLAYOUT`. The remaining names it declares — `PANELBUILD`, `PANEBUILD`, `MODALFORM`, `PANELEDIT`,
`MODALPANEL`, `PANELMEASURE` — appear in no other file (census: 134 types, `GETLAYOUT` the sole duplicate). By T-N1
no `RegT` in the file throws. Load reaches the file's last line.
*Status.* **PROVED**, conditional on the census being complete over `js/` — which it is for `messagetype(` lines, the
only place a `TypeValue` is created.

**P2 — the hijack is impossible afterwards (discharges N3 for `GETLAYOUT`).**
*Sketch.* One `RegH` for `GETLAYOUT` remains, in `queries:136`. The containers handler owns no name that any other
file registers (census of `REGISTERACTORMESSAGE` lines). Therefore no `(RENDERACTOR, Name)` has two registrations.
*Status.* **PROVED**, but note: this proves the *removal*, not a standing guarantee. T-N2 remains true for any
future duplicate, and nothing in the runtime prevents it — C11's census is a discipline, not an enforcement.

**P3 — the panel read is unchanged by the rename (discharges C3/C4 semantics).**
*Sketch.* `PANELMEASUREOF(ID)` is the body of the old `RENDERHANDLER_GETLAYOUT` with `ARGS.ID` replaced by `ID`; the
two callers pass `String(ARGS.ID)` and `PANELID`. The reply shape is identical, so `PANELMEASUREOF`'s consumers —
`PANELEDIT`'s post-apply re-measurement and `RENDERHANDLER_PANELMEASURE` — receive what they received before.
*Status.* **PROVED by construction**, with the caveat that the old body took `ENV` and might have used it; the
containers body does not (it reads only the element and its children). Verified by reading the function, not assumed.

**P4 — `MARKBOOT` accepts both call shapes (discharges C7, N6).**
*Sketch.* One declaration with two optional booleans; the handler's truth test is a disjunction. A sender of
`{BOOLEAN: true}` and a sender of `{BOOT: true}` both validate, both project, both dispatch truthy.
*Status.* **PROVED**, provided the handler is changed in the same edit. If only the declaration is widened and the
handler still reads one field, one call shape silently stops marking the boot — a regression hidden behind a
successful validation.

**P5 — S1 holds with the guard; without it, it fails (discharges T-S1).**
*Sketch.* Attribute sets: `PANELAYOUT` = {maxWidth, margin, display, height, flexDirection}; `PANELAPPLY` =
{flexDirection, flexWrap, gap, childWidth, dataPanelLayout}. The intersection is `{flexDirection}`. The guard refuses
on `dataPanelLayout`, and `PANELAPPLY` sets that attribute on every apply, so after any convergence the intersection
is unreachable. Before any convergence there is no overlap because `PANELAPPLY` has not run.
*Status.* **PROVED**, conditional on A1 ordering: a `PANELAYOUT` executed *between* the build and the first apply is
legal and intended; one executed *after* a convergence is refused.

**P6 — A1 is a real gap, not a technicality (records the limit).**
*Sketch.* S3 tests the attribute; the attribute is written by `PANELAPPLY`, which runs inside the object's
convergence, which happens after the block returns. A pipeline stage running a `panelayout` command on the same id in
the same tick, before the block's convergence completes, writes direction first. Then the convergence's apply
overwrites it and the earlier command reports `APPLIED: true` about a style that no longer exists.
*Status.* **OPEN.** No ordering law in the block language prevents it. The honest remedy is documentation (the panel
owns its surface once built) plus the guard as the best-effort check. An enforcement would require the panel registry
to reserve the surface at build and `PANELAYOUT` to consult it — a real change, not a wording change, and out of
scope for this cleanup.

**P7 — the docs no longer describe a feature that cannot boot (discharges C12).**
*Sketch.* `DOMQUERY-COMMANDS.md` §12 regains a `GETLAYOUT` row with the element-metrics semantics it in fact has;
`PANEL-BLOCKS.md` §14 gains the four-command table; the claim "settle is never null" is annotated with the load
condition. The documentation's truth value then matches the tree's.
*Status.* **PROVED**, subject to the edit being made — the statement is about prose, not about code.

**P8 — the census is decidable by reading (discharges C11).**
*Sketch.* Both defect classes are syntactic: `messagetype('NAME'` appears twice; `REGISTERACTORMESSAGE(actor, T, h)`
appears twice with the same name. A reader with the file list can enumerate both without executing anything. 134
rows, 18 files.
*Status.* **PROVED.** The census is a reading, which is why it belongs in ANALYSIS and why it caught what the parse
gate could not.

---

## CORRECTION TO AN EARLIER CLAIM

The previous cycle's obligation "O8 — one apply path" was marked PROVED by construction against two writers
(`PANELAPPLY`, `CONTAINERDISTRIBUTE`). That census was incomplete: `PANELAYOUT` in `renderactorhandlerlayout.js:183`
is a third writer of the same surface, and it overlaps on `flexDirection`. **O8 was false as stated.** It is
replaced by S1/S2/S3 above, which hold only with the guard and only under A1.

The general lesson, stating it plainly: a "by construction" proof is only as good as the enumeration it rests on,
and I enumerated the files I had recently read rather than the files that write.

---

## LEDGER

| obligation | status |
|---|---|
| P1, P2, P3, P4, P5, P7, P8 | discharged |
| P6 (A1 ordering) | OPEN — documented, not enforced; remedy named |
| O8 (prior cycle) | **WITHDRAWN** — replaced by S1-S3 |

No proposal is left without either a discharge or an explicit open item with a named owner.
