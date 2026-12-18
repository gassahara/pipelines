# USER-APP-GUIDE — build an application on FRAMEWORK

This guide describes the current consumer contract: an inline `bootapplication` descriptor, the
boot result/failure surface, root programs and pipeline stages, trigger blocks and the
`fnencapsulation` block. Source symbols are authoritative; citations use symbols, not shifting line
numbers.

## 1 THE PARTS OF AN APPLICATION

An application is a host page, its inline `bootapplication({...})` descriptor, the framework
bootloader `js/bootloader.js`, and pipeline scripts defining the root program and probe. There is no
`appinit.js` in the current astro host; the framework bootloader owns the boot sequence.

## 2 HOST PAGE

Order: bootloader script, then one inline descriptor script. The astro host is:

```html
<script src="https://gassahara.github.io/pipelines/js/bootloader.js"></script>
<script>
  bootapplication({
    rootpipelinefile: 'pipelines/astro.js',
    rootpipelineinitname: 'astroprogram',
    rootpipelineprobename: 'astroprobe',
    frontmodules: [
      { src: 'pipelines/astroview.js', testname: 'astroview' },
      { src: 'pipelines/astroanim.js', testname: 'astroanim' }
    ],
    apiconfig: {
      authurl: 'https://vflkhntzwfovnuyccxow.supabase.co/functions/v1/shared-frontend-api',
      routerurl: 'https://vflkhntzwfovnuyccxow.supabase.co/functions/v1/astro-router'
    },
    label: 'astro frontend'
  });
</script>
```

The astro host has no `window.pipelinesbase` and no `window.__API_CONFIG__`. The framework keeps
legacy fallbacks for other hosts: `createapiconstants()` reads `window.__API_CONFIG__` with camel
keys `authUrl`, `routerUrl`, `apiBase`; the kitchen host deliberately retains that global because
APIActor needs `apiBase`, while its descriptor omits `apiconfig` and gets `baseenv.apicfg` from the
legacy `createapiconstants()` path.

## 3 BOOTLOADER CONTRACT

`bootapplication(config, ondone)` is the single pre-boot global in `js/bootloader.js`. It validates
the descriptor, calls `bootpipeline(ondone, options)`, shows progress, waits for DOM/fonts/frame after
load, awaits `STARTWORLDMAPACTOR()`, loads every front module sequentially capturing top-level errors,
loads the root pipeline program, checks init/probe witnesses, invokes the root init with
`{autorun, baseenv, frontendbase, strictrefonly, roster}`, removes the loader and reports failure text
`The <label> did not start: <message>`.

`bootpipeline(ondone, options)` keeps its signature and result fields. Its local frozen mailbox
defaults are:

```text
expectationtimeout 20000
pollinterval       100
mailboxwaittimeout 25000
scriptwitnesstimeout 5000
storewaittimeout   20000
```

On the first manifest row onload the defaults are applied, then legacy
`window.APPINITBOOTLOADERMAILBOXCONFIG` if present, then explicit `options.mailboxconfig`, once each.
The five boot gates are `checkexistence`, `checkregistration`, `checkmanifesttypes`,
`checkstateregistration` and `checkrequirements`.

`bootapplication` result object:

```text
{ ok, phase, failures, loaded, manifestdrift, appresult, error }
phases: framework | worldmap | frontmodules | rootprogram | invoke | complete
```

Config schema (all keys lowercase):

| key | type | default/required |
|---|---|---|
| rootpipelinefile | string | required non-empty, resolved against frontendbase |
| rootpipelineinitname | string | required non-empty global function witness |
| rootpipelineprobename | string | required non-empty global probe witness |
| frontmodules | array `{src, testname}` | optional, default [] |
| frontendbase | string | optional, default page directory, trailing slash |
| frameworkbase | string | optional, default loader base or pipelinesbase override |
| mailboxconfig | object/null | optional, five positive finite numbers |
| baseenv | object | optional, default {}, shallow copy |
| apiconfig | `{authurl, routerurl}`/null | optional, strings converted to baseenv.apicfg |
| autorun | boolean | optional, default true |
| strictrefonly | boolean | optional, default true |
| roster | boolean | optional, default legacy debug check |
| loaderid | string | optional, default `bootloader` |
| label | string | optional, default `application` |

Failure catalogue (exact stems): `[bootloader] boot application config must be an object`,
`[bootloader] boot config missing <key>`, `[bootloader] boot config frontmodules must be an array`,
`[bootloader] boot config frontmodule entry invalid: <index>`,
`[bootloader] boot config apiconfig.authurl must be a string`,
`[bootloader] boot config apiconfig.routerurl must be a string`, `shared boot failed: <summary>`,
`FROnt module did not define` is not a message; the exact message is
`FRONT module did not define: <testname> (src: <src>)`,
`[loadfrontmodules] top-level exceptions in front modules: <json>`,
`Root pipeline program did not define: <name>`, `Root pipeline did not define: <name>`,
`The <label> did not start: <message>`.

