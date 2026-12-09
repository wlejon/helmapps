# Terminal (`helm.term`)

Terminal emulator for **helm** with tabs, split panes, profiles, color schemes, and shell integration over bro's native `<terminal>` element. Declares `spawn` and `files` permissions in `bro.json`.

## Features

- **Tabs & Splits**: Multi-tab strip with duplicate/reorder/activity indicators, horizontal/vertical/auto split panes, keyboard focus navigation and resizing, and pane zoom.
- **Profiles**: Auto-detects installed shells and merges user profile overrides (`profiles.defaults`, `profiles.list`) and shared environment variables.
- **Color Schemes**: Ships curated built-in schemes (default `Tokyo Night`), supports `bro.themes` WCAG minimum contrast enforcement (`minimumContrast`), and accepts Windows Terminal-format color schemes in `schemes`.
- **Shell Integration**: Bundled prompt-mark scripts in `shell-integration/{bash,zsh,fish,powershell}` power prompt marks (`commandMarks`), sticky command headers (`stickyCommand`), prompt jumping, `copyCommandOutput`, and `recentCommands`.
- **Persistent Sessions**: Optional `bromux`-backed sessions (`persistentSessions` / `persistentServer`) that outlive the terminal window where supported by `bro`.
- **Navigation, Search & Inline Images**: Command palette, incremental find bar, configurable scrollback/font zoom, and per-terminal inline image memory budget (`imageMemory`).

## Settings

`settings.json` and `keybindings.json` in the app configuration directory are the source of truth; both are watched on disk and reloaded automatically on save. Press `Mod+,` to open the in-app Settings UI (or `Mod+Shift+,` to open `settings.json` directly).

- **Appearance & Terminal Behavior**: `defaultProfile`, `colorScheme`, `font` (`family`, `size`), `cursorStyle` (`block` | `underline` | `bar`), `cursorBlink`, `padding`, `scrollback`, `opacity`, `scrollOnInput`, `boldIsBright`, `minimumContrast`, `ligatures`, `wheelLines`, `shellIntegration`, `suppressApplicationTitle`, `bell` (`visual` | `audible` | `both` | `none`), `imageMemory` (MiB per terminal; `0` disables, `null` uses bro's default).
- **Application Behavior**: `closeOnExit` (`always` | `graceful` | `never`), `confirmClose` (`always` | `running` | `never`), `restoreSession`, `persistentSessions`, `persistentServer`, `tabActivity`, `desktopNotifications` (`unfocused` | `always` | `never`), `notifyOnLongCommand`, `inheritCwd`, `scrollbar`, `commandMarks`, `stickyCommand`, `environment`.
- **Profiles**: `profiles.defaults` applies under every profile; `profiles.list` adds user profiles or overrides a detected profile with the same name. Every appearance and terminal behavior setting can also be overridden per profile.
- **Keybindings (`keybindings.json`)**: VS Code-style `{ "key", "command", "args"?, "when"? }` objects merged on top of the defaults. Prefix a command with `-` (e.g. `"-closePane"`) to remove a default binding.

## Paste

Terminal clipboard and paste safeguards are configurable globally or per profile in `settings.json`:

- **`warnOnMultiLinePaste`** (`"prompt"` | `"always"` | `"never"`, default `"prompt"`): Warns before pasting multi-line text so pasted commands do not execute unexpectedly.
- **`trimPasteTrailingNewline`** (default `true`): Strips a trailing newline from pasted text so a single-line paste does not immediately run itself.
- **OSC 52 Clipboard Controls**: `clipboardWrite` (default `true`) controls whether terminal programs may write to the clipboard; `clipboardRead` (`"ask"` | `"allow"` | `"deny"`, default `"ask"`) gates programs reading from the clipboard.
- **Selection & Mouse Paste**: `copyOnSelect` (default `false`) copies completed selections to the clipboard; `middleClickPaste` defaults to `true` on Linux and `false` elsewhere.

## Command Line

```bash
helm term [-p|--profile NAME] [-d|--directory|--cwd DIR] [-t|--title TITLE] \
  [--no-restore] [--new-window] [--new-tab] [--] [command [args...]]
```

| Option | Effect |
|---|---|
| `-p`, `--profile NAME` | Open the first tab using the named profile |
| `-d`, `--directory`, `--cwd DIR` | Start the first tab in `DIR` |
| `-t`, `--title TITLE` | Set the initial tab title |
| `--no-restore` | Skip restoring the previous session |
| `--new-window` | Open a new terminal window |
| `--new-tab` | Open a new tab in the existing instance |
| `[--] [command [args...]]` | Run `command` (with optional args) in the first tab instead of the profile shell |

## Running & Testing

```bash
# Run all terminal headless tests (from helmapps/)
bash scripts/run_tests.sh term

# Run performance benchmarks with verbose output
VERBOSE=1 bash scripts/run_tests.sh term perf
```

## Keyboard Shortcuts

`Mod` is `Cmd` on macOS and `Ctrl` on Linux and Windows.

| Shortcut | Action |
|---|---|
| `Mod+Shift+T` | New Tab |
| `Mod+Shift+N` | New Window |
| `Mod+Shift+W` | Close Pane / Tab |
| `Mod+Shift+D` | Duplicate Tab |
| `Alt+Shift+=` | Split Pane Right |
| `Alt+Shift+-` | Split Pane Down |
| `Alt+Shift+D` | Split Pane Auto |
| `Alt+Arrows` | Move Focus Between Panes |
| `Alt+Shift+Arrows` | Resize Active Pane |
| `Mod+Shift+Z` | Toggle Pane Zoom |
| `Mod+Shift+P` | Command Palette |
| `Mod+,` | Open Settings |
| `Mod+Shift+F` | Find in Terminal |
| `Mod+Up` / `Mod+Down` | Jump to Previous / Next Prompt |
| `Mod+Shift+O` | Copy Command Output |
| `Mod+Shift+H` | Recent Commands |
| `Mod+=` / `Mod+-` / `Mod+0` | Increase / Decrease / Reset Font Size |
| `F11` | Toggle Maximize |
