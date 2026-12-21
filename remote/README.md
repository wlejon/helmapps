# Remote (`helm.remote`)

Remote desktop viewer for **helm** that displays and drives another machine's `helm` session (or any `broremote` host) in a `<remoteview>` over `bro.remote.connect()`. Declares the `remote` and `spawn` permissions in `bro.json`.

## Features

- **SSH & Local Socket Transport**: Connects to remote hosts over `ssh HOST broremote proxy` or directly to a local `broremote` socket (`--local` / `-s`).
- **Raw Keyboard Capture**: Captures the keyboard when connected (or clicked) so every key and shortcut goes directly to the remote screen; press `Ctrl+Alt+Escape` to release capture back to the local desktop.
- **Auto-Hide Top Bar**: Reveals when moving the pointer to the top edge (or while released/disconnected) with connection codec and resolution status, a live statistics overlay (frame rate, bitrate, decode/network/present latency, zero-copy path, audio latency, input lane), two-way audio and microphone mute toggles, fullscreen toggle, and disconnect.
- **Recent Connections**: Remembers recent host/socket targets on the connect screen for one-click reconnection.
- **Built-In Latency Probe**: Supports `--latency-test N` (against `broremote serve-test --latency`) with optional JSON report output (`--latency-out FILE`).

## Command Line

```bash
helm ../helmapps/remote [HOST] [options]
```

| Option | Effect |
|---|---|
| `HOST` | SSH destination (`[user@]host`); omit to open the connect screen |
| `-s`, `--socket NAME` | Server socket name (defaults to the server's default socket) |
| `--local` | Connect to a `broremote` socket on this machine without SSH |
| `--fullscreen` | Start in fullscreen mode |
| `--no-audio` | Disable the audio lane |
| `--no-mic` | Disable microphone forwarding (play host audio only) |
| `--stats` | Show the live statistics overlay on start |
| `--latency-test N` | Send `N` latency probes, print the report, and quit |
| `--latency-out FILE` | Write the latency test report as JSON to `FILE` |

## Running & Testing

```bash
# Run from a checkout
helm ../helmapps/remote HOST

# Or run by installed app ID
helm helm.remote HOST

# Run headless tests (from helmapps/)
bash scripts/run_tests.sh remote
```
