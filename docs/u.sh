#!/usr/bin/env bash
set -euo pipefail

TARGET="docs/README.md"
[ -f "$TARGET" ] || { echo "Missing $TARGET" >&2; exit 1; }

text="$(cat "$TARGET"; printf x)"
text="${text%x}"

read_block() {
  local _var="$1"
  local _val
  _val="$(cat)"
  printf -v "$_var" '%s' "$_val"
}

replace_once() {
  local old="$1"
  local new="$2"
  local prefix="${text%%"$old"*}"
  if [[ "$prefix" == "$text" ]]; then
    echo "Snippet not found in $TARGET:" >&2
    printf '%s\n' "$old" >&2
    exit 1
  fi
  local suffix="${text#*"$old"}"
  text="${prefix}${new}${suffix}"
}

read_block OLD <<'EOF'
| `AUTHORING-COOKBOOK.md` | worked examples for every block type and stage class, the five trigger block types, the env rules, the failure messages a user meets, and a pre-boot checklist |
EOF
read_block NEW <<'EOF'
| `AUTHORING-COOKBOOK.md` | worked examples for every block type and stage class, the five trigger block types, the env rules, failure messages, pre-boot checklist, and an end-to-end annotated Hello World |
EOF
replace_once "$OLD" "$NEW"

read_block OLD <<'EOF'
| `DECISIONS.md` | the eighteen choices a reader cannot recover from the code: what was chosen, the line that decides it, the alternative, and the cost |
EOF
read_block NEW <<'EOF'
| `DECISIONS.md` | the nineteen choices a reader cannot recover from the code: what was chosen, the line that decides it, the alternative, and the cost |
EOF
replace_once "$OLD" "$NEW"

read_block OLD <<'EOF'
FRAMEWORK provides libraries; it is not an application. An application is the host page (`index.html`), the host bootstrap (`appinit.js`) and the users programs, with the bootloader (`js/bootloader.js`) loading FRAMEWORK — see `USER-APP-GUIDE.md` and the host contract in `DEV-BOOTSTRAP.md`.
EOF
read_block NEW <<'EOF'
FRAMEWORK provides libraries; it is not an application. An application is the host page (`index.html`), the host bootstrap (`appinit.js`) and the users programs, with the bootloader (`js/bootloader.js`) loading FRAMEWORK — see `USER-APP-GUIDE.md` and the host contract in `DEV-BOOTSTRAP.md`. Consumers interact with FRAMEWORK solely through the host boot handshake and the declarative block-compiler surface (`pipeline`, `makestage`, `makeblock`, `append*`, `run`), observing only `env` outputs and rendered/network effects without accessing actor or mailbox internals.
EOF
replace_once "$OLD" "$NEW"

read_block OLD <<'EOF'
The DEV layer is complete as a document set: all eight layer documents the map assigns exist, and `DECISIONS.md`
carries the eighteen cross-layer choices. The four fixed axis labels are however **not yet uniform**, measured per
file: `DEV-ACTORS-CORE` 8 of each, `DEV-ACTORS-RENDER` 16, `DEV-TRANSDUCERS` 11, `DEV-DOMAINS` 14 sections (15 label
sets — one is named in its preamble), `DEV-KERNEL` 8, `DEV-COMPILERS` 5 — while `DEV-DECLARATION` carries **none** in
its 8 sections and `DEV-LANGUAGE` is uneven at 5 Surface / 3 Workings / 4 Contract / 5 Arguments across 4 sections.
Those two documents are complete in content and non-conforming in form; the repair is specified in
`INST_documentation-axis-labels.md` and is not executed.

Two documents are outside the layer map: `DEV-BOOTSTRAP.md`, a ninth DEV document covering `js/bootloader.js` (the loader, which is not a manifest row), and `DEV-COMMUNICATION.md`, the cross-layer actor-message document. The USER audience is served by `USER-APP-GUIDE.md` and `AUTHORING-COOKBOOK.md`; both are indexed above, and `USER-APP-GUIDE.md` is the entry point for an application implementer.
EOF
read_block NEW <<'EOF'
The DEV layer is complete as a document set: all eight layer documents the map assigns exist, and `DECISIONS.md`
carries the nineteen cross-layer choices. All eight layer documents use the four fixed axis labels (**Surface**,
**Workings**, **Contract**, **Arguments**), including `DEV-DECLARATION` and `DEV-LANGUAGE`; in `DEV-COMPILERS`, the
P1–P9 `blockcompilerstriggers.js` section follows the same four-axis layout.

Three DEV documents sit outside the eight-layer map: `DEV-BOOTSTRAP.md` (covering `js/bootloader.js`, which is not a manifest row), `DEV-COMMUNICATION.md` (cross-layer actor-message flows), and `DEV-STAGES.md` (stages and the P1–P9 trigger subsystem). The USER audience is served by `USER-APP-GUIDE.md` and `AUTHORING-COOKBOOK.md`; both are indexed above, and `USER-APP-GUIDE.md` is the entry point for an application implementer.
EOF
replace_once "$OLD" "$NEW"

printf '%s' "$text" > "$TARGET"
echo "Updated $TARGET"