## 4 ROOT PROGRAM

A root program file defines the init function (for astro `astroprogram`) and probe function (`astroprobe`).
It builds a pipeline with `pipeline(...)`, appends stages with `appendstage`/`appendblock`, and runs
with `run(p, options)` unless `compileonly` or `autorun:false`. `astroprogram(opts)` forwards
`opts` into `pipeline('astro','astro', nextopts)`; `opts.baseenv` is the pipeline env, so descriptor
`apiconfig` is available as `baseenv.apicfg` (block input `apicfg` when declared).

## 5 STAGES, TRIGGERS, BLOCKS

Blocks are declared with `makeblock(id, type, behaviour, attrs)`. Built-in block types include `io`,
`fn`, `writer`, `domquery`, container/animation/layout/ascii/legibility types, stage containers and
the five sync trigger types. `validateblocktype` in `js/typesystem.js` accepts `fnencapsulation` for
explicit fn-style block contracts.

Trigger blocks: `triggerelement` requires non-empty `sourceid` and `event` one of
`click,input,change,hover,mouseexit` (`hover` maps to DOM `mouseenter`, `mouseexit` to `mouseleave`);
`triggerwindow` accepts `resize,orientationchange,popstate,hashchange`; `triggerlocation`;
`triggerviewport` with optional non-negative `minwidthdelta`/`minheightdelta`;
`triggertime` requires finite `delay > 0`, optional boolean `repeat`. Trigger compilers return sync
`{TRIGGER}` specs (`.sync = true`) and are not CCC-wrapped.

## 6 fnencapsulation

`fnencapsulation` is a block type compiled by the blockcompiler. It declares `name`, `behaviour`,
`inputs` (ordered string array), `returns` (return key -> type spec), `outputs` (exactly one key) and
optional `deps`. Its single output variable holds a frozen capsule:

```js
makeblock('addDef', 'fnencapsulation', function (inputs) { return { sum: inputs.a + inputs.b }; }, {
  name: 'add', inputs: ['a', 'b'], returns: { sum: 'number' }, outputs: { adder: 'object' }
});
```

Capsule properties are lowercase `contract` and `call`. `contract` is JSON-safe metadata
`{name, id, type:'fn', inputs, outputs, deps}`; `env.adder.contract.inputs` reads declared order.
`env.adder.call(2, 3)` invokes positionally in `contract.inputs` order and returns a Promise of the
validated return contract. Exact validation messages: `[fnencapsulation] block "<id>" must declare
name as a non-empty string`, `must have a behaviour function`, `must declare "inputs" as an array of
non-empty strings`, `must declare "returns" as an object`, `must declare "outputs" as an object`,
`must declare exactly one output`, `must declare "deps" as an array of non-empty strings`; arity
error `[fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>`.

## 7 API CONFIG PRECEDENCE

Descriptor `apiconfig` -> `baseenv.apicfg` (`{authurl, routerurl}`). Framework legacy fallback:
`createapiconstants()` reads `window.__API_CONFIG__` (`authUrl`, `routerUrl`, `apiBase`); APIActor
refuses `AUTH_URL_ABSENT`, `ROUTER_URL_ABSENT`, `API_BASE_ABSENT` when required values are empty.

## 8 PRE-BOOT CHECKLIST

- host page has `#bootloader` (or configured loaderid) and `#approot`;
- bootloader script precedes one inline `bootapplication` call;
- descriptor keys/URLs match the schema; no `window.pipelinesbase` on astro;
- root file defines init and probe functions; frontmodules entries name existing scripts and probe
  functions; mailbox config layering uses defaults/legacy/explicit correctly;
- failure handling checks `result.ok`/`error`, not just `console.log`;
- kitchen legacy `window.__API_CONFIG__` stays until APIActor gains a non-global apiBase channel.

## 9 VOCABULARY EXPOSITION

`blockvocabulary(NAME)` returns frozen vocabulary entries; `blockvocabularynames()` lists published
names; `BLOCKVOCABULARY` is the whole frozen table (manifest row `factory/blockvocabulary.js`).
Entries include `layoutrules`, `layoutrectify`, `domquery`, the five trigger block types, animation,
container types, `legibilityaudit`, `asciilayout` and `executionquery`. `fnencapsulation` is a block
type added by the compiler, not a `BLOCKVOCABULARY` entry.
