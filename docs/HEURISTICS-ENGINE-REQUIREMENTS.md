# HEURISTICS ENGINE — REQUIREMENTS

Relayout is not an algorithm — the algorithms already live in the actors. A relayout pass RECASTS
INSTRUCTIONS to the CARD and BOARD actors so they renegotiate under the new dimensions, and the
engine applies whatever wins. Collisions between objects are expected; this document binds how
they are decided. Follows `CARDACTOR-REQUIREMENTS.md` and `LAYOUT-RULES-REQUIREMENTS.md`.

## R1 — One language, four tiers, strict order

Every tier is the same LAYOUT RULES language (closed kinds, per-target, containment-resolved,
live via `LAYOUTSETRULES`), applied in this order to each winning statement at apply time:

1. **Negotiation (signals)** — which statement wins a property.
2. **Placement (user rules)** — what the user declared objects may take: span, gap, cap, margin.
3. **Bounds (board envelope)** — what the board permits: growth cap, overflow policy, overlap ban.
4. **Hard rules** — inviolable invariants (WCAG floors). NO rule can relax them: the language
   offers no parameter that could, and the applier enforces them after every layer.

## R2 — Signals: objects negotiate, they are not commanded

- Registry per (object, property): `{ORIGIN, VALUE, NEED, STAMP}`. Origins:
  `draw · fit · fixers · flowmove · proposals · arrange`. Same-origin writes refresh the object's
  own statement (updates work by construction — a fresh ASCIILAYOUT replaces its prior statement).
- Winner = `WEIGHT(origin) + NEED`, tie → newer statement. WEIGHTS are the `weights` kind — numbers
  per origin per target, live; NEED is the object's honest pressure in px (overflow, drift, gain).
- Messages carry object voice: `LAYOUTSIGNAL {origin,target,property,value,need}` posts one claim
  and answers `{MINE, WINNER, SCORES}`; `LAYOUTSIGNALS {target}` reads the table;
  `LAYOUTFORGET {target}` withdraws statements (CARDACTOR forgets released cards).
- `fit` monitors POST intentions; they do not write. Sibling moves post under `flowmove` against
  the MOVED object's id — objects move by their own policies; the board places nothing.

## R3 — Placement: user rules in the same language

- `placement` kind on any container: `rules: [{tag, span, gap, cap, margin}]`, `tag` a lowercase
  element name or `*`, closed-validated; the nearest declaring ancestor governs (first match).
- Apply enforces, in order: span (width clamped to % of the container), cap (per-dimension px
  ceiling), gap (a top move holds at the nearest sibling bottom + gap), margin (positions stay
  inset within the container). Every adjustment chains into the move's `POLICY`
  (e.g. `span-clamped+cap-clamped`).

## R4 — Bounds: the board's permission envelope

- `bounds` kind: `growcap` (0 = uncapped; else multiple of the container dimension),
  `overflow: allow|clamp`, `overlap: allow|ban`.
- A board may thus forbid a card growing beyond its size, or forbid any winning move that would
  intersect siblings (the write is returned, `POLICY:'overlap-denied'`). Defaults are permissive —
  nothing changes until declared.

## R5 — Hard rules above everything

- `LAYOUTHARDRULES` (not a rule kind): minimum px, interactive target floor 44px, font minimum.
  Apply raises width/height to these floors AFTER placement and bounds clamps; where a user span
  cap would force an interactive target below the floor, the floor wins and the policy says so
  (`…+hard-floor`). No message can weaken this — there is no parameter for it.

## R6 — Passes are rounds to quiescence

- A relayout run: recast instructions to CARDACTOR (`CARDDIMENSION` — cards reassert design with
  drift pressure), then loop { monitors post → apply winners } up to 4 rounds until no applied
  movement remains, then guard and report. The board measures REAL current geometry each round —
  containers grow to their children's negotiated outcome, never to stale numbers.
- Reports carry `MOVEMENTS` (with SCORE and POLICY chains), `COLLISIONS` (the negotiation ledger),
  and `NEGOTIATIONROUNDS`. Root replacement clears signals with the write record.
- Hidden objects have no voice: a `display:none` element (inline or computed) is skipped by the
  applier, and a monitor measuring zero content on both axes posts `element-hidden` instead of a
  border-only number. The design gates decide visibility; the engine never negotiates geometry
  into the dark, so a card crushed to 2px because it was hidden cannot happen.

## R7 — Gate set

1. `node --check` all touched files.
2. bootprobe: boot aggregates + full lifecycle over messages (weights/bounds/placement set,
   signal post/read/forget round-trip, defaults restored on drop).
3. boardpositionprobe: negotiation semantics (pressure wins, live weights, recency ties, design
   reclaims) AND the rule stack (span, cap chaining, gap, margin, overlap ban, hard floor over
   every layer, closed validation of placement rules).
4. reportprobe: monitor outcomes intact including the board growing through rounds; observe that
   nothing regressed without signals present.
5. layoutprobe, wireregression, astrocheck, asciidesign 36/36, roster.
