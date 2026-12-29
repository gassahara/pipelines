# DESIGN PHILOSOPHY

FRAMEWORK is browser-only ES5 flat-global libraries. No modules, no build step, no regex, no OOP
state. Functions are plain functions; values are frozen where shared; pipelines carry only declared
inputs, deps and outputs. See `docs/FILEMAP.md` for the current file layout (`js/bootloader.js`,
`js/core.js`, `js/parser.js`, `js/factory/*`, `js/actors/*`).
## Boot ownership and pre-boot exception

`js/bootloader.js` owns the entire boot behind one pre-boot global `bootapplication(config, ondone)`
(nested helpers; `bootpipeline` preserved). Manifest rows cannot load before this entry exists, so
the invariant is: no framework-exposed global without a manifest row, except the single pre-boot
`bootapplication` binding. Mailbox defaults are local to `bootpipeline` and layered defaults ->
legacy `window.APPINITBOOTLOADERMAILBOXCONFIG` -> explicit options on first manifest row onload.
Boot result: `{ok, phase, failures, loaded, manifestdrift, appresult, error}`; failure text is
`The <label> did not start: <message>`.

## Compilation and CCC

`compileblock` is the single dispatch seam: it performs one CCC wrap (`wrapcompiledfn`) for every
non-sync compiled block; primitive/extension compilers return raw inner functions and never call
`wrapcompiledfn`/`callwithstack`; trigger compilers set `.sync = true` and return raw `{TRIGGER}`.
Effective diagnostic kind is `compiled.kind` when set (containers KIND, animation 'animation') else
`block.type`. `io` has one CCC frame, not two.

## fnencapsulation

`fnencapsulation` is a one-output block type publishing a frozen capsule `{contract, call}` with
lowercase contract `{name,id,type:'fn',inputs,outputs,deps}`; `call(...values)` checks arity,
builds fresh inputs/properties, invokes the CCC-wrapped behaviour and maps validated returns.
Validation and arity messages are exact (`[fnencapsulation] ...`); compiler/callable are nested in
`createblockcompilers`, adding no globals.

## Purity and builtins

fn/writer analysis (`analyzefnblock` in `js/parser.js`) uses the parser/free-identifier gate plus tokenizer
comment skipping; its builtin whitelist includes `window`, `document`, `console`, `Math`, `JSON`, `Date`,
`RegExp`, `Error`, and other listed intrinsics (`js/parser.js`); `io` blocks are exempt.
DOM/style checks include literal `document.` scan and `containsstyleaccess` comment masking. These
are standing recorded gaps, not waived compliance.

## Layout and docs

Trigger blocks: `triggerelement` (`sourceid`/`source`, `click`/`input`/`change`/`hover`/`mouseexit`),
`triggerwindow` (`resize`/`orientationchange`/`popstate`/`hashchange`), `triggerlocation`,
`triggerviewport` (deltas), `triggertime` (`delay`/`repeat`), and `triggervalue` (`variable`/`interval`/`timeout`).
Legacy EVENT stages: `focus`, `blur` and `keydown` are outside the trigger
vocabulary (`TRIGGERELEMENTEVENTS`, `js/parser.js`), so an application that needs them either polls with a
`domquery` getter or keeps a host-level listener outside the pipeline. That gap is recorded here rather than
papered over, and no application's stage names belong in this document. Docs are replaced in place;
no appended contradiction; reports use symbols rather than shifting line numbers.
