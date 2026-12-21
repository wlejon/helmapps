# AGENTS.md

Guidance for agents working in **helmapps**: the core desktop applications for the [helm](../helm) shell, built on the [bro](../bro) runtime and `helm`'s desktop APIs (`bro.{apps,vfs,thumb,cred,sys,portal,clip,mpris,pulse,conf,keys,decor,ime}`).

Apps are plain HTML, CSS, and ES modules with no native code, no npm, no bundler, and no framework. Read [`lib/README.md`](lib/README.md), [`docs/performance.md`](docs/performance.md), and the reference app [`diskusage/`](diskusage/) before building or refactoring an app.

## Layout

```text
helmapps/
  bro.json                mounts lib/ at /lib for every app
  lib/                    shared helm app kit (tokens, controls, layout, list, dialog, commands, test helpers)
  kit-tests/              unit & startup baseline app for lib/
  docs/performance.md     startup and frame-time budgets and headless profiling
  scripts/run_tests.sh    serial headless test + bronze-check runner
  scripts/run_tests_parallel.sh   multi-app parallel wrapper
  <app>/                  19 desktop apps (archives, calculator, charmap, clock, colorpicker,
                          disks, diskusage, files, images, logs, monitor, music, radio,
                          recorder, remote, screenshot, tables, term, texteditor)
```

Each app folder has `bro.json` (`id: "helm.<name>"`, `"app": "."`, `permissions: [...]`, window sizing), `index.html` (linking `/lib/kit.css` and `css/*.css`, loading `js/main.js`), `assets/icon.svg`, `css/*.css` (typically `css/app.css`), `js/*.js`, `tests/test_*.js`, and `README.md`.

Reference docs live in `../bro/docs/` (`apps.md`, `app-api.js`, `brokit-api.js`, `headless.md`, `profiler-api.js`, `<namespace>-api.js`) and `../helm/docs/`.

## Design & Architecture Rules

1. **Use the kit (`lib/`):** use `startApp()`, `appFrame()`, `Toolbar`, `Sidebar`, `SplitPane`, `VirtualList`, `Menu`, `Dialog`, `toast`, `Controls`, `Commands`, `Settings`, `format.js`, `files.js`, and `icons.js`. Never write bespoke virtualizers, modals, or `alert()`/`confirm()`/`prompt()`. Use `app.settings` (`bro.conf`) instead of `localStorage`.
2. **Tokens only in CSS:** use custom properties from `lib/css/tokens.css` (`--surface-0..3`, `--t1..4`, `--accent`, `--accent-soft`, `--s1..10`, `--r-ctl`). Never write raw hex, `rgb()`, or `oklch()` literals in app CSS; no gradients or glows. Use `.num` (tabular figures) for aligned/ticking numbers.
3. **Command-driven actions:** register every action with `app.commands.add` and wire toolbar buttons, menus, and shortcuts to command IDs.
4. **Permissions & optional APIs:** declare the narrowest capabilities in `bro.json`'s `"permissions"` array (`files`, `net`, `spawn`, `mic`, `screen`, `sys.*`, etc.). Access optional or platform-gated namespaces via `api('vfs')` from `/lib/dom.js` (returns `null` when unavailable on the current OS/device). Hide, disable, or show an empty state cleanly; never crash and never fake data.
5. **No workarounds for engine gaps:** never shell out to system utilities (`xdg-open`, `ls`, `du`, `ffmpeg`, `powershell`) or draw canvas text to work around a missing engine feature. Fix engine/desktop bugs in `../bro` or `../helm` (or record open gaps in `<app>/GAPS.md` if blocked).
6. **Linux first, Windows must boot:** use `path`, `os.homedir()`, and `/lib/files.js`; never hardcode `/home/...` or `D:/...` paths. Hide Linux-only surfaces cleanly on Windows/macOS.
7. **Keep files small:** split by responsibility (`main.js` wires state/commands/views; models, views, and workers live in separate modules). Keep every file strictly under 1,000 lines (aim for under 600).
8. **Start fast, never freeze:** build the window synchronously before any disk or service I/O, never call `*Sync` I/O once a window exists, offload heavy work to native async APIs or a `Worker`, and hold only what is on screen. See [`docs/performance.md`](docs/performance.md).
9. **Test headless, not windowed:** always verify via `helm-headless` (windowed runs cannot be inspected programmatically and `singleInstance` apps forward arguments to existing windows).

## Running & Testing

The host runner is `helm-headless` from `../helm/build-release/helm-headless` (Linux/macOS) or `../helm/build/Release/helm-headless.exe` (Windows); override with `HELM_HEADLESS`. Always pass `--grant declared` when invoking `helm-headless` directly so declared permissions in `bro.json` are active:

```bash
# Direct headless checks (from helmapps/)
../helm/build-release/helm-headless --grant declared diskusage -e "0"
../helm/build-release/helm-headless --grant declared diskusage -e "console.log(JSON.stringify(bro.app.startup))"
../helm/build-release/helm-headless --grant declared --width 1280 --height 800 diskusage look.js

# Test runner (isolates BRO_APP_HOME and XDG_DATA_HOME per test; exit 77 = skipped)
scripts/run_tests.sh                      # all apps (runs bronze check + tests/test_*.js)
scripts/run_tests.sh diskusage            # one app
scripts/run_tests.sh diskusage perf       # filter test names
VERBOSE=1 scripts/run_tests.sh diskusage  # print passing test console logs (perf timings)
TEST_AOT=1 scripts/run_tests.sh diskusage # AOT-compile app first (--aot-build) and run with --aot
BRONZE_GC_STRESS=1 scripts/run_tests.sh diskusage  # GC stress mode (skips perf tests)
scripts/run_tests_parallel.sh             # run apps in parallel (serial is the reference for perf)
```

- `scripts/run_tests.sh` automatically runs `bronze check <app>/js/main.js` when `bronze` is found (`BRONZE_BIN` overrides), failing on proved `null-deref` or `out-of-bounds` errors.
- Tests live in `<app>/tests/test_*.js`, import helpers from `/lib/test.js`, create isolated temp data via `fixtureDir()`, and drive the app through simulated input and `window.app` (`app.expose(...)`).
- Most apps include `tests/test_perf.js` using `measureFrames()` to assert responsive frame times (`< 50 ms` worst frame in tests).
- Windowed installation & launch for users: `helm <app>`, `helm --install <app> --link`.
