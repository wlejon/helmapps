# helmapps

Core desktop applications for the [helm](https://github.com/wlejon/helm) shell, part of the [bro ecosystem](https://github.com/wlejon/bro).

Each app lives in its own folder as a `bro.json` manifest plus HTML, CSS, and JavaScript, launched directly by `helm`. Apps contain no native code, build step, or pinned dependencies — desktop APIs live in `helm` (`bro.<x>`) and core engine features live in `bro`.

## Included Apps

### System & Desktop

| App | ID | Description |
|-----|----|-------------|
| [term](term/) | `helm.term` | Terminal with tabs, splits, profiles, and shell integration over `<terminal>` |
| [remote](remote/) | `helm.remote` | Remote desktop viewer for `helm` over `broremote` (`<remoteview>`, hardware decode, two-way audio) |
| [monitor](monitor/) | `helm.monitor` | Live process viewer (`/proc`, `bro.sys.processes`), CPU/memory/I/O/GPU graphs, and filesystems |
| [disks](disks/) | `helm.disks` | Physical drive topology, partition layout map, live disk I/O rates, and volume inspection |
| [logs](logs/) | `helm.logs` | Desktop, app, and system log viewer with JSONL/syslog parsing, regex search, and live tailing |

### Files & Productivity

| App | ID | Description |
|-----|----|-------------|
| [files](files/) | `helm.files` | File manager with icon grid/list views, thumbnails, `bro.search`, undo/redo journal, and native trash (`bro.vfs`) |
| [diskusage](diskusage/) | `helm.diskusage` | Disk usage analyzer and the helm app kit's reference app |
| [texteditor](texteditor/) | `helm.texteditor` | Multi-tab plain-text and code editor with line numbers, regex find/replace, and session recovery |
| [archives](archives/) | `helm.archives` | Inspect, extract, and create `.zip`, `.tar`, and `.tar.gz` archives |
| [tables](tables/) | `helm.tables` | Zero-copy `.brotable`, Parquet, and CSV/TSV columnar workbench (`bro.table`) |

### Media & Audio

| App | ID | Description |
|-----|----|-------------|
| [images](images/) | `helm.images` | Image viewer and organizer with gallery, burst stabilization, and wildlife tagging |
| [music](music/) | `helm.music` | Music library and player with worker tag scanner, album grid, artists, queue, and `bro.mpris` |
| [radio](radio/) | `helm.radio` | Endless instrumental YuE2 radio steered across a CLAP style atlas |
| [recorder](recorder/) | `helm.recorder` | Voice and audio recorder with live waveform meter, timestamped markers, on-device `bro.stt` transcription, and WAV export |
| [screenshot](screenshot/) | `helm.screenshot` | Screen and region capture (`bro.window.captureScreen`), non-destructive annotations, and export |

### Utilities

| App | ID | Description |
|-----|----|-------------|
| [calculator](calculator/) | `helm.calculator` | Basic, scientific, and programmer calculator with persistent history tape |
| [clock](clock/) | `helm.clock` | World clocks, countdown timers, high-precision stopwatch, and alarms |
| [charmap](charmap/) | `helm.charmap` | Unicode character map and symbol browser with UTF-8/UTF-16/HTML/CSS/JS encoding inspector |
| [colorpicker](colorpicker/) | `helm.colorpicker` | Oklch/Oklab/sRGB color picker, palette manager, and WCAG 2.1 + APCA contrast checker |

## Running

```bash
helm term                    # run an app from this directory
helm term -- htop            # pass arguments after the folder to the app
helm --install term --link   # install (Linux: also writes helm.term.desktop)
helm helm.term               # run an installed app by id
```

## Testing

```bash
scripts/run_tests.sh           # run every app's tests
scripts/run_tests.sh term      # one app
scripts/run_tests.sh term tabs # tests whose name contains "tabs"
```

- Runs `bronze check <app>/js/main.js` and each `<app>/tests/test_*.js` under `helm-headless --grant declared,env` (`HELM_HEADLESS`, or `../helm`'s build tree) with isolated `BRO_APP_HOME` and `XDG_DATA_HOME`. Exit status `77` means skipped. Run suites concurrently with `scripts/run_tests_parallel.sh`; optional env vars: `VERBOSE=1`, `TEST_AOT=1`, `BRONZE_GC_STRESS=1`.
- A reload test is a pair: `tests/before_x.js` runs in the first page and ends with `reloadPage()`, then `tests/test_x.js` runs in the reloaded one (`lib/test.js`).
- Terminal tests drive `bro`'s `bro_pty_child` copied as `term-testchild` (`BRO_TERM_TESTCHILD` overrides).

## Building an App & Documentation

Apps share the **helm app kit** (`lib/`), mounted at `/lib` via the root `bro.json` and bundled automatically by `helm --install`. Open engine and kit gaps are tracked in each app's `GAPS.md` where present.

- [AGENTS.md](AGENTS.md) — Guide for building helm apps: engine rules, anatomy, testing, and gap reporting.
- [lib/README.md](lib/README.md) — Helm app kit reference (design tokens, controls, layouts, virtual lists, dialogs, commands, test helpers).
- [docs/performance.md](docs/performance.md) — Startup/frame budgets and headless performance measurement.
- [bro docs/apps.md](https://github.com/wlejon/bro/blob/main/docs/apps.md) — Manifest keys (`id`, `singleInstance`, `actions`, `fileTypes`, `permissions`), per-app directories, install roots, and `.desktop` entries.
- [bro docs/app-api.js](https://github.com/wlejon/bro/blob/main/docs/app-api.js) — `bro.app` runtime API.

## License

MIT License. See [LICENSE](LICENSE) for details.
